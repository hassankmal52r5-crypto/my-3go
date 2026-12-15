package com.hassankmal52r5crypto.my3go;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.InputStream;
import java.util.HashMap;

/**
 * Runs the web app from the real site origin, with the files themselves coming out of the APK.
 *
 * Keeping the real https origin matters: the page keeps the same storage and the same identity it
 * has on the web, and everything relative resolves exactly as it does there. Offline the request
 * never leaves the phone, because every one of the app's own files is answered from the bundled
 * copy (or from a downloaded newer copy) in shouldInterceptRequest.
 */
public final class MainActivity extends Activity {

    private static final String ORIGIN = "https://hassankmal52r5-crypto.github.io/my-3go/";
    private static final String HOST = "hassankmal52r5-crypto.github.io";
    private static final String PATH_PREFIX = "/my-3go";
    private static final int PICK_PROGRESS = 7;

    private WebView web;
    private TextView bar;
    private FrameLayout root;
    private UpdateManager updates;
    private HtmlInjector injector;
    private boolean restoreOffered;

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

        root = new FrameLayout(this);
        root.addView(column, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(root);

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
            public void onPageFinished(WebView view, String url) {
                offerRestoreIfEmpty();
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

    /** Nothing of the user's own saved yet: put the restore offer in front of him straight away. */
    private void offerRestoreIfEmpty() {
        if (restoreOffered) {
            return;
        }
        web.evaluateJavascript(
                "(function(){var n=0;try{for(var i=0;i<localStorage.length;i++){"
                        + "if(/^(my3go|clarkpos)[._]/i.test(localStorage.key(i)))n++;}}catch(e){}return n;})()",
                new ValueCallback<String>() {
                    @Override
                    public void onReceiveValue(String value) {
                        String v = value == null ? "" : value.replace("\"", "").trim();
                        if ("0".equals(v) || v.isEmpty()) {
                            restoreOffered = true;
                            showRestoreCard(null);
                        }
                    }
                });
    }

    private void showRestoreCard(String resultLine) {
        final LinearLayout card = new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setBackgroundColor(Color.WHITE);
        int pad = dp(20);
        card.setPadding(pad, pad, pad, pad);

        TextView title = new TextView(this);
        title.setText(R.string.restore_title);
        title.setTextSize(18f);
        title.setTextColor(Color.parseColor("#1e1b4b"));
        card.addView(title);

        TextView body = new TextView(this);
        body.setText(resultLine != null ? resultLine : getString(R.string.restore_body));
        body.setTextSize(14f);
        body.setTextColor(Color.parseColor("#374151"));
        body.setPadding(0, dp(10), 0, dp(16));
        card.addView(body);

        if (resultLine == null) {
            Button pick = new Button(this);
            pick.setText(R.string.restore_pick);
            pick.setOnClickListener(new View.OnClickListener() {
                @Override
                public void onClick(View v) {
                    Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    i.setType("*/*");
                    try {
                        startActivityForResult(i, PICK_PROGRESS);
                    } catch (Throwable t) {
                        dismissCard();
                    }
                }
            });
            card.addView(pick);

            Button later = new Button(this);
            later.setText(R.string.restore_later);
            later.setOnClickListener(new View.OnClickListener() {
                @Override
                public void onClick(View v) {
                    dismissCard();
                }
            });
            card.addView(later);
        } else {
            Button done = new Button(this);
            done.setText(R.string.restore_done);
            done.setOnClickListener(new View.OnClickListener() {
                @Override
                public void onClick(View v) {
                    dismissCard();
                }
            });
            card.addView(done);
        }

        LinearLayout scrim = new LinearLayout(this);
        scrim.setOrientation(LinearLayout.VERTICAL);
        scrim.setGravity(Gravity.CENTER);
        scrim.setBackgroundColor(Color.parseColor("#CC1e1b4b"));
        scrim.setPadding(dp(18), dp(18), dp(18), dp(18));
        scrim.addView(card, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        scrim.setTag("restore");
        root.addView(scrim, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
    }

    private void dismissCard() {
        View v = root.findViewWithTag("restore");
        if (v != null) {
            root.removeView(v);
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode != PICK_PROGRESS || resultCode != RESULT_OK || data == null || data.getData() == null) {
            return;
        }
        final ProgressRestore.Result r;
        try {
            r = ProgressRestore.parse(ProgressRestore.readAll(this, data.getData()));
        } catch (Throwable t) {
            dismissCard();
            showRestoreCard(getString(R.string.restore_failed));
            return;
        }
        if (!r.ok()) {
            dismissCard();
            showRestoreCard(getString(R.string.restore_failed));
            return;
        }
        web.evaluateJavascript(ProgressRestore.script(r), new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String value) {
                dismissCard();
                web.reload();
                showRestoreCard(getString(R.string.restore_result, r.startedLectures));
            }
        });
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
        if (rel.endsWith("sw.js")) {
            // No service worker in the app: the files are already local, and a worker would only
            // risk serving the previous copy after an update.
            return new WebResourceResponse("text/javascript", "utf-8", 404, "Not Found",
                    new HashMap<String, String>(), new ByteArrayInputStream(new byte[0]));
        }
        try {
            boolean html = rel.endsWith(".html");
            InputStream in = open(rel);
            if (in == null) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found",
                        new HashMap<String, String>(), new ByteArrayInputStream(new byte[0]));
            }
            if (html) {
                String text = injector.inject(HtmlInjector.read(in));
                return new WebResourceResponse("text/html", "utf-8", 200, "OK",
                        new HashMap<String, String>(), new ByteArrayInputStream(text.getBytes("UTF-8")));
            }
            return new WebResourceResponse(mime(rel), null, 200, "OK",
                    new HashMap<String, String>(), in);
        } catch (Throwable t) {
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found",
                    new HashMap<String, String>(), new ByteArrayInputStream(new byte[0]));
        }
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
