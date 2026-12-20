const test = require("node:test");
const assert = require("node:assert");
const { loadApp } = require("./harness");

test("foutmeldingen: dezelfde fout telt op, hoogstens 20 bewaard", async () => {
  const { ev } = await loadApp({});
  ev(`localStorage.removeItem(ERR_LS); errNote("kapot", "https://fptfit.app/app.js:12"); errNote("kapot", "https://fptfit.app/app.js:12")`);
  let a = JSON.parse(ev("localStorage.getItem(ERR_LS)"));
  assert.strictEqual(a.length, 1);
  assert.strictEqual(a[0].m, "kapot @ app.js:12");
  assert.strictEqual(a[0].n, 2);
  ev("for (let i = 0; i < 30; i++) errNote('fout ' + i)");
  a = JSON.parse(ev("localStorage.getItem(ERR_LS)"));
  assert.strictEqual(a.length, 20);
  assert.strictEqual(a[19].m, "fout 29");
});

test("sociale login: alleen wat in Supabase aanstaat (op het web ook zonder Apple)", async () => {
  const { ev } = await loadApp({ standalone: true });
  ev("sbOn = { google: true, facebook: false, apple: false }");
  assert.deepStrictEqual([...ev("sbSocial().map(s => s[0])")], ["google"]);
  ev("sbOn = { google: true, apple: true }");
  assert.deepStrictEqual([...ev("sbSocial().map(s => s[0])")], ["google", "apple"]);
});
