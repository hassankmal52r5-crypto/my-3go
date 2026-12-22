/* gate.js - the spaced-repetition gate on app open.

   What it is: when at least one lecture he has finished is due for review, the app opens on a
   timed MCQ round instead of the subject picker. He answers it, then the app opens normally. The
   round is built from the Doctor's own authored questions - the same items the lecture exam asks,
   the same four options, the same why - so there is no second question bank to keep in step.

   Which lectures count as finished: the app already owns this rule in window.__studiedL (boss
   passed at 100% and the next lecture in the subject opened; the last lecture of a subject needs
   the boss alone). The gate asks that function, it does not restate the rule.

   The schedule (S.gate.lec, one entry per finished lecture):
     b  box, 0..6, an index into IV
     d  the day this lecture comes back, "YYYY-MM-DD", compared as a string
     a  rounds it has been reviewed in, w  questions missed, t  last review (ms)
   After a round, per lecture:
     score >= 80%  -> b+1 (further out)      50-79% -> b unchanged (same step again)
     score <  50%  -> b-1 (sooner, never today: the shortest interval is one day)
   A wrong answer therefore shortens that lecture's next interval; it never repeats it immediately.

   How many questions: whatever the due set says, and nothing else. Every due lecture asks one
   question, and a lecture still in box 0-1 asks two, so the round is the size of what is due -
   no total, no cap, no fixed number. It grows as he finishes more lectures, because finishing a
   lecture is what puts it in the schedule: passing the boss seeds that lecture's first review one
   day out (the labTbNext hook below), so a lecture finished today is asked as soon as its first
   due date comes, and not before.

   The one exception is the first run, when there is no schedule yet and every lecture he has
   already finished has no recorded finish date. Seeding all of them "now" would open the app on
   a single enormous round, so the backlog is spread over the same interval ladder (IV) by its
   position in the subject order: the first day asks a share of it, the rest follows as the
   intervals diverge. From then on nothing is seeded in bulk - a new lecture is one lecture.

   Timer: 30 seconds per question, not one clock for the round. It is this module's own countdown
   and it does not touch the Doctor's (docStartQ/docTick own a DR session and the #dqtime pill);
   only the .qtime/.hot look is shared, which is the point.

   Offline: this file fetches nothing. The questions are read from window.__LECQ, which is what the
   lecture files write when they load - the same bytes the service worker caches and the APK keeps
   on disk - and the schedule lives in the app's own localStorage record. A gate that cannot build
   a question opens the app instead.

   Nothing here can leave him stuck: no due lecture, no loaded question file, or a question that
   does not validate all fall through to a normal open. index.html hides the app for 2.5 seconds
   while this file decides, and puts it back by itself if this file never arrives. */
(function () {
  "use strict";

  var IV = [1, 2, 3, 5, 8, 13, 21];   /* days between reviews, indexed by box */
  var SECS = 30;                       /* per-question countdown */
  var DATA_WAIT = 4000;                /* how long a due round waits for the lecture files */
  var HI = 0.8, LO = 0.5;              /* the two box thresholds */
  var SHAKY = 1;                       /* a lecture in box 0 or 1 asks two questions, above it one */

  var G = { on: false, qs: [], k: 0, lock: false, sel: -1, right: 0, miss: [], done: false, tend: 0, left: SECS };
  var TMR = null;
  var MEM = { lec: {} };               /* if the app's store cannot be written, the round still runs */
  var BOOTED = false;

  function p2(n) { return n < 10 ? "0" + n : "" + n; }
  function ymd(d) { return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()); }
  function today() { try { return dkey(); } catch (e) { return ymd(new Date()); } }
  function addDays(n) { var d = new Date(); d.setDate(d.getDate() + n); return ymd(d); }
  function saveStore() { try { if (typeof save === "function") save(); } catch (e) {} }

  function store() {
    try {
      if (typeof S !== "undefined" && S && typeof S === "object") {
        if (!S.gate || typeof S.gate !== "object") S.gate = {};
        if (!S.gate.lec || typeof S.gate.lec !== "object") S.gate.lec = {};
        return S.gate;
      }
    } catch (e) {}
    return MEM;
  }

  /* every lecture id the app actually holds a record for - not the files on disk: lec/ carries
     fourteen Clark lecture files the manifest does not list, and they never load. */
  function lecIds() {
    var out = [], D = null, k;
    try { D = DATA; } catch (e) { D = null; }
    if (!D) return out;
    for (k in D) { if (/^[a-z]+\d+$/.test(k) && D[k] && D[k].lec) out.push(k); }
    return out.sort();
  }
  function finished(l) {
    try { return !!(window.__studiedL && window.__studiedL(l)); } catch (e) { return false; }
  }
  /* The real questions for a lecture, or nothing. DATA is seeded from the manifest before the
     lecture files land (index.html applyManifest), so a lecture can have quiz.length > 0 while
     every item is an empty object: window.__LECQ is the record that the file itself arrived. */
  function questionsOf(l) {
    var p = window.__LECQ && window.__LECQ[l], q, i, it, ok = [];
    if (!p || !p.quiz || !p.quiz.length) return null;
    q = p.quiz;
    for (i = 0; i < q.length; i++) {
      it = q[i];
      if (it && typeof it.q === "string" && it.q && it.o && it.o.length >= 2 &&
          typeof it.a === "number" && it.a >= 0 && it.a < it.o.length) ok.push(i);
    }
    return ok.length ? { q: q, idx: ok } : null;
  }
  function shuf(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  /* Every finished lecture enters the schedule exactly once. A lecture met for the first time
     (finished before this feature, or finished on a device that has not opened since) is seeded
     `due` days out; passing the boss seeds its own lecture at +IV[0] through the hook below. */
  function seed(l, g, due) {
    g.lec[l] = { b: 0, d: due, a: 0, w: 0, t: 0 };
  }
  function sync() {
    var g = store(), ids = lecIds(), i, l, changed = false, fresh = !g.init;
    if (fresh) {
      /* the first run: spread the backlog over the ladder instead of asking all of it at once */
      for (i = 0; i < ids.length; i++) {
        l = ids[i];
        if (!finished(l) || g.lec[l]) continue;
        seed(l, g, addDays(IV[i % IV.length]));
        changed = true;
      }
      g.init = 1;
      changed = true;
    } else {
      for (i = 0; i < ids.length; i++) {
        l = ids[i];
        if (!finished(l) || g.lec[l]) continue;
        seed(l, g, addDays(IV[0]));
        changed = true;
      }
    }
    if (changed) saveStore();
    return g;
  }

  function dueList() {
    var g = store(), t = today(), out = [], l, e;
    for (l in g.lec) {
      e = g.lec[l];
      if (!e || !e.d || e.d > t) continue;
      if (!finished(l)) continue;
      out.push(l);
    }
    out.sort(function (a, b) {
      var A = g.lec[a] || {}, B = g.lec[b] || {};
      if (A.d !== B.d) return A.d < B.d ? -1 : 1;
      return (B.w || 0) - (A.w || 0);
    });
    return out;
  }

  function build() {
    var g = store(), due = dueList(), qs = [], i, j, l, s, pick, qi, it, ord, n, e;
    if (!due.length) return null;
    for (i = 0; i < due.length; i++) {
      l = due[i];
      s = questionsOf(l);
      if (!s) continue;                       /* file missing or unreadable: skip it, keep it due */
      e = g.lec[l] || {};
      n = Math.min(((e.b || 0) <= SHAKY ? 2 : 1), s.idx.length);
      pick = shuf(s.idx).slice(0, n);
      for (j = 0; j < pick.length; j++) {
        qi = pick[j];
        it = s.q[qi];
        ord = shuf(it.o.map(function (_, k) { return k; }));
        qs.push({
          lid: l, qi: qi, q: it.q,
          o: ord.map(function (k) { return it.o[k]; }),
          a: ord.indexOf(it.a),
          w: it.w || "",
          wx: Array.isArray(it.wx) ? ord.map(function (k) { return it.wx[k]; }) : null,
          ok: false
        });
      }
    }
    return qs.length ? qs : null;
  }

  /* ---------- the screen ---------- */
  /* the app's own drawn icons (index.html IC): an emoji is not an icon here, and a glyph the
     phone's font lacks draws as an empty box on the one screen he sees first */
  function icon(n) {
    try { if (typeof ic === "function") { var s = ic(n); if (s) return s; } } catch (e) {}
    return "";
  }
  function esc(x) {
    return String(x == null ? "" : x).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function hdrEl() { return document.getElementById("hdr"); }
  function appEl() { return document.getElementById("app"); }

  /* three sizes for the drawn icons this screen uses; the app's .ic is 16px by default */
  function style() {
    if (document.getElementById("gate-css")) return;
    try {
      var el = document.createElement("style");
      el.id = "gate-css";
      el.textContent = ".ltop .ic{width:18px;height:18px;vertical-align:-.2em}" +
        ".fb .ic{width:16px;height:16px;vertical-align:-.2em}" +
        ".gres{text-align:center;margin:4px 0 2px;color:#5b21b6}" +
        ".gres .ic{width:54px;height:54px;stroke-width:1.6}";
      (document.head || document.documentElement).appendChild(el);
    } catch (e) {}
  }

  function paintHead() {
    var h = hdrEl();
    if (!h) return;
    h.removeAttribute("data-subj");
    h.innerHTML = '<div class="hrow"><h1>مراجعة قبل ما تبدأ</h1></div>' +
      '<p>مش هتفتح التطبيق غير لما تخلّصها · spaced review</p>';
  }

  function paintTime() {
    var el = document.getElementById("gtime");
    if (!el) return;
    var s = G.lock ? Math.max(0, G.left) : Math.max(0, Math.ceil((G.tend - Date.now()) / 1000));
    el.textContent = p2(Math.floor(s / 60)) + ":" + p2(s % 60);
    if (s <= 10) el.classList.add("hot"); else el.classList.remove("hot");
  }

  function paint() {
    var a = appEl();
    if (!a) return;
    paintHead();
    style();
    if (G.done) { paintDone(a); return; }
    var it = G.qs[G.k], h, i, cls, d, name;
    try { d = DATA[it.lid] || {}; } catch (e) { d = {}; }
    name = esc(d.lec || it.lid);
    h = '<div class="card">' +
      '<div class="ltop"><b>' + icon("refresh") + " مراجعة</b><span class=\"small\">" + (G.k + 1) + "/" + G.qs.length +
      ' <span class="qtime" id="gtime">' + p2(Math.floor(SECS / 60)) + ":" + p2(SECS % 60) + "</span></span></div>" +
      '<div class="small" dir="rtl" style="text-align:right">' + name + "</div>" +
      '<div class="q" dir="ltr" style="text-align:left;margin-top:8px">' + it.q + "</div>";
    for (i = 0; i < it.o.length; i++) {
      cls = "opt";
      if (G.lock) {
        if (i === it.a) cls += " ok";
        else if (i === G.sel) cls += " bad";
      }
      h += '<button class="' + cls + '"' + (G.lock ? " disabled" : "") +
        ' onclick="__GATE.pick(' + i + ')" dir="ltr">' + it.o[i] + "</button>";
    }
    if (G.lock) {
      var ok = G.sel === it.a, why;
      if (ok) why = it.w || "";
      else {
        var w = (it.wx && G.sel >= 0 && it.wx[G.sel])
          ? String(it.wx[G.sel]).replace(/^\s*(correct|right|wrong|not quite)\s*:\s*/i, "") : "";
        why = w || it.w || "";
      }
      h += '<div class="fb ' + (ok ? "ok" : "bad") + '">' + (ok ? icon("check") + " صح" : (G.sel < 0 ? icon("refresh") + " خلص الوقت" : icon("cross") + " غلط")) +
        (why ? '<span class="ar" dir="auto">' + esc(why) + "</span>" : "") + "</div>" +
        '<button class="btn" onclick="__GATE.next()">' + (G.k >= G.qs.length - 1 ? "النتيجة" : "التالي") + "</button>";
    } else {
      h += '<div class="small" dir="rtl" style="text-align:right;margin-top:10px">اختار إجابة واحدة. لو الوقت خلص بتتحسب غلط والباقي بيكمّل.</div>';
    }
    a.innerHTML = h + "</div>";
    paintTime();
  }

  function paintDone(a) {
    var tot = G.qs.length, p = tot ? Math.round(G.right * 100 / tot) : 0, per = {}, i, it, h;
    for (i = 0; i < G.qs.length; i++) {
      it = G.qs[i];
      if (!per[it.lid]) per[it.lid] = { n: 0, c: 0 };
      per[it.lid].n++;
      if (it.ok) per[it.lid].c++;
    }
    h = '<div class="card center">' +
      '<div class="gres">' + icon(p >= 80 ? "check" : "refresh") + "</div>" +
      '<div class="score-big">' + G.right + "/" + tot + "</div>" +
      "<p><b>" + p + "%</b> · " + Object.keys(per).length + " محاضرة</p>" +
      '<div class="small" dir="rtl">' + nextLines(per) + "</div>" +
      '<button class="btn" onclick="__GATE.close()">افتح التطبيق</button></div>';
    if (G.miss.length) {
      h += '<div class="card"><b>راجع الأسئلة دي:</b>';
      for (i = 0; i < G.miss.length; i++) {
        it = G.miss[i];
        h += '<div class="missed"><b>' + it.q + "</b><br>Correct: " + it.o[it.a] +
          (it.w ? '<span class="ar" style="display:block;direction:rtl;text-align:right;color:#57534e">' + esc(it.w) + "</span>" : "") + "</div>";
      }
      h += "</div>";
    }
    a.innerHTML = h;
  }

  function nextLines(per) {
    var g = store(), out = [], l, e, days, nm;
    for (l in per) {
      e = g.lec[l];
      if (!e || !e.d) continue;
      days = Math.round((new Date(e.d + "T00:00:00") - new Date(today() + "T00:00:00")) / 86400000);
      try { nm = DATA[l] && DATA[l].lec ? DATA[l].lec : l; } catch (x) { nm = l; }
      /* dir=auto per line: a Latin lecture name followed by Arabic flips word order without it */
      out.push('<div dir="auto" style="margin-top:4px">' + esc(nm) + " · بترجع " + (days <= 0 ? "قريب" : days === 1 ? "بكرة" : "بعد " + days + " يوم") + "</div>");
    }
    return out.join("<br>");
  }

  /* ---------- the round ---------- */
  function startTimer() {
    stopTimer();
    G.tend = Date.now() + SECS * 1000;
    G.left = SECS;
    TMR = setInterval(tick, 250);
  }
  function stopTimer() { if (TMR) { clearInterval(TMR); TMR = null; } }
  function tick() {
    if (!G.on || G.done || G.lock) { stopTimer(); return; }
    var s = Math.max(0, Math.ceil((G.tend - Date.now()) / 1000));
    G.left = s;
    paintTime();
    if (s <= 0) timeUp();
  }

  function record(it, ok) {
    /* the app's own recorder for one answer: the lab's per-question box, the streak and the heat */
    try { if (window.labRec) window.labRec(it.lid + "|q|" + it.qi, !!ok); } catch (e) {}
    try { if (typeof logAct === "function") logAct("q", !!ok, it.lid); } catch (e) {}
  }

  function pick(i) {
    if (!G.on || G.lock || G.done) return;
    var it = G.qs[G.k], ok = i === it.a;
    G.lock = true; G.sel = i;
    G.left = Math.max(0, Math.ceil((G.tend - Date.now()) / 1000));
    stopTimer();
    it.ok = ok;
    if (ok) G.right++; else G.miss.push(it);
    record(it, ok);
    paint();
  }

  function timeUp() {
    if (!G.on || G.lock || G.done) return;
    var it = G.qs[G.k];
    G.lock = true; G.sel = -1; G.left = 0;
    stopTimer();
    it.ok = false;
    G.miss.push(it);
    record(it, false);
    paint();
  }

  function next() {
    if (!G.on || !G.lock || G.done) return;
    if (G.k >= G.qs.length - 1) { finish(); return; }
    G.k++; G.lock = false; G.sel = -1;
    paint();
    startTimer();
  }

  /* Every lecture that was asked gets its next day, and the schedule is written here - before the
     result screen, so a reload on the result screen cannot lose it. */
  function finish() {
    var g = store(), per = {}, i, it, l, e, sc, t = today();
    for (i = 0; i < G.qs.length; i++) {
      it = G.qs[i];
      if (!per[it.lid]) per[it.lid] = { n: 0, c: 0 };
      per[it.lid].n++;
      if (it.ok) per[it.lid].c++;
    }
    for (l in per) {
      e = g.lec[l] || (g.lec[l] = { b: 0, d: t, a: 0, w: 0, t: 0 });
      sc = per[l].n ? per[l].c / per[l].n : 0;
      if (sc >= HI) e.b = Math.min(IV.length - 1, (e.b || 0) + 1);
      else if (sc < LO) e.b = Math.max(0, (e.b || 0) - 1);
      e.a = (e.a || 0) + 1;
      e.w = (e.w || 0) + (per[l].n - per[l].c);
      e.d = addDays(IV[e.b || 0]);
      e.t = Date.now();
    }
    g.last = t;
    g.runs = (g.runs || 0) + 1;
    saveStore();
    G.done = true;
    stopTimer();
    paint();
    try { window.scrollTo(0, 0); } catch (e2) {}
  }

  /* ---------- opening and closing the gate ---------- */
  function open() {
    var i, h = document.documentElement;
    G.on = true;
    G.k = 0; G.lock = false; G.sel = -1; G.right = 0; G.miss = []; G.done = false;
    for (i = 0; i < G.qs.length; i++) G.qs[i].ok = false;
    window.__GATE_ON = 1;
    /* the class that hides the app until this file decides is for the app, not for the gate: the
       gate paints into #app, so leaving it on is a blank screen with a round behind it. */
    h.className = h.className.replace(/\s*gate-wait/g, "");
    paint();
    startTimer();
    try { window.scrollTo(0, 0); } catch (e) {}
  }

  function close() {
    var h = document.documentElement;
    G.on = false; G.done = false;
    stopTimer();
    window.__GATE_ON = 0;
    h.className = h.className.replace(/\s*gate-wait/g, "");
    try { render(); } catch (e) {}
  }

  /* Nothing is due, or nothing could be built: open the app, and say nothing about it. */
  function release() {
    var h = document.documentElement;
    h.className = h.className.replace(/\s*gate-wait/g, "");
    window.__GATE_PENDING = 0;
  }

  /* The lecture files arrive after this script: wait for them, but never more than DATA_WAIT.
     A lecture whose file is not there yet simply is not asked this round; the gate only opens
     when at least one question could be built. Nothing due needs no data at all, so that path
     opens the app at once. */
  function boot() {
    if (BOOTED) return;
    BOOTED = true;
    /* Exam mode does not open the app on a round. The round is a review of lectures he has already
       finished, and it is the one thing in the app that holds the screen before he has asked for
       anything; in the weeks before an exam it is the app getting in the way. Nothing is lost: the
       schedule is untouched, so every lecture that was due is still due, and the first open after
       the mode goes off asks them. */
    try { if (window.__examQuiet && window.__examQuiet()) { release(); return; } } catch (e) {}
    var waited = 0, step = 250;
    (function attempt() {
      var qs = null, due = [], missing = 0, i;
      try { sync(); } catch (e) {}
      try { due = dueList(); } catch (e) { due = []; }
      if (!due.length) { release(); return; }
      /* A lecture whose file has not landed yet is not asked - but the round should not open on
         half the due set either. Wait until every due lecture has its questions, or until the
         deadline, whichever comes first; then open with what is there. */
      for (i = 0; i < due.length; i++) { try { if (!questionsOf(due[i])) missing++; } catch (e) { missing++; } }
      try { qs = build(); } catch (e) { qs = null; }
      if (qs && (!missing || waited >= DATA_WAIT)) { G.qs = qs; open(); return; }
      waited += step;
      if (waited >= DATA_WAIT) { if (qs) { G.qs = qs; open(); } else release(); return; }
      setTimeout(attempt, step);
    })();
  }

  /* render() is the one path every screen goes through. While the gate is on, nothing else draws;
     the wrapper is installed after every other module (gate.js is the last script in index.html),
     so it is the outermost of the render wrappers. */
  function hook() {
    try {
      var inner = render;
      if (typeof inner === "function" && !inner.__gate) {
        var wrapped = function () {
          if (G.on) { paint(); return; }
          return inner.apply(this, arguments);
        };
        wrapped.__gate = 1;
        render = wrapped;
      }
    } catch (e) {}
  }

  /* The moment a lecture becomes finished is either the boss that opens the next one, or the
     opening of that next lecture - whichever comes last, which is usually the opening. Both hooks
     run after the app's own handler and do the same thing: any finished lecture the schedule has
     not seen yet enters it one day out, so the lecture he just finished is asked as soon as its
     first due date comes and not at the next open. A lecture already in the rotation is never
     re-seeded. */
  function seedNew() {
    try {
      var g = store(), ids = lecIds(), i, l, changed = false;
      for (i = 0; i < ids.length; i++) {
        l = ids[i];
        if (g.lec[l] || !finished(l)) continue;
        seed(l, g, addDays(IV[0]));
        changed = true;
      }
      if (changed) saveStore();
    } catch (e) {}
  }
  function wrapFn(name) {
    try {
      var prev = window[name];
      if (typeof prev !== "function" || prev.__gate) return;
      var wrapped = function () {
        var r = prev.apply(this, arguments);
        seedNew();
        return r;
      };
      wrapped.__gate = 1;
      window[name] = wrapped;
    } catch (e) {}
  }
  function hookBoss() { wrapFn("labTbNext"); wrapFn("goLec"); }

  window.__GATE = {
    due: function () { try { return dueList(); } catch (e) { return []; } },
    build: function () { try { return build(); } catch (e) { return null; } },
    sync: function () { try { return sync(); } catch (e) { return null; } },
    state: function () { return G; },
    store: store,
    today: today,
    addDays: addDays,
    pick: function (i) { pick(i); },
    next: function () { next(); },
    close: function () { close(); },
    finish: function () { finish(); },
    release: release,
    boot: boot
  };

  try { hook(); } catch (e) {}
  try { hookBoss(); } catch (e) {}
  try {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
    else boot();
  } catch (e) {}
})();
