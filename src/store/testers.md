# Gesloten test op Google Play: testers regelen

Regel (persoonlijk ontwikkelaarsaccount): minstens **12 testers die 14 dagen na elkaar** ingeschreven zijn in de
gesloten test, daarna productietoegang aanvragen. Mik op **15–20**: valt iemand weg en zak je onder 12, dan stopt de
teller. Zie `checklist.md` voor de rest van de Play-stappen.

Eén link voor iedereen: **https://fptfit.app/testen.html** (NL + EN, zonder scripts). Daarop staan de drie stappen
(lid worden van de Google Group, tester worden, installeren), wat ze best eens proberen en hoe ze iets melden.

## Stappenplan

| Wanneer | Wat | Wie |
| --- | --- | --- |
| Nu | Tweestapsverificatie op je Google-account aanzetten, dan het Play-ontwikkelaarsaccount maken (25 USD, identiteitscontrole duurt soms dagen). | jij |
| Nu | **Google Group maken**: https://groups.google.com → Groep maken. Naam `fpt-testgroep`, e-mail `fpt-testgroep@googlegroups.com`. Instellingen: *Wie kan zoeken*: iedereen op het web; *Wie kan lid worden*: iedereen kan lid worden; *Wie kan gesprekken bekijken*: iedereen op internet (anders zien nieuwe testers "Je hebt geen toegangsrechten"); *Wie kan posten*: alleen beheerders (dan krijgen testers geen mails). Is de naam al bezet, kies een andere en laat `testen.html` aanpassen. | jij |
| Nu | **Testers vragen** met het bericht hieronder (WhatsApp, mail, sportclub). Alleen mensen met een **Android**-telefoon tellen mee voor de 12; wie een iPhone heeft, kan testen op https://fptfit.app. Houd bij wie ja zei (tabel onderaan). | jij |
| Na het account | Play Console → app maken (`app.fptfit`, gratis) → Testen → **Gesloten testen** → track maken → Testers: **Google Group** `fpt-testgroep@googlegroups.com` toevoegen. | jij |
| Na het account | `npm run aab` in `native/` (ondertekend, versionCode 1), uploaden in die track, de verplichte formulieren invullen (App-inhoud, Gegevensveiligheid, Gezondheidsapps: alles staat in `listing.md`) en uitrollen. Eerste beoordeling: enkele dagen. | jij + Claude |
| Bij 12 of meer aangemelde testers | Het startbericht (bericht 2) sturen. De 14 dagen tellen vanaf het moment dat er 12 ingeschreven zijn. | jij |
| Dag 1–14 | Na een week een herinnering sturen (derde bericht). Fouten die binnenkomen oplossen en als nieuwe versie (versionCode +1) in dezelfde track zetten: dat telt mee als "je hebt iets met de feedback gedaan". | jij + Claude |
| Dag 15 | Dashboard → **Productietoegang aanvragen**. Beantwoord eerlijk: hoeveel testers, wat ze deden, wat je veranderde (houd daarom de lijst met aanpassingen bij). | jij |

Het opt-in-adres is altijd `https://play.google.com/apps/testing/app.fptfit`; het werkt pas als de gesloten track
uitgerold is en de tester in de groep zit.

## Bericht 1: uitnodiging (nu)

```text
Hoi! Ik heb een app gemaakt die je helpt om je trainingen en gymsessies bij te houden, te analyseren en te plannen: FPT 💪

𝙒𝙖𝙩 𝙞𝙨 𝙙𝙚 𝙗𝙚𝙙𝙤𝙚𝙡𝙞𝙣𝙜?
Ik wil FPT in de Google Play Store zetten. Dat mag pas als minstens 12 mensen met een Android-telefoon de app 14 dagen na elkaar getest hebben. Wil jij me daarbij helpen?

𝙒𝙖𝙩 𝙢𝙤𝙚𝙩 𝙟𝙚 𝙙𝙤𝙚𝙣?
1. Meld je nu al aan en installeer de app: https://fptfit.app/testen.html
2. Wacht op mijn startbericht. De 14 dagen beginnen pas als alle testers aangemeld zijn.
3. Laat de app vanaf dan 14 dagen op je telefoon staan en gebruik hem af en toe. Verwijder hem niet en meld je niet af.
4. Laat me weten wat je goed, onduidelijk of fout vindt.

𝙃𝙤𝙚 𝙩𝙚𝙨𝙩 𝙟𝙚?
Je hoeft niet elke dag te gaan sporten! Je kunt de app ook gewoon thuis gebruiken alsof je aan het trainen bent: kies een schema, vul wat gewichten en herhalingen in en vink je sets af. Of probeer gewoon verschillende dingen uit en kijk of alles werkt.

𝙃𝙚𝙗 𝙟𝙚 𝙚𝙚𝙣 𝙞𝙋𝙝𝙤𝙣𝙚?
Dan mag je zeker ook testen! Open https://fptfit.app in Safari en stuur mij je feedback. Je telt niet mee voor de 12 van Google, maar je helpt me er wel mee.

𝙆𝙚𝙣 𝙟𝙚 𝙣𝙤𝙜 𝙞𝙚𝙢𝙖𝙣𝙙?
Stuur dit bericht gerust door. Hoe meer testers, hoe beter!

Alvast bedankt! 🙏
```

Engels:

```text
Hi! I built an app that helps you track, analyse and plan your workouts and gym sessions: FPT 💪

𝙒𝙝𝙖𝙩 𝙞𝙨 𝙩𝙝𝙞𝙨 𝙖𝙗𝙤𝙪𝙩?
I want to put FPT in the Google Play Store. That is only allowed once at least 12 people with an Android phone have tested the app for 14 days in a row. Will you help me?

𝙒𝙝𝙖𝙩 𝙙𝙤 𝙮𝙤𝙪 𝙣𝙚𝙚𝙙 𝙩𝙤 𝙙𝙤?
1. Sign up and install the app now: https://fptfit.app/testen.html
2. Wait for my start message. The 14 days only begin once all testers have signed up.
3. From then on, keep the app on your phone for 14 days and use it now and then. Don't uninstall it or leave the test.
4. Tell me what you like, what is unclear and what is broken.

𝙃𝙤𝙬 𝙙𝙤 𝙮𝙤𝙪 𝙩𝙚𝙨𝙩?
You don't have to work out every day! You can also use the app at home as if you were training: pick a program, enter some weights and reps and tick off your sets. Or just try different things and see if everything works.

𝘿𝙤 𝙮𝙤𝙪 𝙝𝙖𝙫𝙚 𝙖𝙣 𝙞𝙋𝙝𝙤𝙣𝙚?
You are very welcome to test too! Open https://fptfit.app in Safari and send me your feedback. You don't count towards Google's 12, but it does help me.

𝙆𝙣𝙤𝙬 𝙨𝙤𝙢𝙚𝙤𝙣𝙚 𝙚𝙡𝙨𝙚?
Feel free to forward this message. The more testers, the better!

Thank you! 🙏
```

## Bericht 2: startbericht (zodra Play Console minstens 12 aangemelde testers toont)

```text
We zijn met genoeg, de 14 dagen beginnen vandaag! 🎉
Laat FPT tot en met [datum] op je telefoon staan en gebruik hem af en toe. Niet verwijderen en niet afmelden, anders kan de telling opnieuw beginnen. Iets raars of onduidelijks gezien? Stuur het me gerust. Merci!
```

## Bericht 3: herinnering (na 7 dagen)

```text
Halfweg! Nog 7 dagen. Laat FPT nog even staan (niet verwijderen 🙏). Heb je hem al eens gebruikt? Alles wat je onduidelijk of stom vond, wil ik graag horen.
```

## Testers bijhouden

| # | Naam | Google-account (Gmail) | Gevraagd | Ja | In groep | Tester + geïnstalleerd | Feedback |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | | | | | | | |
| 2 | | | | | | | |
| 3 | | | | | | | |
| 4 | | | | | | | |
| 5 | | | | | | | |
| 6 | | | | | | | |
| 7 | | | | | | | |
| 8 | | | | | | | |
| 9 | | | | | | | |
| 10 | | | | | | | |
| 11 | | | | | | | |
| 12 | | | | | | | |
| 13 | | | | | | | |
| 14 | | | | | | | |
| 15 | | | | | | | |

Zet de ingevulde lijst niet in de repo (die is openbaar): kopieer hem naar
`C:\Documents\Applicaties\Fitness Progress Tracker` of een eigen spreadsheet. In Play Console → Gesloten test →
Testers zie je zelf hoeveel mensen ingeschreven zijn.

## Aanpassingen tijdens de test (voor de aanvraag)

Houd hier bij wat je veranderde op basis van feedback (datum, wat, van wie). Google vraagt ernaar.

| Datum | Aanpassing | Aanleiding |
| --- | --- | --- |
| | | |
