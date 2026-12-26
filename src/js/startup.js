// ---------- Native app: back in the app from a link ----------
// app.fptfit://login?code=… (Google or the standard mail link; PKCE, see account.js) and https://fptfit.app/#… (app links: login mail, share, move).
function nativeUrl(url){
  let u = null; try { u = new URL(url); } catch {}
  if (!u || (u.protocol !== NATIVE_ID + ":" && u.origin !== new URL(APP_HOME).origin)) return;
  // the link the app was started with is handed over once, not again after a reload (kept as a number: no tokens in storage)
  const mark = String([...url].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, url.length));
  try { if (sessionStorage.getItem("fpt.capUrl") === mark) return; sessionStorage.setItem("fpt.capUrl", mark); } catch {}
  capCall("Browser", "close").catch(() => {});   // the browser sheet of the Google login (iPhone)
  const link = sbReadLink(u.search, u.hash);
  if (link){
    const was = sbSession && sbSession.access_token;
    sbFromLink(link); renderAccount();   // a code or mail token finishes later, by itself
    if (sbSession && sbSession.access_token !== was) connectStore();
  } else if (/^#(share|event|move|chal|own)=/.test(u.hash)){ location.hash = u.hash; location.reload(); }
}
if (!NATIVE && STANDALONE && isIos()){ restHelp(); pushConfig().then(() => { if (pushCan() && restNoteOn()) return pushSetup(); }).catch(() => {}); }
if (NATIVE){
  document.documentElement.classList.add("native", "native-" + NATIVE_OS);
  $("restNoteHelp").textContent = "Tijdens je training blijft het scherm vanzelf aan en trilt je telefoon als de rusttijd om is. Met de melding weet je het ook als FPT op de achtergrond staat of je scherm uit is.";
  nativeNoteState().then(() => { renderSettings(); return watchDrain(); });
  $("watchHelp").textContent = NATIVE_OS === "ios"
    ? "+ Horloge: na je rust krijg je de melding met een knop om je volgende set af te vinken. Ze komt op je Apple Watch als je iPhone vergrendeld is; daarom blijft het scherm dan niet vanzelf aan. Je gewicht en reps zijn die van het voorstel; je reps kan je op je horloge aanpassen."
    : "+ Horloge: de melding telt je rust af, toont je volgende set en heeft een knop om die af te vinken. Ze verschijnt ook op je Wear OS-horloge, als je horloge de meldingen van je telefoon toont. Je gewicht en reps zijn die van het voorstel; je reps kan je op je horloge aanpassen.";
  capOn("App", "appUrlOpen", e => nativeUrl(e && e.url));
  capOn("App", "resume", () => { nativeNoteState(); watchDrain(); });
  // Android's back button: close what lies on top, then back to Vandaag, then FPT goes to the background (like other apps).
  // Without this listener the button did nothing at all.
  capOn("App", "backButton", () => {
    const open = id => $(id) && !$(id).hidden;
    if (open("kb")) return kbHide();
    if (open("film")) return filmEnd();
    if (open("welcome")) return closeWelcome();
    if (open("shareSheet")) return $("shareSheetClose").click();
    if (open("friends")) return closeFriends();
    if (open("settings")) return $("settingsClose").click();
    if ($("viewToday").getAttribute("aria-selected") !== "true") return $("viewToday").click();
    capCall("App", "minimizeApp").catch(() => capCall("App", "exitApp").catch(() => {}));
  });
  capCall("App", "getLaunchUrl").then(r => { if (r && r.url) nativeUrl(r.url); }).catch(() => {});
}
async function claudeStore(){
  const [db, user] = await Promise.all([claude.use("db"), claude.use("user")]);
  const uid = user && await user.id();
  if (!db || !uid) return { msg: "Je gegevens worden op dit toestel bewaard, in deze browser. Log in op claude.ai om ze op al je toestellen te hebben." };
  // Friends who open a shared view-only link cannot save to the account store: keep everything on their device.
  const canWrite = user && typeof user.can === "function" ? await user.can("data.write") : null;
  if (canWrite === false) return { msg: "Je gegevens worden op dit toestel bewaard, in deze browser. Niemand anders ziet ze." };
  return { db, uid };
}
// Merge this device with your account: records, prefs, your own exercise order and the session log.
// The first sync of a device (or of another account) unites both copies. After that it is a three-way merge with
// the copy last seen in the account, so what you deleted on one device stays deleted and nothing newer is lost.
// Prefs as they were merged before there was a common copy: the newest save wins, the lists are united.
function unitePrefs(rp){
  const ids = new Set((rp.custom || []).map(c => c.id));
  const localNewer = (prefs.savedAt || 0) > (rp.savedAt || 0);
  const [old, neu] = localNewer ? [rp, prefs] : [prefs, rp];
  return clone(Object.assign({}, old, neu, {
    progStart: Object.assign({}, old.progStart, neu.progStart),
    goals: neu.goals || old.goals || [],
    notes: Object.assign({}, old.notes, neu.notes),
    body: Object.assign({}, old.body, neu.body),
    waist: Object.assign({}, old.waist, neu.waist),
    well: Object.assign({}, old.well, neu.well),
    dev: Object.assign({}, old.dev, neu.dev),
    chal: Object.assign({}, old.chal, neu.chal),
    custom: (rp.custom || []).concat((prefs.custom || []).filter(c => !ids.has(c.id))),
    deloadStart: [prefs.deloadStart || "", rp.deloadStart || ""].sort().pop(),
    deloadSnooze: [prefs.deloadSnooze || "", rp.deloadSnooze || ""].sort().pop()
  }));
}
let connecting = false, connectedAt = 0;
async function connectStore(){
  if (connecting) return;
  connecting = true;
  try {
    const got = STANDALONE ? (await cloudStore()) || { msg: "Je gegevens staan op dit toestel." } : await claudeStore();
    if (got.msg){ prefsBooting = false; setStore(false, got.msg); pullLinks(); return; }
    const { db, uid } = got;
    setStore(false, "Synchroniseren…");
    await waitForSync();
    const known = synced && synced.uid === uid ? synced.docs : null, docs = {}, ats = {};
    // Write the merged copy where the account differs, and keep it as the common copy.
    const put = async (id, ref, merged, theirs, at) => {
      if (merged === undefined){ if (theirs !== undefined) await ref.delete(); return; }
      if (!deepEq(merged, theirs)) at = await ref.set(merged);
      docs[id] = clone(merged); if (at) ats[id] = at;
    };

    const ref = db.doc("data/users/" + uid + "/records");
    const snap = await ref.get(), theirR = snap.exists ? snap.data() : undefined;
    const mR = known ? merge3(known.records, { lifts: records }, theirR) : { lifts: merge((theirR && theirR.lifts) || {}, records) };
    records = (mR && mR.lifts) || {}; lsSet(LS_RECORDS, records); renderExercises();
    await put("records", ref, { lifts: records }, theirR);
    recordsRef = ref;

    // Notes, body weight, own schemes, goals, profile, linked apps …
    const pref = db.doc("data/users/" + uid + "/prefs");
    const psnap = await pref.get(), rp = psnap.exists ? psnap.data() : undefined;
    if (rp){
      adoptInto(prefs, known ? merge3(known.prefs, clone(prefs), rp) || {} : unitePrefs(rp));
      lsSet(LS_PREFS, prefs);
      // a new device takes over the language chosen in your account
      if (LOCALES[rp.lang] && rp.lang !== lang && localStorage.getItem("ppl.lang") === null) setLang(rp.lang);
    }
    prefsBooting = false;
    if (devRestore()){ focusOn = lsGet("ppl.focus", true); renderSettings(); renderExercises(); }
    setupModules(); applyTheme();
    await put("prefs", pref, clone(prefs), rp);
    prefsRef = pref;
    if (Object.keys(log).length || rp) { if (!$("welcome").hidden) closeWelcome(); }

    // Your own exercise order / added exercises per day.
    const lref = db.doc("data/users/" + uid + "/layout");
    const lsnap = await lref.get(), theirL = lsnap.exists ? lsnap.data() : undefined;
    const mL = known ? merge3(known.layout, { days: layouts }, theirL) : { days: Object.assign({}, layouts, theirL && theirL.days) };
    layouts = Object.assign({}, mL && mL.days); carryOverOldSchemes(layouts); lsSet(LS_LAYOUTS, layouts); renderExercises();
    await put("layout", lref, { days: layouts }, theirL);
    layoutRef = lref;

    // Session log: one document per date.
    const lcol = db.doc("data/users/" + uid + "/log").collection("sessions");
    const remoteLog = {}, remoteAt = {}, knownLog = {};
    const seen = known && synced.at ? d => ({ at: synced.at["log/" + d], value: known["log/" + d] }) : undefined;
    (await lcol.limit(1000).get(seen)).docs.forEach(d => { remoteLog[d.id] = d.data(); remoteAt[d.id] = d.at; });
    if (known) Object.keys(known).filter(k => k.startsWith("log/")).forEach(k => { knownLog[k.slice(4)] = known[k]; });
    log = Object.assign({}, known ? merge3(knownLog, log, remoteLog) : mergeLog(remoteLog, log)); lsSet(LS_LOG, log);
    await Promise.all([...new Set(Object.keys(log).concat(Object.keys(remoteLog)))].map(d => put("log/" + d, lcol.doc(d), log[d], remoteLog[d], remoteAt[d])));
    logCol = lcol;
    synced = { uid, docs, at: ats }; saveSynced(); connectedAt = Date.now();

    if (Object.keys(log).length && !$("welcome").hidden) closeWelcome();
    render(); if (page === "stats") renderStats();
    setStore(true, "Opgeslagen in je account. Je gegevens staan op al je toestellen.");
    if (STANDALONE){ renderAccount(); pullLinks(); }
  } catch (e) {
    prefsBooting = false;
    setStore(false, STANDALONE ? (sbSession ? "Synchroniseren lukt nu niet (geen verbinding?). Je gegevens staan veilig op dit toestel." : "Je gegevens staan op dit toestel. Maak af en toe een back-up via Instellingen.") : "Alleen op dit toestel opgeslagen.");
  } finally { connecting = false; }
}
// Back to the app after a while: first fetch what other devices changed.
document.addEventListener("visibilitychange", () => { if (!document.hidden && logCol && Date.now() - connectedAt > 60000) connectStore(); });
connectStore();
