package com.hassankmal52r5crypto.my3go;

import android.app.Application;

import org.json.JSONObject;
import org.junit.After;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.annotation.Config;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.ServerSocket;
import java.net.Socket;
import java.security.MessageDigest;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;

import static org.junit.Assert.*;

/** The four failure paths, driven with real files and a real HTTP server rather than argued about. */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = 33)
public class UpdateManagerTest {

    private ServerSocket server;
    private Thread serverThread;
    private final Map<String, byte[]> files = new HashMap<>();
    private final Map<String, Integer> status = new HashMap<>();
    private Application app;
    private File root;

    @Before
    public void setUp() throws Exception {
        app = RuntimeEnvironment.getApplication();
        root = app.getFilesDir();
        server = new ServerSocket(0, 8, java.net.InetAddress.getByName("127.0.0.1"));
        serverThread = new Thread(new Runnable() {
            @Override public void run() {
                while (!server.isClosed()) {
                    Socket sock = null;
                    try {
                        sock = server.accept();
                        InputStream in = sock.getInputStream();
                        StringBuilder head = new StringBuilder();
                        int c;
                        while ((c = in.read()) != -1) {
                            head.append((char) c);
                            if (head.length() > 4 && head.substring(head.length() - 4).equals("\r\n\r\n")) break;
                        }
                        String first = head.toString().split("\r\n")[0];
                        String path = first.split(" ")[1].substring(1);
                        Integer st = status.get(path);
                        byte[] body = files.get(path);
                        OutputStream os = sock.getOutputStream();
                        if (st != null && st != 200) {
                            os.write(("HTTP/1.1 " + st + " X\r\nContent-Length: 0\r\nConnection: close\r\n\r\n").getBytes("UTF-8"));
                        } else if (body == null) {
                            os.write("HTTP/1.1 404 X\r\nContent-Length: 0\r\nConnection: close\r\n\r\n".getBytes("UTF-8"));
                        } else {
                            os.write(("HTTP/1.1 200 OK\r\nContent-Length: " + body.length + "\r\nConnection: close\r\n\r\n").getBytes("UTF-8"));
                            os.write(body);
                        }
                        os.flush();
                    } catch (Throwable ignored) {
                    } finally {
                        try { if (sock != null) sock.close(); } catch (Throwable ignored) { }
                    }
                }
            }
        });
        serverThread.setDaemon(true);
        serverThread.start();
        UpdateManager.baseOverride = "http://127.0.0.1:" + server.getLocalPort() + "/";
    }

    @After
    public void tearDown() {
        try { server.close(); } catch (Throwable ignored) { }
        UpdateManager.baseOverride = null;
        UpdateManager.stageOverride = null;
    }

    // ---------- helpers ----------

    private static String sha1(byte[] b) throws Exception {
        MessageDigest md = MessageDigest.getInstance("SHA-1");
        byte[] d = md.digest(b);
        StringBuilder sb = new StringBuilder();
        for (byte x : d) sb.append(String.format("%02x", x));
        return sb.toString();
    }

    private void write(File dir, String rel, String text) throws Exception {
        File f = new File(dir, rel);
        File p = f.getParentFile();
        if (p != null && !p.isDirectory()) p.mkdirs();
        FileOutputStream out = new FileOutputStream(f);
        out.write(text.getBytes("UTF-8"));
        out.close();
    }

    /** a live copy on disk, as a phone that has already updated once would have */
    private void liveCopy(String build) throws Exception {
        File www = new File(root, "www");
        write(www, "index.html", "<html><body>live " + build + "</body></html>");
        write(www, "MANIFEST.json", "{\"build\":\"" + build + "\",\"files\":{\"index.html\":{\"sha1\":\"x\"}}}");
        app.getSharedPreferences("updater", 0).edit()
                .putString("active_build", build).putBoolean("active_files", true).apply();
    }

    /** the site: a newer build whose manifest describes the files it serves */
    private void site(String build, Map<String, byte[]> served) throws Exception {
        JSONObject m = new JSONObject();
        m.put("build", build);
        JSONObject fs = new JSONObject();
        for (Map.Entry<String, byte[]> e : served.entrySet()) {
            JSONObject one = new JSONObject();
            one.put("sha1", sha1(e.getValue()));
            one.put("bytes", e.getValue().length);
            fs.put(e.getKey(), one);
            files.put(e.getKey(), e.getValue());
        }
        m.put("files", fs);
        files.put("build.json", ("{\"build\":\"" + build + "\"}").getBytes("UTF-8"));
        files.put("manifest.json", m.toString().getBytes("UTF-8"));
    }

    private int runCheck(final UpdateManager um) throws Exception {
        final CountDownLatch done = new CountDownLatch(1);
        final int[] state = {99};
        um.checkInBackground(new UpdateManager.Listener() {
            @Override public void onState(int s, int progress, String reason) {
                if (s != UpdateManager.STATE_DOWNLOADING) { state[0] = s; done.countDown(); }
            }
        });
        // The check reports from its own thread through a Handler on the main looper. Robolectric
        // does not run that looper by itself, so pump it while we wait or the callback never lands.
        long deadline = System.currentTimeMillis() + 20000;
        while (done.getCount() > 0 && System.currentTimeMillis() < deadline) {
            org.robolectric.Shadows.shadowOf(android.os.Looper.getMainLooper()).idle();
            done.await(50, TimeUnit.MILLISECONDS);
        }
        assertTrue("the check never finished", done.getCount() == 0);
        return state[0];
    }

    // ---------- the four cases ----------

    @Test
    public void interruptedDownloadThrowsTheStageAwayAndLeavesTheLiveCopyAlone() throws Exception {
        liveCopy("2027-01-01T1000");
        Map<String, byte[]> served = new HashMap<>();
        served.put("lec/np-01.js", "new lecture".getBytes("UTF-8"));
        served.put("lec/np-02.js", "another".getBytes("UTF-8"));
        site("2027-01-01T1100", served);
        status.put("lec/np-02.js", 500);          // the second file never arrives

        int state = runCheck(new UpdateManager(app));

        assertEquals("a failed download must report failed", UpdateManager.STATE_FAILED, state);
        assertFalse("the stage must be gone", new File(root, "www_next").exists());
        assertTrue("the live copy must be untouched",
                readText(new File(root, "www/index.html")).contains("live 2027-01-01T1000"));
        assertEquals("no pending build may be recorded", "",
                app.getSharedPreferences("updater", 0).getString("pending_build", ""));
    }

    @Test
    public void aWrongHashDiscardsTheStageBeforeAnySwap() throws Exception {
        liveCopy("2027-01-01T1000");
        Map<String, byte[]> served = new HashMap<>();
        served.put("lec/np-01.js", "the promised bytes".getBytes("UTF-8"));
        site("2027-01-01T1100", served);
        files.put("lec/np-01.js", "different bytes".getBytes("UTF-8"));   // server lies

        int state = runCheck(new UpdateManager(app));

        assertEquals(UpdateManager.STATE_FAILED, state);
        assertFalse("the stage must be gone", new File(root, "www_next").exists());
        assertTrue(readText(new File(root, "www/index.html")).contains("live 2027-01-01T1000"));
        assertFalse("the new build must not have been adopted",
                "2027-01-01T1100".equals(app.getSharedPreferences("updater", 0).getString("active_build", "")));
    }

    @Test
    public void noStorageRefusesTheUpdateAndKeepsThePreviousCopy() throws Exception {
        liveCopy("2027-01-01T1000");
        Map<String, byte[]> served = new HashMap<>();
        served.put("lec/np-01.js", "new".getBytes("UTF-8"));
        site("2027-01-01T1100", served);
        File full = new File(root, "full");
        assertTrue(full.mkdirs());
        assertTrue("could not make the parent read-only", full.setWritable(false));
        UpdateManager.stageOverride = new File(full, "www_next");   // cannot be created

        int state = runCheck(new UpdateManager(app));

        assertEquals(UpdateManager.STATE_FAILED, state);
        assertTrue(readText(new File(root, "www/index.html")).contains("live 2027-01-01T1000"));
        assertFalse(new File(root, "www_next").exists());
        full.setWritable(true);
    }

    @Test
    public void twoUnprovenStartsPutThePreviousCopyBack() throws Exception {
        // the copy that is live is the new one and it never drew; the previous one is beside it
        File www = new File(root, "www");
        write(www, "index.html", "<html><body>broken new copy</body></html>");
        write(www, "MANIFEST.json", "{\"build\":\"2027-01-01T1100\",\"files\":{}}");
        File prev = new File(root, "www_prev");
        write(prev, "index.html", "<html><body>good previous copy</body></html>");
        write(prev, "MANIFEST.json", "{\"build\":\"2027-01-01T1000\",\"files\":{}}");
        app.getSharedPreferences("updater", 0).edit()
                .putString("active_build", "2027-01-01T1100")
                .putBoolean("active_files", true)
                .putString("probe_build", "2027-01-01T1100")
                .putInt("launch_tries", 2).apply();

        UpdateManager um = new UpdateManager(app);
        boolean rolled = um.rollbackIfNeeded();

        assertTrue("the rollback must fire", rolled);
        assertTrue("the previous copy must be live again",
                readText(new File(root, "www/index.html")).contains("good previous copy"));
        assertEquals("the active build must go back with it", "2027-01-01T1000",
                app.getSharedPreferences("updater", 0).getString("active_build", ""));
        assertFalse("the previous copy is consumed by the rollback", new File(root, "www_prev").exists());
    }

    private static String readText(File f) throws Exception {
        java.io.ByteArrayOutputStream out = new java.io.ByteArrayOutputStream();
        java.io.FileInputStream in = new java.io.FileInputStream(f);
        byte[] buf = new byte[4096];
        int n;
        while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
        in.close();
        return new String(out.toByteArray(), "UTF-8");
    }
}
