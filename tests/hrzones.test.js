"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const { loadApp } = require("./harness");

// Born 1986: the estimate is 208 − 0.7 × age, about 180 bpm.
test("hartslagzones: zone 2 tot 5 op volgorde, en ze volgen de hartslag van je horloge", async () => {
  const a = await loadApp({ now: Date.parse("2026-12-24T12:00:00Z"), storage: { "ppl.prefs": JSON.stringify({ profile: { birth: "1986-01-01" } }) } });
  const hm = () => JSON.parse(a.ev("JSON.stringify(hrMaxNow())"));
  const runs = peaks => a.ev(`Object.keys(log).forEach(d => delete log[d]); ${JSON.stringify(peaks)}.forEach((p, i) => log[addDays(today(), -i - 1)] = { ex: {}, cardio: [{ type: "Lopen", km: 5, min: 30, hr: 140, hrmax: p }] })`);
  const est = hm().v;
  runs([est + 9]);
  assert.deepEqual([hm().v, hm().seen], [est + 9, true]);
  runs([est - 6]);   // one run under the estimate says little about your maximum
  assert.equal(hm().v, est);
  runs(Array(10).fill(est - 6));   // many runs: the watch wins
  assert.deepEqual([hm().v, hm().seen], [est - 6, true]);
  runs(Array(10).fill(est - 25));   // only easy runs: keep the estimate
  assert.equal(hm().v, est);
  runs([250]);   // a sensor spike
  assert.equal(hm().v, est);
  runs([190]);
  assert.deepEqual(JSON.parse(a.ev("JSON.stringify(hrZoneRows(hrMaxNow().v))")),
    [{ zone: 2, hr: [124, 148] }, { zone: 3, hr: [148, 162] }, { zone: 4, hr: [162, 175] }, { zone: 5, hr: [175, 190] }]);
  const html = a.ev("runZonesHtml(runZones())"), order = [...html.matchAll(/Zone (\d)/g)].map(m => +m[1]);
  assert.deepEqual(order.slice(0, 4), [2, 3, 4, 5]);
  assert.deepEqual(order.slice(4), order.slice(4).slice().sort());
});
