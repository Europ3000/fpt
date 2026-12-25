# Crews: ontwerp

Status: ontwerp van 25 december 2026. Er is niets gebouwd en niets uitgevoerd op Supabase. De SQL hieronder is wel geprobeerd in een lege, lokale Postgres (zie [Controle](#controle-van-de-sql)). De juridische stukken zijn een lezing van de bronnen, geen juridisch advies.

## 1. In het kort

Een crew is een besloten groepje van 2 tot 10 mensen met één gezamenlijk weekdoel. Je komt erin via een uitnodigingslink. Je ziet van elkaar per week twee getallen, het aantal trainingen en de minuten, en je kunt elkaar één van vijf vaste reacties geven. Geen chat, geen foto's, geen ranglijst op kilo's.

Vier uitgangspunten bepalen de rest:

1. **Zo weinig mogelijk delen.** Alleen twee weekgetallen verlaten je eigen gegevens, niet de trainingen zelf.
2. **Alleen wat je zelf in FPT logt, telt mee.** Alles met een externe herkomst (Strava, intervals.icu, Health Connect, bestanden) blijft erbuiten. Dat is strenger dan alleen Strava weglaten, maar het is de enige regel die lekken via een omweg uitsluit (hoofdstuk 5).
3. **Bijna geen vrije tekst.** De crewnaam kies je uit woordenlijsten; alleen je schermnaam typ je zelf.
4. **Toch de volledige veiligheidsregels.** Google Play kent geen uitzondering voor kleine groepen of vaste reacties, dus voorwaarden aanvaarden, melden en blokkeren zitten al in de eerste versie.

**Eerst beslissen:** Crews lijkt op functies van Strava zelf. Wie de Strava API gebruikt, mag geen app maken die Strava's functies nabootst. Zie [keuze 1](#11-keuzes-voor-de-eigenaar).

## 2. Schermen en gebruikersstroom

Plaats: een blok **Crews** boven "Gekoppelde apps" in het paneel Delen (`#friends`). Zit je in een crew, dan komt er ook een klein kaartje op Vandaag met de stand van de week. Geen nieuw tabblad. Zonder account toont het blok alleen uitleg en een knop Inloggen; in de rest van de app verandert niets.

### Een crew maken

1. Delen → Crews → **Crew maken**. Niet ingelogd: eerst inloggen, daarna ga je hier verder.
2. **Leeftijd**: "Wat is je geboortedatum?", neutraal gevraagd, zonder te zeggen welk antwoord nodig is. Staat ze al in je profiel, dan wordt die gebruikt. De datum gaat niet naar de crew. Te jong: "Crews is er voor jou nog niet", de rest van FPT werkt gewoon.
3. **Wat je deelt** (eigen scherm, niet over te slaan):
   > Je crew ziet je schermnaam, je aantal trainingen per week, je minuten per week en je reacties. Je crew ziet nooit je oefeningen, gewichten, metingen, notities of kinetherapie. Alleen trainingen die je zelf in FPT logt vanaf vandaag tellen mee.

   Daaronder een vakje dat niet vooraf is aangevinkt, "Ik deel dit met mijn crew en ga akkoord met de crewregels", met een link naar de regels.
4. **Schermnaam** (2–20 tekens), met de tip "Gebruik je voornaam of een bijnaam, geen achternaam". Leeg, niet ingevuld vanuit je account.
5. **Crewnaam**: twee woorden uit vaste lijsten, bijvoorbeeld "Rode Vossen", met een knop ↻ voor een ander voorstel. Zo is de naam in alle 14 talen te tonen en valt er niets te modereren.
6. **Weekdoel**: aantal trainingen samen of minuten samen. Voorstel: 3 trainingen per persoon.
7. **Uitnodigen**: de link delen via het deelmenu van je toestel.

### Uitgenodigd worden

1. Je opent `https://fptfit.app/#crew=<code>`. De code staat na het #-teken, dus de webserver (GitHub Pages) krijgt ze niet te zien. De app haalt ze meteen uit de adresbalk en stuurt ze pas naar Supabase als je ingelogd bent.
2. Je ziet de crewnaam, het doel en het aantal leden, nog geen namen. Zit er iemand in die je geblokkeerd hebt, dan staat dat er ook.
3. Dezelfde stappen 2–4 als hierboven, daarna **Meedoen**.
4. Een verlopen, vervangen of onbekende link geeft altijd dezelfde melding: "Deze uitnodiging werkt niet meer. Vraag een nieuwe." Wie uit de crew gezet is, krijgt die melding ook.

De link is 7 dagen geldig en stopt zodra de eigenaar een nieuwe maakt, ze intrekt of iemand uit de crew zet. Wie de link heeft, kan binnen zolang er plaats is. Dat staat bij de deelknop: "Deel deze link alleen met mensen die je kent."

### Het crewscherm

```
Rode Vossen                          ⋯
Deze week samen
███████████░░░░░  17 van 24 trainingen
‹ Vorige week

Jij      3 trainingen · 140 min   👏 2
Sofie    4 trainingen · 210 min   🔥 1   [Reageer]
Sam      2 trainingen ·  75 min          [Reageer]
Lid      0 trainingen ·   0 min          [Reageer]
```

- Volgorde: jij eerst, dan wie het langst lid is. Bewust niet op aantal, dat zou een ranglijst zijn.
- **Reageer** opent vijf vaste keuzes: 👏 Goed bezig, 💪 Sterk, 🔥 Lekker bezig, 🎉 Gelukt, 🤝 Samen. Geen negatieve. Eén reactie per persoon per week; nog eens tikken haalt ze weg.
- "Lid" staat er bij een naam die na meldingen verborgen is.
- Tik op een lid → **Melden** en **Blokkeren** als twee aparte knoppen; voor de eigenaar ook **Uit crew zetten**.
- ⋯ → Uitnodigen, Weekdoel aanpassen, Link intrekken (eigenaar), Mijn schermnaam, Wat deel ik?, Crewregels, Crew verlaten.
- Doel gehaald: een regel "Doel gehaald, samen!". Een gemist doel krijgt geen rood of verwijt, en nul trainingen krijgt geen melding aan de anderen.

Er zijn geen pushmeldingen en geen live verbinding: de app haalt de stand op bij het openen en na Einde training. Offline toont ze de laatste stand met "Bijgewerkt om …".

### Challenges (fase 2)

De eigenaar zet één challenge tegelijk klaar: 1 tot 4 hele weken, een gezamenlijk doel in trainingen of minuten. Bijvoorbeeld "Januari: samen 60 trainingen". De stand is de som van de weekgetallen die er al zijn, dus er wordt niets extra gedeeld. Er is geen winnaar en geen stand per persoon.

Tegen overdrijven, ook omdat jongeren meedoen: per dag telt hoogstens 1 training en 300 minuten. Meer trainen op één dag levert dus geen extra trainingen op.

## 3. Wat er precies gedeeld wordt

| Zichtbaar voor je crew | Waar het vandaan komt |
|---|---|
| Schermnaam | Zelf getypt, per crew apart |
| Aantal trainingen per week (0–7) | Dagen met een meetellende training van minstens 10 minuten |
| Minuten per week (0–2100) | Tijd van je sets plus de minuten van je zelf gelogde cardio |
| Je reacties, en dat je lid of eigenaar bent | Je tikt ze zelf aan |

| Nooit gedeeld | Hoe dat geborgd is |
|---|---|
| Gewichten, sets, herhalingen, records | Er is geen kolom voor |
| Lichaamsgewicht, metingen, slaap, hartslag, geboortedatum | Er is geen kolom voor |
| Notities, oefeningen, soort sport, schema's | Er is geen kolom voor |
| Kinetherapie | Die dagen tellen niet mee, ook niet als aantal (zie hieronder) |
| Op welke dag of welk uur je trainde | Alleen weektotalen; de server krijgt geen dagen |
| Alles van Strava, intervals.icu, Garmin, Health Connect, Apple Health of een bestand | Filter op herkomst (hoofdstuk 5) |
| E-mailadres en gebruikers-ID | De functies geven alleen een lid-ID terug dat per crew anders is |

**Kinetherapie.** Een dag met een label van een kineschema telt helemaal niet mee. Zo'n dag gemengd meetellen zou alsnog iets over een blessure kunnen verklappen. Daarnaast telt een oefening uit `KINE_EX` nooit mee, ook niet in een eigen schema. Wie revalideert, ziet dus een lager getal; het scherm "Wat deel ik?" zegt dat alleen tegen jezelf.

**Vanaf wanneer.** Alleen trainingen vanaf de dag dat je lid werd. Wat je eerder deed, gaat niet mee.

**Vertrouwen.** Het toestel rekent de twee getallen uit en stuurt ze op. De server kan ze niet controleren zonder in je logboek te kijken, en dat is precies wat we niet willen. Iemand kan dus vals spelen. In een groepje bekenden zonder prijzen is dat aanvaardbaar.

## 4. Techniek in de app

- Nieuw bestand `src/js/crews.js`, en `src/css/crews.css` als dat nodig blijkt. Oproepen gaan met gewone `fetch` naar `/rest/v1/rpc/<functie>`, zoals de sync nu al werkt; het adres staat al in de CSP.
- Foutcodes van de server (`crew:full`, `crew:invite`, …) worden in de app vertaald. Woorden van de crewnaam en alle teksten krijgen regels in een `.tsv`.
- `nativeUrl` (`src/js/startup.js`) laat nu alleen `#share=` en `#move=` door; `#crew=` moet erbij. `obByLink` (`src/js/move.js`) ook, zodat een nieuwe gebruiker niet eerst de rondleiding krijgt.
- Getallen opsturen: na Einde training, na een wijziging in het logboek en bij het opstarten, telkens voor deze en vorige week. De waarde vervangt de vorige, dus twee toestellen tellen niet dubbel.
- De crewgegevens staan niet in `fpt_store` en gaan niet door de bestaande sync of in de back-up. Lokaal alleen een kopie voor offline (`fpt.crews`), die bij uitloggen verdwijnt.

De berekening staat op één plek, zodat er maar één ding te testen is (schets):

```js
// Alleen wat je zelf in FPT logde. Een herkomst (src), ook een die we nog niet kennen, telt nooit mee.
const crewCardio = s => (s.cardio || []).filter(c => !c.src);
function crewDay(date){                                   // minuten die meetellen, 0 = geen training
  const s = log[date]; if (!s || (s.days || []).some(isKineLabel)) return 0;
  const t = Object.values(s.ex || {}).filter(e => !isKineExercise(e.name)).flatMap(e => e.sets).map(x => Date.parse(x.t)).sort((a, b) => a - b);
  const lift = t.length > 1 ? (t[t.length - 1] - t[0]) / 60000 + 3 : t.length * 2.5;
  const min = lift + crewCardio(s).reduce((a, c) => a + (c.min || 0), 0);
  return min < 10 ? 0 : Math.min(300, Math.round(min));
}
```

`isKineLabel` en `isKineExercise` bestaan nog niet; ze vergelijken met de namen van de kineschema's en hun dagen (oude dagnamen staan in `KINE_WAS`) en met `KINE_EX`.

## 5. Strava en andere bronnen buiten crews houden

### Wat de regels zeggen

Gelezen op 25 december 2026: de Strava API Agreement en de API Policy, beide geldig sinds 1 juni 2026. Let op: de Nederlandse pagina toont nog de versie van november 2024. De Engelse gaat voor (artikel 14.3).

| Regel | Gevolg voor crews |
|---|---|
| Policy 2.3: gegevens van een gebruiker mag je alleen aan díé gebruiker tonen, ook als ze op Strava openbaar zijn. De Agreement zegt hetzelfde. | Strava-activiteiten mogen niet zichtbaar zijn voor crewleden. |
| Policy 5.4: Strava-gegevens niet samenvoegen met andere klantgegevens, en dat geldt ook voor wat ervan is afgeleid. | Ook meetellen in een totaal of een aantal mag niet. "Anoniem optellen" is geen uitweg. |
| Policy 6.1: verwoordt een uitzondering voor apps met een capaciteit van 9.999 atleten of minder. | Onduidelijk en in strijd met 2.3. Niet op steunen zonder schriftelijk antwoord van Strava. |
| Agreement, inleiding: niet delen met anderen zonder uitdrukkelijke toestemming; Policy 5.13 noemt ook toestemming. | Toestemming lijkt een opening, maar 2.3 kent die uitzondering niet. Een vinkje "deel ook Strava" doen we dus niet. |
| Agreement, inleiding: geen app die concurreert met Strava of functies ervan nabootst. | Raakt Crews zelf, los van de gegevens. Zie [keuze 1](#11-keuzes-voor-de-eigenaar). |
| Agreement 2.3: "Strava Data" is wat je via de API krijgt; de rest is van je eigen app. | Een training die in FPT gelogd is en daarna naar Strava gaat, blijft van FPT en mag meetellen. |

### Waarom alles met `src` erbuiten blijft

Alleen op `src === "strava"` filteren is niet genoeg:

| Bron | In het logboek | Risico | Regel |
|---|---|---|---|
| Strava | `src: "strava"` | Rechtstreeks verboden | Telt niet mee |
| Health Connect / Apple Health | `src: "health"` | Andere apps, ook Strava, kunnen daar activiteiten zetten; FPT bewaart alleen de naam van de bron-app (`dev`). Google eist bovendien uitdrukkelijke toestemming voor doorgifte van Health Connect-gegevens. | Telt niet mee |
| intervals.icu | `src: "intervals"` | FPT slaat Strava-activiteiten daar al over, maar de voorwaarden houden de beperkingen van de oorspronkelijke bron, zoals Garmin, in stand | Telt niet mee |
| .fit / .tcx / .gpx | `src: "file"` | Kan een export van Strava zijn; dat is niet betrouwbaar te zien | Telt niet mee |
| Zelf gelogd in FPT | geen `src` | Geen | Telt mee |

De regel is dus een witte lijst: **geen herkomst, dan telt het mee**. Een nieuwe koppeling blijft vanzelf buiten crews.

Vijf plekken waar het toch mis kan gaan:

1. **`s.days`.** `importActivity` voegt bij elke import een daglabel toe. Tellen op daglabels, of op "er staat iets op deze dag", laat Strava meetellen. Tel alleen sets en cardio zonder `src`.
2. **Bestaande tellers.** `daySummary` en de tellers voor de weekplanning rekenen geïmporteerde activiteiten mee. Niet hergebruiken voor crews.
3. **Zelf gelogd, daarna aangevuld.** Vindt `importActivity` een loop die je al zelf logde, dan vult `withRunData` onder meer afstand, hartslag en `dyn` aan, zonder `src` te zetten. `min` blijft van jou. Crews mag daarom alleen `min` gebruiken. Wil je later afstand delen, dan moet eerst per veld de herkomst bewaard worden.
4. **Aangepast in het logboek.** Wie de minuten van een Strava-activiteit wijzigt, houdt `src`. Dat moet zo blijven.
5. **Zeg het niet aan anderen.** Geen tekst als "Sam heeft ook Strava-activiteiten". Alleen jijzelf ziet bij "Wat deel ik?" de zin: "2 activiteiten uit gekoppelde apps tellen niet mee in je crew."

Dezelfde loop zelf nog eens loggen om hem te laten tellen kan alleen als FPT hem niet als dubbel herkent. Dat is dan een eigen invoer van de gebruiker.

### Tests die erbij horen (`tests/crews.test.js`)

- Een week met alleen Strava-, intervals-, health- en bestandsactiviteiten geeft 0 trainingen en 0 minuten.
- Dezelfde week met en zonder die activiteiten geeft hetzelfde resultaat, ook op een dag met eigen sets.
- Een onbekende `src` telt niet mee.
- Een zelf gelogde loop houdt na aanvulling door Strava dezelfde minuten.
- Een kinedag en een kine-oefening in een eigen schema tellen niet mee.
- Het verzoek aan de server bevat alleen crew, week en twee getallen.

## 6. Google Play: gebruikersinhoud

Google noemt het gebruikersinhoud (UGC) zodra andere gebruikers van de app het kunnen zien, ook als dat er maar enkele zijn. Schermnamen vallen daar zeker onder. Reacties en getallen noemt het beleid niet apart; we behandelen ze mee als UGC.

| Eis van Google Play | In dit ontwerp |
|---|---|
| Voorwaarden aanvaarden vóór je iets plaatst, niet over te slaan, los van het privacybeleid | Eigen stap met niet-aangevinkt vakje; de server weigert zonder de juiste versie (`terms`) |
| Ongewenste inhoud en gedrag omschrijven en verbieden | Nieuw hoofdstuk Crewregels in `terms.html` |
| Modereren op een manier die bij de inhoud past | Vaste crewnamen en reacties, naamfilter, verborgen naam na 2 melders, beheerder die meldingen bekijkt |
| In de app inhoud én gebruikers kunnen melden | Knop Melden bij elk lid |
| Gebruikers kunnen blokkeren (verplicht bij interactie één op één, zoals een reactie) | Knop Blokkeren bij elk lid, los van Melden |
| Optreden, en op tijd | Doel: elke melding binnen 48 uur bekeken. Google noemt zelf geen termijn |
| De vragenlijst voor de inhoudsclassificatie juist invullen | Opnieuw invullen vóór de release (hoofdstuk 9) |

Een besloten groep verlaagt de eisen nauwelijks: ook dan is melden verplicht.

Niet gevonden bij de bron: of een vaste reactie als UGC telt, en de letterlijke vragen van de classificatie. Die vragen staan alleen in Play Console.

**Europese regels.** Onder de Digital Services Act is FPT met Crews waarschijnlijk een hostingdienst: opslag van informatie op verzoek van een gebruiker (artikel 3). Dan gelden ook voor een heel klein bedrijf een contactpunt (11, 12), duidelijke regels (14), een meldweg (16), een motivering bij een maatregel (17) en melding aan de politie bij een ernstige bedreiging (18). Een online platform met extra plichten is het waarschijnlijk niet, omdat een besloten groep geen onbeperkt publiek is. Overweging 14, die dat laatste moet bevestigen, kon ik niet openen.

**iPhone.** Apple stelt voor zover ik weet vergelijkbare eisen (App Review Guideline 1.2: filter, melden, blokkeren, contactgegevens). Niet nagekeken; doen vóór een iOS-release.

## 7. Verlaten, blokkeren, melden en verwijderen

| Actie | Wie | Wat er gebeurt |
|---|---|---|
| **Crew verlaten** | Elk lid | Je naam, weekgetallen en reacties in die crew zijn meteen weg. Het totaal daalt mee. De eigenaar vertrekt: wie het langst lid is, neemt over. De laatste vertrekt: de crew is weg. |
| **Uit crew zetten** | Eigenaar | Zelfde gevolg, en die persoon kan niet terug. De uitnodigingslink vervalt. |
| **Blokkeren** | Elk lid | Jullie zien elkaar niet meer, in geen enkele crew, en kunnen niet op elkaar reageren. Bestaande reacties tussen jullie zijn weg. Opheffen kan bij Crews → Geblokkeerd. |
| **Melden** | Elk lid | Reden kiezen: naam, valt me lastig, te jong, iets anders. Geen vrije tekst; wie meer wil zeggen, mailt. Daarna de vraag of je ook wilt blokkeren. De gemelde persoon hoort niet wie meldde. |
| **Account verwijderen** | Jezelf | Alles hierboven in één keer, ook je naam in meldingen en in blokkeerlijsten van anderen. |

Grenzen om eerlijk over te zijn in de app: na blokkeren telt de ander nog mee in het gezamenlijke totaal, dus in een klein groepje kan iemand afleiden dat er een blokkering is. De blokkeermelding zegt daarom: "Wil je helemaal geen contact, verlaat dan de crew." Uitloggen of het toestel wissen (`wipeDevice`) haalt je niet uit een crew; de tekst daar moet dat vermelden.

### Meldingen afhandelen

1. Een Database Webhook op nieuwe rijen in `fpt_crew_report` roept een kleine Edge Function op die via Resend een mail stuurt naar het beheeradres: alleen het nummer van de melding en de reden, geen namen.
2. De beheerder kijkt in de tabel (SQL Editor) en kiest: niets, naam verborgen houden, naam vrijgeven, uit de crew halen, of uitsluiten van alle crews via `fpt_crew_stop`. Een uitgesloten gebruiker kan nog kijken, verlaten en zijn account verwijderen; de rest van FPT blijft werken.
3. Bij een maatregel krijgt de gebruiker een mail met de reden en hoe hij kan reageren.
4. `closed_at` en `outcome` invullen. Afgehandelde meldingen verdwijnen na 6 maanden.

Bij een melding "te jong" mailt de beheerder eerst; er wordt geen identiteitsbewijs gevraagd.

### Wijziging in `supabase/functions/account`

Vóór de lus die `fpt_links` en `fpt_store` leegmaakt:

```ts
// Crews: membership, week totals, reactions, blocks, and the name in reports and in other people's block lists.
const { error: crewError } = await db.rpc("crew_forget", { p_user: uid });
if (crewError) throw crewError;
```

Eerst de SQL draaien, dan pas de functie opnieuw uitrollen, anders mislukt elke accountverwijdering. Alle tabellen verwijzen ook met `on delete cascade` of `set null` naar `auth.users`, zodat ledengegevens ook verdwijnen als iemand een gebruiker in het dashboard verwijdert. De naam in een melding blijft dan wel staan: roep in dat geval eerst `crew_forget` op.

## 8. Supabase: tabellen, toegang en limieten

### Toegangsregels

De tabellen hebben row level security aan **zonder policies en zonder rechten**, zoals `fpt_links` nu al. De app leest en schrijft alleen via functies. Dat is hier veiliger dan policies per tabel: blokkeren werkt op één plek, de uitnodigingscode en gebruikers-ID's lekken nooit mee, en limieten kunnen niet omzeild worden door rechtstreeks in een tabel te schrijven.

| Wat | Wie mag het | Afgedwongen in |
|---|---|---|
| Crew en leden lezen | Leden; geblokkeerden zien elkaar niet | `crew_view` |
| Voorbeeld voor je lid wordt | Ingelogd, met geldige code; zonder namen | `crew_peek` |
| Lid worden | Ingelogd, geldige code, regels aanvaard, niet verbannen | `crew_join` |
| Weekgetallen schrijven | Alleen je eigen, alleen deze en vorige week | `crew_push` |
| Reageren | Leden van dezelfde crew, niet op jezelf, niet bij blokkering | `crew_react` |
| Doel, link, uit crew zetten | Eigenaar | `crew_goal`, `crew_invite`, `crew_invite_stop`, `crew_kick` |
| Meldingen lezen | Niemand via de app | – |
| Wissen bij accountverwijdering, opruimen | Alleen de server | `crew_forget`, `crew_tidy` |
| Alles | Nooit zonder login (`anon`) | Rechten onderaan de SQL |

### Limieten

| Limiet | Waarde |
|---|---|
| Leden per crew | 10 |
| Crews per persoon | 3 |
| Uitnodiging | 1 geldige link per crew, 7 dagen, 244 bits willekeurig; alleen de hash wordt bewaard |
| Reacties | 1 per persoon per week per lid, 5 soorten |
| Weekgetallen | 0–7 trainingen, 0–2100 minuten |
| Schermnaam | 2–20 tekens, geen adressen, geen 4 cijfers na elkaar, geen onzichtbare tekens |
| Meldingen | 10 per dag per persoon, dezelfde melding één keer |
| Bewaren | Weekgetallen en reacties 6 weken, afgehandelde meldingen 6 maanden |

Hoogstens 3 crews × 6 weken × een kleine rij per persoon: dit past ruim in het gratis plan. Er is geen teller op het aantal oproepen per minuut; de grenzen hierboven houden de opslag klein, en de algemene limieten van Supabase vangen de rest op.

### SQL, fase 1

Later te bewaren als `supabase/crews.sql`.

```sql
-- FPT Crews, fase 1. VOORSTEL, nog niet uitgevoerd. Eén keer draaien na schema.sql, eerst in een testproject.
-- Alle tabellen: RLS aan, geen policy en geen rechten. De app komt er alleen bij via de functies hieronder.

create table public.fpt_crew (
  id uuid primary key default gen_random_uuid(),
  word1 smallint not null check (word1 between 0 and 23),        -- crewnaam = twee woorden uit vaste lijsten in de app
  word2 smallint not null check (word2 between 0 and 47),
  goal_kind text not null check (goal_kind in ('trainings', 'minutes')),
  goal int not null,
  created_at timestamptz not null default now(),
  constraint fpt_crew_goal check ((goal_kind = 'trainings' and goal between 1 and 70) or (goal_kind = 'minutes' and goal between 10 and 21000))
);

create table public.fpt_crew_member (
  id uuid primary key default gen_random_uuid(),                 -- dit id zien anderen, nooit user_id
  crew_id uuid not null references public.fpt_crew (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 2 and 20),
  name_off boolean not null default false,                       -- naam verborgen na meldingen of door de beheerder
  role text not null default 'member' check (role in ('owner', 'member')),
  terms text not null,                                           -- aanvaarde versie van de crewregels
  joined_at timestamptz not null default now(),
  unique (crew_id, user_id)
);
create index fpt_crew_member_user on public.fpt_crew_member (user_id);

-- Alles wat er over je trainingen gedeeld wordt: twee getallen per week.
create table public.fpt_crew_week (
  member_id uuid not null references public.fpt_crew_member (id) on delete cascade,
  week date not null check (extract(isodow from week) = 1),      -- maandag
  trainings smallint not null check (trainings between 0 and 7),
  minutes smallint not null check (minutes between 0 and 2100),
  primary key (member_id, week)
);

create table public.fpt_crew_react (
  from_id uuid not null references public.fpt_crew_member (id) on delete cascade,
  to_id uuid not null references public.fpt_crew_member (id) on delete cascade,
  week date not null check (extract(isodow from week) = 1),
  kind smallint not null check (kind between 0 and 4),
  primary key (from_id, to_id, week),                            -- één reactie per persoon per week
  check (from_id <> to_id)
);
create index fpt_crew_react_to on public.fpt_crew_react (to_id, week);

create table public.fpt_crew_invite (                            -- hoogstens één geldige link per crew
  crew_id uuid primary key references public.fpt_crew (id) on delete cascade,
  hash bytea not null unique,                                    -- sha256 van de code; de code zelf staat nergens
  expires_at timestamptz not null
);

create table public.fpt_crew_ban (                               -- uit deze crew verwijderd: niet opnieuw binnen
  crew_id uuid not null references public.fpt_crew (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  primary key (crew_id, user_id)
);

create table public.fpt_crew_block (                             -- persoonlijk, geldt in elke crew en in twee richtingen
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  blocked_id uuid not null references auth.users (id) on delete cascade,
  name text not null,                                            -- om de blokkering te kunnen terugvinden en opheffen
  unique (user_id, blocked_id),
  check (user_id <> blocked_id)
);
create index fpt_crew_block_blocked on public.fpt_crew_block (blocked_id);

create table public.fpt_crew_report (
  id uuid primary key default gen_random_uuid(),
  crew_id uuid,
  reporter uuid references auth.users (id) on delete set null,
  reported uuid references auth.users (id) on delete set null,
  name text,                                                     -- de gemelde naam op dat moment
  reason text not null check (reason in ('name', 'unwanted', 'age', 'other')),
  created_at timestamptz not null default now(),
  closed_at timestamptz,
  outcome text
);
create index fpt_crew_report_reporter on public.fpt_crew_report (reporter, created_at);

create table public.fpt_crew_stop (                              -- door de beheerder uitgesloten van alle crews
  user_id uuid primary key references auth.users (id) on delete cascade,
  until timestamptz not null default 'infinity',
  reason text not null
);

alter table public.fpt_crew enable row level security;
alter table public.fpt_crew_member enable row level security;
alter table public.fpt_crew_week enable row level security;
alter table public.fpt_crew_react enable row level security;
alter table public.fpt_crew_invite enable row level security;
alter table public.fpt_crew_ban enable row level security;
alter table public.fpt_crew_block enable row level security;
alter table public.fpt_crew_report enable row level security;
alter table public.fpt_crew_stop enable row level security;
revoke all on public.fpt_crew, public.fpt_crew_member, public.fpt_crew_week, public.fpt_crew_react, public.fpt_crew_invite,
  public.fpt_crew_ban, public.fpt_crew_block, public.fpt_crew_report, public.fpt_crew_stop from public, anon, authenticated;

-- ---------- Hulpfuncties (niet oproepbaar door de app) ----------
-- Wie ben ik? Fout als je niet ingelogd bent, en bij p_write ook als je uitgesloten bent.
create function public.fpt_crew_uid(p_write boolean) returns uuid
language plpgsql stable security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'crew:login'; end if;
  if p_write and exists (select 1 from public.fpt_crew_stop s where s.user_id = u and s.until > now()) then raise exception 'crew:stopped'; end if;
  return u;
end $$;

-- Mijn lidmaatschap van deze crew; fout als ik geen lid ben (zelfde fout als de crew niet bestaat).
create function public.fpt_crew_me(p_crew uuid, p_write boolean) returns public.fpt_crew_member
language plpgsql stable security definer set search_path = '' as $$
declare m public.fpt_crew_member;
begin
  select * into m from public.fpt_crew_member x where x.crew_id = p_crew and x.user_id = public.fpt_crew_uid(p_write);
  if not found then raise exception 'crew:none'; end if;
  return m;
end $$;

create function public.fpt_crew_blocked(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.fpt_crew_block x where (x.user_id = a and x.blocked_id = b) or (x.user_id = b and x.blocked_id = a))
$$;

-- Alleen deze en vorige week (met een dag speling voor tijdzones).
create function public.fpt_crew_week_ok(p_week date) returns void
language plpgsql stable set search_path = '' as $$
begin
  if p_week is null or extract(isodow from p_week) <> 1 or p_week not between current_date - 14 and current_date + 1 then raise exception 'crew:week'; end if;
end $$;

-- Geen adressen, telefoonnummers of onzichtbare tekens in een naam.
create function public.fpt_crew_name(p_name text) returns text
language plpgsql immutable set search_path = '' as $$
declare n text := btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g'));
begin
  if char_length(n) not between 2 and 20 or n ~ '[[:cntrl:]<>@/\\:#]' or n ~ '[^ ]\.[^ ]' or n ~ '[0-9]{4}'
     or n ~ '[\u200B\u200E\u200F\u202A-\u202E\u2060-\u2069\uFEFF]' then raise exception 'crew:name'; end if;
  return n;
end $$;

-- Laatste lid weg: crew weg. Eigenaar weg: wie er het langst bij is, neemt over.
create function public.fpt_crew_after_leave() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.fpt_crew c where c.id = old.crew_id for update;
  if not found then return null; end if;
  if not exists (select 1 from public.fpt_crew_member m where m.crew_id = old.crew_id) then
    delete from public.fpt_crew c where c.id = old.crew_id;
  elsif not exists (select 1 from public.fpt_crew_member m where m.crew_id = old.crew_id and m.role = 'owner') then
    update public.fpt_crew_member set role = 'owner'
      where id = (select m.id from public.fpt_crew_member m where m.crew_id = old.crew_id order by m.joined_at, m.id limit 1);
  end if;
  return null;
end $$;
create trigger fpt_crew_after_leave after delete on public.fpt_crew_member for each row execute function public.fpt_crew_after_leave();

-- Lid worden, met de limieten: 10 leden per crew, 3 crews per persoon. Slot op de crew en op de persoon.
create function public.fpt_crew_add(p_crew uuid, p_user uuid, p_name text, p_terms text, p_role text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_terms is distinct from '2027-01' then raise exception 'crew:terms'; end if;      -- versie van de crewregels
  perform pg_advisory_xact_lock(hashtextextended('fpt_crew:' || p_user::text, 0));
  perform 1 from public.fpt_crew c where c.id = p_crew for update;
  if (select count(*) from public.fpt_crew_member m where m.user_id = p_user) >= 3 then raise exception 'crew:max_crews'; end if;
  if (select count(*) from public.fpt_crew_member m where m.crew_id = p_crew) >= 10 then raise exception 'crew:full'; end if;
  insert into public.fpt_crew_member (crew_id, user_id, name, terms, role) values (p_crew, p_user, public.fpt_crew_name(p_name), p_terms, p_role);
end $$;

-- ---------- Wat de app mag oproepen (rpc) ----------
create function public.crew_create(p_word1 int, p_word2 int, p_kind text, p_goal int, p_name text, p_terms text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.fpt_crew_uid(true); c uuid;
begin
  insert into public.fpt_crew (word1, word2, goal_kind, goal) values (p_word1, p_word2, p_kind, p_goal) returning id into c;
  perform public.fpt_crew_add(c, u, p_name, p_terms, 'owner');
  return c;
end $$;

-- Nieuwe uitnodigingscode (de vorige vervalt). De app maakt er https://fptfit.app/#crew=<code> van.
create function public.crew_invite(p_crew uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare m public.fpt_crew_member := public.fpt_crew_me(p_crew, true); t text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
begin
  if m.role <> 'owner' then raise exception 'crew:owner'; end if;
  insert into public.fpt_crew_invite (crew_id, hash, expires_at) values (p_crew, sha256(convert_to(t, 'UTF8')), now() + interval '7 days')
    on conflict (crew_id) do update set hash = excluded.hash, expires_at = excluded.expires_at;
  return t;
end $$;

create function public.crew_invite_stop(p_crew uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare m public.fpt_crew_member := public.fpt_crew_me(p_crew, false);
begin
  if m.role <> 'owner' then raise exception 'crew:owner'; end if;
  delete from public.fpt_crew_invite i where i.crew_id = p_crew;
end $$;

-- Welke crew hoort bij deze code? Ongeldig, verlopen en verbannen geven dezelfde fout.
create function public.fpt_crew_by_code(p_code text, p_user uuid) returns uuid
language plpgsql stable security definer set search_path = '' as $$
declare c uuid;
begin
  select i.crew_id into c from public.fpt_crew_invite i where i.hash = sha256(convert_to(coalesce(p_code, ''), 'UTF8')) and i.expires_at > now()
    and not exists (select 1 from public.fpt_crew_ban b where b.crew_id = i.crew_id and b.user_id = p_user);
  if c is null then raise exception 'crew:invite'; end if;
  return c;
end $$;

-- Voor je lid wordt: naam, doel en aantal leden, geen namen van leden. blocked = er zit iemand in die jij blokkeerde.
create function public.crew_peek(p_code text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare u uuid := public.fpt_crew_uid(true); k uuid := public.fpt_crew_by_code(p_code, u);
begin
  return (select jsonb_build_object('crew', c.id, 'word1', c.word1, 'word2', c.word2, 'kind', c.goal_kind, 'goal', c.goal,
      'members', (select count(*) from public.fpt_crew_member m where m.crew_id = k),
      'mine', exists (select 1 from public.fpt_crew_member m where m.crew_id = k and m.user_id = u),
      'blocked', exists (select 1 from public.fpt_crew_member m join public.fpt_crew_block b on b.blocked_id = m.user_id where m.crew_id = k and b.user_id = u))
    from public.fpt_crew c where c.id = k);
end $$;

create function public.crew_join(p_code text, p_name text, p_terms text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.fpt_crew_uid(true); k uuid := public.fpt_crew_by_code(p_code, u);
begin
  if not exists (select 1 from public.fpt_crew_member m where m.crew_id = k and m.user_id = u) then
    perform public.fpt_crew_add(k, u, p_name, p_terms, 'member');
  end if;
  return k;
end $$;

-- Mijn crews, met de dag vanaf wanneer mijn trainingen meetellen.
create function public.crew_mine() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare u uuid := public.fpt_crew_uid(false);
begin
  return coalesce((select jsonb_agg(jsonb_build_object('crew', c.id, 'word1', c.word1, 'word2', c.word2, 'since', m.joined_at, 'owner', m.role = 'owner') order by m.joined_at)
    from public.fpt_crew_member m join public.fpt_crew c on c.id = m.crew_id where m.user_id = u), '[]'::jsonb);
end $$;

-- Eén crew, één week. Wie je blokkeert of wie jou blokkeert, ontbreekt; het totaal telt iedereen.
create function public.crew_view(p_crew uuid, p_week date) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare me public.fpt_crew_member := public.fpt_crew_me(p_crew, false);
begin
  perform public.fpt_crew_week_ok(p_week);
  return (select jsonb_build_object('crew', c.id, 'word1', c.word1, 'word2', c.word2, 'kind', c.goal_kind, 'goal', c.goal, 'me', me.id, 'owner', me.role = 'owner',
    'total', (select coalesce(sum(case when c.goal_kind = 'trainings' then w.trainings else w.minutes end), 0)
      from public.fpt_crew_week w join public.fpt_crew_member m on m.id = w.member_id where m.crew_id = c.id and w.week = p_week),
    'members', (select jsonb_agg(jsonb_build_object('id', m.id, 'name', case when m.name_off then null else m.name end, 'owner', m.role = 'owner',
        'trainings', coalesce(w.trainings, 0), 'minutes', coalesce(w.minutes, 0),
        'reacts', (select coalesce(jsonb_agg(jsonb_build_object('from', r.from_id, 'kind', r.kind)), '[]'::jsonb)
          from public.fpt_crew_react r join public.fpt_crew_member f on f.id = r.from_id
          where r.to_id = m.id and r.week = p_week and not public.fpt_crew_blocked(me.user_id, f.user_id))) order by m.joined_at, m.id)
      from public.fpt_crew_member m left join public.fpt_crew_week w on w.member_id = m.id and w.week = p_week
      where m.crew_id = c.id and not public.fpt_crew_blocked(me.user_id, m.user_id)))
    from public.fpt_crew c where c.id = p_crew);
end $$;

-- Mijn twee getallen van een week. Vervangt de vorige waarde, dus twee toestellen tellen niet dubbel.
create function public.crew_push(p_crew uuid, p_week date, p_trainings int, p_minutes int) returns void
language plpgsql security definer set search_path = '' as $$
declare me public.fpt_crew_member := public.fpt_crew_me(p_crew, true);
begin
  perform public.fpt_crew_week_ok(p_week);
  insert into public.fpt_crew_week (member_id, week, trainings, minutes) values (me.id, p_week, p_trainings, p_minutes)
    on conflict (member_id, week) do update set trainings = excluded.trainings, minutes = excluded.minutes;
end $$;

-- p_kind leeg = reactie weghalen.
create function public.crew_react(p_to uuid, p_week date, p_kind int) returns void
language plpgsql security definer set search_path = '' as $$
declare t public.fpt_crew_member; me public.fpt_crew_member;
begin
  select * into t from public.fpt_crew_member m where m.id = p_to;
  me := public.fpt_crew_me(t.crew_id, true);
  if public.fpt_crew_blocked(me.user_id, t.user_id) then raise exception 'crew:none'; end if;
  perform public.fpt_crew_week_ok(p_week);
  if p_kind is null then delete from public.fpt_crew_react r where r.from_id = me.id and r.to_id = p_to and r.week = p_week; return; end if;
  insert into public.fpt_crew_react (from_id, to_id, week, kind) values (me.id, p_to, p_week, p_kind)
    on conflict (from_id, to_id, week) do update set kind = excluded.kind;
end $$;

create function public.crew_rename(p_crew uuid, p_name text) returns void
language plpgsql security definer set search_path = '' as $$
declare me public.fpt_crew_member := public.fpt_crew_me(p_crew, true);
begin
  if me.name_off then raise exception 'crew:name_off'; end if;      -- eerst kijkt de beheerder naar de melding
  update public.fpt_crew_member set name = public.fpt_crew_name(p_name) where id = me.id;
end $$;

create function public.crew_goal(p_crew uuid, p_kind text, p_goal int) returns void
language plpgsql security definer set search_path = '' as $$
declare me public.fpt_crew_member := public.fpt_crew_me(p_crew, true);
begin
  if me.role <> 'owner' then raise exception 'crew:owner'; end if;
  update public.fpt_crew set goal_kind = p_kind, goal = p_goal where id = p_crew;
end $$;

-- Verlaten: je naam, weken en reacties in deze crew zijn meteen weg (cascade).
create function public.crew_leave(p_crew uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare me public.fpt_crew_member := public.fpt_crew_me(p_crew, false);
begin
  delete from public.fpt_crew_member where id = me.id;
end $$;

-- Eigenaar haalt iemand uit de crew: niet opnieuw binnen, en de link vervalt.
create function public.crew_kick(p_member uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare t public.fpt_crew_member; me public.fpt_crew_member;
begin
  select * into t from public.fpt_crew_member m where m.id = p_member;
  me := public.fpt_crew_me(t.crew_id, false);
  if me.role <> 'owner' or t.id = me.id then raise exception 'crew:owner'; end if;
  insert into public.fpt_crew_ban (crew_id, user_id) values (t.crew_id, t.user_id) on conflict do nothing;
  delete from public.fpt_crew_invite i where i.crew_id = t.crew_id;
  delete from public.fpt_crew_member where id = t.id;
end $$;

create function public.crew_block(p_member uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare t public.fpt_crew_member; me public.fpt_crew_member;
begin
  select * into t from public.fpt_crew_member m where m.id = p_member;
  me := public.fpt_crew_me(t.crew_id, false);
  if t.id = me.id then raise exception 'crew:self'; end if;
  insert into public.fpt_crew_block (user_id, blocked_id, name) values (me.user_id, t.user_id, t.name) on conflict (user_id, blocked_id) do nothing;
  delete from public.fpt_crew_react r using public.fpt_crew_member a, public.fpt_crew_member b
    where r.from_id = a.id and r.to_id = b.id and ((a.user_id = me.user_id and b.user_id = t.user_id) or (a.user_id = t.user_id and b.user_id = me.user_id));
end $$;

create function public.crew_blocks() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare u uuid := public.fpt_crew_uid(false);
begin
  return coalesce((select jsonb_agg(jsonb_build_object('id', b.id, 'name', b.name) order by b.name) from public.fpt_crew_block b where b.user_id = u), '[]'::jsonb);
end $$;

create function public.crew_unblock(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.fpt_crew_uid(false);
begin
  delete from public.fpt_crew_block b where b.id = p_id and b.user_id = u;
end $$;

-- Melden: hoogstens 10 per dag. Twee verschillende melders van dezelfde naam: naam verborgen tot de beheerder keek.
create function public.crew_report(p_member uuid, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare t public.fpt_crew_member; me public.fpt_crew_member;
begin
  select * into t from public.fpt_crew_member m where m.id = p_member;
  me := public.fpt_crew_me(t.crew_id, false);
  if t.id = me.id then raise exception 'crew:self'; end if;
  perform pg_advisory_xact_lock(hashtextextended('fpt_crew_report:' || t.user_id::text, 0));
  if (select count(*) from public.fpt_crew_report r where r.reporter = me.user_id and r.created_at > now() - interval '1 day') >= 10 then raise exception 'crew:max_reports'; end if;
  if exists (select 1 from public.fpt_crew_report r where r.reporter = me.user_id and r.reported = t.user_id and r.reason = p_reason and r.closed_at is null) then return; end if;
  insert into public.fpt_crew_report (crew_id, reporter, reported, name, reason) values (t.crew_id, me.user_id, t.user_id, t.name, p_reason);
  if p_reason = 'name' and (select count(distinct r.reporter) from public.fpt_crew_report r
      where r.reported = t.user_id and r.crew_id = t.crew_id and r.name = t.name and r.reason = 'name' and r.closed_at is null) >= 2 then
    update public.fpt_crew_member set name_off = true where id = t.id;
  end if;
end $$;

-- ---------- Alleen voor de server ----------
-- Account verwijderen: alle sporen in crews weg, ook de naam in meldingen en in blokkeerlijsten van anderen.
create function public.crew_forget(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.fpt_crew_member where user_id = p_user;
  delete from public.fpt_crew_ban where user_id = p_user;
  delete from public.fpt_crew_block where user_id = p_user or blocked_id = p_user;
  delete from public.fpt_crew_stop where user_id = p_user;
  update public.fpt_crew_report set name = null, reported = null, closed_at = coalesce(closed_at, now()), outcome = coalesce(outcome, 'account verwijderd') where reported = p_user;
  update public.fpt_crew_report set reporter = null where reporter = p_user;
end $$;

-- Opruimen, één keer per dag (pg_cron): weken en reacties na 6 weken, afgehandelde meldingen na 6 maanden.
create function public.crew_tidy() returns void
language sql security definer set search_path = '' as $$
  delete from public.fpt_crew_week where week < current_date - 42;
  delete from public.fpt_crew_react where week < current_date - 42;
  delete from public.fpt_crew_invite where expires_at < now();
  delete from public.fpt_crew_report where closed_at < now() - interval '180 days';
$$;

-- ---------- Rechten ----------
-- Supabase geeft nieuwe functies standaard vrij aan iedereen: eerst alles dicht, dan alleen de rpc's open voor wie ingelogd is.
do $$
declare f record;
begin
  for f in select p.oid::regprocedure as sig, p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace and (p.proname like 'crew\_%' or p.proname like 'fpt\_crew\_%') loop
    execute format('revoke all on function %s from public, anon, authenticated', f.sig);
    if f.proname in ('crew_forget', 'crew_tidy') then execute format('grant execute on function %s to service_role', f.sig);
    elsif f.proname like 'crew\_%' then execute format('grant execute on function %s to authenticated', f.sig); end if;
  end loop;
end $$;
```

Opruimen inplannen (de uitbreiding `pg_cron` eerst aanzetten in het dashboard; niet lokaal getest):

```sql
select cron.schedule('fpt-crew-tidy', '15 3 * * *', 'select public.crew_tidy()');
```

### SQL, fase 2

```sql
-- FPT Crews, fase 2: challenges. VOORSTEL. Hele weken, zodat er niets extra gedeeld wordt.
create table public.fpt_crew_challenge (
  id uuid primary key default gen_random_uuid(),
  crew_id uuid not null unique references public.fpt_crew (id) on delete cascade,   -- één tegelijk
  kind text not null check (kind in ('trainings', 'minutes')),
  target int not null check (target between 1 and 84000),
  first_week date not null check (extract(isodow from first_week) = 1),
  weeks smallint not null check (weeks between 1 and 4)
);
alter table public.fpt_crew_challenge enable row level security;
revoke all on public.fpt_crew_challenge from public, anon, authenticated;

create function public.crew_challenge_set(p_crew uuid, p_kind text, p_target int, p_first date, p_weeks int) returns void
language plpgsql security definer set search_path = '' as $$
declare me public.fpt_crew_member := public.fpt_crew_me(p_crew, true);
begin
  if me.role <> 'owner' then raise exception 'crew:owner'; end if;
  if p_first not between current_date - 7 and current_date + 14 then raise exception 'crew:week'; end if;
  insert into public.fpt_crew_challenge (crew_id, kind, target, first_week, weeks) values (p_crew, p_kind, p_target, p_first, p_weeks)
    on conflict (crew_id) do update set kind = excluded.kind, target = excluded.target, first_week = excluded.first_week, weeks = excluded.weeks;
end $$;

-- De stand: alleen het gezamenlijke totaal, geen rangschikking per persoon.
create function public.crew_challenge(p_crew uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare me public.fpt_crew_member := public.fpt_crew_me(p_crew, false);
begin
  return (select jsonb_build_object('kind', h.kind, 'target', h.target, 'first', h.first_week, 'weeks', h.weeks, 'total',
      (select coalesce(sum(case when h.kind = 'trainings' then w.trainings else w.minutes end), 0)
        from public.fpt_crew_week w join public.fpt_crew_member m on m.id = w.member_id
        where m.crew_id = p_crew and w.week >= h.first_week and w.week < h.first_week + 7 * h.weeks))
    from public.fpt_crew_challenge h where h.crew_id = p_crew);
end $$;
revoke all on function public.crew_challenge_set(uuid, text, int, date, int), public.crew_challenge(uuid) from public, anon, authenticated;
grant execute on function public.crew_challenge_set(uuid, text, int, date, int), public.crew_challenge(uuid) to authenticated;
```

### Controle van de SQL

Beide blokken zijn uit dit document gehaald en gedraaid in PGlite (Postgres in Node), met nagemaakte Supabase-rollen, de ruime standaardrechten van Supabase en een nagemaakte `auth.uid()`. 82 controles slaagden: geen rechtstreekse toegang tot de tabellen voor `anon` en `authenticated`, buitenstaanders, limieten, blokkeren in twee richtingen, verbannen, overname door het oudste lid, meldingen, uitsluiting en accountverwijdering.

Niet getest: een echt Supabase-project, gelijktijdige verzoeken en `pg_cron`. Draai ze daarom eerst in een apart testproject en laat daarna de Security Advisor van Supabase lopen. Die zal opmerken dat RLS aanstaat zonder policies en dat er `security definer`-functies oproepbaar zijn; beide zijn hier bedoeld.

## 9. Teksten die moeten veranderen

Pas publiceren samen met de functie, niet eerder.

### `src/privacy.html` (Nederlands en Engels)

| Plaats | Nu | Wordt |
|---|---|---|
| Wat FPT bewaart | – | Nieuw punt, zie hieronder |
| Waar → In je account | "Elke gebruiker kan alleen bij zijn eigen gegevens." | "Andere gebruikers kunnen er niet bij. De enige uitzondering is wat je in een crew deelt." |
| Waar | – | Nieuw punt "In een crew", zie hieronder |
| Waar → In een gedeelde link | "… gaan niet naar een server van FPT." | Blijft, met erbij: "Een uitnodiging voor een crew werkt anders: die verwijst naar de crew op de server." |
| Onder "Wie er verder bij komt" | "FPT verkoopt geen gegevens en geeft ze aan niemand anders." | "FPT verkoopt geen gegevens. Je crewleden zien wat je met je crew deelt; verder krijgt niemand ze." |
| Rechtsgrond | Artikel 6.1.b | Erbij: "Meedoen met een crew gebeurt met je uitdrukkelijke toestemming. Je trekt ze in door de crew te verlaten." |
| Hoe lang | "Tot je ze zelf verwijdert." | Erbij: weekgetallen en reacties 6 weken, of tot je de crew verlaat; afgehandelde meldingen 6 maanden |
| Je account verwijderen | – | "… en alles wat je in crews deelde" |
| Beveiliging | "De databank laat elke gebruiker alleen bij zijn eigen rijen" | "De databank laat elke gebruiker alleen bij zijn eigen gegevens en bij wat zijn crewleden delen" |
| Kinderen | Onder 13 geen account zonder ouder | Erbij: de leeftijdsgrens voor crews (keuze 2) |
| Health Connect | "… geeft ze aan niemand door" | Blijft waar, omdat die activiteiten niet meetellen |

Voorstel voor de nieuwe punten:

> **Als je meedoet met een crew:** je schermnaam, per week je aantal trainingen en minuten, je reacties, wie je blokkeert en wat je meldt. Alleen trainingen die je zelf in FPT logt, tellen mee; activiteiten uit Strava, intervals.icu, Health Connect, Apple Health of een bestand niet, en kinetherapie ook niet.

> **In een crew**, alleen als je er zelf een maakt of een uitnodiging aanvaardt: de leden zien je schermnaam, je weekgetallen en je reacties. Ze zien nooit je gewichten, oefeningen, metingen, kinetherapie of notities.

> **If you join a crew:** your display name, your number of workouts and minutes per week, your reactions, who you block and what you report. Only workouts you log in FPT yourself count; activities from Strava, intervals.icu, Health Connect, Apple Health or a file do not, and neither does physiotherapy.

> **In a crew**, only if you create one or accept an invitation: its members see your display name, your weekly numbers and your reactions. They never see your weights, exercises, measurements, physiotherapy or notes.

Trainingsgegevens kunnen in de AVG als gezondheidsgegevens tellen. Vandaar uitdrukkelijke toestemming en zo weinig mogelijk gegevens. Laat dit punt nakijken als je er een jurist bij haalt.

### `src/terms.html` en `src/delete-account.html`

- Nieuw hoofdstuk **Crews** met de regels: geen beledigende, seksuele, haatdragende of misleidende namen; je niet als iemand anders voordoen; niemand lastigvallen of onder druk zetten; geen gegevens van anderen verspreiden; wat er bij een overtreding gebeurt; hoe je meldt en hoe je reageert op een maatregel. Met een versienummer (`2027-01`, ook in de SQL).
- Bij "Jouw gegevens": je geeft FPT ook het recht om je weekgetallen aan je crew te tonen zolang je lid bent.
- `delete-account.html`: crewgegevens toevoegen aan wat verwijderd wordt.

### `src/store/listing.md`

- **Beschrijving**, onder JOUW GEGEVENS: "• Crews: train samen in een kleine, besloten groep met een weekdoel. Je crew ziet alleen je aantal trainingen en minuten, nooit je gewichten of metingen." Engels: "• Crews: train together in a small private group with a weekly goal. Your crew only sees your number of workouts and minutes, never your weights or measurements." De zin "Geen account nodig" kan blijven, met "(behalve voor crews)". Tekenlimieten opnieuw natellen.
- **Gegevensveiligheid**:

| Type | Nu | Wordt |
|---|---|---|
| Persoonlijke gegevens → Naam | niet vermeld | Verzameld: Ja, optioneel (schermnaam) |
| Fitnessgegevens | Verzameld; delen zie opmerking | Opmerking uitbreiden met crews |
| App-activiteit → Overige gebruikersinhoud | notities, schema's, doelen | Reacties en meldingen erbij |

  Kolom **Gedeeld**: Google noemt een overdracht die de gebruiker zelf start, of na duidelijke uitleg en toestemming, geen delen. Of andere gebruikers als derde tellen, staat er niet. Mijn advies: zet Naam en Fitnessgegevens op **Ja**, in lijn met het advies dat er voor Strava al staat.
- **App-toegang**: "All functions work without logging in" klopt dan niet meer. Geef de reviewer een testaccount dat al in een testcrew met een tweede testlid zit.
- **Inhoudsclassificatie**: "Geen inhoud van gebruikers die anderen zien" vervalt. Vragenlijst opnieuw invullen: gebruikers kunnen met elkaar omgaan en delen beperkte informatie; er is geen chat, geen media en geen locatie. De classificatie kan veranderen.
- **Doelgroep**: blijft 13+ (dus buiten het Families-beleid), met vermelding dat crews een eigen leeftijdsgrens hebben.
- **Health Connect**: "Gedeeld: Nee" blijft kloppen.
- `checklist.md` en `testers.md` nalopen op dezelfde zinnen.

## 10. Kleinste eerste versie

**Erin:** crew maken en via een link meedoen, vaste crewnamen, weekdoel, weekgetallen, vijf reacties, verlaten, uit de crew zetten, blokkeren, melden, accountverwijdering, leeftijdsvraag, crewregels en de aangepaste teksten. Veiligheid en verwijderen zijn geen extra's voor later: zonder die stukken mag het niet in de Play Store.

**Nog niet:** challenges (fase 2), kaartje op Vandaag, een pauzeknop, pushmeldingen, eigendom overdragen, iemand opnieuw toelaten, crews zoeken, foto's, chat, ranglijsten.

Volgorde van bouwen:

1. `supabase/crews.sql` in een testproject, met de controles als test in de repo.
2. `src/js/crews.js` met de berekening en `tests/crews.test.js`. Dit eerst, want hier zit het Strava-risico.
3. Schermen, vertalingen, `#crew=`-link, ook in de native app.
4. Mail bij een melding, en `functions/account`.
5. Teksten uit hoofdstuk 9.
6. Proef met één of twee echte crews van bekenden, achter een schakelaar per toestel.
7. SQL en functies op het echte project, daarna site en store-update samen.

Na de proef verder als: minstens de helft van de proefleden na 4 weken nog wekelijks kijkt, het weekdoel niet als druk aanvoelt, en meldingen binnen 48 uur bekeken worden. FPT meet geen gebruik, dus dat vraag je gewoon aan de proefleden.

## 11. Keuzes voor de eigenaar

| # | Keuze | Mijn voorstel |
|---|---|---|
| 1 | **Strava of Crews?** Strava verbiedt apps die zijn functies nabootsen of ermee concurreren, en heeft zelf clubs en challenges. Strava beslist daar zelf over. Mogelijk: (a) vooraf schriftelijk vragen aan developers@strava.com, (b) Crews zonder Strava-koppeling, (c) het risico nemen. | (a) vragen; komt er geen duidelijk antwoord, dan (b). De Strava-sleutels staan nog niet aan, dus je verliest er nu niets mee. **Beslist op 25 december 2026: eerst vragen.** De mail is dezelfde dag verstuurd: [strava-vraag.md](strava-vraag.md). |
| 2 | **Leeftijd voor crews:** 13+ of 16+? De gebruiksvoorwaarden vragen onder 16 al toestemming van een ouder, en die kan FPT niet controleren. In België ligt de grens voor toestemming online op 13, in andere landen tot 16. | 16+ in de eerste versie. |
| 3 | **Wat meetelt:** alleen zelf gelogd, of later ook eigen bestanden en intervals.icu? | Alleen zelf gelogd. Nadeel: wie met een Garmin loopt, ziet die loop niet in de crew. |
| 4 | **Schermnaam:** vrij getypt of ook uit een lijst? | Vrij getypt, anders herken je elkaar niet. Een lijst zou modereren bijna overbodig maken. |
| 5 | **Per persoon tonen** of alleen het totaal? | Per persoon, zonder rangschikking. Alleen het totaal is privater, maar dan valt er weinig te reageren. |
| 6 | **Grootte:** 10 leden en 3 crews? | Ja. Later verhogen kan, verlagen is lastig. |
| 7 | **Wie behandelt meldingen**, ook tijdens vakantie, binnen 48 uur? | Eén vast adres en één vervanger. Zonder die afspraak niet starten. |

## 12. Gevonden, maar los van Crews

Deze punten gaan over wat FPT nu al doet of klaar heeft staan.

- **Strava-activiteiten in het logboek.** Policy 6.2 staat hoogstens 7 dagen bewaren toe, 5.4 verbiedt samenvoegen met andere gegevens, en 7.4 vraagt verwijderen binnen 30 dagen na ontkoppelen. `stravaPull` zet activiteiten blijvend in het logboek, naast de rest. Bekijk dit vóór je de Strava-sleutels aanzet; alleen vérsturen naar Strava raakt deze regels niet.
- **Een dag delen.** `daySummary` neemt bij het delen van een hele dag ook geïmporteerde activiteiten op, dus ook die van Strava, in de tekst of afbeelding.
- **intervals.icu.** Nieuwe API-voorwaarden gaan in op 31 december 2026. Apps voor meerdere gebruikers moeten OAuth gebruiken in plaats van persoonlijke API-sleutels te verzamelen (3.1). FPT vraagt nu een persoonlijke sleutel.
- **Garmin.** Volgens een nieuwsartikel van oktober 2026 beperkt Garmin het doorgeven van gegevens via platforms zoals intervals.icu aan niet-goedgekeurde apps. Niet nagekeken bij Garmin zelf.

## Bronnen

Geraadpleegd op 25 december 2026.

- [Strava API Agreement (Engels)](https://www.strava.com/legal/api?hl=en-US) en [Strava API Policy](https://www.strava.com/legal/api_policy)
- [Google Play: User Generated Content](https://support.google.com/googleplay/android-developer/answer/9876937) en de [toelichting op modereren](https://support.google.com/googleplay/android-developer/answer/12923286)
- [Google Play: Data safety](https://support.google.com/googleplay/android-developer/answer/10787469), [Families](https://support.google.com/googleplay/android-developer/answer/9893335), [accountverwijdering](https://support.google.com/googleplay/android-developer/answer/13327111), [Health Connect in het beleid over machtigingen](https://support.google.com/googleplay/android-developer/answer/9888170) en [inhoudsclassificatie](https://support.google.com/googleplay/android-developer/answer/9859655)
- [intervals.icu API Terms](https://www.intervals.icu/api-terms/) (gelezen tot en met artikel 7.4)
- [the5krunner over de Garmin-voorwaarden](https://the5krunner.com/2026/10/14/garmin-api-intervals-third-party-apps/) (nieuwsartikel)
- Digital Services Act, artikelen 3, 11, 12 en 14–19, via [een kopie van de tekst](https://www.eu-digital-services-act.com/Digital_Services_Act_Article_16.html); EUR-Lex gaf geen inhoud
- Leeftijdsgrens België: alleen via zoekresultaten over het strategisch plan van de Gegevensbeschermingsautoriteit, [samengevat op legalnews.be](https://legalnews.be/privacy-gegevensbescherming/gba-strategisch-plan-2026-2028-proactiever-privacytoezicht-wat-betekent-dit-voor-kmos-leagl/); de wettekst zelf niet gelezen
