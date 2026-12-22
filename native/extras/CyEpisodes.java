package com.cypress.reader;

import android.content.Context;
import android.content.SharedPreferences;
import android.util.Log;
import androidx.annotation.NonNull;
import androidx.work.BackoffPolicy;
import androidx.work.Constraints;
import androidx.work.Data;
import androidx.work.ExistingWorkPolicy;
import androidx.work.NetworkType;
import androidx.work.OneTimeWorkRequest;
import androidx.work.WorkManager;
import androidx.work.Worker;
import androidx.work.WorkerParameters;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Map;
import java.util.concurrent.TimeUnit;
import org.json.JSONArray;
import org.json.JSONObject;

/** Podcast episodes kept on the phone. The app asks by story link; the sound is saved in the app's own folder and played from there. */
public class CyEpisodes extends Worker {

    private static final String TAG = "CyEpisodes";
    private static final long MAX_ONE = 600L * 1024 * 1024, MAX_ALL = 2048L * 1024 * 1024;

    public CyEpisodes(@NonNull Context c, @NonNull WorkerParameters p) { super(c, p); }

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("cy_episodes", Context.MODE_PRIVATE); }

    static File dir(Context c) {
        File d = new File(c.getFilesDir(), "episodes");
        d.mkdirs();
        return d;
    }

    private static String name(String link) {
        try {
            StringBuilder b = new StringBuilder();
            for (byte x : java.security.MessageDigest.getInstance("SHA-1").digest(link.getBytes("UTF-8"))) b.append(String.format("%02x", x));
            return b.toString();
        } catch (Exception e) {
            return Integer.toHexString(link.hashCode());
        }
    }

    /** st: wait (for a connection), load (pct done), ok, err, full (no room). */
    private static void put(Context c, String link, String st, int pct) {
        try {
            prefs(c).edit().putString(link, new JSONObject().put("st", st).put("pct", pct).toString()).apply();
        } catch (Throwable t) { /* the state is only a label */ }
    }

    static void save(Context c, String link, String url, boolean anyNetwork) {
        put(c, link, "wait", 0);
        OneTimeWorkRequest r = new OneTimeWorkRequest.Builder(CyEpisodes.class)
            .setInputData(new Data.Builder().putString("link", link).putString("url", url).build())
            .setConstraints(new Constraints.Builder().setRequiredNetworkType(anyNetwork ? NetworkType.CONNECTED : NetworkType.UNMETERED).build())
            .setBackoffCriteria(BackoffPolicy.EXPONENTIAL, 1, TimeUnit.MINUTES).build();
        WorkManager.getInstance(c).enqueueUniqueWork("ep_" + name(link), ExistingWorkPolicy.REPLACE, r);
    }

    static void drop(Context c, String link) {
        try { WorkManager.getInstance(c).cancelUniqueWork("ep_" + name(link)); } catch (Throwable t) { /* none waiting */ }
        prefs(c).edit().remove(link).apply();
        new File(dir(c), name(link) + ".part").delete();
        new File(dir(c), name(link)).delete();
    }

    /** "Erase everything". */
    static void dropAll(Context c) {
        for (String k : prefs(c).getAll().keySet().toArray(new String[0])) drop(c, k);
        File[] l = dir(c).listFiles();
        if (l != null) for (File f : l) f.delete();
    }

    static JSONArray list(Context c) throws Exception {
        JSONArray a = new JSONArray();
        for (Map.Entry<String, ?> e : prefs(c).getAll().entrySet()) {
            JSONObject o = new JSONObject(String.valueOf(e.getValue()));
            File f = new File(dir(c), name(e.getKey()));
            if ("ok".equals(o.optString("st"))) {
                if (!f.exists()) { prefs(c).edit().remove(e.getKey()).apply(); continue; }
                o.put("path", f.getAbsolutePath()).put("size", f.length());
            }
            a.put(o.put("link", e.getKey()));
        }
        return a;
    }

    @NonNull @Override
    public Result doWork() {
        Context c = getApplicationContext();
        String link = getInputData().getString("link"), url = getInputData().getString("url");
        if (link == null || url == null) return Result.failure();
        File part = new File(dir(c), name(link) + ".part"), done = new File(dir(c), name(link));
        HttpURLConnection h = null;
        try {
            long used = 0;
            File[] l = dir(c).listFiles();
            if (l != null) for (File f : l) used += f.length();
            // podcast addresses pass through several counting services before the file: follow them all, http to https included
            for (int hop = 0; ; hop++) {
                URL u = new URL(url);
                if (hop > 15 || !u.getProtocol().matches("https?")) throw new IOException("bad address");
                h = (HttpURLConnection) u.openConnection();
                h.setInstanceFollowRedirects(false);
                h.setConnectTimeout(20000);
                h.setReadTimeout(30000);
                h.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android) CyPress/1.0 podcast");
                int code = h.getResponseCode();
                String to = h.getHeaderField("Location");
                if (code >= 300 && code < 400 && to != null) { h.disconnect(); url = new URL(u, to).toString(); continue; }
                if (code == 429 || code >= 500) throw new IOException("busy " + code);
                String type = String.valueOf(h.getContentType());
                if (code != 200 || type.startsWith("text/")) { put(c, link, "err", 0); return Result.failure(); }
                break;
            }
            long size = h.getContentLengthLong(), got = 0;
            if (size > MAX_ONE || used + Math.max(size, 0) > MAX_ALL || dir(c).getUsableSpace() < Math.max(size, 0) + 300L * 1024 * 1024) { put(c, link, "full", 0); return Result.failure(); }
            int last = -1;
            put(c, link, "load", 0);
            try (InputStream in = h.getInputStream(); FileOutputStream out = new FileOutputStream(part)) {
                byte[] b = new byte[65536];
                for (int n; (n = in.read(b)) > 0; ) {
                    if (isStopped()) { part.delete(); return Result.retry(); }
                    out.write(b, 0, n);
                    got += n;
                    if (got > MAX_ONE) { part.delete(); put(c, link, "full", 0); return Result.failure(); }
                    int pct = size > 0 ? (int) (got * 100 / size) : 0;
                    if (pct >= last + 3) { last = pct; put(c, link, "load", pct); }
                }
            }
            if (size > 0 && got < size) throw new IOException("cut short");
            if (isStopped() || !prefs(c).contains(link) || !part.renameTo(done)) { part.delete(); return Result.failure(); }
            put(c, link, "ok", 100);
            return Result.success();
        } catch (Throwable t) {
            Log.w(TAG, "episode failed: " + t);
            part.delete();
            if (isStopped()) return Result.retry();
            if (getRunAttemptCount() < 4) { put(c, link, "wait", 0); return Result.retry(); }
            put(c, link, "err", 0);
            return Result.failure();
        } finally {
            if (h != null) h.disconnect();
        }
    }
}
