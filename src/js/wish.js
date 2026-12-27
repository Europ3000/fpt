// ---------- "Wat brengt je hier?" (tour): from an answer in your own words to routines on weekdays ----------
// Everything happens on this device: a word list per language (wish-data.js), no server and no AI service.
// readWish(text) → { on: topics, n: times a week, wd: weekdays you named, want: times per topic, flags } ; wishPlan() → the week.
// A topic is a key of WISH_WORDS or the id of a routine. An extra comes after another training on the same day.
const WISH_LABEL = { run: "Lopen", bike: "Fietsen", swim: "Zwemmen", walk: "Wandelen", row: "Roeien", str: "Kracht", core: "Core", mob: "Stretchen", yoga: "Yoga", calm: "Ademhaling", med: "Meditatie", fit: "Fit worden" };
const WISH_ID = { mob: "mobility", calm: "mind-breath", med: "mind-med", fit: "ath" };
const WISH_BASIC = ["str", "run", "walk", "bike", "core", "mob", "yoga", "fit"];   // always there to tap
const WISH_EXTRA = ["core", "mob", "calm", "med"], WISH_CARDIO = ["run", "bike", "swim", "walk", "row"], WISH_FLAGS = ["mus", "fat", "begin", "home", "out", "tri"];
// Your goals in words: [key, label, does this topic serve it]. The key is a row of WISH_WHY, a flag (fat, mus) or "pain".
const WISH_SWEAT = ["zumba", "bootcamp", "crossfit", "hyrox"], isKine = k => /^kine-/.test(k);
const WISH_GOALS = [
  ["pain", "Minder pijn", isKine],
  ["fat", "Afvallen", k => k === "str" || WISH_CARDIO.includes(k) || WISH_SWEAT.includes(k)],
  ["mus", "Spieren opbouwen", k => k === "str"],
  ["cond", "Betere conditie", k => k === "fit" || WISH_CARDIO.includes(k) || WISH_SWEAT.includes(k)],
  ["stress", "Minder stress", k => ["calm", "med", "yoga"].includes(k)],
  ["sleep", "Beter slapen", k => ["calm", "med", "yoga"].includes(k)],
  ["supple", "Soepeler worden", k => ["mob", "yoga"].includes(k)],
  ["health", "Gezond blijven", k => !WISH_EXTRA.includes(k) && !isKine(k)]
];
// The goals in the answer that a chosen topic serves: [[label, topics]].
const wishGoals = (on, r) => WISH_GOALS.filter(g => (r.goals || []).includes(g[0])).map(([, label, fits]) => [label, on.filter(fits)]).filter(g => g[1].length);
const wishLabel = k => WISH_LABEL[k] || schemeTitle(findScheme(k));
const WISH_WEEK = { 1: [2], 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 5], 5: [0, 1, 3, 4, 5], 6: [0, 1, 2, 3, 4, 5], 7: [0, 1, 2, 3, 4, 5, 6] };
// The cells of the languages that count: yours, English and Dutch (all of them when that finds nothing).
const wishCells = (row, langs) => { const c = row.split(";"); return c.length === 1 ? c : langs.map(l => c[LANGS.findIndex(x => x[0] === l)] || "").filter(Boolean); };
const wishSafe = w => normSearch(w).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Latin and Cyrillic words count from their start; Chinese, Japanese, Arabic and Hindi are found anywhere.
const wishStem = word => { const [w, not] = word.split("<"), whole = w.endsWith("!"), x = wishSafe(whole ? w.slice(0, -1) : w);
  return (not ? `(?<![${not}])` : "") + (/^[\p{Script=Latin}\p{Script=Cyrillic}\d]/u.test(x) ? "(?<![\\p{L}\\p{M}])" : "") + x + (whole ? "(?![\\p{L}\\p{M}])" : ""); };
const wishRe = (row, langs) => new RegExp(wishCells(row, langs).flatMap(c => c.split("|")).filter(Boolean).map(wishStem).join("|") || "(?!)", "gu");
let wishNots = null;   // made at the first wish, not at every start
const wishNotRe = () => wishNots = wishNots || [new RegExp("(?:" + WISH_NOT.map(w => (/^[\p{Script=Latin}\p{Script=Cyrillic}]/u.test(w) ? "(?<![\\p{L}\\p{M}])" + wishSafe(w) + "\\s+" : wishSafe(w) + "\\s*")).join("|") + ")$", "u"),
  WISH_NOT_AFTER.map(x => new RegExp(x.normalize("NFD").replace(/[\u0300-\u036f]/g, ""), "u"))];
// Is the word from a to b taken out again, by what stands before or after it?
const wishNo = (t, a, b) => wishNotRe()[0].test(t.slice(0, a)) || wishNotRe()[1].some(re => re.test(t.slice(b)));
// The weekdays in the answer (0 = Monday): full names, short forms in a list, and 周一、三 or 月水金.
function wishWeekdays(t, langs){
  const days = new Set();
  WISH_DAYS.forEach((row, i) => { for (const m of t.matchAll(wishRe(row, langs))) if (!wishNo(t, m.index, m.index + m[0].length)) days.add(i); });
  WISH_SHORT.forEach(names => {
    const one = `(?<![\\p{L}\\p{M}'])(?:${names.join("|")})(?![\\p{L}\\p{M}'])`;
    const list = new RegExp(`${one}(?:(?:\\s*[,/&+.-]\\s*|\\s+(?:en|and|et|und|и)\\s+|\\s+)${one})+`, "gu");
    for (const m of t.matchAll(list)) for (const w of m[0].match(new RegExp(one, "gu"))) days.add(names.findIndex(n => n.split("|").includes(w)));
  });
  // 周三 is Wednesday, but 一周三次 is three times a week
  for (const m of t.matchAll(/(?:周|星期|礼拜)[一二三四五六日天](?![次天个遍回])(?:[和、,，及跟]?(?:周|星期|礼拜)?[一二三四五六日天](?![次天个遍回]))*/gu))
    for (const c of m[0].replace(/星期|礼拜|周/g, "").match(/[一二三四五六日天]/g)) days.add(Math.min(6, "一二三四五六日天".indexOf(c)));
  for (const m of t.matchAll(/(?<![毎今先来])[月火水木金土日](?:曜日?)?(?:[・、と,\s]?[月火水木金土日](?:曜日?)?)+/gu))
    if (/曜|[火水木金土]/.test(m[0])) for (const c of m[0].replace(/曜日?/g, "").match(/[月火水木金土日]/g)) days.add("月火水木金土日".indexOf(c));
  return [...days].sort((a, b) => a - b);
}

function readWish(text){
  const t = normSearch(text).replace(/[’`´]/g, "'").slice(0, 400), near = [...new Set([lang, "en", "nl"])];
  const r = wishRead(t, near);
  return r.on.length || !t.trim() || (!KINE_ON && r.hurt) ? r : wishRead(t, LANGS.map(l => l[0]));
}
function wishRead(t, langs){
  const has = row => wishRe(row, langs).test(t), hits = {}, why = {};   // topic (or goal) → where it is first said
  const find = (k, row, to = hits) => { for (const m of t.matchAll(wishRe(row, langs))) if (!wishNo(t, m.index, m.index + m[0].length)){ to[k] = m.index; return; } };
  Object.keys(WISH_WHY).forEach(k => find(k, WISH_WHY[k], why));
  Object.keys(WISH_WORDS).forEach(k => find(k, WISH_WORDS[k]));
  const f = Object.fromEntries(WISH_FLAGS.map(k => [k, k in hits]));
  // pain may stand inside a word ("rugpijn"), so without the start of a word
  const sore = wishCells(WISH_PAIN, langs).flatMap(c => c.split("|")).some(w => w.endsWith("!") ? new RegExp(wishStem(w), "u").test(t) : t.includes(normSearch(w))), op = has(WISH_OP), parts = {};
  Object.keys(WISH_PARTS).forEach(k => { for (const m of t.matchAll(wishRe(WISH_PARTS[k], langs))){ parts[k] = m.index; break; } });
  const hurt = Object.keys(parts).length > 0 && (sore || op);
  if (hurt && !op) Object.assign(hits, parts);
  if (f.tri) ["swim", "bike", "run"].forEach((k, i) => { if (!(k in hits)) hits[k] = hits.tri + i / 10; });
  if (!WISH_CARDIO.some(k => k in hits)){ const km = /(?<![\d.,])\d+\s*(?:km|k)(?![\p{L}])/u.exec(t); if (km) hits.run = km.index; }
  let on = Object.keys(hits).filter(k => !WISH_FLAGS.includes(k)).sort((a, b) => hits[a] - hits[b]);
  const drop = k => { on = on.filter(x => x !== k); }, mains = () => on.filter(k => !WISH_EXTRA.includes(k) && k !== "fit");
  const strong = () => on.some(k => k === "str" || (findScheme(k) && ["strength", "class"].includes(kindOf(findScheme(k))))), cardio = () => on.some(k => WISH_CARDIO.includes(k));
  if (on.includes("yoga")) drop("mob");
  if (on.includes("med")) drop("calm");
  if ((f.mus || f.home || f.out) && !strong() && (f.mus || !mains().length)) on.unshift("str");
  if (f.fat){ if (!strong()) on.push("str"); if (!cardio()) on.push("walk"); }
  // A better condition next to something else: cardio you did not say no to, gentle with pain or as a beginner, off a sore leg.
  if ("cond" in why && !op && mains().length && !cardio() && !on.some(k => WISH_SWEAT.includes(k))){
    const leg = on.some(k => isKine(k) && !["kine-lowback", "kine-neck", "kine-shoulder", "kine-tennis"].includes(k));
    const k = (leg ? ["bike", "swim"] : on.some(isKine) || f.begin ? ["walk", "bike"] : ["run", "bike", "walk"]).find(k => !has(WISH_WORDS[k]));
    if (k){ hits[k] = why.cond; on.push(k); on.sort((a, b) => (hits[a] ?? -1) - (hits[b] ?? -1)); }
  }
  if (mains().length) drop("fit");
  if (!on.length && !op && (f.begin || Object.keys(parts).length)) on.push("str");
  // "3 dagen per week" = the whole week; "2 keer lopen en 1 keer kracht" = per topic
  const units = wishCells(WISH_UNIT, langs).flatMap(c => c.split("|")).map(w => w.endsWith("!") ? wishSafe(w.slice(0, -1)) + "(?!\\p{L})" : wishSafe(w)).join("|"), nums = {};
  wishCells(WISH_NUM, langs).forEach(c => c.split(",").forEach((w, i) => w.split("|").forEach(x => { nums[normSearch(x)] = i + 1; })));
  const word = Object.keys(nums).sort((a, b) => b.length - a.length).map(w => (/^\p{Script=Han}/u.test(w) ? "" : "(?<!\\p{L})") + w).join("|");
  const times = [...t.matchAll(new RegExp(`(?:(?<![\\d.,])([1-7])|(${word}))\\s*(?:${units})`, "gu"))].map(m => ({ n: +m[1] || nums[m[2]], end: m.index + m[0].length }));
  const want = {}; let n = 0;
  times.forEach((x, i) => {
    const stop = Math.min(x.end + (times.length > 1 ? 34 : 14), i + 1 < times.length ? times[i + 1].end : 1e9);
    const k = on.find(k => hits[k] >= x.end - 1 && hits[k] <= stop && !want[k]);
    if (k && on.length > 1) want[k] = x.n; else n = Math.max(n, x.n);
  });
  const wd = wishWeekdays(t, langs);
  if (!wd.length && has(WISH_WEEKEND)) wd.push(5, 6);
  if (!n && !Object.keys(want).length && !wd.length){
    if (has(WISH_TWICE)) n = 2;
    else if (!sore && [...t.matchAll(wishRe(WISH_DAILY, langs))].some(m => !wishNo(t, m.index, m.index + m[0].length))) n = 7;
  }
  const goals = [...Object.keys(why), ...["fat", "mus"].filter(k => f[k]), ...(hurt && !op ? ["pain"] : [])];
  if (!KINE_ON) on = on.filter(k => !isKine(k));   // it did count for what suits the rest: gentle cardio, no heavy lifts
  return { on, n, wd, want, f, goals, hurt, op, race: on.includes("run") && (has(WISH_RACE) || /\d\s*(?:km|k)(?![\p{L}])/u.test(t)) };
}
// The weekdays FPT proposes: the ones you named, else as many as you asked, else what suits the number of topics.
function wishDays(on, r){
  const main = on.filter(k => !WISH_EXTRA.includes(k)), m = Math.max(1, main.length);
  const asked = main.some(k => r.want[k]) ? Math.min(7, main.reduce((a, k) => a + (r.want[k] || 1), 0)) : 0;
  let n = r.n || asked || (m === 1 ? (/^sp-/.test(main[0]) ? 2 : 3) : Math.min(6, m + 2));
  if (r.f.begin && !r.n && !asked) n = Math.min(n, Math.max(3, m));
  // only strength or muscle, nothing else said: Push / Pull, twice a week
  if (!r.n && !asked && !r.wd.length && !r.f.begin && !r.f.home && !r.f.out && main.length === 1 && main[0] === "str") n = 2;
  if (!r.wd.length) return WISH_WEEK[n].slice();
  const more = WISH_WEEK[Math.max(n, 1)].concat(WISH_WEEK[7]).filter((d, i, a) => !r.wd.includes(d) && a.indexOf(d) === i);
  return r.wd.concat(r.n > r.wd.length ? more.slice(0, r.n - r.wd.length) : []).sort();
}
// Which strength routine: at home, outside, beside your sport, or by the number of strength days.
function wishStrength(on, r, days){
  if (r.f.home || on.some(isKine) || (!KINE_ON && r.hurt)) return "home";
  if (r.f.out) return "outdoor";
  if (r.f.begin) return "prog-beginner";
  if (!r.f.mus && !r.f.fat && days <= 3) for (const [k, id] of [["run", "runfit"], ["bike", "sp-bike"], ["swim", "sp-swim"]]) if (on.includes(k)) return id;
  return SCHEME_FOR_DAYS[days] || "ppl";
}
// → { list: [{ k, id, days, extra }], s: slots of prefs.weekMap, goal, left: topics that found no place }
function wishPlan(on, r, days){
  let main = on.filter(k => !WISH_EXTRA.includes(k)), extra = on.filter(k => WISH_EXTRA.includes(k));
  if (!main.length){ main = extra; extra = []; }
  if (!main.length || !days.length) return { list: [], s: {}, goal: "", left: [] };
  const order = wlOrder(days), n = order.length, over = main.slice(n); main = main.slice(0, n);
  const c = Object.fromEntries(main.map(k => [k, Math.max(1, r.want[k] || 1)])), sum = () => main.reduce((a, k) => a + c[k], 0);
  const free = main.filter(k => !r.want[k]);
  while (main.length && sum() < n){ const pool = free.length ? free : main; c[pool.reduce((a, k) => c[k] < c[a] ? k : a)]++; }
  while (sum() > n) c[main.reduce((a, k) => c[k] >= c[a] ? k : a)]--;
  // in turn over the week, starting with what you named first
  const left = Object.assign({}, c), at = {}; let last = "";
  order.forEach(wd => {
    const k = main.filter(x => left[x] && (x !== last || main.every(y => y === x || !left[y]))).reduce((a, x) => a && left[a] / c[a] >= left[x] / c[x] ? a : x, "");
    at[wd] = last = k; left[k]--;
  });
  const idOf = k => k === "str" ? wishStrength(on, r, c.str || 1) : WISH_ID[k] || k;
  const list = main.map(k => ({ k, id: idOf(k), days: order.filter(wd => at[wd] === k), extra: false })), second = {}, lost = [];
  const kindAt = wd => kindOf(findScheme(idOf(at[wd])));
  const adds = extra.concat(over);
  // the extras share the days: core after strength, stretching and breathing after cardio where that is possible
  adds.forEach((k, i) => {
    const id = idOf(k), kind = kindOf(findScheme(id)), open = order.filter(wd => !second[wd] && kindAt(wd) !== kind && idOf(at[wd]) !== id);
    const fit = open.filter(wd => k === "core" ? kindAt(wd) === "strength" : ["cardio", "class"].includes(kindAt(wd)));
    const share = Math.min(3, Math.max(1, Math.floor(open.length / (adds.length - i)))), mine = (fit.length ? fit : open).slice(0, share);
    if (!mine.length) return void lost.push(k);
    mine.forEach(wd => { second[wd] = id; });
    list.push({ k, id, days: mine, extra: true });
  });
  const s = {};
  // The days of a routine come in turn, so a training you skip moves on to the next day (Push and Pull trade places).
  order.forEach(wd => {
    s["0." + wd] = slotOf(findScheme(idOf(at[wd])));
    if (second[wd]) s["0." + wd + "+"] = second[wd];
  });
  const goal = r.f.fat ? "fat" : r.f.mus ? "muscle" : WISH_CARDIO.includes(main[0]) ? "endurance" : main[0] === "fit" ? "athletic" : on.includes("str") && main[0] === "str" ? "muscle" : "";
  return { list, s, goal, left: lost };
}

// ---------- The slide itself: the answer, the topics FPT read in it, the weekdays, and "Je week staat klaar" after the film ----------
// The chosen weekdays in the order they come, from today on: your first training is the first of them.
const wlOrder = days => { const t = wdOf(today()); return [...days].sort((a, b) => (a - t + 7) % 7 - (b - t + 7) % 7); };
const wishNone = () => ({ on: [], n: 0, wd: [], want: {}, f: {}, goals: [], hurt: false, op: false, race: false });
// on = topics that are switched on, off = topics that were read or tapped but switched off again, own = you changed the days yourself
let wlPlan = { r: wishNone(), on: [], off: [], days: [], own: false }, wlBase = null;
const wlEmpty = () => { wlPlan = { r: wishNone(), on: [], off: [], days: [], own: false }; };
const wlReady = () => wlPlan.on.length > 0 && wlPlan.days.length > 0;
const wlWeekOf = () => wishPlan(wlPlan.on, wlPlan.r, wlPlan.days);
const wlSig = () => JSON.stringify(wlWeekOf().s);
function wlWishRead(){
  const r = readWish($("wlWish").value);
  wlPlan = { r, on: r.on.slice(), off: [], days: r.on.length ? wishDays(r.on, r) : [], own: false };
  renderWish();
}
const wishOp = () => KINE_ON ? "Na een operatie, breuk of scheur kies je je oefeningen samen met je kinesitherapeut. Je vindt de programma's later in Training → Wissel → Kinetherapie."
  : "Na een operatie, breuk of scheur kies je je oefeningen samen met je kinesitherapeut.";
function wlGate(){
  const sl = wlSlides()[wlAt], here = !!sl && sl.dataset.wl === "kies", typed = !!$("wlWish").value.trim(), { r, on, days } = wlPlan;
  $("wlNext").disabled = here && !wlReplay && !wlReady();
  if (here && wlReplay) $("wlNext").textContent = wlReady() ? "Stel mijn week in" : "Volgende";
  const left = here && wlReady() ? wlWeekOf().left : [];
  const msg = !here ? "" : r.op ? wishOp()
    : !KINE_ON && r.hurt ? "Heb je pijn of een blessure? Vraag eerst raad aan je arts of kinesitherapeut. Kies hierboven alleen wat geen pijn doet."
    : !typed && !on.length ? (wlReplay ? "Typ iets of tik een voorbeeld aan, of ga verder met Volgende." : wlAsk ? "Typ iets of tik een voorbeeld aan." : "Typ iets of tik een voorbeeld aan. Liever niet? Tik bovenaan op Overslaan.")
    : !on.length ? "Dat herkent FPT nog niet. Tik hierboven aan wat je wil doen."
    : !days.length ? "Kies minstens één dag."
    : left.length ? `Niet alles past in je week: ${left.map(k => tr(wishLabel(k))).join(", ")}. Kies een dag erbij.` : "";
  $("wlNeed").textContent = msg; $("wlNeed").hidden = !msg; $("wlNeed").classList.toggle("soft", !typed && !on.length);
}
function renderWish(){
  const typed = !!$("wlWish").value.trim(), { on, off } = wlPlan, show = typed || on.length > 0;
  $("wlExs").innerHTML = WISH_EX.map(([e, name], i) => `<button type="button" class="chip" data-e="${i}"><span aria-hidden="true">${e}</span> <span>${esc(name)}</span></button>`).join("");
  $("wlExs").querySelectorAll("[data-e]").forEach(b => b.onclick = () => { $("wlWish").value = tr(WISH_EX[+b.dataset.e][2]); wlWishRead(); });
  $("wlExBox").hidden = show; $("wlGot").hidden = !show; $("wlWishClear").hidden = !typed;
  $("wlGotT").textContent = on.length || off.length ? "Dit haalt FPT eruit. Klopt iets niet? Tik het aan of uit." : "Wat wil je doen?";
  const topics = on.concat(off, WISH_BASIC).filter((k, i, a) => a.indexOf(k) === i);
  $("wlTopics").innerHTML = topics.map(k => `<button type="button" class="chip" data-k="${k}" aria-pressed="${on.includes(k)}">${on.includes(k) ? `<span aria-hidden="true">✓</span> ` : ""}<span>${esc(wishLabel(k))}</span></button>`).join("");
  $("wlTopics").querySelectorAll("[data-k]").forEach(b => b.onclick = () => {
    const k = b.dataset.k, was = wlPlan.on.includes(k);
    wlPlan.on = was ? wlPlan.on.filter(x => x !== k) : wlPlan.on.concat([k]);
    wlPlan.off = was ? wlPlan.off.concat([k]) : wlPlan.off.filter(x => x !== k);
    if (!wlPlan.own) wlPlan.days = wlPlan.on.length ? wishDays(wlPlan.on, wlPlan.r) : [];
    renderWish();
    const again = $("wlTopics").querySelector(`[data-k="${k}"]`); if (again) again.focus({ preventScroll: true });
  });
  const goals = wishGoals(on, wlPlan.r);
  $("wlWhy").hidden = !goals.length;
  $("wlWhy").innerHTML = goals.map(([g, ks]) => `<li><b>${esc(g)}</b> <i aria-hidden="true">→</i> ${ks.map(k => `<span>${esc(wishLabel(k))}</span>`).join(" + ")}</li>`).join("");
  $("wlDays").hidden = !on.length;
  $("wlWd").innerHTML = wlDayCells("button");
  $("wlWd").querySelectorAll("[data-i]").forEach(b => b.onclick = () => {
    const i = +b.dataset.i, d = wlPlan.days;
    wlPlan.days = d.includes(i) ? d.filter(x => x !== i) : d.concat([i]).sort(); wlPlan.own = true;
    renderWish();
    $("wlWd").querySelector(`[data-i="${i}"]`).focus({ preventScroll: true });
  });
  wlGate();
}
// The seven weekdays in the colours of what is planned on them (as buttons on the slide, as plain cells in the result).
function wlDayCells(tag){
  const list = wlWeekOf().list;
  return WD.map((w, i) => {
    const kinds = list.filter(x => x.days.includes(i)).sort((a, b) => a.extra - b.extra).map(x => kindOf(findScheme(x.id))), on = wlPlan.days.includes(i);
    return `<${tag} class="wd${on ? " on" + kindSplit(kinds) : ""}"${on ? kindVars(kinds) : ""}${tag === "button" ? ` type="button" data-i="${i}" aria-pressed="${on}"` : ""}>${w}</${tag}>`;
  }).join("");
}
const wlJoin = list => { try { return new Intl.ListFormat(LOC(), { type: "conjunction" }).format(list); } catch { return list.join(", "); } };
const wlDayNames = days => wlJoin([...days].sort().map(WD_LONG));
// After the film: the week, each routine with its days, and what is good to know.
function renderDone(){
  if (!wlReady()) return;
  const { r } = wlPlan, p = wlWeekOf(), goals = wishGoals(wlPlan.on, r);
  $("wlDoneWeek").innerHTML = wlDayCells("span");
  $("wlDoneList").innerHTML = p.list.map(x => { const s = findScheme(x.id);
    return `<li><i style="background:${TRAIN_KINDS[kindOf(s)][1]}" aria-hidden="true"></i><span>${goals.some(g => g[1].includes(x.k)) ? `<em>${goals.filter(g => g[1].includes(x.k)).map(g => `<span>${esc(g[0])}</span>`).join(" · ")}</em>` : ""}<b>${esc(schemeTitle(s))}</b><small>${esc(x.extra ? `${wlDayNames(x.days)}, na je eerste training` : wlDayNames(x.days))}</small></span></li>`; }).join("");
  const kine = p.list.some(x => findScheme(x.id).kine) || (!KINE_ON && r.hurt);
  $("wlDoneNote").textContent = kine ? "Geen medisch advies. Straalt de pijn uit, verlies je kracht of gaat het niet over? Ga dan eerst naar je arts of kinesitherapeut."
    : r.race ? "Loop je een wedstrijd? Zet ze bij Doelen: dan maakt FPT een loopschema per week." : "Later wijzig je dit in Training en Planning.";
}
// Put the week in place: the routines on their weekdays, the training goal, and the first training ready.
function wlPut(){
  const p = wlWeekOf(), first = wlOrder(wlPlan.days)[0];
  view = { scheme: slotId(p.s["0." + first]), day: 0 }; lsSet(LS_VIEW, view);
  prefs.weekMap = { n: 1, start: weekOf(today()), s: p.s }; wmSync();
  if (p.goal) prefs.trainGoal = p.goal;
  savePrefs();
}
const WL_KEEP = ["weekMap", "planDays", "daysPerWeek", "trainGoal"];
// Closing the tour (also with Overslaan) puts your answer in place; without an answer everything is as it was before the film.
function wlApply(){
  if (wlReady()){ prefs.trainer = { on: wlPlan.on.join(","), at: today() }; wlPut(); }
  else if (wlBase){
    view = wlBase.view; lsSet(LS_VIEW, view);
    WL_KEEP.forEach(k => { if (wlBase.prefs[k] === undefined) delete prefs[k]; else prefs[k] = wlBase.prefs[k]; });
    savePrefs();
  } else return;
  wlEmpty(); wlBase = null; $("wlWish").value = "";
  render();
}
$("wlWish").addEventListener("input", wlWishRead);
// Enter closes the keyboard instead of starting a new line
$("wlWish").addEventListener("keydown", e => { if (e.key === "Enter" && !e.isComposing){ e.preventDefault(); $("wlWish").blur(); } });
$("wlWishClear").onclick = () => { $("wlWish").value = ""; wlEmpty(); renderWish(); $("wlWish").focus({ preventScroll: true }); };
