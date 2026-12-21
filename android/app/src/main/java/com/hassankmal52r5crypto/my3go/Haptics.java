package com.hassankmal52r5crypto.my3go;

import android.content.Context;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.view.HapticFeedbackConstants;
import android.view.View;
import android.webkit.JavascriptInterface;

/**
 * The page's buzz, straight from Android.
 *
 * navigator.vibrate inside a WebView is not a shortcut to the motor. Chromium's vibration provider
 * checks android.permission.VIBRATE on the host app and returns without touching the hardware when
 * it is missing, and it also stays quiet while the ringer is on silent; either one is a tap that
 * looks handled and does nothing. This asks the Vibrator itself, so the buzz depends on neither, and
 * when even that is unavailable it falls back to the view's own haptic feedback, which needs no
 * permission at all.
 *
 * The page reaches this as window.My3goHaptic.vibrate("12"), or with a pattern "18,40,26": the same
 * numbers it used to hand to navigator.vibrate, in milliseconds.
 */
public final class Haptics {

    /* A firm tap, not a tick. The page asks for 12 ms, and a 12 ms single shot is at or below the
       threshold of feeling on a lot of phones - it is the shortest request this app makes, so every
       on-segment is raised to MIN_ON_MS and driven at full amplitude. A buzz he cannot feel is the
       same as no buzz. */
    private static final int AMPLITUDE = 255;
    private static final long MIN_ON_MS = 25;
    /* Nothing the app asks for comes near this; it is here so a bad string cannot start a long buzz. */
    private static final long MAX_TOTAL_MS = 2000;

    private final Context ctx;
    private final View view;

    Haptics(Context ctx, View view) {
        this.ctx = ctx;
        this.view = view;
    }

    @JavascriptInterface
    public void vibrate(String pattern) {
        long[] times = parse(pattern);
        if (times == null) {
            return;
        }
        if (vibrate(times)) {
            return;
        }
        haptic();
    }

    /** "12" or "18,40,26" into timings; null for anything that is not a short, sane pattern. */
    private static long[] parse(String s) {
        if (s == null) {
            return null;
        }
        String[] parts = s.trim().split(",");
        if (parts.length == 0 || parts.length > 32) {
            return null;
        }
        long[] out = new long[parts.length];
        long total = 0;
        for (int i = 0; i < parts.length; i++) {
            long v;
            try {
                v = Long.parseLong(parts[i].trim());
            } catch (NumberFormatException e) {
                return null;
            }
            if (v < 0) {
                return null;
            }
            out[i] = v;
            total += v;
        }
        if (total == 0 || total > MAX_TOTAL_MS) {
            return null;
        }
        for (int i = 0; i < out.length; i += 2) {
            if (out[i] < MIN_ON_MS) {
                out[i] = MIN_ON_MS;
            }
        }
        return out;
    }

    @SuppressWarnings("deprecation")
    private boolean vibrate(long[] times) {
        Vibrator v;
        try {
            v = (Vibrator) ctx.getSystemService(Context.VIBRATOR_SERVICE);
        } catch (Throwable t) {
            return false;
        }
        if (v == null || !v.hasVibrator()) {
            return false;
        }
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                int[] amps = new int[times.length];
                for (int i = 0; i < times.length; i++) {
                    amps[i] = (i % 2 == 0) ? AMPLITUDE : 0;
                }
                v.vibrate(VibrationEffect.createWaveform(times, amps, -1));
            } else {
                v.vibrate(times, -1);
            }
            return true;
        } catch (Throwable t) {
            return false;
        }
    }

    /** The last resort: the view's own haptic feedback, no permission required. */
    private void haptic() {
        try {
            view.post(new Runnable() {
                @Override
                public void run() {
                    try {
                        /* Ignore the touch-feedback toggle: this buzz is the feature he asked for,
                           not the keyboard's, so it should not go quiet because the phone's tap
                           feedback is off. The system's own vibration switch still applies. */
                        view.performHapticFeedback(HapticFeedbackConstants.VIRTUAL_KEY,
                                HapticFeedbackConstants.FLAG_IGNORE_GLOBAL_SETTING);
                    } catch (Throwable ignored) {
                        // a phone with no haptics at all: nothing left to try
                    }
                }
            });
        } catch (Throwable ignored) {
            // view already gone
        }
    }
}
