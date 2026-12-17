package com.hassankmal52r5crypto.my3go;

import android.content.Context;
import android.net.Uri;
import android.webkit.WebResourceResponse;



import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.annotation.Config;

import java.io.InputStream;
import java.lang.reflect.Method;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertTrue;

/**
 * The app serves every lecture out of its own package: serve() answers /my-3go/lec/<file>.js from
 * the APK. If that lookup misses, the page gets a 404 and says the lecture is not on the device,
 * which is exactly what a phone showed offline. So this reads the real packaged assets, the same
 * way serve() does, and checks every lecture the manifest lists.
 */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = 33)
public class OfflineAssetsTest {

    private static final String ORIGIN = "https://hassankmal52r5-crypto.github.io/my-3go/";

    private List<String> manifestFiles(Context ctx) throws Exception {
        String man = readAll(ctx.getAssets().open("www/lec/manifest.js"));
        List<String> files = new ArrayList<>();
        Matcher m = Pattern.compile("\"file\"\\s*:\\s*\"([^\"]+)\"").matcher(man);
        while (m.find()) files.add(m.group(1));
        return files;
    }

    private static String readAll(InputStream in) throws Exception {
        java.io.ByteArrayOutputStream b = new java.io.ByteArrayOutputStream();
        byte[] buf = new byte[8192];
        int n;
        while ((n = in.read(buf)) > 0) b.write(buf, 0, n);
        in.close();
        return new String(b.toByteArray(), "UTF-8");
    }

    @Test
    public void everyLectureFileInTheManifestIsInsideThePackage() throws Exception {
        Context ctx = org.robolectric.RuntimeEnvironment.getApplication();
        List<String> files = manifestFiles(ctx);
        assertTrue("manifest lists lectures", files.size() >= 54);
        List<String> missing = new ArrayList<>();
        for (String f : files) {
            try (InputStream in = ctx.getAssets().open("www/" + f)) {
                if (in == null || in.read() < 0) missing.add(f);
            } catch (Throwable t) {
                missing.add(f);
            }
        }
        assertEquals("lecture files missing from the package: " + missing, 0, missing.size());
    }

    @Test
    public void serveAnswersALectureFromThePackageWithBytes() throws Exception {
        MainActivity a = Robolectric.buildActivity(MainActivity.class).setup().get();
        Method serve = MainActivity.class.getDeclaredMethod("serve", Uri.class);
        serve.setAccessible(true);
        Context ctx = org.robolectric.RuntimeEnvironment.getApplication();
        List<String> files = manifestFiles(ctx);
        List<String> bad = new ArrayList<>();
        for (String f : files) {
            WebResourceResponse r = (WebResourceResponse) serve.invoke(a, Uri.parse(ORIGIN + f + "?v=deadbe"));
            if (r == null) { bad.add(f + ":null"); continue; }
            if (r.getStatusCode() != 200) { bad.add(f + ":" + r.getStatusCode()); continue; }
            InputStream in = r.getData();
            if (in == null || in.read() < 0) { bad.add(f + ":empty"); }
        }
        assertEquals("lectures serve() could not answer: " + bad, 0, bad.size());
    }

    @Test
    public void serveAnswersTheShellAndTheScriptsThePageAsksFor() throws Exception {
        MainActivity a = Robolectric.buildActivity(MainActivity.class).setup().get();
        Method serve = MainActivity.class.getDeclaredMethod("serve", Uri.class);
        serve.setAccessible(true);
        String[] paths = {"index.html", "lec/manifest.js", "lec/loader.js", "figs.js", "extra.js", "tables.js"};
        for (String p : paths) {
            WebResourceResponse r = (WebResourceResponse) serve.invoke(a, Uri.parse(ORIGIN + p));
            assertNotNull(p + " answered", r);
            assertEquals(p + " status", 200, r.getStatusCode());
            assertNotNull(p + " body", r.getData());
            assertTrue(p + " has bytes", r.getData().read() >= 0);
        }
    }
}
