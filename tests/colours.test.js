// De kleur van de balken bovenaan en onderaan (cssHex) en de datumhulpjes die geen tijdzone meer opzoeken.
const test = require("node:test"), assert = require("node:assert");
const { loadApp } = require("./harness.js");

test("cssHex: de kleuren die een browser teruggeeft, zonder canvas", async () => {
  const { ev } = await loadApp();
  assert.equal(ev(`cssHex("rgb(21, 128, 61)")`), "#15803d");
  assert.equal(ev(`cssHex("color(srgb 0.0839216 0.115294 0.106667)")`), "#151d1b");
  assert.equal(ev(`cssHex("rgba(255, 255, 255, 0.74)", "#e9eefb")`), "#f9fbfe");   // doorzichtig: zoals het op de achtergrond oogt
  assert.equal(ev(`cssHex("color(srgb 1 0 0 / 0.5)", "#000000")`), "#800000");
});

test("weekOf, addDays en daysAgo: dezelfde dag in elke tijdzone", async () => {
  const was = process.env.TZ;
  try {
    for (const tz of ["Europe/Brussels", "America/Los_Angeles", "Pacific/Auckland", "Pacific/Kiritimati"]){
      process.env.TZ = tz;
      const { ev } = await loadApp();
      assert.equal(ev(`weekOf("2026-12-27")`), "2026-12-21", tz);
      assert.equal(ev(`weekOf("2026-12-28")`), "2026-12-28", tz);
      assert.equal(ev(`addDays("2026-03-28", 1)`), "2026-03-29", tz);   // de nacht dat het zomeruur begint
      assert.equal(ev(`addDays("2027-01-01", -1)`), "2026-12-31", tz);
      assert.equal(ev(`daysAgo(addDays(today(), -200))`), 200, tz);
    }
  } finally { if (was === undefined) delete process.env.TZ; else process.env.TZ = was; }
});

test("recoveryMap: een oud logboek verandert niets, de laatste dagen wel", async () => {
  const { ev } = await loadApp();
  const set = d => `{ date: "x", days: [], ex: { a: { name: "Back Squat", order: 0, sets: [1, 2, 3, 4].map(() => ({ w: 80, r: 5, t: new Date(Date.now() - ${d} * 864e5).toISOString() })) } } }`;
  assert.equal(ev(`log = { [addDays(today(), -40)]: ${set(40)} }; recoveryMap().Quadriceps`), 100);
  const v = ev(`log = { [addDays(today(), -40)]: ${set(40)}, [addDays(today(), -1)]: ${set(1)} }; recoveryMap().Quadriceps`);
  assert.ok(v > 20 && v < 70, String(v));
});
