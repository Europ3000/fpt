// Sets afvinken op het horloge (src/js/watch.js): welke sets komen er nog, en wat gebeurt er met een tik.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const { loadApp } = require("./harness");
const plain = x => JSON.parse(JSON.stringify(x));

// Een eigen schema met één dag; A en B vormen een superset.
const ex = (name, sets, ss) => [name, String(sets), "8–12", "90 sec", "", "", !!ss];
const storage = exs => ({ "ppl.view": JSON.stringify({ scheme: "own-t", day: 0 }), "ppl.restNote": "true", "ppl.restWatch": "true",
  "ppl.prefs": JSON.stringify({ custom: [{ id: "own-t", name: "Test", days: [{ name: "Dag", ex: exs }] }] }) });
// Een nagebootste Capacitor-brug; `drain` is wat de Android-melding klaar heeft staan.
function bridge(os, drain){
  const calls = [], on = {};
  return { calls, on, isNativePlatform: () => true, getPlatform: () => os, addListener: (p, e, f) => { on[p + "." + e] = f; },
    nativePromise: async (p, m, o) => { calls.push([p + "." + m, plain(o)]);
      if (m === "checkPermissions") return { display: "granted" };
      if (m === "checkExactNotificationSetting") return { exact_alarm: "granted" };
      if (p === "FptRest" && m === "drain") return (drain && drain.shift()) || { events: [], end: 0 };
      return {}; } };
}
const wait = ms => new Promise(r => setTimeout(r, ms));
const FLAT = [ex("Bench Press", 2), ex("Barbell Row", 2)];

test("volgorde: set na set, zonder rust naar de volgende oefening", async () => {
  const a = await loadApp({ storage: storage(FLAT) });
  const s = plain(a.ev("watchSteps()"));
  assert.deepEqual(s.map(x => [x.name, x.rest, x.total]), [["Bench Press", 90, 1], ["Bench Press", 0, 2], ["Barbell Row", 90, 1], ["Barbell Row", 0, 2]]);
  assert.match(s[0].line, /^Set 1 van 2 · 40 kg × 8$/);
  assert.equal(s[0].can, true);
});

test("superset: om de beurt, rust na de tweede", async () => {
  const a = await loadApp({ storage: storage([ex("Bench Press", 2, true), ex("Barbell Row", 2)]) });
  assert.deepEqual(plain(a.ev("watchSteps()")).map(x => [x.name, x.rest]), [["Bench Press", 0], ["Barbell Row", 90], ["Bench Press", 0], ["Barbell Row", 0]]);
});

test("afvinken bewaart de getoonde set op het moment van de tik; twee keer tikken telt één keer", async () => {
  const a = await loadApp({ storage: storage(FLAT) });
  a.ctx.__s = a.ev("watchSteps()"); const at = Date.now() - 1000; a.ctx.__at = at;
  assert.equal(a.ev("watchDone(__s[0], __at)"), true);
  assert.equal(a.ev("watchDone(__s[0], __at)"), false);
  assert.equal(a.ev("watchDone(__s[1], __at + 1, 11)"), true);
  const sets = plain(a.ev("log[dayOf(new Date(__at))].ex['bench-press'].sets"));
  assert.deepEqual(sets.map(x => [x.w, x.r]), [[40, 8], [40, 11]]);
  assert.equal(sets[0].t, new Date(at).toISOString());
  assert.equal(a.ev("watchSteps()[0].name"), "Barbell Row");
});

test("Android: tikken die wachtten komen bij het openen in het log, vóór de app iets nieuws doorgeeft", async () => {
  const a0 = await loadApp({ storage: storage(FLAT) }), steps = plain(a0.ev("watchSteps()"));
  const end = Date.now() + 60000;
  const cap = bridge("android", [{ events: [{ type: "done", at: Date.now() - 5000, step: steps[0] }, { type: "plus", at: Date.now() }], end, name: "Bench Press" }]);
  const a = await loadApp({ storage: storage(FLAT), capacitor: cap }); await wait(150);
  assert.equal(a.ev("todayAll('bench-press').length"), 1);
  assert.equal(a.ev("restEnd"), end);
  const names = cap.calls.map(c => c[0]).filter(n => n.startsWith("FptRest"));
  assert.equal(names[0], "FptRest.drain");
  const show = cap.calls.filter(c => c[0] === "FptRest.show").pop()[1];
  assert.equal(show.steps[0].total, 2);
  assert.equal(show.texts.until, "Rust tot {0}");
  // gewone meldingen van de plugin blijven weg: er is er maar één
  assert.ok(!cap.calls.some(c => c[0] === "LocalNotifications.schedule"));
});

test("Android: weigert de melding (er wachten tikken), dan haalt de app die eerst op", async () => {
  const cap = bridge("android", []), a = await loadApp({ storage: storage(FLAT), capacitor: cap }); await wait(100);
  const orig = cap.nativePromise; let once = true;
  a.ctx.__s = a.ev("watchSteps()"); const step = plain(a.ctx.__s[0]);
  cap.nativePromise = async (p, m, o) => { if (m === "show" && once){ once = false; return { pending: true }; }
    if (m === "drain" && step.used !== 1 && !once){ step.used = 1; return { events: [{ type: "done", at: Date.now(), step }], end: 0 }; } return orig(p, m, o); };
  a.ev("sessionOn = true; watchQueue()"); await wait(250);
  assert.equal(a.ev("todayAll('bench-press').length"), 1);
});

test("iPhone: melding met knoppen op het einde van de rust, en een tik start de volgende rust", async () => {
  const cap = bridge("ios"), a = await loadApp({ storage: storage(FLAT), capacitor: cap }); await wait(100);
  a.ev("saveWeight('Bench Press', '40', '8', ''); startRest(90, 'Bench Press')"); await wait(120);
  const n = cap.calls.filter(c => c[0] === "LocalNotifications.schedule").pop()[1].notifications[0];
  assert.equal(n.actionTypeId, "fpt-set"); assert.equal(n.extra.step.total, 2);
  a.ev("stopRest()");
  cap.on["LocalNotifications.localNotificationActionPerformed"]({ actionId: "reps", inputValue: "10", notification: { extra: n.extra } }); await wait(120);
  assert.deepEqual(plain(a.ev("todayAll('bench-press').map(x => x.r)")), [8, 10]);
});

test("zonder horloge blijft de gewone melding na je rust", async () => {
  const cap = bridge("android"), a = await loadApp({ storage: { ...storage(FLAT), "ppl.restWatch": "false" }, capacitor: cap }); await wait(100);
  a.ev("startRest(90, 'Bench Press')"); await wait(100);
  assert.ok(cap.calls.some(c => c[0] === "LocalNotifications.schedule"));
  assert.ok(!cap.calls.some(c => c[0] === "FptRest.show"));
});
