// Voorbeeld met gesimuleerde gegevens (src/js/example.js): alleen voor wie nog niets logde, en er blijft niets van achter.
"use strict";
const test = require("node:test"), assert = require("node:assert");
const fs = require("fs"), path = require("path");
const { loadApp } = require("./harness");

test("de voorbeelddata heeft kracht, lopen en stretchen en wordt nooit bewaard", async () => {
  const app = await loadApp();
  const seen = JSON.parse(app.ev(`JSON.stringify(withExample(() => ({
    labels: [...new Set(Object.values(log).flatMap(d => d.days))],
    stretch: Object.values(log).some(d => Object.values(d.ex).some(e => isStretch(e.name))),
    run: Object.values(log).some(d => (d.cardio || []).some(c => c.type === "Lopen" && c.dyn)),
    week: Object.values(log).filter(d => daysAgo(d.date) < 7).length,
    goals: prefs.goals.length })))`));
  ["Push / Pull / Legs · Push", "Lopen · Rustige duurloop", "Lopen · Lange duurloop", "Mobiliteit · Na benen"].forEach(l => assert.ok(seen.labels.includes(l), l));
  assert.ok(seen.stretch && seen.run && seen.week >= 4 && seen.goals === 3);
  assert.strictEqual(app.ev("Object.keys(log).length + Object.keys(records).length"), 0);
  assert.strictEqual(app.ev("prefs.goals"), undefined);
  assert.strictEqual(app.storage.getItem("ppl.log"), null);
  assert.ok(!(app.storage.getItem("ppl.prefs") || "").includes("__race10"));
});

test("Data en Planning tekenen met het voorbeeld zonder fouten en alleen zonder eigen trainingen", async () => {
  const app = await loadApp();
  // het nep-DOM zegt van elk venster dat het open is: hier zijn ze dicht
  app.ev(`exampleCan = () => !Object.keys(log).length; wireDayDetail = () => {}; page = "stats"; renderStats(); page = "plan"; renderPlanning();`);
  assert.strictEqual(app.ev(`exampleOn("stats") && exampleOn("plan")`), true);
  app.ev(`prefs.weekMap = { n: 1, start: today(), s: { "0.0": "ppl:n" } }`);
  assert.strictEqual(app.ev(`exampleOn("plan")`), false);   // je eigen plan gaat voor
  app.ev(`log = { "2026-01-01": { date: "2026-01-01", days: [], ex: {} } }`);
  assert.strictEqual(app.ev(`exampleOn("stats")`), false);
});

test("elk onderdeel van de voorbeeldbalk staat in de pagina", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "src", "training-log.html"), "utf8");
  ["exBarStats", "exBarPlan", "exTagStats", "exTagPlan"].forEach(id => assert.ok(html.includes(`id="${id}"`), id));
});
