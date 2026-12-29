/* tap.js - the content itself is touchable (15 Dec)
   Two things happen on a tap, and nothing else does:
   - a row of a typeset slide table opens one short Arabic line saying why that number is what it is;
   - a part of a drawn figure shows that part's name and its job.
   No "test me" button, no quiz behind it: the explanation is the whole point. Numbers, units,
   captions and the slide reference are left exactly as they were. Where the lecture does not give a
   reason for a value, the line says what the value means and where it comes from instead of
   inventing one.
   Figure parts live in tapfig.js as rectangles in percent of the image box, so they line up at any
   width, and the hotspots are real buttons over the image (the picture itself stays a picture).
   Everything is delegated from one listener, so a re-render of #app never leaves a dead handler. */
(function () {
  var PARTS = window.TAPPARTS || {};

  var CSS = ''
    + '.fighot{position:relative;display:block}'
    + '.fighot img{display:block;width:100%}'
    + '.fhp{position:absolute;padding:0;margin:0;border:1px dashed rgba(124,58,237,.20);background:transparent;border-radius:10px;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:background .15s,border-color .15s}'
    + '.fhp:after{content:"";position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;background:#7c3aed;opacity:.33}'
    + '.fhp:active{background:rgba(124,58,237,.10)}'
    + '.fhp.on{background:rgba(124,58,237,.12);border-style:solid;border-color:rgba(124,58,237,.75)}'
    + '.fhp.on:after{opacity:.95}'
    + '.fhline{display:none;margin:7px 0 2px;padding:9px 12px;border-radius:10px;background:#f6f3ff;border:1px solid #e4dcff;border-inline-start:3px solid #7c3aed;direction:rtl;text-align:right;font-size:13px;line-height:1.6;color:#312a52}'
    + '.fhline.show{display:block}'
    + '.fhline[dir=ltr]{direction:ltr;text-align:left}'
    + '.fhline[dir=ltr] .fhx{float:right}'
    + '.fhline .fhn{display:block;font-weight:800;color:#4c1d95;font-size:13.5px;margin-bottom:1px}'
    + '.fhline .fhx{float:left;border:0;background:#e9e1ff;color:#6d28d9;width:22px;height:22px;border-radius:50%;font-family:inherit;font-size:13px;font-weight:700;line-height:1;cursor:pointer}'
    + '.fhp,.fhx,.whyx,tr.tap{touch-action:manipulation}'
    + '.fhhint{display:block;margin-top:6px;font-size:11.5px;color:#8b83a8;text-align:center;line-height:1.4}'
    /* visible name tag for a part with no svg label layer: the hotspot alone left the
       figure wordless until tapped, which reads as missing labels */
    + '.fhtag{position:absolute;z-index:6;transform:translate(-50%,-50%);pointer-events:none;max-width:44%;padding:2px 7px;border-radius:999px;background:rgba(255,252,240,.94);border:1px solid rgba(70,50,120,.45);color:#1f2937;font-size:10px;font-weight:700;line-height:1.25;text-align:center;box-shadow:0 1px 4px rgba(0,0,0,.25)}'
    + 'html[data-theme="night"] .fhtag{background:rgba(20,24,40,.92);color:#f0e8dc;border-color:rgba(190,200,255,.5)}';

  function style() {
    try {
      if (document.getElementById('tap-css')) return;
      var s = document.createElement('style');
      s.id = 'tap-css'; s.textContent = CSS;
      (document.head || document.documentElement).appendChild(s);
    } catch (e) {}
  }

  function closest(el, sel) {
    while (el && el.nodeType === 1) {
      if (el.matches && el.matches(sel)) return el;
      el = el.parentNode;
    }
    return null;
  }

  /* A line of text is set in the direction of its own content: the academic text is English,
     the interface is Arabic, and both turn up in the same screen. */
  var ARABIC = /[\u0600-\u06FF]/;
  function dirOf(t) { return ARABIC.test(t || '') ? 'rtl' : 'ltr'; }

  /* ---------- drawn figures: one hotspot button per named part ---------- */

  /* Figures whose own image already carries a complete baked-in English label set
     (checked figure by figure against the image, 2026-12-29 label audit). A visible
     pill on one of these only duplicates the baked label and covers it - CT L1's
     superimposition / back-projection / fan beam / tomographic blur figures are the
     reported case. The hotspot buttons stay tappable; only the pill is suppressed.
     Figures with no baked labels (photos, real scans) are NOT in this set and keep
     their pills. */
  var BAKED = {};
  ('bio2n_01.webp ct1n_02.webp ct1n_03.webp ct1n_04.webp ct1n_05.webp ' +
   'ct2n_01.webp ct2n_02.webp ct2n_04.webp ct3n_02.webp ct3n_03.webp ct3n_04.webp ' +
   'ct3n_06.webp ct3n_07.webp ct3n_08.webp np10_4.webp np5_8.webp np8_14.webp ' +
   'photo3_43.webp tech1_20.webp tech14_11.webp tech16_8.webp tech4_23.webp ' +
   'bio1n_01.webp bio1n_02.webp bio1n_03.webp bio1n_04.webp bio1n_05.webp bio1n_06.webp ' +
   'bio2n_02.webp bio2n_03.webp bio2n_04.webp bio2n_05.webp bio2n_06.webp')
   .split(' ').forEach(function (k) { BAKED[k] = 1; });

  /* One label set per figure, enforced after the fact as well as at decorate time:
     a label layer can arrive late (feltlabels builds it from a fetched spec after
     decorate() already ran), and the pills it replaces must then go, not stack. */
  function pruneTags() {
    var pics = document.querySelectorAll('.pic');
    for (var i = 0; i < pics.length; i++) {
      var pic = pics[i];
      var tags = pic.querySelectorAll('.fhtag');
      if (!tags.length) continue;
      var img = pic.querySelector('img[data-f]');
      var key = img && img.getAttribute('data-f');
      if (pic.querySelector('svg.lblov') || BAKED[key] ||
          (window.LBLSPEC && window.LBLSPEC[key]) ||
          (window.__FELT && window.__FELT[key])) {
        for (var j = 0; j < tags.length; j++) tags[j].parentNode.removeChild(tags[j]);
      }
    }
  }

  /* Pills that stay (unlabelled photos/scans) must not land on each other: a pill is
     centred on its hotspot, and neighbouring hotspots are often closer than the pill
     is wide. Nudge colliding pills apart vertically, then clamp inside the figure. */
  function declutter(box) {
    var tags = box.querySelectorAll('.fhtag');
    if (tags.length < 2) return;
    var br = box.getBoundingClientRect();
    if (!br.width || !br.height) return;
    var placed = [];
    for (var i = 0; i < tags.length; i++) {
      var t = tags[i], r = t.getBoundingClientRect();
      var cx = r.left - br.left + r.width / 2, cy = r.top - br.top + r.height / 2;
      for (var pass = 0; pass < 24; pass++) {
        var hit = null;
        for (var j = 0; j < placed.length; j++) {
          var q = placed[j];
          if (Math.abs(cx - q.cx) < (r.width + q.w) / 2 + 2 &&
              Math.abs(cy - q.cy) < (r.height + q.h) / 2 + 2) { hit = q; break; }
        }
        if (!hit) break;
        cy = hit.cy + (hit.h + r.height) / 2 + 3;
        if (cy + r.height / 2 > br.height - 2) cy = hit.cy - (hit.h + r.height) / 2 - 3;
      }
      cx = Math.max(r.width / 2 + 2, Math.min(br.width - r.width / 2 - 2, cx));
      cy = Math.max(r.height / 2 + 2, Math.min(br.height - r.height / 2 - 2, cy));
      t.style.left = (cx / br.width * 100) + '%';
      t.style.top = (cy / br.height * 100) + '%';
      placed.push({ cx: cx, cy: cy, w: r.width, h: r.height });
    }
  }

  function decorate() {
    pruneTags();
    var pics = document.querySelectorAll('.pic');
    for (var i = 0; i < pics.length; i++) {
      var pic = pics[i];
      if (pic.getAttribute('data-hots')) continue;
      var img = pic.querySelector('img[data-f]');
      if (!img) continue;
      var d = PARTS[img.getAttribute('data-f')];
      if (!d || !d.parts || !d.parts.length) continue;
      pic.setAttribute('data-hots', '1');
      var box = document.createElement('div');
      box.className = 'fighot';
      img.parentNode.insertBefore(box, img);
      box.appendChild(img);
      for (var k = 0; k < d.parts.length; k++) {
        var p = d.parts[k];
        var r = p && p.r;
        /* a part with no rectangle would be an empty box on the picture: leave it out */
        if (!p || !p.n || !r || r.length !== 4) continue;
        var left = Math.max(0, Math.min(100, +r[0])), top = Math.max(0, Math.min(100, +r[1]));
        var wide = Math.min(100 - left, +r[2]), high = Math.min(100 - top, +r[3]);
        if (!(wide > 0) || !(high > 0)) continue;
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'fhp';
        b.setAttribute('data-p', k);
        b.setAttribute('aria-label', p.n);
        b.style.left = left + '%';
        b.style.top = top + '%';
        b.style.width = wide + '%';
        b.style.height = high + '%';
        box.appendChild(b);
        /* visible label, unless this figure already carries an svg label layer (or a
           registered spec that will build one) or the part is a whole-image generic */
        var key = img.getAttribute('data-f');
        var hasSvg = pic.querySelector('svg.lblov') || BAKED[key] ||
          (window.LBLSPEC && window.LBLSPEC[key]) || (window.__FELT && window.__FELT[key]);
        if (!hasSvg && wide < 98 && !/^From the section/.test(p.n)) {
          var tag = document.createElement('span');
          tag.className = 'fhtag';
          tag.textContent = p.n;
          tag.style.left = Math.max(8, Math.min(92, left + wide / 2)) + '%';
          tag.style.top = Math.max(4, Math.min(96, top + high / 2)) + '%';
          box.appendChild(tag);
        }
      }
      var line = document.createElement('div');
      line.className = 'fhline';
      box.parentNode.insertBefore(line, box.nextSibling);
      (function (bx) { setTimeout(function () { try { declutter(bx); } catch (e) {} }, 350); })(box);
    }
  }

  function figTap(btn) {
    var box = btn.parentNode;
    var line = box.nextElementSibling;
    if (!line || line.className.indexOf('fhline') < 0) return;
    var same = btn.className.indexOf('on') >= 0;
    var all = box.querySelectorAll('.fhp');
    for (var i = 0; i < all.length; i++) all[i].className = 'fhp';
    if (same) { line.className = 'fhline'; line.innerHTML = ''; return; }
    var img = box.querySelector('img[data-f]');
    var d = PARTS[img && img.getAttribute('data-f')];
    var p = d && d.parts[+btn.getAttribute('data-p')];
    if (!p) return;
    btn.className = 'fhp on';
    line.innerHTML = '<button class="fhx" type="button" aria-label="إغلاق">✕</button>'
      + '<span class="fhn">' + p.n + '</span>' + p.j;
    line.setAttribute('dir', dirOf(p.n + ' ' + p.j));
    line.className = 'fhline show';
  }

  /* ---------- table rows: one line under the row ---------- */

  function closeWhy(tr) {
    var next = tr.nextElementSibling;
    if (next && next.className && next.className.indexOf('twhy') >= 0) next.parentNode.removeChild(next);
    tr.className = tr.className.replace(/\s*on\b/, '');
    tr.setAttribute('aria-expanded', 'false');
  }

  function rowTap(tr) {
    var tbl = closest(tr, 'table');
    var wasOpen = /\bon\b/.test(tr.className);
    if (tbl) {
      var open = tbl.querySelectorAll('tr.tap.on');
      for (var i = 0; i < open.length; i++) closeWhy(open[i]);
      var olds = tbl.querySelectorAll('tr.twhy');
      for (var j = 0; j < olds.length; j++) olds[j].parentNode.removeChild(olds[j]);
    }
    if (wasOpen) return;
    var txt = window.TAPWHY && window.TAPWHY[tr.getAttribute('data-why')];
    if (!txt) return;
    var cols = tr.children.length || 2;
    var nr = document.createElement('tr');
    nr.className = 'twhy';
    var td = document.createElement('td');
    td.colSpan = cols;
    var d = document.createElement('div');
    d.className = 'whyin';
    d.setAttribute('dir', dirOf(txt));
    var s = document.createElement('span');
    s.className = 'whys';
    s.textContent = txt;
    var x = document.createElement('button');
    x.className = 'whyx';
    x.type = 'button';
    x.textContent = '✕';
    x.setAttribute('aria-label', 'إغلاق');
    d.appendChild(s);
    d.appendChild(x);
    td.appendChild(d);
    nr.appendChild(td);
    tr.parentNode.insertBefore(nr, tr.nextSibling);
    tr.className += ' on';
    tr.setAttribute('aria-expanded', 'true');
  }

  /* One place decides what a tap landed on, so the same targets answer to a finger
     (touchend), a mouse (click) and a keyboard alike. */
  function hit(t) {
    var btn = closest(t, '.fhp');
    if (btn) { figTap(btn); return true; }
    if (closest(t, '.fhx')) {
      var fl = closest(t, '.fhline');
      if (fl) {
        var bx = fl.previousElementSibling;
        if (bx) { var hs = bx.querySelectorAll('.fhp'); for (var i = 0; i < hs.length; i++) hs[i].className = 'fhp'; }
        fl.className = 'fhline'; fl.innerHTML = '';
      }
      return true;
    }
    if (closest(t, '.fhline')) return true;
    if (closest(t, '.whyx')) {
      var xr = closest(t, 'tr.twhy');
      if (xr && xr.previousElementSibling) closeWhy(xr.previousElementSibling);
      return true;
    }
    if (closest(t, 'tr.twhy')) return true;
    var tr = closest(t, 'tr[data-why]');
    if (tr) { rowTap(tr); return true; }
    return false;
  }

  function onClick(e) {
    if (skipClick) { skipClick = false; e.stopPropagation(); return; }
    if (hit(e.target)) { e.stopPropagation(); e.preventDefault(); }
  }

  /* ---------- a real finger: touchend is the primary path ----------
     Some phones never deliver the synthetic click to these targets (a scroll container or a
     touch handler above us swallows it), so the tap is taken straight from the touch sequence.
     A tap that drifts more than a few pixels, or that lasts too long, is a scroll or a long
     press and is left alone. When the touch path handles a tap it cancels the following
     synthetic click so nothing fires twice; click stays as the fallback for desktop. */
  var touchStart = null, skipClick = false, skipTimer = 0;
  var TAP_SLOP = 12, TAP_TIME = 900;

  function onTouchStart(e) {
    if (!e.touches || e.touches.length !== 1) { touchStart = null; return; }
    var t = e.touches[0];
    touchStart = { x: t.clientX, y: t.clientY, at: Date.now(), moved: false, target: e.target };
  }
  function onTouchMove(e) {
    if (!touchStart || !e.touches || !e.touches.length) return;
    var t = e.touches[0];
    if (Math.abs(t.clientX - touchStart.x) > TAP_SLOP || Math.abs(t.clientY - touchStart.y) > TAP_SLOP) touchStart.moved = true;
  }
  function onTouchEnd(e) {
    var s0 = touchStart; touchStart = null;
    if (!s0 || s0.moved) return;
    if (Date.now() - s0.at > TAP_TIME) return;
    if (!s0.target || !s0.target.nodeType) return;
    if (!hit(s0.target)) return;
    skipClick = true;
    clearTimeout(skipTimer);
    skipTimer = setTimeout(function () { skipClick = false; }, 800);
    if (e.cancelable) e.preventDefault();
  }
  function onTouchCancel() { touchStart = null; }

  /* pointerup is the belt to touchend's braces: some embedded webviews deliver pointer
     events with no touch events at all. It only acts for a real finger, so a mouse click
     still arrives once, through click. */
  function onPointerUp(e) {
    if (!e.pointerType || e.pointerType === 'mouse') return;
    if (touchStart) return;   /* a live touch sequence is on: touchend owns this tap */
    if (skipClick) return;    /* this tap was already handled */
    var t = e.target;
    if (!t || !t.nodeType) return;
    if (!hit(t)) return;
    skipClick = true;
    clearTimeout(skipTimer);
    skipTimer = setTimeout(function () { skipClick = false; }, 800);
  }

  function onKey(e) {
    if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
    var tr = closest(e.target, 'tr[data-why]');
    if (tr && e.target === tr) { e.preventDefault(); rowTap(tr); }
  }

  function boot() {
    style();
    decorate();
  }

  boot();
  setTimeout(boot, 0);
  setTimeout(boot, 600);
  setTimeout(boot, 1500);
  setTimeout(boot, 3000);
  window.addEventListener('load', boot);
  document.addEventListener('click', onClick, true);
  document.addEventListener('touchstart', onTouchStart, { capture: true, passive: true });
  document.addEventListener('touchmove', onTouchMove, { capture: true, passive: true });
  document.addEventListener('touchend', onTouchEnd, { capture: true, passive: false });
  document.addEventListener('touchcancel', onTouchCancel, true);
  document.addEventListener('pointerup', onPointerUp, true);
  document.addEventListener('keydown', onKey, true);
  try {
    var app = document.getElementById('app') || document.body;
    new MutationObserver(function () { boot(); }).observe(app, { childList: true, subtree: true });
  } catch (e) {}
  setInterval(function(){try{pruneTags()}catch(e){}},1500);
  window.tapDecorate = boot;
})();
