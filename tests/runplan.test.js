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

test("loopschema en vast weekschema volgen elkaar", async () => {
  const a = await setup(false);
  a.ev(`prefs.weekMap = { n: 1, start: weekOf(today()), s: { "0.0": "ppl:0", "0.0+": "run", "0.2": "ppl:1" } }; wmSync(); placeRunDays();`);
  // The plan's run days are now in the schedule, your own Monday run included.
  const sl = J(a, "racePlan(prefs.goals[0]).slots"), days = [sl.long, sl.quality, ...sl.easy].filter(d => d != null).sort();
  assert.ok(days.includes(0), days.join());
  assert.deepEqual(J(a, "scheduleDays().run"), days);
  // Moving the long run moves it in the plan too, and nothing is put back.
  a.ev(`delete prefs.weekMap.s["0." + racePlan(prefs.goals[0]).slots.long]; prefs.weekMap.s["0.5"] = "run:2"; wmSync(); placeRunDays();`);
  assert.equal(a.ev("racePlan(prefs.goals[0]).slots.long"), 5);
  assert.deepEqual(J(a, "scheduleDays().run"), [0, 5]);
});

test("weekstrook en vast schema tonen dezelfde loopdagen", async () => {
  const a = await setup(false);
  a.ev(`prefs.weekMap = { n: 2, start: weekOf(today()), s: { "0.0": "ppl:0", "0.2": "ppl:1", "1.0": "ppl:0" } }; wmSync(); placeRunDays();`);
  const same = () => a.ev(`(() => { racePlanMemo.clear(); return racePlan(prefs.goals[0]).list.filter(w => w.phase !== "race" && w.monday > today()).slice(0, 4)
    .every(w => w.sessions.map(s => s.wd).sort().join() === scheduleDays(wmWeek(w.monday)).run.join()); })()`);
  assert.equal(same(), true);
  // One run day left: only that run, nothing added behind your back.
  a.ev(`for (const k in prefs.weekMap.s) if (isRunSlot(prefs.weekMap.s[k])) delete prefs.weekMap.s[k]; prefs.weekMap.s["0.5"] = "run:2"; prefs.weekMap.s["1.5"] = "run:2"; wmSync(); placeRunDays();`);
  assert.deepEqual(J(a, "scheduleDays().run"), [5]);
  assert.equal(same(), true);
  // No run left at all: the goal puts them back.
  a.ev(`for (const k in prefs.weekMap.s) if (isRunSlot(prefs.weekMap.s[k])) delete prefs.weekMap.s[k]; wmSync(); placeRunDays();`);
  assert.ok(a.ev("scheduleDays().run.length") >= 2);
  assert.equal(same(), true);
});
