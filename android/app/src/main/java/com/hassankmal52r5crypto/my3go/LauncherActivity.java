package com.hassankmal52r5crypto.my3go;

import android.app.Activity;
import android.content.ComponentName;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;

import androidx.browser.customtabs.CustomTabsCallback;
import androidx.browser.customtabs.CustomTabsClient;
import androidx.browser.customtabs.CustomTabsServiceConnection;
import androidx.browser.customtabs.CustomTabsSession;
import androidx.browser.trusted.TrustedWebActivityIntentBuilder;

/**
 * Opens the my-3go PWA in a Trusted Web Activity.
 *
 * The site stays the single source of truth: every deploy of the web app is live in the app on the
 * next launch, and the service worker keeps it working offline. The URL bar is hidden only when
 * https://hassankmal52r5-crypto.github.io/.well-known/assetlinks.json lists this package and the
 * signing certificate below.
 */
public final class LauncherActivity extends Activity {

    private static final String APP_URL = "https://hassankmal52r5-crypto.github.io/my-3go/";
    private static final int TOOLBAR_COLOR = 0xFF7C3AED;

    private boolean launched;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        String provider = null;
        try {
            provider = CustomTabsClient.getPackageName(this, null);
        } catch (Throwable ignored) {
            // fall through to the plain-view path below
        }
        if (provider == null) {
            launch(null);
            return;
        }
        boolean bound;
        try {
            bound = CustomTabsClient.bindCustomTabsService(this, provider, new CustomTabsServiceConnection() {
                @Override
                public void onCustomTabsServiceConnected(ComponentName name, CustomTabsClient client) {
                    CustomTabsSession session = null;
                    try {
                        client.warmup(0);
                        session = client.newSession(new CustomTabsCallback());
                    } catch (Throwable ignored) {
                        // launch without a session
                    }
                    launch(session);
                }

                @Override
                public void onServiceDisconnected(ComponentName name) {
                    launch(null);
                }
            });
        } catch (Throwable t) {
            bound = false;
        }
        if (!bound) {
            launch(null);
        }
    }

    private void launch(CustomTabsSession session) {
        if (launched) {
            return;
        }
        launched = true;
        Uri uri = Uri.parse(APP_URL);
        try {
            Intent intent = new TrustedWebActivityIntentBuilder(uri)
                    .setToolbarColor(TOOLBAR_COLOR)
                    .setNavigationBarColor(TOOLBAR_COLOR)
                    .build(session)
                    .getIntent();
            startActivity(intent);
        } catch (Throwable t) {
            startActivity(new Intent(Intent.ACTION_VIEW, uri));
        }
        finish();
    }
}
