// ---------- Linked apps: Strava (both ways; Garmin Connect through Strava); Health Connect (Samsung Health) and Apple Health need the phone apps ----------
// Strava needs a client secret, so swapping the login code and uploading run in a Supabase Edge Function
// (supabase/functions/strava). Its tokens stay on the server; prefs only remember that you are linked.
const links = () => prefs.links || (prefs.links = {});
async function sbFn(name, body){
  const t = await sbToken().catch(() => null);
  const r = await fetch(`${SB_URL}/functions/v1/${name}`, { method: "POST", headers: { apikey: SB_KEY, Authorization: "Bearer " + (t || SB_KEY), "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error || "fn"), { status: r.status, code: j.error });
  return j;
}
// Strava sport per cardio type: [sport_type, indoors]
const STRAVA_SPORT = { "Loopband": ["Run", 1], "Hellingwandelen": ["Walk", 1], "Lopen": ["Run", 0], "Wandelen": ["Walk", 0], "Zwemmen": ["Swim", 0], "Zwemintervallen": ["Swim", 0], "Intervallopen": ["Run", 0], "Fietsen": ["Ride", 0], "Spinning": ["Ride", 1], "Air bike": ["Ride", 1],
  "Roeien": ["Rowing", 1], "Traploper": ["StairStepper", 1], "Crosstrainer": ["Elliptical", 1], "Arc trainer": ["Elliptical", 1], "Ligfiets": ["Ride", 1], "Stepper": ["StairStepper", 1], "VersaClimber": ["StairStepper", 1], "Curved loopband": ["Run", 1], "HIIT-intervallen": ["HighIntensityIntervalTraining", 1], "Yoga": ["Yoga", 1], "Pilates": ["Pilates", 1], "CrossFit WOD": ["Crossfit", 1] };
function stravaActivity(sm){
  const sport = !sm.exs.length && sm.cardio.length ? STRAVA_SPORT[sm.cardio[0].type] || ["Workout", 1] : ["WeightTraining", 1];
  const d = sm.start, p = n => String(n).padStart(2, "0");
  return { name: [sm.scheme, sm.title].filter(Boolean).join(" · ") || "Training", sport_type: sport[0], trainer: sport[1],
    start_date_local: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`,
    elapsed_time: sm.mins * 60, distance: Math.round(sm.km * 1000), description: summaryText(sm) };
}
async function stravaSend(sm){
  const L = links().strava; if (!L) return false;
  const a = stravaActivity(sm);
  if ((L.sent || []).includes(a.start_date_local) || (!sm.exs.length && sm.cardio.length && sm.cardio.every(c => c.src))){ toast("Deze training staat al op Strava."); return true; }
  try {
    await sbFn("strava", { action: "upload", activity: a });
    L.sent = (L.sent || []).concat(a.start_date_local).slice(-40); savePrefs();
    toast("Training naar Strava gestuurd.");
    return true;
  } catch (e) {
    if (e.code === "unlinked" || e.code === "login"){ delete links().strava; savePrefs(); renderLinks(); toast("Strava is niet meer gekoppeld. Koppel opnieuw bij Delen → Gekoppelde apps."); }
    else toast("Naar Strava sturen lukte niet. Probeer het later opnieuw via Delen → Strava.");
    return false;
  }
}
// After Einde training: off to the linked apps, unless you tap Ongedaan maken first.
function autoSync(sm){
  const L = STANDALONE && links().strava; if (!L || L.auto === false) return;
  const at = endedAt;
  setTimeout(() => { if (endedAt === at) stravaSend(sm); }, 8000);
}

