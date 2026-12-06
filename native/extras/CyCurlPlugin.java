package com.cypress.reader;

import android.animation.Animator;
import android.animation.AnimatorListenerAdapter;
import android.animation.ValueAnimator;
import android.app.Activity;
import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.LightingColorFilter;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.Rect;
import android.graphics.RectF;
import android.graphics.Shader;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.util.Log;
import android.view.PixelCopy;
import android.view.View;
import android.view.ViewGroup;
import android.view.animation.AccelerateDecelerateInterpolator;
import android.view.animation.DecelerateInterpolator;
import android.webkit.WebView;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * The page curl of the World Edition, drawn by Android instead of by the web page ("CyCurl").
 *
 * WHY THIS EXISTS (David, 2 Dec 2026: "how is it that Google Play Books, Kindle and Apple Books are able to
 * make it so smooth"). Those apps draw a page once, as a picture, and bend that picture while it turns. A
 * web page can tilt a piece of itself but cannot bend one, so the web turn fakes a bend out of a dozen
 * copies of the page - which costs time when a turn starts, and copies are what the Fold once left on screen
 * as ghosts (issue 53). Here there are no copies in the page at all:
 *
 *   begin   a picture is taken of the magazine as it stands (A) and laid over the web view, so the page
 *           underneath can change without being seen to;
 *   target  the web page has jumped to the page being turned to; where the turn needs to SHOW that page
 *           (the back of a leaf on a spread, a page coming back on a phone) a second picture is taken (B);
 *   set     the leaf is drawn at a point in its turn, 0..1 - a finger drives this;
 *   run     the leaf is carried the rest of the way, or laid back down;
 *   end     the picture is taken away and the live page is there, already in place.
 *
 * The bend is the reader's: a sheet held at the spine that bows as it swings over. It is drawn as narrow
 * upright slices of the picture, each placed where that part of the sheet has got to and grown a little
 * where it lifts toward the reader.
 *
 * Every method catches everything; a failure rejects and the web page turns the page its own way. A picture
 * left up for six seconds with nothing asked of it takes itself down, so a turn that is never finished
 * cannot leave the magazine covered.
 */
@CapacitorPlugin(name = "CyCurl")
public class CyCurlPlugin extends Plugin {
    private static final String TAG = "CyCurl";
    private final Handler ui = new Handler(Looper.getMainLooper());
    private CurlView view;
    private final Rect rect = new Rect();
    private ValueAnimator anim;
    private final Runnable giveUp = this::drop;

    private void arm() {
        ui.removeCallbacks(giveUp);
        ui.postDelayed(giveUp, 6000);
    }

    private void drop() {
        ui.removeCallbacks(giveUp);
        try {
            if (anim != null) {
                anim.removeAllListeners();
                anim.cancel();
                anim = null;
            }
            if (view != null) {
                ViewGroup p = (ViewGroup) view.getParent();
                if (p != null) p.removeView(view);
                view.release();
                view = null;
            }
        } catch (Throwable t) {
            Log.w(TAG, "drop: " + t);
        }
    }

    /** The part of the web view the magazine's pages fill, in real pixels. */
    private boolean place(PluginCall call, WebView wv) {
        double vw = call.getDouble("vw", 0.0);
        if (vw <= 0 || wv.getWidth() <= 0) return false;
        float k = (float) (wv.getWidth() / vw);
        int l = Math.round((float) (call.getDouble("x", 0.0) * k));
        int t = Math.round((float) (call.getDouble("y", 0.0) * k));
        int r = Math.round((float) ((call.getDouble("x", 0.0) + call.getDouble("w", 0.0)) * k));
        int b = Math.round((float) ((call.getDouble("y", 0.0) + call.getDouble("h", 0.0)) * k));
        rect.set(Math.max(0, l), Math.max(0, t), Math.min(wv.getWidth(), r), Math.min(wv.getHeight(), b));
        return rect.width() > 8 && rect.height() > 8;
    }

    /** The web view drawn straight into a picture. Works whatever is laid over it, but is the slower way. */
    private Bitmap drawn(WebView wv) {
        Bitmap bmp = Bitmap.createBitmap(rect.width(), rect.height(), Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(bmp);
        c.translate(-rect.left - wv.getScrollX(), -rect.top - wv.getScrollY());
        wv.draw(c);
        return bmp;
    }

    private interface Got {
        void got(Bitmap b, String how);
    }

    /** What is on the screen now, copied from the window: fast, and exactly what the reader is looking at. */
    private void shot(WebView wv, Got done) {
        try {
            if (Build.VERSION.SDK_INT >= 26) {
                Activity a = getActivity();
                int[] at = new int[2];
                wv.getLocationInWindow(at);
                Rect src = new Rect(at[0] + rect.left, at[1] + rect.top, at[0] + rect.right, at[1] + rect.bottom);
                final Bitmap bmp = Bitmap.createBitmap(rect.width(), rect.height(), Bitmap.Config.ARGB_8888);
                PixelCopy.request(a.getWindow(), src, bmp, result -> {
                    if (result == PixelCopy.SUCCESS) {
                        done.got(bmp, "copy");
                    } else {
                        try {
                            done.got(drawn(wv), "draw");
                        } catch (Throwable t) {
                            done.got(null, String.valueOf(t));
                        }
                    }
                }, ui);
                return;
            }
        } catch (Throwable t) {
            Log.w(TAG, "window copy failed, drawing instead: " + t);
        }
        try {
            done.got(drawn(wv), "draw");
        } catch (Throwable t) {
            done.got(null, String.valueOf(t));
        }
    }

    @PluginMethod
    public void begin(PluginCall call) {
        ui.post(() -> {
            try {
                final long t0 = SystemClock.uptimeMillis();
                final WebView wv = getBridge().getWebView();
                drop();
                if (!place(call, wv)) {
                    call.reject("no room to turn a page in");
                    return;
                }
                final boolean two = Boolean.TRUE.equals(call.getBoolean("two", false));
                final int dir = call.getInt("dir", 1) < 0 ? -1 : 1;
                int bg = 0xFFF3ECDC;
                try {
                    bg = Color.parseColor(call.getString("bg", "#f3ecdc"));
                } catch (Throwable ignore) {
                    /* a colour it cannot read keeps the paper colour */
                }
                final int paper = bg;
                shot(wv, (bmp, how) -> {
                    try {
                        if (bmp == null) {
                            call.reject("no picture of the page: " + how);
                            return;
                        }
                        ViewGroup parent = (ViewGroup) wv.getParent();
                        view = new CurlView(getContext());
                        view.setup(bmp, new Rect(rect), two, dir, paper);
                        /* laid exactly over the web view, whatever its parent does with its children */
                        ViewGroup.LayoutParams lp = new ViewGroup.LayoutParams(wv.getWidth(), wv.getHeight());
                        parent.addView(view, lp);
                        view.setX(wv.getX());
                        view.setY(wv.getY());
                        arm();
                        final JSObject o = new JSObject();
                        o.put("how", how);
                        o.put("ms", SystemClock.uptimeMillis() - t0);
                        /* answered once the picture has really been put on the screen, so the page under it may change */
                        view.post(() -> view.post(() -> call.resolve(o)));
                    } catch (Throwable t) {
                        drop();
                        call.reject("begin: " + t);
                    }
                });
            } catch (Throwable t) {
                drop();
                call.reject("begin: " + t);
            }
        });
    }

    @PluginMethod
    public void target(PluginCall call) {
        final long t0 = SystemClock.uptimeMillis();
        ui.post(() -> targetTry(call, t0, 0));
    }

    /**
     * The second picture: the page being turned TO, drawn from the web view after the page jumped. The web view can still be holding the page it showed
     * before the jump (the emulator caught it, 2 Dec 2026: the back of the leaf carried the page being LEFT). So the picture is checked against the first
     * one, and while it still looks like the same page it is taken again a moment later, eight times at most.
     */
    private void targetTry(PluginCall call, long t0, int n) {
        try {
            if (view == null) {
                call.reject("no turn has begun");
                return;
            }
            final WebView wv = getBridge().getWebView();
            Bitmap b = drawn(wv);
            /* Drawing the web view into a picture takes the frame it had ready, and the SCREEN can then go on showing the page from before the jump until
               something else makes it draw (the emulator, 2 Dec 2026: the turn landed and the old spread was still on the glass). It is told to draw again. */
            wv.invalidate();
            if (n < 8 && view.looksLikeA(b)) {
                b.recycle();
                arm();
                ui.postDelayed(() -> targetTry(call, t0, n + 1), 40);
                return;
            }
            view.setB(b);
            arm();
            JSObject o = new JSObject();
            o.put("ms", SystemClock.uptimeMillis() - t0);
            o.put("tries", n + 1);
            call.resolve(o);
        } catch (Throwable t) {
            call.reject("target: " + t);
        }
    }

    @PluginMethod
    public void set(PluginCall call) {
        final float p = (float) (double) call.getDouble("p", 0.0);
        ui.post(() -> {
            try {
                if (view != null) {
                    if (anim != null) {
                        anim.removeAllListeners();
                        anim.cancel();
                        anim = null;
                    }
                    view.setP(p);
                    arm();
                }
                call.resolve();
            } catch (Throwable t) {
                call.reject("set: " + t);
            }
        });
    }

    @PluginMethod
    public void run(PluginCall call) {
        final float to = (float) (double) call.getDouble("to", 1.0) >= .5f ? 1f : 0f;
        final int ms = Math.max(60, Math.min(2000, call.getInt("ms", 1280)));
        ui.post(() -> {
            try {
                if (view == null) {
                    call.reject("no turn has begun");
                    return;
                }
                if (anim != null) {
                    anim.removeAllListeners();
                    anim.cancel();
                }
                final float from = view.p;
                final ValueAnimator a = ValueAnimator.ofFloat(from, to);
                anim = a;
                a.setDuration(ms);
                /* a whole turn eases in and out; one let go of part-way only eases out */
                a.setInterpolator(from > .001f && from < .999f ? new DecelerateInterpolator(1.6f) : new AccelerateDecelerateInterpolator());
                a.addUpdateListener(v -> {
                    if (view != null) view.setP((Float) v.getAnimatedValue());
                });
                a.addListener(new AnimatorListenerAdapter() {
                    @Override
                    public void onAnimationEnd(Animator animation) {
                        if (anim == a) anim = null;
                        arm();
                        JSObject o = new JSObject();
                        o.put("frames", view == null ? 0 : view.frames);
                        o.put("worst", view == null ? 0 : view.worst);
                        call.resolve(o);
                    }
                });
                if (view != null) {
                    view.frames = 0;
                    view.worst = 0;
                    view.last = 0;
                }
                ui.removeCallbacks(giveUp);
                a.start();
            } catch (Throwable t) {
                call.reject("run: " + t);
            }
        });
    }

    @PluginMethod
    public void end(PluginCall call) {
        ui.post(() -> {
            try {
                /* the page underneath is asked to draw itself once more, and the picture comes down two frames later, so what is uncovered is the page as it is now */
                getBridge().getWebView().invalidate();
                final CurlView v = view;
                if (v != null) {
                    v.post(() -> v.post(() -> {
                        if (view == v) drop();
                        call.resolve();
                    }));
                    return;
                }
            } catch (Throwable t) {
                Log.w(TAG, "end: " + t);
            }
            drop();
            call.resolve();
        });
    }

    /** The picture of the page, and the leaf turning in it. */
    static class CurlView extends View {
        private Bitmap a, b;
        private final Rect r = new Rect();
        private boolean two;
        private int dir = 1, paper = 0xFFF3ECDC;
        float p;
        int frames, worst;
        long last;
        private final Paint bp = new Paint(Paint.FILTER_BITMAP_FLAG);
        private final Paint gp = new Paint();
        private final Rect src = new Rect();
        private final RectF dst = new RectF();
        private static final int N = 72;
        private final float[] bx0 = new float[N], bx1 = new float[N], bsc = new float[N], bth = new float[N];
        private final int[] bi = new int[N];
        /* THE SHADE IS PART OF THE SLICE, NOT A LAYER OVER IT. Each slice overlaps its neighbours by a hair so no gap shows; a shade drawn as its own
           rectangle either overlapped too (every seam shaded twice: dark stripes) or stopped short (light stripes) - both seen on the emulator, 2 Dec 2026.
           So the slice itself is drawn darker, through one of 65 ready-made filters; `wash` is the same for the back of a single page (paper showing through). */
        private static final int SH = 64;
        private final LightingColorFilter[] shade = new LightingColorFilter[SH + 1], wash = new LightingColorFilter[SH + 1];
        private final float[] bz = new float[N];

        CurlView(Context c) {
            super(c);
            setClickable(false);
            setFocusable(false);
            setWillNotDraw(false);
        }

        void setup(Bitmap bmp, Rect rr, boolean t, int d, int bg) {
            a = bmp;
            r.set(rr);
            two = t;
            dir = d;
            paper = bg;
            p = 0;
            for (int i = 0; i <= SH; i++) {
                float k = 1f - .5f * i / SH;
                int v = Math.round(255 * k);
                shade[i] = new LightingColorFilter(Color.rgb(v, v, v), 0);
                int m = Math.round(255 * .16f * k);
                wash[i] = new LightingColorFilter(Color.rgb(m, m, m), Color.rgb(Math.round(Color.red(bg) * .84f * k), Math.round(Color.green(bg) * .84f * k), Math.round(Color.blue(bg) * .84f * k)));
            }
        }

        /**
         * Whether a picture still shows the page being left. Twelve rows read every third pixel; "the same" is fewer than one pixel in fifty clearly different.
         * ON A SPREAD EACH PAGE IS JUDGED BY ITSELF (David's Fold, 6 Dec 2026, and the tablet image, runs 78 and 79): the web view can have drawn one of the two
         * new pages and still be holding the old one beside it. Judged as one picture, half new was "different enough", and the back of the leaf carried the
         * cover it was turning away from (or the page under it was still the cover's right half). Now either half still looking like the first picture means
         * the picture is taken again.
         */
        boolean looksLikeA(Bitmap o) {
            if (a == null || o == null || a.getWidth() != o.getWidth() || a.getHeight() != o.getHeight()) return false;
            int w = a.getWidth();
            return two ? same(o, 0, w / 2) || same(o, w / 2, w) : same(o, 0, w);
        }

        private boolean same(Bitmap o, int x0, int x1) {
            int h = a.getHeight(), diff = 0, tot = 0;
            for (int row = 1; row <= 12; row++) {
                int y = h * row / 13;
                for (int x = x0 + 1; x < x1; x += 3) {
                    int p0 = a.getPixel(x, y), p1 = o.getPixel(x, y);
                    tot++;
                    if (Math.abs(Color.red(p0) - Color.red(p1)) + Math.abs(Color.green(p0) - Color.green(p1)) + Math.abs(Color.blue(p0) - Color.blue(p1)) > 90) diff++;
                }
            }
            return tot > 0 && diff * 50 < tot;
        }

        void setB(Bitmap bmp) {
            b = bmp;
            invalidate();
        }

        void setP(float v) {
            p = Math.max(0f, Math.min(1f, v));
            invalidate();
        }

        void release() {
            try {
                if (a != null) a.recycle();
                if (b != null) b.recycle();
            } catch (Throwable ignore) {
                /* a picture already gone is gone */
            }
            a = null;
            b = null;
        }

        /** A band of a picture, columns sx0..sx1, drawn between dx0 and dx1 at the page's own height times k. */
        private void band(Canvas c, Bitmap bmp, float sx0, float sx1, float dx0, float dx1, float k) {
            band(c, bmp, sx0, sx1, dx0, dx1, k, null);
        }

        private LightingColorFilter dark(LightingColorFilter[] t, float d) {
            return t[Math.max(0, Math.min(SH, Math.round(Math.max(0f, Math.min(.5f, d)) / .5f * SH)))];
        }

        private void band(Canvas c, Bitmap bmp, float sx0, float sx1, float dx0, float dx1, float k, LightingColorFilter f) {
            if (bmp == null) return;
            bp.setColorFilter(f);
            int w = bmp.getWidth();
            int l = Math.max(0, Math.min(w - 1, (int) Math.floor(Math.min(sx0, sx1))));
            int rr = Math.max(l + 1, Math.min(w, (int) Math.ceil(Math.max(sx0, sx1))));
            src.set(l, 0, rr, bmp.getHeight());
            float h = r.height(), cy = r.top + h * .5f;
            dst.set(Math.min(dx0, dx1), cy - h * .5f * k, Math.max(dx0, dx1), cy + h * .5f * k);
            c.drawBitmap(bmp, src, dst, bp);
        }

        /** A soft shadow from x0 (dense) to x1 (nothing), the height of the page. */
        private void shadow(Canvas c, float x0, float x1, float alpha) {
            if (Math.abs(x1 - x0) < 1f || alpha <= .004f) return;
            int a0 = Math.round(255 * Math.max(0f, Math.min(1f, alpha)));
            gp.setShader(new LinearGradient(x0, 0, x1, 0, Color.argb(a0, 0, 0, 0), Color.argb(0, 0, 0, 0), Shader.TileMode.CLAMP));
            c.drawRect(Math.min(x0, x1), r.top, Math.max(x0, x1), r.bottom, gp);
        }

        @Override
        protected void onDraw(Canvas c) {
            long now = SystemClock.uptimeMillis();
            if (last != 0) {
                int d = (int) (now - last);
                if (d > worst) worst = d;
            }
            last = now;
            frames++;
            if (a == null || r.isEmpty()) return;
            final float W = r.width(), pw = two ? W / 2f : W;
            /* going back on a phone the leaf is the page ARRIVING, so it un-turns; until its picture is in, the page being left is simply shown */
            final boolean rev = !two && dir < 0;
            final Bitmap leaf = rev ? b : a;
            c.save();
            c.clipRect(r);
            if (leaf == null) {
                band(c, a, 0, W, r.left, r.right, 1f);
                c.restore();
                return;
            }
            final float q = rev ? 1f - p : p;
            /* what does not turn: on a phone going back, the page being left; on a spread, the page the leaf will come down on */
            if (!two) {
                if (rev) band(c, a, 0, W, r.left, r.right, 1f);
            } else if (dir > 0) {
                band(c, a, 0, pw, r.left, r.left + pw, 1f);
                /* THE PAGE THE LEAF UNCOVERS IS PRINTED FROM THE SECOND PICTURE, not looked at through a hole (run 80, the tablet image, 6 Dec 2026: the web view
                   had drawn the new spread into the picture while its own screen went on showing the cover, so the leaf lifted off the cover and found the
                   cover's right half under it). Until that picture is in, the hole stays. */
                if (b != null) band(c, b, pw, W, r.left + pw, r.right, 1f);
            } else {
                band(c, a, pw, W, r.left + pw, r.right, 1f);
                if (b != null) band(c, b, 0, pw, r.left, r.left + pw, 1f);
            }
            /* THE LEAF IS A SHEET HINGED AT THE SPINE THAT BOWS AS IT GOES OVER - the reader's own page turn (curlPose in the app), the same numbers.
               David, 2 Dec 2026, on the first native build: 'The page turn is backwards from how a page would turn.' That build ROLLED the sheet up from its outer
               edge, so the next page slid in face up across the page being left. A page is held at the spine: it lifts, arcs over, and comes down on the far
               side spine first. Its heading along the sheet is th(u) = al + cos(al)*th0*cos(pi*u/L): al is how far the hinge has swung (0 flat, pi flat on the
               other side), th0 the bow, which grows as the page lifts and fades as it lands. */
            final float hinge = two ? r.left + pw : r.left;
            final float sg = (two && dir < 0) ? -1f : 1f;
            final float L = pw;
            final double pe = q < .5f ? Math.pow(q, 1.2) : Math.min(1.0, .435 + (q - .5) * 2.05);
            final double want = Math.cos(pe * Math.PI), ac = Math.min(1.0, Math.abs(want));
            double th0 = 0;
            if (ac < 1) {
                double lo = 0, hi = 2.405;
                for (int n = 0; n < 20; n++) {
                    double m = (lo + hi) / 2;
                    if (j0(m) > ac) lo = m;
                    else hi = m;
                }
                th0 = (lo + hi) / 2;
            }
            final double bow = 1.7;
            th0 = Math.min(th0, want < 0 ? bow + (.95 - bow) * Math.min(1.0, -want / .8) : bow);
            final double al = Math.acos(Math.max(-1.0, Math.min(1.0, want / j0(th0))));
            final double cs = Math.cos(al) * th0;
            /* the shadow the lifted leaf throws: on the page it is leaving while it rises, on the page it is coming down on once it is past upright */
            if (q > .001f && q < .999f) {
                float lift = (float) Math.sin(al);
                if (al < Math.PI / 2) shadow(c, hinge, hinge + sg * L * .62f, .34f * lift);
                else shadow(c, hinge, hinge - sg * L * .62f, .30f * lift);
            }
            final double cam = L * 3.4, kz = .8, sw = L / (double) N;
            double px = 0, pz = 0;
            for (int i = 0; i < N; i++) {
                double t = al + cs * Math.cos(Math.PI * (i + .5) / N);
                double x0 = px, z0 = pz;
                px += sw * Math.cos(t);
                pz += sw * Math.sin(t);
                bx0[i] = hinge + sg * (float) (x0 * cam / (cam - z0 * kz));
                bx1[i] = hinge + sg * (float) (px * cam / (cam - pz * kz));
                double zm = (z0 + pz) * .5 * kz;
                bsc[i] = (float) (cam / (cam - zm));
                bth[i] = (float) t;
                bz[i] = (float) zm;
                bi[i] = i;
            }
            /* nearest the reader last: where the sheet doubles back over itself, the part on top is drawn on top */
            for (int i = 1; i < N; i++) {
                int v = bi[i];
                int j = i - 1;
                while (j >= 0 && bz[bi[j]] > bz[v]) {
                    bi[j + 1] = bi[j];
                    j--;
                }
                bi[j + 1] = v;
            }
            for (int n = 0; n < N; n++) {
                int i = bi[n];
                float u0 = L * i / N, u1 = L * (i + 1) / N;
                float lit = (float) Math.abs(Math.sin(bth[i]));
                if (Math.cos(bth[i]) >= 0) {
                    /* face up: the page being turned */
                    float s0 = two ? (dir > 0 ? pw + u0 : pw - u0) : u0, s1 = two ? (dir > 0 ? pw + u1 : pw - u1) : u1;
                    band(c, leaf, s0, s1, bx0[i] - .6f * sg, bx1[i] + .6f * sg, bsc[i], dark(shade, .30f * lit));
                } else if (two) {
                    /* gone over: the other side of the leaf is the page that comes next */
                    float s0 = dir > 0 ? pw - u0 : pw + u0, s1 = dir > 0 ? pw - u1 : pw + u1;
                    band(c, b != null ? b : a, s0, s1, bx0[i] + .6f * sg, bx1[i] - .6f * sg, bsc[i], dark(shade, .26f * lit + .02f));
                } else {
                    /* a single page has nothing printed for us on its back: the same page seen through the paper, faintly */
                    band(c, leaf, u0, u1, bx0[i] + .6f * sg, bx1[i] - .6f * sg, bsc[i], dark(wash, .24f * lit + .02f));
                }
            }
            c.restore();
        }

        /** The Bessel function J0, by its series: the chord of a bowed sheet is L*cos(al)*J0(cos(al)*th0). */
        private static double j0(double t) {
            double q = 1, sum = 1;
            for (int n = 1; n < 9; n++) {
                q *= -(t * t / 4) / (n * n);
                sum += q;
            }
            return sum;
        }
    }
}
