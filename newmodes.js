/* newmodes.js — المفتاح بتاع الحاجتين الجداد: فوزي بك (المنافس) وتشريح الغلط.

   Additive by design, the same discipline as review.js and cumul.js:
   - its own file, its own styles (every class prefixed nm-), its own overlay, its own storage key;
   - it replaces no render function and writes no progress key of the app's;
   - it adds one row to the home dock and opens one sheet from it. Nothing else on any screen.

   Why a switch and not a feature that just appears: he has one rule — nothing goes into his apps
   without his yes. So both modes ship off, the row says so, and the sheet is where he turns each one
   on and off. Off is the app he has today: no row of mine on any screen, no line, no write.

   The flag lives in its own key, so turning a mode off cannot touch his progress, and turning it back
   on finds everything where he left it. */
(function () {
  "use strict";
  if (window.__nmSw) return;
  window.__nmSw = true;

  var KEY = "my3go.newmodes.v1";   /* the only key this file ever writes */

  function get() {
    var v = null;
    try { v = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { v = null; }
    if (!v || typeof v !== "object") v = {};
    return { rival: v.rival === 1, autopsy: v.autopsy === 1, ar: v.ar === 1 };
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
    sheet();
  }
  window.__nmSet = set;
  window.__nmOn = function (k) { var v = get(); return v[k] === true; };
  window.__nmGet = get;

  var CSS = [
    /* the switch sheet is drawn inside the app's own overlay card, which is white in both themes,
       so these colours are written for white and none of them follows the theme */
    "#nmov .fcard h3{color:#2e1065}",
    ".nm-row{display:flex;gap:12px;align-items:flex-start;padding:12px 0;border-top:1px solid #eee6fb}",
    ".nm-row:first-of-type{border-top:0}",
    ".nm-t{flex:1;min-width:0;text-align:right;direction:rtl}",
    ".nm-t b{display:block;font-size:15px;color:#2e1065}",
    ".nm-t span{display:block;margin-top:3px;font-size:12.5px;line-height:1.65;color:#6b6489}",
    ".nm-sw{flex:none;min-width:78px;border:0;border-radius:11px;padding:9px 10px;font:800 12.5px/1 system-ui,sans-serif;cursor:pointer}",
    ".nm-sw.on{background:#059669;color:#fff}",
    ".nm-sw.off{background:#efeafb;color:#5b21b6}",
    ".nm-note{font-size:12.5px;line-height:1.7;color:#6b6489;text-align:right;direction:rtl;margin:2px 0 6px}",
    ".nm-hub{margin-top:10px;padding-top:10px;border-top:1px solid #eee6fb;text-align:right;direction:rtl}",
    ".nm-hub button{display:block;width:100%;margin-top:7px;border:0;border-radius:11px;background:#f5f1fd;color:#5b21b6;",
    "font:800 13px/1.2 system-ui,sans-serif;padding:11px 10px;text-align:right;cursor:pointer}",
    ".nm-hub small{display:block;font:700 11.5px/1.5 system-ui,sans-serif;color:#8b84a8;margin-top:3px}"
  ].join("");

  function style() {
    if (document.getElementById("nmCss")) return;
    var s = document.createElement("style");
    s.id = "nmCss";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function row(title, body, k) {
    var on = get()[k];
    return '<div class="nm-row"><div class="nm-t"><b>' + title + "</b><span>" + body + "</span></div>" +
      '<button class="nm-sw ' + (on ? "on" : "off") + '" onclick="__nmSet(\'' + k + "'," + (on ? 0 : 1) + ')">' +
      (on ? "شغال" : "مقفول") + "</button></div>";
  }

  /* the hub: what is waiting inside each mode, so the switch is not a blind toggle */
  function hub() {
    var h = "";
    try {
      if (window.__apCount) {
        var c = window.__apCount();
        if (c.drill) h += '<button onclick="ovClose(\'nmov\');window.__apDrill()">تدريب السرعة<small>' + c.drill + " سؤال استعجلت فيه</small></button>";
        if (c.gloss) h += '<button onclick="ovClose(\'nmov\');window.__apGloss()">كروت الكلمات<small>' + c.gloss + " كلمة مش عارفها</small></button>";
      }
    } catch (e) {}
    return h ? '<div class="nm-hub">' + h + "</div>" : "";
  }

  function sheet() {
    style();
    var v = get();
    var h = "<h3>حاجات جديدة</h3>" +
      '<div class="nm-note">حاجتين زيادة في التطبيق. الاتنين مقفولين، وتفتح اللي يعجبك. لو قفلت واحدة، كل حاجة ترجع زي ما كانت بالظبط ونتايجك القديمة تفضل في مكانها.</div>' +
      row("فوزي بك", "منافس بياخد نفس أسئلتك، بيسجّل نتيجته، وبيعلّق عليك بالمصري. تغلط، أو تسيب يوم من غير مذاكرة، يسمعك.", "rival") +
      row("تشريح الغلط", "بعد كل غلطة سؤال واحد: غلطت ليه؟ مش فاكر / فهمت غلط / استعجلت / مش عارف الكلمة. وكل إجابة بتعمل حاجة.", "autopsy") +
      (v.autopsy ? hub() : "") +
      '<button class="fb" onclick="ovClose(\'nmov\')">تمام</button>';
    ovOpen("nmov", h);
  }
  window.__nmSheet = sheet;

  var BTN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.6v3.2M12 17.2v3.2M4.6 12H7.8M16.2 12h3.2"/><circle cx="12" cy="12" r="3.6"/></svg>';

  function dock() {
    var v = get();
    var n = (v.rival ? 1 : 0) + (v.autopsy ? 1 : 0);
    var small = n === 2 ? "فوزي بك وتشريح الغلط شغالين" : n === 1 ? (v.rival ? "فوزي بك شغال" : "تشريح الغلط شغال") : "مقفولين · افتح اللي يعجبك";
    return '<button class="weakbtn nmbtn" onclick="__nmSheet()"><span class="em">' + BTN + "</span>حاجات جديدة<small>" + small + "</small></button>";
  }

  function begin() {
    try {
      if (!window.HTB) return;
      if (window.__nmDock) return;
      window.__nmDock = true;
      window.HTB.push(dock);
    } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", begin);
  else begin();
})();
