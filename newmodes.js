/* newmodes.js — المفتاح بتاع الحاجتين الجداد: فوزي بك (المنافس) وتشريح الغلط.

   Additive by design, the same discipline as review.js and cumul.js:
   - its own file, its own storage key;
   - it replaces no render function and writes no progress key of the app's;
   - it draws nothing of its own: both modes live inside the Doctor tab.

   The row on the home dock and the sheet it opened are gone — he asked for that: the two features
   are already inside the Doctor tab, so a third place listing them was one too many. What stays is
   the switch the other files ask about: __nmOn("rival") and __nmOn("autopsy").

   The flag lives in its own key, so turning a mode off cannot touch his progress, and turning it back
   on finds everything where he left it. */
(function () {
  "use strict";
  if (window.__nmSw) return;
  window.__nmSw = true;

  var KEY = "my3go.newmodes.v1";   /* the only key this file ever writes */

  /* A key that was never written means a fresh install or a cleared cache, and both modes read on
     there: there is no switch left to turn them on with. A key that is there is obeyed exactly, so
     an explicit 0 stays off. */
  function get() {
    var v = null, fresh = false;
    try { v = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { v = null; }
    if (!v || typeof v !== "object") { v = {}; fresh = true; }
    return { rival: fresh ? true : v.rival === 1, autopsy: fresh ? true : v.autopsy === 1, ar: v.ar === 1 };
  }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify({ rival: v.rival ? 1 : 0, autopsy: v.autopsy ? 1 : 0, ar: v.ar ? 1 : 0 })); } catch (e) {} }
  function fire() {
    try { window.dispatchEvent(new CustomEvent("nm:change", { detail: get() })); } catch (e) {}
  }
  function set(k, on) {
    if (k !== "rival" && k !== "autopsy" && k !== "ar") return;
    var v = get();
    v[k] = !!on;
    save(v);
    fire();
  }
  window.__nmSet = set;
  window.__nmOn = function (k) { var v = get(); return v[k] === true; };
  window.__nmGet = get;
})();
