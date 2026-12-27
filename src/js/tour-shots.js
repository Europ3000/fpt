// ---------- Pictures in the full tour: real pieces of the app, drawn with sample data ----------
// A slide names a shot (<div class="shot" data-shot="…">). takeShot puts sample data in place of yours, lets the app draw itself, copies
// the piece and puts everything back, all before the next paint. So a picture always looks like the app of today, in your language and style.
// SHOTS: { go: prepares the app, el: what to copy, pins: what gets a number (in the order of the list under it), from/to: cut above/below; "^" before a pin: its number above the ring, for what has something beside it, h: at most this high }.
const shotW = () => innerWidth > 400 ? 440 : 366;   // the card as wide as on a phone; a wide window has other rules for the set fields
let shotDirty = false;   // the page behind the tour still shows the sample (shotsDone draws it again)
let shotNext = null;    // the sets on the practice card (renderTry)
const shotKept = {};   // [name + language] → the copy, so swiping back and forth is quick
// Nine weeks of Push / Pull with a run on Sunday, the last two days still to come.
function sampleData(sets){
  const t = today(), mon = weekOf(t), day = addDays, lg = {}, rec = {}, body = {}, pp = findScheme("pp2");
  const at = (d, m) => new Date(new Date(d + "T17:30").getTime() + m * 6e4).toISOString();
  const start = { "bench-press": 60, "barbell-row": 55, "back-squat": 75, "deadlift": 90, "overhead-press": 35 };
  let n = [...Array(70).keys()].filter(i => [0, 2, 4].includes(i % 7) && day(mon, i - 63) < t).length % 2;   // the last one was a Pull, so Push is next
  for (let w = 9; w >= 0; w--) [0, 2, 4].forEach(i => {
    const d = day(mon, i - 7 * w); if (d >= t) return;
    const at0 = n++ % 2, ex = {};
    pp.days[at0].ex.forEach((e, o) => {
      if (e[5]) return;
      const k = keyOf(e[0]), kg = Math.round(((start[k] || 14 + o * 3) * (1 + (9 - w) * .02)) / 2.5) * 2.5;
      ex[k] = { name: e[0], order: o, sets: [0, 1, 2].map(s => ({ w: kg, r: 10 - s, t: at(d, o * 9 + s * 3) })) };
      rec[k] = { best: Math.max(kg, (rec[k] || {}).best || 0), last: kg, date: at(d, o * 9) };
    });
    lg[d] = { date: d, days: [`${pp.name} · ${pp.days[at0].name}`], ex };
  });
  for (let w = 9; w >= 0; w--){
    const d = day(mon, 6 - 7 * w), km = 4 + (9 - w) * .5; if (d >= t) continue;
    lg[d] = { date: d, days: ["Lopen · Duurloop"], ex: {}, cardio: [{ type: "Lopen", min: Math.round(km * 6), km, kcal: Math.round(km * 72), t: at(d, 0) }] };
  }
  for (let i = 60; i >= 0; i -= 3) body[day(t, -i)] = Math.round((79 - (60 - i) * .035 + Math.sin(i) * .3) * 10) / 10;
  const now = Date.now(), first = pp.days[0].ex[0];
  if (sets === "all"){   // everything done, over the last hour
    const ex = {}; pp.days[0].ex.forEach((e, o) => { const k = keyOf(e[0]), kg = (rec[k] || { best: 20 }).best + (o < 2 ? 2.5 : 0); ex[k] = { name: e[0], order: o, sets: [0, 1, 2].map(j => ({ w: kg, r: 10 - j, t: new Date(now - (62 - o * 8 - j * 2) * 6e4).toISOString() })) }; });
    lg[t] = { date: t, days: [`${pp.name} · ${pp.days[0].name}`], ex };
  } else if (sets){
    delete lg[t];
    lg[t] = { date: t, days: [`${pp.name} · ${pp.days[0].name}`], ex: { [keyOf(first[0])]: { name: first[0], order: 0, sets: sets.map((s, i) => Object.assign({ t: new Date(now - (sets.length - i) * 12e4).toISOString() }, s)) } } };
  }
  return { log: lg, records: rec, prefs: { notes: {}, body, waist: { [day(t, -40)]: 88, [day(t, -2)]: 86 }, custom: [], deloadStart: "", deloadSnooze: day(t, 30), lang, unit: prefs.unit, mascot: prefs.mascot,
    trainGoal: "muscle", daysPerWeek: 3, planDays: [0, 2, 4], weekMap: { n: 1, start: day(mon, -63), s: { "0.0": "pp2:n", "0.2": "pp2:n", "0.4": "pp2:n", "0.4+": "core", "0.6": "run:n" } },
    profile: { birth: "1990-05-14", height: 178 }, sex: "man", trainer: { on: "str,run", at: day(mon, -63) }, modNew: true, modMore: true, chal: { [t.slice(0, 7)]: { n: 12, at: t } },
    goals: [{ name: pp.days[1].ex[0][0], type: "max", v: 85, date: day(t, 60) }, { name: "__body", type: "body", v: 75, start: 79, date: day(t, 70) }] } };
}
// Draw with the sample, run `fn`, put your own state back and draw that again.
function withSample(sets, fn){
  const was = { log, prefs, records, layouts, view, endedAt, skips, editing, page, pickOpen, pickCat, moreOpen, orderEditing, wmPickFor, focusOn, focusKey, statsEx, statsAll, recsOpen, ns, nsAt, newKind,
    selDate, selFrom, wkMonday, calMonth, wmTab, calOpen, pickMode, pickLog, pickRoutine, sessionOn, watchName, watchAt, noteForce, repPeriod, repWeek, logFilter };
  const hide = ["settings", "friends", "newScheme", "dayMore", "dayExtras", "dayRest", "finishPanel", "addPanel", "linksSec"].map(id => [$(id), $(id).hidden]);
  const wrap = document.querySelector(".wrap"), css = wrap.style.cssText, y = window.scrollY, foc = document.activeElement, shut = [...document.querySelectorAll(".wrap .mod.closed")], folds = Object.keys(FOLDS).map(id => [$(id), $(id).open]);
  const undo = [], keep = ["ppl.noteState", LS_VIEW].map(k => [k, localStorage.getItem(k)]);
  try {
    const d = sampleData(sets); log = d.log; records = d.records; prefs = d.prefs; layouts = {}; skips = {}; endedAt = "";
    view = { scheme: "pp2", day: 0 }; editing = pickOpen = moreOpen = orderEditing = statsAll = recsOpen = calOpen = sessionOn = false; pickCat = wmPickFor = ""; focusOn = true; focusKey = null; statsEx = "bench-press"; ns = null;
    selDate = today(); selFrom = "wk"; wkMonday = weekOf(today()); calMonth = today().slice(0, 7); wmTab = null; pickMode = "routine"; pickLog = pickRoutine = ""; noteForce = null; logFilter = "all"; repPeriod = "w"; repWeek = weekOf(today());
    wrap.style.cssText = `width:${shotW()}px;max-width:none`; shut.forEach(m => m.classList.remove("closed"));
    return fn(undo);
  } finally {
    ({ log, prefs, records, layouts, view, endedAt, skips, editing, page, pickOpen, pickCat, moreOpen, orderEditing, wmPickFor, focusOn, focusKey, statsEx, statsAll, recsOpen, ns, nsAt, newKind,
      selDate, selFrom, wkMonday, calMonth, wmTab, calOpen, pickMode, pickLog, pickRoutine, sessionOn, watchName, watchAt, noteForce, repPeriod, repWeek, logFilter } = was);
    undo.forEach(f => f()); wrap.style.cssText = css; shut.forEach(m => m.classList.add("closed")); lsSet(LS_PREFS, prefs);
    keep.forEach(([k, v]) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} });
    shotDirty = true;
    hide.forEach(([el, h]) => { el.hidden = h; }); folds.forEach(([el, o]) => { el.open = o; });
    window.scrollTo({ top: y, behavior: "instant" }); if (foc && foc !== document.activeElement && foc.focus) foc.focus({ preventScroll: true });
  }
}
// Your own page back on the screen: when the tour closes. Until then it lies behind the opening picture, and the film draws its own start.
function shotsDone(){ if (!shotDirty) return; shotDirty = false; render(); showPage(page); renderProfile(); renderSettings(); renderFriends(); }
const shotPage = p => () => { showPage(p); if (p === "train") render(); };
const shotMod = id => ({ go: shotPage(["trainer", "week", "race", "cal", "traingoal", "goals"].includes(id) ? "plan" : "stats"), el: () => document.querySelector(`.wrap .mod[data-mod="${id}"]`) });
const shotCard = () => $("exercises").querySelector(".ex");
const shotMap = id => c => { c.querySelector(`[data-id="${id}"]`).style.cssText = "max-height:230px;overflow:hidden"; };   // the upper half of the figures is enough
const shotFold = (id, open) => () => { $(open).hidden = false; Object.keys(FOLDS).forEach(k => { $(k).open = k === id; }); };
const shotNew = at => () => {
  shotPage("train")(); openNewScheme(""); nsStart("fb3"); ns.name = tr("Mijn routine"); nsAt = at;
  if (at === 2) ns.days[0].ex.splice(2);
  nsRender();
};
const SHOTS = {
  vandaag: { go: shotPage("today"), el: () => $("todayView").querySelector(".next-card"), pins: ["#startBtn"] },
  kaart: { go: shotPage("train"), el: shotCard, pins: [".ex-head", ".suggest", ".sr.head > :nth-child(2)", ".hows"] },
  sets: { sets: [{ w: 70, r: 10 }], go: shotPage("train"), el: shotCard, from: ".sets", to: ".acts", pins: ["^.rstep:nth-child(1) .field", "^.rstep:nth-child(2) .field", ".rstep:nth-child(1) .pill", "^.acts .save"] },
  oefenset: { live: true, go: shotPage("train"), el: shotCard, from: ".sets", to: ".acts" },
  rust: { go(){ $("restLabel").textContent = "Rust · Bench Press"; $("restTime").textContent = "1:24"; }, el: () => $("restBar"), pins: ["#restTime", "^#restPlus", "^#restStop"] },
  uitleg: { go: shotPage("train"), el: shotCard, from: ".hows", ready: c => { c.querySelector(".demo-how").open = true; c.querySelector(".muscles").hidden = true; }, h: 470, pins: [".demo-how > summary"] },
  spiergroep: { go: shotPage("train"), el: shotCard, from: ".hows", ready: c => { c.querySelector(".demo-how").hidden = true; c.querySelector(".muscles").open = true; }, pins: [".muscles > summary", ".mus:nth-of-type(1)", ".mus:nth-of-type(2)"] },
  ruilen: { go(){ shotPage("train")(); shotCard().querySelector("[data-swap]").click(); }, el: shotCard, from: ".acts", to: ".swap-box .lib-hit:nth-of-type(3)", pins: ["^[data-swap]", ".swap-box .lib-hit"] },
  opties: { go(){ shotPage("train")(); setDayMore(true); }, el: () => document.querySelector(".plan-card"), from: ".day-btns", h: 330, pins: ["^#moreBtn", "#extraToggle", "#restToggle", "#focusToggle"] },
  einde: { sets: "all", go(){ shotPage("train")(); finishWorkout(); }, el: () => $("finishPanel"), h: 420 },
  wissel: { go(){ shotPage("train")(); setPicker(true); }, el: () => document.querySelector(".plan-card"), to: "#picker", ready: c => { const sw = c.querySelector('[data-id="pickToggle"]'); sw.textContent = "Wissel"; sw.setAttribute("aria-expanded", "false");c.querySelectorAll('[data-id="schemes"] > button:nth-child(n+7)').forEach(x => x.remove()); }, pins: ["^#pickToggle", "#pickSearch", "#pickCats", "#schemes", "#ownScheme"] },
  dagen: { go(){ shotPage("train")(); wmPickFor = "pp2"; render(); }, el: () => document.querySelector(".plan-card"), to: "#days", pins: ["#wmPick .wd-pick", "#days"] },
  nieuw1: { go: shotNew(0), el: () => $("newScheme"), pins: ["#nsName", ".ns-starts", "#nsCopy"] },
  nieuw2: { go: shotNew(1), el: () => $("newScheme"), pins: [".ns-day", "^#nsAddDay"] },
  nieuw3: { go: shotNew(2), el: () => $("newScheme"), ready: shotMap("nspMap"), h: 560, pins: ["#nsDayTabs", "#nsEx", "#nspName", "#nspMap"] },
  aanpas: { go(){ shotPage("train")(); editing = true; render(); }, el: () => [document.querySelector(".day-btns"), shotCard()], to: ".edit-bar", pins: [".edit-fields", "^[data-act=down]", "^[data-act=remove]", "#editToggle"] },
  erbij: { go(){ shotPage("train")(); editing = true; render(); addPicker.at = dayKey(scheme(), 0); addPicker.mus = "Borst"; renderAddMuscles(addPicker); }, el: () => $("addPanel"), ready: shotMap("addMap"), to: "#addMusList .add-hit:nth-of-type(2)", pins: ["#addName", "#addMap", "#addMusList .add-hit"] },
  datakop: { go: shotPage("stats"), el: () => [$("statsJump"), $("chartPanel")], to: ".mod-head", pins: ["[data-all]", "^[data-to]", ".mod-toggle", "^.mod-order-toggle"] },
  progress: Object.assign(shotMod("progress"), { h: 520, pins: ["#chartEx", "#chart"] }),
  kracht: Object.assign(shotMod("progress"), { from: ".lvl-head", h: 330 }),
  advice: Object.assign(shotMod("advice"), { h: 470 }),
  overview: Object.assign(shotMod("overview"), { h: 520, pins: ["#volGroup", "^#repBox .cal-nav", "#report"] }),
  body: Object.assign(shotMod("body"), { h: 560, pins: ["#bcMetric", "#bcPeriod", "#bwChart"] }),
  history: Object.assign(shotMod("history"), { h: 570, pins: ["#logSearch", ".session"] }),
  balance: Object.assign(shotMod("balance"), { h: 440 }),
  recovery: Object.assign(shotMod("recovery"), { h: 440 }),
  food: Object.assign(shotMod("food"), { h: 440 }),
  milestones: Object.assign(shotMod("milestones"), { h: 400 }),
  trainer: shotMod("trainer"),
  week: Object.assign(shotMod("week"), { to: "#wkDetail", pins: ["^#wkPrev", "^.wk-plan"] }),
  vast: Object.assign(shotMod("week"), { from: ".wm", h: 470, pins: ["#wmN", ".wm-row.on select", ".wm-plus"] }),
  race: { go(){ prefs.goals.push({ name: "__race10", type: "race", v: 10, date: addDays(today(), 56) }); shotPage("plan")(); }, el: () => document.querySelector('.wrap .mod[data-mod="race"]'), h: 460 },
  cal: Object.assign(shotMod("cal"), { to: "#heatToggle", h: 640, pins: ["#cal", "#planToggle", "#heatToggle"] }),
  agenda: { go(){ calOpen = true; shotPage("plan")(); }, el: () => document.querySelector('.wrap .mod[data-mod="week"]'), from: ".wm-actions", to: "#calPanel", pins: ["^#calIcs", ".cal-ranges"] },
  traingoal: Object.assign(shotMod("traingoal"), { h: 420 }),
  doel: { go(){ shotPage("plan")(); $("gPicker").hidden = false; }, el: () => document.querySelector('.wrap .mod[data-mod="goals"]'), to: "#gGrid", h: 420, ready: c => { c.querySelector('[data-id="gPickToggle"]').textContent = "Wissel"; }, pins: ["^#gPickToggle", "#gCats", "#gGrid .pick-card"] },
  goals: { go: shotPage("plan"), el: () => $("goalList"), h: 420 },
  delen: { go(){ shotPage("today")(); $("friends").hidden = false; renderFriends(); }, el: () => [document.querySelector(".top .brand"), $("frShare")], pins: ["^#friendsBtn", ".sh-slide", "[data-pane=routine] .sh-pick", "[data-pane=routine] .sh-grid"] },
  apps: { go(){ shotFold("linksSec", "friends")(); renderLinks(); }, el: () => $("linksSec"), ready: c => c.querySelectorAll(".lk-act,.lk small").forEach(x => x.remove()) },
  hype: { go(){ shotPage("today")(); $("friends").hidden = false; pickMode = "chal"; renderFriends(); }, el: () => $("frShare"), h: 480 },
  events: { go(){ shotFold("evFold", "friends")(); renderFriends(); }, el: () => $("evFold"), h: 480 },
  instel: { go(){ shotFold("", "settings")(); renderSettings(); }, el: () => [document.querySelector(".top .brand"), $("sfProfile"), $("sfLook"), $("sfData")], pins: ["^#settingsBtn", "#sfProfile", "#sfLook", "#sfData"] },
  weergave: { go(){ shotFold("sfLook", "settings")(); renderSettings(); renderMascots(); }, el: () => $("sfLook"), pins: ["#segStyle", "#segTheme", "#mascotPick", "#segUnit", "#segKb"] },
  account: { go(){ shotFold("sfData", "settings")(); renderSettings(); if (STANDALONE) renderAccount(); }, el: () => $("sfData"), h: 520 },
  backup: { go(){ shotFold("sfData", "settings")(); renderSettings(); $("backupRow").hidden = false; }, el: () => $("sfData"), from: "h4", to: "#backupRow + .set-row" }
};
// A copy with the Dutch source text in it (what is already translated goes back), so the page translates it like everything else. Ids become
// data-id: $() and the handlers of the app never meet a copy, and the few styles that go by id name both.
function shotCopy(el){
  const c = el.cloneNode(true), W = n => document.createTreeWalker(n, NodeFilter.SHOW_TEXT), a = W(el), b = W(c);
  for (let x = a.nextNode(), y = b.nextNode(); x && y; x = a.nextNode(), y = b.nextNode()) if (trOrig.has(x) && trDone.get(x) === x.nodeValue) y.nodeValue = trOrig.get(x);
  const from = [el, ...el.querySelectorAll("*")], to = [c, ...c.querySelectorAll("*")];
  to.forEach((y, i) => {
    const x = from[i], was = trOrig.get(x);
    if (y.id){ y.dataset.id = y.id; y.removeAttribute("id"); }
    if (was && was.placeholder && was.placeholder[1] === x.getAttribute("placeholder")) y.setAttribute("placeholder", was.placeholder[0]);
    if (/^(INPUT|SELECT)$/.test(x.nodeName) && x.type !== "file") y.value = x.value;
    ["name", "for", "aria-controls", "href"].forEach(k => y.removeAttribute(k));
  });
  c.hidden = false; c.classList.remove("closed"); c.style.animation = "none";
  return c;
}
const shotSel = s => s.replace(/#([\w-]+)/g, '[data-id="$1"]');
function takeShot(name, sets){
  const d = SHOTS[name], box = document.createElement("div");
  box.className = "shot-in";
  withSample(sets || d.sets, () => { d.go(); [].concat(d.el()).filter(Boolean).forEach(el => box.append(shotCopy(el))); });
  if (d.ready) d.ready(box);
  const stage = box.querySelector(".demo-stage"), how = stage && stage.closest("details");
  if (how && how.open){ stage.classList.add("wl-demo"); stage.dataset.ex = box.querySelector(".ex-name").textContent; }
  return box;
}
// The pictures of a slide, ready before you see it; `again` after another language or size.
function fillShots(slide){
  if (!slide) return;
  slide.querySelectorAll("[data-shot]").forEach(host => {
    const name = host.dataset.shot, key = [name, lang, isImp(), shotW()].join();
    if (host.dataset.key !== key){
      host.dataset.key = key; host.dataset.w = shotW();
      try { host.replaceChildren(SHOTS[name].live ? takeShot(name, shotNext) : shotKept[key] || (shotKept[key] = takeShot(name))); host.hidden = false; }
      catch (e){ errNote("shot " + name + ": " + e.message); host.hidden = true; return; }
      if (SHOTS[name].live) wireTry(host); else { host.inert = true; host.setAttribute("aria-hidden", "true"); }
    }
    placeShot(host); requestAnimationFrame(() => placeShot(host));   // again once the text is translated: the numbers follow its width
  });
}
// Scale the piece to the width of the slide, cut it and put the numbers on it.
function placeShot(host){
  const d = SHOTS[host.dataset.shot], box = host.firstElementChild; if (!box || !host.clientWidth) return;
  const k = host.clientWidth / (+host.dataset.w + 56), q = s => box.querySelector(shotSel(s)), r0 = () => box.getBoundingClientRect();
  box.style.width = host.dataset.w + "px"; box.style.transform = `scale(${k})`; box.style.top = "0px";
  const base = r0(), a = d.from && q(d.from), z = d.to && q(d.to);
  const top = a ? a.getBoundingClientRect().top - base.top - 26 * k : 0, end = z ? z.getBoundingClientRect().bottom - base.top + 8 * k : base.height;
  for (let x = a; x && x !== box; x = x.parentElement) for (let y = x.previousElementSibling; y; y = y.previousElementSibling) y.style.visibility = "hidden";   // no half lines above the cut
  const high = Math.min(end - top, (d.h || 9999) * k);
  box.style.top = -top + "px"; host.style.height = Math.round(high) + "px"; host.classList.toggle("cut", end - top > high + 2);
  host.querySelectorAll(".shot-pin").forEach(p => p.remove());
  const h = host.getBoundingClientRect();
  (d.pins || []).forEach((s, i) => {
    const over = s[0] === "^", el = q(over ? s.slice(1) : s), r = el && el.getBoundingClientRect(); if (!r || !r.width) return;
    const p = document.createElement("span"); p.className = "shot-pin"; p.setAttribute("translate", "no"); p.innerHTML = `<b>${i + 1}</b>`;
    if (!over) p.classList.add("side");
    p.style.cssText = `left:${r.left - h.left - 3}px;top:${r.top - h.top - 3}px;width:${r.width + 6}px;height:${Math.min(r.height + 6, high - (r.top - h.top))}px`;
    host.append(p);
  });
}
addEventListener("resize", () => { if (wlReplay && !$("welcome").hidden) fillShots(wlSlides()[wlAt]); });
