// ---------- Rest notification on iPhone and iPad: web push ----------
// iOS stops FPT as soon as you leave it, so the notification comes from outside: the Edge Function supabase/functions/push gets the push address
// Apple gave this device and the end of the rest (no login, nothing about the training) and sends a message when the rest is over.
// The text stays here, in a cache that sw.js reads. Other phones and browsers do not use this.
const PUSH_KEY = "fpt.pushKey";   // the server's public key; there once the function works
const isIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const pushCan = () => STANDALONE && !NATIVE && isIos() && appMode() && canNotify() && "PushManager" in window;
let pushSub = null, pushWant = 0, pushHas = 0, pushBusy = false;   // the end of the rest: as it should be, and as the server has it (0 = none)

async function pushFn(body){   // not sbFn: that one sends your login along
  const r = await fetch(SB_URL + "/functions/v1/push", { method: "POST", keepalive: true, headers: { apikey: SB_KEY, "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error || "push"), { code: j.error });
  return j;
}
async function pushConfig(){
  const had = lsGet(PUSH_KEY, ""); if (had) return had;
  const { key } = await pushFn({ action: "config" });
  if (!key) throw new Error("setup");
  lsSet(PUSH_KEY, key); restHelp();
  return key;
}
async function pushSetup(){
  const key = await pushConfig(), reg = await navigator.serviceWorker.ready;
  const opts = { userVisibleOnly: true, applicationServerKey: Uint8Array.from(atob(key.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)) };
  try { pushSub = await reg.pushManager.subscribe(opts); }   // gives back the one there is
  catch (e) {
    const old = await reg.pushManager.getSubscription(); if (!old) throw e;   // made with an older key
    await old.unsubscribe(); pushSub = await reg.pushManager.subscribe(opts);
  }
  return pushSub;
}
// end = 0: none. One request at a time and always the latest wish after it, so a Stop can never be overtaken by the start before it.
async function pushPlan(end){
  if (end && !(pushCan() && restNoteOn())) return;
  pushWant = end;
  if (pushBusy) return;
  pushBusy = true;
  let tries = 0;
  try {
    while (pushWant !== pushHas && tries++ < 20){
      const e = pushWant;
      if (!e){ if (pushSub) await pushFn({ action: "stop", endpoint: pushSub.endpoint }); pushHas = 0; continue; }
      if (e - Date.now() < 1500) break;
      await pushText();
      const s = (pushSub || await pushSetup()).toJSON();
      if (pushWant !== e) continue;
      pushHas = e;   // also when the answer gets lost: a Stop must then still go out
      try { await pushFn({ action: "set", endpoint: s.endpoint, p256dh: s.keys.p256dh, auth: s.keys.auth, key: lsGet(PUSH_KEY, ""), end: e, left: e - Date.now() }); }
      catch (x) {
        if (x.code !== "key" || tries > 3) throw x;
        localStorage.removeItem(PUSH_KEY); pushSub = null; pushHas = 0;   // the server has new keys
      }
    }
  } catch {} finally { pushBusy = false; }   // no connection: then no notification, as before
}
async function pushText(){
  try { await (await caches.open("fpt-rest")).put("rest-note", new Response(JSON.stringify({ title: tr("Rust voorbij"), body: tr("Tijd voor je volgende set") + (restName ? " · " + restName : "") }))); } catch {}
}
async function pushOff(){
  await pushPlan(0);
  try { const s = pushSub || await (await navigator.serviceWorker.ready).pushManager.getSubscription(); pushSub = null; if (s) await s.unsubscribe(); } catch {}
}
// Until the server answers, an iPhone is told that it cannot be done.
function restHelp(){
  if (NATIVE || !isIos()) return;
  $("restNoteHelp").textContent = lsGet(PUSH_KEY, "")
    ? "Tijdens je training blijft je scherm aan en piept je iPhone na de rust. Met de melding weet je het ook als je een andere app open hebt of je scherm uit is. Daarvoor moet FPT op je beginscherm staan en heb je internet nodig als je rust begint. Een server van FPT krijgt dan alleen het meldingsadres van je toestel en het uur waarop je rust eindigt."
    : "Tijdens je training blijft je scherm aan en piept je iPhone na de rust. Een melding terwijl je een andere app open hebt, kan nu niet: iOS zet FPT stil zodra je het verlaat. Laat FPT open, dan hoor je de piep.";
}
