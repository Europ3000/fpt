"use strict";
// Evenementen (Delen): de lijst, aftellen, "Ik doe mee" met een loopschema en de link naar een vriend.
const test = require("node:test"), assert = require("node:assert/strict");
const { loadApp } = require("./harness");
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`) ?? "null");
const wait = () => new Promise(r => setTimeout(r, 60));

test("lijst: geldige datums, https-links, unieke sleutels en gekende landen en sporten", async () => {
  const a = await loadApp({}), list = J(a, "EVENTS"), real = d => new Date(d + "T12:00Z").toISOString().slice(0, 10) === d;
  assert.equal(new Set(list.map(e => e.id)).size, list.length);
  for (const e of list){
    assert.ok(real(e.d) && real(e.to) && e.d <= e.to, e.id);
    assert.ok(/^https:\/\/[^\s"<>]+$/.test(e.url), e.id);
    assert.ok(["BE", "NL"].includes(e.land) && ["run", "hyrox", "bike"].includes(e.sp), e.id);
    assert.ok(e.sp === "hyrox" || e.kms.length, e.id);
    e.kms.forEach(k => assert.ok(k.km > 0 && k.d >= e.d && k.d <= e.to, e.id));
  }
  const a10 = list.find(e => e.id === "antwerp10-27");
  assert.deepEqual([a10.d, a10.to], ["2027-04-17", "2027-04-18"]);
});

test("voorbije evenementen verdwijnen, een evenement van meerdere dagen pas na de laatste dag", async () => {
  const a = await loadApp({}), has = d => J(a, `evUpcoming("${d}").map(e => e.id)`).includes("antwerp10-27");
  assert.equal(has("2027-04-17"), true); assert.equal(has("2027-04-18"), true); assert.equal(has("2027-04-19"), false);
  assert.equal(J(a, `evUpcoming("2030-01-01")`).length, 0);
});

test("aftellen in dagen", async () => {
  const a = await loadApp({});
  assert.equal(a.ev("evCount(today())"), "Vandaag");
  assert.equal(a.ev("evCount(addDays(today(), 1))"), "Morgen");
  assert.equal(a.ev("evCount(addDays(today(), 200))"), "Nog 200 dagen");   // over de zomertijd heen
  a.ev(`prefs.events = { oud: { n: "Oud", d: addDays(today(), -1) }, nu: { n: "Nu", d: today() } }`);
  assert.deepEqual(J(a, "evMine().map(x => x[0])"), ["nu"]);
});

test("afstand kiest het passende loopschema", async () => {
  const a = await loadApp({}), r = km => a.ev(`evRace(${km})`);
  assert.deepEqual([5, 10, 10.55, 16.1, 20, 21.1, 42.2].map(r), ["__race5", "__race10", "__race10", "__race16", "__race21", "__race21", "__race42"]);
  assert.deepEqual([0, 1.6, 6.4, 12, 30].map(r), ["", "", "", "", ""]);
});

test("Ik doe mee maakt een wedstrijddoel, Toch niet haalt het weer weg", async () => {
  const a = await loadApp({});
  a.ev(`evAddOwn("Dorpsloop", addDays(today(), 90), "Mol", "run", "10")`);
  const [[key, j]] = J(a, "evMine()"), g = J(a, "prefs.goals");
  assert.equal(j.goal, "__race10"); assert.equal(g.length, 1); assert.equal(g[0].date, j.d);
  assert.ok(J(a, "racePlan(prefs.goals[0])").list.length > 10);
  a.ev(`evLeave("${key}")`);
  assert.equal(J(a, "prefs.goals").length, 0); assert.equal(J(a, "evMine()").length, 0);
});

test("een bestaand doel op dezelfde afstand blijft staan als je niet akkoord gaat", async () => {
  for (const yes of [false, true]){
    const a = await loadApp({ confirm: () => yes });
    a.ev(`prefs.goals = [{ name: "__race10", type: "race", v: 10, date: addDays(today(), 60), from: today() }]; evAddOwn("Dorpsloop", addDays(today(), 90), "", "run", "10")`);
    assert.equal(J(a, "prefs.goals").length, 1);
    assert.equal(a.ev("prefs.goals[0].date === addDays(today(), 90)"), yes);
    assert.equal(J(a, "evMine()").length, 1);
    if (!yes){ a.ev("evLeave(evMine()[0][0])"); assert.equal(J(a, "prefs.goals").length, 1); }
  }
});

test("Hyrox: geen loopdoel, wel het bestaande schema", async () => {
  const a = await loadApp({});
  a.ev(`evAddOwn("Hyrox ergens", addDays(today(), 90), "", "hyrox", "")`);
  assert.equal(J(a, "prefs.goals || []").length, 0);
  assert.equal(a.ev(`findScheme("hyrox").id`), "hyrox");
});

test("link: heen en terug, met dezelfde sleutel bij de ontvanger", async () => {
  const a = await loadApp({});
  a.ev(`prefs.myName = "An"; evAddOwn("Dorpsloop", addDays(today(), 90), "Mol", "run", "10"); evLink(evMine()[0][1]).then(l => { globalThis.__l = l; })`);
  await wait();
  const b = await loadApp({ hash: "#" + a.ev("__l").split("#")[1] }); await wait();
  const x = J(b, "evWaiting()");
  assert.equal(x.from, "An"); assert.equal(x.n, "Dorpsloop"); assert.equal(x.km, 10);
  assert.equal(x.key, J(a, "evMine()")[0][0]);
  assert.equal(J(b, "evMine()").length, 0);   // openen is nog niet meedoen
  b.ev("evJoin(evWaiting().key, evAsEvent(evWaiting()), evChoices(evAsEvent(evWaiting()))[0])");
  assert.equal(J(b, "evMine()").length, 1); assert.equal(J(b, "evWaiting()"), null);
});

test("link van een evenement uit de lijst: alleen de id telt", async () => {
  const a = await loadApp({}), x = J(a, `cleanEvent({ v: 1, id: "antwerp10-27", from: "An", n: "Nep", d: "2099-01-01", url: "https://nep.example" })`);
  assert.deepEqual(x, { key: "antwerp10-27", id: "antwerp10-27", from: "An", d: "2027-04-18" });
  assert.equal(a.ev(`evAsEvent(cleanEvent({ v: 1, id: "antwerp10-27" })).n`), "Antwerp 10 Miles");
});

test("link is onbetrouwbare invoer", async () => {
  const a = await loadApp({}), c = o => J(a, `cleanEvent(${o})`);
  for (const bad of ["null", "5", "[]", "{}", `{ v: 2, n: "x", d: today() }`, `{ v: 1, d: today() }`, `{ v: 1, n: "x" }`, `{ v: 1, n: "x", d: "2027-02-30" }`,
    `{ v: 1, n: "x", d: "2027-99-99" }`, `{ v: 1, n: "x", d: "9999-01-01" }`, `{ v: 1, n: { a: 1 }, d: today() }`, `{ v: 1, n: "  \\u202e ", d: today() }`, `{ v: 1, n: "x", d: [today()] }`]) assert.equal(c(bad), null, bad);
  const x = c(`{ v: 1, from: "a".repeat(99), n: "<img src=x onerror=alert(1)>" + "y".repeat(500), p: 7, sp: "constructor", d: today(), km: "10", url: "javascript:alert(1)", goal: "x" }`);
  assert.equal(x.from.length, 40); assert.equal(x.n.length, 60); assert.equal(x.p, ""); assert.equal(x.sp, "other"); assert.equal(x.km, 0);
  assert.ok(!("url" in x) && !("goal" in x)); assert.match(x.key, /^own-[a-z0-9-]+$/);
  assert.equal(c(`{ v: 1, n: "x", d: today(), km: 1e9 }`).km, 0);
  const html = a.ev(`evRow("in:", "k", evAsEvent(cleanEvent({ v: 1, n: "<img src=x onerror=alert(1)>", p: "<b>", d: today() })))`);
  assert.ok(!html.includes("<img") && !html.includes("<b>&") && html.includes("&lt;img"));
});

test("kapotte en voorbije links bewaren niets", async () => {
  const src = await loadApp({});
  src.ev(`packShare({ v: 1, n: "Oud", d: addDays(today(), -2) }).then(l => { globalThis.__l = l; })`); await wait();
  for (const h of ["#event=zAAAA", "#event=jbm9wZQ", "#event=" + src.ev("__l")]){
    const a = await loadApp({ hash: h }); await wait();
    assert.equal(J(a, "evWaiting()"), null, h);
  }
});

test("ongedaan maken zet doel, evenement en uitnodiging terug", async () => {
  const a = await loadApp({});
  a.ev(`toast = (m, fn) => { if (fn) globalThis.__undo = fn; };
    lsSet(EV_IN, { key: "antwerp10-27", id: "antwerp10-27", from: "An", d: addDays(today(), 50) });
    evJoin("antwerp10-27", { id: "antwerp10-27", n: "Antwerp 10 Miles", p: "Antwerpen", sp: "run" }, { km: 16.1, d: addDays(today(), 50) })`);
  assert.equal(J(a, "prefs.goals").length, 1); assert.equal(J(a, "evWaiting()"), null);
  a.ev("__undo()");
  assert.equal(J(a, "evMine()").length, 0); assert.equal(J(a, "prefs.goals || []").length, 0); assert.equal(J(a, "evWaiting()").key, "antwerp10-27");
});
