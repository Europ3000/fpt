const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("./harness");

test("Garmin-gewichtsexport: datum op een eigen regel, wegingen eronder", async () => {
  const { ev } = await loadApp({});
  const csv = 'Time,Weight,Change,BMI,Body Fat,Skeletal Muscle Mass,Bone Mass,Body Water,\n" Dec 5, 2026",\n6:52 AM,82.4 kg,0.1 kg,25.7,--,--,--,--,\n" Dec 4, 2026",\n7:01 AM,82.3 kg,0.9 kg,25.7,--,--,--,--,\n9:00 PM,83.0 kg,0.7 kg,25.9,--,--,--,--,\n';
  assert.deepStrictEqual({ ...ev(`garminWeights(${JSON.stringify(csv)})`) }, { "2026-12-05": 82.4, "2026-12-04": 82.3 });
});

test("Nederlandse datums, komma als decimaal en een regel per dag", async () => {
  const { ev } = await loadApp({});
  const csv = 'Tijd,Gewicht,Verandering\n" 3 mrt. 2026",\n07:10,"84,6 kg","0,2 kg"\n2026-03-04,"84,1 kg",\n';
  assert.deepStrictEqual({ ...ev(`garminWeights(${JSON.stringify(csv)})`) }, { "2026-03-03": 84.6, "2026-03-04": 84.1 });
});

test("een ander csv-bestand geeft niets", async () => {
  const { ev } = await loadApp({});
  assert.deepStrictEqual({ ...ev('garminWeights("Date,Exercise,Weight\\n2026-01-01,Squat,100\\n")') }, {});
});
