// ---------- Native app: Health Connect (Android; Samsung Health and Google Fit write there) and Apple Health (iPhone) ----------
// First route: reading. Weight goes to your own measurements (prefs.body), workouts go through importActivity like the
// ones from Strava and intervals.icu. Which device is linked stays on that device (ppl.health), not in your account.
const HEALTH_SPORT = { running: "Run", runningTreadmill: "VirtualRun", walking: "Walk", hiking: "Hike", cycling: "Ride", handCycling: "Ride", bikingStationary: "VirtualRide",
  swimming: "Swim", swimmingPool: "Swim", swimmingOpenWater: "Swim", rowing: "Rowing", rowingMachine: "Rowing", elliptical: "Elliptical",
  stairClimbing: "StairStepper", stairClimbingMachine: "StairStepper", stairs: "StairStepper", highIntensityIntervalTraining: "HighIntensityIntervalTraining" };
// w = a workout of the health plugin: { workoutType, duration (s), startDate, endDate, totalDistance (m), totalEnergyBurned (kcal), sourceName, sourceId, platformId }.
// Returns it in the shape importActivity expects, or null for a sport FPT has no cardio type for (strength training too).
function healthActivity(w){
  const sport_type = HEALTH_SPORT[w.workoutType], start = Date.parse(w.startDate);
  const secs = Math.round(w.duration > 0 ? w.duration : (Date.parse(w.endDate) - start) / 1000);
  if (!sport_type || !(start > 0) || !(secs > 0)) return null;
  const a = { id: "hc" + (w.platformId || start), sport_type, trainer: /Treadmill|Stationary|Machine/.test(w.workoutType), start_date: new Date(start).toISOString(), start_date_local: isoAt(start),
    moving_time: secs, elapsed_time: secs, device_name: w.sourceName || "" };
  if (w.totalDistance > 0){ a.distance = w.totalDistance; a.average_speed = w.totalDistance / secs; }
  if (w.totalEnergyBurned > 0) a.calories = w.totalEnergyBurned;
  return a;
}
async function healthLink(){
  try {
    const av = await capCall("Health", "isAvailable");
    if (!av.available){ toast(NATIVE_OS === "android" ? "Health Connect staat niet op dit toestel. Installeer Health Connect uit de Play Store en probeer opnieuw." : "Apple Health is op dit toestel niet beschikbaar."); return; }
    const st = await capCall("Health", "requestAuthorization", { read: ["weight", "workouts", "distance", "calories"], write: [] });
    const ok = st.readAuthorized || [];
    if (!ok.includes("weight") && !ok.includes("workouts")){ toast(`FPT kreeg geen toegang. Sta bij ${HEALTH_NAME} het lezen van gewicht en trainingen toe.`, NATIVE_OS === "android" ? () => capCall("Health", "openHealthConnectSettings").catch(() => {}) : null, "Openen"); return; }
    lsSet("ppl.health", { on: true, from: Date.now() - 7 * 864e5, got: [], wAt: 0 });   // a week back, like the other links
    renderLinks(); toast(`${HEALTH_NAME} gekoppeld.`);
    healthAt = 0; await healthPull(true);
  } catch { toast(`Koppelen met ${HEALTH_NAME} lukte niet. Probeer het later opnieuw.`); }
}
let healthAt = 0, healthBusy = false;
async function healthPull(manual){
  const H = NATIVE && healthState();
  if (!H || healthBusy || (sbSession && !logCol) || (!manual && Date.now() - healthAt < 5 * 60000)) return;
  healthBusy = true; healthAt = Date.now();
  try {
    const now = new Date().toISOString();
    // Weight: without extra permission Health Connect goes 30 days back. Only measurements newer than the last one taken
    // over count, so a weight you corrected by hand is not put back.
    const ws = (await capCall("Health", "readSamples", { dataType: "weight", startDate: new Date(Date.now() - 30 * 864e5).toISOString(), endDate: now, limit: 500, ascending: true }).catch(() => ({}))).samples || [];
    const B = Object.assign({}, prefs.body); let nw = 0, last = H.wAt || 0;
    ws.forEach(s => {
      const at = Date.parse(s.startDate), kg = Math.round((s.unit === "gram" ? s.value / 1000 : s.value) * 10) / 10;
      if (!(at > (H.wAt || 0)) || !(kg > 20 && kg < 400)) return;
      last = Math.max(last, at);
      const d = isoAt(at).slice(0, 10); if (B[d] !== kg){ B[d] = kg; nw++; }
    });
    if (nw){ prefs.body = B; savePrefs(); if (page === "stats"){ renderBodyWeight(); renderProfile(); } }
    const from = Math.max(H.from || 0, Date.now() - 14 * 864e5);
    const list = (await capCall("Health", "queryWorkouts", { startDate: new Date(from).toISOString(), endDate: now, limit: 100, ascending: true })).workouts || [];
    const seen = new Set(H.got || []), got = [], added = [];
    list.forEach(w => {
      const a = w.sourceId === NATIVE_ID ? null : healthActivity(w);   // not what FPT wrote there itself
      if (!a || seen.has(a.id)) return;
      got.push(a.id);
      const e = importActivity(a, "health"); if (e) added.push(e);
    });
    if (healthState()) lsSet("ppl.health", Object.assign({}, H, { wAt: last, got: (H.got || []).concat(got).slice(-120) }));   // not when you unlinked meanwhile
    imported(added);
    if (manual && !added.length) toast(nw ? "Gewicht bijgewerkt. Geen nieuwe activiteiten." : `Geen nieuwe activiteiten in ${HEALTH_NAME}.`);
  } catch { if (manual) toast(`Ophalen uit ${HEALTH_NAME} lukte niet. Probeer het later opnieuw.`); }
  healthBusy = false;
}
