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
   "en": "The same body drawn at each level side by side, with the blocks sized by how much of the body each component accounts for: oxygen and carbon at the atomic level, water at the molecular, extracellular fluid at the cellular, and skeletal muscle at the tissue-system level.",
   "ar": "نفس الجسم مرسوم على كل مستوى جنب بعض، وحجم كل مربع على قدر نصيبه من الجسم: الأكسجين والكربون على المستوى الذري، والمية على الجزيئي، والسائل خارج الخلايا على الخلوي، والعضلات الهيكلية على مستوى الأنسجة."
  },
 "bio1n_02.webp": {
  "en": "The whole cell on one drawing, so the organelles the lecture takes one at a time can be seen together and in proportion.",
  "ar": "الخلية كلها في رسمة واحدة، فالعضيات اللي المحاضرة بتاخدها واحدة واحدة تبان مع بعض وبنسبها.",
  "lec": "bio1"
 },
 "bio1n_03.webp": {
  "en": "The nucleus opened up: a double envelope pierced by pores, and the nucleolus sitting inside chromatin of two different densities.",
  "ar": "النواة مفتوحة: غلاف مزدوج بيخترقه ثقوب، والنوية قاعدة جوه كروماتين بدرجتين مختلفتين.",
  "lec": "bio1"
 },
 "bio1n_04.webp": {
  "en": "One chromosome held together at a single pinch point, with the arms measured from it and the scale bar putting the whole structure against the size of the nucleus.",
  "ar": "كروموسوم واحد متلاصق عند نقطة انضغاط واحدة، والذراعات بتتقاس منها، والمقياس جنبه بيبين حجمه بالنسبة للنواة.",
  "lec": "bio1"
 },
 "bio1n_05.webp": {
  "en": "The same DNA thread drawn through five stages of folding, from the bare double helix to the compact X-shaped chromosome.",
  "ar": "نفس خيط الـDNA مرسوم في خمس مراحل انطواء، من اللولب المزدوج الخالي لغاية الكروموسوم المتكثف على شكل X.",
  "lec": "bio1"
 },
 "bio1n_06.webp": {
  "en": "Two poles pulling at once: one chromatid of each pair is drawn to each pole, so the two daughter sets finish at opposite ends of the cell.",
  "ar": "قطبين بيشدوا في نفس الوقت: كروماتيد واحد من كل زوج بيتسحب لكل قطب، فالمجموعتين الابنتين بيخلصوا في طرفين متقابلين.",
  "lec": "bio1"
 },
 "bio2n_01.webp": {
  "en": "The electromagnetic spectrum laid end to end, with photon energy rising towards the gamma end until one photon alone carries enough to ionise.",
  "ar": "الطيف الكهرمغناطيسي كله جنب بعض، وطاقة الفوتون بتزيد ناحية جاما لغاية ما فوتون واحد يكفي إنه يأيّن.",
  "lec": "bio2"
 },
 "bio2n_02.webp": {
  "en": "Three curves on the same dose axis: survivors falling away, living-but-mutated cells peaking in the middle, and mutated cells still climbing at the top end of the dose.",
  "ar": "تلات منحنيات على نفس محور الجرعة: الخلايا الباقية بتنزل، والخلايا الحية المتحولة بتطلع لقمة في النص، والخلايا المتحولة لسه بتطلع عند آخر الجرعة.",
  "lec": "bio2"
 },
 "bio2n_03.webp": {
  "en": "The fork after DNA damage: one branch ends in mitotic cell death, the other runs through cellular transformation to genetic damage or malignant change, and only that last branch reaches cancer.",
  "ar": "التفرع بعد تضرر الـDNA: فرع بينتهي بموت الخلية الفتيلي، والتاني بيعدي بالتحول الخلوي لضرر جيني أو تحول خبيث، والفرع الأخير بس هو اللي بيوصل للسرطان.",
  "lec": "bio2"
 },
 "bio2n_04.webp": {
  "en": "The photon hits the helix itself, and what it leaves is either a single-strand break the cell can usually repair or a double-strand break at the same level, which it often cannot.",
  "ar": "الفوتون بيضرب اللولب نفسه، واللي بيسيبه إما كسر في شريط واحد والخلية بتصلحه عادة، أو كسر في الشريطين عند نفس المستوى وده كتير بيموت الخلية.",
  "lec": "bio2"
 },
 "bio2n_05.webp": {
  "en": "The photon is stopped by water and not by the DNA, and the radicals that split leaves travel to the helix and damage it away from where the energy landed.",
  "ar": "الفوتون بيتوقف عند المية مش عند الـDNA، والشقائق الحرة اللي بيسيبها التفكك بتوصل للولب وتضره بعيد عن مكان ترسيب الطاقة.",
  "lec": "bio2"
 },
 "bio2n_06.webp": {
  "en": "Water radiolysis: the split water leaves the peroxide and radical products that go on to damage the helix.",
  "ar": "تفكك المية بالإشعاع: الماء اللي اتكسر بيسيب نواتج فوق أكسيد وشقائق حرة هي اللي بتضرب اللولب بعد كده.",
  "lec": "bio2"
 },
 "ct1n_01.webp": {
  "en": "A CT suite as the patient meets it: the gantry ring, the couch that carries them through it, and the trolley and drip stand beside the couch.",
  "ar": "غرفة الأشعة المقطعية زي ما المريض بيشوفها: حلقة الجهاز، والسرير اللي بيدخله جواها، والعربة وحامل المحلول جنب السرير.",
  "lec": "ct1"
 },
 "ct1n_02.webp": {
  "en": "Three objects lying at different depths land on the receptor as one merged shadow, so the tumour in the middle is lost among what lies in front of it and behind it.",
  "ar": "تلات أجسام على أعماق مختلفة بتطلع على المستقبل ظل واحد مدموج، فالورم اللي في النص بيضيع وسط اللي قدامه واللي وراه.",
  "lec": "ct1"
 },
 "ct1n_03.webp": {
  "en": "Rays reach the same slice from many directions and each direction is measured on its own at the far side, so the image is computed from all of them and not from a single projection.",
  "ar": "الأشعة بتوصل للشريحة نفسها من اتجاهات كتير، وكل اتجاه بيتقاس لوحده في الناحية التانية، فالصورة بتتحسب من كل الاتجاهات دي مش من مسقط واحد.",
  "lec": "ct1"
 },
 "ct1n_04.webp": {
  "en": "A fan beam leaves the tube, crosses the patient and is measured on the far side by the detector bank; the readings taken round the patient are what the reconstruction is built from.",
  "ar": "حزمة مروحية بتخرج من الأنبوب وتعدي على المريض وتتقاس في الناحية التانية على صف الكواشف، والقراءات اللي بتتأخد حوالين المريض هي اللي بيتعمل منها إعادة بناء الصورة.",
  "lec": "ct1"
 },
 "ct1n_05.webp": {
  "en": "Tube and film swing in opposite directions about the fulcrum, so one plane stays sharp while everything above it and below it blurs away.",
  "ar": "الأنبوب والفيلم بيتحركوا في اتجاهين متعاكسين حوالين نقطة الارتكاز، فمستوى واحد بيفضل حاد والباقي فوقه وتحته بيتضبب.",
  "lec": "ct1"
 },
 "ct2n_07.webp": {
  "en": "The same axial slice reconstructed twice, once with the bone kernel and once with the soft tissue kernel: one keeps the bony edges crisp and the grain visible, the other trades the grain for smoothness.",
  "ar": "نفس الشريحة المقطعية متعمولة مرتين، مرة بنواة العظم ومرة بنواة الأنسجة الرخوة: واحدة بتحافظ على حواف العظام حادة والحبيبات باينة، والتانية بتقلل الحبيبات وتنعّم الصورة.",
  "lec": "ct2"
 },
 "ct2n_08.webp": {
  "en": "Bilateral hip prostheses in a coronal reconstruction: dense streaks and bands radiate from both implants and bury the soft tissue between them.",
  "ar": "مفصلين صناعيين في الحوض في مقطع كورونال: خطوط داكنة وحزم بتشع من الاتنين وتغطي الأنسجة اللي بينهم.",
  "lec": "ct2"
 },
 "ct3n_01.webp": {
  "en": "Inside the gantry: the concentric conductive tracks of the slip ring with the brush block riding on them, which is how power reaches the rotating frame with no cable to wind up.",
  "ar": "جوه الجانتري: حلقات السليبرينج المعدنية المتوازية والفرش اللي بيجري عليها، وده اللي بيوصل الكهربا للإطار الداير من غير كابل يتلوي.",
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
