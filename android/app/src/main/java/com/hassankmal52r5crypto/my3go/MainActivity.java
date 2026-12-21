package com.hassankmal52r5crypto.my3go;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.text.TextUtils;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;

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
 */
public final class MainActivity extends Activity {

    private static final String ORIGIN = "https://hassankmal52r5-crypto.github.io/my-3go/";
    private static final String HOST = "hassankmal52r5-crypto.github.io";
    private static final String PATH_PREFIX = "/my-3go";
    private static final int BAR_BG = 0xFF4F46E5;

    private WebView web;
    private LinearLayout barBox;
    private TextView bar;
    private TextView pill;
    private UpdateManager updates;
    private HtmlInjector injector;
    private final Handler ui = new Handler(Looper.getMainLooper());
    private boolean showingFallback;
    private boolean barShown;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        updates = new UpdateManager(this);
        updates.applyPendingIfAny();
        // a copy that failed to start twice goes back before anything tries to load it again
        updates.rollbackIfNeeded();
        updates.purgeCacheIfBuildChanged();
        injector = new HtmlInjector(this);

        FrameLayout root = new FrameLayout(this);

        web = new WebView(this);
        root.addView(web, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        // The update bar. It appears only when the site advertises something newer than what is on
        // the phone, and tapping it is what starts the update - nothing else ever does. It is the
        // compact purple bar the app used to show: the words on the left, a white pill on the right
        // carrying the action and the download arrow, floating over the bottom of the page.
        barBox = new LinearLayout(this);
        barBox.setOrientation(LinearLayout.HORIZONTAL);
        barBox.setGravity(Gravity.CENTER_VERTICAL);
        // Left to right whatever the phone's language is, so the words are always on the left and
        // the pill always on the right.
        barBox.setLayoutDirection(View.LAYOUT_DIRECTION_LTR);
        GradientDrawable barBg = new GradientDrawable();
        barBg.setColor(BAR_BG);
        barBg.setCornerRadius(dp(14));
        barBox.setBackground(barBg);
        barBox.setPadding(dp(14), dp(11), dp(14), dp(11));
        barBox.setElevation(dp(8));
        barBox.setVisibility(View.GONE);
        barBox.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                onBarTap();
            }
        });

        bar = new TextView(this);
        bar.setTextColor(0xFFFFFFFF);
        bar.setTypeface(Typeface.DEFAULT_BOLD);
        bar.setTextSize(TypedValue.COMPLEX_UNIT_SP, 13f);
        bar.setGravity(Gravity.CENTER_VERTICAL | Gravity.START);
        bar.setTextDirection(View.TEXT_DIRECTION_FIRST_STRONG);
        bar.setMaxLines(2);
        bar.setLineSpacing(dp(1), 1f);
        bar.setEllipsize(TextUtils.TruncateAt.END);
        barBox.addView(bar, new LinearLayout.LayoutParams(
                0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));

        pill = new TextView(this);
        GradientDrawable pillBg = new GradientDrawable();
        pillBg.setColor(0xFFFFFFFF);
        pillBg.setCornerRadius(dp(999));
        pill.setBackground(pillBg);
        pill.setTextColor(0xFF4338CA);
        pill.setTypeface(Typeface.DEFAULT_BOLD);
        pill.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f);
        pill.setGravity(Gravity.CENTER);
        pill.setSingleLine(true);
        pill.setText(R.string.update_action);
        pill.setPadding(dp(9), dp(4), dp(9), dp(4));
        Drawable arrow = getResources().getDrawable(R.drawable.ic_update_arrow, getTheme());
        arrow.setBounds(0, 0, dp(12), dp(12));
        pill.setCompoundDrawables(arrow, null, null, null);
        pill.setCompoundDrawablePadding(dp(4));
        LinearLayout.LayoutParams pillLp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        pillLp.setMarginStart(dp(10));
        barBox.addView(pill, pillLp);

        FrameLayout.LayoutParams barLp = new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        barLp.gravity = Gravity.BOTTOM;
        barLp.setMargins(dp(10), 0, dp(10), dp(12));
        root.addView(barBox, barLp);
        setContentView(root);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);

        // the only things the page can ask Android for: write the export file and open the share
        // sheet, and buzz. The buzz has to come through here rather than navigator.vibrate, which a
        // WebView will not turn into a vibration unless the app holds android.permission.VIBRATE and
        // the ringer is not on silent.
        web.addJavascriptInterface(new ShareBridge(this), "My3goNative");
        web.addJavascriptInterface(new Haptics(this, web), "My3goHaptic");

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
                // the splash owns the download from here: hold it, then replay whatever the pull
                // has already reported, because the page may have finished after it started
                if (bootProg >= 0) {
                    js("window.__bootSetProgress&&window.__bootSetProgress(" + bootProg + ")");
                }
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

        loadApp();
        // counted before the page can finish: a copy only earns its place by drawing one
        updates.markLaunch();
        armProbeTimeout();

        // Nothing updates on its own any more: no silent content staging at launch. The bar is the
        // only trigger, and it only ever appears when there is something to take.
        updates.checkApkInBackground(listener);
        // A page or lecture delta must not wait for a tap nobody knows to make: it is staged at
        // launch now. The bar stays the manual trigger for a new package. The staged copy still has
        // to draw a page before it takes over (armProbeTimeout), and a copy that fails is rolled
        // back, so staging at launch cannot leave him on a broken page.
        updates.checkInBackground(listener);
    }

    /** A newer package is waiting: download it, then let the system installer take over. */
    private void onBarTap() {
        if (updates.apkFile() != null) {
            installApk(updates.apkFile());
            return;
        }
        if (updates.apkOffered()) {
            // a newer package: fetch it, then let the system installer take over
            updates.downloadApk(listener);
            return;
        }
        // no new package, only newer content: this tap is what starts the download
        updates.checkInBackground(listener);
    }

    private void installApk(java.io.File apk) {
        try {
            android.net.Uri uri = ShareProvider.uriFor(apk.getName());
            Intent i = new Intent(Intent.ACTION_VIEW);
            i.setDataAndType(uri, "application/vnd.android.package-archive");
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(i);
        } catch (Throwable t) {
            showBar(getString(R.string.update_failed, "installer"), true);
        }
    }

    /** A new copy that has not drawn in twelve seconds is a failed copy, not a slow phone. */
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
                    showingFallback = false;
                    loadApp();
                } else {
                    loadBundled();
                }
            }
        }, 12000);
    }

    private final UpdateManager.Listener listener = new UpdateManager.Listener() {
        @Override
        public void onState(final int state, final int progress, final String reason) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    renderBar(state, progress, reason);
                }
            });
        }
    };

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

    private int bootProg = -1;

    private void renderBar(int state, int progress, String reason) {
        if (state == UpdateManager.STATE_READY) {
            // the copy is on the phone: hand it over and let the splash finish
            try {
                updates.activate();
            } catch (Throwable ignored) {
                // nothing to do; the next launch tries again
            }
            bootProg = 100;
            js("window.__bootRelease&&window.__bootRelease()");
            return;
        }
        if (state == UpdateManager.STATE_NONE) {
            // nothing to fetch: the splash opens at once
            bootProg = 100;
            js("window.__bootRelease&&window.__bootRelease()");
            return;
        }
        if (state == UpdateManager.STATE_DOWNLOADING) {
            // the same byte figure in both places: the splash bar while it is up, and a small
            // percentage in the bottom bar once the app is open, so he can always see where it is
            bootProg = Math.max(0, Math.min(100, progress));
            js("window.__bootSetProgress&&window.__bootSetProgress(" + bootProg + ")");
            if (progress > 0) {
                showBar(getString(R.string.update_downloading_pct, progress), false);
            } else {
                showBar(getString(R.string.update_downloading), false);
            }
            return;
        }
        if (state == UpdateManager.STATE_FAILED) {
            // the app is already open, so this is only a line in the bottom bar
            bootProg = -1;
            js("window.__bootSetProgress&&window.__bootSetProgress(0)");
            return;
        }
        if (state == UpdateManager.STATE_APK_AVAILABLE) {
            showBar(getString(R.string.update_new_apk), true);
            return;
        }
        if (state == UpdateManager.STATE_APK_DOWNLOADING) {
            if (progress > 0) {
                showBar(getString(R.string.update_downloading_pct, progress), true);
            } else {
                showBar(getString(R.string.update_downloading), false);
            }
            return;
        }
        if (state == UpdateManager.STATE_APK_READY) {
            installApk(updates.apkFile());
            return;
        }
        if (state == UpdateManager.STATE_READY) {
            showBar(getString(R.string.update_ready), true);
        } else if (state == UpdateManager.STATE_DOWNLOADING) {
            if (progress > 0) {
                showBar(getString(R.string.update_downloading_pct, progress), true);
            } else if (progress < 0) {
                showBar(getString(R.string.update_downloading_mb, -progress - 1), true);
            } else {
                showBar(getString(R.string.update_downloading), true);
            }
        } else if (state == UpdateManager.STATE_FAILED) {
            // Say what happened, then get out of the way: never an empty strip.
            showBar(getString(R.string.update_failed, reason == null ? "?" : reason), false);
            ui.postDelayed(new Runnable() {
                @Override
                public void run() {
                    hideBar();
                }
            }, 9000);
        } else {
            hideBar();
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

    private void showBar(String text, boolean clickable) {
        if (text == null || text.length() == 0) {
            hideBar();
            return;
        }
        bar.setText(text);
        barBox.setClickable(clickable);
        // The pill is the button; a state with nothing to tap says so by fading, not by vanishing.
        pill.setAlpha(clickable ? 1f : 0.55f);
        barBox.setVisibility(View.VISIBLE);
        barShown = true;
    }

    private void hideBar() {
        bar.setText("");
        barBox.setVisibility(View.GONE);
        barShown = false;
    }

    /** Answers the app's own requests from the phone; anything else goes to the network. */
    private WebResourceResponse serve(Uri url) {
        if (!HOST.equals(url.getHost())) {
            return null;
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
                return body(mime(rel), new byte[0]);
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

    @Override
    public void onBackPressed() {
        if (web != null && web.canGoBack()) {
            web.goBack();
        } else {
            super.onBackPressed();
        }
    }

    private int dp(int v) {
        return Math.round(getResources().getDisplayMetrics().density * v);
    }
}
