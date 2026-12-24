const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("./harness");

test("opwarmsets en dropsets tellen niet mee voor records, plan en voorstel", async () => {
  const app = await loadApp();
  app.ev(`saveWeight("Bench Press", "20", "10", "", undefined, { warm: 1 })`);
  assert.strictEqual(app.ev(`records[keyOf("Bench Press")]`), undefined);
  app.ev(`saveWeight("Bench Press", "60", "8", "", undefined, { rpe: 8, rir: 2 })`);
  app.ev(`saveWeight("Bench Press", "45", "6", "", undefined, { drop: 1 })`);
  assert.strictEqual(app.ev(`records[keyOf("Bench Press")].last`), 60);
  assert.strictEqual(app.ev(`sessionSets(keyOf("Bench Press")).length`), 3);
  assert.strictEqual(app.ev(`workSets(sessionSets(keyOf("Bench Press"))).length`), 1);
  assert.strictEqual(app.ev(`sessionSets(keyOf("Bench Press"))[1].rir`), 2);
  assert.strictEqual(app.ev(`suggest(keyOf("Bench Press"), "3", "8–12", "", true).w`), 60);
});
