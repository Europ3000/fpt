package app.fptfit;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.lang.ref.WeakReference;
import org.json.JSONException;

/** The training notification as src/js/watch.js sees it: show, clear, drain, and the event "action". */
@CapacitorPlugin(name = "FptRest")
public class RestPlugin extends Plugin {
    private static WeakReference<RestPlugin> current = new WeakReference<>(null);

    @Override
    public void load() {
        current = new WeakReference<>(this);
    }

    /** Something was tapped: the page fetches it with drain (now, or when it wakes up). */
    static void tapped() {
        RestPlugin p = current.get();
        if (p != null) p.notifyListeners("action", new JSObject());
    }

    @PluginMethod
    public void show(PluginCall call) {
        try {
            JSObject r = new JSObject();
            r.put("pending", !RestNote.show(getContext(), call.getData()));
            call.resolve(r);
        } catch (JSONException e) {
            call.reject(e.getMessage());
        }
    }

    @PluginMethod
    public void clear(PluginCall call) {
        RestNote.clear(getContext());
        call.resolve();
    }

    @PluginMethod
    public void drain(PluginCall call) {
        try {
            call.resolve(JSObject.fromJSONObject(RestNote.drain(getContext())));
        } catch (JSONException e) {
            call.reject(e.getMessage());
        }
    }
}
