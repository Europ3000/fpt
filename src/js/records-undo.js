// ---------- Undo: a snapshot of everything you can change, restored with one tap ----------
function takeSnapshot(){ return clone({ log, records, skips, endedAt, layouts, prefs, view }); }
// Undo only what the action changed (from `sn` to `after`): what came in since then, from another device,
// Garmin or Strava, stays. Merged with the state right after the action as the common copy.
function restoreSnapshot(sn, after){
  const back = k => merge3(after[k], sn[k], k === "prefs" ? clone(prefs) : { log, records, layouts }[k]) || {};
  const cur = log, nlog = back("log");
  log = nlog; lsSet(LS_LOG, log);
  new Set(Object.keys(cur).concat(Object.keys(nlog))).forEach(d => { if (!deepEq(cur[d], nlog[d])) saveSession(d); });
  records = back("records"); saveRecords();
  layouts = back("layouts"); saveLayouts();
  const np = back("prefs"); adoptInto(prefs, np); savePrefs();
  skips = sn.skips; lsSet(LS_SKIPS, skips);
  endedAt = sn.endedAt; lsSet(LS_ENDED, endedAt);
  view = sn.view; lsSet(LS_VIEW, view);
  $("finishPanel").hidden = true;
  render(); if (page === "stats") renderStats();
}
const undoToast = (msg, sn) => { const after = takeSnapshot(); toast(msg, () => { restoreSnapshot(sn, after); toast("Ongedaan gemaakt"); }); };

function saveWeight(name, raw, repsRaw, mode, at, extra){
  watchKey = keyOf(name);
  const reps = parseInt(repsRaw, 10);
  if (mode){
    // Reps-only or timed exercise: no weight, the reps (or seconds) are the record.
    if (!(reps > 0 && reps < 1000)){ toast(mode === "time" ? "Vul het aantal seconden in, bv. 45" : "Vul je reps in, bv. 12"); return 0; }
    const unit = mode === "time" ? "sec" : "reps", prevStats = repStats(keyOf(name));
    const side = extra && (extra.warm || extra.drop);
    const setNo = logSet(name, 0, reps, mode === "time", at, extra);
    renderExercises();
    toast(side ? (extra.warm ? "Opwarmset opgeslagen" : "Dropset opgeslagen") : prevStats && reps > prevStats.best ? `Nieuw record! ${reps} ${unit}` : `Set ${setNo} opgeslagen: ${reps} ${unit}`);
    return setNo;
  }
  const w = fromU(parseFloat(String(raw).replace(",", ".")));
  if (!isFinite(w) || w < 0 || w > 1000){ toast("Vul een gewicht in " + U() + " in, bv. " + (isLb() ? "135" : "62,5")); return 0; }
  if (String(repsRaw).trim() && !(reps > 0 && reps < 200)){ toast("Reps moet een getal zijn, bv. 8"); return 0; }
  const k = keyOf(name), prev = records[k];
  if (extra && (extra.warm || extra.drop)){          // never a record, and not your "last weight"
    const n = logSet(name, w, reps > 0 ? reps : undefined, false, at, extra);
    renderExercises(); toast(extra.warm ? "Opwarmset opgeslagen" : "Dropset opgeslagen");
    return n;
  }
  const isBest = !prev || w > prev.best;
  // More reps with a weight you lifted before can also be a record: compare the estimated 1RM with everything in the log.
  const rmBefore = reps > 0 && w > 0 ? Math.max(0, ...Object.values(log).flatMap(d => ((d.ex || {})[k] || { sets: [] }).sets.filter(x => x.w > 0).map(e1rm))) : 0;
  const isRm = rmBefore > 0 && e1rm({ w, r: reps }) > rmBefore * 1.001;
  records = Object.assign({}, records, { [k]: { best: prev ? Math.max(prev.best, w) : w, last: w, date: at || new Date().toISOString(), name } });
  saveRecords();
  const setNo = logSet(name, w, reps > 0 ? reps : undefined, false, at, extra);
  renderExercises();
  toast((isBest && prev ? `Nieuw record! ${fw(w)}` : isRm ? `Nieuw geschat 1RM-record! ${fw(w)}` : `Set ${setNo} opgeslagen: ${fw(w)}`) + (reps > 0 ? ` × ${reps}` : ""));
  return setNo;
}

function setStore(ok, text){ $("storeDot").classList.toggle("ok", ok); $("storeText").textContent = text; }

// Merge two record sets, keeping the higher best and the most recent last.
function merge(a, b){
  const out = Object.assign({}, a);
  for (const [k, r] of Object.entries(b || {})){
    const o = out[k];
    if (!o) { out[k] = r; continue; }
    const newer = (r.date || "") > (o.date || "") ? r : o;
    out[k] = { best: Math.max(o.best, r.best), last: newer.last, date: newer.date, name: newer.name || o.name };
  }
  return out;
}

