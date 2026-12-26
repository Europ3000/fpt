// ---------- Even voorstellen: who made the app ----------
// On Vandaag from the third training until you close it (prefs.makerSeen, synced), and always at the bottom of Instellingen.
// The photo is src/img/maker.jpg (.mk-pic in pages.css; build.py adds its hash).
const MAKER_MAIL = "admin@fptfit.app", MAKER_FROM = 3;
const makerHtml = () => `<div class="maker">
    <span class="mk-pic" aria-hidden="true"></span>
    <h3>Hoi, ik ben Maarten</h3>
    <div class="mk-text">
      <p>Ik bouwde Fitness Progress Tracker om gemakkelijker te sporten en te plannen. Nu stel ik de app voor iedereen beschikbaar.</p>
      <p><span>Heb je een vraag of een idee, of werkt er iets niet? Mail me gerust:</span> <a href="mailto:${MAKER_MAIL}?subject=FPT" translate="no">${MAKER_MAIL}</a></p>
      <p>Veel sportplezier en vooruitgang gewenst!</p>
    </div>
  </div>`;
function makerToday(){
  return prefs.makerSeen || Object.keys(log).length < MAKER_FROM ? "" : todayBlock("maker", "Even voorstellen", makerHtml() + `<button class="ghost wide" type="button" id="makerClose">Sluiten</button>`);
}
function wireMaker(){
  const b = $("makerClose"); if (b) b.onclick = () => { prefs.makerSeen = true; savePrefs(); renderToday(); };
}
$("makerBox").innerHTML = makerHtml();
