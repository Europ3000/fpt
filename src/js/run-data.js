// ---------- Run details: what a running watch measures on top of time, distance and heart rate ----------
// A run from Garmin (through intervals.icu or a .fit file), Strava, .tcx or .gpx gets two extra objects in its cardio entry:
//   c.dyn = { tt, tm, el (s: timer, moving, elapsed), run, walk, idle (s), gap, best (s per km), vmax (km/u), w, wmax, cmax, step (m), vr (%), vo (cm),
//             gct (ms), down (m), load, te, ta, pc (performance condition at the end), temp, resp, f: 1 = the original file was read }
//   c.g   = { d (s per point), e (s at the end), p (s per km), h, c, w, pc }: the graphs, each at most RUN_PTS values as "a,b,,c" (empty = nothing measured)
// Objects and strings, no arrays: the sync merges them field by field. No positions: where you ran is not kept.
const RUN_PTS = 90;
const isRunSport = s => /^(Run|TrailRun|VirtualRun)$/.test(s || "");
const rd1 = v => Math.round(v * 10) / 10;
// Energy cost of running on a slope against flat ground (Minetti 2002): the distance as if it was flat.
function flatMetres(rec){
  const cost = g => { g = Math.max(-.3, Math.min(.3, g)); return (((((155.4 * g - 30.4) * g - 43.3) * g + 46.3) * g + 19.5) * g + 3.6) / 3.6; };
  const pts = rec.filter(r => r.d >= 0 && isFinite(r.alt));
  if (pts.length < 10) return 0;
  let from = pts[0], sum = 0;
  pts.forEach((r, i) => { const m = r.d - from.d; if (m >= 60 || i === pts.length - 1){ if (m > 0) sum += m * cost(m >= 20 ? (r.alt - from.alt) / m : 0); from = r; } });
  return sum;
}
// a = an activity as importActivity takes it, with a.run = the values above that the source gave and
// a.rec = its samples [{ t (s), d (m), v (m/s), h, c (steps per min), w, alt (m), pc }].
function runExtras(a){
  const o = {}, rec = (a.rec || []).filter(r => r.t >= 0), R = a.run || {};
  const put = (k, v, lo, hi, dec = 0) => { if (o[k] === undefined && typeof v === "number" && isFinite(v) && v >= lo && v <= hi) o[k] = Math.round(v * 10 ** dec) / 10 ** dec; };
  const vals = k => rec.map(r => r[k]).filter(v => typeof v === "number" && isFinite(v));
  const top = k => vals(k).reduce((m, v) => Math.max(m, v), 0), mean = k => { const l = vals(k).filter(v => v > 0); return l.length ? l.reduce((s, v) => s + v, 0) / l.length : 0; };
  ["tt", "tm", "el", "run", "walk", "idle"].forEach(k => put(k, R[k], k === "walk" || k === "idle" ? 0 : 1, 2e5));
  put("tm", a.moving_time, 1, 2e5); put("el", a.elapsed_time, 1, 2e5);
  if (!a.trainer) put("gap", R.gap, 120, 1200);
  const flat = a.trainer ? 0 : flatMetres(rec), secs = a.moving_time || a.elapsed_time;
  if (flat > 500) put("gap", secs / flat * 1000, 120, 1200);
  const vmax = a.max_speed || top("v");
  if (vmax > .5 && vmax < 12){ put("vmax", vmax * 3.6, 1, 45, 1); put("best", 1000 / vmax, 80, 2000); }
  put("w", a.average_watts || mean("w"), 1, 2000); put("wmax", a.max_watts || top("w"), 1, 3000);
  put("cmax", R.cmax || top("c"), 60, 300);
  put("step", R.step, .3, 3, 2); put("vr", R.vr, 1, 30, 1); put("vo", R.vo, 1, 30, 1); put("gct", R.gct, 100, 600);
  if (!a.trainer) put("down", R.down, 0, 2e4);
  put("load", R.load, 1, 2000); put("te", R.te, .1, 5, 1); put("ta", R.ta, .1, 5, 1); put("temp", R.temp, -40, 55); put("resp", R.resp, 5, 90);
  const pc = vals("pc"); if (pc.length) put("pc", pc[pc.length - 1], -20, 20);
  if (a.file) o.f = 1;
  return { dyn: o, g: runGraphs(rec) };
}
function runGraphs(rec){
  if (rec.length < 10) return null;
  const end = rec[rec.length - 1].t, d = Math.max(1, Math.ceil(end / RUN_PTS)), n = Math.ceil((end + 1) / d), g = { d, e: Math.round(end) };
  [["p", "v", v => v > .7 ? Math.round(1000 / v) : ""], ["h", "h", Math.round], ["c", "c", Math.round], ["w", "w", Math.round], ["pc", "pc", Math.round]].forEach(([k, f, out]) => {
    const sum = Array(n).fill(0), cnt = Array(n).fill(0);
    rec.forEach(r => { const v = r[f]; if (typeof v !== "number" || !isFinite(v) || (f !== "pc" && v <= 0)) return; const i = Math.floor(r.t / d); if (i < n){ sum[i] += v; cnt[i]++; } });
    if (cnt.filter(Boolean).length >= 5) g[k] = sum.map((s, i) => cnt[i] ? out(s / cnt[i]) : "").join(",");
  });
  return Object.keys(g).length > 2 ? g : null;
}
// The entry with the new details in it, or null when there is nothing new. What the original file said stays.
function withRunData(c, a){
  if (!isRunSport(a.sport_type)) return null;
  const x = runExtras(a), old = c.dyn || {}, out = Object.assign({}, c, { dyn: old.f && !a.file ? Object.assign({}, x.dyn, old) : Object.assign({}, old, x.dyn) });
  if (x.g && !(c.g && old.f && !a.file)) out.g = x.g;
  const hs = (a.rec || []).map(r => r.h).filter(v => v > 0), cs = (a.rec || []).map(r => r.c).filter(v => v > 60), avg = l => l.length ? l.reduce((s, v) => s + v, 0) / l.length : 0;
  const cad = a.average_cadence > 0 ? a.average_cadence * (a.average_cadence < 120 ? 2 : 1) : avg(cs);
  Object.entries({ km: a.distance / 1000, hr: a.average_heartrate || avg(hs), hrmax: a.max_heartrate || hs.reduce((m, v) => Math.max(m, v), 0), cad, kcal: a.calories, elev: a.trainer ? 0 : a.elevation })
    .forEach(([k, v]) => { if (c[k] == null && v > 0) out[k] = k === "km" ? Math.round(v * 100) / 100 : Math.round(v); });
  if (!Object.keys(out.dyn).length) delete out.dyn;
  return deepEq(out, c) ? null : out;
}
// Put a changed entry back in the log. Read at that moment: the log may have changed during a download.
function updateRun(date, t, fn){
  const s = log[date], c = s && (s.cardio || []).find(x => x.t === t), nw = c && fn(c);
  if (!nw) return false;
  log = Object.assign({}, log, { [date]: Object.assign({}, s, { cardio: s.cardio.map(x => x === c ? nw : x) }) });
  saveSession(date);
  return true;
}

// ---------- Showing it: under the run in the log and in Training ----------
const clockText = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), p = n => String(n).padStart(2, "0"); return h ? `${h}:${p(m)}:${p(s % 60)}` : `${m}:${p(s % 60)}`; };
const kmPace = s => paceText(s / 60) + "/km";
// key: [value of an entry, text, text of a difference]
const RUN_FORM = {
  w: [c => c.dyn && c.dyn.w, v => `${Math.round(v)} W`], cad: [c => c.cad, v => `${Math.round(v)} spm`], step: [c => c.dyn && c.dyn.step, v => `${fmt(Math.round(v * 100) / 100)} m`],
  vr: [c => c.dyn && c.dyn.vr, v => `${fmt(rd1(v))}%`], vo: [c => c.dyn && c.dyn.vo, v => `${fmt(rd1(v))} cm`], gct: [c => c.dyn && c.dyn.gct, v => `${Math.round(v)} ms`]
};
const RUN_FORM_NAMES = { w: "Gem. vermogen", cad: "Gem. cadans", step: "Staplengte", vr: "Verticale ratio", vo: "Verticale oscillatie", gct: "Grondcontacttijd" };
const runDiff = (k, d) => { const t = RUN_FORM[k][1](Math.abs(d)); return !/[1-9]/.test(t) ? "=" : (d > 0 ? "+" : "−") + t; };
// Average of your (at most) 8 runs before this one; from 2 runs on.
function runUsual(c, k){
  const l = Object.keys(log).flatMap(d => runsOf(d)).filter(x => x.t < c.t && RUN_FORM[k][0](x) > 0).sort((a, b) => a.t < b.t ? 1 : -1).slice(0, 8).map(RUN_FORM[k][0]);
  return l.length >= 2 ? l.reduce((s, v) => s + v, 0) / l.length : null;
}
const runOpen = new Set();   // open details stay open when the page is drawn again
document.addEventListener("toggle", e => { const k = e.target.dataset && e.target.dataset.rund; if (k) runOpen[e.target.open ? "add" : "delete"](k); }, true);
function runDetail(c){
  const y = c.dyn || {}; if (!c.dyn && !c.g) return "";
  let cmp = false;
  const row = (n, v, d) => v ? `<div class="why-lv"><span>${esc(n)}</span><b>${esc(v)}${d ? ` <small>${esc(d)}</small>` : ""}</b></div>` : "";
  const form = k => { const v = RUN_FORM[k][0](c); if (!(v > 0)) return ""; const u = runUsual(c, k); if (u) cmp = true; return row(RUN_FORM_NAMES[k], RUN_FORM[k][1](v), u ? runDiff(k, v - u) : ""); };
  const has = (v, f) => v == null ? "" : f(v), spd = c.km && c.min ? c.km / (c.min / 60) : null, sign = v => v > 0 ? "+" + v : v < 0 ? "−" + -v : "0";
  const parts = [
    ["Tempo en snelheid", row("Gemiddeld tempo", spd && kmPace(3600 / spd)) + row("Hellinggecorrigeerd tempo", has(y.gap, kmPace)) + row("Beste tempo", has(y.best, kmPace)) + row("Gemiddelde snelheid", spd && `${fmt(rd1(spd))} km/u`) + row("Hoogste snelheid", has(y.vmax, v => `${fmt(v)} km/u`))],
    ["Tijd", row("Totale tijd", has(y.tt, clockText)) + row("Tijd in beweging", has(y.tm, clockText)) + row("Verstreken tijd", has(y.el, clockText)) + row("Rentijd", has(y.run, clockText)) + row("Wandeltijd", y.walk ? clockText(y.walk) : "") + row("Inactieve tijd", has(y.idle, clockText))],
    ["Hartslag", row("Gem. hartslag", has(c.hr, v => `${v} bpm`)) + row("Hoogste hartslag", has(c.hrmax, v => `${v} bpm`))],
    ["Vermogen", form("w") + row("Hoogste vermogen", has(y.wmax, v => `${v} W`))],
    ["Loopdynamiek", form("cad") + row("Hoogste cadans", has(y.cmax, v => `${v} spm`)) + ["step", "vr", "vo", "gct"].map(form).join("")],
    ["Belasting", row("Trainingsbelasting", has(y.load, String)) + row("Aeroob trainingseffect", has(y.te, fmt)) + row("Anaeroob trainingseffect", has(y.ta, fmt)) + row("Prestatieconditie", has(y.pc, sign)) + row("Ademhaling", has(y.resp, v => `${v}/min`))],
    ["Hoogte en weer", row("Totale stijging", has(c.elev, v => `${v} m`)) + row("Totale daling", has(y.down, v => `${v} m`)) + row("Temperatuur", has(y.temp, v => `${v} °C`))]
  ].filter(x => x[1]).map(([h, b]) => `<div class="rd-part"><h4>${esc(h)}</h4>${b}</div>`).join("");
  return `<details class="why rd" data-rund="${esc(c.t)}"${runOpen.has(c.t) ? " open" : ""}><summary>Loopgegevens</summary><div class="why-body"><div class="rd-parts">${parts}</div>
    ${cmp ? `<p class="note">Het kleine getal is het verschil met het gemiddelde van je vorige loopjes.</p>` : ""}${runCharts(c)}</div></details>`;
}
const RUN_GRAPHS = { p: ["Tempo", v => kmPace(v)], h: ["Hartslag", v => `${v} bpm`], c: ["Cadans", v => `${v} spm`], w: ["Vermogen", v => `${v} W`], pc: ["Prestatieconditie", v => v > 0 ? "+" + v : String(v).replace("-", "−")] };
const runSeries = s => String(s || "").split(",").map(x => x === "" ? null : +x);
function runCharts(c){
  const g = c.g; if (!g) return "";
  return Object.entries(RUN_GRAPHS).filter(([k]) => g[k]).map(([k, [name, text]]) => {
    const v = runSeries(g[k]), ok = v.filter(x => x != null), sorted = ok.slice().sort((a, b) => a - b), W = 320, H = 96, top = 6, bot = 80, L = 44;
    if (ok.length < 2) return "";
    // a stop or a few steps of walking must not flatten the rest of the line
    let lo = k === "pc" ? Math.min(-5, sorted[0]) : k === "p" ? sorted[0] : sorted[Math.floor(ok.length * .03)], hi = k === "pc" ? Math.max(5, sorted[ok.length - 1]) : k === "p" ? sorted[Math.ceil((ok.length - 1) * .97)] : sorted[ok.length - 1];
    if (hi - lo < 4){ lo -= 2; hi += 2; }
    const x = i => L + i / Math.max(1, v.length - 1) * (W - L - 4), y = n => { const f = (Math.max(lo, Math.min(hi, n)) - lo) / (hi - lo); return k === "p" ? top + f * (bot - top) : bot - f * (bot - top); };
    let d = "", pen = false; v.forEach((n, i) => { if (n == null){ pen = false; return; } d += (pen ? "L" : "M") + x(i).toFixed(1) + "," + y(n).toFixed(1); pen = true; });
    const avg = { p: c.km && c.min ? c.min * 60 / c.km : null, h: c.hr, c: c.cad, w: (c.dyn || {}).w, pc: 0 }[k], short = n => k === "p" ? paceText(n / 60 * (isImp() ? MI : 1)) : String(n);
    const end = clockText(g.e), base = avg == null || avg < lo || avg > hi ? "" : `<line class="rd-avg" x1="${L}" x2="${W - 4}" y1="${y(avg).toFixed(1)}" y2="${y(avg).toFixed(1)}"/>`;
    return `<figure class="rd-fig"><figcaption><b>${esc(name)}</b><span class="rd-at" aria-hidden="true"></span></figcaption>
      <svg class="rd-svg" viewBox="0 0 ${W} ${H}" data-k="${k}" data-v="${g[k]}" data-d="${+g.d}" role="img" aria-label="${esc(tr(name))}: ${esc(text(k === "p" ? hi : lo))} – ${esc(text(k === "p" ? lo : hi))}">
      <line class="c-grid" x1="${L}" x2="${W - 4}" y1="${top}" y2="${top}"/><line class="c-grid" x1="${L}" x2="${W - 4}" y1="${bot}" y2="${bot}"/>
      <text class="c-axis" x="${L - 6}" y="${top + 6}" text-anchor="end">${short(k === "p" ? lo : hi)}</text><text class="c-axis" x="${L - 6}" y="${bot + 2}" text-anchor="end">${short(k === "p" ? hi : lo)}</text>
      ${base}<path class="c-line thin" d="${d}"/><line class="c-cross" x1="0" x2="0" y1="${top}" y2="${bot}" visibility="hidden"/>
      <text class="c-axis" x="${L}" y="${H - 2}">0:00</text><text class="c-axis" x="${W - 4}" y="${H - 2}" text-anchor="end">${end}</text></svg></figure>`;
  }).join("");
}
// Point at a graph (or drag a finger over it) to read the value at that moment.
function runPoint(e){
  const s = e.target.closest && e.target.closest(".rd-svg"); if (!s) return;
  const v = runSeries(s.dataset.v), r = s.getBoundingClientRect(), px = (e.clientX - r.left) * 320 / r.width, i = Math.max(0, Math.min(v.length - 1, Math.round((px - 44) / 272 * (v.length - 1))));
  const cross = s.querySelector(".c-cross"), x = 44 + i / Math.max(1, v.length - 1) * 272;
  cross.setAttribute("x1", x); cross.setAttribute("x2", x); cross.setAttribute("visibility", "visible");
  s.closest("figure").querySelector(".rd-at").textContent = `${clockText(i * s.dataset.d)} · ${v[i] == null ? "–" : RUN_GRAPHS[s.dataset.k][1](v[i])}`;
}
document.addEventListener("pointermove", runPoint); document.addEventListener("pointerdown", runPoint);

// ---------- Analytics → Cardio: your running form over the last 4 weeks ----------
function runFormHtml(){
  const span = (a, b) => Object.keys(log).filter(d => daysAgo(d) >= a && daysAgo(d) < b).flatMap(d => runsOf(d)), now = span(0, 28), was = span(28, 56);
  const avg = (l, k) => { const v = l.map(RUN_FORM[k][0]).filter(x => x > 0); return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null; };
  const rows = Object.keys(RUN_FORM).map(k => { const a = avg(now, k), b = avg(was, k); return a ? `<div class="why-lv"><span>${esc(RUN_FORM_NAMES[k])}</span><b>${esc(RUN_FORM[k][1](a))}${b ? ` <small>${esc(runDiff(k, a - b))}</small>` : ""}</b></div>` : ""; }).join("");
  return rows ? `<h4>Je looptechniek ${proTag("run")}</h4>${rows}<p class="note">Gemiddelde van je loopjes in de laatste 4 weken. Het kleine getal is het verschil met de 4 weken ervoor.</p>` : "";
}
