package com.cypress.reader;

import android.content.res.Configuration;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.webkit.ValueCallback;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * The app's main activity. Keeps the app clear of the system bars and lets the web page handle the
 * Back button first (window.cyBack), so Back closes a story or panel before it leaves the app.
 * Kept in the core build so it works even when the optional extras are switched off.
 */
public class MainActivity extends BridgeActivity {

    private static final String TAG = "CyMainActivity";
    private final Handler handler = new Handler(Looper.getMainLooper());
    private OnBackPressedCallback backCallback;
    /* expert review x19: whether the page has anything open that Back should close. On the first screen with nothing open
       the page says false, this hook steps aside, and Android itself handles Back - with its own predictive "back to home"
       animation. Until the page first says, the hook stays on, as before. */
    private volatile boolean pageOpen = true;

    public void pageBack(final boolean open) {
        pageOpen = open;
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                if (backCallback != null) backCallback.setEnabled(pageOpen);
            }
        });
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(CyNativePlugin.class);
        CyNativePlugin.restored(this, savedInstanceState != null);
        super.onCreate(savedInstanceState);
        CyNativePlugin.guard(this);

        // EDGE TO EDGE (expert review x16, Capacitor 8). The page draws under the status bar and the gesture bar, and
        // Capacitor's System Bars feature (capacitor.config.json) hands their sizes to the page as env(safe-area-inset-*),
        // which the page's own rules already use; on a WebView older than 140 it pads the page instead, as this file used
        // to. It also lifts the page above the keyboard. This file no longer pads anything: padding here as well would
        // push the page in twice, and consuming the insets would hide them from Capacitor.
        EdgeToEdge.enable(this);

        // First colour behind the bars and the page: the one the app used last time, so there is no
        // flash of a different colour at launch.
        // expert review x8: the very first time, the Cypress page colour (paper, or deep green at night),
        // the same colour as the launch screen (res/values*/cy_splash.xml)
        int first = (getResources().getConfiguration().uiMode & android.content.res.Configuration.UI_MODE_NIGHT_MASK)
            == android.content.res.Configuration.UI_MODE_NIGHT_YES ? 0xFF0C2619 : 0xFFF3ECDC;
        try {
            first = getSharedPreferences("cy_ui", MODE_PRIVATE).getInt("bars", first);
        } catch (Throwable t) {
            Log.w(TAG, "saved colour not read: " + t);
        }
        getWindow().getDecorView().setBackgroundColor(first);
        try {
            if (getBridge() != null && getBridge().getWebView() != null) {
                getBridge().getWebView().setBackgroundColor(first);
            }
        } catch (Throwable t) {
            Log.w(TAG, "page colour not set: " + t);
        }

        try {
            installBackHook();
        } catch (Throwable t) {
            Log.w(TAG, "back hook failed: " + t);
        }

    }

    /**
     * Back button handling.
     *
     * Capacitor's BridgeActivity registers its own OnBackPressedCallback (web history back / exit).
     * Callbacks added later run first, so this one (added after super.onCreate) gets priority. It asks
     * the page "window.cyBack && window.cyBack()". If the page returns true it handled the press
     * (closed a panel etc.) and we do nothing. Otherwise we do what would have happened without us:
     * go back in the web history if there is any, else temporarily disable THIS callback and re-dispatch
     * the press so Capacitor's callback (or the default finish) runs. The callback is re-enabled
     * afterwards; because it is disabled during the re-dispatch there is no loop. A 1.5 s watchdog
     * covers a page that never answers.
     */
    private void installBackHook() {
        backCallback = new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                askPageThenGoBack();
            }
        };
        getOnBackPressedDispatcher().addCallback(this, backCallback);
    }

    private void askPageThenGoBack() {
        WebView wv = null;
        try {
            wv = getBridge().getWebView();
        } catch (Throwable t) {
            // no bridge yet
        }
        if (wv == null) {
            defaultBack(null);
            return;
        }
        final WebView web = wv;
        final AtomicBoolean answered = new AtomicBoolean(false);
        final Runnable watchdog = new Runnable() {
            @Override
            public void run() {
                if (answered.compareAndSet(false, true)) defaultBack(web);
            }
        };
        handler.postDelayed(watchdog, 1500);
        try {
            web.evaluateJavascript("window.cyBack&&window.cyBack()", new ValueCallback<String>() {
                @Override
                public void onReceiveValue(String value) {
                    handler.removeCallbacks(watchdog);
                    if (!answered.compareAndSet(false, true)) return;
                    if ("true".equals(value)) return; // the page handled it
                    defaultBack(web);
                }
            });
        } catch (Throwable t) {
            handler.removeCallbacks(watchdog);
            if (answered.compareAndSet(false, true)) defaultBack(web);
        }
    }

    private void defaultBack(WebView web) {
        try {
            if (web != null && web.canGoBack()) {
                web.goBack();
                return;
            }
            backCallback.setEnabled(false);
            try {
                getOnBackPressedDispatcher().onBackPressed();
            } finally {
                backCallback.setEnabled(pageOpen);
            }
        } catch (Throwable t) {
            try {
                moveTaskToBack(true);
            } catch (Throwable t2) {
                finish();
            }
        }
    }
}
