"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const { loadApp } = require("./harness");

// Bench press, 3 sets of 8–12: sessions given as [date, [[w, r], ...]].
const logOf = sessions => Object.fromEntries(sessions.map(([d, sets]) => [d, { date: d, days: ["Push"],
  ex: { "bench-press": { name: "Bench Press", order: 0, sets: sets.map(([w, r], i) => ({ w, r, t: `${d}T10:0${i}:00.000Z` })) } } }]));
const suggestFor = async sessions => {
  const a = await loadApp({ storage: { "ppl.log": JSON.stringify(logOf(sessions)) } });
  return JSON.parse(JSON.stringify(a.ev(`suggestBase("bench-press", "3", "8–12", "")`)));
};
const top = w => [[w, 12], [w, 12], [w, 12]];

test("één keer alle sets bovenaan: nog niet zwaarder", async () => {
  const s = await suggestFor([["2025-10-01", top(40)]]);
  assert.equal(s.w, 40); assert.equal(s.r, 12); assert.ok(!s.up);
});

test("twee keer na elkaar alle sets bovenaan: één stap zwaarder", async () => {
  const s = await suggestFor([["2025-10-01", top(40)], ["2025-10-04", top(40)]]);
  assert.equal(s.w, 42.5); assert.equal(s.r, 8); assert.equal(s.up, true);
});

test("een zware topset telt niet als werkgewicht", async () => {
  const s = await suggestFor([["2025-10-01", [[40, 10], [40, 10], [42.5, 8]]]]);
  assert.equal(s.w, 40); assert.equal(s.r, 11);
});
