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
// The category the exercise picker opens on for an empty day, per kind of scheme
const NS_FIRST = { "": "push", crd: "cardio", cls: "class", spt: "legs", kine: "kine", mind: "mind" };
const nsLabel = n => tr(NL[n] ? NL[n][0] : n);

// The wizard: step 0 name + starting point, step 1 the days, step 2 the exercises per day.
let newKind = "", nsAt = 0, ns = null;
function openNewScheme(kind){
  newKind = kind || "";
  ns = { name: "", start: "", days: [{ name: NS_KINDS[newKind][3], focus: "", ex: [] }], day: 0 };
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
      <div class="add-grid" id="nsPick">${pickerHtml("nsp")}</div>`;
    nsPicker.at = "";
    wirePickerFolds(nsPicker); wheelSideways($("nspCats"));
    $("nspName").oninput = () => renderPickerList(nsPicker);
    // Enter takes the first exercise found, or else your own name.
    $("nspName").onkeydown = e => {
      if (e.key !== "Enter") return;
      e.preventDefault();
      const hit = $("nspFound").querySelector(".add-hit");
      if (hit){ if (hit.dataset.add) hit.click(); } else if (!$("nspOwnBtn").hidden) $("nspOwnBtn").click();
    };
    $("nspOwnBtn").onclick = () => nsPicker.add($("nspName").value.trim());
    nsRenderDay();
  }
}
// The same exercise picker as under Oefeningen aanpassen, here for the chosen day of the new routine.
const nsPicker = makePicker("nsp", { day: () => "ns" + ns.day, items: () => ns.days[ns.day].ex, first: () => NS_FIRST[newKind],
  add: n => nsChange(ex => {
    if (!ex.some(e => e[0].toLowerCase() === n.toLowerCase())) ex.push(libItem(n) || defaultItem(n, nsPicker.cat));
    $("nspName").value = "";
  }),
  remove: n => nsChange(ex => { const at = ex.findIndex(e => e[0].toLowerCase() === n.toLowerCase()); if (at >= 0) ex.splice(at, 1); }) });
// The list of the day sits above the picker and grows or shrinks: scroll along, so the picker stays under your finger.
function nsChange(fn){
  const top = () => $("nsPick").getBoundingClientRect().top, was = top();
  fn(ns.days[ns.day].ex); nsRenderDay();
  const d = top() - was; if (Math.abs(d) > 1) window.scrollBy({ top: d, behavior: "instant" });
}
// Step 3: the day tabs, the exercises of the chosen day and the picker.
function nsRenderDay(){
  const d = ns.days[ns.day];
  $("nsDayTabs").innerHTML = ns.days.map((x, i) => `<button type="button" class="chip" data-tab="${i}" aria-pressed="${i === ns.day}">${esc(x.name)} <small>(${x.ex.length})</small></button>`).join("");
  $("nsDayTabs").querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { ns.day = +b.dataset.tab; nsRenderDay(); });
  $("nsEx").innerHTML = d.ex.length ? d.ex.map((e, i) => `<li><span translate="no">${esc(nsLabel(e[0]))}</span><small>${esc(e[1])} × ${esc(e[2])}</small><button type="button" data-del="${i}" aria-label="Verwijderen">×</button></li>`).join("")
    : `<li class="ns-empty">${esc(tr("Nog geen oefeningen. Tik hieronder op een oefening om ze toe te voegen."))}</li>`;
  $("nsEx").querySelectorAll("[data-del]").forEach(b => b.onclick = () => { d.ex.splice(+b.dataset.del, 1); nsRenderDay(); });
  renderPickerList(nsPicker);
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
function wlExamples(){
  $("wlPhases").innerHTML = findScheme("kine-lowback").days.map((d, i) => `<span${i ? "" : ' class="on"'}>${esc(d.name)}</span>`).join("");
  document.querySelectorAll(".wl-ex").forEach(sl => {
    const box = sl.querySelector(".wl-demo"); if (!box) return;
    sl.querySelector(".wl-how").textContent = (NL[box.dataset.ex] || ["", ""])[1];
  });
}
// An animation only runs while its slide is in view.
// "Kies een routine": the overview of Training in small. A dot taps Push / Pull; you can tap around yourself, nothing is set up.
let wlOvCat = "", wlOvId = "", wlOvAll = false, wlOvT = 0;
function wlOverview(){
  $("wlOvCats").innerHTML = PICK_CATS.map(([k, label]) => `<button type="button" class="chip" data-c="${k}" aria-pressed="${k === wlOvCat}">${esc(label)}</button>`).join("");
  const more = schemeMore(), all = catSchemes(wlOvCat).filter(s => !(prefs.custom || []).some(c => c.id === s.id)), list = all.slice().sort((a, b) => (b.id === "pp2") - (a.id === "pp2") || more.includes(a.id) - more.includes(b.id));
  if (list.length > 2 && list[0].id === "pp2") list.splice(2, 0, list.shift());   // in the middle of the overview, not on top
  const shown = wlOvAll || list.length <= 6 ? list : list.slice(0, 5), rest = list.length - shown.length;
  $("wlOv").innerHTML = shown.map(s => `<button type="button" class="pick-card" data-id="${esc(s.id)}" aria-pressed="${s.id === wlOvId}"><b>${esc(schemeTitle(s))}</b><small>${s.days.length === 1 ? "1 dag" : `${s.days.length} ${s.kine ? "fases" : "dagen"}`}</small></button>`).join("")
    + (rest ? `<button type="button" class="pick-card pick-more" aria-label="Nog ${rest} routines tonen">⋯ (${rest})</button>` : "");
  const cur = wlOvId && findScheme(wlOvId);
  $("wlPP").classList.toggle("off", !cur);
  const pp = cur || findScheme("pp2");
  $("wlPP").innerHTML = pp.days.slice(0, 2).map((d, i) => `<div><b>${esc(d.name)}</b><ul translate="no">${exercisesFor(pp, i).slice(0, 3).map(e => `<li><span>${esc(e[0])}</span></li>`).join("")}</ul></div>`).join("");
}
function wlOvPlay(on){
  clearTimeout(wlOvT); if (!on) return;
  wlOvCat = ""; wlOvAll = false; wlOvId = reduceMotion ? "pp2" : ""; wlOverview();
  if (reduceMotion) return;
  const card = () => $("wlOv").querySelector('[data-id="pp2"]');
  wlOvT = setTimeout(() => {
    card().classList.add("tapped");
    wlOvT = setTimeout(() => { wlOvId = "pp2"; wlOverview(); }, 900);
  }, 1100);
}
$("wlOvCats").addEventListener("click", e => { const b = e.target.closest("[data-c]"); if (!b) return; clearTimeout(wlOvT); wlOvCat = b.dataset.c; wlOvAll = false; wlOvId = ""; wlOverview(); });
$("wlOv").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; clearTimeout(wlOvT); if (b.dataset.id) wlOvId = b.dataset.id; else wlOvAll = true; wlOverview(); });
function wlDemos(slide){
  wlOvPlay(slide.dataset.wl === "vbpush"); tryStart(slide.dataset.wl === "oefenset");
  document.querySelector(".wl").classList.toggle("see", slide.dataset.wl === "lang");   // the first card lets the picture behind it through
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
  $("wlLangs").innerHTML = LANGS.map(([c, n]) => `<button type="button" class="wl-langbtn" data-l="${c}" lang="${c}" dir="${c === "ar" ? "rtl" : "ltr"}" aria-pressed="${c === lang}">${esc(n)}</button>`).join("")
    // "Volgende" takes the free place after the last language (this slide has no bar under it)
    + `<button type="button" class="wl-langbtn wl-golang">${esc(tr("Volgende"))}</button>`;
  $("wlLangs").querySelector(".wl-golang").onclick = () => wlGo(wlAt + 1);
  $("wlLangs").querySelectorAll("[data-l]").forEach(b => b.onclick = () => { setLang(b.dataset.l); renderLangSlide(); $("wlLangs").querySelector(".wl-golang").focus({ preventScroll: true }); });
}
// First open: language, then a welcome slide (swipe on or skip), the tabs, three examples, "Wat brengt je hier?" (wish.js), the film
// that sets up your week in the app itself (tour-film.js), your week, sets, muscles, looks, then your profile with the start button.
// The film shows how to pick and plan a routine, so the slides about that are only in the full tour.
// The full tour (#uitleg) has all of these and the extra slides of WL_MORE, in chapters (tutorial.js). The first start stays short.
const WL_SKIP = ["summary", "inzicht", "goal", "start"];
const WL_MORE = ["inhoud", "app", "tekens", "woorden", "leesbaar", "schema", "eerste", "oefenset", "sets", "zwaar", "knoppen", "meldrust", "foutje", "planning", "eigen", "oefening", "meer", "volgen",
  "kalender", "vast", "doelen", "beginscherm", "gegevens", "nieuw", "hulp"];
const WL_SKIP_FIRST = [...WL_SKIP, ...WL_MORE], WL_SKIP_REPLAY = NATIVE ? [...WL_SKIP, "beginscherm"] : WL_SKIP;
let wlReplay = false, wlAsk = false;   // wlAsk: only the trainer's question again, opened from Planning (trainerAsk)
const wlSex = () => $("wSex").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === sexOf()));
const wlSlides = () => [...document.querySelectorAll(".wl-slide")].filter(sl => !sl.hidden);
function showWelcome(replay, ask){
  wlReplay = !!replay; wlAsk = !!ask;
  wlEmpty(); wlBase = null; $("wlWish").value = ""; renderWish(); wlExamples();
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
  if (wlReplay) bookOrder();
  if (NATIVE) document.querySelectorAll(".wl-slide [data-web]").forEach(x => { x.hidden = true; });   // no browser around the app
  $("obGo").hidden = wlReplay;   // the first open ends on the profile: start from there
  $("wlLogo").innerHTML = document.querySelector(".brand .logo").outerHTML;
  $("wlIntro").textContent = wlReplay ? "Dit is de volledige uitleg, met alle functies en planningstools." : "Eén app voor je hele training, in vier tabbladen.";
  const skip = replay ? WL_SKIP_REPLAY : WL_SKIP_FIRST;
  document.querySelectorAll(".wl-slide").forEach(sl => { sl.hidden = wlAsk ? !["kies", "klaar"].includes(sl.dataset.wl) : skip.includes(sl.dataset.wl); });
  $("wlFilm").hidden = wlAsk; $("wlSwap").hidden = !wlAsk || !planCount();
  $("wlDots").innerHTML = wlSlides().length > 9 ? "" : wlSlides().map(() => "<i></i>").join("");   // the full tour: no room for dots on a phone, the count on top is enough
  $("welcome").hidden = false;
  wlPictures(); drawTrainers();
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
  const slides = wlSlides(), n = slides.length, was = wlAt;
  wlAt = Math.max(0, Math.min(n - 1, i));
  $("opening").style.setProperty("--p", n > 1 ? (wlAt / (n - 1)).toFixed(3) : 0);   // the sun in the opening screen climbs with you
  // Past "Wat brengt je hier?" only with an answer, and through the film (once per week it sets up); swiping and the arrow keys too.
  // The full tour does not ask an answer: "Je week staat klaar" is only there once you gave one.
  if (wlReplay && slides[wlAt].dataset.wl === "klaar" && !wlReady()) wlAt += wlAt >= was ? 1 : -1;
  const kies = slides.findIndex(sl => sl.dataset.wl === "kies"), film = !wlAsk && kies >= 0 && (wlReplay ? slides[wlAt].dataset.wl === "klaar" : wlAt > kies) && wlReady() && filmSeen !== wlSig();
  if (kies >= 0 && (film || (!wlReplay && !wlReady()))) wlAt = Math.min(wlAt, kies);
  if (slides[wlAt].dataset.wl === "klaar") renderDone();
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
  $("welcomeSkip").style.visibility = id === "lang" || (last && wlReplay) ? "hidden" : "";   // first pick a language
  $("welcomeSkip").textContent = wlAsk ? "Annuleren" : wlReplay ? "Stoppen" : "Overslaan";
  $("wlNext").hidden = last && !wlReplay && !wlAsk;   // the first open ends with its own start button
  $("wlNext").textContent = last ? (wlAsk ? "Zet in mijn planning" : "Klaar") : id === "kies" && !wlAsk ? "Stel mijn week in" : "Volgende";
  $("wlMenu").hidden = true; if (wlReplay) bookBar(id, last);
  wlGate();
  if (wlAt !== was) $("welcome").scrollTop = 0;   // a new slide starts at its top
  if (film) filmStart();
}
// The opening screen (#opening, a new device only) lies behind the tour and fades to Vandaag when that closes.
function openingDone(now){
  const c = document.documentElement.classList, end = () => c.remove("first", "first-go", "first-out");
  if (now) return end();
  c.add("first-out"); setTimeout(end, 500);
}
// From Planning only the last button (done) puts the new week in place; every other way out leaves your planning as it was.
function closeWelcome(done){
  if (["#welkom", "#uitleg"].includes(location.hash)) try { history.replaceState(null, "", location.pathname + location.search); } catch {}
  if (window.FPT_TOUR) return location.reload();   // the slides from the link #welkom or #uitleg: back to your own app and data
  if (wlAsk && done !== true) wlEmpty(); wlAsk = false; openingDone(); wlLook(false); $("welcome").hidden = true; wlApply(); if (!lsGet("ppl.welcomed", false) || !(prefs.dev || {})["ppl.welcomed"]) devSet("ppl.welcomed", true); }
// "Over jou": the answers go through the same saving as the profile in Instellingen.
$("wHeightIn").addEventListener("change", () => $("wHeight").dispatchEvent(new Event("change")));
[["wBirth", "pBirth"], ["wHeight", "pHeight"], ["wWeight", "pWeight"]].forEach(([w, p]) => $(w).addEventListener("change", () => { $(p).value = $(w).value; if (w === "wHeight") $("pHeightIn").value = $("wHeightIn").value; saveProfileField(p); if (w === "wBirth") $("wAgeNote").textContent = ageNote(prefs.profile || {}); }));
$("wlNext").onclick = () => { if (document.activeElement && document.activeElement.closest(".wl-fields")) document.activeElement.blur(); if (wlAt === wlSlides().length - 1) closeWelcome(true); else wlGo(wlAt + 1); };
$("wlBack").onclick = () => wlGo(wlAt - 1);
$("wSex").onclick = e => { const b = e.target.closest("button"); if (!b) return; $("pSex").querySelector(`[data-v="${b.dataset.v}"]`).click(); wlSex(); };
// Overslaan: the first open still ends on Vandaag (with Push / Pull if nothing was chosen), the replay just closes.
// fptfit.app/#welkom, also from tourChoice: the slides of a new visitor (the script in the head keeps your data out of it)
addEventListener("hashchange", () => { if (["#welkom", "#uitleg"].includes(location.hash)) location.reload(); });
// "Uitleg opnieuw tonen": first choose which one, the slides of a new visitor or the full tour.
function tourChoice(){
  const sh = $("shareSheet");
  sh.setAttribute("aria-label", "Uitleg opnieuw tonen");
  sh.querySelector(".ss-body").innerHTML = `<h2>Welke uitleg wil je zien?</h2>
    <button type="button" class="wl-scheme tour-pick" data-short><b>Welkomstdia's</b><small>Kort: wat je ziet als je FPT voor het eerst opent. Je eigen gegevens en planning veranderen niet.</small></button>
    <button type="button" class="wl-scheme tour-pick" data-full><b>Volledige uitleg</b><small>Langer: de welkomstdia's en alle functies, rustig uitgelegd in hoofdstukken. Handig als je nieuw bent met de app of je telefoon.</small></button>`;
  sh.hidden = false;
  sh.querySelector("[data-short]").onclick = () => { location.hash = "welkom"; };
  sh.querySelector("[data-full]").onclick = () => { location.hash = "uitleg"; };
}
$("welcomeSkip").onclick = () => wlReplay || wlAsk ? closeWelcome() : obStart();
$("welcome").addEventListener("keydown", e => {
  const rtl = document.documentElement.dir === "rtl", typing = e.target.closest("input,textarea,select");
  if (typing && e.key.startsWith("Arrow")) return;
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


