// ---------- Pages, scheme row and days: switch page, pick a scheme, change and add exercises, combinations ----------
function showPage(p){
  page = p;
  $("todayView").hidden = p !== "today"; $("trainView").hidden = p !== "train"; $("statsView").hidden = p !== "stats"; $("planView").hidden = p !== "plan";
  $("viewToday").setAttribute("aria-selected", p === "today");
  $("viewTrain").setAttribute("aria-selected", p === "train");
  $("viewStats").setAttribute("aria-selected", p === "stats");
  $("viewPlan").setAttribute("aria-selected", p === "plan");
  $("statsJump").hidden = p !== "stats";
  if (p === "stats"){ renderStats(); try { statsSync(); } catch {} }   // during start-up the link code is not there yet
  if (p === "plan") renderPlanning();
  if (p === "train") renderSchemes();
  if (p === "today") renderToday();
}

// Planning: week plan, calendar and goals
function renderPlanning(){ placeRunDays(); renderTrainer(); renderWeek(); renderCalendar(); renderGoals(); renderProfile(); }
function scheme(){ const all = allSchemes(); return all.find(s => s.id === view.scheme) || all[0]; }

// Exercises you added to an old scheme's days (e.g. pull-ups first) move onto the new days:
// near the top if they were in the top half, otherwise at the bottom. Returns true when something changed.
function carryOverOldSchemes(days){
  let changed = false;
  for (const [from, { to, days: olds }] of Object.entries(OLD_SCHEMES)){
    const s = SCHEMES.find(x => x.id === to);
    // An exercise you added to one day counts as yours on every day (e.g. pull-ups were already a default on Pull A).
    const yours = new Set();
    olds.forEach((defaults, i) => (days[from + ":" + i] || []).forEach((e, at) => {
      // Also yours: an exercise you moved to the very top (it was a default, but not the first one).
      if (!defaults.includes(e[0]) || (at === 0 && e[0] !== defaults[0])) yours.add(e[0]);
    }));
    olds.forEach((defaults, i) => {
      const old = days[from + ":" + i], key = to + ":" + i;
      if (!old || days[key]) return;
      const own = old.map((e, at) => ({ e, at })).filter(o => yours.has(o.e[0]));
      if (!own.length) return;
      const names = own.map(o => o.e[0].toLowerCase());
      const base = s.days[i].ex.filter(e => !names.includes(e[0].toLowerCase())).map(e => e.slice());
      const top = own.filter(o => o.at < old.length / 2).map(o => o.e), bottom = own.filter(o => o.at >= old.length / 2).map(o => o.e);
      days[key] = top.concat(base, bottom);
      changed = true;
    });
  }
  return changed;
}
if (OLD_SCHEMES[view.scheme]) view.scheme = OLD_SCHEMES[view.scheme].to;
if (carryOverOldSchemes(layouts)) lsSet(LS_LAYOUTS, layouts);
const dayKey = (s, i) => s.id + ":" + i;
function exercisesFor(s, i){ return layouts[dayKey(s, i)] || s.days[i].ex; }

function saveLayouts(){
  lsSet(LS_LAYOUTS, layouts);
  if (layoutRef) syncDoc("layout", layoutRef, () => ({ days: layouts }), v => { layouts = (v && v.days) || {}; lsSet(LS_LAYOUTS, layouts); });
}

// Change one day's list; fn gets a copy and returns the new list.
function changeDay(s, i, fn){
  layouts = Object.assign({}, layouts, { [dayKey(s, i)]: fn(exercisesFor(s, i).map(e => e.slice())) });
  saveLayouts();
}

function moveExercise(i, action){
  const s = scheme(), sn = action === "remove" ? takeSnapshot() : null;
  if (action === "ss"){
    changeDay(s, view.day, list => { while (list[i].length < 6) list[i].push(""); list[i][6] = !list[i][6]; return list; });
    renderExercises(); return;
  }
  // Moving a spot keeps the screen on it, so you can click the same button again right away.
  const movedKey = ["top", "up", "down"].includes(action) ? keyOf(dayItems()[i][0]) : null;
  changeDay(s, view.day, list => {
    const [item] = list.splice(i, 1);
    const to = action === "top" ? 0 : action === "up" ? i - 1 : action === "down" ? i + 1 : -1;
    if (to >= 0) list.splice(to, 0, item);
    return list;
  });
  if (action === "remove") undoToast("Oefening verwijderd van deze dag", sn);
  renderExercises();
  if (movedKey) scrollToKey(movedKey);
}

function addExercise(e){
  e.preventDefault();
  // a choice from the library, or else the name you typed yourself
  const name = $("addName").value.trim();
  if (!name){ toast("Kies een oefening uit de lijst of geef een naam."); return; }
  const item = [name, $("addSets").value.trim() || "3", $("addReps").value.trim() || "8–12", $("addRest").value.trim() || "90 s", $("addType").value];
  if ($("addMode").value) item.push($("addMode").value);
  $("addName").value = "";
  addItems([item], name);
}
// One exercise as the app knows it: from a built-in scheme or else the library, as [name, sets, reps, rest, type(, mode)].
// The training goal adjusts reps and rest when the day is shown (goalAdjust), so these are the plain defaults.
function libItem(n){
  const lo = String(n).toLowerCase();
  for (const s of SCHEMES) for (const d of s.days) for (const x of d.ex){
    if (x[0].toLowerCase() === lo){ const it = x.slice(0, 5); if (x[5]) it.push(x[5]); return it; }
  }
  const l = LIB.find(x => x[0].toLowerCase() === lo);
  if (!l) return null;
  const it = [l[0], l[4], l[5], l[6], l[1]]; if (l[2]) it.push(l[2]);
  return it;
}
// An exercise you named yourself: three sets of 8–12, typed after the library group you were looking at.
const defaultItem = (n, g) => [n, "3", "8–12", "90 s", ["push", "pull", "legs", "core", "mobility", "yoga"].includes(g) ? g : "core"];
// "+ Oefening toevoegen" on an empty day: straight to the add form.
function openAddForm(){
  editing = true; renderDayTools(); renderExercises();
  requestAnimationFrame(() => $("addPanel").scrollIntoView({ block: "start" }));
}
// Quick add: a library exercise goes on the day at once with its usual sets, reps and rest; change them on its card.
function quickAdd(n){
  const item = libItem(n) || [n, $("addSets").value.trim() || "3", $("addReps").value.trim() || "8–12", $("addRest").value.trim() || "90 s", $("addType").value];
  $("addName").value = "";
  addItems([item], NL[n] ? NL[n][0] : n);
}
// A day's group is its name without a trailing A/B/number: "Push A" and "Push B" are both "push".
const dayGroup = d => ((d && d.name) || "").replace(/\s+[A-Z0-9]$/, "").trim().toLowerCase();
// "Only the push days": offered when other days of the scheme share this day's group.
function renderAddScope(){
  const s = scheme(), sel = $("addScope"), d = s.days[view.day], g = dayGroup(d);
  const n = g ? s.days.filter(x => dayGroup(x) === g).length : 0, label = d.name.replace(/\s+[A-Z0-9]$/, "").trim();
  const cur = sel.value;
  sel.innerHTML = `<option value="day">Alleen deze dag</option>` + (n > 1 && n < s.days.length ? `<option value="group">Alleen de ${esc(label)}-dagen</option>` : "")
    + (s.days.length > 2 ? `<option value="pick">Kies dagen…</option>` : "") + (s.days.length > 1 ? `<option value="all">Alle dagen van deze routine</option>` : "");
  sel.value = [...sel.options].some(o => o.value === cur) ? cur : "day";
  renderAddDays();
}
// "Kies dagen…": one toggle per day of the scheme (bv. Dag A and Dag C), this day is on to begin with.
let pickDays = new Set(), pickAt = "";
function renderAddDays(){
  const s = scheme(), box = $("addDays"), on = $("addScope").value === "pick";
  box.hidden = !on; if (!on) return;
  if (pickAt !== dayKey(s, view.day)){ pickAt = dayKey(s, view.day); pickDays = new Set([view.day]); }
  box.innerHTML = s.days.map((d, i) => `<button type="button" class="chip" data-d="${i}" aria-pressed="${pickDays.has(i)}">${esc(d.name)}</button>`).join("");
  box.querySelectorAll("[data-d]").forEach(b => b.onclick = () => {
    const i = +b.dataset.d; if (pickDays.has(i) && pickDays.size > 1) pickDays.delete(i); else pickDays.add(i);
    renderAddDays();
  });
}
$("addScope").addEventListener("change", renderAddDays);
// Put exercises on this day (or every day of the scheme), at the top or bottom as chosen in the form.
function addItems(items, label){
  const sn = takeSnapshot();
  const top = $("addPos").value === "top", s = scheme();
  const sc = $("addScope").value, grp = dayGroup(s.days[view.day]);
  const days = sc === "all" ? s.days.map((_, i) => i) : sc === "pick" ? [...pickDays].filter(i => s.days[i]).sort((a, b) => a - b) : sc === "group" ? s.days.map((d, i) => i).filter(i => dayGroup(s.days[i]) === grp) : [view.day];
  const names = new Set(items.map(x => x[0].toLowerCase()));
  days.forEach(i => changeDay(s, i, list => {
    // Same exercise already on this day: move it instead of adding it twice.
    list = list.filter(x => !names.has(x[0].toLowerCase()));
    return top ? items.map(x => x.slice()).concat(list) : list.concat(items.map(x => x.slice()));
  }));
  undoToast(days.length > 1 ? `${label} toegevoegd aan alle ${days.length} dagen` : `${label} toegevoegd`, sn);
  renderExercises();
}
// Programma/oefening toevoegen: pick a program from any category, unfold its parts, add a whole part or one exercise.
let addProgOpen = null;
function renderAddProg(){
  const sel = $("addProg"), keep = sel.value, cur = scheme();
  sel.innerHTML = `<option value="">Kies een programma…</option>` + CATS.map(([cat, title]) => {
    const list = catSchemes(cat).filter(x => x.id !== cur.id);
    return list.length ? `<optgroup label="${esc(title)}">${list.map(x => `<option value="${esc(x.id)}">${esc(x.name.replace(/^Programma: /, ""))}</option>`).join("")}</optgroup>` : "";
  }).join("");
  sel.value = keep && findScheme(keep) ? keep : "";
  const p = sel.value && findScheme(sel.value), box = $("addSubs");
  if (!p){ box.innerHTML = ""; return; }
  box.innerHTML = p.days.map((d, i) => {
    const ex = exercisesFor(p, i), open = addProgOpen === i;
    return `<div class="add-sub"><div class="add-sub-head"><button type="button" class="sub-toggle" data-sub="${i}" aria-expanded="${open}"><span aria-hidden="true">${open ? "▾" : "▸"}</span> ${esc(d.name)} <small>(${ex.length})</small></button>
      <button type="button" class="ghost-sm" data-all="${i}">+ Alles</button></div>
      ${open ? `<div class="chips">${ex.map((x, j) => `<button type="button" class="chip" data-one="${i}:${j}" translate="no">+ ${esc(x[0])}</button>`).join("")}</div>` : ""}</div>`;
  }).join("");
  box.querySelectorAll("[data-sub]").forEach(b => b.onclick = () => { addProgOpen = addProgOpen === +b.dataset.sub ? null : +b.dataset.sub; renderAddProg(); });
  box.querySelectorAll("[data-all]").forEach(b => b.onclick = () => { const i = +b.dataset.all; addItems(exercisesFor(p, i), p.days[i].name); });
  box.querySelectorAll("[data-one]").forEach(b => b.onclick = () => { const [i, j] = b.dataset.one.split(":").map(Number), x = exercisesFor(p, i)[j]; addItems([x], x[0]); });
}

// The exercise list to add from: every exercise in the app, grouped by category and alphabetical per group.
const ADD_GROUPS = [["push", "Duwen: borst, schouders, triceps"], ["pull", "Trekken: rug, biceps"], ["legs", "Benen en billen"], ["core", "Core"],
  ["cardio", "Cardio"], ["class", "Groepslessen en wedstrijd"], ["mobility", "Mobiliteit en stretchen"], ["yoga", "Yoga"], ["kine", "Kinetherapie"], ["mind", "Meditatie en ademhaling"]].filter(g => KINE_ON || g[0] !== "kine");
function exerciseCatalog(){
  const cat = new Map();
  const put = (n, g) => { if (n && !cat.has(n)) cat.set(n, g); };
  SCHEMES.filter(kineOffer).forEach(sc => sc.days.forEach(d => d.ex.forEach(e => {
    const g = sc.kine ? "kine" : sc.mind ? "mind" : e[5] === "cardio" ? (sc.cls ? "class" : "cardio") : e[4] === "kine" ? "kine" : e[4] === "mind" ? "mind" : e[4];
    put(e[0], g);
  })));
  LIB.forEach(x => put(x[0], x[1]));
  return cat;
}
// Search text for one exercise: its name, Dutch label, description and muscles, so typing a body part
// (bv. "borst") or a word from the name (bv. "curl") both find it, in whichever language is shown.
const normSearch = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ı/g, "i");
function addNameHaystack(n, label){
  const desc = exDesc(n), mus = MUSCLES[n] ? MUSCLES[n][0].concat(MUSCLES[n][1]) : [];
  return normSearch([n, label, tr(desc), ...mus.map(m => tr(m))].join(" "));
}
let addCatalogLang = null, addCatalog = [];
function buildAddCatalog(){
  addCatalogLang = lang;
  const cat = exerciseCatalog(), label = n => tr(NL[n] ? NL[n][0] : n);
  addCatalog = [...cat].map(([n, g]) => { const l = label(n); return { n, g, label: l, hay: addNameHaystack(n, l) }; });
}
// The exercise picker: a search field (or your own name), the two figures to tap a muscle on, and category chips.
// Each has its own list you tap to add. The chip starts on the category most of the day's exercises are in.
// Used twice: Oefeningen aanpassen (`addPicker`, markup in the page) and a new routine (`nsPicker`, markup from `pickerHtml`).
const ADD_CATS = { push: "Duwen", pull: "Trekken", legs: "Benen", core: "Core", cardio: "Cardio", class: "Les", mobility: "Mobiliteit", yoga: "Yoga", ...(KINE_ON ? { kine: "Kine" } : {}), mind: "Meditatie" };
const ADD_SHOWN = 2, ADD_FOUND = 5;   // rows before "Toon meer": under the figures and the chips, and when you search
// `pre` = start of the ids; day() = which day it adds to, items() = that day's exercises, first() = category for an empty day.
const makePicker = (pre, o) => Object.assign({ el: id => $(pre + id), cat: "", at: "", all: false, mus: "", musAll: false, foundAll: "" }, o);
const addPicker = makePicker("add", { day: () => dayKey(scheme(), view.day), items: () => dayItems(), first: () => "push", add: n => quickAdd(n), remove: n => removeByName(n) });
// Folding "Kies per spier" or "Kies per categorie" is remembered on this device, for both places.
const addFold = lsGet("ppl.addFold", {});
function wirePickerFolds(p){
  ["ByMus", "ByCat"].forEach(id => {
    const el = p.el(id), key = "add" + id;
    el.open = !addFold[key];
    el.addEventListener("toggle", () => {
      const shut = !el.open; if (!!addFold[key] === shut) return;
      addFold[key] = shut; lsSet("ppl.addFold", addFold);
      if (!shut) renderPickerList(p);   // brings the chosen category into sight
    });
  });
}
wirePickerFolds(addPicker);
// The same markup as #addForm in the page, for a second place.
const pickerHtml = pre => `<input class="add-search" id="${pre}Name" type="search" autocomplete="off" placeholder="Zoek of typ een oefening, bv. borst, curl" aria-label="Oefening zoeken in bibliotheek">
  <div class="add-name-list" id="${pre}Found" translate="no" hidden></div>
  <button class="save add-btn" type="button" id="${pre}OwnBtn" translate="no" hidden></button>
  <details class="add-fold" id="${pre}ByMus" open>
    <summary>Kies per spier ${proTag("muscle")}<span class="chev" aria-hidden="true">▾</span></summary>
    <div class="bodymap add-map" id="${pre}Map"></div>
    <p class="bm-info" id="${pre}MusInfo" aria-live="polite"></p>
    <div class="add-name-list" id="${pre}MusList" translate="no"></div>
  </details>
  <details class="add-fold" id="${pre}ByCat" open>
    <summary>Kies per categorie <span class="chev" aria-hidden="true">▾</span></summary>
    <div class="add-cats" id="${pre}Cats" role="group" aria-label="Categorie" translate="no"></div>
    <div class="add-name-list" id="${pre}NameList" translate="no"></div>
  </details>`;
function dayCategory(p){
  const n = {};
  p.items().forEach(x => { const it = addCatalog.find(a => a.n === x[0]), g = it ? it.g : x[4]; if (ADD_CATS[g]) n[g] = (n[g] || 0) + 1; });
  return Object.keys(n).sort((a, b) => n[b] - n[a])[0] || p.first();
}
// How an exercise trains a muscle of the figure: 2 = mainly, 1 = also, 0 = not. "Schouders" counts for all three heads.
const ADD_TENDON = { "Achillespees": "Kuiten", "Patellapees": "Quadriceps" };
function trainsMuscle(n, g){
  const hit = m => { const x = muscleGroup(m); return (ADD_TENDON[x] || x) === g || (x === "Schouders" && BM_SHOULDERS.has(g)); };
  const m = MUSCLES[n]; return !m ? 0 : m[0].some(hit) ? 2 : m[1].some(hit) ? 1 : 0;
}
// Every exercise for a muscle: those that mainly train it first, and strength before cardio, stretches and rehab.
function exercisesForMuscle(g){
  if (addCatalogLang !== lang) buildAddCatalog();
  const strength = it => ["push", "pull", "legs", "core"].includes(it.g) ? 1 : 0;
  return addCatalog.map(it => ({ it, w: trainsMuscle(it.n, g) })).filter(x => x.w)
    .sort((a, b) => b.w - a.w || strength(b.it) - strength(a.it) || a.it.label.localeCompare(b.it.label, LOC())).map(x => x.it);
}
// One list of exercises to add (or take off again); past `max` rows the rest sits behind "Toon meer". `also` = the muscle you tapped.
function addList(p, box, found, max, all, setAll, also){
  const on = new Set(p.items().map(x => x[0].toLowerCase())), shown = all ? found : found.slice(0, max);
  box.innerHTML = shown.map(it => {
    const has = on.has(it.n.toLowerCase()), mus = MUSCLES[it.n] ? MUSCLES[it.n][0].map(m => tr(m)).join(", ") : "";
    const sub = mus + (also && trainsMuscle(it.n, also) === 1 ? ` · ${tr("ook")} ${tr(also)}` : "");
    return `<button type="button" class="add-hit${has ? " on" : ""}" ${has ? `data-del="${esc(it.n)}" aria-label="${esc(tr(`Verwijder ${it.label} van deze dag`))}"` : `data-add="${esc(it.n)}"`}><span><b>${esc(it.label)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</span><i aria-hidden="true">${has ? "−" : "+"}</i></button>`;
  }).join("") + (found.length > max ? `<button type="button" class="reset add-all" data-more>${esc(tr(all ? "Minder tonen" : `Toon meer (${found.length - max})`))}</button>` : "")
    + (found.length ? "" : `<p class="note">${esc(tr("Niets gevonden."))}</p>`);
  box.querySelectorAll("[data-add]").forEach(b => b.onclick = () => p.add(b.dataset.add));
  box.querySelectorAll("[data-del]").forEach(b => b.onclick = () => p.remove(b.dataset.del));
  const more = box.querySelector("[data-more]");
  if (more) more.onclick = () => { setAll(!all); renderPickerList(p); };
}
// The two figures: tap a muscle for its exercises, tap it again to let go.
function renderAddMuscles(p){
  const map = p.el("Map");
  map.innerHTML = bodyMapSvg({}, true);
  markMuscle(map, p.mus);
  map.querySelectorAll("svg [data-g]").forEach(el => el.addEventListener("click", () => {
    p.mus = p.mus === el.dataset.g ? "" : el.dataset.g; p.musAll = false; renderAddMuscles(p);
  }));
  const found = p.mus ? exercisesForMuscle(p.mus) : [];
  p.el("MusInfo").innerHTML = p.mus ? `<b>${esc(p.mus)}</b> · <span>${found.length} oefeningen</span>` : "Tik op een spier om er oefeningen voor te kiezen.";
  p.el("MusList").hidden = !p.mus;
  if (p.mus) addList(p, p.el("MusList"), found, ADD_SHOWN, p.musAll, v => p.musAll = v, p.mus);
}
function renderAddNameList(){ renderPickerList(addPicker); }
function renderPickerList(p){
  const val = p.el("Name").value.trim(), q = normSearch(val), byLabel = (a, b) => a.label.localeCompare(b.label, LOC());
  if (addCatalogLang !== lang) buildAddCatalog();
  const at = p.day();
  if (p.at !== at){ p.at = at; p.cat = dayCategory(p); p.all = false; p.mus = ""; p.musAll = false; }
  // Typing searches every category; the figures and the chips step aside until the field is empty again.
  ["ByMus", "ByCat"].forEach(id => { p.el(id).open = !addFold["add" + id]; });   // folded in the other place
  p.el("Found").hidden = !q; p.el("ByMus").hidden = p.el("ByCat").hidden = !!q;
  if (q) addList(p, p.el("Found"), addCatalog.filter(it => it.hay.includes(q)).sort(byLabel), ADD_FOUND, p.foundAll === q, v => p.foundAll = v ? q : "");
  else {
    renderAddMuscles(p);
    const row = p.el("Cats");
    row.innerHTML = ADD_GROUPS.filter(([g]) => addCatalog.some(it => it.g === g))
      .map(([g]) => `<button type="button" class="chip" data-cat="${g}" aria-pressed="${g === p.cat}">${esc(tr(ADD_CATS[g]))}</button>`).join("");
    row.querySelectorAll("[data-cat]").forEach(b => b.onclick = () => { p.cat = b.dataset.cat; p.all = false; renderPickerList(p); });
    // The row scrolls sideways: keep the chosen category in sight.
    const cur = row.querySelector('[aria-pressed="true"]');
    if (cur){ const r = row.getBoundingClientRect(), c = cur.getBoundingClientRect(); if (c.left < r.left || c.right > r.right) row.scrollLeft += c.left - r.left; }
    addList(p, p.el("NameList"), addCatalog.filter(it => it.g === p.cat).sort(byLabel), ADD_SHOWN, p.all, v => p.all = v);
  }
  const own = p.el("OwnBtn");
  own.hidden = !val || addCatalog.some(it => it.n.toLowerCase() === val.toLowerCase() || it.label.toLowerCase() === val.toLowerCase());
  own.textContent = tr(`“${val}” als eigen oefening toevoegen`);
}
// Tapping an exercise of this day in the list takes it off the day again, standard ones too.
function removeByName(n){
  const sn = takeSnapshot(), lo = n.toLowerCase();
  changeDay(scheme(), view.day, list => list.filter(x => x[0].toLowerCase() !== lo));
  undoToast("Oefening verwijderd van deze dag", sn);
  renderExercises();
}
// "Terug naar standaardroutine": every day of this scheme as it came, without your own changes.
function resetScheme(){
  const s = scheme(), sn = takeSnapshot();
  // Days of the schemes this one replaced go too, or carryOverOldSchemes would bring your changes back.
  const ids = [s.id].concat(Object.keys(OLD_SCHEMES).filter(from => OLD_SCHEMES[from].to === s.id));
  const keys = Object.keys(layouts).filter(k => ids.some(id => k.startsWith(id + ":")));
  if (!keys.length){ toast("Deze routine is al standaard"); return; }
  layouts = Object.assign({}, layouts); keys.forEach(k => delete layouts[k]);
  saveLayouts(); renderExercises();
  undoToast("Routine staat terug op standaard", sn);
}
$("resetScheme").onclick = resetScheme;
// Fill the add form with the usual sets/reps when you pick a known exercise.
function prefillKnown(){
  const name = $("addName").value.trim().toLowerCase();
  for (const s of SCHEMES) for (const d of s.days) for (const x of d.ex){
    if (x[0].toLowerCase() === name){ [, $("addSets").value, $("addReps").value, $("addRest").value, $("addType").value] = x; $("addMode").value = x[5] || ""; return; }
  }
  const l = LIB.find(x => x[0].toLowerCase() === name);
  if (l){ $("addType").value = l[1]; $("addMode").value = l[2]; $("addSets").value = l[4]; $("addReps").value = l[5]; $("addRest").value = l[6]; }
}

// The scheme picker ("Wissel"): your own order; in the first category some schemes (by default the programs) sit behind "⋯".
let pickOpen = false, pickCat = "", moreOpen = false, orderEditing = false, orderCat = "";
// Schemes that are new since you last arranged them start behind "More" when they are programs or classes.
const SCHEMES_BEFORE_CLASSES = ["pp2", "ppl", "ul", "ppab2", "core", "prog-beginner", "prog-phul", "prog-531", "cardio", "mobility", "yoga"];
// Yoga moved to the group classes: once also for people who already arranged their schemes.
if (prefs.schemeMore && !prefs.schemeMore.includes("yoga") && !prefs.yogaClass){ prefs.schemeMore = prefs.schemeMore.concat(["yoga"]); prefs.yogaClass = true; }
// A rehab program you still follow is never behind it.
const schemeMore = () => {
  const mine = id => !KINE_ON && /^kine-/.test(id), def = allSchemes().filter(s => (s.program || s.more) && !mine(s.id)).map(s => s.id);
  if (!prefs.schemeMore) return def;
  const known = prefs.schemeKnown || SCHEMES_BEFORE_CLASSES;
  return prefs.schemeMore.filter(id => !mine(id)).concat(def.filter(id => !known.includes(id) && !prefs.schemeMore.includes(id)));
};
// A rehab program only shows for who already follows it: active, started, in the week plan or in the log.
const kineMine = s => kineOffer(s) || view.scheme === s.id || !!(prefs.kine || {})[s.id] || Object.values((prefs.weekMap || {}).s || {}).some(v => v === s.id || slotId(v) === s.id)
  || Object.values(log).some(d => (d.days || []).some(l => [s.name, s.was].includes(splitLabel(l)[0])));
function orderedSchemes(){
  const all = allSchemes().filter(kineMine), order = prefs.schemeOrder || [];
  const known = order.map(id => all.find(s => s.id === id)).filter(Boolean);
  return known.concat(all.filter(s => !order.includes(s.id)));
}
// Uitleg per scheme: open the first time you pick it, closed after that; then it keeps what you chose.
const noteState = Object.assign(Object.fromEntries(lsGet("ppl.noteSeen", []).map(id => [id, false])), lsGet("ppl.noteState", {}));
let noteForce = null;
const noteIsOpen = id => noteForce === id || noteState[id] === true;
const schemeTitle = s => s.name.replace(/^Programma: /, "");
const catOf = s => s.cls ? "cls" : s.spt ? "spt" : s.crd ? "crd" : s.kine && KINE_ON ? "kine" : s.lv ? "lv" : s.mind ? "mind" : "";
function renderSchemes(){
  const cur = scheme();
  $("planName").textContent = schemeTitle(cur);
  const focusLines = cur.days.filter(d => d.focus).map(d => `<br><b>${esc(d.name)}</b>: <span>${esc(d.focus)}</span>` + (cur.id === "run" && RUN_KIND[d.name] ? runWhy({ name: d.name, min: d.ex[0][2] }) : "")).join("");
  $("schemeNote").innerHTML = esc(cur.note) + focusLines + (cur.kine ? `<br><small class="warn-t">${esc(KINE_NOTE)}</small>` : cur.lv ? `<br><small class="warn-t">${esc(LV_NOTE)}</small>` : cur.mind ? `<br><small class="warn-t">${esc(MIND_NOTE)}</small>` : "");
  const noteOpen = noteIsOpen(cur.id);
  $("schemeNote").hidden = !noteOpen;
  const ntg = $("noteToggle"); ntg.setAttribute("aria-expanded", noteOpen);
  ntg.onclick = () => { noteState[cur.id] = !noteOpen; noteForce = null; lsSet("ppl.noteState", noteState); renderSchemes(); };
  renderPicker();
  renderWmPick();
}
function setPicker(open){
  pickOpen = open; orderEditing = false; moreOpen = false;
  if (open){ pickCat = catOf(scheme()); $("pickSearch").value = ""; }
  renderSchemes();
}
function pickScheme(s){
  wmFreeze();
  const nx = nextDayIndex(s); view = { scheme: s.id, day: nx ? nx.idx : 0, home: homeFor(s) }; lsSet(LS_VIEW, view);
  noteForce = null; if (noteState[s.id] === undefined){ noteState[s.id] = false; noteForce = s.id; lsSet("ppl.noteState", noteState); }
  $("newScheme").hidden = true; pickOpen = false; orderEditing = false; wmPickFor = s.id; render();
}
function renderPicker(){
  $("picker").hidden = !pickOpen;
  const tg = $("pickToggle"); tg.setAttribute("aria-expanded", pickOpen); tg.textContent = pickOpen ? "Sluiten" : "Wissel";
  renderSchemeOrder();
  if (!pickOpen) return;
  const q = normSearch($("pickSearch").value.trim()), cur = scheme();
  const cats = $("pickCats"); cats.innerHTML = "";
  PICK_CATS.forEach(([k, label]) => {
    const b = document.createElement("button");
    b.className = "chip"; b.type = "button"; b.textContent = label;
    b.setAttribute("aria-pressed", !q && k === pickCat);
    b.onclick = () => { pickCat = k; moreOpen = false; orderEditing = false; $("pickSearch").value = ""; renderPicker(); };
    cats.appendChild(b);
  });
  const box = $("schemes"); box.innerHTML = "";
  box.hidden = orderEditing;
  if (orderEditing) return;
  // searching looks through every category; without a search you see one category
  let list = q ? orderedSchemes().filter(s => normSearch(schemeTitle(s) + " " + tr(schemeTitle(s))).includes(q)) : catSchemes(pickCat);
  let rest = 0;
  if (!q && !pickCat && !moreOpen){
    const more = schemeMore(), shown = list.filter(s => !more.includes(s.id) || s.id === cur.id);
    rest = list.length - shown.length; list = shown;
  }
  // Stabiliteit and Kinetherapie: grouped by body region, your own programs first. A routine alone under its heading fills the row.
  const regs = pickCat === "lv" ? LV_REGIONS : KINE_REGIONS, byRegion = !q && (pickCat === "kine" || pickCat === "lv"), regOf = s => regs.findIndex(r => r[0] === s.reg);
  if (byRegion) list = list.slice().sort((a, b) => regOf(a) - regOf(b));
  list.forEach((s, at) => {
    if (byRegion && regOf(s) >= 0 && (!at || regOf(list[at - 1]) !== regOf(s))){
      const h = document.createElement("p"); h.className = "label pick-region"; h.textContent = regs[regOf(s)][1]; box.appendChild(h);
    }
    const b = document.createElement("button");
    b.className = "pick-card"; b.type = "button"; b.dataset.id = s.id;
    if (byRegion && list.filter(o => o.reg === s.reg).length === 1) b.classList.add("solo");
    b.setAttribute("aria-pressed", s.id === cur.id);
    const name = document.createElement("b"), days = document.createElement("small");
    name.textContent = schemeTitle(s); days.textContent = s.lv ? (lvState(s) ? `Niveau ${lvLevel(s) + 1} van ${s.days.length}` : `${s.days.length} niveaus`) : kineHas(s) ? (kineState(s) ? `Fase ${kinePhase(s) + 1} van ${s.days.length}` : `${s.days.length} fases`) : s.days.length === 1 ? "1 dag" : `${s.days.length} dagen`;
    b.append(name, days);
    b.onclick = () => pickScheme(s);
    box.appendChild(b);
  });
  if (rest){
    const b = document.createElement("button");
    b.className = "pick-card pick-more"; b.type = "button"; b.textContent = `⋯ (${rest})`;
    b.setAttribute("aria-label", `Nog ${rest} routines tonen`);
    b.onclick = () => { moreOpen = true; renderPicker(); };
    box.appendChild(b);
  }
  if (!list.length && !rest){ const p = document.createElement("p"); p.className = "note"; p.textContent = "Niets gevonden."; box.appendChild(p); }
}
// The main categories: schemes, group classes, sport, cardio, stability, physio (only when KINE_ON; otherwise a program you still follow is under Schema) and meditation
const catShown = c => c[0] !== "kine" || KINE_ON;
const CATS = [["", "Schema"], ["cls", "Groepslessen en wedstrijd"], ["spt", "Sport"], ["crd", "Cardio"], ["lv", "Mobiliteit en stabiliteit"], ["kine", "Kinetherapie en blessures"], ["mind", "Meditatie en ademhaling"]].filter(catShown);
const PICK_CATS = [["", "Schema"], ["cls", "Groepslessen"], ["spt", "Sport"], ["crd", "Cardio"], ["lv", "Stabiliteit"], ["kine", "Kinetherapie"], ["mind", "Meditatie"]].filter(catShown);
const inCat = (s, cat) => cat ? !!s[cat] : !(s.kine && KINE_ON) && !s.lv && !s.mind && !s.cls && !s.crd && !s.spt;
const CLASS_FIRST = ["hyrox", "crossfit", "yoga"];
function catSchemes(cat){
  const list = orderedSchemes().filter(s => inCat(s, cat));
  if (cat !== "cls" || prefs.clsOrdered) return list;
  const rank = s => { const i = CLASS_FIRST.indexOf(s.id); return i < 0 ? CLASS_FIRST.length : i; };
  return list.sort((a, b) => rank(a) - rank(b));
}
function renderSchemeOrder(){
  const panel = $("schemeOrder");
  $("orderScheme").setAttribute("aria-expanded", orderEditing);
  panel.hidden = !orderEditing;
  if (!orderEditing) return;
  const cat = orderCat, list = catSchemes(cat), more = schemeMore(), main = !cat;
  panel.innerHTML = `<p class="label">${esc(CATS.find(c => c[0] === cat)[1])}</p><p class="note">${main ? "Zet je routines in de volgorde die je wil. Wat niet op twee regels past, staat achter ⋯." : "Zet ze in de volgorde die je wil."}</p>` +
    list.map((s, i) => `<div class="ord-row${more.includes(s.id) ? " in-more" : ""}">
      <span class="ord-name">${esc(s.name.replace(/^Programma: /, ""))}${s.program ? ' <small>programma</small>' : ""}</span>
      <button type="button" data-o="up" data-i="${i}" ${i === 0 ? "disabled" : ""} aria-label="${esc(s.name)} omhoog">↑</button>
      <button type="button" data-o="down" data-i="${i}" ${i === list.length - 1 ? "disabled" : ""} aria-label="${esc(s.name)} omlaag">↓</button>
      ${main && kineOffer(s) ? `<button type="button" class="ord-more" data-o="more" data-i="${i}" aria-pressed="${more.includes(s.id)}">${more.includes(s.id) ? "Achter ⋯" : "Zichtbaar"}</button>` : ""}
    </div>`).join("") + `<button class="save" type="button" id="orderDone">Klaar</button>`;
  panel.querySelectorAll("[data-o]").forEach(b => b.onclick = () => {
    const i = +b.dataset.i, o = b.dataset.o;
    if (o === "up" || o === "down"){
      // swap within this category; the other categories keep their places
      const cids = list.map(s => s.id), j = o === "up" ? i - 1 : i + 1; [cids[i], cids[j]] = [cids[j], cids[i]];
      let n = 0; prefs.schemeOrder = orderedSchemes().map(s => inCat(s, cat) ? cids[n++] : s.id);
      if (cat === "cls") prefs.clsOrdered = true;
    } else {
      const m = schemeMore(), id = list[i].id;
      prefs.schemeMore = m.includes(id) ? m.filter(x => x !== id) : m.concat([id]);
      prefs.schemeKnown = allSchemes().map(x => x.id);
    }
    savePrefs(); renderPicker();
  });
  $("orderDone").onclick = () => { orderEditing = false; renderPicker(); };
}

// Combining schemes: after a day of one scheme an add-on can follow (e.g. Core after Push).
// When the add-on is done you go back to the scheme you came from, at its next day (Pull), unless you choose to stay.
const ADDON_IDS = ["core", "mobility", "yoga"];
const isAddon = s => ADDON_IDS.includes(s.id) || !!s.kine || !!s.lv || !!s.mind || !!s.crd;
const findScheme = id => allSchemes().find(x => x.id === id) || null;
const comboHome = () => view.home && view.home !== view.scheme ? findScheme(view.home) : null;
// With a fixed week schedule a day can hold a second scheme ("w.wd+" in weekMap.s), which comes after the first.
function wmExtra(iso){
  if (!wmOn() || !wmSlot(iso)) return null;
  const id = wmGet(wmWeek(iso), wdOf(iso) + "+");
  return id ? findScheme(id) : null;
}
function afterOf(s, i, iso = today()){
  const x = wmExtra(iso); if (x && x.id !== s.id) return x;
  const id = (prefs.after || {})[dayKey(s, i)]; return id && id !== s.id ? findScheme(id) : null;
}
// The day of a second training: Mobiliteit follows what you just did (after push, pull or legs; cardio counts as legs), others go on in turn.
function addonDay(x, s, i){
  if (x.id !== "mobility"){ const nx = nextDayIndex(x); return nx ? nx.idx : 0; }
  const n = s.days[i].name; return /^push/i.test(n) ? 0 : /^(pull|upper)/i.test(n) ? 1 : 2;
}
// The home scheme's next day; while you are busy with the add-on, today's home day already counts as done.
function nextHomeDay(h){
  const nx = nextDayIndex(h); if (!nx) return 0;
  return nx.date === today() && inWorkout() ? (nx.idx + 1) % h.days.length : nx.idx;
}
// Picking a scheme yourself: an add-on remembers where you came from, a main scheme starts fresh.
function homeFor(s){ const cur = scheme(); return !isAddon(s) ? undefined : isAddon(cur) ? view.home : cur.id; }
const sgOpen = new Set();   // "Voorstel" explanations you opened (folded by default)
document.addEventListener("toggle", e => { const d = e.target; if (d.classList && d.classList.contains("sg-why")) d.open ? sgOpen.add(d.dataset.sg) : sgOpen.delete(d.dataset.sg); }, true);
function renderCombo(){
  const box = $("combo"), s = scheme(), h = comboHome();
  if (h){
    box.innerHTML = `<p class="note">${esc(`Aanvulling bij ${h.name.replace(/^Programma: /, "")}.`)}</p>`;
    return;
  }
  box.innerHTML = "";
}

// A logged label ("Yoga · Yin (herstel)") belongs to a day, also under the day's old name.
// A renamed scheme keeps its old name in `was`, so days logged under that name still count.
const inScheme = (s, l) => l.startsWith(s.name + " · ") || (!!s.was && l.startsWith(s.was + " · "));
const dayLabelIs = (s, day, l) => [s.name, s.was].some(n => n && (l === n + " · " + day.name || (day.was || []).some(w => l === n + " · " + w)));
// Which day of this scheme comes next: the one after the day you trained last (or today's, if you trained today).
function nextDayIndex(s){
  const kp = s.lv ? lvLevel(s) : kinePhase(s);   // a rehab program stays on the phase you are in, a routine in levels on your level
  if (kp >= 0) return { idx: kp, last: s.days[kp].name, date: Object.keys(log).filter(d => log[d].days.some(l => inScheme(s, l))).sort().pop() || "" };
  for (const d of Object.keys(log).sort().reverse()){
    const labels = log[d].days.filter(l => inScheme(s, l));
    if (!labels.length) continue;
    const i = s.days.findIndex(x => dayLabelIs(s, x, labels[labels.length - 1]));
    if (i < 0) continue;
    return { idx: d === today() && inWorkout() || s.stay ? i : (i + 1) % s.days.length, last: s.days[i].name, date: d };
  }
  return null;
}

function renderDays(){
  const box = $("days"); box.innerHTML = "";
  const s = scheme(); if (view.day >= s.days.length) view.day = 0;
  box.hidden = s.days.length < 2;
  const nx = nextDayIndex(s);
  s.days.forEach((d,i) => {
    const b = document.createElement("button");
    b.className = "tab"; b.type = "button"; b.setAttribute("role","tab"); b.textContent = d.name;
    b.setAttribute("aria-selected", i === view.day);
    if (nx && nx.idx === i){ const m = document.createElement("small"); m.textContent = nx.date === today() && inWorkout() ? "bezig" : "aan de beurt"; b.appendChild(m); }
    b.onclick = () => { view.day = i; lsSet(LS_VIEW, view); render(); };
    box.appendChild(b);
  });
  const on = box.children[view.day];   // keep the chosen day in view when there are many
  if (on && box.scrollWidth > box.clientWidth) box.scrollLeft = on.offsetLeft - box.offsetLeft - (box.clientWidth - on.offsetWidth) / 2;
  renderKine();
  renderLevels();
  renderCombo();
}

