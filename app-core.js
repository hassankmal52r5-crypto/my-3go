/* my-3go core: the app's own code, extracted from index.html unchanged, in the same place in
   the load order. Nothing in it was rewritten: the same closures, the same globals, the same
   order it ran in before. It is a classic script, not deferred, so it still runs exactly where
   the inline block it came from ran. */

window.__PLAN_OFF=true; /* no study plan in this app any more */
const LECTURES = {}; /* filled from lec/manifest.js at boot, below. A hand-written copy stood here
   and drifted from the manifest (bio carried 3 titles against 5, mri none against 2), so the list
   is the manifest's alone now: one source, read once. */
const DATA = {}; /* filled from lec/*.js by lec/apply.js, listed by lec/manifest.js */
/* Labels only. The lecture titles are the manifest's: one source, read at boot into this same
   object. A second hand-written copy here drifted (bio 3 titles against 5, mri none against 2). */
const SUBJECTS = {"ct": {"name": "Basic CT Radiography", "short": "CT", "titles": []}, "bio": {"name": "Radiobiology", "short": "Radio", "titles": []}, "np": {"name": "Nuclear Medicine Physics", "short": "NM", "titles": []}, "photo": {"name": "Radiographic Photography", "short": "Photo", "titles": []}, "tech": {"name": "Radiographic Technique II", "short": "Tech", "titles": []}};
/* Subject titles and lecture counts come from lec/manifest.js, which is fetched fresh on every
   open: a lecture added to that list shows up without rebuilding or reloading this page. */
window.__SUBJORDER=[];
function applyManifest(m){
 if(!m||!m.subjects)return false;
 window.__SUBJORDER=m.subjects.map(function(s){return s.key});
 for(var i=0;i<m.subjects.length;i++){var s=m.subjects[i];
  if(!SUBJECTS[s.key])SUBJECTS[s.key]={name:s.name,short:s.short,titles:[]};
  SUBJECTS[s.key].name=s.name;SUBJECTS[s.key].short=s.short;}
 /* The lecture list is the manifest's own lecture entries, in their order, and nothing else. The
    subjects[].titles array was a second hand-typed copy of the same list and it drifted: photo
    carried 13 titles for 12 lectures, so every card from the fifth on showed the title of the one
    before it and its count belonged to another lecture. One list, read once, cannot disagree with
    itself. */
 var LS=m.lectures||[],BY={};
 for(var q=0;q<m.subjects.length;q++)LECTURES[m.subjects[q].key]=[];
 for(var q2=0;q2<LS.length;q2++){var Lq=LS[q2];if(!Lq||!Lq.subj)continue;if(!LECTURES[Lq.subj])LECTURES[Lq.subj]=[];
  LECTURES[Lq.subj].push(String(Lq.title||Lq.id).trim()||Lq.id);}
 for(var q3=0;q3<m.subjects.length;q3++)SUBJECTS[m.subjects[q3].key].titles=LECTURES[m.subjects[q3].key].slice();
 /* A subject the page knows but the manifest does not still gets a list, empty: without it the plan
    screen reads LECTURES[k].length on a key that no longer has a hand-written copy to fall back on. */
 Object.keys(SUBJECTS).forEach(function(k){if(!LECTURES[k])LECTURES[k]=[]});
 function fill(n){var a=[],i=0;for(;i<(n||0);i++)a.push({});return a}
 for(var k=0;k<m.subjects.length;k++)BY[m.subjects[k].key]=m.subjects[k];
 for(var j=0;j<LS.length;j++){var x=LS[j];if(DATA[x.id])continue;var sj=BY[x.subj]||{};
  DATA[x.id]={lec:"Lecture "+x.num+" - "+(x.title||""),name:sj.name||"",short:sj.short||"",slides:x.slides||0,
   sections:[],flash:[],quiz:fill(x.quiz),recall:fill(x.recall),lazy:1};}
 return true;}
/* Subject keys in the order the manifest lists them, so a subject added on the site shows up here
   without a new build. Any key the page knows but the manifest does not is kept at the end. */
/* One drawn icon per subject, the way his faculty app does it: the card says what the subject is
   before you read the name. Keys match the subject keys, and a new subject falls back to cards. */
const SUBJ_ICON={ct:"lab",bio:"heat",np:"bolt",photo:"zoom",tech:"timer",mri:"target",inst:"gear"};
function subjKeys(){var o=(window.__SUBJORDER||[]).filter(function(k){return SUBJECTS[k]});
 Object.keys(SUBJECTS).forEach(function(k){if(o.indexOf(k)<0)o.push(k)});return o;}
/* The page ships a bundled manifest so the first paint is right offline. This refetches the live one
   on every open and redraws: a lecture or a whole subject added to the site appears without a new
   APK, and the subject cards never come from a stale bundle. */
window.manifestRefresh=function(){
 return fetch('lec/manifest.js?r='+Date.now(),{cache:'no-store'})
  .then(function(r){return r&&r.ok?r.text():''})
  .then(function(t){if(!t)return false;try{new Function(t)()}catch(e){return false}
   if(!applyManifest(window.__LEC_MANIFEST))return false;
   try{if(typeof render==='function')render()}catch(e){}
   return true}).catch(function(){return false});
};
try{applyManifest(window.__LEC_MANIFEST)}catch(e){}
setTimeout(function(){try{window.manifestRefresh()}catch(e){}},700);

/* Merge one lecture into DATA the moment its file lands. Called by the page's downloader for every
   file and by lec/loader.js for the whole set, so a file that arrives after the app has painted is
   still used, and the lecture it belongs to is redrawn at once. Without this, a lecture whose file
   landed late stayed on the "loading" card for good, because DATA was filled once and never again. */
window.__lecOne=function(L){
 try{
  var p=window.__LECQ&&L&&window.__LECQ[L.id];if(!p)return false;
  if(!p.sections)p.sections=[];if(!p.flash)p.flash=[];if(!p.quiz)p.quiz=[];if(!p.recall)p.recall=[];
  if(p.slides===undefined)p.slides=0;
  DATA[L.id]=p;
  try{delete NCACHE[L.id]}catch(e){}
  try{if(typeof cur!=="undefined"&&cur===L.id&&typeof render==="function")render()}catch(e){}
  return true;
 }catch(e){return false}
};
/* The refresh button on the "loading" card fetches that one lecture instead of only repainting. */
window.lecRetry=function(lid){
 var ls=(window.__LEC_MANIFEST&&window.__LEC_MANIFEST.lectures)||[],L=null,i=0;
 for(;i<ls.length;i++){if(ls[i].id===lid){L=ls[i];break}}
 if(!L)return;
 var box=document.getElementById("lecmsg");if(box)box.textContent="بجيب المحاضرة…";
 fetch(L.file+"?v="+L.h+"&r="+Date.now(),{cache:"no-cache"}).then(function(r){return r&&r.ok?r.text():""})
  .then(function(t){if(t){try{new Function(t)()}catch(e){}}if(window.__lecOne)window.__lecOne(L);try{render()}catch(e){}})
  .catch(function(){try{render()}catch(e){}});
};
const GLOS = {"tomography": ["تصوير مقطعي", "Imaging by slices or cross-sections."], "cross-section": ["مقطع عرضي", "A slice view through a structure."], "transverse": ["مستعرض", "Across the long axis of the body."], "axial": ["محوري", "Along or around an axis."], "computed tomography": ["التصوير المقطعي المحوسب", "CT: computer-made cross-sectional x-ray images."], "x-ray": ["أشعة سينية", "Ionizing radiation used for imaging."], "projection": ["إسقاط", "Transmission measurement from one direction."], "reconstruction": ["إعادة بناء", "Mathematical rebuilding of the image from projections."], "superimposition": ["تراكب", "Structures overlapping on the image."], "radiography": ["التصوير الإشعاعي", "Plain x-ray imaging."], "homogenous": ["متجانس", "Of the same composition throughout."], "thickness": ["سماكة", "How thick an object is."], "sensitivity": ["حساسية", "Ability to show small differences."], "contrast": ["تباين", "Difference in density or brightness between tissues."], "tomographic": ["مقطعي", "Related to tomography."], "fulcrum": ["نقطة ارتكاز", "Pivot point of the tomographic motion."], "pivot": ["محور ارتكاز", "The fixed turning point."], "objective plane": ["المستوى الهدفي", "The plane kept sharp in conventional tomography."], "image receptor": ["مستقبل الصورة", "The film or detector receiving the image."], "blurring": ["تطميس", "Spreading of image detail outside the focal plane."], "trajectory": ["مسار", "Path of tube movement."], "linear": ["خطي", "Straight-line movement."], "elliptical": ["إهليجي", "Oval path."], "circular": ["دائري", "Ring-shaped."], "spiral": ["حلزوني", "Spiral path."], "hypocycloidal": ["تحت دائري", "A complex curved tube path."], "gantry": ["الحامل / الجانتري", "The frame holding tube and detectors."], "detector": ["كاشف", "Device measuring the x-rays after the body."], "detector array": ["مجموعة الكواشف", "Row of detectors."], "data acquisition system": ["نظام تجميع البيانات", "DAS: collects and digitizes detector signals."], "filtration": ["فلترة", "Removing weak x-rays from the beam."], "fan beam": ["حزمة مروحية", "Fan-shaped x-ray beam."], "scanner": ["جهاز المسح", "The CT machine."], "modality": ["تقنية تصوير", "An imaging method."], "digital": ["رقمي", "Computer-processed."], "mri": ["رنين مغناطيسي", "Magnetic resonance imaging."], "soft tissue": ["نسيج رخو", "Non-bony tissue."], "contrast media": ["مادة تباين", "Dye given to improve image contrast."], "nobel prize": ["جائزة نوبل", "Awarded 1979 to Hounsfield and Cormack."], "engineer": ["مهندس", ""], "physicist": ["فيزيائي", ""], "cell": ["خلية", "Basic unit of the body."], "trillion": ["تريليون", "A million million."], "tissue": ["نسيج", "Group of similar cells with a common function."], "histology": ["علم الأنسجة", "The study of tissues."], "epithelial": ["ظهاري", "Tissue covering and lining surfaces."], "epithelium": ["ظهارة", "The epithelial tissue layer."], "connective tissue": ["نسيج ضام", "Supporting and connecting tissue."], "muscle tissue": ["نسيج عضلي", "Tissue for movement."], "nervous tissue": ["نسيج عصبي", "Tissue of brain, cord and nerves."], "cavity": ["تجويف", "A hollow space in the body."], "duct": ["قناة", "A tube carrying secretions."], "blood vessel": ["وعاء دموي", "Artery, vein or capillary."], "protection": ["حماية", ""], "microbial": ["ميكروبي", "Related to microbes."], "invasion": ["غزو", "Entry and spread of microbes."], "receptor": ["مستقبل", "Structure responding to stimuli."], "stimulus": ["مؤثر", "Something that triggers a response."], "secrete": ["يفرز", "To produce and release a substance."], "reabsorb": ["يعيد امتصاص", "To take back in."], "serous fluid": ["سائل مصلي", "Watery lubricating fluid."], "lubricate": ["يزلّق", "To reduce friction."], "simple": ["بسيط", "One cell layer."], "stratified": ["مطبق", "Many cell layers."], "layer": ["طبقة", ""], "abundant": ["وفير", "Present in large amounts."], "tendon": ["وتر", "Connects muscle to bone."], "ligament": ["رباط", "Connects bone to bone."], "cushion": ["يدعم ويحمي", "To protect from impact."], "insulate": ["يعزل", "To reduce heat loss."], "fat": ["دهون", "Adipose tissue."], "transport": ["نقل", "Moving substances around the body."], "areolar": ["هالي", "Loose connective tissue type."], "adipose": ["دهني", "Fat-storing loose connective tissue."], "reticular": ["شبكي", "Net-like loose connective tissue."], "dense": ["كثيف", "Tightly packed connective tissue."], "regular": ["منتظم", "Parallel-fiber dense tissue."], "irregular": ["غير منتظم", "Random-fiber dense tissue."], "elastic": ["مرن", "Stretchable tissue."], "cartilage": ["غضروف", "Firm supporting tissue."], "hyaline": ["زجاجي", "Glassy cartilage type."], "fibrocartilage": ["غضروف ليفي", "Tough cartilage type."], "bone": ["عظم", "Hard supporting tissue."], "compact bone": ["عظم متراص", "Dense bone."], "spongy bone": ["عظم إسفنجي", "Porous bone."], "blood": ["دم", "Fluid connective tissue."], "skeletal muscle": ["عضلة هيكلية", "Voluntary striated muscle of the skeleton."], "cardiac muscle": ["عضلة قلبية", "Heart muscle."], "smooth muscle": ["عضلة ملساء", "Involuntary nonstriated muscle."], "movement": ["حركة", ""], "locomotion": ["تنقل", "Moving from place to place."], "posture": ["وضعية الجسم", "Body position."], "facial expression": ["تعبير وجه", ""], "striated": ["مخطط", "Banded appearance."], "bifurcated": ["متفرع", "Split into branches."], "intercalated discs": ["أقراص مقحمة", "Junctions between cardiac cells."], "nucleus": ["نواة", "Cell control centre."], "nuclei": ["أنوية", "Plural of nucleus."], "myocardium": ["عضلة القلب / الميوكارديوم", "Heart wall muscle."], "fusiform": ["مغزلي", "Spindle-shaped."], "nonstriated": ["غير مخطط", "Without bands."], "hollow organ": ["عضو مجوف", "Organ with a cavity inside."], "bladder": ["مثانة", ""], "uterus": ["رحم", ""], "involuntary": ["لا إرادي", "Not under conscious control."], "voluntary": ["إرادي", "Under conscious control."], "neuron": ["عصبون", "Nerve cell conducting electrical activity."], "neuroglia": ["خلايا دبقية", "Support cells of nervous tissue."], "brain": ["مخ", ""], "spinal cord": ["حبل شوكي", ""], "nerve": ["عصب", ""], "nerve impulse": ["نبضة عصبية", "Electrical signal in nerves."], "dendrite": ["تفرع شجيري", "Neuron branch receiving signals."], "axon": ["محور عصبي", "Long fibre carrying impulses away."], "hypertrophy": ["تضخم", "Increase in cell size."], "hyperplasia": ["تزايد خلوي", "Increase in cell number."], "neoplasia": ["ورم / نمو ورمي", "Out-of-control growth forming a tumor."], "atrophy": ["ضمور", "Shrinkage of tissue."], "tumor": ["ورم", "Abnormal growth."], "aging": ["شيخوخة", ""], "eukaryotic": ["حقيقي النواة", "Cell with a nucleus."], "prokaryotic": ["أولي النواة", "Cell without a nucleus."], "unicellular": ["وحيد الخلية", "Made of one cell."], "multicellular": ["متعدد الخلايا", "Made of many cells."], "organelle": ["عضية", "A small structure inside the cell."], "membrane-bound": ["محاط بغشاء", "Surrounded by a membrane."], "dna": ["حمض نووي DNA", "Genetic material."], "rna": ["حمض نووي RNA", ""], "linear dna": ["DNA خطي", "Straight-strand DNA."], "chromatin": ["كروماتين", "DNA with proteins."], "ribosome": ["ريبوسوم", "Protein-making particle."], "cytoskeleton": ["هيكل خلوي", "Internal cell scaffold."], "binary fission": ["انشطار ثنائي", "Simple cell splitting."], "mitosis": ["انقسام ميتوزي", "Equal cell division."], "meiosis": ["انقسام ميوزي", "Sex-cell division."], "asexual": ["لا جنسي", "Without sexual reproduction."], "sexual": ["جنسي", "With sexual reproduction."], "capsule": ["محفظة", "Outer layer of a prokaryotic cell."], "cell wall": ["جدار خلوي", "Rigid layer outside the membrane."], "nucleoid": ["منطقة النواة", "DNA region in prokaryotes."], "cytoplasm": ["سيتوبلازم", "Fluid inside the cell."], "mitochondrion": ["ميتوكوندريا", "Energy organelle."], "golgi complex": ["جهاز جولجي", "Packaging organelle."], "endoplasmic reticulum": ["شبكة إندوبلازمية", "Membrane network in the cell."], "flagellum": ["سوط", "Tail for cell movement."], "peptidoglycan": ["ببتيدوجلايكان", "Cell wall material of bacteria."], "epidemiology": ["وبائيات", "Study of disease distribution."], "deterministic effect": ["تأثير حتمي", "Dose-threshold radiation effect."], "stochastic effect": ["تأثير احتمالي", "Chance-based radiation effect."], "irradiation": ["تشعيع", "Exposure to radiation."], "radiobiology": ["علم الأحياء الإشعاعي", "Biology of radiation effects."], "ionizing radiation": ["إشعاع مؤين", "Radiation that removes electrons."]};
const SVGS = {"svg_timeline": "<svg viewBox=\"0 0 560 190\" xmlns=\"http://www.w3.org/2000/svg\" font-family=\"inherit\">\n<defs><linearGradient id=\"tlg\" x1=\"0\" x2=\"1\"><stop offset=\"0\" stop-color=\"#2563eb\"/><stop offset=\"1\" stop-color=\"#7c3aed\"/></linearGradient></defs>\n<line x1=\"30\" y1=\"120\" x2=\"530\" y2=\"120\" stroke=\"url(#tlg)\" stroke-width=\"4\" stroke-linecap=\"round\"/>\n<g font-size=\"12\" fill=\"#1e1b4b\">\n<circle cx=\"70\" cy=\"120\" r=\"8\" fill=\"#2563eb\"/><text x=\"70\" y=\"100\" text-anchor=\"middle\" font-weight=\"800\">1963</text><text x=\"70\" y=\"145\" text-anchor=\"middle\">Cormack:</text><text x=\"70\" y=\"160\" text-anchor=\"middle\">reconstruction</text><text x=\"70\" y=\"174\" text-anchor=\"middle\">mathematics</text>\n<circle cx=\"220\" cy=\"120\" r=\"8\" fill=\"#4f46e5\"/><text x=\"220\" y=\"100\" text-anchor=\"middle\" font-weight=\"800\">1971</text><text x=\"220\" y=\"145\" text-anchor=\"middle\">Hounsfield (EMI):</text><text x=\"220\" y=\"160\" text-anchor=\"middle\">first clinical scanner,</text><text x=\"220\" y=\"174\" text-anchor=\"middle\">Atkinson-Morley</text>\n<circle cx=\"360\" cy=\"120\" r=\"8\" fill=\"#6d28d9\"/><text x=\"360\" y=\"100\" text-anchor=\"middle\" font-weight=\"800\">1972</text><text x=\"360\" y=\"145\" text-anchor=\"middle\">first scanner</text><text x=\"360\" y=\"160\" text-anchor=\"middle\">demonstrated using</text><text x=\"360\" y=\"174\" text-anchor=\"middle\">Cormack's maths</text>\n<circle cx=\"490\" cy=\"120\" r=\"8\" fill=\"#7c3aed\"/><text x=\"490\" y=\"100\" text-anchor=\"middle\" font-weight=\"800\">1979</text><text x=\"490\" y=\"145\" text-anchor=\"middle\">Nobel Prize in</text><text x=\"490\" y=\"160\" text-anchor=\"middle\">medicine, shared</text>\n</g></svg>", "svg_superimposition": "<svg viewBox=\"0 0 560 220\" xmlns=\"http://www.w3.org/2000/svg\" font-family=\"inherit\">\n<defs><marker id=\"ar\" markerWidth=\"8\" markerHeight=\"8\" refX=\"6\" refY=\"3\" orient=\"auto\"><path d=\"M0,0 L6,3 L0,6 z\" fill=\"#7c3aed\"/></marker></defs>\n<text x=\"90\" y=\"22\" font-size=\"13\" font-weight=\"800\" fill=\"#1e1b4b\">3D body (different depths)</text>\n<rect x=\"60\" y=\"40\" width=\"14\" height=\"140\" rx=\"4\" fill=\"#fde68a\"/><text x=\"30\" y=\"115\" font-size=\"11\" fill=\"#92400e\" transform=\"rotate(-90 30 115)\"></text>\n<text x=\"60\" y=\"34\" font-size=\"11\" fill=\"#92400e\">x-ray beam</text>\n<g>\n<circle cx=\"130\" cy=\"80\" r=\"26\" fill=\"#93c5fd\" opacity=\".9\"/><text x=\"130\" y=\"84\" font-size=\"10\" text-anchor=\"middle\" fill=\"#1e3a8a\">bone</text>\n<rect x=\"170\" y=\"95\" width=\"52\" height=\"40\" rx=\"8\" fill=\"#f9a8d4\" opacity=\".85\"/><text x=\"196\" y=\"118\" font-size=\"10\" text-anchor=\"middle\" fill=\"#831843\">organ</text>\n<circle cx=\"150\" cy=\"150\" r=\"18\" fill=\"#bbf7d0\" opacity=\".9\"/><text x=\"150\" y=\"154\" font-size=\"10\" text-anchor=\"middle\" fill=\"#14532d\">air</text>\n</g>\n<line x1=\"250\" y1=\"110\" x2=\"310\" y2=\"110\" stroke=\"#7c3aed\" stroke-width=\"3\" marker-end=\"url(#ar)\"/>\n<text x=\"430\" y=\"52\" font-size=\"13\" font-weight=\"800\" fill=\"#1e1b4b\">2D image: all stacked on one level</text>\n<rect x=\"330\" y=\"70\" width=\"200\" height=\"90\" rx=\"10\" fill=\"#eef2ff\" stroke=\"#c7d2fe\"/>\n<circle cx=\"395\" cy=\"105\" r=\"24\" fill=\"#60a5fa\" opacity=\".8\"/>\n<rect x=\"410\" y=\"105\" width=\"48\" height=\"34\" rx=\"8\" fill=\"#ec4899\" opacity=\".7\"/>\n<circle cx=\"410\" cy=\"140\" r=\"16\" fill=\"#34d399\" opacity=\".8\"/>\n<text x=\"430\" y=\"190\" font-size=\"11\" fill=\"#6b7280\">They merge into one shadow - this is superimposition.</text>\n</svg>", "svg_blur": "<svg viewBox=\"0 0 560 260\" xmlns=\"http://www.w3.org/2000/svg\" font-family=\"inherit\">\n<defs><marker id=\"ar2\" markerWidth=\"8\" markerHeight=\"8\" refX=\"6\" refY=\"3\" orient=\"auto\"><path d=\"M0,0 L6,3 L0,6 z\" fill=\"#2563eb\"/></marker></defs>\n<rect x=\"70\" y=\"20\" width=\"46\" height=\"26\" rx=\"5\" fill=\"#475569\"/><text x=\"93\" y=\"60\" font-size=\"11\" text-anchor=\"middle\" fill=\"#1e1b4b\">tube position 1</text>\n<rect x=\"444\" y=\"20\" width=\"46\" height=\"26\" rx=\"5\" fill=\"#475569\"/><text x=\"467\" y=\"60\" font-size=\"11\" text-anchor=\"middle\" fill=\"#1e1b4b\">tube position 2</text>\n<line x1=\"116\" y1=\"33\" x2=\"444\" y2=\"33\" stroke=\"#94a3b8\" stroke-dasharray=\"5 4\" stroke-width=\"2\"/>\n<g font-size=\"12\" font-weight=\"700\" fill=\"#1e1b4b\">\n<circle cx=\"250\" cy=\"90\" r=\"6\" fill=\"#dc2626\"/><text x=\"264\" y=\"94\">A (above plane)</text>\n<circle cx=\"280\" cy=\"140\" r=\"6\" fill=\"#2563eb\"/><text x=\"296\" y=\"144\">B = fulcrum (objective plane)</text>\n<circle cx=\"310\" cy=\"190\" r=\"6\" fill=\"#16a34a\"/><text x=\"326\" y=\"194\">C (below plane)</text>\n</g>\n<g stroke=\"#f59e0b\" stroke-width=\"2\" opacity=\".85\">\n<line x1=\"93\" y1=\"46\" x2=\"250\" y2=\"90\" stroke-dasharray=\"4 3\"/><line x1=\"93\" y1=\"46\" x2=\"280\" y2=\"140\" stroke-dasharray=\"4 3\"/><line x1=\"93\" y1=\"46\" x2=\"310\" y2=\"190\" stroke-dasharray=\"4 3\"/>\n<line x1=\"467\" y1=\"46\" x2=\"250\" y2=\"90\" stroke-dasharray=\"4 3\"/><line x1=\"467\" y1=\"46\" x2=\"280\" y2=\"140\" stroke-dasharray=\"4 3\"/><line x1=\"467\" y1=\"46\" x2=\"310\" y2=\"190\" stroke-dasharray=\"4 3\"/>\n</g>\n<line x1=\"80\" y1=\"225\" x2=\"480\" y2=\"225\" stroke=\"#1e1b4b\" stroke-width=\"5\"/>\n<text x=\"20\" y=\"245\" font-size=\"11\" fill=\"#1e1b4b\">image receptor</text>\n<line x1=\"250\" y1=\"90\" x2=\"160\" y2=\"225\" stroke=\"#dc2626\" stroke-width=\"1.6\" stroke-dasharray=\"3 3\"/>\n<line x1=\"250\" y1=\"90\" x2=\"400\" y2=\"225\" stroke=\"#dc2626\" stroke-width=\"1.6\" stroke-dasharray=\"3 3\"/>\n<line x1=\"280\" y1=\"140\" x2=\"280\" y2=\"225\" stroke=\"#2563eb\" stroke-width=\"2.4\"/>\n<line x1=\"310\" y1=\"190\" x2=\"200\" y2=\"225\" stroke=\"#16a34a\" stroke-width=\"1.6\" stroke-dasharray=\"3 3\"/>\n<line x1=\"310\" y1=\"190\" x2=\"360\" y2=\"225\" stroke=\"#16a34a\" stroke-width=\"1.6\" stroke-dasharray=\"3 3\"/>\n<text x=\"130\" y=\"245\" font-size=\"11\" fill=\"#dc2626\">A moves - blurred</text>\n<text x=\"245\" y=\"245\" font-size=\"11\" fill=\"#2563eb\">B stays put - sharp</text>\n<text x=\"365\" y=\"245\" font-size=\"11\" fill=\"#16a34a\">C moves - blurred</text>\n</svg>", "svg_trajectories": "<svg viewBox=\"0 0 560 200\" xmlns=\"http://www.w3.org/2000/svg\" font-family=\"inherit\">\n<g font-size=\"12\" fill=\"#1e1b4b\" font-weight=\"700\">\n<g transform=\"translate(10,20)\"><line x1=\"10\" y1=\"60\" x2=\"90\" y2=\"60\" stroke=\"#2563eb\" stroke-width=\"3\"/><path d=\"M14 60 l8 -5 M14 60 l8 5 M86 60 l-8 -5 M86 60 l-8 5\" stroke=\"#2563eb\" stroke-width=\"2.5\" fill=\"none\"/><text x=\"50\" y=\"95\" text-anchor=\"middle\">1 Linear</text></g>\n<g transform=\"translate(120,20)\"><ellipse cx=\"50\" cy=\"60\" rx=\"42\" ry=\"24\" fill=\"none\" stroke=\"#4f46e5\" stroke-width=\"3\"/><text x=\"50\" y=\"105\" text-anchor=\"middle\">2 Elliptical</text></g>\n<g transform=\"translate(230,20)\"><circle cx=\"50\" cy=\"55\" r=\"32\" fill=\"none\" stroke=\"#6d28d9\" stroke-width=\"3\"/><text x=\"50\" y=\"105\" text-anchor=\"middle\">3 Circular</text></g>\n<g transform=\"translate(340,20)\"><path d=\"M50 55 m0 -4 a4 4 0 0 1 0 8 a9 9 0 0 1 0 -18 a15 15 0 0 1 0 30 a22 22 0 0 1 0 -44\" fill=\"none\" stroke=\"#7c3aed\" stroke-width=\"3\"/><text x=\"50\" y=\"105\" text-anchor=\"middle\">4 Spiral</text></g>\n<g transform=\"translate(450,20)\"><path d=\"M50 20 C 78 32 78 78 50 90 C 22 78 22 32 50 20 M50 20 C 40 55 40 55 50 90 M50 20 C 60 55 60 55 50 90\" fill=\"none\" stroke=\"#9333ea\" stroke-width=\"2.4\"/><text x=\"50\" y=\"105\" text-anchor=\"middle\">5 Hypocycloidal</text></g>\n</g>\n<text x=\"280\" y=\"160\" font-size=\"12\" fill=\"#6b7280\" text-anchor=\"middle\">The 5 basic tube trajectories in conventional tomography</text>\n</svg>", "svg_connective": "<svg viewBox=\"0 0 560 320\" xmlns=\"http://www.w3.org/2000/svg\" font-family=\"inherit\" font-size=\"11\">\n<defs><style>.bx{fill:#eef2ff;stroke:#7c6ae0;rx:8}.hd{fill:#7c3aed}.tx{fill:#1e1b4b}.wt{fill:#fff}</style></defs>\n<rect x=\"190\" y=\"8\" width=\"180\" height=\"30\" rx=\"10\" class=\"hd\"/><text x=\"280\" y=\"27\" text-anchor=\"middle\" class=\"wt\" font-weight=\"800\" font-size=\"13\">Connective tissue</text>\n<line x1=\"280\" y1=\"38\" x2=\"280\" y2=\"52\" stroke=\"#7c6ae0\" stroke-width=\"2\"/>\n<line x1=\"110\" y1=\"52\" x2=\"450\" y2=\"52\" stroke=\"#7c6ae0\" stroke-width=\"2\"/>\n<line x1=\"110\" y1=\"52\" x2=\"110\" y2=\"64\" stroke=\"#7c6ae0\" stroke-width=\"2\"/><line x1=\"280\" y1=\"52\" x2=\"280\" y2=\"64\" stroke=\"#7c6ae0\" stroke-width=\"2\"/><line x1=\"450\" y1=\"52\" x2=\"450\" y2=\"64\" stroke=\"#7c6ae0\" stroke-width=\"2\"/>\n<rect x=\"30\" y=\"64\" width=\"160\" height=\"26\" rx=\"8\" fill=\"#4f46e5\"/><text x=\"110\" y=\"81\" text-anchor=\"middle\" class=\"wt\" font-weight=\"700\">Connective tissue proper</text>\n<rect x=\"200\" y=\"64\" width=\"160\" height=\"26\" rx=\"8\" fill=\"#4f46e5\"/><text x=\"280\" y=\"81\" text-anchor=\"middle\" class=\"wt\" font-weight=\"700\">Supporting</text>\n<rect x=\"380\" y=\"64\" width=\"140\" height=\"26\" rx=\"8\" fill=\"#4f46e5\"/><text x=\"450\" y=\"81\" text-anchor=\"middle\" class=\"wt\" font-weight=\"700\">Fluid</text>\n<rect x=\"30\" y=\"104\" width=\"75\" height=\"24\" rx=\"7\" class=\"bx\"/><text x=\"67\" y=\"120\" text-anchor=\"middle\" class=\"tx\">Loose</text>\n<rect x=\"115\" y=\"104\" width=\"75\" height=\"24\" rx=\"7\" class=\"bx\"/><text x=\"152\" y=\"120\" text-anchor=\"middle\" class=\"tx\">Dense</text>\n<rect x=\"200\" y=\"104\" width=\"76\" height=\"24\" rx=\"7\" class=\"bx\"/><text x=\"238\" y=\"120\" text-anchor=\"middle\" class=\"tx\">Cartilage</text>\n<rect x=\"284\" y=\"104\" width=\"76\" height=\"24\" rx=\"7\" class=\"bx\"/><text x=\"322\" y=\"120\" text-anchor=\"middle\" class=\"tx\">Bone</text>\n<rect x=\"380\" y=\"104\" width=\"140\" height=\"24\" rx=\"7\" class=\"bx\"/><text x=\"450\" y=\"120\" text-anchor=\"middle\" class=\"tx\">Blood</text>\n<g class=\"tx\">\n<rect x=\"8\" y=\"144\" width=\"60\" height=\"22\" rx=\"6\" class=\"bx\"/><text x=\"38\" y=\"159\" text-anchor=\"middle\">Areolar</text>\n<rect x=\"74\" y=\"144\" width=\"60\" height=\"22\" rx=\"6\" class=\"bx\"/><text x=\"104\" y=\"159\" text-anchor=\"middle\">Adipose</text>\n<rect x=\"140\" y=\"144\" width=\"62\" height=\"22\" rx=\"6\" class=\"bx\"/><text x=\"171\" y=\"159\" text-anchor=\"middle\">Reticular</text>\n<rect x=\"8\" y=\"176\" width=\"60\" height=\"22\" rx=\"6\" class=\"bx\"/><text x=\"38\" y=\"191\" text-anchor=\"middle\">Regular</text>\n<rect x=\"74\" y=\"176\" width=\"60\" height=\"22\" rx=\"6\" class=\"bx\"/><text x=\"104\" y=\"191\" text-anchor=\"middle\">Irregular</text>\n<rect x=\"140\" y=\"176\" width=\"62\" height=\"22\" rx=\"6\" class=\"bx\"/><text x=\"171\" y=\"191\" text-anchor=\"middle\">Elastic</text>\n<rect x=\"212\" y=\"144\" width=\"56\" height=\"22\" rx=\"6\" class=\"bx\"/><text x=\"240\" y=\"159\" text-anchor=\"middle\">Hyaline</text>\n<rect x=\"212\" y=\"176\" width=\"72\" height=\"22\" rx=\"6\" class=\"bx\"/><text x=\"248\" y=\"191\" text-anchor=\"middle\">Fibrocartilage</text>\n<rect x=\"212\" y=\"208\" width=\"56\" height=\"22\" rx=\"6\" class=\"bx\"/><text x=\"240\" y=\"223\" text-anchor=\"middle\">Elastic</text>\n<rect x=\"300\" y=\"144\" width=\"60\" height=\"22\" rx=\"6\" class=\"bx\"/><text x=\"330\" y=\"159\" text-anchor=\"middle\">Compact</text>\n<rect x=\"300\" y=\"176\" width=\"60\" height=\"22\" rx=\"6\" class=\"bx\"/><text x=\"330\" y=\"191\" text-anchor=\"middle\">Spongy</text>\n</g>\n<line x1=\"67\" y1=\"128\" x2=\"38\" y2=\"144\" stroke=\"#c7d2fe\" stroke-width=\"1.5\"/><line x1=\"67\" y1=\"128\" x2=\"104\" y2=\"144\" stroke=\"#c7d2fe\" stroke-width=\"1.5\"/><line x1=\"67\" y1=\"128\" x2=\"171\" y2=\"144\" stroke=\"#c7d2fe\" stroke-width=\"1.5\"/>\n<line x1=\"152\" y1=\"128\" x2=\"38\" y2=\"176\" stroke=\"#c7d2fe\" stroke-width=\"1.5\"/><line x1=\"152\" y1=\"128\" x2=\"104\" y2=\"176\" stroke=\"#c7d2fe\" stroke-width=\"1.5\"/><line x1=\"152\" y1=\"128\" x2=\"171\" y2=\"176\" stroke=\"#c7d2fe\" stroke-width=\"1.5\"/>\n<line x1=\"238\" y1=\"128\" x2=\"240\" y2=\"144\" stroke=\"#c7d2fe\" stroke-width=\"1.5\"/><line x1=\"238\" y1=\"128\" x2=\"248\" y2=\"176\" stroke=\"#c7d2fe\" stroke-width=\"1.5\"/><line x1=\"238\" y1=\"128\" x2=\"240\" y2=\"208\" stroke=\"#c7d2fe\" stroke-width=\"1.5\"/>\n<line x1=\"322\" y1=\"128\" x2=\"330\" y2=\"144\" stroke=\"#c7d2fe\" stroke-width=\"1.5\"/><line x1=\"322\" y1=\"128\" x2=\"330\" y2=\"176\" stroke=\"#c7d2fe\" stroke-width=\"1.5\"/>\n<text x=\"280\" y=\"300\" text-anchor=\"middle\" fill=\"#6b7280\" font-size=\"11\">Original redraw of the slide's classification chart (Figure 4.8)</text>\n</svg>", "svg_mrict": "<svg viewBox=\"0 0 560 240\" xmlns=\"http://www.w3.org/2000/svg\" font-family=\"inherit\">\n<g>\n<circle cx=\"140\" cy=\"115\" r=\"80\" fill=\"#1e293b\"/>\n<ellipse cx=\"140\" cy=\"115\" rx=\"66\" ry=\"72\" fill=\"#64748b\"/>\n<path d=\"M110 70 q30 -18 60 0 q22 14 12 40 q26 6 16 34 q-6 22 -34 20 q10 22 -24 22 q-30 0 -24 -26 q-26 -2 -20 -30 q4 -22 24 -24 q-8 -22 10 -36z\" fill=\"#94a3b8\"/>\n<circle cx=\"120\" cy=\"100\" r=\"9\" fill=\"#e2e8f0\"/><circle cx=\"163\" cy=\"132\" r=\"7\" fill=\"#e2e8f0\"/><circle cx=\"138\" cy=\"150\" r=\"5\" fill=\"#cbd5e1\"/>\n<text x=\"140\" y=\"222\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"800\" fill=\"#1e1b4b\">MRI</text>\n<text x=\"140\" y=\"20\" text-anchor=\"middle\" font-size=\"11\" fill=\"#6b7280\">more soft tissue detail, no contrast media</text>\n</g>\n<g>\n<circle cx=\"420\" cy=\"115\" r=\"80\" fill=\"#0f172a\"/>\n<ellipse cx=\"420\" cy=\"115\" rx=\"66\" ry=\"72\" fill=\"#f8fafc\"/>\n<ellipse cx=\"420\" cy=\"115\" rx=\"56\" ry=\"62\" fill=\"#475569\"/>\n<path d=\"M396 76 q24 -14 48 0 q16 12 8 32 q18 6 10 28 q-6 16 -26 14 q6 18 -20 18 q-22 0 -16 -20 q-20 -2 -14 -24 q2 -16 18 -18 q-6 -18 12 -30z\" fill=\"#64748b\"/>\n<text x=\"420\" y=\"222\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"800\" fill=\"#1e1b4b\">CT</text>\n<text x=\"420\" y=\"20\" text-anchor=\"middle\" font-size=\"11\" fill=\"#6b7280\">bone ring bright, less soft tissue detail</text>\n</g>\n<text x=\"280\" y=\"240\" text-anchor=\"middle\" font-size=\"11\" fill=\"#6b7280\">Stylized illustration (not a real scan)</text>\n</svg>", "euk2d": "<svg viewBox=\"0 0 560 448\" xmlns=\"http://www.w3.org/2000/svg\" font-family=\"inherit\"><rect x=\"0\" y=\"0\" width=\"560\" height=\"310\" rx=\"12\" fill=\"#f5f3ff\"/><text x=\"14\" y=\"22\" font-size=\"13\" font-weight=\"800\" fill=\"#3730a3\">Eukaryotic cell</text><ellipse cx=\"280\" cy=\"170\" rx=\"235\" ry=\"130\" fill=\"#e0f2fe\" stroke=\"#38bdf8\" stroke-width=\"3\"/><circle cx=\"330\" cy=\"150\" r=\"62\" fill=\"#ddd6fe\" stroke=\"#6d28d9\" stroke-width=\"3\"/><circle cx=\"330\" cy=\"150\" r=\"68\" fill=\"none\" stroke=\"#8b5cf6\" stroke-width=\"1.2\" stroke-dasharray=\"3 4\"/><circle cx=\"312\" cy=\"145\" r=\"20\" fill=\"#4c1d95\"/><circle cx=\"392\" cy=\"150\" r=\"2.5\" fill=\"#fff\" stroke=\"#6d28d9\"/><circle cx=\"377\" cy=\"190\" r=\"2.5\" fill=\"#fff\" stroke=\"#6d28d9\"/><circle cx=\"341\" cy=\"211\" r=\"2.5\" fill=\"#fff\" stroke=\"#6d28d9\"/><circle cx=\"299\" cy=\"204\" r=\"2.5\" fill=\"#fff\" stroke=\"#6d28d9\"/><circle cx=\"272\" cy=\"171\" r=\"2.5\" fill=\"#fff\" stroke=\"#6d28d9\"/><circle cx=\"272\" cy=\"129\" r=\"2.5\" fill=\"#fff\" stroke=\"#6d28d9\"/><circle cx=\"299\" cy=\"96\" r=\"2.5\" fill=\"#fff\" stroke=\"#6d28d9\"/><circle cx=\"341\" cy=\"89\" r=\"2.5\" fill=\"#fff\" stroke=\"#6d28d9\"/><circle cx=\"377\" cy=\"110\" r=\"2.5\" fill=\"#fff\" stroke=\"#6d28d9\"/><path d=\"M258 189 A82 82 0 0 0 385 211\" fill=\"none\" stroke=\"#60a5fa\" stroke-width=\"6\" stroke-linecap=\"round\"/><path d=\"M249 194 A92 92 0 0 0 391 219\" fill=\"none\" stroke=\"#60a5fa\" stroke-width=\"6\" stroke-linecap=\"round\"/><path d=\"M240 199 A102 102 0 0 0 398 226\" fill=\"none\" stroke=\"#60a5fa\" stroke-width=\"6\" stroke-linecap=\"round\"/><circle cx=\"260\" cy=\"193\" r=\"2\" fill=\"#1e3a8a\"/><circle cx=\"269\" cy=\"205\" r=\"2\" fill=\"#1e3a8a\"/><circle cx=\"281\" cy=\"216\" r=\"2\" fill=\"#1e3a8a\"/><circle cx=\"294\" cy=\"224\" r=\"2\" fill=\"#1e3a8a\"/><circle cx=\"309\" cy=\"229\" r=\"2\" fill=\"#1e3a8a\"/><circle cx=\"324\" cy=\"232\" r=\"2\" fill=\"#1e3a8a\"/><circle cx=\"340\" cy=\"231\" r=\"2\" fill=\"#1e3a8a\"/><circle cx=\"355\" cy=\"228\" r=\"2\" fill=\"#1e3a8a\"/><circle cx=\"369\" cy=\"222\" r=\"2\" fill=\"#1e3a8a\"/><circle cx=\"252\" cy=\"198\" r=\"2\" fill=\"#1e3a8a\"/><circle cx=\"262\" cy=\"212\" r=\"2\" fill=\"#1e3a8a\"/><circle cx=\"275\" cy=\"224\" r=\"2\" fill=\"#1e3a8a\"/><circle cx=\"290\" cy=\"233\" r=\"2\" fill=\"#1e3a8a\"/><circle cx=\"306\" cy=\"239\" r=\"2\" fill=\"#1e3a8a\"/><circle cx=\"323\" cy=\"242\" r=\"2\" fill=\"#1e3a8a\"/><circle cx=\"341\" cy=\"241\" r=\"2\" fill=\"#1e3a8a\"/><circle cx=\"358\" cy=\"238\" r=\"2\" fill=\"#1e3a8a\"/><circle cx=\"374\" cy=\"231\" r=\"2\" fill=\"#1e3a8a\"/><circle cx=\"243\" cy=\"203\" r=\"2\" fill=\"#1e3a8a\"/><circle cx=\"255\" cy=\"219\" r=\"2\" fill=\"#1e3a8a\"/><circle cx=\"269\" cy=\"232\" r=\"2\" fill=\"#1e3a8a\"/><circle cx=\"286\" cy=\"242\" r=\"2\" fill=\"#1e3a8a\"/><circle cx=\"304\" cy=\"249\" r=\"2\" fill=\"#1e3a8a\"/><circle cx=\"323\" cy=\"252\" r=\"2\" fill=\"#1e3a8a\"/><circle cx=\"342\" cy=\"251\" r=\"2\" fill=\"#1e3a8a\"/><circle cx=\"361\" cy=\"247\" r=\"2\" fill=\"#1e3a8a\"/><circle cx=\"379\" cy=\"240\" r=\"2\" fill=\"#1e3a8a\"/><g transform=\"translate(450,230) rotate(25) scale(1)\"><ellipse rx=\"26\" ry=\"13\" fill=\"#fde68a\" stroke=\"#d97706\" stroke-width=\"2\"/><ellipse rx=\"20\" ry=\"8.5\" fill=\"#fbbf24\" fill-opacity=\".55\" stroke=\"#b45309\" stroke-width=\"1\"/><path d=\"M-14 -9 q4 5 0 10\" stroke=\"#92400e\" stroke-width=\"1.6\" fill=\"none\" transform=\"translate(-8,0)\"/><path d=\"M-14 -3 q4 5 0 10\" stroke=\"#92400e\" stroke-width=\"1.6\" fill=\"none\" transform=\"translate(0,0)\"/><path d=\"M-14 3 q4 5 0 10\" stroke=\"#92400e\" stroke-width=\"1.6\" fill=\"none\" transform=\"translate(8,0)\"/></g><g transform=\"translate(440,100) rotate(-30) scale(1)\"><ellipse rx=\"26\" ry=\"13\" fill=\"#fde68a\" stroke=\"#d97706\" stroke-width=\"2\"/><ellipse rx=\"20\" ry=\"8.5\" fill=\"#fbbf24\" fill-opacity=\".55\" stroke=\"#b45309\" stroke-width=\"1\"/><path d=\"M-14 -9 q4 5 0 10\" stroke=\"#92400e\" stroke-width=\"1.6\" fill=\"none\" transform=\"translate(-8,0)\"/><path d=\"M-14 -3 q4 5 0 10\" stroke=\"#92400e\" stroke-width=\"1.6\" fill=\"none\" transform=\"translate(0,0)\"/><path d=\"M-14 3 q4 5 0 10\" stroke=\"#92400e\" stroke-width=\"1.6\" fill=\"none\" transform=\"translate(8,0)\"/></g><g transform=\"translate(210,250) rotate(10) scale(1)\"><ellipse rx=\"26\" ry=\"13\" fill=\"#fde68a\" stroke=\"#d97706\" stroke-width=\"2\"/><ellipse rx=\"20\" ry=\"8.5\" fill=\"#fbbf24\" fill-opacity=\".55\" stroke=\"#b45309\" stroke-width=\"1\"/><path d=\"M-14 -9 q4 5 0 10\" stroke=\"#92400e\" stroke-width=\"1.6\" fill=\"none\" transform=\"translate(-8,0)\"/><path d=\"M-14 -3 q4 5 0 10\" stroke=\"#92400e\" stroke-width=\"1.6\" fill=\"none\" transform=\"translate(0,0)\"/><path d=\"M-14 3 q4 5 0 10\" stroke=\"#92400e\" stroke-width=\"1.6\" fill=\"none\" transform=\"translate(8,0)\"/></g><g transform=\"translate(150,110) rotate(60) scale(0.9)\"><ellipse rx=\"26\" ry=\"13\" fill=\"#fde68a\" stroke=\"#d97706\" stroke-width=\"2\"/><ellipse rx=\"20\" ry=\"8.5\" fill=\"#fbbf24\" fill-opacity=\".55\" stroke=\"#b45309\" stroke-width=\"1\"/><path d=\"M-14 -9 q4 5 0 10\" stroke=\"#92400e\" stroke-width=\"1.6\" fill=\"none\" transform=\"translate(-8,0)\"/><path d=\"M-14 -3 q4 5 0 10\" stroke=\"#92400e\" stroke-width=\"1.6\" fill=\"none\" transform=\"translate(0,0)\"/><path d=\"M-14 3 q4 5 0 10\" stroke=\"#92400e\" stroke-width=\"1.6\" fill=\"none\" transform=\"translate(8,0)\"/></g><path d=\"M70 190 q40 -14 80 0\" fill=\"none\" stroke=\"#ec4899\" stroke-width=\"7\" stroke-linecap=\"round\"/><path d=\"M74 201 q40 -14 80 0\" fill=\"none\" stroke=\"#ec4899\" stroke-width=\"7\" stroke-linecap=\"round\"/><path d=\"M78 212 q40 -14 80 0\" fill=\"none\" stroke=\"#ec4899\" stroke-width=\"7\" stroke-linecap=\"round\"/><path d=\"M82 223 q40 -14 80 0\" fill=\"none\" stroke=\"#ec4899\" stroke-width=\"7\" stroke-linecap=\"round\"/><path d=\"M86 234 q40 -14 80 0\" fill=\"none\" stroke=\"#ec4899\" stroke-width=\"7\" stroke-linecap=\"round\"/><circle cx=\"62\" cy=\"175\" r=\"4\" fill=\"#f9a8d4\"/><circle cx=\"58\" cy=\"200\" r=\"4\" fill=\"#f9a8d4\"/><circle cx=\"160\" cy=\"172\" r=\"4\" fill=\"#f9a8d4\"/><circle cx=\"166\" cy=\"205\" r=\"4\" fill=\"#f9a8d4\"/><circle cx=\"150\" cy=\"240\" r=\"4\" fill=\"#f9a8d4\"/><circle cx=\"170\" cy=\"112\" r=\"2.2\" fill=\"#1e3a8a\"/><circle cx=\"249\" cy=\"83\" r=\"2.2\" fill=\"#1e3a8a\"/><circle cx=\"204\" cy=\"113\" r=\"2.2\" fill=\"#1e3a8a\"/><circle cx=\"231\" cy=\"115\" r=\"2.2\" fill=\"#1e3a8a\"/><circle cx=\"126\" cy=\"113\" r=\"2.2\" fill=\"#1e3a8a\"/><circle cx=\"113\" cy=\"105\" r=\"2.2\" fill=\"#1e3a8a\"/><circle cx=\"176\" cy=\"110\" r=\"2.2\" fill=\"#1e3a8a\"/><circle cx=\"169\" cy=\"87\" r=\"2.2\" fill=\"#1e3a8a\"/><circle cx=\"230\" cy=\"109\" r=\"2.2\" fill=\"#1e3a8a\"/><circle cx=\"250\" cy=\"105\" r=\"2.2\" fill=\"#1e3a8a\"/><circle cx=\"211\" cy=\"115\" r=\"2.2\" fill=\"#1e3a8a\"/><circle cx=\"148\" cy=\"89\" r=\"2.2\" fill=\"#1e3a8a\"/><circle cx=\"148\" cy=\"108\" r=\"2.2\" fill=\"#1e3a8a\"/><circle cx=\"209\" cy=\"75\" r=\"2.2\" fill=\"#1e3a8a\"/><circle cx=\"126\" cy=\"85\" r=\"2.2\" fill=\"#1e3a8a\"/><circle cx=\"120\" cy=\"94\" r=\"2.2\" fill=\"#1e3a8a\"/><g transform=\"translate(250,55)\" fill=\"#a16207\" stroke=\"#713f12\"><rect x=\"-18\" y=\"-4\" width=\"22\" height=\"9\" rx=\"3\"/><rect x=\"2\" y=\"-18\" width=\"9\" height=\"22\" rx=\"3\"/></g><circle cx=\"265\" cy=\"250\" r=\"14\" fill=\"#86efac\" stroke=\"#16a34a\" stroke-width=\"2\"/><circle cx=\"262\" cy=\"247\" r=\"2\" fill=\"#16a34a\"/><circle cx=\"268\" cy=\"253\" r=\"2\" fill=\"#16a34a\"/><line x1=\"520\" y1=\"60\" x2=\"490\" y2=\"95\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"490\" cy=\"95\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"520\" cy=\"60\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"520\" y=\"64.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">1</text><line x1=\"420\" y1=\"60\" x2=\"370\" y2=\"110\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"370\" cy=\"110\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"420\" cy=\"60\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"420\" y=\"64.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">2</text><line x1=\"300\" y1=\"70\" x2=\"312\" y2=\"140\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"312\" cy=\"140\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"300\" cy=\"70\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"300\" y=\"74.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">3</text><line x1=\"200\" y1=\"155\" x2=\"265\" y2=\"180\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"265\" cy=\"180\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"200\" cy=\"155\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"200\" y=\"159.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">4</text><line x1=\"505\" y1=\"270\" x2=\"470\" y2=\"238\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"470\" cy=\"238\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"505\" cy=\"270\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"505\" y=\"274.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">5</text><line x1=\"40\" y1=\"230\" x2=\"75\" y2=\"205\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"75\" cy=\"205\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"40\" cy=\"230\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"40\" y=\"234.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">6</text><line x1=\"140\" y1=\"50\" x2=\"170\" y2=\"90\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"170\" cy=\"90\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"140\" cy=\"50\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"140\" y=\"54.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">7</text><line x1=\"215\" y1=\"35\" x2=\"248\" y2=\"52\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"248\" cy=\"52\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"215\" cy=\"35\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"215\" y=\"39.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">8</text><line x1=\"300\" y1=\"285\" x2=\"276\" y2=\"258\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"276\" cy=\"258\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"300\" cy=\"285\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"300\" y=\"289.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">9</text><line x1=\"14\" y1=\"314\" x2=\"546\" y2=\"314\" stroke=\"#c7d2fe\"/><circle cx=\"23\" cy=\"328\" r=\"9\" fill=\"#fbbf24\"/><text x=\"23\" y=\"332\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">1</text><text x=\"38\" y=\"332.5\" font-size=\"12\" fill=\"#1e1b4b\">Cell membrane</text><circle cx=\"23\" cy=\"352\" r=\"9\" fill=\"#fbbf24\"/><text x=\"23\" y=\"356\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">2</text><text x=\"38\" y=\"356.5\" font-size=\"12\" fill=\"#1e1b4b\">Nucleus</text><circle cx=\"23\" cy=\"376\" r=\"9\" fill=\"#fbbf24\"/><text x=\"23\" y=\"380\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">3</text><text x=\"38\" y=\"380.5\" font-size=\"12\" fill=\"#1e1b4b\">Nucleolus</text><circle cx=\"23\" cy=\"400\" r=\"9\" fill=\"#fbbf24\"/><text x=\"23\" y=\"404\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">4</text><text x=\"38\" y=\"404.5\" font-size=\"12\" fill=\"#1e1b4b\">Rough ER (ribosomes on it)</text><circle cx=\"23\" cy=\"424\" r=\"9\" fill=\"#fbbf24\"/><text x=\"23\" y=\"428\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">5</text><text x=\"38\" y=\"428.5\" font-size=\"12\" fill=\"#1e1b4b\">Mitochondrion: double membrane + cristae</text><circle cx=\"303\" cy=\"328\" r=\"9\" fill=\"#fbbf24\"/><text x=\"303\" y=\"332\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">6</text><text x=\"318\" y=\"332.5\" font-size=\"12\" fill=\"#1e1b4b\">Golgi apparatus</text><circle cx=\"303\" cy=\"352\" r=\"9\" fill=\"#fbbf24\"/><text x=\"303\" y=\"356\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">7</text><text x=\"318\" y=\"356.5\" font-size=\"12\" fill=\"#1e1b4b\">Free ribosomes</text><circle cx=\"303\" cy=\"376\" r=\"9\" fill=\"#fbbf24\"/><text x=\"303\" y=\"380\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">8</text><text x=\"318\" y=\"380.5\" font-size=\"12\" fill=\"#1e1b4b\">Centrioles</text><circle cx=\"303\" cy=\"400\" r=\"9\" fill=\"#fbbf24\"/><text x=\"303\" y=\"404\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">9</text><text x=\"318\" y=\"404.5\" font-size=\"12\" fill=\"#1e1b4b\">Lysosome</text></svg>", "prok2d": "<svg viewBox=\"0 0 560 414\" xmlns=\"http://www.w3.org/2000/svg\" font-family=\"inherit\"><rect x=\"0\" y=\"0\" width=\"560\" height=\"300\" rx=\"12\" fill=\"#f5f3ff\"/><text x=\"14\" y=\"22\" font-size=\"13\" font-weight=\"800\" fill=\"#3730a3\">Prokaryotic cell (bacterium)</text><rect x=\"50\" y=\"50\" width=\"400\" height=\"190\" rx=\"95\" fill=\"#fef9c3\" stroke=\"#eab308\" stroke-width=\"3\"/><rect x=\"64\" y=\"64\" width=\"372\" height=\"162\" rx=\"81\" fill=\"#e0f2fe\" stroke=\"#0369a1\" stroke-width=\"5\"/><rect x=\"70\" y=\"70\" width=\"360\" height=\"150\" rx=\"75\" fill=\"#f0f9ff\" stroke=\"#38bdf8\" stroke-width=\"1.5\"/><path d=\"M180 150 C170 100 230 95 240 130 C250 165 205 190 195 160 C185 130 250 105 262 140 C272 175 215 200 190 175 C175 160 175 160 180 150Z\" fill=\"none\" stroke=\"#7c3aed\" stroke-width=\"4\"/><circle cx=\"330\" cy=\"120\" r=\"14\" fill=\"none\" stroke=\"#db2777\" stroke-width=\"3.5\"/><circle cx=\"139\" cy=\"127\" r=\"3\" fill=\"#1e3a8a\"/><circle cx=\"147\" cy=\"140\" r=\"3\" fill=\"#1e3a8a\"/><circle cx=\"150\" cy=\"183\" r=\"3\" fill=\"#1e3a8a\"/><circle cx=\"160\" cy=\"189\" r=\"3\" fill=\"#1e3a8a\"/><circle cx=\"141\" cy=\"162\" r=\"3\" fill=\"#1e3a8a\"/><circle cx=\"101\" cy=\"154\" r=\"3\" fill=\"#1e3a8a\"/><circle cx=\"149\" cy=\"126\" r=\"3\" fill=\"#1e3a8a\"/><circle cx=\"141\" cy=\"101\" r=\"3\" fill=\"#1e3a8a\"/><circle cx=\"157\" cy=\"115\" r=\"3\" fill=\"#1e3a8a\"/><circle cx=\"107\" cy=\"142\" r=\"3\" fill=\"#1e3a8a\"/><circle cx=\"130\" cy=\"126\" r=\"3\" fill=\"#1e3a8a\"/><circle cx=\"124\" cy=\"164\" r=\"3\" fill=\"#1e3a8a\"/><circle cx=\"106\" cy=\"168\" r=\"3\" fill=\"#1e3a8a\"/><circle cx=\"115\" cy=\"96\" r=\"3\" fill=\"#1e3a8a\"/><circle cx=\"383\" cy=\"163\" r=\"3\" fill=\"#1e3a8a\"/><circle cx=\"342\" cy=\"167\" r=\"3\" fill=\"#1e3a8a\"/><circle cx=\"313\" cy=\"199\" r=\"3\" fill=\"#1e3a8a\"/><circle cx=\"339\" cy=\"160\" r=\"3\" fill=\"#1e3a8a\"/><circle cx=\"387\" cy=\"154\" r=\"3\" fill=\"#1e3a8a\"/><circle cx=\"307\" cy=\"189\" r=\"3\" fill=\"#1e3a8a\"/><circle cx=\"369\" cy=\"178\" r=\"3\" fill=\"#1e3a8a\"/><circle cx=\"306\" cy=\"158\" r=\"3\" fill=\"#1e3a8a\"/><path d=\"M450 145 q14 -22 28 0 t28 0 t24 0\" fill=\"none\" stroke=\"#6b7280\" stroke-width=\"3.5\" stroke-linecap=\"round\"/><circle cx=\"450\" cy=\"145\" r=\"5\" fill=\"#6b7280\"/><line x1=\"130\" y1=\"56\" x2=\"120\" y2=\"34\" stroke=\"#78716c\" stroke-width=\"2.2\"/><line x1=\"170\" y1=\"52\" x2=\"166\" y2=\"28\" stroke=\"#78716c\" stroke-width=\"2.2\"/><line x1=\"230\" y1=\"50\" x2=\"230\" y2=\"26\" stroke=\"#78716c\" stroke-width=\"2.2\"/><line x1=\"300\" y1=\"50\" x2=\"305\" y2=\"26\" stroke=\"#78716c\" stroke-width=\"2.2\"/><line x1=\"60\" y1=\"130\" x2=\"36\" y2=\"124\" stroke=\"#78716c\" stroke-width=\"2.2\"/><line x1=\"58\" y1=\"170\" x2=\"34\" y2=\"176\" stroke=\"#78716c\" stroke-width=\"2.2\"/><line x1=\"120\" y1=\"236\" x2=\"114\" y2=\"258\" stroke=\"#78716c\" stroke-width=\"2.2\"/><line x1=\"250\" y1=\"242\" x2=\"250\" y2=\"264\" stroke=\"#78716c\" stroke-width=\"2.2\"/><line x1=\"340\" y1=\"240\" x2=\"344\" y2=\"262\" stroke=\"#78716c\" stroke-width=\"2.2\"/><line x1=\"35\" y1=\"40\" x2=\"70\" y2=\"75\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"70\" cy=\"75\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"35\" cy=\"40\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"35\" y=\"44.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">1</text><line x1=\"100\" y1=\"282\" x2=\"110\" y2=\"222\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"110\" cy=\"222\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"100\" cy=\"282\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"100\" y=\"286.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">2</text><line x1=\"215\" y1=\"282\" x2=\"215\" y2=\"168\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"215\" cy=\"168\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"215\" cy=\"282\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"215\" y=\"286.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">3</text><line x1=\"355\" y1=\"75\" x2=\"334\" y2=\"110\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"334\" cy=\"110\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"355\" cy=\"75\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"355\" y=\"79.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">4</text><line x1=\"330\" y1=\"282\" x2=\"360\" y2=\"185\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"360\" cy=\"185\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"330\" cy=\"282\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"330\" y=\"286.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">5</text><line x1=\"525\" y1=\"100\" x2=\"490\" y2=\"142\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"490\" cy=\"142\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"525\" cy=\"100\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"525\" y=\"104.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">6</text><line x1=\"150\" y1=\"22\" x2=\"162\" y2=\"40\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"162\" cy=\"40\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"150\" cy=\"22\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"150\" y=\"26.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">7</text><line x1=\"14\" y1=\"304\" x2=\"546\" y2=\"304\" stroke=\"#c7d2fe\"/><circle cx=\"23\" cy=\"318\" r=\"9\" fill=\"#fbbf24\"/><text x=\"23\" y=\"322\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">1</text><text x=\"38\" y=\"322.5\" font-size=\"12\" fill=\"#1e1b4b\">Capsule</text><circle cx=\"23\" cy=\"342\" r=\"9\" fill=\"#fbbf24\"/><text x=\"23\" y=\"346\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">2</text><text x=\"38\" y=\"346.5\" font-size=\"12\" fill=\"#1e1b4b\">Cell wall + membrane</text><circle cx=\"23\" cy=\"366\" r=\"9\" fill=\"#fbbf24\"/><text x=\"23\" y=\"370\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">3</text><text x=\"38\" y=\"370.5\" font-size=\"12\" fill=\"#1e1b4b\">Circular DNA (nucleoid)</text><circle cx=\"23\" cy=\"390\" r=\"9\" fill=\"#fbbf24\"/><text x=\"23\" y=\"394\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">4</text><text x=\"38\" y=\"394.5\" font-size=\"12\" fill=\"#1e1b4b\">Plasmid</text><circle cx=\"303\" cy=\"318\" r=\"9\" fill=\"#fbbf24\"/><text x=\"303\" y=\"322\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">5</text><text x=\"318\" y=\"322.5\" font-size=\"12\" fill=\"#1e1b4b\">Ribosomes</text><circle cx=\"303\" cy=\"342\" r=\"9\" fill=\"#fbbf24\"/><text x=\"303\" y=\"346\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">6</text><text x=\"318\" y=\"346.5\" font-size=\"12\" fill=\"#1e1b4b\">Flagellum</text><circle cx=\"303\" cy=\"366\" r=\"9\" fill=\"#fbbf24\"/><text x=\"303\" y=\"370\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">7</text><text x=\"318\" y=\"370.5\" font-size=\"12\" fill=\"#1e1b4b\">Pili</text></svg>", "neuron2d": "<svg viewBox=\"0 0 560 384\" xmlns=\"http://www.w3.org/2000/svg\" font-family=\"inherit\"><rect x=\"0\" y=\"0\" width=\"560\" height=\"270\" rx=\"12\" fill=\"#f5f3ff\"/><text x=\"14\" y=\"22\" font-size=\"13\" font-weight=\"800\" fill=\"#3730a3\">Neuron</text><g stroke=\"#7c3aed\" stroke-width=\"3.5\" fill=\"none\" stroke-linecap=\"round\"><path d=\"M95 110 L50 60\"/><path d=\"M95 125 L30 110\"/><path d=\"M100 140 L40 165\"/><path d=\"M110 150 L80 205\"/><path d=\"M110 100 L85 50\"/><path d=\"M50 60 l-18 -4 M50 60 l-6 -18 M30 110 l-20 -6 M30 110 l-16 14 M40 165 l-20 6 M40 165 l-4 20 M80 205 l-16 10 M80 205 l12 18 M85 50 l-14 -14 M85 50 l12 -12\"/></g><ellipse cx=\"135\" cy=\"130\" rx=\"48\" ry=\"42\" fill=\"#ddd6fe\" stroke=\"#6d28d9\" stroke-width=\"3\"/><circle cx=\"130\" cy=\"128\" r=\"20\" fill=\"#a78bfa\" stroke=\"#5b21b6\" stroke-width=\"2\"/><circle cx=\"125\" cy=\"124\" r=\"7\" fill=\"#3b0764\"/><line x1=\"183\" y1=\"132\" x2=\"430\" y2=\"190\" stroke=\"#fbbf24\" stroke-width=\"5\"/><rect x=\"191\" y=\"131\" width=\"48\" height=\"18\" rx=\"9\" fill=\"#fde68a\" stroke=\"#b45309\" stroke-width=\"2\" transform=\"rotate(14 215 140)\"/><rect x=\"261\" y=\"148\" width=\"48\" height=\"18\" rx=\"9\" fill=\"#fde68a\" stroke=\"#b45309\" stroke-width=\"2\" transform=\"rotate(14 285 157)\"/><rect x=\"331\" y=\"165\" width=\"48\" height=\"18\" rx=\"9\" fill=\"#fde68a\" stroke=\"#b45309\" stroke-width=\"2\" transform=\"rotate(14 355 174)\"/><g stroke=\"#7c3aed\" stroke-width=\"3\" fill=\"none\"><path d=\"M430 190 L470 170 M430 190 L475 195 M430 190 L465 225\"/></g><circle cx=\"472\" cy=\"168\" r=\"7\" fill=\"#f472b6\" stroke=\"#be185d\" stroke-width=\"1.5\"/><circle cx=\"479\" cy=\"195\" r=\"7\" fill=\"#f472b6\" stroke=\"#be185d\" stroke-width=\"1.5\"/><circle cx=\"467\" cy=\"228\" r=\"7\" fill=\"#f472b6\" stroke=\"#be185d\" stroke-width=\"1.5\"/><line x1=\"40\" y1=\"30\" x2=\"60\" y2=\"60\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"60\" cy=\"60\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"40\" cy=\"30\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"40\" y=\"34.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">1</text><line x1=\"190\" y1=\"48\" x2=\"160\" y2=\"100\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"160\" cy=\"100\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"190\" cy=\"48\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"190\" y=\"52.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">2</text><line x1=\"60\" y1=\"245\" x2=\"125\" y2=\"135\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"125\" cy=\"135\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"60\" cy=\"245\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"60\" y=\"249.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">3</text><line x1=\"260\" y1=\"222\" x2=\"300\" y2=\"162\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"300\" cy=\"162\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"260\" cy=\"222\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"260\" y=\"226.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">4</text><line x1=\"200\" y1=\"230\" x2=\"215\" y2=\"148\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"215\" cy=\"148\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"200\" cy=\"230\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"200\" y=\"234.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">5</text><line x1=\"330\" y1=\"230\" x2=\"320\" y2=\"172\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"320\" cy=\"172\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"330\" cy=\"230\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"330\" y=\"234.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">6</text><line x1=\"520\" y1=\"150\" x2=\"490\" y2=\"195\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"490\" cy=\"195\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"520\" cy=\"150\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"520\" y=\"154.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">7</text><line x1=\"14\" y1=\"274\" x2=\"546\" y2=\"274\" stroke=\"#c7d2fe\"/><circle cx=\"23\" cy=\"288\" r=\"9\" fill=\"#fbbf24\"/><text x=\"23\" y=\"292\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">1</text><text x=\"38\" y=\"292.5\" font-size=\"12\" fill=\"#1e1b4b\">Dendrites (branching tree)</text><circle cx=\"23\" cy=\"312\" r=\"9\" fill=\"#fbbf24\"/><text x=\"23\" y=\"316\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">2</text><text x=\"38\" y=\"316.5\" font-size=\"12\" fill=\"#1e1b4b\">Cell body (soma)</text><circle cx=\"23\" cy=\"336\" r=\"9\" fill=\"#fbbf24\"/><text x=\"23\" y=\"340\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">3</text><text x=\"38\" y=\"340.5\" font-size=\"12\" fill=\"#1e1b4b\">Nucleus + nucleolus</text><circle cx=\"23\" cy=\"360\" r=\"9\" fill=\"#fbbf24\"/><text x=\"23\" y=\"364\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">4</text><text x=\"38\" y=\"364.5\" font-size=\"12\" fill=\"#1e1b4b\">Axon</text><circle cx=\"303\" cy=\"288\" r=\"9\" fill=\"#fbbf24\"/><text x=\"303\" y=\"292\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">5</text><text x=\"318\" y=\"292.5\" font-size=\"12\" fill=\"#1e1b4b\">Myelin sheath (Schwann cells)</text><circle cx=\"303\" cy=\"312\" r=\"9\" fill=\"#fbbf24\"/><text x=\"303\" y=\"316\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">6</text><text x=\"318\" y=\"316.5\" font-size=\"12\" fill=\"#1e1b4b\">Node of Ranvier</text><circle cx=\"303\" cy=\"336\" r=\"9\" fill=\"#fbbf24\"/><text x=\"303\" y=\"340\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">7</text><text x=\"318\" y=\"340.5\" font-size=\"12\" fill=\"#1e1b4b\">Axon terminals (boutons)</text></svg>", "skel2d": "<svg viewBox=\"0 0 560 345\" xmlns=\"http://www.w3.org/2000/svg\" font-family=\"inherit\"><rect x=\"0\" y=\"0\" width=\"560\" height=\"255\" rx=\"12\" fill=\"#f5f3ff\"/><text x=\"14\" y=\"22\" font-size=\"13\" font-weight=\"800\" fill=\"#3730a3\">Skeletal muscle</text><rect x=\"30\" y=\"45\" width=\"300\" height=\"190\" rx=\"24\" fill=\"#fff1f2\" stroke=\"#e11d48\" stroke-width=\"5\"/><rect x=\"44\" y=\"62\" width=\"272\" height=\"28\" rx=\"14\" fill=\"#fecdd3\" stroke=\"#be123c\" stroke-width=\"1.5\"/><rect x=\"44\" y=\"96\" width=\"272\" height=\"28\" rx=\"14\" fill=\"#fecdd3\" stroke=\"#be123c\" stroke-width=\"1.5\"/><rect x=\"44\" y=\"130\" width=\"272\" height=\"28\" rx=\"14\" fill=\"#fecdd3\" stroke=\"#be123c\" stroke-width=\"1.5\"/><rect x=\"44\" y=\"164\" width=\"272\" height=\"28\" rx=\"14\" fill=\"#fecdd3\" stroke=\"#be123c\" stroke-width=\"1.5\"/><rect x=\"44\" y=\"198\" width=\"272\" height=\"28\" rx=\"14\" fill=\"#fecdd3\" stroke=\"#be123c\" stroke-width=\"1.5\"/><g><ellipse cx=\"80\" cy=\"66\" rx=\"6\" ry=\"3\" fill=\"#7c3aed\"/><ellipse cx=\"250\" cy=\"70\" rx=\"6\" ry=\"3\" fill=\"#7c3aed\"/><ellipse cx=\"150\" cy=\"100\" rx=\"6\" ry=\"3\" fill=\"#7c3aed\"/><ellipse cx=\"60\" cy=\"134\" rx=\"6\" ry=\"3\" fill=\"#7c3aed\"/><ellipse cx=\"290\" cy=\"138\" rx=\"6\" ry=\"3\" fill=\"#7c3aed\"/><ellipse cx=\"200\" cy=\"168\" rx=\"6\" ry=\"3\" fill=\"#7c3aed\"/><ellipse cx=\"110\" cy=\"204\" rx=\"6\" ry=\"3\" fill=\"#7c3aed\"/><ellipse cx=\"270\" cy=\"206\" rx=\"6\" ry=\"3\" fill=\"#7c3aed\"/></g><rect x=\"350\" y=\"70\" width=\"190\" height=\"40\" rx=\"8\" fill=\"#fecdd3\" stroke=\"#be123c\" stroke-width=\"2\"/><text x=\"352\" y=\"62\" font-size=\"11\" fill=\"#3730a3\" font-weight=\"700\">One fibre (zoom)</text><rect x=\"352\" y=\"72\" width=\"12\" height=\"36\" fill=\"#7f1d1d\" fill-opacity=\".75\"/><rect x=\"364\" y=\"72\" width=\"12\" height=\"36\" fill=\"#fecaca\"/><rect x=\"376\" y=\"72\" width=\"12\" height=\"36\" fill=\"#7f1d1d\" fill-opacity=\".75\"/><rect x=\"388\" y=\"72\" width=\"12\" height=\"36\" fill=\"#fecaca\"/><rect x=\"400\" y=\"72\" width=\"12\" height=\"36\" fill=\"#7f1d1d\" fill-opacity=\".75\"/><rect x=\"412\" y=\"72\" width=\"12\" height=\"36\" fill=\"#fecaca\"/><rect x=\"424\" y=\"72\" width=\"12\" height=\"36\" fill=\"#7f1d1d\" fill-opacity=\".75\"/><rect x=\"436\" y=\"72\" width=\"12\" height=\"36\" fill=\"#fecaca\"/><rect x=\"448\" y=\"72\" width=\"12\" height=\"36\" fill=\"#7f1d1d\" fill-opacity=\".75\"/><rect x=\"460\" y=\"72\" width=\"12\" height=\"36\" fill=\"#fecaca\"/><rect x=\"472\" y=\"72\" width=\"12\" height=\"36\" fill=\"#7f1d1d\" fill-opacity=\".75\"/><rect x=\"484\" y=\"72\" width=\"12\" height=\"36\" fill=\"#fecaca\"/><rect x=\"496\" y=\"72\" width=\"12\" height=\"36\" fill=\"#7f1d1d\" fill-opacity=\".75\"/><rect x=\"508\" y=\"72\" width=\"12\" height=\"36\" fill=\"#fecaca\"/><rect x=\"520\" y=\"72\" width=\"12\" height=\"36\" fill=\"#7f1d1d\" fill-opacity=\".75\"/><rect x=\"532\" y=\"72\" width=\"12\" height=\"36\" fill=\"#fecaca\"/><ellipse cx=\"440\" cy=\"75\" rx=\"14\" ry=\"5\" fill=\"#7c3aed\"/><ellipse cx=\"505\" cy=\"106\" rx=\"14\" ry=\"5\" fill=\"#7c3aed\"/><line x1=\"352\" y1=\"80\" x2=\"540\" y2=\"80\" stroke=\"#fff\" stroke-opacity=\".5\"/><line x1=\"352\" y1=\"88\" x2=\"540\" y2=\"88\" stroke=\"#fff\" stroke-opacity=\".5\"/><line x1=\"352\" y1=\"96\" x2=\"540\" y2=\"96\" stroke=\"#fff\" stroke-opacity=\".5\"/><line x1=\"352\" y1=\"104\" x2=\"540\" y2=\"104\" stroke=\"#fff\" stroke-opacity=\".5\"/><rect x=\"350\" y=\"130\" width=\"190\" height=\"14\" fill=\"#7f1d1d\" fill-opacity=\".75\"/><text x=\"445\" y=\"141\" font-size=\"10\" fill=\"#fff\" text-anchor=\"middle\">A band (dark)</text><rect x=\"350\" y=\"148\" width=\"190\" height=\"14\" fill=\"#fecaca\"/><text x=\"445\" y=\"159\" font-size=\"10\" fill=\"#7f1d1d\" text-anchor=\"middle\">I band (light)</text><line x1=\"180\" y1=\"26\" x2=\"180\" y2=\"45\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"180\" cy=\"45\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"180\" cy=\"26\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"180\" y=\"30.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">1</text><line x1=\"340\" y1=\"205\" x2=\"300\" y2=\"160\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"300\" cy=\"160\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"340\" cy=\"205\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"340\" y=\"209.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">2</text><line x1=\"520\" y1=\"45\" x2=\"500\" y2=\"78\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"500\" cy=\"78\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"520\" cy=\"45\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"520\" y=\"49.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">3</text><line x1=\"520\" y1=\"185\" x2=\"470\" y2=\"152\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"470\" cy=\"152\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"520\" cy=\"185\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"520\" y=\"189.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">4</text><line x1=\"380\" y1=\"230\" x2=\"440\" y2=\"78\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"440\" cy=\"78\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"380\" cy=\"230\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"380\" y=\"234.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">5</text><line x1=\"15\" y1=\"150\" x2=\"32\" y2=\"150\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"32\" cy=\"150\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"15\" cy=\"150\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"15\" y=\"154.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">6</text><line x1=\"14\" y1=\"259\" x2=\"546\" y2=\"259\" stroke=\"#c7d2fe\"/><circle cx=\"23\" cy=\"273\" r=\"9\" fill=\"#fbbf24\"/><text x=\"23\" y=\"277\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">1</text><text x=\"38\" y=\"277.5\" font-size=\"12\" fill=\"#1e1b4b\">Muscle fascicle</text><circle cx=\"23\" cy=\"297\" r=\"9\" fill=\"#fbbf24\"/><text x=\"23\" y=\"301\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">2</text><text x=\"38\" y=\"301.5\" font-size=\"12\" fill=\"#1e1b4b\">Muscle fibre (long, striated)</text><circle cx=\"23\" cy=\"321\" r=\"9\" fill=\"#fbbf24\"/><text x=\"23\" y=\"325\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">3</text><text x=\"38\" y=\"325.5\" font-size=\"12\" fill=\"#1e1b4b\">Myofibrils (inside one fibre)</text><circle cx=\"303\" cy=\"273\" r=\"9\" fill=\"#fbbf24\"/><text x=\"303\" y=\"277\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">4</text><text x=\"318\" y=\"277.5\" font-size=\"12\" fill=\"#1e1b4b\">Striations: A and I bands</text><circle cx=\"303\" cy=\"297\" r=\"9\" fill=\"#fbbf24\"/><text x=\"303\" y=\"301\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">5</text><text x=\"318\" y=\"301.5\" font-size=\"12\" fill=\"#1e1b4b\">Nuclei (pushed to the edge)</text><circle cx=\"303\" cy=\"321\" r=\"9\" fill=\"#fbbf24\"/><text x=\"303\" y=\"325\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">6</text><text x=\"318\" y=\"325.5\" font-size=\"12\" fill=\"#1e1b4b\">Perimysium sheath</text></svg>", "card2d": "<svg viewBox=\"0 0 560 336\" xmlns=\"http://www.w3.org/2000/svg\" font-family=\"inherit\"><rect x=\"0\" y=\"0\" width=\"560\" height=\"270\" rx=\"12\" fill=\"#f5f3ff\"/><text x=\"14\" y=\"22\" font-size=\"13\" font-weight=\"800\" fill=\"#3730a3\">Cardiac muscle</text><rect x=\"20\" y=\"55\" width=\"520\" height=\"40\" rx=\"20\" fill=\"#fecdd3\" stroke=\"#be123c\" stroke-width=\"2\"/><line x1=\"40\" y1=\"61\" x2=\"40\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"52\" y1=\"61\" x2=\"52\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"64\" y1=\"61\" x2=\"64\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"76\" y1=\"61\" x2=\"76\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"88\" y1=\"61\" x2=\"88\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"100\" y1=\"61\" x2=\"100\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"112\" y1=\"61\" x2=\"112\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"124\" y1=\"61\" x2=\"124\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"136\" y1=\"61\" x2=\"136\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"148\" y1=\"61\" x2=\"148\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"160\" y1=\"61\" x2=\"160\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"172\" y1=\"61\" x2=\"172\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"184\" y1=\"61\" x2=\"184\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"196\" y1=\"61\" x2=\"196\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"208\" y1=\"61\" x2=\"208\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"220\" y1=\"61\" x2=\"220\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"232\" y1=\"61\" x2=\"232\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"244\" y1=\"61\" x2=\"244\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"256\" y1=\"61\" x2=\"256\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"268\" y1=\"61\" x2=\"268\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"280\" y1=\"61\" x2=\"280\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"292\" y1=\"61\" x2=\"292\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"304\" y1=\"61\" x2=\"304\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"316\" y1=\"61\" x2=\"316\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"328\" y1=\"61\" x2=\"328\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"340\" y1=\"61\" x2=\"340\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"352\" y1=\"61\" x2=\"352\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"364\" y1=\"61\" x2=\"364\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"376\" y1=\"61\" x2=\"376\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"388\" y1=\"61\" x2=\"388\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"400\" y1=\"61\" x2=\"400\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"412\" y1=\"61\" x2=\"412\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"424\" y1=\"61\" x2=\"424\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"436\" y1=\"61\" x2=\"436\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"448\" y1=\"61\" x2=\"448\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"460\" y1=\"61\" x2=\"460\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"472\" y1=\"61\" x2=\"472\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"484\" y1=\"61\" x2=\"484\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"496\" y1=\"61\" x2=\"496\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"508\" y1=\"61\" x2=\"508\" y2=\"89\" stroke=\"#fff\" stroke-opacity=\".6\"/><rect x=\"20\" y=\"120\" width=\"520\" height=\"40\" rx=\"20\" fill=\"#fecdd3\" stroke=\"#be123c\" stroke-width=\"2\"/><line x1=\"40\" y1=\"126\" x2=\"40\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"52\" y1=\"126\" x2=\"52\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"64\" y1=\"126\" x2=\"64\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"76\" y1=\"126\" x2=\"76\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"88\" y1=\"126\" x2=\"88\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"100\" y1=\"126\" x2=\"100\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"112\" y1=\"126\" x2=\"112\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"124\" y1=\"126\" x2=\"124\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"136\" y1=\"126\" x2=\"136\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"148\" y1=\"126\" x2=\"148\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"160\" y1=\"126\" x2=\"160\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"172\" y1=\"126\" x2=\"172\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"184\" y1=\"126\" x2=\"184\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"196\" y1=\"126\" x2=\"196\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"208\" y1=\"126\" x2=\"208\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"220\" y1=\"126\" x2=\"220\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"232\" y1=\"126\" x2=\"232\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"244\" y1=\"126\" x2=\"244\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"256\" y1=\"126\" x2=\"256\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"268\" y1=\"126\" x2=\"268\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"280\" y1=\"126\" x2=\"280\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"292\" y1=\"126\" x2=\"292\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"304\" y1=\"126\" x2=\"304\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"316\" y1=\"126\" x2=\"316\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"328\" y1=\"126\" x2=\"328\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"340\" y1=\"126\" x2=\"340\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"352\" y1=\"126\" x2=\"352\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"364\" y1=\"126\" x2=\"364\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"376\" y1=\"126\" x2=\"376\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"388\" y1=\"126\" x2=\"388\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"400\" y1=\"126\" x2=\"400\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"412\" y1=\"126\" x2=\"412\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"424\" y1=\"126\" x2=\"424\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"436\" y1=\"126\" x2=\"436\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"448\" y1=\"126\" x2=\"448\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"460\" y1=\"126\" x2=\"460\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"472\" y1=\"126\" x2=\"472\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"484\" y1=\"126\" x2=\"484\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"496\" y1=\"126\" x2=\"496\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"508\" y1=\"126\" x2=\"508\" y2=\"154\" stroke=\"#fff\" stroke-opacity=\".6\"/><rect x=\"20\" y=\"185\" width=\"520\" height=\"40\" rx=\"20\" fill=\"#fecdd3\" stroke=\"#be123c\" stroke-width=\"2\"/><line x1=\"40\" y1=\"191\" x2=\"40\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"52\" y1=\"191\" x2=\"52\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"64\" y1=\"191\" x2=\"64\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"76\" y1=\"191\" x2=\"76\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"88\" y1=\"191\" x2=\"88\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"100\" y1=\"191\" x2=\"100\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"112\" y1=\"191\" x2=\"112\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"124\" y1=\"191\" x2=\"124\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"136\" y1=\"191\" x2=\"136\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"148\" y1=\"191\" x2=\"148\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"160\" y1=\"191\" x2=\"160\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"172\" y1=\"191\" x2=\"172\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"184\" y1=\"191\" x2=\"184\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"196\" y1=\"191\" x2=\"196\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"208\" y1=\"191\" x2=\"208\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"220\" y1=\"191\" x2=\"220\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"232\" y1=\"191\" x2=\"232\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"244\" y1=\"191\" x2=\"244\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"256\" y1=\"191\" x2=\"256\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"268\" y1=\"191\" x2=\"268\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"280\" y1=\"191\" x2=\"280\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"292\" y1=\"191\" x2=\"292\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"304\" y1=\"191\" x2=\"304\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"316\" y1=\"191\" x2=\"316\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"328\" y1=\"191\" x2=\"328\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"340\" y1=\"191\" x2=\"340\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"352\" y1=\"191\" x2=\"352\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"364\" y1=\"191\" x2=\"364\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"376\" y1=\"191\" x2=\"376\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"388\" y1=\"191\" x2=\"388\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"400\" y1=\"191\" x2=\"400\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"412\" y1=\"191\" x2=\"412\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"424\" y1=\"191\" x2=\"424\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"436\" y1=\"191\" x2=\"436\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"448\" y1=\"191\" x2=\"448\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"460\" y1=\"191\" x2=\"460\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"472\" y1=\"191\" x2=\"472\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"484\" y1=\"191\" x2=\"484\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"496\" y1=\"191\" x2=\"496\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><line x1=\"508\" y1=\"191\" x2=\"508\" y2=\"219\" stroke=\"#fff\" stroke-opacity=\".6\"/><rect x=\"110\" y=\"90\" width=\"30\" height=\"40\" fill=\"#fecdd3\" stroke=\"#be123c\" stroke-width=\"2\"/><rect x=\"112\" y=\"93\" width=\"26\" height=\"34\" fill=\"#fecdd3\"/><rect x=\"420\" y=\"90\" width=\"30\" height=\"40\" fill=\"#fecdd3\" stroke=\"#be123c\" stroke-width=\"2\"/><rect x=\"422\" y=\"93\" width=\"26\" height=\"34\" fill=\"#fecdd3\"/><rect x=\"110\" y=\"155\" width=\"30\" height=\"40\" fill=\"#fecdd3\" stroke=\"#be123c\" stroke-width=\"2\"/><rect x=\"112\" y=\"158\" width=\"26\" height=\"34\" fill=\"#fecdd3\"/><rect x=\"420\" y=\"155\" width=\"30\" height=\"40\" fill=\"#fecdd3\" stroke=\"#be123c\" stroke-width=\"2\"/><rect x=\"422\" y=\"158\" width=\"26\" height=\"34\" fill=\"#fecdd3\"/><path d=\"M230 55 l8 10 l-8 10 l8 10 l-8 10\" fill=\"none\" stroke=\"#4c1d95\" stroke-width=\"4\"/><path d=\"M230 120 l8 10 l-8 10 l8 10 l-8 10\" fill=\"none\" stroke=\"#4c1d95\" stroke-width=\"4\"/><path d=\"M230 185 l8 10 l-8 10 l8 10 l-8 10\" fill=\"none\" stroke=\"#4c1d95\" stroke-width=\"4\"/><path d=\"M340 55 l8 10 l-8 10 l8 10 l-8 10\" fill=\"none\" stroke=\"#4c1d95\" stroke-width=\"4\"/><path d=\"M340 120 l8 10 l-8 10 l8 10 l-8 10\" fill=\"none\" stroke=\"#4c1d95\" stroke-width=\"4\"/><path d=\"M340 185 l8 10 l-8 10 l8 10 l-8 10\" fill=\"none\" stroke=\"#4c1d95\" stroke-width=\"4\"/><ellipse cx=\"80\" cy=\"75\" rx=\"16\" ry=\"9\" fill=\"#7c3aed\"/><ellipse cx=\"290\" cy=\"140\" rx=\"16\" ry=\"9\" fill=\"#7c3aed\"/><ellipse cx=\"470\" cy=\"75\" rx=\"16\" ry=\"9\" fill=\"#7c3aed\"/><ellipse cx=\"180\" cy=\"205\" rx=\"16\" ry=\"9\" fill=\"#7c3aed\"/><ellipse cx=\"470\" cy=\"205\" rx=\"16\" ry=\"9\" fill=\"#7c3aed\"/><line x1=\"275\" y1=\"25\" x2=\"275\" y2=\"60\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"275\" cy=\"60\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"275\" cy=\"25\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"275\" y=\"29.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">1</text><line x1=\"235\" y1=\"250\" x2=\"237\" y2=\"205\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"237\" cy=\"205\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"235\" cy=\"250\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"235\" y=\"254.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">2</text><line x1=\"520\" y1=\"150\" x2=\"480\" y2=\"140\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"480\" cy=\"140\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"520\" cy=\"150\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"520\" y=\"154.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">3</text><line x1=\"60\" y1=\"150\" x2=\"60\" y2=\"128\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"60\" cy=\"128\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"60\" cy=\"150\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"60\" y=\"154.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">4</text><line x1=\"14\" y1=\"274\" x2=\"546\" y2=\"274\" stroke=\"#c7d2fe\"/><circle cx=\"23\" cy=\"288\" r=\"9\" fill=\"#fbbf24\"/><text x=\"23\" y=\"292\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">1</text><text x=\"38\" y=\"292.5\" font-size=\"12\" fill=\"#1e1b4b\">Branched fibres (network)</text><circle cx=\"23\" cy=\"312\" r=\"9\" fill=\"#fbbf24\"/><text x=\"23\" y=\"316\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">2</text><text x=\"38\" y=\"316.5\" font-size=\"12\" fill=\"#1e1b4b\">Intercalated discs (step junctions)</text><circle cx=\"303\" cy=\"288\" r=\"9\" fill=\"#fbbf24\"/><text x=\"303\" y=\"292\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">3</text><text x=\"318\" y=\"292.5\" font-size=\"12\" fill=\"#1e1b4b\">Central nucleus</text><circle cx=\"303\" cy=\"312\" r=\"9\" fill=\"#fbbf24\"/><text x=\"303\" y=\"316\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">4</text><text x=\"318\" y=\"316.5\" font-size=\"12\" fill=\"#1e1b4b\">Faint striations</text></svg>", "smooth2d": "<svg viewBox=\"0 0 560 316\" xmlns=\"http://www.w3.org/2000/svg\" font-family=\"inherit\"><rect x=\"0\" y=\"0\" width=\"560\" height=\"250\" rx=\"12\" fill=\"#f5f3ff\"/><text x=\"14\" y=\"22\" font-size=\"13\" font-weight=\"800\" fill=\"#3730a3\">Smooth muscle cells</text><g transform=\"translate(160,100) rotate(-8) scale(.7,.9)\"><path d=\"M-150 0 Q0 -46 150 0 Q0 46 -150 0Z\" fill=\"#ddd6fe\" stroke=\"#6d28d9\" stroke-width=\"2.5\"/><path d=\"M-30 0 q8 -14 15 0 t15 0 t15 0 t15 0 t15 0\" fill=\"none\" stroke=\"#4c1d95\" stroke-width=\"5\" transform=\"scale(1,1)\"/><ellipse cx=\"0\" cy=\"0\" rx=\"62\" ry=\"15\" fill=\"none\" stroke=\"#7c3aed\" stroke-dasharray=\"3 3\"/><circle cx=\"-90\" cy=\"-3\" r=\"2.6\" fill=\"#be185d\"/><circle cx=\"-70\" cy=\"4\" r=\"2.6\" fill=\"#be185d\"/><circle cx=\"-110\" cy=\"2\" r=\"2.6\" fill=\"#be185d\"/><circle cx=\"80\" cy=\"-4\" r=\"2.6\" fill=\"#be185d\"/><circle cx=\"100\" cy=\"3\" r=\"2.6\" fill=\"#be185d\"/><circle cx=\"120\" cy=\"-1\" r=\"2.6\" fill=\"#be185d\"/><circle cx=\"-40\" cy=\"-8\" r=\"2.6\" fill=\"#be185d\"/><circle cx=\"40\" cy=\"9\" r=\"2.6\" fill=\"#be185d\"/></g><g transform=\"translate(300,165) rotate(6) scale(.7,.9)\"><path d=\"M-150 0 Q0 -46 150 0 Q0 46 -150 0Z\" fill=\"#ddd6fe\" stroke=\"#6d28d9\" stroke-width=\"2.5\"/><path d=\"M-30 0 q8 -14 15 0 t15 0 t15 0 t15 0 t15 0\" fill=\"none\" stroke=\"#4c1d95\" stroke-width=\"5\" transform=\"scale(1,1)\"/><ellipse cx=\"0\" cy=\"0\" rx=\"62\" ry=\"15\" fill=\"none\" stroke=\"#7c3aed\" stroke-dasharray=\"3 3\"/><circle cx=\"-90\" cy=\"-3\" r=\"2.6\" fill=\"#be185d\"/><circle cx=\"-70\" cy=\"4\" r=\"2.6\" fill=\"#be185d\"/><circle cx=\"-110\" cy=\"2\" r=\"2.6\" fill=\"#be185d\"/><circle cx=\"80\" cy=\"-4\" r=\"2.6\" fill=\"#be185d\"/><circle cx=\"100\" cy=\"3\" r=\"2.6\" fill=\"#be185d\"/><circle cx=\"120\" cy=\"-1\" r=\"2.6\" fill=\"#be185d\"/><circle cx=\"-40\" cy=\"-8\" r=\"2.6\" fill=\"#be185d\"/><circle cx=\"40\" cy=\"9\" r=\"2.6\" fill=\"#be185d\"/></g><g transform=\"translate(410,85) rotate(-4) scale(.7,.9)\"><path d=\"M-150 0 Q0 -46 150 0 Q0 46 -150 0Z\" fill=\"#ddd6fe\" stroke=\"#6d28d9\" stroke-width=\"2.5\"/><path d=\"M-30 0 q8 -14 15 0 t15 0 t15 0 t15 0 t15 0\" fill=\"none\" stroke=\"#4c1d95\" stroke-width=\"5\" transform=\"scale(1,1)\"/><ellipse cx=\"0\" cy=\"0\" rx=\"62\" ry=\"15\" fill=\"none\" stroke=\"#7c3aed\" stroke-dasharray=\"3 3\"/><circle cx=\"-90\" cy=\"-3\" r=\"2.6\" fill=\"#be185d\"/><circle cx=\"-70\" cy=\"4\" r=\"2.6\" fill=\"#be185d\"/><circle cx=\"-110\" cy=\"2\" r=\"2.6\" fill=\"#be185d\"/><circle cx=\"80\" cy=\"-4\" r=\"2.6\" fill=\"#be185d\"/><circle cx=\"100\" cy=\"3\" r=\"2.6\" fill=\"#be185d\"/><circle cx=\"120\" cy=\"-1\" r=\"2.6\" fill=\"#be185d\"/><circle cx=\"-40\" cy=\"-8\" r=\"2.6\" fill=\"#be185d\"/><circle cx=\"40\" cy=\"9\" r=\"2.6\" fill=\"#be185d\"/></g><line x1=\"40\" y1=\"40\" x2=\"70\" y2=\"100\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"70\" cy=\"100\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"40\" cy=\"40\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"40\" y=\"44.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">1</text><line x1=\"330\" y1=\"40\" x2=\"330\" y2=\"165\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"330\" cy=\"165\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"330\" cy=\"40\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"330\" y=\"44.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">2</text><line x1=\"500\" y1=\"215\" x2=\"400\" y2=\"175\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"400\" cy=\"175\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"500\" cy=\"215\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"500\" y=\"219.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">3</text><line x1=\"60\" y1=\"225\" x2=\"130\" y2=\"115\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"130\" cy=\"115\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"60\" cy=\"225\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"60\" y=\"229.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">4</text><line x1=\"14\" y1=\"254\" x2=\"546\" y2=\"254\" stroke=\"#c7d2fe\"/><circle cx=\"23\" cy=\"268\" r=\"9\" fill=\"#fbbf24\"/><text x=\"23\" y=\"272\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">1</text><text x=\"38\" y=\"272.5\" font-size=\"12\" fill=\"#1e1b4b\">Fusiform (spindle) cell</text><circle cx=\"23\" cy=\"292\" r=\"9\" fill=\"#fbbf24\"/><text x=\"23\" y=\"296\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">2</text><text x=\"38\" y=\"296.5\" font-size=\"12\" fill=\"#1e1b4b\">Central corkscrew nucleus</text><circle cx=\"303\" cy=\"268\" r=\"9\" fill=\"#fbbf24\"/><text x=\"303\" y=\"272\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">3</text><text x=\"318\" y=\"272.5\" font-size=\"12\" fill=\"#1e1b4b\">Dense bodies</text><circle cx=\"303\" cy=\"292\" r=\"9\" fill=\"#fbbf24\"/><text x=\"303\" y=\"296\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">4</text><text x=\"318\" y=\"296.5\" font-size=\"12\" fill=\"#1e1b4b\">No striations (smooth)</text></svg>", "gantry2d": "<svg viewBox=\"0 0 560 414\" xmlns=\"http://www.w3.org/2000/svg\" font-family=\"inherit\"><rect x=\"0\" y=\"0\" width=\"560\" height=\"300\" rx=\"12\" fill=\"#f5f3ff\"/><text x=\"14\" y=\"22\" font-size=\"13\" font-weight=\"800\" fill=\"#3730a3\">CT gantry (front view)</text><rect x=\"90\" y=\"40\" width=\"270\" height=\"230\" rx=\"30\" fill=\"#e0e7ff\" stroke=\"#4338ca\" stroke-width=\"4\"/><circle cx=\"225\" cy=\"155\" r=\"85\" fill=\"#312e81\" stroke=\"#1e1b4b\" stroke-width=\"3\"/><circle cx=\"225\" cy=\"155\" r=\"62\" fill=\"#f5f3ff\" stroke=\"#7c3aed\" stroke-width=\"2\"/><circle cx=\"225\" cy=\"155\" r=\"105\" fill=\"none\" stroke=\"#6366f1\" stroke-dasharray=\"5 4\"/><rect x=\"209\" y=\"48\" width=\"32\" height=\"28\" rx=\"5\" fill=\"#f87171\" stroke=\"#991b1b\" stroke-width=\"2\"/><path d=\"M225 76 L195 215 M225 76 L255 215\" stroke=\"#f87171\" stroke-width=\"1.5\" stroke-dasharray=\"4 3\"/><path d=\"M170 232 A105 105 0 0 0 280 232\" fill=\"none\" stroke=\"#16a34a\" stroke-width=\"9\"/><rect x=\"130\" y=\"188\" width=\"190\" height=\"9\" rx=\"3\" fill=\"#9ca3af\" stroke=\"#4b5563\" stroke-width=\"1.5\"/><rect x=\"110\" y=\"196\" width=\"230\" height=\"12\" fill=\"#6b7280\"/><circle cx=\"225\" cy=\"173\" r=\"13\" fill=\"#fdba74\" stroke=\"#9a3412\" stroke-width=\"2\"/><rect x=\"190\" y=\"182\" width=\"70\" height=\"8\" rx=\"4\" fill=\"#fed7aa\" stroke=\"#9a3412\"/><rect x=\"400\" y=\"95\" width=\"120\" height=\"120\" rx=\"10\" fill=\"#ede9fe\" stroke=\"#6d28d9\" stroke-width=\"3\"/><rect x=\"414\" y=\"108\" width=\"92\" height=\"12\" rx=\"3\" fill=\"#a78bfa\"/><rect x=\"414\" y=\"130\" width=\"92\" height=\"12\" rx=\"3\" fill=\"#a78bfa\"/><rect x=\"414\" y=\"152\" width=\"92\" height=\"12\" rx=\"3\" fill=\"#a78bfa\"/><rect x=\"414\" y=\"174\" width=\"92\" height=\"12\" rx=\"3\" fill=\"#a78bfa\"/><rect x=\"414\" y=\"196\" width=\"92\" height=\"12\" rx=\"3\" fill=\"#a78bfa\"/><line x1=\"360\" y1=\"155\" x2=\"400\" y2=\"155\" stroke=\"#6d28d9\" stroke-width=\"3\" stroke-dasharray=\"5 3\"/><line x1=\"50\" y1=\"50\" x2=\"95\" y2=\"70\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"95\" cy=\"70\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"50\" cy=\"50\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"50\" y=\"54.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">1</text><line x1=\"225\" y1=\"282\" x2=\"225\" y2=\"155\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"225\" cy=\"155\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"225\" cy=\"282\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"225\" y=\"286.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">2</text><line x1=\"310\" y1=\"40\" x2=\"243\" y2=\"60\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"243\" cy=\"60\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"310\" cy=\"40\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"310\" y=\"44.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">3</text><line x1=\"60\" y1=\"255\" x2=\"185\" y2=\"225\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"185\" cy=\"225\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"60\" cy=\"255\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"60\" y=\"259.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">4</text><line x1=\"380\" y1=\"265\" x2=\"300\" y2=\"205\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"300\" cy=\"205\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"380\" cy=\"265\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"380\" y=\"269.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">5</text><line x1=\"420\" y1=\"250\" x2=\"238\" y2=\"176\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"238\" cy=\"176\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"420\" cy=\"250\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"420\" y=\"254.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">6</text><line x1=\"460\" y1=\"70\" x2=\"460\" y2=\"95\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"460\" cy=\"95\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"460\" cy=\"70\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"460\" y=\"74.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">7</text><line x1=\"14\" y1=\"304\" x2=\"546\" y2=\"304\" stroke=\"#c7d2fe\"/><circle cx=\"23\" cy=\"318\" r=\"9\" fill=\"#fbbf24\"/><text x=\"23\" y=\"322\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">1</text><text x=\"38\" y=\"322.5\" font-size=\"12\" fill=\"#1e1b4b\">Gantry housing</text><circle cx=\"23\" cy=\"342\" r=\"9\" fill=\"#fbbf24\"/><text x=\"23\" y=\"346\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">2</text><text x=\"38\" y=\"346.5\" font-size=\"12\" fill=\"#1e1b4b\">Bore (aperture)</text><circle cx=\"23\" cy=\"366\" r=\"9\" fill=\"#fbbf24\"/><text x=\"23\" y=\"370\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">3</text><text x=\"38\" y=\"370.5\" font-size=\"12\" fill=\"#1e1b4b\">X-ray tube (rotates inside)</text><circle cx=\"23\" cy=\"390\" r=\"9\" fill=\"#fbbf24\"/><text x=\"23\" y=\"394\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">4</text><text x=\"38\" y=\"394.5\" font-size=\"12\" fill=\"#1e1b4b\">Detector array</text><circle cx=\"303\" cy=\"318\" r=\"9\" fill=\"#fbbf24\"/><text x=\"303\" y=\"322\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">5</text><text x=\"318\" y=\"322.5\" font-size=\"12\" fill=\"#1e1b4b\">Patient table</text><circle cx=\"303\" cy=\"342\" r=\"9\" fill=\"#fbbf24\"/><text x=\"303\" y=\"346\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">6</text><text x=\"318\" y=\"346.5\" font-size=\"12\" fill=\"#1e1b4b\">Patient (head first)</text><circle cx=\"303\" cy=\"366\" r=\"9\" fill=\"#fbbf24\"/><text x=\"303\" y=\"370\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">7</text><text x=\"318\" y=\"370.5\" font-size=\"12\" fill=\"#1e1b4b\">DAS cabinet</text></svg>", "brain2d": "<svg viewBox=\"0 0 560 330\" xmlns=\"http://www.w3.org/2000/svg\" font-family=\"inherit\"><rect x=\"0\" y=\"0\" width=\"560\" height=\"240\" rx=\"12\" fill=\"#f5f3ff\"/><text x=\"14\" y=\"22\" font-size=\"13\" font-weight=\"800\" fill=\"#3730a3\">Brain cut into slices</text><text x=\"20\" y=\"48\" font-size=\"11\" fill=\"#3730a3\" font-weight=\"700\">Side view</text><text x=\"215\" y=\"48\" font-size=\"11\" fill=\"#3730a3\" font-weight=\"700\">Top view</text><text x=\"370\" y=\"48\" font-size=\"11\" fill=\"#3730a3\" font-weight=\"700\">CT slices</text><path d=\"M30 130 C30 70 90 58 140 62 C190 66 205 100 195 135 C190 155 160 160 120 160 C70 160 30 160 30 130Z\" fill=\"#fbcfe8\" stroke=\"#be185d\" stroke-width=\"3\"/><path d=\"M55 110 q15 -18 30 0 t30 0 t30 0 M50 135 q15 -16 30 0 t30 0 t30 0\" fill=\"none\" stroke=\"#be185d\" stroke-width=\"2\"/><path d=\"M140 165 C140 150 185 148 195 162 C200 180 175 192 150 186 C140 182 138 172 140 165Z\" fill=\"#c4b5fd\" stroke=\"#6d28d9\" stroke-width=\"2.5\"/><path d=\"M146 168 h40 M146 177 h38\" stroke=\"#6d28d9\" stroke-width=\"1.2\"/><path d=\"M100 160 L112 215 L134 215 L130 160Z\" fill=\"#fde68a\" stroke=\"#b45309\" stroke-width=\"2.5\"/><line x1=\"70\" y1=\"55\" x2=\"70\" y2=\"165\" stroke=\"#2563eb\" stroke-width=\"2\" stroke-dasharray=\"5 4\"/><line x1=\"110\" y1=\"55\" x2=\"110\" y2=\"165\" stroke=\"#2563eb\" stroke-width=\"2\" stroke-dasharray=\"5 4\"/><line x1=\"150\" y1=\"55\" x2=\"150\" y2=\"165\" stroke=\"#2563eb\" stroke-width=\"2\" stroke-dasharray=\"5 4\"/><ellipse cx=\"270\" cy=\"135\" rx=\"55\" ry=\"75\" fill=\"#fbcfe8\" stroke=\"#be185d\" stroke-width=\"3\"/><path d=\"M270 62 v146\" stroke=\"#831843\" stroke-width=\"4\"/><path d=\"M232 105 q10 -10 20 0 t0 22 t0 22 M308 105 q-10 -10 -20 0 t0 22 t0 22\" fill=\"none\" stroke=\"#be185d\" stroke-width=\"2\"/><ellipse cx=\"440\" cy=\"92\" rx=\"55\" ry=\"24\" fill=\"#e5e7eb\" stroke=\"#374151\" stroke-width=\"2\"/><ellipse cx=\"440\" cy=\"92\" rx=\"38\" ry=\"15\" fill=\"#6b7280\"/><path d=\"M412 92 q28 -12 56 0\" stroke=\"#d1d5db\" stroke-width=\"2\" fill=\"none\"/><ellipse cx=\"440\" cy=\"147\" rx=\"55\" ry=\"24\" fill=\"#e5e7eb\" stroke=\"#374151\" stroke-width=\"2\"/><ellipse cx=\"440\" cy=\"147\" rx=\"38\" ry=\"15\" fill=\"#6b7280\"/><path d=\"M412 147 q28 -12 56 0\" stroke=\"#d1d5db\" stroke-width=\"2\" fill=\"none\"/><ellipse cx=\"440\" cy=\"202\" rx=\"55\" ry=\"24\" fill=\"#e5e7eb\" stroke=\"#374151\" stroke-width=\"2\"/><ellipse cx=\"440\" cy=\"202\" rx=\"38\" ry=\"15\" fill=\"#6b7280\"/><path d=\"M412 202 q28 -12 56 0\" stroke=\"#d1d5db\" stroke-width=\"2\" fill=\"none\"/><line x1=\"205\" y1=\"95\" x2=\"160\" y2=\"100\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"160\" cy=\"100\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"205\" cy=\"95\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"205\" y=\"99.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">1</text><line x1=\"335\" y1=\"38\" x2=\"272\" y2=\"70\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"272\" cy=\"70\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"335\" cy=\"38\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"335\" y=\"42.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">2</text><line x1=\"225\" y1=\"215\" x2=\"170\" y2=\"175\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"170\" cy=\"175\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"225\" cy=\"215\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"225\" y=\"219.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">3</text><line x1=\"60\" y1=\"215\" x2=\"118\" y2=\"195\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"118\" cy=\"195\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"60\" cy=\"215\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"60\" y=\"219.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">4</text><line x1=\"15\" y1=\"95\" x2=\"69\" y2=\"90\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"69\" cy=\"90\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"15\" cy=\"95\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"15\" y=\"99.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">5</text><line x1=\"525\" y1=\"120\" x2=\"492\" y2=\"130\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"492\" cy=\"130\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"525\" cy=\"120\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"525\" y=\"124.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">6</text><line x1=\"14\" y1=\"244\" x2=\"546\" y2=\"244\" stroke=\"#c7d2fe\"/><circle cx=\"23\" cy=\"258\" r=\"9\" fill=\"#fbbf24\"/><text x=\"23\" y=\"262\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">1</text><text x=\"38\" y=\"262.5\" font-size=\"12\" fill=\"#1e1b4b\">Cerebrum (gyri and sulci)</text><circle cx=\"23\" cy=\"282\" r=\"9\" fill=\"#fbbf24\"/><text x=\"23\" y=\"286\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">2</text><text x=\"38\" y=\"286.5\" font-size=\"12\" fill=\"#1e1b4b\">Longitudinal fissure</text><circle cx=\"23\" cy=\"306\" r=\"9\" fill=\"#fbbf24\"/><text x=\"23\" y=\"310\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">3</text><text x=\"38\" y=\"310.5\" font-size=\"12\" fill=\"#1e1b4b\">Cerebellum</text><circle cx=\"303\" cy=\"258\" r=\"9\" fill=\"#fbbf24\"/><text x=\"303\" y=\"262\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">4</text><text x=\"318\" y=\"262.5\" font-size=\"12\" fill=\"#1e1b4b\">Brainstem</text><circle cx=\"303\" cy=\"282\" r=\"9\" fill=\"#fbbf24\"/><text x=\"303\" y=\"286\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">5</text><text x=\"318\" y=\"286.5\" font-size=\"12\" fill=\"#1e1b4b\">Slice planes</text><circle cx=\"303\" cy=\"306\" r=\"9\" fill=\"#fbbf24\"/><text x=\"303\" y=\"310\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">6</text><text x=\"318\" y=\"310.5\" font-size=\"12\" fill=\"#1e1b4b\">CT slices (gray + white matter)</text></svg>", "epi2d": "<svg viewBox=\"0 0 560 390\" xmlns=\"http://www.w3.org/2000/svg\" font-family=\"inherit\"><rect x=\"0\" y=\"0\" width=\"560\" height=\"300\" rx=\"12\" fill=\"#f5f3ff\"/><text x=\"14\" y=\"22\" font-size=\"13\" font-weight=\"800\" fill=\"#3730a3\">Simple vs stratified epithelium</text><rect x=\"30\" y=\"195\" width=\"500\" height=\"10\" fill=\"#fbbf24\" stroke=\"#b45309\" stroke-width=\"1.5\"/><rect x=\"30\" y=\"205\" width=\"500\" height=\"58\" fill=\"#fef3c7\" stroke=\"#d97706\" stroke-width=\"1\"/><path d=\"M40 215 q20 -8 40 0 t40 8\" fill=\"none\" stroke=\"#f59e0b\" stroke-width=\"2\"/><path d=\"M160 215 q20 -8 40 0 t40 8\" fill=\"none\" stroke=\"#f59e0b\" stroke-width=\"2\"/><path d=\"M280 215 q20 -8 40 0 t40 8\" fill=\"none\" stroke=\"#f59e0b\" stroke-width=\"2\"/><path d=\"M400 215 q20 -8 40 0 t40 8\" fill=\"none\" stroke=\"#f59e0b\" stroke-width=\"2\"/><ellipse cx=\"90\" cy=\"240\" rx=\"9\" ry=\"4\" fill=\"#92400e\"/><ellipse cx=\"230\" cy=\"246\" rx=\"9\" ry=\"4\" fill=\"#92400e\"/><ellipse cx=\"350\" cy=\"238\" rx=\"9\" ry=\"4\" fill=\"#92400e\"/><ellipse cx=\"470\" cy=\"244\" rx=\"9\" ry=\"4\" fill=\"#92400e\"/><rect x=\"50\" y=\"105\" width=\"28\" height=\"90\" rx=\"9\" fill=\"#c4b5fd\" stroke=\"#6d28d9\" stroke-width=\"2\"/><ellipse cx=\"64\" cy=\"170\" rx=\"8\" ry=\"10\" fill=\"#5b21b6\"/><rect x=\"90\" y=\"105\" width=\"28\" height=\"90\" rx=\"9\" fill=\"#c4b5fd\" stroke=\"#6d28d9\" stroke-width=\"2\"/><ellipse cx=\"104\" cy=\"170\" rx=\"8\" ry=\"10\" fill=\"#5b21b6\"/><rect x=\"130\" y=\"105\" width=\"28\" height=\"90\" rx=\"9\" fill=\"#c4b5fd\" stroke=\"#6d28d9\" stroke-width=\"2\"/><ellipse cx=\"144\" cy=\"170\" rx=\"8\" ry=\"10\" fill=\"#5b21b6\"/><rect x=\"170\" y=\"105\" width=\"28\" height=\"90\" rx=\"9\" fill=\"#c4b5fd\" stroke=\"#6d28d9\" stroke-width=\"2\"/><ellipse cx=\"184\" cy=\"170\" rx=\"8\" ry=\"10\" fill=\"#5b21b6\"/><rect x=\"210\" y=\"105\" width=\"28\" height=\"90\" rx=\"9\" fill=\"#c4b5fd\" stroke=\"#6d28d9\" stroke-width=\"2\"/><ellipse cx=\"224\" cy=\"170\" rx=\"8\" ry=\"10\" fill=\"#5b21b6\"/><rect x=\"250\" y=\"105\" width=\"28\" height=\"90\" rx=\"9\" fill=\"#c4b5fd\" stroke=\"#6d28d9\" stroke-width=\"2\"/><ellipse cx=\"264\" cy=\"170\" rx=\"8\" ry=\"10\" fill=\"#5b21b6\"/><line x1=\"290\" y1=\"60\" x2=\"290\" y2=\"205\" stroke=\"#6366f1\" stroke-dasharray=\"4 4\"/><ellipse cx=\"312\" cy=\"185\" rx=\"17\" ry=\"9\" fill=\"#ddd6fe\" stroke=\"#6d28d9\" stroke-width=\"1.6\"/><circle cx=\"312\" cy=\"185\" r=\"3\" fill=\"#5b21b6\"/><ellipse cx=\"348\" cy=\"185\" rx=\"17\" ry=\"9\" fill=\"#ddd6fe\" stroke=\"#6d28d9\" stroke-width=\"1.6\"/><circle cx=\"348\" cy=\"185\" r=\"3\" fill=\"#5b21b6\"/><ellipse cx=\"384\" cy=\"185\" rx=\"17\" ry=\"9\" fill=\"#ddd6fe\" stroke=\"#6d28d9\" stroke-width=\"1.6\"/><circle cx=\"384\" cy=\"185\" r=\"3\" fill=\"#5b21b6\"/><ellipse cx=\"420\" cy=\"185\" rx=\"17\" ry=\"9\" fill=\"#ddd6fe\" stroke=\"#6d28d9\" stroke-width=\"1.6\"/><circle cx=\"420\" cy=\"185\" r=\"3\" fill=\"#5b21b6\"/><ellipse cx=\"456\" cy=\"185\" rx=\"17\" ry=\"9\" fill=\"#ddd6fe\" stroke=\"#6d28d9\" stroke-width=\"1.6\"/><circle cx=\"456\" cy=\"185\" r=\"3\" fill=\"#5b21b6\"/><ellipse cx=\"492\" cy=\"185\" rx=\"17\" ry=\"9\" fill=\"#ddd6fe\" stroke=\"#6d28d9\" stroke-width=\"1.6\"/><circle cx=\"492\" cy=\"185\" r=\"3\" fill=\"#5b21b6\"/><ellipse cx=\"322\" cy=\"165\" rx=\"17\" ry=\"9\" fill=\"#ddd6fe\" stroke=\"#6d28d9\" stroke-width=\"1.6\"/><circle cx=\"322\" cy=\"165\" r=\"3\" fill=\"#5b21b6\"/><ellipse cx=\"358\" cy=\"165\" rx=\"17\" ry=\"9\" fill=\"#ddd6fe\" stroke=\"#6d28d9\" stroke-width=\"1.6\"/><circle cx=\"358\" cy=\"165\" r=\"3\" fill=\"#5b21b6\"/><ellipse cx=\"394\" cy=\"165\" rx=\"17\" ry=\"9\" fill=\"#ddd6fe\" stroke=\"#6d28d9\" stroke-width=\"1.6\"/><circle cx=\"394\" cy=\"165\" r=\"3\" fill=\"#5b21b6\"/><ellipse cx=\"430\" cy=\"165\" rx=\"17\" ry=\"9\" fill=\"#ddd6fe\" stroke=\"#6d28d9\" stroke-width=\"1.6\"/><circle cx=\"430\" cy=\"165\" r=\"3\" fill=\"#5b21b6\"/><ellipse cx=\"466\" cy=\"165\" rx=\"17\" ry=\"9\" fill=\"#ddd6fe\" stroke=\"#6d28d9\" stroke-width=\"1.6\"/><circle cx=\"466\" cy=\"165\" r=\"3\" fill=\"#5b21b6\"/><ellipse cx=\"502\" cy=\"165\" rx=\"17\" ry=\"9\" fill=\"#ddd6fe\" stroke=\"#6d28d9\" stroke-width=\"1.6\"/><circle cx=\"502\" cy=\"165\" r=\"3\" fill=\"#5b21b6\"/><ellipse cx=\"312\" cy=\"145\" rx=\"17\" ry=\"9\" fill=\"#e9d5ff\" stroke=\"#6d28d9\" stroke-width=\"1.6\"/><circle cx=\"312\" cy=\"145\" r=\"3\" fill=\"#5b21b6\"/><ellipse cx=\"348\" cy=\"145\" rx=\"17\" ry=\"9\" fill=\"#e9d5ff\" stroke=\"#6d28d9\" stroke-width=\"1.6\"/><circle cx=\"348\" cy=\"145\" r=\"3\" fill=\"#5b21b6\"/><ellipse cx=\"384\" cy=\"145\" rx=\"17\" ry=\"9\" fill=\"#e9d5ff\" stroke=\"#6d28d9\" stroke-width=\"1.6\"/><circle cx=\"384\" cy=\"145\" r=\"3\" fill=\"#5b21b6\"/><ellipse cx=\"420\" cy=\"145\" rx=\"17\" ry=\"9\" fill=\"#e9d5ff\" stroke=\"#6d28d9\" stroke-width=\"1.6\"/><circle cx=\"420\" cy=\"145\" r=\"3\" fill=\"#5b21b6\"/><ellipse cx=\"456\" cy=\"145\" rx=\"17\" ry=\"9\" fill=\"#e9d5ff\" stroke=\"#6d28d9\" stroke-width=\"1.6\"/><circle cx=\"456\" cy=\"145\" r=\"3\" fill=\"#5b21b6\"/><ellipse cx=\"492\" cy=\"145\" rx=\"17\" ry=\"9\" fill=\"#e9d5ff\" stroke=\"#6d28d9\" stroke-width=\"1.6\"/><circle cx=\"492\" cy=\"145\" r=\"3\" fill=\"#5b21b6\"/><ellipse cx=\"322\" cy=\"125\" rx=\"17\" ry=\"9\" fill=\"#e9d5ff\" stroke=\"#6d28d9\" stroke-width=\"1.6\"/><circle cx=\"322\" cy=\"125\" r=\"3\" fill=\"#5b21b6\"/><ellipse cx=\"358\" cy=\"125\" rx=\"17\" ry=\"9\" fill=\"#e9d5ff\" stroke=\"#6d28d9\" stroke-width=\"1.6\"/><circle cx=\"358\" cy=\"125\" r=\"3\" fill=\"#5b21b6\"/><ellipse cx=\"394\" cy=\"125\" rx=\"17\" ry=\"9\" fill=\"#e9d5ff\" stroke=\"#6d28d9\" stroke-width=\"1.6\"/><circle cx=\"394\" cy=\"125\" r=\"3\" fill=\"#5b21b6\"/><ellipse cx=\"430\" cy=\"125\" rx=\"17\" ry=\"9\" fill=\"#e9d5ff\" stroke=\"#6d28d9\" stroke-width=\"1.6\"/><circle cx=\"430\" cy=\"125\" r=\"3\" fill=\"#5b21b6\"/><ellipse cx=\"466\" cy=\"125\" rx=\"17\" ry=\"9\" fill=\"#e9d5ff\" stroke=\"#6d28d9\" stroke-width=\"1.6\"/><circle cx=\"466\" cy=\"125\" r=\"3\" fill=\"#5b21b6\"/><ellipse cx=\"502\" cy=\"125\" rx=\"17\" ry=\"9\" fill=\"#e9d5ff\" stroke=\"#6d28d9\" stroke-width=\"1.6\"/><circle cx=\"502\" cy=\"125\" r=\"3\" fill=\"#5b21b6\"/><ellipse cx=\"312\" cy=\"105\" rx=\"17\" ry=\"9\" fill=\"#e9d5ff\" stroke=\"#6d28d9\" stroke-width=\"1.6\"/><circle cx=\"312\" cy=\"105\" r=\"3\" fill=\"#5b21b6\"/><ellipse cx=\"348\" cy=\"105\" rx=\"17\" ry=\"9\" fill=\"#e9d5ff\" stroke=\"#6d28d9\" stroke-width=\"1.6\"/><circle cx=\"348\" cy=\"105\" r=\"3\" fill=\"#5b21b6\"/><ellipse cx=\"384\" cy=\"105\" rx=\"17\" ry=\"9\" fill=\"#e9d5ff\" stroke=\"#6d28d9\" stroke-width=\"1.6\"/><circle cx=\"384\" cy=\"105\" r=\"3\" fill=\"#5b21b6\"/><ellipse cx=\"420\" cy=\"105\" rx=\"17\" ry=\"9\" fill=\"#e9d5ff\" stroke=\"#6d28d9\" stroke-width=\"1.6\"/><circle cx=\"420\" cy=\"105\" r=\"3\" fill=\"#5b21b6\"/><ellipse cx=\"456\" cy=\"105\" rx=\"17\" ry=\"9\" fill=\"#e9d5ff\" stroke=\"#6d28d9\" stroke-width=\"1.6\"/><circle cx=\"456\" cy=\"105\" r=\"3\" fill=\"#5b21b6\"/><ellipse cx=\"492\" cy=\"105\" rx=\"17\" ry=\"9\" fill=\"#e9d5ff\" stroke=\"#6d28d9\" stroke-width=\"1.6\"/><circle cx=\"492\" cy=\"105\" r=\"3\" fill=\"#5b21b6\"/><ellipse cx=\"330\" cy=\"78\" rx=\"16\" ry=\"4\" fill=\"#f3e8ff\" stroke=\"#9333ea\" stroke-width=\"1.4\" transform=\"rotate(-8 330 78)\"/><ellipse cx=\"395\" cy=\"70\" rx=\"16\" ry=\"4\" fill=\"#f3e8ff\" stroke=\"#9333ea\" stroke-width=\"1.4\" transform=\"rotate(-1 395 70)\"/><ellipse cx=\"470\" cy=\"76\" rx=\"16\" ry=\"4\" fill=\"#f3e8ff\" stroke=\"#9333ea\" stroke-width=\"1.4\" transform=\"rotate(6 470 76)\"/><ellipse cx=\"520\" cy=\"66\" rx=\"16\" ry=\"4\" fill=\"#f3e8ff\" stroke=\"#9333ea\" stroke-width=\"1.4\" transform=\"rotate(13 520 66)\"/><line x1=\"80\" y1=\"70\" x2=\"80\" y2=\"115\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"80\" cy=\"115\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"80\" cy=\"70\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"80\" y=\"74.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">1</text><line x1=\"440\" y1=\"38\" x2=\"440\" y2=\"120\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"440\" cy=\"120\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"440\" cy=\"38\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"440\" y=\"42.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">2</text><line x1=\"15\" y1=\"200\" x2=\"40\" y2=\"200\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"40\" cy=\"200\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"15\" cy=\"200\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"15\" y=\"204.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">3</text><line x1=\"220\" y1=\"282\" x2=\"230\" y2=\"250\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"230\" cy=\"250\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"220\" cy=\"282\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"220\" y=\"286.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">4</text><line x1=\"540\" y1=\"100\" x2=\"500\" y2=\"76\" stroke=\"#d97706\" stroke-width=\"1.6\"/><circle cx=\"500\" cy=\"76\" r=\"3\" fill=\"#d97706\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"540\" cy=\"100\" r=\"10\" fill=\"#fbbf24\" stroke=\"#fff\" stroke-width=\"1.5\"/><text x=\"540\" y=\"104.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#1e1b4b\">5</text><line x1=\"14\" y1=\"304\" x2=\"546\" y2=\"304\" stroke=\"#c7d2fe\"/><circle cx=\"23\" cy=\"318\" r=\"9\" fill=\"#fbbf24\"/><text x=\"23\" y=\"322\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">1</text><text x=\"38\" y=\"322.5\" font-size=\"12\" fill=\"#1e1b4b\">Simple columnar (one layer of tall cells)</text><circle cx=\"23\" cy=\"342\" r=\"9\" fill=\"#fbbf24\"/><text x=\"23\" y=\"346\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">2</text><text x=\"38\" y=\"346.5\" font-size=\"12\" fill=\"#1e1b4b\">Stratified squamous (many layers)</text><circle cx=\"23\" cy=\"366\" r=\"9\" fill=\"#fbbf24\"/><text x=\"23\" y=\"370\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">3</text><text x=\"38\" y=\"370.5\" font-size=\"12\" fill=\"#1e1b4b\">Basement membrane</text><circle cx=\"303\" cy=\"318\" r=\"9\" fill=\"#fbbf24\"/><text x=\"303\" y=\"322\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">4</text><text x=\"318\" y=\"322.5\" font-size=\"12\" fill=\"#1e1b4b\">Connective tissue (collagen + fibroblasts)</text><circle cx=\"303\" cy=\"342\" r=\"9\" fill=\"#fbbf24\"/><text x=\"303\" y=\"346\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"800\" fill=\"#1e1b4b\">5</text><text x=\"318\" y=\"346.5\" font-size=\"12\" fill=\"#1e1b4b\">Flat surface cells flake off</text></svg>"};
const SVG_CAPS = {"svg_timeline": "Original timeline redrawn from the history slide.", "svg_superimposition": "Original diagram of superimposition: structures at different depths merge into one shadow.", "svg_blur": "Original diagram of the tomographic blurring principle (fulcrum).", "svg_trajectories": "Original redraw of the 5 tube trajectories.", "svg_connective": "Original redraw of the connective tissue classification chart.", "svg_mrict": "Stylized original illustration of the MRI vs CT appearance point - not a real scan.", "euk2d": "Flat diagram of a eukaryotic cell - organelle shapes and sizes are approximate, not a microscope image. Numbers match the list under the figure.", "prok2d": "Flat diagram of a prokaryotic cell - shapes approximate, not to scale. Numbers match the list under the figure.", "neuron2d": "Flat diagram of a neuron - proportions stylized, a few dendrites stand in for hundreds. Numbers match the list under the figure.", "skel2d": "Flat diagram of skeletal muscle - a few fibres stand in for a whole muscle; banding stylized. Numbers match the list under the figure.", "card2d": "Flat diagram of cardiac muscle - a short chain of branched cells stands in for the heart wall. Numbers match the list under the figure.", "smooth2d": "Flat diagram of smooth muscle cells - shape stylized. Numbers match the list under the figure.", "gantry2d": "Flat front-view diagram of the CT gantry - geometry simplified, labels match the slide. Numbers match the list under the figure.", "brain2d": "Flat stylized diagram of slice planes through a brain-like shape - not a real anatomical brain. Numbers match the list under the figure.", "epi2d": "Flat diagram - cell shapes approximate. Numbers match the list under the figure."};
const FIG_META = {};

const SCENES={};


const PICS = {"photo1": [["photo1_12.webp", 12, 17346], ["photo1_8.webp", 8, 40354]], "photo2": [["photo2_16.webp", 16, 37706], ["photo2_13.webp", 13, 32358]], "photo3": [["photo3_43.webp", 43, 39826]], "photo4": [["photo4_13.webp", 13, 130784]], "photo5": [["photo5_12.webp", 12, 24434], ["photo5_21.webp", 21, 16256]], "photo8": [["photo8_2.webp", 2, 19734]], "photo10": [["photo10_9.webp", 9, 12040]], "photo11": [["photo11_13.webp", 13, 105910]], "photo12": [["photo12_17.webp", 17, 40580], ["photo12_43.webp", 43, 51432]], "photo_extra": [["photo_extra_16.webp", 16, 37706], ["photo_extra_13.webp", 13, 32358]], "tech1": [["tech1_20.webp", 20, 17564], ["tech1_16.webp", 16, 12674]], "tech2": [["tech2_9.webp", 9, 15320]], "tech3": [["tech3_19.webp", 19, 11682], ["tech3_20.webp", 20, 8008]], "tech4": [["tech4_22.webp", 22, 14896], ["tech4_23.webp", 23, 14344]], "tech5": [["tech5_35.webp", 35, 6842], ["tech5_34.webp", 34, 8070]], "tech6": [["tech6_3.webp", 3, 14060], ["tech6_2.webp", 2, 9108]], "tech8": [["tech8_3.webp", 3, 8068], ["tech8_6.webp", 6, 8802]], "tech9": [["tech9_17.webp", 17, 19970]], "tech10": [["tech10_37.webp", 37, 14900], ["tech10_43.webp", 43, 8642]], "tech11": [["tech11_27.webp", 27, 16950]], "tech12": [["tech12_20.webp", 20, 7888], ["tech12_17.webp", 17, 6370]], "tech13": [["tech13_29.webp", 29, 16518], ["tech13_30.webp", 30, 10696]], "tech14": [["tech14_4.webp", 4, 10190], ["tech14_11.webp", 11, 17024]], "tech15": [["tech15_4.webp", 4, 12614]], "tech16": [["tech16_27.webp", 27, 15006], ["tech16_8.webp", 8, 13380]], "tech17": [["tech17_7.webp", 7, 21898], ["tech17_9.webp", 9, 12370]], "tech18": [["tech18_27.webp", 27, 17778], ["tech18_5.webp", 5, 33232]], "tech19": [["tech19_6.webp", 6, 26586], ["tech19_46.webp", 46, 6526]], "np7": [["np7_20.webp", 20, 12030], ["np7_30.webp", 30, 28736]], "np8": [["np8_14.webp", 14, 21410]], "np9": [["np9_3.webp", 3, 13984], ["np9_16.webp", 16, 8670]], "np10": [["np10_2.webp", 2, 14146]], };
const STORE_KEY="my3go_v1";
let S={};
try{S=JSON.parse(localStorage.getItem(STORE_KEY)||"{}")}catch(e){S={}}
if(S.planNew){if(!S.plan){S.plan=S.planNew.plan;S.planV=S.planNew.planV;S.planStart=S.planNew.planStart}delete S.planNew}
function save(){try{localStorage.setItem(STORE_KEY,JSON.stringify(S))}catch(e){}}
function st(sid){ if(!S[sid])S[sid]={read:[],flash:{},quizBest:0,quizAtt:0,recall:{}}; return S[sid]; }
// migrate pilot single-lecture progress to per-lecture keys
if(S.ct&&!S.ct1){S.ct1=S.ct;delete S.ct}
if(S.bio&&!S.bio1){S.bio1=S.bio;delete S.bio}
/* Pulse Sequences moved from position 2 to position 3 when the MRI physics set grew to five
   lectures, so its saved progress travels with it instead of being lost. */
if(S.mri2&&!S.mri3){S.mri3=S.mri2;delete S.mri2}
/* Pulse Sequences moved from position 2 to position 3 when the MRI physics set grew to five
   lectures, so its saved progress travels with it instead of being lost. */
if(S.mri2&&!S.mri3){S.mri3=S.mri2;delete S.mri2;
  /* The section ids moved with the lecture too: mri2_1 is now mri3_1. A read marker left pointing
     at the old id is a section the app will show as unread, so the ids are remapped, not copied. */
  if(Array.isArray(S.mri3.read))S.mri3.read=S.mri3.read.map(function(id){return String(id).replace(/^mri2_/,"mri3_")})}
if(!S.lang)S.lang={};

let cur=null, tab="learn", qi=0, qscore=0, qmiss=[], qlock=false;
let fi=0, flipped=false, deck=null, deckMode="all";
let ri=0, rshown=false, rdeck=null;

const $=s=>document.querySelector(s);
const hdr=$("#hdr"), app=$("#app");
function pct(n,d){return d?Math.round(n/d*100):0}

function lecProgress(lid){
 const d=DATA[lid], s=st(lid);
 const rc=Object.keys(s.recall).filter(k=>s.recall[k]).length;
 const nw=Math.round(((s.quizAtt?s.quizBest:0)+pct(rc,d.recall.length))/2);
 let fl0=0;
 if(d.legacy){ /* old 4-part formula on the original items: saved progress never goes down */
  const L=d.legacy;
  const c=s.quizAtt?s.quizBest:0;
  const e=pct(Object.keys(s.recall).filter(k=>s.recall[k]&&+k<L.recall).length,L.recall);
  fl0=Math.round((c+e)/2);
 }
 return Math.max(nw,fl0);
}
function builtLecs(subj){ const r=[]; SUBJECTS[subj].titles.forEach((t,i)=>{const lid=subj+(i+1); if(DATA[lid])r.push(lid)}); return r; }
function subjProgress(subj){
 const ls=builtLecs(subj);
 if(!ls.length)return 0;
 return Math.round(ls.reduce((a,l)=>a+lecProgress(l),0)/ls.length);
}
/* The version line on the home screen: the installed package when the app runs inside the APK,
   otherwise the version this copy of the site is serving. Never a hardcoded string. */
window.__VERCACHE='';
function stampShort(b){var m=/(\d{2})(\d{2})$/.exec(String(b||''));return m?m[1]+':'+m[2]:'';}
function verText(){var t='';if(window.__VERCACHE)t=window.__VERCACHE;/* the build.json this phone is actually running wins over the package's own string */
 if(!t){try{var n=window.My3goNative;if(n&&typeof n.version==='function'){t=n.version()||'';}}catch(e){}}
 if(!t)return '';return t;} /* no clock in the header: the build's HH:MM read as a running timer */
function verHtml(){var v=verText();if(!v)return '';
 return '<span id="verline" style="opacity:.8;font-size:11px">'+v+'</span><span id="versep"> · </span>';}
(function(){
 fetch('build.json?r='+Date.now(),{cache:'no-store'}).then(function(r){return r&&r.ok?r.json():null}).then(function(j){
  if(!j)return;window.__STAMP=j.build||'';var st=j.build||'',tm=st.length>=4?(st.slice(-4).slice(0,2)+':'+st.slice(-2)):'';var v=(j.versionName||'')+(st?' · build '+st:'');
  if(v){window.__VERCACHE=v;try{if(typeof render==='function')render()}catch(e){}}
  /* A content update lands without a word, so this is the one sign that it did: the page only runs
     the new build after the updater has swapped it in, so a stamp this phone has not run before is
     proof, not a guess. Three seconds, no button, nothing at all when there was no update. */
  try{
   var K='m3go.seenBuild.v1',st2=String(j.build||'');
   if(st2){
    var prev='';try{prev=localStorage.getItem(K)||''}catch(e){}
    try{localStorage.setItem(K,st2)}catch(e){}
    if(prev&&prev!==st2){
     var t=document.createElement('div');t.id='updtoast';t.setAttribute('dir','rtl');
     t.textContent='\u062a\u0645 \u062a\u062d\u062f\u064a\u062b \u0627\u0644\u0645\u062d\u062a\u0648\u0649 \u00b7 build '+st2;
     t.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2147483000;background:linear-gradient(180deg,#7c3aed,#5b21b6);color:#fbf7ff;border:1px solid rgba(196,181,253,.75);text-shadow:0 0 10px rgba(233,213,255,.95),0 0 22px rgba(167,139,250,.75);box-shadow:0 0 18px rgba(139,92,246,.85),0 0 46px rgba(124,58,237,.55),inset 0 0 14px rgba(196,181,253,.35);font:700 12.5px/1.4 system-ui,sans-serif;padding:8px 14px;border-radius:999px;box-shadow:0 6px 22px rgba(0,0,0,.28);pointer-events:none;opacity:0;transition:opacity .25s ease;max-width:calc(100% - 24px);text-align:center;white-space:nowrap;font-size:12.5px';
     document.body.appendChild(t);
     requestAnimationFrame(function(){t.style.opacity='1'});
     setTimeout(function(){t.style.opacity='0';setTimeout(function(){try{t.remove()}catch(e){}},600)},10000);
    }
   }
  }catch(e){}
 }).catch(function(){});})();
function headerHome(){ try{hdr.removeAttribute("data-subj");document.body.removeAttribute("data-subj")}catch(e){} hdr.innerHTML=`<div class="hrow"><h1>My 3go</h1><button class="setbtn rvp" type="button" onclick="window.__rvScreen&&window.__rvScreen()" aria-label="الترتيب" title="الترتيب" style="margin-inline-end:8px;padding:0;overflow:hidden">${(function(){var f="";try{f=(window.__rvFace?window.__rvFace():"")||""}catch(e){f=""}return f?'<img class="rvh" src="'+f+'" alt="" width="34" height="34"'+(function(){var r=(window.__rvRoster||[]);for(var i=0;i<r.length;i++)if(r[i].hdr===f&&r[i].hdr3)return ' srcset="'+f+' 1x, '+r[i].hdr3+' 3x"';return ''})()+'>':'<svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round"><path d="M5.4 17.6l-1.3-9.9 4.8 3.5L12 4.6l3.1 6.6 4.8-3.5-1.3 9.9z"/><path d="M5.2 20.2h13.6" fill="none" stroke-width="2.2"/></svg>'})()}</button><button class="setbtn pfp" style="margin-inline-start:8px" type="button" onclick="window.__profileScreen()" aria-label="البروفايل" title="البروفايل">${window.__pfAvatar?window.__pfAvatar():'<img class="pfimg" src="avatar-default.jpg" alt="">'}</button></div><p>${verHtml()}Semester 1 · Faculty of Radiography · <span id="netstat" style="color:${navigator.onLine?'#047857':'#b91c1c'};font-weight:800">${navigator.onLine?'online':'offline'}</span></p>`; }
function headerSubj(sid){ const d=DATA[sid]; const subj=sid.replace(/\d+$/,''); try{hdr.setAttribute("data-subj",subj);document.body.setAttribute("data-subj",subj)}catch(e){} const nsec=(d.sections||[]).length, nsl=Number(d.slides)>0?Number(d.slides):nsec; hdr.innerHTML=`<button class="back" onclick="goSubj('${subj}')">&#8592; Lectures</button><div class="hrow"><h1>${d.name}</h1></div><p style="display:flex;align-items:center;gap:6px;flex-wrap:nowrap;min-width:0"><span style="min-width:0;overflow-wrap:anywhere">${d.lec}</span><span dir="rtl" class="hchip" style="flex:0 0 auto;border-radius:999px;padding:2px 8px;font-size:11px;font-weight:700;white-space:nowrap">${nsl} سلايد · ${nsec} سكشن</span></p>`; }

window.__BUILD=window.__BUILD||null;
(function(){
  function paint(){var b=window.__BUILD||document.documentElement.getAttribute("data-build");if(b)window.__BUILD=b;var e=document.getElementById("buildstamp");if(e)e.textContent="build "+(b||"\u2026");}
  function ask(){try{if(navigator.serviceWorker&&navigator.serviceWorker.controller)navigator.serviceWorker.controller.postMessage("build");}catch(e){}}
  window.__paintBuild=paint;
  if("serviceWorker" in navigator){
    navigator.serviceWorker.addEventListener("message",function(ev){if(ev.data&&ev.data.build){window.__BUILD=ev.data.build;paint();}});
    navigator.serviceWorker.addEventListener("controllerchange",function(){ask();setTimeout(paint,400);});
  }
  document.addEventListener("DOMContentLoaded",function(){ask();paint();});
  setTimeout(function(){ask();paint();},1200);
  setTimeout(function(){ask();paint();},3000);
})();
function goHome(){cur=null;render()}
window.goHome=goHome;
function goSubj(subj){cur="subj:"+subj;render();window.scrollTo(0,0)}
window.goSubj=goSubj;
function goLec(lid,t){if(!window.lecLocked||!window.lecLocked(lid))rbAnchor(lid);cur=lid;tabScroll=0;tab=t||"learn";qi=0;qscore=0;qmiss=[];fi=0;flipped=false;deck=null;ri=0;rshown=false;rdeck=null;render();tabReveal();window.scrollTo(0,0)}
window.goLec=goLec;
function setTab(t){tab=t;qi=0;qscore=0;qmiss=[];qlock=false;fi=0;flipped=false;deck=null;deckMode="all";ri=0;rshown=false;rdeck=null;render();tabReveal()}
window.setTab=setTab;

/* The home screen's own subject blocks, drawn again for the profile sheet: same markup, same class,
   same colour source (s-<subj>), same icon, same count. The profile does not get a second design -
   if the home block changes colour or shape, this changes with it. */
window.__pfBlocks=function(){
 var out="";
 var keys=subjKeys();
 for(var i=0;i<keys.length;i++){
  var subj=keys[i];
  try{
   var d=SUBJECTS[subj]||{name:subj,titles:[]}, nT=(d.titles||[]).length, done=0;
   var L=[];try{L=builtLecs(subj)}catch(e){L=[]}
   for(var j=0;j<L.length;j++){if(window.lecDone&&window.lecDone(L[j]))done++}
   out+='<div class="card subj subjc s-'+subj+'" data-subj="'+subj+'">'
    +'<span class="stile">'+ic(SUBJ_ICON[subj]||"cards")+'</span>'
    +'<span class="stxt"><h2>'+(d.name||subj)+'</h2><div class="lec" dir="rtl" style="unicode-bidi:isolate"><bdi>'+done+'</bdi> من <bdi>'+(nT||L.length)+'</bdi></div></span></div>';
  }catch(e){}
 }
 return out};
function home(){
 headerHome();
 let h="";try{h=wrappedCard()}catch(e){h="";}
 const _keys=subjKeys();
 for(const subj of _keys){
  try{
   const d=SUBJECTS[subj]||{name:subj,short:subj,titles:[]}, p=subjProgress(subj);
   const nT=(d.titles||[]).length;
   const ex=window.__examState?window.__examState(subj):{state:"off"};
   const lock=ex.state==="locked";
   /* the date is one shape everywhere: YYYY-MM-DD, Latin digits, and isolated left to right. Inside
      an Arabic line a bare 2027-01-10 is re-ordered by the bidi rules and reads as 10-01-2027, which
      is a different day to anyone looking at it. */
   const iso=(v)=>`<span dir="ltr" style="unicode-bidi:isolate">${v}</span>`;
   const exWhen=ex.state==="open"?(ex.date?(ex.days>0?`امتحان ${iso(ex.date)} · فاضل ${ex.days} يوم`:(ex.days===0?"امتحان النهاردة":`امتحان ${iso(ex.date)}`)):"في وضع الامتحان"):"";
   const exLine=ex.state==="locked"?"مش في وضع الامتحان · افتحها من الإعدادات":(ex.state==="open"?`${exWhen} · كل المحاضرات مفتوحة`:``);
   h+=`<button class="card subj subjc s-${subj}${lock?" exlock":""}" data-subj="${subj}" ${lock?`onclick="window.__examLocked('${subj}')"`:`onclick="goSubj('${subj}')"`}>
    <span class="stile">${ic(SUBJ_ICON[subj]||"cards")}${lock?`<span class="exlk">${ic('lock')}</span>`:""}</span><span class="stxt"><h2>${d.name||subj}</h2><div class="lec">${nT+(nT===1?" lecture":" lectures")}</div>${exLine?`<div class="exline">${exLine}</div>`:""}</span>
   </button>`;
  }catch(e){continue}
 }
 if(!_keys.length){
  h+='<div class="card"><h2>مفيش مواد محمّلة</h2><p>Lecture list could not be read. Check your connection and reopen the app.</p></div>';
 }
 let pl={state:"before",pct:0,done:0,total:0};try{pl=planStats()}catch(e){}
 h+=`<div class="footer-note">Content from your lecture slides only. Every figure is a crop of the slide itself.<br>Progress is saved on this device.</div>`;
 app.innerHTML=h;
}

const RB_IV=[3,7,14,30];
function rbSt(){S.rb=S.rb||{};return S.rb}
function rbAnchor(lid){const r=rbSt();if(!r[lid]){r[lid]={a:Date.now(),n:0};save()}}
function rbDue(lid){const r=rbSt()[lid];if(!r||r.n>=RB_IV.length)return false;return Date.now()>=r.a+RB_IV[r.n]*864e5}
function rbDone(lid){const r=rbSt()[lid];if(!r||!rbDue(lid))return;r.n++;while(r.n<RB_IV.length&&Date.now()>=r.a+RB_IV[r.n]*864e5)r.n++;save()}
/* The strip opens the review sheet, which is what he asked for and what the sheet in review.js is:
   the lecture's numbered review points. If that file has not landed yet the tap still does something
   useful and opens the lecture's Recall tab, so the strip is never a dead control. */
function rbGo(lid,ev){if(ev){ev.stopPropagation();ev.preventDefault()}
 if(typeof window.__rvOpen==="function"){window.__rvOpen(lid,ev);return}
 goLec(lid,"recall")}
window.rbGo=rbGo;
/* The strip in the lecture list is this file's, so review.js must not draw a second one. */
window.__rvBadgeOwnedByApp=1;
/* The strip sits inside the card, and the card is itself a button, so the strip cannot be a second
   <button>: a button inside a button is invalid and the browser breaks the layout around it. What
   makes it pressable for a keyboard and a screen reader is the role, the tab stop and the keys
   handling the press - the same action the tap runs, on Enter or Space, with the card's own press
   kept out of the way. */
function rbKey(ev,lid){if(ev.key==="Enter"||ev.key===" "||ev.key==="Spacebar"){ev.preventDefault();ev.stopPropagation();rbGo(lid,null)}}
window.rbGo=rbGo;
/* ===== share my plan: text only, nothing is sent anywhere ===== */
function shPlanText(){
 const p=planState();const st=planStats();const d0=new Date();const ds=d0.getFullYear()+"-"+String(d0.getMonth()+1).padStart(2,"0")+"-"+String(d0.getDate()).padStart(2,"0");
 const L=["My 3go study plan - "+ds,(st.state==="after"?"Plan finished":"Week "+st.week+" of "+PLAN_WEEKS)+" · "+st.done+"/"+st.total+" sessions done ("+st.pct+"%)"];
 for(let w=1;w<=PLAN_WEEKS;w++){
  const wp=p[w]||{};let wd=0,wt=0;const rows=[];
  for(const [jsd,ar,en] of DAYS){
   const list=wp[jsd]||[];if(!list.length)continue;
   const parts=list.map(x=>{wt++;if(x.done)wd++;return (x.s==="rev"?"مراجعة":SUBJECTS[x.s].name+" L"+(x.l+1))+(x.done?" ✓":"")});
   rows.push("  "+en+": "+parts.join(" · "));
  }
  L.push("");L.push("Week "+w+" ("+wd+"/"+wt+" done):");rows.forEach(x=>L.push(x));
 }
 return L.join("\n");
}
function shPlanOpen(){
 const t=shPlanText();const o=document.createElement("div");o.id="shov";o.className="shov";
 /* the same one step back every other overlay carries: 34x34, top corner, the app's own chevron.
    This sheet was the last one with no control on it at all - it closed only by tapping the dim or
    the phone's back button. */
 o.innerHTML='<div class="shbox" dir="ltr" style="position:relative">'
  +'<button id="shx" type="button" aria-label="رجوع" style="position:absolute;top:10px;right:10px;width:34px;height:34px;border-radius:50%;border:1px solid rgba(124,58,237,.28);background:rgba(124,58,237,.08);color:#5b21b6;display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent">'+ic('back')+'</button>'
  +'<h3 style="padding-right:44px">شارك خطتي '+ic('upload')+'</h3><pre id="shpre"></pre><div class="shrow"><button class="btn" id="shcopy">نسخ · Copy</button><button class="btn" id="shshare">مشاركة · Share</button></div><p class="small" dir="rtl">النص دا بس بيتنسخ على جهازك. مفيش حاجة بتتبعت لوحدها.</p></div>';
 document.body.appendChild(o);o.querySelector("#shpre").textContent=t;
 o.querySelector("#shx").onclick=e=>{e.stopPropagation();o.remove()};
 o.onclick=e=>{if(e.target===o)o.remove()};
 const cb=o.querySelector("#shcopy");
 cb.onclick=()=>{const ok=()=>{cb.textContent="اتنسخ ✓ Copied"};
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(ok,()=>{shFb(t);ok()})}else{shFb(t);ok()}};
 const sb=o.querySelector("#shshare");
 if(!navigator.share)sb.style.display="none";
 sb.onclick=()=>{try{navigator.share({text:t}).catch(()=>{})}catch(e){}};
}
window.shPlanOpen=shPlanOpen;
function shFb(t){const a=document.createElement("textarea");a.value=t;a.style.cssText="position:fixed;opacity:0";document.body.appendChild(a);a.select();try{document.execCommand("copy")}catch(e){}a.remove()}

/* ---- drawn UI icons. One language: 24x24 viewBox, stroke 2, round caps and joins, currentColor,
   so an icon takes the colour and size of the slot it sits in. No emoji stands in for an icon. ---- */
const ICV=function(inner,extra){return '<svg class="ic '+(extra||'')+'" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+inner+'</svg>'};
const IC={
 back:function(){return ICV('<path d="M9 5l7 7-7 7"/>')},
 gear:function(){return '<svg class="ic" width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.1"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>'},
 lock:function(){return ICV('<rect x="4.6" y="10.4" width="14.8" height="9.9" rx="2.6"/><path d="M8.1 10.4V7.7a3.9 3.9 0 0 1 7.8 0v2.7"/><circle cx="12" cy="14.6" r="1.35" fill="currentColor" stroke="none"/><path d="M12 15.7v2.1"/>')},
 unlock:function(){return ICV('<rect x="4.6" y="10.4" width="14.8" height="9.9" rx="2.6"/><path d="M8.1 10.4V7.7a3.9 3.9 0 0 1 7.4-1.6"/><circle cx="12" cy="14.6" r="1.35" fill="currentColor" stroke="none"/><path d="M12 15.7v2.1"/>')},
 flame:function(){return ICV('<path d="M12 3.2c.6 2.4 1.9 3.4 3.2 4.7A6.6 6.6 0 0 1 17.4 13a5.4 5.4 0 0 1-10.8 0c0-2.1 1-3.4 2.2-4.6.5 1 1 1.5 1.7 1.9-.3-2.4.4-5.3 1.5-7.1z"/>')},
 pill:function(){return ICV('<rect x="2.6" y="8.4" width="18.8" height="7.2" rx="3.6" transform="rotate(-40 12 12)"/><path d="M9.1 6.6l5.8 10.8"/>')},
 mistake:function(){return ICV('<circle cx="10.6" cy="10.6" r="6.2"/><path d="M15.2 15.2 20.4 20.4"/><path d="M8.6 8.6l4 4M12.6 8.6l-4 4"/>')},
 boss:function(){return ICV('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>')},
 tomato:function(){return ICV('<path d="M12 6.6c3.6 0 6.4 2.6 6.4 6.1S15.6 19.4 12 19.4 5.6 16.2 5.6 12.7 8.4 6.6 12 6.6z"/><path d="M12 6.6V4.4"/><path d="M12 5.4l2.6-1.2M12 5.4 9.4 4.2"/>')},
 coffee:function(){return ICV('<path d="M4.4 8.6h11v4.9a4.4 4.4 0 0 1-4.4 4.4H8.8a4.4 4.4 0 0 1-4.4-4.4z"/><path d="M15.4 9.6h1.9a2.4 2.4 0 0 1 0 4.8h-1.9"/><path d="M4.4 20.4h12"/>')},
 rest:function(){return ICV('<path d="M20 14.4A8 8 0 0 1 9.6 4a8.2 8.2 0 1 0 10.4 10.4z"/>')},
 pause:function(){return ICV('<rect x="7.4" y="5.4" width="3.4" height="13.2" rx="1.2" fill="currentColor" stroke="none"/><rect x="13.2" y="5.4" width="3.4" height="13.2" rx="1.2" fill="currentColor" stroke="none"/>')},
 check:function(){return ICV('<path d="M4.8 12.6l4.6 4.6L19.2 7.4"/>')},
 cross:function(){return ICV('<path d="M6.6 6.6l10.8 10.8M17.4 6.6 6.6 17.4"/>')},
 refresh:function(){return ICV('<path d="M19.6 12a7.6 7.6 0 1 1-2.3-5.4"/><path d="M19.9 4.6v4.2h-4.2"/>')}
};
const ic=function(n){try{return IC[n]?IC[n]():""}catch(e){return ""}};
IC.search=function(){return ICV('<circle cx="10.8" cy="10.8" r="6.4"/><path d="M15.6 15.6 20.4 20.4"/>')};
IC.zoom=function(){return ICV('<path d="M14.2 4.2h5.6v5.6"/><path d="M19.8 4.2 13.4 10.6"/><path d="M9.8 19.8H4.2v-5.6"/><path d="M4.2 19.8 10.6 13.4"/>')};
IC.close=function(){return ICV('<path d="M6.6 6.6l10.8 10.8M17.4 6.6 6.6 17.4"/>')};
IC.star=function(){return ICV('<path d="M12 3.9l2.5 5.1 5.6.8-4 3.9.9 5.5-5-2.6-5 2.6.9-5.5-4-3.9 5.6-.8z"/>')};
IC.lab=function(){return ICV('<path d="M9.4 3.6h5.2"/><path d="M10.4 3.6v5.1L5.6 17a2.4 2.4 0 0 0 2.1 3.4h8.6a2.4 2.4 0 0 0 2.1-3.4l-4.8-8.3V3.6"/><path d="M7.6 14.4h8.8"/>')};
IC.gift=function(){return ICV('<rect x="3.6" y="8.6" width="16.8" height="11.8" rx="2"/><path d="M3.6 12.6h16.8"/><path d="M12 8.6v11.8"/><path d="M12 8.6C10.4 5.4 6.2 5.6 6.6 8.6"/><path d="M12 8.6c1.6-3.2 5.8-3 5.4 0"/>')};
IC.cards=function(){return ICV('<rect x="7.4" y="4.4" width="12.2" height="15.2" rx="2.2"/><path d="M4.4 7.2v11.2a1.8 1.8 0 0 0 1.8 1.8h8.4"/><path d="M11 9.6h5"/><path d="M11 13h5"/>')};
IC.timer=function(){return ICV('<circle cx="12" cy="13.4" r="7.4"/><path d="M12 9.8v3.6l2.4 1.6"/><path d="M9.6 3.4h4.8"/>')};
IC.heat=function(){return ICV('<path d="M10.4 13.6V5.4a1.9 1.9 0 0 1 3.8 0v8.2a3.9 3.9 0 1 1-3.8 0z"/><circle cx="12.3" cy="17.2" r="1.7" fill="currentColor" stroke="none"/>')};
IC.warn=function(){return ICV('<path d="M12 4.4 21 19.6H3z"/><path d="M12 9.6v4.2"/><circle cx="12" cy="16.6" r="1" fill="currentColor" stroke="none"/>')};
IC.bolt=function(){return ICV('<path d="M13.6 2.8 5.8 13.8h4.9l-1 7.4 7.9-11.2h-4.9z"/>')};
IC.bulb=function(){return ICV('<path d="M9.4 15.6a5.4 5.4 0 1 1 5.2 0v2.4H9.4z"/><path d="M9.9 20.8h4.2"/>')};
IC.book=function(){return ICV('<path d="M4.4 5.4h5.6a2.2 2.2 0 0 1 2.2 2.2v11a2.2 2.2 0 0 0-2.2-2.2H4.4z"/><path d="M19.6 5.4H14a2.2 2.2 0 0 0-2.2 2.2v11a2.2 2.2 0 0 1 2.2-2.2h5.6z"/>')};
IC.target=function(){return ICV('<circle cx="12" cy="12" r="7.6"/><path d="M12 2.4v3.4M12 18.2v3.4M2.4 12h3.4M18.2 12h3.4"/><circle cx="12" cy="12" r="1.9" fill="currentColor" stroke="none"/>')};
IC.tag=function(){return ICV('<path d="M20.6 12.4 12.4 20.6a2 2 0 0 1-2.8 0l-6.2-6.2a2 2 0 0 1-.6-1.4V4.6a1 1 0 0 1 1-1h8.4a2 2 0 0 1 1.4.6l6.2 6.2a2 2 0 0 1 0 2z"/><circle cx="7.8" cy="7.8" r="1.4"/>')};
IC.key=function(){return ICV('<circle cx="8.2" cy="15.8" r="3.6"/><path d="M10.8 13.2 20.4 3.6"/><path d="M16.4 7.6l2.4 2.4"/><path d="M13.8 10.2l2.4 2.4"/>')};
IC.pencil=function(){return ICV('<path d="M4.4 19.6l.9-4.3 9.5-9.5a2.4 2.4 0 0 1 3.4 3.4l-9.5 9.5z"/><path d="M13.4 7.2l3.4 3.4"/>')};
window.ic=ic;

const LCK=ic('lock');
function picker(subj){
 const d=SUBJECTS[subj];
 /* The list belongs to a subject, so the sheet says which one. Without this the rows inherit the app's
    own violet and every subject's lecture list comes out purple, whatever subject it is. Same attribute,
    same values, that the lecture header already sets in headerSubj(). */
 try{hdr.setAttribute("data-subj",subj);document.body.setAttribute("data-subj",subj)}catch(e){}
 hdr.innerHTML=`<button class="back" onclick="goHome()">&#8592; All subjects</button><div class="hrow"><h1>${d.name}</h1></div><p>اختار المحاضرة · pick a lecture</p>`;
 let h="",stk=0;
 d.titles.forEach((t,i)=>{
  const lid=subj+(i+1), built=!!DATA[lid];
  if(built){
   const dd=DATA[lid], p=lecProgress(lid);
   const lk=window.lecLocked(lid),dn=window.lecDone(lid);if(dn)stk++;if(!lk&&typeof tbAct==='function'&&tbAct(lid))rbAnchor(lid);/* Two different things, two badges: "مراجعة" belongs to a lecture he has finished and is there the
   moment it is finished, while "فيه ريكول" is the spaced-recall reminder and keeps its own dates. */
   const rev=!lk&&dn?`<span class="rcbadge revbadge" role="button" tabindex="0" onclick="rbGo('${lid}',event)" onkeydown="rbKey(event,'${lid}')">${ic("refresh")} مراجعة</span>`:"";
   const rb=!lk&&rbDue(lid)?`<span class="rcbadge" role="button" onclick="rbGo('${lid}',event)">${ic("refresh")} فيه ريكول</span>`:"";
   h+=`<button class="card subj s-${subj}${lk?" locked":""}${dn?" done":""}" onclick="goLec('${lid}')">
     <h2>${lk?LCK+" ":dn?`<span class="flame f${Math.min(5,Math.ceil(stk/2))}" style="--fl:${Math.min(54,20+stk*5)}px" onclick="event.stopPropagation();flameTap(${stk},this)" role="button" aria-label="streak ${stk}"><img class="flameimg" src="data:image/webp;base64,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" alt=""></span> `:""}Lecture ${i+1}${rb}</h2><div class="lec">${t}</div>
     <div class="pct">${dd.slides?dd.slides+" slides · ":""}${dd.quiz.length} quiz Qs · ${dd.recall.length} recall Qs${dn?" · مكتملة · ستريك "+stk:lk?" · "+LCK+" مقفولة":""}</div>${rev?`<div class="revrow">${rev}</div>`:""}
   </button>`;
  }else{
   h+=`<div class="card subj s-${subj}" style="opacity:.55;cursor:default">
     <h2>Lecture ${i+1}</h2><div class="lec">${t}</div>
     <div class="pct">not in the app yet</div>
   </div>`;
  }
 });
 app.innerHTML=h;
}

/* Every tab wears its own drawn icon, in the tab's own colour: the button's colour is the icon's
   currentColor, so nothing has to be set twice and the active tab carries its icon with it. */
const TAB_ICON={learn:"book",notes:"pencil",quiz:"pill",recall:"refresh",err:"mistake",tb:"boss",prog:"star"};
function tabsHtml(sid){
 const t=[["learn","Learn"],["notes","Notes"],["quiz","Doctor"],["recall","Recall"],["err","Mistake"],["tb","بوس"],["prog","Progress"]];
 return `<div class="tabs" id="tabstrip">`+t.map(([k,l])=>`<button data-tab="${k}" class="${tab===k?'on':''}" onclick="setTab('${k}')"><span class="ti">${ic(TAB_ICON[k]||"cards")}</span>${l}</button>`).join("")+`</div>`;
}


/* The tab strip scrolls sideways on a phone. Every tab change re-renders #app, which used to build a
   fresh strip at scrollLeft 0 and throw away the tab the user had dragged to. The strip now remembers
   its own scroll position, and the selected tab is brought into view only when it is off screen. */
var tabScroll=0;
function tabStripEl(){return document.getElementById("tabstrip")}
function tabKeep(){var s=tabStripEl();if(s)tabScroll=s.scrollLeft}
function tabRestore(){var s=tabStripEl();if(!s)return;s.scrollLeft=tabScroll;s.addEventListener("scroll",tabKeep,{passive:true})}
function tabReveal(){var s=tabStripEl();if(!s)return;var b=s.querySelector("button.on");if(!b)return;
 var l=b.offsetLeft,w=b.offsetWidth,vw=s.clientWidth;
 if(l>=s.scrollLeft&&l+w<=s.scrollLeft+vw)return;
 var target=l-(vw-w)/2;
 s.scrollLeft=Math.max(0,Math.min(s.scrollWidth-vw,target));tabScroll=s.scrollLeft}
window.tabReveal=tabReveal;
/* A crop of a slide is a picture of white paper. On a dark card that picture is the loudest thing on
   the screen, so each crop is measured once when it arrives: a picture that is almost entirely near
   white is a drawing, and gets the re-ink treatment; a photograph is left exactly as it is. Nothing
   is decided by the file name or by the lecture, only by the pixels of that picture. */
function figInk(){
 var imgs=document.querySelectorAll('.pic img,.figimg img,#vfull img');
 for(var i=0;i<imgs.length;i++){(function(im){
  if(im.dataset.inkSeen)return;
  if(window.FIGPHOTO&&window.FIGPHOTO[im.getAttribute("data-f")]){im.dataset.inkSeen="1";im.classList.add("figphoto");return}
  function go(){
   if(!im.naturalWidth)return;
   im.dataset.inkSeen="1";
   try{
    var c=document.createElement('canvas'),w=c.width=24,h=c.height=24;
    var x=c.getContext('2d');
    /* measure the picture as paper, not as a bare buffer: a transparent drawing composites onto the
       white it will be seen on, so its own transparent field cannot be counted as black and drag the
       average below the threshold. Opaque pictures are unchanged by this - white behind them is the
       identity - so nothing that already re-inks can flip either way. */
    x.fillStyle="#fff";x.fillRect(0,0,w,h);x.drawImage(im,0,0,w,h);
    var d=x.getImageData(0,0,w,h).data,sum=0,n=0;
    for(var p=0;p<d.length;p+=4){sum+=(0.2126*d[p]+0.7152*d[p+1]+0.0722*d[p+2])/255;n++}
    /* The panel is decided by the picture's own alpha, not by its colour. A plate with a transparent
       field is meant to sit on the wool: it never gets a panel behind it and it is never inverted,
       whatever its ink happens to average. A colour test guessed at this and got sixteen plates
       wrong in five lectures, and a night invert of cream wool turned a plate navy. */
    var a=document.createElement('canvas');a.width=a.height=24;
    var ax=a.getContext('2d');ax.drawImage(im,0,0,24,24);
    var ad=ax.getImageData(0,0,24,24).data,tr=0,tot=0;
    for(var q=3;q<ad.length;q+=4){tot++;if(ad[q]<16)tr++}
    if(tot&&tr/tot>0.02){im.setAttribute("data-alpha","1");im.classList.remove("figwhite");im.dataset.inkSeen="1";return}
    if(n&&sum/n>0.62)im.classList.add("figwhite");
   }catch(e){}
  }
  if(im.complete&&im.naturalWidth)go(); else im.addEventListener("load",go);
 })(imgs[i])}
}
/* a crop that arrives late - a lazy image, a lecture opened from cache - is measured when it lands */
document.addEventListener("load",function(){try{figInk()}catch(e){}},true);
window.figInk=figInk;
function figHtml(fid){
 if(SVGS[fid])return `<div class="svgfig" data-svg="${fid}" onclick="openSvg(this.dataset.svg)"><button class="vexp" type="button">${ic('zoom')} Zoom</button>${SVGS[fid]}</div><div class="figcap">${SVG_CAPS[fid]||""}</div>`;
 if(SCENES[fid])return `<div class="viewer" data-scene="${fid}"><div class="vtitle">${SCENES[fid].title}</div><div class="vhint">Drag to rotate · pinch to zoom · tap Zoom for full screen</div></div><div class="figcap">${FIG_META[fid]||""}</div>`;
 return "";
}

/* One tap is one change: a second toggle for the same section inside 350ms is the same gesture
   arriving twice, not a man changing his mind. */
var __langAt={};
function toggleLang(btn,secid){
 var _t=Date.now();
 if(__langAt[secid]&&_t-__langAt[secid]<350)return;
 __langAt[secid]=_t;
 S.lang[secid]=!S.lang[secid];save();
 const card=btn.closest(".sec");
 card.classList.toggle("show-ar",S.lang[secid]);
 btn.classList.toggle("on",S.lang[secid]);
 btn.setAttribute("aria-checked",S.lang[secid]?"true":"false");
 btn.querySelector(".knob").textContent=S.lang[secid]?"ع":"EN";
}
window.toggleLang=toggleLang;

function toggleTerm(el){ const n=el.nextElementSibling; n.style.display=n.style.display==="block"?"none":"block"; }
window.toggleTerm=toggleTerm;

/* ---- one figure decision per section, made once, before any block html is built ----
   Two places used to decide where a section's figure lives - the block html and the deck map -
   and they disagreed: a felt plate in one section switched the deck photos off for the whole
   lecture, and a section whose plate was added later got a deck photo on top of it. The decision
   is made here, from the lecture data and the deck map, and both readers consume it:
     felt  - the section's blocks carry felt plates; the card draws them, no deck photo
     own   - the section's blocks carry a figure of their own (inline image or svg); same
     deck  - the section has no figure of its own; it draws the deck photo matched to its heading
     none  - no figure anywhere; the section draws nothing
   A deck key is claimed once, by heading, so one photo can never land on two cards. */
const __figPlan={};
function figurePlan(sid){
 const d=DATA[sid]||{},secs=(d.sections||[]);
 const deckAll=(window.PICS2&&window.PICS2[sid])||PICS[sid]||[];
 /* The deck map can arrive after the first paint, so a plan built while it was still empty is not
    cached: it is rebuilt the moment the map is there. */
 if(__figPlan[sid]&&__figPlan[sid].__n===deckAll.length)return __figPlan[sid];
 const plan=secs.map(function(){return {kind:"none",felt:[],own:false,deck:null}});
 secs.forEach(function(sc,i){
  (sc.blocks||[]).forEach(function(b){
   const en=String(b&&b.en||"");
   const re=/data-f=["']([^"']+)["']/g;let m;
   while((m=re.exec(en))){ if(/^felt_/.test(m[1])){ if(plan[i].felt.indexOf(m[1])<0)plan[i].felt.push(m[1]); } else plan[i].own=true; }
   if(/<svg[\s>]/i.test(en))plan[i].own=true;
  });
  if((sc.figs||[]).length)plan[i].own=true;
 });
 const deck=deckAll;
 const used={};
 deck.forEach(function(p){
  if(!p||p.length<4||p[3]===undefined)return;
  const h=String(p[3]).trim();
  for(let i=0;i<secs.length;i++){
   if(plan[i].deck||plan[i].felt.length||plan[i].own)continue;
   if(String(secs[i].title_en||"").trim()!==h)continue;
   if(used[p[0]])continue;
   used[p[0]]=1;plan[i].deck=p;return;
  }
 });
 plan.forEach(function(r){r.kind=r.felt.length?"felt":(r.own?"own":(r.deck?"deck":"none"))});
 plan.__n=deck.length;
 __figPlan[sid]=plan;return plan;
}
window.figurePlan=figurePlan;


/* One caption builder for every figure drawn from the deck, so the language rule lives in one place
   instead of four inline strings. A figure caption is English in both states - the caption names the
   drawing and a name is not prose to translate - and the Arabic line stays in the markup, unshown, so
   it can be restored from data alone. The shell's .show-ar class shows the English span in both
   states; before this the four call sites wrote the Arabic string alone, so every figure drawn
   through this path printed Arabic in English mode. */
function figcapSlide(n){
  return '<div class="figcap"><span class="cap-en">Slide '+n+' · tap to zoom</span><span class="cap-ar">سلايد '+n+' · اضغط للتكبير</span></div>';
}
/* A figure key that the packs proved absent (figload removes its block and records it here) is
   never drawn again: without this the block came back on the next render and was removed again,
   a flicker every time the card was drawn. The record lives for the session, so a key that a
   later build publishes draws normally on the next open. */
function figMissing(k){try{return !!(window.__figMissing&&k&&window.__figMissing[k])}catch(e){return false}}
/* The one place a deck figure block is built, so the rule holds on every path that draws one -
   the plan's deck photo, the shell picture list, PICS2 and the fallback alike. */
function picHtmlFor(key,n){
 if(figMissing(key))return "";
 return `<div class="pic" onclick="openPic('${key}')"><button class="vexp" type="button">${ic('zoom')} Zoom</button><img alt="slide ${n}" data-f="${key}">${figcapSlide(n)}</div>`;
}
function picsFor(sid,i){
 const d=DATA[sid]||{},n=(d.sections&&d.sections.length)?d.sections.length:1;
 /* The plan decides first. A section that carries a felt plate, or a figure of its own, draws it
    from the block html and takes no deck photo - which is what stops a photo landing on top of a
    plate that was added later in the render. */
 const pl=(function(){try{return figurePlan(sid)[i]||null}catch(e){return null}})();
 if(pl&&(pl.kind==="felt"||pl.kind==="own"))return "";
 /* Guarded, additive: a figure pack can register a drawn card for one section index. Use it only
    when this section would otherwise show no figure at all - no figure of its own and no slideshow
    entry. Any section that already has a figure, and any key with no card, takes the old path
    exactly as before. */
 try{
  if(typeof window.__ctCards==="function"){
   const sc=d.sections&&d.sections[i];
   const ownFig=!!(sc&&((sc.figs||[]).length||(sc.blocks||[]).some(function(b){return /data-f=|<svg[\s>]/i.test(String(b&&b.en||''))})));
   const picsHit=!!(PICS[sid]&&PICS[sid][i]);
   if(!ownFig&&!picsHit){const c=window.__ctCards(sid,i);if(c)return c;}
  }
 }catch(e){}
 /* The picture list can be missing for a lecture in a long session; the pictures themselves are
    still in FIGDATA, so fall back to them instead of dropping every figure on the page. */
 /* A lecture that carries its own figures never consults PICS. The rebuild draws every figure
    on the card itself, so the old slideshow would print a second, staler copy underneath it.
    A lecture with no figures of its own has nothing to win with and keeps its slideshow. */
 let ps=PICS[sid];
 /* Per section, not per lecture. One felt plate in one block replaces that block's flat and
    nothing else: a section that carries a figure of its own draws no slide photo under it, a
    section that was never felted keeps its slide photo, and a lecture that was never touched
    keeps every one of them. The old rule switched the slideshow off for the whole lecture as
    soon as a single section had a figure, which silently deleted every other section's photo
    in a lecture that was mid-conversion. */
 const ownSec=function(sc){
  if(!sc)return false;
  if((sc.figs||[]).length)return true;
  /* A rebuilt section draws its figures inside the block html, not through sc.figs, so ask the
     blocks. This is where a lecture's own figures actually live. */
  return (sc.blocks||[]).some(function(b){return /data-f=|<svg[\s>]/i.test(String(b&&b.en||''))});
 };
 if(!ps||!ps.length){
  /* The lecture's own figure list wins outright. Only a lecture with no figures of its own may
     look in FIGDATA, and then only at keys that are its own id followed by a page number, so a
     rebuilt lecture can never pick up a stranger's crop. */
  const own=(d.sections||[]).some(function(sc){return (sc.figs||[]).length;});
  ps=[];
  if(!own){const re=new RegExp("^"+sid+"(_|n_|g_)\\d+$");
   Object.keys(window.FIGDATA||{}).forEach(function(k){if(re.test(k))ps.push([k,ps.length+1]);});}
 }
 if(!ps.length){
  /* No shell picture list for this lecture: the plan's own deck photo is the section's figure if
     it has one, and nothing otherwise. Returning before this point is what left a section with a
     photo in the deck showing no figure at all. */
  if(pl&&pl.kind==="deck"&&pl.deck){
   const p=pl.deck;
   if(window.TBLKEYS&&window.TBLKEYS[p[0]]&&typeof window.__tblCard==="function"){const th=window.__tblCard(p[0]);if(th)return th;}
   if(typeof window.__hasCard==="function"&&window.__hasCard(p[0])&&typeof window.picHtml==="function")return window.picHtml(p[0]);
   return picHtmlFor(p[0],p[1]);
  }
  return "";
 }
 let h="";
 ps.forEach((p,j)=>{/* A payload is placed under the heading recorded with it (p[3]), not by its position in
    the list. Positional placement is what put 12 figures under the wrong heading when the sections
    were re-cut underneath them: every payload shifted by one. The heading is checked at build time
    by tools/gate_pics.js, so a heading that no longer exists is a red build, not a silent move. */
 const at=p[3]?(d.sections[i]&&String(d.sections[i].title_en||'').trim()===p[3]):(Math.min(n-1,Math.floor((j+0.5)*n/ps.length))===i);
 if(at&&!ownSec(d.sections[i])){
  /* A map entry is not always a payload filename. A code card - a figure drawn by code, with no
     image behind it - is in CARDS, and asking for it as an image builds an empty frame. */
  if(typeof window.__hasCard==="function"&&window.__hasCard(p[0])&&typeof window.picHtml==="function"){h+=window.picHtml(p[0]);return;}
  h+=picHtmlFor(p[0],p[1])}});
 if(!h){
  /* A section can be left with no figure when the map the shell reads has no entry for it but the
     deck's own placement map does. Used only for a section that renders no figure of its own, and
     only on an exact heading match - no partial, no keyword, no positional guessing. A key with no
     PICS2 entry, and every section that already has a figure, take the old path unchanged. */
  try{
   const m=window.PICS2&&window.PICS2[sid];
   const sc=d.sections&&d.sections[i];
   const ownFig=!!(sc&&((sc.figs||[]).length||(sc.blocks||[]).some(function(b){return /data-f=|<svg[\s>]/i.test(String(b&&b.en||''))})));
   if(m&&sc&&!ownFig){
    const title=String(sc.title_en||'').trim();
    m.forEach(function(p){
     if(!p||p.length<4||p[3]===undefined)return;
     if(String(p[3]).trim()!==title)return;
     if(typeof window.__hasCard==="function"&&window.__hasCard(p[0])&&typeof window.picHtml==="function"){h+=window.picHtml(p[0]);return;}
     h+=picHtmlFor(p[0],p[1]);
    });
   }
  }catch(e){}
 }
 /* The plan's own deck photo for this section, claimed once by heading. Used only when nothing
    else drew a figure here, so it can never double a felt plate or a figure of the section's own. */
 if(!h&&pl&&pl.kind==="deck"&&pl.deck){
  const p=pl.deck;
  if(window.TBLKEYS&&window.TBLKEYS[p[0]]&&typeof window.__tblCard==="function"){const th=window.__tblCard(p[0]);if(th){h+=th;return h;}}
  if(typeof window.__hasCard==="function"&&window.__hasCard(p[0])&&typeof window.picHtml==="function"){h+=window.picHtml(p[0]);}
  else h+=picHtmlFor(p[0],p[1]);
 }
 return h}
function openPic(src){
 if(fullV)return;
 const o=document.createElement("div");o.id="vfull";
 o.innerHTML=`<div class="vfh"><div class="vft">Slide</div><button class="vfx" onclick="closeFull()">${ic('close')} Close</button></div><div class="svgsc"><div class="svgin"><img src="${(window.FIGDATA||{})[src]||''}" class="vimg" style="width:100%;display:block;border-radius:8px"></div></div><div class="svgz"><button onclick="picZ(-1)">−</button><button onclick="picZ(1)">+</button></div><div class="vfhint">Drag to pan · use + / − to zoom</div>`;
 document.body.appendChild(o);if(window.FIGPHOTO&&FIGPHOTO[src])o.querySelector(".vimg").classList.add("figphoto");window.__vfull=1;history.pushState({vfull:1},"");
 fullV={V:null,o:o,z:1};picZ(0);
}
function picZ(d){if(!fullV)return;fullV.z=Math.max(1,Math.min(3,fullV.z+d*0.5));fullV.o.querySelector(".svgin").style.width=(fullV.z*92)+"vw"}
window.openPic=openPic;
function hydrate(){document.querySelectorAll('img[data-f]').forEach(i=>{if(i.getAttribute('src'))return;const v=window.FIGDATA&&FIGDATA[i.dataset.f];if(v)i.src=v})}
/* A figure payload is a few megabytes and lands after the cards are drawn, so a card can be on
   screen with its picture still missing. Keep asking for a while after load instead of leaving a
   broken image behind: every payload that arrives fills the pictures that belong to it. */
(function(){var n=0,t=setInterval(function(){try{hydrate()}catch(e){}if(++n>45)clearInterval(t)},900);})();
document.querySelectorAll('script[src^="figs"]').forEach(function(sc){sc.addEventListener('load',function(){try{hydrate()}catch(e){}})});
window.hydrate=hydrate;
/* a picture that arrived late, or a page that came back from the background, gets its image again */
window.addEventListener('pageshow',function(){try{hydrate()}catch(e){}});
document.addEventListener('visibilitychange',function(){if(!document.hidden){try{hydrate()}catch(e){}}});
new MutationObserver(hydrate).observe(document.documentElement,{childList:true,subtree:true});
/* A card's blocks in reading order: the English, the Arabic explanation under the English it
   translates, then the figure. A block that carries its own figure or table in en used to get its
   Arabic box after the whole block, so the box landed under the figure; a table block got a second
   copy of Arabic it already carried in en. Build the block in a scratch node, gather its Arabic
   boxes (the block's own ar, plus an arb div en already carries) and put them where they belong:
   straight after the paragraph when a table follows, otherwise after the last English paragraph
   with the figure left where it is. No word of English or Arabic is rewritten. */
function blkBox(t){return (t.textContent||"").replace(/\s+/g,"")}
function blkIsFig(n){
 if(!n||n.nodeType!==1)return false;
 const t=n.tagName.toLowerCase();
 if(t==="svg"||t==="img"||t==="figure")return true;
 if(t!=="div"&&t!=="span")return false;
 if(n.querySelector("svg,img"))return true;
 return /(^|\s)(svgfig|pic|fig-en|fig-ar|letlab|figframe|figimg|fig)(\s|$)/.test(n.className||"");
}
function termsChips(sec){
 const T=(sec&&sec.terms||[]).filter(t=>Array.isArray(t)&&String(t[0]||"").trim());
 if(!T.length)return "";
 /* Each chip carries its own box, right behind it in the same flow: press a chip and its meaning
    opens directly under that chip, and the chips after it carry on below the open box. Press it
    again and the box closes and the row closes up. Several can be open at once, each under its own
    chip. Nothing is invented here - the English line and the Arabic both come from the lecture. */
 const k=String((sec&&sec.id)||"");
 const parts=T.map((t,i)=>{
   const def=String(t[1]||""), ar=String(t[2]||"");
   const chip=`<button class="chip" type="button" aria-expanded="false" aria-controls="tp-${k}-${i}" data-tp="tp-${k}-${i}" onclick="termToggle(this)">${String(t[0]).replace(/</g,"&lt;")}</button>`;
   const box=`<div class="termdef" id="tp-${k}-${i}" hidden>`
     +(def?`<div class="en" dir="ltr">${def}</div>`:"")
     +(ar?`<span class="ar">${ar}</span>`:"")
     +`</div>`;
   return chip+box;
 }).join("");
 return `<div class="terms"><div class="chips">${parts}</div></div>`;
}
/* One chip, one box under it: opened and closed on the same press. The chip keeps its place above
   the box, so what was pressed stays visible while its meaning is open. */
window.termToggle=function(el){
 const id=el&&el.getAttribute&&el.getAttribute("data-tp"); if(!id)return;
 const box=document.getElementById(id); if(!box)return;
 const open=box.hasAttribute("hidden");
 if(open)box.removeAttribute("hidden"); else box.setAttribute("hidden","");
 el.setAttribute("aria-expanded",open?"true":"false");
 el.classList.toggle("open",open);
};
function blockHtml(b,sid,i){
 const en=b.en||"";
 /* The Arabic of a block is either one string, which keeps the single box it has always had, or an
    authored split: a list with one piece per English paragraph, piece i printed under paragraph i
    and any extra pieces in order under the last paragraph. English never moves. */
 const arList=Array.isArray(b.ar)?b.ar.map(function(x){return x==null?"":String(x)}):[String(b.ar||"")];
 const ar=arList.join(" ");
 const open='<div class="blk" data-bid="'+sid+'-'+i+'">';
 if(!ar.trim())return open+en+"</div>";
 /* A figure block carries no Arabic prose of its own: what sat in its "ar" field was an explanation
    of the drawing that the source never had. He asked for it to go, not to be moved, so nothing is
    printed under a figure but the figure and its caption. */
 if(/class="pic"/.test(en)){
  /* A block that is only a figure carries no Arabic prose of its own: what sat in its "ar" field was
     an explanation of the drawing that the source never had. He asked for it to go, not to be moved.
     A block that carries real prose AND a figure keeps its Arabic: the prose is translated, the
     figure is not, and the Arabic box lands under the last English paragraph before the figure. */
  const tst=document.createElement("div");tst.innerHTML=en;
  let proseLeft=false;
  for(let k=0;k<tst.children.length;k++){
   const n=tst.children[k];
   if(!/^(p|ul|ol)$/i.test(n.tagName))continue;
   const tx=(n.textContent||"").replace(/\s+/g," ").trim();
   if(/^(figs?|figures?|tables?|slides?|plates?)\b\.?/i.test(tx))continue;
   if(tx.length>=40){proseLeft=true;break}
  }
  if(!proseLeft)return open+en+"</div>";
 }
 try{
  const box=document.createElement("div");box.innerHTML=en;
  let kids=[].slice.call(box.childNodes);
  let inner=null;
  for(let k=0;k<kids.length;k++){const n=kids[k];if(n.nodeType===1&&/(^|\s)arb(\s|$)/.test(n.className||"")){inner=n;break}}
  const own=document.createElement("div");own.className="arb";own.innerHTML=ar;
  /* A block whose Arabic field carries no Arabic at all is an English sentence that was never
     translated. It stays English, and it is laid out left to right so it reads forwards instead of
     being reversed by the RTL box it sits in. */
  if(!/[\u0600-\u06FF]/.test(ar))own.setAttribute("dir","ltr");
  const group=[own];
  if(inner){
   if(blkBox(inner)===blkBox(own))box.removeChild(inner);
   else group.push(inner);
  }
  kids=[].slice.call(box.childNodes);
  let tbl=-1,fig=-1;
  for(let j=0;j<kids.length;j++){
   if(kids[j].nodeType!==1)continue;
   const tg=kids[j].tagName.toLowerCase();
   if(tg==="table"){if(tbl<0)tbl=j}
   else if(fig<0&&blkIsFig(kids[j]))fig=j;
  }
  /* The Arabic box sits under the English paragraph or list it explains. Take the last p, ul or ol
     that comes before any figure or table in the block and put the box straight after it. A block
     with no English prose above its figure or table has nothing for the box to explain, so no box
     renders. */
  const isProse=n=>n&&n.nodeType===1&&/^(p|ul|ol)$/i.test(n.tagName);
  const pros=[];
  for(let j=0;j<kids.length;j++){
   const n=kids[j];
   if(n.nodeType!==1)continue;
   if(isProse(n)){pros.push(j);continue}
   if(n.tagName.toLowerCase()==="table"||blkIsFig(n))break;
  }
  /* Which English paragraphs an Arabic piece can belong to: a p, ul or ol that is a paragraph and
     not a heading or a figure caption. A heading carries no explanation of its own, and a caption
     line is the figure's, not the block's. */
  const isPara=n=>{
   if(!isProse(n))return false;
   if(/^(ul|ol)$/i.test(n.tagName))return true;
   const t=(n.textContent||"").replace(/\s+/g," ").trim();
   if(/^(figs?|figures?|tables?|slides?|plates?)\b\.?/i.test(t))return false;
   return t.length>=40&&/[.؟!:]$/.test(t);
  };
  /* A split may cross a figure or a table: the paragraph after it is still a paragraph with its own
     piece. The single-box path keeps its old rule and stops at the first figure or table. */
  const prosAll=[];
  for(let j=0;j<kids.length;j++){ if(isProse(kids[j]))prosAll.push(j); }
  const paras=prosAll.filter(function(j){return isPara(kids[j])});
  /* An authored split: piece i sits straight under paragraph i, extra pieces follow in order under
     the last paragraph. The pieces only land if they number exactly the paragraphs, so a split that
     does not line up falls back to the single box instead of shifting every piece by one. A block
     whose Arabic is one string, or that already carries an inline .arb of its own, is not touched. */
  if(arList.length>1&&arList.length===paras.length&&!inner){
   const placed={};
   for(let k=0;k<arList.length;k++){
    if(!String(arList[k]||"").trim())continue;
    const holder=document.createElement("div");holder.className="arb";holder.innerHTML=arList[k];
    /* the English paragraph this piece replaces is marked, so Arabic mode hides it. The mark is a
       data attribute, not a class: a class would rename the element in every gate report that
       identifies a finding by its tag and classes, and the same defect would read as a new one. */
    kids[paras[k]].setAttribute("data-arp","");
    const after=placed[k]?placed[k].nextSibling:kids[paras[k]].nextSibling;
    if(after)box.insertBefore(holder,after); else box.appendChild(holder);
    placed[k]=holder;
   }
   return open+box.innerHTML+"</div>";
  }
  /* The box belongs under a paragraph, not under a heading or a caption line that happens to be
     the last p before the figure. Prefer the last real paragraph; a block whose only prose is a
     heading keeps the box after that heading, as it always had. */
  const prosPara=pros.filter(function(j){return isPara(kids[j])});
  const anchorList=prosPara.length?prosPara:pros;
  const anchor=anchorList.length?anchorList[anchorList.length-1]:-1;
  /* No English prose above the figure: the box has nowhere to sit under a paragraph, and the
     placement is not ruled on yet, so it keeps the place it had - above a trailing figure run, or
     at the end of the block. Dropping it here would take the figure's Arabic off the card before
     anyone has decided where it belongs. */
  if(anchor<0){
   let e=kids.length-1;
   while(e>=0&&kids[e].nodeType===3&&!kids[e].textContent.trim())e--;
   let r=e;
   while(r>=0&&blkIsFig(kids[r]))r--;
   const at=(r<e&&r>=0)?kids[r+1]:null;
   for(let g=0;g<group.length;g++){ if(at)box.insertBefore(group[g],at); else box.appendChild(group[g]); }
   return open+box.innerHTML+"</div>";
  }
  /* The one Arabic box stands for the block's English prose, so Arabic mode hides that prose
     instead of printing both languages one under the other. Only the paragraphs it was given
     are marked: a heading, a caption line or a figure is left alone. */
  for(let g=0;g<anchorList.length;g++){ kids[anchorList[g]].setAttribute("data-arp",""); }
  const after=kids[anchor].nextSibling;
  for(let g=0;g<group.length;g++){ if(after)box.insertBefore(group[g],after); else box.appendChild(group[g]); }
  return open+box.innerHTML+"</div>";
 }catch(e){ return open+en+'<div class="arb">'+ar+'</div></div>'; }
}
function learn(sid){
 const d=DATA[sid], s=st(sid);
 if(d.lazy&&!(d.sections&&d.sections.length))return `<div class="card center" dir="rtl"><p class="small" id="lecmsg">المحاضرة دي مش على الجهاز. هتنزل مع التحديث الجاي.</p></div>`;
 let h="";
 let secIdx=0;
 for(const sec of d.sections){
  /* Key terms is no longer part of the Learn tab: terms live in Notes, one entry each. */
  if(/^key terms$/i.test(String(sec.title_en||'').trim())||/^المصطلحات$/.test(String(sec.title_ar||'').trim()))continue;
  const arOn=!!S.lang[sec.id];
  h+=`<div class="card sec ${arOn?'show-ar':''}" data-sec="${sec.id}">
   <div class="sechead"><h3>${sec.title_en}</h3><button class="langbtn${arOn?' on':''}" role="switch" aria-checked="${arOn?'true':'false'}" aria-label="Arabic translation" onclick="toggleLang(this,'${sec.id}')"><span class="knob">${arOn?'ع':'EN'}</span></button></div>
   <div class="sec-ar-title">${sec.title_ar||""}</div>`;
  sec.blocks.forEach((b,i)=>{
   h+=blockHtml(b,sec.id,i);
  });
  for(const f of sec.figs||[])h+=figHtml(f);
  h+=picsFor(sid,secIdx++);
  /* The section's own terms, one chip each, under the card: the English term with the tag. A
     section with no terms draws nothing, never an empty row. */
  h+=termsChips(sec);
  h+=jokesUnder(sid,secIdx-1);
  h+=`</div>`;
 }
 return h;
}



/* ---------- quiz ---------- */
/* ---------- option order ----------
   The right option sits at index 0 in almost every lecture file, so a fixed order gave the answer
   away: the first button was always correct. Options are now shown in a seeded order - the seed is
   the question id mixed with a per-page-load value, so a question keeps its order through every
   re-render of the same session, and a different question or a later session gets a different one.
   a is remapped to the option's new position and wx moves with it; the worked explanation w is
   about the question, so it does not move. */
var QSEED=(function(){try{return (((Date.now()&0xffffffff)^((Math.random()*0xffffffff)|0))>>>0)||7}catch(e){return 12345}})();
function qseed(k){var h=2166136261>>>0,s=String(k);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return (h^QSEED)>>>0}
function qperm(n,k){var a=[],i,s=qseed(k)||1;for(i=0;i<n;i++)a.push(i);for(i=n-1;i>0;i--){s=(Math.imul(s,1664525)+1013904223)>>>0;var j=s%(i+1),t=a[i];a[i]=a[j];a[j]=t}return a}
function shufQo(q,key){var m=qperm((q.o||[]).length,key);return {o:m.map(function(i){return q.o[i]}),a:m.indexOf(q.a),m:m}}
window.__qperm=qperm;

/* ===== adaptive question count (Hassan, 2026-12-29) =====
   Round size follows lecture size (slides; sections/quiz bank as fallback for new lectures
   that carry no slide count yet), capped by the questions actually available:
     Doctor  clamp(round(slides/3), 6, 20)    Boss    clamp(round(slides/6), 5, 12)
     Mistake clamp(round(slides/4), 6, 15)    Recall  clamp(round(slides/2), 8, 25)
   A new lecture inherits this automatically from its own slides/sections. */
function qCount(lid,kind,avail){const d=DATA[lid]||{};const sl=d.slides||((d.sections||[]).length*2)||((d.quiz||[]).length*3)||12;
 const f={doctor:[3,6,20],boss:[6,5,12],mistake:[4,6,15],recall:[2,8,25]}[kind]||[3,6,20];
 let n=Math.max(f[1],Math.min(f[2],Math.round(sl/f[0])));
 if(avail!=null)n=Math.min(n,avail);return n}
window.__qCount=qCount;
/* Balanced correct-answer positions for a round: positions cycle 0..opts-1 in shuffled
   blocks, so over a round (and over many rounds) the correct answer lands in every slot
   roughly evenly instead of clustering, and every new attempt reshuffles. */
function balPos(n,opts){const out=[];while(out.length<n){const b=[];for(let i=0;i<opts;i++)b.push(i);
  for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=b[i];b[i]=b[j];b[j]=t}
  for(const x of b){if(out.length<n)out.push(x)}}return out}
window.__balPos=balPos;


/* ===== explanation mix (Hassan, 2026-12-29) =====
   Questions and choices/answers stay exactly English. Only the explanation/reason around them
   is rendered in the mix: a flowing Arabic lead and bottom line, with the lecture's own English
   explanation kept verbatim but split sentence by sentence, every sentence isolated in its own
   bdi so segments never flip or split across lines inside the Arabic. New lectures inherit it. */
function mixEsc(x){return String(x==null?"":x).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}
function mixX(text,kind){
 const t=String(text||"").replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();
 if(!t)return "";
 const lead=kind==="wrong"?"اختيارك مش هو الصح، لأن الشرح بيقول:":kind==="right"?"إجابتك صح، والشرح بيقول:":"الشرح بيقول:";
 const parts=t.match(/[^.!?]+[.!?]+|[^.!?]+$/g)||[t];
 const body=parts.map(x=>`<bdi dir="ltr">${mixEsc(x.trim())}</bdi>`).join(" ");
 const bottom=t.length>90?`<span class="mix-bottom">الخلاصة: احفظ المصطلح بصيغته الإنجليزية زي ما هييجي في الامتحان.</span>`:"";
 return `<span class="mix-x" dir="rtl">${lead} ${body}${bottom}</span>`;
}
window.__mixX=mixX;

function quiz(sid){
 const d=DATA[sid], s=st(sid);
 const Q=d.quiz;
 if(qi>=Q.length){
  const p=pct(qscore,Q.length);
  if(p>s.quizBest)s.quizBest=p;
  s.quizAtt++;save();
  const msg=p>=90?"جامد جوي يا جينو 🔥":p>=70?"كويس، راجع الغلطات 👌":"محتاج مراجعة تانية، بس هتظبط 💪";
  let h=`<div class="card center"><div class="score-big">${qscore}/${Q.length}</div>
   <p><b>${p}%</b> · ${msg}</p>
   <p class="small">Best score: ${s.quizBest}% · attempts: ${s.quizAtt}</p>
   <button class="btn" onclick="restartQuiz()">حاول تاني · Retry</button></div>`;
  if(qmiss.length){
   h+=`<div class="card"><b>راجع الأسئلة دي:</b>`+qmiss.map(m=>`<div class="missed"><b>${m.q}</b><br>Correct: ${m.o[m.a]}${mixX(m.w,"explain")}</div>`).join("")+`</div>`;
  }
  return h;
 }
 const q=Q[qi];
 const ord=shufQo(q,sid+"|q|"+qi);
 let h=`<div class="card"><div class="prog">Question ${qi+1}/${Q.length} · score ${qscore}</div>
  <div class="q">${q.q}</div>`;
 const rightNow=qlock&&q.sel===q.a;
 ord.m.forEach((src,pos)=>{
  const op=q.o[src];
  let cls="opt";
  /* after the tap only what the answer needs stays: the pick alone when it is right, the pick and
     the correct option when it is wrong. The other two never render. */
  if(qlock){
   if(rightNow){if(src!==q.sel)return;cls+=" ok";}
   else{if(src!==q.sel&&src!==q.a)return;cls+=(src===q.a)?" ok":" bad";}
  }
  h+=`<button class="${cls}" ${qlock?"disabled":""} onclick="ans('${sid}',${src})">${op}</button>`;
 });
 if(qlock){
  /* right: nothing under the option. wrong: one short line saying why the tap was wrong, taken
     from that option's own reason in the lecture, never invented. */
  if(!rightNow){
   const whyWrong=(q.wx&&q.wx[q.sel])?q.wx[q.sel]:(q.w||"");
   if(whyWrong)h+=`<div class="fb bad">${ic('cross')} ${mixX(whyWrong,"wrong")}</div>`;
  }
  h+=`<button class="btn" onclick="nextQ()">${qi+1===Q.length?'See result':'Next'}</button>`;
 }
 return h+`</div>`;
}
function stkAny(){try{if(window.__stkAllLoad)window.__stkAllLoad()}catch(e){}const a=window.STK_ALL||[];if(a.length){window.__sb=window.__sb&&window.__sb.length?window.__sb:a.map((_,i)=>i).sort(()=>Math.random()-.5);return a[window.__sb.pop()]}const n=(window.STK&&STK.no)||[];return n.length?n[Math.floor(Math.random()*n.length)]:""}
window.stkAny=stkAny;
function stkPick(ok){const a=(window.STK&&(ok?STK.yes:STK.no))||[];return a.length?a[Math.floor(Math.random()*a.length)]:""}
window.stkPick=stkPick;
function ans(sid,i){ if(qlock)return; const q=DATA[sid].quiz[qi]; q.sel=i;qlock=true; if(i===q.a)qscore++;else qmiss.push(q); render(); }
window.ans=ans;
function nextQ(){qi++;qlock=false;render()}
window.nextQ=nextQ;
function reseed(){QSEED=(function(){try{return (((Date.now()&0xffffffff)^((Math.random()*0xffffffff)|0))>>>0)||7}catch(e){return 12345}})()}
function restartQuiz(){reseed();qi=0;qscore=0;qmiss=[];qlock=false;DATA[cur].quiz.forEach(q=>delete q.sel);render()}
window.restartQuiz=restartQuiz;

/* ---------- recall ---------- */
function getRdeck(sid){ if(!rdeck){const all=DATA[sid].recall.map((c,i)=>i);
  for(let i=all.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=all[i];all[i]=all[j];all[j]=t}
  rdeck=all.slice(0,qCount(sid,"recall",all.length))} return rdeck; }
/* The recall card is an ordinary card in the page flow that turns over in 3D. Both faces sit in
   one grid cell inside a clipping stage, so the card is exactly as tall as its taller face and the
   near edge can never poke outside it mid-turn. Every class name is rc-prefixed: .fcard is the
   full-screen modal and bare .back/.front already belong to the header and the learn cards. */
const RC_TICK='<svg class="rc-i" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12.5 9.5 18 20 6.5"/></svg>';
const RC_X='<svg class="rc-i" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
const RC_FLIP='<svg class="rc-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h12l-2.6-2.6M20 15H8l2.6 2.6"/></svg>';
function recall(sid){
 const d=DATA[sid], s=st(sid);
 const dk=getRdeck(sid);
 const done=Object.keys(s.recall).filter(k=>s.recall[k]).length;
 if(ri>=dk.length){
  rdeck=null;rbDone(sid);
  return `<div class="card center"><div class="score-big">Done</div>
  <p>You marked yourself right on ${done}/${d.recall.length} recall questions.</p>
  <button class="btn" onclick="restartRecall()">Start over</button></div>`;
 }
 const c=d.recall[dk[ri]];
 const prog=`Recall ${ri+1}/${dk.length} · answered right ${done}/${d.recall.length}`;
 return `<div class="rc${rshown?" rc-flip":""}" id="rcCard"><div class="rc-clip"><div class="rc-in">
  <div class="rc-fr" onclick="rcFlip()">
   <div class="rc-prog">${prog}</div>
   <div class="rc-q">${c.q}</div>
   <div class="rc-hint">${RC_FLIP}<span>Tap to flip</span></div>
  </div>
  <div class="rc-bk">
   <div class="rc-prog">${prog}</div>
   <div class="rc-qb">${c.q}</div>
   <div class="rc-a">${c.a}</div><div class="rc-mix" dir="rtl">الخلاصة: احفظ الإجابة بصيغتها الإنجليزية زي ما هييجي في الامتحان.</div>
   <div class="rc-btns"><button class="rc-b rc-no" onclick="rcGrade('${sid}',false)">${RC_X}<span>معرفتهاش</span></button><button class="rc-b rc-ok" onclick="rcGrade('${sid}',true)"><span>عرفتها</span>${RC_TICK}</button></div>
   <div class="rc-stamp"></div>
  </div>
 </div></div></div>`;
}
function rcFlip(){ const c=document.getElementById("rcCard"); if(!c||c.className.indexOf("rc-flip")>-1)return; c.className+=" rc-flip"; rshown=true; }
window.rcFlip=rcFlip;
function rcGrade(sid,ok){ const c=document.getElementById("rcCard"); if(!c||c.className.indexOf("rc-graded")>-1)return;
 const sp=c.querySelector(".rc-stamp");
 if(sp)sp.innerHTML=(ok?RC_TICK:RC_X)+"<span>"+(ok?"عرفتها":"معرفتهاش")+"</span>";
 c.className+=(ok?" rc-ok":" rc-no")+" rc-graded";
 try{ if(!ok && window.__agRecall) window.__agRecall(); }catch(e){}
 setTimeout(function(){ rshown=false; const f=window.recallAns||recallAns; f(sid,ok); },640);
}
window.rcGrade=rcGrade;
function showRecall(){rshown=true;render()}
window.showRecall=showRecall;
function recallAns(sid,ok){ const s=st(sid);const dk=getRdeck(sid); s.recall[dk[ri]]=ok;save(); ri++;rshown=false;render(); }
window.recallAns=recallAns;
function restartRecall(){ri=0;rshown=false;rdeck=null;render();tabReveal()}
window.restartRecall=restartRecall;


/* ---------- notes (auto key points, ranked) ---------- */
let notesTop=false;
const N_STOP=new Set("that this with from have which their there these those about into than then them they were been being also each such when what where while will would could should only more most some other over under between within through using used uses used called name list give state main know mean means does doesn have has are for and the not can may per its it's his her our out all any one two three first second".split(" "));
function nToks(s){return Array.from(new Set((String(s||"").replace(/<[^>]*>/g," ").toLowerCase().match(/[a-z][a-z-]{3,}/g)||[]).filter(w=>!N_STOP.has(w))))}
const NCACHE={};
function noteData(sid){
 if(NCACHE[sid])return NCACHE[sid];
 const d=DATA[sid];
 const units=[];
 d.sections.forEach(sc=>{units.push(nToks(sc.blocks.map(b=>b.en).join(" ")))});
 const tested=[];
 d.quiz.forEach(q=>{tested.push(nToks(q.q+" "+(q.o&&q.o[q.a]!=null?q.o[q.a]:"")))});
 d.recall.forEach(q=>{tested.push(nToks(q.q+" "+q.a))});
 const df={};units.concat(tested).forEach(u=>u.forEach(w=>{df[w]=(df[w]||0)+1}));
 const cards=d.flash.map((c,i)=>{
  const tk=nToks(c.f+" "+c.b);
  let sc=0;tk.forEach(w=>{sc+=Math.log(1+(df[w]||0))});
  sc=sc/Math.sqrt(Math.max(4,tk.length))*3;
  let hits=0;
  tested.forEach(u=>{let m=0;for(const w of tk){if(u.indexOf(w)>=0)m++;if(m>=3)break}if(m>=3)hits++});
  return {i:i,f:c.f,b:c.b,score:sc+Math.min(hits,6)*1.5,hits:hits};
 });
 cards.sort((a,b)=>b.score-a.score||a.i-b.i);
 const n=cards.length,c1=Math.max(1,Math.round(n*0.34)),c2=Math.max(c1+1,Math.round(n*0.7));
 cards.forEach((c,r)=>{c.tier=r<c1?1:(r<c2?2:3)});
 const terms=[];
 d.sections.forEach(sc=>(sc.terms||[]).forEach(tm=>{
  const w=nToks(tm[0]).concat(nToks(tm[1]).slice(0,2));let s=0;w.forEach(x=>{s+=(df[x]||0)});
  terms.push({t:tm[0],e:tm[1],a:tm[2],s:s/Math.max(1,w.length)});
 }));
 terms.sort((a,b)=>b.s-a.s);
 return NCACHE[sid]={cards:cards,terms:terms.slice(0,8)};
}
function notes(sid){
 const nd=noteData(sid);
 const tiers=[[1,ic("star")+" الأهم · Must know"],[2,"مهم · Important"],[3,"تفاصيل · Extra"]];
 let h=`<div class="card"><div class="nhead"><div dir="rtl" style="text-align:right"><b>Notes · نقاط المحاضرة</b><div class="small">نقاط مجمّعة تلقائياً من المحاضرة ومترتبة حسب الأهمية (الأكتر ظهوراً في الشرح والكويز والتسميع فوق).</div></div><button class="btn ghost" onclick="toggleNotesTop()">${notesTop?"عرض الكل":"الأهم بس"}</button></div></div><div class="nlist">`;
 let k=0;
 for(const [tr,lab] of tiers){
  if(notesTop&&tr>1)break;
  const L=nd.cards.filter(c=>c.tier===tr);
  if(!L.length)continue;
  h+=`<div class="ntier">${lab}</div>`;
  L.forEach(c=>{k++;h+=`<div class="note t${tr}"><div class="nq"><span class="nn">${k}</span>${c.f}</div><div class="na">${c.b}</div>${c.hits?`<span class="ntag">بيظهر في الكويز/التسميع × ${c.hits}</span>`:""}</div>`});
 }
 h+=`</div>`;
 if(!notesTop&&nd.terms.length){
  /* The key terms live under each Learn card as chips now; the same list is not printed twice. */
 }
 try{const sv=JSON.parse(localStorage.getItem("my3go.saved.v1")||"[]");if(sv.length)h+=`<div class="card"><div class="ntier" style="margin-top:0">محفوظاتي</div>`+sv.map(x=>`<div class="nterm"><b>${String(x.t).replace(/</g,"&lt;")}</b><span class="ar">${String(x.ar||"").replace(/</g,"&lt;")}</span></div>`).join("")+`</div>`}catch(e){}
 return h;
}
function toggleNotesTop(){notesTop=!notesTop;render()}
window.toggleNotesTop=toggleNotesTop;

/* ---------- progress ---------- */
function prog(sid){
 const d=DATA[sid], s=st(sid);
 const rd=Object.keys(s.recall).filter(k=>s.recall[k]).length;
 const rows=[["Recall answered right", rd, d.recall.length]];
 let h=`<div class="card"><h3 style="margin-top:0">Your progress</h3>`;
 for(const [l,n,m] of rows){
  h+=`<div class="prow"><div class="lbl">${l}</div><div class="bar"><div style="width:${pct(n,m)}%"></div></div><div class="val">${n}/${m}</div></div>`;
 }
 h+=`<div class="prow"><div class="lbl">Quiz best</div><div class="bar"><div style="width:${s.quizBest}%"></div></div><div class="val">${s.quizBest}%</div></div>`;
 h+=`<div class="stat-grid"><div class="s"><b>${s.quizAtt}</b><span>quiz attempts</span></div></div>`;
 h+=`<button class="btn ghost" onclick="resetProg('${sid}')">Reset progress for this lecture</button></div>`;
 return h;
}
/* A lecture's progress is not only its own S[sid]: the lab keeps the question record the mistake
   runner, the due review and the rescue round serve from (S.lab.srs), the trap bank (S.lab.traps),
   and the Boss keeps its pass flag plus a per-concept right/wrong memory (tbp, tbpOld, tbw, tbok).
   A reset that only rebuilt S[sid] left all of those behind, so the lecture came back with its
   questions in the runner, in the Boss and in the trap bank. Both stores key a lecture's entries by
   its id - "<lid>|..." for the lab keys and the Boss concept keys, the bare id for the pass maps -
   so the reset removes exactly this lecture's keys and no other lecture loses anything. */
function resetLecLab(sid){
 const pfx=sid+"|";
 const drop=function(m){if(!m)return;Object.keys(m).forEach(function(k){if(k.indexOf(pfx)===0)delete m[k]})};
 const L=S.lab;if(!L)return;
 drop(L.srs);drop(L.traps);
 const z=L.s2;if(!z)return;
 drop(z.tbw);drop(z.tbok);
 if(z.tbp)delete z.tbp[sid];
 if(z.tbpOld)delete z.tbpOld[sid];
}
function resetProg(sid){ if(confirm("Reset all progress for this lecture?")){S[sid]={read:[],flash:{},quizBest:0,quizAtt:0,recall:{}};resetLecLab(sid);save();render()} }
window.resetProg=resetProg;



/* ---------- 3D viewers ---------- */
const viewers=[];
function mkViewer(cont,sid,full){
 const def=SCENES[sid];if(!def)return null;
 const W=cont.clientWidth,H=cont.clientHeight||270;
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
 renderer.setSize(W,H);renderer.setPixelRatio(Math.min(devicePixelRatio,2));
 cont.appendChild(renderer.domElement);
 const scene=new THREE.Scene();
 const cam=new THREE.PerspectiveCamera(45,W/H,0.1,100);
 scene.add(new THREE.AmbientLight(0xffffff,0.75));
 const dl=new THREE.DirectionalLight(0xffffff,0.8);dl.position.set(4,6,6);scene.add(dl);
 const dl2=new THREE.DirectionalLight(0xa5b4fc,0.35);dl2.position.set(-5,-3,-4);scene.add(dl2);
 const pivot=new THREE.Group();scene.add(pivot);
 const g=new THREE.Group();pivot.add(g);
 const labs=[];
 def.build(g,THREE,function(t,x,y,z){labs.push({t:t,p:[x,y,z]})});
 const box=new THREE.Box3().setFromObject(g);
 const c=box.getCenter(new THREE.Vector3()),sz=box.getSize(new THREE.Vector3()).length();
 g.position.sub(c);
 labs.forEach(l=>{const o=new THREE.Object3D();o.position.set(l.p[0],l.p[1],l.p[2]);g.add(o);l.o=o});
 const cands=[];g.updateMatrixWorld(true);
 g.traverse(o=>{if(o.isMesh){const bb=new THREE.Box3().setFromObject(o);const dg=bb.getSize(new THREE.Vector3()).length();if(dg<sz*0.55&&dg>0.25){const cc=bb.getCenter(new THREE.Vector3());g.worldToLocal(cc);cands.push({o:o,c:cc})}}});
 labs.forEach(l=>{let best=null,bd=1e9;const lp=new THREE.Vector3(l.p[0],l.p[1],l.p[2]);cands.forEach(k=>{const d=k.c.distanceTo(lp);if(d<bd){bd=d;best=k}});
  if(best&&bd<sz*0.28){const t=new THREE.Object3D();t.position.copy(best.c);g.add(t);l.tg=t}});
 const ov=document.createElement("div");ov.className="vpins";cont.appendChild(ov);
 const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("class","vlines");ov.appendChild(svg);
 labs.forEach(l=>{if(l.tg){const ln=document.createElementNS("http://www.w3.org/2000/svg","line");ln.setAttribute("stroke","#fbbf24");ln.setAttribute("stroke-width","1.6");ln.setAttribute("stroke-opacity","0.9");svg.appendChild(ln);const dt=document.createElementNS("http://www.w3.org/2000/svg","circle");dt.setAttribute("r","3.5");dt.setAttribute("fill","#fbbf24");dt.setAttribute("stroke","#fff");dt.setAttribute("stroke-width","1");svg.appendChild(dt);l.ln=ln;l.dt=dt}});
 labs.forEach((l,i)=>{const e=document.createElement("span");e.className="pin";e.textContent=i+1;ov.appendChild(e);l.e=e});
 let ry=0.4,rx=0.15,dist=(function(){const vf=22.5*Math.PI/180,hf=Math.atan(Math.tan(vf)*(W/H));return (sz/2)/Math.sin(Math.min(vf,hf))*1.08})(),auto=true,idleT=null,dead=false,t0=0,p0=null,moved=0;
 const dmin=dist*0.35,dmax=dist*2.0;
 cam.position.set(0,0,dist);
 const ptrs=new Map();let lastD=0;
 const cv=renderer.domElement;cv.style.touchAction="none";
 cv.addEventListener("pointerdown",e=>{cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});auto=false;if(idleT)clearTimeout(idleT);if(ptrs.size===1){t0=Date.now();p0={x:e.clientX,y:e.clientY};moved=0}else moved=99;});
 cv.addEventListener("pointermove",e=>{
  if(!ptrs.has(e.pointerId))return;
  const p=ptrs.get(e.pointerId);
  if(ptrs.size===1){ry+=(e.clientX-p.x)*0.012;rx+=(e.clientY-p.y)*0.012;rx=Math.max(-1.4,Math.min(1.4,rx));if(p0)moved=Math.max(moved,Math.hypot(e.clientX-p0.x,e.clientY-p0.y));}
  p.x=e.clientX;p.y=e.clientY;
  if(ptrs.size===2){const a=[...ptrs.values()];const d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);if(lastD>0)dist=Math.max(dmin,Math.min(dmax,dist*lastD/d));lastD=d;}
 });
 function up(e){const single=ptrs.size===1;ptrs.delete(e.pointerId);if(ptrs.size<2)lastD=0;idleT=setTimeout(()=>auto=true,2600);
  if(!full&&e.type==="pointerup"&&single&&moved<8&&Date.now()-t0<450)openFull(sid)}
 cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
 cv.addEventListener("wheel",e=>{e.preventDefault();dist=Math.max(dmin,Math.min(dmax,dist+e.deltaY*0.01*sz/6));auto=false;},{passive:false});
 let visible=full;
 const io=full?null:new IntersectionObserver(en=>{visible=en[0].isIntersecting},{threshold:0.05});
 if(io)io.observe(cont);
 const v=new THREE.Vector3(),q=new THREE.Vector3();
 function loop(){
  if(dead)return;
  requestAnimationFrame(loop);
  if(!visible||(!full&&window.__vfull))return;
  if(auto)ry+=0.004;
  pivot.rotation.y=ry;pivot.rotation.x=rx;
  cam.position.z+=(dist-cam.position.z)*0.18;
  pivot.updateMatrixWorld(true);cam.updateMatrixWorld(true);
  renderer.render(scene,cam);
  const w=cont.clientWidth,h=cont.clientHeight;
  labs.forEach(l=>{l.o.getWorldPosition(v);const dz=cam.position.distanceTo(v);q.copy(v).project(cam);
   l.e.style.left=((q.x+1)/2*w)+"px";l.e.style.top=((1-q.y)/2*h)+"px";
   const back=dz>cam.position.z+sz*0.05;l.e.classList.toggle("back",back);
   if(l.ln){l.tg.getWorldPosition(v);q.copy(v).project(cam);const x2=(q.x+1)/2*w,y2=(1-q.y)/2*h;l.ln.setAttribute("x1",l.e.style.left.replace("px",""));l.ln.setAttribute("y1",l.e.style.top.replace("px",""));l.ln.setAttribute("x2",x2);l.ln.setAttribute("y2",y2);l.dt.setAttribute("cx",x2);l.dt.setAttribute("cy",y2);const op=back?0.3:1;l.ln.style.opacity=op;l.dt.style.opacity=op}});
 }
 loop();
 function resize(){const w=cont.clientWidth,h=cont.clientHeight;if(!w||!h)return;renderer.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()}
 window.addEventListener("resize",resize);
 return {labs:labs,destroy(){dead=true;window.removeEventListener("resize",resize);if(io)io.disconnect();renderer.dispose();try{renderer.forceContextLoss()}catch(e){}cv.remove();ov.remove()},hot(i){const e=labs[i].e;e.classList.add("hot");setTimeout(()=>e.classList.remove("hot"),1800)}};
}
function legendHTML(labs){return labs.map((l,i)=>`<button class="lchip" data-i="${i}"><b>${i+1}</b>${l.t}</button>`).join("")}
function initViewer(el){
 const sid=el.dataset.scene;
 if(!SCENES[sid])return;
 const cv=document.createElement("div");cv.className="vcv";el.appendChild(cv);
 const lg=document.createElement("div");lg.className="vleg";el.appendChild(lg);
 const eb=document.createElement("button");eb.className="vexp";eb.innerHTML=ic("zoom")+" Zoom";eb.onclick=()=>openFull(sid);el.appendChild(eb);
 const V=mkViewer(cv,sid,false);if(!V)return;
 lg.innerHTML=legendHTML(V.labs);
 lg.addEventListener("click",e=>{const b=e.target.closest(".lchip");if(b)V.hot(+b.dataset.i)});
}
let fullV=null;
function openFull(sid){
 if(fullV)return;
 const d=SCENES[sid];
 const o=document.createElement("div");o.id="vfull";
 o.innerHTML=`<div class="vfh"><div class="vft">${d.title}</div><button class="vfx" onclick="closeFull()">${ic('close')} Close</button></div><div class="vcv"></div><div class="vfl"></div><div class="vfhint">Drag to rotate · pinch to zoom · tap a number in the list to find it on the model</div>`;
 document.body.appendChild(o);window.__vfull=1;
 history.pushState({vfull:1},"");
 const V=mkViewer(o.querySelector(".vcv"),sid,true);
 const lg=o.querySelector(".vfl");lg.innerHTML=legendHTML(V.labs);
 lg.addEventListener("click",e=>{const b=e.target.closest(".lchip");if(b)V.hot(+b.dataset.i)});
 fullV={V:V,o:o};
}
function closeFull(){if(!fullV)return;if(history.state&&history.state.vfull){history.back();return}killFull()}
function openSvg(fid){
 if(fullV)return;
 const o=document.createElement("div");o.id="vfull";
 o.innerHTML=`<div class="vfh"><div class="vft">Diagram</div><button class="vfx" onclick="closeFull()">${ic('close')} Close</button></div><div class="svgsc"><div class="svgin">${SVGS[fid]}</div></div><div class="svgz"><button onclick="svgZ(-1)">−</button><button onclick="svgZ(1)">+</button></div><div class="vfhint">${SVG_CAPS[fid]||""}<br>Drag to pan · use + / − to zoom</div>`;
 document.body.appendChild(o);window.__vfull=1;history.pushState({vfull:1},"");
 fullV={V:null,o:o,z:1};svgZ(0);
}
/* A lecture that writes its figure inline in a block emits a bare <div class="svgfig">: no Zoom
   button and no click handler, so a vector figure whose labels are small at 282 px has no way in at
   all. This opens the same fullscreen viewer as openSvg, but from the SVG element itself rather than
   a key in the SVGS map, and the pass below adds the button to any figure that lacks one. */
function openSvgNode(node,cap){
 if(fullV||!node)return;
 /* Fit the drawing to the viewer instead of drawing it at its natural width: a wide viewBox
    used to run off the right edge, so the rightmost labels were unreadable. A hard width or
    height attribute on the svg beats the stylesheet, so strip both and let it scale. */
 const clone=node.cloneNode(true);
 const sv=clone.tagName&&clone.tagName.toLowerCase()==="svg"?clone:clone.querySelector("svg");
 if(sv){ sv.removeAttribute("width"); sv.removeAttribute("height");
  sv.setAttribute("preserveAspectRatio","xMidYMid meet");
  sv.style.width="100%"; sv.style.height="auto"; sv.style.maxWidth="100%"; }
 const html=clone.outerHTML;
 const o=document.createElement("div");o.id="vfull";
 o.innerHTML=`<div class="vfh"><div class="vft">Diagram</div><button class="vfx" onclick="closeFull()">${ic('close')} Close</button></div><div class="svgsc"><div class="svgin">${html}</div></div><div class="svgz"><button onclick="svgZ(-1)">−</button><button onclick="svgZ(1)">+</button></div><div class="vfhint">${cap||""}<br>Drag to pan · use + / − to zoom</div>`;
 document.body.appendChild(o);window.__vfull=1;history.pushState({vfull:1},"");
 const box=o.querySelector(".svgsc");
 fullV={V:null,o:o,z:1,base:box?Math.max(220,box.clientWidth-20):620};svgZ(0);
}
window.openSvgNode=openSvgNode;
window.__svgZoom=function(){
 document.querySelectorAll(".svgfig, div.pic").forEach(function(f){
  if(f.querySelector(".vexp")||f.getAttribute("onclick"))return;
  if(f.closest&&f.closest("#vfull"))return;
  /* A card can be a div.pic holding the drawing inline instead of a div.svgfig. Same viewer, same
     button. Two shapes must not get one: a .pic that holds a raster is a photograph and keeps its own
     openPic handler, and the svg that sits over a photograph is a label overlay (svg.lblov), not the
     picture. A .svgfig keeps working as before, including the ones that hold a raster image. */
  var isPic=f.classList&&f.classList.contains("pic");
  var vsvg=f.querySelector("svg:not(.lblov)");
  if(isPic){ if(f.querySelector("img"))return; if(!vsvg)return; }
  var inner=vsvg||f.firstElementChild; if(!inner)return;
  var b=document.createElement("button"); b.type="button"; b.className="vexp"; b.textContent="⤢ Zoom";
  b.addEventListener("click",function(ev){ if(ev&&ev.stopPropagation)ev.stopPropagation();
   var c=f.parentNode?f.parentNode.querySelector(".figcap"):null;
   openSvgNode(f.querySelector("svg:not(.lblov)")||f, c?c.textContent:""); });
  f.appendChild(b); if(!f.style.cursor)f.style.cursor="pointer";
 });
};
(function(){function go(){try{window.__svgZoom()}catch(e){}}
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){go();setTimeout(go,600);setTimeout(go,1800)});
 else{go();setTimeout(go,600);setTimeout(go,1800)}
 try{new MutationObserver(go).observe(document.documentElement,{childList:true,subtree:true});}catch(e){}
 setInterval(go,1500);})();
function svgZ(d){if(!fullV)return;fullV.z=Math.max(1,Math.min(3,fullV.z+d*0.5));const i=fullV.o.querySelector(".svgin");
 /* A keyed figure has always opened at 620 px and pans; an inline vector figure opens fitted to the
    viewer instead, because a fixed 620 on a 390 px screen cuts the drawing in half and there is no
    overlay to pan it against. fullV.base is set only by openSvgNode. */
 const base=fullV.base||620; i.style.width=(fullV.z*base)+"px";}
function killFull(){if(!fullV)return;if(fullV.V)fullV.V.destroy();fullV.o.remove();fullV=null;window.__vfull=0}
/* One press of Android's back: the app steps up a level instead of leaving it. A figure closes, an
   overlay closes, a lecture goes to its subject, a subject goes home - and home is the only screen
   where a press leaves the app. Native asks this first (MainActivity.onBackPressed); the browser's
   own back runs the same ladder through popstate, and a sentinel entry keeps the page in the app. */
function backLadder(){
 try{
  if(fullV){killFull();return true}
  const ovs=document.querySelectorAll(".fov");
  if(ovs.length){if(window.ovClose)window.ovClose(ovs[ovs.length-1].id);else ovs[ovs.length-1].remove();return true}
  if(cur){
   if(cur.indexOf("subj:")===0){goHome();return true}
   for(const k in SUBJECTS){if(builtLecs(k).indexOf(cur)>=0){goSubj(k);return true}}
   goHome();return true;
  }
  return false;              /* home: nothing left inside the app */
 }catch(e){return false}
}
window.__m3goBack=backLadder;
/* No history entry of our own: pushing one made the app's own popstate traffic (the figure viewer
   uses history) run the ladder, and a lecture screen came back as its subject list instead of
   home. Android's back asks __m3goBack directly; the browser's back button keeps its own meaning. */
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeFull()});
window.openFull=openFull;window.closeFull=closeFull;
function initViewers(){
 document.querySelectorAll(".viewer:not([data-init])").forEach(el=>{el.dataset.init="1";initViewer(el)});
}


/* ---------- study plan ---------- */
const PLAN_WEEKS=7;
const DAYS=[[6,"السبت","Sat"],[0,"الأحد","Sun"],[1,"الاتنين","Mon"],[2,"التلات","Tue"],[3,"الأربع","Wed"],[4,"الخميس","Thu"],[5,"الجمعة","Fri"]];
let planWeek=1, planFormDay=null, planEdit=null;
/* The study plan is anchored to a Saturday that is computed, never a literal date: the Saturday
   that starts the week the plan began, or the Saturday of the current week when there is no start
   date yet. A stored start date is snapped to its own Saturday, so a device that lost its plan
   cannot fall back onto an old hardcoded week. */
window.planAnchor=function(from){
 var d=from?new Date(String(from)+"T00:00:00"):new Date();
 if(isNaN(d.getTime()))d=new Date();
 var back=(d.getDay()+1)%7; /* Sat=6 -> 0 days back, Sun=0 -> 1 day back */
 d.setDate(d.getDate()-back);
 return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
};
function planState(){
 if(!S.plan||(S.planV!==2&&S.planV!==5)){
  // plan v2: all subjects, interleaved so every subject finishes by week 7; Friday = weekly review
  const keys=Object.keys(SUBJECTS), tot={}, ptr={};
  let N=0; keys.forEach(k=>{tot[k]=LECTURES[k].length;ptr[k]=0;N+=tot[k]});
  const queue=[];
  for(let n=0;n<N;n++){
   let best=null,bv=-1;
   keys.forEach(k=>{ if(ptr[k]<tot[k]){const v=(tot[k]-ptr[k])/tot[k]; if(v>bv+1e-9){bv=v;best=k}} });
   queue.push({s:best,l:ptr[best]});ptr[best]++;
  }
  const order=[6,0,1,2,3,4];
  S.plan={};
  for(let w=1;w<=PLAN_WEEKS;w++){
   S.plan[w]={6:[],0:[],1:[],2:[],3:[],4:[],5:[]};
   const items=queue.slice(Math.floor(N*(w-1)/PLAN_WEEKS),Math.floor(N*w/PLAN_WEEKS));
   {let at=0;order.forEach((dd,di)=>{const c=Math.floor(items.length/6)+(di<items.length%6?1:0);for(let z=0;z<c;z++){const it=items[at++];S.plan[w][dd].push({s:it.s,l:it.l,done:false})}})}
   const by={};items.forEach(it=>{(by[it.s]=by[it.s]||[]).push(it.l+1)});
   const parts=keys.filter(k=>by[k]).map(k=>{const a=by[k];return SUBJECTS[k].short+" "+(a.length>1?a[0]+"-"+a[a.length-1]:a[0])});
   if(parts.length)S.plan[w][5].push({s:"rev",l:-1,done:false,label:"مراجعة الأسبوع: "+parts.join(" + ")+" (كويز + تسميع)"});
  }
  S.planV=2;
  save();
 }
 // migration (no reset): start date, auto-built Friday reviews
 if(!S.planStartFix){S.planStartFix=1;if(S.planStart)S.planStart=window.planAnchor(S.planStart);save()}
 if(!S.planStart){const t=new Date();const add=-((t.getDay()+1)%7);const d=new Date(t.getFullYear(),t.getMonth(),t.getDate()+add);S.planStart=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");save()}

 if(!S.planFix3){S.planFix3=1;
  if(S.planStart!==window.planAnchor(S.planStart)){
   const keep=[],pend=[];
   for(let w=1;w<=PLAN_WEEKS;w++){const pw=S.plan[w]||{};[6,0,1,2,3,4,5].forEach(dd=>{(pw[dd]||[]).forEach(it=>{
    if(it.done)keep.push(it); else if(it.s!=="rev")pend.push(it)})})}
   const keys=Object.keys(SUBJECTS),order=[6,0,1,2,3,4],P=pend.length,np={};
   for(let w=1;w<=PLAN_WEEKS;w++){
    np[w]={6:[],0:[],1:[],2:[],3:[],4:[],5:[]};
    const items=pend.slice(Math.floor(P*(w-1)/PLAN_WEEKS),Math.floor(P*w/PLAN_WEEKS));
    let at=0;order.forEach((dd,di)=>{const c=Math.floor(items.length/6)+(di<items.length%6?1:0);for(let z=0;z<c;z++)np[w][dd].push(items[at++])});
    const by={};items.forEach(it=>{(by[it.s]=by[it.s]||[]).push(it.l+1)});
    const parts=keys.filter(k=>by[k]).map(k=>{const a=by[k].sort((x,y)=>x-y);return SUBJECTS[k].short+" "+(a.length>1?a[0]+"-"+a[a.length-1]:a[0])});
    if(parts.length)np[w][5].push({s:"rev",l:-1,done:false,auto:true,label:"مراجعة الأسبوع: "+parts.join(" + ")+" (كويز + تسميع)"});
   }
   keep.forEach(it=>{(it.s==="rev"?np[1][5]:np[1][6]).push(it)});
   S.plan=np;S.planStart=window.planAnchor(S.planStart);
  }
  save()}
 for(let w=1;w<=PLAN_WEEKS;w++){(S.plan[w][5]||[]).forEach(it=>{if(it.s==="rev"&&!it.lecs&&!it.custom&&typeof it.label==="string"&&it.label.indexOf("مراجعة الأسبوع")===0&&!it.auto)it.auto=true})}
 return S.plan;
}
function pad2(n){return String(n).padStart(2,"0")}
function planStartDate(){const a=(S.planStart||"").split("-").map(Number);return new Date(a[0],a[1]-1,a[2])}
function dayDate(w,jsd){const o=DAYS.findIndex(d=>d[0]===jsd);const b=planStartDate();return new Date(b.getFullYear(),b.getMonth(),b.getDate()+(w-1)*7+o)}
function fmtD(d){return pad2(d.getDate())+"/"+pad2(d.getMonth()+1)}
function dateInfo(){
 planState();
 const t=new Date(),td=new Date(t.getFullYear(),t.getMonth(),t.getDate()),b=planStartDate();
 const days=Math.round((td-b)/86400000);
 if(days<0)return {state:"before",week:1,jsd:td.getDay(),days};
 const wk=Math.floor(days/7)+1;
 if(wk>PLAN_WEEKS)return {state:"after",week:PLAN_WEEKS,jsd:td.getDay(),days};
 return {state:"in",week:wk,jsd:td.getDay(),days};
}
function revLecs(w,it){
 if(it.lecs&&it.lecs.length)return it.lecs;
 const out=[];const p=S.plan[w];
 DAYS.forEach(([d])=>{if(d===5)return;(p[d]||[]).forEach(x=>{if(x.s!=="rev"&&x.done&&!out.some(o=>o.s===x.s&&o.l===x.l))out.push({s:x.s,l:x.l})})});
 return out;
}
function revText(lecs){
 const keys=Object.keys(SUBJECTS),by={};
 lecs.forEach(x=>{(by[x.s]=by[x.s]||[]).push(x.l+1)});
 return keys.filter(k=>by[k]).map(k=>SUBJECTS[k].short+" "+by[k].sort((a,b)=>a-b).join(","));
}
function revLabel(w,it){
 if(it.label&&!it.auto&&!it.lecs)return it.label;
 const l=revLecs(w,it);
 if(!l.length)return "مراجعة الأسبوع: لساته مفيش محاضرات متعلّم عليها «تم» (أو اختار المحاضرات من تعديل اليوم)";
 return "مراجعة الأسبوع: "+revText(l).join(" + ")+" · "+l.length+(l.length===1?" lecture":" lectures")+" (كويز + تسميع)";
}
/* A lecture counts as studied when its boss is passed AND the next lecture in its subject has been
   opened - the last lecture of a subject has no next one, so there the boss alone is enough. This
   is his rule, not the app's old "quiz 85%" one: passing the boss is what unlocks the next lecture,
   and opening it is the evidence that he moved on.

   The plan is then marked from that: every occurrence of the lecture, in every week, because
   lateInfo carries an unfinished lecture forward into later weeks. A session he un-ticked by hand
   carries manual:1 and is never touched again. */
function studiedL(l){
 try{
  if(!l||!DATA[l])return false;
  if(!(window.__bossOK?window.__bossOK(l):false))return false;
  const m=/^([a-z]+)\d+$/.exec(l);if(!m)return false;
  const L=builtLecs(m[1]),i=L.indexOf(l);
  if(i<0||i===L.length-1)return true;            /* last in the subject: the boss is enough */
  const nx=L[i+1];
  return !!(window.__opened&&window.__opened(nx));
 }catch(e){return false}
}
window.__studiedL=studiedL;
let PLANSYNCING=false;
function planSyncFromProgress(){
 if(PLANSYNCING)return false;
 PLANSYNCING=true;
 let changed=false;
 try{
  const p=planState();
  for(const w of Object.keys(p))for(const d of Object.keys(p[w]))(p[w][d]||[]).forEach(it=>{
   if(!it||it.s==="rev"||it.done||it.manual)return;
   const lid=it.s+(it.l+1);
   if(studiedL(lid)){it.done=true;changed=true}
  });
 }catch(e){}
 PLANSYNCING=false;
 if(changed){try{save()}catch(e){}}
 return changed;
}
window.planSyncFromProgress=planSyncFromProgress;
function planStats(){
 try{planSyncFromProgress()}catch(e){}
 const p=planState();
 let done=0,total=0;
 for(const w of Object.values(p))for(const d of Object.values(w))for(const s of d){total++;if(s.done)done++}
 const di=dateInfo();
 const wk=di.week;
 let today=(di.state==="in"&&p[wk]&&p[wk][di.jsd])?p[wk][di.jsd].filter(s=>!s.done).length:0;
 if(di.state==="in"){const L=lateInfo().at[wk+"|"+di.jsd];if(L)today+=L.length}
 return {done,total,pct:pct(done,total),week:wk,today,state:di.state,start:planStartDate()};
}
function goPlan(){goHome()} /* the plan screen is removed; anything that still calls this lands home */
window.goPlan=goPlan;
function setWeek(w){planWeek=w;planFormDay=null;planEdit=null;render()}
window.setWeek=setWeek;

/* ---------- late lectures carry over (computed live, plan data untouched) ---------- */
function lateInfo(){
 const p=planState(),di=dateInfo(),at={},from={};
 if(di.state==="before")return {at:at,from:from};
 const curW=di.state==="after"?PLAN_WEEKS+1:di.week;
 const todayI=di.state==="after"?9999:(di.days%7);
 const slots=[];
 for(let w=1;w<=PLAN_WEEKS;w++)DAYS.forEach(([jd],o)=>{if(jd!==5)slots.push({w:w,jd:jd,o:o,idx:(w-1)*7+o})});
 const nowIdx=di.state==="after"?9999:di.days;
 for(let w0=1;w0<curW&&w0<=PLAN_WEEKS;w0++){
  DAYS.forEach(([jd0])=>{(p[w0][jd0]||[]).forEach((it,i)=>{
   if(it.s==="rev"||it.done)return;
   const rest=slots.filter(x=>x.w>w0&&x.idx>=nowIdx);
   let tg=rest.find(x=>(p[x.w][x.jd]||[]).some(y=>y.s===it.s));
   if(!tg)tg=rest[0];
   if(!tg)tg=slots[slots.length-1];
   const k=tg.w+"|"+tg.jd;
   (at[k]=at[k]||[]).push({w:w0,jd:jd0,i:i,it:it});
   from[w0+"|"+jd0+"|"+i]=tg;
  })});
 }
 return {at:at,from:from};
}
function planToggleLate(w,jsd,i){const p=planState();const it=p[w][jsd][i];it.done=!it.done;if(it.done)delete it.manual;else it.manual=1;save();render()}
window.planToggleLate=planToggleLate;
function planForm(jsd){planEdit=null;planFormDay=(planFormDay===jsd?null:jsd);render();if(planFormDay!==null)planLecOpts()}
window.planForm=planForm;
function planLecOpts(){
 const subj=document.getElementById("pf-subj").value;
 const sel=document.getElementById("pf-lec");
 let o="";
 if(subj==="rev")o=`<option value="-1">مراجعة عامة</option>`;
 else LECTURES[subj].forEach((l,i)=>{o+=`<option value="${i}">Lec ${i+1}: ${l}</option>`});
 sel.innerHTML=o;
}
window.planLecOpts=planLecOpts;
function planAdd(jsd){
 const subj=document.getElementById("pf-subj").value;
 const lec=parseInt(document.getElementById("pf-lec").value,10);
 const p=planState();
 p[planWeek][jsd].push(subj==="rev"?{s:"rev",l:-1,done:false,label:"مراجعة عامة"}:{s:subj,l:lec,done:false});
 save();planFormDay=null;render();
}
window.planAdd=planAdd;
function subjOpts(sel){return Object.keys(SUBJECTS).map(k=>`<option value="${k}"${k===sel?' selected':''}>${SUBJECTS[k].name}</option>`).join("")}
function planEditorHTML(jsd){
 const e=planEdit,fri=(jsd===5);
 let h=`<div class="addbox" style="border:2px solid #fbbf24"><div class="small" dir="rtl" style="text-align:right;margin-bottom:6px">${fri?"مراجعة الجمعة: اختار المحاضرات اللي عاوز تراجعها (الافتراضي: اللي علّمت عليها «تم» الأسبوع ده).":"اختار عدد المحاضرات واللي هتذاكرها اليوم دا. احذف صف أو ضيف صف."}</div>`;
 e.rows.forEach((r,i)=>{
  h+=`<div style="display:flex;gap:6px;margin:6px 0;align-items:center"><select style="flex:1;min-width:0" onchange="planEditSet(${i},'s',this.value)">${subjOpts(r.s)}</select><select style="flex:1.4;min-width:0" onchange="planEditSet(${i},'l',this.value)">${LECTURES[r.s].map((l,j)=>`<option value="${j}"${j===r.l?' selected':''}>Lec ${j+1}: ${l}</option>`).join("")}</select><button class="del" onclick="planEditDel(${i})">حذف</button></div>`;
 });
 if(!e.rows.length)h+=`<div class="small" style="margin:6px 0">${fri?"مفيش محاضرات مختارة، هتتبني تلقائي من اللي علّمت عليه «تم».":"اليوم دا هيبقى راحة."}</div>`;
 h+=`<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"><button class="chk" onclick="planEditAdd()">+ محاضرة</button>${fri?`<button class="chk" onclick="planEditAuto()">رجّع تلقائي</button>`:''}<button class="btn" style="flex:1;padding:8px" onclick="planEditSave()">حفظ</button><button class="chk" onclick="planEditCancel()">إلغاء</button></div></div>`;
 return h;
}
function planEditOpen(jsd){
 if(planEdit&&planEdit.jsd===jsd){planEdit=null;render();return}
 const p=planState(),list=p[planWeek][jsd]||[];planFormDay=null;
 let rows;
 if(jsd===5){const it=list.find(x=>x.s==="rev");rows=it?revLecs(planWeek,it).map(x=>({s:x.s,l:x.l})):[]}
 else rows=list.filter(x=>x.s!=="rev").map(x=>({s:x.s,l:x.l}));
 planEdit={jsd,rows};render();
}
window.planEditOpen=planEditOpen;
function planEditSet(i,k,v){const r=planEdit.rows[i];if(k==="s"){r.s=v;r.l=0}else r.l=parseInt(v,10);render()}
function planEditDel(i){planEdit.rows.splice(i,1);render()}
function planEditAdd(){const r=planEdit.rows,last=r[r.length-1];r.push(last?{s:last.s,l:Math.min(last.l+1,LECTURES[last.s].length-1)}:{s:"ct",l:0});render()}
function planEditAuto(){planEdit.rows=[];planEditSave()}
function planEditCancel(){planEdit=null;render()}
function planEditSave(){
 const p=planState(),j=planEdit.jsd,old=p[planWeek][j]||[];
 if(j===5){
  const it=old.find(x=>x.s==="rev");
  const lecs=planEdit.rows.map(r=>({s:r.s,l:r.l}));
  if(it){if(lecs.length){it.lecs=lecs;it.auto=false}else{delete it.lecs;it.auto=true;delete it.custom}}
  else p[planWeek][5].push({s:"rev",l:-1,done:false,auto:!lecs.length,lecs:lecs.length?lecs:undefined});
 }else{
  const nl=planEdit.rows.map(r=>{const o=old.find(x=>x.s===r.s&&x.l===r.l);return {s:r.s,l:r.l,done:o?!!o.done:false}});
  p[planWeek][j]=nl.concat(old.filter(x=>x.s==="rev"));
 }
 planEdit=null;save();render();
}
window.planEditSet=planEditSet;window.planEditDel=planEditDel;window.planEditAdd=planEditAdd;window.planEditAuto=planEditAuto;window.planEditCancel=planEditCancel;window.planEditSave=planEditSave;
function planToggle(jsd,i){const p=planState();const it=p[planWeek][jsd][i];it.done=!it.done;if(it.done)delete it.manual;else it.manual=1;save();render()}
window.planToggle=planToggle;
function planDel(jsd,i){const p=planState();p[planWeek][jsd].splice(i,1);save();render()}
window.planDel=planDel;



/* The study plan card is always the last card on the home screen. The MRI card is added by its own script after this markup is written, so its position is enforced after every
   render instead of being assumed from the order the markup happens to be in. */
function planCardLast(){
 try{
  const a=document.getElementById("app");if(!a)return;
  const cards=a.querySelectorAll(".card");let plan=null;
  for(let i=0;i<cards.length;i++){if((cards[i].getAttribute("onclick")||"").indexOf("goPlan(")>=0)plan=cards[i]}
  if(!plan)return;
  const note=a.querySelector(".footer-note");
  const last=note?note.previousElementSibling:a.lastElementChild;
  if(last!==plan){if(note)a.insertBefore(plan,note);else a.appendChild(plan)}
 }catch(e){}
}
/* The boot screen leaves as soon as a real screen is on the page. It is held for a beat so a fast
   open does not flash it, and it fades rather than cutting. */
window.__appPainted=0;
/* The bar on this screen is the download: the app under it drives it from the phone, and the
   screen does not leave until that driver says the copy on the device is current. Opened in a
   browser there is no driver, and the flag starts true so the page behaves as it always did. */
window.__bootReady=true;
window.__bootGate=function(){window.__bootReady=false;};
/* The splash reports the download, it does not wait for it: a bar that can strand him with no app
   is worse than an old page. The pull continues in the background and swaps in on the next cold
   start, which is how this app was built to work. */
window.__bootSetProgress=function(pc){try{
 /* no number on this screen: the thin line is the only progress there is */
 var v=Math.max(0,Math.min(100,Math.round(+pc||0)));
 var b=document.querySelector("#boot .bp i");
 if(b){b.style.animation="none";b.style.left="0";b.style.width=v+"%"}
 /* A download that is really moving is the only reason this screen is ever seen. Nothing to fetch,
    no network, a failed check and a stalled answer all report 0 and are treated the same way: the
    app opens at once and the download, if there is one, runs behind it. */
 if(v>0&&v<100){window.__bootBusy=1;window.__bootLastP=Date.now();
  var g=document.getElementById("boot");if(g&&!g.__off&&g.className.indexOf("show")<0)g.className="show"}
}catch(e){}};
window.__bootRelease=function(){try{window.__bootBusy=0;window.__bootShown=1}catch(e){}try{window.__bootSetProgress(100)}catch(e){}
 window.__bootReady=true;try{window.bootOff&&window.bootOff()}catch(e){}};
window.__bootFail=function(msg){try{window.__bootBusy=0;window.__bootShown=1}catch(e){}try{
 var b=document.getElementById("boot");if(!b)return;
 var d=document.getElementById("bootfail");
 if(!d){d=document.createElement("div");d.id="bootfail";
  d.style.cssText="position:fixed;left:18px;right:18px;bottom:70px;text-align:center;font-size:13px;line-height:1.9;z-index:3";
  b.appendChild(d);}
 d.textContent=msg||"تعذّر تنزيل التحديث";
 var bt=document.getElementById("bootopen");
 if(!bt){bt=document.createElement("button");bt.id="bootopen";
  bt.style.cssText="display:block;margin:12px auto 0;padding:11px 20px;border-radius:14px;border:0;font:inherit;font-weight:700;background:#7c3aed;color:#fff";
  d.appendChild(bt);}
 bt.textContent="افتح النسخة الحالية";
 bt.onclick=function(e){e.preventDefault();e.stopPropagation();window.__bootRelease()};
}catch(e){}};
function bootOff(){var b=document.getElementById("boot");if(!b||b.__off)return;
 /* the ten seconds belong to the verse: the app may be ready behind it, and it waits */
 try{if(Date.now()-(window.__BOOT0||0)<1200)return}catch(e){}
 if(window.__bootBusy&&!window.__bootShown)return;
 if(!window.__bootReady)return;
 /* two conditions, in either order: the app has a screen behind this one, and he has finished
    the eleven beads. Whichever lands last takes the boot screen away. */
 if(!window.__appPainted)return;
 b.__off=1;b.className="out";
 setTimeout(function(){if(b.parentNode)b.parentNode.removeChild(b)},380);}
function render(){
 try{var r=renderInner();window.__appPainted=1;tabRestore();try{figInk()}catch(e){}bootOff();return r}catch(e){renderFallback(e);window.__appPainted=1;bootOff()}
}
function renderFallback(e){
 try{console.error('render failed',e)}catch(_){}
 try{hdr.innerHTML='<div class="hrow"><h1>My 3go</h1></div>'}catch(_){}
 var msg='Something on this screen could not be drawn. Your saved progress is safe.';
 try{app.innerHTML='<div class="card"><h2>تعذّر عرض الشاشة</h2><p>'+msg+'</p><button class="lbtn" onclick="goHome()">Home · الرئيسية</button></div>'}catch(_){}
}
function renderInner(){
 if(!cur){home();return}
 if(cur.startsWith("subj:")){picker(cur.slice(5));return}
 if(cur==="plan"){ goHome(); return; }
 headerSubj(cur);
 /* A lecture the app has not read yet (the files load one at a time now, not all at launch):
    ask for that one file, show a short line where the lecture will be, and let __lecOne redraw
    the moment it lands. Without this the tab would draw an empty lecture from the manifest seed. */
 var _lid=cur,_dl=DATA[_lid];
 if(_dl&&_dl.lazy&&!(_dl.sections&&_dl.sections.length)){
  try{if(window.__lecWant)window.__lecWant(_lid)}catch(e){}
  app.innerHTML='<div class="card center" dir="rtl"><p class="small" id="lecmsg">بجهّز المحاضرة…</p></div>';
  clearTimeout(window.__lecT);
  window.__lecT=setTimeout(function(){var e=document.getElementById("lecmsg");
   if(e&&typeof cur!=="undefined"&&cur===_lid&&DATA[_lid]&&DATA[_lid].lazy)e.textContent="مش قادر أحمّل المحاضرة. اتأكد من النت وجرب تاني.";},9000);
  return;
 }
 if(tab==="cards")tab="learn";let body="";
 if(tab==="learn")body=learn(cur);
 
 else if(tab==="quiz")body=labLecDoc(cur);else if(tab==="err")body=labLecErr(cur);else if(tab==="tb")body=labLecTb(cur);
 else if(tab==="recall")body=recall(cur);
 
 else if(tab==="notes")body=notes(cur);
 else body=prog(cur);
 app.innerHTML=tabsHtml(cur)+body;
 initViewers();
 /* the card session draws itself around the Learn tab's cards; it reads the DOM the tab just made
    and never rebuilds a card */
/* the card-by-card session was removed on his instruction: the Learn tab goes back to the
   plain list of cards, as it was before 1.8.35. */
}
/* ---------- fun pack: streak, boss, wrapped ---------- */
function dkey(d){d=d||new Date();return d.getFullYear()+"-"+pad2(d.getMonth()+1)+"-"+pad2(d.getDate())}
function dback(n){const d=new Date();d.setDate(d.getDate()-n);return dkey(d)}
/* The streak, counted off the per-day activity log rather than off any award: consecutive days with
   an entry, ending today or yesterday. A day he studied is a fact in S.act; the chest that used to
   count it is gone, so the log is the source. */
window.__streak=function(){try{const a=S.act||{},pad=function(n){return (n<10?"0":"")+n};
 const key=function(d){return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())};
 let n=0,d=new Date(),miss=0;for(let g=0;g<400;g++){if(a[key(d)]){n++;d.setDate(d.getDate()-1)}
  else if(!miss){miss=1;d.setDate(d.getDate()-1)}else break}
 return n}catch(e){return 0}};
function actDay(){if(!S.act)S.act={};const k=dkey();if(!S.act[k])S.act[k]={q:0,c:0,f:0,r:0,b:0,l:{}};return S.act[k]}
function logAct(kind,ok,lid){const a=actDay();if(kind==="q"){a.q++;if(ok)a.c++}else a[kind]=(a[kind]||0)+1;if(lid){a.l[lid]=(a.l[lid]||0)+1}save()}
function weekStats(){
 const act=S.act||{};let days=0,q=0,c=0,f=0,r=0;const L={};
 for(let i=0;i<7;i++){const a=act[dback(i)];if(!a)continue;days++;q+=a.q;c+=a.c;f+=a.f;r+=a.r;for(const k in a.l)L[k]=(L[k]||0)+a.l[k]}
 let top=null,tv=0;for(const k in L)if(L[k]>tv){tv=L[k];top=k}
 return {days:days,q:q,c:c,f:f,r:r,acc:pct(c,q),top:top};
}
function wrappedCard(){
 const w=weekStats();
 return "";
}


/* hooks */
(function(){
 const oa=window.ans;window.ans=function(sid,i){const q=DATA[sid].quiz[qi];const was=qlock;oa(sid,i);if(!was&&q)logAct("q",i===q.a,sid)};
 const orr=window.recallAns;window.recallAns=function(sid,ok){logAct("r",ok,sid);orr(sid,ok)};
 const ogl=window.goLec;window.goLec=function(l,t){if(l&&DATA[l]){S.last=l;save()}ogl(l,t)};
})();

(function(){var m=/[?&]go=(quiz)/.exec(location.search);if(!m)return;
 var l=S.last&&DATA[S.last]?S.last:builtLecs("ct")[0];
 S.tourDone=S.tourDone||0;cur=l;tab=m[1];render();
 try{history.replaceState(null,"",location.pathname)}catch(e){}})();

window.JOKES=[{"l": "np3", "t": "الرونتجن (R) بيتقاس في الهوا بس وللأشعة السينية وجاما بس. ما تسألوش عليه في الميّة 🌬️", "f": "Roentgen limits: only gamma and X-rays, only in air"}, {"l": "np4", "t": "النشاط الإشعاعي بيقل زي رصيدك آخر الشهر: N = N0 e^(-λt) 💸", "f": "Decay law: N(t) = N0 e^(-λt)"}, {"l": "np5", "t": "اللي بيطلّع النظائر ثلاثة: المولّد (Generator)، السيكلوترون (Cyclotron)، الريأكتور (Reactor). تلاتة وأخوهم الكبير 😎", "f": "Three ways to produce isotopes: generator, cyclotron, reactor"}, {"l": "np8", "t": "Tc-99m مع tin colloid بيروح الكبد. القصدير راح الكبدة 🥫", "f": "Tc-99m tin colloid goes to the liver"}, {"l": "np9", "t": "SPECT = فوتون واحد (Single Photon) و PET = بوزيترون. لو نسيت: الأول 'سنجل' زي حالتك قبل الامتحان 😂", "f": "SPECT: Single Photon Emission CT; PET: Positron Emission Tomography"}, {"l": "np10", "t": "الـPET بيشوف أزواج أشعة جاما الناتجة من فناء البوزيترون. البوزيترون والإلكترون بيتقابلوا ويطلعوا اتنين جاما 💥", "f": "PET detects pairs of gamma rays from positron annihilation"}, {"l": "np12", "t": "ثلاث مبادئ ICRP: Justification و Optimization و Limitation. أول حرف من كل واحد J-O-L: قولها 'جول' وانت داخل الامتحان ⚽", "f": "Three ICRP principles: justification, optimization, limitation"}, {"l": "photo2", "t": "فيلم الأشعة سندوتش: قاعدة بوليستر + طبقة هاليد الفضة في الجيلاتين 🥪", "f": "Film components: base (polyester) and emulsion (silver halide in gelatin)"}, {"l": "photo3", "t": "الفيلم بيتفاعل مع أقل من 1% من الأشعة والشاشة مع 30%. يعني الشاشة بتشتغل والفيلم قاعد يتفرج 🍿", "f": "X-rays interacting with film <1%; with screen ~30%"}, {"l": "photo7", "t": "في التثبيت: اليدوي Sodium thiosulphate والأوتوماتيك Ammonium thiosulphate. الأوتوماتيك والأمونيوم: A و A زي 'آه آه' من الفيلم 😆", "f": "Fixer clearing agent: sodium thiosulphate (manual), ammonium thiosulphate (automatic)"}, {"l": "photo8", "t": "المعالجة السريعة 90 إلى 115 ثانية: أسرع من انتظارك للمكروباص 🚌", "f": "Rapid cycle: 90-115 seconds"}, {"l": "photo10", "t": "بيانات الفيلم: الاسم والتاريخ ورقم الأشعة وتاريخ الميلاد وعلامة Rt/Lt. حتى الفيلم له بطاقة 🪪", "f": "Film ID: name, date/time, X-ray no., DOB, Rt/Lt marker"}, {"l": "photo11", "t": "خطوط Pi: بتتكرر بمسافة محيط الرولر. π يعني محيط الدايرة، شفت إزاي الاسم اتسمّى؟ 🥧", "f": "Pi lines: spaced at roller circumference"}, {"l": "tech2", "t": "الـkVp في أشعة الأسنان 60 إلى 70 بس، أهدى من أشعة الصدر 🦷", "f": "Dental kVp range: 60-70 kVp"}, {"l": "tech4", "t": "في الـParalleling: الفيلم موازي لمحور السن والشعاع عمودي على الاتنين. صاحبين ماشيين جنب بعض والأشعة جاية تقطع عليهم بزاوية 90 درجة 🚦", "f": "Paralleling: film parallel to tooth long axis; beam at right angles to tooth and film"}, {"l": "tech5", "t": "أشعة البطن: على الزفير (Expiration) وبين 70 و80 kVp. خد نفس واطلعه بجى 😮‍💨", "f": "Abdomen exposure phase: expiration; kVp 70-80"}, {"l": "tech11", "t": "الضلوع 12 زوج: 7 حقيقيين و3 مزيّفين و2 عايمين (floating). زي شلة الأصحاب بالظبط 😂", "f": "Ribs: 12 pairs: 7 true, 3 false, 2 floating"}, {"l": "tech12", "t": "أشعة الصدر PA: 80 kV و 2.5 mAs. الـLateral أعلى شوية: 85 إلى 90 kV 🫁", "f": "PA chest 80 kV, 2.5 mAs; lateral chest 85-90 kV"}, {"l": "tech13", "t": "الجمجمة 22 عظمة: 8 للمخ و14 للوش. الوش أكتر من المخ في العظام، وبعدين يقولوا الشكل مش مهم 😎", "f": "Skull bones: 22 (8 cranial, 14 facial)"}, {"l": "tech15", "t": "الجيوب الأنفية الأربعة M-F-E-S: Maxillary و Frontal و Ethmoid و Sphenoid. اقرأها 'مفيش' ... مفيش حاجة تنساها 😄", "f": "Paranasal sinuses: maxillary, frontal, ethmoid, sphenoid"}, {"l": "tech17", "t": "النخاع الشوكي بيخلص عند L1 (conus medullaris). لساته بدري على الفقرات اللي بعدها يا خوي 😅", "f": "Spinal cord ends at the lower border of L1 (conus medullaris)"}, {"l": "tech18", "t": "1-5-7: C1 عند الماستويد، C5 عند الغضروف الدرقي، C7 هو Vertebra prominens. اعتبرها رقم موبايل صاحبك 📱", "f": "Mastoid C1; thyroid cartilage C5; vertebra prominens C7"}];
/* ---------- Jino Lab ---------- */
(function(){
const SUBJ=subjKeys();
function LB(){if(!S.lab)S.lab={srs:{},best60:{},exam:{}};if(!S.lab.srs)S.lab.srs={};if(!S.lab.best60)S.lab.best60={};if(!S.lab.exam)S.lab.exam={};return S.lab}
const IV=[0,1,2,4,8,16];
function addDays(n){const d=new Date();d.setDate(d.getDate()+n);return dkey(d)}
function rec(key,ok){const L=LB(),e=L.srs[key]||{b:0,d:dkey(),a:0,w:0};e.a++;if(ok){e.b=Math.min(5,e.b+1)}else{e.b=0;e.w++}e.d=addDays(IV[e.b]);L.srs[key]=e;save()}
const TIV=[1,3,7,14];
function trapRec(key,pick,ok){const L=LB();if(!L.traps)L.traps={};const e=L.traps[key];
 if(ok){if(e){e.n++;if(e.n>=TIV.length)delete L.traps[key];else e.d=addDays(TIV[e.n]);save()}}
 else{L.traps[key]={p:pick,n:0,d:addDays(TIV[0]),w:(e?e.w:0)+1};save()}}
window.__trapRec=trapRec;
function trapKeys(sj,onlyDue){const L=LB(),T=L.traps||{},t=dkey(),ls=new Set(lecs(sj));return Object.keys(T).filter(k=>ls.has(k.split("|")[0])&&(!onlyDue||T[k].d<=t)).sort((a,b)=>T[b].w-T[a].w)}
function lecs(sj){return sj==="all"?SUBJ.reduce((a,s)=>a.concat(builtLecs(s)),[]):builtLecs(sj)}
function shuf(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=a[i];a[i]=a[j];a[j]=t}return a}
function sname(sj){return sj==="all"?"كل المواد":SUBJECTS[sj].short}
function subjOf(lid){return lid.replace(/\d+$/,"")}
/* hooks: record every answer */
(function(){
 const oa=window.ans;window.ans=function(sid,i){const q=DATA[sid].quiz[qi],was=qlock;oa(sid,i);if(!was&&q)rec(sid+"|q|"+qi,i===q.a)};
 const orr=window.recallAns;window.recallAns=function(sid,ok){const idx=getRdeck(sid)[ri];rec(sid+"|r|"+idx,ok);orr(sid,ok)};
})();
function itemOf(k){const p=k.split("|"),lid=p[0],t=p[1],i=+p[2],d=DATA[lid];if(!d)return null;
 if(t==="q"){const q=d.quiz[i];return q?{lid:lid,t:t,k:k,q:q.q,o:q.o,a:q.a,w:q.w}:null}
 if(t==="f"){const c=d.flash[i];return c?{lid:lid,t:t,k:k,q:c.f,ans:c.b}:null}
 const c=d.recall[i];return c?{lid:lid,t:t,k:k,q:c.q,ans:c.a,w:c.w}:null}
function allQKeys(sj){const r=[];lecs(sj).forEach(l=>DATA[l].quiz.forEach((q,i)=>r.push(l+"|q|"+i)));return r}
function dueKeys(sj){const L=LB(),t=dkey(),ls=new Set(lecs(sj));return Object.keys(L.srs).filter(k=>ls.has(k.split("|")[0])&&L.srs[k].d<=t).sort((a,b)=>L.srs[a].b-L.srs[b].b)}
function weakKeys(sj){const L=LB(),ls=new Set(lecs(sj));return Object.keys(L.srs).filter(k=>ls.has(k.split("|")[0])&&(L.srs[k].w>0||L.srs[k].b<=1)).sort((a,b)=>(L.srs[b].w-L.srs[a].w)||(L.srs[a].b-L.srs[b].b))}
/* ---------- runner ---------- */
let R=null,TM=0,AT=0;
const MODEN={trap:"بنك الفخاخ",srs:"مراجعة النهاردة",rescue:"إنقاذ ليلة الامتحان",blitz:"تحدي الـ60 ثانية",mist:"تمرين على أخطائك",boss:"البوس"};
function start(mode,sj,keys,secs){keys=keys.filter(k=>itemOf(k));R={mode:mode,sj:sj,keys:keys,k:0,score:0,n:0,lock:false,sel:null,show:false,secs:secs||0,end:secs?Date.now()+secs*1000:0,done:false,wrong:[]};cur="lab:run";render();window.scrollTo(0,0);
 if(secs){clearInterval(TM);TM=setInterval(tick,250)}}
function tick(){if(!R||R.done||!R.end){clearInterval(TM);TM=0;return}
 const left=Math.max(0,Math.ceil((R.end-Date.now())/1000));const el=document.getElementById("ltime");
 if(el){el.textContent=pad2(Math.floor(left/60))+":"+pad2(left%60);if(left<=10)el.classList.add("hot")}
 if(left<=0){finish()}}
function finish(){if(!R)return;R.done=true;clearInterval(TM);TM=0;clearTimeout(AT);
 if(R.mode==="blitz"){const L=LB(),b=L.best60[R.sj]||0;R.newBest=R.score>b;if(R.newBest){L.best60[R.sj]=R.score}save()}
 render()}
function cardTop(){const left=R.end?Math.max(0,Math.ceil((R.end-Date.now())/1000)):0;
 return `<div class="ltop"><b>${MODEN[R.mode]} · ${sname(R.sj)}</b>${R.end?`<span id="ltime" class="ltime">${pad2(Math.floor(left/60))+":"+pad2(left%60)}</span>`:`<span class="small">${Math.min(R.k+1,R.keys.length)}/${R.keys.length}</span>`}</div><div class="small" style="margin-bottom:6px">الصح: ${R.score} · اللي جاوبته: ${R.n}</div>`}
function runView(){
 if(!R)return `<div class="card center">مفيش جلسة شغالة.</div>`;
 if(R.done||R.k>=R.keys.length){
  const p=pct(R.score,R.n);
  let h=`<div class="card center"><div class="score-big">${R.score}/${R.n}</div><p><b>${p}%</b> · ${R.n?(p>=80?"جامد جوي 🔥":p>=60?"كويس، كمّل 👌":"محتاج مراجعة، بس هتظبط 💪"):"لساته ما جاوبتش حاجة"}</p>`;
  if(R.mode==="blitz")h+=`<p>${R.newBest?"🏆 رقم قياسي جديد!":"أفضل رقم ليك"}: <b>${LB().best60[R.sj]||0}</b> إجابة صح في 60 ثانية</p>`;
  h+=`<button class="btn" onclick="labAgain()">كمان مرة</button><button class="btn ghost" onclick="goLab()">رجوع للمعمل</button></div>`;
  if(R.wrong.length){h+=`<div class="card"><b>راجع الأسئلة دي:</b>`+R.wrong.map(it=>`<div class="missed"><b>${it.q}</b><br>${it.o?"Correct: "+it.o[it.a]:it.ans}${it.w?mixX(it.w,"explain"):""}</div>`).join("")+`</div>`}
  return h}
 const it=itemOf(R.keys[R.k]);
 const _bp=R.mode==="boss"?R.keys[R.k].split("|"):null;
 const _pos=_bp?` · سؤال ${(+_bp[2])+1} من ${DATA[it.lid].quiz.length}`:"";
 let h=`<div class="card">`+cardTop()+`<div class="small">${DATA[it.lid].name} · ${DATA[it.lid].lec}${_pos}</div><div class="q">${it.q}</div>`;
 {const tp=(LB().traps||{})[R.keys[R.k]];if(tp&&!R.lock)h+=`<div class="small" dir="rtl" class="warnink" style="margin:4px 0">🪤 سؤال فخ: وقعت فيه قبل إكده. ركّز!</div>`;if(tp&&R.lock&&it.o&&tp.p!==it.a&&R.sel!==tp.p)h+=`<div class="small" dir="rtl" class="warnink">الفخ كان: «${it.o[tp.p]}»</div>`}
 if(it.t==="q"){
  const _right=R.lock&&R.sel===it.a;
  it.o.forEach((op,i)=>{let c="opt";
   if(R.lock){if(_right){if(i!==it.a)return;c+=" ok"}else{if(i!==it.a&&i!==R.sel)return;c+=(i===it.a)?" ok":" bad"}}
   h+=`<button class="${c}" ${R.lock?"disabled":""} onclick="labAns(${i})">${op}</button>`});
  if(R.lock){const right=_right;
   if(!right){const wx=(it.wx&&it.wx[R.sel])?it.wx[R.sel]:(it.w||"");
    if(wx)h+=`<div class="fb bad">${ic('cross')} ${mixX(wx,"wrong")}</div>`;
    h+=`<div class="small" dir="rtl" class="warnink" style="margin-top:4px">🪤 اتسجل في بنك الفخاخ، هيرجعلك بعد يوم.</div>`}
   if(window.__tapAdv)window.__tapAdv.set(labNext);}
 }else{
  if(!R.show)h+=`<button class="btn" onclick="labShow()">اعرض الإجابة</button>`;
  else h+=`<div class="fb ok" style="direction:ltr;text-align:left">${it.ans}${it.w?mixX(it.w,"explain"):""}</div><div class="tn2"><button class="btn" onclick="labGrade(1)">عرفتها ✅</button><button class="btn ghost" onclick="labGrade(0)">ماعرفتهاش ❌</button></div>`;
 }
 return h+`</div>`}
function advance(){R.k++;R.lock=false;R.sel=null;R.show=false;if(R.k>=R.keys.length)finish();else render()}
window.labAns=function(i){if(!R||R.lock||R.done)return;const it=itemOf(R.keys[R.k]),ok=i===it.a;R.lock=true;R.sel=i;R.n++;if(ok)R.score++;else R.wrong.push(it);rec(it.k,ok);trapRec(it.k,i,ok);logAct("q",ok,it.lid);render();
 if(R.mode==="blitz"){clearTimeout(AT);AT=setTimeout(function(){if(R&&!R.done)advance()},ok?600:1400)}};
window.labNext=function(){advance()};
window.labShow=function(){R.show=true;render()};
window.labGrade=function(ok){const it=itemOf(R.keys[R.k]);R.n++;if(ok)R.score++;else R.wrong.push(it);rec(it.k,!!ok);logAct(it.t==="f"?"f":"r",!!ok,it.lid);advance()};
window.labAgain=function(){if(R)labGo(R.mode,R.sj)};
/* ---------- البوس: الأخطاء من كل المواد ---------- */
/* A mistake is a recorded question (S.lab.srs, the store "تمرين على أخطائك" reads) with w>0 that has
   not been answered right twice since: rec() drops b to 0 on a wrong answer and raises it by one on a
   correct one, so b>=2 means two correct in a row and the entry leaves the pool. */
function bossKeys(){const L=LB(),out=[];
 Object.keys(L.srs).forEach(function(k){const p=k.split("|");if(p[1]!=="q")return;const e=L.srs[k];
  if(!e||!(e.w>0)||(e.b||0)>=2)return;if(!itemOf(k))return;out.push(k)});
 return out}
function bossStat(){const ks=bossKeys(),lec={},sub={};
 ks.forEach(function(k){const lid=k.split("|")[0];lec[lid]=1;sub[subjOf(lid)]=1});
 return {n:ks.length,lec:Object.keys(lec).length,sub:Object.keys(sub).length}}
function bossMix(ks){const L=LB(),g={};
 ks.forEach(function(k){const s=subjOf(k.split("|")[0]);(g[s]=g[s]||[]).push(k)});
 const gs=Object.keys(g).map(function(s){return shuf(g[s]).sort(function(a,b){return (L.srs[b].w||0)-(L.srs[a].w||0)})});
 const out=[];let more=true;
 while(more){more=false;gs.forEach(function(a){if(a.length){out.push(a.shift());more=true}})}
 return out}
function bossSubTxt(n){return n===1?"مادة واحدة":n===2?"مادتين":"مواد"}
window.bossStart=function(){const k=bossMix(bossKeys());if(!k.length)return;start("boss","all",k)};
window.bossStat=bossStat;
function bossView(){
 const s=bossStat();
 let h=`<div class="card center"><div style="font-size:54px">👹</div><h2 style="margin:6px 0">البوس</h2>`;
 if(s.n){
  h+=`<p dir="rtl">عندك <b>${s.n}</b> غلطة من <b>${s.lec}</b> محاضرة في <b>${s.sub}</b> ${bossSubTxt(s.sub)}.</p>`;
  h+=`<p class="small" dir="rtl">أسئلة من كل المواد مختلطة، وكل سؤال مكتوب جنبه مادته ومحاضرته ورقمه في المحاضرة. الغلطة بتفضل هنا لحد ما تجاوبها صح مرتين ورا بعض، وبعدها بتطلع لوحدها.</p>`;
  h+=`<button class="btn" onclick="bossStart()">ابدأ البوس</button>`;
 }else{
  h+=`<p dir="rtl">مافيش غلطات متسجلة لسه.</p>`;
  h+=`<p class="small" dir="rtl">أي سؤال تغلط فيه في كويز المحاضرة أو في التسميع بيدخل هنا لوحده، وأول ما تجاوبه صح مرتين بيطلع.</p>`;
 }
 return h+`</div>`}
/* ---------- بنك الفخاخ: the bank's own screen ---------- */
/* A trap the bank can serve is a recorded trap whose quiz item still exists: trapKeys only asks that
   the lecture is in the tree, and a lecture's quiz can be edited under a recorded index. The card,
   this screen and the runner all read this one count, so an empty bank can never look full and a
   full one can never open a session with nothing to ask. */
function trapStat(){const all=trapKeys("all",false).filter(k=>itemOf(k)),due=trapKeys("all",true).filter(k=>itemOf(k));return {n:all.length,due:due.length}}
function trapView(){
 const s=trapStat();
 let h=`<div class="card center"><div style="font-size:54px">🪤</div><h2 style="margin:6px 0">بنك الفخاخ</h2>`;
 if(s.n){
  h+=`<p dir="rtl">في البنك <b>${s.n}</b> فخ${s.due?`، ومستحق النهاردة <b>${s.due}</b>`:"، ومفيش ولا واحد مستحق النهاردة"}.</p>`;
  h+=`<p class="small" dir="rtl">أي سؤال بتختار فيه إجابة غلط بيتسجل هنا ويرجعلك بعد يوم، 3، 7، 14. 4 مرات صح ورا بعض والفخ بيتشال لوحده.</p>`;
  h+=`<button class="btn" onclick="labGo('trap','all')">ابدأ الفخاخ</button>`;
 }else{
  h+=`<p dir="rtl">مافيش فخاخ متسجلة لسه.</p>`;
  h+=`<p class="small" dir="rtl">أي سؤال بتختار فيه إجابة غلط بيدخل هنا لوحده، وأول ما تجاوبه صح 4 مرات ورا بعض بيطلع.</p>`;
 }
 return h+`</div>`}
/* ---------- starters ---------- */
function labGo(mode,sj){
 if(mode==="boss"){window.bossStart();return}
 if(mode==="srs"){let k=dueKeys(sj);if(!k.length){const L=LB();k=shuf(allQKeys(sj).filter(x=>!L.srs[x])).slice(0,10)}start("srs",sj,k.slice(0,20));return}
 if(mode==="trap"){let k=trapKeys(sj,true).filter(x=>itemOf(x));if(!k.length)k=trapKeys(sj,false).filter(x=>itemOf(x));
  if(!k.length){cur="lab:trap";render();window.scrollTo(0,0);return}
  start("trap",sj,k.slice(0,15));return}
 if(mode==="rescue"){let k=weakKeys(sj);const L=LB();const rest=shuf(allQKeys(sj).filter(x=>k.indexOf(x)<0&&!(L.srs[x]&&L.srs[x].b>=3)));k=k.concat(rest).slice(0,60);start("rescue",sj,k,600);return}
 if(mode==="blitz"){start("blitz",sj,shuf(allQKeys(sj)),60);return}
}
window.labGo=labGo;window.labRec=rec;window.__labR=function(){return R};
window.labMist=function(lid){const L=LB();const k=Object.keys(L.srs).filter(x=>x.split("|")[0]===lid&&L.srs[x].w>0).sort((a,b)=>L.srs[b].w-L.srs[a].w).slice(0,15);start("mist",subjOf(lid),k)};
window.goLab=function(x){cur=x||"lab";render();window.scrollTo(0,0)};
window.goLabTo=function(x){cur=x;render();window.scrollTo(0,0)};
/* ---------- views ---------- */
function sbtn(fn,all){return `<div class="lgrid">`+(all?`<button class="lbtn" onclick="${fn}('all')">كل المواد</button>`:"")+SUBJ.map(s=>`<button class="lbtn" onclick="${fn}('${s}')">${SUBJECTS[s].short}</button>`).join("")+`</div>`}
/* "افتح كل المحاضرات": a switch the user turns on and off himself. While it is on every lecture in
   every subject opens regardless of the sequential unlock. Nothing is marked done and no progress is
   written, so turning it off puts the locks back exactly where they were. */
window.unlockToggle=function(){S.unlockAll=!S.unlockAll;save();render()};
function hub(){
 const due=dueKeys("all").length,tot=Object.keys(LB().srs).length;
 const unl=!!S.unlockAll;
 let h=`<div class="card lab-unlock"><h3 style="margin-top:0">${ic('unlock')} افتح كل المحاضرات</h3><p class="small" dir="rtl" style="text-align:right;margin-top:0">يفتح كل المحاضرات في كل المواد مؤقتًا. اقفله ويرجع القفل زي ما كان بالظبط، ومفيش تقدم بيضيع.</p><button class="btn ${unl?"":"ghost"}" style="width:100%" onclick="unlockToggle()">${unl?"مفتوح دلوقتي · اقفل":"مقفول · افتح"}</button><p class="small" style="margin:8px 0 0">${unl?"All lectures are open. Turn it off to restore the lock.":"Lectures follow the normal unlock order."}</p></div>`;
 h+=`<div class="card lab-srs"><h3 style="margin-top:0">${ic('refresh')} مراجعة النهاردة <span class="small">Spaced repetition</span></h3><p class="small" dir="rtl">الأسئلة اللي غلطت فيها بترجع بسرعة، واللي بتجاوبها صح بتتباعد (يوم، 2، 4، 8، 16). مستحق النهاردة: <b>${due}</b> من ${tot} سؤال متسجل.</p><button class="btn" onclick="labGo('srs','all')">${due?"ابدأ المراجعة":"ابدأ 10 أسئلة جديدة"}</button></div>`;
 {const bs=bossStat();
  h+=`<div class="card lab-boss"><h3 style="margin-top:0">${ic('boss')} البوس <span class="small">أخطاء كل المواد</span></h3><p class="small" dir="rtl">${bs.n?`عندك <b>${bs.n}</b> غلطة من <b>${bs.lec}</b> محاضرة في <b>${bs.sub}</b> ${bossSubTxt(bs.sub)}.`:"مافيش غلطات متسجلة لسه. أي سؤال تغلط فيه بيدخل هنا لوحده."}</p><button class="btn" onclick="goLabTo('lab:boss')">افتح البوس</button></div>`}
 h+=`<div class="card lab-rescue"><h3 style="margin-top:0">${ic('warn')} إنقاذ ليلة الامتحان · 10 دقايق</h3><p class="small" dir="rtl">10 دقايق بالظبط على نقط ضعفك (الأسئلة اللي غلطت فيها الأول). اختار المادة:</p>${sbtn("labRescue",true)}</div>`;
 {const ts=trapStat();h+=`<div class="card lab-trap"><h3 style="margin-top:0">${ic('mistake')} بنك الفخاخ</h3><p class="small" dir="rtl">أي سؤال اتخدعت فيه بتختار إجابة غلط بيتسجل هِنا ويرجعلك بعد يوم، 3، 7، 14. 4 مرات صح ورا بعض والفخ بيتشال. في البنك: <b>${ts.n}</b> فخ · مستحق: <b>${ts.due}</b>.</p><button class="btn" onclick="goLabTo('lab:trap')">افتح الفخاخ</button></div>`}
 h+=`<div class="card lab-blitz"><h3 style="margin-top:0">${ic('bolt')} تحدي الـ60 ثانية</h3><p class="small" dir="rtl">أكبر عدد إجابات صح في دقيقة. اختار المادة:</p>${sbtn("labBlitz",true)}<div class="small" style="margin-top:6px">أفضل أرقامك: ${Object.keys(LB().best60).map(s=>sname(s)+" "+LB().best60[s]).join(" · ")||"لساته ما لعبتش"}</div></div>`;
 h+=`<div class="card lab-emerg"><h3 style="margin-top:0">🆘 وضع الطوارئ · أهم 20 نقطة</h3><p class="small" dir="rtl">أهم 20 نقطة في المادة (من الـNotes، مترتبة بالأهمية) في صفحة واحدة تقراها قبل الامتحان بدقايق.</p>${sbtn("labEmerg",false)}</div>`;
 h+=`<button class="card labrow lab-map" onclick="goLab('lab:map')"><b>${ic('map')} خريطة الأخطاء</b><span class="small">أضعف 3 محاضرات في كل مادة</span></button>`;
 h+=`<button class="card labrow lab-exam" onclick="goLab('lab:exam')"><b>⏳ عدّاد الامتحان وخطة اليوم</b><span class="small">دخّل تاريخ كل مادة والخطة تتحسب لوحدها</span></button>`;
 return h}
window.labRescue=function(s){labGo("rescue",s)};window.labBlitz=function(s){labGo("blitz",s)};window.labEmerg=function(s){goLab("lab:emerg:"+s)};
function emergView(sj){
 let all=[];lecs(sj).forEach(l=>{try{noteData(l).cards.forEach(c=>all.push({l:l,f:c.f,b:c.b,t:c.tier,h:c.hits||0}))}catch(e){}});
 all.sort((a,b)=>(a.t-b.t)||(b.h-a.h));const top=all.slice(0,20);
 let h=`<div class="card"><h3 style="margin-top:0">🆘 أهم ${top.length} نقطة · ${SUBJECTS[sj].name}</h3><p class="small" dir="rtl">مترتبة من الأهم (\ic("star")+") حسب بيظهر قد إيه في الكويز والتسميع. دوس على أي نقطة تظهرلك إجابتها.</p></div>`;
 top.forEach((c,i)=>{h+=`<div class="card emn" onclick="this.classList.toggle('open')"><div class="nq"><span class="nn">${i+1}</span>${c.f}</div><div class="na emb">${c.b}</div><div class="small">${DATA[c.l].lec}</div></div>`});
 return h}
function mapView(){
 const L=LB();let h=`<div class="card labmap"><h3 style="margin-top:0">${ic('map')} خريطة الأخطاء</h3><p class="small" dir="rtl">أضعف 3 محاضرات في كل مادة حسب إجاباتك. الخريطة بتتملي كل ما تحل أسئلة في الكويز أو التسميع.</p></div>`;
 for(const s of SUBJ){
  const st2={};Object.keys(L.srs).forEach(k=>{const l=k.split("|")[0];if(subjOf(l)!==s)return;const e=L.srs[k];(st2[l]=st2[l]||{a:0,w:0});st2[l].a+=e.a;st2[l].w+=e.w});
  const rows=Object.keys(st2).filter(l=>st2[l].w>0).sort((a,b)=>(st2[b].w/st2[b].a-st2[a].w/st2[a].a)||(st2[b].w-st2[a].w)).slice(0,3);
  h+=`<div class="card"><b>${SUBJECTS[s].name}</b>`;
  if(!Object.keys(st2).length)h+=`<div class="small">لسّا مفيش إجابات متسجلة. حل كويز وتعالى.</div>`;
  else if(!rows.length)h+=`<div class="small">✅ مفيش أخطاء متسجلة لحد دلوك.</div>`;
  rows.forEach(l=>{const e=st2[l],acc=pct(e.a-e.w,e.a);h+=`<div class="mrow"><div dir="ltr" style="text-align:left"><b>${DATA[l].lec}</b><div class="small">${e.w} غلط من ${e.a} · دقة ${acc}%</div></div><div class="bar"><div style="width:${acc}%;background:#ef4444"></div></div><button class="btn ghost" onclick="labMist('${l}')">تمرّن على أخطائها</button></div>`});
  h+=`</div>`}
 return h}
const _jsec={};
function jokeSecs(lid){
 if(_jsec[lid])return _jsec[lid];
 const d=DATA[lid],res={};
 const strip=s=>s.replace(/<[^>]+>/g," ").toLowerCase();
 const txt=d.sections.map(s=>strip(s.title_en+" "+s.blocks.map(b=>b.en).join(" ")));
 (window.JOKES||[]).filter(j=>j.l===lid).forEach(j=>{
  const w=j.f.toLowerCase().split(/[^a-z0-9]+/).filter(x=>x.length>3);
  let best=0,bs=-1;
  txt.forEach((t,k)=>{const sc=w.filter(x=>t.includes(x)).length;if(sc>bs){bs=sc;best=k}});
  (res[best]=res[best]||[]).push(j)});
 return _jsec[lid]=res}
function jokesUnder(lid,k){
 const L=jokeSecs(lid)[k];
 if(!L)return "";
 return L.map(j=>`<div class="jitem" dir="rtl"><div class="jt">${j.t}</div><div class="small" dir="ltr" style="text-align:left">${ic('bulb')} ${j.f}</div></div>`).join("")}
window.jokesUnder=jokesUnder;
function daysTo(s){if(!s)return null;const a=new Date(dkey()+"T00:00:00"),b=new Date(s+"T00:00:00");return Math.round((b-a)/864e5)}
window.labExam=function(s,v){LB().exam[s]=v||"";save();render()};
function examView(){
 const E=LB().exam;let h=`<div class="card labexam"><h3 style="margin-top:0">⏳ عدّاد الامتحان</h3><p class="small" dir="rtl">دخّل تاريخ امتحان كل مادة (لو لساته مش معروف سيبه فاضي، التطبيق مش بيخمّن). الخطة بتوزع المحاضرات اللي لساته ماخلصتهاش على الأيام اللي فاضلة.</p>`;
 for(const s of SUBJ){const d=daysTo(E[s]);h+=`<div class="erow"><b>${SUBJECTS[s].short}</b><input type="date" value="${E[s]||""}" onchange="labExam('${s}',this.value)"><span class="small">${E[s]?(d>0?"فاضل "+d+" يوم":d===0?"الامتحان النهاردة!":"عدّى"):"حدد التاريخ"}</span></div>`}
 h+=`</div>`;
 const act=SUBJ.filter(s=>E[s]&&daysTo(E[s])>=0).sort((a,b)=>daysTo(E[a])-daysTo(E[b]));
 if(!act.length){return h+`<div class="card center small" dir="rtl">دخّل تاريخ مادة واحدة على الأقل عشان تظهرلك خطة النهاردة.</div>`}
 h+=`<div class="card"><h3 style="margin-top:0">${ic('clipboard')} خطة النهاردة</h3>`;
 for(const s of act){const d=daysTo(E[s]),left=builtLecs(s).filter(l=>lecProgress(l)<100).sort((a,b)=>lecProgress(a)-lecProgress(b));
  const per=left.length?Math.ceil(left.length/Math.max(1,d)):0,today=left.slice(0,per);
  h+=`<div class="prow2"><b>${SUBJECTS[s].name}</b> <span class="small">· فاضل ${d} يوم · ${left.length} محاضرة لسّا · النهاردة ${today.length}</span>`;
  h+=today.map(l=>`<div class="prow3"><span dir="ltr">${DATA[l].lec}</span><button class="btn ghost" onclick="goLec('${l}','learn')">افتح</button></div>`).join("")||`<div class="small">✅ كل محاضرات المادة خلصت.</div>`;
  h+=`</div>`}
 return h+`</div>`}
/* ---------- render ---------- */
function labHdr(t,sub){hdr.innerHTML=`<button class="back" onclick="${cur==="lab"?"goHome()":"goLab()"}">&#8592; ${cur==="lab"?"All subjects":"المعمل"}</button><div class="hrow"><h1>${t}</h1></div><p>${sub}</p>`}
function labRender(){
 const c=cur;
 if(c==="lab"){labHdr("My 3go","أدوات مذاكرة تجريبية");app.innerHTML=hub()}
 else if(c==="lab:run"){labHdr("جلسة","");app.innerHTML=runView()}
 else if(c==="lab:map"){labHdr("خريطة الأخطاء","");app.innerHTML=mapView()}
 else if(c==="lab:exam"){labHdr("عدّاد الامتحان","");app.innerHTML=examView()}
 else if(c==="lab:boss"){labHdr("البوس","الأخطاء من كل المواد");app.innerHTML=bossView()}
 else if(c==="lab:trap"){labHdr("بنك الفخاخ","");app.innerHTML=trapView()}
 else if(c.indexOf("lab:emerg:")===0){labHdr("وضع الطوارئ","");app.innerHTML=emergView(c.slice(10))}
 else{cur="lab";labRender()}
}
const _r=render;render=function(){if(!(cur&&cur.indexOf("lab")===0)&&TM){clearInterval(TM);TM=0}if(cur&&cur.indexOf("lab")===0){labRender();return}_r()};
})();
/* no-repeat line generator: separate Doctor and Mistake banks, global memory across lectures and retakes */
const LG=(function(){
const MK="my3go.lines.v1";let mem={};try{mem=JSON.parse(localStorage.getItem(MK)||"{}")}catch(e){mem={}}

function save(){try{localStorage.setItem(MK,JSON.stringify(mem))}catch(e){}}
function ri(n){return Math.floor(Math.random()*n)}
function gen(cat,O,C,E,fill){
 const total=O.length*C.length*E.length;let used=mem[cat]||[];
 if(used.length>=total*0.98){used=[];mem[cat]=used}
 const set=new Set(used);const cn=mem["n_"+cat]=mem["n_"+cat]||{o:[],c:[],e:[]};
 function mn(a,L){while(a.length<L)a.push(0);const m=Math.min.apply(null,a.slice(0,L));const r=[];for(let x=0;x<L;x++)if(a[x]===m)r.push(x);return r}
 let i,j,k,key,t=0;
 do{const po=mn(cn.o,O.length),pc=mn(cn.c,C.length),pe=mn(cn.e,E.length);i=po[ri(po.length)];j=pc[ri(pc.length)];k=pe[ri(pe.length)];key=i+"."+j+"."+k;t++;if(t>20&&set.has(key)){i=ri(O.length);j=ri(C.length);k=ri(E.length);key=i+"."+j+"."+k}}while(t<200&&set.has(key));
 cn.o[i]++;cn.c[j]++;cn.e[k]++;used.push(key);mem[cat]=used;save();
 let o=O[i];if(fill)o=fill(o);
 const c=C[j];const sep=/[؟!.…]$/.test(c)?" ":". ";
 return o+" "+c+sep+E[k]}
const D={
 next:[["السؤال اللي بعده.", "يالا بينا،", "هدّي أعصابك،", "جاهز؟", "دورك تاني،", "طيب،", "نكمل؟", "وبعدين،", "ركّز،", "بص،", "سؤال جديد،", "استعد،"],
["ورّيني هتعمل إيه المرة دي", "شد حيلك وافتح مخك", "مش هرحمك في اللي جاي", "الأسئلة مش هتخلص لوحدها", "كل سؤال فرصة تفضحنا أو تفرّحنا", "ماتبصش في السقف، الإجابة مش هناك", "قلمك معاك ومخك لساته برا", "الجاي دا من السلايد بالظبط", "خد نفس وفكّر قبل ما تدوس", "أنا بقرا في عينك إنك مش متأكد", "الدكتور واقف وراك", "عدّى اللي فات وركّز في اللي جاي", "الوقت بيجري والأسئلة مستنياك", "متفتكرش إن دا أسهل من اللي فات"],
["ركّز المرة دي.", "وماتغلطش بجى.", "وأنا هنا بتفرج.", "بلاش تخمين.", "هنشوف.", "وإياك تضحك عليا.", "ماتخذلنيش.", "استعن بالله.", "وعيني عليك.", "يا رب تعدّي."]],
 nextm:[["لساته فيه سؤال؟!", "إيه دا كمان سؤال؟!", "استنى استنى،", "لا لا لا مش كمان!", "يا ساتر يا رب،", "مش قادر،", "كمان؟!", "أنا بدوخ،", "ااااه،", "هوّ لسّا فيه؟!"],
["أنا مش قادر أكمل", "قلبي مش مستحمل", "دماغي بتلف", "خلاص أعصابي باظت", "أنا محتاج أقعد", "ركبي بتخبط في بعض", "إنت خلّتني أفقد السيطرة", "أنا بتصبب عرق", "حد يلحقني", "مش مصدق إنك لسّا واقف", "الجو سخن عليا", "أنا بحلم ولا إيه", "دا مش معقول", "أنا اتلخبطت خالص"],
["حد يديني مية!", "حد يجيبلي كرسي!", "اطلبوا الإسعاف!", "سيبوني أتنفس!", "هاتولي مروحة!", "اسندوني!", "فين الكوباية دي؟", "ماتسيبنيش دلوأتي!", "ادعيلي!", "شدّوني من هِنا!"]],
 open:[["اجلس.", "اجعد يا واد،", "يالا،", "أهلاً بيك في اللجنة،", "صباح الخير ع المصيبة،", "تعالى،", "قدّام،", "اتفضل،"],
["هسألك واختار صح", "الامتحان بدأ ومفيش هروب", "أنا هِنا علشان أفضحك", "هسألك أسئلة من السلايدات بس", "هتجاوب وأنا هحكم", "الجولة دي هتوريني مستواك الحقيقي", "أنا جاهز بالروست من الأول", "هبدأ بالسهل وأنت اللي هتصعّبه", "مافيش مجاملات النهاردة", "خد راحتك، أنا هتسلى"],
["وماتحاولش تضحك عليا.", "وعيني عليك.", "وإياك تخمّن.", "ابدأ وربنا يستر.", "ماتخذلنيش.", "هنشوف مين فينا اللي هيزعل.", "وحاول تبقى جامد.", "استعن بالله."]],
 fun:[["🪦 تعالوا نودّع الشعلة...", "🕯️ الشعلة انطفت يا ناس.", "⚰️ البقاء لله في ستريك {n}.", "😭 ستريك {n} مات النهاردة.", "🔥➡️🪦 الله يرحمها.", "🕯️ دقيقة حداد على الشعلة."],
["عاشت {n} محاضرات وماتت بسبب إجابة واحدة غلط", "كانت شعلة مجتهدة ومحدّش قدّر يحميها منك", "خسرناها وهي لساته في عز شبابها", "اللي قتلها مش الامتحان، اللي قتلها قلة المذاكرة", "ماتت وفي إيديها سلايدات مقروءة نص قراءة", "وصّت قبل ما تموت إنك تذاكر الأول", "جنازتها هتبقى بعد الامتحان الجاي بإذن الله", "دفنّاها جنب ملخصات محدّش فتحها", "الدكتور بيعيّط على كتف سكشن الأشعة", "آخر كلامها كان: كنت لساته هبقى كبيرة"],
["الشعلة هترجع لو جبت 85%.", "والمحاضرات اللي فاتت لساته مفتوحة، ماتخافش يا خوي.", "ذاكر وهنولّعها تاني.", "العزاء بعد المذاكرة مش قبلها.", "وماتنساش تذاكر قبل ما تعمل كمان محاولة.", "هنعمل لها ثلاثين بعد 85%."]],
right:[["صح.","أيوه.","تمام.","ماشي.","جامد.","عدّت.","بص بجى،","هو إيه دا يا واد؟","احا،","لا لا لا،","مممم،","طيب،","صح 😳","أيوه إكده!","تمام التمام.","شاطر.","ماشي يا دكتور،","أحسنت،","مظبوط.","يا سلام،"],
["الإجابة دي صح وأنا مش مبسوط","إنت جاوبت صح وده بيقلقني","السلايد كان معاك المرة دي","دا المستوى اللي أنا عايزه","معلومتك سليمة بالظبط","ماكنتش متوقع منك دا","جبتها من أول مرة من غير دوشة","الإجابة كاملة ومظبوطة","أنا شايف مجهود حقيقي هنا","المعلومة دي في السلايد فعلاً","الاختيار دا بتاع واحد مذاكر","إنت دلوك بتفكر مش بتخمّن","ولا غلطة في الجملة دي","مخك اشتغل على غير عادته","الإجابة دي سليمة ولا غلطة فيها","جبتها زي فيلم أشعة نضيف","إنت دلوأتي فاهم مش حافظ","المعلومة دي طالعة من مخك مش من الحظ","إكده بتبقى زي الـ detector بتلقط الصح","اختيارك دا بتاع واحد مركّز","شكلك قاعد على السلايد بقالك ساعة","دا رد طالب مش بيضيّع وقت","الإجابة دي بتتقدم في معرض الصح 🖼️","إنت لساته بتفاجئني بالمستوى دا","الصح جه من أول مرة وبدون مجاملة","نص الأسئلة كدا وهتبقى استشاري","دا شغل رجّالة يا خوي، كمّل","إجابة زي الفل وإنت لساته بتسخّن يا معلم","عاش يا ولدي، دا مخ بيشتغل مش بيتكيّف","إجابة زي الدهب يا ريّس، من غير غش","ماشي يا واد، بس بلاش تفتكر إنك بقيت الدكتور","الصح جه منك إنت المرة دي مش من الحظ يا بيه","دا مخ بيذاكر على الجمر مش بيخمّن","كفو يا معلم، الحركة دي مش من الحظ 🤌","فلّة جوي، كمّل يا ريّس","دا شغل مش NPC يا خوي","سيجما بجد، بس بعد الغدا 😂","أورا زيادة يا بيه، الإجابة صح ✅","الحكم بيراجع... والإجابة صح، كمّل يا واد"],
["بس ماتتغرّش","كمّل قبل ما تغلط","لسّا فاضل أسئلة","مش هقولك برافو","وعيني عليك","ماتفتكرش إني نسيت غلطاتك","اهدى مفيش جايزة","استمر بجى","خلّي الحظ يكمل","دا مش آخر امتحان","بس ماتفتكرش إن الأصعب خلص","وده مش معناه إني بحبك","مستني الغلطة الجاية بفارغ الصبر","مش هتاخد جايزة، خد بس نقطة","فاضل ولسه 😏","ماتخليش الحماس يضيّع التركيز","هسجّلها وأكمّل بحذر","كدة كويس، كدة كويس","لساته بدري على الاحتفال","قبل ما تفرح السؤال الجاي أمكر"]],
wrong:[["لا لا لا.","احا!","يا نهار.","اشخر على الإجابة دي.","استنى بس.","ياااه.","بص.","هوّ إيه دا يا ريّس؟","يا خبر.","لأ لأ.","أستغفر الله.","اااه.","يا لهوي!","غلط 😬","اهدا بس يا واد.","هاه؟!","ما شاء الله!","لا يا بيه،","كدة كمان؟","طيب إزاي؟"],
["الاختيار دا ما لوش علاقة بالسلايد","إنت دوست وإنت نايم ولا إيه","في سلايد كامل بيجول عكس كدا","دا مش غلط، دا اختراع جديد في الأشعة","الإجابة دي كانت هتعمل اجتماع طارئ في اللجنة","إنت اخترت أبعد إجابة عن الحقيقة","دا تخمين من غير ولا ذرة مذاكرة","الورقة دي كانت هتتصحح بالقلم الأحمر كله","إجابتك مش في الكتاب ولا في السلايد ولا في الحلم","دا نوع من الأشعة لساته ما اتكشفش","المعلومة دي اتعرضت تلات مرات وإنت فاتتك","الإجابة دي تنفع في فيلم كوميدي مش في امتحان","إنت متأكد إنك حاضر المحاضرة دي","عينك زاغت على الاختيارات الغلط","السؤال كان سهل والإجابة جت أصعب","دي مش إجابة، دي محاولة هروب","إجابتك دي خارج الـ field تماماً","دا اختيار واحد مش واخد باله من السلايد","لو دا الـ AP يبقى الـ lateral هيبقى كارثة","إنت عملت exposure من غير ما تظبط الـ kVp","الإجابة دي فيها motion artifact واضح","دا الغلط اللي بيرجّع التصوير من الأول 🔁","اختيارك بعيد عن الصح بعد القاهرة عن أسوان","الصح كان جدام عينك واخترت أصعب طريق","كأنك سألت الحيطة وصدّقتها","الإجابة دي تتحط في متحف الأخطاء 🖼️","دي إجابة بتوجع الـ cortex 🧠","إنت متأكد إنك فتحت الشرح قبل السؤال؟","المحاضرة اتشرحت بالتفصيل وإنت لسّا مصمم","فيه فرق بين تخمين وانتحار علمي","الاختيار دا كان هيعدّي لو الامتحان كوميدي","دا مش غلطة، دا موقف ثابت 😤","يا بوي على الغلط! حتى الحيطة كانت هتجاوب أحسن منك","إجابتك دي جابتلي ضغط يا ولدي، ارجع للسلايد","دا غلط على الطريقة البحرية: بيغرق بس بيضحّك","يا خوي السلايد جدامك، إنت بتبص فين؟","اختيارك دا يتحط في كتاب أخطاء المنوفية","يا معلم، إجابتك رايحة في اتجاه والصح في اتجاه تاني ومفيش ميعاد يتقابلوا","دا غلط ما يتعملش حتى في الأفراح يا ريّس","الحكم بيراجع... والإجابة غلط ❌","أوفسايد بمللي يا خوي، بس لأ الإجابة غلط","إنت بقيت delulu يا واد، السلايد جدامك","دا Red Flag في إجابتك يا معلم 🚩","كبّر دماغك وارجع للسلايد يا ريّس","هتذاكر من بكرة صح؟ لأ يا ولدي من دلوك","مطنّش السلايد ليه يا بيه؟"],
["ارجع للسلايد","راجع قبل ما نكمّل","كمّل بس ركّز","دا درس مجاني","هسامحك المرة دي","ماتعملهاش تاني","شغّل عقلك","ومع ذلك أنا بحبك","هنعدّيها وبعدين نتكلم","وعد مني هتفتكرها","رجّع السلايد من أوله","خد نفس وارجع للتفصيلة","الدرس دا مجاني المرة دي","ماتكررهاش وإلا هتحاسب","دا تحذير أخير. تقريباً.","قوم اغسل وشك وارجع","ركّز في الكلمات المفتاحية","هنعدّيها بس والله بقيت أراقبك","سجّلها في ورقة وماتنسهاش","ذاكر وارجع أقولك برافو"]],
glee:[["ههههه 😂","يا سلام يا سلام!","أيوه! غلطت!","هاها، وقعت!","كنت مستني اللحظة دي 😈","أخيراً غلطة!","الله الله!","يا فرحتي!","بالظبط اللي كنت عايزه 🤣","ايوه كدة فرّحني!"],
["غلطة بالجودة العالية دي تتعلّق في برواز","إنت اخترت أبعد إجابة عن الحقيقة بالمسطرة","السلايد كان قدامك ومع إكده روحت في الاتجاه المعاكس","دا مستوى مذاكرة بالنية بس","إجابة زي صورة أشعة مقلوبة ومتحركة","فيه ناس بتغلط، وفيه إنت بتبدع في الغلط","دا الغلط اللي بيتدرّس في كلية الغلط","دي إجابة تتحط تحت مجهر الضحك","اللجنة هتعمل لك بروفايل على الغلطة دي","الدكتور اتبسط وانت اتفضحت","أنا هحكيها في كل محاضرة بعد كدا","إجابتك دي تستاهل تصفيق حاد 👏","بتغلط بثقة غريبة، أنا معجب","الصح كان جنبك وإنت قفلت عليه الباب","إنت لساته فاكر إن دا اختيار معقول؟"],
["ذاكر بجى يا خوي","ماتزعلش، أنا بتسلى","ارجع للسلايد وبطّل هزار","وده الروست بتاعك المجاني 🔥","هتفتكرها لحد الامتحان","دا درس مدفوع الأجر من حسابي","دلوك تعيّط ولا نكمل؟","كمّل بس بلاش تفرّحني تاني","مش هنسيها ليك أبداً","وده لسّا أول الغيث"]],
calm:[["هههههه!","ايوه كدا!","كنت عارف!","شفت؟","وقعت أخيراً!","هاها!","استريح بجى.","دا اللي كنت مستنيه،","أيوه رجعنا،","الله!","هههههه 😂","أيوه كدا رجعنا!","وقعت!","كنت متأكد!","شفت؟","الله الله،","هاها 😏","أخيراً،"],
["المعجزة خلصت يا معلم","كنت واثق إن الحظ مش هيكمل معاك","الغش ما بيكملش","ارجع لمستواك الحقيقي","كل دا تمثيل وبعدين تفضحنا بغلطة","السلسلة اللي بنيتها انهارت في ثانية","شايف؟ الصح كان بالصدفة","النار انطفت","مكنتش مصدّق إنك هتكمل أصلاً","سيبتك تحلم وخلاص صحيت","خلص السحر وانتهت الأسطورة","السلسلة دي كانت بالحظ وبس","كل دا كان إحماء قبل الغلطة","الغش المنظّم بيفتضح","المعجزة لقت نهايتها","كنت صابر عليك لحد ما تقع","الحظ سابك في الأمتار الأخيرة","رجعت لحجمك الطبيعي يا خوي","التمثيلية خلصت والستار نزل","كان لازم تقع وقعت"],
["تعالى هزّقك بجى","وبعدين هنبدأ من الأول","استعد للروست","أنا هِنا كنت مستني","ماتزعلش دا الطبيعي","خلّينا نرجع للواقع","شد حيلك","الجولة الجاية على حسابي","دلوك نبدأ الروست بجد","استعد لجولة جديدة","ماتزعلش، أنا اللي بفرح","الخطوة الجاية على حسابك","رجعنا لحياتنا الطبيعية","خد نفس وتعالى","الشغل الحقيقي لسّا بيبدأ","خلّينا نرجع للمذاكرة"]]};
const MO=["استنى... {n} صح ورا بعض؟","{n} إجابة صح ورا بعض!","إيه دا يا ولدي؟ {n} على التوالي!","{n}؟! إنت بتعمل إيه؟","واضح إن {n} إجابات صح مش صدفة.","هوّ دا الرقم {n} صح ورا بعض؟","أنا بعدّ... {n} صح!","استوووب. {n} صح.","{n} صح ورا بعض؟ اتأكد إنك مش بتغش.","يا نهار! {n} إجابة صح مرة واحدة!","إيه دا يا ولدي؟ {n} صح من غير ولا غلطة!","{n}... فين اللي كان بيغلط؟","أنا اتفاجئت: {n} صح ورا بعض.","مين دا؟ {n} على التوالي!","{n} صح ورا بعض؟ دا أورا يا معلم","{n} على التوالي، إنت مش NPC يا خوي","الحركة دي! {n} صح ورا بعض 🤌"];
const MC=[
["أنا بدأت أشك فيك","في حاجة غريبة بتحصل هنا","مش عارف أصدق ولا أكدّب","دا فوق المتوقع بصراحة","عينك بقت حادة فجأة","إنت بتذاكر في السر؟","مين اللي ساعدك؟","واضح إن في حاجة غريبة 🤨","أنا ببدأ أحترمك بس بحذر","مش بالصدفة دا","بقيت أراقبك بعين مفتوحة"],
["إنت كنت فاتح الكتاب تحت الترابيزة؟","أنا شايف حاجة مش طبيعية","دا مش مستواك اللي أعرفه","في حد بيوشوشك الإجابات؟","هوّ إنت جايب الأسئلة من بدري؟","أنا مش مرتاح للموضوع دا","عيني عليك يا ولدي","هو إنت ماسك سلايدات في إيدك؟","في حد بيبعتلك الإجابات؟","أنا بدأت أجمع أدلة عليك","دا مش بيحصل في عائلتنا"],
["إنت غشيت! أنا شايفك!","ورّيني إيدك الأول!","إنت مخبي ورقة في الكم!","أكيد في سماعة في ودنك!","الغش دا بيتعمل بشطارة!","هطلب تفتيش حالاً","دي سرقة علمية!","إنت أكيد في غش متطور!","إيدك بتتحرك بشكل مريب","هطلب تفتيش الكراس 🔍","الإجابات دي مش طبيعية!"],
["أنا مش مصدق عيني، حد يطلبلي الإسعاف","قلبي وقف ثانية","دماغي هتقف","أنا هقع من الكرسي","حد يجيبلي كوباية مية","يا ربي أنا بحلم","ركبي بتخبط في بعض","أنا هقع! حد يلحقني","نبضي علي، حد يجيب إسعاف","وشي اتلون من الصدمة","دماغي وقفت من التحليل"],
["خلاص أنا هسيب المهنة وأفتح كشك فول","أنا هقدّم استقالتي حالاً","هرجع أبيع جرجير في السوق","اتعلمت خمس سنين علشان دا؟","مش هقدر أكمل بعد النهارده","أنا هسافر وأعيش في الجبل","أنا أخدت قرار: هبقى حلاق","أنا هبيع الدكتوراه وأفتح محل عصير","أنا بجد هقعد في البيت","سيبوني أبيع بطاطا في الشارع","دي نهاية مسيرتي المهنية"],
["دا مش طالب دا جوجل بيتنفس","إنت ذكاء اصطناعي متنكر","إنت أينشتاين جاي من المستقبل","السلايدات بتتكلم معاك مباشرة؟","إنت خريج قبل ما تبدأ","مخك دا يتباع في الصيدلية","إنت بتقرا أفكاري؟","إنت مخلوق من المستقبل","أكيد إنت متصل بالإنترنت جوا مخك","إنت موسوعة ماشية على رجلين","إنت أسطورة الأشعة 😮"],
["أنا بعيّط... أمي كانت عندها حق","دموعي نزلت على لوحة المفاتيح","أنا مش قادر أوقف ضحك وعياط","بقيت أتكلم مع الحيطة","أنا بكلم الشاشة وبصرخ","ركبي سابتني وقعدت على الأرض","أنا فقدت النطق","دموعي نزلت من غير ما أحس","أنا فقدت الكلام والإحساس","أنا بعيّط ومش عارف ليه","أنا خلاص اتحولت لمشاعر"],
["أنا اتجننت رسمي، سلّموني للمستشفى","قولوا للجنة النجاح للطالب دا فوراً","ضعوني في الحجز، الأمور خرجت عن السيطرة","خلاص أنا بقيت بقول كلام من غير معنى","فين رقم الطوارئ؟ أنا بتحول","أنا مش أنا، أنا دلوأتي علبة مناديل","الكون كله انهار على إجابة واحدة","خلاص أنا بقيت مجنون رسمي","اللجنة تتجمع حالاً","كل الأوراق تتسلّم للمستقبل","أنا هعمل احتفال وطني 🎉"]];
const ME=[["ركّز معايا","هنشوف هتكمل ولا لأ","ماتفرحش جوي","أنا بتابعك","استمر بس بحذر","في حاجة مش مظبوطة","ركّز معايا شوية","لساته بدري عليك","هنشوف النهاية فين"],["اسندني","مش قادر أكمل","عاوز أقعد","أنا لساته مش مصدق","تعالى نتصالح","دا كتير عليا","مش قادر أنطق","اسند ضهري","دا فوق احتمالي"],["بس كمّل يا واد","أنا استسلمت","دا الاستسلام بعينه","شوف مين اللي بيحكم دلوك","أنا بقيت من جمهورك","ارحمني بجى","أنا من جمهورك","حد يصفّق له 👏","دا بجى تاريخ"]];
const R={
r:[["عين صقر!","شاطر!","مسكتها!","كشفتها!","بالظبط!","ممتاز يا مفتش،","يا سلام،","شغل نضيف،","صح عليك،","تمام التمام،","عين النسر 🦅","شاطر!","مسكتها!","كشفتك!","يا سلام،","جامد يا مفتش،","بالظبط،","ممتاز،"],
["الغلطة ما قدرتش تستخبى منك","عينك لقطت التفصيلة الصغيرة","دا تركيز محترف","الرقم دا كان فخ وإنت عدّيت منه","فرّقت بين الأصلي والمزوّر","معلومة سليمة وإنت عارفها","اختياراتك النهارده بتتكلم","ولا حاجة بتعدّي من تحت إيدك","السلايد اتحط في دماغك صح","حاسّتك السادسة شغالة","الغلطة المزروعة ما قدرتش تستخبى منك","عينك لقطت اللي معظم الناس بتفوّته","دا تركيز طالب أشعة بجد","فرّقت بين الأصلي والمقلّد بسهولة","التفصيلة الصغيرة دي كانت فخ ونجوت","معلومة سليمة وإنت اتأكدت منها","دا حس مفتش جودة 🔍","السلايد محفور في دماغك صح","ولا رقم بيعدّي من قدامك","مخك لقط الاختلاف في ثانية","عين صقر يا خوي، الغلطة ما فلتتش منك","مفتش جدع، بتشم الغلطة من بعيد يا معلم","دا حس واحد بيدوّر على إبرة في كوم قش وجابها","كفو يا مفتش، عينك فلّة","الحكم بيراجع... والغلطة اتمسكت ✅","أورا مفتش جودة يا معلم 😎"],
["كمّل وماتبطّلش","الجاي أصعب","استريح ثانية وكمّل","احتفظ بالمستوى دا","هنشوف هتفضل كدة ولا لأ","دي نقطة ليك","خد نفس وكمّل","ماتنساش تفتخر بنفسك شوية","الجاي أصعب بكتير","ماتبطّلش دلوك","كمّل بنفس المستوى","دي نقطة ليك","استريح ثانية وكمّل","هنشوف هتفضل كدا","ماتخليش الغرور يدخل","خد نفس وكمّل 😎"]],
m:[["إيه دا يا خوي؟!","فاتتك!","يا بوي!","أوبا،","استنى بس،","هاه؟!","للأسف،","مممم،","يا عيني،","فين عينك؟","أوبا!","ياااه،","فاتتك إكده؟","آه يا عيني،","للأسف،","استنى،","في إيه؟","أوه،"],
["التفصيلة اتغيرت جدام عينك وعدّيت عليها","الرقم المزوّر عدّى بسلام بسببك","المجرم هرب من تحت إيدك","في كلمة اتبدّلت وإنت مش واخد بالك","المعلومة دي اتلعب فيها وإنت صدّقتها","وقعت في الفخ بكل براءة","النص دا مش زي السلايد وإنت قلت تمام","الغلطة كانت واضحة زي الشمس","إنت بصّيت عليها وماشفتهاش","اتخدعت بسهولة","مراجعة السلايد كانت هتنقذك","الغلطة دي كانت متنكرة بس مش جوي","الغلطة دي كانت قدامك زي الشمس","اتلعب في الرقم وإنت ماحستش","الفخ دا نجح معاك بالكامل","وقعت في المصيدة ببراءة","كلمة واحدة اتبدلت وفاتتك","المزوّر هرب من جدام عينك","السلايد بيجول حاجة تانية ومحدّش ركّز","إنت بصّيت وما شفتش 🙈","الأرقام كانت بتصرخ وإنت ما سمعتش","المعلومة دي اتغيّرت بذكاء","كنت محتاج تبص مرتين","الغلطة دي كانت لابسة تنكر وعدّت"],
["ركّز في الأرقام","قارن بالأصل","جرّب تاني","بالمرة الجاية هتلحقها","اقرا الجملة بالراحة","ماتصدّقش أي حاجة","شكّ في كل حاجة","اتعلم من الفخ","قارن بالأصل بالراحة","ركّز في الأرقام والوحدات","المرة الجاية تلقطها","ماتصدّقش أي حاجة بسهولة","اقرا بالراحة","دي قصة هتفتكرها","جرّب تاني وبعدين نتكلم","اتعلم من الفخ"]],
f:[["إنذار كاذب!","هدّي اللعب،","لا يا خوي،","فين الغلطة بالظبط؟","بتشوف أشباح!","هو إيه اللي شكّك؟","بس بس بس،","اتسرّعت،","دي سليمة!","استنى يا مفتش،","إنذار كاذب 🚨","اهدى يا مفتش،","لا يا معلم،","هوّ فين الغلطة؟","بتشوف أشباح 👻","استنى بس،","ماكانش في داعي،","طيب إزاي؟"],
["المعلومة دي صح وإنت اتهمتها ظلم","ماكانش فيه أي غلطة هِنا","إنت اتهمت بريء","السلايد بيجول نفس الكلام بالظبط","الجملة دي أصلية مية في المية","شكّك زيادة عن اللزوم","اللي اتغيّر هو مزاجك مش المعلومة","بتخترع غلطات من دماغك","ثقتك في المحاضرة تحت الصفر","شفت غلطة مش موجودة","دي من السلايد حرفياً","إنت بتدوّر على مشكلة في مكان مفيش فيه","المعلومة دي صح وإنت اتهمتها ظلم","مفيش غلطة هنا أصلاً","السلايد بيجول نفس الكلام حرفياً","شككت في بريء","الجملة دي أصلية","اللي اتغير مزاجك مش المعلومة","ثقتك في المحاضرة محتاجة تتصلّح","شايف عدو في كل رقم","دا مش فخ، دا كلام سليم","إنت متوتر وشايف مشاكل مش موجودة","الرقم زي ما هوّ في المحاضرة","اتسرعت في الحكم"],
["ثق في اللي ذاكرته","راجع الأصل","ماتدخلش في ظنون","هتبقى أحسن","خد نفس","قول: أنا اتسرعت","كمّل وماتشكش","الدرس الجاي: الثقة","ثق في اللي ذاكرته","راجع الأصل قبل ما تشك","مش كل حاجة فخ","خد نفس وكمّل","قول: أنا اتسرعت","الدرس الجاي: الثقة","ماتبقاش تشكاك","وبعدين هتتعود"]]};
return{
 doc:function(cat){const b=D[cat];return gen("d_"+cat,b[0],b[1],b[2])},
 fun:function(n){const b=D.fun;return gen("d_fun",b[0],b[1],b[2],function(o){return o.replace(/\{n\}/g,n)}).replace(/\{n\}/g,n)},
 next:function(hot){const b=hot?D.nextm:D.next;return gen(hot?"d_nextm":"d_next",b[0],b[1],b[2])},
 open:function(){const b=D.open;return gen("d_open",b[0],b[1],b[2])},
 glee:function(){const b=D.glee;return gen("d_glee",b[0],b[1],b[2])},
 calm:function(){const b=D.calm;return gen("d_calm",b[0],b[1],b[2])},
 melt:function(m,n){const l=Math.min(m,7),e=ME[l<3?0:l<6?1:2];return gen("d_melt"+l,MO,MC[l],e,function(o){return o.replace("{n}",n)})},
 err:function(k){const b=R[k];return gen("e_"+k,b[0],b[1],b[2])},
 sizes:function(){const s={};Object.keys(D).forEach(function(k){s["doctor_"+k]=D[k][0].length*D[k][1].length*D[k][2].length});for(let l=0;l<8;l++)s["doctor_melt"+l]=MO.length*MC[l].length*ME[l<3?0:l<6?1:2].length;Object.keys(R).forEach(function(k){s["mistake_"+k]=R[k][0].length*R[k][1].length*R[k][2].length});return s}}
})();

/* ---------- doctor voice (Fenrir clips) ---------- */
window.VX=(function(){
const T={"G01": "هههههه! يا سلام يا سلام!", "G02": "أخيراً غلطة!", "G03": "كنت مستني اللحظة دي.", "G04": "هاها، وقعت!", "G05": "أيوه! غلطت!", "G06": "الله الله! بالظبط اللي كنت عايزه!", "G07": "يا فرحتي! غلطة بجودة عالية!", "G08": "ايوه كدة فرّحني!", "G09": "هههه! شفت؟ شفت؟", "G10": "دا أنا مبسوط جوي دلوك!", "A01": "غلطتين ورا بعض؟ أنا بدأت أتعصب!", "A02": "تلاتة غلط ورا بعض! أنا هتجنن!", "A03": "أربعة؟! مفيش فايدة فيك!", "A04": "كل غلطة بتقصّر عمري!", "A05": "اشخر على الإجابة دي!", "A06": "أنا مش مصدق! ازاي؟!", "M3a": "استنى... تلاتة صح ورا بعض؟", "M3b": "إيه دا يا ولدي؟ دا مش بالصدفة!", "M4a": "أنا بدأت أشك فيك... إنت بتذاكر في السر؟", "M4b": "مين اللي ساعدك؟ جول الحقيقة!", "M5a": "إنت غشيت! أنا شايفك!", "M5b": "ورّيني إيدك الأول!", "M6a": "أنا مش مصدق عيني! حد يطلبلي الإسعاف!", "M6b": "جلبي وقف ثانية!", "M7a": "خلاص أنا هسيب المهنة وأفتح كشك فول!", "M7b": "أنا هقدّم استقالتي حالاً!", "M8a": "دا مش طالب! دا جوجل بيتنفس!", "M8b": "إنت أينشتاين جاي من المستقبل!", "M9a": "أنا بعيّط... أمي كانت عندها حق!", "M9b": "أنا مش قادر أوقف ضحك وعياط!", "M10a": "أنا اتجننت رسمي! سلّموني للمستشفى!", "M10b": "قولوا للجنة النجاح للطالب دا فوراً!", "R01": "صح... ماتتعودش على المدح دا.", "R02": "تمام. دا المستوى اللي أنا عايزه.", "R03": "عدّت. كمّل قبل ما تغلط.", "R04": "ماشي ماشي، ولا غلطة. المرة دي بس.", "R05": "حلو. اهدى بجى مفيش داعي تتفاخر.", "R06": "صح... بس لسّا مش مبسوط.", "C01": "هههههه! كنت عارف إنك هتقع!", "C02": "المعجزة خلصت يا معلم!", "C03": "هاها! الغش ما بيكملش!", "C04": "أيوه إكده رجعنا للطبيعي.", "F01": "عدّيت بتفوق. أنا مبسوط على غير العادة!", "F02": "نتيجة ممتازة! هبقى مضطر أغيّر رأيي فيك.", "F03": "عدّيت... بالعافية.", "F04": "على الحافة. خطوة غلط كمان كنت هتقع.", "F05": "رسبت. روح ذاكر وارجع.", "F06": "النتيجة دي محتاجة مراجعة جدية، مش دعاء.", "F07": "صفر؟! دي مش نتيجة، دي بيان صحفي!", "F08": "دا مش امتحان، دا تمرين على الغلط بالظبط!"};

const muted=false;
const last={};
function pick(ids,grp){if(muted)return null;ids=ids.filter(function(i){return T[i]});if(!ids.length)return null;const g=grp||ids.join();let c=ids.filter(function(i){return i!==last[g]});if(!c.length)c=ids;const id=c[Math.floor(Math.random()*c.length)];last[g]=id;return {id:id,t:T[id],play:function(){play(id)}}}
function play(){} function ids(re){return Object.keys(T).filter(function(i){return re.test(i)})}
return{pick:pick,ids:ids,muted:function(){return false},
 angry:function(w){return w<=2?["A01"]:w===3?["A02","A05"]:w===4?["A03","A06"]:["A04"]},
 melt:function(n){const k=Math.max(3,Math.min(10,n));return["M"+k+"a","M"+k+"b"]},
 vv:function(D,cat,msg){if(!D.vv){D.vv=pick(this.verdict(cat),"v"+cat)||{};}return D.vv.t||msg},
 verdict:function(cat){return cat==="top"?["F01","F02"]:cat==="pass"?["F03","F04"]:cat==="low"?["F05","F06"]:["F07","F08"]}}
})();
/* ---------- Jino Lab stage 2 ---------- */
(function(){
const SUBJ=subjKeys();
function Z2(){const L=S.lab||(S.lab={});if(!L.s2)L.s2={};const z=L.s2;if(!z.ach)z.ach={};if(!z.mock)z.mock={};if(!z.xp)z.xp=0;if(!z.name)z.name="";if(!z.err)z.err={};return z}
function lecsOf(sj){return builtLecs(sj)}
function shuf(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=a[i];a[i]=a[j];a[j]=t}return a}
function strip(h){return h.replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim()}
function sname(s){return SUBJECTS[s].name}
function qpool(sj){const r=[];lecsOf(sj).forEach(l=>DATA[l].quiz.forEach((q,i)=>{const o=shufQo(q,l+"|q|"+i);r.push({lid:l,i:i,q:q.q,o:o.o,a:o.a,w:q.w,wx:Array.isArray(q.wx)?o.m.map(function(x){return q.wx[x]}):q.wx,k:l+"|q|"+i,m:o.m})}));return r}
function rpool(sj){const r=[];lecsOf(sj).forEach(l=>DATA[l].recall.forEach((q,i)=>r.push({lid:l,i:i,q:q.q,ans:q.a,w:q.w,k:l+"|r|"+i})));return r}
function addXP(n){Z2().xp+=n;save()}
function ach(k,v){const z=Z2();if(v===undefined)v=1;if((z.ach[k]||0)<v)z.ach[k]=v;save()}
function subjBtns(fn){return `<div class="lgrid">`+SUBJ.map(s=>`<button class="lbtn" onclick="${fn}('${s}')">${SUBJECTS[s].short}</button>`).join("")+`</div>`}
let TM2=0;function stopT(){clearInterval(TM2);TM2=0}
/* ===== levels & badges (#20) ===== */
const LV=[[0,"طالب مستجد 🐣","لسّا بتدوّر على قاعة المحاضرة"],[30,"متدرب أشعة 🔰","بتمسك الكاسيت بإيدين بترتعش"],[100,"فني تحميض 🧪","ريحتك بقت زي الـ developer"],[200,"صايع أشعة 😎","عارف الـ kVp بس لساته بتغلط في الـ mAs"],[350,"فني أشعة 🩻","المرضى بدأوا يسمعوا كلامك"],[550,"أخصائي 📚","الدكاترة بقوا يسلّموا عليك من بعيد"],[800,"استشاري 🧠","بتتكلم بإنجليزي مش مفهوم وناس بتصدّقك"],[1100,"بروفيسور الأشعة 🎓","الطلبة بتخاف منك ومن الاسكرين"],[1500,"أسطورة الأشعة 👑","الأشعة نفسها بتطلب رأيك"],[2000,"عفريت الأشعة 👻","بتشوف العظام من غير جهاز، ومحدّش عارف إزاي"]];
const SPD=[[0,"سلحفاة 🐢"],[5,"ماشي 🚶"],[10,"جري 🏃"],[15,"سريع ⚡"],[20,"صاروخ 🚀"],[30,"برق ⚡⚡"]];
function totals(){const L=S.lab||{},srs=L.srs||{};let c=0;const subs={};Object.keys(srs).forEach(k=>{const e=srs[k];c+=e.a-e.w;subs[k.split("|")[0].replace(/\d+$/,"")]=1});const z=Z2();const b=Math.max.apply(null,[0].concat(Object.keys(L.best60||{}).map(k=>L.best60[k])));
 /* one total, one source: the right answers the progress store counts, the game points beside them,
    and the chest's own XP. The chest and the level card both read this, so the two screens cannot
    print two different numbers for the same thing. */
 const chest=(S.chest&&S.chest.xp)||0;
 return{c:c,xp:c+z.xp+chest,best:b,subs:Object.keys(subs).length}}
/* The subject count is read, never typed: a badge that says five while the app has seven is a
   badge that can never be earned. */
function subjTotal(){try{return (window.__SUBJORDER&&window.__SUBJORDER.length)||Object.keys(SUBJECTS).length||0}catch(e){return 0}}
const BADGES=[
 ["أول 10 صح","10 إجابات صح",t=>t.c>=10],["100 إجابة صح","100 إجابة صح",t=>t.c>=100],["500 إجابة صح","500 إجابة صح",t=>t.c>=500],
 ["⚡ 10 في دقيقة","10 صح في تحدي الـ60 ثانية",t=>t.best>=10],["🚀 20 في دقيقة","20 صح في تحدي الـ60 ثانية",t=>t.best>=20],
 ["كل المواد",()=>"جاوب في كل المواد ("+subjTotal()+")",t=>t.subs>=subjTotal()],
 ["📝 خلصت امتحان","امتحان تجريبي كامل",t=>Z2().ach.mock>=1],["🎯 امتحان 80%+","درجة 80% أو أكتر في امتحان تجريبي",t=>Z2().ach.mock80>=1],
 ["🕵️ مناظرة نضيفة","10/10 في مناظرة الغلطة",t=>Z2().ach.errPerfect>=1],["👨‍⚕️ عدّيت الدكتور","عدّيت امتحان الدكتور الغاضب",t=>Z2().ach.docPass>=1]];
/* the one number the chest and the level card both print */
window.__xpTotal=function(){try{return totals().xp}catch(e){return 0}};
function lvlCard(){
 const t=totals();let li=0;LV.forEach((x,i)=>{if(t.xp>=x[0])li=i});
 const cur0=LV[li],nxt=LV[li+1],pc=nxt?Math.round((t.xp-cur0[0])/(nxt[0]-cur0[0])*100):100;
 let si=0;SPD.forEach((x,i)=>{if(t.best>=x[0])si=i});
 let h=`<div class="card lab-lvl"><h3 style="margin-top:0">${ic('medal')} مستواك وأوسمتك</h3><div class="lvbig"><b>المستوى ${li+1}</b> · ${cur0[1]}</div><div class="small" dir="rtl" style="margin:2px 0 6px">${cur0[2]}</div><div class="bar"><div style="width:${pc}%"></div></div><div class="small" dir="rtl">${t.xp} نقطة${nxt?" · باقي "+(nxt[0]-t.xp)+" على "+nxt[1]:" · وصلت لآخر مستوى"}</div><div class="small" dir="rtl" style="margin-top:6px">مستوى السرعة: <b>${SPD[si][1]}</b> (أفضل تحدي 60 ثانية: ${t.best})</div><div class="small" dir="rtl" style="margin-top:4px">النقط = إجاباتك الصح + نقط الألعاب. الأوسمة بتتفتح لوحدها.</div><div class="bgrid">`;
 BADGES.forEach(b=>{const on=b[2](t);const why=(typeof b[1]==="function"?b[1]():b[1]);
  h+=`<div class="badge ${on?"on":""}" title="${why}"><b>${b[0]}</b><span>${on?"✅":why}</span></div>`});
 return h+`</div></div>`}
/* ===== angry doctor (#7) ===== */
const LINES={
 right:["صح... ماتتعودش على المدح دا.","أيوه كدة! كنت هتسمع مني لو غلطت.","إجابة محترمة. أنا مصدوم زيك.","تمام. دا المستوى اللي أنا عايزه كل مرة مش مرة كل ميت سنة.","صح، بس أنا لسّا مش مبسوط، فاضل أسئلة.","حلو. اهدى بجى مفيش داعي تتفاخر.","عدّت. كمّل قبل ما تغلط.","صح! 😳 مين ساعدك؟ اعترف.","إجابة سليمة. هسجلها في التاريخ وأنساها.","ماشي ماشي، ولا غلطة. المرة دي بس.","أيوه! شوفت لمّا بتذاكر بتحصل إيه؟ 📚","صح. الواد طلع بيفهم! بس مش هتتفلّح.","تمام. هتخليني أبتسم وده غلط في مهنتي. 🙂","صح، وأنا كنت مجهّز الروست بالفعل. ضيعت عليا شغلي.","دي حتى أنا كنت هغلط فيها. كمّل.","إجابة نضيفة زي فيلم أشعة من غير artifacts. ✨","كدة بجى! الـ kVp بتاعك مظبوط النهاردة.","صح. لساته الأسئلة الجاية أصعب، ماتفرحش.","بدأت أحترمك. لا تضيّع الاحترام دا في السؤال اللي بعده.","صح تاني؟ 🤔 هراجع الكاميرات.","عدّت من غير جراح. شاطر.","ولا غلطة، كأنك عارف الأسئلة. أنا مراقبك على فكرة. 👀","دي إجابة دكتور مش طالب. ماتزعلش، دا مدح.","صح. اتأكد إنك ما اتعودتش، الامتحان الحقيقي مفيهوش مجاملات.","مظبوط. دا الـ contrast اللي كنت عايزه.","أيوه يا معلم! بس ماتفتحش صدرك، لساته بدري.","جميل. أنا هسكت دلوأتي قبل ما أمدحك أكتر."],
 part:["نص إجابة... زي ورقة امتحان نص مليانة بالظبط.","قربت، بس «قربت» ما بتجيبش درجات.","ناقصك كلمات أساسية. الإجابة دي كوباية شاي نص مليانة.","فاضل شوية، ماتقفش عند أول سطر زي كل مرة.","إنت عارف الموضوع من بعيد لبعيد. قرّب.","نص الإجابة وصلت، والنص التاني راح فين؟ 🧐","زي فيلم متعرّض نص نص. شوفت المعلومة بس مش كاملة.","قربت يا خوي، بس «قربت» في الأشعة بتعيد التصوير. 🔁","جزء صح وجزء ضايع. زي الـ collimation الغلط، قصّيت المهم.","ماسك طرف الخيط بس سايب الباقي.","إجابة بنص جهد. الدرجة هتبقى بنص حظ.","ناقصك التفصيلة اللي بتفرّق بين ناجح وراسب.","مش غلط، بس مش مكتمل. زي الشاي من غير سكر. ☕","كمّلها! وقفت عند الجزء السهل وسبت الصعب.","عارف الكلام، بس مش عارف تكمله. ارجع للسلايد.","خدت نص الدرجة بالعافية. اطلب الباقي من المذاكرة.","صح بس ناقص، وده أخطر نوع من الغلط. ⚠️","إجابة معاها نية طيبة، ومحتاجة معلومة كمان.","كنت قريب لدرجة إني سمعت الإجابة. بس ماقلتهاش."],
 wrong:["الاختيار دا ما لوش علاقة بالسلايد، كأنك دوست وإنت نايم.","دا مش غلط بس، دا اختراع جديد في علم الأشعة!","لو الإجابة دي اتعرضت على اللجنة هيعملوا اجتماع طارئ.","في سلايد كامل بيقول عكس كدة. اتفرجت عليه؟","الإجابة دي خدت وقتها بس ما خدتش الصح.","غلط! 😬 دي حتى الـ cassette مش هتنقذك.","الإجابة دي خارج الـ field تماماً. 📐","إنت قلت إيه؟! دا أنا لازم أقعد.","الصح كان قدامك والغلط كان أقرب لإيدك. اخترت الأسهل.","لأ لأ لأ. ارجع للسلايد وابدأ من الأول.","دا مش غلط عادي، دا غلط بجودة عالية. 🏆","إجابة زي صورة فيها motion، مش فاهم حاجة منها.","حتى لو خمّنت كان الاحتمال أحسن من كدا.","الاختيار دا بعيد عن الصح بعد القاهرة عن أسوان.","لو دا الـ AP يبقى الـ lateral بتاعك هيبقى كارثة. 😵","أنا مش زعلان. أنا مصدوم بس. فرق كبير.","الإجابة دي تتحط في متحف الأخطاء. 🖼️","مين قالك إكده؟ قوله إنه كداب.","قلب الإجابة على وشها وهتلاقي الصح. حرفياً.","فاضل تذاكر الموضوع دا من أول سطر. أنا بتكلم جد.","غلط! بس ماتحزنش، أهم حاجة ماتكررهاش. 🙃","الكتاب مفتوح قدامك ومع كدة غلطت؟ دا إنجاز.","الإجابة دي سببت لي ألم في الـ cortex. 🧠","دا اختيار من يطلّع الـ exposure من غير ما يضبط الـ kVp.","عملت العكس بالظبط. على الأقل ثابت على موقفك."],
 empty:["سيبت الورقة فاضية؟ على الأقل اكتب اسمك!","الصمت مش إجابة يا خوي.","وده رد فعل مين؟ اكتب حاجة.","ورقة بيضا؟ دا مش امتحان، دا لوحة فنية. 🎨","ماجاوبتش؟ حتى التخمين كان هيدّيك فرصة 25%.","الصمت مش إستراتيجية. اختار حاجة.","فين الإجابة؟ ضاعت في الطريق؟ 🚶","سكتّ؟ الأسئلة مش هتتخلّص لو ما جاوبتش.","ولا حرف. دا أنا اللي اتعبت.","حتى قلم الرصاص كان هيتكسف."],
 self1:["بتقول إنك عرفتها؟ ماشي، هصدقك المرة دي.","صح بحسب كلامك. أنا هعدّيها بس عيني عليك.","قلت إنك عارفها، وأنا هديك فرصة أثبت. 👀","ثقة عالية. هنشوف لو هتفضل كدة.","عارفها؟ تمام. خلّي لسانك ما يسبقش مخك.","ماشي، سجلتها صح. وعيني عليك لآخر سؤال.","ثقتك حلوة، بس الأرقام هي اللي بتتكلم.","صح من عندك. إن شاء الله مش هتفضحنا."],
 self0:["اعترفت إنك غلطت. الصراحة أول خطوة، التاني المذاكرة.","غلط وبتعترف؟ احترمت الصراحة، مش الإجابة.","اعترفت بالغلط وده نادر. 🙌 دلوك ذاكر.","الصراحة جميلة، بس مش هتنجّحك.","غلط وبتقول؟ دا أنا اتأثرت. بس بردو غلط.","إنت أمين مع نفسك، كمّل وذاكر السلايد دا.","ماشي، عرفت إنك مش عارف. نص الطريق خلص.","احترمت إنك ما خمنتش. ارجع للمحاضرة بجى. 📖"]};
const FINAL={top:["عدّيت بتفوق. حاسس إنك اتجهزت؟ لأ دا أنا اللي مبسوط على غير العادة.","نتيجة محترمة. ماتخليش دا يعمل لك غرور.","نتيجة ممتازة. هبقى مضطر أغيّر رأيي فيك. شوية. 😤","عدّيت بامتياز. الدكتور مبسوط، وده نادر زي كسر خفي.","مستواك النهاردة عالي. ماتنساش تذاكر بكرة كمان.","دا أداء طالب مجتهد، مش واحد بيجرّب حظه. 👏","كدة في الأمان. بس الامتحان الحقيقي أصعب."],pass:["عدّيت... بالعافية. مش هديك لقب الفنان.","عدّيت، بس لسّا في ثغرات. روح اقفلها.","عدّيت بس بصعوبة، زي مريض بيتحرك أثناء الأشعة.","ناجح، بس ناقص تدعيم. ارجع للغلطات. 📝","على الحافة. خطوة غلط كمان كنت هتقع.","أداء مقبول. المقبول مش اللي هيجيبك الأولى.","عدّيت. ماتحتفلش، ذاكر الأجزاء اللي ضاعت."],low:["رسبت. روح راجع وارجع، ومعاك قلم المرة الجاية.","النتيجة دي محتاجة مراجعة جدية، مش دعاء.","رسبت. طبيعي، أي مهنة فيها بداية. 😬 بس ذاكر.","نتيجة ضعيفة. الحل مش الحظ، الحل السلايدات.","الدرجة دي مش نهاية الدنيا، بس بداية المذاكرة. 📚","محتاج جلسة مراجعة كاملة وبعدها نجرب.","ارجع للمحاضرة وماتقفلش الكتاب قبل ما تفهم."],zero:["دا مش امتحان، دا تمرين على الغلط بالظبط! ابدأ من السلايد الأول.","صفر؟! دي مش نتيجة، دي بيان صحفي. 😵 ابدأ من الصفر فعلاً.","صفر كامل. على الأقل ما غشّيتش.","دا مش امتحان، دا استكشاف. المحاضرة محتاجة قراءة من أول."]};
function pickL(cat){DR.bag=DR.bag||{};const L=LINES[cat];if(!DR.bag[cat]||!DR.bag[cat].length){let b=shuf(L.map((_,i)=>i));if(L.length>1&&b[b.length-1]===DR.last[cat])b.unshift(b.pop());DR.bag[cat]=b}const i=DR.bag[cat].pop();DR.last[cat]=i;return L[i]}
const MELT=["استنى... دي تالت إجابة صح ورا بعض. إنت بتعمل إيه؟","رابعة صح؟! أنا بدأت أشك فيك... إنت كنت فاتح الكتاب تحت الترابيزة؟","خامسة! إنت غشيت! أنا شايفك! ورّيني إيدك!","سادسة صح ورا بعض... أنا مش مصدق عيني. حد يطلبلي الإسعاف.","سابعة؟! خلاص، أنا هسيب المهنة وأفتح كشك فول!","ثامنة!!! أنا بتكلم مع إيه؟ دا مش طالب، دا جوجل بيتنفس!","تاسعة... أنا بعيّط. أمي كانت عندها حق، كان لازم أبقى حلاق.","عاشرة!!! أنا اتجننت رسمي. سلّموني للمستشفى وقولوا للجنة النجاح للطالب دا!"];
const MELTF=["😳","🤨","😤","🤯","😵‍💫","🤪","😭","🫠"];
const CALM=["هههههه! كنت عارف إنك هتقع! المعجزة خلصت يا معلم.","أيوه كدة رجعنا للطبيعي. كنت واثق إن الحظ مش هيكمل معاك.","هههه شوفت؟ الغش ما بيكملش. ارجع لمستواك الحقيقي.","كنت عارف! كل دا تمثيل وبعدين تفضحنا بغلطة. تعالى هزّقك بقى."];
let _bags={};function bagPick(n,L){const b=_bags[n]=_bags[n]&&_bags[n].length?_bags[n]:shuf(L.map((_,i)=>i));return L[b.pop()]}
const ERR_R=["ماشي، عينك حلوة. بس ماتتغرّش.","صح. أنا محترمك... شوية.","جامد، ولا رقم فات عليك. كمّل.","تمام. شكلك فعلاً مذاكر المرة دي.","جامد، ما فاتكش حاجة. ماتفرحش جوي. 😏","عينك زي الـ detector، بتلقط أي تغيير.","دا أنا لو غيّرت الرقم بالليل كنت هتلاقيه. كمّل.","صح. دا اللي بيسموه تركيز. 🔍","احترمت دقتك. استمر.","مظبوط. معلومة سليمة وإنت عارف.","شاطر. لسّا المعلومات الجاية أمكر. 😈","نظرتك حادة النهاردة، مين شرب قهوة؟ ☕","صح. بس ماتحسبش نفسك مفتش جودة.","تمام. الفخ دا كان سهل، الجاي لأ."];
const ERR_MISS=["ازاي ماشفتهاش؟! الرقم كان متغير وعامل زي الشمس!","قلت «صح» على معلومة متغيرة؟ دا أنا اللي اتغيرت من الصدمة.","فاتتك الغلطة وإنت بتبص عليها! نضّف نضارتك.","وقعت في الفخ ببراءة الأطفال. الرقم اتغير يا واد.","الرقم كان متغيّر وإنت عدّيت عليه كأنه مش موجود! 🙈","فاتتك؟ دي كانت جدام عينك زي الشاشة المضيئة.","وقعت في الفخ. حط عينك على الأرقام بالذات.","قلت «صح» لمعلومة غلط؟ دا أنا اللي اتصدمت.","الأرقام بتتغير وإنت بتقرأ زي الجريدة. ركّز! 📰","اتخدعت بسهولة. المحاضرة مش بتقول إكده.","غلطة سهلة وفاتتك. ارجع للسلايد وشوفها.","عدّى الغلط من تحت إيدك. حاول تاني. 😬","كنت محتاج تبص مرتين. الرقم متغير يا واد.","الغلطة اتمدّدت قدامك وإنت قلت ماشي!","فخ كلاسيكي ونجح. النهاردة بس.","نضارتك محتاجة ضبط. أو مخك. 🤓"];
const ERR_FALSE=["المعلومة سليمة وإنت قلت فيها غلط؟ بتتخيل غلطات من نفسك!","إنذار كاذب! المعلومة تمام وإنت اللي مش تمام.","شككت في معلومة صح؟ ثقتك في المحاضرة تحت الصفر.","لأ دا انت بتشوف أشباح في الأرقام. المعلومة سليمة.","إنذار كاذب! المعلومة تمام وإنت شككت. 🚨","ماتشككش في كل حاجة، المحاضرة صح هنا.","اتخيلت غلط مش موجود. ركّز على اللي في السلايد.","المعلومة دي سليمة. إنت بتشوف أشباح. 👻","شكيت في الصح؟ ثقتك محتاجة شوية مذاكرة.","دا مش غلط، دا نفس الرقم اللي في المحاضرة.","كنت متوتر وشايف عدو في كل رقم. اهدى. 😮‍💨","ماتبقاش أكتر نظام شك من اللازم.","غلطة عكسية: المعلومة صح وإنت قلت غلط.","شكلك قررت إن كل حاجة فخ. مش كل حاجة. 🕵️"];
const ANGRY=["😏","😈","😡","👹","💀"];const FREAK=["😳","🤨"];
const ANGRY_L=["غلطتين ورا بعض؟ أنا بدأت أتعصب! 😤","تلاتة غلط ورا بعض!! أنا هتجنن 🤬","أربعة؟! مافيش فايدة فيك!!! 👹","كل غلطة بتقصّر عمري 💀"];
const MOOD=["😡","😠","😐","😊","😊"];
let DR=null;window.__DR=function(){return DR};
window.labDoc=function(sj){const _sl=lecsOf(sj).reduce((a,l)=>a+(DATA[l].slides||0),0);
 const _n=Math.max(8,Math.min(20,Math.round(_sl/40)||8));
 const p=shuf(qpool(sj)).slice(0,_n).map(shufQ);if(!p.length){alert("مفيش أسئلة للمادة دي");return}DR={sj:sj,q:p,k:0,mood:1,pts:0,sel:null,lock:false,say:LG.open(),done:false,last:{}};goLabTo("lab2:doc")};
function docView(){
 if(!DR)return `<div class="card center">مفيش جلسة.</div>`;
 if(DR.done){if(DR.lid)return lecDocDone();const r=DR.pts/DR.q.length,cat=r>=0.85?"top":r>=0.6?"pass":r>=0.3?"low":"zero",msg=VX.vv(DR,cat,bagPick("fin_"+cat,FINAL[cat])),pass=r>=0.6;
  return `<div class="card center"><div class="score-big">${DR.pts}/${DR.q.length}</div><button class="btn" onclick="labDoc('${DR.sj}')">كمان مرة</button><button class="btn ghost" onclick="goLab()">رجوع للمعمل</button></div>`}
 const it=DR.q[DR.k];
 /* the per-question clock starts when the question is shown, not on first tap: arming only on
    pointerdown left the pill frozen while he read, which read as a broken timer */
 if(!DR.lock&&!DR.tend){const _dr0=DR,_k0=DR.k;setTimeout(function(){try{if(DR===_dr0&&DR.k===_k0&&!DR.lock&&!DR.tend&&document.getElementById("dqtime"))docArm()}catch(e){}},0)}
 let h=`<div class="card doccard" onpointerdown="docArm()" onkeydown="docArm()"><div class="small">سؤال ${DR.k+1}/${DR.q.length}${(DR.lid&&it.lid===DR.lid)?"":" · "+DATA[it.lid].lec} <span class="qtime" id="dqtime">${DR.lock?"":fmtLeft(DR)}</span></div><div class="q" style="margin-top:8px">${it.q}</div>`;
 const _dr=DR.lock&&DR.sel===it.a;
 it.o.forEach((op,i)=>{let c="opt";
  if(DR.lock){if(_dr){if(i!==it.a)return;c+=" ok"}else{if(i!==it.a&&i!==DR.sel)return;c+=(i===it.a)?" ok":" bad"}}
  h+=`<button class="${c}" ${DR.lock?"disabled":""} onclick="labDocAns(${i})">${op}</button>`});
 if(DR.lock){const ok=DR.sel===it.a;const wx=Array.isArray(it.wx)?it.wx:null;const cln=s=>String(s||"").replace(/^\s*(correct|right|wrong|not quite)\s*:\s*/i,"");const pick=(s)=>{const t=cln(s);return t&&t.replace(/[.\s]/g,"").length>10?t:(it.w||t)};const my=wx&&DR.sel>=0?pick(wx[DR.sel]):"";const ry=wx?pick(wx[it.a]):(it.w||"");
  if(!ok){h+=`<div class="fb bad">${ic('cross')} ${DR.sel<0?"الوقت خلص،":""} ${mixX(my||ry,"wrong")}</div>`;}}
 if(DR.lock&&!DR.wait)docAdvance();   /* the answer is in: the next tap moves on */
 return h+`</div>`}

/* per-question timer: visible while answering, and running out locks the question as a miss */
function qtimer(it){try{const w=(((it&&it.q)||"")+" "+(((it&&it.o)||[]).join(" "))).replace(/<[^>]*>/g," ").trim().split(/\s+/).filter(Boolean).length;return Math.max(20,Math.min(60,Math.ceil(w/3)+15))}catch(e){return 20}}
window.qtimer=qtimer;
window.docArm=function(){if(!DR||DR.lock||DR.tend)return;docStartQ()};
window.docStartQ=function(){if(!DR)return;const it=DR.q[DR.k];DR.tq=qtimer(it);DR.tend=Date.now()+DR.tq*1000;docTick();if(DQ)clearInterval(DQ);DQ=setInterval(docTick,500)};
window.fmtLeft=function(d){if(!d||d.lock)return "";const s=d.tend?Math.max(0,Math.ceil((d.tend-Date.now())/1000)):(d.tq||qtimer(d.q[d.k]));return pad2(Math.floor(s/60))+":"+pad2(s%60)};
window.docTick=function(){if(!DR||DR.lock||!DR.tend){if(DQ){clearInterval(DQ);DQ=null}return}const el=document.getElementById("dqtime");const s=Math.max(0,Math.ceil((DR.tend-Date.now())/1000));if(el){el.textContent=pad2(Math.floor(s/60))+":"+pad2(s%60);el.classList.toggle("hot",s<=10)}if(s<=0)labDocTimeout()};
/* how long فوزي's explanation gets: the same seven seconds a right answer gets, plus time for every
   word past a short line, so a long explanation is never cut off and a short one never drags. */
/* The card's next tap comes from the one advance path in tapadv.js: the Doctor keeps no button of
   its own. A wrong answer that opens تشريح الغلط holds the tap (DR.wait) until the sheet has been
   answered - autopsy.js calls armDocAdvance() then - and the card arms itself again on every draw,
   so a redraw can never leave it with no way on. */
function docAdvance(){
 const _s=DR,_k=_s&&_s.k;
 if(!_s||!_s.lock||!window.__tapAdv)return;
 window.__tapAdv.set(function(){try{if(DR!==_s||_s.k!==_k||!DR.lock)return;labDocNext()}catch(e){}});
}
function armDocAdvance(){if(!DR)return;DR.wait=0;docAdvance()}
window.armDocAdvance=armDocAdvance;
window.labDocTimeout=function(){if(!DR||DR.lock)return;const it=DR.q[DR.k];DR.lock=true;DR.sel=-1;DR.miss=DR.miss||[];DR.miss.push(it);if(window.labRec)labRec(it.k,false);if(window.__trapRec)window.__trapRec(it.k,-1,false);logAct("q",false,it.lid);DR.say=LG.doc("wrong");if(DQ){clearInterval(DQ);DQ=null}DR.wait=0;render()};
var DQ=null;
function esc(x){return String(x==null?"":x).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}
window.labDocAns=function(i){if(!DR||DR.lock)return;const it=DR.q[DR.k],ok=i===it.a;DR.lock=true;DR.sel=i;DR.stk=ok?stkPick(true):stkAny();if(!ok&&DR.miss)DR.miss.push(it);if(window.labRec)labRec(it.k,ok);if(window.__trapRec)window.__trapRec(it.k,it.orig?it.orig[i]:i,ok);logAct("q",ok,it.lid);
 const was=DR.streak||0;if(ok){DR.pts++;if(DR.lid&&it.lid===DR.lid)DR.ownPts=(DR.ownPts||0)+1;DR.mood=Math.min(4,DR.mood+1);DR.streak=was+1;DR.wrun=0}else{DR.mood=Math.max(0,DR.mood-1);DR.streak=0;DR.wrun=(DR.wrun||0)+1}DR.say=LG.doc(ok?"right":"wrong");DR.face=null;DR.melt=false;DR.glee=false;
 if(ok&&DR.streak>=3){const m=Math.min(DR.streak-3,7);DR.say=LG.melt(m,DR.streak);DR.face=MELTF[m];DR.melt=true}
 else if(!ok){const w=Math.min(DR.wrun,5);DR.face=ANGRY[w-1];DR.glee=true;DR.say=(was>=3?LG.calm()+" ":"")+LG.glee()+" "+LG.doc("wrong");if(w>=2)DR.say=ANGRY_L[Math.min(w-2,3)]+" "+LG.glee()}

 {let c=null;const V=window.VX;if(V){if(ok&&DR.streak>=3)c=V.pick(V.melt(DR.streak),"melt"+DR.streak);else if(ok){if(Math.random()<.5)c=V.pick(V.ids(/^R/),"right")}else{const w=DR.wrun;if(w>=2)c=V.pick(V.angry(w),"ang"+w);else if(was>=3&&Math.random()<.5)c=V.pick(V.ids(/^C/),"gotcha");else c=V.pick(V.ids(/^G/),"glee")}}
 if(c){DR.say=c.t+((ok&&DR.streak>=3)||(ok)?"":" "+LG.doc("wrong"));c.play()}}
 DR.rs=ok?stkPick(true):stkAny();DR.wait=(!ok&&typeof window.__apPick==="function")?1:0;render();/* the draw empties the tap slot, so the advance is armed again after it: without this the tap he makes to move on found an empty slot and the question never changed */try{if(DR.lock&&window.__tapAdv){var _s2=DR,_k2=DR.k;window.__tapAdv.set(function(){try{if(DR!==_s2||_s2.k!==_k2||!DR.lock)return;labDocNext()}catch(e){}})}}catch(e){};};
window.labDocNext=function(){DR.k++;DR.lock=false;DR.sel=null;DR.stk=null;DR.wait=0;DR.tend=null;DR.tq=DR.k<DR.q.length?qtimer(DR.q[DR.k]):0;if(DQ){clearInterval(DQ);DQ=null}if(DR.k>=DR.q.length){DR.done=true;if(DR.pts/DR.q.length>=0.6)ach("docPass");if(DR.lid){const s=st(DR.lid),p=DR.ownN?Math.round((DR.ownPts||0)*100/DR.ownN):pct(DR.pts,DR.q.length);if(p>s.quizBest)s.quizBest=p;s.quizAtt++}save()}else{DR.rs=(DR.wrun||0)>0?stkAny():stkPick(true);DR.say=LG.next((DR.streak||0)>=3);if((DR.streak||0)<3){DR.face=null;DR.melt=false;DR.glee=false}}render();window.scrollTo(0,0)};
/* one Doctor round: the question order and the option order change every attempt, so a repeat cannot be
   answered from memory of "the right one was the second". A lecture's exam asks only that lecture's own
   questions: no question from another lecture ever joins the round. Every option keeps its own
   explanation (wx) through the shuffle. */
function docQ(lid,i){const q=DATA[lid].quiz[i];return {lid:lid,i:i,q:q.q,o:q.o,a:q.a,w:q.w,wx:q.wx,t:q.t,k:lid+"|q|"+i}}
function shufQ(src){const m=shuf(src.o.map(function(_,i){return i}));const o={lid:src.lid,i:src.i,q:src.q,a:m.indexOf(src.a),w:src.w,t:src.t,k:src.k,orig:m};
 o.o=m.map(function(i){return src.o[i]});
 if(Array.isArray(src.wx))o.wx=m.map(function(i){return src.wx[i]});
 return o}
function shufQAt(src,pos){const wrong=shuf(src.o.map(function(_,i){return i}).filter(function(i){return i!==src.a}));
 const m=[];let wi=0;for(let i=0;i<src.o.length;i++)m.push(i===pos?src.a:wrong[wi++]);
 const o={lid:src.lid,i:src.i,q:src.q,a:pos,w:src.w,t:src.t,k:src.k,orig:m};
 o.o=m.map(function(i){return src.o[i]});
 if(Array.isArray(src.wx))o.wx=m.map(function(i){return src.wx[i]});
 return o}
function docRound(lid){
 const idx=shuf(DATA[lid].quiz.map(function(_,i){return i})).slice(0,qCount(lid,"doctor",DATA[lid].quiz.length));
 const pos=balPos(idx.length,4);
 const own=idx.map(function(i,k){return shufQAt(docQ(lid,i),pos[k]%DATA[lid].quiz[i].o.length)});
 return {q:own,ownN:own.length};
}
window.labLecDoc=function(lid){const Q=DATA[lid].quiz;if(!Q.length)return `<div class="card center">مفيش أسئلة للمحاضرة دي.</div>`;
 if(!DR||DR.lid!==lid||DR.fresh){const r=docRound(lid);DR={sj:null,lid:lid,q:r.q,ownN:r.ownN,ownPts:0,k:0,mood:1,pts:0,sel:null,lock:false,say:LG.open(),done:false,last:{},miss:[]};DR.tq=qtimer(DR.q[0])}
 return docView()};
window.labLecDocNew=function(){const l=DR.lid;DR=null;render();window.scrollTo(0,0)};
function lecDocDone(){const r=DR.pts/DR.q.length,cat=r>=0.85?"top":r>=0.6?"pass":r>=0.3?"low":"zero",msg=VX.vv(DR,cat,bagPick("fin_"+cat,FINAL[cat])),pass=r>=0.6,s=st(DR.lid);
 if(DR.pts===DR.q.length)DR.fm="جامد جوي يا جينو 🔥 درجة كاملة!";else if(!DR.fm)DR.fm=msg;
 if(DR.fun===undefined){DR.fun=null;try{const L=builtLecs(DR.lid.replace(/\d+$/,"")),i=L.indexOf(DR.lid);let n=0;for(let k=i-1;k>=0&&(st(L[k]).quizBest||0)>=85;k--)n++;if(r<0.85&&(s.quizBest||0)<85&&n>=1)DR.fun={n:n,t:LG.fun(n)}}catch(e){}}
 let h=`<div class="card center"><div class="score-big">${DR.pts}/${DR.q.length}</div><p><b>${pct(DR.pts,DR.q.length)}%</b> · Best score: ${s.quizBest}% · attempts: ${s.quizAtt}</p>${DR.fun?`<div class="card center" style="background:#1f1d2b;color:#fff;margin:10px 0"><div style="font-size:44px">🪦</div><div class="small" style="color:#fbbf24">ستريك ${DR.fun.n} 🔥 ماتت</div><img class="stk-react" src="${DR.funS=DR.funS||stkAny()}" alt=""></div>`:""}<button class="btn" onclick="labLecDocNew()">كمان مرة</button></div>`;
 if(DR.miss.length)h+=`<div class="card"><b>راجع الأسئلة دي:</b>`+DR.miss.map(m=>`<div class="missed"><b>${DR.lid&&m.lid!==DR.lid?"["+DATA[m.lid].lec+"] ":""}${m.q}</b><br>Correct: ${m.o[m.a]}${mixX(m.w,"explain")}</div>`).join("")+`</div>`;
 return h}
window.labLecErr=function(lid){if(!ER||ER.lid!==lid){const cards=[];DATA[lid].flash.forEach(c=>{if(/\d/.test(c.b)&&c.b.length<260)cards.push({lid:lid,f:c.f,b:c.b})});
 if(cards.length<2)return `<div class="card center" dir="rtl">المحاضرة دي مفيهاش معلومات فيها أرقام كفاية للعبة دي. جرّب لعبة «امسك الغلطة» في المعمل لمادة كاملة.</div>`;
 const pick=shuf(cards).slice(0,qCount(lid,"mistake",cards.length)).map((c,i)=>({c:c,pl:i%2===0?plant(c.b):null}));
 ER={sj:null,lid:lid,it:shuf(pick),k:0,score:0,ans:null,done:false}}
 return errView()};
window.labLecErrNew=function(){ER=null;render();window.scrollTo(0,0)};
var _stab=setTab;setTab=function(t){DR=(t==="quiz"&&DR&&DR.lid&&!DR.done)?DR:null;ER=(t==="err"&&ER&&ER.lid&&!ER.done)?ER:null;_stab(t)};
var _glec=goLec;goLec=function(l,t){DR=null;ER=null;_glec(l,t)};
/* ===== step mode (#13) ===== */
/* ===== mock exam per subject (#23) ===== */
/* The sitting is written to its own key at the start and again on every answer and every step, so a
   reload, an Android back or a phone reclaiming the WebView cannot take a 45-minute exam with it.
   What comes back is the same paper: the same questions, in the same option order, with the same
   answers, against the same end time, so the clock he is graded on is the real one and not a fresh
   one. The questions are never copied into storage, only their ids and the option order they were
   drawn in, and the paper is rebuilt from DATA, which is where the questions live. */
const MKEY="my3go.mock.v1";
let MK=null,MWAIT=0,MNOTE="";
function mLoad(){try{const v=JSON.parse(localStorage.getItem(MKEY)||"null");
 return (v&&v.sj&&SUBJECTS[v.sj]&&v.keys&&v.keys.length&&typeof v.end==="number")?v:null}catch(e){return null}}
function mSave(){if(!MK||MK.phase!=="run"||!MK.qs||!MK.qs.length)return;
 try{localStorage.setItem(MKEY,JSON.stringify({v:1,sj:MK.sj,min:MK.min,end:MK.end,k:MK.k,ans:MK.ans,
  keys:MK.qs.map(function(q){return {k:q.k,m:q.m}})}))}catch(e){}}
function mDrop(){try{localStorage.removeItem(MKEY)}catch(e){}}
/* A lecture file arrives the first time it is asked for, so until then DATA holds a stub with the
   right number of questions and no options in them. A stub can be neither drawn nor marked. */
function lecHere(lid){const d=DATA[lid];return !!(d&&d.quiz&&d.quiz.length&&d.quiz[0]&&d.quiz[0].o&&d.quiz[0].o.length)}
function lecKnown(lid){try{const L=(window.__LEC_MANIFEST&&window.__LEC_MANIFEST.lectures)||[];
 for(let i=0;i<L.length;i++)if(L[i]&&L[i].id===lid)return true}catch(e){}return false}
/* One question of a stored sitting, rebuilt from DATA in the order it was drawn in. That order has
   to be stored with the sitting: the app seeds option order per page load (QSEED), so after a reload
   the order a question was drawn in cannot be recomputed, only replayed. If the lecture's options
   changed under the sitting the stored order no longer fits, and the question is drawn in its own
   order rather than marked against the wrong options. */
function mockAt(k,ord){const p=String(k||"").split("|");if(p.length!==3||p[1]!=="q")return null;
 const d=DATA[p[0]],q=d&&d.quiz&&d.quiz[+p[2]];if(!q||!q.o||!q.o.length)return null;
 let m=Array.isArray(ord)?ord.slice():[];
 if(m.length!==q.o.length||m.some(function(x){return typeof x!=="number"||x<0||x>=q.o.length}))m=q.o.map(function(_,i){return i});
 return {lid:p[0],i:+p[2],q:q.q,o:m.map(function(x){return q.o[x]}),a:m.indexOf(q.a),w:q.w,
  wx:Array.isArray(q.wx)?m.map(function(x){return q.wx[x]}):q.wx,k:k,m:m}}
/* the lectures a stored sitting still needs before it can be drawn; a lecture the manifest no longer
   lists is not waited for, it is simply no longer part of the paper */
function mockNeed(v){const out=[];(v.keys||[]).forEach(function(it){const lid=String((it&&it.k)||"").split("|")[0];
 if(!lid||out.indexOf(lid)>=0||lecHere(lid)||!lecKnown(lid))return;out.push(lid)});return out}
/* the sitting as the app runs it; an answer follows its own question even when another question had
   to be dropped, so no answer is ever marked against the wrong question */
function mockBuild(v){const qs=[],ans={},pos={};
 (v.keys||[]).forEach(function(it,j){const q=mockAt(it&&it.k,it&&it.m);if(!q)return;
  pos[j]=qs.length;if(v.ans&&typeof v.ans[j]==="number")ans[qs.length]=v.ans[j];qs.push(q)});
 if(!qs.length)return null;
 let k=pos[v.k];if(k===undefined)k=Math.min(qs.length-1,Math.max(0,v.k|0));
 return {sj:v.sj,phase:"run",n:qs.length,min:v.min||45,end:v.end,k:Math.min(k,qs.length-1),ans:ans,qs:qs}}
function mmss(s){s=Math.max(0,Math.round(s));return pad2(Math.floor(s/60))+":"+pad2(s%60)}
/* Starting an exam while another one is open is the one action that can throw a sitting away, so it
   asks first - and the same subject never starts over: it goes straight back into the open paper. */
window.labMockSetup=function(sj){const v=mLoad();MNOTE="";
 if(v&&v.sj===sj){window.labMockResume();return}
 if(v&&!confirm("فيه امتحان مفتوح في "+sname(v.sj)+" لسه ما سلّمتهوش.\n«موافق» يلغيه ويبدأ امتحان جديد، و«إلغاء» يرجّعك للامتحان المفتوح.")){window.labMockResume();return}
 if(v)mDrop();
 MK={sj:sj,phase:"setup",n:Math.min(30,qpool(sj).length),min:45}; goLabTo("lab2:mock")};
window.labMockCfg=function(){const n=+document.getElementById("mkn").value,m=+document.getElementById("mkm").value;MK.n=n;MK.min=m;labMockStart()};
function mockPick(sj,n){const per={};qpool(sj).forEach(q=>{(per[q.lid]=per[q.lid]||[]).push(q)});Object.keys(per).forEach(k=>per[k]=shuf(per[k]));const lids=shuf(Object.keys(per)),out=[];let i=0;while(out.length<n&&lids.some(l=>per[l].length)){const l=lids[i%lids.length];i++;if(per[l].length)out.push(per[l].shift())}return shuf(out)}
function labMockStart(){MNOTE="";MK.qs=mockPick(MK.sj,MK.n);MK.ans={};MK.k=0;MK.phase="run";MK.end=Date.now()+MK.min*60000;mSave();render();window.scrollTo(0,0);mockTimer()}
function mockTimer(){stopT();TM2=setInterval(function(){if(!MK||MK.phase!=="run"){stopT();return}const left=Math.max(0,Math.ceil((MK.end-Date.now())/1000)),el=document.getElementById("mktime");if(el){el.textContent=pad2(Math.floor(left/60))+":"+pad2(left%60);if(left<=10)el.classList.add("hot")}if(left<=0)labMockSubmit()},500)}
/* Back into the sitting on the device: the same paper, the same answers, and the clock still running
   against the end time it was started with. A paper whose lectures are not on the device yet asks for
   them and tries again while they arrive; one whose time ran out while the app was closed is
   submitted the way the timer would have submitted it. */
window.labMockResume=function(){const v=mLoad();
 if(!v){MK=null;MWAIT=0;if(cur==="lab2:mock")render();else goLabTo("lab2:mock");return}
 const need=mockNeed(v);
 if(need.length){MK=null;MWAIT++;
  need.forEach(function(l){try{if(window.lecRetry)window.lecRetry(l);else if(window.__lecWant)window.__lecWant(l)}catch(e){}});
  if(cur==="lab2:mock")render();else goLabTo("lab2:mock");
  if(MWAIT<=15)setTimeout(function(){try{window.labMockResume()}catch(e){}},400);
  return}
 MWAIT=0;
 const s=mockBuild(v);
 /* nothing of the stored paper can be drawn any more: it is said on the setup screen, not lost quietly */
 if(!s){mDrop();MNOTE="الامتحان اللي كان مفتوح مقدرتش أرجّعه، فاتلغى. ابدأ واحد جديد.";
  MK={sj:v.sj,phase:"setup",n:Math.min(30,qpool(v.sj).length),min:45};
  if(cur==="lab2:mock")render();else goLabTo("lab2:mock");return}
 MK=s;if(cur==="lab2:mock")render();else goLabTo("lab2:mock");
 if(MK.end-Date.now()<=0){labMockSubmit();return}
 mockTimer()};
window.labMockRetry=function(){MWAIT=0;window.labMockResume()};
window.labMockDrop=function(){mDrop();MWAIT=0;MK=null;goLab()};
/* the paper is on the device but a lecture file it needs has not arrived yet */
function mockWait(v){const stuck=MWAIT>15;
 return `<div class="card center" dir="rtl">`+(stuck
  ?`<p class="small">الامتحان اللي كان مفتوح محتاج محاضرات مش على الجهاز دلوقتي، فمش قادر أرجّعه. اتأكد من النت وجرّب تاني.</p><div class="tn2"><button class="btn" onclick="labMockRetry()">جرّب تاني</button><button class="btn ghost" onclick="if(confirm('لو بدأت امتحان جديد، الامتحان المفتوح هيتلغي. متأكد؟'))labMockDrop()">امتحان جديد</button></div>`
  :`<p class="small">بجهّز الامتحان…</p><p class="small">امتحان ${sname(v.sj)} · ${v.keys.length} سؤال</p>`)+`</div>`}
/* the lab card he starts an exam from says a sitting is still open, how far he got and how long is
   left, so «كمّل» is where he left off - the same line the cumulative review puts in the lecture list */
function mockOpen(){const v=mLoad();if(!v)return "";
 const left=Math.max(0,Math.ceil((v.end-Date.now())/1000)),pos=Math.min((v.k|0)+1,v.keys.length);
 return `<div class="prow2"><div class="prow3"><b>امتحان مفتوح · ${SUBJECTS[v.sj].short||sname(v.sj)}</b><button class="btn ghost" onclick="labMockResume()">${left>0?"كمّل":"سلّم"}</button></div><div class="small">سؤال ${pos}/${v.keys.length} · ${left>0?"فاضل "+mmss(left):"الوقت خلص، سلّمه"}</div></div>`}
function mockView(){
 if(!MK){const v=mLoad();
  if(!v)return `<div class="card center">اختار مادة الأول.</div>`;
  return mockWait(v)}
 if(MK.phase==="setup"){const mx=qpool(MK.sj).length;
  return `<div class="card"><h3 style="margin-top:0">${ic('pencil')} امتحان تجريبي · ${sname(MK.sj)}</h3>${MNOTE?`<p class="small" dir="rtl">${MNOTE}</p>`:""}<p class="small" dir="rtl">أسئلة من المادة دي بس، متوزعة على كل محاضراتها، وتتصحح في الآخر مع تحليل لكل محاضرة. معنديش مدة الامتحان الحقيقي ولا عدد أسئلته، فخليت الافتراضي 30 سؤال في 45 دقيقة وتقدر تغيّرهم لحد ما تعرف الصح.</p><div class="erow"><b>عدد الأسئلة</b><select id="mkn" class="chin">${[10,20,30,40,50,60].filter(x=>x<=mx).concat(mx<60&&[10,20,30,40,50,60].indexOf(mx)<0?[mx]:[]).map(x=>`<option ${x===MK.n?"selected":""}>${x}</option>`).join("")}</select></div><div class="erow"><b>المدة (دقيقة)</b><select id="mkm" class="chin">${[15,30,45,60,90,120].map(x=>`<option ${x===MK.min?"selected":""}>${x}</option>`).join("")}</select></div><button class="btn" onclick="labMockCfg()">ابدأ الامتحان</button></div>`}
 if(MK.phase==="run"){const q=MK.qs[MK.k],left=Math.max(0,Math.ceil((MK.end-Date.now())/1000));
  let h=`<div class="card"><div class="ltop"><b>امتحان ${SUBJECTS[MK.sj].short}</b><span id="mktime" class="ltime">${pad2(Math.floor(left/60))+":"+pad2(left%60)}</span></div><div class="small">سؤال ${MK.k+1}/${MK.qs.length} · اتجاوب ${Object.keys(MK.ans).length}</div><div class="q">${q.q}</div>`;
  q.o.forEach((op,i)=>{h+=`<button class="opt ${MK.ans[MK.k]===i?"pk2":""}" onclick="labMockAns(${i})">${op}</button>`});
  h+=`<div class="tn2"><button class="btn ghost" ${MK.k?"":"disabled"} onclick="labMockGo(-1)">السابق</button>${MK.k>=MK.qs.length-1?`<button class="btn" onclick="labMockSubmit()">سلّم الامتحان</button>`:``}</div><div class="qgrid">`+MK.qs.map((_,j)=>`<button class="qn ${MK.ans[j]!==undefined?"dn":""} ${j===MK.k?"on":""}" onclick="labMockJump(${j})">${j+1}</button>`).join("")+`</div><button class="btn ghost" onclick="if(confirm('تسلّم الامتحان دلوأتي؟'))labMockSubmit()">سلّم دلوك</button></div>`;if(MK.ans[MK.k]!==undefined&&MK.k<MK.qs.length-1&&window.__tapAdv){const _m=MK,_k=MK.k;window.__tapAdv.set(function(){try{if(MK!==_m||_m.k!==_k||_m.phase!=="run")return;labMockGo(1)}catch(e){}})}return h}
 const R=MK.res;let h=`<div class="card center"><div class="score-big">${R.c}/${R.n}</div><p><b>${R.p}%</b> · ${R.p>=80?"ممتاز 🔥":R.p>=60?"ناجح 👌":"محتاج مراجعة 💪"}</p><p class="small" dir="rtl">حد النجاح 60% افتراضي مني، مش من الكلية. وقت الحل: ${R.mins} دقيقة. ${R.un?`سؤال من غير إجابة: ${R.un}.`:""}</p><button class="btn" onclick="labMockSetup('${MK.sj}')">امتحان جديد</button><button class="btn ghost" onclick="goLab()">رجوع للمعمل</button></div>`;
 h+=`<div class="card"><b>تحليل المحاضرات:</b>`+R.per.map(o=>`<div class="mrow"><div dir="ltr" style="text-align:left"><b>${DATA[o.l].lec}</b><div class="small">${o.c}/${o.n} صح</div></div><div class="bar"><div style="width:${pct(o.c,o.n)}%;background:${pct(o.c,o.n)>=60?"#22c55e":"#ef4444"}"></div></div></div>`).join("")+`</div>`;
 if(R.wrong.length)h+=`<div class="card"><b>راجع الأسئلة دي:</b>`+R.wrong.map(it=>`<div class="missed"><b>${it.q.q}</b><br>${it.pick===undefined?"<i>من غير إجابة</i>":"إجابتك: "+it.q.o[it.pick]}<br>Correct: ${it.q.o[it.q.a]}${it.q.w?mixX(it.q.w,"explain"):""}</div>`).join("")+`</div>`;
 return h}
window.labMockAns=function(i){MK.ans[MK.k]=i;mSave();render();};
window.labMockGo=function(d){MK.k=Math.max(0,Math.min(MK.qs.length-1,MK.k+d));mSave();render();window.scrollTo(0,0)};
window.labMockJump=function(j){MK.k=j;mSave();render();window.scrollTo(0,0)};
window.labMockSubmit=function(){if(!MK||MK.phase!=="run")return;stopT();let c=0,un=0;const per={},wrong=[];
 MK.qs.forEach((q,j)=>{const p=MK.ans[j],ok=p===q.a;(per[q.lid]=per[q.lid]||{l:q.lid,c:0,n:0});per[q.lid].n++;if(ok){c++;per[q.lid].c++}else wrong.push({q:q,pick:p});if(p===undefined)un++;else{if(window.labRec)labRec(q.k,ok);logAct("q",ok,q.lid)}});
 const p=pct(c,MK.qs.length),mins=Math.min(MK.min||45,Math.max(1,Math.round((Date.now()-(MK.end-MK.min*60000))/60000)));
 MK.res={c:c,n:MK.qs.length,p:p,un:un,mins:mins,per:Object.values(per).sort((a,b)=>pct(a.c,a.n)-pct(b.c,b.n)),wrong:wrong};MK.phase="done";mDrop();MWAIT=0;
 const z=Z2(),best=z.mock[MK.sj]||0;if(p>best)z.mock[MK.sj]=p;ach("mock");if(p>=80)ach("mock80");save();render();window.scrollTo(0,0)};
/* ===== spot the planted error (#24) ===== */
let ER=null;
/* Candidate replacements for one numeral in an answer: same digit count and same number of decimals,
   so the wrong option keeps the answer's length and precision, and never a value that turns a range
   upside down ("10.3-0.5%" would give the wrong option away at a glance). */
function numCands(b,t){
 const v=parseFloat(t[0]),dec=(String(t[0]).split(".")[1]||"").length;
 const bad=function(s){
  const nb=b.slice(0,t.index)+s+b.slice(t.index+t[0].length);
  const re=/(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)/g;let m;
  while((m=re.exec(nb))){if(parseFloat(m[1])>parseFloat(m[2]))return true}
  return false};
 const others=[...b.matchAll(/\d+(?:\.\d+)?/g)].map(m=>parseFloat(m[0]));
 return [v+1,v-1,v*2,v+5,v+10,v-5].filter(x=>x>0&&x!==v&&others.indexOf(x)<0).map(x=>dec?x.toFixed(dec):String(Math.round(x)))
  .filter(s=>s!==t[0]&&s.length===t[0].length&&(s.split(".")[1]||"").length===dec&&b.indexOf(s)<0&&!/\.0+$/.test(s)&&!bad(s))}
/* Whether a question builds at all must not depend on the dice: try every numeral in the answer
   until one has a usable replacement, and only the replacement value itself stays random. */
function plant(b){const m=[...b.matchAll(/(?<![A-Za-z])\d+(\.\d+)?(?!\s*(st|nd|rd|th)\b)/g)];if(!m.length)return null;
 const cands=shuf(m.slice());let t=null,c=null;
 for(const x of cands){const cc=numCands(b,x);if(cc.length){t=x;c=cc;break}}
 if(!t)return null;
 const ns=c[Math.floor(Math.random()*c.length)];
 return{html:b.slice(0,t.index)+"<mark>"+ns+"</mark>"+b.slice(t.index+t[0].length),was:t[0],now:ns}}
/* Two independent numeral swaps from one answer, so a question with two numbers can be built
   entirely from the answer's own text: same topic, same shape and same length by construction. */
function plant2(b){
 const m=[...b.matchAll(/(?<![A-Za-z])\d+(\.\d+)?(?!\s*(st|nd|rd|th)\b)/g)];
 if(m.length<2)return null;
 const seen={};const out=[];
 for(const t of m){
  if(seen[t[0]])continue;seen[t[0]]=1;
  const c=numCands(b,t);
  if(!c.length)continue;
  const ns=c[Math.floor(Math.random()*c.length)];
  out.push({html:b.slice(0,t.index)+"<mark>"+ns+"</mark>"+b.slice(t.index+t[0].length),was:t[0],now:ns});
  if(out.length===2)break}
 return out.length===2?out:null}
/* The same numeral changed in both halves of a bilingual answer. The Arabic half stays the lecture's
   own Arabic with its own number changed, and the two halves still agree, so the option never
   contradicts itself inside one line. Only a numeral that appears exactly once in each half is
   touched, so the pairing is never a guess. */
function plantB(b){
 const parts=String(b).split(" / ");
 if(parts.length<2)return null;
 const ar=/[\u0600-\u06FF]/;
 let ei=-1,ai=-1;
 for(let i=0;i<parts.length;i++){const isAr=ar.test(parts[i]);if(isAr&&ai<0)ai=i;if(!isAr&&ei<0)ei=i}
 /* A card can carry a second half that is the same language (a bilingual line with no Arabic in it);
    the rule that keeps the two halves in step is the numeral appearing once in each half, not the script. */
 if(ei<0){ei=0}
 if(ai<0){ai=parts.length>1?1:0}
 if(ei===ai)return null;
 const re=/(?<![A-Za-z])\d+(\.\d+)?(?!\s*(st|nd|rd|th)\b)/g;
 const en=[...parts[ei].matchAll(re)];
 const out=[];
 for(const t of en){
  if(parts[ei].split(t[0]).length!==2)continue;
  const esc=t[0].replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
  const arRe=new RegExp("(?<![0-9.])"+esc+"(?![0-9])");
  if(parts[ai].split(t[0]).length!==2||!arRe.test(parts[ai]))continue;
  const c=numCands(b,t);
  if(!c.length)continue;
  const ns=c[Math.floor(Math.random()*c.length)];
  const nh=parts.slice();
  nh[ei]=parts[ei].replace(t[0],"<mark>"+ns+"</mark>");
  nh[ai]=parts[ai].replace(t[0],"<mark>"+ns+"</mark>");
  out.push({html:nh.join(" / "),was:t[0],now:ns});
  if(out.length===2)break}
 return out.length?out:null}
window.labErr=function(sj){const cards=[];lecsOf(sj).forEach(l=>DATA[l].flash.forEach((c,i)=>{if(/\d/.test(c.b)&&c.b.length<260)cards.push({lid:l,f:c.f,b:c.b})}));
 const pick=shuf(cards).slice(0,10).map((c,i)=>{const pl=i%2===0?plant(c.b):null;const p=shuf([1,0]);return{c:c,pl:pl}});
 const items=shuf(pick.map((o,i)=>(i%2===0&&!o.pl)?{c:o.c,pl:null}:o));
 ER={sj:sj,it:items,k:0,score:0,ans:null,done:false};goLabTo("lab2:err")};
function errView(){
 if(!ER)return `<div class="card center">اختار مادة.</div>`;
 if(ER.done&&ER.lid)return `<div class="card center"><div class="score-big">${ER.score}/${ER.it.length}</div><p><b>${ER.score===ER.it.length?"عينك ما بتفوتهاش حاجة 🕵️":ER.score>=7?"عين حلوة 👌":"محتاج تركّز أكتر في الأرقام 💪"}</b></p><p class="small" dir="rtl">الأخطاء المزروعة أرقام متغيرة بس في معلومات من المحاضرة دي.</p><button class="btn" onclick="labLecErrNew()">كمان مرة</button></div>`;
 if(ER.done)return `<div class="card center"><div class="score-big">${ER.score}/${ER.it.length}</div><p><b>${ER.score===ER.it.length?"عينك ما بتفوتهاش حاجة 🕵️":ER.score>=7?"عين حلوة 👌":"محتاج تركّز أكتر في الأرقام 💪"}</b></p><p class="small" dir="rtl">الأخطاء المزروعة هنا أرقام متغيرة بس (التطبيق بيبدّل رقم في معلومة من المحاضرة)، فدي بتدرّبك على حفظ الأرقام.</p><button class="btn" onclick="labErr('${ER.sj}')">كمان مرة</button><button class="btn ghost" onclick="goLab()">رجوع للمعمل</button></div>`;
 const o=ER.it[ER.k];
 let h=`<div class="card">${ER.ans!==null?`<div class="docface solo">${ER.face||MOOD[3]}</div>`:""}<div class="ltop"><b><img class="mistakefelt" src="data:image/webp;base64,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" alt=""> امسك الغلطة${ER.lid?"":" · "+SUBJECTS[ER.sj].short}</b><span class="small">${ER.k+1}/${ER.it.length}</span></div><div class="small">${ER.lid?"":DATA[o.c.lid].lec}</div><div class="q" dir="ltr" style="text-align:left"><b>${o.c.f}</b>: ${ER.ans===null?(o.pl?o.pl.html.replace(/<\/?mark>/g,""):o.c.b):(o.pl?o.pl.html:o.c.b)}</div>`;
 if(ER.ans===null)h+=`<div class="tn2"><button class="btn" onclick="labErrAns(0)">${ic('check')} المعلومة صح</button><button class="btn ghost" onclick="labErrAns(1)">${ic('mistake')} فيها غلط</button></div>`;
 else{const ok=(ER.ans===1)===!!o.pl;h+=`<div class="fb ${ok?"ok":"bad"}" dir="rtl">${ok?"✅ ":"❌ "}<br>${o.pl?"فيها غلطة مزروعة: الرقم اتغير من <b>"+o.pl.was+"</b> إلى <b>"+o.pl.now+"</b>.":"المعلومة دي سليمة ومتغيرتش."}</div><div class="small" dir="rtl" style="margin:6px 0">الأصل من السلايد بيقول: <bdi dir="ltr">${mixEsc(o.c.b)}</bdi></div>`}
 if(ER.ans!==null&&window.__tapAdv){const _e=ER,_k=_e.k;window.__tapAdv.set(function(){try{if(ER!==_e||_e.k!==_k)return;labErrNext()}catch(e){}})}
 return h+`</div>`}
window.labErrAns=function(a){const o=ER.it[ER.k];ER.ans=a;const okk=(a===1)===!!o.pl;ER.say=okk?LG.err("r"):(o.pl?LG.err("m"):LG.err("f"));ER.face=okk?MOOD[3]:MOOD[0];if(okk){ER.score++;addXP(1)}logAct("f",(a===1)===!!o.pl,o.c.lid);render();};
window.labErrNext=function(){ER.k++;ER.ans=null;if(ER.k>=ER.it.length){ER.done=true;if(ER.score===ER.it.length)ach("errPerfect");save()}render();window.scrollTo(0,0)};

/* ===== teach-back BOSS inside every lecture (اشرحها بدماغك) ===== */
let TB=null;
const TB_ANT=[["increases","decreases"],["increase","decrease"],["increased","decreased"],["higher","lower"],["more","less"],["greater","smaller"],["larger","smaller"],["before","after"],["faster","slower"],["thicker","thinner"],["anode","cathode"],["positive","negative"],["inside","outside"],["directly","inversely"],["maximum","minimum"],["longer","shorter"],["high","low"],["lighter","darker"],["upper","lower"]];
function tbSwap(b){for(const p of TB_ANT){for(let d=0;d<2;d++){const a=p[d],z=p[1-d];const re=new RegExp("\\b"+a+"\\b","i");const m=b.match(re);if(m){let r=z;if(m[0][0]===m[0][0].toUpperCase()&&m[0][0]!==m[0][0].toLowerCase())r=r[0].toUpperCase()+r.slice(1);return{html:b.slice(0,m.index)+"<mark>"+r+"</mark>"+b.slice(m.index+m[0].length),was:m[0],now:r}}}}return null}
function tbWords(t){return new Set(t.toLowerCase().replace(/[^a-z0-9 ]/g," ").split(/\s+/).filter(w=>w.length>3))}
function tbSim(a,b){const A=tbWords(a),B=tbWords(b);if(!A.size||!B.size)return 0;let n=0;A.forEach(w=>{if(B.has(w))n++});return n/Math.min(A.size,B.size)}
function tbOk(c){return c.f&&c.f.length<=90&&c.b.length>=14&&c.b.length<=320&&!/slide|corrected|typo|\bnote\b/i.test(c.b)}
function tbSubjPool(sj){const out=[];builtLecs(sj).forEach(l=>DATA[l].flash.forEach(c=>{if(tbOk(c))out.push({lid:l,f:c.f,b:c.b})}));return out}
/* A Boss question must not be answerable by elimination. The Doctor gives four options of the same
   shape; the Boss used to pull a second fact from anywhere in the lecture, so "Function of lysosomes?"
   was offered "Prophase, metaphase, anaphase, telophase." and he could drop it without knowing the
   lecture. Every distractor is now chosen to match the shape of the correct answer, from that
   lecture's own facts first:
     - an answer that is a number or a duration gets another number from that lecture;
     - an answer that is a list or a sequence gets another list or sequence;
     - an answer that is the structure or function of a named thing gets the structure or function of
       another thing in the same lecture.
   If the lecture has nothing of that shape, the same subject's other lectures are used, and the
   report says which questions needed that. Every option is still the lecture's own wording. */
/* Shape of an answer: what the option text itself looks like. Parenthetical labels are ignored, so
   "Scintillator crystal (x-ray->light) + photodiode (light->current)" counts as a two-part list, not a
   chain, and an answer is only a chain when the arrows are the answer's own structure. */
function tbTop(a){return String(a||"").replace(/\([^)]*\)/g," ").replace(/\[[^\]]*\]/g," ")}
/* An answer that says what a thing does: it opens with the action ("Remove fixer and silver complex
   salts"), or the part after a colon or semicolon does ("Boric acid; removes aluminium ions"). */
const TB_ACT=/\b(?:remove[sd]?|removing|clear(s|ed)?|clearing|stop(s|ped)?|stopping|fix(es|ed|ing)?|harden(s|ed)?|neutralis\w*|neutraliz\w*|resist(s|ed)?|prevent(s|ed)?|reduc(e|es|ed|ing)|increas(e|es|ed|ing)|dissolv\w+|kill(s|ed)?|protect(s|ed)?|allow\w*|giv(e|es|ing)|set(s)?|determin\w+|govern\w*|control\w*|shap(e|es|ing)|reject\w*|flatten\w*|lower(s|ed)?|absorb\w*|scatter\w*|stor(e|es|ed|ing)|transport\w*|synthesi[sz]\w*|secret(e|es|ed|ing)|digest\w*|produc(e|es|ed|ing)|convert\w*|block(s|ed)?|bind(s|ing)?|carr(y|ies|ied)|deliver\w*|suppl(y|ies|ied)|maintain\w*|regulat\w+|limit(s|ed)?|measur\w+|record(s|ed)?|display\w*|rotat\w+|spin(s|ning)?|align\w*|repair\w*|transform\w*|lack(s|ed)?|caus(e|es|ed|ing)|result(s|ed)?|depend\w*|vari(es|ed|ation)|creat(e|es|ed|ing)|form(s|ed|ing)?|join(s|ed)?|enter(s|ed)?|leav(e|es|ing)|travel\w*|pass(es|ed)?|flow(s|ed)?|emerg(e|es|ed))/
function tbFuncAns(a){const t=String(a||""),w=t.split(/[\s,.;:]/)[0]||"";
 if(w&&TB_ACT.test(w))return true;
 const p=t.split(/[;:]/);
 for(let i=1;i<p.length;i++)if(TB_ACT.test(p[i]))return true;
 return false}
/* Shape of an answer: what the option text itself looks like. Parenthetical labels are ignored, so
   "Scintillator crystal (x-ray->light) + photodiode (light->current)" is a two-part list rather than a
   chain, and an answer is only a chain when the arrows are the answer's own structure. */
function tbShape(c){
 const a=tbTop(c.b),f=String(c.f||"");
 const hasNum=/\d/.test(a.replace(/[A-Za-z]+\d+[A-Za-z0-9]*/g," ").replace(/\b\d+(st|nd|rd|th)\b/gi," "));
 const commas=(a.match(/,/g)||[]).length;
 const plus=/[A-Za-z]{3,}[^+]{0,60}\+[^+]{0,60}[A-Za-z]{3,}/.test(a);
 const list=commas>=2||(commas>=1&&/\band\b/i.test(a))||plus;
 const ordered=/\b(order|sequence|steps?|stages?|phases?|chain|levels?|cycle)\b/i.test(f);
 if(/^who\b/i.test(f))return "who";
 if(a.indexOf("\u2192")>=0)return "seq";
 if(list&&ordered)return "seq";
 if(list)return hasNum?"numlist":"list";
 if(hasNum)return "num";
 const fn=/^(function|role|purpose)\b|functions? of|purpose of|role of/i.test(f)
   ||(/^what does\b/i.test(f)&&/\b(synthesi[sz]e[sd]?|produce[sd]?|secrete[sd]?|absorb[sd]?|transport[sd]?|regulate[sd]?|control[sd]?|determine[sd]?|govern[sd]?|measure[sd]?|record[sd]?|display[sd]?|store[sd]?|release[sd]?|digest[sd]?|filter[sd]?|remove[sd]?|clear[sd]?|fix(es)?|harden[sd]?|do)\b/i.test(f));
 if(fn||tbFuncAns(a))return "func";
 if(/^[^.;:]{1,70}\.?$/.test(a)&&a.split(/\s+/).length<=8)return "term";
 return "desc";
}
/* What the question asks for. Used to pair a purpose question with the purpose of another thing, a who
   question with another who answer, and so on. */
function tbQK(f){
 f=String(f||"");
 if(/^who\b/i.test(f))return "who";
 if(/^when\b|^how long\b|\bwhat year\b/i.test(f))return "when";
 if(/^where\b/i.test(f))return "where";
 if(/^why\b/i.test(f))return "why";
 if(/^(function|role|purpose)\b|functions? of|purpose of|role of/i.test(f))return "func";
 if(/difference|versus|\bvs\b/i.test(f))return "cmp";
 if(/\bhow (many|much|strong|fast|large|big|long|often)\b|percent|%/i.test(f))return "amount";
 if(/\b(order|sequence|steps?|stages?|phases?|chain|levels?|cycle)\b/i.test(f))return "steps";
 if(/^name\b|^list\b|^the \w+|^which\b|^what are\b/i.test(f))return "listq";
 return "what";
}
/* The form of an answer inside its own family: a sentence that reads like a definition, or a bare
   label. A definition question prefers another sentence, so "Define radiobiology" is never answered by
   a two-word substance name. */
const TB_FORMV=/\b(?:is|are|was|were|has|have|contain\w*|caus\w*|giv\w*|mak\w*|us\w*|remov\w*|clear\w*|stop\w*|fix\w*|harden\w*|neutralis\w*|neutraliz\w*|resist\w*|prevent\w*|reduc\w*|increas\w*|dissolv\w*|kill\w*|protect\w*|allow\w*|set\w*|determin\w*|govern\w*|control\w*|shap\w*|reject\w*|flatten\w*|lower\w*|absorb\w*|scatter\w*|stor\w*|transport\w*|synthesi\w*|secret\w*|digest\w*|produc\w*|convert\w*|block\w*|bind\w*|carr\w*|deliver\w*|suppl\w*|maintain\w*|regulat\w*|limit\w*|measur\w*|record\w*|display\w*|rotat\w*|spin\w*|align\w*|repair\w*|transform\w*|lack\w*)\b/i;
function tbForm(s){const t=String(s||"");if(/[:;]/.test(t))return "clause";if(t.split(/\s+/).length>=6)return "clause";if(TB_FORMV.test(t))return "clause";return "label"}
/* Two multi-part answers are only interchangeable when they are about the same thing: a list of the
   limits of projection radiography cannot be answered by a list of CT features. Relatedness is the same
   kind of enumeration (order, type, factor, limit, value, part, use, formula, symptom) or a shared
   content word between the two questions. */
function tbEKind(f){
 const s=String(f||"").toLowerCase();
 if(/\b(order|stages?|phases?|sequence|steps?|chain|levels?|cycle)\b/.test(s))return "order";
 if(/\b(types?|kinds?|groups?|classes?|categor\w+)\b/.test(s))return "type";
 if(/\b(factors?)\b/.test(s))return "factor";
 if(/\b(limits?|limitations?|drawbacks?|disadvantages?)\b/.test(s))return "limit";
 if(/\b(values?|numbers?|ranges?|readings?)\b/.test(s))return "value";
 if(/\b(components?|parts?|subsystems?|units?|elements?)\b/.test(s))return "part";
 if(/\b(advantages?|benefits?)\b/.test(s))return "pro";
 if(/\b(uses?|applications?|roles?|purposes?)\b/.test(s))return "use";
 if(/\b(formula|equation)\b/.test(s))return "formula";
 if(/\b(symptoms?|signs?)\b/.test(s))return "symptom";
 return "";
}
const TB_TSTOP={the:1,a:1,an:1,of:1,in:1,on:1,at:1,to:1,for:1,from:1,by:1,with:1,and:1,or:1,is:1,are:1,was:1,were:1,what:1,which:1,who:1,why:1,how:1,when:1,where:1,that:1,this:1,these:1,those:1,its:1,their:1,does:1,do:1,name:1,list:1,main:1,most:1,give:1,gives:1,
 one:1,two:1,three:1,four:1,five:1,six:1,seven:1,eight:1,nine:1,ten:1,first:1,second:1,third:1,fourth:1,fifth:1,sixth:1,seventh:1,eighth:1,ninth:1,tenth:1,many:1,much:1,often:1,long:1,large:1,small:1,
 values:1,value:1,numbers:1,number:1,types:1,type:1,kinds:1,kind:1,groups:1,group:1,classes:1,class:1,factors:1,factor:1,limits:1,limit:1,limitations:1,limitation:1,components:1,component:1,parts:1,part:1,subsystems:1,subsystem:1,units:1,unit:1,elements:1,element:1,uses:1,use:1,applications:1,application:1,roles:1,role:1,purposes:1,purpose:1,functions:1,function:1,advantages:1,advantage:1,benefits:1,benefit:1,symptoms:1,symptom:1,signs:1,sign:1,stages:1,stage:1,steps:1,step:1,levels:1,level:1,phases:1,phase:1,order:1,sequence:1,chain:1,cycle:1,primary:1,basic:1,general:1,total:1,correct:1,true:1,term:1,terms:1,mean:1,means:1,stand:1,stands:1,abbreviation:1};
/* Words that are shared by everything and therefore say nothing about what a card is about: units,
   comparatives and directions, and the vocabulary every lecture in the app uses. A card that only
   matches on "above" or "dose" is not related to the question, it merely contains the same filler. */
const TB_GEN={dose:1,doses:1,radiation:1,patient:1,patients:1,film:1,films:1,energy:1,time:1,times:1,number:1,numbers:1,type:1,types:1,value:1,values:1,increase:1,increases:1,increased:1,decrease:1,decreases:1,decreased:1,above:1,below:1,higher:1,lower:1,greater:1,less:1,more:1,than:1,about:1,approximately:1,usually:1,typically:1,used:1,uses:1,using:1,with:1,without:1,between:1,after:1,before:1,during:1,other:1,each:1,some:1,only:1,also:1,made:1,makes:1,make:1,there:1,then:1,when:1,where:1,which:1,while:1,small:1,large:1,long:1,short:1,high:1,low:1,first:1,second:1,third:1};
function tbTopicWords(f){const out={};String(f||"").toLowerCase().replace(/[^a-z0-9 ]/g," ").split(/\s+/).forEach(function(w){if(w.length>3&&!TB_TSTOP[w]&&!TB_GEN[w]&&!/^\d+$/.test(w))out[w]=1});return out}
function tbRelated(a,b){
 const ka=tbEKind(a),kb=tbEKind(b);
 if(ka&&kb&&ka===kb)return true;
 const A=tbTopicWords(a),B=tbTopicWords(b);
 for(const w in A)if(B[w])return true;
 return false}
/* What a text answer is, beyond being prose: a name or an expansion ("CAT - Computerized Axial
   Tomography"), a meaning broken into parts ("Tomo = slice"), a mechanism ("Digitizes the detector
   signals"), or a full definition. A naming question must not be answered by a mechanism. */
function tbTextKind(b){
 const t=String(b||"").trim();
 if(/^[A-Za-z][A-Za-z ]{0,26}\s[-–=]\s/.test(t))return "meaning";
 const w=t.split(/\s+/);
 if(/^[A-Za-z]+(s|es|ed|ing)$/.test(w[0]||"")&&w.length>=4)return "mechanism";
 if(TB_FORMV.test(w[0]||""))return "mechanism";
 if(w.length<=5)return "name";
 return "definition";
}
function tbFamily(s){return (s==="num"||s==="numlist")?"num":((s==="list"||s==="seq")?"list":"text")}
/* Distractor order, cheapest first: the lecture's own answer of the same shape (and the same kind of
   question) beats the same shape from the subject's other lectures, which beats the lecture's own
   answer of the same shape family, and only then the lecture's other answers. Cross-lecture picks stay
   on the closest topic, and within a tier the least similar answer comes first so the right option is
   not given away. */
/* A borrowed option may come from another lecture only when the two lectures are about the same
   thing: their own titles have to share a content word, and the borrowed answer has to share one
   with the answer it is standing in for: two lectures on different anatomy share nothing, which is
   how a cardiac oblique ended up beside an OM view. */
const TB_LTOP={};
function tbLecWords(lid){
 if(TB_LTOP[lid])return TB_LTOP[lid];
 const d=(typeof DATA!=="undefined"&&DATA[lid])||{};
 const t=[d.lec||""];
 (d.sections||[]).forEach(function(s){t.push(s.title_en||"")});
 TB_LTOP[lid]=tbTopicWords(t.join(" "));
 return TB_LTOP[lid]}
function tbLecShare(a,b){const A=tbLecWords(a),B=tbLecWords(b);for(const w in A)if(B[w])return true;return false}
function tbCands(c,pool,shape){
 const qk=tbQK(c.f),fam=tbFamily(shape);
 const sc=function(o){return tbSim(o.b,c.b)};
 const fs=function(o){return tbSim(o.f,c.f)};
 const arr=pool.filter(function(o){return o.f!==c.f&&o.b!==c.b}).filter(function(o){return sc(o)<0.6})
  /* A candidate far from the answer's length is refused outright: within five characters is always
     fine, and beyond that only up to a proportional cap (a 14-character answer may not take a
     74-character option). A borrowed line that different in size gives the answer away on sight. */
  .filter(function(o){const L=String(o.b).length,A=String(c.b).length;return Math.abs(L-A)<=5||(L<=A*1.6&&L>=A*0.6)})
  .map(function(o){const osh=tbShape(o);let s=0;
    if(osh!==shape){s+=4;if(tbFamily(osh)!==fam)s+=3}
    if(tbQK(o.f)!==qk)s+=1;
    if(tbForm(o.b)!==tbForm(c.b))s+=1;
    if(o.lid!==c.lid)s+=2;
    return {o:o,s:s,a:sc(o),t:fs(o),l:Math.abs(String(o.b).length-String(c.b).length)}});
 /* Hard rule: an option may never differ in kind-family from the answer (a number where the answer
    is a description, a list where the answer is a sentence). If the subject has nothing of the same
    family, the question gets fewer options or is dropped rather than padded. */
 const famOk=arr.filter(function(x){return tbFamily(tbShape(x.o))===fam});
 /* Every option must be about the same thing as the question: a number about a photon is not an
    option for a proton mass, a list of decay types is not an option for a list of CT subsystems. If
    nothing related is left, the question gets no option from the pool and is dropped. */
 const relOk=famOk.filter(function(x){
  /* Cross-lecture borrowing is the tier that can produce a plainly wrong option, so it gets the
     strict gate: same lecture topic and a shared content word in the answers themselves. */
  if(x.o.lid!==c.lid)return tbLecShare(c.lid,x.o.lid)&&tbRelated(c.b,x.o.b);
  if(tbRelated(c.f,x.o.f))return true;
  /* Prose from the same lecture on the same kind of question stays usable: it is the same lecture's
     own wording and asks for the same kind of answer. Multi-part shapes never take this route. */
  if(fam!=="text"||x.o.lid!==c.lid||tbQK(x.o.f)!==tbQK(c.f)||tbTextKind(x.o.b)!==tbTextKind(c.b))return false;
  /* ...and it must still be about the same thing as this question. A prose card about beta range is
     not an option for a question about cancer risk, however alike the two answers look. */
  return tbRelated(c.f+" "+c.b,x.o.f+" "+x.o.b);});
 if(!relOk.length)return [];
 const formOk=relOk.filter(function(x){return tbForm(x.o.b)===tbForm(c.b)});
 const pick=(tbForm(c.b)==="clause"&&formOk.length)?formOk:relOk;
 /* Between candidates that are equally close in shape and kind, the one whose answer is nearest in
    length wins: a 25-character answer must not be offered a 100-character option while a 30-character
    one is available. Length only reorders; it never removes a candidate, so build counts do not move. */
 pick.sort(function(x,y){if(x.s!==y.s)return x.s-y.s;if(x.l!==y.l)return x.l-y.l;if(x.t!==y.t)return y.t-x.t;return x.a-y.a});
 return pick.map(function(x){return x.o});
}
function tbMake(c,pool){
 const shape=tbShape(c),wrongs=[];
 const addW=function(w){if(w&&wrongs.length<2)wrongs.push(w)};
 const cur=(window.__BOSSDEF||{})[tbKey(c.lid,c)];
 if(cur&&cur.w){
  cur.w.forEach(function(g){addW({html:g.t,k:"def",was:g.was,now:g.now})});
 }
 {
  /* A bilingual answer cannot be edited safely: a swap applied to the English half leaves the Arabic
     half saying the old thing, so the option contradicts itself inside one line. Those cards build
     only from a curated entry, where both halves are authored together. */
  const bil=/[\u0600-\u06FF]/.test(c.b);
  const twoP=(!bil)?plant2(c.b):null;
  if(twoP){twoP.forEach(function(pl){addW({html:pl.html,k:"num",was:pl.was,now:pl.now})})}
  const tryP=(!bil&&!twoP&&/\d/.test(c.b))?plant(c.b):null;
  if(tryP)addW({html:tryP.html,k:"num",was:tryP.was,now:tryP.now});
  const bp=bil?plantB(c.b):null;
  if(bp)bp.forEach(function(pl){addW({html:pl.html,k:"num",was:pl.was,now:pl.now})});
  const sw=bil?null:tbSwap(c.b);if(sw)addW({html:sw.html,k:"word",was:sw.was,now:sw.now});
 }
 const cands=tbCands(c,pool,shape);
 let bi=0;
 while(wrongs.length<2&&bi<cands.length){const o=cands[bi++];addW({html:o.b,k:"other",of:o.f,ol:o.lid,osh:tbShape(o)})}
 if(wrongs.length<2)return null;
 const opts=wrongs.slice(0,2).map(function(w){
  if(w.k!=="other")return {html:w.html,ok:false,w:w,sh:shape};
  return {html:w.html,ok:false,w:w,sh:w.osh};
 });
 /* A question shows all three options with the same number of halves or none of them: an answer that
    is the only bilingual line in the round gives itself away without any knowledge. When the wrong
    options cannot all be built in both languages, every line drops to its English half and the full
    bilingual text stays in the explanation after he answers. */
 const ar=/[\u0600-\u06FF]/;
 const all=[{html:c.b,ok:true,sh:shape}].concat(opts);
 const halves=all.filter(function(o){return ar.test(String(o.html))}).length;
 if(halves>0&&halves<all.length){
  const cut=function(h){const t=String(h);return t.indexOf(" / ")>=0?t.split(" / ")[0]:t};
  /* Keep the full line on the option so the answer can be shown complete once it is revealed. */
  all.forEach(function(o){o.full=String(o.html);o.html=cut(o.html)});
 }
 /* Serve-time guard. A question whose answer is uniquely the longest or the shortest line by more than
    five characters gives itself away before he reads it, so the round does not ask it. The card stays in
    the data - this refuses to serve it, it does not delete anything - and a rebuilt card stops tripping
    the guard without any further change here. */
 const plain=function(h){const t=String(h).replace(/<\/?mark>/g,"");return (t.indexOf(" / ")>=0?t.split(" / ")[0]:t).trim()};
 const lens=all.map(function(o){return plain(o.html).length});
 const rest=lens.slice(1);
 const mn=Math.min.apply(null,lens),mx=Math.max.apply(null,lens);
 const uniqMin=lens[0]===mn&&rest.every(function(x){return x>mn});
 const uniqMax=lens[0]===mx&&rest.every(function(x){return x<mx});
 if((uniqMin&&Math.min.apply(null,rest)-mn>5)||(uniqMax&&mx-Math.max.apply(null,rest)>5))return null;
 return{c:c,shape:shape,opts:shuf(all)}}
const TB_N=8,TB_NEED=100,TB_OPEN=85,TB_MIN=6;
function tbNeed(n){let k=n;while(Math.round(k*100/n)>=TB_NEED&&k>0)k--;return k+1}
/* The Boss remembers. Every concept he got wrong in a Boss round weighs more next time, and a concept he
   has now got right twice in a row mostly steps aside, so the round differs each attempt instead of
   repeating. Concepts whose lecture questions he keeps missing get extra weight too (the Doctor's
   mistake record, matched to the flash card whose wording is closest). */
function tbKey(lid,c){return lid+"|"+c.f}
function tbW(lid,pool){
 const z=tbZ(),bw=z.tbw||{},okz=z.tbok||{},srs=(S.lab&&S.lab.srs)||{};
 const missed=[];
 Object.keys(srs).forEach(function(k){
  const p=k.split("|");if(p[0]!==lid||p[1]!=="q")return;
  const e=srs[k];if(!e||!(e.w>0))return;
  const q=DATA[lid].quiz[+p[2]];if(!q)return;
  missed.push({t:q.q+" "+(q.o&&q.o[q.a]!=null?q.o[q.a]:"")+" "+(q.w||""),w:Math.min(3,e.w)});
 });
 const top=missed.length?Math.max.apply(null,missed.map(function(m){return m.w})):0;
 return pool.filter(function(c){return c.lid===lid}).map(function(c){
  const k=tbKey(lid,c);let w=1+3*(bw[k]||0);
  if(missed.length){let best=0;missed.forEach(function(m){const sm=tbSim(m.t,c.f+" "+c.b);if(sm>best)best=sm});if(best>=.25)w+=2*top*best}
  if((okz[k]||0)>=2)w*=.3;
  return {c:c,w:w};
 });
}
function tbPickW(list,n){const pool=list.slice(),out=[];
 while(out.length<n&&pool.length){let tot=0;pool.forEach(function(x){tot+=x.w});let r=Math.random()*tot,i=0;
  for(;i<pool.length-1;i++){r-=pool[i].w;if(r<=0)break}
  out.push(pool[i].c);pool.splice(i,1)}
 return out}
/* Which of a lecture's own cards can actually build a Boss question, memoised per lecture so the
   lab card and the round builder never pay for it twice. */
function tbBdv(){let n=0;const d=window.__BOSSDEF||{};for(const k in d)n++;return n}
function tbBuildable(lid,pool){
 const key=lid+"|"+tbBdv();
 tbBuildable.m=tbBuildable.m||{};
 if(tbBuildable.m[key])return tbBuildable.m[key];
 const out=pool.filter(function(c){return c.lid===lid&&tbMake(c,pool)});
 tbBuildable.m[key]=out;return out}
/* A round must open with at least TB_MIN questions, and every question in it is one of the lecture's
   own cards: a Boss round never borrows a question from another lecture, however short that leaves
   the round. */
window.labTbBoss=function(lid){if((window.__lecBest?window.__lecBest(lid):(st(lid).quizBest||0))<TB_OPEN)return;const sj=lid.replace(/\d+$/,"");const pool=tbSubjPool(sj);
 const mine=tbBuildable(lid,pool).slice();
 const picked=tbPickW(mine.map(function(c){return {c:c,w:1}}),qCount(lid,"boss",mine.length)).map(function(c){return c});
 const items=picked.map(c=>tbMake(c,pool)).filter(Boolean);
 const _bp=balPos(items.length,3);items.forEach(function(it,k){const ci=it.opts.findIndex(function(o){return o.ok});
  const want=_bp[k]%it.opts.length;if(ci>=0&&ci!==want){const t=it.opts[want];it.opts[want]=it.opts[ci];it.opts[ci]=t}});
 TB={boss:1,lid:lid,it:items,k:0,score:0,ans:null,done:false,short:items.length<Math.min(TB_MIN,qCount(lid,"boss",mine.length))};render();window.scrollTo(0,0)};
function tbZ(){const z=Z2();if(!z.tbp)z.tbp={};if(!z.tbg)z.tbg={};return z}
function tbAct(l){const s=st(l);return !!(s.quizAtt>0||(s.read&&s.read.length)||Object.keys(s.flash||{}).length||Object.keys(s.recall||{}).length)}
/* The one-time Boss reset, made safe.

   What it was: on the first device load it emptied the Boss map and set every lecture's quizBest to
   0 (keeping a copy in quizBestOld), and it kept no copy of the map it deleted. Every "finished"
   reading came from quizBest, so a phone that ran it lost the number behind its own progress, and
   there was no second run to blame it on.

   What it is now: versioned, backed up before it touches anything, idempotent, and it no longer
   zeroes a score at all. The Boss map is what the rebuilt Boss invalidated, so the map is what
   resets; a score he earned is not the migration's to delete. A device that already ran the old
   version has rst1 set: it is marked current and nothing is touched again. A device that has never
   run it gets the Boss reset, with the old map kept in tbpOld. Either way the backup it writes first
   holds the scores and maps exactly as they were, so a migration can never again be the only copy. */
const TB_MIG_V=2;
function tbMig(){const z=tbZ();
 if((z.migV||0)>=TB_MIG_V)return;
 const bak={v:TB_MIG_V,at:new Date().toISOString(),tbp:z.tbp||{},tbg:z.tbg||{},scores:{}};
 Object.keys(S).forEach(function(k){const o=S[k];if(o&&typeof o==="object"&&typeof o.quizBest==="number")bak.scores[k]={quizBest:o.quizBest,quizBestOld:o.quizBestOld,quizAtt:o.quizAtt||0}});
 try{z.migBak=z.migBak||[];z.migBak.push(bak);if(z.migBak.length>3)z.migBak=z.migBak.slice(-3)}catch(e){}
 if(!z.rst1){z.tbpOld=z.tbp||{};z.tbg={};z.tbp={};z.rst1=1;z.rst2=1}
 else if(!z.rst2){z.tbpOld=z.tbp||{};z.tbp={};z.rst2=1}
 z.migV=TB_MIG_V;save()}
/* A Boss pass is a recorded fact: the live map, or the map the migration set aside. */
window.__bossOK=function(l){tbMig();const z=tbZ();return !!(z.tbp[l]||(z.tbpOld&&z.tbpOld[l]))};
/* The best score a lecture actually has, from what the store still holds. The migration that zeroed
   quizBest kept the old best in quizBestOld, so a lecture he passed before it is still evidence. */
window.__lecBest=function(l){try{const s=st(l);return Math.max(s.quizBest||0,s.quizBestOld||0)}catch(e){return 0}};
try{tbMig()}catch(e){}
window.labLecTb=function(lid){
 if(TB&&TB.boss&&TB.lid===lid)return tbView();
 const z=tbZ();const bp=window.__bossOK(lid);const s=st(lid),q=window.__lecBest?window.__lecBest(lid):(s.quizBest||0),got=bp,old=!bp&&(s.quizBestOld||0)>=TB_OPEN;
 const forgot=Object.keys(z.tbw||{}).filter(k=>k.split("|")[0]===lid&&z.tbw[k]>0).length;
 const L=builtLecs(lid.replace(/\d+$/,"")),nx=L[L.indexOf(lid)+1];
 const _pool=tbSubjPool(lid.replace(/\d+$/,""));
 const n=qCount(lid,"boss",tbBuildable(lid,_pool).length);
 const nb=tbBuildable(lid,_pool).length;
 if(nb<3)return `<div class="card center" dir="rtl"><div style="font-size:48px">👹</div><h3 style="margin:6px 0">البوس: اشرحها بدماغك</h3>
 <div class="fb bad" dir="rtl">البوس مش جاهز للمحاضرة دي: مافيش غير ${nb} سؤال ممكن يتبني من غير شرح غلط. مش هنفتح جولة ناقصة.</div></div>`;
 return `<div class="card center" dir="rtl"><div style="font-size:48px">👹</div><h3 style="margin:6px 0">البوس: اشرحها بدماغك</h3>
 <p class="small">${n} مفاهيم من المحاضرة دي. كل مفهوم تحته 3 شروحات: واحد صح من السلايد والتانيين فيهم غلطة صغيرة (رقم أو كلمة اتغيّرت، أو شرح مصطلح شبهه). اختار الصح. محتاج <b>${tbNeed(n)} من ${n}</b> (${TB_NEED}%).</p>
 <p class="small">${nx?"البوس بيتفتح بعد ما تعدّي امتحان الدكتور "+TB_OPEN+"%، وبعدها لازم تعدّيه بالدرجة الكاملة ("+TB_NEED+"%، يعني كل الأسئلة صح) علشان المحاضرة اللي بعدها تتفتح.":"محاضرة أخيرة في المادة: بعد الدكتور 85% عدّيه بالدرجة الكاملة عشان تتحسب مكتملة."}</p>
 ${forgot?`<p class="small">🧠 البوس فاكر ${forgot} مفهوم غلطت فيهم قبل كده، وهيرجعهملك الأول.</p>`:""}
 <p><b>${got?"✅ عدّيت البوس":old?"✅ البوس محسوب (كنت مخلّص المحاضرة قبل التحديث)":"❌ لسّا ما عدّيتوش"}</b> · امتحان الدكتور: <b>${q}%</b></p>
 ${q<TB_OPEN?`<div class="fb bad" dir="rtl">${ic("lock")} عدّي الدكتور ${TB_OPEN}% الأول (دلوقتي ${q}%) وبعدها البوس يتفتح.</div><button class="btn" disabled style="opacity:.5">ابدأ البوس 👹 (مقفول)</button>`:(old&&!got?"":`<button class="btn" onclick="labTbBoss('${lid}')">${got?"العب تاني":"ابدأ البوس 👹"}</button>`)}</div>`};
function tbView(){
 if(!TB||!TB.it.length)return `<div class="card center" dir="rtl">مافيش شروحات كفاية في المحاضرة دي.</div>`;
 if(TB.done){const n=TB.it.length,p=Math.round(TB.score*100/n),pass=p>=TB_NEED,L=builtLecs(TB.lid.replace(/\d+$/,"")),nx=L[L.indexOf(TB.lid)+1];
  const qOk=(st(TB.lid).quizBest||0)>=85;
  return `<div class="card center" dir="rtl"><div style="font-size:54px">${pass?"🏆":"👹"}</div><div class="score-big">${TB.score}/${n}</div><p><b>${p}%</b></p><p>${pass?"قتلت البوس! 🎉":"البوس كسبك المرة دي. المطلوب "+tbNeed(n)+" من "+n+". جرّب تاني بأسئلة جديدة."}</p>
  ${pass?(nx?(qOk?`<p class="small">🔓 المحاضرة اللي بعدها اتفتحت.</p>`:`<p class="small">لسّا محتاج امتحان الدكتور ${TB_NEED}% عشان المحاضرة اللي بعدها تتفتح.</p>`):""):""}
  <button class="btn" onclick="labTbBoss('${TB.lid}')">جرّب تاني 👹</button><button class="btn ghost" onclick="TB=null;setTab('learn')">رجوع للمحاضرة</button></div>`}
 const o=TB.it[TB.k];
 let h=`<div class="card bosscard${TB.ans!==null?" tbadv":""}"${TB.ans!==null?` onclick="labTbNext()"`:""}><div class="ltop"><b>${ic('boss')} البوس</b><span class="small">${TB.k+1}/${TB.it.length}</span></div><div class="q" dir="ltr" style="text-align:left"><b>${o.c.f}</b></div><p class="small" dir="rtl">أنهي شرح من التلاتة هو الصح؟</p>`;
 o.opts.forEach((p,i)=>{if(TB.ans!==null&&!p.ok&&i!==TB.ans)return;/* answered: the untouched options leave the screen */let cls="btn ghost";if(TB.ans!==null){if(p.ok)cls="btn tb-ok";else if(i===TB.ans)cls="btn tb-bad"}
  h+=`<button class="${cls} tb-opt" dir="ltr" ${TB.ans!==null?"disabled":""} onclick="labTbAns(${i})">${TB.ans===null?p.html.replace(/<\/?mark>/g,""):p.html}</button>`;
  /* The revealed answer keeps its full bilingual line: neutral colour, and direction from its own
     first strong character so the Arabic half lays out on the correct edge. */
  if(TB.ans!==null&&p.ok)h+=`<div class="small tb-full" dir="rtl">الخلاصة: ده الشرح الصح، واحفظ المصطلح بصيغته الإنجليزية زي ما هييجي في الامتحان.${p.full&&p.full!==p.html?` <bdi dir="ltr">${esc(p.full)}</bdi>`:""}</div>`;
  if(TB.ans!==null&&!p.ok&&i===TB.ans){const w=p.w;const iso=x=>`<bdi dir="ltr"><b>${esc(x)}</b></bdi>`;h+=`<div class="small tb-why" dir="rtl">${w.k==="other"?"ده شرح "+iso(w.of)+" مش شرح "+iso(o.c.f)+"، فالمصطلح نفسه مختلف.":(w.k==="num"?"الرقم اتبدّل، كان "+iso(w.was)+" وبقى "+iso(w.now)+"، فالقيمة بقت غلط.":"الكلمة اتبدّلت، كانت "+iso(w.was)+" وبقت "+iso(w.now)+"، وده بيقلب المعنى.")}</div>`}});
 if(TB.ans!==null){const ok=o.opts[TB.ans].ok;h+=``}
 return h+`</div>`}
/* One clock lives on the Boss, deliberately different from the Doctor's: a right answer moves on by
   itself after ten seconds, a wrong one waits for his press. It is cancelled the moment the card
   under it is gone, so leaving the screen first can never fire it, and arming again cancels the
   previous one so nothing fires twice. The pass screen carries no clock at all: it waits for him,
   with the same two buttons the fail screen has. */
var tbNextT=null;
function tbNextCancel(){if(tbNextT){clearTimeout(tbNextT.to);clearInterval(tbNextT.iv);tbNextT=null}}
window.tbNextCancel=tbNextCancel;
function tbAutoNext(){
 tbNextCancel();var left=10;
 /* the ten seconds run unseen: nothing counts down on the card any more, the card just moves on */
 tbNextT={to:setTimeout(function(){tbNextCancel();try{const it=TB&&TB.it&&TB.it[TB.k];if(it&&TB.ans!==null&&it.opts[TB.ans]&&it.opts[TB.ans].ok)labTbNext()}catch(e){}},10000)}}
window.labTbAns=function(i){if(!TB||TB.ans!==null)return;const o=TB.it[TB.k];TB.ans=i;const ok=o.opts[i].ok;const z=tbZ(),k=tbKey(o.c.lid,o.c);z.tbok=z.tbok||{};if(ok){TB.score++;addXP(1);z.tbok[k]=(z.tbok[k]||0)+1}else{z.tbw=z.tbw||{};z.tbw[k]=(z.tbw[k]||0)+1;z.tbok[k]=0}save();logAct("f",ok,o.c.lid);render();if(ok)tbAutoNext();else tbNextCancel()};
window.labTbNext=function(){tbNextCancel();TB.k++;TB.ans=null;if(TB.k>=TB.it.length){TB.done=true;const p=Math.round(TB.score*100/TB.it.length);if(p>=TB_NEED){const z=tbZ();z.tbp[TB.lid]=1;ach("tbBoss");if(p===100)ach("tbPerfect")}save()}render();window.scrollTo(0,0)};
window.__tb={pool:tbSubjPool,make:tbMake,st:function(){return TB}};
var _stTB=setTab;setTab=function(t){if(t!=="tb"&&TB&&TB.boss){tbNextCancel();TB=null}_stTB(t)};
/* ===== offline (#19) ===== */
const ASSETS=["./","index.html","manifest.webmanifest","felt-light.png","felt-night.png","plush-surface.png","plush-surface2.png","plush-page.png","plush-page2.png","plush-night.png","felt-row-light.png","felt-row-night.png","felt-row-shade.png","felt-dense.png","felt-dense-night.png","wool-surface.png","wool-night.png","felt-day-a.png","felt-day-b.png","felt-night-a.png","felt-night-b.png","figs.js","rival-lines.js","rival-1-34.png","rival-2-34.png","rival-3-34.png","rival-4-34.png","rival-1-42.png","rival-2-42.png","rival-3-42.png","rival-4-42.png","rival-4-102.png","rival-4-126.png","stickers.js","stickers-all-1.js","stickers-all-2.js","icon-192.svg","icon-512.svg","icon-maskable-512.svg","icon-quiz-192.png"];
async function cname(){const ks=await caches.keys();return ks.filter(k=>k.indexOf("my3go")===0)[0]}
window.labOffCheck=async function(){const o=document.getElementById("offres");o.innerHTML="بفحص...";
 try{if(!("caches" in window))throw new Error("المتصفح مش بيدعم التخزين الأوفلاين");const n=await cname();if(!n){o.innerHTML=`<div class="small" class="badink" dir="rtl">لساته مفيش نسخة متخزنة. افتح التطبيق مرة وهو أونلاين وسيبه ثواني، وبعدين افحص تاني.</div>`;return}
  const c=await caches.open(n);let ok=0,miss=[];for(const a of ASSETS){const r=await c.match(a);if(r)ok++;else miss.push(a)}
  let est="";try{const e=await navigator.storage.estimate();est=" · المساحة المستخدمة حوالي "+Math.round(e.usage/1048576*10)/10+" ميجا"}catch(e){}
  let per="";try{if(navigator.storage.persisted)per=(await navigator.storage.persisted())?" · التخزين دائم ✅":" · التخزين مش مثبّت (ممكن المتصفح يمسحه لو المساحة قلّت)"}catch(e){}
  o.innerHTML=`<div class="small" dir="rtl">${ok===ASSETS.length?"✅ كل الملفات ("+ok+"/"+ASSETS.length+") متخزنة. التطبيق هيشتغل من غير نت بكل المحاضرات والصور (الصور جوّه ملف figs.js).":"⚠️ متخزن "+ok+" من "+ASSETS.length+". الناقص: "+miss.join(", ")+". دوس «حدّث» وانت أونلاين."}${est}${per}<br>نسخة الكاش: ${n}</div>`}catch(e){o.innerHTML=`<div class="small" class="badink" dir="rtl">مقدرتش أفحص: ${e.message}</div>`}};
window.labOffRefresh=async function(){const o=document.getElementById("offres");o.innerHTML="بحمّل...";
 try{const n=await cname()||"my3go-manual";const c=await caches.open(n);for(const a of ASSETS){const r=await fetch(new Request(a,{cache:"reload"}));if(r.ok)await c.put(a,r)}
  let p="";try{if(navigator.storage.persist)p=(await navigator.storage.persist())?" وطلبت تخزين دائم وانقبل.":" وطلبت تخزين دائم والمتصفح مارضيش."}catch(e){}
  o.innerHTML=`<div class="small" dir="rtl">✅ اتحدّثت كل الملفات.${p}</div>`;}catch(e){o.innerHTML=`<div class="small" class="badink" dir="rtl">فشل التحميل (محتاج نت): ${e.message}</div>`}};
window.__s2=function(){return{CH:CH,MK:MK,DR:DR,ER:ER,ST:ST}};
/* ===== hub additions + router ===== */
function hub2(){
 let h=`<div class="card lab-doc"><h3 style="margin-top:0">${ic('pill')} الدكتور الغاضب · امتحان شفهي</h3><p class="small" dir="rtl">دكتور عصبي بيسألك أسئلة على قد حجم المادة تسميع من المادة. اكتب إجابتك والدكتور هوّ اللي يصحح (بالكلمات المفتاحية) ويرد عليك بروست، ومزاجه بيتغير حسب أدائك.</p>${subjBtns("labDoc")}</div>`;
 h+=`<div class="card lab-mock"><h3 style="margin-top:0">${ic('pencil')} امتحان تجريبي لكل مادة</h3>${mockOpen()}<p class="small" dir="rtl">امتحان مؤقت من أسئلة المادة بس، وتحليل لكل محاضرة في الآخر. اختار المادة:</p>${subjBtns("labMockSetup")}</div>`;
 h+=`<div class="card lab-err"><h3 style="margin-top:0">${ic('mistake')} مناظرة: امسك الغلطة</h3><p class="small" dir="rtl">معلومة من السلايدات، ساعات بتتغير فيها رقم عمدًا. قول صح ولا فيها غلط.</p>${subjBtns("labErr")}</div>`;
  h+=`<div class="card lab-off"><h3 style="margin-top:0">${ic('offline')} جاهز أوفلاين؟</h3><p class="small" dir="rtl">افحص إن التطبيق متخزن على موبايلك ويشتغل من غير نت. التحديث بيحتاج نت.</p><div class="tn2"><button class="btn" onclick="labOffCheck()">افحص</button><button class="btn ghost" onclick="labOffRefresh()">حدّث التخزين</button></div><div id="offres"></div></div>`;
 return h}
function s2hdr(t){hdr.innerHTML=`<button class="back" onclick="goLab()">&#8592; المعمل</button><div class="hrow"><h1>${t}</h1></div><p></p>`}
function s2render(){const c=cur;
 if(c==="lab2:doc"){s2hdr("الدكتور الغاضب");app.innerHTML=docView()}
 else if(c==="lab2:mock"){s2hdr("امتحان تجريبي");app.innerHTML=mockView()}
 else if(c==="lab2:err"){s2hdr("امسك الغلطة");app.innerHTML=errView()}
 else{cur="lab";render()}}
const _r2=render;render=function(){if(!(cur&&cur.indexOf("lab2:")===0))stopT();if(cur&&cur.indexOf("lab2:")===0){s2render();return}_r2();if(cur==="lab"){app.insertAdjacentHTML("afterbegin",lvlCard());app.insertAdjacentHTML("beforeend",hub2())}};
/* Runs after every render, so the plan card is last even though other scripts add cards afterwards. */
const _r3=render;render=function(){_r3();planCardLast()};
try{window.addEventListener("load",planCardLast)}catch(e){}
setTimeout(planCardLast,400);
})();

/* ===== lecture lock: lectures open in order per subject ===== */
(function(){
 const NEED=85;window.flameTap=function(n,el){try{el.classList.remove("pop");void el.offsetWidth;el.classList.add("pop");setTimeout(function(){el.classList.remove("pop")},600)}catch(e){}window.__lkt&&window.__lkt("🔥 ستريك "+n+(n>1?" محاضرات":" محاضرة")+" ورا بعض بامتحان 85% أو أكتر. كل محاضرة جديدة بتخلصها بتكبّر النار!")};
/* Finished is computed from evidence every time it is asked, so no removed surface can stop it:
     best score >= NEED, from quizBest or the quizBestOld the migration set aside, and a Boss pass -
     or, for a lecture whose Boss map the same migration wiped, a pre-migration passing score, which
     only exists because he had already passed the lecture under the old rule. */
 function doneL(l){if(!DATA[l])return false;const b=window.__lecBest?window.__lecBest(l):(st(l).quizBest||0);
  if(b<NEED)return false;if(window.__bossOK&&window.__bossOK(l))return true;
  return !!((st(l).quizBestOld||0)>=NEED)}
 function seq(l){const m=/^([a-z]+)\d+$/.exec(l);return m?builtLecs(m[1]):[]}
 window.lecDone=doneL;
 window.lecLocked=function(l){if(S.unlockAll)return false;const L=seq(l),i=L.indexOf(l);return i>0&&!doneL(L[i-1])};
 let tt=0;function toast(msg){let b=document.getElementById("lktoast");if(!b){b=document.createElement("div");b.id="lktoast";document.body.appendChild(b)}b.textContent=msg;b.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>b.classList.remove("on"),3800)}
 window.__lkt=toast;
/* Which lectures he has opened. The plan's "studied" rule needs it: a lecture counts as studied
   when its boss is passed and the next lecture in the sequence has been opened, so the open has to
   be a recorded fact rather than something inferred from a score. Written here, on the one path
   every open already goes through, next to the lock and the progress. */
function markOpened(l){try{if(!l||!DATA[l])return;S.opened=S.opened||{};if(S.opened[l])return;S.opened[l]=1;save()}catch(e){}}
window.__opened=function(l){try{return !!(S.opened&&S.opened[l])}catch(e){return false}};
const og=window.goLec;window.goLec=function(l,t){
 /* A lecture whose subject the exam mode has set aside does not open, and it does not explain itself
    with the previous lecture's exam: the subject's sheet is the way in, whatever route he came by
    (the subject card, search, the next-lecture button). The older sequential lock keeps its toast. */
 if(!window.__tg&&l&&DATA[l]&&window.lecLocked(l)){
  try{var _s=String(l).replace(/\d+$/,'');if(window.__examState&&window.__examState(_s).state==="locked"){window.__examLocked(_s);return}}catch(e){}
  const L=seq(l),pv=L[L.indexOf(l)-1];toast("🔒 المحاضرة دي مقفولة. "+(function(){const q=st(pv).quizBest||0,n=DATA[pv].lec.replace(/^Lecture /,"محاضرة ");return q>=85?"عدّي البوس 👹 بتاع "+n+" بالدرجة الكاملة (تاب بوس) علشان تتفتح.":"خلّص امتحان "+n+" بـ 85% أو أكتر وعدّي البوس 👹 بتاعها بالدرجة الكاملة (تاب بوس) عشان تتفتح."})());return}
 markOpened(l);og(l,t)};
 const odn=window.labLecDocNext;
 if(odn)window.labLecDocNext=function(){const l=DR&&DR.lid,L=l?seq(l):[],nx=L[L.indexOf(l)+1],was=nx?window.lecLocked(nx):false;odn();if(nx&&was&&!window.lecLocked(nx))toast("🔓 اتفتحت: "+DATA[nx].lec.replace(/^Lecture /,"محاضرة "))};
})();

