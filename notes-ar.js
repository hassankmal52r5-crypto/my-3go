/* Notes tab for my-3go: connected Arabic prose as the default view.
   Data lives in na-*.js (window.PROSE_AR). [[n]] in the text = slide number of the lecture deck.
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

  window.notes = function (sid) {
    var P = (window.PROSE_AR || {})[sid];
    if (!P || !P.length) return oldNotes(sid);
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
  };

  /* the app may already have painted the Notes tab before this file ran */
  try { if (typeof render === 'function') setTimeout(function () { try { render(); } catch (e) {} }, 0); } catch (e) {}
})();
