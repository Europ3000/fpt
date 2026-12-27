// ---------- Trainer: "Stel een vraag" (sheet), what he sees in your data, what he proposes and what he does for you ----------
// Everything is worked out on this device with fixed rules: word lists per language (trainer-ask-data.js), no server and no AI service.
// askRead(text) → what is asked; ASK[k](q) → { mood, say: [Dutch sentences], btns: [[label, fn]], ideas }. A button's fn does the work:
// it returns "go" when it leads to another page (the sheet closes) or the sentence that says what was done. Every change can be undone.
const ASK_QS = [
  ["Kijk naar mijn data", [["week", "Hoe gaat mijn week?"], ["progress", "Word ik sterker?"], ["balance", "Train ik evenwichtig?"], ["recover", "Ben ik hersteld?"],
    ["goal", "Haal ik mijn doel?"], ["cardio", "Hoe gaat mijn conditie?"], ["weight", "Hoe evolueert mijn gewicht?"], ["records", "Wat zijn mijn laatste records?"]]],
  ["Stel iets voor", [["ideas", "Wat stel je voor?"], ["next", "Wat is mijn volgende training?"], ["setgoal", "Zet een doel voor me"]]],
  ["Doe iets voor me", [["days", "Pas mijn trainingsdagen aan"], ["light", "Geef me een lichtere week"], ["newgoal", "Mijn doel is veranderd"]]]
];

// ---------- What the data says ----------
const askMain = () => mainPlanScheme();
// No kilos to chase under 18 or in rehab.
const askHeavy = () => { const s = scheme(); return !s.kine && !askMain().kine && !tipMinor(s, profileAge(prefs.profile || {})); };
const askSince = () => { const d = Object.keys(log).sort()[0]; return d ? daysAgo(d) : -1; };
const kgHalf = v => fw(Math.round(v * 2) / 2);
// How an exercise moved over the last weeks: the best estimated 1RM of the last two sessions against the first two; null with too little to go on.
function liftTrend(k, days = 56){
  const de = prefs.deloadStart || "", pts = []; let name = "", top = 0;
  Object.keys(log).sort().forEach(d => {
    const e = (log[d].ex || {})[k]; if (!e || daysAgo(d) >= days || d > today() || (de && d >= de && d < addDays(de, 7))) return;
    const s = workSets(e.sets).filter(x => x.w > 0); if (!s.length) return;
    name = e.name; top = Math.max(top, ...s.map(x => x.w)); pts.push({ d, v: Math.max(...s.map(e1rm)) });
  });
  if (pts.length < 3 || daysAgo(pts[0].d) - daysAgo(pts[pts.length - 1].d) < 14 || /assisted/i.test(name)) return null;
  const n = Math.min(2, Math.floor(pts.length / 2)), best = a => Math.max(...a.map(p => p.v)), from = best(pts.slice(0, n)), to = best(pts.slice(-n));
  const pct = (to / from - 1) * 100;
  return { k, name, n: pts.length, since: pts[0].d, from, to, top, pct, dir: pct >= 2 ? 1 : pct <= -3 ? -1 : 0 };
}
const liftTrends = () => [...new Set(Object.values(log).flatMap(d => Object.keys(d.ex || {})))].map(k => liftTrend(k)).filter(Boolean).sort((a, b) => b.pct - a.pct);
// Records (heavier than ever before) of the last 30 days, the newest first, one per exercise.
function askRecords(){
  const best = {}, out = {};
  Object.keys(log).sort().forEach(d => Object.entries(log[d].ex || {}).forEach(([k, e]) => {
    const w = Math.max(0, ...workSets(e.sets).map(x => x.w || 0)); if (!w) return;
    if (best[k] && w > best[k] && daysAgo(d) < 30) out[k] = { k, name: e.name, w, d };
    best[k] = Math.max(best[k] || 0, w);
  }));
  return Object.values(out).sort((a, b) => a.d < b.d ? 1 : -1);
}
const askCardio = (a, b) => Object.keys(log).filter(d => daysAgo(d) >= a && daysAgo(d) < b).reduce((s, d) => s + (log[d].cardio || []).reduce((x, c) => x + (c.min || 0), 0), 0);
// The weekday of your plan you miss most often (at least three times, in six out of ten weeks), and the free day you train on instead.
function missedDay(){
  const c = {}, from = [trainerSince(), addDays(today(), -42)].sort().pop(), free = {};
  for (let d = from; d < today(); d = addDays(d, 1)){
    const i = wdOf(d);
    if (isPlanDate(d)){ const o = c[i] = c[i] || { i, n: 0, miss: 0 }; o.n++; if (!log[d]) o.miss++; }
    else if (log[d]) free[i] = (free[i] || 0) + 1;
  }
  const o = Object.values(c).filter(x => x.n >= 3 && x.miss / x.n >= .6).sort((a, b) => b.miss / b.n - a.miss / a.n)[0], now = planNow();
  if (!o || !now.includes(o.i)) return null;
  const open = WD.map((_, i) => i).filter(i => !now.includes(i)); if (!open.length) return null;
  return Object.assign(o, { to: Object.keys(free).map(Number).filter(i => open.includes(i)).sort((a, b) => free[b] - free[a])[0] ?? nearDay(o.i, open) });
}

// ---------- Changing the week ----------
const planNow = () => wmOn() ? WD.map((_, i) => i).filter(i => Array.from({ length: prefs.weekMap.n }, (_, w) => wmGet(w, i)).some(Boolean)) : [...(prefs.planDays || [])].sort();
// The free weekday closest to this one, rather after than before it.
const nearDay = (i, open) => [...open].sort((a, b) => Math.min((a - i + 7) % 7, (i - a + 7) % 7 + .5) - Math.min((b - i + 7) % 7, (i - b + 7) % 7 + .5))[0];
// Fewer or more days: take away the one next to another training day, add the one furthest from all of them.
function planCountTo(n){
  let d = planNow(); const gap = (i, l) => Math.min(...l.filter(x => x !== i).map(x => Math.min((x - i + 7) % 7, (i - x + 7) % 7)), 7);
  if (!d.length) return WISH_WEEK[n].slice();
  while (d.length > n){ const l = d, out = l.reduce((a, i) => gap(i, l) <= gap(a, l) ? i : a); d = l.filter(i => i !== out); }
  while (d.length < n){ const l = d, open = WD.map((_, i) => i).filter(i => !l.includes(i)), add = open.reduce((a, i) => gap(i, l) > gap(a, l) ? i : a); d = l.concat(add).sort(); }
  return d;
}
const askUndo = (msg, sn) => { const after = takeSnapshot(); toast(msg, () => { restoreSnapshot(sn, after); renderPlanning(); toast("Ongedaan gemaakt"); }); };
// Every change of the planning goes through here: missed weeks from before it no longer count, and it can be undone.
function planDo(fn, msg = "Je planning is aangepast."){
  const sn = takeSnapshot(); fn();
  if (wmOn()) wmSync(); else prefs.daysPerWeek = (prefs.planDays || []).length || prefs.daysPerWeek;
  prefs.trainer = Object.assign({}, prefs.trainer, { at: today() });
  savePrefs(); render(); renderPlanning(); askUndo(msg, sn);
  return msg;
}
// Train on exactly these weekdays: a day that goes hands its training to the new day closest to it, an extra day gets your own routine in turn.
function planTo(days){
  if (!wmOn()){ prefs.planDays = [...days].sort(); return; }
  const m = prefs.weekMap, was = planNow(), s = Object.assign({}, m.s); let fresh = days.filter(i => !was.includes(i));
  was.filter(i => !days.includes(i)).forEach(i => {
    const to = fresh.length ? nearDay(i, fresh) : null; fresh = fresh.filter(x => x !== to);
    for (let w = 0; w < m.n; w++) ["", "+"].forEach(x => { const a = `${w}.${i}${x}`; if (to != null && s[a]) s[`${w}.${to}${x}`] = s[a]; delete s[a]; });
  });
  fresh.forEach(i => { for (let w = 0; w < m.n; w++) s[`${w}.${i}`] = slotOf(askMain()); });
  prefs.weekMap = Object.assign({}, m, { s });
}
// Your training days as a fixed schedule, so a routine can be put on one weekday.
function planFix(){ if (!wmOn()) prefs.weekMap = { n: 1, start: weekOf(today()), s: Object.fromEntries((prefs.planDays || []).map(i => ["0." + i, slotOf(askMain())])) }; }
// A routine on these weekdays: after the training that is there, or on its own on a free day.
function planAdd(id, days){
  planFix(); const m = prefs.weekMap, s = Object.assign({}, m.s);
  for (let w = 0; w < m.n; w++) days.forEach(i => { const k = w + "." + i; if (!s[k]) s[k] = slotOf(findScheme(id)); else if (!s[k + "+"] && slotId(s[k]) !== id) s[k + "+"] = id; });
  prefs.weekMap = Object.assign({}, m, { s });
}
const planHas = test => plannedSessions(addDays(today(), 13)).some(p => test(p.scheme) || (p.addon && test(findScheme(p.addon.id) || p.addon)));
const planRoom = () => planNow().filter(i => !wmOn() || !wmGet(wmWeek(today()), i + "+"));

const askGo = (p, mod) => () => { showPage(p); if (mod) openTrainMod(mod); else window.scrollTo(0, 0); return "go"; };
const askOpen = (id, day) => () => { const s = findScheme(id); view = { scheme: id, day: day ?? (nextDayIndex(s) || { idx: 0 }).idx, home: homeFor(s) }; lsSet(LS_VIEW, view); showPage("train"); render(); window.scrollTo(0, 0); return "go"; };
const askChart = k => () => { statsEx = k; statsAll = false; return askGo("stats", "progress")(); };
const askWeigh = () => { askGo("stats", "body")(); showMeasure("bwBox"); return "go"; };
const askAsk = text => () => { trainerAsk(); if (text){ $("wlWish").value = text; wlWishRead(); } return "go"; };
const liftGoalOf = t => t && askHeavy() && !(prefs.goals || []).some(g => g.name === t.name && !goalEval(g).done) ? Math.max(t.top + 2.5, Math.round(t.top * 1.06 / 2.5) * 2.5) : 0;
function putGoal(name, v, weeks = 8){
  const sn = takeSnapshot(), g = { name, type: "max", v, date: addDays(today(), weeks * 7) }, l = prefs.goals || [], at = l.findIndex(x => x.name === name);
  prefs.goals = at < 0 ? l.concat([g]) : l.map((x, i) => i === at ? g : x);
  savePrefs(); render(); renderPlanning(); askUndo("Doel toegevoegd", sn); return "Doel toegevoegd";
}
const goalBtn = (name, v) => [`Zet ${fw(v)} als doel`, () => putGoal(name, v)];
function deloadSet(on){
  const sn = takeSnapshot(); prefs.deloadStart = on ? today() : addDays(today(), -7); savePrefs(); render(); renderPlanning();
  const msg = on ? "Deloadweek gestart: 7 dagen lichter" : "Deloadweek gestopt"; askUndo(msg, sn); return msg;
}

// ---------- What he proposes on his own: { k, text, btn: [label, fn] }, the most useful first ----------
const AREA_EX = { push: ["Bench Press", "Dumbbell Bench Press", "Machine Chest Press"], pull: ["Barbell Row", "Lat Pulldown", "Seated Cable Row"], legs: ["Back Squat", "Leg Press", "Romanian Deadlift"] };
function trainerIdeas(){
  const out = [], t = today(), no = (prefs.trainer || {}).no || {}, main = askMain(), kine = !!(main.kine || scheme().kine), age = profileAge(prefs.profile || {});
  const add = (k, text, btn) => { if (!(no[k] > t)) out.push({ k, text, btn }); };
  const why = deloadReason(); if (why) add("deload", `${why} Ik stel een lichtere week voor.`, ["Start deloadweek", () => deloadSet(true)]);
  const miss = missedDay();
  if (miss) add("day", `Op ${WD_LONG(miss.i)} lukt het vaak niet: ${miss.miss} van de ${miss.n} keer gemist. Past ${WD_LONG(miss.to)} beter?`,
    [`Verplaats ${WD_LONG(miss.i)} naar ${WD_LONG(miss.to)}`, () => planDo(() => planTo(planNow().filter(i => i !== miss.i).concat(miss.to).sort()))]);
  // compared with the guidelines only once there are four weeks to look at
  if (askSince() >= 28 && !kine && !deloadActive()){
    const b = trainingBalance(), T = balanceTargets(age || 30, sexOf()), room = planRoom(), n = planNow().length, open = WD.map((_, i) => i).filter(i => !planNow().includes(i));
    const strong = kindOf(main) === "strength", gym = strong && main.days.some((_, i) => exercisesFor(main, i).some(x => ["push", "pull", "legs"].includes(x[4]) && !x[5]));
    const low = ["push", "pull", "legs"].sort((x, y) => b[x] - b[y])[0];
    if (gym && askHeavy() && b.strDays >= 1 && b[low] < T.area * .75){
      const di = main.days.map((_, i) => [i, exercisesFor(main, i).filter(x => x[4] === low).length]).sort((x, y) => y[1] - x[1])[0], items = exercisesFor(main, di[0]);
      const ex = AREA_EX[low].find(x => libItem(x) && !items.some(i => i[0] === x));
      const label = { push: "Duwen", pull: "Trekken", legs: "Benen" }[low];
      if (di[1] && ex && items.length < 10) add("area", `${label} blijft achter: ${fmt(b[low])} sets per week, de richtlijn is ${T.area}.`, [`Voeg ${ex} toe aan ${main.days[di[0]].name}`, () => addTo(main, di[0], ex)]);
    }
    if (n && strong && b.core < T.core * .75 && room.length && !planHas(s => s.id === "core")){ const d = room.slice(0, 2); add("core", `Je doet weinig core: ${fmt(b.core)} sets per week, de richtlijn is ${T.core}.`, [`Zet core op ${wlDayNames(d)}`, () => planDo(() => planAdd("core", d))]); }
    if (n && open.length && n < 6 && b.cardio < T.cardio / 2 && !raceGoals().length && !planHas(s => kindOf(s) === "cardio")){ const d = [planCountTo(n + 1).find(i => open.includes(i))];
      add("cardio", `Je doet ${b.cardio} minuten cardio per week, de richtlijn is ${T.cardio}. Een wandeling is al een goed begin.`, [`Zet wandelen op ${wlDayNames(d)}`, () => planDo(() => planAdd("walk", d))]); }
    if (n && b.mobDays < 1 && room.length && !planHas(s => kindOf(s) === "flex")){ const d = room.slice(-1); add("mob", "Je stretcht bijna niet. Tien minuten na je training houden je soepel.", [`Zet stretchen op ${wlDayNames(d)}`, () => planDo(() => planAdd("mobility", d))]); }
  }
  const lifts = liftTrends(), flat = lifts.filter(x => !x.dir || x.dir < 0).pop(), up = lifts.find(x => x.dir > 0 && liftGoalOf(x));
  if (flat && !why && !kine) add("stall", `${flat.name} staat al ${Math.round(daysAgo(flat.since) / 7)} weken stil. Doe één training 10% lichter met meer herhalingen en bouw dan weer op.`, ["Toon de grafiek", askChart(flat.k)]);
  if (up && !(prefs.goals || []).some(g => (g.type || "max") === "max" && !goalEval(g).done)) add("goal", `${up.name} gaat goed vooruit. Mik op ${fw(liftGoalOf(up))} tegen ${shortDate(addDays(t, 56))}.`, goalBtn(up.name, liftGoalOf(up)));
  const bg = bodyGoal(), last = Object.keys(prefs.body || {}).sort().pop();
  if (bg && last && !bodyGoalDone(bg) && daysAgo(last) > 10) add("weigh", `Je gaf al ${daysAgo(last)} dagen geen gewicht in. Zo kan ik je doel niet volgen.`, ["Gewicht ingeven", askWeigh]);
  return out;
}
const ideaLater = k => { prefs.trainer = Object.assign({}, prefs.trainer, { no: Object.assign({}, (prefs.trainer || {}).no, { [k]: addDays(today(), 21) }) }); savePrefs(); };
function addTo(s, day, name){
  const sn = takeSnapshot(), msg = `${name} toegevoegd`;
  changeDay(s, day, list => list.concat([libItem(name) || defaultItem(name, "")])); render(); renderPlanning(); askUndo(msg, sn); return msg;
}
// One thing he noticed, for the block in Planning.
function trainerFact(){
  const up = liftTrends()[0], r = askRecords()[0];
  if (r && daysAgo(r.d) < 8) return `Nieuw record: ${r.name} ${fw(r.w)}.`;
  if (up && up.dir > 0) return `Sterkste stijger: ${up.name}, van ${kgHalf(up.from)} naar ${kgHalf(up.to)} (geschatte 1RM).`;
  if (askSince() < 56) return "";
  const a = freq(0), b = freq(4);
  return a !== b ? `De laatste 4 weken trainde je ${fmt(a)} keer per week, de 4 weken ervoor ${fmt(b)}.` : "";
}
const freq = w => Object.keys(log).filter(d => daysAgo(d) >= w * 7 && daysAgo(d) < (w + 4) * 7).length / 4;

// ---------- Reading the question ----------
const askHit = (t, row, langs) => wishRe(row, langs).test(t);
// The weekdays in the order you name them, also in "niet op woensdag" (wishWeekdays leaves that one out).
function askDays(t, langs){
  const out = [], put = (i, at) => { if (!out.some(x => x.i === i)) out.push({ i, at }); };
  WISH_DAYS.forEach((row, i) => { for (const m of t.matchAll(wishRe(row, langs))) put(i, m.index); });
  for (const m of t.matchAll(/(?:周|星期|礼拜)([一二三四五六日天])(?![次天个遍回])/gu)) put(Math.min(6, "一二三四五六日天".indexOf(m[1])), m.index);
  if (!out.length) wishWeekdays(t, langs).forEach((i, n) => put(i, n));
  return out.sort((a, b) => a.at - b.at).map(x => x.i);
}
let askNames = null, askNamesLang = "";
// The exercise you name: its full name in English or your language, else a big lift under its usual name.
function askLift(t, langs){
  if (askNamesLang !== lang){
    askNamesLang = lang;
    askNames = [...exerciseCatalog()].filter(([, g]) => ["push", "pull", "legs", "core"].includes(g)).flatMap(([n]) => [n, NL[n] ? NL[n][0] : "", NL[n] ? tr(NL[n][0]) : ""].filter((x, i, a) => x.length > 3 && a.indexOf(x) === i).map(x => [n, normSearch(x)])).sort((a, b) => b[1].length - a[1].length);
  }
  const count = {}, name = {}; Object.values(log).forEach(d => Object.entries(d.ex || {}).forEach(([k, e]) => { count[k] = (count[k] || 0) + 1; name[k] = e.name; }));
  const own = Object.values(name).map(n => [n, normSearch(n)]), full = own.concat(askNames).filter(([, x]) => x.length > 3 && t.includes(x)).sort((a, b) => b[1].length - a[1].length)[0];
  const big = ASK_LIFTS.find(l => askHit(t, l[2], langs));
  if (full && !(big && full[1] === big[1])) return full[0];
  if (!big) return "";
  const k = Object.keys(count).filter(k => name[k].toLowerCase().includes(big[1])).sort((a, b) => count[b] - count[a])[0];
  return k ? name[k] : big[0];
}
function askRead(text){
  const t = normSearch(text).replace(/[’`´]/g, "'").slice(0, 300), near = [...new Set([lang, "en", "nl"])];
  if (!t.trim()) return { k: "none", text };
  const q = askReadIn(t, text, near);
  return q.k === "none" ? askReadIn(t, text, LANGS.map(l => l[0])) : q;
}
function askReadIn(t, text, langs){
  const r = readWish(text), num = /(?<![\d.,])(\d{2,3}(?:[.,]\d+)?)(?![\d.,]*\s*(?:%|x|min))/.exec(t), v = num ? fromU(parseFloat(num[1].replace(",", "."))) : 0;
  const sore = wishCells(WISH_PAIN, langs).flatMap(c => c.split("|")).some(w => w && (w.endsWith("!") ? new RegExp(wishStem(w), "u").test(t) : t.includes(normSearch(w))));
  const q = { text, r, days: [], v }, is = k => Object.assign(q, { k });
  if (r.op || r.hurt || (sore && !askHit(t, ASK_WORDS.recover, langs))) return is("pain");
  q.ex = askLift(t, langs); q.how = askHit(t, ASK_HOW, langs);
  if (q.ex) return is("ex");
  if (v >= 25 && v <= 300 && askHit(t, ASK_WEIGH, langs)) return is("weigh");
  q.days = askDays(t, langs);
  if (q.days.length && !r.on.length) return is("days");
  const first = ["skip", "light", "newgoal", "setgoal"].find(k => askHit(t, ASK_WORDS[k], langs)); if (first) return is(first);
  if (r.n && !r.on.length) return Object.assign(is("days"), { n: Math.min(6, r.n) });
  if (r.on.length && (r.n || r.wd.length || q.days.length)) return is("wish");
  return is(Object.keys(ASK_WORDS).find(k => askHit(t, ASK_WORDS[k], langs)) || (r.on.length ? "wish" : "none"));
}

// ---------- The answers ----------
const askLittle = () => ({ mood: "", say: ["Daar heb ik nog te weinig trainingen voor. Log er een paar, dan kan ik je meer vertellen."], btns: [["Open mijn volgende training", ASK_NEXT]] });
const ASK_NEXT = () => { const p = plannedSessions(addDays(today(), 13), 1)[0]; return p ? askOpen(p.scheme.id, p.day)() : askGo("train")(); };
const askIdeas = (keys, max = 1) => trainerIdeas().filter(x => !keys || keys.includes(x.k)).slice(0, max);
const ASK = {
  week(){
    if (!Object.keys(log).length) return askLittle();
    const mon = weekOf(today()), w = trainerWeek(mon), a = periodStats(d => weekOf(d) === mon), x = freq(0), y = freq(4);
    const say = [w.plan ? `Deze week: ${w.did} van ${w.plan} trainingen` : `Je trainde deze week ${w.did} keer.`, `Samen ${a.sets} sets en ${a.cardio} minuten cardio.`];
    if (askSince() >= 56) say.push(`De laatste 4 weken trainde je ${fmt(x)} keer per week, de 4 weken ervoor ${fmt(y)}.`);
    say.push(w.plan && w.did >= w.plan ? mascotSay("done") : w.late ? mascotSay("late") : w.plan ? mascotSay("go") : "Kies je trainingsdagen, dan volg ik ze voor je op.");
    return { mood: w.plan && w.did >= w.plan ? "yay" : "hi", say, btns: [["Open mijn volgende training", ASK_NEXT]], ideas: askIdeas(["deload", "day"]) };
  },
  progress(){
    const l = liftTrends(); if (!l.length) return { mood: "", say: ["Daarvoor heb ik minstens 3 trainingen met dezelfde oefening nodig, over 2 weken of meer."], btns: [["Open mijn volgende training", ASK_NEXT]] };
    const up = l.filter(x => x.dir > 0), down = l.filter(x => x.dir < 0), flat = l.length - up.length - down.length, low = l[l.length - 1];
    const say = [`De laatste 8 weken: ${up.length} oefeningen vooruit, ${flat} gelijk en ${down.length} achteruit.`];
    if (up.length) say.push(`Sterkste stijger: ${l[0].name}, van ${kgHalf(l[0].from)} naar ${kgHalf(l[0].to)} (geschatte 1RM).`);
    if (low.dir <= 0) say.push(`Aandacht voor ${low.name}: van ${kgHalf(low.from)} naar ${kgHalf(low.to)}.`);
    say.push(up.length > l.length / 2 ? "Dat is een mooie lijn. Blijf zo opbouwen: eerst een herhaling erbij, dan pas gewicht." : "Slaap en eet je genoeg? Doe anders één training 10% lichter met meer herhalingen en bouw dan weer op.");
    return { mood: up.length > l.length / 2 ? "yay" : "", say, btns: [["Toon de grafiek", askChart((up[0] || low).k)]], ideas: askIdeas(["deload", "goal"]) };
  },
  ex(q){
    const k = keyOf(q.ex), t = liftTrend(k), tips = TIPS[q.ex] || [], say = [], btns = [], main = scheme(), had = Object.keys(log).some(d => (log[d].ex || {})[k]);
    if (q.how) say.push(...tips);
    if (t && !q.how){
      say.push(`${t.name}: van ${kgHalf(t.from)} naar ${kgHalf(t.to)} in ${t.n} trainingen (geschatte 1RM).`);
      say.push(t.dir > 0 ? "Je wordt sterker. Blijf zo opbouwen: eerst een herhaling erbij, dan pas gewicht." : t.dir ? "Dat is wat minder. Vaak is het vermoeidheid: slaap genoeg en neem een lichtere training." : "Dat blijft ongeveer gelijk. Doe één training 10% lichter met meer herhalingen en bouw dan weer op.");
      say.push(`Je zwaarste set: ${fw(t.top)}.`);
    } else if (!q.how) say.push(had ? "Daarvoor heb ik minstens 3 trainingen met dezelfde oefening nodig, over 2 weken of meer." : `Ik zie ${q.ex} nog niet in je logboek.`);
    if (tips.length && !q.how) say.push(tips[0]);
    if (!say.length) say.push(`Ik zie ${q.ex} nog niet in je logboek.`);
    const want = askHeavy() && q.v >= 5 && q.v <= 500 && goalTypesFor(q.ex).includes("max") ? q.v : 0, v = want || liftGoalOf(t);
    if (want && t && want > t.top * 1.25) say.push("Dat is een grote stap. Neem er rustig de tijd voor.");
    if (v && !(t && v <= t.top)) btns.push(goalBtn(q.ex, v));
    if (had) btns.push(["Toon de grafiek", askChart(k)]);
    if (!main.days.some((_, i) => exercisesFor(main, i).some(x => x[0] === q.ex)) && !main.kine) btns.push([`Voeg ${q.ex} toe aan ${main.days[view.day].name}`, () => addTo(main, view.day, q.ex)]);
    return { mood: t && t.dir > 0 ? "yay" : "", say, btns };
  },
  balance(){
    if (askSince() < 14) return askLittle();
    const b = trainingBalance(), i = askIdeas(["area", "core", "cardio", "mob"], 2);
    return { mood: i.length ? "" : "hi", say: [`Per week duwen ${fmt(b.push)}, trekken ${fmt(b.pull)}, benen ${fmt(b.legs)} en core ${fmt(b.core)} sets.`, `En ${fmt(b.mobDays)} keer stretchen en ${b.cardio} minuten cardio.`,
      "De richtlijn: 8 sets per spiergroep, 6 sets core, 2 keer stretchen en 150 minuten cardio."], btns: [["Toon mijn balans", askGo("stats", "advice")]], ideas: i };
  },
  recover(){
    const p = plannedSessions(addDays(today(), 13), 1)[0], s = p ? p.scheme : scheme(), i = p ? p.day : (nextDayIndex(s) || { idx: 0 }).idx, rec = recoveryMap(), v = dayReadiness(s, i, rec), low = RECOVERY_SHOWN.filter(g => rec[g] < 60);
    const say = [`Voor ${s.days[i].name} ben je ${v}% hersteld.`];
    if (low.length) say.push(`Nog vermoeid: ${low.slice(0, 4).map(g => tr(g)).join(", ")}.`);
    say.push(v >= 90 ? "Je kan er vol voor gaan." : v >= 60 ? "Trainen kan. Begin rustig en voel hoe het gaat." : "Neem liever nog een rustdag, of doe iets lichts zoals wandelen of stretchen.");
    return { mood: v >= 90 ? "yay" : "", say, btns: [["Open deze training", askOpen(s.id, i)]], ideas: askIdeas(["deload"]) };
  },
  goal(){
    const l = (prefs.goals || []).map(g => ({ g, e: goalEval(g) })).sort((a, b) => a.e.done - b.e.done || ((a.g.date || "9") < (b.g.date || "9") ? -1 : 1)).slice(0, 3);
    if (!l.length) return Object.assign(ASK.setgoal(), { mood: "" });
    return { mood: l.some(x => x.e.done) ? "yay" : "", say: l.flatMap(({ g, e }) => [`${tr(goalLabel(g.name))}: ${e.curText} → ${e.targetText}, ${e.pct}%`, goalStatus(g, e)]).filter(Boolean), btns: [["Doelen bekijken", askGo("plan", "goals")]], ideas: askIdeas(["weigh"]) };
  },
  setgoal(){
    if (!askHeavy()) return { mood: "hi", say: ["Voor jou telt nu regelmaat, niet het gewicht. Een goed doel is elke week je geplande trainingen doen."], btns: [["Doelen bekijken", askGo("plan", "goals")]] };
    const l = liftTrends().filter(x => liftGoalOf(x)).slice(0, 3), a = [...l].sort((x, y) => y.n - x.n);
    if (!a.length) return { mood: "hi", say: ["Een doel helpt je volhouden. Kies er een in Planning: een gewicht, een afstand, een wedstrijd of trainingen per week."], btns: [["Doelen bekijken", askGo("plan", "goals")]] };
    return { mood: "hi", say: ["Dit is haalbaar in 8 weken, als je zo doorgaat:"], ideas: a.map(x => ({ k: "", text: `${x.name}: van ${fw(x.top)} naar ${fw(liftGoalOf(x))}`, btn: goalBtn(x.name, liftGoalOf(x)) })) };
  },
  cardio(){
    const a = Math.round(askCardio(0, 28) / 4), b = Math.round(askCardio(28, 56) / 4), long = recentLongRun();
    if (!a && !b) return { mood: "", say: ["Ik zie nog geen cardio in je logboek. Drie keer per week een halfuur stevig wandelen is al een goed begin."], btns: [["Wandelen openen", askOpen("walk", 0)]], ideas: askIdeas(["cardio"]) };
    const say = [`Je doet ${a} minuten cardio per week, de 4 weken ervoor ${b}.`];
    if (long) say.push(`Je langste loop de laatste 4 weken: ${fmt(Math.round(long * 10) / 10)} km.`);
    say.push(a >= 150 ? "Dat haalt de richtlijn van 150 minuten. Knap." : "De richtlijn is 150 minuten per week. Bouw rustig op, hooguit 10% per week erbij.");
    if (b >= 30 && a > b * 1.5) say.push("Je deed ineens veel meer. Geef je pezen en gewrichten tijd om te wennen.");
    return { mood: a >= 150 ? "yay" : "", say, btns: [["Naar Data", askGo("stats", "overview")]], ideas: askIdeas(["cardio"]) };
  },
  weight(){
    const kg = latestBw(), t = weightTrend(), g = bodyGoal(), young = tipMinor(scheme(), profileAge(prefs.profile || {})), btns = [["Gewicht ingeven", askWeigh]];
    if (!kg) return { mood: "", say: ["Ik ken je gewicht nog niet. Geef het in, dan volg ik het voor je."], btns };
    const say = [`Je laatste gewicht: ${fw(kg)}.`], v = t == null ? 0 : Math.abs(t);
    if (t == null) say.push("Weeg je vaker, dan zie ik een lijn: minstens twee keer, met tien dagen ertussen.");
    else say.push(v < .1 ? "Je gewicht blijft stabiel." : t < 0 ? `Er gaat ongeveer ${fw(Math.round(v * 10) / 10)} per week af.` : `Er komt ongeveer ${fw(Math.round(v * 10) / 10)} per week bij.`);
    if (!young && t < 0 && v > kg * .01) say.push("Dat gaat snel. Met een half tot één procent per week behoud je meer spieren.");
    if (g && !young){ const s = goalStatus(g, goalEval(g)); if (s) say.push(s); }
    return { mood: "", say, btns: btns.concat([["Naar Data", askGo("stats", "body")]]) };
  },
  weigh(q){
    const kg = Math.round(q.v * 10) / 10;
    return { mood: "hi", say: [`Zal ik ${fw(kg)} noteren als je gewicht van vandaag?`], btns: [["Opslaan", () => { const sn = takeSnapshot(); prefs.body = Object.assign({}, prefs.body, { [today()]: kg }); savePrefs(); renderPlanning(); askUndo("Gewicht bewaard", sn); return "Gewicht bewaard"; }]] };
  },
  records(){
    const l = askRecords(); if (!Object.keys(log).length) return askLittle();
    if (!l.length) return { mood: "", say: ["Geen nieuwe records in de laatste 30 dagen. Dat is normaal: je wordt niet elke week sterker."], btns: [["Toon mijn grafieken", askGo("stats", "progress")]] };
    return { mood: "yay", say: [l.length === 1 ? "1 record in de laatste 30 dagen." : `${l.length} records in de laatste 30 dagen.`, ...l.slice(0, 4).map(x => `${x.name}: ${fw(x.w)}, ${shortDate(x.d)}`)], btns: [["Toon de grafiek", askChart(l[0].k)]] };
  },
  ideas(){
    const l = askIdeas(null, 3);
    return l.length ? { mood: "hi", say: ["Dit zou ik doen:"], ideas: l } : askSince() < 28 ? { mood: "hi", say: ["Train eerst vier weken volgens je planning. Dan zie ik wat er beter kan."], btns: [["Open mijn volgende training", ASK_NEXT]] }
      : { mood: "yay", say: ["Ik heb niets te verbeteren. Je bent goed bezig, ga zo door!"], btns: [["Open mijn volgende training", ASK_NEXT]] };
  },
  next(){
    const p = plannedSessions(addDays(today(), 13), 1)[0]; if (!p) return { mood: "hi", say: ["Er staat nog niets gepland. Kies je trainingsdagen, of laat mij een week voor je maken."], btns: [["Vertel wat je wil", askAsk("")], ["Pas mijn dagen aan", askGo("plan", "week")]] };
    const n = exercisesFor(p.scheme, p.day).length, v = dayReadiness(p.scheme, p.day, recoveryMap());
    return { mood: "hi", say: [`${tr("Volgende training")}: ${tr(schemeTitle(p.scheme))}, ${p.date === today() ? tr("vandaag") : WD_LONG(wdOf(p.date))}.`, `${p.scheme.days[p.day].name}: ${n} oefeningen, en je bent ${v}% hersteld.`], btns: [["Open deze training", askOpen(p.scheme.id, p.day)]] };
  },
  skip(){
    return { mood: "hi", say: ["Geen probleem, sla ze gerust over. Een training die om de beurt komt, schuift door naar je volgende trainingsdag.", "Lukt een dag nooit? Vraag me dan om die dag te verplaatsen."], btns: [["Pas mijn dagen aan", () => { askShow(ASK.days({ days: [] })); return ""; }]] };
  },
  light(){
    if (deloadActive()) return { mood: "", say: [`Je zit al in een lichtere week, tot ${shortDate(addDays(prefs.deloadStart, 6))}.`], btns: [["Stop de lichtere week", () => deloadSet(false)]] };
    const why = deloadReason();
    return { mood: "", say: [...(why ? [why] : []), "Ik maak de komende 7 dagen lichter: ongeveer 60% van je gewicht en één set minder per oefening. Daarna bouw je weer op."], btns: [["Start deloadweek", () => deloadSet(true)]] };
  },
  days(q){
    const now = planNow(), names = d => wlDayNames(d), set = d => () => planDo(() => planTo(d)), open = WD.map((_, i) => i).filter(i => !now.includes(i));
    const btn = d => [`Train op ${names(d)}`, set(d)], every = "Dit geldt voor elke week. Kan je één keer niet? Dan hoef je niets te wijzigen.";
    if (!now.length && !(q.days || []).length && !q.n) return { mood: "hi", say: ["Er staat nog niets gepland. Kies je trainingsdagen, of laat mij een week voor je maken."], btns: [["Vertel wat je wil", askAsk("")], btn(WISH_WEEK[2]), btn(WISH_WEEK[3])] };
    const say = now.length ? [`Je traint nu op ${names(now)}.`] : [], btns = [], ds = q.days || [], on = ds.filter(i => now.includes(i)), off = ds.filter(i => !now.includes(i));
    if (q.n){ const d = planCountTo(q.n); if (d.join() === now.join()) return { mood: "yay", say: say.concat("Dat zijn er al precies zoveel."), btns: [] }; btns.push(btn(d)); }
    else if (ds.length === 1 && on.length){
      if (open.length){ const to = nearDay(on[0], open); btns.push([`Verplaats ${WD_LONG(on[0])} naar ${WD_LONG(to)}`, set(now.filter(i => i !== on[0]).concat(to).sort())]); }
      if (now.length > 1) btns.push([`Geen training meer op ${WD_LONG(on[0])}`, set(now.filter(i => i !== on[0]))]);
    } else if (ds.length === 1) btns.push([`Train ook op ${WD_LONG(off[0])}`, set(now.concat(off).sort())]);
    else if (ds.length > 1){
      if (ds.length === 2 && on.length === 1 && on[0] === ds[0]) btns.push([`Verplaats ${WD_LONG(on[0])} naar ${WD_LONG(off[0])}`, set(now.filter(i => i !== on[0]).concat(off).sort())]);
      const d = [...ds].sort(); if (d.join() !== now.join()) btns.push(btn(d));
      const less = now.filter(i => !ds.includes(i)); if (!off.length && less.length) btns.push([`Geen training meer op ${names(ds)}`, set(less)]);
    } else {
      say.push("Zeg me wat er moet veranderen, bijvoorbeeld: niet op woensdag, of 4 dagen per week.");
      if (now.length > 1) btns.push(btn(planCountTo(now.length - 1)));
      if (now.length < 6) btns.push(btn(planCountTo(now.length + 1)));
    }
    return { mood: "", say: say.concat(btns.length ? every : []), btns };
  },
  newgoal(q){ return { mood: "hi", say: ["Vertel me wat je nu wil bereiken, dan maak ik een nieuwe week voor je. Je logboek blijft."], btns: [["Vertel wat je wil", askAsk("")]] }; },
  wish(q){ return { mood: "hi", say: [`Ik lees: ${q.r.on.map(k => tr(wishLabel(k))).join(", ")}.`, "Zal ik er een nieuwe week voor maken? Je kijkt ze eerst zelf na."], btns: [["Toon mijn nieuwe week", askAsk(q.text)]] }; },
  pain(q){
    if (q.r.op) return { mood: "", say: [wishOp()], btns: [] };
    if (!KINE_ON) return { mood: "", say: ["Doe geen oefeningen die pijn doen. Vraag raad aan je arts of kinesitherapeut voor je verder traint."], btns: [] };
    const k = q.r.on.filter(isKine)[0], doc = "Geen medisch advies. Straalt de pijn uit, verlies je kracht of gaat het niet over? Ga dan eerst naar je arts of kinesitherapeut.";
    if (!k) return { mood: "", say: ["Doe geen oefeningen die pijn doen. Zeg me waar je pijn hebt, bijvoorbeeld je knie, rug of schouder, dan zoek ik een programma.", doc], btns: [] };
    return { mood: "", say: ["Doe geen oefeningen die pijn doen. Ik heb hiervoor een programma in fases, met doelen per fase.", doc], btns: [[`${schemeTitle(findScheme(k))} openen`, askOpen(k)]] };
  },
  none(){ return { mood: "", say: ["Dat begrijp ik nog niet. Vraag het anders, of tik hieronder een vraag aan."], btns: [] }; }
};

// ---------- The sheet ----------
function askShow(a, asked){
  const box = $("shareSheet").querySelector("#askOut"); if (!box) return;
  const acts = [...(a.btns || [])], ideas = a.ideas || [];
  const btn = (b, i, main) => `<button type="button" class="${main ? "save" : "ghost"}" data-act="${i}">${esc(b[0])}</button>`;
  box.innerHTML = (asked ? `<p class="ask-you" translate="no">${esc(asked)}</p>` : "")
    + `<div class="trainer-row">${trainerSvg(a.mood || "")}<div class="trainer-say">${a.say.map(s => `<p>${esc(s)}</p>`).join("")}</div></div>`
    + (acts.length ? `<div class="trainer-btns">${acts.map((b, i) => btn(b, i, !i)).join("")}</div>` : "")
    + ideas.map((x, i) => `<div class="ask-idea">${x.k ? `<small>Mijn voorstel</small>` : ""}<p>${esc(x.text)}</p>${btn(x.btn, acts.length + i, !acts.length)}</div>`).join("");
  const all = acts.concat(ideas.map(x => x.btn));
  box.querySelectorAll("[data-act]").forEach(b => b.onclick = () => {
    const r = all[+b.dataset.act][1]();
    if (r === "go") $("shareSheet").hidden = true;
    else if (r) askShow({ mood: "yay", say: [r, "Kijk het gerust na in de app. Nog iets?"] });
  });
}
// q = a key of ASK (a question you tap) or your own words.
function askNow(q, asked){ askShow(ASK[q.k](q), asked); const card = $("shareSheet").querySelector(".sheet-card"); if (card) card.scrollTop = 0; }
function openAsk(k){
  const sh = $("shareSheet"); sh.setAttribute("aria-label", "Stel een vraag");
  sh.querySelector(".ss-body").innerHTML = `<h2>Stel een vraag</h2>
    <p class="pro-line">${proTag("trainer")}</p>
    <form class="ask-form" id="askForm"><input id="askIn" type="text" maxlength="200" autocomplete="off" enterkeyhint="send" aria-label="Je vraag aan de trainer" placeholder="Bv. niet op woensdag"><button class="save" type="submit">Vraag</button></form>
    <div id="askOut" aria-live="polite"></div>
    ${ASK_QS.map(([h, l]) => `<div class="ask-qs"><p class="label">${h}</p><div class="wl-exs">${l.map(([k, t]) => `<button type="button" class="chip" data-q="${k}">${esc(t)}</button>`).join("")}</div></div>`).join("")}
    <p class="note">Ik reken met je gegevens op dit toestel. Je vraag wordt nergens naartoe gestuurd.</p>`;
  sh.hidden = false;
  askShow({ mood: "hi", say: [mascotHi(), "Vraag me iets over je training, of laat me iets voor je doen."] });
  $("askForm").onsubmit = e => { e.preventDefault(); const t = $("askIn").value.trim(); if (!t) return; $("askIn").value = ""; $("askIn").blur(); askNow(askRead(t), t); };
  sh.querySelectorAll("[data-q]").forEach(b => b.onclick = () => askNow({ k: b.dataset.q, text: "", days: [] }, b.textContent));
  if (k) askNow({ k, text: "", days: [] });
}
$("trainerAskBtn").onclick = () => openAsk();
