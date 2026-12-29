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
  "ar": "انطواء الـالحمض النووي في الكروموسوم",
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
  "ar": "مسارات الاستجابة لتلف الـالحمض النووي",
  "lec": "bio2"
 },
 "bio2n_04.webp": {
  "en": "Direct DNA damage",
  "ar": "التلف المباشر للـالحمض النووي",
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
  "ar": "غرفة جهاز الـسي تي",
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
    /* Hassan 2026-12-29: the caption is the figure's name, English only, even with the
       Arabic switch on - so no Arabic span is written at all. */
    var en = document.createElement('span'); en.className = 'cap-en'; en.textContent = c.en;
    f.textContent = '';
    f.appendChild(en);
    f.setAttribute('data-figcap', k);
  }

  /* Hassan 2026-12-29: no long caption under an image/diagram/table - only its name,
     and no added explanation with the Arabic text unless the slide itself explained it.
     Applied at render so lecture data, placement, labels and table data stay untouched:
     a caption keeps its first sentence (the name), a longer one is cut at its first
     clause, zoom hints go, and "Drawn diagram:" description paragraphs are removed.
     A numbered legend (1 ... 2 ... 3 ...) is labels, not prose, and stays whole. */
  function shortName(t){
    t = String(t || '').replace(/\s+/g, ' ').trim();
    t = t.replace(/\s*·\s*(tap to zoom|اضغط للتكبير|تكبير)\s*$/i, '').trim();
    if(/^1[\s\u00a0]/.test(t) && (t.match(/\d+/g) || []).length >= 5) return t;
    var parts = t.split(/(?<=[.!؟])\s+/);
    if(parts.length > 1 && parts[0].split(' ').length >= 2 && !/\b(vs|e\.g|i\.e|fig|no)\.$/i.test(parts[0])) t = parts[0];
    if(t.split(' ').length > 10){
      var m = t.match(/^(.{12,}?)[,;:،—–-]\s/);
      if(m && m[1].split(' ').length >= 3) t = m[1];
    }
    return t.replace(/[.\s]+$/, '').trim();
  }
  function trimEl(el){
    if(!el || el.children.length) return;
    var t = el.textContent, s = shortName(t);
    if(s && s !== t.trim()) el.textContent = s;
  }
  /* Hassan 2026-12-29 (later the same day): a figure/table/diagram name stays English
     only, never Arabic, even when the Arabic switch is ON. The switch translates prose;
     a name is not prose. Enforced here at render, for every caption shape the app draws:
       - cap-en/cap-ar pairs: the Arabic span is removed, the English name stays;
       - a plain Arabic figcap (the Arabic block's own caption): replaced by the English
         name of the same figure - the matching English figcap in the same section, in
         order - or, failing that, the map name for its figure key, a Slide/Table name
         from its number, its Latin words, or the section's English title;
       - table captions (.tblcap): "Table from slide N", English in both states.
     Short-name rule above still applies. Idempotent: a converted caption is marked. */
  var AR_RE = /[\u0600-\u06FF]/;
  var stats = {capArRemoved: 0, arabicCapsReplaced: 0, tableCaps: 0, titlesFixed: 0};
  function englishNameFor(cap, arIndexInSec, skipCounterpart){
    var t0 = String(cap.textContent || '');
    var num0 = (t0.match(/\d+/) || [])[0];
    if(/رسمة توضيحية متولدة/.test(t0)) return num0 ? 'Generated diagram · Slide ' + num0 : 'Generated diagram';
    if(/^\s*جدول من سلايد/.test(t0)) return num0 ? 'Table from slide ' + num0 : 'Table';
    if(/^\s*(صورة\s*)?سلايد\s*\d+/.test(t0)) return 'Slide ' + num0;
    var sec = cap.closest ? cap.closest('.sec') : null;
    if(sec && !skipCounterpart){
      var enCaps = [];
      var all = sec.querySelectorAll('.figcap');
      for(var i = 0; i < all.length; i++){
        if(all[i] === cap) continue;
        var enSpan = all[i].querySelector('.cap-en');
        var t = enSpan ? enSpan.textContent : all[i].textContent;
        t = String(t || '').replace(/\s+/g, ' ').trim();
        if(t && !AR_RE.test(t)) enCaps.push(t);
      }
      if(enCaps.length){
        var pick = enCaps[Math.min(arIndexInSec, enCaps.length - 1)];
        if(pick) return shortName(pick);
      }
    }
    var pic = cap.closest ? cap.closest('.pic,.svgfig,.viewer,.tblcard') : null;
    var im = pic ? pic.querySelector('img[data-f]') : null;
    var key = im ? im.getAttribute('data-f') : null;
    if(key && C[key] && C[key].en) return shortName(C[key].en);
    var num = num0;
    var latin = (t0.match(/[A-Za-z][A-Za-z0-9'’\-]*(?:\s+[A-Za-z][A-Za-z0-9'’\-]*){1,}/) || [])[0];
    if(latin) return shortName(latin);
    if(sec){
      var h = sec.querySelector('.sechead h3');
      if(h && h.textContent.trim() && !AR_RE.test(h.textContent)) return shortName(h.textContent);
    }
    if(/جدول/.test(t0)) return num ? 'Table from slide ' + num : 'Table';
    if(/رسمة|مخطط/.test(t0)) return num ? 'Generated diagram · Slide ' + num : 'Generated diagram';
    if(/سلايد|صورة/.test(t0)) return num ? 'Slide ' + num : 'Slide image';
    if(key) return shortName(key.replace(/\.[a-z]+$/i, '').replace(/[_-]+/g, ' '));
    return 'Figure';
  }
  function trimCaps(){
    var caps = Array.prototype.slice.call(document.querySelectorAll('.figcap'));
    /* index of each plain-Arabic caption among its section's plain-Arabic captions,
       taken before any mutation, so it can claim its English counterpart in order */
    var arIdx = new Map(), perSec = new Map();
    caps.forEach(function(cap){
      if(cap.querySelector('.cap-en')) return;
      if(!AR_RE.test(cap.textContent || '')) return;
      var sec = cap.closest ? cap.closest('.sec') : null;
      var n = perSec.get(sec) || 0;
      arIdx.set(cap, n); perSec.set(sec, n + 1);
    });
    caps.forEach(function(cap){
      var arSpans = cap.querySelectorAll('.cap-ar');
      for(var j = 0; j < arSpans.length; j++){ arSpans[j].remove(); stats.capArRemoved++; }
      var enSpans = cap.querySelectorAll('.cap-en');
      if(enSpans.length){
        for(var e = 0; e < enSpans.length; e++) trimEl(enSpans[e]);
        if(AR_RE.test(cap.textContent || '') && !cap.getAttribute('data-cap-en')){
          /* Arabic text nodes beside English spans (a legend): drop the Arabic nodes,
             the English entries are the name/labels and stay whole */
          var walker = document.createTreeWalker(cap, NodeFilter.SHOW_TEXT);
          var drop = [];
          while(walker.nextNode()){
            var node = walker.currentNode;
            if(AR_RE.test(node.nodeValue) && !(node.parentElement && node.parentElement.closest('.cap-en'))) drop.push(node);
          }
          drop.forEach(function(node){ node.nodeValue = node.nodeValue.replace(/[\u0600-\u06FF]+/g, '').replace(/\s+/g, ' '); });
          cap.setAttribute('data-cap-en', '1'); stats.arabicCapsReplaced++;
        }
        return;
      }
      if(AR_RE.test(cap.textContent || '')){
        var name = englishNameFor(cap, arIdx.get(cap) || 0);
        cap.textContent = '';
        cap.removeAttribute('dir');
        cap.style.direction = 'ltr';
        var span = document.createElement('span');
        span.className = 'cap-en'; span.textContent = name;
        cap.appendChild(span);
        cap.setAttribute('data-cap-en', '1');
        stats.arabicCapsReplaced++;
      } else trimEl(cap);
    });
    var tbl = document.querySelectorAll('.tblcap');
    for(var k = 0; k < tbl.length; k++){
      if(tbl[k].getAttribute('data-cap-en')) continue;
      var num = (String(tbl[k].textContent || '').match(/\d+/) || [])[0];
      tbl[k].textContent = num ? 'Table from slide ' + num : 'Table';
      tbl[k].setAttribute('data-cap-en', '1');
      stats.tableCaps++;
    }
    var ttls = document.querySelectorAll('.tblttl');
    for(var u = 0; u < ttls.length; u++){
      if(AR_RE.test(ttls[u].textContent || '') && !ttls[u].getAttribute('data-cap-en')){
        var tnum = (String(ttls[u].textContent || '').match(/[0-9][0-9\-]*/) || [])[0];
        var latinT = (String(ttls[u].textContent || '').match(/[A-Za-z][A-Za-z0-9'’\-]*(?:\s+[A-Za-z][A-Za-z0-9'’\-]*){1,}/) || [])[0];
        ttls[u].textContent = latinT ? shortName(latinT) : (tnum ? 'Table ' + tnum : 'Table');
        ttls[u].setAttribute('data-cap-en', '1');
        stats.tableCaps++;
      }
    }
    var titles = document.querySelectorAll('.vtitle');
    for(var v = 0; v < titles.length; v++){
      if(AR_RE.test(titles[v].textContent || '') && !titles[v].getAttribute('data-cap-en')){
        titles[v].textContent = englishNameFor(titles[v], 0, true);
        titles[v].setAttribute('data-cap-en', '1');
        stats.titlesFixed++;
      }
    }
    var ps = document.querySelectorAll('p');
    for(var n = 0; n < ps.length; n++){
      if(/^\s*Drawn diagram\s*:/.test(ps[n].textContent)) ps[n].remove();
    }
  }

  function sweep(){
    var pics = document.querySelectorAll('.pic');
    for(var i = 0; i < pics.length; i++){
      try{ fill(pics[i]); }catch(e){}
    }
    try{ trimCaps(); }catch(e){}
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sweep);
  else sweep();
  window.addEventListener('load', sweep);
  setTimeout(sweep, 300); setTimeout(sweep, 1200); setTimeout(sweep, 2500);
  /* the app re-renders on every lecture open, so the caption has to be re-applied to the new cards */
  try{
    new MutationObserver(function(){ sweep(); }).observe(document.documentElement, {childList:true, subtree:true});
  }catch(e){}
  window.__figcaps = {map: C, sweep: sweep, stats: stats};
})();
