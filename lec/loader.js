/* lec/loader.js - fetches every lecture file the manifest lists, in parallel, and fills DATA.
   One lecture is one file (lec/<course>-<nn>.js); the list is lec/manifest.js, which the service
   worker always fetches from the network, so a lecture added to the list appears on the next open
   without a reload or a cache clear. Files are cached by the service worker, so this works offline
   after the first visit. The loading mask stays up until the lectures are in. */
(function () {
  var man = window.__LEC_MANIFEST;

  /* Hold the mask until the lectures are in: appextras.js asks for the reveal long before this
     finishes, and a half-filled app behind no mask is exactly what we do not want to show. */
  var orig = (typeof window.jlReady === "function") ? window.jlReady : null;
  var applied = false, asked = false;
  function release() {
    applied = true;
    try { if (typeof render === "function") render(); } catch (e) {}
    if (asked && orig) { try { orig(); } catch (e) {} }
  }
  if (orig) {
    window.jlReady = function () { asked = true; if (applied) { try { orig(); } catch (e) {} } };
    setTimeout(release, 8000); /* never leave the app behind the mask */
  }

  function apply(lectures) {
    var D = (typeof DATA !== "undefined") ? DATA : null;
    if (!D) return;
    var n = 0, miss = [];
    for (var i = 0; i < lectures.length; i++) {
      var L = lectures[i], p = window.__LECQ && window.__LECQ[L.id];
      if (p) { D[L.id] = p; n++; } else if (!D[L.id]) miss.push(L.id);
    }
    window.__LEC_STATE = { loaded: n, missing: miss };
    if (miss.length) { try { console.warn("my-3go: lecture files missing: " + miss.join(", ")); } catch (e) {} }
  }

  function grab(L) {
    return fetch(L.file + "?v=" + L.h, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error(L.file + " " + r.status);
      return r.text();
    }).then(function (t) {
      try { new Function(t)(); } catch (e) { try { console.warn("my-3go: bad lecture file " + L.file); } catch (e2) {} }
    }).catch(function () {});
  }

  if (!man || !man.lectures || !man.lectures.length) { release(); return; }
  var all = [];
  for (var i = 0; i < man.lectures.length; i++) all.push(grab(man.lectures[i]));
  Promise.all(all).then(function () { apply(man.lectures); release(); });
})();
