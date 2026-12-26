// ---------- Next exercise, rest timer, rest notification, screen on ----------
// Scroll to the next exercise that still needs doing.
function goToNext(afterKey){
  const cards = [...document.querySelectorAll("#exercises .ex")];
  const at = cards.findIndex(c => c.dataset.k === afterKey);
  const next = cards.slice(at + 1).concat(cards.slice(0, at)).find(c => !c.classList.contains("finished"));
  if (next) scrollToKey(next.dataset.k);
}

function restSeconds(rest){
  const n = parseFloat(String(rest).replace(",", "."));
  if (!n) return 90;
  return /min/i.test(rest) ? Math.round(n * 60) : Math.round(n);
}

let restEnd = 0, restTimer = null, audioCtx = null, restName = "";
let restEach = lsGet("ppl.restEach", false);
document.body.classList.toggle("rest-each", restEach);
// With the clock on, the exercise you are on gets a stopwatch that starts again at every new exercise;
// the rest between sets counts down in the same chip.
let watchName = "", watchAt = 0, sessionOn = false;   // sessionOn: you tapped "Training"
const mmss = s => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
function updateRestChips(){
  const act = document.querySelector("#exercises .ex:not(.finished) .rest-chip"), live = inWorkout() || sessionOn;
  if (!live || (act ? act.dataset.name : "") !== watchName){ watchName = live && act ? act.dataset.name : ""; watchAt = Date.now(); }
  document.querySelectorAll(".rest-chip").forEach(c => {
    const on = restName === c.dataset.name && !$("restBar").hidden, over = on && $("restBar").classList.contains("over");
    const watching = !on && live && c === act;
    c.textContent = on ? "⏱ " + mmss(Math.max(0, Math.ceil((restEnd - Date.now()) / 1000)))
      : watching ? "⏱ " + mmss(Math.floor((Date.now() - watchAt) / 1000))
      : "⏱ " + mmss(+c.dataset.sec);
    c.classList.toggle("run", on && !over); c.classList.toggle("over", over); c.classList.toggle("watch", watching);
  });
}
setInterval(() => { if (restEach && !document.hidden) updateRestChips(); }, 1000);
function startRest(sec, name, end){   // end: a rest that was already running (watch)
  restName = name;
  restEnd = end || Date.now() + sec * 1000;
  $("restLabel").textContent = "Rust · " + name;
  $("restBar").classList.remove("over");
  $("restBar").hidden = false; document.body.classList.add("resting");
  clearInterval(restTimer); restTimer = setInterval(tickRest, 250); tickRest();
  restPlan();
}
function tickRest(){
  const left = Math.ceil((restEnd - Date.now()) / 1000);
  if (left > 0){
    $("restTime").textContent = Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0"); updateRestChips();
    if (left <= (NATIVE ? 1 : 3) && !document.hidden) restUnplan();   // you are looking at it: the beep is enough (the server needs a moment to hear it)
    return;
  }
  clearInterval(restTimer); restTimer = null;
  $("restTime").textContent = "0:00";
  $("restLabel").textContent = "Tijd voor je volgende set";
  $("restBar").classList.add("over");
  updateRestChips();
  // An iPhone stops the page as soon as you leave FPT; it only gets here when you come back, minutes too late. Then there is nothing left to warn about.
  if (Date.now() - restEnd < 5000){
    beep();
    try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch {}
    restNotify();
  }
  watchPush();
}
// A notification when the rest is over while FPT is in the background (another app in front). The page has to stay
// alive for it; an iPhone freezes it, so there the message comes from a server (rest-push.js).
const canNotify = () => "Notification" in window && "serviceWorker" in navigator;
const restNoteOn = () => lsGet("ppl.restNote", false) && (NATIVE ? restNoteOk : canNotify() && Notification.permission === "granted");
// The native app hands the notification to the phone at the start of the rest, set for the second it ends: it then
// comes with the screen off or the app frozen too. Android only keeps to the second with "Wekkers en herinneringen"
// allowed (restExact); without it the phone may deliver it a little later.
const REST_NOTE_ID = 4711;
let restNoteOk = false, restExact = false, restPlanned = false;
const REST_CHANNEL = "rest";
async function nativeNoteState(){
  if (!NATIVE) return;
  try { restNoteOk = (await capCall("LocalNotifications", "checkPermissions")).display === "granted"; } catch { restNoteOk = false; }
  try { restExact = NATIVE_OS !== "android" || (await capCall("LocalNotifications", "checkExactNotificationSetting")).exact_alarm === "granted"; } catch { restExact = false; }
  // Android: an own channel that vibrates and pops up on top (the plugin's "Default" channel does neither). Calling it
  // again only updates the name (in the app's language); what the user changed in the channel settings stays.
  if (NATIVE_OS === "android") capCall("LocalNotifications", "createChannel", { id: REST_CHANNEL, name: tr("Melding na je rust"), importance: 4, visibility: 1, vibration: true }).catch(() => {});
}
function restPlan(){
  if (watchOn()) return watchPush();
  if (!NATIVE) return void pushPlan(restEnd);
  if (!restNoteOn() || restEnd - Date.now() < 1500) return;
  restPlanned = true;
  // the same id again (a new rest, +30 s) replaces the one that was waiting
  capCall("LocalNotifications", "schedule", { notifications: [{ id: REST_NOTE_ID, title: tr("Rust voorbij"), body: tr("Tijd voor je volgende set") + (restName ? " · " + restName : ""),
    schedule: { at: new Date(restEnd), allowWhileIdle: true }, isExactNotification: restExact,
    ...(NATIVE_OS === "android" ? { channelId: REST_CHANNEL } : {}) }] }).catch(() => {});
}
function restUnplan(){
  if (!NATIVE) return void pushPlan(0);
  if (!restPlanned) return;
  restPlanned = false; watchSig = watchSig && "?";
  capCall("LocalNotifications", "cancel", { notifications: [{ id: REST_NOTE_ID }] }).catch(() => {});
}
function restNotify(){
  if (NATIVE || !document.hidden || !restNoteOn() || watchOn() || (pushCan() && pushHas === restEnd)) return;
  const body = tr("Tijd voor je volgende set") + (restName ? " · " + restName : "");
  navigator.serviceWorker.ready.then(r => r.showNotification(tr("Rust voorbij"), { body, tag: "fpt-rest", renotify: true, icon: "icon-192.png", badge: "icon-192.png", vibrate: [200, 100, 200] })).catch(() => {});
}
function clearRestNote(){
  if (watchOn() && NATIVE_OS !== "ios") return;   // the notification follows the training (watchPush)
  if (NATIVE){ if (restNoteOk) capCall("LocalNotifications", "removeAllDeliveredNotifications").catch(() => {}); return; }
  if (!canNotify() || !navigator.serviceWorker.controller) return;
  navigator.serviceWorker.ready.then(r => r.getNotifications({ tag: "fpt-rest" })).then(l => l.forEach(n => n.close())).catch(() => {});
}
async function setRestNote(on, watch){
  const save = () => {
    restUnplan();
    devSet("ppl.restNote", !!on); devSet("ppl.restWatch", !!(on && watch));
    renderSettings(); renderExercises(); watchPush();
    if (!watchOn()) restPlan();
  };
  if (NATIVE){
    if (on){
      let ok = ""; try { ok = (await capCall("LocalNotifications", "requestPermissions")).display; } catch {}
      await nativeNoteState();
      if (ok !== "granted") return void toast("Meldingen staan uit voor FPT. Zet ze aan in de instellingen van je telefoon.");
      if (!restExact) toast("Sta Wekkers en herinneringen toe voor FPT, dan komt de melding precies op tijd.", () => capCall("LocalNotifications", "changeExactNotificationSetting").then(nativeNoteState, () => {}), "Toestaan");
    }
    return save();
  }
  if (on){
    if (!canNotify()) return void toast("Op dit toestel kan FPT geen meldingen sturen. Op iPhone en iPad: zet FPT eerst op je beginscherm.");
    let ok = Notification.permission;
    if (ok === "default") try { ok = await Notification.requestPermission(); } catch {}
    if (ok !== "granted") return void toast("Meldingen staan uit voor FPT. Zet ze aan in de instellingen van je browser of telefoon.");
    if (pushCan()) try { await pushSetup(); } catch { toast("De melding klaarzetten lukt nu niet. Kijk of je internet hebt en probeer het opnieuw."); }
    if (watch && !(Notification.maxActions > 0)) return void toast("Deze browser toont geen knoppen in een melding. Gebruik Chrome op Android.");
  }
  save();
  if (!on && pushCan()) pushOff();
}
function stopRest(){
  restUnplan(); clearRestNote();
  clearInterval(restTimer); restTimer = null;
  $("restBar").hidden = true; document.body.classList.remove("resting"); restName = "";
  updateRestChips(); watchQueue();
}
function warmUpSound(){
  try { audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); audioCtx.resume(); } catch {}
}
// An iPhone cuts the sound off ("interrupted") as soon as you open another app or get a call: switch it on again first. A sound that is off
// keeps what you give it and plays it much later, so nothing is handed over until it runs, and only while the rest has just ended.
function beep(){
  if (!audioCtx) return;
  if (audioCtx.state === "running") return void beepNow();
  const at = Date.now();
  try { audioCtx.resume().then(() => { if (audioCtx.state === "running" && Date.now() - at < 1500) beepNow(); }, () => {}); } catch {}
}
function beepNow(){
  try {
    [0, 0.25].forEach(t => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.frequency.value = 880; o.connect(g); g.connect(audioCtx.destination);
      const at = audioCtx.currentTime + t;
      g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.3, at + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.18);
      o.start(at); o.stop(at + 0.2);
    });
  } catch {}
}

// Keep the screen on once you start logging sets (where the phone allows it).
let wakeLock = null, training = false;
async function keepAwake(){
  if (NATIVE_OS === "ios" && watchOn()) return;   // an iPhone only passes notifications on to the watch while it is locked
  training = true;
  try {
    if (!wakeLock && navigator.wakeLock){
      wakeLock = await navigator.wakeLock.request("screen");
      wakeLock.addEventListener("release", () => { wakeLock = null; });
    }
  } catch {}
}
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "visible"){ if (!NATIVE && restTimer) pushPlan(restEnd); return; }   // left in the last seconds, when it was already called off
  if (autoCloseWorkout()){ stopRest(); render(); toast("Je vorige training werd automatisch afgesloten."); }
  if (training) keepAwake();
  if (audioCtx && audioCtx.state !== "running") try { audioCtx.resume().catch(() => {}); } catch {}
  clearRestNote();
  if (restTimer) tickRest();
});


