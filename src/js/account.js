// ---------- Account for the stand-alone app: Supabase, log in by password, mail link, Google, Facebook or passkey; your data per user ----------
// The publishable key is meant to be public; row level security in the database lets each user reach only their own rows.
const SB_URL = "https://vcbyebuhmefyydevjsur.supabase.co", SB_KEY = "sb_publishable_cupM_aiMLcFREDDAlqQhCw_GUk45Cko", SB_LS = "fpt.sb";
let sbOn = {};   // which login methods are switched on in Supabase (/auth/v1/settings); a method only shows once it is
let sbSession = (() => { try { return JSON.parse(localStorage.getItem(SB_LS) || "null"); } catch { return null; } })(), sbMail = "", sbMailType = "email", sbNewPass = false;
// PKCE: every login that leaves the app (mail, Google) starts with a secret, the verifier, that stays on this device. Supabase only gets
// its hash; the link brings back a code that is worthless without the verifier, also for another app that catches app.fptfit://login.
// fpt.sbPkce keeps the last few, newest first: {v, at, type, mail}. The address also tells which mail link was asked for here.
const SB_PKCE = "fpt.sbPkce", SB_TYPES = /^(email|signup|magiclink|recovery|invite)$/;
const SB_OLD = "Die inloglink werkt niet meer. Vraag een nieuwe aan bij Instellingen → Account en gegevens.";
let sbPend = null;   // a login link opened here that was not asked for here: {token, type}, or {} when it only works elsewhere
const sbAsks = () => { try { return JSON.parse(localStorage.getItem(SB_PKCE) || "[]").filter(a => a && a.v && Date.now() - a.at < 864e5); } catch { return []; } };
const sbAsksSave = l => { try { l.length ? localStorage.setItem(SB_PKCE, JSON.stringify(l.slice(0, 4))) : localStorage.removeItem(SB_PKCE); } catch {} };
const sbB64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
async function sbChallenge(type, mail = ""){
  const v = sbB64(crypto.getRandomValues(new Uint8Array(48)));
  sbAsksSave([{ v, at: Date.now(), type, mail: mail.toLowerCase() }, ...sbAsks()]);
  // a web view without crypto.subtle: "plain", as Supabase's own library does; the challenge then only travels to Supabase itself
  try { return { code_challenge: sbB64(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v))), code_challenge_method: "s256" }; }
  catch { return { code_challenge: v, code_challenge_method: "plain" }; }
}
const sbSave = x => { sbSession = x; try { x ? localStorage.setItem(SB_LS, JSON.stringify(x)) : localStorage.removeItem(SB_LS); } catch {} };
// Android's own back-up (and moving to a new phone) copies the app's storage, login included. A refresh token works once,
// so two phones with one copied login would log each other out: a login that came with a back-up is dropped, the data stays.
// The file device.id is left out of that back-up (res/xml/data_extraction_rules.xml): on a restored phone it is missing
// while localStorage still remembers it.
const SB_DEV = "fpt.dev";
const sbDevice = NATIVE_OS !== "android" ? Promise.resolve() : (async () => {
  const at = { path: "device.id", directory: "DATA", encoding: "utf8" };
  let mine = "", file = "";
  try { mine = localStorage.getItem(SB_DEV) || ""; } catch {}
  try { file = String((await capCall("Filesystem", "readFile", at)).data || "").trim(); } catch {}
  if (file && file === mine) return;
  if (!file){
    file = [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, "0")).join("");
    try { await capCall("Filesystem", "writeFile", { ...at, data: file }); } catch { return; }
  }
  if (mine && sbSession){
    sbSave(null); recordsRef = prefsRef = layoutRef = logCol = null;
    setStore(false, "Deze telefoon kreeg je gegevens uit een back-up. Log opnieuw in om te synchroniseren."); renderAccount();
  }
  try { localStorage.setItem(SB_DEV, file); } catch {}
})().catch(() => {});
async function sbAuth(path, body, jwt, method = "POST"){
  const r = await fetch(SB_URL + "/auth/v1/" + path, { method, headers: { apikey: SB_KEY, "Content-Type": "application/json", ...(jwt ? { Authorization: "Bearer " + jwt } : {}) }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.msg || j.error_description || j.message || "auth"), { status: r.status, code: j.error_code || j.error });
  return j;
}
const sbKeep = j => sbSave({ access_token: j.access_token, refresh_token: j.refresh_token, expires_at: j.expires_at || Math.floor(Date.now() / 1000) + (j.expires_in || 3600), user: { id: j.user.id, email: j.user.email } });
// Logged in without leaving the app. After a password reset (type "recovery") the next step is choosing a new password.
function sbDone(j, type){
  sbKeep(j); sbMail = ""; sbPend = null; sbAsksSave([]); sbNewPass = type === "recovery";
  toast("Ingelogd. Je gegevens worden gesynchroniseerd."); renderAccount(); connectStore();
}
// The native app asks Supabase to send you back to the app itself (app.fptfit://login) instead of to the website.
const sbBack = path => NATIVE ? path + (path.includes("?") ? "&" : "?") + "redirect_to=" + encodeURIComponent(NATIVE_BACK) : path;
async function sbMailSend(email, path, body, type = "email"){
  try { await sbAuth(sbBack(path), { email, ...body, ...await sbChallenge(path === "resend" ? "signup" : type, email) }); sbMail = email; sbMailType = type; renderAccount(); toast("Mail verstuurd. Kijk in je mailbox."); }
  catch (err) { toast(err.status === 429 ? "Je vroeg te veel codes aan. Probeer het over een uur opnieuw." : "Versturen lukt niet. Controleer je e-mailadres en je verbinding."); }
}
// Passkeys: the browser's own WebAuthn JSON helpers do the conversion, so a browser without them simply gets no passkey button.
const sbPasskeys = () => !NATIVE && sbOn.passkey && window.PublicKeyCredential && PublicKeyCredential.parseRequestOptionsFromJSON && PublicKeyCredential.parseCreationOptionsFromJSON;
async function sbPasskeyIn(){
  try {
    const o = await sbAuth("passkeys/authentication/options", {});
    const c = await navigator.credentials.get({ publicKey: PublicKeyCredential.parseRequestOptionsFromJSON(o.options) });
    sbDone(await sbAuth("passkeys/authentication/verify", { challenge_id: o.challenge_id, credential: c.toJSON() }));
  } catch (err) { toast(err.name === "NotAllowedError" ? "Geen passkey gebruikt. Een passkey voeg je toe nadat je op een andere manier bent ingelogd." : "Inloggen met een passkey lukte niet."); }
}
async function sbPasskeyAdd(){
  try {
    const t = await sbToken();
    const o = await sbAuth("passkeys/registration/options", {}, t);
    const c = await navigator.credentials.create({ publicKey: PublicKeyCredential.parseCreationOptionsFromJSON(o.options) });
    await sbAuth("passkeys/registration/verify", { challenge_id: o.challenge_id, credential: c.toJSON() }, t);
    toast("Passkey toegevoegd. Hiermee log je voortaan in zonder wachtwoord.");
  } catch (err) { if (err.name !== "NotAllowedError") toast(err.name === "InvalidStateError" ? "Op dit toestel staat al een passkey." : "De passkey toevoegen lukte niet."); }
}
// You stay logged in until you log out yourself: no connection or a server error never ends a login, only Supabase saying it is gone.
const SB_GONE = /^(refresh_token_not_found|refresh_token_already_used|session_not_found|session_expired|user_not_found|user_banned|invalid_grant)$/;
const sbStored = () => { try { return JSON.parse(localStorage.getItem(SB_LS) || "null"); } catch { return null; } };
let sbRefreshing = null;
function sbRefresh(){
  // A refresh token works once, so one refresh at a time over all tabs; the next tab takes what the first one got.
  const stale = sbSession.refresh_token;
  const run = async () => {
    const x = sbStored();
    if (x && x.refresh_token !== stale){ sbSession = x; return; }
    const ask = () => sbAuth("token?grant_type=refresh_token", { refresh_token: stale });
    // Connection lost halfway: Supabase may have swapped the token already, and for a few seconds it answers the old one again.
    const j = await ask().catch(async e => { if (e.status) throw e; await new Promise(r => setTimeout(r, 1500)); return ask(); });
    if (sbSession) sbKeep(j);
  };
  return navigator.locks ? navigator.locks.request("fpt.sbRefresh", run) : run();
}
async function sbToken(){
  if (NATIVE) await sbDevice;
  if (!sbSession) return null;
  if (sbSession.expires_at - 60 > Date.now() / 1000) return sbSession.access_token;
  try { await (sbRefreshing = sbRefreshing || sbRefresh().finally(() => { sbRefreshing = null; })); return sbSession.access_token; }
  catch (e) {
    if (sbSession && SB_GONE.test(e.code)){
      const msg = "Je login is niet meer geldig. Log opnieuw in bij Instellingen → Account en gegevens.";
      sbSave(null); recordsRef = prefsRef = layoutRef = logCol = null;
      setStore(false, msg); toast(msg); renderAccount();
    }
    throw e;
  }
}
async function sbRest(method, query, body){
  const t = await sbToken(); if (!t) throw new Error("login");
  const headers = { apikey: SB_KEY, Authorization: "Bearer " + t, "Content-Type": "application/json" };
  if (method === "POST") headers.Prefer = "resolution=merge-duplicates,return=minimal";
  const r = await fetch(SB_URL + "/rest/v1/fpt_store" + query, { method, headers, body: body ? JSON.stringify(body) : undefined });
  if (!r.ok) throw new Error("rest " + r.status);
  return method === "GET" ? r.json() : null;
}
// All rows whose key starts with `pre`, page by page: Supabase hands out at most 1000 rows per question, without saying that it left some out.
// Every page starts after the last key (not at a row number), so a row that is added or deleted meanwhile never makes another one drop out.
const SB_PAGE = 500;
async function sbRows(select, pre){
  const all = [];
  for (let last = "";;){
    const rows = await sbRest("GET", `?select=${select}&key=like.${encodeURIComponent(pre)}*${last && "&key=gt." + encodeURIComponent(last)}&order=key.asc&limit=${SB_PAGE}`);
    all.push(...rows);
    if (rows.length < SB_PAGE) return all;
    last = rows[rows.length - 1].key;
  }
}
const sbAt = r => Date.parse(r && r.updated_at) || 0;   // when the row was last written, in ms
// The same small document API the app uses on claude.ai, on top of one table of (user, key, value).
// `at` (of a get, and what set answers) tells which version of the row it was.
function sbDoc(key){
  return {
    async get(){ const rows = await sbRest("GET", `?select=value,updated_at&key=eq.${encodeURIComponent(key)}`); return { exists: rows.length > 0, at: sbAt(rows[0]), data: () => rows[0] && rows[0].value }; },
    async set(value){ const now = new Date(); await sbRest("POST", "?on_conflict=user_id,key", { user_id: sbSession.user.id, key, value, updated_at: now.toISOString() }); return now.getTime(); },
    delete: () => sbRest("DELETE", `?key=eq.${encodeURIComponent(key)}`),
    collection: name => ({
      doc: id => sbDoc(`${key}/${name}/${id}`),
      // seen(id) = { at, value } this device already has: then only the list of versions is fetched, and the documents that changed.
      limit: () => ({ async get(seen){
        const pre = `${key}/${name}/`, id = r => r.key.slice(pre.length), doc = r => ({ id: id(r), at: sbAt(r), data: () => r.value });
        if (seen){
          const list = await sbRows("key,updated_at", pre), have = r => { const s = seen(id(r)); return s && s.at && s.at === sbAt(r) ? s : null; };
          const same = list.filter(have).map(r => ({ id: id(r), at: sbAt(r), data: () => clone(have(r).value) })), other = list.filter(r => !have(r));
          if (!other.length) return { docs: same };
          if (other.length <= 100){
            const rows = await sbRest("GET", `?select=key,value,updated_at&key=in.${encodeURIComponent("(" + other.map(r => JSON.stringify(r.key)).join(",") + ")")}`);
            return { docs: same.concat(rows.map(doc)) };
          }
        }
        return { docs: (await sbRows("key,value,updated_at", pre)).map(doc) };
      } })
    })
  };
}
async function cloudStore(){
  if (!sbSession || !(await sbToken())) return null;
  const uid = sbSession.user.id;
  return { uid, db: { doc: path => sbDoc(path.replace("data/users/" + uid + "/", "")) } };
}
// A new provider only needs a line here (with its Supabase name) and switching it on in the Supabase dashboard.
const SB_SOCIAL = [
  ["google", "Doorgaan met Google", `<path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.7z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8l4-3.1z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z"/>`],
  ["facebook", "Doorgaan met Facebook", `<circle cx="12" cy="12" r="12" fill="#1877F2"/><path fill="#fff" d="M16.7 15.5l.5-3.5h-3.3V9.8c0-1 .5-1.9 2-1.9h1.5v-3s-1.4-.2-2.7-.2c-2.7 0-4.5 1.6-4.5 4.6V12H7.1v3.5h3.1V24h3.7v-8.5h2.8z"/>`],
  ["apple", "Doorgaan met Apple", `<path fill="#000" d="M12.15 6.9c-.95 0-2.42-1.08-3.96-1.04-2.04.03-3.91 1.18-4.96 3.01-2.12 3.68-.55 9.1 1.52 12.09 1.01 1.45 2.2 3.09 3.79 3.04 1.52-.07 2.09-.99 3.94-.99 1.83 0 2.35.99 3.96.95 1.64-.03 2.68-1.48 3.68-2.95 1.16-1.69 1.64-3.33 1.66-3.42-.04-.01-3.18-1.22-3.22-4.86-.03-3.04 2.48-4.49 2.6-4.56-1.43-2.09-3.62-2.32-4.39-2.38-2-.16-3.68 1.09-4.62 1.09zm3.38-3.07c.84-1.01 1.4-2.43 1.25-3.83-1.21.05-2.66.8-3.53 1.82-.78.9-1.46 2.34-1.27 3.71 1.34.1 2.71-.69 3.55-1.7"/>`]
];
// Apple (guideline 4.8): an iPhone app with Google or Facebook login must also offer Sign in with Apple. Until Apple is switched
// on in Supabase, the iPhone app shows only email (and the mail link), which Apple accepts.
const sbSocial = () => SB_SOCIAL.filter(s => sbOn[s[0]] && (NATIVE_OS !== "ios" || sbOn.apple));
function renderAccount(){
  const box = $("acctBox"); if (!box) return;
  $("backupNote").hidden = !!sbSession;   // "only on this device" is no longer true once you are logged in
  box.hidden = false;
  $("acctDelRow").hidden = !sbSession; $("acctDel").disabled = false;
  if (sbPend){
    box.innerHTML = sbPend.token ? `<p class="acct-h">Hier inloggen?</p><p class="note">Je opende een inloglink uit een mail. Vroeg je die aan in de app of op een ander toestel? Typ daar dan de code uit de mail. Je kan ook hier inloggen.</p>
      <button class="save" type="button" id="acctHere">Hier inloggen</button><button class="ghost-sm acct-back" type="button" id="acctPendOff">Annuleren</button>`
      : `<p class="acct-h">Account</p><p class="note">Deze inloglink werkt alleen op het toestel en in de app of browser waar je hem aanvroeg. Vraag daar een nieuwe mail aan en typ de code uit die mail. Maakte je net een account? Dan is je e-mailadres bevestigd en log je in met je wachtwoord.</p>
      <button class="save" type="button" id="acctPendOff">Sluiten</button>`;
    $("acctPendOff").onclick = () => { sbPend = null; renderAccount(); };
    if (sbPend.token) $("acctHere").onclick = e => { e.currentTarget.disabled = true; sbVerifyLink(sbPend); };
  } else if (sbSession && sbNewPass){
    const me = sbSession.user.email || "";
    box.innerHTML = `<p class="acct-h">Account</p><p class="note">Kies een wachtwoord voor <b translate="no">${esc(me)}</b>. Daarmee log je voortaan ook in.</p>
      <form class="acct-form" id="acctPwForm"><input type="email" autocomplete="username" value="${esc(me)}" hidden><input type="password" id="acctNewPass" autocomplete="new-password" minlength="8" placeholder="Nieuw wachtwoord" aria-label="Nieuw wachtwoord" required><button class="save" type="submit">Opslaan</button></form>
      <button class="ghost-sm acct-back" type="button" id="acctPwBack">Annuleren</button>`;
    $("acctPwBack").onclick = () => { sbNewPass = false; renderAccount(); };
    $("acctPwForm").onsubmit = async e => {
      e.preventDefault();
      try { await sbAuth("user", { password: $("acctNewPass").value }, await sbToken(), "PUT"); sbNewPass = false; renderAccount(); toast("Wachtwoord opgeslagen."); }
      catch (err) { toast(err.code === "same_password" ? "Dat is al je wachtwoord." : err.code === "weak_password" ? "Kies een sterker wachtwoord van minstens 8 tekens." : "Opslaan lukte niet. Controleer je verbinding en probeer opnieuw."); }
    };
  } else if (sbSession){
    const hasMail = (sbSession.user.email || "").includes("@");
    box.innerHTML = `<p class="acct-h">Account</p><p class="note">Ingelogd als <b translate="no">${esc(sbSession.user.email || "")}</b>. Je trainingen worden gesynchroniseerd tussen al je toestellen.</p>
      <div class="entry-row"><button class="ghost wide" type="button" id="acctSync">Nu synchroniseren</button><button class="ghost wide" type="button" id="acctOut">Uitloggen</button></div>
      ${hasMail || sbPasskeys() ? `<div class="entry-row">${hasMail ? `<button class="ghost wide" type="button" id="acctPw">Wachtwoord instellen</button>` : ""}${sbPasskeys() ? `<button class="ghost wide" type="button" id="acctKey">Passkey toevoegen</button>` : ""}</div>` : ""}`;
    $("acctSync").onclick = () => connectStore();
    if ($("acctPw")) $("acctPw").onclick = () => { sbNewPass = true; renderAccount(); };
    if ($("acctKey")) $("acctKey").onclick = sbPasskeyAdd;
    $("acctOut").onclick = () => {
      sbSave(null); recordsRef = prefsRef = layoutRef = logCol = null;
      setStore(false, "Uitgelogd. Je gegevens blijven op dit toestel staan."); renderAccount();
    };
  } else if (sbMail){
    box.innerHTML = `<p class="acct-h">Account</p><p class="note">We stuurden een mail naar <b translate="no">${esc(sbMail)}</b>. Kijk ook in je spam. Typ hier de code uit de mail, of tik op dit toestel op de link in de mail.</p>
      <form class="acct-form" id="acctCodeForm"><input id="acctCode" inputmode="numeric" autocomplete="one-time-code" maxlength="10" placeholder="123456" aria-label="Code uit de mail" required><button class="save" type="submit">Inloggen</button></form>
      <button class="ghost wide" type="button" id="acctCheck">Ik heb op de link getikt</button>
      <p class="note"><b>Lukt dat niet?</b> Tik niet op de link, maar hou hem ingedrukt in de mail en kies <b>Link kopiëren</b>. Plak hem hieronder.</p>
      <form class="acct-form" id="acctLinkForm"><input id="acctLink" type="url" inputmode="url" autocomplete="off" placeholder="https://…" aria-label="Link uit de mail" required><button class="save" type="submit">Inloggen met link</button></form>
      <button class="ghost-sm acct-back" type="button" id="acctBack">Ander e-mailadres</button>`;
    $("acctBack").onclick = () => { sbMail = ""; renderAccount(); };
    $("acctLinkForm").onsubmit = async e => {
      e.preventDefault();
      let u = null; try { u = new URL($("acctLink").value.trim()); } catch {}
      const p = u && (/token_hash=/.test(u.hash) ? new URLSearchParams(u.hash.slice(1)) : u.searchParams);
      const token = p && (p.get("token") || p.get("token_hash")), type = (p && p.get("type")) || "magiclink";
      if (!token){ toast("Dat is geen inloglink uit de mail. Kopieer de link achter Sign in."); return; }
      try { sbDone(await sbAuth("verify", { type, token_hash: token }), type); }
      catch (err) { toast(err.status === 429 ? "Even wachten en dan opnieuw proberen." : "Die link werkt niet meer (al gebruikt of verlopen). Vraag een nieuwe aan."); }
    };
    $("acctCheck").onclick = () => { if (!sbAdopt()) toast("Nog niet ingelogd. Tik op de link in de mail en kom dan terug, of sluit de app en open hem opnieuw."); };
    $("acctCodeForm").onsubmit = async e => {
      e.preventDefault();
      const token = $("acctCode").value.replace(/\s/g, "");
      try { sbDone(await sbAuth("verify", { type: sbMailType, email: sbMail, token }), sbMailType); }
      catch (err) { toast(err.status === 429 ? "Even wachten en dan opnieuw proberen." : "Die code klopt niet of is verlopen. Vraag een nieuwe aan."); }
    };
  } else {
    const btn = (attr, svg, text) => `<button class="g-btn" type="button" ${attr}><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">${svg}</svg><span>${text}</span></button>`;
    const quick = sbSocial().map(s => btn(`data-sb="${s[0]}"`, s[2], s[1])).join("")
      + (sbPasskeys() ? btn(`id="acctKeyIn"`, `<path fill="#1f1f1f" d="M7 14a5 5 0 1 1 4.9-6H22v4h-2v3h-4v-3h-4.1A5 5 0 0 1 7 14zm0-3a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/>`, "Inloggen met een passkey") : "");
    box.innerHTML = `<p class="acct-h">Account</p><p class="note">Log in of maak een account om je trainingen op al je toestellen te bewaren.</p>${quick}${quick ? `<p class="note acct-or">Of met je e-mailadres:</p>` : ""}
      <form class="acct-form acct-stack" id="acctForm"><input type="email" id="acctMail" autocomplete="username" placeholder="jij@voorbeeld.be" aria-label="E-mailadres" required><input type="password" id="acctPass" autocomplete="current-password" placeholder="Wachtwoord" aria-label="Wachtwoord" required>
        <div class="entry-row"><button class="save" type="submit">Inloggen</button><button class="ghost wide" type="button" id="acctNew">Account maken</button></div></form>
      <button class="ghost-sm acct-back" type="button" id="acctForgot">Wachtwoord vergeten?</button>
      <p class="note acct-or">Liever geen wachtwoord? Je krijgt dan een mail met een inloglink.</p>
      <button class="ghost wide" type="button" id="acctLinkBtn">Stuur inloglink</button>`;
    box.querySelectorAll("[data-sb]").forEach(b => b.onclick = async () => {
      const c = await sbChallenge("oauth");
      const url = `${SB_URL}/auth/v1/authorize?provider=${b.dataset.sb}&redirect_to=${encodeURIComponent(NATIVE ? NATIVE_BACK : location.origin + location.pathname)}&${new URLSearchParams(c)}`;
      // Google refuses to log in inside an app's own web view: the native app opens the phone's browser on top instead
      if (NATIVE) capCall("Browser", "open", { url }).catch(() => toast("Inloggen lukt niet. Controleer je verbinding."));
      else location.href = url;
    });
    if ($("acctKeyIn")) $("acctKeyIn").onclick = sbPasskeyIn;
    const mail = () => $("acctMail").value.trim();
    $("acctForm").onsubmit = async e => {
      e.preventDefault();
      const email = mail();
      try { sbDone(await sbAuth("token?grant_type=password", { email, password: $("acctPass").value })); }
      catch (err) {
        if (err.code === "email_not_confirmed") return sbMailSend(email, "resend", { type: "signup" });
        toast(err.status === 429 ? "Even wachten en dan opnieuw proberen." : err.status === 400 ? "E-mailadres of wachtwoord klopt niet. Nog geen wachtwoord? Kies Wachtwoord vergeten." : "Inloggen lukt niet. Controleer je verbinding.");
      }
    };
    $("acctNew").onclick = async () => {
      if (!$("acctMail").reportValidity()) return;
      const email = mail(), password = $("acctPass").value;
      if (password.length < 8){ toast("Kies een wachtwoord van minstens 8 tekens."); return; }
      try {
        const j = await sbAuth(sbBack("signup"), { email, password, ...await sbChallenge("signup", email) });
        if (j.access_token) return sbDone(j);
        // An address that already has an account answers like a new one, but with no identities and no mail.
        if ((j.user || j).identities && !(j.user || j).identities.length){ toast("Dit e-mailadres heeft al een account. Log in, of kies Wachtwoord vergeten."); return; }
        sbMail = email; sbMailType = "email"; renderAccount(); toast("Mail verstuurd. Kijk in je mailbox.");
      } catch (err) { toast(err.code === "weak_password" ? "Kies een sterker wachtwoord van minstens 8 tekens." : err.status === 429 ? "Je vroeg te veel codes aan. Probeer het over een uur opnieuw." : "Versturen lukt niet. Controleer je e-mailadres en je verbinding."); }
    };
    $("acctForgot").onclick = () => { if ($("acctMail").reportValidity()) sbMailSend(mail(), "recover", {}, "recovery"); };
    $("acctLinkBtn").onclick = () => { if ($("acctMail").reportValidity()) sbMailSend(mail(), "otp", { create_user: true }); };
  }
}
// Probleem melden: your own mail app with the device, the app version and the errors this device noted (errNote).
// Nothing is sent by FPT itself; you see the whole mail first.
function errMail(){
  let errs = []; try { errs = JSON.parse(localStorage.getItem(ERR_LS) || "[]"); } catch {}
  let ver = ""; try { const s = document.querySelector('script[src*="app.js"]'); ver = s ? (s.getAttribute("src").split("v=")[1] || "") : ""; } catch {}
  const lines = [tr("Beschrijf hier wat er misging:"), "", "", "", "---",
    `FPT ${ver || "?"} · ${NATIVE ? NATIVE_OS + " app" : STANDALONE ? "web" : "embed"} · ${lang}`, navigator.userAgent,
    ...errs.slice(-10).reverse().map(e => `${new Date(e.t).toISOString().slice(0, 16)} ${e.n > 1 ? "×" + e.n + " " : ""}${e.m}`)];
  location.href = `mailto:${MAKER_MAIL}?subject=${encodeURIComponent("FPT feedback")}&body=${encodeURIComponent(lines.join("\n").slice(0, 1800))}`;
}
{ const em = $("errMail"); if (em) em.onclick = errMail; }
{ const del = $("acctDel"); if (del) del.onclick = () => deleteAccount(); }
// Your account and everything in it, for good (supabase/functions/account). What is on this device stays, unless you wipe it.
async function deleteAccount(){
  if (!sbSession || !confirm(tr("Je account en alle gegevens in je account definitief verwijderen? Dit kan niet ongedaan worden. Wat op dit toestel staat, blijft staan."))) return;
  const b = $("acctDel"); if (b) b.disabled = true;
  try { await sbFn("account", { action: "delete" }); }
  catch { if (b) b.disabled = false; toast("Verwijderen lukte niet. Controleer je verbinding en probeer opnieuw."); return; }
  sbSave(null); recordsRef = prefsRef = layoutRef = logCol = null;
  try { localStorage.removeItem(SYNC_LS); } catch {}
  delete links().strava; savePrefs();
  setStore(false, "Je account is verwijderd. Je gegevens staan nog op dit toestel."); renderAccount(); renderLinks();
  toast("Je account is verwijderd.");
}
// Everything FPT keeps in this browser: trainings, settings, your login. Your account (if any) is not touched.
function wipeDevice(){
  if (!confirm(tr(sbSession ? "Alle gegevens van FPT op dit toestel wissen en uitloggen? Je account en wat erin staat, blijven bestaan." : "Alle gegevens van FPT op dit toestel wissen? Dit kan niet ongedaan worden. Download eerst een back-up als je ze wilt bewaren."))) return;
  if (pushCan()) pushOff();
  const keys = []; for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if (k && /^(ppl|fpt)\./.test(k)) keys.push(k); }
  keys.forEach(k => localStorage.removeItem(k));
  try { const seen = sessionStorage.getItem("fpt.capUrl"); sessionStorage.clear(); if (seen) sessionStorage.setItem("fpt.capUrl", seen); } catch {}   // native app: not the login link it was started with again
  toast("Alles op dit toestel is gewist. De app laadt opnieuw.");
  setTimeout(() => location.reload(), 900);
}
// Back from a login: what the address holds. PKCE: ?code=… (Google, or the standard mail link), worth nothing without the verifier on
// this device. #token_hash=… is the link in FPT's own mails (supabase/mail). #access_token=… is a link from before PKCE.
// Strava also comes back with ?code=, but always with a state.
function sbReadLink(search, hash){
  const h = new URLSearchParams(hash.replace(/^#/, "")), all = new URLSearchParams(search), q = all.get("state") ? new URLSearchParams() : all;
  const token = h.get("token_hash") || "", type = h.get("type") || "";
  const x = { code: q.get("code") || "", token: /^[\w-]{16,200}$/.test(token) ? token : "", type: SB_TYPES.test(type) ? type : "email",
    at: h.get("access_token") || "", rt: h.get("refresh_token") || "", exp: +h.get("expires_at") || 0,
    error: !!(h.get("error") || h.get("error_description") || q.get("error") || q.get("error_description")) };
  return x.error || x.code || x.token || (x.at && x.rt) ? x : null;
}
function sbFromLink(x){
  if (!x) return;
  const later = m => setTimeout(() => toast(m), 600);
  if (x.error) return void later(SB_OLD);
  if (x.code) return sbExchange(x.code);
  if (x.token){
    if (sbAsks().some(a => a.mail)) return sbVerifyLink(x);
    // Not asked here: opening the link uses it up, and with it the code in the same mail. So ask first.
    sbPend = x; renderAccount(); setTimeout(sbShow, 0); return;
  }
  // A new login never comes back like this, so it can be somebody else's session: always ask.
  let claims = {};
  try { claims = JSON.parse(new TextDecoder().decode(unb64u(x.at.split(".")[1]))); } catch {}
  if (!claims.sub || !confirm(tr(`Inloggen als ${claims.email || "?"}? Doe dit alleen als je zelf om deze inloglink vroeg.`))) return;
  sbSave({ access_token: x.at, refresh_token: x.rt, expires_at: x.exp || claims.exp || Math.floor(Date.now() / 1000) + 3600, user: { id: claims.sub, email: claims.email || "" } });
  sbMail = ""; sbNewPass = x.type === "recovery";   // back from "Wachtwoord vergeten?": choose a new one first
  later("Ingelogd. Je gegevens worden gesynchroniseerd.");
}
function sbFromHash(){
  const x = sbReadLink(location.search, location.hash); if (!x) return;
  const q = new URLSearchParams(location.search);
  if (!q.get("state")) ["code", "error", "error_code", "error_description"].forEach(k => q.delete(k));
  try { history.replaceState(null, "", location.pathname + (String(q) ? "?" + q : "")); } catch {}
  return sbFromLink(x);
}
// A sync that is still running belongs to the login before this one: let it finish first.
async function sbLand(j, type){
  while (connecting) await new Promise(r => setTimeout(r, 100));
  sbDone(j, type);
  if (sbNewPass) sbShow();
}
// The code from the address plus the verifier of this device give the login. More than one login may be open (Google tapped, then a mail
// asked): Supabase refuses a wrong verifier without using up the code, so try them, newest first.
async function sbExchange(code){
  for (const a of sbAsks()){
    const ask = () => sbAuth("token?grant_type=pkce", { auth_code: code, code_verifier: a.v });
    let j;
    try { j = await ask().catch(async e => { if (e.status) throw e; await new Promise(r => setTimeout(r, 1500)); return ask(); }); }
    catch (e) {
      if (e.code === "bad_code_verifier") continue;
      // Supabase counts the 5 minutes of a new account's link from the request: too late to log in, but the address is confirmed.
      toast(!e.status ? "Inloggen lukt niet. Controleer je verbinding." : a.type === "signup" ? "Je e-mailadres is bevestigd. Log nu in met je wachtwoord." : SB_OLD);
      return;
    }
    return sbLand(j, a.type);
  }
  sbPend = {}; renderAccount(); setTimeout(sbShow, 0);   // asked in another browser, in the app or on another device
}
// The link in FPT's own mails works on every device. The address it logs in must be the one asked for here; if not, ask.
async function sbVerifyLink(x){
  let j;
  try { j = await sbAuth("verify", { type: x.type, token_hash: x.token }); if (!j.access_token) throw new Error("auth"); }
  catch (e) {
    const off = !e.status && e.message !== "auth";   // no connection: the link still works, so keep the button to try again
    toast(off ? "Inloggen lukt niet. Controleer je verbinding." : SB_OLD);
    sbPend = off ? x : null; renderAccount(); if (off) sbShow();
    return;
  }
  const mail = (j.user.email || "").toLowerCase();
  if (!sbAsks().some(a => a.mail === mail) && !confirm(tr(`Inloggen als ${mail || "?"}? Doe dit alleen als je zelf om deze inloglink vroeg.`))){
    sbAuth("logout?scope=local", {}, j.access_token).catch(() => {});
    sbPend = null; renderAccount(); return;
  }
  return sbLand(j, x.type);
}
// Instellingen → Account en gegevens, for a login that still needs you.
function sbShow(){
  if (!$("welcome").hidden) closeWelcome();
  if ($("settings").hidden) $("settingsBtn").click();
  $("sfData").open = true; $("acctBox").scrollIntoView({ block: "center" });
}
// Logged in from the link in another tab (e.g. Chrome next to the installed app): pick that session up here too.
function sbAdopt(){
  const x = sbStored();
  if (!x || (sbSession && sbSession.access_token === x.access_token)) return false;
  if (sbSession && sbSession.user.id === x.user.id){ sbSession = x; return false; }   // the same login, refreshed in another tab
  sbSession = x; sbMail = ""; sbPend = null; renderAccount(); connectStore();
  toast("Ingelogd. Je gegevens worden gesynchroniseerd.");
  return true;
}
if (STANDALONE){
  sbFromHash(); renderAccount();
  // Which login methods are on. Started without a connection: ask again once there is one, else no Google button.
  let sbAsking = false;
  const sbSettings = () => { if (sbAsking || Object.keys(sbOn).length) return; sbAsking = true;
    fetch(SB_URL + "/auth/v1/settings", { headers: { apikey: SB_KEY } }).then(r => r.json()).then(j => { sbOn = { ...j.external, passkey: j.passkeys_enabled }; if (!sbNewPass) renderAccount(); }).catch(() => {}).finally(() => { sbAsking = false; }); };
  sbSettings();
  window.addEventListener("online", sbSettings);
  capOn("App", "resume", sbSettings);
  window.addEventListener("storage", e => {
    if (e.key !== SB_LS) return;
    if (e.newValue) sbAdopt();
    else if (sbSession){ sbSession = null; recordsRef = prefsRef = layoutRef = logCol = null; renderAccount(); }   // logged out in another tab
  });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) sbAdopt(); });
}
