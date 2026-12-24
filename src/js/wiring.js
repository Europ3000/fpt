// ---------- Buttons and gestures of the training page, forms, tabs ----------
$("restPlus").onclick = () => { restEnd = Math.max(restEnd, Date.now()) + 30000; $("restBar").classList.remove("over"); if (!restTimer) restTimer = setInterval(tickRest, 250); tickRest(); restPlan(); };
$("restStop").onclick = stopRest;
$("finishBtn").onclick = finishWorkout;
$("focusToggle").onclick = () => { setDayMore(false); showExercise(!focusOn); };
$("trainStart").onclick = () => showExercise(true);
function showExercise(focus){ focusOn = focus; devSet("ppl.focus", focusOn); focusKey = null; stopRest(); sessionOn = focusOn; watchAt = Date.now(); renderExercises();
  // look at the first exercise, not the top of the page
  const c = document.querySelector("#exercises .ex.focused") || document.querySelector("#exercises .ex:not(.finished)") || document.querySelector("#exercises .ex");
  if (c) window.scrollTo({ top: Math.max(0, c.getBoundingClientRect().top + window.scrollY - headerOffset()), behavior: "instant" }); };
$("fPrev").onclick = () => focusStep(-1);
$("fNext").onclick = () => focusStep(1);
// Swipe left/right between exercises in focus mode.
let touchX = null, touchY = null;
$("exercises").addEventListener("touchstart", e => { touchX = e.touches[0].clientX; touchY = e.touches[0].clientY; }, { passive: true });
$("exercises").addEventListener("touchend", e => {
  if (!document.body.classList.contains("focus") || touchX == null) return;
  const dx = e.changedTouches[0].clientX - touchX, dy = e.changedTouches[0].clientY - touchY;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5 && !e.target.closest("input,textarea")) focusStep(dx < 0 ? 1 : -1);
  touchX = null;
}, { passive: true });
$("newScheme").addEventListener("submit", createScheme);
$("nsCancel").onclick = nsBack;
$("pickToggle").onclick = () => setPicker(!pickOpen);
$("pickSearch").addEventListener("input", () => { orderEditing = false; renderPicker(); });
$("ownScheme").onclick = () => { const cat = pickCat; setPicker(false); openNewScheme(cat); };
delBtns().forEach(b => b.onclick = deleteScheme);
$("orderScheme").onclick = () => { orderEditing = !orderEditing; orderCat = pickCat; $("pickSearch").value = ""; renderPicker(); };
$("addProg").addEventListener("change", () => { addProgOpen = null; renderAddProg(); });
setupModules();
document.querySelectorAll(".mod-today").forEach(b => b.onclick = () => selectDay(today(), b.dataset.from));
$("calIcsMonth").onclick = toggleCalPanel;
$("heatWrap").onclick = toggleHeatZoom;
$("heatWrap").onkeydown = e => { if (e.key === "Enter" || e.key === " "){ e.preventDefault(); toggleHeatZoom(); } };
document.querySelectorAll("#calPanel [data-range]").forEach(b => b.onclick = () => exportRange(b.dataset.range));
$("calPrev").onclick = () => { const [y, m] = calMonth.split("-").map(Number); const d = new Date(y, m - 2, 1); calMonth = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); renderCalendar(); };
$("calNext").onclick = () => { const [y, m] = calMonth.split("-").map(Number); const d = new Date(y, m, 1); calMonth = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); renderCalendar(); };
// Today's weight (kg) and waist (cm), from the Lichaam block or from a body weight goal. False = not a valid number.
function saveBodyWeight(w){
  if (!(w > 20 && w < 400)){ toast("Vul je gewicht in " + U() + " in"); return false; }
  prefs.body = Object.assign({}, prefs.body, { [today()]: w }); savePrefs();
  renderBodyWeight(); renderProfile(); toast("Gewicht opgeslagen: " + fw(w)); return true;
}
function saveWaist(cm){
  if (!(cm >= 40 && cm <= 200)){ toast("Vul je tailleomtrek in, bv. 85 cm of 33,5 inch"); return false; }
  prefs.waist = Object.assign({}, waistLog(), { [today()]: Math.round(cm * 10) / 10 }); clearProfileWaist(); savePrefs();
  renderBodyChart(); renderProfile(); demoRefit(); toast("Tailleomtrek opgeslagen: " + physFmt("tw", toWaist(cm))); return true;
}
$("bwForm").addEventListener("submit", e => {
  e.preventDefault();
  if (saveBodyWeight(fromU(parseFloat(String($("bwInput").value.trim() || $("bwInput").placeholder).replace(",", "."))))) $("bwInput").value = "";
});
// The tabs at the bottom: every page keeps its own scroll position; a tap on the tab you are on goes to the top.
const pageY = {};
function tabTo(p){
  if (page === p){ window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }); return; }
  pageY[page] = window.scrollY; showPage(p); window.scrollTo(0, p === "plan" ? 0 : pageY[p] || 0);
}
$("viewTrain").onclick = () => tabTo("train");
$("viewStats").onclick = () => tabTo("stats");
$("viewPlan").onclick = () => tabTo("plan");
$("viewToday").onclick = () => tabTo("today");
$("settingsBtn").onclick = () => { const st = $("settings"); closeFriends(); st.hidden = !st.hidden; $("settingsBtn").setAttribute("aria-expanded", !st.hidden); renderSettings(); renderProfile(); if (!st.hidden) window.scrollTo(0, 0); };
$("settingsClose").onclick = () => { $("settings").hidden = true; $("settingsBtn").setAttribute("aria-expanded", false); };
$("settingsSummary").onclick = () => openSummary();
$("showWelcomeBtn").onclick = () => { $("settings").hidden = true; showWelcome(true); };
$("segStyle").onclick = e => { const b = e.target.closest("button"); if (!b) return; devSet(LS_STYLE, b.dataset.v); applyTheme(); renderSettings(); };
$("segTheme").onclick = e => { const b = e.target.closest("button"); if (!b) return; devSet(LS_THEME, b.dataset.v); applyTheme(); renderSettings(); };

