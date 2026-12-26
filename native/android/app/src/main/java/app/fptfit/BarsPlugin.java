package app.fptfit;

import android.graphics.Color;
import android.view.Window;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** The colours of the status and navigation bar for FPT's style (barColour), for Android versions that do not draw the page behind them. */
@CapacitorPlugin(name = "FptBars")
public class BarsPlugin extends Plugin {
    @SuppressWarnings("deprecation")
    @PluginMethod
    public void set(PluginCall call) {
        String top = call.getString("top", ""), bottom = call.getString("bottom", "");
        getActivity().runOnUiThread(() -> {
            try {
                Window window = getActivity().getWindow();
                window.getDecorView().setBackgroundColor(Color.parseColor(top));
                window.setStatusBarColor(Color.parseColor(top));
                window.setNavigationBarColor(Color.parseColor(bottom));
                call.resolve();
            } catch (IllegalArgumentException e) {
                call.reject(e.getMessage());
            }
        });
    }
}
