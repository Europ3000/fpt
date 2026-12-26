// ---------- Sync without overwriting: a three-way merge against the copy last seen in your account ----------
// `synced.docs` holds, per document, what this device last read from or wrote to your account. Before every write
// the app reads the account copy again and keeps the changes of both sides since then, so a device that stood open
// for hours never writes an old copy over what another device (or Garmin, Strava) added in the meantime.
const SYNC_LS = "fpt.synced";   // not "ppl.": a back-up must never bring an old copy of this back
// `synced.at` = the version of each of those documents, so a sync only fetches the training days that changed.
let synced = lsGet(SYNC_LS, null);   // { uid, docs: { prefs, records, layout, "log/<date>" }, at: { the same keys: ms } }
// Not while something of your own could not be stored (lsFull): the common copy would then be newer than your data on this device, and after
// a restart your last sets would look deleted here and disappear from the account too.
const saveSynced = () => { if (!lsFull.size) lsSet(SYNC_LS, synced); };
const syncedAt = (id, at) => { synced.at = synced.at || {}; if (at) synced.at[id] = at; else delete synced.at[id]; };
const isObj = x => !!x && typeof x === "object" && !Array.isArray(x);
const clone = x => x === undefined ? x : JSON.parse(JSON.stringify(x));
// Equal content, whatever the key order (the database hands keys back in its own order).
function deepEq(a, b){
  if (a === b) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object" || Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) return a.length === b.length && a.every((x, i) => deepEq(x, b[i]));
  const ka = Object.keys(a).filter(k => a[k] !== undefined), kb = Object.keys(b).filter(k => b[k] !== undefined);
  return ka.length === kb.length && ka.every(k => deepEq(a[k], b[k]));
}
// b = the common copy, l = this device, r = the other side. What only one side changed is kept;
// lists of sets, cardio, schemes and names are merged item by item; a value both sides changed goes to this device.
function merge3(b, l, r){
  if (deepEq(l, b)) return r;
  if (deepEq(r, b) || deepEq(l, r)) return l;
  if (isObj(l) && isObj(r)){
    const bo = isObj(b) ? b : {}, out = {};
    new Set(Object.keys(r).concat(Object.keys(l))).forEach(k => { const v = merge3(bo[k], l[k], r[k]); if (v !== undefined) out[k] = v; });
    return out;
  }
  if (Array.isArray(l) && Array.isArray(r)){
    const bl = Array.isArray(b) ? b : [], all = bl.concat(l, r);
    const id = all.every(x => typeof x === "string") ? x => x : all.every(x => isObj(x) && x.t != null) ? x => x.t : all.every(x => isObj(x) && x.id != null) ? x => x.id : null;
    if (id){
      const map = xs => new Map(xs.map(x => [id(x), x])), B = map(bl), L = map(l), R = map(r), out = [];
      R.forEach((x, k) => { const v = merge3(B.get(k), L.get(k), x); if (v !== undefined) out.push(v); });
      L.forEach((x, k) => { if (!R.has(k)){ const v = merge3(B.get(k), x, undefined); if (v !== undefined) out.push(v); } });
      return all.every(x => isObj(x) && x.t != null) ? out.sort((x, y) => x.t < y.t ? -1 : 1) : out;
    }
  }
  return l;
}
// Take over a merged copy in place, so code that holds a part of prefs (e.g. a linked app) keeps working on the live object.
function adoptInto(t, s){
  Object.keys(t).forEach(k => { if (!(k in s)) delete t[k]; });
  Object.keys(s).forEach(k => { if (isObj(t[k]) && isObj(s[k])) adoptInto(t[k], s[k]); else t[k] = s[k]; });
}
// Write one document: read the account copy, merge, write when it differs, then take over what came from elsewhere.
// Several saves in a row while one is underway become one write.
const syncQ = {};
function syncDoc(id, ref, get, put){
  const q = syncQ[id] = syncQ[id] || { run: Promise.resolve(), waiting: false };
  if (q.waiting) return q.run;
  q.waiting = true;
  return q.run = q.run.then(async () => {
    q.waiting = false;
    if (!synced) return;
    const mine = clone(get()), snap = await ref.get(), theirs = snap.exists ? snap.data() : undefined;
    const merged = merge3(synced.docs[id], mine, theirs);
    let at = snap.at;
    if (merged === undefined){ at = 0; if (theirs !== undefined) await ref.delete(); }
    else if (!deepEq(merged, theirs)) at = await ref.set(merged);
    if (merged === undefined) delete synced.docs[id]; else synced.docs[id] = clone(merged);
    syncedAt(id, at);
    saveSynced();
    if (!deepEq(merged, mine)){ put(merge3(mine, clone(get()), merged)); syncRender(); }   // edits made during the wait stay
  }).catch(() => {
    setStore(false, "Je account is even niet bereikbaar. Alles staat veilig op dit toestel en gaat mee bij de volgende synchronisatie.");
  });
}
let syncRenderTimer;
function syncRender(){
  clearTimeout(syncRenderTimer);
  syncRenderTimer = setTimeout(() => {
    // not while you are typing: the next render shows it
    if (document.activeElement && document.activeElement.matches("input,textarea,select") || editDate) return;
    render(); if (page === "stats") renderStats();
  }, 300);
}
const waitForSync = () => Promise.all(Object.values(syncQ).map(q => q.run));
function saveRecords(){
  lsSet(LS_RECORDS, records);
  if (recordsRef) syncDoc("records", recordsRef, () => ({ lifts: records }), v => { records = (v && v.lifts) || {}; lsSet(LS_RECORDS, records); });
}
const allSchemes = () => SCHEMES.concat(prefs.custom || []);
const isCustom = s => (prefs.custom || []).some(c => c.id === s.id);
let layouts = lsGet(LS_LAYOUTS, {});          // { "ppl:0": [[name, sets, reps, rest, type], ...] } — only days you changed
let log = lsGet(LS_LOG, {});                  // { "2026-10-21": {date, days:[label], ex:{key:{name, order, sets:[{w, t}]}}} }
let editing = false, page = "train";
let recordsRef = null, layoutRef = null, logCol = null;   // db refs once available

const dayOf = d => d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0");
const today = () => dayOf(new Date());
const longDate = date => { try { return dateText(new Date(date + "T12:00"), {weekday:"long",day:"numeric",month:"long",year:"numeric"}); } catch { return date; } };

// `at`: the moment of a set that was ticked off on the watch earlier.
function logSet(name, w, r, timed, at, extra){
  const date = at ? dayOf(new Date(at)) : today(), s = scheme(), k = keyOf(name);
  const label = s.name + " · " + s.days[view.day].name;
  const prev = log[date] || { date, days: [], ex: {} };
  const cur = prev.ex[k] || { name, order: Object.keys(prev.ex).length, sets: [] };
  const session = Object.assign({}, prev, {      // keeps cardio logged earlier that day
    date,
    days: prev.days.includes(label) ? prev.days : prev.days.concat([label]),
    ex: Object.assign({}, prev.ex, { [k]: { name, order: cur.order, sets: cur.sets.concat([Object.assign({ w, t: at || new Date().toISOString() }, r ? { r } : {}, timed ? { u: "s" } : {}, extra || {})]) } })
  });
  log = Object.assign({}, log, { [date]: session });
  saveSession(date);
  return session.ex[k].sets.filter(x => !endedAt || x.t > endedAt).length;   // sets of this workout
}

function saveSession(date){ lsSet(LS_LOG, log); syncSession(date); }
function syncSession(date){
  if (logCol) syncDoc("log/" + date, logCol.doc(date), () => log[date], v => {
    log = Object.assign({}, log); if (v) log[date] = v; else delete log[date]; lsSet(LS_LOG, log);
  });
}


