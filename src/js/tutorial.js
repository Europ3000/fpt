// ---------- The full tour ("Volledige uitleg"): chapters, for who is new to the app or to a phone ----------
// Every slide of a new visitor plus those of WL_MORE, in chapters. It runs on fptfit.app/#uitleg with an empty storage in memory (the
// script in the head), so also "Wat brengt je hier?", its film and the profile work without touching your own data.
// [title, what it is about, its slides in order]; a new slide needs a place here (tests/tutorial.test.js).
const WL_INTRO = ["lang", "hero", "inhoud"];
const WL_BOOK = [
  ["De basis", "Hoe de app werkt, de tekens en de woorden", ["app", "tekens", "woorden", "leesbaar", "weergave", "about"]],
  ["Trainen", "Een routine kiezen en je sets opslaan", ["vbpush", "schema", "eerste", "oefenset", "sets", "zwaar", "knoppen", "meldrust", "foutje", "eigen", "oefening", "meer", "vbkine"]],
  ["Je week plannen", "Trainingsdagen, kalender en doelen", ["kies", "klaar", "planning", "kalender", "vast", "doelen"]],
  ["Je vooruitgang", "Grafieken, spieren en je logboek", ["volgen", "spieren"]],
  ["Hulp en gegevens", "Op je beginscherm, nieuwe telefoon, hulp", ["beginscherm", "gegevens", "nieuw", "hulp"]]
];
const wlRead = new Set();   // chapters you reached the end of
const chapterOf = id => WL_BOOK.findIndex(c => c[2].includes(id));
// The slides in the order of the book, the rest (not in this tour) after them.
function bookOrder(){
  const ids = [...WL_INTRO, ...WL_BOOK.flatMap(c => c[2])], all = [...document.querySelectorAll(".wl-slide")];
  ids.map(id => all.find(sl => sl.dataset.wl === id)).filter(Boolean).forEach(sl => $("wlTrack").append(sl));
  document.querySelector(".wl").classList.add("wl-full");
  document.querySelectorAll("[data-icon]").forEach(s => { s.innerHTML = $(s.dataset.icon).innerHTML; });
  renderBook(); renderTry();   // already there while you swipe towards them
}
function renderBook(){
  $("wlBook").innerHTML = WL_BOOK.map(([t, sub], i) => `<button type="button" class="wl-scheme" data-ch="${i}"><i aria-hidden="true">${wlRead.has(i) ? "✓" : i + 1}</i><span><b>${esc(t)}</b><small>${esc(sub)}</small></span></button>`).join("");
  $("wlBook").querySelectorAll("[data-ch]").forEach(b => b.onclick = () => wlGo(wlSlides().findIndex(sl => sl.dataset.wl === WL_BOOK[+b.dataset.ch][2][0])));
}
// The bar above and the button below: which chapter, how far, and where Volgende goes.
function bookBar(id, last){
  const c = chapterOf(id), ids = c < 0 ? [] : WL_BOOK[c][2], at = ids.indexOf(id);
  $("wlCount").hidden = c < 0; $("wlMenu").hidden = c < 0;
  if (c >= 0) $("wlCount").textContent = `${tr(WL_BOOK[c][0])} · ${at + 1} / ${ids.length}`;
  if (c >= 0 && at === ids.length - 1) wlRead.add(c);
  $("wlNext").textContent = last ? "Klaar" : c >= 0 && at === ids.length - 1 ? "Volgend hoofdstuk" : "Volgende";
  if (id === "inhoud") renderBook();
}
$("wlMenu").onclick = () => wlGo(wlSlides().findIndex(sl => sl.dataset.wl === "inhoud"));

// "Probeer het zelf": an exercise card to practise on. Two sets with a short rest between them; nothing is logged.
const TRY_REST = 5;
let wlTry = { w: 40, r: 8, sets: [], rest: 0 }, wlTryT = 0;
function tryStart(on){
  clearInterval(wlTryT); if (!on) return;
  wlTry = { w: 40, r: 8, sets: [], rest: 0 }; renderTry();
}
function renderTry(){
  const { w, r, sets, rest } = wlTry, n = sets.length, step = (k, d, label, name) => `<button type="button" class="wl-step" data-k="${k}" data-d="${d}" aria-label="${name}">${label}</button>`;
  $("wlTry").innerHTML = `<b>Bankdrukken</b>
    ${sets.map((s, i) => `<p class="wl-tried"><span aria-hidden="true">✓</span> <span translate="no">${i + 1}: ${fmt(s.w)} kg × ${s.r}</span></p>`).join("")}
    ${rest ? `<p class="wl-tryrest"><span>Rust</span> <b translate="no">0:0${rest}</b></p>`
      : n < 2 ? `<div class="wl-tryrow">${step("w", -2.5, "−2,5", "Lichter")}<b translate="no">${fmt(w)} kg</b>${step("w", 2.5, "+2,5", "Zwaarder")}</div>
      <div class="wl-tryrow">${step("r", -1, "−1", "Een herhaling minder")}<b translate="no">× ${r}</b>${step("r", 1, "+1", "Een herhaling meer")}</div>
      <button type="button" class="save" id="wlTrySave">Set ${n + 1} opslaan</button>`
      : `<button type="button" class="ghost" id="wlTryAgain">Nog eens proberen</button>`}`;
  $("wlTrySay").textContent = rest ? "Je set is opgeslagen. Nu rust je even; in de app duurt dat langer." : n === 0 ? "Kies met − en + je gewicht en je herhalingen. Tik dan op de knop om je set op te slaan."
    : n === 1 ? "Je rust is voorbij. Doe hetzelfde voor je tweede set." : "Goed zo! Meer is het niet: set doen, opslaan, rusten.";
  $("wlTry").querySelectorAll("[data-k]").forEach(b => b.onclick = () => {
    const { k, d } = b.dataset; wlTry[k] = Math.max(k === "w" ? 2.5 : 1, wlTry[k] + +d); renderTry();
    $("wlTry").querySelector(`[data-k="${k}"][data-d="${d}"]`).focus({ preventScroll: true });
  });
  const save = $("wlTry").querySelector("#wlTrySave"), again = $("wlTry").querySelector("#wlTryAgain");
  if (save) save.onclick = () => {
    wlTry.sets.push({ w: wlTry.w, r: wlTry.r });
    if (wlTry.sets.length < 2){ wlTry.rest = TRY_REST; clearInterval(wlTryT); wlTryT = setInterval(() => { if (!--wlTry.rest) clearInterval(wlTryT); renderTry(); }, 1000); }
    renderTry();
  };
  if (again) again.onclick = () => tryStart(true);
}
