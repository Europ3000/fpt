// ---------- Hypes: your year as a film (Jouw FPT-jaar) and the challenges of the month ----------
// Nothing goes to a server: both are worked out from the log on this device; the challenge link only holds month, kind and number.

// ----- Your year -----
// From 15 December the running year, in January the past one; outside those weeks there is none.
const yearNow = (d = today()) => d.slice(5) >= "12-15" ? d.slice(0, 4) : d.slice(5, 7) === "01" ? String(+d.slice(0, 4) - 1) : "";
const YEAR_MIN = 5;   // fewer trainings make no film
const YEAR_WEIGHTS = [[40000, "✈️", "vliegtuigen"], [12000, "🚌", "stadsbussen"], [6000, "🐘", "olifanten"], [1500, "🚗", "auto's"], [500, "🎹", "vleugelpiano's"]];
function yearData(y){
  const dates = Object.keys(log).filter(d => d.slice(0, 4) === y && (Object.keys(log[d].ex || {}).length || (log[d].cardio || []).length)).sort();
  // Rehab exercises stay out of it: a picture you share should not tell which injury you have.
  const kine = new Set(KINE_EX.map(e => keyOf(e[0])));
  const o = { y, days: dates.length, dates: new Set(dates), sets: 0, volume: 0, mins: 0, km: 0, cardio: 0, prs: 0, top: null, riser: null, streak: 0, wd: 0, month: 0 };
  const count = {}, first = {}, best = {}, before = {}, wds = Array(7).fill(0), months = Array(12).fill(0);
  const top1 = e => Math.max(0, ...workSets(e.sets).map(s => s.w > 0 ? e1rm(s) : 0));
  Object.keys(log).filter(d => d.slice(0, 4) < y).forEach(d => Object.entries(log[d].ex || {}).forEach(([k, e]) => { before[k] = Math.max(before[k] || 0, top1(e)); }));
  dates.forEach(d => {
    const s = log[d], ts = []; let n = 0;
    Object.entries(s.ex || {}).forEach(([k, e]) => {
      e.sets.forEach(x => { n++; o.volume += (x.w || 0) * (x.r || 0); const t = new Date(x.t).getTime(); if (t) ts.push(t); });
      if (kine.has(k)) return;
      const c = count[k] || (count[k] = { name: e.name, n: 0 }); c.n++;
      const v = top1(e); if (!v) return;
      if (first[k] == null) first[k] = v;
      const old = Math.max(before[k] || 0, best[k] || 0); if (old && v > old) o.prs++;
      best[k] = Math.max(best[k] || 0, v);
    });
    // imported sets all carry one time and sets added later stretch the day: then count 2.5 minutes a set
    const span = ts.length > 1 ? (Math.max(...ts) - Math.min(...ts)) / 60000 + 3 : 0;
    o.sets += n; o.mins += span >= n && span <= 180 ? span : n * 2.5;
    (s.cardio || []).forEach(c => { o.cardio += c.min || 0; o.mins += c.min || 0; o.km += c.km || (c.m ? c.m / 1000 : 0); });
    const day = new Date(d + "T12:00"); wds[day.getDay()]++; months[day.getMonth()]++;
  });
  o.top = Object.values(count).sort((a, b) => b.n - a.n)[0] || null;
  const up = Object.keys(best).map(k => ({ name: count[k].name, gain: Math.round((best[k] - first[k]) * 2) / 2 })).sort((a, b) => b.gain - a.gain)[0];
  o.riser = up && up.gain > 0 ? up : null;
  let run = 0, prev = "";
  [...new Set(dates.map(weekOf))].sort().forEach(w => { run = prev && addDays(prev, 7) === w ? run + 1 : 1; o.streak = Math.max(o.streak, run); prev = w; });
  o.wd = wds.indexOf(Math.max(...wds)); o.month = months.indexOf(Math.max(...months));
  o.mins = Math.round(o.mins); o.cardio = Math.round(o.cardio); o.km = Math.round(o.km * 10) / 10;
  return o;
}
const wdName = i => new Date(2023, 0, 1 + i, 12).toLocaleDateString(LOC(), { weekday: "long" });   // 1 January 2023 was a Sunday
const moName = (i, how = "long") => new Date(2023, i, 1, 12).toLocaleDateString(LOC(), { month: how });
const bigNum = v => v.toLocaleString(LOC(), { maximumFractionDigits: 1, numberingSystem: "latn" });
const hoursText = m => m < 120 ? tr(`${m} min`) : tr(`${bigNum(Math.round(m / 60))} uur`);
function yearWeight(kg){
  const w = YEAR_WEIGHTS.find(x => kg / x[0] >= 2); if (!w) return null;
  return { icon: w[1], text: tr(`Dat weegt evenveel als ${fmt(Math.round(kg / w[0]))} ${w[2]}`) };
}
// The year in the shape of one training, for the twelve story styles.
function yearStory(o){
  const rows = [];
  if (o.top) rows.push([tr("Vaakst gedaan"), o.top.name, ""]);
  if (o.riser) rows.push([tr("Sterkste stijger"), `${o.riser.name} +${fw(o.riser.gain)}`, ""]);
  rows.push([tr("Langste reeks"), tr(`${o.streak} ${o.streak === 1 ? "week" : "weken"}`), ""]);
  rows.push([tr("Favoriete dag"), wdName(o.wd), ""]);
  rows.push([tr("Drukste maand"), moName(o.month), ""]);
  if (o.km >= 1) rows.push([tr("Afstand"), tr(fmt(o.km) + " km"), ""]);
  return { title: tr(`Mijn jaar ${o.y}`), date: yearSpan(o), sub: tr("Jouw FPT-jaar"), rows: rows.slice(0, o.prs ? 5 : 6),
    tiles: [{ lab: tr("Trainingen"), v: o.days, unit: "" }, { lab: tr("Tijd"), v: Math.max(1, Math.round(o.mins / 60)), unit: tr("uur") },
      o.volume ? { lab: tr("Volume"), v: Math.round(toU(o.volume)), unit: U() } : { lab: tr("Cardio"), v: o.cardio, unit: "min" }],
    pr: o.prs ? String(o.prs) : "", prLabel: tr("Nieuwe records"), rtl: document.documentElement.dir === "rtl" };
}
const yearSpan = o => o.y === today().slice(0, 4) ? tr(`Tot en met ${longDate(today())}`) : `${longDate(o.y + "-01-01")} – ${longDate(o.y + "-12-31")}`;
// ----- The film: scenes of FILM_S seconds, drawn on the story canvas -----
const FILM_S = 3;
const FILM_LOOK = {
  retro: { bg: "#f3e8d2", ink: "#2a1d14", mut: "#7b6552", a: "#cf3f1f", b: "#a8650a", c: "#157a6e", off: "rgba(42,29,20,.12)", num: "900 {s}px Fraunces", txt: "700 {s}px Inter" },
  plain: { bg: "#0f172a", ink: "#ffffff", mut: "#a8b5c8", a: "#ff4d17", b: "#4d8bff", c: "#ffb020", off: "rgba(255,255,255,.12)", num: "italic 800 {s}px 'Barlow Condensed'", txt: "700 {s}px Inter" },
  future: { bg: "#0a0720", ink: "#e8ecff", mut: "#9aa3c7", a: "#22d3ee", b: "#a78bfa", c: "#f472b6", off: "rgba(232,236,255,.12)", num: "800 {s}px Orbitron", txt: "700 {s}px Inter" }
};
function yearFilm(o, fam){
  const L = FILM_LOOK[fam] || FILM_LOOK.retro, W = STORY_W, H = STORY_H, cx = W / 2, rtl = document.documentElement.dir === "rtl";
  const line = (x, text, y, size, col, font = L.txt, max = W - 160) => { x.fillStyle = col; x.textAlign = "center"; fitFont(x, text, font, size, max); x.fillText(text, cx, y); };
  // text enters from below, one after the other
  const rise = (x, t, at, draw) => { const u = easeOut(phase(t, at, at + .5)); if (!u) return; x.save(); x.globalAlpha *= u; x.translate(0, (1 - u) * 70); draw(); x.restore(); };
  const big = (x, t, v, y, dec) => { const n = v * easeOut(phase(t, .3, 1.6)); line(x, bigNum(dec ? Math.round(n * 10) / 10 : Math.round(n)), y, 330, L.a, L.num); };
  const logo = (x, A, t, y, size) => { const z = size * popIn(phase(t, .1, 1)); if (A.logo && z > 0) x.drawImage(A.logo, cx - z / 2, y - z / 2, z, z); };
  const scenes = [];
  scenes.push((x, t, A) => {
    logo(x, A, t, 560, 340);
    rise(x, t, .4, () => line(x, tr("Jouw FPT-jaar"), 880, 74, L.ink));
    x.save(); const k = popIn(phase(t, .7, 1.6)); x.translate(cx, 1150); x.scale(k, k); x.translate(-cx, -1150); if (k > 0) line(x, o.y, 1270, 400, L.a, L.num); x.restore();
    rise(x, t, 1.4, () => line(x, tr("Klaar voor de terugblik?"), 1440, 50, L.mut));
  });
  scenes.push((x, t) => {
    rise(x, t, 0, () => line(x, tr("Zo vaak kwam je opdagen"), 420, 56, L.mut));
    big(x, t, o.days, 760);
    rise(x, t, .3, () => line(x, tr(o.days === 1 ? "training" : "trainingen"), 860, 72, L.ink));
    // one row a month, one dot a day; your trainings light up in order
    const left = 170, step = 27, top = 1000, shown = Math.ceil(o.days * phase(t, .6, 2.2)), on = new Set([...o.dates].slice(0, shown));
    for (let m = 0; m < 12; m++){
      const y = top + m * 46; x.fillStyle = L.mut; x.font = "600 24px Inter"; x.textAlign = "right"; x.fillText(moName(m, "short").replace(".", ""), left - 24, y + 9);
      const len = new Date(+o.y, m + 1, 0).getDate();
      for (let d = 1; d <= len; d++){
        const hit = on.has(`${o.y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`);
        x.fillStyle = hit ? [L.a, L.b, L.c][m % 3] : L.off; x.beginPath(); x.arc(left + d * step - 14, y, hit ? 12 : 8, 0, Math.PI * 2); x.fill();
      }
    }
  });
  const wt = yearWeight(o.volume);
  if (wt) scenes.push((x, t) => {
    rise(x, t, 0, () => line(x, tr("Alles samen tilde je"), 480, 56, L.mut));
    big(x, t, Math.round(toU(o.volume)), 830);
    rise(x, t, .3, () => line(x, U(), 950, 80, L.ink, L.num));
    const k = popIn(phase(t, 1.1, 1.9)); if (k > 0){ x.save(); x.translate(cx, 1220); x.scale(k, k); x.rotate(Math.sin(t * 5) * .05); x.textAlign = "center"; x.fillStyle = L.ink; x.font = "260px system-ui, sans-serif"; x.fillText(wt.icon, 0, 90); x.restore(); }
    rise(x, t, 1.5, () => line(x, wt.text, 1480, 52, L.ink));
  });
  if (o.km >= 5) scenes.push((x, t) => {
    rise(x, t, 0, () => line(x, tr("Zo ver bracht je conditie je"), 560, 56, L.mut));
    const far = Math.round(unitShown("km", o.km) * 10) / 10; big(x, t, far, 900, far < 100);
    rise(x, t, .3, () => line(x, unitName("km"), 1020, 80, L.ink, L.num));
    const u = easeOut(phase(t, .4, 2.2)); x.lineCap = "round"; x.lineWidth = 16;
    [[L.off, 1], [L.c, u]].forEach(([col, to]) => { x.strokeStyle = col; x.beginPath(); for (let i = 0; i <= 80 * to; i++){ const px = 140 + i * 10, py = 1290 + Math.sin(i / 9) * 70; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); });
    rise(x, t, 1.4, () => line(x, tr(`${bigNum(o.cardio)} minuten cardio`), 1510, 52, L.ink));
  });
  if (o.top) scenes.push((x, t) => {
    rise(x, t, 0, () => line(x, tr("Je vaste maatje dit jaar"), 520, 56, L.mut));
    rise(x, t, .3, () => line(x, o.top.name, 720, 150, L.a, L.num));
    rise(x, t, .7, () => line(x, tr(`${o.top.n} keer gedaan`), 830, 56, L.ink));
    if (o.riser){
      rise(x, t, 1.1, () => { x.fillStyle = L.off; roundRect(x, 110, 1010, W - 220, 380, 44); x.fill(); line(x, tr("Sterkste stijger"), 1110, 44, L.mut); line(x, `+${fw(o.riser.gain)}`, 1250, 130, L.c, L.num); line(x, `${o.riser.name} · ${tr("geschatte 1RM")}`, 1335, 44, L.ink, L.txt, W - 300); });
    }
  });
  scenes.push((x, t) => {
    rise(x, t, 0, () => line(x, tr("Je langste reeks"), 480, 56, L.mut));
    big(x, t, o.streak, 830);
    rise(x, t, .3, () => line(x, tr(o.streak === 1 ? "week op rij" : "weken op rij"), 940, 64, L.ink));
    [[tr("Favoriete dag"), wdName(o.wd), L.b], [tr("Drukste maand"), moName(o.month), L.c]].forEach(([a, b, col], i) => rise(x, t, 1 + i * .35, () => {
      const y = 1080 + i * 230; x.fillStyle = L.off; roundRect(x, 110, y, W - 220, 200, 44); x.fill(); line(x, a, y + 70, 40, L.mut); line(x, b, y + 155, 84, col, L.num); }));
  });
  scenes.push((x, t, A) => {
    logo(x, A, t, 330, 220);
    rise(x, t, .1, () => line(x, tr(`Mijn jaar ${o.y}`), 580, 110, L.ink, L.num));
    const cells = [[fmt(o.days), tr("trainingen")], [hoursText(o.mins), tr("getraind")], o.volume ? [`${bigNum(Math.round(toU(o.volume)))} ${U()}`, tr("getild")] : [bigNum(o.cardio), tr("minuten cardio")],
      o.km >= 5 ? [bigNum(Math.round(unitShown("km", o.km) * 10) / 10) + " " + unitName("km"), tr("afgelegd")] : [bigNum(o.sets), "sets"], [String(o.streak), tr(o.streak === 1 ? "week op rij" : "weken op rij")], [String(o.prs), tr(o.prs === 1 ? "record" : "records")]];
    cells.forEach(([v, lab], i) => rise(x, t, .3 + i * .15, () => {
      const c = rtl ? 1 - i % 2 : i % 2, w = 440, bx = 85 + c * 470, y = 690 + (i >> 1) * 270; x.fillStyle = L.off; roundRect(x, bx, y, w, 240, 40); x.fill();
      x.textAlign = "center"; x.fillStyle = [L.a, L.b, L.c][i % 3]; fitFont(x, v, L.num, 104, w - 50); x.fillText(v, bx + w / 2, y + 135);
      x.fillStyle = L.mut; fitFont(x, lab, L.txt, 36, w - 40); x.fillText(lab, bx + w / 2, y + 195); }));
    rise(x, t, 1.3, () => line(x, tr(`Op naar ${+o.y + 1}!`), 1610, 64, L.ink));
  });
  const back = (x, t, A) => {
    x.fillStyle = L.bg; x.fillRect(0, 0, W, H);
    if (fam === "plain"){
      const s = Math.sin(t * .4) * 60; x.fillStyle = "rgba(255,77,23,.9)"; x.beginPath(); x.moveTo(0, 0); x.lineTo(620 + s, 0); x.lineTo(0, 300 + s / 2); x.fill();
      x.fillStyle = "rgba(29,100,242,.9)"; x.beginPath(); x.moveTo(W, H); x.lineTo(420 - s, H); x.lineTo(W, H - 330 - s / 2); x.fill();
    } else if (fam === "future"){
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#060818"); g.addColorStop(1, "#2a0f52"); x.fillStyle = g; x.fillRect(0, 0, W, H);
      A.stars.forEach(([a, b, z, sp], i) => { x.fillStyle = `rgba(200,220,255,${.3 + .25 * Math.sin(t * 2 + i)})`; x.fillRect(a, (b + t * sp * .4) % H, z + 1, z + 1); });
    } else {
      x.save(); x.translate(cx, 700); x.rotate(t * .06);
      for (let i = 0; i < 24; i++){ x.fillStyle = i % 2 ? "rgba(217,151,28,.15)" : "rgba(207,63,31,.07)"; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 1700, i * Math.PI / 12, (i + 1) * Math.PI / 12); x.fill(); }
      x.restore(); x.drawImage(A.grain, 0, 0);
    }
  };
  return { dur: scenes.length * FILM_S, n: scenes.length, draw(x, t, d, A){
    const i = Math.min(scenes.length - 1, Math.floor(t / FILM_S)), s = t - i * FILM_S, last = i === scenes.length - 1;
    x.globalAlpha = 1; x.direction = rtl ? "rtl" : "ltr"; back(x, t, A);
    x.save(); x.globalAlpha = last ? 1 : 1 - phase(s, FILM_S - .25, FILM_S); scenes[i](x, s, A); x.restore();
    x.globalAlpha = .85; line(x, APP_HOST, H - 150, 34, L.ink); x.globalAlpha = 1;
  } };
}
async function openYear(y){
  const o = yearData(y), sh = $("shareSheet"), body = sh.querySelector(".ss-body");
  if (prefs.yearSeen !== y){ prefs.yearSeen = y; savePrefs(); if (page === "today") renderToday(); }
  let fam = storyStyleNow(); fam = STORY_STYLES[fam].fam;
  sh.setAttribute("aria-label", "Jouw FPT-jaar");
  body.innerHTML = `<h2>Jouw FPT-jaar</h2><p class="note">Tik links of rechts op het beeld om terug of verder te gaan.</p>
    <div class="yr-film"><div class="yr-bars" aria-hidden="true"></div><canvas width="540" height="960" role="img" aria-label="${esc(tr(`Je jaar ${y} in beeld`))}"></canvas>
      <button type="button" class="yr-prev" aria-label="Vorige"></button><button type="button" class="yr-next" aria-label="Volgende"></button></div>
    <div class="seg sp-fam" aria-label="Kies je stijl">${STORY_FAMS.map(([f, n]) => `<button type="button" data-fam="${f}">${esc(n)}</button>`).join("")}</div>
    <div class="share-row">${storyMime() ? `<button class="save" type="button" data-yr="video">Maak video</button>` : ""}<button class="share-btn" type="button" data-yr="img">Foto delen</button></div>
    <p class="note sp-status" aria-live="polite">${storyMime() ? "Deel je video op Instagram of TikTok, of stuur hem naar je vrienden." : "Video maken lukt niet in deze browser; deel de foto."}</p>
    <div class="share-row yr-done" hidden></div>
    <button class="ghost wide" type="button" data-yr="more">Meer stijlen</button>
    <div class="share-out" hidden></div>`;
  sh.hidden = false;
  const A = await storyAssets(), cv = body.querySelector(".yr-film canvas"); if (!cv) return;
  const x = cv.getContext("2d"), bars = body.querySelector(".yr-bars"), status = body.querySelector(".sp-status"), done = body.querySelector(".yr-done");
  let film, at = 0, was = performance.now(), busy = false;
  const paint = () => { storyFrame(x, "story", film, reduceMotion ? Math.min(film.dur, (Math.floor(at / FILM_S) + 1) * FILM_S - .3) : at, null, A, cv.width / STORY_W);
    [...bars.children].forEach((b, i) => { b.firstChild.style.width = 100 * clamp01(at / FILM_S - i) + "%"; }); };
  const setFam = f => { fam = f; film = yearFilm(o, f); done.hidden = true; bars.innerHTML = "<i><b></b></i>".repeat(film.n); at = Math.min(at, film.dur); body.querySelectorAll("[data-fam]").forEach(b => { if (b.closest(".share-out")) return; b.setAttribute("aria-pressed", b.dataset.fam === f); }); paint(); };
  body.querySelectorAll(".sp-fam [data-fam]").forEach(b => b.onclick = () => { if (!busy) setFam(b.dataset.fam); });
  setFam(fam);
  const go = dir => { const i = Math.min(film.n - 1, Math.floor(at / FILM_S)); at = Math.max(0, Math.min(film.n - 1, i + dir)) * FILM_S + (reduceMotion ? .01 : 0); paint(); };
  body.querySelector(".yr-prev").onclick = () => go(-1); body.querySelector(".yr-next").onclick = () => go(1);
  const frame = now => {
    if (!cv.isConnected || sh.hidden) return;
    const dt = Math.min(.1, (now - was) / 1000); was = now;
    if (!busy && at < film.dur){ at = Math.min(film.dur, at + dt); paint(); }
    requestAnimationFrame(frame);
  };
  if (!reduceMotion) requestAnimationFrame(frame);
  const file = v => new File([v.blob], `fpt-${y}.${v.ext}`, { type: v.type });
  const mk = body.querySelector('[data-yr="video"]');
  if (mk) mk.onclick = async () => {
    if (busy) return;
    busy = true; mk.disabled = true; done.hidden = true; let v = null;
    try { v = await recordStory(film, "story", null, A, n => { status.textContent = `Video maken… nog ${n} s`; }, film.dur); } catch {}
    busy = false; mk.disabled = false;
    if (!v){ status.textContent = "Video maken lukte niet; deel de foto."; return; }
    status.textContent = v.ext === "mp4" ? "Je video is klaar." : "Je video is klaar (.webm). Instagram aanvaardt die niet altijd; lukt het niet, deel dan de foto.";
    done.innerHTML = `<button class="save" type="button" data-v="share">Video delen</button><button class="share-btn" type="button" data-v="save">Video bewaren</button>`; done.hidden = false;
    done.querySelector('[data-v="share"]').onclick = () => shareOrSave(file(v), "Video bewaard. Open Instagram of TikTok om ze te delen.");
    done.querySelector('[data-v="save"]').onclick = async () => { if (await saveFile(file(v).name, v.blob)) toast("Video bewaard. Open Instagram of TikTok om ze te delen."); };
  };
  body.querySelector('[data-yr="img"]').onclick = async () => {
    let blob; try { blob = await storyPhoto(film, "story", null, A, film.dur); } catch { toast("Afbeelding maken lukte niet."); return; }
    shareOrSave(new File([blob], `fpt-${y}.png`, { type: "image/png" }), "Afbeelding bewaard. Open Instagram om ze te delen.");
  };
  body.querySelector('[data-yr="more"]').onclick = e => { e.target.hidden = true; shareStory(body.querySelector(".share-out"), { date: y, story: yearStory(o) }); };
}

// ----- Challenges of the month: nine kinds, each counting something else -----
// prefs.chal = { "2027-01": { n: 12, at }, "2027-01:km": { n: 50, at }, "2027-01:tick": { n: 15, at, ticks } }: the bare month is
// the training days challenge, the others carry their kind. What you did comes from the log; only "tick" keeps your own ticks.
const CHAL = [["🚀", "Frisse start"], ["❤️", "Hart voor sport"], ["🌱", "Lentekracht"], ["🐇", "Voorjaarssprint"], ["☀️", "Buitenmaand"], ["🌊", "Halfweg"],
  ["🔥", "Zomervuur"], ["🏖️", "Zomerritme"], ["🎒", "Terug in vorm"], ["🍂", "Gouden oktober"], ["🛡️", "IJzeren november"], ["🎄", "Eindspurt"]];
const CHAL_LV = ["Rustig", "Stevig", "Pittig"];
// ic, name (days: the theme of the month), n = the three levels, u = what is counted, b = the unit on the level buttons.
// Never rename a key or change a level: links and prefs.chal use them.
const CHAL_K = {
  days: { n: [8, 12, 16], u: "trainingen", note: "Hoeveel dagen wil je trainen? Elke training telt, ook cardio, yoga of een rustige sessie." },
  km: { ic: "👟", name: "Lange adem", n: [25, 50, 100], u: "km", b: " km", note: "Verzamel kilometers met al je cardio: wandelen, lopen, fietsen, zwemmen of roeien." },
  vol: { ic: "🏋️", name: "Tonnenjager", n: [10000, 25000, 50000], u: "kg", b: " kg", note: "Til samen zoveel gewicht: van elke set tellen de kilo's maal de reps." },
  prs: { ic: "🏆", name: "Recordjager", n: [3, 6, 10], u: "records", note: "Verbeter je geschatte 1RM. Elke oefening waarop je beter doet dan ooit, telt als record." },
  vari: { ic: "🧭", name: "Ontdekker", n: [15, 25, 40], u: "verschillende oefeningen", b: "", note: "Breng afwisseling in je maand. Elke oefening en elke cardiosport telt één keer." },
  wknd: { ic: "🛋️", name: "Weekendheld", n: [3, 5, 7], u: "weekenddagen", note: "Kom van de zetel. Elke zaterdag of zondag met een training telt." },
  early: { ic: "🐓", name: "Vroege vogel", n: [4, 8, 12], u: "vroege trainingen", note: "Begin je dag goed. Elke training die je voor 9 uur begint, telt." },
  legs: { ic: "🦵", name: "Sla geen beendag over", n: [4, 6, 8], u: "beendagen", note: "Elke dag met minstens 3 sets voor je bovenbenen of billen telt." },
  tick: { ic: "🤸", name: "Soepel blijven", n: [10, 15, 20], u: "dagen stretchen", note: "Stretch 5 minuten op een dag en vink het hier zelf af." }
};
const chalKind = id => id.slice(8) || "days", chalId = (m, k) => k === "days" ? m : `${m}:${k}`;
const chalInfo = id => { const k = CHAL_K[chalKind(id)]; return k.name ? [k.ic, k.name] : CHAL[+id.slice(5, 7) - 1]; };
const nextMonth = m => { const y = +m.slice(0, 4), i = +m.slice(5); return i === 12 ? `${y + 1}-01` : `${y}-${String(i + 1).padStart(2, "0")}`; };
const chalMonth = id => new Date(+id.slice(0, 4), +id.slice(5, 7) - 1, 1, 12).toLocaleDateString(LOC(), { month: "long", year: "numeric" });
const daysBetween = (a, b) => Math.round((new Date(b + "T12:00") - new Date(a + "T12:00")) / 864e5);
// The challenges you take part in; one of a kind this version does not know is left alone.
const chalMine = () => Object.keys(prefs.chal || {}).filter(id => prefs.chal[id] && /^\d{4}-(0[1-9]|1[0-2])(:[a-z]+)?$/.test(id) && Object.prototype.hasOwnProperty.call(CHAL_K, chalKind(id)));
const LEG_GROUPS = new Set(["Quadriceps", "Hamstrings", "Billen"]);
// How far you are and on which days it counted: { got, days }.
function chalCount(id){
  const m = id.slice(0, 7), k = chalKind(id);
  if (k === "tick"){ const t = ((prefs.chal || {})[id] || {}).ticks || {}, days = Object.keys(t).filter(d => t[d] && monthOf(d) === m).sort(); return { got: days.length, days }; }
  const all = Object.keys(log).filter(d => monthOf(d) === m && (Object.keys(log[d].ex || {}).length || (log[d].cardio || []).length)).sort();
  const only = f => { const days = all.filter(f); return { got: days.length, days }; };
  const sum = f => { let got = 0; const days = all.filter(d => { const v = f(d); got += v; return v > 0; }); return { got, days }; };
  const exs = d => Object.entries(log[d].ex || {});
  if (k === "km"){ const r = sum(d => (log[d].cardio || []).reduce((a, c) => a + (c.km || (c.m ? c.m / 1000 : 0)), 0)); r.got = Math.round(r.got * 10) / 10; return r; }
  if (k === "vol"){ const r = sum(d => exs(d).reduce((a, [, e]) => a + e.sets.reduce((b, x) => b + (x.w || 0) * (x.r || 0), 0), 0)); r.got = Math.round(r.got); return r; }
  if (k === "wknd") return only(d => [0, 6].includes(new Date(d + "T12:00").getDay()));
  // sets you fill in on another day carry the time of that day: those do not count. Cardio carries its end time.
  if (k === "early") return only(d => exs(d).flatMap(([, e]) => e.sets).concat(log[d].cardio || []).some(x => { const t = new Date(x.t); return !isNaN(t) && dayOf(t) === d && new Date(t - (x.type ? x.min || 0 : 0) * 60000).getHours() < 9; }));
  if (k === "legs") return only(d => exs(d).reduce((a, [, e]) => a + (!isStretch(e.name) && ((MUSCLES[e.name] || [[]])[0]).some(x => LEG_GROUPS.has(muscleGroup(x))) ? workSets(e.sets).length : 0), 0) >= 3);
  if (k === "vari"){ const seen = new Set(); return sum(d => { const was = seen.size; exs(d).forEach(([x]) => seen.add(x)); (log[d].cardio || []).forEach(c => seen.add("c:" + c.type)); return seen.size - was; }); }
  if (k === "prs"){
    const kine = new Set(KINE_EX.map(e => keyOf(e[0]))), best = {};
    const day = d => exs(d).reduce((a, [x, e]) => {
      const v = kine.has(x) ? 0 : Math.max(0, ...workSets(e.sets).map(s => s.w > 0 ? e1rm(s) : 0)), old = best[x] || 0;
      best[x] = Math.max(old, v); return a + (old && v > old ? 1 : 0);
    }, 0);
    Object.keys(log).filter(d => d < m).forEach(day);
    return sum(day);
  }
  return only(() => true);
}
function chalState(id){
  const c = (prefs.chal || {})[id], m = id.slice(0, 7), { got, days } = chalCount(id), n = c ? c.n : 0, now = monthOf(today());
  return { m: id, joined: !!c, n, got, days, ok: !!c && got >= n, wait: m > now ? daysBetween(today(), m + "-01") : 0, left: m === now ? daysBetween(today(), nextMonth(m) + "-01") : 0 };
}
const chalGoal = (id, n) => `${fmt(n)} ${CHAL_K[chalKind(id)].u}`;
const chalScore = s => s.got > s.n ? chalGoal(s.m, s.got) : `${fmt(s.got)} van ${chalGoal(s.m, s.n)}`;
// Months you can still join: the running one while you can make it, the next one from the 21st on, and the one of a friend's link.
const chalOpen = m => { const now = monthOf(today()), late = +today().slice(8) > 20; return m === now ? !late || chalLinked.slice(0, 7) === m : m === nextMonth(now) && (late || chalLinked.slice(0, 7) === m); };
const chalJoined = m => chalMine().filter(id => id.slice(0, 7) === m).sort((a, b) => Object.keys(CHAL_K).indexOf(chalKind(a)) - Object.keys(CHAL_K).indexOf(chalKind(b)));
function chalShown(){
  const m = monthOf(today()), nx = nextMonth(m);
  return [m, nx].filter(x => chalOpen(x) || chalJoined(x).length);
}
// The kinds you did not join yet. Lifting heavier is no goal under 18 or in rehab.
function chalFree(m){
  const s = scheme(), age = profileAge(prefs.profile || {}), no = s.kine ? ["vol", "prs", "legs"] : tipMinor(s, age) ? ["vol", "prs"] : [];
  return Object.keys(CHAL_K).filter(k => !(prefs.chal || {})[chalId(m, k)] && (!no.includes(k) || chalLinked === chalId(m, k)));
}
const chalSel = {};   // the kind you look at, per month
function chalOffer(m){
  const free = chalFree(m), was = (prefs.chalToday || {})[m], k = [chalSel[m], was, free[0]].find(x => free.includes(x));
  return k ? chalId(m, k) : "";
}
function chalCard(id, extra = "", inDelen = true){
  const s = chalState(id), k = chalKind(id), K = CHAL_K[k], [icon, name] = chalInfo(id), m = id.slice(0, 7), pick = K.n.includes(chalPick[id]) ? chalPick[id] : K.n[1];
  const when = s.wait ? (s.wait === 1 ? "Start morgen" : `Start over ${s.wait} dagen`) : s.left === 1 ? "Laatste dag" : `Nog ${s.left} dagen`;
  const ticked = s.days.includes(today());
  return `<div class="ch-card${s.ok ? " ok" : ""}" data-chal="${id}">
    ${s.joined || !inDelen ? "" : `<div class="ch-pick" role="group" aria-label="Kies je challenge">${chalFree(m).map(x => { const [i, n] = chalInfo(chalId(m, x)); return `<button type="button" data-chk="${x}" aria-pressed="${x === k}"><span aria-hidden="true">${i}</span><b>${esc(n)}</b></button>`; }).join("")}</div>`}
    <div class="ch-top"><span class="ch-ic" aria-hidden="true">${icon}</span><div><b>${esc(name)}</b><small><span>${esc(chalMonth(id))}</span> · <span>${esc(when)}</span></small></div></div>
    ${s.joined ? `${s.n <= 20 ? `<div class="ch-dots" role="img" aria-label="${esc(chalScore(s))}">${Array.from({ length: s.n }, (_, i) => `<i class="${i < s.got ? "on" : ""}"></i>`).join("")}</div>`
        : `<div class="mb-track"><div class="mb-fill" style="width:${Math.min(100, Math.floor(s.got / s.n * 100))}%"></div></div>`}
      <p class="ch-n">${s.ok ? "Challenge gehaald!" : esc(chalScore(s))}</p>
      ${k === "days" ? "" : `<p class="note">${esc(K.note)}</p>`}
      ${k === "tick" && s.left ? `<button class="${ticked ? "ghost" : "save"}" type="button" data-ch="tick" aria-pressed="${ticked}">${ticked ? "✓ Vandaag gedaan" : "Vandaag afvinken"}</button>` : ""}
      ${chalButtons("data-ch")}
      ${s.ok ? "" : `<button class="reset" type="button" data-ch="stop">Stoppen met deze challenge</button>`}`
    : `<p class="note">${esc(K.note)}</p>
      <div class="seg" aria-label="Kies je aantal">${K.n.map((n, i) => `<button type="button" data-chn="${n}" aria-pressed="${n === pick}"><span>${CHAL_LV[i]}</span> <span>${n}${K.b == null ? "×" : K.b}</span></button>`).join("")}</div>
      <div class="ch-join"><button class="save" type="button" data-ch="join">Ik doe mee</button>${extra}</div>
      ${inDelen ? "" : `<button class="ghost wide" type="button" data-ch="all">Andere challenges bekijken</button>`}`}
  </div>`;
}
// The same three buttons everywhere in Delen: your messaging app, a picture for Instagram and a copy.
const shareTrio = (attr, ig = "story", copy = "Kopieer link") => `<div class="share-row share-icons">${chatBtn(`${attr}="chat"`)}<button class="share-btn sb-ig" type="button" ${attr}="${ig}"><span aria-hidden="true">◎</span> Instagram</button><button class="share-btn sb-link" type="button" ${attr}="copy"><span aria-hidden="true">⧉</span> <span>${copy}</span></button></div>`;
const chalButtons = attr => `<p class="label">Daag vrienden uit</p>${shareTrio(attr)}`;
const chalPick = {};   // the number you tapped, or the one in a friend's link, until you join
const chalBadges = () => chalMine().filter(id => id.slice(0, 7) < monthOf(today()) && chalState(id).ok).sort().reverse();
function wireChal(box, redraw){
  box.querySelectorAll("[data-chal]").forEach(card => {
    const id = card.dataset.chal, m = id.slice(0, 7);
    card.querySelectorAll("[data-chk]").forEach(b => b.onclick = () => {
      chalSel[m] = b.dataset.chk; redraw();
      const again = box.querySelector(`[data-chal="${chalId(m, b.dataset.chk)}"] [data-chk="${b.dataset.chk}"]`); if (again) again.focus({ preventScroll: true });
    });
    card.querySelectorAll("[data-chn]").forEach(b => b.onclick = () => { chalPick[id] = +b.dataset.chn; card.querySelectorAll("[data-chn]").forEach(o => o.setAttribute("aria-pressed", o === b)); });
    card.querySelectorAll("[data-ch]").forEach(b => b.onclick = () => {
      const a = b.dataset.ch, n = chalState(id).n;
      if (a === "join"){ joinChal(id, chalPick[id] || CHAL_K[chalKind(id)].n[1]); redraw(); toast("Je doet mee. Daag nu je vrienden uit!"); }
      else if (a === "stop"){ const sn = takeSnapshot(), c = Object.assign({}, prefs.chal); delete c[id]; prefs.chal = c; savePrefs(); redraw(); const after = takeSnapshot(); toast("Challenge verwijderd", () => { restoreSnapshot(sn, after); redraw(); toast("Ongedaan gemaakt"); }); }
      else if (a === "tick") { tickChal(id); redraw(); }
      else if (a === "all"){ openFriends(); $("hypeFold").open = true; setTimeout(() => $("hypeFold").scrollIntoView({ block: "start" }), 50); }
      else if (a === "chat") chatSend(chalInvite(id, n), chalLink(id, n));
      else if (a === "copy") copyLink(chalLink(id, n));
      else { copyInvite(chalInvite(id, n)); openChalStory(id); }
    });
  });
}
function joinChal(id, n){ prefs.chal = Object.assign({}, prefs.chal, { [id]: { n, at: today() } }); savePrefs(); }
function tickChal(id){
  const c = prefs.chal[id], t = c.ticks || {};
  prefs.chal = Object.assign({}, prefs.chal, { [id]: Object.assign({}, c, { ticks: Object.assign({}, t, { [today()]: !t[today()] }) }) }); savePrefs();
}
const chalLink = (id, n) => SHARE_BASE + `#chal=${id.replace(":", ".")}.${n}`;
const chalInvite = (id, n = chalState(id).n) => tr(`Ik doe mee aan de challenge ${chalInfo(id)[1]}: ${chalGoal(id, n)} in ${chalMonth(id)}. Doe je mee?`) + "\n" + chalLink(id, n);
// Instagram takes no text along: the invitation goes to the clipboard, for a link sticker on your story.
function copyInvite(text){
  const link = text.slice(text.lastIndexOf("\n") + 1);
  try { navigator.clipboard.writeText(link).then(() => toast("Link gekopieerd. Plak ze als linksticker in je verhaal."), () => {}); } catch {}
}
function openChalStory(id){
  const s = chalState(id), [icon, name] = chalInfo(id), k = chalKind(id);
  const v = k === "vol" ? x => Math.round(toU(x)) : k === "km" ? x => unitShown("km", x) : x => x;
  openDaysStory({ icon, name: tr(name), date: chalMonth(id), days: s.days, score: chalScore(s), done: s.ok, got: v(s.got), of: v(s.n), unit: k === "vol" ? U() : k === "km" ? unitName("km") : "", key: id.slice(0, 7) });
}
// The story picture of a challenge, for the twelve styles.
function openDaysStory(o){
  const sum = o.days.map(d => daySummary(d));
  const story = { title: tr(o.done ? "Challenge gehaald" : "Doe je mee?"), date: o.date, sub: `${o.name} · ${tr(o.score)}`,
    tiles: [{ lab: tr("Doel"), v: o.of, unit: o.unit || "" }, { lab: tr("Stand"), v: o.got, unit: "/ " + o.of }, { lab: tr("Tijd"), v: Math.round(sum.reduce((a, x) => a + x.mins, 0)), unit: "min" }],
    // the training day names can name an injury: only the dates go along
    rows: sum.slice().reverse().map(x => [shortDate(x.date), tr(`${x.mins} min`), ""]), pr: o.done ? o.name : "", prLabel: tr("Badge"), rtl: document.documentElement.dir === "rtl" };
  openStorySheet("Challenge delen", o.icon, o.name, o.score, { date: o.key, story });
}
function openStorySheet(label, icon, name, note, sm){
  const sh = $("shareSheet");
  sh.setAttribute("aria-label", label);
  sh.querySelector(".ss-body").innerHTML = `<h2><span aria-hidden="true">${icon} </span><span translate="no">${esc(name)}</span></h2><p class="note">${esc(note)}</p><div class="share-out" hidden></div>`;
  sh.hidden = false;
  shareStory(sh.querySelector(".share-out"), sm);
}
// A friend's challenge link (#chal=2027-01.12, #chal=2027-01.km.50): shows that challenge with their number; you decide whether to join.
function readChalLink(hash){
  const h = /^#chal=(\d{4})-(0[1-9]|1[0-2])(?:\.([a-z]+))?\.(\d{1,5})$/.exec(hash); if (!h) return "";
  const m = `${h[1]}-${h[2]}`, k = h[3] || "days", now = monthOf(today());
  if (!Object.prototype.hasOwnProperty.call(CHAL_K, k) || !CHAL_K[k].n.includes(+h[4])) return "";
  if (m !== now && m !== nextMonth(now)) return "old";
  const id = chalId(m, k); chalPick[id] = +h[4]; chalSel[m] = k; chalLinked = id;
  return id;
}
let chalLinked = "";
const yearCard = (y, share = "") => `<div class="yr-card"><span class="ch-ic" aria-hidden="true">🎬</span><div><b>${esc(`Jouw FPT-jaar ${y}`)}</b><p class="note">Je trainingen, records en reeksen in een korte film om te delen.</p></div><button class="save" type="button" data-year="${y}">Bekijk je jaar</button>${share}</div>`;
const yearReady = () => { const y = yearNow(); return y && Object.keys(log).filter(d => d.slice(0, 4) === y).length >= YEAR_MIN ? y : ""; };
const wireYear = box => box.querySelectorAll("[data-year]").forEach(b => b.onclick = () => openYear(b.dataset.year));
// Your year in a few lines, for a message.
function yearText(y){
  const st = yearStory(yearData(y));
  return [st.title, ...st.tiles.map(t => `${t.lab}: ${t.v}${t.unit ? " " + t.unit : ""}`), SHARE_BASE].join("\n");
}
async function shareYear(y, how){
  if (how === "ig") return openYear(y);   // the film, with its own video and photo buttons
  if (how === "chat") return void chatSend(yearText(y), SHARE_BASE);
  const text = yearText(y);
  try { await navigator.clipboard.writeText(text); toast("Samenvatting gekopieerd. Plak ze in een bericht."); } catch { prompt("Kopieer het bericht", text); }
}
// Delen: everything there is now, plus the badges you earned.
function renderHype(){
  const box = $("frHype"), won = chalBadges();
  const months = chalShown(), offers = months.filter(chalOpen).map(chalOffer).filter(Boolean);
  // The ones you joined first, then the chooser; "Zelf challenge maken" sits beside the first "Ik doe mee", else with your own ones.
  box.innerHTML = `<h3>Challenges van de maand</h3>${months.map(m => { const o = offers.find(x => x.slice(0, 7) === m); return chalJoined(m).map(id => chalCard(id)).join("") + (o ? chalCard(o, o === offers[0] ? ownNewBtn() : "") : ""); }).join("")}
    ${ownBlock(!offers.length)}
    ${won.length ? `<p class="label">Je badges</p><div class="ch-won">${won.map(m => `<button type="button" data-won="${m}"><span aria-hidden="true">${chalInfo(m)[0]}</span><b>${esc(chalInfo(m)[1])}</b><small>${esc(chalMonth(m))}</small></button>`).join("")}</div>` : ""}`;
  const redraw = () => { renderHype(); if (page === "today") renderToday(); };
  wireChal(box, redraw); wireOwn(box, redraw);
  // A tap on an offered challenge puts that one (back) on Vandaag, until you tap "Niet nu" there; the ones you joined are always there.
  box.querySelectorAll("[data-chal]").forEach(card => card.addEventListener("click", e => {
    const id = card.dataset.chal, m = id.slice(0, 7), t = e.target.closest ? e.target.closest("[data-chk]") : null, k = t ? t.dataset.chk : chalKind(id);
    if ((prefs.chal || {})[id] || (e.target.closest && e.target.closest('[data-ch="stop"], [data-ownnew]')) || (prefs.chalToday || {})[m] === k) return;
    setChalToday(m, k); if (page === "today") renderToday();
  }));
  box.querySelectorAll("[data-won]").forEach(b => b.onclick = () => openChalStory(b.dataset.won));
}
// Vandaag: the film until you saw it (on top), and above the tip your own challenge or an invitation around the start of a month.
const todayBlock = (id, title, html) => `<section class="panel mod" data-mod="${id}">
        ${modHead(title)}
        <div class="mod-body">${html}</div>
      </section>`;
function yearToday(){
  const y = yearReady();
  return y && prefs.yearSeen !== y ? todayBlock("year", "Terugblik", yearCard(y)) : "";
}
// Whether Vandaag invites you for that month (not once you joined one of it).
// prefs.chalToday[month]: the kind you tapped in Delen (true in older versions), false = "Niet nu"; without it the first days of the month decide.
function chalOnToday(m){
  if (chalJoined(m).length || !chalOffer(m)) return false;
  const set = (prefs.chalToday || {})[m], day = +today().slice(8);
  return set != null ? !!set : chalOpen(m) && prefs.chalNo !== m && (m !== monthOf(today()) || day <= 7);
}
function setChalToday(m, on){ prefs.chalToday = Object.assign({}, prefs.chalToday, { [m]: on }); savePrefs(); }
function chalToday(){
  const now = monthOf(today()), ch = [now, nextMonth(now)], free = ch.filter(chalOnToday);
  const joined = ch.flatMap(chalJoined);
  // "Zelf challenge maken" sits where it does in Delen: beside the first "Ik doe mee", else under the cards.
  const cards = joined.map(id => chalCard(id, "", false)).join("")
    + free.map((m, i) => chalCard(chalOffer(m), i ? "" : ownNewBtn(), false) + `<button class="reset ch-no" type="button" data-chno="${m}">Niet nu</button>`).join("")
    + ownList().filter(([, c]) => c.from <= today() && c.to >= today()).map(([id, c]) => ownCard(id, c)).join("");
  return cards ? todayBlock("chal", joined.length + free.length ? "Challenge van de maand" : "Je challenge", cards + (free.length ? "" : `<div class="own-new">${ownNewBtn()}</div>`) + ownFormHtml()) : "";
}
function wireHype(){
  const box = $("todayView"); wireYear(box); wireChal(box, renderToday); wireOwn(box, renderToday);
  box.querySelectorAll("[data-chno]").forEach(b => b.onclick = () => { setChalToday(b.dataset.chno, false); renderToday(); });
}
