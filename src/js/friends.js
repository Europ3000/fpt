// ---------- Friends: share a workout or a routine by message, picture or link ----------
// Nothing goes to a server: the shared data travels inside the link (after the #), in a message (chat.js).
const SHARE_BASE = APP_HOME;
// Your routines: the one you train now, those in your week schedule and your own.
function myRoutines(){
  const week = wmOn() ? Object.values(prefs.weekMap.s || {}).map(v => { const p = wmParse(v); return p && p.scheme; }) : [];
  return [...new Map([scheme(), ...week, ...(prefs.custom || [])].filter(Boolean).map(sc => [sc.id, sc])).values()];
}
const goalLabel = name => name === "__body" ? "Lichaamsgewicht" : name === "__freq" ? "Trainingen per week" : RACES[name] ? RACES[name].label : name;
// What travels in a link: only what you picked (older links could carry goals too).
const payloadOf = routine => ({ v: 1, from: (prefs.myName || "").slice(0, 40), d: today(), s: routine.days.length ? [routine] : [], g: [] });
const sharePayload = sc => payloadOf({ id: sc.id, n: sc.name, note: (sc.note || "").slice(0, 200),
  days: sc.days.map((d, i) => ({ n: d.name, f: (d.focus || "").slice(0, 140), ex: exercisesFor(sc, i).map(e => e.slice(0, 6)) })).filter(d => d.ex.length) });
// A logged workout as a routine of one day, so a friend can add it and do the same: exercises, sets and reps, no weights.
function workoutPayload(date){
  const sm = daySummary(date), known = allSchemes().flatMap(sc => sc.days.flatMap((d, i) => exercisesFor(sc, i)));
  const ex = sm.exs.map(e => {
    const t = known.find(k => k[0] === e.name), l = LIB.find(x => x[0] === e.name), done = workSets(e.sets), reps = done.map(x => x.r).filter(r => r > 0);
    const range = !reps.length ? "" : Math.min(...reps) === Math.max(...reps) ? String(reps[0]) : `${Math.min(...reps)}–${Math.max(...reps)}`;
    return [e.name, String(done.length || e.sets.length), t ? t[2] : range, t ? t[3] : "90 s", t ? t[4] : l ? l[1] : "push", t ? t[5] || "" : l ? l[2] || "" : ""];
  });
  return payloadOf({ id: "w" + date, n: `${sm.title} ${shortDate(date)}`.slice(0, 50), note: "", days: ex.length ? [{ n: sm.title.slice(0, 40), f: "", ex }] : [] });
}
const b64u = bytes => { let t = ""; for (let i = 0; i < bytes.length; i += 0x8000) t += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(t).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const unb64u = str => { const t = atob(str.replace(/-/g, "+").replace(/_/g, "/")), b = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i); return b; };
async function packShare(obj){
  const raw = new TextEncoder().encode(JSON.stringify(obj));
  if (typeof CompressionStream === "function"){
    try { return "z" + b64u(new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer())); } catch {}
  }
  return "j" + b64u(raw);
}
async function unpackShare(str, max = 3e5){
  let b = unb64u(str.slice(1));
  if (str[0] === "z"){
    // read at most `max` (300 KB for a shared link), so a crafted link cannot blow up
    const r = new Blob([b]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader(), parts = []; let n = 0;
    for (;;){ const { done, value } = await r.read(); if (done) break; n += value.length; if (n > max){ r.cancel(); throw new Error("big"); } parts.push(value); }
    b = new Uint8Array(n); let o = 0; parts.forEach(x => { b.set(x, o); o += x.length; });
  } else if (str[0] !== "j") throw new Error("bad");
  return JSON.parse(new TextDecoder().decode(b), (k, x) => k === "__proto__" ? undefined : x);
}
// A shared link is someone else's data: keep only plain text of limited length, and only known exercise types.
function cleanShare(o){
  if (!o || o.v !== 1) return null;
  const S = (v, n) => typeof v === "string" ? v.slice(0, n) : "", day = v => /^\d{4}-\d{2}-\d{2}$/.test(S(v, 10)) ? v : "";
  const types = new Set(SCHEMES.flatMap(sc => sc.days.flatMap(d => d.ex.map(e => e[4]))).concat(LIB.map(l => l[1])));
  const modes = new Set(["", "bw", "time", "cardio", "yoga", "kine", "mind"]);
  const sch = (Array.isArray(o.s) ? o.s : []).slice(0, 8).map(x => ({ id: S(x && x.id, 40), n: S(x && x.n, 50) || "Schema", note: S(x && x.note, 200),
    days: (Array.isArray(x && x.days) ? x.days : []).slice(0, 7).map(d => ({ n: S(d && d.n, 40) || "Dag", f: S(d && d.f, 140),
      ex: (Array.isArray(d && d.ex) ? d.ex : []).slice(0, 25).filter(Array.isArray).map(e => [S(e[0], 60), S(e[1], 4) || "3", S(e[2], 14), S(e[3], 14), types.has(e[4]) ? e[4] : "push", modes.has(e[5] || "") ? e[5] || "" : ""]).filter(e => e[0].trim()) })).filter(d => d.ex.length) })).filter(x => x.days.length);
  const goals = (Array.isArray(o.g) ? o.g : []).slice(0, 20).map(x => ({ n: S(x && x.n, 60), t: S(x && x.t, 12), c: S(x && x.c, 40), tg: S(x && x.tg, 40),
    p: Math.max(0, Math.min(100, Math.round(+(x && x.p) || 0))), d: day(x && x.d) })).filter(x => x.n);
  return { from: S(o.from, 40).trim() || "Een vriend", d: day(o.d) || today(), s: sch, g: goals, seen: false };
}
function renderFriends(){
  renderSharePick();
  renderHype(); renderChatPick();   // the challenges are a pane of the slider
  renderEvents();
  const inbox = prefs.fromFriends || [];
  $("frInbox").innerHTML = inbox.length ? `<div class="fr-in"><h3>Gedeeld met jou</h3>${inbox.map((x, i) => `<div class="fr-card" data-ii="${i}">
      <div class="fr-top"><span class="fr-av" aria-hidden="true">${esc((x.from[0] || "?").toUpperCase())}</span><b>${esc(x.from)}</b><small>${esc(shortDate(x.d))}</small><button type="button" class="goal-x" data-ix aria-label="Verwijderen">×</button></div>
      ${x.s.map((sc, j) => `<div class="fr-sch"><div><b>${esc(sc.n)}</b><small>${sc.days.length === 1 ? "1 dag" : `${sc.days.length} dagen`} · ${esc(sc.days.map(d => d.n).join(", "))}</small></div><button class="ghost" type="button" data-add="${j}">Toevoegen</button></div>`).join("")}
      ${x.g.map(g => `<div class="goal"><div class="goal-top"><b>${esc(goalLabel(g.n))}</b><span>${esc(g.c)} / ${esc(g.tg)}${g.d ? ` · tegen ${esc(shortDate(g.d))}` : ""}</span></div><div class="mb-track"><div class="mb-fill" style="width:${g.p}%"></div></div></div>`).join("")}
    </div>`).join("")}</div>` : "";
  $("frInbox").querySelectorAll("[data-ii]").forEach(card => {
    const x = inbox[+card.dataset.ii];
    card.querySelector("[data-ix]").onclick = () => { prefs.fromFriends = inbox.filter(y => y !== x); savePrefs(); renderFriends(); };
    card.querySelectorAll("[data-add]").forEach(b => b.onclick = () => addSharedScheme(x.s[+b.dataset.add], x.from));
  });
  if (inbox.some(x => !x.seen)){ inbox.forEach(x => { x.seen = true; }); savePrefs(); }
  friendsBadge();
}
const friendsBadge = () => $("friendsBtn").classList.toggle("has-new", (prefs.fromFriends || []).some(x => !x.seen) || !!evWaiting() || !!ownWaiting());
function addSharedScheme(x, from){
  const id = "c" + Date.now().toString(36);
  prefs.custom = (prefs.custom || []).concat([{ id, name: `${x.n} (${from})`.slice(0, 60), note: x.note || `Gedeeld door ${from}.`,
    days: x.days.map(d => ({ name: d.n, focus: d.f, ex: d.ex.map(e => e.slice()) })) }]);
  savePrefs(); render();
  toast(`${x.n} staat nu bij je routines.`);
}
// Top of Delen: a slider between a logged workout, one of your routines, the challenges and (15 Dec – 31 Jan) your year.
let pickMode = "", pickLog = "", pickRoutine = "";
function renderSharePick(){
  const dates = Object.keys(log).filter(d => Object.keys(log[d].ex || {}).length || (log[d].cardio || []).length).sort().reverse();
  const routines = myRoutines();
  const year = yearReady();
  if (!pickMode || (pickMode === "year" && !year)) pickMode = dates.length ? "log" : "routine";
  if (!dates.includes(pickLog)) pickLog = dates[0] || "";
  const sc = routines.find(r => r.id === pickRoutine) || routines[0]; pickRoutine = sc.id;
  const opt = (v, label, cur) => `<option value="${esc(v)}"${v === cur ? " selected" : ""}>${esc(label)}</option>`;
  const day = d => d.slice(0, 4) === today().slice(0, 4) ? shortDate(d) : `${shortDate(d)} ${d.slice(0, 4)}`;
  const grid = a => `<div class="share-row share-icons sh-grid">${chatBtn(`${a}="chat"`)}<button class="share-btn sb-ig" type="button" ${a}="ig"><span aria-hidden="true">◎</span> Instagram</button><button class="share-btn sb-strava" type="button" ${a}="strava"><span aria-hidden="true">▲</span> Strava</button><button class="share-btn sb-link" type="button" ${a}="copy"><span aria-hidden="true">⧉</span> Kopieer link</button></div>`;
  const box = $("frShare");
  box.innerHTML = `<section class="share-today" aria-label="Training of routine delen">
    <div class="sh-slide${year ? " four" : ""}" data-mode="${pickMode}"><button type="button" data-mode="log" aria-pressed="${pickMode === "log"}">Training</button><button type="button" data-mode="routine" aria-pressed="${pickMode === "routine"}">Routine</button><button type="button" data-mode="chal" aria-pressed="${pickMode === "chal"}">Challenges</button>${year ? `<button type="button" data-mode="year" aria-pressed="${pickMode === "year"}">Jouw jaar</button>` : ""}</div>
    <div data-pane="log"${pickMode === "log" ? "" : " hidden"}>${dates.length ? `<div class="sh-pick"><select id="shLog" aria-label="Training">${dates.map(d => opt(d, `${day(d)} · ${tr(daySummary(d).title)}`, pickLog)).join("")}</select></div>${grid("data-tsh")}` : `<p class="note">Nog geen trainingen. Na je eerste training kan je ze hier delen.</p>`}</div>
    <div data-pane="routine"${pickMode === "routine" ? "" : " hidden"}><div class="sh-pick"><select id="shRoutine" aria-label="Routine">${routines.map(r => opt(r.id, tr(r.name), sc.id)).join("")}</select></div>${grid("data-frs")}</div>
    ${year ? `<div data-pane="year"${pickMode === "year" ? "" : " hidden"}>${yearCard(year, shareTrio("data-yrs", "ig", "Kopieer"))}</div>` : ""}
    <div class="share-out" hidden></div>
    <div id="frHype" data-pane="chal"${pickMode === "chal" ? "" : " hidden"}></div></section>`;
  const out = box.querySelector(".share-out");
  box.querySelectorAll(".sh-slide button").forEach(b => b.onclick = () => {   // no redraw, so the slider can glide
    pickMode = b.dataset.mode; out.hidden = true; box.querySelector(".sh-slide").dataset.mode = pickMode;
    box.querySelectorAll(".sh-slide button").forEach(o => o.setAttribute("aria-pressed", o === b));
    box.querySelectorAll("[data-pane]").forEach(p => { p.hidden = p.dataset.pane !== pickMode; });
  });
  wireYear(box);
  box.querySelectorAll("[data-yrs]").forEach(b => b.onclick = () => shareYear(year, b.dataset.yrs));
  if (dates.length) $("shLog").onchange = e => { pickLog = e.target.value; };
  $("shRoutine").onchange = e => { pickRoutine = e.target.value; out.hidden = true; };
  box.querySelectorAll("[data-tsh]").forEach(b => b.onclick = () => shareWorkout(pickLog, b.dataset.tsh));
  box.querySelectorAll("[data-frs]").forEach(b => b.onclick = () => shareRoutine(myRoutines().find(r => r.id === pickRoutine), b.dataset.frs));
}
async function copyLink(link){
  try { await navigator.clipboard.writeText(link); toast("Link gekopieerd."); } catch { prompt("Kopieer de link", link); }
}
async function shareWorkout(date, how){
  if (how === "chat") return void chatSend(summaryText(daySummary(date)));
  if (how === "copy"){
    const data = workoutPayload(date);
    // only cardio: there is no routine to make of it, so the link goes to the app, with what you did above it
    return copyLink(data.s.length ? SHARE_BASE + "#share=" + await packShare(data) : summaryText(daySummary(date)) + "\n" + SHARE_BASE);
  }
  openShareSheet(date); const go = $("shareSheet").querySelector(`[data-sh="${how}"]`); if (go) go.click();
}
async function shareRoutine(sc, how){
  const data = sc && sharePayload(sc);
  if (!data || !data.s.length) return void toast("Deze routine heeft nog geen oefeningen om te delen.");
  const w = how === "chat" ? chatWindow() : null;   // the window opens at once, or the browser blocks it after the packing
  if (how === "ig") openRoutineStory(data.s[0]);
  const link = SHARE_BASE + "#share=" + await packShare(data);
  if (how === "ig") return void copyInvite(link);
  if (how === "copy") return copyLink(link);
  const text = tr("Bekijk mijn routine in Fitness Progress Tracker:") + "\n" + link;
  // no number: the messaging app opens its own contact list
  if (how === "chat") return void chatSend(text, link, w);
  // Strava has no routines: the text goes along in the description of an activity
  const out = $("frShare").querySelector(".share-out");
  out.innerHTML = `<p class="label sv-h">Strava</p><p class="note">Strava kent geen routines. Plak de link in de beschrijving van een activiteit.</p><div class="share-row"><a class="share-btn sb-strava" href="https://www.strava.com/dashboard" target="_blank" rel="noopener">Open Strava</a></div>`;
  out.hidden = false;
  try { await navigator.clipboard.writeText(text); toast("Link gekopieerd."); } catch { prompt("Kopieer de link", link); }
}
// The story picture of a routine, for the twelve styles.
function openRoutineStory(r){
  const ex = r.days.flatMap(d => d.ex);
  const story = { title: tr(r.n), date: tr("Mijn routine"), sub: r.days.map(d => tr(d.n)).join(" · "),
    tiles: [{ lab: tr("Dagen"), v: r.days.length, unit: "" }, { lab: tr("Oefeningen"), v: ex.length, unit: "" }, { lab: tr("Sets"), v: ex.reduce((a, e) => a + (parseInt(e[1], 10) || 0), 0), unit: "" }],
    rows: r.days.map(d => [tr(d.n), tr(`${d.ex.length} oefeningen`), ""]), pr: "", prLabel: "", rtl: document.documentElement.dir === "rtl" };
  shareStory($("frShare").querySelector(".share-out"), { date: "routine", story });
}
// The folding blocks in Delen and Instellingen: what you opened or closed stays (prefs.folds). An invitation opens its block.
const FOLDS = { linksSec: false, evFold: false, sfProfile: true, sfLook: false, sfData: false };
function setFolds(){
  Object.entries(FOLDS).forEach(([id, open]) => {
    const d = $(id), head = d.querySelector("summary"), set = (prefs.folds || {})[id];
    d.open = set != null ? set : open;
    if (head) head.onclick = () => { prefs.folds = Object.assign({}, prefs.folds, { [id]: !d.open }); savePrefs(); };
  });
  if (evWaiting()) $("evFold").open = true;
  if (ownWaiting()) pickMode = "chal";
  if (sbNewPass || sbMail || sbPend) $("sfData").open = true;   // a login you are in the middle of
}
function openFriends(){
  $("settings").hidden = true; $("settingsBtn").setAttribute("aria-expanded", false);
  $("friends").hidden = false; $("friendsBtn").setAttribute("aria-expanded", true);
  setFolds(); renderFriends(); renderLinks(); refreshLinks(); window.scrollTo(0, 0);
}
function openChallenges(){ pickMode = "chal"; openFriends(); }
function closeFriends(){ $("friends").hidden = true; $("friendsBtn").setAttribute("aria-expanded", false); }
$("friendsBtn").onclick = () => $("friends").hidden ? openFriends() : closeFriends();
$("friendsClose").onclick = closeFriends;
// Opening a shared link: keep what a friend shared under Vrienden → Gedeeld met jou.
(async () => {
  if (/^#chal=/.test(location.hash)){
    const c = readChalLink(location.hash); try { history.replaceState(null, "", location.pathname + location.search); } catch {}
    await null;   // the files after this one must have run before Delen can open
    if (!c || c === "old") return void toast("Deze challenge is niet meer open.");
    if ($("welcome").hidden){
      openChallenges();
      // after the browser has put back an earlier scroll position
      setTimeout(() => { const card = document.querySelector(`#frHype [data-chal="${c}"]`); if (card) card.scrollIntoView({ block: "center" }); }, 300);
    }
    return void toast("Een vriend daagt je uit. Doe je mee?");
  }
  const m = /^#share=([A-Za-z0-9_-]{2,60000})$/.exec(location.hash); if (!m) { friendsBadge(); return; }
  try { history.replaceState(null, "", location.pathname + location.search); } catch {}
  let data = null; try { data = cleanShare(await unpackShare(m[1])); } catch {}
  if (!data || (!data.s.length && !data.g.length)) return void toast("Deze gedeelde link kan niet gelezen worden.");
  prefs.fromFriends = [data].concat((prefs.fromFriends || []).filter(x => x.from !== data.from)).slice(0, 20); savePrefs();
  if ($("welcome").hidden) openFriends(); else friendsBadge();
  toast(`${data.from} deelt routines en doelen met je.`);
})();
openEventLink();
openOwnLink();

