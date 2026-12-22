/* cumul.js — المراجعة التراكمية: one sitting drawn from every lecture already finished in a subject.

   Additive by design, the same discipline as review.js:
   - its own file, its own styles (every class prefixed cr-), its own overlay node, its own storage key;
   - it replaces no render function, no tab, no quiz, no timer, and it writes no progress key of the app's;
   - it only looks at the lecture list after it is drawn and puts one card at the top of that list;
   - the questions it draws come from DATA and the app's own progress (window.lecDone), never from a copy.

   Where it lives: the subject's lecture list, as its own card above Lecture 1. That is the screen where
   he already picks what to study, so "review everything I finished in this subject" belongs there and
   nowhere else — never inside a lecture, never inside a lecture's exam.

   Nothing here runs unless a subject screen is on and at least one of its lectures is finished. */
(function () {
  "use strict";
  if (window.__crCumul) return;
  window.__crCumul = true;

  var KEY = "my3go.cumul.v1";   /* the only key this file ever writes */
  var SIZE = 12;                /* questions in one sitting */

  /* ---------- reading the app, never writing it ---------- */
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

  /* ---------- the cadence: his rule, exactly ----------
     A finished lecture is due 1 day after he finished it, then 3, then 7, then 14. No other stages. */
  var STAGES = [1, 3, 7, 14];

  function dayKey(d) { d = d || new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function dayNum(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || "")); return m ? Math.round(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5) : null; }
  function today() { return dayKey(new Date()); }
  function todayNum() { return dayNum(today()); }

  /* ---------- when a lecture was finished ----------
     The app stores no finish date, so one is derived the first time this file needs it and then kept
     for good, so later revision cannot push the cadence back:
       1. the day this file first saw the lecture finished (written from now on);
       2. else the last day the app's own activity log shows work in that lecture (S.act[day].l[lid]);
       3. else the day the lecture was first opened (S.rb[lid].a, a millisecond stamp);
       4. else today, which makes it due tomorrow. */
  function meta() {
    var st = jget(KEY, {});
    if (!st || typeof st !== "object") st = {};
    if (!st._m || typeof st._m !== "object") st._m = {};
    if (!st._m.fin || typeof st._m.fin !== "object") st._m.fin = {};
    if (!st._m.srv || typeof st._m.srv !== "object") st._m.srv = {};
    return st._m;
  }
  function saveMeta(m) {
    var st = jget(KEY, {});
    if (!st || typeof st !== "object") st = {};
    st._m = m; jset(KEY, st);
  }
  function derivedFinish(lid, S) {
    var act = (S && S.act) || {}, best = null;
    for (var k in act) {
      var a = act[k];
      if (a && a.l && a.l[lid] > 0) { if (best === null || dayNum(k) > dayNum(best)) best = k; }
    }
    if (best) return best;
    var rb = (S && S.rb && S.rb[lid]) || null;
    if (rb && rb.a) return dayKey(new Date(rb.a));
    return today();
  }
  function finishDay(lid) {
    var m = meta();
    if (m.fin[lid]) return m.fin[lid];
    var d = derivedFinish(lid, prog());
    m.fin[lid] = d; saveMeta(m);
    return d;
  }

  /* ---------- the wrong-answer pool, from the app's own records ----------
     Two records already hold what he got wrong, both written by the app when he answers:
       S.lab.srs["<lid>|q|<n>"].w   how many times he has got that question wrong;
       S.lab.traps["<lid>|q|<n>"]   the questions he fell into the trap on (wrongs too).
     Nothing new is stored. A question is in the pool when either record says it was missed. */
  function wrongPool(S, lid) {
    var srs = (S.lab && S.lab.srs) || {}, tr = (S.lab && S.lab.traps) || {}, out = {};
    for (var k in srs) {
      var p = String(k).split("|");
      if (p[0] !== lid || p[1] !== "q") continue;
      if ((srs[k].w || 0) > 0) out[p[2]] = Math.max(out[p[2]] || 0, srs[k].w);
    }
    for (var t in tr) {
      var q = String(t).split("|");
      if (q[0] !== lid || q[1] !== "q") continue;
      out[q[2]] = Math.max(out[q[2]] || 0, tr[t].w || 1);
    }
    var a = [];
    for (var i in out) a.push({ qi: +i, w: out[i] });
    a.sort(function (x, y) { return (y.w - x.w) || (x.qi - y.qi); });
    return a;
  }

  /* the stages of a lecture that have come round and not been served yet */
  function dueStages(lid, m) {
    var fin = dayNum(m.fin[lid]);
    if (fin === null) return [];
    var t = todayNum(), served = m.srv[lid] || [], out = [];
    for (var i = 0; i < STAGES.length; i++) {
      if (served.indexOf(i) >= 0) continue;
      if (t >= fin + STAGES[i]) out.push(i);
    }
    return out;
  }

  function dueLectures(subj) {
    var ls = finished(subj), S = prog(), out = [];
    for (var i = 0; i < ls.length; i++) {
      var lid = ls[i];
      finishDay(lid);
      var m = meta(), st = dueStages(lid, m);
      if (!st.length) continue;
      if (!loaded(lid)) continue;             /* the file is not here yet; ask for it, do not guess */
      var pool = wrongPool(S, lid);
      if (!pool.length) continue;      /* nothing he got wrong there, so nothing to bring back */
      out.push({ lid: lid, stages: st, pool: pool });
    }
    return out;
  }

  /* the draw: the questions he got wrong in the due lectures, most-missed first, lectures interleaved */
  function draw(subj) {
    var due = dueLectures(subj), lists = [];
    for (var i = 0; i < due.length; i++) {
      var d = dta(due[i].lid), a = [];
      for (var j = 0; j < due[i].pool.length; j++) {
        var x = due[i].pool[j], qq = d && d.quiz && d.quiz[x.qi];
        if (qq && qq.o && qq.o.length) a.push({ k: due[i].lid + "|q|" + x.qi, lid: due[i].lid, qi: x.qi, p: x.w });
      }
      if (a.length) lists.push({ lid: due[i].lid, a: a, i: 0, stages: due[i].stages });
    }
    if (!lists.length) return { keys: [], serves: [] };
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
    var serves = [];
    for (var s = 0; s < lists.length; s++) if (used[lists[s].lid]) serves.push({ lid: lists[s].lid, stages: lists[s].stages });
    return { keys: picked, serves: serves };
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
    return { subj: subj, keys: keys, serves: d.serves, i: 0, ans: [], sec: 0, done: false, at: Date.now() };
  }

  /* the stages this sitting answered for are marked served the moment it is finished */
  function serve(s) {
    if (!s || !s.serves || !s.serves.length) return;
    var m = meta();
    for (var i = 0; i < s.serves.length; i++) {
      var lid = s.serves[i].lid, cur = m.srv[lid] || [];
      for (var j = 0; j < s.serves[i].stages.length; j++) {
        if (cur.indexOf(s.serves[i].stages[j]) < 0) cur.push(s.serves[i].stages[j]);
      }
      m.srv[lid] = cur;
    }
    saveMeta(m);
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
    /* the card: one slim line, white in the day and the app's own dark card at night */
    ".cr-card{position:relative;margin:14px 0;cursor:pointer;direction:rtl;text-align:right;",
    "-webkit-tap-highlight-color:transparent;font-family:system-ui,-apple-system,'Segoe UI',sans-serif}",
    ".cr-v-strip{display:flex;align-items:center;gap:9px;padding:11px 14px;border-radius:12px;background:#fff;",
    "border:1px solid #e8e4f3;box-shadow:0 1px 3px rgba(30,27,75,.05)}",
    ".cr-v-strip:active{background:#f7f6fc}",
    ".cr-s-ico{flex:none;display:flex;color:#7c3aed}.cr-s-ico svg{width:16px;height:16px}",
    ".cr-s-t{font:800 13px/1.3 system-ui,sans-serif;color:#2e1065}",
    ".cr-s-n{font:700 12px/1.3 system-ui,sans-serif;color:#8b7fb0}",
    ".cr-s-go{margin-inline-start:auto;display:flex;align-items:center;gap:4px;color:#2563eb;",
    "font:800 12px/1 system-ui,sans-serif;border-radius:8px;padding:3px 4px}",
    ".cr-s-go svg{width:13px;height:13px}",
    ".cr-s-go:active{background:#eff4ff}",
    'html[data-theme="night"] .cr-v-strip{background:#171137;border-color:rgba(139,92,246,.30);',
    "box-shadow:0 0 0 1px rgba(139,92,246,.10),0 6px 18px rgba(10,4,32,.45)}",
    'html[data-theme="night"] .cr-v-strip:active{background:#1e1647}',
    'html[data-theme="night"] .cr-s-ico{color:#c4b5fd}',
    'html[data-theme="night"] .cr-s-t{color:#e8e3ff}',
    'html[data-theme="night"] .cr-s-n{color:#a9a3c9}',
    'html[data-theme="night"] .cr-s-go{color:#93c5fd}',
    'html[data-theme="night"] .cr-s-go:active{background:rgba(96,165,250,.16)}',

    /* the sitting */
    "#crScrim{position:fixed;inset:0;z-index:2147483200;background:#faf8ff;display:flex;justify-content:center;",
    "font-family:system-ui,-apple-system,'Segoe UI',sans-serif;direction:rtl}",
    "#crScrim .cr-wrap{width:100%;max-width:520px;height:100%;display:flex;flex-direction:column;background:#faf8ff}",
    "#crScrim .cr-top{flex:none;padding:14px 16px 10px;background:#fff;border-bottom:1px solid #f0ebfd}",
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
    "#crScrim .cr-opt{display:flex;gap:10px;width:100%;text-align:left;background:#fff;border:2px solid #ece7f9;border-radius:13px;",
    "padding:11px 12px;margin:8px 0;font:600 14px/1.45 system-ui,sans-serif;color:#1f2937;direction:ltr;cursor:pointer;",
    "-webkit-tap-highlight-color:transparent}",
    "#crScrim .cr-opt .cr-l{flex:none;width:21px;height:21px;border-radius:7px;background:#f3eefc;color:#5b21b6;",
    "font:800 11.5px/21px system-ui,sans-serif;text-align:center}",
    "#crScrim .cr-opt.ok{border-color:#34d399;background:#ecfdf5}",
    "#crScrim .cr-opt.ok .cr-l{background:#059669;color:#fff}",
    "#crScrim .cr-opt.bad{border-color:#fca5a5;background:#fef2f2}",
    "#crScrim .cr-opt.bad .cr-l{background:#dc2626;color:#fff}",
    "#crScrim .cr-opt.gone{opacity:.45}",
    "#crScrim .cr-fb{margin-top:12px;padding:11px 12px;border-radius:13px;font:600 13px/1.65 system-ui,sans-serif}",
    "#crScrim .cr-fb.good{background:#ecfdf5;color:#065f46}",
    "#crScrim .cr-fb.bad{background:#fef2f2;color:#991b1b}",
    "#crScrim .cr-fb b{display:block;font-size:11px;letter-spacing:.03em;text-transform:uppercase;opacity:.75;margin-bottom:4px}",
    "#crScrim .cr-fb .cr-why{display:block;margin-top:6px;color:#4b5563;direction:ltr;text-align:left}",
    "#crScrim .cr-btn{display:block;width:100%;border:0;background:#5b21b6;color:#fff;border-radius:14px;padding:14px;",
    "font:800 15px/1 system-ui,sans-serif;margin-top:14px;cursor:pointer}",
    "#crScrim .cr-btn.ghost{background:#fff;color:#5b21b6;box-shadow:inset 0 0 0 2px #e6ddfa}",
    "#crScrim .cr-big{font:900 46px/1.1 system-ui,sans-serif;text-align:center;color:#5b21b6}",
    "#crScrim .cr-pct{text-align:center;font:900 15px/1.3 system-ui,sans-serif;color:#7c3aed;margin-top:6px}",
    "#crScrim .cr-sub{text-align:center;font:700 12.5px/1.6 system-ui,sans-serif;color:#6b7280;margin-top:2px}",
    "#crScrim .cr-tbl{width:100%;border-collapse:collapse;margin-top:12px}",
    "#crScrim .cr-tbl td{padding:7px 2px;border-bottom:1px solid #f1ecfb;font:700 12.5px/1.4 system-ui,sans-serif;color:#374151}",
    "#crScrim .cr-tbl td:last-child{text-align:left;font-variant-numeric:tabular-nums;color:#5b21b6}",
    "#crScrim .cr-miss{margin-top:10px;padding:10px 12px;border-radius:12px;background:#fff;border:1px solid #f1ecfb}",
    "#crScrim .cr-miss .cr-mq{font:700 12.5px/1.5 system-ui,sans-serif;color:#374151;direction:ltr;text-align:left}",
    "#crScrim .cr-miss .cr-ma{margin-top:4px;font:700 12px/1.5 system-ui,sans-serif;color:#065f46;direction:ltr;text-align:left}",
    "#crScrim .cr-miss .cr-ml{margin-top:3px;font:700 10.5px/1.3 system-ui,sans-serif;color:#9aa0ac}",
    /* the same screens at night, on the app's own theme switch */
    'html[data-theme="night"] #crScrim{background:#0d0a20}',
    'html[data-theme="night"] #crScrim .cr-wrap{background:#0d0a20}',
    'html[data-theme="night"] #crScrim .cr-top{background:#151129;border-bottom-color:#2a2547}',
    'html[data-theme="night"] #crScrim .cr-h1{color:#e8e3ff}',
    'html[data-theme="night"] #crScrim .cr-h2{color:#a9a3c9}',
    'html[data-theme="night"] #crScrim .cr-meta{color:#c4b5fd}',
    'html[data-theme="night"] #crScrim .cr-x{background:#241a4d;color:#c4b5fd}',
    'html[data-theme="night"] #crScrim .cr-bar{background:#241a4d}',
    'html[data-theme="night"] #crScrim .cr-q{color:#f3f0ff}',
    'html[data-theme="night"] #crScrim .cr-tag{background:#241a4d;color:#c4b5fd}',
    'html[data-theme="night"] #crScrim .cr-opt{background:#171137;border-color:#2c2550;color:#e5e1f5}',
    'html[data-theme="night"] #crScrim .cr-opt .cr-l{background:#241a4d;color:#c4b5fd}',
    'html[data-theme="night"] #crScrim .cr-opt.ok{border-color:#059669;background:#0d2b23}',
    'html[data-theme="night"] #crScrim .cr-opt.bad{border-color:#b91c1c;background:#2a1218}',
    'html[data-theme="night"] #crScrim .cr-fb.good{background:#0d2b23;color:#a7f3d0}',
    'html[data-theme="night"] #crScrim .cr-fb.bad{background:#2a1218;color:#fecaca}',
    'html[data-theme="night"] #crScrim .cr-fb .cr-why{color:#cfcbe0}',
    'html[data-theme="night"] #crScrim .cr-btn.ghost{background:#171137;color:#c4b5fd;box-shadow:inset 0 0 0 2px #332c56}',
    'html[data-theme="night"] #crScrim .cr-big{color:#c4b5fd}',
    'html[data-theme="night"] #crScrim .cr-pct{color:#a78bfa}',
    'html[data-theme="night"] #crScrim .cr-sub{color:#a9a3c9}',
    'html[data-theme="night"] #crScrim .cr-tbl td{color:#d6d1e8;border-bottom-color:#2a2547}',
    'html[data-theme="night"] #crScrim .cr-tbl td:last-child{color:#c4b5fd}',
    'html[data-theme="night"] #crScrim .cr-miss{background:#171137;border-color:#2a2547}',
    'html[data-theme="night"] #crScrim .cr-miss .cr-mq{color:#d6d1e8}',
    'html[data-theme="night"] #crScrim .cr-miss .cr-ma{color:#6ee7b7}'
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
    return '<div class="cr-top"><div class="cr-row">' +
      '<button class="cr-x" aria-label="إيقاف مؤقت">✕</button>' +
      '<div><div class="cr-h1">مراجعة تراكمية · ' + esc(s.title || "") + '</div>' +
      '<div class="cr-h2">' + (s.done ? "خلصت الجلسة · " + n + " سؤال" : "سؤال " + pos + " من " + n) + '</div></div>' +
      '<div class="cr-meta" id="crTime">' + mmss(s.sec) + '</div>' +
      '</div><div class="cr-bar"><i style="width:' + p + '%"></i></div></div>';
  }

  /* The sitting shuffles the options once, when it is built, and stores that order in key.ord with
     the correct answer as a position in it (key.a). So the screen has to draw option i as
     o[ord[i]]: i, key.a, s.ans and the wx lookup are all positions in the shuffled order, and the
     original index is only ever ord[i]. Drawing o[i] here marks whichever original option happens to
     sit at the shuffled correct position — the wrong answer marked right. */
  function optHtml(o, ord, i, chosen, correct, locked) {
    var c = "cr-opt";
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
    /* a sitting saved before an app update can carry an order that no longer fits the question;
       then the question is drawn in its own order and the answer is read the same way, so the
       screen and the marking still agree */
    var ord = (key.ord && key.ord.length === q.o.length) ? key.ord : null;
    var ansAt = ord ? key.a : q.a;
    if (!ord) { ord = []; for (var z = 0; z < q.o.length; z++) ord.push(z); }
    var h = '<div class="cr-body">' +
      '<span class="cr-tag">محاضرة ' + lecNo(key.lid) + '</span>' +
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
        if (why) h += '<div class="cr-fb bad"><b>ليه إجابتك غلط</b><span class="cr-why">' + why + "</span></div>";
      }
      h += '<button class="cr-btn" data-next="1">' + (s.i >= s.keys.length - 1 ? "النتيجة" : "التالي") + "</button>";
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
      h += "<tr><td>محاضرة " + lecNo(lids[j]) + "</td><td>" + per[lids[j]].c + "/" + per[lids[j]].n + "</td></tr>";
    }
    h += "</table>";
    var miss = "";
    for (var m = 0; m < s.keys.length; m++) {
      if (s.ans[m] === s.keys[m].a) continue;
      var kk = s.keys[m], dd = dta(kk.lid), qq = dd && dd.quiz[kk.qi];
      if (!qq) continue;
      miss += '<div class="cr-miss"><div class="cr-mq">' + qq.q + "</div>" +
        '<div class="cr-ma">✓ ' + qq.o[qq.a] + "</div>" +
        '<div class="cr-ml">محاضرة ' + lecNo(kk.lid) + "</div></div>";
    }
    if (miss) h += '<div class="cr-sub" style="text-align:right;margin-top:16px">اللي فاتك</div>' + miss;
    h += '<button class="cr-btn" data-again="1">جلسة جديدة</button>' +
      '<button class="cr-btn ghost" data-close="1">خلاص</button>';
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
      scrim.innerHTML = '<div class="cr-wrap" role="dialog" aria-modal="true" aria-label="مراجعة تراكمية"></div>';
      document.body.appendChild(scrim);
      document.addEventListener("keydown", onKey);
      try { document.body.style.overflow = "hidden"; } catch (e) {}
    }
    var w = scrim.firstChild;
    w.innerHTML = top(s) + (s.done ? resultView(s) : runView(s));
    bind(w);
  }

  function bind(w) {
    var s = open;
    var x = w.querySelector(".cr-x");
    if (x) x.addEventListener("click", function () { pause(); });
    var opts = w.querySelectorAll(".cr-opt");
    for (var i = 0; i < opts.length; i++) {
      opts[i].addEventListener("click", function () {
        var idx = +this.getAttribute("data-i");
        if (typeof s.ans[s.i] === "number") return;
        s.ans[s.i] = idx;
        putSitting(s);
        paint();
      });
    }
    var nx = w.querySelector("[data-next]");
    if (nx) nx.addEventListener("click", function () {
      if (s.i >= s.keys.length - 1) { s.done = true; serve(s); }
      else { s.i++; }
      putSitting(s); paint();
    });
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
    openSitting(s);
  }

  /* ---------- the card in the lecture list ---------- */
  function nAr(n) { return n === 1 ? "محاضرة واحدة" : n === 2 ? "2 محاضرات" : n + " محاضرات"; }

  var CHEV = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg>';

  /* the card answers one question: is anything due, and what is waiting. One slim line, nothing else. */
  function facts(subj) {
    var due = dueLectures(subj);
    var s = sitting(subj), paused = !!(s && !s.done && s.i > 0);
    if (!due.length && !paused) return null;      /* nothing due, so there is no card at all */
    var total = 0;
    for (var i = 0; i < due.length; i++) total += due[i].pool.length;
    return { due: due, s: s, paused: paused, n: Math.min(SIZE, total), count: due.length };
  }

  function card(subj) {
    var f = facts(subj);
    if (!f) return null;
    style();
    var b = document.createElement("div");
    b.className = "cr-card cr-v-strip";
    b.setAttribute("data-cr", subj);
    b.setAttribute("role", "button");
    b.setAttribute("tabindex", "0");
    b.setAttribute("aria-label", "مراجعة تراكمية");
    var paused = f.paused;
    b.innerHTML =
      '<span class="cr-s-ico">' + LAYERS + "</span>" +
      '<span class="cr-s-t">مراجعة تراكمية</span>' +
      '<span class="cr-s-n">' + (paused ? (f.s.i + 1) + "/" + f.s.keys.length : f.n + " سؤال") + "</span>" +
      '<span class="cr-s-go">' + (paused ? "كمّل" : "ابدأ") + CHEV + "</span>";
    b.addEventListener("click", function (e) { e.stopPropagation(); e.preventDefault(); start(subj, false); });
    b.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.stopPropagation(); e.preventDefault(); start(subj, false); } });
    return b;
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
    var cards = app.querySelectorAll(".cr-card");
    for (var i = 0; i < cards.length; i++) {
      if (!subj || cards[i].getAttribute("data-cr") !== subj) { cards[i].parentNode.removeChild(cards[i]); }
    }
    if (!subj) return;
    /* a finished lecture whose file is not on the device yet is fetched here, with the app's own
       retry, so the card is drawn from real questions a moment later instead of from a stub */
    var need = needFiles(subj);
    if (need.length) {
      for (var q = 0; q < need.length; q++) { try { if (window.lecRetry) window.lecRetry(need[q]); } catch (e) {} }
      var stale = app.querySelector('.cr-card[data-cr="' + subj + '"]');
      if (stale) stale.parentNode.removeChild(stale);
      return;
    }
    var fresh = card(subj);
    if (!fresh) {
      var gone = app.querySelector('.cr-card[data-cr="' + subj + '"]');
      if (gone) gone.parentNode.removeChild(gone);
      return;
    }
    var have = app.querySelector('.cr-card[data-cr="' + subj + '"]');
    if (have) { if (have.innerHTML !== fresh.innerHTML) have.parentNode.replaceChild(fresh, have); return; }
    /* right above Lecture 1: the mode comes before the lectures it reviews */
    var first = null, btns = app.querySelectorAll("button[onclick]");
    for (var j = 0; j < btns.length; j++) {
      if (/goLec\('/.test(btns[j].getAttribute("onclick") || "")) { first = btns[j]; break; }
    }
    if (first && first.parentNode) first.parentNode.insertBefore(fresh, first);
    else app.appendChild(fresh);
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

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", begin);
  else begin();
})();
