/* newmodes.js — المفتاح بتاع الحاجتين الجداد: فوزي بك (المنافس) وتشريح الغلط.

   Additive by design, the same discipline as review.js and cumul.js:
   - its own file, its own storage key;
   - it replaces no render function and writes no progress key of the app's;
   - it draws nothing of its own: both modes live inside the Doctor tab.

   The row on the home dock and the sheet it opened are gone — he asked for that: the two features
   are already inside the Doctor tab, so a third place listing them was one too many. What stays is
   the switch the other files ask about: __nmOn("rival") and __nmOn("autopsy").

   The key still holds his `ar` choice and nothing else. */
(function () {
  "use strict";
  if (window.__nmSw) return;
  window.__nmSw = true;

  var KEY = "my3go.newmodes.v1";   /* the only key this file ever writes */

  /* The two modes are on, full stop. The key is no longer a switch: it is read for `ar` and written
     for `ar`, and the rival and autopsy fields are neither read nor written. That is what frees a
     phone still holding rival:0 from the build that had the switch: nothing reads that value, so
     nothing can keep فوزي off. */
  function get() {
    var v = null;
    try { v = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { v = null; }
    if (!v || typeof v !== "object") v = {};
    return { rival: v.rival !== 0, autopsy: v.autopsy !== 0, ar: v.ar === 1 };
  }
  function save(v) {
    try { localStorage.setItem(KEY, JSON.stringify({ ar: v.ar ? 1 : 0, rival: v.rival ? 1 : 0, autopsy: v.autopsy ? 1 : 0 })); } catch (e) {}
  }
  function fire() {
    try { window.dispatchEvent(new CustomEvent("nm:change", { detail: get() })); } catch (e) {}
  }
  function set(k, on) {
    if (k !== "ar" && k !== "rival" && k !== "autopsy") return;
    var v = get();
    v[k] = !!on;
    save(v);
    fire();
  }
  window.__nmSet = set;
  window.__nmOn = function (k) { var v = get(); return v[k] === true; };
  window.__nmGet = get;
})();
