/* figload.js - a lecture's figure pack arrives when the lecture is opened, not at page load.

   The packs are no longer script tags in the page: lec/manifest.js lists, per lecture, the
   packs that carry its figures, and this file fetches them the moment the lecture is opened,
   in parallel with everything else that lecture needs. Three rules it keeps:

   - idempotent: a pack is fetched once. Tapping the same lecture again, or opening it while
     its pack is still in flight, starts nothing new.
   - never in the way: the lecture's text paints first. A figure is filled in when its pack
     lands, by the app's own hydrate().
   - nothing is cancelled: a second lecture opened while the first pack is in flight leaves the
     first fetch alone; it finishes and caches, which costs nothing and helps next time.

   A card whose figure has not arrived is never a broken-image icon and never a silent blank:
   it is an empty slot at the figure's own aspect ratio, which fills when the pack lands. Three
   states, not two. While a pack is still arriving the slot breathes and says nothing - a slow
   phone is not a broken lecture, and a "did not load" that appears while the bytes are still
   coming is a lie the reader cannot check. The message and its retry appear only when a pack
   script actually errored, or when every pack has settled and the key is still not in FIGDATA.
   Both clear themselves the moment the value arrives. */
(function () {
  var STATE = {};          // pack -> "loading" | "done" | "fail"
  var AUTOTRY = {};        // pack/lecture -> how many times a failure has been retried on its own
  /* A pack the page already put in the DOM as a script tag - the injected gen tags do this at
     launch - has already been fetched and executed by the browser. Loading it again is a second
     fetch and a second execution of the same bytes for nothing. No scan, no extra read: the tag
     itself is the evidence. */
  function alreadyInPage(name) {
    try {
      var list = document.getElementsByTagName('script');
      for (var i = 0; i < list.length; i++) {
        var src = list[i].getAttribute('src') || '';
        if (src.indexOf(name) === 0) return true;
      }
    } catch (e) {}
    return false;
  }
  var START = {};          // lecture -> when its first pack was asked for
  var BUST = 0;            // retry counter, so a retry is a different URL

  var CSS = ''
    + '.figslotbox{display:block;flex:0 0 100%;width:100%;border-radius:10px;border:1px dashed #d6cee9;'
    + 'background:linear-gradient(180deg,#f7f5fc,#ece8f6);margin:0 0 2px}'
    + '.pic.figfailed .figslotbox{background:#fdf6f1;border-color:#e8cdb9}'
    + '.figmsg{display:flex;flex:0 0 100%;align-items:center;justify-content:center;gap:10px;margin:8px 0 2px;padding:9px 12px;'
    + 'border-radius:10px;background:#fdf3ec;border:1px solid #f0d8c6;color:#8a4b22;font-size:12.5px;'
    + 'font-weight:700;line-height:1.5;direction:rtl;text-align:right}'
    + '.figmsg button{border:0;background:#8a4b22;color:#fff;border-radius:99px;padding:6px 13px;'
    + 'font:inherit;font-weight:800;cursor:pointer;touch-action:manipulation}'
    /* a pack that is still arriving is not a failure: the slot itself breathes, no words, no
       button, nothing to act on. Only a script that errored, or a key absent once every pack has
       settled, gets the message and the retry. */
    + '.pic.figwait .figslotbox{animation:figpulse 1.5s ease-in-out infinite}'
    + '@keyframes figpulse{0%,100%{opacity:.5}50%{opacity:1}}'
    + '@media (prefers-reduced-motion: reduce){.pic.figwait .figslotbox{animation:none}}';

  function style() {
    try {
      if (document.getElementById('figload-css')) return;
      var s = document.createElement('style');
      s.id = 'figload-css';
      s.textContent = CSS;
      (document.head || document.documentElement).appendChild(s);
    } catch (e) {}
  }

  function lectures() {
    try { return (window.__LEC_MANIFEST && window.__LEC_MANIFEST.lectures) || []; } catch (e) { return []; }
  }
  function packsFor(lid) {
    var L = lectures();
    for (var i = 0; i < L.length; i++) if (L[i].id === lid) return L[i].packs || [];
    return [];
  }
  function stamp() {
    try { return (window.__LEC_MANIFEST && window.__LEC_MANIFEST.build) || ""; } catch (e) { return ""; }
  }
  function openLec() {
    try { return cur; } catch (e) { return null; }
  }

  function load(name) {
    if (STATE[name]) return STATE[name];
    STATE[name] = 'loading';
    var s = document.createElement('script');
    s.async = true;
    var v = stamp();
    s.src = name + (v ? '?v=' + v : '') + (BUST ? '&r=' + BUST : '');
    s.onload = function () { STATE[name] = 'done'; try { hydrate(); } catch (e) {}
      /* a code card can only be built once the file that draws it has arrived; ask for the swap
         here, on the load event, rather than on a timer that may fire before or after the render */
      try { if (window.__upgradeCodeCards) window.__upgradeCodeCards(); } catch (e) {}
      paint(); };
    s.onerror = function () { STATE[name] = 'fail'; paint();
      /* a pack that errors once must not stay failed for the whole session: on a phone busy with
         an update the first fetch often loses. Three silent tries, then the manual button. */
      AUTOTRY[name] = (AUTOTRY[name] || 0) + 1;
      if (AUTOTRY[name] > 3) return;
      var wait = AUTOTRY[name] === 1 ? 1500 : (AUTOTRY[name] === 2 ? 5000 : 12000);
      setTimeout(function () {
        if (STATE[name] !== 'fail') return;
        delete STATE[name];
        BUST++;                      /* a retry must be a different URL */
        try { load(name); } catch (e) {}
        paint();
      }, wait);
    };
    (document.head || document.documentElement).appendChild(s);
    return 'loading';
  }

  /* A lecture's figures are not all payloads. A code card - a figure drawn by a renderer
     rather than stored as an image - ships as a plain script that defines no FIGDATA keys,
     so it cannot ride in the packs list: rechunk_packs.py rebuilds that list from FIGDATA
     and would drop the file. It rides in "scripts" instead, fetched here, same moment. */
  function scriptsFor(lid) {
    var L = lectures();
    for (var i = 0; i < L.length; i++) if (L[i].id === lid) return L[i].scripts || [];
    return [];
  }
  function ensure(lid) {
    if (!lid) return [];
    var ps = packsFor(lid);
    var sc = scriptsFor(lid);
    if (!ps.length && !sc.length) return [];
    if (!START[lid]) START[lid] = Date.now();
    var all = ps.concat(sc);
    for (var k = 0; k < all.length; k++) {
      (function (name) {
        /* already in memory (the injected gen tags load these at launch): no fetch, no re-run */
        if (alreadyInPage(name)) { STATE[name] = 'done'; try { hydrate(); } catch (e) {} paint(); return; }
        load(name);
      })(all[k]);
    }
    return all;
  }

  function clearFail(pic) {
    if (!pic) return;
    pic.classList.remove('figwait');
    if (!pic.classList.contains('figfailed')) return;
    pic.classList.remove('figfailed');
    var m = pic.querySelector('.figmsg');
    if (m) m.parentNode.removeChild(m);
  }

  /* still arriving: quiet, no text, no retry - just the slot saying it is not idle */
  function markWait(pic) {
    if (!pic || pic.classList.contains('figfailed') || pic.classList.contains('figwait')) return;
    pic.classList.add('figwait');
  }

  function markFail(pic, lid) {
    if (!pic || pic.classList.contains('figfailed')) return;
    pic.classList.remove('figwait');
    pic.classList.add('figfailed');
    var m = document.createElement('div');
    m.className = 'figmsg';
    m.innerHTML = '<span>الشكل مش محمّل</span>';
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = 'حاول تاني';
    b.onclick = function (ev) {
      if (ev && ev.stopPropagation) ev.stopPropagation();
      retry(lid);
    };
    m.appendChild(b);
    pic.appendChild(m);
  }

  function retry(lid) {
    if (!lid) return;
    BUST++;
    var ps = packsFor(lid);
    for (var i = 0; i < ps.length; i++) delete STATE[ps[i]];
    START[lid] = Date.now();
    var nodes = document.querySelectorAll('.pic.figfailed');
    for (var j = 0; j < nodes.length; j++) clearFail(nodes[j]);
    ensure(lid);
    paint();
  }

  function paint() {
    style();
    var lid = openLec();
    if (!lid) return;
    var ps = packsFor(lid).concat(scriptsFor(lid));
    if (!ps.length) return;
    var failed = false, settled = true;
    for (var i = 0; i < ps.length; i++) {
      var st = STATE[ps[i]];
      if (st === 'fail') failed = true;
      if (st !== 'done' && st !== 'fail') settled = false;
    }
    var imgs = document.querySelectorAll('.pic img[data-f]');
    for (var n = 0; n < imgs.length; n++) {
      var im = imgs[n];
      /* lbloverlay.js re-wraps the img in .picw, so the img's parent is not the card.
         Find the card itself, or the slot is inserted in one parent and looked for in another. */
      var pic = (im.closest && im.closest('.pic')) || im.parentNode;
      var k = im.getAttribute('data-f');
      var v = window.FIGDATA && window.FIGDATA[k];
      if (v) {
        if (im.getAttribute('src') !== v) im.src = v;
        im.style.display = '';
        var box = pic && pic.querySelector('.figslotbox');
        if (box) box.parentNode.removeChild(box);
        clearFail(pic);
        if (pic && pic.removeAttribute) pic.removeAttribute('data-figmiss');
        continue;
      }
      /* not here yet: the picture leaves the layout entirely and a block of its own
         shape takes its place, so nothing reflows and no broken-image glyph shows */
      if (im.style.display !== 'none') im.style.display = 'none';
      if (pic && !pic.querySelector('.figslotbox')) {
        var nat = im.getAttribute('data-native');
        var bw = 0, bh = 0;
        if (nat) { var pp = nat.split('x'); bw = +pp[0]; bh = +pp[1]; }
        var slot = document.createElement('div');
        slot.className = 'figslotbox';
        if (bw > 0 && bh > 0) {
          slot.style.aspectRatio = bw + '/' + bh;
          slot.style.maxWidth = Math.min(bw, 100) + '%';
        } else {
          slot.style.aspectRatio = '4/3';
        }
        var host = pic.querySelector('.picw');
        (host || im).parentNode.insertBefore(slot, host || im);
      }
      /* a script that errored, or every pack settled and the key is still not here: that is the
         only thing that earns the message. A pack still in flight is a loading state, however
         long it takes - a slow phone is not a broken lecture. */
      /* A key that is in no pack at all is not a broken figure. Every pack for this lecture has
         finished loading and the key is still absent from FIGDATA, so nothing in the build can
         ever fill it: the box, its caption and the retry banner are a promise the app cannot keep.
         The block goes, and the key is logged so a dev check sees it instead of the reader seeing
         a dead panel under "tap to zoom". A pack that failed to load keeps the retry state below -
         that is a real load failure, and it is the only thing the banner is for. */
      /* A key that is in no pack at all is not a broken figure. Every pack for this lecture has
         finished loading and the key is still absent from FIGDATA, so nothing in the build can
         ever fill it: the box, its caption and the retry banner are a promise the app cannot keep.
         The block goes after a short grace, and the key is logged so a dev check sees it instead
         of the reader seeing a dead panel under "tap to zoom".
         Two things keep the old behaviour exactly: a pack that failed to load (failed), because
         then the key may exist in a pack that never arrived, and a payload that lands inside the
         grace window, which cancels the removal. The banner stays what it always was: a real
         load failure, never a missing asset. */
      if (settled && !failed && window.FIGDATA && !pic.getAttribute('data-figmiss')) {
        pic.setAttribute('data-figmiss', String(Date.now()));
        (function (el, key) {
          setTimeout(function () {
            try {
              if (!el || !el.parentNode) return;
              if (window.FIGDATA && window.FIGDATA[key]) { el.removeAttribute('data-figmiss'); return; }
              console.warn('[fig] no payload for ' + key + ' - figure block removed');
              try { window.__figMissing = window.__figMissing || {}; window.__figMissing[key] = 1; } catch (e) {}
              try { sessionStorage.setItem('my3go.figmiss', JSON.stringify(window.__figMissing || {})); } catch (e) {}
              el.parentNode.removeChild(el);
            } catch (e) {}
          }, 800);
        })(pic, k);
      }
      if (failed || settled) markFail(pic, lid); else markWait(pic);
    }
    try { if (window.__upgradeCodeCards) window.__upgradeCodeCards(); } catch (e) {}
  }

  /* the tap: start the fetch when the lecture opens, before it renders */
  var go = window.goLec;
  if (typeof go === 'function') {
    window.goLec = function (lid, t) {
      try { if (!(window.lecLocked && window.lecLocked(lid))) ensure(lid); } catch (e) {}
      var r = go.apply(this, arguments);
      try { paint(); } catch (e) {}
      return r;
    };
  }

  /* A subject's first lecture starts its packs while the list is on screen, so opening that
     lecture does not wait for them. Bounded to one lecture on purpose: a whole subject can be tens
     of megabytes of figures, and a list must not pull that. */
  var goS = window.goSubj;
  if (typeof goS === 'function') {
    window.goSubj = function (subj) {
      var r = goS.apply(this, arguments);
      try {
        var L = lectures(), first = null;
        for (var i = 0; i < L.length; i++) if (L[i].subj === subj) { first = L[i].id; break; }
        if (first && !(window.lecLocked && window.lecLocked(first))) ensure(first);
      } catch (e) {}
      return r;
    };
  }

  /* any other way in (a restored lecture, a back gesture, a deep link): the render is the hook */
  try { var mf = JSON.parse(sessionStorage.getItem('my3go.figmiss') || 'null'); if (mf) window.__figMissing = mf; } catch (e) {}
  var ren = window.render;
  if (typeof ren === 'function') {
    window.render = function () {
      var r = ren.apply(this, arguments);
      try { ensure(openLec()); paint(); } catch (e) {}
      return r;
    };
  }

  /* while a pack is in flight, keep the slots and the failure state honest */
  setInterval(function () {
    try {
      var lid = openLec();
      if (!lid) return;
      var ps = packsFor(lid);
      for (var i = 0; i < ps.length; i++) if (STATE[ps[i]] === 'loading') { paint(); return; }
      /* every pack has settled, yet a slot still shows the failed box: ask again on its own,
         once after three seconds and once after twenty, then leave it to the button */
      if (document.querySelector('.pic.figfailed') && !AUTOTRY[lid + ':pending']) {
        AUTOTRY[lid] = (AUTOTRY[lid] || 0) + 1;
        if (AUTOTRY[lid] <= 2) {
          AUTOTRY[lid + ':pending'] = 1;
          setTimeout(function () {
            delete AUTOTRY[lid + ':pending'];
            try { if (document.querySelector('.pic.figfailed')) retry(lid); } catch (e) {}
          }, AUTOTRY[lid] === 1 ? 3000 : 20000);
        }
      }
    } catch (e) {}
  }, 1000);

  window.__figload = { ensure: ensure, retry: retry, state: STATE };
})();
