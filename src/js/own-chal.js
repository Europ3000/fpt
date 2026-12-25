// ---------- Your own challenge (Delen): you choose what counts, how much and how long, and dare your friends ----------
// prefs.own = { id: {n, t, v, from, to, ticks} }: objects, so the sync merges them. A friend's link (#own=…) carries the same
// dates, so you compete over the same days; it waits in OWN_IN on this device until you answer.
const OWN_IN = "fpt.ownIn";
const OWN_TYPES = { days: "Trainingsdagen", km: "Kilometers cardio", tick: "Zelf afvinken (1 keer per dag)" };
const OWN_LEN = [7, 14, 30, 60, 90];
let ownForm = false;
const ownList = () => Object.entries(prefs.own || {}).filter(([, c]) => c).sort((a, b) => a[1].to < b[1].to ? -1 : 1);
const ownSpan = c => daysBetween(c.from, c.to) + 1;
const ownDays = c => Object.keys(log).filter(d => d >= c.from && d <= c.to && (Object.keys(log[d].ex || {}).length || (log[d].cardio || []).length)).sort();
function ownGot(c){
  if (c.t === "km") return Math.round(ownDays(c).reduce((a, d) => a + (log[d].cardio || []).reduce((b, x) => b + (x.km || 0), 0), 0) * 10) / 10;
  if (c.t === "tick") return Object.keys(c.ticks || {}).filter(d => c.ticks[d] && d >= c.from && d <= c.to).length;
  return ownDays(c).length;
}
const ownScore = c => `${fmt(ownGot(c))} van ${c.v} ${c.t === "km" ? "km" : "dagen"}`;
const ownWhen = c => c.to < today() ? "Voorbij" : c.from > today() ? `Start over ${daysBetween(today(), c.from)} dagen` : c.to === today() ? "Laatste dag" : `Nog ${daysBetween(today(), c.to) + 1} dagen`;
function ownCard(id, c){
  const got = ownGot(c), ok = got >= c.v, running = c.from <= today() && c.to >= today(), ticked = !!(c.ticks || {})[today()];
  return `<div class="ch-card${ok ? " ok" : ""}" data-own="${esc(id)}">
    <div class="ch-top"><span class="ch-ic" aria-hidden="true">🎯</span><div><b translate="no">${esc(c.n)}</b><small><span>${esc(tr(OWN_TYPES[c.t]))}</span> · <span>${esc(ownWhen(c))}</span></small></div></div>
    <div class="mb-track"><div class="mb-fill" style="width:${Math.min(100, Math.round(got / c.v * 100))}%"></div></div>
    <p class="ch-n">${ok ? "Challenge gehaald!" : esc(ownScore(c))}</p>
    ${c.t === "tick" && running ? `<button class="${ticked ? "ghost" : "save"}" type="button" data-oc="tick" aria-pressed="${ticked}">${ticked ? "✓ Vandaag gedaan" : "Vandaag afvinken"}</button>` : ""}
    ${c.to < today() ? "" : chalButtons("data-oc")}
    <button class="reset" type="button" data-oc="stop">${c.to < today() ? "Verwijderen" : "Stoppen met deze challenge"}</button></div>`;
}
const ownNewBtn = () => `<button type="button" class="save" data-ownnew aria-expanded="${ownForm}">Zelf challenge maken</button>`;
function ownBlock(withButton){
  const inn = ownWaiting();
  return `${inn ? `<div class="ch-card own-invite"><div class="ch-top"><span class="ch-ic" aria-hidden="true">🎯</span><div><b translate="no">${esc(inn.n)}</b><small><span translate="no">${esc(inn.who)}</span> <span>daagt je uit</span></small></div></div>
      <p class="note">${esc(`${inn.v} ${inn.t === "km" ? "km" : "dagen"}`)} · ${esc(tr(inn.t === "km" && isImp() ? "Mijlen cardio" : OWN_TYPES[inn.t]))} · ${esc(shortDate(inn.from))} – ${esc(shortDate(inn.to))}</p>
      <button class="save" type="button" data-ownin="join">Ik doe mee</button><button class="reset" type="button" data-ownin="no">Niet nu</button></div>` : ""}
    ${ownList().map(([id, c]) => ownCard(id, c)).join("")}
    ${withButton ? `<div class="own-new">${ownNewBtn()}</div>` : ""}
    ${ownFormHtml()}`;
}
function ownFormHtml(){
  return ownForm ? `<form class="ev-form" id="ownForm"><label>Wat is je challenge?<input id="ownN" maxlength="40" required placeholder="Bv. elke dag wandelen"></label>
      <label>Wat telt?<select id="ownT">${Object.entries(OWN_TYPES).map(([k, t]) => `<option value="${k}">${esc(k === "km" && isImp() ? "Mijlen cardio" : t)}</option>`).join("")}</select></label>
      <label>${isImp() ? "Doel (dagen of mijl)" : "Doel (dagen of km)"}<input id="ownV" inputmode="numeric" maxlength="4" required></label>
      <label>Hoe lang?<select id="ownL">${OWN_LEN.map(n => `<option value="${n}"${n === 30 ? " selected" : ""}>${n} dagen</option>`).join("")}</select></label>
      <button class="save" type="submit">Challenge starten</button></form>` : "";
}
// Someone else's (or typed) data: a short plain name, a known kind, a possible target and real dates.
function cleanOwn(o){
  if (!o || typeof o !== "object" || o.v !== 1) return null;
  const S = (v, n) => typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]/g, " ").replace(/\s+/g, " ").trim().slice(0, n) : "";
  const day = v => { const d = typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : "", t = new Date(d + "T12:00Z"); return d && !isNaN(t) && t.toISOString().slice(0, 10) === d ? d : ""; };
  const n = S(o.n, 40), from = day(o.a), to = day(o.b), t = Object.prototype.hasOwnProperty.call(OWN_TYPES, o.t) ? o.t : "";
  if (!n || !from || !to || !t || to < from || daysBetween(from, to) > 365) return null;
  const v = Math.round(+o.g);
  if (!(v >= 1) || v > (t === "km" ? 9999 : daysBetween(from, to) + 1)) return null;
  return { n, t, v, from, to };
}
const ownPayload = c => ({ v: 1, who: (prefs.myName || "").slice(0, 40), n: c.n, t: c.t, g: c.v, a: c.from, b: c.to });
const ownWaiting = () => { const x = lsGet(OWN_IN, null); return x && x.n && x.to >= today() ? x : null; };
function addOwn(c){
  const id = "o" + Date.now().toString(36);
  prefs.own = Object.assign({}, prefs.own, { [id]: { n: c.n, t: c.t, v: c.v, from: c.from, to: c.to, ticks: {} } }); savePrefs();
  return id;
}
// The invitation: what you dare them to, and the link that sets up the same challenge.
async function ownInvite(c){
  return tr("Ik daag je uit voor mijn challenge. Doe je mee?") + `\n${c.n}: ${c.t === "km" ? tr(`${c.v} km`) : `${c.v} ${tr("dagen")}`}, ${shortDate(c.from)} – ${shortDate(c.to)}\n` + SHARE_BASE + "#own=" + await packShare(ownPayload(c));
}
function ownStory(c){
  openDaysStory({ icon: "🎯", name: c.n, date: `${shortDate(c.from)} – ${shortDate(c.to)}`, days: ownDays(c), score: ownScore(c), done: ownGot(c) >= c.v, got: ownGot(c), of: c.v, key: c.from });
}
function wireOwn(box, redraw){
  box.querySelectorAll("[data-own]").forEach(card => {
    const id = card.dataset.own, c = (prefs.own || {})[id]; if (!c) return;
    card.querySelectorAll("[data-oc]").forEach(b => b.onclick = async () => {
      const a = b.dataset.oc;
      if (a === "tick"){ prefs.own = Object.assign({}, prefs.own, { [id]: Object.assign({}, c, { ticks: Object.assign({}, c.ticks, { [today()]: !(c.ticks || {})[today()] }) }) }); savePrefs(); redraw(); }
      else if (a === "stop"){ const sn = takeSnapshot(); prefs.own = Object.assign({}, prefs.own); delete prefs.own[id]; savePrefs(); redraw(); undoToast("Challenge verwijderd", sn); }
      else if (a === "chat"){
        const w = chatWindow(), text = await ownInvite(c);   // the window opens at once, or the browser blocks it after the packing
        chatSend(text, text.slice(text.lastIndexOf("\n") + 1), w);
      }
      else if (a === "copy"){ const text = await ownInvite(c); copyLink(text.slice(text.lastIndexOf("\n") + 1)); }
      else { ownStory(c); copyInvite(await ownInvite(c)); }
    });
  });
  const on = (sel, fn) => { const b = box.querySelector(sel); if (b) b.onclick = fn; };
  on("[data-ownnew]", () => { ownForm = !ownForm; redraw(); const f = box.querySelector("#ownForm"); if (f) f.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" }); });
  on('[data-ownin="join"]', () => { const x = ownWaiting(); if (x) addOwn(x); lsSet(OWN_IN, null); redraw(); friendsBadge(); toast("Je doet mee. Daag nu je vrienden uit!"); });
  on('[data-ownin="no"]', () => { lsSet(OWN_IN, null); redraw(); friendsBadge(); });
  const form = box.querySelector("#ownForm");
  if (form) form.onsubmit = ev => { ev.preventDefault(); const val = id => form.querySelector("#" + id).value; startOwn(val("ownN"), val("ownT"), val("ownT") === "km" ? unitStored("km", parseFloat(val("ownV").replace(",", "."))) : val("ownV"), +val("ownL"), redraw); };
}
function startOwn(n, t, v, len, redraw){
  const c = cleanOwn({ v: 1, n, t, g: parseInt(v, 10), a: today(), b: addDays(today(), (OWN_LEN.includes(len) ? len : 30) - 1) });
  if (!c) return void toast("Vul een naam en een haalbaar doel in: niet meer dagen dan de challenge duurt.");
  ownForm = false; addOwn(c); redraw(); toast("Je challenge is gestart. Daag nu je vrienden uit!");
}
async function openOwnLink(){
  const m = /^#own=([A-Za-z0-9_-]{2,4000})$/.exec(location.hash); if (!m) return;
  try { history.replaceState(null, "", location.pathname + location.search); } catch {}
  let o = null; try { o = await unpackShare(m[1], 1e4); } catch {}
  const c = cleanOwn(o);
  if (!c) return void toast("Deze challenge-link kan niet gelezen worden.");
  if (c.to < today()) return void toast("Deze challenge is niet meer open.");
  c.who = (typeof o.who === "string" ? o.who.slice(0, 40).trim() : "") || "Een vriend";
  lsSet(OWN_IN, c);
  if ($("welcome").hidden){ openFriends(); setTimeout(() => { const card = document.querySelector(".own-invite"); if (card) card.scrollIntoView({ block: "center" }); }, 300); }
  else friendsBadge();
  toast("Een vriend daagt je uit. Doe je mee?");
}
