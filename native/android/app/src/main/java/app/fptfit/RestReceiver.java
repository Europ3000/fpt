package app.fptfit;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** The buttons of the training notification (phone or watch) and the alarm at the end of the rest. */
public class RestReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        RestNote.act(context, intent);
    }
}
