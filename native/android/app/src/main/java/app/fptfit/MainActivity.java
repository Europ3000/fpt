package app.fptfit;

import android.os.Build;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(RestPlugin.class);
        registerPlugin(BarsPlugin.class);
        registerPlugin(HealthWritePlugin.class);
        super.onCreate(savedInstanceState);
        // Without this Android lays its own light or dark veil over a navigation bar with buttons, instead of FPT's tab bar colour.
        if (Build.VERSION.SDK_INT >= 29) getWindow().setNavigationBarContrastEnforced(false);
    }
}
