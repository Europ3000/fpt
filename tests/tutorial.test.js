// De volledige uitleg (src/js/tutorial.js): elke dia heeft een plaats, alle welkomstdia's zitten erin en elk plaatje bestaat.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const { loadApp } = require("./harness.js");
const page = fs.readFileSync(path.join(__dirname, "../src/training-log.html"), "utf8");
const slides = [...page.matchAll(/data-wl="(\w+)"/g)].map(m => m[1]);
const load = async (opts = {}) => { const a = await loadApp(opts); return c => JSON.parse(a.ev(`JSON.stringify(${c})`)); };

test("elke dia van de volledige uitleg staat precies één keer in een hoofdstuk", async () => {
  const json = await load({ kine: true }), book = json("[...WL_INTRO, ...WL_BOOK.flatMap(c => c[2])]");
  assert.equal(new Set(book).size, book.length);
  assert.deepEqual([...book].sort(), [...slides, ...json("Object.keys(WL_MORE)")].sort());
});
test("de pagina bevat alleen de welkomstdia's", () => {
  assert.deepEqual(slides, ["lang", "hero", "vbpush", "vbkine", "kies", "klaar", "spieren", "weergave", "about"]);
});
test("elk plaatje bestaat, en elk nummer heeft een regel uitleg", async () => {
  const json = await load(), more = json("WL_MORE"), shots = json("SHOTS");
  const used = Object.values(more).map(x => x.shot).filter(Boolean);
  used.forEach(s => assert.ok(shots[s], s));
  Object.keys(shots).forEach(s => assert.ok(used.includes(s) || s === "oefenset", "niet gebruikt: " + s));
  Object.entries(more).forEach(([id, x]) => { const n = (shots[x.shot] || {}).pins; if (n) assert.equal(x.li.length, n.length, id); });
});
test("Data en Planning: elk blok van het tabblad heeft een dia", async () => {
  const json = await load(), book = json("WL_BOOK"), of = t => book.find(c => c[0] === t)[2];
  const body = id => page.slice(page.indexOf(`id="${id}"`)), cut = [body("statsBody"), body("planBody")];
  const mods = i => { const other = cut[1 - i], s = cut[i].length > other.length ? cut[i].slice(0, cut[i].length - other.length) : cut[i]; return [...s.matchAll(/data-mod="(\w+)"/g)].map(m => m[1]); };
  ["Data", "Planning"].forEach((t, i) => { const m = mods(i); assert.ok(m.length > 5, t); m.forEach(x => assert.ok(of(t).includes(x === "muscles" ? "spieren" : x), t + ": " + x)); });
});
