// ---------- Lichaam: one chart for your weight and the Garmin numbers, per week, month or year ----------
// [key, name, unit, kind]: "bars" draws bars (a year shows the average day of each week), "sum" bars with weekly totals.
const PHYS = [
  ["w", "Gewicht"], ["tw", "Tailleomtrek", "cm"], ["bf", "Lichaamsvet", "%"], ["mm", "Spier en bot"], ["bm", "Botmassa"], ["wat", "Lichaamswater", "%"], ["hr", "Hartslag", "bpm"], ["rs", "Herstelscore", "%"], ["st", "Stress"], ["bb", "Body Battery"], ["sl", "Slaapscore"], ["sd", "Slaapduur", "u"], ["shr", "Hartslag in slaap", "bpm"], ["rsp", "Ademhaling", "/min"],
  ["rdy", "Trainingsgereedheid"], ["bps", "Bloeddruk", "mmHg"],
  ["stp", "Stappen", "", "bars"], ["hrv", "HRV-status", "ms"], ["im", "Minuten intensieve training", "min", "sum"],
  ["fl", "Verdiepingen", "", "bars"], ["vo2", "VO2 max"], ["fa", "Fitnessleeftijd", "jaar"], ["spo2", "Pulse Ox", "%"], ["acc", "Acclimatisatie", "%"]
];
const PHYS_BY = Object.fromEntries(PHYS.map(p => [p[0], p]));
// Merged into one: bone mass shows under "Spier en bot" (skeletal muscle), stress and Body Battery are part of the "Herstelscore".
const PHYS_PART = new Set(["bm", "st", "bb"]);
const PHYS_SHOWN = PHYS.filter(p => !PHYS_PART.has(p[0]));
const MASS = new Set(["w", "mm", "bm"]);   // in kg or lb
// Least squares line through the days between from and to: slope per day, the value on any date, and a word for it.
function linFit(daily, from, to){
  const ds = Object.keys(daily).filter(d => d >= from && d <= to);
  if (ds.length < 3) return null;
  const day = d => new Date(d + "T12:00") / 864e5, t = ds.map(day), v = ds.map(d => daily[d]);
  const mean = x => x.reduce((s, y) => s + y, 0) / x.length, mt = mean(t), mv = mean(v);
  const sxx = t.reduce((s, y) => s + (y - mt) ** 2, 0); if (!sxx) return null;
  const slope = t.reduce((s, y, i) => s + (y - mt) * (v[i] - mv), 0) / sxx, sd = Math.sqrt(mean(v.map(y => (y - mv) ** 2)));
  return { slope, at: d => mv + slope * (day(d) - mt), word: Math.abs(slope * (Math.max(...t) - Math.min(...t))) < sd * .5 ? "stabiel" : slope > 0 ? "stijgend" : "dalend" };
}
// n days ahead (a week by default), from the line through the last 30 days.
function forecast(k, daily, n = 7){
  const f = linFit(daily, addDays(today(), -30), today()); if (!f) return null;
  const pct = PHYS_BY[k][2] === "%", lim = v => Math.max(0, pct ? Math.min(100, v) : v);
  return { f, n, from: today(), to: addDays(today(), n), v0: lim(f.at(today())), v1: lim(f.at(addDays(today(), n))) };
}
// How far the chart looks ahead: a week view 3 days (so the days you had fill most of it), a month 2 weeks, a year a week.
const BC_AHEAD = { w: 3, m: 6, q: 12, y: 7 };
const fcLabel = n => n === 3 ? "Verwachting komende 3 dagen" : n === 6 ? "Verwachting komende 6 dagen" : n === 12 ? "Verwachting komende 12 dagen" : "Verwachting volgende week";
// Pearson's r between two lists of numbers: −1 to 1, null when there is too little to say anything.
function corr(xs, ys){
  const n = xs.length; if (n < 5) return null;
  const mx = xs.reduce((s, v) => s + v, 0) / n, my = ys.reduce((s, v) => s + v, 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++){ const a = xs[i] - mx, b = ys[i] - my; sxy += a * b; sxx += a * a; syy += b * b; }
  return sxx && syy ? sxy / Math.sqrt(sxx * syy) : null;
}
// Least squares line y = c[0] + c[1]x with R²; null with fewer than 4 points or all on one x.
function lineFit(xs, ys){
  const n = xs.length; if (n < 4) return null;
  const mx = xs.reduce((s, v) => s + v, 0) / n, my = ys.reduce((s, v) => s + v, 0) / n;
  let sxy = 0, sxx = 0;
  for (let i = 0; i < n; i++){ sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) ** 2; }
  if (!sxx) return null;
  const c = [my - sxy / sxx * mx, sxy / sxx];
  const tot = ys.reduce((s, v) => s + (v - my) ** 2, 0), res = ys.reduce((s, v, i) => s + (v - c[0] - c[1] * xs[i]) ** 2, 0);
  return { c, r2: tot ? Math.max(0, 1 - res / tot) : 0 };
}
// A number with about 3 significant digits (or a fixed number of decimals), with the decimal sign of the language.
const coefFmt = (v, dec) => { const d = dec != null ? dec : !v ? 0 : Math.min(6, Math.max(0, 2 - Math.floor(Math.log10(Math.abs(v))))); return String(Number(v.toFixed(d))).replace(".", DEC()); };
const lineText = c => `y = ${coefFmt(c[0])} ${c[1] < 0 ? "−" : "+"} ${coefFmt(Math.abs(c[1]))}x`;
const STRESS4 = ["", "Laag", "Gemiddeld", "Hoog", "Zeer hoog"];   // the built-in stress field of intervals.icu: your own feeling, 1–4
const dayIso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const activeMinutes = d => Math.round(sessionMinutes(d) + (log[d].cardio || []).reduce((a, c) => a + (c.min || 0), 0));
// Fitness age: the age at which your VO2 max is average (population norms, men −0.4 and women −0.3 per year).
function fitAge(vo2){
  const sex = sexOf(), m = (64 - vo2) / .4, f = (50.5 - vo2) / .3, a = sex === "vrouw" ? f : sex === "anders" ? (m + f) / 2 : m;
  return Math.round(Math.min(90, Math.max(20, a)));
}
// Values per date. Intensity minutes and fitness age are estimated (from your trainings, from VO2 max) when Garmin has none.
// Recovery score 0–100 of one day: sleep (counts double), Body Battery and stress (low stress = good) together.
// 8 hours of sleep is 100, 3 hours about 20. Stress is Garmin's 0–100, or the 1–4 feeling of intervals.icu.
function recScore(o){
  const parts = [];
  const sleep = o.ss != null ? Math.min(100, Math.max(0, 20 + (o.ss / 3600 - 3) * 16)) : o.sl;
  if (sleep != null){ parts.push(sleep, sleep); }
  if (o.bb != null) parts.push(Math.min(100, Math.max(0, o.bb)));
  const s = o.st != null ? o.st : o.sq;
  if (s != null) parts.push(s <= 4 ? 100 - (Math.max(1, s) - 1) / 3 * 100 : Math.min(100, Math.max(0, 100 - s)));
  return parts.length ? Math.round(parts.reduce((a, b) => a + b, 0) / parts.length) : null;
}
function physDaily(k){
  const out = {}, W = prefs.well || {};
  if (k === "rs"){ Object.entries(W).forEach(([d, o]) => { const v = recScore(o); if (v != null) out[d] = v; }); return out; }
  if (k === "w"){ Object.entries(prefs.body || {}).forEach(([d, kg]) => { out[d] = toU(kg); }); return out; }
  if (k === "tw"){ Object.entries(waistLog()).forEach(([d, cm]) => { out[d] = toWaist(cm); }); return out; }
  if (k === "sd"){ Object.entries(W).forEach(([d, o]) => { if (o.ss > 0) out[d] = Math.round(o.ss / 360) / 10; }); return out; }
  Object.entries(W).forEach(([d, o]) => { if (o[k] != null) out[d] = MASS.has(k) ? toU(o[k]) : o[k]; });
  if (Object.keys(out).length) return out;
  if (k === "st") Object.entries(W).forEach(([d, o]) => { if (o.sq != null) out[d] = o.sq; });
  if (k === "im") Object.keys(log).forEach(d => { const m = activeMinutes(d); if (m) out[d] = m; });
  if (k === "fa") Object.entries(physDaily("vo2")).forEach(([d, v]) => { out[d] = fitAge(v); });
  return out;
}
const physGuess = k => (k === "im" || k === "fa") && !Object.values(prefs.well || {}).some(o => o[k] != null);
const stress4 = () => !Object.values(prefs.well || {}).some(o => o.st != null);
function physFmt(k, v, bare){
  if (v == null || !isFinite(v)) return "—";
  if (MASS.has(k)) return fmt(Math.round(v * 10) / 10) + (bare ? "" : " " + U());
  if (k === "tw") return fmt(Math.round(v * 10) / 10) + (bare ? "" : waistUnit() === "in" ? " inch" : " cm");
  if (k === "st" && stress4() && !bare) return STRESS4[Math.round(v)] || fmt(Math.round(v * 10) / 10);
  const r = ["vo2", "hrv", "spo2", "bf", "wat", "st", "sd", "rsp"].includes(k) ? Math.round(v * 10) / 10 : Math.round(v), u = PHYS_BY[k][2];
  return (Math.abs(r) >= 10000 ? r.toLocaleString(LOC()) : fmt(r)) + (u && !bare ? " " + u : "");
}

let bc = { p: "w", ref: "" };   // period: w, m, q (3 months) or y; ref: a date inside it (empty = today)
function bcRange(p = bc.p, ref = bc.ref){
  // the week and month you open end today (the last 7 and 31 days), so the chart is full and the forecast fits;
  // the arrows give Monday–Sunday and calendar months
  if (p === "w" && !ref) return [addDays(today(), -6), today()];
  if (p === "m" && !ref) return [addDays(today(), -30), today()];
  if (p === "q" && !ref) return [addDays(today(), -90), today()];
  ref = ref || today();
  const d = new Date(ref + "T12:00");
  if (p === "w"){ const a = weekOf(ref); return [a, addDays(a, 6)]; }
  if (p === "q") return [dayIso(new Date(d.getFullYear(), d.getMonth() - 2, 1, 12)), dayIso(new Date(d.getFullYear(), d.getMonth() + 1, 0, 12))];
  if (p === "m") return [dayIso(new Date(d.getFullYear(), d.getMonth(), 1, 12)), dayIso(new Date(d.getFullYear(), d.getMonth() + 1, 0, 12))];
  return [d.getFullYear() + "-01-01", d.getFullYear() + "-12-31"];
}
function bcShift(n){
  const d = new Date((bc.ref || today()) + "T12:00");
  if (bc.p === "w") d.setDate(d.getDate() + 7 * n);
  else if (bc.p === "m" || bc.p === "q"){ d.setDate(1); d.setMonth(d.getMonth() + n * (bc.p === "q" ? 3 : 1)); }
  else d.setFullYear(d.getFullYear() + n);
  // back at the period of today: the window that ends today again
  bc.ref = dayIso(d) > today() || bcRange(bc.p, dayIso(d))[1] >= today() ? "" : dayIso(d);
}
const bcMetric = () => PHYS_BY[prefs.bodyMetric] && !PHYS_PART.has(prefs.bodyMetric) ? prefs.bodyMetric : "w";
// Points of one period: days, or in a year one point per week (average, or the total for intensity minutes).
function bcPoints(k, a, b, daily = physDaily(k)){
  const ds = Object.keys(daily).filter(d => d >= a && d <= b).sort();
  if (bc.p !== "y") return ds.map(d => ({ date: d, v: daily[d] }));
  const per = {};
  ds.forEach(d => (per[weekOf(d)] = per[weekOf(d)] || []).push(daily[d]));
  return Object.keys(per).sort().map(w => ({ date: w, v: PHYS_BY[k][3] === "sum" ? per[w].reduce((x, y) => x + y, 0) : per[w].reduce((x, y) => x + y, 0) / per[w].length, wk: true }));
}
function renderBodyChart(){
  const k = bcMetric(), [a, b] = bcRange(), daily = physDaily(k), pts = bcPoints(k, a, b, daily), all = Object.keys(daily).sort();
  const sel = $("bcMetric");
  if (sel.options.length !== PHYS_SHOWN.length) sel.innerHTML = PHYS_SHOWN.map(p => `<option value="${p[0]}">${esc(p[1])}</option>`).join("");
  sel.value = k;
  $("bcPeriod").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x.dataset.v === bc.p));
  const d0 = new Date(a + "T12:00"), sameYear = d0.getFullYear() === new Date().getFullYear();
  $("bcTitle").textContent = bc.p === "y" ? String(d0.getFullYear())
    : bc.p === "m" && bc.ref ? d0.toLocaleDateString(LOC(), { month: "long", year: "numeric" })
    : `${shortDate(a)} – ${shortDate(b)}${sameYear ? "" : " " + new Date(b + "T12:00").getFullYear()}`;
  $("bcPrev").disabled = !all.length || all[0] >= a;
  $("bcNext").disabled = b >= today();
  $("bcToday").disabled = !bc.ref;
  const tg = k === "w" ? bodyGoal() : null, fc = a <= today() && today() <= b ? forecast(k, daily, BC_AHEAD[bc.p]) : null;
  const drawn = drawBody($("bwChart"), pts, { k, a, b, daily, fc, targets: tg ? bodyGoals().filter(t => t === tg || !bodyGoalDone(t)).map(t => Math.round(toU(t.v) * 10) / 10) : [] });
  $("bcLegend").innerHTML = (drawn.ma ? `<span><i class="lg-ma"></i>${esc("Gemiddelde van 7 dagen")}</span>` : "")
    + (drawn.fc ? `<span><i class="lg-fc"></i>${esc(fcLabel(drawn.fc))}</span>` : "");
  $("bcLegend").hidden = !drawn.ma && !drawn.fc;
  const name = PHYS_BY[k][1];
  $("bcNote").textContent = !all.length ? (k === "w" ? "Nog geen gewicht. Vul het in bij Gewicht ingeven, of koppel Garmin via intervals.icu." : k === "tw" ? "Nog geen tailleomtrek. Vul ze in bij Taille ingeven." : `Nog geen gegevens voor ${name}. Die komen van je Garmin via intervals.icu.`)
    : physGuess(k) ? (k === "im" ? "Geschat uit je trainingen: minuten kracht en cardio per dag." : "Geschat uit je VO2 max en je geslacht.")
    : bc.p === "y" ? (PHYS_BY[k][3] === "sum" ? "Totaal per week." : PHYS_BY[k][3] ? "Gemiddeld per dag, per week." : "Gemiddelde per week.") : "";
  $("bcNote").hidden = !$("bcNote").textContent;
  renderBodyStats(k, a, b, daily);
}
function drawBody(box, pts, o){
  const W = Math.max(280, box.clientWidth || 600), H = 230, m = { l: 44, r: 12, t: 16, b: 28 }, iw = W - m.l - m.r, ih = H - m.t - m.b;
  const P = PHYS_BY[o.k], bars = !!P[3], year = bc.p === "y", td = today();
  // the current period also shows the week ahead, so the forecast fits
  const end = o.fc && o.fc.to > o.b ? o.fc.to : o.b;
  const ix = s => Math.round((new Date(s + "T12:00") - new Date(o.a + "T12:00")) / 864e5), days = ix(end) + 1;
  // every day (in a year: every week) gets a slot; points sit in its middle
  const x = p => m.l + Math.min(days - .5, Math.max(.5, ix(p.date) + (p.wk ? 3.5 : .5))) / days * iw;
  // 7-day moving average in a week or month, so the day-to-day noise drops out
  const ma = [];
  if (!year && !bars && pts.length >= 3) for (let d = o.a; d <= o.b && d <= td; d = addDays(d, 1)){
    const v = []; for (let i = 0; i < 7; i++){ const w = o.daily[addDays(d, -i)]; if (w != null) v.push(w); }
    if (v.length >= 2) ma.push({ date: d, v: v.reduce((s, y) => s + y, 0) / v.length });
  }
  let g = "";
  const xl = [];
  if (bc.p === "w"){ const wide = days <= (W < 480 ? 8 : 11); for (let i = 0; i < days; i++){ const d = addDays(o.a, i); if (wide || i % 2 === 0) xl.push([d, new Date(d + "T12:00").toLocaleDateString(LOC(), days <= 8 ? { weekday: "short", day: "numeric" } : { day: "numeric", month: "numeric" })]); } }
  else if ((bc.p === "m" || bc.p === "q") && days > 31){ let n = 0; for (let i = 0; i < days; i++){ const d = addDays(o.a, i); if (new Date(d + "T12:00").getDay() === 1 && (W >= 480 || n++ % 2 === 0)) xl.push([d, shortDate(d)]); } }
  else if (bc.p === "m") [1, 8, 15, 22, 29].forEach(n => { const d = o.a.slice(0, 8) + String(n).padStart(2, "0"); if (d <= o.b) xl.push([d, shortDate(d)]); });
  else for (let i = 0; i < 12; i++){ const d = o.a.slice(0, 5) + String(i + 1).padStart(2, "0") + "-15"; xl.push([d, new Date(d + "T12:00").toLocaleDateString(LOC(), { month: W < 480 ? "narrow" : "short" })]); }
  xl.forEach(([d, t]) => { g += `<text class="c-axis" x="${x({ date: d }).toFixed(1)}" y="${H - 8}" text-anchor="middle">${esc(t)}</text>`; });
  // upright lines: every day in a week or month (Mondays a bit stronger), every month in a year
  const vx = xx => `x1="${xx.toFixed(1)}" x2="${xx.toFixed(1)}" y1="${m.t}" y2="${m.t + ih}"`;
  if (year) for (let i = 1; i < 12; i++) g += `<line class="c-grid" ${vx(m.l + ix(o.a.slice(0, 5) + String(i + 1).padStart(2, "0") + "-01") / days * iw)}/>`;
  else for (let i = 1; i < days; i++){ const d = addDays(o.a, i), mon = new Date(d + "T12:00").getDay() === 1; g += `<line class="${mon && bc.p === "m" ? "c-grid" : "c-grid2"}" ${vx(m.l + i / days * iw)}/>`; }
  // the days still to come
  if (end > o.b || (td >= o.a && td < end)){ const fx = m.l + (ix(td) + 1) / days * iw; if (fx < m.l + iw) g += `<rect class="c-future" x="${fx.toFixed(1)}" y="${m.t}" width="${(m.l + iw - fx).toFixed(1)}" height="${ih}"/>`; }
  if (!pts.length){
    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Geen gegevens in deze periode">${g}
      <line class="c-grid" x1="${m.l}" x2="${W - m.r}" y1="${m.t + ih}" y2="${m.t + ih}"/><text class="c-empty" x="${m.l + iw / 2}" y="${m.t + ih / 2}" text-anchor="middle">Geen gegevens in deze periode</text></svg>`;
    return { ma: false, fc: 0 };
  }
  const fc = o.fc && pts.length >= 2 ? o.fc : null;
  const vs = pts.map(p => p.v).concat(o.targets, ma.map(p => p.v), fc && !(year && PHYS_BY[o.k][3] === "sum") ? [fc.v0, fc.v1] : []);
  let lo = bars ? 0 : Math.min(...vs), hi = Math.max(...vs);
  const pad = (hi - lo) * .12 || Math.max(1, Math.abs(hi) * .05);
  if (!bars) lo -= pad; hi += pad;
  // a few tenths of a kilo must not look like a cliff
  const span = !bars && ({ w: isLb() ? 4 : 2, tw: 4, mm: isLb() ? 4 : 2, bm: isLb() ? 1 : .5, bf: 4, wat: 4, hr: 10, hrv: 10, sl: 20, bb: 20, vo2: 4, fa: 10, spo2: 4, acc: 20 })[o.k];
  if (span && hi - lo < span){ const c = (hi + lo) / 2; lo = c - span / 2; hi = c + span / 2; }
  const step = niceStep(hi - lo);
  lo = Math.max(0, Math.floor(lo / step) * step); hi = Math.ceil(hi / step) * step;
  const y = v => m.t + ih - (v - lo) / (hi - lo) * ih;
  const yl = v => v >= 10000 ? fmt(v / 1000) + "k" : fmt(Math.round(v * 100) / 100);
  for (let v = lo; v <= hi + 1e-9; v += step){
    g += `<line class="c-grid" x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}"/><text class="c-axis" x="${m.l - 8}" y="${y(v) + 4}" text-anchor="end">${yl(v)}</text>`;
    if (v + step / 2 < hi) g += `<line class="c-grid2" x1="${m.l}" x2="${W - m.r}" y1="${y(v + step / 2)}" y2="${y(v + step / 2)}"/>`;
  }
  o.targets.forEach(tv => {
    const ty = y(tv).toFixed(1);
    g += `<line class="c-tgt" x1="${m.l}" x2="${W - m.r}" y1="${ty}" y2="${ty}"/><text class="c-tgt-lab" x="${m.l + 6}" y="${ty - 6}">Streefgewicht ${fmt(tv)} ${U()}</text>`;
  });
  let marks = "";
  const slot = iw / days * (year ? 7 : 1), bw = Math.max(2, Math.min(28, slot * .7));
  if (bars) marks = pts.map(p => `<rect class="c-bar${p.date === td || (p.wk && p.date === weekOf(td)) ? " now" : ""}" x="${(x(p) - bw / 2).toFixed(1)}" y="${y(p.v).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(1, m.t + ih - y(p.v)).toFixed(1)}" rx="3"/>`).join("");
  else {
    const line = pts.map((p, i) => (i ? "L" : "M") + x(p).toFixed(1) + "," + y(p.v).toFixed(1)).join("");
    const area = pts.length > 1 ? `<path class="c-area" d="${line}L${x(pts[pts.length - 1]).toFixed(1)},${m.t + ih}L${x(pts[0]).toFixed(1)},${m.t + ih}Z"/>` : "";
    const mal = ma.length > 1 ? `<path class="c-ma" d="${ma.map((p, i) => (i ? "L" : "M") + x(p).toFixed(1) + "," + y(p.v).toFixed(1)).join("")}"/>` : "";
    marks = area + `<path class="c-line" d="${line}"/>` + mal + pts.map((p, i) => `<circle class="c-dot${i === pts.length - 1 ? " end" : ""}" cx="${x(p).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="${year ? 3 : i === pts.length - 1 ? 5 : 4}"/>`).join("");
  }
  // forecast: the line through the last 30 days, a week further (in a year of weekly totals it would not match the bars)
  const showFc = fc && !(year && PHYS_BY[o.k][3] === "sum");
  if (showFc){
    const x0 = x({ date: fc.from }), x1 = x({ date: fc.to }), y1 = y(fc.v1);
    marks += `<path class="c-fc" d="M${x0.toFixed(1)},${y(fc.v0).toFixed(1)}L${x1.toFixed(1)},${y1.toFixed(1)}"/><circle class="c-fc-dot" cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="4.5"/>
      <text class="c-fc-lab" x="${Math.min(x1, W - m.r).toFixed(1)}" y="${(y1 - 10).toFixed(1)}" text-anchor="end">${esc(physFmt(o.k, fc.v1))}</text>`;
  }
  box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(P[1])}">${g}${marks}
    <line class="c-cross" data-cross x1="0" x2="0" y1="${m.t}" y2="${m.t + ih}" visibility="hidden"/>
    <rect class="c-hit" x="${m.l}" y="${m.t}" width="${iw}" height="${ih}"/></svg><div class="c-tip" data-tip hidden></div>`;
  const svg = box.querySelector("svg"), cross = box.querySelector("[data-cross]"), tip = box.querySelector("[data-tip]");
  const hits = showFc ? pts.concat([{ date: fc.to, v: fc.v1, fc: true }]) : pts;
  const show = ev => {
    const r = svg.getBoundingClientRect(), px = (ev.clientX - r.left) * W / r.width;
    const p = hits.reduce((q, z) => Math.abs(x(z) - px) < Math.abs(x(q) - px) ? z : q);
    cross.setAttribute("x1", x(p)); cross.setAttribute("x2", x(p)); cross.setAttribute("visibility", "visible");
    tip.hidden = false;
    tip.innerHTML = `<b>${esc(physFmt(o.k, p.v))}</b><span>${esc(p.fc ? fcLabel(fc.n) : p.wk ? `Week van ${shortDate(p.date)}` : relDate(p.date))}</span>`;
    const left = x(p) * r.width / W, tw = tip.offsetWidth;
    tip.style.left = Math.min(Math.max(0, left - tw / 2), r.width - tw) + "px";
    tip.style.top = Math.max(0, y(p.v) * r.height / H - tip.offsetHeight - 14) + "px";
  };
  const hide = () => { cross.setAttribute("visibility", "hidden"); tip.hidden = true; };
  svg.addEventListener("pointermove", show); svg.addEventListener("pointerdown", show); svg.addEventListener("pointerleave", hide);
  return { ma: ma.length > 1, fc: showFc ? fc.n : 0 };
}
// Statistiek: average, low and high, change, moving average, trend and a forecast for every chart.
function renderBodyStats(k, a, b, daily){
  const ds = Object.keys(daily).filter(d => d >= a && d <= b).sort(), vals = ds.map(d => daily[d]);
  const rows = [];
  const row = (label, val, sub = "") => rows.push(`<div class="st-row"><span>${esc(label)}${sub ? ` <small class="note">${esc(sub)}</small>` : ""}</span><b>${val}</b></div>`);
  // the 1–4 stress feeling has words as values; changes are plain numbers
  const s4 = k === "st" && stress4(), num = v => physFmt(k, v, s4);
  const sign = v => { const t = num(Math.abs(v)); return (!/[1-9]/.test(t.split(" ")[0]) ? "±" : v > 0 ? "+" : "−") + t; };
  const trend = (f, per, label, sub) => rows.push(`<div class="st-row"><span>${esc(label)}${sub ? ` <small class="note">${esc(sub)}</small>` : ""}</span><b><span>${esc(f.word)}</span> · <span>${esc(`${sign(f.slope * (per === "per maand" ? 30.44 : 7))} ${per}`)}</span></b></div>`);
  if (ds.length){
    const sum = vals.reduce((s, v) => s + v, 0), avg = sum / vals.length;
    const lo = ds[vals.indexOf(Math.min(...vals))], hi = ds[vals.indexOf(Math.max(...vals))];
    row("Metingen", String(vals.length));
    row("Gemiddelde", esc(physFmt(k, avg)));
    if (PHYS_BY[k][3]) row("Totaal", esc(physFmt(k, sum)));
    row("Laagste", esc(physFmt(k, daily[lo])), relDate(lo));
    row("Hoogste", esc(physFmt(k, daily[hi])), relDate(hi));
    if (vals.length > 1) row("Verschil in deze periode", esc(sign(vals[vals.length - 1] - vals[0])), `${shortDate(ds[0])} → ${shortDate(ds[ds.length - 1])}`);
    // the period before, same length
    const roll = bc.p !== "y" && !bc.ref, len = Math.round((new Date(b + "T12:00") - new Date(a + "T12:00")) / 864e5) + 1;
    const [pa, pb] = roll ? [addDays(a, -len), addDays(a, -1)] : bcRange(bc.p, addDays(a, -1)), prev = Object.keys(daily).filter(d => d >= pa && d <= pb).map(d => daily[d]);
    if (prev.length) row(bc.p === "w" ? "Tegenover vorige week" : bc.p === "m" ? (roll ? "Tegenover de 31 dagen daarvoor" : "Tegenover vorige maand") : bc.p === "q" ? (roll ? "Tegenover de 91 dagen daarvoor" : "Tegenover de 3 maanden daarvoor") : "Tegenover vorig jaar", esc(sign(avg - prev.reduce((s, v) => s + v, 0) / prev.length)), "gemiddelde");
    // 7-day moving average at the end of the period (today in the current one)
    const e = b < today() ? b : today(), last7 = []; for (let i = 0; i < 7; i++){ const v = daily[addDays(e, -i)]; if (v != null) last7.push(v); }
    if (last7.length) row("Voortschrijdend gemiddelde", esc(physFmt(k, last7.reduce((s, v) => s + v, 0) / last7.length)), "laatste 7 dagen");
    // trend of this period, per week (and per month in a year)
    const f = linFit(daily, a, b);
    if (f){ trend(f, "per week", "Trend per week", "deze periode"); if (bc.p === "y") trend(f, "per maand", "Trend per maand", "deze periode"); }
    // the line through your measurements: x is always the number of days since the start of the period
    const xs = ds.map(d => Math.round((new Date(d + "T12:00") - new Date(a + "T12:00")) / 864e5)), f1 = lineFit(xs, vals);
    if (f1){
      const r = corr(xs, vals), stats = (r != null ? `r = ${r < 0 ? "−" : ""}${coefFmt(Math.abs(r), 2)} · ` : "") + `R² = ${coefFmt(f1.r2, 2)}`;
      rows.push(`<div class="st-row"><span>${esc("Functie eerste graad")} <small class="note">${esc(stats)}</small></span><b>${esc(lineText(f1.c))}</b></div>`);
      rows.push(`<p class="note st-why"><span>${esc(`x = dagen sinds ${shortDate(a)}`)}</span>. <span>${esc("r en R² gaan tot 1: hoe dichter bij 1 (r ook bij −1), hoe beter de functie je punten volgt.")}</span></p>`);
    }
  } else rows.push(`<p class="note">Geen gegevens in deze periode.</p>`);
  // last 30 days and a week ahead: always from today, whatever period you look at
  const fc = forecast(k, daily), fcp = BC_AHEAD[bc.p] !== 7 && forecast(k, daily, BC_AHEAD[bc.p]);
  if (fc){
    trend(fc.f, "per week", "Trend per week", "laatste 30 dagen");
    if (fcp && fcp.n < 7) row(fcp.n === 6 ? "Verwachting over 6 dagen" : "Verwachting over 3 dagen", esc(physFmt(k, fcp.v1)), `${shortDate(fcp.to)} · op basis van de laatste 30 dagen`);
    row("Verwachting over een week", esc(physFmt(k, fc.v1)), `${shortDate(fc.to)} · op basis van de laatste 30 dagen`);
    if (fcp && fcp.n > 7) row("Verwachting over 12 dagen", esc(physFmt(k, fcp.v1)), `${shortDate(fcp.to)} · op basis van de laatste 30 dagen`);
  }
  if (fc && k === "w") weightPace(fc.f, row);
  const allD = Object.keys(daily).sort();
  if ((MASS.has(k) || k === "tw") && allD.length > 1) row("Sinds je eerste meting", esc(sign(daily[allD[allD.length - 1]] - daily[allD[0]])), new Date(allD[0] + "T12:00").toLocaleDateString(LOC(), { day: "numeric", month: "short", year: "numeric" }));
  $("bcStats").innerHTML = rows.join("");
}
// Weight only, from the line through the last 30 days: the pace as part of your body weight, and when you reach your target.
function weightPace(f, row){
  const now = f.at(today()); if (!(now > 0)) return;
  const pct = Math.round(f.slope * 7 / now * 1000) / 10;
  row("Tempo per week", esc(`${pct > 0 ? "+" : pct < 0 ? "−" : "±"}${fmt(Math.abs(pct))}%`), pct < -1 ? "meer dan 1% per week afvallen is aan de hoge kant" : "van je lichaamsgewicht, laatste 30 dagen");
  const g = bodyGoal(); if (!g) return;
  const target = toU(g.v), label = `Streefgewicht ${fmt(Math.round(target * 10) / 10)} ${U()}`;
  if (bodyGoalDone(g)){ row(label, esc("behaald")); return; }
  const days = Math.ceil((target - now) / f.slope);
  row(label, esc(days > 0 && days <= 730 ? `rond ${new Date(addDays(today(), days) + "T12:00").toLocaleDateString(LOC(), { day: "numeric", month: "short", year: "numeric" })}` : "niet in zicht aan dit tempo"), "op basis van de laatste 30 dagen");
}
// The arrows on a tile; wireTileOrder makes them work.
const TILE_ORDER = `<span class="mod-order"><button class="mod-order-btn mod-order-toggle" type="button" aria-label="Volgorde aanpassen" title="Volgorde aanpassen"><span aria-hidden="true">⌃</span><span aria-hidden="true">⌄</span></button><button class="mod-order-btn mod-up" type="button" aria-label="Omhoog" title="Omhoog" hidden>▲</button><button class="mod-order-btn mod-down" type="button" aria-label="Omlaag" title="Omlaag" hidden>▼</button></span>`;
const byPrefOrder = (tiles, order) => tiles.sort((a, b) => { const ia = order.indexOf(a.key), ib = order.indexOf(b.key);
  return ia < 0 && ib < 0 ? 0 : ia < 0 ? 1 : ib < 0 ? -1 : ia - ib; });
// BMI and fat-free mass: worked out in renderProfile, shown here right after the Garmin numbers.
let physExtra = [];
// Gezondheid: the latest Garmin numbers; a tap shows that number in the chart.
function renderPhys(){
  const W = prefs.well || {}, tiles = [], cur = bcMetric();
  const latest = daily => { const d = Object.keys(daily).sort().pop(); return d ? [d, daily[d]] : null; };
  PHYS_SHOWN.slice(1).forEach(([k, name]) => {
    const daily = physDaily(k), l = latest(daily);
    let val = l ? physFmt(k, l[1]) : "—", sub = l ? relDate(l[0]) : "Nog geen gegevens", subHtml = "", ok = false;
    if (l && k === "tw" && (prefs.profile || {}).height){
      // waist-to-height ratio: the category sits in its own span, so it gets translated
      const r = waistLog()[l[0]] / prefs.profile.height, cat = r < .4 ? "slank" : r < .5 ? "gezond" : r < .6 ? "verhoogd risico" : "hoog risico";
      subHtml = `<span>${cat}</span> (${fmt(Math.round(r * 100) / 100)}) · <span>${esc(relDate(l[0]))}</span>`; ok = r >= .4 && r < .5;
    }
    if (k === "mm" && !l){ const b = latest(physDaily("bm")); if (b){ val = physFmt("bm", b[1]); sub = `botmassa · ${relDate(b[0])}`; } }
    else if (k === "mm"){ const b = W[l[0]] && W[l[0]].bm; if (b != null) sub = `bot ${physFmt("bm", toU(b))} · ${relDate(l[0])}`; }
    if (l && k === "rs"){ const o = W[l[0]] || {}; const bits = [o.ss != null ? `${fmt(Math.round(o.ss / 360) / 10)} u slaap` : "", o.bb != null ? `Body Battery ${fmt(Math.round(o.bb))}` : "", (o.st != null || o.sq != null) ? `stress ${physFmt("st", o.st != null ? o.st : o.sq)}` : ""].filter(Boolean); sub = `${bits.join(" · ") || "slaap, stress en Body Battery"} · ${relDate(l[0])}`; }
    if (l && k === "hr") sub = `in rust · ${relDate(l[0])}`;
    if (l && k === "sd"){ const m = Math.round(l[1] * 60); val = `${Math.floor(m / 60)} u ${m % 60} min`; }
    if (l && k === "bps" && W[l[0]] && W[l[0]].bpd != null){ val = `${Math.round(l[1])}/${Math.round(W[l[0]].bpd)}`; sub = `mmHg · ${relDate(l[0])}`; }
    if (l && k === "sl" && W[l[0]] && W[l[0]].ss) sub = `${Math.floor(W[l[0]].ss / 3600)} u ${Math.round(W[l[0]].ss % 3600 / 60)} min · ${relDate(l[0])}`;
    if (l && k === "hrv"){
      // HRV status like Garmin: your 7-day average against your own normal range (the weeks before)
      const v7 = [], base = [];
      Object.entries(daily).forEach(([d, v]) => { const n = daysAgo(d); if (n < 7) v7.push(v); else if (n < 63) base.push(v); });
      const mean = x => x.reduce((s, v) => s + v, 0) / x.length;
      if (v7.length && base.length >= 14){
        const bm = mean(base), sd = Math.sqrt(mean(base.map(v => (v - bm) ** 2))), m7 = mean(v7);
        val = m7 < bm - sd ? "Laag" : m7 > bm + sd ? "Uit balans" : "In balans";
        sub = `${fmt(Math.round(m7))} ms · normaal ${fmt(Math.round(bm - sd))}–${fmt(Math.round(bm + sd))}`;
      } else sub = `${physFmt(k, l[1])} · basislijn in opbouw`;
      if (!(v7.length && base.length >= 14)) val = physFmt(k, l[1]);
    }
    if (k === "im"){
      const wk = weekOf(today()), tot = Object.keys(daily).filter(d => d >= wk).reduce((s, d) => s + daily[d], 0);
      val = `${Math.round(tot)} min`; sub = physGuess(k) ? "deze week · geschat" : "deze week · doel 150";
    }
    if (l && k === "fa"){ const age = profileAge(prefs.profile || {}); sub = physGuess(k) ? "geschat uit VO2 max" : age ? `je leeftijd: ${age}` : relDate(l[0]); }
    tiles.push({ key: k, off: !l && k !== "im", html: `<div class="tile pm ph${l ? "" : " off"}${ok ? " ok" : ""}${k === cur ? " on" : ""}" data-pm="${k}">${TILE_ORDER}<button type="button" class="ph-btn" data-ph="${k}" aria-pressed="${k === cur}"><small>${esc(name)}</small><strong>${esc(val)}</strong><em>${subHtml || esc(sub)}</em></button></div>` });
  });
  // your own order, but tiles without a number yet go to the end
  const sorted = byPrefOrder(tiles.concat(physExtra), prefs.physOrder || []);
  $("phys").innerHTML = sorted.filter(t => !t.off).concat(sorted.filter(t => t.off)).map(t => t.html).join("");
  $("phys").querySelectorAll("[data-pm]").forEach(el => wireTileOrder(el, $("phys"), "physOrder"));
  $("phys").querySelectorAll("[data-ph]").forEach(t => t.onclick = () => {
    prefs.bodyMetric = t.dataset.ph; savePrefs(); renderBodyChart(); renderPhys();
    $("bcMetric").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  });
  const I = (prefs.links || {}).intervals, none = ["mm", "wat", "bb", "acc"].filter(k => !Object.values(W).some(o => o[k] != null));
  $("physNote").textContent = !I ? "De cijfers bij Gezondheid komen van je Garmin via intervals.icu. Koppel het bij Delen → Gekoppelde apps."
    : none.length ? "Skeletspiermassa, botmassa, lichaamswater, Body Battery en acclimatisatie stuurt intervals.icu niet door van Garmin. Staan ze bij intervals.icu in een eigen wellness-veld (bv. BodyBattery, ingevuld met een hulpmiddel zoals garmin-intervals-bridge), dan komen ze hier ook." : "";
  $("physNote").hidden = !$("physNote").textContent;
  // when it was fetched last, and a button to fetch everything again
  const at = I && I.wellAt ? new Date(I.wellAt) : null;
  $("physGet").innerHTML = !I || !STANDALONE ? "" : `<span class="note">${esc(at ? `Laatst opgehaald ${relDate(dayIso(at)).toLowerCase()} om ${at.toLocaleTimeString(LOC(), { hour: "2-digit", minute: "2-digit" })}: ${I.wellDays || 0} dagen met gegevens.` : "Nog niet opgehaald.")}</span><span class="note">${esc(wellBusy ? "Bezig met ophalen …" : "Wordt vanzelf een paar keer per dag bijgewerkt. Met ↻ bovenaan haal je alles meteen opnieuw op.")}</span>`;
  bodySyncBtn();
}
$("bcMetric").onchange = () => { prefs.bodyMetric = $("bcMetric").value; savePrefs(); renderBodyChart(); renderPhys(); };
$("bcPeriod").onclick = e => { const x = e.target.closest("button"); if (!x || x.dataset.v === bc.p) return; bc.p = x.dataset.v; renderBodyChart(); };
$("bcPrev").onclick = () => { bcShift(-1); renderBodyChart(); };
$("bcNext").onclick = () => { bcShift(1); renderBodyChart(); };
$("bcToday").onclick = () => { bc.ref = ""; renderBodyChart(); };
// Without a link there is nothing to refresh: show the way to load a weight file instead.
$("bcSync").onclick = () => {
  if (bodyLinked()) return bodySync(true);
  showMeasure("bwBox");
  $("bwFileBtn").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  toast("Garmin is nog niet gekoppeld. Laad hieronder je gewichtsbestand in.");
};
$("bwFileBtn").onclick = () => pickWeightFile();
// Gewicht and taille: two buttons side by side, one form open at a time (like under a body weight goal).
function showMeasure(id){
  document.querySelectorAll("[data-bm]").forEach(b => { const on = b.dataset.bm === id; b.setAttribute("aria-expanded", on); $(b.dataset.bm).hidden = !on; });
}
document.querySelectorAll("[data-bm]").forEach(b => b.onclick = () => showMeasure(b.getAttribute("aria-expanded") === "true" ? "" : b.dataset.bm));

