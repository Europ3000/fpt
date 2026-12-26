// Makes the key pair for the rest notification on iPhone (supabase/functions/push) and shows it once. Nothing is written to a file.
//   node src/tools/vapid_keys.mjs
// Put both in Supabase: Edge Functions → Secrets. VAPID_PRIVATE is secret: never in the repo, a chat or a mail.
// New keys later: every iPhone subscribes again by itself at its next rest.
const k = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
console.log("VAPID_PUBLIC  = " + Buffer.from(await crypto.subtle.exportKey("raw", k.publicKey)).toString("base64url"));
console.log("VAPID_PRIVATE = " + (await crypto.subtle.exportKey("jwk", k.privateKey)).d);
