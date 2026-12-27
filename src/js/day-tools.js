// ---------- Quick workout and "repeat last time" (today only, per training day) ----------
const quickMin = () => parseInt((skips[markKey("quick")] || [])[0], 10) || 0;
const repeatOn = () => false; // "Vorige herhalen" is removed
function setDayOption(kind, value){
  const key = markKey(kind);
  const keep = Object.fromEntries(Object.entries(skips).filter(([sk]) => sk.startsWith(today() + "|")));
  if (value) keep[key] = [String(value)]; else delete keep[key];
  skips = keep; lsSet(LS_SKIPS, skips);
  render();
}
const restSec = r => restSeconds(r);
// Keep the most important exercises (they come first), shorten rest and trim accessory sets to fit the time.
function quickItems(items, minutes){
  const budget = minutes * 60 - 120; let used = 0; const out = [];   // 2 min to warm up and switch
  items.forEach((it, i) => {
    let item = it.slice();
    if (item[5] === "cardio"){
      const sec = repRange(item[2])[0] * 60;
      if (!out.length || used + sec <= budget){ out.push(item); used += sec; }
      return;
    }
    const sets = parseInt(item[1], 10) || 3, rest = Math.round(restSec(item[3]) * (i === 0 ? 0.8 : 0.6) / 5) * 5;
    const newSets = i === 0 ? sets : Math.max(2, sets - 1);
    const sec = newSets * (60 + rest);   // ±1 min per set incl. setup
    if (out.length && used + sec > budget) return;
    item[1] = String(newSets); item[3] = rest + " s"; out.push(item); used += sec;
  });
  return out;
}
// Rough length: ±1 min per set plus rest, holds and cardio by their time, 2 min to warm up and switch.
function itemSec(it){
  if (it[5] === "cardio") return repRange(it[2])[0] * 60;
  const sets = parseInt(it[1], 10) || 3, work = it[5] === "time" ? repRange(it[2])[0] + 15 : 60;
  return sets * (work + restSec(it[3]));
}
const estMinutes = items => Math.max(5, Math.round((120 + items.reduce((t, it) => t + itemSec(it), 0)) / 300) * 5);
// Long workout (±90 min): the full day, then extra exercises for the same muscle groups,
// a core exercise when the day has none and a stretch for what you trained.
const LONG_MIN = 90;
function exerciseTemplates(){
  if (exerciseTemplates.m) return exerciseTemplates.m;
  const m = new Map(), gym = new Set(), home = new Set();
  SCHEMES.forEach(sc => { if (sc.cls || sc.kine || sc.lv || sc.mind || sc.program) return; sc.days.forEach(d => d.ex.forEach(e => {
    if (!m.has(e[0])) m.set(e[0], e.slice(0, 6));
    (sc.id === "home" ? home : gym).add(e[0]);
  })); });
  LIB.forEach(l => { if (!m.has(l[0])) m.set(l[0], [l[0], l[4], l[5], l[6], l[1], l[2] || ""]); (l[2] ? home : gym).add(l[0]); });
  m.gym = gym; m.home = home;
  return exerciseTemplates.m = m;
}
// Equipment you need at home, read from the name; anything else is bodyweight.
const homeGear = n => /^Band /.test(n) ? "band" : /Kettlebell/.test(n) ? "kettlebell" : /Dumbbell|Goblet|Hammer Curl|Romanian Deadlift|Walking Lunge|Thruster|Farmer/.test(n) ? "dumbbell" : /Chin-up|Pull-up|Inverted Row|Hanging|Dead Hang/.test(n) ? "bar" : "";
const baseName = n => n.replace(/\s*\(.*\)/, "").replace(/^(Assisted|Weighted) /, "");
function longItems(items){
  const s = scheme();
  if (s.cls || s.crd || s.kine || s.lv || s.mind || ["mobility", "yoga"].includes(s.id)) return items;
  const strength = items.filter(it => it[5] !== "cardio" && !isStretch(it[0]) && MUSCLES[it[0]]);
  if (strength.length < (isCustom(s) ? 1 : 2)) return items;
  const have = new Set(items.map(it => it[0])), bases = new Set(items.map(it => baseName(it[0]))), groups = new Map();
  strength.forEach(it => MUSCLES[it[0]][0].forEach(m => { const g = muscleGroup(m); groups.set(g, (groups.get(g) || 0) + 1); }));
  const tpl = exerciseTemplates(), tail = [];
  if (!groups.has("Buikspieren") && !items.some(it => it[4] === "core")){
    const c = ["Plank", "Hanging Leg Raise", "Cable Crunch", "Dead Bug", "Ab Wheel Rollout"].find(n => tpl.has(n) && !have.has(n));
    if (c) tail.push(tpl.get(c).slice());
  }
  const mob = SCHEMES.find(x => x.id === "mobility");
  if (mob && !items.some(it => isStretch(it[0]))){
    const pool = mob.days.slice(0, 3).flatMap(d => d.ex);
    const best = STRETCHES.filter(x => pool.some(e => e[0] === x[0]))
      .map(x => ({ n: x[0], score: x[3].reduce((t, m) => t + (groups.get(muscleGroup(m)) || 0) * 2, 0) + x[4].reduce((t, m) => t + (groups.get(muscleGroup(m)) || 0), 0) }))
      .sort((a, b) => b.score - a.score)[0];
    if (best && best.score) tail.push(pool.find(e => e[0] === best.n).slice());
  }
  let left = LONG_MIN * 60 - (120 + items.concat(tail).reduce((t, it) => t + itemSec(it), 0));
  // same place and gear as the day: gym days stay in the gym, home days use only what that day needs
  const atHome = s.id === "home", gear = new Set(items.map(it => homeGear(it[0])));
  const fits = n => atHome ? (homeGear(n) ? gear.has(homeGear(n)) : tpl.home.has(n)) : tpl.gym.has(n) && !/^Band /.test(n);
  const cands = [...tpl.values()].filter(e => !have.has(e[0]) && !bases.has(baseName(e[0])) && fits(e[0]) && MUSCLES[e[0]] && !isStretch(e[0]) && !cardioType(e[0]) && e[5] !== "cardio" && ["push", "pull", "legs"].includes(e[4]))
    .map(e => ({ e, first: muscleGroup(MUSCLES[e[0]][0][0]),
      score: MUSCLES[e[0]][0].reduce((t, m) => t + (groups.has(muscleGroup(m)) ? groups.get(muscleGroup(m)) * 3 : -4), 0) + MUSCLES[e[0]][1].reduce((t, m) => t + (groups.has(muscleGroup(m)) ? 1 : 0), 0) }))
    .filter(x => x.score >= 3 && groups.has(x.first)).sort((a, b) => b.score - a.score || a.e[0].localeCompare(b.e[0]));
  const extra = [], usedFirst = new Set();
  // one per muscle group first, then a second round
  [x => !usedFirst.has(x.first), () => true].forEach(ok => cands.forEach(x => {
    if (extra.length >= 6 || extra.includes(x.e) || !ok(x)) return;
    const sec = itemSec(x.e); if (sec > left + 300) return;
    extra.push(x.e); usedFirst.add(x.first); left -= sec;
  }));
  return extra.length || tail.length ? items.concat(extra.map(e => e.slice()), tail) : items;
}
let durOpen = false;
// A note per date (prefs.dayNotes), kept apart from the log: a note alone is not a training.
let noteOpen = false, noteTimer;
const dayNote = date => (prefs.dayNotes || {})[date] || "";
function renderDayNote(){
  const box = $("dayNoteText"), date = today(), shown = !editing && (noteOpen || !!dayNote(date));
  $("dayNote").hidden = !shown;
  $("noteBtn").hidden = editing;
  $("noteBtn").setAttribute("aria-pressed", shown); $("noteBtn").setAttribute("aria-expanded", shown);
  if (document.activeElement !== box || box.dataset.date !== date){ box.value = dayNote(date); box.dataset.date = date; }
}
function saveDayNote(){
  clearTimeout(noteTimer);
  const box = $("dayNoteText"), date = box.dataset.date || today(), text = box.value.trim();
  if (text === dayNote(date)) return;
  const notes = Object.assign({}, prefs.dayNotes);
  if (text) notes[date] = text; else delete notes[date];
  prefs.dayNotes = notes; savePrefs();
}
function renderDayTools(){
  renderDayNote();
  const s = scheme(), all = exercisesFor(s, view.day), q = quickMin(), base = dayItemsBase();
  const sh = quickItems(base, 30), lg = longItems(base), cur = dayItems();
  // Cardio and classes: only "Volledig" when short would take just as long; same for long.
  const full = estMinutes(base);
  const opts = (estMinutes(sh) < full ? [[30, "Kort", estMinutes(sh)]] : []).concat([[0, "Volledig", full]], lg.length > base.length && estMinutes(lg) > full ? [[LONG_MIN, "Lang", estMinutes(lg)]] : []);
  $("dayTools").hidden = editing || !all.length;
  $("durBtn").hidden = editing;
  $("durBtn").setAttribute("aria-pressed", durOpen); $("durBtn").setAttribute("aria-expanded", durOpen);
  $("dayTools").innerHTML = `
    ${durOpen ? `<div class="dt-group" role="group" aria-label="Duur"><span class="dt-label">Duur</span>
      <div class="dt-seg" style="--n:${opts.length}">${opts.map(([v, lab, m]) => `<button type="button" class="dt dt-len${(q === v || (!q && !v)) ? " on" : ""}" data-q="${v}" aria-pressed="${q === v || (!q && !v)}"><b>${lab}</b><small translate="no">±${m} min</small></button>`).join("")}</div></div>` : ""}
    ${q && q !== LONG_MIN ? `<p class="note dt-note">Snelle training: ${cur.length} van ${all.length} oefeningen, kortere rust en minder sets bij de hulpoefeningen.</p>` : ""}
    ${q === LONG_MIN ? `<p class="note dt-note">Lange training: ${cur.length - base.length} extra oefeningen voor dezelfde spiergroepen, aangevuld met core en stretchen.</p>` : ""}`;
  $("dayTools").querySelectorAll("[data-q]").forEach(b => b.onclick = () => setDayOption("quick", +b.dataset.q));
}

