/* examnet.js — وضع الامتحان: الهدوء، وشبكة الأمان، والطريق الراجع.

   Additive by design, the same discipline as rival.js and cumul.js: its own file, its own keys,
   its own nodes. It replaces no render function and writes nothing into the progress store.

   The mode itself already lives in app-features.js (FEAT:exam): the switch, the subject list, the
   dates, and the lock on a subject whose exam has gone. This file is the other half of it, because
   a mode that only takes things away is a trap:

     the quiet    while the mode is on the app stops pushing. The rival's notifications are not
                  armed and everything already pending is cancelled; his bar under the question and
                  his day card on the home screen are hidden; the achievements banner waits; and
                  the review round does not hold the app on open. None of it is lost: every one of
                  them is exactly where it was the moment the mode goes off.

     the safety   the three things a mode can cost him are held still instead of promised:
                    his place     the rivals' counters stop while the mode is on, so his rank can
                                  stay or improve but can never fall behind his back;
                    his streak    the mode hides nothing that earns it and writes nothing, so the
                                  chain of days is untouched;
                    his progress  the mode never writes, deletes or hides for good. A muted subject
                                  opens with one tap, and the review round keeps its place in line.

     the way back one strip at the top of the home screen with one button, one row in the settings
                  sheet, and the same button inside the safety sheet. One tap, no confirmation, and
                  everything is back the way it was.

   Every number on these screens is read from the thing that owns it: the days left from the date,
   the streak from window.__streak, the finished lectures from window.lecDone, the rank from
   window.__rvRank. Nothing here is typed by hand. */
(function () {
  "use strict";
  if (window.__examNet) return;
  window.__examNet = true;

  var ON = "my3go.exam.on";        /* FEAT:exam's own key: one switch, one value, one owner each side */
  var FORCE = "my3go.exam.force";  /* subjects he opened on purpose while the mode is on */

  function ls(k, v) {
    try {
      if (v === undefined) return localStorage.getItem(k);
      localStorage.setItem(k, v);
      return v;
    } catch (e) { return null; }
  }
  function on() { return ls(ON) === "1"; }
  /* the one name every other file asks: the rival, the gate, the banner */
  window.__examQuiet = on;

  function dk() {
    try { return dkey(); } catch (e) {
      var d = new Date(), p = function (n) { return (n < 10 ? "0" : "") + n; };
      return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
    }
  }
  /* whole days between an ISO date and today, computed, never typed */
  function daysTo(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
    if (!m) return null;
    var a = Date.UTC(+m[1], +m[2] - 1, +m[3]);
    var t = String(dk()).split("-");
    var b = Date.UTC(+t[0], +t[1] - 1, +t[2]);
    return Math.round((a - b) / 864e5);
  }
  function dayText(n) {
    if (n === 0) return "النهاردة";
    if (n === 1) return "باقي يوم";
    if (n === 2) return "باقي يومين";
    if (n > 2) return "باقي " + n + " يوم";
    return "";
  }
  function list() { try { return window.__examList ? (window.__examList() || []) : []; } catch (e) { return []; } }
  function nameOf(s) { try { return (SUBJECTS[s] && SUBJECTS[s].name) || s; } catch (e) { return s; } }
  /* the next exam: the nearest date that has not gone. One source, the same list the mode locks by. */
  function nextExam() {
    var L = list(), t = dk(), best = null;
    for (var i = 0; i < L.length; i++) {
      var e = L[i];
      if (!e || !e.d || e.d < t) continue;
      if (!best || e.d < best.d) best = e;
    }
    return best;
  }
  function forced() { try { var v = JSON.parse(ls(FORCE) || "[]"); return v instanceof Array ? v : []; } catch (e) { return []; } }
  function isForced(s) { return forced().indexOf(s) > -1; }
  window.__examForced = isForced;

  /* ---------- the numbers the safety sheet prints ---------- */
  function doneLecs() {
    var n = 0;
    try {
      var L = Object.keys(DATA || {}).filter(function (l) { return /^[a-z]+\d+$/.test(l); });
      for (var i = 0; i < L.length; i++) if (window.lecDone && window.lecDone(L[i])) n++;
    } catch (e) {}
    return n;
  }
  function streakN() { try { return window.__streak ? (window.__streak() || 0) : 0; } catch (e) { return 0; } }
  function dueN() { try { return (window.__GATE && window.__GATE.due) ? (window.__GATE.due() || []).length : 0; } catch (e) { return 0; } }
  function rankN() { try { return window.__rvRank ? window.__rvRank() : null; } catch (e) { return null; } }

  /* ---------- the style ---------- */
  var CSS = [
    ".xn-strip{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;margin:0 0 12px;padding:10px 11px;",
    "border-radius:16px;border:1px solid rgba(124,58,237,.26);background:linear-gradient(135deg,#f6f2ff,#efe8ff);",
    "text-align:right;direction:rtl;font-family:inherit;color:#3b1d70;box-shadow:0 4px 14px rgba(91,33,182,.08)}",
    "html[data-theme=\"night\"] .xn-strip{background:linear-gradient(135deg,#1e1642,#251a4f);border-color:rgba(139,92,246,.55);",
    "color:#e9e3ff;box-shadow:0 0 0 1px rgba(139,92,246,.18),0 8px 22px rgba(8,4,30,.5)}",
    ".xn-strip .xn-ic{flex:none;width:34px;height:34px;border-radius:11px;display:flex;align-items:center;justify-content:center;",
    "background:rgba(124,58,237,.14);color:#6d28d9}",
    "html[data-theme=\"night\"] .xn-strip .xn-ic{background:rgba(139,92,246,.24);color:#ddd6fe}",
    ".xn-strip .xn-ic svg{width:18px;height:18px}",
    ".xn-strip .xn-tx{flex:1 1 auto;min-width:0;cursor:pointer}",
    ".xn-strip .xn-tx b{display:block;font:800 13px/1.25 inherit}",
    ".xn-strip .xn-tx small{display:block;margin-top:3px;font:700 11px/1.45 inherit;color:#6a5a9c;",
    "white-space:normal;overflow-wrap:anywhere}",
    "html[data-theme=\"night\"] .xn-strip .xn-tx small{color:#b9b1dd}",
    ".xn-strip .xn-out{flex:none;border:0;border-radius:12px;padding:10px 11px;background:#5b21b6;color:#fff;",
    "font:800 11.5px/1 inherit;font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}",
    ".xn-strip .xn-out:active{filter:brightness(.94)}",
    "html[data-theme=\"night\"] .xn-strip .xn-out{background:#7c3aed}",
    /* the safety sheet: the same rows the settings sheet uses, with the number that matters on the end */
    ".xn-row{display:flex;align-items:center;gap:10px;padding:10px 2px;border-bottom:1px solid rgba(124,58,237,.14);text-align:right}",
    ".xn-row:last-of-type{border-bottom:0}",
    ".xn-row .xn-rk{flex:none;width:30px;height:30px;border-radius:10px;display:flex;align-items:center;justify-content:center;",
    "background:rgba(124,58,237,.12);color:#6d28d9}",
    "html[data-theme=\"night\"] .xn-row .xn-rk{background:rgba(139,92,246,.22);color:#ddd6fe}",
    ".xn-row .xn-rk svg{width:16px;height:16px}",
    ".xn-row .xn-rl{flex:1 1 auto;min-width:0}",
    ".xn-row .xn-rl b{display:block;font:800 13px/1.25 inherit}",
    ".xn-row .xn-rl small{display:block;margin-top:2px;font:700 11px/1.45 inherit;color:var(--muted)}",
    ".xn-row .xn-rv{flex:none;font:800 12.5px/1 inherit;font-variant-numeric:tabular-nums;color:#5b21b6}",
    "html[data-theme=\"night\"] .xn-row .xn-rv{color:#c4b5fd}",
    ".xn-note{font:700 11.5px/1.7 inherit;color:var(--muted);margin:12px 0 2px;text-align:right}",
    ".xn-toast{position:fixed;left:50%;bottom:26px;transform:translateX(-50%) translateY(10px);z-index:2147483000;",
    "padding:11px 16px;border-radius:14px;background:#3b1d70;color:#fff;font:800 12.5px/1.2 inherit;direction:rtl;",
    "opacity:0;pointer-events:none;transition:opacity .2s ease,transform .2s ease;box-shadow:0 10px 26px rgba(20,8,50,.45)}",
    ".xn-toast.on{opacity:1;transform:translateX(-50%) translateY(0)}"
  ].join("");

  function style() {
    if (document.getElementById("xnCss")) return;
    var s = document.createElement("style");
    s.id = "xnCss";
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  /* the two drawn icons this file needs, in the app's own language: 24x24, stroke 2, currentColor */
  function svg(inner) {
    return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';
  }
  var I_LOCK = svg('<rect x="4.6" y="10.4" width="14.8" height="9.9" rx="2.6"/><path d="M8.1 10.4V7.7a3.9 3.9 0 0 1 7.8 0v2.7"/>');
  var I_SHIELD = svg('<path d="M12 3.4 19 6v5.6c0 4.2-2.9 7.6-7 9-4.1-1.4-7-4.8-7-9V6z"/><path d="M8.8 12.2l2.2 2.2 4.2-4.4"/>');
  var I_PLACE = svg('<path d="M4.6 19.4h14.8"/><path d="M8 19.4v-6.2M12 19.4V7.6M16 19.4v-3.6"/>');
  var I_FLAME = svg('<path d="M12 3.2c.6 2.4 1.9 3.4 3.2 4.7A6.6 6.6 0 0 1 17.4 13a5.4 5.4 0 0 1-10.8 0c0-2.1 1-3.4 2.2-4.6.5 1 1 1.5 1.7 1.9-.3-2.4.4-5.3 1.5-7.1z"/>');
  var I_BOOK = svg('<path d="M4.4 5.4h5.6a2.2 2.2 0 0 1 2.2 2.2v11a2.2 2.2 0 0 0-2.2-2.2H4.4z"/><path d="M19.6 5.4H14a2.2 2.2 0 0 0-2.2 2.2v11a2.2 2.2 0 0 1 2.2-2.2h5.6z"/>');
  var I_CLOCK = svg('<circle cx="12" cy="12" r="8"/><path d="M12 7.6V12l3 1.8"/>');

  function toast(t) {
    var e = document.getElementById("xnToast");
    if (!e) { e = document.createElement("div"); e.id = "xnToast"; e.className = "xn-toast"; document.body.appendChild(e); }
    e.textContent = t;
    e.classList.add("on");
    clearTimeout(e.__t);
    e.__t = setTimeout(function () { e.classList.remove("on"); }, 2200);
  }

  /* ---------- the strip on the home screen ---------- */
  function stripHtml() {
    var n = nextExam();
    /* the empty list is a state of its own, not a broken one: no exam yet says so, and the one
       button on the strip is the way to the place where the subject and its date are written. The
       strip is in the same shape either way, so the day he adds one it is the same strip with a
       different sentence in it. */
    if (!n) {
      return '<div class="xn-strip" id="xnStrip" data-sig="empty">'
        + '<span class="xn-ic">' + I_LOCK + '</span>'
        + '<div class="xn-tx" onclick="window.__safetyScreen()">'
        + '<b>وضع الامتحان شغّال</b><small>مفيش امتحان متسجل</small></div>'
        + '<button class="xn-out" type="button" onclick="window.__examScreen()">أضف امتحان</button>'
        + '</div>';
    }
    var short = "";
    try { short = (SUBJECTS[n.s] && SUBJECTS[n.s].short) || n.s; } catch (e) { short = n.s; }
    var head = "وضع الامتحان شغّال" + (short ? " · " + short : "");
    var sub = dayText(daysTo(n.d));
    return '<div class="xn-strip" id="xnStrip" data-sig="' + esc(sub) + '">'
      + '<span class="xn-ic">' + I_LOCK + '</span>'
      + '<div class="xn-tx" onclick="window.__safetyScreen()">'
      + '<b>' + esc(head) + '</b><small>' + esc(sub) + '</small></div>'
      + '<button class="xn-out" type="button" onclick="window.__examOff()">رجوع للعادي</button>'
      + '</div>';
  }
  function esc(t) {
    return String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function isHome() {
    try { return (typeof cur === "undefined" || !cur); } catch (e) { return true; }
  }
  function paint() {
    try {
      style();
      document.documentElement.classList[on() ? "add" : "remove"]("exam-on");
      var app = document.getElementById("app");
      if (!app) return;
      var had = document.getElementById("xnStrip");
      if (!on() || !isHome() || window.__GATE_ON) { if (had && had.parentNode) had.parentNode.removeChild(had); return; }
      var sig = stripHtml();
      if (had) {
        if (had.getAttribute("data-sig") !== (sig.match(/data-sig="([^"]*)"/) || [])[1]) had.outerHTML = sig;
        return;
      }
      app.insertAdjacentHTML("afterbegin", sig);
    } catch (e) {}
  }
  window.__xnPaint = paint;

  /* ---------- the way back ---------- */
  window.__examOff = function () {
    try { ls(FORCE, "[]"); } catch (e) {}
    try { window.__examSet(false); } catch (e) { ls(ON, "0"); }
    try { window.dispatchEvent(new CustomEvent("exam:change", { detail: { on: false } })); } catch (e) {}
    paint();
    toast("وضع الامتحان اتقفل · كل حاجة زي ما كانت");
  };
  /* a muted subject is muted, not sealed: one tap opens it, and the mode stays on */
  window.__examForce = function (s) {
    var f = forced();
    if (f.indexOf(s) < 0) f.push(s);
    ls(FORCE, JSON.stringify(f));
    try { ovClose("exov"); } catch (e) {}
    try { render(); } catch (e) {}
    paint();
    try { goSubj(String(s).replace(/\d+$/, "")); } catch (e) {}
  };

  /* ---------- the safety sheet ---------- */
  window.__safetyScreen = function () {
    style();
    var r = rankN(), st = streakN(), dn = doneLecs(), du = dueN(), n = nextExam();
    var rankRow = r
      ? '<div class="xn-row"><span class="xn-rk">' + I_PLACE + '</span><span class="xn-rl"><b>مكانك في الترتيب</b>'
        + '<small>المنافسين واقفين لحد ما تقفل الوضع، فمكانك مش هيتنزل من وراك</small></span>'
        + '<span class="xn-rv" dir="ltr">' + r.rank + ' / ' + r.of + '</span></div>'
      : '<div class="xn-row"><span class="xn-rk">' + I_PLACE + '</span><span class="xn-rl"><b>مكانك في الترتيب</b>'
        + '<small>الترتيب لسه مفتحش</small></span><span class="xn-rv">—</span></div>';
    var h = '<h3>' + I_SHIELD + ' شبكة الأمان</h3>'
      + '<p class="small" dir="rtl" style="margin:0 0 8px">وضع الامتحان بيغيّر الشكل والإشعارات بس. مش بيكتب في تقدمك ومش بيمسح حاجة، وكل حاجة بترجع زي ما كانت أول ما تقفله.</p>'
      + rankRow
      + '<div class="xn-row"><span class="xn-rk">' + I_FLAME + '</span><span class="xn-rl"><b>ستريكك</b>'
      + '<small>مفيش حاجة بتاخد منه ولا بتصفّره، والوضع مش بيخفي حاجة بتعمله</small></span>'
      + '<span class="xn-rv">' + st + ' يوم</span></div>'
      + '<div class="xn-row"><span class="xn-rk">' + I_BOOK + '</span><span class="xn-rl"><b>تقدمك</b>'
      + '<small>محاضراتك اللي خلصتها في مكانها، والمادة اللي الوضع ساكتها بتفتح بدوسة واحدة</small></span>'
      + '<span class="xn-rv">' + dn + ' محاضرة</span></div>'
      + '<div class="xn-row"><span class="xn-rk">' + I_CLOCK + '</span><span class="xn-rl"><b>المراجعة</b>'
      + '<small>مراجعة الفتح بتستنى، مش بتتوه: بترجع أول ما تقفل الوضع</small></span>'
      + '<span class="xn-rv">' + du + ' محاضرة</span></div>'
      + (n ? '<p class="xn-note">الامتحان الجاي: ' + esc(nameOf(n.s)) + ' · <span dir="ltr" style="unicode-bidi:isolate">' + esc(n.d) + '</span> · ' + esc(dayText(daysTo(n.d))) + '</p>' : '')
      + '<div class="setfoot" style="margin-top:12px"><button class="fb" style="background:#5b21b6" onclick="window.__examOff()">اقفل وضع الامتحان</button>'
      + '<button class="fb" style="background:#64748b" onclick="ovClose(\'safov\')">تمام</button></div>';
    ovOpen("safov", ovBack("safov") + h);
  };

  /* ---------- the settings sheet row, built here so the sheet only has to ask for it ---------- */
  window.__xnSettingsRow = function () {
    if (!on()) {
      return '<button class="setnav" onclick="ovClose(\'setov\');window.__safetyScreen&&window.__safetyScreen()">'
        + '<span>' + I_SHIELD + ' شبكة الأمان</span><span class="sd" style="margin:0">بتشتغل مع وضع الامتحان</span></button>';
    }
    var n = nextExam();
    var sub = n ? (nameOf(n.s) + " · " + dayText(daysTo(n.d))) : "مفيش امتحان متسجل";
    return '<button class="setnav" onclick="ovClose(\'setov\');window.__safetyScreen&&window.__safetyScreen()">'
      + '<span>' + I_SHIELD + ' شبكة الأمان</span><span class="sd" style="margin:0">شغّالة · ' + esc(sub) + '</span></button>';
  };
  /* the top of the exam sheet: the way back, and the promise, before the list */
  window.__xnExamHead = function () {
    if (!on()) return "";
    return '<div class="setrow settap" onclick="window.__safetyScreen()"><div><div class="sl">شبكة الأمان</div>'
      + '<div class="sd">مكانك وستريكك وتقدمك محفوظين · مفيش حاجة بتتمسح</div></div>'
      + '<div class="sv"><span class="setplus">›</span></div></div>'
      + '<button class="setnav" style="margin-bottom:10px;background:#5b21b6;border-color:#5b21b6;color:#fff" onclick="window.__examOff()">رجوع للعادي</button>';
  };

  /* ---------- hooks ----------
     Two wraps, both additive: the state of a subject (a forced one reads as normal), and the switch
     itself, so the quiet side is told the moment it changes without app-features having to know
     this file exists. */
  try {
    var _state = window.__examState;
    if (typeof _state === "function") {
      window.__examState = function (s) {
        var r = _state.apply(this, arguments);
        if (r && r.state === "locked" && isForced(s)) return { state: "off", forced: 1 };
        return r;
      };
    }
  } catch (e) {}

  try {
    var _set = window.__examSet;
    if (typeof _set === "function") {
      window.__examSet = function (v) {
        var was = on();
        var r = _set.apply(this, arguments);
        if (!!v !== was) {
          if (v) { try { ls(FORCE, "[]"); } catch (e) {} }
          try { window.dispatchEvent(new CustomEvent("exam:change", { detail: { on: !!v } })); } catch (e) {}
          paint();
        }
        return r;
      };
    }
  } catch (e) {}

  /* adding, removing or dating a subject changes the strip, and none of those three calls render:
     they redraw the exam sheet and stop. Wrapped here so the home strip follows the list at once,
     without a reload and without app-features having to know this file exists. */
  ["__examAdd", "__examDel", "__examDateSet"].forEach(function (k) {
    try {
      var f = window[k];
      if (typeof f !== "function") return;
      window[k] = function () {
        var r = f.apply(this, arguments);
        try { paint(); } catch (e) {}
        return r;
      };
    } catch (e) {}
  });

  /* the home screen, after every draw: render is the one path every screen goes through */
  try {
    var _r = render;
    if (typeof _r === "function" && !_r.__xn) {
      var w = function () {
        var r = _r.apply(this, arguments);
        try { paint(); } catch (e) {}
        return r;
      };
      w.__xn = 1;
      render = w;
    }
  } catch (e) {}
  /* and the observer, for the draws that do not come through render */
  try {
    if (window.MutationObserver) {
      var q = false;
      new MutationObserver(function () {
        if (q) return; q = true;
        (window.requestAnimationFrame || function (f) { setTimeout(f, 16); })(function () { q = false; try { paint(); } catch (e) {} });
      }).observe(document.getElementById("app") || document.body, { childList: true, subtree: false });
    }
  } catch (e) {}

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", paint);
  else paint();
})();
