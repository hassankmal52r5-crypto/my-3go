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

    /* The buzz, injected by the app and not read from the page. The app serves whichever copy of
       index.html is newest on the phone, and a copy the updater staged before the bridge existed
       calls navigator.vibrate and nothing else: on this WebView that request never reaches the
       motor. Injecting the buzz here means it does not depend on which page build wins - the app's
       own code puts it in front of every document it serves.
       - asks My3goHaptic (the Vibrator, with the permission) first,
       - keeps the Vibration API as the fallback,
       - and buzzes the misbaha gate's own tap even if the page never asks for a buzz at all. */
    private static final String BUZZ =
        "<script id=\"m3go-buzz-native\">(function(){"
      + "if(window.__m3goBuzzInjected)return;window.__m3goBuzzInjected=1;"
      + "var orig=null;try{orig=navigator.vibrate?navigator.vibrate.bind(navigator):null}catch(e){}"
      + "var last=0;"
      + "function buzz(p){var t=Date.now(),wave=Array.isArray(p);"
      + "if(!wave&&t-last<60)return;last=t;"
      + "var b=null;try{b=window.My3goHaptic||null}catch(e){}"
      + "if(b&&b.vibrate){try{b.vibrate(wave?p.join(\",\"):String(p));return}catch(e){}}"
      + "if(orig){try{orig(p)}catch(e){}}}"
      + "if(!window.__m3goBuzz)window.__m3goBuzz=buzz;"
      + "try{navigator.vibrate=function(p){buzz(p);return true}}catch(e){}"
      + "function up(){var g=document.getElementById(\"boot\");if(!g||window.__bootDone)return false;"
      + "try{var s=getComputedStyle(g);if(s.display===\"none\"||s.visibility===\"hidden\"||s.opacity===\"0\")return false}catch(e){}return true}"
      + "function tap(){if(!up())return;if(window.__m3goBuzz&&window.__m3goBuzz!==buzz)return;"
      + "setTimeout(function(){if(Date.now()-last>120)buzz(18)},0)}"
      + "document.addEventListener(\"touchstart\",tap,{capture:true,passive:true});"
      + "document.addEventListener(\"mousedown\",tap,true);"
      + "document.addEventListener(\"click\",tap,true);"
      + "})();</script>";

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
        if (html == null) {
            return html;
        }
        /* Before the fragment check: the buzz is not one of the site's fragments and must go in
           even if inject.txt is missing or short. */
        if (!html.contains("m3go-buzz-native")) {
            html = beforeHeadEnd(html, BUZZ);
        }
        if (frag.length < 8) {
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

    private static String beforeHeadEnd(String html, String add) {
        int i = html.indexOf("</head>");
        return i < 0 ? add + html : html.substring(0, i) + add + html.substring(i);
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
