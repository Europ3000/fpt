// Mobiliteit en stabiliteit (src/js/levels.js): fitnessroutines in niveaus, overal, zonder medische tekst.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const { loadApp } = require("./harness.js");
const bridge = os => ({ isNativePlatform: () => true, getPlatform: () => os, addListener: () => ({ remove(){} }), nativeCallback: () => "1", nativePromise: async () => ({}) });
const app = async (os, storage = {}) => { const a = await loadApp({ storage, ...(os ? { capacitor: bridge(os) } : {}) }); return c => JSON.parse(a.ev(`JSON.stringify(${c}) || "null"`)); };
const MEDICAL = /pijn|blessure|letsel|klacht|kine|fysio|revalid|herstel|genees|genez|behandel|operatie|chirurg|zwelling|ontsteking|verstuik|scheur|breuk|hernia|artrose|instabiel|voorkom|preventie|elleboog\b.*(tennis|golf)|(tennis|golfers)elleboog|jumpersknie|na een (knie|val)|goede (arm|zij)|stijfheid|therap|medisch|\barts\b/i;

test("elke oefening, test en animatie bestaat", async () => {
  const j = await app("android");
  assert.deepEqual(j(`SCHEMES.filter(s => s.lv).flatMap(s => s.days.flatMap(d => [
    ...d.ex.filter(e => !NL[e[0]] || !MUSCLES[e[0]] || !DEMOS[demoKey(e[0], e[4])] || !["push", "pull", "legs", "core", "mobility"].includes(e[4])).map(e => s.id + ": " + e[0]),
    ...d.tests.filter(k => !LV_TESTS[k]).map(k => s.id + ": test " + k), ...(d.focus && d.freq && d.tests.length ? [] : [s.id + ": " + d.name])
  ]))`), []);
  assert.deepEqual(j("Object.keys(LV_TESTS).filter(k => !SCHEMES.some(s => s.lv && s.days.some(d => d.tests.includes(k))))"), []);
  assert.ok(j("SCHEMES.filter(s => s.lv).every(s => s.days.length > 1 && !kineHid(s.id))"));
  assert.deepEqual(j("[...new Set(SCHEMES.filter(s => s.lv).map(s => s.reg))]"), j("LV_REGIONS.map(r => r[0])"));   // a heading for each, none empty
});
for (const os of ["android", ""]) test((os || "website") + ": nergens een medisch woord, ook niet bij de oefeningen", async () => {
  const j = await app(os, { "ppl.view": JSON.stringify({ scheme: "stab-ankle", day: 0 }) });
  const texts = j(`SCHEMES.filter(s => s.lv).flatMap(s => [s.name, s.note].concat(s.days.flatMap(d => [d.name, d.focus, ...d.tests.map(k => LV_TESTS[k]), ...d.ex.flatMap(e => [NL[e[0]][0], exDesc(e[0]), ...(TIPS[e[0]] || [])])])))`);
  assert.ok(texts.length > 200);
  assert.deepEqual([...new Set(texts)].filter(t => MEDICAL.test(t)), []);
  assert.match(j("LV_NOTE"), /geen medisch hulpmiddel/);
});
test("elk platform biedt ze aan, in een eigen categorie los van Kinetherapie", async () => {
  for (const os of ["android", "ios", ""]){
    const j = await app(os);
    assert.equal(j("catSchemes('lv').length"), 9);
    assert.deepEqual(j("PICK_CATS.concat(CATS).map(c => c[0]).filter(k => k === 'lv' || k === 'kine')"), ["lv", "lv"]);
    assert.equal(j("catSchemes('').concat(PICK_CATS.some(c => c[0] === 'kine') ? catSchemes('kine') : []).filter(s => s.lv).length"), 0);
    assert.equal(j("kindOf(findScheme('stab-ankle'))"), "flex");
    if (os !== "android") assert.match(j("(view.scheme = 'kine-ankle', exDesc('Lateral Hop'))"), /pijnvrij/);   // the rehab programs keep their own text
  }
});
for (const os of ["android", ""]) test((os || "website") + ": pijn leidt nooit naar deze routines", async () => {
  const j = await app(os);
  for (const q of ["ik heb last van lage rugpijn", "mijn enkel is verstuikt", "kniepijn", "ik ben geopereerd aan mijn schouder", "tenniselleboog"]){
    assert.ok(!j(`readWish(${JSON.stringify(q)}).on`).some(k => /^stab-/.test(k)), q);
    assert.ok(!JSON.stringify(j(`ASK.pain(askRead(${JSON.stringify(q)}))`)).includes("stab-"), q);
  }
});
test("niveau: tests en gevoel bepalen de volgende stap", async () => {
  const j = await app("android");
  const st = x => j(`(prefs.lvl = { "stab-ankle": ${JSON.stringify(x)} }, lvStatus(findScheme("stab-ankle")))`).state;
  j("(delete prefs.lvl, 1)");
  assert.deepEqual(j("lvStatus(findScheme('stab-ankle'))"), { i: 0, open: 2, state: "busy" });
  const at = "2026-12-01", both = { "0.calf20": at, "0.bal30": at };
  assert.equal(st({ level: 0, at, g: { "0.calf20": at }, feel: {} }), "busy");
  assert.equal(st({ level: 0, at, g: both, feel: {} }), "go");
  assert.equal(st({ level: 0, at, g: {}, feel: { "2026-12-03": -1 } }), "busy");
  assert.equal(st({ level: 0, at, g: {}, feel: { "2026-12-03": -1, "2026-12-05": -1 } }), "light");
  assert.equal(st({ level: 0, at, g: both, feel: { "2026-12-03": 1, "2026-12-05": 1 } }), "heavy");
  assert.equal(st({ level: 1, at: "2026-12-10", g: {}, feel: { "2026-12-03": 1, "2026-12-05": 1 } }), "busy");   // from the level before
  assert.equal(st({ level: 3, at, g: { "3.pogo30": at, "3.hop10": at }, feel: {} }), "top");
  assert.equal(st({ level: 3, at, g: {}, feel: { "2026-12-03": -1, "2026-12-05": -1 } }), "busy");
});
test("de volgende training is je niveau, ook in de weekplanning; ongedaan maken zet het terug", async () => {
  const j = await app("android", { "ppl.view": JSON.stringify({ scheme: "stab-knee", day: 0 }) });
  assert.equal(j("nextDayIndex(scheme()).idx"), 0);
  j("(lvGo(scheme(), 2), 1)");
  assert.deepEqual(j("[view.day, lvLevel(scheme()), nextDayIndex(scheme()).idx]"), [2, 2, 2]);
  j(`(log["2026-12-01"] = { days: ["Sterke benen en stabiele knieën · Niveau 1: Basis"], ex: {} }, prefs.weekMap = { n: 1, start: "2026-12-21", s: { "0.0": "stab-knee:n", "0.3": "stab-knee:n" } }, 1)`);
  assert.deepEqual(j("nextDayIndex(scheme())").idx, 2);
  const plan = j("plannedSessions(addDays(today(), 13)).map(p => p.day)");
  assert.ok(plan.length >= 3); assert.ok(plan.every(d => d === 2));
  // the week editor names your level, never "om de beurt"; a narrow day of the week shows the level alone
  assert.equal(j("wmTurnName(scheme(), null)"), j("scheme().days[2].name"));
  assert.equal(j("wpLabel('Niveau 2: Kracht + Core')"), "Niv. 2 + Core");
});
test("een eigen routine vanuit Stabiliteit komt bij Schema", async () => {
  const j = await app("android");
  assert.equal(j("(openNewScheme('lv'), newKind)"), "");
});
for (const os of ["android", ""]) test((os || "website") + ": alles is vertaald", async () => {
  const j = await app(os), src = fs.readFileSync(path.join(__dirname, "../src/js/levels.js"), "utf8");
  const have = new Set(JSON.parse(fs.readFileSync(path.join(__dirname, "../src/i18n/i18n-data.js"), "utf8").replace(/^window\.FPT_I18N = |;\s*$/g, "")).src);
  const texts = j(`SCHEMES.filter(s => s.lv).flatMap(s => [s.name, s.note].concat(s.days.flatMap(d => [d.name, d.focus, d.freq, ...d.ex.map(e => NL[e[0]][1])]))).concat(Object.values(LV_TESTS), Object.values(LF), Object.values(LV_TEXT), LV_FEEL.map(f => f[1]), [LV_NOTE], LV_REGIONS.map(r => r[1]), PICK_CATS.concat(CATS).map(c => c[1]), WL_MORE.meer.rows.flat(), SUMMARY.map(s => s[2]))`);
  const card = src.slice(src.indexOf("function lvGo")), fixed = [...card.matchAll(/"([A-Z][^"]{5,})"/g)].map(m => m[1]), tpl = [...card.matchAll(/(?:esc|btn\("\w+", |toast)\(?`((?:Niveau|Je zit|Naar|Terug|Nog)[^`]*)`/g)].map(m => { let n = 0; return m[1].replace(/\$\{[^}]*\}/g, () => `{${n++}}`); });
  assert.ok(fixed.length > 6 && tpl.length > 3);
  assert.deepEqual([...new Set(texts.concat(fixed, tpl))].filter(t => !have.has(t)), []);
});
