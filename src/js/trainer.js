// ---------- Your trainer: the figure that asks "Wat brengt je hier?" in the tour and follows your week in Planning ----------
// Fixed rules on this device, no server and no AI service. trainerSay() looks at your plan and your log and picks one thing to say.
// prefs.trainer = { on: the topics of your answer ("run,str"), at: the day you gave it, snooze: no remark on missed weeks until this date }.
// no: { idea: hidden until this date }. "Stel een vraag" and what he proposes: trainer-ask.js.
// The block is free; "Stel een vraag" and "Mijn voorstel" are part of FPT Pro (pro.js).
// The trainings you planned and did in the week that starts on this Monday; late = planned, before today and not done.
// In the week you gave your answer the plan counts from that day on; in the first week of a schedule you made yourself nothing is late.
function trainerWeek(mon){
  const t = today(), days = WD.map((_, i) => addDays(mon, i)), at = (prefs.trainer || {}).at || "", plan = days.filter(d => isPlanDate(d) && d >= at), did = days.filter(d => log[d]);
  const late = !at && wmOn() && prefs.weekMap.start === mon ? 0 : Math.max(0, plan.filter(d => d < t).length - did.filter(d => d < t && d >= at).length);
  return { plan: plan.length, did: did.length, late };
}
// The dots of a week: one per training you did and one per planned training still to do, as kinds of the calendar.
// A training of the same kind counts for a planned one, on whatever day you did it.
function trainerDots(mon){
  const at = (prefs.trainer || {}).at || "", done = [], open = [], count = [];
  WD.forEach((_, i) => {
    const d = addDays(mon, i);
    if (log[d]){ const k = dayKinds(d), kinds = k.length ? k : ["strength"]; done.push(...kinds); if (d >= at) count.push(...kinds); }
    if (d < at || !isPlanDate(d)) return;
    const p = wmParse(wmSlot(d)), s = p ? p.scheme : mainPlanScheme(), x = afterOf(s, p && p.day !== "n" ? p.day : 0, d);
    open.push(kindOf(s)); if (x) open.push(kindOf(x));
  });
  count.forEach(k => { const i = open.indexOf(k); if (i >= 0) open.splice(i, 1); });
  return { done, open };
}
// Full weeks count from the week after your plan began: a plan of today says nothing about last month.
function trainerSince(){
  const at = [(prefs.trainer || {}).at, wmOn() ? prefs.weekMap.start : "", Object.keys(log).sort()[0]].filter(Boolean).sort().pop();
  return at ? addDays(weekOf(at), 7) : "9999";
}
// → { k: which rule, text, mood, btns: [[label, action]] }: the first rule that fits.
function trainerSay(){
  const t = today(), mon = weekOf(t), tn = prefs.trainer || {}, w = trainerWeek(mon), ask = ["Vertel wat je wil", () => trainerAsk()];
  if (!w.plan && !planCount()) return { k: "ask", mood: "hi", text: `${mascotHi()} ${tr("Vertel me wat je wil bereiken, dan zet ik je week klaar.")}`, btns: [ask] };
  if (deloadActive()) return { k: "light", mood: "", text: mascotSay("light"), btns: [] };
  const why = deloadReason();
  if (why) return { k: "deload", mood: "", text: `${tr(why)} ${tr("Ik stel een lichtere week voor.")} ${mascotSay("deload")}`, btns: [["Start deloadweek", () => $("deloadGo").click()], ["Nu niet", () => $("deloadLater").click()]] };
  const a = addDays(mon, -14), b = addDays(mon, -7);
  if (a >= trainerSince() && !(tn.snooze > t)){
    const p = trainerWeek(a), q = trainerWeek(b), plan = p.plan + q.plan, did = p.did + q.did;
    if (plan >= 4 && did <= plan * .6) return { k: "less", mood: "", text: `${tr(`De vorige twee weken deed je ${did} van de ${plan} trainingen.`)} ${mascotSay("less")}`,
      btns: [["Pas mijn dagen aan", () => openTrainMod("week")], ["Laat zo", () => { prefs.trainer = Object.assign({}, prefs.trainer, { snooze: addDays(t, 14) }); savePrefs(); renderTrainer(); }]] };
  }
  if (w.plan && w.did >= w.plan) return { k: "done", mood: "yay", text: mascotSay("done"), btns: [] };
  const nx = plannedSessions(addDays(t, 13), 1)[0], next = nx ? `${tr("Volgende training")}: ${tr(schemeTitle(nx.scheme))}, ${nx.date === t ? tr("vandaag") : WD_LONG(wdOf(nx.date))}.` : "";
  if (w.late) return { k: "late", mood: "", text: `${mascotSay("late")} ${next}`, btns: [] };
  return { k: "go", mood: "hi", text: `${mascotSay(+t.slice(8) % 2 ? "go" : "go2")} ${next}`, btns: [] };
}
// The question again, without the film: your planning only changes with the last button.
function trainerAsk(){ showWelcome(false, true); $("wlWish").focus({ preventScroll: true }); }
function renderTrainer(){
  const mod = document.querySelector('.mod[data-mod="trainer"]'); if (!mod) return;
  $("trainerAskBtn").hidden = !proOk("trainer");
  const s = trainerSay(), { done, open } = trainerDots(weekOf(today())), on = ((prefs.trainer || {}).on || "").split(",").filter(k => k && (WISH_LABEL[k] || findScheme(k)));
  // what he saw in your data and his first proposal, unless he already asks something himself
  const quiet = s.k === "ask", fact = quiet ? "" : trainerFact(), idea = quiet || s.k === "less" || s.k === "deload" || !proOk("trainer") ? null : trainerIdeas()[0];
  const dot = (k, on) => `<i${on} style="--c1:${TRAIN_KINDS[k][1]}"></i>`;
  $("trainerBody").innerHTML = `<div class="trainer-row">${trainerSvg(s.mood)}<p class="trainer-say">${esc(s.text)}</p></div>`
    + (on.length ? `<p class="trainer-goal"><span>Jouw doel</span>: ${on.map(k => `<b>${esc(wishLabel(k))}</b>`).join(" · ")}</p>` : "")
    + (done.length || open.length ? `<div class="trainer-week"><span class="trainer-dots" aria-hidden="true">${done.map(k => dot(k, " class=\"on\"")).concat(open.map(k => dot(k, ""))).join("")}</span><small>${esc(open.length ? `Deze week: ${done.length} gedaan, nog ${open.length} te doen` : `Deze week: ${done.length} gedaan`)}</small></div>` : "")
    + (s.btns.length ? `<div class="trainer-btns">${s.btns.map(([l], i) => `<button class="ghost" type="button" data-i="${i}">${esc(l)}</button>`).join("")}</div>` : "")
    + (fact ? `<p class="trainer-fact"><b>Wat ik zie</b> <span>${esc(fact)}</span></p>` : "")
    + (idea ? `<div class="ask-idea"><small>Mijn voorstel</small>${proTag("trainer")}<p>${esc(idea.text)}</p><div class="trainer-btns"><button class="ghost" type="button" data-idea>${esc(idea.btn[0])}</button><button class="reset" type="button" data-later>Niet nu</button></div></div>` : "");
  if (idea){ $("trainerBody").querySelector("[data-idea]").onclick = () => idea.btn[1](); $("trainerBody").querySelector("[data-later]").onclick = () => { ideaLater(idea.k); renderTrainer(); }; }
  $("trainerBody").querySelectorAll("[data-i]").forEach(b => b.onclick = () => s.btns[+b.dataset.i][1]());
}
// The figures in the tour stand still in the markup of the slides.
function drawTrainers(){
  document.querySelectorAll("[data-trainer]").forEach(el => { el.innerHTML = trainerSvg(el.dataset.trainer); });
  document.querySelectorAll("[data-trainer-hi]").forEach(el => { el.textContent = `Hoi, ik ben ${MASCOTS[mascotKey()].name}, je FPT-trainer.`; });
}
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
