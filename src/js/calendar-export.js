// ---------- Google Calendar: put planned trainings in the viewer's own calendar ----------
let mcpNs = null;
const localIso = (date, hm, plusMin = 0) => {
  const [h, m] = hm.split(":").map(Number), d = new Date(date + "T00:00");
  d.setHours(h, m + plusMin, 0, 0);
  const p = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:00`;
};
let calOpen = false;   // hour and duration only show after a tap on Exporteer
function calendarControls(main){
  const g = mcpNs ? `<button class="save" type="button" id="calGo">Zet in Google Agenda</button>` : "";
  return `<div class="wm-actions">${main}<button class="ghost-sm cal-toggle" type="button" id="calIcsWeek" aria-expanded="${calOpen}" aria-controls="calPanel">Exporteer naar je agenda</button></div>
  <div class="cal-add" id="calPanel"${calOpen ? "" : " hidden"}>
    <label>Uur<input type="time" id="calTime" value="${esc(prefs.calTime || "18:00")}"></label>
    <label>Duur<select id="calDur">${[45, 60, 75, 90].map(m => `<option value="${m}"${(prefs.calDur || 60) === m ? " selected" : ""}>${m} min</option>`).join("")}</select></label>
    <button class="save" type="button" id="calIcsGo" title="Download de planning als agendabestand en open het op je telefoon: trainingen, loopdagen en doelen komen in je agenda, met een herinnering 1 uur vooraf.">Download agendabestand</button>${g}
  </div><p class="note" id="calMsg"></p>`;
}
// Calendar file (.ics) for any phone calendar: planned trainings, run days and goal dates from..to.
function icsBuild(from, to){
  const esc2 = t => String(t).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
  const fold = l => { let o = ""; while (l.length > 74){ o += l.slice(0, 74) + "\r\n "; l = l.slice(74); } return o + l; };
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const t = prefs.calTime || "18:00", dur = prefs.calDur || 60, ts = x => x.replace(/[-:]/g, "");
  const out = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//FPT//Fitness Progress Tracker//NL", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:FPT"];
  const ev = (uid, summary, desc, date, allDay) => {
    out.push("BEGIN:VEVENT", `UID:${uid}@fptfit.app`, `DTSTAMP:${stamp}`);
    if (allDay) out.push(`DTSTART;VALUE=DATE:${date.replace(/-/g, "")}`, `DTEND;VALUE=DATE:${addDays(date, 1).replace(/-/g, "")}`);
    else out.push(`DTSTART:${ts(localIso(date, t))}`, `DTEND:${ts(localIso(date, t, dur))}`);
    out.push(fold("SUMMARY:" + esc2(summary)));
    if (desc) out.push(fold("DESCRIPTION:" + esc2(desc)));
    if (!allDay) out.push("BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:FPT", "TRIGGER:-PT60M", "END:VALARM");
    out.push("END:VEVENT");
  };
  const planned = plannedMap(to); let n = 0;
  for (let iso = from; iso <= to; iso = addDays(iso, 1)){
    const info = dayInfo(iso, planned);
    if ((info.state === "planned" || info.state === "today") && info.p){
      const ex = exercisesFor(info.p.scheme, info.p.day).map(x => x[0]).join(", ");
      ev(`t-${iso}`, `Training: ${info.label}`, `${info.p.scheme.name}${ex ? "\nOefeningen: " + ex : ""}\nGepland met Fitness Progress Tracker.`, iso, false); n++;
    }
    const run = info.state !== "done" && runOn(iso);
    if (run){ ev(`r-${iso}`, `Lopen: ${run.name} · ${fmt(run.km)} km`, run.detail || "", iso, false); n++; }
    goalsOn(iso).forEach((g, k) => { ev(`g-${iso}-${k}`, `Doel: ${goalLabel(g.name)} · ${goalEval(g).targetText}`, "", iso, true); n++; });
  }
  out.push("END:VCALENDAR");
  return { text: out.join("\r\n") + "\r\n", n };
}
async function exportIcs(from, to, name, msg){
  if ($("calTime")){ prefs.calTime = $("calTime").value || "18:00"; prefs.calDur = +$("calDur").value || 60; savePrefs(); }
  const r = icsBuild(from, to);
  if (!r.n){ if (msg) msg.textContent = "Er staat niets gepland in deze periode."; toast("Niets gepland in deze periode"); return; }
  await saveFile(name, new Blob([r.text], { type: "text/calendar" }));
  if (msg) msg.textContent = "Agendabestand klaar. Open het bestand om alles in je agenda te zetten.";
  toast("Agendabestand klaar");
}
async function addToCalendar(){
  const btn = $("calGo"), msg = $("calMsg");
  prefs.calTime = $("calTime").value || "18:00"; prefs.calDur = +$("calDur").value || 60; savePrefs();
  const s = scheme(), sent = prefs.calSent || {};
  const todo = weekPlan().filter(d => (d.state === "planned" || d.state === "today") && !sent[d.date]);
  if (!todo.length){ msg.textContent = (prefs.planDays || []).length ? "Alle geplande trainingen van deze week staan al in je agenda." : "Kies eerst op welke dagen je traint."; return; }
  btn.disabled = true; msg.textContent = "Bezig…";
  let ok = 0;
  for (const d of todo){
    const day = s.days.find(x => x.name === d.label);
    const ex = day ? exercisesFor(s, s.days.indexOf(day)).map(x => x[0]).join(", ") : "";
    try {
      await mcpNs.callTool("Google Calendar", "create_event", {
        summary: `Training: ${d.label}`,
        startTime: localIso(d.date, prefs.calTime), endTime: localIso(d.date, prefs.calTime, prefs.calDur),
        description: `${s.name}${ex ? "\nOefeningen: " + ex : ""}\nGepland met Fitness Progress Tracker.`,
        overrideReminders: [{ method: "popup", minutes: 60 }]
      });
      sent[d.date] = true; ok++;
    } catch (e) {
      const c = e && e.code;
      msg.textContent = c === "server_not_connected" ? "Google Agenda is niet verbonden. Voeg het toe in claude.ai → Instellingen → Connectors."
        : c === "needs_reauth" ? "Je Google Agenda-koppeling is verlopen. Verbind opnieuw in claude.ai → Instellingen → Connectors."
        : c === "approval_required" || c === "not_in_manifest" || c === "consent_required" ? "Er is geen toestemming gegeven voor Google Agenda. Tik opnieuw en kies Toestaan."
        : c === "not_granted" || c === "capability_disabled" ? "Google Agenda werkt niet in deze weergave. Open de app op claude.ai."
        : `Niet gelukt${ok ? " na " + ok + " training(en)" : ""}. Kijk in je agenda wat er al staat voor je opnieuw probeert.`;
      break;
    }
  }
  prefs.calSent = sent; savePrefs();
  btn.disabled = false;
  if (ok) { msg.textContent = `${ok} ${ok === 1 ? "training staat" : "trainingen staan"} in je Google Agenda.`; toast("Toegevoegd aan Google Agenda"); }
}

