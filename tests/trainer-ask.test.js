"use strict";
// Stel een vraag (trainer-ask.js): de vraag begrijpen in elke taal, de analyse, de voorstellen en wat de trainer voor je doet.
const test = require("node:test"), assert = require("node:assert/strict");
const { loadApp } = require("./harness");
const LANGS = ["nl", "en", "fr", "es", "de", "it", "pt", "ru", "zh", "ar", "hi", "tr", "id", "ja"];
const I18N = (() => { global.window = {}; require("../src/i18n/i18n-data.js"); const t = global.window.FPT_I18N; delete global.window; return t; })();
// woensdag 14 oktober 2026, met de voorbeeldgegevens van de uitleg (negen weken Push / Pull op ma, wo en vr, lopen op zondag)
const setup = async (sample = true) => {
  const a = await loadApp({});
  a.ctx.FPT_I18N = I18N;
  a.ev(`Object.assign(I18N, window.FPT_I18N); render = () => {}; renderPlanning = () => {}; renderTrainer = () => {}; showPage = () => {}; openTrainMod = () => {}; toast = () => {};
    (() => { const R = Date; globalThis.Date = class extends R { constructor(...x){ x.length ? super(...x) : super("2026-10-14T12:00:00"); } static now(){ return +new R("2026-10-14T12:00:00"); } }; })()`);
  if (sample) a.ev(`{ const d = sampleData(); log = d.log; records = d.records; prefs = d.prefs; layouts = {}; view = { scheme: "pp2", day: 0 }; }`);
  a.lang = l => a.ev(`lang = "${l}"; buildLang()`);
  a.read = t => JSON.parse(a.ev(`JSON.stringify(askRead(${JSON.stringify(t)}))`));
  a.json = c => JSON.parse(a.ev(`JSON.stringify(${c})`));
  a.ask = t => a.json(`(() => { const q = askRead(${JSON.stringify(t)}), r = ASK[q.k](q); return { k: q.k, say: r.say, btns: (r.btns || []).map(b => b[0]), ideas: (r.ideas || []).map(x => x.text) }; })()`);
  a.tap = (t, i = 0) => a.ev(`(() => { const q = askRead(${JSON.stringify(t)}); return ASK[q.k](q).btns[${i}][1](); })()`);
  return a;
};

test("elke rij woorden heeft 14 talen", async () => {
  const a = await setup(false);
  Object.entries(a.json("Object.assign({ weigh: ASK_WEIGH, how: ASK_HOW }, ASK_WORDS, Object.fromEntries(ASK_LIFTS.map(l => [l[0], l[2]])))")).forEach(([k, r]) => assert.equal(r.split(";").length, 14, k));
});
test("elke voorbeeldvraag wordt ook getypt begrepen, in elke taal", async () => {
  const a = await setup(), bad = [];
  for (const l of LANGS){
    a.lang(l);
    a.json("ASK_QS.flatMap(g => g[1]).map(([k, t]) => [k, tr(t)])").forEach(([k, t]) => { const got = a.read(t).k; if (got !== k) bad.push(`${l}: ${t} → ${got}, niet ${k}`); });
  }
  assert.deepEqual(bad, []);
});
test("eigen woorden: dagen, oefeningen, gewicht, pijn en een nieuw plan", async () => {
  const a = await setup();
  [["ik kan niet op woensdag", "days"], ["verplaats vrijdag naar zaterdag", "days"], ["ik wil 4 dagen per week trainen", "days"], ["ga ik vooruit met bankdrukken?", "ex"], ["hoe doe ik een squat", "ex"],
    ["ik weeg 78,5", "weigh"], ["ik heb pijn aan mijn knie", "pain"], ["mijn knie is geopereerd", "pain"], ["ik heb geen tijd vandaag", "skip"], ["ik wil leren zwemmen", "wish"], ["ik ben moe", "recover"],
    ["ik wil 100 kg bankdrukken", "ex"], ["wat kan beter?", "ideas"], ["qwerty", "none"], ["", "none"]].forEach(([t, k]) => assert.equal(a.read(t).k, k, t));
  assert.deepEqual(a.read("verplaats vrijdag naar zaterdag").days, [4, 5]);
  a.lang("en"); assert.deepEqual(a.read("I can't on Wednesday").days, [2]); assert.equal(a.read("is my bench press going up?").k, "ex");
  a.lang("de"); assert.deepEqual(a.read("ich kann mittwochs nicht").days, [2]);
  a.lang("zh"); assert.deepEqual(a.read("我周三不行").days, [2]);
  a.lang("ja"); assert.deepEqual(a.read("水曜日は無理").days, [2]);
});
test("de planning: verplaatsen, weghalen en meer dagen, in elke week van de cyclus", async () => {
  const a = await setup();
  assert.deepEqual(a.ask("ik kan niet op woensdag").btns, ["Verplaats woensdag naar donderdag", "Geen training meer op woensdag"]);
  a.tap("ik kan niet op woensdag");
  assert.equal(a.ev(`prefs.weekMap.s["0.2"]`), undefined); assert.equal(a.ev(`prefs.weekMap.s["0.3"]`), "pp2:n");
  assert.deepEqual(a.json("prefs.planDays"), [0, 3, 4, 6]); assert.equal(a.ev("prefs.trainer.at"), "2026-10-14"); assert.equal(a.ev("prefs.trainer.on"), "str,run");
  a.tap("verplaats vrijdag naar zaterdag");   // met de core erna
  assert.equal(a.ev(`prefs.weekMap.s["0.5"]`), "pp2:n"); assert.equal(a.ev(`prefs.weekMap.s["0.5+"]`), "core"); assert.equal(a.ev(`prefs.weekMap.s["0.4+"]`), undefined);
  a.tap("5 dagen per week"); assert.equal(a.json("planNow()").length, 5);
  a.tap("2 dagen per week"); assert.equal(a.json("planNow()").length, 2);
  // zonder vast schema
  a.ev("delete prefs.weekMap; prefs.planDays = [0, 2, 4]"); a.tap("ik kan niet op woensdag", 1);
  assert.deepEqual(a.json("prefs.planDays"), [0, 4]); assert.equal(a.ev("prefs.daysPerWeek"), 2);
  a.ev("prefs.weekMap = { n: 2, start: '2026-10-05', s: { '0.0': 'ppl:n', '1.0': 'ul:n', '1.3': 'core:0' } }"); a.tap("verplaats maandag naar dinsdag");
  assert.deepEqual(a.json("prefs.weekMap.s"), { "0.1": "ppl:n", "1.1": "ul:n", "1.3": "core:0" });
});
test("gewicht, doel en lichtere week worden bewaard", async () => {
  const a = await setup();
  a.tap("ik weeg 78,5"); assert.equal(a.ev("prefs.body[today()]"), 78.5);
  a.tap("ik wil 90 kg bankdrukken"); assert.deepEqual(a.json("prefs.goals.find(g => g.name === 'Bench Press')"), { name: "Bench Press", type: "max", v: 90, date: "2026-12-09" });
  a.tap("geef me een lichtere week"); assert.equal(a.ev("deloadActive()"), true);
  a.tap("geef me een lichtere week"); assert.equal(a.ev("deloadActive()"), false);
});
test("de analyse klopt met het logboek", async () => {
  const a = await setup(), t = a.json(`liftTrend("bench-press")`);
  assert.equal(t.dir, 1); assert.ok(t.to > t.from && t.n >= 3);
  a.ev(`Object.values(log).forEach(d => { const e = d.ex["bench-press"]; if (e) e.sets.forEach(s => { s.w = 60; s.r = 8; }); })`);
  assert.equal(a.json(`liftTrend("bench-press")`).dir, 0);
  assert.equal(a.ev(`trainerIdeas().some(x => x.k === "stall" && x.text.startsWith("Bench Press"))`), true);
  assert.equal(a.ev(`liftTrend("bestaat-niet")`), null);
});
test("voorstellen: de dag die je vaak mist, Niet nu zwijgt, en nooit kilo's onder 18 of bij kine", async () => {
  const a = await setup();
  a.ev(`Object.keys(log).forEach(d => { if (wdOf(d) === 2) { log[addDays(d, 1)] = log[d]; delete log[d]; } })`);
  const m = a.json("missedDay()"); assert.equal(m.i, 2); assert.equal(m.to, 3);
  assert.ok(a.json("trainerIdeas().map(x => x.k)").includes("day"));
  a.ev(`ideaLater("day")`); assert.ok(!a.json("trainerIdeas().map(x => x.k)").includes("day"));
  assert.equal(a.ev("prefs.trainer.on"), "str,run");
  a.ev(`prefs.goals = []; prefs.profile.birth = "2011-05-14"`);
  assert.equal(a.ev(`trainerIdeas().some(x => x.k === "goal" || x.k === "area")`), false);
  assert.ok(!a.ask("ik wil 100 kg bankdrukken").btns.some(b => /als doel/.test(b)));
  assert.match(a.ask("zet een doel voor me").say[0], /regelmaat/);
});
test("zonder gegevens antwoordt hij ook, en elk antwoord is vertaald", async () => {
  const qs = "ASK_QS.flatMap(g => g[1]).map(x => x[0]).concat(['skip', 'none'])";
  for (const sample of [true, false]){
    const a = await setup(sample); a.lang("en");
    if (!sample) a.ev("log = {}; prefs.weekMap = undefined; prefs.planDays = []; prefs.goals = []; prefs.body = {}");
    const out = a.json(`${qs}.map(k => { const r = ASK[k]({ k, text: "", days: [] }); return [k, r.say.concat((r.btns || []).map(b => b[0]), (r.ideas || []).flatMap(x => [x.text, x.btn[0]])).map(s => [s, tr(s)])]; })`)
      .concat(a.json(`["ik kan niet op woensdag", "bankdrukken", "ik weeg 78", "ik heb pijn aan mijn knie", "ik heb pijn", "ik wil leren zwemmen"].map(t => { const q = askRead(t), r = ASK[q.k](q); return [t, r.say.concat((r.btns || []).map(b => b[0])).map(s => [s, tr(s)])]; })`));
    out.forEach(([k, l]) => { assert.ok(l.length, k); l.forEach(([s, t]) => { assert.doesNotMatch(t, /NaN|undefined|null|\{\d\}/, k); assert.doesNotMatch(t, /\b(je|jouw|een|het|voor|naar|toe|aan|trainingen|weken)\b/i, `${k}: ${s} → ${t}`); }); });
  }
});

test("het voorbeeld in het vraagveld wordt in elke taal begrepen", async () => {
  const app = await setup(), line = require("node:fs").readFileSync(require("node:path").join(__dirname, "../src/i18n/147-vraag-trainer.tsv"), "utf8").split(/\r?\n/).find(l => l.startsWith("Bv. niet op woensdag\t"));
  const k = app.ev(`askRead("ik kan niet op woensdag").k`);
  line.split("\t").forEach((c, i) => {
    app.ev(`lang = "${LANGS[i]}"`);
    const q = c.replace(/^[^:：]*[:：]\s*/, "").replace(/^(Bv|E\.g|Z\. B|Örn|Mis)\.\s*/, "");
    app.ev(`globalThis.__q = askRead(${JSON.stringify(q)})`);
    assert.equal(app.ev("__q.k"), k, q); assert.equal(app.ev("JSON.stringify(__q.days)"), "[2]", q);
  });
});
