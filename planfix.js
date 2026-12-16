/* planfix.js - keeps the saved study plan intact and adds any lecture it does not have yet.
   Two things it protects:
   1. the app rebuilds the plan from scratch whenever S.planV does not match what that builder
      expects, and extra.js renders once before its own plan code is in place - so the "تم"
      marks never survived a reload. Every assignment to planState is intercepted here, and
      while a saved plan exists the saved plan is what gets returned;
   2. the new lectures (CT 4, Radiobiology 4, MRI Physics) join an existing plan without
      touching the start date, the days or the marks already there.
   Loaded by sw.js right after appextras.js, so it runs before extra.js's plan module. */
(function () {
  if (window.__planFix) return;
  window.__planFix = "4";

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
     Set it here first so that block can never fire, and keep S.planV at the value the
     builder in index.html accepts, so it never rebuilds a plan that is already saved. */
  function keepPlan() {
    try {
      if (typeof S === "undefined" || !S) return;
      if (!S.__planRestartV4) S.__planRestartV4 = 1;
      /* 4 satisfies extra.js's plan builder, which runs before the timers below put the
         stored value back to 2 so the builder in index.html never rebuilds on the next load */
      if (S.plan && S.planV !== 4 && S.planV !== 5) S.planV = 4;
    } catch (e) {}
  }

  /* Once the page is up, store the value index.html's builder accepts (2) and put our own
     planState back, so nothing rebuilds a plan that is already saved - not on this load and
     not on the next one. */
  function settle() {
    try {
      if (typeof S === "undefined" || !S || !S.plan) return;
      /* planv5.js stamps its plan with planV 4 and __planV5. Downgrading that to 2 here made
         extra.js's plan builder think the plan was stale and rebuild the old 74-session one on
         every load. Leave a planv5 plan alone. */
      if (S.__planV5 || S.planV === 4 || S.planV === 5) { if (window.planState !== proxy) window.planState = proxy; return; }
      if (S.planV !== 2) { S.planV = 2; if (typeof save === "function") save(); }
      if (window.planState !== proxy) window.planState = proxy;
    } catch (e) {}
  }

  /* Add only what is missing. Items whose lecture no longer exists (the old 12/14-lecture
     CT and Radiobiology lists) are the only ones removed. */
  var busy = 0;
  function topUp() {
    if (busy) return false;
    /* planv5.js owns the plan from now on: it is the sheet's shape, not a top-up target. */
    try { if (S && S.__planV5) return false; } catch (e) {}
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
        var a = String(S.planStart || (window.planAnchor ? window.planAnchor() : "")).split("-").map(Number);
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

  /* Every planState the app installs lands in `impl`. While a saved plan exists, the saved
     plan is returned instead of letting a builder throw it away. */
  var impl = (typeof window.planState === "function") ? window.planState : null;
  function proxy() {
    try {
      if (typeof S !== "undefined" && S && S.plan) {
        try { topUp(); } catch (e) {}
        return S.plan;
      }
    } catch (e) {}
    return impl ? impl.apply(this, arguments) : undefined;
  }
  function install() {
    try { window.planState = proxy; } catch (e) {}
  }

  function run() {
    syncLectures();
    keepPlan();
    install();
    if (topUp()) {
      try { if (typeof render === "function" && (typeof cur === "undefined" || !cur || cur === "plan")) render(); } catch (e) {}
    }
  }

  function later() {
    syncLectures();
    topUp();
    install();
    settle();
  }

  run();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", later);
  setTimeout(later, 400);
  setTimeout(later, 1500);
})();
