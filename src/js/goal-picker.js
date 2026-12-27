// ---------- Picking what a goal is about: like the scheme picker, with categories, subgroups and a search field ----------
// Categories: general, the exercise categories of "Oefening toevoegen" (ADD_CATS), then cardio.
const GOAL_CATS = [["gen", "Algemeen"], ["push", ADD_CATS.push], ["pull", ADD_CATS.pull], ["legs", ADD_CATS.legs], ["core", ADD_CATS.core], ["cardio", ADD_CATS.cardio],
  ["class", ADD_CATS.class], ["mobility", ADD_CATS.mobility], ["yoga", ADD_CATS.yoga], ["kine", ADD_CATS.kine], ["mind", ADD_CATS.mind]].filter(c => c[1]);
const GOAL_SHOWN = 4;   // cards per subgroup before "⋯"
let gPickOpen = null, gCat = "gen", gMore = new Set();   // gPickOpen null: open as long as nothing is chosen
const cardioSub = n => /wandel/i.test(n) ? "Wandelen" : /lop|loop/i.test(n) && n !== "Traploper" ? "Lopen" : /zwem/i.test(n) ? "Zwemmen" : /fiets|spinning|air bike/i.test(n) ? "Fietsen" : "Toestellen";
// Every possible goal as {n: stored name, c: category, s: subgroup, label, sub: small text}; what you logged comes first.
function goalChoices(){
  const logged = new Set(Object.values(log).flatMap(d => Object.values(d.ex).map(e => e.name).concat((d.cardio || []).map(c => c.type))));
  const list = [{ n: "__body", c: "gen", s: "", sub: "Streefgewicht" }, { n: "__freq", c: "gen", s: "", sub: "Gemiddeld over de laatste 4 weken." }]
    .concat(Object.keys(RACES).map(n => ({ n, c: "gen", s: "Wedstrijd", sub: "Loopschema" })), CARDIO_TYPES.map(t => ({ n: t[0], c: "cardio", s: cardioSub(t[0]), sub: t[1] })));
  const cat = exerciseCatalog();
  allSchemes().filter(kineOffer).forEach(sc => sc.days.forEach(d => d.ex.forEach(x => { if (!cat.has(x[0])) cat.set(x[0], x[4]); })));
  logged.forEach(n => { if (!cat.has(n)) cat.set(n, "core"); });
  cat.forEach((g, n) => {
    if (cardioType(n) || isStretch(n)) return;
    list.push({ n, c: ADD_CATS[g] ? g : "core", s: MUSCLES[n] ? muscleGroup(MUSCLES[n][0][0]) : "Overige", sub: NL[n] ? NL[n][0] : "" });
  });
  list.forEach(o => { o.label = goalLabel(o.n); o.logged = logged.has(o.n); if (o.sub === o.label) o.sub = ""; });
  return list.filter(o => o.logged).concat(list.filter(o => !o.logged));
}
function pickGoal(n){
  $("gEx").value = n; gPickOpen = false; $("gSearch").value = ""; $("gKg").value = ""; $("gV2").value = "";
  if (!RACES[n]) $("gDate").value = addDays(today(), 84);
  goalFormSync(); renderGoalPicker();
}
// Nothing chosen any more: after "Wissen" and once the goal is in your list.
function clearGoalPick(){
  ["gEx", "gSearch", "gKg", "gV2", "gDate"].forEach(id => { $(id).value = ""; });
  $("gType").dataset.for = ""; gPickOpen = false; gCat = "gen"; gMore = new Set();
}
function renderGoalPicker(){
  const cur = $("gEx").value, open = gPickOpen == null ? !cur : gPickOpen;
  $("gName").textContent = cur ? goalLabel(cur) : "Kies een doel";
  const tg = $("gPickToggle"); tg.setAttribute("aria-expanded", open); tg.textContent = open ? "Sluiten" : cur ? "Wissel" : "Kiezen";
  $("gClear").hidden = !cur;
  $("gPicker").hidden = !open; $("goalForm").hidden = !cur || open;
  if (!open) return;
  const all = goalChoices(), q = normSearch($("gSearch").value.trim());
  $("gCats").innerHTML = GOAL_CATS.filter(([k]) => all.some(o => o.c === k))
    .map(([k, label]) => `<button type="button" class="chip" data-gcat="${k}" aria-pressed="${!q && k === gCat}">${esc(label)}</button>`).join("");
  $("gCats").querySelectorAll("[data-gcat]").forEach(b => b.onclick = () => { gCat = b.dataset.gcat; gMore = new Set(); $("gSearch").value = ""; renderGoalPicker(); });
  // Searching looks through every category, also in the muscles; without a search you see one category.
  const list = all.filter(o => q ? (normSearch([tr(o.label), tr(o.sub), tr(o.s)].join(" ")) + " " + addNameHaystack(o.n, o.label)).includes(q) : o.c === gCat);
  const subs = new Map(); list.forEach(o => { if (!subs.has(o.s)) subs.set(o.s, []); subs.get(o.s).push(o); });
  // The subgroup you searched for first, then the big ones, "Overige" last; the general category keeps its own order.
  const hit = s => q && normSearch(tr(s)).includes(q) ? 1 : 0;
  const order = [...subs.keys()].sort((a, b) => hit(b) - hit(a) ||(a === "Overige") - (b === "Overige") || (!q && gCat === "gen" ? 0 : subs.get(b).length - subs.get(a).length));
  $("gGrid").innerHTML = order.map(s => {
    const items = subs.get(s), full = s === "" || s === "Wedstrijd" || gMore.has(s) || items.length <= GOAL_SHOWN, shown = full ? items : items.slice(0, GOAL_SHOWN - 1);
    return (s ? `<p class="label pick-region">${esc(s)}</p>` : "")
      + shown.map(o => `<button type="button" class="pick-card" data-gn="${esc(o.n)}" aria-pressed="${o.n === cur}"><b>${esc(o.label)}</b>${o.sub ? `<small>${esc(o.sub)}</small>` : ""}</button>`).join("")
      + (full ? "" : `<button type="button" class="pick-card pick-more" data-gmore="${esc(s)}" aria-label="${esc(`Nog ${items.length - shown.length} doelen tonen`)}">⋯ (${items.length - shown.length})</button>`);
  }).join("") || `<p class="note">Niets gevonden.</p>`;
  $("gGrid").querySelectorAll("[data-gn]").forEach(b => b.onclick = () => pickGoal(b.dataset.gn));
  $("gGrid").querySelectorAll("[data-gmore]").forEach(b => b.onclick = () => { gMore.add(b.dataset.gmore); renderGoalPicker(); });
}
$("gClear").onclick = () => { clearGoalPick(); renderGoals(); };
$("gPickToggle").onclick = () => { gPickOpen = $("gPicker").hidden; renderGoalPicker(); };
$("gSearch").addEventListener("input", () => { gMore = new Set(); renderGoalPicker(); });
