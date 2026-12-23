/* tapadv.js - one advance path for every MCQ screen.

   His instruction (23 Dec): «الانتقال للسؤال التالي بضغط ف الشاشة مش بزرار» - the next question
   comes by tapping the screen, not by a button, in every place the app shows options. He asked for
   it back himself on the morning of the 23rd: «رجع الضغط و أنا هجرب بنفسي».

   The screens stopped drawing their own «التالي» button. When a question has been answered the
   screen hands its own advance function here (window.__tapAdv.set(fn)) and any tap on the page
   calls it once. The first 260 ms after arming are ignored: the tap that answered the question is
   still travelling up the DOM when the screen arms, and without that guard every answer would also
   skip the question it just answered. A tap on something marked data-noadv never advances. */
(function () {
  if (window.__tapAdv) return;
  var fn = null, armed = 0;
  function set(f) { if (typeof f === "function") { fn = f; armed = Date.now(); } }
  function clear() { fn = null; }
  document.addEventListener("click", function (e) {
    if (!fn) return;
    if (Date.now() - armed < 260) return;
    var t = e.target;
    try { if (t && t.closest && t.closest("[data-noadv]")) return; } catch (err) {}
    var f = fn; fn = null;
    try { f(); } catch (err) {}
  }, false);
  window.__tapAdv = { set: set, clear: clear };
})();
