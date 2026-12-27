// ---------- Kinetherapie (physiotherapy): the exercises and the rehab programs per injury, in phases ----------
// The phase card (goals, pain score, moving on to the next phase) is in kine-phases.js.
// [name, Dutch name, how-to, muscles strong, less, demo]
const KINE_EX = [
  ["Pelvic Tilt", "Bekken kantelen", "Op je rug met gebogen knieën. Duw je onderrug zacht tegen de grond door je bekken te kantelen, houd 3 tellen vast en ontspan.", ["Buikspieren (diepe buikspier)"], ["Onderrug"], "pelvicTilt"],
  ["McGill Curl-up", "McGill curl-up", "Op je rug, één knie gebogen, handen onder je onderrug. Til hoofd en schouders een paar centimeter op zonder je rug te buigen, houd 8–10 tellen vast.", ["Buikspieren"], ["Schuine buikspieren"], "mcgill"],
  ["Knee-to-Chest Stretch", "Knie naar borst", "Op je rug één knie met beide handen rustig naar je borst trekken, het andere been ontspannen. Per kant.", ["Onderrug", "Billen"], ["Hamstrings"], "kneeChest"],
  ["Chin Tuck", "Kin intrekken", "Rechtop zitten of staan, kin recht naar achter schuiven (dubbele kin), houd 5 tellen vast. Niet naar beneden knikken.", ["Diepe nekbuigers"], ["Bovenrug"], "chinTuck"],
  ["Upper Trapezius Stretch", "Nek zijwaarts rekken", "Rechtop, oor rustig naar je schouder laten zakken en met je hand licht helpen; andere schouder laag. Per kant.", ["Trapezius"], ["Nek"], "trapStretch"],
  ["Scapular Squeeze", "Schouderbladen samenknijpen", "Rechtop, schouderbladen naar achter en naar beneden samenknijpen, houd 5 tellen vast. Schouders niet optrekken.", ["Bovenrug", "Achterkant schouders"], ["Trapezius"], "scapSqueeze"],
  ["Prone Y-T-W", "Y-T-W op je buik", "Op je buik, armen in een Y, dan een T en dan een W; telkens de duimen omhoog en de schouderbladen samen. Langzaam.", ["Achterkant schouders", "Bovenrug"], ["Trapezius", "Onderrug"], "ytw"],
  ["Thoracic Extension", "Bovenrug strekken", "Foamroller dwars onder je bovenrug, handen achter je hoofd, rustig over de roller naar achter strekken. Verschuif een stukje en herhaal.", ["Bovenrug"], ["Borst"], "rollerExt"],
  ["Pendulum", "Slinger (pendel)", "Voorover leunen op een tafel, de pijnlijke arm los laten hangen en kleine cirkels laten slingeren vanuit je lichaam.", ["Schouders"], [], "pendulum"],
  ["Band External Rotation", "Buitenwaartse rotatie met elastiek", "Elleboog 90° gebogen tegen je zij (handdoekje ertussen), elastiek naar buiten draaien en langzaam terug.", ["Rotator cuff", "Achterkant schouders"], ["Bovenrug"], "extRot"],
  ["Band Internal Rotation", "Binnenwaartse rotatie met elastiek", "Elleboog 90° tegen je zij, elastiek vanuit buiten naar je buik draaien en langzaam terug.", ["Rotator cuff", "Borst"], ["Voorkant schouders"], "intRot"],
  ["Sleeper Stretch", "Sleeper stretch", "Op je zij op de pijnlijke schouder, arm 90° voor je en elleboog gebogen; duw je onderarm zacht naar de grond.", ["Achterkant schouders"], ["Rotator cuff"], "sleeper"],
  ["Eccentric Wrist Extension", "Excentrisch pols strekken", "Onderarm op je dij, handpalm naar beneden, licht gewicht. Help het gewicht met je andere hand omhoog en laat het in 3–4 tellen zakken. Bij tenniselleboog.", ["Onderarmen (strekkers)"], [], "eccExt"],
  ["Eccentric Wrist Flexion", "Excentrisch pols buigen", "Onderarm op je dij, handpalm naar boven, licht gewicht. Help het omhoog en laat het in 3–4 tellen zakken. Bij golferselleboog.", ["Onderarmen (buigers)"], [], "eccFlex"],
  ["Wrist Extensor Stretch", "Polsstrekkers rekken", "Arm gestrekt voor je, handpalm naar beneden, met je andere hand de vingers rustig naar je toe buigen.", ["Onderarmen (strekkers)"], [], "extStretch"],
  ["Forearm Rotation", "Onderarm draaien", "Elleboog 90° tegen je zij met een hamer of licht gewicht; draai je onderarm langzaam van handpalm boven naar handpalm onder.", ["Onderarmen"], ["Biceps"], "foreRot"],
  ["Grip Squeeze", "Knijpbal", "Een zachte bal of handdoek stevig samenknijpen, 3 tellen vasthouden en loslaten.", ["Onderarmen"], [], "gripBall"],
  ["Quad Set", "Quadriceps aanspannen", "Lang zitten met een opgerolde handdoek onder je knie; duw je knie in de handdoek en span je dij 5 tellen aan.", ["Quadriceps"], [], "quadSet"],
  ["Straight Leg Raise", "Gestrekt been heffen", "Op je rug, één knie gebogen. Span het gestrekte been aan en til het tot de hoogte van je andere knie, langzaam terug.", ["Quadriceps", "Heupbuigers"], ["Buikspieren"], "slr"],
  ["Step-down", "Step-down", "Op een traptrede op één been, andere hiel langzaam naar de grond laten zakken met je knie boven je voet, en terug.", ["Quadriceps", "Billen"], ["Kuiten"], "stepDown"],
  ["Terminal Knee Extension", "Laatste strekking knie", "Elastiek achter je knie, knie licht gebogen; strek je knie helemaal door tegen het elastiek in en span je dij aan.", ["Quadriceps"], [], "tke"],
  ["Clamshell", "Clamshell", "Op je zij, knieën gebogen en voeten samen. Open je bovenste knie zonder je bekken te laten draaien, langzaam terug.", ["Billen (zijkant heup)"], [], "clam"],
  ["Copenhagen Plank", "Copenhagen plank", "Zijplank met je bovenste knie of voet op een bank en je onderste been los. Begin met je knie op de bank.", ["Adductoren"], ["Schuine buikspieren"], "copenhagen"],
  ["Adductor Squeeze", "Adductoren knijpen", "Op je rug, knieën gebogen, een bal of kussen tussen je knieën; knijp 5–10 tellen.", ["Adductoren"], [], "kneeSqueeze"],
  ["Single-Leg Bridge", "Bruggetje op één been", "Op je rug, één voet op de grond en het andere been gestrekt. Duw je heupen omhoog met je hiel en zak langzaam.", ["Billen", "Hamstrings"], [], "bridge1"],
  ["Single-Leg RDL", "Romanian deadlift op één been", "Op één been met licht gebogen knie voorover kantelen vanuit je heup, rug recht, andere been naar achter. Langzaam terug.", ["Hamstrings", "Billen"], ["Onderrug"], "singleRdl"],
  ["Ankle Alphabet", "Alfabet met je enkel", "Zittend met je voet los: schrijf het alfabet met je grote teen in de lucht, rustig en zo groot mogelijk.", ["Kuiten", "Scheenbeen"], [], "ankleAbc"],
  ["Band Ankle Eversion", "Enkel naar buiten met elastiek", "Zittend, elastiek rond je voorvoet; draai je voet naar buiten tegen het elastiek in en langzaam terug.", ["Kuiten (buitenkant)"], [], "evert"],
  ["Single-Leg Balance", "Balans op één been", "Op één been staan, knie licht gebogen. Moeilijker: ogen dicht of op een kussen. Per kant.", ["Kuiten", "Billen (zijkant heup)"], ["Buikspieren"], "balance1"],
  ["Single-Leg Calf Raise", "Kuitheffen op één been", "Op één been op je tenen omhoog en langzaam weer zakken; houd je vast aan de muur.", ["Kuiten"], [], "calf1"],
  ["Eccentric Heel Drop", "Excentrisch hielzakken", "Op een trede op beide tenen omhoog, dan op het pijnlijke been in 3 tellen je hiel onder de trede laten zakken. Lichte pijn mag. Bij achillespees.", ["Kuiten", "Achillespees"], [], "heelDrop"],
  ["Plantar Fascia Stretch", "Voetzool rekken", "Zittend met je voet op je andere knie, trek je tenen naar je scheen tot je de voetzool voelt rekken.", ["Voetzool"], ["Kuiten"], "soleStretch"],
  ["Towel Scrunch", "Handdoek grijpen", "Zittend met je voet op een handdoek; trek de handdoek met je tenen naar je toe.", ["Voetspieren"], [], "towelScrunch"],
  ["Foot Roll", "Voet rollen", "Rol je voetzool rustig over een bal of bevroren flesje, 1–2 minuten.", ["Voetzool"], [], "footRoll"],
  ["Lateral Hop", "Zijwaarts springen", "Op één been zijwaarts over een lijn springen en stabiel landen, knie boven je voet. Pas als steunen pijnvrij is.", ["Kuiten", "Billen (zijkant heup)"], ["Quadriceps"], "hopSide"],
  ["Tibialis Raise", "Tenen optrekken", "Met je rug tegen de muur, hielen een voet van de muur; trek je tenen zo hoog mogelijk op en laat ze langzaam zakken.", ["Scheenbeen"], [], "tibRaise"],
  ["Decline Squat", "Squat op een schuine plank", "Hielen hoger dan je tenen (schuine plank of schijf onder je hielen); zak langzaam op één of twee benen en kom terug. Bij jumpersknie.", ["Quadriceps", "Patellapees"], ["Billen"], "declineSquat"],
  ["Heel Slide", "Hiel schuiven", "Op je rug, schuif je hiel rustig naar je billen tot je knie zo ver buigt als gaat, en terug. Vroege fase na een knie-operatie.", ["Hamstrings", "Quadriceps"], [], "heelSlide"],
  // foot and ankle
  ["Ankle Pumps", "Voet op en neer pompen", "Zittend of liggend: trek je voet naar je toe en duw hem weer weg, vlot en ontspannen. Helpt tegen zwelling.", ["Kuiten", "Scheenbeen"], [], "footPump"],
  ["Band Plantar Flexion", "Voet wegduwen met elastiek", "Zittend met gestrekt been, elastiek rond je voorvoet; duw je voet weg tegen het elastiek in en laat in 3 tellen terugkomen.", ["Kuiten"], [], "footPush"],
  ["Knee-to-Wall", "Knie naar de muur", "Voet een paar centimeter van de muur; duw je knie over je tenen naar de muur en hou je hiel op de grond. Schuif je voet telkens wat verder.", ["Kuiten"], ["Scheenbeen"], "kneeWall"],
  ["Isometric Heel Raise", "Kuitheffen vasthouden", "Ga op je tenen staan tot halverwege en blijf daar staan. Begin op twee voeten, later op één.", ["Kuiten", "Achillespees"], [], "calfHold"],
  ["Short Foot", "Voetboog optrekken", "Voet plat op de grond; trek de bal van je voet naar je hiel zonder je tenen te krullen, houd 5 tellen vast.", ["Voetspieren"], ["Voetzool"], "shortFoot"],
  ["Towel Heel Raise", "Kuitheffen met handdoek onder je tenen", "Op één been op een trede, opgerolde handdoek onder je tenen. 3 tellen omhoog, 2 tellen vasthouden, 3 tellen zakken.", ["Voetzool", "Kuiten"], ["Voetspieren"], "towelHeel"],
  ["Pogo Hop", "Kleine sprongetjes op twee voeten", "Spring laag en licht op je voorvoeten met bijna gestrekte knieën. Land zacht en stil.", ["Kuiten"], ["Quadriceps"], "pogo"],
  ["Single-Leg Hop", "Voorwaarts springen op één been", "Spring op één been naar voor en land stil: knie boven je voet, 2 tellen blijven staan.", ["Quadriceps", "Kuiten"], ["Billen"], "hop1"],
  ["Drop Landing", "Landen van een trede", "Stap van een trede en land zacht op twee voeten met gebogen knieën en heupen. Later op één been.", ["Quadriceps", "Billen"], ["Kuiten"], "dropLand"],
  ["Cutting Drill", "Van richting veranderen", "Loop een paar passen, zet je buitenste voet neer en draai weg. Begin traag en met een kleine hoek.", ["Quadriceps", "Billen"], ["Adductoren", "Kuiten"], "cutting"],
  ["Sprint Build-up", "Versnellingen", "Loop 40–60 meter en versnel geleidelijk. Begin op 60% van je topsnelheid en ga pas hoger als het pijnvrij blijft.", ["Hamstrings", "Quadriceps"], ["Billen", "Kuiten"], "run"],
  // knee, hip and thigh
  ["Heel Prop", "Knie doorstrekken met steun onder je hiel", "Lig of zit met je hiel op een opgerolde handdoek en laat je knie ontspannen naar beneden zakken tot ze recht is.", ["Hamstrings"], ["Kuiten"], "heelProp"],
  ["Short Arc Quad", "Onderbeen heffen over een rol", "Op je rug met een dikke rol onder je knie; strek je onderbeen tot je knie recht is, houd 3 tellen vast en zak rustig.", ["Quadriceps"], [], "shortArc"],
  ["Mini Squat", "Kleine squat", "Voeten op heupbreedte, eventueel met steun; zak tot ongeveer 45° en verdeel je gewicht gelijk over beide benen.", ["Quadriceps", "Billen"], [], "miniSquat"],
  ["Sit-to-Stand", "Opstaan uit een stoel", "Zit op de rand van een stoel, armen gekruist. Sta op zonder je handen en ga in 3 tellen weer zitten.", ["Quadriceps", "Billen"], ["Hamstrings"], "sitStand"],
  ["Spanish Squat", "Spanish squat met elastiek", "Dik elastiek rond een paal en achter je knieën. Leun naar achter in een squat met rechte romp en blijf zitten.", ["Quadriceps", "Patellapees"], [], "spanish"],
  ["Standing Hip Abduction", "Been zijwaarts heffen (staand)", "Steun op een stoel en til je gestrekte been zijwaarts, tenen naar voor en romp recht. Langzaam terug.", ["Billen (zijkant heup)"], [], "hipAbd"],
  ["Hip Hitch", "Bekken heffen op een trede", "Sta met één been op een trede en laat het andere hangen. Laat je bekken aan die kant zakken en trek het weer omhoog.", ["Billen (zijkant heup)"], [], "hipHitch"],
  ["Hamstring Heel Dig", "Hiel in de grond duwen", "Op je rug met licht gebogen knie; duw je hiel in de grond alsof je hem naar je toe trekt en houd vast.", ["Hamstrings"], ["Billen"], "heelDig"],
  ["Hamstring Walkout", "Bruggetje met kleine stapjes", "Maak een bruggetje en stap met je hielen beetje bij beetje van je weg en weer terug. Hou je heupen hoog.", ["Hamstrings"], ["Billen"], "hamWalk"],
  ["Hamstring Slider", "Hielen wegschuiven in bruggetje", "Bruggetje met je hielen op een doek of sokken op een gladde vloer; schuif je hielen langzaam weg tot je benen bijna gestrekt zijn.", ["Hamstrings"], ["Billen"], "hamSlide"],
  // back and neck
  ["Prone Press-up", "Opdrukken in buiklig", "Op je buik, handen onder je schouders. Duw je romp omhoog en laat je heupen op de grond hangen. Rug ontspannen.", ["Onderrug"], ["Buikspieren"], "pressUp"],
  ["Sciatic Nerve Glide", "Heupzenuw laten glijden", "Zit op een stoel. Strek je knie terwijl je naar het plafond kijkt; buig ze weer terwijl je je kin laat zakken. Vloeiend, niet rekken.", ["Hamstrings"], ["Onderrug"], "nerveLeg"],
  ["Hip Hinge", "Scharnieren vanuit je heup", "Hou een stok langs je hoofd, rug en stuitje. Duw je billen naar achter en buig voorover met een rechte rug.", ["Billen", "Hamstrings"], ["Onderrug"], "hipHinge"],
  ["Isometric Neck", "Nek vasthouden tegen je hand", "Duw je hoofd zacht tegen je hand, zonder te bewegen: naar voor, naar achter en naar beide kanten. Telkens 5–10 tellen.", ["Diepe nekbuigers"], ["Trapezius"], "neckIso"],
  ["Neck Rotation", "Hoofd draaien", "Rechtop zitten en je hoofd rustig naar links en rechts draaien, zo ver als het goed voelt.", ["Diepe nekbuigers"], ["Trapezius"], "neckTurn"],
  // shoulder
  ["Table Slide", "Arm schuiven over tafel", "Zit aan een tafel met je hand op een doek. Schuif je arm naar voor door met je romp mee te buigen en kom terug.", ["Schouders"], [], "tableSlide"],
  ["Assisted Shoulder Raise", "Arm heffen met een stok", "Op je rug met een stok in beide handen; je goede arm tilt de andere mee omhoog, zo ver als het goed voelt.", ["Schouders"], [], "stickRaise"],
  ["Assisted External Rotation", "Arm naar buiten duwen met een stok", "Elleboog tegen je zij. Duw met een stok je onderarm rustig naar buiten met je goede arm.", ["Rotator cuff"], [], "stickExtRot"],
  ["Isometric Shoulder Rotation", "Schouder aanspannen tegen de muur", "Elleboog 90° tegen je zij. Duw je hand tegen de muur, eerst naar buiten en dan naar binnen, zonder te bewegen.", ["Rotator cuff"], ["Schouders"], "isoRot"],
  ["Side-Lying External Rotation", "Buitenwaartse rotatie op je zij", "Op je goede zij, elleboog 90° op je romp. Draai je onderarm omhoog met een licht gewicht en zak in 3 tellen.", ["Rotator cuff"], ["Achterkant schouders"], "sideExtRot"],
  ["Scaption Raise", "Schuin voorwaarts heffen", "Til je armen schuin naar voor, duimen omhoog, tot schouderhoogte. Trek je schouders niet op.", ["Schouders", "Rotator cuff"], ["Bovenrug"], "scaption"],
  ["Wall Push-up", "Push-up tegen de muur", "Handen op de muur op borsthoogte. Zak naar de muur, duw terug en duw op het einde je schouderbladen uit elkaar.", ["Borst", "Schouders"], ["Triceps"], "wallPush"],
  ["Towel Behind Back Stretch", "Hand achter je rug met handdoek", "Hou een handdoek achter je rug; trek met je bovenste hand de onderste rustig omhoog.", ["Rotator cuff"], ["Voorkant schouders"], "backTowel"],
  ["Ball Wall Throw", "Bal tegen de muur gooien", "Gooi een lichte bal tegen de muur en vang hem op. Eerst met twee handen op borsthoogte, later met één hand boven je hoofd.", ["Schouders", "Rotator cuff"], ["Borst"], "ballThrow"],
  // elbow, wrist and hand
  ["Isometric Wrist Extension", "Pols vasthouden", "Onderarm op tafel, handpalm naar beneden. Duw je hand omhoog tegen je andere hand, zonder te bewegen.", ["Onderarmen (strekkers)"], [], "isoExt"],
  ["Isometric Wrist Flexion", "Pols vasthouden (handpalm omhoog)", "Onderarm op tafel, handpalm naar boven. Duw je hand omhoog tegen je andere hand, zonder te bewegen.", ["Onderarmen (buigers)"], [], "isoFlex"],
  ["Wrist Mobility", "Pols buigen en strekken", "Onderarm op tafel met je hand over de rand. Beweeg je pols rustig op en neer en daarna van links naar rechts.", ["Onderarmen"], [], "wristMob"],
  ["Tendon Glides", "Pezen laten glijden", "Strek je vingers, maak een haak, dan een volle vuist en strek weer. Traag en volledig.", ["Onderarmen (buigers)"], [], "tendonGlide"],
  ["Median Nerve Glide", "Handzenuw laten glijden", "Arm zijwaarts met handpalm omhoog. Strek je pols en buig je hoofd naar die arm; wissel vloeiend af. Mag niet tintelen.", ["Onderarmen (buigers)"], [], "nerveArm"],
  ["Finger Extension", "Vingers openen met elastiek", "Elastiekje rond je vingers en duim; open je hand tegen het elastiek in en sluit langzaam.", ["Onderarmen (strekkers)"], [], "fingerBand"]
];
KINE_EX.forEach(([n, nl, desc, strong, less]) => { if (!NL[n]) NL[n] = [nl, desc]; if (!MUSCLES[n]) MUSCLES[n] = [strong, less]; });
const KINE_NOTE = "Geen vervanging voor je kinesitherapeut: overleg bij een blessure. Oefen pijnvrij of met hooguit lichte pijn (3 op 10) die binnen een dag wegtrekt. Stop bij scherpe pijn, zwelling of tintelingen.";
const KINE_REGIONS = [["foot", "Voet en enkel"], ["knee", "Knie"], ["hip", "Heup en bovenbeen"], ["back", "Rug en nek"], ["shoulder", "Schouder"], ["arm", "Elleboog, pols en hand"]];

// What you should be able to do before you go on. The key is stored (prefs.kine[id].g), so keep the keys as they are.
const KINE_GOALS = {
  walk: "Stappen zonder manken", stick: "Stappen zonder krukken of stok", walk30: "30 minuten stappen zonder extra pijn", run20: "20 minuten lopen zonder pijn of zwelling achteraf",
  swell: "Geen of bijna geen zwelling", ankle: "Je enkel even ver buigen als aan de andere kant",
  ext: "Je knie helemaal strekken", flex90: "Je knie tot 90° buigen", flex120: "Je knie tot 120° buigen", slr: "10× je gestrekte been heffen zonder dat je knie doorzakt",
  bal: "30 seconden op één been staan", stairs: "De trap op en af zonder pijn of leuning", squat: "10 squats zonder pijn, met evenveel gewicht op beide benen",
  step: "10 step-downs met je knie recht boven je voet", chair: "10× opstaan uit een stoel zonder je handen",
  calf2: "20× kuitheffen op twee benen", calf1: "10× kuitheffen op één been", calf25: "25× kuitheffen op één been, bijna even hoog als aan de andere kant",
  str80: "Minstens 80% van de kracht van je andere kant (laat het meten)", str90: "Minstens 90% van de kracht van je andere kant (laat het meten)",
  hop10: "10× springen op één been zonder pijn", hop90: "Op één been minstens 90% zo ver springen als met je andere been",
  sprint: "Sprinten en draaien op volle snelheid zonder pijn", train: "Een volledige training meedoen zonder klachten", ok: "Akkoord van je chirurg of kinesitherapeut",
  daily: "Dagelijkse dingen doen met hooguit 2 op 10 pijn", settle: "Pijn door de oefeningen is binnen 24 uur weg", morning: "'s Ochtends minder dan 10 minuten stijf",
  night: "Slapen zonder wakker te worden van de pijn", wall45: "5× 45 seconden tegen de muur zitten met hooguit lichte pijn",
  bridge: "10 bruggetjes op één been zonder pijn", squeeze: "Stevig knijpen met je knieën zonder pijn", copen: "20 seconden Copenhagen plank per kant",
  sit30: "30 minuten zitten zonder dat de pijn toeneemt", leg: "De pijn in je been is weg of zit hoger dan eerst", side30: "30 seconden zijplank per kant", crate: "Een bak water van de grond tillen zonder pijn",
  passive: "Je arm met hulp van je andere arm tot schouderhoogte heffen zonder pijn", arm90: "Je arm zelf tot schouderhoogte heffen zonder je schouder op te trekken", armfull: "Je arm zelf helemaal boven je hoofd heffen zonder pijn",
  half: "Je arm minstens half zo ver naar buiten draaien als aan de andere kant", band: "3× 15 buitenwaartse rotaties met elastiek zonder pijn", push10: "10 push-ups zonder pijn", throw: "Gooien, smashen of zwemmen zonder pijn achteraf",
  neck: "Je hoofd naar beide kanten even ver draaien", screen: "Een uur aan je scherm werken zonder pijn",
  cup: "Een volle kop optillen zonder pijn", grip: "Even hard knijpen als met je andere hand", bag: "Een zware boodschappentas dragen zonder pijn",
  wrist: "Je pols bijna even ver bewegen als je andere pols", fist: "Een volledige vuist maken en je vingers helemaal strekken", tingle: "'s Nachts geen tintelingen meer"
};
// When to see a doctor
const KINE_FLAGS = {
  clot: "Een pijnlijke, warme of gezwollen kuit, pijn op de borst of plots kortademig: bel meteen de hulpdiensten of een arts (mogelijk een bloedklonter).",
  wound: "Koorts, of een rode, warme of lekkende wonde.",
  bone: "Je kan na het letsel geen 4 stappen zetten, of je voelt drukpijn op het bot: laat een foto nemen.",
  lock: "Je knie zit op slot, zakt telkens door of is plots sterk gezwollen.",
  cauda: "Een doof gevoel rond je kruis, of je plas of stoelgang niet meer voelen of ophouden: ga meteen naar spoed.",
  weak: "Krachtverlies of een doof gevoel dat erger wordt in je arm, hand, been of voet.",
  snap: "Je voelde een knap en kan niet meer op je tenen staan: mogelijk is je achillespees gescheurd.",
  stress: "Pijn op één punt van het bot, ook in rust of 's nachts: mogelijk een stressfractuur.",
  arm: "Je kan je arm na een val niet meer heffen, of je schouder staat scheef.",
  neck: "Nekpijn na een ongeval, of samen met koorts, hevige hoofdpijn, duizeligheid of moeite met spreken of slikken.",
  bruise: "Een grote bloeduitstorting, een deuk in de spier of een knap bij het letsel: laat nakijken of de spier of pees is afgescheurd.",
  six: "Geen beterschap na 6 weken oefenen."
};
// The aim of a phase
const KF = {
  calm: "Rustig in beweging blijven, zodat pijn en zwelling zakken", protect: "De herstelplek beschermen en de rest in beweging houden",
  iso: "Aanspannen zonder te bewegen: dat vermindert de pijn en houdt je pees sterk", rom: "Het gewricht weer soepel krijgen en je spieren wakker maken",
  load: "Kracht opbouwen: traag en gecontroleerd", heavy: "Zwaarder trainen: langzaam omhoog en in 3 tellen zakken",
  control: "Kracht, balans en controle op één been", jump: "Springen, landen en lopen rustig opbouwen", sport: "Terug naar je sport: snelheid, sprongen en draaien",
  keep: "Volhouden, zodat de klachten wegblijven", trunk: "Je romp en heupen sterker maken, zodat je rug meer aankan",
  active: "Je arm zelf weer leren bewegen, zonder gewicht", cuff: "Je schouderbladen en draaispieren sterker maken", overhead: "Kracht boven je hoofd, duwen en gooien",
  hand: "Je pols en hand weer soepel maken", daily: "Alles weer kunnen: tillen, dragen en sporten"
};
const KQ = { day3: "2–3× per dag", day: "Elke dag", other: "Om de dag", week3: "3× per week", week2: "2–3× per week" };
const KC = {   // what to watch in a phase
  less: "Doe minder van wat pijn geeft (lopen, springen, trappen), maar stop niet helemaal met bewegen.",
  run: "Begin met 1 minuut lopen en 1 minuut wandelen, 8–10 keer. Bouw pas op als het ook de dag erna rustig blijft.",
  weight: "Steun op je been zoals je chirurg of arts het zegt."
};
// "Quad Set|3|10|15": name, sets, reps, rest in seconds; "30s" = hold for seconds, "12kg" = with weight, "10min" = cardio
const kineItem = t => {
  if (Array.isArray(t)) return t;
  const [n, sets, reps, rest] = t.split("|");
  if (reps.endsWith("min")) return cdx(n, reps.slice(0, -3));
  if (reps.endsWith("kg")) return [n, sets, reps.slice(0, -2), rest + " s", "kine"];
  return st(n, sets, reps.replace(/s$/, ""), rest + " s", reps.endsWith("s") ? "time" : "bw", "kine");
};
// Days logged under the names the phases had before
const KINE_WAS = [["Oefeningen", "Fase 1 (bewegen)", "Fase 1 (vasthouden)", "Fase 1 (vroeg)", "Fase 1 (bruggetjes)"], ["Fase 2 (kracht en sprong)", "Fase 2 (opbouw)", "Fase 2 (kracht en balans)", "Fase 2 (excentrisch)"]];
// o: { was: old name, op: true = healing time counts (surgery, fracture, rupture), flags }
// phase: [name, from week, to week, how often, aim, goals, exercises, watch out]
const kineScheme = (id, reg, name, note, o, phases) => KINE_KEEP && SCHEMES.push(Object.assign({ id, name, note, more: true, kine: true, stay: true, reg, op: !!o.op, flags: o.flags.split(" "),
  days: phases.map(([pn, from, to, freq, focus, goals, ex, care], i) => ({ name: `Fase ${i + 1}: ${pn}`, was: KINE_WAS[i] || [], focus: KF[focus], from, to, freq: KQ[freq], goals: goals.split(" "), care, ex: ex.map(kineItem) })) }, o.was ? { was: o.was } : {}));

// ----- foot and ankle -----
kineScheme("kine-ankle", "foot", "Enkelverstuiking", "Na een verzwikte enkel: eerst bewegen, dan kracht, balans en springen.", { flags: "bone six" }, [
  ["bewegen", 0, 2, "day3", "calm", "walk swell calf2", ["Ankle Pumps|3|20|15", "Ankle Alphabet|2|1|15", "Band Ankle Eversion|3|15|30", "Knee-to-Wall|3|10|15", "Calf Raise|3|10–15|30"], "Draag bij het stappen een brace of tape als dat steun geeft. Belast zoveel als het toelaat."],
  ["kracht", 2, 6, "day", "control", "ankle bal calf1 stairs", ["Single-Leg Calf Raise|3|8–12|45", "Band Ankle Eversion|3|15|30", "Single-Leg Balance|3|30–45s|15", "Knee-to-Wall|3|10|15", "Step-down|3|10|45"]],
  ["terug naar sport", 6, 12, "week3", "sport", "hop10 calf25 run20 sprint train", ["Pogo Hop|3|20|45", "Lateral Hop|3|10|60", "Single-Leg Hop|3|6–8|60", "Single-Leg Balance|3|45s|15", "Cutting Drill|4|4|60", "Lopen|1|15–20min|0"], "Draag bij het sporten tot een jaar na je verstuiking een brace of tape: dat halveert ongeveer de kans op een nieuwe."]]);
kineScheme("kine-achilles", "foot", "Achillespees (overbelasting)", "Achillespeesklachten (tendinopathie): je pees in stappen sterker maken. Reken op minstens 12 weken.", { was: "Achillespees", flags: "snap six" }, [
  ["pijn verlichten", 0, 2, "day", "iso", "settle calf2 daily", ["Isometric Heel Raise|5|45s|60", "Calf Raise|3|15|45", "Seated Calf Raise|3|15kg|60"], KC.less],
  ["kracht", 2, 6, "day", "load", "morning settle calf1", ["Eccentric Heel Drop|3|15|60", "Single-Leg Calf Raise|3|10–15|45", "Seated Calf Raise|3|12–15kg|60"], "Zit je pijn onderaan bij de aanhechting op je hiel, zak dan niet onder de rand van de trede."],
  ["lopen en springen", 6, 12, "week3", "jump", "calf25 hop10 run20", ["Standing Calf Raise|4|6–8kg|90", "Seated Calf Raise|3|8–10kg|90", "Pogo Hop|3|20|60", "Single-Leg Hop|3|6|60", "Lopen|1|15–20min|0"], KC.run],
  ["terug naar sport", 12, 24, "week2", "sport", "sprint train morning", ["Standing Calf Raise|3|6–8kg|90", "Eccentric Heel Drop|3|15|60", "Single-Leg Hop|3|8|60", "Sprint Build-up|5|1|90"]]]);
kineScheme("kine-achrup", "foot", "Gescheurde achillespees", "Na een gescheurde achillespees, met of zonder operatie. De pees moet eerst stevig genezen zonder uit te rekken.", { op: true, flags: "clot wound snap" }, [
  ["beschermen", 0, 8, "day", "protect", "stick swell ok", ["Quad Set|3|10|15", "Straight Leg Raise|3|12|30", "Clamshell|3|15|30", "Side-Lying Leg Lift|3|15|30", "Towel Scrunch|3|10|15"], "Draag je laars met hielverhoging zoals afgesproken, ook in bed als dat gevraagd is. Trek je voet niet verder op dan de laars toelaat."],
  ["bewegen", 8, 12, "day", "rom", "walk calf2 swell", ["Ankle Pumps|3|15|15", "Band Plantar Flexion|3|15|30", "Seated Calf Raise|3|15kg|45", "Calf Raise|3|10–15|45", "Single-Leg Balance|3|20–30s|15", "Spinning|1|10–20min|0"], "Rek je kuit nog niet: een pees die te lang geneest, blijft zwakker."],
  ["kracht", 12, 24, "week3", "heavy", "calf1 bal stairs str80", ["Calf Raise|3|15–20|45", "Single-Leg Calf Raise|4|6–10|60", "Seated Calf Raise|3|8–12kg|60", "Step-down|3|10|45", "Single-Leg Balance|3|45s|15"], "Spring en sprint nog niet. Op je tenen staan op één been lukt vaak pas na een paar maanden."],
  ["lopen en springen", 24, 36, "week3", "jump", "calf25 hop10 run20", ["Single-Leg Calf Raise|4|10–15|60", "Pogo Hop|3|15–20|60", "Drop Landing|3|6|60", "Single-Leg Hop|3|6|60", "Lopen|1|10–20min|0"], KC.run],
  ["terug naar sport", 36, 52, "week2", "sport", "str90 hop90 sprint ok", ["Standing Calf Raise|4|6–8kg|90", "Single-Leg Hop|3|8|60", "Lateral Hop|3|10|60", "Cutting Drill|4|4|60", "Sprint Build-up|5|1|90"]]]);
kineScheme("kine-anklefx", "foot", "Enkelbreuk", "Na een gebroken enkel, vanaf het moment dat je gips of laars af mag en je mag beginnen oefenen.", { op: true, flags: "clot wound bone" }, [
  ["beschermen", 0, 6, "day", "protect", "swell ok", ["Quad Set|3|10|15", "Straight Leg Raise|3|12|30", "Clamshell|3|15|30", "Towel Scrunch|3|10|15"], KC.weight],
  ["bewegen", 6, 10, "day3", "rom", "stick walk calf2", ["Ankle Pumps|3|20|15", "Ankle Alphabet|2|1|15", "Knee-to-Wall|3|10|15", "Band Plantar Flexion|3|15|30", "Band Ankle Eversion|3|15|30", "Calf Raise|3|10|45"], KC.weight],
  ["kracht", 10, 16, "week3", "control", "ankle bal calf1 stairs", ["Single-Leg Calf Raise|3|8–12|45", "Mini Squat|3|12|45", "Step-down|3|10|45", "Single-Leg Balance|3|30–45s|15", "Knee-to-Wall|3|10|15", "Spinning|1|15–20min|0"]],
  ["lopen en springen", 16, 26, "week3", "jump", "calf25 hop10 run20 train", ["Single-Leg Calf Raise|3|15–20|45", "Pogo Hop|3|20|45", "Drop Landing|3|6|60", "Lateral Hop|3|10|60", "Lopen|1|15–20min|0"], KC.run]]);
kineScheme("kine-calf", "foot", "Kuitscheur (zweepslag)", "Na een verrekte of gescheurde kuitspier: van voorzichtig aanspannen tot weer sprinten.", { op: true, flags: "clot snap bruise" }, [
  ["bewegen", 0, 1, "day3", "calm", "walk calf2", ["Ankle Pumps|3|20|15", "Band Plantar Flexion|3|15|30", "Isometric Heel Raise|4|30s|45", "Seated Calf Raise|3|15kg|45"], "Rek je kuit de eerste dagen niet. Een kleine hielverhoging in je schoen helpt bij het stappen."],
  ["kracht", 1, 4, "other", "load", "calf1 bal walk30", ["Calf Raise|3|15|45", "Single-Leg Calf Raise|3|8–12|60", "Seated Calf Raise|3|10–12kg|60", "Single-Leg Balance|3|30s|15", "Calf Wall Stretch|2|30s|10"]],
  ["terug naar sport", 4, 10, "week3", "sport", "calf25 hop10 run20 sprint", ["Standing Calf Raise|3|8–10kg|90", "Pogo Hop|3|20|60", "Single-Leg Hop|3|6|60", "Lopen|1|15–20min|0", "Sprint Build-up|5|1|90"], KC.run]]);
kineScheme("kine-heel", "foot", "Hielspoor", "Fasciitis plantaris: je voetzool rekken en je voet en kuit in stappen sterker maken. Dat duurt vaak maanden.", { flags: "stress six" }, [
  ["pijn verlichten", 0, 4, "day3", "calm", "settle morning", ["Plantar Fascia Stretch|3|30s|10", "Foot Roll|1|60–120s|0", "Calf Wall Stretch|3|30s|10", "Towel Scrunch|3|10|15", "Short Foot|3|10|15"], "Rek je voetzool voor je eerste stappen 's ochtends. Stevige schoenen of een zachte hiel helpen."],
  ["kracht", 4, 12, "other", "heavy", "daily walk30 calf1", ["Towel Heel Raise|3|8–12|90", "Plantar Fascia Stretch|3|30s|10", "Short Foot|3|10|15", "Seated Calf Raise|3|12kg|60", "Single-Leg Balance|3|30s|15"]],
  ["terug naar sport", 12, 24, "week3", "jump", "calf25 run20 morning", ["Towel Heel Raise|4|8|90", "Single-Leg Calf Raise|3|15|45", "Pogo Hop|3|15–20|60", "Lopen|1|15–20min|0", "Calf Wall Stretch|2|30s|10"], KC.run]]);
kineScheme("kine-shin", "foot", "Shin splints", "Scheenbeenvliesontsteking: minder lopen, scheen- en kuitspieren versterken en rustig weer opbouwen.", { flags: "stress six" }, [
  ["pijn verlichten", 0, 2, "day", "calm", "walk30 daily", ["Tibialis Raise|3|15|30", "Calf Raise|3|15|45", "Short Foot|3|10|15", "Calf Wall Stretch|2|30s|10", "Spinning|1|20–30min|0"], KC.less],
  ["kracht", 2, 6, "other", "load", "calf25 bal settle", ["Tibialis Raise|3|20|30", "Single-Leg Calf Raise|3|12–15|45", "Seated Calf Raise|3|12kg|60", "Side-Lying Leg Lift|3|15|30", "Single-Leg Balance|3|30s|15"]],
  ["terug naar sport", 6, 12, "week3", "jump", "hop10 run20 train", ["Pogo Hop|3|20|60", "Single-Leg Calf Raise|3|15–20|45", "Tibialis Raise|3|20|30", "Step-down|3|10|45", "Lopen|1|15–20min|0"], KC.run]]);

// ----- knee -----
kineScheme("kine-acl", "knee", "Voorste kruisband", "Revalidatie na een gescheurde kruisband, met of zonder operatie. Je gaat verder als je de doelen haalt én de knie genoeg tijd kreeg. Volg altijd het schema van je chirurg en kinesitherapeut.", { was: "Kruisband", op: true, flags: "clot wound lock" }, [
  ["bewegen", 0, 6, "day3", "rom", "ext flex90 slr swell stick", ["Quad Set|3|10|15", "Heel Prop|3|60–120s|15", "Heel Slide|3|10|15", "Straight Leg Raise|3|10|30", "Ankle Pumps|3|20|10", "Calf Raise|3|12|30", "Mini Squat|3|10|30"], "Je knie helemaal kunnen strekken is nu het belangrijkst. Gebruik krukken tot je zonder manken stapt."],
  ["kracht", 6, 12, "week3", "control", "flex120 squat bal stairs", ["Spinning|1|10–20min|0", "Bodyweight Squat|3|12|45", "Terminal Knee Extension|3|15|30", "Single-Leg Bridge|3|10|30", "Step-down|3|8–10|45", "Single-Leg Balance|3|30–45s|15", "Single-Leg Calf Raise|3|12|45"], "Draai niet op je voet terwijl die vaststaat. Is een hamstringpees gebruikt, train je hamstrings dan nog licht."],
  ["kracht", 12, 20, "week3", "heavy", "str80 step swell bridge", ["Leg Press|4|8–10kg|90", "Bulgarian Split Squat|3|8–10kg|90", "Leg Extension|3|12–15kg|60", "Leg Curl|3|10–12kg|60", "Single-Leg RDL|3|8|45", "Step-down|3|10|45"], "Is je knie de dag erna gezwollen, doe dan een stap terug. Vraag je kinesitherapeut wanneer beenstrekken op het toestel mag."],
  ["lopen en springen", 20, 36, "week3", "jump", "run20 hop10 str90", ["Lopen|1|15–20min|0", "Drop Landing|3|6|60", "Pogo Hop|3|20|45", "Single-Leg Hop|3|6|60", "Leg Press|4|6–8kg|120", "Nordic Hamstring Curl|3|4–6|90"], KC.run],
  ["terug naar sport", 36, 52, "week3", "sport", "str90 hop90 sprint train ok", ["Cutting Drill|4|4|60", "Sprint Build-up|5|1|90", "Single-Leg Hop|3|8|60", "Lateral Hop|3|10|60", "Back Squat|3|6–8kg|120", "Nordic Hamstring Curl|3|5–8|90"], "Wacht minstens 9 maanden na je operatie met wedstrijden en sporten waarin je draait of contact hebt: te vroeg starten geeft veel meer kans op een nieuwe scheur."]]);
kineScheme("kine-meniscus", "knee", "Meniscus (zonder hechting)", "Meniscusklachten zonder operatie, of nadat een stukje meniscus is weggehaald.", { flags: "lock clot wound" }, [
  ["bewegen", 0, 3, "day", "rom", "ext flex90 walk swell", ["Quad Set|3|10|15", "Heel Slide|3|10|15", "Straight Leg Raise|3|10–12|30", "Mini Squat|3|10|30", "Calf Raise|3|15|30", "Spinning|1|10min|0"]],
  ["kracht", 3, 8, "week3", "control", "flex120 squat step stairs", ["Bodyweight Squat|3|12|45", "Step-down|3|10|45", "Single-Leg Bridge|3|10|30", "Single-Leg Balance|3|30–45s|15", "Leg Press|3|12kg|60", "Spinning|1|15–20min|0"], "Vermijd diep hurken en draaien op je knie zolang dat pijn geeft."],
  ["terug naar sport", 8, 14, "week3", "sport", "hop10 run20 str90 train", ["Leg Press|3|8–10kg|90", "Bulgarian Split Squat|3|8–10kg|90", "Drop Landing|3|6|60", "Single-Leg Hop|3|6|60", "Cutting Drill|4|4|60", "Lopen|1|15–20min|0"], KC.run]]);
kineScheme("kine-menrep", "knee", "Gehechte meniscus", "Na een operatie waarbij je meniscus is gehecht. Dat geneest traag: de eerste weken buig en steun je beperkt.", { op: true, flags: "clot wound lock" }, [
  ["beschermen", 0, 6, "day3", "protect", "ext flex90 slr swell", ["Quad Set|3|10|15", "Heel Prop|3|60s|15", "Heel Slide|3|10|15", "Straight Leg Raise|3|10|30", "Side-Lying Leg Lift|3|12|30", "Ankle Pumps|3|20|10"], "Buig niet voorbij 90° en steun alleen zoals je chirurg het zegt, vaak met een brace."],
  ["kracht", 6, 12, "week3", "load", "stick walk flex120 squat", ["Spinning|1|10–15min|0", "Mini Squat|3|12|45", "Glute Bridge|3|12|30", "Terminal Knee Extension|3|15|30", "Calf Raise|3|15|30", "Single-Leg Balance|3|30s|15"], "Nog geen squats dieper dan 90° en geen zware oefeningen voor je hamstrings."],
  ["kracht", 12, 20, "week3", "control", "step bridge str80", ["Leg Press|3|10–12kg|90", "Step-down|3|10|45", "Single-Leg Bridge|3|10|30", "Single-Leg RDL|3|8|45", "Single-Leg Calf Raise|3|12|45", "Spinning|1|20min|0"], "Wacht met diep hurken onder gewicht tot 4 à 6 maanden na je operatie."],
  ["terug naar sport", 20, 32, "week3", "sport", "run20 hop90 str90 ok", ["Lopen|1|15–20min|0", "Drop Landing|3|6|60", "Single-Leg Hop|3|6|60", "Cutting Drill|4|4|60", "Bulgarian Split Squat|3|8–10kg|90"], KC.run]]);
kineScheme("kine-mcl", "knee", "Binnenband van de knie", "Na een verrekte of gescheurde binnenband (MCL), bv. door een klap tegen de buitenkant van je knie.", { op: true, flags: "lock bone" }, [
  ["beschermen", 0, 2, "day", "protect", "ext flex90 slr", ["Quad Set|3|10|15", "Heel Slide|3|10|15", "Straight Leg Raise|3|10|30", "Calf Raise|3|15|30"], "Vermijd dat je knie naar binnen knikt. Bij een zwaardere scheur draag je enkele weken een brace."],
  ["kracht", 2, 6, "week3", "control", "walk flex120 squat stairs", ["Spinning|1|10–20min|0", "Bodyweight Squat|3|12|45", "Step-down|3|10|45", "Adductor Squeeze|3|10|20", "Single-Leg Bridge|3|10|30", "Single-Leg Balance|3|30s|15"]],
  ["terug naar sport", 6, 12, "week3", "sport", "run20 hop10 sprint train", ["Lopen|1|15–20min|0", "Lateral Hop|3|10|60", "Copenhagen Plank|3|15–20s|45", "Cutting Drill|4|4|60", "Bulgarian Split Squat|3|8–10kg|90"], KC.run]]);
kineScheme("kine-patellar", "knee", "Jumpersknie", "Patellapeesklachten onder de knieschijf: eerst aanspannen zonder te bewegen, dan langzaam zwaarder en pas daarna springen.", { flags: "lock six" }, [
  ["pijn verlichten", 0, 3, "day", "iso", "wall45 settle", ["Spanish Squat|5|30–45s|60", "Wall Sit|5|45s|60", "Quad Set|3|10|15", "Glute Bridge|3|12|30"], KC.less],
  ["kracht", 3, 8, "other", "heavy", "squat step daily", ["Decline Squat|3|10–15|60", "Leg Press|4|8–10kg|120", "Leg Extension|3|10–12kg|90", "Single-Leg Bridge|3|10|30", "Single-Leg Calf Raise|3|12|45"]],
  ["lopen en springen", 8, 14, "week3", "jump", "hop10 run20 str90", ["Bulgarian Split Squat|3|6–8kg|120", "Drop Landing|3|6|60", "Squat Jump|3|8|60", "Single-Leg Hop|3|6|60", "Spanish Squat|3|45s|60"], "Spring om de 2 à 3 dagen, niet elke dag: een pees heeft tijd nodig om te herstellen."],
  ["terug naar sport", 14, 26, "week2", "sport", "sprint train settle", ["Decline Squat|3|10|60", "Bulgarian Split Squat|3|6–8kg|120", "Squat Jump|4|6|90", "Cutting Drill|4|4|60", "Sprint Build-up|5|1|90"]]]);
kineScheme("kine-pfps", "knee", "Knieschijfpijn", "Pijn rond of achter de knieschijf (patellofemoraal): je dij en vooral je heup sterker maken.", { flags: "lock six" }, [
  ["pijn verlichten", 0, 3, "day", "calm", "settle slr", ["Quad Set|3|10|15", "Straight Leg Raise|3|10–12|30", "Clamshell|3|15|30", "Side-Lying Leg Lift|3|15|30", "Glute Bridge|3|12|30"], KC.less],
  ["kracht", 3, 8, "week3", "control", "stairs squat step", ["Wall Sit|3|20–40s|45", "Step-down|3|8–10|45", "Band Lateral Walk|3|12|45", "Terminal Knee Extension|3|15|30", "Single-Leg Bridge|3|10|30"]],
  ["terug naar sport", 8, 14, "week3", "jump", "hop10 run20 train", ["Bulgarian Split Squat|3|8–10kg|90", "Step-down|3|12|45", "Single-Leg RDL|3|8|45", "Drop Landing|3|6|60", "Lopen|1|15–20min|0"], "Loopt het moeilijk, neem dan kortere en snellere passen: dat ontlast je knieschijf."]]);
kineScheme("kine-itb", "knee", "Lopersknie (ITB)", "Pijn aan de buitenkant van de knie bij lopen of fietsen: de zijkant van je heup versterken.", { flags: "lock six" }, [
  ["pijn verlichten", 0, 2, "day", "calm", "walk30 daily", ["Clamshell|3|15|30", "Side-Lying Leg Lift|3|15|30", "Glute Bridge|3|12|30", "Figure-4 Stretch|2|30s|10"], KC.less],
  ["kracht", 2, 6, "week3", "control", "stairs step bal", ["Hip Hitch|3|12|30", "Step-down|3|10|45", "Single-Leg Bridge|3|10|30", "Band Lateral Walk|3|12|45", "Side-Lying Leg Lift|3|15|30"]],
  ["terug naar sport", 6, 10, "week3", "jump", "run20 hop10 train", ["Lopen|1|15–20min|0", "Single-Leg RDL|3|8|45", "Step-down|3|12|45", "Pogo Hop|3|20|45", "Hip Hitch|3|12|30"], KC.run]]);
kineScheme("kine-kneeoa", "knee", "Knieartrose", "Slijtage van de knie: sterke benen en blijven bewegen helpen beter dan rusten. Lichte pijn tijdens het oefenen is niet schadelijk.", { flags: "lock six" }, [
  ["bewegen", 0, 4, "day", "rom", "settle slr chair", ["Quad Set|3|10|15", "Heel Slide|3|10|15", "Straight Leg Raise|3|10|30", "Sit-to-Stand|3|8|45", "Spinning|1|10–15min|0"]],
  ["kracht", 4, 12, "week3", "load", "stairs squat walk30 bal", ["Sit-to-Stand|3|12|45", "Step-up|3|10|45", "Glute Bridge|3|12|30", "Standing Hip Abduction|3|12|30", "Calf Raise|3|15|30", "Single-Leg Balance|3|20–30s|15", "Wandelen|1|20–30min|0"]],
  ["volhouden", 12, null, "week2", "keep", "daily night", ["Leg Press|3|10–12kg|90", "Bodyweight Squat|3|12|45", "Step-up|3|12|45", "Side-Lying Leg Lift|3|15|30", "Spinning|1|20–30min|0"]]]);
kineScheme("kine-tkr", "knee", "Knieprothese", "Na een nieuwe knie: eerst strekken en buigen, dan kracht en conditie.", { op: true, flags: "clot wound" }, [
  ["bewegen", 0, 6, "day3", "rom", "ext flex90 slr stick", ["Ankle Pumps|3|20|10", "Quad Set|3|10|15", "Heel Prop|3|60–120s|15", "Heel Slide|3|10|15", "Short Arc Quad|3|10|30", "Straight Leg Raise|3|10|30", "Wandelen|1|5–10min|0"], "Leg geen kussen onder je knie als je rust, anders leert ze niet strekken. Koel na het oefenen."],
  ["kracht", 6, 12, "day", "load", "flex120 chair stairs walk30", ["Spinning|1|10–20min|0", "Sit-to-Stand|3|10|45", "Step-up|3|10|45", "Glute Bridge|3|12|30", "Standing Hip Abduction|3|12|30", "Calf Raise|3|15|30", "Single-Leg Balance|3|20s|15"]],
  ["volhouden", 12, 26, "week3", "keep", "bal night ok", ["Leg Press|3|10–12kg|90", "Step-down|3|8–10|45", "Bodyweight Squat|3|12|45", "Side-Lying Leg Lift|3|15|30", "Spinning|1|20–30min|0", "Wandelen|1|30min|0"], "Wandelen, fietsen en zwemmen zijn ideaal. Overleg met je chirurg over lopen, voetbal of tennis."]]);

// ----- hip and thigh -----
kineScheme("kine-hamstring", "hip", "Hamstringscheur", "Na een verrekte of gescheurde hamstring: eerst bruggetjes, daarna excentrisch tot je weer kan sprinten.", { was: "Hamstring", op: true, flags: "bruise six" }, [
  ["bewegen", 0, 1, "day", "calm", "walk settle", ["Hamstring Heel Dig|4|20–30s|30", "Glute Bridge|3|12|30", "Heel Slide|3|10|15", "Standing Hip Abduction|3|12|30"], "Rek je hamstring nu niet hard: dat vertraagt de genezing."],
  ["kracht", 1, 4, "other", "load", "bridge bal walk30", ["Hamstring Walkout|3|6–8|45", "Single-Leg Bridge|3|8–10|30", "Single-Leg RDL|3|8|45", "Hamstring Slider|3|6–8|60", "Lopen|1|10–15min|0"], KC.run],
  ["terug naar sport", 4, 10, "week3", "sport", "str90 sprint train", ["Nordic Hamstring Curl|3|4–6|90", "Romanian Deadlift|3|8kg|90", "Hamstring Slider|3|8–10|60", "Sprint Build-up|6|1|90", "Cutting Drill|4|4|60"], "Blijf daarna de Nordic 1–2× per week doen: dat halveert ongeveer de kans op een nieuwe scheur."]]);
kineScheme("kine-groin", "hip", "Liesblessure", "Lies- en adductorklachten: je adductoren in stappen versterken, tot de Copenhagen-oefening, en je heup stabiliseren.", { flags: "bruise six" }, [
  ["pijn verlichten", 0, 2, "day", "iso", "squeeze walk30", ["Adductor Squeeze|5|10|30", "Glute Bridge|3|12|30", "Side-Lying Leg Lift|3|12|30", "Dead Bug|3|10|30"], KC.less],
  ["kracht", 2, 8, "week3", "load", "copen side30 settle", ["Copenhagen Plank|3|10–20s|45", "Side Lunge|3|10|45", "Adductor Squeeze|3|10|20", "Side Plank (left)|2|20–30s|15", "Side Plank (right)|2|20–30s|15", "90/90 Hip Switch|2|8–10|15"]],
  ["terug naar sport", 8, 14, "week3", "sport", "str90 sprint train", ["Copenhagen Plank|3|20–30s|45", "Side Lunge|3|12|45", "Lateral Hop|3|10|60", "Cutting Drill|4|4|60", "Sprint Build-up|5|1|90"]]]);
kineScheme("kine-gtps", "hip", "Pijn aan de zijkant van je heup", "Peesklachten of slijmbeursontsteking aan de buitenkant van de heup, vaak met pijn als je op die zij ligt.", { flags: "six stress" }, [
  ["pijn verlichten", 0, 4, "day", "iso", "night settle", ["Clamshell|3|10|30", "Glute Bridge|3|12|30", "Standing Hip Abduction|3|10|30", "Quad Set|2|10|15"], "Zit niet met gekruiste benen, hang niet op één heup en slaap met een kussen tussen je knieën. Rek de zijkant van je heup niet."],
  ["kracht", 4, 10, "week3", "load", "bal stairs walk30", ["Side-Lying Leg Lift|3|12–15|30", "Single-Leg Bridge|3|10|30", "Hip Hitch|3|12|30", "Band Lateral Walk|3|12|45", "Sit-to-Stand|3|12|45"]],
  ["volhouden", 10, null, "week2", "keep", "daily step", ["Step-down|3|10|45", "Single-Leg RDL|3|8|45", "Hip Hitch|3|12|30", "Side-Lying Leg Lift|3|15|30", "Wandelen|1|30min|0"]]]);
kineScheme("kine-hipoa", "hip", "Heupartrose", "Slijtage van de heup: soepel en sterk blijven, zodat je minder pijn hebt en langer actief blijft.", { flags: "six stress" }, [
  ["bewegen", 0, 4, "day", "rom", "settle chair", ["Knee-to-Chest Stretch|3|20–30s|10", "90/90 Hip Switch|2|8|15", "Glute Bridge|3|10|30", "Clamshell|3|12|30", "Spinning|1|10–15min|0"]],
  ["kracht", 4, 12, "week3", "load", "stairs bal walk30", ["Sit-to-Stand|3|12|45", "Step-up|3|10|45", "Standing Hip Abduction|3|12|30", "Single-Leg Bridge|3|8–10|30", "Couch Stretch|2|30s|10", "Wandelen|1|20–30min|0"]],
  ["volhouden", 12, null, "week2", "keep", "daily night", ["Bodyweight Squat|3|12|45", "Step-up|3|12|45", "Side-Lying Leg Lift|3|15|30", "Hip Hinge|3|10|30", "Spinning|1|20–30min|0"]]]);
kineScheme("kine-thr", "hip", "Heupprothese", "Na een nieuwe heup: veilig leren stappen, dan je bilspieren en conditie opbouwen.", { op: true, flags: "clot wound" }, [
  ["beschermen", 0, 6, "day3", "protect", "stick chair ok", ["Ankle Pumps|3|20|10", "Quad Set|3|10|15", "Glute Bridge|3|10|30", "Heel Slide|3|10|15", "Standing Hip Abduction|3|10|30", "Wandelen|1|5–15min|0"], "Volg de regels van je chirurg. Vaak: je heup niet voorbij 90° buigen, je benen niet kruisen en je been niet naar binnen draaien."],
  ["kracht", 6, 12, "day", "load", "walk stairs walk30", ["Sit-to-Stand|3|10|45", "Step-up|3|10|45", "Side-Lying Leg Lift|3|10–12|30", "Mini Squat|3|12|45", "Calf Raise|3|15|30", "Single-Leg Balance|3|20s|15", "Spinning|1|10–20min|0"]],
  ["volhouden", 12, 26, "week3", "keep", "bal night ok", ["Bodyweight Squat|3|12|45", "Hip Hitch|3|10|30", "Single-Leg Bridge|3|8–10|30", "Step-down|3|8|45", "Wandelen|1|30min|0"], "Wandelen, fietsen en zwemmen zijn ideaal. Overleg met je chirurg over lopen, voetbal of tennis."]]);

// ----- back and neck -----
kineScheme("kine-lowback", "back", "Lage rugpijn", "Rugpijn gaat meestal vanzelf over. Blijf bewegen, maak je romp en heupen sterker en leer weer vertrouwen op je rug.", { flags: "cauda weak six" }, [
  ["pijn verlichten", 0, 2, "day3", "calm", "sit30 walk30", ["Cat-Cow|2|10|10", "Pelvic Tilt|2|10|15", "Knee-to-Chest Stretch|2|30s|10", "Glute Bridge|2|10|30", "Wandelen|1|10–20min|0"], "Blijf niet in bed liggen: elk uur even bewegen helpt meer dan rust."],
  ["kracht", 2, 6, "other", "trunk", "side30 settle night", ["McGill Curl-up|3|6|20", "Bird Dog|3|8|20", "Side Plank (left)|3|15–30s|15", "Side Plank (right)|3|15–30s|15", "Glute Bridge|3|12|30", "Hip Hinge|3|10|30"]],
  ["volhouden", 6, null, "week2", "daily", "crate daily train", ["Goblet Squat|3|10kg|60", "Romanian Deadlift|3|8–10kg|90", "Farmer's Walk|3|30–40s|60", "Bird Dog|3|8|20", "Side Plank (left)|2|30s|15", "Side Plank (right)|2|30s|15"], "Begin licht en voeg elke week wat gewicht toe: je rug is gemaakt om te tillen."]]);
kineScheme("kine-hernia", "back", "Hernia en ischias", "Rugpijn die uitstraalt in je been. De meeste hernia's herstellen zonder operatie, vaak binnen 6 tot 12 weken.", { flags: "cauda weak six" }, [
  ["pijn verlichten", 0, 4, "day3", "calm", "leg sit30 night", ["Prone Press-up|3|10|15", "Pelvic Tilt|2|10|15", "Sciatic Nerve Glide|2|10|15", "Cat-Cow|2|8|10", "Wandelen|1|5–15min|0"], "Zoek de houding die de pijn uit je been haalt. Zakt de pijn verder naar je voet, stop dan met die oefening."],
  ["kracht", 4, 10, "other", "trunk", "leg side30 walk30", ["Bird Dog|3|8|20", "McGill Curl-up|3|6|20", "Side Plank (left)|3|15–30s|15", "Side Plank (right)|3|15–30s|15", "Glute Bridge|3|12|30", "Sciatic Nerve Glide|2|10|15"], "Til nog niets zwaars met een gebogen rug, zeker niet 's ochtends vroeg."],
  ["volhouden", 10, null, "week2", "daily", "crate daily train", ["Hip Hinge|3|10|30", "Goblet Squat|3|10kg|60", "Romanian Deadlift|3|8–10kg|90", "Bird Dog|3|10|20", "Farmer's Walk|3|30–40s|60"], "Begin licht en voeg elke week wat gewicht toe: je rug is gemaakt om te tillen."]]);
kineScheme("kine-neck", "back", "Nekpijn", "Nekpijn en spanning, ook na een whiplash: eerst bewegen, dan je nek en schouderbladen sterker maken.", { flags: "neck weak six" }, [
  ["bewegen", 0, 2, "day3", "calm", "neck night", ["Neck Rotation|2|10|10", "Chin Tuck|3|10|15", "Upper Trapezius Stretch|2|30s|10", "Scapular Squeeze|3|10|15", "Thoracic Rotation|2|8|15"], "Draag geen halskraag tenzij je arts het vraagt, en wissel vaak van houding."],
  ["kracht", 2, 8, "week3", "load", "screen settle", ["Isometric Neck|3|10|20", "Chin Tuck|3|12|15", "Band Row|3|12|45", "Prone Y-T-W|3|8|30", "Wall Slide|2|10|20"]],
  ["volhouden", 8, null, "week2", "keep", "daily train", ["Dumbbell Shrug|3|12kg|60", "Band Row|3|15|45", "Prone Y-T-W|3|10|30", "Isometric Neck|3|10|20", "Thoracic Extension|2|10|15"]]]);
if (KINE_KEEP) SCHEMES.push({ id: "kine-posture", name: "Houding", reg: "back", more: true, kine: true, stay: true, note: "Veel zitten: borst open, bovenrug sterk en heupen los, tegen stijfheid in nek en rug.",
  days: [{ name: "Oefeningen", focus: "Dagelijks of om de dag", ex: ["Doorway Pec Stretch|2|30–45s|10", "Thoracic Extension|2|8–10|15", "Prone Y-T-W|2|6–8|30", "Band Row|3|12|45", "Chin Tuck|2|10|15", "Couch Stretch|2|30–45s|10"].map(kineItem) }] });

// ----- shoulder -----
kineScheme("kine-shoulder", "shoulder", "Schouderpijn (impingement)", "Pijn bij het heffen van je arm, door de rotator cuff of slijmbeurs (bv. bij zwemmen, werpen, tennis of bankdrukken).", { was: "Schouder", flags: "arm weak six" }, [
  ["pijn verlichten", 0, 3, "day", "iso", "settle arm90", ["Pendulum|2|30s|10", "Isometric Shoulder Rotation|5|30s|30", "Scapular Squeeze|3|10|15", "Assisted Shoulder Raise|3|10|15", "Wall Slide|2|10|20"], "Werk even minder boven je hoofd en slaap niet op de pijnlijke schouder."],
  ["kracht", 3, 8, "other", "cuff", "armfull night band", ["Band External Rotation|3|12–15|30", "Band Internal Rotation|3|12–15|30", "Band Row|3|12|45", "Side-Lying External Rotation|3|12kg|45", "Scaption Raise|3|10kg|45", "Wall Push-up|3|12|45"]],
  ["terug naar sport", 8, 14, "week3", "overhead", "push10 throw train", ["Prone Y-T-W|3|8–10|30", "Band External Rotation|3|15|30", "Band Overhead Press|3|10|60", "Push-up|3|8–12|60", "Ball Wall Throw|3|15|45"]]]);
kineScheme("kine-cuffop", "shoulder", "Operatie rotator cuff", "Na het hechten van een pees in je schouder. De pees heeft ongeveer 3 maanden nodig voor je haar mag versterken.", { op: true, flags: "wound arm clot" }, [
  ["beschermen", 0, 6, "day3", "protect", "passive night ok", ["Pendulum|3|30s|10", "Table Slide|3|10|15", "Assisted Shoulder Raise|3|10|15", "Scapular Squeeze|3|10|15", "Wrist Mobility|2|15|10", "Grip Squeeze|3|10|15"], "Draag je draagdoek zoals afgesproken, vaak 4 à 6 weken. Til je arm niet zelf op: je andere arm doet het werk. Begin pas met bewegen als je chirurg het zegt."],
  ["bewegen", 6, 12, "day", "active", "arm90 half night", ["Assisted Shoulder Raise|3|10|15", "Assisted External Rotation|3|10|15", "Wall Slide|3|10|20", "Isometric Shoulder Rotation|5|10s|20", "Scapular Squeeze|3|12|15"], "Nog niets tillen, duwen of trekken met deze arm. Bij een grote scheur gaat alles trager."],
  ["kracht", 12, 20, "other", "cuff", "armfull band str80", ["Band External Rotation|3|12–15|30", "Band Internal Rotation|3|12–15|30", "Band Row|3|12|45", "Side-Lying External Rotation|3|12kg|45", "Scaption Raise|3|10kg|45", "Wall Push-up|3|12|45"], "Begin heel licht. Til nog niets zwaars boven je hoofd."],
  ["terug naar sport", 20, 32, "week3", "overhead", "push10 str90 throw ok", ["Prone Y-T-W|3|8–10|30", "Band Overhead Press|3|10|60", "Incline Push-up|3|8–12|60", "Band External Rotation|3|15|30", "Ball Wall Throw|3|15|45"]]]);
kineScheme("kine-frozen", "shoulder", "Frozen shoulder", "Een schouder die steeds stijver wordt. Het geneest traag, vaak 1 tot 2 jaar, maar oefenen op maat van de fase helpt.", { flags: "arm six" }, [
  ["pijn verlichten", 0, 12, "day", "calm", "night settle", ["Pendulum|3|30s|10", "Table Slide|2|10|15", "Assisted External Rotation|2|10|15", "Scapular Squeeze|2|10|15"], "Forceer niets: rek tot je spanning voelt, niet tot het pijn doet. Vraag je arts of een inspuiting in deze fase zin heeft."],
  ["bewegen", 12, 36, "day3", "rom", "passive half arm90", ["Assisted Shoulder Raise|3|10|15", "Assisted External Rotation|3|10|15", "Table Slide|3|10|15", "Towel Behind Back Stretch|3|30s|10", "Cross-Body Shoulder Stretch|3|30s|10", "Wall Slide|3|10|20"], "De pijn neemt af maar de stijfheid blijft: nu mag je steviger rekken."],
  ["kracht", 36, 60, "week3", "cuff", "armfull band daily", ["Band External Rotation|3|12–15|30", "Band Row|3|12|45", "Scaption Raise|3|10kg|45", "Wall Push-up|3|12|45", "Band Overhead Press|3|10|60", "Towel Behind Back Stretch|2|30s|10"]]]);
kineScheme("kine-disloc", "shoulder", "Schouder uit de kom", "Nadat je schouder uit de kom was en is teruggezet: beschermen, sterk en stabiel maken en dan pas weer sporten.", { op: true, flags: "arm weak" }, [
  ["beschermen", 0, 3, "day", "protect", "passive settle", ["Pendulum|2|30s|10", "Isometric Shoulder Rotation|5|10s|20", "Scapular Squeeze|3|10|15", "Grip Squeeze|3|10|15", "Wrist Mobility|2|15|10"], "Vermijd de werphouding: je arm opzij omhoog en naar buiten gedraaid. Draag je draagdoek zolang je arts het zegt."],
  ["kracht", 3, 12, "other", "cuff", "armfull band str80", ["Band External Rotation|3|12–15|30", "Band Internal Rotation|3|12–15|30", "Band Row|3|12|45", "Wall Push-up|3|12|45", "Scaption Raise|3|10kg|45", "Wall Slide|2|10|20"]],
  ["terug naar sport", 12, 24, "week3", "overhead", "push10 str90 throw ok", ["Push-up|3|8–12|60", "Plank Shoulder Tap|3|12–16|45", "Band Overhead Press|3|10|60", "Prone Y-T-W|3|8–10|30", "Ball Wall Throw|3|15|45"], "Ben je jong en doe je aan contactsport, dan is de kans op herhaling groot: bespreek met je arts of een operatie zin heeft."]]);

// ----- elbow, wrist and hand -----
kineScheme("kine-tennis", "arm", "Tenniselleboog", "Pijn aan de buitenkant van de elleboog: de polsstrekkers in stappen versterken.", { flags: "weak six" }, [
  ["pijn verlichten", 0, 2, "day", "iso", "cup settle", ["Isometric Wrist Extension|5|30–45s|45", "Wrist Extensor Stretch|2|30s|10", "Finger Extension|3|15|20", "Scapular Squeeze|2|10|15"], "Til met je handpalm naar boven en knijp minder hard in je muis, gereedschap of racket."],
  ["kracht", 2, 8, "other", "heavy", "grip daily", ["Eccentric Wrist Extension|3|15kg|45", "Forearm Rotation|3|10–15|30", "Grip Squeeze|3|10|20", "Band Row|3|12|45", "Wrist Extensor Stretch|2|30s|10"]],
  ["volhouden", 8, 14, "week2", "daily", "bag train", ["Reverse Curl|3|10–12kg|60", "Eccentric Wrist Extension|3|10kg|60", "Farmer's Walk|3|30–40s|60", "Forearm Rotation|3|12|30", "Band External Rotation|3|15|30"]]]);
kineScheme("kine-golfer", "arm", "Golferselleboog", "Pijn aan de binnenkant van de elleboog: de polsbuigers in stappen versterken.", { flags: "weak six" }, [
  ["pijn verlichten", 0, 2, "day", "iso", "cup settle", ["Isometric Wrist Flexion|5|30–45s|45", "Wrist Flexor Stretch|2|30s|10", "Grip Squeeze|2|10|20", "Scapular Squeeze|2|10|15"], "Doe even minder oefeningen met een harde greep, zoals optrekken en curls."],
  ["kracht", 2, 8, "other", "heavy", "grip daily", ["Eccentric Wrist Flexion|3|15kg|45", "Forearm Rotation|3|10–15|30", "Grip Squeeze|3|10|20", "Band Row|3|12|45", "Wrist Flexor Stretch|2|30s|10"]],
  ["volhouden", 8, 14, "week2", "daily", "bag train", ["Wrist Curl|3|10–12kg|60", "Hammer Curl|3|10–12kg|60", "Farmer's Walk|3|30–40s|60", "Forearm Rotation|3|12|30"]]]);
kineScheme("kine-wrist", "arm", "Polsbreuk", "Na een gebroken pols: je vingers en schouder blijven bewegen, daarna de pols zelf soepel en sterk maken.", { op: true, flags: "weak wound bone" }, [
  ["beschermen", 0, 6, "day3", "protect", "fist ok", ["Tendon Glides|3|10|10", "Finger Extension|2|10|15", "Scapular Squeeze|2|10|15", "Arm Circles|2|10|15"], "Beweeg je pols pas als je gips of spalk af mag. Je vingers, elleboog en schouder beweeg je vanaf dag 1."],
  ["bewegen", 6, 10, "day3", "hand", "wrist cup", ["Wrist Mobility|3|15|10", "Forearm Rotation|3|10|20", "Tendon Glides|2|10|10", "Wrist Flexor Stretch|2|20–30s|10", "Wrist Extensor Stretch|2|20–30s|10", "Grip Squeeze|3|10|20"]],
  ["kracht", 10, 16, "other", "daily", "grip bag push10", ["Wrist Curl|3|12kg|45", "Reverse Curl|3|12kg|45", "Forearm Rotation|3|12|30", "Grip Squeeze|3|12|20", "Wall Push-up|3|12|45", "Farmer's Walk|3|30s|60"]]]);
kineScheme("kine-carpal", "arm", "Carpaletunnelsyndroom", "Tintelingen in je duim, wijs- en middelvinger door druk op de zenuw in je pols.", { flags: "weak six" }, [
  ["pijn verlichten", 0, 6, "day3", "calm", "tingle settle", ["Tendon Glides|3|10|10", "Median Nerve Glide|2|10|10", "Wrist Mobility|2|10|10", "Wrist Flexor Stretch|2|20s|10"], "Draag 's nachts een spalk die je pols recht houdt, 6 weken lang."],
  ["volhouden", 6, 12, "other", "keep", "tingle grip daily", ["Median Nerve Glide|2|10|10", "Grip Squeeze|3|10|20", "Finger Extension|3|15|20", "Wrist Curl|2|15kg|45", "Scapular Squeeze|3|10|15"]]]);
