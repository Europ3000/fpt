// ---------- The film in the tour: FPT sets up your week in the app itself, while you watch ----------
// After "Wat brengt je hier?" (wish.js) the tour card steps aside and a dot taps the app's own buttons: Wissel, the category, the
// routine, its weekdays, then Planning and Vandaag. No pictures: what you see is the app, in your language and style.
// Nothing depends on it: filmEnd puts the same week in place with wlPut, also when you skip it or a button was not found.
// A step: { say: new caption, on: () => the element, tap: click it, when: () => skip it if false, run: before it, hold: ms after it }.
let filmId = 0, filmSeen = "", filmTarget = null, filmPaused = false, filmRush = false, filmNotes = null, filmPos = null, filmAt = 0, filmScene = false;
const filmManual = () => reduceMotion;   // less motion: each caption waits for Volgende
function filmSteps(p){
  const name = id => tr(schemeTitle(findScheme(id))), st = [], q = (box, sel) => $(box).querySelector(sel);
  st.push({ say: "Kijk mee: FPT stelt je week nu in, in de app zelf.", on: () => $("viewTrain"), tap: true });
  p.list.forEach((x, i) => {
    const s = findScheme(x.id), cat = catOf(s), at = PICK_CATS.findIndex(c => c[0] === cat), group = tr(PICK_CATS[at][1]), card = () => q("schemes", `[data-id="${s.id}"]`);
    st.push({ say: i ? `De volgende routine: ${name(s.id)}. Die staat bij ${group}.` : "Op het tabblad Training kies je met Wissel een routine.", on: () => $("pickToggle"), tap: true, when: () => !pickOpen });
    st.push({ say: i ? "" : `${name(s.id)} past bij wat je wil en staat bij ${group}.`, on: () => $("pickCats").children[at], tap: true });
    st.push({ on: () => q("schemes", ".pick-more"), tap: true, when: () => !card() });
    st.push({ on: card, tap: true, run: () => { if (filmNotes && !(s.id in filmNotes)) filmNotes[s.id] = noteState[s.id]; noteState[s.id] = false; } });
    [...x.days].sort().forEach((d, k) => st.push({ say: k ? "" : x.extra ? `${name(s.id)} komt erbij op ${wlDayNames(x.days)}, na je eerste training van die dag.` : `Je kiest meteen de dagen: ${wlDayNames(x.days)}.`,
      on: () => q("wmPick", `.wd[data-i="${d}"]`), tap: true, when: () => !!q("wmPick", ".wd") && !wmDayOn(findScheme(s.id), d) }));
    st.push({ on: () => $("wmPickDone"), tap: true }, { on: () => $("pickToggle").parentElement });   // back to the name of the routine you just chose
  });
  const t = wdOf(today()), full = wlPlan.days.every(d => d >= t), two = p.list.find(x => x.extra), first = two && p.list.find(x => !x.extra && x.days.includes(two.days[0]));
  st.push({ say: "Op het tabblad Planning staat nu je week.", on: () => $("viewPlan"), tap: true });
  st.push({ run: () => openTrainMod("week"), on: () => q("weekBody", ".wk-plan"), hold: 900 });
  if (!full) st.push({ say: "Zo ziet een volledige week eruit.", on: () => $("wkNext"), tap: true }, { on: () => q("weekBody", ".wk-plan"), hold: 900 });
  if (first) st.push({ say: `Twee kleuren op één dag: twee trainingen na elkaar. Hier eerst ${name(first.id)}, dan ${name(two.id)}.`, on: () => q("weekBody", `.wk-plan .wp:nth-child(${two.days[0] + 1})`), tap: true, hold: 700 });
  st.push({ say: "En op Vandaag staat je eerste training klaar. Meer hoef je niet te doen.", run: wlPut, on: () => $("viewToday"), tap: true });
  st.push({ on: () => q("todayView", ".next-card"), hold: 1200 });
  return st;
}
// Wait, unless you pause; Volgende rushes to the next caption.
const filmWait = (ms, id) => new Promise(ok => {
  let left = ms, at = performance.now();
  const tick = () => { const n = performance.now(); if (!filmPaused) left -= n - at; at = n; if (id !== filmId || filmRush || left <= 0) ok(); else setTimeout(tick, 40); };
  tick();
});
// Scroll the page so the element lies between the top bar and the caption.
function filmPlace(el){
  if (el.closest(".top")) return 0;
  const b = el.getBoundingClientRect(), top = headerOffset(), low = $("filmCard").getBoundingClientRect().top - 14;
  if (b.top >= top && b.bottom <= low) return 0;
  const y = b.height > low - top ? b.top - top : b.top + b.height / 2 - (top + low) / 2;
  window.scrollTo({ top: Math.max(0, window.scrollY + y), behavior: filmManual() || filmRush ? "instant" : "smooth" });
  return filmRush ? 0 : 420;
}
// The ring and the dot follow their element, also while the page scrolls or is drawn again.
function filmFollow(now = performance.now()){
  if ($("film").hidden) return;
  const el = filmTarget && filmTarget(), b = el && el.getBoundingClientRect();
  if (b && b.width){
    const to = [b.left - 5, b.top - 5, b.width + 10, b.height + 10, b.left + (b.width < 60 ? b.width * .7 : Math.min(b.width / 2, 170)), b.top + (b.height < 60 ? b.height * .72 : 60)];   // beside the label of a small button
    const part = 1 - Math.exp(-Math.min(400, Math.max(0, now - filmAt)) / 85); filmAt = now;   // by the clock, so it is as quick on a slow phone
    filmPos = !filmPos || filmManual() ? to : filmPos.map((v, i) => Math.abs(to[i] - v) < .5 ? to[i] : v + (to[i] - v) * part);
    const r = $("filmRing").style, d = $("filmDot").style;
    r.left = filmPos[0] + "px"; r.top = filmPos[1] + "px"; r.width = filmPos[2] + "px"; r.height = filmPos[3] + "px";
    d.left = filmPos[4] + "px"; d.top = filmPos[5] + "px";
  }
  $("film").classList.toggle("on", !!(b && b.width));
  requestAnimationFrame(filmFollow);
}
function filmSayNow(text){
  $("filmSay").textContent = text;
  return 900 + 42 * tr(text).length;   // time to read it
}
// The app as it is at the start of a caption, so that Terug can put it back and play that part again.
const filmShot = () => JSON.stringify({ view, pickOpen, pickCat, moreOpen, wmPickFor, selDate, selFrom, wkMonday, page, prefs: Object.fromEntries(WL_KEEP.map(k => [k, prefs[k]])) });
function filmPut(shot){
  const s = JSON.parse(shot);
  WL_KEEP.forEach(k => { if (s.prefs[k] === undefined) delete prefs[k]; else prefs[k] = s.prefs[k]; });
  ({ view, pickOpen, pickCat, moreOpen, wmPickFor, selDate, selFrom, wkMonday } = s); lsSet(LS_VIEW, view); savePrefs();
  showPage(s.page); render();
}
let filmList = [], filmTrail = [];   // the steps, and per caption shown: { i: its step, shot }
function filmStart(){
  shotsDone();   // no sample data of the pictures on the pages behind the tour
  filmList = filmSteps(wlWeekOf()); filmTrail = [];
  if (!wlBase) wlBase = { view, prefs: Object.fromEntries(WL_KEEP.map(k => [k, prefs[k]])) };
  filmNotes = filmNotes || {}; filmPaused = filmRush = false; filmPos = null; filmTarget = null;
  // an empty week and the routine FPT starts with; the taps fill it
  wlLook(false); filmScene = filmScene || document.documentElement.classList.contains("first"); openingDone(true);
  prefs.weekMap = { n: 1, start: weekOf(today()), s: {} }; prefs.planDays = [];
  view = { scheme: OB_SCHEME, day: 0 }; pickOpen = false; wmPickFor = ""; editing = false; selDate = today(); selFrom = "cal"; wkMonday = weekOf(today());
  $("settings").hidden = true; closeFriends(); showPage("train"); render(); window.scrollTo({ top: 0, behavior: "instant" });
  document.querySelector(".wrap").inert = true;
  $("welcome").hidden = true; document.documentElement.classList.add("filming");
  // in a style with the tabs at the bottom the caption stands above them
  const nav = document.querySelector(".top .views"), low = getComputedStyle(nav).position === "fixed" ? innerHeight - nav.getBoundingClientRect().top : 0;
  $("film").style.setProperty("--film-low", Math.max(0, low) + "px");
  $("film").hidden = false; $("filmPause").hidden = filmManual(); $("filmPause").textContent = "Pauze"; $("filmNext").focus({ preventScroll: true });
  filmFollow();
  filmRun(0);
}
// Terug: the caption before this one, from its start; from the first one back to your answer.
function filmBack(){
  filmPaused = filmRush = false; $("filmPause").textContent = "Pauze";
  filmTrail.pop();
  const to = filmTrail.pop();
  if (!to) return filmEnd("kies");
  filmId++; filmTarget = null; filmPut(to.shot);
  filmRun(to.i);
}
async function filmRun(from){
  const id = ++filmId, says = filmList.filter(x => x.say).length;
  let said = 0, until = 0;
  // the end of a caption: long enough to read it, or until Volgende
  const read = async () => { if (!said) return; if (filmManual()) while (!filmRush && id === filmId) await filmWait(200, id); else await filmWait(until - performance.now(), id); };
  for (let i = from; i < filmList.length; i++){
    const x = filmList[i];
    if (x.when && !x.when()) { if (!x.say) continue; }
    if (x.say){
      await read(); if (id !== filmId) return;
      filmRush = false; said++; filmTrail.push({ i, shot: filmShot() });
      until = performance.now() + filmSayNow(x.say); $("filmBar").style.width = Math.round(filmTrail.length / says * 100) + "%";
    }
    if (x.when && !x.when()) continue;
    if (x.run) x.run();
    filmTarget = x.on;
    const el = x.on(); if (!el) continue;
    if (x.run) await filmWait(120, id);
    await filmWait(filmPlace(el), id); await filmWait(x.say ? 750 : 480, id); if (id !== filmId) return;
    if (x.tap){
      const now = x.on(); if (!now) continue;
      $("filmDot").classList.remove("tap"); void $("filmDot").offsetWidth; $("filmDot").classList.add("tap");
      await filmWait(260, id); if (id !== filmId) return;
      now.click();
      await filmWait(320, id);
    }
    if (x.hold) await filmWait(x.hold, id);
    if (id !== filmId) return;
  }
  await read(); if (id !== filmId) return;
  filmEnd();
}
// The end, Overslaan and the back button: the week in place for sure, and on to "Je week staat klaar".
function filmEnd(to = "klaar"){
  filmId++; filmTarget = null; filmSeen = to === "klaar" ? wlSig() : "";
  Object.keys(filmNotes || {}).forEach(k => { if (filmNotes[k] === undefined) delete noteState[k]; else noteState[k] = filmNotes[k]; });
  lsSet("ppl.noteState", noteState); filmNotes = null; noteForce = null;
  $("film").hidden = true; document.documentElement.classList.remove("filming"); document.querySelector(".wrap").inert = false;
  pickOpen = false; moreOpen = false; wmPickFor = ""; selDate = today(); selFrom = "wk"; wkMonday = weekOf(today()); calMonth = today().slice(0, 7);
  wlPut(); showPage("today"); render(); window.scrollTo({ top: 0, behavior: "instant" });
  if (filmScene){ $("opening").querySelector(".op-mid").style.display = "none"; document.documentElement.style.setProperty("--op-wait", "0ms"); document.documentElement.classList.add("first", "first-go"); filmScene = false; }   // the opening picture behind the tour again
  $("welcome").hidden = false;
  wlGo(wlSlides().findIndex(sl => sl.dataset.wl === to));
  $("wlNext").focus({ preventScroll: true });
}
$("filmSkip").onclick = () => filmEnd();
$("filmPrev").onclick = filmBack;
$("filmNext").onclick = () => { filmPaused = false; $("filmPause").textContent = "Pauze"; filmRush = true; };
$("filmPause").onclick = () => { filmPaused = !filmPaused; $("filmPause").textContent = filmPaused ? "Verder" : "Pauze"; };
$("wlFilm").onclick = () => filmStart();
// the app behind the film stays where the film puts it
["wheel", "touchmove"].forEach(ev => $("film").addEventListener(ev, e => e.preventDefault(), { passive: false }));
$("film").addEventListener("keydown", e => { if (e.key === "Escape") filmEnd(); });
