// ---------- Analytics extras: calendar, body map, records, body weight ----------
let calMonth = today().slice(0, 7);   // "2026-10"

// ---------- Calendar colours: one colour per kind of training, done (filled) and planned (outlined) ----------
const TRAIN_KINDS = {
  strength: ["Kracht", "#f97316"], cardio: ["Cardio", "#2563eb"], core: ["Core", "#16a34a"], flex: ["Mobiliteit en yoga", "#eab308"],
  class: ["Groepslessen", "#ec4899"], ...(KINE_KEEP ? { kine: ["Kinetherapie", "#dc2626"] } : {}), mind: ["Meditatie", "#8b5cf6"]
};
function kindOf(sc){
  if (!sc) return "strength";
  if (sc.kine && KINE_KEEP) return "kine";
  if (sc.mind) return "mind";
  if (sc.crd) return "cardio";
  if (sc.id === "core") return "core";
  if (sc.id === "mobility" || sc.id === "yoga" || sc.lv) return "flex";
  if (sc.cls) return "class";
  return "strength";
}
const schemeByName = name => allSchemes().find(x => x.name === name) || null;
// Kinds of a logged day: from the day labels, plus cardio when a cardio sport was logged (also after your sets)
// or when the day holds nothing but cardio. Class lessons and Hyrox keep the colour of their routine.
function dayKinds(iso){
  const d = log[iso]; if (!d) return [];
  const kind = name => name === "Cardio" && !schemeByName(name) ? "cardio" : kindOf(schemeByName(name));   // "Cardio · Zwemmen": imported without a fitting routine
  const k = [...new Set((d.days || []).map(l => kind(splitLabel(l)[0])))];
  const c = d.cardio || [];
  if (c.length && !k.includes("cardio") && (!k.length || c.some(e => CARDIO_SPORTS.has(e.type)))) k.push("cardio");
  return k;
}
// ---------- Fixed week schedule: a scheme (day) per weekday, repeating every 1 to 4 weeks ----------
// prefs.weekMap = { n: weeks in the cycle, start: Monday of week 1, s: { "week.weekday": slot } }; no key = rest.
// A slot is "*" (the next day of your scheme), "id:3" (that day of that scheme) or "id:n" (the next day of that scheme).
// An object (not arrays) so the sync merges each day apart.
const wmOn = () => !!(prefs.weekMap && prefs.weekMap.n);
function wmWeek(iso){
  const m = prefs.weekMap, k = Math.round((new Date(weekOf(iso) + "T12:00") - new Date(m.start + "T12:00")) / 6048e5);
  return ((k % m.n) + m.n) % m.n;
}
// A rehab program the Android app does not have counts as rest there (never as the next strength training); what comes after it stays.
function wmGet(w, wd){
  const s = prefs.weekMap.s || {}, k = w + "." + wd, v = s[k] || "";
  if (KINE_KEEP) return v;
  const second = k.endsWith("+"), main = second ? s[k.slice(0, -1)] : v, x = second ? v : s[k + "+"];
  if (!kineHid(main)) return kineHid(v) ? "" : v;
  const other = !second && x && !kineHid(x) && findScheme(x);
  return other ? slotOf(other) : "";
}
// What is planned on a date: null without a fixed schedule, else the slot ("" = rest).
const wmSlot = iso => wmOn() ? wmGet(wmWeek(iso), wdOf(iso)) : null;
function wmParse(v){
  if (!v || v === "*") return null;
  const i = v.lastIndexOf(":"), s = findScheme(v.slice(0, i)), d = v.slice(i + 1);
  return s && (d === "n" || s.days[+d]) ? { scheme: s, day: d === "n" ? "n" : +d } : null;
}
// Is this date a training day of your plan?
const isPlanDate = iso => { const v = wmSlot(iso); return v === null ? (prefs.planDays || []).includes(wdOf(iso)) : !!v; };
// Trainings planned in the current week of the cycle.
const planCount = () => wmOn() ? WD.filter((_, i) => wmGet(wmWeek(today()), i)).length : (prefs.planDays || []).length;
// Keep planDays (used for the running plan and the counts) in step with the fixed schedule.
function wmSync(){
  const m = prefs.weekMap, days = WD.map((_, i) => i).filter(i => Array.from({ length: m.n }, (_, w) => (m.s || {})[w + "." + i]).some(Boolean));
  prefs.planDays = days;
  const tot = Object.keys(m.s || {}).filter(k => !k.endsWith("+") && +k.split(".")[0] < m.n && m.s[k]).length;
  if (tot) prefs.daysPerWeek = Math.min(7, Math.max(1, Math.round(tot / m.n)));
}
// Planned sessions from today on: your training days, the next days of your scheme in turn, and what follows them.
// With a fixed week schedule a day can also hold a set day of any scheme.
function plannedSessions(untilIso, max = 400){
  const plan = prefs.planDays || []; if (!plan.length && !wmOn()) return [];
  const cur = scheme(), main = (isAddon(cur) || cur.cls) && comboHome() ? comboHome() : cur;
  let idx = main.id === cur.id ? (inWorkout() ? (view.day + 1) % main.days.length : (nextDayIndex(main) || { idx: view.day }).idx) : nextHomeDay(main);
  const next = {};   // "next day" per other scheme
  const out = [];
  for (let d = today(); d <= untilIso && out.length < max; d = addDays(d, 1)){
    const slot = wmSlot(d);
    if (!(slot === null ? plan.includes(wdOf(d)) : slot) || (d === today() && (log[d] || inWorkout()))) continue;
    const fx = wmParse(slot);
    if (fx && (fx.scheme.id !== main.id || fx.day !== "n")){
      let day = fx.day;
      if (day === "n"){
        const s = fx.scheme;
        if (next[s.id] == null) next[s.id] = (nextDayIndex(s) || { idx: 0 }).idx;
        day = next[s.id]; if (!s.stay) next[s.id] = (day + 1) % s.days.length;
      }
      out.push({ date: d, scheme: fx.scheme, day, addon: afterOf(fx.scheme, day, d), fixed: true });
      continue;
    }
    out.push({ date: d, scheme: main, day: idx, addon: afterOf(main, idx, d) });
    if (!main.stay) idx = (idx + 1) % main.days.length;
  }
  return out;
}
// One square per day of the past year (a column is a week, Monday on top). The colour is the kind of training, as in
// the planning; a stronger shade = more sets or more minutes (3 minutes of cardio count as one set, see HEAT_KEY).
const HEAT_KEY = ["Tot 7 sets of 23 min cardio", "8–15 sets of 24–47 min cardio", "16–23 sets of 48–71 min cardio", "24 sets of 72 min cardio of meer"];
const heatLevel = load => load < 8 ? 1 : load < 16 ? 2 : load < 24 ? 3 : 4;
// ISO week number (week 1 holds the first Thursday of the year)
function isoWeek(iso){
  const d = new Date(iso + "T12:00"); d.setDate(d.getDate() + 3 - (d.getDay() + 6) % 7);
  const j = new Date(d.getFullYear(), 0, 4, 12);
  return 1 + Math.round(((d - j) / 864e5 - 3 + (j.getDay() + 6) % 7) / 7);
}
// Year overview: one column per week (Monday on top), the week number above it (every other week, this week always)
// and the month below the week in which it starts.
function renderHeat(){
  const t = today(), yr = t.slice(0, 4), jan = yr + "-01-01", dec = yr + "-12-31";
  const first = weekOf(jan), nowW = weekOf(t); let html = "", n = 0, idx = 0, nowIdx = 0;
  const used = {};   // days per kind of training
  for (let w = first; w <= dec; w = addDays(w, 7)) if (w === nowW) nowIdx = idx++; else idx++;
  const cols = idx; idx = 0;
  for (let w = first; w <= dec; w = addDays(w, 7), idx++){
    const wk = isoWeek(addDays(w, 3)), now = w === nowW, last = idx === cols - 1, tail = idx >= cols - 2 ? " end" : "";
    // Every other week number is only shown in the enlarged view.
    html += `<b class="hw${idx % 2 === nowIdx % 2 ? "" : " alt"}${now ? " now" : ""}${last ? " end" : ""}" aria-hidden="true">${wk}</b>`;
    let mon = "";
    for (let i = 0; i < 7; i++){
      const d = addDays(w, i);
      if (d < jan || d > dec){ html += `<i class="x"></i>`; continue; }
      if (d.slice(8) === "01") mon = d;
      const s = log[d];
      if (!s){ html += "<i></i>"; continue; }
      n++;
      const load = Object.values(s.ex || {}).reduce((a, e) => a + e.sets.length, 0) + (s.cardio || []).reduce((a, c) => a + (c.min || 0) / 3, 0);
      let kinds = dayKinds(d); if (!kinds.length) kinds = ["strength"];
      kinds.forEach(k => used[k] = (used[k] || 0) + 1);
      html += `<i class="l${heatLevel(load)}${kindSplit(kinds)}"${kindVars(kinds)}></i>`;
    }
    html += mon ? `<b class="hm${tail}" aria-hidden="true">${esc(dateText(new Date(mon + "T12:00"), { month: "short" }).replace(".", ""))}</b>` : "<b></b>";
  }
  $("heatYear").textContent = yr;
  $("heat").innerHTML = html; $("heat").hidden = $("heatCap").hidden = $("heatTitle").hidden = $("heatKinds").hidden = $("heatWrap").hidden = !n;
  // The shade key is drawn in the colour you trained most.
  const kinds = Object.keys(used).sort((a, b) => used[b] - used[a]), vars = kindVars(kinds.slice(0, 1));
  $("heatCap").innerHTML = `<span>${n === 1 ? "1 trainingsdag dit jaar" : `${n} trainingsdagen dit jaar`}</span><span class="heat-key"><span>minder</span>${HEAT_KEY.map((_, i) => `<i class="l${i + 1}"${vars}></i>`).join("")}<span>meer</span></span>`
    + `<span class="heat-levels">${HEAT_KEY.map((txt, i) => `<span><i class="l${i + 1}"${vars}></i><span>${txt}</span></span>`).join("")}</span>`;
  $("heatKinds").innerHTML = kinds.map(k => `<span><i style="--c1:${TRAIN_KINDS[k][1]}"></i><span>${esc(TRAIN_KINDS[k][0])}</span></span>`).join("");
}
// A tap on the year overview enlarges it around the spot you tapped (it then scrolls sideways); another tap shrinks
// it. With the keyboard it starts at this week.
function toggleHeatZoom(e){
  const wrap = $("heatWrap"), heat = $("heat"), tap = e && e.detail ? e.clientX : null, old = heat.getBoundingClientRect();
  const at = tap == null ? null : (tap - old.left) / old.width;
  const on = wrap.classList.toggle("zoom");
  wrap.setAttribute("aria-pressed", on);
  if (!on) return;
  if (at == null) return heat.querySelector(".hw.now").scrollIntoView({ block: "nearest", inline: "center" });
  const big = heat.getBoundingClientRect(), view = wrap.getBoundingClientRect();
  wrap.scrollBy(big.left + at * big.width - (view.left + view.width / 2), 0);
}
function renderCalendar(){
  const dates = new Set(Object.keys(log));
  const [y, m] = calMonth.split("-").map(Number);
  const first = new Date(y, m - 1, 1, 12), days = new Date(y, m, 0).getDate();
  const offset = (first.getDay() + 6) % 7;
  $("calTitle").textContent = dateText(first, { month: "long", year: "numeric" }).replace(/^./, c => c.toUpperCase());
  let html = ["ma","di","wo","do","vr","za","zo"].map(d => `<span class="cal-h">${d}</span>`).join("");
  for (let i = 0; i < offset; i++) html += `<span></span>`;
  let inMonth = 0;
  const lastIso = `${y}-${String(m).padStart(2, "0")}-${String(days).padStart(2, "0")}`;
  const planned = plannedMap(lastIso), wkEnd = addDays(wkMonday, 6);
  const used = new Set(), states = new Set();
  for (let d = 1; d <= days; d++){
    const iso = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const info = dayInfo(iso, planned), st = info.state, run = st !== "done" && runOn(iso); if (st === "done") inMonth++;
    // A run day on a day without other training looks like a planned cardio day.
    if (run && st === "free") states.add("planned");
    if (run && !info.kinds.includes("cardio")) info.kinds = info.kinds.concat("cardio");
    info.kinds.forEach(k => used.add(k)); if (st !== "free") states.add(st === "today" ? "planned" : st);
    const goal = goalsOn(iso).length; if (goal) states.add("goal");
    const cls = `cal-d${st === "done" ? " on" : st === "planned" || st === "today" || run ? " plan" : st === "missed" ? " missed" : ""}${kindSplit(info.kinds)}${iso === today() ? " now" : ""}${iso === selDate ? " sel" : ""}${iso >= wkMonday && iso <= wkEnd ? " inwk" : ""}${goal ? " goal" : ""}${run ? " run" : ""}`;
    const label = [info.label, run ? `${run.name} · ${fmt(run.km)} km` : ""].filter(Boolean).join(" + ");
    html += `<button type="button" class="${cls}" data-date="${iso}"${kindVars(info.kinds)} title="${esc(label ? shortDate(iso) + ": " + label : shortDate(iso))}">${d}</button>`;
  }
  $("cal").innerHTML = html;
  $("calLegend").innerHTML = [...used].map(k => `<span><i style="--c1:${TRAIN_KINDS[k][1]}"></i>${esc(TRAIN_KINDS[k][0])}</span>`).join("")
    + (states.has("planned") ? `<span><i class="dash"></i>Gepland</span>` : "")
    + (states.has("missed") ? `<span><i class="lg-miss"></i>Gemist</span>` : "") + (states.has("goal") ? `<span><b aria-hidden="true">🎯</b>Doel</span>` : "");
  const mGoals = (prefs.goals || []).filter(g => g.date && g.date.slice(0, 7) === calMonth).sort((a, b) => a.date < b.date ? -1 : 1);
  $("calGoals").innerHTML = mGoals.map(g => { const ev = goalEval(g); return `<div class="pl-row goal-row"><b>${esc(dateText(new Date(g.date + "T12:00"), { weekday: "short", day: "numeric", month: "short" }))}</b><span><span aria-hidden="true">🎯</span> ${esc(goalLabel(g.name))} · ${esc(ev.targetText)}${ev.done ? " ✓" : ""}</span></div>`; }).join("");
  $("cal").querySelectorAll("[data-date]").forEach(b => b.onclick = () => selectDay(b.dataset.date, "cal"));
  $("calDetail").innerHTML = selFrom === "cal" && selDate.slice(0, 7) === calMonth ? dayDetail(selDate) : "";
  wireDayDetail($("calDetail"));
  const next = plannedSessions(addDays(today(), 28), 8);
  // Planned trainings and goal dates, in date order
  const rows = next.map(p => {
    const k = kindOf(p.scheme), when = dateText(new Date(p.date + "T12:00"), { weekday: "short", day: "numeric", month: "short" });
    return { date: p.date, html: `<div class="pl-row" style="--c1:${TRAIN_KINDS[k][1]}"><b>${esc(p.date === today() ? "Vandaag" : when)}</b><span>${esc(p.scheme.days[p.day].name)} · ${esc(p.scheme.name.replace(/^Programma: /, ""))}</span>${p.addon ? `<small>${esc(`Daarna: ${p.addon.name}`)}</small>` : ""}</div>` };
  }).concat(Array.from({ length: 29 }, (_, i) => addDays(today(), i)).map(iso => [iso, runOn(iso)]).filter(x => x[1]).slice(0, 8).map(([iso, r]) => ({ date: iso,
    html: `<div class="pl-row" style="--c1:${TRAIN_KINDS.cardio[1]}"><b>${esc(iso === today() ? "Vandaag" : dateText(new Date(iso + "T12:00"), { weekday: "short", day: "numeric", month: "short" }))}</b><span><span aria-hidden="true">🏃</span> <span>${esc(r.name)}</span> · ${fmt(r.km)} km</span></div>` }))).concat((prefs.goals || []).filter(g => g.date && g.date >= today() && g.date <= addDays(today(), 60) && !goalEval(g).done).map(g => ({ date: g.date,
    html: `<div class="pl-row goal-row"><b>${esc(dateText(new Date(g.date + "T12:00"), { weekday: "short", day: "numeric", month: "short" }))}</b><span><span aria-hidden="true">🎯</span> ${esc(goalLabel(g.name))} · ${esc(goalEval(g).targetText)}</span></div>` })))
    .sort((x, y) => x.date < y.date ? -1 : x.date > y.date ? 1 : 0);
  const planOpen = !!prefs.planListOpen;
  $("planList").hidden = !planOpen; $("planToggle").setAttribute("aria-expanded", planOpen);
  $("planToggle").querySelector(".chev").textContent = planOpen ? "▾" : "▸";
  const heatOpen = !!prefs.heatOpen;
  $("heatBody").hidden = !heatOpen; $("heatToggle").setAttribute("aria-expanded", heatOpen);
  $("heatToggle").querySelector(".chev").textContent = heatOpen ? "▾" : "▸";
  $("heatToggle").onclick = () => { prefs.heatOpen = !heatOpen; savePrefs(); renderCalendar(); };
  $("planCount").textContent = rows.length ? `(${rows.length})` : "";
  $("planToggle").onclick = () => { prefs.planListOpen = !planOpen; savePrefs(); renderCalendar(); };
  $("planList").innerHTML = rows.length ? rows.map(r => r.html).join("") : `<p class="note">Nog niets gepland. Kies je trainingsdagen in Weekplanning.</p>`;
  // Streak: weeks in a row with at least one training (this week counts once you trained in it).
  const weeks = new Set([...dates].map(weekOf));
  let w = weekOf(today()); if (!weeks.has(w)) w = addDays(w, -7);
  let streak = 0; while (weeks.has(w)){ streak++; w = addDays(w, -7); }
  let best = 0, run = 0, prevW = "";
  [...weeks].sort().forEach(x => { run = prevW && addDays(prevW, 7) === x ? run + 1 : 1; best = Math.max(best, run); prevW = x; });
  $("streak").innerHTML = `<b>${streak}</b> ${streak === 1 ? "week" : "weken"} op rij getraind · langste reeks ${best} ${best === 1 ? "week" : "weken"} · ${inMonth} ${inMonth === 1 ? "training" : "trainingen"} deze maand`;
  renderHeat();
}

// Anatomical front and back figure. Shapes are drawn for the left half and mirrored; each muscle is a
// smooth closed curve through its points. Coloured by sets in the last 7 days. A group may have several
// shapes (the heads of a muscle); the deltoids also light up for exercises that only list "Schouders".
const BM_SILHOUETTE = [[92,44],[91,56],[82,62],[66,67],[54,72],[45,82],[41,96],[40,114],[38,134],[35,150],[33,166],[30,186],[27,206],[24,222],[20,234],[21,248],[27,254],[32,248],[33,236],[36,222],[42,202],[48,182],[52,164],[56,146],[59,128],[62,112],
  [64,126],[67,146],[71,166],[70,184],[66,202],[62,222],[60,248],[62,276],[66,298],[64,314],[61,334],[63,356],[67,376],[66,392],[62,402],[66,408],[86,408],[89,398],[87,380],[89,358],[91,336],[90,316],[92,300],[95,276],[97,256],[100,238]];
const BM_FRONT = [
  ["Trapezius",[[91,54],[84,60],[70,65],[58,70],[70,71],[84,67],[92,62]]],
  ["Nek",[[91,44],[89,49],[93,58],[97,64],[99,61],[95,51]]],
  ["Borst",[[98,72],[86,70],[72,72],[64,80],[61,94],[66,106],[78,112],[92,112],[99,104]]],
  ["Serratus",[[65,108],[63,118],[66,130],[72,128],[74,116],[70,110]]],
  ["Schuine buikspieren",[[76,114],[75,128],[68,136],[69,150],[71,166],[72,182],[78,196],[86,198],[87,180],[86,150],[85,124],[81,115]]],
  ["Voorkant schouders",[[66,70],[56,73],[50,82],[50,96],[54,106],[59,100],[63,88],[68,78]]],
  ["Zijkant schouders",[[52,74],[45,82],[41,96],[42,110],[47,112],[50,98],[51,84]]],
  ["Biceps",[[52,110],[46,118],[44,134],[46,146],[50,150],[55,142],[57,126],[56,114]]],
  ["Onderarmen",[[40,152],[36,164],[33,184],[30,204],[34,208],[38,190],[42,170],[44,157]]],
  ["Onderarmen",[[50,152],[46,162],[42,182],[37,204],[40,210],[45,192],[50,172],[54,157]]],
  ["Quadriceps",[[65,242],[62,258],[63,278],[66,294],[71,298],[73,276],[72,254],[69,243]]],
  ["Quadriceps",[[77,220],[73,238],[74,262],[77,286],[82,292],[86,282],[87,256],[84,232]]],
  ["Quadriceps",[[91,262],[87,276],[86,292],[89,300],[94,294],[94,278]]],
  ["Adductoren",[[96,232],[90,238],[89,252],[91,264],[95,258],[98,246]]],
  ["Abductoren",[[70,198],[64,208],[61,224],[62,240],[67,236],[72,218],[75,204]]],
  ["Heupbuigers",[[78,200],[75,206],[81,214],[90,224],[96,230],[97,222],[90,212],[83,203]]],
  ["Scheenbeen",[[70,314],[67,330],[69,352],[72,370],[75,366],[75,344],[74,322]]],
  ["Kuiten",[[86,316],[81,330],[82,350],[86,362],[89,350],[90,330]]],
  ["Kuiten",[[65,318],[62,334],[64,350],[67,338]]],
  ["Voeten en enkels",[[69,388],[65,399],[67,405],[84,405],[86,397],[85,386]]]
];
const BM_ABS = [[88.5,114,10.5,18],[88.5,134,10.5,18],[88.5,154,10.5,18],[88.5,174,10.5,24]];   // x, y, w, h of the left column
const BM_BACK = [
  ["Rotator cuff",[[78,82],[68,86],[63,96],[66,106],[73,108],[78,98],[82,88]]],
  ["Bovenrug",[[88,96],[80,102],[74,110],[66,112],[68,120],[80,122],[90,118],[93,108]]],
  ["Lats",[[64,116],[65,132],[68,150],[72,166],[80,180],[90,190],[92,174],[91,150],[92,130],[86,124],[74,122]]],
  ["Onderrug",[[99,128],[94,132],[92,150],[92,176],[93,196],[99,204]]],
  ["Achterkant schouders",[[62,70],[54,74],[48,84],[48,98],[53,106],[58,98],[62,86],[68,77]]],
  ["Zijkant schouders",[[52,74],[45,82],[41,96],[42,110],[47,112],[50,98],[51,84]]],
  ["Triceps",[[48,106],[43,116],[41,132],[44,144],[48,138],[50,122]]],
  ["Triceps",[[56,106],[51,114],[49,130],[50,146],[54,150],[57,138],[58,118]]],
  ["Onderarmen",[[44,152],[38,164],[34,184],[30,206],[36,212],[42,192],[48,172],[54,156]]],
  ["Abductoren",[[82,194],[72,196],[67,204],[65,216],[70,221],[80,212],[88,204]]],
  ["Billen",[[99,208],[88,206],[76,212],[67,224],[66,242],[74,254],[88,256],[99,250]]],
  ["Hamstrings",[[68,258],[63,272],[64,290],[70,302],[76,294],[77,272],[74,259]]],
  ["Hamstrings",[[84,259],[80,270],[80,290],[84,304],[90,300],[93,280],[93,263]]],
  ["Kuiten",[[68,314],[63,328],[63,346],[68,358],[74,350],[76,330],[74,316]]],
  ["Kuiten",[[84,314],[78,320],[78,340],[82,360],[88,354],[90,334],[89,318]]],
  ["Kuiten",[[71,362],[69,372],[73,384],[82,386],[86,374],[84,364],[78,360]]],
  ["Voeten en enkels",[[70,392],[66,400],[68,405],[84,405],[86,398],[84,391]]]
];
// Left half of the trapezius kite, from the top of the spine out to the shoulder and back to the spine
const BM_TRAPS = [[100,38],[95,40],[92,50],[90,58],[78,63],[64,68],[58,72],[70,76],[82,82],[88,94],[92,108],[96,120],[100,128]];
const BM_KNEES = ["M73,304Q79,311 86,304", "M114,304Q121,311 127,304"];
const BM_SHOULDERS = new Set(["Voorkant schouders", "Zijkant schouders", "Achterkant schouders"]);

// Smooth closed (or open) curve through points (Catmull-Rom → cubic Bézier).
function smoothPath(pts, closed = true){
  const n = pts.length, P = i => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < (closed ? n : n - 1); i++){
    const [p0, p1, p2, p3] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
    d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0]},${p2[1]}`;
  }
  return d + (closed ? "Z" : "");
}
const mirror = pts => pts.map(([x, y]) => [200 - x, y]);

// With `pick` it only serves to choose a muscle: no sets, info line or colour key.
function bodyMapSvg(mus, pick){
  const tip = (grp, v) => pick ? esc(grp) : `${esc(grp)}: ${fmt(Math.round(v * 2) / 2)} sets`;
  const lvl = v => !v ? 0 : v < 5 ? 1 : v < 10 ? 2 : v <= 20 ? 3 : 4;
  const shape = (grp, d) => {
    const v = mus[grp] || 0, also = BM_SHOULDERS.has(grp) ? ` data-also="Schouders"` : "";
    return `<path class="bm l${lvl(v)}" data-g="${esc(grp)}"${also} d="${d}"><title>${tip(grp, v)}</title></path>`;
  };
  const sil = smoothPath(BM_SILHOUETTE.concat(mirror(BM_SILHOUETTE).reverse().slice(1)), true);
  const traps = smoothPath(BM_TRAPS.concat(mirror(BM_TRAPS).reverse().slice(1, -1)));
  const figure = (front, dx) => {
    let g = `<g transform="translate(${dx} 0)"><path class="bm-sil" d="${sil}"/><ellipse class="bm-sil" cx="100" cy="26" rx="14" ry="18"/>`;
    if (!front) g += shape("Trapezius", traps);
    (front ? BM_FRONT : BM_BACK).forEach(([grp, pts]) => { g += shape(grp, smoothPath(pts)) + shape(grp, smoothPath(mirror(pts))); });
    if (front){
      const v = mus["Buikspieren"] || 0;
      BM_ABS.forEach(([x, y, w, h]) => {
        [x, 200 - x - w].forEach(xx => { g += `<rect class="bm l${lvl(v)}" data-g="Buikspieren" x="${xx}" y="${y}" width="${w}" height="${h}" rx="4"><title>${tip("Buikspieren", v)}</title></rect>`; });
      });
      g += BM_KNEES.map(d => `<path class="bm-line" d="${d}"/>`).join("");
    }
    return g + `<text class="bm-label" x="100" y="432" text-anchor="middle">${front ? "Voorkant" : "Achterkant"}</text></g>`;
  };
  return `<svg viewBox="0 0 410 442" role="img" aria-label="${pick ? "Kies per spier" : "Spierkaart: gekleurd naar aantal sets per spiergroep in de laatste 7 dagen"}">${figure(true, 0)}${figure(false, 210)}</svg>${pick ? "" : `
    <p class="bm-info" id="bmInfo">Tik op een spier voor het aantal sets.</p>
    <div class="bm-legend"><span><i class="bm l0"></i>0</span><span><i class="bm l1"></i>1–4</span><span><i class="bm l2"></i>5–9</span><span><i class="bm l3"></i>10–20</span><span><i class="bm l4"></i>20+</span></div>`}`;
}
// The muscle tapped on the map or in the list below it: outlined on the map with the rest faded, its sets in the info line.
let musOpen = "", musPick = null;
function markMuscle(map, g){
  map.querySelectorAll(".bm.sel").forEach(x => x.classList.remove("sel"));
  const hit = g ? [...map.querySelectorAll(`svg [data-g="${CSS.escape(g)}"], svg [data-also="${CSS.escape(g)}"]`)] : [];
  // drawn last, so the outline lies on top of its neighbours
  hit.forEach(x => { x.classList.add("sel"); x.parentNode.appendChild(x); });
  map.classList.toggle("has-sel", hit.length > 0);
  map.dataset.sel = g || "";
}
function showMuscle(g, mus){
  markMuscle($("bodyMap"), g);
  if (!g){ $("bmInfo").textContent = "Tik op een spier voor het aantal sets."; return; }
  const v = mus[g] || 0;
  $("bmInfo").innerHTML = `<b>${esc(g)}</b>: ${fmt(Math.round(v * 2) / 2)} sets in de laatste 7 dagen${v >= 10 && v <= 20 ? " · goed" : v > 20 ? " · veel" : v ? " · mag meer" : ""}`;
}
// Tap a muscle to select it, tap it again to let go.
function wireBodyMap(mus){
  musPick = null;
  $("bodyMap").classList.remove("has-sel"); $("bodyMap").dataset.sel = "";
  $("bodyMap").querySelectorAll("svg [data-g]").forEach(el => el.addEventListener("click", () => {
    const g = $("bodyMap").dataset.sel === el.dataset.g ? "" : el.dataset.g;
    showMuscle(g, mus);
    if (musPick) musPick(g);
  }));
}

