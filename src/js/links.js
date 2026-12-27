// ---------- Linked apps in Instellingen, app shortcuts (?tab=) ----------
// The server knows best (you can also unlink on strava.com): check now and then while Instellingen is open.
let linksChecked = 0;
async function refreshLinks(){
  if (!STANDALONE || !sbSession || Date.now() - linksChecked < 30000) return;
  linksChecked = Date.now();
  let j; try { j = await sbFn("strava", { action: "status" }); } catch { return; }
  const L = links(), had = !!L.strava;
  if (j.linked && !had) L.strava = { name: j.athlete || "", auto: true, sent: [], from: Date.now() - 7 * 864e5 };
  else if (!j.linked && had) delete L.strava;
  if (had !== !!j.linked){ savePrefs(); renderLinks(); }
}
function lastSummary(){
  const d = Object.keys(log).filter(k => Object.keys(log[k].ex || {}).length || (log[k].cardio || []).length).sort().pop();
  return d ? daySummary(d) : null;
}
function renderLinks(){
  const sec = $("linksSec"); if (!sec) return;
  sec.hidden = !STANDALONE; if (!STANDALONE) return;
  const S = links().strava, I = links().intervals, viaS = S && S.read !== false, H = NATIVE && healthState();
  const row = (ic, cls, name, txt, pill, on, act = "") => `<div class="lk"><span class="lk-ic ${cls}" aria-hidden="true">${ic}</span><span class="lk-txt"><b>${name}</b>${txt}</span><span class="lk-pill${on ? " on" : ""}">${pill}</span>${act ? `<div class="lk-act">${act}</div>` : ""}</div>`;
  // The native app cannot finish a Strava login yet (Strava sends you back to the website): there Strava only shows once linked.
  const showStrava = !NATIVE || !!S;
  $("linksBox").innerHTML =
    row("G", "garmin", "Garmin Connect", `<small>Garmin geeft alleen goedgekeurde partners rechtstreeks toegang. Daarom loopt het via intervals.icu (gratis, hieronder): elke activiteit op je Garmin, zoals een looptocht, komt dan vanzelf als training in je logboek. Garmin → intervals.icu → FPT.</small>
        <small>Of eenmalig: exporteer de activiteit op connect.garmin.com (⚙ → Origineel exporteren) en laad het bestand hier in.</small>`,
      I ? "Via intervals.icu" : viaS ? "Via Strava" : "Via bestand", !!(I || viaS), `<button class="ghost" type="button" data-lk-in>Garmin-bestand inladen</button><button class="ghost" type="button" data-lk-file>Bestand van je laatste training</button>`) +
    (NATIVE ? row("♥", NATIVE_OS === "ios" ? "apple" : "hc", HEALTH_NAME, H ? "<small>Gekoppeld. Je gewicht en je activiteiten (lopen, fietsen, zwemmen …) van je horloge of andere apps komen vanzelf in de app.</small>"
          : "<small>Haalt je gewicht en je activiteiten (lopen, fietsen, zwemmen …) van je horloge of andere apps op. Ze blijven op je toestel en in je eigen account.</small>",
        H ? "Gekoppeld" : "Niet gekoppeld", !!H,
        H ? `${NATIVE_OS === "android" ? `<label class="lk-auto"><input type="checkbox" id="lkHealthWrite"${H.write ? " checked" : ""}>Krachttraining na Einde training in Health Connect zetten</label>` : ""}<button class="ghost" type="button" id="lkHealthGet">Nu ophalen</button><button class="ghost" type="button" id="lkHealthOff">Ontkoppelen</button>` : `<button class="save" type="button" id="lkHealthOn">Koppelen</button>`)
      : row("♥", "apple", "Apple Health", "<small>Komt met de iPhone-app van FPT.</small>", "iPhone-app", false) +
        row("♥", "hc", "Samsung Health · Health Connect", "<small>Werkt in de Android-app van FPT: je gewicht en je activiteiten uit Samsung Health en andere apps komen dan vanzelf in FPT. Een website kan daar niet bij.</small>",
          "Android-app", false)) +
    (showStrava ? row("▲", "strava", "Strava", S ? `<small>Gekoppeld met je Strava-account.</small>${S.name ? `<small translate="no">${esc(S.name)}</small>` : ""}${S.read === false ? "<small>Koppel opnieuw en vink het lezen van je activiteiten aan, dan komen je activiteiten (ook van je Garmin) in je logboek.</small>" : ""}`
        : "<small>Na Einde training komt je training vanzelf op Strava, met je oefeningen in de beschrijving. Je activiteiten op Strava, ook die van je Garmin-horloge, komen vanzelf in je logboek.</small>",
      S ? "Gekoppeld" : "Niet gekoppeld", !!S,
      S ? `<label class="lk-auto"><input type="checkbox" id="lkStravaAuto"${S.auto !== false ? " checked" : ""}>Automatisch na elke training</label>
          ${S.read === false ? `<button class="save" type="button" id="lkStravaOn">Opnieuw koppelen</button>` : `<label class="lk-auto"><input type="checkbox" id="lkStravaPull"${S.pull !== false ? " checked" : ""}>Activiteiten in je logboek zetten</label><button class="ghost" type="button" id="lkStravaGet">Nu ophalen</button>`}
          <button class="ghost" type="button" id="lkStravaOff">Ontkoppelen</button>`
        : `<button class="save" type="button" id="lkStravaOn">Strava koppelen</button>`) : "") +
    row("i", "icu", "intervals.icu", (I ? `<small>Gekoppeld. Nieuwe activiteiten (ook van je Garmin) komen vanzelf in je logboek, je gewicht en je fysiologie (slaap, HRV, stappen …) bij Data → Lichaam.</small>${I.name ? `<small translate="no">${esc(I.name)}</small>` : ""}${I.bad ? "<small>intervals.icu weigert je API-sleutel. Koppel opnieuw met een nieuwe sleutel.</small>" : ""}`
        : `<small>Gratis en automatisch. Zo koppel je het:</small><small>1. Maak een gratis account op intervals.icu en koppel daar Garmin Connect (Settings → Connections).</small><small>2. Kopieer bij Settings → Developer Settings je Athlete ID en API key en vul ze hier in.</small>`) + "<small>Geen Garmin? Werkt ook met Polar, Suunto, Coros, Wahoo, Zwift, Amazfit, Huawei, Oura en WHOOP: koppel je merk op intervals.icu. Welke gegevens meekomen, verschilt per merk.</small>",
      I ? (I.bad ? "Opnieuw koppelen" : "Gekoppeld") : "Niet gekoppeld", !!(I && !I.bad),
      I && !I.bad ? `<label class="lk-auto"><input type="checkbox" id="lkIcuPull"${I.pull !== false ? " checked" : ""}>Activiteiten in je logboek zetten</label><label class="lk-auto"><input type="checkbox" id="lkIcuWell"${I.well !== false ? " checked" : ""}>Gewicht en fysiologie ophalen</label><button class="ghost" type="button" id="lkIcuGet">Nu ophalen</button><button class="ghost" type="button" id="lkIcuOff">Ontkoppelen</button>`
        : `<form class="lk-form" id="lkIcuForm"><input id="lkIcuId" autocomplete="off" spellcheck="false" placeholder="Athlete ID (bv. i123456)" aria-label="Athlete ID" value="${I ? esc(I.id) : ""}"><input id="lkIcuKey" type="password" autocomplete="off" spellcheck="false" placeholder="API key" aria-label="API key" required><button class="save" type="submit">intervals.icu koppelen</button></form>${I ? `<button class="ghost" type="button" id="lkIcuOff">Ontkoppelen</button>` : ""}`) +
    (showStrava ? row("⇄", "other", "Andere apps", "<small>Veel apps, zoals TrainingPeaks, halen je trainingen uit Strava. Anders kun je het bestand (.tcx) inladen in bijvoorbeeld Garmin Connect. Polar Flow en Suunto kunnen dat niet.</small>", "Via Strava", false)
      : row("⇄", "other", "Andere apps", "<small>Het bestand (.tcx) van je laatste training kun je inladen in bijvoorbeeld Garmin Connect en Strava. Polar Flow en Suunto kunnen dat niet.</small>", "Via bestand", false));
  const on = $("lkStravaOn"); if (on) on.onclick = () => stravaConnect();
  const ho = $("lkHealthOn"); if (ho) ho.onclick = async () => { ho.disabled = true; await healthLink(); ho.disabled = false; };
  const hg = $("lkHealthGet"); if (hg) hg.onclick = async () => { hg.disabled = true; await healthPull(true); hg.disabled = false; };
  const hx = $("lkHealthOff"); if (hx) hx.onclick = () => { try { localStorage.removeItem("ppl.health"); } catch {} renderLinks(); toast(`${HEALTH_NAME} ontkoppeld.`); };
  const hw = $("lkHealthWrite"); if (hw) hw.onchange = () => healthSetWrite(hw.checked);
  const au = $("lkStravaAuto"); if (au) au.onchange = () => { links().strava.auto = au.checked; savePrefs(); };
  const pu = $("lkStravaPull"); if (pu) pu.onchange = () => { links().strava.pull = pu.checked; savePrefs(); if (pu.checked) stravaPull(true); };
  const gt = $("lkStravaGet"); if (gt) gt.onclick = async () => { gt.disabled = true; await stravaPull(true); gt.disabled = false; };
  $("linksBox").querySelector("[data-lk-in]").onclick = () => pickActivityFile();
  const icf = $("lkIcuForm"); if (icf) icf.onsubmit = async e => {
    e.preventDefault(); const b = icf.querySelector("button"); b.disabled = true;
    await icuLink($("lkIcuId").value, $("lkIcuKey").value); b.disabled = false;
  };
  const ip = $("lkIcuPull"); if (ip) ip.onchange = () => { links().intervals.pull = ip.checked; savePrefs(); if (ip.checked) icuPull(true); };
  const iw = $("lkIcuWell"); if (iw) iw.onchange = () => { links().intervals.well = iw.checked; savePrefs(); if (iw.checked) icuPull(true); };
  const ig = $("lkIcuGet"); if (ig) ig.onclick = async () => { ig.disabled = true; await icuPull(true); ig.disabled = false; };
  const io = $("lkIcuOff"); if (io) io.onclick = () => { delete links().intervals; savePrefs(); renderLinks(); toast("intervals.icu ontkoppeld."); };
  const off = $("lkStravaOff"); if (off) off.onclick = async () => {
    off.disabled = true;
    try { await sbFn("strava", { action: "unlink" }); } catch {}
    delete links().strava; savePrefs(); renderLinks(); toast("Strava ontkoppeld.");
  };
  $("linksBox").querySelector("[data-lk-file]").onclick = async () => {
    const sm = lastSummary(); if (!sm){ toast("Nog geen training om te bewaren."); return; }
    if (await saveFile(`fpt-${sm.date}.tcx`, new Blob([tcxFor(sm, summaryText(sm))], { type: "application/vnd.garmin.tcx+xml" }))) toast("Bestand bewaard. Importeer het op connect.garmin.com → Importeren.");
  };
}
// App shortcuts (long-press the icon on Android): ?tab=today|train|stats|plan opens that page, then the address is cleaned.
function tabFromUrl(){
  const t = new URLSearchParams(location.search).get("tab");
  if (!["today", "train", "stats", "plan"].includes(t)) return;
  try { history.replaceState(null, "", location.pathname + location.hash); } catch {}
  tabTo(t);
}
if (STANDALONE){
  stravaFromUrl();
  tabFromUrl();
  document.addEventListener("visibilitychange", () => { if (document.hidden) return; if (!$("friends").hidden) refreshLinks(); pullLinks(); });
}
