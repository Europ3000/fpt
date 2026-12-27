// ---------- Switching language ----------
// The stand-alone app keeps each language in its own file (build.py: FPT_I18N_FILES) and loads it on first use.
const langLoads = {};
let langWant = "";
function loadLang(code){
  const f = (window.FPT_I18N_FILES || {})[code];
  if (!f || I18N[code]) return null;
  const load = src => new Promise(ok => { const s = document.createElement("script"); s.src = src; s.onload = s.onerror = () => ok(); document.head.appendChild(s); });
  // the language itself and the Dutch list it belongs to
  return langLoads[code] || (langLoads[code] = Promise.all([!I18N.src && window.FPT_I18N_SRC ? load(window.FPT_I18N_SRC) : null, load(f)]));
}
function setLang(code){
  if (!LOCALES[code] || code === lang) return;
  langWant = code;
  const wait = loadLang(code);
  if (wait && !wait.done){ wait.then(() => { wait.done = true; if (langWant === code) setLang(code); }); return; }
  lang = code; lsSet("ppl.lang", code);
  prefs.lang = code; savePrefs();
  buildLang(); applyLangAttrs();
  birthFill("pBirth"); birthFill("wBirth");   // month names
  trObserver.dirty = true; trTree(document.body); trObserver.dirty = false;
  fitTabs();
  render(); if (page === "stats") renderStats(); if (page === "today" && typeof renderToday === "function") renderToday();
  if (!$("welcome").hidden){ renderLangSlide(); wlGo(wlAt); }
}
document.querySelectorAll(".lang-sel").forEach(sel => sel.addEventListener("change", () => setLang(sel.value)));
$("pSex").onclick = e => { const b = e.target.closest("button"); if (!b) return; prefs.sex = b.dataset.v; savePrefs(); renderProfile(); demoRefit(); if (page === "stats"){ renderStrength(); renderKcal(); renderAdvice(); } };

