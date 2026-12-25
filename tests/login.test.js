// Inloggen met PKCE (account.js): de verifier blijft op het toestel, een onderschepte link is niets waard, en de link of code uit
// de mail werkt ook op een ander toestel. De nep-Supabase controleert de verifier zoals de echte (S256, 400 bad_code_verifier).
"use strict";
const test = require("node:test"), assert = require("node:assert/strict"), crypto = require("node:crypto"), fs = require("node:fs"), path = require("node:path");
const { loadApp } = require("./harness");
const J = x => JSON.parse(JSON.stringify(x));
const wait = (ms = 60) => new Promise(r => setTimeout(r, ms));
const s256 = v => crypto.createHash("sha256").update(v).digest("base64url");
const HASH = "pkce_" + "a".repeat(56);
const jwt = (sub, email) => "h." + Buffer.from(JSON.stringify({ sub, email, exp: 4e9 })).toString("base64url") + ".s";

function supabase(o = {}){
  const calls = [], flows = [];
  const res = (status, b) => ({ ok: status < 400, status, json: async () => b });
  const session = email => ({ access_token: "at", refresh_token: "rt", expires_at: 4e9, user: { id: "u1", email } });
  const fetch = async (url, q = {}) => {
    const u = new URL(url), p = u.pathname.replace("/auth/v1/", ""), body = q.body ? JSON.parse(q.body) : null;
    calls.push({ p, q: u.searchParams, body });
    if (o.offline) throw new TypeError("Failed to fetch");
    if (p === "settings") return res(200, { external: {} });
    if (["otp", "recover", "resend", "signup"].includes(p)){ flows.push(body); return res(200, p === "signup" ? { id: "u1", identities: [{}] } : {}); }
    if (p === "token" && u.searchParams.get("grant_type") === "pkce"){
      if (o.expired) return res(422, { error_code: "flow_state_expired" });
      const f = (o.flows || flows).at(-1);
      return f && s256(body.code_verifier) === f.code_challenge ? res(200, session(f.email || "a@b.c")) : res(400, { error_code: "bad_code_verifier" });
    }
    if (p === "verify") return body.token_hash === HASH || body.token === "123456" ? res(200, session(o.mail || "a@b.c")) : res(403, { error_code: "otp_expired" });
    if (p === "logout") return res(204, {});
    return res(200, []);
  };
  return { fetch, calls, flows, to: p => calls.filter(c => c.p === p) };
}
const ask = (at = Date.now(), type = "email", mail = "a@b.c", v = "v".repeat(64)) => ({ v, at, type, mail });
const pkce = (...a) => ({ "fpt.sbPkce": JSON.stringify(a) });
const who = a => { const s = a.storage.getItem("fpt.sb"); return s ? JSON.parse(s).user.email : null; };

test("elke aanvraag stuurt alleen de hash van een nieuwe verifier mee", async () => {
  const srv = supabase(), a = await loadApp({ standalone: true, fetch: srv.fetch });
  await a.ev(`sbMailSend("A@b.c", "otp", { create_user: true })`);
  await a.ev(`sbMailSend("A@b.c", "recover", {}, "recovery")`);
  await a.ev(`sbMailSend("A@b.c", "resend", { type: "signup" })`);
  const kept = J(a.ev("sbAsks()"));
  assert.deepEqual(kept.map(k => k.type), ["signup", "recovery", "email"]);
  assert.equal(new Set(kept.map(k => k.v)).size, 3);
  srv.flows.forEach((f, i) => {
    const v = kept[2 - i].v;
    assert.match(v, /^[\w-]{43,128}$/);
    assert.equal(f.code_challenge, s256(v)); assert.equal(f.code_challenge_method, "s256");
    assert.ok(!JSON.stringify(f).includes(v), "de verifier mag het toestel niet verlaten");
  });
  assert.equal(kept[0].mail, "a@b.c");
  assert.equal(srv.flows[2].type, "signup");
});

test("terug met ?code= op hetzelfde toestel: ingelogd, en de verifier is op", async () => {
  const srv = supabase({ flows: [{ code_challenge: s256("v".repeat(64)) }] });
  const a = await loadApp({ standalone: true, fetch: srv.fetch, search: "?code=c1", storage: pkce(ask()) });
  await wait();
  assert.equal(who(a), "a@b.c");
  assert.deepEqual(srv.to("token")[0].body, { auth_code: "c1", code_verifier: "v".repeat(64) });
  assert.equal(a.storage.getItem("fpt.sbPkce"), null);
  assert.equal(a.ev("sbNewPass"), false);
});

test("twee aanvragen door elkaar: de juiste verifier wordt gevonden", async () => {
  const old = "o".repeat(64), srv = supabase({ flows: [{ code_challenge: s256(old) }] });
  const a = await loadApp({ standalone: true, fetch: srv.fetch, search: "?code=c1", storage: pkce(ask(), ask(Date.now() - 1000, "recovery", "a@b.c", old)) });
  await wait();
  assert.equal(srv.to("token").length, 2);
  assert.equal(who(a), "a@b.c");
  assert.equal(a.ev("sbNewPass"), true, "wachtwoord vergeten: eerst een nieuw kiezen");
});

test("?code= zonder verifier (ander toestel, of onderschept): geen login en geen verzoek", async () => {
  const srv = supabase();
  const a = await loadApp({ standalone: true, fetch: srv.fetch, search: "?code=c1", storage: pkce(ask(Date.now() - 2 * 864e5)) });
  await wait();
  assert.equal(who(a), null); assert.equal(srv.to("token").length, 0);
  assert.deepEqual(J(a.ev("sbPend")), {});
});

test("link van een nieuw account te laat geopend: geen login, wel bewaard dat je met je wachtwoord verder kan", async () => {
  const srv = supabase({ expired: true });
  const a = await loadApp({ standalone: true, fetch: srv.fetch, storage: pkce(ask(Date.now(), "signup")) });
  a.ev("globalThis.__t = []; toast = m => { __t.push(m); }");
  await a.ev(`sbExchange("c1")`);
  assert.equal(who(a), null);
  assert.deepEqual(J(a.ctx.__t), ["Je e-mailadres is bevestigd. Log nu in met je wachtwoord."]);
});

test("de ?code= van Strava (met state) is geen login", async () => {
  const a = await loadApp({ standalone: true, fetch: supabase().fetch });
  assert.equal(a.ev(`sbReadLink("?state=strava.abc&code=c1&scope=read", "")`), null);
  assert.equal(a.ev(`sbReadLink("?tab=stats", "#share=abc")`), null);
  assert.equal(a.ev(`sbReadLink("?error=access_denied&error_code=otp_expired", "").error`), true);
});

test("link uit de mail (#token_hash) op het toestel dat hem vroeg: meteen ingelogd", async () => {
  const srv = supabase(), confirm = () => { throw new Error("niet vragen"); };
  const a = await loadApp({ standalone: true, fetch: srv.fetch, confirm, hash: `#token_hash=${HASH}&type=recovery`, storage: pkce(ask(Date.now(), "recovery")) });
  await wait();
  assert.equal(who(a), "a@b.c"); assert.equal(a.ev("sbNewPass"), true);
  assert.deepEqual(srv.to("verify")[0].body, { type: "recovery", token_hash: HASH });
});

test("link uit de mail op een ander toestel: eerst kiezen, zodat de code in de mail bruikbaar blijft", async () => {
  const srv = supabase(), asked = [];
  const a = await loadApp({ standalone: true, fetch: srv.fetch, confirm: m => { asked.push(m); return true; }, hash: `#token_hash=${HASH}&type=email` });
  await wait();
  assert.equal(srv.to("verify").length, 0); assert.equal(who(a), null);
  await a.ev("sbVerifyLink(sbPend)");
  assert.equal(asked.length, 1); assert.equal(who(a), "a@b.c"); assert.equal(a.ev("sbPend"), null);
});

test("link van iemand anders terwijl je zelf een mail vroeg: Inloggen als …? en bij nee blijft alles zoals het was", async () => {
  const srv = supabase({ mail: "vreemd@x.y" });
  const a = await loadApp({ standalone: true, fetch: srv.fetch, confirm: () => false, hash: `#token_hash=${HASH}&type=email`, storage: pkce(ask()) });
  await wait();
  assert.equal(who(a), null); assert.equal(srv.to("logout").length, 1);
});

test("link uit de mail zonder verbinding: de link blijft klaarstaan", async () => {
  const a = await loadApp({ standalone: true, fetch: supabase({ offline: true }).fetch, hash: `#token_hash=${HASH}&type=email`, storage: pkce(ask()) });
  await wait();
  assert.equal(a.ev("sbPend.token"), HASH); assert.equal(who(a), null);
});

test("een oude link met tokens achter de # werkt nog, maar vraagt altijd eerst", async () => {
  const hash = `#access_token=${jwt("u9", "oud@b.c")}&refresh_token=r&expires_at=4000000000&type=magiclink`;
  for (const yes of [true, false]){
    let n = 0;
    const a = await loadApp({ standalone: true, fetch: supabase().fetch, hash, storage: pkce(ask()), confirm: () => { n++; return yes; } });
    assert.equal(n, 1); assert.equal(who(a), yes ? "oud@b.c" : null);
  }
});

test("een bestaande login blijft staan", async () => {
  const s = JSON.stringify({ access_token: "t", refresh_token: "r", expires_at: 4e9, user: { id: "u1", email: "a@b.c" } });
  const a = await loadApp({ standalone: true, fetch: supabase().fetch, storage: { "fpt.sb": s } });
  assert.equal(a.storage.getItem("fpt.sb"), s);
});

test("native app: app.fptfit://login?code=… rondt de login af, één keer", async () => {
  const srv = supabase({ flows: [{ code_challenge: s256("v".repeat(64)) }] });
  const capacitor = { isNativePlatform: () => true, getPlatform: () => "ios", nativePromise: async () => ({}), nativeCallback: () => "1", addListener: () => ({ remove(){} }) };
  const a = await loadApp({ standalone: true, fetch: srv.fetch, capacitor, storage: pkce(ask(Date.now(), "oauth", "")) });
  a.ev(`nativeUrl("app.fptfit://login?code=c1")`); a.ev(`nativeUrl("app.fptfit://login?code=c1")`);
  await wait();
  assert.equal(who(a), "a@b.c"); assert.equal(srv.to("token").length, 1);
  await a.ev(`sbMailSend("a@b.c", "otp", {})`);
  assert.equal(srv.to("otp")[0].q.get("redirect_to"), "app.fptfit://login");
});

test("de mailteksten voor het dashboard hebben de code en een link die de app begrijpt", async () => {
  const a = await loadApp({ standalone: true, fetch: supabase().fetch });
  for (const [f, type] of [["confirm-signup", "email"], ["magic-link", "email"], ["reset-password", "recovery"]]){
    const t = fs.readFileSync(path.join(__dirname, "../supabase/mail", f + ".html"), "utf8");
    assert.ok(t.includes("{{ .Token }}"));
    const u = new URL(/href="([^"]+)"/.exec(t)[1].replace("{{ .TokenHash }}", HASH).replace(/&amp;/g, "&"));
    const x = J(a.ev(`sbReadLink(${JSON.stringify(u.search)}, ${JSON.stringify(u.hash)})`));
    assert.equal(x.token, HASH); assert.equal(x.type, type);
  }
});
