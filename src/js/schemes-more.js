// ---------- Mobility scheme ----------
// ---------- Stretches and yoga poses ----------
// [name, Dutch name, how-to, stretched mainly, stretched/worked as well]
const STRETCHES = [
  // Mobility: after push
  ["Doorway Pec Stretch", "Borststretch in een deuropening", "Onderarm tegen de deurpost, elleboog op schouderhoogte, rustig naar voor stappen tot je borst rekt. Per kant. Na bankdrukken, dips en flyes.", ["Borst"], ["Voorkant schouders","Biceps"]],
  ["Cross-Body Shoulder Stretch", "Schouder over de borst", "Eén arm gestrekt voor je borst, met je andere arm naar je toe trekken. Per kant. Na schouderdrukken en zijwaarts heffen.", ["Achterkant schouders"], ["Zijkant schouders","Bovenrug"]],
  ["Overhead Triceps Stretch", "Triceps stretch boven het hoofd", "Hand achter je hoofd tussen je schouderbladen, met je andere hand de elleboog zacht naar beneden duwen. Per kant. Na skullcrushers en pushdowns.", ["Triceps"], ["Lats"]],
  ["Thread the Needle", "Thread the needle (draaiing bovenrug)", "Op handen en knieën één arm onder je lichaam door schuiven en je schouder op de grond laten zakken. Per kant.", ["Bovenrug","Achterkant schouders"], ["Lats"]],
  ["Wrist Flexor Stretch", "Pols- en onderarmstretch", "Arm gestrekt voor je, handpalm naar voor, vingers met je andere hand zacht naar je toe trekken. Ook omgekeerd. Na zware duw- en trekoefeningen.", ["Onderarmen"], []],
  // Mobility: after pull
  ["Dead Hang", "Hangen aan een stang", "Ontspannen hangen aan een optrekstang. Rekt je lats en schouders en traint je grip. Na pulldowns, roeien en optrekken.", ["Lats","Onderarmen"], ["Borst","Schouders"]],
  ["Kneeling Lat Stretch", "Lat stretch op een bank", "Geknield voor een bank, ellebogen op de bank, billen naar achter en borst naar de grond laten zakken.", ["Lats"], ["Triceps","Borst"]],
  ["Biceps Wall Stretch", "Biceps stretch tegen de muur", "Gestrekte arm met handpalm tegen een muur op schouderhoogte, lichaam langzaam wegdraaien. Per kant. Na curls.", ["Biceps"], ["Borst","Voorkant schouders"]],
  ["Thoracic Rotation", "Rotatie bovenrug", "Op handen en knieën, één hand achter je hoofd en je elleboog naar het plafond draaien. Per kant.", ["Bovenrug"], ["Schuine buikspieren"]],
  ["Cat-Cow", "Kat-koe", "Op handen en knieën je rug langzaam bol en hol maken, op het ritme van je ademhaling.", ["Onderrug"], ["Bovenrug","Buikspieren"]],
  // Mobility: after legs
  ["Standing Quad Stretch", "Quadriceps stretch staand", "Op één been staan, je enkel vastnemen en je hiel naar je bil trekken, knieën naast elkaar. Per kant. Na squats, leg press en lunges.", ["Quadriceps"], ["Heupbuigers"]],
  ["Couch Stretch", "Couch stretch (voorkant heup)", "Knie tegen een muur of bank, voet omhoog, andere voet voor je. Heupen zacht naar voor duwen en billen aanspannen. Per kant.", ["Heupbuigers","Quadriceps"], ["Billen"]],
  ["Hamstring Stretch", "Hamstring stretch", "Eén been gestrekt op een verhoging, rug recht, vanuit je heupen naar voor buigen. Per kant. Na deadlifts en leg curls.", ["Hamstrings"], ["Kuiten"]],
  ["Figure-4 Stretch", "Figuur-4 stretch (bil)", "Op je rug, enkel op de andere knie, dat been naar je borst trekken. Per kant. Na hip thrusts en squats.", ["Billen"], ["Heupbuigers"]],
  ["Butterfly Stretch", "Vlinderstretch (binnenkant dij)", "Zittend met je voetzolen tegen elkaar, knieën zacht naar de grond laten zakken.", ["Adductoren"], ["Billen"]],
  ["Calf Wall Stretch", "Kuitstretch tegen de muur", "Handen tegen de muur, achterste been gestrekt met hiel op de grond, naar voor leunen. Per kant. Na kuitheffen en lopen.", ["Kuiten"], []],
  ["Deep Squat Hold", "Diepe hurkzit vasthouden", "Zo diep mogelijk hurken met hielen op de grond, ellebogen duwen knieën open. Eventueel vasthouden aan een paal.", ["Adductoren","Kuiten"], ["Billen","Onderrug"]],
  ["Pigeon Stretch", "Duifhouding (pigeon)", "Voorste been gebogen voor je, achterste been gestrekt. Romp voorover laten zakken tot je de bil voelt rekken. Per kant.", ["Billen"], ["Heupbuigers"]],
  // Dynamic warm-up
  ["World's Greatest Stretch", "World's greatest stretch", "Grote uitvalspas, hand naast je voorste voet, elleboog naar de enkel en dan je arm naar het plafond draaien. Per kant. Ideaal als opwarming.", ["Heupbuigers","Bovenrug"], ["Hamstrings","Billen","Adductoren"]],
  ["90/90 Hip Switch", "90/90 heupwissel", "Zittend met beide knieën in een hoek van 90°. Langzaam beide knieën naar de andere kant laten zakken.", ["Billen","Heupbuigers"], ["Adductoren"]],
  ["Leg Swings", "Beenzwaaien", "Steun tegen een muur en zwaai één been ontspannen voor- en achteruit, daarna zijwaarts. Per been.", ["Hamstrings","Heupbuigers"], ["Adductoren","Billen"]],
  ["Arm Circles", "Armcirkels", "Armen zijwaarts gestrekt, kleine en dan grote cirkels voor- en achteruit.", ["Schouders"], ["Bovenrug"]],
  ["Wall Slide", "Wall slides", "Rug en armen tegen de muur, armen langzaam omhoog en omlaag schuiven zonder los te komen. Goed voor de schouders voor het drukken.", ["Achterkant schouders","Bovenrug"], ["Trapezius"]],
  // Yoga
  ["Sun Salutation A", "Zonnegroet A (Surya Namaskar A)", "Vloeiende reeks: armen omhoog, voorover buigen, plank, opdrukken naar cobra, neerwaartse hond, terug naar staan. Eén ronde = één rep.", ["Hamstrings","Lats"], ["Borst","Schouders","Kuiten","Buikspieren"]],
  ["Downward Dog", "Neerwaartse hond (Adho Mukha Svanasana)", "Handen en voeten op de grond, billen hoog in een omgekeerde V, hielen naar de grond. Rekt de hele achterkant.", ["Hamstrings","Kuiten","Lats"], ["Schouders","Onderrug"]],
  ["Cobra Pose", "Cobra (Bhujangasana)", "Op je buik, handen onder je schouders, borst omhoog duwen met ontspannen schouders.", ["Buikspieren","Borst"], ["Onderrug","Heupbuigers"]],
  ["Low Lunge", "Lage uitvalspas (Anjaneyasana)", "Achterste knie op de grond, heupen naar voor laten zakken, armen omhoog. Per kant.", ["Heupbuigers","Quadriceps"], ["Buikspieren"]],
  ["Warrior I", "Krijger I (Virabhadrasana I)", "Grote stap, voorste knie gebogen, heupen naar voor, armen recht omhoog. Per kant.", ["Quadriceps","Heupbuigers"], ["Billen","Schouders","Kuiten"]],
  ["Warrior II", "Krijger II (Virabhadrasana II)", "Brede stand, voorste knie boven je enkel, armen zijwaarts en blik over je voorste hand. Per kant.", ["Quadriceps","Adductoren"], ["Billen","Schouders"]],
  ["Warrior III", "Krijger III (Virabhadrasana III)", "Op één been, romp en achterste been horizontaal in één lijn, armen naar voor. Per kant.", ["Hamstrings","Billen"], ["Onderrug","Buikspieren"]],
  ["Triangle Pose", "Driehoek (Trikonasana)", "Brede stand met gestrekte benen, zijwaarts naar je voorste been buigen, andere arm naar het plafond. Per kant.", ["Hamstrings","Schuine buikspieren"], ["Adductoren","Borst"]],
  ["Chair Pose", "Stoelhouding (Utkatasana)", "Voeten samen, door je knieën zakken alsof je gaat zitten, armen omhoog.", ["Quadriceps","Billen"], ["Kuiten","Schouders","Onderrug"]],
  ["Tree Pose", "Boom (Vrksasana)", "Op één been, andere voet tegen de binnenkant van je kuit of dij, handen voor je borst. Per kant.", ["Kuiten","Billen (zijkant heup)"], ["Buikspieren"]],
  ["Boat Pose", "Boot (Navasana)", "Zittend op je zitbotten, benen omhoog en armen naar voor, rug recht.", ["Buikspieren"], ["Heupbuigers"]],
  ["Crow Pose", "Kraai (Bakasana)", "Handen op de grond, knieën op je bovenarmen en je gewicht naar voor brengen tot je voeten loskomen. Gevorderd.", ["Buikspieren","Voorkant schouders"], ["Triceps","Onderarmen"]],
  ["Dolphin Pose", "Dolfijn", "Zoals neerwaartse hond, maar op je onderarmen. Rekt en versterkt je schouders.", ["Voorkant schouders","Lats"], ["Hamstrings","Buikspieren"]],
  ["Garland Pose", "Slinger (Malasana)", "Diepe hurkzit met voeten iets uit elkaar, handen samen voor je borst en ellebogen tegen je knieën.", ["Adductoren","Kuiten"], ["Billen","Onderrug"]],
  ["Bridge Pose", "Brug (Setu Bandhasana)", "Op je rug, voeten plat, heupen omhoog en handen onder je samenvouwen.", ["Billen","Heupbuigers"], ["Hamstrings","Onderrug","Borst"]],
  ["Puppy Pose", "Puppyhouding", "Op handen en knieën, handen ver naar voor laten wandelen en je borst naar de grond laten zakken, billen boven je knieën.", ["Lats","Borst"], ["Schouders"]],
  ["Seated Forward Fold", "Zittende vooroverbuiging (Paschimottanasana)", "Zittend met gestrekte benen vanuit je heupen naar voor buigen, rug zo lang mogelijk.", ["Hamstrings"], ["Onderrug","Kuiten"]],
  ["Supine Twist", "Liggende draaiing", "Op je rug, knieën naar één kant laten vallen en je hoofd de andere kant op draaien. Per kant.", ["Onderrug","Schuine buikspieren"], ["Billen","Borst"]],
  ["Happy Baby", "Happy baby (Ananda Balasana)", "Op je rug, knieën naar je oksels en de buitenkant van je voeten vastnemen.", ["Adductoren","Billen"], ["Onderrug"]],
  ["Legs Up the Wall", "Benen tegen de muur", "Op je rug met je billen tegen de muur en je benen omhoog tegen de muur. Ontspannend na een zware dag.", ["Hamstrings"], ["Onderrug"]],
  ["Child's Pose", "Kindhouding (Balasana)", "Op je knieën, billen naar je hielen en armen ver voor je uit. Rustig ademen.", ["Lats","Onderrug"], ["Billen"]],
  ["Savasana", "Eindontspanning (Savasana)", "Op je rug, armen en benen ontspannen, ogen dicht en rustig ademen.", ["Ontspanning"], []]
];
STRETCHES.forEach(([n, nl, desc, a, b]) => { NL[n] = [nl, desc]; MUSCLES[n] = [a, b]; });
const STRETCH_NAMES = new Set(STRETCHES.map(x => x[0]));
const isStretch = n => STRETCH_NAMES.has(n);
const st = (n, sets, reps, rest, mode, type = "mobility") => [n, sets, reps, rest, type, mode];
SCHEMES.push({ id: "mobility", name: "Mobiliteit", note: "Rekken en bewegen in functie van je krachttraining: na je training de dag die past (push, pull of benen), of de dynamische warming-up ervoor. Het mag rekken, niet pijn doen.",
  days: [
    { name: "Na push", focus: "Borst, schouders, triceps, polsen: na bankdrukken, schouderdrukken en dips", ex: [st("Doorway Pec Stretch","2","30–45","15 s","time"), st("Cross-Body Shoulder Stretch","2","30","15 s","time"), st("Overhead Triceps Stretch","2","30","15 s","time"), st("Thread the Needle","2","30–45","15 s","time"), st("Wrist Flexor Stretch","2","20–30","10 s","time"), st("Child's Pose","1","45–60","0 s","time")] },
    { name: "Na pull", focus: "Lats, bovenrug, biceps, onderarmen: na pulldowns, roeien en curls", ex: [st("Dead Hang","2","20–40","30 s","time"), st("Kneeling Lat Stretch","2","30–45","15 s","time"), st("Biceps Wall Stretch","2","30","15 s","time"), st("Thoracic Rotation","2","8–10","15 s","bw"), st("Cat-Cow","1","8–12","0 s","bw"), st("Wrist Flexor Stretch","2","20–30","10 s","time")] },
    { name: "Na benen", focus: "Quadriceps, hamstrings, billen, heupen, kuiten: na squats, deadlifts en lunges", ex: [st("Standing Quad Stretch","2","30–45","10 s","time"), st("Couch Stretch","2","45–60","15 s","time"), st("Hamstring Stretch","2","30–45","10 s","time"), st("Figure-4 Stretch","2","30–45","10 s","time"), st("Butterfly Stretch","2","30–45","10 s","time"), st("Calf Wall Stretch","2","30–45","10 s","time"), st("Deep Squat Hold","1","30–60","0 s","time")] },
    { name: "Warming-up", focus: "Dynamisch, 5–8 minuten vóór je krachttraining", ex: [st("World's Greatest Stretch","2","5–6","0 s","bw"), st("Cat-Cow","1","10","0 s","bw"), st("90/90 Hip Switch","1","8–12","0 s","bw"), st("Leg Swings","2","10–12","0 s","bw"), st("Arm Circles","1","10–20","0 s","bw"), st("Wall Slide","1","10–12","0 s","bw")] }
  ]});
SCHEMES.push({ id: "yoga", name: "Yoga", note: "Yoga in alle stijlen: dynamisch (Vinyasa, Ashtanga, Power), statisch (Hatha, Iyengar), herstellend (Yin, Restorative, Yoga Nidra) en bijzonder (Hot, Kundalini). Houd elke houding rustig vast; per kant waar dat staat. Geen haast, adem door je neus.",
  days: [
    { name: "Vinyasa (basis flow)", was: ["Basis flow"], focus: "Vloeiend op je adem van houding naar houding: zonnegroet en staande houdingen, ±20 min", ex: [st("Sun Salutation A","1","3–6","0 s","bw","yoga"), st("Downward Dog","2","30–60","10 s","time","yoga"), st("Low Lunge","2","30–45","10 s","time","yoga"), st("Warrior I","2","30–45","10 s","time","yoga"), st("Warrior II","2","30–45","10 s","time","yoga"), st("Triangle Pose","2","30–45","10 s","time","yoga"), st("Cobra Pose","2","20–30","10 s","time","yoga"), st("Child's Pose","1","60","0 s","time","yoga")] },
    { name: "Yin (herstel)", was: ["Herstel"], focus: "Passief, vooral zittend of liggend: elke houding 3–5 min vasthouden voor bindweefsel en gewrichten, ±40 min", ex: [st("Butterfly Stretch","1","180–300","10 s","time","yoga"), st("Puppy Pose","1","180–240","10 s","time","yoga"), st("Pigeon Stretch","2","180–300","10 s","time","yoga"), st("Seated Forward Fold","1","180–300","10 s","time","yoga"), st("Supine Twist","2","180–240","10 s","time","yoga"), st("Happy Baby","1","120–180","0 s","time","yoga"), st("Legs Up the Wall","1","180–300","0 s","time","yoga"), st("Savasana","1","180–300","0 s","time","yoga")] },
    { name: "Hatha (kracht en balans)", was: ["Kracht en balans"], focus: "Houdingen rustig opbouwen en vasthouden: stabiliteit, core en balans, ±25 min", ex: [st("Sun Salutation A","1","3–5","0 s","bw","yoga"), st("Chair Pose","2","20–40","15 s","time","yoga"), st("Warrior III","2","20–30","15 s","time","yoga"), st("Tree Pose","2","30–45","10 s","time","yoga"), st("Boat Pose","3","20–40","20 s","time","yoga"), st("Dolphin Pose","2","30–45","15 s","time","yoga"), st("Garland Pose","2","30–60","10 s","time","yoga"), st("Bridge Pose","2","30–45","15 s","time","yoga"), st("Crow Pose","3","5–20","30 s","time","yoga")] }
  ]});

// ---------- Thuis: training at home, without equipment or with a band, ab roller and more ----------
const HOME_EX = [
  ["Dumbbell Floor Press", "Vloerdrukken met dumbbells", "Op je rug op de grond, knieën gebogen. Duw de dumbbells van je borst omhoog; je ellebogen raken net de grond.", ["Borst", "Triceps"], ["Voorkant schouders"], "benchDb"],
  ["Band Chest Press", "Borstpers met elastiek", "Elastiek achter je rug of rond een paal, handen op borsthoogte; duw naar voor tot je armen gestrekt zijn.", ["Borst", "Triceps"], ["Voorkant schouders"], "chestPress"],
  ["Band Row", "Roeien met elastiek", "Elastiek rond je voeten of een paal, rug recht; trek je ellebogen langs je lichaam naar achter en knijp je schouderbladen samen.", ["Lats", "Bovenrug"], ["Biceps", "Achterkant schouders"], "cableRow"],
  ["Band Overhead Press", "Schouderpers met elastiek", "Sta op het elastiek, handen op schouderhoogte; duw recht omhoog boven je hoofd.", ["Voorkant schouders", "Triceps"], ["Zijkant schouders"], "ohp"],
  ["Band Pull-Apart", "Elastiek uit elkaar trekken", "Elastiek op schouderhoogte met gestrekte armen; trek het uit elkaar tot aan je borst en knijp je schouderbladen samen.", ["Achterkant schouders", "Bovenrug"], ["Trapezius"], "facePull"],
  ["Band Biceps Curl", "Bicepscurl met elastiek", "Sta op het elastiek, ellebogen tegen je zij; buig je armen en zak langzaam terug.", ["Biceps"], ["Onderarmen"], "curl"],
  ["Band Triceps Extension", "Tricepsstrekken met elastiek", "Elastiek achter je rug, handen boven je hoofd; strek je armen en buig ze langzaam terug.", ["Triceps"], [], "ohExt"],
  ["Band Squat", "Squat met elastiek", "Sta op het elastiek, uiteinden op je schouders; zak in een squat en duw krachtig omhoog.", ["Quadriceps", "Billen"], ["Hamstrings"], "bwSquat"],
  ["Band Lateral Walk", "Zijwaarts stappen met elastiek", "Elastiek rond je knieën of enkels, licht door je knieën; stap zijwaarts zonder dat je knieën naar binnen vallen.", ["Billen (zijkant heup)"], ["Quadriceps"], "bwSquat"]
];
HOME_EX.forEach(([n, nl, desc, strong, less]) => { if (!NL[n]) NL[n] = [nl, desc]; if (!MUSCLES[n]) MUSCLES[n] = [strong, less]; });
const homeEx = (n, sets, reps, rest, type, mode) => mode ? st(n, sets, reps, rest, mode, type) : [n, sets, reps, rest, type];
SCHEMES.push({ id: "home", name: "Thuis", note: "Trainen in je woonkamer, op twee manieren: zonder materiaal, of met wat je hebt (elastiek, ab roller, dumbbells, kettlebell, optrekstang). Kies de dag die past.", days: [
  { name: "Zonder materiaal", was: ["Zonder materiaal A", "Zonder materiaal B"], focus: "Hele lichaam met je eigen gewicht, een stoel en een muur, ±30 min", ex: [homeEx("Push-up", "3", "8–15", "60 s", "push", "bw"), homeEx("Bodyweight Squat", "3", "15–20", "60 s", "legs", "bw"), homeEx("Bodyweight Lunge", "3", "10–12", "60 s", "legs", "bw"), homeEx("Glute Bridge", "3", "12–15", "45 s", "legs", "bw"), homeEx("Pike Push-up", "3", "6–10", "60 s", "push", "bw"), homeEx("Bench Dip", "3", "8–15", "60 s", "push", "bw"), homeEx("Wall Sit", "3", "30–60", "45 s", "legs", "time"), homeEx("Plank", "3", "30–60", "30 s", "core", "time"), homeEx("Dead Bug", "3", "10–12", "30 s", "core", "bw"), homeEx("Mountain Climber", "3", "30", "30 s", "core", "time")] },
  { name: "Met materiaal", was: ["Met dumbbells", "Met elastiek", "Met kettlebell", "Met optrekstang"], focus: "Elastiek, ab roller en wat je verder hebt (dumbbells, kettlebell, optrekstang), gemengd met oefeningen zonder materiaal, ±40 min", ex: [homeEx("Band Squat", "3", "12–15", "60 s", "legs", "bw"), homeEx("Dumbbell Floor Press", "3", "8–12", "90 s", "push"), homeEx("Band Row", "3", "12–15", "60 s", "pull", "bw"), homeEx("Push-up", "3", "10–15", "60 s", "push", "bw"), homeEx("Goblet Squat", "3", "10–12", "90 s", "legs"), homeEx("Band Overhead Press", "3", "10–12", "60 s", "push", "bw"), homeEx("Chin-up", "3", "4–10", "90 s", "pull", "bw"), homeEx("Romanian Deadlift", "3", "10–12", "90 s", "legs"), homeEx("Band Pull-Apart", "3", "15–20", "30 s", "pull", "bw"), homeEx("Kettlebell Swing", "3", "15", "60 s", "legs"), homeEx("Bodyweight Lunge", "2", "10–12", "60 s", "legs", "bw"), homeEx("Band Biceps Curl", "2", "12–15", "30 s", "pull", "bw"), homeEx("Band Triceps Extension", "2", "12–15", "30 s", "push", "bw"), homeEx("Ab Wheel", "3", "8–12", "45 s", "core", "bw"), homeEx("Plank", "2", "30–60", "30 s", "core", "time")] },
  { name: "Benen en billen (zonder materiaal)", focus: "Onderlichaam met je eigen gewicht, ±30 min", ex: [homeEx("Bodyweight Squat", "3", "15–20", "45 s", "legs", "bw"), homeEx("Reverse Lunge", "3", "10–12 / been", "45 s", "legs", "bw"), homeEx("Side Lunge", "3", "8–12 / kant", "45 s", "legs", "bw"), homeEx("Single-Leg Glute Bridge", "3", "8–12 / been", "45 s", "legs", "bw"), homeEx("Jump Squat", "3", "8–15", "60 s", "legs", "bw"), homeEx("Cossack Squat", "2", "6–10 / kant", "60 s", "legs", "bw"), homeEx("Single-Leg Romanian Deadlift", "2", "8–10 / been", "60 s", "legs", "bw"), homeEx("Donkey Kick", "2", "12–15", "30 s", "legs", "bw"), homeEx("Fire Hydrant", "2", "12–15", "30 s", "legs", "bw"), homeEx("Calf Raise", "3", "15–25", "30 s", "legs", "bw"), homeEx("Squat Pulse", "2", "30–45", "45 s", "legs", "time")] },
  { name: "Bovenlichaam (zonder materiaal)", focus: "Duwen en trekken met je eigen gewicht, ±30 min", ex: [homeEx("Push-up", "3", "8–15", "60 s", "push", "bw"), homeEx("Wide Push-up", "3", "8–15", "60 s", "push", "bw"), homeEx("Diamond Push-up", "3", "6–12", "60 s", "push", "bw"), homeEx("Decline Push-up", "3", "6–12", "60 s", "push", "bw"), homeEx("Pike Push-up", "3", "6–10", "60 s", "push", "bw"), homeEx("Hindu Push-up", "2", "6–10", "60 s", "push", "bw"), homeEx("Bench Dip", "3", "8–15", "60 s", "push", "bw"), homeEx("Prone Y Raise", "3", "10–15", "30 s", "pull", "bw"), homeEx("Superman Pulse", "3", "20–30", "30 s", "core", "time"), homeEx("Knee Push-up", "2", "10–20", "45 s", "push", "bw")] },
  { name: "Conditie (zonder materiaal)", focus: "Hartslag omhoog met sprongen en rondjes, ±25 min", ex: [homeEx("Jumping Jack", "3", "30–45", "20 s", "legs", "time"), homeEx("High Knees", "3", "30", "20 s", "legs", "time"), homeEx("Skater Jump", "3", "12–20", "30 s", "legs", "bw"), homeEx("Star Jump", "3", "20–30", "30 s", "legs", "time"), homeEx("Burpee", "3", "8–12", "45 s", "legs", "bw"), homeEx("Bear Crawl", "3", "20–40", "30 s", "core", "time"), homeEx("Cross-Body Mountain Climber", "3", "16–24", "30 s", "core", "bw"), homeEx("Inchworm", "2", "6–10", "30 s", "core", "bw")] }
]});

// ---------- Outdoor: a park with a pull-up bar, parallel bars, benches and outdoor machines ----------
const OUT_EX = [
  ["Pull-up", "Optrekken aan de rekstok", "Hang aan de rekstok met je handen iets breder dan je schouders, handpalmen van je weg. Trek je borst naar de stang en zak gecontroleerd tot je armen gestrekt zijn. Lukt het nog niet: spring omhoog en zak heel traag.", ["Lats", "Biceps"], ["Bovenrug", "Onderarmen"], "pullup"],
  ["Incline Push-up", "Push-up met handen op de bank", "Handen op de rand van een parkbank, lichaam in een rechte lijn. Zak met je borst naar de bank en duw terug. Lichter dan een gewone push-up.", ["Borst", "Triceps"], ["Voorkant schouders"], "pushup"],
  ["Decline Push-up", "Push-up met voeten op de bank", "Voeten op de bank, handen op de grond. Zak met je borst naar de grond en duw terug. Zwaarder, vooral voor je bovenborst en schouders.", ["Bovenkant borst", "Voorkant schouders"], ["Triceps"], "pushup"],
  ["Hanging Knee Raise", "Knieën optrekken in hang", "Hang aan de rekstok of steun op de brug. Trek je knieën naar je borst zonder te zwaaien en laat ze langzaam zakken.", ["Buikspieren (onderkant)"], ["Heupbuigers", "Onderarmen"], "hangLeg"],
  ["Decline Sit-up", "Sit-up op de sit-upbank", "Haak je voeten onder de rol van de schuine bank. Rol rustig omhoog tot je rechtop zit en zak gecontroleerd terug.", ["Buikspieren"], ["Heupbuigers"], "crunch"],
  ["Monkey Bars", "Apenbrug (hand over hand)", "Hang aan de eerste sport en ga hand over hand naar de overkant zonder je voeten neer te zetten. Goed voor grip, rug en schouders.", ["Lats", "Onderarmen"], ["Biceps", "Achterkant schouders"], "hang"],
  ["Outdoor Leg Press", "Beenpers (buitentoestel)", "Rug tegen de leuning, voeten op het platform. Duw je benen bijna gestrekt en laat rustig terugkomen. Het gewicht is je eigen lichaam.", ["Quadriceps", "Billen"], ["Hamstrings"], "legPress"],
  ["Outdoor Chest Press", "Borstpers (buitentoestel)", "Zit rechtop, handgrepen op borsthoogte. Duw naar voor tot je armen bijna gestrekt zijn en laat gecontroleerd terugkomen.", ["Borst", "Triceps"], ["Voorkant schouders"], "chestPress"],
  ["Outdoor Lat Pull", "Trektoestel (buitentoestel)", "Pak de handgrepen boven je hoofd en trek ze naar beneden tot aan je schouders; je lichaam gaat omhoog. Laat rustig terug.", ["Lats"], ["Biceps", "Bovenrug"], "pulldown"],
  ["Outdoor Rower", "Roeitoestel (buitentoestel)", "Voeten op de steunen, handgrepen vast. Duw met je benen en trek de grepen naar je buik; terug in omgekeerde volgorde.", ["Lats", "Bovenrug"], ["Biceps", "Quadriceps"], "rower"],
  ["Air Walker", "Air walker (zweefstapper)", "Sta op de pedalen, handen aan de beugel. Zwaai je benen als lange passen voor- en achteruit, rustig en gecontroleerd. Zacht voor je gewrichten.", ["Quadriceps", "Billen"], ["Heupbuigers", "Hamstrings"], "run"],
  ["Waist Twister", "Taille-draaier", "Sta op de draaischijf, handen aan de beugel. Draai je heupen links en rechts terwijl je bovenlichaam stil blijft.", ["Schuine buikspieren"], ["Buikspieren", "Onderrug"], "russian"]
];
OUT_EX.forEach(([n, nl, desc, strong, less]) => { if (!NL[n]) NL[n] = [nl, desc]; if (!MUSCLES[n]) MUSCLES[n] = [strong, less]; });
SCHEMES.push({ id: "outdoor", name: "Outdoor", note: "Buitenfitness in het park: rekstok, brug, banken en de toestellen die je vaak in een park ziet (beenpers, borstpers, trektoestel, roeier, air walker). Geen gewichten nodig; maak het zwaarder met meer herhalingen, een trager tempo of een rugzak.", days: [
  { name: "Rekstok en brug", focus: "Bovenlichaam: optrekken, dippen en duwen, ±35 min", ex: [homeEx("Pull-up", "4", "3–8", "90 s", "pull", "bw"), homeEx("Dips", "3", "6–12", "90 s", "push", "bw"), homeEx("Inverted Row", "3", "8–12", "60 s", "pull", "bw"), homeEx("Decline Push-up", "3", "8–12", "60 s", "push", "bw"), homeEx("Hanging Knee Raise", "3", "8–12", "60 s", "core", "bw"), homeEx("Dead Hang", "2", "20–40", "60 s", "pull", "time")] },
  { name: "Bank en trap", focus: "Benen en core met een parkbank of trap, ±35 min", ex: [homeEx("Bulgarian Split Squat", "3", "8–12", "60 s", "legs", "bw"), homeEx("Step-up", "3", "10–12", "60 s", "legs", "bw"), homeEx("Squat Jump", "3", "8–12", "60 s", "legs", "bw"), homeEx("Bodyweight Lunge", "3", "10–12", "60 s", "legs", "bw"), homeEx("Incline Push-up", "3", "12–15", "45 s", "push", "bw"), homeEx("Decline Sit-up", "3", "10–15", "45 s", "core", "bw"), homeEx("Plank", "3", "30–60", "45 s", "core", "time")] },
  { name: "Parktoestellen", focus: "De vaste toestellen in het park: hele lichaam en conditie, ±30 min", ex: [homeEx("Outdoor Leg Press", "3", "12–15", "60 s", "legs", "bw"), homeEx("Outdoor Chest Press", "3", "12–15", "60 s", "push", "bw"), homeEx("Outdoor Lat Pull", "3", "12–15", "60 s", "pull", "bw"), homeEx("Outdoor Rower", "3", "15–20", "60 s", "pull", "bw"), homeEx("Air Walker", "3", "60–120", "45 s", "legs", "time"), homeEx("Waist Twister", "2", "45–60", "30 s", "core", "time")] },
  { name: "Parkcircuit", focus: "Alles na elkaar met korte rust, 3–4 rondes: kracht en conditie, ±30 min", ex: [homeEx("Burpee", "3", "8–12", "30 s", "legs", "bw"), homeEx("Pull-up", "3", "3–8", "30 s", "pull", "bw"), homeEx("Dips", "3", "6–12", "30 s", "push", "bw"), homeEx("Step-up", "3", "10–12", "30 s", "legs", "bw"), homeEx("Monkey Bars", "3", "1–2", "60 s", "pull", "bw"), homeEx("Mountain Climber", "3", "30–45", "30 s", "core", "time")] }
]});

// ---------- Beginner and youth: technique first, light weights, no maximal loads ----------
SCHEMES.push({ id: "youth", name: "Beginner", youth: true, note: "Voor beginners en jongeren van ±12 tot 17 jaar, ook 16-jarigen. Techniek eerst: licht gewicht en 12–15 herhalingen die je netjes haalt, met nog 2–3 over. Train 2–3× per week met een rustdag ertussen, warm altijd op en vraag liefst begeleiding van een trainer. Geen maximale gewichten; stop bij pijn.", days: [
  { name: "Techniek (eigen gewicht)", focus: "Hele lichaam: de basisbewegingen goed leren, ±35 min", ex: [homeEx("Bodyweight Squat", "3", "12–15", "60 s", "legs", "bw"), homeEx("Incline Push-up", "3", "8–12", "60 s", "push", "bw"), homeEx("Inverted Row", "3", "8–12", "60 s", "pull", "bw"), homeEx("Glute Bridge", "3", "12–15", "45 s", "legs", "bw"), homeEx("Bird Dog", "2", "8–10", "30 s", "core", "bw"), homeEx("Plank", "3", "20–40", "45 s", "core", "time")] },
  { name: "Licht gewicht", focus: "Toestellen en lichte dumbbells, 12–15 herhalingen met een goede techniek, ±40 min", ex: [["Goblet Squat", "3", "12–15", "90 s", "legs"], ["Machine Chest Press", "3", "12–15", "90 s", "push"], ["Lat Pulldown", "3", "12–15", "90 s", "pull"], ["Seated Cable Row", "3", "12–15", "90 s", "pull"], ["Machine Shoulder Press", "2", "12–15", "60 s", "push"], homeEx("Dead Bug", "3", "8–10", "45 s", "core", "bw")] },
  { name: "Springen en coördinatie", focus: "Sprongen, balans en snelheid: goed voor je sport en sterke botten, ±30 min", ex: [homeEx("Jumping Jack", "2", "20–30", "30 s", "legs", "bw"), homeEx("Squat Jump", "3", "6–8", "60 s", "legs", "bw"), homeEx("Step-up", "3", "8–10", "60 s", "legs", "bw"), homeEx("Bodyweight Lunge", "3", "8–10", "60 s", "legs", "bw"), homeEx("Mountain Climber", "3", "20–30", "30 s", "core", "time"), homeEx("Side Plank (left)", "2", "15–30", "30 s", "core", "time"), homeEx("Side Plank (right)", "2", "15–30", "30 s", "core", "time")] }
]});

// ---------- Extra core exercises without equipment ----------
const CORE_EXTRA = [
  ["Reverse Crunch", "Omgekeerde crunch", "Op je rug, knieën gebogen omhoog. Rol je bekken van de grond door je knieën naar je borst te trekken, en zak langzaam terug.", ["Buikspieren (onderkant)"], ["Heupbuigers"]],
  ["Bicycle Crunch", "Fietscrunch", "Op je rug, handen bij je hoofd. Breng je elleboog naar de tegenovergestelde knie terwijl het andere been strekt; wissel af.", ["Schuine buikspieren", "Buikspieren"], ["Heupbuigers"]],
  ["V-up", "V-up", "Op je rug met gestrekte armen en benen. Breng tegelijk je romp en benen omhoog tot een V en zak gecontroleerd terug.", ["Buikspieren"], ["Heupbuigers"]],
  ["Plank Shoulder Tap", "Plank met schoudertik", "In opdrukhouding om de beurt met een hand je andere schouder aantikken zonder dat je heupen draaien.", ["Buikspieren (diepe buikspier)", "Schuine buikspieren"], ["Schouders", "Borst"]],
  ["Lying Leg Raise", "Liggend benen heffen", "Op je rug, handen onder je billen. Benen gestrekt omhoog tot 90° en langzaam laten zakken zonder dat je onderrug loskomt.", ["Buikspieren (onderkant)"], ["Heupbuigers"]],
  ["Flutter Kicks", "Flutter kicks (fladderen)", "Op je rug, benen gestrekt net boven de grond. Kleine, snelle op-en-neer bewegingen met je benen. Onderrug blijft tegen de grond.", ["Buikspieren (onderkant)"], ["Heupbuigers", "Quadriceps"]]
];
CORE_EXTRA.forEach(([n, nl, desc, strong, less]) => { if (!NL[n]) NL[n] = [nl, desc]; if (!MUSCLES[n]) MUSCLES[n] = [strong, less]; });

const DEMO_LATE = {};   // demo patterns for exercises defined before DEMO_OF
// ---------- Group classes, CrossFit and Hyrox (behind "More" until you move them) ----------
// A class you follow is logged as one cardio entry ("Les"); the other days are workouts in that style to do yourself.
CARDIO_TYPES.push(
  ["Zumba", "Zumba-les", "Dansfitness op Latijns-Amerikaanse muziek. Volg de instructeur, dans op je eigen niveau en blijf bewegen.", ["min","hr","kcal"], "min", "45–60", ["Kuiten","Quadriceps"], ["Billen","Buikspieren"]],
  ["BBB", "BBB-les (buik, billen, benen)", "Groepsles voor buik, billen en benen met veel herhalingen, vaak met een mat, gewichtjes of elastiek.", ["min","hr","kcal"], "min", "45–60", ["Billen","Quadriceps","Buikspieren"], ["Hamstrings"]],
  ["Yoga", "Yogales", "Een yogales in de studio of online. Volg je docent en ga niet verder dan aangenaam rekken.", ["min","hr","kcal"], "min", "45–75", ["Hamstrings", "Buikspieren"], ["Schouders", "Onderrug"]],
  ["Pilates", "Pilatesles", "Rustige, gecontroleerde oefeningen op de mat voor je diepe buikspieren, houding en soepelheid.", ["min","hr","kcal"], "min", "45–60", ["Buikspieren"], ["Billen","Onderrug"]],
  ["Bootcamp", "Bootcamp (buiten of in de zaal)", "Pittige circuittraining met je eigen lichaam: sprinten, springen, kruipen en kracht in korte blokken.", ["min","hr","kcal"], "min", "45–60", ["Quadriceps","Buikspieren"], ["Borst","Billen","Schouders"]],
  ["Step aerobics", "Step aerobics-les", "Aerobics op en rond een step op het ritme van de muziek. Hele voet op de step, rechtop blijven.", ["min","hr","kcal"], "min", "45–60", ["Quadriceps","Billen"], ["Kuiten"]],
  ["BodyPump", "BodyPump-les", "Groepsles met halter en licht gewicht, veel herhalingen per spiergroep op muziek.", ["min","hr","kcal"], "min", "45–60", ["Quadriceps","Borst","Bovenrug"], ["Schouders","Biceps","Triceps"]],
  ["CrossFit WOD", "CrossFit WOD (workout van de dag)", "De workout van de dag in je box. Noteer de duur en eventueel je score in je notities.", ["min","hr","kcal"], "min", "15–60", ["Quadriceps","Billen"], ["Schouders","Buikspieren","Bovenrug"]],
  ["Hyrox training", "Hyrox-training (les)", "Groepstraining voor Hyrox: lopen afgewisseld met stations.", ["min","hr","kcal"], "min", "45–75", ["Quadriceps","Billen"], ["Kuiten","Schouders","Buikspieren"]]
);
// Hyrox race: 8 × 1 km running, each followed by one station, always in this order.
const HYROX_RUN = i => `Hyrox run ${i} (1 km)`;
const HYROX_STATIONS = [
  ["Hyrox SkiErg (1000 m)", "SkiErg 1000 m", "1000 meter op de SkiErg. Trek met je lats en buig mee door je heupen; vind een vast ritme.", "4–6", ["Lats","Triceps"], ["Buikspieren","Bovenrug"]],
  ["Hyrox sled push (50 m)", "Slee duwen 50 m", "4 × 12,5 m. Open heren 152 kg, dames 102 kg (incl. slee); Pro 202 / 152 kg. Laag voorover, korte krachtige passen.", "2–5", ["Quadriceps","Billen"], ["Kuiten","Voorkant schouders"]],
  ["Hyrox sled pull (50 m)", "Slee trekken 50 m", "4 × 12,5 m met een touw. Open heren 103 kg, dames 78 kg; Pro 153 / 103 kg. Laag in je benen, hand over hand.", "3–6", ["Bovenrug","Biceps"], ["Billen","Onderarmen"]],
  ["Hyrox burpee broad jumps (80 m)", "Burpees met verspringen 80 m", "Burpee en dan met twee voeten vooruit springen, 80 meter lang. Rustig tempo dat je kan volhouden.", "3–7", ["Quadriceps","Borst"], ["Billen","Schouders"]],
  ["Hyrox row (1000 m)", "Roeien 1000 m", "1000 meter roeien: benen, romp, armen. Hou je slagtempo rond 26–30 per minuut.", "4–6", ["Lats","Quadriceps"], ["Bovenrug","Biceps"]],
  ["Hyrox farmers carry (200 m)", "Farmers carry 200 m", "200 meter met twee kettlebells. Open heren 2 × 24 kg, dames 2 × 16 kg; Pro 2 × 32 / 2 × 24 kg. Schouders naar beneden, kleine snelle passen.", "1–3", ["Onderarmen","Trapezius"], ["Buikspieren","Kuiten"]],
  ["Hyrox sandbag lunges (100 m)", "Uitvalspassen met zandzak 100 m", "100 meter uitvalspassen met de zandzak op je schouders. Open heren 20 kg, dames 10 kg; Pro 30 / 20 kg. Achterste knie raakt licht de grond.", "4–7", ["Quadriceps","Billen"], ["Buikspieren","Bovenrug"]],
  ["Hyrox wall balls (100×)", "Wall balls 100×", "100 wall balls. Open heren 6 kg naar 3 m, dames 4 kg naar 2,7 m; Pro 9 / 6 kg. Diep zitten, bal in één vloeiende beweging omhoog.", "4–8", ["Quadriceps","Voorkant schouders"], ["Billen","Triceps"]]
];
for (let i = 1; i <= 8; i++) CARDIO_TYPES.push([HYROX_RUN(i), `1 km lopen (${i} van 8)`, "1 km lopen in de wedstrijd. Loop een vast tempo dat je acht keer kan volhouden; de eerste kilometer niet te snel.", ["split","hr"], "split", "4–6", ["Quadriceps","Kuiten"], ["Hamstrings","Billen"]]);
HYROX_STATIONS.forEach(([n, nl, desc, tgt, a, b]) => CARDIO_TYPES.push([n, nl, desc, ["split","hr"], "split", tgt, a, b]));
CARDIO_TYPES.forEach(([n, nl, desc, , , , strong, less]) => { if (!NL[n]) NL[n] = [nl, desc]; if (!MUSCLES[n]) MUSCLES[n] = [strong, less]; });

const CLASS_EX = [
  ["Jumping Jack", "Jumping jacks", "Spring je benen open en dicht en breng tegelijk je armen boven je hoofd en terug.", ["Kuiten","Voorkant schouders"], ["Quadriceps","Billen"]],
  ["High Knees", "Knieheffen ter plaatse", "Ter plaatse lopen en je knieën om de beurt tot heuphoogte optrekken, armen actief mee.", ["Heupbuigers","Quadriceps"], ["Kuiten","Buikspieren"]],
  ["Squat Jump", "Squatsprong", "Zak in een squat en spring explosief omhoog; land zacht door je knieën.", ["Quadriceps","Billen"], ["Kuiten","Hamstrings"]],
  ["Sumo Squat", "Sumosquat", "Brede stand met je tenen naar buiten, recht naar beneden zakken met je knieën in de lijn van je tenen.", ["Adductoren","Billen"], ["Quadriceps"]],
  ["Curtsy Lunge", "Kruiselingse uitvalspas", "Stap met één been schuin achter het andere, zak door beide knieën en kom terug. Per kant.", ["Billen (zijkant heup)","Quadriceps"], ["Adductoren"]],
  ["Donkey Kick", "Donkey kick", "Op handen en knieën één gebogen been met je voetzool naar het plafond duwen, zonder je rug hol te trekken. Per kant.", ["Billen"], ["Hamstrings","Onderrug"]],
  ["Fire Hydrant", "Fire hydrant", "Op handen en knieën één gebogen knie zijwaarts optillen tot heuphoogte. Per kant.", ["Billen (zijkant heup)"], ["Buikspieren"]],
  ["Side-Lying Leg Lift", "Zijwaarts been heffen", "Op je zij met je onderste been gebogen. Til je bovenste, gestrekte been langzaam op en laat het gecontroleerd zakken. Per kant.", ["Billen (zijkant heup)"], ["Schuine buikspieren"]],
  ["The Hundred", "The Hundred", "Op je rug, hoofd, schouders en benen opgetild, armen gestrekt. Pomp met je armen op en neer: 5 tellen in, 5 tellen uit.", ["Buikspieren"], ["Heupbuigers"]],
  ["Roll-up", "Roll-up (oprollen)", "Op je rug met je armen boven je hoofd. Rol wervel per wervel op tot zit en even rustig terug.", ["Buikspieren"], ["Heupbuigers","Onderrug"]],
  ["Single Leg Stretch", "Single leg stretch", "Hoofd en schouders opgetild, één knie naar je borst en het andere been gestrekt; wissel vloeiend af.", ["Buikspieren"], ["Heupbuigers"]],
  ["Pilates Swimming", "Zwemmen (pilates)", "Op je buik met armen en benen gestrekt en net los van de grond; kleine, snelle tegengestelde bewegingen van arm en been.", ["Onderrug","Billen"], ["Achterkant schouders"]],
  ["Pilates Teaser", "Teaser", "Vanuit lig oprollen tot een V-zit met gestrekte armen en benen, en gecontroleerd terugrollen.", ["Buikspieren"], ["Heupbuigers"]],
  ["Basic Step", "Basisstap (step)", "Rechts op, links op, rechts af, links af op de step. Rechtop, hele voet op de step, op het ritme.", ["Quadriceps","Billen"], ["Kuiten"]],
  ["Step Knee Lift", "Step met knieheffing", "Stap op de step en trek je andere knie op tot heuphoogte; stap terug af en wissel van been.", ["Quadriceps","Heupbuigers"], ["Billen","Kuiten"]],
  ["Over the Top", "Over de step", "Zijwaarts over de step: op, over en aan de andere kant af, en weer terug.", ["Quadriceps","Kuiten"], ["Billen"]],
  ["Bear Crawl", "Berenloop", "Op handen en voeten met je knieën net boven de grond vooruit en achteruit kruipen, rug plat.", ["Buikspieren","Voorkant schouders"], ["Quadriceps"]],
  ["Thruster", "Thruster", "Front squat met halter of dumbbells en uit de squat in één beweging boven je hoofd duwen.", ["Quadriceps","Voorkant schouders"], ["Billen","Triceps"]],
  ["Kettlebell Swing", "Kettlebell swing", "Heupen naar achter, kettlebell tussen je benen en met een krachtige heupstoot tot borsthoogte zwaaien. De kracht komt uit je heupen, niet uit je armen.", ["Billen","Hamstrings"], ["Onderrug","Voorkant schouders"]],
  ["Box Jump", "Box jump", "Met twee voeten op een stevige box springen, zacht landen en volledig rechtop komen; stap terug af.", ["Quadriceps","Billen"], ["Kuiten"]],
  ["Wall Ball", "Wall ball", "Medicijnbal voor je borst, squat en gooi de bal bij het opkomen tegen een doel op de muur; vang en zak meteen weer. Gewicht = de bal.", ["Quadriceps","Voorkant schouders"], ["Billen","Triceps"]],
  ["Power Clean", "Power clean", "Halter explosief van de grond naar je schouders trekken en opvangen in een kwart squat. Techniek eerst, licht beginnen.", ["Billen","Hamstrings","Trapezius"], ["Quadriceps","Bovenrug"]],
  ["Sled Push", "Slee duwen", "Handen tegen de palen, laag voorover en met korte, krachtige passen de slee vooruit duwen. Noteer het gewicht en bij reps de meters.", ["Quadriceps","Billen"], ["Kuiten","Voorkant schouders"]],
  ["Sled Pull", "Slee trekken", "Het touw hand over hand naar je toe trekken, laag in je benen en met een stevige romp. Noteer het gewicht en bij reps de meters.", ["Bovenrug","Biceps"], ["Billen","Onderarmen"]],
  ["Burpee Broad Jump", "Burpee met verspringen", "Burpee en daarna met twee voeten zo ver mogelijk vooruit springen.", ["Quadriceps","Borst"], ["Billen","Schouders"]],
  ["Sandbag Lunge", "Uitvalspas met zandzak", "Zandzak op je schouders, afwisselend uitvallen tot je achterste knie net boven de grond is.", ["Quadriceps","Billen"], ["Buikspieren","Bovenrug"]]
];
CLASS_EX.forEach(([n, nl, desc, strong, less]) => { if (!NL[n]) NL[n] = [nl, desc]; if (!MUSCLES[n]) MUSCLES[n] = [strong, less]; });
const lesson = n => [n, "1", cardioType(n)[5], "—", "cardio", "cardio"];
const classScheme = (id, name, note, days) => SCHEMES.push({ id, name, note, days, more: true, cls: true });
// Yoga sits with the group classes; its class day comes last so the other days keep their place.
{ const y = SCHEMES.find(x => x.id === "yoga"); Object.assign(y, { more: true, cls: true });
  const YOGA_MORE = [
    ["Sun Salutation B", "Zonnegroet B (Surya Namaskar B)", "Zoals zonnegroet A, met stoelhouding aan het begin en krijger I aan beide kanten. Eén ronde = één rep.", ["Quadriceps", "Schouders"], ["Hamstrings", "Borst", "Buikspieren"], "sunSal"],
    ["Camel Pose", "Kameel (Ustrasana)", "Op je knieën, handen in je onderrug of op je hielen, heupen naar voor en borst open naar boven. Rustig in en uit.", ["Heupbuigers", "Borst"], ["Buikspieren", "Quadriceps"], "cobra"],
    ["Yoga Nidra", "Yoga nidra (geleide diepe ontspanning)", "Lig stil op je rug onder een deken en volg een geleide opname: je aandacht gaat door je lichaam en ademhaling, tussen waken en slapen in.", ["Ontspanning"], [], "savasana"],
    ["Breath of Fire", "Vuurademhaling (Kundalini)", "Snel en ritmisch door je neus uitademen met korte buikstoten; de inademing gaat vanzelf. Begin met 30 seconden. Niet bij zwangerschap, hoge bloeddruk of duizeligheid.", ["Buikspieren"], ["Ontspanning"], "butterfly"],
    ["Spinal Flex", "Ruggengraat-flex (Kundalini)", "Kleermakerszit, handen op je enkels: borst naar voor en inademen, rug rond en uitademen, in een vlot ritme.", ["Onderrug", "Bovenrug"], ["Buikspieren"], "catCow"],
    ["Kundalini Meditation", "Kundalini-meditatie met mantra", "Zit rechtop, ogen dicht, en herhaal in stilte of hardop een mantra (bv. \"Sat Nam\": sat bij het inademen, nam bij het uitademen).", ["Ontspanning"], [], "butterfly"]
  ];
  YOGA_MORE.forEach(([n, nl, desc, strong, less, demo]) => { if (!NL[n]) NL[n] = [nl, desc]; if (!MUSCLES[n]) MUSCLES[n] = [strong, less]; DEMO_LATE[n] = demo; });
  const yg = (n, sets, reps, rest, mode = "time") => st(n, sets, reps, rest, mode, "yoga");
  y.days.push(
    { name: "Ashtanga", focus: "Een vaste, intensieve reeks die je elke keer hetzelfde doet: kracht, uithouding en discipline, ±45 min", ex: [yg("Sun Salutation A", "1", "5", "0 s", "bw"), yg("Sun Salutation B", "1", "3–5", "0 s", "bw"), yg("Triangle Pose", "2", "30", "0 s"), yg("Warrior II", "2", "30", "0 s"), yg("Seated Forward Fold", "2", "45", "0 s"), yg("Boat Pose", "3", "30", "15 s"), yg("Bridge Pose", "2", "30", "15 s"), yg("Savasana", "1", "180", "0 s")] },
    { name: "Power", focus: "Fitnessvariant van Ashtanga: kracht, vetverbranding en conditie, ±40 min", ex: [yg("Sun Salutation A", "1", "5", "0 s", "bw"), yg("Chair Pose", "3", "40", "15 s"), yg("Warrior III", "2", "30", "15 s"), yg("Plank", "3", "45", "20 s"), yg("Boat Pose", "3", "40", "20 s"), yg("Crow Pose", "3", "10–20", "30 s"), yg("Dolphin Pose", "2", "45", "15 s"), yg("Low Lunge", "2", "30", "10 s"), yg("Savasana", "1", "120", "0 s")] },
    { name: "Iyengar", focus: "Precies en technisch, met blokken, een riem en de muur zodat elke houding past, ±40 min", ex: [yg("Tree Pose", "2", "45", "10 s"), yg("Triangle Pose", "2", "45", "10 s"), yg("Warrior II", "2", "45", "10 s"), yg("Downward Dog", "2", "60", "15 s"), yg("Seated Forward Fold", "2", "60", "10 s"), yg("Bridge Pose", "2", "45", "15 s"), yg("Legs Up the Wall", "1", "180", "0 s")] },
    { name: "Restorative", focus: "Volledig ondersteund met kussens en dekens, zonder spierspanning: herstel van je zenuwstelsel, ±40 min", ex: [yg("Child's Pose", "1", "180–300", "0 s"), yg("Bridge Pose", "1", "180", "0 s"), yg("Supine Twist", "2", "120–180", "0 s"), yg("Happy Baby", "1", "120", "0 s"), yg("Legs Up the Wall", "1", "300", "0 s"), yg("Savasana", "1", "300–600", "0 s")] },
    { name: "Yoga Nidra", focus: "Yogische slaap: geleide diepe ontspanning, liggend, ±25 min", ex: [yg("Belly Breathing", "1", "120", "0 s"), yg("Yoga Nidra", "1", "1200–1800", "0 s")] },
    { name: "Hot (Bikram)", focus: "In de les in een warme zaal van 35–40 °C (Bikram: 26 vaste houdingen). Thuis zonder warmte; drink goed en stop bij duizeligheid.", ex: [yg("Belly Breathing", "1", "60", "0 s"), yg("Chair Pose", "2", "30", "10 s"), yg("Tree Pose", "2", "30", "10 s"), yg("Warrior III", "2", "20", "10 s"), yg("Triangle Pose", "2", "30", "10 s"), yg("Cobra Pose", "2", "20", "10 s"), yg("Camel Pose", "2", "20", "20 s"), yg("Seated Forward Fold", "2", "30", "10 s"), yg("Supine Twist", "2", "30", "10 s"), yg("Savasana", "1", "120", "0 s")] },
    { name: "Kundalini", focus: "Spiritueel en energetisch: herhalende bewegingen, ademtechnieken en een mantrameditatie, ±30 min", ex: [yg("Spinal Flex", "1", "120", "0 s"), yg("Breath of Fire", "1", "30–60", "30 s"), yg("Alternate Nostril Breathing", "1", "180", "0 s"), yg("Kundalini Meditation", "1", "300–600", "0 s"), yg("Savasana", "1", "180", "0 s")] },
    { name: "Les", focus: "Je yogales: duur, hartslag en calorieën", ex: [lesson("Yoga")] }
  ); }
classScheme("zumba", "Zumba", "Dansfitness: plezier, conditie en coördinatie. Log je les, of doe thuis een korte cardio-dans op je favoriete muziek. 2–3× per week.", [
  { name: "Les", focus: "Je Zumba-les: duur, hartslag en calorieën", ex: [lesson("Zumba")] },
  { name: "Thuis", focus: "±20 min cardio op muziek, zonder materiaal", ex: [st("Jumping Jack","3","30–45","15 s","time","legs"), st("High Knees","3","30","15 s","time","legs"), st("Bodyweight Squat","3","15–20","30 s","bw","legs"), st("Curtsy Lunge","3","10–12","30 s","bw","legs"), st("Mountain Climber","3","30","30 s","time","core")] }
]);
classScheme("bbb", "BBB", "Buik, billen, benen: veel herhalingen met je eigen gewicht of licht materiaal. Log je les of doe het zelf; 2–3× per week.", [
  { name: "Les", focus: "Je BBB-les: duur, hartslag en calorieën", ex: [lesson("BBB")] },
  { name: "Billen en benen", focus: "Billen, heupen en dijen", ex: [st("Glute Bridge","3","15–20","30 s","bw","legs"), st("Sumo Squat","3","15–20","30 s","bw","legs"), st("Curtsy Lunge","3","10–12","30 s","bw","legs"), st("Donkey Kick","3","15","20 s","bw","legs"), st("Fire Hydrant","3","15","20 s","bw","legs"), st("Side-Lying Leg Lift","3","15","20 s","bw","legs")] },
  { name: "Buik", focus: "Rechte en schuine buikspieren", ex: [st("Crunch","3","15–20","30 s","bw","core"), st("Reverse Crunch","3","12–15","30 s","bw","core"), st("Bicycle Crunch","3","16–20","30 s","bw","core"), st("Plank","3","30–45","30 s","time","core"), st("Dead Bug","3","10–12","30 s","bw","core")] }
]);
classScheme("pilates", "Pilates", "Rustig en precies: diepe buikspieren, houding en soepelheid. Adem rustig door, kwaliteit boven aantal. 2–3× per week.", [
  { name: "Les (mat of reformer)", was: ["Les"], focus: "Je pilatesles op de mat of de reformer: duur, hartslag en calorieën", ex: [lesson("Pilates")] },
  { name: "Klassiek (mat)", was: ["Mat"], focus: "Klassieke basisreeks op de mat, ±25 min", ex: [st("The Hundred","1","60–100","30 s","time","core"), st("Roll-up","2","6–8","20 s","bw","core"), st("Single Leg Stretch","2","10–12","20 s","bw","core"), st("Glute Bridge","2","10–12","20 s","bw","legs"), st("Side-Lying Leg Lift","2","10–12","15 s","bw","legs"), st("Pilates Swimming","2","30","20 s","time","core"), st("Pilates Teaser","2","4–6","30 s","bw","core")] }
]);
classScheme("bootcamp", "Bootcamp", "Pittige circuittraining met je eigen lichaam. Werk in blokken van 30–45 sec en hou het tempo hoog. 2–3× per week.", [
  { name: "Les", focus: "Je bootcamp: duur, hartslag en calorieën", ex: [lesson("Bootcamp")] },
  { name: "HIIT-circuit", was: ["Circuit"], focus: "Alles na elkaar, 3 rondes, 1–2 min rust tussen de rondes", ex: [st("Burpee","3","10–15","30 s","bw","core"), st("Squat Jump","3","12–15","30 s","bw","legs"), st("Push-up","3","10–15","30 s","bw","push"), st("Bodyweight Lunge","3","12–16","30 s","bw","legs"), st("Mountain Climber","3","30–45","30 s","time","core"), st("Bear Crawl","3","20–30","30 s","time","core"), st("High Knees","3","30","30 s","time","legs"), st("Plank","3","30–60","30 s","time","core")] }
]);
classScheme("step", "Step aerobics", "Aerobics op een step: conditie, benen en coördinatie. Hele voet op de step, rechtop en op het ritme. 2–3× per week.", [
  { name: "Les", focus: "Je step-les: duur, hartslag en calorieën", ex: [lesson("Step aerobics")] },
  { name: "Thuis op de step", focus: "±20 min op een step of de onderste traptrede", ex: [st("Basic Step","3","60–90","15 s","time","legs"), st("Step Knee Lift","3","12–16","20 s","bw","legs"), st("Over the Top","3","45–60","20 s","time","legs"), st("Jumping Jack","3","30–45","15 s","time","legs"), ["Step-up","3","10–12","45 s","legs"]] }
]);
classScheme("bodypump", "BodyPump", "Licht gewicht, veel herhalingen: kies ongeveer de helft van je normale gewicht en hou de beweging netjes. 2–3× per week.", [
  { name: "Les", focus: "Je BodyPump-les: duur, hartslag en calorieën", ex: [lesson("BodyPump")] },
  { name: "Zelf met de halter", focus: "Hele lichaam, 15–25 herhalingen per set", ex: [["Back Squat","3","15–25","60 s","legs"], ["Bench Press","3","15–20","60 s","push"], ["Barbell Row","3","15–20","60 s","pull"], ["Romanian Deadlift","3","15–20","60 s","legs"], ["Overhead Press","3","12–16","60 s","push"], ["Walking Lunge","2","16–20","60 s","legs"], ["Barbell Curl","2","15–20","45 s","pull"], ["Skull Crusher","2","15–20","45 s","push"]] }
]);
classScheme("crossfit", "CrossFit", "Kracht, gymnastiek en conditie door elkaar. Log de WOD van je box, of doe zelf een krachtdeel en een korte metcon. Schaal gewichten naar je niveau.", [
  { name: "WOD", focus: "De workout van de dag in je box", ex: [lesson("CrossFit WOD")] },
  { name: "Kracht + metcon", focus: "Eerst zwaar en technisch, dan kort en snel", ex: [["Power Clean","5","3","2 min","legs"], ["Thruster","3","8–10","90 s","legs"], ["Kettlebell Swing","3","15","60 s","legs"], st("Box Jump","3","8–10","60 s","bw","legs"), ["Wall Ball","3","15–20","60 s","legs"], st("Burpee","3","10","45 s","bw","core")] },
  { name: "Gymnastiek", focus: "Je eigen lichaam: trekken, duwen en core", ex: [st("Chin-up","4","5–10","90 s","bw","pull"), st("Push-up","4","10–20","60 s","bw","push"), st("Pike Push-up","3","6–10","60 s","bw","push"), st("Hanging Leg Raise","3","8–12","60 s","bw","core"), st("Bodyweight Squat","3","20–30","45 s","bw","legs"), st("Hollow Hold","3","20–40","30 s","time","core")] }
]);
classScheme("hyrox", "Hyrox", "Hyrox: 8 × 1 km lopen, telkens gevolgd door een station. Volg de wedstrijd in de echte volgorde en noteer per stuk je tijd (m:ss); je totale tijd volgt vanzelf. Gewichten staan bij elk station (Open en Pro).", [
  { name: "Wedstrijd", focus: "Officiële volgorde: 1 km lopen, station, 1 km lopen, station … tot de wall balls", ex: HYROX_STATIONS.flatMap(([n], i) => [lesson(HYROX_RUN(i + 1)), lesson(n)]) },
  { name: "Stations", focus: "Kracht en techniek voor de stations", ex: [["Sled Push","4","20–25","90 s","legs"], ["Sled Pull","4","20–25","90 s","pull"], st("Burpee Broad Jump","3","10–15","60 s","bw","legs"), st("Farmer's Walk","3","45–60","60 s","time","core"), ["Sandbag Lunge","3","20–24","60 s","legs"], ["Wall Ball","3","20–30","60 s","legs"], lesson("SkiErg")] },
  { name: "Lopen + stations", focus: "Compromised running: wissel lopen en stations af, zoals in de wedstrijd", ex: [lesson("Lopen"), ["Wall Ball","4","20","30 s","legs"], ["Sandbag Lunge","4","20","30 s","legs"], st("Burpee Broad Jump","4","10","30 s","bw","legs"), lesson("Roeien")] },
  { name: "Les", focus: "Je Hyrox-training in de gym: duur, hartslag en calorieën", ex: [lesson("Hyrox training")] }
]);

// ---------- Kine (physiotherapy): exercises per common injury, grouped by body region ----------
// [name, Dutch name, how-to, muscles strong, less, demo]
const KINE_EX = [
  ["Pelvic Tilt", "Bekken kantelen", "Op je rug met gebogen knieën. Duw je onderrug zacht tegen de grond door je bekken te kantelen, houd 3 tellen vast en ontspan.", ["Buikspieren (diepe buikspier)"], ["Onderrug"], "deadBug"],
  ["McGill Curl-up", "McGill curl-up", "Op je rug, één knie gebogen, handen onder je onderrug. Til hoofd en schouders een paar centimeter op zonder je rug te buigen, houd 8–10 tellen vast.", ["Buikspieren"], ["Schuine buikspieren"], "crunch"],
  ["Knee-to-Chest Stretch", "Knie naar borst", "Op je rug één knie met beide handen rustig naar je borst trekken, het andere been ontspannen. Per kant.", ["Onderrug", "Billen"], ["Hamstrings"], "happyBaby"],
  ["Chin Tuck", "Kin intrekken", "Rechtop zitten of staan, kin recht naar achter schuiven (dubbele kin), houd 5 tellen vast. Niet naar beneden knikken.", ["Diepe nekbuigers"], ["Bovenrug"], "wallSlide"],
  ["Upper Trapezius Stretch", "Nek zijwaarts rekken", "Rechtop, oor rustig naar je schouder laten zakken en met je hand licht helpen; andere schouder laag. Per kant.", ["Trapezius"], ["Nek"], "tricepsStretch"],
  ["Scapular Squeeze", "Schouderbladen samenknijpen", "Rechtop, schouderbladen naar achter en naar beneden samenknijpen, houd 5 tellen vast. Schouders niet optrekken.", ["Bovenrug", "Achterkant schouders"], ["Trapezius"], "facePull"],
  ["Prone Y-T-W", "Y-T-W op je buik", "Op je buik, armen in een Y, dan een T en dan een W; telkens de duimen omhoog en de schouderbladen samen. Langzaam.", ["Achterkant schouders", "Bovenrug"], ["Trapezius", "Onderrug"], "superman"],
  ["Thoracic Extension", "Bovenrug strekken", "Foamroller dwars onder je bovenrug, handen achter je hoofd, rustig over de roller naar achter strekken. Verschuif een stukje en herhaal.", ["Bovenrug"], ["Borst"], "cobra"],
  ["Pendulum", "Slinger (pendel)", "Voorover leunen op een tafel, de pijnlijke arm los laten hangen en kleine cirkels laten slingeren vanuit je lichaam.", ["Schouders"], [], "dbRow"],
  ["Band External Rotation", "Buitenwaartse rotatie met elastiek", "Elleboog 90° gebogen tegen je zij (handdoekje ertussen), elastiek naar buiten draaien en langzaam terug.", ["Rotator cuff", "Achterkant schouders"], ["Bovenrug"], "facePull"],
  ["Band Internal Rotation", "Binnenwaartse rotatie met elastiek", "Elleboog 90° tegen je zij, elastiek vanuit buiten naar je buik draaien en langzaam terug.", ["Rotator cuff", "Borst"], ["Voorkant schouders"], "facePull"],
  ["Sleeper Stretch", "Sleeper stretch", "Op je zij op de pijnlijke schouder, arm 90° voor je en elleboog gebogen; duw je onderarm zacht naar de grond.", ["Achterkant schouders"], ["Rotator cuff"], "crossBody"],
  ["Eccentric Wrist Extension", "Excentrisch pols strekken", "Onderarm op je dij, handpalm naar beneden, licht gewicht. Help het gewicht met je andere hand omhoog en laat het in 3–4 tellen zakken. Bij tenniselleboog.", ["Onderarmen (strekkers)"], [], "curl"],
  ["Eccentric Wrist Flexion", "Excentrisch pols buigen", "Onderarm op je dij, handpalm naar boven, licht gewicht. Help het omhoog en laat het in 3–4 tellen zakken. Bij golferselleboog.", ["Onderarmen (buigers)"], [], "curl"],
  ["Wrist Extensor Stretch", "Polsstrekkers rekken", "Arm gestrekt voor je, handpalm naar beneden, met je andere hand de vingers rustig naar je toe buigen.", ["Onderarmen (strekkers)"], [], "wristStretch"],
  ["Forearm Rotation", "Onderarm draaien", "Elleboog 90° tegen je zij met een hamer of licht gewicht; draai je onderarm langzaam van handpalm boven naar handpalm onder.", ["Onderarmen"], ["Biceps"], "curl"],
  ["Grip Squeeze", "Knijpbal", "Een zachte bal of handdoek stevig samenknijpen, 3 tellen vasthouden en loslaten.", ["Onderarmen"], [], "farmer"],
  ["Quad Set", "Quadriceps aanspannen", "Lang zitten met een opgerolde handdoek onder je knie; duw je knie in de handdoek en span je dij 5 tellen aan.", ["Quadriceps"], [], "legExt"],
  ["Straight Leg Raise", "Gestrekt been heffen", "Op je rug, één knie gebogen. Span het gestrekte been aan en til het tot de hoogte van je andere knie, langzaam terug.", ["Quadriceps", "Heupbuigers"], ["Buikspieren"], "legRaise"],
  ["Step-down", "Step-down", "Op een traptrede op één been, andere hiel langzaam naar de grond laten zakken met je knie boven je voet, en terug.", ["Quadriceps", "Billen"], ["Kuiten"], "stepUp"],
  ["Terminal Knee Extension", "Laatste strekking knie", "Elastiek achter je knie, knie licht gebogen; strek je knie helemaal door tegen het elastiek in en span je dij aan.", ["Quadriceps"], [], "legExt"],
  ["Clamshell", "Clamshell", "Op je zij, knieën gebogen en voeten samen. Open je bovenste knie zonder je bekken te laten draaien, langzaam terug.", ["Billen (zijkant heup)"], [], "sidePlank"],
  ["Copenhagen Plank", "Copenhagen plank", "Zijplank met je bovenste knie of voet op een bank en je onderste been los. Begin met je knie op de bank.", ["Adductoren"], ["Schuine buikspieren"], "sidePlank"],
  ["Adductor Squeeze", "Adductoren knijpen", "Op je rug, knieën gebogen, een bal of kussen tussen je knieën; knijp 5–10 tellen.", ["Adductoren"], [], "bridge"],
  ["Single-Leg Bridge", "Bruggetje op één been", "Op je rug, één voet op de grond en het andere been gestrekt. Duw je heupen omhoog met je hiel en zak langzaam.", ["Billen", "Hamstrings"], [], "bridge"],
  ["Single-Leg RDL", "Romanian deadlift op één been", "Op één been met licht gebogen knie voorover kantelen vanuit je heup, rug recht, andere been naar achter. Langzaam terug.", ["Hamstrings", "Billen"], ["Onderrug"], "rdl"],
  ["Ankle Alphabet", "Alfabet met je enkel", "Zittend met je voet los: schrijf het alfabet met je grote teen in de lucht, rustig en zo groot mogelijk.", ["Kuiten", "Scheenbeen"], [], "calfStretch"],
  ["Band Ankle Eversion", "Enkel naar buiten met elastiek", "Zittend, elastiek rond je voorvoet; draai je voet naar buiten tegen het elastiek in en langzaam terug.", ["Kuiten (buitenkant)"], [], "calfStretch"],
  ["Single-Leg Balance", "Balans op één been", "Op één been staan, knie licht gebogen. Moeilijker: ogen dicht of op een kussen. Per kant.", ["Kuiten", "Billen (zijkant heup)"], ["Buikspieren"], "tree"],
  ["Single-Leg Calf Raise", "Kuitheffen op één been", "Op één been op je tenen omhoog en langzaam weer zakken; houd je vast aan de muur.", ["Kuiten"], [], "calf"],
  ["Eccentric Heel Drop", "Excentrisch hielzakken", "Op een trede op beide tenen omhoog, dan op het pijnlijke been in 3 tellen je hiel onder de trede laten zakken. Lichte pijn mag. Bij achillespees.", ["Kuiten", "Achillespees"], [], "calf"],
  ["Plantar Fascia Stretch", "Voetzool rekken", "Zittend met je voet op je andere knie, trek je tenen naar je scheen tot je de voetzool voelt rekken.", ["Voetzool"], ["Kuiten"], "calfStretch"],
  ["Towel Scrunch", "Handdoek grijpen", "Zittend met je voet op een handdoek; trek de handdoek met je tenen naar je toe.", ["Voetspieren"], [], "calfStretch"],
  ["Foot Roll", "Voet rollen", "Rol je voetzool rustig over een bal of bevroren flesje, 1–2 minuten.", ["Voetzool"], [], "calfStretch"]
];
KINE_EX.forEach(([n, nl, desc, strong, less, demo]) => { if (!NL[n]) NL[n] = [nl, desc]; if (!MUSCLES[n]) MUSCLES[n] = [strong, less]; });
const KINE_NOTE = "Geen vervanging voor je kinesitherapeut: overleg bij een blessure. Oefen pijnvrij of met hooguit lichte pijn (3 op 10) die binnen een dag wegtrekt. Stop bij scherpe pijn, zwelling of tintelingen.";
const kineScheme = (id, name, note, days) => SCHEMES.push({ id, name, note, days, more: true, kine: true, stay: true });
const kn = (n, sets, reps, rest, mode) => st(n, sets, reps, rest, mode, "kine");
// Each injury is its own subprogram; two phases where that is usual (start gently, then build up).
const KINE_MORE_EX = [
  ["Lateral Hop", "Zijwaarts springen", "Op één been zijwaarts over een lijn springen en stabiel landen, knie boven je voet. Pas als steunen pijnvrij is.", ["Kuiten", "Billen (zijkant heup)"], ["Quadriceps"], "stepUp"],
  ["Tibialis Raise", "Tenen optrekken", "Met je rug tegen de muur, hielen een voet van de muur; trek je tenen zo hoog mogelijk op en laat ze langzaam zakken.", ["Scheenbeen"], [], "calfStretch"],
  ["Decline Squat", "Squat op een schuine plank", "Hielen hoger dan je tenen (schuine plank of schijf onder je hielen); zak langzaam op één of twee benen en kom terug. Bij jumpersknie.", ["Quadriceps", "Patellapees"], ["Billen"], "bwSquat"],
  ["Heel Slide", "Hiel schuiven", "Op je rug, schuif je hiel rustig naar je billen tot je knie zo ver buigt als gaat, en terug. Vroege fase na een knie-operatie.", ["Hamstrings", "Quadriceps"], [], "legCurlLie"]
];
KINE_MORE_EX.forEach(([n, nl, desc, strong, less, demo]) => { if (!NL[n]) NL[n] = [nl, desc]; if (!MUSCLES[n]) MUSCLES[n] = [strong, less]; KINE_EX.push([n, nl, desc, strong, less, demo]); });
const kineOne = ex => [{ name: "Oefeningen", focus: "Dagelijks of om de dag", ex }];
kineScheme("kine-ankle", "Enkelverstuiking", "Na een verzwikte enkel: eerst bewegen, dan kracht, balans en springen.", [
  { name: "Fase 1 (bewegen)", focus: "De eerste weken: beweeglijkheid en lichte kracht", ex: [kn("Ankle Alphabet", "2", "1", "15 s", "bw"), kn("Band Ankle Eversion", "3", "15", "30 s", "bw"), kn("Calf Wall Stretch", "2", "30", "10 s", "time"), kn("Single-Leg Balance", "3", "30", "15 s", "time")] },
  { name: "Fase 2 (kracht en sprong)", focus: "Als stappen pijnvrij is: kracht, balans met ogen dicht en springen", ex: [kn("Single-Leg Calf Raise", "3", "12–15", "45 s", "bw"), kn("Single-Leg Balance", "3", "45", "15 s", "time"), kn("Step-down", "3", "10", "45 s", "bw"), kn("Lateral Hop", "3", "10", "60 s", "bw")] }]);
kineScheme("kine-achilles", "Achillespees", "Achillespeesklachten (tendinopathie): excentrisch versterken, 2× per dag, minstens 12 weken.", kineOne([kn("Eccentric Heel Drop", "3", "15", "45 s", "bw"), ["Seated Calf Raise", "3", "15", "60 s", "kine"], kn("Single-Leg Calf Raise", "3", "10–15", "45 s", "bw"), kn("Calf Wall Stretch", "2", "30", "10 s", "time")]));
kineScheme("kine-heel", "Hielspoor", "Fasciitis plantaris: voetzool rekken en de voet- en kuitspieren versterken, vooral 's ochtends.", kineOne([kn("Plantar Fascia Stretch", "3", "30", "10 s", "time"), kn("Foot Roll", "1", "60–120", "0 s", "time"), kn("Towel Scrunch", "3", "10", "15 s", "bw"), kn("Calf Wall Stretch", "2", "30", "10 s", "time"), kn("Eccentric Heel Drop", "3", "12", "45 s", "bw")]));
kineScheme("kine-shin", "Shin splints", "Scheenbeenvliesontsteking: minder lopen, scheen- en kuitspieren versterken en rustig weer opbouwen.", kineOne([kn("Tibialis Raise", "3", "15–20", "30 s", "bw"), kn("Single-Leg Calf Raise", "3", "12–15", "45 s", "bw"), kn("Towel Scrunch", "3", "10", "15 s", "bw"), kn("Single-Leg Balance", "3", "30", "15 s", "time"), kn("Calf Wall Stretch", "2", "30", "10 s", "time")]));
kineScheme("kine-itb", "Lopersknie (ITB)", "Pijn aan de buitenkant van de knie bij lopen of fietsen: de zijkant van je heup versterken.", kineOne([kn("Clamshell", "3", "15", "30 s", "bw"), kn("Side-Lying Leg Lift", "3", "15", "30 s", "bw"), kn("Single-Leg Bridge", "3", "10", "30 s", "bw"), kn("Step-down", "3", "10", "45 s", "bw"), kn("Figure-4 Stretch", "2", "30", "10 s", "time")]));
kineScheme("kine-patellar", "Jumpersknie", "Patellapeesklachten onder de knieschijf: eerst vasthouden tegen pijn, dan langzaam zwaarder.", [
  { name: "Fase 1 (vasthouden)", focus: "Isometrisch: vermindert de pijn, ook vlak voor het sporten", ex: [kn("Wall Sit", "5", "45", "60 s", "time"), kn("Quad Set", "3", "10", "15 s", "bw")] },
  { name: "Fase 2 (opbouw)", focus: "Langzaam en zwaarder: 3 tellen zakken", ex: [kn("Decline Squat", "3", "10–15", "60 s", "bw"), kn("Step-down", "3", "10", "45 s", "bw"), kn("Single-Leg Bridge", "3", "10", "30 s", "bw")] }]);
kineScheme("kine-pfps", "Knieschijfpijn", "Pijn rond of achter de knieschijf (patellofemoraal): dij en heup versterken.", kineOne([kn("Quad Set", "3", "10", "15 s", "bw"), kn("Straight Leg Raise", "3", "10–12", "30 s", "bw"), kn("Terminal Knee Extension", "3", "15", "30 s", "bw"), kn("Clamshell", "3", "15", "30 s", "bw"), kn("Wall Sit", "3", "20–40", "45 s", "time"), kn("Step-down", "3", "8–10", "45 s", "bw")]));
kineScheme("kine-acl", "Kruisband", "Revalidatie na een kruisbandletsel of -operatie. Volg altijd het schema van je chirurg en kinesitherapeut; dit zijn de gebruikelijke basisoefeningen.", [
  { name: "Fase 1 (vroeg)", focus: "Strekken, buigen en je dij weer aanspannen", ex: [kn("Quad Set", "3", "10", "15 s", "bw"), kn("Straight Leg Raise", "3", "10", "30 s", "bw"), kn("Heel Slide", "3", "10", "15 s", "bw"), kn("Terminal Knee Extension", "3", "15", "30 s", "bw")] },
  { name: "Fase 2 (kracht en balans)", focus: "Als je goed stapt: kracht, controle en balans", ex: [kn("Wall Sit", "3", "30–45", "45 s", "time"), kn("Step-down", "3", "10", "45 s", "bw"), kn("Single-Leg Bridge", "3", "10", "30 s", "bw"), kn("Single-Leg Balance", "3", "30–45", "15 s", "time"), kn("Glute Bridge", "3", "12", "30 s", "bw")] }]);
kineScheme("kine-hamstring", "Hamstring", "Na een verrekte hamstring: eerst bruggetjes, daarna excentrisch tot je weer kan sprinten.", [
  { name: "Fase 1 (bruggetjes)", focus: "Pijnvrij aanspannen en voorzichtig rekken", ex: [kn("Glute Bridge", "3", "12", "30 s", "bw"), kn("Single-Leg Bridge", "3", "8–10", "30 s", "bw"), kn("Hamstring Stretch", "2", "20–30", "10 s", "time")] },
  { name: "Fase 2 (excentrisch)", focus: "Als het pijnvrij is: lengte en kracht, de beste bescherming tegen een nieuwe scheur", ex: [kn("Single-Leg RDL", "3", "8", "45 s", "bw"), kn("Nordic Hamstring Curl", "2", "3–5", "90 s", "bw"), kn("Single-Leg Bridge", "3", "10", "30 s", "bw")] }]);
kineScheme("kine-groin", "Liesblessure", "Lies- en adductorklachten: adductoren versterken met de Copenhagen-oefening en je heup stabiliseren.", kineOne([kn("Adductor Squeeze", "3", "10", "20 s", "bw"), kn("Copenhagen Plank", "3", "10–20", "45 s", "time"), kn("Clamshell", "3", "15", "30 s", "bw"), kn("Side-Lying Leg Lift", "3", "12–15", "30 s", "bw"), kn("Glute Bridge", "3", "12", "30 s", "bw"), kn("90/90 Hip Switch", "2", "8–10", "15 s", "bw")]));
kineScheme("kine-lowback", "Lage rugpijn", "Rugpijn: in beweging blijven, je romp stabiliseren met de McGill-drie en je heupen sterk houden.", kineOne([kn("Cat-Cow", "1", "8–10", "0 s", "bw"), kn("Pelvic Tilt", "2", "10", "15 s", "bw"), kn("Knee-to-Chest Stretch", "2", "30", "10 s", "time"), kn("McGill Curl-up", "3", "5", "20 s", "bw"), kn("Bird Dog", "3", "6–8", "20 s", "bw"), kn("Side Plank (left)", "2", "15–30", "15 s", "time"), kn("Side Plank (right)", "2", "15–30", "15 s", "time"), kn("Glute Bridge", "3", "10–12", "30 s", "bw")]));
kineScheme("kine-neck", "Nekpijn", "Nekpijn en spanning: diepe nekspieren, schouderbladen en bovenrug.", kineOne([kn("Chin Tuck", "3", "10", "15 s", "bw"), kn("Upper Trapezius Stretch", "2", "30", "10 s", "time"), kn("Scapular Squeeze", "3", "10", "15 s", "bw"), kn("Wall Slide", "2", "10", "20 s", "bw"), kn("Thoracic Rotation", "2", "8", "15 s", "bw")]));
kineScheme("kine-shoulder", "Schouder", "Impingement en rotator cuff (bv. bij zwemmen, werpen, tennis of bankdrukken): ruimte maken en de draaiers versterken.", kineOne([kn("Pendulum", "2", "30", "10 s", "time"), kn("Scapular Squeeze", "3", "10", "15 s", "bw"), kn("Band External Rotation", "3", "12–15", "30 s", "bw"), kn("Band Internal Rotation", "3", "12–15", "30 s", "bw"), kn("Prone Y-T-W", "2", "6–8", "30 s", "bw"), kn("Sleeper Stretch", "2", "30", "10 s", "time"), kn("Wall Slide", "2", "10", "20 s", "bw")]));
kineScheme("kine-tennis", "Tenniselleboog", "Pijn aan de buitenkant van de elleboog: de polsstrekkers excentrisch versterken.", kineOne([["Eccentric Wrist Extension", "3", "15", "45 s", "kine"], kn("Wrist Extensor Stretch", "2", "30", "10 s", "time"), kn("Forearm Rotation", "2", "10–15", "30 s", "bw"), kn("Grip Squeeze", "2", "10", "20 s", "bw")]));
kineScheme("kine-golfer", "Golferselleboog", "Pijn aan de binnenkant van de elleboog: de polsbuigers excentrisch versterken.", kineOne([["Eccentric Wrist Flexion", "3", "15", "45 s", "kine"], kn("Wrist Flexor Stretch", "2", "30", "10 s", "time"), kn("Forearm Rotation", "2", "10–15", "30 s", "bw"), kn("Grip Squeeze", "2", "10", "20 s", "bw")]));
kineScheme("kine-posture", "Houding", "Veel zitten: borst open, bovenrug sterk en heupen los, tegen stijfheid in nek en rug.", kineOne([kn("Doorway Pec Stretch", "2", "30–45", "10 s", "time"), kn("Thoracic Extension", "2", "8–10", "15 s", "bw"), kn("Prone Y-T-W", "2", "6–8", "30 s", "bw"), kn("Chin Tuck", "2", "10", "15 s", "bw"), kn("Couch Stretch", "2", "30–45", "10 s", "time")]));
// ---------- Meditation and breathing: its own category, with a breathing pacer ----------
// [name, Dutch name, how-to, demo]
const MIND_EX = [
  ["Box Breathing", "Boxademhaling (4-4-4-4)", "4 tellen in door je neus, 4 tellen vasthouden, 4 tellen uit, 4 tellen leeg. Rustig en gelijkmatig; goed voor focus en kalmte onder druk.", null],
  ["4-7-8 Breathing", "4-7-8-ademhaling", "4 tellen in door je neus, 7 tellen vasthouden, 8 tellen langzaam uit door je mond. Helpt om tot rust te komen en in te slapen.", null],
  ["Coherent Breathing", "Coherente ademhaling", "Ongeveer 5,5 tellen in en 5,5 tellen uit, zonder pauze: zo'n 5 à 6 ademhalingen per minuut. Brengt je hartslag en ademhaling in een rustig ritme.", null],
  ["Physiological Sigh", "Fysiologische zucht", "Adem in door je neus, adem er nog een korte teug bovenop, en adem dan lang en rustig uit door je mond. Een paar keer is genoeg om snel te kalmeren.", null],
  ["Belly Breathing", "Buikademhaling", "Hand op je buik: adem in door je neus zodat je buik (niet je borst) omhoog komt, en adem langer uit dan in.", null],
  ["Extended Exhale", "Lange uitademing (4-8)", "4 tellen in, 8 tellen uit. Een langere uitademing remt je lichaam af; ideaal na een zware training of voor het slapen.", null],
  ["Alternate Nostril Breathing", "Wisselademhaling", "Sluit je rechterneusgat met je duim en adem links in; sluit links, adem rechts uit; adem rechts in, sluit en adem links uit. Rustig en zonder forceren.", null],
  ["Breath Focus Meditation", "Ademfocus (mindfulness)", "Zit rechtop en ontspannen. Richt je aandacht op je ademhaling bij je neus of buik. Dwaal je af, merk het op en keer vriendelijk terug naar je adem.", "butterfly"],
  ["Body Scan", "Bodyscan", "Lig of zit comfortabel. Ga met je aandacht langzaam van je tenen naar je hoofd en merk op wat je voelt, zonder iets te veranderen.", "savasana"],
  ["5-4-3-2-1 Grounding", "5-4-3-2-1-grounding", "Benoem 5 dingen die je ziet, 4 die je voelt, 3 die je hoort, 2 die je ruikt en 1 die je proeft. Haalt je snel uit piekeren of stress.", "butterfly"],
  ["Loving-Kindness Meditation", "Liefdevolle vriendelijkheid", "Wens in stilte jezelf, iemand die je graag ziet, een onbekende en iemand met wie het moeilijk loopt: \"Mag je gelukkig, gezond en rustig zijn.\"", "butterfly"],
  ["Performance Visualization", "Visualisatie voor je prestatie", "Ogen dicht: beleef je training of wedstrijd stap voor stap in je hoofd, met alle details, en zie jezelf rustig en sterk presteren.", "butterfly"],
  ["Walking Meditation", "Wandelmeditatie", "Wandel heel rustig en voel elke stap: hiel, voetzool, tenen. Stem je ademhaling af op je passen.", "inclineWalk"],
  ["Progressive Muscle Relaxation", "Progressieve spierontspanning", "Span telkens één spiergroep 5 seconden aan en laat ze dan 10 seconden helemaal los, van je voeten tot je gezicht.", "savasana"]
];
MIND_EX.forEach(([n, nl, desc]) => { if (!NL[n]) NL[n] = [nl, desc]; if (!MUSCLES[n]) MUSCLES[n] = [["Ontspanning"], []]; });
// Pacer phases: [label, seconds, size of the circle at the end of the phase (0 small, 1 full)]
const BREATH = {
  "Box Breathing": [["In", 4, 1], ["Vast", 4, 1], ["Uit", 4, 0], ["Vast", 4, 0]],
  "4-7-8 Breathing": [["In", 4, 1], ["Vast", 7, 1], ["Uit", 8, 0]],
  "Coherent Breathing": [["In", 5.5, 1], ["Uit", 5.5, 0]],
  "Physiological Sigh": [["In", 2, .75], ["Nog even in", 1, 1], ["Uit", 6, 0]],
  "Belly Breathing": [["In", 4, 1], ["Uit", 6, 0]],
  "Extended Exhale": [["In", 4, 1], ["Uit", 8, 0]],
  "Alternate Nostril Breathing": [["In (links)", 4, 1], ["Vast", 4, 1], ["Uit (rechts)", 6, 0], ["In (rechts)", 4, 1], ["Vast", 4, 1], ["Uit (links)", 6, 0]]
};
const MIND_NOTE = "Word je duizelig of benauwd, adem dan gewoon normaal verder. Houd je adem niet vast als je zwanger bent of hartklachten hebt.";
const mindScheme = (id, name, note, days) => SCHEMES.push({ id, name, note, days, more: true, mind: true, stay: true });
const md = (n, reps) => st(n, "1", reps, "0 s", "time", "mind");
mindScheme("mind-breath", "Ademhaling", "Ademhalingsoefeningen om te kalmeren, te focussen, in te slapen of te herstellen na het sporten. Open \"Voorbeeld en uitleg\": de cirkel ademt met je mee.", [
  { name: "Rust", focus: "Snel kalmeren bij stress of spanning, ±6 min", ex: [md("Physiological Sigh", "60"), md("Extended Exhale", "180"), md("Belly Breathing", "180")] },
  { name: "Focus", focus: "Helder en geconcentreerd, bv. voor werk of een wedstrijd, ±10 min", ex: [md("Box Breathing", "240"), md("Coherent Breathing", "300"), md("Alternate Nostril Breathing", "120")] },
  { name: "Slapen", focus: "In bed, licht uit, ±10 min", ex: [md("4-7-8 Breathing", "120–240"), md("Belly Breathing", "300")] },
  { name: "Na de training", focus: "Je lichaam uit de 'sportstand' halen, ±5 min", ex: [md("Physiological Sigh", "60"), md("Extended Exhale", "240")] }]);
mindScheme("mind-med", "Meditatie", "Verschillende meditaties, van 3 tot 15 minuten. Begin kort en bouw rustig op; elke dag een paar minuten werkt beter dan af en toe lang.", [
  { name: "Ademfocus", focus: "De basis van mindfulness", ex: [md("Breath Focus Meditation", "300–600")] },
  { name: "Bodyscan", focus: "Ontspannen en je lichaam voelen, ideaal op rustdagen", ex: [md("Body Scan", "600–900")] },
  { name: "Grounding", focus: "Snel uit piekeren en terug in het moment", ex: [md("5-4-3-2-1 Grounding", "180–300")] },
  { name: "Vriendelijkheid", focus: "Warmte en minder zelfkritiek", ex: [md("Loving-Kindness Meditation", "600")] },
  { name: "Visualisatie", focus: "Mentale voorbereiding op een training of wedstrijd", ex: [md("Performance Visualization", "300–600")] },
  { name: "Wandelen", focus: "Meditatie in beweging, binnen of buiten", ex: [md("Walking Meditation", "600–1200")] },
  { name: "Ontspanning", focus: "Spanning loslaten, ook goed voor het slapen", ex: [md("Progressive Muscle Relaxation", "600–900")] }]);
mindScheme("mind-routine", "Dagelijkse routines", "Korte vaste momenten op je dag: zo wordt rust een gewoonte.", [
  { name: "Ochtend", focus: "5 minuten om helder te starten", ex: [md("Box Breathing", "120"), md("Breath Focus Meditation", "180")] },
  { name: "Avond", focus: "10 minuten om af te sluiten en beter te slapen", ex: [md("Extended Exhale", "180"), md("Body Scan", "420")] },
  { name: "Voor de wedstrijd", focus: "Rustig, scherp en klaar", ex: [md("Box Breathing", "120"), md("Performance Visualization", "240")] },
  { name: "Stressmoment", focus: "3 minuten als het even te veel wordt", ex: [md("Physiological Sigh", "60"), md("5-4-3-2-1 Grounding", "120")] }]);

