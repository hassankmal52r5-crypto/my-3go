/* autopsy.js — تشريح الغلط: سؤال واحد بعد كل غلطة، وأربع إجابات، ولكل إجابة علاج مختلف.

   Additive by design, the same discipline as review.js and cumul.js:
   - its own file, its own styles (every class prefixed ap-), its own storage key, its own overlay;
   - it replaces no render function and writes no progress key of the app's shape: what it writes
     into his progress it writes through the app's own records and with their own fields —
     S.lab.srs {b,d,a,w} and S.lab.traps {p,n,d,w} — never a new field inside either;
   - it hangs off window.labRec / window.__trapRec, the two functions every answering path in the
     app already calls, so it needs no change to the quiz, the Doctor or the lab.

   What each cause does (not just recorded — routed):
     مش فاكر        the question is pulled forward: S.lab.srs[key].d becomes today and the box drops
                    to 0, so it is due in مراجعة النهاردة tonight, and he is asked it again now.
     فهمت غلط       the line under the option says why his pick looked right, and the question goes
                    into S.lab.traps with the pick that fooled him, so بنك الفخاخ serves it again.
     استعجلت        the question goes into a timed drill: ten seconds a question, no thinking time.
     مش عارف الكلمة  the word becomes a glossary card he can open from here on.

   Off unless the switch in newmodes.js is on: off means no sheet, no card, no write. */
(function () {
  "use strict";
  if (window.__apAutopsy) return;
  window.__apAutopsy = true;

  var KEY = "my3go.autopsy.v1";     /* the only key this file ever writes */
  var CAUSE = ["forgot", "misread", "rushed", "word"];

  function st() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { s = null; }
    if (!s || typeof s !== "object") s = {};
    if (!Array.isArray(s.drill)) s.drill = [];
    if (!Array.isArray(s.gloss)) s.gloss = [];
    if (!s.seen || typeof s.seen !== "object") s.seen = {};
    if (!s.n || typeof s.n !== "object") s.n = { forgot: 0, misread: 0, rushed: 0, word: 0 };
    return s;
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function on() { return !!(window.__nmOn && window.__nmOn("autopsy")); }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }

  /* ---------- reading the app, never reshaping it ---------- */
  function data(lid) { try { if (typeof DATA !== "undefined" && DATA[lid]) return DATA[lid]; } catch (e) {} return null; }
  function quizOf(key) {
    var p = String(key || "").split("|");
    if (p.length < 3 || p[1] !== "q") return null;
    var d = data(p[0]);
    if (!d || !d.quiz) return null;
    var q = d.quiz[+p[2]];
    if (!q || !q.o || !q.o.length) return null;
    return { lid: p[0], i: +p[2], q: q };
  }

  /* the same question text the app is drawing, back to its key: the rival needs it to answer the
     question in front of him, and the sheet needs it to name the lecture */
  var IDX = null, IDX_N = -1;
  function index() {
    var n = 0, lid;
    try { for (lid in DATA) { if (DATA[lid] && DATA[lid].quiz) n += DATA[lid].quiz.length; } } catch (e) { return IDX || {}; }
    if (IDX && n === IDX_N) return IDX;
    IDX = {}; IDX_N = n;
    try {
      for (lid in DATA) {
        var d = DATA[lid];
        if (!d || !d.quiz) continue;
        for (var i = 0; i < d.quiz.length; i++) {
          var t = String((d.quiz[i] && d.quiz[i].q) || "").trim();
          if (t && !IDX[t]) IDX[t] = lid + "|q|" + i;
        }
      }
    } catch (e) {}
    return IDX;
  }
  window.__apKeyOfText = function (t) { var m = index(); return m[String(t || "").trim()] || null; };

  /* ---------- the four treatments ---------- */

  /* 1. مش فاكر: pull it forward in the app's own spaced-repetition record, fields and all */
  function pullForward(key) {
    try {
      if (typeof S === "undefined" || !S) return false;
      if (!S.lab) S.lab = {};
      if (!S.lab.srs) S.lab.srs = {};
      var e = S.lab.srs[key];
      if (!e) return false;
      e.b = 0;
      e.d = dayKey();
      if (typeof window.save === "function") window.save();   /* the app's own writer */
      return true;
    } catch (x) { return false; }
  }

  /* 2. فهمت غلط: the trap, in the app's own trap record */
  function trapIt(key, pick) {
    var ok = false;
    try {
      var L = (S && S.lab && S.lab.traps) || {};
      var have = L[key];
      if (have && pick >= 0 && have.p === pick) return true;      /* already recorded by the app */
      if (typeof window.__trapRec === "function" && pick >= 0) { window.__trapRec(key, pick, false); ok = true; }
    } catch (e) {}
    return ok;
  }

  /* 3. استعجلت: a timed drill, in this file's own list */
  function drillAdd(key) {
    var s = st();
    if (s.drill.indexOf(key) < 0) s.drill.push(key);
    save(s);
  }

  /* 4. مش عارف الكلمة: the word, as a card */
  function glosFind(phrase) {
    try {
      if (typeof GLOS === "undefined" || !GLOS) return null;
      var k = String(phrase || "").trim().toLowerCase();
      if (!k) return null;
      if (GLOS[k] && GLOS[k][0]) return k;
      k = k.replace(/^(the|a|an)\s+/, "");
      if (GLOS[k] && GLOS[k][0]) return k;
      k = k.replace(/s$/, "");
      if (GLOS[k] && GLOS[k][0]) return k;
    } catch (e) {}
    return null;
  }
  /* The term is what the question is ABOUT, not the first noun in it: "What is the role of the cell
     nucleus?" is about the cell nucleus, not the cell. Where the question has that shape, the phrase
     after "role of" / "what is" wins; otherwise the longest phrase the app's own glossary knows. */
  function phraseIn(q) {
    var t = String(q || "").replace(/\s+/g, " ").trim();
    var pats = [
      /(?:role|function|purpose|job|importance) of (?:the )?([a-z][a-z\s-]{2,40}?)(?:[?.]|$)/i,
      /what (?:is|are) (?:the |a |an )?([a-z][a-z\s-]{2,40}?)(?:[?.]|$)/i,
      /what does (?:the )?([a-z][a-z\s-]{2,40}?) do(?:[?.]|$)/i,
      /(?:define|definition of) (?:the )?([a-z][a-z\s-]{2,40}?)(?:[?.]|$)/i,
      /which (?:of these |one )?(?:is|are|describes) (?:the )?([a-z][a-z\s-]{2,40}?)(?:[?.]|$)/i
    ];
    for (var i = 0; i < pats.length; i++) {
      var m = pats[i].exec(t);
      if (m && m[1]) {
        var ph = m[1].toLowerCase().replace(/\s+/g, " ").trim();
        if (ph.split(" ").length <= 4) return ph;
      }
    }
    return null;
  }
  function termOf(key) {
    var it = quizOf(key);
    if (!it) return null;
    var q = it.q;
    var ph = phraseIn(q.q);
    if (ph) {
      var hit = glosFind(ph);
      /* the whole phrase first, then its head noun: "cell nucleus" -> "nucleus" */
      var head = ph.split(" ").pop();
      var h2 = hit ? hit : glosFind(head);
      var ar = h2 ? (GLOS[h2] && GLOS[h2][0]) || "" : "";
      return { en: ph, ar: ar, why: h2 ? (GLOS[h2] && GLOS[h2][1]) || "" : String(q.w || "").trim(), lid: it.lid };
    }
    var answer = String(q.o[q.a] || "").trim();
    var hit2 = glosFind(answer);
    if (hit2) return { en: hit2, ar: (GLOS[hit2] && GLOS[hit2][0]) || "", why: (GLOS[hit2] && GLOS[hit2][1]) || "", lid: it.lid };
    var words2 = String(q.q || "").toLowerCase().replace(/[^a-z0-9\s-]/g, " ").split(/\s+/).filter(Boolean);
    for (var len = 4; len >= 1; len--) {
      for (var i2 = 0; i2 + len <= words2.length; i2++) {
        var p2 = words2.slice(i2, i2 + len).join(" ");
        var h3 = glosFind(p2);
        if (h3) return { en: h3, ar: (GLOS[h3] && GLOS[h3][0]) || "", why: (GLOS[h3] && GLOS[h3][1]) || "", lid: it.lid };
      }
    }
    if (!answer) return null;
    return { en: answer, ar: "", why: String(q.w || "").trim(), lid: it.lid };
  }
  function cardAdd(t) {
    if (!t || !t.en) return false;
    var s = st(), k = t.en.toLowerCase();
    for (var i = 0; i < s.gloss.length; i++) if (String(s.gloss[i].en).toLowerCase() === k) return false;
    s.gloss.unshift({ en: t.en, ar: t.ar || "", why: t.why || "", lid: t.lid || "", at: Date.now() });
    if (s.gloss.length > 200) s.gloss.length = 200;
    save(s);
    return true;
  }

  /* ---------- the sheet ---------- */
  var CSS = [
    /* Everything here is drawn INSIDE the lecture's own quiz card, in the page flow, right under the
       red/green and the line that says why his answer was wrong. So it follows the card's theme the
       way any other block in that card does. */
    ".ap-in{margin:4px 0 2px;padding:5px 9px;border-radius:12px;background:#f8f6fe;border:1px solid #eee8fb;",
    "direction:rtl;text-align:right;font-family:system-ui,-apple-system,'Segoe UI',sans-serif}",
    ".ap-in .ap-ask{font:900 13px/1.3 system-ui,sans-serif;color:#2e1065;margin:0}",
    ".ap-in .ap-q{margin:5px 0;padding:8px 10px;border-radius:10px;background:#fff;border:1px solid #eee8fb;",
    "font:700 12.5px/1.6 system-ui,sans-serif;color:#374151;direction:ltr;text-align:left;unicode-bidi:isolate}",
    ".ap-in .ap-plain{margin:5px 0;padding:0;list-style:none}",
    ".ap-in .ap-plain li{position:relative;padding-inline-start:14px;margin:3px 0;font:700 12.5px/1.7 system-ui,sans-serif;color:#3f3a5c;",
    "direction:ltr;text-align:left;unicode-bidi:isolate}",
    ".ap-in .ap-plain li:before{content:'';position:absolute;inset-inline-start:2px;top:8px;width:5px;height:5px;border-radius:50%;background:#7c3aed}",
    ".ap-in .ap-plain li.ar{direction:rtl;text-align:right;color:#065f46}",
    ".ap-in .ap-clock{display:flex;align-items:center;gap:8px;margin:2px 0 4px}",
    ".ap-in .ap-clock b{font:900 12px/1.2 system-ui,sans-serif;color:#5b21b6}",
    ".ap-in .ap-clock i{margin-inline-start:auto;font-style:normal;font:900 20px/1 system-ui,sans-serif;color:#5b21b6;",
    "font-variant-numeric:tabular-nums;min-width:26px;text-align:center}",
    ".ap-in .ap-hint{font:700 11.5px/1.6 system-ui,sans-serif;color:#6b6489;margin:0 0 7px}",
    ".ap-in .ap-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-top:4px;align-items:stretch}",
    ".ap-in .ap-c{display:block;width:100%;text-align:right;direction:rtl;border:0;border-radius:11px;background:#fff;",
    "box-shadow:inset 0 0 0 2px #e9e1fa;padding:5px 4px;cursor:pointer;height:48px;overflow:hidden;",
    "font-family:system-ui,-apple-system,'Segoe UI',sans-serif}",
    ".ap-in .ap-c b{display:flex;align-items:center;justify-content:center;height:38px;font:900 11px/1.15 system-ui,sans-serif;color:#2e1065;text-align:center}",
    ".ap-in .ap-c span{display:block;margin-top:1px;font:700 10.5px/1.3 system-ui,sans-serif;color:#6b6489}",
    ".ap-in .ap-c:active{box-shadow:inset 0 0 0 2px #c4b5fd}",
    ".ap-in .ap-p{margin:6px 0;padding:10px 11px;border-radius:11px;font:700 12.5px/1.7 system-ui,sans-serif}",
    ".ap-in .ap-p.ok{background:#ecfdf5;color:#065f46}",
    ".ap-in .ap-p.tip{background:#fffbeb;color:#7c4d03}",
    ".ap-in .ap-p b{display:block;font:900 13px/1.3 system-ui,sans-serif;margin-bottom:5px;letter-spacing:.02em}",
    ".ap-in .ap-line{direction:rtl;text-align:right;font:700 12.5px/1.8 system-ui,sans-serif;color:#3f3a5c;margin:0 0 7px}",
    ".ap-in .ap-line:last-child{margin-bottom:0}",
    'html[data-theme="night"] .ap-in .ap-line{color:#e8e3f7}',
    ".ap-in .ap-o{display:block;width:100%;text-align:left;direction:ltr;border:0;border-radius:11px;background:#fff;",
    "box-shadow:inset 0 0 0 2px #e9e1fa;padding:9px 11px;margin:6px 0;font:700 12.5px/1.5 system-ui,sans-serif;color:#1f2937;",
    "cursor:pointer;font-family:system-ui,-apple-system,'Segoe UI',sans-serif}",
    ".ap-in .ap-o.ok{box-shadow:inset 0 0 0 2px #34d399;background:#ecfdf5}",
    ".ap-in .ap-o.bad{box-shadow:inset 0 0 0 2px #fca5a5;background:#fef2f2}",
    ".ap-in .ap-b{display:block;width:100%;border:0;border-radius:11px;background:#5b21b6;color:#fff;padding:11px;margin-top:8px;",
    "font:800 13px/1 system-ui,sans-serif;cursor:pointer}",
    ".ap-in .ap-b.ghost{background:#f1ecfb;color:#5b21b6}",
    ".ap-in .ap-card{margin:6px 0;padding:9px 11px;border-radius:11px;background:#fff;box-shadow:inset 0 0 0 1px #ece5fb}",
    ".ap-in .ap-card b{display:block;direction:ltr;text-align:left;font:900 13px/1.4 system-ui,sans-serif;color:#2e1065}",
    ".ap-in .ap-card em{display:block;font-style:normal;font:800 12.5px/1.5 system-ui,sans-serif;color:#374151;margin-top:2px}",
    ".ap-in .ap-card small{display:block;margin-top:2px;direction:ltr;text-align:left;font:700 11px/1.5 system-ui,sans-serif;color:#8b84a8}",
    ".ap-in .ap-miss{font:700 11.5px/1.6 system-ui,sans-serif;color:#6b6489;margin-top:4px}",
    /* the drill and the word list are their own screens, drawn in the app's overlay card, which is
       white in both themes */
    "#apov .fcard h3{color:#2e1065}",
    "#apov .ap-q{margin:2px 0 10px;padding:10px 12px;border-radius:12px;background:#f8f6fe;border:1px solid #eee8fb;",
    "font:700 13px/1.6 system-ui,sans-serif;color:#3f3a5c;direction:ltr;text-align:left}",
    "#apov .ap-top{display:flex;align-items:center;gap:8px;margin-bottom:6px;direction:rtl}",
    "#apov .ap-top b{font:900 13px/1.2 system-ui,sans-serif;color:#5b21b6}",
    "#apov .ap-top i{margin-inline-start:auto;font:900 15px/1.2 system-ui,sans-serif;color:#5b21b6;font-style:normal;",
    "font-variant-numeric:tabular-nums}",
    "#apov .ap-bar{height:5px;border-radius:99px;background:#efeafb;overflow:hidden;margin-bottom:10px}",
    "#apov .ap-bar i{display:block;height:100%;background:#7c3aed;border-radius:99px;transition:width .2s}",
    "#apov .ap-o{display:block;width:100%;text-align:left;direction:ltr;border:0;border-radius:12px;background:#fff;",
    "box-shadow:inset 0 0 0 2px #ece5fb;padding:10px 12px;margin:6px 0;font:700 13px/1.5 system-ui,sans-serif;color:#1f2937;cursor:pointer}",
    "#apov .ap-o.ok{box-shadow:inset 0 0 0 2px #34d399;background:#ecfdf5}",
    "#apov .ap-o.bad{box-shadow:inset 0 0 0 2px #fca5a5;background:#fef2f2}",
    "#apov .ap-p{margin-top:4px;padding:11px 12px;border-radius:13px;font:700 13px/1.75 system-ui,sans-serif;direction:rtl;text-align:right}",
    "#apov .ap-p.ok{background:#ecfdf5;color:#065f46}",
    "#apov .ap-p.tip{background:#fffbeb;color:#7c4d03}",
    "#apov .ap-p b{display:block;font:900 12px/1.3 system-ui,sans-serif;margin-bottom:3px}",
    "#apov .ap-b{display:block;width:100%;border:0;border-radius:13px;background:#5b21b6;color:#fff;padding:12px;margin-top:10px;",
    "font:800 14px/1 system-ui,sans-serif;cursor:pointer}",
    "#apov .ap-b.ghost{background:#f5f1fd;color:#5b21b6}",
    "#apov .ap-card{margin:7px 0;padding:10px 12px;border-radius:12px;background:#fff;box-shadow:inset 0 0 0 1px #f0ebfd}",
    "#apov .ap-card b{display:block;direction:ltr;text-align:left;font:900 13.5px/1.4 system-ui,sans-serif;color:#2e1065}",
    "#apov .ap-card em{display:block;font-style:normal;font:800 13px/1.5 system-ui,sans-serif;color:#374151;margin-top:2px}",
    "#apov .ap-card small{display:block;margin-top:3px;direction:ltr;text-align:left;font:700 11.5px/1.5 system-ui,sans-serif;color:#8b84a8}",
    "#apov .ap-miss{font:700 12.5px/1.6 system-ui,sans-serif;color:#6b6489;direction:rtl;text-align:right;margin-top:6px}",
    /* the block inside the quiz card at night, on the card's own dark surface */
    'html[data-theme="night"] .ap-in{background:#171137;border-color:#2a2547}',
    'html[data-theme="night"] .ap-in .ap-ask{color:#e8e3ff}',
    'html[data-theme="night"] .ap-in .ap-q{background:#1d1740;border-color:#2c2550;color:#e5e1f5}',
    'html[data-theme="night"] .ap-in .ap-plain li{color:#e5e1f5}',
    'html[data-theme="night"] .ap-in .ap-plain li.ar{color:#a7f3d0}',
    'html[data-theme="night"] .ap-in .ap-clock b{color:#c4b5fd}',
    'html[data-theme="night"] .ap-in .ap-clock i{color:#c4b5fd}',
    'html[data-theme="night"] .ap-in .ap-hint{color:#a9a3c9}',
    'html[data-theme="night"] .ap-in .ap-c{background:#1d1740;box-shadow:inset 0 0 0 2px #2c2550}',
    'html[data-theme="night"] .ap-in .ap-c b{color:#e8e3ff}',
    'html[data-theme="night"] .ap-in .ap-c span{color:#a9a3c9}',
    'html[data-theme="night"] .ap-in .ap-p.ok{background:#0d2b23;color:#a7f3d0}',
    'html[data-theme="night"] .ap-in .ap-p.tip{background:#2a2410;color:#fde68a}',
    'html[data-theme="night"] .ap-in .ap-en{color:#cfcbe0}',
    'html[data-theme="night"] .ap-in .ap-o{background:#1d1740;box-shadow:inset 0 0 0 2px #2c2550;color:#e5e1f5}',
    'html[data-theme="night"] .ap-in .ap-o.ok{background:#0d2b23;box-shadow:inset 0 0 0 2px #059669}',
    'html[data-theme="night"] .ap-in .ap-o.bad{background:#2a1218;box-shadow:inset 0 0 0 2px #b91c1c}',
    'html[data-theme="night"] .ap-in .ap-b.ghost{background:#241a4d;color:#c4b5fd}',
    'html[data-theme="night"] .ap-in .ap-card{background:#1d1740;box-shadow:inset 0 0 0 1px #2a2547}',
    'html[data-theme="night"] .ap-in .ap-card b{color:#e8e3ff}',
    'html[data-theme="night"] .ap-in .ap-card em{color:#d6d1e8}',
    'html[data-theme="night"] .ap-in .ap-card small{color:#a9a3c9}',
    'html[data-theme="night"] .ap-in .ap-miss{color:#a9a3c9}',
    /* the answer lands in beats, not all at once: red and green, then why, then فوزي بك, then the
       four answers. Each one is hidden until its beat, and nothing needs a tap. */
    "html.ap-on .ap-s1 .rv-bar,html.ap-on .ap-s1 [data-ap]{display:none!important}",
    "html.ap-on .ap-s2 [data-ap]{display:none!important}",
    /* the four answers wait for their beat: فوزي's line has the screen to itself first (rival.js
       runs the clock and puts the stage on <html>) */
    "html[data-rvstage='1'] [data-ap],html[data-rvstage='2'] [data-ap]{display:none!important}",
    /* the app's own reason line keeps a light-theme grey inside the red box, which disappears on
       the night theme; this only touches that one line, and only in the dark */
    'html.ap-on[data-theme="night"] .fb.bad .ar{color:#ffd9e0}',
    "html.ap-on .ap-in{animation:apIn .22s ease-out}",
    "html.ap-on .ap-s2 .rv-bar{animation:apIn .22s ease-out}",
    "@keyframes apIn{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}",
    "@keyframes apFlash{0%,100%{box-shadow:inset 0 0 0 0 rgba(124,58,237,0)}40%{box-shadow:inset 0 0 0 3px rgba(124,58,237,.85)}}",
    ".ap-flash{animation:apFlash 1.3s ease-in-out 2;border-radius:16px}",
    /* his own wrong pick in solid red and the right one in solid green, so neither can be mistaken
       for the other; scoped to html.ap-on, which only exists while this mode is switched on */
    "html.ap-on #app .opt.bad{border-color:#dc2626!important;background-color:#fdecec!important;color:#7f1d1d!important}",
    "html.ap-on #app .opt.ok{border-color:#16a34a!important;background-color:#eefbf1!important;color:#065f46!important}",
    'html.ap-on[data-theme="night"] #app .opt.bad{border-color:#ef4444!important;background-color:#3a1114!important;color:#fecaca!important;',
    "box-shadow:inset 0 0 0 1px rgba(239,68,68,.7),inset 0 0 18px rgba(220,38,38,.35)!important}",
    'html.ap-on[data-theme="night"] #app .opt.ok{border-color:#22c55e!important;background-color:#0e2a1a!important;color:#a7f3d0!important;',
    "box-shadow:inset 0 0 0 1px rgba(34,197,94,.7),inset 0 0 18px rgba(34,197,94,.32)!important}"
  ].join("");

  function style() {
    if (document.getElementById("apCss")) return;
    var s = document.createElement("style");
    s.id = "apCss";
    s.textContent = CSS;
    document.head.appendChild(s);
  }
  function esc(t) { return String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

  var pending = null;   /* the wrong answer waiting for its cause: {key, pick, stage} */
  var treat = {};       /* question key -> the cause he gave, for as long as this sitting lasts */
  var LASTPICK = {};    /* the option he picked, as the app records it */

  /* ---------- the block inside the quiz card ---------- */
  function causesHtml() {
    return '<div class="ap-ask">غلطت ليه؟</div>' +
      '<div class="ap-grid">' +
      '<button class="ap-c" onclick="__apPick(\'forgot\')"><b>مش فاكر</b></button>' +
      '<button class="ap-c" onclick="__apPick(\'misread\')"><b>فهمت غلط</b></button>' +
      '<button class="ap-c" onclick="__apPick(\'rushed\')"><b>استعجلت</b></button>' +
      '<button class="ap-c" onclick="__apPick(\'word\')"><b>مش عارف الكلمة</b></button>' +
      "</div>";
  }

  /* ---------- the four answers, each one an action ---------- */
  function clean(t) { return String(t || "").replace(/^\s*(correct|right|wrong|not quite)\s*[:.\u2014-]\s*/i, "").trim(); }
  function words(s) {
    return String(s || "").toLowerCase().replace(/[^a-z0-9\s-]/g, " ").split(/\s+/)
      .filter(function (w) { return w.length > 3; });
  }

  /* مش فاكر: back into the lecture, to the section that holds the answer */
  function sectionFor(key) {
    var it = quizOf(key);
    if (!it) return null;
    var q = it.q;
    var want = words(q.q + " " + q.o[q.a]);
    var secs = document.querySelectorAll("#app .card.sec[data-sec]");
    var best = null, bestN = 0;
    for (var i = 0; i < secs.length; i++) {
      var t = (secs[i].textContent || "").toLowerCase(), n = 0;
      for (var j = 0; j < want.length; j++) if (t.indexOf(want[j]) >= 0) n++;
      if (n > bestN) { bestN = n; best = secs[i]; }
    }
    return best;
  }
  window.__apGo = function (key) {
    var it = quizOf(key);
    if (!it) return;
    pending = null;
    delete treat[key];
    try { if (window.goLec) window.goLec(it.lid, "learn"); } catch (e) {}
    setTimeout(function () {
      var sec = sectionFor(key);
      if (!sec) return;
      try { sec.scrollIntoView({ block: "start" }); } catch (e) { try { window.scrollTo(0, sec.offsetTop); } catch (x) {} }
      sec.classList.add("ap-flash");
      setTimeout(function () { sec.classList.remove("ap-flash"); }, 2600);
    }, 320);
  };

  /* فهمت غلط: the idea in plain words, not the option read back.
     Everything here comes from the lecture's own material: its line for the right answer, its worked
     answer, and the app's own glossary. Nothing is invented. What makes it simpler is the shape:
     one short line per idea, the numbers decoded, and the terms in Arabic. */
  function sentences(t) {
    return String(t || "").replace(/\s+/g, " ")
      .split(/(?<=[.!?;])\s+|\s*[;•]\s*/)
      .map(function (x) { return x.trim().replace(/^[-–—]\s*/, ""); })
      .filter(function (x) { return x.length > 3; });
  }
  function shorten(t, n) {
    var w = String(t || "").split(/\s+/);
    if (w.length <= n) return String(t || "").trim();
    return w.slice(0, n).join(" ").replace(/[,;:]$/, "") + "…";
  }
  function numbers(t) {
    var m = String(t || "").match(/(\d+(?:\.\d+)?)\s*(kg|g|mg|%|mSv|Gy|keV|kV|mAs|cm|mm|nm|MBq|GBq|days?|hours?|minutes?|seconds?)/gi);
    return m ? m.map(function (x) { return x.replace(/\s+/g, " "); }) : [];
  }
  /* فهمت غلط: the idea said in Arabic, with the English terms kept English inside the sentence —
     the way his own study app writes: «الفكرة إن المريض بيكون erect وظهره ناحية الـ X-ray tube».
     Short lines, one idea each, a list stays whole, and nothing is ever cut with an ellipsis.
     No sentence about what the question asks, and no lecture line that only repeats the option. */
  function cleanText(t) {
    return String(t == null ? "" : (Array.isArray(t) ? t.join(" ") : t))
      .replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&[a-z]+;/gi, " ")
      .replace(/([0-9\u0660-\u0669])\s*\.\s+/g, "$1- ")   /* «١. الدهون · ٢. ماء» stays one list, never split */
      .replace(/\s+([.،؛:!؟])/g, "$1")
      /* the app counts in Western digits everywhere (16 سكشن، 30 سلايد، 0 صح): the panel does the
         same, because the Arabic-Indic five is a ring and reads as a zero */
      .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/\u066A/g, "%")
      .replace(/\s+/g, " ").trim();
  }
  function arSentences(html) {
    return cleanText(html).split(/(?<=[.؟!])\s+(?![0-9\u0660-\u0669]\s)/).map(function (x) { return x.trim(); }).filter(function (x) { return x.length > 8; });
  }
  /* the app's own glossary, turned round: Arabic word -> the English term he studies in */
  var TMAP = null;
  function termMap() {
    if (TMAP) return TMAP;
    TMAP = [];
    try {
      for (var en in GLOS) {
        var g = GLOS[en];
        var ar = g && g[0];
        if (!ar || typeof ar !== "string") continue;
        ar = ar.split("/")[0].trim();
        if (ar.length < 3 || ar.length > 26) continue;
        TMAP.push({ en: en, ar: ar });
      }
      TMAP.sort(function (a, b) { return b.ar.length - a.ar.length; });
    } catch (e) { TMAP = []; }
    return TMAP;
  }
  /* put the English term back inside the Arabic sentence, in brackets, where the Arabic names it */
  function inject(s) {
    var t = String(s || ""), n = 0;
    var m = termMap();
    for (var i = 0; i < m.length && n < 2; i++) {
      var ar = m[i].ar, en = m[i].en;
      if (t.toLowerCase().indexOf(en.toLowerCase()) >= 0) continue;
      /* the lecture says «البروتينات» where the glossary says «بروتين»: the article and the plural
         have to be allowed for, or the English term never comes back into the sentence */
      var bare = ar.replace(/^ال/, "");
      var forms = [ar, bare, ar + "ات", ar + "ين", ar + "ة", bare + "ات", bare + "ين"];
      var at = -1, len = 0;
      for (var f = 0; f < forms.length; f++) {
        var k = t.indexOf(forms[f]);
        if (k >= 0 && (at < 0 || k < at)) { at = k; len = forms[f].length; }
      }
      if (at < 0) continue;
      t = t.slice(0, at + len) + " (" + en + ")" + t.slice(at + len);
      n++;
    }
    return t;
  }
  function fitLine(t, max) {
    var x = String(t || "").replace(/\s+/g, " ").trim().replace(/[,;:]\s*$/, "");
    var w = x.split(/\s+/);
    if (w.length <= max) return x;
    if (/[·]|\d\./.test(x)) return x;                 /* a list is never cut */
    var head = x.split(/\s*[:—–]\s*/)[0];
    if (head && head.split(/\s+/).length >= 5 && head.length > 40) return head.replace(/[,;:]\s*$/, "");
    return w.slice(0, max).join(" ").replace(/[,;:]$/, "");
  }
  /* the section the question comes from, and inside it the short line that carries the idea */
  function ideaBlock(key) {
    var it = quizOf(key);
    if (!it) return null;
    var d = data(it.lid);
    if (!d) return null;
    var secs = d.sections || d.secs || [];
    var want = words(it.q.q + " " + (it.q.w || ""));
    var opt = words(String(it.q.o[it.q.a] || ""));
    var best = null, bestScore = 0;
    for (var i = 0; i < secs.length; i++) {
      var bl = (secs[i] && secs[i].blocks) || [];
      for (var k = 0; k < bl.length; k++) {
        var b = bl[k];
        if (!b || !b.ar) continue;
        var t = (String(b.en || "") + " " + String(b.ar || "")).toLowerCase();
        var n = 0;
        for (var j = 0; j < want.length; j++) if (t.indexOf(want[j]) >= 0) n++;
        if (n < 2) continue;
        var echo = 0;
        for (var m2 = 0; m2 < opt.length; m2++) if (t.indexOf(opt[m2]) >= 0) echo++;
        var arLen = cleanText(b.ar).split(/\s+/).length;
        /* the app ends each section with a one-line summary of the idea, and that line is what he
           wants to read, not the long block above it: a short line that fits wins over a long one */
        var score = n - (opt.length ? (echo / opt.length) * 2 : 0) - (arLen > 26 ? 0.5 : 0);
        if (score > bestScore) { bestScore = score; best = b; }
      }
    }
    return best;
  }
  /* ---- the panel: Arabic idea line, then numbered steps whose headings are English, with Arabic
     bullets under each, and the English terms kept inside the Arabic sentences ---- */
  function cap1st(t) {
    var x = String(t || "").trim();
    return x ? x.charAt(0).toUpperCase() + x.slice(1) : x;
  }
  function numbered(text) {
    var t = String(text || "");
    var re = /(?:^|\s)([0-9])\s*[-.)]\s*/g, m, marks = [];
    while ((m = re.exec(t))) marks.push({ at: m.index + (m[0].length - m[0].replace(/^\s/, "").length), end: re.lastIndex });
    if (marks.length < 3) return { lead: t.trim(), items: [] };
    var lead = t.slice(0, marks[0].at).trim();
    var items = [];
    for (var i = 0; i < marks.length; i++) {
      var from = marks[i].end, to = i + 1 < marks.length ? marks[i + 1].at : t.length;
      var one = t.slice(from, to).replace(/[·\s]+$/, "").trim();
      if (one) items.push(one);
    }
    return { lead: lead, items: items };
  }
  /* the subject of an English sentence: the words before its first verb */
  function subjectOf(en) {
    var w = String(en || "").replace(/^[0-9\s·-]+/, "").split(/\s+/);
    var verbs = /^(fall|falls|are|is|was|were|be|means|consist|consists|contain|contains|carry|carries|has|have|divide|divides|include|includes|make|makes|give|gives|form|forms)$/i;
    var out = [];
    for (var i = 0; i < w.length && i < 4; i++) {
      if (verbs.test(w[i].replace(/[^a-z]/gi, ""))) break;
      out.push(w[i].replace(/[^\w-]/g, ""));
    }
    return out.join(" ").trim();
  }
  /* The words the app's own term lists do not carry, in the pairs the lectures use them. This is a
     plain translation table, not a generated guess: Arabic on the left, the English the slides use on
     the right. It exists because the biology lectures define their terms in prose, so without it the
     panel would hand him Arabic where the slide says reference man, muscle, total body mass. */
  var WORDS = [
    /* terms: a word the lecture defines, written in English wherever it appears */
    ["الرجل المرجعي", "reference man", 1], ["كتلة الجسم", "total body mass", 1], ["وزن الجسم", "body weight", 1],
    ["غير عضلية", "non muscle", 1], ["العضلات الهيكلية", "skeletal muscle", 1], ["عضلية", "muscle", 1],
    ["الدهون الثلاثية", "triglycerides", 1], ["الأحماض الدهنية", "fatty acids", 1],
    ["الدهون", "Lipids", 1], ["المية", "Water", 1], ["الماء", "Water", 1], ["البروتينات", "Proteins", 1],
    ["الكربوهيدرات", "Carbohydrates", 1], ["المعادن", "Minerals", 1], ["الجلايكوجين", "glycogen", 1],
    ["الحمض النووي", "DNA", 1], ["الانقسام الميتوزي", "mitosis", 1], ["الشبكة الإندوبلازمية", "endoplasmic reticulum", 1],
    ["جهاز جولجي", "Golgi apparatus", 1], ["الميتوكوندريا", "mitochondria", 1], ["الرايبوسومات", "ribosomes", 1],
    ["الليزوسوم", "lysosome", 1], ["الكروماتين", "chromatin", 1], ["الكروموسوم", "chromosome", 1],
    ["السيتوبلازم", "cytoplasm", 1], ["النواة", "nucleus", 1], ["الأنسجة الدهنية", "adipose tissue", 1],
    ["الأنسجة", "tissues", 1], ["العضم", "bone", 1], ["الإشعاع", "radiation", 1], ["الجرعة", "dose", 1],
    ["الغشاء", "membrane", 1], ["البروتوبلازم", "protoplasm", 1], ["الأيض", "metabolism", 1],
    ["الطفرات", "mutations", 1], ["السرطان", "cancer", 1], ["مركبات الجسم", "body compounds", 1],
    ["مكونات الجسم", "body components", 1], ["العضلات", "muscles", 1],
    ["أحادي الطلاء", "single-sided film", 1], ["مزدوج الطلاء", "double-sided film", 1],
    ["طبقة التثبيت", "subbing layer", 1], ["المستحلب", "emulsion", 1], ["الجيلاتين", "gelatin", 1],
    ["هاليد الفضة", "silver halide", 1], ["ثلاثي أسيتات السليلوز", "cellulose triacetate", 1],
    ["بولي إستر", "polyester", 1], ["النيترات", "nitrate", 1],
    ["الدقة الزمنية", "temporal resolution", 1], ["الدقة المكانية", "spatial resolution", 1],
    /* a multi-word term lands whole and in its own order: the Arabic phrase is the unit, so no
       half of it is left stranded on either side of the English */
    ["إعادة بناء الصورة", "image reconstruction", 1], ["إعادة بناء صورة", "image reconstruction", 1],
    ["بيانات الإسقاط", "projection data", 1], ["بيانات إسقاط", "projection data", 1],
    ["معدل الجرعة", "dose rate", 1], ["شدة المجال", "field strength", 1],
    ["المجال المغناطيسي الرئيسي", "main magnetic field", 1],
    ["إعادة بناء", "reconstruction", 1], ["إسقاط", "projection", 1], ["التوهين", "attenuation", 1],
    ["الضوضاء", "noise", 1], ["التباين", "contrast", 1], ["البروتوكول", "protocol", 1],
    ["الأرتيفاكت", "artifact", 1], ["البير", "backing", 1], ["الالتفاف", "curl", 1],
    /* everyday words: never swapped, only used to spot a noun the English term already carries */
    ["الفيلم", "film", 0], ["الأفلام", "films", 0], ["الصورة", "image", 0], ["المريض", "patient", 0],
    ["الجهاز", "device", 0], ["الحركة", "motion", 0], ["الانقسام", "division", 0], ["الخلايا", "cells", 0],
    ["الخلية", "cell", 0], ["القاعدة", "base", 0], ["الظهر", "backing", 0], ["بلورات", "crystals", 0],
    ["الكبد", "liver", 0]
  ];
  function wordPairs() {
    var out = [];
    for (var i = 0; i < WORDS.length; i++) out.push({ ar: WORDS[i][0], en: WORDS[i][1], swap: WORDS[i][2] });
    return out;
  }

  /* the section carries its own term list: English, its definition, and the Arabic it is called
     by. That list is the dictionary this panel uses, so the English term can stand in the Arabic
     sentence the way the lecture's own slides write it. */
  function secOfBlock(key) {
    var it = quizOf(key);
    if (!it) return null;
    var d = data(it.lid);
    if (!d) return null;
    var secs = d.sections || d.secs || [];
    for (var i = 0; i < secs.length; i++) {
      var bl = (secs[i] && secs[i].blocks) || [];
      for (var k = 0; k < bl.length; k++) {
        if (bl[k] && bl[k].ar && cleanText(bl[k].ar) === cleanText(ideaBlockAr(key))) return secs[i];
      }
    }
    return null;
  }
  var _arCache = {};
  function ideaBlockAr(key) {
    if (_arCache[key] !== undefined) return _arCache[key];
    var b = ideaBlock(key);
    _arCache[key] = b ? b.ar : "";
    return _arCache[key];
  }
  /* every term the lecture itself defines, its own section first */
  function lecTerms(key) {
    var it = quizOf(key);
    var d = it ? data(it.lid) : null;
    if (!d) return [];
    var secs = d.sections || d.secs || [];
    var own = secOfBlock(key);
    var out = secTerms(own);
    for (var i = 0; i < secs.length; i++) {
      if (secs[i] === own) continue;
      var more = secTerms(secs[i]);
      for (var j = 0; j < more.length; j++) out.push(more[j]);
    }
    out.sort(function (a, b) { return b.ar.length - a.ar.length; });
    return out;
  }
  function secTerms(sec) {
    var out = [];
    if (!sec || !sec.terms) return out;
    for (var i = 0; i < sec.terms.length; i++) {
      var t = sec.terms[i];
      if (!t || !t[0] || !t[2]) continue;
      var ar = cleanText(t[2]).replace(/[.،]$/, "").replace(/^ال/, "");
      var en = String(t[0]).trim();
      if (ar.length < 2 || !en) continue;
      out.push({ en: en, ar: ar });
    }
    out.sort(function (a, b) { return b.ar.length - a.ar.length; });
    return out;
  }
  /* the English term stands in the Arabic sentence; nothing is doubled and nothing is bracketed */
  function swap(s, terms) {
    var t = String(s || ""), n = 0;
    var list = (terms || []).concat(wordPairs(), termMap().map(function (x) { return { en: x.en, ar: x.ar.replace(/^ال/, "") }; }));
    list.sort(function (a, b) { return b.ar.length - a.ar.length; });
    /* the lecture often writes the pair itself, «القاعدة (base)»: that is one term, so the Arabic
       and its brackets go and the English stays */
    t = t.replace(/([\u0600-\u06FF][\u0600-\u06FF\s-]{1,24})\(([A-Za-z][A-Za-z0-9\s/-]{1,30})\)/g, function (all, arab, eng) {
      return eng.trim();
    });
    for (var i = 0; i < list.length && n < 8; i++) {
      var ar = list[i].ar, en = list[i].en;
      if (!ar) continue;
      /* an everyday word stays Arabic even when the table knows an English for it: only a term the
         lecture defines is written in English */
      if (list[i].swap === 0 && !window.__apAllWords) continue;
      var tl = t.toLowerCase(), el = en.toLowerCase();
      /* «non muscle» already in the line does not mean «muscle» is there */
      var onlyNon = tl.indexOf("non " + el) >= 0 && tl.split(el).length === 2;
      if (tl.indexOf(el) >= 0 && !onlyNon) continue;
      var forms = [ar, "ال" + ar, ar + "ات", ar + "ين", "ال" + ar + "ات", "ال" + ar + "ين"];
      for (var f = 0; f < forms.length; f++) {
        var at = t.indexOf(forms[f]);
        if (at < 0) continue;
        var lead = " ";
        /* «الفيلم single-sided film» says film twice. When the English term already carries the noun
           in front of it, that Arabic noun goes and only «الـ» stays: «الـ single-sided film». */
        if (!window.__apNoSwallow) {
          var back = t.slice(0, at).match(/([\u0600-\u06FF]{2,})\s*$/);
          if (back) {
            var prev = back[1].replace(/^ال/, "");
            for (var q2 = 0; q2 < list.length; q2++) {
              var pa = String(list[q2].ar || "").replace(/^ال/, ""), pe = String(list[q2].en || "");
              if (!pa || !pe) continue;
              if ((pa === prev || pa === prev + "ة" || pa + "ة" === prev) && en.toLowerCase().indexOf(pe.toLowerCase()) >= 0) {
                at -= back[0].length;
                lead = "الـ ";
                break;
              }
            }
          }
        }
        t = t.slice(0, at) + lead + en + t.slice(at + forms[f].length);
        n++;
        break;
      }
    }
    /* a multi-word Arabic term can leave a tail behind after its English went in: «الفيلم أحادي
       الطلاء» became «الـ single-sided film الطلاء». Only the first word right after the English is
       looked at, and it goes only when it is that term's own tail. */
    for (var ci2 = 0; ci2 < list.length; ci2++) {
      var car = String(list[ci2].ar || ""), cen = String(list[ci2].en || "");
      if (!car || !cen || car.indexOf(" ") < 0) continue;
      var at2 = t.toLowerCase().indexOf(cen.toLowerCase());
      if (at2 < 0) continue;
      var after = t.slice(at2 + cen.length);
      var m4 = after.match(/^(\s*[،.:]*\s*)([^\s]+)/);
      if (!m4) continue;
      var firstTok = m4[2].replace(/^ال/, "");
      var tailHit = false;
      var words2 = car.split(/\s+/);
      for (var w3 = 0; w3 < words2.length; w3++) {
        var wd = words2[w3].replace(/^ال/, "");
        if (wd.length >= 3 && firstTok.indexOf(wd) >= 0) { tailHit = true; break; }
      }
      if (tailHit) t = t.slice(0, at2 + cen.length) + after.replace(m4[0], m4[1]);
    }
    /* Arabic and English must not run into each other: «وnon muscle» reads as one word */
    t = t.replace(/([\u0600-\u06FF])([A-Za-z])/g, "$1 $2").replace(/([A-Za-z])([\u0600-\u06FF])/g, "$1 $2");
    /* the Arabic lam before an English word is written the way the app writes it */
    t = t.replace(/(^|[\s،.:])ل\s+([A-Za-z])/g, "$1لـ $2");
    return t;
  }
  /* the English term goes into the Arabic sentence itself, not into brackets */
  function inline(s) {
    var t = String(s || ""), n = 0;
    var m = termMap();
    for (var i = 0; i < m.length && n < 2; i++) {
      var ar = m[i].ar, en = m[i].en;
      if (t.toLowerCase().indexOf(en.toLowerCase()) >= 0) continue;
      var bare = ar.replace(/^ال/, "");
      var forms = [ar, bare, ar + "ات", ar + "ين", ar + "ة", bare + "ات", bare + "ين"];
      var at = -1, len = 0;
      for (var f = 0; f < forms.length; f++) {
        var k = t.indexOf(forms[f]);
        if (k >= 0 && (at < 0 || k < at)) { at = k; len = forms[f].length; }
      }
      if (at < 0) continue;
      t = t.slice(0, at + len) + " " + en.toLowerCase() + t.slice(at + len);
      n++;
    }
    return t;
  }
  function trimEnd(t) { return String(t || "").replace(/[.،؛:]\s*$/, "").trim(); }
  function shortStep(t, words) {
    var w = String(t || "").split(/\s+/);
    return w.length <= words ? String(t || "") : w.slice(0, words).join(" ").replace(/[,،;:]$/, "");
  }
  function panel(key) {
    var it = quizOf(key);
    if (!it) return null;
    var q = it.q;
    var wx = Array.isArray(q.wx) ? q.wx : null;
    var src = clean(wx && wx[q.a] ? wx[q.a] : q.w);
    if (!src || src.replace(/[^\w]/g, "").length < 12) src = clean(q.w) || "";
    var b = ideaBlock(key);
    var ar = b ? cleanText(b.ar) : cleanText(src);
    var en = b ? cleanText(b.en) : "";
    if (!ar) return null;

    /* the term the question is about */
    var noun = "";
    var qw0 = String(q.q || "").toLowerCase().replace(/[^a-z0-9\s-]/g, " ").split(/\s+/).filter(Boolean);
    for (var nl = 2; nl >= 1 && !noun; nl--) {
      for (var nk = 0; nk + nl <= qw0.length; nk++) {
        var h0 = glosFind(qw0.slice(nk, nk + nl).join(" "));
        if (h0 && h0.length > 3) { noun = h0; break; }
      }
    }
    if (!noun) {
      var mm0 = String(q.q || "").match(/how (?:much|many) ([a-z][a-z\s-]{2,24}?)(?=\s+(?:does|do|is|are|of|in|the|and|per)\b)/i);
      if (mm0 && mm0[1]) noun = mm0[1].trim();
    }

    var A = numbered(ar), E = numbered(en);
    var terms = lecTerms(key);
    var lines = [];

    if (A.items.length >= 3) {
      /* a list: the intro sentence, then the items on one line with their English after each */
      var lead = trimEnd(A.lead);
      lines.push(trimEnd(swap(lead, terms)) + ":");
      /* the items are English terms, and nothing is translated twice: he reads Lipids, Water,
         Proteins as the slide writes them */
      var bits = [];
      for (var i = 0; i < A.items.length && i < 6; i++) {
        var eIt = E.items[i] ? trimEnd(E.items[i]).replace(/\s*\([^)]*\)\s*$/, "") : trimEnd(A.items[i]);
        bits.push(cap1st(eIt));
      }
      lines.push(bits.join("، ") + ".");
    } else {
      /* prose: the idea in the first sentence, then the amount, then the share */
      var cleanAr = ar.replace(/^\s*[0-9]\s*[-.)]\s*/, "");
      var sent1 = (cleanAr.split(/(?<=[.؟!])\s+/)[0] || cleanAr);
      var clauses = sent1.split(/\s*[؛·]\s*|\s*،\s*/).map(function (x) { return trimEnd(x); }).filter(function (x) { return x.length > 6; });
      var lead0 = String(clauses[0] || sent1).replace(/[:：]\s*/g, ": ");
      /* «تعريف الدقة الزمنية المفهوم النافذة…» is two thoughts jammed together: the label gets its
         own break so the line does not read as a typo */
      lead0 = lead0.replace(/^(.{4,44}?)\s+(المفهوم|المعنى|هو|يعني|معناها|معناه)\s*:\s*/, "$1: $2 ");
      lead0 = lead0.replace(/^(.{4,44}?)\s+(المفهوم|المعنى|هو|يعني|معناها|معناه)\s+/, "$1: $2 ");
      lead0 = lead0.replace(/\s*:\s*:\s*/g, ": ");
      /* «المفهوم النافذة» is two nouns colliding: the verb goes back in */
      lead0 = lead0.replace(/:\s+(المفهوم|المعنى)\s+(?!هو\b)/, ": $1 هو ");
      lines.push(trimEnd(swap(shortStep(lead0, 16), terms)) + ".");

      var nums = numbers(src).concat(numbers(q.o[q.a]));
      var mass = "", pct = "";
      for (var mi = 0; mi < nums.length; mi++) {
        if (!mass && /(kg|mg|\bg\b)/i.test(nums[mi])) mass = nums[mi];
        if (!pct && nums[mi].indexOf("%") >= 0) pct = nums[mi];
      }
      if (mass) {
        var massClause = "";
        var massNum = String(mass).replace(/[^0-9.]/g, "");
        for (var mc = 0; mc < clauses.length; mc++) if (clauses[mc].indexOf(massNum) >= 0) { massClause = clauses[mc]; break; }
        lines.push(trimEnd(swap(shortStep(massClause || clauses[0] || sent1, 16), terms)) + ".");
      }
      if (pct) {
        var pctClause = "";
        var pctNum = String(pct).replace(/[^0-9.]/g, "");
        for (var pc = 0; pc < clauses.length; pc++) if (clauses[pc].indexOf(pctNum) >= 0) { pctClause = clauses[pc]; break; }
        lines.push(trimEnd(swap(shortStep(pctClause || "النسبة من كتلة الجسم", 16), terms)) + ".");
      }
      var uniq = [];
      for (var ui = 0; ui < lines.length; ui++) if (uniq.indexOf(lines[ui]) < 0) uniq.push(lines[ui]);
      lines = uniq;
      if (lines.length === 1 && clauses.length > 1) {
        for (var ci = 1; ci < clauses.length && lines.length < 3; ci++) lines.push(trimEnd(swap(shortStep(clauses[ci], 16), terms)) + ".");
      }
    }
    return { lines: lines };
  }

  window.__apDebug = function (key) {
    var b = ideaBlock(key);
    var sec = secOfBlock(key);
    return { blockAr: b ? cleanText(b.ar) : null, blockEn: b ? cleanText(b.en) : null,
             secAr: sec ? sec.title_ar : null, terms: sec ? secTerms(sec).slice(0, 8) : null, panel: panel(key) };
  };

  function treatHtml(key) {
    var it = quizOf(key);
    if (!it) return "";
    var q = it.q, cause = treat[key];

    if (cause === "forgot") {
      return '<div class="ap-p ok"><b>يلا نرجع للمحاضرة</b>' +
        "هوديك لنفس الجزء اللي فيه الإجابة، تذاكره تاني من الأصل مش من السؤال.</div>" +
        '<button class="ap-b" onclick="__apGo(\'' + key + '\')">افتح الجزء ده في المحاضرة</button>' +
        '<button class="ap-b ghost" onclick="__apDone(\'' + key + '\')">بعدين</button>';
    }

    if (cause === "misread") {
      var sm = null;
      try { sm = panel(key); } catch (e) { sm = null; }
      if (!sm || !sm.lines.length) return '<button class="ap-b ghost" onclick="__apDone(\'' + key + '\')">تمام</button>';
      var body = "";
      for (var i2 = 0; i2 < sm.lines.length; i2++) body += '<div class="ap-line" dir="rtl">' + esc(sm.lines[i2]) + "</div>";
      return '<div class="ap-p tip">' + body + "</div>" +
        '<button class="ap-b ghost" onclick="__apDone(\'' + key + '\')">تمام</button>';
    }

    if (cause === "rushed") {
      /* he asked for this one to be recorded, not turned into a test: no clock, no reshuffle, no
         drill here. The question goes into the drill list underneath and he moves on. */
      drillAdd(key);
      return '<div class="ap-p tip"><b>اتسجل</b>' +
        "المشكلة مش إنك مش عارف، المشكلة إنك بتقرا بسرعة. السؤال ده راح لقائمة تدريب السرعة، وترجعله لما تحب." +
        "</div>" +
        '<button class="ap-b ghost" onclick="__apDone(\'' + key + '\')">تمام</button>';
    }

    var t = termOf(key);
    var added = cardAdd(t);
    var en = t ? t.en : String(q.o[q.a] || "");
    var ar = t && t.ar ? t.ar : "";
    var line = t && t.why ? t.why : "";
    return '<div class="ap-p ok"><b>' + (added ? "الكلمة بقت في مصطلحاتك" : "الكلمة موجودة في مصطلحاتك") + "</b>" +
      "بعد كده تفتحها من هنا في أي وقت، وتبان مع كلماتك التانية.</div>" +
      '<div class="ap-card"><b>' + esc(en) + "</b>" + (ar ? "<em>" + esc(ar) + "</em>" : "") +
      (line ? "<small>" + esc(line) + "</small>" : "") + "</div>" +
      '<button class="ap-b" onclick="__apGloss()">كل كلماتي (' + st().gloss.length + ")</button>" +
      '<button class="ap-b ghost" onclick="__apDone(\'' + key + '\')">تمام</button>';
  }

  /* where the block goes: under the red/green and the reason, above the app's own Next button */
  function card() {
    var app = document.getElementById("app");
    if (!app) return null;
    var cards = app.querySelectorAll(".card"), best = null;
    for (var i = 0; i < cards.length; i++) if (cards[i].querySelector(".q")) { best = cards[i]; break; }
    return best;
  }
  function mount() {
    var c = card();
    var key = c ? (window.__apKeyOfText ? window.__apKeyOfText((c.querySelector(".q").textContent || "").trim()) : null) : null;
    var have = c ? c.querySelector("[data-ap]") : null;
    /* the beat goes on the card first, before anything decides whether the block is drawn yet:
       the app redraws the card on every answer, so the beat has to be re-applied each time */
    var stage = (pending && pending.key === key && !treat[key]) ? (pending.stage || 1) : 0;
    if (c && on()) {
      try {
        c.classList.remove("ap-s1", "ap-s2", "ap-s3", "ap-s4");
        if (stage >= 1 && stage <= 3) c.classList.add("ap-s" + stage);
      } catch (e) {}
    }
    /* nothing to say until he has answered this question: with no pending answer for this key and
       no treatment recorded for it, the block does not belong on the screen at all */
    var answered = !!(treat[key] || (pending && pending.key === key));
    var ready = stage === 0 || stage >= 3;
    if (!on() || !c || !key || !answered || (!ready && !treat[key])) {
      if (have && have.parentNode) have.parentNode.removeChild(have);
      return;
    }
    style();
    if (stage > 0 && stage < 3 && !treat[key]) { if (have && have.parentNode) have.parentNode.removeChild(have); return; }
    var box = document.createElement("div");
    box.className = "ap-in"; box.setAttribute("data-ap", "1"); box.setAttribute("dir", "rtl");
    box.innerHTML = treat[key] ? treatHtml(key) : causesHtml();
    var next = c.querySelector('button[onclick*="labDocNext"],button[onclick*="nextQ"],button[onclick*="labNext"]');
    if (have) { if (have.innerHTML !== box.innerHTML) have.parentNode.replaceChild(box, have); return; }
    if (next && next.parentNode) next.parentNode.insertBefore(box, next);
    else c.appendChild(box);
    if (treat[key] === "forgot") reask(key, null);
    /* the card is already tall on a phone (the sticker, a three-line question, two options and the
       reason). Bring the four answers and the app's Next button into view instead of leaving them
       hanging off the bottom edge, and only by as much as they need: the red and the green stay on
       screen above them. */
    try {
      setTimeout(function () {
        var b = document.querySelector("[data-ap]");
        if (!b) return;
        var nx = c.querySelector('button[onclick*="labDocNext"]');
        var bottom = Math.max(b.getBoundingClientRect().bottom, nx ? nx.getBoundingClientRect().bottom : 0);
        var over = Math.ceil(bottom - window.innerHeight + 10);
        if (over > 0) window.scrollBy(0, Math.min(over, 120));
      }, 30);
    } catch (e) {}
  }

  var queued = false;
  function decorate() {
    queued = false;
    if (!on()) {
      var app = document.getElementById("app");
      if (app) { var a = app.querySelectorAll("[data-ap]"); for (var i = 0; i < a.length; i++) if (a[i].parentNode) a[i].parentNode.removeChild(a[i]); }
      return;
    }
    mount();
  }
  function schedule() {
    if (queued) return;
    queued = true;
    (window.requestAnimationFrame || function (f) { setTimeout(f, 16); })(decorate);
  }

  window.__apPick = function (cause) {
    if (!pending || !pending.key) return;
    pending.stage = 3;
    /* the reason he just read comes back into view with his answer */
    try { if (window.__rvStage4) window.__rvStage4(); } catch (e) {}
    if (CAUSE.indexOf(cause) < 0) cause = "forgot";
    var key = pending.key;
    var s = st();
    s.n[cause] = (s.n[cause] || 0) + 1;
    s.seen[key] = cause;
    save(s);
    if (!quizOf(key)) { pending = null; schedule(); return; }
    if (cause === "forgot") pullForward(key);
    treat[key] = cause;
    schedule();
    /* the sheet has been answered: the card may move on now, on the app's own read timer, and a tap
       on the card still ends that wait early */
    try { if (window.armDocAdvance) window.armDocAdvance(); } catch (e) {}
    /* the answer to «غلطت ليه؟» can be taller than what is left of the screen: bring its end,
       and the button under it, into view so he never has to hunt for the way out */
    setTimeout(function () {
      try {
        var b = document.querySelector("[data-ap]");
        if (!b) return;
        var last = b.lastElementChild || b;
        var over = Math.ceil(last.getBoundingClientRect().bottom - window.innerHeight + 12);
        if (over > 0) window.scrollBy(0, Math.min(over, 260));
      } catch (e) {}
    }, 60);
  };

  window.__apDone = function (key) {
    if (key) delete treat[key]; else treat = {};   /* no key: clear every question's treatment */
    try {
      var cc = card();
      if (cc) cc.classList.remove("ap-s1", "ap-s2", "ap-s3", "ap-s4");
    } catch (e) {}
    pending = null;
    schedule();
  };

  /* ---------- the immediate re-ask, inside the same block ---------- */
  function reask(key, chosen) {
    var it = quizOf(key);
    var box = document.getElementById("apReask");
    if (!it || !box) return;
    var q = it.q, h = "";
    for (var i = 0; i < q.o.length; i++) {
      var c = "ap-o";
      if (chosen !== null) {
        if (i === q.a) c += " ok";
        else if (i === chosen) c += " bad";
        else continue;
      }
      h += '<button class="' + c + '" ' + (chosen !== null ? "disabled" : "") + ' onclick="__apRe(\'' + key + "'," + i + ')">' + esc(q.o[i]) + "</button>";
    }
    if (chosen !== null && chosen !== q.a && q.w) h += '<div class="ap-p tip">' + (window.__mixX?window.__mixX(q.w,'wrong'):esc(q.w)) + "</div>";
    if (chosen !== null && chosen === q.a) h += '<div class="ap-p ok"><b>كده صح</b>السؤال اتسجل صح في الدكتور، وهيرجعلك في معاده.</div>';
    box.innerHTML = h;   /* no "تمام" button: the card reads the explanation out and moves on by itself */
  }
  window.__apRe = function (key, i) {
    var it = quizOf(key);
    if (!it) return;
    var ok = i === it.q.a;
    try {
      window.__apInternal = true;
      if (window.labRec) window.labRec(key, ok);
      if (!ok && window.__trapRec) window.__trapRec(key, i, false);
    } catch (e) {} finally { window.__apInternal = false; }
    reask(key, i);
  };

  function close() { var n = document.getElementById("apov"); if (n && n.parentNode) n.parentNode.removeChild(n); }
  window.__apClose = function () { pending = null; stopDrill(); close(); };


  /* ---------- the immediate re-ask ---------- */
  function reask(key, chosen, correctAt) {
    var it = quizOf(key);
    var box = document.getElementById("apReask");
    if (!it || !box) return;
    var q = it.q;
    var h = "";
    for (var i = 0; i < q.o.length; i++) {
      var c = "ap-o";
      if (chosen !== null) {
        if (i === q.a) c += " ok";
        else if (i === chosen) c += " bad";
        else continue;
      }
      h += '<button class="' + c + '" ' + (chosen !== null ? "disabled" : "") + ' onclick="__apRe(\'' + key + "'," + i + ')">' + esc(q.o[i]) + "</button>";
    }
    if (chosen !== null && chosen !== q.a && q.w) h += '<div class="ap-p tip">' + (window.__mixX?window.__mixX(q.w,'wrong'):esc(q.w)) + "</div>";
    if (chosen !== null && chosen === q.a) h += '<div class="ap-p ok"><b>كده صح</b>السؤال اتسجل صح في الدكتور، وهيرجعلك في معاده.</div>';
    box.innerHTML = h;
  }
  window.__apRe = function (key, i) {
    var it = quizOf(key);
    if (!it) return;
    var ok = i === it.q.a;
    try {
      window.__apInternal = true;
      if (window.labRec) window.labRec(key, ok);
      if (!ok && window.__trapRec) window.__trapRec(key, i, false);
    } catch (e) {} finally { window.__apInternal = false; }
    reask(key, i, it.q.a);
  };

  /* ---------- the timed drill ---------- */
  var D = null, DT = 0;
  function stopDrill() { if (DT) { clearInterval(DT); DT = 0; } D = null; }

  window.__apDrill = function () {
    style();
    var s = st();
    var keys = s.drill.slice(0);
    if (!keys.length) {
      ovOpen("apov",ovBack("apov")+ "<h3>تدريب السرعة</h3><div class=\"ap-miss\">مفيش أسئلة هنا لسه. لما تغلط وتقول استعجلت، السؤال بييجي هنا.</div><button class=\"ap-b\" onclick=\"__apClose()\">تمام</button>");
      return;
    }
    D = { keys: keys, i: 0, right: 0, n: 0, miss: [], sel: null, left: 10, ord: {} };
    for (var z = 0; z < keys.length; z++) {
      var it0 = quizOf(keys[z]);
      if (!it0) continue;
      var o = [];
      for (var y = 0; y < it0.q.o.length; y++) o.push(y);
      for (var y2 = o.length - 1; y2 > 0; y2--) { var r = Math.floor(Math.random() * (y2 + 1)), t = o[y2]; o[y2] = o[r]; o[r] = t; }
      D.ord[keys[z]] = o;
    }
    drillPaint();
    if (DT) clearInterval(DT);
    DT = setInterval(function () {
      if (!D) { stopDrill(); return; }
      if (!document.getElementById("apov")) { stopDrill(); return; }
      if (D.sel !== null) return;
      D.left--;
      var t = document.getElementById("apLeft");
      if (t) t.textContent = D.left + "";
      if (D.left <= 0) drillAnswer(-1);
    }, 1000);
  };

  function drillPaint() {
    if (!D) return;
    if (D.i >= D.keys.length) {
      stopDrillKeep();
      /* what he got right under the clock is done being "rushed"; what he missed stays in the drill */
      try {
        var ss = st();
        ss.drill = ss.drill.filter(function (k) { return D.miss.indexOf(k) >= 0; });
        save(ss);
      } catch (e) {}
      var h = "<h3>تدريب السرعة</h3>" +
        '<div class="ap-p ok"><b>' + D.right + " من " + D.n + "</b>" +
        (D.right === D.n ? "كله تحت الضغط. كده الكلام بيبان." : "اللي فاتك رجع لمراجعتك النهاردة.") + "</div>";
      if (D.miss.length) {
        h += '<div class="ap-miss">اللي فاتك:</div>';
        for (var m = 0; m < D.miss.length; m++) {
          var it = quizOf(D.miss[m]);
          if (it) h += '<div class="ap-card"><b>' + esc(it.q.q) + "</b><em>" + esc(it.q.o[it.q.a]) + "</em></div>";
        }
      }
      h += '<button class="ap-b" onclick="__apDrill()">كمان مرة</button><button class="ap-b ghost" onclick="__apClose()">تمام</button>';
      ovOpen("apov",ovBack("apov")+ h);
      return;
    }
    var key = D.keys[D.i], it = quizOf(key);
    if (!it) { D.i++; drillPaint(); return; }
    var q = it.q;
    var ord = D.ord[key] && D.ord[key].length === q.o.length ? D.ord[key] : q.o.map(function (_, n) { return n; });
    var at = ord.indexOf(q.a);
    var h2 = '<div class="ap-top"><b>تدريب السرعة</b><i id="apLeft">' + D.left + "</i></div>" +
      '<div class="ap-bar"><i style="width:' + Math.max(0, Math.min(100, D.left * 10)) + '%"></i></div>' +
      '<div class="ap-q">' + esc(q.q) + "</div>";
    for (var i = 0; i < ord.length; i++) {
      var c = "ap-o";
      if (D.sel !== null) { if (i === at) c += " ok"; else if (i === D.sel) c += " bad"; else continue; }
      h2 += '<button class="' + c + '" ' + (D.sel !== null ? "disabled" : "") + ' onclick="__apDa(' + i + ')">' + esc(q.o[ord[i]]) + "</button>";
    }
    ovOpen("apov",ovBack("apov")+ h2);
  }
  window.__apDa = function (i) { drillAnswer(i); };
  function drillAnswer(i) {
    if (!D || D.sel !== null) return;
    var key = D.keys[D.i], it = quizOf(key);
    if (!it) { D.i++; drillPaint(); return; }
    var ord = D.ord[key] && D.ord[key].length === it.q.o.length ? D.ord[key] : it.q.o.map(function (_, n) { return n; });
    var picked = i >= 0 ? ord[i] : -1;              /* the drill shows a shuffled order; the app records the original */
    D.sel = i; D.n++;
    var ok = picked === it.q.a;
    if (ok) D.right++; else D.miss.push(key);
    /* the answer goes into the app's own record, so a fast right answer counts like any other */
    try {
      window.__apInternal = true;
      if (window.labRec) window.labRec(key, ok);
      if (!ok && window.__trapRec && picked >= 0) window.__trapRec(key, picked, false);
    } catch (e) {} finally { window.__apInternal = false; }
    if (!ok) pullForward(key);
    drillPaint();
    setTimeout(function () { if (D) { D.i++; D.sel = null; D.left = 10; drillPaint(); } }, ok ? 550 : 1300);
  }
  function stopDrillKeep() { if (DT) { clearInterval(DT); DT = 0; } }

  /* ---------- the glossary ---------- */
  window.__apGloss = function () {
    style();
    var s = st();
    var h = "<h3>كلماتي</h3>";
    if (!s.gloss.length) h += '<div class="ap-miss">مفيش كلمات لسه. لما تغلط وتقول مش عارف الكلمة، الكلمة بتتحول لكارت هنا.</div>';
    for (var i = 0; i < s.gloss.length; i++) {
      var g = s.gloss[i];
      h += '<div class="ap-card"><b>' + esc(g.en) + "</b>" + (g.ar ? "<em>" + esc(g.ar) + "</em>" : "") +
        (g.why ? "<small>" + esc(g.why) + "</small>" : "") + "</div>";
    }
    h += '<button class="ap-b ghost" onclick="__apClose()">تمام</button>';
    ovOpen("apov",ovBack("apov")+ h);
  };

  window.__apCount = function () { var s = st(); return { drill: s.drill.length, gloss: s.gloss.length }; };

  /* ---------- hooks ---------- */
  function fire(key, ok, pick) {
    if (!on()) return;
    if (ok) return;
    if (!quizOf(key)) return;
    pending = { key: key, pick: (typeof pick === "number" ? pick : -1), at: Date.now(), stage: 1 };
    /* three beats, no taps: the red, the green and the reason together, then فوزي بك, then the four
       answers. The reason sits with the two options because he asked for it that way: he wants to
       see what he got wrong at the same moment he sees which one he picked. */
    var K = (+window.__apSpeed > 0 ? +window.__apSpeed : 1);   /* 1 in the app; a capture can slow the beats to photograph them */
    var steps = [[2, 380 * K], [3, 760 * K]];
    for (var b = 0; b < steps.length; b++) {
      (function (stage, ms) {
        setTimeout(function () {
          if (!pending || pending.key !== key) return;
          pending.stage = stage;
          schedule();
        }, ms);
      })(steps[b][0], steps[b][1]);
    }
    schedule();
  }

  function hook() {
    /* Once per page, on the page and not on the funnel: rival.js wraps labRec after us, which puts
       its wrapper in front and hides __ap, and the interval below would take that as unhooked and
       wrap a second time. One flag per funnel, because __trapRec can arrive later than labRec. */
    if (window.labRec && !window.__apLabRec) {
      window.__apLabRec = true;
      var o = window.labRec;
      var w = function (key, ok) {
        var r = o.apply(this, arguments);
        if (!window.__apInternal) {
          try {
            if (!ok) {
              /* __trapRec runs in the same tick, right after this, with the option he picked */
              setTimeout(function () {
                var go = function () { fire(key, false, LASTPICK[key]); };
                if (window.__agHold) window.__agHold(key, go); else go();
              }, 0);
            }
          } catch (e) {}
        }
        return r;
      };
      w.__ap = true;
      window.labRec = w;
    }
    if (window.__trapRec && !window.__trapRec.__ap) {
      var t = window.__trapRec;
      var w2 = function (key, pick, ok) {
        if (!window.__apInternal && ok === false) LASTPICK[key] = pick;
        return t.apply(this, arguments);
      };
      w2.__ap = true;
      window.__trapRec = w2;
    }
  }
  hook();
  var tries = 0, iv = setInterval(function () {
    hook();
    if (window.__apLabRec && window.__trapRec && window.__trapRec.__ap) clearInterval(iv);
    if (++tries > 40) clearInterval(iv);
  }, 250);

  function mark() {
    try {
      var h = document.documentElement;
      /* the red and the green are mine, so my sheet goes in with the mode, not with the first wrong
         answer: otherwise the first wrong answer of a session shows today's colours */
      if (on()) { style(); h.classList.add("ap-on"); }
      else h.classList.remove("ap-on");
    } catch (e) {}
  }
  window.__apMark = mark;

  function begin() {
    mark();
    /* the body, not #app: the app replaces #app itself on a cold open */
    if (window.MutationObserver) new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    schedule();
  }
  try {
    window.addEventListener("nm:change", function () {
      if (!on()) { stopDrill(); pending = null; treat = {}; close(); }
      mark();
      schedule();
    });
  } catch (e) {}
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", begin);
  else begin();
})();
