// ---------- The full tour ("Volledige uitleg"): a chapter for training, routines, and for every page of the app ----------
// It runs on fptfit.app/#uitleg with an empty storage in memory (the script in the head), so also "Wat brengt je hier?", its film and
// the profile work without touching your own data. It has every slide of a new visitor (in the page) plus those of WL_MORE.
// WL_MORE: id → { h: title, p: line under it, shot: a real piece of the app (tour-shots.js), li: the list (numbered when the shot has pins),
// rows: [[bold, text]], note }. WL_BOOK: [title, what it is about, its slides in order]; every slide has one place (tests/tutorial.test.js).
const WL_INTRO = ["lang", "hero", "inhoud"];
const WL_BOOK = [
  ["Een training volgen", "Starten, kg en reps ingeven, uitleg vragen", ["vandaag", "kaart", "sets", "oefenset", "rust", "uitleg", "spiergroep", "ruilen", "zwaar", "opties", "foutje", "einde"]],
  ["Routines kiezen en maken", "Kant-en-klaar, zelf gemaakt of een oefening erbij", ["vbpush", "wissel", "dagen", "nieuw1", "nieuw2", "nieuw3", "aanpas", "erbij", "meer", ...(KINE_ON ? ["vbkine"] : [])]],
  ["Data", "Alle blokken: grafieken, spieren, lichaam en logboek", ["datakop", "progress", "kracht", "advice", "overview", "body", "history", "spieren", "balance", "recovery", "food", "milestones"]],
  ["Planning", "Je week, de kalender en je doelen", ["kies", "klaar", "trainer", "week", "vast", "agenda", "race", "cal", "traingoal", "doel", "goals"]],
  ["Delen", "Vrienden, sport-apps, challenges en evenementen", ["delen", "apps", "hype", "events"]],
  ["Instellingen", "Profiel, weergave, je gegevens en hulp", ["instel", "about", "weergave2", "weergave", "account", "backup", "beginscherm", "hulp"]]
];
const WL_MORE = {
  inhoud: { h: "Wat wil je leren?", p: "Kies een hoofdstuk, of lees alles na elkaar met Volgende.", html: `<div class="wl-book" id="wlBook"></div>`, note: "Je ziet de echte app met voorbeeldgegevens. Je eigen gegevens veranderen niet." },
  // Een training volgen
  vandaag: { h: "Begin bij Vandaag", p: "Je volgende training staat klaar op het tabblad Vandaag.", shot: "vandaag", li: ["Tik op Start training. Je eerste oefening verschijnt."], note: "Wil je een andere dag doen? Kies die bovenaan op het tabblad Training." },
  kaart: { h: "Zo lees je een oefening", p: "Een set is een aantal herhalingen (reps) na elkaar. Daarna rust je.", shot: "kaart",
    li: ["De naam van je oefening en hoeveel sets je al deed.", "Het voorstel: het gewicht en de herhalingen die FPT je aanraadt. Tik erop om te lezen waarom.", "Je sets. Onder Vorige staat wat je de vorige keer deed.", "Uitleg en spiergroepen van deze oefening."] },
  sets: { h: "Kg en reps ingeven", shot: "sets",
    li: ["Tik op het vak onder kg en typ je gewicht.", "Doe hetzelfde onder reps: hoeveel herhalingen je deed.", "Met − en + pas je het getal aan zonder te typen.", "Sla je set op. Je rust begint vanzelf."], note: "Laat je de vakken leeg, dan telt het grijze voorstel." },
  oefenset: { h: "Probeer het zelf", p: "Tik gerust: dit is een oefening en er wordt niets bewaard.", html: `<p class="wl-trysay" id="wlTrySay" aria-live="polite"></p><div class="shot" data-shot="oefenset"></div><p class="wl-tryrest" id="wlTryRest" hidden><span>Rust</span> <b translate="no"></b></p><button type="button" class="ghost" id="wlTryAgain" hidden>Nog eens proberen</button>` },
  rust: { h: "Rusten tussen je sets", shot: "rust", li: ["Zo lang rust je nog. De teller start vanzelf na elke set.", "Rust 30 seconden langer.", "Stop de rust en ga meteen verder."], note: "Gebruik je intussen een andere app? Zet dan bij Training → Opties → Melding na je rust de melding aan." },
  uitleg: { h: "Hoe doe je de oefening?", shot: "uitleg", li: ["Tik op Voorbeeld en uitleg. Je ziet de beweging, met uitleg en waar je op let."], note: "Eronder staat ook een link naar video's op YouTube." },
  spiergroep: { h: "Welke spieren train je?", shot: "spiergroep", li: ["Tik op Spiergroepen, onder Voorbeeld en uitleg.", "Deze spieren werken het hardst.", "Deze spieren helpen mee."] },
  ruilen: { h: "Toestel bezet?", shot: "ruilen", li: ["Tik op Vervangen.", "Kies een oefening voor dezelfde spieren. Ze geldt alleen vandaag."], note: "Met Overslaan sla je de oefening vandaag over." },
  zwaar: { h: "Hoe zwaar begin je?", li: ["Begin liever te licht dan te zwaar. Leer eerst de beweging.", "Zit je goed? Dan had je na je set nog twee of drie herhalingen kunnen doen.", "Lukken al je herhalingen vlot? Dan stelt FPT de volgende keer iets meer voor.", "Blijf rustig ademen en hou je adem niet in."],
    need: "Stop bij pijn op de borst, duizeligheid of een scherpe pijn. Heb je klachten of is het lang geleden dat je sportte? Vraag dan eerst raad aan je arts." },
  opties: { h: "Extra opties", p: "Niet nodig om te beginnen, wel handig om te kennen.", shot: "opties", li: ["Tik in Training op Opties.", "Opwarmsets, dropsets, supersets, RPE en RIR, voor wie al langer traint.", "Een melding als je rust voorbij is, ook op je horloge.", "Alle oefeningen onder elkaar in plaats van één per keer."] },
  foutje: { h: "Foutje gemaakt?", p: "Geen zorgen: een foutje in je training herstel je zo.", rows: [["Net iets verwijderd", "Tik onderaan op Ongedaan maken. Die knop blijft enkele seconden staan."], ["Verkeerd gewicht opgeslagen", "Tik onder je sets op Laatste set wissen en vul je set opnieuw in."], ["Later pas gezien", "Open Data → Logboek, tik op je training en dan op Aanpassen."]] },
  einde: { h: "Klaar met trainen", p: "Tik onderaan op Einde training. Je ziet meteen wat je deed, met je nieuwe records.", shot: "einde", note: "Vergeten? Drie uur na je laatste set sluit FPT je training vanzelf af." },
  // Routines kiezen en maken
  wissel: { h: "Een routine kiezen", shot: "wissel", li: ["Tik in Training op Wissel.", "Zoek een routine op naam.", "Of kies een categorie.", "Tik op een routine: ze staat meteen klaar.", "Of maak er zelf een."] },
  dagen: { h: "Op welke dagen?", p: "Heb je een vast weekschema? Dan vraagt FPT meteen waar je nieuwe routine komt.", shot: "dagen", li: ["Tik de dagen aan waarop je ze doet.", "De dagen van je routine. FPT zet de juiste klaar, maar je mag een andere kiezen."] },
  nieuw1: { h: "Zelf een routine maken: naam", p: "Tik op Wissel en dan op + Nieuwe routine maken.", shot: "nieuw1", li: ["Geef je routine een naam.", "Begin leeg of met een sjabloon.", "Of begin met een kopie van een routine die je al hebt."] },
  nieuw2: { h: "Zelf een routine maken: dagen", shot: "nieuw2", li: ["Tik op een naam om ze te wijzigen. Met × haal je de dag weg.", "Voeg een dag toe. Je kan tot zeven dagen gaan."] },
  nieuw3: { h: "Zelf een routine maken: oefeningen", shot: "nieuw3", li: ["Kies de dag die je wil vullen.", "Dit staat er al op. Met × haal je een oefening weg.", "Zoek een oefening op naam.", "Of tik op een spier en kies een oefening."], note: "Tik onderaan op Routine maken. Ze staat dan bij je andere routines." },
  aanpas: { h: "Een routine aanpassen", p: "Tik in Training op Oefeningen aanpassen. Dat kan bij elke routine, ook bij die van FPT zelf.", shot: "aanpas", li: ["Wijzig je sets, herhalingen en rust.", "Zet de oefening hoger of lager.", "Haal ze weg van deze dag.", "Tik op Klaar als je tevreden bent."] },
  erbij: { h: "Een oefening toevoegen", p: "Tik in Training op Oefeningen aanpassen. Onder je routine staat Oefening toevoegen.", shot: "erbij", li: ["Zoek op naam of op spier. Staat ze er niet bij? Typ zelf een naam en voeg ze toe.", "Of tik op een spier.", "Tik op een oefening en ze staat meteen op je dag."], note: "Bij Meer opties kies je sets, herhalingen, rust en op welke dagen ze komt." },
  meer: { h: "Meer dan krachttraining", p: "Tik in Training op Wissel en kies een categorie.", rows: [["Groepslessen", "Bv. HYROX, CrossFit en yoga."], ["Sport", "Krachtschema's die passen bij je sport."], ["Cardio", "Bv. lopen, fietsen en zwemmen."], ...(KINE_ON ? [["Kinetherapie", "Een programma per blessure, in fases met doelen."]] : LV_ON ? [["Stabiliteit", "Sterke enkels, benen, rug of schouders, in niveaus met een test."]] : []), ["Meditatie", "Rustige sessies en ademhalingsoefeningen."]] },
  // Data
  datakop: { h: "Zo werkt Data", p: "Data bestaat uit blokken onder elkaar.", shot: "datakop", li: ["Klap alle blokken tegelijk open of dicht.", "Spring naar een blok.", "Tik op een titel om een blok te openen of te sluiten.", "Verander de volgorde van de blokken."], note: "Eerst zie je vijf blokken. Tik onderaan op Meer blokken tonen voor de rest." },
  progress: { h: "Vooruitgang", shot: "progress", li: ["Kies een oefening. Met Alle oefeningen zie je ze onder elkaar.", "Elk punt is je zwaarste set van die dag. Stijgt de lijn, dan word je sterker."] },
  kracht: { h: "Krachtniveau", p: "Dit staat onder je grafiek in Vooruitgang.", shot: "kracht", li: ["Hoe sterk je bent voor je lichaamsgewicht, van beginner tot expert.", "1RM is het gewicht dat je één keer zou kunnen tillen. FPT schat het, je hoeft het niet te testen."] },
  advice: { h: "Balans en voorstellen", p: "Train je alles genoeg? FPT vergelijkt je laatste weken met de richtlijnen en stelt voor wat je kan toevoegen.", shot: "advice" },
  overview: { h: "Overzicht", shot: "overview", li: ["Kies een rapport per week, maand of jaar, of een grafiek van je sets of cardio.", "Blader naar een andere periode.", "Je cijfers, vergeleken met de periode ervoor."] },
  body: { h: "Lichaam", shot: "body", li: ["Kies wat je wil zien: je gewicht, je taille of de gegevens van je horloge.", "Kies hoe ver je terugkijkt.", "Je grafiek. De stippellijn is wat FPT verwacht."], note: "Onder de grafiek geef je je gewicht en je taille in. Bij Energie lees je hoeveel je verbruikt." },
  history: { h: "Logboek", shot: "history", li: ["Zoek een oefening, een dag of cardio.", "Tik op een training om alles te zien. Met Aanpassen verbeter je ze."] },
  balance: { h: "Spierbalans", p: "Duw je evenveel als je trekt, en train je je benen genoeg? Je ziet het in één oogopslag.", shot: "balance" },
  recovery: { h: "Herstel per spier", p: "Hoe goed elke spier hersteld is van je laatste trainingen. Groen is klaar, oranje bijna, rood nog vermoeid.", shot: "recovery" },
  food: { h: "Voeding", p: "Hoeveel calorieën en eiwit passen bij je doel, berekend uit je profiel. Met tips eronder.", shot: "food" },
  milestones: { h: "Mijlpalen", p: "Medailles voor je trainingen en voor je weken op rij. Je verdient ze vanzelf.", shot: "milestones" },
  // Planning
  trainer: { h: "Je trainer", p: "Je trainer volgt je week, zegt wat opvalt en doet een voorstel. Tik op Stel een vraag: hij bekijkt je cijfers, verzet trainingen, zet een doel of maakt een nieuwe week.", shot: "trainer", note: "Tijd voor een lichtere week? Dan stelt FPT dat zelf voor in Training." },
  week: { h: "Weekplanning", shot: "week", li: ["Blader naar een andere week.", "Tik op een dag om te zien wat je deed of wat gepland staat. Eronder kan je de training openen."] },
  vast: { h: "Vast schema per dag", p: "Dit staat onderaan in Weekplanning. Zie je het niet? Tik op Vast schema instellen.", shot: "vast", li: ["Elke week hetzelfde, of een cyclus van 2 tot 4 weken.", "Kies per dag een routine, of rust.", "Zet er een tweede training bij, bv. core na kracht."] },
  agenda: { h: "In de agenda van je telefoon", shot: "agenda", li: ["Tik onderaan in Weekplanning op Exporteer naar je agenda.", "Kies een periode en open het bestand. Je trainingen staan dan in je agenda."] },
  race: { h: "Loopschema", p: "Verschijnt als je bij Doelen een loopwedstrijd instelt: een plan per week dat meegroeit met je loopjes, met feedback op je vooruitgang.", shot: "race" },
  cal: { h: "Kalender en planning", shot: "cal", li: ["Elke kleur is een soort training. Tik op een dag voor meer uitleg.", "Je komende trainingen onder elkaar.", "Je hele jaar: elk vakje is een dag."] },
  traingoal: { h: "Trainingsdoel", p: "Kies waarvoor je traint. FPT past herhalingen, rust en voorstellen eraan aan.", shot: "traingoal" },
  doel: { h: "Een doel kiezen", p: "Een doel is iets dat je wil halen tegen een datum.", shot: "doel", li: ["Tik bij Doelen op Wissel.", "Kies een categorie. Bij Algemeen staan je gewicht, trainingen per week en wedstrijden.", "Tik op je doel. Vul in wat je wil halen en tegen wanneer."] },
  goals: { h: "Je doelen volgen", p: "Bij elk doel zie je hoe ver je staat, met een plan en tips.", shot: "goals" },
  // Delen
  delen: { h: "Een training of routine delen", shot: "delen", li: ["Tik bovenaan op dit teken om Delen te openen.", "Wil je een training delen of een routine?", "Kies welke.", "Stuur ze naar een vriend, zet ze op Instagram of Strava, of kopieer de link."], note: "Krijg je zelf een link van een vriend? Dan voeg je de routine toe met één tik." },
  apps: { h: "Gekoppelde apps", p: "Gebruik je een sporthorloge of een andere sport-app? Koppel ze in Delen. Per app lees je hoe het werkt.", shot: "apps" },
  hype: { h: "Challenges", p: "Kies een challenge van de maand of maak er zelf een. Doe je mee, dan kan je ook je vrienden uitdagen.", shot: "hype" },
  events: { h: "Evenementen", p: "Zoek een sportevenement in je buurt. Doe je mee aan een loopwedstrijd, dan maakt FPT er een doel van met een loopschema.", shot: "events" },
  // Instellingen
  instel: { h: "Instellingen openen", shot: "instel", li: ["Tik bovenaan op dit teken.", "Je taal en je profiel.", "Hoe de app eruitziet.", "Je account, back-up en hulp."] },
  weergave2: { h: "Weergave", shot: "weergave", li: ["De stijl van de app.", "Licht, donker of zoals je toestel.", "Wie je trainer is.", "Kilo en kilometer, of pond en mijl.", "Grote cijfertoetsen om je kg en reps in te geven."] },
  account: { h: "Een gratis account", p: "Met een account staan je trainingen op al je toestellen. Een nieuwe telefoon? Log in en alles staat er weer.", shot: "account", note: "Een account hoeft niet. Zonder account blijft alles op dit toestel." },
  backup: { h: "Back-up en import", shot: "backup", rows: [["Je hebt geen account", "Tik op je oude telefoon bij Instellingen → Account en gegevens op Downloaden en bewaar het bestand. Kies het op je nieuwe telefoon met Terugzetten."], ["Uit een andere app", "Kom je van Hevy, Strong, FitNotes of JEFIT? Importeer daar ook je oude trainingen."]] },
  beginscherm: { h: "Zet FPT op je beginscherm", p: "Dan open je FPT met één tik, zoals elke andere app.", rows: [["iPhone, iPad", "Op iPhone en iPad: tik in Safari op Deel (het vierkantje met de pijl) en kies Zet op beginscherm."], ["Android", "Open FPT in Chrome. Tik in Instellingen op Installeren, of kies in het menu van Chrome Toevoegen aan startscherm."]], note: "Staat FPT al op je beginscherm? Dan hoef je niets te doen." },
  hulp: { h: "Hulp nodig?", rows: [["Deze uitleg opnieuw", "Tik in Instellingen op Uitleg opnieuw tonen. Je kan ook één hoofdstuk kiezen."], ["Kort overzicht", "Tik in Instellingen op Samenvatting: alles in acht punten."], ["Er werkt iets niet", "Tik bij Instellingen → Account en gegevens op Mail sturen. Je mailapp opent en je leest alles na voor je verstuurt."]], p2: "Dat was alles. Veel plezier met trainen!" }
};
const wlRead = new Set();   // chapters you reached the end of
const chapterOf = id => WL_BOOK.findIndex(c => c[2].includes(id));
function moreSlide(id){
  const x = WL_MORE[id], el = document.createElement("section"), li = (x.li || []).map(t => `<li><span>${esc(t)}</span></li>`).join(""), num = x.shot && (SHOTS[x.shot].pins || []).length;
  el.className = "wl-slide"; el.dataset.wl = id;
  el.innerHTML = `<h2>${esc(x.h)}</h2>${x.p ? `<p>${esc(x.p)}</p>` : ""}${x.shot ? `<div class="shot" data-shot="${x.shot}"></div>` : ""}${x.html || ""}
    ${li ? num ? `<ol class="wl-steps">${li}</ol>` : `<ul class="wl-list">${li}</ul>` : ""}
    ${x.rows ? `<ul class="wl-tabs wl-stack">${x.rows.map(([b, t]) => `<li><b>${esc(b)}</b><small>${esc(t)}</small></li>`).join("")}</ul>` : ""}
    ${x.need ? `<p class="note wl-need">${esc(x.need)}</p>` : ""}${x.note ? `<p class="note">${esc(x.note)}</p>` : ""}${x.p2 ? `<p>${esc(x.p2)}</p>` : ""}`;
  return el;
}
// The slides in the order of the book: those of a new visitor are in the page, the rest is made here.
function bookOrder(){
  [...WL_INTRO, ...WL_BOOK.flatMap(c => c[2])].forEach(id => $("wlTrack").append(document.querySelector(`.wl-slide[data-wl="${id}"]`) || moreSlide(id)));
  document.querySelector(".wl").classList.add("wl-full");
  $("wlTryAgain").onclick = () => tryStart(true);
  renderBook();
}
function renderBook(){
  $("wlBook").innerHTML = WL_BOOK.map(([t, sub], i) => `<button type="button" class="wl-scheme" data-ch="${i}"><i aria-hidden="true">${wlRead.has(i) ? "✓" : i + 1}</i><span><b>${esc(t)}</b><small>${esc(sub)}</small></span></button>`).join("");
  $("wlBook").querySelectorAll("[data-ch]").forEach(b => b.onclick = () => wlGo(wlSlides().findIndex(sl => sl.dataset.wl === WL_BOOK[+b.dataset.ch][2][0])));
}
// The bar above and the button below: which chapter, how far, and where Volgende goes.
function bookBar(id, last){
  const c = chapterOf(id), ids = c < 0 ? [] : WL_BOOK[c][2], at = ids.indexOf(id);
  $("wlCount").hidden = c < 0; $("wlMenu").hidden = c < 0;
  if (c >= 0) $("wlCount").textContent = `${tr(WL_BOOK[c][0])} · ${at + 1} / ${ids.length}`;
  if (c >= 0 && at === ids.length - 1) wlRead.add(c);
  $("wlNext").textContent = last ? "Klaar" : c >= 0 && at === ids.length - 1 ? "Volgend hoofdstuk" : "Volgende";
  if (id === "inhoud") renderBook();
  // the pictures of this slide now, those beside it when there is time
  const sl = wlSlides(), i = wlAt; fillShots(sl[i]);
  clearTimeout(shotT); shotT = setTimeout(() => { fillShots(sl[i + 1]); shotT = setTimeout(() => fillShots(sl[i - 1]), 60); }, 420);
}
let shotT = 0;
$("wlMenu").onclick = () => wlGo(wlSlides().findIndex(sl => sl.dataset.wl === "inhoud"));

// "Probeer het zelf": the card of the app itself to practise on. Two sets with a short rest between them; nothing is logged.
const TRY_REST = 5;
let wlTry = { sets: [], rest: 0 }, wlTryT = 0;
function tryStart(on){
  clearInterval(wlTryT); if (!on) return;
  wlTry = { sets: [], rest: 0 }; renderTry(true);
}
function renderTry(draw){
  const host = document.querySelector('[data-shot="oefenset"]'), { sets, rest } = wlTry, n = sets.length;
  if (draw){ host.dataset.key = ""; shotNext = n ? sets : null; fillShots(host.parentElement); }
  $("wlTryRest").hidden = !rest; $("wlTryRest").querySelector("b").textContent = `0:0${rest}`;
  $("wlTryAgain").hidden = n < 2 || rest > 0;
  $("wlTrySay").textContent = n === 1 && rest ? "Je set is opgeslagen. Nu rust je even; in de app duurt dat langer." : n === 0 ? "Kies met − en + je gewicht en je herhalingen. Tik dan op de knop om je set op te slaan."
    : n === 1 ? "Je rust is voorbij. Doe hetzelfde voor je tweede set." : "Goed zo! Meer is het niet: set doen, opslaan, rusten.";
  host.inert = rest > 0 || n > 1; host.classList.toggle("wait", rest > 0);
}
// The copied card comes to life: − and +, the fields and the save buttons work as in the app.
function wireTry(host){
  const f = host.querySelector("form"), [w, r] = [".field.weight input", ".field.reps input"].map(s => f.querySelector(s)), num = i => parseFloat(String(i.value.trim() || i.placeholder).replace(",", ".")) || 0;
  f.querySelectorAll("[data-step]").forEach(b => b.onclick = () => { w.value = fmt(Math.max(0, num(w) + +b.dataset.step)); });
  f.querySelectorAll("[data-rstep]").forEach(b => b.onclick = () => { r.value = String(Math.max(1, num(r) + +b.dataset.rstep)); });
  const save = e => {
    e.preventDefault();
    wlTry.sets.push({ w: fromU(num(w)), r: Math.round(num(r)) });
    if (wlTry.sets.length < 2){ wlTry.rest = TRY_REST; clearInterval(wlTryT); wlTryT = setInterval(() => { if (!--wlTry.rest) clearInterval(wlTryT); renderTry(); }, 1000); }
    renderTry(true);
  };
  f.onsubmit = save;
  host.querySelectorAll(".acts button,.undo,.rec-toggle").forEach(b => { if (b.classList.contains("save")) b.onclick = save; else b.remove(); });
}
