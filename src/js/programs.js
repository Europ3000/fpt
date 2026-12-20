// ---------- Ready-made programs with a weekly cycle ----------
// cycle: one entry per week; factor scales the suggested weight, reps overrides the target, mainOnly = only the first exercise of the day.
const PROGRAMS = [
  { id:"prog-beginner", name:"Programma: Beginner Full Body", note:"8 weken, 3× per week afwisselend A en B. Elke training iets zwaarder; week 6 is een lichtere herstelweek.",
    program:{ weeks: 8, cycle:[{ name:"Opbouw" },{ name:"Opbouw" },{ name:"Opbouw" },{ name:"Opbouw" },{ name:"Opbouw" },{ name:"Herstelweek", factor:0.6, light:true },{ name:"Opbouw" },{ name:"Test je kracht" }] },
    days:[
      { name:"Full Body A", focus:"Benen, borst, rug, core", ex:[["Back Squat","3","5","2–3 min","legs"],["Bench Press","3","5","2–3 min","push"],["Barbell Row","3","8","2 min","pull"],["Plank","3","30–45","45 s","core","time"]]},
      { name:"Full Body B", focus:"Rug, schouders, benen", ex:[["Deadlift","3","5","3 min","pull"],["Overhead Press","3","5","2 min","push"],["Lat Pulldown","3","8–10","90 s","pull"],["Goblet Squat","3","10","90 s","legs"],["Dumbbell Lateral Raise","3","12–15","60 s","push"]]}
    ]},
  { id:"prog-phul", name:"Programma: PHUL (4 dagen)", note:"Power Hypertrophy Upper Lower: 2 zware krachtdagen en 2 dagen voor spiergroei per week. 6 weken, week 6 lichter.",
    program:{ weeks: 6, cycle:[{ name:"Opbouw" },{ name:"Opbouw" },{ name:"Zwaarder" },{ name:"Zwaarder" },{ name:"Piek", factor:1.02 },{ name:"Herstelweek", factor:0.6, light:true }] },
    days:[
      { name:"Power Upper", focus:"Zwaar duwen en trekken", ex:[["Bench Press","4","3–5","3 min","push"],["Barbell Row","4","3–5","3 min","pull"],["Overhead Press","3","5–8","2 min","push"],["Lat Pulldown","3","6–10","2 min","pull"],["Barbell Curl","2","6–10","90 s","pull"],["Skull Crusher","2","6–10","90 s","push"]]},
      { name:"Power Lower", focus:"Zwaar benen", ex:[["Back Squat","4","3–5","3 min","legs"],["Deadlift","3","3–5","3 min","legs"],["Leg Press","3","10–15","2 min","legs"],["Leg Curl","3","6–10","90 s","legs"],["Standing Calf Raise","4","6–10","60 s","legs"]]},
      { name:"Hypertrophy Upper", focus:"Spiergroei bovenlichaam", ex:[["Incline Dumbbell Press","3","8–12","90 s","push"],["Pec Deck Fly","3","12–15","60 s","push"],["Seated Cable Row","3","8–12","90 s","pull"],["Single-Arm Dumbbell Row","3","8–12","60 s","pull"],["Dumbbell Lateral Raise","3","12–15","60 s","push"],["Incline Dumbbell Curl","3","8–12","60 s","pull"],["Rope Triceps Pushdown","3","10–12","60 s","push"]]},
      { name:"Hypertrophy Lower", focus:"Spiergroei benen", ex:[["Front Squat","3","8–12","2 min","legs"],["Romanian Deadlift","3","8–12","2 min","legs"],["Bulgarian Split Squat","3","8–10 / been","90 s","legs"],["Leg Extension","3","10–15","60 s","legs"],["Lying Leg Curl","3","10–15","60 s","legs"],["Seated Calf Raise","4","10–15","45 s","legs"]]}
    ]},
  { id:"prog-531", name:"Programma: Kracht 5/3/1-stijl", note:"Cyclus van 4 weken voor de 4 hoofdoefeningen: week 1 sets van 5, week 2 sets van 3, week 3 zwaar (5/3/1), week 4 licht. Daarna een nieuwe cyclus, iets zwaarder.",
    program:{ weeks: 4, cycle:[{ name:"Week van 5", reps:"5", factor:0.95, mainOnly:true },{ name:"Week van 3", reps:"3", factor:1, mainOnly:true },{ name:"Zware week (5/3/1)", reps:"3", factor:1.05, mainOnly:true },{ name:"Lichte week", factor:0.6, light:true }] },
    days:[
      { name:"Squat-dag", focus:"Squat + benen", ex:[["Back Squat","3","5","3 min","legs"],["Leg Press","3","10","2 min","legs"],["Leg Curl","3","10","90 s","legs"],["Hanging Leg Raise","3","10","60 s","core","bw"]]},
      { name:"Bench-dag", focus:"Bench press + borst, rug", ex:[["Bench Press","3","5","3 min","push"],["Dumbbell Bench Press","3","10","2 min","push"],["Single-Arm Dumbbell Row","3","10","90 s","pull"],["Rope Triceps Pushdown","3","12","60 s","push"]]},
      { name:"Deadlift-dag", focus:"Deadlift + rug, core", ex:[["Deadlift","3","5","3 min","pull"],["Romanian Deadlift","3","8","2 min","legs"],["Lat Pulldown","3","10","90 s","pull"],["Ab Wheel Rollout","3","10","60 s","core","bw"]]},
      { name:"Press-dag", focus:"Overhead press + schouders, armen", ex:[["Overhead Press","3","5","3 min","push"],["Chin-up","3","5–8","2 min","pull","bw"],["Dumbbell Lateral Raise","3","12–15","60 s","push"],["Barbell Curl","3","10","60 s","pull"]]}
    ]}
];
SCHEMES.push(...PROGRAMS);
function programWeek(s = scheme()){
  if (!s.program) return null;
  const start = (prefs.progStart || {})[s.id];
  if (!start) return null;
  const n = Math.floor(Math.max(0, (new Date(today() + "T12:00") - new Date(start + "T12:00")) / 6048e5));
  const c = s.program.cycle, mod = c[n % c.length];
  return Object.assign({ week: n + 1, inCycle: (n % c.length) + 1, cycleLen: c.length, total: s.program.weeks, round: Math.floor(n / c.length) + 1 }, mod);
}
function ensureProgramStart(s){
  if (!s.program || (prefs.progStart || {})[s.id]) return;
  prefs.progStart = Object.assign({}, prefs.progStart, { [s.id]: today() }); savePrefs();
}
function renderProgram(){
  const s = scheme(), pw = programWeek(s), bar = $("programBar");
  if (!s.program){ bar.hidden = true; return; }
  ensureProgramStart(s);
  const w = programWeek(s);
  bar.hidden = false;
  $("programText").innerHTML = `<b>Week ${w.week}${w.week <= w.total ? " van " + w.total : ""}</b> · ${esc(w.name)}${w.reps ? ` · hoofdoefening ${esc(w.reps)} reps` : ""}${w.factor && w.factor !== 1 ? ` · ${Math.round(w.factor * 100)}% gewicht` : ""}${w.week > w.total ? " · programma klaar, je kunt opnieuw starten" : ""}`;
  $("programRestart").onclick = () => { prefs.progStart = Object.assign({}, prefs.progStart, { [s.id]: today() }); savePrefs(); render(); toast("Programma opnieuw gestart: week 1"); };
}
const lightWeek = () => { const w = programWeek(); return !!(w && w.light); };

// ---------- Swap an exercise for today ----------
function swapMap(){ return Object.fromEntries((skips[markKey("swap")] || []).map(x => x.split("||"))); }
function dayItems(){
  const items = dayItemsBase();
  const q = quickMin();
  return !q || editing ? items : q === LONG_MIN ? longItems(items) : quickItems(items, q);
}
// ---------- Training days per week: fills the week plan and suggests a scheme ----------
const DAY_SPREAD = { 1: [2], 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 3, 4], 6: [0, 1, 2, 3, 4, 5], 7: [0, 1, 2, 3, 4, 5, 6] };
const SCHEME_FOR_DAYS = { 1: "prog-beginner", 2: "pp2", 3: "prog-beginner", 4: "ul", 5: "ppl", 6: "ppl", 7: "ppl" };
function setDaysPerWeek(n){
  prefs.daysPerWeek = n; prefs.planDays = DAY_SPREAD[n].slice(); savePrefs();
  render(); if (page === "today") renderToday();
}
const dayButtons = () => [1, 2, 3, 4, 5, 6, 7].map(n => `<button type="button" class="day-opt" data-days="${n}" aria-pressed="${prefs.daysPerWeek === n}">${n}</button>`).join("");
// ---------- Training goal: muscle, strength or fat loss ----------
// Changes the rep ranges and rest of the weighted exercises, and what the app suggests.
const TRAIN_GOALS = {
  muscle: ["Spieropbouw", "6–12 herhalingen, 1–2 van falen, 10–20 sets per spiergroep per week."],
  strength: ["Kracht", "Zware basisoefeningen in 3–6 herhalingen met lange rust; hulpoefeningen blijven 8–12."],
  fat: ["Vetverlies", "Krachttraining in 10–15 herhalingen met korte rust, plus extra cardio en een klein calorietekort."],
  endurance: ["Conditie", "Hardlopen, fietsen of zwemmen opbouwen, bv. naar een 5 km of marathon, met 2 korte krachttrainingen erbij."],
  athletic: ["Atletisch", "Een mix van conditie, kracht en core: sterk, fit en wendbaar."]
};
const trainGoal = () => TRAIN_GOALS[prefs.trainGoal] ? prefs.trainGoal : "muscle";
function goalAdjust(it){
  if (scheme().youth) return it;   // youth: always light, never the heavy strength ranges
  const g = trainGoal(), mode = it[5] || "";
  if (g === "muscle" || g === "athletic" || mode || !["push", "pull", "legs"].includes(it[4])) return it;
  const out = it.slice(), [lo] = repRange(it[2]);
  if (g === "strength"){ if (lo <= 8){ out[2] = "3–6"; out[3] = "2–3 min"; } }
  else if (g === "endurance"){ out[2] = "10–12"; out[3] = "60 s"; }
  else { out[2] = "10–15"; out[3] = "60 s"; }
  return out;
}
function setTrainGoal(g){ prefs.trainGoal = g; savePrefs(); render(); renderTrainGoalPick(); if (page === "stats"){ renderAdvice(); renderFood(); } }
const goalButtons = () => Object.entries(TRAIN_GOALS).map(([k, [name, desc]]) =>
  `<button type="button" class="goal-opt" data-goal="${k}" aria-pressed="${!!prefs.trainGoal && trainGoal() === k}"><b>${esc(name)}</b><small>${esc(desc)}</small></button>`).join("");
// The "Trainingsdoel" picker at the top of Doelen (Planning): same cards as the welcome carousel.
function renderTrainGoalPick(){
  const box = $("trainGoalPick"); if (!box) return;
  box.innerHTML = goalButtons();
  box.querySelectorAll("[data-goal]").forEach(b => b.onclick = () => setTrainGoal(b.dataset.goal));
}
// ---------- Variation: now and then one exercise of a day makes way for a similar one ----------
// prefs.rot["<scheme>:<day>"] = { ex, alt, at, until, hist: {name: times rotated} }. One rotation per training day
// at a time, so a session never changes more than one exercise. It lasts ROT_DAYS, then the original returns for
// at least ROT_GAP days. Only exercises you did in ROT_MIN sessions or more take part. Automatic only with
// prefs.vary === true (off by default); the ⇄ button at the top (varyBtn) starts one by hand (manual: true).
const ROT_DAYS = 28, ROT_GAP = 21, ROT_MIN = 6;
const sessionsWith = name => { const k = keyOf(name); return Object.keys(log).filter(d => ((log[d].ex || {})[k] || { sets: [] }).sets.length).length; };
const daySets = n => ((log[today()] || { ex: {} }).ex[keyOf(n)] || { sets: [] }).sets.length;
// The rotation running on this training day, if any (an automatic one only while the setting is on).
function activeRotation(items){
  if (editing) return null;
  const s = scheme(); if (s.youth) return null;
  const r = (prefs.rot || {})[dayKey(s, view.day)], plan = items.map(x => x[0]);
  if (!r || today() >= r.until || (!r.manual && prefs.vary !== true)) return null;
  return plan.includes(r.ex) && !plan.includes(r.alt) ? r : null;
}
function rotation(items){
  const act = activeRotation(items);
  if (act || prefs.vary !== true || editing || scheme().youth) return act;
  const r = (prefs.rot || {})[dayKey(scheme(), view.day)], t = today();
  if (r && t < addDays(r.until, ROT_GAP)) return null;
  // Never in the middle of a workout: only before the first set of this day.
  if (items.some(it => daySets(it[0]))) return null;
  return startRotation(items, false);
}
// Picks one exercise of the day and a close variant for it. By hand (manual): any exercise without sets today,
// however often you did it, and no waiting time after the previous rotation.
function startRotation(items, manual){
  const s = scheme(), dk = dayKey(s, view.day), all = prefs.rot || {}, r = all[dk], t = today(), plan = items.map(x => x[0]);
  const hist = (r && r.hist) || {};
  const cand = items.filter(it => ["push", "pull", "legs"].includes(it[4]) && (it[5] || "") !== "time" && it[5] !== "cardio")
    .map(it => ({ n: it[0], times: hist[it[0]] || 0, ses: sessionsWith(it[0]) }))
    .filter(c => manual ? !daySets(c.n) : c.ses >= ROT_MIN && c.n !== (r && r.ex))
    .sort((a, b) => a.times - b.times || (manual && r ? (a.n === r.ex) - (b.n === r.ex) : 0) || b.ses - a.ses);
  for (const c of cand){
    const alt = rotationAlt(c.n, plan, c.times); if (!alt) continue;
    const nr = { ex: c.n, alt, at: t, until: addDays(t, ROT_DAYS), hist: Object.assign({}, hist, { [c.n]: c.times + 1 }) };
    if (manual) nr.manual = true;
    prefs.rot = Object.assign({}, all, { [dk]: nr }); savePrefs();
    return nr;
  }
  return null;
}
// The ⇄ button at the top: swap one exercise of this day for a similar one (4 weeks), or tap again to undo.
function toggleRotation(){
  const items = exercisesFor(scheme(), view.day).map(goalAdjust);
  if (activeRotation(items)) return endRotation();
  const nr = startRotation(items, true);
  if (!nr) return toast("Geen oefening om te vervangen op deze dag");
  renderExercises(); toast(`${nr.alt} in plaats van ${nr.ex}, 4 weken`);
}
function endRotation(){
  const dk = dayKey(scheme(), view.day), r = (prefs.rot || {})[dk]; if (!r) return;
  prefs.rot = Object.assign({}, prefs.rot, { [dk]: Object.assign({}, r, { until: today() }) }); savePrefs();
  renderExercises(); toast(`${r.ex} staat terug`);
}
function dayItemsBase(){
  const items = exercisesFor(scheme(), view.day);
  if (editing) return items;
  const sw = swapMap(), base = items.map(goalAdjust), rot = rotation(base);
  return base.map(it => {
    const r = rot && rot.ex === it[0] ? rot : null;
    let alt = sw[it[0]], tag = "";
    if (r && alt === it[0]){ const o = it.slice(); o[7] = ""; o[8] = "back"; o[9] = r.alt; return o; }   // "Toestel bezet": the previous exercise today
    if (!alt && r){ alt = r.alt; tag = "rot"; }
    if (!alt) return it;
    const k = knownExercise(alt) || { type: it[4], mode: it[5] || "" };
    const lib = LIB.find(l => l[0] === alt);
    return [alt, it[1], lib ? lib[5] : it[2], it[3], k.type, k.mode, it[6], it[0], tag, r ? r.until : ""];
  });
}
// For the long-term variation: a close variant of the same movement (Bench Press → Dumbbell Bench Press), same kind
// (weights stay weights), and nothing that looks like another exercise of the day (no Chest Dip next to Dips).
const ROT_SKIPW = new Set(["dumbbell", "barbell", "cable", "machine", "band", "smith", "kettlebell", "ez", "bar", "seated", "standing", "single", "arm", "one", "two", "close", "wide", "grip", "neutral", "with", "the", "and", "on", "back", "front", "high", "low", "to", "leg", "added", "weight"]);
const ROT_SHIFT = /close-grip|diamond|jump|knee push|assisted|band /i;   // variants that move the accent: last choice
const moveWords = n => n.toLowerCase().split(/[^a-z]+/).map(w => w.endsWith("sses") ? w.slice(0, -2) : w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w).filter(w => w.length > 1 && !ROT_SKIPW.has(w));
function rotationAlt(name, plan, nth){
  const own = new Set(moveWords(name)), mode = (knownExercise(name) || {}).mode || "", prim = (MUSCLES[name] || [[]])[0];
  const others = new Set(plan.filter(n => n !== name).flatMap(moveWords).filter(w => !own.has(w)));
  const alts = alternativesFor(name, 40).filter(a => !plan.includes(a.n) && ((knownExercise(a.n) || {}).mode || "") === mode)
    .map(a => { const w = moveWords(a.n), p = MUSCLES[a.n][0], both = p.filter(x => prim.includes(x)).length;
      return Object.assign({}, a, { same: w.filter(x => own.has(x)).length, clash: w.some(x => others.has(x)), fit: both / (prim.length + p.length - both) }); })
    .filter(a => !a.clash && a.same > 0 && a.fit >= 0.5)
    .sort((a, b) => ROT_SHIFT.test(a.n) - ROT_SHIFT.test(b.n) || b.fit - a.fit || b.same - a.same || b.score - a.score || a.n.localeCompare(b.n));
  return alts.length ? alts[nth % Math.min(3, alts.length)].n : "";
}
function alternativesFor(name, max = 5){
  const m = MUSCLES[name]; if (!m) return [];
  const strong = new Set(m[0].map(muscleGroup)), less = new Set(m[1].map(muscleGroup));
  const inDay = new Set(exercisesFor(scheme(), view.day).map(x => x[0]));
  return allExerciseNames().filter(n => n !== name && !inDay.has(n) && MUSCLES[n] && !cardioType(n) && !isStretch(n)).map(n => {
    const s2 = MUSCLES[n][0].map(muscleGroup), l2 = MUSCLES[n][1].map(muscleGroup);
    const score = s2.filter(g => strong.has(g)).length * 3 + s2.filter(g => less.has(g)).length + l2.filter(g => strong.has(g)).length;
    return { n, score, s2 };
  }).filter(x => x.score >= 3).sort((a, b) => b.score - a.score || a.n.localeCompare(b.n)).slice(0, max);
}
function setSwap(orig, alt){
  const key = markKey("swap");
  const keep = Object.fromEntries(Object.entries(skips).filter(([sk]) => sk.startsWith(today() + "|")));
  keep[key] = (keep[key] || []).filter(x => !x.startsWith(orig + "||")).concat(alt ? [orig + "||" + alt] : []);
  skips = keep; lsSet(LS_SKIPS, skips);
  renderExercises();
  toast(alt ? `Vandaag: ${alt} in plaats van ${orig}` : `${orig} staat terug`);
}

