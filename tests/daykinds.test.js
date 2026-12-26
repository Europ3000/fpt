"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const { loadApp } = require("./harness");

test("kleur van een dag: cardio na je krachttraining telt mee, een les houdt haar eigen kleur", async () => {
  const a = await loadApp({});
  const kinds = (days, types) => JSON.parse(a.ev(`log = { "2026-12-26": { date: "2026-12-26", days: ${JSON.stringify(days)}, ex: {},
    cardio: ${JSON.stringify(types.map(type => ({ type, min: 20 })))} } }; JSON.stringify(dayKinds("2026-12-26"))`));
  const push = a.ev(`const s = findScheme("ppl"); s.name + " · " + s.days[0].name`);
  assert.deepEqual(kinds([push], []), ["strength"]);
  assert.deepEqual(kinds([push], ["Loopband"]), ["strength", "cardio"]);
  assert.deepEqual(kinds([push], ["Zumba"]), ["strength"]);
  assert.deepEqual(kinds([push], ["Hyrox row (1000 m)"]), ["strength"]);
  assert.deepEqual(kinds([], ["Zumba"]), ["cardio"]);
  assert.deepEqual(kinds(["Cardio · Zwemmen"], ["Zwemmen"]), ["cardio"]);
});

test("vier en meer soorten op een dag: elk een eigen schuine streep", async () => {
  const a = await loadApp({});
  const kinds = `["strength", "cardio", "flex", "mind"]`;
  assert.equal(a.ev(`kindSplit(${kinds})`), " many");
  const style = a.ev(`kindVars(${kinds})`);
  assert.equal(style.match(/color-mix/g).length, 4);
  assert.match(style, /#8b5cf6 var\(--p,100%\),var\(--w,transparent\)\) 75% 100%/);
});
