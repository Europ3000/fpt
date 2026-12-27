// ---------- Core: storage keys, $(), autofill off, stand-alone and native flags, error log ----------
const LS_RECORDS = "ppl.records", LS_VIEW = "ppl.view", LS_LAYOUTS = "ppl.layouts", LS_LOG = "ppl.log";
const $ = id => document.getElementById(id);
let booting = true;   // until the first drawing (end of move.js): nothing may measure the page before that, each time costs a full layout
// Keep the keyboard's autofill bar (passwords / cards / addresses) off number and search fields.
// "off" alone is often ignored, so also name the field as nothing the browser knows.
(function noAutofillBar() {
  const fix = el => {
    if (!el || el.tagName !== "INPUT" || el.dataset.af) return;
    const t = (el.type || "text").toLowerCase();
    const ac = el.getAttribute("autocomplete") || "";
    if (t === "password" || t === "email" || ac === "username" || ac === "current-password" || ac === "new-password" || ac === "one-time-code") return;
    el.dataset.af = "1";
    el.setAttribute("autocomplete", "off");
    el.setAttribute("data-lpignore", "true");
    el.setAttribute("data-1p-ignore", "");
    el.setAttribute("data-form-type", "other");
    if (!el.getAttribute("name")) el.setAttribute("name", "fpt-" + Math.random().toString(36).slice(2, 8));
    if (t === "text" || t === "search") { el.setAttribute("autocorrect", "off"); el.spellcheck = false; }
  };
  const scan = root => { if (root.nodeType !== 1) return; fix(root); root.querySelectorAll && root.querySelectorAll("input").forEach(fix); };
  document.querySelectorAll("input").forEach(fix);
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(scan))).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener("focusin", e => fix(e.target), true);
})();
// The stand-alone version (own website, no Claude) sets window.FPT_STANDALONE: data stays on the device,
// with a backup file instead of account sync, and it installs as an app with its own icon.
const STANDALONE = !!window.FPT_STANDALONE;
const APP_HOME = window.FPT_HOME || "https://europ3000.github.io/fpt/", APP_HOST = APP_HOME.replace(/^https?:\/\//, "").replace(/\/$/, "");
// The native app (Capacitor, native/): the app shell puts window.Capacitor there before the page runs; a website never
// has it, so everything behind NATIVE stays off on the web. Plugins are called through the bridge itself (no bundler).
const CAP = (() => { try { const c = window.Capacitor; return c && c.isNativePlatform && c.isNativePlatform() && c.nativePromise ? c : null; } catch { return null; } })();
const NATIVE = !!CAP, NATIVE_OS = NATIVE ? CAP.getPlatform() : "", NATIVE_ID = "app.fptfit", NATIVE_BACK = NATIVE_ID + "://login";
const capCall = (plugin, method, opts) => NATIVE ? CAP.nativePromise(plugin, method, opts || {}) : Promise.reject(new Error("web"));
const capOn = (plugin, event, fn) => { try { if (NATIVE) CAP.addListener(plugin, event, fn); } catch {} };
// Errors stay on this device (the last 20, fpt.err) and only leave it when you send them yourself (Instellingen → Probleem melden).
const ERR_LS = "fpt.err";
function errNote(msg, where){
  try {
    const m = String(msg || "?").slice(0, 300) + (where ? " @ " + String(where).replace(/^.*\//, "").slice(0, 80) : "");
    const a = JSON.parse(localStorage.getItem(ERR_LS) || "[]"), last = a[a.length - 1];
    if (last && last.m === m){ last.n = (last.n || 1) + 1; last.t = Date.now(); } else a.push({ t: Date.now(), m });
    localStorage.setItem(ERR_LS, JSON.stringify(a.slice(-20)));
  } catch {}
}
window.addEventListener("error", e => { if (e && e.message) errNote(e.message, e.filename && e.filename + ":" + e.lineno); });
window.addEventListener("unhandledrejection", e => { const r = e && e.reason; errNote("promise: " + (r && (r.stack || r.message) || r)); });
// Kinetherapie is not offered to anyone new, on any platform: programs per injury come close to a medical device (EU rules) and Google Play
// counts them as a medical app. No category, example, slide or advice leads to one; pain gives the advice to see a doctor.
// Who already follows a program on the website or the iPhone keeps it (KINE_KEEP, kineMine in schemes-ui.js). The Android app does not load
// the programs at all; what you did with one stays in prefs. Back on: KINE_ON = true, and see src/store/listing.md first.
const KINE_ON = false;
const KINE_KEEP = KINE_ON || NATIVE_OS !== "android", kineHid = v => !KINE_KEEP && /^kine-/.test(v || "");
const kineOffer = s => KINE_ON || !/^kine-/.test(s.id);   // your own routines always count
const HEALTH_NAME = NATIVE_OS === "ios" ? "Apple Health" : "Health Connect", healthState = () => lsGet("ppl.health", null);
const keyOf = name => name.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"") || "x" + [...name].map(c => c.codePointAt(0).toString(36)).join("");
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt = n => (Math.round(n*100)/100).toString().replace(".", DEC());

