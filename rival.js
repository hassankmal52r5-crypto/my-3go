/* rival.js — فوزي بك: المنافس.

   Additive by design, the same discipline as review.js and cumul.js:
   - its own file, its own styles (every class prefixed rv-), its own storage key, its own nodes;
   - it replaces no render function and writes no progress key of the app's;
   - it hangs off window.labRec, which is the one funnel every answering path in the app already
     goes through (the Doctor, the lab runner, the mock, the weak-ten drill), so he takes exactly
     the questions the user takes without touching a single one of them.

   Entirely offline and canned: no model call, no network, no dependency. Every line he says is in
   SAY below, and his own answer is a stable hash of the question key and the day, so the same
   question gives him the same answer twice in the same day.

   He is off unless the switch in newmodes.js is on. Off means: no bar, no line, no write. */
(function () {
  "use strict";
  if (window.__rvFawzy) return;
  window.__rvFawzy = true;

  var KEY = "my3go.rival.v1";      /* the only key this file ever writes */
  var NAME = "فوزي بك";

  /* ---------- his lines ----------
     He addresses the room, never the user. A statement, a decision, an announcement. He is the
     champion when he wins and the victim when he loses, nothing is his fault, and a wrong answer
     is a scandal with a committee behind it. No line here just says "correct". */
  var SAY = {
    /* the user got one wrong. He asked for teeth: the Mortada register, sharp and funny, and never
       about anything real — no slurs, nothing sexual, no threats, nothing about his family. */
    miss: [
      "غلط. أنا كنت شامم الغلطة دي من بدري.",
      "إيه ده؟ إنت بتحفظ ولا بتتفرج؟ أنا هعمل مؤتمر صحفي على الغلطة دي.",
      "خايب. أنا مش عارف إنت بتفتح المحاضرة ليه أصلاً.",
      "فاشل؟ لأ، فاشل شتيمة. إنت أسوأ من كده بشويّة.",
      "إنت بتبص في السقف ولا بتذاكر؟ السقف بيذاكر أكتر منك.",
      "مش بتحفظ. مش بتفهم. بس عندك ثقة. دي الحاجة الوحيدة اللي عندك.",
      "إنت بتذاكر بالمزاج، والمزاج مش بيحل أسئلة.",
      "أنا مش هقول إنك بتغلط كتير. أنا هقول إنك بتغلط بشكل منظم.",
      "الغلطة دي هتتقرا في البيان، واسمك في أول سطر.",
      "أنا عندي لجنة بتحلل أداءك. اللجنة قالت: مفيش.",
      "غلطة زي دي بتتحسب على الحكم، مش عليّا. بس أنا هسيبها تعدي النهاردة.",
      "قوم ذاكر. أنا مش هعلّق على اللي شفته ده."
    ],
    /* the user got one right */
    right: [
      "جاوبت؟ أنا جاوبت قبلك وأنا واقف.",
      "حظ. المرة الجاية هتشوف.",
      "كله بفضل تدريبي. أنا صبرت عليك.",
      "واحد صح مش بيغير حاجة."
    ],
    /* he got it wrong and the user got it right */
    his: [
      "فيه غلط في الصياغة. أنا مش بغلط.",
      "أنا قلت الصح في دماغي. اللجنة كتبتها غلط.",
      "ده مش سؤال. ده كمين. وأنا هروح أشتكي."
    ],
    /* the user is clearly ahead, so he backs off into the victim */
    ahead: [
      "ماشي، إنت كسبان دلوقتي. بس ده مش عدل.",
      "أنا الحقيقة، واللي يقول غير كده يشتكي.",
      "خد النتيجة. أنا مش طالب منك حاجة."
    ],
    /* a full day went by with nothing done */
    day: [
      "يوم كامل ومفيش حاجة؟ أنا هبعتلك إنذار رسمي على الجدول.",
      "إمبارح كله كان قاعد. الملعب فاضي وأنا بدرب لوحدي.",
      "يوم ضاع. أنا مش زعلان على المذاكرة، أنا زعلان على الوقت اللي اتحرق."
    ],
    /* the same, when the user is clearly ahead: he stops pushing */
    daySoft: [
      "إنت سايب الملعب من امبارح. أنا مش هزعّق، بس أنا شايف.",
      "مفيش مذاكرة من امبارح. خلاص، أنا مش هتكلم."
    ],
    /* nothing answered on the question in front of him yet */
    wait: [
      "أنا جاوبت. مستنيك.",
      "خد وقتك. أنا مش مستعجل، أنا كاسب أصلاً."
    ]
  };

  /* ---------- state ---------- */
  function blank() { return { me: { r: 0, n: 0 }, him: { r: 0, n: 0 }, last: {}, cur: null, nag: "", v: {} }; }
  function st() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { s = null; }
    if (!s || typeof s !== "object") s = blank();
    if (!s.me || typeof s.me !== "object") s.me = { r: 0, n: 0 };
    if (!s.him || typeof s.him !== "object") s.him = { r: 0, n: 0 };
    if (!s.last || typeof s.last !== "object") s.last = {};
    if (!s.v || typeof s.v !== "object") s.v = {};
    if (typeof s.nag !== "string") s.nag = "";
    return s;
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }

  function dayKey(d) { d = d || new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function dayNum(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || "")); return m ? Math.round(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5) : null; }
  function today() { return dayKey(); }

  /* ---------- his lines: a bank dealt like a deck ----------
     The bank is data (fawzy-lines.js); this only decides which line comes out. Each situation gets
     its own shuffled deck per screen, so:
       - a line is never seen twice until its deck has run out, which kills the short cycle;
       - the line that just played is pushed back and another drawn, so nothing repeats back to back;
       - the deck is per screen, so the Doctor and امسك الغلطة do not read the same list in step;
       - a new session reshuffles, so the order is not the same from one session to the next. */
  var DECKS = {};
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function line(cat) {
    var bank = (window.FAWZY_LINES && window.FAWZY_LINES[cat]) || SAY[cat] || SAY.miss;
    if (!bank || !bank.length) return "";
    var scr = "";
    try { scr = screenKey(); } catch (e) {}
    var k = scr + "|" + cat, d = DECKS[k];
    if (!d || !d.length) d = DECKS[k] = shuffle(bank.map(function (_, i) { return i; }));
    var s = st(), prev = (s.lastLine && s.lastLine[k]) || "";
    var pick = bank[d.pop()];
    if (pick === prev && d.length) { var alt = d.pop(); d.push(bank.indexOf(pick)); pick = bank[alt]; }
    s.lastLine = s.lastLine || {};
    s.lastLine[k] = pick; save(s);
    return pick;
  }

  /* ---------- his own answer ----------
     Stable for a question on a given day. He is sharper on a question the app already knows the user
     fell for, and on one he has marked as a trap; he drops off when the user is clearly ahead, which
     is the only way he ever backs off. */
  function hash(s) { var h = 2166136261, i; for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; }
  function chance(key, s) {
    var p = 0.6;
    try { var tr = (S.lab && S.lab.traps) || {}; if (tr[key]) p += 0.18; } catch (e) {}
    try { var sr = (S.lab && S.lab.srs) || {}; if (sr[key] && sr[key].w > 0) p += 0.1; } catch (e) {}
    var lead = (s.me.r || 0) - (s.him.r || 0);
    if (lead >= 3) p -= 0.2;
    if (lead <= -5) p -= 0.1;
    return Math.max(0.15, Math.min(0.9, p));
  }
  function hisAnswer(key) { var s = st(); return hash(key + "|" + today()) < chance(key, s) ? 1 : 0; }

  /* the line he says while the question is still unanswered: fixed for the day, so redrawing the
     bar cannot change it, and a redraw cannot redraw itself in a loop */
  function waitLine() {
    var s = st();
    if (!s.wait) { s.wait = line("wait"); save(s); }
    return s.wait;
  }

  /* ---------- what happens on one answer ---------- */
  function onAnswer(key, ok) {
    if (!window.__nmOn || !window.__nmOn("rival")) return;   /* off means off: not one byte of his score */
    if (!key || typeof ok !== "boolean") return;
    if (String(key).indexOf("|q|") < 0) return;    /* a flashcard or a recall card is not his game */
    var s = st();
    var mine = ok ? 1 : 0;
    var his = hisAnswer(key);
    s.me.n++; s.me.r += mine;
    s.him.n++; s.him.r += his;
    s.v[key] = his;
    /* the verdict map is for the bar on the question in front of him; keep it small */
    var ks = Object.keys(s.v);
    if (ks.length > 300) { for (var i = 0; i < ks.length - 200; i++) delete s.v[ks[i]]; }
    var cat;
    if (!mine) cat = "miss";
    else if (!his) cat = "his";
    else cat = "right";
    if (mine && (s.me.r - s.him.r) >= 3) cat = "ahead";
    s.cur = { key: key, u: mine, h: his, cat: cat, say: line(cat) };
    save(s);
    /* a wrong answer gets the three beats; a right one gets his line and nothing hidden, held for
       its reading time, and a tap there moves the round on */
    if (mine) { tlClear(); TL.correct = true; TL.arm = nowMs(); }
    else tlStart(key);
    decorate();
  }
  window.__rvAnswer = onAnswer;

  /* ---------- the three beats after a wrong answer ----------
     He cannot read three things at once. The two options and the reason come first and hold for
     5.5s, then the reason steps aside and his line holds alone for 6.5s, then his line goes and the
     four answers arrive. The stage rides on <html data-rvstage>, so a re-render of the card cannot
     reset it, and it is dropped the moment the question under him changes or he leaves the card.
     One wrong answer, one run: the beats start in onAnswer, which only a real answer reaches. */
  var TL = { key: null, q: null, t: [], stage: 0, arm: 0, correct: false };
  function questionText() {
    var app = document.getElementById("app");
    var q = app && app.querySelector(".card .q");
    return q ? String(q.textContent || "").replace(/\s+/g, " ").trim() : null;
  }
  function stageSet(n) {
    TL.stage = n;
    try {
      if (n) document.documentElement.setAttribute("data-rvstage", String(n));
      else document.documentElement.removeAttribute("data-rvstage");
    } catch (e) {}
  }
  function tlClear() {
    for (var i = 0; i < TL.t.length; i++) clearTimeout(TL.t[i]);
    TL.t = []; TL.key = null; TL.q = null; TL.correct = false;
    if (TL.stage) stageSet(0);
  }
  /* how long his line holds the screen: five seconds a word, so the line he actually says decides
     it - 9 words is 45s, 13 words 65s - with 6s as the floor for the shortest. He asked for that in
     so many words: long enough to read the line, and never cut short by what comes after him. */
  function holdMs(say) {
    var w = String(say || "").trim().split(/\s+/).filter(function (x) { return x; }).length;
    return Math.max(6000, w * 5000);
  }
  window.__rvHold = holdMs;
  function tlStart(key) {
    tlClear();
    TL.key = key;
    TL.q = questionText();
    stageSet(1);
    var s0 = st();
    var hold = holdMs(s0.cur && s0.cur.key === key ? s0.cur.say : "");
    TL.t.push(setTimeout(function () {
      if (TL.key !== key) return;
      TL.arm = nowMs();
      stageSet(2);
      schedule();
    }, 5500));
    TL.t.push(setTimeout(function () {
      if (TL.key !== key) return;
      /* the four answers wait for him, not the other way round: the beat after his line is his
         reading time, measured from the moment his line goes up */
      stageSet(window.__nmOn && window.__nmOn("autopsy") ? 3 : 4);
      schedule();
    }, 5500 + hold));
  }
  /* A tap during his hold goes straight to the four answers: he reads as long as he likes, but the
     screen never holds him. A gesture that began before his beat started is ignored, so the tap that
     answered the question cannot dismiss him, and التالي keeps its own job. */
  function skipNow() {
    if (TL.stage !== 2) return;
    for (var i = 0; i < TL.t.length; i++) clearTimeout(TL.t[i]);
    TL.t = [];
    stageSet(window.__nmOn && window.__nmOn("autopsy") ? 3 : 4);
    schedule();
  }
  /* event.timeStamp and performance.now() share one origin; Date.now() does not, which is why the
     arm stamp is taken from nowMs() */
  function nowMs() {
    try { return (window.performance && performance.now) ? performance.now() : Date.now(); }
    catch (e) { return Date.now(); }
  }
  function onSkipTap(e) {
    if (!TL.correct && TL.stage !== 2) return;
    try {
      var ts = (e && typeof e.timeStamp === "number") ? e.timeStamp : nowMs();
      /* a gesture that began before his beat started, or in its first third of a second, is not a
         tap on him: the tap that answered the question cannot dismiss him */
      if (TL.arm && (ts < TL.arm || nowMs() - TL.arm < 350)) return;
      var t = e.target;
      if (t && t.closest && t.closest('button[onclick*="labDocNext"]')) return;
    } catch (err) {}
    if (TL.correct) {
      /* on a correct answer a tap ends his hold and lets the round move on */
      TL.correct = false;
      try { if (window.__docAdvance) window.__docAdvance(); } catch (e2) {}
      return;
    }
    skipNow();
  }
  window.__rvSkip = skipNow;
  /* he picked one of the four: the reason comes back into view with everything else */
  window.__rvStage4 = function () {
    if (!TL.key) return;
    for (var i = 0; i < TL.t.length; i++) clearTimeout(TL.t[i]);
    TL.t = [];
    stageSet(4);
    schedule();
  };

  /* ---------- the bar under the question ---------- */
  var CSS = [
    ".rv-bar{margin-top:12px;padding:10px 12px;border-radius:13px;background:#f7f4ff;border:1px solid #ece5fb;",
    "direction:rtl;text-align:right;font-family:system-ui,-apple-system,'Segoe UI',sans-serif}",
    ".rv-h{display:flex;align-items:center;gap:8px}",
    ".rv-n{font:900 12.5px/1.2 system-ui,sans-serif;color:#5b21b6}",
    ".rv-q{margin-top:6px;font:700 13px/1.7 system-ui,sans-serif;color:#3f3a5c}",
    ".rv-mark{flex:none;width:16px;height:16px;display:flex;align-items:center;justify-content:center;color:#059669}",
    ".rv-mark.no{color:#8d87a8}",
    ".rv-mark svg{width:15px;height:15px}",
    ".rv-day{margin:12px 0 4px;padding:12px 14px;border-radius:14px;background:#fff;border:1px solid #f0e7fb;",
    "box-shadow:0 1px 3px rgba(30,27,75,.05);direction:rtl;text-align:right;",
    "font-family:system-ui,-apple-system,'Segoe UI',sans-serif}",
    ".rv-day .rv-n{font-size:13px}",
    ".rv-day .rv-q{margin-top:5px;font-size:13.5px}",
    /* while the four answers are open his line goes to one compact row, so his line, the four
       answers and the app's Next button all fit a phone screen without scrolling */
    /* the three beats he asked for: the reason alone, then his line alone, then the four answers */
    'html[data-rvstage="1"] .rv-bar,html[data-rvstage="3"] .rv-bar{display:none!important}',
    'html[data-rvstage="2"] #app .fb.bad,html[data-rvstage="3"] #app .fb.bad{display:none!important}',
    /* his beat is the one where his line has to be read: the bar keeps its line even when it is
       the compact one that sits above the four answers */
    'html[data-rvstage="2"] .rv-bar.rv-compact .rv-q{display:block!important}',
    ".rv-bar.rv-compact{padding:7px 10px}",
    ".rv-bar.rv-compact{padding:6px 10px}",
    ".rv-bar.rv-compact .rv-h{display:flex}",
    ".rv-bar.rv-compact .rv-q{display:none}",
    'html[data-theme="night"] .rv-bar{background:#171137;border-color:rgba(139,92,246,.3)}',
    'html[data-theme="night"] .rv-n{color:#c4b5fd}',
    'html[data-theme="night"] .rv-q{color:#e5e1f5}',
    'html[data-theme="night"] .rv-day{background:#171137;border-color:rgba(139,92,246,.3);box-shadow:none}'
  ].join("");

  function style() {
    if (document.getElementById("rvCss")) return;
    var s = document.createElement("style");
    s.id = "rvCss";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  var TICK = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.8 12.6l4.6 4.6L19.2 7.4"/></svg>';
  var X = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.6 6.6l10.8 10.8M17.4 6.6 6.6 17.4"/></svg>';

  /* the question on screen, so his verdict belongs to the question in front of him and not to the
     last one he happened to see */
  function screenKey() {
    var app = document.getElementById("app");
    if (!app) return null;
    var q = app.querySelector(".card .q");
    if (!q) return null;
    var t = (q.textContent || "").trim();
    if (!t) return null;
    return window.__apKeyOfText ? window.__apKeyOfText(t) : null;
  }

  function strip(app) {
    var a = app.querySelectorAll("[data-fawzy]");
    for (var i = 0; i < a.length; i++) if (a[i].parentNode) a[i].parentNode.removeChild(a[i]);
  }

  function barNode(s, key) {
    var b = document.createElement("div");
    b.className = "rv-bar"; b.setAttribute("data-fawzy", "bar"); b.setAttribute("dir", "rtl");
    var said = s.cur && key && s.cur.key === key ? s.cur.say : waitLine();
    var mine = key && s.cur && s.cur.key === key ? s.cur.h : (key && s.v[key]);
    var mark = (mine === 0 || mine === 1)
      ? '<span class="rv-mark' + (mine ? "" : " no") + '" title="' + (mine ? "جاوبها صح" : "غلطها هو كمان") + '">' + (mine ? TICK : X) + "</span>"
      : "";
    /* no counter on the bar: a wrong number is worse than no number, and he does not want one. The
       row is his name and the mark on the question in front of him, nothing else. */
    b.innerHTML = '<div class="rv-h">' + mark + '<span class="rv-n">' + NAME + "</span></div>" +
      '<div class="rv-q">' + esc(said) + "</div>";
    return b;
  }
  function esc(t) { return String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

  /* ---------- the day he did nothing ---------- */
  function lastActiveDay() {
    var best = null;
    try {
      var act = (S && S.act) || {};
      for (var k in act) {
        var a = act[k];
        if (!a) continue;
        var any = (a.q || 0) + (a.c || 0) + (a.f || 0) + (a.r || 0) + (a.b || 0);
        if (any > 0 && (best === null || dayNum(k) > dayNum(best))) best = k;
      }
    } catch (e) {}
    return best;
  }

  window.__rvLast = lastActiveDay;
  window.__rvDecorate = function () { decorate(); };

  function dayNode(txt) {
    var b = document.createElement("div");
    b.className = "rv-day"; b.setAttribute("data-fawzy", "day"); b.setAttribute("dir", "rtl");
    b.innerHTML = '<div class="rv-n">' + NAME + "</div><div class=\"rv-q\">" + esc(txt) + "</div>";
    return b;
  }

  /* ---------- the day he did nothing ---------- */
  function lastActiveDay() {
    var best = null;
    try {
      var act = (S && S.act) || {};
      for (var k in act) {
        var a = act[k];
        if (!a) continue;
        var any = (a.q || 0) + (a.c || 0) + (a.f || 0) + (a.r || 0) + (a.b || 0);
        if (any > 0 && (best === null || dayNum(k) > dayNum(best))) best = k;
      }
    } catch (e) {}
    return best;
  }

  function dayLine(s) {
    var last = lastActiveDay();
    if (!last) return "";                          /* nothing recorded at all: nothing to nag about */
    var t = dayNum(today()), l = dayNum(last);
    if (l === null || t === null) return "";
    if (t - l < 2) return "";                      /* a day has to be gone, not a night */
    if (s.nagDay === today() && s.nag) return s.nag;
    var lead = (s.me.r || 0) - (s.him.r || 0);
    s.nag = line(lead >= 3 ? "daySoft" : "day");
    s.nagDay = today();
    save(s);
    return s.nag;
  }

  /* ---------- mount ---------- */
  var queued = false;
  function decorate() {
    queued = false;
    var app = document.getElementById("app");
    if (!app) return;
    if (!window.__nmOn || !window.__nmOn("rival")) { strip(app); return; }
    style();
    /* the beats belong to the question they started on: another question, or no question at all,
       ends them where they are */
    if (TL.key && questionText() !== TL.q) tlClear();
    var s = st();

    /* home: the day he let slide */
    var onHome = true;
    try { onHome = (typeof cur === "undefined" || !cur); } catch (e) { onHome = true; }
    if (onHome) {
      var txt = dayLine(s);
      var had = app.querySelector("[data-fawzy='day']");
      if (!txt) { if (had && had.parentNode) had.parentNode.removeChild(had); }
      else if (!had) {
        var d = dayNode(txt);
        d.setAttribute("data-say", txt);
        app.insertBefore(d, app.firstChild);
      } else if (had.getAttribute("data-say") !== txt) {
        had.setAttribute("data-say", txt);
        var qq = had.querySelector(".rv-q");
        if (qq) qq.textContent = txt;
      }
      var old = app.querySelector(".rv-bar");
      if (old && old.parentNode) old.parentNode.removeChild(old);
      return;
    }

    var dayCard = app.querySelector("[data-fawzy='day']");
    if (dayCard && dayCard.parentNode) dayCard.parentNode.removeChild(dayCard);

    /* a question on screen: his verdict sits under it */
    var card = null, qs = app.querySelectorAll(".card");
    for (var i = 0; i < qs.length; i++) {
      /* the Boss has no فوزي: he is the Doctor's rival, and his bar must not open the Boss card */
      if (qs[i].classList.contains("bosscard")) { strip(qs[i]); continue; }
      if (qs[i].querySelector(".q")) { card = qs[i]; break; }
    }
    if (!card) { strip(app); return; }
    var key = screenKey();
    var want = barNode(s, key);
    /* one place for him on every screen that carries a question: directly above the question
       itself, whatever else the card grows underneath - answers, the autopsy block, buttons. */
    var qEl = card.querySelector(".q");
    var ap = card.querySelector("[data-ap]");
    if (ap) want.className = "rv-bar rv-compact";
    /* the Doctor card has no mood face any more: the slot it used to hold at the top of the card is
       his now, so his bar opens the card and the question follows it */
    var topSlot = card.classList.contains("doccard");
    var have = card.querySelector(".rv-bar");
    if (have) {
      if (have.innerHTML !== want.innerHTML) { have.parentNode.replaceChild(want, have); have = want; }
      if (topSlot) {
        if (card.firstElementChild !== have) card.insertBefore(have, card.firstElementChild);
        return;
      }
      if (qEl && qEl.parentNode && have.nextElementSibling !== qEl) qEl.parentNode.insertBefore(have, qEl);
      return;
    }
    if (topSlot) { card.insertBefore(want, card.firstChild); return; }
    if (qEl && qEl.parentNode) { qEl.parentNode.insertBefore(want, qEl); return; }
    card.insertBefore(want, card.firstChild);
  }

  function schedule() {
    if (queued) return;
    queued = true;
    (window.requestAnimationFrame || function (f) { setTimeout(f, 16); })(decorate);
  }

  /* ---------- hook: the app's own recorder ----------
     window.labRec is rec(): every answering path in the app calls it with the question key and
     whether the answer was right. Wrapping it is how he takes the same questions; nothing else
     about the app changes. */
  function hook() {
    /* Once per page. autopsy.js wraps this same funnel after us, which puts its own wrapper in
       front and hides __rv, and the interval below would then take it as unhooked and wrap again;
       two rival wrappers in one chain count every answer twice. The flag is on the page, not on
       the funnel, so no later wrapper can hide it. */
    if (!window.labRec || window.__rvHooked) return;
    window.__rvHooked = true;
    var o = window.labRec;
    var w = function (key, ok) {
      var r = o.apply(this, arguments);
      try { if (!window.__apInternal) onAnswer(key, !!ok); } catch (e) {}
      return r;
    };
    w.__rv = true;
    window.labRec = w;
  }
  hook();
  /* newmodes.js loads first, but the app's own scripts are inline and finish before us; if the
     funnel is not there yet, take it as soon as it is */
  var tries = 0, iv = setInterval(function () {
    hook();
    if (window.__rvHooked) { clearInterval(iv); }
    if (++tries > 40) clearInterval(iv);
  }, 250);

  function begin() {
    /* the body, not #app: the app replaces #app itself on a cold open, which would leave an
       observer on a node that is no longer on the page */
    if (window.MutationObserver) new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    /* the tap that skips his hold: on the document, so it works on a card that was redrawn */
    try {
      document.addEventListener("pointerdown", onSkipTap, true);
      document.addEventListener("click", onSkipTap, true);
    } catch (e) {}
    try { window.addEventListener("nm:change", function () { schedule(); }); } catch (e) {}
    schedule();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", begin);
  else begin();
})();
