"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("fs"), path = require("path");
const { loadApp } = require("./harness");
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));
const app = (prefs = {}, more = {}) => loadApp({ storage: Object.assign({ "ppl.prefs": JSON.stringify(prefs) }, more) });
const S = id => `allSchemes().find(s => s.id === "${id}")`;
const from = (a, src, id, day = 0) => J(a, `tipsFrom("${src}", tipContext(${S(id)}, ${day}))`);

test("tip van de dag: geen dubbele tips en alles is vertaald", async () => {
  const a = await app(), all = J(a, "GENERAL_TIPS.map(t => t[1]).concat(Object.values(FOR_TIPS).flat().map(t => t[1]))");
  assert.ok(all.length > 200);
  assert.equal(new Set(all).size, all.length);
  const dir = path.join(__dirname, "../src/i18n"), rows = new Map();
  fs.readdirSync(dir).filter(f => f.endsWith(".tsv")).forEach(f => fs.readFileSync(path.join(dir, f), "utf8").split(/\r?\n/).forEach(l => { const c = l.split("\t"); rows.set(c[0], c); }));
  assert.deepEqual(all.filter(t => !rows.has(t) || rows.get(t).length !== 11 || rows.get(t).some(x => !x)), []);
  assert.ok(J(a, "GENERAL_TIPS.concat(Object.values(FOR_TIPS).flat()).every(t => TIP_CATS[t[0]])"));
});

test("tip van de dag: past bij doel, schema en training", async () => {
  const a = await app({ trainGoal: "strength", daysPerWeek: 5 });
  assert.ok(from(a, "goal", "ppl").every(t => t.why === "Kracht"));
  assert.ok(from(a, "now", "ppl", 0).some(t => t.text.startsWith("Duwdag")));
  assert.ok(!from(a, "now", "ppl", 0).some(t => t.text.startsWith("Beendag") || t.text.startsWith("Trekdag")));
  assert.ok(from(a, "now", "run").some(t => t.text.includes("Loopschoenen")));
  const ex = J(a, `exercisesFor(${S("ppl")}, 0).map(x => x[0])`), tech = from(a, "tech", "ppl", 0);
  assert.ok(tech.length && tech.every(t => ex.includes(t.ex)));
  // someone who only runs gets no tips about lifting
  assert.ok(!from(a, "gen", "run").some(t => t.text.includes("deadlifts")));
  assert.ok(from(a, "gen", "ppl").some(t => t.text.includes("deadlifts")));
});

test("tip van de dag: revalidatie en jongeren krijgen geen advies om zwaar te trainen", async () => {
  const a = await app({ trainGoal: "strength" }), y = await app({ trainGoal: "fat", profile: { age: 15 } });
  assert.ok(from(a, "goal", "kine-ankle").every(t => t.cat !== "train"));
  assert.ok(from(a, "now", "kine-ankle").some(t => t.text.includes("Herstel gaat")));
  assert.deepEqual(from(y, "goal", "ppl"), []);
  assert.ok(!from(y, "gen", "ppl").some(t => /Creatine|Alcohol|Koffie/.test(t.text)));
});

test("tips: passen bij leeftijd, schema en doel", async () => {
  const T = a => J(a, "buildTips()"), all = t => t.train.concat(t.food, t.sleep).join(" ");
  const y = await app({ trainGoal: "fat", profile: { age: 15, height: 170 }, body: { "2026-01-01": 60 } });
  assert.ok(!/kcal|Creatine|koffie|3–6 herhalingen/.test(all(T(y))));
  const r = await app({}, { "ppl.view": JSON.stringify({ scheme: "run", day: 0 }) });
  assert.ok(!/6–12 herhalingen|Creatine/.test(all(T(r))) && /Loopschoenen/.test(all(T(r))));
  const g = await app({ goals: [{ name: "__race10", type: "race", date: "2099-01-01" }] });
  assert.ok(!all(T(g)).includes("__race"));
});

test("tip van de dag: blijft de hele dag, 'Nog een tip' geeft telkens een andere", async () => {
  const a = await app({ trainGoal: "muscle" }), D = n => J(a, `dailyTip(${S("ppl")}, 0, ${n})`);
  const t = D(false);
  assert.deepEqual(D(false), t);
  const seen = [t]; for (let i = 0; i < 120; i++) seen.push(D(true));
  const keys = seen.map(x => (x.ex || "") + x.text);
  keys.forEach((k, i) => assert.ok(!keys.slice(Math.max(0, i - 30), i).includes(k), k));
  assert.ok(seen.filter(x => ["goal", "now", "tech"].includes(x.src)).length > 40);
  assert.ok(seen.some(x => x.src === "light"));
  a.ev('prefs.trainGoal = "fat"');
  D(false); assert.equal(a.ev("tipState.sig"), "fat|ppl");
});

test("tip van de dag: elk schema en elke dag geeft een tip", async () => {
  const a = await app({ planDays: [0, 2, 4], daysPerWeek: 3 });
  assert.equal(a.ev(`allSchemes().every(s => s.days.every((_, i) => { for (let n = 0; n < 10; n++) if (!dailyTip(s, i, true).text) return false; return true; }))`), true);
});
