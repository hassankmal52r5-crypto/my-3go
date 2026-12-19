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
  if (S.__planV5) return;

  /* every lecture except Clark (a reference book). Radiobiology 1 and 2 are in the plan like the
     rest: he asked for them, so they count towards his percentage instead of sitting outside it. */
  var list = [];
  ["bio", "ct", "np", "photo", "tech", "mri"].forEach(function (k) {
    (LECTURES[k] || []).forEach(function (t, i) {
      if (k === "clark") return;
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

  /* Friday: review of the week, no new lectures */
  for (w = 1; w <= 5; w++)
    p[w][5].push({ s: "rev", l: -1, done: false, label: "مراجعة الأسبوع " + w + ": كويز + تسميع على محاضرات الأسبوع" });

  /* week 6 (16-22 Jan): revision of all 53 academic lectures, by subject */
  var REV = {
    6: "مراجعة: راديوبايولوجي ١-٥ + التصوير المقطعي ١-٤",
    0: "مراجعة: الفيزياء النووية ١-٦",
    1: "مراجعة: الفيزياء النووية ٧-١٢",
    2: "مراجعة: التصوير الفوتوغرافي ١-٦",
    3: "مراجعة: التصوير الفوتوغرافي ٧-١٢",
    4: "مراجعة: التكنيك ١-١٠",
    5: "مراجعة: التكنيك ١١-١٩ + الرنين المغناطيسي"
  };
  Object.keys(REV).forEach(function (d) {
    p[6][d].push({ s: "rev", l: -1, done: false, label: REV[d] });
  });

  /* week 7 (23-29 Jan): timed papers, then a light day */
  var MOCK = {
    6: "امتحان تجريبي ١: التصوير المقطعي + الرنين المغناطيسي",
    0: "امتحان تجريبي ٢: راديوبايولوجي + الفيزياء النووية ١-٦",
    1: "امتحان تجريبي ٣: الفيزياء النووية ٧-١٢",
    2: "امتحان تجريبي ٤: التصوير الفوتوغرافي",
    3: "امتحان تجريبي ٥: التكنيك ٢",
    4: "امتحان تجريبي ٦: امتحان مختلط ٣٠ سؤال",
    5: "مراجعة خفيفة + إعادة اختبار الفجوات"
  };
  Object.keys(MOCK).forEach(function (d) {
    p[7][d].push({ s: "rev", l: -1, done: false, label: MOCK[d] });
  });

  S.plan = p;
  S.planStart = START;
  S.planV = 5; /* planv5 owns the plan: both other builders skip planV 5, so nothing rebuilds over it */
  S.__planV5 = 1;
  try { if (typeof save === "function") save(); } catch (e) {}
  try { if (typeof render === "function") render(); } catch (e) {}
})();
