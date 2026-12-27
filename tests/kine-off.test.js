// Kinetherapie wordt nergens meer aangeboden (KINE_ON in core.js). Op de website en de iPhone houdt wie al bezig is zijn programma;
// de Android-app laadt de programma's niet.
const test = require("node:test"), assert = require("node:assert/strict");
const { loadApp } = require("./harness.js");
const bridge = os => ({ isNativePlatform: () => true, getPlatform: () => os, addListener: () => ({ remove(){} }), nativeCallback: () => "1", nativePromise: async () => ({}) });
const app = async (os, storage = {}) => { const a = await loadApp({ storage, ...(os ? { capacitor: bridge(os) } : {}) }); return c => JSON.parse(a.ev(`JSON.stringify(${c}) || "null"`)); };

for (const os of ["android", "ios", ""]){
  const at = os || "website";
  test(at + ": geen programma, categorie, dia of voorbeeld van Kinetherapie", async () => {
    const j = await app(os);
    assert.equal(j("orderedSchemes().filter(s => s.kine).length"), 0);
    if (os === "android") assert.equal(j("SCHEMES.filter(s => s.kine).length"), 0);
    ["PICK_CATS", "CATS", "GOAL_CATS", "ADD_GROUPS"].forEach(l => assert.ok(!j(`${l}.map(c => c[0])`).includes("kine"), l));
    assert.ok(!j("[...exerciseCatalog().values()]").includes("kine"));
    assert.ok(!j("goalChoices().map(o => o.n)").includes("Quad Set")); assert.ok(!j("allExerciseNames()").includes("Quad Set"));
    const shown = j("[WL_BOOK, WL_MORE, WISH_EX, SUMMARY, Object.values(ADD_CATS)]");
    assert.doesNotMatch(JSON.stringify(shown), /kine(therapie|\b)|vbkine|rugpijn/i);
  });
  test(at + ": pijn geeft raad, geen programma en geen zware kracht", async () => {
    const j = await app(os);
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
}
test("website en iPhone: wie al bezig is, houdt zijn programma, zichtbaar bij Schema", async () => {
  const mine = "orderedSchemes().filter(s => s.kine).map(s => s.id)";
  for (const os of ["", "ios"]) for (const [what, set] of [
    ["gestart", `prefs.kine = { "kine-acl": { start: "2026-10-01", phase: 1, at: "2026-11-20", g: {}, pain: {} } }`],
    ["actief", `view.scheme = "kine-acl"`],
    ["in de weekplanning", `prefs.weekMap = { n: 1, start: "2026-12-21", s: { "0.1": "kine-acl:n" } }`],
    ["in het logboek", `log["2026-12-01"] = { days: [findScheme("kine-acl").name + " · Fase 1"], ex: {} }`],
    ["in het logboek, oude naam", `log["2026-12-01"] = { days: ["Kruisband · Fase 2 (kracht en balans)"], ex: {} }`]
  ]){
    const j = await app(os);
    j(`(${set}, 1)`);
    assert.deepEqual(j(mine), ["kine-acl"], what);
    assert.ok(j("catSchemes('').map(s => s.id)").includes("kine-acl")); assert.ok(!j("schemeMore()").includes("kine-acl"));
    assert.equal(j("kindOf(findScheme('kine-acl'))"), "kine");   // same colour in the calendar
  }
  const j = await app("");
  j(`(prefs.schemeMore = ["kine-acl", "kine-pfps", "yoga"], prefs.weekMap = { n: 1, start: "2026-12-21", s: { "0.1": "kine-acl:n" } }, prefs.kine = { "kine-acl": { start: "2026-10-01", phase: 1, at: "2026-11-20", g: {}, pain: {} } }, 1)`);
  assert.ok(!j("schemeMore()").includes("kine-acl")); assert.equal(j("wmGet(0, 1)"), "kine-acl:n"); assert.equal(j("nextDayIndex(findScheme('kine-acl')).idx"), 1);
});
test("weer aanzetten: KINE_ON brengt alles terug", async () => {
  const a = await loadApp({ kine: true }), j = c => JSON.parse(a.ev(`JSON.stringify(${c})`));
  assert.ok(j("catSchemes('kine').length") > 25); assert.ok(j("PICK_CATS.map(c => c[0])").includes("kine"));
  assert.ok(j("readWish('ik heb last van lage rugpijn').on").includes("kine-lowback"));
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
