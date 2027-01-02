package com.cypress.reader;

import android.content.Context;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.io.File;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * The optional extras, exposed to the web app as the "CyExtras" plugin.
 * Every method catches everything and rejects with a message; nothing here may crash the app.
 */
@CapacitorPlugin(
    name = "CyExtras",
    permissions = { @Permission(strings = { "android.permission.POST_NOTIFICATIONS" }, alias = "notifications") }
)
public class CyExtrasPlugin extends Plugin {

    @Override
    public void load() {
        CyExtras.plugin = this;
    }

    @Override
    protected void handleOnDestroy() {
        if (CyExtras.plugin == this) CyExtras.plugin = null;
        super.handleOnDestroy();
    }

    /** Called by CyExtras.emit(). */
    void emitEvent(String event, JSObject data, boolean retain) {
        notifyListeners(event, data, retain);
    }

    private static String msg(Throwable t) {
        String m = t.getMessage();
        return t.getClass().getSimpleName() + (m == null ? "" : ": " + m);
    }

    /** Richer touch feedback. Resolves {ok:true} only when this phone's motor supports every effect used; otherwise {ok:false} and the web app buzzes as before. */
    @PluginMethod
    public void haptic(PluginCall call) {
        JSObject r = new JSObject();
        r.put("ok", false);
        try {
            String k = call.getString("k", "soft");
            Vibrator v = (Vibrator) getContext().getSystemService(Context.VIBRATOR_SERVICE);
            if (Build.VERSION.SDK_INT >= 30 && v != null && v.hasVibrator()) {
                int[] ids;
                switch (k) {
                    case "tick": ids = new int[] { VibrationEffect.Composition.PRIMITIVE_TICK }; break;
                    case "deep": ids = new int[] { VibrationEffect.Composition.PRIMITIVE_THUD, VibrationEffect.Composition.PRIMITIVE_THUD }; break;
                    case "mile": ids = new int[] { VibrationEffect.Composition.PRIMITIVE_CLICK, VibrationEffect.Composition.PRIMITIVE_CLICK, VibrationEffect.Composition.PRIMITIVE_THUD }; break;
                    default: ids = new int[] { VibrationEffect.Composition.PRIMITIVE_TICK, VibrationEffect.Composition.PRIMITIVE_LOW_TICK }; break;
                }
                boolean[] ok = v.arePrimitivesSupported(ids);
                boolean all = true;
                for (boolean b : ok) all &= b;
                if (all) {
                    float[] sc = k.equals("deep") ? new float[] { 1f, .6f } : k.equals("mile") ? new float[] { .6f, .6f, 1f } : k.equals("tick") ? new float[] { .4f } : new float[] { .5f, .8f };
                    VibrationEffect.Composition c = VibrationEffect.startComposition();
                    for (int i = 0; i < ids.length; i++) c.addPrimitive(ids[i], sc[i], i == 0 ? 0 : 45);
                    v.vibrate(c.compose());
                    r.put("ok", true);
                }
            }
        } catch (Throwable t) {
            // fall through: the web app buzzes instead
        }
        call.resolve(r);
    }

    @PluginMethod
    public void features(PluginCall call) {
        try {
            call.resolve(CyExtras.obj("{\"features\":[\"share\",\"media\",\"alerts\",\"pack\",\"widget\",\"back\",\"tts\",\"ttsSleep\",\"dsave\",\"dataSaver\",\"haptic\",\"episodes\",\"shsave\",\"wentf\",\"paper\",\"lib\",\"saveto\"]}"));
        } catch (Throwable t) {
            call.reject("features failed: " + msg(t));
        }
    }

    // ---- share target / notification taps

    @PluginMethod
    public void getPendingShare(PluginCall call) {
        try {
            call.resolve(CyExtras.takePendingShare());
        } catch (Throwable t) {
            call.reject("getPendingShare failed: " + msg(t));
        }
    }

    @PluginMethod
    public void getPendingOpen(PluginCall call) {
        try {
            JSObject r = new JSObject();
            String u = CyExtras.takePendingOpen();
            if (u != null) r.put("url", u);
            call.resolve(r);
        } catch (Throwable t) {
            call.reject("getPendingOpen failed: " + msg(t));
        }
    }

    // ---- notifications permission

    private void resolveNotif(PluginCall call) {
        JSObject r = new JSObject();
        // Below Android 13 there is no runtime permission; the user can still switch notifications off in Settings.
        r.put("granted", CyExtras.notificationsEnabled(getContext()));
        call.resolve(r);
    }

    @PluginMethod
    public void notifStatus(PluginCall call) {
        try {
            resolveNotif(call);
        } catch (Throwable t) {
            call.reject("notifStatus failed: " + msg(t));
        }
    }

    @PluginMethod
    public void notifPermission(PluginCall call) {
        try {
            if (Build.VERSION.SDK_INT < 33 || CyExtras.notificationsEnabled(getContext())) {
                resolveNotif(call);
                return;
            }
            requestPermissionForAlias("notifications", call, "notifPermissionResult");
        } catch (Throwable t) {
            call.reject("notifPermission failed: " + msg(t));
        }
    }

    @PermissionCallback
    public void notifPermissionResult(PluginCall call) {
        try {
            JSObject r = new JSObject();
            r.put("granted", CyExtras.notificationsEnabled(getContext()));
            call.resolve(r);
        } catch (Throwable t) {
            call.reject("notifPermission failed: " + msg(t));
        }
    }

    // ---- media (reading aloud)

    @PluginMethod
    public void mediaStart(PluginCall call) {
        try {
            CyMediaService.posMs = call.getData().optLong("pos", -1L);
            CyMediaService.durMs = call.getData().optLong("dur", 0L);
            CyMediaService.rate = (float) call.getData().optDouble("rate", 1.0);
            CyMediaService.canNext = call.getData().optBoolean("next", true);
            CyMediaService.canPrev = call.getData().optBoolean("prev", true);
            CyMediaService.webAudio = call.getData().optBoolean("web", false);
            String title = call.getString("title", "CyPress");
            String sub = call.getString("subtitle", "");
            CyMediaService.start(getContext(), title, sub, true, call.getString("image", ""));
            call.resolve();
        } catch (Throwable t) {
            call.reject("mediaStart failed: " + msg(t));
        }
    }

    @PluginMethod
    public void mediaUpdate(PluginCall call) {
        try {
            CyMediaService.posMs = call.getData().optLong("pos", -1L);
            CyMediaService.durMs = call.getData().optLong("dur", 0L);
            CyMediaService.rate = (float) call.getData().optDouble("rate", 1.0);
            CyMediaService.canNext = call.getData().optBoolean("next", true);
            CyMediaService.canPrev = call.getData().optBoolean("prev", true);
            CyMediaService.webAudio = call.getData().optBoolean("web", false);
            String title = call.getString("title", "CyPress");
            String sub = call.getString("subtitle", "");
            boolean playing = call.getBoolean("playing", true);
            CyMediaService.update(getContext(), title, sub, playing, call.getString("image", ""));
            call.resolve();
        } catch (Throwable t) {
            call.reject("mediaUpdate failed: " + msg(t));
        }
    }

    /** The page's own player was paused by the phone while the app is in the background: play again once other apps are quiet. */
    @PluginMethod
    public void mediaResumeWhenQuiet(PluginCall call) {
        try {
            CyMediaService.resumeWhenQuiet();
            call.resolve();
        } catch (Throwable t) {
            call.reject("mediaResumeWhenQuiet failed: " + msg(t));
        }
    }

    @PluginMethod
    public void mediaStop(PluginCall call) {
        try {
            CyMediaService.stop(getContext());
            call.resolve();
        } catch (Throwable t) {
            call.reject("mediaStop failed: " + msg(t));
        }
    }

    // ---- background sync

    @PluginMethod
    public void bgConfigure(PluginCall call) {
        try {
            Context c = getContext();
            JSONObject in = new JSONObject(call.getData().toString());
            JSONObject cfg = CyExtras.saveConfig(c, in);
            CyExtras.schedule(c, cfg);
            call.resolve();
        } catch (Throwable t) {
            call.reject("bgConfigure failed: " + msg(t));
        }
    }

    /** "Erase everything": stops the hourly job and removes what the phone side keeps (alert words, the
     *  widget's headlines and pictures, page-check tags, the last fetched stories), then redraws the widgets empty. */
    @PluginMethod
    public void wipe(PluginCall call) {
        try {
            Context c = getContext();
            CyExtras.schedule(c, new JSONObject());
            CyEpisodes.dropAll(c);
            for (String n : new String[] { "cypress", "cy_ui", "cy_feedcache" }) c.getSharedPreferences(n, Context.MODE_PRIVATE).edit().clear().commit();
            CyExtras.prefs(c).edit().clear().commit();
            for (String n : new String[] { CyExtras.FILE_ITEMS, CyExtras.FILE_PACK, "bg_seen.json" }) new File(c.getFilesDir(), n).delete();
            File[] cs = c.getCacheDir().listFiles();
            if (cs != null) for (File f : cs) if (f.isFile() && (f.getName().startsWith("cyw_") || f.getName().equals("open-book.epub"))) f.delete();
            // backups that were shared and a downloaded update
            for (String n : new String[] { "share", "apk" }) { File[] in = new File(c.getCacheDir(), n).listFiles(); if (in != null) for (File f : in) f.delete(); }
            // what sites left behind in the hidden browser, and the downloaded voice
            try { android.webkit.CookieManager.getInstance().removeAllCookies(null); } catch (Throwable t) { /* no WebView */ }
            try { android.webkit.WebStorage.getInstance().deleteAllData(); } catch (Throwable t) { /* no WebView */ }
            File[] vs = new File(c.getFilesDir(), "voices").listFiles();
            if (vs != null) for (File f : vs) { File[] in = f.listFiles(); if (in != null) for (File g : in) g.delete(); f.delete(); }
            try { CyWidgets.refreshAll(c); } catch (Throwable t) { /* no widgets placed */ }
            call.resolve();
        } catch (Throwable t) {
            call.reject("wipe failed: " + msg(t));
        }
    }

    /** The phone's own savers: Battery Saver, a metered connection (a hotspot counts) and Data Saver.
     *  The page holds background downloads and heavy effects while they are on. */
    @PluginMethod
    public void deviceState(PluginCall call) {
        JSObject r = new JSObject();
        try {
            Context c = getContext();
            android.os.PowerManager pm = (android.os.PowerManager) c.getSystemService(Context.POWER_SERVICE);
            r.put("muted", CyExtras.prefs(c).getBoolean("did_mute", false));
            r.put("powerSave", pm != null && pm.isPowerSaveMode());
            android.net.ConnectivityManager cm = (android.net.ConnectivityManager) c.getSystemService(Context.CONNECTIVITY_SERVICE);
            r.put("metered", cm != null && cm.isActiveNetworkMetered());
            // expert review x6: TalkBack (or any touch-exploration reader) is on - the page keeps an Undo up longer
            android.view.accessibility.AccessibilityManager am = (android.view.accessibility.AccessibilityManager) c.getSystemService(Context.ACCESSIBILITY_SERVICE);
            r.put("reader", am != null && am.isEnabled() && am.isTouchExplorationEnabled());
            // a switch or a voice in place of touch: the page shows a visible menu button on each story. Only these services count, never a password manager
            boolean ctl = false;
            String on = android.provider.Settings.Secure.getString(c.getContentResolver(), "enabled_accessibility_services");
            if (on != null) { String l = on.toLowerCase(java.util.Locale.ROOT); ctl = l.contains("switchaccess") || l.contains("voiceaccess") || l.contains("universalswitch"); }
            r.put("control", ctl);
            // Android's own "Time to take action": how long a message with a button stays
            r.put("hold", am != null && Build.VERSION.SDK_INT >= 29 ? am.getRecommendedTimeoutMillis(6000,
                android.view.accessibility.AccessibilityManager.FLAG_CONTENT_CONTROLS | android.view.accessibility.AccessibilityManager.FLAG_CONTENT_TEXT) : 0);
            android.view.accessibility.CaptioningManager cap = (android.view.accessibility.CaptioningManager) c.getSystemService(Context.CAPTIONING_SERVICE);
            r.put("captions", cap != null && cap.isEnabled());
            r.put("dataSaver", cm != null && Build.VERSION.SDK_INT >= 24
                && cm.getRestrictBackgroundStatus() == android.net.ConnectivityManager.RESTRICT_BACKGROUND_STATUS_ENABLED);
            // Wi-Fi or a cable: the WebView often leaves connection.type empty, so the page asks here
            android.net.Network an = cm != null && Build.VERSION.SDK_INT >= 23 ? cm.getActiveNetwork() : null;
            android.net.NetworkCapabilities nc = an == null ? null : cm.getNetworkCapabilities(an);
            r.put("wifi", nc != null && (nc.hasTransport(android.net.NetworkCapabilities.TRANSPORT_WIFI)
                || nc.hasTransport(android.net.NetworkCapabilities.TRANSPORT_ETHERNET)));
        } catch (Throwable t) {
            // leave whatever was filled in
        }
        call.resolve(r);
    }

    @PluginMethod
    public void bgItems(PluginCall call) {
        try {
            int limit = call.getInt("limit", 100);
            if (limit < 1) limit = 1;
            String s = CyExtras.readFile(new File(getContext().getFilesDir(), CyExtras.FILE_ITEMS));
            JSONArray src = s == null ? new JSONArray() : new JSONArray(s);
            JSONArray out = new JSONArray();
            for (int i = 0; i < src.length() && i < limit; i++) out.put(src.get(i));
            JSONObject o = new JSONObject();
            o.put("items", out);
            call.resolve(CyExtras.obj(o.toString()));
        } catch (Throwable t) {
            call.reject("bgItems failed: " + msg(t));
        }
    }

    @PluginMethod
    public void packGet(PluginCall call) {
        try {
            String s = CyExtras.readFile(new File(getContext().getFilesDir(), CyExtras.FILE_PACK));
            if (s == null) s = "{\"date\":\"\",\"items\":[]}";
            call.resolve(CyExtras.obj(s));
        } catch (Throwable t) {
            call.reject("packGet failed: " + msg(t));
        }
    }

    /** The library in one small file: the only thing Android's own backup may take along (scripts/prepare_android.py). */
    @PluginMethod
    public void libPut(PluginCall call) {
        try {
            File d = new File(getContext().getFilesDir(), "library");
            d.mkdirs();
            CyExtras.writeFile(new File(d, "library.json"), call.getString("t", ""));
            call.resolve();
        } catch (Throwable t) {
            call.reject("libPut failed: " + msg(t));
        }
    }

    @PluginMethod
    public void libGet(PluginCall call) {
        JSObject r = new JSObject();
        String s = CyExtras.readFile(new File(getContext().getFilesDir(), "library/library.json"));
        if (s != null) r.put("t", s);
        call.resolve(r);
    }

    /** The morning paper made at night (CyPaper): what is in it and where its files are; empty when there is none. */
    @PluginMethod
    public void paperGet(PluginCall call) {
        try {
            call.resolve(CyExtras.obj(CyPaper.forApp(getContext()).toString()));
        } catch (Throwable t) {
            call.reject("paperGet failed: " + msg(t));
        }
    }

    /** Podcast episodes kept on the phone (CyEpisodes): save one, remove one, and what is there. */
    @PluginMethod
    public void epSave(PluginCall call) {
        String link = call.getString("link", ""), url = call.getString("url", "");
        if (link.length() == 0 || !url.startsWith("http")) { call.reject("epSave: no address"); return; }
        try { CyEpisodes.save(getContext(), link, url, Boolean.TRUE.equals(call.getBoolean("any", false))); call.resolve(); }
        catch (Throwable t) { call.reject("epSave failed: " + msg(t)); }
    }

    @PluginMethod
    public void epDrop(PluginCall call) {
        try { CyEpisodes.drop(getContext(), call.getString("link", "")); call.resolve(); }
        catch (Throwable t) { call.reject("epDrop failed: " + msg(t)); }
    }

    @PluginMethod
    public void epList(PluginCall call) {
        try { JSObject r = new JSObject(); r.put("list", CyEpisodes.list(getContext())); call.resolve(r); }
        catch (Throwable t) { call.reject("epList failed: " + msg(t)); }
    }

    @PluginMethod
    public void bgRunNow(PluginCall call) {
        try {
            CyExtras.runNow(getContext());
            call.resolve();
        } catch (Throwable t) {
            call.reject("bgRunNow failed: " + msg(t));
        }
    }

    @PluginMethod
    public void alertsTest(PluginCall call) {
        try {
            boolean shown = CyExtras.post(getContext(), CyExtras.CH_ALERTS, 7390,
                "CyPress alerts are working", "You will see matching headlines like this one.", null, null, false);
            JSObject r = new JSObject();
            r.put("shown", shown);
            call.resolve(r);
        } catch (Throwable t) {
            call.reject("alertsTest failed: " + msg(t));
        }
    }

    // ---- widget

    // B48: the widget's save button stashes a link; the app picks it up and saves the story
    @PluginMethod
    public void widgetSaved(PluginCall call) {
        try {
            Context c = getContext();
            android.content.SharedPreferences p = c.getSharedPreferences("cypress", Context.MODE_PRIVATE);
            // the Top Story's Save button queues links, one per line: hand over the oldest, keep the rest
            String q = p.getString("widget_save", null), link = null;
            if (q != null) {
                int nl = q.indexOf('\n');
                link = nl < 0 ? q : q.substring(0, nl);
                if (nl < 0) p.edit().remove("widget_save").apply();
                else p.edit().putString("widget_save", q.substring(nl + 1)).apply();
                if (link.length() == 0) link = null;
            }
            call.resolve(CyExtras.obj("{\"link\":\"" + (link == null ? "" : link.replace("\\", "\\\\").replace("\"", "\\\"")) + "\"}"));
        } catch (Throwable t) {
            call.reject("widgetSaved failed: " + msg(t));
        }
    }

    /** Links saved from the phone's share list while the app was closed: {items:[{u,t}]}, handed over once. */
    @PluginMethod
    public void shareSaved(PluginCall call) {
        try {
            String q;
            synchronized (CySaveActivity.class) {
                android.content.SharedPreferences p = CyExtras.prefs(getContext());
                q = p.getString("share_save", "[]");
                p.edit().remove("share_save").apply();
            }
            call.resolve(CyExtras.obj("{\"items\":" + q + "}"));
        } catch (Throwable t) {
            call.reject("shareSaved failed: " + msg(t));
        }
    }

    @PluginMethod
    public void widgetUpdate(PluginCall call) {
        try {
            Context c = getContext();
            JSONObject in = new JSONObject(call.getData().toString());
            JSONArray h = in.optJSONArray("headlines");
            CyExtras.saveHeadlines(c, h == null ? new JSONArray() : h);
            CyWidgets.saveMeta(c, in.has("edition") ? in.optString("edition", "") : null, in.optJSONArray("breaking"));
            if (in.has("theme")) CyWidgets.saveTheme(c, in.optJSONObject("theme")); // null = the widgets' own look
            if (in.has("daily")) CyWidgets.saveDaily(c, in.optJSONObject("daily"));
            CyExtras.updateWidgets(c);
            call.resolve();
        } catch (Throwable t) {
            call.reject("widgetUpdate failed: " + msg(t));
        }
    }

    /** For the device test: fetch the pictures, then draw every widget and hand the pictures back. */
    @PluginMethod
    public void widgetProbe(final PluginCall call) {
        try {
            final Context c = getContext();
            CyWidgetProvider.fetchImages(c, CyExtras.readHeadlines(c));
            getActivity().runOnUiThread(() -> {
                try {
                    call.resolve(CyExtras.obj(CyWidgets.probe(c, Boolean.TRUE.equals(call.getBoolean("night", false))).toString()));
                } catch (Throwable t) {
                    call.reject("widgetProbe failed: " + msg(t));
                }
            });
        } catch (Throwable t) {
            call.reject("widgetProbe failed: " + msg(t));
        }
    }

    // ---- text to speech (the web view has no speechSynthesis of its own)

    @PluginMethod
    public void ttsVoices(PluginCall call) {
        try {
            call.resolve(CyTts.get(getContext()).voices());
        } catch (Throwable t) {
            call.reject("ttsVoices failed: " + msg(t));
        }
    }

    /** Natural voice size: {tier?: "phone"|"compact"|"full"} sets it; resolves the state, or {} in an app without it. */
    @PluginMethod
    public void ttsNeural(PluginCall call) {
        try {
            CyTts.Neural n = CyTts.get(getContext()).neural();
            if (n == null) {
                call.resolve(new JSObject());
                return;
            }
            String t = call.getString("tier");
            if (t != null) n.tier(t);
            call.resolve(n.info());
        } catch (Throwable t) {
            call.reject("ttsNeural failed: " + msg(t));
        }
    }

    /** Charging-time audio (David, 30 Nov 2026): the natural voice makes the opening of each new story ahead of time. */
    @PluginMethod
    public void ttsWarm(PluginCall call) {
        try {
            CyTts.Neural n = CyTts.get(getContext()).neural();
            JSObject o = new JSObject();
            o.put("queued", n == null || !n.ready() ? 0 : n.warm(call.getString("voice"), call.getFloat("rate", 1f), call.getArray("texts", new com.getcapacitor.JSArray())));
            call.resolve(o);
        } catch (Throwable t) {
            call.reject("ttsWarm failed: " + msg(t));
        }
    }

    @PluginMethod
    public void ttsSleepAt(PluginCall call) {
        try {
            long stopAt = call.getData().optLong("stopAt", 0L);
            CyTts.get(getContext()).sleepAt(stopAt);
            call.resolve();
        } catch (Throwable t) {
            call.reject("ttsSleepAt failed: " + msg(t));
        }
    }

    @PluginMethod
    public void ttsSpeak(PluginCall call) {
        try {
            String id = call.getString("id", "");
            String text = call.getString("text", "");
            float rate = (float) call.getData().optDouble("rate", 1.0);
            float pitch = call.getFloat("pitch", 1f);
            float volume = call.getFloat("volume", 1f);
            String voice = call.getString("voice", "");
            boolean add = call.getBoolean("add", false);
            // optional sleep deadline, epoch milliseconds; 0 or missing means none
            long stopAt = call.getData().optLong("stopAt", 0L);
            CyText.userWords(call.getString("words")); // "Fix how words are said": both voices read through CyText
            CyTts.get(getContext()).speak(id, text, rate, pitch, volume, voice, add, stopAt, call.getInt("pause", 0));
            call.resolve();
        } catch (Throwable t) {
            call.reject("ttsSpeak failed: " + msg(t));
        }
    }

    @PluginMethod
    public void ttsStop(PluginCall call) {
        try {
            CyTts.get(getContext()).stop();
            call.resolve();
        } catch (Throwable t) {
            call.reject("ttsStop failed: " + msg(t));
        }
    }
}
