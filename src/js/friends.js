// ---------- Friends: share schemes and goals by link; per friend an eye decides what they see ----------
// Nothing goes to a server: the shared data travels inside the link (after the #), in WhatsApp or a text message.
const SHARE_BASE = APP_HOME;
const EYE_ON = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>`;
const EYE_OFF = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.6 9.6 0 0 0 4.4-1.1M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>`;
const goalKey = g => [g.name, g.type, g.date || ""].join("|");
const goalLabel = name => name === "__body" ? "Lichaamsgewicht" : name === "__freq" ? "Trainingen per week" : RACES[name] ? RACES[name].label : name;
function shareables(){
  const cur = scheme(), list = [{ k: "s:" + cur.id, kind: "s", label: cur.name, s: cur }];
  (prefs.custom || []).forEach(c => { if (c.id !== cur.id) list.push({ k: "s:" + c.id, kind: "s", label: c.name, s: c }); });
  (prefs.goals || []).forEach(g => list.push({ k: "g:" + goalKey(g), kind: "g", label: goalLabel(g.name), g }));
  return list;
}
// Schemes are shared unless you close the eye; goals stay private until you open it.
const isShown = (f, it) => f.show && it.k in f.show ? !!f.show[it.k] : it.kind === "s";
function sharePayload(f){
  const items = shareables().filter(it => isShown(f, it));
  return { v: 1, from: (prefs.myName || "").slice(0, 40), d: today(),
    s: items.filter(it => it.kind === "s").map(({ s: sc }) => ({ id: sc.id, n: sc.name, note: (sc.note || "").slice(0, 200),
      days: sc.days.map((d, i) => ({ n: d.name, f: (d.focus || "").slice(0, 140), ex: exercisesFor(sc, i).map(e => e.slice(0, 6)) })).filter(d => d.ex.length) })).filter(x => x.days.length),
    g: items.filter(it => it.kind === "g").map(({ g }) => { const ev = goalEval(g); return { n: g.name, t: ev.type, c: ev.curText, tg: ev.targetText, p: ev.pct, d: g.date || "" }; }) };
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
  renderHype();
  // your last workout, ready for Instagram, Strava or WhatsApp (top of Delen)
  const lastDone = Object.keys(log).sort().reverse().find(d => Object.keys(log[d].ex || {}).length || (log[d].cardio || []).length);
  $("frShare").innerHTML = lastDone ? `<section class="share-today"><p class="label">Deel je training</p><p class="note">${esc(longDate(lastDone))} · ${esc(daySummary(lastDone).title)}</p>
    <div class="share-row"><button class="share-btn sb-ig" type="button" data-tsh="ig"><span aria-hidden="true">◎</span> Instagram</button><button class="share-btn sb-strava" type="button" data-tsh="strava"><span aria-hidden="true">▲</span> Strava</button><button class="share-btn sb-wa" type="button" data-tsh="wa"><span aria-hidden="true">✆</span> WhatsApp</button></div></section>` : "";
  $("frShare").querySelectorAll("[data-tsh]").forEach(b => b.onclick = () => { openShareSheet(lastDone); const go = $("shareSheet").querySelector(`[data-sh="${b.dataset.tsh}"]`); if (go) go.click(); });
  // one choice for everyone; you pick the friend in WhatsApp itself
  const items = shareables(), f = { show: prefs.shareShow };
  $("frList").innerHTML = `<div class="fr-card">
      <p class="label">Zichtbaar voor je vrienden</p>
      ${items.length ? `<ul class="fr-items">${items.map(it => { const on = isShown(f, it); return `<li class="${on ? "" : "off"}"><button type="button" class="eye" data-k="${esc(it.k)}" aria-pressed="${on}" aria-label="${on ? "Zichtbaar: tik om te verbergen" : "Verborgen: tik om te tonen"}">${on ? EYE_ON : EYE_OFF}</button><small class="fr-kind">${it.kind === "s" ? "Schema" : "Doel"}</small><span>${esc(it.label)}</span></li>`; }).join("")}</ul>`
        : `<p class="note">Nog niets om te delen: kies een schema of maak een doel.</p>`}
      <div class="share-row fr-share"><button class="share-btn sb-wa" type="button" data-frs="wa"><span aria-hidden="true">✆</span> WhatsApp</button><button class="share-btn" type="button" data-frs="copy"><span aria-hidden="true">⧉</span> Kopieer link</button></div>
    </div>`;
  $("frList").querySelectorAll(".eye").forEach(b => b.onclick = () => { prefs.shareShow = Object.assign({}, prefs.shareShow, { [b.dataset.k]: b.getAttribute("aria-pressed") !== "true" }); savePrefs(); renderFriends(); });
  $("frList").querySelectorAll("[data-frs]").forEach(b => b.onclick = () => shareWithFriends(f, b.dataset.frs));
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
  toast(`${x.n} staat nu bij je schema's.`);
}
async function shareWithFriends(f, how){
  const data = sharePayload(f);
  if (!data.s.length && !data.g.length) return void toast("Zet minstens één oogje open om iets te delen.");
  const link = SHARE_BASE + "#share=" + await packShare(data);
  const text = tr("Bekijk mijn schema's en doelen in Fitness Progress Tracker:") + "\n" + link;
  if (how === "copy"){ try { await navigator.clipboard.writeText(link); toast("Link gekopieerd."); } catch { prompt("Kopieer de link", link); } return; }
  // no number: WhatsApp opens its own contact list
  window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank", "noopener");
}
// The folding blocks in Delen: what you opened or closed stays (prefs.folds). An invitation opens its block.
const FOLDS = { linksSec: false, hypeFold: true, evFold: false };
function setFolds(){
  Object.entries(FOLDS).forEach(([id, open]) => {
    const d = $(id), head = d.querySelector("summary"), set = (prefs.folds || {})[id];
    d.open = set != null ? set : open;
    if (head) head.onclick = () => { prefs.folds = Object.assign({}, prefs.folds, { [id]: !d.open }); savePrefs(); };
  });
  if (evWaiting()) $("evFold").open = true;
  if (ownWaiting()) $("hypeFold").open = true;
}
function openFriends(){
  $("settings").hidden = true; $("settingsBtn").setAttribute("aria-expanded", false);
  $("friends").hidden = false; $("friendsBtn").setAttribute("aria-expanded", true);
  setFolds(); renderFriends(); renderLinks(); refreshLinks(); window.scrollTo(0, 0);
}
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
      openFriends(); $("hypeFold").open = true;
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
  toast(`${data.from} deelt schema's en doelen met je.`);
})();
openEventLink();
openOwnLink();

