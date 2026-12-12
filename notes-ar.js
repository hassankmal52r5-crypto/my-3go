/* Notes tab for my-3go: connected Arabic prose as the default view.
   The prose lives in na-<subject>.js and is fetched only when a lecture's Notes tab is opened,
   so it never sits in the boot path of the app. [[n]] in the text = slide number of the deck.
   The previous Notes view (auto key points, or the English smart summary from summ.js) is kept
   collapsed behind one tap. His own saved items stay below the written notes. */
(function () {
  if (window.__naBoot) return;
  window.__naBoot = 1;

  var css = [
    '.naprose{padding:6px 16px 12px}',
    '.naprose .ph{font-size:15px;font-weight:800;color:#4f46e5;margin:20px 0 7px;line-height:1.5}',
    '.naprose .ph:first-child{margin-top:4px}',
    '.naprose .pp{font-size:16px;line-height:2;color:#1f2937;margin:0 0 11px;text-align:start}',
    '.naprose .sn{font-size:10px;color:#6d28d9;font-weight:800;vertical-align:super;padding:0 1px;opacity:.9}',
    '.nahead{display:flex;align-items:center;justify-content:space-between;gap:8px;direction:rtl}',
    '.naload{padding:22px 16px;text-align:center;direction:rtl;color:var(--muted);font-size:14px}',
    '.naold{margin-top:14px}',
    '.naold>summary{list-style:none;cursor:pointer;padding:12px 14px;border:1px solid var(--line);border-radius:14px;background:#fff;font-size:13.5px;color:var(--muted);display:flex;justify-content:space-between;align-items:center;direction:rtl;box-shadow:0 2px 10px rgba(30,27,75,.05)}',
    '.naold>summary::-webkit-details-marker{display:none}',
    '.naold>summary::after{content:"+";color:var(--purple);font-weight:800;font-size:16px}',
    '.naold[open]>summary::after{content:"\\2013"}',
    '.naold[open]>summary{border-bottom-left-radius:0;border-bottom-right-radius:0}'
  ].join('');
  var st = document.createElement('style');
  st.id = 'na-css';
  st.textContent = css;
  (document.head || document.documentElement).appendChild(st);

  var OLD = window.notes; /* whatever was there before us: auto key points, or summ.js */
  var WAITING = {};       /* subject -> array of callbacks waiting on that file */
  var FAILED = {};        /* subject whose file could not be fetched: never retry in a loop */

  function groupOf(sid) {
    var m = /^(ct|bio|np|photo|tech)\d/.exec(String(sid || ''));
    return m ? m[1] : null;
  }

  function loadGroup(g, cb) {
    if (!g || FAILED[g]) return cb(false);
    if (WAITING[g]) { WAITING[g].push(cb); return; }
    WAITING[g] = [cb];
    var s = document.createElement('script');
    s.src = 'na-' + g + '.js';
    s.async = true;
    var done = function (ok) {
      var q = WAITING[g] || [];
      delete WAITING[g];
      for (var i = 0; i < q.length; i++) { try { q[i](ok); } catch (e) {} }
    };
    s.onload = function () { done(true); };
    s.onerror = function () { FAILED[g] = 1; done(false); };
    document.head.appendChild(s);
  }

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function refs(s) { return esc(s).replace(/\[\[(\d+)\]\]/g, '<sup class="sn">$1</sup>'); }

  function oldNotes(sid) {
    if (typeof OLD !== 'function') return '';
    var g = localStorage.getItem.bind(localStorage);
    localStorage.getItem = function (k) { return k === 'my3go.saved.v1' ? '[]' : g(k); };
    try { return OLD(sid) || ''; } catch (e) { return ''; } finally { localStorage.getItem = g; }
  }

  function savedBlock() {
    try {
      var sv = JSON.parse(localStorage.getItem('my3go.saved.v1') || '[]');
      if (!sv.length) return '';
      return '<div class="card"><div class="ntier" style="margin-top:0">محفوظاتي</div>' +
        sv.map(function (x) {
          return '<div class="nterm"><b>' + String(x.t).replace(/</g, '&lt;') + '</b><span class="ar">' + String(x.ar || '').replace(/</g, '&lt;') + '</span></div>';
        }).join('') + '</div>';
    } catch (e) { return ''; }
  }

  function prose(sid) {
    var P = (window.PROSE_AR || {})[sid];
    if (!P || !P.length) return null;
    var h = '<div class="card"><div class="nahead"><div dir="rtl" style="text-align:right"><b>ملاحظات المحاضرة</b>' +
      '<div class="small">فصل مكتوب بالعربي من شرائح المحاضرة نفسها. الرقم الصغير جنب الجملة هو رقم الشريحة اللي الكلام جاي منها.</div></div></div></div>';
    h += '<div class="card naprose" dir="rtl" lang="ar">';
    P.forEach(function (b) {
      if (b.h) h += '<h3 class="ph">' + esc(b.h) + '</h3>';
      else h += '<p class="pp">' + refs(b.p) + '</p>';
    });
    h += '</div>';
    h += '<details class="naold"><summary><span>الشكل القديم · النقاط والملخص</span></summary>' + oldNotes(sid) + '</details>';
    h += savedBlock();
    return h;
  }

  window.notes = function (sid) {
    var ready = prose(sid);
    if (ready) return ready;
    /* first visit to this subject: fetch its prose file once, then redraw if he is still here */
    var g = groupOf(sid);
    if (!g || FAILED[g]) return oldNotes(sid);
    loadGroup(g, function (ok) {
      if (!ok) return;
      try {
        if (typeof cur !== 'undefined' && cur === sid && typeof tab !== 'undefined' && tab === 'notes' && typeof render === 'function') render();
      } catch (e) {}
    });
    return '<div class="card"><div class="naload">بيت حمّل ملاحظات المحاضرة…</div></div>' + oldNotes(sid);
  };
})();
