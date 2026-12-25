// De volledige uitleg (src/js/tutorial.js): elke dia heeft een plaats, en alle welkomstdia's zitten erin.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const { loadApp } = require("./harness.js");
const page = fs.readFileSync(path.join(__dirname, "../src/training-log.html"), "utf8");
const slides = [...page.matchAll(/data-wl="(\w+)"/g)].map(m => m[1]);

test("elke dia van de volledige uitleg staat precies één keer in een hoofdstuk", async () => {
  const a = await loadApp({}), json = c => JSON.parse(a.ev(`JSON.stringify(${c})`));
  const book = json("[...WL_INTRO, ...WL_BOOK.flatMap(c => c[2])]"), skip = json("WL_SKIP");
  assert.equal(new Set(book).size, book.length);
  assert.deepEqual([...book].sort(), slides.filter(s => !skip.includes(s)).sort());
});
test("alle welkomstdia's zitten ook in de volledige uitleg", async () => {
  const a = await loadApp({}), json = c => JSON.parse(a.ev(`JSON.stringify(${c})`));
  const first = slides.filter(s => !json("WL_SKIP_FIRST").includes(s)), book = json("[...WL_INTRO, ...WL_BOOK.flatMap(c => c[2])]");
  assert.deepEqual(first, ["lang", "hero", "vbpush", "vbkine", "kies", "klaar", "spieren", "weergave", "about"]);
  first.forEach(s => assert.ok(book.includes(s), s));
});
