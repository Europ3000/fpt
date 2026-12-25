// ---------- Events you can train for: runs and cycling tours in Belgium and the Netherlands, and Hyrox ----------
// Only plain names and the official link: FPT has no ties with these events. Every date was read on the organiser's own
// site or calendar on EV_CHECKED; leave out what you cannot confirm there. Past events drop out by themselves.
// [id, name, place, country, sport, link, first day, last day ("" = one day), distances in km, days without racing]
// A distance is a number (on the first day) or [km, day]. Never change an id: people who take part keep it.
const EV_CHECKED = "2026-12-25";
const EVENTS = [
  ["egmond-27", "Egmond Halve Marathon", "Egmond aan Zee", "NL", "run", "https://www.egmondhalvemarathon.nl/", "2027-01-10", "", [21.1]],
  ["hyrox-amsterdam-27", "Hyrox Amsterdam", "Amsterdam", "NL", "hyrox", "https://hyroxbenelux.com/event/hyrox-amsterdam/", "2027-01-22", "2027-01-31", [], ["2027-01-25", "2027-01-26"]],
  ["schoorl-27", "Groet uit Schoorl Run", "Schoorl", "NL", "run", "https://www.groetuitschoorlrun.nl/", "2027-02-14", "", [10, 21.1, 30]],
  ["oostende-27", "Halve van Oostende", "Oostende", "BE", "run", "https://halvevanoostende.be/", "2027-02-28", "", [10, 21.1]],
  ["hyrox-mechelen-27", "Hyrox Mechelen", "Mechelen", "BE", "hyrox", "https://hyroxbenelux.com/event/hyrox-mechelen/", "2027-03-03", "2027-03-07", []],
  ["cpc-27", "CPC Loop Den Haag", "Den Haag", "NL", "run", "https://nncpcloopdenhaag.nl/", "2027-03-14", "", [5, 10, 21.1]],
  ["gent-27", "Gent Marathon", "Gent", "BE", "run", "https://soficogentmarathon.com/", "2027-03-21", "", [21.1, 42.2]],
  ["venloop-27", "Venloop", "Venlo", "NL", "run", "https://venloop.nl/", "2027-03-21", "", [5, 10, 21.1]],
  ["zandvoort-27", "Zandvoort Circuit Run", "Zandvoort", "NL", "run", "https://www.zandvoortcircuitrun.nl/", "2027-03-21", "", [4, 12, 16.1]],
  ["hyrox-rotterdam-27", "Hyrox Rotterdam", "Rotterdam", "NL", "hyrox", "https://hyroxbenelux.com/event/hyrox-rotterdam/", "2027-04-01", "2027-04-04", []],
  ["wrf-27", "We Ride Flanders", "Oudenaarde", "BE", "bike", "https://www.werideflanders.com/", "2027-04-03", "", [80, 130, 160, 240]],
  ["amersfoort-27", "Marathon Amersfoort", "Amersfoort", "NL", "run", "https://marathonamersfoort.nl/", "2027-04-04", "", [5, 10, 21.1]],
  ["leuven-27", "Leuven Marathon", "Leuven", "BE", "run", "https://leuvenmarathon.com/", "2027-04-11", "", [10, 21.1, 42.2]],
  ["rotterdam-27", "Marathon Rotterdam", "Rotterdam", "NL", "run", "https://nnmarathonrotterdam.nl/", "2027-04-11", "", [10.55, 42.2]],
  ["enschede-27", "Enschede Marathon", "Enschede", "NL", "run", "https://www.enschedemarathon.nl/", "2027-04-11", "", [5, 10, 21.1, 42.2]],
  ["antwerp10-27", "Antwerp 10 Miles", "Antwerpen", "BE", "run", "https://www.antwerp10miles.be/", "2027-04-17", "2027-04-18", [[8.05, "2027-04-17"], [16.1, "2027-04-18"]]],
  ["amstel-toer-27", "Amstel Gold Race Toerversie", "Valkenburg", "NL", "bike", "https://www.amstel.nl/amstelgoldrace/toerversie", "2027-04-17", "", [65, 100, 125, 150, 200, 240]],
  ["lbl-challenge-27", "Liège-Bastogne-Liège Challenge", "Banneux", "BE", "bike", "https://lblchallenge.be/en", "2027-04-24", "", [80, 163, 250]],
  ["knokke-27", "Knokke Run", "Knokke", "BE", "run", "https://www.knokkerun.be/", "2027-05-01", "", [6, 10, 21.1]],
  ["breweries-27", "Great Breweries Marathon", "Puurs", "BE", "run", "https://greatbreweriesmarathon.be/", "2027-05-02", "", [17, 25, 42.2]],
  ["golden-27", "Golden Tenloop", "Delft", "NL", "run", "https://goldentenloop.nl/", "2027-05-06", "", [5, 10]],
  ["genk-27", "Genk Loopt", "Genk", "BE", "run", "https://genkloopt.be/", "2027-05-09", "", [5, 10, 16]],
  ["brugge-dwars-27", "Dwars door Brugge", "Brugge", "BE", "run", "https://dwarsdoorbrugge.be/", "2027-05-09", "", [5, 15]],
  ["leiden-27", "Leiden Marathon", "Leiden", "NL", "run", "https://marathon.nl/", "2027-05-08", "2027-05-09", [[5, "2027-05-08"], [10, "2027-05-09"], [21.1, "2027-05-09"], [42.2, "2027-05-09"]]],
  ["elfsteden-fiets-27", "Fietselfstedentocht", "Bolsward", "NL", "bike", "https://www.fietselfstedentocht.frl/", "2027-05-17", "", [235]],
  ["limburgsmooiste-27", "Limburgs Mooiste", "Heerlen", "NL", "bike", "https://www.limburgsmooiste.nl/", "2027-05-22", "", [90, 110, 120, 150, 210]],
  ["gent-stadsloop-27", "Stadsloop Gent", "Gent", "BE", "run", "https://www.stadsloopgent.be/", "2027-05-23", "", [5, 10]],
  ["utrecht-27", "Utrecht Marathon", "Utrecht", "NL", "run", "https://www.utrechtmarathon.com/", "2027-05-23", "", [10, 21.1, 42.2]],
  ["brussel20-27", "20 km door Brussel", "Brussel", "BE", "run", "https://www.20kmdebruxelles.be/", "2027-05-30", "", [20]],
  ["maastricht-27", "Maastrichts Mooiste", "Maastricht", "NL", "run", "https://maastrichtsmooiste.nl/", "2027-06-06", "", [5, 10, 16.1]],
  ["tessenderlo-27", "The Classic Tessenderlo", "Tessenderlo", "BE", "run", "https://theprimagazclassic.be/", "2027-07-05", "", [4, 10]],
  ["namen-27", "Jogging Ville de Namur", "Namen", "BE", "run", "https://joggingvilledenamur.be/", "2027-09-12", "", [5, 10]],
  ["nijvel-27", "Semi-Marathon de Nivelles", "Nijvel", "BE", "run", "https://semidenivelles.be/", "2027-09-19", "", [5, 12, 21.1]],
  ["mechelen-27", "Dwars door Mechelen", "Mechelen", "BE", "run", "https://dwarsdoormechelen.be/", "2027-09-26", "", [6, 10, 21.1]],
  ["tilburg-27", "Tilburg Ten Miles", "Tilburg", "NL", "run", "https://www.tilburgtenmiles.nl/", "2027-09-26", "", [5, 10, 16.1]],
  ["kust-27", "Kustmarathon", "Zeeland", "NL", "run", "https://www.kustmarathon.nl/", "2027-10-02", "", [42.2]],
  ["brugge-27", "Bruges Marathon", "Brugge", "BE", "run", "https://athorabrugesmarathon.com/", "2027-10-10", "", [21.1, 42.2]],
  ["hasselt-27", "Dwars door Hasselt", "Hasselt", "BE", "run", "https://dwarsdoorhasselt.be/", "2027-10-10", "", [5, 10, 15, 21.1]],
  ["eindhoven-27", "Marathon Eindhoven", "Eindhoven", "NL", "run", "https://www.asmlmarathoneindhoven.nl/", "2027-10-10", "", [10.55, 21.1, 42.2]],
  ["groningen-27", "4 Mijl van Groningen", "Groningen", "NL", "run", "https://4mijl.nl/", "2027-10-10", "", [6.4]],
  ["antwerpen-27", "Antwerp Marathon", "Antwerpen", "BE", "run", "https://antwerpmarathon.com/", "2027-10-24", "", [10, 21.1, 42.2]],
  ["amsterdam-27", "Amsterdam Marathon", "Amsterdam", "NL", "run", "https://www.tcsamsterdammarathon.nl/", "2027-10-31", "", [21.1, 42.2]]
].map(([id, n, p, land, sp, url, d, to, kms, off]) => ({ id, n, p, land, sp, url, d, to: to || d, kms: kms.map(k => Array.isArray(k) ? { km: k[0], d: k[1] } : { km: k, d }), off: off || [] }));
// Where each place lies (latitude, longitude, roughly the centre): for "In mijn buurt" and the list of places you can pick.
const EV_AT = {
  "Aalst": [50.94, 4.04], "Amersfoort": [52.16, 5.39], "Amsterdam": [52.37, 4.9], "Antwerpen": [51.22, 4.4], "Arnhem": [51.98, 5.91], "Banneux": [50.54, 5.77], "Bolsward": [53.06, 5.53],
  "Brugge": [51.21, 3.22], "Brussel": [50.85, 4.35], "Charleroi": [50.41, 4.44], "Delft": [52.01, 4.36], "Den Bosch": [51.69, 5.3],
  "Den Haag": [52.08, 4.31], "Egmond aan Zee": [52.62, 4.63], "Eindhoven": [51.44, 5.48], "Enschede": [52.22, 6.89], "Genk": [50.97, 5.5], "Heerlen": [50.89, 5.98],
  "Gent": [51.05, 3.72], "Groningen": [53.22, 6.57], "Hasselt": [50.93, 5.34], "Knokke": [51.35, 3.29], "Kortrijk": [50.83, 3.26],
  "Leeuwarden": [53.2, 5.8], "Leiden": [52.16, 4.49], "Leuven": [50.88, 4.7], "Luik": [50.63, 5.57], "Maastricht": [50.85, 5.69],
  "Mechelen": [51.03, 4.48], "Mons": [50.45, 3.95], "Namen": [50.47, 4.87], "Nijvel": [50.6, 4.33], "Oostende": [51.23, 2.92], "Oudenaarde": [50.85, 3.6],
  "Puurs": [51.07, 4.29], "Rotterdam": [51.92, 4.48], "Schoorl": [52.7, 4.69], "Tessenderlo": [51.07, 5.09], "Tilburg": [51.56, 5.09],
  "Turnhout": [51.32, 4.94], "Utrecht": [52.09, 5.12], "Valkenburg": [50.87, 5.83], "Venlo": [51.37, 6.17], "Zandvoort": [52.37, 4.53], "Zeeland": [51.6, 3.7],
  "Zwolle": [52.51, 6.09]
};
