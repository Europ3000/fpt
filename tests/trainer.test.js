"use strict";
// De trainer: wat hij zegt bij je week in Planning, en de vraag opnieuw beantwoorden.
const test = require("node:test"), assert = require("node:assert/strict");
const { loadApp } = require("./harness");
// vaste dag: woensdag 14 oktober 2026; plan op ma, wo en vr sinds 7 september
const setup = async (days, prefs = {}) => {
  const a = await loadApp({});
  a.ev(`(() => { const R = Date; globalThis.Date = class extends R { constructor(...x){ x.length ? super(...x) : super("2026-10-14T12:00:00"); } static now(){ return +new R("2026-10-14T12:00:00"); } }; })()`);
  a.ev(`render = () => {}; renderTrainer = () => {};
    prefs.weekMap = { n: 1, start: "2026-09-07", s: { "0.0": "ppl:n", "0.2": "ppl:n", "0.4": "ppl:n" } }; wmSync(); Object.assign(prefs, ${JSON.stringify(prefs)});
    log = {}; ${JSON.stringify(days)}.forEach(d => { log[d] = { days: ["ppl:0"], ex: {}, cardio: [] }; });`);
  return a;
};
const k = a => a.ev("trainerSay().k");
const FULL = ["2026-09-28", "2026-09-30", "2026-10-02", "2026-10-05", "2026-10-07", "2026-10-09"];

test("op schema, een gemiste training en een volle week", async () => {
  assert.equal(k(await setup([...FULL, "2026-10-12"])), "go");
  assert.equal(k(await setup(FULL)), "late");
  const a = await setup([...FULL, "2026-10-12", "2026-10-13", "2026-10-14"]);
  assert.equal(k(a), "done");
  assert.deepEqual(JSON.parse(a.ev(`JSON.stringify(trainerWeek("2026-10-12"))`)), { plan: 3, did: 3, late: 0 });
});
test("twee weken vaak gemist: minder dagen, en Laat zo zwijgt twee weken", async () => {
  const a = await setup(["2026-09-07", "2026-09-28", "2026-10-05", "2026-10-07"]);
  const s = a.ev("trainerSay()");
  assert.equal(s.k, "less"); assert.match(s.text, /3 van de 6/);
  s.btns[1][1]();
  assert.equal(a.ev("prefs.trainer.snooze"), "2026-10-28");
  assert.notEqual(k(a), "less");
});
test("een nieuw antwoord: de weken ervoor tellen niet mee", async () => {
  assert.notEqual(k(await setup(["2026-09-07"], { trainer: { on: "str", at: "2026-10-06" } })), "less");
});
test("wie halverwege de week begint, miste nog niets", async () => {
  const a = await setup([], { trainer: { on: "str", at: "2026-10-14" } });
  assert.equal(k(a), "go");
  assert.deepEqual(JSON.parse(a.ev(`JSON.stringify(trainerWeek("2026-10-12"))`)), { plan: 2, did: 0, late: 0 });
  // een vast schema dat je zelf maakte, in de eerste week
  a.ev(`delete prefs.trainer; prefs.weekMap.start = "2026-10-12";`);
  assert.equal(k(a), "go");
});
test("een bol per training: gedaan vol, gepland en niet gedaan leeg", async () => {
  const a = await setup([]);
  a.ev(`prefs.weekMap.s = { "0.0": "ppl:n", "0.2": "ppl:n" }; wmSync();
    log = { "2026-10-12": { days: ["ppl:0"], ex: {}, cardio: [] }, "2026-10-13": { days: [], ex: {}, cardio: [{ type: "run", min: 30 }] } };`);
  a.ev(`log["2026-10-12"].days = [findScheme("ppl").name + " · " + findScheme("ppl").days[0].name]`);
  assert.deepEqual(JSON.parse(a.ev(`JSON.stringify(trainerDots("2026-10-12"))`)), { done: ["strength", "cardio"], open: ["strength"] });
});
test("zonder planning vraagt de trainer wat je wil", async () => {
  const a = await setup([]);
  a.ev("prefs.weekMap = undefined; prefs.planDays = [];");
  assert.equal(k(a), "ask");
});
test("de vraag vanuit Planning: annuleren verandert niets, bevestigen wel", async () => {
  const a = await setup(FULL), was = a.ev("JSON.stringify(prefs.weekMap)");
  const answer = `(() => { const r = readWish("lopen en kracht op maandag en donderdag"); wlPlan = { r, on: r.on, off: [], days: wishDays(r.on, r), own: false }; })()`;
  a.ev(`wlAsk = true; ${answer}; closeWelcome()`);
  assert.equal(a.ev("JSON.stringify(prefs.weekMap)"), was);
  a.ev(`wlAsk = true; ${answer}; closeWelcome(true)`);
  assert.deepEqual(JSON.parse(a.ev("JSON.stringify(prefs.planDays)")), [0, 3]);
  assert.equal(a.ev("prefs.trainer.on"), "run,str"); assert.equal(a.ev("prefs.trainer.at"), "2026-10-14");
  assert.equal(a.ev("wlAsk"), false);
});

test("mascottes: de vos is de standaard, een onbekende keuze valt daarop terug, en elke figuur heeft drie houdingen", async () => {
  const a = await loadApp({});
  assert.equal(a.ev("mascotKey()"), "fox");
  for (const bad of ["draak", "constructor", 5]) { a.ev(`prefs.mascot = ${JSON.stringify(bad)}`); assert.equal(a.ev("mascotKey()"), "fox"); }
  a.ev(`prefs.mascot = "owl"`); assert.equal(a.ev("mascotKey()"), "owl");
  for (const k of ["fox", "gorilla", "crane", "owl"]) {
    const s = ["", "hi", "yay"].map(m => a.ev(`trainerSvg("${m}", "${k}")`));
    assert.equal(new Set(s).size, 3);
    s.forEach(x => { assert.match(x, />FPT<\/text>/); assert.doesNotMatch(x, /NaN|undefined/); });
  }
});
test("elke mascotte heeft eigen zinnen voor elke regel, vertaald in elke taal", async () => {
  const a = await loadApp({}), say = JSON.parse(a.ev("JSON.stringify(MASCOT_SAY)")), rules = ["light", "deload", "less", "done", "late", "go", "go2"];
  assert.deepEqual(Object.keys(say), JSON.parse(a.ev("JSON.stringify(Object.keys(MASCOTS))")));
  Object.values(say).forEach(o => assert.deepEqual(Object.keys(o), rules));
  assert.equal(new Set(Object.values(say).flatMap(o => Object.values(o))).size, 28);
  const fs = require("node:fs"), rows = new Map(fs.readFileSync(require("node:path").join(__dirname, "../src/i18n/140-mascottes.tsv"), "utf8").split(/\r?\n/).filter(Boolean).map(l => [l.split("\t")[0], l.split("\t")]));
  Object.values(say).flatMap(o => Object.values(o)).forEach(z => assert.equal((rows.get(z) || []).length, 14, z));
});
test("de trainer praat als de gekozen mascotte", async () => {
  const a = await setup([...FULL, "2026-10-12", "2026-10-13", "2026-10-14"], { mascot: "owl" });
  assert.match(a.ev("trainerSay().text"), /^Alles afgevinkt/);
  a.ev("prefs.mascot = 'gorilla'"); assert.match(a.ev("trainerSay().text"), /^Week rond\. Ik klop/);
  a.ev("prefs.weekMap = undefined; prefs.planDays = []; prefs.mascot = 'crane'"); assert.match(a.ev("trainerSay().text"), /^Hoi, ik ben Kiki/);
});
