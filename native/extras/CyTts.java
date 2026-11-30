package com.cypress.reader;

import android.content.Context;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import android.util.Log;
import com.getcapacitor.JSObject;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Text to speech for the web app, using the phone's own engine. The web view in this app has no
 * speechSynthesis, so a small shim in the page calls these methods and gets start, word and end events back.
 * Everything here catches everything: a broken speech engine must never crash the app.
 */
final class CyTts {
    private static final String TAG = "CyTts";
    private static CyTts inst;

    static synchronized CyTts get(Context c) {
        if (inst == null) inst = new CyTts(c.getApplicationContext());
        return inst;
    }

    /** The instance if one was ever created, otherwise null (never starts an engine). */
    static synchronized CyTts existing() {
        return inst;
    }

    /** Optional on-device neural voice (CyNeural). Only the voices test build includes it; otherwise null. */
    interface Neural {
        boolean ready();
        void voice(JSONArray arr) throws Exception;
        void fetch();
        com.getcapacitor.JSObject info();
        void tier(String t);
        void speak(String id, String voice, String text, float rate, float pitch, float volume, int pauseMs, boolean add);
        void stop();
        /** Speaks nothing: makes the audio for these texts ahead of time and keeps it, so reading them later starts at once. */
        int warm(String voice, float rate, org.json.JSONArray texts);
    }

    static final String NEURAL_ID = "neural:kokoro-en"; // plus ":<speaker>" for the other voices in the same download
    private Neural neural;
    private boolean neuralTried = false;

    synchronized Neural neural() {
        if (!neuralTried) {
            neuralTried = true;
            try {
                neural = (Neural) Class.forName("com.cypress.reader.CyNeural").getDeclaredConstructor(Context.class).newInstance(appCtx);
            } catch (ClassNotFoundException e) {
                neural = null; // the normal app: no neural voice
            } catch (Throwable t) {
                Log.w(TAG, "neural voice unavailable: " + t);
            }
        }
        return neural;
    }

    private static final class Job {
        String id;
        String text;
        float rate = 1f, pitch = 1f, volume = 1f;
        String voice;
        int remaining = 0;
        int pauseMs = 0;
        Job(String id, String text) {
            this.id = id;
            this.text = text;
        }
    }

    /** One piece of a job. */
    private static final class Piece {
        final String uid;
        final Job job;
        final int offset, base;
        final int[][] map; // positions in the rewritten text -> the text the page sent (null = not rewritten)
        Piece(String uid, Job job, int offset, int base, int[][] map) {
            this.uid = uid;
            this.job = job;
            this.offset = offset;
            this.base = base;
            this.map = map;
        }
        int pos(int i) {
            return offset + (map == null ? base + i : CyText.at(map, base + i));
        }
    }

    private final Object lock = new Object();
    private final Object initLock = new Object();
    private final Context appCtx;
    private volatile TextToSpeech tts;
    private volatile boolean ready = false, failed = false;
    private int gen = 0;
    private int seq = 0;
    /** Installed voices, read once when the engine starts instead of on every call. */
    private volatile Map<String, Voice> voiceByName = new HashMap<>();
    private volatile List<Voice> voiceList = new ArrayList<>();
    /** What the engine is currently set to, so unchanged settings are not sent again. */
    private float lastRate = -1f, lastPitch = -1f;
    private String lastVoice = null;
    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private Runnable sleepTask = null;
    private static final class Wait {
        final Runnable run, fail;
        Wait(Runnable run, Runnable fail) {
            this.run = run;
            this.fail = fail;
        }
    }
    private final List<Wait> waiting = new ArrayList<>();
    private final List<Piece> pieces = new ArrayList<>();

    private CyTts(Context c) {
        appCtx = c;
        create();
    }

    /** (Re)creates the engine. The init callback waits for this method to finish assigning it. */
    private void create() {
        synchronized (lock) {
            ready = false;
            failed = false;
        }
        try {
            synchronized (initLock) {
                tts = new TextToSpeech(appCtx, status -> onEngineInit(status));
            }
        } catch (Throwable t) {
            Log.w(TAG, "init failed: " + t);
            engineFailed();
        }
    }

    private void onEngineInit(int status) {
        TextToSpeech t;
        synchronized (initLock) {
            t = tts; // waits until create() has assigned it
        }
        boolean ok = status == TextToSpeech.SUCCESS && t != null;
        if (ok) {
            try {
                t.setOnUtteranceProgressListener(listener); // before anything can be spoken
            } catch (Throwable e) {
                Log.w(TAG, "listener failed: " + e);
                ok = false;
            }
        }
        if (!ok) {
            engineFailed();
            return;
        }
        refreshVoices(t);
        try {
            boundEngine = t.getDefaultEngine();
        } catch (Throwable e) {
            boundEngine = null;
        }
        List<Wait> run;
        synchronized (lock) {
            ready = true;
            failed = false;
            lastRate = -1f;
            lastPitch = -1f;
            lastVoice = null;
            run = new ArrayList<>(waiting);
            waiting.clear();
        }
        for (Wait w : run) {
            try {
                w.run.run();
            } catch (Throwable e) {
                Log.w(TAG, "queued call failed: " + e);
            }
        }
    }

    private void engineFailed() {
        List<Wait> run;
        synchronized (lock) {
            ready = false;
            failed = true;
            run = new ArrayList<>(waiting);
            waiting.clear();
        }
        try {
            TextToSpeech t = tts;
            if (t != null) t.shutdown();
        } catch (Throwable e) {
            // ignore
        }
        tts = null;
        for (Wait w : run) {
            try {
                if (w.fail != null) w.fail.run();
            } catch (Throwable e) {
                Log.w(TAG, "fail callback: " + e);
            }
        }
    }

    /** Reads the engine's voices into the cache. Never throws. */
    private void refreshVoices(TextToSpeech t) {
        try {
            Map<String, Voice> m = new HashMap<>();
            List<Voice> l = new ArrayList<>();
            Set<Voice> vs = t == null ? null : t.getVoices();
            if (vs != null) {
                for (Voice v : vs) {
                    if (v == null || v.getName() == null) continue;
                    m.put(v.getName(), v);
                    l.add(v);
                }
            }
            voiceByName = m;
            voiceList = l;
            String lb = "";
            if (t != null) for (TextToSpeech.EngineInfo e : t.getEngines())
                if (e.name != null && e.name.equals(t.getDefaultEngine()) && e.label != null) lb = e.label.replace("Speech Services by ", "");
            engineLabel = lb;
        } catch (Throwable e) {
            Log.w(TAG, "voice list failed: " + e);
        }
    }

    /** Drops a dead engine and starts a new one. */
    private void restart() {
        try {
            TextToSpeech t = tts;
            if (t != null) t.shutdown();
        } catch (Throwable e) {
            // ignore
        }
        tts = null;
        create();
    }

    boolean isFailed() {
        return failed;
    }

    /** Run now if the engine is ready, later if it is still starting, and start a new engine if the last one failed. */
    private void whenReady(Runnable r, Runnable onFail) {
        boolean now = false, again = false;
        synchronized (lock) {
            if (failed) {
                again = true;
            } else if (ready) {
                now = true;
            } else {
                waiting.add(new Wait(r, onFail));
                return;
            }
        }
        if (now) {
            r.run();
        } else if (again) {
            synchronized (lock) {
                waiting.add(new Wait(r, onFail));
            }
            restart();
        }
    }

    // ---------------------------------------------------------------- voices

    /** Returns {"voices":[...],"ready":bool}. Empty while the engine is still starting. */
    JSObject voices() {
        JSObject out = new JSObject();
        JSONArray arr = new JSONArray();
        boolean rdy;
        synchronized (lock) {
            rdy = ready;
        }
        // The phone's default speech app was changed (e.g. to Google) while CyPress stayed in memory, or the old one
        // died: the engine we hold lists nothing. Start one for the current default; the page asks again shortly.
        try {
            String def = android.provider.Settings.Secure.getString(appCtx.getContentResolver(), "tts_default_synth");
            boolean moved = rdy && def != null && !def.isEmpty() && !def.equals(boundEngine);
            if ((failed || moved || (rdy && voiceList.isEmpty())) && System.currentTimeMillis() - lastRebind > 8000) {
                lastRebind = System.currentTimeMillis();
                restart();
                rdy = false;
            }
        } catch (Throwable e) {
            Log.w(TAG, "engine check failed: " + e);
        }
        try {
            if (rdy && tts != null) {
                if (voiceList.isEmpty()) refreshVoices(tts); // the engine had none at start-up; ask again
                {
                    List<Voice> list = voiceList;
                    HashMap<String, Integer> seen = new HashMap<>(); // same-looking names get 2, 3...
                    for (Voice v : list) {
                        if (v == null || v.getLocale() == null) continue;
                        if (v.getFeatures() != null && v.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) continue;
                        JSONObject o = new JSONObject();
                        o.put("id", v.getName());
                        String q = (v.getQuality() >= Voice.QUALITY_HIGH ? " ★" : "") + (v.isNetworkConnectionRequired() ? " (online)" : "");
                        String nm = v.getLocale().getDisplayName() + " · " + shortName(v.getName());
                        Integer k = seen.get(nm);
                        seen.put(nm, k == null ? 1 : k + 1);
                        o.put("name", nm + (k == null ? "" : " " + (k + 1)) + q);
                        o.put("lang", v.getLocale().toLanguageTag());
                        o.put("local", !v.isNetworkConnectionRequired());
                        o.put("q", v.getQuality());
                        arr.put(o);
                    }
                }
            }
            Neural n = neural();
            if (n != null) n.voice(arr);
            out.put("voices", arr);
            out.put("ready", rdy);
            out.put("failed", failed);
        } catch (Throwable t) {
            Log.w(TAG, "voices failed: " + t);
        }
        return out;
    }

    /** The phone's speech app ("Google", "Samsung TTS"), so its voices say whose they are. */
    private volatile String engineLabel = "";
    /** The speech app this engine was started for, and when it was last restarted for a change. */
    private volatile String boundEngine;
    private long lastRebind;

    private String shortName(String n) {
        if (n == null) return "";
        int i = n.indexOf("-x-");
        int c = n.indexOf(':');
        if (i < 0 && c > 0) { // "elevenlabs:SkAdNM8i..." is a code, not a name: show the app's name instead
            String e = n.substring(0, c);
            return (e.equalsIgnoreCase("elevenlabs") ? "ElevenLabs" : Character.toUpperCase(e.charAt(0)) + e.substring(1)) + " voice";
        }
        String s = i >= 0 ? n.substring(i + 3) : n;
        s = s.replace("-local", "").replace("-network", "");
        return engineLabel.isEmpty() ? s : engineLabel + " " + s;
    }

    // ---------------------------------------------------------------- speaking

    /**
     * add = false starts a new reading (anything still playing is replaced); add = true queues this text
     * behind what is already playing, so a whole story can be handed over at once and carry on with the app asleep.
     */
    void speak(String id, String text, float rate, float pitch, float volume, String voice, boolean add, long stopAt, int pauseMs) {
        if (!add) cancelSleep(); // a new reading drops the old sleep deadline
        if (stopAt > 0) scheduleSleep(stopAt);
        Job job = new Job(id, text == null ? "" : text);
        job.rate = clamp(rate, .3f, 3f);
        job.pitch = clamp(pitch, .5f, 2f);
        job.volume = clamp(volume, 0f, 1f);
        job.voice = voice;
        job.pauseMs = Math.max(0, Math.min(2000, pauseMs));
        Neural n = voice != null && voice.startsWith(NEURAL_ID) ? neural() : null;
        if (n != null && n.ready()) {
            synchronized (lock) {
                if (!add) ++gen;
            }
            if (!add) stopSystem();
            n.speak(id, voice, job.text, job.rate, job.pitch, job.volume, job.pauseMs, add);
            return;
        }
        if (n != null) {
            n.fetch(); // first use: download on Wi-Fi, the phone's voice reads meanwhile
            job.voice = null;
        }
        if (!add && neural != null) neural.stop();
        final int g;
        synchronized (lock) {
            g = add ? gen : ++gen;
        }
        whenReady(() -> start(job, g, false, add), () -> emit("ttsError", id, "engine"));
    }

    private static float clamp(float v, float lo, float hi) {
        return v != v ? 1f : Math.max(lo, Math.min(hi, v));
    }

    private boolean stale(int g) {
        synchronized (lock) {
            return g != gen;
        }
    }

    private void start(Job job, int g, boolean retried, boolean add) {
        try {
            if (stale(g)) return;
            TextToSpeech t = tts;
            if (t == null) {
                emit("ttsError", job.id, "engine");
                return;
            }
            // Speak the trimmed text, but report word positions in the text the page sent.
            int lead = 0;
            while (lead < job.text.length() && Character.isWhitespace(job.text.charAt(lead))) lead++;
            String text = job.text.substring(lead).trim();
            if (text.isEmpty()) {
                emit("ttsEnd", job.id, null);
                return;
            }
            if (job.rate != lastRate) {
                t.setSpeechRate(job.rate);
                lastRate = job.rate;
            }
            if (job.pitch != lastPitch) {
                t.setPitch(job.pitch);
                lastPitch = job.pitch;
            }
            String wantVoice = job.voice == null ? "" : job.voice;
            if (!wantVoice.equals(lastVoice)) {
                boolean voiceSet = false;
                if (!wantVoice.isEmpty()) {
                    try {
                        Voice v = voiceByName.get(wantVoice);
                        if (v == null && voiceList.isEmpty()) {
                            refreshVoices(t);
                            v = voiceByName.get(wantVoice);
                        }
                        if (v != null) voiceSet = t.setVoice(v) == TextToSpeech.SUCCESS;
                    } catch (Throwable e) {
                        Log.w(TAG, "setVoice failed: " + e);
                    }
                }
                if (!voiceSet) {
                    try {
                        t.setLanguage(Locale.getDefault());
                    } catch (Throwable e) {
                        Log.w(TAG, "setLanguage failed: " + e);
                    }
                }
                // an unknown voice is tried again next time (the list may not have been ready)
                if (voiceSet || wantVoice.isEmpty()) lastVoice = wantVoice;
                else lastVoice = null;
            }
            int max = 3500;
            try {
                max = Math.max(500, Math.min(3500, TextToSpeech.getMaxSpeechInputLength() - 200));
            } catch (Throwable e) {
                // keep the default
            }
            // English phone voices get the natural voice's reading rules (Gov. -> Governor, Memphis, Tenn.)
            String said = text;
            int[][] map = null;
            try {
                Voice cv = t.getVoice();
                if ("en".equals((cv != null ? cv.getLocale() : Locale.getDefault()).getLanguage())) {
                    String r = CyText.phone(text);
                    if (!r.equals(text) && !r.trim().isEmpty() && (map = CyText.align(text, r)) != null) said = r;
                }
            } catch (Throwable e) {
                Log.w(TAG, "reading rules: " + e);
                map = null;
            }
            List<int[]> spans = split(said, max);
            int run;
            synchronized (lock) {
                if (!add) pieces.clear();
                job.remaining = spans.size();
                run = ++seq;
            }
            // a short silence before this piece of text (paragraph / heading breaks); only between pieces, never first
            if (add && job.pauseMs > 0) {
                try {
                    t.playSilentUtterance(job.pauseMs, TextToSpeech.QUEUE_ADD, job.id + "@" + run + "#p");
                } catch (Throwable e) {
                    Log.w(TAG, "pause failed: " + e);
                }
            }
            for (int i = 0; i < spans.size(); i++) {
                if (stale(g)) return;
                int[] sp = spans.get(i);
                String uid = job.id + "@" + run + "#" + i;
                Piece p = new Piece(uid, job, lead, sp[0], map);
                synchronized (lock) {
                    pieces.add(p);
                }
                Bundle b = new Bundle();
                b.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, job.volume);
                int r = t.speak(said.substring(sp[0], sp[1]), (i == 0 && !add) ? TextToSpeech.QUEUE_FLUSH : TextToSpeech.QUEUE_ADD, b, uid);
                if (r != TextToSpeech.SUCCESS) {
                    try {
                        t.stop();
                    } catch (Throwable e) {
                        // ignore
                    }
                    synchronized (lock) {
                        pieces.clear();
                        job.remaining = 0;
                    }
                    if (!retried && i == 0 && !add) {
                        // the engine may have died (for example after an update): start a new one and try once more
                        final int g2;
                        synchronized (lock) {
                            g2 = ++gen;
                        }
                        restart();
                        whenReady(() -> start(job, g2, true, false), () -> emit("ttsError", job.id, "engine"));
                    } else {
                        emit("ttsError", job.id, "speak");
                    }
                    return;
                }
            }
        } catch (Throwable e) {
            Log.w(TAG, "start failed: " + e);
            emit("ttsError", job.id, "speak");
        }
    }

    /** Split at sentence ends, or at spaces, so no piece is longer than max. Returns [start,end) pairs. */
    static List<int[]> split(String text, int max) {
        List<int[]> out = new ArrayList<>();
        int n = text.length(), i = 0;
        while (i < n) {
            int end = Math.min(n, i + max);
            if (end < n) {
                int cut = -1;
                for (int k = end; k > i + max / 2; k--) {
                    char c = text.charAt(k - 1);
                    if (c == '.' || c == '!' || c == '?' || c == '\n') {
                        cut = k;
                        break;
                    }
                }
                if (cut < 0) {
                    for (int k = end; k > i + max / 2; k--) {
                        if (Character.isWhitespace(text.charAt(k - 1))) {
                            cut = k;
                            break;
                        }
                    }
                }
                if (cut > 0) end = cut;
            }
            out.add(new int[] { i, end });
            i = end;
        }
        return out;
    }

    // ---------------------------------------------------------------- sleep deadline

    /** Stops speaking at the given time (epoch milliseconds) and tells the page with a "ttsSleep" event. */
    private void scheduleSleep(final long stopAt) {
        long delay = stopAt - System.currentTimeMillis();
        if (delay <= 0) return; // already past: the page's own timer has dealt with it
        Runnable r = new Runnable() {
            @Override
            public void run() {
                synchronized (lock) {
                    sleepTask = null;
                }
                try {
                    stop();
                    JSObject o = new JSObject();
                    o.put("at", stopAt);
                    CyExtras.emit("ttsSleep", o, false);
                    CyMediaService.stop(appCtx);
                } catch (Throwable t) {
                    Log.w(TAG, "sleep stop failed: " + t);
                }
            }
        };
        synchronized (lock) {
            if (sleepTask != null) mainHandler.removeCallbacks(sleepTask);
            sleepTask = r;
        }
        mainHandler.postDelayed(r, delay);
    }

    /** B86: the page sets or clears the stop time on its own (0 clears it), without sending any text. */
    void sleepAt(long stopAt) {
        if (stopAt > 0) scheduleSleep(stopAt);
        else cancelSleep();
    }

    private void cancelSleep() {
        synchronized (lock) {
            if (sleepTask != null) {
                mainHandler.removeCallbacks(sleepTask);
                sleepTask = null;
            }
        }
    }

    void stop() {
        cancelSleep();
        synchronized (lock) {
            gen++;
            waiting.clear();
            pieces.clear();
        }
        if (neural != null) neural.stop();
        stopSystem();
    }

    private void stopSystem() {
        try {
            TextToSpeech t = tts;
            if (t != null && ready) t.stop();
        } catch (Throwable t) {
            Log.w(TAG, "stop failed: " + t);
        }
    }

    static void emitEvent(String event, String id, String extra) {
        CyTts i = existing();
        if (i != null) i.emit(event, id, extra);
    }

    static void emitRange(String id, int start, int end) {
        try {
            JSObject o = new JSObject();
            o.put("id", id);
            o.put("start", start);
            o.put("end", end);
            o.put("ts", System.currentTimeMillis());
            CyExtras.emit("ttsBoundary", o, false);
        } catch (Throwable t) {
            Log.w(TAG, "emitRange failed: " + t);
        }
    }

    // ---------------------------------------------------------------- events back to the page

    private Piece find(String uid) {
        synchronized (lock) {
            for (Piece p : pieces) if (p.uid.equals(uid)) return p;
        }
        return null;
    }

    private void emit(String event, String id, String extra) {
        try {
            JSObject o = new JSObject();
            o.put("id", id);
            if (extra != null) o.put("error", extra);
            o.put("ts", System.currentTimeMillis());
            CyExtras.emit(event, o, false);
        } catch (Throwable t) {
            Log.w(TAG, "emit failed: " + t);
        }
    }

    private final UtteranceProgressListener listener = new UtteranceProgressListener() {
        @Override
        public void onStart(String uid) {
            try {
                Piece p = find(uid);
                if (p != null && uid.endsWith("#0")) emit("ttsStart", p.job.id, null);
            } catch (Throwable t) {
                Log.w(TAG, "onStart: " + t);
            }
        }

        @Override
        public void onDone(String uid) {
            try {
                Piece p = find(uid);
                if (p == null) return;
                boolean last;
                synchronized (lock) {
                    p.job.remaining--;
                    last = p.job.remaining <= 0;
                    pieces.remove(p);
                }
                if (last) emit("ttsEnd", p.job.id, null);
            } catch (Throwable t) {
                Log.w(TAG, "onDone: " + t);
            }
        }

        @Override
        public void onError(String uid) {
            onError(uid, -1);
        }

        @Override
        public void onError(String uid, int code) {
            try {
                Piece p = find(uid);
                if (p == null) return;
                synchronized (lock) {
                    p.job.remaining = 0;
                    pieces.remove(p);
                }
                emit("ttsError", p.job.id, "engine" + code);
            } catch (Throwable t) {
                Log.w(TAG, "onError: " + t);
            }
        }

        @Override
        public void onRangeStart(String uid, int start, int end, int frame) {
            try {
                Piece p = find(uid);
                if (p == null) return;
                JSObject o = new JSObject();
                o.put("id", p.job.id);
                int a = p.pos(start);
                o.put("start", a);
                o.put("end", Math.max(a, p.pos(end)));
                o.put("ts", System.currentTimeMillis());
                CyExtras.emit("ttsBoundary", o, false);
            } catch (Throwable t) {
                Log.w(TAG, "onRangeStart: " + t);
            }
        }
    };
}
