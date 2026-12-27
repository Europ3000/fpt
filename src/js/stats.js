// ---------- Analytics ----------
const setText = st => st.u === "s" ? st.r + " sec" : !st.w && st.r ? st.r + " reps" : fw(st.w) + (st.r ? " × " + st.r : "");
const shortDate = date => dateText(new Date(date + "T12:00"), { day: "numeric", month: "short" });
const daysAgo = date => Math.round((new Date(today() + "T12:00") - new Date(date + "T12:00")) / 864e5);
function relDate(date){
  const d = daysAgo(date);
  if (d === 0) return "Vandaag";
  if (d === 1) return "Gisteren";
  return dateText(new Date(date + "T12:00"), { weekday: "short", day: "numeric", month: "short" });
}
const splitLabel = label => { const i = label.lastIndexOf(" · "); return i < 0 ? ["", label] : [label.slice(0, i).replace(/^Athletisch$/, "Atletisch"), label.slice(i + 3)]; };
let statsEx = null;   // exercise key shown in the big chart
let statsAll = false;   // true: show the sparkline list of every exercise instead of the single chart

// Per exercise: one point per training date = heaviest set that day.
// Exercises without weight (push-ups, planks) use the most reps / longest hold instead; `w` then holds that value.
function progressByExercise(){
  const out = {};
  Object.keys(log).sort().forEach(date => {
    const byType = {};
    (log[date].cardio || []).forEach(c => (byType[c.type] = byType[c.type] || []).push(c));
    Object.entries(byType).forEach(([type, list]) => {
      const unit = list.some(c => c.km) ? "km" : list.some(c => c.m) ? "m" : "min";
      const o = out["c-" + keyOf(type)] = out["c-" + keyOf(type)] || { name: type + " (cardio)", pts: [], unit };
      o.pts.push({ date, w: Math.max(...list.map(c => c[o.unit] || 0)), n: list.length });
    });
    for (const [k, e] of Object.entries(log[date].ex)){
      if (!e.sets.length) continue;
      const o = out[k] = out[k] || { name: e.name, pts: [], unit: "kg" };
      if (e.sets.every(s => !s.w)){
        o.unit = e.sets.some(s => s.u === "s") ? "sec" : "reps";
        o.pts.push({ date, w: Math.max(...e.sets.map(s => s.r || 0)), n: e.sets.length });
      } else {
        const top = e.sets.reduce((a, b) => b.w > a.w || (b.w === a.w && (b.r || 0) > (a.r || 0)) ? b : a);
        o.pts.push({ date, w: top.w, r: top.r, n: e.sets.length });
      }
    }
  });
  return out;
}

function niceStep(range){
  const raw = range / 4, mag = Math.pow(10, Math.floor(Math.log10(raw || 1)));
  return [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s >= raw) || 10 * mag;
}

function drawChart(box, pts, unit = "kg", opts = {}){
  const W = Math.max(280, box.clientWidth || 600), H = 240, m = { l: 44, r: 18, t: 28, b: 30 };
  const iw = W - m.l - m.r, ih = H - m.t - m.b;
  const tgts = opts.targets || (opts.target != null ? [opts.target] : []);
  const ws = pts.map(p => p.w).concat(tgts);
  let lo = Math.min(...ws), hi = Math.max(...ws);
  if (hi - lo < 4) { lo -= 2; hi += 2; }
  const step = niceStep(hi - lo);
  lo = Math.max(0, Math.floor(lo / step) * step); hi = Math.ceil(hi / step) * step;
  const t0 = new Date(pts[0].date).getTime(), t1 = new Date(pts[pts.length - 1].date).getTime();
  const x = p => pts.length === 1 ? m.l + iw / 2 : m.l + (new Date(p.date).getTime() - t0) / (t1 - t0) * iw;
  const y = w => m.t + ih - (w - lo) / (hi - lo) * ih;
  let g = "";
  for (let v = lo; v <= hi + 1e-9; v += step){
    g += `<line class="c-grid" x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}"/><text class="c-axis" x="${m.l - 8}" y="${y(v) + 4}" text-anchor="end">${fmt(v)}</text>`;
  }
  const xl = pts.length === 1 ? [pts[0]] : pts.length === 2 ? pts : [pts[0], pts[Math.floor((pts.length - 1) / 2)], pts[pts.length - 1]];
  [...new Set(xl)].forEach((p, i, a) => {
    const anchor = a.length > 1 && i === 0 ? "start" : a.length > 1 && i === a.length - 1 ? "end" : "middle";
    g += `<text class="c-axis" x="${x(p)}" y="${H - 8}" text-anchor="${anchor}">${esc(opts.years ? yearDate(p.date) : shortDate(p.date))}</text>`;
  });
  tgts.forEach(tv => {
    const ty = y(tv).toFixed(1);
    g += `<line class="c-tgt" x1="${m.l}" x2="${W - m.r}" y1="${ty}" y2="${ty}"/><text class="c-tgt-lab" x="${m.l + 6}" y="${ty - 6}">Streefgewicht ${fmt(tv)} ${unit}</text>`;
  });
  const line = pts.map((p, i) => (i ? "L" : "M") + x(p).toFixed(1) + "," + y(p.w).toFixed(1)).join("");
  const area = pts.length > 1 ? `<path class="c-area" d="${line}L${x(pts[pts.length - 1]).toFixed(1)},${m.t + ih}L${x(pts[0]).toFixed(1)},${m.t + ih}Z"/>` : "";
  const last = pts[pts.length - 1];
  const dots = pts.map((p, i) => `<circle class="c-dot${i === pts.length - 1 ? " end" : ""}" cx="${x(p)}" cy="${y(p.w)}" r="${i === pts.length - 1 ? 5.5 : 4}"/>`).join("");
  const endLabel = `<text class="c-end" x="${Math.min(x(last), W - m.r)}" y="${y(last.w) - 12}" text-anchor="${pts.length === 1 ? "middle" : "end"}">${fmt(last.w)} ${unit}</text>`;
  box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Beste set per training in ${unit}">
    ${g}${area}<path class="c-line" d="${line}"/>${dots}${endLabel}
    <line class="c-cross" data-cross x1="0" x2="0" y1="${m.t}" y2="${m.t + ih}" visibility="hidden"/>
    <rect class="c-hit" x="${m.l}" y="${m.t}" width="${iw}" height="${ih}"/></svg><div class="c-tip" data-tip hidden></div>`;
  const svg = box.querySelector("svg"), cross = box.querySelector("[data-cross]"), tip = box.querySelector("[data-tip]");
  const show = ev => {
    const r = svg.getBoundingClientRect(), px = (ev.clientX - r.left) * W / r.width;
    const p = pts.reduce((a, b) => Math.abs(x(b) - px) < Math.abs(x(a) - px) ? b : a);
    cross.setAttribute("x1", x(p)); cross.setAttribute("x2", x(p)); cross.setAttribute("visibility", "visible");
    tip.hidden = false;
    tip.innerHTML = `<b>${esc(fmt(p.w))} ${unit}${p.r ? " × " + p.r : ""}</b><span>${esc(relDate(p.date))} · ${p.n} ${p.n === 1 ? "set" : "sets"}</span>`;
    const left = x(p) * r.width / W, tw = tip.offsetWidth;
    tip.style.left = Math.min(Math.max(0, left - tw / 2), r.width - tw) + "px";
    tip.style.top = Math.max(0, y(p.w) * r.height / H - tip.offsetHeight - 14) + "px";
  };
  const hide = () => { cross.setAttribute("visibility", "hidden"); tip.hidden = true; };
  svg.addEventListener("pointermove", show); svg.addEventListener("pointerdown", show); svg.addEventListener("pointerleave", hide);
}

function sparkline(pts){
  const W = 84, H = 28;
  if (pts.length < 2) return `<svg class="spark" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><circle class="c-dot end" cx="${W - 4}" cy="${H / 2}" r="3"/></svg>`;
  const ws = pts.map(p => p.w), lo = Math.min(...ws), hi = Math.max(...ws), span = hi - lo || 1;
  const xy = pts.map((p, i) => [3 + i / (pts.length - 1) * (W - 7), H - 4 - (p.w - lo) / span * (H - 8)]);
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><path class="c-line thin" d="${xy.map((q, i) => (i ? "L" : "M") + q[0].toFixed(1) + "," + q[1].toFixed(1)).join("")}"/><circle class="c-dot end" cx="${xy[xy.length - 1][0]}" cy="${xy[xy.length - 1][1]}" r="3"/></svg>`;
}

// ---------- Sliding through a long history ----------
// The chart shows half a year at a time, or 3 months when it gets crowded. Windows count back from the last training.
let chartPos = { key: null, back: 0 };   // back = how many windows before the current one
const yearDate = date => dateText(new Date(date + "T12:00"), { day: "numeric", month: "short", year: "2-digit" });
function monthsBefore(date, n){
  const [y, m, d] = date.split("-").map(Number), t = new Date(y, m - 1 - n, 1);
  const day = Math.min(d, new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate());
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}
// Oldest first; periods without a training are left out.
function chartWindows(pts, months){
  const out = [], last = pts[pts.length - 1].date;
  for (let k = 1, i = pts.length; i > 0; k++){
    const from = monthsBefore(last, k * months);
    let j = i;
    while (j > 0 && pts[j - 1].date > from) j--;
    if (j < i) out.unshift(pts.slice(j, i));
    i = j;
  }
  return out;
}
// Crowded: more than 40 trainings in half a year, or more than 15 turns up or down.
function chartBusy(pts){
  let turns = 0, dir = 0;
  for (let i = 1; i < pts.length; i++){
    const d = Math.sign(pts[i].w - pts[i - 1].w);
    if (d && dir && d !== dir) turns++;
    if (d) dir = d;
  }
  return pts.length > 40 || turns > 15;
}

function renderProgress(p){
  if (chartPos.key !== statsEx) chartPos = { key: statsEx, back: 0 };
  const wins = chartWindows(p.pts, chartWindows(p.pts, 6).some(chartBusy) ? 3 : 6), max = wins.length - 1;
  const back = chartPos.back = Math.max(0, Math.min(chartPos.back, max));
  const pts = wins[max - back];
  const first = pts[0], best = Math.max(...pts.map(q => q.w)), last = pts[pts.length - 1];
  const conv = q => p.unit === "kg" ? toU(q) : unitShown(p.unit, q);
  const diff = conv(last.w) - conv(first.w), u = p.unit === "kg" ? U() : unitName(p.unit);
  $("chartSummary").innerHTML = `
    <span><small>Start</small><b>${fmt(conv(first.w))} ${u}</b></span>
    <span><small>${back ? "Eind" : "Nu"}</small><b>${fmt(conv(last.w))} ${u}</b></span>
    <span><small>Beste</small><b>${fmt(conv(best))} ${u}</b></span>
    <span><small>Verschil</small><b class="${diff > 0 ? "up" : diff < 0 ? "down" : ""}">${diff > 0 ? "▲ +" : diff < 0 ? "▼ " : ""}${fmt(diff)} ${u}</b></span>`;
  drawChart($("chart"), pts.map(q => Object.assign({}, q, { w: conv(q.w) })), u, { years: back > 0 });
  $("chartNav").hidden = !max;
  $("chartRange").max = max; $("chartRange").value = max - back;
  $("chartPeriod").textContent = `${yearDate(first.date)} – ${yearDate(last.date)}`;
  $("chartPrev").disabled = back === max;
  $("chartNext").disabled = $("chartNow").disabled = !back;
  $("chartNote").textContent = p.pts.length === 1
    ? "Eén training gelogd. Na je volgende training zie je hier een lijn."
    : `${p.unit === "kg" ? "Zwaarste set" : p.unit === "sec" ? "Langste set" : p.unit === "reps" ? "Meeste reps in één set" : p.unit === "min" ? "Langste duur" : "Verste afstand"} per training, ${p.pts.length} trainingen. Tik op de grafiek voor details.`;
}
function slideChart(back){
  chartPos.back = back;
  const p = progressByExercise()[statsEx];
  if (p) renderProgress(p);
}
$("chartPrev").onclick = () => slideChart(chartPos.back + 1);
$("chartNext").onclick = () => slideChart(chartPos.back - 1);
$("chartNow").onclick = () => slideChart(0);
$("chartRange").oninput = e => slideChart(e.target.max - e.target.value);

// Logboek: what a logged day holds of one group of routines (PICK_CATS), or null when nothing. The whole training stays together;
// only Cardio next to another training shows just the cardio. A routine that no longer exists counts as Schema.
const logCats = () => new Map(allSchemes().flatMap(s => [s.was, s.name].filter(Boolean).map(n => [n, catOf(s)])));
function logGroup(day, cat, cats){
  const cardio = day.cardio || [], own = new Set((day.days || []).map(l => { const n = splitLabel(l)[0]; return cats.has(n) ? cats.get(n) : n === "Cardio" ? "crd" : ""; }));
  if (own.has(cat)) return { ex: cat === "crd" && own.size > 1 ? {} : day.ex, cardio };
  const sport = cat !== "crd" ? [] : own.size ? cardio.filter(c => CARDIO_SPORTS.has(c.type)) : cardio;
  return sport.length ? { ex: {}, cardio: sport } : null;
}
function renderStats(){
  const dates = Object.keys(log).sort().reverse();
  $("statsEmpty").hidden = dates.length > 0;
  document.querySelectorAll("#statsBody .mod[data-need]").forEach(m => { m.hidden = !dates.length; });
  renderJump();
  renderRecovery();
  if (!dates.length){
    $("bodyMap").innerHTML = bodyMapSvg({}); wireBodyMap({});
    $("musBars").innerHTML = `<p class="note">Nog geen sets in de laatste 7 dagen. Na je eerste training kleurt de kaart.</p>`;
    ["foodBody", "kcalWeeks", "kcalNote"].forEach(id => { $(id).innerHTML = ""; });   // no example left behind (example.js)
    renderCalendar(); renderBodyWeight(); renderGoals(); renderProfile(); renderAdvice();
    return;
  }

  // Progress chart + exercise picker
  const prog = progressByExercise();
  const keys = Object.keys(prog).sort((a, b) => {
    const la = prog[a].pts[prog[a].pts.length - 1].date, lb = prog[b].pts[prog[b].pts.length - 1].date;
    return la === lb ? prog[a].name.localeCompare(prog[b].name) : la < lb ? 1 : -1;
  });
  if (!prog[statsEx]) statsEx = keys[0];
  const sel = $("chartEx");
  sel.innerHTML = keys.map(k => `<option value="${esc(k)}"${k === statsEx ? " selected" : ""}>${esc(prog[k].name)}</option>`).join("");
  $("chartSingle").hidden = statsAll;
  $("trendsNote").hidden = $("trends").hidden = !statsAll;
  $("chartAllToggle").setAttribute("aria-pressed", statsAll);
  $("chartAllToggle").textContent = statsAll ? "Eén oefening" : "Alle oefeningen";
  if (!statsAll){
    renderProgress(prog[statsEx]);
  } else {
    // All exercises with a sparkline
    $("trends").innerHTML = "";
    keys.forEach(k => {
      const q = prog[k], conv = v => q.unit === "kg" ? toU(v) : unitShown(q.unit, v), d = conv(q.pts[q.pts.length - 1].w) - conv(q.pts[0].w);
      const b = document.createElement("button"); b.type = "button"; b.className = "trend" + (k === statsEx ? " on" : "");
      b.innerHTML = `<span class="tr-name"></span>${sparkline(q.pts)}<span class="tr-val">${q.unit === "kg" ? fw(q.pts[q.pts.length - 1].w) : fmt(conv(q.pts[q.pts.length - 1].w)) + " " + unitName(q.unit)}<small class="${d > 0 ? "up" : d < 0 ? "down" : ""}">${d > 0 ? "▲ +" : d < 0 ? "▼ " : "= "}${fmt(d)}</small></span>`;
      b.querySelector(".tr-name").textContent = q.name;
      b.onclick = () => { statsEx = k; statsAll = false; renderStats(); $("chartPanel").scrollIntoView({ behavior: "smooth", block: "start" }); };
      $("trends").appendChild(b);
    });
  }


  // Sets per muscle group, last 7 days: strongly worked = 1 set, less strongly = ½ set
  // Per group also: sets from strong and from less strong work, per exercise and per part of the muscle.
  const group = muscleGroup;
  const mus = {}, musDet = {};
  const det = g => musDet[g] = musDet[g] || { strong: 0, half: 0, ex: {}, parts: {}, days: new Set() };
  dates.filter(d => daysAgo(d) < 7).forEach(d => Object.values(log[d].ex).forEach(e => {
    const m = MUSCLES[e.name]; if (!m || isStretch(e.name)) return;
    const n = e.sets.filter(x => !x.warm).length; if (!n) return;
    const strong = new Set(m[0].map(group));
    const add = (g, v, s) => {
      const o = det(g); mus[g] = (mus[g] || 0) + v; o[s ? "strong" : "half"] += n; o.days.add(d);
      const x = o.ex[e.name] = o.ex[e.name] || { v: 0, strong: s }; x.v += v; x.strong = x.strong || s;
    };
    strong.forEach(g => add(g, n, true));
    new Set(m[1].map(group)).forEach(g => { if (!strong.has(g)) add(g, n / 2, false); });
    // parts: "Biceps (vooral lange kop)", "Brachialis (onder de biceps)", "Bovenkant borst" …
    [[m[0], 1], [m[1], .5]].forEach(([list, f]) => list.forEach(raw => {
      const g = group(raw), p = raw.replace(/\s*\((stabiliseren|tegen draaien)\)/, "");
      const o = det(g); o.parts[p] = (o.parts[p] || 0) + n * f;
    }));
  }));
  const musList = Object.entries(mus).filter(([, v]) => v >= 1).sort((a, b) => b[1] - a[1]);
  const scaleMax = Math.max(20, ...musList.map(([, v]) => v));
  const half = v => fmt(Math.round(v * 2) / 2);
  const musDetail = g => {
    const o = musDet[g], v = mus[g] || 0; if (!o) return "";
    const ex = Object.entries(o.ex).sort((a, b) => b[1].v - a[1].v);
    const parts = Object.entries(o.parts).sort((a, b) => b[1] - a[1]);
    const tip = v < 10 ? (half(10 - v) === "1" ? "Nog 1 set tot de richtlijn van 10 per week." : `Nog ${half(10 - v)} sets tot de richtlijn van 10 per week.`)
      : v <= 20 ? "Binnen de richtlijn van 10–20 sets per week."
      : half(v - 20) === "1" ? "1 set boven de 20. Meer helpt meestal niet; let op je herstel."
    : `${half(v - 20)} sets boven de 20. Meer helpt meestal niet; let op je herstel.`;
    return `<div class="mb-det">
      <p class="mb-sum"><span>${o.strong} sterk</span><span>${o.half} minder sterk (× ½)</span><span>${o.days.size === 1 ? "1 trainingsdag" : `${o.days.size} trainingsdagen`}</span></p>
      <p class="mb-tip">${tip}${v >= 10 && o.days.size === 1 ? " <span>Verdeel ze liever over 2 trainingen.</span>" : ""}</p>
      ${parts.length > 1 || (parts[0] && parts[0][0] !== g) ? `<h4>Onderdelen</h4><ul class="mb-list">${parts.map(([p, n]) => `<li><span>${esc(p)}</span><b>${half(n)}</b></li>`).join("")}</ul>` : ""}
      <h4>Oefeningen</h4><ul class="mb-list">${ex.map(([n, x]) => `<li><span>${esc(n)}</span><small>${x.strong ? "sterk" : "minder sterk"}</small><b>${half(x.v)}</b></li>`).join("")}</ul>
    </div>`;
  };
  $("musBars").innerHTML = musList.length ? musList.map(([g, v]) => `
    <button type="button" class="mb ${v > 20 ? "high" : v >= 10 ? "ok" : ""}${g === musOpen ? " open" : ""}" data-g="${esc(g)}" aria-expanded="${g === musOpen}"><span title="${esc(g)}">${esc(g)}</span>
      <div class="mb-track"><div class="mb-fill" style="width:${v / scaleMax * 100}%"></div></div>
      <b>${half(v)}</b></button>${g === musOpen ? musDetail(g) : ""}`).join("")
    + `<p class="note">Tik op een spiergroep voor de oefeningen en onderdelen.</p><p class="note">Groen = 10–20 sets, oranje = meer dan 20, grijs = minder dan 10.</p>`
    : `<p class="note">Nog geen sets in de laatste 7 dagen.</p>`;
  $("bodyMap").innerHTML = bodyMapSvg(mus); wireBodyMap(mus);
  const pickMuscle = (g, fromMap) => {
    musOpen = musOpen === g && !fromMap ? "" : g;   // from the map, g is "" when the muscle was tapped again
    $("musBars").querySelectorAll(".mb").forEach(b => {
      const on = b.dataset.g === musOpen; b.classList.toggle("open", on); b.setAttribute("aria-expanded", on);
      const nx = b.nextElementSibling; if (nx && nx.classList.contains("mb-det")) nx.remove();
      if (on) b.insertAdjacentHTML("afterend", musDetail(g));
    });
    if (!fromMap) showMuscle(musOpen, mus);
  };
  $("musBars").querySelectorAll(".mb").forEach(b => b.onclick = () => pickMuscle(b.dataset.g, false));
  musPick = g => pickMuscle(g, true);
  if (musOpen) showMuscle(musOpen, mus);
  renderCalendar(); renderBodyWeight();
  renderGoals(); renderMilestones(); renderVolume(); renderStrength(); renderBalance(); renderProfile(); renderAdvice(); renderKcal(); renderFood();

  // How often each day type was trained
  const counts = {};
  dates.forEach(d => log[d].days.forEach(l => { const n = splitLabel(l)[1]; counts[n] = (counts[n] || 0) + 1; }));
  $("dayCounts").innerHTML = Object.entries(counts).sort((a, b) => b[1] - a[1])
    .map(([n, c]) => `<span class="count"><b>${esc(n)}</b> ${c}×</span>`).join("");

  // History: which day when, with the sets inside (filtered by the search box)
  const box = $("logList"); box.innerHTML = "";
  const q = ($("logSearch").value || "").trim().toLowerCase(), f = logFilter, cats = f === "all" ? null : logCats();
  $("logFilter").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === f));
  const match = txt => !q || txt.toLowerCase().includes(q) || ((NL[txt] || [""])[0]).toLowerCase().includes(q);
  let hits = 0, monthBody = null, monthKey = "", monthN = 0;
  // Grouped per month: the newest month is open, older months fold (what you open stays open). A folded month is only drawn once you
  // open it: a year of trainings is some 20 000 elements, and in another language each of them is translated as well.
  let later = [];
  const closeMonth = () => { if (monthBody) monthBody.parentElement.querySelector(".lm-n").textContent = `${monthN} ${monthN === 1 ? "training" : "trainingen"}`; };
  dates.forEach((date, di) => {
    const s0 = log[date], part = cats ? logGroup(s0, f, cats) : s0;
    if (!part) return;
    const dayHit = q && s0.days.some(l => l.toLowerCase().includes(q));
    const s = Object.assign({}, s0, {
      ex: Object.fromEntries(Object.entries(part.ex).filter(([, e]) => dayHit || match(e.name))),
      cardio: (part.cardio || []).filter(c => dayHit || match(c.type))
    });
    if (q && !Object.keys(s.ex).length && !s.cardio.length) return;
    hits++;
    if (date.slice(0, 7) !== monthKey){
      closeMonth();
      monthKey = date.slice(0, 7); monthN = 0;
      const m = document.createElement("details"); m.className = "log-month"; m.dataset.m = monthKey;
      m.open = !!q || (logMonths.has(monthKey) ? logMonths.get(monthKey) : !box.children.length);
      m.innerHTML = `<summary><b>${esc(new Date(monthKey + "-15T12:00").toLocaleDateString(LOC(), { month: "long", year: "numeric" }))}</b><span class="lm-n"></span></summary><div class="lm-body"></div>`;
      const todo = later = [];
      m.addEventListener("toggle", () => { if (!q) logMonths.set(m.dataset.m, m.open); if (m.open) todo.splice(0).forEach(f => f()); });
      box.appendChild(m); monthBody = m.querySelector(".lm-body");
    }
    monthN++;
    const body = monthBody, draw = () => {
    const exs = Object.entries(s.ex).sort((a, b) => a[1].order - b[1].order);
    const total = exs.reduce((n, [, e]) => n + e.sets.length, 0), cmin = (s.cardio || []).reduce((a, c) => a + (c.min || 0), 0);
    const det = document.createElement("details"); det.className = "session";
    det.open = !!q || logOpen.has(date);
    det.addEventListener("toggle", () => { if (!q) det.open ? logOpen.add(date) : logOpen.delete(date); });
    const names = s.days.map(splitLabel);
    det.innerHTML = `<summary>
        <span class="h-date">${esc(relDate(date))}</span>
        <span class="h-day"><b>${esc(names.map(n => n[1]).join(" + "))}</b><small>${esc([...new Set(names.map(n => n[0]))].join(", "))}</small></span>
        <span class="h-count">${total ? total + " " + (total === 1 ? "set" : "sets") : ""}${total && cmin ? " · " : ""}${cmin ? Math.round(cmin) + " min cardio" : ""}</span>
      </summary>
      <p class="h-long">${esc(longDate(date))}${exs.length ? " · " + exs.length + (exs.length === 1 ? " oefening" : " oefeningen") : ""}${(s.cardio || []).length ? " · " + s.cardio.length + " cardio" : ""}</p>
      <ul class="session-ex"></ul>${dayNote(date) ? `<p class="h-note" translate="no">✎ ${esc(dayNote(date))}</p>` : ""}
      <div class="h-share"><button class="pill" type="button" data-edit-day>${editDate === date ? "Sluiten" : "Aanpassen"}</button><button class="pill" type="button" data-share-day>Delen</button></div>`;
    det.querySelector("[data-share-day]").onclick = () => openShareSheet(date);
    det.querySelector("[data-edit-day]").onclick = () => { editDate = editDate === date ? null : date; renderStats(); };
    if (editDate === date){
      det.open = true;
      det.querySelector("ul").outerHTML = logEditor(date);
      wireLogEditor(det, date);
      body.appendChild(det);
      return;
    }
    const ul = det.querySelector("ul");
    exs.forEach(([k, e]) => {
      const li = document.createElement("li");
      li.innerHTML = `<span class="sx-name">${esc(e.name)}</span><span class="sx-sets"></span>`;
      const sets = li.querySelector(".sx-sets");
      e.sets.forEach(st => {
        const pill = document.createElement("span"); pill.className = "set-pill";
        pill.textContent = setText(st);
        const x = document.createElement("button"); x.type = "button"; x.textContent = "×";
        x.setAttribute("aria-label", `Verwijder ${setText(st)} bij ${e.name} op ${longDate(date)}`);
        x.onclick = () => removeSet(date, k, st.t);
        pill.appendChild(x); sets.appendChild(pill);
      });
      ul.appendChild(li);
    });
    (s.cardio || []).forEach(c => {
      const li = document.createElement("li");
      const from = [c.name, c.dev].filter(Boolean).join(" · ");
      li.innerHTML = `<span class="sx-name">${esc(c.type)}${from ? `<small translate="no">${esc(from)}</small>` : ""}</span><span class="sx-sets"><span class="set-pill">${esc(cardioParts(c)[1])}</span></span>${runDetail(c)}`;
      ul.appendChild(li);
    });
    body.appendChild(det);
    };
    body.parentElement.open || editDate === date ? draw() : later.push(draw);
  });
  closeMonth();
  $("logHits").textContent = q || f !== "all" ? (hits ? hits + (hits === 1 ? " training gevonden." : " trainingen gevonden.") : "Niets gevonden.") : "";
}

