// ---------- Stand-alone: backup file and offline app ----------
async function exportBackup(){
  const data = backupData();
  const blob = new Blob([JSON.stringify(data)], { type: "application/json" });
  if (NATIVE){
    if (!(await saveFile(`fpt-backup-${today()}.json`, blob))) return;
    lsSet("ppl.lastBackup", today());
    toast("Back-up bewaard. Bewaar het bestand op een veilige plek.");
    return;
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `fpt-backup-${today()}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  lsSet("ppl.lastBackup", today());
  toast("Back-up gedownload. Bewaar het bestand op een veilige plek.");
}
// A back-up (file or move link): only this app's own keys, as text; anything else in it is ignored.
function restoreItems(d){
  if (!d || d.app !== "FPT" || !d.items || typeof d.items !== "object") return false;
  const items = Object.entries(d.items).filter(([k, v]) => /^ppl\.[\w.-]{1,40}$/.test(k) && typeof v === "string" && v.length < 5e6);
  if (!items.length) return false;
  try { items.forEach(([k, v]) => { JSON.parse(v); }); } catch { return false; }
  localStorage.removeItem(SYNC_LS);   // the back-up is added to your account, it does not count as deleting what it lacks (first: that makes room)
  items.forEach(([k, v]) => localStorage.setItem(k, v));
  return true;
}
function backupData(){
  const data = { app: "FPT", version: 1, date: new Date().toISOString(), items: {} };
  for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if (k && k.startsWith("ppl.")) data.items[k] = localStorage.getItem(k); }
  lsFull.forEach((v, k) => { data.items[k] = v; });   // newer than what is stored
  return data;
}
function importBackup(file){
  if (file.size > 20e6) return void toast("Dit is geen geldige FPT-back-up.");
  const r = new FileReader();
  r.onload = () => {
    let ok = false; try { ok = restoreItems(JSON.parse(r.result)); } catch {}
    if (!ok) return void toast("Dit is geen geldige FPT-back-up.");
    toast("Back-up teruggezet. De app laadt opnieuw.");
    setTimeout(() => location.reload(), 900);
  };
  r.readAsText(file);
}
if (STANDALONE){
  $("backupRow").hidden = false; $("backupNote").hidden = false; $("wipeRow").hidden = false; $("privacyNote").hidden = false; $("termsNote").hidden = false;
  $("wipeBtn").onclick = wipeDevice;
  $("backupDl").onclick = $("fullBackup").onclick = exportBackup;
  $("backupFile").addEventListener("change", e => { const f = e.target.files[0]; if (f) importBackup(f); e.target.value = ""; });
  // The native app has its files on the device already: no service worker there (and none left from an older build).
  if (NATIVE) window.addEventListener("load", () => setTimeout(() => { try { navigator.serviceWorker.getRegistrations().then(l => l.forEach(r => r.unregister())).catch(() => {}); } catch {} }, 2000));
  else if ("serviceWorker" in navigator){
    // sw.js serves the app from the cache; when a new version has taken over, offer to switch to it now
    const hadSw = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (hadSw) toast("Er is een nieuwe versie van FPT.", () => location.reload(), "Vernieuwen"); });
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(reg => {
      // an app that stays open for days (phone, PC) still looks for a new version when you come back to it
      document.addEventListener("visibilitychange", () => { if (!document.hidden) reg.update().catch(() => {}); });
    }).catch(() => {});
  }
}
// ---------- Install as an app: phone, tablet or PC (Chrome, Edge, Samsung Internet; Safari via its own menu) ----------
let installEvt = window.FPT_INSTALL || null;
const appMode = () => ["standalone", "window-controls-overlay", "minimal-ui"].some(m => matchMedia(`(display-mode: ${m})`).matches) || navigator.standalone === true;
function renderInstall(){
  const row = $("installRow"), note = $("installNote");
  if (!STANDALONE || NATIVE || appMode()){ row.hidden = note.hidden = true; return; }
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const macSafari = !ios && /Macintosh/.test(ua) && /Safari\//.test(ua) && !/Chrome|Chromium|Edg|Firefox|OPR/.test(ua);
  const tip = installEvt ? "Dan opent FPT in een eigen venster, zonder adresbalk, en werkt hij ook zonder internet."
    : ios ? (/CriOS|FxiOS|EdgiOS/.test(ua) ? "Op iPhone en iPad: tik op Deel (het vierkantje met de pijl) en kies Zet op beginscherm. Lukt dat niet, open deze pagina dan in Safari." : "Op iPhone en iPad: tik in Safari op Deel (het vierkantje met de pijl) en kies Zet op beginscherm.")
    : macSafari ? "Op een Mac: kies in Safari Archief → Voeg toe aan Dock."
    : /Firefox\//.test(ua) && !/Android/.test(ua) ? "Firefox installeert geen apps. Open deze pagina in Chrome of Edge om FPT als app te installeren, of gebruik hem hier gewoon als website."
    : "";   // nothing to tap here: no row at all
  row.hidden = note.hidden = !tip; $("installBtn").hidden = !installEvt; note.textContent = tip;
}
window.addEventListener("beforeinstallprompt", e => { installEvt = e; renderInstall(); });
window.addEventListener("appinstalled", () => { installEvt = null; renderInstall(); toast("FPT is geïnstalleerd. Je vindt de app bij je andere apps."); });
$("installBtn").onclick = async () => {
  const e = installEvt; if (!e) return;
  installEvt = null;
  try { await e.prompt(); await e.userChoice; } catch {}
  renderInstall();
};
renderInstall();
applyTheme();
$("chartEx").addEventListener("change", e => { statsEx = e.target.value; renderStats(); });
$("chartAllToggle").addEventListener("click", () => { statsAll = !statsAll; renderStats(); });
let resizeTimer;
// PC: the mouse wheel also scrolls the rows that only scroll sideways (day tabs, the jump bar in Analytics).
function wheelSideways(el){ el.addEventListener("wheel", e => {
  const row = e.currentTarget, max = row.scrollWidth - row.clientWidth;
  if (e.ctrlKey || !max || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
  if ((e.deltaY < 0 && row.scrollLeft <= 0) || (e.deltaY > 0 && row.scrollLeft >= max - 1)) return;
  row.scrollLeft += e.deltaY; e.preventDefault();
}, { passive: false }); }
["days", "statsJump", "addCats", "heatWrap"].forEach(id => wheelSideways($(id)));
try { document.fonts.ready.then(() => { fitTabs(); if (page === "train") renderSchemes(); }); } catch {}
window.addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { fitTabs(); if (page === "train") renderSchemes(); if (page === "stats") renderStats(); }, 150); });
$("editToggle").onclick =() => { editing = !editing; renderDayTools(); renderExercises(); };
// Shuffle: a new random order for the exercises you have not done yet; what you already did stays on top.
$("durBtn").onclick = () => { durOpen = !durOpen; renderDayTools(); };
// Notitie: a written note stays in view; an empty field closes again.
$("noteBtn").onclick = () => {
  saveDayNote();
  noteOpen = !!dayNote(today()) || $("dayNote").hidden;
  renderDayNote();
  if (noteOpen){ setDayMore(false); $("dayNoteText").focus(); }
};
$("dayNoteText").addEventListener("input", () => { clearTimeout(noteTimer); noteTimer = setTimeout(saveDayNote, 600); });
$("dayNoteText").addEventListener("change", saveDayNote);
$("moreBtn").onclick = () => setDayMore($("dayMore").hidden);
$("extraToggle").onclick = () => setDayExtras($("dayExtras").hidden);
$("restToggle").onclick = () => setDayRest($("dayRest").hidden);
$("varyBtn").onclick = () => { setDayMore(false); toggleRotation(); };
$("restEachBtn").setAttribute("aria-pressed", restEach);
$("restEachBtn").onclick = () => {
  restEach = !restEach; lsSet("ppl.restEach", restEach);
  document.body.classList.toggle("rest-each", restEach);
  $("restEachBtn").setAttribute("aria-pressed", restEach); renderExercises();
};
$("shuffleBtn").onclick = () => {
  setDayMore(false);
  const s = scheme(), key = dayKey(s, view.day), items = exercisesFor(s, view.day).map(e => e.slice());
  const finished = e => { const k = keyOf(e[0]); return sessionSets(k).length > 0 || sessionCardio(e[0]).length > 0 || isMarked("done", k) || isSkipped(k); };
  const done = items.filter(finished), open = items.filter(e => !finished(e));
  if (open.length < 2){ toast("Er valt niets te husselen."); return; }
  const before = open.map(e => e[0]).join("|");
  for (let tries = 0; tries < 5; tries++){
    for (let i = open.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [open[i], open[j]] = [open[j], open[i]]; }
    if (open.map(e => e[0]).join("|") !== before) break;
  }
  const sn = takeSnapshot();
  layouts = Object.assign({}, layouts, { [key]: done.concat(open) }); saveLayouts();
  expanded.clear(); focusKey = null; renderExercises();   // focus mode: back to the first exercise, which is now another one
  undoToast("Volgorde gehusseld", sn);
};
$("addForm").addEventListener("submit", addExercise);
$("addName").addEventListener("change", prefillKnown);
let addNameTimer;
$("addName").addEventListener("input", () => { clearTimeout(addNameTimer); addNameTimer = setTimeout(renderAddNameList, 150); });
$("resetDay").onclick = () => {
  const copy = Object.assign({}, layouts); delete copy[dayKey(scheme(), view.day)];
  layouts = copy; saveLayouts(); renderExercises(); toast("Standaardvolgorde hersteld");
};


