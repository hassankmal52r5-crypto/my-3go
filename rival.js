/* rival.js — المنافس.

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
  var NAME = "المنافس";



  /* ---------- state ---------- */
  function blank() { return { me: { r: 0, n: 0 }, him: { r: 0, n: 0 }, rs: {}, last: {}, cur: null, nag: "", v: {} }; }
  function st() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { s = null; }
    if (!s || typeof s !== "object") s = blank();
    if (!s.me || typeof s.me !== "object") s.me = { r: 0, n: 0 };
    if (!s.him || typeof s.him !== "object") s.him = { r: 0, n: 0 };
    if (!s.rs || typeof s.rs !== "object") s.rs = {};
    if (!s.last || typeof s.last !== "object") s.last = {};
    if (!s.v || typeof s.v !== "object") s.v = {};
    if (typeof s.nag !== "string") s.nag = "";
    return s;
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }

  /* one counter a rival, keyed by his roster id. An install from the single-rival build carries his
     count on s.him; it is adopted as the first rival's, once, so his score survives the change. */
  function rs(s, rid) {
    if (!s.rs || typeof s.rs !== "object") s.rs = {};
    var o = s.rs[rid];
    if (!o) {
      var first = (ROSTER && ROSTER[0]) ? ROSTER[0].id : "";
      o = s.rs[rid] = (rid === first && s.him && typeof s.him.r === "number")
        ? { r: s.him.r, n: s.him.n || 0 } : { r: 0, n: 0 };
    }
    if (typeof o.r !== "number") o.r = 0;
    if (typeof o.n !== "number") o.n = 0;
    return o;
  }

  function dayKey(d) { d = d || new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function dayNum(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || "")); return m ? Math.round(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5) : null; }
  function today() { return dayKey(); }

  /* ---------- his lines: a bank dealt like a deck ----------
     The bank is data (rival-lines.js); this only decides which line comes out. Each situation gets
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
  /* a rival's own bank, when the bank file carries one under his id; until it does, every rival
     reads the shared flat bank, so one rival's install keeps working unchanged */
  function bankFor(rid) {
    var B = window.RIVAL_LINES;
    if (B && rid && B[rid] && typeof B[rid] === "object" && !(B[rid] instanceof Array)) return B[rid];
    return B;
  }
  function line(cat, rid) {
    /* his lines, and only his: a key the bank does not carry falls to miss rather than
       throwing, which is what the bank is written to expect */
    var B = bankFor(rid);
    var bank = (B && (B[cat] || (cat === "idle" ? B.day : null) || B.miss)) || [];
    if (!bank || !bank.length) return "";
    var scr = "";
    try { scr = screenKey(); } catch (e) {}
    var k = scr + "|" + (rid || "") + "|" + cat, d = DECKS[k];
    if (!d || !d.length) d = DECKS[k] = shuffle(bank.map(function (_, i) { return i; }));
    var s = st(), prev = (s.lastLine && s.lastLine[k]) || "";
    var pick = bank[d.pop()];
    if (pick === prev && d.length) { var alt = d.pop(); d.push(bank.indexOf(pick)); pick = bank[alt]; }
    s.lastLine = s.lastLine || {};
    s.lastLine[k] = pick; save(s);
    return fill(pick, rid);
  }

  /* ---------- his own answer ----------
     Stable for a question on a given day. He is sharper on a question the app already knows the user
     fell for, and on one he has marked as a trap; he drops off when the user is clearly ahead, which
     is the only way he ever backs off. */
  function hash(s) { var h = 2166136261, i; for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; }
  function chance(key, s, rid) {
    var p = 0.6;
    try { var tr = (S.lab && S.lab.traps) || {}; if (tr[key]) p += 0.18; } catch (e) {}
    try { var sr = (S.lab && S.lab.srs) || {}; if (sr[key] && sr[key].w > 0) p += 0.1; } catch (e) {}
    var lead = (s.me.r || 0) - (rs(s, rid).r || 0);
    if (lead >= 3) p -= 0.2;
    if (lead <= -5) p -= 0.1;
    return Math.max(0.15, Math.min(0.9, p));
  }
  function hisAnswer(key, rid) { var s = st(); return hash(key + "|" + (rid || "") + "|" + today()) < chance(key, s, rid) ? 1 : 0; }

  /* the line he says while the question is still unanswered: fixed for the day, so redrawing the
     bar cannot change it, and a redraw cannot redraw itself in a loop */
  function waitLine(key) {
    var rid = (ROSTER[speakerFor(key)] || {}).id || "";
    var d = today(), s = st();
    if (s.waitDay !== d || !s.waitBy || typeof s.waitBy !== "object") { s.waitBy = {}; s.waitDay = d; save(s); }
    if (s.waitBy[rid]) return s.waitBy[rid];
    var txt = line("wait", rid);          /* writes its own state */
    s = st();
    if (s.waitDay !== d || !s.waitBy || typeof s.waitBy !== "object") { s.waitBy = {}; s.waitDay = d; }
    s.waitBy[rid] = txt; save(s);
    return txt;
  }

  /* ---------- what happens on one answer ---------- */
  function onAnswer(key, ok) {
    if (!window.__nmOn || !window.__nmOn("rival")) return;   /* off means off: not one byte of his score */
    if (!key || typeof ok !== "boolean") return;
    if (String(key).indexOf("|q|") < 0) return;    /* a flashcard or a recall card is not his game */
    /* the turn is taken first: it writes the state, and a state read before it would save the old
       turn back over the new one */
    var si = speakerFor(key);
    var s = st();
    var mine = ok ? 1 : 0;
    s.me.n++; s.me.r += mine;
    /* every rival answers the question, each on his own accuracy and into his own counter; the one
       whose turn it is is the one who speaks about it.

       Exam mode holds the board still: the user's own score is his and keeps moving, but no rival
       advances while the mode is on. That is the safety net's first promise - the place he had when
       he turned the mode on is the place he comes back to, and a rival cannot go past him in the
       weeks he was told to stop looking at the board. */
    var quietNow = quiet();
    var tg = todayGain(s);
    var me = userScore();
    var his = 0, passedRid = "";
    for (var i = 0; i < ROSTER.length; i++) {
      var R = ROSTER[i], c = rs(s, R.id), a = hisAnswer(key, R.id);
      if (!quietNow) {
        c.n++; c.r += a;
        if (a) tg.r[R.id] = (tg.r[R.id] || 0) + 1;
        /* the ranking notification is the crossing in one direction only: he was level or ahead, and
           a rival has just gone past him. Overtaking a rival says nothing, so it says nothing here. */
        if (!passedRid && (c.r - a) <= me && c.r > me) passedRid = R.id;
      }
      if (i === si) his = a;
    }
    tg.u += mine;
    s.v[key] = his;
    /* the verdict map is for the bar on the question in front of him; keep it small */
    var ks = Object.keys(s.v);
    if (ks.length > 300) { for (var j = 0; j < ks.length - 200; j++) delete s.v[ks[j]]; }
    /* the first build kept ten a right answer on this key; the count is the score now */
    if ("xp" in s) delete s.xp;
    var who = ROSTER[si] || { id: "", name: NAME };
    var cat;
    if (!mine) cat = "miss";
    else if (!his) cat = "his";
    else cat = "right";
    if (mine && (s.me.r - rs(s, who.id).r) >= 3) cat = "ahead";
    s.cur = { key: key, u: mine, h: his, cat: cat, rid: who.id, say: line(cat, who.id) };
    save(s);
    /* the two notifications that can go stale are re-checked here, on the only event that can change
       them: an answer. Nothing else moves a score, and nothing moves one while the app is shut. */
    if (!quietNow) {
      try { if (passedRid) window.__rvNotifyPassed(passedRid); } catch (e) {}
      try { armStudied(s); } catch (e) {}
      try { recheckPassed(s); } catch (e) {}
    }
    /* a wrong answer gets the three beats; a right one gets his line and nothing hidden, held for
       its reading time, and a tap there moves the round on */
    if (mine) { tlClear(); TL.correct = true; TL.arm = nowMs(); }
    else tlStart(key);
    decorate();
  }
  window.__rvAnswer = onAnswer;

  /* ---------- his screen ----------
     Three facts and nothing else: how long this has been going, who is ahead, and who has put in
     more questions. No ranking of other people, no audience, no number that is not one of those
     three. The days start the first time the screen is opened and are kept in this file's own key. */
  function ensureSince(s) {
    if (!s.since || typeof s.since !== "number") { s.since = Date.now(); save(s); }
    return s.since;
  }
  /* ---------- his notifications ----------
     Everything here is scheduled while the app is open, because nothing in the app runs in the
     background and nothing here adds a service. The installed Android app exposes My3goNotify
     (schedule/cancel); on the web there is no bridge and every call is a quiet no-op.

     Three triggers, and each one says only what has already happened:
       he studied      armed by his own counter moving, not by the calendar. The body carries the
                       number of questions he has answered right today, and that number is rewritten
                       on every later answer until the moment it fires, so the phone shows the
                       number that is true when it arrives.
       he passed you   the moment a rival's score crosses above the user's: one notification, named,
                       with the gap as it stands. An answer is the only thing that can make that
                       gap untrue, so every answer re-checks it and takes the notification back if
                       he has caught up again.
       the day's slots nine of them, on the clock, at the hours the rivals study. At every close
                       the ones inside the next eight hours are armed, and the next close re-arms
                       the window. Each carries only what was true when it was armed, and a slot
                       whose fact is not there does not fire at all. This replaced an absence chain
                       that waited five hours and then fired hourly, which reached only a user who
                       stayed away five hours: the reason a single notification was waiting at six.

     Exam mode is the one thing that makes the app silent. Nothing here decides that: this file asks
     window.__examQuiet, arms nothing while it says yes, and takes back everything already on the
     phone the moment the mode is turned on. */
  function quiet() {
    try { return !!(window.__examQuiet && window.__examQuiet()); } catch (e) { return false; }
  }
  function bridge() { return (window.My3goNotify && typeof window.My3goNotify === "object") ? window.My3goNotify : null; }
  function notifyAt(id, title, body, when, face) {
    if (quiet()) return false;            /* the mode is on: nothing new goes on the phone */
    var b = bridge(); if (!b || typeof b.schedule !== "function") return false;
    /* the installed build's bridge takes four arguments, the faces build takes five, and a call
       with the wrong arity throws into the page: so the five-argument call is tried first and the
       plain one is the fallback, never the other way round */
    try { return b.schedule(id, title, body, String(when), face || "") === "ok"; }
    catch (e) {
      try { return b.schedule(id, title, body, String(when)) === "ok"; } catch (e2) { return false; }
    }
  }
  function notifyCancel(id) {
    var b = bridge(); if (!b || typeof b.cancel !== "function") return;
    try { b.cancel(id); } catch (e) {}
  }
  /* today's tally, one place: the rival's right answers per rival, and the user's right answers.
     The number a notification prints and the number the re-check compares are the same number. */
  function todayGain(s) {
    if (!s.today || s.today.d !== today()) s.today = { d: today(), r: {}, u: 0 };
    if (!s.today.r || typeof s.today.r !== "object") s.today.r = {};
    if (typeof s.today.u !== "number") s.today.u = 0;
    return s.today;
  }
  /* "he studied" is his counter moving, nothing else. Armed at the answer that moved it, once a
     day, three hours out so it does not land on the screen he is looking at. */
  function armStudied(s) {
    var t = todayGain(s), best = null, top = 0, i, v;
    for (i = 0; i < ROSTER.length; i++) {
      v = t.r[ROSTER[i].id] || 0;
      if (v > top) { top = v; best = ROSTER[i]; }
    }
    if (!best || top < 1) return;
    var n = s.notif = (s.notif && typeof s.notif === "object") ? s.notif : {};
    if (n.day !== today()) { n.day = today(); n.studiedAt = 0; n.studiedN = 0; n.studiedRid = ""; }
    if (!n.studiedAt) n.studiedAt = Date.now() + 3 * 36e5;
    if (Date.now() > n.studiedAt) return;        /* already gone today: one a day, not a stream */
    if (n.studiedN === top && n.studiedRid === best.id) return;
    n.studiedN = top; n.studiedRid = best.id;
    save(s);
    notifyAt("rv-studied", best.name, "أنا جبت " + top + " صح النهاردة", n.studiedAt, best.face3 || best.face || "");
  }
  /* the crossing, with the gap as it stands right now. One direction only: overtaking a rival says
     nothing, so nothing is armed for it. */
  window.__rvNotifyPassed = function (rid) {
    if (quiet() || !rid) return;
    var s = st(), R = rivalById(rid), me = userScore(), gap = rs(s, rid).r - me;
    if (gap <= 0) return;
    var n = s.notif = (s.notif && typeof s.notif === "object") ? s.notif : {};
    n.pass = { rid: rid, gap: gap, fireAt: Date.now() + 5 * 6e4 };
    save(s);
    notifyAt("rv-passed", R.name, gapLine(R.name, gap), n.pass.fireAt, R.face3 || R.face || "");
  };
  function gapLine(name, gap) {
    /* the count is the app's own phrase rule, so "one question" reads the way every other count in
       the app reads */
    var q = window.__qPhrase ? window.__qPhrase(gap) : (gap + " سؤال");
    return name + " عدّاك. إنت متأخر " + q + ".";
  }
  /* every answer re-checks a pending "he passed you": caught up, and it is taken back rather than
     landing as a lie; still behind by a different number, and the number on the phone is corrected
     in place, same id, same moment. */
  function recheckPassed(s) {
    var n = s.notif;
    if (!n || !n.pass || !n.pass.rid) return;
    var p = n.pass, me = userScore(), gap = rs(s, p.rid).r - me;
    if (gap <= 0) { notifyCancel("rv-passed"); n.pass = null; save(s); return; }
    if (gap === p.gap || Date.now() >= p.fireAt) return;
    p.gap = gap; save(s);
    var R = rivalById(p.rid);
    notifyAt("rv-passed", R.name, gapLine(R.name, gap), p.fireAt, R.face3 || R.face || "");
  }
  /* the mode was just turned on: everything this file put on the phone comes back off it */
  window.__rvQuiet = function () {
    notifyCancel("rv-studied");
    notifyCancel("rv-passed");
    try { window.__rvDisarm(); } catch (e) {}   /* the day's slots, all of them */
  };
  /* the mode turned off: the bar comes back on the question that is open, and the next answer
     arms what it arms. Nothing is re-armed retroactively - the day it missed is a day it did not
     claim. */
  try {
    window.addEventListener("exam:change", function (e) {
      try {
        if (e && e.detail && e.detail.on) window.__rvQuiet();
        else { var s = st(); if (s.notif) { s.notif.pass = null; s.notif.studiedAt = 0; s.notif.day = ""; save(s); } schedule(); }
      } catch (x) {}
    });
  } catch (e) {}
  /* ---------- the day's slots ----------
     A clock, not an absence. The chain this replaced started five hours after a close and then ran
     one an hour, so the number of notifications he got was set by how often he opened the app:
     open it more often than every five hours and he got nothing at all, and sleeping was the only
     stretch of his day long enough to earn a fire. That is why exactly one was waiting at six.

     Nine slots now sit on the clock, placed on the hours the rivals actually study. At every close
     the ones that fall inside the next eight hours are armed, and the next close re-arms the window.
     Opening the app still cancels everything, so "opened" still means quiet; the difference is that
     the first fire after a close is the next slot on the clock, which can be minutes away rather
     than five hours.

     A slot carries only what was true when it was armed, and nothing here can go stale: the only
     events that could falsify a line - opening the app, answering a question - all happen inside
     the app, and the first of them cancels the whole window. A number the app cannot know is never
     written into a line, and a slot with no true line behind it does not fire at all. */
  var SLOT_MIN = [375, 570, 675, 810, 1095, 1260, 1320, 1410, 45];   /* 06:15 09:30 11:15 13:30 18:15 21:00 22:00 23:30 00:45 */
  var SLOT_CAT = ["morn", "morn", "ahead", "session", "session", "streak", "eve", "late", "late"];
  /* which family of lines the slots read: "z" is the way he talks in the chat - complaint first,
     the thing twice, a short close, an emoji; "d" is the plain set that states the fact and stops.
     Same facts and the same conditions either way. */
  var VOICE = "z";
  var HORIZON = 8 * 36e5;          /* how far ahead a close arms: eight hours, so a 00:30 close reaches 06:15 */
  function slotId(k) { return "rvd-" + (k + 1); }
  function slotAt(k, now) {
    var d = new Date(now); d.setHours(0, 0, 0, 0);
    var t = d.getTime() + SLOT_MIN[k] * 6e4;
    return t > now ? t : t + 864e5;
  }
  /* the clock as he would say it: twelve-hour with the marker, so 00:45 reads 12:45 ص and not a
     stray zero in front of him */
  /* latin digits, like the rest of the app: he asked for the numbers to read in English everywhere */
  function hhmm(min) {
    var h = Math.floor(min / 60), m = min % 60, sfx = h < 12 ? "ص" : "م";
    h = h % 12; if (!h) h = 12;
    return h + ":" + ("0" + m).slice(-2) + " " + sfx;
  }

  /* the facts, each read from the app and none invented. A fact that is not there means the slot
     that needs it stays quiet. */
  function dayAct() {
    try { if (typeof S !== "undefined" && S && S.act) return S.act[today()] || null; } catch (e) {}
    return null;
  }
  /* today's row of the study plan, with how much of it is done. Null when there is no plan, or when
     the plan's items carry no done flag, so a slot never claims a plan it cannot read. */
  function planToday() {
    try {
      var P = (typeof S !== "undefined" && S && S.plan) || null;
      if (!P || !S.planStart) return null;
      var st0 = new Date(String(S.planStart) + "T00:00:00");
      if (isNaN(st0.getTime())) return null;
      var now = new Date();
      var days = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) -
                             new Date(st0.getFullYear(), st0.getMonth(), st0.getDate())) / 864e5);
      if (days < 0) return null;
      var wk = P[Math.floor(days / 7) + 1], row = wk && wk[now.getDay()];
      if (!row || !row.length) return null;
      var known = 0, done = 0, i;
      for (i = 0; i < row.length; i++) if (typeof row[i].done === "boolean") { known++; if (row[i].done) done++; }
      if (!known) return null;
      return { n: row.length, done: done };
    } catch (e) { return null; }
  }
  /* The study engine, when it is in the build. It is the only thing that can say a rival has done a
     lecture today: on the board a rival only moves when the user answers, so with no engine behind
     it he has done nothing to claim and every line that would claim it stays unsent. */
  function study() {
    var e = window.__rvStudy;
    return (e && typeof e.lecturesToday === "function") ? e : null;
  }
  function facts() {
    var s = st(), n = s.notif = (s.notif && typeof s.notif === "object") ? s.notif : {};
    var a = dayAct(), p = planToday();
    var f = {
      studied: !!a, opens: (n.opens && n.opens[today()]) || 0,
      lec: a ? Object.keys(a.l || {}).length : 0,
      q: a ? (a.c || 0) : 0,
      streak: 0, planN: p ? p.n : 0, planDone: p ? p.done : 0,
      rvLec: null, rvName: "", rvQ: 0
    };
    try { f.streak = window.__streak ? (window.__streak() || 0) : 0; } catch (e) {}
    /* his right answers today, the number the board moves on, and the one comparative fact that is
       there whether the study engine is or is not */
    try {
      var g = todayGain(s).r || {}, bq = 0, bk = "", kk;
      for (kk in g) if (g[kk] > bq) { bq = g[kk]; bk = kk; }
      f.rvQ = bq;
      for (var ii = 0; ii < ROSTER.length; ii++) if (ROSTER[ii].id === bk) f.rvQName = ROSTER[ii].name;
    } catch (e4) { f.rvQ = 0; }
    var en = study();
    if (en) {
      try {
        var top = 0, who = "", i, v;
        for (i = 0; i < ROSTER.length; i++) {
          v = en.lecturesToday(ROSTER[i].id) || 0;
          if (v > top) { top = v; who = ROSTER[i].name; }
        }
        f.rvLec = top; f.rvName = who;
      } catch (e2) { f.rvLec = null; }
    }
    return f;
  }
  /* one line out of a bank, filled. The last line used for a situation is not used again, and a
     token with no value drops out rather than printing a brace. */
  function fillTok(text, tok) {
    var t = String(text == null ? "" : text);
    if (t.indexOf("{") < 0) return t;
    return t.replace(/\{([a-zA-Z]+)\}/g, function (m, k) {
      return Object.prototype.hasOwnProperty.call(tok, k) ? String(tok[k]) : "";
    }).replace(/[ ]{2,}/g, " ").replace(/^\s+|\s+$/g, "");
  }
  function pick(cat, tok) {
    var B = window.RIVAL_LINES || {}, bank = B[cat];
    if (!bank || !bank.length) return "";
    var s = st(), d = today(), i;
    s.nUsed = s.nUsed || {};
    var day = (s.nUsed[d] && typeof s.nUsed[d] === "object") ? s.nUsed[d] : {};
    var used = (day[cat] && day[cat].length) ? day[cat] : [], free = [];
    for (i = 0; i < bank.length; i++) if (used.indexOf(i) < 0) free.push(i);
    if (!free.length) { used = []; for (i = 0; i < bank.length; i++) free.push(i); }
    var j = free[Math.floor(Math.random() * free.length)];
    used.push(j); day[cat] = used;
    s.nUsed = {}; s.nUsed[d] = day;          /* today only: the day it was said is the day it counts */
    save(s);
    return fillTok(bank[j], tok);
  }
  /* the body a slot carries, or "" for a slot that must not fire. Every test is a fact the app
     already holds, and the line is only chosen when its fact is true. */
  function bodyFor(cat, f, min) {
    var t = hhmm(min);
    if (cat === "morn") {
      if (f.studied) return "";
      if (f.rvLec) return pick(VOICE + "MornRv", { t: t, n: f.rvLec });
      return pick(VOICE + "Morn", { t: t });
    }
    if (cat === "ahead") {
      if (f.rvLec !== null && f.rvLec > f.lec) return pick(VOICE + "Ahead", { n: f.rvLec, m: f.lec, name: f.rvName, t: t });
      if (f.rvQ > f.q) return pick(VOICE + "AheadQ", { n: f.rvQ, m: f.q, name: f.rvQName, t: t });
      return "";
    }
    if (cat === "session") {
      if (f.studied || f.planN <= 0 || f.planDone > 0) return "";
      return pick(VOICE + "Session", { n: f.planN, t: t });
    }
    if (cat === "streak") {
      if (f.streak <= 0 || f.studied) return "";
      return pick(VOICE + "Streak", { n: f.streak, t: t });
    }
    if (cat === "eve") {
      if (f.studied) {
        if (f.rvLec !== null && f.rvLec > f.lec) return pick(VOICE + "EveRv", { n: f.rvLec, m: f.lec, t: t });
        if (f.rvQ > f.q) return pick(VOICE + "EveQ", { n: f.rvQ, m: f.q, t: t });
        return "";
      }
      if (f.rvLec) return pick(VOICE + "EveRv", { n: f.rvLec, m: f.lec, t: t });
      return pick(VOICE + "Eve", { t: t });
    }
    if (cat === "late") {
      if (f.studied) return "";
      if (f.rvLec) return pick(VOICE + "LateRv", { n: f.rvLec, m: f.lec, t: t });
      return pick(VOICE + "Late", { t: t });
    }
    return "";
  }
  window.__rvArm = function () {
    if (!window.__nmOn || !window.__nmOn("rival")) return;
    if (quiet()) return;                     /* the mode is on: the phone stays silent */
    var s = st(), now = Date.now();
    /* pagehide and the hidden event both arrive on one close; the second one is the same close */
    if (s.armedAt && now - s.armedAt < 60000) return;
    s.armedAt = now; save(s);
    var f = facts(), k, at, body, r;
    for (k = 0; k < SLOT_MIN.length; k++) {
      at = slotAt(k, now);
      if (at - now > HORIZON) continue;      /* outside the window: the next close arms it */
      body = bodyFor(SLOT_CAT[k], f, SLOT_MIN[k]);
      if (!body) continue;
      r = ROSTER[k % (ROSTER.length || 1)] || { id: "", name: NAME };
      notifyAt(slotId(k), r.name, body, at, r.face3 || r.face || "");
    }
  };
  window.__rvDisarm = function () {
    for (var k = 0; k < SLOT_MIN.length; k++) notifyCancel(slotId(k));
  };
  /* the opens of today, kept here because nothing else in the app counts them: an open is a load of
     this page, which is exactly what the "not opened yet" slot is about. Three days are kept and
     the rest dropped. */
  try {
    var so = st(), no = so.notif = (so.notif && typeof so.notif === "object") ? so.notif : {};
    no.opens = no.opens || {};
    no.opens[today()] = (no.opens[today()] || 0) + 1;
    no.lastOpen = Date.now();
    var keep = {}, q, dq;
    for (q = 0; q < 3; q++) { dq = new Date(Date.now() - q * 864e5); keep[dayKey(dq)] = no.opens[dayKey(dq)] || 0; }
    no.opens = keep;
    so.notif = no; save(so);
  } catch (e) {}
  try {
    /* Opening the app takes this file's pending notifications back off the phone, so "opened"
       means quiet. In exam mode it is the same sweep for the same reason. */
    /* Only this file's own ids come back off the phone. cancelAll used to be the sweep, but
       notify.js now arms a week of late/streak/exam reminders on the same bridge, and opening
       the app must not wipe the very reminders that fire when he stays away. The probe is a
       stable id ("nt-probe") now, so it is cancellable by name like everything else. */
    notifyCancel("rv-studied"); notifyCancel("rv-passed"); notifyCancel("nt-probe");
    window.__rvDisarm();                       /* opened: the window is cancelled at once */
    addEventListener("pagehide", function () { window.__rvArm(); });
    addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") window.__rvArm(); });
  } catch (e) {}

  /* ---------- his screen ----------
     A leaderboard, not a duel: the rows come from the roster, are ordered by score, and each person
     keeps his own colour. The user is one of the rows and sits wherever his score puts him. */
  /* the board's score is one thing on both sides: right answers on quiz questions, one point each.
     The app's XP is a wider number - it counts recall answers and game points too - and a board that
     ranked that against the rival's quiz answers would drift the user's row ahead for work the rival
     is never offered. So the quiz keys only, and both rows count the same thing. */
  function userScore() {
    var c = 0;
    try {
      var srs = (S.lab && S.lab.srs) || {};
      Object.keys(srs).forEach(function (k) {
        if (k.indexOf("|q|") < 0) return;
        var e = srs[k] || {};
        c += (e.a || 0) - (e.w || 0);
      });
    } catch (e) {}
    return Math.max(0, c);
  }
  /* ---------- tokens in a line ----------
     A line can carry a number the bank does not know: {mine}, {his}, {gap}, {n}. The fill runs on
     the page, because the bridge stores a finished string and nothing native resolves anything:
     at render for the bar, and at the moment the chain is armed for a notification - which is exact
     there, because while the app is closed nothing can move: his own score cannot change with no
     page running, and a rival's score only moves when a question is answered. So the gap at close
     is the gap at every fire in the chain. An unknown token is dropped rather than printed, so a
     typo leaves a sentence missing a clause, never a stray brace in front of him. */
  function fill(text, rid) {
    var t = String(text == null ? "" : text);
    if (t.indexOf("{") < 0) return t;
    var s = st(), mine = userScore(), c = rs(s, rid);
    var v = { mine: mine, his: c.r, gap: Math.abs(mine - c.r), n: c.n };
    return t.replace(/\{([a-zA-Z]+)\}/g, function (m, k) {
      return Object.prototype.hasOwnProperty.call(v, k) ? String(v[k]) : "";
    }).replace(/[ ]{2,}/g, " ").replace(/^\s+|\s+$/g, "");
  }
  window.__rvFill = fill;

  /* the board's numbers, read-only, for the screen that promises to keep them. The rank is the same
     rule the board sorts by: one plus every rival strictly above him, ties keeping the order the
     roster has (the user's row is first among equals). */
  window.__rvRank = function () {
    if (!window.__nmOn || !window.__nmOn("rival")) return null;
    var s = st(), me = userScore(), rank = 1;
    for (var i = 0; i < ROSTER.length; i++) if (rs(s, ROSTER[i].id).r > me) rank++;
    return { rank: rank, of: ROSTER.length + 1, me: me, quiet: quiet() };
  };

  /* one colour per person, in two values: one for the day sheet, one for the night sheet. A mid-tone
     that reads on white is invisible on #171137, so the accent and the row tint each carry a twin. */
  var PAL = [
    { ad: "#6d28d9", an: "#c4b5fd", bd: "#e9dcff", bn: "#221a48" },
    { ad: "#0f766e", an: "#5eead4", bd: "#d7f2ec", bn: "#0f2f2d" },
    { ad: "#b45309", an: "#fcd34d", bd: "#ffe9cc", bn: "#33250c" },
    { ad: "#1d4ed8", an: "#93c5fd", bd: "#dde7ff", bn: "#131f3d" },
    { ad: "#be123c", an: "#fda4af", bd: "#ffe0e7", bn: "#35121f" },
    { ad: "#15803d", an: "#86efac", bd: "#d9f5e3", bn: "#0f2a1b" }
  ];
  var SIL = '<span class="rv-av" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M12 12.4a4.1 4.1 0 1 0 0-8.2 4.1 4.1 0 0 0 0 8.2zm0 1.7c-4 0-7.2 2.2-7.2 4.9v1.4h14.4V19c0-2.7-3.2-4.9-7.2-4.9z"/></svg></span>';
  /* the roster: one entry per rival - name, picture, colour slot. Another rival is another line
     here and the board draws it; nothing in the markup is counted or paired. */
  /* four rivals. One line each: the name, the face file, the colour slot. A rename or an avatar is
     an edit to one line here and nothing else in the file. No face yet means the silhouette. */
  var ROSTER = [
    { id: "r1", name: "يوسف", pers: "هادي وبيذاكر كل يوم حبة", pace: 3, face: "rival-1-42.png", hdr: "rival-1-34.png", pal: 1 },
    { id: "r2", name: "كريم", pers: "سريع وبيحب يسبق في آخر لحظة", pace: 4, face: "rival-2-42.png", hdr: "rival-2-34.png", pal: 2 },
    { id: "r3", name: "زياد", pers: "عنيد، ما بيسبش سؤال يعدي", pace: 3, face: "rival-3-42.png", hdr: "rival-3-34.png", pal: 3 },
    { id: "r4", name: "طارق", pers: "واثق وبيستفزك لما يقرب", pace: 5, face: "rival-4-42.png", hdr: "rival-4-34.png", face3: "rival-4-126.png", hdr3: "rival-4-102.png", pal: 4 }
  ];
  function faceOf(r) {
    if (r.pic) return r.pic;
    if (!r.face) return SIL;
    /* the 3x file when there is one: a 42px face in a 40px circle is soft on a phone that draws
       three device pixels a CSS pixel */
    return '<img src="' + r.face + '"' + (r.face3 ? ' srcset="' + r.face + ' 1x, ' + r.face3 + ' 3x"' : "") + ' alt="">';
  }
  window.__rvRoster = ROSTER;
  /* the face on the header button: the rival on top of the board, the one he has to beat. It reads
     the same counters the board does and never writes. No rivals, or the rival module off, and it
     returns nothing so the header keeps its own picture. */
  window.__rvFace = function () {
    if (!window.__nmOn || !window.__nmOn("rival")) return "";
    var s = st(), best = null, top = -1;
    for (var i = 0; i < ROSTER.length; i++) {
      var r = ROSTER[i], v = rs(s, r.id).r;
      if (v > top) { top = v; best = r; }
    }
    return best ? (best.hdr || "") : "";
  };
  function rivalById(rid) {
    for (var i = 0; i < ROSTER.length; i++) if (ROSTER[i].id === rid) return ROSTER[i];
    return { id: rid || "", name: NAME };
  }
  /* ---------- who speaks ----------
     One rival a question, in turn: the next question belongs to the next rival, so nobody speaks
     twice running and nobody is left out. The turn is remembered against the question key, so a
     redraw cannot advance it and the same question always belongs to the same rival. */
  function speakerFor(key) {
    var n = ROSTER.length || 1;
    var s = st();
    if (s.spkKey !== key || typeof s.spk !== "number") {
      s.spk = ((typeof s.spk === "number" ? s.spk : -1) + 1) % n;
      s.spkKey = key;
      save(s);
    }
    return s.spk % n;
  }
  /* Daily movement: rivals study while he is away. Deterministic per rival per day, capped,
     and reactive: far behind him they push harder, far ahead they ease off, so races stay close.
     Honest simulation inside the app: no network, no real users, state only in localStorage. */
  function dailyTick(s) {
    var todayN = dayNum(today());
    if (typeof s.lastTick !== "number") { s.lastTick = todayN; s.streak = 1; save(s); return 0; }
    var days = Math.min(7, Math.max(0, todayN - s.lastTick));
    if (!days) return 0;
    var me = userScore(), gained = 0;
    for (var d = 1; d <= days; d++) {
      for (var i = 0; i < ROSTER.length; i++) {
        var r = ROSTER[i], c = rs(s, r.id);
        var base = (r.pace || 3) + Math.floor(hash(r.id + "|day|" + (s.lastTick + d)) * 4);
        var gap = me - c.r;
        if (gap > 15) base += 3; else if (gap < -15) base = Math.max(0, base - 2);
        c.r += base; c.n += base + 2; gained += base;
      }
    }
    s.streak = (todayN - s.lastTick === 1) ? (s.streak || 0) + 1 : 1;
    s.lastTick = todayN; save(s); return gained;
  }
  window.__rvScreen = function () {
    if (!window.__nmOn || !window.__nmOn("rival")) return;
    var s = st(); ensureSince(s); dailyTick(s); s = st();
    var meName = "إنت";
    try { var p = window.__pfGet ? window.__pfGet() : null; if (p && p.name) meName = String(p.name); } catch (e) {}
    var rows = [{
      id: "me", name: meName, score: userScore(), pal: 0, me: 1,
      pic: (window.__pfAvatar ? window.__pfAvatar() : '<img class="pfimg" src="avatar-default.jpg" alt="">')
    }];
    for (var i = 0; i < ROSTER.length; i++) {
      var r = ROSTER[i];
      rows.push({
        id: r.id, name: r.name, pic: faceOf(r), me: 0,
        pal: (typeof r.pal === "number") ? r.pal : (i + 1) % PAL.length,
        score: (typeof r.score === "function") ? (r.score(s) || 0) : rs(s, r.id).r, pers: r.pers || ""
      });
    }
    /* highest score first; a tie keeps the roster's own order so the list does not swap itself
       between two equal scores */
    for (var j = 0; j < rows.length; j++) rows[j]._i = j;
    rows.sort(function (a, b) { return (b.score - a.score) || (a._i - b._i); });
    function row(r, i) {
      var c = PAL[r.pal % PAL.length];
      return '<div class="rv-row' + (r.me ? ' rv-me' : '') + '" style="--rad:' + c.ad + ';--ran:' + c.an + ';--rbd:' + c.bd + ';--rbn:' + c.bn + '">'
        + '<span class="rv-rk">' + (i + 1) + '</span>'
        + '<span class="rv-pic">' + r.pic + '</span>'
        + '<span class="rv-nm">' + r.name + (r.me ? ' (إنت)' : '') + (r.pers ? '<small style="display:block;font-weight:600;opacity:.75">' + r.pers + '</small>' : '') + '</span>'
        + '<span class="rv-sc" dir="ltr">' + r.score + '</span>'
        + '</div>';
    }
    var h = '<h3>الترتيب</h3>';
    var myRank = rows.findIndex(function (r) { return r.me; }) + 1;
    var above = myRank > 1 ? rows[myRank - 2] : null;
    var below = myRank < rows.length ? rows[myRank] : null;
    h += '<div class="rv-gap" dir="rtl">' + (above
      ? 'إنت رقم ' + myRank + '، وفاضلك <b>' + (above.score - rows[myRank - 1].score + 1) + '</b> نقطة وتعدي ' + above.name + ' يا دكتور جينو، شد حيلك قبل ما يهرب منك 🔥'
      : 'إنت الأول يا دكتور جينو 🏆 و' + (below ? below.name + ' وراك بـ' + (rows[myRank - 1].score - below.score) + ' نقطة، ما تنامش على كده 😹' : 'مفيش حد وراك')) + '</div>';
    h += '<div class="rv-sim" dir="rtl">منافسين محاكاة جوه التطبيق بيتحركوا كل يوم على قد مذاكرتك، مش ناس حقيقية أونلاين. سلسلة أيامك: ' + (s.streak || 1) + ' 🔥</div>';
    if (quiet()) h += '<div class="rv-paused">وضع الامتحان شغّال · الترتيب واقف مكانه، والأرقام زي ما سيبتها</div>';
    for (var k = 0; k < rows.length; k++) h += row(rows[k], k);
    if (window.ovOpen) window.ovOpen("rvov", (window.ovBack ? window.ovBack("rvov") : "") + h);
  };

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
    ".rv-bar{margin-top:12px;padding:10px 12px;border-radius:13px;background-color:#f7f4ff;border:1px solid #ece5fb;",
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
    'html[data-theme="night"] .rv-day{background:#171137;border-color:rgba(139,92,246,.3);box-shadow:none}',
    /* the leaderboard: one row a person, its colour carried by the accent stripe, the rank, the
       ring round the picture and the row tint, each in a day and a night value */
    ".rv-row{display:flex;align-items:center;gap:11px;margin:8px 0;padding:10px 12px;border-radius:15px;",
    "background:var(--rbd);border-inline-start:4px solid var(--rad);direction:rtl;",
    "font-family:system-ui,-apple-system,'Segoe UI',sans-serif}",
    ".rv-rk{flex:0 0 auto;min-width:20px;text-align:center;font:900 15px/1 system-ui,sans-serif;color:var(--rad)}",
    ".rv-pic{flex:0 0 auto;width:40px;height:40px;border-radius:50%;overflow:hidden;display:flex;",
    "align-items:center;justify-content:center;background:#fff;color:var(--rad);border:1.5px solid var(--rad)}",
    ".rv-pic img{width:100%;height:100%;object-fit:cover;display:block}",
    ".rv-nm{flex:1;font:800 14px/1.2 system-ui,sans-serif;color:#2b2450}",
    ".rv-sc{flex:0 0 auto;font:900 17px/1 system-ui,sans-serif;color:#2b2450}",
    'html[data-theme="night"] .rv-row{background:var(--rbn);border-inline-start-color:var(--ran)}',
    'html[data-theme="night"] .rv-rk{color:var(--ran)}',
    'html[data-theme="night"] .rv-pic{background:#171137;color:var(--ran);border-color:var(--ran)}',
    'html[data-theme="night"] .rv-nm,html[data-theme="night"] .rv-sc{color:#e9e5f7}',
    /* the board, held still: one line that says why, in the same voice as the sheet */
    ".rv-paused{margin:2px 0 10px;padding:9px 11px;border-radius:12px;background:#e9dcff;border:1px solid #e6dcff;",
    "font:700 11.5px/1.6 system-ui,sans-serif;color:#5b21b6;direction:rtl;text-align:right}",
    'html[data-theme="night"] .rv-paused{background:#221a48;border-color:rgba(139,92,246,.45);color:#c4b5fd}'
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
    var a = app.querySelectorAll("[data-rival]");
    for (var i = 0; i < a.length; i++) if (a[i].parentNode) a[i].parentNode.removeChild(a[i]);
  }

  function barNode(s, key) {
    var b = document.createElement("div");
    b.className = "rv-bar"; b.setAttribute("data-rival", "bar"); b.setAttribute("dir", "rtl");
    var cur = (s.cur && key && s.cur.key === key) ? s.cur : null;
    var said = cur ? cur.say : waitLine(key);
    var who = cur && cur.rid ? rivalById(cur.rid) : (ROSTER[speakerFor(key)] || { name: NAME });
    var mine = key && s.cur && s.cur.key === key ? s.cur.h : (key && s.v[key]);
    var mark = (mine === 0 || mine === 1)
      ? '<span class="rv-mark' + (mine ? "" : " no") + '" title="' + (mine ? "جاوبها صح" : "غلطها هو كمان") + '">' + (mine ? TICK : X) + "</span>"
      : "";
    /* no counter on the bar: a wrong number is worse than no number, and he does not want one. The
       row is his name and the mark on the question in front of him, nothing else. */
    b.innerHTML = '<div class="rv-h">' + mark + '<span class="rv-n">' + esc(who.name || NAME) + "</span></div>" +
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
    b.className = "rv-day"; b.setAttribute("data-rival", "day"); b.setAttribute("dir", "rtl");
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
    s.nag = line(lead >= 3 ? "daySoft" : "day", (ROSTER[0] || {}).id);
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
    /* exam mode is quiet: his bar under the question and his card on the home screen both come off.
       He is still counting - the scores are frozen, not deleted - and both are back the moment the
       mode goes off, on whatever screen is open then. */
    if (quiet()) { strip(app); return; }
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
      var had = app.querySelector("[data-rival='day']");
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

    var dayCard = app.querySelector("[data-rival='day']");
    if (dayCard && dayCard.parentNode) dayCard.parentNode.removeChild(dayCard);

    /* a question on screen: his verdict sits under it */
    var card = null, qs = app.querySelectorAll(".card");
    for (var i = 0; i < qs.length; i++) {
      /* the Boss has no rival bar: it is the Doctor's, and must not open the Boss card */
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
