/* Generated illustrations (Dec 8 update): NP captions. Replaced figures get the generated caption; kept real photos, tables and equations keep the original lecture-slide caption. */
(function(){
var GEN={"np1_7.webp": 1, "np1_9.webp": 1, "np1_16.webp": 1, "np1_21.webp": 1, "np2_6.webp": 1, "np2_11.webp": 1, "np2_23.webp": 1, "np2_33.webp": 1, "np2_35.webp": 1, "np3_22.webp": 1, "np4_6.webp": 1, "np5_8.webp": 1, "np5_16.webp": 1, "np6_2.webp": 1, "np6_6.webp": 1, "np6_7.webp": 1, "np7_16.webp": 1, "np7_38.webp": 1, "np8_6.webp": 1, "np8_19.webp": 1, "np9_8.webp": 1, "np10_4.webp": 1, "np10_7.webp": 1, "np12_3.webp": 1};
function patch(){
 if(typeof window.picsFor!=="function")return;
 if(window.picsFor.__gennp)return;
 var o=window.picsFor;
 var n=function(sid,i){
  if(window.__ownFigs&&window.__ownFigs(sid))return o(sid,i);
  var h=o(sid,i);
  if(typeof h!=="string"||sid.indexOf("np")!==0)return h;
  return h.replace(/<img alt="slide (\d+)" data-f="([^"]+)"><div class="figcap">[^<]*<\/div>/g,function(m,s,f){
   if(!GEN[f])return m;
   return '<img alt="illustration" data-f="'+f+'"><div class="figcap">\u0631\u0633\u0645\u0629 \u062a\u0648\u0636\u064a\u062d\u064a\u0629 \u0645\u062a\u0648\u0644\u062f\u0629 \u00b7 \u0645\u0643\u0627\u0646 \u0635\u0648\u0631\u0629 \u0633\u0644\u0627\u064a\u062f '+s+' \u00b7 \u0627\u0636\u063a\u0637 \u0644\u0644\u062a\u0643\u0628\u064a\u0631</div>';
  });
 };
 n.__gennp=1;window.picsFor=n;
}
patch();setTimeout(patch,0);setTimeout(patch,800);window.addEventListener("load",patch);
})();
