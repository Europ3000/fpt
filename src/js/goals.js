// ---------- Analytics: report, goals, milestones, volume, cardio ----------
let repPeriod = "w", repMonth = today().slice(0, 7), repWeek = weekOf(today()), repYear = today().slice(0, 4);
const monthOf = d => d.slice(0, 7);
const prevMonth = m => { const [y, mm] = m.split("-").map(Number); const d = new Date(y, mm - 2, 1); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); };
// Totals of the logged days that `inPeriod` accepts
function periodStats(inPeriod){
  const dates = Object.keys(log).filter(inPeriod);
  let sets = 0, volume = 0, cardio = 0;
  dates.forEach(d => { Object.values(log[d].ex).forEach(e => e.sets.forEach(st => { sets++; volume += (st.w || 0) * (st.r || 0); })); (log[d].cardio || []).forEach(c => cardio += c.min); });
  return { trainings: dates.length, sets, volume, cardio: Math.round(cardio) };
}
const monthStats = m => periodStats(d => monthOf(d) === m);
// The week, month or year the report shows, next to the one before it
function renderReport(){
  const per = repPeriod, key = { w: repWeek, m: repMonth, y: repYear }[per];
  const keyOfDay = per === "w" ? weekOf : per === "m" ? monthOf : d => d.slice(0, 4);
  const prevKey = per === "w" ? addDays(repWeek, -7) : per === "m" ? prevMonth(repMonth) : String(repYear - 1);
  const start = per === "w" ? key : per === "m" ? key + "-01" : key + "-01-01";
  const inCur = d => keyOfDay(d) === key;
  const a = periodStats(inCur), b = periodStats(d => keyOfDay(d) === prevKey);
  if (per === "w") $("repTitle").textContent = shortDate(repWeek) + " – " + shortDate(addDays(repWeek, 6));
  else if (per === "y") $("repTitle").textContent = repYear;
  else {
    const [y, mm] = repMonth.split("-").map(Number);
    $("repTitle").textContent = new Date(y, mm - 1, 1).toLocaleDateString(LOC(), { month: "long", year: "numeric" }).replace(/^./, c => c.toUpperCase());
  }
  const same = { w: "= vorige week", m: "= vorige maand", y: "= vorig jaar" }[per];
  const delta = (x, y2, f = v => v) => { const d = x - y2; return d ? `<small class="${d > 0 ? "up" : "down"}">${d > 0 ? "▲ +" : "▼ "}${f(Math.abs(d) * Math.sign(d))}</small>` : `<small>${same}</small>`; };
  // Records broken and biggest risers in this period (by estimated 1RM)
  const before = {}, inP = {}, firstIn = {}, names = {};
  Object.keys(log).sort().forEach(d => Object.entries(log[d].ex).forEach(([k, e]) => {
    names[k] = e.name;
    const v = Math.max(...e.sets.map(st => st.w > 0 ? e1rm(st) : 0));
    if (!(v > 0)) return;
    if (d < start) before[k] = Math.max(before[k] || 0, v);
    else if (inCur(d)){ inP[k] = Math.max(inP[k] || 0, v); if (firstIn[k] == null) firstIn[k] = v; }
  }));
  const prs = Object.keys(inP).filter(k => before[k] && inP[k] > before[k]);
  const risers = Object.keys(inP).map(k => ({ k, gain: inP[k] - (before[k] || firstIn[k]) })).filter(x => x.gain > 0).sort((x, y2) => y2.gain - x.gain).slice(0, 3);
  $("report").innerHTML = `
    <div class="tiles rep">
      <div class="tile"><small>Trainingen</small><strong>${a.trainings}</strong>${delta(a.trainings, b.trainings)}</div>
      <div class="tile"><small>Sets</small><strong>${a.sets}</strong>${delta(a.sets, b.sets)}</div>
      <div class="tile"><small>Volume</small><strong class="small">${fw(Math.round(a.volume))}</strong>${delta(a.volume, b.volume, v => fw(Math.round(v)))}</div>
      <div class="tile"><small>Cardio</small><strong class="small">${a.cardio} min</strong>${delta(a.cardio, b.cardio, v => v + " min")}</div>
    </div>
    <p class="fin-line">${prs.length ? `▲ <b>${prs.length} ${prs.length === 1 ? "record" : "records"}</b>: ${esc(prs.map(k => names[k]).join(", "))}` : { w: "Nog geen nieuwe records deze week.", m: "Nog geen nieuwe records deze maand.", y: "Nog geen nieuwe records dit jaar." }[per]}</p>
    ${risers.length ? `<p class="fin-line">Sterkste stijgers (geschatte 1RM): ${risers.map(x => `<b>${esc(names[x.k])}</b> +${fw(Math.round(x.gain * 2) / 2)}`).join(" · ")}</p>` : ""}`;
  reportBars();
}
function shiftReport(dir){
  if (repPeriod === "w") repWeek = addDays(repWeek, 7 * dir);
  else if (repPeriod === "y") repYear = String(+repYear + dir);
  else { const [y, m] = repMonth.split("-").map(Number); const d = new Date(y, m - 1 + dir, 1); repMonth = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); }
  renderReport();
}

// ---------- Goals: per exercise type (weight, bodyweight reps, hold time, cardio) plus body weight and frequency ----------
const GOAL_TYPES = {
  max:  { label: "Zwaarste set", unit: "w", hint: "Je zwaarste set, ongeacht het aantal reps." },
  e1rm: { label: "Geschatte 1RM", unit: "w", hint: "Wat je één keer zou kunnen tillen, geschat uit gewicht × reps. Eerlijk om sets met verschillende reps te vergelijken." },
  wr:   { label: "Gewicht × reps", unit: "w", unit2: "reps", hint: "Eén set met minstens dit gewicht en dit aantal reps." },
  reps: { label: "Reps in één set", unit: "reps", hint: "Het meeste aantal reps in één set." },
  addw: { label: "Extra gewicht", unit: "w", hint: "Zoveel extra gewicht (riem of vest) voor minstens één nette rep." },
  time: { label: "Volhouden", unit: "sec", hint: "Je langste set in seconden." },
  dist: { label: "Afstand in één sessie", unit: "dist", hint: "De grootste afstand in één training." },
  dur:  { label: "Duur in één sessie", unit: "min", hint: "Je langste sessie in minuten." },
  pace: { label: "Afstand binnen tijd", unit: "km", unit2: "min", hint: "Deze afstand afleggen binnen deze tijd. Berekend uit je tempo, ook als je een andere afstand liep." },
  body: { label: "Lichaamsgewicht", unit: "w", hint: "Je gewicht uit Data → Lichaam. Werkt om af te vallen en om aan te komen." },
  freq: { label: "Trainingen per week", unit: "", hint: "Gemiddeld over de laatste 4 weken." },
  race: { label: "Wedstrijd", unit: "km", hint: "Kies de datum van je wedstrijd. In Planning krijg je een loopschema per week, afgestemd op je trainingsdagen." }
};
function exKind(name){
  if (name === "__body" || name === "__freq") return name.slice(2);
  if (RACES[name]) return "race";
  if (cardioType(name)) return "cardio";
  const k = knownExercise(name), custom = (prefs.custom || []).flatMap(c => c.days.flatMap(d => d.ex)).find(x => x[0] === name);
  const mode = k ? k.mode : custom ? custom[5] || "" : "";
  if (mode === "time" || mode === "bw") return mode;
  const sets = Object.values(log).flatMap(d => ((d.ex[keyOf(name)] || { sets: [] }).sets));
  if (sets.some(x => x.u === "s")) return "time";
  if (sets.length && sets.every(x => !x.w)) return "bw";
  return "weight";
}
function goalTypesFor(name){
  const kind = exKind(name);
  if (kind === "body") return ["body"];
  if (kind === "freq") return ["freq"];
  if (kind === "race") return ["race"];
  if (kind === "time") return ["time"];
  if (kind === "bw") return ["reps", "addw"];
  if (kind === "cardio"){
    const m = cardioType(name)[3];
    return (m.includes("km") || m.includes("m") ? ["dist"] : []).concat(["dur"], m.includes("km") ? ["pace"] : []);
  }
  return ["max", "e1rm", "wr"];
}
const distUnit = name => (cardioType(name) || [, , , []])[3].includes("km") ? "km" : "m";
const unitText = (u, name) => u === "w" ? U() : unitName(u === "dist" ? distUnit(name) : u);
// Current value, target, progress and history of one goal.
function goalEval(g){
  const type = g.type || "max", v = g.v != null ? g.v : g.kg, v2 = g.v2, k = keyOf(g.name);
  // Race: progress is your longest run of the last 4 weeks against the longest run of the plan; done once you ran the race.
  if (type === "race"){
    const R = RACES[g.name] || RACES.__race5, series = Object.keys(log).sort().map(d => ({ d, v: runKm(d) })).filter(p => p.v > 0);
    const cur = recentLongRun() || null, done = series.some(p => g.date && p.d >= addDays(g.date, -1) && p.v >= R.km * .97);
    return { type, cur, done, pct: cur ? Math.round(Math.min(1, cur / R.peak) * 100) : 0, lower: false, series, target: R.peak,
      curText: cur ? `${fmt(Math.round(cur * 10) / 10)} km` : "—", targetText: R.label, unit: "km" };
  }
  const sessions = Object.keys(log).sort().map(d => ({ d, sets: (log[d].ex[k] || { sets: [] }).sets, cardio: (log[d].cardio || []).filter(c => c.type === g.name) }));
  const kgW = latestBw() || 0;
  let per = d => null, lower = false;      // value per training day (for the trend), best = max (or min when lower is better)
  if (type === "max") per = x => x.sets.length ? Math.max(...x.sets.map(st => st.w || 0)) : null;
  if (type === "addw") per = x => x.sets.length ? Math.max(...x.sets.map(st => st.w || 0)) : null;
  if (type === "e1rm") per = x => x.sets.some(st => st.w > 0) ? Math.max(...x.sets.filter(st => st.w > 0).map(e1rm)) : null;
  if (type === "wr") per = x => x.sets.length ? Math.max(...x.sets.filter(st => (st.r || 0) >= v2).map(st => st.w || 0), 0) : null;
  if (type === "reps" || type === "time") per = x => x.sets.length ? Math.max(...x.sets.map(st => st.r || 0)) : null;
  if (type === "dist") per = x => x.cardio.length ? Math.max(...x.cardio.map(c => distUnit(g.name) === "km" ? c.km || 0 : c.m || (c.km || 0) * 1000)) : null;
  if (type === "dur") per = x => x.cardio.length ? Math.max(...x.cardio.map(c => c.min || 0)) : null;
  if (type === "pace"){ lower = true; per = x => { const r = x.cardio.filter(c => c.km > 0 && c.min > 0); return r.length ? Math.min(...r.map(c => c.min / c.km * v)) : null; }; }
  let series = sessions.map(x => ({ d: x.d, v: per(x) })).filter(p => p.v != null && (lower || p.v > 0));
  if (type === "body"){
    series = Object.entries(prefs.body || {}).sort((a, b) => a[0] < b[0] ? -1 : 1).map(([d, w]) => ({ d, v: w }));
    lower = (g.start || (series[0] || {}).v || v) > v;
  }
  if (type === "freq"){
    const dates = Object.keys(log), wk = n => dates.filter(d => daysAgo(d) >= n * 7 && daysAgo(d) < (n + 4) * 7).length / 4;
    series = [3, 2, 1, 0].map(n => ({ d: addDays(today(), -n * 7), v: wk(n) }));
  }
  const vals = series.map(p => p.v);
  let cur = null;
  if (vals.length) cur = type === "body" || type === "freq" ? vals[vals.length - 1] : lower ? Math.min(...vals) : Math.max(...vals);
  const done = cur != null && (lower ? cur <= (type === "pace" ? v2 : v) : cur >= v);
  const target = type === "pace" ? v2 : v;
  let pct = 0;
  if (cur != null){
    if (type === "body"){ const st = g.start || vals[0]; pct = st === v ? 100 : Math.round(Math.max(0, Math.min(1, (st - cur) / (st - v))) * 100); }
    else pct = Math.round(Math.min(1, lower ? target / cur : cur / target) * 100);
  }
  const fmtV = (val, u) => val == null ? "—" : u === "w" ? fw(Math.round(val * 2) / 2) : u === "min" && type === "pace" ? paceText(val) : `${fmt(Math.round(val * 10) / 10)}${unitText(u, g.name) ? " " + unitText(u, g.name) : ""}`;
  const unit = type === "pace" ? "min" : GOAL_TYPES[type].unit;
  const curText = type === "wr" && cur != null ? `${fw(cur)} × ${v2}` : fmtV(cur, unit);
  const targetText = type === "wr" ? `${fw(v)} × ${v2}` : type === "pace" ? `${fmt(v)} km < ${paceText(v2)}` : fmtV(v, unit);
  return { type, cur, done, pct, lower, series, target, curText, targetText, unit };
}
function goalStatus(g, ev){
  if (ev.done) return "✓ Doel gehaald!";
  if (ev.type === "race"){
    if (!g.date || g.date < today()) return "Datum voorbij.";
    const wk = Math.ceil((new Date(g.date) - new Date(today())) / 6048e5);
    return wk <= 1 ? "Deze week is het zover." : ev.cur ? `Nog ${wk} weken. Je langste loop de laatste 4 weken: ${fmt(Math.round(ev.cur * 10) / 10)} km.` : `Nog ${wk} weken. Log je loopjes als Lopen of Loopband.`;
  }
  if (ev.cur == null) return "Nog geen gegevens om een trend te berekenen.";
  if (ev.type === "freq") return ev.cur >= ev.target ? "✓ Doel gehaald!" : `Nog ${fmt(Math.round((ev.target - ev.cur) * 10) / 10)} training per week erbij.`;
  if (!g.date) return "";
  const pts = ev.series.filter(p => daysAgo(p.d) <= 56);
  const left = (new Date(g.date) - new Date(today())) / 6048e5;
  if (left < 0) return "Datum voorbij.";
  if (pts.length < 2) return "Nog geen gegevens om een trend te berekenen.";
  const wks = Math.max(1, (new Date(pts[pts.length - 1].d) - new Date(pts[0].d)) / 6048e5);
  const rate = (pts[pts.length - 1].v - pts[0].v) / wks, proj = ev.cur + rate * left;
  const ok = ev.lower ? proj <= ev.target : proj >= ev.target;
  const per = v2 => ev.unit === "w" ? fw(Math.round(Math.abs(v2) * 10) / 10) : `${fmt(Math.round(Math.abs(v2) * 10) / 10)}${ev.unit === "min" && ev.type === "pace" ? " min" : unitText(ev.unit, g.name) ? " " + unitText(ev.unit, g.name) : ""}`;
  return ok ? `Op schema: met je tempo (${per(rate)}/week) haal je het.` : `Iets achter: je hebt ongeveer ${per((ev.target - ev.cur) / Math.max(left, 0.1))} per week nodig.`;
}
// Under a body weight goal: enter your weight or waist right there. Both go where Data → Lichaam reads them.
const goalMeasureHtml = () => `<div class="gm"><div class="gm-btns"><button type="button" class="gm-btn" data-gm="w" aria-expanded="false">Gewicht ingeven</button><button type="button" class="gm-btn" data-gm="tw" aria-expanded="false">Taille ingeven</button></div><div class="gm-box" hidden></div></div>`;
function goalMeasureForm(k){
  const w = k === "w", last = w ? latestBw() : latestWaist();
  const unit = w ? U() : waistUnit() === "in" ? "inch" : "cm";
  const hint = last ? fmt(Math.round((w ? toU(last) : toWaist(last)) * 10) / 10) : w ? "78,5" : "85";
  return `<form class="entry-row bw-form" data-gmf="${k}"><label class="field weight"><input type="text" inputmode="decimal" autocomplete="off" placeholder="${esc(hint)}" aria-label="${w ? "Je lichaamsgewicht vandaag" : "Tailleomtrek"}"><span>${unit}</span></label><button class="save" type="submit">Opslaan</button></form>${w ? "" : `<div class="waist-how">${$("waistHowBox").innerHTML}</div>`}`;
}
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("[data-gm]"); if (!b) return;
  const box = b.closest(".gm"), body = box.querySelector(".gm-box"), open = b.getAttribute("aria-expanded") !== "true";
  box.querySelectorAll("[data-gm]").forEach(x => x.setAttribute("aria-expanded", open && x === b));
  body.hidden = !open; body.innerHTML = open ? goalMeasureForm(b.dataset.gm) : "";
});
document.addEventListener("submit", e => {
  const f = e.target.closest && e.target.closest("[data-gmf]"); if (!f) return;
  e.preventDefault();
  const v = parseFloat(f.querySelector("input").value.trim().replace(",", "."));
  if (!(f.dataset.gmf === "w" ? saveBodyWeight(fromU(v)) : saveWaist(waistUnit() === "in" ? v * 2.54 : v))) return;
  renderPlanning(); if (page === "today") renderToday();
});
function goalRow(g){
  const ev = goalEval(g), name = goalLabel(g.name);
  return `<div class="goal${ev.done ? " done" : ""}"><div class="goal-top"><b>${esc(name)}</b><span>${esc(ev.curText)} / ${esc(ev.targetText)}${g.date ? ` · tegen ${esc(shortDate(g.date))}` : ""}</span></div>
    <small class="goal-type">${esc(GOAL_TYPES[ev.type].label)}</small>
    <div class="mb-track"><div class="mb-fill" style="width:${ev.pct}%"></div></div><p class="note">${esc(goalStatus(g, ev))}</p>
    ${ev.type === "body" ? goalMeasureHtml() : ""}
    ${ev.done ? "" : `<details class="how goal-plan"><summary>Plan en tips</summary>${goalPlanHtml(g)}</details>`}</div>`;
}
// ---------- Goal coach: is the goal realistic, how often to train, and the next step ----------
const GOAL_TIPS = {
  max: ["Train de oefening 2× per week: een zware dag (3–5 sets van 3–5 reps) en een lichtere dag (3 sets van 8–10).",
    "Verhoog in kleine stappen. Lukt het niet, herhaal het gewicht en mik op 1 rep meer.",
    "Rust 2–3 minuten tussen zware sets en warm op met 2–3 opbouwsets."],
  e1rm: ["Wissel zware sets (3–6 reps) af met volume (8–10 reps): beide verhogen je 1RM.",
    "Test je echte maximum hooguit om de 6–8 weken; de schatting volgt je vooruitgang ook zo.",
    "Hulpoefeningen voor dezelfde spieren helpen, bv. schuin drukken of dips voor bankdrukken."],
  wr: ["Dubbele progressie: haal eerst alle sets met het doelaantal reps, ga pas dan zwaarder.",
    "Blijf 1–2 reps van falen; techniek gaat voor.",
    "Log elke set: zo ziet de app wanneer je klaar bent voor de volgende stap."],
  reps: ["Train 3× per week met sets tot 1–2 reps voor falen.",
    "Verspreid ook een paar makkelijke sets over de dag (bv. 5× de helft van je maximum).",
    "Vast op hetzelfde aantal? Doe een zwaardere variant met minder reps en kom dan terug."],
  addw: ["Begin met kleine schijven en 3 sets van 3–5 reps.",
    "Houd ook een lichte dag met extra reps zonder gewicht.",
    "Gebruik een dipriem of gewichtsvest en zwaai niet."],
  time: ["Doe 3–4 sets tot net voor je techniek breekt, 3× per week.",
    "Voeg elke week 5–10 seconden toe, of maak het zwaarder (voeten verder, één been).",
    "Adem rustig door en span buik en billen aan."],
  dist: ["Verleng je langste sessie met hooguit 10% per week.",
    "Train 3× per week: één lange rustige sessie en twee kortere.",
    "Neem elke 4e week wat gas terug om te herstellen."],
  dur: ["Voeg per week 5–10 minuten toe aan één sessie.",
    "Train meestal in praattempo (zone 2).",
    "Bouw na 3 weken één rustigere week in."],
  pace: ["Doe 1× per week intervallen, bv. 5× 3 minuten iets sneller dan je doeltempo.",
    "Doe 1× per week 20 minuten op doeltempo en verder rustige duurlopen.",
    "Leg je doelafstand ook geregeld rustig af, zodat de afstand vertrouwd voelt."],
  bodyDown: ["Mik op 0,5–1% van je gewicht per week; sneller kost spiermassa.",
    "Eet 1,6–2,2 g eiwit per kg en blijf zwaar trainen om je spieren te behouden.",
    "Weeg je 's ochtends en kijk naar het gemiddelde van de week."],
  bodyUp: ["Mik op 0,25–0,5% van je gewicht per week met een klein overschot (±300 kcal per dag).",
    "Train progressief zwaarder, zodat het extra gewicht vooral spier wordt.",
    "Eet 1,6–2,2 g eiwit per kg, verspreid over de dag."],
  race: ["Loop de meeste kilometers rustig, in praattempo; alleen de snellere training is echt zwaar.",
    "Verleng je lange duurloop met hooguit 10–15% per week; elke 4e week is rustiger.",
    "Probeer schoenen, kleding en eten onderweg uit tijdens je lange duurlopen, niet pas op de wedstrijd."],
  freq: ["Plan vaste dagen in de Weekplanning en zet ze in je agenda.",
    "Korte trainingen tellen ook: kies Snel als je weinig tijd hebt.",
    "Leg een rustdag na zware beendagen."]
};
const IDEAL_FREQ = { max: 2, e1rm: 2, wr: 2, addw: 2, reps: 3, time: 3, dist: 3, dur: 3, pace: 3, body: 3, freq: 3 };
function exFreq(name){
  const k = keyOf(name);
  return Object.keys(log).filter(d => daysAgo(d) < 28 && ((log[d].ex[k] && log[d].ex[k].sets.length) || (log[d].cardio || []).some(c => c.type === name))).length / 4;
}
function goalPlan(g){
  const ev = goalEval(g), t = ev.type, cur = ev.cur;
  if (t === "race"){
    const R = RACES[g.name], weeksLeft = g.date ? Math.max(0, (new Date(g.date) - new Date(today())) / 6048e5) : null;
    const p = g.date && g.date >= today() ? racePlan(g) : null, w = p && p.cur, long = w && w.sessions.find(s => s.name === "Lange duurloop");
    const verdict = p ? (p.weeks >= R.rec ? "ok" : p.weeks >= R.min ? "tough" : "hard") : null;
    return { ev, weeksLeft, gap: null, need: null, hist: null, verdict, eta: null, next: long ? `Deze week: lange duurloop van ${fmt(long.km)} km.` : "",
      often: p ? `Loop ${p.runs}× per week: één lange duurloop, één snellere training en de rest rustig.` : "", tips: GOAL_TIPS.race.slice(), freqNow: null, ideal: p ? p.runs : 3 };
  }
  const weeksLeft = g.date ? Math.max(0, (new Date(g.date) - new Date(today())) / 6048e5) : null;
  const gap = cur == null ? null : Math.max(0, ev.lower ? cur - ev.target : ev.target - cur);
  const need = gap != null && weeksLeft != null ? gap / Math.max(weeksLeft, 0.5) : null;
  const pts = ev.series.filter(p => daysAgo(p.d) <= 56);
  let hist = null;
  if (pts.length >= 2){ const wks = Math.max(1, (new Date(pts[pts.length - 1].d) - new Date(pts[0].d)) / 6048e5); hist = (pts[pts.length - 1].v - pts[0].v) / wks * (ev.lower ? -1 : 1); }
  // A realistic weekly step for this kind of goal, blended with your own recent pace
  const kg = latestBw() || 75;
  const ref = cur == null ? null : { max: Math.max(stepFor(cur) / 2, cur * .0125), e1rm: cur * .0125, wr: Math.max(stepFor(cur) / 2, cur * .0125), addw: 1.25, reps: 1.5, time: 10,
    dist: cur * .1, dur: Math.max(5, cur * .1), pace: cur * .01, body: ev.lower ? kg * .0075 : kg * .0035, freq: .5 }[t];
  const eff = ref == null ? null : hist != null && hist > 0 ? (hist + ref) / 2 : ref;
  let verdict = null, eta = null;
  if (need != null && eff && gap > 0){
    const fast = hist != null && hist > 0 && need <= hist;   // your own recent pace already does it
    verdict = fast || need <= eff ? "ok" : need <= eff * 1.6 ? "tough" : "hard";
    eta = addDays(today(), Math.ceil(gap / (hist > 0 ? Math.max(hist, eff) : eff) * 7));
  }
  const freqNow = t === "body" || t === "freq" ? null : exFreq(g.name), ideal = IDEAL_FREQ[t];
  const per = need != null ? need : eff;                      // per week
  const perSession = per != null ? per / Math.max(1, ideal) : null;
  // Next step for the coming session
  let next = "";
  const roundStep = (v, base) => { const st = stepFor(base); return Math.ceil(v / st - 1e-9) * st; };
  const onGrid = w => { const st = stepFor(w); return Math.round(w / st) * st; };   // a weight you can load
  if (cur != null && !ev.done){
    if (t === "max"){ const w = Math.min(ev.target, onGrid(cur + roundStep(Math.max(perSession, stepFor(cur) / 2), cur))); next = `Volgende zware set: ${fw(w)} × 3–5.`; }
    if (t === "addw"){ const w = Math.min(ev.target, cur + roundStep(Math.max(perSession, 1), Math.max(cur, 20))); next = `Volgende keer: ${fw(w)} extra × 3–5.`; }
    if (t === "e1rm"){ const goal1 = Math.min(ev.target, cur + Math.max(perSession, stepFor(cur) / 2)), w = onGrid(goal1 / (1 + 5 / 30)); next = `Volgende training: ${fw(w)} × 5 (geschatte 1RM ${fw(Math.round(goal1))}).`; }
    if (t === "wr"){
      const k = keyOf(g.name), sets = Object.values(log).flatMap(d => ((d.ex[k] || { sets: [] }).sets));
      const bestW = Math.max(0, ...sets.map(x => x.w || 0)), atBest = sets.filter(x => x.w === bestW).map(x => x.r || 0), r = atBest.length ? Math.max(...atBest) : 0;
      next = r >= g.v2 ? `Volgende training: ${fw(Math.min(g.v, onGrid(bestW + stepFor(bestW))))} × ${g.v2}.` : `Volgende training: ${fw(bestW)} × ${Math.min(g.v2, r + 1)}, daarna zwaarder.`;
    }
    if (t === "reps") next = `Volgende training: eerste set ${Math.min(ev.target, cur + Math.max(1, Math.ceil(perSession)))} reps.`;
    if (t === "time") next = `Volgende training: ${Math.min(ev.target, cur + Math.max(5, Math.ceil(perSession / 5) * 5))} seconden volhouden.`;
    if (t === "dist"){ const u = distUnit(g.name), d = Math.min(ev.target, cur + Math.min(cur * .1, Math.max(per, cur * .05))); next = `Langste sessie deze week: ${fmt(Math.round(d * (u === "km" ? 10 : .01)) / (u === "km" ? 10 : .01))} ${u}.`; }
    if (t === "dur") next = `Langste sessie deze week: ${Math.round(Math.min(ev.target, cur + Math.max(5, per)))} min.`;
    if (t === "pace"){ const tm = Math.max(ev.target, cur - Math.max(per, cur * .01)); next = `Deze week: ${fmt(g.v)} km in ${paceText(tm)} (${paceText(tm / g.v)}/km).`; }
    if (t === "body"){ const kcal = Math.round(Math.min(1000, per * 7700 / 7) / 50) * 50; next = ev.lower ? `Mik op −${fw(Math.round(per * 10) / 10)} per week: ongeveer ${kcal} kcal per dag minder dan je verbruikt.` : `Mik op +${fw(Math.round(per * 10) / 10)} per week: ongeveer ${kcal} kcal per dag meer dan je verbruikt.`; }
    if (t === "freq") next = `Plan deze week ${Math.ceil(ev.target)} trainingen in.`;
  }
  // How often: frequency and sets
  let often = "";
  if (t === "freq" || t === "body") often = t === "body" ? `Train ${ideal}× per week kracht om je spieren te behouden.` : "";
  else {
    const now = Math.round(freqNow * 10) / 10;
    const sets = { max: "3–5 zware sets", e1rm: "3–5 sets", wr: "3–4 sets", addw: "3 sets", reps: "3–4 sets", time: "3–4 sets" }[t];
    const extra = verdict === "hard" ? ideal + 1 : ideal;
    often = cur == null ? `Ideaal: ${extra}× per week.` : now < extra ? `Ideaal: ${extra}× per week${sets ? ", " + sets : ""}. Nu ${fmt(now)}× per week.` : `Je traint dit ${fmt(now)}× per week: goed zo.${sets ? " Houd " + sets + " per training aan." : ""}`;
  }
  const tips = (t === "body" ? GOAL_TIPS[ev.lower ? "bodyDown" : "bodyUp"] : GOAL_TIPS[t]).slice();
  const exTips = TIPS[g.name]; if (exTips) tips.push(...exTips.slice(0, 2));
  return { ev, weeksLeft, gap, need, hist, verdict, eta, next, often, tips, freqNow, ideal };
}
const planUnit = (g, ev, v) => ev.unit === "w" ? fw(Math.round(v * 10) / 10) : ev.type === "pace" ? `${fmt(Math.round(v * 10) / 10)} min` : `${fmt(Math.round(v * 10) / 10)}${unitText(ev.unit, g.name) ? " " + unitText(ev.unit, g.name) : ""}`;
function goalPlanHtml(g){
  const pl = goalPlan(g), ev = pl.ev;
  if (ev.done) return `<p class="note">Doel gehaald. Zet een nieuw doel om verder te groeien.</p>`;
  const lines = [];
  if (pl.verdict){
    const v = { ok: ["ok", "Haalbaar"], tough: ["tough", "Ambitieus"], hard: ["hard", "Zeer ambitieus"] }[pl.verdict];
    lines.push(`<p class="gp-verdict ${v[0]}"><b>${v[1]}</b></p>`);
  }
  if (pl.need != null && pl.gap > 0) lines.push(`<p class="gp-line">Nodig: ${esc(planUnit(g, ev, pl.need))} per week, nog ${Math.ceil(pl.weeksLeft)} weken.</p>`);
  if (pl.hist != null && ev.type !== "freq") lines.push(`<p class="gp-line">${pl.hist > 0 ? `Jouw tempo de laatste weken: ${esc(planUnit(g, ev, pl.hist))} per week.` : "De laatste weken geen vooruitgang op dit doel."}</p>`);
  if (pl.verdict && pl.verdict !== "ok" && pl.eta) lines.push(`<p class="gp-line">Met een realistisch tempo haal je het rond ${esc(shortDate(pl.eta))}. Verleng je datum, of train vaker zoals hieronder.</p>`);
  if (pl.next) lines.push(`<p class="gp-next"><b>${esc(pl.next)}</b></p>`);
  if (pl.often) lines.push(`<p class="gp-line">${esc(pl.often)}</p>`);
  lines.push(`<ul class="tips"><li class="tips-h">Tips</li>${pl.tips.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`);
  return lines.join("");
}
// One line in the exercise card while training
function goalCoachHtml(name){
  const g = (prefs.goals || []).find(x => x.name === name && !goalEval(x).done); if (!g) return "";
  const pl = goalPlan(g), ev = pl.ev;
  const status = pl.verdict === "ok" ? "op schema" : pl.verdict ? "even doorduwen" : "";
  return `<div class="goal-coach"><span class="gc-h">Doel · ${esc(GOAL_TYPES[ev.type].label)}: ${esc(ev.curText)} → ${esc(ev.targetText)}${status ? ` · <i class="gc-st">${esc(status)}</i>` : ""}</span>${pl.next ? `<b>${esc(pl.next)}</b>` : ""}</div>`;
}
function goalFormSync(){
  const name = $("gEx").value; if (!name) return;
  const types = goalTypesFor(name), sel = $("gType");
  if (sel.dataset.for !== name){
    sel.innerHTML = types.map(t => `<option value="${t}">${esc(GOAL_TYPES[t].label)}</option>`).join("");
    sel.dataset.for = name;
    sel.closest("label").hidden = types.length < 2;   // nothing to choose
    // A race: suggest a Sunday after the recommended number of weeks.
    if (RACES[name]) $("gDate").value = addDays(weekOf(today()), RACES[name].rec * 7 - 1);
  }
  const t = sel.value || types[0], gt = GOAL_TYPES[t];
  $("gKg").closest("label").hidden = t === "race";
  $("gUnit").textContent = t === "freq" ? "× / week" : unitText(gt.unit, name);
  $("gVLab").textContent = t === "pace" ? "Afstand" : "Doel";
  $("gV2Wrap").hidden = !gt.unit2;
  $("gV2Lab").textContent = gt.unit2 === "min" ? "Binnen" : "Reps";
  $("gV2Unit").textContent = gt.unit2 === "min" ? "min" : "reps";
  $("gHint").textContent = gt.hint;
  const ev = goalEval({ name, type: t, v: 1, v2: t === "wr" ? 1 : 30, date: "" });
  const sug = { max: ev.cur ? ev.cur + (isLb() ? 10 : 5) : "", e1rm: ev.cur ? Math.round(ev.cur * 1.1) : "", wr: ev.cur ? ev.cur + 2.5 : "", reps: ev.cur ? ev.cur + 5 : 20,
    addw: ev.cur ? ev.cur + 5 : 10, time: ev.cur ? ev.cur + 30 : 60, dist: ev.cur ? Math.round(ev.cur * 1.25) : 5, dur: ev.cur ? ev.cur + 10 : 30, pace: 5, body: latestBw() || 75, freq: 3 }[t];
  $("gKg").placeholder = sug === "" ? "80" : String(t === "max" || t === "e1rm" || t === "wr" || t === "addw" || t === "body" ? fmt(toU(sug)) : fmt(t === "dist" ? unitShown(distUnit(name), sug) : sug));
  $("gV2").placeholder = t === "pace" ? "30" : "8";
  $("gDate").parentElement.hidden = t === "freq";
}
function renderGoals(){
  renderTrainGoalPick();
  if (!$("gDate").value) $("gDate").value = addDays(today(), 84);
  renderGoalPicker();
  // Two goals for the same exercise (from before): keep the newest one.
  // (Body-weight targets are the exception: you can have several, one per date.)
  const dupKey = g => isBodyGoal(g) ? "__body|" + g.date : g.name;
  if (prefs.goals && new Set(prefs.goals.map(dupKey)).size < prefs.goals.length){
    prefs.goals = prefs.goals.filter((g, i, a) => !a.slice(i + 1).some(h => dupKey(h) === dupKey(g))); savePrefs();
  }
  const goals = prefs.goals || [];
  $("goalList").innerHTML = goals.length ? goals.map((g, i) => goalRow(g).replace('<div class="goal-top">', `<div class="goal-top"><button type="button" class="goal-x" data-gi="${i}" aria-label="Doel verwijderen">×</button>`) + goalPlanNote(g)).join("")
    : `<p class="note">Nog geen doelen. Kies hierboven waar je naartoe werkt.</p>`;
  $("goalList").querySelectorAll("[data-gi]").forEach(b => b.onclick = () => { const sn = takeSnapshot(); prefs.goals = goals.filter((_, i) => i !== +b.dataset.gi); savePrefs(); renderPlanning(); undoToast("Doel verwijderd", sn); });
  renderRacePlan();
}

function renderMilestones(){
  const dates = Object.keys(log).sort();
  const weeks = [...new Set(dates.map(weekOf))].sort();
  let longest = 0, run = 0, prevW = "";
  weeks.forEach(x => { run = prevW && addDays(prevW, 7) === x ? run + 1 : 1; longest = Math.max(longest, run); prevW = x; });
  let heaviest = 0, volume = 0, prs = 0; const best = {};
  dates.forEach(d => Object.entries(log[d].ex).forEach(([k, e]) => e.sets.forEach(st => {
    heaviest = Math.max(heaviest, st.w || 0); volume += (st.w || 0) * (st.r || 0);
    if (st.w > 0){ if (best[k] != null && st.w > best[k]) prs++; best[k] = Math.max(best[k] || 0, st.w); }
  })));
  const list = [];
  [1, 10, 25, 50, 100, 250].forEach(n => list.push({ t: `${n} ${n === 1 ? "training" : "trainingen"}`, ok: dates.length >= n, p: `${Math.min(dates.length, n)}/${n}` }));
  [2, 4, 8, 12, 26].forEach(n => list.push({ t: `${n} weken op rij`, ok: longest >= n, p: `${Math.min(longest, n)}/${n}` }));
  [60, 80, 100, 120, 140].forEach(n => list.push({ t: `Eerste ${fw(n)}`, ok: heaviest >= n, p: `${fw(Math.round(heaviest))}` }));
  [10, 50, 100, 500].forEach(n => list.push({ t: `${fmt(Math.round(toU(n * 1000) / 100) / 10)}k ${U()} getild`, ok: volume >= n * 1000, p: `${fmt(Math.round(toU(volume) / 100) / 10)}k` }));
  [1, 10, 25, 50].forEach(n => list.push({ t: `${n} ${n === 1 ? "record" : "records"}`, ok: prs >= n, p: `${Math.min(prs, n)}/${n}` }));
  const got = list.filter(x => x.ok).length;
  $("badges").innerHTML = `<p class="note"><b>${got}</b> van ${list.length} mijlpalen behaald.</p><div class="badge-grid">` + list.map(x => `
    <div class="mbadge${x.ok ? " ok" : ""}" title="${esc(x.t)}">
      <svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="17" r="12"/><path d="M13 27l-3 10 10-4 10 4-3-10"/>${x.ok ? `<path class="tick" d="M14.5 17l4 4 7-8"/>` : ""}</svg>
      <b>${esc(x.t)}</b><small>${x.ok ? "behaald" : esc(x.p)}</small></div>`).join("") + `</div>`;
}

// One bar per period in `keys`; `now` is the running period, `name` the label under a bar
function periodBars(boxId, keys, values, labelFn, now, name, title = name){
  const vals = keys.map(k => values[k] || 0), max = Math.max(1, ...vals);
  $(boxId).innerHTML = keys.map((k, i) => `<div class="wk${k === now ? " now" : ""}" title="${esc(title(k))}: ${esc(labelFn(vals[i]))}"><b>${esc(labelFn(vals[i], true))}</b>
    <div class="wk-bar${vals[i] ? "" : " zero"}" style="height:${vals[i] ? Math.max(4, Math.round(vals[i] / max * 80)) : 2}%"></div>
    <small>${k === now ? "nu" : esc(name(k))}</small></div>`).join("");
}
function weekBars(boxId, values, labelFn){
  const thisWeek = weekOf(today()), wk = [];
  for (let i = 7; i >= 0; i--) wk.push(addDays(thisWeek, -7 * i));
  periodBars(boxId, wk, values, labelFn, thisWeek, shortDate, w => "Week van " + shortDate(w));
}
// Trainings per week, month or year under the report, ending at the period you are looking at
function reportBars(){
  const per = repPeriod, keys = [], count = {};
  if (per === "w") for (let i = 7; i >= 0; i--) keys.push(addDays(repWeek, -7 * i));
  else if (per === "m") for (let i = 0, m = repMonth; i < 8; i++, m = prevMonth(m)) keys.unshift(m);
  else for (let i = 4; i >= 0; i--) keys.push(String(repYear - i));
  const keyOfDay = per === "w" ? weekOf : per === "m" ? monthOf : d => d.slice(0, 4);
  Object.keys(log).forEach(d => { const k = keyOfDay(d); count[k] = (count[k] || 0) + 1; });
  const name = per === "w" ? shortDate : per === "m" ? m => new Date(m + "-15T12:00").toLocaleDateString(LOC(), { month: "short" }) : y => y;
  periodBars("volWeeks", keys, count, (v, short) => short ? String(v) : v + (v === 1 ? " training" : " trainingen"), keyOfDay(today()), name,
    per === "w" ? w => "Week van " + shortDate(w) : name);
  $("volNote").textContent = { w: "Aantal trainingen per week, 8 weken.", m: "Aantal trainingen per maand, 8 maanden.", y: "Aantal trainingen per jaar, 5 jaar." }[per];
}
// The view picked above the overview (trainings, cardio, all volume or one muscle group) drives everything below it.
function renderVolume(){
  const sel = $("volGroup");
  if (!sel.options.length){
    const opt = (v, t) => `<option value="${esc(v)}">${esc(t)}</option>`;
    sel.innerHTML = `<optgroup label="Algemeen">${opt("w", "Weekrapport")}${opt("m", "Maandrapport")}${opt("y", "Jaarrapport")}${opt("Cardio", "Cardio")}${opt("Alles", "Alles")}</optgroup>`
      + `<optgroup label="Trainingen">${RECOVERY_SHOWN.map(x => opt(x, x)).join("")}</optgroup>`;
  }
  const g = sel.value || "w", dates = Object.keys(log);
  const cardio = g === "Cardio", reports = g === "w" || g === "m" || g === "y";
  $("cardioSum").hidden = $("cardioTypes").hidden = $("runForm").hidden = !cardio;
  $("repBox").hidden = !reports;
  $("tiles").hidden = reports;
  if (reports){ repPeriod = g; renderReport(); return; }
  // Per day what this view counts; only days that count appear
  const day = {};
  dates.forEach(d => {
    let v = 0;
    if (cardio) v = (log[d].cardio || []).reduce((a, c) => a + (c.min || 0), 0);
    else Object.values(log[d].ex).forEach(e => {
      let f = 1;
      if (g !== "Alles"){
        const m = MUSCLES[e.name]; if (!m) return;
        f = m[0].map(muscleGroup).includes(g) ? 1 : m[1].map(muscleGroup).includes(g) ? 0.5 : 0;
      }
      v += e.sets.reduce((a, st) => a + (st.w || 0) * (st.r || 0), 0) * f;
    });
    if (v > 0) day[d] = v;
  });
  const sum = n => Object.entries(day).reduce((a, [d, v]) => daysAgo(d) < n ? a + v : a, 0);
  const amount = v => cardio ? Math.round(v) + " min" : fw(Math.round(v));
  const last = Object.keys(day).sort().pop();
  const lastText = !last ? "–" : cardio ? [...new Set((log[last].cardio || []).map(c => c.type))].join(" + ") : amount(day[last]);
  const tile = (title, value, sub, small) => `<div class="tile"><small>${title}</small><strong${small ? ' class="small"' : ""}>${esc(value)}</strong><em>${esc(sub)}</em></div>`;
  $("tiles").innerHTML = tile("Laatste 7 dagen", amount(sum(7)), cardio ? "cardio" : "volume", true) + tile("Laatste 30 dagen", amount(sum(30)), cardio ? "cardio" : "volume", true)
    + tile(cardio ? "Laatste cardio" : "Laatste training", lastText, last ? relDate(last) : "Nog niets gelogd", true);
  const per = {};
  Object.entries(day).forEach(([d, v]) => { per[weekOf(d)] = (per[weekOf(d)] || 0) + v; });
  if (cardio){
    weekBars("volWeeks", per, (v, short) => short ? String(Math.round(v)) : Math.round(v) + " min");
    $("volNote").textContent = "Cardio-minuten per week, laatste 8 weken.";
    renderCardioStats();
  } else {
    weekBars("volWeeks", per, (v, short) => short ? (v ? (toU(v) >= 1000 ? fmt(Math.round(toU(v) / 100) / 10) + "k" : String(Math.round(toU(v)))) : "0") : fw(Math.round(v)));
    $("volNote").textContent = "Volume = gewicht × reps van al je sets. Stijgt het over de weken, dan verzet je meer werk.";
  }
}
function renderCardioStats(){
  let monthMin = 0, monthKm = 0, total = 0;
  Object.keys(log).forEach(d => (log[d].cardio || []).forEach(c => {
    total += c.min;
    if (monthOf(d) === monthOf(today())){ monthMin += c.min; monthKm += c.km || 0; }
  }));
  const perType = {};
  Object.keys(log).forEach(d => (log[d].cardio || []).forEach(c => { const o = perType[c.type] = perType[c.type] || { min: 0, n: 0, best: null }; o.min += c.min || 0; o.n++;
    const v = c.km ? c.min / c.km : c.m ? c.min / (c.m / 500) : null;
    if (v && (!o.best || v < o.best.v)) o.best = { v, lab: c.km ? paceText(v) + "/km" : paceText(v) + "/500 m" }; }));
  $("cardioTypes").innerHTML = Object.entries(perType).sort((a, b) => b[1].min - a[1].min).map(([t, o]) =>
    `<div class="rec-row"><span class="rec-name">${esc(t)}</span><span class="rec-vals"><b>${Math.round(o.min)} min</b> in ${o.n} ${o.n === 1 ? "keer" : "keer"}${o.best ? ` · snelste tempo <b>${esc(o.best.lab)}</b>` : ""}</span></div>`).join("");
  $("runForm").innerHTML = runFormHtml();
  $("cardioSum").textContent = total ? `Deze maand: ${Math.round(monthMin)} minuten${monthKm ? ", " + fmt(Math.round(monthKm * 10) / 10) + " km" : ""}. Richtlijn: 150 minuten matige beweging per week.` : "Nog geen cardio gelogd. Kies in Training het schema Cardio.";
}

