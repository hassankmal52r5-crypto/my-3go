package com.hassankmal52r5crypto.my3go;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.util.Log;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.util.HashMap;

/**
 * Runs the web app from the real site origin, with every file coming out of the APK.
 *
 * Keeping the real https origin keeps the page's identity and storage keys identical to the web.
 * The network is never used to render: the version check and the update download happen off the
 * page, in Java. Anything the page asks for is answered here from the bundled copy (or a downloaded
 * newer copy), and a miss falls back to the bundled app rather than an error page, so the app can
 * never end up showing a browser error.
 *
 * Updates are silent. There is no bar, no percentage and no notice: the content copy stages itself
 * in the background and takes over, and a new package is fetched in the background and handed to
 * the system installer when the app is open. Nothing on this screen ever announces a download.
 */
public final class MainActivity extends Activity {

    private static final String ORIGIN = "https://hassankmal52r5-crypto.github.io/my-3go/";
    private static final String HOST = "hassankmal52r5-crypto.github.io";
    private static final String PATH_PREFIX = "/my-3go";
    /** the one-time notification prompt, asked after the verse has had its ten seconds */
    private static final int REQ_NOTIF = 41;
    private static final long ASK_AFTER_MS = 11000L;

    private WebView web;
    private UpdateManager updates;
    private HtmlInjector injector;
    private SharedPreferences prefs;
    private final Handler ui = new Handler(Looper.getMainLooper());
    private boolean showingFallback;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        prefs = getSharedPreferences("updater", MODE_PRIVATE);
        updates = new UpdateManager(this);
        updates.applyPendingIfAny();
        // a copy that failed to start twice goes back before anything tries to load it again
        updates.rollbackIfNeeded();
        updates.purgeCacheIfBuildChanged();
        injector = new HtmlInjector(this);
        Reminders.ensureChannel(this);

        web = new WebView(this);
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);

        // the only things the page can ask Android for: write the export file and open the share
        // sheet, buzz, and put a reminder on the phone. The buzz has to come through here rather
        // than navigator.vibrate, which a WebView will not turn into a vibration unless the app
        // holds android.permission.VIBRATE and the ringer is not on silent.
        web.addJavascriptInterface(new ShareBridge(this), "My3goNative");
        web.addJavascriptInterface(new Haptics(this, web), "My3goHaptic");
        web.addJavascriptInterface(new ReminderBridge(this), "My3goNotify");

        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return serve(request.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                if (HOST.equals(u.getHost())) {
                    return false;
                }
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, u));
                } catch (Throwable ignored) {
                    // nothing to open it with
                }
                return true;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                if (!showingFallback) {
                    updates.markStartOk();
                }
                // The verse screen belongs to the page and holds its own ten seconds. The shell
                // says only that there is nothing to wait for - it never drives that screen, so no
                // download can shorten it or hold it.
                js("window.__bootRelease&&window.__bootRelease()");
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, android.webkit.WebResourceError error) {
                if (request != null && request.isForMainFrame()) {
                    loadBundled();
                }
            }

            @Override
            public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse errorResponse) {
                if (request != null && request.isForMainFrame()) {
                    loadBundled();
                }
            }
        });

        takeOpenedReminder(getIntent());
        loadApp();
        // counted before the page can finish: a copy only earns its place by drawing one
        updates.markLaunch();
        armProbeTimeout();

        // Both checks run at launch and nothing waits on them: a newer page copy stages itself and
        // takes over on the next open, and a newer package is fetched in the background and handed
        // to the system installer. Neither shows anything on screen.
        updates.checkApkInBackground(listener);
        // Silent content updates are back, but they no longer come from the published site: the
        // updater reads the repository's file tree, verifies every file it keeps, and swaps the
        // whole copy in at once. The APK itself only changes when the native side changes.
        updates.checkInBackground(listener);
        askForNotificationsOnce();
    }

    /** A newer copy of the page has landed: swap it in. A newer package is fetched by itself. */
    private final UpdateManager.Listener listener = new UpdateManager.Listener() {
        @Override
        public void onState(int state, int progress, String reason) {
            if (state == UpdateManager.STATE_READY) {
                // Staged, not swapped under the session he is looking at. A swap mid-session moves
                // the build stamp the running page watches, and the page reloads itself to take the
                // new copy - which puts him back on the verse screen for another ten seconds on the
                // one open he is watching. The copy lands at the next cold start instead
                // (applyPendingIfAny, before the page loads), where it costs nothing and shows
                // nothing.
            } else if (state == UpdateManager.STATE_APK_AVAILABLE) {
                updates.downloadApk(listener);
            } else if (state == UpdateManager.STATE_APK_READY) {
                installQuietly();
            }
        }
    };

    /**
     * The package is on the phone: hand it to the system installer, which shows its own screen. It
     * is asked for once per version - cancelling it is an answer, and a cancelled installer that
     * comes back on every resume is a nag.
     */
    private void installQuietly() {
        File apk = updates.apkFile();
        if (apk == null || !apk.isFile()) {
            return;
        }
        int vc = updates.apkVersion();
        if (vc > 0) {
            if (prefs.getInt("install_prompted_vc", 0) >= vc) {
                return;
            }
            prefs.edit().putInt("install_prompted_vc", vc).apply();
        }
        installApk(apk);
    }

    private void installApk(File apk) {
        try {
            Uri uri = ShareProvider.uriFor(apk.getName());
            Intent i = new Intent(Intent.ACTION_VIEW);
            i.setDataAndType(uri, "application/vnd.android.package-archive");
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(i);
        } catch (Throwable ignored) {
            // no installer to hand it to: the file stays and the next launch tries again
        }
    }

    /* ------------------------------------------------------------ notifications */

    /**
     * The one prompt that tells him notifications are live. Asked on the first open after this
     * update, after the verse has had its ten seconds, and never again whatever he answers: a
     * question asked twice is a nag, and the answer is his to change in Android's settings.
     */
    private void askForNotificationsOnce() {
        if (prefs.getBoolean("notif_asked", false)) {
            return;
        }
        ui.postDelayed(new Runnable() {
            @Override
            public void run() {
                // The flag is set when the prompt is actually on screen, not when it is scheduled:
                // an open that ends inside the ten seconds must not cost him the one question.
                if (prefs.getBoolean("notif_asked", false) || isFinishing()) {
                    return;
                }
                prefs.edit().putBoolean("notif_asked", true).apply();
                requestNotificationPermission();
            }
        }, ASK_AFTER_MS);
    }

    /** Also the page's way in, through My3goNotify.requestPermission(). */
    void requestNotificationPermission() {
        try {
            if (Build.VERSION.SDK_INT >= 33
                    && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, REQ_NOTIF);
                return;
            }
        } catch (Throwable ignored) {
            // no runtime permission on this phone: nothing to ask
        }
        askForExactAlarms();
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(code, permissions, results);
        if (code == REQ_NOTIF) {
            askForExactAlarms();
        }
    }

    /**
     * The second half of the same moment: Android 12+ will not fire a reminder on the minute until
     * exact alarms are allowed in settings. It is asked once, straight after the notification
     * prompt, and only if notifications were allowed - chasing exact timing for notifications he
     * just switched off is noise. A refused switch is not fatal: reminders still arrive, later.
     */
    private void askForExactAlarms() {
        try {
            if (!Reminders.allowed(this)) {
                return;
            }
            if (Reminders.exactAllowed(this)) {
                return;
            }
            Intent i = new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM);
            i.setData(Uri.parse("package:" + getPackageName()));
            startActivity(i);
        } catch (Throwable ignored) {
            // an OEM without that screen: the reminders still arrive through setAndAllowWhileIdle
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        // a notification he has already seen is gone the moment he is in the app, however he got here
        Reminders.dismissAll(this);
        // a package that finished downloading while the app was in the background is installed now,
        // and alarms that were inexact because the switch was off become exact the moment it is on
        if (updates != null) {
            // the alarms screen is the only way the exact-alarm switch changes: the moment it is on,
            // every reminder is put back on the minute instead of inside the doze window
            boolean exact = Reminders.exactAllowed(this);
            boolean was = prefs.getBoolean("exact_ok", false);
            if (exact != was) {
                prefs.edit().putBoolean("exact_ok", exact).apply();
                if (exact) {
                    Reminders.rearmAll(this);
                }
            }
            installQuietly();
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        takeOpenedReminder(intent);
    }

    /** A notification was tapped: remember which one, so the page can open where it belongs. */
    private void takeOpenedReminder(Intent intent) {
        try {
            if (intent == null) {
                return;
            }
            String id = intent.getStringExtra(Reminders.EXTRA_ID);
            if (id == null || id.length() == 0) {
                return;
            }
            Reminders.markOpened(this, id);
            intent.removeExtra(Reminders.EXTRA_ID);
        } catch (Throwable ignored) {
            // an intent without extras is just an ordinary open
        }
    }

    /** A new copy that has not drawn in twelve seconds is a failed copy, not a slow phone. */
    /** The page reports that its shell has drawn: the copy on trial has started. */
    public void startOk() {
        try { updates.markStartOk(); } catch (Throwable ignored) {}
    }

    private void armProbeTimeout() {
        if (!updates.provingNow()) {
            return;
        }
        ui.postDelayed(new Runnable() {
            @Override
            public void run() {
                if (!updates.provingNow()) {
                    return;
                }
                if (updates.failStart()) {
                    /* the previous copy is live again after two misses: load it */
                    showingFallback = false;
                    loadApp();
                } else {
                    /* first miss: reload the same copy, not the APK's older bundled files */
                    showingFallback = false;
                    loadApp();
                }
            }
        }, 45000);
    }

    private void loadApp() {
        web.loadUrl(ORIGIN + "index.html");
    }

    /**
     * Last resort: put the app's own index.html into the WebView directly, so a failed or missing
     * response can never leave the user looking at an error page.
     */
    private void loadBundled() {
        if (showingFallback) {
            return;
        }
        showingFallback = true;
        try {
            String html = injector.inject(HtmlInjector.read(getAssets().open("www/index.html")));
            web.loadDataWithBaseURL(ORIGIN, html, "text/html", "UTF-8", null);
        } catch (Throwable ignored) {
            // nothing further to fall back to
        }
    }

    /** Runs a line of page script on the UI thread. Nothing here may block the update thread. */
    private void js(final String code) {
        try {
            web.post(new Runnable() {
                @Override
                public void run() {
                    try {
                        web.evaluateJavascript(code, null);
                    } catch (Throwable ignored) {
                    }
                }
            });
        } catch (Throwable ignored) {
        }
    }

    /** Answers the app's own requests from the phone; anything else goes to the network. */
    private WebResourceResponse serve(Uri url) {
        if (!HOST.equals(url.getHost())) {
            // This build reads only what it shipped with. A request for any other host is refused
            // here rather than handed back to the WebView, because returning null lets it go to the
            // network and that is exactly how a stale remote copy used to win over the bundled one.
            Log.w("my3go", "blocked off-device request: " + url);
            return new WebResourceResponse("text/plain", null, 403, "Blocked",
                    new HashMap<String, String>(), new ByteArrayInputStream(new byte[0]));
        }
        String path = url.getPath();
        if (path == null || !path.startsWith(PATH_PREFIX)) {
            return null;
        }
        String rel = path.substring(PATH_PREFIX.length());
        // The prefix has no trailing slash, so what is left starts with one: "/lec/ct-01.js". Every
        // test below asks for "lec/...", and open() builds "www/" + rel, so a leading slash turned
        // every lecture, every script and the manifest into a miss that answered 200 with no bytes.
        // The shell survived only because a document has its own fallback; a lecture had none, and
        // the page reported it as not on the device. Strip it here, once, for everything.
        while (rel.startsWith("/")) rel = rel.substring(1);
        if (rel.length() == 0 || rel.endsWith("/")) {
            rel = rel + "index.html";
        }
        boolean document = rel.endsWith(".html");
        // A file the updater has already written is the site's own copy: it answers first, so a
        // lecture that arrived with an update can never be shadowed by an older bundled one. What
        // is left - the staged copy, then the APK's own file - is read by open() below. Nothing
        // here goes to the network: the page is served entirely from the phone.
        if (!document && overlayIsCurrent()) {
            WebResourceResponse staged = fromOverlay(rel);
            if (staged != null) {
                return staged;
            }
        }
        // A lecture is never fetched: it is on the phone or it is not. The page asks, gets the
        // device's copy instantly, or gets a plain "not here" and says so in one line.
        if (rel.startsWith("lec/") && rel.endsWith(".js")) {
            try {
                InputStream local = open(rel);
                if (local != null) {
                    return new WebResourceResponse("text/javascript", null, 200, "OK",
                            new HashMap<String, String>(), local);
                }
            } catch (Throwable ignored) {
                // falls through to the plain miss below
            }
            if (!document && !overlayIsCurrent()) {
                WebResourceResponse staged = fromOverlay(rel);
                if (staged != null) {
                    return staged;
                }
            }
            return new WebResourceResponse("text/javascript", null, 404, "Not on device",
                    new HashMap<String, String>(), new ByteArrayInputStream(new byte[0]));
        }
        if (rel.endsWith("sw.js")) {
            // No service worker in the app: the files are already local, and a worker would only
            // risk serving the previous copy after an update. Answered, never an error.
            return body("text/javascript", "".getBytes());
        }
        try {
            InputStream in = open(rel);
            if (in == null) {
                if (!document && !overlayIsCurrent()) {
                    WebResourceResponse staged = fromOverlay(rel);
                    if (staged != null) {
                        return staged;
                    }
                }
                if (document) {
                    String text = injector.inject(HtmlInjector.read(getAssets().open("www/index.html")));
                    return body("text/html", text.getBytes("UTF-8"));
                }
                Log.e("my3go", "missing from the bundle: " + rel);
                return new WebResourceResponse(mime(rel), null, 404, "Missing from bundle",
                        new HashMap<String, String>(), new ByteArrayInputStream(new byte[0]));
            }
            if (document) {
                String text = injector.inject(HtmlInjector.read(in));
                return body("text/html", text.getBytes("UTF-8"));
            }
            return new WebResourceResponse(mime(rel), null, 200, "OK",
                    new HashMap<String, String>(), in);
        } catch (Throwable t) {
            if (document) {
                try {
                    String text = injector.inject(HtmlInjector.read(getAssets().open("www/index.html")));
                    return body("text/html", text.getBytes("UTF-8"));
                } catch (Throwable ignored) {
                    // fall through
                }
            }
            return body("text/plain", new byte[0]);
        }
    }

    /** Six hours: long enough that opening a lecture does not hit the network every time, short
     *  enough that a push shows up the same day. */
    private static final long NET_TTL_MS = 6L * 60L * 60L * 1000L;

    private File cacheFile(String rel) {
        String safe = rel.replace('/', '_').replace("..", "_");
        return new File(new File(getFilesDir(), "net"), safe + "-" + updates.build());
    }

    /** The staged copy of one file, or null when the updater has not written it. */
    private WebResourceResponse fromOverlay(String rel) {
        if (!overlayHas(rel)) {
            return null;
        }
        try {
            return new WebResourceResponse(mime(rel), null, 200, "OK",
                    new HashMap<String, String>(), new FileInputStream(new File(getFilesDir(), "www/" + rel)));
        } catch (Throwable ignored) {
            return null;
        }
    }

    /* The build stamp each copy of the site carries. A download is only allowed to shadow the
       bundle when it is at least as new: an update that wrote half a build, or one older than the
       APK that shipped after it, must never put an old lecture in front of a newer bundled one.
       That is exactly what happened to np-01 on the phone - the staged copy printed "يقع" and
       "بالكترون فوت" while the repo, the site and the APK's own pack all had "بتقع" and
       "بالإلكترون فولت". */
    private String bundleStamp;
    private boolean bundleStampRead;
    private String overlayStamp;
    private boolean overlayStampRead;

    /** True when the downloaded copy is at least as new as the copy bundled in the APK. */
    private boolean overlayIsCurrent() {
        if (!"files".equals(updates.activeBase())) {
            return false;
        }
        if (!bundleStampRead) {
            bundleStamp = assetStamp();
            bundleStampRead = true;
        }
        if (!overlayStampRead) {
            overlayStamp = fileStamp(new File(getFilesDir(), "www"));
            overlayStampRead = true;
        }
        if (overlayStamp == null) {
            return false;
        }
        if (bundleStamp == null) {
            return true;
        }
        return overlayStamp.compareTo(bundleStamp) >= 0;
    }

    private String assetStamp() {
        try {
            InputStream in = getAssets().open("www/build.json");
            try {
                java.io.ByteArrayOutputStream out = new java.io.ByteArrayOutputStream();
                byte[] buf = new byte[4096];
                int n;
                while ((n = in.read(buf)) > 0) {
                    out.write(buf, 0, n);
                }
                return stampOf(new String(out.toByteArray(), "UTF-8"));
            } finally {
                in.close();
            }
        } catch (Throwable t) {
            return null;
        }
    }

    private String fileStamp(File dir) {
        try {
            File f = new File(dir, "build.json");
            if (!f.isFile()) {
                return null;
            }
            byte[] b = new byte[(int) Math.min(f.length(), 4096L)];
            FileInputStream in = new FileInputStream(f);
            try {
                int n = in.read(b);
                if (n <= 0) {
                    return null;
                }
                return stampOf(new String(b, 0, n, "UTF-8"));
            } finally {
                in.close();
            }
        } catch (Throwable t) {
            return null;
        }
    }

    /** The "build" string out of a build.json, or null when it is not there. */
    private static String stampOf(String json) {
        if (json == null) {
            return null;
        }
        int key = json.indexOf("\"build\"");
        if (key < 0) {
            return null;
        }
        int colon = json.indexOf(':', key);
        if (colon < 0) {
            return null;
        }
        int open = json.indexOf('"', colon);
        if (open < 0) {
            return null;
        }
        int close = json.indexOf('"', open + 1);
        if (close < 0) {
            return null;
        }
        String v = json.substring(open + 1, close).trim();
        return v.length() == 0 ? null : v;
    }

    /** True when the updater has written this file into the copy the app is running from. */
    private boolean overlayHas(String rel) {
        if (!"files".equals(updates.activeBase())) {
            return false;
        }
        return new File(getFilesDir(), "www/" + rel).isFile();
    }

    private WebResourceResponse netOrCache(String rel, String mime) {
        File f = cacheFile(rel);
        boolean fresh = f.isFile() && (System.currentTimeMillis() - f.lastModified()) < NET_TTL_MS;
        if (!fresh) {
            byte[] b = httpGet(ORIGIN + rel);
            if (b != null && b.length > 0) {
                try {
                    File dir = f.getParentFile();
                    if (dir != null && !dir.exists()) {
                        dir.mkdirs();
                    }
                    FileOutputStream out = new FileOutputStream(f);
                    out.write(b);
                    out.close();
                } catch (Throwable ignored) {
                    // the fresh bytes are served either way; the cache is a convenience
                }
                return body(mime, b);
            }
        }
        if (f.isFile()) {
            try {
                return new WebResourceResponse(mime, null, 200, "OK",
                        new HashMap<String, String>(), new FileInputStream(f));
            } catch (Throwable ignored) {
                // fall through to the bundled copy
            }
        }
        return null;
    }

    private static byte[] httpGet(String url) {
        java.net.HttpURLConnection c = null;
        try {
            c = (java.net.HttpURLConnection) new java.net.URL(url).openConnection();
            c.setConnectTimeout(3000);
            c.setReadTimeout(20000);
            c.setUseCaches(false);
            c.setRequestProperty("Cache-Control", "no-cache");
            if (c.getResponseCode() != 200) {
                return null;
            }
            java.io.ByteArrayOutputStream bo = new java.io.ByteArrayOutputStream();
            InputStream in = c.getInputStream();
            byte[] buf = new byte[16384];
            int n;
            while ((n = in.read(buf)) > 0) {
                bo.write(buf, 0, n);
            }
            in.close();
            return bo.toByteArray();
        } catch (Throwable t) {
            return null;
        } finally {
            if (c != null) {
                try {
                    c.disconnect();
                } catch (Throwable ignored) {
                    // nothing to clean up
                }
            }
        }
    }

    private static WebResourceResponse body(String mime, byte[] bytes) {
        return new WebResourceResponse(mime, "utf-8", 200, "OK",
                new HashMap<String, String>(), new ByteArrayInputStream(bytes));
    }

    private InputStream open(String rel) throws Exception {
        if ("files".equals(updates.activeBase())) {
            File f = new File(getFilesDir(), "www/" + rel);
            if (f.isFile()) {
                return new FileInputStream(f);
            }
        }
        try {
            return getAssets().open("www/" + rel);
        } catch (Throwable t) {
            return null;
        }
    }

    private static String mime(String rel) {
        String r = rel.toLowerCase();
        if (r.endsWith(".js")) return "text/javascript";
        if (r.endsWith(".json")) return "application/json";
        if (r.endsWith(".webmanifest")) return "application/manifest+json";
        if (r.endsWith(".css")) return "text/css";
        if (r.endsWith(".png")) return "image/png";
        if (r.endsWith(".jpg") || r.endsWith(".jpeg")) return "image/jpeg";
        if (r.endsWith(".webp")) return "image/webp";
        if (r.endsWith(".svg")) return "image/svg+xml";
        if (r.endsWith(".woff2")) return "font/woff2";
        if (r.endsWith(".mp3")) return "audio/mpeg";
        if (r.endsWith(".mp4")) return "video/mp4";
        return "application/octet-stream";
    }

    /* Back belongs to the page first: it steps up one screen and answers "true". Only when the page
       says there is nothing above home does the press leave the app, so a screen the web view has no
       history entry for can no longer drop the user out of the app. */
    @Override
    public void onBackPressed() {
        if (web == null) { exitApp(); return; }
        web.evaluateJavascript(
            "(function(){try{return window.__m3goBack?window.__m3goBack():false}catch(e){return false}})()",
            value -> { if (!"true".equals(value)) exitApp(); });
    }

    private void exitApp() {
        if (web != null && web.canGoBack()) {
            web.goBack();
        } else {
            MainActivity.super.onBackPressed();
        }
    }
}
