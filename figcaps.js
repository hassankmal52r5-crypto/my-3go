/* figcaps.js - real bilingual captions for the figure cards that render a fallback line.
   Additive and self-contained: it defines a map keyed by figure key and fills the .figcap of a
   card whose key is in the map. It changes nothing else - no placement, no ordering, no lecture
   data, and no card whose key it does not hold. A card it cannot match keeps the caption it has.
   The app's own CSS already shows .cap-en and hides .cap-ar, and swaps them under .show-ar, so the
   caption is one element with two spans and needs no styling of its own. */
(function(){
  var C = {
  "bio1n_01.webp": {
   "lec": "bio1",
   "en": "All five levels together",
   "ar": "المستويات الخمسة مع بعض"
  },
 "bio1n_02.webp": {
  "en": "The cell",
  "ar": "الخلية",
  "lec": "bio1"
 },
 "bio1n_03.webp": {
  "en": "The nucleus",
  "ar": "النواة",
  "lec": "bio1"
 },
 "bio1n_04.webp": {
  "en": "Chromosome structure",
  "ar": "تركيب الكروموسوم",
  "lec": "bio1"
 },
 "bio1n_05.webp": {
  "en": "DNA folding into a chromosome",
  "ar": "انطواء الـDNA في الكروموسوم",
  "lec": "bio1"
 },
 "bio1n_06.webp": {
  "en": "Mitosis: the two poles",
  "ar": "الانقسام الميتوزي: القطبان",
  "lec": "bio1"
 },
 "bio2n_01.webp": {
  "en": "The electromagnetic spectrum",
  "ar": "الطيف الكهرومغناطيسي",
  "lec": "bio2"
 },
 "bio2n_02.webp": {
  "en": "Cell survival curves",
  "ar": "منحنيات بقاء الخلية",
  "lec": "bio2"
 },
 "bio2n_03.webp": {
  "en": "DNA damage response pathways",
  "ar": "مسارات الاستجابة لتلف الـDNA",
  "lec": "bio2"
 },
 "bio2n_04.webp": {
  "en": "Direct DNA damage",
  "ar": "التلف المباشر للـDNA",
  "lec": "bio2"
 },
 "bio2n_05.webp": {
  "en": "Indirect action of radiation",
  "ar": "التأثير غير المباشر للإشعاع",
  "lec": "bio2"
 },
 "bio2n_06.webp": {
  "en": "Water radiolysis",
  "ar": "تحلل الماء بالإشعاع",
  "lec": "bio2"
 },
 "ct1n_01.webp": {
  "en": "CT scanner room",
  "ar": "غرفة جهاز الـCT",
  "lec": "ct1"
 },
 "ct1n_02.webp": {
  "en": "Superimposition in projection",
  "ar": "تراكب الصور في الإسقاط",
  "lec": "ct1"
 },
 "ct1n_03.webp": {
  "en": "Back-projection reconstruction",
  "ar": "إعادة البناء بالعكس الإسقاطي",
  "lec": "ct1"
 },
 "ct1n_04.webp": {
  "en": "Fan beam and detectors",
  "ar": "الحزمة المروحية والكواشف",
  "lec": "ct1"
 },
 "ct1n_05.webp": {
  "en": "Tomographic blur",
  "ar": "الضبابية الطبقية",
  "lec": "ct1"
 },
 "ct2n_07.webp": {
  "en": "Bone vs soft-tissue kernel",
  "ar": "نواة العظم مقابل الأنسجة الرخوة",
  "lec": "ct2"
 },
 "ct2n_08.webp": {
  "en": "Metal artefact from hip prostheses",
  "ar": "تشوّه معدني من مفاصل الورك",
  "lec": "ct2"
 },
 "ct3n_01.webp": {
  "en": "Slip ring inside the gantry",
  "ar": "الحلقة المنزلقة داخل الجانترى",
  "lec": "ct3"
 }
};

  function fill(pic){
    var im = pic.querySelector('img[data-f]');
    if(!im) return;
    var k = im.getAttribute('data-f');
    var c = C[k];
    if(!c) return;                       /* not ours: leave the card exactly as it is */
    var f = pic.querySelector('.figcap');
    if(!f){
      f = document.createElement('div');
      f.className = 'figcap';
      pic.appendChild(f);
    }
    if(f.getAttribute('data-figcap') === k) return;
    var en = document.createElement('span'); en.className = 'cap-en'; en.textContent = c.en;
    var ar = document.createElement('span'); ar.className = 'cap-ar'; ar.textContent = c.ar;
    f.textContent = '';
    f.appendChild(en);
    f.appendChild(ar);
    f.setAttribute('data-figcap', k);
  }

  function sweep(){
    var pics = document.querySelectorAll('.pic');
    for(var i = 0; i < pics.length; i++){
      try{ fill(pics[i]); }catch(e){}
    }
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sweep);
  else sweep();
  window.addEventListener('load', sweep);
  setTimeout(sweep, 300); setTimeout(sweep, 1200); setTimeout(sweep, 2500);
  /* the app re-renders on every lecture open, so the caption has to be re-applied to the new cards */
  try{
    new MutationObserver(function(){ sweep(); }).observe(document.documentElement, {childList:true, subtree:true});
  }catch(e){}
  window.__figcaps = {map: C, sweep: sweep};
})();
