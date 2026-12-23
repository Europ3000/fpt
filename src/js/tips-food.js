// ---------- Tips: training, food and sleep, tuned to where you want to go ----------
// They are worked out from your training goal, scheme, days per week, goals and weight each time you open them.
function tipsSig(){
  const goals = (prefs.goals || []).filter(g => !goalEval(g).done).map(g => JSON.stringify(g)).sort().join(";");
  const kg = latestBw();
  return { goal: trainGoal(), scheme: scheme().id, days: prefs.daysPerWeek || 0, goals, kg: kg ? Math.round(kg * 10) / 10 : 0 };
}
// What changed a lot since you last read your tips (a new goal, scheme or days, or 2 kg or more).
function tipsChanges(){
  const a = prefs.tipsSeen, b = tipsSig(); if (!a) return [];
  return [a.goal !== b.goal && "Trainingsdoel", a.scheme !== b.scheme && "Schema", a.days !== b.days && "Trainingsdagen",
    a.goals !== b.goals && "Doelen", a.kg && b.kg && Math.abs(a.kg - b.kg) >= 2 && "Gewicht"].filter(Boolean);
}
const tipsChanged = () => !prefs.tipsSeen || tipsChanges().length > 0;
// Body weight change per week over the last weeks, or null with too few weigh-ins.
function weightTrend(){
  const pts = Object.entries(prefs.body || {}).filter(([d]) => daysAgo(d) <= 35).sort((a, b) => a[0] < b[0] ? -1 : 1);
  if (pts.length < 2) return null;
  const days = (new Date(pts[pts.length - 1][0]) - new Date(pts[0][0])) / 864e5;
  return days >= 10 ? (pts[pts.length - 1][1] - pts[0][1]) / days * 7 : null;
}
const LIFT_TIPS = {
  "Bench Press": "Voor een zwaardere bench press: versterk je triceps en schouders met close-grip bench press en dips, en train je bovenrug voor een stabiele basis.",
  "Back Squat": "Voor een zwaardere squat: versterk je benen met front squats en leg press, en train je core zodat je romp stevig blijft.",
  "Deadlift": "Voor een zwaardere deadlift: versterk je hamstrings en rug met Romanian deadlifts en rows, en train je grip.",
  "Overhead Press": "Voor een zwaardere overhead press: versterk je triceps en bovenrug, en span je billen en buik aan tijdens het drukken.",
  "Pull-up (added weight)": "Voor meer optrekkracht: versterk je lats en biceps met lat pulldowns en curls, en oefen ook langzaam zakken."
};
function buildTips(){
  const pr = prefs.profile || {}, kg = latestBw(), age = profileAge(pr), cm = pr.height, sex = sexOf();
  const goal = trainGoal(), s = scheme(), days = prefs.daysPerWeek || 3, trend = weightTrend();
  const goals = (prefs.goals || []).map(g => ({ g, ev: goalEval(g) })).filter(o => !o.ev.done);
  const train = [], food = [], sleep = [];
  const weeksTo = d => d ? Math.max(1, Math.round((new Date(d + "T12:00") - new Date()) / 6048e5)) : 0;
  // Training: your goals first
  goals.slice(0, 3).forEach(({ g, ev }) => {
    const wks = weeksTo(g.date);
    if (["max", "e1rm", "wr", "addw", "reps"].includes(ev.type)){
      train.push(ev.cur == null ? (wks ? `${g.name}: doel ${ev.targetText} in ${wks} weken. Train deze oefening 2× per week: een zware dag met 3–5 herhalingen en een volumedag met 8–10.` : `${g.name}: doel ${ev.targetText}. Train deze oefening 2× per week: een zware dag met 3–5 herhalingen en een volumedag met 8–10.`)
        : wks ? `${g.name}: van ${ev.curText} naar ${ev.targetText} in ${wks} weken. Train deze oefening 2× per week: een zware dag met 3–5 herhalingen en een volumedag met 8–10.` : `${g.name}: van ${ev.curText} naar ${ev.targetText}. Train deze oefening 2× per week: een zware dag met 3–5 herhalingen en een volumedag met 8–10.`);
      if ((ev.type === "max" || ev.type === "e1rm") && ev.cur && wks){
        const need = (ev.target - ev.cur) / wks;
        if (need > 2.5) train.push(`Je doel vraagt ±${fw(Math.round(need * 4) / 4)} per week; dat is ambitieus. Kies een latere datum of tel een paar weken extra.`);
        else if (need > 0) train.push(`Daarvoor heb je ±${fw(Math.round(need * 4) / 4)} per week nodig: kleine stappen van 1,25–2,5 kg werken het best.`);
      }
      if (LIFT_TIPS[g.name]) train.push(LIFT_TIPS[g.name]);
    } else if (ev.type === "body" && ev.cur && wks){
      const perWk = (ev.target - ev.cur) / wks;
      if (perWk < 0){
        const pct = -perWk / ev.cur * 100;
        if (pct > 1) food.push(`Je gewichtsdoel vraagt ${fw(Math.round(-perWk * 10) / 10)} per week; dat is snel. Mik op 0,5–1% van je gewicht per week (${fw(Math.round(ev.cur * .005 * 10) / 10)}–${fw(Math.round(ev.cur * .01 * 10) / 10)}) zodat je spieren behoudt.`);
        else food.push(`Je gewichtsdoel vraagt ${fw(Math.round(-perWk * 10) / 10)} per week: haalbaar met een tekort van ±${Math.round(-perWk * 7700 / 7 / 10) * 10} kcal per dag.`);
      } else if (perWk > 0) food.push(`Om ${fw(Math.round(perWk * 10) / 10)} per week bij te komen, eet je ±${Math.round(perWk * 7700 / 7 / 10) * 10} kcal per dag boven je verbruik.`);
    } else if (ev.type === "freq"){
      train.push("Plan je trainingen op vaste dagen in de Weekplanning; zo haal je je doel van trainingen per week makkelijker.");
    } else if (["dist", "time", "dur", "pace"].includes(ev.type)){
      train.push("Voor je conditiedoel: doe 80% van je cardio rustig (je kan nog praten) en 1× per week intervallen of een tempotraining.");
    }
  });
  // Training: your training goal
  ({ muscle: ["Train elke spiergroep 2× per week, met in totaal 10–20 sets per spiergroep per week.",
      "Werk in 6–12 herhalingen en stop 1–3 herhalingen voor falen. Haal je de bovenkant van de range, verhoog dan het gewicht."],
    strength: ["Doe je hoofdoefeningen in 3–6 herhalingen met 2–3 minuten rust; hulpoefeningen mogen in 8–12.",
      "Plan elke 4–6 weken een lichtere week (deload); daarna kom je sterker terug."],
    fat: ["Blijf zwaar trainen: zo verlies je vet en geen spieren.",
      "Wandel 8.000–10.000 stappen per dag en voeg 1–2 korte cardiosessies toe, bv. 20 minuten fietsen of roeien na je krachttraining."],
    endurance: ["Doe 80% van je cardio rustig (je kan nog praten) en 1× per week intervallen of een tempotraining. Bouw je afstand per week hooguit 10% op.",
      "Houd 2 korte krachttrainingen per week aan voor benen en romp: dat voorkomt blessures."],
    athletic: ["Wissel kracht, conditie en core af, bv. 1× zwaar trainen, 1× intervallen en 1× core en beweeglijkheid.",
      "Plan minstens één rustdag per week en doe op rustdagen een lichte wandeling of mobiliteit."] })[goal].forEach(t => train.push(t));
  if (days <= 2) train.push("Met 1 of 2 trainingen per week werkt een full-body-schema het best: elke spiergroep komt dan elke training aan bod.");
  else if (days >= 5) train.push("Train je 5 of meer keer per week? Wissel zware en lichte dagen af en plan minstens één volledige rustdag.");
  if (s.kine) train.push("Je volgt een kinetherapieprogramma: train rond je blessure, niet erdoorheen, en bouw pijnvrij op.");
  if (s.cls) train.push("Groepslessen en Hyrox vragen veel conditie: hou ook 1–2 krachttrainingen per week aan.");
  // Food
  if (kg && cm && age){
    const tdee = (10 * kg + 6.25 * cm - 5 * age + SEX_BMR[sex]) * (days <= 1 ? 1.2 : days <= 3 ? 1.375 : days <= 5 ? 1.55 : 1.725), r = v => Math.round(v / 50) * 50;
    if (goal === "fat") food.unshift(`Eet ±${r(tdee - 450)} kcal per dag: ±450 onder je verbruik van ±${r(tdee)} kcal. Zo verlies je rustig ±0,5 kg per week.`);
    else if (goal === "muscle") food.unshift(`Eet ±${r(tdee + 250)} kcal per dag: ±250 boven je verbruik van ±${r(tdee)} kcal. Zo bouw je spieren met weinig extra vet.`);
    else food.unshift(`Eet rond je verbruik van ±${r(tdee)} kcal per dag; op zware trainingsdagen mag het wat meer zijn.`);
  } else food.unshift("Vul je leeftijd, lengte en gewicht in bij Instellingen; dan krijg je een calorieadvies op maat.");
  if (kg){
    const lo = Math.round(kg * (goal === "fat" ? 1.8 : 1.6)), hi = Math.round(kg * 2.2);
    food.push(`Eet ${lo}–${hi} g eiwit per dag, verdeeld over 3–5 maaltijden van 25–40 g.`);
    food.push(`Drink ±${fmt(Math.round(kg * .033 * 2) / 2)} liter water per dag, en meer op warme of zware dagen.`);
  } else food.push("Eet 1,6–2,2 g eiwit per kg lichaamsgewicht per dag, verdeeld over 3–5 maaltijden.");
  const losing = goal === "fat" || goals.some(o => o.ev.type === "body" && o.ev.target < (o.ev.cur || 0));
  if (trend == null) food.push("Weeg je 2–3× per week 's ochtends; dan stemt FPT je tips af op hoe je gewicht verloopt.");
  else if (losing && kg){
    if (trend < -kg * .01) food.push("Je verliest meer dan 1% van je gewicht per week. Eet ±150 kcal meer, zodat je je spieren behoudt.");
    else if (trend > -.1) food.push("Je gewicht daalt de laatste weken nauwelijks. Eet ±150 kcal minder per dag of wandel elke dag 2.000 stappen extra.");
    else food.push(`Je verliest ±${fw(Math.round(-trend * 10) / 10)} per week: een mooi tempo, ga zo door.`);
  } else if (goal === "muscle" && kg){
    if (trend < .05) food.push("Je gewicht stijgt nauwelijks. Eet ±150 kcal per dag meer als je spieren wil bijbouwen.");
    else if (trend > kg * .005) food.push(`Je komt ±${fw(Math.round(trend * 10) / 10)} per week bij; iets trager beperkt het extra vet.`);
  }
  if (goal === "fat") food.push("Vul je bord voor de helft met groenten en drink geen calorieën: frisdrank, sap en alcohol tellen snel op.");
  else food.push("Eet 1–3 uur voor je training koolhydraten en eiwit, bv. havermout met yoghurt, en na je training een eiwitrijke maaltijd.");
  if ((goal !== "fat" && goal !== "endurance") || goals.some(o => LIFT_TIPS[o.g.name])) food.push("Creatine (3–5 g per dag) is het best onderzochte supplement voor kracht en spiermassa. Overleg met je arts als je nierproblemen hebt.");
  // Sleep and recovery
  sleep.push("Slaap 7–9 uur per nacht: spieren herstellen en groeien vooral tijdens je slaap.");
  if (goal === "strength" || goals.some(o => ["max", "e1rm", "wr", "addw"].includes(o.ev.type))) sleep.push("Slaap de nacht voor een zware dag extra goed: kracht en focus dalen merkbaar na een korte nacht.");
  if (losing) sleep.push("Wie te weinig slaapt, heeft meer honger en zin in zoet. Goed slapen helpt je afvallen.");
  sleep.push("Drink na 14 uur geen koffie meer en leg je scherm 30–60 minuten voor het slapengaan weg.");
  sleep.push("Hou een vaste bedtijd, ook in het weekend, en slaap in een donkere, koele kamer (16–19 °C).");
  if (days >= 5) sleep.push("Let op signalen van overtraining: slecht slapen, zware benen en minder kracht. Neem dan een extra rustdag.");
  if (age >= 50) sleep.push("Vanaf 50 duurt herstel wat langer: gun grote spiergroepen 48–72 uur rust.");
  return { train, food, sleep, goals, goal, s, days };
}
function openTips(){
  const t = buildTips(), changes = tipsChanges(), sh = $("shareSheet");
  const list = items => `<ul class="tips-list">${items.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
  sh.setAttribute("aria-label", "Tips");
  sh.querySelector(".ss-body").innerHTML = `<h2>Tips voor jou</h2>
    <p class="note">Training, voeding en slaap, op maat van waar je naartoe wilt. Verander je je doel, schema, doelen of gewicht sterk, dan passen de tips zich aan.</p>
    <div class="tips-for"><span>${esc(TRAIN_GOALS[t.goal][0])}</span><span>${esc(t.s.name)}</span><span>${t.days === 1 ? "1 dag per week" : `${t.days} dagen per week`}</span>${t.goals.slice(0, 3).map(o => `<span>${esc(goalLabel(o.g.name))}</span>`).join("")}</div>
    ${changes.length ? `<div class="tips-upd"><b>Je tips zijn bijgewerkt na een grote wijziging:</b>${changes.map(c => `<span>${esc(c)}</span>`).join("")}</div>` : ""}
    <section class="tips-sec"><h3>🏋️ Training</h3>${list(t.train)}</section>
    <section class="tips-sec"><h3>🍽️ Voeding</h3>${list(t.food)}</section>
    <section class="tips-sec"><h3>😴 Slaap en herstel</h3>${list(t.sleep)}</section>
    <p class="note">Algemene tips, geen vervanging voor advies van een arts of diëtist.</p>`;
  sh.hidden = false;
  prefs.tipsSeen = tipsSig(); savePrefs();
}


// ---------- Target weight: a body-weight goal with its own quick form ----------
const isBodyGoal = g => g.name === "__body" && g.type === "body";
const bodyGoals = () => (prefs.goals || []).filter(isBodyGoal).sort((a, b) => (a.date || "9") < (b.date || "9") ? -1 : (a.date || "9") > (b.date || "9") ? 1 : 0);
const bodyGoalDone = g => { const kg = latestBw(); if (!kg) return false; const st = g.start || kg; return st > g.v ? kg <= g.v + .05 : st < g.v ? kg >= g.v - .05 : true; };
// The target you are working towards now: the first one that is not reached yet and not past its date;
// otherwise the first unreached one, otherwise the last one.
const bodyGoal = () => { const all = bodyGoals(); return all.find(g => !bodyGoalDone(g) && (!g.date || g.date >= today())) || all.find(g => !bodyGoalDone(g)) || all[all.length - 1]; };
const LOSE_STRENGTH = ["Back Squat", "Romanian Deadlift", "Bench Press", "Barbell Row", "Overhead Press"];
const LOSE_BURN = ["Kettlebell Swing", "Burpee", "Mountain Climber", "Walking Lunge", "Farmer's Walk"];
const GAIN_LIFTS = ["Back Squat", "Deadlift", "Bench Press", "Barbell Row", "Overhead Press", "Pull-up (added weight)", "Chest Dip"];
const exChips = (names, cls = "") => `<div class="ex-chips">${names.map(n => `<span class="ex-chip${cls}" translate="no">${esc(n)}</span>`).join("")}</div>`;
function renderTargetWeight(){
  const g = bodyGoal(), kg = latestBw(), all = bodyGoals(), open = !!prefs.twOpen;
  $("twUnit").textContent = U();
  $("twBody").hidden = !open; $("twToggle").setAttribute("aria-expanded", open);
  $("twToggle").querySelector(".chev").textContent = open ? "▾" : "▸";
  $("twCount").textContent = all.length ? `(${all.length})` : "";
  $("twToggle").onclick = () => { prefs.twOpen = !prefs.twOpen; savePrefs(); renderTargetWeight(); };
  if (document.activeElement !== $("twKg")) $("twKg").value = "";
  if (document.activeElement !== $("twDate")) $("twDate").value = addDays(g && g.date && g.date >= today() ? g.date : today(), 84);
  $("twList").innerHTML = all.map(t => {
    const dn = bodyGoalDone(t), nx = t === g && !dn;
    return `<div class="tw-item${nx ? " next" : ""}${dn ? " done" : ""}"><span><b>${fw(Math.round(t.v * 10) / 10)}</b>${t.date ? ` <small>${esc(shortDate(t.date))}</small>` : ""}${dn ? " ✓" : nx && all.length > 1 ? ` <small>${esc("Nu")}</small>` : ""}</span><button type="button" data-twx="${esc(t.date || "")}|${t.v}" aria-label="Streefgewicht verwijderen">×</button></div>`;
  }).join("");
  $("twList").querySelectorAll("[data-twx]").forEach(b => b.onclick = () => {
    const sn = takeSnapshot(), key = b.dataset.twx;
    prefs.goals = (prefs.goals || []).filter(t => !(isBodyGoal(t) && `${t.date || ""}|${t.v}` === key));
    savePrefs(); renderGoals(); renderBodyWeight(); renderFood(); undoToast("Streefgewicht verwijderd", sn);
  });
  let note = "", ex = "";
  if (g && kg){
    const diff = g.v - kg, wks = g.date ? Math.max(1, Math.round((new Date(g.date + "T12:00") - new Date()) / 6048e5)) : 0;
    if (Math.abs(diff) < .3) note = "Je zit op je streefgewicht. Hou het vast met je huidige voeding en training.";
    else {
      const amt = fw(Math.round(Math.abs(diff) * 10) / 10), per = fw(Math.round(Math.abs(diff) / Math.max(1, wks) * 10) / 10);
      note = diff < 0 ? (wks ? `Nog ${amt} eraf in ${wks} weken: ±${per} per week.` : `Nog ${amt} eraf.`) : (wks ? `Nog ${amt} erbij in ${wks} weken: ±${per} per week.` : `Nog ${amt} erbij.`);
    }
    if (diff <= -.3) ex = `<div class="tw-ex"><p class="label">Oefeningen die helpen</p>
        <p class="note">Krachttraining om je spieren te behouden:</p>${exChips(LOSE_STRENGTH)}
        <p class="note">Extra verbranding als circuit: 3–4 rondes, 40 s werken en 20 s rust.</p>${exChips(LOSE_BURN, " burn")}
        <p class="note">Cardio: 2× per week 20–30 minuten roeien, fietsen of hellingwandelen na je krachttraining.</p>
        <p class="note">Wandel elke dag ±5 km tegen ±4,5 km/u (ongeveer een uur): dat verbrandt ±${Math.round(3.8 * kg * 67 / 60 / 10) * 10} kcal extra, vooral uit vet. Je vindt het bij Cardio → Wandelen.</p></div>`;
    else if (diff >= .3) ex = `<div class="tw-ex"><p class="label">Oefeningen die helpen</p>
        <p class="note">Zware basisoefeningen in 6–10 herhalingen, zodat je vooral spieren bijbouwt:</p>${exChips(GAIN_LIFTS)}
        <p class="note">Hou cardio kort en eet ±250 kcal boven je verbruik.</p></div>`;
  } else if (g) note = "Vul eerst je huidige gewicht in bij Lichaamsgewicht.";
  else note = "Zet een streefgewicht; je ziet het dan ook als lijn in je gewichtsgrafiek. Met meerdere data werk je stap voor stap naar je einddoel.";
  $("twNote").textContent = note;
  $("twEx").innerHTML = ex;
}
$("twForm").addEventListener("submit", e => {
  e.preventDefault();
  const v = parseFloat($("twKg").value.trim().replace(",", ".")), kgT = fromU(v);
  if (!(kgT >= 30 && kgT <= 300)){ toast(`Vul een streefgewicht in ${U()} in.`); return; }
  const date = $("twDate").value || addDays(today(), 84);
  // One target per date: adding a second one for the same date replaces it.
  prefs.goals = (prefs.goals || []).filter(g => !(isBodyGoal(g) && g.date === date)).concat([{ name: "__body", type: "body", v: kgT, date, start: latestBw() || kgT }]);
  savePrefs(); $("twKg").value = ""; renderGoals(); renderBodyWeight(); renderFood(); toast("Streefgewicht toegevoegd");
});

// ---------- Nutrition: calories, macros, how to tune your training, and food tips ----------
function renderFood(){
  const box = $("foodBody"); if (!box) return;
  const pr = prefs.profile || {}, kg = latestBw(), age = profileAge(pr), cm = pr.height, sex = sexOf(), goal = trainGoal(), days = prefs.daysPerWeek || 3;
  const bg = bodyGoal(), losing = goal === "fat" || !!(bg && kg && bg.v < kg - .3), gaining = !losing && (goal === "muscle" || !!(bg && kg && bg.v > kg + .3));
  let tiles = "";
  if (kg && cm && age){
    const tdee = (10 * kg + 6.25 * cm - 5 * age + SEX_BMR[sex]) * (days <= 1 ? 1.2 : days <= 3 ? 1.375 : days <= 5 ? 1.55 : 1.725);
    const kcal = Math.round((losing ? tdee - 450 : gaining ? tdee + 250 : tdee) / 50) * 50;
    const pg = losing ? 2 : 1.8, prot = Math.round(kg * pg), fat = Math.round(kg * (losing ? .8 : 1)), carb = Math.max(0, Math.round((kcal - prot * 4 - fat * 9) / 4 / 5) * 5);
    const t = (lab, v, sub) => `<div class="tile pm"><small>${lab}</small><strong>${v}</strong><em>${sub}</em></div>`;
    tiles = `<div class="food-tiles">${t("Calorieën", kcal + " kcal", losing ? "per dag, ±450 onder je verbruik" : gaining ? "per dag, ±250 boven je verbruik" : "per dag, rond je verbruik")}
      ${t("Eiwit", prot + " g", `${fmt(pg)} g per kg lichaamsgewicht`)}${t("Vet", fat + " g", "vooral uit noten, olijfolie en vis")}${t("Koolhydraten", carb + " g", "brandstof voor je training")}</div>`;
  } else tiles = `<p class="note">Vul je leeftijd, lengte en gewicht in bij Instellingen; dan krijg je een calorieadvies op maat.</p>`;
  const train = losing ? ["Blijf minstens 3× per week krachttraining doen. Bij afvallen verlies je anders ook veel spiermassa, en spieren houden je verbranding hoog.",
      "Hou de zware basisoefeningen in je schema (squat, deadlift, bench press, rows) en probeer je gewichten te behouden.",
      "Voeg 2× per week 20–30 minuten cardio toe na je krachttraining, of wandel elke dag 8.000–10.000 stappen."]
    : gaining ? ["Train elke spiergroep 2× per week zwaar genoeg: zonder trainingsprikkel wordt extra eten vooral vet.",
      "Beperk cardio tot 1–2 korte sessies per week, zodat je calorieën naar spiergroei gaan."]
    : ["Eet voldoende koolhydraten op zware dagen: ze zijn de brandstof voor je zware sets.",
      "Blijf op of net boven je verbruik eten; afvallen en tegelijk veel sterker worden lukt zelden."];
  const extra = losing ? ["Eet bij elke maaltijd een eiwitbron: eiwit verzadigt het best en beschermt je spieren.",
      "Kies veel vezels: groenten, fruit, volle granen en peulvruchten houden je langer vol.",
      "Hou eiwitrijke snacks bij de hand, zoals skyr, platte kaas, eieren of een handje noten.",
      "Mik op 0,5–1% van je gewicht per week; sneller afvallen kost vooral spiermassa."]
    : gaining ? ["Eet 4–5 keer per dag; zo wordt meer eten makkelijker.",
      "Neem na je training binnen 2 uur een maaltijd met eiwit en koolhydraten.",
      "Een eiwitbron voor het slapengaan, zoals kwark of skyr, helpt je spieren 's nachts herstellen."]
    : ["Eet 1–3 uur voor je training een maaltijd met koolhydraten en eiwit.",
      "Drink genoeg: al 2% vochtverlies kost merkbaar kracht."];
  const tips = buildTips().food.slice(1).concat(extra);
  const main = scheme(), addon = ADDON_IDS.includes(main.id) || main.cls || main.crd || main.kine || main.mind;
  const btns = [];
  if (losing && goal !== "fat") btns.push(`<button class="ghost" type="button" data-fd="goal-fat">Trainingsdoel op Vetverlies</button>`);
  if (gaining && goal !== "muscle") btns.push(`<button class="ghost" type="button" data-fd="goal-muscle">Trainingsdoel op Spieropbouw</button>`);
  if (losing && !addon) btns.push(`<button class="ghost" type="button" data-fd="walk">Wandelen na je krachtdagen</button>`);
  box.innerHTML = `<div class="tips-for"><span>${losing ? "Afvallen" : gaining ? "Spieren opbouwen" : "Sterker worden"}</span>${bg ? `<span>Streefgewicht ${fw(Math.round(bg.v * 10) / 10)}</span>` : ""}</div>
    ${tiles}
    <section class="food-sec"><h3>Je training afstemmen</h3><ul class="tips-list">${train.map(x => `<li>${esc(x)}</li>`).join("")}</ul>${btns.length ? `<div class="food-btns">${btns.join("")}</div>` : ""}</section>
    <section class="food-sec"><h3>Voedingstips</h3><ul class="tips-list">${tips.map(x => `<li>${esc(x)}</li>`).join("")}</ul></section>
    <p class="note">Algemene tips, geen vervanging voor advies van een arts of diëtist.</p>`;
  box.querySelectorAll("[data-fd]").forEach(b => b.onclick = () => {
    const a = b.dataset.fd;
    if (a === "goal-fat"){ setTrainGoal("fat"); toast("Je trainingsdoel staat nu op Vetverlies."); }
    else if (a === "goal-muscle"){ setTrainGoal("muscle"); toast("Je trainingsdoel staat nu op Spieropbouw."); }
    else {
      prefs.after = Object.assign({}, prefs.after);
      main.days.forEach((d, i) => { if (!d.ex.every(e => e[5] === "cardio")) prefs.after[dayKey(main, i)] = "walk"; });
      savePrefs(); render(); toast("Wandelen volgt nu na je krachtdagen.");
    }
    renderFood();
  });
}

// Share a past training from the log
function openShareSheet(date){
  const sm = daySummary(date), sh = $("shareSheet");
  sh.setAttribute("aria-label", "Training delen");
  sh.querySelector(".ss-body").innerHTML = `<h2>${esc(tr("Training delen"))}</h2><p class="note">${esc(longDate(date))} · ${esc(sm.title)}</p>${shareButtons()}`;
  sh.hidden = false;
  wireShare(sh.querySelector(".ss-body"), sm);
}

