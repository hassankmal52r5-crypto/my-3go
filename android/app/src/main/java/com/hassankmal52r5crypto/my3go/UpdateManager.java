package com.hassankmal52r5crypto.my3go;

import android.content.Context;
import android.content.SharedPreferences;
import android.os.Handler;
import android.os.Looper;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedInputStream;
import java.io.BufferedReader;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import java.util.List;

/**
 * Finds a newer shell and stages it inside the app, one file at a time.
 *
 * The shell is the small set of files that make the app itself: the page, the service worker, the
 * lecture list, the build stamp and the code the page loads. That list lives in shell.json at the
 * root of the site, together with the build stamp it belongs to.
 *
 * The check is one small GET of shell.json, compared against the stamp the running copy was built
 * from. A newer stamp starts a per-file download into www_new: every file on its own, 60 second
 * timeouts, one retry, written to disk and checked for a non-empty body. If any file fails the
 * whole stage is abandoned and the running copy is left untouched - there is never a half-applied
 * shell. Only when every file arrived does the bar offer the switch, and the switch is a rename.
 *
 * Lecture content is not part of this. Lectures keep loading from the network exactly as before,
 * so a failed shell update never costs a lecture.
 */
public final class UpdateManager {

    public interface Listener {
        void onState(int state, int progress, String reason);
    }

    public static final int STATE_NONE = 0;
    public static final int STATE_DOWNLOADING = 1;
    public static final int STATE_READY = 2;
    public static final int STATE_FAILED = 3;

    private static final String BASE = "https://hassankmal52r5-crypto.github.io/my-3go/";
    private static final String SHELL_URL = BASE + "shell.json";
    private static final String AGENT = "My3goApp/1.2.0 (Android)";

    private static final int CONNECT_TIMEOUT = 20000;
    private static final int READ_TIMEOUT = 60000;
    private static final int RETRIES = 1;

    private final Context ctx;
    private final SharedPreferences prefs;
    private final Handler ui = new Handler(Looper.getMainLooper());
    private volatile int state = STATE_NONE;
    private volatile boolean busy;

    public UpdateManager(Context c) {
        ctx = c.getApplicationContext();
        prefs = ctx.getSharedPreferences("updater", Context.MODE_PRIVATE);
    }

    public boolean ready() {
        return state == STATE_READY;
    }

    public boolean failed() {
        return state == STATE_FAILED;
    }

    /** "assets" for the copy inside the APK, "files" for a downloaded copy that was applied. */
    public String activeBase() {
        File idx = new File(ctx.getFilesDir(), "www/index.html");
        return prefs.getBoolean("active_files", false) && idx.isFile() ? "files" : "assets";
    }

    /** A finished stage that was never tapped takes over on the next cold start. */
    public void applyPendingIfAny() {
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
                    .putString("active_build", prefs.getString("pending_build", ""))
                    .apply();
            state = STATE_NONE;
        }
    }

    /** Tap on a failed bar: try again. */
    public void retry(final Listener listener) {
        state = STATE_NONE;
        checkInBackground(listener);
    }

    public void checkInBackground(final Listener listener) {
        if (busy) {
            return;
        }
        busy = true;
        new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    String json = getText(SHELL_URL);
                    if (json == null) {
                        // Offline, or the site did not answer: stay quiet, the app still works.
                        state = STATE_NONE;
                        post(listener, STATE_NONE, 0, null);
                        return;
                    }
                    JSONObject shell = new JSONObject(json);
                    String remote = shell.optString("build", "");
                    if (remote.length() == 0 || remote.equals(currentBuild())) {
                        state = STATE_NONE;
                        post(listener, STATE_NONE, 0, null);
                        return;
                    }
                    JSONArray files = shell.optJSONArray("files");
                    if (files == null || files.length() == 0) {
                        state = STATE_NONE;
                        post(listener, STATE_NONE, 0, null);
                        return;
                    }
                    state = STATE_DOWNLOADING;
                    post(listener, STATE_DOWNLOADING, 0, null);
                    stage(files, listener);
                    prefs.edit().putString("pending_build", remote).apply();
                    state = STATE_READY;
                    post(listener, STATE_READY, 100, null);
                } catch (Throwable t) {
                    state = STATE_FAILED;
                    post(listener, STATE_FAILED, 0, shortReason(t));
                } finally {
                    busy = false;
                }
            }
        }).start();
    }

    /** Downloads every shell file into www_new. Throws on the first file that will not arrive. */
    private void stage(JSONArray files, Listener listener) throws Exception {
        File staged = new File(ctx.getFilesDir(), "www_new");
        deleteTree(staged);
        if (!staged.mkdirs() && !staged.isDirectory()) {
            throw new Exception("no storage");
        }
        List<String> written = new ArrayList<String>();
        int total = files.length();
        try {
            for (int i = 0; i < total; i++) {
                String rel = files.optString(i, "");
                if (rel.length() == 0 || rel.contains("..") || rel.startsWith("/")) {
                    throw new Exception("bad path");
                }
                File out = new File(staged, rel);
                File parent = out.getParentFile();
                if (parent != null && !parent.isDirectory() && !parent.mkdirs()) {
                    throw new Exception("cannot write " + parent.getName());
                }
                boolean ok = false;
                String last = "no answer";
                for (int attempt = 0; attempt <= RETRIES && !ok; attempt++) {
                    try {
                        ok = downloadTo(BASE + rel, out);
                        if (!ok) {
                            last = "empty";
                        }
                    } catch (Throwable t) {
                        last = shortReason(t);
                    }
                }
                if (!ok) {
                    throw new Exception(rel + ": " + last);
                }
                written.add(rel);
                post(listener, STATE_DOWNLOADING, (i + 1) * 100 / total, null);
            }
            // nothing is switched unless every file of the shell is here
            for (String rel : written) {
                if (!new File(staged, rel).isFile()) {
                    throw new Exception("missing " + rel);
                }
            }
            if (!new File(staged, "index.html").isFile()) {
                throw new Exception("no index.html");
            }
        } catch (Exception e) {
            deleteTree(staged);
            throw e;
        }
    }

    private boolean downloadTo(String url, File out) throws Exception {
        HttpURLConnection c = null;
        InputStream in = null;
        OutputStream os = null;
        try {
            c = (HttpURLConnection) new URL(url).openConnection();
            c.setConnectTimeout(CONNECT_TIMEOUT);
            c.setReadTimeout(READ_TIMEOUT);
            c.setInstanceFollowRedirects(true);
            c.setRequestProperty("User-Agent", AGENT);
            c.setRequestProperty("Cache-Control", "no-cache");
            int code = c.getResponseCode();
            if (code / 100 != 2) {
                throw new Exception("HTTP " + code);
            }
            long declared = c.getContentLength();
            in = new BufferedInputStream(c.getInputStream());
            os = new FileOutputStream(out);
            byte[] buf = new byte[32 * 1024];
            long read = 0;
            int n;
            while ((n = in.read(buf)) > 0) {
                os.write(buf, 0, n);
                read += n;
            }
            os.flush();
            if (read == 0) {
                return false;
            }
            if (declared > 0 && read != declared) {
                throw new Exception("short read");
            }
            return true;
        } finally {
            if (os != null) {
                try {
                    os.close();
                } catch (Throwable ignored) {
                }
            }
            if (in != null) {
                try {
                    in.close();
                } catch (Throwable ignored) {
                }
            }
            if (c != null) {
                c.disconnect();
            }
        }
    }

    private static String shortReason(Throwable t) {
        String m = t.getMessage();
        if (m == null || m.length() == 0) {
            m = t.getClass().getSimpleName();
        }
        return m.length() > 60 ? m.substring(0, 60) : m;
    }

    private String currentBuild() {
        String stored = prefs.getString("active_build", null);
        if (stored != null && stored.length() > 0) {
            return stored;
        }
        return bundledBuild();
    }

    /** assets/www/BUILD.txt line 1 is the build stamp the APK was assembled from. */
    private String bundledBuild() {
        BufferedReader r = null;
        try {
            r = new BufferedReader(new InputStreamReader(ctx.getAssets().open("www/BUILD.txt"), "UTF-8"));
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

    private String getText(String url) {
        HttpURLConnection c = null;
        try {
            c = (HttpURLConnection) new URL(url).openConnection();
            c.setConnectTimeout(CONNECT_TIMEOUT);
            c.setReadTimeout(READ_TIMEOUT);
            c.setInstanceFollowRedirects(true);
            c.setRequestProperty("User-Agent", AGENT);
            c.setRequestProperty("Cache-Control", "no-cache");
            if (c.getResponseCode() / 100 != 2) {
                return null;
            }
            InputStream in = c.getInputStream();
            ByteArrayOutputStream bos = new ByteArrayOutputStream();
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) > 0) {
                bos.write(buf, 0, n);
            }
            in.close();
            return new String(bos.toByteArray(), "UTF-8");
        } catch (Throwable t) {
            return null;
        } finally {
            if (c != null) {
                c.disconnect();
            }
        }
    }

    private void post(final Listener listener, final int s, final int p, final String reason) {
        if (listener == null) {
            return;
        }
        ui.post(new Runnable() {
            @Override
            public void run() {
                listener.onState(s, p, reason);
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
