// De Android-app heeft geen Kinetherapie (KINE_ON in core.js: Google Play vraagt er een organisatieaccount voor); de website wel.
const test = require("node:test"), assert = require("node:assert/strict");
const { loadApp } = require("./harness.js");
const bridge = os => ({ isNativePlatform: () => true, getPlatform: () => os, addListener: () => ({ remove(){} }), nativeCallback: () => "1", nativePromise: async () => ({}) });
const app = async (os, storage = {}) => { const a = await loadApp({ storage, ...(os ? { capacitor: bridge(os) } : {}) }); return c => JSON.parse(a.ev(`JSON.stringify(${c}) || "null"`)); };

test("Android: geen programma, categorie, dia of voorbeeld van Kinetherapie", async () => {
  const j = await app("android");
  assert.equal(j("SCHEMES.filter(s => s.kine).length"), 0);
  ["PICK_CATS", "CATS", "GOAL_CATS", "ADD_GROUPS"].forEach(l => assert.ok(!j(`${l}.map(c => c[0])`).includes("kine"), l));
  assert.ok(!j("[...exerciseCatalog().values()]").includes("kine"));
  const shown = j("[WL_BOOK, WL_MORE, WISH_EX, SUMMARY, Object.values(TRAIN_KINDS), Object.values(ADD_CATS)]");
  assert.doesNotMatch(JSON.stringify(shown), /kine(therapie|\b)|vbkine|rugpijn/i);
});
test("website en iPhone: alles staat er nog", async () => {
  for (const os of ["", "ios"]){
    const j = await app(os);
    assert.ok(j("SCHEMES.filter(s => s.kine).length") > 25);
    assert.ok(j("PICK_CATS.map(c => c[0])").includes("kine"));
    assert.ok(j("readWish('ik heb last van lage rugpijn').on").includes("kine-lowback"));
  }
});
test("Android: pijn geeft raad, geen programma en geen zware kracht", async () => {
  const j = await app("android");
  const back = j("readWish('Ik heb last van lage rugpijn')");
  assert.deepEqual(back.on, []); assert.equal(back.hurt, true);
  const knee = j("readWish('ik heb kniepijn en wil spieren opbouwen en een betere conditie')");
  assert.ok(!knee.on.some(k => /^kine-/.test(k))); assert.ok(knee.on.includes("str")); assert.ok(!knee.on.includes("run"));
  assert.equal(j(`wishStrength(["str"], readWish('ik heb kniepijn en wil spieren opbouwen'), 3)`), "home");
  for (const q of ["mijn rug doet pijn", "ik heb pijn", "ik ben geopereerd aan mijn knie"]){
    const a = j(`ASK.pain(askRead(${JSON.stringify(q)}))`);
    assert.match(a.say.join(" "), /kinesitherapeut/); assert.doesNotMatch(a.say.join(" "), /programma/); assert.equal(a.btns.length, 0);
  }
});
test("Android: een programma uit de sync telt als rust, en er gaat niets verloren", async () => {
  const s = { "0.0": "pp2:n", "0.1": "kine-lowback:n", "0.2": "kine-pfps:n", "0.2+": "core", "0.3": "pp2:n", "0.3+": "kine-neck" };
  const prefs = { weekMap: { n: 1, start: "2026-12-21", s }, planDays: [0, 1, 2, 3], daysPerWeek: 4, kine: { "kine-lowback": { start: "2026-12-01", phase: 1, at: "2026-12-10" } } };
  const j = await app("android", { "ppl.view": JSON.stringify({ scheme: "kine-lowback", day: 1 }) });
  j(`(Object.assign(prefs, ${JSON.stringify(prefs)}), 1)`);
  assert.ok(j("scheme().id"));   // the routine this phone was on is gone: another one, no crash
  assert.deepEqual(j("[0,1,2,3,4].map(i => [wmGet(0, i), wmGet(0, i + '+')])"), [["pp2:n", ""], ["", ""], ["core:n", ""], ["pp2:n", ""], ["", ""]]);
  const plan = j("plannedSessions(addDays(today(), 13)).map(p => [wdOf(p.date), p.scheme.id, p.addon ? p.addon.id : ''])");
  assert.ok(plan.length > 4); assert.ok(plan.every(p => p[0] !== 1 && !/kine/.test(p[1] + p[2])));
  j("(wmSync(), wmToggleDay(findScheme('mobility'), 1), 1)");
  assert.equal(j("wmGet(0, 1)"), "mobility:n");   // you put something on that day yourself: it shows
  assert.equal(j("prefs.weekMap.s['0.1']"), "kine-lowback:n");
  assert.deepEqual(j("prefs.planDays"), [0, 1, 2, 3]);
  assert.deepEqual(j("prefs.kine"), prefs.kine);
});
test("Android: je eigen kineroutine blijft, bij Schema", async () => {
  const own = { id: "own1", name: "Mijn knie", note: "", kine: true, days: [{ name: "Fase 1", focus: "", ex: [["Quad Set", "3", "10", "15 s", "kine", "bw"]] }] };
  const j = await app("android", { "ppl.prefs": JSON.stringify({ custom: [own] }), "ppl.view": JSON.stringify({ scheme: "own1", day: 0 }) });
  assert.equal(j("scheme().id"), "own1"); assert.equal(j("catOf(scheme())"), ""); assert.ok(j("catSchemes('').map(s => s.id)").includes("own1"));
  assert.equal(j("kindOf(scheme())"), "strength");
});
