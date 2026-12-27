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
Hoi! Ik heb een app gemaakt die je training van begin tot eind begeleidt: FPT 💪

Je kiest een schema of stelt je eigen week samen, ziet bij elke oefening hoe je ze uitvoert, vinkt je sets af en ziet jezelf week na week sterker worden. Voor de gym, thuis, lopen, Hyrox, yoga en kine-oefeningen.

𝙃𝙚𝙡𝙥 𝙟𝙚 𝙢𝙞𝙟 𝙤𝙢 𝙝𝙚𝙢 𝙞𝙣 𝙙𝙚 𝙋𝙡𝙖𝙮 𝙎𝙩𝙤𝙧𝙚 𝙩𝙚 𝙠𝙧𝙞𝙟𝙜𝙚𝙣?
Google laat dat pas toe als minstens 12 mensen met een Android-telefoon de app 14 dagen na elkaar testen. Daar heb ik jou voor nodig!

𝙒𝙖𝙩 𝙫𝙧𝙖𝙖𝙜 𝙞𝙠?
1. Meld je aan en installeer de app, alles staat stap voor stap op https://fptfit.app/testen.html
2. Laat hem op je telefoon staan. Ik laat weten wanneer de 14 dagen beginnen.
3. Probeer hem af en toe uit en zeg me eerlijk wat je ervan vindt. Gewoon wat rondkijken in je zetel mag ook 😄

𝙃𝙚𝙗 𝙟𝙚 𝙚𝙚𝙣 𝙞𝙋𝙝𝙤𝙣𝙚?
Je telt niet mee voor de 12, maar je mening wel! Open https://fptfit.app in Safari.

𝙆𝙚𝙣 𝙟𝙚 𝙣𝙤𝙜 𝙞𝙚𝙢𝙖𝙣𝙙 𝙙𝙞𝙚 𝙨𝙥𝙤𝙧𝙩?
Stuur dit gerust door. Alvast bedankt! 🙏
```

Engels:

```text
Hi! I made an app that guides your training from start to finish: FPT 💪

You pick a program or put together your own week, see how to do every exercise, tick off your sets and watch yourself get stronger week after week. For the gym, at home, running, Hyrox, yoga and physio exercises.

𝙒𝙞𝙡𝙡 𝙮𝙤𝙪 𝙝𝙚𝙡𝙥 𝙢𝙚 𝙜𝙚𝙩 𝙞𝙩 𝙞𝙣𝙩𝙤 𝙩𝙝𝙚 𝙋𝙡𝙖𝙮 𝙎𝙩𝙤𝙧𝙚?
Google only allows that once at least 12 people with an Android phone have tested the app for 14 days in a row. That is where I need you!

𝙒𝙝𝙖𝙩 𝙖𝙢 𝙄 𝙖𝙨𝙠𝙞𝙣𝙜?
1. Sign up and install the app, everything is explained step by step at https://fptfit.app/testen.html
2. Keep it on your phone. I will let you know when the 14 days begin.
3. Try it now and then and tell me honestly what you think. Just looking around from your couch is fine too 😄

𝘿𝙤 𝙮𝙤𝙪 𝙝𝙖𝙫𝙚 𝙖𝙣 𝙞𝙋𝙝𝙤𝙣𝙚?
You don't count towards the 12, but your opinion does! Open https://fptfit.app in Safari.

𝙆𝙣𝙤𝙬 𝙨𝙤𝙢𝙚𝙤𝙣𝙚 𝙚𝙡𝙨𝙚 𝙬𝙝𝙤 𝙬𝙤𝙧𝙠𝙨 𝙤𝙪𝙩?
Feel free to forward this. Thank you! 🙏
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
