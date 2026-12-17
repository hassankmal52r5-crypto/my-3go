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
   it is an empty slot at the figure's own aspect ratio, which fills when the pack lands. If the
   pack fails, never arrives, or does not hold the key, the card says the figure did not load and
   offers a tap to retry. */
(function () {
  var STATE = {};          // pack -> "loading" | "done" | "fail"
  var START = {};          // lecture -> when its first pack was asked for
  var BUST = 0;            // retry counter, so a retry is a different URL
  var WAIT = 25000;        // a card that has waited this long says so

  var CSS = ''
    + '.figslotbox{display:block;flex:0 0 100%;width:100%;border-radius:10px;border:1px dashed #d6cee9;'
    + 'background:linear-gradient(180deg,#f7f5fc,#ece8f6);margin:0 0 2px}'
    + '.pic.figfailed .figslotbox{background:#fdf6f1;border-color:#e8cdb9}'
    + '.figmsg{display:flex;flex:0 0 100%;align-items:center;justify-content:center;gap:10px;margin:8px 0 2px;padding:9px 12px;'
    + 'border-radius:10px;background:#fdf3ec;border:1px solid #f0d8c6;color:#8a4b22;font-size:12.5px;'
    + 'font-weight:700;line-height:1.5;direction:rtl;text-align:right}'
    + '.figmsg button{border:0;background:#8a4b22;color:#fff;border-radius:99px;padding:6px 13px;'
    + 'font:inherit;font-weight:800;cursor:pointer;touch-action:manipulation}';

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

  /* A lecture renders before its figure pack lands, so the first frame is drawn from whatever the
     legacy map knew at that moment. Once the pack for the open lecture has arrived, render that
     lecture once more: the first frame the reader sees is then the settled one, and the stale
     "slide N" caption that came from the old map never reaches the screen. One re-render per
     lecture per session, so a pack that loads late cannot cause a render loop. */
  var SETTLED = {};
  function settle(lid) {
    if (!lid || SETTLED[lid]) return;
    SETTLED[lid] = 1;
    try { if (typeof ren === 'function') ren(); } catch (e) {}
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
      try { settle(openLec()); } catch (e) {}
      paint(); };
    s.onerror = function () { STATE[name] = 'fail'; paint(); };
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
    for (var i = 0; i < ps.length; i++) load(ps[i]);
    for (var j = 0; j < sc.length; j++) load(sc[j]);
    return ps.concat(sc);
  }

  function clearFail(pic) {
    if (!pic || !pic.classList.contains('figfailed')) return;
    pic.classList.remove('figfailed');
    var m = pic.querySelector('.figmsg');
    if (m) m.parentNode.removeChild(m);
  }

  function markFail(pic, lid) {
    if (!pic || pic.classList.contains('figfailed')) return;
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
    var late = !!START[lid] && (Date.now() - START[lid] > WAIT);
    var dead = failed || settled || late;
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
        pic.insertBefore(slot, host || im);
      }
      if (dead) markFail(pic, lid); else clearFail(pic);
    }
    try { if (window.__upgradeCodeCards) window.__upgradeCodeCards(); } catch (e) {}
  }

  /* the tap: start the fetch when the lecture opens, before it renders */
  var go = window.goLec;
  if (typeof go === 'function') {
    window.goLec = function (lid, t) {
      try { SETTLED[lid] = 0; } catch (e) {}
      try { if (!(window.lecLocked && window.lecLocked(lid))) ensure(lid); } catch (e) {}
      var r = go.apply(this, arguments);
      try { paint(); } catch (e) {}
      return r;
    };
  }

  /* any other way in (a restored lecture, a back gesture, a deep link): the render is the hook */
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
    } catch (e) {}
  }, 1000);

  window.__figload = { ensure: ensure, retry: retry, state: STATE };
})();
