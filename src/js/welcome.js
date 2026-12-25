// ---------- Own schemes, welcome ----------

// [form title, name example, (unused), default day name, note on the new scheme]
const NS_KINDS = {
  "": ["Eigen routine maken", "Bv. Mijn split", "", "Dag A", "Eigen routine. Voeg via Oefeningen aanpassen oefeningen toe."],
  crd: ["Eigen cardioprogramma maken", "Bv. Mijn loopschema", "", "Training A", "Eigen cardioprogramma. Voeg via Oefeningen aanpassen oefeningen toe."],
  cls: ["Eigen groepsles maken", "Bv. Mijn bootcamp", "", "Les A", "Eigen groepsles. Voeg via Oefeningen aanpassen oefeningen toe."],
  spt: ["Eigen sportschema maken", "Bv. Kracht voor klimmen", "", "Dag A", "Eigen sportschema. Voeg via Oefeningen aanpassen oefeningen toe."],
  kine: ["Eigen kinetherapieprogramma maken", "Bv. Knie na operatie", "", "Fase 1", "Eigen kinetherapieprogramma. Voeg via Oefeningen aanpassen de oefeningen toe, bv. die van je kinesitherapeut."],
  mind: ["Eigen meditatie maken", "Bv. Avondroutine", "", "Sessie A", "Eigen meditatie of ademhaling. Voeg via Oefeningen aanpassen oefeningen toe."]
};
// Starting points for an own strength scheme: [id, label, [[day name, [exercise names]]]]. Sets, reps and rest come
// from the same exercise in the built-in schemes or the library (libItem); a name the app does not know is skipped.
const NS_TEMPLATES = [
  ["fb3", "Full body 3 dagen", [
    ["Dag A", ["Back Squat", "Bench Press", "Barbell Row", "Overhead Press", "Leg Curl", "Barbell Curl"]],
    ["Dag B", ["Deadlift", "Incline Dumbbell Press", "Lat Pulldown", "Leg Press", "Lateral Raise", "Triceps Pushdown"]],
    ["Dag C", ["Front Squat", "Dumbbell Bench Press", "Seated Cable Row", "Romanian Deadlift", "Face Pull", "Hammer Curl"]]]],
  ["ul4", "Upper / Lower 4 dagen", "ul"],
  ["ppl6", "Push / Pull / Legs 6 dagen", [
    ["Push A", ["Bench Press", "Overhead Press", "Incline Dumbbell Press", "Dips", "Lateral Raise", "Overhead Triceps Extension"]],
    ["Pull A", ["Deadlift", "Lat Pulldown", "Seated Cable Row", "Face Pull", "Barbell Curl", "Hammer Curl"]],
    ["Legs A", ["Back Squat", "Romanian Deadlift", "Leg Press", "Leg Curl", "Walking Lunge", "Standing Calf Raise"]],
    ["Push B", ["Incline Dumbbell Press", "Seated Dumbbell Shoulder Press", "Close-Grip Bench Press", "High-to-Low Cable Fly", "Cable Lateral Raise", "Rope Triceps Pushdown"]],
    ["Pull B", ["Close-Grip Lat Pulldown", "Barbell Row", "Single-Arm Cable Row", "Machine Reverse Fly", "Incline Dumbbell Curl", "Rope Hammer Curl"]],
    ["Legs B", ["Front Squat", "Leg Press", "Leg Curl", "Walking Lunge", "Standing Calf Raise"]]]],
  ["bro3", "Borst + triceps / Rug + biceps / Benen", [
    ["Borst + triceps", ["Bench Press", "Incline Dumbbell Press", "Dumbbell Fly", "Chest Dip", "Lateral Raise", "Skull Crusher", "Triceps Pushdown"]],
    ["Rug + biceps", ["Deadlift", "Lat Pulldown", "Barbell Row", "Seated Cable Row", "Face Pull", "Barbell Curl", "Hammer Curl"]],
    ["Benen", ["Back Squat", "Romanian Deadlift", "Leg Press", "Leg Curl", "Walking Lunge", "Standing Calf Raise"]]]]
];
// Library groups offered in step 3, per kind of scheme
const NS_GROUPS = { "": ["push", "pull", "legs", "core", "cardio", "mobility"], crd: ["cardio", "mobility"], cls: ["class", "cardio", "core"],
  spt: ["legs", "push", "pull", "core", "mobility"], kine: ["kine", "mobility", "core"], mind: ["mind", "yoga", "mobility"] };
const NS_GROUP_SHORT = { push: "Borst, schouders, triceps", pull: "Rug, biceps", legs: "Benen en billen", core: "Core", cardio: "Cardio",
  class: "Groepslessen", mobility: "Mobiliteit", yoga: "Yoga", kine: "Kinetherapie", mind: "Meditatie" };
const nsLabel = n => tr(NL[n] ? NL[n][0] : n);

// The wizard: step 0 name + starting point, step 1 the days, step 2 the exercises per day.
let newKind = "", nsAt = 0, ns = null;
function openNewScheme(kind){
  newKind = kind || "";
  ns = { name: "", start: "", days: [{ name: NS_KINDS[newKind][3], focus: "", ex: [] }], day: 0, group: NS_GROUPS[newKind][0], q: "" };
  nsAt = 0;
  $("newScheme").querySelector("h2").textContent = NS_KINDS[newKind][0];
  $("newScheme").hidden = false; nsRender();
  $("nsName").focus();
  requestAnimationFrame(() => $("newScheme").scrollIntoView({ block: "start" }));
}
function nsStart(id){
  ns.start = id;
  const t = NS_TEMPLATES.find(x => x[0] === id);
  let days = null;
  if (t && typeof t[2] === "string"){ const s = findScheme(t[2]); days = s.days.map((d, i) => ({ name: d.name, focus: d.focus || "", ex: exercisesFor(s, i).map(e => e.slice()) })); }
  else if (t) days = t[2].map(([name, list]) => ({ name, focus: "", ex: list.map(libItem).filter(Boolean) }));
  else if (id.startsWith("copy:")){
    const s = findScheme(id.slice(5));
    if (s) days = s.days.map((d, i) => ({ name: d.name, focus: d.focus || "", ex: exercisesFor(s, i).map(e => e.slice()) }));
  }
  ns.days = days && days.length ? days.slice(0, 7) : [{ name: NS_KINDS[newKind][3], focus: "", ex: [] }];
  ns.day = 0;
  if (!ns.name.trim()){
    const src = t ? t[1] : id.startsWith("copy:") && findScheme(id.slice(5)) ? findScheme(id.slice(5)).name.replace(/^Programma: /, "") : "";
    if (src){ ns.name = (t ? tr(src) : src) + (t ? "" : " (" + tr("kopie") + ")"); }
  }
}
function nsRender(){
  $("nsSteps").querySelectorAll("li").forEach((li, i) => { if (i === nsAt) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current"); li.classList.toggle("done", i < nsAt); });
  $("nsCancel").textContent = nsAt ? "Terug" : "Annuleren";
  $("nsNext").textContent = nsAt === 2 ? "Routine maken" : "Volgende";
  const box = $("nsBody");
  if (nsAt === 0){
    const copies = allSchemes().filter(s => inCat(s, newKind));
    box.innerHTML = `<label>Naam<input id="nsName" maxlength="40" placeholder="${esc(NS_KINDS[newKind][1])}" value="${esc(ns.name)}"></label>
      <p class="ns-q">Waar begin je mee?</p>
      <div class="chips ns-starts">
        <button type="button" class="chip" data-start="" aria-pressed="${!ns.start}">Leeg</button>
        ${newKind ? "" : NS_TEMPLATES.map(t => `<button type="button" class="chip" data-start="${t[0]}" aria-pressed="${ns.start === t[0]}">${esc(t[1])}</button>`).join("")}
      </div>
      ${copies.length ? `<label>Of kopieer een routine die je al hebt<select id="nsCopy"><option value="">Kies een routine…</option>${copies.map(s => `<option value="copy:${esc(s.id)}"${ns.start === "copy:" + s.id ? " selected" : ""}>${esc(s.name.replace(/^Programma: /, ""))}</option>`).join("")}</select></label>` : ""}
      <p class="note">${ns.start ? esc(tr("Je kunt de dagen en oefeningen in de volgende stappen nog aanpassen.")) : esc(tr("Je kiest zelf de dagen en de oefeningen."))}</p>`;
    $("nsName").oninput = e => { ns.name = e.target.value; };
    box.querySelectorAll("[data-start]").forEach(b => b.onclick = () => { nsStart(b.dataset.start); nsRender(); });
    if ($("nsCopy")) $("nsCopy").onchange = e => { nsStart(e.target.value); nsRender(); };
  } else if (nsAt === 1){
    box.innerHTML = `<p class="ns-q">Welke dagen heeft je routine?</p><p class="note">Tik op een naam om ze te wijzigen.</p>
      <div class="ns-days">${ns.days.map((d, i) => `<span class="ns-day"><input data-day="${i}" maxlength="30" value="${esc(d.name)}" aria-label="Naam van dag ${i + 1}">${ns.days.length > 1 ? `<button type="button" data-rm="${i}" aria-label="Dag verwijderen">×</button>` : ""}</span>`).join("")}
      ${ns.days.length < 7 ? `<button type="button" class="chip ns-add-day" id="nsAddDay">+ Dag</button>` : ""}</div>`;
    box.querySelectorAll("[data-day]").forEach(inp => inp.oninput = () => { ns.days[+inp.dataset.day].name = inp.value; });
    box.querySelectorAll("[data-rm]").forEach(b => b.onclick = () => { ns.days.splice(+b.dataset.rm, 1); ns.day = 0; nsRender(); });
    if ($("nsAddDay")) $("nsAddDay").onclick = () => {
      const base = NS_KINDS[newKind][3], used = new Set(ns.days.map(d => d.name));
      let name = base;
      for (let j = 0; j < 26 && used.has(name); j++) name = /\d$/.test(base) ? base.replace(/\d+$/, String(j + 1)) : base.replace(/\S$/, String.fromCharCode(65 + j));
      ns.days.push({ name, focus: "", ex: [] }); nsRender();
      const all = box.querySelectorAll("[data-day]"); const last = all[all.length - 1]; last.focus(); last.select();
    };
  } else {
    box.innerHTML = `<p class="ns-q">Kies per dag je oefeningen</p>
      <div class="chips ns-daytabs" id="nsDayTabs"></div>
      <ul class="ns-ex" id="nsEx"></ul>
      <div class="chips ns-groups" id="nsGroups"></div>
      <input id="nsSearch" type="search" autocomplete="off" placeholder="Zoek bv. borst, curl, buik" value="${esc(ns.q)}">
      <div class="ns-pick" id="nsPick" translate="no"></div>`;
    $("nsSearch").oninput = e => { ns.q = e.target.value; nsRenderDay(); };
    $("nsSearch").onkeydown = e => { if (e.key !== "Enter") return; e.preventDefault(); const b = $("nsPick").querySelector("[data-n]"); if (b) b.click(); };
    nsRenderDay();
  }
}
// Step 3: the day tabs, the exercises of the chosen day and the library to tap from.
function nsRenderDay(){
  const d = ns.days[ns.day];
  $("nsDayTabs").innerHTML = ns.days.map((x, i) => `<button type="button" class="chip" data-tab="${i}" aria-pressed="${i === ns.day}">${esc(x.name)} <small>(${x.ex.length})</small></button>`).join("");
  $("nsDayTabs").querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { ns.day = +b.dataset.tab; nsRenderDay(); });
  $("nsEx").innerHTML = d.ex.length ? d.ex.map((e, i) => `<li><span translate="no">${esc(nsLabel(e[0]))}</span><small>${esc(e[1])} × ${esc(e[2])}</small><button type="button" data-del="${i}" aria-label="Verwijderen">×</button></li>`).join("")
    : `<li class="ns-empty">${esc(tr("Nog geen oefeningen. Tik hieronder op een oefening om ze toe te voegen."))}</li>`;
  $("nsEx").querySelectorAll("[data-del]").forEach(b => b.onclick = () => { d.ex.splice(+b.dataset.del, 1); nsRenderDay(); });
  const groups = NS_GROUPS[newKind];
  $("nsGroups").innerHTML = groups.map(g => `<button type="button" class="chip" data-g="${g}" aria-pressed="${!ns.q && ns.group === g}">${esc(NS_GROUP_SHORT[g])}</button>`).join("");
  $("nsGroups").querySelectorAll("[data-g]").forEach(b => b.onclick = () => { ns.group = b.dataset.g; ns.q = ""; $("nsSearch").value = ""; nsRenderDay(); });
  if (addCatalogLang !== lang) buildAddCatalog();
  const q = normSearch(ns.q.trim()), on = new Set(d.ex.map(e => e[0].toLowerCase()));
  const list = addCatalog.filter(it => q ? it.hay.includes(q) : it.g === ns.group).sort((a, b) => a.label.localeCompare(b.label, LOC())).slice(0, 80);
  const own = ns.q.trim() && !addCatalog.some(it => it.n.toLowerCase() === ns.q.trim().toLowerCase())
    ? `<button type="button" class="ns-opt own" data-n="${esc(ns.q.trim())}">+ ${esc(ns.q.trim())} <small>${esc(tr("eigen oefening"))}</small></button>` : "";
  $("nsPick").innerHTML = list.map(it => `<button type="button" class="ns-opt" data-n="${esc(it.n)}" aria-pressed="${on.has(it.n.toLowerCase())}">${on.has(it.n.toLowerCase()) ? "✓" : "+"} ${esc(it.label)}</button>`).join("") + own
    || `<p class="note">${esc(tr("Niets gevonden."))}</p>`;
  $("nsPick").querySelectorAll("[data-n]").forEach(b => b.onclick = () => {
    const n = b.dataset.n, at = d.ex.findIndex(e => e[0].toLowerCase() === n.toLowerCase());
    if (at >= 0) d.ex.splice(at, 1);
    else d.ex.push(libItem(n) || defaultItem(n, ns.group));
    nsRenderDay();
  });
}
function nsBack(){
  if (!nsAt){ $("newScheme").hidden = true; return; }
  nsAt--; nsRender(); nsTop();
}
// A new step starts at the top of the form.
function nsTop(){ const r = $("newScheme").getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight / 2) $("newScheme").scrollIntoView({ block: "start" }); }
function createScheme(e){
  e.preventDefault();
  if (nsAt === 0){
    if (!ns.name.trim()){ toast("Geef je routine een naam."); $("nsName").focus(); return; }
    nsAt = 1; nsRender(); nsTop(); return;
  }
  if (nsAt === 1){
    ns.days.forEach((d, i) => { d.name = d.name.trim() || NS_KINDS[newKind][3].replace(/\S+$/, String(i + 1)); });
    nsAt = 2; ns.day = Math.min(ns.day, ns.days.length - 1); nsRender(); nsTop(); return;
  }
  const id = "c" + Date.now().toString(36);
  const made = { id, name: ns.name.trim().slice(0, 40), note: NS_KINDS[newKind][4], days: ns.days.map(d => ({ name: d.name, focus: d.focus || "", ex: d.ex.map(x => x.slice()) })) };
  if (newKind) made[newKind] = true;   // shows up in its own row: group classes, physio or meditation
  prefs.custom = (prefs.custom || []).concat([made]);
  savePrefs();
  $("newScheme").hidden = true; ns = null;
  view = { scheme: id, day: 0 }; lsSet(LS_VIEW, view);
  editing = false; showPage("train"); render();
  toast("Routine gemaakt.");
  setTimeout(() => $("exercises").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" }), 60);
}

let deleteArmed = "";   // id of the scheme whose delete button was tapped once
const delBtns = () => [$("schemeDelete"), $("schemeDelete2")];
function deleteScheme(){
  const s = scheme(); if (!isCustom(s)) return;
  if (deleteArmed !== s.id){ deleteArmed = s.id; delBtns().forEach(b => b.textContent = "Zeker? Tik nog eens om \"" + s.name + "\" te verwijderen"); return; }
  deleteArmed = ""; delBtns().forEach(b => b.textContent = "Deze eigen routine verwijderen");
  prefs.custom = prefs.custom.filter(c => c.id !== s.id); savePrefs();
  layouts = Object.fromEntries(Object.entries(layouts).filter(([key]) => !key.startsWith(s.id + ":"))); saveLayouts();
  view = { scheme: SCHEMES[0].id, day: 0 }; lsSet(LS_VIEW, view); editing = false; render();
  toast("Routine verwijderd. Je gelogde trainingen blijven bewaard.");
}

let wlAt = 0;
// The examples in the tour, and the choice on the "kies" slide: [scheme id, title, line under it].
const WL_CHOICES = [["pp2", "Push / Pull", "Krachttraining, 2 dagen"], ["yoga", "Yoga Yin", "Rustig rekken en herstellen"], ["kine-lowback", "Kine: lage rugpijn", "Oefeningen in fases"]];
let wlPlan = { s: "", days: [] };
const wlYin = () => Math.max(0, findScheme("yoga").days.findIndex(d => d.name.startsWith("Yin")));
// What the scheme puts on the k-th chosen day: Push and Pull in turn, the Yin day, or your rehab phase.
const wlSlot = (id, k) => id === "pp2" ? "pp2:" + k % 2 : id === "yoga" ? "yoga:" + wlYin() : id + ":n";
// The chosen weekdays in the order they come, from today on: your first training is the first of them.
const wlOrder = days => { const t = wdOf(today()); return [...days].sort((a, b) => (a - t + 7) % 7 - (b - t + 7) % 7); };
// The first start goes past "kies" only with a scheme and two days (or with Overslaan).
const wlReady = () => !!wlPlan.s && wlPlan.days.length === 2;
function wlGate(){
  const sl = wlSlides()[wlAt], stop = !wlReplay && !!sl && sl.dataset.wl === "kies" && !wlReady();
  $("wlNext").disabled = stop;
  $("wlNeed").hidden = !stop;
}
function renderChoice(){
  $("wlChoice").innerHTML = WL_CHOICES.map(([id, name, sub]) => `<button type="button" class="wl-scheme" data-c="${id}" aria-pressed="${wlPlan.s === id}"><b>${esc(name)}</b><small>${esc(sub)}</small></button>`).join("");
  $("wlChoice").querySelectorAll("[data-c]").forEach(b => b.onclick = () => { wlPlan.s = b.dataset.c; renderChoice(); });
  $("wlPlan").hidden = !wlPlan.s;
  $("wlWd").innerHTML = WD.map((w, i) => `<button type="button" class="wd${wlPlan.days.includes(i) ? " on" : ""}" data-i="${i}" aria-pressed="${wlPlan.days.includes(i)}">${w}</button>`).join("");
  $("wlWd").querySelectorAll("[data-i]").forEach(b => b.onclick = () => {
    const i = +b.dataset.i, d = wlPlan.days;
    wlPlan.days = d.includes(i) ? d.filter(x => x !== i) : d.concat([i]).slice(-2);   // a third day takes the place of the first
    renderChoice();
  });
  const what = k => wlPlan.s === "pp2" ? (k % 2 ? "Pull" : "Push") : wlPlan.s === "yoga" ? "Yin" : "Lage rugpijn";
  $("wlPlanNote").innerHTML = wlOrder(wlPlan.days).map((wd, k) => `<span>${WD[wd]}</span>: <span>${esc(what(k))}</span>`).join(" · ");
  wlGate();
}
// Closing the tour puts the choice in place: the scheme in Training, the two days in a fixed week schedule.
function wlApply(){
  const { s: id, days } = wlPlan;
  wlPlan = { s: "", days: [] };
  if (!id || !findScheme(id)) return;
  view = { scheme: id, day: id === "yoga" ? wlYin() : 0 }; lsSet(LS_VIEW, view);
  if (days.length){
    const s = {};
    wlOrder(days).forEach((wd, k) => { s["0." + wd] = wlSlot(id, k); });
    prefs.weekMap = { n: 1, start: weekOf(today()), s }; wmSync(); savePrefs();
  }
  render();
}
function wlExamples(){
  const pp = findScheme("pp2");
  $("wlPP").innerHTML = pp.days.map((d, i) => `<div><b>${esc(d.name)}</b><ul translate="no">${exercisesFor(pp, i).slice(0, 4).map(e => `<li><span>${esc(e[0])}</span><small>${esc(e[1])} × ${esc(e[2])}</small></li>`).join("")}</ul></div>`).join("");
  $("wlPhases").innerHTML = findScheme("kine-lowback").days.map((d, i) => `<span${i ? "" : ' class="on"'}>${esc(d.name)}</span>`).join("");
  document.querySelectorAll(".wl-ex").forEach(sl => {
    const box = sl.querySelector(".wl-demo"); if (!box) return;
    sl.querySelector(".wl-how").textContent = (NL[box.dataset.ex] || ["", ""])[1];
  });
}
// An animation only runs while its slide is in view.
function wlDemos(slide){
  demoLive.forEach(d => { if (d.el.classList.contains("wl-demo")) demoLive.delete(d); });
  const box = slide.querySelector(".wl-demo");
  if (box) mountDemo(box, box.dataset.ex);
}
// Simple, obvious proposals per training goal (no PHUL here: it stays in the full list).
const WL_SCHEMES = {
  muscle: ["prog-beginner", "pp2", "ul", "ppl"],
  strength: ["prog-beginner", "ul", "ppl", "prog-531"],
  fat: ["prog-beginner", "pp2", "ul", "walk", "bike"],
  endurance: ["run", "runfit", "bike", "swim"],
  athletic: ["ath", "prog-beginner", "core", "run"]
};
function welcomeSchemeList(){
  const g = trainGoal(), ids = WL_SCHEMES[g], days = prefs.daysPerWeek;
  const rec = g === "endurance" ? "run" : g === "athletic" ? "ath"
    : ids.includes(SCHEME_FOR_DAYS[days]) ? SCHEME_FOR_DAYS[days] : days >= 4 && ids.includes("ul") ? "ul" : "prog-beginner";
  const list = ids.map(findScheme).filter(Boolean).sort((a, b) => (b.id === rec) - (a.id === rec));
  $("welcomeStartNote").textContent = g === "endurance" ? "Wil je naar een 5 km, halve of hele marathon? Stel dat later in bij Doelen: dan maakt FPT een loopschema per week." : "Je kan dit later altijd wijzigen of een eigen routine maken.";
  $("welcomeSchemes").innerHTML = list.map(s => `<button type="button" class="wl-scheme" data-s="${esc(s.id)}">${s.id === rec ? `<em class="wl-rec">Aanbevolen</em>` : ""}<b>${esc(s.name)}</b><small>${esc(s.days.map(d => d.name).join(" · "))}</small></button>`).join("");
  $("welcomeSchemes").querySelectorAll("[data-s]").forEach(b => b.onclick = () => {
    view = { scheme: b.dataset.s, day: 0 }; lsSet(LS_VIEW, view); closeWelcome(); showPage("train"); render(); window.scrollTo(0, 0);
  });
}
showWelcome.wire = () => $("wlGoals").querySelectorAll("[data-goal]").forEach(b => b.onclick = () => { setTrainGoal(b.dataset.goal); $("wlGoals").innerHTML = goalButtons(); showWelcome.wire(); wlGo(wlAt + 1); });
// First use: the device language is preselected, one tap picks yours and moves on.
const LANG_PICK = { nl: "Kies je taal", en: "Choose your language", fr: "Choisissez votre langue", es: "Elige tu idioma", de: "Wähle deine Sprache",
  it: "Scegli la tua lingua", pt: "Escolha o seu idioma", ru: "Выберите язык", zh: "选择你的语言", ar: "اختر لغتك", hi: "अपनी भाषा चुनें",
  tr: "Dilini seç", id: "Pilih bahasamu", ja: "言語を選んでください" };
// (older Android phones say "in" for Indonesian)
const deviceLang = () => (navigator.languages || [navigator.language || ""]).map(x => String(x).slice(0, 2).toLowerCase().replace("in", "id")).find(x => LOCALES[x]) || "nl";
function renderLangSlide(){
  $("wlLangTitle").innerHTML = esc(LANG_PICK[lang]) + (lang !== "en" ? `<small>${esc(LANG_PICK.en)}</small>` : "");
  $("wlLangs").innerHTML = LANGS.map(([c, n]) => `<button type="button" class="wl-langbtn" data-l="${c}" lang="${c}" dir="${c === "ar" ? "rtl" : "ltr"}" aria-pressed="${c === lang}">${esc(n)}</button>`).join("");
  $("wlLangs").querySelectorAll("[data-l]").forEach(b => b.onclick = () => { setLang(b.dataset.l); renderLangSlide(); $("wlNext").focus({ preventScroll: true }); });
}
// First open: language, then a welcome slide (swipe on or skip), a short how-to (tabs, scheme, three examples, your choice with two
// weekdays, sets, muscles, planning, looks and where to find this again), then your profile with the start button.
// "Uitleg opnieuw tonen" (Instellingen, and on top of the Samenvatting) is the full tour: it opens on the same welcome slide (no
// language choice) and has extra slides (WL_MORE) on the features and the planning tools. The first start stays short.
const WL_SKIP = ["summary", "inzicht", "goal", "start"], WL_MORE = ["knoppen","eigen", "oefening", "meer", "volgen", "kalender", "vast", "doelen", "gegevens"];
const WL_SKIP_FIRST = [...WL_SKIP, ...WL_MORE], WL_SKIP_REPLAY = ["lang", "kies", ...WL_SKIP];   // the replay leaves your scheme and planning alone
let wlReplay = false;
const wlSex = () => $("wSex").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === sexOf()));
const wlSlides = () => [...document.querySelectorAll(".wl-slide")].filter(sl => !sl.hidden);
function showWelcome(replay){
  wlReplay = !!replay;
  wlPlan = { s: "", days: [] }; renderChoice(); wlExamples();
  $("wlGoals").innerHTML = goalButtons();
  showWelcome.wire();
  if (!localStorage.getItem("ppl.lang") && !prefs.lang) setLang(deviceLang());
  renderLangSlide();
  welcomeSchemeList();
  $("welcomeSchemes").querySelectorAll("[data-s]").forEach(b => b.onclick = () => {
    view = { scheme: b.dataset.s, day: 0 }; lsSet(LS_VIEW, view); closeWelcome(); showPage("train"); render(); window.scrollTo(0, 0);
  });
  const pr = prefs.profile || {}, kg0 = latestBw();
  birthShow("wBirth", pr.birth); $("wAgeNote").textContent = ageNote(pr); $("wHeight").value = heightShown(pr.height); $("wHeightIn").value = inchShown(pr.height); $("wHeightIn").parentElement.hidden = !isImp(); $("wHUnit").textContent = isImp() ? "ft" : "cm"; $("wHeight").placeholder = isImp() ? "5" : "178"; $("wWeight").value = kg0 ? fmt(toU(kg0)) : ""; $("wWUnit").textContent = U(); wlSex();
  $("obGo").hidden = wlReplay;   // the first open ends on the profile: start from there
  $("wlLogo").innerHTML = document.querySelector(".brand .logo").outerHTML;
  $("wlIntro").textContent = wlReplay ? "Dit is de volledige uitleg, met alle functies en planningstools." : "In een paar slides zie je hoe alles werkt. Liever meteen beginnen? Dat kan ook.";
  const skip = replay ? WL_SKIP_REPLAY : WL_SKIP_FIRST;
  document.querySelectorAll(".wl-slide").forEach(sl => { sl.hidden = skip.includes(sl.dataset.wl); });
  $("wlDots").innerHTML = wlSlides().length > 9 ? "" : wlSlides().map(() => "<i></i>").join("");   // the full tour: no room for dots on a phone, the count on top is enough
  $("welcome").hidden = false;
  wlPictures();
  wlGo(0);
}
// The pictures on the how-to slides: the first schemes and days as chips, and the muscle map of an example week.
const WL_SAMPLE = { "Borst": 12, "Voorkant schouders": 11, "Zijkant schouders": 8, "Biceps": 14, "Triceps": 12, "Lats": 11, "Bovenrug": 9,
  "Trapezius": 6, "Achterkant schouders": 7, "Onderarmen": 6, "Buikspieren": 5, "Quadriceps": 7, "Hamstrings": 4, "Billen": 4, "Kuiten": 2 };
function wlPictures(){
  const chips = (names) => names.map((n, i) => `<span${i ? "" : ' class="on"'}>${esc(n)}</span>`).join("");
  const list = ["pp2", "ul", "ppl"].map(findScheme).filter(Boolean);
  $("wlPick").innerHTML = chips(list.map(s => s.name));
  $("wlPickDays").innerHTML = chips(list[0].days.map(d => d.name));
  // the map and its colour key, without the "tap a muscle" line (that one has an id of the real map)
  $("wlBody").innerHTML = bodyMapSvg(WL_SAMPLE).replace(/<p class="bm-info"[\s\S]*?<\/p>/, "");
}
// The slide about looks is shown in the dark retro style itself; leaving it puts your own choice back.
let wlDemo = false;
function wlLook(on){
  if (on){ document.documentElement.setAttribute("data-style", "retro"); document.documentElement.setAttribute("data-theme", "dark"); }
  else if (wlDemo) applyTheme();
  wlDemo = on;
}
function wlGo(i){
  const slides = wlSlides(), n = slides.length;
  wlAt = Math.max(0, Math.min(n - 1, i));
  const kies = slides.findIndex(sl => sl.dataset.wl === "kies");
  if (!wlReplay && kies >= 0 && !wlReady()) wlAt = Math.min(wlAt, kies);   // swiping and the arrow keys stop there too
  if (slides[wlAt].dataset.wl === "start") welcomeSchemeList();   // follows the goal picked a few slides earlier
  wlLook(slides[wlAt].dataset.wl === "weergave");
  wlDemos(slides[wlAt]);
  $("wlTrack").parentElement.scrollLeft = 0; // focus moving inside a slide must not shift the strip
  $("wlTrack").style.transform = `translateX(${(document.documentElement.dir === "rtl" ? 1 : -1) * wlAt * 100}%)`;
  slides.forEach((sl, j) => { sl.setAttribute("aria-hidden", j !== wlAt); sl.inert = j !== wlAt; });
  [...$("wlDots").children].forEach((d, j) => d.classList.toggle("on", j === wlAt));
  $("wlCount").textContent = `${wlAt + 1} / ${n}`;
  $("wlCount").hidden = $("wlDots").parentElement.hidden = n < 2;   // the first start is a single screen
  $("wlBack").hidden = !wlAt;
  const id = slides[wlAt].dataset.wl, last = wlAt === n - 1;
  $("welcomeSkip").style.visibility = id === "lang" || id === "hero" || (last && wlReplay) ? "hidden" : "";   // first pick a language; the welcome slide has its own skip button
  $("wlNext").hidden = last && !wlReplay;   // the first open ends with its own start button
  $("wlNext").textContent = last ? "Klaar" : "Volgende";
  wlGate();
}
// The opening screen (#opening, a new device only) lies behind the tour and fades to Vandaag when that closes.
function openingDone(now){
  const c = document.documentElement.classList, end = () => c.remove("first", "first-go", "first-out");
  if (now) return end();
  c.add("first-out"); setTimeout(end, 500);
}
function closeWelcome(){ openingDone(); wlLook(false); $("welcome").hidden = true; wlApply(); if (!lsGet("ppl.welcomed", false) || !(prefs.dev || {})["ppl.welcomed"]) devSet("ppl.welcomed", true); }
// "Over jou": the answers go through the same saving as the profile in Instellingen.
$("wHeightIn").addEventListener("change", () => $("wHeight").dispatchEvent(new Event("change")));
[["wBirth", "pBirth"], ["wHeight", "pHeight"], ["wWeight", "pWeight"]].forEach(([w, p]) => $(w).addEventListener("change", () => { $(p).value = $(w).value; if (w === "wHeight") $("pHeightIn").value = $("wHeightIn").value; saveProfileField(p); if (w === "wBirth") $("wAgeNote").textContent = ageNote(prefs.profile || {}); }));
$("wlNext").onclick = () => { if (document.activeElement && document.activeElement.closest(".wl-fields")) document.activeElement.blur(); if (wlAt === wlSlides().length - 1) closeWelcome(); else wlGo(wlAt + 1); };
$("wlBack").onclick = () => wlGo(wlAt - 1);
$("wSex").onclick = e => { const b = e.target.closest("button"); if (!b) return; $("pSex").querySelector(`[data-v="${b.dataset.v}"]`).click(); wlSex(); };
// Overslaan: the first open still ends on Vandaag (with Push / Pull if nothing was chosen), the replay just closes.
$("welcomeSkip").onclick = $("wlSkipAll").onclick = () => wlReplay ? closeWelcome() : obStart();
$("welcome").addEventListener("keydown", e => {
  const rtl = document.documentElement.dir === "rtl";
  if (e.key === "ArrowRight") wlGo(wlAt + (rtl ? -1 : 1));
  if (e.key === "ArrowLeft") wlGo(wlAt + (rtl ? 1 : -1));
  if (e.key === "Escape") closeWelcome();
});

// ---------- Onboarding: language, a short tour, your scheme and two days, then Vandaag with Start training ----------
// No account needed, and there is always a scheme: a new device starts with Push / Pull (see the start-up code).
// OB_HINT holds the moment the tour ended; the hint at the first set stays until a set is logged after it.
// OB_ACCT is set once the account proposal (after a finished workout) was answered.
const OB_HINT = "ppl.obHint", OB_ACCT = "ppl.obAcct", OB_SCHEME = "pp2";
function obStart(){
  editing = false;
  lsSet(OB_HINT, new Date().toISOString());
  focusKey = null;   // focus mode starts at the first exercise
  closeWelcome(); showPage("today"); render();
  window.scrollTo({ top: 0, behavior: "instant" });
}
$("obGo").onclick = obStart;
// Mark the first open set row after every render of the exercise list, until the first set is in the log.
function obMark(){
  const since = lsGet(OB_HINT, ""); if (!since) return;
  if (Object.values((log[today()] || {}).ex || {}).some(e => e.sets.some(x => x.t > since))){ try { localStorage.removeItem(OB_HINT); } catch {} return; }
  const f = editing ? null : $("exercises").querySelector("li.focused form.sr.act") || $("exercises").querySelector("form.sr.act"); if (!f || f.closest(".ob-first")) return;
  f.closest("li").classList.add("ob-first");
  const p = document.createElement("p"); p.className = "ob-hint";
  p.textContent = "Doe je eerste set en tik op ‘Set opslaan’. Laat je de vakjes leeg, dan telt het grijze voorstel.";
  (f.closest(".sets") || f).before(p);
}
new MutationObserver(obMark).observe($("exercises"), { childList: true });
// After a finished workout, without a login: propose an account once, no obligation.
function obAccount(){
  const p = $("finishPanel");
  if (p.hidden || !STANDALONE || sbSession || lsGet(OB_ACCT, 0) || p.querySelector(".ob-acct") || !p.lastElementChild) return;
  const d = document.createElement("div"); d.className = "ob-acct";
  d.innerHTML = `<b>Bewaar je gegevens op al je toestellen</b><p>Met een gratis account staan je trainingen veilig en op elk toestel. Het hoeft niet: zonder account blijft alles op dit toestel.</p>
    <div class="entry-row"><button class="ghost wide" type="button" data-ob-later>Later</button><button class="save" type="button" data-ob-acct>Account maken</button></div>`;
  p.lastElementChild.before(d);
  d.querySelector("[data-ob-later]").onclick = () => { lsSet(OB_ACCT, 1); d.remove(); };
  d.querySelector("[data-ob-acct]").onclick = () => {
    lsSet(OB_ACCT, 1); p.hidden = true;
    if ($("settings").hidden) $("settingsBtn").click();
    $("sfData").open = true;
    renderAccount();
    // once Instellingen has its full height: the account block just under the top bar
    setTimeout(() => { const top = document.querySelector(".top"); window.scrollTo({ top: Math.max(0, $("acctBox").getBoundingClientRect().top + window.scrollY - (top ? top.getBoundingClientRect().height + 10 : 10)), behavior: "instant" }); }, 250);
  };
}
new MutationObserver(obAccount).observe($("finishPanel"), { childList: true, attributes: true, attributeFilter: ["hidden"] });

// Swipe: the strip follows your finger, a short flick or a third of the width turns the page.
let wlX = null, wlY = 0, wlT = 0, wlDrag = false;
const wlTrackEl = $("wlTrack");
wlTrackEl.addEventListener("touchstart", e => { if (e.touches.length > 1) return; wlX = e.touches[0].clientX; wlY = e.touches[0].clientY; wlT = Date.now(); wlDrag = false; }, { passive: true });
wlTrackEl.addEventListener("touchmove", e => {
  if (wlX == null) return;
  const dx = e.touches[0].clientX - wlX, dy = e.touches[0].clientY - wlY;
  if (!wlDrag){ if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)){ wlX = null; return; } if (Math.abs(dx) < 10) return; wlDrag = true; wlTrackEl.style.transition = "none"; }
  const rtl = document.documentElement.dir === "rtl", n = wlSlides().length;
  const edge = (dx > 0) !== rtl ? wlAt === 0 : wlAt === n - 1;   // past the first or last page: resist
  wlTrackEl.style.transform = `translateX(calc(${(rtl ? 1 : -1) * wlAt * 100}% + ${edge ? dx / 3 : dx}px))`;
}, { passive: true });
wlTrackEl.addEventListener("touchend", e => {
  if (wlX == null) return;
  const dx = e.changedTouches[0].clientX - wlX, rtl = document.documentElement.dir === "rtl", w = wlTrackEl.parentElement.clientWidth || 300;
  const fast = Date.now() - wlT < 300 && Math.abs(dx) > 30;
  wlX = null; wlTrackEl.style.transition = "";
  if (wlDrag && (fast || Math.abs(dx) > w / 3)) wlGo(wlAt + ((dx < 0) !== rtl ? 1 : -1)); else if (wlDrag) wlGo(wlAt);
  wlDrag = false;
}, { passive: true });
wlTrackEl.addEventListener("touchcancel", () => { if (wlDrag){ wlTrackEl.style.transition = ""; wlGo(wlAt); } wlX = null; wlDrag = false; }, { passive: true });


