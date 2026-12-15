package com.hassankmal52r5crypto.my3go;

import android.content.Context;
import android.content.SharedPreferences;
import android.os.Handler;
import android.os.Looper;

import java.io.BufferedInputStream;
import java.io.BufferedReader;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

/**
 * Finds a newer build of the deployed site and stages it inside the app.
 *
 * The check is a HEAD on the live index.html, comparing its ETag with the one the running copy was
 * built from; that costs a few hundred bytes and no body. A newer ETag starts a quiet background
 * download of the repository zip, which is unpacked beside the running copy. Nothing is switched
 * over until the user taps the bar, or the app is opened again later.
 */
public final class UpdateManager {

    public interface Listener {
        void onState(int state, int progress);
    }

    public static final int STATE_NONE = 0;
    public static final int STATE_DOWNLOADING = 1;
    public static final int STATE_READY = 2;

    private static final String INDEX_URL = "https://hassankmal52r5-crypto.github.io/my-3go/index.html";
    private static final String ZIP_URL = "https://codeload.github.com/hassankmal52r5-crypto/my-3go/zip/refs/heads/main";
    private static final String ZIP_PREFIX = "my-3go-main/";

    private final Context ctx;
    private final SharedPreferences prefs;
    private final Handler ui = new Handler(Looper.getMainLooper());
    private volatile int state = STATE_NONE;

    public UpdateManager(Context c) {
        ctx = c.getApplicationContext();
        prefs = ctx.getSharedPreferences("updater", Context.MODE_PRIVATE);
    }

    public boolean ready() {
        return state == STATE_READY;
    }

    /** "assets" for the copy inside the APK, "files" for a downloaded copy that was applied. */
    public String activeBase() {
        File idx = new File(ctx.getFilesDir(), "www/index.html");
        return prefs.getBoolean("active_files", false) && idx.isFile() ? "files" : "assets";
    }

    /** A finished download that was never tapped takes over on the next cold start. */
    public void applyPendingIfAny() {
        deleteTree(new File(ctx.getFilesDir(), "www_tmp"));
        if (new File(new File(ctx.getFilesDir(), "www_new"), "index.html").isFile()) {
            activate();
        }
    }

    public void activate() {
        File active = new File(ctx.getFilesDir(), "www");
        File staged = new File(ctx.getFilesDir(), "www_new");
        if (!new File(staged, "index.html").isFile()) {
            return;
        }
        deleteTree(active);
        if (staged.renameTo(active)) {
            prefs.edit()
                    .putBoolean("active_files", true)
                    .putString("active_etag", prefs.getString("pending_etag", ""))
                    .apply();
            state = STATE_NONE;
        }
    }

    public void checkInBackground(final Listener listener) {
        new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    String remote = headEtag(INDEX_URL);
                    if (remote == null || remote.length() == 0 || remote.equals(currentEtag())) {
                        post(listener, STATE_NONE, 0);
                        return;
                    }
                    post(listener, STATE_DOWNLOADING, 0);
                    downloadAndStage(listener);
                    prefs.edit().putString("pending_etag", remote).apply();
                    state = STATE_READY;
                    post(listener, STATE_READY, 100);
                } catch (Throwable t) {
                    state = STATE_NONE;
                    post(listener, STATE_NONE, 0);
                }
            }
        }).start();
    }

    private String currentEtag() {
        String stored = prefs.getString("active_etag", null);
        if (stored != null && stored.length() > 0) {
            return stored;
        }
        return bundledEtag();
    }

    /** assets/www/BUILD.txt holds the build stamp on line 1 and the ETag it was built from on line 2. */
    private String bundledEtag() {
        BufferedReader r = null;
        try {
            r = new BufferedReader(new InputStreamReader(ctx.getAssets().open("www/BUILD.txt"), "UTF-8"));
            r.readLine();
            String line = r.readLine();
            return line == null ? "" : line.trim();
        } catch (Throwable t) {
            return "";
        } finally {
            if (r != null) {
                try {
                    r.close();
                } catch (Throwable ignored) {
                }
            }
        }
    }

    private String headEtag(String url) {
        HttpURLConnection c = null;
        try {
            c = (HttpURLConnection) new URL(url).openConnection();
            c.setRequestMethod("HEAD");
            c.setConnectTimeout(8000);
            c.setReadTimeout(8000);
            c.setInstanceFollowRedirects(true);
            c.setRequestProperty("Cache-Control", "no-cache");
            if (c.getResponseCode() / 100 != 2) {
                return null;
            }
            return c.getHeaderField("ETag");
        } catch (Throwable t) {
            return null;
        } finally {
            if (c != null) {
                c.disconnect();
            }
        }
    }

    private void downloadAndStage(Listener listener) throws Exception {
        File tmp = new File(ctx.getFilesDir(), "www_tmp");
        deleteTree(tmp);
        if (!tmp.mkdirs() && !tmp.isDirectory()) {
            throw new Exception("cannot create staging directory");
        }
        HttpURLConnection c = (HttpURLConnection) new URL(ZIP_URL).openConnection();
        c.setConnectTimeout(15000);
        c.setReadTimeout(30000);
        c.setInstanceFollowRedirects(true);
        try {
            if (c.getResponseCode() / 100 != 2) {
                throw new Exception("HTTP " + c.getResponseCode());
            }
            long total = c.getContentLength();
            ZipInputStream zin = new ZipInputStream(new BufferedInputStream(c.getInputStream()));
            byte[] buf = new byte[64 * 1024];
            long read = 0;
            int lastPct = -1;
            ZipEntry entry;
            while ((entry = zin.getNextEntry()) != null) {
                String name = entry.getName();
                if (entry.isDirectory() || !name.startsWith(ZIP_PREFIX)) {
                    continue;
                }
                String rel = name.substring(ZIP_PREFIX.length());
                if (rel.length() == 0 || rel.contains("..")
                        || rel.startsWith("android/") || rel.startsWith(".github/")
                        || rel.startsWith(".well-known/") || rel.equals(".gitignore")
                        || rel.equals("README.md")) {
                    continue;
                }
                File out = new File(tmp, rel);
                File parent = out.getParentFile();
                if (parent != null && !parent.isDirectory() && !parent.mkdirs()) {
                    throw new Exception("cannot create " + parent.getName());
                }
                OutputStream os = new FileOutputStream(out);
                int n;
                while ((n = zin.read(buf)) > 0) {
                    os.write(buf, 0, n);
                    read += n;
                }
                os.close();
                if (total > 0) {
                    int pct = (int) (read * 100 / total);
                    if (pct != lastPct) {
                        lastPct = pct;
                        post(listener, STATE_DOWNLOADING, pct);
                    }
                }
            }
            zin.close();
        } finally {
            c.disconnect();
        }
        if (!new File(tmp, "index.html").isFile()) {
            deleteTree(tmp);
            throw new Exception("downloaded copy has no index.html");
        }
        File staged = new File(ctx.getFilesDir(), "www_new");
        deleteTree(staged);
        if (!tmp.renameTo(staged)) {
            deleteTree(tmp);
            throw new Exception("cannot move the downloaded copy into place");
        }
    }

    private void post(final Listener listener, final int s, final int p) {
        if (listener == null) {
            return;
        }
        ui.post(new Runnable() {
            @Override
            public void run() {
                listener.onState(s, p);
            }
        });
    }

    private static void deleteTree(File f) {
        if (f == null || !f.exists()) {
            return;
        }
        File[] kids = f.listFiles();
        if (kids != null) {
            for (File k : kids) {
                deleteTree(k);
            }
        }
        f.delete();
    }
}
