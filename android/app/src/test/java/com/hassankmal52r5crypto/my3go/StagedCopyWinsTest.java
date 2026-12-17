package com.hassankmal52r5crypto.my3go;

import android.content.Context;
import android.net.Uri;
import android.webkit.WebResourceResponse;

import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.annotation.Config;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.lang.reflect.Method;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertTrue;

/**
 * The app can serve from two places: the copy inside the APK, and the copy an update has staged on
 * the device. This proves which one the page actually receives, by changing a byte in the staged
 * copy and reading the response, rather than by reading the names of the methods.
 *
 * It also pins the order the two are consulted in: the staged copy answers first, and a file the
 * staged copy does not have still comes from the package. That is the behaviour an update depends
 * on - if it were the other way round, an update would look like it worked and the page would keep
 * showing the old bytes.
 */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = 33)
public class StagedCopyWinsTest {

    private static final String ORIGIN = "https://hassankmal52r5-crypto.github.io/my-3go/";

    private static String readAll(InputStream in) throws Exception {
        ByteArrayOutputStream b = new ByteArrayOutputStream();
        byte[] buf = new byte[8192];
        int n;
        while ((n = in.read(buf)) > 0) b.write(buf, 0, n);
        return new String(b.toByteArray(), "UTF-8");
    }

    private static String body(MainActivity a, Method serve, String rel) throws Exception {
        WebResourceResponse r = (WebResourceResponse) serve.invoke(a, Uri.parse(ORIGIN + rel));
        assertNotNull(rel + " answered", r);
        assertEquals(rel + " status", 200, r.getStatusCode());
        assertNotNull(rel + " body", r.getData());
        return readAll(r.getData());
    }

    @Test
    public void thePageReceivesTheStagedByteNotTheBundledOne() throws Exception {
        MainActivity a = Robolectric.buildActivity(MainActivity.class).setup().get();
        Context ctx = org.robolectric.RuntimeEnvironment.getApplication();
        Method serve = MainActivity.class.getDeclaredMethod("serve", Uri.class);
        serve.setAccessible(true);

        // before any update: the package answers
        String bundled = body(a, serve, "index.html");
        assertTrue("the bundled shell has content", bundled.length() > 1024);
        assertTrue("nothing staged yet", !bundled.contains("STAGED-BY-THIS-TEST"));

        // stage a copy of our own, with one line that only the staged copy can contain
        File www = new File(ctx.getFilesDir(), "www");
        assertTrue("staged dir", www.isDirectory() || www.mkdirs());
        File stagedIndex = new File(www, "index.html");
        try (FileOutputStream out = new FileOutputStream(stagedIndex)) {
            out.write(bundled.replace("</body>", "<div id=\"STAGED-BY-THIS-TEST\"></div></body>").getBytes("UTF-8"));
        }
        // a file that exists only in the staged copy, to prove a per-file read as well as a document
        File stagedOnly = new File(www, "lec/zz-staged-only.js");
        assertTrue("lec dir", stagedOnly.getParentFile().isDirectory() || stagedOnly.getParentFile().mkdirs());
        try (FileOutputStream out = new FileOutputStream(stagedOnly)) {
            out.write("window.__STAGED_ONLY=1;".getBytes("UTF-8"));
        }
        // and let the app believe that copy is the live one, exactly as activate() leaves it
        ctx.getSharedPreferences("updater", Context.MODE_PRIVATE).edit()
                .putBoolean("active_files", true)
                .putString("active_build", "test")
                .apply();

        String servedNow = body(a, serve, "index.html");
        assertTrue("the page receives the staged shell, not the bundled one",
                servedNow.contains("STAGED-BY-THIS-TEST"));

        String stagedLecture = body(a, serve, "lec/zz-staged-only.js");
        assertEquals("a file that only the staged copy has is read from the staged copy",
                "window.__STAGED_ONLY=1;", stagedLecture.trim());

        // the fallback: a file the staged copy does not carry still comes from the package
        String fromPackage = body(a, serve, "lec/loader.js");
        assertTrue("a file the staged copy lacks still comes from the package", fromPackage.length() > 100);
    }
}
