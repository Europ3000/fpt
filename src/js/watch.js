// ---------- Sets and rest on your watch (and on the lock screen) ----------
// One notification that follows your training: the rest counting down, then the set that comes next, with buttons to
// tick it off. Phones pass notifications with their buttons on to a Wear OS or Apple Watch, so no watch app is needed.
// Android app: the FptRest plugin (native/android, RestNote.java) gets the list of sets still to come and handles the
// buttons itself, also while the app is frozen; what you tapped waits there until watchDrain collects it.
// iPhone app: a local notification with actions at the end of the rest. Website: the service worker passes the taps on.
const WATCH_INFO_ID = 4712, WATCH_TYPE = "fpt-set";
const watchOn = () => lsGet("ppl.restWatch", false) && restNoteOn();
const watchNative = () => NATIVE_OS === "android";
var watchKey = "", watchTimer = 0, watchSig = lsGet("ppl.restWatch", false) ? "?" : "", watchReady = !NATIVE || !watchNative();   // var: used while the page is still loading; "?" = unknown what the notification shows

// The sets still to come in this training, in the order the app walks through them (supersets included).
function watchSteps(){
  const items = dayItems(), pw = programWeek(scheme()), date = today();
  const st = items.map((item, i) => {
    if (item[5] === "cardio" && cardioType(item[0])) return null;
    const name = item[0], mode = item[5] || "", k = keyOf(name), count = workSets(sessionSets(k)).length, planned = plannedOf(item[1]);
    return { name, mode, k, i, count, planned, total: todayAll(k).length, rest: restSeconds(item[3]), h: null,
      fin: isSkipped(k) || count >= planned || (count > 0 && isMarked("done", k)) };
  });
  const from = at => { for (let j = 0; j < st.length; j++){ const x = (at + j) % st.length; if (st[x] && !st[x].fin) return x; } return -1; };
  const here = [watchKey, focusOn ? focusKey : ""].map(k => k ? st.findIndex(x => x && x.k === k) : -1).find(x => x >= 0);
  const out = [];
  let i = st.length ? from(here === undefined ? 0 : here) : -1;
  while (i >= 0 && out.length < 60){
    const a = st[i], down = items[i][6] ? st[i + 1] : null, up = i > 0 && items[i - 1][6] ? st[i - 1] : null;
    const h = a.h = a.h || setHints(items[i], i, pw);
    a.count++; a.total++;
    a.fin = a.count >= a.planned;
    let rest = a.rest, next = i;
    if (down && !down.fin){ rest = 0; next = i + 1; }
    else if (up && !up.fin) next = i - 1;
    else if (a.fin){ rest = 0; next = from(i + 1); }
    const amount = a.mode === "time" ? h.r + " sec" : a.mode ? h.r + " reps" : h.w + " " + U() + (h.r ? " × " + h.r : "");
    const can = a.mode ? !!h.r : h.w !== "";
    out.push({ id: [a.k, date, a.total].join("|"), k: a.k, name: a.name, mode: a.mode, total: a.total, w: h.w, r: h.r, rest, can,
      line: tr(`Set ${a.count} van ${a.planned}`) + " · " + (can ? amount : tr("vul in op je telefoon")), other: tr(a.mode === "time" ? "Ander aantal seconden" : "Andere reps") });
    i = next;
  }
  return out;
}
const fill = (text, x) => tr(text).split("{0}").join(x);   // not through tr as a whole: the parts are translated already
const watchLive = () => watchOn() && (inWorkout() || sessionOn);
const watchEnd = () => $("restBar").hidden ? 0 : restEnd;
const watchClock = t => new Date(t).toLocaleTimeString(LOC(), { hour: "2-digit", minute: "2-digit", second: "2-digit" });

// Called after every change; one message for a burst of them.
function watchQueue(){ clearTimeout(watchTimer); watchTimer = setTimeout(watchPush, 60); }
function watchPush(tapped){
  if (!watchReady || (!watchSig && !watchLive())) return;
  const live = watchLive(), steps = live ? watchSteps() : [], end = live ? watchEnd() : 0, over = end > 0 && end <= Date.now();
  const sig = live ? JSON.stringify([steps, end, over, lang]) : "";
  if (sig === watchSig && tapped !== true) return;
  watchSig = sig;
  if (watchNative()) watchAndroid(live, steps, end);
  else if (NATIVE) watchIos(steps[0], end, tapped === true);
  else watchWeb(live, steps[0], end, over);
}
function watchAndroid(live, steps, end){
  if (!live) return void capCall("FptRest", "clear").catch(() => {});
  capCall("FptRest", "show", { end, name: restName, steps, texts: {
    until: tr("Rust tot {0}"), over: tr("Rust voorbij"), next: tr("Hierna: {0}"), done: tr("Set gedaan"), plus: "+30 s", skip: tr("Rust stoppen"),
    finished: tr("Alle sets gedaan"), finishedText: tr("Open FPT en tik op Einde training."), channel: tr("Rust en sets tijdens je training"), channelOver: tr("Melding na je rust") } })
    .then(r => { if (r && r.pending) watchDrain(); }).catch(() => { watchSig = ""; });
}
// iPhone: the notification goes to the Apple Watch while the iPhone is locked. `tapped`: you ticked a set off from a
// notification, so also tell right away until when you rest, or what comes next when there is no rest.
let watchTypesFor = "";
async function watchIos(step, end, tapped){
  try {
    if (watchTypesFor !== lang){
      const btn = [{ id: "done", title: tr("Set gedaan") }, { id: "plus", title: "+30 s" }];
      await capCall("LocalNotifications", "registerActionTypes", { types: [["", "Andere reps"], ["-time", "Ander aantal seconden"]].map(([x, t]) => ({ id: WATCH_TYPE + x,
        actions: [btn[0], { id: "reps", title: tr(t), input: true, inputButtonTitle: tr("Opslaan"), inputPlaceholder: "8" }, btn[1]] })) });
      watchTypesFor = lang;
    }
    const wait = end - Date.now(), list = [];
    const next = step ? { id: REST_NOTE_ID, body: step.name + " · " + step.line, extra: { step }, ...(step.can ? { actionTypeId: WATCH_TYPE + (step.mode === "time" ? "-time" : "") } : {}) } : null;
    if (next && wait > 1500) list.push({ ...next, title: tr("Rust voorbij"), schedule: { at: new Date(end) }, sound: "default" });
    else if (next && tapped) list.push({ ...next, title: tr("Volgende set"), schedule: { at: new Date(Date.now() + 1000) } });
    if (tapped && (wait > 1500 || !step)) list.push({ id: WATCH_INFO_ID, title: step ? fill("Rust tot {0}", watchClock(end)) : tr("Alle sets gedaan"),
      body: step ? fill("Hierna: {0}", next.body) : tr("Open FPT en tik op Einde training."), schedule: { at: new Date(Date.now() + 1000) } });
    restPlanned = list.some(n => n.id === REST_NOTE_ID);
    if (!restPlanned) await capCall("LocalNotifications", "cancel", { notifications: [{ id: REST_NOTE_ID }] });
    if (list.length) await capCall("LocalNotifications", "schedule", { notifications: list });
  } catch { watchSig = ""; }
}
let watchAlerted = 0;   // the end of the rest it already vibrated for
async function watchWeb(live, step, end, over){
  try {
    const reg = await navigator.serviceWorker.ready, run = end > 0 && !over;
    if (!live) return void (await reg.getNotifications({ tag: "fpt-rest" })).forEach(n => n.close());
    const alert = over && step && watchAlerted !== end;
    if (alert) watchAlerted = end;
    const what = step ? step.name + " · " + step.line : tr("Open FPT en tik op Einde training.");
    await reg.showNotification(!step ? tr("Alle sets gedaan") : run ? fill("Rust tot {0}", watchClock(end)) : tr(over ? "Rust voorbij" : "Volgende set"), {
      body: run && step ? fill("Hierna: {0}", what) : what, tag: "fpt-rest", icon: "icon-192.png", badge: "icon-192.png", data: { step },
      ...(alert ? { renotify: true, vibrate: [200, 100, 200] } : { silent: true }),
      actions: !step ? [] : [step.can && { action: "done", title: tr("Set gedaan") }, run && { action: "plus", title: "+30 s" }].filter(Boolean) });
  } catch { watchSig = ""; }
}

// A set ticked off on the watch: saved with the weight and reps the notification showed (or the reps you entered there), at
// the time you tapped. A tap that comes in twice, or for a set you already saved on the phone, changes nothing.
function watchDone(step, at, reps){
  if (!step || !step.k || !step.name) return false;
  const day = log[dayOf(new Date(at))], have = ((day && day.ex[step.k]) || { sets: [] }).sets.length;
  if (have !== step.total - 1) return false;
  if (!saveWeight(step.name, step.mode ? "0" : step.w, String(reps > 0 ? reps : step.r), step.mode, new Date(at).toISOString())) return false;
  const next = watchSteps()[0];
  if (isFinishedNow(step.k)){ expanded.delete(step.k); renderExercises(); }
  if (next && next.k !== step.k) scrollToKey(next.k);
  return true;
}
const isFinishedNow = k => { const it = dayItems().find(x => keyOf(x[0]) === k); return !!it && workSets(sessionSets(k)).length >= plannedOf(it[1]); };
function restUntil(end, name){ if (end - Date.now() > 500) startRest(0, name, end); else stopRest(); }
// iPhone and website: one tap at a time.
function watchTap(action, step, at, reps){
  if (!watchOn()) return;
  if (action === "plus") $("restPlus").onclick();
  else if (watchDone(step, at, reps)) restUntil(step.rest ? at + step.rest * 1000 : 0, step.name);
  watchPush(true);
}
// Android: everything tapped since the last time, and the rest as the notification counts it.
let watchBusy = false;
async function watchDrain(){
  if (!NATIVE || !watchNative() || watchBusy) return;
  watchBusy = true;
  try {
    const r = await capCall("FptRest", "drain"), ev = (r && r.events) || [];
    ev.forEach(e => { try { if (e.type === "done") watchDone(e.step, e.at, e.reps); } catch (x) { errNote("watch: " + (x && x.message)); } });
    const end = (r && r.end) || 0;
    if (end <= Date.now()){ if (ev.length) stopRest(); }
    else if (end !== watchEnd() && (ev.length || ($("restBar").hidden && watchLive()))) restUntil(end, r.name || "");
    if (ev.length || !watchReady) watchSig = "?";
  } catch {} finally { watchBusy = false; watchReady = true; }
  watchQueue();
}
if (NATIVE) capOn("LocalNotifications", "localNotificationActionPerformed", e => {
  const x = e && e.notification && e.notification.extra;
  if (x && x.step && ["done", "reps", "plus"].includes(e.actionId)) watchTap(e.actionId, x.step, Date.now(), parseInt(e.inputValue, 10));
});
if (NATIVE && watchNative()) capOn("FptRest", "action", watchDrain);
if (!NATIVE && "serviceWorker" in navigator && navigator.serviceWorker.addEventListener) navigator.serviceWorker.addEventListener("message", e => {
  const m = e.data && e.data.fptWatch; if (m) watchTap(m.action, m.step, m.at);
});
