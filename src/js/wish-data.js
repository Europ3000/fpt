// ---------- Words behind "Wat brengt je hier?" (tour): what a visitor types, in the 14 languages ----------
// One cell per language in the order of LANGS (nl;en;fr;es;de;it;pt;ru;zh;ar;hi;tr;id;ja); a row without ";" counts everywhere.
// Each word is the start of a word ("krachttrain" is found by "kracht"); "!" at the end = exactly that word.
const WISH_WORDS = {
  run: "loop|lopen!|hardlo|jog|rennen!|marathon;run!|runs!|runn|jog|marathon;courir|cours a pied|course|coureu|jogg|footing|marathon;correr|corro!|corredor|carrera|running|trotar|marat;lauf|jogg|rennen!|marathon;correre|corro!|corsa|podis|running|maraton;correr|corro!|corrida|maraton;бег|пробеж|марафон;跑;جري|ركض|ماراثون;दौड़|रनिंग|मैराथन|जॉगिंग;kosu!|kosuy|kosmak|kosma!|maraton;lari|berlari|maraton|jogging;走る|走り|ランニング|ランナー|マラソン|ジョギング",
  bike: "fiets|wielren|spinning|mountainbik;cycl|bike|biking|spinning;velo|cyclis|vtt!;bici|ciclis;rad!|radfahr|radeln|radsport|rennrad|fahrrad;bici|ciclis;bici|ciclis|pedalar;велос;骑|单车|自行车;دراج;साइकिल|साइकलिंग;bisiklet;sepeda|bersepeda;自転車|サイクリング",
  swim: "zwem;swim;nager|natation;nadar|natacion;schwimm;nuot;nadar|natacao;плава;游泳;سباح;तैर|स्विमिंग;yuzme;renang|berenang;水泳|泳",
  tri: "triat|триат|铁人三项|トライアスロン",
  walk: "wandel|stappen!;walk|hik;marche|marcher|randonn;camina|sender|pasear;spazier|wander|walk;cammin|passeggi|trekking;caminha|trilha;ходьб|ходить|прогул|гулят;走路|散步|徒步|步行;مشي;पैदल|टहल|वॉक;yuruyus|yurume;jalan kaki|berjalan;歩く|歩き|ウォーキング|散歩",
  row: "roei;row!|rowing;aviron|rameur;remo!|remar;ruder;canotta|remare;remo!|remar;гребл;划船;تجديف;रोइंग;kurek;dayung|mendayung;ローイング|ボート漕ぎ",
  str: "kracht|spier|sterk|fitness|gewichthef|halter|dumbbell|gym!|squat|bankdruk|deadlift|bodybuild|powerlift;strength|strong|muscl|weights!|weightlift|lift|gym!|dumbbell|barbell|squat|deadlift|bodybuild|powerlift;force!|renforc|muscul|muscl|halter|salle de sport|plus fort;fuerza|fuerte|muscul|pesas|gimnasio|gym!;kraft|muskel|stark!|starker|staerker|hantel|fitnessstudio|gym!;forza|forte!|muscol|muscul|pesi!|palestra;forca|forte!|muscul|pesos!|ginasio|academia|hipertrof;силов|сила!|силу!|силы!|сильнее|мышц|тренажерн|штанг|гантел;力量|肌肉|增肌|健身|举重|哑铃|杠铃;قوة|عضلات|العضل|أثقال|أقوى;ताकत|मांसपेश|मसल|स्ट्रेंथ|जिम|मज़बूत;guc!|guclen|kuvvet|kas!|kaslar|agirlik cal|spor salonu;otot|kekuatan|kuat|beban!|gym!;筋力|筋肉|筋トレ|ジム|ウエイト|ウェイト|強く",
  mus: "spiermassa|spieren op|spieren bij|spieropbouw|gespierd|bodybuild;build muscle|muscle mass|gain muscle|bigger|bulk|bodybuild|hypertroph;prendre du muscle|masse musc|muscler|gagner du muscle|developper mes muscles;ganar musculo|masa muscular|musculo;muskelaufbau|muskeln auf|muskelmasse;massa muscol|mettere su muscoli|aumentare i muscoli|sviluppare i muscoli;massa muscul|ganhar musculo|musculos;нарастить|набрать масс|мышечн масс;增肌|练肌肉|长肌肉;بناء العضلات|كتلة عضلية;मांसपेशियाँ बनाना|मांसपेशियां बनाना|मसल बनाना;kas yap|kas kutle|kas kazan;membentuk otot|massa otot|menambah otot;筋肉をつけ|筋肉を増|筋肥大",
  core: "core!|coreoef|core-|buik|sixpack|romp!|rompstab|plank;core!|abs!|six pack|sixpack|belly|abdom|plank;gainage|abdo|ventre|core!;core!|abdom|barriga|plancha;core!|core-|rumpf|bauch|sixpack;core!|addom|pancia|plank;core!|abdom|barriga|prancha;кор!|кора!|пресс!|живот|планк;核心|腹肌|肚子;البطن|الجذع|الكور;कोर|पेट|एब्स|प्लैंक;core!|karin|gobek|plank;core!|perut|sixpack|plank|otot inti;体幹|腹筋|お腹|コア|プランク",
  mob: "stretch|rekken!|rekoef|soepel|lenig|mobili|flexib|stijf|stijve;stretch|flexib|mobility|supple|stiff;etir|soupl|mobilite|raide|stretch;estir|flexib|movilidad|elasticidad|rigid;dehn|stretch|bewegl|mobilitat|flexib|steif;allung|stretch|flessib|mobilita|rigid;along|flexib|mobilidade|rigid;растяж|растяг|гибк|гибче|мобильност|подвижн;拉伸|柔韧|柔软|伸展|僵硬;تمدد|إطالة|مرونة;स्ट्रेच|लचील|लचक;esne|germe|mobilite;peregangan|lentur|fleksib|mobilitas|kaku;ストレッチ|柔軟|柔らか",
  yoga: "yoga|ioga!|йог|瑜伽|يوغا|योग|योगा|ヨガ",
  med: "mediter|meditat|mindful;meditat|mindful;medit|pleine conscience;medit|mindful;meditat|meditier|achtsam;medit|mindful;medit|mindful;медит;冥想|正念;التأمل|تأمل;मेडिटेशन|ध्यान लगा;medit|farkindalik;meditasi;瞑想|マインドフル",
  calm: "stress|ontspan|ademhal|slaap|slapen!|piekeren;stress|relax|breath|sleep|calm|anxi;stress|detend|detente|relax|respir|sommeil|dormir;estres|relaj|respir|dormir;stress|entspann|atem|atmung|schlaf;stress|rilass|respir|dormire|sonno;stress|estresse|relax|respir|dormir;стресс|рассла|дыха|сон!|спать;压力|放松|呼吸|睡眠|睡觉;توتر|استرخاء|تنفس|النوم;तनाव|स्ट्रेस|साँस|सांस|नींद;stres|rahatla|nefes|uyku;stres|rileks|relaks|napas|pernapasan|tidur;ストレス|リラックス|呼吸|睡眠|眠り",
  fit: "conditie|fit!|fitter|gezond|uithouding|energie|in vorm|cardio|meer bewegen;fit!|fitter|fitness|health|stamina|endurance|energy|in shape|cardio|conditioning;forme!|sante|endurance|energie|cardio|condition physique|bouger;en forma|salud|resistencia|energia|cardio|condicion fisica;fit!|fitter|fitness!|gesund|ausdauer|energie|cardio|kondition;in forma|salute|resistenza|energia|cardio|fiato;em forma|saude|resistencia|energia|cardio|condicao fisica;в форм|здоров|вынослив|энерги|кардио;健康|体能|耐力|精力|有氧|体力;لياقة|صحتي|صحة|تحمل|طاقة|كارديو;फिट|फ़िट|सेहत|स्वास्थ्य|स्टैमिना|ऊर्जा|कार्डियो;fit!|forma gir|formda|saglik|dayanikl|kondisyon|enerji|kardiyo|zinde;bugar|kebugaran|sehat|stamina|energi|kardio|fit!;健康|体力|持久力|フィット|元気|有酸素|運動不足",
  fat: "afval|gewicht verlie|gewicht kwijt|kilo|vermager|slank|vet!|vetverl|vetverbr|buikvet;lose|losing|weight loss|fat!|slim|overweight;maigr|perdre du poids|perdre du ventre|perdre des kilos|mincir|graisse;adelgaz|perder peso|bajar de peso|perder grasa|perder kilos;abnehm|abzunehm|fett!|schlank|kilos|ubergewicht;dimagr|perdere peso|perdere kili|grasso;emagre|perder peso|perder gordura|perder quilos;похуд|сбросить вес|скинуть вес|жир;减肥|减重|减脂|瘦;إنقاص الوزن|خسارة الوزن|أخسر|حرق الدهون|دهون;वज़न कम|वजन कम|वज़न घटा|वजन घटा|मोटापा|चर्बी;kilo ver|zayifla|yag yak;turun berat|menurunkan berat|menurunkan badan|kurus|lemak|langsing;痩せ|やせ|ダイエット|減量|脂肪",
  begin: "beginner|beginnen!|beginnend|nooit|onervaren;beginner|never|new to|novice;debut|jamais|commenc;principiante|empezar|nunca;anfang|einsteig|noch nie;principiant|iniziare;inician|comecar|nunca;начина|новичок|никогда;初学|新手|刚开始|零基础;مبتدئ;शुरुआत|बिगिनर|नौसिखि;yeni basl|acemi|baslangic;pemula|baru mulai;初心者|初めて",
  home: "thuis|zonder materiaal|zonder toestel;home!|no equipment|without equipment|bodyweight;maison|sans materiel|chez moi|domicile;en casa|sin material|sin equipo;zuhause|zu hause|daheim|ohne gerate;a casa|in casa|senza attrezz;em casa|sem equip|sem mater;дома!|без оборуд|без инвент|домашн;在家|家里|无器械|徒手;في البيت|في المنزل|بدون معدات;घर|बिना उपकरण;evde|ekipmansiz|aletsiz;di rumah|tanpa alat;自宅|家で|器具なし|自重",
  out: "buiten!|park!|calisthenics;outdoor|outside|park!|calisthenics;dehors|exterieur|parc!|callisth;aire libre|parque|calisten;draussen|draußen|park!|calisthenics;aperto|parco|calisthenics;ar livre|parque|calisten;на улице|парк|воркаут;户外|公园;الهواء الطلق|الحديقة;पार्क|बाहर;acik hava|park;luar ruangan|taman;屋外|公園|外で",
  pilates: "pilates|пилатес|普拉提|بيلاتس|पिलेट्स|पिलाटेस|ピラティス",
  zumba: "zumba|зумба|尊巴|زومبا|ज़ुम्बा|ズンバ",
  bbb: "billen|bilspier|bbb!;glute|booty|butt!;fessier;gluteos;po!|gesass|gesaß;glutei;gluteos|bumbum;ягодиц;翘臀|臀部;الأرداف|المؤخرة;ग्लूट्स;popo!|kalca kas;bokong;お尻|ヒップアップ",
  bootcamp: "bootcamp|hiit|буткемп|хиит",
  bodypump: "bodypump|body pump",
  crossfit: "crossfit|кроссфит|كروس فيت|क्रॉसफिट|クロスフィット",
  hyrox: "hyrox",
  "sp-football": "voetbal;football|soccer;football|foot!;futbol;fussball|fußball;calcio;futebol;футбол;足球;كرة القدم|كرة قدم;फुटबॉल|फ़ुटबॉल;futbol;sepak bola|sepakbola|futsal;サッカー",
  "sp-hockey": "hockey|хоккей|冰球|曲棍球|هوكي|हॉकी|hokey|hoki!|ホッケー",
  "sp-basket": "basket|baloncesto|баскетбол|篮球|كرة السلة|बास्केटबॉल|バスケ",
  "sp-volley": "volley|voley|voleibol|voli!|волейбол|排球|الكرة الطائرة|वॉलीबॉल|バレーボール",
  "sp-handball": "handbal|balonmano|pallamano|andebol|handebol|гандбол|手球|كرة اليد|हैंडबॉल|hentbol|bola tangan|ハンドボール",
  "sp-racket": "tennis!|tennisse|tenis!|tennisspiel|padel|squashen|badminton|теннис|падел|бадминтон|网球|羽毛球|تنس|بادل|टेनिस|बैडमिंटन|bulu tangkis|テニス|バドミントン",
  "sp-golf": "golf!|golfen|golfer|гольф|高尔夫|جولف|غولف|गोल्फ|ゴルフ",
  "sp-combat": "boks|box!|boxe|boxing|boxeo|kickbox|vechtsport|martial|marciales|marziali|kampfsport|judo|karate|mma!|jiu|taekwondo|бокс!|боксом|единоборств|дзюдо|拳击|格斗|武术|ملاكمة|القتالية|बॉक्सिंग|मुक्केबाज़ी|dovus|tinju|bela diri|ボクシング|格闘技|空手|柔道",
  "sp-ski": "ski!|skien|skier|skiing|skifahr|skilauf|skivakantie|skireis|snowboard|esqui|sciare|лыж|сноуборд|滑雪|تزلج|स्कीइंग|kayak!|スキー|スノーボード"
};
// Pain: only with one of these words next to a part of the body does FPT put a rehab program in the week.
const WISH_PAIN = "pijn|last van|blessure|klacht|revalid;pain|ache|hurt|injur|rehab;mal au|mal aux|mal de|mal a |douleur|bless;dolor|duele|lesion|molestia;schmerz|verletz|beschwerd|weh!;dolor|mal di|male a|infortun;dor!|dores|lesao|doi!;боль|боли|болит|болят|травм;痛|疼|受伤;ألم|آلام|إصابة|وجع;दर्द|चोट;agri|sakatl;nyeri|sakit|cedera;痛|ケガ|怪我";
// After surgery, a fracture or a tear FPT does not pick a program itself: healing time and your physiotherapist come first.
const WISH_OP = "operatie|geopereerd|breuk|gebroken|gescheurd|prothese;surger|operat|fractur|broken|torn!|replacement;opere|operation|fractur|dechir|prothese;operac|operad|cirug|fractur|rotura|protesis;operation|operiert|bruch|gebrochen|gerissen|prothese;operaz|operat|frattur|protesi;operac|operad|cirurg|fratur|rutura|protese;операц|перелом|разрыв|протез;手术|骨折|撕裂;عملية|جراحة|كسر|تمزق;ऑपरेशन|सर्जरी|फ्रैक्चर;ameliyat|kirik|yirtik|protez;operasi|patah|robek;手術|骨折|断裂";
const WISH_PARTS = {
  "kine-lowback": "rug!|rugpijn|rugklacht|onderrug|hernia|ischias;back!|backache|backpain|lumbar|sciatic;dos!|lombal|lombaire|lumbago;espalda|lumbar|lumbago;rucken|kreuzschmerz|bandscheib;schiena|lombar;costas|lombar|coluna;спин|поясниц;腰|背;ظهر;कमर|पीठ;bel!|belim|bel agr|sirt;punggung|pinggang;腰|背中",
  "kine-neck": "nek!|nekpijn|nekklacht;neck;nuque|cou!|cervical;cuello|cervical;nacken;collo!|cervical;pescoco|cervical;шея|шеи|шею|шее;颈|脖;رقب;गर्दन;boyun|boynu|boynum;leher;首",
  "kine-shoulder": "schouder;shoulder;epaule;hombro;schulter;spalla|spalle;ombro;плеч;肩;كتف;कंध;omuz|omzu;bahu;肩",
  "kine-pfps": "knie;knee;genou;rodilla;knie;ginocchi;joelho;колен;膝;ركبة|ركبت;घुटन;diz!|dizim|diz agr;lutut;膝|ひざ",
  "kine-ankle": "enkel!|enkels|enkelpijn|verstuik;ankle|sprain;cheville;tobillo;knochel|sprunggelenk;caviglia;tornozelo;лодыж|голеностоп;踝;كاحل;टखन;ayak bileg;pergelangan kaki;足首",
  "kine-gtps": "heup;hip!|hips!;hanche;cadera;hufte|hueft;anca!;quadril|anca!;бедр|тазобедр;髋;ورك;कूल्ह;kalca;pinggul;股関節",
  "kine-tennis": "elleboog|tennisarm;elbow;coude!;codo!;ellbogen|ellenbogen|tennisarm;gomito;cotovelo;локоть|локте|локтя;肘;مرفق|كوع;कोहनी;dirsek|dirseg;siku;肘",
  "kine-heel": "hiel|hielspoor;heel|plantar;talon;talon!|plantar;ferse;tallone|plantar;calcanhar;пятк;脚跟|足底;كعب;एड़ी;topuk|topug;tumit;かかと",
  "kine-achilles": "achil|aquil|ахилл|跟腱|أخيل|एकिलीज|asil tendon|アキレス",
  "kine-shin": "scheen|shin splint;shin!|shins!;periostite|tibia;periostitis|espinilla|tibia;schienbein;tibia|periostite;canela;голен;胫骨;قصبة الساق;पिंडली;kaval;tulang kering;すね|脛"
};
// "geen kracht", "zonder lopen": the word right before it takes it out again.
const WISH_NOT = ["geen", "niet", "zonder", "no", "not", "without", "pas de", "sans", "sin", "kein", "keine", "nicht", "ohne", "senza", "non", "sem", "nao", "без", "не", "不想", "不", "بدون", "لا", "tanpa", "tidak"];
// How often: "3 keer", "drie dagen", "2x". Numbers 1 to 6 as words, and what may follow them.
const WISH_NUM = "een,twee,drie,vier,vijf,zes;one,two,three,four,five,six;une|un,deux,trois,quatre,cinq,six;una|un,dos,tres,cuatro,cinco,seis;ein|einen,zwei,drei,vier,funf,sechs;una|un,due,tre,quattro,cinque,sei;uma|um,dois|duas,tres,quatro,cinco,seis;один,два,три,четыре,пять,шесть;一,两|二,三,四,五,六;واحدة,اثنين,ثلاثة|ثلاث,أربعة|أربع,خمسة|خمس,ستة|ست;एक,दो,तीन,चार,पाँच|पांच,छह;bir,iki,uc,dort,bes,alti;satu,dua,tiga,empat,lima,enam;一,二,三,四,五,六";
const WISH_UNIT = "x!|keer|maal|dag|training|sessie;x!|times|day|session|workout;fois|jour|seance;veces|dia|sesion;x!|mal!|tag|einheit;volte|giorn|allenament;vezes|dia|treino;раз|дня|дней|день|трениров;次|天;مرات|أيام|ايام|يوم;बार|दिन;kez|kere|gun|defa;kali|hari;回|日";
const WISH_WEEKEND = "weekend|week-end|wochenende|fin de semana|fines de semana|fine settimana|fim de semana|выходны|周末|عطلة نهاية|सप्ताहांत|वीकेंड|hafta sonu|akhir pekan|週末";
const WISH_RACE = "wedstrijd|marathon|race!;race!|marathon;course officielle|marathon;carrera popular|marat;wettkampf|marathon;gara!|maraton;prova!|maraton;марафон|забег;马拉松|比赛;ماراثون|سباق;मैराथन;maraton|yaris;maraton|lomba;マラソン|大会";
// The examples on the slide: [symbol, short text, the sentence it types for you].
const WISH_EX = [
  ["🏃", "Beter lopen", "Ik wil mijn loopconditie verbeteren en combineren met enkele kracht-, core- en stretchoefeningen."],
  ["⚖️", "Afvallen", "Ik wil afvallen en me fitter voelen, 3 dagen per week."],
  ["💪", "Spieren opbouwen", "Ik wil 4 dagen per week trainen om spieren op te bouwen."],
  ["🏠", "Thuis beginnen", "Ik ben beginner en wil thuis kracht trainen zonder materiaal, met wat core."],
  ["🧘", "Soepel en minder stress", "Ik wil soepeler worden met yoga en minder stress door ademhaling."],
  ["🩹", "Van mijn rugpijn af", "Ik heb last van lage rugpijn en wil weer pijnvrij wandelen."]
];
