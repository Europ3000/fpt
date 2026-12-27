"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const { loadApp } = require("./harness");

// Eigen schema maken: the templates only name exercises the app knows, and the wizard makes the scheme.
test("schema-sjablonen: elke oefening bestaat in een schema of de bibliotheek", async () => {
  const a = await loadApp({});
  const missing = a.ev(`NS_TEMPLATES.filter(t => typeof t[2] !== "string").flatMap(t => t[2].flatMap(([, l]) => l)).filter(n => !libItem(n))`);
  assert.deepEqual(JSON.parse(JSON.stringify(missing)), []);
});

test("wizard: sjabloon kiezen, dag hernoemen en toevoegen, oefening aantikken, schema maken", async () => {
  const a = await loadApp({});
  const out = JSON.parse(JSON.stringify(a.ev(`(() => {
    const ev = { preventDefault(){} };
    openNewScheme("");
    nsStart("bro3");
    const named = ns.name;
    createScheme(ev);                       // step 1 -> 2
    ns.days[2].name = "Benen + kuiten";
    ns.days.push({ name: "Armen", focus: "", ex: [] });
    createScheme(ev);                       // step 2 -> 3
    ns.days[3].ex.push(libItem("Barbell Curl") || defaultItem("Barbell Curl", "pull"));
    ns.days[3].ex.push(defaultItem("Mijn oefening", "pull"));
    createScheme(ev);                       // make it
    const c = prefs.custom[prefs.custom.length - 1];
    return { named, step: nsAt, view: view.scheme === c.id, days: c.days.map(d => [d.name, d.ex.length]), last: c.days[3].ex };
  })()`)));
  assert.ok(out.named.length > 0);
  assert.ok(out.view);
  assert.deepEqual(out.days.map(d => d[0]), ["Borst + triceps", "Rug + biceps", "Benen + kuiten", "Armen"]);
  assert.ok(out.days[0][1] >= 5);
  assert.deepEqual(out.last[1], ["Mijn oefening", "3", "8–12", "90 s", "pull"]);
});

test("wizard: kopie van een bestaand schema neemt dagen en oefeningen over", async () => {
  const a = await loadApp({});
  const out = JSON.parse(JSON.stringify(a.ev(`(() => {
    openNewScheme(""); nsStart("copy:ppl");
    return { name: ns.name, days: ns.days.map(d => d.name), n: ns.days[0].ex.length };
  })()`)));
  assert.deepEqual(out.days, ["Push", "Pull", "Legs"]);
  assert.ok(out.n > 3);
  assert.match(out.name, /Push \/ Pull \/ Legs/);
});

test("wizard: de kiezer van Oefeningen aanpassen zet oefeningen op de gekozen dag en haalt ze eraf", async () => {
  const a = await loadApp({ kine: true });
  const out = JSON.parse(JSON.stringify(a.ev(`(() => {
    const ev = { preventDefault(){} };
    const before = JSON.stringify(dayItems());
    openNewScheme("kine"); ns.name = "Test"; createScheme(ev);
    ns.days.push({ name: "Fase 2", focus: "", ex: [] });
    createScheme(ev);
    const empty = nsPicker.cat;             // an empty day opens on the kind of routine
    ns.day = 1; nsRenderDay();
    nsPicker.add("Bench Press"); nsPicker.add("bench press"); nsPicker.add("Mijn oefening");
    const added = ns.days.map(d => d.ex.map(e => e[0]));
    nsPicker.remove("Bench Press");
    return { empty, added, left: ns.days[1].ex.map(e => e[0]), same: before === JSON.stringify(dayItems()) };
  })()`)));
  assert.equal(out.empty, "kine");
  assert.deepEqual(out.added, [[], ["Bench Press", "Mijn oefening"]]);
  assert.deepEqual(out.left, ["Mijn oefening"]);
  assert.ok(out.same);
});
