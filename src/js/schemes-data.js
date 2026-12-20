// ---------- Built-in schemes, Dutch names and muscles per exercise ----------
// Exercises: [name, sets, reps, rest, type]
const SCHEMES = [
  { id:"pp2", name:"Push / Pull", note:"2 dagen, 2–3× per week herhalen (bv. ma Push, di Pull, do Push, vr Pull).",
    days:[
      { name:"Push", focus:"Borst, schouders, triceps, voorkant dij", ex:[
        ["Bench Press","4","6–8","2–3 min","push"],["Overhead Press","3","6–8","2 min","push"],
        ["Chest Dip","3","8–12","90 s","push"],["Low-to-High Cable Fly","3","12–15","60 s","push"],
        ["Dumbbell Lateral Raise","3","12–15","60 s","push"],["Skull Crusher","3","8–12","90 s","push"],
        ["One-Arm Dumbbell Overhead Extension","3","10–12","60 s","push"],["Back Squat","3","6–8","2–3 min","legs"]]},
      { name:"Pull", focus:"Rug, achterkant schouders, biceps, hamstrings", ex:[
        ["Lat Pulldown","4","8–10","90 s","pull"],["Seated Cable Row","3","8–12","90 s","pull"],
        ["Straight-Arm Pulldown","3","12–15","60 s","pull"],["Machine Reverse Fly","3","12–15","60 s","pull"],
        ["Upright Row","3","10–12","90 s","pull"],["Preacher Curl","3","8–12","60 s","pull"],
        ["Incline Dumbbell Curl","3","8–12","60 s","pull"],["Romanian Deadlift","3","8–10","2 min","legs"]]}
    ]},
  { id:"ppl", name:"Push / Pull / Legs", note:"3 dagen: 1× per week doorlopen (3 trainingen) of 2× (6 trainingen).",
    days:[
      { name:"Push", focus:"Borst, schouders, triceps", ex:[
        ["Bench Press","4","5–8","2–3 min","push"],["Overhead Press","3","6–10","2 min","push"],
        ["Incline Dumbbell Press","3","8–12","90 s","push"],["Dips","3","8–12","90 s","push"],
        ["Lateral Raise","4","12–15","60 s","push"],["Overhead Triceps Extension","3","10–12","60 s","push"]]},
      { name:"Pull", focus:"Rug, achterkant schouders, biceps", ex:[
        ["Deadlift","3","5","3 min","pull"],["Lat Pulldown","3","8–12","90 s","pull"],
        ["Seated Cable Row","3","8–12","90 s","pull"],["Face Pull","3","12–15","60 s","pull"],
        ["Barbell Curl","3","8–12","60 s","pull"],["Hammer Curl","3","10–12","60 s","pull"]]},
      { name:"Legs", focus:"Voorkant dij, hamstrings, billen, kuiten", ex:[
        ["Back Squat","4","5–8","2–3 min","legs"],["Romanian Deadlift","3","8–10","2 min","legs"],
        ["Leg Press","3","10–12","90 s","legs"],["Leg Curl","3","10–12","60 s","legs"],
        ["Walking Lunge","3","10 / leg","90 s","legs"],["Standing Calf Raise","4","10–15","60 s","legs"]]}
    ]},
  { id:"ul", name:"Upper / Lower", note:"4 dagen: Upper A, Lower A, rust, Upper B, Lower B. Elke upper-dag combineert duwen en trekken.",
    days:[
      { name:"Upper A", focus:"Zwaar horizontaal duwen + trekken", ex:[
        ["Bench Press","4","5–6","2–3 min","push"],["Barbell Row","4","6–8","2 min","pull"],
        ["Overhead Press","3","8–10","2 min","push"],["Lat Pulldown","3","8–12","90 s","pull"],
        ["Triceps Pushdown","2","10–12","60 s","push"],["Barbell Curl","2","10–12","60 s","pull"]]},
      { name:"Lower A", focus:"Nadruk op squat", ex:[
        ["Back Squat","4","5–6","3 min","legs"],["Romanian Deadlift","3","8–10","2 min","legs"],
        ["Leg Press","3","10–12","90 s","legs"],["Standing Calf Raise","4","10–15","60 s","legs"]]},
      { name:"Upper B", focus:"Verticaal duwen + trekken", ex:[
        ["Overhead Press","4","5–6","2–3 min","push"],["Pull-up (added weight)","4","6–8","2 min","pull"],
        ["Incline Dumbbell Press","3","8–12","90 s","push"],["Seated Cable Row","3","8–12","90 s","pull"],
        ["Lateral Raise","3","12–15","60 s","push"],["Face Pull","3","12–15","60 s","pull"]]},
      { name:"Lower B", focus:"Nadruk op heupscharnier (deadlift)", ex:[
        ["Deadlift","3","5","3 min","legs"],["Front Squat","3","6–8","2 min","legs"],
        ["Leg Curl","3","10–12","60 s","legs"],["Walking Lunge","3","10 / leg","90 s","legs"]]}
    ]},
  // A and B hit the same muscles in the same order, each with a different variation (barbell ↔ dumbbell ↔ cable),
  // so A and B can be swapped freely within a week.
  { id:"ppab2", name:"Push / Pull A–B", note:"4 dagen: Push A, Pull A, Push B, Pull B. A en B trainen dezelfde spieren met andere oefeningen, dus je kiest vrij welke je doet.",
    days:[
      { name:"Push A", focus:"Borst · schouders · triceps · voorkant dij", ex:[
        ["Bench Press","4","6–8","2–3 min","push"],["Overhead Press","3","6–8","2 min","push"],
        ["Chest Dip","3","8–12","90 s","push"],["Low-to-High Cable Fly","3","12–15","60 s","push"],
        ["Dumbbell Lateral Raise","3","12–15","60 s","push"],["Skull Crusher","3","8–12","90 s","push"],
        ["Rope Triceps Pushdown","3","10–12","60 s","push"],["Back Squat","3","6–8","2–3 min","legs"]]},
      { name:"Pull A", focus:"Lats · bovenrug · achterkant schouders · biceps · hamstrings", ex:[
        ["Lat Pulldown","4","8–10","90 s","pull"],["Seated Cable Row","3","8–12","90 s","pull"],
        ["Straight-Arm Pulldown","3","12–15","60 s","pull"],["Machine Reverse Fly","3","12–15","60 s","pull"],
        ["Upright Row","3","10–12","90 s","pull"],["Preacher Curl","3","8–12","60 s","pull"],
        ["Cable Curl","3","10–12","60 s","pull"],["Romanian Deadlift","3","8–10","2 min","legs"]]},
      { name:"Push B", focus:"Zelfde spieren als Push A, andere varianten", ex:[
        ["Incline Dumbbell Press","4","8–10","2 min","push"],["Seated Dumbbell Shoulder Press","3","8–10","90 s","push"],
        ["Close-Grip Bench Press","3","8–10","2 min","push"],["High-to-Low Cable Fly","3","12–15","60 s","push"],
        ["Cable Lateral Raise","3","12–15","60 s","push"],["One-Arm Dumbbell Overhead Extension","3","10–12","60 s","push"],
        ["Cable Overhead Triceps Extension","3","10–12","60 s","push"],["Leg Press","3","10–12","90 s","legs"]]},
      { name:"Pull B", focus:"Zelfde spieren als Pull A, andere varianten", ex:[
        ["Close-Grip Lat Pulldown","4","8–10","90 s","pull"],["Single-Arm Cable Row","3","10–12","60 s","pull"],
        ["Dumbbell Pullover","3","10–12","60 s","pull"],["Face Pull","3","12–15","60 s","pull"],
        ["Cable Upright Row","3","10–12","60 s","pull"],["Incline Dumbbell Curl","3","8–12","60 s","pull"],
        ["Rope Hammer Curl","3","10–12","60 s","pull"],["Leg Curl","3","10–12","60 s","legs"]]}
    ]},
  // Core at home: no equipment except an ab wheel. 6th field: "bw" = reps only, "time" = seconds.
  { id:"core", name:"Core", note:"Buik, zij en onderrug, thuis zonder materiaal (alleen je ab roller). 2–4× per week, wissel A en B af.",
    days:[
      { name:"Core A", focus:"Rechte buikspier, zij en onderrug", ex:[
        ["Ab Wheel Rollout","3","8–12","60 s","core","bw"],
        ["Plank","3","30–60","45 s","core","time"],
        ["Side Plank (left)","3","20–45","15 s","core","time"],
        ["Side Plank (right)","3","20–45","45 s","core","time"],
        ["Dead Bug","3","10–16","45 s","core","bw"],
        ["Reverse Crunch","3","10–15","45 s","core","bw"],
        ["Bicycle Crunch","3","20–30","45 s","core","bw"],
        ["Superman","3","20–30","30 s","core","time"]]},
      { name:"Core B", focus:"Zelfde spieren, andere oefeningen", ex:[
        ["Hollow Hold","3","20–40","45 s","core","time"],
        ["V-up","3","8–15","45 s","core","bw"],
        ["Russian Twist","3","20–30","45 s","core","bw"],
        ["Plank Shoulder Tap","3","16–24","45 s","core","bw"],
        ["Lying Leg Raise","3","10–15","45 s","core","bw"],
        ["Flutter Kicks","3","20–40","30 s","core","time"],
        ["Mountain Climber","3","30–45","30 s","core","time"],
        ["Bird Dog","3","10–16","30 s","core","bw"]]},
      { name:"Core C", focus:"Schuin, onderrug en houdingen zonder materiaal", ex:[
        ["Plank Jack","3","30–45","30 s","core","time"],
        ["Hip Dip Plank","3","16–24","45 s","core","bw"],
        ["Scissor Kicks","3","20–40","30 s","core","time"],
        ["Heel Touch","3","20–30","30 s","core","bw"],
        ["Windshield Wipers","3","8–14","45 s","core","bw"],
        ["Reverse Plank","3","20–40","30 s","core","time"],
        ["Superman Pulse","3","20–30","30 s","core","time"],
        ["Hollow Rock","3","10–20","45 s","core","bw"]]},
      { name:"Core D", focus:"Zwaarder en dynamischer: stabiliteit en conditie", ex:[
        ["Plank Up-Down","3","10–16","45 s","core","bw"],
        ["Cross-Body Mountain Climber","3","16–24","30 s","core","bw"],
        ["Toe Touch Crunch","3","12–20","30 s","core","bw"],
        ["Leg Drop","3","8–12","45 s","core","bw"],
        ["Bear Plank Hold","3","20–40","30 s","core","time"],
        ["Inchworm","3","6–10","45 s","core","bw"],
        ["Plank Shoulder Tap","3","16–24","45 s","core","bw"]]}
    ]}
];

// Earlier versions of reworked schemes, with their default exercises per day.
// Only used to carry exercises you added yourself over to the new days.
const OLD_SCHEMES = { ppab: { to: "ppab2", days: [
  ["Bench Press","Overhead Press","Back Squat","Dips"],
  ["Deadlift","Pull-up (added weight)","Barbell Row","Barbell Curl"],
  ["Incline Dumbbell Press","Leg Press","Lateral Raise","Overhead Triceps Extension"],
  ["Lat Pulldown","Seated Cable Row","Leg Curl","Face Pull","Hammer Curl"]
]}, home: { to: "core", days: [
  ["Push-up","Ab Wheel Rollout","Plank","Side Plank (left)","Side Plank (right)"]
]}, pp: { to: "pp2", days: [
  ["Bench Press","Overhead Press","Incline Dumbbell Press","Back Squat","Lateral Raise","Triceps Pushdown"],
  ["Deadlift","Pull-up (added weight)","Barbell Row","Romanian Deadlift","Face Pull","Barbell Curl"]
]}};

// Dutch name + short description per exercise: [nl, beschrijving]
const NL = {
  "Bench Press":["Bankdrukken","Op je rug op een vlakke bank, halter vanaf je borst recht omhoog duwen."],
  "Overhead Press":["Schouderdrukken (staand)","Rechtop staan, halter vanaf je sleutelbeenderen boven je hoofd uitduwen."],
  "Incline Dumbbell Press":["Schuin bankdrukken met dumbbells","Bank schuin omhoog (30–45°), dumbbells vanaf je bovenborst omhoog duwen."],
  "Back Squat":["Squat (halter op de rug)","Halter op je bovenrug, door je knieën zakken tot je dijen horizontaal zijn en weer omhoog."],
  "Front Squat":["Front squat","Halter vóór op je schouders, romp rechtop houden en diep door je knieën zakken."],
  "Lateral Raise":["Zijwaarts heffen","Met een dumbbell in elke hand je armen zijwaarts optillen tot schouderhoogte."],
  "Triceps Pushdown":["Triceps pushdown (kabel)","Aan de kabel, ellebogen tegen je lichaam, de stang of het touw naar beneden duwen."],
  "Overhead Triceps Extension":["Triceps strekken boven het hoofd","Dumbbell of kabel achter je hoofd, armen strekken tot boven je hoofd."],
  "Dips":["Dips","Tussen twee leggers steunen, lichaam laten zakken door je ellebogen te buigen en weer omhoog duwen."],
  "Deadlift":["Deadlift (heffen vanaf de grond)","Halter met rechte rug van de grond tillen tot je rechtop staat."],
  "Romanian Deadlift":["Roemeense deadlift","Benen bijna gestrekt, heupen naar achter duwen en de halter langs je benen laten zakken; voel je hamstrings."],
  "Pull-up (added weight)":["Optrekken (met extra gewicht)","Aan een stang hangen en jezelf optrekken tot je kin erboven is. Noteer het extra gewicht (riem/vest)."],
  "Lat Pulldown":["Lat pulldown (latissimustrek)","Zittend aan de kabel een brede stang naar je bovenborst trekken."],
  "Barbell Row":["Roeien met halter","Voorovergebogen met rechte rug, de halter naar je buik trekken."],
  "Seated Cable Row":["Zittend roeien aan de kabel","Rechtop zitten, handvat naar je buik trekken en schouderbladen samenknijpen."],
  "Face Pull":["Face pull","Touw aan de kabel op ooghoogte naar je gezicht trekken, ellebogen hoog. Goed voor achterkant schouders."],
  "Barbell Curl":["Biceps curl met halter","Staand, halter met onderhandse greep naar je schouders krullen, ellebogen stil."],
  "Hammer Curl":["Hamer curl","Dumbbells met duimen naar boven (neutrale greep) omhoog krullen."],
  "Leg Press":["Beenpers","In de machine de plaat met je voeten wegduwen tot je benen bijna gestrekt zijn."],
  "Leg Curl":["Beencurl (hamstrings)","In de machine je hielen naar je billen buigen."],
  "Walking Lunge":["Wandelende lunges","Grote stap vooruit, achterste knie bijna tot de grond, en zo verder stappen. Gewicht = dumbbells per hand."],
  "Standing Calf Raise":["Kuitheffen (staand)","Op je tenen omhoog komen en langzaam weer zakken, eventueel met de voorvoet op een verhoging."],
  "Chest Dip":["Dips voor de borst","Tussen de leggers steunen, romp licht voorover en ellebogen iets naar buiten; zakken tot je borst rekt en weer omhoog duwen."],
  "Low-to-High Cable Fly":["Cable fly van laag naar hoog","Kabels laag ingesteld, met licht gebogen armen de handgrepen in een boog omhoog en naar elkaar brengen. Vooral bovenkant borst."],
  "High-to-Low Cable Fly":["Cable crossover van hoog naar laag","Kabels hoog ingesteld, met licht gebogen armen de handgrepen in een boog naar beneden en voor je heupen samenbrengen. Vooral onderkant borst."],
  "Dumbbell Lateral Raise":["Zijwaarts heffen met dumbbells","Dumbbell in elke hand, armen licht gebogen zijwaarts optillen tot schouderhoogte."],
  "Cable Lateral Raise":["Zijwaarts heffen aan de kabel","Kabel laag naast je, één arm per keer zijwaarts optillen tot schouderhoogte. De kabel houdt de spanning onderaan."],
  "Skull Crusher":["Skullcrushers (liggend triceps strekken)","Op een bank liggend een EZ-stang of dumbbells naar je voorhoofd laten zakken door alleen je ellebogen te buigen, en weer strekken."],
  "One-Arm Dumbbell Overhead Extension":["Eenarmig triceps strekken boven het hoofd","Eén dumbbell boven je hoofd, achter je hoofd laten zakken en weer uitstrekken. Elleboog wijst naar boven."],
  "Rope Triceps Pushdown":["Triceps pushdown met touw","Touw aan de hoge kabel, ellebogen tegen je lichaam, naar beneden duwen en onderaan het touw uit elkaar trekken."],
  "Cable Overhead Triceps Extension":["Triceps strekken boven het hoofd aan de kabel","Met je rug naar de kabel, touw achter je hoofd en je armen naar voren-boven uitstrekken."],
  "Seated Dumbbell Shoulder Press":["Schouderdrukken met dumbbells (zittend)","Zittend met rugleuning, dumbbells vanaf schouderhoogte boven je hoofd duwen."],
  "Close-Grip Bench Press":["Bankdrukken met smalle greep","Zoals bankdrukken maar met de handen op schouderbreedte; legt meer nadruk op je triceps."],
  "Straight-Arm Pulldown":["Straight-arm pulldown (gestrekte armen)","Aan de hoge kabel met bijna gestrekte armen de stang of het touw in een boog naar je dijen trekken. Voel je lats."],
  "Machine Reverse Fly":["Reverse fly aan de machine","Met je borst tegen het kussen van de pec-deck machine de handgrepen naar achter openen. Traint de achterkant van je schouders."],
  "Upright Row":["Rechtop roeien (upright row)","Halter of EZ-stang langs je lichaam omhoog trekken tot borsthoogte, ellebogen gaan hoger dan je handen."],
  "Cable Upright Row":["Rechtop roeien aan de kabel","Stang aan de lage kabel, langs je lichaam omhoog trekken tot borsthoogte met de ellebogen hoog."],
  "Preacher Curl":["Preacher curl (biceps op de bank)","Bovenarmen op het schuine kussen, EZ-stang of dumbbell omhoog krullen en gecontroleerd laten zakken."],
  "Incline Dumbbell Curl":["Biceps curl op een schuine bank","Achterover op een schuine bank, armen hangen naar beneden, dumbbells omhoog krullen. Geeft een grote rek op je biceps."],
  "Cable Curl":["Biceps curl aan de kabel","Stang aan de lage kabel, met ellebogen stil langs je lichaam omhoog krullen."],
  "Rope Hammer Curl":["Hamer curl met touw aan de kabel","Touw aan de lage kabel, duimen naar boven, omhoog krullen. Traint biceps en onderarmen."],
  "Close-Grip Lat Pulldown":["Lat pulldown met smalle greep","Aan de kabel een V-handvat of smalle greep naar je borst trekken, ellebogen langs je lichaam."],
  "Single-Arm Cable Row":["Eenarmig roeien aan de kabel","Eén handvat aan de kabel, per arm naar je heup trekken met een kleine draai van de romp."],
  "Dumbbell Pullover":["Pullover met dumbbell","Dwars of in de lengte op een bank, één dumbbell met beide handen in een boog van boven je borst naar achter je hoofd en terug."],
  "Push-up":["Opdrukken (pompen)","Handen iets breder dan je schouders, lichaam in een rechte lijn. Zak tot je borst bijna de grond raakt en duw weer omhoog. Te zwaar? Doe ze op je knieën."],
  "Ab Wheel Rollout":["Ab wheel rollout (buikwiel)","Op je knieën met het wiel onder je schouders. Rol langzaam naar voor zonder dat je onderrug doorzakt, en trek jezelf met je buik terug."],
  "Plank":["Plank (horizontaal)","Op je onderarmen en tenen, ellebogen onder je schouders. Hou je lichaam in een rechte lijn en span buik en billen aan."],
  "Side Plank (left)":["Plank zijwaarts links","Op je linkeronderarm, voeten op elkaar. Til je heup op tot je lichaam een rechte lijn vormt en hou vast."],
  "Side Plank (right)":["Plank zijwaarts rechts","Op je rechteronderarm, voeten op elkaar. Til je heup op tot je lichaam een rechte lijn vormt en hou vast."]
};

// Muscle groups per exercise: [strongly worked, less strongly worked]
const MUSCLES = {
  "Bench Press":[["Borst","Triceps","Voorkant schouders"],["Lats (stabiliseren)","Onderarmen"]],
  "Close-Grip Bench Press":[["Triceps","Borst"],["Voorkant schouders"]],
  "Incline Dumbbell Press":[["Bovenkant borst","Voorkant schouders"],["Triceps","Zijkant schouders"]],
  "Chest Dip":[["Onderkant borst","Triceps"],["Voorkant schouders","Buikspieren (stabiliseren)"]],
  "Dips":[["Triceps","Onderkant borst"],["Voorkant schouders"]],
  "Low-to-High Cable Fly":[["Bovenkant borst"],["Voorkant schouders","Biceps (stabiliseren)"]],
  "High-to-Low Cable Fly":[["Onderkant borst","Middelste borst"],["Voorkant schouders"]],
  "Push-up":[["Borst","Triceps"],["Voorkant schouders","Buikspieren","Serratus (zijkant ribben)"]],
  "Overhead Press":[["Voorkant schouders","Triceps"],["Zijkant schouders","Bovenkant borst","Buikspieren","Billen (stabiliseren)"]],
  "Seated Dumbbell Shoulder Press":[["Voorkant schouders","Zijkant schouders"],["Triceps","Bovenkant borst"]],
  "Lateral Raise":[["Zijkant schouders"],["Trapezius (bovenste deel)","Voorkant schouders"]],
  "Dumbbell Lateral Raise":[["Zijkant schouders"],["Trapezius (bovenste deel)","Voorkant schouders"]],
  "Cable Lateral Raise":[["Zijkant schouders"],["Trapezius (bovenste deel)"]],
  "Triceps Pushdown":[["Triceps"],["Onderarmen"]],
  "Rope Triceps Pushdown":[["Triceps (vooral buitenste kop)"],["Onderarmen"]],
  "Overhead Triceps Extension":[["Triceps (vooral lange kop)"],["Buikspieren (stabiliseren)"]],
  "Cable Overhead Triceps Extension":[["Triceps (vooral lange kop)"],["Buikspieren (stabiliseren)"]],
  "One-Arm Dumbbell Overhead Extension":[["Triceps (vooral lange kop)"],["Schouders (stabiliseren)","Buikspieren"]],
  "Skull Crusher":[["Triceps (lange en binnenste kop)"],["Onderarmen"]],
  "Pull-up (added weight)":[["Lats (brede rugspier)","Biceps"],["Bovenrug","Achterkant schouders","Onderarmen","Buikspieren"]],
  "Lat Pulldown":[["Lats (brede rugspier)"],["Biceps","Bovenrug","Achterkant schouders"]],
  "Close-Grip Lat Pulldown":[["Lats (onderste deel)","Biceps"],["Bovenrug","Onderarmen"]],
  "Straight-Arm Pulldown":[["Lats (brede rugspier)"],["Triceps (lange kop)","Buikspieren","Achterkant schouders"]],
  "Dumbbell Pullover":[["Lats","Borst"],["Triceps (lange kop)","Serratus (zijkant ribben)"]],
  "Barbell Row":[["Bovenrug","Lats"],["Achterkant schouders","Biceps","Onderrug","Hamstrings (stabiliseren)"]],
  "Seated Cable Row":[["Bovenrug (rhomboïden, middelste trapezius)","Lats"],["Biceps","Achterkant schouders"]],
  "Single-Arm Cable Row":[["Lats","Bovenrug"],["Biceps","Schuine buikspieren (tegen draaien)"]],
  "Face Pull":[["Achterkant schouders","Bovenrug"],["Rotatorenmanchet (schoudergewricht)","Trapezius"]],
  "Machine Reverse Fly":[["Achterkant schouders"],["Bovenrug (rhomboïden, middelste trapezius)"]],
  "Upright Row":[["Zijkant schouders","Trapezius (bovenste deel)"],["Voorkant schouders","Biceps","Onderarmen"]],
  "Cable Upright Row":[["Zijkant schouders","Trapezius (bovenste deel)"],["Voorkant schouders","Biceps"]],
  "Barbell Curl":[["Biceps"],["Onderarmen","Brachialis (onder de biceps)"]],
  "Preacher Curl":[["Biceps (vooral korte kop)","Brachialis (onder de biceps)"],["Onderarmen"]],
  "Incline Dumbbell Curl":[["Biceps (vooral lange kop)"],["Brachialis","Onderarmen"]],
  "Cable Curl":[["Biceps"],["Brachialis","Onderarmen"]],
  "Hammer Curl":[["Brachialis (onder de biceps)","Onderarmen (brachioradialis)"],["Biceps"]],
  "Rope Hammer Curl":[["Brachialis (onder de biceps)","Onderarmen (brachioradialis)"],["Biceps"]],
  "Deadlift":[["Billen","Hamstrings","Onderrug"],["Quadriceps","Trapezius","Lats","Onderarmen (grip)","Buikspieren"]],
  "Romanian Deadlift":[["Hamstrings","Billen"],["Onderrug","Bovenrug (stabiliseren)","Onderarmen (grip)"]],
  "Back Squat":[["Quadriceps (voorkant dij)","Billen"],["Adductoren (binnenkant dij)","Hamstrings","Onderrug","Buikspieren"]],
  "Front Squat":[["Quadriceps (voorkant dij)"],["Billen","Bovenrug","Buikspieren"]],
  "Leg Press":[["Quadriceps (voorkant dij)","Billen"],["Hamstrings","Adductoren"]],
  "Leg Curl":[["Hamstrings"],["Kuiten"]],
  "Walking Lunge":[["Quadriceps","Billen"],["Hamstrings","Adductoren","Kuiten","Buikspieren (evenwicht)"]],
  "Standing Calf Raise":[["Kuiten"],["Voeten en enkels (stabiliseren)"]],
  "Ab Wheel Rollout":[["Buikspieren (rechte buikspier)"],["Lats","Schuine buikspieren","Schouders","Heupbuigers"]],
  "Plank":[["Buikspieren (rechte en diepe buikspier)"],["Schouders","Billen","Onderrug"]],
  "Side Plank (left)":[["Schuine buikspieren links"],["Billen (zijkant heup)","Schouders","Diepe buikspieren"]],
  "Side Plank (right)":[["Schuine buikspieren rechts"],["Billen (zijkant heup)","Schouders","Diepe buikspieren"]]
};

