// Loopgegevens (src/js/run-data.js): een nagemaakt .fit-bestand met de waarden van een echt Garmin-loopje, en wat ervan in het logboek komt.
const test = require("node:test");
const assert = require("node:assert");
const zlib = require("node:zlib");
const { loadApp } = require("./harness.js");
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));

const T0 = Math.floor(Date.now() / 1000) - 7200, FIT0 = T0 - 631065600;
const SIZE = { 0: 1, 1: 1, 2: 1, 0x83: 2, 0x84: 2, 0x85: 4, 0x86: 4 };
// msgs: [global number, [[field, base type, value], …]]
function fit(msgs){
  const out = [];
  const num = (v, n) => { for (let i = 0; i < n; i++) out.push(Number((BigInt.asUintN(32, BigInt(Math.round(v))) >> BigInt(8 * i)) & 255n)); };
  msgs.forEach(([g, fields]) => {
    out.push(0x40, 0, 0); num(g, 2); out.push(fields.length); fields.forEach(([f, b]) => out.push(f, SIZE[b], b));
    out.push(0); fields.forEach(([, b, v]) => num(v, SIZE[b]));
  });
  const head = Buffer.alloc(12); head[0] = 12; head[1] = 0x20; head.writeUInt32LE(out.length, 4); head.write(".FIT", 8, "latin1");
  return Buffer.concat([head, Buffer.from(out), Buffer.alloc(2)]);
}
const U8 = 2, S8 = 1, U16 = 0x84, S32 = 0x85, U32 = 0x86;
const records = [];
for (let t = 0; t <= 1868; t += 4) records.push([20, [[253, U32, FIT0 + t], [5, U32, t * 2.88 * 100], [73, U32, 2880], [78, U32, (20 + 500) * 5], [3, U8, 150], [4, U8, 80], [53, U8, 64], [7, U16, 364], [90, U8, t < 950 ? 0xff : 100 - Math.min(8, Math.floor(t / 230))]]]);
const RUN = fit(records.concat([
  [312, [[0, 0, 17], [2, U32, 1862000]]], [312, [[0, 0, 22], [2, U32, 6000]]],
  [18, [[2, U32, FIT0], [5, 0, 1], [6, 0, 0], [7, U32, 1881000], [8, U32, 1868000], [59, U32, 1863000], [9, U32, 538000], [11, U16, 480], [124, U32, 2880], [125, U32, 3390], [16, U8, 155], [17, U8, 185],
    [18, U8, 80], [92, U8, 64], [19, U8, 84], [93, U8, 0], [20, U16, 364], [21, U16, 548], [22, U16, 30], [23, U16, 36], [24, U8, 34], [137, U8, 5], [57, S8, -3], [89, U16, 930], [91, U16, 2780], [132, U16, 860], [134, U16, 10900], [168, S32, 78 * 65536]]]]));
const file = (b, name) => ({ name, arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.length) });
const entry = a => J(a, "Object.values(log).flatMap(s => s.cardio || [])");

test("loopje uit een .fit-bestand: alle waarden van het horloge", async () => {
  const a = await loadApp({});
  await a.ev("importFile")(file(RUN, "loop.fit"));
  const [c] = entry(a), y = c.dyn;
  assert.equal(c.type, "Lopen"); assert.equal(c.km, 5.38); assert.equal(c.cad, 161); assert.equal(c.hr, 155); assert.equal(c.hrmax, 185); assert.equal(c.elev, 30);
  assert.deepEqual([y.tt, y.tm, y.el, y.run, y.idle], [1868, 1863, 1881, 1862, 6]);
  assert.deepEqual([y.w, y.wmax, y.cmax, y.step, y.vr, y.vo, y.gct, y.down], [364, 548, 168, 1.09, 8.6, 9.3, 278, 36]);
  assert.deepEqual([y.load, y.te, y.ta, y.temp, y.pc, y.vmax, y.best, y.f], [78, 3.4, .5, -3, -8, 12.2, 295, 1]);
  assert.ok(Math.abs(y.gap - 347) <= 2, "vlak: gelijk aan het tempo, " + y.gap);
  assert.deepEqual(Object.keys(c.g).sort(), ["c", "d", "e", "h", "p", "pc", "w"]);
  assert.ok(c.g.p.split(",").length <= 91); assert.ok(c.g.pc.startsWith(",") && c.g.pc.endsWith("-8"), c.g.pc);
  assert.ok(!/lat|lon/.test(JSON.stringify(c)) && JSON.stringify(c).length < 3000);
  const html = a.ev(`runDetail(Object.values(log).flatMap(s => s.cardio || [])[0])`);
  for (const x of ["5:47/km", "4:55/km", "31:08", "31:21", "548 W", "1,09 m", "8,6%", "9,3 cm", "278 ms", "−8", "36 m"]) assert.ok(html.includes(x), x);
  assert.ok(!/NaN|undefined|null/.test(html));
});

test("een loopje dat al in het logboek stond krijgt de gegevens erbij, wat je zelf invulde blijft", async () => {
  const a = await loadApp({});
  const d = a.ev(`isoAt(${T0 * 1000}).slice(0, 10)`);
  a.ev(`log = { "${d}": { date: "${d}", days: ["Lopen · Rustige duurloop"], ex: {}, cardio: [{ type: "Lopen", t: "x", min: 31, km: 5.5, hr: 150 }] } }`);
  await a.ev("importFile")(file(RUN, "loop.fit"));
  let l = entry(a);
  assert.equal(l.length, 1); assert.equal(l[0].km, 5.5); assert.equal(l[0].hr, 150); assert.equal(l[0].hrmax, 185); assert.equal(l[0].dyn.w, 364);
  const before = a.ev("JSON.stringify(log)"); await a.ev("importFile")(file(RUN, "loop.fit"));
  assert.equal(a.ev("JSON.stringify(log)"), before, "nog eens hetzelfde bestand verandert niets");
});

test("intervals.icu: eigen velden eerst, daarna één keer het originele bestand (gzip)", async () => {
  let files = 0;
  const act = { id: "i7", type: "Run", name: "Hardlopen", start_date: new Date(T0 * 1000).toISOString(), moving_time: 1863, elapsed_time: 1881, distance: 5380, average_speed: 2.88, average_cadence: 80.5, average_heartrate: 155,
    average_vertical_oscillation: 93, average_step_length: 1090, average_vertical_ratio: 8.6, average_stance_time: 278, total_elevation_loss: 36, gap: 2.915 };
  const mk = up => async u => {
    if (/\/file$/.test(u)){ files++; return up ? { ok: true, status: 200, arrayBuffer: async () => { const z = zlib.gzipSync(RUN); return z.buffer.slice(z.byteOffset, z.byteOffset + z.length); } } : { ok: false, status: 503 }; }
    if (/\/activities\?/.test(u)) return { ok: true, status: 200, json: async () => [Object.assign({ start_date_local: a.ev(`isoAt(${T0 * 1000})`) }, act)] };
    throw new Error("offline");
  };
  let up = false;
  const a = await loadApp({ fetch: (u, o) => mk(up)(u, o) });
  a.ev(`prefs.links = { intervals: { id: "i1", key: "k", well: false, from: Date.now() - 6048e5 } }`);
  await a.ev("icuPull(true)");
  let [c] = entry(a);
  assert.deepEqual([c.dyn.vo, c.dyn.step, c.dyn.gct, c.dyn.down, c.dyn.gap], [9.3, 1.09, 278, 36, 343]); assert.equal(c.cad, 161); assert.equal(c.g, undefined);
  up = true; await a.ev("icuPull(true)");
  [c] = entry(a); assert.equal(c.dyn.w, 364); assert.equal(c.dyn.pc, -8); assert.ok(c.g.h);
  assert.equal(entry(a).length, 1); const n = files; await a.ev("icuPull(true)"); assert.equal(files, n, "het bestand wordt niet opnieuw gehaald");
});

test("Strava: de streams worden grafieken; het tempo zonder helling telt voor je looptempo", async () => {
  const a = await loadApp({}), n = 1800, time = Array.from({ length: n }, (_, i) => i);
  const streams = { time, distance: time.map(t => t * 2.5), velocity_smooth: time.map(() => 2.5), heartrate: time.map(() => 150), cadence: time.map(() => 82), altitude: time.map(t => 10 + t * .1) };
  const c = J(a, `importActivity({ id: "s1", sport_type: "Run", start_date: new Date(${T0 * 1000}).toISOString(), start_date_local: isoAt(${T0 * 1000}), moving_time: 1800, elapsed_time: 1800, distance: 4500, average_cadence: 82, rec: stravaRec(${JSON.stringify(streams)}) }, "strava")`);
  assert.equal(c.cad, 164); assert.ok(c.g.p && c.g.h && c.g.c); assert.ok(c.dyn.gap < 400 * .9, "4% bergop: " + c.dyn.gap);
  const p = a.ev(`runFitness(null).p5`); a.ev(`Object.values(log)[0].cardio[0].dyn = {}`);
  assert.ok(p < a.ev(`runFitness(null).p5`));
});

test("ander sporten en handmatige loopjes krijgen geen loopgegevens", async () => {
  const a = await loadApp({});
  const c = J(a, `importActivity({ id: "r1", sport_type: "Ride", start_date: new Date().toISOString(), moving_time: 3600, elapsed_time: 3700, distance: 25000, average_watts: 180 }, "strava")`);
  assert.equal(c.dyn, undefined); assert.equal(a.ev(`runDetail({ type: "Lopen", t: "x", min: 30, km: 5 })`), "");
});
