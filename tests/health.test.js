const test = require("node:test");
const assert = require("node:assert/strict");
const { loadApp } = require("./harness");

const T = Date.now() - 3 * 3600e3, iso = ms => new Date(ms).toISOString();
const workout = { workoutType: "running", duration: 1800, startDate: iso(T), endDate: iso(T + 1800e3), totalDistance: 5000, platformId: "w1", sourceName: "watch" };
const bucket = (from, to, average, max) => ({ startDate: iso(from), endDate: iso(to), value: average, values: { average, max } });

// The app as if it runs on Android, with a made-up health plugin.
async function app(heart, link = { on: true, from: T - 864e5, got: [], wAt: 0, hr: 1 }){
  const calls = [];
  const capacitor = { isNativePlatform: () => true, getPlatform: () => "android", addListener: () => ({ remove(){} }), nativeCallback: () => "1",
    nativePromise: async (plugin, method, o) => {
      if (plugin !== "Health") return {};
      calls.push([method, o]);
      if (method === "queryWorkouts") return { workouts: [workout] };
      if (method === "queryAggregated") return heart();
      return { samples: [] };
    } };
  const a = await loadApp({ storage: { "ppl.health": JSON.stringify(link) }, capacitor });
  return { a, calls, pull: manual => a.ev(`healthAt = 0; healthPull(${manual})`), run: () => JSON.parse(a.ev(`JSON.stringify(Object.values(log).flatMap(d => d.cardio || []))`)) };
}

test("healthHeart: average weighed by time over two buckets, highest of both", async () => {
  const { a, calls } = await app(() => Promise.resolve({ samples: [bucket(T - 3600e3, T + 600e3, 120, 150), bucket(T + 600e3, T + 7200e3, 150, 175)] }));
  const got = JSON.parse(await a.ev(`(async () => { const x = {}; await healthHeart(x, ${JSON.stringify(workout)}); return JSON.stringify(x); })()`));
  assert.equal(got.average_heartrate, 140);   // 10 min at 120, 20 min at 150
  assert.equal(got.max_heartrate, 175);
  assert.equal(calls[0][1].aggregation.join(), "average,max");
  assert.equal(calls[0][1].startDate, workout.startDate);
});

test("an imported run gets its heart rate", async () => {
  const x = await app(() => Promise.resolve({ samples: [bucket(T, T + 1800e3, 147.6, 171)] }));
  await x.pull(false);
  const [c] = x.run();
  assert.equal(c.hr, 148);
  assert.equal(c.hrmax, 171);
});

test("without access to heart rate the run still comes in", async () => {
  const x = await app(() => Promise.reject(new Error("permission-denied")));
  await x.pull(false);
  const [c] = x.run();
  assert.equal(c.km, 5);
  assert.equal(c.hr, undefined);
  assert.equal(c.hrmax, undefined);
});

test("an older link asks for heart rate once, and only on a tap", async () => {
  const x = await app(() => Promise.resolve({ samples: [] }), { on: true, from: T - 864e5, got: [], wAt: 0 });
  const asked = () => x.calls.filter(c => c[0] === "requestAuthorization");
  await x.pull(false);
  assert.equal(asked().length, 0);
  await x.pull(true);
  await x.pull(true);
  assert.equal(asked().length, 1);
  assert.ok(asked()[0][1].read.includes("heartRate"));
  assert.equal(JSON.parse(x.a.ev(`localStorage.getItem("ppl.health")`)).hr, 1);
});
