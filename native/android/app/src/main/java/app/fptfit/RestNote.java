package app.fptfit;

import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.app.RemoteInput;
import java.text.DateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * One notification that follows the training: the rest counting down, then the next set, with buttons. Android shows it on
 * a Wear OS watch too, buttons included; for that it must not be "ongoing" (those stay on the phone).
 *
 * Android may freeze the page while the phone is in your pocket, so the page hands over the sets still to come
 * (src/js/watch.js, watchSteps) and everything here works without it. What was tapped waits in "events" until the page
 * drains it; until then the page cannot overwrite the state, so no tap gets lost.
 *
 * State (shared preferences fpt_rest): { live, end, alerted, name, steps: [...], texts: {...}, events: [...] }.
 * All calls come in on different threads (plugin, receiver, handler): everything that touches the state is synchronized.
 */
final class RestNote {
    private static final int ID = 4713;
    private static final String PREFS = "fpt_rest", KEY = "state", RUN = "rest-run", OVER = "rest", REPS = "reps";
    private static final String DONE = "app.fptfit.DONE", PLUS = "app.fptfit.PLUS", SKIP = "app.fptfit.SKIP", END = "app.fptfit.END";
    private static final long FORGOTTEN = 3 * 3600_000L;   // the app closes a training after three hours as well
    private static final Handler handler = new Handler(Looper.getMainLooper());

    private RestNote() {}

    /** False when taps are waiting: the page has to drain those first. */
    static synchronized boolean show(Context c, JSONObject in) throws JSONException {
        JSONObject s = load(c);
        if (s.optJSONArray("events") != null && s.getJSONArray("events").length() > 0) return false;
        s.put("live", true);
        s.put("end", in.optLong("end"));
        s.put("name", in.optString("name"));
        s.put("steps", in.getJSONArray("steps"));
        s.put("texts", in.getJSONObject("texts"));
        update(c, s);
        return true;
    }

    static synchronized void clear(Context c) {
        // the taps that were not fetched yet stay: they are sets
        JSONObject s = load(c);
        try {
            s.put("live", false);
            s.put("end", 0);
            s.put("steps", new JSONArray());
        } catch (JSONException ignored) {}
        save(c, s);
        plan(c, 0);
        NotificationManagerCompat.from(c).cancel(ID);
    }

    static synchronized JSONObject drain(Context c) throws JSONException {
        JSONObject s = load(c), out = new JSONObject();
        out.put("events", s.has("events") ? s.getJSONArray("events") : new JSONArray());
        out.put("end", s.optBoolean("live") ? s.optLong("end") : 0);
        out.put("name", s.optString("name"));
        s.remove("events");
        save(c, s);
        return out;
    }

    static void act(Context c, Intent intent) {
        boolean tap = false;
        synchronized (RestNote.class) {
            JSONObject s = load(c);
            if (!s.optBoolean("live")) return;
            try {
                tap = apply(s, intent);
                update(c, s);   // also after a tap that changed nothing: ends the spinner of "Andere reps"
            } catch (JSONException ignored) {}
        }
        if (tap) RestPlugin.tapped();
    }

    private static boolean apply(JSONObject s, Intent intent) throws JSONException {
        String action = String.valueOf(intent.getAction());
        long now = System.currentTimeMillis();
        JSONObject e = new JSONObject().put("at", now);
        switch (action) {
            case DONE: {
                JSONArray steps = s.getJSONArray("steps");
                // a second tap on a notification that has already moved on
                if (steps.length() == 0 || !steps.getJSONObject(0).getString("id").equals(intent.getStringExtra("id"))) return false;
                JSONObject step = steps.getJSONObject(0);
                Bundle typed = RemoteInput.getResultsFromIntent(intent);
                if (typed != null) {
                    int reps = number(typed.getCharSequence(REPS));
                    if (reps < 1 || reps > 999) return false;
                    e.put("reps", reps);
                }
                steps.remove(0);
                long rest = step.optLong("rest");
                s.put("end", rest > 0 ? now + rest * 1000 : 0);
                s.put("name", step.getString("name"));
                e.put("type", "done").put("step", step);
                break;
            }
            case PLUS:
                s.put("end", Math.max(s.optLong("end"), now) + 30_000);
                e.put("type", "plus");
                break;
            case SKIP:
                s.put("end", 0);
                e.put("type", "skip");
                break;
            default:   // END: update() sees that the rest is over
                return false;
        }
        JSONArray events = s.has("events") ? s.getJSONArray("events") : new JSONArray();
        s.put("events", events.put(e));
        return true;
    }

    /** The first number in what you said or typed: "8", "8 reps". */
    private static int number(CharSequence text) {
        if (text == null) return 0;
        int n = 0;
        boolean any = false;
        for (int i = 0; i < text.length() && n < 1000; i++) {
            int d = Character.digit(text.charAt(i), 10);
            if (d >= 0) { n = n * 10 + d; any = true; } else if (any) break;
        }
        return n;
    }

    private static void update(Context c, JSONObject s) throws JSONException {
        long now = System.currentTimeMillis(), end = s.optLong("end");
        boolean run = end > now + 300, over = end > 0 && !run, alert = over && s.optLong("alerted") != end;
        if (alert) s.put("alerted", end);
        save(c, s);
        plan(c, run ? end : 0);
        post(c, s, run, over, alert);
    }

    private static void post(Context c, JSONObject s, boolean run, boolean over, boolean alert) throws JSONException {
        NotificationManagerCompat nm = NotificationManagerCompat.from(c);
        if (!nm.areNotificationsEnabled()) return;
        JSONObject t = s.getJSONObject("texts");
        channels(c, t);
        long end = s.optLong("end");
        JSONArray steps = s.getJSONArray("steps");
        JSONObject step = steps.length() > 0 ? steps.getJSONObject(0) : null;
        String line = step == null ? t.getString("finishedText") : step.getString("line"), full = step == null ? line : step.getString("name") + " · " + line;

        // the channel decides whether the watch and the phone vibrate: only for the end of a rest
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, over ? OVER : RUN)
            .setSmallIcon(R.drawable.ic_stat_fpt)
            .setColor(0xFF16A34A)
            .setCategory(NotificationCompat.CATEGORY_REMINDER)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setPriority(over ? NotificationCompat.PRIORITY_HIGH : NotificationCompat.PRIORITY_LOW)
            .setOnlyAlertOnce(!alert)
            .setTimeoutAfter(FORGOTTEN)
            .setContentIntent(PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        if (over) b.setVibrate(new long[] { 0, 200, 100, 200 });
        if (step == null) b.setContentTitle(t.getString("finished")).setContentText(line);
        else if (run) {
            // the end as a time too: not every watch shows the counter of a phone notification
            b.setContentTitle(t.getString("until").replace("{0}", DateFormat.getTimeInstance(DateFormat.MEDIUM).format(new Date(end))))
                .setContentText(t.getString("next").replace("{0}", full))
                .setShowWhen(true).setWhen(end).setUsesChronometer(true).setChronometerCountDown(true);
        } else if (over) b.setContentTitle(t.getString("over")).setContentText(full);
        else b.setContentTitle(step.getString("name")).setContentText(line);
        b.setStyle(new NotificationCompat.BigTextStyle());

        if (step != null && step.optBoolean("can")) {
            b.addAction(new NotificationCompat.Action.Builder(R.drawable.ic_rest_done, t.getString("done"), intent(c, DONE, 1, step, false)).setShowsUserInterface(false).build());
        }
        if (step != null && run) {
            b.addAction(new NotificationCompat.Action.Builder(R.drawable.ic_rest_plus, t.getString("plus"), intent(c, PLUS, 2, null, false)).setShowsUserInterface(false).build());
            b.addAction(new NotificationCompat.Action.Builder(R.drawable.ic_rest_skip, t.getString("skip"), intent(c, SKIP, 3, null, false)).setShowsUserInterface(false).build());
        } else if (step != null && step.optBoolean("can")) {
            RemoteInput in = new RemoteInput.Builder(REPS).setLabel(step.getString("other")).setChoices(choices(step)).build();
            b.addAction(new NotificationCompat.Action.Builder(R.drawable.ic_rest_edit, step.getString("other"), intent(c, DONE, 4, step, true))
                .addRemoteInput(in).setAllowGeneratedReplies(false).setShowsUserInterface(false).build());
        }
        try {
            nm.notify(ID, b.build());
        } catch (SecurityException ignored) {}   // the permission was taken back in between
    }

    /** Reps around the suggestion, nearest first (a phone only shows the first three), to pick without typing; for a timed exercise steps of 5
     *  seconds. The suggestion itself is the button "Set gedaan". */
    private static CharSequence[] choices(JSONObject step) {
        int r = number(step.optString("r")), by = "time".equals(step.optString("mode")) ? 5 : 1;
        List<CharSequence> out = new ArrayList<>();
        for (int i = 1; i <= 3; i++) {
            if (r - i * by > 0) out.add(String.valueOf(r - i * by));
            out.add(String.valueOf(r + i * by));
        }
        return out.toArray(new CharSequence[0]);
    }

    private static PendingIntent intent(Context c, String action, int code, JSONObject step, boolean input) {
        Intent i = new Intent(c, RestReceiver.class).setAction(action);
        if (step != null) i.putExtra("id", step.optString("id"));
        // Android fills in the typed reps, for which the intent must be changeable; it names our own receiver
        int flag = input ? (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0) : PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getBroadcast(c, code, i, PendingIntent.FLAG_UPDATE_CURRENT | flag);
    }

    /** The end of the rest: an alarm (works with the app frozen), and a timer as long as the app is awake (the alarm is only exact when allowed). */
    private static void plan(Context c, long end) {
        Context app = c.getApplicationContext();
        AlarmManager am = (AlarmManager) app.getSystemService(Context.ALARM_SERVICE);
        PendingIntent pi = intent(app, END, 5, null, false);
        am.cancel(pi);
        handler.removeCallbacksAndMessages(null);
        if (end <= 0) return;
        if (Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms()) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, end, pi);
        else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, end, pi);
        handler.postDelayed(() -> act(app, new Intent(END)), Math.max(0, end - System.currentTimeMillis()));
    }

    private static void channels(Context c, JSONObject t) throws JSONException {
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        NotificationChannel run = new NotificationChannel(RUN, t.getString("channel"), NotificationManager.IMPORTANCE_LOW);
        run.setLockscreenVisibility(NotificationCompat.VISIBILITY_PUBLIC);
        run.setShowBadge(false);
        nm.createNotificationChannel(run);
        // the same channel as the plain rest notification (rest-timer.js, REST_CHANNEL)
        NotificationChannel over = new NotificationChannel(OVER, t.getString("channelOver"), NotificationManager.IMPORTANCE_HIGH);
        over.setLockscreenVisibility(NotificationCompat.VISIBILITY_PUBLIC);
        over.enableVibration(true);
        nm.createNotificationChannel(over);
    }

    private static SharedPreferences prefs(Context c) {
        return c.getApplicationContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    private static JSONObject load(Context c) {
        try {
            return new JSONObject(prefs(c).getString(KEY, "{}"));
        } catch (JSONException e) {
            return new JSONObject();
        }
    }

    private static void save(Context c, JSONObject s) {
        prefs(c).edit().putString(KEY, s.toString()).commit();   // commit: the process may be frozen right after this
    }
}
