// ---------- Your trainer: the figure that asks "Wat brengt je hier?" in the tour and follows your week in Planning ----------
// Fixed rules on this device, no server and no AI service. trainerSay() looks at your plan and your log and picks one thing to say.
// prefs.trainer = { on: the topics of your answer ("run,str"), at: the day you gave it, snooze: no remark on missed weeks until this date }.
// trainerOk() is the one place that decides who may use the trainer (everyone, for now).
const trainerOk = () => true;
// The trainings you planned and did in the week that starts on this Monday; late = planned, before today and not done.
// In the week you gave your answer the plan counts from that day on; in the first week of a schedule you made yourself nothing is late.
function trainerWeek(mon){
  const t = today(), days = WD.map((_, i) => addDays(mon, i)), at = (prefs.trainer || {}).at || "", plan = days.filter(d => isPlanDate(d) && d >= at), did = days.filter(d => log[d]);
  const late = !at && wmOn() && prefs.weekMap.start === mon ? 0 : Math.max(0, plan.filter(d => d < t).length - did.filter(d => d < t && d >= at).length);
  return { plan: plan.length, did: did.length, late };
}
// Full weeks count from the week after your plan began: a plan of today says nothing about last month.
function trainerSince(){
  const at = [(prefs.trainer || {}).at, wmOn() ? prefs.weekMap.start : "", Object.keys(log).sort()[0]].filter(Boolean).sort().pop();
  return at ? addDays(weekOf(at), 7) : "9999";
}
// → { k: which rule, text, mood, btns: [[label, action]] }: the first rule that fits.
function trainerSay(){
  const t = today(), mon = weekOf(t), tn = prefs.trainer || {}, w = trainerWeek(mon), ask = ["Vertel wat je wil", () => trainerAsk()];
  if (!w.plan && !planCount()) return { k: "ask", mood: "hi", text: "Hoi, ik ben je FPT-trainer. Vertel me wat je wil bereiken, dan zet ik je week klaar.", btns: [ask] };
  const other = ["Mijn doel is veranderd", ask[1]];
  if (deloadActive()) return { k: "light", mood: "", text: "Dit is je lichtere week. Hou het rustig: hier word je sterker van.", btns: [other] };
  const why = deloadReason();
  if (why) return { k: "deload", mood: "", text: `${tr(why)} ${tr("Ik stel een lichtere week voor.")}`, btns: [["Start deloadweek", () => $("deloadGo").click()], ["Nu niet", () => $("deloadLater").click()]] };
  const a = addDays(mon, -14), b = addDays(mon, -7);
  if (a >= trainerSince() && !(tn.snooze > t)){
    const p = trainerWeek(a), q = trainerWeek(b), plan = p.plan + q.plan, did = p.did + q.did;
    if (plan >= 4 && did <= plan * .6) return { k: "less", mood: "", text: `De vorige twee weken deed je ${did} van de ${plan} trainingen. Een dag minder die je wel haalt, brengt je verder. Zullen we je week aanpassen?`,
      btns: [["Pas mijn dagen aan", () => openTrainMod("week")], ["Laat zo", () => { prefs.trainer = Object.assign({}, prefs.trainer, { snooze: addDays(t, 14) }); savePrefs(); renderTrainer(); }]] };
  }
  if (w.plan && w.did >= w.plan) return { k: "done", mood: "yay", text: "Je week is rond, knap gedaan! Rust telt ook mee.", btns: [other] };
  const nx = plannedSessions(addDays(t, 13), 1)[0], next = nx ? `${tr("Volgende training")}: ${tr(schemeTitle(nx.scheme))}, ${nx.date === t ? tr("vandaag") : WD_LONG(wdOf(nx.date))}.` : "";
  if (w.late) return { k: "late", mood: "", text: `${tr("Je miste een training. Geen probleem: haal hem in op een vrije dag of ga gewoon verder met je week.")} ${next}`, btns: [other] };
  return { k: "go", mood: "hi", text: `${tr("Je ligt op schema.")} ${next}`, btns: [other] };
}
// The question again, without the film: your planning only changes with the last button.
function trainerAsk(){ showWelcome(false, true); $("wlWish").focus({ preventScroll: true }); }
function renderTrainer(){
  const mod = document.querySelector('.mod[data-mod="trainer"]'); if (!mod) return;
  mod.hidden = !trainerOk(); if (mod.hidden) return;
  const s = trainerSay(), w = trainerWeek(weekOf(today())), n = Math.max(w.plan, w.did), on = ((prefs.trainer || {}).on || "").split(",").filter(k => k && (WISH_LABEL[k] || findScheme(k)));
  $("trainerBody").innerHTML = `<div class="trainer-row">${trainerSvg(s.mood)}<p class="trainer-say">${esc(s.text)}</p></div>`
    + (on.length ? `<p class="trainer-goal"><span>Jouw doel</span>: ${on.map(k => `<b>${esc(wishLabel(k))}</b>`).join(" · ")}</p>` : "")
    + (n ? `<div class="trainer-week"><span class="trainer-dots" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i${i < w.did ? ' class="on"' : ""}></i>`).join("")}</span><small>${esc(`Deze week: ${w.did} van ${w.plan} trainingen`)}</small></div>` : "")
    + `<div class="trainer-btns">${s.btns.map(([l], i) => `<button class="ghost" type="button" data-i="${i}">${esc(l)}</button>`).join("")}</div>`;
  $("trainerBody").querySelectorAll("[data-i]").forEach(b => b.onclick = () => s.btns[+b.dataset.i][1]());
}
// The figures in the tour stand still in the markup of the slides.
const drawTrainers = () => document.querySelectorAll("[data-trainer]").forEach(el => { el.innerHTML = trainerSvg(el.dataset.trainer); });
drawTrainers();
// Instellingen → Weergave: which mascot is your trainer. The chosen one waves.
function renderMascots(){
  const on = mascotKey();
  $("mascotPick").innerHTML = Object.entries(MASCOTS).map(([k, m]) => `<button type="button" data-v="${k}" aria-pressed="${k === on}">${trainerSvg(k === on ? "hi" : "", k)}<b translate="no">${m.name}</b><small>${m.kind}</small></button>`).join("");
}
$("mascotPick").onclick = e => {
  const b = e.target.closest("button"); if (!b || b.dataset.v === mascotKey()) return;
  prefs.mascot = b.dataset.v; savePrefs(); renderMascots(); drawTrainers(); renderTrainer();
  $("mascotPick").querySelector(`[data-v="${b.dataset.v}"]`).focus({ preventScroll: true });
};
