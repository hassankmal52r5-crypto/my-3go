/* cumul.js — المراجعة التراكمية: one sitting drawn from every lecture already finished in a subject.

   Additive by design, the same discipline as review.js:
   - its own file, its own styles (every class prefixed cr-), its own overlay node, its own storage key;
   - it replaces no render function, no tab, no quiz, no timer, and it writes no progress key of the
     app's shape: what it writes into his progress it writes through the app's own records, with
     their own fields;
   - it only looks at the lecture list after it is drawn and puts one card at the top of that list;
   - the questions it draws come from DATA and the app's own progress (window.lecDone), never from a copy.

   Where it lives: the subject's lecture list, as its own card above Lecture 1. That is the screen where
   he already picks what to study, so "review everything I finished in this subject" belongs there and
   nowhere else — never inside a lecture, never inside a lecture's exam.

   An answer here is an answer like any other (23 Dec): it is recorded through the app's own four
   records, the same calls every other answering surface makes, so it moves the question's SRS box
   and its due day, the trap bank, the day's activity log (which is what the streak and the heat are
   counted from) and XP. What is due is read back from those same two records with the same test the
   lab's own due-today number makes, so the two screens cannot disagree about the same lecture. This
   file still keeps its own key for the sitting on screen and nothing else.

   Nothing here runs unless a subject screen is on and at least one of its lectures is finished. */
(function () {
  "use strict";
  if (window.__crCumul) return;
  window.__crCumul = true;

  var KEY = "my3go.cumul.v1";   /* the only key this file ever writes */
  var SIZE = 12;                /* questions in one sitting */

  /* ---------- reading the app through its own records ---------- */
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? d : v; } catch (e) { return d; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function prog() { try { if (typeof S !== "undefined" && S) return S; } catch (e) {} return jget("my3go_v1", {}); }
  function dta(lid) { try { if (typeof DATA !== "undefined" && DATA[lid]) return DATA[lid]; } catch (e) {} return null; }
  /* A lecture file arrives the first time it is opened, so until then DATA holds a stub with the right
     number of questions and no options in them. A stub must never reach a sitting: it has nothing to
     draw and no answer to mark. */
  function loaded(lid) {
    var d = dta(lid);
    return !!(d && !d.lazy && d.quiz && d.quiz.length && d.quiz[0] && d.quiz[0].o && d.quiz[0].o.length);
  }
  function curId() { try { if (typeof cur !== "undefined") return cur; } catch (e) {} return null; }
  function subjOfPage() { var c = curId(); return (typeof c === "string" && c.indexOf("subj:") === 0) ? c.slice(5) : null; }

  /* the subject's lectures, in the app's own order, from the app's own manifest */
  function lecIds(subj) {
    var out = [], man = (window.__LEC_MANIFEST && window.__LEC_MANIFEST.lectures) || [];
    for (var i = 0; i < man.length; i++) {
      var id = man[i] && man[i].id;
      if (!id) continue;
      var m = /^([a-z]+)(\d+)$/.exec(id);
      if (m && m[1] === subj) out.push({ id: id, n: +m[2] });
    }
    out.sort(function (a, b) { return a.n - b.n; });
    return out.map(function (x) { return x.id; });
  }

  /* the lectures this mode may draw from: finished by the app's own rule, and not locked */
  function finished(subj) {
    var ids = lecIds(subj), out = [];
    for (var i = 0; i < ids.length; i++) {
      var l = ids[i];
      try {
        if (!dta(l)) continue;
        if (!(window.lecDone && window.lecDone(l))) continue;
        if (window.lecLocked && window.lecLocked(l)) continue;
        out.push(l);
      } catch (e) {}
    }
    return out;
  }

  function dayKey(d) { d = d || new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function today() { return dayKey(new Date()); }
  /* One offer a day per subject, and never for fewer than this many due questions. */
  var OFFER_KEY = "m3go.cr.offer", OFFER_MIN = 5;

  /* ---------- what is due: the app's own two records, read the way the lab reads them ----------
     Two records already hold what he answered and what he got wrong, both written by the app when
     he answers:
       S.lab.srs["<lid>|q|<n>"]   the question's box, the day it comes back (.d) and its counts (.b, .a, .w);
       S.lab.traps["<lid>|q|<n>"]   the questions he fell into the trap on, with their own day (.d).
     A question is due when either record says it comes back today: .d <= today, which is the exact
     test the lab's own due-today count (dueKeys) and its trap bank (trapKeys) make. One schedule for
     the whole app, so the card and the lab give one answer about the same lecture. Nothing new is
     stored, and the day is the app's own "YYYY-MM-DD" string, compared as a string, as it is there. */
  function duePool(S, lid) {
    var srs = (S.lab && S.lab.srs) || {}, tr = (S.lab && S.lab.traps) || {}, t = today(), out = {};
    for (var k in srs) {
      var p = String(k).split("|");
      if (p[0] !== lid || p[1] !== "q") continue;
      if (!(srs[k].d <= t)) continue;
      out[p[2]] = Math.max(out[p[2]] || 0, srs[k].w || 0);
    }
    for (var j in tr) {
      var q = String(j).split("|");
      if (q[0] !== lid || q[1] !== "q") continue;
      if (!(tr[j].d <= t)) continue;
      out[q[2]] = Math.max(out[q[2]] || 0, tr[j].w || 1);
    }
    var a = [];
    for (var i in out) a.push({ qi: +i, w: out[i] });
    a.sort(function (x, y) { return (y.w - x.w) || (x.qi - y.qi); });
    return a;
  }

  function dueLectures(subj) {
    var ls = finished(subj), S = prog(), out = [];
    for (var i = 0; i < ls.length; i++) {
      var lid = ls[i];
      if (!loaded(lid)) continue;             /* the file is not here yet; ask for it, do not guess */
      var pool = duePool(S, lid);
      if (!pool.length) continue;             /* nothing of his comes back there today */
      out.push({ lid: lid, pool: pool });
    }
    return out;
  }

  /* the draw: what is due in each lecture, most-missed first, lectures interleaved */
  function draw(subj) {
    var due = dueLectures(subj), lists = [];
    for (var i = 0; i < due.length; i++) {
      var d = dta(due[i].lid), a = [];
      for (var j = 0; j < due[i].pool.length; j++) {
        var x = due[i].pool[j], qq = d && d.quiz && d.quiz[x.qi];
        if (qq && qq.o && qq.o.length) a.push({ k: due[i].lid + "|q|" + x.qi, lid: due[i].lid, qi: x.qi, p: x.w });
      }
      if (a.length) lists.push({ lid: due[i].lid, a: a, i: 0 });
    }
    if (!lists.length) return { keys: [] };
    var n = Math.min(SIZE, lists.reduce(function (t, L) { return t + L.a.length; }, 0));
    var picked = [], used = {};
    while (picked.length < n) {
      var best = null;
      for (var t = 0; t < lists.length; t++) {
        var L = lists[t];
        if (L.i >= L.a.length) continue;
        if (best === null || L.a[L.i].p > best.a[best.i].p) best = L;
      }
      if (best === null) break;
      picked.push(best.a[best.i]); used[best.lid] = 1; best.i++;
    }
    return { keys: picked };
  }

  /* ---------- the sitting: questions, order, answers, time ---------- */
  function sitting(subj) {
    var st = jget(KEY, {});
    var s = st && st[subj];
    return s && s.keys && s.keys.length ? s : null;
  }
  function putSitting(s) {
    var st = jget(KEY, {});
    if (!st || typeof st !== "object") st = {};
    st[s.subj] = s;
    jset(KEY, st);
  }
  function newSitting(subj) {
    var d = draw(subj);
    if (!d.keys.length) return null;
    var keys = [];
    for (var i = 0; i < d.keys.length; i++) {
      var x = d.keys[i], q = dta(x.lid).quiz[x.qi];
      var ord = [];
      for (var j = 0; j < q.o.length; j++) ord.push(j);
      for (var j2 = ord.length - 1; j2 > 0; j2--) { var r = Math.floor(Math.random() * (j2 + 1)), tv = ord[j2]; ord[j2] = ord[r]; ord[r] = tv; }
      keys.push({ k: x.k, lid: x.lid, qi: x.qi, ord: ord, a: ord.indexOf(q.a) });
    }
    return { subj: subj, keys: keys, i: 0, ans: [], sec: 0, done: false, at: Date.now() };
  }

  /* ---------- recording an answer: the app's own four records ----------
     Every answering surface in the app records through the same calls, and this one used to make
     none of them, so its answers moved nothing:
       window.labRec(key, ok)        the app's rec(): the question's SRS box, its right/wrong counts
                                     and the day it comes back;
       window.__trapRec(key, pick, ok) the trap bank: a wrong pick is recorded with the option that
                                     fooled him, a right one walks an existing trap one step out;
       logAct("q", ok, lid)          the day's activity log, which the streak, the heat and the plan
                                     are counted from;
       window.addXP(10)              the XP award the chest and the level card read, on a right
                                     answer, the same 10 the app's other question drills give.
     Once per question: the caller has already refused a second tap. `pick` is the option's own
     index, mapped back out of the shuffled order the sitting draws, because the trap bank stores
     the option he actually chose, not its position on this screen. */
  function record(key, lid, pick, ok) {
    try { if (window.labRec) window.labRec(key, ok); } catch (e) {}
    try { if (window.__trapRec) window.__trapRec(key, pick, ok); } catch (e) {}
    try { if (typeof logAct === "function") logAct("q", ok, lid); } catch (e) {}
    try { if (ok && window.addXP) window.addXP(10); } catch (e) {}
  }

  /* The order a saved key was built with, and where the right answer sits in it. A sitting saved
     before an app update can carry an order that no longer fits the question; then the question is
     read in its own order and the answer is read the same way, so the screen, the marking and what
     is recorded all agree. */
  function orderOf(key, q) {
    if (key.ord && q && key.ord.length === q.o.length) return { ord: key.ord, at: key.a };
    var ord = [];
    if (q) for (var i = 0; i < q.o.length; i++) ord.push(i);
    return { ord: ord, at: q ? q.a : -1 };
  }

  function lecNo(lid) { var m = /(\d+)$/.exec(lid); return m ? +m[1] : 0; }
  function subjName(subj) {
    try { if (typeof SUBJECTS !== "undefined" && SUBJECTS[subj]) return SUBJECTS[subj].short || SUBJECTS[subj].name || subj; } catch (e) {}
    try { var s = (window.__LEC_MANIFEST && window.__LEC_MANIFEST.subjects) || []; for (var i = 0; i < s.length; i++) if (s[i].key === subj) return s[i].short || s[i].name || subj; } catch (e) {}
    return subj;
  }

  /* ---------- drawing ---------- */
  function esc(t) { return String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function mmss(s) { s = Math.max(0, Math.round(s)); return ("0" + Math.floor(s / 60)).slice(-2) + ":" + ("0" + (s % 60)).slice(-2); }

  var CSS = [
    /* the sitting */
    /* The sitting is a sheet that comes up over the screen he is on, the way the profile sheet does:
       a dim scrim, a rounded panel, and the screen underneath still there when it goes. It opens on a
       subject screen by itself, and it can be put down without answering a thing - the scrim, the X,
       the phone's back, or a drag down on the handle - and then the sitting waits, exactly as it was,
       for the next time he opens that subject. */
    "#crScrim{position:fixed;inset:0;z-index:2147483200;background:rgba(30,27,75,.62);display:flex;align-items:center;justify-content:center;padding:16px;",
    "font-family:system-ui,-apple-system,'Segoe UI',sans-serif;direction:rtl;opacity:0;transition:opacity .18s ease}",
    "#crScrim.on{opacity:1}",
    "#crScrim .cr-wrap{width:100%;max-width:380px;max-height:86vh;display:flex;flex-direction:column;background-color:#faf8ff;",
    "border-radius:22px;overflow:hidden;box-shadow:0 18px 50px rgba(10,4,32,.45);transform:scale(.96);transition:transform .2s ease}",
    "#crScrim.on .cr-wrap{transform:none}",
    "#crScrim .cr-grab{flex:none;padding:9px 0 4px;display:flex;justify-content:center;touch-action:none;cursor:grab}",
    "#crScrim .cr-grab i{display:block;width:38px;height:4px;border-radius:99px;background:#d9d2ee}",
    "#crScrim .cr-top{flex:none;padding:14px 16px 10px;background-color:#fff;border-bottom:1px solid #f0ebfd}",
    "#crScrim .cr-row{display:flex;align-items:center;gap:10px}",
    "#crScrim .cr-x{flex:none;width:34px;height:34px;border:0;border-radius:11px;background:#f4f1fd;color:#5b21b6;",
    "font-size:16px;font-weight:800;line-height:1;cursor:pointer}",
    "#crScrim .cr-h1{font:800 13.5px/1.3 system-ui,sans-serif;color:#2e1065}",
    "#crScrim .cr-h2{font:700 11px/1.4 system-ui,sans-serif;color:#9aa0ac;margin-top:2px}",
    "#crScrim .cr-meta{margin-inline-start:auto;text-align:left;font:800 12px/1.3 system-ui,sans-serif;color:#5b21b6;",
    "font-variant-numeric:tabular-nums}",
    "#crScrim .cr-bar{height:6px;border-radius:99px;background:#efeafb;margin-top:11px;overflow:hidden}",
    "#crScrim .cr-bar i{display:block;height:100%;background:#7c3aed;border-radius:99px;transition:width .25s}",
    "#crScrim .cr-body{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:14px 16px 26px}",
    "#crScrim .cr-tag{display:inline-flex;align-items:center;gap:5px;padding:4px 9px;border-radius:99px;background:#f3eefc;",
    "color:#5b21b6;font:800 10.5px/1 system-ui,sans-serif}",
    "#crScrim .cr-q{margin-top:10px;font:800 16px/1.55 system-ui,sans-serif;color:#111827;direction:ltr;text-align:left}",
    "#crScrim .cr-opts{margin-top:12px}",
    "#crScrim .cr-opt{display:flex;gap:10px;width:100%;text-align:left;background-color:#fff;border:2px solid #ece7f9;border-radius:13px;",
    "padding:11px 12px;margin:8px 0;font:600 14px/1.45 system-ui,sans-serif;color:#1f2937;direction:ltr;cursor:pointer;",
    "-webkit-tap-highlight-color:transparent}",
    "#crScrim .cr-opt .cr-l{flex:none;width:21px;height:21px;border-radius:7px;background:#f3eefc;color:#5b21b6;",
    "font:800 11.5px/21px system-ui,sans-serif;text-align:center}",
    "#crScrim .cr-opt.ok{border-color:#34d399;background-color:#ecfdf5}",
    "#crScrim .cr-opt.ok .cr-l{background:#059669;color:#fff}",
    "#crScrim .cr-opt.bad{border-color:#fca5a5;background-color:#fef2f2}",
    "#crScrim .cr-opt.bad .cr-l{background:#dc2626;color:#fff}",
    "#crScrim .cr-opt.gone{opacity:.45}",
    "#crScrim .cr-fb{margin-top:12px;padding:11px 12px;border-radius:13px;font:600 13px/1.65 system-ui,sans-serif}",
    "#crScrim .cr-fb.good{background-color:#ecfdf5;color:#065f46}",
    "#crScrim .cr-fb.bad{background-color:#fef2f2;color:#991b1b}",
    "#crScrim .cr-fb b{display:block;font-size:11px;letter-spacing:.03em;text-transform:uppercase;opacity:.75;margin-bottom:4px}",
    "#crScrim .cr-fb .cr-why{display:block;margin-top:6px;color:#4b5563;direction:ltr;text-align:left}",
    "#crScrim .cr-btn{display:block;width:100%;border:0;background:#5b21b6;color:#fff;border-radius:14px;padding:14px;",
    "font:800 15px/1 system-ui,sans-serif;margin-top:14px;cursor:pointer}",
    "#crScrim .cr-btn.ghost{background-color:#fff;color:#5b21b6;box-shadow:inset 0 0 0 2px #e6ddfa}",
    "#crScrim .cr-big{font:900 46px/1.1 system-ui,sans-serif;text-align:center;color:#5b21b6}",
    "#crScrim .cr-pct{text-align:center;font:900 15px/1.3 system-ui,sans-serif;color:#7c3aed;margin-top:6px}",
    "#crScrim .cr-sub{text-align:center;font:700 12.5px/1.6 system-ui,sans-serif;color:#6b7280;margin-top:2px}",
    "#crScrim .cr-tbl{width:100%;border-collapse:collapse;margin-top:12px}",
    "#crScrim .cr-tbl td{padding:7px 2px;border-bottom:1px solid #f1ecfb;font:700 12.5px/1.4 system-ui,sans-serif;color:#374151}",
    "#crScrim .cr-tbl td:last-child{text-align:left;font-variant-numeric:tabular-nums;color:#5b21b6}",
    "#crScrim .cr-miss{margin-top:10px;padding:10px 12px;border-radius:12px;background-color:#fff;border:1px solid #f1ecfb}",
    "#crScrim .cr-miss .cr-mq{font:700 12.5px/1.5 system-ui,sans-serif;color:#374151;direction:ltr;text-align:left}",
    "#crScrim .cr-miss .cr-ma{margin-top:4px;font:700 12px/1.5 system-ui,sans-serif;color:#065f46;direction:ltr;text-align:left}",
    "#crScrim .cr-miss .cr-ml{margin-top:3px;font:700 10.5px/1.3 system-ui,sans-serif;color:#9aa0ac}",
    /* the same screens at night, on the app's own theme switch */
    'html[data-theme="night"] #crScrim{background:rgba(3,2,10,.74)}',
    'html[data-theme="night"] #crScrim .cr-grab i{background:#3a3260}',
    'html[data-theme="night"] #crScrim .cr-wrap{background-color:#0d0a20}',
    'html[data-theme="night"] #crScrim .cr-top{background-color:#151129;border-bottom-color:#2a2547}',
    'html[data-theme="night"] #crScrim .cr-h1{color:#e8e3ff}',
    'html[data-theme="night"] #crScrim .cr-h2{color:#a9a3c9}',
    'html[data-theme="night"] #crScrim .cr-meta{color:#c4b5fd}',
    'html[data-theme="night"] #crScrim .cr-x{background:#241a4d;color:#c4b5fd}',
    'html[data-theme="night"] #crScrim .cr-bar{background:#241a4d}',
    'html[data-theme="night"] #crScrim .cr-q{color:#f3f0ff}',
    'html[data-theme="night"] #crScrim .cr-tag{background:#241a4d;color:#c4b5fd}',
    'html[data-theme="night"] #crScrim .cr-opt{background-color:#171137;border-color:#2c2550;color:#e5e1f5}',
    'html[data-theme="night"] #crScrim .cr-opt .cr-l{background:#241a4d;color:#c4b5fd}',
    'html[data-theme="night"] #crScrim .cr-opt.ok{border-color:#059669;background-color:#0d2b23}',
    'html[data-theme="night"] #crScrim .cr-opt.bad{border-color:#b91c1c;background-color:#2a1218}',
    'html[data-theme="night"] #crScrim .cr-fb.good{background-color:#0d2b23;color:#a7f3d0}',
    'html[data-theme="night"] #crScrim .cr-fb.bad{background-color:#2a1218;color:#fecaca}',
    'html[data-theme="night"] #crScrim .cr-fb .cr-why{color:#cfcbe0}',
    'html[data-theme="night"] #crScrim .cr-btn.ghost{background-color:#171137;color:#c4b5fd;box-shadow:inset 0 0 0 2px #332c56}',
    'html[data-theme="night"] #crScrim .cr-big{color:#c4b5fd}',
    'html[data-theme="night"] #crScrim .cr-pct{color:#a78bfa}',
    'html[data-theme="night"] #crScrim .cr-sub{color:#a9a3c9}',
    'html[data-theme="night"] #crScrim .cr-tbl td{color:#d6d1e8;border-bottom-color:#2a2547}',
    'html[data-theme="night"] #crScrim .cr-tbl td:last-child{color:#c4b5fd}',
    'html[data-theme="night"] #crScrim .cr-miss{background-color:#171137;border-color:#2a2547}',
    'html[data-theme="night"] #crScrim .cr-miss .cr-mq{color:#d6d1e8}',
    'html[data-theme="night"] #crScrim .cr-miss .cr-ma{color:#6ee7b7}',

    /* the home card's line: the same sentence the lecture list's card carries, one screen earlier, so
       he sees before he taps that a sitting is waiting there. It takes the subject's own colour, which
       the card already carries as --nA, and it is built like every other raised surface in the app:
       a light top edge, a soft shadow below and slightly right, no ring and no flat fill. */
    ".cr-hm{display:inline-flex;align-items:center;gap:6px;margin:-4px 0 2px;padding:5px 9px;border-radius:999px;",
    "background:rgba(var(--nA),.11);border:1px solid rgba(var(--nA),.28);color:var(--ink);",
    "box-shadow:inset 0 1px 0 rgba(255,255,255,.85),0 2px 5px rgba(var(--nA),.20),0 1px 2px rgba(24,16,60,.07);",
    "font:800 10.5px/1.3 system-ui,-apple-system,'Segoe UI',sans-serif;direction:rtl;white-space:normal;max-width:100%;text-align:center}",
    /* The chip is no longer inside the card's button: a button inside a button is not HTML, and the
       press on it bubbled to the card and opened the lecture list instead of the review. It sits in
       a wrapper over the card now, at the card's own bottom edge, and answers its own press. */
    ".subjwrap{position:relative;display:block}",
    ".subjwrap>.cr-hm{position:absolute;inset-inline-start:18px;bottom:12px;margin:0;z-index:2;max-width:calc(100% - 36px)}",
    ".subjwrap>.cr-hm:active{transform:translateY(1px)}",
    ".cr-hm-ico{display:flex;color:rgb(var(--nA))}.cr-hm-ico svg{width:12px;height:12px}",
    ".cr-hm-n{color:var(--muted);font-weight:700}",
    ".cr-hm-go{color:rgb(var(--nA));font-weight:900}",
    'html[data-theme="night"] .cr-hm{background:rgba(var(--nA),.20);border-color:rgba(var(--nA),.42);color:#efeaff;',
    "box-shadow:inset 0 1px 0 rgba(255,255,255,.10),0 3px 9px rgba(6,3,22,.55),0 0 16px rgba(var(--nA),.20)}",
    'html[data-theme="night"] .cr-hm-n{color:#c9c3e6}'
  ].join("");

  var LAYERS = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.2 3.4 7.6 12 12l8.6-4.4z"/><path d="M3.4 12.4 12 16.8l8.6-4.4"/><path d="M3.4 17.2 12 21.6l8.6-4.4"/></svg>';
  var PLAY = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.6 4.4 19.4 12 6.6 19.6z"/></svg>';

  function style() {
    if (document.getElementById("crCss")) return;
    var s = document.createElement("style");
    s.id = "crCss";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ---------- the sitting overlay ---------- */
  var tick = 0, tmr = 0, open = null;   /* open = the sitting on screen */

  function top(s) {
    var n = s.keys.length, pos = Math.min(s.i + 1, n), p = s.done ? 100 : Math.round(s.i / n * 100);
    return '<div class="cr-top cr-sheet"><div class="cr-row">' +
      '<button class="cr-x" aria-label="إيقاف مؤقت">✕</button>' +
      '<div><div class="cr-h1">مراجعة تراكمية · ' + esc(s.title || "") + '</div>' +
      '<div class="cr-h2">' + (s.done ? "خلصت الجلسة · " + n + " سؤال" : "سؤال " + pos + " من " + n) + '</div>' +
      '<div class="cr-h2 cr-when">المراجعة بتفتح مرة واحدة في اليوم، ولما يكون فيه ' + OFFER_MIN + ' أسئلة مستحقة أو أكتر. السؤال بيرجع بعد يوم، أو يومين، أو ٤، أو ٨، أو ١٦ — حسب مستواه. والغلط بيرجّعه بكرة.</div></div>' +
      '<div class="cr-meta" id="crTime">' + mmss(s.sec) + '</div>' +
      '</div><div class="cr-bar"><i style="width:' + p + '%"></i></div></div>';
  }

  /* The sitting shuffles the options once, when it is built, and stores that order in key.ord with
     the correct answer as a position in it (key.a). So the screen has to draw option i as
     o[ord[i]]: i, key.a, s.ans and the wx lookup are all positions in the shuffled order, and the
     original index is only ever ord[i]. Drawing o[i] here marks whichever original option happens to
     sit at the shuffled correct position — the wrong answer marked right. */
  function optHtml(o, ord, i, chosen, correct, locked) {
    /* opt carries the app's raised-card treatment (the fibre, the inset light edge and the drop
       shadow), cr-sheet carries the pillow sweep's own class; the review's colours still win because
       every rule here is scoped to #crScrim. */
    var c = "cr-opt opt cr-sheet";
    if (locked) {
      if (i === correct) c += " ok";
      else if (i === chosen) c += " bad";
      else c += " gone";
    }
    return '<button class="' + c + '" ' + (locked ? "disabled" : "") + ' data-i="' + i + '">' +
      '<span class="cr-l">' + "ABCD"[i] + '</span><span>' + o[ord[i]] + '</span></button>';
  }

  function runView(s) {
    var key = s.keys[s.i], d = dta(key.lid), q = d && d.quiz[key.qi];
    if (!q) return '<div class="cr-body"><div class="cr-fb bad">السؤال ده مش موجود في المحاضرة دلوقتي.</div></div>';
    var chosen = typeof s.ans[s.i] === "number" ? s.ans[s.i] : null;
    var locked = chosen !== null;
    var o = orderOf(key, q), ord = o.ord, ansAt = o.at;
    var h = '<div class="cr-body">' +
      '<span class="cr-tag cr-sheet">محاضرة ' + lecNo(key.lid) + '</span>' +
      '<div class="cr-q">' + q.q + '</div><div class="cr-opts">';
    /* After the tap the list is rebuilt, not greyed, exactly as the Doctor tab does it: a right
       pick leaves that one option on screen and nothing else; a wrong pick leaves two, the one he
       chose and the correct one. The other options are not rendered at all. */
    var right = locked && chosen === ansAt;
    for (var i = 0; i < ord.length; i++) {
      if (locked) {
        if (right) { if (i !== chosen) continue; }
        else { if (i !== chosen && i !== ansAt) continue; }
      }
      h += optHtml(q.o, ord, i, chosen, ansAt, locked);
    }
    h += "</div>";
    if (locked) {
      /* right: nothing under the option. wrong: the reason his own pick was wrong, taken from that
         option's line in the lecture, never invented. */
      if (!right) {
        /* the same reading of the lecture's own line that the Doctor tab uses: drop a leading
           "Correct:"/"Wrong:" label, and fall back to the question's explanation when the line is
           too short to say anything */
        var clean = function (t) { return String(t || "").replace(/^\s*(correct|right|wrong|not quite)\s*:\s*/i, ""); };
        var pickLine = function (t) { var c = clean(t); return (c && c.replace(/[.\s]/g, "").length > 10) ? c : (q.w || c); };
        var why = (Array.isArray(q.wx) && q.wx[ord[chosen]]) ? pickLine(q.wx[ord[chosen]]) : (q.w || "");
        if (why) h += '<div class="cr-fb bad cr-sheet"><b>ليه إجابتك غلط</b><span class="cr-why">' + why + "</span></div>";
      }
    }
    return h + "</div>";
  }

  function resultView(s) {
    var right = 0, per = {};
    for (var i = 0; i < s.keys.length; i++) {
      var k = s.keys[i], ok = s.ans[i] === k.a;
      if (ok) right++;
      per[k.lid] = per[k.lid] || { n: 0, c: 0 };
      per[k.lid].n++; if (ok) per[k.lid].c++;
    }
    var p = s.keys.length ? Math.round(right / s.keys.length * 100) : 0;
    var h = '<div class="cr-body"><div class="cr-big">' + right + "/" + s.keys.length + "</div>" +
      '<div class="cr-pct">' + p + "%</div>" +
      '<div class="cr-sub">' + (p >= 80 ? "جامد، الأسئلة دي بقت في جيبك" : p >= 60 ? "كويس، فيه كام حاجة محتاجة لفة تانية" : "محتاج لفة على المحاضرات دي تاني") + "</div>" +
      '<table class="cr-tbl">';
    var lids = Object.keys(per).sort(function (a, b) { return lecNo(a) - lecNo(b); });
    for (var j = 0; j < lids.length; j++) {
      h += "<tr><td>Lecture " + lecNo(lids[j]) + "</td><td>" + per[lids[j]].c + "/" + per[lids[j]].n + "</td></tr>";
    }
    h += "</table>";
    var miss = "";
    for (var m = 0; m < s.keys.length; m++) {
      if (s.ans[m] === s.keys[m].a) continue;
      var kk = s.keys[m], dd = dta(kk.lid), qq = dd && dd.quiz[kk.qi];
      if (!qq) continue;
      miss += '<div class="cr-miss cr-sheet"><div class="cr-mq">' + qq.q + "</div>" +
        '<div class="cr-ma">✓ ' + qq.o[qq.a] + "</div>" +
        '<div class="cr-ml">محاضرة ' + lecNo(kk.lid) + "</div></div>";
    }
    if (miss) h += '<div class="cr-sub" style="text-align:right;margin-top:16px">اللي فاتك</div>' + miss;
    h += '<button class="cr-btn cr-sheet" data-again="1">جلسة جديدة</button>' +
      '<button class="cr-btn ghost cr-sheet" data-close="1">خلاص</button>';
    return h + "</div>";
  }

  function paint() {
    var s = open;
    if (!s) return;
    style();
    var scrim = document.getElementById("crScrim");
    if (!scrim) {
      scrim = document.createElement("div");
      scrim.id = "crScrim";
      scrim.setAttribute("dir", "rtl");
      scrim.innerHTML = '<div class="cr-wrap cr-sheet" role="dialog" aria-modal="true" aria-label="مراجعة تراكمية"></div>';
      document.body.appendChild(scrim);
      scrim.addEventListener("click", onScrimTap);
      document.addEventListener("keydown", onKey);
      try { document.body.style.overflow = "hidden"; } catch (e) {}
      /* the panel comes up rather than appearing: one frame with the scrim in place, then the class
         that fades the scrim in and slides the panel to rest */
      (window.requestAnimationFrame || function (f) { setTimeout(f, 16); })(function () { scrim.className = "on"; });
    }
    var w = scrim.firstChild;
    w.innerHTML = GRAB + top(s) + (s.done ? resultView(s) : runView(s));
    bind(w);
  }

  /* A drag down on the handle puts the sheet away and keeps the sitting exactly where it was: the
     same thing the X, the scrim and the phone's back do. Only the handle drags - the body under it
     scrolls, and a drag that started on a question is a scroll, never a dismissal. */
  var GRAB = '<div class="cr-grab" aria-hidden="true"><i></i></div>';

  function grab(scrim) {
    var w = scrim.querySelector(".cr-wrap"), h = scrim.querySelector(".cr-grab");
    if (!w || !h) return;
    var y0 = 0, dy = 0, on = false;
    function start(y) { on = true; y0 = y; dy = 0; w.style.transition = "none"; }
    function move(y) {
      if (!on) return;
      dy = y - y0;
      if (dy < 0) dy = 0;
      w.style.transform = "translateY(" + dy + "px)";
    }
    function end() {
      if (!on) return;
      on = false;
      w.style.transition = "";
      if (dy > 80) { w.style.transform = "translateY(110%)"; setTimeout(pause, 150); }
      else { w.style.transform = ""; }
      dy = 0;
    }
    h.addEventListener("touchstart", function (e) { start(e.touches[0].clientY); }, { passive: true });
    h.addEventListener("touchmove", function (e) { move(e.touches[0].clientY); if (e.cancelable) e.preventDefault(); }, { passive: false });
    h.addEventListener("touchend", end);
    h.addEventListener("touchcancel", end);
    h.addEventListener("mousedown", function (e) {
      start(e.clientY);
      function mv(ev) { move(ev.clientY); }
      function up() { document.removeEventListener("mousemove", mv); document.removeEventListener("mouseup", up); end(); }
      document.addEventListener("mousemove", mv);
      document.addEventListener("mouseup", up);
    });
  }

  function bind(w) {
    var s = open;
    try { var sc = document.getElementById("crScrim"); if (sc) grab(sc); } catch (e) {}
    var x = w.querySelector(".cr-x");
    if (x) x.addEventListener("click", function () { pause(); });
    var opts = w.querySelectorAll(".cr-opt");
    for (var i = 0; i < opts.length; i++) {
      opts[i].addEventListener("click", function () {
        var idx = +this.getAttribute("data-i");
        if (typeof s.ans[s.i] === "number") return;
        var key = s.keys[s.i], q = (dta(key.lid) || {}).quiz;
        q = q && q[key.qi];
        var o = orderOf(key, q), ok = idx === o.at;
        s.ans[s.i] = idx;
        putSitting(s);
        paint();
        record(key.k, key.lid, o.ord[idx], ok);
      });
    }
    /* his instruction: the next question comes by tapping the screen, not by a button, and only
       once this one has been answered - the tap that picks an option is the answer, not a skip */
    var advance = function () {
      if (s.i >= s.keys.length - 1) { s.done = true; }
      else { s.i++; }
      putSitting(s); paint();
    };
    if (typeof s.ans[s.i] === "number" && window.__tapAdv) window.__tapAdv.set(advance);
    var ag = w.querySelector("[data-again]");
    if (ag) ag.addEventListener("click", function () {
      var ns = newSitting(s.subj);
      if (!ns) { close(); return; }
      ns.title = s.title; open = ns; putSitting(ns); paint();
    });
    var cl = w.querySelector("[data-close]");
    if (cl) cl.addEventListener("click", function () { close(); });
  }

  function onKey(e) { if (e.key === "Escape") { e.preventDefault(); pause(); } }

  /* A tap on the area around the sheet closes it, the way the review sheet and the figure viewer
     close. The sheet fills a phone's width, so this is the wide screen's way out; the press is
     stopped here so the app's tap-to-advance (tapadv.js) never reads it as "next question" while
     the sheet is going away. */
  function onScrimTap(e) {
    if (e.target !== e.currentTarget) return;
    e.stopPropagation();
    pause();
  }

  function stopClock() { if (tmr) { clearInterval(tmr); tmr = 0; } }

  function openSitting(s) {
    style();
    open = s;
    stopClock();
    if (!s.done) tmr = setInterval(function () {
      if (!open) { stopClock(); return; }
      if (open.done) { stopClock(); return; }
      open.sec++;
      var el = document.getElementById("crTime");
      if (el) el.textContent = mmss(open.sec);
    }, 1000);
    paint();
  }

  function pause() {
    pending++;              /* a sheet he put down does not come back on its own a moment later */
    if (!open) return;
    putSitting(open);
    stopClock();
    open = null;
    var s = document.getElementById("crScrim");
    if (s && s.parentNode) s.parentNode.removeChild(s);
    document.removeEventListener("keydown", onKey);
    try { document.body.style.overflow = ""; } catch (e) {}
    decorate();
  }

  function close() {
    pending++;
    var s = open;
    if (s) { putSitting(s); }
    open = null;
    stopClock();
    var sc = document.getElementById("crScrim");
    if (sc && sc.parentNode) sc.parentNode.removeChild(sc);
    document.removeEventListener("keydown", onKey);
    try { document.body.style.overflow = ""; } catch (e) {}
    decorate();
  }

  function start(subj, fresh) {
    var s = fresh ? null : sitting(subj);
    if (s && s.done) s = null;
    if (!s) {
      s = newSitting(subj);
      if (!s) return;
      putSitting(s);
    }
    s.title = subjName(subj);
    /* A saved key can outlive the question it names - a lecture re-cut, a question dropped. Reading
       it used to throw and take the whole screen down. A sitting that cannot be drawn is not worth
       losing the round over: start a clean one instead, quietly. */
    try { openSitting(s); }
    catch (e) {
      try {
        var f = newSitting(subj);
        if (!f) return;
        f.title = s.title;
        putSitting(f);
        openSitting(f);
      } catch (e2) {}
    }
  }

  /* ---------- the home screen: is a sitting waiting for this subject? ----------
     One answer, read from the app's own two records and the app's own finished rule, and used by both
     the marker on the home card and the press that opens the subject, so the card can never promise a
     review the tap does not open, and never stay silent about one it would.
       a sitting he left half way counts, exactly as the lecture list's own card counts it;
       otherwise the subject has one when a question of a finished lecture in it comes back today.
     It is computed without the lecture files, which is what makes it right on the home screen a second
     after launch, before any lecture file has landed. */
  function dueTotal(subj) {
    var ls = finished(subj), S = prog(), n = 0;
    for (var i = 0; i < ls.length; i++) { try { n += duePool(S, ls[i]).length; } catch (e) {} }
    return n;
  }
  function reviewState(subj) {
    var s = sitting(subj), paused = !!(s && !s.done && s.i > 0), n = dueTotal(subj);
    return { has: paused || n > 0, paused: paused ? s : null, n: n };
  }
  window.__crHas = function (subj) { try { return reviewState(subj).has; } catch (e) { return false; } };

  /* How many questions, in his language: 1, 2, 3-10 and 11+ each take a different word. */
  function nQ(n) { return n === 1 ? "سؤال واحد" : n === 2 ? "سؤالين" : (n >= 3 && n <= 10) ? n + " أسئلة" : n + " سؤال"; }

  /* The marker: one pill, the subject's own colour, both themes. A span inside the card's button, so
     the whole card still answers the press and there is no second control to keep in step. */
  function markHtml(st) {
    return '<span class="cr-hm-ico">' + LAYERS + "</span>" +
      '<span class="cr-hm-t">تراكمي</span>' +
      '<span class="cr-hm-n">' + (st.paused ? "كمّل " + (st.paused.i + 1) + "/" + st.paused.keys.length : nQ(st.n)) + "</span>";
  }

  /* The chip opens the sitting, and the press stops at the chip: the home card is a <button
     onclick="goSubj(...)">, and a press that reached it opened the lecture list instead of the
     review - which is exactly what he saw. It is a sibling of the card now, not a child of the
     button, so the press cannot reach the card at all. */
  function wireMark(el, subj) {
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");
    /* The sitting is a bubble over the lecture list, so the press opens the list and the sitting over
       it: the list is what he is left with when the bubble closes. */
    function go(e) {
      if (e) { e.preventDefault(); e.stopPropagation(); }
      try { if (window.goSubj) window.goSubj(subj); } catch (_) {}
      try { window.__crOpen(subj); } catch (_) {}
    }
    el.onclick = go;
    el.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") go(e); };
  }

  function homeMarks(app) {
    var cards = app.querySelectorAll(".subjc[data-subj]");
    if (!cards.length) return;
    style();
    for (var i = 0; i < cards.length; i++) {
      var box = cards[i].querySelector(".stxt");
      if (!box) continue;
      var subj = cards[i].getAttribute("data-subj"), st = null;
      var card = cards[i], wrap = card.parentNode;
      if (!wrap || !wrap.classList || !wrap.classList.contains("subjwrap")) {
        wrap = document.createElement("div");
        wrap.className = "subjwrap";
        card.parentNode.insertBefore(wrap, card);
        wrap.appendChild(card);
      }
      var have = wrap.querySelector(".cr-hm");
      try { st = reviewState(subj); } catch (e) { st = null; }
      if (!st || !st.has) { if (have) have.parentNode.removeChild(have); continue; }
      var html = markHtml(st);
      if (have) { if (have.innerHTML !== html) have.innerHTML = html; wireMark(have, subj); continue; }
      var m = document.createElement("span");
      m.className = "cr-hm";
      m.setAttribute("data-cr-hm", subj);
      m.innerHTML = html;
      wrap.appendChild(m);
      wireMark(m, subj);
    }
  }

  var queued = false;
  var asked = {};      /* lid -> when we last asked for that file, so one cold start cannot loop */
  function needFiles(subj) {
    var ls = finished(subj), now = Date.now(), out = [];
    for (var i = 0; i < ls.length; i++) {
      var lid = ls[i];
      if (loaded(lid)) continue;
      if (asked[lid] && now - asked[lid] < 30000) continue;
      asked[lid] = now;
      out.push(lid);
    }
    return out;
  }

  function decorate() {
    queued = false;
    var app = document.getElementById("app");
    if (!app) return;
    var subj = subjOfPage();
    if (!subj) {
      /* leaving the subject's own screens ends the entry, so the next open offers the sitting again.
         A lecture of that same subject is not leaving it: coming back from a lecture does not re-offer. */
      var c = curId();
      if (!c || !offerFor || String(c).indexOf(offerFor) !== 0) offerFor = null;
      homeMarks(app);
      return;
    }
    /* he is on a subject screen: the list is drawn, and the sitting comes up over it by itself. */
    offer(subj);
  }

  /* ---------- the sitting that comes up when a subject opens ----------
     His words: the lecture list opens and the review pops up over it, the way the profile sheet does.
     So the screen is drawn first - nothing is added to the list - and the sheet is offered once per
     entry, and only for a subject that has something due or a sitting he left half way.

     Once per entry, and no more: putting the sheet down (the scrim, the X, the phone's back, a drag
     down on the handle) leaves him on his lectures with the sitting kept, and it is offered again the
     next time he opens that subject, until the sitting is done. Nothing here can hold him out of his
     own lecture list. */
  var offerFor = null, pending = 0;

  function offer(subj) {
    if (!subj || open || offerFor === subj) return;
    if (document.querySelector(".fov,.shov")) return;      /* another sheet is on screen */
    var st;
    try { st = reviewState(subj); } catch (e) { return; }
    if (!st.has) return;
    /* His complaint: it came up every time he opened the subject, four to six times a day. Two rules
       now: a sitting he left half way is offered once on the next day, and fresh questions are only
       offered when there are enough of them to be worth a sitting. Everything below the line still
       shows on the card as a count - it just does not open by itself. */
    var seen = jget(OFFER_KEY, {}) || {};
    if (seen[subj] === today()) return;
    if (!st.paused && st.n < OFFER_MIN) return;
    seen[subj] = today(); jset(OFFER_KEY, seen);
    offerFor = subj;
    var mine = ++pending, tries = 0;
    (function attempt() {
      if (mine !== pending || open) return;
      if (subjOfPage() !== subj) return;
      var need = [];
      try { need = needFiles(subj); } catch (e) { need = []; }
      if (need.length && tries < 12) {
        for (var i = 0; i < need.length; i++) { try { if (window.lecRetry) window.lecRetry(need[i]); } catch (e) {} }
        tries++;
        setTimeout(attempt, 500);
        return;
      }
      try { start(subj, false); } catch (e) {}
    })();
  }

  function schedule() {
    if (queued) return;
    queued = true;
    (window.requestAnimationFrame || function (f) { setTimeout(f, 16); })(decorate);
  }

  function begin() {
    var app = document.getElementById("app");
    if (!app) return;
    if (window.MutationObserver) new MutationObserver(schedule).observe(app, { childList: true, subtree: true });
    schedule();
  }

  window.__crOpen = function (subj) { start(subj || subjOfPage(), false); };
  window.__crClose = close;

  /* ---------- the phone's back button ----------
     Android's back asks the app for one step before anything moves (MainActivity.onBackPressed
     calls window.__m3goBack). The sitting is a sheet over a screen, not a screen of its own, so the
     press has to close it and leave the screen under it exactly where it is. Until now the ladder in
     app-core.js answered first: it walked up to the screen behind the sheet, and with more than one
     screen below the sheet's own history entry it stepped back further still, leaving the screen on
     show out of step with history. The sheet now answers for itself, and the ladder only sees the
     presses that are not the sheet's. The browser's own back already closes it - sc.js gives an
     overlay a history entry and closes it on popstate - so nothing is pushed from here. */
  (function () {
    var ladder = window.__m3goBack;
    window.__m3goBack = function () {
      /* an overlay opened over the sheet keeps the press for itself */
      if (!document.querySelector(".fov,.shov") && document.getElementById("crScrim")) {
        if (open) pause(); else close();
        return true;
      }
      return typeof ladder === "function" ? ladder.apply(window, arguments) : false;
    };
  })();

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", begin);
  else begin();
})();
