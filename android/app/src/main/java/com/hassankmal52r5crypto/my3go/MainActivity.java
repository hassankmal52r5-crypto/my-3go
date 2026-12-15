package com.hassankmal52r5crypto.my3go;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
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

    private WebView web;
    private TextView bar;
    private UpdateManager updates;
    private HtmlInjector injector;
    private boolean showingFallback;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        updates = new UpdateManager(this);
        updates.applyPendingIfAny();
        injector = new HtmlInjector(this);

        LinearLayout column = new LinearLayout(this);
        column.setOrientation(LinearLayout.VERTICAL);

        bar = new TextView(this);
        bar.setVisibility(View.GONE);
        bar.setTextSize(14f);
        bar.setGravity(Gravity.CENTER_VERTICAL);
        bar.setPadding(dp(14), dp(11), dp(14), dp(11));
        bar.setTextColor(Color.WHITE);
        bar.setBackgroundColor(0x7C3AED);
        bar.setText(R.string.update_checking);
        column.addView(bar, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        web = new WebView(this);
        column.addView(web, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));
        setContentView(column);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);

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

        bar.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                if (updates.ready()) {
                    updates.activate();
                    loadApp();
                    bar.setVisibility(View.GONE);
                }
            }
        });

        loadApp();

        updates.checkInBackground(new UpdateManager.Listener() {
            @Override
            public void onState(final int state, final int progress) {
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        renderBar(state, progress);
                    }
                });
            }
        });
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
        if (rel.length() == 0 || rel.endsWith("/")) {
            rel = rel + "index.html";
        }
        boolean document = rel.endsWith(".html");
        if (rel.endsWith("sw.js")) {
            // No service worker in the app: the files are already local, and a worker would only
            // risk serving the previous copy after an update. Answered, never an error.
            return body("text/javascript", "".getBytes());
        }
        try {
            InputStream in = open(rel);
            if (in == null) {
                // A missing file must not become an error page: a document falls back to the
                // bundled app, anything else is answered empty.
                if (document) {
                    in = getAssets().open("www/index.html");
                    String text = injector.inject(HtmlInjector.read(in));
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

    private void renderBar(int state, int progress) {
        if (state == UpdateManager.STATE_READY) {
            bar.setText(R.string.update_ready);
            bar.setVisibility(View.VISIBLE);
        } else if (state == UpdateManager.STATE_DOWNLOADING) {
            bar.setText(progress > 0
                    ? getString(R.string.update_downloading_pct, progress)
                    : getString(R.string.update_downloading));
            bar.setVisibility(View.VISIBLE);
        } else {
            bar.setVisibility(View.GONE);
        }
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
