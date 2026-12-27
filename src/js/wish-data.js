// ---------- Words behind "Wat brengt je hier?" (tour): what a visitor types, in the 14 languages ----------
// One cell per language in the order of LANGS (nl;en;fr;es;de;it;pt;ru;zh;ar;hi;tr;id;ja); a row without ";" counts everywhere.
// Each word is the start of a word ("krachttrain" is found by "kracht"); "!" at the end = exactly that word;
// "首<手足" = 首, but not right after 手 or 足 (手首 is a wrist, 足首 an ankle).
const WISH_WORDS = {
  run: "loop|lopen!|hardlo|jog!|jogg|rennen!|marathon|hardlpe;run!|runs!|runn|jog!|jogg|marathon|runin;courir|cours a pied|course|coureu|jogg|footing|marathon;correr|corro!|corredor|carrera|running|trotar|marat;lauf|jogg|rennen!|marathon;correre|corro!|corsa|podis|running|maraton;correr|corro!|corrida|maraton;бег|пробеж|марафон;跑;الجري|ركض|ماراثون|جري!;दौड़|रनिंग|मैराथन|जॉगिंग;kosu!|kosuy|kosmak|kosma!|maraton;lari|berlari|maraton|jogging;走る|走り|ランニング|ランナー|マラソン|ジョギング",
  bike: "fiets|wielren|spinning|mountainbik;cycl|bike|biking|spinning|peloton;velo|cyclis|vtt!;bici|ciclis;rad!|radfahr|radeln|radsport|rennrad|fahrrad;bici|ciclis;bici|ciclis|pedalar;велос;骑|单车|自行车;دراج;साइकिल|साइकलिंग;bisiklet;sepeda|bersepeda;自転車|サイクリング",
  swim: "zwem|baantje;swim;nager|natation;nadar|natacion;schwimm;nuot;nadar|natacao;плава;游泳;سباح;तैर|स्विमिंग;yuzme;renang|berenang;水泳|泳",
  tri: "triat|триат|铁人三项|トライアスロン",
  walk: "wandel|stappen!;walk|hik;marche|marcher|randonn;camina|sender|pasear;spazier|wander|walk;cammin|passeggi|trekking;caminha|trilha;ходьб|ходить|прогул|гулят;走路|散步|徒步|步行|爬山;مشي;पैदल|टहल|वॉक;yuruyus|yurume;jalan kaki|berjalan;歩く|歩き|ウォーキング|散歩",
  row: "roei;row!|rowing;aviron|rameur;remo!|remar;ruder;canotta|remare;remo!|remar;гребл;划船;تجديف;रोइंग;kurek;dayung|mendayung;ローイング|ボート漕ぎ",
  str: "kracht|spier|sterk|fitness|gewichthef|halter|dumbbell|gym!|squat|bankdruk|deadlift|bodybuild|powerlift|gewichten|optrek|opdruk|armen!|afgetraind;strength|strong|muscl|weights!|weightlift|lift|gym!|dumbbell|barbell|squat|deadlift|bodybuild|powerlift|strenght|pull up|pull-up|push up|push-up|jacked|shredded|ripped|tone up|toned|toning|tone my;force!|renforc|muscul|muscl|halter|salle de sport|plus fort|muscu;fuerza|fuerte|muscul|pesas|gimnasio|gym!;kraft|muskel|stark!|starker|staerker|hantel|fitnessstudio|gym!|gewichte!;forza|forte!|muscol|muscul|pesi!|palestra;forca|forte!|muscul|pesos!|ginasio|academia|hipertrof;силов|сила!|силу!|силы!|сильнее|мышц|тренажерн|штанг|гантел|желез|качать|качаться|качалк|накача|подкача|тренажер;力量|肌肉|增肌|健身|举重|哑铃|杠铃|举铁|撸铁;قوة|عضلات|العضل|أثقال|أقوى;ताकत|मांसपेश|मसल|स्ट्रेंथ|जिम|मज़बूत|वेट!|बॉडी बना;guc!|guclen|kuvvet|kas!|kaslar|agirlik cal|spor salonu|agirlik;otot|kekuatan|kuat|beban!|gym!;筋力|筋肉|筋トレ|ジム|ウエイト|ウェイト|強く",
  mus: "spiermassa|spieren op|spieren bij|spieropbouw|gespierd|bodybuild|massa kweken;build muscle|muscle mass|gain muscle|bigger|bulk|bodybuild|hypertroph|jacked;prendre du muscle|masse musc|muscler|gagner du muscle|developper mes muscles;ganar musculo|masa muscular|musculo;muskelaufbau|muskeln auf|muskelmasse;massa muscol|mettere su muscoli|aumentare i muscoli|sviluppare i muscoli|mettere massa;massa muscul|ganhar musculo|musculos|ganhar massa;нарастить|набрать масс|мышечн масс;增肌|练肌肉|长肌肉;بناء العضلات|كتلة عضلية;मांसपेशियाँ बनाना|मांसपेशियां बनाना|मसल बनाना|बॉडी बना;kas yap|kas kutle|kas kazan;membentuk otot|massa otot|menambah otot;筋肉をつけ|筋肉を増|筋肥大",
  core: "core!|coreoef|core-|buik|sixpack|romp!|rompstab|plank;core!|abs!|six pack|sixpack|belly|abdom|plank;gainage|abdo|ventre|core!;core!|abdom|barriga|plancha;core!|core-|rumpf|bauch|sixpack;core!|addom|pancia|plank;core!|abdom|barriga|prancha;кор!|кора!|пресс!|живот|планк;核心|腹肌|肚子;البطن|الجذع|الكور;कोर|पेट|एब्स|प्लैंक;core!|karin|gobek|plank;core!|perut|sixpack|plank|otot inti;体幹|腹筋|お腹|コア|プランク",
  mob: "stretch|rekken!|rekoef|soepel|lenig|mobili|flexib|stijf|stijve;stretch|flexib|mobility|supple|stiff;etir|soupl|mobilite|raide|stretch|assoupl;estir|flexib|movilidad|elasticidad|rigid;dehn|stretch|bewegl|mobilitat|flexib|steif;allung|stretch|flessib|mobilita|rigid;along|flexib|mobilidade|rigid;растяжк|растяжек|растяг|гибк|гибче|мобильност|подвижн;拉伸|柔韧|柔软|伸展|僵硬;تمدد|إطالة|مرونة;स्ट्रेच|लचील|लचक;esne|germe|mobilite;peregangan|lentur|fleksib|mobilitas|kaku;ストレッチ|柔軟|柔らか",
  yoga: "yoga|ioga!|йог|瑜伽|يوغا|योग|योगा|ヨガ",
  med: "mediter|meditat|mindful;meditat|mindful;medit|pleine conscience;medit|mindful;meditat|meditier|achtsam;medit|mindful;medit|mindful;медит;冥想|正念;التأمل|تأمل;मेडिटेशन|ध्यान लगा;medit|farkindalik;meditasi;瞑想|マインドフル",
  calm: "stress|ontspan|ademhal|slaap|slapen!|piekeren;stress|relax|breath|sleep|calm|anxi;stress|detend|detente|relax|respir|sommeil|dormir;estres|relaj|respir|dormir;stress|entspann|atem|atmung|schlaf;stress|rilass|respir|dormire|sonno;stress|estresse|relax|respir|dormir;стресс|рассла|дыха|сон!|спать;压力|放松|呼吸|睡眠|睡觉|减压;توتر|استرخاء|تنفس|النوم|أنام|انام;तनाव|स्ट्रेस|साँस|सांस|नींद;stres|rahatla|nefes|uyku|uyumak|uyuyam;stres|rileks|relaks|napas|pernapasan|tidur;ストレス|リラックス|呼吸|睡眠|眠り",
  fit: "conditie|fit!|fitter|gezond|uithouding|energie|in vorm|cardio|meer bewegen|bewegen!|in mijn vel;fit!|fitter|fitness|health|stamina|endurance|energy|in shape|cardio|conditioning|get moving|moving!|get active;forme!|sante|endurance|energie|cardio|condition physique|bouger|reprendre le sport|reprendre du sport;en forma|salud|resistencia|energia|cardio|condicion fisica;fit!|fitter|fitness!|gesund|ausdauer|energie|cardio|kondition;in forma|salute|resistenza|energia|cardio|fiato;em forma|saude|resistencia|energia|cardio|condicao fisica;в форм|здоров|вынослив|энерги|кардио;健康|体能|耐力|精力|有氧|体力;لياقة|صحتي|صحة|تحمل|طاقة|كارديو;फिट|फ़िट|सेहत|स्वास्थ्य|स्टैमिना|ऊर्जा|कार्डियो;fit!|forma gir|formda|saglik|dayanikl|kondisyon|enerji|kardiyo|zinde;bugar|kebugaran|sehat|stamina|energi|kardio|fit!;健康|体力|持久力|フィット|元気|有酸素|運動不足",
  fat: "afval|gewicht verlie|gewicht kwijt|kilo!|kilos!|vermager|slank|vet!|vetverl|vetverbr|buikvet|droog train|droogtrain;lose|losing|weight loss|fat!|slim|overweight;maigr|perdre du poids|perdre du ventre|perdre des kilos|mincir|graisse;adelgaz|perder peso|bajar de peso|perder grasa|perder kilos;abnehm|abzunehm|fett!|schlank|kilos|ubergewicht;dimagr|perdere peso|perdere kili|grasso;emagre|perder peso|perder gordura|perder quilos;похуд|сбросить вес|скинуть вес|жир;减肥|减重|减脂|瘦;إنقاص الوزن|خسارة الوزن|أخسر|حرق الدهون|دهون|إنقاص وزن|انقاص وزن|انحف|أنحف|تخسيس;वज़न कम|वजन कम|वज़न घटा|वजन घटा|मोटापा|चर्बी|पेट कम;kilo ver|zayifla|yag yak;turun berat|menurunkan berat|menurunkan badan|kurus|lemak|langsing;痩せ|やせ|ダイエット|減量|脂肪",
  begin: "beginner|beginnen!|beginnend|nooit|onervaren;beginner|never|new to|novice;debut|jamais|commenc;principiante|empezar|nunca;anfang|einsteig|noch nie;principiant|iniziare;inician|comecar|nunca;начина|новичок|никогда;初学|新手|刚开始|零基础;مبتدئ;शुरुआत|बिगिनर|नौसिखि;yeni basl|acemi|baslangic;pemula|baru mulai;初心者|初めて",
  home: "thuis|zonder materiaal|zonder toestel;home!|no equipment|without equipment|bodyweight;maison|sans materiel|chez moi|domicile;en casa|sin material|sin equipo;zuhause|zu hause|daheim|ohne gerate;a casa|in casa|senza attrezz;em casa|sem equip|sem mater;дома!|без оборуд|без инвент|домашн;在家|家里|无器械|徒手;في البيت|في المنزل|بدون معدات;घर|बिना उपकरण;evde|ekipmansiz|aletsiz;di rumah|tanpa alat;自宅|家で|器具なし|自重",
  out: "buiten!|park!|calisthenics;outdoor|outside|park!|calisthenics;dehors|exterieur|parc!|callisth;aire libre|parque|calisten;draussen|draußen|park!|calisthenics;aperto|parco|calisthenics;ar livre|parque|calisten;на улице|парк|воркаут;户外|公园;الهواء الطلق|الحديقة;पार्क|बाहर;acik hava|park;luar ruangan|taman;屋外|公園|外で",
  pilates: "pilates|пилатес|普拉提|بيلاتس|पिलेट्स|पिलाटेस|ピラティス",
  zumba: "zumba|зумба|尊巴|زومبا|ज़ुम्बा|ズンバ",
  bbb: "billen|bilspier|bbb!;glute|booty|butt!;fessier;gluteos;po!|gesass|gesaß;glutei;gluteos|bumbum;ягодиц|попа!|попу!|попк;翘臀|臀部;الأرداف|المؤخرة;ग्लूट्स;popo!|kalca kas;bokong;お尻|ヒップアップ",
  bootcamp: "bootcamp|hiit|буткемп|хиит",
  bodypump: "bodypump|body pump",
  crossfit: "crossfit|кроссфит|كروس فيت|क्रॉसफिट|クロスフィット",
  hyrox: "hyrox",
  "sp-football": "voetbal;football|soccer|footy;football|foot!;futbol;fussball|fußball;calcio;futebol;футбол;足球;كرة القدم|كرة قدم;फुटबॉल|फ़ुटबॉल;futbol;sepak bola|sepakbola|futsal|main bola;サッカー",
  "sp-hockey": "hockey|хоккей|冰球|曲棍球|هوكي|हॉकी|hokey|hoki!|ホッケー",
  "sp-basket": "basket|baloncesto|баскетбол|篮球|كرة السلة|बास्केटबॉल|バスケ",
  "sp-volley": "volley|voley|voleibol|voli!|волейбол|排球|الكرة الطائرة|वॉलीबॉल|バレーボール",
  "sp-handball": "handbal|balonmano|pallamano|andebol|handebol|гандбол|手球|كرة اليد|हैंडबॉल|hentbol|bola tangan|ハンドボール",
  "sp-racket": "tennis!|tennisse|tenis!|tennisspiel|padel|squashen|badminton|теннис|падел|бадминтон|网球|羽毛球|تنس|بادل|टेनिस|बैडमिंटन|bulu tangkis|テニス|バドミントン",
  "sp-golf": "golf!|golfen|golfer|гольф|高尔夫|جولف|غولف|गोल्फ|ゴルフ",
  "sp-combat": "boks|box!|boxe|boxing|boxeo|kickbox|vechtsport|martial|marciales|marziali|kampfsport|judo|karate|mma!|jiu|taekwondo|бокс!|боксом|единоборств|дзюдо|拳击|格斗|武术|ملاكمة|القتالية|बॉक्सिंग|मुक्केबाज़ी|dovus|tinju|bela diri|ボクシング|格闘技|空手|柔道",
  "sp-ski": "ski!|skien|skier|skiing|skifahr|skilauf|skivakantie|skireis|snowboard|esqui|sciare|лыж|сноуборд|滑雪|تزلج|स्कीइंग|kayak!|スキー|スノーボード"
};
// What you want to reach, shown next to the routines that serve it (WISH_GOALS in wish.js); "cond" also puts cardio in the week.
const WISH_WHY = {
  cond: "conditie|loopconditie|uithouding|cardio;stamina|endurance|cardio|conditioning;endurance|cardio|condition physique;resistencia|cardio|condicion fisica;ausdauer|cardio|kondition;resistenza|cardio|fiato;resistencia|cardio|condicao fisica;вынослив|кардио;体能|耐力|有氧|体力;تحمل|كارديو;स्टैमिना|कार्डियो;dayanikl|kondisyon|kardiyo;stamina|kardio|kebugaran;体力|持久力|有酸素",
  stress: "stress|ontspan|piekeren;stress|relax|calm|anxi;stress|detend|detente|relax;estres|relaj;stress|entspann;stress|rilass;stress|estresse|relax;стресс|рассла;压力|放松|减压;توتر|استرخاء;तनाव|स्ट्रेस;stres|rahatla;stres|rileks|relaks;ストレス|リラックス",
  sleep: "slaap|slapen!;sleep;sommeil|dormir;dormir;schlaf;dormire|sonno;dormir;сон!|спать;睡眠|睡觉;النوم|أنام|انام;नींद;uyku|uyumak|uyuyam;tidur;睡眠|眠り",
  supple: "soepel|lenig|stijf|stijve;supple|stiff|flexib;soupl|assoupl|raide;flexib|elasticidad|rigid;bewegl|flexib|steif;flessib|rigid;flexib|rigid;гибк|гибче;柔韧|柔软|僵硬;مرونة;लचील|लचक;esne;lentur|fleksib|kaku;柔軟|柔らか",
  health: "gezond;health;sante;salud;gesund;salute;saude;здоров;健康;صحتي|صحة;सेहत|स्वास्थ्य;saglik;sehat;健康"
};
// Pain: only with one of these words next to a part of the body does FPT put a rehab program in the week.
const WISH_PAIN = "pijn|last van|blessure|klacht|revalid|doet zeer|doen zeer|zere|verzwik|verstuik|hielspoor|tennisarm|ischias;pain|ache|hurt|injur|rehab|sore|sprain|twisted|bad knee|bad back|bad shoulder|bad hip|bad ankle|bad neck|sciatic|fasciitis|shin splint|tennis elbow;mal au|mal aux|mal de|mal a |douleur|bless;dolor|duele|lesion|molestia;schmerz|verletz|beschwerd|weh!;dolor|mal di|male a|infortun|fa male|fanno male;dor!|dores|lesao|doi!;боль|боли|болит|болят|травм;痛|疼|受伤;ألم|آلام|إصابة|وجع|تؤلم|يؤلم|يوجع|توجع|الم في;दर्द|चोट;agri|sakatl;nyeri|sakit|cedera;痛|ケガ|怪我";
// After surgery, a fracture or a tear FPT does not pick a program itself: healing time and your physiotherapist come first.
const WISH_OP = "operatie|geopereerd|breuk|gebroken|gescheurd|prothese|kruisband|meniscus|nieuwe heup|nieuwe knie|kunstheup|kunstknie|keizersnede|gekraakte;surger|operat|fractur|broken|torn!|replacement|broke my|i broke|tore!|acl!|cruciate|meniscus|rotator cuff|new hip|new knee|c-section|cesarean|caesarean;opere|operation|fractur|dechir|prothese|casse!|cesarienne;operac|operad|cirug|fractur|rotura|protesis|operaron|operar|rompi|roto!|rota!|cesarea;operation|operiert|bruch|gebrochen|gerissen|prothese|kreuzband|meniskus|banderri|sehnenri|muskelfaserri|kaiserschnitt|muskelri;operaz|operat|frattur|protesi|rotto|rotta;operac|operad|cirurg|fratur|rutura|protese|quebrei|quebrou|quebrad;операц|перелом|разрыв|протез|сломал|сломан;手术|骨折|撕裂;عملية|جراحة|كسر|تمزق|انكسر;ऑपरेशन|सर्जरी|फ्रैक्चर|टूट;ameliyat|kirik|yirtik|protez|kirild|kirdi;operasi|patah|robek;手術|骨折|断裂";
const WISH_PARTS = {
  "kine-lowback": "rug!|rugpijn|rugklacht|onderrug|hernia|ischias|keizersnede;back!|backache|backpain|lumbar|sciatic|c-section|cesarean|caesarean|sciatica;dos!|lombal|lombaire|lumbago;espalda|lumbar|lumbago;rucken|kreuzschmerz|bandscheib;schiena|lombar;costas|lombar|coluna;спин|поясниц|спину;腰|背;ظهر;कमर|पीठ;bel!|belim|bel agr|sirt;punggung|pinggang;腰|背中",
  "kine-neck": "nek!|nekpijn|nekklacht;neck;nuque|cou!|cervical;cuello|cervical;nacken;collo!|cervical;pescoco|cervical;шея|шеи|шею|шее;颈|脖;رقب;गर्दन;boyun|boynu|boynum;leher;首<手足",
  "kine-shoulder": "schouder;shoulder|rotator cuff;epaule;hombro;schulter;spalla|spalle;ombro;плеч;肩;كتف;कंध;omuz|omzu;bahu;肩",
  "kine-pfps": "knie|kruisband|meniscus;knee|acl!|cruciate|meniscus;genou;rodilla;knie|kreuzband|meniskus;ginocchi;joelho;колен;膝;ركبة|ركبت;घुटन;diz!|dizim|diz agr|dizler|dizimde|dizde;lutut;膝|ひざ",
  "kine-ankle": "enkel!|enkels|enkelpijn|verstuik;ankle|sprain;cheville;tobillo;knochel|sprunggelenk;caviglia;tornozelo;лодыж|голеностоп;踝;كاحل;टखन;ayak bileg;pergelangan kaki;足首",
  "kine-gtps": "heup;hip!|hips!;hanche;cadera;hufte|hueft;anca!;quadril|anca!;бедр|тазобедр;髋;ورك;कूल्ह;kalca;pinggul;股関節",
  "kine-tennis": "elleboog|tennisarm;elbow;coude!;codo!;ellbogen|ellenbogen|tennisarm;gomito;cotovelo;локоть|локте|локтя;肘;مرفق|كوع;कोहनी;dirsek|dirseg;siku;肘",
  "kine-heel": "hiel|hielspoor;heel|plantar;talon;talon!|plantar;ferse;tallone|plantar;calcanhar;пятк;脚跟|足底;كعب;एड़ी;topuk|topug;tumit;かかと",
  "kine-achilles": "achil|aquil|ахилл|跟腱|أخيل|एकिलीज|asil tendon|アキレス",
  "kine-shin": "scheen|shin splint;shin!|shins!;periostite|tibia;periostitis|espinilla|tibia;schienbein;tibia|periostite;canela;голень|голени|голеней;胫骨;قصبة الساق;पिंडली;kaval;tulang kering;すね|脛"
};
// "geen kracht", "zonder lopen": the word right before it takes it out again.
const WISH_NOT = ["geen", "niet", "zonder", "no", "not", "without", "pas de", "sans", "sin", "kein", "keine", "nicht", "ohne", "senza", "non", "sem", "nao", "без", "не", "不想", "不", "بدون", "لا", "tanpa", "tidak",
  "haat", "hekel aan", "geen zin in", "don't want to", "dont want to", "don't like", "dont like", "not into", "hate", "hate the", "can't", "cant", "cannot", "veux pas", "veux pas de", "aime pas", "no quiero", "no me gusta", "odio", "non voglio", "non mi piace", "nao quero", "nao gosto de", "odeio", "не хочу", "не люблю", "ненавижу", "不做", "不要", "不用", "لا أريد", "لا اريد", "tidak mau", "tidak suka", "ga mau", "gak mau", "nggak mau"];
// "Niet" achter het woord (Turks, Japans, Hindi): getest op wat er vlak na het woord staat.
const WISH_NOT_AFTER = [
  "^\\p{L}*\\s*(?:(?:yapmak|yapmayi|gitmek)\\s+)?(?:istemiyorum|istemem|istemiyoruz|sevmiyorum|yok(?!\\p{L})|olmasin)",
  "^[ぁ-んァ-ヶー]{0,4}?(?:たくない|たくありません|はなし|なしで|は嫌|が嫌|は好きではない|は好きじゃない|はしない|はしたくない)",
  "^[\\p{L}\\p{M}]*\\s*(?:(?:करना|बिल्कुल)\\s+)?नहीं(?=\\s*(?:चाहत|पसंद|करन|[,।.]|$))"
];
// The weekdays, Monday first: full names in every form that is typed, one row a day.
const WISH_DAYS = [
  "maandag|ma-avond;monday;lundi;lunes;montag;lunedi;segunda!|segunda-feira|segundas;понедельник;;الاثنين|الإثنين|الأثنين;सोमवार;pazartesi;senin!;月曜",
  "dinsdag;tuesday;mardi;martes;dienstag;martedi;terca;вторник;;الثلاثاء;मंगलवार;sali!|sali gun;selasa;火曜",
  "woensdag;wednesday;mercredi;miercoles;mittwoch;mercoledi;quarta!|quarta-feira|quartas;сред!|среда!|среду!|средам!;;الأربعاء|الاربعاء;बुधवार;carsamba;rabu!;水曜",
  "donderdag;thursday;jeudi;jueves;donnerstag;giovedi;quinta!|quinta-feira|quintas;четверг;;الخميس;गुरुवार|गुरूवार|बृहस्पतिवार;persembe;kamis;木曜",
  "vrijdag;friday;vendredi;viernes;freitag;venerdi;sexta!|sexta-feira|sextas;пятниц;;الجمعة;शुक्रवार;cuma!|cumalari|cuma gun;jumat|jum'at;金曜",
  "zaterdag|'s zaterdags;saturday;samedi;sabado;samstag|sonnabend;sabato;sabado;суббот;;السبت;शनिवार;cumartesi;sabtu;土曜",
  "zondag;sunday;dimanche;domingo;sonntag;domenica;domingo;воскресен;;الأحد|الاحد;रविवार|इतवार;pazar!|pazar gun|pazarlari;hari minggu|minggu pagi;日曜"
];
// Short forms only count in a list of at least two ("ma wo vr", "mon, wed, fri"): alone "do" or "zo" is just a word.
const WISH_SHORT = [["ma", "di", "wo", "do", "vr", "za", "zo"], ["mon", "tue|tues", "wed", "thu|thur|thurs", "fri", "sat", "sun"], ["lun", "mar", "mer", "jeu", "ven", "sam", "dim"],
  ["mo", "di", "mi", "do", "fr", "sa", "so"], ["пн", "вт", "ср", "чт", "пт", "сб", "вс"]];
// Every day: seven times a week (not read from a sentence about pain: "elke dag pijn").
const WISH_DAILY = "elke dag|iedere dag|dagelijks|elke ochtend|elke avond;every day|everyday|daily|every morning|every evening|every night;tous les jours|chaque jour|quotidien;todos los dias|cada dia|a diario;jeden tag|taglich;tutti i giorni|ogni giorno|quotidian;todos os dias|diariamente|cada dia;каждый день|ежедневно;每天|天天|每日;كل يوم|يوميا;रोज़|रोज|हर दिन|प्रतिदिन;her gun;setiap hari|tiap hari;毎日|毎朝|毎晩";
// Twice, where that is one word.
const WISH_TWICE = "مرتين|مرتان";

// How often: "3 keer", "drie dagen", "2x". Numbers 1 to 6 as words, and what may follow them.
const WISH_NUM = "een,twee,drie,vier,vijf,zes;one|once,two|twice,three|thrice,four,five,six;une|un,deux,trois,quatre,cinq,six;una|un,dos,tres,cuatro,cinco,seis;ein|einen,zwei,drei,vier,funf,sechs;una|un,due,tre,quattro,cinque,sei;uma|um,dois|duas,tres,quatro,cinco,seis;один,два,три,четыре,пять,шесть;一,两|二,三,四,五,六;واحدة,اثنين,ثلاثة|ثلاث,أربعة|أربع,خمسة|خمس,ستة|ست;एक,दो,तीन,चार,पाँच|पांच,छह;bir,iki,uc,dort,bes,alti;satu,dua,tiga,empat,lima,enam;一,二,三,四,五,六";
const WISH_UNIT = "x!|keer|maal|dag|training|sessie;x!|times|day|session|workout|a week|per week;fois|jour|seance;veces|dia|sesion;x!|mal!|tag|einheit;volte|giorn|allenament;vezes|dia|treino;раз|дня|дней|день|трениров;次|天;مرات|أيام|ايام|يوم;बार|दिन;kez|kere|gun|defa;kali|hari;回|日";
const WISH_WEEKEND = "weekend|week-end|wochenende|fin de semana|fines de semana|fine settimana|fim de semana|выходны|周末|عطلة نهاية|सप्ताहांत|वीकेंड|hafta sonu|akhir pekan|週末";
const WISH_RACE = "wedstrijd|marathon|race!;race!|marathon;course officielle|marathon;carrera popular|marat;wettkampf|marathon;gara!|maraton;prova!|maraton;марафон|забег;马拉松|比赛;ماراثون|سباق;मैराथन;maraton|yaris;maraton|lomba;マラソン|大会";
// The examples on the slide: [symbol, short text, the sentence it types for you].
const WISH_EX = [
  ["💪", "Spieren opbouwen", "Ik wil trainen om spieren op te bouwen."],
  ["⚖️", "Afvallen", "Ik wil afvallen en me fitter voelen, 3 dagen per week."],
  ["🏃", "Beter lopen", "Ik wil mijn loopconditie verbeteren en combineren met enkele kracht-, core- en stretchoefeningen."],
  ["🏅", "Marathontraining", "Ik train voor een marathon en wil 4 dagen per week lopen, met wat kracht."],
  ["❤️", "Gezond blijven", "Ik wil gezond blijven met wandelen en kracht, 3 dagen per week."],
  ["🏠", "Thuis beginnen", "Ik ben beginner en wil thuis kracht trainen zonder materiaal, met wat core."],
  ["🧘", "Soepel en minder stress", "Ik wil soepeler worden met yoga en minder stress door ademhaling."],
  ["🩹", "Lage rugpijn", "Ik heb last van lage rugpijn en wil weer pijnvrij wandelen."],
].filter(x => KINE_ON || x[0] !== "🩹");
