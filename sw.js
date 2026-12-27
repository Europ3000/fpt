// Offline support. The app opens from the cache at once (also without network); a new version is fetched in
// the background as soon as this file changes, and the app offers to reload into it.
const CACHE = "fpt-20261227220238", FILES = "fpt-files";
const SHELL = ["./", "app.js?v=65f6081335", "manifest.webmanifest", "favicon-32.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png", "badge-96.png"];
// Fonts and languages: fetched when the page needs them, then kept (their names change when their content does).
const KEPT = new Set(["fonts/barlowcondensed-3787a5a419.woff2", "fonts/barlowcondensed-3ce6b38d56.woff2", "fonts/barlowcondensed-3e91132781.woff2", "fonts/barlowcondensed-41897978bd.woff2", "fonts/barlowcondensed-59b4810062.woff2", "fonts/barlowcondensed-62bb43f8f7.woff2", "fonts/barlowcondensed-6c554f2dec.woff2", "fonts/barlowcondensed-6ed202b930.woff2", "fonts/barlowcondensed-9d351bd922.woff2", "fonts/fpt-arrows-6832d237cb.ttf", "fonts/fraunces-5847b622f5.woff2", "fonts/fraunces-7e74484902.woff2", "fonts/fraunces-e9521563d0.woff2", "fonts/inter-1be3448e29.woff2", "fonts/inter-3100e775e8.woff2", "fonts/inter-34b9c504ca.woff2", "fonts/inter-5c66f9e07e.woff2", "fonts/inter-6e9e020a25.woff2", "fonts/inter-71d5ee93cc.woff2", "fonts/inter-ca15706333.woff2", "fonts/orbitron-c25a9f9da5.woff2", "fonts/pressstart2p-3c7df3a15e.woff2", "fonts/pressstart2p-954380ff6f.woff2", "fonts/pressstart2p-afec86997f.woff2", "fonts/pressstart2p-c2a20dcb95.woff2", "fonts/pressstart2p-fb54a8f8c2.woff2", "i18n/src.js?v=b0d00469b0", "i18n/en.js?v=9f2aab61da", "i18n/fr.js?v=d423f2b50a", "i18n/es.js?v=fa7407304a", "i18n/de.js?v=4a03d8fbee", "i18n/it.js?v=88bb65b086", "i18n/pt.js?v=bf33ad1dc0", "i18n/ru.js?v=7c11d7ba06", "i18n/zh.js?v=1971f20171", "i18n/ar.js?v=6da5c62e8b", "i18n/hi.js?v=03df6e00cc", "i18n/tr.js?v=54ee6c3d5f", "i18n/id.js?v=feb2217f40", "i18n/ja.js?v=1d795ecb55", "welcome.jpg?v=10962bab20", "welcome-tall.jpg?v=702ed06528", "maker.jpg?v=e8401e3f08"].map(u => new URL(u, location).href));
const HOME = new URL("./", location).pathname;
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "no-cache" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE && k !== FILES && k !== "fpt-rest") await caches.delete(k);
  const files = await caches.open(FILES);
  for (const r of await files.keys()) if (!KEPT.has(r.url)) await files.delete(r);
  await self.clients.claim();
})()); });
// The end of a rest on an iPhone (src/js/rest-push.js, supabase/functions/push). Every push must show something, or iOS withdraws the permission.
// The text is the one the app put ready on this device, in its own language.
self.addEventListener("push", e => { e.waitUntil((async () => {
  let t = {};
  try { t = await (await (await caches.open("fpt-rest")).match("rest-note")).json(); } catch {}
  await self.registration.showNotification(t.title || "FPT", { body: t.body || "⏱ 0:00", tag: "fpt-rest", renotify: true, icon: "icon-192.png", badge: "badge-96.png" });
})()); });
self.addEventListener("notificationclick", e => {
  // a button of the training notification (set done, +30 s): hand it to the open app without bringing it forward
  if (e.action){
    const at = Date.now(), step = (e.notification.data || {}).step;
    e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(l => l.length ? l[0].postMessage({ fptWatch: { action: e.action, step, at } }) : self.clients.openWindow("./")));
    return;
  }
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(l => l.length ? l[0].focus() : self.clients.openWindow("./")));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (req.mode === "navigate"){
    if (url.pathname !== HOME && url.pathname !== HOME + "index.html") return;
    e.respondWith(caches.open(CACHE).then(c => c.match("./")).then(r => r || fetch(req)).catch(() => fetch(req)));
    return;
  }
  e.respondWith(caches.match(req).then(r => r || fetch(req).then(n => {
    if (n.ok && KEPT.has(url.href)){ const copy = n.clone(); caches.open(FILES).then(c => c.put(req, copy)); }
    return n;
  })));
});
