// ---------- Cardio: its own scheme, with the metrics each machine shows ----------
// Metric: [label, unit, input mode, step used for "a bit harder"]
const CARDIO_METRICS = {
  min:     ["Duur", "min", "numeric", 2],
  km:      ["Afstand", "km", "decimal", 0.2],
  m:       ["Afstand", "m", "numeric", 100],
  speed:   ["Snelheid", "km/u", "decimal", 0.3],
  incline: ["Helling", "%", "decimal", 0.5],
  level:   ["Weerstand", "niveau", "numeric", 1],
  watt:    ["Gem. vermogen", "watt", "numeric", 5],
  rpm:     ["Cadans", "rpm", "numeric", 5],
  spm:     ["Slagen", "per min", "numeric", 1],
  floors:  ["Verdiepingen", "", "numeric", 5],
  jumps:   ["Sprongen", "", "numeric", 50],
  rounds:  ["Rondes", "", "numeric", 1],
  work:    ["Werk", "sec", "numeric", 5],
  rest:    ["Rust", "sec", "numeric", -5],
  hr:      ["Gem. hartslag", "bpm", "numeric", 0],
  kcal:    ["Calorieën", "kcal", "numeric", 0],
  split:   ["Tijd", "m:ss", "text", 0]
};
// [name, Dutch name, how-to, metrics, intensity metric (what goes up once the time target is reached), target minutes, muscles strong, less]
const CARDIO_TYPES = [
  ["Loopband", "Loopband (lopen of joggen)", "Begin rustig, voeten midden op de band, rechtop lopen zonder de leuningen vast te houden.", ["min","km","speed","incline","hr","kcal"], "speed", "20–40", ["Quadriceps","Kuiten"], ["Hamstrings","Billen"]],
  ["Hellingwandelen", "Wandelen op helling (bv. 12-3-30)", "Loopband op 10–15% helling en 4–5 km/u, stevig doorstappen zonder vast te houden. Zacht voor je gewrichten.", ["min","speed","incline","hr","kcal"], "incline", "20–30", ["Billen","Kuiten"], ["Hamstrings","Quadriceps"]],
  ["Lopen", "Lopen (buiten of op de piste)", "Rustig tempo waarbij je nog kan praten; voor snelheid af en toe een sneller stuk.", ["min","km","hr","kcal"], "km", "20–45", ["Quadriceps","Kuiten"], ["Hamstrings","Billen"]],
  ["Spinning", "Spinning / hometrainer (fietsen)", "Zadel op heuphoogte, knie licht gebogen onderaan. Weerstand zo dat je stevig moet trappen.", ["min","km","level","rpm","watt","hr","kcal"], "level", "20–45", ["Quadriceps"], ["Billen","Hamstrings","Kuiten"]],
  ["Roeien", "Roeien (roeitoestel)", "Volgorde: benen duwen, romp achterover, armen trekken; terug in omgekeerde volgorde. Kracht komt vooral uit je benen.", ["min","m","watt","spm","hr","kcal"], "m", "10–30", ["Lats","Quadriceps"], ["Bovenrug","Biceps","Billen","Hamstrings"]],
  ["Traploper", "Traploper (StairMaster)", "Rechtop blijven, niet op de leuningen leunen, hele voet op de trede.", ["min","floors","level","hr","kcal"], "level", "15–30", ["Billen","Quadriceps"], ["Kuiten","Hamstrings"]],
  ["Crosstrainer", "Crosstrainer", "Duw en trek mee met de armen, hielen op de pedalen. Zacht voor knieën en heupen.", ["min","km","level","hr","kcal"], "level", "20–40", ["Quadriceps","Billen"], ["Borst","Bovenrug","Triceps"]],
  ["Air bike", "Air bike / assault bike", "Fiets met bewegende armen en een ventilator: hoe harder je gaat, hoe zwaarder. Ideaal voor korte, felle intervallen.", ["min","kcal","watt","hr"], "watt", "8–20", ["Quadriceps"], ["Borst","Bovenrug","Triceps","Billen"]],
  ["SkiErg", "SkiErg (skiën met armen)", "Met beide armen de handvatten naar beneden trekken en licht door de knieën buigen, zoals langlaufen.", ["min","m","watt","hr","kcal"], "m", "8–20", ["Lats","Triceps"], ["Buikspieren","Bovenrug","Achterkant schouders"]],
  ["Springtouw", "Springtouw", "Kleine sprongetjes op je voorvoeten, polsen draaien het touw. Begin met korte blokken.", ["min","jumps","hr","kcal"], "jumps", "5–15", ["Kuiten"], ["Quadriceps","Onderarmen","Voorkant schouders"]],
  ["Wandelen", "Wandelen (buiten)", "Stevig doorstappen tegen ±4,5–5,5 km/u, rechtop en met meezwaaiende armen. Zacht voor je gewrichten: ideaal om vet te verbranden of om te herstellen van een blessure.", ["min","km","speed","hr","kcal"], "km", "30–65", ["Kuiten","Billen"], ["Quadriceps","Hamstrings"]],
  ["Zwemmen", "Zwemmen (baantjes)", "Rustig baantjes trekken in schoolslag, borstcrawl of rugslag. Het water draagt je gewicht: ideaal bij blessures aan knie, rug of enkel, en goed voor je conditie.", ["min","m","hr","kcal"], "m", "20–45", ["Lats","Voorkant schouders"], ["Borst","Triceps","Quadriceps","Buikspieren"]],
  ["Fietsen", "Fietsen (buiten / racefiets)", "Zadel op heuphoogte, rustig ronddraaien in een lichte versnelling. Duurritten in praattempo, met een helm op.", ["min","km","speed","hr","kcal"], "km", "45–120", ["Quadriceps"], ["Billen","Hamstrings","Kuiten"]],
  ["Intervallopen", "Intervallen lopen", "10 min inlopen, dan 6–8× 2–3 min snel met telkens 1–2 min wandelen of joggen, en 5–10 min uitlopen.", ["rounds","work","rest","min","km","hr","kcal"], "rounds", "30–45", ["Quadriceps","Kuiten"], ["Hamstrings","Billen"]],
  ["Zwemintervallen", "Zwemmen (intervallen)", "Inzwemmen, dan bv. 8× 50 m vlot met 20–30 sec rust aan de kant, en rustig uitzwemmen.", ["rounds","m","rest","min","hr","kcal"], "rounds", "30–45", ["Lats","Voorkant schouders"], ["Borst","Triceps","Quadriceps","Buikspieren"]],
  ["HIIT-intervallen", "HIIT-intervallen", "Afwisselend kort voluit en kort rust, op een toestel naar keuze (bv. 30 sec sprint, 30 sec rustig).", ["rounds","work","rest","min","hr","kcal"], "rounds", "10–20", ["Quadriceps"], ["Billen","Kuiten","Buikspieren"]],
  ["Ligfiets", "Ligfiets (hometrainer met rugleuning)", "Rug tegen de leuning, zadel zo dat je knie onderaan licht gebogen is. Zacht voor je rug en knieën, ideaal om lang en rustig te trainen.", ["min","km","level","rpm","watt","hr","kcal"], "level", "20–45", ["Quadriceps"], ["Billen","Hamstrings"]],
  ["Arc trainer", "Arc trainer", "Soepele, ellipsvormige beweging met instelbare weerstand en helling. Blijf rechtop en laat de leuningen los voor meer werk voor je benen en billen.", ["min","level","incline","hr","kcal"], "level", "15–30", ["Billen","Quadriceps"], ["Hamstrings","Kuiten"]],
  ["VersaClimber", "VersaClimber (klimtrainer)", "Klim met armen en benen tegelijk op het verticale toestel, in een vast ritme. Pittig voor je hele lichaam; begin met korte blokken.", ["min","m","hr","kcal"], "m", "5–15", ["Quadriceps","Billen","Lats"], ["Schouders","Triceps","Kuiten"]],
  ["Stepper", "Stepper (mini-stepper)", "Stap op en neer op de pedalen zonder je knieën vol te strekken. Houd je borst hoog en leun niet op de handgreep.", ["min","level","hr","kcal"], "level", "15–30", ["Billen","Quadriceps"], ["Kuiten"]],
  ["Curved loopband", "Curved loopband (zonder motor)", "Gebogen loopband die door jouw passen beweegt. Loop op je voorvoet en pas je tempo aan; je moet harder werken dan op een gewone loopband.", ["min","km","speed","hr","kcal"], "speed", "10–30", ["Quadriceps","Kuiten"], ["Hamstrings","Billen"]],
  ["Armergometer", "Handfiets (armergometer)", "Draai met je armen op schouderhoogte. Goed voor je conditie als je je benen wil sparen of een blessure hebt.", ["min","level","rpm","watt","hr","kcal"], "level", "10–25", ["Schouders","Triceps"], ["Biceps","Bovenrug"]],
  ["Battle ropes", "Battle ropes", "Slaan met de touwen in golven, met lichte knieën en een stevige romp. Werk in blokken van 20–40 sec met rust ertussen.", ["rounds","work","rest","min","hr","kcal"], "rounds", "8–15", ["Schouders","Buikspieren"], ["Bovenrug","Biceps","Quadriceps"]]
];
// Running, cycling, swimming…: taken before schemes-more.js adds the class lessons and Hyrox to CARDIO_TYPES.
const CARDIO_SPORTS = new Set(CARDIO_TYPES.map(t => t[0]));
CARDIO_TYPES.forEach(([n, nl, desc, , , , strong, less]) => { if (!NL[n]) NL[n] = [nl, desc]; if (!MUSCLES[n]) MUSCLES[n] = [strong, less]; });
const cardioType = n => CARDIO_TYPES.find(c => c[0] === n);
// Cardio: its own category under the group classes. Running, swimming, cycling, walking and rowing.
const cdx = (n, min) => [n, "1", min || cardioType(n)[5], "—", "cardio", "cardio"];
SCHEMES.push({ id: "run", name: "Lopen", crd: true, note: "Hardlopen buiten of op de loopband. Loop de meeste kilometers in praattempo en één keer per week sneller; bouw per week hooguit 10% op.",
  days: [
    { name: "Rustige duurloop", focus: "30–45 min in praattempo: de basis van je conditie", ex: [cdx("Lopen", "30–45")] },
    { name: "Intervallen", focus: "Kort en snel met rustige pauzes: sneller worden", ex: [cdx("Intervallopen")] },
    { name: "Lange duurloop", focus: "1× per week langer en rustiger: uithouding", ex: [cdx("Lopen", "60–90")] },
    { name: "Loopband", focus: "Binnen lopen of stevig wandelen op helling", ex: [cdx("Loopband"), cdx("Hellingwandelen")] }
  ]});
SCHEMES.push({ id: "swim", name: "Zwemmen", crd: true, note: "Baantjes zwemmen: zacht voor je gewrichten en goed voor hart en longen. Wissel schoolslag, crawl en rugslag af.",
  days: [
    { name: "Rustig zwemmen", focus: "20–45 min baantjes in een rustig tempo", ex: [cdx("Zwemmen", "20–45")] },
    { name: "Intervallen", focus: "Korte stukken vlot met rust aan de kant: conditie en snelheid", ex: [cdx("Zwemintervallen")] },
    { name: "Lange afstand", focus: "Lang en rustig zonder te stoppen: uithouding", ex: [cdx("Zwemmen", "45–60")] }
  ]});
SCHEMES.push({ id: "bike", name: "Fietsen", crd: true, note: "Fietsen buiten of binnen: zacht voor je knieën en goed voor je conditie.",
  days: [
    { name: "Duurrit", focus: "Rustig en lang in praattempo: uithouding en vetverbranding", ex: [cdx("Fietsen")] },
    { name: "Spinning / hometrainer", focus: "Binnen fietsen met stevige weerstand", ex: [cdx("Spinning", "30–45")] },
    { name: "Intervallen", focus: "Kort en fel trappen met rustige pauzes", ex: [cdx("Spinning", "20–30"), cdx("Air bike")] }
  ]});
SCHEMES.push({ id: "walk", name: "Wandelen", crd: true, note: "Stevig wandelen: zacht voor je gewrichten, goed voor je hart en ideaal om vet te verbranden. Mik op 7000 à 10.000 stappen per dag.",
  days: [
    { name: "Stevig wandelen", focus: "30–65 min stevig doorstappen tegen ±4,5–5,5 km/u", ex: [cdx("Wandelen")] },
    { name: "Lange wandeling", focus: "1,5–2 uur rustig wandelen, bv. in het weekend: uithouding", ex: [cdx("Wandelen", "90–120")] },
    { name: "Wandelen op helling", focus: "Loopband op 10–15% helling: meer calorieën, zacht voor je knieën", ex: [cdx("Hellingwandelen")] }
  ]});
SCHEMES.push({ id: "row", name: "Roeien", crd: true, note: "Roeien op het roeitoestel: traint je hele lichaam, met de kracht vooral uit je benen. Eerst benen, dan romp, dan armen.",
  days: [
    { name: "Rustig roeien", focus: "20–30 min in een rustig, gelijkmatig tempo: conditie", ex: [cdx("Roeien", "20–30")] },
    { name: "Intervallen", focus: "Bv. 8× 250 m stevig met 1 min rustig roeien ertussen: kracht en conditie", ex: [cdx("Roeien", "15–25")] },
    { name: "Lange afstand", focus: "30–45 min zonder te stoppen: uithouding", ex: [cdx("Roeien", "30–45")] }
  ]});
// Simple starter schemes for the goals Conditie and Atletisch (the welcome carousel proposes them).
SCHEMES.push({ id: "runfit", name: "Kracht voor lopers", note: "2 korte krachttrainingen per week naast je loopschema, bv. op een rustige dag. Sterke benen en een stevige romp helpen je sneller te lopen en voorkomen blessures.",
  days: [
    { name: "Benen en billen", focus: "Sterke benen voor lopen, fietsen en zwemmen", ex: [["Goblet Squat","3","10–12","90 s","legs"],["Romanian Deadlift","3","8–10","2 min","legs"],["Walking Lunge","3","10 / leg","90 s","legs"],["Standing Calf Raise","3","12–15","60 s","legs"]] },
    { name: "Romp en rug", focus: "Stevige romp en een rechte houding onderweg", ex: [["Push-up","3","8–15","60 s","push","bw"],["Single-Arm Dumbbell Row","3","10–12","60 s","pull"],["Glute Bridge","3","12–20","45 s","legs","bw"],["Plank","3","30–45","45 s","core","time"],["Bird Dog","3","10–16","30 s","core","bw"]] }
  ]});
SCHEMES.push({ id: "ath", name: "Atletisch", was: "Athletisch", note: "Een mix van kracht, conditie en core: 3× per week, bv. ma Kracht, wo Conditie en vr Core en beweeglijkheid. Voeg in het weekend gerust een lange rustige wandeling of duurloop toe.",
  days: [
    { name: "Kracht", focus: "Benen, borst en rug: de basis", ex: [["Back Squat","3","6–8","2 min","legs"],["Bench Press","3","6–8","2 min","push"],["Barbell Row","3","8","90 s","pull"],["Romanian Deadlift","3","8–10","2 min","legs"]] },
    { name: "Conditie", focus: "Intervallen en een korte, pittige circuitronde", ex: [cdx("Intervallopen"), ["Kettlebell Swing","3","15","60 s","legs"],["Burpee","3","8–12","60 s","core","bw"],["Mountain Climber","3","30–45","30 s","core","time"]] },
    { name: "Core en beweeglijkheid", focus: "Stevige romp, soepele heupen en een rustige training", ex: [["Dead Bug","3","10–16","45 s","core","bw"],["Hollow Hold","3","20–40","45 s","core","time"],["Walking Lunge","3","10 / leg","90 s","legs"],["Glute Bridge","3","12–20","45 s","legs","bw"],["Plank","3","30–45","45 s","core","time"]] }
  ]});

const sessionCardio = name => (((log[today()] || {}).cardio) || []).filter(c => c.type === name && (!endedAt || c.t > endedAt));
function lastCardio(name){
  for (const d of Object.keys(log).sort().reverse()){
    const list = (log[d].cardio || []).filter(c => c.type === name && !(d === today() && (!endedAt || c.t > endedAt)));
    if (list.length) return Object.assign({ d }, list[list.length - 1]);
  }
  return null;
}
// A metric name in the app language, lower case inside a sentence (German keeps its capital).
const metricName = k => { const t = tr(CARDIO_METRICS[k][0]); return lang === "de" ? t : t.toLocaleLowerCase(LOC()); };
const metricText = (k, v) => { if (k === "split") return paceText(v); const [, unit] = CARDIO_METRICS[k]; return `${fmt(v)}${unit ? " " + unit : ""}`; };
const cardioText = c => {
  const t = cardioType(c.type), keys = t ? t[3] : ["min", "km", "kcal"];
  const parts = keys.filter(k => c[k] != null && c[k] !== "").map(k => metricText(k, c[k]));
  if (keys.includes("split") && c.min) parts.unshift(paceText(c.min));
  if (c.km && c.min && !keys.includes("speed")) parts.push(`tempo ${paceText(c.min / c.km)}/km`);
  if (c.m && c.min) parts.push(`${paceText(c.min / (c.m / 500))}/500 m`);
  // from a watch (Garmin via Strava, or a .fit file)
  if (c.hrmax) parts.push(`max. hartslag ${c.hrmax} bpm`);
  if (c.elev) parts.push(`${Math.round(c.elev)} m stijgen`);
  if (c.cad) parts.push(`cadans ${c.cad} spm`);
  return `${c.type}: ${parts.join(" · ")}`;
};
const paceText = minutes => { const s = Math.round(minutes * 60); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

// Suggestion: build up the time to the top of the target, then raise the intensity metric a little.
function cardioSuggest(name){
  const t = cardioType(name), [lo, hi] = repRange(t[5]), prev = lastCardio(name), out = {};
  // Race parts (Hyrox): just a time to beat, 2% faster than last time.
  if (t[3].includes("split")){
    if (!prev || !prev.min) return { vals: { split: lo }, why: `Eerste keer: noteer je tijd. Richttijd ${t[5]} min.` };
    const goal = Math.max(1 / 6, Math.round(prev.min * 0.98 * 60) / 60);
    return { vals: { split: goal }, why: `Vorige keer ${paceText(prev.min)}. Mik op ${paceText(goal)}.`, prevText: cardioText(prev), prevDate: prev.d };
  }
  if (!prev && name === "Wandelen") return { vals: { min: 65, km: 5, speed: 4.5 }, why: "Eerste keer: ±5 km tegen ±4,5 km/u, ongeveer 65 minuten. Stevig doorstappen in een tempo waarbij je nog kan praten." };
  if (!prev && name === "Zwemmen") return { vals: { min: 20 }, why: "Eerste keer: 20 minuten rustig zwemmen. Rust gerust even aan de kant tussen de baantjes." };
  if (!prev){ out.min = lo; return { vals: out, why: `Eerste keer: ${lo} minuten in een tempo waarbij je nog kan praten. Vul in wat het toestel toont.` }; }
  if (repeatOn()){ t[3].forEach(k => { if (prev[k] != null && k !== "hr" && k !== "kcal") out[k] = prev[k]; }); return { vals: out, why: "Herhaling van vorige keer.", prevText: cardioText(prev), prevDate: prev.d }; }
  t[3].forEach(k => { if (prev[k] != null) out[k] = prev[k]; });
  const intensity = t[4], step = CARDIO_METRICS[intensity][3];
  let why;
  if (intensity !== "min" && (prev.min || 0) >= hi && prev[intensity] != null){
    out[intensity] = Math.round((prev[intensity] + step) * 10) / 10;
    if (intensity === "m" || intensity === "km") why = `Vorige keer ${metricText(intensity, prev[intensity])} in ${prev.min} min. Probeer in dezelfde tijd iets verder: ${metricText(intensity, out[intensity])}.`;
    else why = `Vorige keer ${hi}+ minuten gehaald. Zelfde tijd, iets zwaarder: ${metricName(intensity)} ${metricText(intensity, out[intensity])}.`;
  } else if (prev.min != null){
    out.min = Math.min(hi, (prev.min || lo) + 2);
    why = out.min > prev.min ? `Vorige keer ${prev.min} min. Probeer ${out.min} min, zelfde tempo.` : `Vorige keer ${prev.min} min. Houd die tijd en ga iets sneller of zwaarder.`;
  } else why = "Zelfde als vorige keer.";
  ["hr", "kcal"].forEach(k => delete out[k]);   // results, not targets
  return { vals: out, why, prevText: cardioText(prev), prevDate: prev.d };
}

function saveCardioEntry(name, form){
  const t = cardioType(name), entry = { type: name, t: new Date().toISOString() };
  let any = false;
  t[3].forEach(k => {
    const inp = form.querySelector(`[data-m="${k}"]`), raw = String(inp.value.trim() || inp.placeholder);
    if (k === "split"){   // "4:35" or minutes; stored as minutes
      const mm = /^(\d+)[:.](\d{1,2})$/.exec(raw), v = mm ? +mm[1] + +mm[2] / 60 : parseFloat(raw.replace(",", "."));
      if (isFinite(v) && v > 0){ entry.min = Math.round(v * 60) / 60; any = true; }
      return;
    }
    const v = parseFloat(raw.replace(",", "."));
    if (isFinite(v) && v > 0){ entry[k] = unitStored(k, v); any = true; }
  });
  if (!entry.min && !entry.rounds){ toast("Vul minstens de duur in."); return false; }
  if (!entry.min && entry.rounds && entry.work) entry.min = Math.round(entry.rounds * ((entry.work || 0) + (entry.rest || 0)) / 6) / 10;
  const date = today(), s = scheme(), label = s.name + " · " + s.days[view.day].name;
  const prev = log[date] || { date, days: [], ex: {} };
  log = Object.assign({}, log, { [date]: Object.assign({}, prev, { days: prev.days.includes(label) ? prev.days : prev.days.concat([label]), cardio: (prev.cardio || []).concat([entry]) }) });
  saveSession(date);
  return any;
}
function removeCardioEntry(t){
  const date = today(), s = log[date]; if (!s) return;
  const sn = takeSnapshot();
  const cardio = (s.cardio || []).filter(c => c.t !== t);
  const copy = Object.assign({}, log);
  if (cardio.length || Object.keys(s.ex).length) copy[date] = Object.assign({}, s, { cardio }); else delete copy[date];
  log = copy; saveSession(date); renderExercises(); undoToast("Cardio verwijderd", sn);
}

// Card for one cardio machine in the Cardio scheme.
function cardioCard(item, i, items){
  const [name, , target] = item, t = cardioType(name), k = keyOf(name);
  const done = sessionCardio(name).length > 0 || isMarked("done", k), skipped = !done && isSkipped(k);
  const finished = done || skipped, collapsed = !editing && finished && !expanded.has(k);
  const sg = cardioSuggest(name), today_ = sessionCardio(name);
  const li = document.createElement("li");
  li.className = "ex cardio" + (done ? " done" : "") + (skipped ? " skipped" : "") + (finished ? " finished" : "") + (collapsed ? " collapsed" : "");
  li.dataset.k = k;
  const badge = done ? `<span class="badge ok">✓ gedaan</span>` : skipped ? `<span class="badge skip">Overgeslagen</span>` : `<span class="badge">${esc(target)} min</span>`;
  const head = `<span class="ex-title"><span class="ex-name"></span><span class="ex-nl"></span></span>${badge}`;
  const fields = t[3].map(m => {
    const [label, unit, im] = CARDIO_METRICS[m];
    return `<label class="cm"><small>${esc(label)}</small><span class="field"><input data-m="${m}" id="c-${k}-${m}" type="text" inputmode="${im}" autocomplete="off" placeholder="${sg.vals[m] != null ? esc(m === "split" ? paceText(sg.vals[m]) : fmt(unitShown(m, sg.vals[m]))) : ""}" aria-label="${esc(label)} ${esc(unitName(unit))}"><b>${esc(unitName(unit))}</b></span></label>`;
  }).join("");
  li.innerHTML = (editing ? `
      <div class="edit-bar">
        <button type="button" data-act="top" ${i === 0 ? "disabled" : ""} aria-label="Naar boven">⤒ Eerst</button>
        <button type="button" data-act="up" ${i === 0 ? "disabled" : ""} aria-label="Eén plaats omhoog">↑</button>
        <button type="button" data-act="down" ${i === items.length - 1 ? "disabled" : ""} aria-label="Eén plaats omlaag">↓</button>
        <button type="button" data-act="remove" class="remove">Verwijder</button>
      </div>` : "") + `
    ${finished && !editing ? `<button class="ex-head" type="button" aria-expanded="${!collapsed}">${head}</button>` : `<div class="ex-head">${head}</div>`}
    <div class="ex-body">
      <div class="prescription"><span><b>${esc(target)} min</b> · ${esc(t[3].filter(m => !["hr", "kcal"].includes(m)).map(metricName).join(", "))}</span><span class="tag cardio">cardio</span></div>
      ${sg.prevText ? `<p class="today prev-c">Vorige keer (${esc(relDate(sg.prevDate).toLowerCase())}): ${esc(sg.prevText.replace(/^[^:]+: /, ""))}</p>` : ""}
      ${today_.length ? `<div class="bw-list">${today_.map(c => `<span class="set-pill">${esc(cardioText(c).replace(/^[^:]+: /, ""))}<button type="button" data-ct="${c.t}" aria-label="Verwijder deze cardio">×</button></span>`).join("")}</div>${today_.map(runDetail).join("")}` : ""}
      ${skipped ? `<div class="entry-row"><button class="ghost wide" type="button" data-unskip>Toch doen</button></div>` : `
      ${done || !cardShow.sg ? "" : `<div class="suggest"><details class="sg-why" data-sg="${esc(name)}"${sgOpen.has(name) ? " open" : ""}><summary><b>Voorstel: ${esc(Object.entries(sg.vals).map(([m, v]) => metricText(m, v)).join(" · "))}</b></summary><span>${esc(sg.why)}</span></details>${goalCoachHtml(name)}</div>`}
      <form class="cardio-grid" id="f-${k}">${fields}</form>
      <p class="note">Leeg = het grijze voorstel. Hartslag en calorieën zijn optioneel; neem ze over van het toestel of je horloge.</p>
      <div class="entry-row acts">
        ${editing || done ? "" : `<button class="ghost" type="button" data-skip>Overslaan</button>`}
        <button class="save" type="submit" form="f-${k}">${done ? "Nog een keer opslaan" : "Opslaan"}</button>
      </div>`}
      <div class="hows"><details class="how demo-how"><summary>Voorbeeld en uitleg</summary>
        <div class="demo-stage"></div>
        <p class="ex-desc"></p><ul class="tips"></ul>
        <div class="demo"><a class="demo-link" target="_blank" rel="noopener">▶ Video op YouTube</a></div>
      </details>
      <details class="how muscles"><summary>Spiergroepen</summary>
        <div class="mus"><small>Sterk aangesproken</small><div class="mus-list">${t[6].map(m => `<span class="mus-chip strong">${esc(m)}</span>`).join("")}<span class="mus-chip strong">Hart en longen</span></div></div>
        <div class="mus"><small>Minder sterk aangesproken</small><div class="mus-list">${t[7].map(m => `<span class="mus-chip">${esc(m)}</span>`).join("")}</div></div>
      </details></div>
    </div>`;
  li.querySelector(".ex-name").textContent = name;
  li.querySelector(".ex-nl").textContent = t[1];
  li.querySelector(".ex-desc").textContent = t[2];
  const v = li.querySelector(".demo-link");
  v.href = "https://www.youtube.com/results?search_query=" + encodeURIComponent(t[1].replace(/\s*\(.*\)/, "") + " techniek");
  const headBtn = li.querySelector("button.ex-head");
  if (headBtn) headBtn.onclick = () => { expanded.has(k) ? expanded.delete(k) : expanded.add(k); renderExercises(); };
  li.querySelectorAll("[data-ct]").forEach(b => b.onclick = () => removeCardioEntry(b.dataset.ct));
  const form = li.querySelector("form");
  if (form) form.addEventListener("submit", e => {
    e.preventDefault(); keepAwake();
    if (saveCardioEntry(name, form) === false) return;
    expanded.delete(k); renderExercises();
    toast("Opgeslagen: " + cardioText(sessionCardio(name).slice(-1)[0] || { type: name }));
    goToNext(k);
  });
  const skipBtn = li.querySelector("[data-skip]"); if (skipBtn) skipBtn.onclick = () => setSkip(k, true);
  const unskip = li.querySelector("[data-unskip]"); if (unskip) unskip.onclick = () => { expanded.add(k); setSkip(k, false); };
  li.querySelectorAll("[data-act]").forEach(b => b.onclick = () => moveExercise(i, b.dataset.act));
  return { li, done, skipped };
}


