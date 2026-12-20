// ---------- Today ----------
// drag-head markup shared by every module on "Vandaag" (mirrors the mod-head on the other pages)
const modHead = (title, extraBtn = "") => `<div class="mod-head"><button class="mod-toggle" type="button" aria-expanded="true"><h2>${esc(title)}</h2><span class="chev" aria-hidden="true">▾</span></button>${extraBtn}<span class="mod-order"><button class="mod-order-btn mod-order-toggle" type="button" aria-label="Volgorde aanpassen" title="Volgorde aanpassen"><span aria-hidden="true">⌃</span><span aria-hidden="true">⌄</span></button><button class="mod-order-btn mod-up" type="button" aria-label="Omhoog" title="Omhoog" hidden>▲</button><button class="mod-order-btn mod-down" type="button" aria-label="Omlaag" title="Omlaag" hidden>▼</button></span></div>`;
function renderToday(){
  const rec = recoveryMap(), wk = weekPlan();
  // A fixed day in your week schedule (Core on Sunday) is today's training, unless you are busy or already trained.
  const fx = !inWorkout() && !log[today()] && wmParse(wmSlot(today()) || "") ? plannedSessions(today(), 1)[0] : null;
  const s = fx ? fx.scheme : scheme(), nx = nextDayIndex(s), idx = fx ? fx.day : inWorkout() ? view.day : nx ? nx.idx : view.day;
  const items = exercisesFor(s, idx), sets = items.reduce((a, x) => a + plannedOf(x[1]), 0);
  const ready = dayReadiness(s, idx, rec), pw = programWeek(s);
  const h = new Date().getHours(), hello = h < 12 ? "Goedemorgen" : h < 18 ? "Goedemiddag" : "Goedenavond";
  const todayPlan = wk.find(d => d.date === today());
  const dates = Object.keys(log).sort();
  const weeks = new Set(dates.map(weekOf)); let w = weekOf(today()); if (!weeks.has(w)) w = addDays(w, -7);
  let streak = 0; while (weeks.has(w)){ streak++; w = addDays(w, -7); }
  const thisWeek = dates.filter(d => weekOf(d) === weekOf(today())).length;
  const goal = (prefs.goals || []).filter(g => !goalEval(g).done).sort((a, b) => (a.date || "9") < (b.date || "9") ? -1 : 1)[0];
  const bg = bodyGoal(), goalsToday = [goal, bg && bg !== goal ? bg : null].filter(Boolean);
  const low = RECOVERY_SHOWN.filter(g => rec[g] < 60);
  const homeS = !fx && comboHome(), afterS = !homeS && afterOf(s, idx);
  const comboNote = homeS ? `Daarna terug naar ${homeS.days[nextHomeDay(homeS)].name}.` : afterS ? `Daarna: ${afterS.name}` : "";
  const goalsTitle = goalsToday.length > 1 ? "Je doelen" : "Je doel";
  const runToday = runOn(today()), runP = runToday && racePlan(raceGoals()[0]), runC = runP && runCoach(runP);
  const runCard = runToday ? `<section class="panel mod" data-mod="run">
        ${modHead("Loopje van vandaag")}
        <div class="mod-body">
          <h2 class="nc-day"><span>${esc(runToday.name)}</span> · ${fmt(runToday.km)} km</h2>
          <p class="note">${esc(runToday.detail)}</p>
          <div class="rp-coach ${runC.state}"><p class="rp-c-h"><span aria-hidden="true">${{ rest: "😴", behind: "⚠️", more: "🚀", ok: "✅" }[runC.state]}</span> <b>${esc(runC.title)}</b></p><p>${esc(runC.tip)}</p></div>
          ${runWhy(runToday, runZones(runP.R))}
        </div>
      </section>` : "";
  $("todayView").innerHTML = `
    <div class="hello"><h2>${hello}</h2><p class="note">${esc(longDate(today()))}</p></div>
    ${prefs.daysPerWeek ? "" : `<section class="panel"><h2>Hoeveel dagen per week?</h2><p class="note">Kies hoe vaak je wil trainen; de app zet je weekplanning klaar.</p><div class="days-pick" id="todayDays">${dayButtons()}</div></section>`}
    <div class="mods" id="todayMods">
      ${dailyTipHtml()}
      <section class="panel mod next-card" data-mod="next">
        ${modHead("Volgende training")}
        <div class="mod-body">
          <small class="label">${inWorkout() ? "Je bent bezig met" : todayPlan && todayPlan.state === "free" && planCount() ? "Rustdag volgens je planning · volgende training" : "Volgende training"}</small>
          <h2 class="nc-day">${esc(s.days[idx].name)}</h2>
          <p class="note">${esc(s.name)}${pw ? ` · week ${pw.week}: ${esc(pw.name)}` : ""}${deloadActive() ? " · deloadweek" : ""}</p>
          ${comboNote ? `<p class="note nc-combo">${esc(comboNote)}</p>` : ""}
          <div class="nc-stats"><span><b>${items.length}</b> oefeningen</span><span><b>${sets}</b> sets</span><span><b>±${Math.max(20, Math.round(sets * 2.6))}</b> min</span><span class="${recClass(ready)}"><b>${ready}%</b> hersteld</span></div>
          <button class="save big-start" type="button" id="startBtn">${inWorkout() ? "Verder trainen" : "Start training"}</button>
        </div>
      </section>
      ${runCard}
      <section class="panel mod" data-mod="tiles">
        ${modHead("Reeks en deze week")}
        <div class="mod-body">
          <div class="tiles rep">
            <div class="tile"><small>Reeks</small><strong>${streak}</strong><em>${streak === 1 ? "week" : "weken"} op rij</em></div>
            <div class="tile"><small>Deze week</small><strong>${thisWeek}</strong><em>${planCount() ? "van " + planCount() + " gepland" : "trainingen"}</em></div>
          </div>
        </div>
      </section>
      <section class="panel mod" data-mod="weekstrip">
        ${modHead("Deze week", `<button class="reset" type="button" id="toWeek">Planning aanpassen</button>`)}
        <div class="mod-body">
          <div class="wk-plan">${wk.map(wpCell).join("")}</div>
          ${(prefs.planDays || []).length ? "" : `<p class="note">Kies in Planning → Weekplanning op welke dagen je traint.</p>`}
        </div>
      </section>
      <section class="panel mod" data-mod="rec">
        ${modHead("Herstel")}
        <div class="mod-body">
          <p class="note">${low.length ? `Nog vermoeid: <b>${esc(low.join(", "))}</b>. ` : "Al je spieren zijn (bijna) hersteld. "}Klaar voor ${esc(s.days[idx].name)}: ${ready}%.</p>
          <div class="rec-chips">${RECOVERY_SHOWN.map(g => `<span class="rchip ${recClass(rec[g])}"><b>${rec[g]}%</b> ${esc(g)}</span>`).join("")}</div>
        </div>
      </section>
      ${goalsToday.length ? `<section class="panel mod" data-mod="doel">
        ${modHead(goalsTitle)}
        <div class="mod-body">${goalsToday.map(goalRow).join("")}</div>
      </section>` : ""}
    </div>
        <div class="entry-row"><button class="ghost wide sum-btn" type="button" id="toSummary">Samenvatting</button><button class="ghost wide tips-btn" type="button" id="toTips">Tips</button></div>`;

  setupModulesIn("todayMods", "todayOrder", "todayClosed");
  const td = $("todayDays"); if (td) td.querySelectorAll("[data-days]").forEach(b => b.onclick = () => { setDaysPerWeek(+b.dataset.days); toast(b.dataset.days === "1" ? "1 dag per week ingepland." : `${b.dataset.days} dagen per week ingepland.`); });
  wireTip();
  $("startBtn").onclick = () => { if (fx && fx.scheme.id !== view.scheme) view = { scheme: s.id, day: idx, home: homeFor(s) }; else view.day = idx; lsSet(LS_VIEW, view); showPage("train"); render(); scrollToExercise(); };
  $("toWeek").onclick = () => { showPage("plan"); openTrainMod("week"); };
  $("todayView").querySelectorAll(".wk-plan [data-date]").forEach(b => b.onclick = () => { showPage("plan"); selectDay(b.dataset.date, "wk"); openTrainMod("week"); });
  $("toSummary").onclick = openSummary;
  $("toTips").onclick = openTips;
}
// Scroll to the first exercise still to do (or the first one), just under the sticky header.
function scrollToExercise(){
  const ex = document.querySelector("#exercises .ex:not(.finished)") || document.querySelector("#exercises .ex");
  if (!ex){ window.scrollTo(0, 0); return; }
  requestAnimationFrame(() => {
    const top = document.querySelector(".top"), off = top ? top.getBoundingClientRect().height + 10 : 10;
    window.scrollTo({ top: Math.max(0, ex.getBoundingClientRect().top + window.scrollY - off), behavior: reduceMotion ? "auto" : "smooth" });
  });
}
function openTrainMod(id){
  const m = document.querySelector(`.mod[data-mod="${id}"]`); if (!m) return;
  if (m.classList.contains("closed")) m.querySelector(".mod-toggle").click();
  setTimeout(() => m.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" }), 30);
}

