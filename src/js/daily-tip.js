// ---------- Daily tip on Today ----------
// The tips themselves are in daily-tip-data.js, the technique tips per exercise in exercise-tips.js (TIPS).
// Every tip comes from one of these sources, in turn, so most tips are about you and there is always something light:
//   goal = your training goal, now = your scheme, sport, level and week, tech = an exercise of your next training,
//   you = your own progress, light = motivation, fun and moving, gen = general training, food and recovery.
const TIP_TURNS = ["goal", "light", "tech", "now", "you", "goal", "light", "tech", "now", "gen"];
const TIP_CATS = { train: ["💪", "Training"], food: ["🥗", "Voeding"], rest: ["😴", "Herstel"], mind: ["🧠", "Mindset"], fun: ["🤓", "Weetje"], move: ["🚶", "Beweging"], tech: ["🎯", "Techniek"], you: ["⭐", "Voor jou"] };
const LS_TIP = "fpt.tip";   // this device: { d, sig, n: turn, tip, seen: [hashes, oldest first] }
const TIP_GAP = 30;
const TIP_LIGHT = ["mind", "fun", "move"];
const TIP_SPORT = { Lopen: "run", Loopband: "run", Intervallopen: "run", "Curved loopband": "run", Fietsen: "bike", Spinning: "bike", "Air bike": "bike", Ligfiets: "bike",
  Zwemmen: "swim", Zwemintervallen: "swim", Roeien: "row", Wandelen: "walk", Hellingwandelen: "walk" };
const TIP_SCHEME = { run: "run", runfit: "run", bike: "bike", "sp-bike": "bike", swim: "swim", "sp-swim": "swim", row: "row", walk: "walk", yoga: "flex", mobility: "flex", pilates: "flex", hyrox: "hyrox", home: "home" };
let tipState = lsGet(LS_TIP, null) || {};

// The kind of a scheme, for tips about it ("" = a strength scheme).
const schemeKind = s => s.kine ? "kine" : s.lv ? "flex" : TIP_SCHEME[s.id] || (s.mind ? "mind" : s.cls ? "class" : s.spt || s.id.startsWith("sp-") ? "sport" : s.crd ? "cardio" : "");
// Under 18, by your age or by the youth scheme while your age is unknown: no diet, supplement or heavy-training advice.
const tipMinor = (s, age) => age > 0 ? age < 18 : !!s.youth;
// Texts in the general and personal tips that only fit some settings or schemes.
const TIP_KG = /0,5 of 1,25 kg|1 kilo of 1 rep|20 kilo blijft/;   // not with the lb setting
const TIP_IMPACT = /overal de trap|squats|Dansen in je keuken|bootcamp/;   // not while in rehab

// Everything the choice depends on: s and idx are the scheme and day of your next (or current) training.
function tipContext(s, idx){
  const age = profileAge(prefs.profile || {}), dates = Object.keys(log), recent = dates.filter(d => daysAgo(d) <= 28);
  const items = exercisesFor(s, idx), days = prefs.daysPerWeek || (prefs.planDays || []).length, k = {};
  const kind = schemeKind(s), young = !!s.youth || (age > 0 && age < 18), pw = programWeek(s);
  const lifts = x => ["push", "pull", "legs"].includes(x[4]) && !x[5];
  const gym = !s.kine && (s.days.some((_, i) => exercisesFor(s, i).some(lifts)) || recent.some(d => Object.values(log[d].ex || {}).some(e => e.sets.some(x => x.w > 0))));
  if (kind) k["k:" + kind] = s.name;
  recent.forEach(d => (log[d].cardio || []).forEach(c => { const t = TIP_SPORT[c.type]; if (t && !k["k:" + t]) k["k:" + t] = ""; }));
  if (!s.kine) ["push", "pull", "legs", "core"].forEach(t => { if (items.filter(x => x[4] === t).length > items.length / 2) k["day:" + t] = s.days[idx].name; });
  if (dates.length < 10 && !s.id.startsWith("lvl-")) k["lvl:new"] = "";
  else if (!young && (s.id.startsWith("lvl-") || dates.length >= 150)) k["lvl:adv"] = "";
  if (days && days <= 2){ if (gym) k["days:low"] = ""; } else if (days >= 5) k["days:high"] = "";
  const deload = deloadActive() || !!(pw && pw.light);
  if (deload) k.deload = "";
  if (gym && !young) Object.keys(TIP_EXTRAS).forEach(x => { if ((prefs.extras || {})[x]) k["x:" + x] = TIP_EXTRAS[x]; });
  if (age >= 50) k["age:50"] = "";
  if (raceGoals().length){ k.race = ""; if (!("k:run" in k)) k["k:run"] = ""; }
  const t = weekPlan().find(d => d.date === today());
  if (t && t.state === "free" && planCount() && !log[today()] && !inWorkout()) k.rest = "";
  return { s, idx, tags: k, young, minor: tipMinor(s, age), kine: !!s.kine, kind, deload, gym };
}
// The tips of one source that fit: { cat, text, why } (why = what it is about), tech also has the exercise (ex).
function tipsFrom(src, c){
  if (src === "you") return personalTips(c).map(text => ({ cat: "you", text, why: "" }));
  if (src === "goal"){
    // Rehab and under 18: no advice to train heavy or to eat for a goal. Deload week: no advice to push.
    // Muscle and strength are about lifting: without weights and without a goal you chose yourself, none of them.
    const g = trainGoal();
    if (!c.gym && !prefs.trainGoal && !c.kine) return [];
    const ok = cat => c.young ? cat === "mind" && g !== "fat" : !((c.kine || c.deload || (!c.gym && (g === "muscle" || g === "strength"))) && cat === "train");
    return FOR_TIPS["goal:" + g].filter(t => ok(t[0])).map(([cat, text]) => ({ cat, text, why: TRAIN_GOALS[g][0] }));
  }
  if (src === "now") return Object.keys(c.tags).flatMap(k => (FOR_TIPS[k] || []).map(([cat, text]) => ({ cat, text, why: c.tags[k] })));
  if (src === "tech"){
    const of = i => exercisesFor(c.s, i).flatMap(x => (TIPS[x[0]] || []).map(text => ({ cat: "tech", text, ex: x[0], why: c.s.days[i].name })));
    const day = of(c.idx), seen = new Set(tipState.seen || []);
    return day.some(t => !seen.has(tipHash(t))) ? day : c.s.days.flatMap((_, i) => of(i));   // today's exercises first
  }
  return GENERAL_TIPS.filter(([cat, text, need]) => TIP_LIGHT.includes(cat) === (src === "light") && !(need === "adult" && c.young) && !(need === "gym" && !c.gym)
    && !(isLb() && TIP_KG.test(text)) && !(c.kine && TIP_IMPACT.test(text)) && !(c.kind === "home" && text.includes("Het schema Thuis")))
    .map(([cat, text]) => ({ cat, text, why: "" }));
}
function tipHash(t){ let h = 5381; for (const ch of (t.ex || "") + t.text) h = (h * 33 ^ ch.codePointAt(0)) >>> 0; return h.toString(36); }
// The tip of today. It stays the same all day, unless you ask for another one (next), change your goal or scheme,
// or it no longer holds. A tip only comes back after TIP_GAP others, and after all others of its source.
function dailyTip(s, idx, next){
  const c = tipContext(s, idx), sig = trainGoal() + "|" + s.id, st = tipState;
  const holds = t => (t.src !== "you" && !t.rest) || tipsFrom(t.src, c).some(x => x.text === t.text);
  if (!next && st.tip && st.d === today() && st.sig === sig && holds(st.tip)) return st.tip;
  const seen = st.seen || [], at = new Map(seen.map((h, i) => [h, i])), age = t => at.has(tipHash(t)) ? at.get(tipHash(t)) : -1;
  // Take turns; a source whose tips you all saw recently passes its turn.
  let n = st.n || 0, pick = null;
  for (let i = 0; i < TIP_TURNS.length; i++){
    const src = TIP_TURNS[(n + i) % TIP_TURNS.length], list = tipsFrom(src, c); if (!list.length) continue;
    const oldest = Math.min(...list.map(age)), fresh = oldest < 0 || seen.length - oldest > TIP_GAP;
    if (!pick || fresh) pick = { src, n: n + i + 1, best: list.filter(t => age(t) === oldest) };
    if (fresh) break;
  }
  const { src, best } = pick; n = pick.n;
  const tip = Object.assign({ src }, best[Math.floor(Math.random() * best.length)]), h = tipHash(tip);
  if (FOR_TIPS.rest.some(t => t[1] === tip.text)) tip.rest = true;
  tipState = { d: today(), sig, n: n % TIP_TURNS.length, tip, seen: seen.filter(x => x !== h).concat(h).slice(-500) };
  lsSet(LS_TIP, tipState);
  return tip;
}
function personalTips(c = {}){
  const out = [], dates = Object.keys(log).sort();
  const bw = latestBw();
  if (bw && !c.minor) out.push(`Bij jouw gewicht zit je goed met ${Math.round(bw * 1.6)} à ${Math.round(bw * 2.2)} g eiwit per dag.`);
  if (!dates.length) return out;
  const weeks = new Set(dates.map(weekOf)); let w = weekOf(today()); if (!weeks.has(w)) w = addDays(w, -7);
  let streak = 0; while (weeks.has(w)){ streak++; w = addDays(w, -7); }
  if (streak >= 2) out.push(`${streak} weken op rij getraind. Houd de reeks levend!`);
  const gap = daysAgo(dates[dates.length - 1]);
  if (gap === 0 && !inWorkout()) out.push("Je training van vandaag staat in je logboek. Nu goed eten, drinken en slapen: daar word je sterker van.");
  if (gap >= 14) out.push("Welkom terug! Begin vandaag gerust wat lichter dan de vorige keer; je kracht komt snel terug.");
  else if (gap >= 4) out.push(`Al ${gap} dagen geen training. Eén korte sessie is genoeg om de draad weer op te pikken.`);
  const month = today().slice(0, 7), inMonth = dates.filter(d => d.startsWith(month)).length;
  if (inMonth >= 4) out.push(`Al ${inMonth} trainingen deze maand. Mooi bezig!`);
  if (dates.length >= 10) out.push(`Al ${dates.length} trainingen in je logboek. Daar mag je best trots op zijn!`);
  try { const p = plannedSessions(today(), 1)[0]; if (p && p.date === today()) out.push(`Vandaag op je planning: ${p.scheme.days[p.day].name}. Je kan het!`); } catch {}
  const best = {}, first = {}; let lastPr = null;
  dates.forEach(d => Object.entries(log[d].ex).forEach(([k, e]) => e.sets.forEach(st => {
    if (!(st.w > 0)) return;
    if (!first[k]) first[k] = { d, w: st.w, name: e.name };
    if (best[k] != null && st.w > best[k]) lastPr = { name: e.name, w: st.w, d };
    best[k] = Math.max(best[k] || 0, st.w);
  })));
  if (lastPr && !c.deload && !c.kine && daysAgo(lastPr.d) <= 14) out.push(`Je laatste record: ${lastPr.name} ${fw(lastPr.w)}. Kan het vandaag nog een stapje beter?`);
  try {
    const g = (prefs.goals || []).map(x => ({ x, ev: goalEval(x) })).find(o => !o.ev.done && o.ev.pct >= 10);
    if (g) out.push(`Je bent al op ${Math.round(g.ev.pct)}% van je doel voor ${g.x.name || TRAIN_GOALS[trainGoal()][0]}. Volhouden!`);
  } catch {}
  // the exercise you gained most on since your first time, at least four weeks ago
  const gain = Object.keys(first).filter(k => daysAgo(first[k].d) >= 28 && best[k] >= first[k].w * 1.1).sort((a, b) => best[b] / first[b].w - best[a] / first[a].w)[0];
  if (gain) out.push(`${first[gain].name}: van ${fw(first[gain].w)} naar ${fw(best[gain])} sinds je eerste keer in je logboek. Knap werk!`);
  try {
    const bg = bodyGoal(), kg = latestBw();
    if (bg && kg && !c.young && !bodyGoalDone(bg)) out.push(`Nog ${fw(Math.round(Math.abs(kg - bg.v) * 10) / 10)} tot je streefgewicht. Rustig aan, elke week telt.`);
    const race = raceGoals()[0], left = race ? -daysAgo(race.date) : 0;
    if (left > 1) out.push(`Nog ${left} dagen tot je wedstrijd (${RACES[race.name].label}). Elke rustige kilometer telt mee.`);
  } catch {}
  return out;
}
function dailyTipHtml(s, idx){
  const t = dailyTip(s, idx), [icon, label] = TIP_CATS[t.cat] || TIP_CATS.train;
  return `<section class="panel mod tip-card" data-mod="tip" id="tipCard">
    ${modHead("Tip van de dag")}
    <div class="mod-body">
      <span class="tip-cat"><i aria-hidden="true">${icon}</i> <span>${esc(label)}</span>${t.why ? ` · <span>${esc(t.why)}</span>` : ""}</span>
      ${t.ex ? `<p><b>${esc(t.ex)}</b></p>` : ""}
      <p>${esc(t.text)}</p>
      <button type="button" class="tip-more" id="tipMore"><span aria-hidden="true">↻</span> Nog een tip</button>
    </div>
  </section>`;
}
function wireTip(s, idx){
  const b = $("tipMore"); if (!b) return;
  b.onclick = () => { dailyTip(s, idx, true); renderToday(); };
}
