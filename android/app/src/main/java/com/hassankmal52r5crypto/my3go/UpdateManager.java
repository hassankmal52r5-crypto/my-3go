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
    /* the APK path: a newer package is on the site (4), it is downloading (5), it is here (6) */
    public static final int STATE_APK_AVAILABLE = 4;
    public static final int STATE_APK_DOWNLOADING = 5;
    public static final int STATE_APK_READY = 6;

    private static final String BASE = "https://hassankmal52r5-crypto.github.io/my-3go/";
    /* test hooks: a local server and a stage directory, so the failure paths can be driven on the
       JVM with real files instead of being argued about */
    static String baseOverride = null;
    static java.io.File stageOverride = null;

    private static String base() {
        return baseOverride == null ? BASE : baseOverride;
    }
    private static final String BUILD_URL_PATH = "build.json";
    private static final String MANIFEST_URL_PATH = "manifest.json";
    private static final String AGENT = "My3goApp/1.3.0 (Android)";

    private static final int CONNECT_TIMEOUT = 20000;
    private static final int READ_TIMEOUT = 15000;
    private static final int RETRIES = 2;

    private final Context ctx;
    private final SharedPreferences prefs;
    private final Handler ui = new Handler(Looper.getMainLooper());
    private volatile int state = STATE_NONE;
    private volatile boolean busy;
    /* which copy the app serves: "files" for the staged copy, "assets" for the APK's own bundle */
    private volatile String baseKind = "assets";

    public UpdateManager(Context c) {
        ctx = c.getApplicationContext();
        prefs = ctx.getSharedPreferences("updater", Context.MODE_PRIVATE);
        dropStagedIfOlder();
    }

    /**
     * A new APK carries its own copy of the whole app. If the phone still has an older staged copy
     * marked active, that copy shadows the new APK's bundle and the user keeps reading the build he
     * just updated away from - the app looks broken while the APK is correct. So: when the bundled
     * build is newer than the staged one, drop the staged copy and let the APK's own bundle run.
     * The stamps are ISO-8601, so the string comparison is the chronological one.
     */
    private void dropStagedIfOlder() {
        File live = new File(ctx.getFilesDir(), "www");
        boolean hasCopy = new File(live, "MANIFEST.json").isFile() || new File(live, "index.html").isFile();
        if (!hasCopy) {
            if (prefs.getBoolean("active_files", false)) {
                prefs.edit().putBoolean("active_files", false).apply();
            }
            baseKind = "assets";
            return;
        }
        // Compare the stamps of the two copies that actually exist, not a preference: a pref can
        // disagree with the files on disk, and then the older copy keeps winning after an install.
        String bundled = bundledBuild();
        String staged = buildOf(live);
        if (staged.length() == 0) {
            staged = prefs.getString("active_build", "");
        }
        if (bundled.length() == 0) {
            baseKind = "files";
            return;
        }
        if (staged.length() > 0 && staged.compareTo(bundled) > 0) {
            // the copy on the phone really is newer than the one inside this APK: keep it
            baseKind = "files";
            return;
        }
        // same stamp, or the APK is newer: the APK's own bundle wins
        deleteTree(live);
        deleteTree(new File(ctx.getFilesDir(), "www_next"));
        prefs.edit().putBoolean("active_files", false)
                .putString("active_build", bundled)
                .putString("launch_build", "")
                .putString("pending_build", "")
                .apply();
        baseKind = "assets";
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
        if (!idx.isFile()) {
            return "assets";
        }
        return "files".equals(baseKind) ? "files" : "assets";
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

    /** Swaps the staged copy in whole. Either the new copy is live or the old one still is. */
    public void activate() {
        File active = new File(ctx.getFilesDir(), "www");
        File staged = new File(ctx.getFilesDir(), "www_next");
        File prev = new File(ctx.getFilesDir(), "www_prev");
        if (!new File(staged, "MANIFEST.json").isFile()) {
            return;
        }
        String build = prefs.getString("pending_build", "");
        deleteTree(prev);
        boolean whole = new File(staged, "index.html").isFile();
        boolean swapped = false;
        try {
            if (whole && active.isDirectory() && active.renameTo(prev)) {
                if (!staged.renameTo(active)) {
                    prev.renameTo(active);
                    throw new Exception("swap failed");
                }
                swapped = true;
            } else {
                // no whole copy to swap: fall back to merging, which keeps the old behaviour
                mergeInto(staged, active);
            }
            deleteTree(staged);
        } catch (Throwable t) {
            state = STATE_FAILED;
            return;
        }
        // the new copy has to look loadable before it is trusted with a cold start
        if (!probe(active)) {
            if (swapped) {
                deleteTree(active);
                prev.renameTo(active);
            }
            state = STATE_FAILED;
            return;
        }
        // lectures kept from the network would otherwise outlive the build that replaced them
        deleteTree(new File(ctx.getFilesDir(), "net"));
        if (!build.equals("")) {
            prefs.edit().putString("active_build", build).apply();
        }
        prefs.edit().putBoolean("active_files", true)
                .putString("probe_build", build)
                .putInt("launch_tries", 0).apply();
        if (!swapped) {
            deleteTree(prev);
        }
        // what is served has changed: say so, so the header and every file read agree
        baseKind = "files";
        state = STATE_NONE;
    }

    /** A copy is loadable if the page is there and the manifest agrees with what is on disk. */
    private boolean probe(File dir) {
        try {
            File idx = new File(dir, "index.html");
            if (!idx.isFile() || idx.length() < 1024) {
                return false;
            }
            String text = readText(new File(dir, "MANIFEST.json"));
            if (text == null) {
                return false;
            }
            JSONObject files = new JSONObject(text).optJSONObject("files");
            if (files == null) {
                return false;
            }
            java.util.Iterator<String> keys = files.keys();
            int checked = 0;
            while (keys.hasNext() && checked < 4000) {
                String rel = keys.next();
                File f = new File(dir, rel);
                if (!f.isFile()) {
                    return false;
                }
                checked++;
            }
            return true;
        } catch (Throwable t) {
            return false;
        }
    }

    /** Called at launch, before the page loads: counts this start against the copy that is live. */
    public void markLaunch() {
        String pending = prefs.getString("probe_build", "");
        if (pending.length() == 0 || !pending.equals(currentBuild())) {
            return;
        }
        prefs.edit().putInt("launch_tries", prefs.getInt("launch_tries", 0) + 1).apply();
    }

    /** True while the live copy is one this app has not yet seen draw a page. */
    public boolean provingNow() {
        String pending = prefs.getString("probe_build", "");
        return pending.length() > 0 && pending.equals(currentBuild());
    }

    /**
     * The copy is live but did not draw within the timeout. That is a failed probe, not a slow
     * phone: the previous copy goes back at once and this build is refused so the updater does not
     * fetch it again on the next launch.
     */
    public boolean failStart() {
        String pending = prefs.getString("probe_build", "");
        if (pending.length() == 0) {
            return false;
        }
        prefs.edit().putString("refused_build", pending).apply();
        prefs.edit().putInt("launch_tries", 2).apply();
        return rollbackIfNeeded();
    }

    /** Called once the live copy has actually drawn a page: the new copy is proven. */
    public void markStartOk() {
        prefs.edit().putInt("launch_tries", 0).apply();
        if (!prefs.getString("probe_build", "").equals(currentBuild())) {
            return;
        }
        prefs.edit().putString("probe_build", "").apply();
        deleteTree(new File(ctx.getFilesDir(), "www_prev"));
    }

    /**
     * Two failed starts from the same copy and the previous one goes back, before anything loads it.
     * Nothing here touches the APK's own assets: those are the last resort and never change.
     */
    public boolean rollbackIfNeeded() {
        File prev = new File(ctx.getFilesDir(), "www_prev");
        if (!new File(prev, "MANIFEST.json").isFile()) {
            return false;
        }
        if (prefs.getInt("launch_tries", 0) < 2) {
            return false;
        }
        File live = new File(ctx.getFilesDir(), "www");
        File bad = new File(ctx.getFilesDir(), "www_bad");
        deleteTree(bad);
        if (live.exists() && !live.renameTo(bad)) {
            return false;
        }
        if (!prev.renameTo(live)) {
            bad.renameTo(live);
            return false;
        }
        deleteTree(bad);
        String b = buildOf(live);
        prefs.edit().putInt("launch_tries", 0).putString("probe_build", "").apply();
        if (b.length() > 0) {
            prefs.edit().putString("active_build", b).apply();
        }
        return true;
    }

    private static String buildOf(File dir) {
        try {
            String text = readText(new File(dir, "MANIFEST.json"));
            if (text == null) {
                return "";
            }
            return new JSONObject(text).optString("build", "");
        } catch (Throwable t) {
            return "";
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
        // A fresh install must check too. The old rule skipped the check until a staged copy
        // existed, and a staged copy can only be made by a check - so a new APK never looked for an
        // update at all. The download is already off the first paint (this runs on its own thread),
        // and the diff is taken against whatever is on the phone: the staged copy when there is one,
        // the APK's own bundle otherwise (localFiles() falls back to assets/www/MANIFEST.json). On a
        // fresh install that is only the files that actually differ, not the whole app.
        busy = true;
        new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    // 1. which build is the site on
                    String bjson = getText(base() + BUILD_URL_PATH);
                    if (bjson == null) {
                        // offline, or the site did not answer: nothing changes
                        state = STATE_NONE;
                        post(listener, STATE_NONE, 0, null);
                        return;
                    }
                    String remote = new JSONObject(bjson).optString("build", "");
                    if (remote.length() > 0 && remote.equals(prefs.getString("refused_build", ""))) {
                        // this build was downloaded once and did not draw: do not fetch it again
                        state = STATE_NONE;
                        post(listener, STATE_NONE, 0, null);
                        return;
                    }
                    if (remote.length() == 0 || remote.equals(currentBuild())) {
                        state = STATE_NONE;
                        post(listener, STATE_NONE, 0, null);
                        return;
                    }
                    // 2. what does that build contain
                    String mjson = getText(base() + MANIFEST_URL_PATH);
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
        File staged = stageOverride != null ? stageOverride : new File(ctx.getFilesDir(), "www_next");
        // The stage is not wiped any more: a file that already landed with the right bytes stays,
        // so a bad line costs one file on the next attempt instead of the whole set. Nothing here
        // can be activated early - pending_build is only written after every file is correct.
        if (!staged.mkdirs() && !staged.isDirectory()) {
            throw new Exception("no storage");
        }
        // the stage has to be a whole copy before it can be swapped in, so the unchanged files are
        // linked from the running copy rather than downloaded again: same bytes, no space, no time
        try {
            stageBase(staged);
        } catch (Exception e) {
            deleteTree(staged);
            throw e;
        }
        int total = files.size();
        // the manifest carries a byte count per file, so the bar can show real bytes instead of
        // one jump per finished file
        long totalBytes = 0;
        for (int q = 0; q < total; q++) {
            JSONObject e = wanted.optJSONObject(files.get(q));
            totalBytes += e == null ? 0 : e.optLong("bytes", 0);
        }
        final long tb = totalBytes;
        final long[] got = new long[]{0};
        try {
            for (int i = 0; i < total; i++) {
                String rel = files.get(i);
                if (rel.length() == 0 || rel.contains("..") || rel.startsWith("/")) {
                    throw new Exception("bad path");
                }
                File out = new File(staged, rel);
                JSONObject pre = wanted.optJSONObject(rel);
                String preWant = pre == null ? "" : pre.optString("sha1", "");
                if (out.isFile() && preWant.length() > 0 && preWant.equals(sha1(out))) {
                    // already here from an earlier attempt: keep it, count it, do not fetch it
                    got[0] += pre == null ? 0 : pre.optLong("bytes", 0);
                    if (tb > 0) {
                        post(listener, STATE_DOWNLOADING, pct(got[0], tb, i, total), null);
                    }
                    continue;
                }
                if (out.exists()) {
                    out.delete();
                }
                File parent = out.getParentFile();
                if (parent != null && !parent.isDirectory() && !parent.mkdirs()) {
                    throw new Exception("cannot write " + parent.getName());
                }
                boolean ok = false;
                String last = "no answer";
                final long fileBase = got[0];
                // the loop variable is not effectively final, and the progress callback below is an
                // inner class: it reads this copy, or it does not compile at all
                final int fileIndex = i;
                for (int attempt = 0; attempt <= RETRIES && !ok; attempt++) {
                    try {
                        ok = downloadTo(base() + rel, out, tb > 0 ? new Progress() {
                            @Override
                            public void on(long read) {
                                got[0] = fileBase + read;
                                post(listener, STATE_DOWNLOADING, pct(got[0], tb, fileIndex, total), null);
                            }
                        } : null);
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
                post(listener, STATE_DOWNLOADING, pct(got[0], tb, i + 1, total), null);
            }
            // the stage carries the manifest it was fetched against, so the next check diffs cleanly
            FileOutputStream out = new FileOutputStream(new File(staged, "MANIFEST.json"));
            out.write(manifest.getBytes("UTF-8"));
            out.close();
        } catch (Exception e) {
            // the stage is kept on purpose: the next attempt resumes from the files that are right
            throw e;
        }
    }

    /** Fills the stage with the running copy: hard links when the copy is on disk, a stream when it
     *  is still inside the APK. A linked file is replaced by a real one the moment it is downloaded,
     *  so nothing in the stage can reach back into the copy that is live. */
    private void stageBase(File staged) throws Exception {
        File live = new File(ctx.getFilesDir(), "www");
        if (new File(live, "index.html").isFile()) {
            linkTree(live, staged);
            return;
        }
        copyAssets("www", staged);
    }

    private void linkTree(File src, File dst) throws Exception {
        File[] kids = src.listFiles();
        if (kids == null) {
            return;
        }
        for (File k : kids) {
            File out = new File(dst, k.getName());
            if (k.isDirectory()) {
                if (!out.isDirectory() && !out.mkdirs() && !out.isDirectory()) {
                    throw new Exception("no storage");
                }
                linkTree(k, out);
            } else {
                // a file already in the stage came from a previous, unfinished pull and may be
                // newer than the live copy: leave it alone
                if (out.isFile()) {
                    continue;
                }
                try {
                    android.system.Os.link(k.getAbsolutePath(), out.getAbsolutePath());
                } catch (Throwable t) {
                    mergeInto(k, out);
                }
            }
        }
    }

    private void copyAssets(String path, File dst) throws Exception {
        String[] kids = ctx.getAssets().list(path);
        if (kids == null || kids.length == 0) {
            return;
        }
        for (String name : kids) {
            String child = path + "/" + name;
            String[] sub = ctx.getAssets().list(child);
            File out = new File(dst, name);
            if (sub != null && sub.length > 0) {
                if (!out.isDirectory() && !out.mkdirs() && !out.isDirectory()) {
                    throw new Exception("no storage");
                }
                copyAssets(child, out);
            } else {
                InputStream in = ctx.getAssets().open(child);
                try {
                    OutputStream os = new FileOutputStream(out);
                    try {
                        byte[] buf = new byte[32 * 1024];
                        int n;
                        while ((n = in.read(buf)) > 0) {
                            os.write(buf, 0, n);
                        }
                        os.flush();
                    } finally {
                        try { os.close(); } catch (Throwable ignored) { }
                    }
                } finally {
                    try { in.close(); } catch (Throwable ignored) { }
                }
            }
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

    /** Told how many bytes have arrived so far, so the splash bar can move inside a file. */
    interface Progress { void on(long read); }

    private boolean downloadTo(String url, File out) throws Exception {
        return downloadTo(url, out, null);
    }

    private boolean downloadTo(String url, File out, Progress prog) throws Exception {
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
                if (prog != null) {
                    prog.on(read);
                }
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

    /* One number on the bar, never two scales fighting: bytes tell the truth about time, files tell
       the truth about how much is left to fetch. Take the further of the two, and hold 99 for the
       release, so the bar can neither sit at 1% while small files go by nor jump backwards. */
    private static int pct(long gotBytes, long totalBytes, int filesDone, int filesTotal) {
        int byBytes = totalBytes > 0 ? (int) Math.min(99, gotBytes * 100 / totalBytes) : 0;
        int byFiles = filesTotal > 0 ? (int) Math.min(99, filesDone * 100 / filesTotal) : 0;
        return Math.max(byBytes, byFiles);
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

    /** The versionCode of the package that is installed, or 0 when it cannot be read. */
    public int installedVersionCode() {
        try {
            return ctx.getPackageManager().getPackageInfo(ctx.getPackageName(), 0).versionCode;
        } catch (Throwable t) {
            return 0;
        }
    }

    /**
     * Is there a newer APK on the site? The page copy updates itself silently; a new package can
     * only arrive through the system installer, and it is fetched without a word.
     *
     * The version comes from apk/version.json - the file build-apk.sh writes beside the package it
     * just published. It used to be read out of build.json, which the web build owns and which
     * carries the page's own versionCode: a package published as vc49 was announced as vc46, so the
     * app compared 46 against the 49 on the phone and never offered the update at all.
     */
    public void checkApkInBackground(final Listener listener) {
        new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    int remote = 0;
                    String name = "";
                    String vjson = getText(base() + "apk/version.json");
                    if (vjson != null) {
                        JSONObject j = new JSONObject(vjson);
                        remote = j.optInt("versionCode", 0);
                        name = j.optString("versionName", "");
                    }
                    if (remote <= 0) {
                        // no version file published: fall back to the page's own stamp
                        String bjson = getText(base() + BUILD_URL_PATH);
                        if (bjson == null) {
                            return;
                        }
                        JSONObject j = new JSONObject(bjson);
                        remote = j.optInt("versionCode", 0);
                        name = j.optString("versionName", "");
                    }
                    int here = installedVersionCode();
                    if (remote > here) {
                        apkVersion = remote;
                        apkName = name;
                        post(listener, STATE_APK_AVAILABLE, 0, String.valueOf(remote));
                    }
                } catch (Throwable ignored) {
                    // offline, or the site did not answer: nothing happens, quietly
                }
            }
        }).start();
    }

    /**
     * Fetch the package the site advertises and keep it in the app's own files. Nothing is installed
     * here: the file is handed to the system installer, which shows its own confirmation.
     */
    public void downloadApk(final Listener listener) {
        if (apkBusy) {
            return;
        }
        apkBusy = true;
        new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    int want = apkVersion;
                    // A package that is already on the phone is not fetched a second time: a 52 MB
                    // download repeated on every launch because the install was put off is exactly
                    // the kind of quiet waste that gets noticed.
                    File already = new File(ShareProvider.dir(ctx), "update.apk");
                    if (want > 0 && already.isFile() && already.length() > 1024 * 1024
                            && prefs.getInt("apk_file_vc", 0) == want) {
                        apkFile = already;
                        post(listener, STATE_APK_READY, 100, null);
                        return;
                    }
                    // The page's own updates are a few hundred kilobytes and go on any connection.
                    // A whole package is not: on his data plan it waits for WiFi rather than
                    // spending what he did not agree to spend.
                    if (!unmetered()) {
                        post(listener, STATE_NONE, 0, "metered");
                        return;
                    }
                    post(listener, STATE_APK_DOWNLOADING, 0, null);
                    String vjson = getText(base() + "apk/version.json");
                    if (vjson == null) {
                        throw new Exception("no version file");
                    }
                    JSONObject j = new JSONObject(vjson);
                    String rel = j.optString("apk", "");
                    if (rel.length() == 0 || rel.contains("..") || rel.startsWith("/")) {
                        throw new Exception("bad path");
                    }
                    // the share provider serves this folder, so the installer gets a content://
                    // URI it is allowed to read without exposing anything else in app storage
                    File dir = ShareProvider.dir(ctx);
                    if (!dir.isDirectory() && !dir.mkdirs()) {
                        throw new Exception("no storage");
                    }
                    File out = new File(dir, "update.apk");
                    if (out.exists()) {
                        out.delete();
                    }
                    post(listener, STATE_APK_DOWNLOADING, 1, null);
                    if (!downloadTo(base() + rel, out)) {
                        throw new Exception("empty");
                    }
                    if (out.length() < 1024 * 1024) {
                        throw new Exception("too small");
                    }
                    apkFile = out;
                    prefs.edit().putInt("apk_file_vc", want).apply();
                    post(listener, STATE_APK_READY, 100, null);
                } catch (Throwable t) {
                    post(listener, STATE_FAILED, 0, shortReason(t));
                } finally {
                    apkBusy = false;
                }
            }
        }).start();
    }

    public File apkFile() {
        return apkFile;
    }

    /** The versionCode the site advertises, so the installer is asked for once per version. */
    public int apkVersion() {
        return apkVersion;
    }

    /** True when the phone is on WiFi or another connection that is not metered. */
    private boolean unmetered() {
        try {
            android.net.ConnectivityManager cm = (android.net.ConnectivityManager)
                    ctx.getSystemService(Context.CONNECTIVITY_SERVICE);
            if (cm == null) {
                return true;
            }
            if (android.os.Build.VERSION.SDK_INT >= 23) {
                android.net.Network n = cm.getActiveNetwork();
                if (n == null) {
                    return false;
                }
                android.net.NetworkCapabilities c = cm.getNetworkCapabilities(n);
                return c != null
                        && c.hasCapability(android.net.NetworkCapabilities.NET_CAPABILITY_INTERNET)
                        && c.hasCapability(android.net.NetworkCapabilities.NET_CAPABILITY_NOT_METERED);
            }
            android.net.NetworkInfo ni = cm.getActiveNetworkInfo();
            return ni != null && ni.isConnected()
                    && ni.getType() == android.net.ConnectivityManager.TYPE_WIFI;
        } catch (Throwable t) {
            return true;
        }
    }

    /** True when the bar was raised for a newer package rather than for newer content. */
    public boolean apkOffered() {
        return apkVersion > installedVersionCode();
    }

    private volatile boolean apkBusy;
    private volatile int apkVersion;
    private volatile String apkName = "";
    private volatile File apkFile;
}
