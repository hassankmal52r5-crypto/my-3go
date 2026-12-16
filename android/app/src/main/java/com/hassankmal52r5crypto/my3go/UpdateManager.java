package com.hassankmal52r5crypto.my3go;

import android.content.Context;
import android.content.SharedPreferences;
import android.os.Handler;
import android.os.Looper;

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
import java.util.Iterator;
import java.util.List;

/**
 * Brings the app up to date with the site on its own, with no new APK and nothing for the user to do.
 *
 * One small GET of build.json says which build the site is on. If that stamp is the same as the
 * copy on the phone, nothing else happens. If it is newer, the manifest is read and only the files
 * whose sha1 changed are downloaded - a fix to one lecture is that lecture, a fix to the page is
 * the page, never the whole 56 MB app.
 *
 * The download goes into www_next beside the running copy, file by file, one retry each, and only
 * when every changed file has arrived is the copy merged in and the build stamp moved. Any failure
 * throws the whole stage away: there is never a half-updated app, and a check that fails offline
 * leaves the phone exactly as it was. The merged copy is what the next open runs, so a fix is in
 * place the next time he opens the app.
 *
 * The whole app is covered, page and code as well as lecture content, so a change to the layout or
 * the colours travels the same way as a change to a slide.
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
    private static final String BUILD_URL = BASE + "build.json";
    private static final String MANIFEST_URL = BASE + "manifest.json";
    private static final String AGENT = "My3goApp/1.3.0 (Android)";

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

    /** "assets" for the copy inside the APK, "files" for a copy that a check has updated. */
    public String activeBase() {
        File idx = new File(ctx.getFilesDir(), "www/index.html");
        return prefs.getBoolean("active_files", false) && idx.isFile() ? "files" : "assets";
    }

    /** The build stamp the running copy belongs to. */
    public String build() {
        return currentBuild();
    }

    /**
     * On the first launch of a new build, throw the whole lecture cache away. Unconditional: every
     * entry, not only the ones that changed, so a lecture opened once can never come back from an
     * older build's cache.
     */
    public void purgeCacheIfBuildChanged() {
        String now = currentBuild();
        String last = prefs.getString("launch_build", "");
        if (now.equals(last)) {
            return;
        }
        deleteTree(new File(ctx.getFilesDir(), "net"));
        prefs.edit().putString("launch_build", now).apply();
    }

    /** A finished download that was never merged takes over on the next cold start. */
    public void applyPendingIfAny() {
        if (new File(new File(ctx.getFilesDir(), "www_next"), "MANIFEST.json").isFile()) {
            activate();
        }
    }

    /** Merges the staged files over the running copy: one rename-free copy, then the stage goes. */
    public void activate() {
        File active = new File(ctx.getFilesDir(), "www");
        File staged = new File(ctx.getFilesDir(), "www_next");
        if (!new File(staged, "MANIFEST.json").isFile()) {
            return;
        }
        String build = prefs.getString("pending_build", "");
        try {
            mergeInto(staged, active);
        } catch (Throwable t) {
            state = STATE_FAILED;
            return;
        }
        deleteTree(staged);
        // lectures kept from the network would otherwise outlive the build that replaced them
        deleteTree(new File(ctx.getFilesDir(), "net"));
        if (!build.equals("")) {
            prefs.edit().putString("active_build", build).apply();
        }
        prefs.edit().putBoolean("active_files", true).apply();
        state = STATE_NONE;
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
                    // 1. which build is the site on
                    String bjson = getText(BUILD_URL);
                    if (bjson == null) {
                        // offline, or the site did not answer: nothing changes
                        state = STATE_NONE;
                        post(listener, STATE_NONE, 0, null);
                        return;
                    }
                    String remote = new JSONObject(bjson).optString("build", "");
                    if (remote.length() == 0 || remote.equals(currentBuild())) {
                        state = STATE_NONE;
                        post(listener, STATE_NONE, 0, null);
                        return;
                    }
                    // 2. what does that build contain
                    String mjson = getText(MANIFEST_URL);
                    if (mjson == null) {
                        state = STATE_NONE;
                        post(listener, STATE_NONE, 0, null);
                        return;
                    }
                    JSONObject manifest = new JSONObject(mjson);
                    JSONObject remoteFiles = manifest.optJSONObject("files");
                    if (remoteFiles == null || remoteFiles.length() == 0) {
                        state = STATE_NONE;
                        post(listener, STATE_NONE, 0, null);
                        return;
                    }
                    // 3. what changed against the copy on the phone
                    JSONObject localFiles = localFiles();
                    List<String> changed = new ArrayList<String>();
                    Iterator<String> keys = remoteFiles.keys();
                    while (keys.hasNext()) {
                        String rel = keys.next();
                        JSONObject entry = remoteFiles.optJSONObject(rel);
                        String sha = entry == null ? "" : entry.optString("sha1", "");
                        String have = localFiles.optJSONObject(rel) == null
                                ? "" : localFiles.optJSONObject(rel).optString("sha1", "");
                        if (sha.length() == 0 || !sha.equals(have)) {
                            changed.add(rel);
                        }
                    }
                    if (changed.isEmpty()) {
                        // same bytes under a new stamp: nothing to fetch
                        state = STATE_NONE;
                        post(listener, STATE_NONE, 0, null);
                        return;
                    }
                    // 4. fetch just those, and only switch when every one is here
                    state = STATE_DOWNLOADING;
                    post(listener, STATE_DOWNLOADING, 0, null);
                    stage(changed, remoteFiles, mjson, listener);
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

    /** Downloads the changed files into www_next. Throws on the first one that will not arrive. */
    private void stage(List<String> files, JSONObject wanted, String manifest, Listener listener) throws Exception {
        File staged = new File(ctx.getFilesDir(), "www_next");
        deleteTree(staged);
        if (!staged.mkdirs() && !staged.isDirectory()) {
            throw new Exception("no storage");
        }
        int total = files.size();
        try {
            for (int i = 0; i < total; i++) {
                String rel = files.get(i);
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
                // the bytes must be the ones the manifest promised, or the stage is thrown away
                JSONObject entry = wanted.optJSONObject(rel);
                String want = entry == null ? "" : entry.optString("sha1", "");
                if (want.length() > 0 && !want.equals(sha1(out))) {
                    throw new Exception(rel + ": wrong bytes");
                }
                post(listener, STATE_DOWNLOADING, (i + 1) * 100 / total, null);
            }
            // the stage carries the manifest it was fetched against, so the next check diffs cleanly
            FileOutputStream out = new FileOutputStream(new File(staged, "MANIFEST.json"));
            out.write(manifest.getBytes("UTF-8"));
            out.close();
        } catch (Exception e) {
            deleteTree(staged);
            throw e;
        }
    }

    /** The manifest that matches the copy on the phone: the updated one, else the APK's own. */
    private JSONObject localFiles() {
        JSONObject empty = new JSONObject();
        String text = readText(new File(new File(ctx.getFilesDir(), "www"), "MANIFEST.json"));
        if (text == null) {
            InputStream in = null;
            try {
                in = ctx.getAssets().open("www/MANIFEST.json");
                text = readText(in);
            } catch (Throwable ignored) {
                text = null;
            } finally {
                if (in != null) {
                    try {
                        in.close();
                    } catch (Throwable ignored) {
                    }
                }
            }
        }
        if (text == null) {
            return empty;
        }
        try {
            JSONObject files = new JSONObject(text).optJSONObject("files");
            return files == null ? empty : files;
        } catch (Throwable t) {
            return empty;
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

    private static String sha1(File f) {
        InputStream in = null;
        try {
            java.security.MessageDigest md = java.security.MessageDigest.getInstance("SHA-1");
            in = new java.io.BufferedInputStream(new java.io.FileInputStream(f));
            byte[] buf = new byte[32 * 1024];
            int n;
            while ((n = in.read(buf)) > 0) {
                md.update(buf, 0, n);
            }
            StringBuilder sb = new StringBuilder();
            for (byte b : md.digest()) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();
        } catch (Throwable t) {
            return "";
        } finally {
            if (in != null) {
                try {
                    in.close();
                } catch (Throwable ignored) {
                }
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

    private static String readText(File f) {
        if (f == null || !f.isFile()) {
            return null;
        }
        try {
            return readText(new java.io.FileInputStream(f));
        } catch (Throwable t) {
            return null;
        }
    }

    private static String readText(InputStream in) {
        try {
            ByteArrayOutputStream bos = new ByteArrayOutputStream();
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) > 0) {
                bos.write(buf, 0, n);
            }
            return new String(bos.toByteArray(), "UTF-8");
        } catch (Throwable t) {
            return null;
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
            String text = readText(in);
            in.close();
            return text;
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

    /** Copies a staged tree over the running copy, overwriting what it carries and keeping the rest. */
    private static void mergeInto(File src, File dst) throws Exception {
        if (src.isDirectory()) {
            if (!dst.isDirectory() && !dst.mkdirs() && !dst.isDirectory()) {
                throw new Exception("no storage");
            }
            File[] kids = src.listFiles();
            if (kids != null) {
                for (File k : kids) {
                    mergeInto(k, new File(dst, k.getName()));
                }
            }
            return;
        }
        InputStream in = new java.io.FileInputStream(src);
        OutputStream os = new FileOutputStream(dst);
        try {
            byte[] buf = new byte[32 * 1024];
            int n;
            while ((n = in.read(buf)) > 0) {
                os.write(buf, 0, n);
            }
            os.flush();
        } finally {
            try {
                os.close();
            } catch (Throwable ignored) {
            }
            try {
                in.close();
            } catch (Throwable ignored) {
            }
        }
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
