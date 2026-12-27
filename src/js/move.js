// ---------- New address: the old one offers to move, the new one takes your data over ----------
// Your data lives per web address, so it travels inside the link (after the #: it never reaches a server).
// build.py sets FPT_MOVE_TO; the card only shows once the new address really serves FPT (not a registrar's parking page).
const MOVE_TO = window.FPT_MOVE_TO || "";
if (STANDALONE && !NATIVE && MOVE_TO && new URL(MOVE_TO).origin !== location.origin){
  fetch(MOVE_TO + "manifest.webmanifest", { cache: "no-store" }).then(r => r.json()).then(m => {
    if (m.name !== "Fitness Progress Tracker") return;
    const box = $("moveCard");
    box.innerHTML = `<h2>FPT heeft een nieuw adres</h2><p class="move-host" translate="no">${esc(new URL(MOVE_TO).host)}</p>
      <p>Open de app voortaan op het nieuwe adres. Tik op de knop: je gegevens van dit toestel gaan mee.</p>
      <button class="save" type="button" id="moveBtn">Verhuizen met je gegevens</button>
      <p class="note">Installeerde je FPT als app? Installeer hem daarna opnieuw vanaf het nieuwe adres en verwijder de oude.</p>`;
    box.hidden = false;
    $("moveBtn").onclick = async () => { location.href = MOVE_TO + "#move=" + await packShare(backupData()); };
  }).catch(() => {});
}
const obByLink = /^#(move=|(.*&)?(access_token|token_hash|error|error_description)=)/.test(location.hash) || /[?&](code|error)=/.test(location.search);   // a move or login link: never the onboarding
(async () => {
  const m = /^#move=([A-Za-z0-9_-]{2,8000000})$/.exec(location.hash); if (!m) return;
  try { history.replaceState(null, "", location.pathname + location.search); } catch {}
  let d = null; try { d = await unpackShare(m[1], 20e6); } catch {}
  if (!d || d.app !== "FPT") return void toast("Deze verhuislink kan niet gelezen worden.");
  // a link can come from anyone: always ask before it replaces what is here
  if (!confirm(tr(Object.keys(log).length ? "Je gegevens van het oude adres overnemen? Wat nu op dit adres staat, wordt vervangen." : "Je gegevens van het oude adres overnemen?"))) return;
  if (!restoreItems(d)) return void toast("Deze verhuislink kan niet gelezen worden.");
  toast("Je gegevens zijn verhuisd. De app laadt opnieuw.");
  setTimeout(() => location.reload(), 900);
})();

// Opening the app on a new day: jump to the next day of your scheme.
const autoClosed = autoCloseWorkout();
if (!inWorkout()){ const nx = nextDayIndex(scheme()); if (nx) view.day = nx.idx; }
if (autoClosed) setTimeout(() => toast("Je vorige training werd automatisch afgesloten."), 400);
if (devRestore()){ focusOn = lsGet("ppl.focus", true); applyTheme(); }
const answeredBefore = lsGet("ppl.welcomed", false) || Object.keys(log).length || prefs.trainGoal || prefs.daysPerWeek || (prefs.profile && (prefs.profile.age || prefs.profile.birth));
// Onboarding only for a really new device: no data, no login, not arriving through a move or login link.
const obExisting = answeredBefore || obByLink || lsGet("fpt.sb", null) || Object.keys(records).length || Object.keys(layouts).length || (prefs.custom || []).length;
if (!obExisting){
  // a new device starts with Push / Pull, whether you watch the film or skip it
  if (localStorage.getItem(LS_VIEW) === null && findScheme(OB_SCHEME)){ view = { scheme: OB_SCHEME, day: 0 }; lsSet(LS_VIEW, view); }
  showWelcome(window.FPT_TOUR === "uitleg");
  // The tour comes in once the opening screen has been there for a moment (a slow start has already shown it long enough).
  document.documentElement.style.setProperty("--op-wait", Math.max(0, Math.round(1700 - performance.now())) + "ms");
  document.documentElement.classList.add("first-go");
} else openingDone(true);
render();
showPage(inWorkout() ? "train" : "today");
booting = false; fitTabs();
setStore(false, "Opgeslagen op dit toestel.");


