package com.hassankmal52r5crypto.my3go;

import android.content.Context;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;

/**
 * Applies the same HTML additions the site's service worker makes before it hands a page to the
 * browser. The app has no service worker (the files are already local), so without this the pages
 * arrive without the figure, table and tap scripts the worker adds, and the drawn figures are not
 * tappable. The fragments are lifted from the site's own sw.js at build time so they stay in step.
 */
final class HtmlInjector {

    private static final String SEP = "\n----FRAG----\n";

    private final String[] frag;

    HtmlInjector(Context ctx) {
        String raw = "";
        try {
            raw = read(ctx.getAssets().open("inject.txt"));
        } catch (Throwable ignored) {
        }
        frag = raw.split(SEP, -1);
    }

    String inject(String html) {
        if (html == null || frag.length < 8) {
            return html;
        }
        String mask = frag[0], tag = frag[1], credit = frag[2], fixStyle = frag[3],
                genTag = frag[4], tapTag = frag[5], natTag = frag[6], summTag = frag[7];

        if (!html.contains("jl-mask-css")) {
            html = afterHead(html, mask);
        }
        if (!html.contains("figs2.js")) {
            html = beforeBodyEnd(html, tag);
        }
        if (!html.contains("summ.js")) {
            html = beforeBodyEnd(html, summTag);
        }
        if (!html.contains("hk-credit")) {
            html = beforeBodyEnd(html, credit);
        }
        html = html.replace("${navigator.onLine?'online':'offline'}", "${navigator.onLine?'':'offline'}")
                   .replace("el.textContent=on?\"online\":\"offline\"", "el.textContent=on?\"\":\"offline\"");
        if (!html.contains("figs_gen1.js")) {
            if (html.contains("clark_figs.js")) {
                html = afterScript(html, "clark_figs.js", fixStyle + genTag);
            } else {
                html = beforeBodyEnd(html, fixStyle + genTag);
            }
        }
        if (!html.contains("tables.js") && html.contains("figs_gen33.js")) {
            html = afterScript(html, "figs_gen33.js", "<script src=\"tables.js?v=3\" defer></script>");
        }
        if (!html.contains("tap.js") && html.contains("tables.js")) {
            html = afterScript(html, "tables.js", tapTag);
        }
        if (!html.contains("notes-unified.js?v=33")) {
            html = beforeBodyEnd(html, natTag);
        }
        return html;
    }

    private static String afterHead(String html, String add) {
        int i = html.indexOf("<head");
        if (i < 0) {
            return add + html;
        }
        int j = html.indexOf('>', i);
        return j < 0 ? html : html.substring(0, j + 1) + add + html.substring(j + 1);
    }

    private static String beforeBodyEnd(String html, String add) {
        int i = html.lastIndexOf("</body>");
        return i < 0 ? html + add : html.substring(0, i) + add + html.substring(i);
    }

    private static String afterScript(String html, String marker, String add) {
        int i = html.indexOf(marker);
        if (i < 0) {
            return html;
        }
        int j = html.indexOf("</script>", i);
        if (j < 0) {
            return html;
        }
        int end = j + "</script>".length();
        return html.substring(0, end) + add + html.substring(end);
    }

    static String read(InputStream in) throws Exception {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buf = new byte[16384];
        int n;
        while ((n = in.read(buf)) > 0) {
            out.write(buf, 0, n);
        }
        in.close();
        return new String(out.toByteArray(), "UTF-8");
    }
}
