// ---------- Tips per exercise ----------
const TIPS = {
  "Bench Press":["Schouderbladen samen en naar beneden, voeten plat op de grond.","Halter zakt naar je onderborst, ellebogen ongeveer 45° van je lichaam.","Niet stuiteren op je borst; gecontroleerd zakken."],
  "Close-Grip Bench Press":["Handen op schouderbreedte, niet smaller: dat spaart je polsen.","Ellebogen dicht bij je lichaam houden."],
  "Incline Dumbbell Press":["Bank op 30° is genoeg; hoger wordt het vooral schouders.","Dumbbells boven je borst samenbrengen zonder te tikken."],
  "Overhead Press":["Billen en buik aanspannen zodat je niet achterover helt.","Hoofd even naar achter laten gaan en daarna weer onder de halter."],
  "Seated Dumbbell Shoulder Press":["Rugleuning bijna rechtop; rug tegen het kussen.","Niet helemaal op slot duwen bovenaan."],
  "Chest Dip":["Romp licht voorover voor meer borst.","Zak tot je schouders net onder je ellebogen; niet dieper als je schouder klaagt."],
  "Dips":["Rechtop blijven voor meer triceps.","Zak niet verder dan comfortabel voor je schouders."],
  "Low-to-High Cable Fly":["Licht gebogen ellebogen die niet bewegen.","Stop op ooghoogte en knijp je borst samen."],
  "High-to-Low Cable Fly":["Stap één voet voor voor stabiliteit.","Handen eindigen voor je heupen."],
  "Dumbbell Lateral Raise":["Licht gewicht, geen zwaaien.","Leid met je ellebogen, niet met je handen; stop op schouderhoogte."],
  "Lateral Raise":["Licht gewicht, geen zwaaien.","Stop op schouderhoogte."],
  "Cable Lateral Raise":["Kabel achter je lichaam langs voor een betere lijn.","Langzaam laten zakken."],
  "Skull Crusher":["Bovenarmen blijven stil en licht naar achter gekanteld.","Halter naar je voorhoofd of net erachter, niet op je neus."],
  "One-Arm Dumbbell Overhead Extension":["Elleboog wijst naar het plafond en blijft daar.","Zak zo diep dat je triceps goed rekt."],
  "Rope Triceps Pushdown":["Ellebogen tegen je zij geplakt.","Onderaan het touw uit elkaar trekken en kort vasthouden."],
  "Triceps Pushdown":["Ellebogen tegen je zij.","Niet met je schouders meeduwen."],
  "Cable Overhead Triceps Extension":["Romp licht voorover, buik aangespannen.","Volledig strekken en langzaam terug."],
  "Overhead Triceps Extension":["Ellebogen naar voren gericht houden.","Langzaam zakken voor een goede rek."],
  "Back Squat":["Voeten op schouderbreedte, tenen licht naar buiten.","Knieën in de lijn van je tenen, rug neutraal.","Diep genoeg: heup op kniehoogte of lager als dat netjes lukt."],
  "Front Squat":["Ellebogen hoog zodat de halter op je schouders blijft.","Romp blijft rechtop."],
  "Deadlift":["Halter dicht tegen je schenen en dijen.","Rug recht en borst omhoog voor je trekt.","Duw de grond weg met je benen in plaats van te rukken."],
  "Romanian Deadlift":["Knieën licht gebogen en stil.","Heupen naar achter tot je hamstrings rekken; rug blijft recht."],
  "Leg Press":["Onderrug blijft tegen het kussen.","Knieën niet helemaal op slot bovenaan."],
  "Leg Curl":["Heupen tegen het kussen houden.","Langzaam terug laten komen."],
  "Walking Lunge":["Romp rechtop, grote stap.","Knie van het voorste been boven je enkel."],
  "Standing Calf Raise":["Volledig omhoog en onderaan goed laten rekken.","Kort pauzeren bovenaan."],
  "Lat Pulldown":["Trek naar je bovenborst, niet achter je nek.","Schouders eerst naar beneden, dan pas armen buigen."],
  "Close-Grip Lat Pulldown":["Licht achterover leunen, borst omhoog.","Ellebogen naar je heupen trekken."],
  "Pull-up (added weight)":["Vanuit volledige hang beginnen.","Borst naar de stang, niet alleen kin erover duwen."],
  "Seated Cable Row":["Rug recht, niet heen en weer schommelen.","Schouderbladen samenknijpen aan het einde."],
  "Single-Arm Cable Row":["Licht meedraaien met je romp mag.","Trek naar je heup."],
  "Barbell Row":["Romp ongeveer 45° voorover, rug recht.","Trek naar je navel, niet naar je borst."],
  "Straight-Arm Pulldown":["Armen bijna gestrekt en stil in de ellebogen.","Voel het in je lats, niet in je triceps."],
  "Machine Reverse Fly":["Licht gewicht, schouders laag houden.","Duimen naar beneden of neutraal."],
  "Face Pull":["Touw op ooghoogte, ellebogen hoog.","Handen eindigen naast je oren."],
  "Upright Row":["Brede greep is vriendelijker voor je schouders.","Niet hoger trekken dan borsthoogte."],
  "Cable Upright Row":["Ellebogen leiden de beweging.","Stop op borsthoogte."],
  "Dumbbell Pullover":["Heupen iets lager dan de bank.","Ellebogen licht gebogen houden."],
  "Barbell Curl":["Ellebogen stil langs je lichaam.","Niet zwaaien met je rug."],
  "Preacher Curl":["Niet helemaal strekken onderaan als je elleboog gevoelig is.","Langzaam zakken."],
  "Incline Dumbbell Curl":["Schouders tegen de bank houden.","Armen hangen recht naar beneden voor de start."],
  "Cable Curl":["Ellebogen niet naar voren laten komen.","Kort knijpen bovenaan."],
  "Hammer Curl":["Duimen naar boven houden.","Afwisselend of samen, maar zonder zwaaien."],
  "Rope Hammer Curl":["Duimen naar boven.","Ellebogen stil."],
  "Push-up":["Lichaam als een plank, billen niet omhoog of omlaag.","Ellebogen ongeveer 45° van je lichaam."],
  "Ab Wheel Rollout":["Begin met een korte afstand en bouw op.","Onderrug mag niet doorzakken; buik blijft aangespannen."],
  "Plank":["Billen aanspannen, rug recht.","Ademen blijven."],
  "Side Plank (left)":["Heup niet laten zakken.","Lichaam in één lijn."],
  "Side Plank (right)":["Heup niet laten zakken.","Lichaam in één lijn."],
  "Dead Bug":["Onderrug blijft tegen de grond gedrukt.","Langzaam bewegen en uitademen tijdens het strekken."],
  "Reverse Crunch":["Beweging komt uit je bekken, niet uit zwaaien met je benen.","Langzaam terug laten zakken."],
  "Bicycle Crunch":["Niet aan je hoofd trekken; handen liggen er alleen tegen.","Draai vanuit je romp, niet alleen met je elleboog."],
  "V-up":["Te zwaar? Buig je knieën (tuck-up).","Gecontroleerd zakken, niet laten vallen."],
  "Plank Shoulder Tap":["Voeten iets breder voor meer stabiliteit.","Heupen blijven stil, niet wiebelen."],
  "Lying Leg Raise":["Onderrug tegen de grond houden; buig je knieën als dat niet lukt.","Langzaam laten zakken."],
  "Flutter Kicks":["Hoe lager je benen, hoe zwaarder.","Onderrug blijft tegen de grond."],
  "Hollow Hold":["Onderrug tegen de grond; armen en benen hoger als het te zwaar is.","Rustig ademen."],
  "Russian Twist":["Rug recht, niet krom.","Voeten aan de grond maakt het makkelijker."],
  "Mountain Climber":["Heupen laag houden, schouders boven je handen.","Begin rustig en versnel."],
  "Bird Dog":["Rug blijft plat als een tafel.","Kort vasthouden met arm en been gestrekt."],
  "Superman":["Kijk naar de grond, nek in verlengde van je rug.","Billen aanspannen."]
};
const TYPE_TIPS = {
  push: ["Gecontroleerd zakken (2 tellen), krachtig omhoog.", "Stop de set als de techniek slechter wordt."],
  pull: ["Trek eerst je schouders naar achter en beneden, dan pas je armen.", "Niet zwaaien of rukken."],
  legs: ["Knieën in de lijn van je tenen.", "Rug neutraal en buik aangespannen."],
  core: ["Rustig blijven ademen.", "Kwaliteit boven aantal: liever korter maar netjes."],
  mind: ["Zit of lig comfortabel, schouders los.", "Dwaalt je aandacht af? Merk het op en keer rustig terug: dat is de oefening.", "Word je duizelig, adem dan gewoon normaal verder."],
  kine: ["Rustig en gecontroleerd; lichte pijn tot 3 op 10 mag, scherpe pijn niet.", "Liever elke dag een beetje dan één keer veel.", "Wordt het na een paar weken niet beter, ga dan langs bij je kinesitherapeut."],
  cardio: ["Begin 3–5 minuten rustig om op te warmen.", "Praattempo voor duurtraining; intervallen mogen echt zwaar."]
};
Object.assign(TIPS, {
  "Kettlebell Swing": ["Het is een heupbeweging, geen squat: billen naar achter, scheenbenen bijna verticaal.", "Bovenaan billen aanspannen en rechtop staan; niet achterover leunen."],
  "Thruster": ["Ellebogen hoog in de squat, zodat de halter op je schouders blijft.", "Gebruik de kracht uit je benen om de halter omhoog te duwen."],
  "Wall Ball": ["Zak minstens tot je heupen onder je knieën zijn.", "Vang de bal hoog en zak meteen in de volgende squat."],
  "Power Clean": ["Halter dicht bij je lichaam, eerst strekken in je heupen, dan pas trekken met je armen.", "Ellebogen snel naar voor om de halter op je schouders op te vangen."],
  "Box Jump": ["Land zacht met je knieën in de lijn van je tenen.", "Stap af in plaats van terug te springen; dat spaart je achillespezen."],
  "Sled Push": ["Armen gestrekt is sneller, gebogen geeft meer controle.", "Kijk naar de grond en blijf duwen; niet stilvallen."],
  "Sled Pull": ["Zet je voeten breed en blijf laag zitten.", "Leg het touw achter je neer zodat je er niet over struikelt."],
  "Burpee Broad Jump": ["Spring niet te ver: een vast ritme is sneller over 80 meter.", "Land op twee voeten en ga meteen naar de grond voor de volgende."],
  "Sandbag Lunge": ["Romp rechtop en de zak stevig achter je nek.", "Korte stappen en een vast ritme; knie tikt net de grond."],
  "The Hundred": ["Onderrug blijft tegen de mat; is dat te zwaar, buig dan je knieën.", "Adem 5 tellen in en 5 tellen uit."],
  "Roll-up": ["Rol langzaam, wervel per wervel, zonder te rukken.", "Lukt het niet? Buig je knieën of gebruik een elastiek."],
  "Pilates Teaser": ["Begin met gebogen knieën en strek pas als je balans goed is.", "Borst open en schouders laag."],
  "Donkey Kick": ["Heup niet laten draaien; je bekken blijft recht.", "Duw je hiel naar het plafond en span je bil aan bovenaan."],
  "Fire Hydrant": ["Armen gestrekt en rug plat terwijl je knie zijwaarts gaat.", "Niet hoger dan je heup; controle boven hoogte."],
  "Basic Step": ["Zet je hele voet op de step, niet alleen je tenen.", "Stap dicht bij de step af om je knieën te sparen."],
  "Bear Crawl": ["Knieën net boven de grond en rug plat als een tafel.", "Kleine passen, tegengestelde hand en voet samen."]
});
for (let i = 1; i <= 8; i++) TIPS[HYROX_RUN(i)] = ["Na een station even je ademhaling laten zakken en dan pas je tempo opbouwen.", "Probeer alle acht kilometers ongeveer even snel te lopen."];
function fillTips(){
  document.querySelectorAll("#exercises .ex").forEach(li => {
    const ul = li.querySelector(".tips"); if (!ul) return;
    const name = li.querySelector(".ex-name").textContent, k = knownExercise(name) || {};
    const type = li.classList.contains("cardio") ? "cardio" : (k.type || "push");
    const tips = TIPS[name] || TYPE_TIPS[type] || [];
    ul.innerHTML = tips.length ? `<li class="tips-h">Let op</li>` + tips.map(t => `<li>${esc(t)}</li>`).join("") : "";
    const how = li.querySelector(".demo-how"), box = li.querySelector(".demo-stage");
    if (how && box){
      if (demoOpen.has(li.dataset.k)) how.open = true;
      how.addEventListener("toggle", () => { how.open ? demoOpen.add(li.dataset.k) : demoOpen.delete(li.dataset.k); });
      mountDemo(box, name, type);
    }
  });
}
const demoOpen = new Set();

