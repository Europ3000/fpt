// ---------- Strava photo, .tcx file, summary of the app ----------
// A 4:5 photo of the workout to add to a Strava activity (Strava has no way for apps to add photos).
async function stravaPhoto(sm){
  let blob; try { blob = await storyPhoto(storyStyleNow(), "post", storyData(sm), await storyAssets()); } catch { toast("Afbeelding maken lukte niet."); return; }
  shareOrSave(new File([blob], `fpt-${sm.date}-strava.png`, { type: "image/png" }), "Foto bewaard. Voeg ze in Strava toe aan je activiteit.");
}
function logoImage(){
  const svg = document.querySelector(".brand .logo").cloneNode(true);
  svg.querySelectorAll("text").forEach(t => t.remove());
  svg.setAttribute("width", "400"); svg.setAttribute("height", "400"); svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  svg.querySelectorAll(".logo-db").forEach(g => g.setAttribute("fill", "#ffffff"));
  svg.querySelectorAll(".logo-ring").forEach(c => { c.setAttribute("fill", "none"); c.setAttribute("stroke", "#fdf3dc"); c.setAttribute("stroke-width", ".8"); });
  svg.querySelectorAll(".logo-arrow-edge,.logo-arrow").forEach(pth => { pth.setAttribute("fill", "none"); pth.setAttribute("stroke-linecap", "round"); pth.setAttribute("stroke-linejoin", "round"); });
  svg.querySelectorAll(".logo-arrow-edge").forEach(pth => { pth.setAttribute("stroke", "#179a45"); pth.setAttribute("stroke-width", "5"); });
  svg.querySelectorAll(".logo-arrow").forEach(pth => { pth.setAttribute("stroke", "#1d4ed8"); pth.setAttribute("stroke-width", "2.4"); });
  svg.removeAttribute("class"); svg.removeAttribute("style");
  return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej;
    im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(svg)); });
}
function roundRect(x, a, b, w, h, r){ x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }

// A .tcx activity file: Garmin Connect and most other sport apps can import it.
function tcxFor(sm, text){
  const end = new Date(sm.start.getTime() + sm.mins * 60000), iso = d => d.toISOString().replace(/\.\d{3}Z$/, "Z");
  const onlyCardio = !sm.exs.length && sm.cardio.length, t0 = (sm.cardio[0] || {}).type || "";
  const sport = onlyCardio && /Loopband|Lopen|Intervallopen|Helling/.test(t0) ? "Running" : onlyCardio && /Spinning|Air bike|Fietsen/.test(t0) ? "Biking" : "Other";
  const xmlEsc = v => String(v).replace(/[<>&]/g, ch => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" }[ch]));
  const dist = Math.round(sm.km * 1000);
  return `<?xml version="1.0" encoding="UTF-8"?>
<TrainingCenterDatabase xmlns="http://www.garmin.com/xmlschemas/TrainingCenterDatabase/v2">
  <Activities>
    <Activity Sport="${sport}">
      <Id>${iso(sm.start)}</Id>
      <Lap StartTime="${iso(sm.start)}">
        <TotalTimeSeconds>${sm.mins * 60}</TotalTimeSeconds>
        <DistanceMeters>${dist}</DistanceMeters>
        <Calories>${sm.kcal || 0}</Calories>
        <Intensity>Active</Intensity>
        <TriggerMethod>Manual</TriggerMethod>
        <Track>
          <Trackpoint><Time>${iso(sm.start)}</Time><DistanceMeters>0</DistanceMeters></Trackpoint>
          <Trackpoint><Time>${iso(end)}</Time><DistanceMeters>${dist}</DistanceMeters></Trackpoint>
        </Track>
      </Lap>
      <Notes>${xmlEsc(text)}</Notes>
      <Creator><Name>Fitness Progress Tracker</Name></Creator>
    </Activity>
  </Activities>
</TrainingCenterDatabase>
`;
}
function showStrava(out, sm, text){
  const L = STANDALONE && links().strava;
  out.hidden = false;
  if (L){
    out.innerHTML = `<p class="label sv-h">Strava</p>
      <p class="note">Je Strava-account is gekoppeld. Met één tik staat deze training op Strava, met je oefeningen in de beschrijving.</p>
      <div class="share-row"><button class="share-btn sb-strava" type="button" data-sv-send>Naar Strava sturen</button><button class="share-btn" type="button" data-sv-photo>Foto voor je activiteit</button></div>
      <p class="note">Een foto kan je alleen in Strava zelf toevoegen: bewaar de foto en voeg ze toe aan je activiteit.</p>`;
    out.querySelector("[data-sv-send]").onclick = async e => { const b = e.currentTarget; b.disabled = true; await stravaSend(sm); b.disabled = false; };
  } else {
    try { navigator.clipboard.writeText(text).catch(() => {}); } catch {}
    out.innerHTML = `<p class="label sv-h">Strava</p>
      ${STANDALONE && !NATIVE ? `<p class="note">Koppel Strava één keer bij Delen → Gekoppelde apps. Daarna komt elke training er na Einde training vanzelf op.</p>
      <div class="share-row"><button class="share-btn sb-strava" type="button" data-sv-link>Strava koppelen</button></div>
      <p class="note">Of voeg ze zelf toe:</p>` : ""}
      <ol class="sv-steps">
        <li>Open Strava en tik op <b>+</b> → <b>Activiteit handmatig toevoegen</b>.</li>
        <li>Kies <b>Krachttraining</b> en vul de duur in: <b>${sm.mins} min</b>.</li>
        <li>Plak de beschrijving: die staat al op je klembord.</li>
      </ol>
      <div class="share-row">
        <a class="share-btn" href="https://www.strava.com/upload/manual" target="_blank" rel="noopener">Open Strava</a>
        <button class="share-btn" type="button" data-sv-copy>Kopieer beschrijving</button>
        <button class="share-btn" type="button" data-sv-photo>Foto voor je activiteit</button>
      </div>`;
    out.querySelector("[data-sv-copy]").onclick = () => copyText(text, out.closest(".share"));
    const ln = out.querySelector("[data-sv-link]"); if (ln) ln.onclick = () => stravaConnect();
  }
  out.querySelector("[data-sv-photo]").onclick = () => stravaPhoto(sm);
  out.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
}
// Summary: what the app does for you, with a shortcut to each part
const SUMMARY = [
  ["🗓️", "Plannen zonder gedoe", "Kies in een paar tikken een schema, programma, groepsles of kineprogramma, of stel je eigen schema samen. Plan je trainingsdagen, combineer sessies (bv. Core na Push) en zet ze meteen in je agenda.", "Naar Training", "train"],
  ["📈", "Je vooruitgang en doelen in beeld", "Log elke set in een paar seconden. Op basis van je vorige sets stelt FPT herhalingen en gewichtsverhogingen voor, afgestemd op de doelen die je stelt. Je ziet je records en krijgt een plan met concrete tips om die doelen te halen.", "Doelen bekijken", "goals"],
  ["🎯", "Eén app voor elk doel", "Sterker worden, afvallen naar je streefgewicht, tot rust komen of herstellen van een blessure? Met FPT doe je het allemaal in een handomdraai.", "Naar Training", "train"],
  ["🧭", "De juiste oefening, goed uitgevoerd", "Elke oefening heeft een animatie, een korte uitleg en de spiergroepen die je traint. Lukt iets niet of is het toestel bezet? Dan krijg je meteen een gelijkwaardig alternatief.", "Naar de oefeningen", "train"],
  ["⚖️", "Evenwichtig trainen met analytics", "Zie welke spiergroepen je traint en of kracht, core, stretchen en conditie in balans zijn, met voorstellen op maat van je leeftijd, geslacht en doel.", "Analytics", "stats"]
];
function openSummary(){
  const sh = $("shareSheet");
  sh.setAttribute("aria-label", "Samenvatting");
  sh.querySelector(".ss-body").innerHTML = `<h2>Wat doet FPT voor jou?</h2><p class="note">Fitness Progress Tracker in vijf punten.</p>
    <ol class="sum-list">${SUMMARY.map(([icon, title, text, btn, go], i) => `<li><span class="sum-n" aria-hidden="true">${icon}</span><div><b><span>${i + 1}.</span> ${esc(title)}</b><p>${esc(text)}</p>
      <button type="button" class="ghost-sm sum-go" data-go="${go}">${esc(btn)}</button></div></li>`).join("")}</ol>`;
  sh.hidden = false;
  sh.querySelectorAll("[data-go]").forEach(b => b.onclick = () => {
    sh.hidden = true;
    const go = b.dataset.go;
    if (go === "goals"){ showPage("plan"); openTrainMod("goals"); }
    else { showPage(go); window.scrollTo(0, 0); }
  });
}

