/* planv5.js - the in-app study plan, rebuilt from scratch to match the sheet he approved.
   Start Saturday 12 Dec 2026 so week 1 runs 12-18 Dec and the first session is Tuesday 15 Dec.
   2 lectures per session, Saturday to Thursday, Friday is review only.
   Content: 53 lectures - every lecture in the six subjects, Radiobiology 1 and 2 included at his
   request; Clark is a reference book and stays out of the plan.
   Coverage closes Friday 15 Jan, revision 16-22 Jan, mocks 23-29 Jan, exam 30 Jan 2027.
   Runs after planfix.js; it replaces whatever plan was saved, once. */
(function () {
  var START = "2026-12-12", WEEKS = 7, DAYS = [6, 0, 1, 2, 3, 4];
  if (typeof S === "undefined" || !S) return;
  if (typeof LECTURES === "undefined") return;
  /* Plan revision. A phone that already built a plan keeps it, so a change to the plan's contents
     never reaches an install that has one. The marker below is what lets a new revision in: if it is
     missing or older than this number, the existing plan is brought up to date in place - nothing is
     rebuilt and nothing he set is lost - and then stamped. 6 is the revision that puts Radiobiology
     1 and 2 into the plan. */
  var PLAN_REV = 7;
  function stamp(){ try { S.__planVer = PLAN_REV; if (typeof save === "function") save(); } catch (e) {} }
  function upToDate(){ return S.__planV5 && S.__planVer === PLAN_REV; }
  if (upToDate()) return;
  /* Revision 7: he does not want a review plan. Every review and mock row comes out of the plan he
     already has - nothing else is touched: no lecture row deleted, none reordered, no total edited
     by hand. The total is whatever rows are left. */
  if (S.__planV5 && S.plan) {
    var stripped = 0;
    Object.keys(S.plan).forEach(function (wk) {
      [6, 0, 1, 2, 3, 4, 5].forEach(function (d) {
        var row = S.plan[wk][d] || [];
        var keep = row.filter(function (it) { return it && it.s !== "rev"; });
        if (keep.length !== row.length) { stripped += row.length - keep.length; S.plan[wk][d] = keep; }
      });
    });
  }
  if (S.__planV5 && S.plan) {
    /* Bring the plan he already has up to date, in place. Only the two Radiobiology lectures are
       inserted, in front of Radiobiology 3 on whatever day it sits; every other item keeps its day,
       its order, its done tick, its manual:1 mark and any edit he made with تعديل اليوم. */
    var has = {};
    var days = [6, 0, 1, 2, 3, 4, 5];
    Object.keys(S.plan).forEach(function (wk) {
      days.forEach(function (d) {
        (S.plan[wk][d] || []).forEach(function (it) { has[it.s + it.l] = 1; });
      });
    });
    var need = [];
    if (!has["bio0"]) need.push({ s: "bio", l: 0 });
    if (!has["bio1"]) need.push({ s: "bio", l: 1 });
    if (need.length) {
      var placed = false;
      for (var wk = 1; wk <= WEEKS && !placed; wk++) {
        for (var di = 0; di < days.length && !placed; di++) {
          var row = S.plan[wk] && S.plan[wk][days[di]];
          if (!row) continue;
          for (var ri = 0; ri < row.length; ri++) {
            if (row[ri].s === "bio" && row[ri].l === 2) {
              row.splice.apply(row, [ri, 0].concat(need.map(function (x) { return { s: x.s, l: x.l, done: false }; })));
              placed = true;
              break;
            }
          }
        }
      }
      /* no Radiobiology 3 in his plan (he moved or removed it): put them at the head of week 1 */
      if (!placed && S.plan[1]) {
        var d0 = days.filter(function (d) { return (S.plan[1][d] || []).length; })[0];
        if (d0 === undefined) d0 = 2;
        S.plan[1][d0] = need.map(function (x) { return { s: x.s, l: x.l, done: false }; }).concat(S.plan[1][d0] || []);
      }
    }
    stamp();
    try { if (typeof render === "function") render(); } catch (e) {}
    return;
  }

  /* every lecture in the plan. Radiobiology 1 and 2 are in it like the rest: he asked for them, so
     they count towards his percentage instead of sitting outside it. */
  var list = [];
  ["bio", "ct", "np", "photo", "tech", "mri"].forEach(function (k) {
    (LECTURES[k] || []).forEach(function (t, i) {
      list.push({ s: k, l: i });
    });
  });

  var p = {}, w, i;
  for (w = 1; w <= WEEKS; w++) p[w] = { 6: [], 0: [], 1: [], 2: [], 3: [], 4: [], 5: [] };

  /* week 1 starts on Tuesday 15 Dec: Tue, Wed, Thu. Weeks 2-5 run Saturday to Thursday. */
  var slots = [];
  [2, 3, 4].forEach(function (d) { slots.push([1, d]); });
  for (w = 2; w <= 5; w++) DAYS.forEach(function (d) { slots.push([w, d]); });

  var k = 0;
  slots.forEach(function (sl) {
    for (var n = 0; n < 2 && k < list.length; n++) {
      p[sl[0]][sl[1]].push({ s: list[k].s, l: list[k].l, done: false });
      k++;
    }
  });

  /* Revision 7: no review rows, no mock rows. The plan is lectures only. */

  S.plan = p;
  S.planStart = START;
  S.planV = 5; /* planv5 owns the plan: both other builders skip planV 5, so nothing rebuilds over it */
  S.__planV5 = 1;
  S.__planVer = PLAN_REV;
  try { if (typeof save === "function") save(); } catch (e) {}
  try { if (typeof render === "function") render(); } catch (e) {}
})();

/* shell refresh proof 1.8.36: this file is part of the shell list and its token moved. */
