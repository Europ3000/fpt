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
const HEALTH_READ = ["weight", "workouts", "distance", "calories", "heartRate"];
// Heart rate is not part of a workout there: it is a series of its own, read over the time of the workout. The plugin
// gives one bucket per day (a workout over midnight gives two on iPhone), weighed by the time they cover. No access or no
// watch: the workout comes in without it.
async function healthHeart(a, w){
  const from = Date.parse(w.startDate), to = Date.parse(w.endDate);
  if (!(to > from)) return;
  const r = await capCall("Health", "queryAggregated", { dataType: "heartRate", startDate: w.startDate, endDate: w.endDate, bucket: "day", aggregation: ["average", "max"] }).catch(() => ({}));
  let sum = 0, time = 0, max = 0;
  (r.samples || []).forEach(s => {
    const v = s.values || {}, t = Math.min(to, Date.parse(s.endDate)) - Math.max(from, Date.parse(s.startDate));
    if (v.average > 0 && t > 0){ sum += v.average * t; time += t; }
    if (v.max > max) max = v.max;
  });
  if (time) a.average_heartrate = sum / time;
  if (max) a.max_heartrate = max;
}
// Writing (Android only, your own choice: ppl.health.write): after "Einde training" a strength training goes to Health
// Connect through our own plugin FptHealth (HealthWritePlugin.kt). Only the start and the end go in. Rehab, stretching,
// breathing, classes and cardio schemes are left out.
const HEALTH_WRITE = new Set(["", "home", "sport", "hyrox"]);
// The first set is logged when it is done, so the training started a little before it.
function healthWorkout(sm){
  const t = sm.exs.flatMap(e => e.sets).map(x => Date.parse(x.t)).filter(x => x > 0).sort((a, b) => a - b);
  return t.length ? { id: "fpt-" + t[0], start: new Date(t[0] - 3 * 60000).toISOString(), end: new Date(t[t.length - 1]).toISOString() } : null;
}
function healthSend(sm, s){
  const H = NATIVE_OS === "android" && healthState(), w = H && H.write && HEALTH_WRITE.has(schemeKind(s)) && healthWorkout(sm);
  if (!w) return;
  const at = endedAt;   // wait like Strava does: Ongedaan maken first
  setTimeout(() => { if (endedAt === at) capCall("FptHealth", "write", w).then(() => toast("Training in Health Connect gezet."),
    () => toast("In Health Connect zetten lukte niet. Controleer de toegang bij Delen → Gekoppelde apps.")); }, 8000);
}
async function healthSetWrite(on){
  if (on && !(await capCall("FptHealth", "access").catch(() => ({}))).granted){
    toast("FPT mag niet in Health Connect schrijven. Sta bij Health Connect het schrijven van trainingen toe.", () => capCall("Health", "openHealthConnectSettings").catch(() => {}), "Openen");
  } else if (healthState()) lsSet("ppl.health", Object.assign({}, healthState(), { write: on }));
  renderLinks();
}
async function healthLink(){
  try {
    const av = await capCall("Health", "isAvailable");
    if (!av.available){ toast(NATIVE_OS === "android" ? "Health Connect staat niet op dit toestel. Installeer Health Connect uit de Play Store en probeer opnieuw." : "Apple Health is op dit toestel niet beschikbaar."); return; }
    const st = await capCall("Health", "requestAuthorization", { read: HEALTH_READ, write: [] });
    const ok = st.readAuthorized || [];
    if (!ok.includes("weight") && !ok.includes("workouts")){ toast(`FPT kreeg geen toegang. Sta bij ${HEALTH_NAME} het lezen van gewicht en trainingen toe.`, NATIVE_OS === "android" ? () => capCall("Health", "openHealthConnectSettings").catch(() => {}) : null, "Openen"); return; }
    lsSet("ppl.health", { on: true, from: Date.now() - 7 * 864e5, got: [], wAt: 0, hr: 1 });   // a week back, like the other links
    renderLinks(); toast(`${HEALTH_NAME} gekoppeld.`);
    healthAt = 0; await healthPull(true);
  } catch { toast(`Koppelen met ${HEALTH_NAME} lukte niet. Probeer het later opnieuw.`); }
}
let healthAt = 0, healthBusy = false;
async function healthPull(manual){
  let H = NATIVE && healthState();
  if (!H || healthBusy || (sbSession && !logCol) || (!manual && Date.now() - healthAt < 5 * 60000)) return;
  healthBusy = true; healthAt = Date.now();
  try {
    // Linked before FPT read heart rate: ask for it once, when you tap "Nu ophalen" yourself.
    if (manual && !H.hr){
      await capCall("Health", "requestAuthorization", { read: HEALTH_READ, write: [] }).catch(() => {});
      if (healthState()) lsSet("ppl.health", H = Object.assign({}, H, { hr: 1 }));
    }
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
    for (const w of list){
      const a = w.sourceId === NATIVE_ID ? null : healthActivity(w);   // not what FPT wrote there itself
      if (!a || seen.has(a.id)) continue;
      got.push(a.id);
      await healthHeart(a, w);
      const e = importActivity(a, "health"); if (e) added.push(e);
    }
    if (healthState()) lsSet("ppl.health", Object.assign({}, healthState(), { wAt: last, got: (H.got || []).concat(got).slice(-120) }));   // not when you unlinked meanwhile
    imported(added);
    if (manual && !added.length) toast(nw ? "Gewicht bijgewerkt. Geen nieuwe activiteiten." : `Geen nieuwe activiteiten in ${HEALTH_NAME}.`);
  } catch { if (manual) toast(`Ophalen uit ${HEALTH_NAME} lukte niet. Probeer het later opnieuw.`); }
  healthBusy = false;
}
