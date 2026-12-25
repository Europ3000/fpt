// ---------- Put planned trainings in your own calendar ----------
const localIso = (date, hm, plusMin = 0) => {
  const [h, m] = hm.split(":").map(Number), d = new Date(date + "T00:00");
  d.setHours(h, m + plusMin, 0, 0);
  const p = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:00`;
};
let calOpen = false;   // hour, duration and period only show after a tap on Exporteer
// The button next to `main` in the week planning, and the panel it opens.
function calendarControls(main){
  return `<div class="wm-actions">${main}<button class="cal-toggle" type="button" id="calIcs" aria-expanded="${calOpen}" aria-controls="calPanel" title="Download de planning als agendabestand en open het op je telefoon: trainingen, loopdagen en doelen komen in je agenda, met een herinnering 1 uur vooraf.">Exporteer naar je agenda</button></div>
  <div class="cal-add" id="calPanel"${calOpen ? "" : " hidden"}>
    <label>Uur<input type="time" id="calTime" value="${esc(prefs.calTime || "18:00")}"></label>
    <label>Duur<select id="calDur">${[45, 60, 75, 90].map(m => `<option value="${m}"${(prefs.calDur || 60) === m ? " selected" : ""}>${m} min</option>`).join("")}</select></label>
    <div class="cal-ranges"><button class="save" type="button" data-range="week">Deze week</button><button class="save" type="button" data-range="month">Deze maand</button><button class="save" type="button" data-range="year">Dit jaar</button></div>
  </div><p class="note" id="calMsg"></p>`;
}
function wireCalPanel(){
  $("calIcs").onclick = () => { calOpen = !calOpen; $("calPanel").hidden = !calOpen; $("calIcs").setAttribute("aria-expanded", calOpen); $("calMsg").textContent = ""; };
  document.querySelectorAll("#calPanel [data-range]").forEach(b => b.onclick = () => exportRange(b.dataset.range));
}
// The current week, month or year, from today on.
function exportRange(range){
  const now = today(), monday = weekOf(now), [y, m] = now.split("-").map(Number);
  const [last, name] = range === "week" ? [addDays(monday, 6), `week-${monday}`]
    : range === "month" ? [`${now.slice(0, 7)}-${String(new Date(y, m, 0).getDate()).padStart(2, "0")}`, now.slice(0, 7)]
    : [`${y}-12-31`, String(y)];
  return exportIcs(now, last, `fpt-${name}.ics`, $("calMsg"));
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
    out.push(fold("SUMMARY:" + esc2(impText(summary))));
    if (desc) out.push(fold("DESCRIPTION:" + esc2(impText(desc))));
    if (!allDay) out.push("BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:FPT", "TRIGGER:-PT60M", "END:VALARM");
    out.push("END:VEVENT");
  };
  const planned = plannedMap(to); let n = 0;
  for (let iso = from; iso <= to; iso = addDays(iso, 1)){
    const info = dayInfo(iso, planned);
    // A run day of the plan that is also a run in your week schedule becomes one event (the one of the plan).
    const twice = info.p && !info.p.addon && runOn(iso) && isRunSlot(info.p.scheme.id + ":" + info.p.day);
    if ((info.state === "planned" || info.state === "today") && info.p && !twice){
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
  if (msg) msg.innerHTML = `<span>${r.n === 1 ? "1 afspraak in het agendabestand." : `${r.n} afspraken in het agendabestand.`}</span> <span>Ze staan pas in je agenda als je het bestand opent of importeert.</span> <span>Google Agenda op de pc: Instellingen → Importeren en exporteren.</span>`;
  toast("Agendabestand klaar");
}
