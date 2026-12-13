/* CT lecture 4 applier */
/* CT lecture 4 (Helical / Spiral CT and MSCT), added from the Drive PDF of 2026-12-13.
   Loaded from sw.js with the notes script. Applies itself as soon as DATA exists. */
(function () {
  var TITLE = "Helical / spiral CT and multislice CT (MSCT)";
  var CT4 = {"lec":"Lecture 4 - Helical / spiral CT and multislice CT (MSCT)","sections":[{"id":"ct4_1","title_en":"Lecture objectives","title_ar":"أهداف المحاضرة","figs":[],"blocks":[{"en":"<p>By the end you should be able to explain the mechanical and operational differences between axial (step-and-shoot) and helical/spiral CT, define pitch in single-slice and multislice CT and analyse its effects on scan time, coverage, dose and image quality, describe the geometry and evolution of single-slice versus multislice detector arrays, and understand volumetric acquisition, z-axis interpolation and retrospective slice reconstruction.</p>","ar":"<p>أربع مهارات: الفرق الميكانيكي بين axial وhelical، تعريف الـ pitch وتأثيره، هندسة الكواشف، والـ interpolation والـ reconstruction.</p>"}],"terms":[]},{"id":"ct4_2","title_en":"Limitations of axial (step-and-shoot) CT","title_ar":"عيوب الـ axial","figs":[],"blocks":[{"en":"<p>In axial CT the tube rotates 360 degrees (or a partial arc) while the table is stationary, then the table moves and pauses before the next exposure. That gives longer total examination times, respiratory misregistration, meaning gaps or overlapping anatomy between breath-holds, and difficulty capturing rapid contrast bolus dynamics such as the arterial phase.</p>","ar":"<p>الترابيزة بتقف وتتحرك بالخطوة: وقت أطول، وفجوات أو تداخل بين الـ breath-holds، وصعب تلتقط الـ bolus السريع.</p>"}],"terms":[]},{"id":"ct4_3","title_en":"Emergence of helical / spiral CT","title_ar":"ظهور الـ helical","figs":[],"blocks":[{"en":"<p>Three enabling technologies made helical scanning possible: slip rings for continuous gantry rotation, high-heat-capacity x-ray tubes, and smooth motorised table translation. Continuous circular beam rotation plus continuous linear table motion traces a helix relative to the patient, so the scan acquires a continuous volume of projection data instead of discrete isolated slices.</p>","ar":"<p>التلاتة اللي فتحوا الباب: slip rings للدوران المستمر، أنبوبة بحرارة تحمّل عالية، وترابيزة بتتحرك بسلاسة.</p>"}],"terms":[]},{"id":"ct4_4","title_en":"Axial versus helical acquisition","title_ar":"مقارنة الـ axial بالـ helical","figs":[],"blocks":[{"en":"<p><b>Table motion:</b> intermittent and stepwise in axial, continuous and simultaneous with rotation in helical. <b>Scan speed:</b> slower for large volumes in axial, much faster volumetric coverage in helical. <b>Data continuity:</b> discrete slices in axial, a continuous volumetric dataset with flexible overlapping or reformatted slices in helical.</p>","ar":"<p>الفرق الجوهري في سطر: الحركة مستمرة والبيانات حجم واحد متصل، مش شرائح منفصلة.</p>"}],"terms":[]},{"id":"ct4_5","title_en":"Clinical impact of helical CT","title_ar":"الأثر الإكليني","figs":[],"blocks":[{"en":"<p>Faster breath-holds mean chest, abdominal and pelvic scans with less respiratory motion and misregistration. Optimised contrast enhancement allows precise timing at peak arterial or portal venous phase. Continuous z-axis sampling supports high-quality multiplanar reconstructions and 3D volume rendering.</p>","ar":"<p>التصوير أسرع، فالـ breath-hold أقصر، والتوقيت مع الـ contrast أدق، والـ MPR و3D أنضف.</p>"}],"terms":[]},{"id":"ct4_6","title_en":"Pitch in single-slice CT","title_ar":"تعريف الـ pitch","figs":[],"blocks":[{"en":"<p>Pitch = table travel per 360 degree rotation divided by the slice thickness (collimated beam width). It is a unitless ratio describing how far the table moves during one full gantry revolution relative to the nominal beam width. Example: 15 mm of table travel per rotation with a 10 mm beam width gives a pitch of 1.5.</p>","ar":"<p>الـ pitch نسبة بدون وحدة: مسافة الترابيزة في لفة كاملة ÷ عرض الشعاع.</p>"}],"terms":[]},{"id":"ct4_7","title_en":"Pitch regimes in single-slice CT","title_ar":"حالات الـ pitch","figs":[],"blocks":[{"en":"<p><b>Pitch below 1 (overlapping):</b> the table moves less than one beam width per rotation, giving more overlapping dose and a longer scan time, used when finer z-axis detail is wanted. <b>Pitch equal to 1 (contiguous):</b> the table advances exactly one beam width per rotation. <b>Pitch above 1 (stretched):</b> gaps if uninterpolated, but faster coverage and lower dose per slice, at the cost of a wider effective slice profile and possible partial volume blur or noise.</p>","ar":"<p>pitch أقل من 1 = تداخل وجرعة أعلى، وأكبر من 1 = تغطية أسرع وجرعة أقل بس بروفايل شريحة أوسع.</p>"}],"terms":[]},{"id":"ct4_8","title_en":"Pitch in multislice CT: beam pitch and detector pitch","title_ar":"الـ pitch في الـ MSCT","figs":[],"blocks":[{"en":"<p>In MSCT the total collimated beam width along z spans several detector rows, N times the row thickness. The standard IEC beam pitch is table travel per 360 degrees divided by the total collimated beam width. Using the total width keeps pitch consistent across different detector row selections. IEC is the International Electrotechnical Commission and N is the number of detector rows.</p>","ar":"<p>في الـ MSCT الـ pitch بيتحسب على عرض الشعاع الكلي (N × سماكة الصف) مش على صف واحد.</p>"}],"terms":[]},{"id":"ct4_9","title_en":"Effect of pitch on scan time and coverage","title_ar":"تأثير الـ pitch على الوقت والتغطية","figs":[],"blocks":[{"en":"<p>For a fixed rotation time and collimation, a higher pitch raises table speed, which shortens scan time or extends coverage within one breath-hold. The trade-off is that very high pitch increases effective slice thickness and can reduce z-axis spatial resolution or introduce helical artifacts if not managed. Illustratively, scan time is proportional to 1 divided by pitch.</p>","ar":"<p>الوقت تقريبًا ∝ 1/pitch: ضعف الـ pitch يعني نص الوقت، بس على حساب سماكة الشريحة.</p>"}],"terms":[]},{"id":"ct4_10","title_en":"Effect of pitch on radiation dose","title_ar":"تأثير الـ pitch على الجرعة","figs":[],"blocks":[{"en":"<p>With effective mAs or tube current modulation with pitch compensation held constant, dose per unit image quality is not automatically cut, because the system compensates to maintain noise and dose targets. With fixed mAs and no compensation, as in single-slice scans, exposure is spread over a longer z distance per rotation, which lowers dose per unit volume but may raise noise.</p>","ar":"<p>مش أي زيادة في الـ pitch معناها جرعة أقل: لو الجهاز بيعوّض، الجرعة لكل جودة صورة بتفضل زي ما هي.</p>"}],"terms":[]},{"id":"ct4_11","title_en":"Effect of pitch on effective slice thickness","title_ar":"تأثير الـ pitch على سماكة الشريحة الفعلية","figs":[],"blocks":[{"en":"<p>The slice sensitivity profile is the z-axis profile of the slice. In helical CT the effective slice thickness widens as pitch increases, because of z-axis interpolation. Clinically that means more partial volume averaging and slight blurring of small longitudinal structures: low pitch gives a narrower profile, high pitch a wider one.</p>","ar":"<p>كل ما الـ pitch يزيد، الشريحة الفعلية تبقى أسمك بسبب الـ interpolation، والتفاصيل الصغيرة الطولية تتغبّش.</p>"}],"terms":[]},{"id":"ct4_12","title_en":"Selecting pitch in clinical practice","title_ar":"اختيار الـ pitch عمليًا","figs":[],"blocks":[{"en":"<p><b>Low, about 0.5 to 1.0:</b> high z-axis resolution, fine detail, or gated and cardiac-style stability when scan time permits. <b>Moderate to high, about 1.0 to 1.5 and above:</b> rapid trauma, chest, abdomen and pelvis coverage, breath-hold-limited patients, or large z-axis ranges. Always balance pitch with rotation time, collimation and automatic exposure control.</p>","ar":"<p>قاعدة عملية: تفاصيل دقيقة أو قلب = pitch منخفض، صدمة وتغطية كبيرة = pitch أعلى.</p>"}],"terms":[]},{"id":"ct4_13","title_en":"Why helical data requires interpolation","title_ar":"ليه محتاجين interpolation","figs":[],"blocks":[{"en":"<p>The sampling is non-planar: the table moves while the gantry rotates, so the projections do not lie in a single flat axial plane. Interpolation estimates projection values at the desired z position from nearby helical projection angles, so standard 2D reconstruction can produce planar slices.</p>","ar":"<p>البيانات مش في مستوى واحد، فالـ interpolation هو اللي بيرجّعها لمستوى شريحة مسطحة.</p>"}],"terms":[]},{"id":"ct4_14","title_en":"360 degree versus 180 degree interpolation","title_ar":"مقارنة الـ 360 و180","figs":[],"blocks":[{"en":"<p><b>360 degree linear interpolation</b> uses projections separated by a full rotation at the target z, giving a wider z-spread, thicker effective slices and lower z-axis resolution. <b>180 degree interpolation</b> uses complementary rays separated by about 180 degrees plus the fan angle, giving a narrower effective slice and improved z-axis resolution.</p>","ar":"<p>180° بيدي شريحة أنحف ودقة z أعلى لأنه بيستخدم أشعة متكاملة أقرب.</p>"}],"terms":[]},{"id":"ct4_15","title_en":"Retrospective slice reconstruction","title_ar":"إعادة البناء بعد التصوير","figs":[],"blocks":[{"en":"<p>A continuous volume lets slices be reconstructed at any interval or thickness after acquisition, provided the raw data is saved. Overlapping reconstructions, slices closer together than their thickness such as 1 mm slices every 0.7 mm, improve 3D and MPR smoothness and make small lesions easier to see.</p>","ar":"<p>طالما الداتا الخام محفوظة، تقدر تعيد بناء أي سماكة وأي مسافة بعد ما المريض يمشي.</p>"}],"terms":[]},{"id":"ct4_16","title_en":"Helical artifacts","title_ar":"عيوب الـ helical","figs":[],"blocks":[{"en":"<p><b>Causes:</b> rapid table motion, high pitch, steep density transitions along z such as bone edges and contrast boluses, or inadequate interpolation. <b>Appearance:</b> windmill-like streaks, z-axis blurring, or subtle stair-step edges along angled structures in MPRs. <b>Mitigation:</b> modern z-axis interpolation algorithms, thinner detector elements, appropriate pitch, and overlapping reconstruction intervals.</p>","ar":"<p>أشهر شكل ليها: خطوط زي المروحة أو درج في الـ MPR عند حدود العضم أو الـ contrast.</p>"}],"terms":[]},{"id":"ct4_17","title_en":"Volumetric data and isotropic voxels","title_ar":"البيانات الحجمية والـ isotropic voxels","figs":[],"blocks":[{"en":"<p>The goal is isotropic voxels with equal x, y and z dimensions, reached by thin detector elements along z plus small in-plane pixels. Near-isotropic data allows distortion-free sagittal, coronal and oblique reformations without stepping artifacts, in contrast to anisotropic voxels that are longer along z.</p>","ar":"<p>isotropic يعني x=y=z، وساعتها أي إعادة تشكيل في أي مستوى تطلع من غير سلالم.</p>"}],"terms":[]},{"id":"ct4_18","title_en":"From single-slice to multislice CT","title_ar":"من صف واحد لمتعدد الشرائح","figs":[],"blocks":[{"en":"<p>The core advance is a multi-row, two-dimensional detector array and a wider fan or cone beam replacing the single detector row along z. Several slices are acquired per gantry rotation, greatly increasing z-axis coverage per second. Systems progressed from 2 and 4 slice to 16, 64, 128, 256 and 320 slice or wide-area cone-beam scanners.</p>","ar":"<p>التطور كله في الكاشف: من صف واحد لصفوف متعددة، فبقى فيه شرائح كتير في اللفة الواحدة.</p>"}],"terms":[]},{"id":"ct4_19","title_en":"Multislice detector array geometries","title_ar":"أشكال مصفوفة الكواشف","figs":[],"blocks":[{"en":"<p><b>Fixed (matrix or uniform) array:</b> all rows along z have equal width, giving uniform slice capability and straightforward electronic combining. <b>Adaptive (hybrid) array:</b> inner rows are narrower and outer rows wider, balancing thin-slice capability against fewer electronic channels in earlier MSCT.</p>","ar":"<p>fixed = كل الصفوف بنفس العرض، adaptive = صفوف داخلية رفيعة وخارجية أعرض.</p>"}],"terms":[]},{"id":"ct4_20","title_en":"Slice thickness selection in MSCT","title_ar":"اختيار سماكة الشريحة","figs":[],"blocks":[{"en":"<p>Detector element width sets the minimum acquired thickness, because the thinnest row along z decides it. Electronic binning sums adjacent rows to create thicker slices or match selected collimation modes, and post-processing averaging can combine thin acquired slices in image space to make thicker routine reading slices.</p>","ar":"<p>أرفع صف هو اللي بيحدد أقل سماكة ممكنة، والـ binning بيجمع الصفوف كهربيًا لسماكة أكبر.</p>"}],"terms":[]},{"id":"ct4_21","title_en":"Cone-beam geometry in wide multislice CT","title_ar":"هندسة الـ cone beam","figs":[],"blocks":[{"en":"<p>Narrow z-axis beams approximate a fan, while wide arrays of 64 slices and more have a pronounced cone angle along z. Tilted rays at the outer rows take oblique paths and can cause cone-beam artifacts if uncorrected, so wide systems use specialised 3D cone-beam reconstruction such as Feldkamp-type or advanced iterative methods.</p>","ar":"<p>كل ما المصفوفة تبقى أوسع، الأشعة الخارجية تبقى مايلة، فلازمة reconstruction ثلاثي الأبعاد مخصوص.</p>"}],"terms":[]},{"id":"ct4_22","title_en":"Speed and temporal resolution gains","title_ar":"السرعة والدقة الزمنية","figs":[],"blocks":[{"en":"<p>Wide z-coverage plus fast gantry rotation allows whole-chest, abdominal or trauma scans in seconds rather than tens of seconds. Faster acquisition freezes involuntary physiological motion, which improves the reliability of cardiac, coronary and paediatric imaging.</p>","ar":"<p>ثواني بدل عشرات الثواني، والحركة اللا إرادية بتتجمد، فالقلب والأطفال أوثق.</p>"}],"terms":[]},{"id":"ct4_23","title_en":"Overranging and overbeaming","title_ar":"الـ overranging والـ overbeaming","figs":[],"blocks":[{"en":"<p><b>Overbeaming:</b> beam penumbra and edge rays hitting detector septa or boundaries outside the active rows; more significant in narrow or single-row systems and less as total detector width increases. <b>Overranging, or z-overscanning:</b> extra rotations at the start and end of a helical scan to provide enough projection data to interpolate the first and last slices. It adds radiation beyond the planned range, most noticeably in short helical acquisitions.</p>","ar":"<p>الـ overranging جرعة زيادة في أول وآخر السكان، وبتبان أكتر في السكانات القصيرة.</p>"}],"terms":[]},{"id":"ct4_24","title_en":"Managing overranging","title_ar":"التحكم في الـ overranging","figs":[],"blocks":[{"en":"<p>Modern scanners use dynamic or adaptive z-collimation and optimised reconstruction algorithms to shield or minimise non-contributory radiation at the scan boundaries. Protocol planning keeps the helical scan length tightly matched to the clinical region of interest and avoids unnecessary short helical segments when axial or wide-cone modes are appropriate.</p>","ar":"<p>الحل: collimation متكيّف + طول سكان مطابق للمنطقة المطلوبة بالظبط.</p>"}],"terms":[]},{"id":"ct4_25","title_en":"CT angiography with helical and multislice CT","title_ar":"الـ CTA","figs":[],"blocks":[{"en":"<p>High speed plus thin slices give rapid volumetric coverage that captures contrast-enhanced arteries at peak opacification with minimal venous contamination. Thin, closely spaced slices allow crisp maximum intensity projection and volume-rendered views of cerebral, pulmonary, aortic and peripheral vessels.</p>","ar":"<p>السرعة بتصطاد الـ bolus في قمته، والشرائح الرفيعة هي اللي بتخلي الـ MIP نضيف.</p>"}],"terms":[]},{"id":"ct4_26","title_en":"Trauma and emergency imaging","title_ar":"الحوادث والطوارئ","figs":[],"blocks":[{"en":"<p>Fast helical MSCT allows rapid whole-body or polytrauma assessment of head, chest, abdomen and spine in unstable or uncooperative patients. Thin volumetric datasets support rapid coronal and sagittal reformations for fractures, haemorrhage and visceral injury.</p>","ar":"<p>في الـ polytrauma السرعة أهم من أي حاجة، والـ reformations بتتعمل بعد السكان في ثواني.</p>"}],"terms":[]},{"id":"ct4_27","title_en":"Paediatric and uncooperative patients","title_ar":"الأطفال وغير المتعاونين","figs":[],"blocks":[{"en":"<p>Sub-second rotations and rapid coverage reduce the need for prolonged breath-holds or sedation in children or patients in pain. That speed must be paired with paediatric-specific low kVp, automatic exposure control and pitch settings to keep dose as low as reasonably achievable.</p>","ar":"<p>السرعة مش بديل عن تقليل الجرعة: لازم kVp منخفض وAEC وpitch مناسبين للطفل.</p>"}],"terms":[]},{"id":"ct4_28","title_en":"Image quality trade-offs in MSCT","title_ar":"مقايضات جودة الصورة","figs":[],"blocks":[{"en":"<p><b>Thinner slices:</b> better z-axis spatial resolution and less partial volume, at the cost of fewer photons per voxel and therefore more quantum noise unless mAs, kVp, iterative or AI reconstruction compensates. <b>Faster rotation:</b> better motion freezing, but it needs higher instantaneous mA to deliver enough photons in a shorter time.</p>","ar":"<p>الشريحة الأنحف = دقة أعلى وضوضاء أكتر، والدوران الأسرع = حركة أقل وmA لحظي أعلى.</p>"}],"terms":[]},{"id":"ct4_29","title_en":"Key takeaways","title_ar":"الخلاصة","figs":[],"blocks":[{"en":"<p>Helical CT combines continuous gantry rotation through slip rings with continuous table translation to acquire volumetric data. Pitch relates table travel per rotation to beam width and directly influences scan speed, the z-axis slice profile and the dose strategy. Multislice CT uses multi-row detector arrays to acquire several slices at once, enabling rapid volumetric imaging, thin slices and high-quality MPR and 3D reformations, while demanding attention to cone-beam effects and overranging.</p>","ar":"<p>تلات كلمات تلخّص المحاضرة: helical للبيانات الحجمية، pitch للسرعة والشريحة والجرعة، multislice لشرائح كتير في اللفة.</p>"}],"terms":[]},{"id":"ct4_30","title_en":"Clinical scenario check","title_ar":"سيناريو إكليني","figs":[],"blocks":[{"en":"<p>Scenario: a patient with suspected pulmonary embolism needs a rapid chest CT in one comfortable breath-hold with thin slices for vascular reconstruction. The chain is multislice helical scanning with thin detector elements, an appropriate pitch and rotation speed, bolus-timed contrast, thin overlapping reconstructions and dose optimisation.</p>","ar":"<p>السيناريو ده بيجمع المحاضرة كلها: MSCT + pitch مناسب + توقيت الـ bolus + reconstruction رفيعة متداخلة + جرعة محسوبة.</p>"}],"terms":[]}],"flash":[{"f":"What three technologies enabled helical CT?","b":"Slip rings for continuous rotation, high-heat-capacity tubes, and smooth motorised table translation."},{"f":"Define pitch in single-slice CT.","b":"Table travel per 360 degree rotation divided by the collimated beam width; a unitless ratio."},{"f":"What is pitch equal to 1?","b":"The table advances exactly one beam width per rotation, so slices are contiguous."},{"f":"What happens below pitch 1?","b":"Overlap: more dose and longer scan time, used when finer z-axis detail is needed."},{"f":"What happens above pitch 1?","b":"Faster coverage and lower dose per slice, but a wider slice profile and possible partial volume blur or noise."},{"f":"How is beam pitch defined in MSCT?","b":"Table travel per 360 degrees divided by the total collimated beam width, N times the row thickness."},{"f":"Why does effective slice thickness grow with pitch?","b":"Because of z-axis interpolation: the slice sensitivity profile widens."},{"f":"Which interpolation gives the thinner slice?","b":"180 degree interpolation, which uses complementary rays about 180 degrees plus the fan angle."},{"f":"What does an isotropic voxel mean?","b":"Equal dimensions in x, y and z, which allows distortion-free reformations in any plane."},{"f":"Difference between fixed and adaptive arrays?","b":"Fixed: all rows equal width. Adaptive: inner rows narrow, outer rows wider."},{"f":"What causes cone-beam artifacts?","b":"Oblique rays at the outer rows of a wide array; corrected with 3D cone-beam reconstruction."},{"f":"What is overranging?","b":"Extra rotations at the start and end of a helical scan, needed to interpolate the first and last slices, adding dose beyond the planned range."},{"f":"What is overbeaming?","b":"Beam penumbra and edge rays hitting septa or boundaries outside the active rows, worse in narrow systems."},{"f":"Why do thin slices raise noise?","b":"Fewer photons per voxel, unless mAs, kVp or iterative/AI reconstruction compensates."}],"quiz":[{"q":"In axial (step-and-shoot) CT the table:","o":["moves continuously","is stationary during rotation","rotates with the tube","moves only during exposure"],"a":1,"w":"axial = الجدول ثابت أثناء الدوران ثم يتحرك."},{"q":"Pitch is table travel per rotation divided by:","o":["table height","collimated beam width","rotation time","detector row count"],"a":1,"w":"pitch = travel / beam width، بدون وحدة."},{"q":"A pitch of 0.5 means:","o":["gaps between slices","contiguous slices","overlap with more dose","no dose at all"],"a":2,"w":"أقل من 1 = تداخل وجرعة أعلى."},{"q":"In MSCT, beam pitch uses:","o":["one detector row width","the total collimated beam width","the pixel size","the reconstruction interval"],"a":1,"w":"IEC: العرض الكلي = N × سماكة الصف."},{"q":"Which interpolation gives better z-axis resolution?","o":["360 degree","180 degree","none","both equal"],"a":1,"w":"180° = شريحة أنحف ودقة أعلى."},{"q":"Overranging is caused by:","o":["detector septa","extra rotations at scan start and end","high kVp","thin slices"],"a":1,"w":"زيادة في أول وآخر السكان لبناء أول شريحة وآخرها."},{"q":"An isotropic voxel has:","o":["z longer than x and y","equal x, y and z","no z dimension","x and y equal only"],"a":1,"w":"isotropic = x=y=z، فإعادة التشكيل من غير سلالم."},{"q":"Wide detector arrays need:","o":["no reconstruction","3D cone-beam reconstruction","a single row","a smaller fan angle"],"a":1,"w":"الأشعة الخارجية مايلة، فلازمة reconstruction 3D."}],"recall":[{"q":"Why does helical scanning need interpolation?","a":"Because the table moves while the gantry rotates, so projections are not in one flat plane; interpolation estimates values at the target z.","w":"مفيش مستوى مسطح، فالـ interpolation بيرجع البيانات لمستوى الشريحة."},{"q":"Clinical rule for choosing pitch.","a":"Low pitch for fine z-axis detail or gated cardiac work; higher pitch for trauma and large coverage within a breath-hold.","w":"تفاصيل = منخفض، تغطية سريعة = أعلى."},{"q":"Why is MSCT faster than single-slice CT?","a":"Multiple detector rows acquire several slices per rotation, so z-axis coverage per second rises sharply.","w":"صفوف كتير = شرائح كتير في اللفة."},{"q":"Two ways to reduce overranging dose.","a":"Dynamic or adaptive z-collimation with optimised reconstruction, and planning the helical length to match the clinical region.","w":"collimation متكيّف + طول سكان مطابق للمطلوب."}],"slides":36};
  function apply() {
    try {
      if (typeof DATA === 'undefined' || !DATA) return false;
      if (!DATA.ct4) DATA.ct4 = CT4;
      if (typeof SUBJECTS !== 'undefined' && SUBJECTS.ct && SUBJECTS.ct.titles &&
          SUBJECTS.ct.titles.indexOf(TITLE) < 0) SUBJECTS.ct.titles.push(TITLE);
      return true;
    } catch (e) { return false; }
  }
  if (apply()) return;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
  setTimeout(apply, 300); setTimeout(apply, 1200);
})();

/* Notes tab for my-3go: English prose with one short Arabic line where the concept actually trips
   students up. Prose lives in ne-<subject>.js (English) and na-<subject>.js (Arabic, the older
   version, used only where the English one is not written yet); both load on demand when a
   lecture's Notes tab is opened, so nothing sits in the app's boot path.
   [[n]] in the text = slide number of the deck. */
(function () {
  if (window.__naBoot) return;
  window.__naBoot = 1;

  var css = [
    '.naprose{padding:6px 16px 12px}',
    '.naprose .ph{font-size:15px;font-weight:800;color:#4f46e5;margin:20px 0 7px;line-height:1.45}',
    '.naprose .ph:first-child{margin-top:4px}',
    '.naprose .pp{font-size:16px;line-height:2;color:#1f2937;margin:0 0 11px;text-align:start}',
    '.naprose.en .pp{font-size:15.5px;line-height:1.75;text-align:left}',
    '.naprose .sn{font-size:10px;color:#6d28d9;font-weight:800;vertical-align:super;padding:0 1px;opacity:.9}',
    '.naprose .naar{margin:0 0 14px;padding:9px 12px;background:#f5f3ff;border-left:3px solid #7c3aed;border-radius:10px;font-size:14.5px;line-height:1.85;color:#4c1d95;direction:rtl;text-align:right}',
    '.naprose .naar b{font-weight:800}',
    '.nahead{display:flex;align-items:center;justify-content:space-between;gap:8px;direction:rtl}',
    '.naload{padding:22px 16px;text-align:center;direction:rtl;color:var(--muted);font-size:14px}',
    '.naold{margin-top:14px}',
    '.naold>summary{list-style:none;cursor:pointer;padding:12px 14px;border:1px solid var(--line);border-radius:14px;background:#fff;font-size:13.5px;color:var(--muted);display:flex;justify-content:space-between;align-items:center;direction:rtl;box-shadow:0 2px 10px rgba(30,27,75,.05)}',
    '.naold>summary::-webkit-details-marker{display:none}',
    '.naold>summary::after{content:"+";color:var(--purple);font-weight:800;font-size:16px}',
    '.naold[open]>summary::after{content:"\\2013"}',
    '.naold[open]>summary{border-bottom-left-radius:0;border-bottom-right-radius:0}'
  ].join('');
  var st = document.createElement('style');
  st.id = 'na-css';
  st.textContent = css;
  (document.head || document.documentElement).appendChild(st);

  var OLD = window.notes; /* whatever was there before us: auto key points, or summ.js */
  var WAITING = {};       /* subject -> callbacks waiting on its files */
  var FAILED = {};        /* subject whose files could not be fetched: never retry in a loop */

  function groupOf(sid) {
    var m = /^(ct|bio|np|photo|tech|mri)\d/.exec(String(sid || ''));
    return m ? m[1] : null;
  }

  function loadGroup(g, cb) {
    if (!g || FAILED[g]) return cb(false);
    if (WAITING[g]) { WAITING[g].push(cb); return; }
    WAITING[g] = [cb];
    var pending = 2, okAny = false;
    var done = function (ok) {
      if (ok) okAny = true;
      if (--pending > 0) return;
      var q = WAITING[g] || [];
      delete WAITING[g];
      if (!okAny) FAILED[g] = 1;
      for (var i = 0; i < q.length; i++) { try { q[i](okAny); } catch (e) {} }
    };
    ['ne-', 'na-'].forEach(function (pre) {
      var s = document.createElement('script');
      s.src = pre + g + '.js';
      s.async = true;
      s.onload = function () { done(true); };
      s.onerror = function () { done(false); };
      document.head.appendChild(s);
    });
  }

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function refs(s) { return esc(s).replace(/\[\[(\d+)\]\]/g, '<sup class="sn">$1</sup>'); }

  function oldNotes(sid) {
    if (typeof OLD !== 'function') return '';
    var g = localStorage.getItem.bind(localStorage);
    localStorage.getItem = function (k) { return k === 'my3go.saved.v1' ? '[]' : g(k); };
    try { return OLD(sid) || ''; } catch (e) { return ''; } finally { localStorage.getItem = g; }
  }

  function savedBlock() {
    try {
      var sv = JSON.parse(localStorage.getItem('my3go.saved.v1') || '[]');
      if (!sv.length) return '';
      return '<div class="card"><div class="ntier" style="margin-top:0">محفوظاتي</div>' +
        sv.map(function (x) {
          return '<div class="nterm"><b>' + String(x.t).replace(/</g, '&lt;') + '</b><span class="ar">' + String(x.ar || '').replace(/</g, '&lt;') + '</span></div>';
        }).join('') + '</div>';
    } catch (e) { return ''; }
  }

  function english(sid, E) {
    var h = '<div class="card"><div class="nahead" style="direction:ltr"><div style="text-align:left"><b>Lecture notes</b>' +
      '<div class="small">Written from the lecture slides. The small number marks the slide the point comes from. One short Arabic line is kept where the idea usually trips people up.</div></div>' +
      '<div class="small" style="text-align:right;white-space:nowrap;flex:0 0 auto">From the slides</div></div></div>';
    h += '<div class="card naprose en" dir="ltr" lang="en">';
    E.forEach(function (b) {
      if (b.h) h += '<h3 class="ph">' + esc(b.h) + '</h3>';
      else if (b.p) h += '<p class="pp">' + refs(b.p) + '</p>';
      else if (b.ar) h += '<div class="naar" lang="ar" dir="rtl">' + esc(b.ar) + '</div>';
    });
    h += '</div>';
    h += '<details class="naold"><summary><span>Old format · points and summary</span></summary>' + oldNotes(sid) + '</details>';
    h += savedBlock();
    return h;
  }

  function arabic(sid, A) {
    var h = '<div class="card"><div class="nahead"><div dir="rtl" style="text-align:right"><b>ملاحظات المحاضرة</b>' +
      '<div class="small">فصل مكتوب بالعربي من شرائح المحاضرة نفسها. الرقم الصغير جنب الجملة هو رقم الشريحة اللي الكلام جاي منها.</div></div></div></div>';
    h += '<div class="card naprose" dir="rtl" lang="ar">';
    A.forEach(function (b) {
      if (b.h) h += '<h3 class="ph">' + esc(b.h) + '</h3>';
      else h += '<p class="pp">' + refs(b.p) + '</p>';
    });
    h += '</div>';
    h += '<details class="naold"><summary><span>الشكل القديم · النقاط والملخص</span></summary>' + oldNotes(sid) + '</details>';
    h += savedBlock();
    return h;
  }

  function prose(sid) {
    var E = (window.PROSE_EN || {})[sid];
    if (E && E.length) return english(sid, E);
    var A = (window.PROSE_AR || {})[sid];
    if (A && A.length) return arabic(sid, A);
    return null;
  }

  window.notes = function (sid) {
    var ready = prose(sid);
    if (ready) return ready;
    var g = groupOf(sid);
    if (!g || FAILED[g]) return oldNotes(sid);
    loadGroup(g, function (ok) {
      if (!ok) return;
      try {
        if (typeof cur !== 'undefined' && cur === sid && typeof tab !== 'undefined' && tab === 'notes' && typeof render === 'function') render();
      } catch (e) {}
    });
    return '<div class="card"><div class="naload">بيت حمّل ملاحظات المحاضرة…</div></div>' + oldNotes(sid);
  };
})();
