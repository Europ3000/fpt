// ---------- Strength levels for the other exercises ----------
// The five main lifts are in STANDARDS (profile.js); those alone also feed DOTS and the average level in Balans.
// Here: estimated 1RM ÷ bodyweight for beginner … elite, [kind, men, women], in proportion to the main lifts and rounded:
// rough guides, not competition standards. The weight is what the app asks you to log (see START_KG).
// Kind: "f" barbell or plates, "d" one dumbbell, "m" machine or cable, "b" bodyweight plus added weight, "a" bodyweight minus help.
const MORE_STANDARDS = {
  // Push
  "Close-Grip Bench Press":["f",[.45,.7,.95,1.35,1.8],[.25,.45,.65,.9,1.3]],
  "Incline Barbell Bench Press":["f",[.4,.6,.85,1.25,1.65],[.2,.4,.6,.8,1.2]],
  "Decline Bench Press":["f",[.5,.8,1.05,1.55,2.05],[.25,.5,.75,1,1.5]],
  "Dumbbell Bench Press":["d",[.2,.3,.45,.65,.85],[.1,.2,.3,.4,.55]],
  "Dumbbell Floor Press":["d",[.15,.3,.4,.6,.8],[.1,.15,.25,.35,.5]],
  "Incline Dumbbell Press":["d",[.15,.3,.4,.6,.75],[.1,.15,.25,.35,.5]],
  "Machine Chest Press":["m",[.45,.75,1.1,1.55,2.1],[.2,.4,.65,.95,1.35]],
  "Smith Machine Incline Press":["m",[.3,.5,.75,1.1,1.5],[.1,.25,.45,.65,1]],
  "Pec Deck Fly":["m",[.35,.6,.9,1.3,1.75],[.15,.3,.5,.8,1.15]],
  "Dumbbell Fly":["d",[.1,.15,.25,.4,.55],[.05,.1,.15,.25,.35]],
  "Low-to-High Cable Fly":["m",[.1,.2,.3,.45,.65],[.05,.1,.2,.3,.4]],
  "High-to-Low Cable Fly":["m",[.1,.2,.35,.55,.75],[.05,.1,.2,.3,.45]],
  "Dips":["b",[1,1.25,1.55,1.9,2.3],[.75,.95,1.2,1.5,1.8]],
  "Chest Dip":["b",[1,1.25,1.55,1.9,2.3],[.75,.95,1.2,1.5,1.8]],
  "Seated Dumbbell Shoulder Press":["d",[.15,.25,.35,.5,.65],[.08,.13,.2,.3,.4]],
  "Arnold Press":["d",[.1,.2,.3,.45,.6],[.06,.1,.18,.26,.36]],
  "Machine Shoulder Press":["m",[.3,.5,.8,1.15,1.55],[.12,.25,.45,.7,1]],
  "Landmine Press":["f",[.2,.35,.55,.8,1.1],[.1,.2,.3,.45,.65]],
  "Lateral Raise":["d",[.05,.1,.15,.25,.35],[.03,.06,.1,.16,.23]],
  "Dumbbell Lateral Raise":["d",[.05,.1,.15,.25,.35],[.03,.06,.1,.16,.23]],
  "Cable Lateral Raise":["m",[.04,.09,.15,.24,.34],[.03,.05,.09,.15,.22]],
  "Front Raise":["d",[.06,.11,.18,.27,.37],[.03,.07,.11,.17,.24]],
  "Triceps Pushdown":["m",[.25,.4,.6,.85,1.15],[.12,.22,.37,.55,.77]],
  "Rope Triceps Pushdown":["m",[.2,.35,.5,.75,1],[.1,.2,.3,.47,.67]],
  "Overhead Triceps Extension":["m",[.15,.3,.45,.65,.9],[.1,.17,.27,.4,.57]],
  "Cable Overhead Triceps Extension":["m",[.15,.3,.45,.65,.9],[.1,.17,.27,.4,.57]],
  "One-Arm Dumbbell Overhead Extension":["d",[.06,.12,.19,.28,.39],[.04,.07,.11,.17,.24]],
  "Cable Triceps Kickback":["m",[.04,.08,.14,.22,.32],[.02,.05,.08,.13,.2]],
  "Skull Crusher":["f",[.2,.35,.5,.75,1],[.1,.2,.3,.45,.6]],
  // Pull
  "Pull-up (added weight)":["b",[.9,1.1,1.35,1.65,1.95],[.7,.9,1.1,1.3,1.55]],
  "Pull-up":["b",[.9,1.1,1.35,1.65,1.95],[.7,.9,1.1,1.3,1.55]],
  "Chin-up":["b",[.9,1.1,1.35,1.65,1.95],[.7,.9,1.1,1.3,1.55]],
  "Assisted Pull-up":["a",[.9,1.1,1.35,1.65,1.95],[.7,.9,1.1,1.3,1.55]],
  "Lat Pulldown":["m",[.5,.7,1,1.3,1.65],[.3,.45,.65,.9,1.15]],
  "Close-Grip Lat Pulldown":["m",[.5,.7,1,1.3,1.65],[.3,.45,.65,.9,1.15]],
  "Straight-Arm Pulldown":["m",[.2,.35,.5,.7,.95],[.1,.2,.3,.45,.6]],
  "Dumbbell Pullover":["d",[.15,.25,.4,.6,.8],[.1,.15,.25,.35,.5]],
  "T-Bar Row":["f",[.4,.65,.95,1.3,1.7],[.2,.35,.55,.8,1.1]],
  "Seated Cable Row":["m",[.5,.7,1,1.35,1.75],[.25,.45,.65,.9,1.2]],
  "Machine Row":["m",[.45,.7,1.05,1.45,1.9],[.25,.4,.65,.95,1.25]],
  "Single-Arm Cable Row":["m",[.2,.35,.5,.75,1],[.1,.2,.3,.45,.65]],
  "Chest-Supported Dumbbell Row":["d",[.15,.25,.4,.55,.75],[.1,.15,.25,.35,.5]],
  "Single-Arm Dumbbell Row":["d",[.2,.3,.45,.65,.9],[.1,.2,.3,.4,.55]],
  "Face Pull":["m",[.15,.3,.45,.65,.9],[.08,.16,.27,.4,.57]],
  "Machine Reverse Fly":["m",[.2,.4,.6,.9,1.25],[.1,.2,.33,.5,.7]],
  "Reverse Cable Fly":["m",[.04,.08,.15,.24,.35],[.02,.05,.09,.14,.21]],
  "Bent-Over Dumbbell Reverse Fly":["d",[.04,.1,.17,.28,.4],[.03,.06,.11,.18,.26]],
  "Upright Row":["f",[.25,.4,.6,.85,1.1],[.15,.25,.37,.53,.7]],
  "Cable Upright Row":["m",[.25,.4,.6,.85,1.1],[.15,.25,.37,.53,.7]],
  "Dumbbell Shrug":["d",[.2,.35,.55,.8,1.1],[.1,.2,.3,.45,.65]],
  "Barbell Curl":["f",[.2,.4,.6,.85,1.15],[.1,.2,.4,.6,.85]],
  "EZ-Bar Curl":["f",[.2,.35,.55,.8,1.1],[.1,.2,.35,.53,.73]],
  "Cable Curl":["m",[.2,.35,.55,.8,1.1],[.1,.2,.33,.5,.7]],
  "Preacher Curl":["f",[.15,.3,.5,.75,1],[.1,.18,.3,.45,.65]],
  "Incline Dumbbell Curl":["d",[.08,.15,.23,.35,.48],[.05,.08,.14,.21,.3]],
  "Hammer Curl":["d",[.1,.17,.27,.4,.55],[.05,.1,.17,.25,.35]],
  "Rope Hammer Curl":["m",[.2,.33,.5,.7,.95],[.1,.18,.3,.45,.62]],
  "Concentration Curl":["d",[.07,.15,.24,.36,.5],[.04,.09,.15,.22,.31]],
  "Spider Curl":["d",[.06,.13,.2,.3,.42],[.04,.08,.13,.19,.27]],
  "Bayesian Cable Curl":["m",[.06,.12,.2,.3,.42],[.03,.07,.12,.18,.26]],
  "Reverse Curl":["f",[.15,.28,.43,.62,.85],[.08,.15,.25,.37,.52]],
  "Wrist Curl":["f",[.15,.3,.5,.8,1.1],[.08,.17,.3,.47,.67]],
  // Legs and core
  "Front Squat":["f",[.6,1,1.25,1.75,2.2],[.4,.65,1,1.25,1.65]],
  "Goblet Squat":["d",[.2,.35,.55,.8,1.1],[.15,.27,.42,.6,.8]],
  "Hack Squat":["m",[.75,1.2,1.75,2.4,3.1],[.4,.75,1.2,1.75,2.35]],
  "Leg Press":["m",[1,1.75,2.5,3.5,4.5],[.6,1.15,1.9,2.8,3.8]],
  "Bulgarian Split Squat":["d",[.1,.22,.38,.58,.8],[.07,.15,.27,.4,.57]],
  "Walking Lunge":["d",[.1,.2,.35,.5,.7],[.07,.15,.25,.37,.5]],
  "Step-up":["d",[.08,.18,.32,.5,.7],[.06,.13,.23,.35,.5]],
  "Leg Extension":["m",[.45,.75,1.15,1.6,2.1],[.25,.5,.8,1.15,1.55]],
  "Leg Curl":["m",[.35,.6,.9,1.25,1.65],[.2,.4,.6,.9,1.2]],
  "Lying Leg Curl":["m",[.3,.5,.75,1.05,1.4],[.17,.33,.53,.77,1.05]],
  "Romanian Deadlift":["f",[.75,1.1,1.5,2,2.6],[.5,.75,1.1,1.5,2]],
  "Sumo Deadlift":["f",[1,1.5,2,2.6,3.2],[.6,1,1.35,1.85,2.5]],
  "Rack Pull":["f",[1.15,1.65,2.25,2.9,3.6],[.6,1.1,1.5,2.05,2.8]],
  "Power Clean":["f",[.5,.75,1,1.35,1.7],[.3,.5,.7,.95,1.25]],
  "Hip Thrust":["f",[.75,1.25,1.85,2.6,3.4],[.5,1,1.6,2.25,3]],
  "Cable Pull-Through":["m",[.3,.5,.8,1.15,1.55],[.2,.4,.6,.9,1.25]],
  "Standing Calf Raise":["m",[.6,1.05,1.6,2.3,3.1],[.35,.7,1.15,1.7,2.3]],
  "Seated Calf Raise":["m",[.35,.65,1.05,1.55,2.15],[.2,.4,.7,1.1,1.55]],
  "Hip Adduction Machine":["m",[.45,.8,1.2,1.7,2.3],[.3,.6,.95,1.4,1.9]],
  "Hip Abduction Machine":["m",[.4,.75,1.15,1.65,2.2],[.3,.6,.95,1.4,1.9]],
  "Cable Crunch":["m",[.3,.55,.9,1.3,1.75],[.17,.35,.6,.9,1.25]]
};
const LEVEL_NOTE = {
  d: "Gerekend met het gewicht van één dumbbell.",
  m: "Toestellen en kabels wegen overal anders: zie dit niveau als een schatting.",
  b: "Je lichaamsgewicht telt mee in deze 1RM, plus wat je extra aanhangt.",
  a: "Dit is je lichaamsgewicht min de hulp van het toestel."
};
// { kind, th } of an exercise for this sex, or null when it has no levels.
function levelStd(lift, sex){
  if (STANDARDS[sex][lift]) return { kind: "f", th: STANDARDS[sex][lift] };
  const m = MORE_STANDARDS[lift]; if (!m) return null;
  return { kind: m[0], th: sex === "man" ? m[1] : sex === "vrouw" ? m[2] : m[1].map((v, i) => Math.round((v + m[2][i]) / 2 * 100) / 100) };
}
// Best estimated 1RM of the last 4 months, with the bodyweight in it for pull-ups and dips; 0 = nothing logged.
function levelBest(lift, kind, bw){
  const k = keyOf(lift); let best = 0;
  Object.keys(log).filter(d => daysAgo(d) <= 120).forEach(d => ((log[d].ex[k] || { sets: [] }).sets).forEach(st => {
    if (!st.r || st.u === "s") return;
    const w = kind === "b" ? bw + (st.w || 0) : kind === "a" ? bw - (st.w || 0) : st.w;
    if (w > 0) best = Math.max(best, e1rm({ w, r: st.r }));
  }));
  return best;
}
// Follows the exercise picker of Vooruitgang (statsEx); "Alle oefeningen" shows the five main lifts and whatever else you logged.
function renderStrength(){
  const sex = sexOf(), bw = Object.entries(prefs.body || {}).sort((a, b) => a[0] < b[0] ? -1 : 1).pop(), box = $("strength");
  const lifts = Object.keys(STANDARDS[sex]).concat(Object.keys(MORE_STANDARDS)).filter(l => statsAll || keyOf(l) === statsEx);
  if (!lifts.length){ box.innerHTML = `<p class="note">Voor deze oefening zijn er geen niveaus. Die bestaan voor de meeste oefeningen met gewicht, en voor optrekken en dips.</p>`; return; }
  if (!bw){ box.innerHTML = `<p class="note">Vul eerst je lichaamsgewicht in (blok Lichaamsgewicht). Je kracht wordt vergeleken met wat gebruikelijk is voor jouw gewicht.</p>`; return; }
  const rows = lifts.map(lift => {
    const { kind, th } = levelStd(lift, sex), best = levelBest(lift, kind, bw[1]);
    if (!best) return statsAll && MORE_STANDARDS[lift] ? "" : `<div class="lvl"><div class="goal-top"><b>${esc(lift)}</b><span>${statsAll ? "nog niet gelogd" : "geen sets in de laatste 4 maanden"}</span></div></div>`;
    const ratio = best / bw[1];
    let lv = 0; th.forEach((t, i) => { if (ratio >= t) lv = i; });
    const next = ratio < th[0] ? th[0] : th[lv + 1];
    const pos = Math.min(100, ratio / th[4] * 100);
    return `<div class="lvl"><div class="goal-top"><b>${esc(lift)}</b><span>1RM ≈ ${fw(Math.round(best * 2) / 2)} · ${fmt(Math.round(ratio * 100) / 100)}× lichaamsgewicht</span></div>
        <div class="lvl-track">${th.map(t => `<i style="left:${t / th[4] * 100}%"></i>`).join("")}<span class="lvl-dot" style="left:${pos}%"></span></div>
        <p class="note"><b class="lvl-name">${ratio < th[0] ? "Starter" : LEVELS[lv]}</b>${next ? ` · volgend niveau bij ${fw(Math.round(next * bw[1] * 2) / 2)} (1RM)` : " · top!"}</p>${!statsAll && LEVEL_NOTE[kind] ? `<p class="note">${LEVEL_NOTE[kind]}</p>` : ""}</div>`;
  }).join("");
  box.innerHTML = `${rows}<p class="note">Op basis van je beste geschatte 1RM (laatste 4 maanden) en je lichaamsgewicht (${fw(bw[1])}). Streepjes: beginner → expert.</p>`;
}
