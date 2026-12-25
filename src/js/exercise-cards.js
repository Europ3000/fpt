// ---------- The exercise cards of a training ----------
// Sets of the last finished session of this exercise (a workout you finished earlier today counts).
function prevSessionSets(k){
  const earlier = workSets(todayAll(k).filter(x => endedAt && x.t <= endedAt));
  if (earlier.length) return earlier;
  const d = Object.keys(log).filter(d => d < today() && log[d].ex[k] && workSets(log[d].ex[k].sets).length).sort().pop();
  return d ? workSets(log[d].ex[k].sets) : [];
}
const shortSet = (st, mode) => !st ? "—" : mode === "time" ? st.r + " s" : mode ? String(st.r || 0) : fmt(toU(st.w)) + (st.r ? " × " + st.r : "");
const cardFor = k => document.querySelector(`#exercises .ex[data-k="${k}"]`);
const isFinishedKey = k => { const c = cardFor(k); return !!c && c.classList.contains("finished"); };
function scrollToKey(k){
  watchKey = k; watchQueue();
  const c = cardFor(k); if (!c) return;
  if (focusOn && !editing){ focusTo(k); return; }
  setTimeout(() => c.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" }), 50);
}

// "Opties" next to the start button: the tools for this day.
function setDayMore(open){ $("dayMore").hidden = !open; $("moreBtn").setAttribute("aria-expanded", open); if (!open){ setDayExtras(false); setDayRest(false); } }
// "Extra bij je sets" in that menu: folded until you tap it.
function setDayExtras(open){ $("dayExtras").hidden = !open; $("extraToggle").setAttribute("aria-expanded", open); }
function setDayRest(open){ $("dayRest").hidden = !open; $("restToggle").setAttribute("aria-expanded", open); }
// What the empty fields of a set suggest, as shown: { sg, w: "62,5", r: "8" }. A program week can set the reps.
const itemReps = (item, i, pw) => pw && pw.reps && (!pw.mainOnly || i === 0) && !item[5] ? pw.reps : item[2];
function setHints(item, i, pw){
  const sg = suggest(keyOf(item[0]), item[1], itemReps(item, i, pw), item[5] || "", i === 0);
  return { sg, w: sg.w == null ? "" : fmt(toU(Math.round(sg.w * 100) / 100)), r: String(sg.r || "") };
}
let recsOpen = lsGet("ppl.recsOpen", false);   // records under each exercise: closed by default, remembers the last choice
// "Deze dag" in Opties: what every card shows besides the sets. All on until you switch one off (per device).
const cardShow = Object.assign({ sg: true, rec: true, rstep: true, step: true }, lsGet("ppl.cardShow", {}));
document.querySelectorAll("[data-show]").forEach(b => b.onclick = () => {
  cardShow[b.dataset.show] = !cardShow[b.dataset.show]; lsSet("ppl.cardShow", cardShow); renderExercises();
});
function renderExercises(){ keepScroll(renderExercisesNow); }
function renderExercisesNow(){
  const list = $("exercises"); list.innerHTML = "";
  const s = scheme(), items = dayItems(), pw = programWeek(s);
  renderExtras();
  $("editToggle").setAttribute("aria-pressed", editing);
  $("editToggle").textContent = editing ? "Klaar" : "Oefeningen aanpassen";
  $("addPanel").hidden = !editing;
  $("editFoot").hidden = !editing;
  if (editing){ renderAddNameList(); renderAddProg(); }
  $("finishBtn").hidden = editing || !items.length;
  $("focusToggle").hidden = editing || !items.length;
  $("shuffleBtn").hidden = editing || items.length < 2;
  $("restEachBtn").hidden = editing || !items.length;
  $("varyBtn").hidden = editing || !items.length || !!s.youth;
  $("varyBtn").setAttribute("aria-pressed", !!activeRotation(exercisesFor(s, view.day).map(goalAdjust)));
  $("varyAuto").hidden = $("varyNote").hidden = editing || !items.length || !!s.youth;
  $("varyAuto").setAttribute("aria-pressed", varyOn());
  $("routineLabel").hidden = $("varyBtn").hidden && $("varyAuto").hidden;
  renderRestPick();
  document.querySelectorAll("[data-show]").forEach(b => { b.hidden = editing || !items.length; b.setAttribute("aria-pressed", cardShow[b.dataset.show]); });
  $("stepLabel").textContent = isLb() ? "Knoppen voor lb (±5)" : "Knoppen voor kg (±2,5)";
  $("moreBtn").hidden = editing || ["shuffleBtn", "restEachBtn", "varyBtn"].every(id => $(id).hidden) && !items.length;
  if ($("moreBtn").hidden) setDayMore(false);
  $("schemeDelete").hidden = !(editing && isCustom(s));
  $("schemeDelete2").hidden = !(isCustom(s) && !editing);
  if (deleteArmed !== s.id) delBtns().forEach(b => b.textContent = "Dit eigen schema verwijderen");
  renderDeload();
  let doneCount = 0, skipCount = 0;
  if (!items.length){
    list.innerHTML = editing ? `<li class="empty-day">Nog geen oefeningen op deze dag. Kies hierboven een oefening uit de bibliotheek.</li>`
      : `<li class="empty-day"><p>Nog geen oefeningen op deze dag.</p><button type="button" class="save empty-add" id="emptyAdd">+ Oefening toevoegen</button></li>`;
    if ($("emptyAdd")) $("emptyAdd").onclick = openAddForm;
  }
  items.forEach((item, i) => {
    if (item[5] === "cardio" && cardioType(item[0])){
      const c = cardioCard(item, i, items);
      if (c.done) doneCount++; else if (c.skipped) skipCount++;
      list.appendChild(c.li); return;
    }
    const [name, sets, , rest, type] = item, mode = item[5] || "", ss = !!item[6] && i < items.length - 1, orig = item[7] || "", vary = item[8] || "";
    const reps = itemReps(item, i, pw);
    const ssUp = i > 0 && !!items[i - 1][6];                 // second half of a superset
    const k = keyOf(name), r = records[k];
    const unit = mode === "time" ? "sec" : "reps";           // mode: "" = weight + reps, "bw" = reps only, "time" = seconds
    const bw = mode ? repStats(k) : null;
    const todaySets = sessionSets(k), prev = prevSessionSets(k);
    const li = document.createElement("li");
    const planned = plannedOf(sets);
    const mainN = workSets(todaySets).length;
    const lastSet = todaySets[todaySets.length - 1];
    const pending = !mode && extraOn("drop") && dropNext.has(k) && !!lastSet;
    const done = !pending && (mainN >= planned || (todaySets.length > 0 && isMarked("done", k))), skipped = !done && isSkipped(k);
    const plain = !["yoga", "kine", "mobility"].includes(type) && !["yoga", "kine", "mind"].includes(mode);
    if (done) doneCount++; else if (skipped) skipCount++;
    const finished = done || skipped, collapsed = !editing && finished && !expanded.has(k);
    li.className = "ex" + (done ? " done" : "") + (skipped ? " skipped" : "") + (finished ? " finished" : "") + (collapsed ? " collapsed" : "")
      + (ss ? " ss-first" : "") + (ssUp ? " ss-second" : "");
    li.dataset.k = k;
    // Inputs stay empty; the gray placeholder is the suggestion and is used when you save without typing.
    const hints = setHints(item, i, pw), sg = hints.sg;
    let wHint = hints.w, rHint = hints.r;
    if (pending){                                             // a dropset: about a quarter lighter
      const st = isLb() ? 5 : 2.5;
      wHint = fmt(Math.round(toU(lastSet.w) * 0.75 / st) * st); rHint = String(lastSet.r || rHint);
    }
    const badge = done ? `<span class="badge ok">✓ ${mainN}/${planned}</span>`
      : skipped ? `<span class="badge skip">Overgeslagen</span>`
      : `<span class="badge">${mainN}/${planned}</span>`;
    const ssTag = ss ? `<span class="ss-tag">Superset ↓</span>` : ssUp ? `<span class="ss-tag">Superset ↑</span>` : "";
    const chip = restEach && !finished ? `<button type="button" class="rest-chip" data-rest data-name="${esc(name)}" data-sec="${restSeconds(rest)}" aria-label="Rusttimer starten of stoppen"></button>` : "";
    const head = `<span class="ex-title"><span class="ex-name"></span><span class="ex-nl"></span>${ssTag}</span>${chip}${badge}`;

    // One row per set: number, what you did last time, weight, reps, check. Warm-up sets (~) and dropsets (↓) have no number.
    const cls = mode ? " nw" : "";
    const rstep = d => `<button class="pill rp" type="button" data-rstep="${d * (mode === "time" ? 5 : 1)}" aria-label="${mode === "time" ? "5 seconden" : "1 rep"} ${d < 0 ? "minder" : "meer"}">${d < 0 ? "−" : "+"}${mode === "time" ? 5 : 1}</button>`;
    const around = mode && cardShow.rstep;
    let rows = `<div class="sr head${cls}"><span>Set</span><span>Vorige</span>${mode ? "" : `<span class="kg">${U()}</span>`}<span>${unit}</span><span></span></div>`;
    let nr = 0;
    todaySets.forEach(st => {
      const side = st.warm || st.drop, j = side ? -1 : nr++;
      const tags = [st.warm ? "Opwarmset" : "", st.drop ? "Dropset" : "", st.rpe != null ? "RPE " + st.rpe : "", st.rir != null ? "RIR " + st.rir : ""].filter(Boolean);
      rows += `<div class="sr did${cls}${side ? " side" : ""}"><span class="sr-n">${st.warm ? "~" : st.drop ? "↓" : j < planned ? j + 1 : "+"}</span><span class="sr-prev">${side ? "—" : esc(shortSet(prev[j], mode))}</span>${mode ? "" : `<span class="sr-v kg">${fmt(toU(st.w))}</span>`}<span class="sr-v">${st.r || "—"}</span><span class="sr-ck on" aria-label="Gedaan">✓</span>${tags.length ? `<span class="sr-tags">${tags.map(t => `<span>${t}</span>`).join("")}</span>` : ""}</div>`;
    });
    if (!skipped){
      const opt = (from, to) => `<option value="">—</option>` + Array.from({ length: Math.abs(to - from) + 1 }, (_, n) => `<option>${from > to ? from - n : from + n}</option>`).join("");
      const xtra = [
        extraOn("warm") && !pending && plain ? `<label class="x-check"><input type="checkbox" data-x="warm"> <span>Opwarmset</span></label>` : "",
        extraOn("drop") && !mode && plain ? `<label class="x-check"><input type="checkbox" data-x="dropnext"> <span>Hierna een dropset</span></label>` : "",
        extraOn("rpe") && plain ? `<label class="x-pick"><span>RPE</span><select data-x="rpe">${opt(10, 5)}</select></label>` : "",
        extraOn("rir") && plain ? `<label class="x-pick"><span>RIR</span><select data-x="rir">${opt(0, 5)}</select></label>` : ""].join("");
      rows += `<form class="sr act${cls}" id="f-${k}"><span class="sr-n">${pending ? "↓" : mainN < planned ? mainN + 1 : "+"}</span><span class="sr-prev">${pending ? "—" : esc(shortSet(prev[mainN], mode))}</span>${mode ? "" : `
          <label class="field weight"><input id="w-${k}" type="text" inputmode="decimal" autocomplete="off" value="" placeholder="${esc(wHint)}" aria-label="Gewicht set ${mainN + 1} voor ${esc(name)} in ${U()}"></label>`}
          ${around ? `<span class="rstep">${rstep(-1)}` : ""}<label class="field reps"><input id="r-${k}" type="text" inputmode="numeric" autocomplete="off" value="" placeholder="${esc(rHint)}" aria-label="${mode === "time" ? "Seconden" : "Reps"} set ${mainN + 1} voor ${esc(name)}"></label>${around ? `${rstep(1)}</span>` : ""}<button type="submit" class="sr-ck go" aria-label="${done ? "Extra set opslaan" : pending ? "Dropset opslaan" : "Set " + (mainN + 1) + " opslaan"}">✓</button>${xtra ? `<div class="sr-x">${xtra}</div>` : ""}</form>`;
      if (pending) rows += `<button type="button" class="link x-cancel" data-nodrop>Toch geen dropset</button>`;
    }
    for (let j = pending ? mainN : mainN + 1; !done && j < planned; j++)
      rows += `<div class="sr todo${cls}"><span class="sr-n">${j + 1}</span><span class="sr-prev">${esc(shortSet(prev[j], mode))}</span>${mode ? "" : `<span class="sr-v kg">${esc(hints.w)}</span>`}<span class="sr-v">${esc(hints.r)}</span><span class="sr-ck"></span></div>`;

    const recHtml = !cardShow.rec ? "" : `
        <button type="button" class="sub-toggle rec-toggle" data-recs aria-expanded="${recsOpen}"><span aria-hidden="true">${recsOpen ? "▾" : "▸"}</span> Records</button>
        <div class="records"${recsOpen ? "" : " hidden"}>${mode ? `
          <div class="rec best"><small>Beste</small><strong>${bw ? bw.best + " " + unit : "—"}</strong></div>
          <div class="rec"><small>Vorige</small><strong>${bw ? bw.last + " " + unit : "—"}</strong>${bw ? `<em>${esc(shortDate(bw.date))}</em>` : ""}</div>` : `
          <div class="rec best"><small>Beste</small><strong>${r ? fw(r.best) : "—"}</strong></div>
          <div class="rec"><small>Vorige</small><strong>${r ? fw(r.last) : "—"}</strong>${r && r.date ? `<em>${fmtDate(r.date)}</em>` : ""}</div>`}
        </div>`;

    li.innerHTML = (editing ? `
      <div class="edit-fields">
        <label>Sets<input id="es-${k}" data-f="1" inputmode="numeric" value="${esc(sets)}"></label>
        <label>Reps<input id="er-${k}" data-f="2" value="${esc(reps)}"></label>
        <label>Rust<input id="et-${k}" data-f="3" value="${esc(rest)}"></label>
      </div>
      <div class="edit-bar">
        <button type="button" data-act="top" ${i === 0 ? "disabled" : ""} aria-label="Naar boven">⤒ Eerst</button>
        <button type="button" data-act="up" ${i === 0 ? "disabled" : ""} aria-label="Eén plaats omhoog">↑</button>
        <button type="button" data-act="down" ${i === items.length - 1 ? "disabled" : ""} aria-label="Eén plaats omlaag">↓</button>
        <button type="button" data-act="ss" ${i === items.length - 1 ? "disabled" : ""} aria-pressed="${ss}">${ss ? "Superset ✓" : "Superset met ↓"}</button>
        <button type="button" data-act="remove" class="remove">Verwijder</button>
      </div>` : "") + `
      ${finished && !editing ? `<button class="ex-head" type="button" aria-expanded="${!collapsed}">${head}</button>` : `<div class="ex-head">${head}</div>`}
      <div class="ex-body">
        ${deloadActive() || (pw && pw.light) ? `<div class="prescription">${deloadActive() ? "Deload" : "Lichte week"}</div>` : ""}
        ${vary === "rot" ? `<p class="ex-swapped">Ter afwisseling in plaats van <b>${esc(orig)}</b>, tot ${esc(shortDate(item[9]))} · <button type="button" class="link" data-endrot>Niet afwisselen</button></p>`
          : vary === "back" ? `<p class="ex-swapped">Vandaag de vorige oefening, in plaats van <b>${esc(item[9])}</b> · <button type="button" class="link" data-unswap>Terugzetten</button></p>`
          : orig ? `<p class="ex-swapped">Vervangt vandaag <b>${esc(orig)}</b> · <button type="button" class="link" data-unswap>Terugzetten</button></p>` : ""}
        ${skipped || done || !cardShow.sg ? "" : `<div class="suggest${sg.up ? " up" : ""}">
          <details class="sg-why" data-sg="${esc(name)}"${sgOpen.has(name) ? " open" : ""}><summary><b>${sg.up ? "▲ " : ""}Voorstel: ${wHint && !mode ? wHint + " " + U() + " × " : ""}${esc(rHint)} ${unit}</b></summary>
          <span>${esc(sg.why)}</span>${sg.note ? `<span class="trend-note">${esc(sg.note)}</span>` : ""}</details>${goalCoachHtml(name)}
        </div>`}
        ${skipped ? `${recHtml}<div class="entry-row"><button class="ghost wide" type="button" data-unskip>Toch doen</button></div>` : `
        ${extraOn("ss") && !editing && !finished && plain && i < items.length - 1 && items[i + 1][5] !== "cardio" ? `<button type="button" class="chip ss-btn" data-act="ss" aria-pressed="${ss}">${ss ? "Superset ✓" : "Superset met ↓"}</button>` : ""}
        <div class="sets">${rows}</div>
        ${mode ? "" : `<div class="tools">${!cardShow.step ? "" : `
          <span class="tool-group"><small class="kg">${U()}</small>
          <button class="pill" type="button" data-step="${isLb() ? -5 : -2.5}" aria-label="${isLb() ? "5 lb" : "2,5 kg"} minder">${isLb() ? "−5" : "−2,5"}</button>
          <button class="pill" type="button" data-step="${isLb() ? 5 : 2.5}" aria-label="${isLb() ? "5 lb" : "2,5 kg"} meer">${isLb() ? "+5" : "+2,5"}</button></span>`}
          ${!cardShow.rstep ? "" : `<span class="tool-group"><small>${unit}</small>${rstep(-1)}${rstep(1)}</span>`}
          <span class="plates" aria-live="polite"></span>
        </div>`}
        ${recHtml}
        ${todaySets.length ? `<button class="undo" type="button" data-undo>↶ Laatste set wissen</button>` : ""}
        <div class="entry-row acts">
          ${editing || done ? "" : todaySets.length ? `<button class="ghost done-btn" type="button" data-done>✓ Klaar</button>` : `<button class="ghost" type="button" data-skip>Overslaan</button>`}
          ${editing || done || todaySets.length ? "" : `<button class="ghost" type="button" data-swap aria-label="Oefening vervangen">⇄ <span>Vervangen</span></button>`}
          <button class="save" type="submit" form="f-${k}">${done ? "Extra set opslaan" : pending ? "Dropset opslaan" : "Set " + (mainN + 1) + " opslaan"}</button>
        </div>`}
        <div class="hows"><details class="how demo-how"><summary>Voorbeeld en uitleg</summary>
          <div class="demo-stage"></div>
          <p class="ex-desc"></p><ul class="tips"></ul>
          <div class="demo"><a class="demo-link" target="_blank" rel="noopener">▶ Video op YouTube</a></div>
        </details>
        ${MUSCLES[name] ? `<details class="how muscles"><summary>Spiergroepen</summary>
          <div class="mus"><small>${isStretch(name) ? "Rekt vooral" : "Sterk aangesproken"}</small><div class="mus-list">${MUSCLES[name][0].map(m => `<span class="mus-chip strong">${esc(m)}</span>`).join("")}</div></div>
          ${MUSCLES[name][1].length ? `<div class="mus"><small>${isStretch(name) ? "Ook" : "Minder sterk aangesproken"}</small><div class="mus-list">${MUSCLES[name][1].map(m => `<span class="mus-chip">${esc(m)}</span>`).join("")}</div></div>` : ""}
        </details>` : ""}</div>
      </div>`;
    li.querySelector(".ex-name").textContent = name;
    const [nl, desc] = NL[name] || ["", ""];
    li.querySelector(".ex-nl").textContent = nl;
    li.querySelector(".ex-desc").textContent = desc || "Nog geen uitleg voor deze oefening. Bekijk de video hieronder.";
    const q = encodeURIComponent(name.replace(/\s*\(.*\)/, "") + " exercise proper form");
    const video = li.querySelector(".demo-link");
    video.href = "https://www.youtube.com/results?search_query=" + q;
    video.setAttribute("aria-label", "Bekijk een voorbeeldvideo van " + name + " op YouTube");

    const headBtn = li.querySelector("button.ex-head");
    if (headBtn) headBtn.onclick = () => { expanded.has(k) ? expanded.delete(k) : expanded.add(k); renderExercises(); };
    const recBtn = li.querySelector("[data-recs]");
    if (recBtn) recBtn.onclick = () => { recsOpen = !recsOpen; lsSet("ppl.recsOpen", recsOpen); renderExercises(); };
    const rc = li.querySelector("[data-rest]");
    if (rc) rc.onclick = () => { if (restName === name && !$("restBar").hidden) stopRest(); else { warmUpSound(); startRest(+rc.dataset.sec, name); } };
    const undo = li.querySelector("[data-undo]");
    if (undo) undo.onclick = () => {
      const gone = todaySets[todaySets.length - 1];
      dropNext.delete(k);
      setMark("done", k, false);
      removeSet(today(), k, gone.t);
      // Put Best / Last back to what they were before this set.
      if (!mode && records[k] && gone.w > 0 && !gone.warm && !gone.drop){
        const left = Object.keys(log).sort().flatMap(d => (log[d].ex[k] || { sets: [] }).sets);
        left.splice(0, left.length, ...workSets(left));
        const logBest = left.length ? Math.max(...left.map(s => s.w)) : 0;
        const prevRec = records[k], keepBest = prevRec.best !== gone.w ? prevRec.best : 0;
        const lastSet = left[left.length - 1];
        records = Object.assign({}, records);
        if (!left.length && !keepBest) delete records[k];
        else records[k] = Object.assign({}, prevRec, { best: Math.max(logBest, keepBest), last: lastSet ? lastSet.w : prevRec.last, date: lastSet ? lastSet.t : prevRec.date });
        saveRecords();
        renderExercises();
      }
    };
    const unskip = li.querySelector("[data-unskip]");
    if (unskip) unskip.onclick = () => { expanded.add(k); setSkip(k, false); };

    const form = li.querySelector("form.sr");
    if (form){
      const input = form.querySelector(".field.weight input"), repsInput = form.querySelector(".field.reps input");
      const plates = li.querySelector(".plates");
      const showPlates = () => { if (plates) plates.textContent = platesText(name, fromU(parseFloat(String((input && input.value.trim()) || wHint).replace(",", ".")))); };
      showPlates();
      if (input) input.addEventListener("input", showPlates);
      const partnerDown = ss ? items[i + 1] : null, partnerUp = ssUp ? items[i - 1] : null;
      form.addEventListener("submit", e => {
        e.preventDefault();
        warmUpSound(); keepAwake();
        const x = n => form.querySelector(`[data-x="${n}"]`), extra = {};
        const warm = !!(x("warm") && x("warm").checked), follow = !warm && !!(x("dropnext") && x("dropnext").checked);
        if (warm) extra.warm = 1; else if (pending) extra.drop = 1;
        ["rpe", "rir"].forEach(n => { if (x(n) && x(n).value !== "") extra[n] = +x(n).value; });
        const had = dropNext.has(k);
        follow ? dropNext.add(k) : dropNext.delete(k);        // before saving: saving draws the card again
        if (!saveWeight(name, input ? input.value.trim() || input.placeholder : "0", repsInput.value.trim() || repsInput.placeholder, mode, undefined, extra)){
          had ? dropNext.add(k) : dropNext.delete(k); return;
        }
        if (follow){ stopRest(); return; }                    // straight on, without rest
        if (warm){ startRest(restSeconds(rest), name); return; }
        const setNo = workSets(sessionSets(k)).length, nowDone = setNo >= planned;
        // Superset: go straight to the partner, rest only after the second exercise.
        if (partnerDown && !isFinishedKey(keyOf(partnerDown[0]))){
          stopRest();
          if (nowDone){ expanded.delete(k); renderExercises(); }
          toast("Superset: nu " + partnerDown[0]);
          scrollToKey(keyOf(partnerDown[0]));
          return;
        }
        if (!nowDone){
          startRest(restSeconds(rest), name);
          if (partnerUp && !isFinishedKey(keyOf(partnerUp[0]))) scrollToKey(keyOf(partnerUp[0]));
          return;
        }
        if (setNo === planned){
          expanded.delete(k); renderExercises(); toast("✓ " + name + " klaar");
          if (partnerUp && !isFinishedKey(keyOf(partnerUp[0]))){ startRest(restSeconds(rest), name); scrollToKey(keyOf(partnerUp[0])); }
          else { stopRest(); goToNext(k); }
        }
      });
      // RPE and RIR say the same thing the other way round: picking one fills in the other.
      const rpe = form.querySelector('[data-x="rpe"]'), rir = form.querySelector('[data-x="rir"]');
      if (rpe && rir){
        rpe.onchange = () => rir.value = rpe.value === "" ? "" : String(10 - rpe.value);
        rir.onchange = () => rpe.value = rir.value === "" ? "" : String(10 - rir.value);
      }
      // A warm-up set: suggest about half the weight.
      const warmBox = form.querySelector('[data-x="warm"]');
      if (warmBox && input) warmBox.onchange = () => {
        const st = isLb() ? 5 : 2.5, full = parseFloat(String(wHint).replace(",", ".")) || 0;
        input.placeholder = warmBox.checked && full ? fmt(Math.round(full * 0.5 / st) * st) : wHint;
        if (plates) plates.textContent = platesText(name, fromU(parseFloat(String(input.value.trim() || input.placeholder).replace(",", "."))));
      };
      const noDrop = li.querySelector("[data-nodrop]");
      if (noDrop) noDrop.onclick = () => { dropNext.delete(k); renderExercises(); };
      li.querySelectorAll("[data-step]").forEach(b => b.onclick = () => {
        const cur = parseFloat(String(input.value.trim() || input.placeholder).replace(",", ".")) || 0;
        input.value = fmt(Math.max(0, cur + parseFloat(b.dataset.step)));
        showPlates();
      });
      li.querySelectorAll("[data-rstep]").forEach(b => b.onclick = () => {
        const cur = parseInt(repsInput.value.trim() || repsInput.placeholder, 10) || 0;
        repsInput.value = String(Math.max(1, cur + parseInt(b.dataset.rstep, 10)));
      });
    }
    const swapBtn = li.querySelector("[data-swap]");
    if (swapBtn) swapBtn.onclick = () => {
      let box = li.querySelector(".swap-box");
      if (box){ box.remove(); return; }
      const base = orig || name, prevEx = vary === "rot" ? orig : "";
      // A rotated exercise: the previous one comes first.
      const alts = (prevEx ? [{ n: prevEx, s2: (MUSCLES[prevEx] || [[]])[0].map(muscleGroup), prev: true }] : [])
        .concat(alternativesFor(base).filter(a => a.n !== name));
      box = document.createElement("div"); box.className = "swap-box";
      box.innerHTML = `<p class="note">Toestel bezet? Kies een oefening voor dezelfde spieren. Alleen voor vandaag.</p>` +
        (alts.length ? alts.map(a => a.prev ? `<button type="button" class="lib-hit" data-alt="${esc(a.n)}"><b>${esc(a.n)}</b><span><em>Vorige oefening</em> · ${esc(a.s2.slice(0, 3).join(", "))}</span></button>` : `<button type="button" class="lib-hit" data-alt="${esc(a.n)}"><b>${esc(a.n)}</b><span>${esc((NL[a.n] || [""])[0])} · ${esc(a.s2.slice(0, 3).join(", "))}</span></button>`).join("") : `<p class="note">Geen alternatief gevonden.</p>`);
      swapBtn.closest(".entry-row").after(box);
      box.querySelectorAll("[data-alt]").forEach(b => b.onclick = () => setSwap(base, b.dataset.alt));
    };
    const unswap = li.querySelector("[data-unswap]");
    if (unswap) unswap.onclick = () => setSwap(orig || name, "");
    const endRot = li.querySelector("[data-endrot]");
    if (endRot) endRot.onclick = endRotation;
    const skipBtn = li.querySelector("[data-skip]");
    if (skipBtn) skipBtn.onclick = () => setSkip(k, true);
    const doneBtn = li.querySelector("[data-done]");
    if (doneBtn) doneBtn.onclick = () => { dropNext.delete(k); markDone(k, name); };
    // Editing sets / reps / rest: save on change and update the line in place (no re-render, so focus stays put).
    li.querySelectorAll("[data-f]").forEach(f => f.addEventListener("change", () => {
      const sc = scheme(), idx = +f.dataset.f, v = f.value.trim();
      if (!v) { f.value = exercisesFor(sc, view.day)[i][idx]; return; }
      changeDay(sc, view.day, list => { list[i][idx] = v; return list; });
      const [, ns, nr] = exercisesFor(sc, view.day)[i];
      toast("Aangepast: " + ns + " × " + nr);
    }));
    li.querySelectorAll("[data-act]").forEach(b => b.onclick = () => moveExercise(i, b.dataset.act));
    list.appendChild(li);
  });

  // Workout progress for today
  const n = items.length, finishedN = doneCount + skipCount;
  $("progressFill").style.width = (n ? finishedN / n * 100 : 0) + "%";
  $("progressText").textContent = !n ? "" : finishedN === n
    ? `Training klaar: ${doneCount} gedaan${skipCount ? ", " + skipCount + " overgeslagen" : ""}. Tik op Einde training.`
    : `${doneCount} van ${n} oefeningen klaar` + (skipCount ? ` · ${skipCount} overgeslagen` : "");
  applyFocus();
  fillTips();
  updateRestChips();
  watchQueue();
}

