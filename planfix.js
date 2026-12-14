/* planfix.js - keeps the saved study plan intact and adds any lecture it does not have yet.
   Two things it protects:
   1. the app's own plan builder wipes the plan on every load (it rebuilds whenever the plan
      version does not match), so the "تم" marks never survived a reload;
   2. the new lectures (CT 4, Radiobiology 4, MRI Physics) have to join an existing plan
      without touching the start date, the days or the marks already there.
   Loaded by sw.js right after appextras.js, so it runs before extra.js's plan module,
   and again once the page is fully loaded (clark.js adds its lectures late). */
(function () {
  if (window.__planFix) return;
  window.__planFix = "2";

  /* LECTURES is what the plan reads for counts and labels. appextras.js pushes the new
     titles into SUBJECTS only, so copy them across before anything builds a plan. */
  function syncLectures() {
    try {
      if (typeof LECTURES === "undefined" || typeof SUBJECTS === "undefined") return;
      ["ct", "bio"].forEach(function (k) {
        if (SUBJECTS[k] && SUBJECTS[k].titles && SUBJECTS[k].titles.length) LECTURES[k] = SUBJECTS[k].titles.slice();
      });
      if (!LECTURES.mri && SUBJECTS.mri && SUBJECTS.mri.titles && SUBJECTS.mri.titles.length) LECTURES.mri = SUBJECTS.mri.titles.slice();
    } catch (e) {}
  }

  /* extra.js carries a one-time "restart the plan" flag that throws away every done mark.
     Set it here first so that block can never fire; an existing plan is left as it is. */
  function keepPlan() {
    try {
      if (typeof S === "undefined" || !S) return;
      if (!S.__planRestartV4) S.__planRestartV4 = 1;
      if (S.plan && S.planV !== 4) S.planV = 4;
    } catch (e) {}
  }

  /* The plan builder in index.html rebuilds from scratch whenever S.planV is not 2, and
     extra.js renders once before its own plan code is in place. With S.planV = 4 that render
     threw the plan away on every load. Answer with the saved plan instead; only build a new
     one when there is none at all. */
  function guardPlanState() {
    try {
      if (typeof planState !== "function" || planState.__pfGuard) return;
      var orig = planState;
      var guarded = function () {
        try { if (S && S.plan) return S.plan; } catch (e) {}
        return orig.apply(this, arguments);
      };
      guarded.__pfGuard = 1;
      planState = guarded;
      window.planState = guarded;
    } catch (e) {}
  }

  /* Add only what is missing. Items whose lecture no longer exists (the old 12/14-lecture
     CT and Radiobiology lists) are the only ones removed. */
  var busy = 0;
  function topUp() {
    if (busy) return false;
    busy = 1;
    try {
      if (typeof S === "undefined" || !S || !S.plan || typeof LECTURES === "undefined") return false;
      var W = (typeof PLAN_WEEKS === "number") ? PLAN_WEEKS : 7;
      var known = {}, have = {}, changed = false;
      Object.keys(LECTURES).forEach(function (k) {
        (LECTURES[k] || []).forEach(function (t, i) { known[k + (i + 1)] = { s: k, l: i }; });
      });
      for (var w = 1; w <= W; w++) {
        var wp = S.plan[w];
        if (!wp) continue;
        [6, 0, 1, 2, 3, 4, 5].forEach(function (dd) {
          var list = wp[dd];
          if (!list || !list.length) return;
          var keep = [];
          list.forEach(function (it) {
            if (it.s === "rev") { keep.push(it); return; }
            var id = it.s + (it.l + 1);
            if (known[id]) { have[id] = 1; keep.push(it); }
            else changed = true;
          });
          if (keep.length !== list.length) wp[dd] = keep;
        });
      }
      var miss = Object.keys(known).filter(function (id) { return !have[id]; }).map(function (id) { return known[id]; });
      if (miss.length) {
        miss.sort(function (a, b) { return a.s === b.s ? (a.l - b.l) : (a.s < b.s ? -1 : 1); });
        var a = String(S.planStart || "2026-11-28").split("-").map(Number);
        var b = new Date(a[0], a[1] - 1, a[2]), t = new Date();
        var days = Math.round((new Date(t.getFullYear(), t.getMonth(), t.getDate()) - b) / 86400000);
        var curW = days < 0 ? 1 : Math.min(W, Math.floor(days / 7) + 1);
        var todayO = days < 0 ? -1 : (days % 7);
        var slots = [];
        for (var w2 = curW; w2 <= W; w2++) [6, 0, 1, 2, 3, 4].forEach(function (dd, o) {
          if (w2 === curW && todayO >= 0 && o < todayO) return;
          slots.push([w2, dd]);
        });
        for (var w3 = 1; w3 < curW; w3++) [6, 0, 1, 2, 3, 4].forEach(function (dd) { slots.push([w3, dd]); });
        miss.forEach(function (m) {
          slots.sort(function (x, y) {
            var cx = (S.plan[x[0]] && S.plan[x[0]][x[1]] || []).length;
            var cy = (S.plan[y[0]] && S.plan[y[0]][y[1]] || []).length;
            return (cx - cy) || (x[0] - y[0]);
          });
          var tg = slots[0];
          if (!S.plan[tg[0]]) S.plan[tg[0]] = { 6: [], 0: [], 1: [], 2: [], 3: [], 4: [], 5: [] };
          if (!S.plan[tg[0]][tg[1]]) S.plan[tg[0]][tg[1]] = [];
          S.plan[tg[0]][tg[1]].push({ s: m.s, l: m.l, done: false });
          changed = true;
        });
      }
      if (changed && typeof save === "function") save();
      return changed;
    } catch (e) { return false; }
    finally { busy = 0; }
  }

  function repaint() {
    try { if (typeof render === "function" && (typeof cur === "undefined" || !cur || cur === "plan")) render(); } catch (e) {}
  }

  function hook() {
    try {
      if (typeof planState !== "function" || planState.__pf) return;
      var prev = planState;
      var wrapped = function () {
        var r = prev.apply(this, arguments);
        try { if (topUp()) repaint(); } catch (e) {}
        return r;
      };
      wrapped.__pf = 1;
      planState = wrapped;
      window.planState = wrapped;
    } catch (e) {}
  }

  function run() {
    syncLectures();
    keepPlan();
    guardPlanState();
    if (topUp()) repaint();
  }

  run();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  setTimeout(function () { run(); hook(); }, 400);
  setTimeout(function () { run(); hook(); }, 1500);
})();
