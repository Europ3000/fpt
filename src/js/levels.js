// ---------- Mobiliteit en stabiliteit: general fitness routines per part of the body, in levels with a test ----------
// On every platform. Kinetherapie is no longer offered (KINE_ON in core.js). These routines are for healthy people who want to be stronger, steadier and
// more supple, and they have to stay that way: no injury or complaint in a name or text, no weeks since an injury, no pain score, no
// "prevents injuries", nothing that leads from pain to a routine, and no typical rehab exercises (nerve and tendon glides, pendulum,
// heel slides, a stick that lifts your arm). tests/levels.test.js checks the words. Why: src/store/listing.md.
// Kinetherapie and these routines stay apart: neither points to the other.
const LV_NOTE = "Algemene fitnessoefeningen, niet bedoeld voor medisch gebruik: FPT is geen medisch hulpmiddel. Raadpleeg bij klachten een arts of kinesitherapeut.";
// The tests of a level. The key is stored (prefs.lvl[id].g), so keep the keys as they are.
const LV_TESTS = {
  bal30: "30 seconden op één been staan, links en rechts", balEyes: "15 seconden op één been staan met je ogen dicht",
  calf20: "20× kuitheffen op twee benen", calf10: "10× kuitheffen op één been, links en rechts", calf20one: "20× kuitheffen op één been, links en rechts",
  wall10: "Met je voet 10 cm van de muur je knie tegen de muur, hiel op de grond",
  chair10: "10× opstaan uit een stoel zonder je handen", squat15: "15 squats met een rechte rug en je hielen op de grond", wallsit: "45 seconden tegen de muur zitten",
  step10: "10 step-downs per been met je knie recht boven je voet", bridge20: "20 bruggetjes op twee benen", bridge10: "10 bruggetjes op één been, links en rechts",
  deep30: "30 seconden in een diepe hurkzit met je hielen op de grond", pogo30: "30 kleine sprongetjes op een vast ritme",
  hop10: "10 sprongen op één been met een stille landing", land8: "8× van een trede stappen en stil landen op twee voeten",
  bird10: "10× bird dog per kant zonder dat je rug beweegt", hinge10: "10× scharnieren vanuit je heup met een stok die je hoofd, rug en stuitje blijft raken",
  plank30: "30 seconden plank", plank60: "60 seconden plank", side30: "30 seconden zijplank, links en rechts",
  carry40: "40 seconden wandelen met in elke hand een zware tas of dumbbell",
  thumbs: "Met je rug tegen de muur beide duimen boven je hoofd tegen de muur", behind: "Je vingers achter je rug laten raken, één hand van boven en één van onder",
  wallpush: "15 push-ups tegen de muur", push10: "10 push-ups", taps20: "20 schoudertikken in plank zonder dat je heupen draaien",
  ytw8: "8 herhalingen Y-T-W met je armen van de grond", band15: "3× 15 buitenwaartse rotaties met elastiek",
  hands30: "30 seconden in opdrukhouding met gestrekte armen", grip20: "20× stevig knijpen in een bal, links en rechts", hang30: "30 seconden aan een stang hangen"
};
// The aim of a level
const LF = {
  base: "De basis: rustig bewegen met een goede techniek", strong: "Kracht opbouwen: traag en gecontroleerd", control: "Kracht, balans en controle op één been",
  jump: "Springen, stil landen en van richting veranderen", supple: "Je heupen soepel maken en je billen aan het werk zetten",
  trunk: "Je romp stil houden terwijl je armen en benen bewegen", lift: "Tillen en dragen met een rechte rug",
  blades: "Je schouders soepel maken en je schouderbladen sturen", over: "Duwen, steunen en gooien boven je hoofd",
  grip: "Een stevige greep en sterke onderarmen", upright: "Borst open, bovenrug recht en heupen los", stride: "Een vaste stap: sterk op één been", spring: "Een veerkrachtige afzet en een stille landing"
};
// "Calf Raise|3|12–15|30|legs": name, sets, reps, rest in seconds, what it trains; "30s" = hold for seconds, "12kg" = with weight
const lvItem = t => {
  const [n, sets, reps, rest, type] = t.split("|");
  return reps.endsWith("kg") ? [n, sets, reps.slice(0, -2), rest + " s", type] : st(n, sets, reps.replace(/s$/, ""), rest + " s", reps.endsWith("s") ? "time" : "bw", type);
};
// level: [name, aim, tests, exercises]
// Headings in the picker, in this order
const LV_REGIONS = [["foot", "Voet en enkel"], ["knee", "Knie"], ["hip", "Heup en bovenbeen"], ["back", "Romp en rug"], ["shoulder", "Schouder"], ["arm", "Pols en onderarm"], ["life", "Voor je dag en je sport"]];
const lvScheme = (id, reg, name, note, freq, levels) => SCHEMES.push({ id: "stab-" + id, name, note, more: true, lv: true, stay: true, reg,
  days: levels.map(([ln, aim, tests, ex], i) => ({ name: `Niveau ${i + 1}: ${ln}`, focus: LF[aim], freq, tests: tests.split(" "), ex: ex.map(lvItem) })) });
const LV_WEEK = "2–3× per week", LV_DAY = "Elke dag";

lvScheme("ankle", "foot", "Sterke en stabiele enkels", "Sterke voeten, kuiten en enkels voor wie stevig wil staan bij wandelen, lopen en springen. Begin bij niveau 1 en ga verder als de tests lukken.", LV_WEEK, [
  ["Basis", "base", "calf20 bal30", ["Calf Raise|3|12–15|30|legs", "Tibialis Raise|3|15|30|legs", "Short Foot|2|10|15|legs", "Knee-to-Wall|2|10|15|mobility", "Single-Leg Balance|2|30s|15|legs"]],
  ["Kracht", "strong", "calf10 wall10", ["Single-Leg Calf Raise|3|8–12|45|legs", "Band Ankle Eversion|3|15|30|legs", "Seated Calf Raise|3|12–15kg|60|legs", "Tibialis Raise|3|20|30|legs", "Knee-to-Wall|3|10|15|mobility"]],
  ["Balans", "control", "balEyes step10", ["Single-Leg Balance|3|45s|15|legs", "Step-down|3|10|45|legs", "Single-Leg RDL|3|8|45|legs", "Towel Heel Raise|3|8–12|60|legs", "Short Foot|3|10|15|legs"]],
  ["Sprong", "jump", "pogo30 hop10", ["Pogo Hop|3|20|45|legs", "Drop Landing|3|6|60|legs", "Lateral Hop|3|10|60|legs", "Single-Leg Hop|3|6|60|legs", "Single-Leg Calf Raise|3|15|45|legs"]]]);
lvScheme("knee", "knee", "Sterke benen en stabiele knieën", "Sterke dijen en billen en controle over je knie: voor traplopen, squatten, springen en draaien. Begin bij niveau 1 en ga verder als de tests lukken.", LV_WEEK, [
  ["Basis", "base", "chair10 bridge20", ["Bodyweight Squat|3|10–12|45|legs", "Glute Bridge|3|12–15|30|legs", "Wall Sit|3|20–40s|45|legs", "Side-Lying Leg Lift|2|12–15|30|legs", "Calf Raise|3|15|30|legs"]],
  ["Kracht", "strong", "squat15 wallsit", ["Goblet Squat|3|10–12kg|90|legs", "Step-up|3|10|45|legs", "Band Lateral Walk|3|12|45|legs", "Single-Leg Bridge|3|8–10|30|legs", "Hamstring Walkout|3|6–8|45|legs"]],
  ["Balans", "control", "step10 bridge10", ["Step-down|3|10|45|legs", "Bulgarian Split Squat|3|8–10kg|90|legs", "Single-Leg RDL|3|8|45|legs", "Hamstring Slider|3|6–8|60|legs", "Single-Leg Balance|3|45s|15|legs"]],
  ["Sprong", "jump", "land8 hop10", ["Drop Landing|3|6|60|legs", "Squat Jump|3|8|60|legs", "Lateral Hop|3|10|60|legs", "Cutting Drill|4|4|60|legs", "Bulgarian Split Squat|3|6–8kg|90|legs"]]]);
lvScheme("hip", "hip", "Soepele en sterke heupen", "Beweeglijke heupen en sterke billen: dieper squatten, vlotter stappen en steviger op één been staan.", LV_WEEK, [
  ["Basis", "supple", "bridge20 bal30", ["90/90 Hip Switch|2|8–10|15|mobility", "Glute Bridge|3|12–15|30|legs", "Clamshell|3|15|30|legs", "Couch Stretch|2|30–45s|10|mobility", "Butterfly Stretch|2|30–45s|10|mobility"]],
  ["Kracht", "strong", "bridge10 deep30", ["Single-Leg Bridge|3|10|30|legs", "Side Lunge|3|10|45|legs", "Side-Lying Leg Lift|3|15|30|legs", "Hip Hinge|3|10|30|legs", "Deep Squat Hold|2|30–45s|15|mobility"]],
  ["Balans", "control", "step10 side30", ["Hip Hitch|3|12|30|legs", "Single-Leg RDL|3|8|45|legs", "Copenhagen Plank|3|15–20s|45|core", "Band Lateral Walk|3|12|45|legs", "World's Greatest Stretch|2|5|15|mobility"]]]);
lvScheme("back", "back", "Sterke romp en soepele rug", "Sterke buik-, rug- en bilspieren en een soepele bovenrug, voor tillen, dragen en elke sport.", LV_WEEK, [
  ["Basis", "trunk", "bird10 plank30", ["Cat-Cow|2|10|10|mobility", "Bird Dog|3|8|20|core", "Dead Bug|3|8–10|30|core", "Glute Bridge|3|12–15|30|legs", "Thoracic Rotation|2|8|15|mobility"]],
  ["Kracht", "strong", "side30 hinge10", ["McGill Curl-up|3|6|20|core", "Side Plank (left)|2|20–30s|15|core", "Side Plank (right)|2|20–30s|15|core", "Hip Hinge|3|10|30|legs", "Plank|3|30–45s|30|core", "Band Row|3|12|45|pull"]],
  ["Tillen", "lift", "carry40 plank60", ["Goblet Squat|3|10kg|90|legs", "Romanian Deadlift|3|8–10kg|90|legs", "Farmer's Walk|3|30–40s|60|core", "Bird Dog|3|10|20|core", "Side Plank (left)|2|30s|15|core", "Side Plank (right)|2|30s|15|core"]]]);
lvScheme("shoulder", "shoulder", "Soepele en sterke schouders", "Schouders die ver bewegen en veel aankunnen: goed naast bankdrukken, zwemmen, tennis en klimmen.", LV_WEEK, [
  ["Basis", "blades", "thumbs wallpush", ["Wall Slide|2|10|20|mobility", "Scapular Squeeze|2|10|15|pull", "Thoracic Extension|2|8–10|15|mobility", "Wall Push-up|3|12–15|45|push", "Doorway Pec Stretch|2|30–45s|10|mobility"]],
  ["Kracht", "strong", "band15 ytw8", ["Band External Rotation|3|12–15|30|pull", "Band Internal Rotation|3|12–15|30|push", "Band Row|3|12|45|pull", "Scaption Raise|3|10–12kg|45|push", "Prone Y-T-W|3|6–8|30|pull"]],
  ["Boven je hoofd", "over", "push10 taps20", ["Band Overhead Press|3|10|60|push", "Push-up|3|8–12|60|push", "Plank Shoulder Tap|3|12–16|45|core", "Ball Wall Throw|3|15|45|push", "Dead Hang|2|20–40s|30|pull"]]]);
lvScheme("wrist", "arm", "Sterke polsen en grip", "Een stevige greep en sterke polsen, voor halters, een racket, klimmen of een volle boodschappentas.", LV_WEEK, [
  ["Basis", "grip", "hands30 grip20", ["Wrist Mobility|2|15|10|mobility", "Forearm Rotation|2|10–12|20|pull", "Grip Squeeze|3|10|20|pull", "Finger Extension|2|15|20|pull", "Wrist Flexor Stretch|2|20–30s|10|mobility"]],
  ["Kracht", "strong", "hang30 carry40", ["Wrist Curl|3|12–15kg|45|pull", "Reverse Curl|3|10–12kg|60|pull", "Forearm Rotation|3|12|30|pull", "Farmer's Walk|3|30–40s|60|core", "Dead Hang|3|20–40s|45|pull"]]]);
lvScheme("desk", "life", "Voor wie veel zit", "Tien minuten tussendoor voor wie veel aan een bureau zit of achter het stuur: borst open, bovenrug sterk en heupen los.", LV_DAY, [
  ["Basis", "upright", "thumbs chair10", ["Doorway Pec Stretch|2|30–45s|10|mobility", "Thoracic Extension|2|8–10|15|mobility", "Couch Stretch|2|30–45s|10|mobility", "Chin Tuck|2|10|15|mobility", "Cat-Cow|1|10|0|mobility"]],
  ["Kracht", "strong", "ytw8 plank30", ["Prone Y-T-W|2|6–8|30|pull", "Band Row|3|12|45|pull", "Band Pull-Apart|2|15|30|pull", "Glute Bridge|3|12–15|30|legs", "Plank|2|30–45s|30|core", "Couch Stretch|2|30–45s|10|mobility"]]]);
lvScheme("run", "life", "Stabiel voor lopers", "Twee keer per week een kwartier naast je looptraining: sterke kuiten, stevige heupen en een vaste landing.", LV_WEEK, [
  ["Basis", "base", "calf20 bal30", ["Calf Raise|3|15|30|legs", "Tibialis Raise|3|15|30|legs", "Glute Bridge|3|12–15|30|legs", "Side-Lying Leg Lift|2|15|30|legs", "Single-Leg Balance|2|30s|15|legs"]],
  ["Kracht", "stride", "calf20one step10", ["Single-Leg Calf Raise|3|10–15|45|legs", "Step-down|3|10|45|legs", "Hip Hitch|3|12|30|legs", "Single-Leg RDL|3|8|45|legs", "Side Plank (left)|2|30s|15|core", "Side Plank (right)|2|30s|15|core"]],
  ["Sprong", "spring", "pogo30 hop10", ["Pogo Hop|3|20|45|legs", "Drop Landing|3|6|60|legs", "Single-Leg Hop|3|6|60|legs", "Sprint Build-up|4|1|90|legs", "Copenhagen Plank|2|15–20s|45|core"]]]);
lvScheme("swim", "life", "Soepel voor zwemmers", "Naast je zwemtraining: schouders die ver reiken, een sterke bovenrug en een romp die gestrekt blijft in het water.", LV_WEEK, [
  ["Basis", "blades", "thumbs behind", ["Wall Slide|2|10|20|mobility", "Thoracic Rotation|2|8|15|mobility", "Kneeling Lat Stretch|2|30–45s|15|mobility", "Cross-Body Shoulder Stretch|2|30s|15|mobility", "Dead Bug|3|8–10|30|core"]],
  ["Kracht", "strong", "band15 plank60", ["Band External Rotation|3|15|30|pull", "Band Internal Rotation|3|15|30|push", "Prone Y-T-W|3|8|30|pull", "Band Pull-Apart|3|15|30|pull", "Flutter Kicks|3|30s|30|core", "Plank|3|45s|30|core"]]]);

// Two exercises of the rehab library explain themselves with pain; outside a rehab program they get a neutral text (exDesc).
const LV_TEXT = {
  "Lateral Hop": "Op één been zijwaarts over een lijn springen en stil landen, knie boven je voet. Begin met kleine sprongen.",
  "Sprint Build-up": "Loop 40–60 meter en versnel geleidelijk. Begin op 60% van je topsnelheid en ga elke keer een beetje sneller."
};
// The how-to of an exercise, as it is shown in the routine you are in.
const exDesc = n => LV_TEXT[n] && !(KINE_KEEP && scheme().kine) ? LV_TEXT[n] : (NL[n] || ["", ""])[1];

// ---------- The level card in Training ----------
// prefs.lvl[<scheme id>] = { level, at: start of this level, g: {"0.bal30": date}, feel: {date: -1 too light, 0 good, 1 too heavy} }
const LV_FEEL = [[-1, "Te licht"], [0, "Goed"], [1, "Te zwaar"]];
const lvState = s => (prefs.lvl || {})[s.id] || null;
// Your level as the day to train; you start on the first one.
const lvLevel = s => Math.min(Math.max(0, (lvState(s) || {}).level | 0), s.days.length - 1);
function lvSave(s, change){
  prefs.lvl = Object.assign({}, prefs.lvl, { [s.id]: Object.assign({ level: 0, at: today(), g: {}, feel: {} }, lvState(s), change) });
  savePrefs(); render(); if (page === "today") renderToday();
}
// "heavy" (too heavy twice in a row on this level), "top" (all tests of the last level), "go" (all tests), "light" (too light twice) or "busy".
function lvStatus(s){
  const x = lvState(s) || {}, i = lvLevel(s), d = s.days[i], g = x.g || {}, feel = x.feel || {}, next = i + 1 < s.days.length;
  const open = d.tests.filter(k => !g[i + "." + k]).length;
  const last = Object.keys(feel).filter(k => k >= (x.at || "")).sort().slice(-2).map(k => feel[k]), twice = v => last.length === 2 && last.every(f => f === v);
  return { i, open, state: twice(1) ? "heavy" : !open ? (next ? "go" : "top") : next && twice(-1) ? "light" : "busy" };
}
function lvGo(s, i){
  const before = lvState(s), was = lvLevel(s);
  view.day = i; lsSet(LS_VIEW, view);
  lvSave(s, { level: i, at: today(), feel: {} });   // how the level before felt says nothing about this one
  toast(`Niveau ${i + 1} gekozen`, () => { view.day = was; lsSet(LS_VIEW, view); lvSave(s, before || { level: 0 }); });
}
function renderLevels(){
  const box = $("levelCard"), s = scheme();
  const off = !s.lv || editing;
  box.hidden = off; if (off){ box.innerHTML = ""; return; }
  const x = lvState(s) || {}, cur = lvLevel(s), i = view.day, d = s.days[i], n = s.days.length, t = today(), q = lvStatus(s), on = i === cur;
  const btn = (act, label, cls = "save") => `<button type="button" class="${cls}" data-lv="${act}">${esc(label)}</button>`;
  const msg = (kind, text) => `<p class="kp-msg ${kind}">${esc(text)}</p>`;
  const act = !on ? `<p class="note">${esc(`Je zit nu op niveau ${cur + 1}.`)}</p><div class="entry-row">${btn("mine", "Terug naar mijn niveau", "ghost")}${btn("set", "Dit is mijn niveau", "ghost")}</div>`
    : { heavy: msg("wait", cur ? "Twee keer te zwaar. Doe een set minder of ga een niveau terug." : "Twee keer te zwaar. Doe een set of een paar herhalingen minder.") + (cur ? btn("back", `Terug naar niveau ${cur}`, "ghost wide") : ""),
      top: msg("go", "Alle tests gelukt: dit was het hoogste niveau. Doe het 1–2× per week om zo sterk te blijven."),
      go: msg("go", "Alle tests gelukt: klaar voor het volgende niveau.") + btn("next", `Naar niveau ${cur + 2}`),
      light: msg("go", "Twee keer te licht: ga gerust een niveau verder.") + btn("next", `Naar niveau ${cur + 2}`),
      busy: `<p class="note">${esc(q.open === 1 ? "Nog 1 test te gaan." : `Nog ${q.open} tests te gaan.`)}</p>` }[q.state];
  const feel = on ? `<div class="kp-pain"><p class="label">Hoe voelde het vandaag?</p><div class="lv-feel" role="group" aria-label="Hoe voelde het vandaag?">${LV_FEEL.map(([v, label]) =>
      `<button type="button" class="chip" data-feel="${v}" aria-pressed="${(x.feel || {})[t] === v}">${esc(label)}</button>`).join("")}</div></div>` : "";
  box.innerHTML = `<div class="kp-steps" aria-hidden="true">${s.days.map((_, j) => `<i class="${j < cur || q.state === "top" ? "ok" : j === cur ? "on" : ""}"></i>`).join("")}</div>
    <p class="kp-head"><b>${esc(`Niveau ${i + 1} van ${n}`)}</b><span>${esc(d.freq)}</span></p><p class="kp-aim">${esc(d.focus)}</p>
    <p class="label">Test jezelf</p><ul class="kp-goals">${d.tests.map(k => `<li><label><input type="checkbox" data-test="${i}.${k}"${(x.g || {})[i + "." + k] ? " checked" : ""}><span>${esc(LV_TESTS[k])}</span></label></li>`).join("")}</ul>
    ${act}${feel}<p class="note">${esc(LV_NOTE)}</p>`;
  box.querySelectorAll("[data-test]").forEach(c => c.onchange = () => {
    const g = Object.assign({}, x.g); if (c.checked) g[c.dataset.test] = t; else delete g[c.dataset.test];
    lvSave(s, { g });
  });
  box.querySelectorAll("[data-feel]").forEach(b => b.onclick = () => {
    const f = Object.assign({}, x.feel), v = +b.dataset.feel;
    if (f[t] === v) delete f[t]; else f[t] = v;
    Object.keys(f).sort().slice(0, -30).forEach(k => delete f[k]);
    lvSave(s, { feel: f });
  });
  const acts = { next: () => lvGo(s, cur + 1), back: () => lvGo(s, cur - 1), set: () => lvGo(s, i), mine: () => { view.day = cur; lsSet(LS_VIEW, view); render(); } };
  box.querySelectorAll("[data-lv]").forEach(b => b.onclick = acts[b.dataset.lv]);
}
