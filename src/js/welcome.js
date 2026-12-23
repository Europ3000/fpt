// ---------- Own schemes, welcome ----------

// [form title, name example, days example, default days, note on the new scheme]
const NS_KINDS = {
  "": ["Eigen schema maken", "Bv. Mijn split", "Bv. Borst + triceps, Rug + biceps, Benen", "Dag A, Dag B", "Eigen schema. Voeg via Aanpassen oefeningen toe."],
  crd: ["Eigen cardioprogramma maken", "Bv. Mijn loopschema", "Bv. Rustig, Intervallen, Lang", "Training A", "Eigen cardioprogramma. Voeg via Aanpassen oefeningen toe."],
  cls: ["Eigen groepsles maken", "Bv. Mijn bootcamp", "Bv. Kracht, Conditie", "Les A", "Eigen groepsles. Voeg via Aanpassen oefeningen toe."],
  kine: ["Eigen kineprogramma maken", "Bv. Knie na operatie", "Bv. Fase 1, Fase 2, Fase 3", "Fase 1, Fase 2", "Eigen kineprogramma. Voeg via Aanpassen de oefeningen toe, bv. die van je kinesitherapeut."],
  mind: ["Eigen meditatie maken", "Bv. Avondroutine", "Bv. Ochtend, Avond", "Sessie A", "Eigen meditatie of ademhaling. Voeg via Aanpassen oefeningen toe."]
};
let newKind = "";
function openNewScheme(kind){
  newKind = kind || "";
  const k = NS_KINDS[newKind];
  $("newScheme").querySelector("h2").textContent = k[0];
  $("nsName").placeholder = k[1]; $("nsDays").placeholder = k[2]; $("nsDays").value = k[3];
  $("newScheme").hidden = false; $("nsName").focus();
  $("newScheme").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
}
function createScheme(e){
  e.preventDefault();
  const name = $("nsName").value.trim();
  if (!name){ toast("Geef je schema een naam."); return; }
  const dayNames = $("nsDays").value.split(",").map(x => x.trim()).filter(Boolean).slice(0, 7);
  const id = "c" + Date.now().toString(36);
  const made = { id, name, note: NS_KINDS[newKind][4], days: (dayNames.length ? dayNames : [NS_KINDS[newKind][3].split(",")[0].trim()]).map(n => ({ name: n, focus: "", ex: [] })) };
  if (newKind) made[newKind] = true;   // shows up in its own row: group classes, physio or meditation
  prefs.custom = (prefs.custom || []).concat([made]);
  savePrefs();
  $("newScheme").hidden = true; $("nsName").value = "";
  view = { scheme: id, day: 0 }; lsSet(LS_VIEW, view);
  editing = true; render();
  toast("Schema gemaakt. Voeg nu oefeningen toe.");
}

let deleteArmed = "";   // id of the scheme whose delete button was tapped once
const delBtns = () => [$("schemeDelete"), $("schemeDelete2")];
function deleteScheme(){
  const s = scheme(); if (!isCustom(s)) return;
  if (deleteArmed !== s.id){ deleteArmed = s.id; delBtns().forEach(b => b.textContent = "Zeker? Tik nog eens om \"" + s.name + "\" te verwijderen"); return; }
  deleteArmed = ""; delBtns().forEach(b => b.textContent = "Dit eigen schema verwijderen");
  prefs.custom = prefs.custom.filter(c => c.id !== s.id); savePrefs();
  layouts = Object.fromEntries(Object.entries(layouts).filter(([key]) => !key.startsWith(s.id + ":"))); saveLayouts();
  view = { scheme: SCHEMES[0].id, day: 0 }; lsSet(LS_VIEW, view); editing = false; render();
  toast("Schema verwijderd. Je gelogde trainingen blijven bewaard.");
}

let wlAt = 0;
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
  $("welcomeStartNote").textContent = g === "endurance" ? "Wil je naar een 5 km, halve of hele marathon? Stel dat later in bij Doelen: dan maakt FPT een loopschema per week." : "Je kan dit later altijd wijzigen of een eigen schema maken.";
  $("welcomeSchemes").innerHTML = list.map(s => `<button type="button" class="wl-scheme" data-s="${esc(s.id)}">${s.id === rec ? `<em class="wl-rec">Aanbevolen</em>` : ""}<b>${esc(s.name)}</b><small>${esc(s.days.map(d => d.name).join(" · "))}</small></button>`).join("");
  $("welcomeSchemes").querySelectorAll("[data-s]").forEach(b => b.onclick = () => {
    view = { scheme: b.dataset.s, day: 0 }; lsSet(LS_VIEW, view); closeWelcome(); showPage("train"); render(); window.scrollTo(0, 0);
  });
}
showWelcome.wire = () => $("wlGoals").querySelectorAll("[data-goal]").forEach(b => b.onclick = () => { setTrainGoal(b.dataset.goal); $("wlGoals").innerHTML = goalButtons(); showWelcome.wire(); wlGo(wlAt + 1); });
// First use: the device language is preselected, one tap picks yours and moves on.
const LANG_PICK = { nl: "Kies je taal", en: "Choose your language", fr: "Choisissez votre langue", es: "Elige tu idioma", de: "Wähle deine Sprache",
  it: "Scegli la tua lingua", pt: "Escolha o seu idioma", ru: "Выберите язык", zh: "选择你的语言", ar: "اختر لغتك", hi: "अपनी भाषा चुनें" };
const deviceLang = () => (navigator.languages || [navigator.language || ""]).map(x => String(x).slice(0, 2).toLowerCase()).find(x => LOCALES[x]) || "nl";
function renderLangSlide(){
  $("wlLangTitle").innerHTML = esc(LANG_PICK[lang]) + (lang !== "en" ? `<small>${esc(LANG_PICK.en)}</small>` : "");
  $("wlLangs").innerHTML = LANGS.map(([c, n]) => `<button type="button" class="wl-langbtn" data-l="${c}" lang="${c}" dir="${c === "ar" ? "rtl" : "ltr"}" aria-pressed="${c === lang}">${esc(n)}</button>`).join("");
  $("wlLangs").querySelectorAll("[data-l]").forEach(b => b.onclick = () => { setLang(b.dataset.l); renderLangSlide(); $("wlNext").focus({ preventScroll: true }); });
}
// First open: language, a short how-to you swipe through (tabs, training, progress, tips), then your profile
// (birth date, sex, height) with the start button. Goal and days per week are asked later in the app.
// "Uitleg opnieuw tonen" in Instellingen: the how-to and the pitch again, skip language/days/scheme (already set).
const WL_SKIP_FIRST = ["summary", "hero", "inzicht", "goal", "days", "start"], WL_SKIP_REPLAY = ["lang", "summary", "days", "start"];
let wlReplay = false;
const wlSex = () => $("wSex").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === sexOf()));
const wlSlides = () => [...document.querySelectorAll(".wl-slide")].filter(sl => !sl.hidden);
function showWelcome(replay){
  wlReplay = !!replay;
  const wireDays = () => $("wlDays").querySelectorAll("[data-days]").forEach(b => b.onclick = () => { setDaysPerWeek(+b.dataset.days); $("wlDays").innerHTML = dayButtons(); wireDays(); welcomeSchemeList(); wlGo(wlAt + 1); });
  $("wlDays").innerHTML = dayButtons(); wireDays();
  $("wlGoals").innerHTML = goalButtons();
  showWelcome.wire();
  if (!localStorage.getItem("ppl.lang") && !prefs.lang) setLang(deviceLang());
  renderLangSlide();
  welcomeSchemeList();
  $("welcomeSchemes").querySelectorAll("[data-s]").forEach(b => b.onclick = () => {
    view = { scheme: b.dataset.s, day: 0 }; lsSet(LS_VIEW, view); closeWelcome(); showPage("train"); render(); window.scrollTo(0, 0);
  });
  const pr = prefs.profile || {}, kg0 = latestBw();
  birthShow("wBirth", pr.birth); $("wAgeNote").textContent = ageNote(pr); $("wHeight").value = pr.height || ""; $("wWeight").value = kg0 ? fmt(toU(kg0)) : ""; $("wWUnit").textContent = U(); wlSex();
  $("obGo").hidden = wlReplay;   // the first open ends on the profile: start from there
  $("wlLogo").innerHTML = document.querySelector(".brand .logo").outerHTML;
  const skip = replay ? WL_SKIP_REPLAY : WL_SKIP_FIRST;
  document.querySelectorAll(".wl-slide").forEach(sl => { sl.hidden = skip.includes(sl.dataset.wl); });
  $("wlDots").innerHTML = wlSlides().map(() => "<i></i>").join("");
  $("welcome").hidden = false;
  mountDemo($("wlDemo"), "Bench Press", "push");
  wlGo(0);
}
function wlGo(i){
  const slides = wlSlides(), n = slides.length;
  wlAt = Math.max(0, Math.min(n - 1, i));
  if (slides[wlAt].dataset.wl === "start") welcomeSchemeList();   // follows the goal picked a few slides earlier
  $("wlTrack").parentElement.scrollLeft = 0; // focus moving inside a slide must not shift the strip
  $("wlTrack").style.transform = `translateX(${(document.documentElement.dir === "rtl" ? 1 : -1) * wlAt * 100}%)`;
  slides.forEach((sl, j) => { sl.setAttribute("aria-hidden", j !== wlAt); sl.inert = j !== wlAt; });
  [...$("wlDots").children].forEach((d, j) => d.classList.toggle("on", j === wlAt));
  $("wlCount").textContent = `${wlAt + 1} / ${n}`;
  $("wlCount").hidden = $("wlDots").parentElement.hidden = n < 2;   // the first start is a single screen
  $("wlBack").hidden = !wlAt;
  $("wlNext").hidden = wlAt === n - 1;
  $("wlNext").textContent = slides[wlAt].dataset.wl === "hero" ? "Laten we beginnen" : "Volgende";
}
function closeWelcome(){ $("welcome").hidden = true; if (!lsGet("ppl.welcomed", false) || !(prefs.dev || {})["ppl.welcomed"]) devSet("ppl.welcomed", true); }
// "Over jou": the answers go through the same saving as the profile in Instellingen.
[["wBirth", "pBirth"], ["wHeight", "pHeight"], ["wWeight", "pWeight"]].forEach(([w, p]) => $(w).addEventListener("change", () => { $(p).value = $(w).value; saveProfileField(p); if (w === "wBirth") $("wAgeNote").textContent = ageNote(prefs.profile || {}); }));
$("wlNext").onclick = () => { if (document.activeElement && document.activeElement.closest(".wl-fields")) document.activeElement.blur(); wlGo(wlAt + 1); };
$("wlBack").onclick = () => wlGo(wlAt - 1);
$("wSex").onclick = e => { const b = e.target.closest("button"); if (!b) return; $("pSex").querySelector(`[data-v="${b.dataset.v}"]`).click(); wlSex(); };
// Overslaan: the first open still starts at the first set, the replay just closes.
$("welcomeSkip").onclick = () => wlReplay ? closeWelcome() : obStart();
$("welcome").addEventListener("keydown", e => {
  const rtl = document.documentElement.dir === "rtl";
  if (e.key === "ArrowRight") wlGo(wlAt + (rtl ? -1 : 1));
  if (e.key === "ArrowLeft") wlGo(wlAt + (rtl ? 1 : -1));
  if (e.key === "Escape") closeWelcome();
});

// ---------- Onboarding: first start is one screen (language + start), then straight to the first set ----------
// No account needed, and the scheme is already there: a new device starts with Push / Pull (see the start-up code).
// OB_HINT holds the moment you pressed start; the hint at the first set stays until a set is logged after it.
// OB_ACCT is set once the account proposal (after a finished workout) was answered.
const OB_HINT = "ppl.obHint", OB_ACCT = "ppl.obAcct", OB_SCHEME = "pp2";
function obStart(){
  editing = false;
  lsSet(OB_HINT, new Date().toISOString());
  focusKey = null;   // focus mode starts at the first exercise
  closeWelcome(); showPage("train"); render();
  // Straight to the first set, past the scheme lists. Not a smooth scroll: a render during start-up would stop it halfway.
  obMark();
  const ex = document.querySelector("#exercises .ob-first"), top = document.querySelector(".top");
  window.scrollTo({ top: ex ? Math.max(0, ex.getBoundingClientRect().top + window.scrollY - (top ? top.getBoundingClientRect().height + 10 : 10)) : 0, behavior: "instant" });
}
$("obGo").onclick = obStart;
// Mark the first open set row after every render of the exercise list, until the first set is in the log.
function obMark(){
  const since = lsGet(OB_HINT, ""); if (!since) return;
  if (Object.values((log[today()] || {}).ex || {}).some(e => e.sets.some(x => x.t > since))){ try { localStorage.removeItem(OB_HINT); } catch {} return; }
  const f = editing ? null : $("exercises").querySelector("li.focused form.sr.act") || $("exercises").querySelector("form.sr.act"); if (!f || f.closest(".ob-first")) return;
  f.closest("li").classList.add("ob-first");
  const p = document.createElement("p"); p.className = "ob-hint";
  p.textContent = "Doe je eerste set en tik op ✓. Laat je de vakjes leeg, dan telt het grijze voorstel.";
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
    renderAccount();
    // once Instellingen has its full height: the account block just under the top bar
    setTimeout(() => { const top = document.querySelector(".top"); window.scrollTo({ top: Math.max(0, $("acctBox").getBoundingClientRect().top + window.scrollY - (top ? top.getBoundingClientRect().height + 10 : 10)), behavior: "instant" }); }, 250);
  };
}
new MutationObserver(obAccount).observe($("finishPanel"), { childList: true, attributes: true, attributeFilter: ["hidden"] });
$("obRestartBtn").onclick = () => { $("settings").hidden = true; $("settingsBtn").setAttribute("aria-expanded", false); showWelcome(); };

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


