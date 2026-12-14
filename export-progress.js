/* Export progress for my-3go.
   Adds a card at the top of the home screen that writes one JSON file holding everything the app
   keeps on this device: every localStorage key as stored, plus a per-subject, per-lecture summary
   (started, sections read, flashcards seen, quiz best and attempts, recall correct, percent) and the
   study plan. Nothing here changes app behaviour or touches lecture data. */
(function () {
  if (window.__exportProg) return;
  window.__exportProg = 1;

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function stamp(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + '_' + pad(d.getHours()) + pad(d.getMinutes());
  }
  function parse(v) { try { return JSON.parse(v); } catch (e) { return v; } }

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
    try { out.build = (typeof BUILD !== 'undefined') ? BUILD : null; } catch (e) {}

    /* this app's own keys, exactly as stored. Other apps live on the same origin and share
       localStorage, so anything not belonging to my-3go is skipped and only counted. */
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

    /* readable summary, per subject and per lecture */
    var subjects = [];
    try {
      Object.keys(SUBJECTS || {}).forEach(function (sk) {
        var d = SUBJECTS[sk] || {};
        var rows = [];
        (d.titles || []).forEach(function (t, ix) {
          var lid = sk + (ix + 1);
          var has = !!(typeof DATA !== 'undefined' && DATA[lid]);
          var s = (typeof S !== 'undefined' && S[lid]) ? S[lid] : null;
          var read = (s && s.read) ? s.read.length : 0;
          var flash = (s && s.flash) ? Object.keys(s.flash).filter(function (x) { return s.flash[x]; }).length : 0;
          var rec = (s && s.recall) ? Object.keys(s.recall).filter(function (x) { return s.recall[x]; }).length : 0;
          var pctv = null;
          try { if (has && typeof lecProgress === 'function') pctv = lecProgress(lid); } catch (e) {}
          rows.push({
            lecture: ix + 1,
            id: lid,
            title: t,
            inApp: has,
            started: !!(read || flash || rec || (s && s.quizAtt)),
            sectionsTotal: (has && DATA[lid].sections) ? DATA[lid].sections.length : 0,
            sectionsRead: read,
            flashcardsSeen: flash,
            quizTotal: (has && DATA[lid].quiz) ? DATA[lid].quiz.length : 0,
            quizBestPct: (s && s.quizBest) || 0,
            quizAttempts: (s && s.quizAtt) || 0,
            recallTotal: (has && DATA[lid].recall) ? DATA[lid].recall.length : 0,
            recallCorrect: rec,
            percent: pctv
          });
        });
        subjects.push({ key: sk, name: d.name || sk, lectures: rows });
      });
    } catch (e) { out.subjectError = String(e); }
    out.subjects = subjects;

    try { if (typeof planStats === 'function') out.plan = planStats(); } catch (e) {}
    return out;
  }

  window.__exportProgressData = build;

  window.exportProgress = function () {
    var name = 'my3go-progress-' + stamp() + '.json';
    try {
      var blob = new Blob([JSON.stringify(build(), null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { try { URL.revokeObjectURL(url); a.remove(); } catch (e) {} }, 2000);
      return name;
    } catch (e) { return 'error: ' + e; }
  };

  /* the card sits first on the home screen, styled like the app's other cards */
  function addCard() {
    try {
      if (typeof cur !== 'undefined' && cur) return;
      var app = document.getElementById('app');
      if (!app || app.querySelector('#exportcard')) return;
      var b = document.createElement('button');
      b.id = 'exportcard';
      b.className = 'card subj';
      b.innerHTML = '<h2>Export progress · تصدير التقدم</h2>' +
        '<div class="lec">One file with everything saved on this device, to send to your agent</div>';
      b.onclick = function () { window.exportProgress(); };
      app.insertBefore(b, app.firstChild);
    } catch (e) {}
  }

  var orig = window.render;
  if (typeof orig === 'function' && !orig.__exportProg) {
    var wrapped = function () { var r = orig.apply(this, arguments); addCard(); return r; };
    wrapped.__exportProg = 1;
    window.render = wrapped;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addCard);
  else addCard();
})();
