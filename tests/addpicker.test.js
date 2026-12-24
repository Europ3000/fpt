"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const { loadApp } = require("./harness");
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));

// Oefening toevoegen → Kies per spier (src/js/schemes-ui.js).
test("elke spier op de figuren heeft oefeningen, de hoofdspier eerst", async () => {
  const a = await loadApp({});
  const mus = J(a, `[...new Set(BM_FRONT.concat(BM_BACK).map(x => x[0]).concat("Buikspieren"))]`);
  for (const g of mus){
    const w = J(a, `exercisesForMuscle(${JSON.stringify(g)}).map(it => trainsMuscle(it.n, ${JSON.stringify(g)}))`);
    assert.ok(w.length, g);
    assert.deepEqual(w, w.slice().sort((x, y) => y - x), g);
  }
  const chest = J(a, `exercisesForMuscle("Borst").map(it => it.n)`);
  assert.ok(chest.includes("Bench Press"));
  assert.ok(!chest.includes("Leg Press"));
});

test("elke oefening met spieren is via een spier te vinden", async () => {
  const a = await loadApp({});
  const lost = J(a, `(() => { buildAddCatalog(); const gs = [...new Set(BM_FRONT.concat(BM_BACK).map(x => x[0]).concat("Buikspieren"))];
    return addCatalog.filter(it => MUSCLES[it.n] && !gs.some(g => trainsMuscle(it.n, g)) && !MUSCLES[it.n][0].every(m => muscleGroup(m) === "Ontspanning")).map(it => it.n); })()`);
  assert.deepEqual(lost, []);
});

test("schouders zonder kop tellen voor de drie koppen, pezen bij hun spier", async () => {
  const a = await loadApp({});
  assert.deepEqual(J(a, `["Voorkant schouders", "Zijkant schouders", "Achterkant schouders", "Borst"].map(g => trainsMuscle("Arm Circles", g))`), [2, 2, 2, 0]);
});
