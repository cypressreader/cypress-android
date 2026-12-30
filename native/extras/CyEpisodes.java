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

    private static String text(File f) {
        try (java.io.BufferedReader r = new java.io.BufferedReader(new java.io.FileReader(f))) { String s = r.readLine(); return s == null ? "" : s; } catch (Exception e) { return ""; }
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
        new File(dir(c), name(link) + ".tag").delete();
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
        /* SECOND EXAM, 29 Dec 2026 (store-7): Android gives a download about ten minutes, and what had arrived was thrown away each time, so on a
           slow line a long episode never finished. The part is kept, with the file's own mark beside it, and the next try asks for the rest.
           Only when the site gives such a mark: podcast advertising can make every copy a different file, and two halves of those must not be joined. */
        File mark = new File(dir(c), name(link) + ".tag");
        String tag = part.length() > 0 ? text(mark) : "";
        long had = tag.isEmpty() ? 0 : part.length();
        boolean anew = false; // the site sent the whole file although a part was here
        HttpURLConnection h = null;
        try {
            long used = 0;
            File[] l = dir(c).listFiles();
            if (l != null) for (File f : l) if (!f.equals(part)) used += f.length();
            // podcast addresses pass through several counting services before the file: follow them all, http to https included
            for (int hop = 0; ; hop++) {
                URL u = new URL(url);
                if (hop > 15 || !u.getProtocol().matches("https?")) throw new IOException("bad address");
                h = (HttpURLConnection) u.openConnection();
                h.setInstanceFollowRedirects(false);
                h.setConnectTimeout(20000);
                h.setReadTimeout(30000);
                h.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android) CyPress/1.0 podcast");
                if (had > 0) { h.setRequestProperty("Range", "bytes=" + had + "-"); h.setRequestProperty("If-Range", tag); }
                int code = h.getResponseCode();
                String to = h.getHeaderField("Location");
                if (code >= 300 && code < 400 && to != null) { h.disconnect(); url = new URL(u, to).toString(); continue; }
                if (code == 429 || code >= 500) throw new IOException("busy " + code);
                if (code == 416 && had > 0) { mark.delete(); throw new IOException("the part does not fit"); }
                if (code != 206) { anew = had > 0; had = 0; } // the whole file again
                else if (!String.valueOf(h.getHeaderField("Content-Range")).startsWith("bytes " + had + "-")) { mark.delete(); throw new IOException("not the rest"); }
                String type = String.valueOf(h.getContentType());
                if (code != 200 && code != 206 || type.startsWith("text/")) { put(c, link, "err", 0); return Result.failure(); }
                break;
            }
            long left = h.getContentLengthLong(), size = left < 0 ? -1 : left + had, got = had;
            if (size > MAX_ONE || used + Math.max(size, 0) > MAX_ALL || dir(c).getUsableSpace() < Math.max(left, 0) + 300L * 1024 * 1024) { put(c, link, "full", 0); return Result.failure(); }
            int last = -1;
            put(c, link, "load", size > 0 ? (int) (got * 100 / size) : 0);
            if (had == 0) {
                String t = h.getHeaderField("ETag");
                if (t == null || t.startsWith("W/")) t = h.getHeaderField("Last-Modified");
                if (t == null) mark.delete(); else try (FileOutputStream o = new FileOutputStream(mark)) { o.write(t.getBytes("UTF-8")); }
            }
            try (InputStream in = h.getInputStream(); FileOutputStream out = new FileOutputStream(part, had > 0)) {
                byte[] b = new byte[65536];
                for (int n; (n = in.read(b)) > 0; ) {
                    if (isStopped()) throw new IOException("stopped");
                    out.write(b, 0, n);
                    got += n;
                    if (got > MAX_ONE) { part.delete(); put(c, link, "full", 0); return Result.failure(); }
                    int pct = size > 0 ? (int) (got * 100 / size) : 0;
                    if (pct >= last + 3) { last = pct; put(c, link, "load", pct); }
                }
            }
            if (size > 0 && got < size) throw new IOException("cut short");
            if (isStopped() || !prefs(c).contains(link) || !part.renameTo(done)) { part.delete(); mark.delete(); return Result.failure(); }
            mark.delete();
            put(c, link, "ok", 100);
            return Result.success();
        } catch (Throwable t) {
            Log.w(TAG, "episode failed: " + t);
            // the part stays for the next try when it can be carried on; nothing stays of an episode the reader let go of
            boolean wanted = prefs(c).contains(link), keep = wanted && mark.exists() && part.length() > 0;
            if (!keep) { part.delete(); mark.delete(); }
            if (!wanted) return Result.failure();
            // a try that got further does not count against it, up to forty; one that starts from nothing each time stops after five
            if (getRunAttemptCount() < (keep && !anew ? 40 : 4)) { if (!isStopped()) put(c, link, "wait", 0); return Result.retry(); }
            part.delete(); mark.delete();
            put(c, link, "err", 0);
            return Result.failure();
        } finally {
            if (h != null) h.disconnect();
        }
    }
}
