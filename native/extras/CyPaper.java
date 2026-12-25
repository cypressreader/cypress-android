package com.cypress.reader;

import android.content.Context;
import android.content.SharedPreferences;
import android.os.BatteryManager;
import android.util.Log;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * The morning paper, on the phone before you wake. In the hours before the morning time, on Wi-Fi with enough battery, it keeps
 * what the sites, the likely Daily stories and a new World Edition answered, word for word, with their pictures. The app reads
 * these copies through its usual door when it is opened, so a story made at night is the same story made by day.
 */
class CyPaper {

    private static final String TAG = "CyPaper";
    private static final int STORIES = 45, PER_SITE = 5, MAX_PAGE = 4 * 1024 * 1024;
    private static final long BUDGET_MS = 8L * 60000L, FRESH_MS = 8L * 3600000L, OLD_MS = 12L * 3600000L;
    private static final Pattern TRK = Pattern.compile("^(utm_[\\w.-]*|fbclid|gclid|dclid|msclkid|mc_cid|mc_eid|ref|ref_src|cmpid|ocid|smid|_hsenc|_hsmi)$", Pattern.CASE_INSENSITIVE);
    private static final Pattern OG = Pattern.compile("<meta[^>]+(?:property|name)\\s*=\\s*[\"']og:image[\"'][^>]*>", Pattern.CASE_INSENSITIVE);
    private static final Pattern CONTENT = Pattern.compile("content\\s*=\\s*[\"']([^\"']+)[\"']", Pattern.CASE_INSENSITIVE);

    /** The answers kept so far in this run, address by address; null when no paper is being made. */
    private static volatile Map<String, JSONObject> keep = null;
    private static long started = 0;

    static File dir(Context c) {
        return new File(c.getFilesDir(), "paper");
    }

    static JSONObject index(Context c) {
        try {
            String s = CyExtras.readFile(new File(dir(c), "index.json"));
            return s == null ? null : new JSONObject(s);
        } catch (Throwable t) {
            return null;
        }
    }

    static void clear(Context c) {
        File[] l = dir(c).listFiles();
        if (l != null) for (File f : l) f.delete();
    }

    static boolean enabled(JSONObject cfg) {
        JSONObject p = cfg == null ? null : cfg.optJSONObject("paper");
        return p != null && p.optBoolean("enabled", false);
    }

    /** Hours since the morning time: -3 to 1 is the stretch in which the paper is made. */
    private static int hours(JSONObject cfg) {
        int h = Calendar.getInstance().get(Calendar.HOUR_OF_DAY) - cfg.optJSONObject("paper").optInt("hour", 7);
        return ((h + 12) % 24 + 24) % 24 - 12;
    }

    private static boolean done(Context c) {
        JSONObject x = index(c);
        return x != null && x.optBoolean("done", false) && System.currentTimeMillis() - x.optLong("at", 0) < FRESH_MS;
    }

    private static boolean fit(Context c) {
        try {
            android.net.ConnectivityManager cm = (android.net.ConnectivityManager) c.getSystemService(Context.CONNECTIVITY_SERVICE);
            if (cm == null || cm.isActiveNetworkMetered()) return false;
            BatteryManager bm = (BatteryManager) c.getSystemService(Context.BATTERY_SERVICE);
            return (bm == null || bm.isCharging() || bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY) >= 30)
                && c.getFilesDir().getUsableSpace() > 300L * 1024 * 1024;
        } catch (Throwable t) {
            return false;
        }
    }

    /** Is a paper to be made now? */
    static boolean due(Context c, JSONObject cfg) {
        if (!enabled(cfg)) return false;
        int h = hours(cfg);
        return h >= -3 && h < 2 && !done(c) && fit(c);
    }

    static void begin(Context c) {
        clear(c);
        dir(c).mkdirs();
        started = System.currentTimeMillis();
        keep = new java.util.concurrent.ConcurrentHashMap<String, JSONObject>();
    }

    static void end() {
        keep = null;
    }

    /** Called with every site's answer while a paper is being made. */
    static void keep(Context c, String url, byte[] b, String type, String etag, String mod) {
        Map<String, JSONObject> k = keep;
        if (k == null || b.length == 0 || k.containsKey(url)) return;
        try {
            String name = Integer.toHexString(url.hashCode()) + "-" + b.length;
            File f = new File(dir(c), name);
            FileOutputStream o = new FileOutputStream(f);
            try { o.write(b); } finally { o.close(); }
            JSONObject x = new JSONObject();
            x.put("f", name);
            x.put("t", type == null ? "" : type);
            if (etag != null) x.put("e", etag);
            if (mod != null) x.put("m", mod);
            k.put(url, x);
        } catch (Throwable t) {
            Log.w(TAG, "keep: " + t);
        }
    }

    /** The app's own way of writing a story's address (cleanLink in the page): no tracking keys, no fragment. */
    static String clean(String u) {
        int h = u.indexOf('#');
        if (h >= 0 && !u.startsWith("#/", h) && !u.startsWith("#!", h)) u = u.substring(0, h);
        int q = u.indexOf('?');
        if (q < 0) return u;
        int e = u.indexOf('#', q);
        String tail = e < 0 ? "" : u.substring(e), out = "";
        for (String p : (e < 0 ? u.substring(q + 1) : u.substring(q + 1, e)).split("&"))
            if (p.length() > 0 && !TRK.matcher(p.split("=")[0]).matches()) out += (out.length() == 0 ? "?" : "&") + p;
        return u.substring(0, q) + out + tail;
    }

    private static byte[] get(Context c, String url, boolean pic) {
        Map<String, JSONObject> k = keep;
        if (k == null || k.containsKey(url) || System.currentTimeMillis() - started > BUDGET_MS) return null;
        HttpURLConnection con = null;
        try {
            String cur = url;
            for (int hop = 0; ; hop++) {
                if (!CyExtras.isHttpUrl(cur)) return null;
                con = (HttpURLConnection) new URL(cur).openConnection();
                con.setConnectTimeout(10000);
                con.setReadTimeout(12000);
                con.setInstanceFollowRedirects(false);
                con.setRequestProperty("User-Agent", CyNativePlugin.chromeUa(c));
                con.setRequestProperty("Accept", pic ? "image/avif,image/webp,image/*,*/*;q=0.8" : "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8");
                con.setRequestProperty("Accept-Language", Locale.getDefault().toLanguageTag() + ",en;q=0.8");
                int code = con.getResponseCode();
                if (code >= 300 && code < 400 && hop < 5 && con.getHeaderField("Location") != null) {
                    cur = new URL(new URL(cur), con.getHeaderField("Location")).toString();
                    con.disconnect();
                    continue;
                }
                if (code != 200) return null;
                break;
            }
            String type = con.getContentType();
            if (pic && (type == null || !type.startsWith("image/"))) return null;
            int max = pic ? 2000000 : MAX_PAGE;
            ByteArrayOutputStream bo = new ByteArrayOutputStream();
            byte[] b = new byte[16384];
            InputStream in = con.getInputStream();
            try {
                for (int r; (r = in.read(b)) > 0; ) {
                    bo.write(b, 0, r);
                    if (bo.size() > max) return null;
                }
            } finally {
                in.close();
            }
            keep(c, url, bo.toByteArray(), type, null, null);
            return bo.toByteArray();
        } catch (Throwable t) {
            return null;
        } finally {
            if (con != null) con.disconnect();
        }
    }

    /** The most reported stories first, then the newest of each site in turn, never more than five from one site. */
    private static List<CyBgWorker.Item> choose(List<CyBgWorker.Item> all) {
        long since = System.currentTimeMillis() - 30L * 3600000L;
        List<CyBgWorker.Item> l = new ArrayList<CyBgWorker.Item>(), out = new ArrayList<CyBgWorker.Item>();
        List<Set<String>> w = new ArrayList<Set<String>>();
        Map<String, List<CyBgWorker.Item>> by = new LinkedHashMap<String, List<CyBgWorker.Item>>();
        for (CyBgWorker.Item it : all) {
            if (it.date < since || it.title.length() == 0 || !CyExtras.isHttpUrl(it.link)) continue;
            l.add(it);
            w.add(CyBgWorker.bigWords(it.title));
            if (!by.containsKey(it.feedId)) by.put(it.feedId, new ArrayList<CyBgWorker.Item>());
            by.get(it.feedId).add(it);
        }
        Map<String, Integer> n = new HashMap<String, Integer>();
        Set<Integer> told = new HashSet<Integer>();
        for (int i = 0; i < l.size() && out.size() < 15; i++) {
            if (told.contains(i)) continue;
            Set<String> sites = new HashSet<String>();
            sites.add(l.get(i).feedId);
            for (int j = i + 1; j < l.size(); j++) if (CyBgWorker.sameStory(w.get(i), w.get(j))) {
                sites.add(l.get(j).feedId);
                told.add(j);
            }
            if (sites.size() > 1) add(out, n, l.get(i));
        }
        for (int r = 0; r < PER_SITE; r++) for (List<CyBgWorker.Item> f : by.values())
            if (r < f.size() && out.size() < STORIES && !out.contains(f.get(r))) add(out, n, f.get(r));
        return out;
    }

    private static void add(List<CyBgWorker.Item> out, Map<String, Integer> n, CyBgWorker.Item it) {
        int k = n.containsKey(it.feedId) ? n.get(it.feedId) : 0;
        if (k >= PER_SITE) return;
        n.put(it.feedId, k + 1);
        out.add(it);
    }

    /** Pages, then pictures, four at a time. True when everything was asked for in time; only then is the paper offered to the app. */
    static boolean build(final Context c, JSONObject cfg, List<CyBgWorker.Item> all, final CyBgWorker worker) throws Exception {
        JSONObject p = cfg.optJSONObject("paper");
        final boolean pics = p.optBoolean("pics", true);
        final Set<String> pages = new LinkedHashSet<String>(), art = java.util.Collections.synchronizedSet(new LinkedHashSet<String>());
        JSONArray stories = new JSONArray();
        for (CyBgWorker.Item it : choose(all)) {
            String u = clean(it.link);
            if (!pages.add(u)) continue;
            stories.put(u);
            if (it.img.length() > 0) art.add(it.img);
        }
        String key = "";
        SharedPreferences sp = CyExtras.prefs(c);
        String base = p.optString("we", "");
        byte[] raw = base.startsWith("https://") ? get(c, base, false) : null;
        if (raw != null) try {
            JSONObject d = new JSONObject(new String(raw, "UTF-8"));
            key = d.optString("date", "") + " " + d.optInt("issue", 0);
            if (!key.equals(sp.getString("we_paper", ""))) world(d, base, p.optString("ed", ""), pages, art);
        } catch (Throwable t) {
            Log.w(TAG, "world edition: " + t);
        }
        run(c, worker, pages, false, pics ? art : null);
        if (pics) run(c, worker, art, true, null);
        if (worker != null && worker.isStopped() || System.currentTimeMillis() - started > BUDGET_MS) return false;
        JSONObject x = new JSONObject(), u = new JSONObject();
        for (Map.Entry<String, JSONObject> e : keep.entrySet()) if (!e.getKey().equals(base)) u.put(e.getKey(), e.getValue());
        x.put("at", started);
        x.put("done", true);
        x.put("dir", dir(c).getAbsolutePath());
        x.put("stories", stories);
        x.put("u", u);
        CyExtras.writeFile(new File(dir(c), "index.json"), x.toString());
        if (key.length() > 0) sp.edit().putString("we_paper", key).apply();
        return true;
    }

    private static void world(JSONObject d, String base, String ed, Set<String> pages, Set<String> art) throws Exception {
        JSONArray eds = d.getJSONArray("editions");
        JSONObject e = eds.getJSONObject(0);
        for (int i = 0; i < eds.length(); i++) if (eds.getJSONObject(i).optString("id", "").equals(ed)) e = eds.getJSONObject(i);
        JSONObject cv = e.optJSONObject("cover");
        pic(cv, "photo", base, art);
        pic(cv, "draw", base, art);
        JSONArray secs = e.getJSONArray("sections");
        for (int i = 0; i < secs.length(); i++) {
            JSONArray st = secs.getJSONObject(i).optJSONArray("stories");
            for (int j = 0; st != null && j < st.length(); j++) {
                JSONObject s = st.getJSONObject(j);
                if (CyExtras.isHttpUrl(s.optString("l", ""))) pages.add(s.optString("l", ""));
                pic(s, "photo", base, art);
                pic(s, "art", base, art);
            }
        }
    }

    private static void pic(JSONObject o, String k, String base, Set<String> art) throws Exception {
        JSONObject x = o == null ? null : o.optJSONObject(k);
        String u = x == null ? "" : x.optString("url", "");
        if (u.length() > 0) art.add(new URL(new URL(base), u).toString());
    }

    private static void run(final Context c, final CyBgWorker worker, Set<String> urls, final boolean pic, final Set<String> art) throws Exception {
        ExecutorService ex = Executors.newFixedThreadPool(4);
        for (final String u : new ArrayList<String>(urls)) ex.execute(new Runnable() {
            @Override public void run() {
                if (worker != null && worker.isStopped()) return;
                byte[] b = get(c, u, pic);
                if (b == null || art == null) return;
                try { // the picture the page names as its own
                    Matcher m = OG.matcher(new String(b, 0, Math.min(b.length, 200000), "UTF-8"));
                    Matcher k = m.find() ? CONTENT.matcher(m.group()) : null;
                    if (k != null && k.find()) art.add(new URL(new URL(u), k.group(1).replace("&amp;", "&")).toString());
                } catch (Throwable t) {
                    // no picture then
                }
            }
        });
        ex.shutdown();
        ex.awaitTermination(BUDGET_MS, TimeUnit.MILLISECONDS);
        ex.shutdownNow();
    }

    /** The morning notice waits for a paper that can still be made: until an hour after its time at the most. */
    static boolean waiting(Context c, JSONObject cfg) {
        return enabled(cfg) && hours(cfg) >= -3 && hours(cfg) < 1 && !done(c) && fit(c);
    }

    /** For the app: the finished paper, or nothing. One older than half a day is thrown away. */
    static JSONObject forApp(Context c) {
        JSONObject x = index(c);
        if (x == null) return new JSONObject();
        if (System.currentTimeMillis() - x.optLong("at", 0) > OLD_MS) {
            clear(c);
            return new JSONObject();
        }
        return x;
    }
}
