package com.cypress.reader;

import android.animation.Animator;
import android.animation.AnimatorListenerAdapter;
import android.animation.ValueAnimator;
import android.app.Activity;
import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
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
 * The bend is a sheet rolling over an upright cylinder that travels toward the spine: the part still flat,
 * the part on the roll, and the part that has gone over and lies face down. It is drawn as narrow upright
 * slices of the picture, each placed where the sheet has got to and grown a little where it lifts.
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
        ui.post(() -> {
            try {
                if (view == null) {
                    call.reject("no turn has begun");
                    return;
                }
                long t0 = SystemClock.uptimeMillis();
                Bitmap b = drawn(getBridge().getWebView());
                view.setB(b);
                arm();
                JSObject o = new JSObject();
                o.put("ms", SystemClock.uptimeMillis() - t0);
                call.resolve(o);
            } catch (Throwable t) {
                call.reject("target: " + t);
            }
        });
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
        final int ms = Math.max(60, Math.min(1500, call.getInt("ms", 520)));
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
        private final Paint sp = new Paint();
        private final Paint gp = new Paint();
        private final Rect src = new Rect();
        private final RectF dst = new RectF();
        private static final int N = 72;
        private final float[] bx0 = new float[N], bx1 = new float[N], bsc = new float[N], bth = new float[N];
        private final int[] bi = new int[N];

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
            if (bmp == null) return;
            int w = bmp.getWidth();
            int l = Math.max(0, Math.min(w - 1, (int) Math.floor(Math.min(sx0, sx1))));
            int rr = Math.max(l + 1, Math.min(w, (int) Math.ceil(Math.max(sx0, sx1))));
            src.set(l, 0, rr, bmp.getHeight());
            float h = r.height(), cy = r.top + h * .5f;
            dst.set(Math.min(dx0, dx1), cy - h * .5f * k, Math.max(dx0, dx1), cy + h * .5f * k);
            c.drawBitmap(bmp, src, dst, bp);
        }

        private void dim(Canvas c, int colour, float alpha) {
            if (alpha <= .004f) return;
            sp.setColor(colour);
            sp.setAlpha(Math.round(255 * Math.max(0f, Math.min(1f, alpha))));
            c.drawRect(dst, sp);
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
            } else {
                band(c, a, pw, W, r.left + pw, r.right, 1f);
            }
            /* the leaf is hinged at the left edge on a phone and at the spine on a spread; sg is the side it lies on before it turns */
            final float hinge = two ? r.left + pw : r.left;
            final float sg = (two && dir < 0) ? -1f : 1f;
            final float L = pw;
            final float rad = L * .115f * (float) Math.sin(Math.PI * q);
            final float f = L * (1f - q);
            final float arc = (float) Math.PI * rad;
            final float cam = L * 4.6f;
            /* the shadow the roll throws ahead of itself, on the page it is uncovering */
            if (q > .001f && q < .999f) {
                float edge = hinge + sg * (f + rad);
                shadow(c, edge, edge + sg * (rad * 1.5f + L * .05f), .30f * (float) Math.sin(Math.PI * Math.min(1f, q * 1.4f)));
            }
            int nb = 0;
            for (int i = 0; i < N; i++) {
                float u0 = L * i / N, u1 = L * (i + 1) / N, um = (u0 + u1) * .5f;
                float x0 = pos(u0, f, rad, arc), x1 = pos(u1, f, rad, arc);
                float th = um <= f ? 0f : (rad < .5f ? (float) Math.PI : Math.min((float) Math.PI, (um - f) / rad));
                float z = um <= f ? 0f : (rad < .5f ? 0f : (um - f < arc ? rad * (1f - (float) Math.cos(th)) : 2f * rad));
                float k = 1f + z / cam;
                float X0 = hinge + sg * x0, X1 = hinge + sg * x1;
                if (th > Math.PI / 2) {
                    /* this slice has gone over: it is drawn after everything still face up, so it lies on top */
                    bi[nb] = i;
                    bx0[nb] = X0;
                    bx1[nb] = X1;
                    bsc[nb] = k;
                    bth[nb] = th;
                    nb++;
                    continue;
                }
                float s0 = two ? (dir > 0 ? pw + u0 : pw - u0) : u0, s1 = two ? (dir > 0 ? pw + u1 : pw - u1) : u1;
                band(c, leaf, s0, s1, X0 - .6f * sg, X1 + .6f * sg, k);
                dim(c, Color.BLACK, .34f * (1f - (float) Math.cos(th)));
            }
            /* the far edge of the part lying face down throws a shadow on what it lies over */
            if (nb > 0 && L - f - arc > 1f) {
                float edge = hinge + sg * (f - (L - f - arc));
                shadow(c, edge, edge - sg * (L * .06f + rad), .26f * (float) Math.sin(Math.PI * q));
            }
            for (int j = 0; j < nb; j++) {
                int i = bi[j];
                float u0 = L * i / N, u1 = L * (i + 1) / N;
                if (two) {
                    /* the other side of the leaf is the page that comes next: its near page going forward, its far page going back */
                    float s0 = dir > 0 ? pw - u0 : pw + u0, s1 = dir > 0 ? pw - u1 : pw + u1;
                    band(c, b != null ? b : a, s0, s1, bx0[j] + .6f * sg, bx1[j] - .6f * sg, bsc[j]);
                    dim(c, Color.BLACK, .30f * (1f + (float) Math.cos(bth[j])) + .04f);
                } else {
                    /* a single page has nothing printed for us on its back: the same page seen through the paper, faintly */
                    band(c, leaf, u0, u1, bx0[j] + .6f * sg, bx1[j] - .6f * sg, bsc[j]);
                    dim(c, paper, .84f);
                    dim(c, Color.BLACK, .26f * (1f + (float) Math.cos(bth[j])) + .03f);
                }
            }
            c.restore();
        }

        /** How far from the hinge a point u along the sheet has got to: flat, on the roll, or gone over. */
        private static float pos(float u, float f, float rad, float arc) {
            if (u <= f) return u;
            float s = u - f;
            if (rad < .5f) return f - s;
            if (s < arc) return f + rad * (float) Math.sin(s / rad);
            return f - (s - arc);
        }
    }
}
