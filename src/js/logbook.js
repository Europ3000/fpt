// ---------- Logboek: change or delete what you logged ----------
let editDate = null;
function logEditor(date){
  const s0 = log[date], exs = Object.entries(s0.ex || {}).sort((a, b) => a[1].order - b[1].order);
  const setRow = (k, st, i) => {
    const time = st.u === "s", bw = !time && !st.w;
    return `<div class="le-set" data-k="${esc(k)}" data-t="${esc(st.t)}"><span class="le-n">${i + 1}</span>
      ${time || bw ? "" : `<label class="le-f"><input inputmode="decimal" data-f="w" value="${fmt(toU(st.w))}" aria-label="Gewicht"><b>${U()}</b></label>`}
      <label class="le-f"><input inputmode="numeric" data-f="r" value="${st.r || ""}" aria-label="${time ? "Seconden" : "Herhalingen"}"><b>${time ? "sec" : "reps"}</b></label>
      <button type="button" class="le-x" data-del aria-label="Set verwijderen">×</button></div>`;
  };
  const cardioRow = (c, ci) => {
    const t = cardioType(c.type), keys = (t ? t[3] : ["min", "km", "kcal"]).filter(k => k !== "split");
    return `<div class="le-cardio" data-ci="${ci}"><div class="le-ch"><b>${esc(c.type)}</b><button type="button" class="le-x" data-cdel aria-label="Cardio verwijderen">×</button></div>
      <div class="le-cf">${keys.map(k => `<label class="le-f"><input inputmode="decimal" data-c="${k}" value="${c[k] != null && c[k] !== "" ? fmt(unitShown(k, c[k])) : ""}" aria-label="${esc(tr(CARDIO_METRICS[k][0]))}"><b>${esc(unitName(CARDIO_METRICS[k][1]) || tr(CARDIO_METRICS[k][0]))}</b></label>`).join("")}</div></div>`;
  };
  return `<div class="log-edit">
    ${exs.map(([k, e]) => `<div class="le-ex"><b class="le-name">${esc(e.name)}</b>${e.sets.map((st, i) => setRow(k, st, i)).join("")}</div>`).join("")}
    ${(s0.cardio || []).map(cardioRow).join("")}
    <div class="le-btns"><button class="ghost" type="button" data-le="cancel">Annuleren</button><button class="save" type="button" data-le="save">Opslaan</button></div>
    <button class="le-delday" type="button" data-le="delete">Hele training verwijderen</button>
  </div>`;
}
function wireLogEditor(root, date){
  const box = root.querySelector(".log-edit"), num = el => { const v = parseFloat(String(el.value).trim().replace(",", ".")); return isFinite(v) && v >= 0 ? v : null; };
  box.querySelectorAll("[data-del]").forEach(b => b.onclick = () => { const r = b.closest(".le-set"); r.dataset.removed = "1"; r.hidden = true; });
  box.querySelectorAll("[data-cdel]").forEach(b => b.onclick = () => { const r = b.closest(".le-cardio"); r.dataset.removed = "1"; r.hidden = true; });
  box.querySelector('[data-le="cancel"]').onclick = () => { editDate = null; renderStats(); };
  box.querySelector('[data-le="delete"]').onclick = () => {
    const sn = takeSnapshot(), copy = Object.assign({}, log); delete copy[date];
    log = copy; saveSession(date); editDate = null; renderStats(); renderExercises(); if (page === "today") renderToday();
    undoToast("Training verwijderd", sn);
  };
  box.querySelector('[data-le="save"]').onclick = () => {
    const s0 = log[date], sn = takeSnapshot(), ex = {};
    Object.entries(s0.ex || {}).forEach(([k, e]) => {
      const sets = e.sets.map(st => {
        const row = [...box.querySelectorAll(".le-set")].find(r => r.dataset.k === k && r.dataset.t === String(st.t));
        if (!row || row.dataset.removed) return null;
        const out = Object.assign({}, st), w = row.querySelector('[data-f="w"]'), r = row.querySelector('[data-f="r"]');
        if (w && num(w) != null) out.w = Math.round(fromU(num(w)) * 100) / 100;
        if (r && num(r) != null) out.r = Math.round(num(r));
        return out;
      }).filter(Boolean);
      if (sets.length) ex[k] = Object.assign({}, e, { sets });
    });
    const cardio = (s0.cardio || []).map((c, ci) => {
      const row = box.querySelector(`.le-cardio[data-ci="${ci}"]`);
      if (!row || row.dataset.removed) return null;
      const out = Object.assign({}, c);
      row.querySelectorAll("[data-c]").forEach(inp => { const v = num(inp), k = inp.dataset.c; if (v == null) delete out[k]; else if (inp.value !== inp.defaultValue) out[k] = unitStored(k, v); });   // untouched stays exact
      return out;
    }).filter(Boolean);
    const copy = Object.assign({}, log);
    if (Object.keys(ex).length || cardio.length) copy[date] = Object.assign({}, s0, { ex, cardio }); else delete copy[date];
    log = copy; saveSession(date); editDate = null; renderStats(); renderExercises(); if (page === "today") renderToday();
    undoToast("Training aangepast", sn);
  };
}

function removeSet(date, k, t){
  const s = log[date]; if (!s || !s.ex[k]) return;
  const sn = takeSnapshot();
  const ex = Object.assign({}, s.ex);
  const sets = ex[k].sets.filter(x => x.t !== t);
  if (sets.length) ex[k] = Object.assign({}, ex[k], { sets }); else delete ex[k];
  const copy = Object.assign({}, log);
  if (Object.keys(ex).length || (s.cardio || []).length) copy[date] = Object.assign({}, s, { ex }); else delete copy[date];
  log = copy; saveSession(date);
  renderStats(); renderExercises();
  undoToast("Set verwijderd", sn);
}

// Union two logs: same date → all sets from both (matched by time), all day labels.
function mergeLog(a, b){
  const out = Object.assign({}, a);
  for (const [date, s] of Object.entries(b || {})){
    const o = out[date];
    if (!o){ out[date] = s; continue; }
    const ex = Object.assign({}, o.ex);
    for (const [k, e] of Object.entries(s.ex || {})){
      const base = ex[k];
      if (!base){ ex[k] = Object.assign({}, e, { order: Object.keys(ex).length }); continue; }
      const seen = new Set(base.sets.map(x => x.t));
      ex[k] = Object.assign({}, base, { sets: base.sets.concat(e.sets.filter(x => !seen.has(x.t))).sort((x, y) => x.t < y.t ? -1 : 1) });
    }
    const seenC = new Set((o.cardio || []).map(c => c.t));
    const cardio = (o.cardio || []).concat((s.cardio || []).filter(c => !seenC.has(c.t)));
    out[date] = Object.assign({ date, days: [...new Set(o.days.concat(s.days || []))], ex }, cardio.length ? { cardio } : {});
  }
  return out;
}

