package com.cypress.reader;

import android.content.Intent;
import android.content.res.Configuration;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.view.View;
import android.webkit.ValueCallback;
import android.webkit.WebView;
import androidx.activity.BackEventCompat;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * MainActivity used when the optional extras are enabled. It replaces the core MainActivity
 * (native/MainActivity.java) at build time and keeps everything the core one does, plus:
 *  - registers the "CyExtras" plugin,
 *  - reads shared text (ACTION_SEND) and notification/widget taps (cy_open_url),
 *  - lets the web page handle the Back button first (window.cyBack).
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
        try {
            registerPlugin(CyExtrasPlugin.class);
        } catch (Throwable t) {
            Log.w(TAG, "extras plugin not registered: " + t);
        }
        try {
            registerPlugin(CyTranslatePlugin.class);
        } catch (Throwable t) {
            Log.w(TAG, "translate plugin not registered: " + t);
        }
        try {
            registerPlugin(CySummaryPlugin.class);
        } catch (Throwable t) {
            Log.w(TAG, "summary plugin not registered: " + t);
        }
        try {
            registerPlugin(CyCurlPlugin.class);
        } catch (Throwable t) {
            Log.w(TAG, "page curl plugin not registered: " + t);
        }
        CyNativePlugin.restored(this, savedInstanceState != null);
        super.onCreate(savedInstanceState);
        CyNativePlugin.guard(this);
        self = new java.lang.ref.WeakReference<>(this);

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

        // Only on a fresh start: after a rotation/recreate the same intent would be replayed.
        if (savedInstanceState == null) {
            CyExtras.handleFile(this, getIntent());
            CyExtras.handleIntent(getIntent(), this);
        }
    }

    /**
     * Reading aloud while minimized. When the app is hidden, the web view marks the page hidden and
     * Android's web engine freezes a hidden page that isn't playing sound after a few minutes. The
     * phone's speech engine kept talking, but the page that moves the Daily on to the next story was
     * frozen, so playback stopped after one story until the app was opened again. While the
     * notification shows something playing, the web view is told it is still visible; once playback
     * stops it is told the truth again.
     */
    private boolean stopped = false, keptVisible = false;
    private static java.lang.ref.WeakReference<MainActivity> self = new java.lang.ref.WeakReference<>(null);

    /**
     * Audit E05-3: Play from the lock screen, a headset, a car or the widget is a message to the page,
     * and after a pause the page has been told it is hidden - a few minutes later Android freezes it and
     * the message sits unanswered. Before any such message the page is told it is visible again and its
     * timers resumed; if playback does not start, the keepAwake loop below hides it again within 15 s.
     */
    static void wake() {
        final MainActivity a = self.get();
        if (a == null) return;
        a.handler.post(new Runnable() {
            @Override
            public void run() {
                try {
                    if (!a.stopped) return;
                    WebView web = a.getBridge() != null ? a.getBridge().getWebView() : null;
                    if (web == null) return;
                    web.dispatchWindowVisibilityChanged(View.VISIBLE);
                    web.resumeTimers();
                    a.keptVisible = true;
                } catch (Throwable t) {
                    Log.w(TAG, "wake failed: " + t);
                }
            }
        });
    }
    private final Runnable keepAwake = new Runnable() {
        @Override
        public void run() {
            if (!stopped) return;
            try {
                WebView web = getBridge() != null ? getBridge().getWebView() : null;
                if (web != null) {
                    boolean play = CyMediaService.isPlaying();
                    if (play) {
                        web.dispatchWindowVisibilityChanged(View.VISIBLE);
                        keptVisible = true;
                    } else if (keptVisible) {
                        web.dispatchWindowVisibilityChanged(View.GONE);
                        keptVisible = false;
                    }
                }
            } catch (Throwable t) {
                Log.w(TAG, "keep awake failed: " + t);
            }
            handler.postDelayed(this, 15000);
        }
    };

    @Override
    public void onStart() {
        super.onStart();
        stopped = false;
        keptVisible = false;
        handler.removeCallbacks(keepAwake);
    }

    @Override
    public void onStop() {
        super.onStop();
        stopped = true;
        handler.removeCallbacks(keepAwake);
        handler.postDelayed(keepAwake, 500);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        try {
            setIntent(intent);
            CyExtras.handleFile(this, intent);
            CyExtras.handleIntent(intent, this);
        } catch (Throwable t) {
            Log.w(TAG, "onNewIntent failed: " + t);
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

            /* predictive back: stream the swipe to the page so it can shrink the open story under the finger (Android 14+; older phones never call these) */
            @Override
            public void handleOnBackStarted(BackEventCompat e) {
                backProgress(0f, e.getSwipeEdge());
            }

            @Override
            public void handleOnBackProgressed(BackEventCompat e) {
                backProgress(e.getProgress(), e.getSwipeEdge());
            }

            @Override
            public void handleOnBackCancelled() {
                backProgress(-1f, 0);
            }
        };
        getOnBackPressedDispatcher().addCallback(this, backCallback);
    }

    private void backProgress(float p, int edge) {
        try {
            getBridge().getWebView().evaluateJavascript("window.cyBackP&&window.cyBackP(" + p + "," + edge + ")", null);
        } catch (Throwable t) {
            // the page just doesn't animate
        }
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
