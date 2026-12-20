// ---------- Daily tip on Today ----------
const DAILY_TIP_CATS = ["train", "food", "rest", "train", "train", "train", "train", "mind", "rest", "food", "food", "train", "train", "train", "train", "train", "move", "train", "food", "train", "mind", "train", "train", "move"];
const DAILY_TIPS = [
  "Progressie is de motor van spiergroei: elke week een beetje meer gewicht of één rep extra is genoeg.",
  "Eet verspreid over de dag ongeveer 1,6 gram eiwit per kilo lichaamsgewicht voor optimale spieropbouw.",
  "Slaap van 7 à 9 uur helpt je herstel meer dan eender welk supplement.",
  "10 tot 20 sets per spiergroep per week is voor de meeste mensen een goede hoeveelheid.",
  "Laat 1 à 2 reps over aan het einde van een set. Zo train je zwaar genoeg zonder je techniek te verliezen.",
  "Rust 2–3 minuten bij zware basisoefeningen; bij isolatieoefeningen volstaat vaak 60–90 seconden.",
  "Een warming-up van 5 minuten en 1–2 lichte sets van je eerste oefening verminderen de kans op blessures.",
  "Stilstand? Kijk eerst naar slaap, eten en stress voor je je schema verandert.",
  "Elke 6 à 8 weken een lichtere week (deload) helpt je lichaam inhalen en daarna sterker verder te gaan.",
  "Creatine monohydraat (3–5 g per dag) is het best onderzochte supplement voor kracht.",
  "Drink genoeg: je urine moet licht van kleur zijn. Een fles water bij je training helpt.",
  "Volle bewegingsuitslag geeft meestal meer spiergroei dan halve herhalingen.",
  "Cardio en krachttraining gaan prima samen. Doe cardio liefst na je krachttraining of op een andere dag.",
  "Spierpijn is geen maat voor een goede training. Vooruitgang in je logboek wel.",
  "Train elke spiergroep minstens 2 keer per week voor de beste resultaten.",
  "Langzaam laten zakken (2–3 tellen) maakt een oefening zwaarder zonder extra gewicht.",
  "Wandel elke dag 7000 à 10.000 stappen. Dat helpt je herstel en je conditie.",
  "Twijfel je over techniek? Film jezelf van opzij en vergelijk met een voorbeeldvideo.",
  "Na je training een maaltijd met eiwit en koolhydraten helpt je herstellen, maar het moment is minder belangrijk dan het totaal per dag.",
  "Pijn in een gewricht is een signaal: ga lichter, verander de oefening of sla ze over.",
  "Consistentie wint: 3 trainingen per week, maandenlang, doet meer dan 6 trainingen één maand.",
  "Een goede grip helpt bij trekoefeningen: knijp de stang stevig vast.",
  "Ademen: adem in voor je zakt, span je buik aan en adem uit na het zwaarste stuk.",
  "Mobiliteit op rustdagen houdt je heupen en schouders soepel voor zware oefeningen."
];
// A new tip every day: the whole pool in a shuffled order that only repeats once you have seen everything,
// and on some days a tip about your own progress.
const EXTRA_TIPS = [
  ["mind", "Je hoeft niet gemotiveerd te zijn om te beginnen. Begin, en de motivatie volgt vanzelf."],
  ["mind", "Een slechte training is nog altijd beter dan de training die je niet deed."],
  ["mind", "Vergelijk jezelf met wie je gisteren was, niet met iemand anders op Instagram."],
  ["mind", "Kleine stappen tellen: 1 kilo of 1 rep meer is een record. Vier het!"],
  ["mind", "Discipline is kiezen tussen wat je nu wil en wat je het meest wil."],
  ["mind", "Geen zin vandaag? Spreek af met jezelf: 10 minuten. Daarna mag je stoppen (spoiler: dat doe je meestal niet)."],
  ["mind", "Leg je sportkleren de avond ervoor klaar. Je toekomstige zelf zal je dankbaar zijn."],
  ["mind", "Niemand in de gym kijkt naar jou. Ze zijn allemaal bezig met hun eigen set."],
  ["mind", "Motivatie komt en gaat. Gewoontes blijven. Bouw er vandaag één."],
  ["mind", "Over een jaar wens je dat je vandaag begonnen was. Goed nieuws: dat kan nog."],
  ["mind", "Trots zijn mag. Kijk eens in je logboek hoe ver je al gekomen bent."],
  ["mind", "Je lichaam hoort wat je denkt. Zeg vandaag eens: \"Ik ben sterk.\""],
  ["mind", "Zet een klein doel voor deze week. Haalbaar is beter dan heldhaftig."],
  ["mind", "Train met muziek die je blij maakt. Een goede playlist is gratis pre-workout."],
  ["mind", "Zoek een trainingsmaatje. Afspraken met een ander sla je minder snel over."],
  ["mind", "Perfectie bestaat niet in de gym. Volhouden wel."],
  ["mind", "Een gemiste training is geen ramp. Twee op rij is het begin van een nieuwe gewoonte, dus pak de volgende."],
  ["train", "Schrijf je sets op: wat je meet, kan je verbeteren. Goed bezig dat je deze app gebruikt!"],
  ["train", "Begin je training met de zwaarste oefening, als je nog fris bent."],
  ["train", "Kies één oefening om deze maand echt goed te leren. Techniek is je beste investering."],
  ["train", "Train je benen. Je toekomstige trappen-oplopende zelf zal je eeuwig dankbaar zijn."],
  ["train", "Ga niet tot falen bij zware basisoefeningen. Stop een rep vroeger en kom volgende week sterker terug."],
  ["train", "Variatie is leuk, maar spieren groeien van herhaling. Houd je oefeningen een paar weken hetzelfde."],
  ["train", "Knieën die over je tenen gaan bij een squat zijn normaal. Heel je voet blijft op de grond, dat telt."],
  ["train", "Pauzeer je telefoon tussen de sets en kijk naar je rusttimer. Zo blijft je training scherp."],
  ["train", "Trek met je ellebogen, niet met je handen. Je rug doet dan het werk bij roeien en pulldowns."],
  ["train", "Leg na een zware week niet meteen gewicht bij. Dezelfde gewichten met betere techniek is ook vooruitgang."],
  ["train", "Elke sterke atleet was ooit een beginner die bleef komen."],
  ["train", "Probeer vandaag de shuffleknop: een andere volgorde voelt als een nieuwe training."],
  ["train", "Superset: wissel twee oefeningen voor verschillende spieren af en win tijd zonder kwaliteit te verliezen."],
  ["train", "Je grip geeft het als eerste op? Hang na je training 30 seconden aan een stang."],
  ["train", "Rug pijn bij deadlifts? Vaak helpt het om de halter dichter bij je benen te houden."],
  ["food", "Eiwit bij elke maaltijd is het makkelijkste voedingstrucje voor spieren: denk aan yoghurt, eieren, kip of bonen."],
  ["food", "Vul de helft van je bord met groenten. Meer vitamines, meer vezels, minder honger."],
  ["food", "Dorst lijkt soms op honger. Drink eerst een groot glas water en kijk dan opnieuw."],
  ["food", "Banaan of boterham een uurtje voor je training? Perfecte brandstof."],
  ["food", "Je hoeft niets te schrappen. Kies 80% voedzaam en geniet van de rest."],
  ["food", "Koffie voor de training kan je prestaties verbeteren. Maar niet te laat op de dag, voor je nachtrust."],
  ["food", "Plan je eten zoals je trainingen. Een gezonde lunch meenemen is het halve werk."],
  ["food", "Snack slim: een handje noten, kwark of fruit houdt je energie stabiel."],
  ["food", "Je hoeft geen dure shakes te kopen. Een glas melk of sojamelk na je training werkt ook prima."],
  ["food", "Eet bewust trager. Je verzadigingsgevoel heeft ongeveer 20 minuten nodig om je hersenen te bereiken."],
  ["food", "Kleurrijk eten = gezond eten. Probeer vandaag drie kleuren op je bord."],
  ["rest", "Spieren groeien niet in de gym, maar in bed. Ga vanavond een halfuur vroeger slapen."],
  ["rest", "Een rustdag is geen luie dag. Het is de dag waarop je sterker wordt."],
  ["rest", "Schermen uit een uur voor het slapen. Een boek of rustige muziek helpt je sneller in te slapen."],
  ["rest", "Spierpijn? Rustig bewegen, zoals wandelen of fietsen, helpt meer dan stilzitten."],
  ["rest", "Een koele, donkere slaapkamer (ongeveer 18 °C) geeft je de beste nachtrust."],
  ["rest", "Stress telt ook mee als belasting. Op drukke weken is een lichtere training slim, niet zwak."],
  ["rest", "Een powernap van 20 minuten kan wonderen doen voor een training later op de dag."],
  ["rest", "Probeer vanavond de ademhalingsoefening \"Slapen\" in Meditatie en ademhaling."],
  ["fun", "Weetje: je hebt meer dan 600 spieren. Vandaag mag je er een paar extra laten werken!"],
  ["fun", "Weetje: je bilspier is de grootste spier van je lichaam. Een goede reden om squats te doen."],
  ["fun", "Weetje: krachttraining maakt ook je botten sterker, niet alleen je spieren."],
  ["fun", "Weetje: na een stevige training verbrand je nog uren extra calorieën. Je lichaam blijft voor jou werken."],
  ["fun", "Weetje: je hart is ook een spier, en die train je met elke cardiosessie."],
  ["fun", "Weetje: sporten maakt endorfines vrij, je eigen natuurlijke gelukshormonen. Gratis en legaal!"],
  ["fun", "Weetje: spiergeheugen bestaat. Ben je een tijd gestopt, dan kom je sneller terug dan de eerste keer."],
  ["fun", "Weetje: de eerste weken word je vooral sterker doordat je zenuwstelsel leert, nog voor je spieren groeien."],
  ["fun", "Weetje: lachen gebruikt je buikspieren. Tel dit als bonusset."],
  ["fun", "Weetje: wie regelmatig sport, slaapt gemiddeld beter en dieper. Dubbele winst!"],
  ["move", "Neem vandaag overal de trap. Gratis beentraining!"],
  ["move", "Zit je veel? Sta elk halfuur even op en rek je uit. Je rug zal het merken."],
  ["move", "Bel je vandaag iemand? Doe het al wandelend."],
  ["move", "Wandelen na het eten helpt je bloedsuiker stabiel te houden. Tien minuten is al genoeg."],
  ["move", "Geen tijd voor de gym? Het schema Thuis heeft trainingen zonder materiaal van 30 minuten."],
  ["move", "Probeer eens iets nieuws: een yogales, een bootcamp of een zwembeurt. Nieuwe prikkels houden het leuk."],
  ["move", "Dansen in je keuken telt ook als cardio. Zet je favoriete nummer op!"],
  ["move", "Ga vandaag naar buiten. Daglicht en frisse lucht geven je energie en een betere nachtrust."],
  ["mind", "Elke herhaling is een stem voor de persoon die je wil worden."],
  ["mind", "Zweet is gewoon je vet dat huilt. Grapje, het is water. Maar je deed het wel goed!"],
  ["mind", "Het moeilijkste deel van de training is de voordeur. Eenmaal binnen, gaat het vanzelf."],
  ["mind", "Je bent al verder dan de persoon die nog op de bank zit te twijfelen. Trots!"],
  ["train", "Fris je schema op met een nieuwe oefening uit de bibliotheek. Tik op Aanpassen."],
  ["train", "Cardio na krachttraining in plaats van ervoor: zo hou je je kracht voor de gewichten."],
  ["train", "Een goede warming-up hoeft niet saai te zijn: 5 minuten roeien of fietsen en je bent klaar."],
  ["rest", "Een deloadweek voelt als niets doen, maar daarna voel je je als een superheld."],
  ["rest", "Voel je je ziek boven je nek (verkoudheid)? Licht bewegen mag. Koorts? Dan is rust de beste training."],
  ["food", "Alcohol remt je spierherstel. Een feestje mag, maar drink er telkens een glas water tussen."],
  ["food", "Na een zware dag is een goede maaltijd geen beloning, het is brandstof voor morgen."],
  ["move", "Doe vandaag 3 minuten mobiliteit bij het tandenpoetsen: kniebuigingen of heupcirkels."],
  ["mind", "Kijk vandaag niet naar de weegschaal maar naar je energie, je slaap en je humeur. Ook dat is vooruitgang."],
  ["mind", "Elke pro was ooit een amateur die niet opgaf. Ga zo door!"]
];
const TIP_POOL = DAILY_TIPS.map((t, i) => [DAILY_TIP_CATS[i] || "train", t]).concat(EXTRA_TIPS);
const TIP_CATS = { train: ["💪", "Training"], food: ["🥗", "Voeding"], rest: ["😴", "Herstel"], mind: ["🧠", "Mindset"], fun: ["🤓", "Weetje"], move: ["🚶", "Beweging"], you: ["⭐", "Voor jou"] };
let tipExtra = 0;
function tipOrder(cycle){
  const idx = TIP_POOL.map((_, i) => i);
  let seed = (cycle * 2654435761 + 97) >>> 0;
  const rnd = () => { seed ^= seed << 13; seed >>>= 0; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0; return seed / 4294967296; };
  for (let i = idx.length - 1; i > 0; i--){ const j = Math.floor(rnd() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  return idx;
}
function personalTips(){
  const out = [], dates = Object.keys(log).sort();
  if (!dates.length) return out;
  const weeks = new Set(dates.map(weekOf)); let w = weekOf(today()); if (!weeks.has(w)) w = addDays(w, -7);
  let streak = 0; while (weeks.has(w)){ streak++; w = addDays(w, -7); }
  if (streak >= 2) out.push(`${streak} weken op rij getraind. Houd de reeks levend!`);
  const gap = daysAgo(dates[dates.length - 1]);
  if (gap >= 4) out.push(`Al ${gap} dagen geen training. Eén korte sessie is genoeg om de draad weer op te pikken.`);
  const month = today().slice(0, 7), inMonth = dates.filter(d => d.startsWith(month)).length;
  if (inMonth >= 4) out.push(`Al ${inMonth} trainingen deze maand. Mooi bezig!`);
  try { const p = plannedSessions(today(), 1)[0]; if (p && p.date === today()) out.push(`Vandaag op je planning: ${p.scheme.days[p.day].name}. Je kan het!`); } catch {}
  let best = {}, lastPr = null;
  dates.forEach(d => Object.entries(log[d].ex).forEach(([k, e]) => e.sets.forEach(st => {
    if (!(st.w > 0)) return;
    if (best[k] != null && st.w > best[k]) lastPr = { name: e.name, w: st.w, d };
    best[k] = Math.max(best[k] || 0, st.w);
  })));
  if (lastPr && daysAgo(lastPr.d) <= 14) out.push(`Je laatste record: ${lastPr.name} ${fw(lastPr.w)}. Kan het vandaag nog een stapje beter?`);
  try {
    const g = (prefs.goals || []).map(x => ({ x, ev: goalEval(x) })).find(o => !o.ev.done && o.ev.pct >= 10);
    if (g) out.push(`Je bent al op ${Math.round(g.ev.pct)}% van je doel voor ${g.x.name || TRAIN_GOALS[trainGoal()][0]}. Volhouden!`);
  } catch {}
  return out;
}
function dailyTip(){
  const n = Math.floor(new Date(today() + "T12:00") / 864e5) + tipExtra, L = TIP_POOL.length;
  // every third day something personal, if there is something to say
  const mine = tipExtra ? [] : personalTips();
  if (mine.length && n % 3 === 0) return ["you", mine[Math.floor(n / 3) % mine.length]];
  return TIP_POOL[tipOrder(Math.floor(n / L))[n % L]];
}
function dailyTipHtml(){
  const [cat, text] = dailyTip(), [icon, label] = TIP_CATS[cat] || TIP_CATS.train;
  return `<section class="panel mod tip-card" data-mod="tip" id="tipCard">
    ${modHead("Tip van de dag")}
    <div class="mod-body">
      <span class="tip-cat"><i aria-hidden="true">${icon}</i> ${esc(label)}</span>
      <p>${esc(text)}</p>
      <button type="button" class="tip-more" id="tipMore"><span aria-hidden="true">↻</span> Nog een tip</button>
    </div>
  </section>`;
}
function wireTip(){
  const b = $("tipMore"); if (!b) return;
  b.onclick = () => { tipExtra++; renderToday(); };
}

