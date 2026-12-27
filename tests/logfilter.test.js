"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const { loadApp } = require("./harness");

test("Logboek: een training staat bij haar routinegroep, cardio erbij ook onder Cardio", async () => {
  const a = await loadApp({ kine: true });
  const at = (days, types = []) => JSON.parse(a.ev(`JSON.stringify(PICK_CATS.map(([k]) => [k, logGroup({ days: ${JSON.stringify(days)}, ex: { x: 1 },
    cardio: ${JSON.stringify(types.map(type => ({ type })))} }, k, logCats())]).filter(x => x[1]).map(([k, p]) => [k, Object.keys(p.ex).length, p.cardio.length]))`));
  const label = cat => a.ev(`(() => { const s = allSchemes().find(s => catOf(s) === "${cat}"); return s.name + " · " + s.days[0].name; })()`);
  for (const k of ["", "cls", "spt", "crd", "kine", "mind"]) assert.deepEqual(at([label(k)]), [[k, 1, 0]]);
  assert.deepEqual(at([label("")], ["Loopband"]), [["", 1, 1], ["crd", 0, 1]]);
  assert.deepEqual(at([label(""), label("crd")], ["Loopband"]), [["", 1, 1], ["crd", 0, 1]]);
  assert.deepEqual(at([label("cls")], ["Zumba"]), [["cls", 1, 1]]);
  assert.deepEqual(at(["Verwijderd schema · Dag 1"]), [["", 1, 0]]);
  assert.deepEqual(at(["Cardio · Zwemmen"], ["Zwemmen"]), [["crd", 1, 1]]);
});
