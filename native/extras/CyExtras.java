package com.cypress.reader;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.widget.RemoteViews;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.work.Constraints;
import androidx.work.ExistingPeriodicWorkPolicy;
import androidx.work.ExistingWorkPolicy;
import androidx.work.NetworkType;
import androidx.work.OneTimeWorkRequest;
import androidx.work.PeriodicWorkRequest;
import androidx.work.WorkManager;
import com.getcapacitor.JSObject;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.Locale;
import java.util.concurrent.TimeUnit;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Static helper hub for the optional CyPress extras (share target, notifications,
 * background sync, widget). Everything here is defensive: nothing throws into the caller unless
 * the method says so.
 */
public final class CyExtras {

    static final String TAG = "CyExtras";
    static final String PREFS = "cy_extras";
    static final String CH_MEDIA = "cy_media";
    static final String CH_ALERTS = "cy_alerts";
    static final String CH_PACK = "cy_pack";
    static final String CH_BIG = "cy_big";
    static final String CH_DIGEST = "cy_digest";
    static final String EXTRA_OPEN_URL = "cy_open_url";
    static final String PACK_URL = "cypress:pack";
    static final String DIGEST_URL = "cypress:digest";
    static final String WEEK_URL = "cypress:view:week";
    static final String WORK_NAME = "cy_bg_sync";
    static final String WORK_NOW = "cy_bg_sync_now";
    static final String FILE_ITEMS = "bg_items.json";
    static final String FILE_PACK = "pack.json";

    /** The loaded plugin instance (null until Capacitor has loaded it). */
    static volatile CyExtrasPlugin plugin;

    private static final Object LOCK = new Object();
    private static JSObject pendingShare;
    private static String pendingOpen;
    /** The same tap can arrive twice (intent plus retained event, or a double delivery): ignore repeats for a moment. */
    private static String lastOpenUrl = "";
    private static long lastOpenAt = 0;
    private static final long OPEN_DEDUPE_MS = 3000L;

    /** All widget picture work runs one job at a time on this thread. */
    static final ExecutorService IMG_EXEC = Executors.newSingleThreadExecutor();

    private CyExtras() {}

    // ---------------------------------------------------------------- events

    /** Send an event to the web page if the plugin is loaded. Never throws. */
    static void emit(String event, JSObject data, boolean retain) {
        try {
            final CyExtrasPlugin p = plugin;
            if (p == null) return;
            // Callbacks can arrive on any thread; listeners are touched on the main thread only.
            new Handler(Looper.getMainLooper()).post(() -> {
                try {
                    p.emitEvent(event, data, retain);
                } catch (Throwable t) {
                    Log.w(TAG, "emit failed: " + t);
                }
            });
        } catch (Throwable t) {
            Log.w(TAG, "emit failed: " + t);
        }
    }

    static void emitMediaAction(String action) {
        emitMediaAction(action, -1L);
    }

    static void emitMediaAction(String action, long posMs) {
        try {
            // audit E05-3: anything but pause/stop may have to reach a page Android has put to sleep
            if (!"pause".equals(action) && !"stop".equals(action)) MainActivity.wake();
            JSObject o = new JSObject();
            o.put("action", action);
            if (posMs >= 0) o.put("pos", posMs);
            emit("mediaAction", o, false);
        } catch (Throwable t) {
            Log.w(TAG, "media action failed: " + t);
        }
    }

    // ---------------------------------------------------------------- incoming intents

    static final Pattern URL_RE = Pattern.compile("https?://[^\\s<>\"']+");

    /** Only web addresses may be opened or kept as story links. */
    static boolean isHttpUrl(String u) {
        if (u == null) return false;
        String l = u.trim().toLowerCase(Locale.ROOT);
        return l.startsWith("http://") || l.startsWith("https://");
    }

    /** A feed list (.opml) opened from Files, email or Downloads with "Open with CyPress": its text is handed to the
     *  page as a share with an "opml" field, and the page runs its normal import (with a preview and Undo). */
    static void handleFile(final Context c, final Intent intent) {
        if (intent == null || !Intent.ACTION_VIEW.equals(intent.getAction())) return;
        // The file's address and type are read here, before the thread starts: handleIntent runs right after this
        // on the same intent and clears its data, so the thread found nothing and the book never opened.
        final android.net.Uri u = intent.getData();
        final String type = intent.getType();
        // off the main thread: copying a big book, or a file a cloud drive still has to download, froze the app
        new Thread(() -> handleFile0(c, intent, u, type), "cy-open").start();
    }

    private static void handleFile0(Context c, Intent intent, android.net.Uri u, String type) {
        try {
            if (u == null || !"content".equals(u.getScheme()) && !"file".equals(u.getScheme())) return;
            if ((intent.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return;
            java.io.InputStream in0 = c.getContentResolver().openInputStream(u);
            if (in0 == null) return;
            java.io.BufferedInputStream in = new java.io.BufferedInputStream(in0);
            // A book (EPUB): a ZIP whose first entry says application/epub+zip. Copied into the app's own cache,
            // then the web app reads it from there (no storage permission; the next book replaces it).
            in.mark(128);
            byte[] hd = new byte[64];
            int hn = 0, r;
            while (hn < hd.length && (r = in.read(hd, hn, hd.length - hn)) > 0) hn += r;
            in.reset();
            String hs = new String(hd, 0, hn, java.nio.charset.StandardCharsets.ISO_8859_1);
            if (hs.startsWith("PK") && hs.contains("application/epub+zip") || "application/epub+zip".equals(type)) {
                java.io.File f = new java.io.File(c.getCacheDir(), "open-book.epub");
                long total = 0;
                boolean ok = true;
                try (java.io.FileOutputStream o = new java.io.FileOutputStream(f)) {
                    byte[] bb = new byte[65536];
                    int k;
                    while ((k = in.read(bb)) > 0) {
                        o.write(bb, 0, k);
                        total += k;
                        if (total > 300L * 1024 * 1024) { ok = false; break; } // far bigger than any book
                    }
                } finally {
                    in.close();
                }
                if (!ok) { f.delete(); return; }
                JSObject d = new JSObject();
                d.put("book", f.getAbsolutePath());
                synchronized (LOCK) {
                    pendingShare = d;
                }
                emit("sharedContent", d, true);
                intent.setData(null);
                return;
            }
            // a CyPress backup (one JSON object): kept as a file, since saved stories' text can make it large; the app checks it and asks
            if (hs.trim().startsWith("{")) {
                java.io.File f = new java.io.File(c.getCacheDir(), "share/open-backup.json");
                f.getParentFile().mkdirs();
                long total = 0;
                try (java.io.FileOutputStream o = new java.io.FileOutputStream(f)) {
                    byte[] bb = new byte[65536];
                    int k;
                    while ((k = in.read(bb)) > 0 && (total += k) <= 100L * 1024 * 1024) o.write(bb, 0, k);
                } finally {
                    in.close();
                }
                if (total > 100L * 1024 * 1024) { f.delete(); return; }
                JSObject d = new JSObject();
                d.put("backup", f.getAbsolutePath());
                synchronized (LOCK) {
                    pendingShare = d;
                }
                emit("sharedContent", d, true);
                intent.setData(null);
                return;
            }
            java.io.ByteArrayOutputStream bo = new java.io.ByteArrayOutputStream();
            byte[] buf = new byte[8192];
            int n;
            try {
                while ((n = in.read(buf)) > 0) {
                    bo.write(buf, 0, n);
                    if (bo.size() > 2 * 1024 * 1024) return; // a feed list is small: anything this big is not one
                }
            } finally {
                in.close();
            }
            String text = new String(bo.toByteArray(), java.nio.charset.StandardCharsets.UTF_8);
            if (!text.contains("<opml") && !text.contains("<OPML")) return;
            JSObject d = new JSObject();
            d.put("opml", text);
            synchronized (LOCK) {
                pendingShare = d;
            }
            emit("sharedContent", d, true);
            intent.setData(null);
        } catch (Throwable t) {
            Log.w(TAG, "handleFile failed: " + t);
        }
    }

    /** Reads a share (ACTION_SEND text) and/or a notification/widget tap (cy_open_url) from an intent. */
    static void handleIntent(Intent intent) { handleIntent(intent, null); }

    /** from != null: the intent reached the main screen from outside this process (a launcher, another app, a notification or widget tap).
     *  A web address in cy_open_url is then honored only with this install's own secret, which the app's notifications and widgets carry
     *  and no other app can know; the fixed internal markers, shares and tapped links are unchanged. */
    static void handleIntent(Intent intent, Context from) {
        try {
            if (intent == null) return;
            if ((intent.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return;

            if (Intent.ACTION_SEND.equals(intent.getAction())) {
                String type = intent.getType();
                CharSequence cs = intent.getCharSequenceExtra(Intent.EXTRA_TEXT);
                String text = cs == null ? "" : cs.toString().trim();
                if ((type == null || type.startsWith("text/")) && text.length() > 0) {
                    JSObject d = new JSObject();
                    d.put("text", text);
                    Matcher m = URL_RE.matcher(text);
                    if (m.find()) d.put("url", m.group());
                    CharSequence subj = intent.getCharSequenceExtra(Intent.EXTRA_SUBJECT);
                    if (subj != null && subj.toString().trim().length() > 0) d.put("title", subj.toString().trim());
                    synchronized (LOCK) {
                        pendingShare = d;
                    }
                    emit("sharedContent", d, true);
                }
                intent.removeExtra(Intent.EXTRA_TEXT);
                intent.removeExtra(Intent.EXTRA_SUBJECT);
            }

            String url = intent.getStringExtra(EXTRA_OPEN_URL);
            if (url != null && url.length() > 0) intent.removeExtra(EXTRA_OPEN_URL);
            if (from != null && url != null && (isHttpUrl(url) || url.startsWith(LISTEN_MARK)) && !CyWidgets.tokOk(from, intent)) url = null;
            // "Hey Google, play The Daily on CyPress Reader" (the phone's Assistant opens the app with the words)
            if ((url == null || url.length() == 0) && "android.media.action.MEDIA_PLAY_FROM_SEARCH".equals(intent.getAction())) {
                url = searchMarker(intent.getStringExtra(android.app.SearchManager.QUERY));
                intent.setAction(Intent.ACTION_MAIN);
            }
            // cypress://daily, cypress://next, cypress://folder/<name> (routines and other apps)
            if ((url == null || url.length() == 0) && Intent.ACTION_VIEW.equals(intent.getAction())) {
                String m = linkMarker(intent.getData());
                if (m != null) { url = m; intent.setData(null); }
            }
            // D6: a CyPress share link (https://cypressreader.com/s/...) tapped in another app opens here.
            if ((url == null || url.length() == 0) && Intent.ACTION_VIEW.equals(intent.getAction())) {
                String link = shareLinkOf(intent.getData());
                intent.setData(null);
                if (link != null) url = link;
            }
            if (url != null && url.length() > 0) {
                // The internal pack/digest/shortcut markers and web addresses are fine; anything else (file:, intent:, javascript:) is dropped.
                boolean ok = PACK_URL.equals(url) || DIGEST_URL.equals(url) || url.startsWith(DIGEST_URL + "?s=") || SHORTCUT_URLS.contains(url) || url.startsWith(PLAY_MARK) || isHttpUrl(url)
                    || (url.startsWith(LISTEN_MARK) && isHttpUrl(url.substring(LISTEN_MARK.length())));
                boolean dup = false;
                if (ok) {
                    long now = System.currentTimeMillis();
                    synchronized (LOCK) {
                        dup = url.equals(lastOpenUrl) && now - lastOpenAt < OPEN_DEDUPE_MS;
                        if (!dup) {
                            lastOpenUrl = url;
                            lastOpenAt = now;
                            pendingOpen = url;
                        }
                    }
                }
                if (ok && !dup) {
                    JSObject o = new JSObject();
                    o.put("url", url);
                    emit("notificationOpen", o, true);
                }
            }
        } catch (Throwable t) {
            Log.w(TAG, "handleIntent failed: " + t);
        }
    }

    /** Launcher shortcut markers (native/extras/res/xml/cy_shortcuts.xml); the web app routes them in handleOpen. */
    static final java.util.Set<String> SHORTCUT_URLS = new java.util.HashSet<>(java.util.Arrays.asList(
        "cypress:view:listen", "cypress:view:saved", "cypress:view:search", "cypress:view:next", "cypress:view:today", "cypress:view:week", "cypress:view:we", "cypress:view:all"));

    /** The Top Story widget's Listen button: "cypress:listen:<story address>" opens the story and reads it aloud. */
    static final String LISTEN_MARK = "cypress:listen:";

    /** "cypress:play:<words>": the page plays the folder those words name, or The Daily. */
    static final String PLAY_MARK = "cypress:play:";

    static String clip(String q) {
        q = q == null ? "" : q.replaceAll("[\\p{Cntrl}]", " ").trim();
        return q.length() > 80 ? q.substring(0, 80) : q;
    }

    /** What was said after "play": nothing or "The Daily" plays The Daily, a folder name plays that folder. */
    static String searchMarker(String q) {
        q = clip(q).toLowerCase(Locale.ROOT).replaceAll("\\b(on |in )?cypress( reader)?\\b", " ").trim();
        if (q.length() == 0 || q.matches(".*\\b(the )?daily\\b.*") || q.matches("(the )?news|headlines|my news")) return "cypress:view:listen";
        return PLAY_MARK + q;
    }

    /** Media ids a controller may ask for: "daily" or "folder:<name>". */
    static String mediaIdMarker(String id) {
        if (id != null && id.startsWith("folder:")) return PLAY_MARK + clip(id.substring(7));
        return "cypress:view:listen";
    }

    static String linkMarker(android.net.Uri u) {
        try {
            if (u == null || !"cypress".equalsIgnoreCase(u.getScheme())) return null;
            String h = u.getHost() == null ? "" : u.getHost().toLowerCase(Locale.ROOT);
            if (h.equals("daily") || h.equals("play")) return "cypress:view:listen";
            if (h.equals("next")) return "cypress:view:next";
            if (h.equals("folder")) {
                String p = u.getPath() == null ? "" : u.getPath().replaceAll("^/+|/+$", "");
                return p.length() > 0 ? PLAY_MARK + clip(p) : "cypress:view:listen";
            }
        } catch (Throwable t) {
            // ignore
        }
        return null;
    }

    /** Voice or the car asked for something: hand it to the page, or open the app with it when the page isn't running. */
    static void voiceOpen(Context c, String marker) {
        Intent i = new Intent(c, MainActivity.class);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        i.putExtra(EXTRA_OPEN_URL, marker);
        if (plugin != null) { handleIntent(i); return; }
        try { c.startActivity(i); } catch (Throwable t) { Log.w(TAG, "voice open not allowed: " + t); }
    }

    private static final Pattern SHARE_PATH = Pattern.compile("^/s/[A-Za-z0-9_-]{6,4000}/?$");

    /** Only https://cypressreader.com/s/<code or payload> is accepted; anything else is ignored. */
    static String shareLinkOf(android.net.Uri u) {
        try {
            if (u == null) return null;
            if (!"https".equalsIgnoreCase(u.getScheme())) return null;
            String host = u.getHost() == null ? "" : u.getHost().toLowerCase(Locale.ROOT);
            if (!host.equals("cypressreader.com") && !host.equals("www.cypressreader.com")) return null;
            String path = u.getPath();
            if (path == null || !SHARE_PATH.matcher(path).matches()) return null;
            return "https://cypressreader.com" + path;
        } catch (Throwable t) {
            return null;
        }
    }

    static JSObject takePendingShare() {
        synchronized (LOCK) {
            JSObject d = pendingShare;
            pendingShare = null;
            return d == null ? new JSObject() : d;
        }
    }

    static String takePendingOpen() {
        synchronized (LOCK) {
            String u = pendingOpen;
            pendingOpen = null;
            return u;
        }
    }

    // ---------------------------------------------------------------- notifications

    static boolean notificationsEnabled(Context c) {
        try {
            return NotificationManagerCompat.from(c).areNotificationsEnabled();
        } catch (Throwable t) {
            return false;
        }
    }

    static void ensureChannels(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        try {
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return;
            NotificationChannel media = new NotificationChannel(CH_MEDIA, c.getString(R.string.cy_ch_media), NotificationManager.IMPORTANCE_LOW);
            media.setShowBadge(false);
            nm.createNotificationChannel(media);
            nm.createNotificationChannel(new NotificationChannel(CH_ALERTS, c.getString(R.string.cy_ch_alerts), NotificationManager.IMPORTANCE_DEFAULT));
            nm.createNotificationChannel(new NotificationChannel(CH_PACK, c.getString(R.string.cy_ch_pack), NotificationManager.IMPORTANCE_DEFAULT));
            nm.createNotificationChannel(new NotificationChannel(CH_BIG, c.getString(R.string.cy_ch_big), NotificationManager.IMPORTANCE_HIGH));
            nm.createNotificationChannel(new NotificationChannel(CH_DIGEST, c.getString(R.string.cy_ch_digest), NotificationManager.IMPORTANCE_LOW));
        } catch (Throwable t) {
            Log.w(TAG, "channels failed: " + t);
        }
    }

    /** PendingIntent that opens the app, optionally telling the web page which link to open. */
    static PendingIntent openIntent(Context c, String url, int requestCode) {
        Intent i = new Intent(c, MainActivity.class);
        i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        if (url != null && url.length() > 0) { i.putExtra(EXTRA_OPEN_URL, url); i.putExtra("t", CyWidgets.tok(c)); }
        return PendingIntent.getActivity(c, requestCode, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    /** Mutable template PendingIntent for scrollable RemoteViews collections (ListView) so child fill-in intents can attach EXTRA_OPEN_URL. */
    static PendingIntent openTemplateIntent(Context c, int requestCode) {
        Intent i = new Intent(c, MainActivity.class);
        i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        i.putExtra("t", CyWidgets.tok(c)); // the rows' fill-in intents add the address; the secret rides on the template
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 31) flags |= PendingIntent.FLAG_MUTABLE;
        return PendingIntent.getActivity(c, requestCode, i, flags);
    }

    /** Per-row fill-in Intent paired with openTemplateIntent() inside a scrollable widget ListView. */
    static Intent fillInOpenIntent(String url) {
        Intent fill = new Intent();
        if (url != null && url.length() > 0) fill.putExtra(EXTRA_OPEN_URL, url);
        return fill;
    }

    /** Posts a notification. Returns false if notifications are off or posting failed. */
    static boolean post(Context c, String channel, int id, String title, String text, String openUrl, String group, boolean summary) {
        try {
            if (!notificationsEnabled(c)) return false;
            ensureChannels(c);
            NotificationCompat.Builder b = new NotificationCompat.Builder(c, channel)
                .setSmallIcon(R.drawable.cy_ic_notif)
                .setColor(0xFF133A28)
                .setContentTitle(title)
                .setContentText(text)
                .setStyle(new NotificationCompat.BigTextStyle().bigText(text))
                .setAutoCancel(true)
                .setPriority(NotificationCompat.PRIORITY_DEFAULT)
                .setContentIntent(openIntent(c, openUrl, id));
            if (group != null) {
                b.setGroup(group);
                if (summary) b.setGroupSummary(true);
            }
            if (id == ID_MORE) b.setSilent(true);
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return false;
            nm.notify(id, b.build());
            return true;
        } catch (Throwable t) {
            Log.w(TAG, "post failed: " + t);
            return false;
        }
    }

    /** "And N more matching stories", its own quiet line in the group (a group header's words are hidden by Android). */
    static final int ID_MORE = 7304;

    /** A story alert: the picture when it is pulled open, Save for Later (without opening the app) and Listen. */
    static boolean postStory(Context c, String channel, int id, String title, String text, String link, String group, String img) {
        try {
            if (!notificationsEnabled(c)) return false;
            ensureChannels(c);
            NotificationCompat.Builder b = new NotificationCompat.Builder(c, channel)
                .setSmallIcon(R.drawable.cy_ic_notif)
                .setColor(0xFF133A28)
                .setContentTitle(title)
                .setContentText(text)
                .setAutoCancel(true)
                .setPriority(NotificationCompat.PRIORITY_DEFAULT)
                .setContentIntent(openIntent(c, link, id))
                .setGroup(group);
            // no picture while Data Saver is on
            android.net.ConnectivityManager cm = (android.net.ConnectivityManager) c.getSystemService(Context.CONNECTIVITY_SERVICE);
            boolean saver = cm != null && cm.getRestrictBackgroundStatus() == android.net.ConnectivityManager.RESTRICT_BACKGROUND_STATUS_ENABLED;
            android.graphics.Bitmap pic = !saver && img != null && img.startsWith("https://") ? CyWidgetProvider.picture(img) : null;
            if (pic != null) {
                b.setLargeIcon(pic).setStyle(new NotificationCompat.BigPictureStyle().bigPicture(pic)
                    .bigLargeIcon((android.graphics.Bitmap) null).setBigContentTitle(title).setSummaryText(text.replace('\n', ' ')));
            } else {
                b.setStyle(new NotificationCompat.BigTextStyle().bigText(text));
            }
            if (isHttpUrl(link)) {
                b.addAction(R.drawable.cy_ic_save, "Save for Later", CyWidgets.saveIntent(c, link, id, id));
                b.addAction(R.drawable.cy_ic_play, "Listen", openIntent(c, LISTEN_MARK + link, id + 30000));
            }
            if (CH_BIG.equals(channel)) b.addAction(R.drawable.cy_ic_stop, "Mute This Story", CyWidgets.muteIntent(c, title, id));
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return false;
            nm.notify(id, b.build());
            return true;
        } catch (Throwable t) {
            Log.w(TAG, "postStory failed: " + t);
            return post(c, channel, id, title, text, link, group, false);
        }
    }

    /**
     * The edition notice: the cover headline as a BigText notification. With showOnLock it is PUBLIC, so the headline
     * shows on the lock screen; otherwise the lock screen only gets a plain "your edition is ready" version.
     */
    static boolean postEdition(Context c, String channel, int id, String title, String headline, String big, String openUrl, boolean showOnLock) {
        return postEdition(c, channel, id, title, headline, big, openUrl, showOnLock, null);
    }

    /** The same notice with the cover photograph: shown small when collapsed and as the big picture when pulled open (4 Dec 2026, f3). */
    static boolean postEdition(Context c, String channel, int id, String title, String headline, String big, String openUrl, boolean showOnLock, android.graphics.Bitmap pic) {
        try {
            if (!notificationsEnabled(c)) return false;
            ensureChannels(c);
            NotificationCompat.Builder pub = new NotificationCompat.Builder(c, channel)
                .setSmallIcon(R.drawable.cy_ic_notif)
                .setColor(0xFF133A28)
                .setContentTitle(title)
                .setContentText("Open CyPress to read it");
            NotificationCompat.Builder b = new NotificationCompat.Builder(c, channel)
                .setSmallIcon(R.drawable.cy_ic_notif)
                .setColor(0xFF133A28)
                .setContentTitle(title)
                .setContentText(headline)
                .setStyle(new NotificationCompat.BigTextStyle().bigText(big))
                .setAutoCancel(true)
                .setPriority(NotificationCompat.PRIORITY_LOW)
                .setCategory(NotificationCompat.CATEGORY_RECOMMENDATION)
                .setVisibility(showOnLock ? NotificationCompat.VISIBILITY_PUBLIC : NotificationCompat.VISIBILITY_PRIVATE)
                .setContentIntent(openIntent(c, openUrl, id));
            if (pic != null) {
                b.setLargeIcon(pic);
                b.setStyle(new NotificationCompat.BigPictureStyle().bigPicture(pic).bigLargeIcon((android.graphics.Bitmap) null)
                    .setBigContentTitle(title).setSummaryText(big.startsWith(headline + "\n") && channel.equals(CH_DIGEST) && openUrl.equals("cypress:view:we") ? big.replace('\n', '\u00b7').replace("\u00b7", "  \u00b7  ") : headline));
            }
            if (!showOnLock) b.setPublicVersion(pub.build());
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return false;
            nm.notify(id, b.build());
            return true;
        } catch (Throwable t) {
            Log.w(TAG, "postEdition failed: " + t);
            return false;
        }
    }

    // ---------------------------------------------------------------- files / json helpers

    static String readFile(File f) {
        FileInputStream in = null;
        try {
            if (!f.exists()) return null;
            in = new FileInputStream(f);
            ByteArrayOutputStream bo = new ByteArrayOutputStream();
            byte[] buf = new byte[16384];
            int n;
            while ((n = in.read(buf)) > 0) bo.write(buf, 0, n);
            return new String(bo.toByteArray(), "UTF-8");
        } catch (Throwable t) {
            return null;
        } finally {
            try {
                if (in != null) in.close();
            } catch (Throwable t) {
                // ignore
            }
        }
    }

    static boolean writeFile(File f, String content) {
        FileOutputStream os = null;
        try {
            File tmp = new File(f.getPath() + ".tmp");
            os = new FileOutputStream(tmp);
            os.write(content.getBytes("UTF-8"));
            os.close();
            os = null;
            if (f.exists()) f.delete();
            return tmp.renameTo(f);
        } catch (Throwable t) {
            return false;
        } finally {
            try {
                if (os != null) os.close();
            } catch (Throwable t) {
                // ignore
            }
        }
    }

    /** Builds a JSObject from a JSON string; empty object on failure. */
    static JSObject obj(String json) {
        try {
            return new JSObject(json);
        } catch (Throwable t) {
            return new JSObject();
        }
    }

    static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    // ---------------------------------------------------------------- background sync config

    /** Keeps only what the worker understands and stores it. Returns the sanitized config. */
    static JSONObject saveConfig(Context c, JSONObject in) throws Exception {
        JSONObject out = new JSONObject();
        JSONArray feeds = new JSONArray();
        JSONArray inFeeds = in.optJSONArray("feeds");
        if (inFeeds != null) {
            for (int i = 0; i < inFeeds.length() && feeds.length() < 100; i++) {
                JSONObject f = inFeeds.optJSONObject(i);
                if (f == null) continue;
                String url = f.optString("url", "");
                if (!(url.startsWith("http://") || url.startsWith("https://"))) continue;
                JSONObject o = new JSONObject();
                o.put("id", f.optString("id", url));
                o.put("url", url);
                o.put("title", f.optString("title", ""));
                feeds.put(o);
            }
        }
        out.put("feeds", feeds);

        JSONArray mute = new JSONArray(), inMute = in.optJSONArray("mute");
        if (inMute != null) for (int i = 0; i < inMute.length() && mute.length() < 200; i++) mute.put(inMute.optString(i, ""));
        out.put("mute", mute);

        JSONObject a = in.optJSONObject("alerts");
        JSONObject ao = new JSONObject();
        ao.put("enabled", a != null && a.optBoolean("enabled", false));
        JSONArray kw = new JSONArray();
        if (a != null && a.optJSONArray("keywords") != null) {
            JSONArray k = a.optJSONArray("keywords");
            for (int i = 0; i < k.length() && kw.length() < 100; i++) {
                String s = k.optString(i, "").trim();
                if (s.length() > 0) kw.put(s);
            }
        }
        ao.put("keywords", kw);
        JSONArray ids = a == null ? null : a.optJSONArray("feedIds");
        if (ids != null) {
            JSONArray io = new JSONArray();
            for (int i = 0; i < ids.length(); i++) io.put(ids.optString(i, ""));
            ao.put("feedIds", io);
        } else {
            ao.put("feedIds", JSONObject.NULL);
        }
        out.put("alerts", ao);

        JSONObject p = in.optJSONObject("pack");
        JSONObject po = new JSONObject();
        po.put("enabled", p != null && p.optBoolean("enabled", false));
        int hour = p == null ? 7 : p.optInt("hour", 7);
        po.put("hour", Math.max(0, Math.min(23, hour)));
        int count = p == null ? 10 : p.optInt("count", 10);
        po.put("count", Math.max(1, Math.min(50, count)));
        out.put("pack", po);

        JSONObject w = in.optJSONObject("widget");
        JSONObject wo = new JSONObject();
        wo.put("enabled", w == null || w.optBoolean("enabled", true)); // a placed widget is the switch: on unless turned off
        out.put("widget", wo);

        JSONObject bs = in.optJSONObject("big");
        out.put("big", new JSONObject().put("enabled", bs != null && bs.optBoolean("enabled", false)));

        // Digest notice: when and how often (the worker reads these exact keys).
        JSONObject d = in.optJSONObject("digest");
        JSONObject dout = new JSONObject();
        dout.put("enabled", d != null && d.optBoolean("enabled", false));
        String when = d == null ? "morning" : d.optString("when", "morning");
        if (!"morning".equals(when) && !"evening".equals(when) && !"both".equals(when)) when = "morning";
        dout.put("when", when);
        dout.put("weekly", d != null && d.optBoolean("weekly", false));
        dout.put("weekday", clampInt(d == null ? 0 : d.optInt("weekday", 0), 0, 6));
        dout.put("morningHour", clampInt(d == null ? 7 : d.optInt("morningHour", 7), 0, 23));
        dout.put("eveningHour", clampInt(d == null ? 18 : d.optInt("eveningHour", 18), 0, 23));
        dout.put("lock", d == null || d.optBoolean("lock", true));
        dout.put("open", d == null ? "" : d.optString("open", ""));
        dout.put("pics", d == null || d.optBoolean("pics", true));
        // The day's cover headline (kept short), so the edition notice can show it.
        JSONObject cvIn = d == null ? null : d.optJSONObject("cover");
        if (cvIn != null && cvIn.optString("t", "").trim().length() > 0) {
            JSONObject cvOut = new JSONObject();
            cvOut.put("t", cvIn.optString("t", "").trim());
            cvOut.put("f", cvIn.optString("f", "").trim());
            cvOut.put("n", clampInt(cvIn.optInt("n", 0), 0, 99));
            cvOut.put("at", cvIn.optLong("at", System.currentTimeMillis()));
            cvOut.put("i", cvIn.optString("i", "").trim());
            cvOut.put("d", cvIn.optString("d", "").trim());
            dout.put("cover", cvOut);
        }
        out.put("digest", dout);

        // Quiet hours: no alerts, digest or pack announcements between "from" and "to".
        JSONObject q = in.optJSONObject("quiet");
        JSONObject qout = new JSONObject();
        qout.put("enabled", q != null && q.optBoolean("enabled", false));
        qout.put("from", clampInt(q == null ? 22 : q.optInt("from", 22), 0, 23));
        qout.put("to", clampInt(q == null ? 7 : q.optInt("to", 7), 0, 23));
        out.put("quiet", qout);

        // Data saver: only sync on unmetered networks. The page sends "dataSaver"; "unmetered" and "dsave" mean the same.
        out.put("dataSaver", in.optBoolean("dataSaver", false) || in.optBoolean("unmetered", false) || in.optBoolean("dsave", false));

        prefs(c).edit().putString("bg_config", out.toString()).apply();
        return out;
    }

    private static int clampInt(int v, int lo, int hi) {
        return Math.max(lo, Math.min(hi, v));
    }

    static JSONObject readConfig(Context c) {
        try {
            String s = prefs(c).getString("bg_config", null);
            return s == null ? null : new JSONObject(s);
        } catch (Throwable t) {
            return null;
        }
    }

    static boolean anyEnabled(Context c, JSONObject cfg) {
        return anyBut(c, cfg) || CyPaper.enabled(cfg);
    }

    /** Anything besides the morning paper that needs the hourly look. */
    static boolean anyBut(Context c, JSONObject cfg) {
        if (cfg == null) return false;
        JSONArray feeds = cfg.optJSONArray("feeds");
        if (feeds == null || feeds.length() == 0) return false;
        JSONObject a = cfg.optJSONObject("alerts");
        JSONObject p = cfg.optJSONObject("pack");
        JSONObject w = cfg.optJSONObject("widget");
        JSONObject dg = cfg.optJSONObject("digest");
        JSONObject bg = cfg.optJSONObject("big");
        return (dg != null && dg.optBoolean("enabled", false))
            || (bg != null && bg.optBoolean("enabled", false))
            || (a != null && a.optBoolean("enabled", false))
            || (p != null && p.optBoolean("enabled", false))
            || ((w == null || w.optBoolean("enabled", true)) && hasWidgets(c));
    }

    /** (Re)schedules the hourly sync, or cancels it when nothing needs it. */
    static void schedule(Context c, JSONObject cfg) {
        WorkManager wm = WorkManager.getInstance(c);
        if (!anyEnabled(c, cfg)) {
            wm.cancelUniqueWork(WORK_NAME);
            return;
        }
        // "dsave" is what an earlier build stored; the page now sends dataSaver / unmetered
        boolean dsave = cfg.optBoolean("dataSaver", false) || cfg.optBoolean("unmetered", false) || cfg.optBoolean("dsave", false);
        try { // the phone's own Data Saver counts too
            android.net.ConnectivityManager cm = (android.net.ConnectivityManager) c.getSystemService(Context.CONNECTIVITY_SERVICE);
            if (cm != null && cm.getRestrictBackgroundStatus() == android.net.ConnectivityManager.RESTRICT_BACKGROUND_STATUS_ENABLED) dsave = true;
        } catch (Throwable t) { /* keep the page's setting */ }
        Constraints cons = new Constraints.Builder()
            .setRequiredNetworkType(dsave ? NetworkType.UNMETERED : NetworkType.CONNECTED)
            .setRequiresBatteryNotLow(true)
            .build();
        PeriodicWorkRequest req = new PeriodicWorkRequest.Builder(CyBgWorker.class, 60, TimeUnit.MINUTES)
            .setConstraints(cons)
            .build();
        wm.enqueueUniquePeriodicWork(WORK_NAME, ExistingPeriodicWorkPolicy.UPDATE, req);
    }

    static void runNow(Context c) {
        OneTimeWorkRequest req = new OneTimeWorkRequest.Builder(CyBgWorker.class).build();
        WorkManager.getInstance(c).enqueueUniqueWork(WORK_NOW, ExistingWorkPolicy.KEEP, req);
    }

    // ---------------------------------------------------------------- widget

    /** Stores the headlines and fetches their pictures in the background (the widget is redrawn when they arrive). */
    static void saveHeadlines(Context c, JSONArray headlines) {
        saveHeadlines(c, headlines, false);
    }

    /** With wait = true the pictures are fetched before this returns (for the background worker, which may be stopped afterwards). */
    static void saveHeadlines(Context c, JSONArray headlines, boolean wait) {
        try {
            JSONArray out = new JSONArray();
            for (int i = 0; i < headlines.length() && out.length() < CyWidgetProvider.MAX; i++) {
                JSONObject h = headlines.optJSONObject(i);
                if (h == null) continue;
                String t = h.optString("title", "").trim();
                if (t.length() == 0) continue;
                String link = h.optString("link", "");
                JSONObject o = new JSONObject();
                o.put("title", t);
                o.put("link", isHttpUrl(link) ? link : "");
                o.put("src", h.optString("src", ""));
                o.put("img", h.optString("img", ""));
                long dt = h.optLong("date", 0L);
                if (dt > 0) o.put("date", dt);
                if (h.optBoolean("read", false)) o.put("read", true);
                if (h.optBoolean("nw", false)) o.put("nw", true); // not seen yet: a dot on the widgets
                if (h.optBoolean("sv", false)) o.put("sv", true); // saved: the Top Story's Save button shows it
                out.put(o);
            }
            prefs(c).edit().putString("widget_headlines", out.toString()).putString("widget_edk", editionKey()).apply();
            CyWidgets.onNewStories(c, out);
            final Context app = c.getApplicationContext();
            if (!hasWidgets(app)) return; // nothing on a home screen: no pictures to fetch
            final JSONArray snap = out;
            Future<?> job = IMG_EXEC.submit(new Runnable() {
                @Override
                public void run() {
                    try {
                        if (CyWidgetProvider.fetchImages(app, snap)) updateWidgets(app);
                    } catch (Throwable t) {
                        Log.w(TAG, "widget pictures failed: " + t);
                    }
                }
            });
            if (wait) {
                try {
                    job.get(150, TimeUnit.SECONDS);
                } catch (Throwable t) {
                    Log.w(TAG, "widget pictures did not finish: " + t);
                }
            }
        } catch (Throwable t) {
            Log.w(TAG, "saveHeadlines failed: " + t);
        }
    }

    /** A widget was just placed: that is the switch. Stories are fetched at once, and kept coming from then on. */
    static void widgetPlaced(Context c) {
        try {
            JSONObject cfg = readConfig(c);
            JSONArray f = cfg == null ? null : cfg.optJSONArray("feeds");
            if (f == null || f.length() == 0) return; // the app has not been opened yet
            JSONObject w = cfg.optJSONObject("widget");
            if (w != null && !w.optBoolean("enabled", true)) return;
            schedule(c, cfg);
            runNow(c);
        } catch (Throwable t) {
            Log.w(TAG, "widgetPlaced failed: " + t);
        }
    }

    /** What an empty widget says: the stories are on their way, or the app has to be opened once first. */
    static String emptyText(Context c) {
        JSONObject cfg = readConfig(c);
        JSONArray f = cfg == null ? null : cfg.optJSONArray("feeds");
        JSONObject w = cfg == null ? null : cfg.optJSONObject("widget");
        return f != null && f.length() > 0 && (w == null || w.optBoolean("enabled", true)) ? "Getting your stories" : "Open CyPress to load your stories";
    }

    /** The edition the clock is in, as the app counts it: morning from 5, evening from 17 (before 5 it is still yesterday's evening). */
    static String editionKey() {
        java.util.Calendar cal = java.util.Calendar.getInstance();
        int h = cal.get(java.util.Calendar.HOUR_OF_DAY);
        if (h < 5) cal.add(java.util.Calendar.DAY_OF_MONTH, -1);
        return cal.get(java.util.Calendar.YEAR) + "-" + cal.get(java.util.Calendar.DAY_OF_YEAR) + (h >= 5 && h < 17 ? "m" : "e");
    }

    static boolean hasWidgets(Context c) {
        try {
            return CyWidgets.any(c);
        } catch (Throwable t) {
            return true; // cannot tell: do the work
        }
    }

    static JSONArray readHeadlines(Context c) {
        try {
            String s = prefs(c).getString("widget_headlines", null);
            return s == null ? new JSONArray() : new JSONArray(s);
        } catch (Throwable t) {
            return new JSONArray();
        }
    }

    static void updateWidgets(Context c) {
        try {
            CyWidgets.refreshAll(c);
        } catch (Throwable t) {
            Log.w(TAG, "widget update failed: " + t);
        }
    }
}
