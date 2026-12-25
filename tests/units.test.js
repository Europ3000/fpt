// Imperial: stored metric, shown and typed in miles, feet, inches and pounds.
const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("./harness.js");

const app = unit => loadApp({ storage: { "ppl.prefs": JSON.stringify({ unit }) } });

test("imperiaal: tekst in alle vormen wordt omgerekend", async () => {
  const a = await app("lb");
  [["30 min · 5 km · 10 km/u · tempo 6:00/km", "30 min · 3,1 mi · 6,2 mph · tempo 9:39/mi"],
   ["3 van 10 km", "1,9 van 6,2 mi"], ["2 × 24 kg", "2 × 53 lb"], ["4–5 km/u", "2,5–3,1 mph"], ["1000 meter roeien", "3281 ft roeien"],
   ["2:05/500 m", "2:05/500 m"], ["85 cm", "33,5 in"], ["18 °C", "64 °F"], ["5 min, 1 m/s", "5 min, 1 m/s"],
   ["Je 5 km-tempo blijft rond 6:00 per km.", "Je 3,1 mi-tempo blijft rond 9:39 per mi."], ["体重 20公斤，5公里", "体重 44 lb，3,1 mi"]
  ].forEach(([from, to]) => assert.strictEqual(a.ev(`impText(${JSON.stringify(from)})`), to));
});

test("standaard metrisch: imperiaal pas na de keuze in Instellingen", async () => {
  const a = await loadApp();
  assert.strictEqual(a.ev(`isImp()`), false);
  assert.strictEqual(a.ev(`U() + " " + impText("5 km")`), "kg 5 km");
});

test("metrisch: niets verandert", async () => {
  const a = await app("kg");
  assert.strictEqual(a.ev(`impText("5 km · 80 kg · 6:00/km")`), "5 km · 80 kg · 6:00/km");
  assert.strictEqual(a.ev(`unitStored("km", 3)`), 3);
});

test("imperiaal: invoer wordt metrisch bewaard", async () => {
  const a = await app("lb");
  assert.strictEqual(a.ev(`unitStored("km", 3)`), 4.828);
  assert.strictEqual(a.ev(`unitShown("km", 4.828)`), 3);
  assert.strictEqual(a.ev(`Math.round(heightCm("5", "10") * 10) / 10`), 177.8);
  assert.strictEqual(a.ev(`Math.round(heightCm("70", "") * 10) / 10`), 177.8);
  assert.strictEqual(a.ev(`heightShown(177.8) + " " + inchShown(177.8)`), "5 10");
});
