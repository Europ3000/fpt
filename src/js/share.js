// ---------- Share a workout: text, Instagram image, Strava ----------
// One summary per training day (or only the sets after `since` for a workout you just finished).
function daySummary(date, o = {}){
  const s0 = log[date] || { ex: {}, cardio: [], days: [] }, keep = x => !o.since || (x.t > o.since && !x.src);
  const exs = Object.values(s0.ex).sort((a, b) => a.order - b.order).map(e => ({ name: e.name, sets: e.sets.filter(keep) })).filter(e => e.sets.length);
  const cardio = (s0.cardio || []).filter(keep);
  const all = exs.flatMap(e => e.sets), times = all.map(x => new Date(x.t).getTime()).sort((a, b) => a - b);
  const cardioMin = cardio.reduce((a, c) => a + (c.min || 0), 0);
  const liftMin = times.length > 1 ? (times[times.length - 1] - times[0]) / 60000 + 3 : all.length * 2.5;
  const mins = Math.max(1, Math.round(liftMin + cardioMin));
  const names = (s0.days || []).map(splitLabel);
  const firstT = times.length ? times[0] : cardio.length ? new Date(cardio[0].t).getTime() - (cardio[0].min || 0) * 60000 : Date.now();
  const kg = latestBw();
  return {
    date, exs, cardio, mins, sets: all.length,
    volume: all.reduce((a, x) => a + (x.w || 0) * (x.r || 0), 0),
    kcal: kg ? Math.round(liftMin / 60 * 5 * kg + cardio.reduce((a, c) => a + (c.kcal || (CARDIO_MET[c.type] || 7) * kg * (c.min || 0) / 60), 0)) : 0,
    title: o.title || names.map(n => n[1]).join(" + ") || "Training",
    scheme: (o.scheme || [...new Set(names.map(n => n[0]))].join(", ")).replace(/^Programma: /, ""),
    prs: o.prs || [], start: new Date(firstT), km: cardio.reduce((a, c) => a + (c.km || (c.m ? c.m / 1000 : 0)), 0)
  };
}
// "Lopen: 30 min · 5 km" with the type and each part translated
const cardioParts = c => { const t = cardioText(c), i = t.indexOf(": "); return [tr(i < 0 ? c.type : t.slice(0, i)), (i < 0 ? t : t.slice(i + 2)).split(" · ").map(x => tr(x)).join(" · ")]; };
const topSet = sets => sets.reduce((a, b) => (b.w > a.w || (b.w === a.w && (b.r || 0) > (a.r || 0))) ? b : a);
function summaryText(sm){
  const L = t => tr(t);
  const lines = [`${L("Training")} ${shortDate(sm.date)} · ${sm.scheme ? sm.scheme + " · " : ""}${sm.title}`];
  sm.exs.forEach(e => lines.push(`- ${e.name}: ${tr(`${e.sets.length} ${e.sets.length === 1 ? "set" : "sets"}`)}, ${L("Beste:")} ${tr(setText(topSet(e.sets)))}`));
  sm.cardio.forEach(c => lines.push(`- ${cardioParts(c).join(": ")}`));
  const tot = [sm.volume ? tr(`${fw(Math.round(sm.volume))} getild`) : "", tr(`${sm.mins} min`), sm.kcal ? `±${sm.kcal} kcal` : ""].filter(Boolean).join(" · ");
  lines.push(`${L("Totaal:")} ${tot}`);
  if (sm.prs.length) lines.push(`${L("▲ Nieuw record:")} ${sm.prs.join(", ")}`);
  lines.push(L("Gelogd met Fitness Progress Tracker"));
  return lines.join("\n");
}
function shareButtons(){
  return `<div class="share">
    <div class="share-row">
      <button class="share-btn sb-ig" type="button" data-sh="ig"><span aria-hidden="true">◎</span> Instagram</button>
      <button class="share-btn sb-strava" type="button" data-sh="strava"><span aria-hidden="true">▲</span> Strava</button>
      <button class="share-btn sb-wa" type="button" data-sh="wa"><span aria-hidden="true">✆</span> WhatsApp</button>
      <button class="share-btn" type="button" data-sh="copy"><span aria-hidden="true">⧉</span> Kopieer</button>
    </div>
    <div class="share-out" hidden></div>
    <textarea class="share-text" rows="5" readonly hidden></textarea>
  </div>`;
}
// Hand a file to the viewer: the artifact's save dialog on claude.ai, a normal download on the stand-alone site.
async function saveFile(name, blob){
  if (NATIVE){   // a webview has no downloads: write the file to the cache folder, then open the share sheet
    try {
      const data = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1] || ""); r.onerror = no; r.readAsDataURL(blob); });
      const w = await capCall("Filesystem", "writeFile", { path: name, data, directory: "CACHE", recursive: true });
      try { await capCall("Share", "share", { title: name, files: [w.uri] }); }
      catch (e) { if (!/cancel|dismiss/i.test(String(e && (e.message || e)))) throw e; return false; }
      return true;
    } catch (e) { toast("Bestand bewaren mislukt."); return false; }
  }
  if (!STANDALONE && window.claude && claude.use){
    try { const d = await claude.use("downloads"); if (d){ await d.save({ filename: name, data: blob }); return true; } }
    catch (e) { if (e && e.code === "declined") return false; }
  }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return true;
}
function copyText(text, box){
  const done = () => toast("Samenvatting gekopieerd. Plak ze in een bericht.");
  const fallback = () => { const t = box.querySelector(".share-text"); t.value = text; t.hidden = false; t.focus(); t.select(); toast("Selecteer de tekst en kopieer hem."); };
  try { navigator.clipboard.writeText(text).then(done, fallback); } catch { fallback(); }
}
function wireShare(root, sm){
  const text = summaryText(sm), out = root.querySelector(".share-out");
  root.querySelectorAll("[data-sh]").forEach(b => b.onclick = async () => {
    const what = b.dataset.sh;
    if (what === "copy") return copyText(text, root);
    if (what === "wa") return void window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank", "noopener");
    if (what === "strava") return showStrava(out, sm, text);
    if (what === "ig") return shareStory(out, sm);
  });
}

