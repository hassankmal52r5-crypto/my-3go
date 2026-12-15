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
    + '.fhp{position:absolute;padding:0;margin:0;border:1px dashed rgba(124,58,237,.20);background:transparent;border-radius:10px;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background .15s,border-color .15s}'
    + '.fhp:after{content:"";position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;background:#7c3aed;opacity:.33}'
    + '.fhp:active{background:rgba(124,58,237,.10)}'
    + '.fhp.on{background:rgba(124,58,237,.12);border-style:solid;border-color:rgba(124,58,237,.75)}'
    + '.fhp.on:after{opacity:.95}'
    + '.fhline{display:none;margin:7px 0 2px;padding:9px 12px;border-radius:10px;background:#f6f3ff;border:1px solid #e4dcff;border-inline-start:3px solid #7c3aed;direction:rtl;text-align:right;font-size:13px;line-height:1.6;color:#312a52}'
    + '.fhline.show{display:block}'
    + '.fhline .fhn{display:block;font-weight:800;color:#4c1d95;font-size:13.5px;margin-bottom:1px}'
    + '.fhline .fhx{float:left;border:0;background:#e9e1ff;color:#6d28d9;width:22px;height:22px;border-radius:50%;font-family:inherit;font-size:13px;font-weight:700;line-height:1;cursor:pointer}'
    + '.fhhint{display:block;margin-top:6px;font-size:11.5px;color:#8b83a8;text-align:center;line-height:1.4}';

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

  /* ---------- drawn figures: one hotspot button per named part ---------- */

  function decorate() {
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
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'fhp';
        b.setAttribute('data-p', k);
        b.setAttribute('aria-label', p.n);
        b.style.left = p.r[0] + '%';
        b.style.top = p.r[1] + '%';
        b.style.width = p.r[2] + '%';
        b.style.height = p.r[3] + '%';
        box.appendChild(b);
      }
      var line = document.createElement('div');
      line.className = 'fhline';
      box.parentNode.insertBefore(line, box.nextSibling);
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

  function onClick(e) {
    var t = e.target;
    var btn = closest(t, '.fhp');
    if (btn) { e.stopPropagation(); e.preventDefault(); figTap(btn); return; }
    if (closest(t, '.fhx')) {
      e.stopPropagation();
      var fl = closest(t, '.fhline');
      if (fl) {
        var bx = fl.previousElementSibling;
        if (bx) { var hs = bx.querySelectorAll('.fhp'); for (var i = 0; i < hs.length; i++) hs[i].className = 'fhp'; }
        fl.className = 'fhline'; fl.innerHTML = '';
      }
      return;
    }
    var line = closest(t, '.fhline');
    if (line) { e.stopPropagation(); return; }
    if (closest(t, '.whyx')) {
      e.stopPropagation();
      var xr = closest(t, 'tr.twhy');
      if (xr && xr.previousElementSibling) closeWhy(xr.previousElementSibling);
      return;
    }
    if (closest(t, 'tr.twhy')) { e.stopPropagation(); return; }
    var tr = closest(t, 'tr[data-why]');
    if (tr) { e.stopPropagation(); rowTap(tr); return; }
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
  document.addEventListener('keydown', onKey, true);
  try {
    var app = document.getElementById('app') || document.body;
    new MutationObserver(function () { boot(); }).observe(app, { childList: true, subtree: true });
  } catch (e) {}
  window.tapDecorate = boot;
})();
