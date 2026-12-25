// Offline support. The app opens from the cache at once (also without network); a new version is fetched in
// the background as soon as this file changes, and the app offers to reload into it.
const CACHE = "fpt-20261225203843", FILES = "fpt-files";
const SHELL = ["./", "app.js?v=a224c65bb7", "manifest.webmanifest", "favicon-32.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png"];
// Fonts and languages: fetched when the page needs them, then kept (their names change when their content does).
const KEPT = new Set(["fonts/barlowcondensed-3787a5a419.woff2", "fonts/barlowcondensed-3ce6b38d56.woff2", "fonts/barlowcondensed-3e91132781.woff2", "fonts/barlowcondensed-41897978bd.woff2", "fonts/barlowcondensed-59b4810062.woff2", "fonts/barlowcondensed-62bb43f8f7.woff2", "fonts/barlowcondensed-6c554f2dec.woff2", "fonts/barlowcondensed-6ed202b930.woff2", "fonts/barlowcondensed-9d351bd922.woff2", "fonts/fraunces-5847b622f5.woff2", "fonts/fraunces-7e74484902.woff2", "fonts/fraunces-e9521563d0.woff2", "fonts/inter-1be3448e29.woff2", "fonts/inter-3100e775e8.woff2", "fonts/inter-34b9c504ca.woff2", "fonts/inter-5c66f9e07e.woff2", "fonts/inter-6e9e020a25.woff2", "fonts/inter-71d5ee93cc.woff2", "fonts/inter-ca15706333.woff2", "fonts/orbitron-c25a9f9da5.woff2", "fonts/pressstart2p-3c7df3a15e.woff2", "fonts/pressstart2p-954380ff6f.woff2", "fonts/pressstart2p-afec86997f.woff2", "fonts/pressstart2p-c2a20dcb95.woff2", "fonts/pressstart2p-fb54a8f8c2.woff2", "i18n/en.js?v=3a26881513", "i18n/fr.js?v=057418eaef", "i18n/es.js?v=43702ac2c6", "i18n/de.js?v=68e5bcbcc2", "i18n/it.js?v=095db911ab", "i18n/pt.js?v=26eb1cf659", "i18n/ru.js?v=30953be896", "i18n/zh.js?v=089f68815d", "i18n/ar.js?v=2947f74d30", "i18n/hi.js?v=4fe5de9ff8", "i18n/tr.js?v=df3b710878", "i18n/id.js?v=240ee5f17a", "i18n/ja.js?v=431d97a5ca", "welcome.jpg?v=10962bab20", "welcome-tall.jpg?v=702ed06528"].map(u => new URL(u, location).href));
const HOME = new URL("./", location).pathname;
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "no-cache" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE && k !== FILES) await caches.delete(k);
  const files = await caches.open(FILES);
  for (const r of await files.keys()) if (!KEPT.has(r.url)) await files.delete(r);
  await self.clients.claim();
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
