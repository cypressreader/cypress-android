package com.cypress.reader;

import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.content.pm.SigningInfo;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.view.Window;
import androidx.core.content.FileProvider;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URI;
import java.util.Locale;

/**
 * CyPress's own small bridge between the web app and Android:
 *  - info():       which version is installed
 *  - download():   fetch a new APK from GitHub
 *  - progress():   how far the download is
 *  - install():    hand the APK to Android's installer
 *  - shareFile()/shareText(): the share sheet (backups, images, links)
 *  - setBars():    colour the status and navigation bars to match the current theme
 */
@CapacitorPlugin(name = "CyNative")
public class CyNativePlugin extends Plugin {

    // ------------------------------------------------------------ looking like the phone's own browser

    private static volatile String UA_CACHE;

    /** The label Chrome on this phone sends (the reduced form real Chrome uses), with the phone's real Chrome version.
     *  An out-of-date version number is one of the things sites use to spot bots. */
    static String chromeUa(Context c) {
        String u = UA_CACHE;
        if (u != null) return u;
        String v = "140";
        try {
            java.util.regex.Matcher m = java.util.regex.Pattern.compile("Chrome/(\\d+)").matcher(android.webkit.WebSettings.getDefaultUserAgent(c));
            if (m.find()) v = m.group(1);
        } catch (Throwable t) {
            // keep the fallback
        }
        u = "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/" + v + ".0.0.0 Mobile Safari/537.36";
        UA_CACHE = u;
        return u;
    }

    /** Sites whose bot check runs from another address; everything else from other companies is blocked in the hidden browser. */
    // datadome.co (9 Dec 2026): Reuters' check runs from there; without it the check never finished and Reuters never opened
    private static final String[] CHECK_HOSTS = {"challenges.cloudflare.com", "captcha-delivery.com", "datadome.co", "hcaptcha.com", "perimeterx.net", "px-cdn.net", "px-cloud.net"};
    /* THE PLAY STORE COPY (release exam store-1, David, 29 Dec 2026): scripts/prepare_android.py --play turns this to true. That copy
       reads secure pages only and never waits for, loads or shows a site's robot check: the story page offers the site instead. */
    private static final boolean PLAY = false;
    private final java.util.ArrayDeque<PluginCall> bQueue = new java.util.ArrayDeque<>();
    private boolean bBusy = false;

    /** Loads a page that blocked the app in a hidden browser view (the phone's Chrome engine: the same connection,
     *  cookies and bot-check handling as opening it yourself), then reads the page's own text from the site.
     *  One page at a time; the site's own files and its bot check load, other companies' scripts are blocked. */
    @PluginMethod
    public void browserFetch(PluginCall call) {
        String url = call.getString("url", "");
        if (!url.startsWith("https://") && (PLAY || !url.startsWith("http://"))) { call.reject("bad address"); return; }
        synchronized (bQueue) {
            if (bQueue.size() >= 2) { call.reject("busy"); return; } // a third waiting page would time out on the app side before its turn; it is asked again on the next refresh instead
            bQueue.add(call);
        }
        getActivity().runOnUiThread(this::bNext);
    }

    private void bNext() {
        final PluginCall call;
        synchronized (bQueue) {
            if (bBusy || bQueue.isEmpty()) return;
            bBusy = true;
            call = bQueue.poll();
        }
        final String url = call.getString("url", "");
        final android.os.Handler h = new android.os.Handler(android.os.Looper.getMainLooper());
        final android.webkit.WebView w;
        try {
            w = new android.webkit.WebView(getContext());
        } catch (Throwable t) {
            bBusy = false;
            call.reject("no browser: " + t);
            return;
        }
        final boolean[] done = {false};
        final String host = Uri.parse(url).getHost() == null ? "" : Uri.parse(url).getHost().toLowerCase(Locale.ROOT).replaceFirst("^www\\.", "");
        final Runnable[] fin = new Runnable[1];
        final String[] got = {""};
        /* SHOWN ONLY WHEN A PERSON IS NEEDED (David, 9 Dec 2026: 'open in browser then immediately pull what it needs for a
           reader view'). For the story you just opened (show=true, never a background refresh): when the site's check
           wants a person (a captcha box) or is still waiting after ~6 s, this same browser is put on screen with a short
           line and Cancel. Once the check passes, the page is read and the overlay goes away, and the story opens in the
           app's reader. The site usually remembers the phone afterwards, so the next story opens without it. */
        final boolean show = Boolean.TRUE.equals(call.getBoolean("show", false));
        final android.view.ViewGroup[] shown = {null};
        final int[] waits = {0};
        fin[0] = () -> {
            if (done[0]) return;
            done[0] = true;
            h.removeCallbacksAndMessages(null);
            try { if (shown[0] != null && shown[0].getParent() != null) ((android.view.ViewGroup) shown[0].getParent()).removeView(shown[0]); } catch (Throwable t) { /* ignore */ }
            try { w.stopLoading(); w.destroy(); } catch (Throwable t) { /* ignore */ }
            JSObject r = new JSObject();
            r.put("text", got[0]);
            call.resolve(r);
            synchronized (bQueue) { bBusy = false; }
            bNext();
        };
        try {
            android.webkit.WebSettings ws = w.getSettings();
            ws.setJavaScriptEnabled(true);
            ws.setDomStorageEnabled(true);
            ws.setLoadsImagesAutomatically(false);
            ws.setBlockNetworkImage(true);
            ws.setMediaPlaybackRequiresUserGesture(true);
            ws.setUserAgentString(chromeUa(getContext()));
            android.webkit.CookieManager.getInstance().setAcceptCookie(true);
            w.layout(0, 0, 1080, 1920);
            // The page gets NO line into the app (Google Play names an added JavaScript interface on unknown pages as a violation):
            // our script leaves the text under a random name in the page, and the app comes to read it.
            final String key = "cy" + Long.toHexString(new java.security.SecureRandom().nextLong());
            final Runnable[] read = new Runnable[1];
            read[0] = () -> {
                if (done[0]) return;
                w.evaluateJavascript("window['" + key + "']||null", v -> {
                    if (done[0]) return;
                    Object t = null;
                    try { if (v != null) t = new org.json.JSONTokener(v).nextValue(); } catch (Throwable e) { /* asked again */ }
                    if (t instanceof String) { got[0] = (String) t; fin[0].run(); }
                    else { h.removeCallbacks(read[0]); h.postDelayed(read[0], 250); }
                });
            };
            // 'human': a check that wants a person (a captcha frame); 'wait': a check still running; else the page is read.
            // The page is fetched again with its cookies; if that comes back short, the page as drawn is taken instead.
            final String grab = "(function(){var t=document.title||'';"
                + "if(document.querySelector('iframe[src*=\\\"captcha-delivery.com\\\"],iframe[src*=\\\"hcaptcha.com\\\"],iframe[src*=\\\"challenges.cloudflare.com\\\"],#px-captcha'))return 'human';"
                + "if(/just a moment|attention required|checking your browser|verify you are human|please wait|one more step|access to this page has been denied/i.test(t))return 'wait';"
                + "fetch(location.href,{credentials:'include'}).then(function(r){return r.ok?r.text():''}).then(function(x){var d=document.documentElement.outerHTML;window['" + key + "']=x&&x.length>d.length/3?x:d},function(){window['" + key + "']=document.documentElement.outerHTML});return 'ok'})()";
            final Runnable[] check = new Runnable[1];
            check[0] = () -> {
                if (done[0]) return;
                w.evaluateJavascript(grab, v -> {
                    if (done[0] || v == null) return;
                    boolean human = v.contains("human"), wait = v.contains("wait");
                    if (PLAY && (human || wait)) { fin[0].run(); return; }
                    if (wait) waits[0]++;
                    if (show && shown[0] == null && (human || waits[0] >= 4)) putOnScreen(w, shown, fin, h);
                    if (human || wait) h.postDelayed(check[0], 1500);
                    else { h.removeCallbacks(read[0]); h.postDelayed(read[0], 100); }
                });
            };
            w.setWebViewClient(new android.webkit.WebViewClient() {
                @Override
                public void onPageFinished(android.webkit.WebView view, String u) {
                    h.removeCallbacks(check[0]);
                    h.postDelayed(check[0], 800);
                }

                /* its engine ended: the page is given up, not the app (store-4) */
                @Override
                public boolean onRenderProcessGone(android.webkit.WebView view, android.webkit.RenderProcessGoneDetail detail) {
                    h.post(fin[0]);
                    return true;
                }

                @Override
                public android.webkit.WebResourceResponse shouldInterceptRequest(android.webkit.WebView view, android.webkit.WebResourceRequest req) {
                    String rh = req.getUrl().getHost() == null ? "" : req.getUrl().getHost().toLowerCase(Locale.ROOT);
                    if (rh.equals(host) || rh.endsWith("." + host) || host.endsWith("." + rh)) return null;
                    if (!PLAY) for (String c : CHECK_HOSTS) if (rh.equals(c) || rh.endsWith("." + c)) return null;
                    return new android.webkit.WebResourceResponse("text/plain", "utf-8", new java.io.ByteArrayInputStream(new byte[0]));
                }
            });
            h.postDelayed(fin[0], 20000);
            w.loadUrl(url);
        } catch (Throwable t) {
            fin[0].run();
        }
    }

    /** Puts the hidden browser on screen over the app: a line saying why, a Cancel button, and the site's check below.
     *  Pictures are turned on (a captcha needs them) and the time limit becomes two minutes. */
    private void putOnScreen(final android.webkit.WebView w, final android.view.ViewGroup[] shown, final Runnable[] fin, final android.os.Handler h) {
        try {
            android.content.Context c = getContext();
            float dp = c.getResources().getDisplayMetrics().density;
            android.widget.LinearLayout box = new android.widget.LinearLayout(c);
            box.setOrientation(android.widget.LinearLayout.VERTICAL);
            box.setBackgroundColor(Color.WHITE);
            box.setFitsSystemWindows(true);
            box.setClickable(true);
            android.widget.LinearLayout bar = new android.widget.LinearLayout(c);
            bar.setOrientation(android.widget.LinearLayout.HORIZONTAL);
            bar.setGravity(android.view.Gravity.CENTER_VERTICAL);
            int pad = (int) (14 * dp);
            bar.setPadding(pad, pad, pad / 2, pad);
            android.widget.TextView tv = new android.widget.TextView(c);
            tv.setText("This site wants to check that you’re a person. Do what it asks, and the story opens in CyPress.");
            tv.setTextColor(0xFF1E1E1E);
            tv.setTextSize(15);
            bar.addView(tv, new android.widget.LinearLayout.LayoutParams(0, android.view.ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
            android.widget.Button no = new android.widget.Button(c);
            no.setText("Cancel");
            no.setOnClickListener(v -> fin[0].run());
            bar.addView(no);
            box.addView(bar, new android.widget.LinearLayout.LayoutParams(android.view.ViewGroup.LayoutParams.MATCH_PARENT, android.view.ViewGroup.LayoutParams.WRAP_CONTENT));
            android.webkit.WebSettings ws = w.getSettings();
            ws.setBlockNetworkImage(false);
            ws.setLoadsImagesAutomatically(true);
            box.addView(w, new android.widget.LinearLayout.LayoutParams(android.view.ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));
            getActivity().addContentView(box, new android.view.ViewGroup.LayoutParams(android.view.ViewGroup.LayoutParams.MATCH_PARENT, android.view.ViewGroup.LayoutParams.MATCH_PARENT));
            shown[0] = box;
            h.removeCallbacks(fin[0]);
            h.postDelayed(fin[0], 120000);
        } catch (Throwable t) { /* stays hidden; the usual time limit still ends it */ }
    }

    private volatile long received = 0;
    private volatile long total = 0;
    private volatile boolean busy = false;

    private File apkFile() {
        File dir = new File(getContext().getCacheDir(), "apk");
        if (!dir.exists()) dir.mkdirs();
        return new File(dir, "cypress-update.apk");
    }

    @Override
    public void load() {
        // tidy up old downloads
        try {
            for (String sub : new String[]{"apk", "share"}) {
                File d = new File(getContext().getCacheDir(), sub);
                File[] fs = d.listFiles();
                if (fs != null) {
                    for (File f : fs) {
                        if (System.currentTimeMillis() - f.lastModified() > 2L * 24 * 3600 * 1000) f.delete();
                    }
                }
            }
        } catch (Exception e) {
            // ignore
        }
    }

    /* RELEASE EXAM, 28 Dec 2026 (store-4): Android runs web pages in a separate engine and may end it at any time, mostly when
       memory is short. With nobody listening it then ends the whole app. guard() listens: the screen is rebuilt and the page is
       told (revived) to go back to the story that was open. Never a loop: a second death inside a minute comes back without that
       story, in case the story is the cause, and a third closes the app. Out of sight nothing is rebuilt - memory is what is
       short - and the next opening goes back to the place. */
    private static long[] deaths = {0, 0};

    /* SECOND EXAM, 29 Dec 2026 (tough-3): more often Android ends the whole app for its memory, and then nothing above runs. When it
       opens such an app again it hands the screen the state it kept; a reader who closed the app gets none. So: a new process with a
       kept state goes back to the story too. Twice inside a minute: the second one starts on the front page, in case the story is the cause. */
    private static boolean alive = false;

    static void restored(Context c, boolean kept) {
        if (alive) return;
        alive = true;
        if (!kept) return;
        android.content.SharedPreferences p = c.getSharedPreferences("cy_ui", Context.MODE_PRIVATE);
        long now = System.currentTimeMillis();
        boolean again = Math.abs(now - p.getLong("restored", 0)) < 60000;
        p.edit().putLong("restored", now).putLong("died", again ? 0 : now).putBoolean("killed", true).commit();
        android.util.Log.w("CyNative", "Android had ended the app" + (again ? ", again" : ""));
    }

    static void guard(final com.getcapacitor.BridgeActivity a) {
        if (a.getBridge() == null) return;
        a.getBridge().addWebViewListener(new com.getcapacitor.WebViewListener() {
            private boolean gone = false;

            @Override
            public boolean onRenderProcessGone(android.webkit.WebView view, android.webkit.RenderProcessGoneDetail detail) {
                if (gone) return true;
                gone = true;
                final long now = android.os.SystemClock.elapsedRealtime();
                final boolean second = deaths[1] > 0 && now - deaths[1] < 60000;
                final boolean third = second && deaths[0] > 0 && now - deaths[0] < 60000;
                deaths[0] = deaths[1];
                deaths[1] = now;
                android.util.Log.w("CyNative", "page engine gone, crashed: " + (Build.VERSION.SDK_INT >= 26 && detail.didCrash()) + (third ? ", closing" : second ? ", again" : ""));
                a.getSharedPreferences("cy_ui", Context.MODE_PRIVATE).edit().putLong("died", second ? 0 : System.currentTimeMillis()).commit();
                // the notification's buttons talk to the page that is gone (does nothing in a build without the extras)
                try { a.stopService(new Intent().setClassName(a, "com.cypress.reader.CyMediaService")); } catch (Throwable t) { /* ignore */ }
                final boolean seen = a.getLifecycle().getCurrentState().isAtLeast(androidx.lifecycle.Lifecycle.State.STARTED);
                new android.os.Handler(android.os.Looper.getMainLooper()).post(() -> {
                    if (a.isFinishing() || a.isDestroyed()) return;
                    if (third || !seen) a.finish(); else a.recreate();
                });
                return true;
            }
        });
    }

    /** Whether this page replaces one Android ended within the last half day. Answers yes once. */
    @PluginMethod
    public void revived(PluginCall call) {
        android.content.SharedPreferences p = getContext().getSharedPreferences("cy_ui", Context.MODE_PRIVATE);
        long ago = System.currentTimeMillis() - p.getLong("died", 0);
        boolean killed = p.getBoolean("killed", false);
        p.edit().remove("died").remove("killed").apply();
        JSObject r = new JSObject();
        r.put("killed", killed);
        r.put("back", ago >= 0 && ago < 12 * 3600000L);
        call.resolve(r);
    }

    /* expert review x19: the page says whether anything is open for Back to close (see MainActivity.pageBack) */
    @PluginMethod
    public void backState(PluginCall call) {
        try {
            android.app.Activity a = getActivity();
            if (a instanceof MainActivity) ((MainActivity) a).pageBack(Boolean.TRUE.equals(call.getBoolean("open", true)));
        } catch (Exception e) {
            // the hook stays on, as before
        }
        call.resolve();
    }

    @PluginMethod
    public void info(PluginCall call) {
        try {
            Context c = getContext();
            PackageInfo pi = c.getPackageManager().getPackageInfo(c.getPackageName(), 0);
            long code = Build.VERSION.SDK_INT >= 28 ? pi.getLongVersionCode() : (long) pi.versionCode;
            boolean can = Build.VERSION.SDK_INT < 26;
            if (!can) try { can = c.getPackageManager().canRequestPackageInstalls(); } catch (SecurityException e) { /* Play build: no install permission, so info() must not throw */ }
            JSObject r = new JSObject();
            r.put("versionCode", code);
            r.put("versionName", pi.versionName);
            // the preview app installs under its own id and follows its own release line (issue 42)
            r.put("appId", c.getPackageName());
            r.put("canInstall", can);
            // the phone's text size setting (1.0 is normal), so the reader can follow it
            r.put("fontScale", (double) c.getResources().getConfiguration().fontScale);
            call.resolve(r);
        } catch (Exception e) {
            call.reject("info failed: " + e.getMessage());
        }
    }

    @PluginMethod
    public void progress(PluginCall call) {
        JSObject r = new JSObject();
        r.put("received", received);
        r.put("total", total);
        r.put("busy", busy);
        call.resolve(r);
    }

    /** Hosts an update may be fetched from: GitHub itself and the two hosts it redirects release files to. */
    private static boolean allowedHost(String h) {
        if (h == null) return false;
        h = h.toLowerCase(Locale.ROOT);
        return h.equals("github.com") || h.equals("objects.githubusercontent.com") || h.equals("release-assets.githubusercontent.com");
    }

    /** https, no credentials, default port, one of the GitHub hosts. */
    private static boolean allowedUrl(String url) {
        try {
            URI u = URI.create(url);
            if (!"https".equalsIgnoreCase(u.getScheme())) return false;
            if (u.getUserInfo() != null) return false;
            if (u.getPort() != -1 && u.getPort() != 443) return false;
            return allowedHost(u.getHost());
        } catch (Throwable t) {
            return false;
        }
    }

    /** The address the page asks for must be a GitHub release file: https://github.com/OWNER/REPO/releases/download/TAG/FILE. */
    private static boolean allowedStart(String url) {
        try {
            if (!allowedUrl(url)) return false;
            URI u = URI.create(url);
            if (!"github.com".equalsIgnoreCase(u.getHost())) return false;
            String path = u.getPath();
            return path != null && path.contains("/releases/download/") && !path.contains("..");
        } catch (Throwable t) {
            return false;
        }
    }

    @PluginMethod
    public void download(final PluginCall call) {
        final String url = call.getString("url");
        if (url == null || !allowedStart(url)) {
            call.reject("Update address not allowed (only GitHub release files can be installed)");
            return;
        }
        if (busy) {
            call.reject("already downloading");
            return;
        }
        busy = true;
        received = 0;
        total = 0;
        new Thread(new Runnable() {
            @Override
            public void run() {
                HttpURLConnection con = null;
                File out = apkFile();
                File part = new File(out.getPath() + ".part");
                boolean done = false;
                try {
                    // Redirects are followed by hand so that every address on the way is checked, not just the first.
                    String cur = url;
                    int hops = 0;
                    while (true) {
                        if (!allowedUrl(cur)) throw new Exception("address not allowed");
                        con = (HttpURLConnection) URI.create(cur).toURL().openConnection();
                        con.setConnectTimeout(15000);
                        con.setReadTimeout(30000);
                        con.setInstanceFollowRedirects(false);
                        con.setRequestProperty("User-Agent", "CyPress");
                        int code = con.getResponseCode();
                        if (code >= 300 && code < 400) {
                            if (++hops > 5) throw new Exception("too many redirects");
                            String loc = con.getHeaderField("Location");
                            con.disconnect();
                            con = null;
                            if (loc == null) throw new Exception("bad redirect");
                            cur = URI.create(cur).resolve(loc).toString();
                            continue;
                        }
                        if (code != 200) throw new Exception("HTTP " + code);
                        break;
                    }
                    total = con.getContentLength();
                    try (InputStream in = con.getInputStream(); OutputStream os = new FileOutputStream(part)) {
                        byte[] buf = new byte[65536];
                        int n;
                        while ((n = in.read(buf)) > 0) {
                            os.write(buf, 0, n);
                            received += n;
                        }
                    }
                    if (total > 0 && received != total) throw new Exception("incomplete download");
                    if (received < 100000) throw new Exception("file too small");
                    if (out.exists()) out.delete();
                    if (!part.renameTo(out)) throw new Exception("could not save the file");
                    done = true;
                    JSObject r = new JSObject();
                    r.put("size", received);
                    call.resolve(r);
                } catch (Exception e) {
                    call.reject("Download failed: " + e.getMessage());
                } finally {
                    busy = false;
                    if (con != null) con.disconnect();
                    if (!done) part.delete();
                }
            }
        }).start();
    }

    // ---------------------------------------------------------------- checking the downloaded update

    @SuppressWarnings("deprecation")
    private static long codeOf(PackageInfo pi) {
        return Build.VERSION.SDK_INT >= 28 ? pi.getLongVersionCode() : (long) pi.versionCode;
    }

    /**
     * The certificates the app is signed with (Android 9 and later): the signers, or for a single-signer app its current
     * key together with any older keys it has rotated from. Null if they cannot be read.
     */
    private static Signature[] signersApi28(PackageInfo pi) {
        SigningInfo si = pi.signingInfo;
        if (si == null) return null;
        Signature[] s = si.hasMultipleSigners() ? si.getApkContentsSigners() : si.getSigningCertificateHistory();
        if (s == null || s.length == 0) s = si.getApkContentsSigners();
        return s;
    }

    @SuppressWarnings("deprecation")
    private static Signature[] signersOf(PackageInfo pi) {
        if (Build.VERSION.SDK_INT >= 28) return signersApi28(pi);
        return pi.signatures;
    }

    /** True when the two sets of certificates have at least one in common. */
    private static boolean overlap(Signature[] a, Signature[] b) {
        if (a == null || b == null) return false;
        for (Signature x : a) {
            for (Signature y : b) {
                if (x.equals(y)) return true;
            }
        }
        return false;
    }

    /** Returns null when the file is a newer build of this same app signed with the same key, otherwise a reason. */
    @SuppressWarnings("deprecation")
    private String problemWithApk(Context c, File f) {
        try {
            PackageManager pm = c.getPackageManager();
            int flags = Build.VERSION.SDK_INT >= 28 ? PackageManager.GET_SIGNING_CERTIFICATES : PackageManager.GET_SIGNATURES;
            PackageInfo theirs = pm.getPackageArchiveInfo(f.getAbsolutePath(), flags);
            if (theirs == null) return "UNREADABLE|The downloaded file could not be read as an app";
            if (!c.getPackageName().equals(theirs.packageName)) return "WRONG_APP|The downloaded file is not CyPress";
            PackageInfo mine = pm.getPackageInfo(c.getPackageName(), flags);
            if (codeOf(theirs) <= codeOf(mine)) return "NOT_NEWER|The downloaded file is not a newer version";
            Signature[] a = signersOf(mine);
            Signature[] b = signersOf(theirs);
            boolean have = a != null && a.length > 0 && b != null && b.length > 0;
            if (have) {
                if (!overlap(a, b)) return "BAD_SIGNATURE|The downloaded file is not signed by the same key as this app";
            } else if (Build.VERSION.SDK_INT >= 28) {
                return "UNVERIFIED|Could not check who signed the downloaded file";
            }
            // Before Android 9 reading the signer of an uninstalled file is unreliable; Android's installer still refuses a different key.
            return null;
        } catch (Throwable t) {
            return "UNVERIFIED|Could not check the downloaded file (" + t.getClass().getSimpleName() + ")";
        }
    }

    @PluginMethod
    public void install(PluginCall call) {
        try {
            Context c = getContext();
            File f = apkFile();
            if (!f.exists()) {
                call.reject("NO_FILE");
                return;
            }
            String problem = problemWithApk(c, f);
            if (problem != null) {
                f.delete();
                int bar = problem.indexOf('|');
                call.reject(bar > 0 ? problem.substring(bar + 1) : problem, bar > 0 ? problem.substring(0, bar) : "BAD_APK");
                return;
            }
            if (Build.VERSION.SDK_INT >= 26 && !c.getPackageManager().canRequestPackageInstalls()) {
                Intent s = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + c.getPackageName()));
                s.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                c.startActivity(s);
                call.reject("NEEDS_PERMISSION");
                return;
            }
            Uri uri = FileProvider.getUriForFile(c, c.getPackageName() + ".cyfiles", f);
            Intent i = new Intent(Intent.ACTION_VIEW);
            i.setDataAndType(uri, "application/vnd.android.package-archive");
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            c.startActivity(i);
            call.resolve();
        } catch (Exception e) {
            call.reject("Install failed: " + e.getMessage());
        }
    }

    @PluginMethod
    public void shareFile(PluginCall call) {
        String step = "reading the request";
        try {
            String name = call.getString("name", "cypress-file");
            String b64 = call.getString("data", "");
            String mime = call.getString("mime", "application/octet-stream");
            if (b64 == null || b64.length() == 0) {
                call.reject("Share failed: no file data reached the app's native side (0 bytes)");
                return;
            }
            step = "decoding the file (" + b64.length() + " characters)";
            byte[] bytes = android.util.Base64.decode(b64, android.util.Base64.DEFAULT);
            step = "writing the file to the cache";
            File dir = new File(getContext().getCacheDir(), "share");
            if (!dir.exists()) dir.mkdirs();
            File f = new File(dir, name.replaceAll("[^A-Za-z0-9._-]", "_"));
            FileOutputStream os = new FileOutputStream(f);
            os.write(bytes);
            os.close();
            step = "making the file shareable (authority " + getContext().getPackageName() + ".cyfiles)";
            Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".cyfiles", f);
            step = "opening the share sheet";
            Intent i = new Intent(Intent.ACTION_SEND);
            i.setType(mime);
            i.putExtra(Intent.EXTRA_STREAM, uri);
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            String shareText = call.getString("text", "");
            if (shareText != null && shareText.length() > 0) {
                // the words (with the story link inside them) travel with the picture
                i.putExtra(Intent.EXTRA_TEXT, shareText);
            }
            String email = call.getString("email", "");
            if (email.length() > 0) {
                i.putExtra(Intent.EXTRA_EMAIL, new String[]{email});
                i.putExtra(Intent.EXTRA_SUBJECT, call.getString("subject", ""));
            }
            Intent ch = Intent.createChooser(i, email.length() > 0 ? "Send to Kindle" : "Save or share");
            ch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(ch);
            call.resolve();
        } catch (Throwable e) {
            // the real reason, with the step that failed, goes back to the app and into the log
            // (Throwable, not Exception: running out of memory on a big file must not leave the call hanging)
            String why = e.getClass().getSimpleName() + ": " + e.getMessage() + " (while " + step + ")";
            android.util.Log.e("CyNative", "shareFile failed " + why, e);
            call.reject("Share failed: " + why);
        }
    }

    /** A backup: Android's own "Save to" screen asks where, and the answer is honest: ok only once the file is written there. */
    @PluginMethod
    public void saveTo(PluginCall call) {
        try {
            byte[] bytes = android.util.Base64.decode(call.getString("data", ""), android.util.Base64.DEFAULT);
            if (bytes.length == 0) { call.reject("no file data"); return; }
            File dir = new File(getContext().getCacheDir(), "share");
            if (!dir.exists()) dir.mkdirs();
            // kept in a file, not in memory: the app may be put aside while the reader picks a folder
            try (FileOutputStream os = new FileOutputStream(new File(dir, "saving"))) { os.write(bytes); }
            call.getData().remove("data");
            Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
            i.addCategory(Intent.CATEGORY_OPENABLE);
            i.setType(call.getString("mime", "application/octet-stream"));
            i.putExtra(Intent.EXTRA_TITLE, call.getString("name", "cypress-file").replaceAll("[^A-Za-z0-9._-]", "_"));
            startActivityForResult(call, i, "savedTo");
        } catch (Throwable e) {
            call.reject("Save failed: " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }
    }

    @com.getcapacitor.annotation.ActivityCallback
    private void savedTo(PluginCall call, androidx.activity.result.ActivityResult r) {
        if (call == null) return;
        final File f = new File(new File(getContext().getCacheDir(), "share"), "saving");
        final Uri to = r.getResultCode() == android.app.Activity.RESULT_OK && r.getData() != null ? r.getData().getData() : null;
        final JSObject o = new JSObject();
        if (to == null) { f.delete(); o.put("ok", false); call.resolve(o); return; } // closed without picking a place
        new Thread(() -> {
            try (InputStream in = new java.io.FileInputStream(f); OutputStream os = getContext().getContentResolver().openOutputStream(to, "wt")) {
                byte[] b = new byte[65536];
                int n;
                while ((n = in.read(b)) > 0) os.write(b, 0, n);
                os.flush();
                o.put("ok", true);
            } catch (Throwable e) {
                call.reject("Save failed: " + e.getClass().getSimpleName() + ": " + e.getMessage());
                return;
            } finally {
                f.delete();
            }
            call.resolve(o);
        }, "cy-save").start();
    }

    @PluginMethod
    public void shareText(PluginCall call) {
        try {
            String title = call.getString("title", "");
            String text = call.getString("text", "");
            String url = call.getString("url", "");
            String body = text;
            if (url.length() > 0) body = (text.length() > 0 ? text + "\n" : "") + url;
            Intent i = new Intent(Intent.ACTION_SEND);
            i.setType("text/plain");
            if (title.length() > 0) i.putExtra(Intent.EXTRA_SUBJECT, title);
            i.putExtra(Intent.EXTRA_TEXT, body);
            Intent ch = Intent.createChooser(i, null);
            ch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(ch);
            call.resolve();
        } catch (Exception e) {
            call.reject("Share failed: " + e.getMessage());
        }
    }

    @PluginMethod
    public void setBars(final PluginCall call) {
        final String color = call.getString("color", "#F3F1EA");
        final boolean light = call.getBoolean("light", true);
        getActivity().runOnUiThread(new Runnable() {
            @Override
            public void run() {
                try {
                    Window w = getActivity().getWindow();
                    int c = Color.parseColor(color);
                    w.getDecorView().setBackgroundColor(c);
                    try {
                        getContext().getSharedPreferences("cy_ui", Context.MODE_PRIVATE).edit().putInt("bars", c).apply();
                        if (getBridge() != null && getBridge().getWebView() != null) {
                            getBridge().getWebView().setBackgroundColor(c);
                        }
                    } catch (Exception e) {
                        // ignore
                    }
                    WindowInsetsControllerCompat ctl = WindowCompat.getInsetsController(w, w.getDecorView());
                    ctl.setAppearanceLightStatusBars(light);
                    ctl.setAppearanceLightNavigationBars(light);
                } catch (Exception e) {
                    // ignore
                }
                call.resolve();
            }
        });
    }
}
