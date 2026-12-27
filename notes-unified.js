/* Notes tab for my-3go: English prose with one short Arabic line where the concept actually trips
   students up. Prose lives in ne-<subject>.js (English) and na-<subject>.js (Arabic, the older
   version, used only where the English one is not written yet); both load on demand when a
   lecture's Notes tab is opened, so nothing sits in the app's boot path.
   [[n]] in the text = slide number of the deck. */
(function () {
  if (window.__naBoot) return;
  window.__naBoot = 1;

  var css = [
    '.naprose{padding:6px 16px 12px}',
    '.naprose .ph{font-size:15px;font-weight:800;color:#4f46e5;margin:20px 0 7px;line-height:1.45}',
    '.naprose .ph:first-child{margin-top:4px}',
    '.naprose .pp{font-size:16px;line-height:2;color:#1f2937;margin:0 0 11px;text-align:start}',
    '.naprose .pp b{font-weight:800;color:#111827}',
    '.naprose.en .pp{font-size:15.5px;line-height:1.75;text-align:left}',
    '.naprose .sn{font-size:10px;color:#6d28d9;font-weight:800;vertical-align:super;padding:0 1px;opacity:.9}',
    '.naprose .naar{margin:0 0 14px;padding:9px 12px;background:#f5f3ff;border-left:3px solid #7c3aed;border-radius:10px;font-size:14.5px;line-height:1.85;color:#4c1d95;direction:rtl;text-align:right}',
    '.naprose .naar b{font-weight:800}',
    '.nahead{display:flex;align-items:center;justify-content:space-between;gap:8px;direction:rtl}',
    '.naload{padding:22px 16px;text-align:center;direction:ltr;unicode-bidi:isolate;color:var(--muted);font-size:14px}',
    '.naold{margin-top:14px}',
    '.naold>summary{list-style:none;cursor:pointer;padding:12px 14px;border:1px solid var(--line);border-radius:14px;background:#fff;font-size:13.5px;color:var(--muted);display:flex;justify-content:space-between;align-items:center;direction:rtl;box-shadow:0 2px 10px rgba(30,27,75,.05)}',
    '.naold>summary::-webkit-details-marker{display:none}',
    '.naold>summary::after{content:"+";color:var(--purple);font-weight:800;font-size:16px}',
    '.naold[open]>summary::after{content:"\\2013"}',
    '.naold[open]>summary{border-bottom-left-radius:0;border-bottom-right-radius:0}',
    '.nu{padding:12px 16px 14px}',
    '.nu .nuh{font-size:15px;font-weight:800;color:#4f46e5;margin:0 0 6px}',
    '.nu .nus{font-size:15px;line-height:1.95;color:#1f2937;margin:0 0 10px;padding:10px 12px;background:#f8f7ff;border-radius:12px;border-inline-start:3px solid #7c3aed}',
    '.nu .nub{margin:0 0 12px;padding-inline-start:18px}',
    '.nu .nub li{font-size:14.5px;line-height:1.85;color:#243044;margin:0 0 7px}',
    '.nu .nub li b{color:#111827}',
    '.nu .nunh{font-size:14px;font-weight:800;color:#6d28d9;margin:4px 0 8px}',
    '.nu .nun{display:flex;flex-direction:column;gap:6px}',
    '.nu .nuc{display:flex;gap:10px;align-items:baseline;padding:7px 10px;border:1px solid #e9e3ff;border-radius:10px;background:#fff}',
    '.nu .nuc b{flex:0 0 auto;min-width:78px;color:#5b21b6;font-size:14px}',
    '.nu .nuc span{font-size:13.5px;line-height:1.7;color:#374151;text-align:start}'
  ].join('');
  var st = document.createElement('style');
  st.id = 'na-css';
  st.textContent = css;
  (document.head || document.documentElement).appendChild(st);

  var OLD = window.notes; /* whatever was there before us: auto key points, or summ.js */
  var WAITING = {};       /* subject -> callbacks waiting on its files */
  var FAILED = {};        /* subject whose files could not be fetched: never retry in a loop */

  function groupOf(sid) {
    var m = /^(ct|bio|np|photo|tech|mri|inst)\d/.exec(String(sid || ''));
    return m ? m[1] : null;
  }

  function loadGroup(g, cb) {
    if (!g || FAILED[g]) return cb(false);
    if (WAITING[g]) { WAITING[g].push(cb); return; }
    WAITING[g] = [cb];
    var pending = 2, okAny = false;
    var done = function (ok) {
      if (ok) okAny = true;
      if (--pending > 0) return;
      var q = WAITING[g] || [];
      delete WAITING[g];
      if (!okAny) FAILED[g] = 1;
      for (var i = 0; i < q.length; i++) { try { q[i](okAny); } catch (e) {} }
    };
    ['ne-', 'na-'].forEach(function (pre) {
      var s = document.createElement('script');
      s.src = pre + g + '.js?v=31';
      s.async = true;
      s.onload = function () { done(true); };
      s.onerror = function () { done(false); };
      document.head.appendChild(s);
    });
  }

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function refs(s) { return esc(s).replace(/\[\[(\d+)\]\]/g, '<sup class="sn">$1</sup>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>'); }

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

  function english(sid, E) {
    var hasSn = /\[\[\d+\]\]/.test(JSON.stringify(E));
    var h = '<div class="card"><div class="nahead" style="direction:ltr"><div style="text-align:left"><b>Lecture notes</b>' +
      '<div class="small">Written from the lecture slides. ' + (hasSn ? 'The small number marks the slide the point comes from. ' : '') + 'One short Arabic line is kept where the idea usually trips people up.</div></div>' +
      '<div class="small" style="text-align:right;white-space:nowrap;flex:0 0 auto">From the slides</div></div></div>';
    h += '<div class="card naprose en" dir="ltr" lang="en">';
    E.forEach(function (b) {
      if (b.h) h += '<h3 class="ph">' + esc(b.h) + '</h3>';
      else if (b.p) h += '<p class="pp">' + refs(b.p) + '</p>';
      else if (b.ar) h += '<div class="naar" lang="ar" dir="rtl">' + esc([].concat(b.ar).join(' ')) + '</div>';
    });
    h += '</div>';
    h += savedBlock();
    return h;
  }

  function arabic(sid, A) {
    var h = '<div class="card"><div class="nahead"><div dir="rtl" style="text-align:right"><b>ملاحظات المحاضرة</b>' +
      '<div class="small">فصل مكتوب بالعربي من شرائح المحاضرة نفسها. الرقم الصغير جنب الجملة هو رقم الشريحة اللي الكلام جاي منها.</div></div></div></div>';
    h += '<div class="card naprose" dir="rtl" lang="ar">';
    A.forEach(function (b) {
      if (b.h) h += '<h3 class="ph">' + esc(b.h) + '</h3>';
      else h += '<p class="pp">' + refs(b.p) + '</p>';
    });
    h += '</div>';
    h += savedBlock();
    return h;
  }


  /* ---------- what the Notes tab draws ----------
     The prose and the term entries ship with the lecture file itself (L.notes / L.terms), so the
     tab has them the moment the lecture is on screen and never has to fetch or wait. PROSE_EN is
     only a fallback for a lecture whose file has not been rewritten yet. */
  function notesFor(sid) {
    try { var d = (typeof DATA !== 'undefined' && DATA) ? DATA[sid] : null;
      if (d && d.notes && d.notes.length) return d.notes; } catch (e) {}
    var E = (window.PROSE_EN || {})[sid];
    return (E && E.length) ? E : null;
  }

  function termsFor(sid) {
    var out = [], seen = {};
    try {
      var d = (typeof DATA !== 'undefined' && DATA) ? DATA[sid] : null;
      if (d && d.terms && d.terms.length) {
        d.terms.forEach(function (t) {
          if (!t || !t[0] || seen[String(t[0]).toLowerCase()]) return;
          seen[String(t[0]).toLowerCase()] = 1; out.push(t);
        });
        return out;
      }
      if (d && d.sections) d.sections.forEach(function (sc) {
        (sc.terms || []).forEach(function (t) {
          if (!t || !t[0] || seen[String(t[0]).toLowerCase()]) return;
          seen[String(t[0]).toLowerCase()] = 1; out.push(t);
        });
      });
    } catch (e) {}
    return out;
  }

  function termsBlock(sid) {
    var T = termsFor(sid);
    if (!T.length) return '';
    var h = '<div class="card naprose en" dir="ltr" lang="en">';
    h += '<h3 class="ph">Key terms</h3>';
    T.forEach(function (t) {
      h += '<h3 class="ph">' + esc(t[0]) + '</h3>';
      h += '<p class="pp">' + refs(t[1] || '') + '</p>';
      if (t[2]) h += '<div class="naar" lang="ar" dir="rtl">' + esc(t[2]) + '</div>';
    });
    h += '</div>';
    return h;
  }

  function prose(sid) {
    var E = (window.PROSE_EN || {})[sid];
    if (E && E.length) return english(sid, E);
    var A = (window.PROSE_AR || {})[sid];
    if (A && A.length) return arabic(sid, A);
    return null;
  }

  /* ---------- unified notes: summary, ordered bullets, numbers to memorise (English) ---------- */
  var NULOADED = {}, NUFAIL = {};
  /* groups that actually ship an unotes-<group>.js file; others must not be requested, or every
     Notes tab would log a 404 for a file that is not meant to exist. */
  var NU_GROUPS = { bio: 1, np: 1, ct: 1, photo: 1, mri: 1, tech: 1 };
  function loadNU(g, cb) {
    if (!g || !NU_GROUPS[g] || NULOADED[g] || NUFAIL[g]) { try { cb && cb(); } catch (e) {} return; }
    NULOADED[g] = 1;
    var s = document.createElement('script');
    s.src = 'unotes-' + g + '.js?v=1';
    s.async = true;
    s.onload = function () { try { cb && cb(); } catch (e) {} };
    s.onerror = function () { NUFAIL[g] = 1; delete NULOADED[g]; };
    document.head.appendChild(s);
  }

  function uni(sid) {
    var U = null;
    try { var d = (typeof DATA !== 'undefined' && DATA) ? DATA[sid] : null; if (d && d.sum) U = d.sum; } catch (e) {}
    if (!U) U = (window.NU || {})[sid];
    if (!U) return '';
    var h = '<div class="card nu" dir="ltr" lang="en">';
    h += '<div class="nuh">Summary</div>';
    h += '<p class="nus">' + esc(U.s) + '</p>';
    if (U.b && U.b.length) h += '<ul class="nub">' + U.b.map(function (x) { return '<li>' + refs(x) + '</li>'; }).join('') + '</ul>';
    if (U.n && U.n.length) {
      h += '<div class="nunh">Numbers to memorise</div><div class="nun">';
      h += U.n.map(function (x) { return '<div class="nuc"><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></div>'; }).join('');
      h += '</div>';
    }
    h += '</div>';
    return h;
  }

  function empty() {
    return '<div class="card"><div class="naload" dir="ltr">No notes written for this lecture yet.</div></div>';
  }

  window.notes = function (sid) {
    var E = notesFor(sid), T = termsBlock(sid);
    if (!E && !T) return '<div class="card"><div class="naload" dir="ltr">No notes written for this lecture yet.</div></div>';
    return (E ? english(sid, E) : '') + T;
  };
})();

/* shell refresh proof 1.8.36: this file is part of the shell list and its token moved. */
