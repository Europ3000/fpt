// ---------- Focus mode: one exercise at a time ----------
let focusOn = lsGet("ppl.focus", true), focusKey = null;
function applyFocus(){
  const cards = [...document.querySelectorAll("#exercises .ex")], on = focusOn && !editing && cards.length > 0;
  document.body.classList.toggle("focus", on);
  // From "Start training" or your first set until "Einde training" the header is small (css: body.working).
  const small = !editing && cards.length > 0 && (sessionOn || inWorkout()), was = document.body.classList.contains("working");
  document.body.classList.toggle("working", small);
  if (was && !small) fitTabs();   // the full app name is back: fit it again
  $("focusBar").hidden = !on;
  $("focusLabel").textContent = focusOn ? "Alles tonen" : "Eén oefening per keer";
  $("trainStart").hidden = editing || !cards.length || sessionOn || inWorkout();
  cards.forEach(c => c.classList.remove("focused"));
  if (!on) return;
  let c = cards.find(x => x.dataset.k === focusKey);
  if (!c) c = cards.find(x => !x.classList.contains("finished")) || cards[0];
  focusKey = c.dataset.k;
  c.classList.add("focused");
  c.classList.remove("collapsed");
  const at = cards.indexOf(c);
  $("fPos").textContent = `Oefening ${at + 1} van ${cards.length}`;
  $("focusBar").style.setProperty("--p", (at + 1) / cards.length);
  $("fPrev").disabled = at === 0; $("fNext").disabled = at === cards.length - 1;
}
// Switch the exercise in focus without moving the screen: the bar with the arrows stays where it is,
// or comes just under the header when you had scrolled past it.
function focusTo(k){
  const bar = $("focusBar"), y0 = bar.getBoundingClientRect().top, head = document.querySelector(".top").getBoundingClientRect().bottom;
  focusKey = watchKey = k; watchQueue(); applyFocus();
  const y1 = bar.getBoundingClientRect().top, target = Math.max(y0, head + 8);
  if (Math.abs(y1 - target) > 1) window.scrollBy(0, y1 - target);
}
function focusStep(d){
  const cards = [...document.querySelectorAll("#exercises .ex")];
  const at = cards.findIndex(x => x.dataset.k === focusKey);
  const next = cards[at + d];
  if (next) focusTo(next.dataset.k);
}

// ---------- In the gym: skip, rest timer, screen on ----------
const LS_SKIPS = "ppl.skips", LS_ENDED = "ppl.ended";
// When you last tapped "Einde training". Sets after that moment form the current workout.
let endedAt = lsGet(LS_ENDED, "");
const todayAll = k => ((log[today()] || { ex: {} }).ex[k] || { sets: [] }).sets;
const sessionSets = k => todayAll(k).filter(x => !endedAt || x.t > endedAt);
// Sets that count towards the plan, records and suggestions: no warm-up sets and no dropsets.
const workSets = list => list.filter(x => !x.warm && !x.drop);
// What you chose to add to your sets (Opties menu): { warm, drop, ss, rpe, rir }.
const extraOn = x => !!(prefs.extras && prefs.extras[x]);
const dropNext = new Set();             // exercises whose next set is a dropset
function renderExtras(){ document.querySelectorAll("[data-extra]").forEach(b => b.setAttribute("aria-pressed", extraOn(b.dataset.extra))); }
document.querySelectorAll("[data-extra]").forEach(b => b.onclick = () => {
  const x = b.dataset.extra;
  prefs.extras = Object.assign({}, prefs.extras, { [x]: !extraOn(x) });
  if (x === "drop") dropNext.clear();
  savePrefs(); renderExercises();
});
const inWorkout = () => Object.values((log[today()] || { ex: {} }).ex).some(e => e.sets.some(x => !endedAt || x.t > endedAt));
// Today's marks per training day: skipped exercises, and ones you finished early with "Klaar".
// { "2026-10-21|pp2:0": ["bench-press"], "2026-10-21|pp2:0|done": ["chest-dip"] } — today only
let skips = lsGet(LS_SKIPS, {});
const expanded = new Set();             // finished cards you opened again
const markKey = kind => today() + "|" + dayKey(scheme(), view.day) + (kind === "skip" ? "" : "|" + kind);
const isMarked = (kind, k) => (skips[markKey(kind)] || []).includes(k);
const isSkipped = k => isMarked("skip", k);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

function setMark(kind, k, on){
  const key = markKey(kind);
  const keep = Object.fromEntries(Object.entries(skips).filter(([sk]) => sk.startsWith(today() + "|")));
  keep[key] = (keep[key] || []).filter(x => x !== k).concat(on ? [k] : []);
  skips = keep; lsSet(LS_SKIPS, skips);
}

function setSkip(k, on){
  const sn = takeSnapshot();
  setMark("skip", k, on);
  if (on) { expanded.delete(k); stopRest(); }
  renderExercises();
  if (on) { undoToast("Overgeslagen", sn); goToNext(k); }
}

function markDone(k, name){
  setMark("done", k, true); setMark("skip", k, false);
  expanded.delete(k); stopRest();
  renderExercises();
  toast("✓ " + name + " klaar");
  goToNext(k);
}

// Best and last reps (or seconds) for exercises without weight.
function repStats(k){
  let best = 0, last = 0, date = "";
  Object.keys(log).sort().forEach(d => {
    const e = log[d].ex[k]; if (!e || !e.sets.length) return;
    const sets = workSets(e.sets); if (!sets.length) return;
    sets.forEach(s => { best = Math.max(best, s.r || 0); });
    last = sets[sets.length - 1].r || 0; date = d;
  });
  return date ? { best, last, date } : null;
}

// ---------- Einde training ----------
// The session is over: no rest timer, the screen may sleep, Start training is back.
function stopSession(){
  stopRest();
  try { if (wakeLock) wakeLock.release(); } catch {}
  wakeLock = null; training = false; sessionOn = false;
}
// Today's skipped and finished marks go when a training ends.
function clearMarks(){
  skips = Object.fromEntries(Object.entries(skips).filter(([sk]) => !sk.startsWith(today() + "|"))); lsSet(LS_SKIPS, skips);
  expanded.clear();
}
function finishWorkout(){
  const s = scheme(), items = dayItems();
  const exs = items.map(e => [keyOf(e[0]), { name: e[0], sets: sessionSets(keyOf(e[0])) }]).filter(([, e]) => e.sets.length);
  const sessCardio = (((log[today()] || {}).cardio) || []).filter(c => !endedAt || c.t > endedAt);
  if (!exs.length && !sessCardio.length){   // nothing filled in: just stop, without a summary
    stopSession(); clearMarks(); editing = false;
    render(); toast("Training gestopt"); window.scrollTo(0, 0); return;
  }
  const undoSnap = takeSnapshot();
  stopSession();
  const all = exs.flatMap(([, e]) => e.sets);
  const times = all.map(x => new Date(x.t).getTime());
  const cardioMin = sessCardio.reduce((a, c) => a + (c.min || 0), 0);
  const mins = Math.round(Math.max(times.length > 1 ? (Math.max(...times) - Math.min(...times)) / 60000 : 0, cardioMin));
  const volume = all.reduce((a, x) => a + (x.warm ? 0 : (x.w || 0) * (x.r || 0)), 0);
  const val = x => x.w > 0 ? x.w : (x.r || 0);
  const firstT = all.map(x => x.t).sort()[0];
  const prs = exs.filter(([k, e]) => {
    const prev = Object.keys(log).sort().flatMap(d => ((log[d].ex[k] || { sets: [] }).sets)).filter(x => x.t < firstT);
    return prev.length && Math.max(...e.sets.map(val)) > Math.max(...prev.map(val));
  }).map(([, e]) => e.name);
  const skipped = items.filter(e => isSkipped(keyOf(e[0]))).map(e => e[0]);
  const doneNames = exs.map(([, e]) => e.name).concat(sessCardio.map(c => c.type));
  const open = items.map(e => e[0]).filter(n => !doneNames.includes(n) && !skipped.includes(n));
  const dayName = s.days[view.day].name, doneIdx = view.day;
  const shareSum = daySummary(today(), { since: endedAt, title: dayName, scheme: s.name, prs });

  // Back to the start: this workout is closed, marks cleared, next day of the scheme selected.
  endedAt = new Date().toISOString(); lsSet(LS_ENDED, endedAt);
  clearMarks(); editing = false;
  const nx = nextDayIndex(s); if (nx) view.day = nx.idx;
  // the first training of a day in your week schedule is followed by the second one, also when it is an add-on itself (Lopen, Yoga)
  const slot = wmParse(wmSlot(today()) || ""), first = !!slot && slot.scheme.id === s.id && !!wmExtra(today());
  const home = first ? null : comboHome(), addon = !home && afterOf(s, doneIdx);
  let combo = "";
  if (addon){
    combo = s.days.length > 1 ? `Nu nog ${addon.name} als aanvulling. Daarna ga je verder met ${s.days[view.day].name}.` : `Nu nog ${addon.name} als aanvulling.`;
    view = { scheme: addon.id, day: addonDay(addon, s, doneIdx), home: s.id };
  } else if (home){
    view = { scheme: home.id, day: nextHomeDay(home) };
    combo = `Terug naar ${home.name.replace(/^Programma: /, "")}: volgende is ${home.days[view.day].name}.`;
  }
  lsSet(LS_VIEW, view);
  render();

  const p = $("finishPanel");
  p.innerHTML = `
    <h2>Training klaar</h2>
    <p class="note">${esc(longDate(today()))} · ${esc(s.name)} · ${esc(dayName)}</p>
    <div class="tiles">
      <div class="tile"><small>Oefeningen</small><strong>${new Set(doneNames).size}</strong><em>van ${items.length}</em></div>
      <div class="tile"><small>${all.length ? "Sets" : "Cardio"}</small><strong>${all.length || cardioMin}</strong><em>${all.length ? "opgeslagen" : "minuten"}</em></div>
      <div class="tile"><small>Duur</small><strong>${mins >= 1 ? mins : "—"}</strong><em>${mins >= 1 ? "min, eerste tot laatste set" : "één set"}</em></div>
    </div>
    ${volume ? `<p class="fin-line">Totaal getild: <b>${fw(Math.round(volume))}</b> <span>(gewicht × reps, alle sets samen)</span></p>` : ""}
    ${prs.length ? `<p class="fin-line pr">▲ Nieuw record: <b>${esc(prs.join(", "))}</b></p>` : ""}
    ${skipped.length ? `<p class="fin-line">Overgeslagen: ${esc(skipped.join(", "))}</p>` : ""}
    ${open.length ? `<p class="fin-line">Niet gedaan: ${esc(open.join(", "))}</p>` : ""}
    ${combo ? `<p class="fin-line">Alles staat in je logboek.</p><p class="fin-line combo-line">${esc(combo)}</p>` : `<p class="fin-line">Alles staat in je logboek. De app staat klaar voor je volgende training${s.days.length > 1 ? `: <b>${esc(s.days[view.day].name)}</b>` : ""}.</p>`}
    ${shareButtons()}
    <div class="entry-row">
      <button class="ghost wide" type="button" id="finishClose">Sluiten</button>
      <button class="save" type="button" id="finishStats">Bekijk Data</button>
    </div>`;
  p.hidden = false;
  wireShare(p, shareSum);
  undoToast("Training afgesloten", undoSnap);
  autoSync(shareSum);
  healthSend(shareSum, s);
  $("finishClose").onclick = () => { p.hidden = true; window.scrollTo(0, 0); };
  $("finishStats").onclick = () => { p.hidden = true; showPage("stats"); window.scrollTo(0, 0); };
  window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
}

// ---------- Suggestions: double progression ----------
// Stay on a weight until every planned set reaches the top of the rep range in two sessions in a row, then go up
// one step and start again at the bottom of the range. Your trend over the weeks is shown alongside.
const repRange = reps => { const n = (String(reps).match(/\d+/g) || []).map(Number); return n.length ? [Math.min(...n), Math.max(...n)] : [8, 12]; };
const stepFor = w => isLb() ? (w >= 20 || w === 0 ? 5 : 2.5) / 2.20462 : (w >= 20 || w === 0 ? 2.5 : 1);

// Careful starting weights (total kg; dumbbell exercises = one dumbbell; 0 = bodyweight only).
// Only used until you log the exercise for the first time.
const START_KG = {
  "Bench Press":40, "Close-Grip Bench Press":30, "Incline Dumbbell Press":14, "Chest Dip":0, "Dips":0,
  "Low-to-High Cable Fly":10, "High-to-Low Cable Fly":10, "Overhead Press":30, "Seated Dumbbell Shoulder Press":12,
  "Lateral Raise":6, "Dumbbell Lateral Raise":6, "Cable Lateral Raise":5, "Triceps Pushdown":20, "Rope Triceps Pushdown":17.5,
  "Overhead Triceps Extension":15, "Cable Overhead Triceps Extension":15, "One-Arm Dumbbell Overhead Extension":8, "Skull Crusher":20,
  "Pull-up (added weight)":0, "Lat Pulldown":40, "Close-Grip Lat Pulldown":40, "Straight-Arm Pulldown":20, "Dumbbell Pullover":14,
  "Barbell Row":40, "Seated Cable Row":40, "Single-Arm Cable Row":17.5, "Face Pull":15, "Machine Reverse Fly":25,
  "Upright Row":25, "Cable Upright Row":20, "Barbell Curl":20, "Preacher Curl":15, "Incline Dumbbell Curl":8, "Cable Curl":15,
  "Hammer Curl":10, "Rope Hammer Curl":15, "Deadlift":60, "Romanian Deadlift":40, "Back Squat":40, "Front Squat":30,
  "Leg Press":80, "Leg Curl":30, "Walking Lunge":10, "Standing Calf Raise":40
};
let startKgByKey = null;
const startKg = () => startKgByKey || (startKgByKey = Object.fromEntries(Object.entries(START_KG).map(([n, w]) => [keyOf(n), w])));

