// ---------- Strength level against bodyweight standards ----------
// Estimated 1RM ÷ bodyweight for beginner, novice, intermediate, advanced, elite (based on common strength standards).
const STANDARDS = {
  man:   { "Bench Press":[0.5,0.75,1,1.5,2], "Back Squat":[0.75,1.25,1.5,2.25,2.75], "Deadlift":[1,1.5,2,2.5,3], "Overhead Press":[0.35,0.55,0.75,1,1.3], "Barbell Row":[0.5,0.75,1,1.25,1.75] },
  vrouw: { "Bench Press":[0.25,0.5,0.75,1,1.5], "Back Squat":[0.5,0.75,1.25,1.5,2], "Deadlift":[0.5,1,1.25,1.75,2.5], "Overhead Press":[0.2,0.35,0.5,0.75,1], "Barbell Row":[0.25,0.4,0.65,0.9,1.2] }
};
// "Anders": the calculations use the average of the values for men and women.
STANDARDS.anders = Object.fromEntries(Object.keys(STANDARDS.man).map(l => [l, STANDARDS.man[l].map((v, i) => Math.round((v + STANDARDS.vrouw[l][i]) / 2 * 100) / 100)]));
const sexOf = () => ["man", "vrouw", "anders"].includes(prefs.sex) ? prefs.sex : "man";
const SEX_BMR = { man: 5, vrouw: -161, anders: -78 };
const LEVELS = ["Beginner", "Gevorderde beginner", "Gemiddeld", "Gevorderd", "Expert"];
const LIFT_WHY = {
  "Bench Press": "Bankdrukken toont de duwkracht van je borst, schouders en triceps.",
  "Back Squat": "De squat toont de kracht van je benen en billen.",
  "Deadlift": "De deadlift toont de kracht van je hele achterkant: rug, billen en hamstrings.",
  "Overhead Press": "De overhead press toont de kracht van je schouders en triceps. De cijfers liggen lager omdat kleinere spieren het werk doen.",
  "Barbell Row": "Roeien met de stang toont de trekkracht van je rug en biceps.",
  "Pull-up (added weight)": "Bij optrekken telt je eigen lichaam mee als gewicht, plus wat je extra aanhangt. Hiervoor zijn er geen vaste niveaus."
};
// Follows the exercise picker of Vooruitgang (statsEx); "Alle oefeningen" shows every lift with a standard.
function renderStrength(){
  const sex = sexOf(), std = STANDARDS[sex], lifts = Object.keys(std).filter(l => statsAll || keyOf(l) === statsEx);
  const bw = Object.entries(prefs.body || {}).sort((a, b) => a[0] < b[0] ? -1 : 1).pop();
  if (!lifts.length) $("strength").innerHTML = `<p class="note">Voor deze oefening zijn er geen vaste niveaus. Die bestaan alleen voor bankdrukken, squat, deadlift, overhead press en roeien met de stang.</p>`;
  else if (!bw){ $("strength").innerHTML = `<p class="note">Vul eerst je lichaamsgewicht in (blok Lichaamsgewicht). Je kracht wordt vergeleken met wat gebruikelijk is voor jouw gewicht.</p>`; }
  else {
    const rows = lifts.map(lift => {
      const k = keyOf(lift); let best = 0;
      Object.keys(log).filter(d => daysAgo(d) <= 120).forEach(d => ((log[d].ex[k] || { sets: [] }).sets).forEach(st => { if (st.w > 0 && st.r) best = Math.max(best, e1rm(st)); }));
      if (!best) return `<div class="lvl"><div class="goal-top"><b>${esc(lift)}</b><span>${statsAll ? "nog niet gelogd" : "geen sets in de laatste 4 maanden"}</span></div></div>`;
      const ratio = best / bw[1], th = std[lift];
      let lv = 0; th.forEach((t, i) => { if (ratio >= t) lv = i; });
      const next = th[lv + 1];
      const pos = Math.min(100, ratio / th[4] * 100);
      return `<div class="lvl"><div class="goal-top"><b>${esc(lift)}</b><span>1RM ≈ ${fw(Math.round(best * 2) / 2)} · ${fmt(Math.round(ratio * 100) / 100)}× lichaamsgewicht</span></div>
        <div class="lvl-track">${th.map(t => `<i style="left:${t / th[4] * 100}%"></i>`).join("")}<span class="lvl-dot" style="left:${pos}%"></span></div>
        <p class="note"><b class="lvl-name">${ratio < th[0] ? "Starter" : LEVELS[lv]}</b>${next ? ` · volgend niveau bij ${fw(Math.round(next * bw[1] * 2) / 2)} (1RM)` : " · top!"}</p></div>`;
    }).join("");
    $("strength").innerHTML = `${rows}<p class="note">Op basis van je beste geschatte 1RM (laatste 4 maanden) en je lichaamsgewicht (${fw(bw[1])}). Streepjes: beginner → expert.</p>`;
  }
}

// ---------- Profile: age, height, weight, sex → body and training metrics ----------
const CARDIO_MET = { "Loopband": 9, "Hellingwandelen": 6, "Lopen": 9.8, "Spinning": 7.5, "Roeien": 7, "Traploper": 9, "Crosstrainer": 5, "Air bike": 10, "SkiErg": 8, "Springtouw": 11, "HIIT-intervallen": 9, "Ligfiets": 5.5, "Arc trainer": 6, "VersaClimber": 10, "Stepper": 6, "Curved loopband": 10, "Armergometer": 4.5, "Battle ropes": 10, "Wandelen": 3.8, "Zwemmen": 6,
  "Zumba": 6.5, "Yoga": 3, "BBB": 5, "Pilates": 3.5, "Bootcamp": 8, "Step aerobics": 7, "BodyPump": 5.5, "CrossFit WOD": 8, "Hyrox training": 9 };
HYROX_STATIONS.forEach(([n]) => { CARDIO_MET[n] = 9; });
for (let i = 1; i <= 8; i++) CARDIO_MET[HYROX_RUN(i)] = 10.5;
// Age coefficients for strength (Foster for teens, McCulloch from 40): compare yourself fairly with adults of 23–40.
function ageFactor(a){
  if (!a) return 1;
  if (a < 23) return 1 + Math.min(9, 23 - a) * .03;
  const T = [[40, 1], [45, 1.05], [50, 1.13], [55, 1.21], [60, 1.32], [65, 1.44], [70, 1.56], [80, 1.85]];
  if (a <= 40) return 1;
  for (let i = 1; i < T.length; i++) if (a <= T[i][0]) return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * (a - T[i - 1][0]) / (T[i][0] - T[i - 1][0]);
  return T[T.length - 1][1];
}
function dots(total, bw, sex){
  if (sex === "anders") return (dots(total, bw, "man") + dots(total, bw, "vrouw")) / 2;
  const c = sex === "vrouw" ? [-57.96288, 13.6175032, -.1126655495, .0005158568, -.0000010706] : [-307.75076, 24.0900756, -.1918759221, .0007391293, -.000001093];
  const b = Math.min(sex === "vrouw" ? 150 : 210, Math.max(sex === "vrouw" ? 40 : 40, bw));
  return total * 500 / (c[0] + c[1] * b + c[2] * b * b + c[3] * b ** 3 + c[4] * b ** 4);
}
function latestBw(){ const e = Object.entries(prefs.body || {}).sort((a, b) => a[0] < b[0] ? -1 : 1).pop(); return e ? e[1] : null; }
// Minutes of one training day: first to last set, plus warm-up; cardio counts its own minutes.
function sessionMinutes(d){
  const ts = Object.values(log[d].ex).filter(e => !cardioType(e.name)).flatMap(e => e.sets.map(x => new Date(x.t).getTime())).sort((a, b) => a - b);
  if (!ts.length) return 0;
  const n = ts.length, span = (ts[n - 1] - ts[0]) / 60000;
  return Math.min(150, Math.max(n * 2.5, span + 4));
}
function kcalParts(d, kg){
  const lift = sessionMinutes(d) / 60 * 5 * kg;   // strength training ≈ 5 MET
  const cardio = (log[d].cardio || []).reduce((a, c) => a + (c.kcal || (CARDIO_MET[c.type] || 7) * kg * (c.min || 0) / 60), 0);
  return { lift, cardio };
}
function trainingKcal(d, kg){ const k = kcalParts(d, kg); return Math.round(k.lift + k.cardio); }
// ---------- Calorie burn: per week, per training and how strength and cardio share it ----------
function renderKcal(){
  if (!$("kcalWeeks")) return;
  const kg = latestBw();
  if (!kg){
    $("kcalWeeks").innerHTML = ""; $("kcalSplit").innerHTML = "";
    $("kcalNote").textContent = "Vul je lichaamsgewicht in (Instellingen → Taal en profiel, of Lichaamsgewicht), dan berekent de app je calorieverbruik.";
    return;
  }
  const per = {};
  let lift4 = 0, cardio4 = 0;
  Object.keys(log).forEach(d => {
    const k = kcalParts(d, kg), tot = k.lift + k.cardio; if (!tot) return;
    const w = weekOf(d); per[w] = (per[w] || 0) + tot;
    if (daysAgo(d) < 28){ lift4 += k.lift; cardio4 += k.cardio; }
  });
  const total4 = Math.round(lift4 + cardio4), best = Math.round(Math.max(0, ...Object.values(per)));
  weekBars("kcalWeeks", per, (v, short) => short ? (v >= 1000 ? fmt(Math.round(v / 100) / 10) + "k" : String(Math.round(v))) : Math.round(v) + " kcal");
  const lp = total4 ? Math.round(lift4 / total4 * 100) : 0;
  $("kcalSplit").innerHTML = total4 ? `<div class="bal"><div class="goal-top"><b>${esc(`Kracht ${lp}% · cardio ${100 - lp}%`)}</b><span>${esc(`${Math.round(lift4)} / ${Math.round(cardio4)} kcal`)}</span></div>
    <div class="bal-track"><span style="width:${lp}%"></span></div></div>` : "";
  // what training adds to a normal day, next to the resting burn from the profile
  const pr = prefs.profile || {}, age = profileAge(pr), cm = pr.height, sex = sexOf();
  const perDay = Math.round(total4 / 28), parts = [];
  if (age && cm){
    const bmr = Math.round(10 * kg + 6.25 * cm - 5 * age + SEX_BMR[sex]);
    parts.push(`Rustverbranding ±${bmr} kcal per dag; je trainingen voegen daar gemiddeld ±${perDay} kcal per dag aan toe.`);
  } else parts.push(`Je trainingen verbruiken gemiddeld ±${perDay} kcal per dag. Vul leeftijd en lengte in voor je rustverbranding.`);
  if (best) parts.push(`Beste week: ±${best} kcal.`);
  parts.push("Schatting met MET-waarden en je gewicht; calorieën die je zelf invult bij cardio tellen exact mee.");
  $("kcalNote").innerHTML = parts.map(x => `<span>${esc(x)}</span>`).join(" ");
}
// Age goes up by itself: one year for every year since you filled it in.
function profileAge(pr){
  if (pr && pr.birth){
    const b = new Date(pr.birth + "T12:00"), n = new Date();
    let a = n.getFullYear() - b.getFullYear();
    if (n.getMonth() < b.getMonth() || (n.getMonth() === b.getMonth() && n.getDate() < b.getDate())) a--;
    return a > 0 ? a : undefined;
  }
  if (!pr || !pr.age) return undefined;
  const since = pr.ageSet ? Math.floor((Date.now() - new Date(pr.ageSet + "T12:00").getTime()) / (365.2425 * 864e5)) : 0;
  return pr.age + Math.max(0, since);
}
const ageNote = pr => profileAge(pr) ? `${profileAge(pr)} jaar` : "";
// Birth date as three lists (day, month, year), so nobody has to page back through a calendar.
// The hidden input holds the yyyy-mm-dd value and gets the "change" once all three are chosen.
const birthParts = id => ["bd-d", "bd-m", "bd-y"].map(c => $(id + "Pick").querySelector("." + c));
function birthFill(id){
  const [d, m, y] = birthParts(id), keep = [d.value, m.value, y.value];
  const opt = (v, text, attr = "") => `<option value="${v}"${attr}>${text}</option>`, two = n => String(n).padStart(2, "0");
  d.innerHTML = opt("", "Dag") + Array.from({ length: 31 }, (_, i) => opt(two(i + 1), i + 1)).join("");
  m.innerHTML = opt("", "Maand") + Array.from({ length: 12 }, (_, i) => opt(two(i + 1), esc(new Date(2000, i, 15).toLocaleDateString(LOC(), { month: "long" })), ' translate="no"')).join("");
  // The empty "Jaar" sits around age 30: the list opens there, so most people are only a few rows away.
  const now = new Date().getFullYear();
  y.innerHTML = Array.from({ length: 91 }, (_, i) => now - 10 - i).map(n => (n === now - 30 ? opt("", "Jaar") : "") + opt(n, n)).join("");
  [d.value, m.value, y.value] = keep;
}
function birthShow(id, iso){
  const parts = birthParts(id), [d, m, y] = parts;
  if (parts.includes(document.activeElement)) return;
  if (iso) [y.value, m.value, d.value] = iso.split("-");
  else if ($(id).value) d.value = m.value = y.value = "";   // half-made choices stay
  $(id).value = iso || "";
}
function birthPicked(id){
  const [d, m, y] = birthParts(id);
  if (d.value && m.value){   // 31 februari becomes the last day of February
    const last = new Date(+y.value || 2000, +m.value, 0).getDate();
    if (+d.value > last) d.value = String(last);
  }
  const all = d.value && m.value && y.value, none = !d.value && !m.value && !y.value;
  if (!all && !none) return;
  $(id).value = all ? `${y.value}-${m.value}-${d.value}` : "";
  $(id).dispatchEvent(new Event("change"));
}
["pBirth", "wBirth"].forEach(id => { birthFill(id); birthParts(id).forEach(s => s.addEventListener("change", () => birthPicked(id))); });
function renderProfile(){
  const pr = prefs.profile || {}, sex = sexOf(), kg = latestBw(), age = profileAge(pr), cm = pr.height;
  if (pr.age && !pr.ageSet){ pr.ageSet = today(); savePrefs(); }
  $("pWUnit").textContent = U();
  const setVal = (id, v) => { const el = $(id); if (document.activeElement !== el) el.value = v ? String(v).replace(".", ",") : ""; };
  birthShow("pBirth", pr.birth);
  $("pAgeNote").textContent = ageNote(pr);
  setVal("pHeight", cm); setVal("pWeight", kg ? fmt(toU(kg)) : "");
  const waist = latestWaist();
  renderWaist();
  $("pSex").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === sex));
  const missing = [!age && "leeftijd", !cm && "lengte", !kg && "gewicht"].filter(Boolean);
  // Lichaamsvet% en spiermassa staan al bij Fysiologie (gemeten); hier alleen wat daar niet staat.
  const tiles = [], tile = (key, label, val, sub, cls = "") => tiles.push({ key, html: `<div class="tile pm${cls}" data-pm="${key}">${TILE_ORDER}<small>${label}</small><strong>${val}</strong><em>${sub}</em></div>` });
  const dates = Object.keys(log).sort(), last28 = dates.filter(d => daysAgo(d) < 28), perWeek = last28.length / 4;
  if (kg && cm){
    const bmi = kg / (cm / 100) ** 2, cat = bmi < 18.5 ? "ondergewicht" : bmi < 25 ? "gezond gewicht" : bmi < 30 ? "overgewicht" : "obesitas";
    tile("bmi", "BMI", fmt(Math.round(bmi * 10) / 10), cat + (bmi >= 25 && perWeek >= 3 ? " · spiermassa telt mee" : ""), bmi >= 18.5 && bmi < 25 ? " ok" : "");
    // measured by your scale (last 60 days) beats any estimate
    const measured = k => { const e = Object.entries(prefs.well || {}).filter(([d, o]) => o[k] != null && daysAgo(d) <= 60).sort((a, b) => a[0] < b[0] ? -1 : 1).pop(); return e ? e[1][k] : null; };
    const mFat = measured("bf");
    if (waist || mFat){
      // Relative fat mass (height and waist), averaged with the BMI–age formula when your age is known.
      const rfm = waist ? (sex === "vrouw" ? 76 : sex === "anders" ? 70 : 64) - 20 * (cm / waist) : 0;
      const deur = age ? 1.2 * bmi + .23 * age - 10.8 * (sex === "vrouw" ? 0 : sex === "anders" ? .5 : 1) - 5.4 : null;
      const fat = mFat || Math.max(3, Math.min(60, deur == null ? rfm : (rfm + deur) / 2)), lean = kg * (1 - fat / 100);
      tile("fatfree", "Vetvrije massa", fw(Math.round(lean * 2) / 2), "spieren, botten, organen en water");
    } else {
      const leanF = .252 * kg + .473 * cm - 48.3, leanM = .407 * kg + .267 * cm - 19.2, lean = sex === "vrouw" ? leanF : sex === "anders" ? (leanF + leanM) / 2 : leanM;
      tile("fatfree", "Vetvrije massa", fw(Math.round(lean * 2) / 2), `geschat · ±${Math.round(100 - lean / kg * 100)}% vet`);
    }
  }
  if (kg && cm && age){
    const bmr = 10 * kg + 6.25 * cm - 5 * age + SEX_BMR[sex];
    const f = perWeek < .75 ? 1.2 : perWeek < 2.5 ? 1.375 : perWeek < 4.5 ? 1.55 : 1.725;
    tile("bmr", "Rustverbranding", Math.round(bmr) + " kcal", "per dag, in volledige rust");
    tile("energy", "Energie per dag", Math.round(bmr * f) + " kcal", `bij ${fmt(Math.round(perWeek * 10) / 10)} trainingen per week`);
  }
  if (kg) tile("protein", "Eiwit per dag", `${Math.round(kg * 1.6)}–${Math.round(kg * 2.2)} g`, "1,6–2,2 g per kg voor spiergroei");
  if (age){
    const max = Math.round(208 - .7 * age);
    tile("maxhr", "Maximale hartslag", max + " bpm", `zone 2 (duur): ${Math.round(max * .6)}–${Math.round(max * .7)} bpm`);
  }
  // Calories of your trainings
  if (kg && dates.length){
    const lastD = dates[dates.length - 1], week = dates.filter(d => daysAgo(d) < 7).reduce((a, d) => a + trainingKcal(d, kg), 0);
    tile("lastsession", "Laatste training", trainingKcal(lastD, kg) + " kcal", `${Math.round(sessionMinutes(lastD) + (log[lastD].cardio || []).reduce((a, c) => a + (c.min || 0), 0))} min · ${relDate(lastD).toLowerCase()}`);
    tile("weekburn", "Verbrand deze week", week + " kcal", "met trainen, geschat");
  }
  const inPhys = t => t.key === "bmi" || t.key === "fatfree", pmTiles = byPrefOrder(tiles.filter(t => !inPhys(t)), prefs.pmOrder || []);
  physExtra = tiles.filter(inPhys);
  // Strength relative to body weight, corrected for age
  let strHtml = "";
  if (kg){
    const af = ageFactor(age), best = {};
    ["Bench Press", "Back Squat", "Deadlift", "Overhead Press", "Barbell Row", "Pull-up (added weight)"].forEach(lift => {
      const k = keyOf(lift); let b = 0;
      Object.keys(log).filter(d => daysAgo(d) <= 120).forEach(d => ((log[d].ex[k] || { sets: [] }).sets).forEach(st => {
        const w = lift.startsWith("Pull-up") ? (st.w || 0) + kg : st.w;
        if (w > 0 && st.r) b = Math.max(b, e1rm({ w, r: st.r }));
      }));
      if (b) best[lift] = b;
    });
    const x100 = v => v.toFixed(2).replace(".", DEC());
    const why = (key, body) => `<details class="why" data-why="${esc(key)}"${(prefs.strOpen || []).includes(key) ? " open" : ""}><summary>Uitleg</summary><div class="why-body">${body}</div></details>`;
    const std = STANDARDS[sex], rows = Object.entries(best).map(([lift, b]) => {
      const ratio = b / kg, adj = ratio * af, th = std[lift];
      let lv = "", lvI = -1; if (th){ th.forEach((t, j) => { if (adj >= t) lvI = j; }); lv = lvI < 0 ? "Starter" : LEVELS[lvI]; }
      const next = th && th[lvI + 1], levels = th ? [["Starter", `< ${x100(th[0])}×`]].concat(LEVELS.map((n, i) => [n, `${x100(th[i])}×`])) : [];
      const body = `<p>${esc(LIFT_WHY[lift])}</p><p>Je geschatte 1RM is ${fw(Math.round(b * 2) / 2)}: het gewicht dat je één keer zou kunnen tillen, berekend uit je beste set. Gedeeld door je gewicht (${fw(kg)}) is dat ${fmt(Math.round(ratio * 100) / 100)}×.</p>`
        + (af !== 1 ? `<p>Met de correctie voor je leeftijd (${age} jaar) wordt dat ${fmt(Math.round(adj * 100) / 100)}×. Zo vergelijk je jezelf eerlijk met volwassenen van 23 tot 40 jaar.</p>` : "")
        + levels.map(([n, v], i) => `<div class="why-lv${i - 1 === lvI ? " now" : ""}"><span>${esc(n)}</span><b>${v}</b></div>`).join("")
        + (next ? `<p>Volgend niveau vanaf ${x100(next)}×: een 1RM van ongeveer ${fw(Math.round(next / af * kg * 2) / 2)}.</p>` : th ? `<p>Je zit op het hoogste niveau.</p>` : "");
      return `<div class="rec-row"><span class="rec-name">${esc((NL[lift] || [lift])[0] || lift)}</span><span class="rec-vals"><b>${fmt(Math.round(ratio * 100) / 100)}×</b> je gewicht${af !== 1 ? ` · leeftijd ${fmt(Math.round(adj * 100) / 100)}×` : ""}${lv ? ` · <b>${esc(lv)}</b>` : ""}</span>${why(lift, body)}</div>`;
    });
    if (rows.length){
      const sbd = ["Back Squat", "Bench Press", "Deadlift"];
      let dotsTxt = "";
      if (sbd.every(l => best[l])){
        const total = sbd.reduce((a, l) => a + best[l], 0), sc = Math.round(dots(total, kg, sex) * af);
        const lab = sc < 200 ? "beginner" : sc < 300 ? "gemiddeld" : sc < 400 ? "gevorderd" : sc < 500 ? "zeer sterk" : "elite";
        dotsTxt = `<p class="note"><b>DOTS-score ${sc}</b> (${lab}) · totaal squat + bench + deadlift ≈ ${fw(Math.round(total))}. Hiermee vergelijk je kracht eerlijk tussen lichaamsgewichten.</p>`
          + why("dots", `<p>DOTS is een puntenscore uit het powerliften. Ze telt je geschatte 1RM op squat, bench en deadlift op en rekent dat om naar je lichaamsgewicht en geslacht. Je leeftijdscorrectie zit er ook in.</p><p>Onder 200 is beginner, 200 tot 299 gemiddeld, 300 tot 399 gevorderd, 400 tot 499 zeer sterk en vanaf 500 elite.</p>`);
      }
      strHtml = `<details class="str-sec"${prefs.strFold ? "" : " open"}><summary><h3 class="pm-h">Kracht in verhouding tot je lichaam</h3><span class="chev" aria-hidden="true">▾</span></summary>${rows.join("")}${dotsTxt}
        <p class="note">Geschatte 1RM (laatste 4 maanden) gedeeld door je gewicht${af !== 1 ? `, met leeftijdscorrectie ×${fmt(Math.round(af * 100) / 100)}` : ""}.</p><p class="note">Alleen lifts die je gelogd hebt staan hier. Vaste niveaus bestaan er alleen voor bankdrukken, squat, deadlift, overhead press en roeien met de stang.</p></details>`;
    }
  }
  $("profMetrics").innerHTML = (missing.length ? `<p class="note pm-miss">Vul nog je ${missing.join(", ").replace(/, ([^,]*)$/, " en $1")} in voor alle cijfers.</p>` : "")
    + (!waist && !Object.values(prefs.well || {}).some(o => o.bf != null) ? `<p class="note pm-miss">Vul je tailleomtrek in bij Tailleomtrek ingeven voor een betere schatting van je vetvrije massa.</p>` : "")
    + (pmTiles.length ? `<div class="pm-tiles">${pmTiles.map(t => t.html).join("")}</div>` : "");
  $("profMetrics").querySelectorAll("[data-pm]").forEach(el => wireTileOrder(el, $("profMetrics").querySelector(".pm-tiles"), "pmOrder"));
  $("profStrength").innerHTML = strHtml;
  $("profStrength").querySelectorAll(".str-sec").forEach(d => d.addEventListener("toggle", () => {
    if (!!prefs.strFold === d.open){ prefs.strFold = !d.open; savePrefs(); }
  }));
  $("profStrength").querySelectorAll(".why").forEach(d => d.addEventListener("toggle", () => {
    const k = d.dataset.why, cur = prefs.strOpen || [];
    if (cur.includes(k) !== d.open){ prefs.strOpen = d.open ? cur.concat([k]) : cur.filter(x => x !== k); savePrefs(); }
  }));
  renderPhys();
}
// Tap the stacked-chevron button on a tile to reveal up/down arrows and move it past its neighbour.
function wireTileOrder(el, container, prefKey){
  const toggle = el.querySelector(".mod-order-toggle"), up = el.querySelector(".mod-up"), down = el.querySelector(".mod-down");
  if (!toggle) return;
  const items = () => [...container.querySelectorAll("[data-pm]")];
  const refresh = () => { const vis = items(), i = vis.indexOf(el); up.disabled = i <= 0; down.disabled = i < 0 || i === vis.length - 1; };
  const collapse = () => { toggle.hidden = false; up.hidden = true; down.hidden = true; };
  const move = () => { prefs[prefKey] = items().map(x => x.dataset.pm); savePrefs(); collapse(); toggle.focus(); };
  toggle.onclick = () => { toggle.hidden = true; up.hidden = false; down.hidden = false; refresh(); };
  up.onclick = () => { const sib = items()[items().indexOf(el) - 1]; if (!sib) return; container.insertBefore(el, sib); move(); };
  down.onclick = () => { const sib = items()[items().indexOf(el) + 1]; if (!sib) return; container.insertBefore(sib, el); move(); };
  collapse();
}
function saveProfileField(id){
  const raw = $(id).value.trim().replace(",", "."), v = parseFloat(raw);
  prefs.profile = Object.assign({}, prefs.profile);
  if (id === "pBirth"){
    const a = raw ? profileAge({ birth: $(id).value }) : 0;
    if (raw && !(a >= 10 && a <= 100)){ toast("Vul een geldige geboortedatum in (tussen 10 en 100 jaar oud)"); return; }
    prefs.profile.birth = raw ? $(id).value : undefined; prefs.profile.age = undefined; prefs.profile.ageSet = undefined;
  }
  if (id === "pHeight"){ if (raw && !(v >= 100 && v <= 250)){ toast("Vul je lengte in cm in (bv. 178)"); return; } prefs.profile.height = raw ? Math.round(v) : undefined; }
  if (id === "pWeight"){
    if (!raw) return;
    const kg = fromU(v); if (!(kg > 20 && kg < 400)){ toast("Vul je gewicht in " + U() + " in"); return; }
    if (Math.abs(kg - (latestBw() || 0)) > .05){ prefs.body = Object.assign({}, prefs.body, { [today()]: kg }); renderBodyWeight(); }
  }
  savePrefs(); renderProfile(); demoRefit();
}
["pBirth", "pHeight", "pWeight"].forEach(id => $(id).addEventListener("change", () => saveProfileField(id)));
$("waistForm").addEventListener("submit", e => {
  e.preventDefault();
  const v = parseFloat(String($("pWaist").value.trim() || $("pWaist").placeholder).replace(",", ".")), cm = waistUnit() === "in" ? v * 2.54 : v;
  if (!(cm >= 40 && cm <= 200)){ toast("Vul je tailleomtrek in, bv. 85 cm of 33,5 inch"); return; }
  prefs.waist = Object.assign({}, waistLog(), { [today()]: Math.round(cm * 10) / 10 }); clearProfileWaist(); savePrefs();
  $("pWaist").value = ""; renderBodyChart(); renderProfile(); demoRefit(); toast("Tailleomtrek opgeslagen: " + physFmt("tw", toWaist(cm)));
});
$("pWaistUnit").onclick = e => { const b = e.target.closest("button"); if (!b) return; prefs.waistUnit = b.dataset.v; savePrefs(); renderBodyChart(); renderProfile(); };
$("waistHow").onclick = () => { const box = $("waistHowBox"); box.hidden = !box.hidden; $("waistHow").setAttribute("aria-expanded", !box.hidden); };
