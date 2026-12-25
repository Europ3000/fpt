# Vraag aan Strava over Crews

Nog niet verstuurd. Naar: developers@strava.com. Vul de twee velden tussen [ ] in.

**Onderwerp:** API Agreement question: small private groups in a training log app

```
Hello,

I develop FPT (https://fptfit.app/), a free training log for strength training, running and yoga. I would like to offer an optional Strava connection, and I want to check two things with you before I switch it on. My API client ID is [client ID, or "not created yet"].

1. Private groups
I am designing a feature called Crews: invitation-only groups of 2 to 10 people with a shared weekly goal (number of workouts or minutes). Members see each other's display name, weekly number of workouts and weekly minutes, and can send one of five preset reactions. Later, a group could set a shared goal over one to four weeks. There is no chat, no public group, no ranking, no segments, no routes and no maps.

No Strava Data would be used in Crews. Only workouts logged by hand in FPT count. Activities received through the Strava API are left out completely, including from group totals.

Question: may an app with this feature use the Strava API, or do you consider it to compete with or replicate Strava functionality under the API Agreement?

2. Activities in the user's own log
If a user connects Strava, FPT can read their activities and add them to that user's own training log, visible only to that user and stored with their other workouts until they delete them.

Question: is this allowed under sections 5.4 and 6.2 of the API Policy (no combining with other data, seven-day cache)? If not, would sending workouts from FPT to Strava, without reading or keeping activities, be acceptable?

I will keep the Strava connection off until I have your answer. A written reply to both questions would help me a lot.

Kind regards,
[your name]
FPT, https://fptfit.app/
```

## Na het antwoord

| Antwoord | Wat we doen |
|---|---|
| Vraag 1: ja | Crews bouwen zoals in `crews.md`, Strava-koppeling mag erbij |
| Vraag 1: nee, onduidelijk of geen antwoord | Crews zonder Strava-koppeling, of geen Crews: opnieuw beslissen |
| Vraag 2: nee | Alleen versturen naar Strava; `stravaPull` uitzetten vóór de sleutels aangaan |
