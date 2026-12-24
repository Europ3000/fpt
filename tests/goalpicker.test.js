"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const { loadApp } = require("./harness");
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));

// Planning → Doelen: the picker with categories and subgroups (src/js/goal-picker.js).
test("doelen kiezen: elke oefening één keer, in een bestaande categorie", async () => {
  const a = await loadApp({}), all = J(a, "goalChoices()"), cats = J(a, "GOAL_CATS.map(c => c[0])");
  assert.equal(new Set(all.map(o => o.n)).size, all.length);
  assert.ok(all.every(o => cats.includes(o.c) && o.label));
  const at = n => { const o = all.find(x => x.n === n); return o && [o.c, o.s]; };
  assert.deepEqual(at("__body"), ["gen", ""]);
  assert.deepEqual(at("__race21"), ["gen", "Wedstrijd"]);
  assert.deepEqual(at("Bench Press"), ["push", "Borst"]);
  assert.deepEqual(at("Lopen"), ["cardio", "Lopen"]);
  assert.deepEqual(at("Traploper"), ["cardio", "Toestellen"]);
  // every exercise the old list offered is still there
  const old = J(a, "allExerciseNames().filter(n => !isStretch(n))"), names = new Set(all.map(o => o.n));
  assert.deepEqual(old.filter(n => !names.has(n)), []);
});

test("Trainingsdoel komt boven Doelen, ook in een Planning die je zelf ordende", async () => {
  const a = await loadApp({ storage: { "ppl.prefs": JSON.stringify({ planOrder: ["cal", "goals", "week"] }) } });
  assert.deepEqual(J(a, "prefs.planOrder"), ["cal", "traingoal", "goals", "week", "race"]);   // het loopschema komt onder Weekplanning
});

test("doel kiezen: Wissen maakt de keuze leeg en laat je doelen staan", async () => {
  const a = await loadApp({}), els = {};
  // The harness DOM forgets what you write to it; these fields keep their value.
  const el = () => { const e = { value: "", hidden: false, textContent: "", innerHTML: "", dataset: {}, options: [], setAttribute(){}, querySelectorAll: () => [] }; e.parentElement = {}; e.closest = () => e.parentElement; return e; };
  a.ctx.document = { getElementById: id => els[id] = els[id] || el() };
  a.ev(`prefs.goals = [{ name: "Bench Press", type: "max", v: 85, date: "2099-01-01" }]; pickGoal("__body")`);
  assert.equal(els.gEx.value, "__body");
  assert.deepEqual([els.gClear.hidden, els.goalForm.hidden], [false, false]);
  a.ev("clearGoalPick(); renderGoalPicker()");
  assert.equal(els.gEx.value, "");
  assert.equal(els.gName.textContent, "Kies een doel");
  assert.deepEqual([els.gClear.hidden, els.goalForm.hidden, els.gPicker.hidden], [true, true, true]);
  assert.equal(a.ev("prefs.goals.length"), 1);
});
