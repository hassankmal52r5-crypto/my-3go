/* lec/loader.js - waits for the lecture files the page already started downloading, merges each one
   into DATA the moment it lands, and releases the loading mask.

   One lecture is one file (lec/<course>-<nn>.js); the list is lec/manifest.js, which the service
   worker always fetches from the network, so a lecture added to the list appears on the next open
   without a reload or a cache clear.

   Two things changed after a live report that a lecture could sit on the "loading" card for good:
   - window.__LECLOAD is now set synchronously by the page (inside the purge chain), so this file
     never starts a second download of the same 67 files; before, it often ran before that promise
     existed and fetched everything again, doubling the load on a phone.
   - every file that arrives is merged through window.__lecOne, which swaps it into DATA and redraws
     the lecture if it is the open one. Before, DATA was filled once, at the end, and any file that
     landed after that moment (a slow file, a retried file) was dropped: the lecture stayed on the
     card and the "refresh" button only repainted the same empty record. */
(function () {
  var man = window.__LEC_MANIFEST;
  var orig = (typeof window.jlReady === "function") ? window.jlReady : null;
  var applied = false, asked = false;

  function applyAll() {
    if (!man || !man.lectures) return;
    var i, missing = [];
    for (i = 0; i < man.lectures.length; i++) {
      try { if (window.__lecOne) window.__lecOne(man.lectures[i]); } catch (e) {}
    }
    for (i = 0; i < man.lectures.length; i++) {
      if (!(window.__LECQ && window.__LECQ[man.lectures[i].id])) missing.push(man.lectures[i].id);
    }
    window.__LEC_STATE = { loaded: man.lectures.length - missing.length, missing: missing };
  }

  function release() {
    if (applied) return;
    applied = true;
    applyAll();
    try { if (typeof render === "function") render(); } catch (e) {}
    if (asked && orig) { try { orig(); } catch (e) {} }
  }

  /* Hold the mask until the lectures are in, but never longer than a few seconds. */
  if (orig) {
    window.jlReady = function () { asked = true; if (applied) { try { orig(); } catch (e) {} } };
    setTimeout(release, 6000);
  }

  if (!man || !man.lectures || !man.lectures.length) { release(); return; }

  var all = window.__LECLOAD;
  if (!all) {
    /* The page did not start the downloads (an older shell): do it here, one file at a time. */
    all = [];
    for (var k = 0; k < man.lectures.length; k++) {
      (function (L) {
        all.push(fetch(L.file + "?v=" + L.h, { cache: "no-cache" })
          .then(function (r) { return r && r.ok ? r.text() : ""; })
          .then(function (t) {
            if (t) { try { new Function(t)(); } catch (e) {} }
            try { if (window.__lecOne) window.__lecOne(L); } catch (e) {}
            return !!t;
          })
          .catch(function () { return false; })
          .then(function (ok) {
            /* same reason as the page's own loader: a refused fetch is not a missing file */
            if (ok || (window.__LECQ && window.__LECQ[L.id])) return;
            return new Promise(function (res) {
              var sc = document.createElement("script");
              sc.src = L.file + "?v=" + L.h; sc.async = true;
              sc.onload = function () { try { if (window.__lecOne) window.__lecOne(L); } catch (e) {} res(); };
              sc.onerror = function () { res(); };
              (document.head || document.documentElement).appendChild(sc);
            });
          })
          .catch(function () {}));
      })(man.lectures[k]);
    }
  }
  Promise.resolve(all).then(release, release);
})();
