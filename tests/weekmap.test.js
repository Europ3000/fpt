"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const { loadApp } = require("./harness");

// Fixed week schedule (prefs.weekMap): a scheme day per weekday, in a cycle of 1 to 4 weeks.
const setup = `(() => {
  const mon = weekOf(today());
  prefs.weekMap = { n: 2, start: mon, s: { "0.0": "ppl:0", "0.2": "ppl:1", "1.0": "ppl:0", "1.2": "ppl:1", "1.6": "core:0", "0.4": "*" } };
  wmSync();
  return mon;
})()`;

test("vast schema: Push op maandag, Pull op woensdag, core om de twee weken op zondag", async () => {
  const a = await loadApp({});
  const mon = a.ev(setup);
  const ps = JSON.parse(JSON.stringify(a.ev(`plannedSessions(addDays("${mon}", 27)).map(p => ({ date: p.date, s: p.scheme.id, d: p.day, wd: wdOf(p.date), w: wmWeek(p.date) }))`)));
  assert.ok(ps.length > 4);
  for (const p of ps){
    if (p.wd === 0) assert.deepEqual([p.s, p.d], ["ppl", 0]);
    if (p.wd === 2) assert.deepEqual([p.s, p.d], ["ppl", 1]);
    if (p.wd === 6) { assert.equal(p.w, 1); assert.equal(p.s, "core"); }
    if (p.wd === 4) assert.equal(p.w, 0);
    assert.ok([0, 2, 4, 6].includes(p.wd));
  }
  // Core only in week 2 of the cycle: the Sundays in the 4 weeks alternate.
  const suns = [0, 1, 2, 3].map(k => a.ev(`wmSlot(addDays("${mon}", ${k * 7 + 6}))`));
  assert.deepEqual(suns, ["", "core:0", "", "core:0"]);
  assert.deepEqual(JSON.parse(JSON.stringify(a.ev("prefs.planDays"))), [0, 2, 4, 6]);
  assert.equal(a.ev("prefs.daysPerWeek"), 3);
});

test("vast schema: rustdag telt niet als gemist, zonder vast schema blijven de oude trainingsdagen gelden", async () => {
  const a = await loadApp({});
  const mon = a.ev(setup);
  assert.equal(a.ev(`isPlanDate(addDays("${mon}", 6))`), false);
  assert.equal(a.ev(`isPlanDate(addDays("${mon}", 13))`), true);
  a.ev("delete prefs.weekMap; prefs.planDays = [1, 3]");
  assert.equal(a.ev(`isPlanDate(addDays("${mon}", 1))`), true);
  assert.equal(a.ev(`isPlanDate(addDays("${mon}", 0))`), false);
});

test("vast schema: een dag kan een tweede schema krijgen (Push + Core)", async () => {
  const a = await loadApp({});
  const mon = a.ev(setup);
  a.ev(`prefs.weekMap.s["0.0+"] = "core"; wmSync()`);
  // The extra key is not a training day of its own.
  assert.deepEqual(JSON.parse(JSON.stringify(a.ev("prefs.planDays"))), [0, 2, 4, 6]);
  assert.equal(a.ev("prefs.daysPerWeek"), 3);
  const ps = JSON.parse(JSON.stringify(a.ev(`plannedSessions(addDays(today(), 28)).map(p => ({ wd: wdOf(p.date), w: wmWeek(p.date), add: p.addon && p.addon.id }))`)));
  const monW0 = ps.find(p => p.wd === 0 && p.w === 0), monW1 = ps.find(p => p.wd === 0 && p.w === 1);
  assert.equal(monW0 && monW0.add, "core");
  assert.ok(!monW1 || !monW1.add);
  assert.ok(ps.filter(p => p.wd !== 0).every(p => !p.add));
});

test("schema kiezen: op dagen zetten en weer weghalen", async () => {
  const a = await loadApp({});
  a.ev(`prefs.weekMap = { n: 2, start: weekOf(today()), s: { "0.0": "ppl:0", "1.0": "ppl:0" } }; wmSync();`);
  // Another kind comes after what is there, the same kind takes its place, an empty day gets it alone.
  assert.equal(a.ev(`wmToggleDay(findScheme("bike"), 0)`), "");
  assert.equal(a.ev(`prefs.weekMap.s["1.0+"]`), "bike");
  assert.equal(a.ev(`wmToggleDay(findScheme("ul"), 0)`), "swap");
  assert.equal(a.ev(`prefs.weekMap.s["0.0"]`), "ul:n");
  a.ev(`wmToggleDay(findScheme("bike"), 3)`);
  assert.equal(a.ev(`prefs.weekMap.s["1.3"]`), "bike:n");
  // Taking the first one off moves the second one up.
  a.ev(`wmToggleDay(findScheme("ul"), 0)`);
  assert.equal(a.ev(`prefs.weekMap.s["0.0"]`), "bike:n");
  assert.equal(a.ev(`prefs.weekMap.s["0.0+"] || ""`), "");
});

test("wisselen van schema verandert de vaste dagen niet", async () => {
  const a = await loadApp({});
  a.ev(`prefs.weekMap = { n: 1, start: weekOf(today()), s: { "0.0": "*", "0.2": "ppl:1" } }; wmSync(); view = { scheme: "ppl", day: 0 };`);
  a.ev(`wmFreeze(); view = { scheme: "run", day: 0 };`);   // what picking another scheme does
  assert.equal(a.ev(`prefs.weekMap.s["0.0"]`), "ppl:n");
  a.ev(`wmSetDay(findScheme("ppl"), 0, "ppl:1")`);
  assert.equal(a.ev(`prefs.weekMap.s["0.0"]`), "ppl:1");
});

test("uitleg: de keuze met twee weekdagen komt in het vaste schema", async () => {
  for (const [id, want] of [["pp2", ["pp2:0", "pp2:1"]], ["yoga", null], ["kine-lowback", ["kine-lowback:n", "kine-lowback:n"]]]){
    const a = await loadApp({});
    a.ev("render = () => {}");   // the fake DOM cannot draw the planning
    const out = JSON.parse(JSON.stringify(a.ev(`(() => { wlPlan = { s: "${id}", days: [3, 0] }; wlApply();
      return { view: view.scheme, s: prefs.weekMap.s, days: prefs.planDays, n: prefs.daysPerWeek, yin: "yoga:" + wlYin(), name: findScheme("yoga").days[wlYin()].name }; })()`)));
    assert.equal(out.view, id);
    // the first of the two days from today on gets the first slot
    const t = a.ev("wdOf(today())"), first = t === 0 || t > 3 ? [0, 3] : [3, 0];
    assert.deepEqual(first.map(wd => out.s["0." + wd]), want || [out.yin, out.yin]);
    assert.deepEqual(out.days, [0, 3]);
    assert.equal(out.n, 2);
    assert.match(out.name, /^Yin/);
  }
});
