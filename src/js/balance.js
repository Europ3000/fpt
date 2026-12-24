// ---------- Muscle balance (last 4 weeks) ----------
const BALANCE = [
  ["Duwen", ["Borst", "Voorkant schouders", "Triceps"], "Trekken", ["Lats", "Bovenrug", "Biceps", "Achterkant schouders"], "Train minstens evenveel trekken als duwen; dat is goed voor je schouders en houding."],
  ["Voorkant", ["Borst", "Voorkant schouders", "Quadriceps", "Buikspieren", "Biceps"], "Achterkant", ["Lats", "Bovenrug", "Achterkant schouders", "Hamstrings", "Billen", "Onderrug", "Triceps"], "Een sterke achterkant (rug, billen, hamstrings) beschermt je rug en knieën."],
  ["Bovenlichaam", ["Borst", "Voorkant schouders", "Zijkant schouders", "Achterkant schouders", "Triceps", "Biceps", "Lats", "Bovenrug"], "Benen", ["Quadriceps", "Hamstrings", "Billen", "Kuiten", "Adductoren", "Abductoren"], "Benen zijn je grootste spieren; sla ze niet over.", [1.5, 5.7]]
];
// The optional last value is the healthy range of the first group against the second (default 0.8-1.25, even). Legs: 15-40% of the sets is fine.
function renderBalance(){
  const mus = {};
  Object.keys(log).filter(d => daysAgo(d) < 28).forEach(d => Object.values(log[d].ex).forEach(e => {
    const m = MUSCLES[e.name]; if (!m || cardioType(e.name) || isStretch(e.name)) return;
    const n = e.sets.filter(x => !x.warm).length, strong = new Set(m[0].map(muscleGroup));
    strong.forEach(g => { mus[g] = (mus[g] || 0) + n; });
    new Set(m[1].map(muscleGroup)).forEach(g => { if (!strong.has(g)) mus[g] = (mus[g] || 0) + n / 2; });
  }));
  const sum = gs => gs.reduce((a, g) => a + (mus[g] || 0), 0);
  $("balance").innerHTML = BALANCE.map(([a, ga, b, gb, tip, band]) => {
    const x = sum(ga), y = sum(gb), tot = x + y;
    if (!tot) return `<div class="bal"><div class="goal-top"><b>${a} / ${b}</b><span>nog geen gegevens</span></div></div>`;
    const pct = Math.round(x / tot * 100), ratio = y ? x / y : 9;
    const [lo, hi] = band || [0.8, 1.25];
    const off = ratio > hi ? `Meer ${a.toLowerCase()} dan ${b.toLowerCase()}. ${tip}` : ratio < lo ? `Meer ${b.toLowerCase()} dan ${a.toLowerCase()}. ${tip}` : "Mooi in balans.";
    return `<div class="bal"><div class="goal-top"><b>${a} ${pct}% · ${b} ${100 - pct}%</b><span>${Math.round(x)} / ${Math.round(y)} sets</span></div>
      <div class="bal-track"><span style="width:${pct}%"></span></div><p class="note${off === "Mooi in balans." ? "" : " warn-t"}">${esc(off)}</p></div>`;
  }).join("") + `<p class="note">Laatste 4 weken. Sterk aangesproken spier = 1 set, minder sterk = ½ set.</p>`;
}

// ---------- Balance and suggestions: strength, core, stretching and fitness at the level that suits your age and sex ----------
// What a logged exercise trains, from the schemes and the library ("push", "pull", "legs", "core", "mobility", "yoga").
function exTypeMap(){
  const m = {};
  LIB.forEach(x => { m[x[0]] = x[1]; });
  allSchemes().forEach(sc => sc.days.forEach(dd => dd.ex.forEach(e => { if (!m[e[0]] && e[4] && e[4] !== "cardio") m[e[0]] = e[4]; })));
  return m;
}
// A class you log as cardio also counts for the areas it trains (sets are a rough equivalent).
const CLASS_CREDIT = { "Yoga": { core: 2, mob: true }, "Pilates": { core: 6, mob: true }, "BBB": { legs: 8, core: 4, str: true }, "BodyPump": { push: 6, pull: 6, legs: 6, str: true },
  "Bootcamp": { legs: 4, push: 3, core: 3, str: true }, "CrossFit WOD": { legs: 4, push: 3, pull: 3, str: true }, "Hyrox training": { legs: 4, pull: 2, str: true } };
function trainingBalance(){
  const types = exTypeMap(), days = Object.keys(log).filter(d => daysAgo(d) < 28), weeks = 4;
  const sets = { push: 0, pull: 0, legs: 0, core: 0 }, strDays = new Set(), mobDays = new Set();
  let cardioMin = 0;
  days.forEach(d => {
    Object.values(log[d].ex).forEach(e => {
      const t = types[e.name] || (isStretch(e.name) ? "mobility" : ""), n = e.sets.filter(x => !x.warm).length; if (!n) return;
      if (t === "mobility" || t === "yoga") mobDays.add(d);
      else if (t === "core") sets.core += n;
      else if (sets[t] != null){ sets[t] += n; strDays.add(d); }
    });
    (log[d].cardio || []).forEach(c => {
      cardioMin += c.min || 0;
      const cr = CLASS_CREDIT[c.type]; if (!cr) return;
      ["push", "pull", "legs", "core"].forEach(k => { sets[k] += cr[k] || 0; });
      if (cr.str) strDays.add(d); if (cr.mob) mobDays.add(d);
    });
  });
  const pw = v => Math.round(v / weeks * 10) / 10;
  return { push: pw(sets.push), pull: pw(sets.pull), legs: pw(sets.legs), core: pw(sets.core), strDays: pw(strDays.size), mobDays: pw(mobDays.size),
    cardio: Math.round(cardioMin / weeks), logged: days.length, since: Object.keys(log).sort()[0] };
}
// Weekly targets (WHO and ACSM guidelines): strength 2×, 8+ sets per area, core twice, stretching 2–3 days, 150 min cardio.
function balanceTargets(age, sex){
  return { strDays: 2, area: 8, core: 6, mobDays: age >= 50 ? 3 : 2, cardio: 150, balance: age >= 65, bones: sex === "vrouw" && age >= 40 };
}
// Average strength level over the main lifts, corrected for age; null without body weight or lifts.
function strengthLevel(sex, age){
  const bw = latestBw(); if (!bw) return null;
  const std = STANDARDS[sex], lv = [];
  Object.keys(std).forEach(lift => {
    const k = keyOf(lift); let best = 0;
    Object.keys(log).filter(d => daysAgo(d) <= 120).forEach(d => ((log[d].ex[k] || { sets: [] }).sets).forEach(st => { if (st.w > 0 && st.r) best = Math.max(best, e1rm(st)); }));
    if (!best) return;
    const ratio = best / bw * ageFactor(age), th = std[lift];
    let l = ratio < th[0] ? -1 : 0; th.forEach((t, i) => { if (ratio >= t) l = i; });
    lv.push(l);
  });
  return lv.length ? lv.reduce((a, b) => a + b, 0) / lv.length : null;
}
function renderAdvice(){
  const box = $("advice"); if (!box) return;
  const pr = prefs.profile || {}, age = profileAge(pr) || 30, sex = sexOf();
  const b = trainingBalance(), T = balanceTargets(age, sex);
  if (!b.logged){ box.innerHTML = `<p class="note">Train een paar keer, dan zie je hier hoe evenwichtig je traint en wat je kan toevoegen.</p>
    <p class="note">Richtlijnen per week: ${T.strDays}× kracht, ${T.area} sets per spiergroep (duwen, trekken, benen), ${T.core} sets core, ${T.mobDays}× ${T.balance ? "stretchen en balans" : "stretchen"} en ${T.cardio} minuten conditie.</p>`; return; }
  const lowArea = ["push", "pull", "legs"].sort((x, y) => b[x] - b[y])[0];
  const AREA = { push: "Duwen", pull: "Trekken", legs: "Benen" };
  const rows = [
    { k: "str", lab: "Krachttraining", v: b.strDays, t: T.strDays, unit: "dagen per week" },
    { k: "area", lab: "Duwen · trekken · benen", v: Math.min(b.push, b.pull, b.legs), t: T.area, unit: "sets per week (laagste)", sub: `Duwen ${fmt(b.push)} · trekken ${fmt(b.pull)} · benen ${fmt(b.legs)}` },
    { k: "core", lab: "Core", v: b.core, t: T.core, unit: "sets per week" },
    { k: "mob", lab: "Stretchen en mobiliteit", v: b.mobDays, t: T.mobDays, unit: "dagen per week" },
    { k: "cardio", lab: "Conditie", v: b.cardio, t: T.cardio, unit: "min per week" }
  ].map(r => Object.assign(r, { pct: Math.min(100, Math.round(r.v / r.t * 100)) }));
  const lvl = strengthLevel(sex, age);
  const cur = scheme(), main = isAddon(cur) || cur.cls ? (comboHome() || findScheme("ppl")) : cur;
  const tips = [];
  const add = (score, text, label, act) => tips.push({ score, text, label, act });
  const open = (id, dayIdx) => () => {
    const sc = findScheme(id); if (!sc) return;
    const nx = nextDayIndex(sc);
    view = { scheme: id, day: dayIdx != null ? dayIdx : nx ? nx.idx : 0, home: homeFor(sc) }; lsSet(LS_VIEW, view);
    showPage("train"); render(); window.scrollTo(0, 0);
  };
  const r = Object.fromEntries(rows.map(x => [x.k, x]));
  if (r.str.pct < 100){
    const newbie = !b.since || daysAgo(b.since) < 56;
    add(r.str.pct, newbie ? `Train ${T.strDays}× per week kracht. Begin met Beginner Full Body: het hele lichaam per training.` : `Train ${T.strDays}× per week kracht, bijvoorbeeld Upper / Lower.`,
      newbie ? "Beginner Full Body openen" : "Upper / Lower openen", open(newbie ? "prog-beginner" : "ul"));
  }
  if (r.area.pct < 100 && r.str.pct >= 50){
    const di = main.days.findIndex(dd => dd.ex.filter(e => e[4] === lowArea).length >= 2);
    add(r.area.pct, `${AREA[lowArea]} blijft achter (${fmt(b[lowArea])} sets per week). Doe die dag wat vaker of voeg 2–3 sets toe.`,
      di >= 0 ? `${main.days[di].name} openen` : "Push / Pull / Legs openen", di >= 0 ? open(main.id, di) : open("ppl"));
  }
  if (r.core.pct < 100){
    const evenDays = main.days.map((_, i) => i).filter(i => i % 2 === 0);
    const names = evenDays.map(i => main.days[i].name).join(" + ");
    add(r.core.pct, `Meer core: laat Core volgen na ${names}. Na Core ga je vanzelf verder met je schema.`, `Core na ${names}`, () => {
      prefs.after = Object.assign({}, prefs.after); evenDays.forEach(i => { prefs.after[dayKey(main, i)] = "core"; }); savePrefs();
      toast(`Core volgt nu na ${names}.`); renderAdvice();
    });
  }
  if (r.mob.pct < 100){
    const yin = T.balance ? 2 : 1;
    add(r.mob.pct, T.balance ? `Stretch ${T.mobDays}× per week en werk aan je balans: Hatha-yoga is daar ideaal voor.` : `Stretch ${T.mobDays}× per week: Yin-yoga op een rustdag of 10 minuten mobiliteit na je training.`,
      T.balance ? "Yoga Hatha openen" : "Yoga Yin openen", open("yoga", yin));
  }
  if (r.cardio.pct < 100){
    add(r.cardio.pct, `Mik op ${T.cardio} minuten conditie per week, bv. 3× 30–40 minuten Zone 2 waarbij je nog kan praten.`, "Lopen openen", open("run", 0));
  }
  if (lvl != null && lvl < 1 && r.str.pct >= 100){
    add(40, `Je kracht ligt onder het gemiddelde voor je leeftijd en geslacht. Een gericht krachtprogramma helpt het snelst.`, "Kracht 5/3/1 openen", open("prog-531"));
  }
  if (T.bones && r.str.pct < 100) add(r.str.pct - 1, "Vanaf 40 jaar helpen zware krachttraining en springen (bv. Bootcamp) om je botten sterk te houden.", "Bootcamp openen", open("bootcamp"));
  // the goal that needs the most help
  const behind = (prefs.goals || []).map(g => ({ g, ev: goalEval(g) })).filter(o => !o.ev.done).map(o => Object.assign(o, { pl: goalPlan(o.g) })).filter(o => o.pl && o.pl.verdict && o.pl.verdict !== "ok")[0];
  if (behind){
    const t = behind.ev.type, nm = behind.g.name || "";
    const pick = ["dist", "dur", "pace"].includes(t) ? ["run", 1, "Lopen openen"] : t === "body" ? ["walk", 0, "Wandelen openen"] : t === "freq" ? null : ["prog-531", null, "Kracht 5/3/1 openen"];
    if (pick) add(10, nm ? `Voor je doel ${nm} heb je wat extra nodig.` : "Voor je doel heb je wat extra nodig.", pick[2], open(pick[0], pick[1]));
  }
  const tg = trainGoal();
  if (tg === "fat") add(45, "Vetverlies: houd je krachttraining zwaar genoeg, doe 150–300 minuten cardio per week en eet ±300–500 kcal per dag minder dan je verbruikt.", "Wandelen openen", open("walk", 0));
  else if (tg === "strength") add(50, "Kracht: zware basisoefeningen in 3–6 herhalingen en elke week een klein beetje zwaarder. Een vast programma zoals 5/3/1 helpt.", "Kracht 5/3/1 openen", open("prog-531"));
  else if (tg === "endurance") add(48, "Conditie: doe 80% van je cardio rustig, 1× per week intervallen of tempo, en bouw per week hooguit 10% op.", "Lopen openen", open("run"));
  else if (tg === "athletic") add(52, "Atletisch: wissel kracht, conditie en core af, ±3× per week.", "Atletisch openen", open("ath"));
  else if (r.area.pct < 100) add(55, "Spieropbouw: mik op 10–20 sets per spiergroep per week in 6–12 herhalingen.", "Push / Pull / Legs openen", open("ppl"));
  tips.sort((x, y) => x.score - y.score);
  const lvText = lvl == null ? "" : lvl < 0 ? "Starter" : LEVELS[Math.round(lvl)];
  box.innerHTML = rows.map(x => `<div class="coach-row ${x.pct >= 100 ? "ok" : x.pct >= 60 ? "mid" : "low"}">
      <div class="coach-top"><b>${esc(x.lab)}</b><span>${esc(`${fmt(x.v)} / ${fmt(x.t)} ${x.unit}`)}</span></div>
      <div class="coach-track"><span style="width:${x.pct}%"></span></div>${x.sub ? `<span class="coach-sub">${esc(x.sub)}</span>` : ""}</div>`).join("")
    + (lvText ? `<p class="note">Krachtniveau voor je leeftijd (${age}) en geslacht: <b>${esc(lvText)}</b>.</p>` : `<p class="note">Vul je lichaamsgewicht in voor een krachtniveau volgens leeftijd en geslacht.</p>`)
    + `<div class="coach-tips">${tips.length ? tips.slice(0, 3).map((x, i) => `<div class="coach-tip"><p>${esc(x.text)}</p><button type="button" class="ghost-sm" data-adv="${i}">${esc(x.label)}</button></div>`).join("")
      : `<div class="coach-tip"><p>Mooi in balans: kracht, core, stretchen en conditie zitten allemaal op niveau. Ga zo door!</p></div>`}</div>
    <p class="note">Gemiddelde van de laatste 4 weken. Richtlijnen: 2× per week kracht, 150 minuten conditie, ${T.mobDays}× ${T.balance ? "stretchen en balans" : "stretchen"}.</p>`;
  box.querySelectorAll("[data-adv]").forEach(btn => { btn.onclick = tips[+btn.dataset.adv].act; });
}

