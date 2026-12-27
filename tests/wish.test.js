// "Wat brengt je hier?" in de rondleiding: van een antwoord in eigen woorden naar routines op weekdagen (wish.js).
"use strict";
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("fs"), path = require("path");
const { loadApp } = require("./harness.js");

const read = (a, text, lang = "nl") => { a.ev(`lang = "${lang}"`); return JSON.parse(a.ev(`JSON.stringify(readWish(${JSON.stringify(text)}))`)); };
const plan = (a, text) => { a.ev(`lang = "nl"`); return JSON.parse(a.ev(`(() => { const r = readWish(${JSON.stringify(text)}); return JSON.stringify(wishPlan(r.on, r, wishDays(r.on, r))); })()`)); };

test("het voorbeeld: lopen met kracht, core en stretchen", async () => {
  const a = await loadApp({ kine: true });
  const p = plan(a, "ik wil mijn loopconditie verbeteren en combineren met enkele kracht, core en stretch oefeningen");
  assert.deepEqual(p.list.map(x => [x.id, x.days.length, x.extra]), [["run", 2, false], ["runfit", 2, false], ["core", 2, true], ["mobility", 2, true]]);
  const by = Object.fromEntries(p.list.map(x => [x.id, x.days]));
  assert.deepEqual(by.core, by.runfit);       // core na de kracht
  assert.deepEqual(by.mobility, by.run);      // stretchen na het lopen
  assert.equal(p.goal, "endurance");
  assert.equal(Object.keys(p.s).length, 8);
});

test("aantal keren, weekdagen, ontkenning en lege antwoorden", async () => {
  const a = await loadApp({ kine: true });
  assert.equal(read(a, "ik wil drie keer per week trainen voor meer kracht").n, 3);
  assert.deepEqual(read(a, "3 keer lopen en 1 keer kracht").want, { run: 3, str: 1 });
  assert.deepEqual(plan(a, "3 keer lopen en 1 keer kracht").list.map(x => [x.k, x.days.length]), [["run", 3], ["str", 1]]);
  assert.deepEqual(read(a, "zwemmen op maandag en donderdag").wd, [0, 3]);
  assert.deepEqual(plan(a, "in het weekend fietsen").list.map(x => [x.id, x.days]).map(([id, d]) => [id, [...d].sort()]), [["bike", [5, 6]]]);
  assert.deepEqual(read(a, "geen kracht, alleen wandelen").on, ["walk"]);
  assert.deepEqual(read(a, "blabla").on, []);
  assert.deepEqual(plan(a, "").list, []);
  assert.deepEqual(read(a, "I want to run 5 km").on, ["run"]);   // Engels werkt ook met de app in het Nederlands
  assert.deepEqual(read(a, "quiero correr").on, ["run"]);        // en een andere taal als de eigen taal niets oplevert
  assert.deepEqual(read(a, "triatlon").on, ["swim", "bike", "run"]);
});

test("de dagen van een routine komen om de beurt: overslaan schuift ze door", async () => {
  const a = await loadApp({ kine: true });
  const slots = (days) => JSON.parse(a.ev(`(() => { const p = wishPlan(["str"], wishNone(), ${JSON.stringify(days)});
    return JSON.stringify(wlOrder(${JSON.stringify(days)}).map(d => p.s["0." + d])); })()`));
  const four = slots([0, 1, 3, 4]), id = four[0].split(":")[0];
  assert.deepEqual(four, [0, 1, 2, 3].map(() => id + ":n"));
  assert.ok(slots([0]).every(v => !/:[1-9]/.test(v)));
  assert.deepEqual(JSON.parse(a.ev(`(() => { wishPlan(["run"], wishNone(), [0]); return JSON.stringify(wishPlan(["run"], wishNone(), [0]).s["0.0"]); })()`)), a.ev(`slotOf(findScheme("run"))`));
});

test("alleen spieren of kracht: Push / Pull, 2 dagen, tenzij je iets anders vraagt", async () => {
  const a = await loadApp({ kine: true });
  const got = t => plan(a, t).list.map(x => [x.id, x.days.length]);
  assert.deepEqual(got("Ik wil trainen om spieren op te bouwen."), [["pp2", 2]]);
  assert.deepEqual(got("meer kracht"), [["pp2", 2]]);
  assert.deepEqual(got("spieren opbouwen, 4 dagen per week"), [["ul", 4]]);
  assert.deepEqual(got("thuis kracht trainen"), [["home", 3]]);
});

test("pijn geeft een kineprogramma, een operatie niet", async () => {
  const a = await loadApp({ kine: true });
  assert.deepEqual(plan(a, "ik heb last van mijn knie en wil sterker worden").list.map(x => x.id), ["kine-pfps", "home"]);   // geen zware halters ernaast
  const op = read(a, "mijn knie is geopereerd");
  assert.equal(op.op, true);
  assert.deepEqual(op.on, []);
  assert.deepEqual(read(a, "een sterkere rug").on, ["str"]);
  assert.equal(a.ev(`Object.keys(WISH_PARTS).every(id => findScheme(id) && findScheme(id).kine && !findScheme(id).op)`), true);
});

test("de voorbeelden geven in elke taal dezelfde routines", async () => {
  const a = await loadApp({ kine: true }), rows = {};
  const dir = path.join(__dirname, "..", "src", "i18n");
  fs.readdirSync(dir).filter(f => f.endsWith(".tsv")).forEach(f => fs.readFileSync(path.join(dir, f), "utf8").split(/\r?\n/).forEach(l => { const c = l.split("\t"); if (c.length === 14) rows[c[0]] = c; }));
  const langs = JSON.parse(a.ev("JSON.stringify(LANGS.map(l => l[0]))"));
  for (const [, name, text] of JSON.parse(a.ev("JSON.stringify(WISH_EX)"))){
    const nl = read(a, text);
    assert.ok(nl.on.length, text); assert.ok(rows[name] && rows[text], text);
    langs.slice(1).forEach((l, i) => { const r = read(a, rows[text][i + 1], l); assert.deepEqual([r.on, r.n, r.f], [nl.on, nl.n, nl.f], l + ": " + rows[text][i + 1]); });
  }
});

test("elke rij heeft 14 talen en elk onderwerp een routine", async () => {
  const a = await loadApp({ kine: true });
  assert.deepEqual(JSON.parse(a.ev(`JSON.stringify([...Object.entries(WISH_WORDS), ...Object.entries(WISH_PARTS), ["pain", WISH_PAIN], ["op", WISH_OP], ["num", WISH_NUM], ["unit", WISH_UNIT], ["race", WISH_RACE]].filter(([, r]) => ![1, LANGS.length].includes(r.split(";").length)).map(x => x[0]))`)), []);
  assert.deepEqual(JSON.parse(a.ev(`JSON.stringify(Object.keys(WISH_WORDS).filter(k => !WISH_FLAGS.includes(k) && k !== "str" && !findScheme(WISH_ID[k] || k)))`)), []);
});

test("elke combinatie past in de week: alle dagen gevuld, geen twee keer dezelfde soort op één dag", async () => {
  const a = await loadApp({ kine: true });
  const bad = JSON.parse(a.ev(`(() => {
    const keys = Object.keys(WISH_WORDS).filter(k => !WISH_FLAGS.includes(k)).concat("kine-lowback"), bad = [], r0 = Object.assign(wishNone(), {});
    for (const x of keys) for (const y of keys) for (const z of ["", "core", "mob", "calm"]) for (const n of [1, 2, 3, 4, 5, 6, 7]){
      const on = [...new Set([x, y, z].filter(Boolean))], r = Object.assign({}, r0, { on, n }), days = wishDays(on, r), p = wishPlan(on, r, days);
      const kind = v => kindOf(findScheme(slotId(v)));
      const ok = days.length === n && days.every(d => p.s["0." + d] && findScheme(slotId(p.s["0." + d])) && (!p.s["0." + d + "+"] || kind(p.s["0." + d]) !== kind(p.s["0." + d + "+"])))
        && p.list.length + p.left.length === on.length && p.list.every(q => q.days.length);
      if (!ok) bad.push([on.join("+"), n]);
    }
    return JSON.stringify(bad.slice(0, 10)); })()`));
  assert.deepEqual(bad, []);
});

test("sluiten van de rondleiding zet de week klaar; zonder antwoord verandert er niets", async () => {
  const a = await loadApp({ kine: true });
  a.ev("render = () => {}");   // de nep-DOM kan de planning niet tekenen
  a.ev(`prefs.weekMap = undefined; wlApply();`);
  assert.equal(a.ev("prefs.weekMap"), undefined);
  const o = JSON.parse(a.ev(`(() => { const r = readWish("lopen en kracht op maandag en donderdag"); wlPlan = { r, on: r.on, off: [], days: wishDays(r.on, r), own: false }; wlApply();
    return JSON.stringify({ view: view.scheme, s: prefs.weekMap.s, days: prefs.planDays, n: prefs.daysPerWeek, first: slotId(prefs.weekMap.s["0." + wlOrder([0, 3])[0]]), goal: prefs.trainGoal, on: wlPlan.on }); })()`));
  assert.deepEqual(Object.values(o.s).sort(), ["run:n", "runfit:n"]);
  assert.equal(o.view, "run");
  assert.equal(o.first, "run");   // wat je eerst noemt, komt eerst
  assert.deepEqual(o.days, [0, 3]);
  assert.equal(o.n, 2);
  assert.equal(o.goal, "endurance");
  assert.deepEqual(o.on, []);
  // na de film toch het antwoord gewist: alles zoals ervoor
  a.ev(`wlBase = { view: { scheme: "pp2", day: 0 }, prefs: {} }; wlApply();`);
  assert.equal(a.ev("prefs.weekMap"), undefined);
  assert.equal(a.ev("view.scheme"), "pp2");
});

test("mobiliteit als tweede training past bij de eerste", async () => {
  const a = await loadApp({ kine: true });
  assert.deepEqual(JSON.parse(a.ev(`JSON.stringify([["run", 0], ["pp2", 0], ["pp2", 1], ["ppl", 2]].map(([s, d]) => addonDay(findScheme("mobility"), findScheme(s), d)))`)), [2, 0, 1, 2]);
});

test("conditie telt altijd mee, en elk doel staat bij zijn routine", async () => {
  const a = await loadApp({ kine: true });
  const goals = (t, lang = "nl") => { const r = read(a, t, lang); return JSON.parse(a.ev(`JSON.stringify(wishGoals(${JSON.stringify(r.on)}, ${JSON.stringify(r)}))`)); };
  assert.deepEqual(goals("lage rugpijn, minder stress, conditie verbeteren"), [["Minder pijn", ["kine-lowback"]], ["Betere conditie", ["walk"]], ["Minder stress", ["calm"]]]);
  assert.deepEqual(goals("low back pain, less stress, better stamina", "en").map(g => g[1]), [["kine-lowback"], ["walk"], ["calm"]]);
  assert.deepEqual(read(a, "kracht en conditie").on, ["str", "run"]);
  assert.deepEqual(read(a, "conditie en kracht, maar niet lopen").on, ["bike", "str"]);
  assert.deepEqual(read(a, "pijn aan mijn knie, conditie verbeteren").on, ["kine-pfps", "bike"]);
  assert.deepEqual(read(a, "conditie verbeteren met zwemmen").on, ["swim"]);
  assert.deepEqual(read(a, "conditie verbeteren").on, ["fit"]);
  assert.deepEqual(goals("conditie verbeteren"), [["Betere conditie", ["fit"]]]);
  assert.deepEqual(read(a, "geen cardio, alleen gewichten").on, ["str"]);
  assert.ok(!read(a, "knie geopereerd, kracht en conditie").on.includes("bike"));
  assert.deepEqual(goals("beter slapen"), [["Beter slapen", ["calm"]]]);
  assert.deepEqual(goals("lopen"), []);
  assert.deepEqual(JSON.parse(a.ev(`JSON.stringify(Object.keys(WISH_WHY).filter(k => WISH_WHY[k].split(";").length !== LANGS.length || !WISH_GOALS.some(g => g[0] === k)))`)), []);
});

// Zinnen zoals nieuwe bezoekers ze typen: [taal, zin, onderwerpen].
const SAID = [
  ["nl", "geen cardio, alleen gewichten", "str"], ["nl", "ik haat lopen, liever fietsen", "bike"], ["nl", "hardlpen leren, 3 keer per week", "run"],
  ["nl", "ik wil mijn eerste 10 kilometer lopen", "run"], ["nl", "een paar keer per week baantjes trekken", "swim"], ["nl", "ik wil kunnen optrekken", "str"],
  ["nl", "om de dag een half uurtje bewegen", "fit"], ["nl", "droog trainen en sixpack krijgen", "str,core,walk"], ["nl", "ik wil zeer graag sterker worden, ook mijn rug", "str"],
  ["nl", "niet lopen want mijn knieën doen zeer, wel zwemmen", "kine-pfps,swim"], ["nl", "ik heb zere schouders van het bureauwerk", "kine-shoulder"],
  ["nl", "mijn enkel verzwikt bij het padellen", "kine-ankle,sp-racket"],
  ["en", "i don't want to run, i like cycling", "bike"], ["en", "not into yoga but i need to stretch", "mob"], ["en", "start runing, never done it before", "run"],
  ["en", "strenght training twice a week", "str"], ["en", "sore lower back from sitting all day", "kine-lowback"], ["en", "i've got a bad shoulder", "kine-shoulder"],
  ["en", "sciatica is killing me", "kine-lowback"], ["en", "shin splints from running", "kine-shin,run"], ["en", "i play footy on sundays", "sp-football"],
  ["en", "peloton and rowing machine", "bike,row"], ["en", "tone my legs without running", "str"],
  ["fr", "muscu le lundi et le jeudi", "str"], ["fr", "je ne veux pas courir, plutôt du vélo", "bike"], ["es", "no quiero correr, prefiero la bici", "bike"],
  ["de", "kein cardio, nur gewichte", "str"], ["it", "mi fa male il ginocchio", "kine-pfps"], ["pt", "jogo futebol", "sp-football"],
  ["pt", "não quero correr, prefiro bicicleta", "bike"], ["ru", "без кардио, только железо", "str"], ["ru", "не хочу бегать, лучше велосипед", "bike"],
  ["zh", "不做有氧，只举铁", "str"], ["ar", "لا أريد الجري، أفضل الدراجة", "bike"], ["ar", "ركبتي تؤلمني", "kine-pfps"], ["ar", "ابي انحف", "str,walk"],
  ["hi", "पेट कम करना है", "core,str,walk"], ["tr", "dizlerim ağrıyor", "kine-pfps"], ["id", "ga mau lari, sepedaan aja", "bike"], ["id", "main bola", "sp-football"]
];

test("zinnen van nieuwe bezoekers geven de juiste onderwerpen", async () => {
  const a = await loadApp({ kine: true });
  for (const [lang, text, on] of SAID) assert.deepEqual(read(a, text, lang).on.sort(), on.split(",").sort(), text);
  assert.equal(read(a, "twice a week swimming", "en").n, 2);
});

test("een operatie, breuk of scheur geeft nooit zelf een kineprogramma", async () => {
  const a = await loadApp({ kine: true });
  for (const [lang, text] of [["nl", "vorig jaar kruisband geopereerd, mijn knie doet nog pijn"], ["nl", "meniscus gescheurd"], ["nl", "nieuwe heup sinds maart"],
    ["en", "had acl surgery in june and it still hurts"], ["en", "i broke my ankle last month"], ["en", "tore my rotator cuff"],
    ["es", "me rompí el tobillo"], ["es", "me operaron la rodilla"], ["de", "kreuzbandriss letztes jahr"], ["de", "muskelriss im rücken"], ["ar", "أجريت عملية في الركبة"]]){
    const r = read(a, text, lang);
    assert.equal(r.op, true, text);
    assert.deepEqual(r.on.filter(k => k.startsWith("kine-")), [], text);
  }
  assert.ok(!read(a, "أجريت عملية في الركبة", "ar").on.includes("run"));   // "أجريت" is geen "جري" (lopen)
});

test("weekdagen: afkortingen in een rij, Chinees, Japans, Russisch en Turks", async () => {
  const a = await loadApp({ kine: true });
  for (const [lang, text, wd] of [["nl", "elke ma wo en vr naar de fitness", [0, 2, 4]], ["nl", "dinsdag en donderdagavond krachttraining", [1, 3]],
    ["nl", "ik kan alleen 's zaterdags", [5]], ["en", "mon, wed, fri lifting", [0, 2, 4]], ["en", "tue/thu runs", [1, 3]], ["en", "gym on mondays and fridays", [0, 4]],
    ["ru", "в среду и пятницу качаться", [2, 4]], ["zh", "周一和周四练力量", [0, 3]], ["zh", "周一、三、五跑步", [0, 2, 4]], ["zh", "星期天游泳", [6]],
    ["ja", "月曜と木曜に筋トレ", [0, 3]], ["ja", "月水金にジム", [0, 2, 4]], ["tr", "pazartesi ve perşembe ağırlık", [0, 3]], ["tr", "cumartesi koşu", [5]],
    ["id", "lari 3 kali per minggu", []], ["pt", "academia segunda e quinta", [0, 3]], ["fr", "muscu le lundi et le jeudi", [0, 3]],
    ["nl", "ik wil zo snel mogelijk fit worden, dat doe ik graag", []], ["en", "what do i do to get fit", []], ["zh", "一周三次跑步", []], ["ja", "毎日歩く", []]])
    assert.deepEqual(read(a, text, lang).wd, wd, text);
});

test("elke dag, twee keer in één woord en ontkenning achter het woord", async () => {
  const a = await loadApp({ kine: true });
  for (const [lang, text] of [["nl", "elke dag wandelen"], ["nl", "dagelijks 10000 stappen zetten"], ["en", "every day, a short walk"], ["de", "jeden tag spazieren gehen"],
    ["es", "caminar todos los días"], ["ru", "гулять каждый день"], ["zh", "每天走路"], ["ja", "毎日歩く"], ["tr", "her gün yürüyüş"]])
    assert.equal(read(a, text, lang).n, 7, text);
  assert.equal(read(a, "ik heb elke dag rugpijn").n, 0);
  assert.equal(read(a, "elke dag, maar 3 keer lopen").n, 3);
  assert.equal(read(a, "السباحة مرتين في الأسبوع", "ar").n, 2);
  for (const [lang, text, on] of [["tr", "koşmak istemiyorum, bisiklet", "bike"], ["tr", "kardiyo yok, sadece ağırlık", "str"], ["ja", "走りたくない、自転車がいい", "bike"],
    ["ja", "有酸素はなし、筋トレだけ", "str"], ["hi", "मैं दौड़ना नहीं चाहता, साइकिल चलाऊंगा", "bike"], ["hi", "कार्डियो नहीं, सिर्फ वेट", "str"]])
    assert.deepEqual(read(a, text, lang).on.sort(), on.split(","), text);
});

test("Japans: een pols of enkel is geen nek; een breuk zonder bekend lichaamsdeel waarschuwt ook", async () => {
  const a = await loadApp({ kine: true });
  assert.deepEqual(read(a, "足首が痛い", "ja").on, ["kine-ankle"]);
  assert.deepEqual(read(a, "手首が痛い", "ja").on, []);
  assert.deepEqual(read(a, "首が痛い", "ja").on, ["kine-neck"]);
  assert.equal(read(a, "ik heb mijn pols gebroken").op, true);
  assert.equal(read(a, "i'm broke so home workouts only", "en").op, false);
});
