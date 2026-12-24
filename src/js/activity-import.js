// ---------- Activities from other apps into the log: Garmin Connect → Strava → FPT, or a .fit/.tcx/.gpx file ----------
// Garmin only opens its own API to approved partners, but Garmin Connect passes every activity on to Strava.
// Each activity becomes a cardio entry, as if you logged it here: under its scheme (a run under Lopen), so records,
// calories, the week plan and the next day of the scheme count it too.
const IN_SPORT = { Run: "Lopen", TrailRun: "Lopen", VirtualRun: "Loopband", Walk: "Wandelen", Hike: "Wandelen", Ride: "Fietsen", GravelRide: "Fietsen", MountainBikeRide: "Fietsen",
  EBikeRide: "Fietsen", VirtualRide: "Spinning", Swim: "Zwemmen", Rowing: "Roeien", Elliptical: "Crosstrainer", StairStepper: "Traploper", HighIntensityIntervalTraining: "HIIT-intervallen" };
// The scheme day that fits best: the one with this cardio type whose target minutes are closest (60 min of running is a long run).
function importLabel(type, min){
  let best = null, gap = Infinity;
  allSchemes().filter(s => s.crd).forEach(s => s.days.forEach(d => d.ex.forEach(x => {
    if (x[0] !== type) return;
    const [lo, hi] = repRange(x[2]), g = min < lo ? lo - min : min > hi ? min - hi : 0;
    if (g < gap){ gap = g; best = s.name + " · " + d.name; }
  })));
  return best || "Cardio · " + type;
}
const findActivity = (a, type, date, min) => { const l = (log[date] || {}).cardio || [];
  return l.find(c => c.sid === a.id) || l.find(c => c.type === type && Math.abs((c.min || 0) - min) <= Math.max(3, min * 0.15)); };
// a = { id, name, sport_type, trainer, start_date (UTC), start_date_local, moving_time, elapsed_time (s), distance (m), elevation, average_speed (m/s),
//       average_heartrate, max_heartrate, average_cadence, average_watts, calories, device_name,
//       max_speed, max_watts, run and rec (a run's details, see run-data.js) }. Returns the new entry, or null.
function importActivity(a, src){
  const type = a.trainer && a.sport_type === "Run" ? "Loopband" : IN_SPORT[a.sport_type], t = type && cardioType(type);
  if (!t || !a.start_date) return null;
  const secs = a.moving_time || a.elapsed_time, min = Math.round(secs / 6) / 10;
  if (!(min > 0)) return null;
  const date = (a.start_date_local || "").slice(0, 10) || today();
  const end = new Date(Date.parse(a.start_date) + (a.elapsed_time || secs) * 1000).toISOString();
  const prev = log[date] || { date, days: [], ex: {} };
  // already in the log: the same activity, or the same thing you logged by hand. Only what was missing is added (run-data.js).
  const same = findActivity(a, type, date, min);
  if (same){ updateRun(date, same.t, c => withRunData(c, a)); return null; }
  const keys = t[3], r1 = v => Math.round(v * 10) / 10;
  let e = { type, t: end, min, src, sid: a.id };
  if (a.distance > 0) keys.includes("m") ? e.m = Math.round(a.distance) : e.km = Math.round(a.distance / 10) / 100;
  if (a.average_speed > 0 && keys.includes("speed")) e.speed = r1(a.average_speed * 3.6);
  if (a.average_heartrate > 0) e.hr = Math.round(a.average_heartrate);
  if (a.max_heartrate > 0) e.hrmax = Math.round(a.max_heartrate);
  if (a.calories > 0) e.kcal = Math.round(a.calories);
  if (a.average_watts > 0 && keys.includes("watt")) e.watt = Math.round(a.average_watts);
  if (a.average_cadence > 0) keys.includes("rpm") ? e.rpm = Math.round(a.average_cadence) : /Run|Walk|Hike/.test(a.sport_type) && (e.cad = Math.round(a.average_cadence * (a.average_cadence < 120 ? 2 : 1)));
  if (a.elevation > 0 && !a.trainer) e.elev = Math.round(a.elevation);
  if (a.name) e.name = String(a.name).slice(0, 80);
  if (a.device_name) e.dev = String(a.device_name).slice(0, 60);
  e = withRunData(e, a) || e;
  const label = importLabel(type, min);
  log = Object.assign({}, log, { [date]: Object.assign({}, prev, { days: prev.days.includes(label) ? prev.days : prev.days.concat([label]),
    cardio: (prev.cardio || []).concat([e]).sort((x, y) => x.t < y.t ? -1 : 1) }) });
  saveSession(date);
  return e;
}
function imported(list){
  if (!list.length) return;
  render(); if (page === "stats") renderStats();
  const e = list[list.length - 1], what = `${e.type}: ${cardioText(e).replace(/^[^:]+: /, "").split(" · ").slice(0, 2).join(" · ")}`;
  toast(list.length === 1 ? `In je logboek gezet: ${what}` : `${list.length} activiteiten in je logboek gezet.`);
}
// Strava's streams ({ time: [...], heartrate: [...], … }) as samples of a run.
const stravaRec = s => (s.time || []).map((t, i) => { const at = k => s[k] && s[k][i] != null ? s[k][i] : undefined, c = at("cadence");
  return { t, d: at("distance"), v: at("velocity_smooth"), h: at("heartrate"), c: c === undefined ? undefined : c * 2, w: at("watts"), alt: at("altitude") }; });
// Fetch new Strava activities: on start, when the app comes back to the front (every few minutes at most) and with "Nu ophalen".
let pulledAt = 0, pulling = false;
async function stravaPull(manual){
  const L = STANDALONE && sbSession && logCol && links().strava;
  if (!L || pulling || (!manual && (L.pull === false || L.read === false || Date.now() - pulledAt < 5 * 60000))) return;
  pulling = true; pulledAt = Date.now();
  try {
    const from = Math.max(L.from || 0, Date.now() - 14 * 864e5);
    const j = await sbFn("strava", { action: "activities", after: Math.floor(from / 1000), skip: L.got || [] });
    if (!L.read){ L.read = true; savePrefs(); renderLinks(); }
    const sent = new Set(L.sent || []), got = [], added = [];
    (j.activities || []).sort((a, b) => a.start_date < b.start_date ? -1 : 1).forEach(a => {
      got.push(a.id);
      if (sent.has((a.start_date_local || "").slice(0, 19))) return;   // sent from here
      if (a.streams) a.rec = stravaRec(a.streams);
      const e = importActivity(a, "strava"); if (e) added.push(e);
    });
    if (got.length){ L.got = (L.got || []).concat(got).slice(-80); savePrefs(); }
    imported(added);
    if (manual && !added.length) toast("Geen nieuwe activiteiten op Strava.");
  } catch (e) {
    if (e.code === "scope"){ L.read = false; savePrefs(); renderLinks(); if (manual) toast("Koppel Strava opnieuw en vink het lezen van je activiteiten aan."); }
    else if (e.code === "unlinked" || e.code === "login"){ delete links().strava; savePrefs(); renderLinks(); }
    else if (manual) toast("Ophalen van Strava lukte niet. Probeer het later opnieuw.");
  }
  pulling = false;
}

// The bytes of an activity file as an activity, or null when it is another kind of file.
async function readActivity(buf, name = ""){
  if (buf[0] === 0x1f && buf[1] === 0x8b) buf = new Uint8Array(await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
  if (buf[0] === 0x50 && buf[1] === 0x4b){ [name, buf] = await unzipFirst(buf); }
  const text = () => new TextDecoder().decode(buf);
  const a = /\.fit$/.test(name) || String.fromCharCode(...buf.slice(8, 12)) === ".FIT" ? fitActivity(buf) : /<TrainingCenterDatabase/.test(text()) ? tcxActivity(text()) : /<gpx/.test(text()) ? gpxActivity(text()) : null;
  if (a) a.file = true;
  return a;
}
// A file from Garmin Connect (Exporteren: origineel .fit in een .zip, .tcx or .gpx) or another sport app.
async function importFile(file){
  try {
    const a = await readActivity(new Uint8Array(await file.arrayBuffer()), file.name.toLowerCase());
    if (!a){ toast("Dit bestand kan FPT niet lezen. Gebruik een .fit-, .tcx- of .gpx-bestand."); return; }
    if (!IN_SPORT[a.sport_type] && !(a.trainer && a.sport_type === "Run")){ toast("Deze sport kan FPT nog niet in het logboek zetten."); return; }
    a.id = "f" + Date.parse(a.start_date);
    const before = log, e = importActivity(a, "file");
    if (e) imported([e]);
    else if (log !== before){ render(); if (page === "stats") renderStats(); toast("De extra loopgegevens staan nu bij dit loopje in je logboek."); }
    else toast("Deze activiteit staat al in je logboek.");
  } catch { toast("Dit bestand kan FPT niet lezen. Gebruik een .fit-, .tcx- of .gpx-bestand."); }
}
// The first .fit/.tcx/.gpx in a .zip (Garmin's "Origineel exporteren").
async function unzipFirst(b){
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let eo = b.length - 22; while (eo > 0 && v.getUint32(eo, true) !== 0x06054b50) eo--;
  let p = v.getUint32(eo + 16, true);
  for (let n = v.getUint16(eo + 10, true); n--; ){
    const method = v.getUint16(p + 10, true), size = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), xl = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true);
    const lo = v.getUint32(p + 42, true), name = new TextDecoder().decode(b.slice(p + 46, p + 46 + nl)).toLowerCase();
    p += 46 + nl + xl + cl;
    if (!/\.(fit|tcx|gpx)$/.test(name)) continue;
    const start = lo + 30 + v.getUint16(lo + 26, true) + v.getUint16(lo + 28, true), raw = b.slice(start, start + size);
    if (method === 0) return [name, raw];
    const out = await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer();
    return [name, new Uint8Array(out)];
  }
  throw new Error("zip");
}
const isoAt = ms => { const d = new Date(ms), p = n => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`; };
// FIT: the session message (global 18) has the totals, the records (20) the samples, the splits (312) running, walking and standing.
function fitActivity(b){
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), defs = {}, hs = b[0], end = hs + v.getUint32(4, true);
  let p = hs, ses = null, dev = "", clock = 0;
  const recs = [], split = {};
  // per base type: size, reader and the value that means "not measured"; text and lists are skipped
  const TYPES = { 0: [1, o => b[o], 0xff], 1: [1, o => v.getInt8(o), 0x7f], 2: [1, o => b[o], 0xff], 3: [2, (o, le) => v.getInt16(o, le), 0x7fff], 4: [2, (o, le) => v.getUint16(o, le), 0xffff],
    5: [4, (o, le) => v.getInt32(o, le), 0x7fffffff], 6: [4, (o, le) => v.getUint32(o, le), 0xffffffff], 8: [4, (o, le) => v.getFloat32(o, le), NaN], 10: [1, o => b[o], 0], 11: [2, (o, le) => v.getUint16(o, le), 0], 12: [4, (o, le) => v.getUint32(o, le), 0] };
  const val = (o, size, le, base) => { const t = TYPES[base & 31]; if (!t || t[0] !== size) return null; const x = t[1](o, le); return x === t[2] || x !== x ? null : x; };
  while (p < end){
    const h = b[p++];
    if (h & 0x80){ const s = h & 31; clock += (s - (clock & 31) + 32) & 31; readMsg(defs[(h >> 5) & 3]); continue; }   // short header: seconds since the last time
    const local = h & 15;
    if (h & 0x40){
      const le = b[p + 1] === 0, gnum = v.getUint16(p + 2, le), nf = b[p + 4]; p += 5;
      const fields = []; for (let i = 0; i < nf; i++, p += 3) fields.push([b[p], b[p + 1], b[p + 2]]);
      let devSize = 0; if (h & 0x20){ const nd = b[p++]; for (let i = 0; i < nd; i++, p += 3) devSize += b[p + 1]; }
      defs[local] = { le, gnum, fields, devSize };
    } else readMsg(defs[local]);
  }
  function readMsg(d){
    if (!d) throw new Error("fit");
    const m = {};
    d.fields.forEach(([num, size, base]) => { const x = val(p, size, d.le, base); if (x !== null) m[num] = x; p += size; });
    p += d.devSize;
    if (m[253]) clock = m[253];
    if (d.gnum === 20) recs.push([clock, m]);
    if (d.gnum === 312 && m[2]) split[m[0]] = (split[m[0]] || 0) + m[2] / 1000;   // 17 running, 18 walking, 22 standing
    if (d.gnum === 18 && !ses) ses = m;
    if (d.gnum === 0 && m[2] && !dev) dev = m[1] === 1 ? "Garmin" : "";   // file_id: manufacturer 1 = Garmin
  }
  if (!ses || !ses[2]) return null;
  const sport = ses[5], sub = ses[6];
  const SP = { 1: sub === 1 ? "VirtualRun" : sub === 3 ? "TrailRun" : "Run", 2: sub === 6 || sub === 58 ? "VirtualRide" : "Ride", 5: "Swim", 11: "Walk", 17: "Hike", 15: "Rowing",
    4: { 1: "VirtualRun", 6: "VirtualRide", 14: "Rowing", 15: "Elliptical", 16: "StairStepper" }[sub] };
  const start = (ses[2] + 631065600) * 1000, x = (k, f) => ses[k] === undefined ? undefined : ses[k] / f, speed = (big, small) => (ses[big] || ses[small] || 0) / 1000;
  const foot = sport === 1, cad = (whole, part) => ses[whole] ? (ses[whole] + (ses[part] || 0) / 128) * (foot ? 2 : 1) : 0;
  const rec = !foot ? [] : recs.map(([t, m]) => ({ t: t - ses[2], d: m[5] === undefined ? undefined : m[5] / 100, v: m[73] !== undefined ? m[73] / 1000 : m[6] !== undefined ? m[6] / 1000 : undefined, h: m[3], c: m[4] === undefined ? undefined : (m[4] + (m[53] || 0) / 128) * 2, w: m[7],
    alt: m[78] !== undefined ? m[78] / 5 - 500 : m[2] !== undefined ? m[2] / 5 - 500 : undefined,
    pc: m[90] === undefined ? undefined : m[90] >= 60 ? m[90] - 100 : m[90] })).filter(r => r.t >= 0 && r.t <= (ses[7] || ses[8]) / 1000 + 1);   // 90: performance condition, not in Garmin's documentation (100 = 0)
  // time in motion, when the watch does not say it: the seconds with speed
  const moving = x(59, 1000) || rec.reduce((s, r, i) => { const dt = i ? r.t - rec[i - 1].t : 0; return s + (dt > 0 && dt <= 10 && r.v > .5 ? dt : 0); }, 0);
  const run = foot ? { tt: x(8, 1000), tm: moving || undefined, el: x(7, 1000), run: split[17], walk: split[18], idle: split[22], gap: ses[211] ? 1e6 / ses[211] : undefined, cmax: cad(19, 93), step: x(134, 1e4), vr: x(132, 100), vo: x(89, 100), gct: x(91, 10), down: ses[23],
    load: x(168, 65536), te: x(24, 10), ta: x(137, 10), temp: ses[57], resp: x(169, 100) || ses[147] } : null;
  return { name: "", sport_type: SP[sport] || "", trainer: sub === 1 || sub === 6 || sport === 4, start_date: new Date(start).toISOString(), start_date_local: isoAt(start),
    moving_time: (ses[8] || ses[7] || 0) / 1000, elapsed_time: (ses[7] || ses[8] || 0) / 1000, distance: (ses[9] || 0) / 100, elevation: ses[22] || 0,
    average_speed: speed(124, 14), max_speed: speed(125, 15), max_watts: ses[21] || 0, run, rec, average_heartrate: ses[16] || 0, max_heartrate: ses[17] || 0, average_cadence: foot ? cad(18, 92) : ses[18] || 0, average_watts: ses[20] || 0,
    calories: ses[11] || 0, device_name: dev };
}
// the number in an element whatever its namespace prefix ("ns3:RunCadence")
const xany = (el, re) => { const x = [...el.getElementsByTagName("*")].find(e => re.test(e.tagName)); return x ? parseFloat(x.textContent) : undefined; };
// speed from distance over about 10 seconds, when the file has none
function addSpeed(rec){ rec.forEach((r, i) => { if (r.v !== undefined) return; let j = i; while (j > 0 && r.t - rec[j].t < 10) j--; const dt = r.t - rec[j].t; if (dt > 0 && dt < 60 && r.d >= 0 && rec[j].d >= 0) r.v = (r.d - rec[j].d) / dt; }); return rec; }
const xmlDoc = s => new DOMParser().parseFromString(s, "application/xml");
const xnum = (el, tag) => { const x = el && el.getElementsByTagName(tag)[0]; return x ? parseFloat(x.textContent) || 0 : 0; };
function tcxActivity(s){
  const doc = xmlDoc(s), act = doc.getElementsByTagName("Activity")[0]; if (!act) return null;
  const laps = [...act.getElementsByTagName("Lap")]; if (!laps.length) return null;
  const secs = laps.reduce((a, l) => a + xnum(l, "TotalTimeSeconds"), 0), start = Date.parse(laps[0].getAttribute("StartTime"));
  const hr = laps.reduce((a, l) => a + xnum(l.getElementsByTagName("AverageHeartRateBpm")[0], "Value") * xnum(l, "TotalTimeSeconds"), 0) / (secs || 1);
  const alts = [...act.getElementsByTagName("AltitudeMeters")].map(x => parseFloat(x.textContent));
  const sport = (act.getAttribute("Sport") || "").toLowerCase(), notes = act.getElementsByTagName("Notes")[0], creator = act.getElementsByTagName("Creator")[0];
  const rec = sport !== "running" ? [] : addSpeed([...act.getElementsByTagName("Trackpoint")].map(q => { const n = re => xany(q, re), c = n(/(^|:)RunCadence$/), hb = q.getElementsByTagName("HeartRateBpm")[0];
    return { t: (Date.parse((q.getElementsByTagName("Time")[0] || {}).textContent) - start) / 1000, d: n(/^DistanceMeters$/), alt: n(/^AltitudeMeters$/), v: n(/(^|:)Speed$/), h: hb ? xnum(hb, "Value") : undefined, c: c === undefined ? undefined : c * 2, w: n(/(^|:)Watts$/) }; }));
  return { rec, name: notes ? notes.textContent.trim().split("\n")[0] : "", sport_type: sport === "running" ? "Run" : sport === "biking" ? "Ride" : "", start_date: new Date(start).toISOString(), start_date_local: isoAt(start),
    moving_time: secs, elapsed_time: secs, distance: laps.reduce((a, l) => a + xnum(l, "DistanceMeters"), 0), elevation: climb(alts),
    average_heartrate: hr, max_heartrate: Math.max(0, ...laps.map(l => xnum(l.getElementsByTagName("MaximumHeartRateBpm")[0], "Value"))),
    calories: laps.reduce((a, l) => a + xnum(l, "Calories"), 0), device_name: creator ? (creator.getElementsByTagName("Name")[0] || {}).textContent || "" : "" };
}
// metres climbed, ignoring GPS noise under 2 m
function climb(alts){ let up = 0, ref = alts.find(isFinite); alts.filter(isFinite).forEach(a => { if (a > ref + 2){ up += a - ref; ref = a; } else if (a < ref - 2) ref = a; }); return up; }
function gpxActivity(s){
  const doc = xmlDoc(s), pts = [...doc.getElementsByTagName("trkpt")].map(p => ({ lat: +p.getAttribute("lat"), lon: +p.getAttribute("lon"), t: Date.parse((p.getElementsByTagName("time")[0] || {}).textContent),
    ele: xnum(p, "ele"), alt: xany(p, /^ele$/), cad: xany(p, /(^|:)cad$/), w: xany(p, /(^|:)(power|PowerInWatts)$/), hr: [...p.getElementsByTagName("*")].filter(x => /(^|:)hr$/.test(x.tagName)).map(x => +x.textContent)[0] || 0 })).filter(p => isFinite(p.t));
  if (pts.length < 2) return null;
  const R = 6371000, rad = x => x * Math.PI / 180;
  let dist = 0; for (let i = 1; i < pts.length; i++){
    const a = pts[i - 1], b = pts[i], h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
    dist += 2 * R * Math.asin(Math.sqrt(h)); b.d = dist;
  }
  const hrs = pts.map(p => p.hr).filter(Boolean), type = ((doc.getElementsByTagName("type")[0] || {}).textContent || "").toLowerCase(), nm = doc.getElementsByTagName("name")[0];
  const secs = (pts[pts.length - 1].t - pts[0].t) / 1000;
  const rec = addSpeed(pts.map(p => ({ t: (p.t - pts[0].t) / 1000, d: p.d || 0, alt: p.alt, h: p.hr || undefined, c: p.cad === undefined ? undefined : p.cad * (p.cad < 120 ? 2 : 1), w: p.w })));
  return { rec, name: nm ? nm.textContent.trim() : "", sport_type: /run/.test(type) ? "Run" : /cycl|bik|rid/.test(type) ? "Ride" : /hik/.test(type) ? "Hike" : /walk/.test(type) ? "Walk" : /swim/.test(type) ? "Swim" : "Run",
    start_date: new Date(pts[0].t).toISOString(), start_date_local: isoAt(pts[0].t), moving_time: secs, elapsed_time: secs, distance: dist, elevation: climb(pts.map(p => p.ele)),
    average_heartrate: hrs.length ? hrs.reduce((a, b) => a + b, 0) / hrs.length : 0, max_heartrate: hrs.length ? Math.max(...hrs) : 0, calories: 0,
    device_name: (doc.documentElement.getAttribute("creator") || "").slice(0, 60) };
}
function pickActivityFile(){
  const inp = document.createElement("input");
  inp.type = "file"; inp.accept = ".fit,.tcx,.gpx,.zip";
  inp.onchange = () => { if (inp.files[0]) importFile(inp.files[0]); };
  inp.click();
}
// Garmin Connect's weight export: a line with the date, under it a line per weigh-in ("6:52 AM,82.4 kg,…").
// Also takes date and weight on one line. Returns { "2026-12-05": kg }, the first weigh-in listed for a day.
const GW_MONTHS = [/^jan/, /^(feb|f[eé]v)/, /^(mar|maa|mrt|m[aä]r)/, /^(apr|avr)/, /^(may|mei|mai)/, /^(jun|juin)/, /^(jul|juil)/, /^(aug|ao[uû])/, /^sep/, /^(oct|okt)/, /^nov/, /^(dec|d[eé]c|dez)/];
function gwDate(v){
  v = String(v || "").trim().toLowerCase();
  let y, m, d, x;
  if ((x = /^(\d{4})-(\d\d)-(\d\d)/.exec(v))) [, y, m, d] = x;
  else {
    if ((x = /^([a-zéûä]{3,})\.? (\d{1,2}),? (\d{4})$/.exec(v))) [, m, d, y] = x;
    else if ((x = /^(\d{1,2}) ([a-zéûä]{3,})\.?,? (\d{4})$/.exec(v))) [, d, m, y] = x;
    else return null;
    const name = m; m = GW_MONTHS.findIndex(re => re.test(name)) + 1;
  }
  if (!(+m >= 1 && +m <= 12 && +d >= 1 && +d <= 31)) return null;
  return `${y}-${String(+m).padStart(2, "0")}-${String(+d).padStart(2, "0")}`;
}
function garminWeights(text){
  const out = {}; let day = null;
  // read line by line: the header and the date lines have another number of columns than the weigh-ins
  csvRows(text).forEach(r => {
    const d = gwDate(r[0]); if (d) day = d;
    const c = r.slice(1).map(v => /^(\d+(?:[.,]\d+)?)\s*(kg|lbs?)$/i.exec(String(v).trim())).find(Boolean);
    if (!day || !c || !(d || /^\d{1,2}[:.]\d\d/.test(String(r[0]).trim()))) return;
    const n = parseFloat(c[1].replace(",", ".")), kg = Math.round((/^lb/i.test(c[2]) ? n / 2.20462 : n) * 10) / 10;
    if (kg > 20 && kg < 400 && out[day] === undefined) out[day] = kg;
  });
  return out;
}
async function importWeightFile(file){
  let got = {}; try { got = garminWeights(await file.text()); } catch {}
  if (!Object.keys(got).length){ toast("Geen gewicht gevonden in dit bestand. Gebruik de csv-export van Gewicht uit Garmin Connect."); return; }
  const days = Object.keys(got).filter(d => (prefs.body || {})[d] !== got[d]);
  if (!days.length){ toast("Al deze gewichten staan al in de app."); return; }
  const sn = takeSnapshot();
  prefs.body = Object.assign({}, prefs.body, got); savePrefs(); renderBodyWeight(); renderProfile();
  undoToast(`${days.length} dagen met gewicht ingeladen.`, sn);
}
function pickWeightFile(){
  const inp = document.createElement("input");
  inp.type = "file"; inp.accept = ".csv,text/csv";
  inp.onchange = () => { if (inp.files[0]) importWeightFile(inp.files[0]); };
  inp.click();
}

