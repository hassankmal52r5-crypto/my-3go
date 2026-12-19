/* Export progress for my-3go.
   One screen: what is saved on this device, subject by subject and lecture by lecture, and one
   button that writes it all to a single JSON file and hands it to the share sheet.

   The subject and lecture list comes from lec/manifest.js - the same list the rest of the app
   reads - so a lecture added or removed by an update can never leave this screen stale. Progress
   numbers come from the live app state, never from a stored copy. */
(function () {
  if (window.__exportProg) return;
  window.__exportProg = 1;

  var STORE_KEY = 'my3go_v1';

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function stamp(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + '_' + pad(d.getHours()) + pad(d.getMinutes());
  }
  function parse(v) { try { return JSON.parse(v); } catch (e) { return v; } }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function kb(n) { return (n / 1024).toFixed(n < 102400 ? 1 : 0) + ' KB'; }

  /* ---------- the list: manifest first, live app data second ---------- */
  function manifest() {
    var m = window.__LEC_MANIFEST;
    if (!m || !m.lectures || !m.lectures.length) return null;
    return m;
  }

  function lectureRow(m, lec) {
    var s = (typeof S !== 'undefined' && S[lec.id]) ? S[lec.id] : null;
    var d = (typeof DATA !== 'undefined' && DATA[lec.id]) ? DATA[lec.id] : null;
    var read = (s && s.read) ? s.read.length : 0;
    var flash = (s && s.flash) ? Object.keys(s.flash).filter(function (x) { return s.flash[x]; }).length : 0;
    var rec = (s && s.recall) ? Object.keys(s.recall).filter(function (x) { return s.recall[x]; }).length : 0;
    var secs = (d && d.sections) ? d.sections.length : (lec.secs || 0);
    var quiz = (d && d.quiz) ? d.quiz.length : (lec.quiz || 0);
    var recall = (d && d.recall) ? d.recall.length : (lec.recall || 0);
    var pctv = null;
    try { if (typeof lecProgress === 'function' && d) pctv = lecProgress(lec.id); } catch (e) {}
    return {
      id: lec.id,
      num: lec.num,
      title: lec.title || '',
      file: lec.file || '',
      inApp: !!d,
      sectionsTotal: secs,
      sectionsRead: read,
      flashcardsSeen: flash,
      quizTotal: quiz,
      quizBestPct: (s && s.quizBest) || 0,
      quizAttempts: (s && s.quizAtt) || 0,
      recallTotal: recall,
      recallCorrect: rec,
      percent: pctv,
      started: !!(read || flash || rec || (s && s.quizAtt))
    };
  }

  function collect() {
    var m = manifest();
    var out = { subjects: [], totals: {} };
    if (!m) { out.missingManifest = true; return out; }
    var byKey = {};
    for (var i = 0; i < (m.subjects || []).length; i++) byKey[m.subjects[i].key] = m.subjects[i];
    var order = [];
    for (var j = 0; j < (m.lectures || []).length; j++) {
      var lec = m.lectures[j];
      var sj = byKey[lec.subj] || { key: lec.subj, name: lec.subj, short: lec.subj };
      if (!out.subjects.filter(function (x) { return x.key === sj.key; }).length) {
        out.subjects.push({ key: sj.key, name: sj.name || sj.key, short: sj.short || '', lectures: [] });
        order.push(sj.key);
      }
      var g = out.subjects.filter(function (x) { return x.key === sj.key; })[0];
      g.lectures.push(lectureRow(m, lec));
    }
    var t = {
      subjects: out.subjects.length, lectures: 0, lecturesInApp: 0, started: 0,
      sectionsRead: 0, sectionsTotal: 0, flashcardsSeen: 0,
      quizAttempts: 0, quizTotal: 0, recallCorrect: 0, recallTotal: 0
    };
    out.subjects.forEach(function (g) {
      g.lectures.forEach(function (r) {
        t.lectures++;
        if (r.inApp) t.lecturesInApp++;
        if (r.started) t.started++;
        t.sectionsRead += r.sectionsRead; t.sectionsTotal += r.sectionsTotal;
        t.flashcardsSeen += r.flashcardsSeen;
        t.quizAttempts += r.quizAttempts; t.quizTotal += r.quizTotal;
        t.recallCorrect += r.recallCorrect; t.recallTotal += r.recallTotal;
      });
    });
    /* answers typed into quizzes, from the per-day activity log the app keeps */
    var answers = 0, correct = 0, days = 0, streak = 0;
    try {
      var act = (typeof S !== 'undefined' && S.act) ? S.act : {};
      var keys = Object.keys(act);
      days = keys.length;
      keys.forEach(function (k) { answers += (act[k].q || 0); correct += (act[k].c || 0); });
      try { if (typeof S !== 'undefined' && S.chest && S.chest.streak) streak = S.chest.streak; } catch (e) {}
      if (!streak && keys.length) {
        /* fall back to consecutive days ending today or yesterday */
        var back = 0, d0 = new Date(), guard = 0;
        while (guard++ < 400) {
          var dk = d0.getFullYear() + '-' + pad(d0.getMonth() + 1) + '-' + pad(d0.getDate());
          if (act[dk]) { streak++; d0.setDate(d0.getDate() - 1); }
          else if (back === 0) { back = 1; d0.setDate(d0.getDate() - 1); }
          else break;
        }
      }
    } catch (e) {}
    t.answers = answers; t.answersCorrect = correct; t.daysActive = days; t.streak = streak;
    try {
      if (typeof planStats === 'function' && !window.__PLAN_OFF) {
        var p = planStats();
        t.planDone = p.done; t.planTotal = p.total; t.planWeek = p.week; t.planState = p.state;
      }
    } catch (e) {}
    out.totals = t;
    return out;
  }

  /* ---------- the file ---------- */
  function build() {
    var now = new Date();
    var out = {
      app: 'My 3go',
      kind: 'progress-export',
      format: 1,
      exportedAt: now.toISOString(),
      exportedAtLocal: now.toString(),
      timezone: (function () { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; } })()
    };
    try { out.build = (typeof BUILD !== 'undefined') ? BUILD : (window.__BUILD || null); } catch (e) {}
    try { out.manifestBuild = (window.__LEC_MANIFEST && window.__LEC_MANIFEST.build) || null; } catch (e) {}

    out.storage = {};
    var own = /^(my3go|clarkpos)([._]|$)/i, skipped = 0;
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!own.test(k)) { skipped++; continue; }
        out.storage[k] = parse(localStorage.getItem(k));
      }
    } catch (e) { out.storageError = String(e); }
    out.skippedOtherAppKeys = skipped;

    var c = collect();
    out.totals = c.totals;
    out.subjects = c.subjects;
    if (c.missingManifest) out.manifestError = 'lec/manifest.js was not loaded, so the lecture list is empty';

    try {
      if (typeof planStats === 'function') out.plan = planStats();
    } catch (e) {}
    return out;
  }
  window.__exportProgressData = build;

  function text() { return JSON.stringify(build(), null, 2); }
  window.__exportProgressText = text;

  /* ---------- delivery ---------- */
  function fileName() { return 'my3go-progress-' + stamp() + '.json'; }

  function deliver(name, body) {
    var native = window.My3goNative;
    if (native && typeof native.shareFile === 'function') {
      try {
        var r = native.shareFile(name, 'application/json', body);
        return { mode: 'share', result: r };
      } catch (e) { return { mode: 'share', result: 'error: ' + e }; }
    }
    try {
      if (navigator.canShare && window.File) {
        var f = new File([body], name, { type: 'application/json' });
        if (navigator.canShare({ files: [f] })) {
          navigator.share({ files: [f], title: 'My 3go progress' });
          return { mode: 'share', result: 'shared' };
        }
      }
    } catch (e) {}
    try {
      var blob = new Blob([body], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = name; a.rel = 'noopener';
      document.body.appendChild(a); a.click();
      setTimeout(function () { try { URL.revokeObjectURL(url); a.remove(); } catch (e) {} }, 2000);
      return { mode: 'download', result: 'downloaded' };
    } catch (e) { return { mode: 'download', result: 'error: ' + e }; }
  }

  window.exportProgress = function () {
    var name = fileName();
    var body = text();
    var r = deliver(name, body);
    var note = document.getElementById('exp-note');
    if (note) {
      var ok = String(r.result).indexOf('error') !== 0;
      note.innerHTML = (ok
        ? '<b>تم · Done.</b> ' + esc(name) + ' · ' + kb(body.length) + (r.mode === 'share' ? ' · <span dir="rtl">اختار التطبيق اللي هيتبعت له</span>' : '')
        : '<b>حصلت مشكلة · Problem:</b> ' + esc(r.result));
      note.style.color = ok ? '#16a34a' : '#dc2626';
    }
    return name;
  };

  /* ---------- the screen ---------- */
  function row(r) {
    var bits = [];
    if (r.sectionsTotal) bits.push(r.sectionsRead + '/' + r.sectionsTotal + ' sections');
    if (r.flashcardsSeen) bits.push(r.flashcardsSeen + ' cards');
    if (r.quizAttempts) bits.push('quiz ' + r.quizBestPct + '%');
    if (r.recallCorrect) bits.push(r.recallCorrect + '/' + r.recallTotal + ' recall');
    var state = !r.inApp ? 'not in the app yet' : (r.started ? (bits.join(' · ') || 'started') : 'not started');
    return '<div class="exp-row' + (r.started ? ' on' : '') + '">' +
      '<div class="exp-t"><b>' + esc(r.num) + '.</b> ' + esc(r.title) + '</div>' +
      '<div class="exp-s">' + esc(state) + '</div></div>';
  }

  function body() {
    var c = collect(), t = c.totals;
    var h = '';
    if (c.missingManifest) {
      h += '<div class="card"><b>قائمة المحاضرات مش محمّلة · The lecture list did not load.</b>' +
        '<div class="lec">lec/manifest.js is missing, so there is nothing to list. Reopen the app once you are back online.</div></div>';
      return h;
    }
    h += '<div class="card">' +
      '<div class="exp-h">اللي هيتصدّر · What will be exported</div>' +
      '<div class="exp-grid">' +
      '<div><b>' + t.subjects + '</b><span>subjects · مواد</span></div>' +
      '<div><b>' + t.lectures + '</b><span>lectures · محاضرات</span></div>' +
      '<div><b>' + t.started + '</b><span>started · بدأتها</span></div>' +
      '<div><b>' + t.sectionsRead + '/' + t.sectionsTotal + '</b><span>sections read · سكاشن</span></div>' +
      '<div><b>' + t.flashcardsSeen + '</b><span>flashcards · كروت</span></div>' +
      '<div><b>' + (t.answers || 0) + '</b><span>quiz answers · إجابات</span></div>' +
      '<div><b>' + (t.answersCorrect || 0) + '</b><span>correct · صح</span></div>' +
      '<div><b>' + t.recallCorrect + '/' + t.recallTotal + '</b><span>recall · تسميع</span></div>' +
      '<div><b>' + (t.daysActive || 0) + '</b><span>days studied · أيام</span></div>' +
      '<div><b>' + (t.streak || 0) + '</b><span>day streak · ورا بعض</span></div>' +
      (t.planTotal ? '<div><b>' + t.planDone + '/' + t.planTotal + '</b><span>plan sessions · خطة</span></div>' : '') +
      '</div>' +
      '<div class="exp-f">The file also carries every key the app saves on this device, so nothing on the phone is left out.</div>' +
      '</div>' +
      '<button class="btn" onclick="exportProgress()">تصدير ومشاركة · Export and share</button>' +
      '<div id="exp-note" style="margin-top:10px;font-size:13px;text-align:center;color:#64748b">One JSON file, sent to the share sheet.</div>';
    c.subjects.forEach(function (g) {
      h += '<div class="card"><div class="exp-h">' + esc(g.name) + ' · <span dir="rtl">' + esc(g.short || '') + '</span>' +
        ' <span class="exp-n">' + g.lectures.length + ' lectures</span></div>' +
        g.lectures.map(row).join('') + '</div>';
    });
    h += '<button class="btn" onclick="exportProgress()">تصدير ومشاركة · Export and share</button>' +
      '<div style="margin-top:10px;font-size:12px;text-align:center;color:#94a3b8">' +
      'build ' + esc((window.__BUILD || '') + (window.__LEC_MANIFEST && window.__LEC_MANIFEST.build ? ' · manifest ' + window.__LEC_MANIFEST.build : '')) +
      '</div>';
    return h;
  }
  window.__exportScreenBody = body;

  function renderScreen() {
    var hd = document.getElementById('hdr');
    var ap = document.getElementById('app');
    if (!hd || !ap) return;
    hd.innerHTML = '<button class="back" onclick="goHome()">&#8592; Home</button>' +
      '<div class="hrow"><h1>Export progress</h1></div>' +
      '<p dir="rtl">تصدير التقدم · كل اللي محفوظ على الجهاز في ملف واحد</p>';
    ap.innerHTML = body();
    window.scrollTo(0, 0);
  }

  window.goExport = function () {
    try { cur = 'export'; } catch (e) {}
    renderScreen();
  };

  /* the card on the home screen is the way in; it carries a live count from the manifest */
  function addCard() {
    try {
      if (typeof cur !== 'undefined' && cur) return;
      var app = document.getElementById('app');
      if (!app || app.querySelector('#exportcard')) return;
      var m = manifest();
      var n = m ? m.lectures.length : 0, ns = m ? (m.subjects || []).length : 0;
      var b = document.createElement('button');
      b.id = 'exportcard';
      b.className = 'card subj';
      b.innerHTML = '<h2>Export progress · تصدير التقدم</h2>' +
        '<div class="lec">Everything saved on this device in one file' +
        (n ? ' · ' + ns + ' subjects, ' + n + ' lectures' : '') + '</div>' +
        '<div class="lec" dir="rtl" style="margin-top:-4px">كل اللي محفوظ على الجهاز في ملف واحد، مع قائمة المواد والمحاضرات</div>';
      b.onclick = function () { window.goExport(); };
      app.insertBefore(b, app.firstChild);
    } catch (e) {}
  }

  /* small styles for the screen, added once */
  function addCss() {
    try {
      if (document.getElementById('exp-css')) return;
      var st = document.createElement('style');
      st.id = 'exp-css';
      st.textContent =
        '#exportcard .lec{direction:rtl;text-align:right}' +
        '.exp-h{font-size:15px;font-weight:800;color:var(--purple);margin-bottom:10px}' +
        '.exp-h .exp-n{float:right;font-size:12px;font-weight:700;color:var(--muted);background:#f1f0fb;border-radius:99px;padding:2px 9px}' +
        '.exp-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}' +
        '.exp-grid>div{background:#f7f6fd;border-radius:12px;padding:9px 11px;display:flex;flex-direction:column}' +
        '.exp-grid b{font-size:16px;color:var(--ink)}' +
        '.exp-grid span{font-size:11.5px;color:var(--muted)}' +
        '.exp-f{font-size:12px;color:var(--muted);margin-top:10px;line-height:1.5}' +
        '.exp-row{border-top:1px solid var(--line);padding:8px 0}' +
        '.exp-row:first-of-type{border-top:0}' +
        '.exp-t{font-size:13.5px;line-height:1.4}' +
        '.exp-s{font-size:11.5px;color:var(--muted);margin-top:2px}' +
        '.exp-row.on .exp-s{color:#16a34a}';
      document.head.appendChild(st);
    } catch (e) {}
  }

  var orig = window.render;
  if (typeof orig === 'function' && !orig.__exportProg) {
    var wrapped = function () {
      try {
        if (typeof cur !== 'undefined' && cur === 'export') { renderScreen(); return; }
      } catch (e) {}
      var r = orig.apply(this, arguments);
      try { addCard(); } catch (e) {}
      return r;
    };
    wrapped.__exportProg = 1;
    window.render = wrapped;
  }
  addCss();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { addCss(); addCard(); });
  else addCard();
})();
