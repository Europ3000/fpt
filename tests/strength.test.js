"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const { loadApp } = require("./harness");

test("krachtniveaus: elke oefening bestaat en heeft vijf oplopende waarden", async () => {
  const a = await loadApp({});
  const bad = JSON.parse(a.ev(`JSON.stringify(Object.keys(MORE_STANDARDS).filter(n => !MUSCLES[n] || STANDARDS.man[n]
    || ["man", "vrouw", "anders"].some(s => { const t = levelStd(n, s).th; return t.length !== 5 || t.some((v, i) => !(v > (i ? t[i - 1] : 0))); })))`));
  assert.deepEqual(bad, []);
  assert.equal(a.ev(`levelStd("Plank", "man")`), null);
});

test("krachtniveaus: lichaamsgewicht telt mee bij optrekken, hulp gaat eraf", async () => {
  const d = new Date().toISOString().slice(0, 10), ex = (name, w, r) => ({ name, order: 0, sets: [{ w, r, t: d + "T10:00:00.000Z" }] });
  const a = await loadApp({ storage: { "ppl.log": JSON.stringify({ [d]: { date: d, days: ["Pull"], ex: {
    "pull-up": ex("Pull-up", 0, 6), "assisted-pull-up": ex("Assisted Pull-up", 20, 6), "leg-press": ex("Leg Press", 150, 6) } } }) } });
  const best = (n, k) => Math.round(a.ev(`levelBest("${n}", "${k}", 80)`));
  assert.equal(best("Pull-up", "b"), 96); assert.equal(best("Assisted Pull-up", "a"), 72);
  assert.equal(best("Leg Press", "m"), 180); assert.equal(best("Hammer Curl", "d"), 0);
});
