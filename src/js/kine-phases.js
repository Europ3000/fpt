// ---------- Kinetherapie: the phase card (goals, pain score, on to the next phase) ----------
// prefs.kine[<scheme id>] = { start: date of the injury or operation, phase, at: start of this phase, g: {"0.walk": date}, pain: {date: 0-10}, done }
const kineHas = s => !!(s.kine && s.days[0].goals);
const kineState = s => kineHas(s) && (prefs.kine || {})[s.id] || null;
function kineSave(s, change){
  const st0 = kineState(s) || {};
  prefs.kine = Object.assign({}, prefs.kine, { [s.id]: change ? Object.assign({}, st0, change) : undefined });
  if (!change) delete prefs.kine[s.id];
  savePrefs(); render(); if (page === "today") renderToday();
}
// Your phase as the day to train, or -1 while the program has not started.
const kinePhase = s => { const x = kineState(s); return x ? Math.min(Math.max(0, x.phase | 0), s.days.length - 1) : -1; };
const kineDays = (a, b) => Math.round((new Date(b + "T12:00") - new Date(a + "T12:00")) / 864e5);
const KINE_PAIN_HIGH = 6;
// Where you are: "pain" (first calm down), "done"/"finish" (last phase), "early" (goals reached, but the tissue needs time),
// "go" (goals reached), "time" (the usual time is over) or "busy".
function kineStatus(s, x, t = today()){
  const i = kinePhase(s), d = s.days[i], next = s.days[i + 1], g = x.g || {};
  const got = d.goals.filter(k => g[i + "." + k]).length, all = got === d.goals.length;
  const last = Object.keys(x.pain || {}).filter(k => k <= t).sort().pop(), high = !!last && kineDays(last, t) <= 1 && x.pain[last] >= KINE_PAIN_HIGH;
  // Counted from the injury, but a phase you started later gets its full length.
  const a = addDays(x.start, (d.to || 0) * 7), b = addDays(x.at, ((d.to || 0) - d.from) * 7), due = d.to ? (a > b ? a : b) : "";
  const gate = s.op && next ? addDays(x.start, next.from * 7) : "";
  const state = x.done ? "done" : high ? "pain" : !next ? (all ? "finish" : "busy") : all ? (gate > t ? "early" : "go") : due && t >= due ? "time" : "busy";
  return { i, got, all, open: d.goals.length - got, due, gate, state, week: Math.max(1, Math.floor(kineDays(x.start, t) / 7) + 1) };
}
function kineGo(s, i){
  const before = kineState(s), t = today();
  view.day = i; lsSet(LS_VIEW, view);
  kineSave(s, { phase: i, at: t, done: null });
  toast(`Fase ${i + 1} gestart`, () => { view.day = Math.min(before.phase | 0, s.days.length - 1); lsSet(LS_VIEW, view); kineSave(s, before); });
}
const kineWeeks = d => d.to ? `Week ${d.from}–${d.to}` : `Vanaf week ${d.from}`;
const kineGoalList = (s, i, x) => `<ul class="kp-goals">${s.days[i].goals.map(k => { const key = i + "." + k, on = !!(x && (x.g || {})[key]);
  return `<li><label><input type="checkbox" data-goal="${key}"${on ? " checked" : ""}${x ? "" : " disabled"}><span>${esc(KINE_GOALS[k])}</span></label></li>`; }).join("")}</ul>`;
let kineReset = false;
function renderKine(){
  const box = $("kineCard"), s = scheme();
  const off = !kineHas(s) || editing;
  box.hidden = off; if (off){ box.innerHTML = ""; return; }
  const x = kineState(s), i = view.day, d = s.days[i], n = s.days.length, cur = kinePhase(s), t = today();
  const q = x ? kineStatus(s, x) : null, on = x && i === cur;
  const dateLab = s.op ? "Datum van je blessure of operatie" : "Wanneer begonnen de klachten of het oefenen?";
  const btn = (act, label, cls = "save") => `<button type="button" class="${cls}" data-kp="${act}">${esc(label)}</button>`;
  const head = `<div class="kp-steps" aria-hidden="true">${s.days.map((_, j) => `<i class="${x && (j < cur || x.done) ? "ok" : j === cur ? "on" : ""}"></i>`).join("")}</div>
    <p class="kp-head"><b>${esc(`Fase ${i + 1} van ${n}`)}</b><span>${esc(kineWeeks(d))}</span><span>${esc(d.freq)}</span></p>
    <p class="kp-aim">${esc(d.focus)}</p>${d.care ? `<p class="kp-care"><b>Let op</b> <span>${esc(d.care)}</span></p>` : ""}`;
  let act = "";
  if (!x) act = `<label class="kp-date"><span>${esc(dateLab)}</span><input type="date" id="kpDate" max="${t}" value="${t}"></label>
    <p class="note">Je begint in fase 1. Vink af wat je al kan: haal je alle doelen, dan ga je meteen door naar de volgende fase.</p>${btn("start", "Programma starten")}`;
  else if (!on) act = `<p class="note">${esc(`Je zit nu in fase ${cur + 1}.`)}${s.op && i > cur && addDays(x.start, d.from * 7) > t ? " <span>Volgens je datum is het nog vroeg voor deze fase: ga alleen verder na overleg met je kinesitherapeut.</span>" : ""}</p>
    <div class="entry-row">${btn("mine", "Terug naar mijn fase", "ghost")}${btn("set", "Dit is mijn fase", "ghost")}</div>`;
  else {
    const next = `Naar fase ${cur + 2}`;
    act = { pain: `<p class="kp-msg stop">Je pijn is hoog. Blijf in deze fase, doe de helft van de sets of een dag rust, en ga pas verder als je pijn weer 3 of lager is.</p>`,
      done: `<p class="kp-msg go">Revalidatie afgerond. Blijf deze oefeningen 1–2× per week doen, zodat de klachten wegblijven.</p>`,
      finish: `<p class="kp-msg go">Al je doelen zijn behaald: je bent klaar met dit programma.</p>${btn("finish", "Revalidatie afronden")}`,
      early: `<p class="kp-msg wait">${esc(`Je doelen zijn behaald, maar het herstel heeft nog tijd nodig. Ga verder vanaf ${fmtDate(q.gate)}, of vroeger als je kinesitherapeut akkoord is.`)}</p>${btn("next", "Mijn kinesitherapeut is akkoord", "ghost wide")}`,
      go: `<p class="kp-msg go">Al je doelen zijn behaald: je mag naar de volgende fase.</p>${btn("next", next)}`,
      time: `<p class="kp-msg wait">De gebruikelijke tijd voor deze fase is voorbij. Voelt het goed, dan mag je verder. Lukken de open doelen niet, laat dan je kinesitherapeut meekijken.</p>${btn("next", next)}`,
      busy: `<p class="note">${esc(q.open === 1 ? "Nog 1 doel te gaan." : `Nog ${q.open} doelen te gaan.`)}${q.due ? ` <span>${esc(`Deze fase duurt meestal tot ${fmtDate(q.due)}.`)}</span>` : ""}</p>` }[q.state];
  }
  const p = x && (x.pain || {})[t];
  const pain = on ? `<div class="kp-pain"><p class="label">Pijn vandaag (0–10)</p><div class="kp-scale" role="group" aria-label="Pijn vandaag (0–10)">${Array.from({ length: 11 }, (_, v) =>
      `<button type="button" class="${v <= 3 ? "p0" : v < KINE_PAIN_HIGH ? "p1" : "p2"}" data-pain="${v}" aria-pressed="${p === v}">${v}</button>`).join("")}</div>
    ${p == null ? "" : `<p class="note">${p <= 3 ? "Goed: je mag zo verder oefenen." : p < KINE_PAIN_HIGH ? "Oefen lichter: minder herhalingen of minder gewicht. De pijn moet binnen 24 uur weg zijn." : "Te veel pijn: rust vandaag of doe alleen de lichtste oefeningen."}</p>`}</div>` : "";
  const more = `<details class="kp-more"${renderKine.open ? " open" : ""}><summary>Wanneer naar een arts?</summary><ul>${s.flags.map(f => `<li>${esc(KINE_FLAGS[f])}</li>`).join("")}</ul><p class="note">${esc(KINE_NOTE)}</p></details>`;
  const foot = x ? `<details class="kp-more kp-set"${kineReset ? " open" : ""}><summary>Datum aanpassen of opnieuw beginnen</summary><div class="kp-foot"><label><span>${esc(dateLab)}</span> <input type="date" id="kpStart" max="${t}" value="${esc(x.start)}"></label>${kineReset ? `<span>Alles van dit programma wissen?</span> ${btn("reset", "Ja, opnieuw beginnen", "undo")}` : btn("ask", "Opnieuw beginnen", "undo")}</div></details>` : "";
  box.innerHTML = head + `<p class="label">Doelen van deze fase</p>` + kineGoalList(s, i, x) + act + pain + more + foot;

  box.querySelectorAll("[data-goal]").forEach(c => c.onchange = () => {
    const g = Object.assign({}, x.g); if (c.checked) g[c.dataset.goal] = t; else delete g[c.dataset.goal];
    kineSave(s, { g });
  });
  box.querySelectorAll("[data-pain]").forEach(b => b.onclick = () => {
    const pain = Object.assign({}, x.pain), v = +b.dataset.pain;
    if (pain[t] === v) delete pain[t]; else pain[t] = v;
    Object.keys(pain).sort().slice(0, -60).forEach(k => delete pain[k]);
    kineSave(s, { pain });
  });
  box.querySelector("details").ontoggle = e => { renderKine.open = e.target.open; };
  const valid = v => /^\d{4}-\d\d-\d\d$/.test(v) && v <= t;
  const st = $("kpStart"); if (st) st.onchange = () => { if (!valid(st.value)){ renderKine(); return; } kineSave(s, Object.assign({ start: st.value }, cur === 0 ? { at: st.value } : {})); };
  const acts = {
    start: () => { const v = $("kpDate").value, a = valid(v) ? v : t; view.day = 0; lsSet(LS_VIEW, view); kineSave(s, { start: a, at: a, phase: 0, g: {}, pain: {} }); },
    next: () => kineGo(s, cur + 1), set: () => kineGo(s, i),
    mine: () => { view.day = cur; lsSet(LS_VIEW, view); render(); },
    finish: () => { kineSave(s, { done: t }); toast("Revalidatie afgerond. Knap gedaan!"); },
    ask: () => { kineReset = true; renderKine(); },
    reset: () => { kineReset = false; view.day = 0; lsSet(LS_VIEW, view); kineSave(s, null); }
  };
  box.querySelectorAll("[data-kp]").forEach(b => b.onclick = acts[b.dataset.kp]);
}
