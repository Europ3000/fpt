// Anonieme gebruikstellingen (src/js/usage.js).
const test = require("node:test"), assert = require("node:assert");
const { loadApp } = require("./harness.js");

// De echte app op fptfit.app, met een nep-server die bijhoudt wat hij krijgt.
async function app(storage, ok = true){
  const sent = [];
  const a = await loadApp({ standalone: true, storage, fetch: async (url, o) => {
    if (!String(url).includes("/rpc/fpt_count")) throw new Error("offline");
    sent.push(JSON.parse(o.body));
    return { ok, status: ok ? 204 : 404, json: async () => ({}) };
  } });
  a.ctx.location.hostname = "fptfit.app";
  return { ...a, sent };
}
const names = s => s.flatMap(x => x.p_what);

test("openen telt één keer per dag, zonder ID", async () => {
  const a = await app();
  a.ev("useOpen(); useOpen()");
  await a.ev("useSend()");
  assert.strictEqual(a.sent.length, 1);
  assert.deepStrictEqual(Object.keys(a.sent[0]).sort(), ["p_day", "p_platform", "p_what"]);
  assert.strictEqual(a.sent[0].p_platform, "web");
  for (const n of ["open", "week", "month", "age-new", "lang-nl"]) assert.strictEqual(names(a.sent).filter(x => x === n).length, 1, n);
  a.ev("useOpen()");
  await a.ev("useSend()");
  assert.strictEqual(a.sent.length, 1, "niets nieuws, niets te sturen");
});

test("een onderdeel telt één keer per dag, namen passen in de databank", async () => {
  const a = await app();
  a.ev(`useCount("tab-stats"); useCount("tab-stats"); useCount("set")`);
  await a.ev("useSend()");
  assert.deepStrictEqual(names(a.sent), ["tab-stats", "set"]);
  for (const [, n] of a.ev("USE_CLICKS")) assert.match(n, /^[a-z0-9-]{1,32}$/);
});

test("zonder databank of verbinding blijft het wachten", async () => {
  const a = await app({}, false);
  a.ev(`useCount("set")`);
  await a.ev("useSend()");
  const q = JSON.parse(a.storage.getItem("fpt.use")).q;
  assert.deepStrictEqual(Object.values(q), [["set"]]);
});

test("uit is uit, en niet op localhost", async () => {
  const off = await app({ "fpt.useOff": "1" });
  off.ev(`useOpen(); useCount("set")`);
  await off.ev("useSend()");
  assert.strictEqual(off.sent.length, 0);
  assert.strictEqual(off.storage.getItem("fpt.use"), null);

  const local = await app();
  local.ctx.location.hostname = "localhost";
  local.ev(`useOpen(); useCount("set")`);
  await local.ev("useSend()");
  assert.strictEqual(local.sent.length, 0);
});

test("een set opslaan telt mee", async () => {
  const a = await app();
  a.ev(`logSet("Bankdrukken", 60, 8)`);
  await a.ev("useSend()");
  assert.ok(names(a.sent).includes("set"));
});
