// ---------- Week planner ----------
const WD = ["ma", "di", "wo", "do", "vr", "za", "zo"];
// ---------- Week plan and calendar: one view of each day ----------
let wkMonday = weekOf(today()), selDate = today(), selFrom = "wk";
const mainPlanScheme = () => { const cur = scheme(); return (isAddon(cur) || cur.cls) && comboHome() ? comboHome() : cur; };
const goalsOn = iso => (prefs.goals || []).filter(g => g.date === iso && !goalEval(g).done);
const plannedMap = untilIso => { const m = {}; plannedSessions(untilIso).forEach(x => { m[x.date] = x; }); return m; };
// A day with more kinds is cut in slanted blocks, one per kind. Up to three use --c1…--c3; from four on --stripes
// holds the colour stops (--p and --w let the css make them paler: planned days, the year overview).
const kindVars = kinds => {
  const c = kinds.map(k => TRAIN_KINDS[k][1]); if (!c.length) return "";
  const stop = i => Math.round(i * 1000 / c.length) / 10;
  const more = c.length > 3 ? `;--c4:${c[3]};--stripes:${c.map((x, i) => `color-mix(in srgb,${x} var(--p,100%),var(--w,transparent)) ${stop(i)}% ${stop(i + 1)}%`).join(",")}` : "";
  return ` style="--c1:${c[0]};--c2:${c[1] || c[0]};--c3:${c[2] || c[0]}${more}"`;
};
const kindSplit = kinds => kinds.length > 3 ? " many" : kinds.length > 2 ? " three" : kinds.length > 1 ? " two" : "";
// What a day is: done (what you logged), today or planned (the next days of your scheme),
// missed (a training weekday you skipped since you use the app) or free. The colour comes from the kind of training.
function dayInfo(iso, planned){
  const d = log[iso], did = d && ((d.days || []).length || (d.cardio || []).length || Object.keys(d.ex || {}).length);
  if (iso === today() && inWorkout()){ const sc = scheme(); return { state: "done", kinds: [kindOf(sc)], label: sc.days[view.day].name }; }
  if (did) return { state: "done", kinds: dayKinds(iso), label: (d.days || []).map(l => splitLabel(l)[1]).join(" + ") || "Cardio" };
  const pl = planned[iso];
  if (pl) return { state: iso === today() ? "today" : "planned", kinds: [kindOf(pl.scheme)].concat(pl.addon ? [kindOf(pl.addon)] : []), label: pl.scheme.days[pl.day].name + (pl.addon ? " + " + pl.addon.name : ""), p: pl };
  const first = Object.keys(log).sort()[0];
  if (iso < today() && isPlanDate(iso) && first && iso >= first) return { state: "missed", kinds: [kindOf(mainPlanScheme())], label: "Gemist" };
  return { state: "free", kinds: [], label: "" };
}
function weekPlan(monday = weekOf(today())){
  const planned = plannedMap(addDays(monday, 6));
  return WD.map((w, i) => { const date = addDays(monday, i); return Object.assign({ w, i, date }, dayInfo(date, planned)); });
}
const wpCell = d => {
  const run = d.state !== "done" && runOn(d.date);
  // A run of your plan frames the day in the cardio colour, like any planned training.
  if (run) d = Object.assign({}, d, { state: d.state === "free" ? (d.date === today() ? "today" : "planned") : d.state, kinds: d.kinds.includes("cardio") ? d.kinds : d.kinds.concat("cardio") });
  return `<button type="button" class="wp ${d.state}${kindSplit(d.kinds)}${d.date === today() ? " now" : ""}${d.date === selDate ? " sel" : ""}${goalsOn(d.date).length ? " goal" : ""}${run ? " run" : ""}" data-date="${d.date}"${kindVars(d.kinds)}><small>${d.w}<!-- own text node: translated --> ${Number(d.date.slice(8))}</small><span>${esc(wpLabel(d.label) || (run ? "Lopen" : "Rust"))}</span>${run ? `<small class="wp-km">${fmt(run.km)} km</small>` : ""}</button>`;
};
// Details of one day, with what you can do from there.
function dayDetail(iso, noShare){
  const d = dayInfo(iso, plannedMap(iso)), wd = (new Date(iso + "T12:00").getDay() + 6) % 7;
  const wdName = dateText(new Date(iso + "T12:00"), { weekday: "long" }), isPlanDay = isPlanDate(iso);
  let body = "";
  const btns = [];
  if (d.state === "done"){
    const sm = daySummary(iso);
    body = `<p><b>${esc(d.label)}</b></p><p class="note">${sm.sets ? `<span>${sm.sets === 1 ? "1 set" : sm.sets + " sets"}</span> · ` : ""}<span>${sm.mins} min</span></p>`;
    if (log[iso] && !noShare) btns.push(`<button class="ghost-sm" type="button" data-dd="share">Delen</button>`);
  } else if (d.p){
    body = `<p><b>${esc(d.label)}</b></p><p class="note"><span>${esc(d.p.scheme.name.replace(/^Programma: /, ""))}</span>${d.p.fixed ? ` · <span>vaste dag</span>` : ""}</p>`;
    btns.push(`<button class="ghost-sm" type="button" data-dd="open">Open deze training</button>`);
    if (d.p.addon) btns.push(`<button class="ghost-sm" type="button" data-dd="noadd">${esc(`Geen ${d.p.addon.name} meer na ${d.p.scheme.days[d.p.day].name}`)}</button>`);
  } else if (d.state === "missed") body = `<p class="note">Niet getraind op deze geplande dag.</p>`;
  else body = `<p class="note">${iso < today() ? "Rustdag." : "Geen training gepland."}</p>`;
  if (iso >= today() && d.state !== "done"){
    if (wmOn()) btns.push(`<button class="ghost-sm" type="button" data-dd="wm">Routine voor deze dag kiezen</button>`);
    else btns.push(`<button class="ghost-sm" type="button" data-dd="plan">${esc(isPlanDay ? `Geen trainingsdag meer op ${wdName}` : `Maak van ${wdName} een trainingsdag`)}</button>`);
  }
  const run = d.state !== "done" && runOn(iso);
  const goals = (run && !run.race ? `<p class="dd-goal"><span aria-hidden="true">🏃</span> <b>Loopschema</b> <span>${esc(run.name)}</span> · ${fmt(run.km)} km · <span>${esc(run.detail)}</span></p>` : "")
    + (run ? runWhy(run, runZones(RACES[raceGoals()[0].name])) : "")
    + goalsOn(iso).map(g => `<p class="dd-goal"><span aria-hidden="true">🎯</span> <b>Doel</b> <span>${esc(goalLabel(g.name))}</span> · ${esc(goalEval(g).targetText)}</p>`).join("");
  return `<div class="day-detail" data-iso="${iso}"><p class="label">${esc(longDate(iso))}</p>${body}${goals}${btns.length ? `<div class="dd-btns">${btns.join("")}</div>` : ""}</div>`;
}
function wireDayDetail(box){
  const el = box && box.querySelector(".day-detail"); if (!el) return;
  const iso = el.dataset.iso, d = dayInfo(iso, plannedMap(iso)), wd = (new Date(iso + "T12:00").getDay() + 6) % 7;
  el.querySelectorAll("[data-dd]").forEach(b => b.onclick = () => {
    const a = b.dataset.dd;
    if (a === "share") return openShareSheet(iso);
    if (a === "open" && d.p){ view = { scheme: d.p.scheme.id, day: d.p.day }; lsSet(LS_VIEW, view); showPage("train"); render(); window.scrollTo(0, 0); return; }
    if (a === "noadd" && d.p){
      if (wmExtra(iso)){ const s = Object.assign({}, prefs.weekMap.s); delete s[wmWeek(iso) + "." + wdOf(iso) + "+"]; prefs.weekMap = Object.assign({}, prefs.weekMap, { s }); }
      else { prefs.after = Object.assign({}, prefs.after); prefs.after[dayKey(d.p.scheme, d.p.day)] = ""; }
      savePrefs();
      renderPlanning(); toast(`${d.p.addon.name} volgt niet meer na ${d.p.scheme.days[d.p.day].name}.`); return;
    }
    if (a === "wm"){
      wmTab = wmWeek(iso); renderWeek();
      const sel = $("weekBody").querySelector(`.wm-row select[data-wd="${wd}"]`);
      if (sel){ sel.scrollIntoView({ block: "center", behavior: "smooth" }); sel.focus(); }
      return;
    }
    if (a === "plan"){
      const cur = prefs.planDays || [];
      prefs.planDays = cur.includes(wd) ? cur.filter(x => x !== wd) : cur.concat([wd]).sort();
      savePrefs(); renderPlanning(); toast(cur.includes(wd) ? "Trainingsdag weggehaald." : "Trainingsdag toegevoegd.");
    }
  });
}
// Select a day: the week plan and the calendar follow each other.
function selectDay(iso, from){
  selDate = iso; selFrom = from; wkMonday = weekOf(iso); calMonth = iso.slice(0, 7);
  renderWeek(); renderCalendar();
}
function renderWeek(){
  const plan = prefs.planDays || [], wk = weekPlan(wkMonday), sun = addDays(wkMonday, 6), thisW = weekOf(today());
  const title = wkMonday === thisW ? "Deze week" : wkMonday === addDays(thisW, -7) ? "Vorige week" : wkMonday === addDays(thisW, 7) ? "Volgende week" : `${shortDate(wkMonday)} – ${shortDate(sun)}`;
  const n = st => wk.filter(d => st.includes(d.state)).length, done = n(["done"]), pl = n(["planned", "today"]), missed = n(["missed"]);
  const runs = wk.filter(d => d.state !== "done" && runOn(d.date)).length;
  const sum = [done ? `${done} gedaan` : "", pl ? `${pl} gepland` : "", runs ? (runs === 1 ? "1 loopdag" : `${runs} loopdagen`) : "", missed ? `${missed} gemist` : ""].filter(Boolean);
  $("weekBody").innerHTML = `
    <div class="wk-nav"><button type="button" class="wk-arrow" id="wkPrev" aria-label="Vorige week">‹</button>
      <div class="wk-title"><b>${esc(title)}</b><small>${sum.length ? sum.map(x => `<span>${x}</span>`).join(" · ") : "<span>Geen trainingen</span>"}</small></div>
      <button type="button" class="wk-arrow" id="wkNext" aria-label="Volgende week">›</button></div>
    <div class="wk-plan">${wk.map(wpCell).join("")}</div>
    <div id="wkDetail">${selFrom === "wk" && selDate >= wkMonday && selDate <= sun ? dayDetail(selDate, true) : ""}</div>
    ${wmOn() ? "" : `<p class="note wk-days-note">Op welke dagen train je? Tik om aan of uit te zetten.</p>
    <div class="wd-pick">${WD.map((w, i) => { const on = plan.includes(i), k = wk[i].kinds.length ? wk[i].kinds : [kindOf(mainPlanScheme())];   // the colour of that day's training
      return `<button type="button" class="wd${on ? " on" + kindSplit(k) : ""}"${on ? kindVars(k) : ""} data-i="${i}" aria-pressed="${on}">${w}</button>`; }).join("")}</div>`}
    ${wmHtml()}`;
  wireCalPanel();
  const go = days => { const iso = addDays(selDate >= wkMonday && selDate <= sun ? selDate : wkMonday, days); selDate = iso; wkMonday = weekOf(iso); calMonth = iso.slice(0, 7); selFrom = "wk"; renderWeek(); renderCalendar(); };
  $("wkPrev").onclick = () => go(-7);
  $("wkNext").onclick = () => go(7);
  $("weekBody").querySelectorAll(".wk-plan [data-date]").forEach(b => b.onclick = () => selectDay(b.dataset.date, "wk"));
  wireDayDetail($("wkDetail"));
  wireWm();
  $("weekBody").querySelectorAll(".wd").forEach(b => b.onclick = () => {
    const i = +b.dataset.i, cur = prefs.planDays || [];
    prefs.planDays = cur.includes(i) ? cur.filter(x => x !== i) : cur.concat([i]).sort();
    if (prefs.planDays.length) prefs.daysPerWeek = prefs.planDays.length;
    savePrefs(); renderPlanning();
  });
}
// Fixed schedule editor: per weekday a scheme or a day of one, for each week of the cycle.
let wmTab = null;   // the week of the cycle you are editing (null = the current one)
const WD_LONG = i => dateText(new Date(addDays(weekOf(today()), i) + "T12:00"), { weekday: "long" });
let wmPlus = null;   // the day whose extra scheme was just opened ("week.weekday")
function wmExtraOptions(v){
  return `<option value="">Kies een routine</option>` + orderedSchemes().map(s => `<option value="${esc(s.id)}"${s.id === v ? " selected" : ""}>${esc(s.name.replace(/^Programma: /, ""))}</option>`).join("");
}
// The day a slot in turn stands for on its next date, per weekday of a week of the cycle. Skip a training and it moves on,
// so Push and Pull trade places by themselves.
function wmTurnDays(w){
  const out = {};
  plannedSessions(addDays(today(), prefs.weekMap.n * 14 - 1)).forEach(p => { const i = wdOf(p.date); if (wmWeek(p.date) === w && !out[i]) out[i] = p; });
  return out;
}
// A routine in levels does not take turns: the slot follows your level, so it names that one.
const wmTurnName = (s, p) => p && p.scheme.id === s.id ? s.days[p.day].name : s.lv ? s.days[lvLevel(s)].name : "om de beurt";
// A day of the week is too narrow for "Niveau 2: Kracht": there the level alone.
const wpLabel = l => l.replace(/Niveau (\d): [^+]*?(?= \+|$)/g, "Niv. $1");
function wmOptions(v, p){
  const o = (val, txt) => `<option value="${esc(val)}"${val === v ? " selected" : ""}>${esc(txt)}</option>`;
  let known = v === "" || v === "*";
  const groups = orderedSchemes().map(s => {
    // The scheme name in each option, so a closed select still says what it is ("Push / Pull · Push").
    const nm = s.name.replace(/^Programma: /, "");
    const opts = (s.days.length > 1 ? [[s.id + ":n", `${nm} · ${wmTurnName(s, s.id + ":n" === v ? p : null)}`]] : []).concat(s.days.map((d, i) => [s.id + ":" + i, s.days.length > 1 ? `${nm} · ${d.name} (vast)` : `${nm} · ${d.name}`]));
    if (opts.some(x => x[0] === v)) known = true;
    return `<optgroup label="${esc(s.name.replace(/^Programma: /, ""))}">${opts.map(x => o(x[0], x[1])).join("")}</optgroup>`;
  }).join("");
  return o("", "Rust") + (v === "*" ? o("*", `${mainPlanScheme().name.replace(/^Programma: /, "")} · ${wmTurnName(mainPlanScheme(), p)}`) : "") + (known ? "" : o(v, "Routine bestaat niet meer")) + groups;
}
function wmHtml(){
  if (!wmOn()) return `<div class="wm">${calendarControls(`<button class="wm-go" type="button" id="wmOn" title="Koppel een routine aan een vaste dag, bijvoorbeeld Push op maandag en Pull op woensdag. Wil je om de paar weken iets anders, zoals core op zondag om de twee weken? Kies dan een cyclus van 2 tot 4 weken.">Vast schema instellen</button>`)}</div>`;
  const m = prefs.weekMap, now = wmWeek(today()), tab = wmTab != null && wmTab < m.n ? wmTab : now, turn = wmTurnDays(tab);
  return `<div class="wm"><p class="label">Vast schema per dag</p>
    <div class="wm-cycle"><span class="note">Herhaal elke</span><div class="seg" id="wmN">${[1, 2, 3, 4].map(n => `<button type="button" data-n="${n}" aria-pressed="${m.n === n}">${n === 1 ? "week" : `${n} weken`}</button>`).join("")}</div></div>
    ${m.n > 1 ? `<div class="seg wm-tabs" id="wmTabs">${Array.from({ length: m.n }, (_, w) => `<button type="button" data-w="${w}" aria-pressed="${w === tab}">${w === now ? `Week ${w + 1} · nu` : `Week ${w + 1}`}</button>`).join("")}</div>
    <p class="note wm-when">${tab === now ? `<span>Deze week is week ${now + 1} van je cyclus.</span>` : `<span>${esc(`Week ${tab + 1} begint op ${shortDate(addDays(weekOf(today()), ((tab - now + m.n) % m.n) * 7))}.`)}</span> <button type="button" class="link" id="wmNow">Maak dit de huidige week</button>`}</p>` : ""}
    <div class="wm-rows">${WD.map((_, i) => { const v = wmGet(tab, i), x = wmGet(tab, i + "+"), open = x || wmPlus === tab + "." + i;
      return `<div class="wm-row${v ? " on" : ""}"><span>${esc(WD_LONG(i))}</span><div class="wm-sel"><div class="wm-line"><select data-wd="${i}" aria-label="${esc(WD_LONG(i))}">${wmOptions(v, turn[i])}</select>${v && !open ? `<button type="button" class="wm-plus" data-plus="${i}" aria-label="Nog een schema toevoegen" title="Nog een schema toevoegen">+</button>` : ""}</div>${v && open ? `<div class="wm-line"><span class="wm-and" aria-hidden="true">+</span><select data-wd="${i}+" aria-label="${esc(WD_LONG(i) + " +")}">${wmExtraOptions(x)}</select></div>` : ""}</div></div>`; }).join("")}</div>
    <p class="note">"Om de beurt" zet zelf de juiste dag klaar, zoals Push of Pull. Sla je een training over, dan schuift ze door naar je volgende trainingsdag. "(vast)" blijft altijd op die dag staan.</p>
    ${calendarControls(`<button class="wm-go off" type="button" id="wmOff">Vast schema uitzetten</button>`)}</div>`;
}
function wmSave(msg){ wmSync(); savePrefs(); renderPlanning(); if (page === "today") renderToday(); if (msg) toast(msg); }
function wireWm(){
  const body = $("weekBody");
  if ($("wmOn")) $("wmOn").onclick = () => {
    // Start from your training days, with the days of your scheme in turn: a skipped training moves on to the next one.
    const plan = prefs.planDays || [], main = mainPlanScheme(), s = {};
    plan.forEach(wd => { s["0." + wd] = slotOf(main); });
    prefs.weekMap = { n: 1, start: weekOf(today()), s }; wmTab = null;
    wmSave("Vast schema ingesteld. Kies per dag wat je traint.");
  };
  if (!wmOn()) return;
  const m = prefs.weekMap, now = wmWeek(today()), tab = wmTab != null && wmTab < m.n ? wmTab : now;
  $("wmOff").onclick = () => { const sn = takeSnapshot(); delete prefs.weekMap; wmTab = null; savePrefs(); renderPlanning(); if (page === "today") renderToday(); undoToast("Vast schema uitgezet", sn); };
  body.querySelectorAll("#wmN [data-n]").forEach(b => b.onclick = () => {
    const n = +b.dataset.n; if (n === m.n) return;
    // New weeks start as a copy of week 1, so you only change what differs.
    const s = Object.assign({}, m.s);
    for (let w = m.n; w < n; w++) WD.forEach((_, i) => { const v = s["0." + i], x = s["0." + i + "+"]; if (v) s[w + "." + i] = v; else delete s[w + "." + i]; if (x) s[w + "." + i + "+"] = x; else delete s[w + "." + i + "+"]; });
    Object.keys(s).forEach(k => { if (+k.split(".")[0] >= n) delete s[k]; });
    // Keep this week in the same place of the cycle where possible.
    const keep = Math.min(now, n - 1), start = addDays(weekOf(today()), -keep * 7);
    prefs.weekMap = { n, start, s }; wmTab = null;
    wmSave(n === 1 ? "Elke week hetzelfde." : `Cyclus van ${n} weken. Nieuwe weken zijn een kopie van week 1.`);
  });
  body.querySelectorAll("#wmTabs [data-w]").forEach(b => b.onclick = () => { wmTab = +b.dataset.w; renderWeek(); });
  if ($("wmNow")) $("wmNow").onclick = () => { prefs.weekMap = Object.assign({}, m, { start: addDays(weekOf(today()), -tab * 7) }); wmTab = null; wmSave(`Deze week is nu week ${tab + 1}.`); };
  body.querySelectorAll(".wm-plus").forEach(b => b.onclick = () => { wmPlus = tab + "." + b.dataset.plus; wmTab = tab; renderWeek(); });
  body.querySelectorAll(".wm-row select").forEach(sel => sel.onchange = () => {
    const s = Object.assign({}, m.s), k = tab + "." + sel.dataset.wd;
    if (kineHid(s[k])) delete s[k + "+"];   // that one was shown as the first
    if (sel.value) s[k] = sel.value; else delete s[k];
    if (!k.endsWith("+") && !sel.value) delete s[k + "+"];
    if (k.endsWith("+")) wmPlus = null;
    prefs.weekMap = Object.assign({}, m, { s }); wmTab = tab;
    wmSave();
  });
}
// ---------- A scheme you pick in Training: on which days of your week schedule? ----------
let wmPickFor = "";   // the scheme you just picked, while the question is open
const slotId = v => { const i = v.lastIndexOf(":"); return i < 0 ? v : v.slice(0, i); };
const slotOf = sc => sc.id + (sc.days.length > 1 ? ":n" : ":0");
// Is the scheme on this weekday of one week of the cycle? "*" (next training) follows the scheme you train now.
const wmHas = (sc, s, k) => slotId(s[k] || "") === sc.id || s[k + "+"] === sc.id || (s[k] === "*" && mainPlanScheme().id === sc.id);
const wmDayOn = (sc, wd) => Array.from({ length: prefs.weekMap.n }, (_, w) => w + "." + wd).every(k => wmHas(sc, prefs.weekMap.s || {}, k));
// Put the scheme on a weekday (every week of the cycle) or take it off. A training of the same kind makes way for it,
// another kind stays and the scheme comes after it. Returns "full" or "swap" when that is worth telling.
function wmToggleDay(sc, wd){
  const m = prefs.weekMap, s = Object.assign({}, m.s), on = wmDayOn(sc, wd); let result = "";
  for (let w = 0; w < m.n; w++){
    const k = w + "." + wd, x = k + "+";
    if (on){
      if (s[x] === sc.id) delete s[x];
      if (s[k] && (slotId(s[k]) === sc.id || s[k] === "*" && mainPlanScheme().id === sc.id)){
        const other = s[x] && findScheme(s[x]);
        if (other) s[k] = slotOf(other); else delete s[k];
        delete s[x];
      }
    } else if (!wmHas(sc, s, k)){
      const first = s[k] === "*" ? mainPlanScheme() : s[k] && findScheme(slotId(s[k]));
      if (!s[k]) s[k] = slotOf(sc);
      else if (first && kindOf(first) === kindOf(sc)){ s[k] = slotOf(sc); result = "swap"; }
      else if (!s[x]) s[x] = sc.id;
      else result = "full";
    }
  }
  prefs.weekMap = Object.assign({}, m, { s }); wmSync(); savePrefs();
  return result;
}
// Before you switch scheme in Training: days on "next training" keep the scheme they stood for.
function wmFreeze(){
  if (!wmOn()) return;
  const m = prefs.weekMap, stars = Object.keys(m.s || {}).filter(k => m.s[k] === "*");
  if (!stars.length) return;
  const s = Object.assign({}, m.s), v = slotOf(mainPlanScheme());
  stars.forEach(k => s[k] = v);
  prefs.weekMap = Object.assign({}, m, { s }); savePrefs();
}
// Which day of the scheme on a weekday (every week of the cycle).
function wmSetDay(sc, wd, v){
  const m = prefs.weekMap, s = Object.assign({}, m.s);
  for (let w = 0; w < m.n; w++){ const k = w + "." + wd; if (slotId(s[k] || "") === sc.id) s[k] = v; }
  prefs.weekMap = Object.assign({}, m, { s }); wmSync(); savePrefs();
}
// A choice per weekday where the scheme is the first training of the day.
function wmPickDays(sc){
  if (sc.days.length < 2) return "";
  const turn = wmTurnDays(0);
  return WD.map((_, i) => {
    const v = (prefs.weekMap.s || {})["0." + i] || "";
    if (slotId(v) !== sc.id) return "";
    const opts = [[sc.id + ":n", wmTurnName(sc, v === sc.id + ":n" ? turn[i] : null)]].concat(sc.days.map((d, k) => [sc.id + ":" + k, `${d.name} (vast)`]));
    return `<div class="wm-row on"><span>${esc(WD_LONG(i))}</span><div class="wm-sel"><select data-pick="${i}" aria-label="${esc(WD_LONG(i))}">${opts.map(([val, txt]) => `<option value="${esc(val)}"${val === v ? " selected" : ""}>${esc(txt)}</option>`).join("")}</select></div></div>`;
  }).join("");
}
function renderWmPick(){
  const box = $("wmPick"), sc = scheme();
  const show = wmOn() && wmPickFor === sc.id;
  box.hidden = !show;
  if (!show) return;
  box.innerHTML = `<p><b>${esc(`Op welke dagen komt ${sc.name.replace(/^Programma: /, "")} in je weekplanning?`)}</b></p>
    <div class="wd-pick">${WD.map((w, i) => { const on = wmDayOn(sc, i); return `<button type="button" class="wd${on ? " on" : ""}"${on ? kindVars([kindOf(sc)]) : ""} data-i="${i}" aria-pressed="${on}">${w}</button>`; }).join("")}</div>
    <div class="wm-rows">${wmPickDays(sc)}</div>
    <p class="note"><span>Een training van dezelfde soort maakt plaats; een andere soort blijft staan.</span>${prefs.weekMap.n > 1 ? ` <span>Geldt voor elke week van je cyclus.</span>` : ""}</p>
    <button type="button" class="ghost-sm" id="wmPickDone">Klaar</button>`;
  box.querySelectorAll(".wd").forEach(b => b.onclick = () => {
    const sn = takeSnapshot(), result = wmToggleDay(sc, +b.dataset.i);
    render();
    if (result === "swap") undoToast("Training op die dag vervangen.", sn);
    else if (result === "full") toast("Die dag heeft al twee trainingen.");
  });
  box.querySelectorAll("[data-pick]").forEach(sel => sel.onchange = () => { wmSetDay(sc, +sel.dataset.pick, sel.value); render(); });
  $("wmPickDone").onclick = () => { wmPickFor = ""; renderWmPick(); };
}
// Goals in Planning: how many planned trainings you still have before the date.
function goalPlanNote(g){
  if (!g.date || g.date < today() || goalEval(g).done) return "";
  if (RACES[g.name]) return `<p class="note goal-plan"><span aria-hidden="true">🏃</span> Je schema per week staat in Planning → Loopschema.</p>`;
  const n = plannedSessions(g.date, 999).length;
  return `<p class="note goal-plan"><span aria-hidden="true">📅</span> ${n ? (n === 1 ? `Nog 1 geplande training tot ${shortDate(g.date)}` : `Nog ${n} geplande trainingen tot ${shortDate(g.date)}`) : "Plan je trainingsdagen in Weekplanning om dit doel te halen."}</p>`;
}
