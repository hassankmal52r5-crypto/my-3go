package com.hassankmal52r5crypto.my3go;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.webkit.JavascriptInterface;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStreamWriter;

/**
 * The one bridge the page has into Android: it takes the export file the page builds, writes it
 * into the app's own cache folder and opens the share sheet with it.
 *
 * Only that: the name is sanitised, the body is written as UTF-8, and nothing is read back out.
 */
public final class ShareBridge {

    private final Activity activity;

    ShareBridge(Activity activity) {
        this.activity = activity;
    }

    /** The version actually installed, read from the package itself, never a string in the page. */
    @JavascriptInterface
    public String version() {
        try {
            android.content.pm.PackageInfo pi = activity.getPackageManager()
                    .getPackageInfo(activity.getPackageName(), 0);
            return pi.versionName + " \u00b7 build " + pi.versionCode;
        } catch (Throwable t) {
            return "";
        }
    }

    /**
     * The page says it has drawn its shell. The probe that decides whether a freshly installed copy
     * is good used to wait for onPageFinished, which waits for every subresource and - on a WebView
     * that starts its own engine cold - sometimes never arrives at all. The shell knows first, so it
     * says so here. Safe to call any number of times: markStartOk only clears a probe.
     */
    @JavascriptInterface
    public void started() {
        try {
            activity.runOnUiThread(new Runnable() {
                @Override public void run() {
                    try { if (activity instanceof MainActivity) ((MainActivity) activity).startOk(); } catch (Throwable ignored) {}
                }
            });
        } catch (Throwable ignored) {}
    }

    @JavascriptInterface
    public String shareFile(final String name, final String mime, final String text) {
        String safe = safeName(name);
        if (text == null) {
            return "error: empty";
        }
        File f = new File(ShareProvider.dir(activity), safe);
        try {
            FileOutputStream out = new FileOutputStream(f);
            OutputStreamWriter w = new OutputStreamWriter(out, "UTF-8");
            w.write(text);
            w.flush();
            w.close();
        } catch (Throwable t) {
            return "error: " + t;
        }
        final Uri uri = ShareProvider.uriFor(safe);
        final String type = (mime == null || mime.length() == 0) ? "application/json" : mime;
        activity.runOnUiThread(new Runnable() {
            @Override
            public void run() {
                try {
                    Intent send = new Intent(Intent.ACTION_SEND);
                    send.setType(type);
                    send.putExtra(Intent.EXTRA_STREAM, uri);
                    send.putExtra(Intent.EXTRA_SUBJECT, "My 3go progress");
                    send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    Intent chooser = Intent.createChooser(send, "تصدير التقدم · Export progress");
                    chooser.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    activity.startActivity(chooser);
                } catch (Throwable ignored) {
                    // nothing installed to receive it; the file is still on disk in the cache
                }
            }
        });
        return "ok";
    }

    private static String safeName(String name) {
        String s = (name == null || name.trim().length() == 0) ? "my3go-progress.json" : name.trim();
        s = s.replace('\\', '_').replace('/', '_').replace("..", "_");
        if (!s.toLowerCase().endsWith(".json")) {
            s = s + ".json";
        }
        return s;
    }
}
