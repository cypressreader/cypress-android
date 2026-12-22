package com.cypress.reader;

import android.app.PendingIntent;
import android.content.Intent;
import android.graphics.drawable.Icon;
import android.os.Build;
import android.service.quicksettings.Tile;
import android.service.quicksettings.TileService;
import android.util.Log;

/**
 * "Play Daily" in the pull-down panel (quick settings): starts The Daily, or pauses and resumes what is being read.
 * Nothing running: the app is opened, since the reading lives in its page.
 */
public class CyPlayTile extends TileService {
    private static final String TAG = "CyPlayTile";

    @Override
    public void onStartListening() {
        try {
            Tile t = getQsTile();
            if (t == null) return;
            boolean live = CyMediaService.instance != null, on = live && CyMediaService.isPlaying();
            t.setLabel(live ? (on ? "Pause CyPress" : "Resume CyPress") : "Play Daily");
            t.setContentDescription(live ? (on ? "Pause CyPress" : "Resume CyPress") : "Play The Daily in CyPress");
            t.setIcon(Icon.createWithResource(this, on ? R.drawable.cy_ic_pause : R.drawable.cy_ic_play));
            t.setState(on ? Tile.STATE_ACTIVE : Tile.STATE_INACTIVE);
            t.updateTile();
        } catch (Throwable e) {
            Log.w(TAG, "tile update failed: " + e);
        }
    }

    @Override
    public void onClick() {
        try {
            if (CyMediaService.instance != null) {
                boolean resume = !CyMediaService.isPlaying();
                Intent i = new Intent(this, CyMediaService.class).setAction(CyMediaService.ACT_TOGGLE);
                if (resume) startForegroundService(i); else startService(i);
                new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(this::onStartListening, 700);
                return;
            }
            Intent i = new Intent(this, MainActivity.class)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP)
                .putExtra(CyExtras.EXTRA_OPEN_URL, "cypress:view:listen");
            if (Build.VERSION.SDK_INT >= 34) {
                startActivityAndCollapse(PendingIntent.getActivity(this, 7421, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
            } else {
                startActivityAndCollapse(i);
            }
        } catch (Throwable e) {
            Log.w(TAG, "tile click failed: " + e);
        }
    }
}
