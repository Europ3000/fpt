# Mailsjablonen voor Supabase

Plak deze drie bestanden in het Supabase-dashboard: **Authentication → Emails → Templates**, telkens in het veld met de HTML (Source).

| Sjabloon in het dashboard | Bestand | Onderwerp (voorstel) |
| --- | --- | --- |
| Confirm sign up | `confirm-signup.html` | `{{ .Token }} is your FPT code` |
| Magic link | `magic-link.html` | `{{ .Token }} is your FPT login code` |
| Reset password | `reset-password.html` | `{{ .Token }} is your FPT code for a new password` |

**Wanneer:** na het online zetten van de versie met PKCE. Een toestel dat nog de vorige versie uit zijn cache toont, doet niets met de nieuwe
link; de code intypen werkt daar wel.

**Waarom:** de standaardlink van Supabase (`{{ .ConfirmationURL }}`) komt met PKCE terug met een code die alleen werkt op het toestel en in de
browser waar je de mail vroeg. Bij een nieuw account en een vergeten wachtwoord werkt die bovendien maar tot 5 minuten na de aanvraag. De code om in te typen en de link
`https://fptfit.app/#token_hash=…` werken op elk toestel, zolang de mail geldig is. Wat achter de # staat, bereikt geen server.

**Kijk na:**

- Authentication → URL Configuration → Redirect URLs: `https://fptfit.app/` en `app.fptfit://login` blijven staan. Er hoeft niets bij.
- Authentication → Sign In / Providers → Email: *Email OTP expiration* 3600 seconden of minder. *Email OTP length* 6 tot 10 cijfers.
- PKCE zelf heeft geen schakelaar: de app vraagt het per login aan.
- Resend: laat *click tracking* uit voor `mail.fptfit.app`, anders loopt de link (met zijn geheim) via de server van Resend.
