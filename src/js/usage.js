// ---------- Anonymous usage counts (for the maker: how many use FPT, and which parts) ----------
// No ID, no cookie, nothing from your log. A device sends names ("open", "tab-stats") and the database adds 1 to that day
// (supabase/usage.sql, function fpt_count). A name is sent once a day, so a count reads as "devices that did this that day".
// Off: Instellingen → Account en gegevens (fpt.useOff). Only the real app counts: not localhost, not the tour-only page.
// A new part to count: a row in USE_CLICKS, or a line with useWrap at the end.
const USE_LS = "fpt.use", USE_OFF = "fpt.useOff";
// taken before the tour is closed: nothing on this device yet
const USE_NEW = !lsGet("ppl.welcomed", false) && !Object.keys(log).length;
const useOn = () => { try { return localStorage.getItem(USE_OFF) !== "1"; } catch { return false; } };
const useLive = () => STANDALONE && !window.FPT_TOUR && !navigator.webdriver && (NATIVE || location.hostname === "fptfit.app");
const usePlatform = () => NATIVE ? NATIVE_OS : appMode() ? "app" : "web";
// {first: first day, day, seen: names of that day, week, month, inst, q: {day: names not sent yet}}
function useRead(){
  const s = lsGet(USE_LS, null) || {}, old = addDays(today(), -30);
  s.q = s.q || {}; s.seen = s.seen || [];
  Object.keys(s.q).forEach(d => { if (d < old) delete s.q[d]; });
  return s;
}
function useAdd(s, names){
  const d = today();
  if (s.day !== d){ s.day = d; s.seen = []; }
  const fresh = names.filter(n => !s.seen.includes(n));
  if (fresh.length){ s.seen = s.seen.concat(fresh); s.q[d] = (s.q[d] || []).concat(fresh); }
  lsSet(USE_LS, s);
  if (fresh.length) useSoon();
}
function useCount(name){ if (useLive() && useOn()) useAdd(useRead(), [name]); }
// Opening the app, or coming back to it: once a day, week and month.
function useOpen(){
  if (!useLive() || !useOn() || document.hidden) return;
  const d = today(), week = weekOf(d), month = d.slice(0, 7), s = useRead(), names = ["open"];
  if (!s.first){ s.first = [d, ...Object.keys(log)].sort()[0]; if (USE_NEW) names.push("new"); }
  if (!NATIVE && !s.inst && appMode()){ s.inst = 1; names.push("install"); }   // first time from the home screen
  if (s.week !== week){
    const days = (Date.parse(d) - Date.parse(s.first)) / 864e5;   // how long you have had FPT, in three groups
    s.week = week; names.push("week", days < 7 ? "age-new" : days < 28 ? "age-weeks" : "age-month");
  }
  if (s.month !== month){ s.month = month; names.push("month", "lang-" + lang); }
  useAdd(s, names);
}
let useTimer = 0, useBusy = false;
function useSoon(){ clearTimeout(useTimer); useTimer = setTimeout(useSend, 4000); }
// What could not be sent (offline at the gym, database not ready) stays for the next time, at most 30 days.
async function useSend(){
  if (useBusy || !useLive() || !useOn()) return;
  useBusy = true;
  try {
    for (const [day, names] of Object.entries(useRead().q)){
      const r = await fetch(SB_URL + "/rest/v1/rpc/fpt_count", { method: "POST", keepalive: true, headers: { apikey: SB_KEY, "Content-Type": "application/json" }, body: JSON.stringify({ p_day: day, p_platform: usePlatform(), p_what: names }) });
      if (!r.ok) break;
      const s = useRead(), left = (s.q[day] || []).filter(n => !names.includes(n));
      if (left.length) s.q[day] = left; else delete s.q[day];
      lsSet(USE_LS, s);
    }
  } catch {} finally { useBusy = false; }
}

// What a tap counts as. Only your own taps (isTrusted): the film of the tour taps buttons itself.
const USE_CLICKS = [
  ["#viewToday", "tab-today"], ["#viewTrain", "tab-train"], ["#viewStats", "tab-stats"], ["#viewPlan", "tab-plan"],
  ["#friendsBtn", "tab-share"], ["#settingsBtn", "settings"],
  [".share-btn, .chat-go", "share"], [".tips-btn", "tips"], ["#finishBtn", "finish"], ["#editToggle", "edit-exercises"], ["#pickToggle", "routine-pick"],
  ["#trainerAskBtn", "trainer-ask"], ["#segRestNote [data-v]:not([data-v=off])", "rest-note"], ["#segRestNote [data-v=watch]", "watch"],
  ["#lkStravaOn, [data-sv-link]", "link-strava"], ["#lkHealthOn", "link-health"], ["#lkIcuForm button", "link-intervals"],
  ["#backupDl", "backup"], ["#settingsSummary, #toSummary", "summary"], ["#showWelcomeBtn", "tour-again"], ["#errMail", "report"]
];
document.addEventListener("click", e => {
  const t = e.target;
  if (!e.isTrusted || !t.closest || t.closest("#welcome")) return;   // pictures in the tour are copies of the screens
  USE_CLICKS.forEach(([sel, name]) => { if (t.closest(sel)) useCount(name); });
  const mod = t.closest("[data-mod]"); if (mod) useCount("mod-" + mod.dataset.mod);   // which blocks of Vandaag, Data and Planning
}, true);
document.addEventListener("change", e => {
  if (e.isTrusted && e.target.id === "csvFile") useCount("import-csv");
}, true);

const useWrap = (fn, name) => function(){ const r = fn.apply(this, arguments); if (r !== false) useCount(name); return r; };
logSet = useWrap(logSet, "set");
saveCardioEntry = useWrap(saveCardioEntry, "cardio");
evJoin = useWrap(evJoin, "event-join");
joinChal = useWrap(joinChal, "chal-join");
openYear = useWrap(openYear, "year");
sbDone = useWrap(sbDone, "login");

// Instellingen → Account en gegevens → Gebruik meetellen
function renderUse(){
  $("useRow").hidden = $("useNote").hidden = !STANDALONE;
  $("segUse").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === (useOn() ? "on" : "off")));
}
$("segUse").addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("button"); if (!b) return;
  try {
    if (b.dataset.v === "off"){ localStorage.setItem(USE_OFF, "1"); localStorage.removeItem(USE_LS); }
    else { localStorage.removeItem(USE_OFF); useOpen(); }
  } catch {}
  renderUse();
});
renderUse();
useOpen();
document.addEventListener("visibilitychange", () => { if (document.hidden){ clearTimeout(useTimer); useSend(); } else useOpen(); });
