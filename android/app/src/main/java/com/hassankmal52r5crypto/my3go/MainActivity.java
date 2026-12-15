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
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.webkit.WebViewAssetLoader;
import androidx.webkit.WebViewClientCompat;

import java.io.ByteArrayInputStream;
import java.util.Collections;

/**
 * Runs the whole web app from inside the APK, so it works offline from the first launch.
 *
 * The site's files ship in assets/www. A downloaded newer copy lives in the app's own storage and
 * takes over only when the user taps the bar, or on the next cold start. The page is served from
 * https://appassets.androidplatform.net/... so that it keeps a normal secure origin (fetch, storage
 * and relative paths behave exactly as on the web).
 */
public final class MainActivity extends Activity {

    private static final String ORIGIN = "https://appassets.androidplatform.net/";

    private WebView web;
    private TextView bar;
    private UpdateManager updates;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        updates = new UpdateManager(this);
        updates.applyPendingIfAny();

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

        FrameLayout root = new FrameLayout(this);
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

        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .addPathHandler("/files/", new WebViewAssetLoader.InternalStoragePathHandler(this, getFilesDir()))
                .build();

        web.setWebViewClient(new WebViewClientCompat() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                String path = request.getUrl().getPath();
                if (path != null && path.endsWith("/sw.js")) {
                    // No service worker inside the app: the files are already local, and a worker
                    // would only risk serving the previous copy after an update.
                    return new WebResourceResponse("text/javascript", "utf-8", 404, "Not Found",
                            Collections.<String, String>emptyMap(), new ByteArrayInputStream(new byte[0]));
                }
                return loader.shouldInterceptRequest(request.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                String host = u.getHost();
                if (host != null && host.equals("appassets.androidplatform.net")) {
                    return false;
                }
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, u));
                } catch (Throwable ignored) {
                    // nothing to open it with
                }
                return true;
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
        web.loadUrl(ORIGIN + updates.activeBase() + "/www/index.html");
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
