// ---------- The tips of the day ----------
// General tips for everyone: [category, text, need]. need "gym" = only if you lift weights, "adult" = not under 18.
const GENERAL_TIPS = [
  ["train", "Progressie is de motor van spiergroei: elke week een beetje meer gewicht of één rep extra is genoeg.", "gym"],
  ["food", "Eet verspreid over de dag ongeveer 1,6 gram eiwit per kilo lichaamsgewicht voor optimale spieropbouw."],
  ["rest", "Slaap van 7 à 9 uur helpt je herstel meer dan eender welk supplement."],
  ["train", "10 tot 20 sets per spiergroep per week is voor de meeste mensen een goede hoeveelheid.", "gym"],
  ["train", "Laat 1 à 2 reps over aan het einde van een set. Zo train je zwaar genoeg zonder je techniek te verliezen.", "gym"],
  ["train", "Rust 2–3 minuten bij zware basisoefeningen; bij isolatieoefeningen volstaat vaak 60–90 seconden.", "gym"],
  ["train", "Een warming-up van 5 minuten en 1–2 lichte sets van je eerste oefening verminderen de kans op blessures."],
  ["mind", "Stilstand? Kijk eerst naar slaap, eten en stress voor je je schema verandert."],
  ["rest", "Elke 6 à 8 weken een lichtere week (deload) helpt je lichaam inhalen en daarna sterker verder te gaan.", "gym"],
  ["food", "Creatine monohydraat (3–5 g per dag) is het best onderzochte supplement voor kracht.", "adult"],
  ["food", "Drink genoeg: je urine moet licht van kleur zijn. Een fles water bij je training helpt."],
  ["train", "Volle bewegingsuitslag geeft meestal meer spiergroei dan halve herhalingen.", "gym"],
  ["train", "Cardio en krachttraining gaan prima samen. Doe cardio liefst na je krachttraining of op een andere dag.", "gym"],
  ["train", "Spierpijn is geen maat voor een goede training. Vooruitgang in je logboek wel."],
  ["train", "Train elke spiergroep minstens 2 keer per week voor de beste resultaten.", "gym"],
  ["train", "Langzaam laten zakken (2–3 tellen) maakt een oefening zwaarder zonder extra gewicht.", "gym"],
  ["move", "Wandel elke dag 7000 à 10.000 stappen. Dat helpt je herstel en je conditie."],
  ["train", "Twijfel je over techniek? Film jezelf van opzij en vergelijk met een voorbeeldvideo."],
  ["food", "Na je training een maaltijd met eiwit en koolhydraten helpt je herstellen, maar het moment is minder belangrijk dan het totaal per dag."],
  ["train", "Pijn in een gewricht is een signaal: ga lichter, verander de oefening of sla ze over."],
  ["mind", "Consistentie wint: 3 trainingen per week, maandenlang, doet meer dan 6 trainingen één maand."],
  ["train", "Een goede grip helpt bij trekoefeningen: knijp de stang stevig vast.", "gym"],
  ["train", "Ademen: adem in voor je zakt, span je buik aan en adem uit na het zwaarste stuk.", "gym"],
  ["move", "Mobiliteit op rustdagen houdt je heupen en schouders soepel voor zware oefeningen."],
  ["mind", "Je hoeft niet gemotiveerd te zijn om te beginnen. Begin, en de motivatie volgt vanzelf."],
  ["mind", "Een slechte training is nog altijd beter dan de training die je niet deed."],
  ["mind", "Vergelijk jezelf met wie je gisteren was, niet met iemand anders op Instagram."],
  ["mind", "Kleine stappen tellen: 1 kilo of 1 rep meer is een record. Vier het!"],
  ["mind", "Discipline is kiezen tussen wat je nu wil en wat je het meest wil."],
  ["mind", "Geen zin vandaag? Spreek af met jezelf: 10 minuten. Daarna mag je stoppen (spoiler: dat doe je meestal niet)."],
  ["mind", "Leg je sportkleren de avond ervoor klaar. Je toekomstige zelf zal je dankbaar zijn."],
  ["mind", "Niemand in de gym kijkt naar jou. Ze zijn allemaal bezig met hun eigen set.", "gym"],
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
  ["train", "Begin je training met de zwaarste oefening, als je nog fris bent.", "gym"],
  ["train", "Kies één oefening om deze maand echt goed te leren. Techniek is je beste investering."],
  ["train", "Train je benen. Je toekomstige trappen-oplopende zelf zal je eeuwig dankbaar zijn.", "gym"],
  ["train", "Ga niet tot falen bij zware basisoefeningen. Stop een rep vroeger en kom volgende week sterker terug.", "gym"],
  ["train", "Variatie is leuk, maar spieren groeien van herhaling. Houd je oefeningen een paar weken hetzelfde.", "gym"],
  ["train", "Knieën die over je tenen gaan bij een squat zijn normaal. Heel je voet blijft op de grond, dat telt.", "gym"],
  ["train", "Pauzeer je telefoon tussen de sets en kijk naar je rusttimer. Zo blijft je training scherp."],
  ["train", "Trek met je ellebogen, niet met je handen. Je rug doet dan het werk bij roeien en pulldowns.", "gym"],
  ["train", "Leg na een zware week niet meteen gewicht bij. Dezelfde gewichten met betere techniek is ook vooruitgang.", "gym"],
  ["train", "Elke sterke atleet was ooit een beginner die bleef komen."],
  ["train", "Probeer vandaag Opties → Volgorde husselen: een andere volgorde voelt als een nieuwe training.", "gym"],
  ["train", "Superset: wissel twee oefeningen voor verschillende spieren af en win tijd zonder kwaliteit te verliezen.", "gym"],
  ["train", "Je grip geeft het als eerste op? Hang na je training 30 seconden aan een stang.", "gym"],
  ["train", "Rug pijn bij deadlifts? Vaak helpt het om de halter dichter bij je benen te houden.", "gym"],
  ["food", "Eiwit bij elke maaltijd is het makkelijkste voedingstrucje voor spieren: denk aan yoghurt, eieren, kip of bonen."],
  ["food", "Vul de helft van je bord met groenten. Meer vitamines, meer vezels, minder honger."],
  ["food", "Dorst lijkt soms op honger. Drink eerst een groot glas water en kijk dan opnieuw."],
  ["food", "Banaan of boterham een uurtje voor je training? Perfecte brandstof."],
  ["food", "Je hoeft niets te schrappen. Kies 80% voedzaam en geniet van de rest."],
  ["food", "Koffie voor de training kan je prestaties verbeteren. Maar niet te laat op de dag, voor je nachtrust.", "adult"],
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
  ["train", "Fris je schema op met een nieuwe oefening uit de bibliotheek. Tik op Oefeningen aanpassen."],
  ["train", "Cardio na krachttraining in plaats van ervoor: zo hou je je kracht voor de gewichten.", "gym"],
  ["train", "Een goede warming-up hoeft niet saai te zijn: 5 minuten roeien of fietsen en je bent klaar."],
  ["rest", "Een deloadweek voelt als niets doen, maar daarna voel je je als een superheld."],
  ["rest", "Voel je je ziek boven je nek (verkoudheid)? Licht bewegen mag. Koorts? Dan is rust de beste training."],
  ["food", "Alcohol remt je spierherstel. Een feestje mag, maar drink er telkens een glas water tussen.", "adult"],
  ["food", "Na een zware dag is een goede maaltijd geen beloning, het is brandstof voor morgen."],
  ["move", "Doe vandaag 3 minuten mobiliteit bij het tandenpoetsen: kniebuigingen of heupcirkels."],
  ["mind", "Kijk vandaag niet naar de weegschaal maar naar je energie, je slaap en je humeur. Ook dat is vooruitgang."],
  ["mind", "Elke pro was ooit een amateur die niet opgaf. Ga zo door!"],
  ["mind", "Je concurrent van vandaag: jezelf van vorige week. Die is te verslaan."],
  ["mind", "Je hoeft vandaag niet de beste te zijn. Er zijn is al een overwinning."],
  ["mind", "Gewichten zijn eerlijk: 20 kilo blijft 20 kilo, ook op maandag. Alleen jij wordt sterker."],
  ["mind", "Vier wat lukt. Een vinkje in je logboek is ook een medaille."],
  ["mind", "Mindere week? Zelfs een steile grafiek heeft deukjes. Kijk eens naar het hele jaar."],
  ["mind", "Beloof jezelf vandaag alleen de eerste set. De rest komt meestal gezellig mee."],
  ["mind", "Sterk worden is saai herhalen, tot iemand je vraagt om de verhuisdozen te dragen."],
  ["fun", "Weetje: je kuiten helpen je bloed terug naar je hart te pompen. Ze heten niet voor niets je tweede hart."],
  ["fun", "Weetje: je lichaam bestaat voor meer dan de helft uit water. Neem er dus gerust nog een glas bij."],
  ["fun", "Weetje: met muziek erbij voelt dezelfde inspanning vaak lichter. Volume omhoog dus."],
  ["fun", "Weetje: krachttraining is ook goed voor je humeur. De halter is dus eigenlijk een glimlachmachine."],
  ["fun", "Alle boodschappen in één keer naar binnen dragen? Dat heet een farmer's walk. Schrijf maar op."],
  ["move", "Zet je fiets of auto vandaag wat verder weg. Zo krijg je er gratis stappen bij."],
  ["move", "Wacht je op je koffie? Tien squats en hij is klaar."]
];
// Tips that only show when they fit you (tipTags in daily-tip.js): your training goal (goal:), what today's training
// is about (day:), your sport or kind of scheme (k:), how far you are (lvl:), days per week (days:), age, a race, a rest day.
const TIP_EXTRAS = { warm: "Opwarmsets", drop: "Dropsets", ss: "Supersets", rpe: "RPE", rir: "RIR" };
const FOR_TIPS = {
  "x:warm": [
    ["train", "Je opwarmsets tellen niet mee voor je records of je plan. Bouw rustig op en houd je kracht voor je werksets."]
  ],
  "x:drop": [
    ["train", "Bewaar een dropset voor de laatste set van een isolatieoefening. Bij zware basisoefeningen kost hij te veel herstel."]
  ],
  "x:ss": [
    ["train", "Superset spieren die elkaar niet in de weg zitten, zoals borst en rug of biceps en triceps."]
  ],
  "x:rpe": [
    ["train", "RPE 8 betekent dat je nog ongeveer 2 herhalingen over had. Voor de meeste sets is 7 tot 9 ideaal."]
  ],
  "x:rir": [
    ["train", "RIR is het aantal herhalingen dat je nog over had. Vul het eerlijk in, meteen na je set."]
  ],
  "deload": [
    ["rest", "Dit is een lichtere week. Houd je aan het lagere gewicht, ook als het makkelijk voelt: zo kom je sterker terug."],
    ["train", "Gebruik je lichtere week om je techniek te verfijnen: rustige herhalingen en volle bewegingsuitslag."]
  ],
  "k:cardio": [
    ["train", "Doe het grootste deel van je cardio op een tempo waarbij je nog kan praten."],
    ["train", "Bouw je cardio rustig op: hooguit ongeveer 10% meer per week."]
  ],
  "goal:muscle": [
    ["train", "Voor spiergroei telt het aantal zware sets per week. Voeg pas sets toe als je de huidige goed verteert."],
    ["train", "Haal je de bovenkant van je herhalingen in elke set? Dan is het tijd voor iets meer gewicht."],
    ["train", "Spieren groeien in een lichte stretch extra goed. Neem onderaan een oefening rustig de tijd."],
    ["train", "Zowel 6 als 20 herhalingen bouwen spieren op, zolang de laatste herhalingen echt lastig zijn."],
    ["train", "Loopt een spiergroep achter? Zet die oefening vooraan in je training, als je nog fris bent."],
    ["food", "Spieren bouw je met een klein overschot: 200 à 300 kcal extra per dag is genoeg. Meer wordt vooral vet."],
    ["food", "Kom je moeilijk aan? Drink een deel van je calorieën, bv. een smoothie met melk, banaan en havermout."],
    ["mind", "Spieren opbouwen gaat traag. Neem elke maand een foto: wat je in de spiegel mist, zie je daar wel."]
  ],
  "goal:strength": [
    ["train", "Kracht is ook een vaardigheid. Oefen je hoofdlift vaak en netjes, niet alleen zwaar."],
    ["train", "Neem voor je zwaarste sets gerust 3 tot 5 minuten rust. Dat is geen luiheid, dat is kracht sparen."],
    ["train", "Bouw op in stappen naar je zware set, bv. 40, 60, 80 en 90%. Zo is je lichaam wakker, maar niet moe."],
    ["train", "Een echte 1RM testen hoeft maar een paar keer per jaar. FPT schat je maximum uit je gewone sets."],
    ["train", "Zet je buik schrap alsof iemand je een por gaat geven. Een stijve romp tilt meer."],
    ["train", "Kleine schijfjes van 0,5 of 1,25 kg zijn goud waard: kleine stappen houd je maandenlang vol."],
    ["food", "Zware dag voor de boeg? Eet vooraf genoeg koolhydraten: rijst, pasta, brood of aardappelen geven je kracht."],
    ["mind", "Een zware set begint in je hoofd. Adem, kies één aandachtspunt en ga ervoor."]
  ],
  "goal:fat": [
    ["train", "Train zwaar genoeg terwijl je afvalt. Dat is het sein voor je lichaam om je spieren te houden."],
    ["move", "Je dagelijkse stappen verbranden vaak meer dan je workout. Een extra ommetje telt dus dubbel en dik."],
    ["mind", "De weegschaal schommelt elke dag door water en eten. Kijk naar je weekgemiddelde, niet naar één ochtend."],
    ["food", "Eiwit en groenten vullen het best per calorie. Begin je maaltijd daarmee en de rest volgt vanzelf."],
    ["food", "Je hoeft niet te crashen: 0,5 tot 1% van je gewicht per week is snel genoeg en houdt je spieren heel."],
    ["food", "Een mindere dag gegeten? Geen ramp en niet compenseren. Je volgende maaltijd is gewoon weer raak."],
    ["rest", "Kort geslapen? Dan heb je de dag erna meer trek. Vroeg naar bed is ook afvallen."],
    ["mind", "Meet ook je taille. Soms staat de weegschaal stil terwijl je broek losser zit."]
  ],
  "goal:endurance": [
    ["train", "Rustig is echt rustig: kan je geen hele zin zeggen, dan ga je te snel voor een duurtraining."],
    ["train", "Maak eerst je trainingen langer, en pas daarna sneller."],
    ["train", "Eén pittige intervaltraining per week geeft al veel winst. De rest mag gemoedelijk."],
    ["train", "Sla je krachttraining niet over: sterke benen en een stevige romp maken je zuiniger onderweg."],
    ["food", "Ben je langer dan 90 minuten bezig? Neem dan 30 tot 60 g koolhydraten per uur, bv. een banaan of een gel."],
    ["rest", "Is je rusthartslag een paar dagen hoger dan normaal? Doe het dan even rustiger aan."],
    ["mind", "Uithouding bouw je kilometer per kilometer. Elke rustige training is geld op de bank."]
  ],
  "goal:athletic": [
    ["train", "Doe explosief werk zoals sprongen en sprints vooraan in je training, als je nog fris bent."],
    ["train", "Train ook eens op één been. Lunges en step-ups maken je stabieler en sneller van richting."],
    ["train", "Liever 6 felle sprints met genoeg rust dan 15 halve. Snelheid train je fris."],
    ["train", "Kracht, conditie en beweeglijkheid hoeven niet elke dag. Alle drie in dezelfde week is al genoeg."],
    ["food", "Veel verschillende trainingen vragen veel brandstof. Sla je koolhydraten op drukke dagen niet over."],
    ["mind", "Sterk, fit en soepel tegelijk: je traint niet voor één kunstje, maar voor alles wat het leven gooit."]
  ],
  "day:push": [
    ["train", "Duwdag: zet je schouderbladen vast tegen de bank. Je borst werkt harder en je schouders zijn je dankbaar."],
    ["train", "Je triceps doen mee bij elke duwoefening. Zet pushdowns dus achteraan, anders zijn ze moe voor het zware werk."],
    ["train", "Klikken of knellen je schouders bij het duwen? Probeer dumbbells of een neutrale greep."]
  ],
  "day:pull": [
    ["train", "Trekdag: begin elke rep met je schouderbladen. Je armen zijn alleen de haken."],
    ["train", "Geef je grip op voor je rug moe is? Gebruik straps bij je laatste sets en train je grip apart."],
    ["fun", "Een sterke rug zie je niet in de spiegel, maar iedereen achter je wel."]
  ],
  "day:legs": [
    ["train", "Beendag: neem een langere warming-up. Heupen en enkels die los zijn, geven je een diepere squat."],
    ["train", "Vergeet je hamstrings niet: voor elke squat-oefening hoort er een heupoefening zoals een Romanian deadlift bij."],
    ["fun", "Beendag gedaan? Neem morgen de leuning van de trap erbij. Dat is een compliment aan jezelf."]
  ],
  "day:core": [
    ["train", "Core train je met spanning, niet met snelheid. Trager is hier zwaarder."],
    ["train", "Voel je buikoefeningen vooral in je onderrug? Maak ze makkelijker en duw je rug weer in de mat."]
  ],
  "k:run": [
    ["train", "Kleine, snelle passen zijn vriendelijker voor je knieën dan grote stappen."],
    ["train", "Loop je rustige kilometers echt rustig. Dan heb je benen over voor je snelle dag."],
    ["train", "Loopschoenen gaan meestal zo'n 500 tot 800 km mee. Voelen ze plat aan, dan is het tijd voor nieuwe."],
    ["train", "Trek je tijdens het lopen je schouders op? Schud je armen los en ontspan je kaken. Dat scheelt energie."],
    ["mind", "Een trage loper haalt nog altijd iedereen in die thuis op de zetel zit."]
  ],
  "k:bike": [
    ["train", "Trap lichter en sneller: rond 80 à 90 omwentelingen per minuut spaart je knieën."],
    ["train", "Pijn aan de voorkant van je knie bij het fietsen? Vaak staat je zadel te laag."],
    ["food", "Drink onderweg een paar slokken per kwartier. Op de fiets voel je niet hoeveel je zweet."]
  ],
  "k:swim": [
    ["train", "Adem onder water rustig uit. Wie zijn adem inhoudt, is na twee baantjes al moe."],
    ["train", "Tel je slagen per baantje. Minder slagen bij hetzelfde tempo betekent betere techniek."],
    ["move", "Zwemmen spaart je gewrichten: ideaal de dag na een zware beentraining."]
  ],
  "k:row": [
    ["train", "Roeien is vooral duwen met je benen. Eerst benen, dan romp, dan armen; terug andersom."],
    ["train", "Verlaag je slagtempo en trek krachtiger. 20 à 24 slagen per minuut is genoeg voor een rustige sessie."]
  ],
  "k:walk": [
    ["move", "Wandel eens met een heuvel of brug erin. Bergop werken je billen en hart flink harder."],
    ["move", "Zwaai je armen mee als je wandelt. Je stapt er vanzelf sneller door."]
  ],
  "k:flex": [
    ["train", "Rekken mag trekken, niet pijn doen. Een 6 op 10 is ver genoeg."],
    ["train", "Elke dag vijf minuten maakt je soepeler dan één keer per week een uur."],
    ["mind", "Kom je niet tot aan je tenen? Buig je knieën. Je ademhaling telt meer dan de foto."]
  ],
  "k:class": [
    ["train", "Vraag in je les gerust een lichtere variant. De beste deelnemers doen het netjes, niet het snelst."],
    ["mind", "Een vast lesuur is een afspraak met jezelf. En met iemand die je mist als je er niet bent."]
  ],
  "k:hyrox": [
    ["train", "Start een Hyrox rustiger dan je wil. Je eerste kilometer moet bijna te makkelijk voelen."],
    ["train", "Oefen lopen met vermoeide benen: 1 km lopen meteen na lunges of de slee is precies wat je nodig hebt."]
  ],
  "k:kine": [
    ["rest", "Herstel gaat met ups en downs. Eén mindere dag betekent niet dat je terug bij af bent."],
    ["rest", "Let op hoe het de ochtend erna voelt. Is de pijn dan niet erger, dan was je training goed gedoseerd."],
    ["train", "Train gerust de rest van je lichaam. Wat niet geblesseerd is, mag sterk blijven."],
    ["mind", "Geduld is nu je sterkste spier. Elke rustige oefening brengt je dichter bij je oude niveau."]
  ],
  "k:sport": [
    ["train", "Plan je zware krachttraining niet vlak voor je wedstrijd. Twee dagen ertussen houdt je benen fris."],
    ["train", "Oefen ook het landen en afremmen, niet alleen het springen en sprinten. Daar voorkom je blessures mee."],
    ["mind", "Krachttraining maakt van jou de speler die in de laatste minuten nog een versnelling heeft."]
  ],
  "k:home": [
    ["train", "Thuis zonder gewichten? Zak in 3 tellen, wacht 1 tel en kom omhoog. Plots is een push-up weer zwaar."],
    ["train", "Een rugzak met boeken is een prima gewicht voor squats en rows. Lezen maakt je dus toch sterker."]
  ],
  "k:mind": [
    ["mind", "Adem langer uit dan in, bv. 4 tellen in en 6 uit. Na een paar minuten zakt de spanning."],
    ["mind", "Vijf rustige minuten tellen echt. Koppel ze aan iets vasts, zoals je eerste koffie."]
  ],
  "lvl:new": [
    ["train", "Begin lichter dan je denkt te kunnen. De eerste weken leer je de beweging, het gewicht komt vanzelf."],
    ["train", "Je hoeft niet alles te kennen. Open bij een oefening Voorbeeld en uitleg en doe gewoon mee."],
    ["rest", "Spierpijn na je eerste trainingen is normaal en wordt elke week minder. Beloofd."],
    ["mind", "De moeilijkste training is de eerste. Die heb je al achter de rug of je staat er vlak voor. Top!"]
  ],
  "lvl:adv": [
    ["train", "Hoe verder je bent, hoe kleiner de stapjes. Eén rep erbij in een maand is nu echte vooruitgang."],
    ["train", "Wissel zwaardere en lichtere weken af. Ervaren lijven groeien van golven, niet van altijd vol gas."],
    ["train", "Film je zware sets nog eens. Ook na jaren trainen sluipen er kleine foutjes in."],
    ["mind", "Iemand in je gym kijkt naar jou en denkt: zo wil ik het ook. Geef vandaag eens een compliment."]
  ],
  "days:low": [
    ["train", "Train je 1 of 2 keer per week? Kies dan grote oefeningen die veel spieren tegelijk pakken."],
    ["mind", "Twee trainingen per week die je volhoudt, winnen het van vijf die je na een maand opgeeft."]
  ],
  "days:high": [
    ["rest", "Je traint vaak, dus herstel is ook training. Zet minstens één dag per week echt niets op het programma."],
    ["food", "Wie veel traint, eet snel te weinig. Voel je je slap, kijk dan eerst naar je bord."]
  ],
  "age:50": [
    ["train", "Krachttraining is op elke leeftijd de moeite: ook na je 50e worden spieren en botten er sterker van."],
    ["train", "Oefen je evenwicht: sta tijdens het tandenpoetsen op één been. Wissel halverwege."],
    ["food", "Na je 50e heeft je lichaam per maaltijd wat meer eiwit nodig: mik op 30 à 40 g."]
  ],
  "race": [
    ["train", "Probeer niets nieuws op je wedstrijddag: schoenen, ontbijt en gels test je in je lange duurlopen."],
    ["train", "Start je wedstrijd rustiger dan je benen willen. Inhalen in de laatste kilometers voelt heerlijk."]
  ],
  "rest": [
    ["rest", "Rustdag vandaag. Doe er niets mee, of een wandelingetje. Allebei goed."],
    ["food", "Eet op je rustdag gewoon goed door, zeker eiwit. Je spieren zijn nog aan het bouwen."],
    ["mind", "Schuldgevoel op je rustdag? Nergens voor nodig. Rust staat gewoon in je plan."]
  ]
};
