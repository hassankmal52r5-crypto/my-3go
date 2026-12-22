/* gate_render_audit.js - the in-page half of gate_render.js. Loaded as text and evaluated in the
   page, so it must stay a single expression: it defines the helpers on window and returns nothing. */
(function () {
  if (window.__gateReady) return; window.__gateReady = 1;

  var AR = /[\u0600-\u06FF]/;
  var LAT = /[A-Za-z]/;
  var ALLOW = new Set();

  /* A term of two words ("spin echo", "null point") is one term, and the checker used to test single
     tokens against this list, so a phrase on it could never match and every use of it read as mixed
     script. The phrases are kept aside and removed from the sentence before it is tokenised, so a
     listed phrase is allowed as a phrase and nothing else is widened by it. */
  var PHRASES = [];
  window.__gateAllow = function (list) {
    PHRASES.length = 0;
    (list || []).forEach(function (t) {
      var k = String(t).toLowerCase().trim();
      if (!k) return;
      ALLOW.add(k);
      if (k.indexOf(' ') > 0) PHRASES.push(k);
    });
  };
  function stripPhrases(s) {
    for (var i = 0; i < PHRASES.length; i++) {
      var rx = new RegExp('\\b' + PHRASES[i].replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+') + '\\b', 'gi');
      s = s.replace(rx, ' ');
    }
    return s;
  }

  function latinOk(tok) {
    /* a full stop after a unit is the sentence's, not the token's: "keV." is the unit keV */
    var t = String(tok).replace(/[^A-Za-z0-9\-\/.]/g, '').replace(/[.]+$/, '');
    if (!t) return true;
    if (/^\d/.test(t)) return true;                       /* numbers and units */
    if (ALLOW.has(t.toLowerCase())) return true;          /* units, gene names, eponyms */
    if (/^[A-Z]{2,7}\d*$/.test(t)) return true;           /* abbreviations: MRI, CT, NMR, B0 */
    if (/^(kVp|kV|mAs|mA|ms|mm|cm|mGy|Gy|Sv|mSv|keV|MeV|eV|Hz|MHz|ppm|mL|ml|kg|mg|deg)$/.test(t)) return true;
    return false;
  }

  function norm(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function secOf(el) { var c = el.closest ? el.closest('[data-sec]') : null; return c ? c.getAttribute('data-sec') : ''; }
  function loc(el) {
    var parts = [], e = el, i = 0;
    while (e && e.nodeType === 1 && i < 3) {
      var s = e.tagName.toLowerCase();
      if (e.id) s += '#' + e.id;
      else if (typeof e.className === 'string' && e.className.trim()) s += '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.');
      parts.unshift(s); e = e.parentElement; i++;
    }
    return parts.join('>');
  }
  function textOf(el) { return norm(el && el.textContent).slice(0, 110); }
  function visible(el) {
    var r = el.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    var cs = getComputedStyle(el);
    return cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.05;
  }
  function scrollsX(el) {
    for (var e = el; e && e.nodeType === 1; e = e.parentElement) {
      var ox = getComputedStyle(e).overflowX;
      if (ox === 'auto' || ox === 'scroll') return true;
    }
    return false;
  }

  /* the first-run tour sits over the page and is not part of a lecture */
  window.__gateHideChrome = function () {
    ['tourbg', 'tourhl', 'tourcard'].forEach(function (id) {
      var n = document.getElementById(id); if (n) n.style.display = 'none';
    });
  };

  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  /* walk the whole column so lazy images get their chance, then come back to the top */
  window.__gateScroll = async function () {
    var H = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
    var vh = window.innerHeight;
    for (var y = 0; y < H; y += Math.round(vh * 0.8)) { window.scrollTo(0, y); await sleep(45); }
    window.scrollTo(0, H); await sleep(120);
    window.scrollTo(0, 0); await sleep(120);
    for (var i = 0; i < 30; i++) {
      var imgs = [].slice.call(document.querySelectorAll('#app img'));
      var pending = imgs.filter(function (m) { return !m.complete; });
      if (!pending.length) break;
      await sleep(100);
    }
  };

  window.__gateLecture = async function (sid, lang) {
    try {
      if (typeof S !== 'undefined') { S.unlockAll = 1; if (!S.lang) S.lang = {}; }
      /* A lecture's file is fetched the first time it is opened. Open it the way the app opens it,
         and wait for that one lecture rather than for all of them: DATA holds a stub until then, and
         auditing a stub would fail the gate on a lecture that is perfectly fine. */
      if (!(DATA[sid] && DATA[sid].sections && DATA[sid].sections.length)) {
        try { window.goLec(sid, 'learn'); } catch (e) {}
        for (var w = 0; w < 120; w++) {
          if (DATA[sid] && DATA[sid].sections && DATA[sid].sections.length) break;
          await new Promise(function (r) { setTimeout(r, 100); });
        }
      }
      if (!(DATA[sid] && DATA[sid].sections && DATA[sid].sections.length)) {
        return JSON.stringify([{ check: 'load', sec: '', el: '', detail: 'the lecture file never arrived', text: '' }]);
      }
      if (lang === 'ar') {
        (DATA[sid].sections || []).forEach(function (s) { S.lang[s.id] = true; });
      } else {
        S.lang = {};
      }
      cur = sid; tab = 'learn'; render();
      window.__gateHideChrome();
      await window.__gateScroll();
      window.__gateHideChrome();
      return JSON.stringify(window.__gateAudit(sid, lang));
    } catch (e) {
      return JSON.stringify([{ check: 'gate', sec: '', el: '', detail: 'audit failed: ' + (e && e.message || e) }]);
    }
  };

  window.__gateAudit = function (sid, lang) {
    var out = [];
    var push = function (check, el, detail, text) { out.push({ check: check, sec: secOf(el), el: loc(el), detail: detail || '', text: text || '' }); };
    var app = document.getElementById('app');
    if (!app) return out;

    /* 1 - an image that did not decode */
    [].slice.call(app.querySelectorAll('img')).forEach(function (img) {
      var w = img.naturalWidth || 0;
      if (!img.complete || w === 0) {
        push('image', img, 'naturalWidth=' + w + (img.getAttribute('src') ? ' src=' + String(img.getAttribute('src')).slice(0, 70) : ''), textOf(img.parentElement));
      }
    });

    /* 2 and 6 - one sentence at a time, over the real text nodes.
       6 is deliberately strict: a lowercase start only counts when the sentence before it ended
       with a full stop. A line that follows a colon, a comma or a dash is a continuation of the
       same sentence, and flagging those buries the real dropped words. */
    /* Latin run, Arabic run, Latin run, Arabic run: at least two pairs in one line is a glossary. */
    function glossaryRow(s) {
      var runs = s.match(/[\u0600-\u06FF]+|[A-Za-z][A-Za-z0-9\-\.\/]*/g) || [];
      var prev = null, flips = 0, ar = 0, la = 0;
      runs.forEach(function (r) {
        var isAr = /[\u0600-\u06FF]/.test(r);
        if (prev !== null && isAr !== prev) flips++;
        prev = isAr; if (isAr) ar++; else la++;
      });
      return flips >= 3 && ar >= 2 && la >= 2;
    }
    var walker = document.createTreeWalker(app, NodeFilter.SHOW_TEXT, null);
    var node, block = null, cardSeen = null, lastEnd = '.';
    while ((node = walker.nextNode())) {
      var raw = node.nodeValue;
      if (!raw || !raw.trim()) continue;
      var host = node.parentElement;
      /* A box that is closed is not painted: a term's own box stays hidden until its chip is
         pressed, so its text is not part of what the phone shows and is not audited here. The chip
         row, the English line and every other block are in the open and are audited as before. */
      if (!host || host.closest('script,style,svg,#app .tabs,[hidden]')) continue;
      var blk = host.closest('.blk,li,p,h1,h2,h3,h4,div');
      var cardNow = host.closest('.card');
      if (cardNow !== cardSeen) { cardSeen = cardNow; lastEnd = '.'; }
      block = blk;
      /* An abbreviation is not the end of a sentence: "e.g." and "i.e." end with a full stop, and
         splitting there turns the rest of a perfectly good sentence into a "sentence" that starts
         lowercase. The abbreviations are masked before the split and restored after it. */
      var masked = raw.replace(/\b(e\.g|i\.e|vs|etc|cf|approx|resp|Fig|fig|No|no|Dr|Mr|Mrs|Ms|al)\./g, '$1\u0001');
      var sentences = masked.split(/(?<=[.!?؟])\s+/).map(function (s) { return norm(s.replace(/\u0001/g, '.')) }).filter(function (s) { return s.length > 1; });
      sentences.forEach(function (s) {
        /* a glossary row is a term and its translation side by side: Latin, Arabic, Latin, Arabic.
           That alternation is the intended shape of a vocabulary table, not mixed prose, and it is
           recognised by the alternation itself rather than by which tag the table happens to use. */
        if (AR.test(s) && LAT.test(s) && !host.closest('td,th') && !glossaryRow(s)) {
          /* what is left after the parenthesised parts, the citations and the single-letter axis
             names are removed is English written into an Arabic sentence, which is the defect */
          var bare = s.replace(/\([^)]*\)/g, ' ').replace(/\b[A-Z][a-z]+,\s?[A-Z]\.?/g, ' ');
          bare = stripPhrases(bare);
          var toks = (bare.match(/[A-Za-z][A-Za-z0-9\-.]*/g) || []).filter(function (t) { return t.replace(/[^A-Za-z]/g, '').length > 1; });
          var bad = toks.filter(function (t) { return !latinOk(t); });
          if (bad.length) push('mixed', host, 'latin: ' + bad.slice(0, 4).join(', '), s.slice(0, 110));
        }
        /* a fragment is not a sentence: only a fragment that ends like one, and is long enough to
           have a verb in it, can be a sentence whose first word went missing */
        if (LAT.test(s) && !AR.test(s) && /^[a-z]/.test(s) && /[.!?؟]/.test(lastEnd) && /[.!?]$/.test(s) && s.length >= 25) {
          var first = (s.match(/^[A-Za-z0-9\-\/.]+/) || [''])[0];
          if (!latinOk(first)) push('lowercase', host, 'starts: ' + first, s.slice(0, 110));
        }
        lastEnd = s.slice(-1);
      });
    }

    /* 3 - text that is cut off by its own box */
    [].slice.call(app.querySelectorAll('p,h1,h2,h3,h4,h5,li,div,span,td,th,b,strong')).forEach(function (el) {
      if (!visible(el)) return;
      if (scrollsX(el)) return;
      var cs = getComputedStyle(el);
      var cutX = el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0 && (cs.overflowX === 'hidden' || cs.overflowX === 'clip' || cs.whiteSpace === 'nowrap');
      var cutY = el.scrollHeight > el.clientHeight + 2 && el.clientHeight > 0 && (cs.overflowY === 'hidden' || cs.overflowY === 'clip');
      if (cutX || cutY) push('clipped', el, (cutX ? 'scrollWidth ' + el.scrollWidth + ' > ' + el.clientWidth : '') + (cutX && cutY ? ', ' : '') + (cutY ? 'scrollHeight ' + el.scrollHeight + ' > ' + el.clientHeight : ''), textOf(el));
    });

    /* 4 - a label or a figure that is not inside its card */
    [].slice.call(app.querySelectorAll('.card')).forEach(function (card) {
      var cr = card.getBoundingClientRect();
      if (!cr.width || !cr.height) return;
      [].slice.call(card.querySelectorAll('p,h1,h2,h3,h4,li,img,figure,button,svg,.blk,.ph,.pp,.naar,.chip,div,span,b,strong')).forEach(function (el) {
        /* only the element that actually carries the content: a wrapper is judged by its children */
        var own = [].slice.call(el.childNodes).some(function (n) { return n.nodeType === 3 && norm(n.nodeValue).length > 1; });
        if (!own && !/^(IMG|FIGURE|SVG|BUTTON)$/.test(el.tagName)) return;
        if (!visible(el) || scrollsX(el)) return;
        var r = el.getBoundingClientRect();
        var over = Math.max(cr.left - r.left, r.right - cr.right, cr.top - r.top, r.bottom - cr.bottom);
        if (over > 2) push('outside', el, 'outside its card by ' + Math.round(over) + 'px', textOf(el));
      });
    });

    /* 5 - the floating timer over text */
    var pill = document.querySelector('.pm-bub, #pmbub, [class*="pm-bub"]');
    if (pill && visible(pill)) {
      var pr = pill.getBoundingClientRect();
      [].slice.call(app.querySelectorAll('p,h1,h2,h3,h4,li,.ph,.pp,.naar,.nuh,.nus,.q,.model')).forEach(function (el) {
        if (!visible(el)) return;
        var r = el.getBoundingClientRect();
        var ix = Math.min(pr.right, r.right) - Math.max(pr.left, r.left);
        var iy = Math.min(pr.bottom, r.bottom) - Math.max(pr.top, r.top);
        if (ix > 2 && iy > 2) {
          /* Geometry alone cannot tell "on top of" from "behind". The timer now lives in an opaque
             strip at the bottom of the screen, so text that passes behind it is hidden, not covered:
             ask what is actually painted at the middle of the overlap. If that is the pill or the
             strip, the text is behind an opaque surface and nothing is over it. */
          var cx = Math.max(pr.left, r.left) + ix / 2, cy = Math.max(pr.top, r.top) + iy / 2;
          var top = document.elementFromPoint(cx, cy);
          var behind = top && (top === pill || pill.contains(top) ||
            (top.closest && (top.closest('.pmstrip') || top.closest('.pm-bub'))));
          if (!behind) push('pill', el, 'overlapped by the timer pill', textOf(el));
        }
      });
    }

    /* 7 - a run of bare numbers with no table around them */
    [].slice.call(app.querySelectorAll('p,li,div.blk')).forEach(function (el) {
      if (!visible(el) || el.closest('table')) return;
      var t = norm(el.textContent);
      if (!t || t.length < 8) return;
      var m = t.match(/(?:^|[\s,;:])\d+(?:\.\d+)?(?:[\s,;\/]+\d+(?:\.\d+)?){2,}/);
      if (!m) return;
      /* a run of numbers inside a sentence is prose; a block that is mostly numbers is a table
         that was pasted without one */
      var digits = (t.match(/\d/g) || []).length;
      var words = (t.match(/[A-Za-z\u0600-\u06FF]{3,}/g) || []).length;
      if (digits / t.replace(/\s/g, '').length >= 0.5 || words < 6) {
        push('numbers', el, 'run: ' + norm(m[0]).slice(0, 40), t.slice(0, 110));
      }
    });

    /* 8 - the same text twice inside one card */
    [].slice.call(app.querySelectorAll('.card')).forEach(function (card) {
      var by = {};
      [].slice.call(card.querySelectorAll('p,li,div.blk,h2,h3')).forEach(function (el) {
        if (!visible(el)) return;
        var t = norm(el.textContent);
        if (t.length < 40) return;
        (by[t] = by[t] || []).push(el);
      });
      Object.keys(by).forEach(function (t) {
        if (by[t].length > 1) push('duplicate', by[t][1], 'same text ' + by[t].length + ' times', t.slice(0, 110));
      });
    });

    return out;
  };

  /* ---------- selftest: one deliberate defect of every kind, on a real lecture ---------- */
  window.__gateSelftest = function () {
    var sid = (typeof cur !== 'undefined' && cur) || (window.__LEC_MANIFEST.lectures[0].id);
    S.lang = {}; cur = sid; tab = 'learn'; render();
    var app = document.getElementById('app');
    var card = app.querySelector('.card.sec') || app.querySelector('.card');
    var box = document.createElement('div');
    box.className = 'blk';
    box.innerHTML =
      '<p id="st-img"><img src="no-such-file-gate.webp" width="20" height="20"></p>' +
      '<p id="st-mixed">الـ MRI بيعمل صورة بـ magnetic resonance imaging للجسم.</p>' +
      '<p id="st-clip" style="overflow:hidden;white-space:nowrap;width:80px">هذا نص طويل جدا لا يجب أن يظهر مقصوصا داخل الصندوق</p>' +
      '<p id="st-lower">. the first word was dropped here.</p>' +
      '<p id="st-num">1, 2, 3, 4, 5, 6, 7, 8, 9</p>' +
      '<p id="st-dup">this exact block is written twice inside the same card</p>' +
      '<p id="st-dup2">this exact block is written twice inside the same card</p>' +
      '<div id="st-out" style="width:900px;height:12px;background:#eee">outside its card</div>';
    card.appendChild(box);
    /* the pill is positioned by the app; push it over a paragraph to prove check 5 */
    var pill = document.querySelector('.pm-bub, [class*="pm-bub"]');
    if (!pill) { pill = document.createElement('div'); pill.className = 'pm-bub'; document.body.appendChild(pill); }
    pill.style.width = '48px'; pill.style.height = '48px'; pill.style.borderRadius = '24px';
    pill.style.background = '#6d28d9'; pill.style.zIndex = '90';
    var target = app.querySelector('.card.sec p') || app.querySelector('p');
    if (pill && target) {
      var r = target.getBoundingClientRect();
      pill.style.position = 'fixed'; pill.style.top = (r.top + 4) + 'px'; pill.style.left = (r.left + 4) + 'px';
      pill.style.display = 'block';
    }
    var found = window.__gateAudit(sid, 'en');
    var got = {};
    found.forEach(function (v) { got[v.check] = (got[v.check] || 0) + 1; });
    box.remove();
    var want = ['image', 'mixed', 'clipped', 'outside', 'pill', 'lowercase', 'numbers', 'duplicate'];
    var missing = want.filter(function (k) { return !got[k]; });
    return 'selftest ' + (missing.length ? 'FAILED, not caught: ' + missing.join(', ') : 'passed') +
      '  counts: ' + JSON.stringify(got);
  };
})();
