// ---------- Deload: a lighter week every 6–8 weeks or when progress stalls ----------
// Noon in UTC: no time zone to look up (these run hundreds of times per screen).
const weekOf = date => { const d = new Date(date + "T12:00Z"); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0, 10); };
const addDays = (date, n) => { const d = new Date(date + "T12:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const deloadActive = () => !!prefs.deloadStart && prefs.deloadStart <= today() && today() < addDays(prefs.deloadStart, 7);
function deloadReason(){
  if (deloadActive() || (prefs.deloadSnooze && prefs.deloadSnooze > today())) return "";
  const since = prefs.deloadStart ? addDays(prefs.deloadStart, 7) : "";
  const weeks = new Set(Object.keys(log).filter(d => d >= since).map(weekOf));
  if (weeks.size >= 6) return `Je traint al ${weeks.size} weken zonder lichtere week.`;
  let stalled = 0;
  const byKey = {};
  Object.keys(log).filter(d => d >= since).sort().forEach(d => Object.entries(log[d].ex).forEach(([k, e]) => {
    if (e.sets.some(x => x.w > 0)) (byKey[k] = byKey[k] || []).push(Math.max(...e.sets.map(e1rm)));
  }));
  Object.values(byKey).forEach(v => { if (v.length >= 3 && v[v.length - 1] <= v[v.length - 3]) stalled++; });
  if (stalled >= 3) return `${stalled} oefeningen gaan al 3 trainingen niet vooruit.`;
  return "";
}
const plannedOf = sets => { const n = parseInt(sets, 10) || 3; return deloadActive() || lightWeek() ? Math.max(2, n - 1) : n; };
function renderDeload(){
  const bar = $("deloadBar"), reason = deloadReason();
  if (deloadActive()){
    bar.hidden = false; bar.className = "deload on";
    $("deloadText").innerHTML = `<b>Deloadweek</b> tot ${esc(shortDate(addDays(prefs.deloadStart, 6)))}: ±60% gewicht en 1 set minder per oefening. Daarna bouw je weer op.`;
    $("deloadGo").textContent = "Stoppen"; $("deloadLater").hidden = true;
    $("deloadGo").onclick = () => { prefs.deloadStart = addDays(today(), -7); savePrefs(); render(); toast("Deloadweek gestopt"); };
  } else if (reason){
    bar.hidden = false; bar.className = "deload";
    $("deloadText").innerHTML = `<b>Tijd voor een deloadweek?</b> ${esc(reason)} Een week lichter trainen helpt je herstellen en daarna sterker verder te gaan.`;
    $("deloadGo").textContent = "Start deloadweek"; $("deloadLater").hidden = false;
    $("deloadGo").onclick = () => { prefs.deloadStart = today(); savePrefs(); render(); toast("Deloadweek gestart: 7 dagen lichter"); };
    $("deloadLater").onclick = () => { prefs.deloadSnooze = addDays(today(), 7); savePrefs(); render(); };
  } else bar.hidden = true;
}

const e1rm = s => s.w * (1 + (s.r || 0) / 30);   // Epley estimate, to compare sessions with different reps

// During a deload week every suggestion is about 60% of the weight (or 70% of the reps/seconds).
function suggest(k, sets, reps, mode, main){
  if (repeatOn()){
    const prev = prevSessionSets(k), n = workSets(sessionSets(k)).length;
    if (prev.length){
      const pj = prev[Math.min(n, prev.length - 1)];
      return { w: mode ? null : pj.w, r: pj.r || repRange(reps)[0], why: `Herhaling van vorige keer: set ${Math.min(n, prev.length - 1) + 1} was ${setText(pj)}.` };
    }
  }
  const o = suggestBase(k, sets, reps, mode);
  const pw = programWeek();
  if (pw && !deloadActive() && !sessionSets(k).length && (pw.factor || pw.reps) && (!pw.mainOnly || main)){
    if (!mode && o.w > 0 && pw.factor) o.w = Math.max(0, Math.round(o.w * pw.factor / stepFor(o.w)) * stepFor(o.w));
    if (mode && o.r && pw.light) o.r = Math.max(1, Math.round(o.r * 0.7));
    if (!mode && pw.reps) o.r = repRange(pw.reps)[1];
    o.why = `Programma week ${pw.week} (${pw.name}). ` + o.why;
    if (pw.light) o.up = false;
  }
  if (!deloadActive() || sessionSets(k).length) return o;
  if (!mode && o.w > 0) o.w = Math.max(0, Math.round(o.w * 0.6 / stepFor(o.w)) * stepFor(o.w));
  if (mode && o.r) o.r = Math.max(1, Math.round(o.r * 0.7));
  return Object.assign(o, { up: false, why: "Deloadweek: lichter en 1 set minder, zodat je lichaam herstelt. Gewoon netjes uitvoeren.", note: "" });
}
function suggestBase(k, sets, reps, mode){
  const [lo, hi] = repRange(reps), planned = plannedOf(sets);
  const todaySets = workSets(sessionSets(k));
  if (todaySets.length){
    const p = todaySets[todaySets.length - 1];
    // Last planned set (of 3 or more), the exercise is well known (3+ sessions) and every set today reached the top
    // of the range: a heavier top set with fewer reps.
    const pastN = Object.keys(log).filter(d => d < today() && log[d].ex[k] && log[d].ex[k].sets.length).length;
    if (!mode && !deloadActive() && planned >= 3 && todaySets.length === planned - 1 && p.w > 0 && pastN >= 3 && todaySets.every(x => x.w === p.w && (x.r || 0) >= hi)){
      const w2 = p.w + stepFor(p.w), r2 = Math.max(3, Math.min(p.r, hi) - 2);
      return { w: w2, r: r2, up: true, why: `Laatste set: ${fw(stepFor(p.w))} zwaarder en ${r2} reps in plaats van ${p.r}. Zo prikkel je je spieren met een zwaardere set, na je gewone sets. Lukt het niet, ga dan terug naar ${fw(p.w)}.` };
    }
    return { w: p.w, r: p.r || lo, why: "Zelfde als je vorige set." };
  }
  // Past sessions, oldest first; a workout you already finished earlier today counts as the latest one.
  const hist = Object.keys(log).filter(d => d < today() && log[d].ex[k] && log[d].ex[k].sets.length).sort();
  const sessions = hist.map(d => workSets(log[d].ex[k].sets)).filter(x => x.length);
  const earlierToday = ((log[today()] || { ex: {} }).ex[k] || { sets: [] }).sets.filter(x => endedAt && x.t <= endedAt && !x.warm && !x.drop);
  if (earlierToday.length) sessions.push(earlierToday);
  if (mode){
    // No weight: progress by adding reps (or 5 seconds), and a harder variation once you are past the range.
    const unit = mode === "time" ? "sec" : "reps", step = mode === "time" ? 5 : 1;
    if (!sessions.length) return { w: null, r: lo, why: mode === "time" ? `Eerste keer: hou ${lo} sec vol met je lichaam in een rechte lijn.` : `Eerste keer: doe ${lo} nette reps, of zoveel als je goed kan.` };
    const rs = sessions[sessions.length - 1].map(s => s.r || 0), minR = Math.min(...rs);
    if (rs.length >= planned && minR >= hi)
      return { w: null, r: minR + step, up: true, why: `Vorige keer ${rs.length}×${minR} ${unit}: boven je doel. Doe ${step} meer, of maak het moeilijker (langzamer, voeten verhoogd of verder uitrollen).` };
    return { w: null, r: Math.max(lo, minR + step), why: `Vorige keer ${rs.join("-")} ${unit}. Probeer ${step} ${unit} meer per set.` };
  }
  if (!sessions.length){
    const rec = records[k];
    if (rec) return { w: rec.last, r: lo, why: "Begin op je vorige gewicht en mik op " + lo + " reps. Vul je reps in voor betere voorstellen." };
    const start0 = startKg()[k], youth = scheme().youth, start = start0 != null && youth ? Math.round(start0 * .5 / 2.5) * 2.5 : start0;
    if (start != null && youth) return { w: start, r: lo, why: `Licht starten: focus op een nette techniek. Haal je ${lo} reps met nog 3 over, ga dan pas iets zwaarder.` };
    if (start != null) return { w: start, r: lo, why: `Startgewicht${start === 0 ? " (alleen lichaamsgewicht)" : ""}. Haal je ${lo} nette reps met nog 2 over, blijf dan op dit gewicht en bouw je reps op. Te zwaar? Ga lichter.` };
    return { w: null, r: lo, why: "Eerste keer: kies een gewicht waarmee je " + lo + " nette reps haalt en nog 1–2 reps over hebt." };
  }
  // The working weight: the weight of most sets (a single heavier top set does not count), the heavier one on a tie.
  const workW = ss => { const n = {}; ss.forEach(x => { n[x.w] = (n[x.w] || 0) + 1; }); return Math.max(...ss.map(x => x.w).filter(w => n[w] === Math.max(...Object.values(n)))); };
  // All planned sets on weight w reached the top of the range.
  const allTop = (ss, w) => { const a = (ss || []).filter(x => x.w === w), r = a.map(x => x.r || 0); return a.length >= planned && Math.min(...r) >= hi; };
  const last = sessions[sessions.length - 1];
  const W = workW(last), atW = last.filter(s => s.w === W), repsAtW = atW.map(s => s.r).filter(Boolean);
  const step = stepFor(W);
  let out;
  if (!repsAtW.length) out = { w: W, r: lo, why: `Vorige keer ${fw(W)}. Vul ook je reps in, dan kan de app zien wanneer je zwaarder mag.` };
  else {
    const minR = Math.min(...repsAtW), done = repsAtW.join("-");
    if (allTop(last, W) && allTop(sessions[sessions.length - 2], W))
      out = { w: W + step, r: lo, up: true, why: `Twee keer na elkaar alle sets gehaald op ${fw(W)}, dus ${fw(step)} zwaarder.` };
    else if (allTop(last, W))
      out = { w: W, r: hi, why: `Vorige keer ${atW.length}×${minR} op ${fw(W)}: alle sets gehaald. Lukt dat nog een keer, dan ga je ${fw(step)} zwaarder.` };
    else if (minR < lo - 1)
      out = { w: Math.max(0, W - step), r: lo, why: `Vorige keer zwaar (${done} reps op ${fw(W)}). Iets lichter en ${lo} nette reps.` };
    else
      out = { w: W, r: Math.min(Math.max(minR + 1, lo), hi), why: `Vorige keer ${done} reps op ${fw(W)}. Zelfde gewicht, probeer 1 rep meer. Haal je twee keer ${planned}×${hi}, dan ga je zwaarder.` };
  }
  // Trend over the weeks: best estimated 1RM per session.
  const pts = hist.map(d => ({ d, v: Math.max(...log[d].ex[k].sets.map(e1rm)) }));
  if (pts.length >= 3){
    const lastThree = pts.slice(-3);
    if (lastThree[2].v <= lastThree[0].v)
      out.note = "Al 3 trainingen geen vooruitgang. Slaap en eten checken, of één training 10% lichter met meer reps en dan weer opbouwen.";
    else {
      const weeks = (new Date(pts[pts.length - 1].d) - new Date(pts[0].d)) / 6048e5;
      const rate = weeks >= 1 ? (pts[pts.length - 1].v - pts[0].v) / weeks : 0;
      if (rate > 0.05) out.note = `Je kracht stijgt met ongeveer ${fw(Math.round(rate * 10) / 10)} per week. Ga zo door.`;
    }
  }
  return out;
}


