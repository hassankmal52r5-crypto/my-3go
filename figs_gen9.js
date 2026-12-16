/* Generated illustrations (Dec 8 update): CT placement maps + picsFor wrapper.
   Replaced figures get the generated caption; kept real photos/radiographs keep the original lecture-slide caption. */
(function(){
var SLIDES={"ct1n_01.webp":4,"ct1n_02.webp":8,"ct1n_03.webp":10,"ct1n_04.webp":16,"ct1n_05.webp":22,"ct1n_06.webp":31,"ct1n_07.webp":41,"ct2n_01.webp":5,"ct2n_02.webp":5,"ct2n_03.webp":7,"ct2n_04.webp":22,"ct2n_05.webp":26,"ct2n_06.webp":28,"ct2n_07.webp":41,"ct2n_08.webp":46,"ct3n_01.webp":12,"ct3n_02.webp":22,"ct3n_03.webp":24,"ct3n_04.webp":24,"ct3n_05.webp":25,"ct3n_06.webp":31,"ct3n_07.webp":35,"ct3n_08.webp":35};
var GEN={"ct1n_02.webp":1,"ct1n_03.webp":1,"ct1n_04.webp":1,"ct1n_05.webp":1,"ct1n_06.webp":1,"ct1n_07.webp":1,"ct2n_01.webp":1,"ct2n_02.webp":1,"ct2n_03.webp":1,"ct2n_04.webp":1,"ct2n_06.webp":1,"ct3n_02.webp":1,"ct3n_03.webp":1,"ct3n_04.webp":1,"ct3n_05.webp":1,"ct3n_06.webp":1,"ct3n_07.webp":1,"ct3n_08.webp":1};
var CTMAPS={"ct1":{"0":["ct1n_01.webp"],"1":["ct1n_02.webp"],"2":["ct1n_03.webp"],"3":["ct1n_04.webp"],"9":["ct1n_05.webp"],"11":["ct1n_06.webp"],"18":["ct1n_07.webp"]},"ct2":{"0":["ct2n_01.webp"],"1":["ct2n_03.webp"],"2":["ct2n_02.webp"],"13":["ct2n_04.webp"],"16":["ct2n_05.webp","ct2n_06.webp"],"18":["ct2n_07.webp"],"21":["ct2n_08.webp"]},"ct3":{"6":["ct3n_01.webp"],"13":["ct3n_02.webp"],"14":["ct3n_04.webp","ct3n_05.webp"],"16":["ct3n_06.webp"],"18":["ct3n_03.webp","ct3n_07.webp"],"19":["ct3n_08.webp"]}};
function picHtml(f){
 var s=SLIDES[f]||0;
 var cap=GEN[f]?("Generated diagram · stands in for slide "+s):("Slide image · slide "+s);
 return '<div class="pic" onclick="openPic(\''+f+'\')"><button class="vexp" type="button">⤢ Zoom</button><img alt="illustration" data-f="'+f+'"><div class="figcap">'+cap+' · tap to zoom</div></div>';
}
function patch(){
 if(typeof window.picsFor!=="function")return;
 if(window.picsFor.__genct)return;
 var o=window.picsFor;
 var n=function(sid,i){
  if(window.__ownFigs&&window.__ownFigs(sid))return o(sid,i);
  var m=CTMAPS[sid];
  if(m){
   var fs=m[i]||[],h="";
   fs.forEach(function(f){h+=picHtml(f)});
   return h;
  }
  return o(sid,i);
 };
 n.__genct=1;window.picsFor=n;
}
patch();setTimeout(patch,0);setTimeout(patch,800);window.addEventListener("load",patch);
try{if(typeof hydrate==="function")hydrate()}catch(e){}
})();
