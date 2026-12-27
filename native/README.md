# FPT als native app (Capacitor)

Deze map verpakt de gewone FPT-webapp (de bestanden die `py src/build.py` in de repo-root zet) in een Android- en
een iOS-app. App-id `app.fptfit`, naam FPT. De app laadt de webbestanden van het toestel zelf, niet van
fptfit.app: een nieuwe versie van de web-app komt dus pas in de native app na een nieuwe build en een store-update.

Wat de native app meer kan dan de website:

- **Melding na je rust, ook met het scherm uit.** De melding wordt bij het begin van de rust ingepland op het
  eindtijdstip (`@capacitor/local-notifications`), dus ze komt ook als de app bevroren is.
- **Sets afvinken op je horloge.** Eén melding volgt de training: rusttijd, volgende set en knoppen (Set gedaan, +30 s, Rust
  stoppen, Andere reps). Android en iOS tonen ze met de knoppen op een Wear OS-horloge of Apple Watch; er is geen aparte
  horloge-app. Op Android werkt dat ook als de app bevroren is (`RestNote.java`). Een iPhone stuurt meldingen alleen naar het
  horloge als hij vergrendeld is.
- **Health Connect (Android) en Apple Health (iPhone), eerste stap: lezen.** Gewicht en activiteiten (lopen, fietsen,
  zwemmen …) komen, met gemiddelde en hoogste hartslag, in het logboek via dezelfde `importActivity` als Strava en
  intervals.icu. Schrijven (je krachttraining naar Health Connect) kan niet met de gebruikte plugin, zie onderaan.
- **Login komt terug in de app** via `app.fptfit://login` (mail-link, Google) en via app links op `https://fptfit.app/`.

## Stand

| Onderdeel | Stand |
| --- | --- |
| Web-laag (`src/training-log.html`, achter `NATIVE`) | Getest in de browser met een nagebootste Capacitor-bridge: inplannen/annuleren van de melding, Health-import, login-terugkeer. De gewone website gedraagt zich ongewijzigd. |
| Android-project (`android/`) | Bouwt: `npm run apk` geeft een debug-APK van ongeveer 10 MB (JDK 21, Android SDK 36). In de APK nagekeken: alleen de lees-permissies van Health Connect, het schema `app.fptfit` en de app link naar fptfit.app, geen `sw.js`. Draait op een Galaxy S26 Ultra (Android 17, 2026-12-26). |
| iOS-project (`ios/`) | Aangemaakt op Windows en ingesteld (`Info.plist`). **Bouwen kan alleen op een Mac met Xcode.** HealthKit en Associated Domains moet je daar in Xcode nog aanzetten (zie onder). |
| Op een echt toestel | Galaxy S26 Ultra, 2026-12-26, met een jaar voorbeelddata. In orde: sets loggen, eigen cijfertoetsenbord, terugknop, scherm aan tijdens de training, trillen (vanaf 1.0.9: daarvoor ontbrak het recht `VIBRATE`), rustmelding met het scherm uit, de trainingsmelding met +30 s en Set gedaan. **Niet getest**: Health Connect-toestemming, de login-redirect, een echt horloge, het deelmenu bij een bestand, Andere reps. |

## Bouwen

Eenmalig: Node 22 of nieuwer, en in deze map `npm install`.

```
py src/build.py            # in de repo-root: bouwt de web-app
cd native
npm run sync               # kopieert de web-app naar native/www en zet ze in het Android- en iOS-project
```

### Android (Windows, macOS of Linux)

Nodig: een JDK 21 en de Android SDK (platform 36, build-tools 36). Android Studio brengt beide mee; los kan ook
(Temurin-JDK als zip en de command-line tools van Android met `sdkmanager`). Zet `JAVA_HOME` en `ANDROID_HOME`, of open
het project één keer in Android Studio (`npm run open:android`), dat schrijft `android/local.properties`.

```
npm run apk                # debug-APK: android/app/build/outputs/apk/debug/app-debug.apk
```

Installeren op een telefoon met usb-foutopsporing: `adb install -r android/app/build/outputs/apk/debug/app-debug.apk`.
Staat FPT uit Play er al op, bouw dan met `gradlew assembleDebug -PfptTest`: die versie (`app.fptfit.test`) komt ernaast, met eigen gegevens.
De pagina meekijken: `chrome://inspect` op de pc.

Voor Play (AAB, ondertekend) met **dezelfde sleutel als de TWA** (uit de zip van `src/tools/android_package.py`,
buiten de repo, in `C:\Documents\Applicaties\Fitness Progress Tracker\FPT-store\android-1.0.0-1\`): kopieer `android/keystore.properties.example` naar
`android/keystore.properties` (git negeert het), vul de wachtwoorden uit `signing-key-info.txt` in, en dan

```
npm run aab                # android/app/build/outputs/bundle/release/app-release.aab
```

Dan klopt `src/store/assetlinks.json` al en openen links naar fptfit.app in de app. Verhoog bij elke store-update
`versionCode` in `android/app/build.gradle` (nu 11 / 1.0.10; versie 1 is op 2026-12-21 geüpload). `npm run apk`/`aab` vinden een JDK en SDK in
`%LOCALAPPDATA%\Android` zelf.

### iOS (alleen op een Mac)

```
npm install && npm run sync
npm run open:ios           # opent Xcode
```

In Xcode, target App → Signing & Capabilities:

1. Kies je Team (Apple Developer-account) en controleer de bundle-id (`app.fptfit`; een andere id mag, pas dan
   ook het URL-schema in `Info.plist` en `NATIVE_ID` in `src/training-log.html` aan).
2. **+ Capability → HealthKit** (anders weigert Apple Health elke aanvraag).
3. Optioneel **+ Capability → Associated Domains** met `applinks:fptfit.app`, en zet op de site
   `/.well-known/apple-app-site-association` (met je Team ID). Zonder dit werkt de login nog steeds, via
   `app.fptfit://login`.

De teksten die iOS toont bij de vraag om Gezondheid staan in `ios/App/App/Info.plist`
(`NSHealthShareUsageDescription`).

### Iconen en startscherm

`py native/scripts/icons.py` tekent ze opnieuw uit `src/icons/` (na een nieuw logo).

## Wat er voor de native app is aangepast

- **Service worker**: `sw.js` wordt niet naar `native/www` gekopieerd en de pagina registreert hem niet als
  `window.Capacitor` er is (een overgebleven registratie wordt verwijderd). De bestanden staan al op het toestel; een
  service worker zou na een app-update de oude versie uit zijn cache blijven tonen.
- **CSP** (`src/build.py`): ongewijzigd. `'self'` is in de app `https://localhost` (Android) of
  `capacitor://localhost` (iOS), en de Capacitor-bridge wordt door de app zelf vóór de pagina ingespoten, buiten de CSP
  om. De plugins worden rechtstreeks via die bridge aangeroepen (`Capacitor.nativePromise`), dus er komt geen extra
  script of bundler bij. Let op: een zeer oude Android System WebView (zonder "document start script") krijgt de bridge
  als inline script, en dat blokkeert de CSP; de app werkt dan als gewone website zonder de native extra's.
- **Verhuiskaart en installatieknop**: uit in de app (`location.origin` is daar niet fptfit.app).
- **Passkeys**: verborgen in de app (de Relying Party ID `fptfit.app` hoort niet bij `https://localhost`).
- **Edge Functions** `account` en `strava`: laten nu ook de origins `https://localhost` en `capacitor://localhost`
  toe. **Opnieuw deployen** is nodig, anders werkt *Account verwijderen* niet in de app.
- **Health Connect-permissies**: de plugin vraagt in zijn manifest om bijna alles; `AndroidManifest.xml` haalt alles
  weg behalve lezen van gewicht, trainingen, afstand, actieve calorieën en hartslag.
- `native/www/privacypolicy.html` is een kopie van `privacy.html`: Health Connect toont die als je in zijn
  toestemmingsscherm op het privacybeleid tikt.

## Login: wat de eigenaar moet instellen

De app vraagt Supabase om terug te sturen naar `app.fptfit://login?code=…` (PKCE). Een andere app die dat schema ook registreert, heeft
niets aan die code: de verifier die erbij hoort, verlaat het toestel niet. De mails bevatten een code om in te typen en een link naar
`https://fptfit.app/#token_hash=…`; zet daarvoor de sjablonen uit `supabase/mail/` in het dashboard (zie `supabase/mail/README.md`).

1. **Supabase-dashboard → Authentication → URL Configuration → Redirect URLs**: voeg toe
   `app.fptfit://login`. Laat Site URL `https://fptfit.app/` en de bestaande redirect-URL's staan. Zonder deze
   regel stuurt Supabase je na de mail-link of Google naar de website in plaats van naar de app.
2. **Google** (Authentication → Providers → Google): niets extra. De app opent Google in de browser van de telefoon
   (Google weigert login in een ingebouwde webview) en Supabase stuurt terug naar de app. In Google Cloud blijft de
   enige redirect-URI die van Supabase (`…supabase.co/auth/v1/callback`).
3. **Android app links** (`https://fptfit.app/…` opent in de app: deel-links, verhuis-links): werkt zodra de build
   ondertekend is met een sleutel waarvan de SHA-256 in `src/store/assetlinks.json` staat. Voor de TWA-sleutel is dat
   al zo. Gebruik je Play App Signing, voeg dan ook de vingerafdruk van Play toe (Play Console → App-integriteit),
   bouw (`py src/build.py`) en zet de site online.
4. **iOS universal links**: optioneel, zie stap 3 bij iOS hierboven.

E-mail met wachtwoord en de code uit de mail werken zonder dit alles.

## Wat de eigenaar zelf moet doen

- [x] Supabase: redirect-URL `app.fptfit://login` toegevoegd; Edge Functions `account` en `strava` opnieuw gedeployd
      (2026-12-20, via de code-editor van het dashboard: de Supabase CLI wordt op de pc door Smart App Control geblokkeerd).
- [ ] De debug-APK op een echt toestel zetten en testen (melding met scherm uit,
      Health Connect koppelen, inloggen met mail-link en met Google).
- [ ] Horloge testen (Instellingen → Melding na je rust → + Horloge): komt de melding op het horloge met de knoppen, trilt het op
      het einde van de rust, komt een set in het log als het telefoonscherm uit is (ook na 10 minuten), werkt Andere reps?
- [x] Signing key: de TWA-sleutel (`FPT-store/android-1.0.0-1/signing.keystore`) is die van de vingerafdruk
      `60:11:75:F9:…:6E:E0` in `assetlinks.json` (nagekeken met `apksigner` op de TWA-apk, 2026-12-20). Nog te doen:
      `android/keystore.properties` met de wachtwoorden, dan `npm run aab`.
- [x] Play Console (2026-12-21): app `app.fptfit` aangemaakt, alle verklaringen ingevuld (ook Health apps: waarom
      gewicht, trainingen, afstand en calorieën), Store-vermelding nl-NL, gesloten test "Gesloten test - Alpha" met
      testers `fpt-testgroep@googlegroups.com` in alle landen, `fpt-1.0.0-1.aab` (versie 1 / 1.0.0) geüpload en ter
      beoordeling ingediend. Play App Signing: Googles sleutel `BD:03:3B:…:B8:CA` staat nu vóór de uploadsleutel in
      `assetlinks.json`. Daarna: 12 testers 14 dagen, dan productietoegang aanvragen.
- [ ] Apple: Apple Developer-account (99 USD per jaar), een Mac met Xcode, HealthKit-capability, app aanmaken in
      App Store Connect, privacy-vragenlijst (gezondheid en fitness) en screenshots.
- [ ] Health Connect verder dan 30 dagen terug lezen vraagt de extra permissie `READ_HEALTH_DATA_HISTORY`
      (nu niet aangevraagd).

## Bestanden bewaren

Een webview kent geen downloads. In de native app schrijft `saveFile` (ook voor de back-up, .tcx, .ics en
verhaal-afbeelding/-video) het bestand met `@capacitor/filesystem` (`writeFile`, base64, map CACHE) en opent daarna het
deelmenu met `@capacitor/share` (`files:[uri]`); daar kies je "Opslaan in Bestanden", Drive, mail enz. Nog niet op een
toestel geprobeerd.

## Login en back-up van Android

Android neemt de opslag van de app mee in de Google-back-up en bij het overzetten naar een nieuwe telefoon, ook de login.
Een refresh token werkt maar één keer, dus twee telefoons met dezelfde gekopieerde login zouden elkaar uitloggen. Het
bestand `files/device.id` gaat daarom niet mee (`res/xml/data_extraction_rules.xml` en `backup_rules.xml`); ontbreekt
het terwijl `localStorage` het nog kent (`fpt.dev`), dan laat de app (`sbDevice`) de gekopieerde login vallen. De
trainingen blijven; je logt opnieuw in en de sync voegt alles samen.

## Inloggen op de iPhone (Apple-regel 4.8)

Een iPhone-app met inloggen via Google of Facebook moet ook **Sign in with Apple** aanbieden. De app toont Google en
Facebook op iOS daarom pas als Apple in Supabase aanstaat (`sbSocial`); tot dan alleen e-mail. Aanzetten: Apple
Developer → Identifiers → een Services ID met Sign in with Apple, en een sleutel (.p8); daarna Supabase → Authentication
→ Providers → Apple. De knop *Doorgaan met Apple* verschijnt dan vanzelf (ook op Android en de website).

## Probleem melden

Instellingen → Back-up en gegevens → Probleem melden opent de mailapp met toestel, app-versie en de laatste foutmeldingen
(`errNote` bewaart er 20 in `fpt.err`, alleen op het toestel). De app verstuurt zelf niets.

## Nog niet gedaan (bekende gaten in de native app)

- Strava koppelen vanuit de app is verborgen (alleen zichtbaar als Strava al via de website gekoppeld is).

- Strava: de terugkeer-URL na het koppelen is die van de webview, en de secrets op de server zijn nog niet gezet.
- Schrijven naar Health Connect / Apple Health (krachttraining als workout). `@capgo/capacitor-health` kan dit niet:
  `saveSample` schrijft alleen losse metingen en er is geen methode voor een workout (nagekeken in 8.13.0 en 9.0.1). Het
  vraagt een andere of aangepaste plugin, of een eigen stukje native code (`insertRecords(ExerciseSessionRecord)`, op
  iOS `HKWorkoutBuilder`), plus `WRITE_EXERCISE`.
