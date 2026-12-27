"""Build the stand-alone FPT web app (no Claude needed) from training-log.html and the css/ and js/ files it names.

Source lives in src/ (this folder, see appsource.py); the built site is written to the repository root,
which GitHub Pages serves. Run again after every change to the source:  py src/build.py

The page is split so it loads fast on a phone:
- index.html: markup, CSS and three small inline scripts (allowed by hash in the CSP, nothing else inline runs)
- app.js: the app itself (an external script, so the browser can keep it compiled between visits)
- i18n/<lang>.js: one file per language, loaded only when you use that language (Dutch needs none)
- fonts/: the fonts, served from here instead of Google (tools/fetch_fonts.py)
sw.js keeps all of it offline and serves the app from the cache, so it opens at once, also without network.
"""
import base64, hashlib, json, pathlib, shutil, time
from PIL import Image
import appsource

ROOT = pathlib.Path(__file__).parent      # src/: source page and logo
OUT = ROOT.parent                          # repository root: the published site
SB = "https://vcbyebuhmefyydevjsur.supabase.co"
# The app's own domain. Empty: GitHub's address (europ3000.github.io/fpt). Set it once the domain is registered and
# its DNS points to GitHub Pages: the build then writes CNAME and GitHub serves the site there (the old address redirects).
DOMAIN = "fptfit.app"
# Where the app is moving to: the old address shows "FPT heeft een nieuw adres" as soon as that address serves FPT.
MOVE_TO = "https://fptfit.app/"
short_hash = lambda text: hashlib.sha256(text.encode("utf-8")).hexdigest()[:10]
csp_hash = lambda js: "'sha256-" + base64.b64encode(hashlib.sha256(js.encode("utf-8")).digest()).decode() + "'"

# The page as one file: styles, translations and the app script inline (appsource.py), then split up again below.
page = appsource.assemble()
page = page.replace('<meta name="claude:viewport-fit-sides" content="cover">\n', "")

# Fonts: from this site instead of fonts.googleapis.com.
font_links = [l for l in page.splitlines(True) if "fonts.googleapis.com" in l or "fonts.gstatic.com" in l]
assert len(font_links) == 3, "expected the two preconnects and the Google Fonts stylesheet"
for l in font_links: page = page.replace(l, "")
fonts_css = "".join((ROOT / "fonts" / f).read_text(encoding="utf-8").strip() for f in ("fonts.css", "arrows.css"))   # arrows.css: tools/make_arrow_font.py
(OUT / "fonts").mkdir(exist_ok=True)
font_files = sorted(p.name for p in (ROOT / "fonts").iterdir() if p.suffix in (".woff2", ".ttf"))
for old in [p for p in (OUT / "fonts").iterdir() if p.suffix in (".woff2", ".ttf")]:
    if old.name not in font_files: old.unlink()
for name in font_files: shutil.copyfile(ROOT / "fonts" / name, OUT / "fonts" / name)

# Translations: out of the page, one file per language.
start = '<script id="i18n-data">window.FPT_I18N = '
a = page.index(start); b = page.index("</script>", a)
i18n = json.loads(page[a + len(start):b].strip().rstrip(";"))
page = page[:a] + page[b + len("</script>"):]
(OUT / "i18n").mkdir(exist_ok=True)
lang_files = {}
# The Dutch strings (the keys of every language) are a file of their own: src.js. A language only holds its own column. The two belong together, so a
# language's address also changes when the Dutch list does.
def i18n_file(name, data, seed=""):
    js = "Object.assign(window.FPT_I18N, " + json.dumps({name: data}, ensure_ascii=False, separators=(",", ":")) + ");\n"
    (OUT / "i18n" / f"{name}.js").write_text(js, encoding="utf-8")
    return f"i18n/{name}.js?v={short_hash(seed + js)}"
i18n_src = i18n_file("src", i18n["src"])
for L in i18n["langs"]: lang_files[L] = i18n_file(L, i18n[L], i18n_src)

# The app's script: the last <script> of the page, as its own file.
a = page.rindex("<script>"); b = page.rindex("</script>")
app_js = page[a + len("<script>"):b].strip("\n") + "\n"
page = page[:a] + page[b + len("</script>"):]
(OUT / "app.js").write_text(app_js, encoding="utf-8")
app_src = f"app.js?v={short_hash(app_js)}"

head_end = page.index("<style>")
head_part, body_part = page[:head_end], page[head_end:]
style_end = body_part.index("</style>") + len("</style>")
style, body = body_part[:style_end], body_part[style_end:]
theme_js = head_part[head_part.index("<script>") + len("<script>"):head_part.index("</script>")]

boot_js = """window.FPT_STANDALONE = true;%s
window.FPT_I18N = %s;
window.FPT_I18N_FILES = %s;
window.FPT_I18N_SRC = %s;
(() => {
  // Not inside someone else's page (clickjacking): break out, or show nothing.
  if (top !== self){ try { top.location.replace(location.href); } catch {} document.documentElement.style.display = "none"; }
  // iPhone and iPad zoom into every field with text under 16px; maximum-scale stops that (pinch zoom keeps working there).
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)){ const v = document.querySelector('meta[name="viewport"]'); v.content += ",maximum-scale=1"; }
  // The browser may offer installing before the app runs: keep that offer for the Installeren button.
  addEventListener("beforeinstallprompt", e => { window.FPT_INSTALL = e; });
  // Your language (or, on a first visit, the one of your device) is fetched now, alongside the app.
  let l = ""; try { l = JSON.parse(localStorage.getItem("ppl.lang")) || ""; } catch {}
  if (!l) l = (navigator.languages || [navigator.language || ""]).map(x => String(x).slice(0, 2).toLowerCase()).find(x => x === "nl" || FPT_I18N_FILES[x]) || "nl";
  window.FPT_LANG_FILE = FPT_I18N_FILES[l] || "";
  if (FPT_LANG_FILE) [FPT_I18N_SRC, FPT_LANG_FILE].forEach(href => { const k = document.createElement("link"); k.rel = "preload"; k.as = "script"; k.href = href; document.head.appendChild(k); });
})();""" % (("\nwindow.FPT_HOME = %s;" % json.dumps(f"https://{DOMAIN}/") if DOMAIN else "") + ("\nwindow.FPT_MOVE_TO = %s;" % json.dumps(MOVE_TO) if MOVE_TO else ""),
              json.dumps({"langs": i18n["langs"]}), json.dumps(lang_files), json.dumps(i18n_src))
# At the end of the page: the language (if any) and then the app, in that order.
load_js = """[window.FPT_LANG_FILE && window.FPT_I18N_SRC, window.FPT_LANG_FILE, %s].forEach(src => { if (!src) return; const s = document.createElement("script"); s.src = src; s.async = false; document.body.appendChild(s); });""" % json.dumps(app_src)

# The native apps (native/, Capacitor) load this same index.html from https://localhost (Android) or capacitor://localhost
# (iOS): 'self' is that origin there, and the Capacitor bridge is injected by the app shell itself, outside this policy.
# So nothing extra is allowed here for them. sw.js is not copied into the apps and the page does not register it there.
csp = "; ".join([
    "default-src 'self'",
    "script-src 'self' " + " ".join(csp_hash(js) for js in (theme_js, boot_js, load_js)),
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self'",
    "img-src 'self' data: blob:",
    "media-src 'self' data: blob:",
    f"connect-src 'self' {SB} https://intervals.icu" + (" " + MOVE_TO.rstrip("/") if MOVE_TO else ""),
    "worker-src 'self'",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
])

# The preview of a link in WhatsApp, Instagram, Facebook etc. (tools/make_share_image.py draws the picture). Those apps
# read no script and ignore the #… of a share link, so one preview serves every link.
SITE = f"https://{DOMAIN}/" if DOMAIN else "https://europ3000.github.io/fpt/"
TITLE = "Fitness Progress Tracker"
DESCRIPTION = "Fitness Progress Tracker: schema's, voorstellen voor gewicht en reps, rusttimer en je vooruitgang."
share = (ROOT / "img" / "share.jpg").read_bytes()
(OUT / "share.jpg").write_bytes(share)
share_w, share_h = Image.open(ROOT / "img" / "share.jpg").size
share_url = f"{SITE}share.jpg?v={hashlib.sha256(share).hexdigest()[:10]}"
share_alt = f"{TITLE}: twee sporters geven elkaar een high five op de looppiste, met het FPT-logo."
social = "\n".join([f'<link rel="canonical" href="{SITE}">'] + [f'<meta property="og:{k}" content="{v}">' for k, v in [
    ("type", "website"), ("site_name", TITLE), ("title", TITLE), ("description", DESCRIPTION), ("url", SITE),
    ("image", share_url), ("image:type", "image/jpeg"), ("image:width", share_w), ("image:height", share_h), ("image:alt", share_alt)]]
    + ['<meta name="twitter:card" content="summary_large_image">'])

html = f"""<!doctype html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="{csp}">
<meta name="referrer" content="no-referrer">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#16a34a">
<meta name="format-detection" content="telephone=no">
<meta name="description" content="{DESCRIPTION}">
{social}
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" sizes="32x32" href="favicon-32.png">
<link rel="icon" type="image/png" sizes="192x192" href="icon-192.png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="FPT">
<meta name="application-name" content="FPT">
<link rel="preload" as="script" href="{app_src}">
<script>{boot_js}</script>
{head_part.strip()}
<style>{fonts_css}</style>
<style>:root{{color-scheme:light;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}}body{{margin:0}}img{{max-width:100%}}[hidden]{{display:none!important}}</style>
{style}
</head>
<body>
{body.strip()}
<script>{load_js}</script>
</body>
</html>
"""
(OUT / "index.html").write_text(html, encoding="utf-8")

manifest = {
    "id": "/",
    "name": "Fitness Progress Tracker",
    "short_name": "FPT",
    "description": "Schema's, voorstellen voor gewicht en reps, rusttimer en je vooruitgang.",
    "start_url": "./",
    "scope": "./",
    "display": "standalone",
    "background_color": "#15803d",
    "theme_color": "#16a34a",
    "lang": "nl",
    "dir": "ltr",
    "categories": ["health", "fitness", "sports"],
    "prefer_related_applications": False,
    "shortcuts": [
        {"name": "Training starten", "short_name": "Training", "description": "Open je training van vandaag", "url": "./?tab=train", "icons": [{"src": "icon-192.png", "sizes": "192x192", "type": "image/png"}]},
        {"name": "Vandaag", "short_name": "Vandaag", "description": "Je volgende training en tip", "url": "./?tab=today", "icons": [{"src": "icon-192.png", "sizes": "192x192", "type": "image/png"}]},
        {"name": "Voortgang", "short_name": "Voortgang", "description": "Sets per spiergroep en records", "url": "./?tab=stats", "icons": [{"src": "icon-192.png", "sizes": "192x192", "type": "image/png"}]},
        {"name": "Planning", "short_name": "Planning", "description": "Kalender en schema", "url": "./?tab=plan", "icons": [{"src": "icon-192.png", "sizes": "192x192", "type": "image/png"}]}
    ],
    "icons": [
        {"src": "icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"},
        {"src": "icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"},
        {"src": "icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}
    ]
}
# Screenshots (tools/screenshots.py) give the richer install window in Chrome and Edge, on phones and on PCs,
# and are the store screenshots. "wide" in the name: PC (16:9), otherwise phone (9:16).
LABELS = {"screenshot-phone.png": "Vandaag: je volgende training, tip en week", "screenshot-phone-2.png": "Training: voorstel voor gewicht en reps",
          "screenshot-phone-3.png": "Voortgang: je grafieken per oefening", "screenshot-wide.png": "Voortgang op een pc", "screenshot-wide-2.png": "Training op een pc"}
for old in OUT.glob("screenshot-*.png"): old.unlink()
for shot in sorted((ROOT / "screenshots").glob("screenshot-*.png"), key=lambda p: p.stem):
    shutil.copyfile(shot, OUT / shot.name)
    w, h = Image.open(shot).size
    manifest.setdefault("screenshots", []).append({"src": shot.name, "sizes": f"{w}x{h}", "type": "image/png",
        "form_factor": "wide" if "wide" in shot.name else "narrow", "label": LABELS.get(shot.name, "FPT")})
(OUT / "manifest.webmanifest").write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")

# Round badge (made by tools/make_icons.py): round for "any", full-bleed for maskable launchers and iOS.
icons = ROOT / "icons"
round_logo = Image.open(icons / "fpt-round.png").convert("RGBA")
for size, name in [(32, "favicon-32.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
    round_logo.resize((size, size), Image.LANCZOS).save(OUT / name, optimize=True)
Image.open(icons / "fpt-maskable.png").convert("RGBA").resize((512, 512), Image.LANCZOS).save(OUT / "icon-maskable-512.png", optimize=True)
Image.open(icons / "fpt-apple.png").convert("RGB").resize((180, 180), Image.LANCZOS).save(OUT / "apple-touch-icon.png", optimize=True)

# The sign in Android's status bar: Android only takes the shape and makes it white, so the round logo became a white ball.
# The same dumbbell as the native app (native/android/.../drawable/ic_stat_fpt.xml, a 24 x 24 grid) on a transparent ground.
bell = Image.new("RGBA", (96, 96), (255, 255, 255, 0))
for x, y, w, h in [(2, 10, 2, 4), (5, 7, 3, 10), (9, 11, 6, 2), (16, 7, 3, 10), (20, 10, 2, 4)]:
    bell.paste((255, 255, 255, 255), (x * 4, y * 4, (x + w) * 4, (y + h) * 4))
bell.save(OUT / "badge-96.png", optimize=True)

# The photos behind the tour (src/css/welcome.css) and of the maker (src/css/pages.css): at the root, with their hash, kept offline once seen.
page_path = OUT / "index.html"
page_text = page_path.read_text(encoding="utf-8")
photo_srcs = []
for name in ("welcome.jpg", "welcome-tall.jpg", "maker.jpg"):
    photo = (ROOT / "img" / name).read_bytes()
    src = f"{name}?v={hashlib.sha256(photo).hexdigest()[:10]}"
    (OUT / name).write_bytes(photo)
    assert page_text.count(f"url({name})") == 1, "each photo sits in the css once"
    page_text = page_text.replace(f"url({name})", f"url({src})")
    photo_srcs.append(src)
page_path.write_text(page_text, encoding="utf-8")

# The privacy policy (stores require a URL for it): a page of its own, no scripts.
shutil.copyfile(ROOT / "privacy.html", OUT / "privacy.html")
shutil.copyfile(ROOT / "terms.html", OUT / "terms.html")
# Account deletion on the web (Google Play wants a URL that works without the app).
shutil.copyfile(ROOT / "delete-account.html", OUT / "delete-account.html")
# Instructions for the closed test on Google Play (sent to testers as one link).
shutil.copyfile(ROOT / "testen.html", OUT / "testen.html")

# For search engines: everything that is published may be read.
(OUT / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {SITE}sitemap.xml\n", encoding="utf-8")
pages = "".join(f"  <url><loc>{SITE}{p}</loc></url>\n" for p in ("", "privacy.html", "terms.html", "delete-account.html"))
(OUT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + pages + "</urlset>\n", encoding="utf-8")

# Own domain for GitHub Pages; the Play Store check (Digital Asset Links) must sit at the root of that domain.
if DOMAIN: (OUT / "CNAME").write_text(DOMAIN + "\n", encoding="utf-8")
elif (OUT / "CNAME").exists(): (OUT / "CNAME").unlink()
if (ROOT / "store" / "assetlinks.json").exists():
    (OUT / ".well-known").mkdir(exist_ok=True)
    shutil.copyfile(ROOT / "store" / "assetlinks.json", OUT / ".well-known" / "assetlinks.json")

version = time.strftime("%Y%m%d%H%M%S")
shell = ["./", app_src, "manifest.webmanifest", "favicon-32.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png", "badge-96.png"]
kept = [f"fonts/{n}" for n in font_files] + [i18n_src] + list(lang_files.values()) + photo_srcs
sw = """// Offline support. The app opens from the cache at once (also without network); a new version is fetched in
// the background as soon as this file changes, and the app offers to reload into it.
const CACHE = "fpt-%s", FILES = "fpt-files";
const SHELL = %s;
// Fonts and languages: fetched when the page needs them, then kept (their names change when their content does).
const KEPT = new Set(%s.map(u => new URL(u, location).href));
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
""" % (version, json.dumps(shell), json.dumps(kept))
(OUT / "sw.js").write_text(sw, encoding="utf-8")
print("built", OUT, "version", version, "| index.html", (OUT / "index.html").stat().st_size // 1024, "KB, app.js", (OUT / "app.js").stat().st_size // 1024, "KB")
