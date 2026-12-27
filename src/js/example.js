// ---------- Voorbeeld: Data en Planning met gesimuleerde gegevens zolang je zelf nog niets gelogd hebt ----------
// Nothing of it is ever kept: withExample swaps the sample in only while a piece of the page is drawn and puts your own state back at once,
// so no save, back-up or sync sees it (the pictures of the tour work the same way, tour-shots.js). Controls that would change something are
// held back while the sample is on screen.
const LS_EXAMPLE = "fpt.example";   // "off": you chose to see your own, still empty, pages
const exPick = {};                  // per page, what you chose since the app started
let exDepth = 0, exKept = null;

const EX_KG = { "Bench Press": 60, "Overhead Press": 35, "Incline Dumbbell Press": 20, "Lateral Raise": 8, "Overhead Triceps Extension": 17.5,
  "Deadlift": 100, "Lat Pulldown": 50, "Seated Cable Row": 50, "Face Pull": 20, "Barbell Curl": 25, "Hammer Curl": 12,
  "Back Squat": 80, "Romanian Deadlift": 70, "Leg Press": 140, "Leg Curl": 35, "Walking Lunge": 14, "Standing Calf Raise": 60 };

// Twelve weeks: push, pull and legs with stretching after them, an easy and a long run, now and then intervals, core or a bike ride.
// The names come from the app's own routines, so muscles, colours and graphs are right.
function exampleLog(){
  const t = today(); if (exKept && exKept.day === t) return exKept;
  const mon = weekOf(t), lg = {}, rec = {};
  const at = (d, m) => new Date(new Date(d + "T17:30").getTime() + m * 6e4).toISOString();
  const chance = (a, b) => Math.sin(a * 12.9898 + b * 78.233);   // the same every time
  const dayOf = d => lg[d] = lg[d] || { date: d, days: [], ex: {} };
  const train = (d, id, i, w) => {
    const s = findScheme(id), plan = s.days[i], x = dayOf(d);
    x.days.push(`${s.name} · ${plan.name}`);
    plan.ex.forEach((e, n) => {
      const k = keyOf(e[0]), o = Object.keys(x.ex).length, reps = parseInt(String(e[2]).split("–").pop(), 10) || 10;
      const base = EX_KG[e[0]] || 0, step = base > 30 ? 2.5 : 1, kg = base ? Math.round(base * (1 + w * .016) / step) * step : 0;
      const sets = Array.from({ length: +e[1] || 2 }, (_, j) => e[5] === "time" ? { w: 0, r: reps, u: "s", t: at(d, o * 8 + j * 2) }
        : { w: kg, r: Math.max(1, reps - j - (chance(w * 7 + n, j) > .6 ? 1 : 0)), t: at(d, o * 8 + j * 2) });
      x.ex[k] = { name: e[0], order: o, sets };
      if (kg) rec[k] = { best: Math.max(kg, (rec[k] || {}).best || 0), last: kg, date: at(d, o * 8) };
    });
  };
  const cardio = (d, label, c) => { const x = dayOf(d); x.days.push(label); (x.cardio = x.cardio || []).push(c); };
  const run = (d, type, name, km, pace, hr, w) => {
    km = Math.round(km * 10) / 10;
    const secs = Math.round(km * pace * 60), samples = [];
    for (let s = 0; s <= secs; s += 15){
      const f = s / secs, surge = type !== "Intervallopen" ? 0 : Math.floor(s / 150) % 2 ? .18 : -.16;
      samples.push({ t: s, d: km * 1000 * f, v: km * 1000 / secs * (1 + .05 * Math.sin(s / 170) + surge), alt: 12 + 7 * Math.sin(f * 6.3),
        h: Math.round(hr - 24 * Math.exp(-s / 200) + 4 * Math.sin(s / 130) + f * 6 + surge * 40), c: Math.round(168 + 4 * Math.sin(s / 90) + surge * 30) });
    }
    const c = { type, min: Math.round(secs / 60), km, kcal: Math.round(km * 72), t: at(d, 0) };
    const a = { sport_type: "Run", distance: km * 1000, moving_time: secs, average_heartrate: hr, calories: c.kcal, rec: samples,
      run: { step: 1 + w * .006, vr: 9 - w * .08, vo: 9.4 - w * .07, gct: 272 - w * 2, load: Math.round(km * 14), te: 2.8 } };
    cardio(d, `Lopen · ${name}`, withRunData(c, a) || c);
  };
  for (let w = 0; w < 12; w++){
    const d = i => addDays(mon, 7 * (w - 11) + i), past = i => d(i) < t;
    if (past(0)){ train(d(0), "ppl", 0, w); if (w % 2 === 0) train(d(0), "mobility", 0, w); }
    if (past(1)) w % 3 === 2 ? run(d(1), "Intervallopen", "Intervallen", 4.5 + w * .1, 5.6 - w * .03, 160, w) : run(d(1), "Lopen", "Rustige duurloop", 4.5 + w * .2, 6.35 - w * .05, 141, w);
    if (past(2) && w !== 5){ train(d(2), "ppl", 1, w); if (w % 2 === 1) train(d(2), "mobility", 1, w); }
    if (past(3) && w !== 2 && w !== 7) train(d(3), "core", w % 2, w);
    if (past(4)){ train(d(4), "ppl", 2, w); train(d(4), "mobility", 2, w); }
    if (past(5) && w % 3 === 1) cardio(d(5), "Fietsen · Duurrit", { type: "Fietsen", min: 55 + w, km: Math.round((21 + w * .5) * 10) / 10, kcal: 420 + w * 8, hr: 128, t: at(d(5), 0) });
    if (past(6)) run(d(6), "Lopen", "Lange duurloop", 7 + w * .45, 6.55 - w * .04, 146, w);
  }
  return exKept = { day: t, log: lg, records: rec };
}
// Your own settings (language, units, what is folded), with the example's body, plan and goals.
function examplePrefs(){
  const t = today(), first = addDays(weekOf(t), -77), body = {}, waist = {};
  for (let i = 78; i >= 0; i -= 3) body[addDays(t, -i)] = Math.round((82 - (78 - i) * .04 + Math.sin(i) * .35) * 10) / 10;
  [[63, 90], [35, 88], [4, 86]].forEach(([i, cm]) => { waist[addDays(t, -i)] = cm; });
  return Object.assign(JSON.parse(JSON.stringify(prefs)), {
    notes: {}, body, waist, well: {}, dev: {}, custom: [], chal: {}, after: {}, varyBy: {}, kine: {}, lvl: {}, events: {}, own: {}, progStart: {}, links: {},
    deloadStart: "", deloadSnooze: addDays(t, 30), trainGoal: "muscle", daysPerWeek: 6, planDays: [0, 1, 2, 3, 4, 6],
    weekMap: { n: 1, start: first, s: { "0.0": "ppl:n", "0.1": "run:0", "0.2": "ppl:n", "0.3": "core:n", "0.4": "ppl:n", "0.4+": "mobility", "0.6": "run:2" } },
    profile: { birth: "1990-05-14", height: 178 }, sex: prefs.sex || "man", trainer: { on: "str,run", at: first },
    goals: [{ name: "Bench Press", type: "max", v: 80, date: addDays(t, 60) }, { name: "__body", type: "body", v: 77, start: 82, date: addDays(t, 70) },
      { name: "__race10", type: "race", v: 10, date: addDays(t, 56), from: addDays(t, -28), placed: true }] });
}
// Draw with the sample, then your own state again, also in storage.
function withExample(fn){
  if (exDepth) return fn();
  const was = { log, records, prefs, layouts, view, endedAt, skips };
  const keep = [LS_PREFS, LS_VIEW].map(k => [k, localStorage.getItem(k)]);
  exDepth++;
  try {
    const d = exampleLog(); log = d.log; records = d.records; prefs = examplePrefs(); layouts = {}; skips = {}; endedAt = ""; view = { scheme: "ppl", day: 0 };
    if (!statsEx) statsEx = "bench-press";
    return fn();
  } finally {
    exDepth--;
    ({ log, records, prefs, layouts, view, endedAt, skips } = was);
    keep.forEach(([k, v]) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} });
  }
}
// The example is for who has nothing yet; never behind the tour, its film, Instellingen or Delen.
function exampleCan(){ return !Object.keys(log).length && !window.FPT_TOUR && ["welcome", "film", "settings", "friends"].every(id => $(id).hidden); }
// On Data unless you said no; in Planning only when you have no week plan or goal of your own yet.
const ownPlan = () => !!(prefs.weekMap || (prefs.planDays || []).length || (prefs.goals || []).length);
function exampleOn(p){
  if (!exampleCan()) return false;
  if (exPick[p] !== undefined) return exPick[p];
  return localStorage.getItem(LS_EXAMPLE) !== "off" && (p === "stats" || !ownPlan());
}
function exampleBars(){
  if (exDepth) return;
  [["stats", "Stats"], ["plan", "Plan"]].forEach(([p, P]) => {
    const can = exampleCan(), on = can && exampleOn(p);
    $("exBar" + P).hidden = !can; $("exTag" + P).hidden = !on;
    $("exBar" + P).querySelector(".ex-on").hidden = !on; $("exBar" + P).querySelector(".ex-off").hidden = on;
  });
  exampleBlocks(exampleOn("stats"));
}
// With the example every block of Data is there, the muscle map first and open; without it your own choice again. Only at the change,
// so you can still fold blocks while looking.
let exShown = false;
function exampleBlocks(on){
  if (on === exShown) return;
  exShown = on;
  if (!on){ jumpSig = ""; setupModules(); renderJump(); return; }
  const box = $("statsBody"), m = box.querySelector('.mod[data-mod="muscles"]');
  box.classList.remove("mods-less"); $("modMore").hidden = true;
  box.insertBefore(m, box.firstChild); m.classList.remove("closed"); m.querySelector(".mod-toggle").setAttribute("aria-expanded", true);
  jumpSig = ""; renderJump();
}
function exampleSwitch(p){
  const on = !exampleOn(p); exPick[p] = on;
  try { on ? localStorage.removeItem(LS_EXAMPLE) : localStorage.setItem(LS_EXAMPLE, "off"); } catch {}
  p === "plan" ? renderPlanning() : renderStats();
  window.scrollTo(0, 0);
}
["Stats", "Plan"].forEach(P => $("exBar" + P).querySelectorAll("button").forEach(b => b.onclick = () => exampleSwitch(P.toLowerCase())));

// Everything that draws a piece of Data or Planning draws it with the sample while that page shows the example.
const inExample = fn => function (...a){
  const r = (page === "stats" || page === "plan") && exampleOn(page) ? withExample(() => fn.apply(this, a)) : fn.apply(this, a);
  return r;
};
const withBars = fn => function (...a){ const r = fn.apply(this, a); exampleBars(); return r; };
renderStats = withBars(inExample(renderStats));
renderPlanning = withBars(inExample(renderPlanning));
renderCalendar = inExample(renderCalendar);
renderWeek = inExample(renderWeek);
renderTrainer = inExample(renderTrainer);
renderGoals = inExample(renderGoals);
renderRacePlan = inExample(renderRacePlan);
renderVolume = inExample(renderVolume);
renderBodyChart = inExample(renderBodyChart);
renderPhys = inExample(renderPhys);
slideChart = inExample(slideChart);
// "Plan je week" elsewhere in the app means your own week.
const openTrainModOwn = openTrainMod;
openTrainMod = function (id){ if (page === "plan" && exampleOn("plan")){ exPick.plan = false; renderPlanning(); } return openTrainModOwn(id); };

// What only shows something stays; the rest would change your own data from a screen full of someone else's.
const EX_VIEW = ".mod-head, .mod-more, .example-bar, summary, .bodymap svg, .mb, #chartAllToggle, .trend, #chartEx, #chart, .c-nav, #volGroup, #logFilter, #logSearch, .cal-nav, .wk-nav, [data-date], .bc-nav, #bcPeriod, #bcMetric, #heatToggle, #planToggle, #heatWrap";
[["statsView", "stats"], ["planView", "plan"]].forEach(([id, p]) => ["click", "change", "input", "submit", "pointerdown"].forEach(type => $(id).addEventListener(type, e => {
  if (!exampleOn(p) || e.target.closest(EX_VIEW)) return;
  e.stopPropagation();
  if (type === "pointerdown") return;
  e.preventDefault();
  if (type !== "input") toast("Dit is een voorbeeld. Tik bovenaan op ‘Toon mijn eigen gegevens’ om zelf iets in te vullen.");
}, true)));
