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
  const T = I18N[lang]; if (lang === "nl" || !T || !I18N.src) return;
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
// ---------- Units: everything is stored metric (kg, km, m, cm, °C); imperial only changes what you see and type ----------
const bootImp = (() => { try { return JSON.parse(localStorage.getItem("ppl.prefs")).unit === "lb"; } catch { return false; } })();
// (prefs is declared further down; until then the saved setting counts)
const isImp = () => { try { return prefs.unit === "lb"; } catch { return bootImp; } };
const MI = 1.609344, FT = 3.28084;
const NUM = "\\d+(?:[.,]\\d+)?";
// "4–5 km", "202 / 152 kg", "3 van 10 km": every number of a range is converted.
const RANGE = `${NUM}(?:(?:\\s?[–-]\\s?| / | (?:van|of|sur|de|von|di|из|من|dari|tot|naar|to|à|bis|до) )${NUM})*`;
const END = "(?![\\p{L}\\p{M}²³/])";
// [unit as written (in any of the app's languages), factor, new unit]
const IMP_UNITS = [
  [`(?:km/(?:u|h|sa|jam|घंटा)|км/ч|公里/小时|كم/س|किमी/घं(?:टा)?)${END}`, 1 / MI, "mph"],
  [`(?:(?:km|kilomet(?:er|ers|re|res)|kilómetros|chilometri|quil[ôó]metros|км|километр(?:ов|а)?|كم|किमी)${END}|公里|キロメートル)`, 1 / MI, "mi"],
  [`(?:(?:m|met(?:er|ers|re|res|ros|ri)|Meter|mètres|м|метр(?:ов|а|ах)?|م|متر(?:ًا|ا)?|मी|मीटर)${END}|米|メートル)`, FT, "ft"],
  [`(?:(?:kg|kilo(?:s|gram)?|chili|quilos|кг|كغ|किग्रा)${END}|公斤)`, 2.20462, "lb"],
  [`(?:(?:cm|см|سم|सेमी)${END}|厘米|センチ)`, 1 / 2.54, "in"]
].map(([u, f, to]) => [new RegExp(`(?<![\\d.,:/])(${RANGE})(\\s?)${u}`, "gu"), f, to]);
// "5:30/km" and sentences with "per km" (in any language): every time in them is a pace.
const PER_KM = /\/(?:km|км|公里|كم|किमी)(?![\p{L}\p{M}])|(?<![\p{L}])(?:per km|par km|por km|pro km|al km|на км|لكل كم|प्रति किमी|km başına)(?![\p{L}\p{M}])|每公里/gu;
const IMP_ANY = /\d\s?(?:[kc]?m|k[gi]|quil|chili|met|mèt|Met|км|кг|см|м|公|米|厘|キ|メ|セ|ك|م|س|कि|मी|सेमी|°C)|\/(?:km|км|公里|كم|किमी)/u;
function impNum(n, f, to){
  const sep = /[.,]/.exec(n), v = parseFloat(/^\d{1,3}[.,]\d{3}$/.test(n) ? n.replace(/[.,]/, "") : n.replace(",", ".")) * f;
  const d = (to === "ft" || to === "lb") && v >= 10 ? 1 : to === "mi" && v < 1 ? 100 : 10;
  return String(Math.round(v * d) / d).replace(".", sep ? sep[0] : DEC());
}
const paceShift = t => { const [m, s] = t.split(":"), x = Math.round((+m * 60 + +s) * MI); return `${Math.floor(x / 60)}:${String(x % 60).padStart(2, "0")}`; };
// Any text of the app, in any language, with its metric quantities in imperial ones.
function impText(s){
  if (!s || !isImp() || !IMP_ANY.test(s)) return s;
  const perMile = s.replace(PER_KM, m => m.replace(/km|км|公里|كم|किमी/, "mi"));
  if (perMile !== s) s = perMile.replace(/(?<![\d:])\d+:\d\d(?![\d:])/g, paceShift);
  IMP_UNITS.forEach(([re, f, to]) => { s = s.replace(re, (_, range, sp) => range.replace(new RegExp(NUM, "g"), n => impNum(n, f, to)) + (sp || " ") + to); });
  return s.replace(/(-?\d+(?:[.,]\d+)?)\s?°C/g, (_, n) => Math.round(parseFloat(n.replace(",", ".")) * 9 / 5 + 32) + " °F");
}
// Distances and speeds that are shown or typed without their unit next to them: k = "km", "m" or "speed".
const unitF = k => !isImp() ? 1 : k === "km" || k === "speed" ? 1 / MI : k === "m" ? FT : 1;
const unitShown = (k, v) => !isImp() || unitF(k) === 1 ? v : Math.round(v * unitF(k) * (k === "m" ? 1 : 100)) / (k === "m" ? 1 : 100);
const unitStored = (k, v) => !isImp() || unitF(k) === 1 ? v : Math.round(v / unitF(k) * 1000) / 1000;
const unitName = u => !isImp() ? u : u === "km" ? "mi" : u === "m" ? "ft" : u === "km/u" ? "mph" : u === "cm" ? "in" : u;

const TR_DUTCH = /\b(je|de|het|een|en|van|op|naar|met|voor|niet|bij|tot|is|zijn|wordt|dit|deze|als|dan)\b/i;
const tr = (s, depth = 0) => impText(trWords(s, depth));
function trWords(s, depth = 0){
  if (lang === "nl" || !s) return s;
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s), core = m[2];
  if (!/[A-Za-zÀ-ÿ]/.test(core)) return s;
  let t = trMap.get(core);
  if (t === undefined && depth < 3){
    for (const p of trTpl){
      if (p.lit && !core.includes(p.lit)) continue;
      const r = p.re.exec(core); if (!r) continue;
      if (p.weak && r.slice(1).some(v => TR_DUTCH.test(v) && trWords(v, depth + 1) === v)) continue;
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
  const p = n.parentNode; if (!p || p.nodeName === "SCRIPT" || p.nodeName === "STYLE" || p.nodeName === "TEXTAREA" || (p.closest && p.closest('[translate="no"]'))) return;
  const cur = n.nodeValue, src = trDone.get(n) === cur && trOrig.has(n) ? trOrig.get(n) : cur;
  const t = tr(src);
  trOrig.set(n, src); trDone.set(n, t);
  if (t !== cur) n.nodeValue = t;
}
function trAttr(el, a){
  const cur = el.getAttribute(a); if (cur == null) return;
  const st = trOrig.get(el) || {}; trOrig.set(el, st);
  const src = st[a] && st[a][1] === cur ? st[a][0] : cur, t = tr(src);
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
  if (lang === "nl" && !trObserver.dirty && !isImp()) return;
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
let impDrawn = isImp();
if (lang !== "nl" || impDrawn) trTree(document.body);
// After the unit setting changed (here or through the sync): redo the text that is already on the page.
function unitsRedraw(){ if (impDrawn === isImp()) return; impDrawn = isImp(); trObserver.dirty = true; trTree(document.body); trObserver.dirty = false; }
trObserver.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: TR_ATTRS });
// Weights are stored in kg. With the lb setting they are shown and typed in pounds.
const isLb = isImp;
const U = () => isLb() ? "lb" : "kg";
const toU = kg => isLb() ? Math.round(kg * 2.20462 * 2) / 2 : kg;
const fromU = v => isLb() ? v / 2.20462 : v;
const fw = kg => fmt(toU(kg)) + " " + U();
// One formatter per language and form: toLocaleDateString makes a new one for every date, which was more than half the time Data took to open.
const dateFmts = new Map();
function dateText(d, opt){
  if (isNaN(d)) return "Invalid Date";
  const k = LOC() + JSON.stringify(opt);
  let f = dateFmts.get(k); if (!f) dateFmts.set(k, f = new Intl.DateTimeFormat(LOC(), opt));
  return f.format(d);
}
document.addEventListener("visibilitychange", () => dateFmts.clear());   // a formatter keeps the time zone it was made in: you may have travelled
const fmtDate = iso => { try { return dateText(new Date(iso), { day: "numeric", month: "short" }); } catch { return ""; } };

function lsGet(k, fallback){ try { const v = localStorage.getItem(k); return v ? /__proto__|\\u/.test(v) ? JSON.parse(v, (key, x) => key === "__proto__" ? undefined : x) : JSON.parse(v) : fallback; } catch { return fallback; } }
// What did not fit on the device any more (ppl.* only): kept in memory, tried again, and in the back-up you download. The card #fullCard says so.
const lsFull = new Map();
function lsSet(k, v){
  const s = JSON.stringify(v), was = lsFull.size;
  try { localStorage.setItem(k, s); lsFull.delete(k); } catch { if (k.startsWith("ppl.")) lsFull.set(k, s); }
  if (lsFull.size !== was) $("fullCard").hidden = !lsFull.size;
}
const lsRetry = () => [...lsFull].forEach(([k, s]) => lsSet(k, JSON.parse(s)));
document.addEventListener("visibilitychange", () => { if (!document.hidden) lsRetry(); });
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
// Ask the browser to keep the data; after the start, because asking holds the page up.
window.addEventListener("load", () => setTimeout(() => { try { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => {}); } catch {} }, 2000));
let prefsRef = null, prefsBooting = true;
function savePrefs(){
  if (!prefsBooting) prefs.savedAt = Date.now();   // start-up tidying must not count as a newer edit
  lsSet(LS_PREFS, prefs);
  if (prefsRef) syncDoc("prefs", prefsRef, () => prefs, v => { adoptInto(prefs, v || {}); lsSet(LS_PREFS, prefs); });
}

