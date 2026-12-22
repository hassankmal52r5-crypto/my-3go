package com.hassankmal52r5crypto.my3go;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/**
 * One reminder's moment has come. Posts the notification and forgets the reminder: it was for this
 * time, and it is not a daily thing.
 *
 * This runs with the app closed, from the alarm alone, so nothing here may assume a page, an
 * activity or a running process.
 */
public final class AlarmReceiver extends BroadcastReceiver {

    @Override
    public void onReceive(Context context, Intent intent) {
        if (context == null || intent == null) {
            return;
        }
        String id = intent.getStringExtra(Reminders.EXTRA_ID);
        Reminders.Item it = Reminders.find(context, id);
        if (it == null) {
            return;
        }
        Reminders.post(context, it);
        Reminders.remove(context, id);
    }
}
