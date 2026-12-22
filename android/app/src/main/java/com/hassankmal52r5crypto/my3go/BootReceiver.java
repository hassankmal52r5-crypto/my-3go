package com.hassankmal52r5crypto.my3go;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/**
 * Puts the reminders back after the things that quietly take every alarm away.
 *
 * A reboot empties AlarmManager: without this, every reminder he set is gone and the phone is
 * silent about it - the worst kind of failure, because nothing looks wrong. The same applies after
 * an app update and after the clock or the timezone moves, which is why those are here too.
 */
public final class BootReceiver extends BroadcastReceiver {

    @Override
    public void onReceive(Context context, Intent intent) {
        if (context == null || intent == null) {
            return;
        }
        String action = intent.getAction();
        if (action == null) {
            return;
        }
        if (Intent.ACTION_BOOT_COMPLETED.equals(action)
                || Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)
                || Intent.ACTION_TIME_CHANGED.equals(action)
                || Intent.ACTION_TIMEZONE_CHANGED.equals(action)
                || "android.intent.action.QUICKBOOT_POWERON".equals(action)
                || "com.htc.intent.action.QUICKBOOT_POWERON".equals(action)) {
            Reminders.rearmAll(context);
        }
    }
}
