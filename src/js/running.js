// ---------- Running plan for a race goal: weeks of build-up, an easier week every 4th week and a taper ----------
// peak = longest run at the top of the plan, start = first long run without logged runs, taper = weeks of tapering,
// min/rec = fewest and recommended weeks, easy/quality = those runs as a share of the long run.
const RACES = {
  __race5:  { label: "5 km", km: 5, peak: 8, start: 3, taper: 1, min: 6, rec: 8, easy: .7, quality: .75, short: true },
  __race10: { label: "10 km", km: 10, peak: 14, start: 5, taper: 1, min: 8, rec: 10, easy: .6, quality: .65, short: true },
  __race16: { label: "10 miles", km: 16.1, peak: 18, start: 6, taper: 2, min: 10, rec: 12, easy: .5, quality: .55 },
  __race21: { label: "Halve marathon", km: 21.1, peak: 20, start: 8, taper: 2, min: 10, rec: 12, easy: .5, quality: .55 },
  __race42: { label: "Marathon", km: 42.2, peak: 32, start: 12, taper: 3, min: 14, rec: 18, easy: .4, quality: .45 }
};
const RUN_TYPES = ["Lopen", "Loopband", "Intervallopen"];
const RUNS_FOR_DAYS = { 1: 2, 2: 2, 3: 3, 4: 3, 5: 4, 6: 4, 7: 5 };
const runsOf = iso => ((log[iso] || {}).cardio || []).filter(c => RUN_TYPES.includes(c.type));
const runKm = iso => Math.max(0, ...runsOf(iso).map(c => c.km || 0));
// Distance of a day; a run with only a time counts at 6:30 per km.
const runDayKm = iso => runsOf(iso).reduce((s, c) => s + (c.km || (c.min ? c.min / 6.5 : 0)), 0);
const recentLongRun = (at = today()) => Math.max(0, ...Object.keys(log).filter(d => d <= at && d > addDays(at, -28)).map(runKm));
const raceGoals = () => (prefs.goals || []).filter(g => RACES[g.name] && g.date && g.date >= today()).sort((a, b) => a.date < b.date ? -1 : 1);
const wdOf = iso => (new Date(iso + "T12:00").getDay() + 6) % 7;
// ---------- The plan and the week schedule follow each other ----------
// Is this slot of the week schedule a run? "run:2", "run:n" or (as the second scheme of a day) "run".
function isRunSlot(v){
  if (!v || v === "*") return false;
  const i = v.lastIndexOf(":"), s = findScheme(i < 0 ? v : v.slice(0, i)), d = i < 0 ? "n" : v.slice(i + 1);
  return !!s && (d === "n" ? s.days : [s.days[+d]]).every(x => x && x.ex.some(e => RUN_TYPES.includes(e[0])));
}
// The weekdays with a run in your week schedule, and those with something else (without a schedule: your training
// days). w = one week of the cycle; without it: every week together.
const weekSlots = (i, w) => (w == null ? Array.from({ length: prefs.weekMap.n }, (_, k) => k) : [w]).flatMap(k => [wmGet(k, i), wmGet(k, i + "+")]).filter(Boolean);
function scheduleDays(w){
  if (!wmOn()) return { run: [], other: prefs.planDays || [] };
  const all = [0, 1, 2, 3, 4, 5, 6];
  return { run: all.filter(i => weekSlots(i, w).some(isRunSlot)), other: all.filter(i => weekSlots(i, w).some(v => !isRunSlot(v))) };
}
// A running goal always has its run days in your week schedule: a new goal fills them in once, and they come back
// when no run is left. In between the schedule leads and nothing is added.
function placeRunDays(){
  const g = raceGoals()[0]; if (!wmOn() || !g || (g.placed && scheduleDays().run.length)) return;
  if (!g.from) g.from = today();
  const sl = runDays(wantedRuns(g), trainDays(), null, true), m = prefs.weekMap, s = Object.assign({}, m.s);
  const runs = [[sl.long, 2], [sl.quality, 1]].concat(sl.easy.map(d => [d, 0])).filter(x => x[0] != null);
  for (let w = 0; w < m.n; w++) runs.forEach(([wd, day]) => {
    const k = w + "." + wd;
    if (isRunSlot(s[k]) || isRunSlot(s[k + "+"])) return;
    if (!s[k]) s[k] = "run:" + day; else if (!s[k + "+"]) s[k + "+"] = "run";
  });
  prefs.weekMap = Object.assign({}, m, { s }); g.placed = true; wmSync(); savePrefs();
}
const trainDays = () => prefs.daysPerWeek || (prefs.planDays || []).length || 3;
const wantedRuns = g => Math.min(RUNS_FOR_DAYS[trainDays()] || 3, RACES[g.name].short ? 4 : 5);
// Run days. With a week schedule they are exactly the days with a run in it (w = the week of the cycle; fill = add
// days up to `runs`, to put them in). Without one: the long run at the weekend, the others spread out; runs take free
// days as long as the week stays within your training days (and keeps one rest day), the rest go after strength.
function runDays(runs, days, w, fill){
  const { run: mine, other: strength } = scheduleDays(w), free = [0, 1, 2, 3, 4, 5, 6].filter(d => !strength.includes(d));
  const own = !fill && wmOn() && scheduleDays().run.length;
  if (own && !mine.length) return { long: null, quality: null, easy: [], strength };
  const maxFree = Math.max(0, Math.min(free.length - 1, Math.max(1, days - strength.length)));
  const gap = (a, b) => Math.min(Math.abs(a - b), 7 - Math.abs(a - b));
  // A day you set to "Lange duurloop" (run:2) or "Intervallen" (run:1) keeps that run.
  const set = k => wmOn() ? mine.find(d => weekSlots(d, w).includes("run:" + k)) : undefined;
  const long = set(2) ?? (mine.length ? [6, 5].find(d => mine.includes(d)) ?? (own ? null : [6, 5].find(d => free.includes(d))) ?? mine[mine.length - 1]
    : maxFree ? [6, 5].find(d => free.includes(d)) ?? free[free.length - 1] : [6, 5].find(d => strength.includes(d)) ?? strength[strength.length - 1]);
  const picked = [...new Set([long].concat(mine))];
  while (!own && picked.length < Math.min(runs, 7)){
    const usedFree = picked.filter(d => free.includes(d)).length, left = [0, 1, 2, 3, 4, 5, 6].filter(d => !picked.includes(d));
    const pool = usedFree < maxFree ? left.filter(d => free.includes(d)) : left.filter(d => strength.includes(d)), from = pool.length ? pool : left;
    from.sort((a, b) => Math.min(...picked.map(p => gap(b, p))) - Math.min(...picked.map(p => gap(a, p))) || (a === (long + 6) % 7) - (b === (long + 6) % 7));
    picked.push(from[0]);
  }
  // The hard session: the run day furthest from the long run, on a day without strength if there is one.
  const rest = picked.filter(d => d !== long).sort((a, b) => strength.includes(a) - strength.includes(b) || gap(b, long) - gap(a, long));
  const hard = set(1), quality = hard != null && hard !== long ? hard : rest[0];
  return { long, quality, easy: rest.filter(d => d !== quality), strength };
}
// Which session of a week each logged run belongs to: the same day first, otherwise the nearest one within 2 days
// (a run moved a day). Sessions get `did` (the date) and `kmDone`; the week gets its totals.
function runWeekDone(sessions, monday, from){
  const free = [0, 1, 2, 3, 4, 5, 6].map(i => addDays(monday, i)).filter(d => d >= from && runsOf(d).length), runs = free.length;
  const gap = (a, b) => Math.abs(new Date(a) - new Date(b)) / 864e5;
  let km = free.reduce((s, d) => s + runDayKm(d), 0);
  const long = Math.max(0, ...free.map(runDayKm));
  const take = (s, d) => { s.did = d; s.kmDone = runDayKm(d); if (!s.kmDone) km += s.km; free.splice(free.indexOf(d), 1); };
  sessions.filter(s => free.includes(s.date)).forEach(s => take(s, s.date));
  sessions.filter(s => !s.did).forEach(s => { const d = free.slice().sort((a, b) => gap(a, s.date) - gap(b, s.date))[0]; if (d && gap(d, s.date) <= 2) take(s, d); });
  return { km, long, runs };
}
const racePlanMemo = new Map();
// Your 5 km pace when the plan started (or in its first two weeks) and now; faster = seconds per km gained.
function runTrend(from){
  const hm = hrMaxNow(), was = runFitness(hm, from) || runFitness(hm, addDays(from, 13)), now = runFitness(hm);
  return { was: was && was.p5, now: now && now.p5, faster: was && now ? Math.round((was.p5 - now.p5) * 60) : 0 };
}
// The hard session follows you too: skipped ones make it build up slower, getting faster moves it a step on.
function runQualityShift(list, trend){
  const q = list.filter(w => w.past).flatMap(w => w.sessions.filter(s => s.quality)).slice(-3);
  if (q.length >= 2 && q.filter(s => !s.did).length >= 2) return -.2;
  return trend.faster >= 5 && q.length && q.every(s => s.did) ? .15 : 0;
}
// The plan runs from the week you set the goal (g.from), so weeks keep their number and you can compare them with
// what you did. It follows the log: a long run you made lets the next week go up, a near miss repeats it, and
// (almost) nothing is a step back. Weeks you changed yourself are in g.adj, per Monday.
function racePlan(g){
  const R = RACES[g.name], days = trainDays(), wanted = wantedRuns(g);
  const from = g.from || today(), recent = recentLongRun(from), thisW = weekOf(today());
  const key = JSON.stringify([g, days, prefs.planDays, prefs.weekMap, today(), recent, hrMaxNow(), Object.keys(log).filter(d => d > addDays(from, -84) && runsOf(d).length).sort().map(d => [d, runsOf(d)])]);
  const memo = racePlanMemo.get(g.name);
  if (memo && memo.key === key) return memo.plan;
  // A schedule of more weeks can have other run days each week.
  const slotsOf = monday => runDays(wanted, days, wmOn() ? wmWeek(monday) : null);
  const slots = slotsOf(thisW), runs = [slots.long, slots.quality].concat(slots.easy).filter(d => d != null).length, first = weekOf(from), raceWk = weekOf(g.date);
  const weeks = Math.round((new Date(raceWk) - new Date(first)) / 6048e5) + 1;
  const taper = Math.min(R.taper, Math.max(0, weeks - 1)) , build = weeks - taper;
  const start = recent ? Math.min(Math.max(recent, 2), R.peak * .85) : R.start;
  const half = x => Math.round(x * 2) / 2, minRun = R.short ? 2 : 3;
  const taperFactor = { 1: [], 2: [.65], 3: [.75, .55] }[R.taper].slice(R.taper - taper);
  const list = [];
  const trend = runTrend(from);
  let level = start, ideal = start;   // ideal = the long run if you had done every week as planned
  for (let i = 0; i < weeks; i++){
    const monday = addDays(first, i * 7), slots = slotsOf(monday), q = build > 1 ? i / (build - 1) : 1, race = i === weeks - 1;
    let phase, long, change = null;
    if (race){ phase = "race"; long = 0; }
    else if (i >= build){ phase = "taper"; long = level * taperFactor[i - build]; }
    else if (build >= 5 && (i + 1) % 4 === 0 && i < build - 1){ phase = "easy"; long = level * .75; }
    else {
      if (i > 0){
        const step = Math.min(R.peak, level + Math.min((R.peak - level) / Math.max(1, build - i), Math.max(1, level * .12)));
        ideal = Math.min(R.peak, ideal + Math.min((R.peak - ideal) / Math.max(1, build - i), Math.max(1, ideal * .12)));
        const prev = list[i - 1], ls = prev.past && prev.sessions.find(s => s.name === "Lange duurloop"), made = ls ? prev.done.long / ls.km : 1;
        const share = prev.past && prev.km ? prev.done.km / prev.km : 1, was = level;
        if (prev.adj && prev.adj.f < 1) change = "lighter";
        else if (made >= .9 && share >= .6){ level = Math.max(step, Math.min(ls ? prev.done.long : 0, R.peak * .85)); change = level > was ? "up" : "top"; }
        else if (made >= .6) change = made >= .9 ? "short" : "repeat";
        else { level = Math.max(Math.min(start, R.start), level * .9); change = "down"; }
        if (!prev.past) change = null;
      }
      long = level; phase = i === build - 1 ? "peak" : q < .3 ? "base" : "build";
    }
    const sessions = [], qq = monday < thisW ? q : Math.max(0, Math.min(1, q + runQualityShift(list, trend)));
    const add = (wd, name, km, detail, quality) => sessions.push({ quality, wd, date: addDays(monday, wd), name, km: km ? Math.max(minRun, half(km)) : 0, detail, both: slots.strength.includes(wd) });
    if (race){
      const raceWd = wdOf(g.date), before = [slots.quality].concat(slots.easy, [slots.long]).filter(d => d < raceWd - 1).sort((a, b) => a - b).slice(-Math.max(1, runs - 1));
      before.forEach((wd, j) => add(wd, j === 0 && before.length > 1 ? "Kort en vlot" : "Rustige duurloop", Math.min(6, Math.max(3, R.km * .25)), j === 0 && before.length > 1 ? "3× 1 km op wedstrijdtempo" : "met 4× 20 s versnellen"));
      sessions.push({ wd: raceWd, date: g.date, name: "Wedstrijd", km: R.km, detail: R.label, race: true });
    } else {
      if (slots.long != null) add(slots.long, "Lange duurloop", long, "in praattempo");
      if (slots.quality != null){
        if (phase === "taper") add(slots.quality, "Kort en vlot", long * R.quality, "4× 1 km op wedstrijdtempo, 2 min dribbelen", true);
        else if (phase === "base" || phase === "easy") add(slots.quality, "Rustig met versnellingen", long * R.quality, "laatste km: 6× 20 s vlot", true);
        else if (R.short) add(slots.quality, qq < .8 && phase !== "peak" ? "Intervallen" : "Wedstrijdtempo", long * R.quality,
          qq < .55 ? "8× 400 m vlot, 200 m dribbelen" : qq < .8 && phase !== "peak" ? "5× 1 km op wedstrijdtempo, 2 min dribbelen" : R.km <= 5 ? "3× 1,5 km op wedstrijdtempo" : "2× 3 km op wedstrijdtempo", true);
        else add(slots.quality, qq < .8 && phase !== "peak" ? "Tempoloop" : "Wedstrijdtempo", long * R.quality,
          qq < .55 ? "2× 10 min comfortabel snel, 3 min rustig" : qq < .8 && phase !== "peak" ? "25 min comfortabel snel" : R.km > 40 ? "middenstuk van 10–16 km op marathontempo" : "middenstuk van 6–10 km op wedstrijdtempo", true);
      }
      slots.easy.forEach(wd => add(wd, "Rustige duurloop", long * R.easy, "in praattempo"));
      sessions.sort((a, b) => a.wd - b.wd);
    }
    // Your own change for this week: from that day on, shorter and easy (rest) or the easy runs a bit longer (more).
    const adj = (g.adj || {})[monday];
    if (adj) sessions.filter(s => s.date >= adj.day && !s.race && (adj.f < 1 || ["Lange duurloop", "Rustige duurloop"].includes(s.name))).forEach(s => {
      s.km = Math.max(minRun, half(s.km * adj.f)); s.adj = true;
      if (adj.f < 1 && s.name !== "Lange duurloop"){ s.name = "Rustige duurloop"; s.detail = "in praattempo"; }
    });
    const planned = sessions.filter(s => s.date >= from);   // a goal set on Friday has no sessions before that day
    list.push({ i, monday, phase, change, ideal: level ? half(long / level * ideal) : 0, long: half(long), km: half(planned.reduce((s, x) => s + x.km, 0)), sessions: planned, adj, past: monday < thisW, done: runWeekDone(planned, monday, from) });
  }
  const cur = list.find(w => w.monday === thisW) || list[0];
  const plan = { from, trend, shift: runQualityShift(list, trend), g, R, days, runs, weeks, slots, recent, start: half(start), list, cur, left: weeks - cur.i, short: weeks < R.min || level < R.peak * .9 };
  racePlanMemo.set(g.name, { key, plan });
  return plan;
}
// The run from the plan of the nearest race on this date (for the week plan and the day details).
function runOn(iso){
  const g = raceGoals()[0]; if (!g || iso < today()) return null;
  const w = racePlan(g).list.find(x => x.monday === weekOf(iso));
  return w ? w.sessions.find(s => s.date === iso && !s.did) || null : null;
}
// ---------- Each run explained, with pace and heart rate from your own numbers ----------
// Your maximum heart rate, from your watch when it can be trusted: the highest one your runs of the last year showed, when
// that beats the estimate 208 − 0.7 × your age, or when 10 or more runs stay at most 10 below it. Otherwise the estimate.
function hrMaxNow(){
  const peaks = Object.keys(log).filter(d => daysAgo(d) < 365).flatMap(d => runsOf(d).map(c => c.hrmax || 0)).filter(x => x > 0 && x <= 220);
  const peak = Math.max(0, ...peaks), age = profileAge(prefs.profile || {}), est = age ? Math.round(208 - .7 * age) : 0;
  const seen = peak >= 150 && (peak >= est || (peaks.length >= 10 && peak >= est - 10)), v = seen ? peak : est;
  return v ? { v, seen, age } : null;
}
// Your 5 km pace now (min/km): your best run of the last 12 weeks, scaled to 5 km (Riegel). A run with a low heart rate
// was not flat out, so it counts for more; without a heart rate we take it as 10% below your best.
function runFitness(hm, at = today()){
  let best = null;
  Object.keys(log).filter(d => d <= at && d > addDays(at, -84)).forEach(d => runsOf(d).filter(c => c.type !== "Intervallopen" && c.km >= 2 && c.min > 0).forEach(c => {
    // hills cost time: with the pace corrected for the slope (from the watch) a hilly run counts for what it was worth
    const own = c.min / c.km, flat = c.dyn && c.dyn.gap ? c.dyn.gap / 60 : own, pace = Math.abs(flat / own - 1) < .2 ? flat : own; if (pace < 2.5 || pace > 12) return;
    const easy = hm && c.hr ? Math.max(.78, Math.min(1, 1 - (.93 - c.hr / hm.v) * 1.15)) : .9, p5 = pace * Math.pow(5 / c.km, .06) * easy;
    if (!best || p5 < best.p5) best = { p5, date: d, km: c.km, min: c.min };
  }));
  return best;
}
// Where zone 2, 3, 4 and 5 start, and where 5 ends, as a share of your maximum.
const HR_ZONES = [.65, .78, .85, .92, 1];
const hrZone = x => 1 + HR_ZONES.slice(0, 4).filter(b => x >= b).length;
const hrZoneRows = v => [2, 3, 4, 5].map((zone, i) => ({ zone, hr: [Math.round(HR_ZONES[i] * v), Math.round(HR_ZONES[i + 1] * v)] }));
// [pace as a factor of your 5 km pace, heart rate as a share of your maximum]; race pace depends on the distance.
const RUN_ZONES = { easy: [[1.22, 1.35], [.65, .78]], long: [[1.25, 1.38], [.65, .75]], tempo: [[1.04, 1.08], [.85, .9]], interval: [[.95, .99], [.9, .97]] };
const RACE_HR = [[6, [.9, .96]], [11, [.88, .94]], [22, [.85, .91]], [99, [.8, .87]]];
function runZones(R){
  const hm = hrMaxNow(), fit = runFitness(hm), rp = R && fit ? fit.p5 * Math.pow(R.km / 5, .06) : null, rh = R ? RACE_HR.find(x => R.km < x[0])[1] : RUN_ZONES.tempo[1];
  const row = (pace, hr) => ({ pace, hr: hm ? hr.map(x => Math.round(x * hm.v)) : null, zone: hrZone((hr[0] + hr[1]) / 2) });
  const z = Object.fromEntries(Object.entries(RUN_ZONES).map(([k, [p, h]]) => [k, row(fit ? p.map(x => x * fit.p5) : null, h)]));
  z.pace = row(rp ? [rp * .99, rp * 1.01] : null, rh);
  return Object.assign(z, { hm, fit, strides: z.easy, sharp: z.pace, race: z.pace });
}
const paceSpan = p => `${paceText(p[0])}–${paceText(p[1])}/km`;
const hrSpan = o => `<span>Zone ${o.zone}</span>${o.hr ? ` · ${o.hr[0]}–${o.hr[1]} bpm` : ""}`;
// Per kind of run: what it is for, how you do it and how it feels when you have no numbers.
const RUN_INFO = {
  easy: ["Bouwt je basisconditie en helpt je herstellen. Hier doe je de meeste kilometers.", "Loop de hele afstand in één rustig, gelijkmatig tempo. Trager is hier beter dan te snel.", "Je kunt in hele zinnen praten (3–4 op 10)."],
  long: ["Traint je uithouding: de belangrijkste training van de week.", "Start trager dan je denkt en houd hetzelfde tempo tot het einde. Neem water mee als je langer dan 75 minuten loopt.", "Ontspannen, ook op het einde kun je nog praten (3–4 op 10)."],
  strides: ["Houdt je benen snel zonder dat je er moe van wordt.", "Loop rustig en doe op het einde de versnellingen uit je schema, met 40 s wandelen of dribbelen ertussen.", "Rustig, en de versnellingen vlot maar ontspannen: geen sprint (7 op 10)."],
  interval: ["Maakt je hart en longen sterker, zodat je sneller wordt.", "10–15 min inlopen, dan de blokken uit je schema en 5–10 min uitlopen. Loop elk blok even snel.", "Zwaar: praten lukt niet meer, maar je houdt elk blok vol (8–9 op 10)."],
  tempo: ["Leert je lichaam een hoog tempo langer volhouden.", "10–15 min inlopen, dan het tempoblok uit je schema en 5–10 min uitlopen.", "Comfortabel zwaar: je kunt nog losse woorden zeggen (7 op 10)."],
  pace: ["Went je lichaam aan het tempo van je wedstrijd en geeft vertrouwen.", "10–15 min inlopen, dan het stuk op wedstrijdtempo en 5–10 min uitlopen. Oefen ook wat je op de wedstrijddag eet en drinkt.", "Stevig maar vol te houden (6–8 op 10)."],
  sharp: ["Houdt je scherp terwijl je minder kilometers loopt, zonder dat je moe wordt.", "Rustig inlopen, de korte stukken uit je schema en rustig uitlopen. Stop terwijl het nog makkelijk gaat.", "Vlot en licht: je houdt altijd wat over (6–7 op 10)."],
  race: ["Hier heb je naartoe gewerkt.", "Start rustig en versnel pas in het laatste deel. Eet en drink wat je op training gewend bent.", "In het begin makkelijk, op het einde alles wat je nog hebt."]
};
const RUN_KIND = { "Lange duurloop": "long", "Rustige duurloop": "easy", "Loopband": "easy", "Rustig met versnellingen": "strides", "Intervallen": "interval", "Tempoloop": "tempo", "Wedstrijdtempo": "pace", "Kort en vlot": "sharp", "Wedstrijd": "race" };
const rpWhyOpen = new Set();   // open explanations stay open when the page is drawn again
document.addEventListener("toggle", e => { const k = e.target.dataset && e.target.dataset.rpw; if (k) rpWhyOpen[e.target.open ? "add" : "delete"](k); }, true);
const rpDetails = (key, title, body) => `<details class="why" data-rpw="${esc(key)}"${rpWhyOpen.has(key) ? " open" : ""}><summary>${esc(title)}</summary><div class="why-body">${body}</div></details>`;
// The Uitleg button of one run. s = a run of the plan ({ name, km, date }) or a day of the Lopen scheme ({ name, min }).
function runWhy(s, z = runZones()){
  const k = RUN_KIND[s.name] || "easy", [goal, how, feel] = RUN_INFO[k], o = z[k], fast = !["easy", "long", "strides"].includes(k), minKm = (z.easy.pace ? (z.easy.pace[0] + z.easy.pace[1]) / 2 : 6.5);
  const mins = s.km ? Math.round(s.km * minKm / 5) * 5 : 0;
  const kv = [["Tempo", o.pace ? paceSpan(o.pace) : "op gevoel"], ["Hartslag", hrSpan(o)], ["Gevoel", feel]]
    .concat(fast && k !== "race" && z.easy.pace ? [["Inlopen en uitlopen", paceSpan(z.easy.pace)]] : [])
    .concat(s.km ? [["Duur", `± ${mins} min`]] : s.min ? [["Duur", `${esc(s.min)} min`]] : []);
  return rpDetails(`${s.date || "s"}:${s.name}`, "Uitleg", `<p>${esc(goal)}</p><p>${esc(how)}</p><div class="rp-kv">${kv.map(([a, b]) => `<b>${esc(a)}</b><span>${b.includes("<") ? b : `<span>${esc(b)}</span>`}</span>`).join("")}</div>`);
}
// Where your paces and zones come from, and the zones themselves.
function runZonesHtml(z){
  const src = z.fit ? `Je tempo's komen uit je snelste loop van de laatste 12 weken: ${fmt(z.fit.km)} km in ${paceText(z.fit.min)}.` : "Nog geen loopjes met afstand en tijd in je logboek, dus volg je gevoel. Log je tijden, dan berekent de app je tempo's.";
  const hr = !z.hm ? "Vul je geboortedatum in bij Instellingen, dan krijg je hartslagen in bpm." : z.hm.seen ? `Je maximale hartslag: ${z.hm.v} bpm, de hoogste uit je loopjes.` : `Je maximale hartslag: ± ${z.hm.v} bpm, geschat uit je leeftijd (${z.hm.age}).`;
  const row = (name, o) => `<div class="why-lv"><span>${esc(name)}</span><b>${o.pace ? `${paceSpan(o.pace)} · ` : ""}${hrSpan(o)}</b></div>`;
  const zones = z.hm ? hrZoneRows(z.hm.v).map(x => `<div class="why-lv"><span>Zone ${x.zone}</span><b>${x.hr[0]}–${x.hr[1]} bpm</b></div>`).join("") + "<hr>" : "";
  const runs = [["Rustige duurloop", z.easy], ["Tempoloop", z.tempo], ["Intervallen", z.interval], ["Wedstrijdtempo", z.pace]].sort((a, b) => a[1].zone - b[1].zone).map(x => row(...x)).join("");
  return rpDetails("zones", "Jouw tempo's en hartslagzones", `<p>${esc(src)}</p><p>${esc(hr)}</p>${zones}${runs}`);
}
// ---------- Steering: what you did against the plan, your load and your recovery score ----------
// state: rest, behind, more or ok. Works without Garmin numbers; the recovery score only adds to it.
function runCoach(p){
  const w = p.cur, past = p.list.filter(x => x.past).slice(-2), last = past[past.length - 1], now = today();
  const span = (a, b) => { let s = 0; for (let i = a; i < b; i++) s += runDayKm(addDays(now, -i)); return s; };
  const pct = x => x.km ? x.done.km / x.km : 1, km = x => fmt(Math.round(x * 10) / 10);
  const acute = span(0, 7), usual = span(7, 28) / 3, due = w.sessions.filter(s => s.date <= now), missed = due.filter(s => s.date < now && !s.did);
  let streak = 0; for (let d = runsOf(now).length ? now : addDays(now, -1); runsOf(d).length; d = addDays(d, -1)) streak++;
  const rs = physDaily("rs"), rec = [now, addDays(now, -1)].map(d => rs[d]).find(v => v != null);
  const hist = Object.keys(rs).filter(d => daysAgo(d) >= 2 && daysAgo(d) <= 15).map(d => rs[d]), base = hist.length >= 4 ? hist.reduce((a, b) => a + b, 0) / hist.length : null;
  const tired = rec != null && (rec < 45 || (base != null && rec < base - 20)), jump = usual >= 3 && acute >= 10 && acute >= usual * 1.5;
  // Easy runs should stay easy: with a heart rate, compare them with the top of zone 2.
  const z = runZones(p.R), hot = z.hm ? p.list.slice(Math.max(0, w.i - 2), w.i + 1).flatMap(x => x.sessions).filter(s => s.did && ["Lange duurloop", "Rustige duurloop"].includes(s.name)).map(s => Math.max(0, ...runsOf(s.did).map(c => c.hr || 0))).filter(Boolean) : [];
  const hotAvg = hot.length >= 2 ? Math.round(hot.reduce((a, b) => a + b, 0) / hot.length) : 0, tooHard = !!hotAvg && hotAvg > z.easy.hr[1];
  // Garmin's performance condition at the end of your last run (at most 2 days ago): −5 or lower = tired, or a hot day
  const lastRun = [0, 1, 2].flatMap(i => runsOf(addDays(now, -i)).slice().reverse())[0], pc = lastRun && lastRun.dyn ? lastRun.dyn.pc : null, flat = pc != null && pc <= -5;
  const next = w.sessions.find(s => s.date >= now && !s.did), nextText = next ? `Je volgende loopje: ${next.name}, ${next.date === now ? "vandaag" : wdShort(next.date)}, ${fmt(next.km)} km.` : "";
  const why = [`Deze week: ${km(w.done.km)} van ${fmt(w.km)} km, ${w.done.runs} van ${w.sessions.length} loopjes.`];
  if (last) why.push(`Vorige week: ${km(last.done.km)} van ${fmt(last.km)} km.`);
  if (rec != null) why.push(`Herstelscore: ${rec}%.`);
  if (tooHard) why.push(`Je rustige loopjes gingen gemiddeld op ${hotAvg} bpm, boven de ${z.easy.hr[1]} bpm van zone 2.`);
  if (flat) why.push(`Je prestatieconditie zakte in je laatste loopje tot −${-pc}.`);
  const c = { why, tip: "", act: null };
  const wind = ["taper", "race"].includes(w.phase);
  if (tired || jump || streak >= 5){
    c.state = "rest"; c.title = "Neem rust";
    if (jump) why.push(`De laatste 7 dagen liep je ${km(acute)} km, tegenover ${km(usual)} km per week ervoor.`);
    if (streak >= 5) why.push(`Je liep ${streak} dagen op rij.`);
    c.tip = "Neem vandaag rust of wandel 20–30 minuten.";
    if (next && !wind && !w.adj){ c.note = "Maak de loopjes van deze week daarna 20% korter en rustig."; c.act = { f: .8, label: "Maak deze week lichter" }; }
  } else if (missed.length >= 2 || (last && pct(last) < .7) || (!last && missed.length && !w.done.runs)){
    c.state = "behind"; c.title = "Je loopt wat achter";
    c.tip = "Haal gemiste kilometers niet in, dat geeft sneller blessures. Ga gewoon verder met het volgende loopje.";
    c.note = nextText;
    c.after = "Je lange duurloop gaat pas omhoog als je hem haalt; dat past het schema zelf aan.";
  } else if (past.length === 2 && past.every(x => pct(x) >= .95) && !missed.length && !w.adj && !flat && ["base", "build"].includes(w.phase) && !tooHard && (rec == null || rec >= 55) && (!usual || acute <= usual * 1.3)){
    c.state = "more"; c.title = "Je mag meer doen";
    const extra = w.sessions.filter(s => s.date >= now && ["Lange duurloop", "Rustige duurloop"].includes(s.name)).reduce((s, x) => s + x.km, 0) * .1;
    c.tip = extra >= .5 ? `Je haalt je schema vlot. Maak je rustige loopjes deze week 10% langer: samen ± ${km(extra)} km extra.` : "Je haalt je schema vlot. Houd deze week dit tempo aan; volgende week mag je er 10% bij doen.";
    if (extra >= .5) c.act = { f: 1.1, label: "Maak deze week 10% langer" };
  } else {
    c.state = "ok"; c.title = "Je zit op schema";
    c.tip = wind ? "Je bouwt af: minder kilometers zijn nu de bedoeling. Doe niets extra." : tooHard ? "Loop je rustige loopjes trager, dan herstel je beter." : flat ? "Loop je volgende loopje rustig en slaap genoeg. Bij warm weer is zo'n lage waarde normaal." : !w.done.runs && !last ? "Log je loopjes als Lopen of Loopband, dan vergelijkt de app ze met je schema." : "Ga zo door.";
    c.note = nextText;
  }
  return c;
}
function runCoachHtml(p){
  const c = runCoach(p), adj = p.cur.adj;
  return `<div class="rp-coach is-${c.state}"><p class="rp-c-h"><span aria-hidden="true">${{ rest: "😴", behind: "⚠️", more: "🚀", ok: "✅" }[c.state]}</span> <b>${esc(c.title)}</b> ${proTag("run")}</p>
    <ul>${c.why.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
    <p><b>Voorstel</b></p><p>${esc(c.tip)}</p>${c.note ? `<p>${esc(c.note)}</p>` : ""}${c.after ? `<p class="note">${esc(c.after)}</p>` : ""}
    ${adj ? `<p class="note">${adj.f < 1 ? "Deze week is lichter gemaakt." : "Deze week is 10% langer gemaakt."}</p><button class="ghost-sm" type="button" data-coach="undo">Terugzetten</button>`
      : c.act ? `<button class="ghost-sm" type="button" data-coach="${c.act.f}">${esc(c.act.label)}</button>` : ""}</div>`;
}
// Feedback that follows your progress: what you did since the start, how you got faster and why this week looks like it does.
const RUN_CHANGE = {
  up: "Je haalde vorige week je lange duurloop: deze week ga je iets verder.",
  top: "Je haalde je lange duurloop en zit op de hoogste afstand van je schema.",
  short: "Je haalde de lange duurloop, maar liep in totaal veel minder dan gepland: deze week dezelfde afstand.",
  repeat: "Je haalde vorige week je lange duurloop niet helemaal: deze week herhaal je hem.",
  down: "Je lange duurloop bleef vorige week ver onder het plan: deze week een stapje terug.",
  lighter: "Vorige week was lichter gemaakt: deze week dezelfde afstand."
};
function runProgress(p){
  const now = today(), w = p.cur, r = x => fmt(Math.round(x * 10) / 10);
  const due = p.list.flatMap(x => x.sessions).filter(s => !s.race && (s.did || s.date < now)), done = due.filter(s => s.did).length;
  if (!due.length) return { state: "ok", title: "Je vooruitgang", lines: ["Na je eerste loopjes zie je hier hoe je vooruitgaat."] };
  const pct = Math.round(done / due.length * 100), lines = [`${done} van ${due.length} geplande loopjes gedaan (${pct}%).`];
  const best = Math.max(0, ...Object.keys(log).filter(d => d >= p.from && d <= now).map(runKm));
  if (best) lines.push(p.recent ? `Langste loopje: ${r(p.recent)} km bij de start, sindsdien ${r(best)} km.` : `Langste loopje sinds de start: ${r(best)} km.`);
  const t = p.trend;
  if (t.was && t.now) lines.push(t.faster >= 3 ? `Je 5 km-tempo ging van ${paceText(t.was)} naar ${paceText(t.now)} per km.`
    : t.faster <= -8 ? `Je 5 km-tempo zakte van ${paceText(t.was)} naar ${paceText(t.now)} per km. Loop rustiger en slaap genoeg.` : `Je 5 km-tempo blijft rond ${paceText(t.now)} per km.`);
  if ((p.slots.strength || []).length){
    const n = Object.keys(log).filter(d => daysAgo(d) >= 0 && daysAgo(d) < 28 && Object.keys(log[d].ex || {}).length).length;
    lines.push(n === 1 ? "1 krachttraining in de laatste 4 weken." : `${n} krachttrainingen in de laatste 4 weken.`);
  }
  if (["base", "build", "peak"].includes(w.phase)){
    const diff = w.long - w.ideal;
    lines.push(diff <= -.5 ? `Je lange duurloop ligt ${r(-diff)} km onder het oorspronkelijke plan.` : diff >= .5 ? `Je lange duurloop ligt ${r(diff)} km boven het oorspronkelijke plan.` : "Je zit op het oorspronkelijke plan.");
    if (w.change) lines.push(RUN_CHANGE[w.change]);
    if (p.shift > 0) lines.push("Je wordt sneller: de snelle training wordt een stap zwaarder.");
    else if (p.shift < 0) lines.push("Je sloeg snelle trainingen over: die bouwen nu rustiger op.");
  }
  if (w.phase === "easy") lines.push("Dit is een rustigere week: even wat minder om te herstellen.");
  return { state: pct >= 70 ? "ok" : "behind", title: pct >= 90 ? "Sterk bezig" : pct >= 70 ? "Goed op weg" : "Pak je ritme weer op", lines };
}
function runProgressHtml(p){
  const c = runProgress(p);
  return `<div class="rp-coach rp-prog is-${c.state}"><p class="rp-c-h"><span aria-hidden="true">📈</span> <b>${esc(c.title)}</b></p><ul>${c.lines.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>`;
}
const RACE_PHASE = { base: "Basis", build: "Opbouw", easy: "Rustigere week", peak: "Piekweek", taper: "Afbouwen", race: "Wedstrijdweek" };
let raceSel = "";
const wdShort = iso => dateText(new Date(iso + "T12:00"), { weekday: "short" }).replace(/\.$/, "");
function renderRacePlan(){
  const mod = document.querySelector('#planBody .mod[data-mod="race"]'); if (!mod) return;
  const goals = raceGoals(); mod.hidden = !goals.length; if (!goals.length) return;
  const g = goals.find(x => x.name === raceSel) || goals[0];
  if (!g.from){ g.from = today(); savePrefs(); }
  const p = racePlan(g), thisW = weekOf(today()), z = runZones(p.R);
  const strength = (p.slots.strength || []).slice().sort((a, b) => a - b), both = p.list.some(w => w.sessions.some(s => s.both));
  const runDaysNow = [...new Set([p.slots.long, p.slots.quality].concat(p.slots.easy))].filter(d => d != null).sort((a, b) => a - b);
  const weekOpen = w => { const o = (prefs.rpOpen || {})[w.monday]; return o == null ? w.monday === thisW : o; };
  // the list of weeks is folded: only this week (or the first one to come) shows until you ask for all of them
  const nowW = p.list.find(w => w.monday === thisW) || p.list.find(w => w.monday > thisW) || p.list[p.list.length - 1];
  const allW = !!prefs.rpAll || p.list.length < 3, weeks = allW ? p.list : [nowW];
  const status = s => s.did ? `<small class="rp-did"><span aria-hidden="true">✓</span> ${s.did === s.date ? `<span>Gedaan</span>` : `<span>Gedaan op ${esc(wdShort(s.did))}</span>`}${s.kmDone ? ` · ${fmt(Math.round(s.kmDone * 10) / 10)} km` : ""}</small>` : s.date < today() ? `<small class="rp-miss">Niet gedaan</small>` : "";
  const row = s => `<div class="rp-run${s.race ? " race" : ""}${s.date < today() && !s.did ? " past" : ""}"><b>${esc(wdShort(s.date))}</b><span><span>${esc(s.name)}</span>${s.both ? ` <small class="rp-both">+ kracht</small>` : ""}<small>${esc(s.detail)}</small>${s.adj ? `<small class="rp-both">Aangepast</small>` : ""}${status(s)}${runWhy(s, z)}</span><i>${fmt(s.km)} km</i></div>`;
  const total = w => w.past || w.monday === thisW ? `${fmt(Math.round(w.done.km * 10) / 10)} / ${fmt(w.km)} km` : `${fmt(w.km)} km`;
  $("raceBody").innerHTML = `
    ${goals.length > 1 ? `<div class="chips rp-pick">${goals.map(x => `<button type="button" class="chip${x === g ? " on" : ""}" data-race="${esc(x.name)}" aria-pressed="${x === g}">${esc(RACES[x.name].label)}</button>`).join("")}</div>` : ""}
    <p class="rp-head"><b>${esc(RACES[g.name].label)}</b> <span>${esc(longDate(g.date))}</span></p>
    <p class="note">${p.left === 1 ? "Deze week is het zover." : `Nog ${p.left} weken, inclusief de wedstrijdweek.`}</p>
    ${runCoachHtml(p)}
    ${runProgressHtml(p)}
    <p class="note">${wmOn() ? (p.runs === 1 ? "1 loopdag per week in je vast schema." : `${p.runs} loopdagen per week in je vast schema.`) : p.days === 1 ? `${p.runs} loopdagen per week, op basis van 1 trainingsdag per week.` : `${p.runs} loopdagen per week, op basis van ${p.days} trainingsdagen per week.`}</p>
    <p class="rp-k"><b>Ideale loopdagen</b> ${runDaysNow.map(d => `<span>${esc(wdShort(addDays(thisW, d)))}</span>`).join("")}</p>
    ${wmOn() ? `<p class="note">Je loopdagen staan in je vast schema bij Weekplanning. Zet je Lopen daar op een andere dag, dan volgt je loopschema.</p>${p.runs === 1 ? `<p class="note rp-warn">Voor dit doel zijn 2 of meer loopdagen per week beter.</p>` : ""}` : ""}
    ${p.cur.i ? "" : `<p class="note">${p.recent ? `Je schema start bij een lange duurloop van ${fmt(p.start)} km, op basis van je loopjes de laatste 4 weken.` : `Je schema start bij een lange duurloop van ${fmt(p.start)} km. Log je loopjes als Lopen of Loopband, dan past het schema zich aan.`}</p>`}
    ${p.short ? `<p class="note rp-warn">Weinig tijd voor deze afstand: het schema bouwt sneller op en de lange duurloop blijft korter. Een latere wedstrijd is veiliger.</p>` : ""}
    ${p.days < 3 && p.R.km > 20 ? `<p class="note rp-warn">Voor deze afstand zijn 3 of meer loopdagen per week beter. Pas je trainingsdagen aan in Weekplanning.</p>` : ""}
    ${strength.length ? `<p class="rp-k"><b>Krachttraining</b> ${strength.map(d => `<span>${esc(wdShort(addDays(thisW, d)))}</span>`).join("")}</p>
      <p class="note">Plan geen zware beentraining de dag voor je lange duurloop. In de afbouwweken houd je het bij 1–2 lichte krachttrainingen.</p>
      ${both ? `<p class="note">Op dagen met kracht én lopen: loop rustig na je krachttraining, of op een ander moment van de dag.</p>` : ""}`
      : `<p class="note">Nog geen krachtdagen gepland. 1–2 krachttrainingen per week helpen tegen blessures.</p>`}
    ${runZonesHtml(z)}
    <div class="rp-weeks">${weeks.map(w => `<details class="rp-week ${w.phase}" data-w="${w.monday}"${weekOpen(w) ? " open" : ""}><summary><b>Week ${w.i + 1}</b><span>${esc(RACE_PHASE[w.phase])}</span><small>${esc(shortDate(w.monday))} – ${esc(shortDate(addDays(w.monday, 6)))}</small><i>${total(w)}</i></summary>${w.sessions.map(row).join("") || `<p class="note">Je schema start volgende week.</p>`}</details>`).join("")}</div>
    ${p.list.length < 3 ? "" : `<button class="ghost rp-all" type="button" id="rpAll" aria-expanded="${allW}">${allW ? "Alleen deze week tonen" : `Alle ${p.list.length} weken tonen`}</button><p class="pro-line">${proTag("race")}</p>`}
    <ul class="tips"><li class="tips-h">Tips</li><li>Praattempo: je kunt nog in zinnen praten. Zo loop je de meeste kilometers.</li><li>Intervallen en tempoloop: 10–15 min inlopen en 5–10 min uitlopen; de km zijn de hele training.</li><li>Pijn die blijft of erger wordt: sla een loopje over. Een week minder kost je niets.</li><li>Je schema volgt je logboek: haal je de lange duurloop, dan gaat hij de week erna omhoog. Haal je hem niet, dan herhaal je hem.</li></ul>`;
  $("raceBody").querySelectorAll("[data-race]").forEach(b => b.onclick = () => { raceSel = b.dataset.race; renderRacePlan(); });
  $("raceBody").querySelectorAll(".rp-week").forEach(d => d.addEventListener("toggle", () => {
    const m = d.dataset.w;
    if (weekOpen({ monday: m }) !== d.open){ prefs.rpOpen = Object.assign({}, prefs.rpOpen, { [m]: d.open }); savePrefs(); }
  }));
  const ra = $("rpAll"); if (ra) ra.onclick = () => {
    prefs.rpAll = !prefs.rpAll; savePrefs(); renderRacePlan();
    const t = $("raceBody").querySelector(`.rp-week[data-w="${nowW.monday}"]`);
    if (t) t.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  };
  $("raceBody").querySelectorAll("[data-coach]").forEach(b => b.onclick = () => {
    const undo = b.dataset.coach === "undo", adj = Object.assign({}, g.adj);
    if (undo) delete adj[thisW]; else adj[thisW] = { f: +b.dataset.coach, day: today() };
    g.adj = adj; savePrefs(); renderPlanning(); toast(undo ? "Je schema staat terug." : "Je schema is aangepast voor deze week.");
  });
}
