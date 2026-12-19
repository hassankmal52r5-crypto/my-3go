package com.hassankmal52r5crypto.my3go;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.text.TextUtils;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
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
    private TextView bar;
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

        LinearLayout column = new LinearLayout(this);
        column.setOrientation(LinearLayout.VERTICAL);

        web = new WebView(this);
        column.addView(web, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));

        // The update bar. It appears only when the site advertises a newer package than the one
        // installed, and tapping it downloads that package and hands it to the system installer.
        bar = new TextView(this);
        bar.setTextColor(0xFFFFFFFF);
        bar.setBackgroundColor(BAR_BG);
        bar.setGravity(android.view.Gravity.CENTER);
        bar.setTextSize(14f);
        bar.setPadding(24, 26, 24, 26);
        bar.setVisibility(View.GONE);
        bar.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                onBarTap();
            }
        });
        column.addView(bar, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        setContentView(column);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);

        // the only thing the page can ask Android for: write the export file and open the share sheet
        web.addJavascriptInterface(new ShareBridge(this), "My3goNative");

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

    private void renderBar(int state, int progress, String reason) {
        if (state == UpdateManager.STATE_READY) {
            // the page copy updated itself silently; the next launch runs it
            try {
                updates.activate();
            } catch (Throwable ignored) {
                // nothing to do; the next launch tries again
            }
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

    private void showBar(String text, boolean clickable) {
        if (text == null || text.length() == 0) {
            hideBar();
            return;
        }
        bar.setText(text);
        bar.setClickable(clickable);
        bar.setVisibility(View.VISIBLE);
        barShown = true;
    }

    private void hideBar() {
        bar.setText("");
        bar.setVisibility(View.GONE);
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
        if (!document && overlayHas(rel)) {
            try {
                return new WebResourceResponse(mime(rel), null, 200, "OK",
                        new HashMap<String, String>(), new FileInputStream(new File(getFilesDir(), "www/" + rel)));
            } catch (Throwable ignored) {
                // fall through to the network and the bundle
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
