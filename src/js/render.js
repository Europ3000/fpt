// ---------- Redraw everything, toast, mini chart, auto-close ----------
// Redrawing empties and refills the lists, which could drop the page to the top: stay where you were.
function keepScroll(fn){ const y = window.scrollY; fn(); if (Math.abs(window.scrollY - y) > 1) window.scrollTo({ top: y, behavior: "instant" }); }
function render(){ keepScroll(() => { renderProgram(); renderSchemes(); renderDays(); renderAddScope(); renderDayTools(); renderExercises(); renderRecovery(); renderWeek(); if (page === "today") renderToday(); }); }

let toastTimer;
function toast(msg, undoFn, undoLabel = "Ongedaan maken"){
  const t = $("toast"); t.innerHTML = "";
  const sp = document.createElement("span"); sp.textContent = msg; t.appendChild(sp);
  if (undoFn){
    const b = document.createElement("button"); b.type = "button"; b.className = "toast-undo"; b.textContent = undoLabel;
    b.onclick = () => { t.classList.remove("show"); undoFn(); };
    t.appendChild(b);
  }
  t.classList.toggle("has-undo", !!undoFn); t.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), undoFn ? 6000 : 2400);
}

// ---------- Mini chart in each exercise card: the last 8 trainings ----------
let progCache = {};
function miniTrend(p){
  if (!p || p.pts.length < 2) return "";
  const pts = p.pts.slice(-8), a = pts[0].w, b = pts[pts.length - 1].w;
  const show = v => p.unit === "kg" ? fw(v) : fmt(v) + " " + p.unit, d = b - a;
  return `<div class="mini-trend">${sparkline(pts)}<span>${pts.length} trainingen: <b>${esc(show(a))} → ${esc(show(b))}</b>${d ? ` <small class="${d > 0 ? "up" : "down"}">${d > 0 ? "▲" : "▼"}</small>` : ""}</span></div>`;
}

// ---------- Auto-close a workout you forgot to finish (3 hours after its last set) ----------
function autoCloseWorkout(){
  const t = log[today()]; if (!t) return false;
  const times = Object.values(t.ex).flatMap(e => e.sets.map(x => x.t)).concat((t.cardio || []).map(c => c.t)).filter(x => !endedAt || x > endedAt).sort();
  if (!times.length || Date.now() - new Date(times[times.length - 1]).getTime() < 3 * 36e5) return false;
  endedAt = new Date(new Date(times[times.length - 1]).getTime() + 1000).toISOString(); lsSet(LS_ENDED, endedAt);
  skips = Object.fromEntries(Object.entries(skips).filter(([sk]) => !sk.startsWith(today() + "|"))); lsSet(LS_SKIPS, skips);
  return true;
}

