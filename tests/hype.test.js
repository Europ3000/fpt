"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("fs"), path = require("path");
const { loadApp } = require("./harness");
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));
const day = (d, w, name = "Bench Press") => ({ [d]: { days: ["ppl:0"], cardio: [], ex: { [name.toLowerCase()]: { name, order: 0, sets: [0, 1, 2].map(i => ({ w, r: 10, t: `${d}T10:0${i * 3}:00.000Z` })) } } } });
// the app's own clock stands still at noon of that day
const clock = (a, d) => a.ev(`(() => { const R = globalThis.RealDate || (globalThis.RealDate = Date); globalThis.Date = class extends R { constructor(...x){ x.length ? super(...x) : super("${d}T12:00:00"); } static now(){ return new R("${d}T12:00:00").getTime(); } }; })()`);
const at = async (now, log = {}, prefs = {}) => {
  const a = await loadApp({ storage: { "ppl.prefs": JSON.stringify(prefs) } });
  clock(a, now);
  a.ev(`log = ${JSON.stringify(log)}; Object.values(log).forEach(s => { const o = {}; Object.values(s.ex).forEach(e => o[keyOf(e.name)] = e); s.ex = o; })`);
  return a;
};

test("jaaroverzicht: telt het jaar, reeks, records en laat revalidatie weg", async () => {
  const kine = (await loadApp()).ev("KINE_EX[0][0]");
  const log = Object.assign({}, day("2025-12-30", 60), day("2026-01-05", 60), day("2026-01-12", 70), day("2026-01-19", 80), day("2026-03-02", 75),
    day("2026-04-01", 5, kine), day("2026-04-02", 5, kine), day("2026-04-03", 5, kine), day("2026-04-04", 5, kine), day("2026-04-05", 5, kine));
  log["2026-05-01"] = { days: [], ex: {}, cardio: [{ type: "Lopen", min: 30, km: 5, t: "2026-05-01T10:00:00.000Z" }] };
  const a = await at("2026-12-25", log), o = J(a, `yearData("2026")`);
  assert.equal(o.days, 10); assert.equal(o.streak, 3); assert.equal(o.km, 5); assert.equal(o.cardio, 30);
  assert.equal(o.prs, 2); assert.equal(o.volume, (60 + 70 + 80 + 75) * 30 + 5 * 5 * 30);
  assert.equal(o.top.name, "Bench Press"); assert.ok(o.riser.gain > 0);
  assert.equal(a.ev("yearReady()"), "2026");
  assert.ok(a.ev(`["retro","plain","future"].every(f => yearFilm(yearData("2026"), f).n >= 6)`));
  assert.equal(J(a, `yearStory(yearData("2026"))`).tiles.length, 3);
});

test("jaaroverzicht: alleen eind december en januari", async () => {
  const a = await at("2026-12-25");
  assert.deepEqual(J(a, `["2026-12-14","2026-12-15","2027-01-31","2027-02-01"].map(d => yearNow(d))`), ["", "2026", "2026", ""]);
  assert.equal(a.ev("yearReady()"), "");
});

test("terugblik op Vandaag: alleen de laatste tien dagen van het jaar", async () => {
  const log = {}; for (let i = 1; i <= 9; i++) Object.assign(log, day(`2026-05-0${i}`, 50));
  const a = await at("2026-12-21", log), shown = d => { clock(a, d); return a.ev(`!!yearToday()`); };
  assert.deepEqual(["2026-12-15", "2026-12-21", "2026-12-22", "2026-12-31", "2027-01-01", "2027-01-31"].map(shown), [false, false, true, true, false, false]);
  clock(a, "2027-01-10"); assert.equal(a.ev("yearReady()"), "2026");   // in Delen blijft hij staan
});

test("challenge: meedoen, tellen, badge en opnieuw stoppen", async () => {
  const a = await at("2026-12-25");
  assert.deepEqual(J(a, "chalShown()"), ["2027-01"]);
  a.ev(`joinChal("2027-01", 8)`);
  assert.equal(J(a, `chalState("2027-01")`).wait, 7);
  const log = {}; for (let i = 1; i <= 8; i++) Object.assign(log, day(`2027-01-0${i}`, 50));
  const b = await at("2027-01-08", log, { chal: { "2027-01": { n: 8, at: "2026-12-25" } } });
  assert.ok(J(b, `chalState("2027-01")`).ok);
  assert.deepEqual(J(b, "chalBadges()"), []);
  clock(b, "2027-02-03");
  assert.deepEqual(J(b, "chalBadges()"), ["2027-01"]);
  assert.ok(b.ev(`chalInvite("2027-01")`).endsWith("#chal=2027-01.8"));
});

test("challenge-link: alleen geldige maanden en aantallen, nooit vanzelf meedoen", async () => {
  const a = await at("2026-12-25");
  assert.equal(a.ev(`readChalLink("#chal=2027-01.16")`), "2027-01");
  assert.equal(a.ev(`chalPick["2027-01"]`), 16);
  assert.equal(a.ev(`!!(prefs.chal || {})["2027-01"]`), false);
  assert.equal(a.ev(`readChalLink("#chal=2026-03.12")`), "old");
  for (const h of ["#chal=2027-01.99", "#chal=2027-13.12", "#chal=2027-01.12<b>"]) assert.equal(a.ev(`readChalLink(${JSON.stringify(h)})`), "");
});

test("challenge-link: wordt bij het starten gelezen en kiest het aantal van je vriend", async () => {
  const month = (await loadApp()).ev("monthOf(today())"), a = await loadApp({ hash: `#chal=${month}.16` });
  assert.equal(a.ev("chalLinked"), month);
  assert.ok(a.ev("chalShown()").includes(month));
  assert.match(a.ev(`chalCard("${month}")`), /data-chn="16" aria-pressed="true"/);
});

test("hypes: elke tekst uit 132-hype.tsv en 139-challenges.tsv is volledig", () => {
  const rows = fs.readFileSync(path.join(__dirname, "../src/i18n/132-hype.tsv"), "utf8").concat(fs.readFileSync(path.join(__dirname, "../src/i18n/139-challenges.tsv"), "utf8")).trim().split(/\r?\n/).map(l => l.split("\t"));
  assert.deepEqual(rows.filter(r => r.length !== 14 || r.some(c => !c)).map(r => r[0]), []);
});

test("challenge op Vandaag: Niet nu verbergt, aantikken in Delen zet terug", async () => {
  const a = await at("2027-01-20", {}, {});
  assert.equal(a.ev(`chalToday()`), "");
  a.ev(`setChalToday("2027-01", true)`);
  assert.match(a.ev(`chalToday()`), /data-mod="chal"[\s\S]*data-chno="2027-01"/);
  a.ev(`setChalToday("2027-01", false)`);
  assert.equal(a.ev(`chalToday()`), "");
});

test("eigen challenge: tellen, link van een vriend en onzin weigeren", async () => {
  const log = { "2027-01-02": { ex: {}, cardio: [{ km: 5.2 }] }, "2027-01-03": { ex: {}, cardio: [{ km: 3 }] } };
  const a = await at("2027-01-05", log, {});
  a.ev(`addOwn(cleanOwn({ v: 1, n: "Loop 10 km", t: "km", g: 10, a: "2027-01-01", b: "2027-01-30" }))`);
  assert.equal(a.ev(`ownGot(ownList()[0][1])`), 8.2);
  assert.match(a.ev(`chalToday()`), /data-own="o/);
  assert.equal(a.ev(`cleanOwn(ownPayload(ownList()[0][1])).v`), 10);
  for (const bad of [`t: "x"`, `g: 0`, `b: "2026-13-01"`, `t: "days", g: 99`, `n: ""`])
    assert.equal(a.ev(`cleanOwn({ v: 1, n: "x", t: "km", g: 5, a: "2027-01-01", b: "2027-01-30", ${bad} })`), null, bad);
});

test("evenementen: elke plaats heeft coordinaten en dichtbij komt eerst", async () => {
  const a = await at("2027-01-05", {}, {});
  assert.deepEqual(J(a, `EVENTS.filter(e => !EV_AT[e.p]).map(e => e.p)`), []);
  assert.equal(a.ev(`evByDist(evUpcoming(), { lat: 51, lon: 4.5 })[0].p`), "Mechelen");
});

test("negen challenges: elk telt iets anders", async () => {
  const set = (d, h, w, r = 10) => ({ w, r, t: new Date(`${d}T${h}:00`).toISOString() });
  const ex = (name, sets) => ({ [name]: { name, order: 0, sets } });
  const log = {
    "2026-12-20": { days: [], cardio: [], ex: ex("Bench Press", [set("2026-12-20", "18:00", 60)]) },
    "2027-01-02": { days: [], cardio: [{ type: "Lopen", km: 5.2, min: 30, t: new Date("2027-01-02T09:15:00").toISOString() }], ex: {} },   // Saturday, began at 8:45
    "2027-01-04": { days: [], cardio: [], ex: ex("Bench Press", [set("2027-01-04", "18:00", 70), set("2027-01-04", "18:05", 70)]) },
    "2027-01-05": { days: [], cardio: [], ex: ex("Back Squat", [0, 1, 2].map(i => set("2027-01-05", `07:0${i}`, 100))) }
  };
  const chal = { "2027-01:tick": { n: 10, at: "2027-01-01", ticks: { "2027-01-02": true, "2027-01-03": false } }, "2027-01:later": { n: 3 } };
  const a = await at("2027-01-05", log, { chal });
  assert.equal(a.ev("Object.keys(CHAL_K).length"), 9);
  const got = J(a, `Object.fromEntries(Object.keys(CHAL_K).map(k => [k, chalCount(chalId("2027-01", k)).got]))`);
  assert.deepEqual(got, { days: 3, km: 5.2, vol: 4400, prs: 1, vari: 3, wknd: 1, early: 2, legs: 1, tick: 1 });
  assert.deepEqual(J(a, "chalMine()"), ["2027-01:tick"]);
  a.ev(`tickChal("2027-01:tick")`);
  assert.equal(a.ev(`chalState("2027-01:tick").got`), 2);
});

test("vrienden uitdagen kan pas als je zelf meedoet", async () => {
  const a = await at("2026-12-25");
  for (const id of J(a, `Object.keys(CHAL_K).map(k => chalId("2027-01", k))`)){
    assert.doesNotMatch(a.ev(`chalCard("${id}")`), /share-icons/);
    a.ev(`joinChal("${id}", CHAL_K[chalKind("${id}")].n[0])`);
    assert.match(a.ev(`chalCard("${id}")`), /share-icons/);
    const link = a.ev(`chalLink("${id}", chalState("${id}").n)`);
    assert.equal(a.ev(`readChalLink(${JSON.stringify(link.slice(link.indexOf("#")))})`), id);
  }
  assert.equal(a.ev(`chalOffer("2027-01")`), "");
  for (const h of ["#chal=2027-01.km.51", "#chal=2027-01.constructor.8", "#chal=2027-01.days.99"]) assert.equal(a.ev(`readChalLink("${h}")`), "");
});

test("onder 18: geen challenge voor kilo's of records", async () => {
  const a = await at("2026-12-25", {}, { profile: { birth: "2012-01-01", age: 14 } });
  if (a.ev("profileAge(prefs.profile)") < 18) assert.deepEqual(J(a, `chalFree("2027-01").filter(k => k === "vol" || k === "prs")`), []);
  else assert.fail("leeftijd niet gelezen");
});
