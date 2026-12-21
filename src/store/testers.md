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
| Nu | **Google Group maken**: https://groups.google.com → Groep maken. Naam `fptfit-testers`, e-mail `fptfit-testers@googlegroups.com`. Instellingen: *Wie kan zoeken*: iedereen op het web; *Wie kan lid worden*: iedereen kan lid worden; *Wie kan berichten bekijken / posten*: alleen eigenaars (dan krijgen testers geen mails). Is de naam al bezet, kies een andere en laat `testen.html` aanpassen. | jij |
| Nu | **Testers vragen** met het bericht hieronder (WhatsApp, mail, sportclub). Vraag alleen mensen met een **Android**-telefoon. Houd bij wie ja zei (tabel onderaan). | jij |
| Na het account | Play Console → app maken (`app.fptfit`, gratis) → Testen → **Gesloten testen** → track maken → Testers: **Google Group** `fptfit-testers@googlegroups.com` toevoegen. | jij |
| Na het account | `npm run aab` in `native/` (ondertekend, versionCode 1), uploaden in die track, de verplichte formulieren invullen (App-inhoud, Gegevensveiligheid, Gezondheidsapps: alles staat in `listing.md`) en uitrollen. Eerste beoordeling: enkele dagen. | jij + Claude |
| Na goedkeuring | Testers het tweede bericht sturen: "het kan nu". De 14 dagen tellen vanaf het moment dat er 12 ingeschreven zijn. | jij |
| Dag 1–14 | Na een week een herinnering sturen (derde bericht). Fouten die binnenkomen oplossen en als nieuwe versie (versionCode +1) in dezelfde track zetten: dat telt mee als "je hebt iets met de feedback gedaan". | jij + Claude |
| Dag 15 | Dashboard → **Productietoegang aanvragen**. Beantwoord eerlijk: hoeveel testers, wat ze deden, wat je veranderde (houd daarom de lijst met aanpassingen bij). | jij |

Het opt-in-adres is altijd `https://play.google.com/apps/testing/app.fptfit`; het werkt pas als de gesloten track
uitgerold is en de tester in de groep zit.

## Bericht 1: vragen (nu)

> Hoi! Ik heb een app gemaakt om je fitness bij te houden: FPT (schema's, sets afvinken, rusttimer, je vooruitgang).
> Voor ik hem in de Play Store mag zetten, moeten 12 mensen hem 14 dagen testen. Heb jij een Android-telefoon en wil
> je me helpen? Het kost je 5 minuten om te installeren, daarna moet je hem gewoon 2 weken laten staan (en als je
> wil, eens gebruiken in de fitness). Ik stuur je de link zodra het zover is. 💪

Engels:

> Hi! I built an app to track your workouts: FPT (programs, ticking off sets, rest timer, your progress). Before it
> can go into the Play Store, 12 people need to test it for 14 days. Do you have an Android phone and want to help?
> Installing takes 5 minutes, then just keep it for 2 weeks (and use it at the gym if you like). I'll send you the
> link when it's ready. 💪

## Bericht 2: het kan nu (na goedkeuring van de track)

> Het is zover! Alles staat op deze pagina: https://fptfit.app/testen.html
> 1) lid worden van de testgroep, 2) tester worden, 3) installeren. Gebruik het Google-account van je Play Store.
> Laat de app 14 dagen staan, ook als je hem niet gebruikt. Iets raars gezien? Instellingen → Back-up en gegevens →
> Probleem melden. Merci!

## Bericht 3: herinnering (na 7 dagen)

> Halfweg! Nog 7 dagen. Laat FPT nog even staan (niet verwijderen 🙏). Heb je hem al eens gebruikt? Alles wat je
> onduidelijk of stom vond, wil ik graag horen.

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
