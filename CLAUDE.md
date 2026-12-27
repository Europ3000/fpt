# FPT – Fitness Progress Tracker

Phone-first training app (Dutch source text, translated in the page to 13 more languages).

Naming: write "Fitness Progress Tracker" in full wherever there is room and it does not get in the way (headings, footers of share
pictures, share messages, pages); "FPT" where space is short (under the icon, running text). Every logo carries the red FPT
(except the one-colour notification icon).

- The app's source (no bundler, no modules system; `src/appsource.py` explains it):
  - `src/training-log.html`: the page itself (head, markup) and, in load order, `<link>` tags for `src/css/*.css`,
    `<script src="i18n/i18n-data.js">` (the translation table) and `<script src>` tags for `src/js/*.js`.
  - `src/css/`: base, workout, analytics, pages, welcome, demo, keypad, the four styles (`style-*.css`), phones.
  - `src/js/`: ~50 files of 30–1000 lines, one subject each (sync, logbook, schemes-ui, exercise-cards, rest-timer,
    calendar, body, share-story, goals, cardio, demo-*, account, strava, intervals, csv-import, startup…). They
    form ONE script: `build.py` puts them one after the other in `app.js`, so top-level functions, `let` and `const`
    are shared by all files, and the order of the tags in `training-log.html` is the order they run in. Top-level
    code (event wiring, `connectStore()` at the end of `startup.js`) may only use what earlier files defined.
    A new file: add its `<script src="js/….js"></script>` line in the right place.
  - `appsource.assemble()` puts it all back together as one page; `build.py`, `extract_strings.py` and the tests read it
    that way. Error reports say `app.js:<line>`: `py src/appsource.py <line>` names the file and line in `src/js/`.
- `py src/build.py` (or `python src/build.py`) builds the stand-alone PWA into the repo root. GitHub Pages
  serves the root at https://fptfit.app/ (own domain, `CNAME`; the old https://europ3000.github.io/fpt/
  redirects there). The build splits the page so it loads fast:
  `index.html` (markup + CSS), `app.js` (the main script), `i18n/<lang>.js` (one per language, loaded only
  when used; Dutch needs none), `fonts/` (self-hosted, from `src/fonts/`), `sw.js`, `manifest.webmanifest`
  and the icons. Files are referenced as `app.js?v=<hash>`, so a changed file gets a new URL.
- `sw.js` serves the app from its cache (instant start, works offline). A new build changes `sw.js`; the new
  version installs in the background and the app shows "Er is een nieuwe versie van FPT. Vernieuwen".
  When testing locally, reload twice (or use DevTools → Application → Update on reload).
- CSP: no `'unsafe-inline'` for scripts. Only the three inline scripts written by `build.py` run (by hash).
  Never add `onclick="…"`-style attributes or new inline `<script>` blocks; use `.onclick = …` /
  `addEventListener` in the main script.
- Fonts: `py src/tools/fetch_fonts.py` downloads the Google Fonts named in the `<link>` of
  `training-log.html` into `src/fonts/` (run again after changing that link).
- The small arrows ▾ ▸ ▴ ◂ and ↶ come from an own font of 1 KB (`py src/tools/make_arrow_font.py` → `src/fonts/arrows.css`), added to the four text fonts:
  an iPhone draws its own so small that you hardly see them. A new sign of that kind: add it there.
- iPhone: the sound stops ("interrupted") when another app comes in front; `beep` switches it on again first (`tests/beep.test.js`). Tested on an iPhone 14 (iOS 27)
  on 2026-12-26, in Safari and from the home screen. From the home screen iOS freezes the page as soon as you leave it: the rest notification then only came
  when FPT was opened again, so `tickRest` stays silent when the rest ended more than 5 s ago. In time goes through web push, see below.
- Install as an app: Chrome/Edge/Samsung Internet (Android, Windows, macOS, Linux, ChromeOS) via the
  Installeren button in Instellingen (`beforeinstallprompt`); iPhone/iPad via Safari → Zet op beginscherm;
  Mac Safari via Archief → Voeg toe aan Dock. On PC the column is 720 px wide and the mouse wheel scrolls
  the sideways rows.
- Commit the source and the built files together and push to `main`.
- The claude.ai artifact https://claude.ai/artifact/YALR6JNP2gzcr65ixxeyfA is retired (since 2026-10-23):
  its last version only points to the app. Do not republish it; work on the GitHub app only.

## Own domain: fptfit.app (live since 2026-10-26)

- `build.py`: `DOMAIN` (empty = europ3000.github.io/fpt) and `MOVE_TO = "https://fptfit.app/"`. With `DOMAIN`
  set the build writes `CNAME`, sets `window.FPT_HOME` (used for share links and the story images:
  `APP_HOME` / `APP_HOST`), and GitHub redirects the old address.
- The old address shows "FPT heeft een nieuw adres" (`#moveCard`) once `MOVE_TO` serves FPT (its manifest, read
  with CORS, so a registrar's parking page does not count). "Verhuizen met je gegevens" opens
  `fptfit.app/#move=<packed back-up>`; the new address asks before `restoreItems` takes it over. Only `ppl.*`
  keys travel; the login does not (log in again, the sync then unites both copies).
- Old devices keep the old app from their service-worker cache after the redirect (a redirected `sw.js` cannot
  update), which is what keeps the move card working there.
- Store packages: Android package name `app.fptfit`; `src/store/assetlinks.json` (when present) is published
  as `/.well-known/assetlinks.json` (`_config.yml` includes `.well-known`).

## Account and sync (Supabase)

- The stand-alone app (`window.FPT_STANDALONE`) syncs with Supabase project
  https://vcbyebuhmefyydevjsur.supabase.co (EU). The publishable key in the source is public by design; row
  level security keeps each user to their own rows.
- Login methods: email + password (`Wachtwoord vergeten?` mails a recovery link, then `sbNewPass` asks for a new
  one) and email link are always shown. Google, Facebook (`SB_SOCIAL`) and passkeys only show once
  `/auth/v1/settings` says they are on, so switching one on in the Supabase dashboard (Authentication →
  Providers / Passkeys) is enough. Passkeys need Relying Party ID `fptfit.app`, are added after logging in
  (Instellingen → Account en gegevens → Passkey toevoegen) and call the `passkeys/*` REST paths directly; supabase-js still
  marks that API experimental.
- Account mails go out through Resend (custom SMTP in Supabase: Authentication → Emails; sender `noreply@mail.fptfit.app`, domain
  `mail.fptfit.app` with its DNS records at Cloudflare, a send-only API key as password). Limit: 30 an hour in Supabase
  (Rate Limits), 100 a day on the free Resend plan.
- Staying logged in: the session stays in `localStorage` (`fpt.sb`) until you press Uitloggen. `sbToken` only ends it
  when Supabase says the login is gone (`SB_GONE`), never on a lost connection or a server error. A refresh token
  works once, so `sbRefresh` runs one refresh at a time over all tabs (Web Locks).
- One table `public.fpt_store (user_id, key, value jsonb)`, created by `supabase/schema.sql`. Keys:
  `records`, `prefs`, `layout`, `log/sessions/<date>`. The sync code (`connectStore`, `sbDoc`) uses the
  same document API as the old claude.ai store, so the merge logic is shared.
- Supabase hands out at most 1000 rows per question: `sbRows` reads page by page (500, after the last key). A sync first fetches only the versions (`updated_at`) of the
  training days and compares them with `synced.at`; only days that changed are downloaded.
- Storage full: `lsSet` keeps what did not fit in `lsFull` (tried again when you come back, part of the back-up) and shows `#fullCard`. While something waits there,
  `saveSynced` writes nothing: a common copy newer than your data would delete your last sets from the account after a restart. Use `lsSet` for every `ppl.*` key.
- `build.py` adds the Supabase URL to the CSP `connect-src`.
- PKCE (`account.js`): every login that leaves the app (otp, recover, resend, signup, Google) sends a `code_challenge` (`sbChallenge`); the
  verifiers stay on the device in `fpt.sbPkce` (the last 4, one day: `{v, at, type, mail}`). `sbReadLink` reads the address, `sbFromLink` acts:
  `?code=…` → `sbExchange` tries the verifiers (a wrong one does not use up the code); without one only a card in Account en gegevens (`sbPend`).
  A code with a `state` is Strava's. Supabase counts a code's 5 minutes for signup and recovery from the request, not from the tap, so
  the mails must not rely on `?code=`: they hold the code to type plus `https://fptfit.app/#token_hash=…&type=…` (`supabase/mail/`, to be pasted
  into the dashboard by hand; keep both in step). `sbVerifyLink` redeems that on any device; not asked for here → first "Hier inloggen?"
  (redeeming uses up the code in the same mail). Another address than the one asked for, or an old `#access_token=` link, always asks
  "Inloggen als …?" (stops someone slipping you their own session). Tests: `tests/login.test.js`.
- Strava's OAuth `state` is random and checked (`fpt.stravaState`).
- Deleting an account (Google Play requires it): Instellingen → Account en gegevens → Account verwijderen calls the Edge
  Function `supabase/functions/account` (`deleteAccount`): Strava deauthorize, rows in `fpt_links`/`fpt_store`, then
  `auth.admin.deleteUser`. Local data stays; `wipeDevice` (Account en gegevens → Wissen) removes all `ppl.*`/`fpt.*`.
- Privacy policy: `src/privacy.html` (Dutch + English, no scripts), copied to https://fptfit.app/privacy.html; linked
  under Account en gegevens. Contact privacy@fptfit.app (mail forwarding at the registrar). Keep it in line with what the
  app stores when you add features.
- `supabase/limits.sql` (run again after a change): key/value size limits, at most 20 000 rows and 40 MB per user. The 40 MB cap was added 2026-12-25.
- The Strava function only answers the app's own origin (`https://europ3000.github.io`; optional secret
  `FPT_ORIGINS` to add more, comma-separated). Redeploy it after changing `index.ts`.
- In the Supabase dashboard: Authentication → URL Configuration, Site URL and the only redirect URL
  `https://fptfit.app/`; keep `https://europ3000.github.io/fpt/` as an extra redirect URL for old devices.
- Linked apps (Delen → Gekoppelde apps): Strava runs through the Edge Function
  `supabase/functions/strava` (secrets STRAVA_CLIENT_ID / STRAVA_CLIENT_SECRET, "Verify JWT" off) and the
  table `fpt_links` from `supabase/links.sql` (RLS on, no policies: only the function reaches it). The app
  only keeps `prefs.links.strava = {name, auto, sent, read, pull, got, from}`. Strava works both ways: the
  function's `activities` action (scope `activity:read_all`) hands back new activities, and `stravaPull`
  puts each one in the log as a cardio entry (`src`, `sid`, plus `hrmax`, `elev`, `cad`, `name`, `dev`) under
  the matching cardio scheme day (a run under Lopen). Since June 2026 a Strava API app needs a paid Strava
  subscription; the function and `fpt_links` are deployed, the secrets are not set yet.
- Garmin Connect needs partner approval from Garmin, so Garmin activities come in via intervals.icu (free,
  official Garmin partner): `icuPull` calls the intervals.icu API straight from the browser (CORS allowed;
  `build.py` adds it to `connect-src`) with the user's own API key in `prefs.links.intervals = {id, key, name,
  got, from, pull}`. Activities that intervals.icu got from Strava come back as stubs and are skipped.
  One-off: a .fit/.tcx/.gpx/.zip file (`importFile`). Health Connect (Samsung Health) and Apple Health need
  the native apps (see Native apps).

## Native apps (Capacitor, `native/`)

- `native/` wraps the built web app (repo root) as an Android and an iOS app: app id `app.fptfit`, name FPT,
  Capacitor 8. The apps load the files from the device (`native/www`, not committed), not from fptfit.app, so a web
  change only reaches them through a new build and a store update. `native/README.md` (Dutch) has the status, the
  owner's to-do list (Supabase, Play Console, Apple, signing keys) and the known gaps.
- Build steps (Node 22+; once `npm install` in `native/`):
  1. `py src/build.py` in the repo root.
  2. `cd native` and `npm run sync` (`scripts/copy-web.mjs` copies the web files to `native/www`, then `cap sync`).
  3. Android: `npm run apk` (needs a JDK 21 and the Android SDK, e.g. from Android Studio) writes
     `native/android/app/build/outputs/apk/debug/app-debug.apk`. iOS: only on a Mac, `npm run open:ios`, then in Xcode
     set the Team and add the HealthKit capability.
  The debug APK builds (JDK 21, SDK platform 36) and runs on a Galaxy S26 Ultra (2026-12-26; `gradlew assembleDebug -PfptTest` gives `app.fptfit.test`, next to the app from Play); the iOS project was generated on
  Windows and never built. On the owner's PC the JDK and SDK are in `%LOCALAPPDATA%\Android` (`jdk-21…`, `Sdk`): set
  `JAVA_HOME` and `ANDROID_HOME` to them before `npm run apk`.
- Release builds go through R8 (Play Console: DEX-codeoptimalisatie; Google asks for at least 25% from 2027-02-15, FPT has about 87%), with optimized
  resource shrinking (`gradle.properties`) and `-repackageclasses` (`proguard-rules.pro`). A resource looked up by name (`getIdentifier`) must be in
  `res/raw/keep.xml`, or R8 removes it. Debug builds skip R8, so they do not show such a mistake.
- In the app's source everything native sits behind `NATIVE` (`src/js/core.js`: `window.Capacitor.isNativePlatform()`; a website
  never has it). Plugins are called through the bridge, `capCall("LocalNotifications", "schedule", {...})` =
  `Capacitor.nativePromise`, and `capOn` for events: no bundler, no new script, so the CSP stays as it is.
- Phone bars: `barColour` (`settings-recovery.js`) makes the strip with the clock and the bar at the bottom follow FPT's style and theme: `theme-color` and
  `color-scheme` in the browser; in the app the icon shade (`SystemBars.setStyle`) and, for Android versions that do not draw behind the bars, the colours
  (own plugin `FptBars`, `BarsPlugin.java`). A new style needs `--paper` and `--card` (and `--bar` when the top edge differs); nothing else.
- Rest notification: `restPlan` schedules a local notification for `restEnd` at the start of each rest (and at +30 s),
  `restUnplan` cancels it when you stop the rest or are looking at the app in its last second. Android delivers on the
  second only with "Wekkers en herinneringen" allowed (`restExact`, `SCHEDULE_EXACT_ALARM`); the setting offers that.
- Watch (`src/js/watch.js`, Training → Opties → Melding na je rust → + Horloge, `ppl.restWatch`): one notification follows the training
  (rest, next set, buttons "Set gedaan" / "+30 s" / "Rust stoppen" / "Andere reps"); phones mirror it to a Wear OS or Apple Watch, there is
  no watch app. `watchSteps` lists the sets still to come, `watchPush` sends them after every change, `watchDone` logs a tap (`step.total`
  guards against double taps). Android: own plugin `FptRest` (`RestPlugin`/`RestNote`/`RestReceiver.java`), which handles taps with the page
  frozen and keeps them until `watchDrain`; the notification must not be `ongoing` (Android does not send those to a watch). iOS: local
  notification with actions; only reaches the watch with the iPhone locked, so `keepAwake` is off there. Website: service worker
  notification with actions, needs the page alive. Tried on an Android phone, not on a watch yet. Tests: `tests/watch.test.js`.
- Health Connect (Android) and Apple Health (iOS) through `@capgo/capacitor-health`, reading only: `healthLink` asks
  access, `healthPull` puts weight in `prefs.body` and workouts through `healthActivity` into `importActivity(a, "health")`, with average
  and highest heart rate from `healthHeart` (`queryAggregated` over the workout; `ppl.health.hr` = already asked). The plugin
  cannot write a workout (only single samples), so our own `FptHealth` (`HealthWritePlugin.kt`, Kotlin, Android only) does:
  `healthSend` after Einde training, start and end only, when `ppl.health.write` is on and the scheme is strength work
  (`HEALTH_WRITE`). Apple Health is not written. Tests: `tests/health.test.js`.
  The link is per device (`ppl.health = {on, from, got, wAt}`). `AndroidManifest.xml` removes every health permission
  of the plugin except reading weight, exercise, distance, active calories and heart rate; add one there before using it.
- Login back into the app: `sbBack` and the Google button ask Supabase for `redirect_to=app.fptfit://login`
  (must be in the dashboard's Redirect URLs); Google opens in the phone's browser (`@capacitor/browser`). `nativeUrl`
  hands that link (`?code=…`, worthless to another app on that scheme) to `sbFromLink`, and also takes `https://fptfit.app/#token_hash=…`/`#share=…`/`#move=…` (Android app links, verified by
  `src/store/assetlinks.json` when the build is signed with a listed key).
- Not in the native app: the service worker (`sw.js` is not copied and not registered), the move card, the install
  row and passkeys. The Edge Functions `account` and `strava` also accept the origins `https://localhost` (Android)
  and `capacitor://localhost` (iOS): redeploy them after changing `index.ts`.
- `py native/scripts/icons.py` redraws the app icons and splash screens from `src/icons/`. `_config.yml` keeps
  `native/` off GitHub Pages.

## Loopgegevens (`src/js/run-data.js`)

- A run gets `c.dyn` (times, grade-adjusted pace, power, cadence, running dynamics, training load, performance condition…) and `c.g` (graphs of
  at most 90 points, as strings) in its cardio entry; the fields are listed at the top of the file. Objects and strings, no arrays (sync). No positions.
- Every source fills `a.run` (its own values) and `a.rec` (samples); `withRunData` turns those into `dyn`/`g` and only fills what is missing, so a run
  that was already in the log is completed. intervals.icu: `icuRun` takes the fields of the list, `icuFiles` then reads the original Garmin file once
  per run (`dyn.f`), also for runs of the last two weeks that were already in the log. Strava: the function sends `streams` (redeploy needed).
- FIT: record field 90 (performance condition, 100 = 0) is not in Garmin's documentation. Garmin's "impact load" (Belasting in km) has no known field
  and is not read. Health Connect / Apple Health give none of this.
- Used in: the log and Training (`runDetail`), Data → Overzicht → Cardio (`runFormHtml`), `runFitness` (grade-adjusted pace) and `runCoach`
  (performance condition of −5 or lower: no "Je mag meer doen"). Tests: `tests/rundata.test.js` (made-up .fit file, not a real export).

## Import, rest notification, heatmap

- Instellingen → Account en gegevens → Uit een andere app (`importCsv`): the csv export of Hevy, Strong, FitNotes or JEFIT.
  `csvSets` finds the columns by header name, `importName` maps names such as `Bench Press (Barbell)` to FPT's own
  exercises (`IMPORT_ALIAS`), warm-up sets are skipped, and an exercise that is already in the log on that day stays
  untouched (so importing twice adds nothing). The JEFIT reader is written from the documented format, not tested
  with a real export.
- Training → Opties → Melding na je rust (`ppl.restNote`, per device): `restNotify` shows a notification through the service
  worker when the rest ends while the page is hidden. A frozen page stays silent, so an iPhone gets it from a server.
- Rest notification on iPhone (`src/js/rest-push.js`, only iOS from the home screen, no login): `pushPlan(end)` tells the Edge Function
  `supabase/functions/push` the push address and the end (0 = Stop); one request at a time, the latest wish wins. `supabase/push.sql`: table `fpt_push`
  and a pg_cron job every 10 s that calls the function (`due`) only when a rest ends within 15 s; the function waits the last seconds and sends only if
  it could still delete the row with that same end. (Free plan: a function lives 150 s at most, so it cannot wait out a whole rest.) The text never leaves the
  device: cache `fpt-rest`, read by the `push` handler in `sw.js` (`build.py`), which must always show something or iOS withdraws the permission.
  Secrets `VAPID_PUBLIC`/`VAPID_PRIVATE` from `node src/tools/vapid_keys.mjs`; "Verify JWT" off. Until the function answers, `restHelp` says it cannot be done.
  `index.ts` holds plain JavaScript without imports: `tests/push.test.js` runs it. Not tried on a real iPhone or a real database yet (2026-12-26).
- `renderHeat`: one square per day of the past year above the calendar (Planning).
- Weekplanning → Vast schema per dag (`prefs.weekMap = {n, start, s}`): per weekday a scheme day (`"ppl:0"`), the next day
  of a scheme (`"core:n"`) or the next training (`"*"`), in a cycle of 1–4 weeks (`start` = Monday of week 1, `wmWeek`).
  `s` is an object keyed `"week.weekday"` (not arrays) so the sync merges each day apart. `plannedSessions` reads it,
  `wmSync` keeps `planDays`/`daysPerWeek` in step; without `weekMap` the old `planDays` rotation applies.
  Tests: `tests/weekmap.test.js`.

- Lichaam → ↻ (`#bcSync`) is always shown: linked, `bodySync(true)` fetches the whole intervals.icu history; not
  linked, it opens Gewicht ingeven, where `pickWeightFile` loads Garmin Connect's weight csv (`garminWeights`; a date
  line with the weigh-ins under it). Written from the documented format, not tested with a real export.
  Tests: `tests/weightfile.test.js`.

## Kinetherapie (blessures in fases)

- Not offered to anyone new since 2026-12-27 (`KINE_ON = false` in `core.js`): programs per injury come close to a medical device (EU rules), no
  physiotherapist checked them, and Google Play counts them as a medical app (organisation account). Lists, exercises to pick, texts, tour and examples leave
  them out; pain gives advice to see a doctor. New text or a new place that names rehab: put it behind `KINE_ON`.
- Who already follows a program on the website or iPhone keeps it (`KINE_KEEP`): `kineMine` shows it under Schema when it is active, started (`prefs.kine`), in the week plan
  or in the log. The Android app never loads the programs: a day with one from the sync counts as rest (`wmGet`). Nothing is removed from `prefs`.
- How to switch it back on: `src/store/listing.md`. Tests: `tests/kine-off.test.js`; `loadApp({ kine: true })` runs the app with `KINE_ON` on.
- `src/js/kine-data.js`: the exercises (`KINE_EX`), the programs per injury (`kineScheme(id, region, name, note, options, phases)`),
  the goals (`KINE_GOALS`, stored by key: never rename a key) and the "see a doctor" signs (`KINE_FLAGS`). A phase is a scheme day with
  `from`/`to` in weeks since the injury. `op` = surgery, fracture or tear: healing time counts too.
- `src/js/kine-phases.js`: the phase card in Training (`renderKine`, `src/css/kine.css`). `kineStatus` decides: goals reached or usual time
  over → next phase offered; goals reached too early with `op` → wait for the date (or "Mijn kinesitherapeut is akkoord"); pain 6+ → stay.
  State in `prefs.kine[id] = {start, phase, at, g, pain, done}` (objects, no arrays: the sync merges them). `nextDayIndex` returns your phase.
- Animations: the last field of `KINE_EX` names the pattern in `DEMOS`; those of the kine exercises are in `src/js/demo-kine.js`
  (close-ups of hand/foot with `draw`, `lie` = on the side, `plan` = seen from above, `top` = drawn over the figure).
- The programs are general rehab practice, not reviewed by a physiotherapist. Old day names are in `KINE_WAS` / `was`.
  Tests: `tests/kine.test.js`.

## Stabiliteit in niveaus (`src/js/levels.js`)

- On every platform (Android since 1.0.13). It never points to Kinetherapie or the other way round. Nine general routines (`stab-…`, `lv: true`), in the picker under
  a heading per part of the body (`LV_REGIONS`), with 2–4 levels, own fitness tests
  (`LV_TESTS`, stored by key: never rename one) and "Te licht / Goed / Te zwaar". `exDesc(name)` gives an exercise's how-to: neutral outside a rehab program.
- They must stay fitness, not rehab (Google Play, EU rules for medical devices): no injuries, complaints, pain score, healing time or "voorkomt blessures", no
  typical rehab exercises, and nothing that leads from pain to such a routine. `tests/levels.test.js` checks the words and that link. This lowers the risk; Google decides.
- State in `prefs.lvl[id] = {level, at, g, feel}` (objects, no arrays). `lvStatus` decides what the card (`#levelCard`, `renderLevels`) offers; the user
  always taps to change level. `nextDayIndex` returns your level. Texts: `src/i18n/161-niveaus.tsv`.

## Voorbeeld met gesimuleerde gegevens (`src/js/example.js`)

- Who has logged nothing sees Data filled with twelve made-up weeks (push/pull/legs, stretching, runs, core, bike), and Planning
  too when they have no week plan or goal yet. A bar on top and a tag at the bottom say it is simulated; "Toon mijn eigen gegevens" turns
  it off (`fpt.example`). It ends by itself at the first logged set.
- Nothing is kept: `withExample` swaps the sample in only while something is drawn (the render functions are wrapped at the end of the
  file) and restores state and storage at once. Clicks that would change something are held back (`EX_VIEW` lists what stays). A new
  render function of Data or Planning goes in that wrap list; a new view-only control in `EX_VIEW`. Tests: `tests/example.test.js`.

## Instellingen

- Three folding blocks (`<details class="fold">`, `FOLDS` in `friends.js`, `prefs.folds`): Taal en profiel, Weergave (with Eenheden:
  `prefs.unit` kg/lb; lb also means inches for height and waist, stored in cm; distances stay km), Account en gegevens
  (with wipe, delete account and report a problem together). Under them: install, Samenvatting and Uitleg opnieuw tonen.
- What belongs to training sits in Training → Opties: Melding na je rust, and per routine Vanzelf afwisselen
  (`prefs.varyBy[scheme id]`, falling back to the old `prefs.vary`). The messaging app is picked with the ▾ beside a share button.

## Uitleg and Samenvatting

- Opening screen of a new device (`#opening`, `src/css/welcome.css`): the script in the head sets `html.first` before the first paint, so
  Vandaag never shows before the tour; it stays behind the tour and fades out in `closeWelcome` (`openingDone`). Same green (`#15803d`) in
  the manifest, `capacitor.config.json`, the Android splash (`styles.xml`) and `native/scripts/icons.py`.
  The picture (`.op-photo`): a photo of two runners on a track, `src/img/welcome.jpg` (1600 px; original in `C:\Documents\Applicaties\Fitness Progress Tracker`).
  Magnific (Freepik) free licence, which asks for a credit: keep the line at the bottom of Instellingen (not on the slides, owner's wish). `build.py` copies it to the root and adds `?v=<hash>`.
  Upright screens get `src/img/welcome-tall.jpg`: the same photo with the track and its white line drawn on downwards
  (`py src/tools/make_welcome_tall.py ORIGINAL.jpg`); wide screens `welcome.jpg` fills. No blur, it does not move. After the film `filmEnd` brings it back (`filmScene`).
- "Uitleg opnieuw tonen" (Instellingen and on top of the Samenvatting) asks which one (`tourChoice`): Welkomstdia's (`#welkom`, the 9 slides of
  a new visitor) or Volledige uitleg (`#uitleg`): those same 9 plus `WL_MORE` (`src/js/tutorial.js`), in six chapters (`WL_BOOK`): Een training volgen,
  Routines kiezen en maken, Data, Planning, Delen, Instellingen. Larger letters (`.wl-full`), for people who are new to the app or to a phone. The page only holds
  the slides of a new visitor; those of `WL_MORE` (title, line, picture, list, note) are made by `moreSlide` when the full tour opens. A new slide needs a place in
  `WL_BOOK`, and every block of Data and Planning needs a slide (`tests/tutorial.test.js`).
- The pictures in it are never drawn by hand: `src/js/tour-shots.js` puts sample data in place of yours, lets the app draw itself, copies that piece (`SHOTS`: what to
  open, what to copy, where to cut, what gets a number) and puts everything back. So they follow the app, its language and its style. A renamed id or class there
  only shows up as a missing number: open `#uitleg` after changing a screen. The rules for ids in the css also name `[data-id="…"]`, because a copy has no ids.
  A new top-level state variable that a page draws from belongs in the two lists of `withSample`.
- "Wat brengt je hier?" can be passed without an answer in the full tour; `oefenset` is the app's own card to practise saving a set on (`renderTry`, logs nothing).
  `SUMMARY` (`src/js/share-strava.js`) holds the points of the Samenvatting. Slides `vbpush` (the overview of routines in small, `wlOverview`: a dot
  picks Push / Pull, tapping around sets nothing)/`vbkine` are examples. Keep tour and Samenvatting in line with the app when a tab, block or button changes.
- `https://fptfit.app/#welkom` (Uitleg opnieuw tonen → Welkomstdia's) always opens the slides of a new visitor, `#uitleg` the full tour. With data on the device the head script swaps
  `localStorage`/`sessionStorage` for an empty one in memory (`window.FPT_TOUR`), so nothing is read, written or synced; `closeWelcome` reloads your own app.
- "Wat brengt je hier?" (slide `kies`, first start only, `src/js/wish.js`): the visitor types a wish or taps an example (`WISH_EX`). `readWish(text)` finds
  topics, times per week, weekdays and pain with the word lists of `src/js/wish-data.js` (one cell per language, on the device, no server or AI);
  `wishPlan` turns them into slots of `prefs.weekMap`: main trainings in turn over the days, core/stretching/breathing as the second training of a day.
  Every routine gets `:n` (its days in turn); the week editor shows the day it stands for (`wmTurnDays`: Push, Pull), and a skipped training moves on.
  Only strength or muscle and nothing else said: Push / Pull, 2 days.
  `WISH_WHY`/`WISH_GOALS` name the goal behind a routine ("Minder stress → Ademhaling", `wishGoals`), shown on `kies` and `klaar`; "conditie" next to
  something else always adds cardio (walking with back pain, cycling with a sore leg, nothing you said no to).
  Pain + part of the body = a rehab program (with home strength, no heavy lifts beside it); surgery, a fracture or a tear never gets one automatically.
  A new routine worth finding here: a row in `WISH_WORDS`. The examples must give the same topics in all 14 languages: `tests/wish.test.js`.
- The film (`src/js/tour-film.js`): "Stel mijn week in" hides the tour card and taps the app's own buttons (Wissel, category, routine, weekdays, Klaar, Planning,
  Vandaag) with a ring, a dot and a caption. `filmSteps` holds the script; its selectors (`#pickToggle`, `#pickCats`, `#schemes [data-id]`, `#wmPick .wd`, `.wk-plan`,
  `.next-card`) must follow changes in those screens. Terug (`filmBack`) puts the app back as it was at the start of the caption before (`filmShot`/`filmPut`) and plays on from there.
  A missing button is skipped and `filmEnd` always writes the week itself (`wlPut`). With
  reduced motion every caption waits for Volgende. Then slide `klaar`. The tour does not go past `kies` without an answer, only Overslaan does.
  `wlApply` puts the week in place when the tour closes; finishing or skipping ends on Vandaag (`obStart`).

## Even voorstellen (`src/js/maker.js`)

- The maker's card (round photo, short text, `admin@fptfit.app`): on Vandaag from the third training until "Sluiten" (`prefs.makerSeen`, synced), always at the
  bottom of Instellingen (`#makerBox`). Photo `src/img/maker.jpg` (480 px, a crop of the original in the app folder; `.mk-pic` in `pages.css`, hash added by `build.py`).
- `admin@fptfit.app` is for general questions and Probleem melden, `privacy@fptfit.app` stays for privacy and the terms. Both are Cloudflare Email Routing
  rules that forward to the owner's mailbox. Tests: `tests/maker.test.js`.

## Trainer (`src/js/trainer.js`, `src/css/trainer.css`)

- The figure is one of four mascots (`src/js/mascots.js`, `MASCOTS`): Vinnie the fox (default), Bruno the silverback, Kiki the crane, Otto the owl; picked in
  Instellingen → Weergave (`prefs.mascot`, synced; never rename a key). Each has three moods and a green headband with a small red FPT (`mcBand`);
  shapes get flat shade and markings with the outline drawn over them (`mcP`; no gradients or ids, the figure is on the page more than once),
  and its own lines per rule of `trainerSay` (`MASCOT_SAY`, translated in `140-mascottes.tsv`).
- The figure (`trainerSvg(mood)`) asks "Wat brengt je hier?" in the tour (`[data-trainer]` in the slides `kies` and `klaar`) and has the first block of Planning
  (`data-mod="trainer"`). `trainerSay` picks one remark with fixed rules, first match wins: no plan, lighter week, deload (`deloadReason`), two weeks with at most
  60% of the plan done, week complete, missed training, on track. Weeks before the plan or the last answer never count (`trainerSince`).
- "Stel een vraag" (`#trainerAskBtn`, the coloured button beside the title; `src/js/trainer-ask.js`, word lists in `trainer-ask-data.js`): a sheet with an input
  and example questions (`ASK_QS`). `askRead(text)` finds the subject in 14 languages (first match in `ASK_WORDS` wins), `ASK[subject]` answers from your own data and
  gives buttons that do it in the app (`planDo`, `putGoal`, `deloadSet`, `addTo`), each with Ongedaan maken. Fixed rules on the device: no AI, no server.
  A new question: a row in `ASK_WORDS`, an answer in `ASK`, a chip in `ASK_QS`. "Mijn doel is veranderd" is now one of the questions (`trainerAsk` =
  `showWelcome(false, true)`: only `kies` and `klaar`, without the film; only the last button changes the planning, `wlAsk`).
- The block also shows "Wat ik zie" (`trainerFact`) and "Mijn voorstel" (`trainerIdeas()[0]`; "Niet nu" = three weeks quiet, `prefs.trainer.no[idea]`). The dots
  (`trainerDots`) are one per training in the colour of its kind: filled = done, open = planned. Tests: `tests/trainer-ask.test.js`.
- `prefs.trainer = {on, at, snooze, no}`: topics of the answer (never the typed text), its day, "Laat zo" until. Stel een vraag and Mijn voorstel are part of FPT Pro (below). Tests: `tests/trainer.test.js`.

## FPT Pro (`src/js/pro.js`)

- Nothing is locked yet. The parts that will be paid carry the label "Pro · nu gratis": `proTag(part)` in the scripts, `.pro-tag[data-pro]` in the
  page. Parts: `trainer` (Stel een vraag, Mijn voorstel), `race` (the running schedule beyond this week), `balance` (Spierbalans, Balans en
  voorstellen), `run` (running form and run coach), `watch` (+ Horloge), `stats` (Statistiek in Lichaam), `year` (Jaaroverzicht above the calendar), `muscle` (Kies per spier in both exercise pickers). Everything else stays free: logging, routines, history, sync, export, rehab,
  warnings, sharing.
- `proOk(part)` is the one place that decides who may use a part (everyone now); only the trainer asks it so far. Paid must come from the server,
  never from `prefs`.

## Hypes: jaaroverzicht en challenge (`src/js/hype.js`)

- "Jouw FPT-jaar" (`openYear`): from 15 December to 31 January (`yearNow`), with at least `YEAR_MIN` trainings. `yearData` counts, `yearFilm(o, fam)`
  gives an object with `draw`/`dur` that `storyFrame`, `recordStory` and `storyPhoto` take in place of a style key; `yearStory` puts the same
  numbers in the shape of a training for the twelve styles (`shareStory(out, { date, story })`). Rehab exercises (`KINE_EX`) are never named in it.
- Challenges of the month: nine kinds (`CHAL_K`: training days, cardio km, kilos lifted, records, different exercises, weekend days, before 9 am, leg days,
  stretching ticked off yourself), each with three levels. `CHAL` is the monthly theme of the training days one. `prefs.chal["2027-01"] = {n, at}` (days) and
  `prefs.chal["2027-01:km"]` (the others; `tick` also has `ticks`); `chalCount` works the rest out from `log`. Never rename a key or change a level: links use them.
  `#chal=2027-01.12` and `#chal=2027-01.km.50` are the invitations: they only pick the kind and number, joining is a tap. In Delen you choose in a grid
  (`chalFree`: no kilos or records under 18 or in rehab); "Daag vrienden uit" only shows once you joined.
- Challenges, the year and your events share with the same three buttons (`shareTrio`: messaging app, Instagram, copy). Challenges show them only after "Ik doe mee".
- Shown in Delen (the slider on top, `renderSharePick`: Training, Routine, Challenges and, in season, Jouw jaar; `#frHype`, drawn by
  `renderHype`, is the Challenges pane, and `openChallenges` opens Delen on it) and on Vandaag (blocks `year` on top, only from 22 to 31 December, and `chal` right above the tip of the day).
  An invitation shows the first 7 days; "Niet nu" hides it, a tap on the card in Delen brings that kind back (`prefs.chalToday`). Nothing goes to a server. Tests: `tests/hype.test.js`.
- Own challenge (`src/js/own-chal.js`): you choose name, what counts (training days, cardio km, ticking it off yourself) and the length.
  `prefs.own[id] = {n, t, v, from, to, ticks}`. `#own=<packed>` is a friend's invitation with the same dates (`cleanOwn`, untrusted), waiting
  in `fpt.ownIn`. Invites: WhatsApp (text + link) or Instagram (story picture, link to the clipboard), also for the monthly one.
- Delen folds (`<details class="fold">`, `setFolds`, `prefs.folds`): Gekoppelde apps (closed, right under the slider), Evenementen (closed).

## Evenementen (Delen)

- `src/js/events-data.js`: the curated list (`EVENTS`: plain names without sponsors, no logos, no suggestion of a partnership). Only dates read on the
  organiser's own site or calendar; set `EV_CHECKED` after checking again. Never change an id: `prefs.events` and links use it. Past ones drop out by date.
- `src/js/events.js`: the block in Delen (`renderEvents`). "Ik doe mee" (`evJoin`) writes `prefs.events[key]` and, when `evRace` finds a race within 10% of
  the distance, a race goal (`goal`, removed again by "Toch niet"); an existing goal on that distance is only replaced after asking. Hyrox opens scheme `hyrox`.
- Link `#event=<packed>`: `cleanEvent` treats it as untrusted; for a listed event only the id counts and a link never carries a web address. It waits in
  `fpt.evIn` (this device) until you answer. Tests: `tests/events.test.js`.
- Zoeken (`evSearchBar`: Waar?, Straal, Sport) only changes the list when you tap Zoeken; "In mijn buurt" asks the device and uses the radius
  (50 km if none). `fpt.evFilter` = {r, sp, off}. `EV_AT` in events-data.js holds the coordinates of every place (a new event needs its place there); the list is then sorted
  by distance. Your place (geolocation or picked) stays on the device in `fpt.near`, rounded to ~10 km.

- The list is grouped by sport (`EV_GROUPS`); every row names date, place, country (`EV_LANDS`, a new country needs a line there), sport and, with
  a place known, the distance to it. Filters in `fpt.evFilter` (this device): radius `r` (only while "In mijn buurt" is on) and sport `sp`.

## Tip van de dag

- `src/js/daily-tip-data.js`: `GENERAL_TIPS` (everyone; third field `"gym"` = only with weights, `"adult"` = not under 18) and `FOR_TIPS`, keyed by
  what they fit (`goal:`, `day:`, `k:` = sport or kind of scheme, `lvl:`, `days:`, `age:50`, `race`, `rest`). A new tip needs a line in a `.tsv`.
- `src/js/daily-tip.js`: `tipContext` works out which of those fit, `TIP_TURNS` is the order of the sources (goal, now, tech = `TIPS` of the
  exercises in the next training, you = own progress, light, gen). The tip stays all day; `fpt.tip` (per device, not synced) keeps what you saw, so
  a tip only returns after `TIP_GAP` others. Rehab and under 18 get no heavy-training goal tips. Tests: `tests/dailytip.test.js`.
- The Tips sheet (`buildTips`, `tips-food.js`) and the Voeding block follow the same rules (`schemeKind`, `tipMinor`): no diet, supplement
  or heavy-training advice under 18, scheme and extras tips from `FOR_TIPS`. A new setting or kind of scheme: add its tag in `tipContext`.

## Oefenanimaties (demo-*.js)

- An SVG figure per movement pattern, drawn anew for every frame. `demo-figure.js` solves the pose (`dmSolve`: angles or hand/foot targets with
  two-bone IK) and draws the body with depth and light; `demo-gear.js` holds the room, floor shadows and all equipment (`DG`); `demo-poses.js`
  the patterns (`DEMOS`) and which exercise uses which (`DEMO_OF`); `demo-kine.js` the rehab ones and close-ups; `demo-gym.js` the same movements with their own gear
  (one arm, bands, cables, machines) and, at its end, which exercise uses them; `demo-runtime.js` timing and playback.
  Body (`demo-body.js`, `dbFigure`, every pattern since 2026-12-27): trunk, neck and arms share one silhouette (`db-sil` under the skin), the chest runs under the
  deltoid to the upper arm, every muscle is soft relief and the working ones get the colour. `demo-figure.js` only gives it the pose, hands and shoes (`dmEnds`).
  Muscle shapes: `DB_TRUNK` and `DB_LIMB` (flat), `DB_MUS3` (arms with depth, in degrees round the bone, `mkArm3`), `DB_HIP` (hip abductors and flexors, over the
  shorts). A muscle that works under clothes is drawn over them. Head and face: `dbHead`, outlines in `DB_FACE`; the neck is part of the outline of the trunk, up to
  behind the ear. Orange is only for working muscles (so not for a hair tie). `rot: 1` in a pose = thighs turned out, soles together. Shapes are drawn by hand after
  looking at an anatomical model, so no licence line is needed.
  In a folded `<details>` an animation is only drawn once it opens (`mountDemo`): that made `render()` about 15 times faster.
- Depth is oblique: `dmZ(p, z)` shifts a point `z` units back (z < 0 = towards you). `az: 1/-1` on a pattern = seen a bit from the front/from behind.
  Walking and running are gait tables with IK (`dmGait`), a foot that steps is `dmStep`, a hop `dmHop`. Pose keys: top of `demo-figure.js`.
- Hands are a small 3D model (`dmHand3`: palm, four fingers, thumb), turned by the forearm. How a pattern holds its gear: `sup` (palms up), `side` (thumbs up),
  `turn` (how far a dumbbell is turned), `ax` (direction per hand), `flat` (palms on a bench), `hang` (a dumbbell under the palms), set at the end of `DEMOS`.
  A closed hand is drawn over what it holds; an arm stretched overhead, or under the head when lying on the side, is drawn behind the head.
- Seen from the front, arms can have depth: `hz` (0 = out to the side, 90 = straight at you) with `hb` (bent elbow), or `h3`/`h32` (hands as [x, y, in front]),
  `yw` turns the shoulders. `J.D` keeps that depth, `arm3` draws the arm as one swept shape, so nothing jumps between long and end-on.
- Gear follows what it does in the gym: a sled keeps its direction on its rails (same `fd` in every pose = the foot never turns), the arm of a machine turns in
  its pivot (`dmLever`, `dmDeck`, `dmLegArm`), a plate on a bar seen from the side is `DG.disc`. `one` = one arm works, `hi` = how high the gear reaches
  (frame), `avoid` = where the arrow may not come, `vb` = a frame of its own. The figure wears running shoes (`shoe`).
- Feet: the ankle goes from 18 (toes pointed) to 120 (`dmSolve`), the instep always looks where the body faces (never work out the side of the sole from the shin), and with
  the heel up the shoe bends at the ball of the foot. Legs lying backwards or on a bench: `fd` 172–180. `tests/demo-feet.test.js` checks this.
- `tests/demo.test.js` also checks what an exercise is called: its gear, one arm, a pattern of its own (no guess), everything inside the frame.
  It plays every pattern and fails on joints beyond their range, hands or feet that do not reach their target, limbs through the floor
  and jerks. A new pattern must pass it; `OUT_OF_PLANE` is only for limbs that turn out of the plane of the picture.

## Translations

- All visible text is written in Dutch. `src/i18n/*.tsv` holds one line per Dutch string:
  `dutch<TAB>en<TAB>fr<TAB>es<TAB>de<TAB>it<TAB>pt<TAB>ru<TAB>zh<TAB>ar<TAB>hi<TAB>tr<TAB>id<TAB>ja`.
  Dynamic text uses placeholders: `Set {0} opslaan`.
- After changing text or translations: `python src/tools/i18n_build.py src/training-log.html src/i18n`
  (writes the table to `src/i18n/i18n-data.js`, generated: do not edit it by hand), then `python src/build.py`.
- `python src/tools/extract_strings.py src/training-log.html out.txt` lists every text run in the app (page and js/),
  to find new strings that still need a line in a `.tsv` file.

## Gebruikscijfers (`src/js/usage.js`, `supabase/usage.sql`)

- Own anonymous counter, no third party: a device sends names (`open`, `tab-stats`, `mod-run`, `set`…) to the RPC `fpt_count`; the table
  `fpt_usage` only holds (day, name, platform, n). No ID, nothing from the log. A name is sent once a day per device, so a count is "devices that
  did this that day"; `week`/`month`/`new`/`install`/`age-*`/`lang-*` give weekly and monthly users, new ones and whether they stay.
- Only on fptfit.app and in the native apps (never localhost or `#welkom`). Off per device: Instellingen → Account en gegevens → Gebruik
  meetellen (`fpt.useOff`). What could not be sent waits in `fpt.use`.
- A new part to count: a row in `USE_CLICKS` (taps; only trusted ones, not inside the tour) or a `useWrap` line. Names match `[a-z0-9-]{1,32}`.
  Health matters (rehab, pain) are not counted on purpose.
- Read them in the Supabase SQL Editor: `stats_dagen`, `stats_functies`, `stats_maanden`, `stats_weken`. Run `usage.sql` once first (and after a
  change). Store downloads: Play Console → Statistieken. Keep `privacy.html` and the Data safety answers (`store/listing.md`) in line.
  Tests: `tests/usage.test.js`.

## Voorbeeld bij een gedeelde link

- `build.py` zet de `og:`-tags, `twitter:card` en de canonical in de head, en schrijft `robots.txt` en `sitemap.xml` (een nieuwe
  openbare pagina ook daarin zetten). Alle deellinks (`#…`) krijgen hetzelfde voorbeeld.
- Het plaatje `src/img/share.jpg` (1200×630) komt van `py src/tools/make_share_image.py`; de build kopieert het naar de root, met hash in de URL.

## Icons

`src/tools/make_icons.py OUTDIR` draws the round badge (uses the Cooper Black font from Windows;
on Linux/Codespaces point `FONT` to another bold serif). Copy the results to `src/icons/`.
`badge-96.png` (drawn in `build.py`) is the white dumbbell in Android's status bar for notifications of the website: only its shape counts there, so never use the round
logo as `badge`. The native app has the same one as `ic_stat_fpt.xml`.

## Cloud

The `.devcontainer` lets you open this repo in GitHub Codespaces (Python + Pillow ready) and keep
working there, e.g. with Claude Code in the cloud.

## Snelheid

- Dates in lists: `dateText(date, options)` (`i18n-storage.js`), never `toLocaleDateString` in a loop: that makes a new formatter per date. Dates to count with: `weekOf`, `addDays`, `daysAgo` (noon in UTC, no time zone to look up).
- Start (measured on an S26 Ultra with a year of data, 2026-12-27: app ready after 137 ms, was 231): nothing measures the page before the first drawing (`booting` in `core.js`, ends in `move.js`),
  no canvas at the start (the first one costs 70 to 80 ms; colours go through `cssHex`), and what may wait (`storage.persist`, old service workers) runs 2 s after `load`.
- `i18n/src.js` holds the Dutch strings once; `i18n/<lang>.js` only its own column. The page loads both before `app.js` (`loadLang` when you switch later).
- To try the real release build (R8 on) on a phone next to the app from Play: `gradlew assembleRelease -PfptTest` gives `app.fptfit.r8`.
- The Logboek only draws a month once it is open (`renderStats`): every element costs twice in another language (the translation observer).

## Tests

- Eén commando (Node 20+, geen afhankelijkheden): `npm test` (of `node --test tests/*.test.js`; Node 22 aanvaardt geen mapnaam). Duurt ongeveer 7 seconden.
- `tests/harness.js` laadt het hoofdscript (de `src/js/`-bestanden die `src/training-log.html` noemt, na elkaar, zoals `build.py`) in een
  Node-`vm` met een nep-DOM en een geheugen-`localStorage`. `loadApp({ storage, standalone, fetch, hash, confirm })` geeft
  `ev("code")` terug, dat in de scope van het script draait (dus ook bij `let`/`const` zoals `log` en `records`).
  Zo test je de echte app-code zonder iets aan de architectuur te wijzigen. `FPT_SRC=<pad>` laadt een ander bronbestand.
- `sync.test.js`: `connectStore`/`sbDoc` tegen een nep-Supabase (twee toestellen, drieweg-merge, verwijderen, offline).
  `import.test.js`: `csvSets`/`importName`/`importCsv` met voorbeelden in Hevy-, Strong-, FitNotes- en JEFIT-formaat.
  `backup.test.js`: `backupData`/`restoreItems`, de `#move=`-verhuizing en records op geschat 1RM (`saveWeight`).
- `demo.test.js`: de oefenanimaties (gewrichtsgrenzen, houvast, vloer, snelheid, geen NaN). `demo-feet.test.js`: zool, enkel en schoen.
- `strength.test.js`: de krachtniveaus in `src/js/strength-levels.js` (`MORE_STANDARDS`; de vijf hoofdlifts staan in `STANDARDS`, `profile.js`).
- Draai de tests na elke wijziging aan sync-, import-, back-up- of recordcode. Een nieuwe browser-API die de app bij het
  laden aanroept en die het harnas mist, geeft een `ReferenceError` bij `loadApp`: voeg hem toe in `harness.js`.

## Extra's bij je sets

- Opties in Training → opwarmsets, dropsets, supersets, RPE en RIR, elk apart (`prefs.extras = {warm, drop, ss, rpe, rir}`).
- Een set kan `warm: 1`, `drop: 1`, `rpe` en `rir` hebben. `workSets()` (`workout.js`) laat opwarm- en dropsets weg: gebruik die
  voor alles wat sets telt tegen het plan, records of voorstellen. "Hierna een dropset" (`dropNext`, niet bewaard) slaat de rust over.
  Tests: `tests/extras.test.js`.

## Oefeningen kiezen

- One picker (`renderPickerList(p)`, `src/js/schemes-ui.js`): search, the two figures (Kies per spier) and the categories. Used by Oefeningen aanpassen
  (`addPicker`, ids `add…`, markup in the page) and step 3 of a new routine (`nsPicker`, ids `nsp…`, markup from `pickerHtml`, `src/js/welcome.js`).
  A change to the markup goes in both `#addForm` and `pickerHtml`.
