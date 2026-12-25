// ---------- intervals.icu: Garmin → intervals.icu → FPT, free and automatic ----------
// intervals.icu is a Garmin partner, so every activity from your watch lands there, and you can read your own
// activities with your personal API key. intervals.icu allows calls from the browser, so no server function:
// the key sits in prefs.links.intervals (your account only, row level security).
const ICU_API = "https://intervals.icu/api/v1/athlete/";
async function icuGet(L, path){
  const r = await fetch(ICU_API + encodeURIComponent(L.id || "0") + path, { headers: { Authorization: "Basic " + btoa("API_KEY:" + L.key) } });
  if (r.status === 401 || r.status === 403 || r.status === 404) throw Object.assign(new Error("icu"), { code: "key" });
  if (!r.ok) throw Object.assign(new Error("icu"), { code: "net" });
  return r.json();
}
async function icuLink(id, key){
  const raw = id.trim(), L = { id: !raw || raw === "0" ? "0" : /^\d+$/.test(raw) ? "i" + raw : raw, key: key.trim() };   // "0": the athlete of this key
  if (!L.key){ toast("Vul je API-sleutel van intervals.icu in."); return; }
  try {
    const a = await icuGet(L, "");
    const old = links().intervals || {};
    links().intervals = { id: String(a.id || L.id), key: L.key, name: a.name || "", got: old.got || [], from: old.from || Date.now() - 7 * 864e5 };
    savePrefs(); renderLinks();
    toast("intervals.icu gekoppeld. Je activiteiten, je gewicht en je fysiologie van Garmin komen vanzelf in de app.");
    icuAt = 0; icuPull(true);
  } catch (e) {
    toast(e.code === "key" ? "Die Athlete ID of API-sleutel klopt niet. Kopieer ze opnieuw bij intervals.icu → Settings → Developer Settings." : "intervals.icu is niet bereikbaar. Controleer je verbinding en probeer opnieuw.");
  }
}
// Weight and the daily Garmin numbers (resting heart rate, sleep, HRV, steps, …) from the wellness records.
// Numbers intervals.icu has no column for (Body Battery, intensity minutes, fitness age, acclimatisation)
// come along when you add them there as your own wellness field; they are recognised by their name.
const WELL_STD = new Set("id ctl atl rampRate ctlLoad atlLoad sportInfo updated weight restingHR hrv hrvSDNN menstrualPhase menstrualPhasePredicted kcalConsumed sleepSecs sleepScore sleepQuality avgSleepingHR soreness fatigue stress mood motivation injury spO2 systolic diastolic hydration hydrationVolume readiness baevskySI bloodGlucose lactate bodyFat abdomen vo2max comments steps floorsClimbed respiration carbohydrates protein fatTotal locked tempWeight tempRestingHR".split(" "));
const WELL_OWN = [["mm", /muscle|spier/i], ["bm", /bone|botmassa/i], ["wat", /water/i], ["bb", /body.?battery/i], ["im", /intens/i], ["fa", /fitness.?age|fit.?age|fitnessleeftijd/i], ["acc", /acclim/i], ["st", /stress/i], ["fl", /floor|verdieping/i]];
function wellOf(r){
  const o = {}, put = (k, v) => { if (typeof v === "number" && isFinite(v) && o[k] === undefined) o[k] = Math.round(v * 10) / 10; };
  put("hr", r.restingHR); put("hrv", r.hrv); put("sl", r.sleepScore); put("ss", r.sleepSecs); put("stp", r.steps);
  put("fl", r.floorsClimbed); put("vo2", r.vo2max); put("spo2", r.spO2); put("sq", r.stress); put("bf", r.bodyFat);
  put("shr", r.avgSleepingHR); put("rsp", r.respiration); put("rdy", r.readiness); put("bps", r.systolic); put("bpd", r.diastolic);
  // own fields: the highest Body Battery of the day first
  const own = Object.keys(r).filter(f => !WELL_STD.has(f)).sort((a, b) => /max|high|wake|morning/i.test(b) - /max|high|wake|morning/i.test(a));
  WELL_OWN.forEach(([k, re]) => own.filter(f => re.test(f)).forEach(f => put(k, r[f])));
  return o;
}
let wellRun = null;
function icuWell(L, full){
  if (!wellRun) wellRun = icuWellGet(L, full).finally(() => { wellRun = null; });
  return wellRun;
}
async function icuWellGet(L, full){
  // the first time a year back, for the year chart; after that the last 10 days, or more when the app was away longer
  const away = L.wellAt ? Math.ceil((Date.now() - L.wellAt) / 864e5) + 3 : 400;
  const from = full === "all" ? "2010-01-01" : addDays(today(), full || !Object.keys(prefs.well || {}).length ? -400 : -Math.min(400, Math.max(10, away)));
  const list = await icuGet(L, `/wellness?oldest=${from}&newest=${today()}`), rows = Array.isArray(list) ? list : [];
  const W = Object.assign({}, prefs.well), B = Object.assign({}, prefs.body);   // after the wait: what you typed meanwhile stays
  let n = 0, T = null;
  L.wellAt = Date.now(); L.wellDays = rows.filter(r => Object.keys(wellOf(r)).length || r.weight > 0).length;
  rows.forEach(r => {
    const d = r.id; if (!/^\d{4}-\d\d-\d\d$/.test(d || "")) return;
    const o = wellOf(r), old = W[d] || {};
    // Garmin's weight: the scale is more precise, so it replaces a weight you typed in on that day
    if (r.weight > 20 && r.weight < 400){ o.w = Math.round(r.weight * 10) / 10; B[d] = o.w; }
    // the waist (abdomen, cm) goes with your own measurements, like the weight
    if (r.abdomen > 30 && r.abdomen < 250){ o.tw = Math.round(r.abdomen * 10) / 10; if (waistLog()[d] !== o.tw){ T = T || Object.assign({}, waistLog()); T[d] = o.tw; } }
    if (JSON.stringify(o) !== JSON.stringify(old) && Object.keys(o).length){ W[d] = o; n++; }
  });
  const cut = addDays(today(), -731); Object.keys(W).forEach(d => { if (d < cut) delete W[d]; });
  if (n){ prefs.well = W; prefs.body = B; }
  if (T){ prefs.waist = T; clearProfileWaist(); }
  savePrefs(); if (page === "stats"){ renderBodyWeight(); renderProfile(); }
  return { n, rows: rows.length, days: L.wellDays };
}
// The ↻ button of Lichaam, and on its own a few times a day: the whole year of Garmin numbers again (intervals.icu),
// and in the native app Health Connect / Apple Health. The time of the last run is kept per device (fpt.bodyAt);
// one run at a time, also over tabs (Web Locks).
const BODY_EVERY = 5 * 3600e3;
let wellBusy = false;
const bodyLinked = () => !!((STANDALONE && (prefs.links || {}).intervals) || (NATIVE && healthState()));
function bodySyncBtn(){
  const b = $("bcSync"); if (!b) return;
  b.disabled = wellBusy; b.setAttribute("aria-busy", String(wellBusy));
}
async function bodySync(manual){
  if (wellBusy || !bodyLinked()) return;
  if (!manual && ((sbSession && !logCol) || Date.now() - (lsGet("fpt.bodyAt", 0) || 0) < BODY_EVERY)) return;
  const run = async () => {
    if (!manual && Date.now() - (lsGet("fpt.bodyAt", 0) || 0) < BODY_EVERY) return;   // another tab just did it
    wellBusy = true; renderPhys(); bodySyncBtn();
    const L = STANDALONE && links().intervals, H = NATIVE && healthState();
    let msg = "", ok = false;
    if (L) try {
      const r = await icuWell(L, manual ? "all" : true); ok = true;
      if (L.bad){ delete L.bad; savePrefs(); renderLinks(); }
      msg = !r.rows ? "intervals.icu stuurde geen wellness-gegevens. Zet bij intervals.icu → Settings → Garmin Connect het ophalen van wellness aan en probeer het later opnieuw."
        : !r.days ? `intervals.icu stuurde ${r.rows} dagen, maar zonder Garmin-waarden. Kijk bij intervals.icu → Settings → Garmin Connect of wellness aanstaat.`
        : `${r.days} dagen met gewicht en fysiologie opgehaald.`;
    } catch (e) {
      if (e.code === "key"){ L.bad = true; savePrefs(); renderLinks(); msg = "intervals.icu weigert je API-sleutel. Koppel opnieuw met een nieuwe sleutel."; }
      else msg = "intervals.icu is niet bereikbaar. Probeer het later opnieuw.";
    }
    // Health Connect / Apple Health says its own result when it is the only link
    if (H){ healthAt = 0; await healthPull(manual && !L); ok = true; }
    if (ok) lsSet("fpt.bodyAt", Date.now());
    wellBusy = false; renderPhys(); bodySyncBtn();
    if (manual && msg) toast(msg);
  };
  try {
    if (navigator.locks) await navigator.locks.request("fpt.body", { ifAvailable: true }, lock => lock ? run() : manual && toast("Bezig met ophalen …"));
    else await run();
  } catch { wellBusy = false; bodySyncBtn(); }
}
// The running numbers intervals.icu has itself. Lengths come in mm from Garmin; cm and m are taken as they are.
const icuRun = a => ({ tt: a.icu_recording_time, down: a.total_elevation_loss, gap: a.gap > 0 ? 1000 / a.gap : undefined, temp: a.average_temp == null ? undefined : a.average_temp, vr: a.average_vertical_ratio || undefined, gct: a.average_stance_time || undefined,
  step: a.average_step_length > 10 ? a.average_step_length / 1000 : a.average_step_length || undefined, vo: a.average_vertical_oscillation > 25 ? a.average_vertical_oscillation / 10 : a.average_vertical_oscillation || undefined });
// The original Garmin file of your runs of the last two weeks, once per run: the graphs, power, performance condition and
// training load are only in there. Also for runs that were in the log before the app read those.
async function icuFiles(L, list){
  let n = 0;
  const runs = list.filter(a => isRunSport(a.type) && !a._note && a.source !== "STRAVA" && a.start_date_local).sort((a, b) => a.start_date_local < b.start_date_local ? 1 : -1);
  for (const a of runs){
    const date = a.start_date_local.slice(0, 10), min = (a.moving_time || a.elapsed_time) / 60;
    const c = findActivity({ id: "icu" + a.id }, a.trainer && a.type === "Run" ? "Loopband" : IN_SPORT[a.type], date, min);
    if (!c || (c.dyn && c.dyn.f)) continue;
    let r; try { r = await fetch(`https://intervals.icu/api/v1/activity/${encodeURIComponent(a.id)}/file`, { headers: { Authorization: "Basic " + btoa("API_KEY:" + L.key) } }); } catch { break; }   // no connection: next time
    if (r.status === 429 || r.status >= 500) break;
    let f = null; if (r.ok) try { f = await readActivity(new Uint8Array(await r.arrayBuffer())); } catch {}
    // no file, or one FPT cannot read: do not ask for it again
    if (updateRun(date, c.t, x => f && isRunSport(f.sport_type) ? withRunData(x, f) : Object.assign({}, x, { dyn: Object.assign({}, x.dyn, { f: 1 }) }))) n++;
    if (n >= 10) break;
  }
  return n;
}
let icuAt = 0, icuBusy = false;
async function icuPull(manual){
  const L = links().intervals;
  if (!L || icuBusy || (STANDALONE && sbSession && !logCol) || (!manual && ((L.pull === false && L.well === false) || Date.now() - icuAt < 5 * 60000))) return;
  icuBusy = true; icuAt = Date.now();
  try {
    let nw = 0;
    if (L.well !== false) try { nw = (await icuWell(L)).n; } catch (e) { if (e.code === "key") throw e; }
    if (!manual && L.pull === false){ icuBusy = false; if (L.bad){ delete L.bad; savePrefs(); renderLinks(); } return; }
    const p = n => String(n).padStart(2, "0"), d = new Date(Math.max(L.from || 0, Date.now() - 14 * 864e5));
    const list = await icuGet(L, `/activities?oldest=${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`);
    const seen = new Set(L.got || []), got = [], added = [];
    (Array.isArray(list) ? list : []).filter(a => !seen.has(String(a.id)) && !a._note && a.source !== "STRAVA")   // Strava's own activities come as empty stubs
      .sort((a, b) => (a.start_date_local || "") < (b.start_date_local || "") ? -1 : 1).forEach(a => {
        got.push(String(a.id));
        const e = importActivity({ id: "icu" + a.id, name: a.name, sport_type: a.type, trainer: !!a.trainer, start_date: a.start_date || a.start_date_local, start_date_local: a.start_date_local,
          moving_time: a.moving_time, elapsed_time: a.elapsed_time, distance: a.distance || a.icu_distance, elevation: a.total_elevation_gain, average_speed: a.average_speed,
          max_speed: a.max_speed, run: icuRun(a), average_heartrate: a.average_heartrate, max_heartrate: a.max_heartrate, average_cadence: a.average_cadence, average_watts: a.icu_average_watts, calories: a.calories,
          device_name: a.device_name }, "intervals");
        if (e) added.push(e);
      });
    if (got.length){ L.got = (L.got || []).concat(got).slice(-80); savePrefs(); }
    if (L.bad){ delete L.bad; savePrefs(); renderLinks(); }
    imported(added);
    if (await icuFiles(L, Array.isArray(list) ? list : [])) syncRender();
    if (manual && !added.length) toast(nw ? "Gewicht en fysiologie bijgewerkt. Geen nieuwe activiteiten." : "Geen nieuwe activiteiten op intervals.icu.");
  } catch (e) {
    if (e.code === "key"){ L.bad = true; savePrefs(); renderLinks(); if (manual) toast("intervals.icu weigert je API-sleutel. Koppel opnieuw met een nieuwe sleutel."); }
    else if (manual) toast("intervals.icu is niet bereikbaar. Probeer het later opnieuw.");
  }
  icuBusy = false;
}
// New activities from the linked apps: on start, after syncing and when the app comes back to the front.
function pullLinks(){ if (!STANDALONE) return; stravaPull(); icuPull(); healthPull(); bodySync(); }
// Analytics always shows fresh Garmin numbers: fetch when you open it (at most once a minute) and every 5 minutes while the app is open.
function statsSync(){ if (!STANDALONE) return; bodySync(); if (!(prefs.links || {}).intervals || Date.now() - icuAt < 60000) return; icuAt = 0; icuPull(); }
setInterval(() => { if (!document.hidden) pullLinks(); }, 5 * 60000);
async function stravaConnect(){
  if (!sbSession){ toast("Log eerst in bij Instellingen → Account en gegevens. Zo blijft je koppeling bewaard."); return; }
  let cfg = {}; try { cfg = await sbFn("strava", { action: "config" }); } catch {}
  if (!cfg.client_id){ toast("De Strava-koppeling is nog niet ingesteld op de server."); return; }
  linksChecked = 0;
  const mobile = /Android|iPhone|iPad/i.test(navigator.userAgent), back = location.origin + location.pathname;
  const state = "strava." + [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, "0")).join("");
  try { localStorage.setItem("fpt.stravaState", state); } catch {}
  location.href = `https://www.strava.com/oauth/${mobile ? "mobile/" : ""}authorize?client_id=${encodeURIComponent(cfg.client_id)}&response_type=code&redirect_uri=${encodeURIComponent(back)}&approval_prompt=auto&scope=read,activity:read_all,activity:write&state=${state}`;
}
// Back from Strava: ?code=…&scope=…&state=strava.<random>
async function stravaFromUrl(){
  const q = new URLSearchParams(location.search);
  const st = q.get("state") || "";
  if (!/^strava(\.|$)/.test(st)) return;
  try { history.replaceState(null, "", location.pathname + location.hash); } catch {}
  const later = m => setTimeout(() => toast(m), 600);
  let want = ""; try { want = localStorage.getItem("fpt.stravaState") || ""; localStorage.removeItem("fpt.stravaState"); } catch {}
  if (!want || st !== want) return later("Strava is niet gekoppeld.");
  if (q.get("error") || !q.get("code")) return later("Strava is niet gekoppeld.");
  const scope = q.get("scope") || "";
  if (!scope.includes("activity:write")) return later("Vink bij Strava ook het uploaden van activiteiten aan, anders kan FPT je training er niet op zetten.");
  try {
    const j = await sbFn("strava", { action: "exchange", code: q.get("code") }), old = links().strava || {};
    // a week back, so a run you just did on your Garmin comes along right away
    links().strava = { name: j.athlete || "", auto: old.auto !== false, sent: old.sent || [], got: old.got || [], read: scope.includes("activity:read"), from: old.from || Date.now() - 7 * 864e5 };
    savePrefs(); renderLinks();
    later(scope.includes("activity:read") ? "Strava gekoppeld. Je trainingen gaan er vanzelf naartoe, en je activiteiten (ook van je Garmin) komen in je logboek." : "Strava gekoppeld. Je trainingen gaan er voortaan vanzelf naartoe.");
    pulledAt = 0; setTimeout(() => stravaPull(), 1500);
  } catch { later("Strava koppelen lukte niet. Probeer het opnieuw."); }
}
