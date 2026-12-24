const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("./harness.js");
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));

// A 10 km race in 12 weeks, with the plan started 3 weeks ago.
async function setup(ran){
  const a = await loadApp({});
  a.ev(`prefs.planDays = [0, 2, 4]; prefs.daysPerWeek = 3;
    prefs.goals = [{ name: "__race10", date: addDays(weekOf(today()), 63), from: addDays(weekOf(today()), -14) }];`);
  if (ran) a.ev(`for (let k = 0; k < 4; k++){ racePlanMemo.clear(); const m = addDays(weekOf(today()), (k - 2) * 7); const w = racePlan(prefs.goals[0]).list.find(x => x.monday === m); if (w) w.sessions.filter(s => s.date < today()).forEach(s => log[s.date] = { cardio: [{ type: "Lopen", km: s.km, min: s.km * 6 }] }); } racePlanMemo.clear();`);
  return a;
}

test("loopschema: wie zijn loopjes doet gaat vooruit, wie ze overslaat doet een stap terug", async () => {
  const did = await setup(true), not = await setup(false);
  const d = J(did, "racePlan(prefs.goals[0]).cur"), n = J(not, "racePlan(prefs.goals[0]).cur");
  assert.ok(d.long > n.long, `${d.long} > ${n.long}`);
  assert.equal(n.change, "down");
  assert.ok(["up", "top"].includes(d.change), d.change);
});

test("loopschema: de feedback volgt je vooruitgang", async () => {
  const did = await setup(true), not = await setup(false);
  const d = J(did, "runProgress(racePlan(prefs.goals[0]))"), n = J(not, "runProgress(racePlan(prefs.goals[0]))");
  assert.equal(d.title, "Sterk bezig");
  assert.equal(n.title, "Pak je ritme weer op");
  assert.ok(d.lines.some(x => x.includes("(100%)")), d.lines.join(" | "));
  assert.ok(n.lines.some(x => x.startsWith("0 van ")), n.lines.join(" | "));
  assert.equal(n.state, "behind");
});

test("loopschema: snelle trainingen overslaan maakt de opbouw rustiger", async () => {
  const not = await setup(false);
  assert.equal(not.ev("racePlan(prefs.goals[0]).shift"), -.2);
});
