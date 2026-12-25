// ---------- Events (Delen): count down to a race, train for it and ask your friends along ----------
// prefs.events = { key: { n, p, sp, d, km, id?, goal? } }: objects, so the sync merges them. id = one of EVENTS, goal = the race
// goal that "Ik doe mee" made (it goes again with "Toch niet"). A friend's link (#event=…) waits in EV_IN on this device.
const EV_IN = "fpt.evIn", EV_SPORTS = { run: "Lopen", hyrox: "Hyrox", bike: "Fietsen", swim: "Zwemmen", tri: "Triatlon", walk: "Wandelen", other: "Anders" };
const EV_LANDS = { BE: "België", NL: "Nederland" }, EV_SHOWN = 3;
const EV_GROUPS = { run: "Loopwedstrijden", hyrox: "Hyrox", bike: "Fietswedstrijden", swim: "Zwemwedstrijden", tri: "Triatlons", walk: "Wandeltochten", other: "Andere" };
let evOpen = "", evForm = false;
const evShown = {}, evFolded = {};   // per sport: all of them shown; folded in or out   // evOpen: "in:" or "li:" + key of the row that asks for your distance or day
// Your place, on this device only: {lat, lon, name} rounded to about 10 km; name "" = where your device said you are.
const EV_NEAR = "fpt.near";
// What you searched for, on this device only: r = radius in km around your place (0 = any), sp = one sport ("" = all),
// off = search everywhere although a place is known.
const EV_FILTER = "fpt.evFilter", EV_RADII = [10, 25, 50, 100, 200];
const evFilter = () => Object.assign({ r: 0, sp: "", off: false }, lsGet(EV_FILTER, null));
const evSetFilter = part => lsSet(EV_FILTER, Object.assign(evFilter(), part));
const evNear = () => evFilter().off ? null : lsGet(EV_NEAR, null);
function evDist(p, at){
  const to = EV_AT[p]; if (!to || !at) return null;
  const rad = Math.PI / 180, x = (to[1] - at.lon) * rad * Math.cos((to[0] + at.lat) * rad / 2), y = (to[0] - at.lat) * rad;
  return Math.round(Math.hypot(x, y) * 6371);
}
// Nearest first; the same distance (or an unknown place) keeps the order by date.
const evByDist = (list, at) => list.slice().sort((a, b) => (evDist(a.p, at) ?? 1e5) - (evDist(b.p, at) ?? 1e5));
function evSetNear(lat, lon, name){
  lsSet(EV_NEAR, { lat: Math.round(lat * 10) / 10, lon: Math.round(lon * 10) / 10, name: name || "" });
  evSetFilter({ off: false }); keepScroll(renderEvents);
}
function evLocate(){
  const no = () => toast("Je locatie is niet beschikbaar. Kies een plaats in de lijst.");
  if (!navigator.geolocation) return void no();
  navigator.geolocation.getCurrentPosition(pos => evSetNear(pos.coords.latitude, pos.coords.longitude, ""), no, { timeout: 10000, maximumAge: 6e5 });
}
// Where, how far and which sport; nothing changes until you tap Zoeken. "In mijn buurt" asks your device where you are.
function evSearchBar(f, sports){
  const at = lsGet(EV_NEAR, null), near = evNear(), here = !!near && !near.name;
  const opt = (v, label, on, tr) => `<option value="${esc(v)}"${on ? " selected" : ""}${tr === false ? ' translate="no"' : ""}>${esc(label)}</option>`;
  return `<div class="ev-search">
    <label>Waar?<select data-evplace>${opt("", "Overal", !near)}${opt("here", "Mijn locatie", here)}${Object.keys(EV_AT).map(p => opt(p, p, !!near && at.name === p, false)).join("")}</select></label>
    <label>Straal<select data-evradius>${opt("0", "Elke afstand", !f.r)}${EV_RADII.map(r => opt(r, `${r} km`, f.r === r)).join("")}</select></label>
    <label>Sport<select data-evsport>${opt("", "Alle sporten", !f.sp)}${sports.map(sp => opt(sp, EV_SPORTS[sp], f.sp === sp)).join("")}</select></label>
    <button type="button" class="chip" data-evnear aria-pressed="${here}"><span aria-hidden="true">📍</span> <span>In mijn buurt</span></button>
    <button type="button" class="save" data-evsearch>Zoeken</button></div>`;
}
// Search with what the three lists say now. A radius without a place searches around where you are.
function evSearch(place, r, sp){
  evSetFilter({ r, sp, off: !place && !r });
  Object.keys(EV_GROUPS).forEach(k => { evFolded[k] = true; });   // what was found is in sight
  const at = lsGet(EV_NEAR, null);
  if (EV_AT[place]) return evSetNear(EV_AT[place][0], EV_AT[place][1], place);
  if ((place || r) && !(place === "here" && at && !at.name)) evLocate();
  keepScroll(renderEvents);
}
const evListed = id => EVENTS.find(e => e.id === id) || null;
// Still to come (or today), nearest first.
const evUpcoming = (at = today()) => EVENTS.filter(e => e.to >= at).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
const evMine = (at = today()) => Object.entries(prefs.events || {}).filter(([, j]) => j && j.d >= at).sort((a, b) => a[1].d < b[1].d ? -1 : 1);
const evDays = d => -daysAgo(d);
const evCount = d => { const n = evDays(d); return n < 0 ? "Voorbij" : n === 0 ? "Vandaag" : n === 1 ? "Morgen" : `Nog ${n} dagen`; };
const evDayText = d => new Date(d + "T12:00").toLocaleDateString(LOC(), { weekday: "short", day: "numeric", month: "short", year: "numeric" });
const evWhen = e => e.to && e.to !== e.d ? `${shortDate(e.d)} – ${evDayText(e.to)}` : evDayText(e.d);
const evKm = km => km === 21.1 ? "Halve marathon" : km === 42.2 ? "Marathon" : km === 16.1 ? "10 miles" : km === 8.05 ? "5 miles" : `${fmt(km)} km`;
// The running plan that fits a distance (20 km trains like a half marathon); none when nothing is within 10%.
function evRace(km){
  const off = n => Math.abs(km / RACES[n].km - 1), n = km > 0 && Object.keys(RACES).sort((a, b) => off(a) - off(b))[0];
  return n && off(n) <= .1 ? n : "";
}
// What you can choose: a distance, or for an event of several days without distances your day.
function evChoices(e){
  if (e.kms && e.kms.length) return e.kms.filter(k => k.d >= today());
  const out = []; for (let d = e.d; d <= e.to; d = addDays(d, 1)) if (d >= today() && !e.off.includes(d)) out.push({ km: 0, d });
  return out;
}
function evJoin(key, e, pick){
  const sn = takeSnapshot(), j = { n: e.n, p: e.p, sp: e.sp, d: pick.d, km: pick.km };
  if (e.id) j.id = e.id;
  const race = e.sp === "run" && pick.d > today() ? evRace(pick.km) : "";
  if (race){
    // one goal per distance: ask before a race on another day makes way
    const goals = prefs.goals || [], old = goals.find(g => g.name === race);
    if (!old || old.date !== j.d){
      const live = old && old.date >= today();
      if (!live || confirm(tr("Je hebt al een wedstrijddoel op deze afstand. Vervangen door dit evenement?"))){
        const goal = { name: race, type: "race", v: RACES[race].km, date: j.d, from: (live && old.from) || today() };
        if (live && old.adj) goal.adj = old.adj;
        prefs.goals = old ? goals.map(g => g === old ? goal : g) : goals.concat([goal]); j.goal = race;
      }
    }
  }
  prefs.events = Object.assign({}, prefs.events, { [key]: j }); evOpen = "";
  const inn = lsGet(EV_IN, null); if (inn && inn.key === key) lsSet(EV_IN, null);
  savePrefs(); renderPlanning(); render(); renderFriends();
  evUndo("Je doet mee", sn, inn);
}
// Undo, and draw this block again; an invitation you had just answered comes back.
function evUndo(msg, sn, inn){
  const after = takeSnapshot();
  toast(msg, () => { restoreSnapshot(sn, after); if (inn) lsSet(EV_IN, inn); renderFriends(); toast("Ongedaan gemaakt"); });
}
function evLeave(key){
  const sn = takeSnapshot(), j = (prefs.events || {})[key]; if (!j) return renderFriends();
  prefs.events = Object.assign({}, prefs.events); delete prefs.events[key];
  if (j.goal) prefs.goals = (prefs.goals || []).filter(g => !(g.name === j.goal && g.date === j.d));
  savePrefs(); renderPlanning(); render(); renderFriends(); evUndo("Evenement verwijderd", sn);
}
// ---------- The link ----------
const evOwnKey = (n, d) => "own-" + keyOf(n) + "-" + d;
const evPayload = j => ({ v: 1, from: (prefs.myName || "").slice(0, 40), id: j.id || "", n: j.n, p: j.p, sp: j.sp, d: j.d, km: j.km });
const evLink = async j => SHARE_BASE + "#event=" + await packShare(evPayload(j));
// Someone else's data: plain text of limited length, a real date, a known sport. For an event of our own list only its id counts;
// a link never brings a web address along.
function cleanEvent(o){
  if (!o || typeof o !== "object" || o.v !== 1) return null;
  const S = (v, n) => typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]/g, " ").replace(/\s+/g, " ").trim().slice(0, n) : "";
  const from = S(o.from, 40) || "Een vriend", e = typeof o.id === "string" ? evListed(o.id) : null;
  if (e) return { key: e.id, id: e.id, from, d: e.to };
  const d = typeof o.d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(o.d) ? o.d : "", t = new Date(d + "T12:00Z"), n = S(o.n, 60);
  if (!n || isNaN(t) || t.toISOString().slice(0, 10) !== d || d > addDays(today(), 1100)) return null;
  const km = typeof o.km === "number" && o.km > 0 && o.km <= 1000 ? Math.round(o.km * 100) / 100 : 0;
  return { key: evOwnKey(n, d), from, n, p: S(o.p, 60), sp: Object.prototype.hasOwnProperty.call(EV_SPORTS, o.sp) ? o.sp : "other", d, km };
}
// One day, one distance: an event you or a friend typed in, in the shape of EVENTS.
const evAsEvent = x => (x.id && evListed(x.id)) || { n: x.n, p: x.p, sp: x.sp, d: x.d, to: x.d, kms: [{ km: x.km, d: x.d }], off: [] };
const evWaiting = () => { const x = lsGet(EV_IN, null); return x && x.key && x.d >= today() ? x : null; };
async function openEventLink(){
  const m = /^#event=([A-Za-z0-9_-]{2,4000})$/.exec(location.hash); if (!m) return;
  try { history.replaceState(null, "", location.pathname + location.search); } catch {}
  let x = null; try { x = cleanEvent(await unpackShare(m[1], 1e4)); } catch {}
  if (!x) return void toast("Deze link naar een evenement kan niet gelezen worden.");
  if (x.d < today()) return void toast("Dit evenement is al voorbij.");
  lsSet(EV_IN, x);
  if ($("welcome").hidden){ openFriends(); $("evFold").open = true; $("evSec").scrollIntoView({ block: "start" }); } else friendsBadge();
}
async function evShare(j, how){
  const link = await evLink(j);
  if (how === "copy") return copyLink(link);
  if (how === "ig"){ evStory(j); return void copyInvite(link); }
  chatSend(tr("Ik doe mee aan dit evenement. Doe jij ook mee?") + `\n${j.n} · ${evDayText(j.d)}\n${link}`, link);
}
// The story picture of your event, for the twelve styles. The link goes to the clipboard (Instagram takes no text).
function evStory(j){
  const month = Object.keys(log).filter(d => d > addDays(today(), -28) && (Object.keys(log[d].ex || {}).length || (log[d].cardio || []).length)).map(d => daySummary(d));
  const count = { lab: tr("Trainingen"), v: month.length, unit: "" };
  const story = { title: j.n, date: evDayText(j.d), sub: tr("Ik doe mee!"),
    tiles: [{ lab: tr("Dagen"), v: Math.max(0, evDays(j.d)), unit: "" }, ...(j.km ? [{ lab: tr("Afstand"), v: unitShown("km", j.km), unit: unitName("km"), dec: true }, count]
      : [count, { lab: tr("Tijd"), v: Math.round(month.reduce((a, x) => a + x.mins, 0)), unit: "min" }])],
    rows: [[tr("Datum"), shortDate(j.d), ""], j.p ? [tr("Plaats"), j.p, ""] : null, [tr("Sport"), tr(EV_SPORTS[j.sp] || "Anders"), ""]].filter(Boolean),
    pr: "", prLabel: "", rtl: document.documentElement.dir === "rtl" };
  openStorySheet("Evenement delen", "🏁", j.n, evCount(j.d), { date: j.d, story });
}
// ---------- The block ----------
// The list by sport, within your radius and of the sport you picked. With your place known, the nearest come first.
function evGroups(list, near, f = { r: 0, sp: "" }){
  const fit = (near ? evByDist(list, near) : list).filter(e => (!f.sp || e.sp === f.sp) && (!near || !f.r || (evDist(e.p, near) ?? 1e5) <= f.r));
  return Object.keys(EV_GROUPS).map(sp => ({ sp, list: fit.filter(e => e.sp === sp) })).filter(g => g.list.length);
}
const evSite = url => url ? `<a class="link" href="${esc(url)}" target="_blank" rel="noopener">Officiële site</a>` : "";
// date · place · country · sport, then how far it is from your place (once you picked one) and what else there is to say
function evMeta(e, extra){
  const km = evDist(e.p, lsGet(EV_NEAR, null));
  return `<small><span>${esc(evWhen(e))}</span>${e.p ? ` · <span translate="no">${esc(e.p)}</span>` : ""}${EV_LANDS[e.land] ? ` · <span>${esc(EV_LANDS[e.land])}</span>` : ""}${EV_SPORTS[e.sp] ? ` · <span>${esc(EV_SPORTS[e.sp])}</span>` : ""}${km == null ? "" : ` · <span><span aria-hidden="true">📍</span> ± ${km} km</span>`}${extra ? ` · <span>${esc(extra)}</span>` : ""}</small>`;
}
function evRow(scope, key, e){
  const ch = evChoices(e), kms = (e.kms || []).filter(k => k.km), mine = evMine().some(([k]) => k === key), open = evOpen === scope + key && !mine;
  return `<div class="ev-row" data-ev="${esc(scope + key)}"><div class="ev-main"><div><b translate="no">${esc(e.n)}</b>${evMeta(e)}
      ${kms.length ? `<small class="ev-kms">${kms.map(k => `<span>${esc(evKm(k.km))}</span>`).join(" · ")}</small>` : ""}${evSite(e.url)}</div>
      ${mine ? `<span class="ev-in">✓ <span>Je doet mee</span></span>` : `<button type="button" class="ghost" data-evj aria-expanded="${open}">Ik doe mee</button>`}</div>
    ${open ? `<div class="ev-pick"><p class="label">${ch.some(c => c.km) ? "Kies je afstand" : "Kies je dag"}</p><div class="chips">${ch.map((c, i) => `<button type="button" class="chip" data-evc="${i}">${esc(c.km ? evKm(c.km) : evDayText(c.d))}</button>`).join("")}</div></div>` : ""}</div>`;
}
function evCard(key, j){
  const e = j.id && evListed(j.id), run = raceGoals().find(g => g.name === evRace(j.km) && g.date === j.d);
  return `<div class="fr-card ev-card" data-evk="${esc(key)}"><div class="ev-top"><div><b translate="no">${esc(j.n)}</b>${evMeta({ d: j.d, p: j.p, sp: j.sp, land: e && e.land }, j.km ? evKm(j.km) : "")}</div><strong class="ev-count">${esc(evCount(j.d))}</strong></div>
    ${j.sp === "run" && run ? `<div class="ev-plan"><span>Loopschema: ${esc(RACES[run.name].label)}</span><button type="button" class="ghost" data-evplan>Bekijk</button></div>` : ""}
    ${j.sp === "hyrox" ? `<div class="ev-plan"><span>Train met het Hyrox-schema: 8 × 1 km lopen en alle stations.</span><button type="button" class="ghost" data-evhyrox>Bekijk</button></div>` : ""}
    <p class="label">Wie doet mee?</p>${shareTrio("data-evs", "ig")}
    <div class="ev-foot">${evSite(e && e.url)}<button type="button" class="link" data-evx>Toch niet</button></div></div>`;
}
function renderEvents(){
  const box = $("evSec"), mine = evMine(), inn = evWaiting(), near = evNear();
  const all = evUpcoming(), sports = Object.keys(EV_GROUPS).filter(sp => all.some(e => e.sp === sp)), f = evFilter();
  if (!sports.includes(f.sp)) f.sp = "";   // the last one of that sport has passed
  const groups = evGroups(all, near, f);
  const groupHtml = ({ sp, list }, i) => `<details class="ev-group" data-evgroup="${sp}"${(evFolded[sp] ?? i === 0) ? " open" : ""}><summary><h4>${esc(EV_GROUPS[sp])}</h4></summary>
    <div class="ev-list">${(evShown[sp] ? list : list.slice(0, EV_SHOWN)).map(e => evRow("li:", e.id, e)).join("")}</div>
    ${list.length > EV_SHOWN ? `<button type="button" class="ghost wide" data-evall="${sp}">${evShown[sp] ? "Minder tonen" : `Alle ${list.length} tonen`}</button>` : ""}</details>`;
  box.innerHTML = `<p class="note">Kies waar je naartoe traint, tel af en vraag je vrienden mee.</p>
    ${inn ? `<div class="fr-card ev-invite"><div class="fr-top"><span class="fr-av" aria-hidden="true">${esc((inn.from[0] || "?").toUpperCase())}</span><b><span translate="no">${esc(inn.from)}</span> <span>vraagt of je meedoet</span></b><button type="button" class="goal-x" data-evin aria-label="Verwijderen">×</button></div>${evRow("in:", inn.key, evAsEvent(inn))}</div>` : ""}
    ${mine.map(([k, j]) => evCard(k, j)).join("")}
    ${evSearchBar(f, sports)}
    ${groups.length ? `<p class="note">${groups.reduce((a, g) => a + g.list.length, 0)} evenementen gevonden</p>` : ""}
    ${groups.map(groupHtml).join("") || `<p class="note">Geen evenementen gevonden.</p>`}
    <button type="button" class="ghost wide" data-evown aria-expanded="${evForm}">Eigen evenement toevoegen</button>
    ${evForm ? `<form class="ev-form" id="evForm"><label>Naam<input id="evN" maxlength="60" required></label><label>Datum<input id="evD" type="date" min="${today()}" required></label>
      <label>Plaats<input id="evP" maxlength="60"></label><label>Sport<select id="evS">${Object.entries(EV_SPORTS).map(([k, t]) => `<option value="${k}">${esc(t)}</option>`).join("")}</select></label>
      <label>${isImp() ? "Afstand (mi)" : "Afstand (km)"}<input id="evK" inputmode="decimal" maxlength="6"></label><button class="save" type="submit">Ik doe mee</button></form>` : ""}
    <p class="note ev-legal">FPT heeft geen band met deze evenementen. Kijk altijd op de officiële site voor de datum en je inschrijving.</p><p class="note ev-legal">Datums nagekeken op ${esc(evDayText(EV_CHECKED))}.</p>`;
  box.querySelectorAll("[data-ev]").forEach(row => {
    const id = row.dataset.ev, key = id.slice(3), e = id.startsWith("in:") ? evAsEvent(inn) : evListed(key), ch = evChoices(e), btn = row.querySelector("[data-evj]");
    if (btn) btn.onclick = () => { if (ch.length === 1) return evJoin(key, e, ch[0]); evOpen = evOpen === id ? "" : id; keepScroll(renderEvents); };
    row.querySelectorAll("[data-evc]").forEach(b => b.onclick = () => evJoin(key, e, ch[+b.dataset.evc]));
  });
  box.querySelectorAll("[data-evk]").forEach(card => {
    const key = card.dataset.evk, j = prefs.events[key], on = (sel, fn) => { const b = card.querySelector(sel); if (b) b.onclick = fn; };
    on("[data-evx]", () => evLeave(key));
    on("[data-evplan]", () => { closeFriends(); raceSel = evRace(j.km); showPage("plan"); openTrainMod("race"); });
    on("[data-evhyrox]", () => { closeFriends(); pickScheme(findScheme("hyrox")); showPage("train"); window.scrollTo(0, 0); });
    card.querySelectorAll("[data-evs]").forEach(b => b.onclick = () => evShare(j, b.dataset.evs));
  });
  box.querySelectorAll("[data-evgroup]").forEach(d => { const head = d.querySelector("summary"); if (head) head.onclick = () => { evFolded[d.dataset.evgroup] = !d.open; }; });
  const on = (sel, fn) => { const b = box.querySelector(sel); if (b) b.onclick = fn; };
  const place = box.querySelector("[data-evplace]"), radius = box.querySelector("[data-evradius]"), sport = box.querySelector("[data-evsport]");
  on("[data-evsearch]", () => evSearch(place.value, +radius.value, sport.value));
  on("[data-evnear]", () => {
    const here = evNear() && !evNear().name;   // a second tap searches everywhere again
    if (here){ evSetFilter({ off: true }); return keepScroll(renderEvents); }
    evSetFilter({ r: +radius.value || 50, sp: sport.value, off: false });
    Object.keys(EV_GROUPS).forEach(k => { evFolded[k] = true; }); evLocate(); keepScroll(renderEvents);
  });
  box.querySelectorAll("[data-evall]").forEach(b => b.onclick = () => { evShown[b.dataset.evall] = !evShown[b.dataset.evall]; keepScroll(renderEvents); });
  on("[data-evown]", () => { evForm = !evForm; keepScroll(renderEvents); });
  on("[data-evin]", () => { lsSet(EV_IN, null); renderFriends(); });
  if (evForm) $("evForm").onsubmit = ev => { ev.preventDefault(); evAddOwn($("evN").value, $("evD").value, $("evP").value, $("evS").value, $("evK").value); };
}
// Your own event goes through the same check as a link, so what you share is what a friend can open.
function evAddOwn(n, d, p, sp, km){
  const k = unitStored("km", parseFloat(String(km || "").replace(",", "."))), x = cleanEvent({ v: 1, n, d, p, sp, km: k });
  if (!x || x.d < today()) return void toast("Vul een naam en een datum in de toekomst in.");
  if (String(km || "").trim() && !x.km) return void toast(isImp() ? "Vul een afstand in mijl in, bv. 6." : "Vul een afstand in kilometer in, bv. 10.");
  evForm = false; evJoin(x.key, evAsEvent(x), { km: x.km, d: x.d });
}
