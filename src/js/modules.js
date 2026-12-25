// ---------- Analytics modules: collapse and drag to reorder ----------
function setupModules(){
  setupModulesIn("statsBody", "modOrder", "modClosed");
  setupModulesIn("planBody", "planOrder", "planClosed");
}
const STATS_CLOSED = ["week", "cal"], TODAY_CLOSED = [];
const STATS_CORE = ["progress", "advice", "overview", "body", "history"], STATS_OPEN = ["progress", "overview", "body"];
const statsClassic = () => !prefs.modNew && !!(prefs.modOrder || prefs.modClosed);
const statsLess = () => !statsClassic() && !prefs.modMore;
const statsIds = () => [...$("statsBody").querySelectorAll(".mod")].map(m => m.dataset.mod);
const closedDefault = boxId => boxId === "planBody" ? [] : boxId === "todayMods" ? TODAY_CLOSED
  : statsClassic() ? STATS_CLOSED.concat("milestones") : statsIds().filter(id => !STATS_OPEN.includes(id));
const markStatsNew = () => { if (!statsClassic()) prefs.modNew = true; };
const modShown = m => !m.hidden && !(m.classList.contains("mod-extra") && m.parentNode.classList.contains("mods-less"));
function setupModulesIn(boxId, orderKey, closedKey){
  const box = $(boxId);
  // Recovery per muscle and the week plan start folded; once also for lists you already arranged.
  // Week plan and calendar start folded under "Sets per muscle group"; once also for arranged Analytics.
  if (boxId === "statsBody" && !prefs.foldedV3){
    if (prefs[closedKey]) prefs[closedKey] = [...new Set(prefs[closedKey].concat(STATS_CLOSED))];
    if (prefs[orderKey]){ const o = prefs[orderKey].filter(x => x !== "week" && x !== "cal"), i = o.indexOf("muscles"); o.splice(i < 0 ? o.length : i + 1, 0, "week", "cal"); prefs[orderKey] = o; }
    prefs.foldedV3 = true; savePrefs();
  }
  if (boxId === "statsBody" && prefs[orderKey] && !prefs.orderV5){ prefs[orderKey] = prefs[orderKey].filter(x => x !== "history").concat(["history"]); prefs.orderV5 = true; savePrefs(); }
  if (boxId === "statsBody" && prefs[orderKey] && !prefs.orderV4){ prefs[orderKey] = ["muscles"].concat(prefs[orderKey].filter(x => x !== "muscles" && x !== "food"), ["food"]); prefs.orderV4 = true; savePrefs(); }
  if (boxId === "statsBody" && prefs[orderKey] && !prefs.orderV6){ const o = prefs[orderKey].filter(x => x !== "balance"); o.splice(Math.min(1, o.length), 0, "balance"); prefs[orderKey] = o; prefs.orderV6 = true; savePrefs(); }
  // Balans en voorstellen sits right under Vooruitgang; once also for an arranged Voortgang.
  if (boxId === "statsBody" && prefs[orderKey] && !prefs.orderV7){ const o = prefs[orderKey].filter(x => x !== "advice"); o.splice(o.indexOf("progress") + 1, 0, "advice"); prefs[orderKey] = o; prefs.orderV7 = true; savePrefs(); }
  if (boxId === "statsBody" && prefs[orderKey] && !prefs[orderKey].includes("food")){ const o = prefs[orderKey].slice(), i = o.indexOf("kcal"); o.splice(i < 0 ? 0 : i + 1, 0, "food"); prefs[orderKey] = o; savePrefs(); }
  if (boxId === "statsBody" && prefs[orderKey] && !prefs[orderKey].includes("recovery")){ const o = prefs[orderKey].slice(), i = o.indexOf("muscles"); o.splice(i < 0 ? 0 : i + 1, 0, "recovery"); prefs[orderKey] = o; savePrefs(); }
  // Milestones sit folded at the bottom; once also for arranged or folded Analytics.
  if (boxId === "statsBody" && !prefs.milestonesLast){
    if (prefs[orderKey]) prefs[orderKey] = prefs[orderKey].filter(x => x !== "milestones").concat(["milestones"]);
    if (prefs[closedKey]) prefs[closedKey] = [...new Set(prefs[closedKey].concat(["milestones"]))];
    prefs.milestonesLast = true; savePrefs();
  }
  // The tip of the day belongs at the bottom; once also for a Vandaag you arranged before.
  if (boxId === "todayMods" && prefs[orderKey] && !prefs.tipLast){ prefs[orderKey] = prefs[orderKey].filter(x => x !== "tip").concat(["tip"]); prefs.tipLast = true; savePrefs(); }
  // The challenge of the month sits right above the tip; once also for an arranged Vandaag, and again when it was not there while you arranged.
  if (boxId === "todayMods" && prefs[orderKey] && (!prefs.chalAboveTip || !prefs[orderKey].includes("chal"))){
    const o = prefs[orderKey].filter(x => x !== "chal"), i = o.indexOf("tip"); o.splice(i < 0 ? o.length : i, 0, "chal"); prefs[orderKey] = o; prefs.chalAboveTip = true; savePrefs();
  }
  // Trainingsdoel became a block of its own, right above Doelen; also in a Planning you arranged before.
  if (boxId === "planBody" && prefs[orderKey] && !prefs[orderKey].includes("traingoal")){
    const o = prefs[orderKey].slice(), i = o.indexOf("goals"); o.splice(i < 0 ? o.length : i, 0, "traingoal"); prefs[orderKey] = o; savePrefs();
  }
  // The running plan sits right under Weekplanning, where its runs show; once also for an arranged Planning.
  if (boxId === "planBody" && prefs[orderKey] && !prefs.raceUnderWeek){
    const o = prefs[orderKey].filter(x => x !== "race"); o.splice(o.indexOf("week") + 1, 0, "race"); prefs[orderKey] = o; prefs.raceUnderWeek = true; savePrefs();
  }
  const order = (prefs[orderKey] || (boxId === "statsBody" && !statsClassic() ? STATS_CORE.concat(statsIds().filter(id => !STATS_CORE.includes(id))) : [])).filter(id => box.querySelector(`.mod[data-mod="${id}"]`));
  order.forEach(id => box.appendChild(box.querySelector(`.mod[data-mod="${id}"]`)));
  const more = box.querySelector(".mod-more"); if (more) box.appendChild(more);
  const hint = box.querySelector(".mod-hint"); if (hint) box.appendChild(hint);
  if (boxId === "statsBody") renderStatsLess();
  box.querySelectorAll(".mod").forEach(m => {
    const id = m.dataset.mod, closed = (prefs[closedKey] || closedDefault(boxId)).includes(id);
    m.classList.toggle("closed", closed);
    const t = m.querySelector(".mod-toggle");
    t.setAttribute("aria-expanded", !closed);
    t.onclick = () => {
      const now = !m.classList.contains("closed");
      m.classList.toggle("closed", now); t.setAttribute("aria-expanded", !now);
      const cur = prefs[closedKey] || closedDefault(boxId);
      if (boxId === "statsBody") markStatsNew();
      prefs[closedKey] = cur.filter(x => x !== id).concat(now ? [id] : []);
      savePrefs();
      if (boxId === "statsBody") now ? renderJump() : renderStats();
    };
    wireModOrder(m, box, orderKey);
  });
}
// Show only the core blocks (new users) or all of them; the button under the blocks switches.
function renderStatsLess(){
  const box = $("statsBody"), less = statsLess(), btn = $("modMore");
  box.querySelectorAll(".mod").forEach(m => m.classList.toggle("mod-extra", !STATS_CORE.includes(m.dataset.mod)));
  box.classList.toggle("mods-less", less);
  btn.hidden = statsClassic();
  btn.textContent = less ? "Meer blokken tonen" : "Minder blokken tonen";
  btn.setAttribute("aria-expanded", !less);
}
$("modMore").onclick = () => {
  markStatsNew(); prefs.modMore = statsLess(); savePrefs(); renderStatsLess();
  jumpSig = ""; prefs.modMore ? renderStats() : renderJump();
};
function saveModOrder(box, orderKey){ if (box.id === "statsBody") markStatsNew(); prefs[orderKey] = [...box.querySelectorAll(".mod")].map(m => m.dataset.mod); savePrefs(); if (box.id === "statsBody") renderJump(); }
// Tap the stacked-chevron button to reveal a separate up and down arrow; each swaps the module
// with its visible neighbour in that direction. Collapses back to the single button after a move.
function wireModOrder(m, box, orderKey){
  const toggle = m.querySelector(".mod-order-toggle"), up = m.querySelector(".mod-up"), down = m.querySelector(".mod-down");
  if (!toggle) return;
  const visible = () => [...box.querySelectorAll(".mod")].filter(modShown);
  const refresh = () => { const vis = visible(), i = vis.indexOf(m); up.disabled = i <= 0; down.disabled = i < 0 || i === vis.length - 1; };
  const collapse = () => { toggle.hidden = false; up.hidden = true; down.hidden = true; };
  toggle.onclick = () => { toggle.hidden = true; up.hidden = false; down.hidden = false; refresh(); };
  up.onclick = () => {
    const vis = visible(), sib = vis[vis.indexOf(m) - 1]; if (!sib) return;
    box.insertBefore(m, sib); saveModOrder(box, orderKey); collapse(); toggle.focus();
  };
  down.onclick = () => {
    const vis = visible(), sib = vis[vis.indexOf(m) + 1]; if (!sib) return;
    box.insertBefore(sib, m); saveModOrder(box, orderKey); collapse(); toggle.focus();
  };
  collapse();
}

// Analytics jump row: one chip per visible block, in your order. A tap opens the block and scrolls to it;
// the chip of the block you are reading lights up. The first chip folds all blocks in or out.
let jumpSig = "", jumpLock = "";
const nlText = el => [...el.childNodes].map(n => n.nodeType === 3 ? (trOrig.has(n) ? trOrig.get(n) : n.nodeValue) : nlText(n)).join("");
const statsMods = () => [...$("statsBody").querySelectorAll(".mod")].filter(modShown);
function renderJump(){
  const mods = statsMods(), open = mods.some(m => !m.classList.contains("closed"));
  const sig = open + "|" + mods.map(m => m.dataset.mod).join(",");
  if (sig === jumpSig) return;
  jumpSig = sig;
  $("statsJump").innerHTML = `<button type="button" class="chip jump-all" data-all="${open ? "close" : "open"}">${open ? "Alles dicht" : "Alles open"}</button>` +
    mods.map(m => `<button type="button" class="chip" data-to="${esc(m.dataset.mod)}">${esc(nlText(m.querySelector("h2")).trim())}</button>`).join("");
  trackJump();
}
function headerOffset(){ const top = document.querySelector(".top"); return top ? (parseFloat(getComputedStyle(top).top) || 0) + top.offsetHeight + 10 : 10; }
function setAllMods(closed){
  const mods = statsMods();
  mods.forEach(m => { m.classList.toggle("closed", closed); m.querySelector(".mod-toggle").setAttribute("aria-expanded", !closed); });
  markStatsNew();
  const ids = mods.map(m => m.dataset.mod), cur = (prefs.modClosed || closedDefault("statsBody")).filter(x => !ids.includes(x));
  prefs.modClosed = closed ? cur.concat(ids) : cur; savePrefs();
  jumpLock = ""; closed ? renderJump() : renderStats();
}
function jumpToMod(id){
  const m = $("statsBody").querySelector(`.mod[data-mod="${CSS.escape(id)}"]`); if (!m) return;
  if (m.classList.contains("closed")) m.querySelector(".mod-toggle").click();
  jumpLock = id; trackJump();
  requestAnimationFrame(() => window.scrollTo({ top: Math.max(0, m.getBoundingClientRect().top + window.scrollY - headerOffset()), behavior: reduceMotion ? "auto" : "smooth" }));
}
function trackJump(){
  if (page !== "stats") return;
  const bar = $("statsJump"), off = headerOffset() + 30, mods = statsMods();
  let id = jumpLock;
  if (!id){ const seen = mods.filter(m => m.getBoundingClientRect().top <= off); id = (seen.length ? seen[seen.length - 1] : mods[0] || {dataset: {}}).dataset.mod; }
  bar.querySelectorAll("[data-to]").forEach(b => {
    const on = b.dataset.to === id;
    if (on === (b.getAttribute("aria-current") === "true")) return;
    if (!on){ b.removeAttribute("aria-current"); return; }
    b.setAttribute("aria-current", "true");
    const r = b.getBoundingClientRect(), br = bar.getBoundingClientRect();   // centre the chip, also right-to-left
    bar.scrollTo({ left: bar.scrollLeft + (r.left + r.right - br.left - br.right) / 2, behavior: reduceMotion ? "auto" : "smooth" });
  });
}
$("statsJump").onclick = e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.all) setAllMods(b.dataset.all === "close"); else jumpToMod(b.dataset.to);
};
let jumpFrame = 0;
addEventListener("scroll", () => { if (page === "stats" && !jumpFrame) jumpFrame = requestAnimationFrame(() => { jumpFrame = 0; trackJump(); }); }, { passive: true });
["touchstart", "wheel", "keydown"].forEach(t => addEventListener(t, e => { if (jumpLock && !(e.target.closest && e.target.closest("#statsJump"))) jumpLock = ""; }, { passive: true }));
function renderBodyWeight(){
  const entries = Object.entries(prefs.body || {}).sort((a, b) => a[0] < b[0] ? -1 : 1);
  const last = entries.slice(-5).reverse();
  $("bwInput").placeholder = entries.length ? fmt(toU(entries[entries.length - 1][1])) : (isLb() ? "Bv. 173" : "Bv. 78,5");
  $("bwUnit").textContent = U();
  $("bwList").innerHTML = last.map(([d, w]) => `<span class="set-pill"><span><span>${esc(relDate(d))}</span>: ${fw(w)}</span><button type="button" data-bw="${esc(d)}" aria-label="Verwijder gewicht van ${esc(shortDate(d))}">×</button></span>`).join("")
    + (entries.length ? "" : `<p class="note">Weeg jezelf bij voorkeur op hetzelfde moment, bv. 's ochtends voor het ontbijt.</p>`);
  $("bwList").querySelectorAll("[data-bw]").forEach(b => b.onclick = () => {
    const sn = takeSnapshot(); prefs.body = Object.assign({}, prefs.body); delete prefs.body[b.dataset.bw]; savePrefs(); renderBodyWeight(); undoToast("Gewicht verwijderd", sn);
  });
  renderBodyChart(); renderPhys();
}
// Waist: one measurement per day in cm, like your weight. Before this it was one number in the profile.
const waistUnit = () => prefs.waistUnit === "in" || (!prefs.waistUnit && isLb()) ? "in" : "cm";
const toWaist = cm => waistUnit() === "in" ? cm / 2.54 : cm;
function waistLog(){
  const pr = prefs.profile || {};
  return prefs.waist || (pr.waist ? { [pr.waistSet || today()]: pr.waist } : {});
}
function latestWaist(){ const e = Object.entries(waistLog()).sort((a, b) => a[0] < b[0] ? -1 : 1).pop(); return e ? e[1] : undefined; }
function renderWaist(){
  const entries = Object.entries(waistLog()).sort((a, b) => a[0] < b[0] ? -1 : 1), wu = waistUnit();
  $("pWaist").placeholder = entries.length ? physFmt("tw", toWaist(entries[entries.length - 1][1]), true) : "Bv. 85";
  $("waistU").textContent = wu === "in" ? "inch" : "cm";
  $("pWaistUnit").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === wu));
  $("waistList").innerHTML = entries.slice(-5).reverse().map(([d, cm]) => `<span class="set-pill"><span><span>${esc(relDate(d))}</span>: ${esc(physFmt("tw", toWaist(cm)))}</span><button type="button" data-wst="${esc(d)}" aria-label="Verwijder tailleomtrek van ${esc(shortDate(d))}">×</button></span>`).join("");
  $("waistList").querySelectorAll("[data-wst]").forEach(b => b.onclick = () => {
    const sn = takeSnapshot(); prefs.waist = Object.assign({}, waistLog()); delete prefs.waist[b.dataset.wst]; clearProfileWaist(); savePrefs(); renderBodyChart(); renderProfile(); demoRefit(); undoToast("Tailleomtrek verwijderd", sn);
  });
}
function clearProfileWaist(){ prefs.profile = Object.assign({}, prefs.profile, { waist: undefined, waistSet: undefined }); }

