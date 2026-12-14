/* lec/loader.js - fetches every lecture file the manifest lists, in parallel, and fills DATA.
   One lecture is one file (lec/<course>-<nn>.js); the list is lec/manifest.js, which the service
   worker always fetches from the network, so a lecture added to the list appears on the next open
   without a reload or a cache clear. Files are cached by the service worker, so this works offline
   after the first visit.

   index.html already seeded DATA from the manifest, so the counts on screen are right before this
   runs; this replaces each seed with the lecture's real content. Every fetch has its own timeout
   and one retry, so a slow file can never hold the whole app up. */
(function () {
  var man = window.__LEC_MANIFEST;

  /* Hold the mask until the lectures are in, but never longer than a few seconds. */
  var orig = (typeof window.jlReady === "function") ? window.jlReady : null;
  var applied = false, asked = false;
  function release() {
    if (applied) return;
    applied = true;
    try { if (typeof render === "function") render(); } catch (e) {}
    if (asked && orig) { try { orig(); } catch (e) {} }
  }
  if (orig) {
    window.jlReady = function () { asked = true; if (applied) { try { orig(); } catch (e) {} } };
    setTimeout(release, 6000);
  }

  function apply(lectures) {
    var D = (typeof DATA !== "undefined") ? DATA : null;
    if (!D) return;
    var n = 0, miss = [];
    for (var i = 0; i < lectures.length; i++) {
      var L = lectures[i], p = window.__LECQ && window.__LECQ[L.id];
      if (p) {
        /* A lecture file that leaves a list out (Radiobiology 5 ships without flash cards) used to
           take the whole tab down: the boss screen walks every lecture's flash cards. Every lecture
           gets all five lists, so a missing one is empty instead of a crash. */
        if (!p.sections) p.sections = [];
        if (!p.flash) p.flash = [];
        if (!p.quiz) p.quiz = [];
        if (!p.recall) p.recall = [];
        if (p.slides === undefined) p.slides = 0;
        D[L.id] = p; n++;
      } else { miss.push(L.id); }
    }
    window.__LEC_STATE = { loaded: n, missing: miss };
    if (miss.length) { try { console.warn("my-3go: lecture files missing: " + miss.join(", ")); } catch (e) {} }
  }

  function once(L) {
    return fetch(L.file + "?v=" + L.h, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error(L.file + " " + r.status);
      return r.text();
    }).then(function (t) {
      try { new Function(t)(); } catch (e) { try { console.warn("my-3go: bad lecture file " + L.file); } catch (e2) {} }
    });
  }
  function grab(L) {
    var timed = function (p) {
      return new Promise(function (res) {
        var done = false;
        var t = setTimeout(function () { if (!done) { done = true; res("timeout"); } }, 10000);
        p.then(function () { if (!done) { done = true; clearTimeout(t); res("ok"); } },
               function () { if (!done) { done = true; clearTimeout(t); res("fail"); } });
      });
    };
    return timed(once(L)).then(function (st) {
      if (st === "ok") return;
      return timed(once(L)); /* one retry, then give up on this file */
    });
  }

  if (!man || !man.lectures || !man.lectures.length) { release(); return; }
  /* index.html started these downloads from the head; if it did not, start them here. */
  var all;
  if (window.__LECLOAD) { all = window.__LECLOAD; }
  else { all = []; for (var i = 0; i < man.lectures.length; i++) all.push(grab(man.lectures[i])); }
  Promise.resolve(all).then(function () { apply(man.lectures); release(); }, function () { apply(man.lectures); release(); });
})();
