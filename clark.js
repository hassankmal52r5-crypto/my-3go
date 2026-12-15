/* Clark's Positioning in Radiography - the Clark track's card on the home screen.
   The 14 chapters themselves live in lec/clark-01.js ... lec/clark-14.js and are listed in
   lec/manifest.js, which registers SUBJECTS.clark and DATA.clarkN. This file only puts the
   card on the home screen and keeps Clark lectures unlocked (user request). */
(function () {
  if (typeof SUBJECTS === "undefined") return;
  try {
    if (typeof home === "function" && !globalThis.__clarkHome) {
      globalThis.__clarkHome = 1;
      var _hc = home;
      home = function () {
        _hc();
        try {
          var d = SUBJECTS.clark;
          if (!d || !d.titles) return;
          var nB = builtLecs("clark").length, nT = d.titles.length;
          var card = '<button class="card subj" onclick="goSubj(\'clark\')"><h2>' + d.name + '</h2><div class="lec">' + (nB === nT ? nT + " lectures" : nB + " of " + nT + " lectures in the app") + '</div></button>';
          /* the study plan card is gone: put Clark's card after the subject cards, before the footer note */
          var note = app.querySelector(".footer-note");
          if (note) note.insertAdjacentHTML("beforebegin", card); else app.insertAdjacentHTML("beforeend", card);
        } catch (e2) {}
      };
    }
  } catch (e) {}
  try { if (typeof cur !== "undefined" && !cur && typeof render === "function") render(); } catch (e) {}
})();

/* Clark lectures are never sequence-locked (user request): bypass lecLocked for clarkN ids only. */
(function(){
 if(typeof window==="undefined")return;
 function patch(){try{var o=window.lecLocked;if(typeof o==="function"&&!o.__ck){var n=function(l){return /^clark\d+$/.test(l)?false:o(l)};n.__ck=1;window.lecLocked=n}}catch(e){}}
 patch();setTimeout(patch,0);setTimeout(patch,800);
 try{window.addEventListener("load",patch)}catch(e){}
})();
