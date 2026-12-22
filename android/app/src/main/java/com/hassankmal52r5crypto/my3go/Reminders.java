package com.hassankmal52r5crypto.my3go;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

/**
 * The reminders the page hands to the app: one alarm per reminder, kept on disk so a reboot cannot
 * lose them, and a notification when the alarm goes off.
 *
 * Nothing here runs on a timer of its own. The page schedules a reminder with a title, a body and a
 * time; this asks AlarmManager for exactly that moment, with setExactAndAllowWhileIdle so doze does
 * not slide it into the afternoon, and posts the notification itself - the app does not have to be
 * open, and nothing in the page has to still be alive.
 *
 * Two things can make the alarm inexact or lost, and both are handled: Android 12+ can refuse exact
 * alarms until the user allows them in settings (the alarm is then set with setAndAllowWhileIdle, so
 * it still arrives, only later), and a reboot drops every alarm in the system (BootReceiver re-arms
 * every reminder that is still in the future).
 */
public final class Reminders {

    static final String ACTION_FIRE = "com.hassankmal52r5crypto.my3go.REMINDER_FIRE";
    static final String EXTRA_ID = "reminder_id";

    private static final String PREFS = "reminders";
    private static final String KEY_LIST = "list";
    private static final String KEY_OPENED = "opened";
    private static final String CHANNEL = "reminders";
    private static final Object LOCK = new Object();

    private Reminders() {
    }

    /** One reminder: a stable id from the page, the words to show, and the moment to show them. */
    static final class Item {
        final String id;
        final String title;
        final String body;
        final String face;
        final long at;

        Item(String id, String title, String body, long at) {
            this(id, title, body, "", at);
        }

        Item(String id, String title, String body, String face, long at) {
            this.id = id;
            this.title = title == null ? "" : title;
            this.body = body == null ? "" : body;
            this.face = face == null ? "" : face;
            this.at = at;
        }

        static Item from(JSONObject o) {
            if (o == null) {
                return null;
            }
            String id = o.optString("id", "");
            long at = o.optLong("at", 0L);
            if (id.length() == 0 || at <= 0L) {
                return null;
            }
            return new Item(id, o.optString("title", ""), o.optString("body", ""),
                    o.optString("face", ""), at);
        }

        JSONObject json() {
            JSONObject o = new JSONObject();
            try {
                o.put("id", id);
                o.put("title", title);
                o.put("body", body);
                o.put("face", face);
                o.put("at", at);
            } catch (Throwable ignored) {
                // a JSONObject that cannot take three strings and a long is not a thing
            }
            return o;
        }
    }

    private static SharedPreferences prefs(Context ctx) {
        return ctx.getApplicationContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    /* ---------------------------------------------------------------- the store */

    static List<Item> all(Context ctx) {
        List<Item> out = new ArrayList<Item>();
        synchronized (LOCK) {
            try {
                JSONArray a = new JSONArray(prefs(ctx).getString(KEY_LIST, "[]"));
                for (int i = 0; i < a.length(); i++) {
                    Item it = Item.from(a.optJSONObject(i));
                    if (it != null) {
                        out.add(it);
                    }
                }
            } catch (Throwable ignored) {
                // a corrupt list is an empty list, never a crash on launch
            }
        }
        return out;
    }

    static Item find(Context ctx, String id) {
        if (id == null) {
            return null;
        }
        for (Item it : all(ctx)) {
            if (id.equals(it.id)) {
                return it;
            }
        }
        return null;
    }

    private static void write(Context ctx, List<Item> items) {
        JSONArray a = new JSONArray();
        for (Item it : items) {
            a.put(it.json());
        }
        prefs(ctx).edit().putString(KEY_LIST, a.toString()).apply();
    }

    static void put(Context ctx, Item it) {
        synchronized (LOCK) {
            List<Item> items = all(ctx);
            boolean replaced = false;
            for (int i = 0; i < items.size(); i++) {
                if (items.get(i).id.equals(it.id)) {
                    items.set(i, it);
                    replaced = true;
                    break;
                }
            }
            if (!replaced) {
                items.add(it);
            }
            write(ctx, items);
        }
    }

    static void remove(Context ctx, String id) {
        if (id == null) {
            return;
        }
        synchronized (LOCK) {
            List<Item> items = all(ctx);
            for (int i = 0; i < items.size(); i++) {
                if (items.get(i).id.equals(id)) {
                    items.remove(i);
                    break;
                }
            }
            write(ctx, items);
        }
    }

    static void clear(Context ctx) {
        synchronized (LOCK) {
            write(ctx, new ArrayList<Item>());
        }
    }

    /* ------------------------------------------------------------ the alarms */

    /** A reminder the page just made. Stored first, so a reboot the next second cannot lose it. */
    static boolean schedule(Context ctx, String id, String title, String body, long at) {
        return schedule(ctx, id, title, body, "", at);
    }

    static boolean schedule(Context ctx, String id, String title, String body, String face, long at) {
        if (id == null || id.length() == 0 || at <= 0L) {
            return false;
        }
        Item it = new Item(id, title, body, face, at);
        put(ctx, it);
        arm(ctx, it);
        return true;
    }

    static void cancel(Context ctx, String id) {
        if (id == null) {
            return;
        }
        try {
            AlarmManager am = alarmManager(ctx);
            if (am != null) {
                am.cancel(fireIntent(ctx, id));
            }
        } catch (Throwable ignored) {
            // nothing armed is the same outcome as a cancelled alarm
        }
        remove(ctx, id);
    }

    /** Sets one alarm for one reminder: exact when the phone allows it, never skipped when it does not. */
    static void arm(Context ctx, Item it) {
        AlarmManager am = alarmManager(ctx);
        if (am == null) {
            return;
        }
        PendingIntent pi = fireIntent(ctx, it.id);
        // A time that has already gone by is fired at once rather than dropped: the page asked for
        // this reminder, and one that arrives a moment late is better than one that never arrives.
        long when = Math.max(it.at, System.currentTimeMillis() + 1000L);
        try {
            if (Build.VERSION.SDK_INT >= 31 && !am.canScheduleExactAlarms()) {
                // Android 12+: exact alarms are a permission the user grants in settings. Until
                // then the alarm still goes off, inside the system's doze window rather than on
                // the minute. It is re-armed exactly the moment he allows it (onResume).
                am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, when, pi);
            } else if (Build.VERSION.SDK_INT >= 23) {
                am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, when, pi);
            } else {
                am.setExact(AlarmManager.RTC_WAKEUP, when, pi);
            }
        } catch (SecurityException se) {
            try {
                am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, when, pi);
            } catch (Throwable ignored) {
                // nothing else to try
            }
        } catch (Throwable ignored) {
            // an alarm the system will not take leaves the reminder stored; the next launch re-arms
        }
    }

    /**
     * Every alarm is gone after a reboot, and a phone that has just come back up is exactly when a
     * reminder for later today matters most. This puts them all back.
     */
    static void rearmAll(Context ctx) {
        long now = System.currentTimeMillis();
        for (Item it : all(ctx)) {
            if (it.at <= now) {
                // its moment passed while the phone was off: firing it now, hours late, is noise
                remove(ctx, it.id);
                continue;
            }
            arm(ctx, it);
        }
    }

    private static AlarmManager alarmManager(Context ctx) {
        try {
            return (AlarmManager) ctx.getApplicationContext().getSystemService(Context.ALARM_SERVICE);
        } catch (Throwable t) {
            return null;
        }
    }

    private static PendingIntent fireIntent(Context ctx, String id) {
        Intent i = new Intent(ctx, AlarmReceiver.class);
        i.setAction(ACTION_FIRE);
        i.setData(Uri.parse("my3go://reminder/" + Uri.encode(id)));
        i.putExtra(EXTRA_ID, id);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) {
            flags |= PendingIntent.FLAG_IMMUTABLE;
        }
        return PendingIntent.getBroadcast(ctx.getApplicationContext(), requestCode(id), i, flags);
    }

    private static PendingIntent openIntent(Context ctx, String id) {
        Intent i = new Intent(ctx, MainActivity.class);
        i.setAction(Intent.ACTION_MAIN);
        i.addCategory(Intent.CATEGORY_LAUNCHER);
        i.setData(Uri.parse("my3go://reminder/" + Uri.encode(id)));
        i.putExtra(EXTRA_ID, id);
        i.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) {
            flags |= PendingIntent.FLAG_IMMUTABLE;
        }
        return PendingIntent.getActivity(ctx.getApplicationContext(), requestCode(id) + 7, i, flags);
    }

    private static int requestCode(String id) {
        return id == null ? 0 : (id.hashCode() & 0x7fffffff);
    }

    /* ------------------------------------------------------ notifications */

    static void ensureChannel(Context ctx) {
        if (Build.VERSION.SDK_INT < 26) {
            return;
        }
        try {
            NotificationManager nm = (NotificationManager) ctx.getApplicationContext()
                    .getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null || nm.getNotificationChannel(CHANNEL) != null) {
                return;
            }
            NotificationChannel ch = new NotificationChannel(CHANNEL,
                    ctx.getString(R.string.notif_channel), NotificationManager.IMPORTANCE_HIGH);
            ch.setDescription(ctx.getString(R.string.notif_channel_desc));
            ch.enableVibration(true);
            ch.setShowBadge(true);
            nm.createNotificationChannel(ch);
        } catch (Throwable ignored) {
            // a phone without channels is a phone below 26, handled by the old builder
        }
    }

    static boolean allowed(Context ctx) {
        try {
            if (Build.VERSION.SDK_INT >= 33 && ctx.getApplicationContext()
                    .checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)
                    != PackageManager.PERMISSION_GRANTED) {
                return false;
            }
            if (Build.VERSION.SDK_INT >= 24) {
                NotificationManager nm = (NotificationManager) ctx.getApplicationContext()
                        .getSystemService(Context.NOTIFICATION_SERVICE);
                return nm == null || nm.areNotificationsEnabled();
            }
            return true;
        } catch (Throwable t) {
            return true;
        }
    }

    static boolean exactAllowed(Context ctx) {
        if (Build.VERSION.SDK_INT < 31) {
            return true;
        }
        try {
            AlarmManager am = alarmManager(ctx);
            return am != null && am.canScheduleExactAlarms();
        } catch (Throwable t) {
            return true;
        }
    }

    /**
     * The app's own icon, for the right-hand side of the notification.
     *
     * Read from the installed package rather than shipped as a second copy of the artwork, so it
     * stays the icon he has even if it is ever changed: PackageManager hands back the launcher
     * drawable, and an adaptive icon comes back already masked, with transparent corners.
     *
     * The small icon stays the monochrome bell. Android tints that one flat and draws it in the
     * status bar, where the full-colour launcher would come out as a grey blob; the large icon is
     * the one that carries the app's face.
     */
    private static android.graphics.Bitmap appIcon;
    private static boolean appIconRead;

    private static android.graphics.Bitmap appIcon(Context ctx) {
        synchronized (Reminders.class) {
            if (appIconRead) {
                return appIcon;
            }
            appIconRead = true;
            try {
                android.graphics.drawable.Drawable d = null;
                try {
                    d = ctx.getPackageManager().getApplicationIcon(ctx.getApplicationInfo());
                } catch (Throwable ignored) {
                    // some skins fail to hand back the launcher drawable; fall back to the resource
                    // the manifest names, which is the same artwork
                }
                if (d == null) {
                    try {
                        d = ctx.getResources().getDrawable(ctx.getApplicationInfo().icon);
                    } catch (Throwable ignored) {
                        d = null;
                    }
                }
                if (d == null) {
                    appIcon = null;
                    return null;
                }
                int size = Math.round(64f * ctx.getResources().getDisplayMetrics().density);
                // the shade draws the large icon at 64dp; a little more keeps it sharp when the
                // notification is expanded, and never more than the slot can use
                if (size < 96) {
                    size = 96;
                }
                if (size > 192) {
                    size = 192;
                }
                android.graphics.Bitmap b = android.graphics.Bitmap.createBitmap(
                        size, size, android.graphics.Bitmap.Config.ARGB_8888);
                android.graphics.Canvas c = new android.graphics.Canvas(b);
                d.setBounds(0, 0, size, size);
                d.draw(c);
                appIcon = b;
            } catch (Throwable t) {
                appIcon = null;
            }
            return appIcon;
        }
    }

    /** A rival's face, bundled in assets, or null when the name is empty or the file is missing. */
    private static android.graphics.Bitmap faceIcon(Context ctx, String name) {
        if (name == null || name.length() == 0) {
            return null;
        }
        if (!name.matches("[A-Za-z0-9._-]+")) {
            return null;
        }
        java.io.InputStream in = null;
        try {
            in = ctx.getAssets().open("rival-faces/" + name);
            return android.graphics.BitmapFactory.decodeStream(in);
        } catch (Throwable t) {
            return null;
        } finally {
            try { if (in != null) in.close(); } catch (Throwable ignored) { }
        }
    }

    /** The absence chain is one notification, not forty-eight: each fire replaces the one before. */
    private static int notifyId(String id) {
        if (id != null && id.startsWith("rv-idle-")) {
            return 0x5A17E1;
        }
        return requestCode(id);
    }

    /**
     * Everything this app has posted comes off the shade.
     *
     * setAutoCancel only clears a notification he tapped. He opened the app from the launcher and
     * the rival's notification was still sitting there afterwards, which reads as the app ignoring
     * him. This runs on every resume, so a visit to the app leaves nothing stale behind.
     */
    static void dismissAll(Context ctx) {
        try {
            NotificationManager nm = (NotificationManager) ctx.getApplicationContext()
                    .getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm != null) {
                nm.cancelAll();
            }
        } catch (Throwable ignored) {
            // nothing posted, or nothing to cancel it with
        }
    }

    /** Shows the reminder. Returns false when the phone would not let it through. */
    static boolean post(Context ctx, Item it) {
        if (it == null) {
            return false;
        }
        try {
            NotificationManager nm = (NotificationManager) ctx.getApplicationContext()
                    .getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null || !allowed(ctx)) {
                return false;
            }
            ensureChannel(ctx);
            String title = it.title.length() == 0 ? ctx.getString(R.string.app_name) : it.title;
            Notification.Builder b = Build.VERSION.SDK_INT >= 26
                    ? new Notification.Builder(ctx, CHANNEL)
                    : new Notification.Builder(ctx);
            b.setSmallIcon(R.drawable.ic_notify)
                    .setContentTitle(title)
                    // Android hides the app name in the header on some skins; setting it as the
                    // sub-text puts it there whatever the phone would have done on its own, so a
                    // notification from the rival is identifiable as coming from this app.
                    .setSubText(ctx.getString(R.string.app_name))
                    .setContentText(it.body)
                    .setAutoCancel(true)
                    .setCategory(Notification.CATEGORY_REMINDER)
                    .setContentIntent(openIntent(ctx, it.id));
            // the app's face on the right; without it that side of the notification is empty
            android.graphics.Bitmap face = faceIcon(ctx, it.face);
            if (face == null) {
                face = appIcon(ctx);
            }
            if (face != null) {
                b.setLargeIcon(face);
            }
            if (it.body.length() > 0) {
                b.setStyle(new Notification.BigTextStyle().bigText(it.body));
            }
            if (Build.VERSION.SDK_INT < 26) {
                b.setPriority(Notification.PRIORITY_HIGH);
            }
            nm.notify(notifyId(it.id), b.build());
            return true;
        } catch (Throwable t) {
            return false;
        }
    }

    /* -------------------------------------------------- what the page reads */

    /** Remembers which reminder opened the app, so the page can go where it belongs. */
    static void markOpened(Context ctx, String id) {
        Item it = find(ctx, id);
        if (it == null) {
            return;
        }
        prefs(ctx).edit().putString(KEY_OPENED, it.json().toString()).apply();
    }

    /** The reminder that was tapped, once. Empty when the app was opened any other way. */
    static String takeOpened(Context ctx) {
        synchronized (LOCK) {
            String s = prefs(ctx).getString(KEY_OPENED, "");
            if (s == null || s.length() == 0) {
                return "";
            }
            prefs(ctx).edit().putString(KEY_OPENED, "").apply();
            return s;
        }
    }
}
