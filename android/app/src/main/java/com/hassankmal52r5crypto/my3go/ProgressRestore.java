package com.hassankmal52r5crypto.my3go;

import android.content.Context;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.Iterator;

/**
 * Reads the file the site's own "تصدير التقدم" button writes and turns it back into the storage
 * entries the app needs. A WebView keeps its storage privately, so the browser's copy cannot simply
 * be read; the exported file is the bridge, and it holds every key exactly as it was stored.
 */
final class ProgressRestore {

    /** Key/value pairs ready to write into localStorage, plus a count for the confirmation. */
    static final class Result {
        JSONObject storage = new JSONObject();
        int startedLectures;
        int subjects;
        String error;

        boolean ok() {
            return error == null && storage.length() > 0;
        }
    }

    static String readAll(Context ctx, android.net.Uri uri) throws Exception {
        InputStream in = ctx.getContentResolver().openInputStream(uri);
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buf = new byte[16384];
        int n;
        while ((n = in.read(buf)) > 0) {
            out.write(buf, 0, n);
        }
        in.close();
        return new String(out.toByteArray(), "UTF-8");
    }

    static Result parse(String text) {
        Result r = new Result();
        try {
            JSONObject root = new JSONObject(text);
            if (!"progress-export".equals(root.optString("kind"))) {
                r.error = "not a my-3go progress file";
                return r;
            }
            JSONObject storage = root.optJSONObject("storage");
            if (storage != null) {
                Iterator<String> keys = storage.keys();
                while (keys.hasNext()) {
                    String k = keys.next();
                    if (!k.matches("^(?i)(my3go|clarkpos)[._].*")) {
                        continue;
                    }
                    Object v = storage.opt(k);
                    String s = (v instanceof String) ? (String) v : String.valueOf(v);
                    r.storage.put(k, s);
                }
            }
            org.json.JSONArray subjects = root.optJSONArray("subjects");
            if (subjects != null) {
                r.subjects = subjects.length();
                for (int i = 0; i < subjects.length(); i++) {
                    JSONObject subj = subjects.optJSONObject(i);
                    if (subj == null) {
                        continue;
                    }
                    org.json.JSONArray lectures = subj.optJSONArray("lectures");
                    if (lectures == null) {
                        continue;
                    }
                    for (int j = 0; j < lectures.length(); j++) {
                        JSONObject lec = lectures.optJSONObject(j);
                        if (lec != null && lec.optBoolean("started")) {
                            r.startedLectures++;
                        }
                    }
                }
            }
            if (r.storage.length() == 0) {
                r.error = "the file holds no my-3go progress";
            }
            return r;
        } catch (Throwable t) {
            r.error = "the file could not be read";
            return r;
        }
    }

    /** The script that writes the entries into the page's own localStorage. */
    static String script(Result r) {
        return "(function(m){var n=0;for(var k in m){try{localStorage.setItem(k,m[k]);n++;}catch(e){}}return n;})("
                + r.storage.toString() + ")";
    }
}
