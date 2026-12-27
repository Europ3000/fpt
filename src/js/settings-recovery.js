// ---------- Muscle groups (shared by analytics, recovery and swaps) ----------
function muscleGroup(m){
  const base = m.replace(/\s*\(.*\)/, "");
  if (/borst/i.test(base)) return "Borst";
  if (/^Lats/.test(base)) return "Lats";
  if (/^Brachialis/.test(base)) return "Biceps";
  if (/Schuine buikspieren/.test(base)) return "Schuine buikspieren";
  if (/Diepe buikspieren/.test(base)) return "Buikspieren";
  if (/zijkant heup/.test(m)) return "Abductoren";
  if (/^Rotatorenmanchet/.test(base)) return "Rotator cuff";
  if (/^Diepe nekbuigers/.test(base)) return "Nek";
  if (/^Voet/.test(base)) return "Voeten en enkels";
  return base;
}
const knownExercise = n => {
  for (const s of SCHEMES) for (const d of s.days) for (const x of d.ex) if (x[0] === n) return { type: x[4], mode: x[5] || "" };
  const l = LIB.find(x => x[0] === n);
  return l ? { type: l[1], mode: l[2] || "" } : null;
};
const allExerciseNames = () => [...new Set(SCHEMES.filter(kineOffer).flatMap(s => s.days.flatMap(d => d.ex.map(x => x[0]))).concat(LIB.map(l => l[0])))].sort();

// ---------- Settings: theme, kg/lb ----------
const LS_THEME = "ppl.theme", LS_STYLE = "ppl.style";
const STYLES = ["retro", "plain", "future"];
const styleNow = () => { const v = lsGet(LS_STYLE, "plain"); return v === "sport" ? "plain" : STYLES.includes(v) ? v : "plain"; };
// Tab names that are too long in some language shrink until they fit; all four keep the same size.
function fitTabs(){
  if (booting) return;
  const tabs = [...document.querySelectorAll(".view-btn")]; let min = Infinity;
  tabs.forEach(b => { b.style.fontSize = ""; });
  tabs.forEach(b => {
    let fs = parseFloat(getComputedStyle(b).fontSize), n = 0;
    while (b.scrollWidth > b.clientWidth && fs > 8 && n++ < 16){ fs -= .5; b.style.fontSize = fs + "px"; }
    min = Math.min(min, fs);
  });
  tabs.forEach(b => { b.style.fontSize = min + "px"; });
  // the app name stays on two lines, also on narrow phones
  const h = document.querySelector(".brand h1"); if (!h || !h.offsetParent) return;   // hidden in the small header: keep its size
  h.style.fontSize = ""; let fs = parseFloat(getComputedStyle(h).fontSize), k = 0;
  const lines = () => h.getBoundingClientRect().height / parseFloat(getComputedStyle(h).lineHeight);
  while (lines() > 2.2 && fs > 11 && k++ < 24){ fs -= .5; h.style.fontSize = fs + "px"; }
}
function applyTheme(){
  const t = lsGet(LS_THEME, "system"), st = styleNow();
  document.documentElement.setAttribute("data-style", st);
  if (t === "system") document.documentElement.removeAttribute("data-theme"); else document.documentElement.setAttribute("data-theme", t);
  barColour(); fitTabs();
}
// The strip with the clock and the bar at the bottom of the phone follow the style: theme-color and color-scheme for the browser, the icons and
// (where the page does not run behind them) the colours for the app. The top takes the colour of the page's top edge (--bar), the bottom that
// of the tab bar (--card). The opening screen keeps its green. `fpt.bar` keeps the top colour for the script in the head: right from the first paint.
function barColour(){
  const m = document.querySelector('meta[name="theme-color"]'), h = document.documentElement; if (!m) return;
  if (h.classList.contains("first")) { m.content = "#15803d"; return nativeBars("#15803d", "#15803d"); }
  try {
    // The three colours are read in one go (one style calculation).
    const probes = ["var(--bar,var(--paper))", "var(--paper)", "var(--card)"].map(css => {
      const p = document.createElement("i"); p.style.cssText = "position:absolute;visibility:hidden;background-color:var(--paper);background-color:" + css; return p;
    });
    document.body.append(...probes);
    const seen = probes.map(p => getComputedStyle(p).backgroundColor); probes.forEach(p => p.remove());
    const paper = cssHex(seen[1]), top = cssHex(seen[0], paper), card = cssHex(seen[2], paper);
    m.content = top; localStorage.setItem("fpt.bar", top);
    h.style.colorScheme = darkColour(paper) ? "dark" : "light";
    nativeBars(top, card);
  } catch {}
}
// A computed colour as "#15803d"; a see-through one as it looks on `under`. "rgb(…)", "rgba(…)" and "color(srgb …)" (what color-mix gives) are
// worked out here. Anything else goes through a canvas: also right, but the first canvas costs a phone 70 to 80 ms at the start.
function cssHex(css, under = "#ffffff"){
  const hex = a => "#" + a.map(v => Math.round(v).toString(16).padStart(2, "0")).join(""), m = /^(rgba?|color)\((?:srgb )?([\d.e-]+)[, ]+([\d.e-]+)[, ]+([\d.e-]+)(?:[, /]+([\d.e-]+))?\)$/.exec(css);
  if (m){
    const k = m[1] === "color" ? 255 : 1, al = m[5] === undefined ? 1 : +m[5];
    return hex([2, 3, 4].map((n, i) => Math.min(255, Math.max(0, m[n] * k)) * al + parseInt(under.slice(i * 2 + 1, i * 2 + 3), 16) * (1 - al)));
  }
  const c = document.createElement("canvas"); c.width = c.height = 1; const x = c.getContext("2d", { willReadFrequently: true });
  x.fillStyle = under; x.fillRect(0, 0, 1, 1); x.fillStyle = css; x.fillRect(0, 0, 1, 1);
  return hex([...x.getImageData(0, 0, 1, 1).data].slice(0, 3));
}
const darkColour = hex => { const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)); return .299 * r + .587 * g + .114 * b < 128; };
// In the app the icons would follow the phone, not FPT's style. "DARK" = a dark bar, so light icons.
function nativeBars(top, bottom){
  if (!NATIVE) return;
  const icons = (bar, hex) => capCall("SystemBars", "setStyle", { bar, style: darkColour(hex) ? "DARK" : "LIGHT" }).catch(() => {});
  Promise.all([icons("StatusBar", top), icons("NavigationBar", bottom)])
    .then(() => NATIVE_OS === "android" && capCall("FptBars", "set", { top, bottom })).catch(() => {});
}
if (window.matchMedia) try { matchMedia("(prefers-color-scheme: dark)").addEventListener("change", barColour); } catch {}
function renderSettings(){
  const seg = (id, val) => $(id).querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === val));
  seg("segTheme", lsGet(LS_THEME, "system"));
  seg("segStyle", styleNow());
  seg("segUnit", prefs.unit === "lb" ? "lb" : "kg");
  seg("segKb", kbOn() ? "on" : "off");
  renderMascots();
  unitsRedraw();
  renderRestPick();
}
// Melding na je rust sits in Training → Opties.
function renderRestPick(){
  const val = watchOn() ? "watch" : restNoteOn() ? "on" : "off";
  $("segRestNote").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === val));
}

// ---------- Recovery per muscle ----------
const BIG_MUSCLES = ["Borst", "Lats", "Bovenrug", "Quadriceps", "Hamstrings", "Billen", "Onderrug"];
const RECOVERY_SHOWN = ["Borst", "Voorkant schouders", "Zijkant schouders", "Achterkant schouders", "Triceps", "Biceps", "Lats", "Bovenrug", "Onderrug", "Quadriceps", "Hamstrings", "Billen", "Kuiten", "Buikspieren"];
// How fast you recover now, from the recovery score of your latest night (sleep, stress, Body Battery):
// a great night ×1.1, 3 hours of sleep about ×0.7. Without Garmin numbers ×1.
function recoverySpeed(){
  const W = prefs.well || {}, d = [today(), addDays(today(), -1)].find(x => W[x] && recScore(W[x]) != null);
  if (!d) return { f: 1, score: null };
  const score = recScore(W[d]);
  return { f: 0.6 + score / 200, score, o: W[d] };
}
// Hours since the muscle was last trained, against the hours it needs (bigger muscles and more sets need longer).
function recoveryMap(){
  // The longest recovery is 5 days (60 h, many sets, a very bad night): older training days change nothing.
  const last = {}, from = addDays(today(), -10);
  Object.keys(log).filter(d => d >= from).sort().forEach(d => Object.values(log[d].ex).forEach(e => {
    const m = MUSCLES[e.name]; if (!m || !e.sets.length || isStretch(e.name)) return;
    const t = Math.max(...e.sets.map(s => new Date(s.t).getTime())), n = e.sets.length;
    const add = (g, v) => {
      const o = last[g];
      if (!o || t - o.t > 12 * 36e5) last[g] = { t, sets: v };          // a new session for this muscle
      else last[g] = { t: Math.max(t, o.t), sets: o.sets + v };          // same session: add up
    };
    const strong = new Set(m[0].map(muscleGroup));
    strong.forEach(g => add(g, n));
    new Set(m[1].map(muscleGroup)).forEach(g => { if (!strong.has(g)) add(g, n / 2); });
  }));
  const out = {}, now = Date.now(), speed = recoverySpeed().f;
  RECOVERY_SHOWN.forEach(g => {
    const o = last[g];
    if (!o){ out[g] = 100; return; }
    const need = (BIG_MUSCLES.includes(g) ? 60 : 42) * (0.6 + Math.min(o.sets, 12) / 12 * 0.6) / speed;
    out[g] = Math.max(0, Math.min(100, Math.round((now - o.t) / 36e5 / need * 100)));
  });
  return out;
}
function dayReadiness(s, i, rec){
  const groups = new Set();
  exercisesFor(s, i).forEach(x => (MUSCLES[x[0]] || [[]])[0].forEach(m => { const g = muscleGroup(m); if (g in rec) groups.add(g); }));
  if (!groups.size) return 100;
  return Math.round([...groups].reduce((a, g) => a + rec[g], 0) / groups.size);
}
const recClass = v => v >= 90 ? "good" : v >= 60 ? "warn" : "bad";
function renderRecovery(){
  const rec = recoveryMap(), s = scheme(), sp = recoverySpeed();
  const spNote = sp.score == null ? "" : `<p class="note">Herstelscore ${sp.score}% (slaap, stress en Body Battery): ${sp.f < .95 ? "je herstelt trager." : sp.f > 1.05 ? "je herstelt sneller." : "je herstelt normaal."}</p>`;
  const days = s.days.map((d, i) => ({ i, name: d.name, v: dayReadiness(s, i, rec) }));
  const best = days.slice().sort((a, b) => b.v - a.v)[0];
  $("recoveryBody").innerHTML = `
    <div class="rec-chips">${RECOVERY_SHOWN.map(g => `<span class="rchip ${recClass(rec[g])}"><b>${rec[g]}%</b> ${esc(g)}</span>`).join("")}</div>
    ${spNote}
    ${s.days.length > 1 ? `<div class="rec-days">${days.map(d => `<button type="button" class="rday ${recClass(d.v)}${d.i === view.day ? " on" : ""}" data-i="${d.i}"><b>${esc(d.name)}</b><span>${d.v}% hersteld</span></button>`).join("")}</div>
      <p class="note">Best hersteld voor vandaag: <b>${esc(best.name)}</b> (${best.v}%). Groen = klaar (90%+), oranje = bijna, rood = nog vermoeid. Een schatting op basis van je sets en de tijd sinds je training.</p>`
      : `<p class="note">Groen = klaar (90%+), oranje = bijna, rood = nog vermoeid. Een schatting op basis van je sets en de tijd sinds je training.</p>`}`;
  $("recoveryBody").querySelectorAll(".rday").forEach(b => b.onclick = () => { view.day = +b.dataset.i; lsSet(LS_VIEW, view); showPage("train"); render(); scrollToExercise(); });
}

