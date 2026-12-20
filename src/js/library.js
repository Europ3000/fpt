// ---------- Exercise library (extra exercises you can add) ----------
// [name, type, mode, startKg, sets, reps, rest, Dutch name, how-to, strongly worked, less strongly worked]
const LIB = [
  ["Machine Chest Press","push","",30,"3","8–12","90 s","Borstpers aan de machine","Rug tegen het kussen, handgrepen op borsthoogte en naar voor duwen tot je armen bijna gestrekt zijn.",["Borst","Triceps"],["Voorkant schouders"]],
  ["Pec Deck Fly","push","",30,"3","12–15","60 s","Vlinder (pec deck)","Zittend de armen in een boog voor je borst samenbrengen en gecontroleerd terug openen.",["Borst"],["Voorkant schouders"]],
  ["Dumbbell Bench Press","push","",16,"3","8–12","2 min","Bankdrukken met dumbbells","Op een vlakke bank twee dumbbells vanaf je borst omhoog duwen; meer bewegingsvrijheid dan met een halter.",["Borst","Triceps"],["Voorkant schouders"]],
  ["Incline Barbell Bench Press","push","",30,"3","6–10","2 min","Schuin bankdrukken met halter","Bank op 30–45°, halter naar je bovenborst laten zakken en weer omhoog duwen.",["Bovenkant borst","Voorkant schouders"],["Triceps"]],
  ["Decline Bench Press","push","",35,"3","8–10","2 min","Bankdrukken op een dalende bank","Hoofd lager dan je heupen, halter naar je onderborst laten zakken en omhoog duwen.",["Onderkant borst","Triceps"],["Voorkant schouders"]],
  ["Dumbbell Fly","push","",8,"3","10–15","60 s","Vlinders met dumbbells","Op een bank met licht gebogen armen de dumbbells in een boog openen tot je borst rekt, en terug samenbrengen.",["Borst"],["Voorkant schouders"]],
  ["Smith Machine Incline Press","push","",20,"3","8–12","90 s","Schuin drukken in de Smith-machine","Schuine bank in de Smith-machine, stang naar je bovenborst en weer omhoog. Noteer het gewicht zonder de stang.",["Bovenkant borst","Voorkant schouders"],["Triceps"]],
  ["Arnold Press","push","",10,"3","8–12","90 s","Arnold press","Zittend, dumbbells met handpalmen naar je toe; draai ze naar buiten terwijl je ze boven je hoofd duwt.",["Voorkant schouders","Zijkant schouders"],["Triceps"]],
  ["Machine Shoulder Press","push","",25,"3","8–12","90 s","Schouderdrukken aan de machine","Zittend de handgrepen vanaf schouderhoogte omhoog duwen.",["Voorkant schouders","Triceps"],["Zijkant schouders"]],
  ["Landmine Press","push","",10,"3","8–12","90 s","Landmine press","Eén uiteinde van een halter in een hoek; het andere uiteinde vanaf je schouder schuin omhoog duwen. Noteer de schijven.",["Voorkant schouders","Bovenkant borst"],["Triceps","Buikspieren"]],
  ["Front Raise","push","",6,"3","10–15","60 s","Voorwaarts heffen","Dumbbells met gestrekte armen voor je optillen tot schouderhoogte.",["Voorkant schouders"],["Bovenkant borst"]],
  ["Cable Triceps Kickback","push","",5,"3","12–15","45 s","Triceps kickback aan de kabel","Voorovergebogen, bovenarm langs je lichaam, onderarm naar achter strekken.",["Triceps"],["Achterkant schouders"]],
  ["Bench Dip","push","bw",0,"3","10–15","60 s","Dips op een bank","Handen achter je op een bank, laat je zakken door je ellebogen te buigen en duw weer omhoog.",["Triceps"],["Voorkant schouders","Borst"]],
  ["Close-Grip Push-up","push","bw",0,"3","8–15","60 s","Opdrukken met smalle handen","Handen onder je borst, ellebogen langs je lichaam; extra werk voor je triceps.",["Triceps","Borst"],["Voorkant schouders","Buikspieren"]],
  ["Pike Push-up","push","bw",0,"3","6–12","60 s","Pike push-up (schouderpompen)","Billen hoog in een omgekeerde V, hoofd naar de grond zakken tussen je handen en terug duwen.",["Voorkant schouders","Triceps"],["Bovenkant borst"]],
  ["Chin-up","pull","bw",0,"3","5–10","2 min","Optrekken met onderhandse greep","Handpalmen naar je toe op schouderbreedte, jezelf optrekken tot je kin boven de stang.",["Lats","Biceps"],["Bovenrug","Onderarmen"]],
  ["Assisted Pull-up","pull","",30,"3","8–12","90 s","Optrekken met hulp (machine)","Knieën op het platform dat je helpt; hoe hoger het gewicht, hoe makkelijker. Doel: minder hulp.",["Lats","Biceps"],["Bovenrug","Achterkant schouders"]],
  ["T-Bar Row","pull","",20,"3","8–10","2 min","T-bar roeien","Voorovergebogen met rechte rug de T-bar naar je borst trekken. Noteer de schijven.",["Bovenrug","Lats"],["Biceps","Achterkant schouders","Onderrug"]],
  ["Chest-Supported Dumbbell Row","pull","",14,"3","8–12","90 s","Roeien met dumbbells op een schuine bank","Met je borst op een schuine bank de dumbbells naar je heupen trekken; ontziet je onderrug.",["Bovenrug","Lats"],["Achterkant schouders","Biceps"]],
  ["Single-Arm Dumbbell Row","pull","",16,"3","8–12","60 s","Eenarmig roeien met dumbbell","Knie en hand op een bank, met de andere hand de dumbbell naar je heup trekken.",["Lats","Bovenrug"],["Biceps","Achterkant schouders"]],
  ["Machine Row","pull","",35,"3","10–12","90 s","Roeien aan de machine","Borst tegen het kussen, handgrepen naar je toe trekken en schouderbladen samenknijpen.",["Bovenrug","Lats"],["Biceps","Achterkant schouders"]],
  ["Inverted Row","pull","bw",0,"3","8–12","60 s","Omgekeerd roeien","Onder een lage stang hangen met je lichaam recht en je borst naar de stang trekken.",["Bovenrug","Lats"],["Biceps","Buikspieren"]],
  ["Rack Pull","pull","",60,"3","5–8","2–3 min","Rack pull (deadlift vanaf kniehoogte)","Zoals een deadlift, maar de halter start op de steunen net onder je knieën.",["Onderrug","Trapezius","Billen"],["Hamstrings","Lats","Onderarmen"]],
  ["Dumbbell Shrug","pull","",20,"3","10–15","60 s","Schouders ophalen met dumbbells","Dumbbells langs je lichaam, schouders recht omhoog naar je oren trekken en even vasthouden.",["Trapezius"],["Onderarmen"]],
  ["Reverse Cable Fly","pull","",5,"3","12–15","60 s","Reverse fly aan de kabel","Kabels gekruist op schouderhoogte, armen in een boog naar buiten openen.",["Achterkant schouders"],["Bovenrug"]],
  ["Bent-Over Dumbbell Reverse Fly","pull","",6,"3","12–15","60 s","Voorovergebogen reverse fly","Voorovergebogen met rechte rug de dumbbells zijwaarts optillen.",["Achterkant schouders"],["Bovenrug","Trapezius"]],
  ["EZ-Bar Curl","pull","",15,"3","8–12","60 s","Biceps curl met EZ-stang","Met de gebogen stang omhoog krullen; prettiger voor je polsen dan een rechte stang.",["Biceps"],["Onderarmen","Brachialis"]],
  ["Concentration Curl","pull","",8,"3","10–12","60 s","Concentratiecurl","Zittend, elleboog tegen de binnenkant van je dij, één dumbbell omhoog krullen.",["Biceps"],["Brachialis"]],
  ["Spider Curl","pull","",6,"3","10–12","60 s","Spider curl","Met je borst op een schuine bank, armen hangen naar beneden, dumbbells omhoog krullen.",["Biceps (vooral korte kop)"],["Brachialis"]],
  ["Bayesian Cable Curl","pull","",5,"3","10–12","60 s","Bayesian curl aan de kabel","Met je rug naar de lage kabel, arm iets achter je lichaam, omhoog krullen. Grote rek op je biceps.",["Biceps (vooral lange kop)"],["Brachialis"]],
  ["Reverse Curl","pull","",15,"3","10–12","60 s","Curl met bovenhandse greep","Handpalmen naar beneden de stang omhoog krullen.",["Onderarmen (brachioradialis)","Brachialis"],["Biceps"]],
  ["Wrist Curl","pull","",10,"3","12–20","45 s","Polscurl","Onderarmen op je dijen, alleen je polsen omhoog buigen.",["Onderarmen"],[]],
  ["Goblet Squat","legs","",16,"3","8–12","90 s","Goblet squat","Eén dumbbell tegen je borst, diep door je knieën zakken met rechte rug.",["Quadriceps","Billen"],["Adductoren","Buikspieren","Bovenrug"]],
  ["Hack Squat","legs","",40,"3","8–12","2 min","Hack squat (machine)","Schouders onder de kussens, diep zakken en weer omhoog duwen. Noteer de schijven.",["Quadriceps"],["Billen","Adductoren"]],
  ["Bulgarian Split Squat","legs","",8,"3","8–10 / been","90 s","Bulgaarse split squat","Achterste voet op een bank, met het voorste been diep zakken. Gewicht = één dumbbell per hand.",["Quadriceps","Billen"],["Adductoren","Hamstrings","Buikspieren (evenwicht)"]],
  ["Leg Extension","legs","",30,"3","12–15","60 s","Beenstrekken (leg extension)","Zittend je onderbenen strekken tegen het kussen.",["Quadriceps"],[]],
  ["Lying Leg Curl","legs","",25,"3","10–12","60 s","Liggende beencurl","Op je buik liggend je hielen naar je billen trekken.",["Hamstrings"],["Kuiten"]],
  ["Hip Thrust","legs","",40,"3","8–12","90 s","Hip thrust","Bovenrug tegen een bank, halter op je heupen, heupen omhoog duwen tot je lichaam recht is.",["Billen"],["Hamstrings","Quadriceps"]],
  ["Glute Bridge","legs","bw",0,"3","12–20","45 s","Bilbrug","Op je rug, voeten plat, heupen omhoog duwen en je billen aanspannen.",["Billen"],["Hamstrings","Onderrug"]],
  ["Cable Pull-Through","legs","",20,"3","12–15","60 s","Cable pull-through","Met je rug naar de lage kabel, touw tussen je benen; heupen naar achter en weer naar voor duwen.",["Billen","Hamstrings"],["Onderrug"]],
  ["Sumo Deadlift","legs","",60,"3","5–8","2–3 min","Sumo deadlift","Brede stand, handen binnen je knieën, halter met rechte rug van de grond tillen.",["Billen","Quadriceps","Adductoren"],["Hamstrings","Onderrug","Trapezius"]],
  ["Step-up","legs","",8,"3","10 / been","60 s","Step-up","Met één voet op een bank of kist stappen en jezelf omhoog duwen. Gewicht = per hand.",["Quadriceps","Billen"],["Hamstrings","Kuiten"]],
  ["Seated Calf Raise","legs","",20,"4","12–15","45 s","Kuitheffen (zittend)","Zittend met de knieën onder het kussen op je tenen omhoog komen. Traint vooral de diepe kuitspier.",["Kuiten"],[]],
  ["Hip Adduction Machine","legs","",30,"3","12–15","45 s","Adductoren-machine","Zittend je benen tegen de kussens naar binnen duwen.",["Adductoren"],[]],
  ["Hip Abduction Machine","legs","",30,"3","12–15","45 s","Abductoren-machine","Zittend je benen tegen de kussens naar buiten duwen.",["Billen (zijkant heup)"],[]],
  ["Nordic Hamstring Curl","legs","bw",0,"3","4–8","90 s","Nordic hamstring curl","Geknield met je hielen vast, langzaam naar voor zakken met een recht lichaam.",["Hamstrings"],["Billen","Kuiten"]],
  ["Bodyweight Squat","legs","bw",0,"3","15–25","45 s","Squat zonder gewicht","Voeten op schouderbreedte, diep door je knieën zakken met rechte rug en weer omhoog.",["Quadriceps","Billen"],["Adductoren","Hamstrings"]],
  ["Bodyweight Lunge","legs","bw",0,"3","10–15 / been","45 s","Uitvalspas zonder gewicht","Grote stap vooruit, achterste knie bijna tot de grond en weer terug.",["Quadriceps","Billen"],["Hamstrings","Kuiten"]],
  ["Wall Sit","legs","time",0,"3","30–60","45 s","Muurzit","Met je rug tegen de muur zitten alsof er een stoel staat, knieën op 90°.",["Quadriceps"],["Billen","Adductoren"]],
  ["Hanging Leg Raise","core","bw",0,"3","8–15","60 s","Benen heffen in hang","Aan een stang hangen en je benen gestrekt of gebogen optillen zonder te zwaaien.",["Buikspieren"],["Heupbuigers","Onderarmen (grip)"]],
  ["Cable Crunch","core","",25,"3","12–15","45 s","Crunch aan de kabel","Geknield met het touw bij je hoofd, je romp naar beneden oprollen.",["Buikspieren"],["Schuine buikspieren"]],
  ["Crunch","core","bw",0,"3","15–25","45 s","Crunch","Op je rug, knieën gebogen, schouders van de grond oprollen.",["Buikspieren"],[]],
  ["Russian Twist","core","bw",0,"3","20–30","45 s","Russian twist","Zittend met je voeten van de grond, romp van links naar rechts draaien.",["Schuine buikspieren"],["Buikspieren","Heupbuigers"]],
  ["Dead Bug","core","bw",0,"3","10–16","45 s","Dead bug","Op je rug, armen en benen omhoog; tegengestelde arm en been langzaam laten zakken met je onderrug tegen de grond.",["Buikspieren (rechte en diepe buikspier)"],["Heupbuigers"]],
  ["Mountain Climber","core","time",0,"3","30–45","30 s","Mountain climber","In opdrukhouding snel je knieën om de beurt naar je borst trekken.",["Buikspieren"],["Schouders","Heupbuigers","Quadriceps"]],
  ["Pallof Press","core","",10,"3","10–12 / kant","45 s","Pallof press","Zijwaarts naast de kabel, handgreep voor je borst uitduwen zonder dat je romp meedraait.",["Schuine buikspieren","Buikspieren"],["Billen (stabiliseren)"]],
  ["Hollow Hold","core","time",0,"3","20–40","45 s","Hollow hold","Op je rug, armen en benen gestrekt een beetje van de grond, onderrug tegen de grond houden.",["Buikspieren"],["Heupbuigers"]],
  ["Bird Dog","core","bw",0,"3","10–16","30 s","Bird dog","Op handen en knieën tegengestelde arm en been strekken en even vasthouden.",["Onderrug","Buikspieren (diepe buikspier)"],["Billen","Schouders"]],
  ["Back Extension","core","",0,"3","12–15","60 s","Rugstrekken (hyperextension)","In de rugstrekbank je romp laten zakken en weer omhoog tot je lichaam recht is.",["Onderrug","Billen"],["Hamstrings"]],
  ["Farmer's Walk","core","time",0,"3","30–45","60 s","Farmer's walk","Zware dumbbells in elke hand en rechtop wandelen. Noteer de seconden.",["Onderarmen (grip)","Trapezius"],["Buikspieren","Billen","Kuiten"]],
  ["Burpee","core","bw",0,"3","8–15","60 s","Burpee","Hurken, voeten naar achter springen, opdrukken, terugspringen en omhoog springen.",["Quadriceps","Borst"],["Schouders","Buikspieren","Kuiten"]],
  ["Superman","core","time",0,"3","20–30","30 s","Superman","Op je buik liggend armen en benen tegelijk optillen en vasthouden.",["Onderrug"],["Billen","Achterkant schouders"]],
  ["Plank Jack","core","time",0,"3","30–45","30 s","Plank jacks","In plankhouding je voeten open en dicht springen zoals bij een jumping jack, zonder dat je heupen zakken.",["Buikspieren","Schouders"],["Billen (zijkant heup)","Borst"]],
  ["Plank Up-Down","core","bw",0,"3","10–16","45 s","Plank op- en neerwaarts","Vanuit een plank om de beurt op je handen duwen en weer terug op je onderarmen zakken, heupen zo stil mogelijk.",["Buikspieren","Triceps"],["Schouders","Borst"]],
  ["Reverse Plank","core","time",0,"3","20–40","30 s","Omgekeerde plank","Zittend met je handen achter je, duw je heupen omhoog tot je lichaam een rechte lijn vormt en houd vast.",["Onderrug","Billen"],["Hamstrings","Achterkant schouders","Triceps"]],
  ["Scissor Kicks","core","time",0,"3","20–40","30 s","Schaarbeweging","Op je rug, benen gestrekt net boven de grond, kruis ze om de beurt over elkaar. Onderrug blijft tegen de grond.",["Buikspieren"],["Heupbuigers","Adductoren"]],
  ["Heel Touch","core","bw",0,"3","20–30","30 s","Hielen aantikken","Op je rug met gebogen knieën, kantel je romp zijwaarts en tik met je hand je hiel aan, links en rechts.",["Schuine buikspieren"],["Buikspieren"]],
  ["Toe Touch Crunch","core","bw",0,"3","12–20","30 s","Teen-aantik crunch","Op je rug met benen recht omhoog, reik met je handen naar je tenen en rol je schouders van de grond.",["Buikspieren"],["Hamstrings"]],
  ["Hollow Rock","core","bw",0,"3","10–20","45 s","Hollow rock","Houd de hollow-houding aan en wieg zacht heen en weer als een schommelstoel, zonder de spanning te verliezen.",["Buikspieren"],["Heupbuigers","Quadriceps"]],
  ["Windshield Wipers","core","bw",0,"3","8–14","45 s","Ruitenwissers","Op je rug, armen opzij, benen recht omhoog; laat je benen gecontroleerd naar links en rechts zakken. Doe het gebogen als het te zwaar is.",["Schuine buikspieren","Buikspieren"],["Heupbuigers","Onderrug"]],
  ["Hip Dip Plank","core","bw",0,"3","16–24","45 s","Plank met heupdraai","In onderarmplank draai je je heupen om de beurt naar links en rechts tot vlak boven de grond.",["Schuine buikspieren"],["Buikspieren","Onderrug"]],
  ["Leg Drop","core","bw",0,"3","8–12","45 s","Beenzakkers","Op je rug, benen recht omhoog; laat ze langzaam zakken tot net boven de grond en breng ze weer omhoog.",["Buikspieren"],["Heupbuigers"]],
  ["Bear Plank Hold","core","time",0,"3","20–40","30 s","Berenplank","Op handen en tenen met je knieën net boven de grond, rug vlak; houd vast en adem rustig door.",["Buikspieren","Quadriceps"],["Schouders","Heupbuigers"]],
  ["Cross-Body Mountain Climber","core","bw",0,"3","16–24","30 s","Mountain climber kruislings","In opdrukhouding trek je je knie schuin naar je tegenovergestelde elleboog, links en rechts.",["Schuine buikspieren","Buikspieren"],["Schouders","Heupbuigers"]],
  ["Inchworm","core","bw",0,"3","6–10","45 s","Inchworm","Sta rechtop, buig voorover, loop met je handen naar een plank en loop weer terug. Benen zo gestrekt mogelijk.",["Hamstrings","Buikspieren"],["Schouders","Kuiten"]],
  ["Superman Pulse","core","time",0,"3","20–30","30 s","Superman met pulsen","Op je buik, armen en benen van de grond; maak korte, kleine bewegingen omhoog.",["Onderrug"],["Billen","Achterkant schouders"]],
  ["Jump Squat","legs","bw",0,"3","8–15","60 s","Squatsprong","Zak in een squat en spring explosief omhoog; land zacht en meteen weer door je knieën.",["Quadriceps","Billen"],["Kuiten","Hamstrings"]],
  ["Reverse Lunge","legs","bw",0,"3","10–12 / been","45 s","Achterwaartse uitvalspas","Stap met één been naar achter en zak tot beide knieën op 90°; duw jezelf terug omhoog. Vriendelijker voor je knieën dan voorwaarts.",["Quadriceps","Billen"],["Hamstrings","Kuiten"]],
  ["Side Lunge","legs","bw",0,"3","8–12 / kant","45 s","Zijwaartse uitvalspas","Stap breed opzij, zak door dat been met het andere been gestrekt en duw jezelf terug naar het midden.",["Billen","Adductoren"],["Quadriceps","Hamstrings"]],
  ["Cossack Squat","legs","bw",0,"3","6–10 / kant","60 s","Kozakkensquat","In brede stand zak je diep door één been terwijl het andere been gestrekt blijft met de teen omhoog; wissel van kant.",["Adductoren","Billen","Quadriceps"],["Hamstrings"]],
  ["Squat Pulse","legs","time",0,"3","30–45","45 s","Squat met pulsen","Blijf in het onderste deel van een squat en veer korte stukjes op en neer. Houd je borst hoog.",["Quadriceps","Billen"],["Adductoren"]],
  ["Single-Leg Glute Bridge","legs","bw",0,"3","8–12 / been","45 s","Bilbrug op één been","Op je rug, één been gestrekt in de lucht, duw je heupen omhoog met het andere been en span je bil aan.",["Billen"],["Hamstrings","Onderrug"]],
  ["Single-Leg Romanian Deadlift","legs","bw",0,"3","8–10 / been","60 s","Eenbenige Roemeense deadlift","Sta op één been, buig vanuit je heup naar voor terwijl het andere been naar achter gaat; rug recht, daarna weer omhoog.",["Hamstrings","Billen"],["Onderrug","Buikspieren (evenwicht)"]],
  ["Calf Raise","legs","bw",0,"3","15–25","30 s","Kuitheffen","Sta op je tenen, kom zo hoog mogelijk omhoog en zak langzaam terug. Doe het op een traptrede voor meer bereik.",["Kuiten"],[]],
  ["Skater Jump","legs","bw",0,"3","12–20","45 s","Schaatssprong","Spring zijwaarts van je ene been naar het andere en land zacht met een lichte buiging, zoals een schaatser.",["Billen (zijkant heup)","Quadriceps"],["Kuiten","Adductoren"]],
  ["Star Jump","legs","time",0,"3","20–30","30 s","Sterspringen","Hurk en spring explosief omhoog met armen en benen wijd als een ster; land zacht.",["Quadriceps","Billen"],["Schouders","Kuiten"]],
  ["Diamond Push-up","push","bw",0,"3","6–12","60 s","Diamant-opdrukken","Handen vlak onder je borst met duimen en wijsvingers tegen elkaar; zak langzaam en duw weer omhoog. Extra triceps.",["Triceps","Borst"],["Voorkant schouders"]],
  ["Wide Push-up","push","bw",0,"3","8–15","60 s","Brede opdrukken","Handen breder dan je schouders; zak met je borst tussen je handen en duw omhoog.",["Borst"],["Voorkant schouders","Triceps"]],
  ["Hindu Push-up","push","bw",0,"3","6–10","60 s","Hindu push-up","Begin in een omgekeerde V, zwaai je borst vlak langs de grond naar voor en strek je armen; zwaai terug.",["Voorkant schouders","Borst"],["Triceps","Buikspieren"]],
  ["Knee Push-up","push","bw",0,"3","10–20","45 s","Opdrukken op je knieën","Knieën op de grond, rug en heupen in een rechte lijn; zak met je borst naar de grond en duw omhoog. Voor beginners of als opwarmer.",["Borst","Triceps"],["Voorkant schouders"]],
  ["Prone Y Raise","pull","bw",0,"3","10–15","30 s","Y-heffen op je buik","Op je buik, armen schuin voor je in een Y; til ze zonder je nek te belasten en knijp je schouderbladen samen.",["Bovenrug","Achterkant schouders"],["Trapezius"]]
];
LIB.forEach(([n, , , kg, , , , nl, desc, strong, less]) => {
  if (!NL[n]) NL[n] = [nl, desc];
  if (!MUSCLES[n]) MUSCLES[n] = [strong, less];
  if (START_KG[n] == null && kg != null) START_KG[n] = kg;
});

// Bar weight for the plate calculator (kg). Exercises not listed use dumbbells, cables or machines.
const BAR = { "Bench Press":20, "Close-Grip Bench Press":20, "Incline Barbell Bench Press":20, "Decline Bench Press":20, "Overhead Press":20,
  "Barbell Row":20, "Deadlift":20, "Romanian Deadlift":20, "Sumo Deadlift":20, "Rack Pull":20, "Back Squat":20, "Front Squat":20,
  "Hip Thrust":20, "Barbell Curl":20, "Skull Crusher":10, "Preacher Curl":10, "EZ-Bar Curl":10, "Upright Row":10, "Reverse Curl":10 };
function platesText(name, kgW){
  if (!BAR[name] || !(kgW > 0)) return "";
  if (isLb()){
    const barLb = BAR[name] === 20 ? 45 : 25, w = toU(kgW);
    if (w < barLb) return `Lichter dan de stang (${barLb} lb).`;
    let side = (w - barLb) / 2; const out = [];
    for (const pl of [45, 35, 25, 10, 5, 2.5]) while (side >= pl - 1e-9){ out.push(pl); side -= pl; }
    return `Per kant: ${out.length ? out.map(fmt).join(" + ") : "geen schijven"} · stang ${barLb} lb${side > 0.01 ? ` (+${fmt(Math.round(side * 100) / 100)} lb past niet exact)` : ""}`;
  }
  const bar = BAR[name], w = kgW;
  if (w < bar) return `Lichter dan de stang (${bar} kg).`;
  let side = (w - bar) / 2; const out = [];
  for (const p of [25, 20, 15, 10, 5, 2.5, 1.25]) while (side >= p - 1e-9){ out.push(p); side -= p; }
  const txt = out.length ? out.map(fmt).join(" + ") : "geen schijven";
  return `Per kant: ${txt} · stang ${bar} kg${side > 0.01 ? ` (+${fmt(Math.round(side * 100) / 100)} kg past niet exact)` : ""}`;
}

