package com.cypress.reader;

import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.widget.Toast;
import java.util.regex.Matcher;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * "Save to CyPress" in the phone's share list: the link is kept and you stay in the app you were in. It shows nothing but a
 * short note. The page picks the links up the next time CyPress is on screen (CyExtrasPlugin.shareSaved) and fetches their text.
 */
public class CySaveActivity extends Activity {
    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        String say = "There is no link in that";
        try {
            Intent i = getIntent();
            CharSequence t = i == null ? null : i.getCharSequenceExtra(Intent.EXTRA_TEXT), s = i == null ? null : i.getCharSequenceExtra(Intent.EXTRA_SUBJECT);
            Matcher m = CyExtras.URL_RE.matcher(t == null ? "" : t);
            if (m.find()) {
                SharedPreferences p = CyExtras.prefs(this);
                synchronized (CySaveActivity.class) {
                    JSONArray q = new JSONArray(p.getString("share_save", "[]"));
                    if (q.length() < 100) q.put(new JSONObject().put("u", m.group()).put("t", s == null ? "" : s.toString().trim()));
                    p.edit().putString("share_save", q.toString()).commit();
                }
                say = "Saved for later";
            }
        } catch (Throwable e) {
            say = "Couldn’t save that link";
        }
        Toast.makeText(getApplicationContext(), say, Toast.LENGTH_SHORT).show();
        finish();
    }
}
