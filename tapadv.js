/* tapadv.js - one advance path for every MCQ screen.

   His instruction (23 Dec): «الانتقال للسؤال التالي بضغط ف الشاشة مش بزرار» - the next question
   comes by tapping the screen, not by a button, in every place the app shows options. He asked for
   it back himself on the morning of the 23rd: «رجع الضغط و أنا هجرب بنفسي».

   One mechanism, and every screen that shows options uses it and nothing else: the Doctor tab, the
   runner (trap bank, today's review, rescue, blitz, mistakes, the Boss), the Mistake tab, the gate,
   the cumulative review, the mock exam and أضعف 10. A screen that is waiting for a tap hands its own
   advance function here (window.__tapAdv.set(fn)) as it draws, and the next tap on the page calls it
   once.

   - The slot holds one function. It is emptied before the call, so one tap can never advance twice,
     and it is emptied on every draw, so a screen that has gone away cannot answer a tap meant for
     the screen on the page. A screen that wants the tap arms again as it draws.
   - A tap is a finger (touchend, plus pointerup for a webview that sends no touch events) or a mouse
     (click). One that drifts more than a few pixels, or lasts too long, is a scroll or a long press
     and is left alone. Two of those paths delivering the same tap still advance once, because the
     slot is empty by the time the second one arrives.
   - A tap on a control keeps the control's own job: a button, a link, a field, a tab. The answer he
     just picked, the tab strip's tabs and the card's own buttons are controls; the header, the strip
     around them and the card itself are the page, and those advance. data-noadv does the same.
   - The first 260 ms after a screen arms are ignored: the tap that answered the question is still
     travelling up the DOM when the screen arms, and without that guard it would skip the question it
     just answered.
   - hold() and release() are for a screen that owns the next tap for a moment of its own - the card
     that breaks on a wrong answer and has to be put back together: the advance is taken away while
     the card is broken and given back when it is whole.

   No timer lives here. A surface that needs one owns it, and it never moves to the next question:
   the Doctor's and the gate's per-question countdown lock an answer when it runs out, the mock
   exam's clock submits the paper, and the two 60-second rounds (blitz, أضعف 10) end the round. */
(function () {
  if (window.__tapAdv && window.__tapAdv.v === 2) return;

  var fn = null, held = null, armedAt = 0;
  var GUARD = 260;   /* ms after a screen arms: the tap that answered is still in flight */
  var SLOP = 12;     /* px a finger may drift and still be a tap */
  var HOLD = 900;    /* ms a finger may rest and still be a tap */

  function set(f) { if (typeof f !== "function") return; fn = f; armedAt = Date.now(); }
  function clear() { fn = null; held = null; }
  function pending() { return !!fn; }
  function fire() {
    var f = fn;
    if (!f) return false;
    fn = null;
    try { f(); } catch (e) {}
    return true;
  }
  function hold() { if (fn) held = fn; fn = null; }
  function release() { if (held) { fn = held; held = null; armedAt = Date.now(); } }

  function control(t) {
    if (!t || t.nodeType !== 1) return false;
    try {
      if (t.closest("[data-noadv]")) return true;
      if (t.closest("button,a[href],input,select,textarea,label,summary,[role=button]")) return true;
    } catch (e) {}
    return false;
  }

  /* the one decision a tap makes */
  function tap(t) {
    if (!fn) return false;
    if (Date.now() - armedAt < GUARD) return false;
    if (control(t)) return false;
    return fire();
  }

  var ts = null, skipClick = false, skipTimer = 0;
  function markClick() {
    skipClick = true;
    clearTimeout(skipTimer);
    skipTimer = setTimeout(function () { skipClick = false; }, 800);
  }
  function onDown(e) {
    if (!e.touches || e.touches.length !== 1) { ts = null; return; }
    var t = e.touches[0];
    ts = { x: t.clientX, y: t.clientY, at: Date.now(), moved: false, target: e.target };
  }
  function onMove(e) {
    if (!ts || !e.touches || !e.touches.length) return;
    var t = e.touches[0];
    if (Math.abs(t.clientX - ts.x) > SLOP || Math.abs(t.clientY - ts.y) > SLOP) ts.moved = true;
  }
  function onEnd(e) {
    var s = ts; ts = null;
    if (!s || s.moved) return;
    if (Date.now() - s.at > HOLD) return;
    if (!s.target || !s.target.nodeType) return;
    if (!tap(s.target)) return;
    markClick();
    if (e.cancelable) e.preventDefault();
  }
  function onCancel() { ts = null; }
  function onPointerUp(e) {
    if (!e.pointerType || e.pointerType === "mouse") return;  /* a mouse arrives once, through click */
    if (ts) return;         /* a live touch sequence owns this tap */
    if (skipClick) return;  /* this tap was already taken */
    if (!tap(e.target)) return;
    markClick();
  }
  function onClick(e) {
    if (skipClick) { skipClick = false; return; }
    tap(e.target);
  }

  document.addEventListener("click", onClick, false);
  document.addEventListener("touchstart", onDown, { capture: true, passive: true });
  document.addEventListener("touchmove", onMove, { capture: true, passive: true });
  document.addEventListener("touchend", onEnd, { capture: true, passive: false });
  document.addEventListener("touchcancel", onCancel, true);
  document.addEventListener("pointerup", onPointerUp, true);

  /* Every draw empties the slot: the screen that wants the next tap arms itself as it draws, and a
     screen that has been replaced leaves nothing behind to answer a tap that is not its own. */
  try {
    if (typeof render === "function" && !render.__tapAdvDraw) {
      var draw = render;
      var hooked = function () { clear(); return draw.apply(this, arguments); };
      hooked.__tapAdvDraw = 1;
      render = hooked;
    }
  } catch (e) {}

  window.__tapAdv = { v: 2, set: set, clear: clear, fire: fire, hold: hold, release: release, pending: pending };
})();
