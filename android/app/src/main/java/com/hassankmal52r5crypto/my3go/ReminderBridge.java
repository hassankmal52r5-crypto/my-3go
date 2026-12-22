package com.hassankmal52r5crypto.my3go;

import android.app.Activity;
import android.webkit.JavascriptInterface;

import org.json.JSONArray;

import java.util.List;

/**
 * The page's way to put a notification on the phone.
 *
 * The page cannot post a notification that survives the app being closed, and a WebView's own
 * Notification API only fires while the page is alive. So the page hands a reminder to this, and
 * the alarm does the rest: title, body, and the moment it should arrive.
 *
 *   My3goNotify.schedule(id, title, body, when)   when = epoch ms, epoch s, or "2026-12-23 07:30"
 *   My3goNotify.cancel(id)
 *   My3goNotify.cancelAll()
 *   My3goNotify.pending()      JSON array of what is armed
 *   My3goNotify.permission()   "granted" | "denied" | "askable"
 *   My3goNotify.exact()        "exact" | "inexact"
 *   My3goNotify.requestPermission()  the one-time prompt, from the page
 *   My3goNotify.opened()       the reminder that was tapped to open the app, once
 *   My3goNotify.test()         a notification five seconds from now
 *
 * Everything returns a short string and never throws into the page.
 */
public final class ReminderBridge {

    private final Activity activity;

    ReminderBridge(Activity activity) {
        this.activity = activity;
    }

    @JavascriptInterface
    public String schedule(String id, String title, String body, String when) {
        return schedule(id, title, body, when, "");
    }

    /** The same, with the rival's face: a file name under assets/rival-faces. */
    @JavascriptInterface
    public String schedule(String id, String title, String body, String when, String face) {
        try {
            long at = parseWhen(when);
            if (at <= 0L) {
                return "error: bad time";
            }
            if (id == null || id.trim().length() == 0) {
                return "error: bad id";
            }
            if (!Reminders.schedule(activity, id.trim(), title, body, face == null ? "" : face, at)) {
                return "error: not scheduled";
            }
            return "ok";
        } catch (Throwable t) {
            return "error: " + t.getClass().getSimpleName();
        }
    }

    @JavascriptInterface
    public String cancel(String id) {
        try {
            Reminders.cancel(activity, id);
            return "ok";
        } catch (Throwable t) {
            return "error";
        }
    }

    @JavascriptInterface
    public String cancelAll() {
        try {
            for (Reminders.Item it : Reminders.all(activity)) {
                Reminders.cancel(activity, it.id);
            }
            Reminders.clear(activity);
            return "ok";
        } catch (Throwable t) {
            return "error";
        }
    }

    @JavascriptInterface
    public String pending() {
        JSONArray a = new JSONArray();
        try {
            List<Reminders.Item> items = Reminders.all(activity);
            for (Reminders.Item it : items) {
                a.put(it.json());
            }
        } catch (Throwable ignored) {
            // an empty array is the honest answer to a question that failed
        }
        return a.toString();
    }

    @JavascriptInterface
    public String permission() {
        try {
            if (Reminders.allowed(activity)) {
                return "granted";
            }
            if (android.os.Build.VERSION.SDK_INT >= 33) {
                boolean asked = activity.getSharedPreferences("updater", Activity.MODE_PRIVATE)
                        .getBoolean("notif_asked", false);
                return asked ? "denied" : "askable";
            }
            return "denied";
        } catch (Throwable t) {
            return "askable";
        }
    }

    @JavascriptInterface
    public String exact() {
        return Reminders.exactAllowed(activity) ? "exact" : "inexact";
    }

    /** The prompt, asked once ever. The app asks it itself on the first open after this update. */
    @JavascriptInterface
    public void requestPermission() {
        activity.runOnUiThread(new Runnable() {
            @Override
            public void run() {
                if (activity instanceof MainActivity) {
                    ((MainActivity) activity).requestNotificationPermission();
                }
            }
        });
    }

    @JavascriptInterface
    public String opened() {
        try {
            return Reminders.takeOpened(activity);
        } catch (Throwable t) {
            return "";
        }
    }

    @JavascriptInterface
    public String test() {
        try {
            long at = System.currentTimeMillis() + 5000L;
            Reminders.schedule(activity, "test-" + at, "My 3go", "الإشعارات شغالة · notifications work", at);
            return "ok";
        } catch (Throwable t) {
            return "error";
        }
    }

    /**
     * Epoch milliseconds, epoch seconds, or a local wall-clock string. A number below 1e11 is
     * seconds: 1e11 seconds is the year 5138, and 1e11 milliseconds is 1973, so nothing real falls
     * on the wrong side of that line.
     */
    static long parseWhen(String s) {
        if (s == null) {
            return -1L;
        }
        String t = s.trim();
        if (t.length() == 0) {
            return -1L;
        }
        try {
            long v = Long.parseLong(t);
            return v > 0 && v < 100000000000L ? v * 1000L : v;
        } catch (Throwable ignored) {
            // not a number: try the wall clock below
        }
        String w = t.replace('T', ' ').replace("Z", "").trim();
        String[] pats = {"yyyy-MM-dd HH:mm:ss", "yyyy-MM-dd HH:mm", "yyyy-MM-dd"};
        for (String p : pats) {
            try {
                java.text.SimpleDateFormat f = new java.text.SimpleDateFormat(p, java.util.Locale.US);
                f.setLenient(false);
                java.util.Date d = f.parse(w);
                if (d != null) {
                    return d.getTime();
                }
            } catch (Throwable ignored) {
                // next pattern
            }
        }
        return -1L;
    }
}
