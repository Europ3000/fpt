// ---------- Languages: the app is written in Dutch and translated in the page ----------
// Every text node and label is looked up in a table (exact text, or a pattern like "Set {0} opslaan");
// a MutationObserver translates whatever the app renders, so the rest of the code stays Dutch.
const LANGS = [["nl", "Nederlands"], ["en", "English"], ["fr", "Français"], ["es", "Español"], ["de", "Deutsch"], ["it", "Italiano"],
  ["pt", "Português"], ["ru", "Русский"], ["zh", "中文（普通话）"], ["ar", "العربية (الفصحى)"], ["hi", "हिन्दी"],
  ["tr", "Türkçe"], ["id", "Bahasa Indonesia"], ["ja", "日本語"]];
const LOCALES = { nl: "nl-BE", en: "en-GB", fr: "fr-FR", es: "es-ES", de: "de-DE", it: "it-IT", pt: "pt-PT", ru: "ru-RU", zh: "zh-CN", ar: "ar-EG", hi: "hi-IN",
  tr: "tr-TR", id: "id-ID", ja: "ja-JP" };
const I18N = window.FPT_I18N || { langs: [], src: [] };
let lang = (() => { try { const v = JSON.parse(localStorage.getItem("ppl.lang")); return LOCALES[v] ? v : "nl"; } catch { return "nl"; } })();
const LOC = () => LOCALES[lang] || "nl-BE";
function DEC(){ return ["en", "zh", "hi", "ar", "ja"].includes(lang) ? "." : ","; }
let trMap = new Map(), trTpl = [];
function buildLang(){
  trMap = new Map(); trTpl = [];
  const T = I18N[lang]; if (lang === "nl" || !T) return;
  I18N.src.forEach((src, i) => {
    const t = T[i]; if (!t) return;
    if (!/\{\d\}/.test(src)){ trMap.set(src, t); return; }
    const parts = src.split(/\{(\d)\}/), idx = [], lits = [];
    let re = "^";
    parts.forEach((x, j) => { if (j % 2){ idx.push(+x); re += "([\\s\\S]*?)"; } else { lits.push(x); re += x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); } });
    const lit = lits.reduce((a, b) => b.length > a.length ? b : a, "");
    // "weak" patterns (little fixed text, like "{0} en {1}") only count when their pieces are translatable too
    const weak = (lits.join("").match(/[A-Za-zÀ-ÿ]/g) || []).length < 8;
    trTpl.push({ re: new RegExp(re + "$"), idx, t, lit, weak, len: lits.join("").length });
  });
  trTpl.sort((a, b) => b.len - a.len);
}
const TR_DUTCH = /\b(je|de|het|een|en|van|op|naar|met|voor|niet|bij|tot|is|zijn|wordt|dit|deze|als|dan)\b/i;
function tr(s, depth = 0){
  if (lang === "nl" || !s) return s;
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s), core = m[2];
  if (!/[A-Za-zÀ-ÿ]/.test(core)) return s;
  let t = trMap.get(core);
  if (t === undefined && depth < 3){
    for (const p of trTpl){
      if (p.lit && !core.includes(p.lit)) continue;
      const r = p.re.exec(core); if (!r) continue;
      if (p.weak && r.slice(1).some(v => TR_DUTCH.test(v) && tr(v, depth + 1) === v)) continue;
      t = p.t.replace(/\{(\d)\}/g, (_, d) => { const v = r[1 + p.idx.indexOf(+d)]; return v === undefined ? "" : tr(v, depth + 1); });
      break;
    }
  }
  // "gisteren" inside a sentence: translate it as "Gisteren" and keep it lower case.
  if (t === undefined && depth < 3 && /^[a-zà-ÿ]/.test(core)){
    const cap = core[0].toUpperCase() + core.slice(1), c = trMap.get(cap);
    if (c !== undefined) t = c[0].toLocaleLowerCase(LOC()) + c.slice(1);
  }
  return t === undefined ? s : m[1] + t + m[3];
}
const trOrig = new WeakMap(), trDone = new WeakMap(), TR_ATTRS = ["placeholder", "aria-label", "title", "label", "alt"];
function trText(n){
  const p = n.parentNode; if (!p || p.nodeName === "SCRIPT" || p.nodeName === "STYLE" || (p.closest && p.closest('[translate="no"]'))) return;
  const cur = n.nodeValue, src = trDone.get(n) === cur && trOrig.has(n) ? trOrig.get(n) : cur;
  const t = lang === "nl" ? src : tr(src);
  trOrig.set(n, src); trDone.set(n, t);
  if (t !== cur) n.nodeValue = t;
}
function trAttr(el, a){
  const cur = el.getAttribute(a); if (cur == null) return;
  const st = trOrig.get(el) || {}; trOrig.set(el, st);
  const src = st[a] && st[a][1] === cur ? st[a][0] : cur, t = lang === "nl" ? src : tr(src);
  st[a] = [src, t];
  if (t !== cur) el.setAttribute(a, t);
}
function trTree(root){
  if (root.nodeType === 3){ trText(root); return; }
  if (root.nodeType !== 1 || root.closest(".demo-stage g")) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) trText(n);
  TR_ATTRS.forEach(a => { if (root.hasAttribute && root.hasAttribute(a)) trAttr(root, a); root.querySelectorAll(`[${a}]`).forEach(el => trAttr(el, a)); });
}
const trObserver = new MutationObserver(muts => {
  if (lang === "nl" && !trObserver.dirty) return;
  muts.forEach(m => {
    if (m.type === "characterData") trText(m.target);
    else if (m.type === "attributes") trAttr(m.target, m.attributeName);
    else m.addedNodes.forEach(n => { if (!(n.parentNode && n.parentNode.closest && n.parentNode.closest(".demo-stage svg"))) trTree(n); });
  });
});
function applyLangAttrs(){
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.querySelectorAll(".lang-sel").forEach(sel => {
    if (!sel.options.length) sel.innerHTML = LANGS.filter(([c]) => c === "nl" || I18N.langs.includes(c)).map(([c, n]) => `<option value="${c}">${n}</option>`).join("");
    sel.value = lang;
  });
}
buildLang(); applyLangAttrs();
if (lang !== "nl") trTree(document.body);
trObserver.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: TR_ATTRS });
// Weights are stored in kg. With the lb setting they are shown and typed in pounds.
const isLb = () => typeof prefs !== "undefined" && prefs.unit === "lb";
const U = () => isLb() ? "lb" : "kg";
const toU = kg => isLb() ? Math.round(kg * 2.20462 * 2) / 2 : kg;
const fromU = v => isLb() ? v / 2.20462 : v;
const fw = kg => fmt(toU(kg)) + " " + U();
const fmtDate = iso => { try { return new Date(iso).toLocaleDateString(LOC(),{day:"numeric",month:"short"}); } catch { return ""; } };

function lsGet(k, fallback){ try { const v = localStorage.getItem(k); return v ? JSON.parse(v, (key, x) => key === "__proto__" ? undefined : x) : fallback; } catch { return fallback; } }
function lsSet(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
// Layout, theme, focus and welcome: on this device and in your prefs, so a new version or device keeps them.
const DEV_KEYS = ["ppl.style", "ppl.theme", "ppl.kbd", "ppl.storyStyle", "ppl.storyFmt", "ppl.focus", "ppl.welcomed"];
function devSet(k, v){ lsSet(k, v); prefs.dev = Object.assign({}, prefs.dev, { [k]: v }); savePrefs(); }
function devRestore(){
  let n = 0;
  Object.entries(prefs.dev || {}).forEach(([k, v]) => { if (DEV_KEYS.includes(k) && localStorage.getItem(k) === null){ lsSet(k, v); n++; } });
  return n;
}

let records = lsGet(LS_RECORDS, {});          // { "bench-press": {best, last, date} }
let view = Object.assign({scheme:"ppl", day:0}, lsGet(LS_VIEW, {}));
// Personal extras: notes per exercise, body weight per date, your own schemes, deload state.
const LS_PREFS = "ppl.prefs";
let prefs = Object.assign({ notes: {}, body: {}, custom: [], deloadStart: "", deloadSnooze: "" }, lsGet(LS_PREFS, {}));
try { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => {}); } catch {}
let prefsRef = null, prefsBooting = true;
function savePrefs(){
  if (!prefsBooting) prefs.savedAt = Date.now();   // start-up tidying must not count as a newer edit
  lsSet(LS_PREFS, prefs);
  if (prefsRef) syncDoc("prefs", prefsRef, () => prefs, v => { adoptInto(prefs, v || {}); lsSet(LS_PREFS, prefs); });
}

