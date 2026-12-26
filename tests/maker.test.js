"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("fs"), path = require("path");
const { loadApp } = require("./harness");
const logOf = n => `log = Object.fromEntries(Array.from({ length: ${n} }, (_, i) => ["2026-01-0" + (i + 1), { days: [], ex: {}, cardio: [] }]))`;

test("voorstelling: op Vandaag vanaf de derde training, tot je ze sluit", async () => {
  const a = await loadApp();
  a.ev(logOf(2)); assert.equal(a.ev("makerToday()"), "");
  a.ev(logOf(3)); assert.match(a.ev("makerToday()"), /data-mod="maker"[\s\S]*mailto:admin@fptfit\.app/);
  a.ev("prefs.makerSeen = true"); assert.equal(a.ev("makerToday()"), "");
  assert.match(a.ev("makerHtml()"), /Maarten/);
});

test("voorstelling: elke tekst is vertaald", () => {
  const rows = fs.readFileSync(path.join(__dirname, "../src/i18n/146-maker.tsv"), "utf8").trim().split(/\r?\n/).map(l => l.split("\t"));
  assert.deepEqual(rows.filter(r => r.length !== 14 || r.some(c => !c)).map(r => r[0]), []);
  const src = fs.readFileSync(path.join(__dirname, "../src/js/maker.js"), "utf8");
  assert.deepEqual(rows.filter(r => !src.includes(r[0])).map(r => r[0]), []);
});
