/* App extras that are not lecture data.
   The lectures that used to be defined here (CT 4, MRI Physics 1, Radiobiology 4) now live in
   lec/ct-04.js, lec/mri-01.js and lec/bio-04.js, listed by lec/manifest.js, which also registers
   SUBJECTS.mri. What stays here is the MRI card on the home screen and the reveal that takes the
   loading mask off once the content above has been applied. */
(function () {
  var SUBJ = {"name":"MRI Physics","short":"MRI","titles":["Introduction to MRI physics"]};
  var cardHtml = '<button class="card subj" data-mri="1" onclick="goSubj(\'mri\')"><h2>' + SUBJ.name + '</h2><div class="lec">1 lectures</div></button>';
  function addCard() {
    try {
      if (typeof cur !== 'undefined' && cur) return;
      var app = document.getElementById('app');
      if (!app || app.querySelector('[data-mri]')) return;
      /* the manifest lists MRI now, so home() draws its own card: a second one shows the
         subject twice. Only draw this one when the page did not. */
      var dup = !!app.querySelector('button.card.subj[data-subj="mri"]'), cs = app.querySelectorAll('button.card.subj');
      for (var q = 0; q < cs.length && !dup; q++) { var oc2 = cs[q].getAttribute('onclick') || '';
        if (oc2.indexOf("goSubj('mri')") >= 0 || oc2.indexOf("__examLocked('mri')") >= 0) { dup = true; break; } }
      if (dup) return;
      var cards = app.querySelectorAll('button.card.subj');
      var anchor = null; for (var i = 0; i < cards.length; i++) { var oc = cards[i].getAttribute('onclick') || ''; if (oc.indexOf('goSubj(') >= 0) anchor = cards[i]; }
      var tmp = document.createElement('div');
      tmp.innerHTML = cardHtml;
      var card = tmp.firstChild;
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(card, anchor.nextSibling);
    } catch (e) {}
  }
  function apply() {
    try {
      if (typeof DATA === 'undefined' || !DATA) return false;
      if (typeof SUBJECTS !== 'undefined' && SUBJECTS) {
        if (!SUBJECTS.mri) SUBJECTS.mri = SUBJ;
        if (!SUBJECTS.mri.name) SUBJECTS.mri.name = SUBJ.name;
        if (!SUBJECTS.mri.short) SUBJECTS.mri.short = SUBJ.short;
        if (!SUBJECTS.mri.titles) SUBJECTS.mri.titles = SUBJ.titles.slice();
      }
      try { if (typeof LECTURES !== 'undefined' && LECTURES && !LECTURES.mri) LECTURES.mri = [SUBJ.titles[0]]; } catch (e) {}
      if (typeof home === 'function' && !home.__mri) {
        var orig = home;
        var wrapped = function () { var r = orig.apply(this, arguments); addCard(); return r; };
        wrapped.__mri = 1;
        home = wrapped;
      }
      addCard();
      return true;
    } catch (e) { return false; }
  }
  if (apply()) return;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
  setTimeout(apply, 300); setTimeout(apply, 1200);
})();

/* Reveal the app once the content above has been applied. The loading mask lives in
   index.html (html.jl-loading) and must not come off until the subject list is complete. */
(function () {
  var done = false;
  function reveal() {
    if (done) return;
    done = true;
    try { if (typeof cur !== 'undefined' && !cur && typeof render === 'function') render(); } catch (e) {}
    try { if (typeof window.jlReady === 'function') window.jlReady(); } catch (e) {}
  }
  function later() { setTimeout(reveal, 80); setTimeout(reveal, 600); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', later); else later();
})();
