// The rest notification on an iPhone (iPad): iOS stops FPT as soon as you leave it, so the message has to come from outside, by web push.
// The app sends its push address and the end of the rest; there is no login and nothing about the training. supabase/push.sql makes the
// table and the job that calls "due" just before a rest ends; the last seconds are waited out here, so +30 s and Stop still count then.
// Secrets (Edge Functions → Secrets): VAPID_PUBLIC and VAPID_PRIVATE, made by `node src/tools/vapid_keys.mjs`. "Verify JWT" off.
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are present in every Edge Function by default. No imports: tests/push.test.js runs this
// file in Node as plain JavaScript, so keep types out of it.

const env = (k) => Deno.env.get(k) ?? "";
const PUB = env("VAPID_PUBLIC").trim(), PRIV = env("VAPID_PRIVATE").trim(), SUBJECT = "mailto:admin@fptfit.app";
const ORIGINS = (env("FPT_ORIGINS") || "https://fptfit.app").split(",").map((o) => o.trim()).filter(Boolean);
const MAX = 15 * 60e3;      // the longest rest
const SELF = 20e3;          // a rest this short is waited out right away: the job (every 10 s, looking 15 s ahead) could miss it
const LATE = 30e3;          // later than this, a notification is of no use
const cors = (origin) => ({
  "Access-Control-Allow-Origin": ORIGINS.includes(origin) ? origin : ORIGINS[0],
  "Access-Control-Allow-Headers": "apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Max-Age": "86400",
  "Vary": "Origin",
});

const te = new TextEncoder();
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = (s) => Uint8Array.from(atob(String(s).replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const join = (...parts) => { const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let i = 0; for (const p of parts) { out.set(p, i); i += p.length; } return out; };
const EC = { name: "ECDH", namedCurve: "P-256" };

async function hkdf(salt, key, info, length) {
  const k = await crypto.subtle.importKey("raw", key, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, k, length * 8));
}
// RFC 8291 (aes128gcm): only the device can read it. `fix` = the salt and key pair of the RFC's example, for the test.
async function encrypt(text, p256dh, auth, fix) {
  const own = fix?.keys ?? await crypto.subtle.generateKey(EC, true, ["deriveBits"]), salt = fix?.salt ?? crypto.getRandomValues(new Uint8Array(16));
  const theirs = unb64(p256dh), mine = new Uint8Array(await crypto.subtle.exportKey("raw", own.publicKey));
  const pub = await crypto.subtle.importKey("raw", theirs, EC, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: pub }, own.privateKey, 256));
  const ikm = await hkdf(unb64(auth), shared, join(te.encode("WebPush: info\0"), theirs, mine), 32);
  const key = await crypto.subtle.importKey("raw", await hkdf(salt, ikm, te.encode("Content-Encoding: aes128gcm\0"), 16), "AES-GCM", false, ["encrypt"]);
  const iv = await hkdf(salt, ikm, te.encode("Content-Encoding: nonce\0"), 12);
  const data = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, join(te.encode(text), new Uint8Array([2]))));
  return join(salt, new Uint8Array([0, 0, 16, 0, mine.length]), mine, data);
}
async function vapidJwt(aud, exp) {
  const p = unb64(PUB), jwk = { kty: "EC", crv: "P-256", x: b64(p.slice(1, 33)), y: b64(p.slice(33, 65)), d: PRIV };
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const head = b64(te.encode(JSON.stringify({ typ: "JWT", alg: "ES256" }))) + "." + b64(te.encode(JSON.stringify({ aud, exp, sub: SUBJECT })));
  return head + "." + b64(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, te.encode(head)));
}

async function db(method, path, body, prefer) {
  const key = env("SUPABASE_SERVICE_ROLE_KEY");
  const r = await fetch(env("SUPABASE_URL") + "/rest/v1/" + path, { method, headers: { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json", ...(prefer ? { Prefer: prefer } : {}) }, body: body ? JSON.stringify(body) : undefined });
  if (!r.ok) throw new Error("db " + r.status + " " + (await r.text()).slice(0, 200));
  const t = await r.text();
  return t ? JSON.parse(t) : [];
}
// Apple does not want a new token more than once an hour, and a function starts afresh all the time: the token is kept in a closed table.
async function token(aud) {
  const id = aud + " " + PUB, q = "fpt_push_jwt?id=eq." + encodeURIComponent(id), now = Date.now();
  const have = (await db("GET", q + "&select=jwt,exp"))[0];
  if (have && have.exp - now > 3600e3) return have.jwt;
  const exp = now + 12 * 3600e3, jwt = await vapidJwt(aud, Math.floor(exp / 1000));
  await db("POST", "fpt_push_jwt?on_conflict=id", { id, jwt, exp }, "resolution=merge-duplicates");
  return jwt;
}

// Safari 18.4+ shows this by itself when the service worker is too slow (Declarative Web Push); the service worker (src/build.py) replaces it
// with the text in your language, which never leaves the device.
const MESSAGE = JSON.stringify({ web_push: 8030, notification: { title: "FPT", body: "⏱ 0:00", navigate: ORIGINS[0] + "/", tag: "fpt-rest" } });
async function send(row) {
  const aud = new URL(row.endpoint).origin;
  const [jwt, body] = await Promise.all([token(aud), encrypt(MESSAGE, row.p256dh, row.auth)]);
  const r = await fetch(row.endpoint, { method: "POST", redirect: "error", body, headers: {
    Authorization: `vapid t=${jwt}, k=${PUB}`, "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: "60", Urgency: "high", Topic: "fpt-rest" } });
  if (!r.ok) console.error("push", r.status, (await r.text()).slice(0, 200));   // never the address itself
  else await r.body?.cancel();
}
// Wait for the end, take the row away and send only when it was still there with the same end: Stop removed it, +30 s changed it, and of two
// calls for the same rest only one gets it.
async function finish(id, ends) {
  try {
    const wait = ends - Date.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    const row = (await db("DELETE", `fpt_push?id=eq.${id}&ends=eq.${ends}`, null, "return=representation"))[0];
    if (row && Date.now() - ends < LATE) await send(row);
  } catch (e) {
    console.error(String(e?.message ?? e));
  }
}
const later = (p) => EdgeRuntime.waitUntil(p);

const size = (s, n) => { try { return typeof s === "string" && s.length < 200 && unb64(s).length === n; } catch { return false; } };
// Only Apple's push service: the function must not be a way to send requests to any address.
function goodAddress(s) {
  if (typeof s !== "string" || s.length > 600) return false;
  try { const u = new URL(s); return u.protocol === "https:" && !u.port && !u.username && /^[a-z0-9-]+\.push\.apple\.com$/.test(u.hostname); } catch { return false; }
}

Deno.serve(async (req) => {
  const origin = req.headers.get("Origin") ?? "", CORS = cors(origin);
  const out = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });
  if (origin && !ORIGINS.includes(origin)) return out({ error: "origin" }, 403);
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return out({ error: "method" }, 405);
  const b = (await req.json().catch(() => null)) ?? {};
  if (!PUB || !PRIV) return out({ error: "setup" }, 503);
  if (b.action === "config") return out({ key: PUB });

  try {
    if (b.action === "due") {   // from the job in the database; anyone may call it, it only sends what is due
      const now = Date.now(), rows = await db("GET", `fpt_push?select=id,ends&ends=lte.${now + SELF}&ends=gte.${now - LATE}`);
      later(Promise.all(rows.map((r) => finish(r.id, r.ends))));
      return out({ ok: true });
    }
    if (b.action !== "set" && b.action !== "stop") return out({ error: "action" }, 400);
    if (!goodAddress(b.endpoint)) return out({ error: "address" }, 400);
    const id = b64(await crypto.subtle.digest("SHA-256", te.encode(b.endpoint)));
    if (b.action === "stop") {
      await db("DELETE", "fpt_push?id=eq." + id);
      return out({ ok: true });
    }
    if (b.key !== PUB) return out({ error: "key" }, 409);   // subscribed with an older key: the app subscribes again
    const now = Date.now(), left = Number(b.left);
    if (!size(b.p256dh, 65) || !size(b.auth, 16) || !(left > 0 && left <= MAX)) return out({ error: "input" }, 400);
    // The phone's own clock when it is right (then the time on the way does not count), else counted from now.
    const end = Math.round(Number(b.end)), ends = Math.abs(end - (now + left)) < 5000 ? end : Math.round(now + left);
    const self = ends - now <= SELF;
    await db("POST", "fpt_push?on_conflict=id", { id, endpoint: b.endpoint, p256dh: b.p256dh, auth: b.auth, ends, picked: self ? ends : 0 }, "resolution=merge-duplicates");
    if (self) later(finish(id, ends));
    return out({ ok: true });
  } catch (e) {
    console.error(String(e?.message ?? e));   // details only in the function's logs
    return out({ error: "push" }, 500);
  }
});
