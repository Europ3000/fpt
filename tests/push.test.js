// De rustmelding op iPhone: de app (rest-push.js), de Edge Function (supabase/functions/push) en de service worker (build.py),
// met een nagebootste databank en pushdienst van Apple.
"use strict";
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const { loadApp } = require("./harness");
const ROOT = path.join(__dirname, ".."), wait = ms => new Promise(r => setTimeout(r, ms));
const u8 = s => Uint8Array.from(Buffer.from(s, "base64url")), s64 = b => Buffer.from(b).toString("base64url");
// Het voorbeeld uit RFC 8291, bijlage A.
const UA = "BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4", AUTH = "BTBZMqHH6r4Tts7J_aSIgg";
const AS = "BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8", AS_D = "yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw";
const ADDR = "https://web.push.apple.com/QAbc123";

async function server(o = {}){
  const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const PUB = s64(await crypto.subtle.exportKey("raw", kp.publicKey)), PRIV = (await crypto.subtle.exportKey("jwk", kp.privateKey)).d;
  const rows = new Map(), jwts = new Map(), pushes = [], jobs = [];
  const env = { SUPABASE_URL: "https://db.test", SUPABASE_SERVICE_ROLE_KEY: "svc", ...(o.nokeys ? {} : { VAPID_PUBLIC: PUB, VAPID_PRIVATE: PRIV }) };
  let handler;
  const fetch = async (url, q) => {
    if (!url.startsWith("https://db.test")){ pushes.push({ url, ...q, at: Date.now() }); return new Response("", { status: 201 }); }
    const u = new URL(url), t = u.pathname.endsWith("_jwt") ? jwts : rows, f = k => (u.searchParams.getAll(k) || []).map(x => [x.slice(0, x.indexOf(".")), x.slice(x.indexOf(".") + 1)]);
    if (q.method === "POST"){ const b = JSON.parse(q.body); t.set(b.id, b); return new Response(null, { status: 201 }); }
    const hit = [...t.values()].filter(r => ["id", "ends"].every(k => f(k).every(([op, v]) => op === "eq" ? String(r[k]) === v : op === "lte" ? r[k] <= +v : r[k] >= +v)));
    if (q.method === "DELETE") hit.forEach(r => t.delete(r.id));
    return new Response(JSON.stringify(hit));
  };
  const ctx = vm.createContext({ Deno: { env: { get: k => env[k] }, serve: h => { handler = h; } }, EdgeRuntime: { waitUntil: p => jobs.push(p) }, fetch, crypto, Response, URL, TextEncoder, Uint8Array, btoa, atob, setTimeout, console });
  vm.runInContext(fs.readFileSync(path.join(ROOT, "supabase/functions/push/index.ts"), "utf8") + "\n;globalThis.__encrypt = encrypt;", ctx);
  const call = async (body, origin = "https://fptfit.app") => { const r = await handler(new Request("https://f.test/", { method: "POST", headers: origin ? { Origin: origin } : {}, body: JSON.stringify(body) })); return { status: r.status, ...(await r.json()) }; };
  const set = (ms, x = {}) => call({ action: "set", endpoint: ADDR, p256dh: UA, auth: AUTH, key: PUB, end: Date.now() + ms, left: ms, ...x });
  return { call, set, rows, jwts, pushes, jobs, PUB, kp, encrypt: ctx.__encrypt, done: () => Promise.all(jobs) };
}

test("versleuteling: precies het voorbeeld uit RFC 8291", async () => {
  const s = await server(), p = u8(AS), jwk = { kty: "EC", crv: "P-256", x: s64(p.slice(1, 33)), y: s64(p.slice(33)) }, EC = { name: "ECDH", namedCurve: "P-256" };
  const keys = { publicKey: await crypto.subtle.importKey("raw", p, EC, true, []), privateKey: await crypto.subtle.importKey("jwk", { ...jwk, d: AS_D }, EC, false, ["deriveBits"]) };
  assert.equal(s64(await s.encrypt("When I grow up, I want to be a watermelon", UA, AUTH, { keys, salt: u8("DGv6ra1nlYgDCS1FRnbzlw") })),
    "DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN");
});
test("server: verstuurt één keer, op het einde, met een geldige handtekening", async () => {
  const s = await server(), end = Date.now() + 300;
  assert.equal((await s.set(300, { end })).status, 200);
  await s.call({ action: "due" }, null);   // de databanktaak komt er tegelijk bij
  await s.done();
  assert.equal(s.pushes.length, 1); assert.equal(s.rows.size, 0);
  const p = s.pushes[0]; assert.ok(p.at >= end - 20 && p.at < end + 1000); assert.equal(p.url, ADDR);
  assert.equal(p.headers.Urgency, "high"); assert.equal(p.headers.TTL, "60");
  const [, t, k] = p.headers.Authorization.match(/^vapid t=(.+), k=(.+)$/), [h, c, sig] = t.split(".");
  assert.equal(k, s.PUB);
  assert.ok(await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, s.kp.publicKey, u8(sig), Buffer.from(h + "." + c)));
  const claims = JSON.parse(Buffer.from(c, "base64url")); assert.equal(claims.aud, "https://web.push.apple.com"); assert.ok(claims.exp * 1000 - Date.now() < 864e5);
  await s.set(50); await s.done();
  assert.equal(s.pushes[1].headers.Authorization, p.headers.Authorization, "zelfde token: Apple wil er hoogstens één per uur");
});
test("server: Stop en +30 s halen een melding tegen waar al op gewacht wordt", async () => {
  const s = await server();
  await s.set(200); await s.call({ action: "stop", endpoint: ADDR }); await s.done();
  assert.equal(s.pushes.length, 0);
  await s.set(200); await s.set(30000); await s.done();
  assert.equal(s.pushes.length, 0); assert.equal(s.rows.size, 1); assert.equal([...s.rows.values()][0].picked, 0, "de databanktaak moet deze nog oppikken");
});
test("server: weigert andere adressen, andere sites, te lange rusten en oude sleutels", async () => {
  const s = await server();
  for (const endpoint of ["https://evil.test/x", "http://web.push.apple.com/x", "https://web.push.apple.com.evil.test/x", "https://web.push.apple.com:8080/x", "https://a@web.push.apple.com/x", 5]) assert.equal((await s.set(5000, { endpoint })).status, 400, String(endpoint));
  assert.equal((await s.set(16 * 60e3)).status, 400); assert.equal((await s.set(5000, { auth: "abc" })).status, 400);
  assert.equal((await s.set(5000, { key: "oud" })).error, "key");
  assert.equal((await s.call({ action: "config" }, "https://evil.test")).status, 403);
  assert.equal(s.rows.size, 0);
  assert.equal((await (await server({ nokeys: true })).call({ action: "config" })).status, 503);
});
test("server: een verkeerde klok op de telefoon telt niet", async () => {
  const s = await server(); await s.set(60000, { end: Date.now() + 9e6 });
  assert.ok(Math.abs([...s.rows.values()][0].ends - Date.now() - 60000) < 1000);
});

async function iphone(o = {}){
  const sent = [], notes = new Map();
  const fetch = async (u, q) => {
    if (!String(u).includes("/functions/v1/push")) throw new Error("offline");
    const b = JSON.parse(q.body); sent.push({ ...b, headers: q.headers }); await wait(5);
    if (o.reply){ const r = o.reply(b, sent); if (r) return r; }
    return new Response(JSON.stringify(b.action === "config" ? { key: "BAAA" } : { ok: true }));
  };
  const a = await loadApp({ standalone: true, fetch, storage: { "ppl.restNote": "true", ...o.storage } });
  const sub = { endpoint: ADDR, toJSON: () => ({ endpoint: ADDR, keys: { p256dh: UA, auth: AUTH } }), unsubscribe: async () => true };
  const reg = { pushManager: { subscribe: async () => sub, getSubscription: async () => sub }, showNotification: async () => {}, getNotifications: async () => [] };
  Object.assign(a.ctx, { PushManager: function(){}, Notification: { permission: "granted", maxActions: 0 }, caches: { open: async () => ({ put: async (k, r) => void notes.set(k, await r.json()) }) } });
  Object.assign(a.ctx.navigator, { userAgent: o.ua || "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7)", standalone: true, serviceWorker: { ready: Promise.resolve(reg) } });
  sent.length = 0;
  return { ...a, sent, notes, acts: () => sent.filter(x => x.action !== "config").map(x => x.action) };
}
test("app: begin, +30 s en Stop gaan in die volgorde naar de server, zonder login of oefening", async () => {
  const a = await iphone();
  a.ev(`startRest(90, "Bench Press")`); await wait(60);
  a.ev(`restEnd += 30000; restPlan()`); await wait(60);
  a.ev("stopRest(); stopRest()"); await wait(60);
  assert.deepEqual(a.acts(), ["set", "set", "stop"]);
  const [x, y] = a.sent.filter(s => s.action === "set"); assert.equal(y.end - x.end, 30000);
  assert.doesNotMatch(JSON.stringify(a.sent), /Bench|Authorization/);
  assert.deepEqual(a.notes.get("rest-note"), { title: "Rust voorbij", body: "Tijd voor je volgende set · Bench Press" });
});
test("app: Stop terwijl het begin nog onderweg is, komt er altijd achteraan", async () => {
  const a = await iphone({ storage: { "fpt.pushKey": '"BAAA"' } });
  a.ev(`startRest(90, "Bench Press")`); await wait(3); a.ev("stopRest()"); await wait(80);
  const l = a.acts(); assert.ok(!l.length || l.at(-1) === "stop", l.join());
  assert.equal(a.ev("pushHas"), 0);
});
test("app: nieuwe sleutels op de server: opnieuw aanmelden", async () => {
  let n = 0;
  const a = await iphone({ reply: b => b.action === "set" && !n++ ? new Response('{"error":"key"}', { status: 409 }) : null });
  a.ev(`startRest(90, "Bench Press")`); await wait(100);
  assert.deepEqual(a.sent.map(x => x.action), ["config", "set", "config", "set"]);
});
test("app: buiten de iPhone of met de melding uit gaat er niets naar de server", async () => {
  for (const o of [{ ua: "Mozilla/5.0 (Linux; Android 16)" }, { storage: { "ppl.restNote": "false" } }]){
    const a = await iphone(o); a.ev(`startRest(90, "Bench Press")`); await wait(40); a.ev("stopRest()"); await wait(20);
    assert.deepEqual(a.sent, []);
  }
});
test("service worker: elke push toont een melding, ook zonder klaargezette tekst", async () => {
  const sw = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");
  for (const [note, title] of [[{ title: "Rest over", body: "x" }, "Rest over"], [null, "FPT"]]){
    const on = {}, shown = []; let job;
    vm.runInNewContext(sw, { self: { addEventListener: (k, f) => { on[k] = f; }, registration: { showNotification: async (t, o) => void shown.push([t, o]) } }, location: "https://fptfit.app/sw.js", URL, Set, Request,
      caches: { open: async () => ({ match: async () => note ? new Response(JSON.stringify(note)) : undefined }) } });
    on.push({ waitUntil: p => { job = p; } }); await job;
    assert.equal(shown[0][0], title); assert.ok(shown[0][1].body);
  }
});
