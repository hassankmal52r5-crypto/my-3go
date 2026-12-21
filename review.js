/* review.js — the مراجعة button on a finished lecture, and the review sheet it opens.

   Additive by design:
   - its own file, its own styles (every class prefixed rv-), its own overlay node;
   - it replaces no render function and writes no progress key: it only looks at the
     lecture list after it is drawn and appends one badge to one card;
   - the entry table below names the lectures it serves, so it does nothing anywhere else.

   Condition, exactly as specified: the badge appears on a lecture the app already marks
   complete (window.lecDone — the same state that draws the green border and the ribbon),
   in the subject's lecture list, never inside the lecture.

   The sheet is one mixed view, no language switch: medical and technical terms stay in
   English exactly as the lecture has them, the sentence around them is Egyptian Arabic.
   Nothing else: no cards, no questions, no scoring. */
(function () {
  "use strict";
  if (window.__rvSheet) return;
  window.__rvSheet = true;

  /* ---------- how many points a lecture gets: one rule for every lecture ----------
     Not a fixed number. The count follows the lecture's own weight:
        want = round(quizQuestions / 2 + recallCards / 4)      // roughly one point per two quiz questions
        want = clamp(want, 6, 16)                              // readable floor and ceiling
     bio1 has 15 quiz questions and 6 recall cards: round(7.5 + 1.5) = 9 points.
     A 12-slide lecture with 6 quiz questions and 2 recall cards comes out at 4 -> floor 6.
     A 40-slide lecture with 24 quiz questions and 10 recall cards comes out at 15.

     Each entry below carries its own weight `w` = 2 per quiz question that tests it + 1 per recall
     card that asks for it. The list is sorted by w at render time, the top `want` survive, and
     roughly a third of them (at least 3) run longer than one line. So the ranking, not the author,
     decides what is cut: a point nothing tests (w 0) never appears.

     To add a lecture: count its quiz questions and recall cards, write its points with their w,
     and nothing else changes. */
  var SHEETS = {
    bio1: {
      title: "أساسيات الـ radiobiology في جسم الإنسان والخلية",
      kicker: "مراجعة محاضرة 1",
      quiz: 15,
      recall: 6,
      items: [
        { w: 6, t: "{{body compounds}} بتتقسم لـ {{5}} مجموعات رئيسية:\n{{lipids}}، {{water}}، {{proteins}}، {{carbohydrates}}، {{minerals}}.\nوالـ {{water}} حوالي {{60%}} من جسم البالغ.\nوالـ {{extracellular fluid}} منه بيتقسم لخمسة: {{interstitial}}، {{plasma}}، {{connective tissue}}، {{bone}}، {{gut}}.\nوالـ {{proteins}} حوالي {{10.6}} كجم، يعني {{15.1%}} من {{total body mass}} عند {{reference man}}." },
        { w: 6, t: "كل {{organelle}} ووظيفتها.\nالـ {{mitochondria}} هي وحدة الـ {{energy}}، وبتطلعها بكسر الروابط الكيميائية.\nالـ {{Golgi apparatus}} تخزين وتغليف وإفراز الـ {{proteins}}.\nالـ {{ER}} قنوات مواصلات وتصنيع {{lipids}} و {{steroid hormones}}.\nالـ {{lysosome}} إنزيمات هاضمة بتنضّف الزيادة والضرر.\nالـ {{ribosome}} فيه {{65%}} {{RNA}} و {{35%}} {{protein}}، وموجود على الـ {{ER}} وفي الـ {{cytoplasm}}.\nوشغلته إنه يصنع الـ {{protein}}." },
        { w: 5, t: "شغل الـ {{nucleus}} إنها تحافظ على {{integrity}} الـ {{genes}}، وتتحكم في وظايف الـ {{cell}} بتنظيم الـ {{gene expression}}.\nومعظم المعلومة الوراثية فيها على هيئة {{chromosomes}}.\nوالـ {{chromosome}} هو {{DNA}} ملفوف على {{histones}}.\nوالترتيب اللي بيتسأل عليه: {{DNA}} ← {{chromatin}} ← {{chromatid}} ← {{chromosome}}." },
        { w: 3, t: "الجسم متقسم لـ {{five levels}}:\n{{atomic}} ← {{molecular}} ← {{cellular}} ← {{tissue-system}} ← {{whole body}}.\nوأكتر من {{30}} مكوّن رئيسي مرتبين عليها.\nالإشعاع بيأثر في كل مستوى، والنتايج بتتصاعد لفوق." },
        { w: 3, t: "الـ {{prokaryote}} زي الـ {{bacteria}} والـ {{blue-green algae}}.\nعنده {{membrane}} و {{ribosomes}}، ومفيش عنده {{nucleus}} ولا {{membranous organelles}}.\nوالـ {{DNA}} بتاعه سايح في الـ {{cytoplasm}}.\nوالـ {{eukaryote}} عنده {{nucleus}} حقيقية فيها الـ {{chromosomes}}، و{{organelles}} غشائية، وبيتقسم بالـ {{mitosis}}." },
        { w: 3, t: "الـ {{mitosis}} أربع مراحل.\nالـ {{prophase}}: الـ {{chromosomes}} بتتكثف والـ {{spindle}} بيتكوّن.\nالـ {{metaphase}}: الـ {{chromosomes}} بتصطف على الـ {{equatorial plane}}.\nالـ {{anaphase}}: الـ {{centromeres}} بتفك والـ {{chromatids}} بتنفصل.\nالـ {{telophase}}: الـ {{nuclei}} بترجع والـ {{cytokinesis}} بتخلّص." },
        { w: 3, t: "الـ {{cell}} في الـ {{mitosis}} حساسة أربع أضعاف الـ {{interphase}}.\nالأكتر حساسية {{early G2}} والـ {{mitosis}}.\nوالأكتر مقاومة {{S phase}} و {{late G1}} و {{G0}}.\nوالسبب إن الـ {{S phase}} فيها إنزيمات {{repair}} كتيرة." },
        { w: 2, t: "الـ {{radiobiology}} في الـ {{radiation oncology}} هي التفاعل بين الـ {{ionizing radiation}} والأنظمة الحية ونتايجه.\nوده الـ {{mechanism}} اللي بيفسّر ليه الـ {{dose}} بتتقسم على {{fractions}}." },
        { w: 2, t: "{{O}} و {{C}} و {{H}} و {{N}} أكتر من {{95%}} من الـ {{mass}}.\nوزيهم {{Na}} و {{K}} و {{P}} و {{Cl}} و {{Ca}} و {{Mg}} و {{S}} بيوصلوا لأكتر من {{99.5%}}.\nوده من حوالي {{50}} {{element}} طبيعي في الجسم." },
        { w: 2, t: "الـ {{interphase}} أطول مرحلة، حوالي {{22}} ساعة في خلية جلد.\nالـ {{G1}} نمو وتصنيع {{RNA}}.\nالـ {{S phase}} تضاعف الـ {{DNA}}.\nالـ {{G2}} إنزيمات الانقسام والـ {{centrosomes}} بتتحرك للأقطاب.\nوالـ {{G0}} توقف مؤقت." },
        { w: 1, t: "الـ {{carcinogenesis}} طفرات في الـ {{survival}} والـ {{growth control}} والـ {{differentiation}} بفعل الـ {{oncogenes}}.\nوالنتيجة تكاثر غير منضبط و {{metastasis}}." },
      ]
    },
    bio2: {
      title: "أنواع الـ ionizing radiation والتأثيرات الـ cellular والـ molecular",
      kicker: "مراجعة محاضرة 2",
      quiz: 16,
      recall: 6,
      items: [
        { w: 5, t: "الـ {{particulate radiations}} خمسة: {{electrons}}، {{protons}}، {{α-particles}}، {{neutrons}}، {{heavy ions}}.\nالـ {{electrons}} سالبة وصغيرة، وبتتعجل قريب من سرعة الضوء بالـ {{betatron}} أو الـ {{linear accelerator}}، وبتستخدم في علاج السرطان.\nوالـ {{protons}} موجبة وتقيلة حوالي {{2000}} مرة عن الـ {{electron}}، ومحتاجة {{cyclotron}}.\nواستخدامها في العلاج بيزيد لأن {{dose distribution}} بتاعها أحسن." },
        { w: 4, t: "الإشعاع لما الـ {{energy}} بتاعته تتشرب في المادة الحية بيعمل حاجة من اتنين مش تالتة.\nيا {{excitation}} بيرفع الـ {{electron}} لمستوى {{energy}} أعلى من غير ما يطرده.\nيا {{ionization}} بيطرد {{electron}} أو أكتر من الـ {{orbitals}}.\nوأي إشعاع يقدر يعمل كده اسمه {{ionizing radiation}}.\nوالـ {{energy}} اللي بتتفرغ في كل حدث {{ionization}} حوالي {{33 eV}}، أكتر بكتير من اللازم لكسر رابطة قوية.\nورابطة {{C=C}} محتاجة {{4.9 eV}} بس." },
        { w: 4, t: "الإشعاعات المؤينة بتتقسم لـ {{electromagnetic}} و {{particulate}}.\nوالـ {{X-rays}} والـ {{γ-rays}} مفيش بينهم فرق في الطبيعة ولا الخصائص.\nالاسم بس بيقول جت منين.\nالـ {{X-rays}} {{extranuclear}}: جهاز كهربي بيعجّل {{electrons}} ويوقفها فجأة في {{target}} من {{tungsten}} أو {{gold}}.\nوالـ {{γ-rays}} {{intranuclear}}: {{unstable nucleus}} بتتحلل لـ {{stable nucleus}}.\nوالاتنين نفس سرعة الضوء {{c}}، وبيحتلوا آخر الطيف عند الـ {{wavelength}} القصير.\nو {{λ (Å) = 12.4 ÷ E (keV)}}، يعني {{0.1 Å = 124 keV}}." },
        { w: 4, t: "الـ {{direct effect}} معناه إن الإشعاع بيأين ذرات الـ {{DNA}} نفسه عن طريق {{photoelectric effect}} و {{Compton interactions}}.\nالـ {{single-strand break}} بيتصلح عادة.\nأما الـ {{double-strand break}} فغالبًا موت للـ {{cell}}.\nوده {{insignificant}} في الـ {{low LET radiation}}، وبيسيطر في الـ {{high LET radiation}}.\nوالـ {{LET}} هي الـ {{energy}} المفقودة لكل وحدة طول من الـ {{track}}.\nوالـ {{direct effect}} ربع لتلت الضرر في الـ {{large molecules}} بس، يعني معظم الضرر {{indirect}}." },
        { w: 3, t: "الفرق الحاسم بين الـ {{nonionizing}} والـ {{ionizing}} مش مجموع الـ {{energy}}، هو حجم الـ {{packet}} الواحدة.\nكل {{packet}} الـ {{energy}} بتاعتها كفاية تكسر رابطة كيميائية وتبدأ سلسلة تنتهي بتغيير بيولوجي.\nشمس الدنيا كلها مش بتأين، و {{photon}} واحد عالي الـ {{energy}} بيأين." },
        { w: 3, t: "الـ {{charged particles}} بتأين {{direct}}.\nأما الـ {{electromagnetic radiation}} والـ {{neutrons}} فبتأين {{indirect}}.\nوكل حدث {{ionization}} بيطلع معاه {{2}} لـ {{4}} {{excitations}}." },
        { w: 3, t: "التأثير غير المباشر سببه الأساسي {{radiolysis of water}}، لأن الجسم حوالي {{70%}} {{water}}.\nالـ {{water}} بيتأين لـ {{H2O+}} و {{electron}}.\nوالـ {{electron}} بيلتقطه جزيء {{water}} تاني فيبقى {{H2O-}}.\nوالاتنين بيتفكوا لـ {{H+}} و {{OH}} و {{H}} و {{OH-}}.\nوالـ {{free radicals}} البسيطة دي عمرها {{10⁻¹⁰}} ثانية بس، أقصر من إنها تسافر من الـ {{cytoplasm}} للـ {{nucleus}}.\nفالـ {{H}} بيتحد مع الـ {{oxygen}} ويكوّن {{HO2}}، الأطول عمرًا وأكتر {{lethal}}.\nوالـ {{H2O2}} عمره {{10⁻⁵}} ثانية، وبيعمل {{oxidize}} لللي حواليه ويمنع التغذية عن الـ {{neighbouring cells}}." },
        { w: 3, t: "بعد جرعات الـ {{radiotherapy}} الـ {{p53}} بيوقف الـ {{cell cycle}}.\nلو الإصلاح نجح الـ {{cell}} بترجع تنقسم.\nولو فشل بتدخل {{apoptosis}}.\nوفي الجرعات العالية أدوات الإصلاح نفسها بتتضرر، فالـ {{cell}} بتفقد القدرة على الانقسام وتموت." },
        { w: 3, t: "الروابط بتتكسر على مسار الإشعاع، والسلاسل المكسورة بتعيد الترابط عشوائيًا في صورة {{new molecules}} مش قادرة تعمل شغل القديمة.\nفلازم {{repair}}.\nولو الإصلاح ما جاش، الـ {{defective molecules}} بتتراكم وبتغيّر الـ {{metabolism}}.\nولو المعيب هو الـ {{DNA}} ممكن تتكون {{cancer cell}}.\nوالـ {{chromosomes}} ممكن تكسر وتلزق وتلتف، والمكسور يرتب نفسه من جديد أو يلزق في غيره.\nوالنتيجة {{mutations}} أو موت الـ {{cell}}." },
        { w: 2, t: "الـ {{α-particles}} هي {{helium nuclei}}، فيها {{2}} {{protons}} و {{2}} {{neutrons}}.\nموجبة، وبتنبع في تحلل الـ {{nuclides}} التقيلة زي {{uranium}} و {{radium}}." },
        { w: 2, t: "الـ {{neutrons}} كتلتها زي الـ {{proton}} بس بدون {{charge}}، فمينفعش تتعجل كهربيًا.\nبتتعمل بقذف {{target}} بـ {{charged particle}} عالي الـ {{energy}} أو كمنتج ثانوي للـ {{fission}}.\nوعشان كده موجودة بكثرة في الـ {{reactors}}." },
        { w: 2, t: "الـ {{mutation frequency}} بتزيد مع الـ {{dose}} بعلاقة {{linear}}، بس مش {{linear}} في الجرعات الصغيرة.\nوالـ {{dose rate}} نفسه مش بيأثر على معدل الـ {{mutations}}." },
      ]
    },
    bio3: {
      title: "العوامل اللي بتعدّل تأثير الإشعاع وحساسية الأنسجة",
      kicker: "مراجعة محاضرة 3",
      quiz: 15,
      recall: 6,
      items: [
        { w: 4, t: "الـ {{LET}} هي الـ {{energy}} اللي الإشعاع بينقلها للـ {{tissue}} لكل وحدة طول من مساره، ووحدتها {{keV/µm}}.\nوهي دالة في الـ {{charge}} والـ {{velocity}}: بتزيد لما الـ {{charge}} تزيد، وبتقل لما الـ {{velocity}} تزيد.\nعشان كده الـ {{α-particles}} بطيئة وموجبة، فالـ {{LET}} بتاعها عالي.\nوالـ {{beta particles}} سريعة وسالبة، فالـ {{LET}} بتاعها منخفض." },
        { w: 4, t: "الـ {{absorbed dose}} هي الكمية الأساسية في الـ {{radiotherapy}}: الـ {{energy}} الممتصة من الشعاع لكل وحدة {{mass}}، ووحدتها الـ {{Gray}}.\nوبتتغير على طول المسار لأن الإشعاع بيبطأ والـ {{secondary scattering}} بيضيف {{energy}}.\nلكن الـ {{absorbed dose}} لوحدها مش كفاية للحماية.\nعشان كده بتتضرب في الـ {{radiation weighting factor}} {{WR}}، وتطلع الـ {{equivalent dose}}، ورمزها {{HT = Σ (D × WR)}}، بوحدة الـ {{Sievert}}.\nوالـ {{WR}} اسمه كمان {{quality factor}}، وبيتقارن بيه تأثير أنواع الإشعاع.\nالـ {{photons}} والـ {{electrons}} مرجعهم {{1.}}\nوالـ {{neutrons}} بيوصلوا {{20}} بين {{100 kV}} و {{2 MV}}.\nوالـ {{α}} والأنوية التقيلة {{20.}}" },
        { w: 3, t: "التأثيرات القاتلة بتزيد مع الـ {{LET}}.\nالإشعاع عالي الـ {{LET}} بينقل {{energy}} أكتر لكل وحدة طول، فاحتمال إصابة الـ {{DNA}} في وقت قصير بيبقى عالي.\nوجرعة من إشعاع {{high LET}} بتكون أكتر تدميرًا من نفس الجرعة من إشعاع {{low LET}} الكهرومغناطيسي.\nوالفرق ده سببه إن الـ {{protons}} والـ {{neutrons}} والـ {{α}} بيخسروا {{energy}} على مسافات أقصر بكتير من الـ {{X-rays}} والـ {{γ-rays}} بنفس الـ {{energy}}." },
        { w: 3, t: "الـ {{effective dose}} هي الـ {{equivalent dose}} مضروبة في الـ {{tissue weighting factor}} {{WT}}، وبالـ {{Sievert}} برضه.\nوالـ {{WT}} بتجمع {{1}} على الجسم كله.\nالـ {{gonads}} {{0.20.}}\nوالـ {{lung}} و{{bone marrow}} و{{stomach}} و{{colon}} {{0.12.}}\nوالـ {{thyroid}} و{{liver}} و{{oesophagus}} و{{breast}} و{{bladder}} {{0.05.}}\nو{{bone surface}} و{{skin}} {{0.01.}}\nوفايدتها إنها بتحوّل الخطر لرقم واحد، فتقدر تقارن أشعة صدر بـ {{CT}} بطن، وتعبّر عن تعرض جزء من الجسم كتعرض للجسم كله." },
        { w: 3, t: "الـ {{dose rate}} هو الـ {{dose}} في وحدة الزمن.\nوأثره ممكن يفرق أكتر من الـ {{dose}} نفسها.\nجرعة بتعمل ضرر ما بيتصلحش لو اتقالت بسرعة، ممكن الـ {{cell}} أو الجسم يعيشها لو نفس الـ {{dose}} اتوزعت على وقت أطول، لأن الـ {{repair}} بيلحق يشتغل.\nوده المبدأ اللي الـ {{fractionation}} كله قايم عليه." },
        { w: 3, t: "الـ {{overkill effect}} إن الـ {{RBE}} بيقل لما الـ {{LET}} يعدي {{100 keV/µm}}.\nوالسبب إن كثافة الـ {{ionization}} جوه الـ {{cell}} الواحدة بتبقى أكتر من حدثين الـ {{ionization}} اللي محتاجينهم لتعطيلها، فأي {{dose}} زيادة بتضيع.\nيعني الإشعاع الكثيف الـ {{ionization}} مش أكفأ في القتل الأقصى.\nوزيادة الـ {{LET}} عن الحد مش بتقتل أكتر، هي بتضيع {{dose}}." },
        { w: 3, t: "قانون {{Bergonié-Tribondeau}}: حساسية الـ {{tissue}} للإشعاع بتعتمد على تلاتة.\nكمية الـ {{cells}} الأقل تمايزًا، وكمية الـ {{cells}} اللي بتتقسم فعليًا، ومدة التكاثر النشط.\nعشان كده الإشعاع بيأثر في الـ {{undifferentiated cells}} كتيرة الانقسام أكتر بكتير من الـ {{differentiated cells}} اللي مش بتتقسم.\nوده اللي بيفسّر ليه الـ {{bone marrow}} و {{intestinal crypts}} وقاعدة الـ {{skin}} بتتضرر بدري وبجرعات صغيرة." },
        { w: 3, t: "الـ {{serial organ}} زي {{spinal cord}} و {{oesophagus}} و {{rectum}} و {{coronary arteries}} وحداتها الوظيفية في صف واحد، فتلف وحدة حرجة واحدة بيعمل {{complications}} في الـ {{organ}} كله.\nوالـ {{parallel organ}} زي {{lungs}} و {{liver}} و {{myocardium}} وحداتها جنب بعض، فتلف وحدة بيأثر فيها بس والـ {{organ}} بيفضل شغال.\nوده أساس التخطيط: غلطة عند الـ {{spinal cord}} مش بتتغافر، والـ {{lung}} بتتحمل فقد جزء." },
        { w: 2, t: "التأثير البيولوجي مش رقم ثابت للـ {{dose}}، هو بيتوقف على مجموعتين.\nالـ {{radiation characteristics}}: الـ {{energy}} والشدة والمحتوى.\nوالـ {{target characteristics}}: تركيب الـ {{tissue}} اللي اتشعّع، وسن الشخص وجنسه وحالته الصحية.\nوالضرر المحتمل بيتناسب طرديًا مع الـ {{energy}} اللي الإشعاع بيرسبها في المادة." },
        { w: 2, t: "عوامل الـ {{target}} أربعة.\nحساسية الـ {{tissues}} المختلفة.\nوقدرة الـ {{cell}} على الإصلاح، فالـ {{cells}} كتيرة الانقسام زي المكوّنة للدم في الـ {{bone marrow}} بتتأثر أكتر من نادرة الانقسام زي الـ {{connective tissue}} والـ {{fatty tissue}}.\nوطور الـ {{cell cycle}}، والـ {{G1}} و {{S}} و {{G2}} الأكتر حساسية و {{M}}.\nوعوامل {{metabolic}} زي تركيز الـ {{oxygen}} في الحجم اللي اتشعّع." },
        { w: 2, t: "الـ {{RBE}} هي جرعة الـ {{250 kV X-rays}} اللازمة لتأثير معين، مقسومة على جرعة الإشعاع المختبر اللازمة لنفس التأثير.\nوبيتحسب مقارنة بالـ {{LET}}.\nوالقاعدة العامة إنه بيطلع مع الـ {{LET}} لحد نقطة وبعدين ينزل." },
        { w: 2, t: "تصنيف {{Michalowski}}: الـ {{tissues}} الـ {{hierarchical}} ليها مقصورتين، متمايزة وغير متمايزة.\nوخلاياها نوع {{H}} بتتقسم باستمرار زي الـ {{stem cells}} والـ {{intestinal epithelium}}، فبترد بشكل حاد {{acute}}.\nوالـ {{tissues}} الـ {{flexible}} مفيهاش الفصل ده.\nوخلاياها نوع {{F}} بتموت مع بعض لما الـ {{tissue}} يتضرر وبتتقسم لو احتاجت، زي الـ {{liver}} والـ {{thyroid}}، وبترد متأخر {{late}}." },
        { w: 2, t: "استجابة الـ {{tissue}} بتيجي من الـ {{parenchymal cells}} والـ {{vascular stromal cells}} مع بعض.\nوالـ {{cells}} اللي مش بتتجدد زي الـ {{CNS}} والـ {{striated muscle}} أقل حساسية.\nوالضرر فيها غالبًا جاي من التأثير على الـ {{vascular stroma}} مش من الـ {{cells}} نفسها.\nوالـ {{dose}} اللي بتقتل معظم الـ {{stem cells}} بتشغّل {{repopulation}}، والـ {{mature cells}} الناتجة عنهم بتعيد وظيفة الـ {{tissue}}." },
      ]
    },
    bio4: {
      title: "الـ acute radiation syndrome والوفيات المبكرة والمتلازمة البادرية",
      kicker: "مراجعة محاضرة 4",
      quiz: 15,
      recall: 6,
      items: [
        { w: 5, t: "الوفيات المبكرة هي موت في أول أسابيع بيتنسب لتعرض واحد شديد.\nونوع الوفاة بيتحدد بالـ {{dose}}.\nفوق {{100}} {{Gy}} وفاة في {{24}} لـ {{48}} ساعة من انهيار عصبي وقلبي وعائي، وده الـ {{cerebrovascular syndrome}}.\nومن {{5}} لـ {{12}} {{Gy}} وفاة في حوالي {{9}} لـ {{10}} أيام مع {{bloody diarrhoea}} شديد و{{intestinal mucosa}} متآكلة، وده الـ {{gastrointestinal syndrome}}.\nومن {{2.5}} لـ {{5}} {{Gy}} وفاة بعد أسابيع لشهرين من تأثير على الـ {{blood-forming organs}}، وده الـ {{hematopoietic syndrome}} أو {{bone marrow death}}." },
        { w: 5, t: "الـ {{acute radiation syndrome}} بيمشي بأربع مراحل بالترتيب.\nالـ {{prodromal syndrome}}، بعدها الـ {{latent period}}، بعدها الـ {{manifest illness}}، والنهاية {{recovery}} أو {{death}}.\nالـ {{prodromal symptoms}} بتبان بسرعة بعد التشعيع وبتستمر فترة محدودة، وممكن تروق بعد كام يوم.\nوبعدها الـ {{latent period}} قبل ما الـ {{life-threatening syndrome}} تظهر." },
        { w: 5, t: "الـ {{prodromal symptoms}} بتختلف في وقت بدايتها وأقصى شدتها ومدتها وحجم الـ {{dose}}.\nفي جرعات من عشرات الـ {{gray}} كل اللي اتعرضوا بيظهروا كل المراحل في {{5}} لـ {{15}} دقيقة.\nوالـ {{reaction}} بيوصل قمته عند {{30}} دقيقة تقريبًا ويفضل كام يوم.\nوالاستجابة البادرية الشديدة معناها {{prognosis}} سيء: على الأقل فترة طويلة من {{acute hematologic aplasia}} مع {{infection}} و {{anaemia}} و {{haemorrhage}} ممكن تكون قاتلة.\nوفي جرعة الـ {{LD50}} الأعراض الأساسية هي {{anorexia}} و {{nausea}} و {{vomiting}} وتعب سريع.\nأما الإسهال الفوري مع الـ {{fever}} وهبوط الـ {{blood pressure}} فمعناه جرعة فوق قاتلة {{supralethal}}." },
        { w: 3, t: "أفضل وأهم تحليل معملي مبكر لتقدير مستوى التعرض هو نقص عدد الـ {{absolute lymphocyte count}}.\nوالسبب إن الـ {{circulating lymphocytes}} من أكتر سلالات الـ {{cells}} حساسية للإشعاع، وبتنزل بعد تعرض قد يكون {{0.5}} {{Gy}} بس.\nوده بيبان في المرحلة البادرية قبل باقي علامات الضرر الدموي." },
        { w: 3, t: "في حالة {{1964}}: راجل {{38}} سنة في مصنع استرجاع {{uranium-235}}، وجرعة الـ {{whole body}} المقدّرة حوالي {{88}} {{Gy}}، منها {{22}} {{Gy}} {{neutrons}} و {{66}} {{Gy}} {{gamma}}.\nشاف وميض واتقذف لورا واتلخبط من غير ما يفقد الوعي، وجري {{200}} ياردة لمبنى تاني.\nوبعدها على طول تقلصات بطنية وصداع وقيء وإسهال دموي لا إرادي، ومات بعد {{49}} ساعة من الحادث.\nالحالة دي بتوضح إنه رغم إن كل الـ {{organs}} اتضررت، الضرر الوعائي الدماغي بيقتل بسرعة أكبر من إن فشل الأجهزة التانية يبان." },
        { w: 3, t: "الـ {{intestine}} بتفشل لأن الـ {{gastrointestinal epithelium}} نسيج {{self-renewal}} كلاسيكي.\nالـ {{stem cells}} في الـ {{crypts}} بتتقسم بسرعة وبتدي خلايا بتتمايز وتغطي الـ {{villi}}.\nجرعة حوالي {{10}} {{Gy}} بتقتل خلايا الـ {{crypts}} فبتقطع إمداد الخلايا للـ {{villi}}.\nفالـ {{villi}} بتضمر والـ {{barrier}} اللي بين الـ {{blood}} ومحتوى الـ {{intestine}} بيتكسر، وهو طبقة خلية واحدة.\nوالنتيجة فقد سوائل وعدوى ضخمة." },
        { w: 2, t: "بيانات الـ {{ARS}} جاية من مصادر كتير.\nتجارب الحيوانات بتدي الجزء الأكبر، وهي السبب الأساسي في فهم ميكانيزمات الموت بعد تشعيع الـ {{whole body}}.\nوعلى مستوى البشر البيانات جاية من خبرة الـ {{radiotherapy}}، ومن ناجي {{Hiroshima}} و {{Nagasaki}} {{1945}}، ومن ضحايا حوادث منشآت نووية محدودة زي {{Chernobyl}} وحادث {{Tokaimura}} في اليابان." },
        { w: 2, t: "سبب الموت في الـ {{gastrointestinal}} والـ {{hematopoietic syndromes}} واحد: استنزاف الـ {{stem cells}} في نسيج حيوي {{self-renewal}} حرج، الـ {{intestinal epithelium}} في المتلازمة المعوية، والـ {{circulating blood cells}} في المتلازمة الدموية.\nأما السبب المحدد للموت في الـ {{cerebrovascular syndrome}} فمش واضح تمامًا، والموت بيتنسب لأحداث جوه الـ {{CNS}}.\nبس لو أشععنا الـ {{head}} لوحدها محتاجين جرعة أعلى بكتير للقتل، وده معناه إن تأثير باقي الجسم مش مهمل.\nوفيه رأي إن السبب المباشر تلف الـ {{microvasculature}} اللي بيزود محتوى الـ {{fluid}} في الـ {{brain}} ويرفع الـ {{pressure}} جوه الـ {{skull}}." },
        { w: 2, t: "أعراض الـ {{prodromal syndrome}} مجموعتين.\nالـ {{gastrointestinal}}: {{anorexia}} و {{nausea}} و {{vomiting}} و {{diarrhoea}} و {{intestinal cramps}} و {{salivation}}، وفقد سوائل و {{dehydration}} ونقص وزن.\nوالـ {{neuromuscular}}: تعب سريع {{easy fatigability}} و {{apathy}} أو {{listlessness}} و {{sweating}} و {{fever}} و {{headache}} و {{hypotension}}." },
        { w: 2, t: "مدة الـ {{latent period}} بتتناسب عكسيًا مع الـ {{dose}}.\nكام ساعة في التعرض العالي، أو أسبوعين وأكتر في التعرض الأقل، والمريض فيها ممكن يبان ويحس إنه كويس.\nوغياب الـ {{latent period}} خالص، يعني تدهور متواصل على طول من الـ {{prodromal symptoms}} للمرض الظاهر، علامة إن الـ {{dose}} عالية جدًا." },
        { w: 2, t: "الـ {{cerebrovascular syndrome}}: جرعة الـ {{whole body}} حوالي {{100}} {{Gy}} {{gamma}} أو ما يعادلها {{neutrons}} بتموّت في {{24}} لـ {{48}} ساعة.\nكل الـ {{organs}} متضررة بشدة، والـ {{gastrointestinal}} والـ {{haemopoietic systems}} كانوا هيفشلوا لو المريض عاش، بس الضرر الوعائي الدماغي بيقتل بسرعة أكبر من إن الفشل ده يبان.\nالأعراض: قيء وغثيان شديد في دقايق، بعدها {{disorientation}} وفقد تنسيق الحركة العضلية و {{respiratory distress}} و {{diarrhoea}} و {{convulsive seizures}} و {{coma}} ثم الموت." },
        { w: 2, t: "الـ {{gastrointestinal syndrome}}: تعرض الـ {{whole body}} فوق {{10}} {{Gy}} {{gamma}} أو ما يعادله {{neutrons}} بيوصل في معظم الثدييات لأعراض المتلازمة المعوية والموت بعد كام يوم، عادة بين {{3}} و {{10}} أيام.\nالأعراض {{nausea}} و {{vomiting}} و {{diarrhoea}} مستمر، مع فقد شهية وخمول.\nوالإسهال المستمر كام يوم علامة سيئة، لأن معناه جرعة فوق {{10}} {{Gy}} اللي بتبقى قاتلة حتمًا.\nومفيش حالة مسجلة لإنسان عاش بعد جرعة أكتر من {{10}} {{Gy}}." },
      ]
    },
    bio5: {
      title: "المتلازمات الـ haematopoietic والـ pulmonary والـ cutaneous والتأثيرات المتأخرة",
      kicker: "مراجعة محاضرة 5",
      quiz: 14,
      recall: 4,
      items: [
        { w: 5, t: "الإشعاع بيعمل نوعين ضرر مختلفين تمامًا.\nالأول {{deterministic}}: {{cells}} بتُقتل وتتشال من الـ {{tissue}} أو الـ {{organ}}، زي الوفاة بعد تشعيع الجسم كله، وشدته بتزيد مع الـ {{dose}}، وله {{practical threshold}}، واحتمال حدوثه بيزيد مع الـ {{dose}}.\nوالتاني {{stochastic}}: {{cells}} مش بتموت بس بتتغير أو بتتحول {{mutated}}، زي السرطان والتأثيرات الوراثية، وشدته مستقلة عن الـ {{dose}}، ومفيش له {{threshold}}، واللي بيزيد مع الـ {{dose}} هو {{probability of occurrence}} بس.\nوالأسماء دي من الـ {{ICRP}}." },
        { w: 4, t: "الـ {{haematopoietic syndrome}} في جرعات {{2.5}} لـ {{5 Gy}}.\nالـ {{mitotically active precursor cells}} في الـ {{bone marrow}} بتتعقم، فإمداد الـ {{red cells}} والـ {{white cells}} والـ {{platelets}} الناضجة بيقل.\nونزول الـ {{blood count}} بيتأخر أسابيع، لأن التأثير الكامل بيبان لما الـ {{mature circulating cells}} تبدأ تموت وإمداد الـ {{cells}} الجديدة من الـ {{depleted precursors}} يبقى مش كفاية يعوّضها.\nوفي الإنسان علامات الضرر الدموي والتعافي أبطأ بكتير من باقي الثدييات: {{peak death}} حوالي {{30}} يوم، والوفيات بتستمر لحد {{60}} يوم." },
        { w: 4, t: "حالة {{Litvinenko}}: ضابط سابق في الأمن الروسي، اتقتل بجرعة ضخمة من {{polonium-210}} غالبًا في الأكل.\nمرض في {{1}} نوفمبر {{2006}} ومات في {{23}} نوفمبر، يعني بعد أكتر من {{3}} أسابيع، بأعراض الـ {{haematopoietic syndrome}} الكلاسيكية: تساقط شعر و {{erythema}} وموت بسبب فقد عناصر الدم الدايرة.\nوالسبب إن الـ {{α-particles}} مش بتعدي ورقة ولا {{epidermis}} الـ {{skin}}، فمصدر {{alpha}} ميقدرش يعمل ضرر كبير إلا لو ات {{ingested}}.\nوساعتها بيحط كل الـ {{energy}} بتاعته في مسار قصير جدًا جوه الـ {{tissues}}." },
        { w: 4, t: "الـ {{cutaneous radiation injury}} ممكن تصاحب المتلازمات التانية وتعملها {{complications}}.\nوممكن تحصل من غير {{ARS}} خالص، لأن الـ {{β-particles}} غير النافذة والـ {{low-energy photons}} ممكن تحط {{dose}} زيادة في الـ {{integument}} لوحده.\nوبتظهر في ساعات أو مش بتبان لأسابيع حسب الـ {{dose}}.\nوترتيب اللي الـ {{skin}} بيبينه: {{itching}} و {{tingling}} أول حاجة قبل أي حاجة ظاهرة.\nبعدها {{epilation}}، لأن بصيلة الشعر من أكتر تراكيب الـ {{skin}} حساسية.\nبعدها {{erythema}} ثم {{oedema}} من تمدد الـ {{capillaries}} وتسريبها.\nبعدها {{dry desquamation}} وبعدها {{wet desquamation}} لما الفقد يوصل لكامل سمك الـ {{epidermis}}.\nوأخيرًا {{ulceration}} و {{necrosis}} لما الـ {{blood vessels}} بتتدمر.\nوالعتبات: {{epilation}} حوالي {{3 Sv}}، و {{erythema}} حوالي {{6 Sv}}.\nوفوق {{10 Sv}} الضرر بيسوء تدريجيًا عبر {{dry desquamation}} و {{wet desquamation}} و {{bullae}} و {{ulceration}} و {{necrosis}}، وبيبقى مؤلم زي حروق الدرجة التانية وبيهدد الحياة مع العدوى." },
        { w: 3, t: "الـ {{latent period}} اسم مش مناسب خالص.\nالمريض فيها بيبقى من غير أعراض، بس أهم نتايج التعرض اللي بتوصل للتأثير القاتل بتكون شغالة فيها.\nوبعد حوالي {{3}} أسابيع من التعرض يبدأ المرض الظاهر: قشعريرة وتعب و {{petechial haemorrhage}} في الـ {{skin}} و {{ulceration}} في الـ {{mouth}}، مع {{epilation}} في نفس الوقت.\nوالموت بيحصل في المرحلة دي إلا لو الـ {{bone marrow}} بدأ يتجدد في الوقت المناسب.\nوالعدوى سبب مهم للموت بس ممكن السيطرة عليها بدرجة كبيرة بالمضادات الحيوية." },
        { w: 3, t: "الـ {{pulmonary syndrome}}: ناس اتعرضوا لـ {{8 Gy}} أو أكتر وعاشوا الـ {{haematopoietic syndrome}} بعلاج مكثف بالمضادات الحيوية ونقل الدم و {{haematopoietic growth factors}}، ماتوا بعدها بفترة طويلة عند حوالي {{130}} يوم بـ {{inflammatory pneumonitis}}.\nمثال في بيلاروسيا {{1994}} واتنين من حادث توكايمورا {{1999.}}\nوالـ {{pulmonary syndrome}} دي مش ظهرت في {{A-bomb survivors}}، لأن أي حد اتعرض لـ {{8 Gy}} مات في {{30}} لـ {{60}} يوم من الـ {{haematopoietic syndrome}}، فمعمرش لحد ما مضاعفات الـ {{lung}} تبان.\nوالـ {{LD50}} بتتحسن بالعلاج: {{4 Gy}} بدون علاج، {{7 Gy}} بمضادات حيوية وتمريض، {{9.5 Gy}} بعوامل النمو." },
        { w: 2, t: "حالة {{Los Alamos}} {{1945}}: أول واحد يموت بالـ {{ARS}}.\nراجل {{26}} سنة في {{criticality accident}} في مارس {{1945}}، تعرض جسم كله لخليط {{neutrons}} و {{γ-rays}} بجرعة مكافئة مقدّرة {{6.35 Sv}}، وإيده اليمين خدت {{200 Gy}} والشمال {{30 Gy}}.\nعدد الـ {{red cells}} اتغير قليل لحد موته، والـ {{platelets}} نزلت وبعدين رجعت بنقل دم ونزلت تاني.\nوكان فيه الارتفاع الأولي المميز في الـ {{granulocyte count}} اللي بعدين نزل للصفر وقت موته." },
        { w: 2, t: "نتايج نقص عناصر الدم.\nنقص الـ {{granulocytes}} بيعمل عدوى وحمى وخلل في مناعة الجسم.\nونقص الـ {{platelets}} بيعمل نزيف وممكن {{anaemia}} من النزيف.\nأما الـ {{anaemia}} من نقص الـ {{red cells}} فعادة مش بتحصل." },
        { w: 2, t: "في الإنسان جرعة الـ {{haematopoietic death}} بتتكتب {{LD50/60}} مش {{LD50/30}}.\nوالسبب إن الوفيات البشرية بتكمل لحد {{60}} يوم وذروتها عند {{30}} يوم.\nبينما في الفئران {{LD50/30}}، لأن ذروة الوفاة عندها {{10}} لـ {{15}} يوم وتخلص بـ {{30}} يوم." },
        { w: 2, t: "الـ {{radiation burn}} الموضعي بيختلف عن الحرق الحراري والكيميائي في حاجتين.\nالتأخير بين التعرض والتأثير، وميله للانهيار المتكرر حتى بعد ما تتكون الندبة.\nوالحالة الأولى في {{1945}}، جرعة جسم كله حوالي {{6 Sv}} وإيديه جرعة أعلى بكتير، ماتت يوم {{28}} من فشل الـ {{bone marrow}}، بعد ما الضرر في جلد إيديه وأوعيتها الدقيقة عمل عذاب كبير قبل الموت." },
        { w: 1, t: "التأثيرات المتأخرة بتيجي بعد فترة طويلة من التعرض، سواء بعد ما تروق متلازمة حادة من جرعة واحدة كبيرة أو بعد جرعات صغيرة كتيرة على فترة.\nوهي {{somatic}} أو {{genetic}} حسب الـ {{cells}} المعنية.\nالـ {{somatic effects}} بتظهر في صورة {{carcinogenesis}} و {{life-shortening}} و {{cataractogenesis}} و {{embryologic damage}}.\nوالـ {{genetic effects}} بتظهر كتشوهات في النسل.\nواللوكيميا كانت أول خباثة اتربطت بالتعرض للإشعاع عند {{A-bomb survivors}}، وليها أعلى {{relative risk}}.\nوخطرها بيزيد مع الـ {{dose}} لحد حوالي {{3 Sv}}، والخطر لكل وحدة جرعة عند {{1 Sv}} حوالي {{3}} مرات اللي عند {{0.1 Sv}}.\nوالـ {{thyroid}} حساس جدًا في الأطفال وأقل بكتير في الكبار.\nوالـ {{breast cancer}} بيتعمل بتردد عالي، والمجموعات اللي منها بيتقدّر الخطر تلاتة: ناجيات {{Hiroshima}} و{{Nagasaki}}، ومريضات {{Nova Scotia sanatorium}} بالـ {{fluoroscopy}} المتكرر، والنساء اللي اتعالجوا من {{postpartum mastitis}}.\nوالـ {{fluoroscopy}} المتكرر ده كان {{0.04}} لـ {{0.2 Gy}} لكل جلسة، وأكتر من {{100}} جلسة، والـ {{postpartum mastitis}} كان بجرعات {{1}} لـ {{6 Gy}}." },
      ]
    },
    mri1: {
      title: "أساسيات الـ MRI physics: المغناطيس والـ proton والـ precessional frequency",
      kicker: "مراجعة محاضرة 1",
      quiz: 10,
      recall: 4,
      items: [
        { w: 5, t: "الـ {{B0}} هو الـ {{main magnetic field}} بتاع الجهاز.\nالـ {{protons}} في الجسم بتلف عشوائي.\nولما الجسم يدخل الـ {{magnetic field}}، محاورها بتتصف مع اتجاه الـ {{B0}}.\nزي ما إبرة البوصلة بتتصف مع مجال الأرض.\nوفيها {{protons}} في {{parallel alignment}}.\nوفيها {{protons}} في {{anti-parallel alignment}}.\nومهم: الـ {{protons}} مش بتتحرك فيزيائيًا جوه الجسم.\nاللي بيتغير هو محاورها بس.\nالـ {{parallel alignment}} أكتر شيوعًا.\nوالـ {{anti-parallel alignment}} أقل شوية." },
        { w: 5, t: "الـ {{RF pulse}} بيعمل {{tip}} للـ {{protons}} اللي على الـ {{on-resonance}}.\nوالـ {{tip}} ده بيبعدها عن اتجاه الـ {{B0}}.\nوالـ {{on-resonance}} معناها نفس الـ {{frequency}} بتاعة الـ {{RF pulse}}.\nفالـ {{RF pulse}} بيأثر فيه." },
        { w: 4, t: "الـ {{NMR}} اتلاحظ أول مرة في آخر التلاتينيات.\nوالاستخدام الطبي مجاش قبل السبعينيات.\nوفي {{1973}} {{Paul Lauterbur}} بيّن إن الـ {{NMR}} ينتج صور.\nوفكرته اللي بتتسأل هي إنه غيّر الـ {{field strength}}.\nفاختلفت الـ {{signal}} من {{atom}} للتاني، ومن الفروق دي بنى الصورة.\nوأول جهاز اتصور بيه إنسان اتبنى في نيويورك سنة {{1977}}.\nوهو أول {{whole-body scanner}}.\nو {{Lauterbur}} و {{Mansfield}} خدوا نوبل الطب سنة {{2003}}." },
        { w: 3, t: "الـ {{field strength}} بتتقاس بالـ {{Tesla}}.\nومعظم أجهزة المستشفيات على {{1.5}} أو {{3 T}}.\nوللمقارنة، مجال الأرض حوالي {{0.00006 T}}.\nيعني جهاز {{3 T}} أقوى من مجال الأرض بحوالي {{60,000}} مرة.\nوعشان كده الأمان الصارم مطلوب.\nالـ {{magnetic field}} ده بيجذب الـ {{ferromagnetic materials}}." },
        { w: 2, t: "الـ {{MRI}} هو الـ {{magnetic resonance imaging}}.\nبيستخدم {{magnet}} قوي و {{radio waves}}.\nالـ {{magnet}} والـ {{radio waves}} بيغيّروا الـ {{spin}} بتاع ذرات الجسم.\nو{{radio signals}} بتلتقط التغييرات الصغيرة دي.\nوالكمبيوتر بيبني صور للـ {{soft tissues}}.\nوالتأثير ده اسمه الـ {{nuclear magnetic resonance}}، واسمه المختصر {{NMR}}.\nوأهم نقطة عملية إن الـ {{MRI}} مش بيستخدم {{ionising radiation}}.\nعكس الـ {{X-ray}} والـ {{CT}}." },
        { w: 2, t: "الـ {{precessional frequency}} هي معدل لفة الـ {{protons}}.\nوبتعتمد على الـ {{field strength}}.\nكل ما الـ {{magnetic field}} يبقى أقوى، الـ {{protons}} بتلف أسرع.\nوالـ {{B0}} بيعمل حاجتين مش حاجة واحدة.\nبيحدد الـ {{alignment}} بتاعها، وبيحدد الـ {{precessional frequency}}." },
        { w: 2, t: "الصورة بتطلع مفصلة لأن الجسم حوالي {{65%}} {{water}}.\nوالـ {{water}} فيه {{hydrogen}} كتير، فالـ {{signal}} اللي بنقيسها كتير.\nوالـ {{MRI}} بيقيس كمية الـ {{water}} في الـ {{tissues}} المختلفة.\nوبيعمل خريطة لمكان الـ {{water}} ده، ومنها بيبني الصورة.\nوجزيء الـ {{water}} {{H2O}} فيه ذرتين {{hydrogen}} وذرة {{oxygen}}.\nوالـ {{hydrogen}} هو المهم: نواته {{proton}} واحد بشحنة موجبة بيلف حوالين محوره.\nوالـ {{charge}} اللي بتلف بتتصرف كـ {{magnet}} صغير جدًا." },
        { w: 1, t: "في الظروف العادية الـ {{protons}} دي بتلف عشوائي، ومن غير {{magnetic field}} قوي مفيش {{alignment}}." },
      ]
    },
    ct1: {
      title: "أساسيات الـ CT: المبدأ والتاريخ والأجيال",
      kicker: "مراجعة محاضرة 1",
      quiz: 11,
      recall: 6,
      items: [
        { w: 7, t: "الأجيال الأولى كلها translate-rotate.\nالأول {{pencil beam}} وكاشف واحد، أو اتنين لو الشريحة مزدوجة.\nبيمشي عرض المريض، ويلف درجة واحدة، ويكررها {{180}} مرة.\nفالشريحة تاخد {{4.5}} لـ {{5}} دقيقة، والمسح محدود بالراس.\nالتاني مروحة ضيقة {{3}} لـ {{10}} درجات و {{5}} لـ {{30}} كاشف بخطوات دوران أكبر.\nفنزل الوقت لـ {{20}} ثانية لحد دقيقتين، وسمح بأول تصوير للجسم مع كتم النفس.\nالتالت rotate-rotate بمروحة {{40}} لـ {{55}} درجة بتغطي المريض كله و {{500}} لـ {{1000}} كاشف قصاد الأنبوب.\nفالدورة بقت {{0.25}} لـ {{1}} ثانية.\nبس عيبه الـ {{ring artifact}}: كل كاشف بيشوف نفس الحلقة طول الوقت، فكاشف واحد بايظ بيرسم حلقة في الصورة.\nالرابع rotate-stationary بحلقة {{1200}} لـ {{4800}} كاشف ثابتة، والأنبوب بس هو اللي بيلف.\nفشال الـ {{ring artifact}}، بس غالي وبيستقبل scatter أكتر ومش متوافق مع الـ multislice.\nوالترتيب اللي بيتسأل عليه: {{pencil beam}} ← narrow fan ← rotate-rotate ← rotate-stationary ← electron beam ← helical ← multislice." },
        { w: 5, t: "الرياضيات قبل الجهاز.\nJohann Radon سنة {{1917}} أثبت إن أي جسم ممكن يتبنى من تكاملاته على الخطوط، وده الـ {{Radon transform}}.\nوالقبلها كان الـ {{conventional tomography}} أو stratigraphy بتاع Vallebona في التلاتينيات، بيلف الأنبوب والفيلم في اتجاهين متعاكسين حوالين fulcrum، فبيشوّش الطبقات التانية مش بيشيلها.\nAllan Cormack في كيب تاون {{1963}} لـ {{1964}} عمل خوارزميات إعادة البناء على phantoms، لأنه كان محتاج خرائط توهين دقيقة للتخطيط العلاجي.\nو Godfrey Hounsfield في EMI عمل أول موديل {{1967}} لـ {{1971}} على سرير مخرطة بمصدر americium-{{241}} وكاشف واحد.\nالمسح كان {{9}} أيام وإعادة البناء ساعتين ونص، ولما حط أنبوب أشعة بقى {{9}} ساعات.\nأول مسح إكلينيكي {{1}} أكتوبر {{1971}} في Atkinson Morley بلندن على {{EMI Mark I}} مع د. James Ambrose، لمريضة عندها {{41}} سنة، والصورة ورّت ورم كيسي في الفص الجبهي الشمال.\nونوبل {{1979}} في الطب لـ Hounsfield و Cormack عن تطوير الـ {{computer assisted tomography}}، وولا واحد فيهم معاه شهادة طب ولا دكتوراه." },
        { w: 3, t: "الخامس electron beam: مفيش أجزاء متحركة، وشعاع إلكترون بينحرف على أربع أهداف تنغستن، فالشريحة في {{33}} لـ {{50}} مللي ثانية.\nواتعمل للقلب والـ {{calcium scoring}}.\nالسادس helical: الـ {{slip rings}} شالت الكابلات، فالدوران والتعريض بقوا مستمرين مع حركة الطاولة.\nوالنتيجة helix وحجم كامل في نفس واحد.\nالسابع multislice: cone beam واسع على z ومصفوفة كواشف {{16}} لـ {{640}} صف، فشرائح رفيعة كتير في اللفة وvoxels مكعبة أقل من مللي، ويصوّر القلب كله في نبضة." },
        { w: 3, t: "الفيلم العادي بيرمي الحجم التلاتي على مستقبل مستوى، فبيطلع تلات مشاكل.\nالـ superimposition: تراكيب فوق بعضها بتعمل {{anatomical noise}} وتخبي آفة صغيرة ورا ضلع أو عمود فقري.\nالـ contrast: مش بيفصل نسيجين فرقهم أقل من {{5}} لـ {{10%}}.\nوالـ quantification: سطوع النقطة مجموع كل حاجة على المسار، فمفيش رقم بيخص النسيج.\nوالحل هندسي: الأنبوب والكواشف بيلفوا {{360}} درجة حوالين شريحة رقيقة، فبياخدوا {{transmission profiles}} من كل زاوية، والكمبيوتر بيعزل كل voxel ويشيل اللي فوقه وتحته." },
        { w: 3, t: "الفيلم محتاج {{subject contrast}} حوالي {{5}} لـ {{10%}} عشان يبان، والـ CT بيفصل {{0.25}} لـ {{0.5%}}، يعني أحسن {{10}} لـ {{20}} مرة.\nوالتلات حاجات اللي بيعملوا ده: الـ collimation قبل وبعد المريض بيقطع الـ scatter، والكواشف عالية الكفاءة بتلقط فروق توهين صغيرة، والنظام بيفصل الفرق الصغير نفسه.\nوعشان كده المادة الرمادية والبيضاء والـ CSF بيبانوا تلات درجات مختلفة في مسح المخ." },
        { w: 3, t: "كل حاجة بتعدي على تلات مراحل.\nالـ acquisition: الشعاع بيتولد ويتكولم، والتوهين بيعتمد على {{atomic number}} و {{mass density}} و {{electron density}}، والكواشف بتقيس الشدة النافذة، والـ DAS بيحولها أرقام.\nالـ reconstruction: {{array processors}} و {{filtered back projection}} أو iterative بتحل ملايين المعادلات، وتدي كل pixel في مصفوفة {{512}}×{{512}} قيمة توهين.\nالـ display: الـ {{CT numbers}} بتتحول لـ {{256}} مستوى رمادي، والـ windowing بيختار مدى المخ أو الرئة أو العظم من نفس المسح، والـ MPR و {{3}}D من الداتا الحجمية.\nوالترتيب منطقي: الجهاز بيجمع أرقام، والكمبيوتر بيرسم، والشبكة بتحفظ في PACS." },
        { w: 2, t: "كل pixel بيمثل voxel حقيقي، ومعامل توهينه بيتحسب ويتعاير على الماء، فالرقم ثابت لكل نسيج.\nهواء -{{1000}}، دهن -{{50}} لـ -{{100}}، ماء {{0}}، عظم +{{700}} لـ +{{3000.}}\nوالأرقام دي هي اللي خلت الصورة quantitative بدل وصفية." },
        { w: 2, t: "الاسم هو التعريف.\ncomputed يعني الصورة بتتحسب وتتعاد بناءها بالكمبيوتر مش بتقع على فيلم، وtomo شريحة، وgraphy رسم.\nوكان اسمه CAT، والـ axial اتشالت لأنه بقى بيعيد البناء في أي مستوى وبحجم كامل.\nوالتعريف العملي: شعاع fan أو cone رفيع محدود بالكوليمشن، وكواشف صلبة حساسة، وإعادة بناء رياضية من المسقطات، فبتطلع صور مقطعية ومتعددة المستويات بدون superimposition." }
      ]
    },
    ct2: {
      title: "الصورة الرقمية وإعادة البناء وفيزياء الجهاز",
      kicker: "مراجعة محاضرة 2",
      quiz: 12,
      recall: 6,
      items: [
        { w: 5, t: "الـ {{eye}} بتفرق {{30}} لـ {{40}} {{grey level}} بس، والمسح فيه لحد {{4096}} قيمة {{HU}}.\nفالـ {{windowing}} بيضغط المدى ده في {{256}} {{grey level}}.\nالـ {{level}} مركز النافذة وبيظبط السطوع: ترفعه الصورة تغمق، وتوطيه تفتح.\nوالـ {{width}} مدى الـ {{HU}} اللي بيتحول لرمادي وبيظبط الـ {{contrast}}.\n{{width}} ضيق يعني {{contrast}} عالي، لأن مدى صغير بيتوزع على كل الدرجات، وواسع يعني {{contrast}} منخفض.\nوالإعدادات اللي بتتحفظ: الـ {{brain}} {{level}} +{{35}} لـ +{{40}} و {{width}} {{80}} لـ {{100}}، والـ {{bone}} +{{300}} لـ +{{400}} و {{1500}} لـ {{2000}}، والـ {{lung}} -{{600}} لـ -{{700}} و {{1200}} لـ {{1500}}، والـ {{abdomen}} +{{40}} لـ +{{60}} و {{350}} لـ {{400.}}\nومهم: مسح واحد وداتا واحدة، والـ {{windowing}} طريقة عرض مش إعادة بناء." },
        { w: 5, t: "الـ {{back projection}} البسيط بيرجع الـ {{profiles}} على نفس الأشعة، فالأشعة بتتقاطع وتتجمع وتطلع نجمة هندسية تشوّه الصورة.\nالحل الـ {{filtered back projection}}: الـ {{projections}} بتتعملها {{convolution}} بفلتر {{ramp}} أو {{kernel}} ناعم قبل ما ترجع للـ {{matrix}}، فالحواف تتصلح والسرعة تفضل ميزته.\nوكان الـ {{gold standard}} سنين.\nوالـ {{kernel}} اختيار تشخيصي مش تقني بس: حاد زي {{bone}} أو {{high-resolution}} بيرفع الترددات العالية ويحّد الحواف بس بيزود الضوضاء، وناعم زي {{soft tissue}} بيكبت العالي فيقلل الضوضاء وينعم الحواف.\nوحدود الـ {{FBP}}: حساس للضوضاء لما الـ {{photons}} تقل في المسح منخفض الجرعة، و{{streak artifacts}} من {{photon starvation}} في المناطق الكثيفة زي حشو الأسنان والـ {{shoulders}}، وحساس للحركة والمعدن.\nوالـ {{iterative reconstruction}} بتقارن المقاس بالمحسوب من صورة مبدئية وتصحح لحد ما تتقارب، فنزلت الضوضاء والـ {{streaks}} وسمحت بجرعة أقل {{50}} لـ {{75%}} من غير ما تخسر الجودة التشخيصية.\nوالـ {{MBIR}} بيضيف موديل للجهاز نفسه: الـ {{focal spot}} وهندسة الـ {{detector}} والـ {{scatter}} وإحصاءات الضوضاء.\nوالـ {{deep learning reconstruction}} شبكات اتدربت على صور جرعة عالية، بتنضف الصورة بسرعة قريبة من اللحظية." },
        { w: 4, t: "الصورة الرقمية {{matrix}} أرقام.\nالـ {{pixel}} أصغر عنصر وبيمثل السطوع، والـ {{matrix}} عادة {{512}}×{{512}} أو {{1024}}×{{1024.}}\nوالـ {{voxel}} هو الكتلة التلاتية اللي الـ {{pixel}} بيمثلها، ويساوي مساحة الـ {{pixel}} في سُمك الشريحة، فشرائح أرفع يعني {{voxels}} أصغر وتفاصيل أحسن على {{z}}.\nوالقانون: {{pixel size = FOV ÷ matrix size}}.\nفلو الـ {{matrix}} ثابتة وصغّرت الـ {{FOV}}، الـ {{pixel}} يصغر والتفاصيل تزيد، زي ما بيحصل في الـ {{thyroid}} أو الـ {{inner ear}}.\nو{{matrix}} أكبر يعني تفاصيل أحسن، بس ضوضاء أكتر وحساب أتقل." },
        { w: 4, t: "الـ {{detector}} بيطلع {{current}} متصل والكمبيوتر بيفهم أرقام.\nفالسلسلة: {{photons}} ← {{detector}} {{scintillation}} أو {{gas}} ← {{analog signal}} ← تكبير وتكامل ← {{ADC}} ← {{raw data matrix}} اسمها {{sinogram}}.\nوالتحويل خطوتين.\nالـ {{sampling}} بمعدل لازم يكون ضعف أعلى {{spatial frequency}} في الجسم، وده الـ {{Nyquist}}.\nوالـ {{quantization}} بيرمي السعة على قيم صحيحة تمثل {{grey levels}}.\nعينات قليلة يعني {{aliasing}}، خطوط منحنية حوالين الصورة، ومستويات قليلة يعني {{banding}}.\nوالـ {{sinogram}} هو الداتا الخام مرسومة: موضع الـ {{detector}} على محور، وزاوية الـ {{projection}} من {{0}} لـ {{360}} درجة على المحور التاني، فبتطلع شكل موجي مميز." },
        { w: 4, t: "عشان الداتا حجمية، بتتقطع تاني في أي مستوى من غير إعادة مسح.\nالـ {{MPR}}: الـ {{axial}} هو مستوى الاكتساب، والـ {{coronal}} بيفصل أمامي/خلفي، والـ {{sagittal}} يمين/شمال، وفيه {{oblique}} كمان.\nوالـ {{MIP}} بياخد أعلى {{voxel}} توهين على كل شعاع، وده أساس الـ {{CT angiography}}.\nوالـ {{MinIP}} بياخد الأقل فبيبرز {{air trapping}} في الشعب أو الـ {{biliary tree}}.\nوالـ {{SSD}} بيرسم السطح الخارجي للـ {{bone}} أو الأعضاء عند حد {{HU}} معين.\nوالـ {{VR}} بيستخدم الشفافية واللون فيبين العمق والعلاقات التشريحية.\nوالترتيب دايمًا: داتا ← شرائح في فضاء تلاتي ← صور معالجة على الشاشة." },
        { w: 3, t: "قبل إعادة البناء لازم تصحيح، وإلا الغلط يثبت في الصورة.\nالـ {{beam hardening correction}}، والـ {{detector normalization}} لفروق الحساسية والانجراف، والـ {{scatter correction}} للفوتونات المتناثرة اللي بتضيّع الـ {{contrast}}.\nوالـ {{beam hardening}} سببه إن الـ {{X-ray tube}} {{polychromatic}}: الـ {{photons}} الضعيفة بتتمتص الأول، فمتوسط {{energy}} الحزمة بيزيد مع العمق.\nولو ماتصححش بيطلع {{cupping}}، يعني مركز الجسم المتجانس أغمق من حافته، أو خطوط داكنة عريضة في المناطق الكثيفة زي الـ {{posterior fossa}} والـ {{pelvis}}.\nوبيتصحح ببرنامج و{{kVp}} أعلى.\nوكمان الـ {{scan data}} بعد التصحيح وجاهزة للخوارزمية غير الـ {{image data}}، {{matrix}} الـ {{HU}} النهائية.\nولو الـ {{raw data}} ماتحفظتش مش هتقدر تعيد البناء بفلتر تاني." },
        { w: 3, t: "رقم الـ {{CT}} = {{1000 × (μ tissue − μ water) ÷ μ water}}، وهو الـ {{Hounsfield unit}}.\nوالتطبيع على الـ {{water}} ضروري لأن {{μ}} بتتغير مع {{energy}} الحزمة، يعني {{kVp}}، فمن غيره نفس الـ {{tissue}} بيدي أرقام مختلفة على أجهزة مختلفة وعند {{kVp}} مختلفة.\nوالقيم المرجعية مفتاح قراءة أي صورة: {{air}} -{{1000}}، {{lung}} -{{400}} لـ -{{600}}، {{fat}} -{{50}} لـ -{{100}}، {{water}} {{0}}، {{CSF}} +{{15}} لـ +{{20}}، {{white matter}} و{{grey matter}} +{{35}} لـ +{{45}}، {{clotted blood}} طازة +{{50}} لـ +{{90}}، {{muscle}} +{{35}} لـ +{{50}}، {{cortical bone}} كثيف +{{700}} لـ +{{3000.}}\nوالـ {{water}} هو الصفر، فالأخف منه سالب والأكثف موجب، والرقم بقى لغة مشتركة بين الأجهزة والمستشفيات." },
        { w: 1, t: "جودة صورة الـ {{CT}} واقفة على أربع ركائز بتتقاس وتتوازن مع بعض.\nالـ {{spatial resolution}}: فصل جسمين متجاورين عاليي الـ {{contrast}}، وتتقاس بـ {{line pairs/cm}} أو الـ {{MTF}}.\nوالـ {{contrast resolution}}، والـ {{temporal resolution}}، والـ {{noise}}.\nومفيش تحسين ببلاش: تقليل الـ {{noise}} بسُمك أكبر بيضيع الدقة على {{z}}، وتقصير الوقت بيكلف جرعة أو {{photons}}." },
        { w: 1, t: "الـ {{motion artifact}} بيبان {{ghosting}} أو حدود مزدوجة أو تمويه، من حركة إرادية أو تنفس أو نبض أو {{peristalsis}}.\nوبيتعالج بدوران أسرع وكتم النفس وتثبيت المريض.\nوالـ {{metal artifact}} خطوط كثيفة طالعة من الغرسات والمشابك وحشو الأسنان ومنظمات الـ {{heart}}، لأن المعدن بيمتص الـ {{photon}} كله فيكسر افتراضات الرياضيات.\nوبيقلل بـ {{metal artifact reduction}} أو {{dual-energy}} أو {{kVp}} أعلى.\nوالقاعدة العامة: أي {{artifact}} سببه إما غلط في الداتا الخام أو افتراض مكسور في الرياضيات." },
      ]
    },
    ct3: {
      title: "مكونات جهاز الـ CT: الجانتري والأنبوب والكواشف",
      kicker: "مراجعة محاضرة 3",
      quiz: 10,
      recall: 6,
      items: [
        { w: 7, t: "الجهاز تلات أنظمة مش قائمة أجزاء.\nالـ {{gantry}}: الـ {{X-ray tube}}، والـ {{high voltage}}، والـ {{collimators}}، ومصفوفة الـ {{detectors}}، والـ {{DAS}}.\nوالـ {{table}} اللي بتتحرك على المحور {{z}}.\nوالكمبيوتر ووحدة التحكم اللي بتظبط العوامل وبتعيد البناء وتبعت لـ {{PACS}}.\nوالتقسيم ده بيشرح مصدر العيب.\nوالجودة مش في إن كل جزء كويس لوحده، لكن في إن أربع حاجات ماشية مع بعض: دوران الـ {{gantry}}، وتوقيت الـ {{exposure}}، وحركة الـ {{table}}، والـ {{sampling}}.\nوأي خلل في التزامن، خصوصًا في الـ {{helical}} السريع، بيبان تمويه أو تشويه أو {{artifacts}}.\nوالـ {{aperture}} عادة {{70}} لـ {{80}} سم، وبتتوسع لـ {{85}} لـ {{90}} سم للتخطيط العلاجي أو مرضى السمنة أو التداخلات.\nبس الـ {{aperture}} الأوسع معناها مسافة {{focus-to-detector}} أطول أو زاوية مروحة أوسع، فالهندسة والتكلفة بتتأثر.\nوالـ {{gantry}} بيميل حوالي {{30}} درجة، وفي الـ {{head}} عشان يبعد الحزمة عن عدسة الـ {{eye}} ويقلل {{beam hardening}} من قاعدة الـ {{skull}}.\nوالـ {{MPR}} بقت تغني عن الميل.\nوفي اللفة {{0.25}} لـ {{0.5}} ثانية الأجزاء بتشيل {{10}} لـ {{30 g}}، فالتوازن والتثبيت شرط." },
        { w: 5, t: "المصفوفة الأحادية صف واحد على {{z}} وشرائح واحدة في اللفة.\nوالـ {{2D}} مصفوفة صفوف كتير وعناصر على زاوية المروحة، فبتطلع كذا شريحة في اللفة، والعناصر بتتجمع إلكترونيًا فتدي سماكات مختلفة من نفس المسح.\nوالنوع السائد {{solid-state scintillation}} على مرحلتين.\nالـ {{scintillator}} زي {{Gd2O2S}} أو {{CdWO4}} بيمتص الأشعة ويطلع ضوء متناسب مع الـ {{energy}} الممتصة.\nوالـ {{photodiode}} بيحول الضوء لـ {{current}}.\nوكفاءته عالية وتجميعه متكامل ورده سريع.\nوالـ {{xenon gas detectors}}، غرف تأين زينون مضغوط مفصولة بحواجز {{tungsten}}، كانت ثابتة ورخيصة في الجيل التالت الأحادي.\nبس كفاءتها الكمية أقل عند الطاقات العالية وصعب تبنيها في مصفوفة {{2D}} كثيفة، عشان كده الـ {{scintillator}} والـ {{photodiode}} خدوا مكانها.\nوالكفاءة الكلية تساوي {{geometric efficiency}} في {{quantum efficiency}}.\nالـ {{geometric efficiency}} نسبة الأشعة اللي بتضرب عناصر فعالة مش فراغات أو حواجز.\nوالـ {{quantum efficiency}} نسبة اللي بيتمتص ويتحول لإشارة.\nوكل ما زادت قلّت الجرعة اللازمة لنفس الـ {{SNR}}." },
        { w: 3, t: "الأجهزة القديمة كانت {{stop-and-shoot}}: كابل جهد عالي بيلف مع الدورة ولازم يتفك، فاللف كان هو سقف السرعة والـ {{helical}} مستحيل.\nالـ {{slip rings}} حلقات موصلة متحدة المركز مع {{brushes}} بتنقل الكهرباء للجزء الدوار والداتا للخارج، فالدوران بقى مستمر في اتجاه واحد من غير كابل.\nوأنواعها: حلقات جهد عالي بتغذي مولد على الجزء الدوار، وحلقات جهد منخفض وإشارة بتنقل التحكم وداتا الـ {{DAS}} بسرعة، ووصلات بصرية أو لاسلكية عريضة النطاق لداتا الـ {{multislice}}.\nفمن غيرها ما كانش الجيل السادس ممكن أصلاً، ومش مجرد رفاهية." },
        { w: 3, t: "الفرق الأساسي بين {{CT tube}} و{{X-ray tube}} عادي هو الـ {{duty cycle}}: تعريضات طويلة أو متكررة على مدورات كتير.\nوأكتر من {{99%}} من طاقة الـ {{electrons}} عند الـ {{anode}} بتبقى حرارة، وأقل من {{1%}} أشعة.\nفمحتاج قدرة تخزين حرارة عالية وتبريد سريع.\nوعشان كده الـ {{anode}} بيلف: مسار بؤري بيفرد الحرارة، وقرص سميك سعته بالـ {{heat units}} أو الميجاجول.\nو{{focal spot}} صغيرة وكبيرة بتوازن الدقة مع الـ {{mA}}.\nومحامل معدنية سائلة أو مبادلات حرارة بتشيل الحرارة بسرعة." },
        { w: 3, t: "الـ {{bowtie filter}} سميك عند الأطراف ورقيق في النص، لأن مقطع الجسم رقيق عند الحواف وسميك في المركز.\nفبيوازن الـ {{photon fluence}} على الـ {{matrix}}، وبيقلل {{beam hardening}} عند الأطراف، وبيوفر في جرعة الـ {{skin}} للأنسجة الرقيقة.\nوالتوسيط مش شكليات: لو المريض بعيد عن الـ {{isocentre}} الفلتر يبقى مش متطابق، وتوزيع الجرعة يتغير، والضوضاء والتكبير الهندسي يتزحزحوا شوية." },
        { w: 2, t: "الـ {{collimation}} له تلات شغلانات.\nتحديد مستوى المسح، يعني سُمك الشريحة أو عرض صف الـ {{detector}}.\nوتقليل الجرعة والـ {{scatter}} بعدم تعريض اللي بره مدى {{z}}.\nوتحسين الـ {{contrast}} والضوضاء لأن {{scatter}} أقل يعني خلفية أنضف.\nوالـ {{pre-patient collimator}} بين بيت الـ {{X-ray tube}} والمريض، بيشكل الحزمة {{fan}} أو {{cone}} وبيحدد العرض قبل ما يدخل الجسم، فهو أول حاجز ضد الجرعة الزايدة.\nوالـ {{post-patient collimator}} بين المريض والـ {{matrix}}، بيرفض الأشعة المتناثرة بعيد عن الـ {{focus}} وبيحدد حساسية الشريحة.\nوالمقايضة: {{collimation}} ضيق جدًا بيخسر {{geometric efficiency}}، وواسع بيقبل {{scatter}} أكتر." },
        { w: 2, t: "الـ {{spatial resolution}} بتتحدد بالـ {{focal spot}} وعرض عنصر الـ {{detector}} وهندسة الـ {{collimation}} والـ {{kernel}}.\nوالـ {{contrast}} والضوضاء بعدد الـ {{photons}}، يعني {{mAs}} و {{kVp}}، وكفاءة الـ {{detector}} ورفض الـ {{scatter}} والخوارزمية.\nوالـ {{temporal resolution}} بسرعة دوران الـ {{gantry}} مع تقنيات التقسيم الزمني.\nيعني لو اتسألت: تحسّن المكاني بالـ {{focal spot}} والـ {{detector}} والفلتر، وتقلل الضوضاء بالـ {{photons}} والخوارزمية، وتوقف حركة الـ {{heart}} بسرعة الدوران." },
        { w: 1, t: "المولد عالي التردد بيرفع الجهد لـ {{kVp}} عالي ويغذي الـ {{filament}} بالـ {{mA}}.\nوبيتحط على الجزء الدوار عشان الفولت يفضل ثابت.\nوالجهد الثابت بيرفع متوسط طاقة الـ {{photon}} ويثبت جودة الحزمة.\nو{{kVp}} بيحدد أقصى طاقة ونفاذ، و {{80}} لـ {{100 kVp}} بيحسن تباين الـ {{iodine}} ويقلل الجرعة في الصغار.\nو{{mA}} عدد الـ {{electrons}} في الثانية، و{{mAs}} الكمية الكلية فبيتحكم في الضوضاء والجرعة.\nوالقاعدة اللي بتتسأل: {{mAs}} كمية وضوضاء، و{{kVp}} طاقة ونفاذ وتباين.\nوالـ {{AEC}} بيعدل الـ {{mA}} أثناء المسح بتعديل زاوي جوه الدورة، لأن قطر {{AP}} أصغر من الجانبي، وتعديل طولي من الـ {{topogram}}.\nوعند {{120 kVp}} المدارات محتاجة {{75 mAs}}، والـ {{lung apex}} {{160}}، والـ {{aortic arch}} {{200}}، يعني مدى يتغير أربع أضعاف." },
      ]
    },
    ct4: {
      title: "الـ helical والـ multislice والـ pitch",
      kicker: "مراجعة محاضرة 4",
      quiz: 9,
      recall: 4,
      items: [
        { w: 4, t: "في الـ axial الأنبوب بيلف {{360}} درجة والطاولة واقفة، وبعدين نقلة وتعريض تاني.\nفالنتيجة: وقت فحص طويل، وbreath-holds بتعمل {{respiratory misregistration}} بفجوات أو تراكب بين الأنفاس، وصعب تلقط bolus كونتراست سريع زي الـ {{arterial phase}}.\nوالحل كان لازم تلات حاجات: slip rings للدوران المستمر، وأنبوب بقدرة حرارية عالية، وطاولة بمحرك بيمشي بسلاسة.\nولما الدوران المستمر يتجمع مع حركة الطاولة المستمرة، الشعاع بيرسم helix بالنسبة للمريض، وبتاخد حجم متصل من الداتا بدل شرائح منفصلة.\nوالـ pitch في الـ single-slice يساوي مسافة الطاولة في اللفة ÷ عرض الشعاع المكولم، ونسبة بدون وحدة.\nمثال: {{15}} مم في اللفة مع شعاع {{10}} مم يعني pitch {{1.5.}}\nأقل من {{1}} يعني تداخل بين الشرائح وجرعة أعلى ووقت أطول.\nو1 بالظبط يعني شرائح متلاصقة.\nوأكبر من {{1}} تغطية أسرع وجرعة أقل للشريحة، بس شريحة أوسع فعلًا وفجوات لو الداتا ماتعملتش لها interpolation." },
        { w: 4, t: "في الـ multislice الشعاع المكولم الكلي بيغطي كذا صف كواشف، يعني N في سماكة الصف، فسماكة صف واحد بقت مش واصفة للشعاع.\nوالـ {{beam pitch}} القياسي يساوي مسافة الطاولة في اللفة ÷ عرض الشعاع المكولم الكلي.\nواستخدام العرض الكلي هو اللي بيخلي الـ pitch مفهوم واحد مهما اخترت عدد صفوف.\nوالوقت بيتناسب عكسيًا مع الـ pitch، فمضاعفة الـ pitch بتنصّف الوقت أو بتوسّع التغطية في نفس كتم النفس.\nوالثمن شريحة أوسع فعلًا ودقة z أقل في الـ pitch العالي جدًا.\nوالجرعة مش أوتوماتيك بتنزل: لو الـ effective mAs أو تعديل التيار مع تعويض الـ pitch ثابت، الجرعة لكل جودة مش بتنقص.\nوالجرعة بتنزل بس لو الـ mAs ثابت من غير تعويض، ووقتها الضوضاء تزيد." },
        { w: 4, t: "عشان الحجم متصل، تقدر تعيد بناء الشرائح بأي مسافة أو سماكة بعد المسح، بشرط إن الـ raw data محفوظة.\nوإعادة البناء المتداخلة، مثلًا شرائح {{1}} مم كل {{0.7}} مم، بتحسن نعومة الـ MPR والـ {{3}}D وبتخلي الآفات الصغيرة أوضح.\nوالهدف النهائي {{isotropic voxels}}: أبعاد متساوية في x و y و z، وبتتحقق بعناصر كاشف رقيقة على z مع pixels صغيرة في المستوى.\nوالداتا شبه المتساوية بتدي إعادة بناء sagittal و coronal و oblique من غير تشويه ومن غير stepping.\nوده بالظبط اللي الـ {{anisotropic voxels}} الأطول على z مش بتقدر عليه." },
        { w: 3, t: "الـ helical محتاج interpolation لأن الداتا مش في مستوى واحد: الطاولة بتتحرك والـ gantry بيلف، فالـ projections مش واقعة في مستوى محوري مسطح.\nوالـ interpolation بيقدّر قيم الإسقاط عند z اللي انت عايزها من زوايا حلزونية قريبة.\nوالـ {{360}} درجة {{linear interpolation}} بياخد أشعة بينهم دورة كاملة عند نفس z، فبيفرد الداتا على z أكتر، والشريحة الفعلية تبقى أسمك ودقة z أقل.\nوالـ {{180}} درجة بياخد أشعة متكاملة complementary بينهم حوالي {{180}} درجة وزاوية المروحة، فالشريحة تفضل أنحف ودقة z تتحسن." },
        { w: 3, t: "الـ overbeaming حزمة penumbra وأشعة حافة بتضرب الحواجز أو الحدود بره الصفوف الفعّالة.\nوأسوأ في الأنظمة الضيقة والأحادية، وبيقل كل ما عرض الكاشف يزيد.\nوالـ overranging، أو z-overscanning، مدورات زيادة في أول وآخر السكان الحلزوني عشان يبقى فيه داتا تكفي interpolation لأول وآخر شريحة، فبيضيف جرعة بره المدى المخطط.\nوبيبان أكتر في السكانات القصيرة.\nوالحد منه بـ {{adaptive z-collimation}} مع إعادة بناء محسّنة، وتخطيط طول السكان الحلزوني على قد المنطقة التشخيصية، وتجنب المقاطع الحلزونية القصيرة اللي الـ axial أو الـ wide cone بيعملوها أحسن." },
        { w: 2, t: "الـ {{fixed array}} كل صفوفها بنفس العرض على z، فسماكة الشريحة موحدة والجمع الإلكتروني بسيط.\nوالـ {{adaptive array}} صفوفها الداخلية أرفع والخارجية أعرض، فبتوازن بين القدرة على الشرائح الرقيقة وعدد قنوات أقل في الأنظمة الأقدم.\nوالصف الأرفع هو اللي بيحدد أقل سماكة مكتسبة.\nوالصفوف المتجاورة بتتجمع إلكترونيًا، يعني binning، لعمل سماكات أكبر أو مطابقة وضع كوليمشن.\nوالمصفوفات العريضة، {{64}} صف وأكتر، بقت فيها cone angle حقيقي على z، فالأشعة الخارجية بتمشي مايلة وبتعمل {{cone-beam artifacts}} إلا لو اتصححت.\nوعشان كده الأنظمة العريضة بتستخدم إعادة بناء {{3}}D cone-beam مخصوصة زي Feldkamp والطرق التكرارية المتقدمة." },
        { w: 1, t: "اختيار الـ pitch في العمل: {{0.5}} لـ {{1.0}} للتفاصيل الدقيقة على z أو العمل الـ gated والقلبي، و {{1.0}} لـ {{1.5}} وأكتر لتغطية الصدمات والصدر والبطن والحوض والمرضى اللي مش قادرين يكتفوا نفس.\nوالـ pitch عمره ما بيتختار لوحده، بيتوازن مع زمن الدوران والكوليمشن والـ AEC.\nوالـ {{slice sensitivity profile}}، بروفايل الشريحة على z، بيعرض الفرق: في الـ helical الشريحة الفعلية بتوسع كل ما الـ pitch يزيد لأن الـ interpolation بتسحب من مسافة أطول على z، فالـ {{partial volume averaging}} بيزيد والتراكيب الصغيرة الماشية على z بتتموه شوية." },
        { w: 1, t: "الـ multislice أسرع من الـ single-slice لأن صفوف الكواشف الكتير بتكتسب كذا شريحة في اللفة الواحدة، فالتغطية على z في الثانية بتزيد بحدة.\nوالأنظمة وصلت من {{2}} و {{4}} شرائح لـ {{16}} و {{64}} و {{128}} و {{256}} و {{320}} أو {{wide-area cone beam}}.\nوالمسح بقى ثواني بدل عشرات الثواني.\nوالسرعة دي بتجمّد الحركة اللاإرادية فتحسن القلب والتاجي والأطفال." }
      ]
    },
    ct5: {
      title: "جودة صورة الـ CT: الدقة والضوضاء والمقايضات",
      kicker: "مراجعة محاضرة 5",
      quiz: 13,
      recall: 4,
      items: [
        { w: 7, t: "الـ {{quantum mottle}} هو التذبذب العشوائي في عدد الـ {{photons}} المكتشفة لكل {{projection}} أو {{voxel}}.\nوالعلاقة {{σ ∝ 1/√N}}: تنصيف الـ {{noise}} محتاج حوالي {{4}} أضعاف الـ {{photons}}، يعني {{4×}} الـ {{mAs}} مع ثبات الباقي.\nوالشرائح الرفيعة بتقلل الـ {{photons}} لكل {{voxel}}، والـ {{sharp kernel}}، زي نواة الـ {{lung}} أو الـ {{bone}}، بتضخم الترددات العالية، فالاتنين بيرفعوا الـ {{noise}}.\nوده اللي بيخلي مسح صدر رفيع الشرائح لتفاصيل بينية دقيقة يطلع محبب.\nوالحلول: هدف {{mAs}}/{{AEC}}، وإعادة بناء تكرارية أو {{DLIR}}، أو مراجعة سماكة الشريحة وإعادة التشكيل، كله في حدود الجرعة.\nوالـ {{FBP}} سريع وخطي، بس النوايا الحادة بتضخم ضوضاء الترددات العالية والجرعة القليلة بتطلع ضوضاء وخطوط واضحة.\nوالـ {{IR}} بتنمذج النظام وإحصاءات الـ {{noise}} تكرارًا، فبتقلل الـ {{noise}} بشكل كبير وتسمح بجرعة أقل.\nوالـ {{DLIR}} شبكات مدربة بتكبت الـ {{noise}} مع الحفاظ على الحدود الحادة والملمس الطبيعي." },
        { w: 5, t: "الـ {{linearity}} والـ {{field uniformity}} هما اللي بيخلوا أرقام الـ {{HU}} موثوقة.\nالـ {{linearity}} يعني مدى دقة وثبات تتبع الـ {{HU}} لمعاملات التوهين الخطي لمواد مختلفة: {{air}}، {{water}}، {{acrylic}}، {{bone-equivalent plastic}}.\nومعايرة على الـ {{water}} {{0 HU}} والـ {{air}} -{{1000 HU}}، وعلاقتها خط مستقيم، فبتضمن توصيف نسيج موثوق.\nوالـ {{field uniformity}} يعني ثبات الـ {{HU}} عبر {{phantom}} متجانس من المركز للمحيط.\nوأسبابه بالترتيب: {{beam hardening}} غير مصحح، يعني {{cupping}}، الأول، وبعده الـ {{scatter}}، والوضع غير المركزي، وانجراف معايرة الـ {{detector}}.\nوأثره السريري إن عضو متجانس ممكن يبان أكثف أو أقل كثافة بشكل مصطنع في المركز أو الحدود.\nوالفرق بينهم هو اللي بيتسأل: الـ {{linearity}} تربط الرقم بالتوهين، والـ {{field uniformity}} يثبت الرقم عبر الـ {{phantom}}." },
        { w: 4, t: "الـ {{spatial resolution}} هي قدرة النظام على فصل جسمين صغيرين متقاربين عاليي الـ {{contrast}}.\nفي المستوى {{x–y}} بتتحكم فيها الـ {{focal spot}}، والـ {{focal spot}} الأصغر يعني {{penumbra}} أضيق وحدة أعلى.\nوعرض عنصر الـ {{detector}}، والأضيق بياخد عينات أدق من بروفايلات الـ {{projection}}.\nوالهندسة والتكبير، والـ {{pixel}} والـ {{FOV}} والـ {{matrix}}.\nوقانونها: {{pixel size = FOV ÷ matrix}}، فـ {{500 mm}} على {{512}} يعني حوالي {{0.98 mm}}، ولو نصّفت الـ {{FOV}} لـ {{250 mm}} بقى {{0.49 mm}}.\nوعلى {{z}} بتتحكم فيها سماكة الشريحة والـ {{pitch}} والـ {{interpolation}}." },
        { w: 4, t: "الـ {{protocol}} بيتظبط على السؤال التشخيصي مش على تعظيم كل مقياس.\nللتفاصيل المكانية الدقيقة، زي الـ {{chest}} أو الـ {{temporal bone}} عالي الدقة، شرائح رفيعة ومجال رؤية صغير أو إعادة بناء موجّهة ونوى حادة.\nوللـ {{brain}} الروتيني أولوية دقة الـ {{contrast}} بين الرمادي والأبيض، فسماكة وإعادات بناء متوسطة و{{mAs}} و{{kVp}} مناسبين ونوى الـ {{brain}}.\nوللصدمات والـ {{abdomen}} والـ {{pelvis}} تغطية سريعة مع إظهار الـ {{soft tissues}} وتحسين جرعة بالـ {{AEC}} والـ {{pitch}}.\nوالـ {{AEC}} هو اللي بيثبت الجودة: بيعدل الـ {{mA}} على المحورين {{x–y}} و {{z}} عشان يحافظ على مستوى {{noise}} ثابت عبر أحجام المرضى والمناطق.\nومسؤولية الفني إنه يظبط المعامل المرجعي، {{noise index}} أو {{reference mAs}} أو {{quality reference kVp}}، ويوسّط المريض عشان الـ {{AEC}} يشتغل بثقة." },
        { w: 3, t: "الـ {{contrast resolution}} هي القدرة على كشف وتمييز تراكيب متجاورة بفروق {{HU}} صغيرة.\nوبتتحكم فيها تلات حاجات.\nمستوى الـ {{noise}}: لازم يكون قليل أساسًا عشان فروق الـ {{HU}} الحقيقية ماتتغطاش بالتذبذب الإحصائي.\nوطاقة الشعاع: {{kVp}} أقل بيزود فروق الامتصاص الكهروضوئي، خاصة في وسط عالي الـ {{atomic number}} زي الـ {{iodine}}، فبيحسن الـ {{contrast}} في بروتوكولات مختارة، بس ممكن يرفع الـ {{noise}}، وده الثمن.\nوالـ {{scatter}} مع سماكة الشريحة: استطارة زايدة بتقلل الـ {{contrast}}، وسماكة أكبر أو {{mAs}} أعلى أو إعادة بناء أنعم بتقلل الـ {{noise}} لو الحجم الجزئي مش مخبي الهدف.\nوميزة الـ {{CT}} هنا إن التصوير المقطعي بيشيل التراكب فبيسمح بتمييز أدق بالتدريج الرمادي." },
        { w: 2, t: "الـ {{partial volume}}: الـ {{voxel}} اللي فيه خليط أنسجة بتوهين مختلف بيسجل رقم مقطعي متوسط موزون.\nفالحدود الحقيقية بتتغبش وقيم الـ {{HU}} الظاهرة بتتغير، زي {{small lesion}} في نسيج دهني بتطلع قريبة من الـ {{fat}}.\nوبيقلل بشرائح أرفع وبكسلات أصغر ومستويات إعادة بناء مناسبة زي الـ {{MPR}}، وكل واحدة منهم بتصغّر الحجم اللي الـ {{voxel}} الواحد بيوسطه." },
        { w: 2, t: "الـ {{temporal resolution}} هي النافذة الزمنية اللازمة لجمع داتا {{projection}} كافية لإعادة بناء صورة.\nوهي اللي بتحدد قدرة الجهاز على تجميد التشريح المتحرك: الـ {{heart}} والـ {{coronary}}، والتنفس، و{{peristalsis}}، والأطفال وغير المستقرين.\nوبتتحدد بسرعة دوران الـ {{gantry}}، من {{0.25}} لـ {{0.5}} ثانية في اللفة.\nوبقطاع إعادة البناء أو المسح الجزئي: {{180}} درجة وزاوية المروحة في الـ {{half-scan}}، أو {{multisector}} من نبضات متتالية.\nوبالـ {{pitch}} وتغطية الـ {{multislice}}.\nوالقاعدة اللي بتتحفظ: الـ {{temporal resolution}} للـ {{half-scan}} حوالي زمن الدوران ÷ {{2}}، يعني دوران {{0.5}} ثانية بيدي حوالي {{0.25}} ثانية.\nوالنافذة الأقصر هي اللي بتجمّد الـ {{heart}} النابض." },
        { w: 2, t: "الحركة الإرادية وغير الإرادية، حركة المريض والتنفس والنبض، أثناء الـ {{acquisition}} بتعمل {{streak artifacts}} أو حدود مزدوجة أو تمويه.\nوالتخفيف: شرح واضح للمريض وكتم النفس، وتثبيت وأدوات وضع، وسرعات دوران عالية، و{{ECG gating}} لما يكون التصوير للـ {{heart}}.\nوالقاعدة إن نافذة {{acquisition}} طويلة بتوسط الحركة فبتطلع تغبش، ونافذة قصيرة بتجمّدها، عشان كده زمن الدوران بيفرق أكتر لما المريض ما يقدرش يثبت." },
        { w: 1, t: "المقايضة اللي المحاضرة بتقفل بيها: تحسين الـ {{spatial resolution}} بشرائح رفيعة وبكسلات صغيرة ونواة حادة بيقلل الـ {{photons}} لكل {{voxel}} أو بيضخم الترددات العالية، فالـ {{noise}} تزيد.\nيعني مفيش مكسب ببلاش، والمطلوب {{protocol}} يناسب السؤال التشخيصي مش تعظيم كل مقياس بجرعة عالية." },
      ]
    },
    np1: {
      title: "مقدمة في الـ nuclear physics: الإشعاع والذرّة والنواة",
      kicker: "مراجعة محاضرة 1",
      quiz: 8,
      recall: 11,
      items: [
        { w: 4, t: "الضوء {{electromagnetic radiation}}، يعني مجال كهربي ومجال مغناطيسي بيهتزوا مع بعض.\nكل واحد فيهم عمودي على التاني وعلى اتجاه انتشار الموجة.\nوالشعاع كله بيتحدد برقمين: {{wavelength}} و {{frequency}}.\nوالـ {{wavelength}} هو المسافة بين قمتين متتاليتين، والـ {{frequency}} هو عدد القمم اللي بتعدي على نقطة ثابتة كل ثانية.\nوحاصل ضربهم ثابت وهو سرعة الضوء {{c ≈ 3×10⁸ m/s}}، فأي واحد فيهم يقل والتاني يزيد.\nوالوش التاني للضوء إنه حزم منفصلة اسمها {{photons}}.\nوطاقة الفوتون {{E = hν = hc/λ}}، و {{h}} هو {{Planck's constant}}.\nفالـ {{wavelength}} الأقصر معناها فوتون طاقة أعلى، وعشان كده أشعة التشخيص طولها الموجي حوالي {{2×10⁻¹¹ m}} وطاقتها {{62 keV}}." },
        { w: 4, t: "الذرة بتتكون من {{nucleus}} موجبة حوالينها سحابة إلكترونات سالبة.\nونصف قطر الذرة حوالي {{10⁻¹⁰ m}}، ونصف قطر النواة حوالي {{10⁻¹⁴ m}}.\nيعني النواة أصغر من الذرة بحوالي {{10,000}} مرة.\nوده اللي بيفسر إن معظم الإشعاع بيعدي في الفراغ، وإن التفاعل مع النواة نادر لكنه عنيف لما يحصل." },
        { w: 4, t: "الـ {{atomic number}} ورمزه {{Z}} هو عدد البروتونات، وهو اللي بيحدد مكان العنصر في الجدول الدوري.\nوالـ {{mass number}} ورمزه {{A}} هو عدد {{nucleons}}، يعني البروتونات زائد النيوترونات.\nوالأنوية اللي ليها نفس الـ {{Z}} و {{A}} مختلف اسمها {{isotopes}}.\nوكل العناصر ليها نظائر، من {{3}} في الهيدروجين لأكتر من {{30}} في عناصر زي الباريوم.\nوالهيدروجين عنده {{3}}: الشائع بروتون واحد وإلكترون واحد، والتاني بروتون ونيوترون، والتالت بروتون ونيوترونين." },
        { w: 3, t: "الـ {{proton}} شحنته موجبة وكتلته {{1.673×10⁻²⁷ kg}} يعني حوالي {{1 u}}.\nوالـ {{neutron}} شحنته صفر وكتلته {{1.675×10⁻²⁷ kg}} يعني حوالي {{1 u}}.\nوكتلته تساوي كتلة البروتون زائد كتلة الإلكترون.\nواللي اكتشفه {{Chadwick}} تلميذ {{Rutherford}}، وتجارب التشتت هي اللي أثبتته.\nوكل واحد فيهم تقريبًا {{2000}} مرة كتلة الإلكترون، فمعظم كتلة الذرة في النواة.\nوالـ {{neutron}} مش بروتون وإلكترون ملزوقين، مع إنه ممكن يقذف إلكترون ويتحول لبروتون." },
        { w: 3, t: "الكيمياء شغالة على الإلكترونات والروابط، والفيزياء النووية شغالة على النواة.\nوالدليل كوباية المية: لو عملتها بالـ {{deuterium}} بدل الهيدروجين، الكوباية كيميائيًا شبه الأولى.\nلكن فيزيائيًا أتقل، لأن نواة الديوتيريوم تقريبًا ضعف كتلة نواة الهيدروجين.\nوالمية اللي بتتعمل كده اسمها {{heavy water}}." },
        { w: 3, t: "فيه حوالي {{2450}} نظير معروف، موزعين على المية وشوية عنصر اللي في الجدول الدوري.\nوالنظائر غير المستقرة بتقع فوق الـ {{nuclear stability curve}} أو تحته.\nوقدامها طريقين: تتكسر لشظايا وده اسمه {{fission}}، أو تصدر جسيمات وطاقة وده الـ {{radioactivity}}.\nوالـ {{radioactivity}} هي التحول التلقائي للنواة مع إصدار جسيمات أو {{γ-quanta}} أو {{x-rays}} بعد أسر إلكترون من أحد الأغلفة." },
        { w: 3, t: "الـ {{radioactivity}} خاصية للنواة لوحدها، مابتتأثرش بأي حاجة بره النواة.\nوالطاقة اللي بتتحرر في التحول النووي بتتقاس بالـ {{MeV}}، وده حوالي مليون مرة طاقة الرابطة الكيميائية.\nعشان كده التسخين والتبريد والضغط وتغيير المركب والحالة الفيزيائية كلهم بيسيبوا معدل التحلل زي ما هو.\nوالنظير بيتحلل بنفس المعدل في خلية حية وفي رقاقة معدن وفي محلول.\nوعشان كده بنوصف النواة المشعة بتلاتة: {{period of decay}} و {{mode of decay}} و {{energy of decay}}." },
        { w: 2, t: "كل تحول إشعاعي بيمشي على نفس الشكل: {{parent nuclide}} بتتحول لـ {{daughter nuclide}}، وفي الطريق جسيم أو كم بيطلع وطاقة بتتحرر.\nوالمعادلة {{A → B + x + Q}}.\nوالطاقة مش ناتج قاعد جنب الباقي، هي الكتلة اللي اتفقدت واتحولت لحركة النواة الابنة المرتدة وحركة الجسيم، ولإشعاع جاما لو البنت فضلت مثارة." },
        { w: 1, t: "الـ {{intensity}} هي معدل تدفق الطاقة لكل وحدة مساحة عمودية على الشعاع.\nوبتقل بسببين: {{inverse square law}} مع المسافة، والـ {{attenuation}} من تفاعل الإشعاع مع المادة." },
      ]
    },
    np2: {
      title: "أنواع الـ radioactive decay وكل نوع بيغيّر إيه في {{Z}} و {{A}}",
      kicker: "مراجعة محاضرة 2",
      quiz: 9,
      recall: 10,
      items: [
        { w: 5, t: "الـ {{β− decay}} بيحصل في الـ {{nuclide}} اللي عندها {{excess neutrons}}.\nوالـ {{excess neutron}} بيتحول لـ {{proton}}، وبيطلع {{electron}} ومعاه {{antineutrino}}.\nفالـ {{A}} ثابت والـ {{Z}} بيزيد {{1}}، والانتقال ده {{isobaric}}.\nوالـ {{Qβ}} بتتقسم بين {{beta particle}} والـ {{antineutrino}}، عشان كده الـ {{beta spectrum}} متصل مش خط.\nومتوسط {{beta energy}} حوالي {{1/3}} من أقصى {{energy}}.\nوأمثلة: {{3H}} و {{32P}} و {{90Sr}}.\nوالـ {{pure beta emitters}} اللي مابتصدرش {{gamma}}: {{3H}} و {{14C}} و {{32P}} و {{35S}} و {{204Tl}}." },
        { w: 4, t: "سبع طرق بتتحول بيها الـ {{unstable nucleus}}: {{spontaneous fission}} و {{alpha decay}} و {{beta decay}} و {{gamma decay}} و {{delayed proton}} و {{delayed neutron}} و {{heavy particle emission}}.\nوالـ {{spontaneous fission}} خاصية للأنوية التقيلة اللي {{Z}} فيها أكبر من {{90}} و {{A}} أكبر من {{230}}.\nوالـ {{nucleus}} بتتقطع لشظيتين اسمهم {{fission fragments}} ومعاهم {{free neutrons}}.\nوالشظايا عندها {{excess neutrons}}، فبتطلع {{β−}}.\nوالـ {{nuclear reactors}} بتستغل الحكاية دي في إنتاج الـ {{radioisotopes}} وفي توليد الـ {{energy}}." },
        { w: 3, t: "الـ {{alpha decay}} معناه إن {{two protons}} و{{two neutrons}} بيطلعوا من الـ {{nucleus}} مع بعض في جسم واحد.\nوالجسم ده هو {{alpha particle}}، وهو في الحقيقة {{He-4 nucleus}}.\nوأغلب {{alpha emitters}} الطبيعية {{Z}} فيها أكبر من {{83}}.\nوالـ {{A}} بيقل {{4}} والـ {{Z}} بيقل {{2}}.\nوالـ {{Qα}} بتتقسم بين الـ {{alpha particle}} والـ {{daughter nucleus}} اللي اسمها {{recoil nucleus}}.\nو{{recoil energy}} بتساوي {{alpha energy}} مضروبة في {{4/(A−4)}}، وعشان كده {{alpha spectroscopy}} بتعرّف الـ {{nuclide}}.\nوالـ {{gamma rays}} ممكن تطلع بعد {{alpha}} أو ماتطلعش." },
        { w: 3, t: "الـ {{β+ decay}} بيحصل في الـ {{nuclide}} اللي عندها {{excess protons}}.\nوالـ {{proton}} بيتحول لـ {{neutron}} بالـ {{weak interaction}}، والـ {{neutron}} بيفضل في الـ {{nucleus}}.\nوالـ {{positron}} والـ {{neutrino}} بيطلعوا من الـ {{atom}} بـ {{kinetic energy}}.\nوالـ {{threshold energy}} هي {{1022 keV}}، يعني ضعف {{electron rest energy}}، ولازم تتوفر قبل ما الـ {{positron}} يتولد.\nوالـ {{positron}} بيفقد {{energy}} في تفاعل مع {{electron}} عادي، والاتنين بيفنوا ويطلعوا {{two photons}} {{511 keV}} في اتجاهين متعاكسين، والتفاعل ده اسمه {{positron annihilation}}.\nوالـ {{A}} ثابت والـ {{Z}} بيقل {{1}}.\nوأمثلة: {{11C}} و {{13N}} و {{15O}} و {{18F}} و {{68Ga}}." },
        { w: 3, t: "لو {{decay energy}} أقل من {{1022 keV}} فالـ {{β+ decay}} مستحيل، والـ {{nucleus}} بتاخد {{electron capture}}.\nوالـ {{nucleus}} بتأسر {{orbital electron}}، وغالبًا من الـ {{K shell}}، عشان كده اسمه {{K-capture}}.\nوالـ {{proton}} بيتحول لـ {{neutron}} وبيطلع {{neutrino}}، فالـ {{Z}} بيقل {{1}} والـ {{A}} ثابت.\nوالبصمة مش في الـ {{nucleus}}: الفراغ في الـ {{K shell}} بيتملي بـ {{electron}} من {{higher shell}}، وبيطلع {{characteristic x-rays}}.\nوممكن يطلع بدلها {{Auger electrons}}." },
        { w: 3, t: "الـ {{gamma decay}} إصدار {{energy}} من {{excited nucleus}} على شكل {{electromagnetic radiation}}.\nوبيحصل دايمًا مع {{particle decay}}، لأن الـ {{daughter nucleus}} بعد {{alpha}} و{{beta}} بتتكون غالبًا في حالة مثارة مش في الـ {{ground state}}.\nوالـ {{X-rays}} والـ {{gamma rays}} نفس الإشعاع، والفرق بينهم في مصدرهم بس.\nفلو الإشعاع طالع من الـ {{nucleus}} اسمه {{gamma rays}}، ولو طالع من الـ {{electron cloud}} اسمه {{X-rays}}.\nوالـ {{nucleus}} اللي بتفضل مثارة اسمها {{nuclear isomer}}، لأنها بتختلف في الـ {{energy}} والسلوك عن {{nuclides}} تانية بنفس {{Z}} و {{A}}." },
        { w: 3, t: "للـ {{gamma decay}} صورتين.\nالأولى {{isomeric transition}}: الـ {{excited nucleus}} بتنزل للـ {{ground state}} على خطوات وبتصدر {{photons}} أحادية الـ {{energy}}.\nوالتانية {{internal conversion}}: الـ {{nucleus}} بتنقل {{energy}} بتاعتها مباشرة لـ {{bound orbital electron}} فبيتطرد من الـ {{atom}}.\nوالـ {{conversion electron}} ده الـ {{kinetic energy}} بتاعته بتساوي {{gamma energy}} ناقص {{binding energy}}.\nوبعد الطرد الفراغ بيتملي بـ {{electron}} من {{shell}} تانية، والـ {{atom}} بتبعت {{X-rays}} أو {{Auger electrons}}." },
        { w: 3, t: "الـ {{decay scheme}} خريطة {{energy}} مش رسمة: الـ {{parent nucleus}} فوق ومستويات الـ {{daughter nucleus}} تحتها.\nوالـ {{cobalt-60}} بيتحلل لـ {{nickel-60}} بـ {{half-life}} {{5.26}} سنة.\nوله فرعين: {{β1}} {{energy}} {{0.32 MeV}} بينزل على مستوى {{2.5 MeV}}، و {{β2}} {{energy}} {{1.48 MeV}} بينزل على مستوى {{1.33 MeV}}.\nوبعدها مستوى {{2.5}} بينزل بـ {{gamma}} {{1.17 MeV}} على مستوى {{1.33}}، ومستوى {{1.33}} بينزل بـ {{gamma}} {{1.33 MeV}} على الـ {{ground state}}.\nوالـ {{strontium-90}} بيروح لـ {{yttrium-90}} وبعده لـ {{zirconium-90}}، خطوتين {{pure beta}} {{100%}}، {{energies}} {{0.546 MeV}} و {{2.28 MeV}}، ومفيش {{gamma}} خالص.\nوالـ {{fluorine-18}} بيتحلل {{96.9%}} {{β+}} و {{3.1%}} {{electron capture}} لـ {{oxygen-18}}، و{{half-life}} {{109.7}} دقيقة.\nوالـ {{gallium-68}} بيتحلل {{β+}} و{{electron capture}} لـ {{zinc-68}}، و{{half-life}} {{68}} دقيقة." },
        { w: 1, t: "الـ {{characteristic x-rays}} بتطلع لما {{electron}} يملا فراغ في {{inner shell}}.\nو{{photon energy}} بتساوي الفرق في {{binding energies}} بين الـ {{two shells}}، فبتبقى مميزة للـ {{atom}}، واسمها كمان {{fluorescence radiation}}.\nوكبديل ليها الـ {{nuclide}} ممكن تبعت {{Auger electron}}، وده إشعاع ثانوي منخفض الـ {{energy}} لازم يتحسب في الحماية وفي تصميم الـ {{detector}}." },
      ]
    },
    np3: {
      title: "حساب الـ radiation dose: من الـ exposure لحد الـ effective dose",
      kicker: "مراجعة محاضرة 3",
      quiz: 8,
      recall: 10,
      items: [
        { w: 3, t: "الـ {{exposure}} كمية بتعبّر عن تركيز الإشعاع الواصل لنقطة معينة، زي سطح جسم الإنسان.\nوحدتها التقليدية الـ {{roentgen}}، ووحدتها في النظام الدولي {{coulomb/kg of air}}.\nوالـ {{roentgen}} بيوصف الـ {{gamma rays}} والـ {{X-rays}} بس، وفي الـ {{air}} بس.\nالـ {{roentgen}} الواحد بيترسب في الـ {{dry air}} بـ {{energy}} كافية لتوليد {{2.58×10⁻⁴ C/kg}}.\nوميزته إنه سهل القياس المباشر." },
        { w: 3, t: "الـ {{absorbed dose}} هي تركيز {{energy}} الإشعاع الممتصة فعلاً في {{tissue}} معين.\nوهي أكتر كمية مرتبطة على طول بالتأثيرات البيولوجية.\nووحدتها في النظام الدولي الـ {{gray}}، والوحدة التقليدية الـ {{rad}}.\nوالـ {{gray}} هو {{joule}} {{energy}} بيترسب في {{kilogram}}، والـ {{rad}} هو {{100 ergs}} في {{gram}}.\nو{{1 Gy = 100 rad}}.\nوالـ {{absorbed dose}} {{D = dε̄/dm}}، يعني متوسط الـ {{energy}} الممنوحة لوحدة الـ {{mass}}." },
        { w: 3, t: "الـ {{absorbed dose}} لوحدها مش كفاية لتقييم الخطر، لأن نفس الـ {{energy}} الممتصة بتعمل ضرر بيولوجي مختلف حسب نوع الإشعاع.\nعشان كده بنضربها في {{quality factor}} ونطلع الـ {{dose equivalent}}.\nووحدتها الـ {{sievert}}، والوحدة التقليدية الـ {{rem}}.\nو{{1 Sv = 100 rem}}، والقيم اليومية صغيرة جدًا فبنستخدم {{mSv}}.\nوالـ {{sievert}} والـ {{gray}} ليهم نفس الأبعاد الفيزيائية، الاتنين {{joule per kilogram}}، لكن الـ {{sievert}} بيحمل معاه معنى بيولوجي، فمينفعش نخلط بينهم ولا نجمعهم." },
        { w: 3, t: "الـ {{effective dose}} بتعبّر عن الخطر النسبي على الإنسان، سواء المريض أو العاملين.\nوبتاخد في حسابها الأعضاء اللي اتعرضت، لأن الأعضاء مش بنفس الـ {{radiosensitivity}} للسرطان والطفرات.\nوالمعادلة {{E = Σ WT × HT}}." },
        { w: 3, t: "الـ {{tissue weighting factor}} قيمة بتتحدد لكل عضو ومنطقة في الجسم.\nوفي {{ICRP 103}} الـ {{gonads}} {{0.08}}، والـ {{lung}} والـ {{colon}} والـ {{stomach}} والـ {{red bone marrow}} والـ {{breast}} {{0.12}} لكل واحد.\nوالـ {{thyroid}} {{0.04}}، والـ {{skin}} والـ {{brain}} و{{bone surface}} والـ {{salivary glands}} {{0.01}}.\nوالقيم دي كانت مختلفة في {{ICRP 30}} و {{ICRP 60}}، يعني هي قرار علمي بتاريخ مش ثابت أبدي." },
        { w: 3, t: "الـ {{self-dose}} هي جرعة العضو من الإشعاع اللي جواه.\nوالـ {{target}} هو العضو اللي بنحسب جرعته، والـ {{source}} هو العضو اللي نشاطه الإشعاعي بيسبب الجرعة.\nوعضو واحد ممكن يكون {{source}}، وأعضاء تانية تاخد الـ {{dose}} كـ {{targets}}.\nوالمريض بعد الحقن بيبقى {{source}} متحرك، فالـ {{dose}} بتوصل لأعضاء مش مقصودة." },
        { w: 3, t: "التحويلات اللي بتتسأل: {{1 Sv = 100 rem}} و {{1 Gy = 100 rad}} و {{1 Ci = 3.7×10¹⁰ Bq}} و {{1 C/kg = 3876 R}}.\nوالـ {{effective dose}} وحدتها {{Sv}} مش {{Gy}}، والـ {{Gy}} للـ {{absorbed dose}}." },
        { w: 2, t: "الـ {{LET}} هو إزاي الـ {{energy}} المترسبة بتتوزع على مسار الإشعاع.\nوالـ {{high-LET radiation}} زي {{alpha particles}} والـ {{neutrons}}، وبتدي ضرر بيولوجي أكبر بكتير لنفس الـ {{absorbed dose}}.\nوالـ {{low-LET radiation}} زي {{beta particles}} و{{gamma rays}} و{{X-rays}}.\nوالـ {{radiation weighting factor}} بتاع الـ {{photons}} والـ {{electrons}} {{1}}، والـ {{neutrons}} من {{5}} لـ {{20}} حسب الـ {{energy}}، و{{alpha particles}} و{{fission fragments}} {{20}}." },
        { w: 2, t: "الـ {{dose}} اللي بتوصل لعضو {{D = Ã × S}}، يعني الـ {{cumulated activity}} في العضو مضروبة في عامل {{S}}.\nوالـ {{S value}} بتعتمد على حجم العضو وشكله وكثافته، وعلى {{energy}} ونوع الإشعاع.\nفهي بتتحسب مرة واحدة لكل {{nuclide}} وعضو، وبتتضرب في الـ {{activity}} المتراكمة بتاع المريض." },
        { w: 1, t: "خد بالك من الفرق: الـ {{exposure}} بتوصف الإشعاع في الـ {{air}}، والـ {{absorbed dose}} بتوصف اللي اتمتص فعلاً في الـ {{tissue}}.\nوالـ {{roentgen}} للـ {{photons}} في الـ {{air}} بس، والـ {{gray}} لأي إشعاع وأي مادة." },
      ]
    },
    np4: {
      title: "رياضيات الـ decay law والـ half-life والـ specific activity",
      kicker: "مراجعة محاضرة 4",
      quiz: 8,
      recall: 10,
      items: [
        { w: 5, t: "الـ {{activity}} هي معدل نقصان عدد الـ {{radioactive atoms}}، وبتتكتب {{A = dN/dt = −λN}}.\nوإشارة السالب موجودة لأن عدد الـ {{atoms}} {{N}} بينقص.\nوالـ {{decay constant}} {{λ}} هو اللي بيحدد نسبة الـ {{atoms}} اللي بتتحلل في كل ثانية، وخاص بكل {{nuclide}}.\nولأن المعدل بيتناسب مع {{N}}، فالنقصان سريع في الأول وبيبطأ كل ما العينة تفضى.\nوبالدمج بين {{N0}} عند الزمن صفر و {{N}} عند الزمن {{t}} بيطلع {{N = N0 e^(−λt)}}، وده الـ {{radioactive decay law}}.\nوللنشاط نفس الشكل: {{A(t) = A0 e^(−λt)}}.\nوالفرق العملي إن {{N}} بتعد {{nuclides}} و {{A}} بتعد {{disintegrations}} في الثانية، والجهاز بيقيس الـ {{activity}} مش عدد الـ {{atoms}}." },
        { w: 5, t: "الـ {{half-life}} هو الزمن اللي بياخده نص {{nuclei}} العينة عشان تتحلل.\nوهو ثابت لكل {{nuclide}}، ومابيعتمدش على الكمية الموجودة.\nومثال: عينة {{50 gram}} و{{half-life}} {{3}} سنين، بعد {{3}} سنين بيتبقى {{25 gram}}، وبعد {{6}} سنين {{12.5 gram}}.\nوالكمية اللي بتختفي في كل فترة بتقل، لكن الزمن اللازم لنص اللي فاضل بيفضل ثابت.\nوالقانون {{t½ = ln 2/λ = 0.693/λ}}، و {{ln 2}} ثابت مالهوش علاقة بالـ {{nuclide}}.\nورياضيًا الكمية مبتوصلش صفر أبدًا." },
        { w: 4, t: "عدد الـ {{atoms}} بيتحسب من الـ {{mass}}: {{N = (m × Na × H)/M}}.\nو {{Na}} هو {{Avogadro's number}} وبيساوي {{6.022×10²³}} لكل مول.\nو {{H}} هو الـ {{isotopic abundance}}، ولازم يتضرب لأن العينة الطبيعية فيها {{stable isotopes}} كمان.\nولو أهملناها هنقدّر الـ {{activity}} أعلى من الحقيقة.\nوبالتعويض في {{A = λN}} يطلع {{A = (0.693 × m × Na × H)/(M × t½)}}.\nولو رتبناها من تاني بتدينا الـ {{half-life}} من {{activity}} مقاس: {{t½ = (0.693 × m × Na × H)/(A × M)}}." },
        { w: 3, t: "الـ {{activity}} بتعتمد على عدد الـ {{radioactive nuclei}} الموجودة، مش على {{mass}} العينة كلها.\nو {{A = λN}}، و {{λ = 0.693/t½}}.\nوالاتنين بينقصوا بنفس المعدل بالظبط، فممكن نحسب الـ {{activity}} في أي وقت من الـ {{activity}} الابتدائي والـ {{half-life}}." },
        { w: 3, t: "الـ {{becquerel}} هو تحول إشعاعي واحد في الثانية.\nوالـ {{curie}} {{1 Ci = 3.7×10¹⁰ Bq}}، وعكسها {{1 Bq = 2.7×10⁻¹¹ Ci}}.\nوالـ {{curie}} هو الوحدة الأقدم والأكتر استخدامًا." },
        { w: 3, t: "الـ {{specific activity}} هي الـ {{activity}} لكل وحدة {{mass}}، وممكن تتقال لكل وحدة حجم أو لكل مول.\nوبتتحسب بضرب عدد الـ {{atoms}} في الـ {{gram}} في {{λ}}.\nوالـ {{carrier-free}} معناه {{nuclide}} مشعة مش مخلوطة بكمية من الـ {{stable isotope}}.\nولو الـ {{specific activity}} واطية يبقى جزء من اللي المريض بياخده مش مشع، فهنحتاج {{mass}} أكبر.\nونفس العلاقة بتربطها بالـ {{half-life}}: {{t½ = (0.693 × Na × H)/(SA × M)}}." },
        { w: 2, t: "اشتقاق الـ {{half-life}}: نحط {{A = A0/2}} عند {{t = t½}}.\nفيطلع {{½ = e^(−λ t½)}}، وبأخذ اللوغاريتم {{ln 2 = λ t½}}، يعني {{t½ = ln 2/λ}}." },
        { w: 1, t: "غلطة تانية في الإشارة: {{A = −λN}} غلط، لأن الـ {{activity}} موجبة و {{A = λN}}.\nوالسالب مكانه في {{dN/dt = −λN}}." },
      ]
    },
    np5: {
      title: "الـ radioisotope generators: إزاي بنطلع الـ daughter وناخدها ونرمي الـ parent",
      kicker: "مراجعة محاضرة 5",
      quiz: 8,
      recall: 10,
      items: [
        { w: 5, t: "الـ {{ideal generator}} ناتجه لازم يكون معقّم و{{pyrogen-free}}، لأن الناتج بيتحقن في المريض.\nوالخصائص الكيميائية للـ {{daughter}} لازم تختلف عن الـ {{parent}} بدرجة تسمح بالفصل على الـ {{column}}.\nوالاستخلاص نفسه مافيهوش تفاعلات كيميائية عنيفة تضر بالـ {{column}} أو بالناتج.\nوكل خطوة لازم تتطلب {{minimal human intervention}}، لأن اللي بيعملها واقف جنب الـ {{activity}}.\nوالـ {{daughter}} لازم تكون قصيرة العمر و{{gamma emitter}}، عشان المريض يتصور بسرعة والـ {{activity}} تخرج من جسمه بسرعة.\nوعمر الـ {{parent}} لازم يكون طويل كفاية إن الـ {{generator}} يتشحن ويستخدم فترة معقولة، وقصير كفاية إن الـ {{daughter}} ترجع تتراكم بعد كل استخلاص.\nوالـ {{granddaughter}} لازم تكون مستقرة أو طويلة العمر جدًا، عشان المريض مايتعرضش لإشعاع من الأجيال اللي بعد النظير المستخدم.\nوالوحدة نفسها رخيصة ومدرَّعة بفاعلية وسهلة التخزين في منطقة الـ {{decay}} بعد عمرها المفيد." },
        { w: 4, t: "الـ {{radioisotopes}} بتوصل القسم بتلات طرق: {{generator produced isotopes}} و {{cyclotron produced isotopes}} و {{reactor produced isotopes}}.\nوالاختيار بينهم بيتحدد باللي النظير نفسه محتاجه.\nوالـ {{generator}} بيدينا {{daughter}} عمرها النصفي قصير جدًا لدرجة إنه مستحيل يتشحن، فالـ {{parent}} هو اللي بيتشحن والـ {{daughter}} بتتصنع في المكان نفسه.\nوالـ {{cyclotron}} بيصنع {{proton-rich isotopes}} بقذف {{target}} بـ {{charged particles}}.\nوالـ {{reactor}} بيصنع {{neutron-rich isotopes}} بالـ {{neutron capture}} أو الـ {{fission}}." },
        { w: 4, t: "الـ {{isotopic generator}} نظام مغلق شايل خليط من الـ {{parent}} والـ {{daughter}} في حالة اتزان، ومصمم إنه يطلع الـ {{daughter}} منفصلة عن الـ {{parent}}.\nوالـ {{column}} من الزجاج أو البلاستيك، ومحشو بـ {{alumina column}} حمضية أو {{hydrated zirconium oxide}}.\nوالـ {{parent}} بيتمص على المادة الماصة دي، وده سر الفصل كله، لأن الـ {{parent}} بيتربط بيها بقوة والـ {{daughter}} بخصائصها المختلفة مابترتبطش بنفس القوة.\nوحوالين الـ {{column}} {{lead shield}}، وفوقه قارورة {{saline}} وقارورة تفريغ." },
        { w: 3, t: "التشغيل بيمشي على خطوتين.\nالأول: لو سيبنا الـ {{generator}} لوحده، الـ {{parent}} بيتحلل للـ {{daughter}} و{{activity}} الـ {{daughter}} بتطلع لحد ما توصل لاتزان، وده بياخد كام {{half-life}} من الـ {{daughter}}.\nوبعدين بنمرر {{eluent}} على الـ {{column}}، فالـ {{daughter}} بتطلع مع الـ {{eluent}} والـ {{parent}} بيفضل مربوط.\nولو الـ {{daughter}} غازية زي {{krypton-81m}} بنستخدم الهوا أو الأكسجين بدل الـ {{saline}}.\nوالعملية دي اسمها {{elution}}، وبتتكرر {{milking}} طول ما الـ {{parent}} موجود، وعمر الـ {{generator}} المفيد هو {{half-life}} الـ {{parent}}." },
        { w: 3, t: "الـ {{generators}} المستخدمة إكلينيكيًا خمسة: {{germanium-68}} مع {{gallium-68}}، والـ {{rubidium-81}} مع {{krypton-81m}}، والـ {{strontium-82}} مع {{rubidium-82}}، والـ {{molybdenum-99}} مع {{technetium-99m}}، والـ {{tin-113}} مع {{indium-113m}}.\nوأربعة منهم في {{secular equilibrium}}، يعني عمر الـ {{parent}} أطول بكتير من الـ {{daughter}} لدرجة إن {{activity}} الـ {{daughter}} بيمشي ورا {{activity}} الـ {{parent}} وينزل معاه.\nو{{molybdenum generator}} هو الاستثناء وبيشتغل في {{transient equilibrium}}، وعشان كده توقيت استخلاصه بيتحسب ومابيتفترضش." },
        { w: 3, t: "في الـ {{transient equilibrium}} {{activity}} الـ {{daughter}} بيثبت عند مضاعف ثابت أعلى من {{activity}} الـ {{parent}} وبينزل معاه.\nو{{activity}} الـ {{daughter}} بيوصل لأقصاه بعد حوالي {{4}} {{half-lives}}، والـ {{generator}} بيتحلب كل {{24}} ساعة لأقصى {{activity}}.\nوخلال {{67}} ساعة، وهي {{11}} {{half-life}} للـ {{technetium-99m}}، بيكون {{50%}} من الـ {{molybdenum-99}} اتحلل، وده الحد العملي لعمر الـ {{generator}}.\nوالـ {{parent}} عمره {{67}} ساعة والـ {{daughter}} حوالي {{6}} ساعات، فالـ {{parent}} هو اللي بيعيد إنتاج الـ {{daughter}} على الـ {{column}}." },
        { w: 2, t: "الـ {{germanium-68}} عمره حوالي {{271}} يوم وبيدي {{gallium-68}} عند {{68}} دقيقة، ودي الصورة النموذجية للزوج: {{parent}} طويل و{{daughter}} قصير.\nونفس المنطق في الـ {{strontium-82}} مع {{rubidium-82}}، والـ {{tin-113}} مع {{indium-113m}}." },
        { w: 1, t: "سلسلة الـ {{generator}} تلات أجيال: الـ {{parent}} بيتحلل للـ {{daughter}}، والـ {{daughter}} بتتحلل لـ {{granddaughter}} مستقرة أو أطول عمرًا.\nو{{N1}} و {{N2}} و {{N3}} هي أعداد الـ {{radioactive atoms}} في كل جيل، و {{λ1}} و {{λ2}} {{decay constants}}." },
        { w: 1, t: "على مقياس لوغاريتمي الـ {{parent}} بيبان خط مستقيم، والـ {{daughter}} بتطلع من الصفر بعد الـ {{elution}} وتزيد لحد ما توصل لمستوى ثابت، وبعد كده الاتنين بيمشوا بنفس الميل.\nوالمسافة الرأسية بين الخطين هي النسبة بين {{activity}} الـ {{parent}} والـ {{daughter}}، وهي اللي بتفضل ثابتة طول عمر الـ {{generator}}." },
      ]
    },
    np6: {
      title: "إنتاج الـ radioisotopes بالـ cyclotron: الـ dees والـ reactions والـ PET nuclides",
      kicker: "مراجعة محاضرة 6",
      quiz: 8,
      recall: 10,
      items: [
        { w: 5, t: "تفاعل السيكلوترون بيتكتب على شكل داخل وخارج: {{(p,n)}} يعني بروتون داخل ونيوترون خارج، و {{(p,5n)}} يعني خمسة نيوترونات بتطلع، و {{(d,n)}} بيستخدم ديوترون.\nوالقنوات الشائعة: {{(d,n)}} و {{(p,pn)}} و {{(p,5n)}} و {{(p,α)}} و {{(α,n)}} و {{(α,pn)}}.\nوالقناة بتحدد الناتج قبل ما نشعّع: وعدد الـ {{protons}} بيزيد واحد مع {{(p,n)}} فالـ {{element}} بيطلع واحد أعلى في الـ {{periodic table}}.\nوالـ {{indium-111}} بيتعمل بتشعيع الـ {{cadmium-111}} بـ {{protons}} {{12 MeV}}: {{111Cd(p,n)111In}}، فالـ {{mass number}} بيفضل زي ما هو والـ {{element}} بيتغير.\nولو رفعنا الـ {{energy}} لـ {{40 MeV}} على {{yttrium-89 target}}، الـ {{nucleus}} بتفتح كذا {{channel}} في نفس الوقت، فيطلع {{Zr-89}} و {{Y-88}} و {{Zr-88}} و {{Sr-88}} و {{Zr-87}} و {{Y-87}} مع بعض، والتشعيع ده لازم يتبعه {{chemical separation}}." },
        { w: 5, t: "{{carbon-11}} عمره {{20.4}} دقيقة، و{{nitrogen-13}} عمره {{9.96}} دقيقة، و{{oxygen-15}} عمره {{2.05}} دقيقة، و{{fluorine-18}} عمره {{110}} دقيقة.\nوالتلاتة الأولى بالدقايق، فمستحيل يتشحنوا، ولازم الـ {{cyclotron}} يبقى جنب الـ {{scanner}} والتحضير سريع جدًا.\nوالـ {{fluorine-18}} عمره طويل كفاية إنه يتنقل بين المواقع ويتحضر منه مركب موسوم مظبوط، وعشان كده هو النظير الأكتر استخدامًا في الـ {{PET}}.\nوكلهم بيتستخدموا في دراسة فسيولوجيا الـ {{brain}} وأمراضه، وتحديد الـ {{focus}}، ودراسات الـ {{neuropharmacology}}." },
        { w: 4, t: "أجزاء الـ {{cyclotron}}: {{ion source}} في النص، وحواليه {{dees}} وهي قطبين مجوفين نص دايريين، و{{magnet}} كبير فوقهم وتحتهم، و{{radiofrequency oscillator}} بيغذي الـ {{dees}} بالـ {{voltage}}.\nوالمبدأ {{resonance acceleration}} على {{spiral path}}: الـ {{magnet}} بيلوي الـ {{path}}، والفراغ بين الـ {{dees}} بيدي دفعة كل مرة الـ {{particle}} يعدي منه.\nوجوه الـ {{dee}} مفيش تسريع خالص، لأن المعدن بيحجب الـ {{electric field}}، والتسريع كله في الفراغ.\nوسر الـ {{resonance}} إن زمن اللفة بيفضل شبه ثابت مهما زادت الـ {{energy}}، فالمذبذب بيقلب الـ {{voltage}} في اللحظة الصح.\nولما الـ {{spiral}} يوصل للحافة، الـ {{deflector}} بيحرف الـ {{beam}} وبيخرج من {{window}} على الـ {{target}}." },
        { w: 3, t: "{{Gamma emitters}} من الـ {{cyclotron}}: {{cobalt-57}} و{{gallium-67}} و{{indium-111}} و{{iodine-123}} و{{thallium-201}}.\nوكلهم بيتحللوا بـ {{electron capture}} وبعده إزالة إثارة {{gamma}}، فالـ {{gamma spectrum}} بتاعهم نضيف ومناسب للتصوير.\nوأنصاف أعمارهم من ساعات لأيام، فبيتصنعوا في موقع فيه {{cyclotron}} ويتشحنوا لمستشفيات ماعندهاش {{cyclotron}}.\nوده الفرق الجوهري بينهم وبين {{positron emitters}} اللي عمرها دقايق." },
        { w: 3, t: "تفاعلات إنتاج المجموعة دي: {{111Cd(p,n)111In}} و {{60Ni(p,α)57Co}} و {{56Fe(d,n)57Co}} و {{121Sb(α,2n)123I}} و {{203Tl(p,3n)201Pb}} اللي بيتحلل بعدها لثاليوم {{201}}، و {{68Zn(p,n)67Ga}}.\nوالناتج مابيتستعملش كده على طول، لأنه مختلط ببقايا الـ {{target}} اللي ماتفاعلش ومع {{nuclides}} تانية اتكونت في نفس التشعيع.\nوالفصل بـ {{chemical separation}}: {{ion exchange chromatography}} و {{solvent extraction}} و {{volatilization}}.\nوفي حالة الـ {{thallium}} بنسيب الـ {{lead}} يتحلل فترة وبعدها نفصل الـ {{thallium}}، لأن اللي عايزينه للتصوير هو الـ {{thallium}} مش الـ {{lead}}." },
        { w: 3, t: "نواتج السيكلوترون بتطلع عادة {{neutron deficient}}، لأن الـ {{cyclotron}} بيقذف {{protons}} أو {{light ions}} على {{stable target}}، فالناتج بيطلع فيه {{protons}} أكتر من اللي {{stable nucleus}} بنفس الـ {{mass}} تقدر تشيله.\nوعشان كده بيتحلل بإصدار {{β+}} أو بـ {{electron capture}}، وده اللي بيعيد التوازن بين البروتونات والنيوترونات.\nو{{nuclear pharmacy}} بتقسمهم مجموعتين: {{gamma emitters}} بتتصور بـ {{gamma camera}}، و{{positron emitters}} بتتصور بالـ {{PET}}." },
        { w: 1, t: "الـ {{reactor}} بيعمل العكس: بيضيف {{neutrons}} بدل ما يشيلها، فنواتجه {{neutron-rich}} وبتتحلل بإصدار {{β−}}." },
        { w: 1, t: "الـ {{cyclotron}} محتاج {{stable target}} بيتضرب بجسيمات معجّلة، وده الفرق الجوهري عن الـ {{generator}} اللي بياخد البنت من أب بيتحلل." },
        { w: 1, t: "الـ {{half-life}} هو اللي بيحدد طريقة الشغل: الـ {{short-lived isotopes}} لازم تتصنع في نفس المكان وتتستخدم في خلال ساعة، والـ {{fluorine-18}} هو الاستثناء اللي بيتنقل بين المواقع." },
      ]
    },
    np7: {
      title: "مفاهيم الـ nuclear medicine العامة: من الـ radionuclide للـ PET/CT",
      kicker: "مراجعة محاضرة 7",
      quiz: 10,
      recall: 10,
      items: [
        { w: 5, t: "الطب النووي مش صور بس، فيه تلات أنواع من الفحوصات.\nالأول التصوير، وده بيرسم وظيفة العضو: {{bones}} و{{brain}} و{{lungs}} و{{thyroid}} و{{kidneys}} و{{liver}} و{{spleen}} و{{circulatory system}} و{{stomach}} و{{GIT}} و{{tumours}} و{{abscesses}}.\nوالتاني {{non-imaging probe}}، وده بيقيس وظيفة بـ {{detector}} من غير صورة خالص، زي {{thyroid uptake}} وقياس {{cardiac output}}.\nوالتالت {{laboratory tests}}، ودي بتستخدم نفس الـ {{labelled compounds}} على عينات: {{GFR}} و{{iron kinetics}} و{{red cell volume}} و{{red cell survival}} ودراسات الـ {{absorption}}.\nوفيه نوع متخصص رابع هو {{radioimmunoassay}}، وبيقيس الهرمونات الببتيدية والستيرويدية والأدوية والفيتامينات بتركيزات مفيش طريقة كيميائية عادية توصلها." },
        { w: 5, t: "تحضير المريض بسيط، وأغلب الفحوصات مش محتاجة تحضير خاص.\nوشوية فحوصات بس المريض لازم يكون {{NPO}}.\nوالغالب إن المريض بيفضل بلبسه وبيشيل كل {{metal objects}}، لأن الـ {{metal}} ممكن يقلد حالة مرضية." },
        { w: 4, t: "الطب النووي فرع من الطب والتصوير الطبي بيستخدم مواد مشعة في التشخيص وفي العلاج.\nوالفرق الجوهري إن الـ {{anatomical imaging}} زي الـ CT والـ MRI بيصوّر التركيب، يعني الشكل والحدود والكثافة، وبيشوف العضو بعد ما يتغير شكله.\nإنما الطب النووي بيبص على {{organ function}}، يعني العضو شغال ولا لأ، وبيصور {{physiology}} الجسم وأجهزته.\nوعشان المادة المشعة بتدخل في مسار فسيولوجي حقيقي، بنتابع العملية وهي بتحصل في إنسان حي.\nوده اللي بيخليه يكشف الخلل الوظيفي قبل ما يبان أي تغير تشريحي." },
        { w: 3, t: "المستحضر بيتكون من جزئين: الـ {{radionuclide}} اللي بتبعت الإشعاع، والدواء اللي بيتعلم عليها واللي بيحملها للعضو المطلوب.\nوالاتنين مع بعض اسمهم {{radiopharmaceutical}}.\nوالمهم إن الـ {{drug}} هو اللي بيحدد الإشعاع يروح فين مش الـ {{nuclide}}، وعشان كده نفس الـ {{nuclide}} ممكن تتوجه لأعضاء مختلفة حسب الـ {{compound}}.\nوالـ {{drug}} بيتختار على أساس مشاركته في الوظيفة الفسيولوجية للعضو.\nولازم يكون {{sterile}}، وده سبب وجود {{radiopharmacy unit}} مسؤولة عن التحضير والقياس والتوثيق." },
        { w: 3, t: "الجدول اللي بيتسأل عليه سبع نظائر.\nو{{technetium-99m}} عمره {{6}} ساعات وطاقته {{140 keV}} وبييجي من {{generator}}.\nو{{iodine-123}} عمره {{13}} ساعة وطاقته {{159 keV}} وبالـ {{cyclotron}}، و{{iodine-131}} عمره {{8}} أيام وطاقته {{364 keV}} وبالـ {{reactor}}.\nو{{thallium-201}} عمره {{73}} ساعة وطاقته {{69-83 keV}}، و{{indium-111}} عمره {{68}} ساعة وطاقته {{171}} و {{245 keV}}، والاتنين بالـ {{cyclotron}}.\nو{{xenon-133}} عمره {{5.2}} يوم وطاقته {{81 keV}} وبالـ {{reactor}}، و{{fluorine-18}} عمره {{110}} دقيقة وطاقته {{511 keV}} وبالـ {{cyclotron}}.\nوالقاعدة: {{cyclotron nuclides}} {{neutron deficient}} وبتتحلل بـ {{electron capture}} أو {{β+}}، و{{reactor nuclides}} {{neutron-rich}} وبتتحلل بـ {{β−}}، و{{gamma energy}} هي اللي بتحدد أنهي {{camera}} تصورها." },
        { w: 3, t: "دمج {{PET/CT}} و {{SPECT/CT}} بيحط الوظيفة والشكل في صورة واحدة.\nالفحص الوظيفي بيتدمج مع {{anatomical landmarks}} بتاعة الـ CT، فالـ {{hot spot}} مابتبقاش بقعة على خلفية فاضية، بتبقى عضو أو {{tissue}} معروف باسمه ومكانه.\nوالدليل: كتلة سرطان ثدي خبيثة مكانش مظهرها باين في الـ CT ولا الـ {{MRI}} ولا الـ {{mammogram}}، والـ {{PET}} شافها مع انتشار في الـ {{axillary lymph nodes}}.\nوالنتيجة إننا بنعرف إن فيه خلل وظيفي وفي نفس الوقت بنعرف مكانه بالظبط، وده بيغير قرار العلاج." },
        { w: 2, t: "شوية أدوية مشعة بتطلب إن المريض يفضل معزول بعد الحقن، أو يتخلص من الـ {{urine}} بطريقة خاصة.\nودي من الحالات القليلة اللي ليها الاحتياطات دي في مسار الشغل." },
        { w: 2, t: "المريض بياخد حقنة الدواء المشع الأول، وبعدها يرجع للتصوير بعد فترة من دقايق لساعات حسب الفحص.\nوالفترة دي مش وقت ضايع، هي اللي الـ {{radiopharmaceutical}} فيها بيتراكم في العضو المطلوب لحد ما تركيزه يبقى كافي للتصوير." },
        { w: 1, t: "أنواع التصوير خمسة: {{static}} و {{dynamic}} و {{whole body}} و {{SPECT}} و {{PET}}.\nوالـ {{scintillation camera}} بتعرض بيانات في بعدين وبتدرس الوظيفة، و{{single detector}} منها بيكفي لفحوصات الغدة الدرقية لأنها عضو صغير وسطحي." },
        { w: 1, t: "الفوايد كبيرة جدًا، في التشخيص وحديثًا في العلاج، وسرطان الغدة الدرقية هو المثال الراسخ والليمفوما المثال الأحدث.\nوالـ {{radiation risk}} موجود لكنه صغير، وتقريبًا نفس مستوى الإشعاع اللي بناخده من المصادر الطبيعية.\nوعشان كده الـ {{benefit to risk ratio}} بيميل بشدة ناحية الفايدة، بشرط إن الفحص يكون له داعي إكلينيكي واضح." },
        { w: 1, t: "الغلطتين الشائعتين في المصطلحات: {{radionucleotide}} والصح {{radionuclide}}، و {{Position Emission Tomography}} والصح {{Positron Emission Tomography}}." },
      ]
    },
    np8: {
      title: "الـ gamma camera: الـ crystal والـ PM tubes والـ collimator",
      kicker: "مراجعة محاضرة 8",
      quiz: 8,
      recall: 10,
      items: [
        { w: 6, t: "الـ {{collimator}} بيتفرق في تلات حاجات: قطر الفتحة وعمقها وسُمك الـ {{septa}} بين الفتحات.\nوفتحات ضيقة وعميقة و{{septa}} سميكة بتحجب الأشعة المايلة أحسن، فـ {{spatial resolution}} يتحسن.\nلكن {{photons}} أقل بتوصل للـ {{crystal}}، فـ {{sensitivity}} تقل، ومحتاج اكتساب أطول أو جرعة أكبر.\nوالعلاقة عكسية بين {{sensitivity}} و {{spatial resolution}}، فمفيش محوّز مثالي.\nوالصح هو اللي يناسب الفحص اللي قدامك." },
        { w: 4, t: "الـ {{crystal}} من {{NaI(Tl)}}، وقطره بين {{25}} و {{40}} سم وسُمكه حوالي {{1}} سم.\nوالسُمك بيتحسب عشان يمسك {{gamma}} {{140 keV}} بتاعة الـ {{technetium-99m}} بكفاءة ويحولها لضوء.\nوالقطر بيتختار حسب التطبيق: {{25}} سم للقلب و {{40}} سم للرئتين.\nوتحت الـ {{crystal}} من {{37}} لـ {{91}} {{PM tube}} في مصفوفة ثنائية الأبعاد جوه الـ {{camera head}}.\nوالتصميم ده طوّره هال أنجر، وعشان كده بتتسمى {{Anger camera}}." },
        { w: 4, t: "الـ {{position circuit}} بيحوّل إشارات الـ {{PM tubes}} لأربع إشارات {{+X}} و {{−X}} و {{+Y}} و {{−Y}} بتحدد مكان الـ {{scintillation}} في الـ {{crystal}}.\nوفي نفس الوقت {{summation circuit}} بيجمع الأربعة في نبضة واحدة اسمها {{Z pulse}} بتمثل شدة الـ {{scintillation}}.\nوعلى الـ {{oscilloscope}} نقطة ضوء بتظهر في المكان المقابل، والعين هي اللي بتجمع الصورة." },
        { w: 3, t: "الـ {{collimator}} بيركب قدام الـ {{camera head}}، وبيحجب كل الـ {{gamma rays}} إلا اللي بتمشي عمودي على الـ {{crystal}}.\nوالـ {{gamma rays}} صعب جدًا نعملها تركيز زي الـ {{lens}} الفوتوغرافية.\nومن غيره الأشعة المايلة بتدخل الـ {{crystal}} وتضلل الصورة وتضيع حدود العضو، فالصورة تبقى ضبابية." },
        { w: 3, t: "الـ {{pulse height analyser}} بيعدّي النبضات اللي جوه {{photopeak}} بس، وده معناه إنه بيقبل أحداث {{photoelectric}} ويرفض {{scatter}}.\nوده اللي بيمنع إن الصورة تتملى ضوضاء من الأشعة المتشتتة اللي فقدت جزء من الـ {{energy}} بتاعتها." },
        { w: 3, t: "إشارات الموضع بتتغذى لـ {{computer memory}}، وده اللي بيدي {{digital image processing}}.\nفمحتويات الـ {{memory}} بتتعرض بألوان مختلفة بتمثل تراكيز مختلفة للمستحضر جوه العضو.\nوبتدي تحكم سريع في الاكتساب والعرض، وتحليل صورة واحدة أو تتابع صور، وكتابة بيانات المريض، والتخزين، والإرسال على الشبكة." },
        { w: 2, t: "المريض مش بين أنبوبة وفيلم: بنديله مادة مشعة اسمها {{radiopharmaceutical}} أو {{radiotracer}}، بتدخل مسار فسيولوجي حقيقي وبتتراكم شوية في عضو.\nوالمثال الكلاسيكي {{99mTc-tin colloid}}: بالـ {{intravenous injection}} معظمه بيروح للـ {{liver}}، وبيطلع {{gamma}} من هناك.\nوالصورة بتوريك التوزيع، وتعرف منها الـ {{liver}} شغال طبيعي ولا فيه أجزاء متضررة." },
        { w: 1, t: "تصاميم المحوّز التانية: {{diverging hole collimator}} بيدي صورة مصغّرة، و{{converging hole collimator}} و {{pin-hole collimator}} بيدّوا صورة مكبّرة.\nو{{diverging}} بيفيد لما عضو كبير زي الـ {{lung}} لازم يدخل مجال رؤية صغير، والـ {{pinhole}} للتصوير المكبر للأعضاء الصغيرة زي الـ {{thyroid}}.\nواللي بيحدد شكل الصورة هو تصميم الثقوب مش البلورة." },
      ]
    },
    np9: {
      title: "الـ SPECT: الـ projections والـ reconstruction والكاميرات متعددة الرؤوس",
      kicker: "مراجعة محاضرة 9",
      quiz: 8,
      recall: 10,
      items: [
        { w: 5, t: "الـ {{SPECT}} تصوير مقطعي بأشعة جاما، يعني إعادة بناء من إسقاطات كتير.\nوالـ {{planar imaging}} العادي بيدي صورة ثنائية الأبعاد، إنما SPECT بيدي {{3D information}} بتتعرض في شرائح عرضية وتتعاد صياغتها على أي محور.\nوالجهاز {{gamma camera}} مركبة على {{gantry}} بيلف حوالين ترابيزة المريض.\nو{{detector head}} هو الـ {{block}} الكبير المستوي اللي بيقابل الترابيزة، وكل حاجة تانية في الغرفة موجودة عشان توديه لزاوية معينة وتثبّت المريض ما يتحركش لحد ما العدّ يتجمع." },
        { w: 5, t: "التقنية بتحتاج حقن {{radionuclide}} باعث لأشعة جاما في دم المريض.\nوالتصوير بيعتمد على إن المستحضر بيتركز في الأنسجة المريضة أكتر من السليمة، فخريطة التوزيع بتوضح مكان المرض، وده اسمه {{localisation}}.\nوالفوتونات بتتكشف بكاشف محوّز واحد أو مجموعة كواشف حوالين المريض، ومعظم الأنظمة بتستخدم {{sodium iodide}} الوميضي.\nوبنكتسب كذا صورة ثنائية الأبعاد اسمها {{projection}} من زوايا متعددة، والحاسب بيطبق {{tomographic reconstruction algorithm}} عليها فبيطلع بيانات ثلاثية الأبعاد." },
        { w: 3, t: "الإسقاطات بتتجمع أثناء الدوران كل {{3}} لـ {{6}} درجات.\nوالدورة الكاملة {{360}} درجة بتستخدم في معظم الحالات للحصول على إعادة بناء مثالية.\nوزمن كل إسقاط {{15-20}} ثانية، فالزمن الكلي للفحص {{15-20}} دقيقة." },
        { w: 3, t: "الـ {{dual-headed camera}} راسين بينهم {{180}} درجة بيكتسبوا إسقاطين في نفس الوقت.\nوالـ {{triple-head camera}} تلات رؤوس بينهم {{120}} درجة.\nوكل رأس بيلف نص الدورة بس، والاتنين بيعدّوا في نفس اللحظة، فزمن الفحص بيقل أو عدد الفوتونات المكتسبة بيزيد.\nوفي تصوير القلب بيفيد راسين بينهم {{90}} درجة، وفي تصوير العظام للجسم كله مسح {{180}} درجة." },
        { w: 3, t: "تصوير عضلة القلب بيتعمل بمستحضر {{MIBI}} وتحت ظروف إجهاد.\nوالمناطق اللي الدم مش واصلها بتظهر كمناطق أبرد، فـ {{perfusion}} هو اللي بيتقرأ.\nوالتلات محاور هي {{vertical long axis}} و {{horizontal long axis}} و {{short axis}}، والأسامي هي اللي بتتغير مش العضو.\nوفي المحور الطولي الرأسي الـ {{anterior wall}} فوق والـ {{inferior wall}} تحت والـ {{apex}} عند الطرف اللي الاتنين بيلتقوا فيه، وفي الأفقي الـ {{septum}} على ناحية والـ {{lateral wall}} على التانية، وفي القصير الـ {{ventricle}} بيتقطع كحلقة.\nوالـ {{wall}} اللي بعض الكتب بتسميها خلفية هي نفسها اللي بنسميها سفلية هنا، وده الفرق اللي بيلخبط في الامتحان." },
        { w: 3, t: "الـ {{brain}}: شكل توزيع المستحضر بيختلف بين الـ {{grey matter}} والـ {{white matter}} وبين الناحية اليمين والشمال، والمناطق اللي فيها أعلى تجمع اسمها {{hot spots}}.\nوالـ {{kidneys}}: فحص بمستحضر {{MAG3}} بيتصور لقطة ورا لقطة والمستحضر بيخرج من الـ {{kidneys}}، فاللي بنشوفه وظيفة الـ {{kidney}} مع الوقت مش صورة ثابتة.\nوالـ {{bones}}: {{bone scan}} بيتعمل لتقييم نمو الـ {{bones}} والبحث عن الـ {{bone tumours}}، والمناطق الغامقة هي اللي فيها {{bone turnover}} أسرع، وورم أو كسر بيلتئم أو التهاب كلهم بيبانوا بالشكل ده." },
        { w: 2, t: "أكبر تطور في SPECT كان تركيب أكتر من رأس كشف، وده بيحسن {{system sensitivity}}، فبيقصّر زمن الاكتساب أو بيضاعف عدد الفوتونات المكتسبة.\nوتحسين خصائص الكاميرا كان أساسًا بسبب {{digital head electronics}}، اللي بدّلت دائرة الموضع التماثلية القديمة: خرج كل {{PM tube}} بيتحول لرقمي وبعدين بتتحسب الإحداثيات المكانية." },
        { w: 1, t: "المستحضرات نفسها بتتستخدم في التصوير المستوي وفي SPECT، والمريض ممكن ينتقل من تصوير مستوي لـ SPECT على نفس الترابيزة بإعادة ضبط الكاميرا، وده اسمه {{reconfiguration}}." },
        { w: 1, t: "الـ {{collimator}} بيدي صورة واضحة لأنه بيقبل بس أشعة جاما اللي على خط الثقوب، والباقي بيتمص في الـ {{lead}} ومابيوصلش للـ {{crystal}}.\nوالـ {{lead housing}} في الكاميرا المجمعة بيضمن إن اللي بيتكشف بس أشعة جاما الطالعة من المريض." },
      ]
    },
    np10: {
      title: "الـ PET: الـ annihilation والـ coincidence والـ FDG",
      kicker: "مراجعة محاضرة 10",
      quiz: 8,
      recall: 10,
      items: [
        { w: 6, t: "نويدات الـ {{PET}} وأنصاف أعمارها: الكربون {{11}} حوالي {{20}} دقيقة، والنيتروجين {{13}} حوالي {{10}} دقايق، والأكسجين {{15}} حوالي {{2}} دقيقة، والفلور {{18}} حوالي {{110}} دقيقة.\nوالفترة القصيرة بتحدد الجغرافيا: الـ {{radiotracers}} بتتعمل في {{cyclotron}} قريب من وحدة الـ PET.\nواللي محتاج يشحن {{tracer}} يختار الفلور {{18}}، لأن {{110}} دقيقة هي الأطول في القايمة، وعشان كده الـ {{FDG}} بيتشحن.\nوعمر النصف القصير معناه إن التصوير لازم يتم بسرعة." },
        { w: 6, t: "الكاشف مش بيشوف البوزيترون، بيشوف الزوج.\nالـ {{coincidence detection}} بتقبل فوتونين وصلوا كزوج في نافذة زمنية كام {{nanosecond}}، وترفض الفوتونات الفردية والأزواج اللي بتوصل بفارق وقت كبير.\nفالـ {{random events}} والضوضاء بتترمي، واللي بيتسجل هو الفناء الحقيقي.\nوالانبعاث المتضاد هو اللي بيدي الـ PET قدرته على التحديد المكاني، لأن الخط بين الفوتونين هو {{line of response}}.\nوالكاشف {{scintillator}} بيطلع ضوء، وبيتقاس بـ {{photomultiplier tubes}} أو {{silicon avalanche photodiodes}} جوه {{detector blocks}} مرصوصة في حلقة حوالين المريض." },
        { w: 5, t: "البوزيترون بيمشي في الأنسجة مسافة قصيرة، عادة أقل من {{1 mm}} حسب النويدة، وبيفقد طاقته.\nولما يلاقي إلكترون الاتنين بيفنوا ويطلع فوتونين {{511 keV}} في اتجاهين متعاكسين.\nوالـ {{511 keV}} مش رقم عشوائي: هي طاقة سكون الإلكترون، لأن كتلة الجسيمين بتتحول لطاقة {{E = mc²}}.\nوالفناء بيحصل جوه الحلقة، وبوجود كواشف على الطوق كله فيه دايمًا بلوكين متقابلين بيلقطوا الفوتونين من أي زاوية، من غير ما نحرك المريض." },
        { w: 3, t: "خطوات الفحص: حقن {{tracer}} قصير العمر في الدم، وهو كيميائيًا جزء من جزيء نشط بيولوجيًا.\nوبعدها {{waiting period}} بيتركز فيها في الأنسجة المطلوبة، وبعدها بندخل المريض في الماسح.\nومع الـ {{FDG}} الانتظار عادة حوالي ساعة." },
        { w: 3, t: "الـ {{PET/CT}} بياخد الصورة الوظيفية ثلاثية الأبعاد مع مسح CT في نفس الجلسة وعلى نفس الجهاز.\nفالـ CT بيدي الخريطة التشريحية للبيانات الوظيفية.\nوهو مش بيحل محل كاشف الـ PET، هو بيضيف عليه الشكل والمكان." },
        { w: 1, t: "الـ {{FDG}} هو {{fluorodeoxyglucose}}، نظير للجلوكوز معلَّم بالفلور {{18}}.\nوبيدخل الخلية عن طريق نفس {{glucose transporters}}، وبيتعمل له {{phosphorylation}} مرة واحدة.\nلكنه ناقص مجموعة الهيدروكسيل في الموضع التاني، فمش قادر يكمل دورة {{Krebs}}، فبيتحبس جوه الخلية.\nفالخلية اللي بتاكل سكر أكتر بتجمع FDG أكتر، والصورة تبقى خريطة استهلاك الجلوكوز، وعشان كده الأورام والالتهابات ومناطق المخ النشطة بتظهر ساخنة." },
        { w: 1, t: "الـ {{sinogram}} تجميع أحداث الفناء، وكل عنصر فيه بيحمل عدد الفناءات في اتجاه {{projection}} معين.\nواللي بتشوفه في الآخر مبني من ملايين الخطوط المعدودة دي." },
        { w: 1, t: "الـ {{PET}} تصوير مقطعي بالإصدار البوزيتروني، تقنية طب نووي بتطلع صورة ثلاثية الأبعاد للعمليات الوظيفية في الجسم من {{tracers}} بتبعث بوزيترونات." },
      ]
    },
    np11: {
      title: "الـ dosimetry: التأثيرات الحتمية والعشوائية وأرقام المخاطر والـ dosimeters",
      kicker: "مراجعة محاضرة 11",
      quiz: 8,
      recall: 10,
      items: [
        { w: 4, t: "التأثيرات البيولوجية نوعين: {{deterministic}} و {{stochastic}}.\nالـ {{deterministic}} سببها {{cell killing}}، وليها {{threshold}} تحتها التأثير مش بيحصل، وفوقها شدة التأثير بتزيد مع الجرعة مش احتماليته.\nوأمثلتها التأثيرات {{teratogenic}} على الـ {{fetus}}، وتلف الـ {{skin}}، والـ {{cataracts}}.\nوالـ {{stochastic}} بنقلل احتمالها بالحدود.\nوعشان كده في الـ deterministic بنحسب جرعة العضو نفسه، وفي الـ stochastic بنحسب {{effective dose}}." },
        { w: 4, t: "الـ {{ICRP}} بيحسب خطر السرطان المميت بـ {{0.04}} لكل سيفرت، يعني {{0.0004}} لكل ريم.\nوالأمثلة على نفس الأساس: {{10 mSv}} حالة وفاة لكل {{2500}} شخص، و {{1 mSv}} واحدة لكل {{25000}}، و {{50 mSv}} واحدة لكل {{500}}." },
        { w: 4, t: "الـ {{dosimeter}} بيقيس الجرعة من تغير فيزيائي أو كيميائي في مادة مشععة: {{ionization}} أو ارتفاع في الحرارة أو تغير في اللون.\nوالجدول: {{aqueous ferrous sulphate}} بيتقرأ بالـ {{spectrophotometry}} وبيغطي {{40-400 Gy}}، والـ {{aqueous glucose}} بالـ {{polarimetry}}.\nوالـ {{alanine}} على {{radicals}} محتجزة بيتقرأ بالـ {{EPR}}، والـ {{radiochromic dye film}} على تغير اللون، والفيلم الفوتوغرافي على الاسمرار.\nوالـ {{lithium fluoride}} على إلكترونات وثقوب محتجزة بيتقرأ بالـ {{thermoluminescence}}.\nوالأكتر حساسية في الجدول هو {{lithium fluoride}} من {{10⁻⁵}} لـ {{10³ Gy}}، وده اللي يناسب قياس الجرعات الصغيرة في الحماية." },
        { w: 3, t: "ليه بنقيّم الجرعة: الضرر الوراثي في النسل، وضرر الجنين، والسرطان في الشخص المشعع، وأمراض تانية أو شيخوخة غير محددة.\nوعند الجرعات المتوسطة من {{0.5}} لـ {{4 Gy}} المخاطر بتزيد خطيًا تقريبًا مع الجرعة.\nو{{1 Gy}} حاد لمجموعة من الجنسين وكل الأعمار بيدي خطر كلي حوالي {{10%}}." },
        { w: 3, t: "الـ {{linear no-threshold}} هو موديل الـ {{ICRP}}: الخطر بيتناسب مع الـ {{effective dose}} عند كل المستويات.\nومفيش جرعة تعتبر آمنة تمامًا، فالحماية بتتطبق على كل الجرعات.\nوعشان كده الـ {{ALARA}} في الشغل اليومي مش في الحوادث بس." },
        { w: 3, t: "فترات الكمون بتختلف بالنوع: أقصرها {{leukaemia}} من {{7}} لـ {{10}} سنين، وأطولها الـ {{brain}} والـ {{cervix}} حوالي {{27}} سنة.\nوبينهم الـ {{thyroid}} {{5-20}}، والـ {{bone}} {{10-15}}، والـ {{stomach}} {{14}}، والـ {{lung}} {{25}}، والـ {{breast}} {{22}}، والـ {{intestine}} {{26}}، والـ {{skin}} {{24}}، والـ {{salivary glands}} {{20}}.\nوعمليًا معناها إنك مش متوقع ورم بعد التعرض فورًا، والمتابعة طويلة المدى هي اللي بتكشفه." },
        { w: 3, t: "{{Beta emitters}} مداها في الـ {{tissues}} قصير جدًا، ملليمترات، فالـ {{energy}} بتتمتص في طبقة رقيقة وخطرها الأساسي {{internal}} أو {{skin contact}}.\nو{{gamma emitters}} بتأين بشكل غير مباشر وبتدي جرعة على مسافة، والـ {{dose}} بتعتمد على المسافة والـ {{attenuation}}: {{D ∝ A/r²}} وبتتناسب مع الـ {{fluence}} مضروب في الـ {{energy}}.\nوعشان كده الـ {{gamma dose}} بتقل بالمسافة، بينما الـ {{beta dose}} محلية." },
        { w: 1, t: "حساب جرعة بيتا: تحدد الـ {{initial dose rate}}، وتحدد المنطقة، وتجيب الـ {{activity}} بالملي كوري وتقسمها على الكتلة للتركيز.\nوتطلع الطاقة المنبعثة في الثانية لكل جرام، وتحولها لـ {{dose rate}} بالراد في الساعة، وتضربها في الفترة الزمنية." },
        { w: 1, t: "الـ {{ALI}} هو الحد السنوي للتناول، ووظيفته منع تراكم النويدات المشعة في الجسم فوق الحدود المسموحة.\nوالـ {{effective dose}} {{E = Σ wT × wR × DT,R}}، والنتيجة كمية مرتبطة بالخطر مش ضرر مباشر." },
      ]
    },
    np12: {
      title: "الـ radiation protection: المبادئ والـ dose limits والقواعد التلاتة",
      kicker: "مراجعة محاضرة 12",
      quiz: 8,
      recall: 10,
      items: [
        { w: 4, t: "مبادئ الـ {{ICRP}} التلاتة: {{justification}} يعني الفايدة لازم تغلب الـ {{detriment}} الإشعاعي.\nو{{optimization}} يعني {{ALARA}}، الإشعاع واحتماليته يفضلوا أقل ما يمكن الوصول له بشكل معقول مع مراعاة العوامل الاقتصادية والاجتماعية.\nو{{limitation}} يعني حدود رقمية للعاملين والجمهور مينفعش تتعدى.\nوالـ {{ALARA}} مش تجنب: معناها تقلل الجرعة مع الحفاظ على القيمة التشخيصية.\nفرفض أشعة بعد كسر عشان توفر يوم من العمر غير معقول، لأن فايدة التشخيص أكبر بكتير." },
        { w: 3, t: "حدود العامل البالغ: {{20 mSv}} في السنة كمتوسط على {{5}} سنين، وبحد أقصى {{100 mSv}} في الخمس سنين، و{{50 mSv}} في سنة واحدة في حالات خاصة.\nوعدسة العين {{150 mSv}} في السنة، والأطراف أو الجلد {{500 mSv}} في السنة.\nوجرعة الجلد بتتحسب كمتوسط على أكتر سنتيمتر مربع مشعع." },
        { w: 3, t: "مخزن المصادر لازم يكون {{controlled area}}، محمي من الظروف البيئية، بيتستخدم للمواد المشعة بس، ومحاط بـ {{shielding}} كفاية، ومقاوم للحريق، ومؤمَّن.\nوأهداف التصميم: سلامة المصادر، وتحسين تعرض الفريق والمريض والجمهور، ومنع {{contamination spread}}، والحفاظ على {{background}} واطي، وتلبية متطلبات الـ {{radiopharmacy}}." },
        { w: 3, t: "القواعد التلاتة الذهبية: {{time}} يعني أقل وقت ممكن قرب المصدر، و{{distance}} يعني الـ {{dose rate}} بتقل بمربع المسافة.\nو{{D2/D1 = (d1/d2)²}}، فمضاعفة المسافة بتنزل المعدل للربع، وأدوات الـ {{remote handling}} بتضيف مسافة بدون تعريض الإيدين.\nو{{shielding}} يعني مادة بين المصدر والشخص، ونوعها بيتحدد بقدرة النفاذية للإشعاع.\nوالتلاتة مع بعض بينزلوا الجرعة أكتر بكتير." },
        { w: 3, t: "الـ {{dose limits}} مش شاملة: مش بتشمل الـ {{natural background}}، يعني الأشعة الكونية والعناصر المشعة الطبيعية في البيئة، وحوالي {{4 mSv}} في السنة.\nولا بتشمل الإشعاع التشخيصي أو العلاجي." },
        { w: 2, t: "التعرض الخارجي مصدره بره الجسم، والجرعة بتستمر طول ما المصدر قادر يوصل، فلو بعدت أو حجبت أو قللت الوقت الجرعة تقف.\nوالتعرض الداخلي المادة المشعة بتدخل الجسم بالتنفس أو الأكل أو الشرب أو من جرح، وبتفضل جوه لحد ما النظير يتحلل أو يتطرد.\nفالحماية هنا بمنع الدخول والتهوية والنظافة الشخصية ومراقبة التلوث، لأن الحجب الخارجي مش نافع بعد ما المصدر يبقى جوه." },
        { w: 2, t: "أرضيات القسم لازم تكون {{impervious}} وقابلة للغسل ومقاومة للكيماويات، ومقوّسة عند الحوائط، وكل الوصلات مقفولة وملزوقة، ومفيش موكيت.\nوالحيطان والأسقف ناعمة وقابلة للغسل بوصلات مقفولة ودهان لامع غير مسامي.\nوأسطح الشغل بتتغطى بـ {{absorbent paper}}.\nوكل ده لمنع انتشار التلوث غير المتحكم فيه." },
        { w: 2, t: "الـ {{justification}} بتقول اعمل الفحص ولا لأ، والـ {{optimization}} بعدها بتخلي الجرعة أقل ما يمكن للفحص المبرر.\nفالإجراء المبرر لسه محتاج optimization، لأن الـ justification بس بتقول إن الفايدة أكبر من الخطر." },
        { w: 1, t: "حدود التلاميذ من {{16}} لـ {{18}} سنة: الجسم كله {{6 mSv}} في السنة، وعدسة العين {{50}}، والأطراف والجلد {{150}}.\nوحدود الجمهور: {{1 mSv}} في السنة، وعدسة العين {{15}}، والجلد {{50}}.\nوالعاملة الحامل بتتحمى الأجنة عند مستوى الجمهور، {{1 mSv}} لباقي فترة الحمل من لحظة الإبلاغ." },
        { w: 1, t: "الـ {{radiation protection}} هي العلم والممارسة اللي بيحددوا ضرر الإشعاع على الإنسان.\nوالهدفين: منع التأثيرات {{deterministic}} وتقليل احتمال التأثيرات {{stochastic}}.\nوالمنطق نسبي مش صفر، لأن الناس بتتعامل مع مخاطر يومية زي عبور الشارع والتدخين." },
        { w: 1, t: "تحسين التعرض التشخيصي: استخدام معلومات الفحوصات السابقة، وأقل تعريض ممكن يحقق هدف الفحص، والرجوع للـ {{guidance levels}} كمرجع للتعرض الطبي." },
        { w: 1, t: "التعرضات العرضية للمرضى: علاج مريض أو نسيج غلط، أو دواء غلط، أو جرعة أو تجزئة أو حجم حقل مختلف بشكل جوهري عن المقصود، أو فشل المعدات اللي ممكن يسبب تعرض مختلف بشكل كبير." },
      ]
    },
    photo1: {
      title: "أساسيات التصوير الضوئي والـ X-rays: من الـ camera obscura للـ radiograph",
      kicker: "مراجعة محاضرة 1",
      quiz: 13,
      recall: 8,
      items: [
        { w: 5, t: "الـ {{camera obscura}} صندوق في حيطة من حيطانه فتحة صغيرة.\nوالنور الجاي من جسم برة بيعدي الفتحة وبيقع على الحيطة المقابلة، فالصورة بتوصل مقلوبة.\nوهي مقلوبة بس مش معكوسة يمين وشمال، والتفصيلة دي هي اللي بتتسأل.\nوالفكرة إن النور بيمشي في خطوط مستقيمة وإن الفتحة الصغيرة بتجمع الخطوط في صورة على الحيطة المقابلة.\nوأول من كتب عنها الصينيين، وحكايتها بترجع لحوالي {{2500}} سنة." },
        { w: 5, t: "الرسمة اللي باقية من {{1646}} بتوري النسخة الشغالة: قشرة خارجية فيها عدسة في نص كل حيطة، وقشرة داخلية مبطنة بورق شفاف يتترسم عليه.\nوالورق الشفاف ده أول محاولة لتثبيت الصورة بدل ما تتفرج عليها وخلاص.\nوالنسخة المحمولة اتعملت سنة {{1769}}، وواحدة منها خيمة يدخلها الفنان، والتانية جهاز على طاولة فيه سطح رسم وعدسة في القمة.\nوالاتنين بيشتغلوا بنفس المبدأ، والفرق في الحجم والسهولة بس." },
        { w: 3, t: "{{Kodachrome}} سنة {{1936}} كانت أول فيلم ملون بأكتر من طبقة، فالتعريض الواحد طلّع صورة ملونة بدل 3 صور منفصلة.\nو{{Polaroid}} سنة {{1963}} أول فيلم ملون فوري، والكيميا جوّه الشريحة فالصورة بتطلع جاهزة من غير غرفة مظلمة.\nوكوداك نزّلت كاميرا الديسك سنة {{1983}}، والـ {{Photo CD}} سنة {{1992}} نقل الصورة من الفيلم لقرص رقمي." },
        { w: 3, t: "رونتجن اكتشف الأشعة السينية في {{8 نوفمبر 1895}} في معمله، لما شاف توهج من شاشة فسفورية والأنبوبة مغطاة.\nوأدرك إن فيه شعاع غير مرئي بينبعث من الأنبوبة ويقدر يعدي الورق السميك اللي بيغطيها.\nوسماه أشعة إكس لأن {{X}} في الرياضيات رمز الكمية المجهولة.\nوصوّر بيه إيد مراته، وخد نوبل في الفيزياء سنة {{1901}}." },
        { w: 3, t: "الكاثود بيحمل فِتلة زي اللي في اللمبة، والتيار اللي بيعدي فيها بيسخّنها والحرارة بتفصل عنها إلكترونات.\nوالجهد العالي بيسحب الإلكترونات الحرة ناحية الأنود، اللي هدفه مصنوع من التنجستن.\nوالصدمة بتعمل تبادل طاقة جوّه الهدف، وجزء من الطاقة بيخرج كأشعة سينية.\nوكل خطوة ليها تحكم: تيار الفتلة بيحدد عدد الإلكترونات، والجهد بيحدد قوة دفعها، ومادة الهدف بتحدد قد إيه من الطاقة يتحول لأشعة بدل حرارة." },
        { w: 3, t: "الصورة الفوتوغرافية بتسجل نور منعكس من سطح الجسم، والصورة الإشعاعية بتسجل أشعة عدّت من جوّه.\nفالـ {{radiograph}} صورة ظل، وبتتكوّن لما الأجسام اللي في الطريق تضعّف الشعاع، والتفاعل ده اسمه {{attenuation}}.\nوكل ما الجزء بيمتص ويتشتت أكتر، الأشعة اللي بتوصل الفيلم وراه بتقل، والجزء ده بيبان أفتح.\nفالعظم بيمتص بقوة وبيطلع أبيض، والتجويف المليان غاز بيمتص بقليل وبيطلع غامق، والأنسجة الرخوة بين الاتنين." },
        { w: 3, t: "اللي بيعمل التفاصيل هو اختلاف نوع وكمية المادة اللي الشعاع بيقطعها.\nوالفيلم بيحمله في اللحظة دي صورة كامنة اسمها {{latent image}}: التغيير موجود بس مابيتشافش.\nوما بتظهرش إلا بعد المعالجة.\nوفي أول صورة لإيد مراته، العظام والخاتم كثيفة وفاتحة، والأنسجة الرخوة ضباب خفيف حواليها، والخلفية غامقة." },
        { w: 2, t: "كلمة {{photography}} يونانية من كلمتين معناهم الكتابة بالنور.\nوالكلمة اتستخدمت أول مرة سنة {{1839}}، وهي نفس سنة اختراع العملية.\nوالتعريف ينطبق على الأشعة كمان: الصورة بتتكوّن لما إشعاع يوصل لمادة بتسجله، والفرق في نوع الإشعاع مش في فكرة التسجيل." },
        { w: 2, t: "الطيف بيمشي من أشعة جاما عند أقصر الأطوال الموجية لأشعة الراديو عند أطولها.\nوالأشعة السينية بتقع بين جاما وفوق البنفسجية.\nوالنطاقات مابتختلفش إلا في الطول الموجي والتردد والطاقة، وكل ما الطول يقصر الطاقة تزيد.\nوالنور المرئي شريحة ضيقة من حوالي {{400}} لـ {{700}} نانومتر، ونطاق الأشعة السينية عند أطوال موجية حوالي واحد على مية من النانومتر." },
        { w: 1, t: "الكورس بيمشي مع الصورة من أولها لآخرها: تكوين الصورة، والفيلم، والـ {{intensifying screens}}، والـ {{cassette}}، والمعالجة وكيماوياتها، والأجهزة، والتعامل مع الفيلم، والدارك روم." },
        { w: 1, t: "السلسلة بالترتيب: الطلب والمريض، واختيار الإسقاط وعوامل التعريض، والشعاع اللي بيتولد في الأنبوبة، والمريض في الشعاع، والصورة الكامنة في الفيلم، والمعالجة اللي بتظهرها، والصورة النهائية، والتقرير، وملف الأفلام.\nوقراءتها كحلقة مش كقائمة هو المقصود: أي عطل في خطوة بيوصل في الآخر كعطل في الصورة." },
      ]
    },
    photo2: {
      title: "الـ X-ray film: الـ base والـ emulsion والطبقات وأنواع الفيلم",
      kicker: "مراجعة محاضرة 2",
      quiz: 16,
      recall: 8,
      items: [
        { w: 5, t: "فيلم الأشعة فيه مكوّنين أساسيين بس.\nالـ {{base}} بولي إستر، وسمكها {{0.2}} مم، وهي الشريحة اللي الفيلم كله مبني عليها.\nوالـ {{emulsion}} بلورات هاليد الفضة معلقة في الجيلاتين، وسمكه بين {{0.007}} و {{0.02}} مم، وهو الطبقة اللي بتتفاعل مع الإشعاع وبتحمل الصورة الكامنة.\nوالترتيب في المقطع: طبقة عليا رفيعة، وبعدها المستحلب، وبعدها اللاصق، وبعدها القاعدة، وبعدها نفس الترتيب مقلوب على الناحية التانية.\nوالقاعدة أتخن من المستحلب بعشر لثلاثين مرة ومع كده مابتسجلش حاجة، فالتسجيل كله في طبقة أرفع من ورقة." },
        { w: 5, t: "الأفلام القديمة كانت قاعدة نيترات السليلوز، والنيترات قابلة للاشتعال، ورزمة أفلام نيترات كانت خطر حريق.\nوالبديل كان الـ {{safety base}} من ثلاثي أسيتات السليلوز، واستخدمت لحد الستينات.\nوبعدها البولي إستر بسماكة {{0.007}} بوصة، وهو اللي مستخدم دلوقتي.\nوالتغيير مش شكلي: نقل الفيلم من مادة بتحترق لمادة خاملة كيميائيًا وثابتة الأبعاد ورفيعة كفاية تحافظ على حدة الصورة." },
        { w: 5, t: "القاعدة لازم تكون شفافة عشان الصورة تتشاف من خلالها، ومرنة عشان تتلوي في الكاسيت، ومستحيل تتقطع عشان تستحمل التداول.\nوسمكها ولونها موحّد عشان مايبقاش جزء من الصورة أتخن من جزء لسبب مالوش علاقة بالمريض.\nومانعة للمية ومحاليل المعالجة عشان الكيميا تشتغل على المستحلب مش على الشريحة اللي تحته، وغير قابلة للاشتعال، وخاملة كيميائيًا.\nوثابتة الأبعاد طول المعالجة عشان الصورة ما تتمطش ولا تنكمش بين التعريض والقراءة.\nووظيفتها التانية إنها تعدّي النور، وده اللي بيفسر الـ {{blue dye}}: الصورة بتتقرأ على نيجاتوسكوب ساطع، والصبغة بتمتص جزء من النور وتقلل الوهج فالعين تحافظ على الفروق الرمادية." },
        { w: 4, t: "الـ {{subbing layer}} محلول جيلاتين مع مذيب لقاعدة الفيلم، وبتضمن إن المستحلب يلتصق بالقاعدة وقت التصنيع ويفضل لاصق طول المعالجة.\nومن غيرها المستحلب كان هيتقشر في المحمض والصورة كانت هتزحلق من على الشريحة.\nوالـ {{crossover}} نوع من الهالة بيحصل مع شاشة التقوية: الشاشة بتنبع نور، وجزء منه بيعدي القاعدة ويعرّض المستحلب اللي في الناحية التانية في نقطة مش تابعة لنفس الجزء من المريض.\nفالنتيجة صورة تانية مشوّشة متراكبة على الأولى، والتشويش بيكون أسوأ في المكان اللي الشاشة فيه أسطع.\nوالـ {{crossover control layer}} صبغة بتمتص النور قبل ما يوصل للمستحلب البعيد." },
        { w: 3, t: "الـ {{emulsion}} بلورات مجهرية من بروميد الفضة ويوديد الفضة معلقة في جيلاتين.\nوالجيلاتين مش حامل ساكت: بيتعالج بزيت الخردل، وده بيحسّن حساسية المستحلب، وبيخلي البلورات منتشرة بانتظام، وبيفضل منفذ لمحاليل المعالجة عشان المحمض يوصل لكل بلورة.\nوالـ {{silver bromide}} بيتعمل من نترات الفضة مع بروميد البوتاسيوم، ونترات الفضة مع يوديد البوتاسيوم بتدي يوديد الفضة." },
        { w: 3, t: "تصنيع المستحلب: الجيلاتين بيتذوّب في مية سخنة، ونترات الفضة بتتضاف للبروميد فيتكوّن بروميد الفضة.\nوبعدها هضم عشان البلورات تكبر لحجم متحكم فيه.\nوبعد كده بيتبرّد ويتقطّع ويتغسل ويتسخّن تاني ويتخلط بجيلاتين مضاف.\nوخطوة الغسيل مهمة: بتشيل نواتج التفاعل الجانبية، والبلورة اللي بتسيب النواتج جنبها بتتصرف بشكل مش متوقع في المحمض." },
        { w: 3, t: "زيادة حجم الحبيبات بتزيد سرعة الفيلم وبتقلل حدة الصورة، لأن الحبيبة الكبيرة بتغطي مساحة أكبر وحرف الصورة بيقع في مكان جوّاها.\nوأفلام الـ {{T-grain}} بتستخدم حبيبات هاليد فضة مسطحة زي القرص.\nوالشكل المسطح بيدي مساحة كبيرة في وش النور ومسافة قصيرة للفضة المتكوّنة، فالسرعة بتزيد من غير ما يتضحّى بالتفاصيل." },
        { w: 3, t: "الـ {{speed}} هي قد إيه الفيلم محتاج تعريض قليل عشان يدي كثافة صالحة.\nوالخطية هي المدى اللي الفيلم لسه بيدي فيه صورة صالحة، وبتتفصل تلاتة: خطية التباين، وخطية التعريض، وخطية الموضوع.\nوخطية التباين مدى الكثافات بين الأسود والشفاف، وخطية التعريض قد إيه التعريض يقدر يبقى غلط والفيلم يفضل مقروء، وخطية الموضوع مدى سمك الأنسجة اللي يتصور في فيلم واحد بتعريض واحد.\nوالفيلم السريع بيكسب خطية تعريض ويخسر حدة، والواسع الخطية بيسامح في التقنية وبيسطّح التباين." },
        { w: 2, t: "الـ {{supercoat}} طبقة جيلاتين شفافة رقيقة فوق المستحلب.\nوظيفتها الأولى مقاومة التآكل عشان المستحلب ما يتخدشش من الكاسيتات والشاشات والإيدين والنقل.\nوالتانية خواص سطح مناسبة عشان الشريحة تنزلق على الشاشة من غير ما تجرّ وما تتكهربش.\nوما فيهاش فضة وما بتسجلش حاجة." },
        { w: 2, t: "الفيلم المزدوج في المقطع ساندويتش: مستحلب، طبقة لاصق، قاعدة، طبقة لاصق، مستحلب، والطبقة العليا برة كل مستحلب.\nوالسبب هو السرعة: مستحلبين بيلقطوا النور من شاشتين، واحدة فوق وواحدة تحت.\nومستحلبين رفيعين بيدّوا سرعة أكتر من واحد تخين وبيخسروا حدة أقل، لأن النور ما بيحتاجش يعدي طبقة عميقة من البلورات عشان يتمتص.\nوطبقات اللاصق بتحمل صبغة الكروس أوفر فنور الشاشة العلوية بيتوقف قبل ما يوصل للمستحلب السفلي." },
        { w: 2, t: "أفلام التعريض المباشر بيتعرّضها شعاع الأشعة لوحده، زي أفلام الأسنان داخل الفم وأفلام مراقبة الإشعاع.\nوأفلام نوع الشاشة معمولة للاستخدام مع شاشات التقوية، والتعريض بيوصل معظمه نور من الشاشة مش أشعة من الأنبوبة.\nوالفيلم مبني بنفس الطريقة، اللي بيتغير نوع الطاقة اللي مطلوب منه يسجلها.\nوفيلم التعريض المباشر محتاج تعريض كبير لأن أغلب الشعاع بيعدي من غير تفاعل، والفيلم اللي بين شاشتين محتاج جزء بسيط من التعريض." },
        { w: 2, t: "باكيت فيلم الأسنان فيه الفيلم، وغلاف ورق أسود، وشريحة رقيقة من رقاقة الرصاص، بالترتيب ده من ناحية الأنبوبة.\nوالورق الأسود بيدري الفيلم من النور، والرقاقة الرصاصية قاعدة ورا الفيلم وبتدري من الإشعاع المرتد اللي كان هيضبّب الصورة.\nوالوش الأبيض من الباكيت بيبقى في وش الأنبوبة، لأن الرقاقة لازم تكون في الناحية البعيدة، وإلا هتمتص الشعاع الأساسي والفيلم يطلع باهت ومسطّح.\nوالرقاقة فيها نقشة ماس بارزة، ولو الباكيت اتحط بالمقلوب النقشة بتتطبع على المستحلب والصورة تطلع فيها حقل ماسات.\nوالـ {{embossed dot}} علامة تعريف بتقول للقارئ أي ركن في الفيلم كان فين وهو جوّه الفم، فالصورة تتركّب في الاتجاه الصح." },
        { w: 1, t: "الفيلم أحادي المستحلب بيحمل المستحلب على ناحية واحدة بس.\nومفيش صورة تانية جاية من الناحية البعيدة تشوّش الأولى، ومفيش كروس أوفر، فالحدة بتفضل محفوظة، والتكلفة هي السرعة.\nوبيتستخدم في أربعة: نوع الشاشة مع شاشة واحدة زي الماموجرافي، وتصوير بشاشة أشعة الكاثود، وأفلام الاستنساخ، وأفلام الطرح.\nوالـ {{non-curl backing}} موجود فيه بس: المستحلب بينتفخ في المعالجة، ولما ناحية تنتفخ والتانية لأ الشريحة بتنثني، فالظهر بيدّي طبقة بنفس السمك ونفس الامتصاص عشان يوازن الانتفاخ.\nوالـ {{halation}} نور بيعدّي المستحلب وينعكس من السطح البعيد للقاعدة ويرجع يعرّضه تاني بإزاحة، فالنتيجة هالة حوالين الأجسام الكثيفة، والطبقة الماصة أو صبغة في القاعدة هي اللي بتشيل الانعكاس.\nوالحزّة بتحدد ناحية المستحلب في الضلمة، والفيلم المزدوج ما بيحتاجش حزّة أصلاً." },
      ]
    },
    photo3: {
      title: "الـ intensifying screens: التركيب والـ phosphor والسرعة والـ resolution",
      kicker: "مراجعة محاضرة 3",
      quiz: 25,
      recall: 10,
      items: [
        { w: 7, t: "مستقبل الصورة التقليدي تلات أجزاء: الفيلم اللي بيسجل، وشاشات التقوية اللي بتعرّض الفيلم، والكاسيت اللي بيحملهم مع بعض وبيحميهم.\nوأقل من {{1%}} من الأشعة الساقطة بتتفاعل مع الفيلم وتشارك في الصورة الكامنة، والباقي بيعدي المستحلب من غير أثر.\nوالشاشة بتحوّل الإشعاع اللي عدّى المريض لنور، والنور هو اللي بيعمل الصورة الكامنة.\nوحوالي {{30%}} من الأشعة اللي بتضرب الشاشة بتتفاعل معاها، والفرق بين {{1%}} و {{30%}} هو الفرق بين جرعة مقبولة وجرعة مش مقبولة." },
        { w: 7, t: "التكلفة إن الصورة بتطلع مشوّشة شوية، لأن النور من الفسفور بيطلع في كل الاتجاهات وبيتبعتر قبل ما يوصل للفيلم.\nومعظم الكاسيتات بتحمل شاشتين والفيلم بينهم، والتصميم ده بيستخدم فيلم بمستحلبين، مستحلب في وش كل شاشة.\nوالشاشات المزدوجة مع الفيلم المزدوج هي المعيار، وكل شاشة بتساهم بشكل متساوٍ تقريبًا.\nوالترتيب متماثل عن قصد: شاشة واحدة على ناحية كانت هتعرّض مستحلب واحد وتسيب التاني، فالكمية المعلومة على ناحيتين الفيلم كانت هتبقى غير متساوية." },
        { w: 5, t: "الشاشة أربع طبقات.\nالطبقة الواقية في البرة وبتكون في وش الفيلم، وتحتها الفسفور اللي بينبع نور لما الأشعة تضربها، وتحت الفسفور الطبقة العاكسة اللي بترجّع النور ناحية الفيلم، والقاعدة هي الطبقة الأبعد عن الفيلم.\nوالترتيب مهم: الفسفور لازم يبقى أقرب ما يمكن للفيلم، لأن كل ملليمتر بين النور والمستحلب هو ملليمتر النور يقدر يتبعتر فيه.\nوالطبقة الواقية شفافة ومقاومة للتآكل وللكهرباء الساكنة، والفسفور هو الطبقة النشطة." },
        { w: 5, t: "الفسفور محتاج عدد ذري عالي عشان امتصاص الأشعة يبقى عالي، ودي الـ {{DQE}}، يعني نسبة الأشعة الواصلة للشاشة اللي بتوقفها فعلًا.\nومحتاج ينبع كمية نور كبيرة لكل شعاع بيمتصه، ودي كفاءة التحويل.\nونوره لازم يكون بالطول الموجي اللي يطابق حساسية الفيلم، وده الـ {{spectrum matching}}.\nوالتوهج المتأخر لازم يكون أقل ما يمكن عشان النور يقف لما التعريض يقف، ومايتأثرش بالحرارة والرطوبة." },
        { w: 4, t: "قبل {{1970}} كان أكتر فسفور شائع هو تنغستات الكالسيوم، بينبع نور أزرق وبنفسجي وبيستجيب كويس على مدى الكيلوفولت المستخدم.\nوما عندوش توهج متأخر، وما بيبوظش مع الاستخدام، وجودته موحّدة.\nوشاشات {{rare earth}} بتستخدم الجادولينيوم واللانثانم والإيتريوم، وكفاءة كشفها الكمي أعلى وكفاءة تحويلها أعلى، وبتنبع نور أخضر.\nفبتوصل لنفس الكثافة بجرعة أقل، والشاشة الزرقاء هي الأقدم والأثبت والأقل كفاءة." },
        { w: 4, t: "تلات حاجات بتحدد قد إيه نور بيطلع: سمك طبقة الفسفور، وتركيز البلورات، وحجم البلورات.\nوالطبقة الأتخن بتوقف أشعة أكتر فبتدي نور أكتر، بس النور بيمشي مسافة أطول وبيتبعتر أوسع، فالصورة أقل حدة.\nوالبلورات الأكتر في نفس الحجم بترفع السرعة، والبلورات الأكبر بتدي نور أكتر لكل تفاعل وبتتبعتره أوسع.\nوعشان كده شاشة التفاصيل معمولة من بلورات صغيرة كتيرة في طبقة رقيقة.\nوالـ {{reflective layer}} بترجّع النور اللي كان رايح بعيد عن الفيلم، وبعض الشاشات فيها صبغات بتمتص الفوتونات المايلة فتكسب دقة وتخسر سرعة." },
        { w: 3, t: "اللمعان في تلات خطوات: فوتون الأشعة بيتمتص بواسطة ذرة الهدف، وإلكترون في الغلاف الخارجي بيرتفع لحالة إثارة، وبيرجع لحالة الاستقرار مع انبعاث فوتون نور.\nوالمادة الـ {{fluorescent}} بتدي نور وقت المؤثر بس، وده اللي الشاشة لازم تعمله.\nوالمادة الـ {{phosphorescent}} بتفضل تنبع نور بعد ما المؤثر يقف، وفي الشاشة ده عيب مش ميزة: النور اللي بعد التعريض بيضبّب الفيلم بصورة مريض مش موجود خلاص." },
        { w: 3, t: "خمس خواص بتحرّك السرعة والتفاصيل في اتجاهين متعاكسين: تركيب الفسفور، وسمك الفسفور، والصبغة، وحجم البلورة، وتركيز البلورات.\nوشاشات السرعة العالية ليها طبقة تخينة، وشاشات التفاصيل ليها طبقة رقيقة وبلورات صغيرة.\nوالخمسة مش خمس معلومات مستقلة، هي نفس الوضع الفيزيائي من خمس زوايا.\nفطبقة تخينة وبلورات كبيرة وكتيرة وطبقة عاكسة كلهم بيحطوا نور أكتر من مسافة أبعد، ودي سرعة متدفوعة بالضبابية.\nوطبقة رقيقة وبلورات صغيرة وصبغة كلهم بيحطوا نور أقل من مسافة أقرب، ودي تفاصيل متدفوعة بالجرعة." },
        { w: 3, t: "الـ {{speed}} هي قد إيه تعريض قليل بيطلّع ناتج معيّن، والشاشة السريعة بتطلّع نفس الاسوداد من تعريض أصغر.\nومعامل التقوية هو التعريض من غير الشاشة مقسوم على التعريض مع الشاشة، ومعامل {{100}} معناه إن الشاشة بتعمل شغل مية ضعف الإشعاع.\nواللي بيأثر على السرعة: الفسفور نفسه، وسمك الطبقة النشطة، وكثافة ترصيص الفسفور، وحجم البلورات، وانعكاسية الظهر.\nوالانعكاسية مذكورة لوحدها لأنها خاصية طبقة تانية بترفع السرعة من غير ما تغيّر الفسفور خالص." },
        { w: 3, t: "عشان الشاشة تشتغل بأقصى كفاءة، امتصاص النور في الفيلم لازم يطابق النور اللي الشاشة بتنبعته.\nوتنغستات الكالسيوم بينبع طيف أزرق عريض، وشاشات الأرض النادرة بتنبع طيف أخضر.\nوفيلم حساس للأخضر تحت شاشة زرقاء، أو حساس للأزرق تحت شاشة خضراء، بيضيّع معظم النور ومحتاج تعريض أطول، والزيادة دي جرعة على الفاضي.\nونفس المنطق في الضوء الآمن: بينبع أطوال موجية الفيلم ما بيشوفهاش، فالفلتر المختار لفيلم أزرق هيضبّب فيلم أخضر." },
        { w: 3, t: "تلات مزايا للشاشات: تقليل جرعة المريض، وتقليل الإجهاد على أنبوبة الأشعة لأنها بتشتغل بقدرة أقل فبتعيش أطول، والسماح بزمن تعريض قصير.\nوالزمن القصير مهم لأي مريض ما يقدرش يثبت، لأن التعريض الأقصر حركة أقل، والحركة ضبابية مفيش فيلم ولا شاشة يصلحوها.\nوالعيب واحد: تفاصيل أقل من التعريض المباشر، والتفاصيل أحسن مع الأرض النادرة عن تنغستات الكالسيوم.\nفالشاشة حل وسط، وشغل الفني إنه يختار الوسط اللي يناسب الفحص مش الأسرع ولا الأحدّ." },
        { w: 2, t: "الـ {{quantum mottle}} هو الضجيج الناتج من التفاعل العشوائي للأشعة مع الشاشة.\nكل شعاع بيتمتص بينتج ومضة نور، والأشعة بتوصل عشوائيًا، فالمكان اللي وقعت فيه أشعة أكتر بيبقى أغمق والنمط ده مالوش علاقة بالمريض.\nوالتأثير بيبان أكتر لما أنظمة الأرض النادرة عالية السرعة تستخدم بكيلوفولت عالي، لأن عدد صغير من أحداث الأشعة بيتوزع على الصورة كلها.\nوالضجيج بيقل لما العين تلاقي أحداث أشعة أكتر تعمل عليها متوسط، فالشاشة الأسرع هي شاشة أضجّ." },
        { w: 2, t: "كفاءة الامتصاص هي نسبة الأشعة الممتصة في طبقة الفسفور، وكفاءة التحويل هي كفاءة تحويل الشعاع الممتص لنور مرئي.\nوالاتنين بيرفعوا سطوع الشاشة والسرعة، لكن تأثيرهم على الضجيج مختلف.\nورفع كفاءة الامتصاص معناه وقف أشعة أكتر في نفس المساحة، فعدد أحداث الأشعة ورا كل جزء بيزيد والضجيج بيقل.\nورفع كفاءة التحويل بيخلي كل شعاع ينتج نور أكتر من غير زيادة في أحداث الأشعة، فالضجيج بيفضل مكانه.\nفالشاشة الأتخن والفسفور الأسرع الاتنين بيسطّعوا الصورة، والأتخن بس هو اللي بينضّفها كمان." },
        { w: 2, t: "تفاصيل الصورة نتيجة الدقة المكانية ودقة التباين، والقاعدة إن الظروف اللي بتزيد السرعة بتقلل الدقة المكانية.\nوالسبب هندسي: لما الفسفور يتفاعل مع الأشعة، مساحة أكبر من الفيلم بتتعرض، لأن النور بيسيب الفسفور في كل الاتجاهات وبيتبعتر قبل ما يوصل للمستحلب.\nوالدقة بتتعبّر بالـ {{lp/mm}}.\nوالتعريض المباشر بيحل {{50}} زوج في الملليمتر، وشاشة التفاصيل {{15}}، والشاشة السريعة {{7}}، والعين المجردة {{10}}." },
        { w: 2, t: "العلاقة بين سرعة الشاشة والضبابية مرسومة: الشاشات البطيئة أقل ضبابية، والسريعة أكتر، والتعريض المباشر أقلهم تشويشًا.\nوعشان كده القسم بيحتفظ بأكتر من نوع شاشة: شاشة سريعة لمريض ما يقدرش يثبت، وشاشة تفاصيل لمريض يقدر.\nوكل ما رقم الدقة زاد، الجسم اللي ينفع يتصوّر بيصغر.\nوفرق {{50}} و {{15}} و {{7}} مش فرق بسيط: شاشة السرعة العالية بتفقد تفاصيل تكفي إنها تخفي شق صغير في عظمة." },
        { w: 2, t: "الحساسية بالملي رونتجن بتساوي {{128}} مقسومة على قيمة السرعة، فشاشة سرعتها {{100}} محتاجة تعريض {{1.28}} ملي رونتجن.\nوالمقارنة على مشروع ركبة أمامي-خلفي بشبكة متحركة {{12:1}}: شاشة سرعة فائقة على {{20}} مللي أمبير-ثانية، وشاشة سرعة عالية على {{30}}، والاتنين على {{60}} كيلوفولت.\nوالأرقام بتكمل نازلة كل ما الشاشة تبطأ.\nوكل خطوة ناحية التفاصيل بتتدفع بالمللي أمبير-ثانية، وكل خطوة ناحية الجرعة بتتدفع بالضبابية." },
        { w: 2, t: "الشاشة مش اختيارية لأن حساسية الفيلم للأشعة ضعيفة نسبيًا، فمحتاج طاقة كبيرة عشان يطلع صورة معرّضة صح، والمريض بياخد جرعة كبيرة.\nوالقسم اللي لسه بيستخدم فيلم التعريض المباشر زي شغل الأسنان داخل الفم بيقبل الجرعة الأكبر لأنه عايز التفاصيل.\nوبيخلي التعريض صغير بأنه يصوّر جزء صغير من الجسم مش بأنه يضخّم الشعاع." },
        { w: 2, t: "سرعة {{100}} هي شغل التفاصيل، وسرعة {{600}} هي الأنجيوجرافي.\nوالشاشة السريعة بتطلّع ناتج معيّن من تعريض صغير، والشاشة البطيئة محتاجة تعريض كبير لنفس الاسوداد.\nومعامل {{100}} هو الحجة الطبية والاقتصادية كلها للشاشة في رقم واحد." },
        { w: 1, t: "الكاسيت بيحمي الشاشات والفيلم مع بعض، وهو الجزء اللي بيتداول في الشغل اليومي.\nوالـ {{phosphorescence}} خاصية إن المادة تفضل تدي نور بعد المؤثر، والشاشة محتاجة عكسها: نور طول التعريض ولا حاجة بعده.\nوالشاشة جزء من مستقبل الصورة غير المباشر، لأنها بتاخد الأشعة وتدي نور، والفيلم هو اللي بيسجل النور ده." },
      ]
    },
    photo4: {
      title: "الـ cassettes: التركيب وأنواعها ومشاكل الـ contact والـ artifacts",
      kicker: "مراجعة محاضرة 4",
      quiz: 19,
      recall: 8,
      items: [
        { w: 7, t: "الـ {{cassette}} بيعمل تلات وظايف: بيحمي الفيلم من التعرض للنور، وبيحميه من الانثناء والخدش، وبيحتوي شاشات التقوية وبيخلي الفيلم لاصق فيهم وقت التعريض.\nوالوظيفة التالتة هي اللي بتحدد جودة الصورة، لأن الكاسيت اللي بيقفل بس مش بضغط الفيلم على الشاشات بيطلّع صورة فيها بقع مغيّمة.\nوالملاصقة الـ {{close contact}} هي كل الغرض من الصندوق: تقلل فقدان التفاصيل وتمنع دخول النور.\nولو التلامس ضعف، النور بيمشي شوية في الهوا قبل ما يلمس الفيلم، فالنقطة الحادة على المريض بتتفرش على مساحة والتفاصيل الصغيرة أول حاجة تختفي." },
        { w: 5, t: "ناحية التعريض هي الوش، ومعمولة من مادة منفذة: سبيكة معدن خفيفة أو بلاستيك راتنج، وفي الحديث {{carbon fiber}}.\nوالوش بيحمل شاشة التقوية على وشه الداخلي، وأي حاجة فيه بتمتص الإشعاع بترمي ظلها على الفيلم، فالمادة بتختار بأقل امتصاص ممكن.\nوالضهر فيه {{lead backing}} بيمتص الأشعة اللي الشاشات ما امتصتهاش، لأن الإشعاع المتبعتر من أي حاجة ورا الكاسيت بيرجع للفيلم من ورا وبيضبّبه، والضباب ده مش المريض.\nومن برة الضهر فيه منطقة كارت التعريف، وبيانات المريض بتتطبع على الفيلم بالنور مش بالإشعاع، وده بيربط رقم المريض بالكاسيت اللي اتعمل بيه." },
        { w: 5, t: "المقطع من ناحية الأنبوبة بالترتيب: الوش المنفذ، والحشوة الأمامية، وحامل الشاشة، والفسفور، ومستحلب الفيلم القريب، وقاعدة الفيلم، والمستحلب البعيد، وفسفور الشاشة الخلفية، وحاملها، والحشوة الخلفية، ورقاقة الرصاص، والضهر عالي العدد الذري.\nوقراءة القائمة بالترتيب أسرع طريقة تعرف بيها أي طبقة يتبعها أي عيب.\nفالبقعة البيضا على شاشة، وتسريب النور جاي من القفل عند الحرف، والبقع المغيّمة فراغ هوائي بين شاشة والفيلم." },
        { w: 5, t: "ضعف التلامس بيطلّع صورة غير حادة وتفاصيلها ضعيفة، لأن النور بيمشي في الفراغ الهوائي قبل ما يوصل للفيلم.\nوالعضم الصغير أول حاجة يتلاحظ فيها فقدان التفاصيل، لأنه أصغر تركيب مطلوب من النظام تسجيله.\nوالقاعدة: خلي منطقة التحديد دايماً أصغر من مقاس الكاسيت.\nوالسبب إن حرف المحدد خط حاد بتعريض كامل، ولو وقع برة الكاسيت الفيلم بيتعرّض لحد حرفه، والمكان ده أضعف نقطة في الشاشات وفيه قفل الكاسيت.\nولو المجال طلع برة الكاسيت، الجزء اللي بيتعرض على الحرف بيبقى أسود من غير تشريح، والفني بيقراه كخطأ تحديد مش كخطأ تعريض." },
        { w: 4, t: "الكاسيت العادي بيحمل شاشة في الوش وفي الضهر، فالفيلم بيتعرّض من ناحيتين.\nوالـ {{single-screen}} بيحمل شاشة واحدة بس، وموجود لأن الماموجرافي محتاجة أقل جرعة مع أعلى تفاصيل: شاشة واحدة مع فيلم بمستحلب واحد، ومفيش شاشة خلفية تضيف عدم حدة من عندها.\nواستخدام فيلم بمستحلبين في كاسيت بشاشة واحدة، أو العكس، خطأ تحميل بيطلّع صورة خفيفة وفقدان في السرعة.\nومادة الوش قرار جرعة: ألياف الكربون مش بتمتص حاجة تقريبًا، وعشان كده غالية وبتتعامل بحرص، لأن الشرخ فيها تسريب نور وفقدان استواء في نفس الوقت." },
        { w: 4, t: "الفشل بيبدأ من المفصلة والقفل: الكاسيت ما بقاش يقفل مربع، وقفل النور على الحرف ما بقاش يتقابل، والفيلم اتعرض لضباب من المكان اللي النور دخل منه.\nوالكاسيت المرن مفيهوش مفصلة تفشل بس قفله ثنية، والثنية اللي اتكسرت مرات كتير بتعدّي النور زي المفصلة المكسورة.\nوتسريب النور شكله شريط أو وتد على الحرف من المكان اللي النور دخل منه، وأحيانًا بشكل الفتحة نفسها.\nوالشكل ده هو اللي بيفرّق تسريب النور عن الضباب الكيميائي أو شاشة قدمت أو فيلم اتخزن في حرّ زيادة.\nوالتسريب بيبقى أقوى عند الحرف اللي دخل منه النور وبيخف كل ما بعدت عنه، وده بيديك اتجاه الباب أو الثنية اللي فشلت." },
        { w: 3, t: "الكاسيت اللي بيتحمّل وكارت أو ماركر أو ورقة سايبة جوّاه بينقل ظل الحاجة دي على كل تعريض بيتعمل بيه.\nوالظل حاد، وفي نفس المكان في كل فيلم، وغامق مش باهت، لأن الحاجة حجبت نور كانت الشاشة بتعمله.\nوالفرق إن أي حاجة بتحجب الشعاع بترمي ظل أبيض، وأي حاجة بتحجب النور بعد الشعاع بترمي ظل أسود.\nوالحرفين الحادين النضيفين علامة الجسم الصلب، عكس البقعة المغيّمة اللي حرفها ناعم زي ضعف التلامس.\nوالوقاية بسيطة: بص جوّه الكاسيت والنور شغال قبل التحميل." },
        { w: 3, t: "الشاشة الوسخة أو المتربة أو اللي عليها مطهّر ناشف بتطلّع بقع بيضا، لأن الوسخ بيحجب النور اللي الفسفور كان بيبعته للفيلم.\nوالبقع بيضا مش سودا، وده أسرع طريقة تفرّقها عن ماركر رصاص أو حاجة معدنية.\nوالبقع بتتكرر في نفس المكان على كل فيلم بنفس الكاسيت، وده اللي بيفرّقها عن عيب جاي من المعمل أو من الفيلم نفسه.\nوالـ {{static electricity}} عيب تاني: الشاشة اللي بتتسحب من الكيس بسرعة أو بتتحك بقماش ناشف بتفرّغ شحنتها على الفيلم كعلامات سودا متفرعة.\nوالقاعدة إنك تستخدم منظف مضاد للكهربا الساكنة وعمرك ما تستخدم الكحول، لأن الكحول بينشّف الفسفور ويسيبه بسطح مشقّق." },
        { w: 3, t: "ضعف التلامس بيظهر كصورة مغيّمة غير حادة، والتقطيع هو البصمة: الفيلم بيلامس الشاشة في أماكن ومش بيلامسها في أماكن، فمناطق حادة بتقعد جنب مناطق ناعمة على نفس الفيلم.\nوالفيلم الناعم كله غالبًا مشكلة هندسة أو حركة، أما الحاد هنا والناعم هناك فمشكلة تلامس.\nوالأسباب: وش كاسيت معوّج أو منثني، وشاشة فكّت لزقها، وحصى أو جسم غريب بين الشاشة والفيلم، وفيلم مش قاعد تحت موجهات الحرف.\nوكل سبب ليه اختبار: الوش المعوّج بمسطرة، والشاشة المفكوكة بضغطها بإصبع مكفوف، والحصى بالنظر للشاشة في نور كويس." },
        { w: 2, t: "كل فيلم بيتعمل في كاسيت فيه ضعف تلامس بيتدهور في نفس المكان، والتدهور مش باين لحد ما حد يدوّر عليه.\nوده سبب إن الاختبار بيتعمل مرتين في السنة بدل ما يتعمل لما يُشك في مشكلة.\nوالعيب ما بيعلنش عن نفسه، هو بس بيخسّر تفاصيل بهدوء في كل مريض لحد ما الكاسيت يتشال من الخدمة." },
        { w: 2, t: "اختبر الكاسيت وقت الشراء وبعدين مرتين في السنة.\nوالتحضير: نضّف الشاشات وسيبها تنشف بمنظف الشاشة المخصص، واكتب رقم تعريف على الشاشة وعلى ضهر الكاسيت، عشان الاختبار اللي يفشل يتبع شاشة واحدة في كاسيت واحد.\nوحط الكاسيت على الترابيزة، وحط أداة شبكة السلك فوقه، واضبط مسافة المصدر للصورة على {{40}} بوصة، وحدد على مقاس الفيلم، واعمل التعريض." },
        { w: 2, t: "علّق الفيلم على النيجاتوسكوب، وارجع لمسافة {{72}} بوصة، وبص.\nومناطق زيادة الكثافة أو فقدان التمييز في نقش الشبكة معناها ضعف تلامس.\nومسافة المشاهدة جزء من الاختبار مش راحة: على طول دراعك الشبكة بتبان متساوية في أي كاسيت تقريبًا، ومن مسافة مترين بس الجزء الناعم بيتفصل عن باقي النقش.\nولما تلاقي منطقة كثافتها زايدة، سجّل رقم الشاشة اللي مكتوب على الفيلم، لأنه بيوصلك للشاشة والكاسيت المسؤولين من غير ما تفتش القسم كله." },
        { w: 2, t: "مع التلامس الجيد الشبكة بتطبع كشبكة متساوية على الفيلم كله، والخطوط بنفس السواد وبنفس المسافة من الحرف للحرف.\nومع الكاسيت المعوّج الشبكة بتنهار في منطقة واحدة: الخطوط بتبان ناعمة وبعدين بتندمج في بقعة رمادية.\nوشكل البقعة بيدلك على السبب: بقعة في النص معناها الشاشة مش لاصقة في النص، وبقعة على حرف معناها الوش اترفع عند الحرف، وبقع صغيرة متفرقة معناها حصى أو جسم غريب.\nوقبل ما تشيل الكاسيت، افتحه وبص على الشاشة في نور كويس، لأن كتير من الحالات بتتصلح بلزق الشاشة من جديد مش بتبديل الكاسيت كله." },
        { w: 1, t: "الأشعة عالية الجودة بتطلب إن الشاشات تكون نضيفة وخالية من العيوب، ونضّفها مرة كل تلات شهور على الأقل وبعض الجهات بتطلب مرة كل شهر.\nواستخدم منظف معمول للغرض ده بس، واتأكد إن الشاشات نشفت قبل ما تحمّلها فيلم تاني، لأن الشاشة المبلولة بتحبس رطوبة على الفسفور.\nوعمرك ما تستخدم كحول: بينشّف الفسفور وبيشقّق السطح، والتشقّق بيطبع على كل فيلم بعد كده.\nوابعد إيدك عن الشاشات، لأن زيت الجلد والعرق حامضين وبيسبوا علامات بتطبع، والشاشة سطح بصري بتتعامل زي العدسة." },
        { w: 1, t: "ما تسحبش الفيلم جوه أو برة وانت بتحمّل، لأن السحب بيخدش الشاشة والخدش بيطبع كخط.\nوحمّل الفيلم كامل جوّه الكاسيت، لأن الفيلم اللي بيفضل نصه في مكانه أشهر سبب لتسريب نور على حرف واحد.\nوما تكدّسش الكاسيتات فوق بعض، لأن الوزن بيلوي الوش والوش الملوّي فشل تلامس.\nوكل عيب في المحاضرة دي جاي من كاسيت اتناول بطريقة غلط: البقع البيضا تنضيف اتنسي، والكهربا الساكنة مسحة ناشفة، والبقعة المغيّمة وش معوّج، والسواد على الحرف فيلم ما قعدش كامل." },
      ]
    },
    photo5: {
      title: "كيمياء المعالجة 1: الـ latent image والـ developer والـ fixer",
      kicker: "مراجعة محاضرة 5",
      quiz: 13,
      recall: 8,
      items: [
        { w: 5, t: "دورة المعالجة الكاملة: التحميض، والشطف، والتثبيت، والغسيل والتجفيف.\nفي اليدوي الأربع خطوات منفصلة وكل واحدة بتوقّت بإيد الفني، وفي الأوتوماتيكي الفيلم بيمشي في ماكينة بتعمل التحميض والتثبيت والغسيل والتجفيف مرة واحدة، ومن غير شطف مستقل لأن المظهر بيتكبس من على الفيلم وهو خارج الحوض.\nوالترتيب ما بيتغيّرش: التحميض الأول لأنه الوحيد اللي بيبني الصورة، وبعده الشطف في اليدوي عشان يوقف التحميض ويمنع المظهر إنه يدخل على المثبت، وبعده التثبيت، والغسيل بيشيل المثبت، والتجفيف بيمنع علامات الماية.\nولو بدّلت أي خطوتين، الفيلم إما بيتحمّض زيادة أو بيتلطّخ أو ما يبقاش أرشيفي." },
        { w: 5, t: "تكوين الصورة الكامنة أول مرحلة في العملية الضوئية الكيميائية، وكل المعلومات بتتسجل في تغييرات دقيقة في بلورات بروميد الفضة.\nوالتغييرات صغيرة لدرجة إن الميكروسكوب الإلكتروني ما بيفرّقش بين بلورة متعرّضة وبلورة ما اتعرضتش، والمظهر بس هو اللي بيوري مين فيهم مين.\nوعشان الصورة مش قابلة للفحص، كل قرار تعريض لازم يكون صح قبل التحميض: التيار والزمن والكيلوفولت والتحديد والوضعية كلهم بيتحددوا قبل ما الكاسيت يطلع من الغرفة.\nوفيلم شكله فاضي على النيجاتوسكوب مش دليل على تعريض غلط، لأن الفيلم اللي ما اتحمّضش فاضي لسبب تاني." },
        { w: 5, t: "بلورات المستحلب بتتكوّن من أيونات فضة موجبة وأيونات بروميد سالبة مرتبة في نقش هندسي، وكل أيون فضة ليه ستة جيران أقرب كلهم هالوجين سالب على التلات اتجاهات المتعامدة.\nوالبلورة عمرها ما بتكون كاملة: الـ {{Frenkel defect}} بيتكوّن من فراغ في مكان أيون فضة وأيون فضة في موقع بيني.\nوالعيوب دي بتتولد بالإثارة الحرارية، وتركيزها دالة في درجة الحرارة، وده سبب إن سرعة الفيلم بتتغير مع درجة حرارة التخزين.\nوالـ {{sensitivity speck}} مصيدة إلكترون منطقة طاقة منخفضة بتتعمل وقت التصنيع، وكل اللي بييجي بعد كده بيعتمد عليها.\nوالحبيبة اللي مصيدتها مش شغالة تقدر تمتص أشعة طول اليوم وعمرها ما تبقى قابلة للتحميض." },
        { w: 4, t: "لما حبيبة بروميد الفضة تتعرض، شوية أيونات بروميد بتطلق إلكترونات.\nوالإلكترونات بتمشي في البلورة لحد ما مصيدة تمسكها، وأيونات الفضة البينية الحرة بتنجذب للشحنة السالبة.\nوالشحنة بتتعادل وبتتكوّن ذرة فضة عند النقطة، والتسلسل بيتكرر فالنقطة بتجمع ذرات، ومجموعة الذرات دي هي الصورة الكامنة.\nوالدورة بتحصل في حوالي {{10}} مللي ثانية للفة، والحبيبة اللي خدت فوتونات أكتر بتكمل لفّات أكتر وبتوصل لمجموعة أكبر.\nوالصورة متخزنة كفرق في حجم المجموعة من حبيبة لحبيبة، مش كفرق في إن الحبيبة اتضربت ولا لأ." },
        { w: 3, t: "المظهر بيحوّل الصورة الكامنة لصورة ظاهرة اسمها {{manifest image}}.\nوالمثبت بينضّف الفيلم من بلورات بروميد الفضة اللي ما اتعرضتش وما اتحمّضتش وبيحسّن الجودة الأرشيفية.\nوالغسيل بيشيل الكيماويات المتبقية.\nولو قريتهم مع بعض: المظهر بيبني في المكان اللي النور وقع فيه، والمثبت بيشيل اللي ما اتبناش، والغسيل بياخد اللي بنى." },
        { w: 3, t: "الصورة الكامنة مش باينة لأن شوية أيونات فضة بس اللي اتحولت لفضة معدنية، وهي قاعدين في مركز الحساسية في كل حبيبة.\nوالمعالجة بتكبّر الفعل ده ملايين المرات: نقطة فضة واحدة بتبقى حبيبة سودا كاملة من فضة معدنية.\nوالتضاعف ده سبب إن تعريض {{10}} مللي ثانية يقدر يسيب سجل دايم، وسبب إن غلطة صغيرة في زمن التحميض بتظهر غلطة كبيرة في الكثافة." },
        { w: 3, t: "المظهر محلول كيميائي قلوي، وعمله تحويل هاليد الفضة لفضة معدنية: بيدي إلكترونات لأيونات الفضة، والاتنين مع بعض بيدّوا ذرات فضة.\nوالانتقاء هو كل الحكاية: الحبيبات المتعرّضة بتدي فضة سودا، واللي ما اتعرضتش بتفضل زي ما هي تقريبًا.\nوالمظهر اللي بيختزل الاتنين هيطلّع فيلم أسود بالكامل.\nوهو بيعمل على البلورات المتعرّضة لأن مجموعة الفضة فيها هي المكان الوحيد اللي ينفع يتسلّم فيه إلكترون من غير ما الطاقة تضيع." },
        { w: 2, t: "التصوير بيساوي تعريض زائد معالجة.\nالتعريض بيعمل الصورة الكامنة، والمعالجة بتعمل الصورة الدائمة، ولا نص لوحده صورة.\nوالاتنين بيفشلوا بطرق مختلفة: التعريض الغلط بيدي فيلم سليم لحاجة غلط، والمعالجة الغلط بتدي الصورة الكامنة الصح وهي متبوّظة وهي خارجة.\nوأول تلات خطوات بتحصل في الغرفة والتانية في الغرفة المظلمة، والفني بيتحكم في الأولى بالكيلوفولت والتيار والزمن والتحديد، وفي التانية بالحرارة والزمن وتركيز المحاليل." },
        { w: 2, t: "أربع مراحل على نفس الحقل من الحبيبات: الحقل قبل التحميض والحبيبات المتحسسة رمادية زي جيرانها، والحقل أول ما التحميض يبدأ وهي أول اللي بتسوّد، والحقل لما التحميض يكمل وكل المتحسسة بقت سودا، والحقل بعد التثبيت والحبيبات اللي ما اتعرضتش اتشالت.\nفاللي فاضل على الفيلم هو الفضة اللي شايلة الصورة بس.\nوالفيلم مش معمول من حبيبات مفردة لكن من الفرق في عدد الحبيبات المتحسسة في مساحة صغيرة، ومنطقتين فيهم نفس العدد بيطبعوا نفس الكثافة مهما كان الترتيب.\nوعشان كده حبيبات الفيلم بتتشاف كتشويش مش كتركيب." },
        { w: 2, t: "المظهر محلول قلوي، والقلوية هي اللي بتخلي عامل الاختزال يشتغل بمعدل مفيد، وهي سبب إن المظهر المفتوح للهوا بيفقد نشاطه لأنه بيمتص ثاني أكسيد الكربون.\nوالصورة الدائمة بتنتج بفعل عامل كيميائي بيخلي الصورة المخفية مرئية.\nوكلمة دايم شغالة بجد: الفيلم اللي اتحمّض وما اتثبتش لسه فيه كل حبيبة ما اتعرضتش، وهيسوّد كله أول مرة يشوف نور كفاية." },
      ]
    },
    photo6: {
      title: "كيمياء المعالجة 2: الـ developer ومكوناته الثمانية والـ rinse",
      kicker: "مراجعة محاضرة 6",
      quiz: 16,
      recall: 8,
      items: [
        { w: 5, t: "التحميض أول مرحلة في دورة المعالجة، وهو إنتاج صورة فضة معدنية مرئية من الصورة الكامنة اللي التعريض سابها.\nوكل اللي قبله حصل في الغرفة وفي الكاسيت، وكل اللي بعده شغل حفظ لصورة بقت موجودة.\nوالانتقاء هو كل الحكاية: الحبيبات المتعرّضة بتدي فضة سودا، واللي ما اتعرضتش بتفضل زي ما هي تقريبًا.\nوالمظهر اللي ما بيختزلش حاجة خالص بطيء لدرجة إنه ما ينفعش، واللي بيختزل كل حاجة بيدي فيلم أسود، فالكيمياء حل وسط بين السرعة والانتقاء." },
        { w: 5, t: "عامل التحميض مادة قادرة تحوّل هاليد الفضة لفضة معدنية، يعني عامل اختزال بيعادل أيونات الفضة.\nوالمظهر محلول عوامل اختزال شغالة في وسط قلوي.\nوعلى مقياس الأس الهيدروجيني المظهر فوق {{7}}، وغالبًا بين {{9.5}} و {{10.7}}، والمثبت على الناحية الحامضية حوالي {{4.5}}.\nوالرقمين بيفسروا حاجتين: المظهر قلوي كفاية إنه يطرّي الجيلاتين ويهيّج الجلد، والمثبت حامضي كفاية إنه لو دخل عليه مظهر متبقي يعادله ويبوّظه.\nوالشطف بينهم موجود بسبب الفرق ده على المقياس." },
        { w: 4, t: "تحويل هاليد الفضة لفضة معدنية بيحصل لأن المظهر بيدي إلكترونات لأيونات الفضة، والاتنين بيدّوا ذرات فضة.\nوده نفس الميكانيزم اللي الصورة الكامنة استخدمته، بيتنفذ تاني ملايين المرات، وعشان كده التحميض تكبير للتعريض مش حدث منفصل.\nوالمظهر بيدخل الحبيبتين، بس اللي عندها مجموعة بتكبر واللي ماعندهاش بتفضل زي ما هي وبتتشال في التثبيت.\nوالمظهر لازم يكون انتقائي، ونشط كفاية إنه يخلص في وقت القسم يقدر يستناه، وثابت كافيان نشاطه ما ينهارش، والانتقاء والنشاط بيشدوا في اتجاهين متعاكسين.\nوالنتيجة في تلات حالات: تحميض ناقص بيدي كثافة قليلة وتباين ضعيف، وتحميض صح بيدي أقصى تباين، وتحميض زيادة بيدي كثافة عالية وضباب، والتعريض واحد في التلاتة." },
        { w: 3, t: "زمن التحميض هو الوقت اللازم لاختزال كل بروميد الفضة المتعرّض ومن غير زيادة، ولازم ما يسببش تغييرات في الحبيبات اللي ما اتعرضتش.\nوعشان كده الزمن خاصية لثنائي الفيلم والمظهر مش رقم بيتختار للراحة.\nوالرقم بيتحدد بنشاط المظهر، ونوع المستحلب، ودرجة حرارة المحلول، وقدر التحريك.\nوعشان كده جدول المعالجة بيبقى جدول أزمنة مقابل درجات حرارة مش زمن واحد موصى بيه." },
        { w: 3, t: "إنتاج الكثافة الضوئية وتباين الصورة ينفع يتستخدم كمقياس لفاعلية التحميض، فما بتحكمش على المظهر بشكله ولا بعمره، بتحكم عليه بالكثافة على تعريض قياسي وبالتباين بين سماكتين معروفتين.\nوالعوامل بتنقسم نصين: فيزيائية زي الزمن والحرارة والدوران ونوع المستحلب، وكيميائية زي التخفيف والتجديد.\nوالنص الفيزيائي هو اللي الفني بيقدر يغيره من فيلم لفيلم، والنص الكيميائي بيتغير ببطء وبيراقب بالقياس مش بالعين.\nوالقسم اللي بيراقب الساعة بس بيراقب نص المشكلة." },
        { w: 3, t: "التحكم في التحميض تحكم في الزمن والحرارة مع الفحص، والاتنين قرار واحد لأن النشاط بيزيد مع الحرارة: نفس المظهر في حرارة أعلى محتاج زمن أقل.\nوجدول الزمن مقابل الحرارة هو اللي القسم بيحافظ بيه على ثبات الناتج وهو الاتنين بيتحركوا.\nوالمظهر الأسخن من الجدول بيتحمّض زيادة في الزمن المكتوب، والبارد بيتحمّض أقل، فالتيرمومتر في الحوض جزء من التحكم زي المؤقت.\nوالفحص معناه تبص على الفيلم وهو بيتحمّض بدل ما تثق في الساعة، وتكلفته إن الفيلم بيتعرض لنور الأمان وهو لسه بيتحمّض." },
        { w: 3, t: "التجديد إضافة مظهر جديد للمظهر المستنفد للحفاظ على النشاط والحجم.\nومن غير تجديد النشاط بيقل لأن عوامل الاختزال بتستهلك والبروميد بيتحرر، والحجم بيقل لأن كل فيلم بياخد شوية مظهر وهو خارج.\nوالحمل الخارجي حاجتين: المظهر اللي المستحلب امتصه، والمظهر اللي لازق على السطح، والتانية تنفع تقلل منها بسيب الفيلم ينزل قبل ما يتحرك.\nوالمعدل بيعتمد على مساحة الفيلم ونوع المستحلب وكمية المظهر اللي بيطلعها، والمساحة أكبر عامل: فيلم {{35x43}} سم بياخد مظهر أكتر من فيلم {{18x24}} سم." },
        { w: 3, t: "محلول المظهر مبني من تمانية مركبات: عامل اختزال، ومنشط، ومصلب، وحافظ، ومقيد، ومذيب، ومحاليل منظمة، وعوامل حجز.\nوكل واحد ليه شغلة، وخلل في أي مركب لوحده بيطلع بصمة خاصة بيه على الفيلم.\nوالقائمة تستاهل تتحفظ كقائمة مش كأسماء متفرقة." },
        { w: 2, t: "عوامل الاختزال المذكورة الهيدروكينون، والميتول اللي بيتباع باسم إيلون، والفينيدون.\nالميتول بيدي كثافة بسرعة في مناطق التعريض القليل، والهيدروكينون بيدي تباين في مناطق التعريض العالي وبدايته أبطأ.\nولما يتجوزا في {{MQ}} أو {{PQ}} بيغطوا مدى التعريض كله أحسن من أي واحد لوحده.\nوالـ {{PQ}} بيدي تباين وسرعة أعلى من MQ، وبيتأكسد أقل لوحده، ونشاطه مش معتمد على تركيز البروميد، فبيحافظ على سلوكه مدة أطول بين تجديد وتجديد." },
        { w: 2, t: "المنشط، ويسمى المسرّع، مادة قلوية زي كربونات الصوديوم.\nبيطرّي الجيلاتين عشان المحلول يوصل للحبيبات، وبيحافظ على الأس الهيدروجيني القلوي اللي عوامل الاختزال محتجاها.\nوالشغلتين دول سبب إن المظهر قلوي وإن الأس فوق {{9}}." },
        { w: 2, t: "المصلب بيمنع تلف الفيلم من الانتفاخ الزيادة للجيلاتين في المعالجة الأوتوماتيكية، والمركب المذكور هو الجلوتارالدهيد.\nفي الماكينة الفيلم مبلول ودافي وبيتشدي على بكرات، والجيلاتين اللي بينتفخ زيادة بيبقى طري كفاية إن بكرة تعلم عليه أو يتقطع عند سن." },
        { w: 2, t: "الحافظ مضاد أكسدة، سلفيت الصوديوم، بيمنع أكسدة المظهر وبيبطّأ فقدانه لقوته في الحوض.\nوالمقيد بروميد البوتاسيوم أو يوديد البوتاسيوم، وبيمنع الضباب الكيميائي في المظهر الجديد بكبح الحبيبات اللي ما اتعرضتش.\nفواحد بيحافظ على حياة المحلول والتاني بيحافظ على أمانته.\nوفي محلول جديد عوامل الاختزال في كامل قوتها وبتختزل حبيبات ما اتعرضتش، وده بيظهر كحجاب رمادي متساوي، والمقيد بيرفع العتبة فما بتتحمّضش إلا الحبيبات اللي عندها مجموعة حقيقية.\nوكل ما المحلول يقدم بيجمع بروميد من نفسه، وساعتها القسم بيشوف تحميض ناقص بدل الضباب." },
        { w: 2, t: "الماية هي المذيب: بتذيب وبتأين كيماويات المظهر، وهي الوسط اللي التفاعل بيحصل فيه.\nوالإذابة مش شغلة سهلة، لأن المركبات لازم تتضاف بترتيب ثابت، والماية العسرة بترسّب بعضها بدل ما تذيبه.\nوالمنظمات بتحافظ على الأس الهيدروجيني، والكربونات بتعمل كمنظم ومسرّع في نفس الوقت.\nوعوامل الحجز بتمنع ترسيب مركبات غير ذائبة بحجز أيونات المعادن اللي الماية العسرة بتيجي بيها، والاتنين مش باينين في الاستخدام العادي وبيعلنوا عن نفسهم لما يغيبوا: الأس اللي بيتزحزح بيدي معدل تحميض متغير، والترسيب بيدي غشاوة على الفيلم ورواسب في الحوض." },
        { w: 1, t: "الشطف، حمام إيقاف أو غسيل بماية، بيقعد بين التحميض والتثبيت عشان يمنع حمل المظهر للمثبت.\nوالمظهر المحمول بيخفف المثبت وبيحمّضه، وبيفضل يشتغل على الفيلم والفيلم في التثبيت، فبيطلع متحمّض بشكل غير متساوي.\nوالشطف بيتعمل بماية ساكنة أو بماية بتتجدد، والمتجددة أحسن لأنها أنشط مع حامض فأوقف عمل المظهر، والساكنة بتخففه بس ما بتوقفهوش." },
        { w: 1, t: "هاليد الفضة ينفع يتحول لمركب ذائب بفعل كيماويات، وده اللي المثبت بيعمله، والفضة المعدنية ما ينفعش.\nوده سبب إن الصورة المتحمّضة بتعدي التثبيت وهي سليمة.\nوالعملية كلها واقفة على الفرق الواحد ده: المظهر بيحوّل جزء من الهاليد لمعدن، والمثبت بيذيب كل اللي ما اتحولش." },
      ]
    },
    photo7: {
      title: "كيمياء المعالجة 3: الـ fixer والـ washing والـ drying والتشغيل اليدوي",
      kicker: "مراجعة محاضرة 7",
      quiz: 16,
      recall: 8,
      items: [
        { w: 5, t: "المثبت مبني من سبعة مركبات: عامل تطهير، ومصلب، ومنشط، ومنظم، وحافظ، وعامل حجز، ومذيب.\nوعامل التطهير هو اللي بيعمل الشغل، والستة الباقيين موجودين عشان يخلوه يشتغل ويحافظوا على الجيلاتين ويمنعوا المحلول إنه يبوّظ نفسه.\nوالـ {{sodium thiosulphate}} هي عامل التطهير في اليدوي، لأنها بتربط أيون الفضة في مركب معقد بيفضل في المحلول وبتسيب الفضة المعدنية في حالها.\nوالـ {{ammonium thiosulphate}} بتعمل نفس الشغل أسرع وبتستخدمها أغلب المعالجات الأوتوماتيكية، والفرق في السرعة والعمر: الأمونيوم أسرع وأقصر عمرًا وأغلى، والصوديوم أبطأ وأطول عمرًا وأنسب للأحواض اليدوية." },
        { w: 3, t: "بروميد الفضة مع الثيوكبريتات بيدي معقد ثيوكبريتات فضة.\nوالمهم مش الموازنة لكن الذوبان: الحبيبة بتبدأ جسم صلب غير ذائب لونه زي اللبن بيشتت النور ويفضل في المستحلب، وبتنتهي معقد ذايب في ماية المثبت.\nوالفيلم اللي طالع من المظهر لونه لبني لأن بروميد الفضة اللي ما اتعرضش لسه جوّاه، والتطهير هو اللحظة اللي اللون اللبني فيها بيختفي.\nوعشان كده زمن التطهير بيتقاس بالعين مش بالساعة: الفيلم بيقولك إمتى التفاعل خلص.\nولو المعقد ما اتغسلش، بيفضل في المستحلب وبيتحلل بعدين ويصبغ الفيلم." },
        { w: 3, t: "زمن التطهير هو الوقت اللي اللون اللبني بيختفي فيه والفيلم يرجع شفاف، وبيتقاس من لحظة دخول الفيلم المثبت.\nوهو خاصية للفيلم والمحلول مع بعض، زي زمن التحميض بالظبط.\nومضاعفة زمن التطهير بتدي زمن التثبيت اللي القسم يستخدمه، لأن التطهير معناه إن السطح بقى شفاف والمستحلب الأعمق لسه شايل معقدات.\nفالمثبت اللي بيطهّر الفيلم في {{30}} ثانية مثبت سريع، والفيلم اللي بيتساب فيه 30 ثانية بالظبط لسه ما اتثبتش للآخر." },
        { w: 3, t: "عامل التثبيت ليه أربع وظايف: بيوقف أي تحميض لسه شغال، وبيطهّر هاليد الفضة اللي ما اتعرضش، وبيصلّب المستحلب، وبيخلي الصورة أرشيفية.\nوالتانية هي اللي الطلبة بيفتكروها، والأولى هي اللي بتبوّظ الأفلام لما المثبت يستنفد: الفيلم بيفضل يتحمّض في المثبت وبيبقى أغلس وأفلات ومحدش واخد باله.\nوالمثبت بيوقف التحميض لأنه حامضي ولأن عامل التطهير بيشيل الهاليد اللي المظهر كان هيشتغل عليه.\nوالشطف مهم رغم ده، لأن المظهر المحمول بيخفف المثبت وبيحمّضه." },
        { w: 3, t: "المصلب أملاح ألومنيوم، ومنها كلوريد الألومنيوم، وبيقلّل حجم المستحلب ويصلّبه ويحافظ عليه.\nوالتصلب أهم في الماكينة: الفيلم اللي بيطلع من المثبت طري بيتعلم عليه البكرات.\nومنشط المثبت حمض الخليك، وبيعادل المظهر المحمول وبيحافظ على أس هيدروجيني حامضي، وده عكس منشط المظهر اللي كان قلوي.\nوالمنظم حمض خليك مع كبريتات الصوديوم أو البوتاسيوم، وشغلته يمتص المظهر اللي بيوصل من غير ما الأس يطلع، فالمثبت يتصرف بنفس الشكل على أول فيلم في الصبح وعلى الخمسين." },
        { w: 3, t: "سلفيت الصوديوم هو الحافظ: بيمنع الأكسدة وبيطوّل عمر المحلول.\nوعامل الحجز بيمسك المعادن اللي الماية العسرة بتيجي بيها، فما يترسبش حاجة على الفيلم ولا في الحوض.\nوالماية هي المذيب.\nوالمثبت بيفشل في اتجاهين في نفس الوقت: بيتملي بمعقدات الفضة فما يقدرش يذيب هاليد جديد، وحمضيته بتتصرف في معادلة المظهر فما بقاش يوقف التحميض.\nوالاتنين مش باينين في الحوض، وعشان كده الأقسام بتختبر زمن التطهير للمحلول الشغال بدل ما تثق في عمره." },
        { w: 3, t: "معدل التثبيت بيتحكم فيه التحريك، ونوع عامل التثبيت، والحرارة، وتركيز المحلول.\nوالأولانيين خاصية اختيار القسم، والتانيين خاصية الحوض في اليوم ده، والأربعة بيحركوا زمن التطهير.\nوالتحريك بيجيب مثبت جديد لسطح الفيلم وبيشيل المعقد برة، والحرارة بتعمل نفس الحاجة بتسريع التفاعل.\nفالحوض اللي بيتحرك وهو بارد، أو الدافي وهو ساكت، بيّثبت بشكل غير متساوي، والتثبيت غير المتساوي بيظهر كفيلم لبني في بقع مش كفيلم شفاف." },
        { w: 2, t: "الغسيل بيشيل المثبت وأملاح معقد الفضة من مستحلب الفيلم، والماية هي محلول الغسيل.\nومعالجات الماية الباردة أقل كفاءة لأن التفاعل اللي بتحاول تغسله بيبطأ كل ما الماية تبرد.\nوالوظيفة مش تجميلية: الفيلم اللي بي تغسل وحش بيفضل شايل المعقد جوّاه وبيتلطخ بعد سنين.\nوأربع عوامل بتحدد معدل الغسيل: تدفق الماية، ودرجة التحريك، والحرارة، ودرجة تصلب المستحلب.\nوالأخيرة هي المفاجأة: المصلب بيخلي الفيلم متين بس بيبطّأ خروج المعقد، فالفيلم المتصلب كويس محتاج غسيل أطول من الطري." },
        { w: 2, t: "المثبت اللي بيفضل في المستحلب مش باين في يومه، بيظهر بعد شهور أو سنين كبقعة أصفر بني بتنتشر من الحواف.\nووقت ما تبان يكون الفيلم هو السجل والسجل اتأذى.\nوالبقعة بتبدأ من الحواف لأن الحرف أول مكان بيجف وأول مكان الماية بتوصل له وأول مكان المعقد بيتركز فيه، وبعدها بتزحف لجوّه.\nوقبل ما تبان البقعة الفيلم شكله سليم، وده أخطر جزء في العيب: مفيش علامة في يوم الفحص.\nوعشان كده تدفق ماية الغسيل وحرارتها بيتسجلوا، بدل ما تحكم على الغسيل بشكل الفيلم في يومه." },
        { w: 2, t: "التجفيف إزالة كل ماية السطح من مستحلب الفيلم، وهو آخر خطوة في الدورة.\nوالفيلم اللي بيتخزن وهو رطب بيطلع عليه عفن في المستحلب، والفيلم اللي بيتجفف بحرارة زيادة بيتلوى ويتشرخ جيلاتينه.\nوزمن التجفيف بيعتمد على رطوبة المستحلب، والرطوبة بتعتمد على صلابة المستحلب وسماكته.\nوظروف التجفيف هي الهوا: حرارته ورطوبته وسرعة حركته على الفيلم، والمجفف المضبوط على حرارة أعلى بينشف السطح قبل الجوّه ويسيب قشرة ناشفة على جيلاتين رطب." },
        { w: 2, t: "كيماويات المعالجة لازم تتخلط وتتناول حسب تعليمات المصنع المنشورة، وده بيشمل نظافة الأوعية والتلوث والحرارة وحجم الكيماويات والماية.\nوالملصق على العلبة هو المواصفة، والخلط بنسبة محفوظة في الذاكرة بدل المكتوبة هو الطريق اللي القسم بيلاقي نفسه فيه بمحلول محدش يعرف يصلّحه.\nو{{MQ}} هو الميتول مع الهيدروكينون، و{{PQ}} هو الفينيدون مع الهيدروكينون، والاتنين بيتورّدوا كمظهر لأحواض المعالجة اليدوية وكمحلول مركز للأوتوماتيكية.\nوالـ PQ بيدي تباين وسرعة أكتر واعتماد أقل على البروميد، والـ MQ هو الجوز الأقدم والأكتر تسامحًا." },
        { w: 2, t: "المعالجة اليدوية: الفيلم بيتغمر في حوض مظهر، وبعدها حمام إيقاف، وبعدها مثبت، وبعدها ماية للغسيل، وفي الآخر بيتعلق ينقط وينشف.\nوكل خطوة كانت بتتوقت بإيد الفني وبتتعمل في الضلمة أو تحت نور الأمان، وعشان كده التسلسل اتحفظ كترتيب حركات ثابت مش كمجموعة اختيارات.\nوالخطوات بالترتيب: تحميل الفيلم في الضلمة، وفحص الحرارة، والتحميل على العلاقة، وضبط المؤقت، والغمر في المظهر، والتحريك، والإخراج من المظهر، والشطف الكامل، والغمر في المثبت، وتحريك المثبت، وتوقيت التثبيت، والتجفيف.\nوالخطوات اللي ليها وقت أربعة بس: المؤقت والتحميض والتثبيت والتجفيف، والباقي تعامل بالإيد." },
        { w: 2, t: "علاقات الأفلام وأحواض المعالجة بتتعمل من مواد ما بتتغيرش بفعل المحاليل وبتكلفة قليلة، والشرطين بيشدوا في اتجاهين متعاكسين.\nوالحل العملي ستانلس ستيل للعلاقات والأحواض والبلاستيك حيث تسمح الكيمياء، لأن الحوض اللي بيتفاعل مع المثبت بيلوث كل فيلم بيتعالج فيه.\nوتلات أنواع من العلاقات: علاقات الشد بتمسك الفيلم من حرفه، وعلاقات الأسنان بتمسك أفلام الفم الصغيرة، وقضبان العلاقات بالمشابك بتمسك الأفلام الصغيرة أو الغريبة الشكل.\nوالعلاقة اللي بتصدأ بتسيب علامة على كل فيلم بيتعلق عليها، في نفس المكان، للأبد." },
        { w: 2, t: "كل حوض بيحمي اللي بعده: حمام الإيقاف بيحمي المثبت من المظهر المحمول، والمثبت بيحمي الغسيل من معقدات الفضة، والغسيل بيحمي الفيلم من المثبت.\nولو خطوة اتخطّت، العيب بيظهر في الحوض اللي بعدها، وده سبب إن العيب اللي بتلاقيه في المثبت غالبًا عيبه في حمام الإيقاف.\nوالعلاقة بتمسك الفيلم من حرفه بس، والمسافة بين الأفلام في الحوض هي اللي بتخلي المحلول يوصل للوشين بنفس المعدل.\nولو فيلمين لازقين، الوش اللي بينهم مش بيتحمّض ولا بيتثبت، والعيب بيظهر كخط فاتح في نص الفيلم بعد ما ينشف." },
        { w: 1, t: "الـ {{ammonium thiosulphate}} أسرع من الصوديوم في التطهير، وأغلى وأقصر عمرًا، وعشان كده هي بتاعة الأوتوماتيك.\nوالـ {{sodium thiosulphate}} أبطأ وأطول عمرًا، وده اللي يناسب الأحواض اليدوية اللي بتقعد مفتوحة فترة.\nوالفرق بين الاتنين مش في الناتج لكن في السرعة والعمر." },
        { w: 1, t: "الفيلم بيتعلق على العلاقة من حرفه بس، وده اللي بيحمي المستحلب من لمس الإيد.\nوالمسافة بين الأفلام في الحوض جزء من الشغل مش ترتيب، لأنها اللي بتخلي المحلول يوصل للوشين بنفس المعدل.\nوالتناول اللي بيفرق هو الجزء اللي مفيش فيه كيمياء: إدخال الفيلم المحلول من غير ما تلمس المستحلب ومن غير ما ترش حوض على اللي بعده." },
      ]
    },
    photo8: {
      title: "الـ automatic processors 1: الأنظمة الثمانية والسرعة والـ cycle",
      kicker: "مراجعة محاضرة 8",
      quiz: 11,
      recall: 8,
      items: [
        { w: 4, t: "الـ {{automatic processor}} بيعمل اللي بتعمله تنكات الغرفة المظلمة، بس هو اللي بينقل الفيلم من محلول للتاني بنفسه بسرعة ثابتة وتحت غطاء بيمنع النور الأبيض.\nوالكيمياء ما اتغيرتش: الفيلم لسه بيتحمّض ويتثبت ويتغسل ويتنشف.\nواللي اتغير هو مين صاحب التوقيت: الجهاز بقى صاحب التوقيت، فكل فيلم بياخد نفس المعاملة سواء القسم هادي أو زحمة.\nوتحت الجهاز تنكين تعويض، واحد للمظهر وواحد للمثبت." },
        { w: 4, t: "صينية التغذية بتشيل الفيلم مفرود، وبكرات الدخول بيسحبوا طرفه الأول بنفس سرعة بكرات النقل.\nوفي أغلب الأجهزة البكرة العلوية قعدة على {{microswitch}}، وأول ما الفيلم يعدّي بين البكرتين المفتاح بيقفل، والتلامس ده هو اللي بيقول للمعالج إن فيه فيلم وصل فبيشغّل طرمبة التعويض.\nولو الفيلم دخل مايل، جزء من طرفه بس بيرفع البكرة، والمفتاح بيقفل متأخر، والفيلم ده بياخد تحميض أقل من باقي الدفعة.\nولو قصاصة أو طرف متلوي خلى البكرة مضغوطة، المفتاح بيفضل مقفول بعد ما الفيلم يعدّي، والطرمبة تفضل شغالة والمظهر ياخد تعويض زيادة." },
        { w: 3, t: "الـ {{transport system}} بكرات مبعترة على رفوف على جنبي التنك، عشان الفيلم يعدّي بينها في خط متعرّج ومايفضلش لحظة من غير سند.\nومجموعات العبور بتنقله من تنك للتاني من فوق الحاجز.\nوبكرات العصر في آخر التنك بتضغط المحلول عن السطح عشان الفيلم ما ينقلش طبقة مظهر معاه للمثبت.\nوالتعويض بيحافظ على قوة المحاليل: كل متر مربع فيلم بياخد مظهر معاه ويسيب بروميد ورا، فطرمبة بتضيف مظهر ومثبت جدد بمعدل متظبط على شغل القسم.\nو{{recirculation}} طرمبة بتخلّي المحلول يتحرك في التنك والفلتر، عشان اللي فوق يبقى بنفس القوة والحرارة اللي تحت." },
        { w: 3, t: "الـ {{temperature control}} بيثبّت المظهر على حرارة شغله، وفي الأجهزة دي الحرارة حوالي {{30}} درجة، أعلى بكتير من {{20}} درجة بتاعة التنك اليدوي.\nونظام الغسيل بيجيب ماية جديدة للتنك ويسحب المستعملة.\nونظام التجفيف بيسحب الهوا من فلتر ويسخّنه على سخّان وينفخه في الغرفة.\nوالنظام الكهربائي بيشغّل ده كله بالترتيب الصح." },
        { w: 3, t: "كل تنك فيه {{rack}} بكرات، والفيلم بينزل في ناحية الرف ويطلع في الناحية التانية في سلسلة لفّات، فالمسار جوه التنك أطول من التنك نفسه كذا مرة.\nوده اللي بيخلي فيلم يقعد تسعين ثانية جوه جهاز طوله متر واحد.\nوالعبور بينقل الفيلم من فوق الحاجز بين تنكين، والـ {{D-F crossover}} هو الجسر من المظهر للمثبت.\nوالـ {{squeegee rack}} بكرات بتعصر المحلول عن الفيلم وهو خارج، والعبور بيصرّف اللي بينقط راجع للتنك اللي جاية منه، فالمظهر يرجع للمظهر مش للمثبت.\nواللي مش قادر تمنعه هو المحلول الماسك في الإيمولشن وعلى السطح، وعشان كده بكرات العصر قعدة على خروج كل تنك، وعشان كده المثبت لازم يتعوّض بمعدل عالي." },
        { w: 2, t: "الـ {{processing time}} هي الفترة اللي الفيلم بيعدّي فيها في المعالج، وبتبدأ لحظة إدخال فيلم غير معالج وبتكمل لما الفيلم يطلع ناشف.\nمش لما يسيب آخر تنك، ومش لما يدخل المجفف: ناشف.\nوعشان كده نفس الحاجة بتتسمى {{dry-to-dry cycle}}.\nوالفيلم اللي لسه مبلول في تسعين ثانية مش فيلم بطيء، ده جهاز هوا التجفيف بتاعه بارد أو مروحته بتبوّظ.\nوالـ {{receiving hopper}} مكان ما الفيلم الناشف بيقع في آخر الدورة." },
        { w: 2, t: "الدورات من {{90}} لـ {{115}} ثانية هي اللي المحاضرة بتسميها {{rapid cycle}}، وهي اللي بيشتغل بيها أغلب أقسام المستشفيات.\nوفيه معالجات بتقدّم أزمنة أطول، زي سبع دقايق للـ {{full cycle}}، والفرق مش عيب في أي واحد منهم.\nفالدورة القصيرة بتتشرى بكيمياء أسخن وعوامل تحميض أنشط ومسار أقصر، والطويلة بكيمياء أهدى واحتمال أكبر لفيلم تعريضه مش مضبوط.\nوالقسم اللي على دورة قصيرة يقدر يخلّص الكاسيت والمريض لسه في الأوضة، واللي على سبع دقايق بيخطّط شغله {{batch work}}." },
        { w: 2, t: "أول سبب للسرعة إن مرحلة الشطف اتشالت: بكرات نظام النقل بتعصر المحلول عن الفيلم بدال الشطف، والفيلم بيروح من المظهر للمثبت على طول، فاتشال تنك كامل وانتظار كامل.\nوالكيمياء عملت الباقي: {{PQ developer}} أنشط بكتير من الميتول والهيدروكينون بتوع التنك اليدوي، والمظهر بيشتغل على {{30}} درجة مئوية بدل 20.\nوالمثبت {{ammonium thiosulphate}} بيصفّي الفيلم في حوالي {{8}} ثواني.\nوإعادة التدوير بتقلّب المظهر باستمرار، فمعدل وصول المظهر الجديد للإيمولشن بيرتفع." },
        { w: 2, t: "المزايا بتبدأ بالمساحة: الخط كله بيدخل في أوضة بحجم دولاب، فعيادة صغيرة تقدر تعالج أفلام أصلًا.\nوبعدها الوقت، سواء الدورة القصيرة أو إن الفيلم ما بقاش بيتشال بين التنكات، وبعدها الكفاءة، لأن فني واحد يحمّل كاسيت ويسلمه ويرجع للمريض.\nوميزة الجودة هي الـ {{standard processing}}: كل صورة بتتعالج بنفس الطريقة بالظبط، لأن الجهاز هو صاحب الزمن والحرارة والتقليب.\nفجودة الصورة أحسن مش لأن الكيمياء أحسن، لكن لأنها واحدة لكل فيلم." },
        { w: 1, t: "من جوه، المعالج فيه نفس تنكات الخط اليدوي: مظهر ومثبت وغسيل، وبعدهم تجفيف.\nواللي مش موجود هو تنك الشطف بين المظهر والمثبت، والغياب الواحد ده هو الفرق البنائي، وكل حاجة تانية بتيجي منه: بكرات العصر، والعبور اللي بيصرّف راجع، وثيوكبريتات الأمونيوم، ومعدل التعويض العالي.\nولو الأفلام طلعت بكثافة مخططة أو مبقّعة، الشطف مش الحاجة اللي تدوّر عليها لأن مفيش حاجة تتشطف بيها؛ الإجابة أقرب لبكرات العصر أو عبور مسدود أو تعويض اتقلّل.\nوالـ {{carry-over}} هو المحلول اللي الفيلم بينقله من تنك للتاني." },
        { w: 1, t: "دايرة التجفيف نظام هوا مش تنك: هوا الغرفة بيتسحب من فلتر، ومروحة بتدفعه على سخّان، وبيوصل لغرفة التجفيف من خلال صفوف {{hot air tubes}} قريبة من مسار الفيلم.\nوالهوا الدافي بيشيل الماية من الإيمولشن، والفيلم بيطلع ناشف كفاية إنه يتشال في النور.\nوالحوض اللي في الآخر هو الجزء الوحيد اللي الفني بيلمسه بإيده.\nوالـ {{exhaust}} هو طريق خروج الهوا الدافي الرطب، ولازم يبقى ليه مكان يخرج فيه بره الأوضة." },
      ]
    },
    photo9: {
      title: "الـ automatic processors 2: النقل والـ replenishment والـ recirculation والحرارة والتجفيف",
      kicker: "مراجعة محاضرة 9",
      quiz: 11,
      recall: 8,
      items: [
        { w: 6, t: "نظام النقل ست مجموعات رولات وطرفين: صينية التغذية اللي بنحط فيها الفيلم بعد التعريض، وصندوق الاستقبال اللي الفيلم الناشف بيقع فيه.\nوبينهم: رولات المدخل، والرفوف العميقة اللي بتنزّل الفيلم في الأحواض، ونقطة اللف في آخر الحامل اللي الفيلم بيتلف فيها من نازل لطالع، والعبّارة اللي بتنقله من فوق حوض لفوق اللي بعده، ورولات العصر اللي بتعصر مية السطح، ورولات المجفف.\nوقراءة اللستة بالترتيب هي قراءة مسار الفيلم نفسه جوه الجهاز.\nوالفيلم بيدخل من الصينية وينزل في الرفوف جوه التلات أحواض، ويلف عند نقطة اللف، ويعدّي بالعبّارة فوق كل حوض، ويقابل رولات العصر عند آخر الغسيل، وبعدها يمشي في المجفف لصندوق الاستقبال." },
        { w: 5, t: "الإضافات المنتظمة من المحلول الطازج أساسية، لأن المظهر بيستهلك وهو شغال وبيتسحب على الفيلم وعلى الرولات، والمعالج اللي مش بيتعوّض بيفضل يضعف وفيلمه يطلع باهت.\nوالحقن بييجي من خزّانين كبار، واحد للمظهر وواحد للمثبت، وبيتفتح لما المستوى ينزل ولما النشاط يقل.\nوفي النظام اللي شغال بالرولات، فعل العصر بيقلل السحب، فحجم قليل جدًا من المحلول بيضيع.\nوفيه مفتاح دقيق فوق رولات الاستقبال بيتفعّل لما الفيلم يكون موجود، عشان يشغّل {{replenisher pump}}، فالمعالج بيعوّض بالمساحة مش بالساعة: فيلم صغير بياخد جرعة صغيرة وفيلم طويل جرعة أكبر، وساعة هادية مفيش فيها فيلم مش بتاخد حاجة." },
        { w: 4, t: "المعالجات ذات الحوض العميق بتوفّر تدوير إيجابي للمظهر والمثبت، وأحيانًا لمية الغسيل، والدفع من مضخات مغناطيسية منفصلة.\nوالهدف مش التقليب لمجرد التقليب، لكن إن كتلة المحلول كلها تفضل على درجة حرارة واحدة وقوة واحدة، لأن الحوض العميق لو سيبته ساكن بيطبق: سخن عند السخان وبارد من فوق.\nوخمس أسباب للتدوير: تحكم حراري أحسن، وتدفق منتظم، والحفاظ على نشاط المحلول، والسماح بالترشيح، وزيادة التقليب.\nومعدلات التدوير بتحرّك المحلول حوالي {{6}} مرات في الدقيقة، وتدوير مية الغسيل المطلوب لغسل المثبت المتبقي {{12}} لتر في الدقيقة.\nوالرقم ده هو اللي يتفتكر لما الغسيل يبان بطيء: المثبت لازم يتشال أسرع من ما يقدر يتشرب تاني، والمعدل هو اللي بيعمل ده مش حجم الحوض." },
        { w: 3, t: "المعالجات محتاجة تحكم دقيق في الحرارة، وبالأخص للمظهر، وفيه طريقتين.\nالأولى سخان غاطس بترموستات في قاع الحوض، والمظهر بيتمسك على {{25}} لـ {{30}} درجة، وده بيتبع طول دورة المعالجة لأن الدورة السريعة محتاجة حرارة عالية.\nوالتانية {{heat exchanger}}: محلول المعالجة بيمر في أنابيب ضيقة، وحرارته بتتأثر بحجم أكبر من الماية في {{water jacket}}، فالمحلول يفقد حرارة لو القميص أبرد أو يكسبها لو أسخن.\nوالسخان للحوض اللي لازم يتزق لفوق ويتمسك، والمبادل للحوض اللي محتاج بس إنه يوصّل لحرارة الماية اللي جنبه.\nونفس القطعة بتنفع تسخّن وتبريد حسب اللي بيدخل القميص." },
        { w: 3, t: "نظام الماية بيضمن غسيل كافي للفيلم في مدة قصيرة جدًا، وزيادة على الغسيل بيعمل تلات أدوار تانية: تحكم ثانوي في حرارة المظهر، والتحكم في حرارة المثبت، والحفاظ على نظافة المظهر عند مصرف الطفح.\nوفي حاجة رابعة بيعملها بكونها سخنة أو باردة: رفع حرارة الماية بيزود معدل الغسيل ويقلل زمنه.\nفالماية مش خدمة الجهاز بيسحبها، هي جزء من التحكم الحراري للمعالج كله.\nوالـ {{overflow}} هو الماسورة اللي بتمسك مستوى الحوض والزيادة بتروح للمصرف." },
        { w: 3, t: "الفيلم في مجفف المعالج مش مبلول بجد، لأن {{squeegee rollers}} بتشيل المية الزيادة من على السطح، فيبقى في حالة رطوبة والتجفيف بيخلص بسرعة.\nوالتجفيف بنظام {{air knife}}: أنابيب فيها شق طولي والهوا بيتدفع فيها بسرعة عالية بـ {{blower}}، والأنابيب متركبة في أزواج والفيلم بيمشي بين نصلين هوا.\nونصل الهوا مش حمّام هوا سخن، وده كل الفكرة: بيشيل المية من على السطح بدل ما يستنى منها تتبخّر.\nوفي بعض الحالات الهوا بيتسخّن بترموستات على {{50}} لـ {{60}} درجة، أو بلمبات تحت حمرا، عشان تبخّر المية المحتجزة في المستحلب.\nوالحرارة لوحدها هتسيب الفيلم مبلول، والهوا لوحده هياخد وقت طويل، والاتنين مع بعض بيقفلوا التجفيف في ثواني." },
        { w: 3, t: "الفيلم بيتحرك بنظام رولات بواحدة من طريقتين: رأسياً في أحواض عميقة أو أقسام من المعالج، وأفقياً في عدد من الصواني الضحلة، والنقل الرأسي هو الشائع أكتر.\nوالاتنين بيحلّوا نفس المشكلة: إزاي الفيلم يفضل ملامس للمحلول طول دورته، والفرق في المساحة وفي إزاي الحوامل تتشال للتنضيف.\nوفي وش في وش الرولتين قدام بعض والفيلم ممسوك بينهم، وده مسار مستقيم وعصرة قوية متساوية، وهو المستخدم في الأحواض وعند رولات العصر.\nوفي المتبادلة الرولات بتتبادل من ناحية الفيلم للتانية، فالفيلم بيتعرّج وكل وش بيفضل حر لجزء من المشوار، وده اللي بيخلي الحامل يلف الفيلم عند منحنى في قاع الحوض العميق.\nوالرولات اللي بتنقل الفيلم من قسم الغسيل ليها فعل عصر ولازم ملامسة كاملة، فعشان كده معمولة من الكاوتش، وأحيانًا رولات المدخل من الستانلس." },
        { w: 3, t: "الطاقة اللي بتحرك الرولات بتيجي عن طريق عمود إدارة رئيسي من موتور تيار مستمر وغالبًا سرعته متغيرة.\nوسرعة الإدارة هي اللي بتحدد طول دورة المعالجة، وممكن تتحكم فيها عن طريق منظم بدائرة مطبوعة، والتظبيط بمفتاح مدرّج من بره.\nوالمفتاح ده هو التحكم الوحيد اللي الفني بيلمسه في الوردية: لفّه بيغيّر المدة اللي الفيلم بيقعدها في كل محلول، وبالتالي كتامة الفيلم الناتج.\nولو السرعة اتظبطت على دورة سريعة والكيمياء مش متظبطة، الفيلم يطلع فاتح مهما عملت في التعريض." },
        { w: 2, t: "المقطع بيجمع كل الأنظمة في صورة واحدة: الفيلم بيدخل على صينية التغذية، ورولات المدخل بتحسّه، وينزل في المظهر على رولات متبادلة، ويلف في القاع، ويطلع ويعدّي بالعبّارة على المثبت، وينزل ويطلع في الغسيل، ويعدّي على رولات العصر، ويدخل غرفة التجفيف، والفيلم الناشف بيقع في صندوق الاستقبال.\nوتحت الأحواض دورة الهوا: هوا الغرفة بيدخل من فلتر، على مروحة الدفع، على عنصر التسخين، ويطلع في المجرى كهوا سخن للأنابيب.\nولو حصل عطل، المقطع هو اللي بترجع له: كل جزء ليه مكان واضح، والفيلم بيمشي في اتجاه واحد، فأي حاجة واقفة في السكة بتبان في مكانها." },
        { w: 1, t: "العصرة نفسها جزء من النقل مش حاجة زيادة: الرولة اللي بتعصر هي اللي بتمنع المحلول إنه يتنقل من حوض لحوض على ضهر الفيلم.\nوفعل الرولات بينقل الفيلم وكمان بيدي تقليب متساوي وديناميكي للسطح.\nوالحوامل ممكن تترفع للتنضيف، ومش كلها من نفس المادة، وده بيتبع شغلة كل واحد." },
      ]
    },
    photo10: {
      title: "الدارك روم: وظايفه ومكوناته والإضاءة والحماية والتخزين",
      kicker: "مراجعة محاضرة 10",
      quiz: 25,
      recall: 8,
      items: [
        { w: 7, t: "الـ {{darkroom}} غرفة شغل اتشال منها النور الأبيض، عشان الفيلم يخرج من الكاسيت ويدخل المعالج من غير ما فوتون واحد يوصل للإيمولشن.\nوأول ما النور الأبيض يوصل لفيلم لسه ماتعالجش، الصورة الكامنة بتخرب، وبعدها مهما تعالج بحرص مفيش حاجة بترجع.\nوأي قسم بيشغّل معالج تغذية يدوية ماعندوش بديل عن الغرفة المظلمة، والأقسام اللي بتشغّل {{daylight processor}} برضه محتاجة غرفة لتحميل المجلات وللـ {{quality control}}، لأن شريط الحساسية اليومي بيتعرّض ويتعالج قبل ما أي مريض يتفحص." },
        { w: 5, t: "الغرفة المظلمة بتعمل أربع وظايف: تخزين الفيلم غير المتعرض، ومعالجة الفيلم المتعرض، وتداول الفيلم بين الاتنين، وتعريفه عشان الصورة ترجع لمريض واحد بعينه.\nوالأربعة بترتيب ما الفيلم بيقابلهم، وكل واحدة بتفرض طلبها على الغرفة: التخزين عايز مكان ناشف ومظلم ومنظم، والمعالجة عايزة كيميا ونور متحكم فيه، والتداول عايز بنش نضيف وإيد نضيفة، والتعريف عايز طابعة وسجل.\nوالترتيب ده بيفسر تخطيط الغرفة: المخزن في طرف، والمعالج في الطرف التاني، والبنش في النص." },
        { w: 4, t: "الفيلم غير المتعرض بيتحفظ في وحدة فيها خانات، كل خانة لحجم واحد، والعلب واقفة على حرفها.\nوالوقوف على الحرف مش ترتيب شكلي: العلبة المرقدة بتحط كل فيلم تحت ضغط، والضغط بيبان في الصورة النهائية كأثر ما عملتهوش أي تعريض.\nوكل حجم في خانته معناه إن الفني يوصل للحجم اللي الفحص عايزه من غير ما يشيل ويعيد رص العلب في الضلمة، ومعناه إن المخزون يتقري بنظرة.\nوالخانات كمان بتمنع الخلط بين الأحجام." },
        { w: 4, t: "المعالجة بتحوّل الصورة الكامنة لصورة مرئية، وعشان الصورة بتتكوّن هنا مش في غرفة الأشعة، فأي إهمال في المعالجة بخرّب فيلم متعرض صح.\nمحمض سخن أو مركز زيادة بيسوّد الفيلم ويخفي التباين، ومحمض مستهلك بيسيبه باهت ومسطّح، والتلوث أو الخدش بيضيف آثار ماحصلتش في المريض.\nوفي الماكينة اليدوية الفني بيفتح الكاسيت في الضلمة ويمسك الفيلم من حروفه ويدفعه في فتحة الدخول، والفيلم كله في إيده ثواني قليلة بتحدد إذا كان دخل عدل وإذا كان نضيف.\nوفي الأوتوماتيكي الماكينة بتعمل الأربع خطوات من غير مشغّل، واللي لسه في إيد الفني حالة الماكينة: الحرارة والتجديد ومستوى السوائل وحالة الرولات." },
        { w: 4, t: "بين الكاسيت والمعالج الفيلم بيمرّ في إيد المشغّل، وكل قاعدة في التداول موجودة عشان تعبّره نضيف ومظلم.\nالكاسيت بيتفتح في الغرفة المظلمة بس، والفيلم بيتلمس من حروفه وعمره ما يتلمس من نص الإيمولشن.\nوبصمة إيد أو كسر في طرف أو فيلم مرقد على البنش كلهم بيتسجلوا في الصورة ومحدش يقدر يشيلهم بعد كده.\nوالفيلم المعالج من غير تعريف محدش يقدر يستخدمه، عشان كده التعريف بيتعمل قبل المعالجة وبيتطبع على الفيلم نفسه: الاسم والتاريخ والوقت ورقم الأشعة وتاريخ الميلاد وعلامة يمين أو شمال.\nوالطابعة بتطبع البيانات قبل دخول المعالج، لأن الكتابة بعد المعالجة بتخربش الإيمولشن." },
        { w: 4, t: "الغرفة بتتقسم حسب اللي العامل بيعمله: منطقة المعالجة فيها المعالج والتنكات والبنش المبلول والكيميا، ومنطقة المشاهدة فيها صناديق الإضاءة.\nوالتقسيم مهم لأن المنطقة الواحدة عكس التانية: المعالجة عايزة مبلول ومظلم، والمشاهدة عايزة نور كفاية على الفيلم.\nوسطوع الـ {{viewing section}} مواصفة مش ذوق: الجهاز الخافت بيخلّي الفيلم الرقيق يبان مقبول، والزائد السطوع بيخلّي الفيلم العادي يبان رقيق، ومجال الشغل من {{500}} لـ {{1000}} قدم شمعة.\nولمبات الصندوق متوصلة مع بعض، فأول ما واحدة تبوظ الصندوق كله بيطفي، والقاعدة إن كل اللمبات تتغير مع بعض.\nوالصندوق بيتنضف مرة كل ستة شهور، واللمبات بتتغير بجدول على ساعات الشغل: صندوق 24 ساعة كل سنة، وصندوق 12 ساعة كل سنتين." },
        { w: 4, t: "أغلب أقسام التصوير بتشتغل بمعالجات أوتوماتيكية، وأغلبها معالجات نهارية: الفيلم بيمشي من الكاسيت للفيلم النهائي جوّه ماكينة عمرها ما بتعرضه لنور الغرفة.\nوالماكينة النهارية بتتحمّل بالكاسيت نفسه: بتفتحه جوّه بيت محكم للضوء وتطلّع الفيلم وترجّع الكاسيت فاضي.\nواللي بيفضل للغرفة المظلمة هو تحميل المجلات وتداول الفيلم وأشرطة ضبط الجودة.\nولما الحجم كبير أو القسم لسه بيشتغل بفيلم شريحة شريحة، المعالج بيبقى وحدة قاعد على الأرض جوّه الغرفة والمشغّل بيغذّي كل شريحة بإيده." },
        { w: 4, t: "قطعتين أثاث بيحملوا الشغل: المعالج اللي بيعمل الكيميا، والـ {{dry bench}} اللي الكاسيت بيتفتح عليه والفيلم بيتغذّى منه.\nوالبنش بيتفضل بعيد عن الكيميا عشان مافي حاجة تترش على فيلم لسه ماتعالجش، والاتنين بيتحطوا بحيث المشغّل يلف من واحد للتاني من غير مشي.\nو{{film bin}} صندوق قائم بغطاء محكم للضوء، وجوّه خانات كل واحدة بتاخد حجم، عشان الأحجام تتخزن منفصلة والفيلم الصغير ما يضيعش تحت الكبير.\nوالترتيب بالحجم معناه إن الإيد بتلاقي الفيلم من غير عين، وإن القسم بيشوف بنظرة أي حجم بيخلص." },
        { w: 3, t: "الفيلم بييجي بأحجام مسمّاة: الصدر على شريحة كبيرة، والطرف على صغيرة، والعظم الطويل على أطول شريحة في القسم.\nوالحجم الكبير مش دايم أحسن: شريحة أكبر من اللازم بتزوّد التعريض اللي مايتقرأش وبتستهلك كيميا زيادة، والأصغر من اللازم بتقطع الجزء اللي المفروض يتشاف.\nوالمقاسات بتتكتب بالبوصة وبالسنتيمتر." },
        { w: 3, t: "الغرفة بتتحط في وسط غرف الأشعة، عشان كل كاسيت يمشي أقصر مسافة ممكنة ومافيش فيلم يقطع ممر عام.\nوالمكان المركزي معناه إن الحيطة المشتركة تقدر تشيل الحماية اللي الغرفة محتاجاها، والترتيب ده اسمه {{central core}}.\nولما الغرفة تتشارك حيطة مع غرفة أشعة، بتحتاج فتحتين بدل باب: {{pass-box}} الكاسيت بيمشي فيه، و{{x-ray hatch}} الفتحة المحمية اللي الشعاع والكاسيت بيعدّوا منها لما الفحص بيتعمل من خلال الحيطة.\nوالاتنين محكمين للضوء من ناحية الغرفة المظلمة ومحجوبين، عشان الفتحة ما تبقاش نقطة الضعف." },
        { w: 3, t: "الباب هو نقطة الضعف، لأن كل مرة يتفتح بيفتح طريق للنور الأبيض.\nوالأربع حلول: الباب الفردي، والباب المزدوج، والباب الدوّار، ومصيدة الضوء، وكلهم بيقايضوا نفس التلات حاجات: مساحة الأرض، وعدد الناس اللي بيعدّوا، واللي بيحصل للشخص اللي جوّه وقت الطارئ.\nوالباب الفردي أبسطهم وأقلهم مساحة، وعيوبه إن محدش تاني يقدر يدخل والشغل شغّال، ولو الفني تعب جوّه الباب بقى بينه وبين المساعدة.\nوالمزدوج بيحط بابين ورا بعض وبينهم دهليز، والباب الخارجي بيتقفل قبل ما الداخلي يتفتح، وتكلفته مساحة والتزام إن البابين عمرو ما يتفتحوا مع بعض.\nوالدوّار بيلف أسطوانة فيها قطاع مصمت، وحدوده إن واحد بس بيعدي في المرة.\nوالـ {{light trap}} ممر قصير فيه حواجز مايلة، وهي التصميم الوحيد اللي بيسمح لعدد يدخل ويطلع في أي وقت والشغل شغّال، وهي أكترهم احتياجًا للمساحة." },
        { w: 3, t: "المساحة بتتبع عدد الطاقم ونوع المعالجة: غرفة شغالة 24 ساعة محتاجة حوالي {{100}} قدم مربع، لأنها لازم تشيل المعالج والبنش والمخزن والناس في نفس الوقت.\nوالسقف مابيزيدش عن {{4}} متر لما نستخدم لمبات أمان غير مباشرة، لأن الوحدة غير المباشرة بترمي نورها لفوق والسقف العالي بيسيب أسطح الشغل في الضلمة.\nوالدهان لازم ما يتقشّر، لأن القشرة اللي بتقع على فيلم لسه ماتعالجش بتبقى عيب في الصورة.\nوالأرضية ما بتزحلقش وهي مبلولة وبتقاوم الكيميا، ومصنوعة من أسفلت أو بورسلين.\nوالحيطان والسقف فاتحة اللون عشان تعكس النور على منطقة الشغل، والأبيض الكريمي أحسن الألوان الفاتحة، والمدخل بيتشطّب بلون غامق." },
        { w: 3, t: "في الغرفة نوعين نور ووظيفتين: {{white light}} للإضاءة العادية وقت ما مافيش فيلم مكشوف، و{{safelight}} للشغل على الفيلم.\nالأبيض بيتثبت قريب من السقف عشان ما يرميش ظلال قوية، وبيتفضل معتدل حوالي {{60}} واط عشان العين تفضل متأقلمة، وبيتطفي قبل أي فيلم يخرج من كاسيته.\nوالـ {{safelight}} المباشرة بتتحط على {{1.2}} متر من البنش المبلول، وغير المباشرة في نص الغرفة على {{2.1}} متر على الأقل وترمي نورها للسقف.\nوالفيلم مش أعمى عن كل الألوان، هو أعمى عن الأحمر بس، فلمبة حمرا مع فيلم حساس للأخضر ولمبة كهرمانية مع فيلم حساس للأزرق، والفلتر جزء من المواصفة مش كمالية." },
        { w: 2, t: "مسافة لمبة الأمان من صينية الفيلم بتتحدد مع قوتها، لأن اللي بيعمل ضباب على الفيلم هو النور الواصل ليه، والنور بيقل بالمسافة.\nفلمبة {{7.5}} واط بتتفضل على {{3}} قدم على الأقل من الصينية، ولمبة {{15}} واط على {{4}} قدم على الأقل.\nوالقران هو المقصود: مضاعفة القوة مسموحة بس بتبعيد اللمبة، والقسم اللي بيركب لمبة أقوى في نفس المكان من غير ما يبعدها بيزوّد الضباب على كل فيلم بهدوء." },
        { w: 2, t: "الفيلم غير المتعرض هو أحس كاشف في القسم: أسبوع من الإشعاع المتشتت عبر حيطة رقيقة كفاية إنه يعمل ضباب لعلبة فيلم.\nوعشان كده الغرفة بتتحجب ضد الإشعاع الثانوي، وحيطانها بتتبني بمكافئ {{2 mm lead}}.\nوالمكافئ ده بيتحقق في مواد البناء العادية بتلات طرق: بوصة واحدة من الجبس الباريومي، أو حيطة طوب فردية سمكها {{9}} بوصة، أو {{6}} بوصة أسمنت.\nوالحماية بتتختبر مش بتُفترض، والاختبار هو {{coin test}}: فيلم أسنان بيتلزق على الحيطة المقابلة لغرفة الأشعة، وعملة بتتثبت عليه، ويتساب أسبوع من الشغل، وبعدها الفيلم بيتعالج.\nولو صورة العملة ظهرت يبقى الإشعاع وصل والغرفة مش آمنة لتخزين فيلم غير متعرض." },
        { w: 2, t: "هوا الغرفة لازم يتحرك من غير ما النور يدخل: نظام التهوية محكم للضوء وبيفلتر التراب، لأن التراب اللي بيستقر على فيلم أو على رف التجفيف بيبقى أثر في الصورة.\nوالرطوبة بتتفضل بين {{40%}} و {{60%}}.\nوفوق 60 الفيلم بيشرب رطوبة وبيظهر الضباب، وتحت 40 الهوا بيبقى ناشف كفاية إن الكهربا الاستاتيكية تتكوّن على الفيلم وتفريغها بيسيب آثار متفرعة.\nوحرارة تخزين الفيلم بتتفضل بين {{50}} و {{70}} درجة فهرنهايت، وده بيبطّئ تعتيق الإيمولشن، والفيلم المعتّق بيفقد التباين قبل ما يبوظ ظاهر." },
        { w: 2, t: "الفيلم بيتحفظ قائم على حرفه مش مركّد متراكم.\nوالفيلم المرقد تحت وزن اللي فوقه بياخد أثر ضغط بيبان في الصورة كلطخة ما بيفسرها أي تعريض، والأثر بيكون أسوأ في نص الشريحة حيث التراكم بيضغط بأقصى قوة.\nوعشان كده التخزين بيتبني يحمل الأفلام قائمة: عربات وأرفف بخانات، كل خانة بمقاس واحد.\nوكومة علب فيلم على بنش، أو درج بأفلام مرقدة سايبة، هو الترتيب الغلط اللي بيعمل الأثر ده." },
        { w: 2, t: "اختبار الغرفة بيدوّر على حاجتين: نور أبيض بيسرّب للغرفة، وضباب من لمبة الأمان.\nالأول بيتلاقى بالعين: الغرفة بتتدخل والنور الأبيض مطفي وكل حرف في كل باب وفتحة وحاجز بيتفحص في الضلمة.\nوالتاني بيتلاقى بـ {{safelight test}}: فيلم بيتفك في الضلمة ويتحط فوق المعالج في المكان والارتفاع اللي الفيلم بيتناول فيه، وأجسام معدنية معتمة بتتحط عليه، ويتساب {{3}} لـ {{4}} دقايق تحت لمبة الأمان بس، وبعدها الأجسام بتتشال والفيلم بيتعالج.\nولو الفيلم طلع صافي تمامًا يبقى الإضاءة صح، ولو أظهر صور صافية للعملات على خلفية رمادية يبقى اللمبة بتضبّبه ولازم تتصلح.\nوالعيبين صامتين: ما بيوقفوش الشغل، بس بيقللوا جودة كل فيلم." },
      ]
    },
    photo11: {
      title: "الـ image artifacts 1: تعريفها وتصنيفها وartifacts المعالجة",
      kicker: "مراجعة محاضرة 11",
      quiz: 13,
      recall: 8,
      items: [
        { w: 6, t: "الـ {{artifact}} كثافة ضوئية أو شائبة غير مطلوبة على الصورة بتحجب جودتها أو بتقللها، ومش جزء من تشريح المريض.\nوالنص التاني هو كل الحكاية: العيب حاجة الصورة شايلاها والمريض مش شايلها، فهو بيخسّر معلومة تشخيصية وهو دايماً غلطة حد مش غلطة المريض.\nوالفني لازم يعرف القايمة لأن العيب اللي ما اتعرفش كعيب بيتقري كمرض: بقعة بيضا بتبقى تكلس، وخط غامق بيبقى كسر، وفيلم ما اتغسلش كويس بيبقى مريض محتاج إعادة فحص.\nفتعلم العيوب بشكلها مش مهارة تنظيم، هو جزء من قراءة الصورة أصلًا." },
        { w: 6, t: "العيوب بتتصف تلات أصناف: عيوب معالجة، وعيوب تعريض، وعيوب تناول.\nوالتصنيف مش أكاديمي، هو بيقولك تبص فين: عيب المعالجة بتاع الكيميا والماكينة، وعيب التعريض بتاع المولد والهندسة، وعيب التناول بتاع الناس والكاسيت.\nومعرفة الصنف الأول هي اللي بتمنع القسم إنه ينضف المعالج عشان عيب اتعمل عند الكاسيت.\nومعظم العيوب عيوب معالجة، لأن الفيلم بيقعد في المعالج وقت أطول من اللي بيقضيه في الشعاع، ولأن المعالج بيمشي بنفس الطريقة على كل فيلم لحد ما حد يغيّر حاجة.\nفغلطة التعريض غالبًا فيلم واحد، وعيب المعالج في كل فيلم لحد ما يتلقط." },
        { w: 4, t: "عيوب المعالجة هي: اقتلاع المستحلب، وتراكم الجيلاتين، وتأثير الستارة، والضباب الكيميائي، وعلامات حداة التوجيه، وخطوط باي، والبقع ثنائية اللون، والتشبّك، وعلامات التردد، والخدوش، والتحسس بالضغط الرطب، وبقع الماية، وبقع المظهر، وبقاء الهيبو، والفيلم المتغير اللون.\nوكل واحد ليه سبب في الماكينة أو الكيميا، وكل واحد ليه بصمة تنفع تفرقه عن التاني.\nوالقايمة مرتبة بالطريقة اللي المعالج بيمشي بيها: المدخل والبكرات الأول، وبعدها الكيميا، وبعدها الغسيل والمجفف.\nفمجموعة أفلام فيها كذا عيب بتقولك تفتح أنهي جزء في الماكينة، لأن العيوب اللي بتظهر مع بعض غالبًا اتعملت في نفس المكان على الطريق." },
        { w: 3, t: "علامات حداة التوجيه بتعملها أحذية التوجيه عند المدخل، وهي الجزء اللي بياخد الفيلم من إيد الفني ويدخله البكرات.\nوالحداة اللي وسخة أو معوّجة أو مضبوطة بشد زيادة بتكبس علامة في المستحلب.\nوالعلامة بتتكرر في كل فيلم على نفس المسافة من الحرف الأمامي لأن الحداة بتلمس الفيلم في نفس اللحظة كل مرة، والثبات ده هو اللي بيفرقها عن خدش عابر عمله صباع حد وهو شايل الفيلم.\nوهي عيب ماكينة بيتصلح بتنضيف الحداة أو ضبطها مش بتغيير الكيميا، والقسم اللي بيقراها كخدش بيبدأ يبدل شاشات وده ما بيصلّحش حاجة." },
        { w: 3, t: "خط باي عيب بيحصل بالنسبة لمحيط البكرة: العلامة اللي على البكرة بتتكرر مرة كل لفة، فبتطبع كخط ماشي على الفيلم على مسافة ثابتة.\nولأن محيط البكرة هو اللي بيحدد المسافة، خطوط باي بتيجي في مجموعات متساوية التباعد، والتباعد ده هو القياس اللي بيعرّفك أنهي بكرة السبب.\nوالخط رفيع ومستمر وماشي بطول الفيلم ومش متقاطع مع أي تشريح، وده اللي بيميزه عن خط عضم أو خط أداة.\nفقيس التباعد بالسنتيمتر وقارنه بمحيط بكرات الماكينة، والبكرة اللي محيطها يطابق التباعد هي اللي عليها العلامة.\nوالعلامة غالبًا كيميا ناشفة أو جرح في السطح: التنضيف بيشيل الأولى، والتانية محتاجة تغيير البكرة." },
        { w: 3, t: "البقعة ثنائية اللون بتظهر بلونين، والبقعة البنية معناها فيلم اتعالج في مظهر متأكسد أو ملوث.\nوالطبقة اللي بتعملها بتعكس لون وبتعدي لون تاني، فبتبان بني في النور المنعكس وأزرق مخضر لما ترفع الفيلم للنور، وعشان كده بتتشخص بميل الفيلم مش بالنظر ليه مسطح.\nوالـ {{reticulation}} عيب حرارة: درجات حرارة غير متساوية للمحاليل بتخلي المستحلب يتمدد وينكمش زيادة، والجيلاتين بيتشقق في شبكة ناعمة.\nوالنقش هو اللي بيفضحه: سطح مشقق زي الجلد ومالهوش علاقة بالتشريح، ومنتشر على الفيلم كله.\nوالاتنين منتشرين بيغطوا مساحة مش خط ولا نقطة، وده أسرع طريقة تصنف بيها عيب المعالج: الخطوط والنقط بتيجي من قطعة، والمساحات بتيجي من المحلول." },
        { w: 3, t: "علامات التردد بتحصل لما المعالج يتقفل أو الكهربا تقطع والفيلم في قسم المظهر.\nالفيلم بيقف مكانه وبيتحمّض وهو واقف، ولما الماكينة ترجع تشتغل الفيلم يمشي ويتحمّض عادي من هناك.\nوالنتيجة خطوط كثافتها أقل في الأماكن اللي بكرة النقل كانت لامسة الفيلم، أو شريط كثافته مختلفة على الفيلم كله عند الارتفاع اللي وقف عنده.\nوالخطوط على ارتفاع ثابت وماشية على الفيلم كله ومالهاش علاقة بالتشريح، والارتفاع نفسه بيقولك في أنهي جزء من المسار وقفت الماكينة.\nوالرد الصح إنك تلاقي أفلام الفترة دي وتبلّغ عن عيب الماكينة، مش إنك تعيد الفحص على مريض اتوضّع صح." },
        { w: 2, t: "الخدش خط مستحلب اتشال أو اتحرك من مكانه، بيعمله أي حاجة بتلمس الفيلم وهو طري: صباع، أو علاقة، أو بكرة، أو حرف الفيلم اللي جنبه.\nوكثافته بتعتمد على وقته: الخدش اللي حصل قبل التحميض بيتحمّض على حروفه، والخدش اللي حصل بعد التحميض بيفضل فاتح.\nوالـ {{wet pressure}} بتعمله بكرة المدخل لما تكون مبلولة أو لما الفيلم يكون مبلول: الضغط على مستحلب رطب بيدي كثافة زيادة، فالعلامة غامقة مش فاتحة.\nوالفرق بينهم هو ده بالظبط: الخدش فقدان كثافة، والضغط الرطب زيادة كثافة، والاتنين ينفع يقعدوا جنب بعض على نفس الفيلم." },
        { w: 2, t: "تأثير الستارة بيحصل لما محلول زيادة ينقط أو ينزل على الفيلم، وهو أشهر في المعالجة اليدوية اللي الفيلم بيتشال فيها بين الأحواض.\nوالمحلول بينزل على المستحلب في خطوط، وبيسيب خطوط كثافتها مختلفة بتبدأ من الحرف العلوي وتتفرش وهي نازلة، لأن الفيلم بيتشال من الحوض من فوق والمحلول بينزل مع الجاذبية.\nولو شفتها في قسمك فالمشكلة في طريقة النقل بين الأحواض مش في الكيميا.\nوالـ {{hyporetention}} رواسب بيضا مسحوقة بتفضل على سطح الفيلم نتيجة غسيل ناقص، وهي مثبت ناشف، والنص الباين من عيبها المخفي هو الاصفرار اللي بيظهر بعد سنين." },
        { w: 2, t: "لو الماية لمست صورة لسه ما اتعالجتش، بيظهر نقش كثافته زايدة في الأماكن اللي النقط قعدت فيها.\nالنقطة بتعمل زي عدسة صغيرة وزي مخزن صغير للي كان في الماية، فالبقعة كثافتها أعلى عند حرفها والنقش دايري مش خطي.\nوالوقاية: إخراج الفيلم من الغسيل بتنشيف محكوم، وتخزينه في مكان جاف، وعدم لمس سطح المستحلب بإيد مبلولة.\nوالـ {{chemical fog}} تحميض زيادة بيطلّع كثافة أساسية وكثافة كلية عالية مع تباين أقل، والفارق عن التعريض الزيادة إن المتعرض زيادة لسه فيه تباين، والمضبب أفلات لأن الحجاب اتضاف في كل مكان حتى الأماكن اللي ما وصلش لها إشعاع.\nوبقعة المظهر مساحة محلية كثافتها زايدة في المكان اللي نقطة مظهر وصلت فيه للفيلم برة الحوض، غالبًا من رشة أو إيد ملوثة." },
      ]
    },
    photo12: {
      title: "الـ image artifacts 2: artifacts التعريض والـ fog والـ static وعلامات الضغط",
      kicker: "مراجعة محاضرة 12",
      quiz: 26,
      recall: 8,
      items: [
        { w: 7, t: "الـ {{artifact}} أي علامة في الصورة النهائية مش موجودة في المريض، مش تشخيص ومش مرض.\nوسبعة عيوب جايين من التعريض نفسه: الحركة، ووضع المريض الغلط، وعدم تطابق الشاشة والفيلم، وضعف ملاصقة الشاشة، والتعريض المزدوج، والكاسيت الملتوِي، والشبكة في وضع غلط.\nوتلات أسئلة بيفرزوا تقريبًا أي عيب منهم: العلامة موزعة على الفيلم كله ولا قافلة في حتة واحدة، والعيب ماشي مع التشريح ولا بيقطعه، وبيتكرر في فيلم تاني متعمل بنفس الطريقة.\nفالعيب اللي بيغطي الصورة كلها جاي من الشعاع أو الشاشة أو الكيميا، واللي في ركن واحد جاي من إيد أو التواء أو حاجة المريض كان لابسها.\nوالعيب اللي بيتحرك مع المريض يبقى غالبًا في المريض، واللي بيفضل في نفس ركن الكاسيت يبقى في الكاسيت، والسؤال الواحد ده هو اللي بيحدد تعيد التعريض ولا تبعت الفيلم يتقرا." },
        { w: 5, t: "الحركة وقت التعريض بتطمّس كل حاجة بتلمسها مع بعض: العظم والأنسجة الناعمة والهوا بيفقدوا حدّهم في نفس اللحظة، وده اللي بيفرقها عن فيلم متظبّط غلط.\nوالطمس بيمشي في اتجاه حركة الجزء، فالمريض اللي زحلق على جنبه بيسيب خط مسحوب، واللي اتنفّس بيسيب فقدان تفاصيل أنعم في الناحية التحتانية.\nومفيش حاجة في الغرفة المظلمة بترجّع ده، لأن المعلومة ما اتسجلتش من الأول.\nوفيه حركة إرادية وحركة مش إرادية، والتانية هي اللي بتوقّع الناس: التنفس، والتمعّج المعوي، والرعشة، وضربة القلب، والطفل أو الفاقد للوعي.\nوالحل مش إنك تقوله اثبت، الحل تعريض أقصر وتثبيت محكم وتعليم تنفّس بيتقال قبل ما تدوس الزرار." },
        { w: 5, t: "الجزء بيبقى في وضع صح لما ينام لازق في الكاسيت والشعاع يعدّي فيه على المحور اللي الوضعية متسمّية عليه.\nولو مايلت الطرف على الفيلم، حاجتين بيحصلوا مع بعض: الجزء بيتصوّر أطول أو أقصر من طوله الحقيقي، والحاجات اللي المفروض تفرقها بتقع فوق بعضها.\nفالساعد لو اتصوّر بمايل بيوريك الكعبرة والزند متقاطعين بدل ما يكونوا متوازيين، والمفصل اللي بيخرج من حرف الكاسيت بيسيب الحاجة اللي اتسألت عنها برة الصورة.\nومفيش واحدة من دول غلطة عملها الفيلم، الاتنين اتقرروا قبل ما الكاسيت يتحط تحت المريض.\nوالـ {{foreshortening}} اسم الجزء اللي بيتصوّر أقصر من طوله لأنه مايل على الفيلم." },
        { w: 4, t: "الفيلم لازم يلمس الشاشة المكثفة على سطحه كله، لأن النور اللي بيعرّض الفيلم بيتعمل في الشاشة وبيتفرّش وهو ماشي.\nوأي حتة الفيلم بيرتفع فيها، ولو بجزء من المليمتر، النور بيتفرّش على جنبه والتفاصيل بتبقى ناعمة في الحتة دي لوحدها.\nفالنتيجة فيلم حاد في النص وطامس عند حرف، أو حاد في كل حتة إلا تحت صبعين، واختبار الشبكة السلكية على الكاسيت بيكشف العيب ده قبل ما مريض يشوفه.\nوالـ {{screen-film match}} معناه إن الشاشة والفيلم متطابقين في لون النور وسرعته، ولو حطيت فيلم مع شاشة تانية الإيمولشن بيبقى مطالب يرد على نور مش متعمل عشانه، فالفيلم بيطلع باهت ومنقّط والتفاصيل الناعمة بتضيع.\nوده العيب الوحيد اللي بيتعمل في المخزن مش عند الكوچ، وهيفضل يعمل أفلام لحد ما حد يراجع اللي في العلبة." },
        { w: 4, t: "الـ {{double exposure}} هو إن نفس قطعة الفيلم بتتعرض مرتين قبل ما تتحمّض، فصورتين بيتسجلوا فوق بعض ومفيش واحدة فيهم بتتشال بعد كده.\nوبيحصل لما كاسيت مستعمل يتحط تحت مريض تاني، أو مريض يتصوّر مرتين على فيلم واحد، أو فيلم ينسى في الصينية ويعدّي في المكنة تاني.\nواللي بتشوفه مش طمس لكن {{ghost outline}}: كل حرف قوي في الفيلم ليه توأم باهت قاعد بعيد عنه شوية، والتوأمين مش متفقين على مكان الحجاب الحاجز أو حدود القلب.\nولو الصورة التانية فيها صبغة، زي بطن بباريوم، المعدة والقولون بيظهروا مرتين، والقاري اللي مش هيلاحظ التضعيف هيوصف أمعاء مش موجودة.\nوالمراجعة واحدة كل مرة: دوّر على ماركر تاني، أو حرفين تانيين للكوليمشن، أو خطين لقيمة ليها خط واحد." },
        { w: 4, t: "الفيلم المتعرّض زيادة بيبقى غامق، بس المصيبة إن الكونتراست اتدفع للناحية الكثيفة من المنحنى، وهي الحتة اللي الفيلم بيسيب فيها التفريق بين نسيج ونسيج.\nفالنتيجة فيلم العظم فيه لسه باين والأنسجة الناعمة بقت أسود مسطح مخبّي كل حاجة جواه، والفيلم بيبان غني ومتنوع في نظرة سريعة وبيفكك بس لما تحاول تقرا حاجة جوه الجزء الغامق.\nوالعيب مش بيبان زي بعضه في كل حتة، لأن اللي بيدمّره بيعتمد على اللي الشعاع عدّى فيه: في جزء رفيع زي الساعد، وقفتين زيادة بيحرقوا غلاف الأنسجة الناعمة والمسافة المفصلية ويسيبوا القشرة خط مرسوم على خلفية غامقة.\nوالتصحيح {{halve and repeat}}: تنصّف التعريض وتعيد، وتثبّت نفس الكيلوفولت عشان الاختراق والكونتراست ما يتغيروش." },
        { w: 4, t: "الفيلم اللي اتاخد له نص التعريض اللي محتاجه بيطلع والمنصف مش متخرق، فجسم الفقرة قاعد جوه بلوك باهت مفيهوش تفاصيل ترابيق خالص.\nوالفيلم الناقص مش بيتقري بإنك تقوّي النور، لأن المعلومة مش باهتة، هي مش موجودة: الشعاع عمره ما طلّعها من المريض.\nفالحاجة الشريفة الوحيدة إنه يتعاد، والإعادة قرار في الكيلوفولت والميلي أمبير ثانية مع بعض مش في الزمن لوحده.\nوالـ {{overpenetration}} حاجة تانية: كيلوفولت عالي لدرجة إنه عدّى كل حاجة، فالفيلم غامق ومسطح ومستويات الأنسجة الناعمة اتمسحت مع تفاصيل العظم.\nوالفيلم اللي فيه اختراق ناقص بيطلع غسيل باهت والمسافة المفصلية ضايعة، ومفيش واحد فيهم بيتصلح بتغيير الزمن لوحده." },
        { w: 3, t: "الجسم المعتم للأشعة اللي على المريض أو جواه بيقع على الصورة بنفس شكل الأرتيفاكت، وهو أسهل واحد فيهم في المنع.\nالسلاسل والحلق ودبابيس الشعر والعملة في الجيب والسلكة الحديدة والزرار والمفاتيح والموبايل وسماعة الأذن وحشو الأسنان وأسلاك وأقطاب المونيتور كلهم بيطبعوا نفسهم فوق التشريح.\nوفيه حاجات مش بتنفع تتشال، وساعتها الشغل إنك تعرف إنها موجودة مش إنك تشيلها، والقاري لازم يقدر يقول أي ظل فيهم حديد وأي ظل حاجة في المريض.\nوالقاعدة إنك تبص على الفيلم قبل ما يسيب الغرفة وتسأل تاني لو كان فيه حاجة ممكن تتشال، لأن الإعادة بتكلف جرعة والحاجة المنسية بتكلف إجابة." },
        { w: 3, t: "أي حاجة تنام بين البلاطة والمريض أو على البلاطة نفسها بتحجب شوية من الشعاع وبتسيب علامة باهتة مش غامقة، لأن المكان اللي الشعاع ما وصلهوش هو مكان فضل من غير تعريض.\nوالتراب والوبر والرماد وقشرة جلد وشعرة وفتافيت أكل كلهم بيعملوا نفس الحاجة بأحجام مختلفة، والعلامات قافلة فوق العظم والأنسجة الناعمة زي بعض ومش مهتمة بالتشريح، واللامبالاة دي هي الدليل.\nورماد السجاير بيدي كومة نقط بيضا القاري هيحلف إنها حاجة في الرئة.\nوالخدش هو الإشارة المعاكسة في نفس المكان: بيشيل الإيمولشن من الفيلم وبيطبع خط غامق رفيع، فالفيلم ممكن يشيل نقطة تراب بيضا وخدش أسود على بعد سنتيمتر من بعض.\nوالعلامات دي مش بتكبر ولا بتتغير لو أعدت الفيلم بنفس البلاطة." },
        { w: 3, t: "في {{grid cutoff}} نص الفيلم فيه فقرة والجنبين مفيش فيهم غير غسيل غامق، والتغيير من واحد للتاني خط مستقيم مش منحنى ماشي مع الجسم.\nوالدليل إن الفقدان متماثل وماشي على حرف الفيلم.\nوبيحصل لما الشعاع ما يبقاش عمودي على الشبكة، فالشرايح الحديدية بتعترض أشعة كان المفروض تعدّي بينها، وكل ما تبعد عن النص بتزيد اللي بتعترضه.\nوالـ {{focused grid}} شرايحها كلها بتشاور على خط واحد في الفراغ، وده المكان الوحيد اللي مسموح للشعاع يجي منه، فحرّك الأنبوبة عن الخط أو مايلها والشبكة تبدأ تقطع.\nوالـ {{inverted grid}} بتدي نفس الشكل بس متماثل، والفرق بينها وبين المايلة إن المقلوبة بتحافظ على التماثل والمايلة بتكسره ناحية واحدة." },
        { w: 3, t: "الشبكة مجموعة شرايح حديد رفيعة جدًا، ولو الشرايح خشنة كفاية بالنسبة لمستقبل الصورة بتبدأ تكون هي الصورة.\nوالـ {{moire effect}} بيحصل لما نمطين رفيعين قريبين في المسافة يقعوا على بعض ويتضاربوا، فالعين بتشوف نمط تالت مفيش واحد منهم عنده، وعلى الصورة الإشعاعية بيتسمى {{zebra pattern}}.\nومش عيب في المريض ومش عيب في الكيميا، عيب في إنك حطيت شبكتين في الشعاع.\nوالشبكة مش لازمة لطفل صغير لأن الجزء رفيع والتشتت قليل، والشبكة بتستخدم بالعادة مش لأن الفيلم محتاجها، واللي بتدفعه خطوط بتعدّي في التشريح وفيلم قرايته أصعب.\nوالخطوط دي مش بتروح بزيادة التعريض، بتروح بشيل الشبكة." },
        { w: 2, t: "عيلة التداول والتخزين بتتعمل قبل ما الكاسيت يوصل للمريض أو بعد ما الفيلم يسيب إيده: تعشيش النور وتعشيش الإشعاع، والكهربا الاستاتيكية، وعلامات الثنية، وبقايا المثبت، والخدوش.\nوالفرق يستاهل يتحفظ لأن العلاج مختلف: عيب التعريض بيتصلح بتغيير طريقة التعريض، وعيب التداول بيتصلح بتغيير مكان تخزين الفيلم وطريقة شيله وقد إيه بيقعد في الطابور قبل ما يتحمّض.\nوبقايا المثبت أبطأ واحد فيهم: لو المثبت ما اتغسلش صح الثيوكبريتات بتفضل في الإيمولشن وتكمل تفاعل مع الفضة شهور، والفيلم اللي كان مظبوط وهو خارج من المكنة يرجع بني.\nفمش فيلم عجز، فيلم عمره ما اكتمل." },
        { w: 2, t: "الـ {{fog}} كثافة على الفيلم مفيش تشريح عملها، وبيعمل نفس الضرر كل مرة: بيرفع النقطة السودة، فكل حاجة المفروض تبقى سودة تطلع رمادي، والكونتراست اللي فضل بيتصرف على طرحة بدل ما يتصرف على المريض.\nو{{light fog}} أي نور بلون غلط بيوصل الفيلم قبل التحميض، و{{age fog}} نفس النهاية بس ببطء من فيلم عدّى تاريخه أو اتخزن في مكان حر ورطب.\nومفيش واحد فيهم بيبان قبل التحميض، والاتنين هيخلّوا فيلم متظبط ومتعرض صح يتقري كأنه فيلم وحش." },
        { w: 2, t: "{{radiation fog}} هو اللي الفيلم بيجمعه لما يقعد جنب مصدر ما كانش المفروض يقعد جنبه: غرفة أشعة، أو أنبوبة بتتجرب، أو مخزن شيرك في حيطة مع مولد، أو مريض خد نظير مشع وبعدها قعد جنب الكاسيت.\nوبيتصرف على الصورة زي تعشيش النور، والوقاية منه بالمسافة وبمخزن مختار مش مستعار.\nو{{safelight fog}} نسخة الغرفة المظلمة: فلتر بلون غلط، أو شرخ أو خرم إبرة في الفلتر، أو لمبة بقدرة غلط قريبة من الكوبيا لدرجة إن الفيلم بيتعرض وهو مستني.\nوهو التعشيش الوحيد اللي بيبان كتدرّج على دفعة أفلام، لأن اللي جنب اللمبة بياخد أكترهم." },
        { w: 2, t: "تعشيش النور الأحمر مش بيعلن نفسه بعلامة، هو بيشيل السواد من الفيلم فالجزء اللي المفروض يبقى شفاف بيطلع رمادي مسطح، والصورة كلها بتقعد جوه طرحة ما كانتش فيها.\nوالـ {{veil}} هو الرمادي المسطح ده، و{{base density}} هي قد إيه الجزء الشفاف رمادي، والتعشيش بيرفعها.\nوالاختبار إنك تحط فيلمين من نفس الدفعة جنب بعض على النيجاتوسكوب: الجزء المغطى والجزء المكشوف من نفس الفيلم لازم يبقوا نفس السواد، ولو مش نفس السواد فالفرق هو التعشيش.\nوالقسم اللي شاكك في نوره الأحمر بيختبره بشريط فيلم نصه متغطي على الكوبيا، مش برأي.\nوالنور الأحمر اللي بيعشّش بيبوّظ كل فيلم في الغرفة في نفس الوقت، وبيخلّي التعريض الصح يبان ناقص، والرد المعتاد إن التعريض يتزوّد، وده جرعة زيادة لكل مريض عشان يدفع تمن لمبة." },
        { w: 2, t: "لما النور الأبيض يوصل الفيلم، التعشيش مش بييجي في حتة ولا في خط، بييجي في كل حتة في نفس اللحظة وبيقف بس عند الحاجة اللي حجبته.\nوالشكل اللي بيطلع هو ظل اللي كان نايم على الفيلم وقت ما النور جه، وحروفه ناعمة لأن النور جاي من لمبة في أوضة مش من نقطة، والنعومة دي هي الفرق بينه وبين تسريب نور في الكاسيت اللي بيرسم حرف حاد.\nوالفيلم في الحالة دي مش ناقص ومش زيادة، هو خلص، ومفيش إعداد تعريض هيخلّي اللي بعده صح.\nوالـ {{unexposed control}} هو اللي بيحسم: فيلم من نفس العلبة ما اتعرضش خالص وبيتحمّض مع الدفعة، ولو طلع عليه طرحة رمادي يبقى العيب في العلبة أو المخزن مش في المولد." },
        { w: 2, t: "أربع عيوب مختلفة كلها بتنتهي بفيلم فقد سواده، وعلاج كل واحد فيهم في مكان مختلف: لمبة، أو مخزن، أو علبة، أو تلاجة.\nفالمهارة المفيدة مش إنك تعرف التعشيش، المهارة إنك تعرف أي تعشيش.\nوالنور وتعشيش النور الأحمر الاتنين بيغطوا الفيلم بالتساوي، بس الأحمر بيسيب تدرّج على الدفعة لأن الأفلام القريبة من اللمبة بتاخد أكترهم، والتعشيش من باب مفتوح بياخد الكومة كلها مع بعض.\nوتعشيش الإشعاع بيمشي على هندسة اللي حجبه فبيرسم شكل ليه حرف مش طرحة، وتعشيش العمر متساوي وبطيء وهو الوحيد اللي العلبة فيه عليها تاريخ ومحدش بص عليه.\nوالاختبار اللي بينهي الجدل فيلم من نفس العلبة بيتحمّض من غير تعريض." },
        { w: 2, t: "الـ {{static}} تفريغ، والتفريغ ليه شكل: لما سطحين ينفصلوا والشحنة تلاقي طريق تخرج منه، بتعدّي الإيمولشن في مسار متفرّع شكله سرخس أو شجرة، والفيلم بيسجل المسار كخطوط غامقة.\nوبيحصل لما فيلم يتشد من غلافه بسرعة، أو كاسيت يتفتح في أوضة ناشفة، أو مريض يقلع هدومه على موكيت نايلون.\nوالفروع دي بتبان على مسافة القراية كخط كسر أو جسم غريب، والخط المستقيم الواحد اللي بينهم هو العلامة اللي بتفضح الحكاية، لأن الكسر عمره ما بيتفرّع.\nوالعلاج ممل وبره الغرفة المظلمة: رطوبة بين {{40%}} و {{60%}}، وافتح الأفلام ببطء، وما تفتحش كاسيت في تيار هوا." },
        { w: 1, t: "العلامات اللي بتتعمل من الناس وهي بتتاول الفيلم كلها نفس الشكل: منحنى.\nضغط الصوابع الشديد على الصينية بيرسم خدش على الإيمولشن، والفيلم اللي بيتلوى بين صبعين بيسيب هلال مكان ما الإيمولشن اتشقّ، والظفر اللي بيتضغط على ركن بيسيب هلال صغير فاتح.\nوعلامة الظفر بتبان فاتحة لأن الضغط منع الحبيبات ترد، والخدش بيبان غامق لأنه شال الإيمولشن.\nوالاتنين بيتجنبوا بعادة واحدة: امسك الفيلم من حروفه وعمرك ما تمسكه من وشه." },
      ]
    },
    tech1: {
      title: "مقدمة الكورس وأشعة الأسنان: الدواعي والتشريح والمصطلحات",
      kicker: "مراجعة محاضرة 1",
      quiz: 15,
      recall: 8,
      items: [
        { w: 7, t: "الصيغة السنية للدائم: {{32}} سن، {{8}} في كل quadrant مرقمين من 1 لـ8 — incisors {{1 و2}} · canine {{3}} · premolars {{4 و5}} · molars {{6 و7 و8}}. والصيغة تتكتب لكل ربع: فوق يمين 87654321 وفوق شمال 12345678، وتحت يمين 87654321 وتحت شمال 12345678." },
        { w: 4, t: "أسطح السن: facial (buccal) وlingual — وفي الفك العلوي تتسمى palatal — وocclusal وproximal. والـ proximal هو السطح اللي بيلمس السن اللي جنبه، ونقطة التلامس نفسها اسمها contact area." },
        { w: 3, t: "تعريف أشعة الأسنان: إنتاج radiographs للأسنان والأنسجة اللي جنبها عن طريق تعريض الـ image receptor للأشعة السينية. يعني image receptor بيتعرض للـ X-rays، والنتيجة صورة بتوريك السن والعضم حواليه." },
        { w: 3, t: "دواعي أشعة الأسنان: الـ caries والـ periodontal disease والـ periapical pathology · الـ anomalies والإصابات في الأسنان والـ maxilla والـ mandible · الأسنان الغايبة أو الـ unerupted · قياس طول الجذر قبل الـ endodontic therapy · الـ radio-opaque salivary calculi والأجسام الغريبة · التقييم والمتابعة في الـ orthodontics · التقييم قبل الجراحة والالتئام العظمي بعدها." },
        { w: 3, t: "طبقات السن: التاج (crown) فوق اللثة ومغطى بالـ enamel اللي بيحمي الـ dentine اللي تحته، والجذر (root) تحت خط اللثة ومغطى بالـ cementum وبيمسك السن في العضم." },
        { w: 3, t: "مصطلحات الأسنان: mesial ناحية الـ midline على الـ dental arch، وdistal بعيد عنها على نفس القوس، وlabial/buccal ناحية الشفايف أو الخد، وlingual ناحية اللسان." },
        { w: 3, t: "المستوى الإطباقي العلوي: والفم مفتوح بيقع {{4 سم}} تحت خط من الـ tragus لـ ala الأنف وبموازاة الخط ده." },
        { w: 3, t: "المستوى الإطباقي السفلي: والفم مفتوح wide بيقع {{2 سم}} تحت خط من الـ tragus لـ angle of the mouth وبموازاة الخط." },
        { w: 3, t: "الكورس تلات أجزاء: dental radiography (intraoral وextra-oral والـ OPG والـ cephalometry) · skull radiography (عضم الوش والجمجمة والـ sinuses والـ mandible والـ TMJ) · abdominal radiography مع الـ contrast studies وتصنيف المواد الظليلة. والمراجع: Whitley 2005 وClark's Positioning 12th edition وBontrager." },
        { w: 2, t: "أشعة الأسنان بتحدد وجود السن من عدمه، وبتـ localise الضرس الـ unerupted وتقول مكانه فين — وده لوحده indication كامل، مش لازم يكون في مرض ظاهر." },
        { w: 2, t: "الـ pulp هو الطبقة الداخلية الأخيرة (innermost). الترتيب من برّه لجوّه: enamel على التاج ← dentine تحته ← pulp جوّه، والجذر مغطى cementum." },
        { w: 2, t: "الأنسجة الداعمة للسن: الـ gingiva (gum) والـ periodontal ligament والـ alveolar bone والأعصاب والأوعية الدموية والـ lateral canals." },
        { w: 1, t: "الصيغة اللبنية (deciduous): {{20}} سن بس، بحروف من a لـe في كل ربع — incisors a وb · canine c · molars d وe، ومفيش premolars خالص." }
      ]
    },
    tech2: {
      title: "خصائص جهاز الأشعة السينية: الـ kVp والـ collimation والباكيت والمقاسات",
      kicker: "مراجعة محاضرة 2",
      quiz: 16,
      recall: 8,
      items: [
        { w: 5, t: "مقاسات الفيلم: size {{0}} = {{22×35 مم}} للأطفال الصغار والـ anterior periapicals · size {{1}} = {{24×40 مم}} للـ bitewings في الأطفال الصغار والـ anterior projections في الكبار · size {{2}} = {{31×41 مم}} للـ adult bitewings والـ periapicals · size {{4}} = {{57×76 مم}} للـ occlusal views للـ maxilla والـ mandible." },
        { w: 5, t: "الباكيت أربع حاجات: outer plastic wrapper ضد الرطوبة · black paper ضد النور · lead foil مضغوط بيمتص الأشعة اللي عدّت الفيلم فبيقلل الـ scatter والـ fog، وشكله المضغوط بيوريك لو الباكيت اتحط بالعكس · وفيلم واحد الـ emulsion على وشّين. ولما يكون فيلمين، الباكيت بيدّي نسخة إضافية للتأمين أو للتحويل لـ specialist." },
        { w: 3, t: "الـ kVp في أشعة الأسنان {{60-70}} kVp، والرقم ده مقصود: compromise بين جرعة سطح (surface dose) قليلة وتباين (contrast) كافي للأسنان والعضم." },
        { w: 3, t: "الـ rectangular collimation لازم معاها film holder فيه extra-oral aiming arm، لأن الشعاع لازم يتطابق مع الفيلم بالظبط — من غير الذراع تطلع cone-cut." },
        { w: 3, t: "radiolucent = منطقة قليلة الكثافة بتسيب الشعاع يعدي فتبان غامقة (dark) زي الهوا. radiopaque = نسيج كثيف بيمتص الشعاع فبيبان فاتح (light) زي الـ enamel والـ dentine والعضم." },
        { w: 3, t: "خصائص الصورة: visual = density و contrast · geometric = sharpness و magnification و distortion. والـ density هي سواد الصورة الكلي وبتتأثر بالـ kV والـ mA وزمن التعريض." },
        { w: 3, t: "الـ bitewing منظر lateral للفكوك الخلفية بيوريك التيجان والـ alveolar crestal bone للـ premolars والـ molars في الفكين. والـ periapical التاج والجذر والعضم حواليهم. والـ occlusal الفيلم فيه على مستوى الإطباق." },
        { w: 3, t: "الـ extra-oral: dental panoramic (الفكين والـ dentitions الاتنين في فيلم واحد) و oblique lateral للمناطق الكبيرة، والـ cephalometry أفلام standardised وقابلة للتكرار لعضم الوش للـ orthodontics والـ orthognathic والـ implants." },
        { w: 2, t: "اتجاه الباكيت: الـ tube side أبيض سادة وفيه نقطة بارزة (raised dot)، والوش ده بيتبص للسن وللـ tube head، والنقطة ناحية السطح الـ incisal أو الـ occlusal عشان التركيب (mounting) يبقى ثابت." },
        { w: 2, t: "الوش التاني للـ outer plastic wrapper two-toned، والعلامة دي بتقولك أنهي وش مش imaging side." },
        { w: 2, t: "الـ receptors: داخل الفم direct (non-screen) film أو digital، وخارج الفم film-screen أو digital. والـ digital capture نوعين: solid-state و phosphor storage." },
        { w: 2, t: "الـ digital receptor بيعترض الشعاع ويطلع matrix من الـ pixels بقيم رقمية، بدل نمط الكثافة اللي في الفيلم." },
        { w: 2, t: "الفيلم الـ direct (packet) بيتستخدم عشان الـ resolution العالي والتفاصيل الدقيقة (fine detail)." }
      ]
    },
    tech3: {
      title: "أشعة داخل الفم: البايت وينج والـ periapical وزاوية المنصّف",
      kicker: "مراجعة محاضرة 3",
      quiz: 17,
      recall: 8,
      items: [
        { w: 7, t: "تقنية الزاوية المنصّفة (bisecting angle): الباكيت أقرب ما يمكن للسن من غير ما يتني · بعدها بنـ bisect الزاوية بين long axis السن و long axis الفيلم · والشعاع المركزي بيتوجه عمودي (90°) على المنصّف وبيعدي من الـ apex. وبنظرية similar triangles طول الصورة بيطلع = طول السن الحقيقي، مش elongated ولا foreshortened. وهي واحدة من تقنيتين للـ periapical مع الـ paralleling." },
        { w: 7, t: "الـ angulation هي اتجاه الشعاع المركزي في المستوى الأفقي والرأسي، وبتتغير بتحريك الـ PID. الـ horizontal angulation الغلط بتعمل تراكب (overlapping) في التيجان. والـ vertical angulation يا positive والأنبوبة لتحت، يا negative والأنبوبة لفوق." },
        { w: 5, t: "الـ bitewing بيدّي lateral view للفكين الخلفيين: التيجان والـ crestal bone والـ interproximal areas. ودواعيه: الـ caries في الـ premolars والـ molars فوق وتحت، ومتابعة تقدم الـ caries، وتقييم الـ restorations الموجودة، وحالة الـ periodontal." },
        { w: 3, t: "زوايا الـ vertical: العلوي molar {{+25 لـ30}} · premolar {{+35 لـ40}} · canine {{+45 لـ50}} · incisor {{+55 لـ65}}. والسفلي molar {{0}} · premolar {{-5 لـ-10}} · canine وincisor {{-15 لـ-30}}." },
        { w: 3, t: "نقاط الدخول (points of entry) في الفك العلوي: central = قمة المنخار · canine = ala الأنف · premolar = pupil العين · molar = الكسر الخارجي للعين." },
        { w: 3, t: "الباكيت: outer wrap و lead foil و black paper وفيلم أو اتنين، والوش الأبيض ناحية السن والخد. والفيلم الاتنين بيدّي نسخة زيادة للتأمين أو التحويل." },
        { w: 3, t: "تلات طرق لتثبيت فيلم الـ bitewing: bitewing tab · film-holding instrument (bite block فيه slot للفيلم) · beam-alignment instrument فيه bite block و rigid backing وذراع خارج الفم بيحاذي الأنبوبة." },
        { w: 3, t: "دواعي الـ periapical: الـ periodontium · الـ apical pathology · تقييم قبل وبعد جراحة العضم السنخي · بعد الصدمة في الأسنان أو العضم · تحديد مكان السن ووجوده · وأثناء الـ endodontic therapy." },
        { w: 2, t: "أنواع أشعة داخل الفم تلاتة: periapical و bitewing و occlusal." },
        { w: 2, t: "الفيلم مغطى على وشّين بـ emulsion من بلورات silver bromide و iodide في gelatin، وحجم البلورة هو اللي بيحدد سرعة الفيلم (film speed)." },
        { w: 2, t: "العناية بالفيلم: تطلّع الأفلام قبل الإجراء، وتحطها على فوطة نضيفة، ومتسيبش أفلام في الغرفة وقت التعريض." },
        { w: 2, t: "الـ infection control: اللعاب بيلوّث الفيلم، فبتستخدم barriers ومواد حماية." },
        { w: 1, t: "مبادئ الـ bitewing: الفيلم يتوسّط ورا الأسنان المطلوبة، قريب وموازي للأسنان، والشعاع عمودي على الأسنان والفيلم." }
      ]
    },
    tech4: {
      title: "التقنية المتوازية: المبادئ ووضع الفيلم منطقة بمنطقة والمزايا والعيوب",
      kicker: "مراجعة محاضرة 4",
      quiz: 20,
      recall: 8,
      items: [
        { w: 7, t: "مزايا الـ paralleling: الزوايا بتتظبط أوتوماتيك بالـ positioning device فالصورة reproducible بين الزيارات وبين الأطباء · دقة عالية و magnification قليل · الـ zygomatic buttress ظلّه بيقع فوق الـ apices مش فوق الجذور · عضم اللثة (periodontal bone levels) باين كويس · التيجان والـ proximal caries واضحين · الشعاع متمركز فمفيش cone-cut." },
        { w: 5, t: "مبدأ الـ paralleling: الفيلم في حامل موازي لـ long axis السن، والشعاع عمودي (right angles) على السن والفيلم مع بعض، أفقي ورأسي. والحامل بيخلي الفيلم مستوي مش متني، والحامل الطويل بيبعد الجسم عن الفيلم فالـ magnification بيقل." },
        { w: 5, t: "الفيلم والحامل: anterior holder بفيلم {{22×35 مم}} والـ long axis رأسي للـ incisors والـ canines · posterior holder بفيلم {{31×41 مم}} والـ long axis أفقي للـ premolars والـ molars. والوش الأبيض الأملس ناحية الـ tube، والنقطة (dot) ناحية عكس التيجان عشان ما تقعش على apex." },
        { w: 4, t: "الوضع في الفك العلوي: الـ incisors والـ canines الفيلم يرجع لورا كفاية عشان طوله يدخل في قبو الحنك (palatal vault) ويفضل موازي للسن · والـ premolars والـ molars على midline الحنك." },
        { w: 4, t: "الوضع في الفك السفلي: الـ incisors والـ canines على أرضية الفم (floor of mouth) على خط الـ lower canines والـ first premolars · والـ premolars والـ molars في الـ lingual sulcus جنب الأسنان." },
        { w: 3, t: "الـ cotton wool roll ورا الـ bite block بيحافظ على توازي السن والفيلم وبيخلي الحامل أريح للمريض. وبعده rotate للحامل لحد ما الأسنان تلمس البلوك، والمريض يعضّ بهدوء." },
        { w: 3, t: "الـ locator ring بيتحرك لحد ما يلمس وش المريض، وده بيظبط الـ focal spot–film distance الصح؛ ومحاذاة الـ PID مع الحلقة بتظبط الزوايا الرأسية والأفقية وبتوسّط الشعاع." },
        { w: 3, t: "عيب الـ paralleling: مش مريح وبيسبب gagging خصوصًا في المناطق الخلفية، وصعب على اللي خبرته قليلة. والتشريح ساعات بيمنعه — حنك ضحل أو flat palate · الـ apices بتبقى قريبة من حرف الفيلم · منطقة الـ lower third molar صعبة · الكون القصير (short spacer cone) مينفعش بسبب التكبير · والحوامل لازم تتعقم (autoclavable) أو تترمى." },
        { w: 3, t: "عيب تقنية الزاوية المنصّفة: متغيرات كتير بتعمل distortion — زاوية رأسية غلط تعمل foreshortening أو elongation · مش reproducible · عضم اللثة مش باين كويس · ظل الـ zygomatic buttress فوق جذور الأضراس العلوية · وخطر cone-cut خصوصًا مع الـ rectangular collimation." },
        { w: 3, t: "الـ full-mouth survey: مجموعة periapicals بتغطي كل الأسنان. الـ {{20}} فيلم = {{4}} bitewings + {{8}} anterior periapicals + {{8}} posterior periapicals." },
        { w: 2, t: "الـ two-point contact: الفيلم موازي رأسيًا يعني بعيد عن الأسطح اللسانية، والحرف العلوي للفيلم لامس الحنك والـ bite block لامس الأسطح الإطباقية العلوية." },
        { w: 2, t: "الـ XCP instrument بيدّي نفس دقة التثبيت في حالات الـ endodontics." },
        { w: 2, t: "الـ landmarks اللي تتعرف في المسح الكامل: الـ periodontal ligament space · الـ trabecular pattern · الـ pulp canals · الـ median maxillary suture · أرضية الـ maxillary antrum · الـ interdental crestal bone · والـ restorations." },
        { w: 2, t: "التيجان باينة كويس في الـ paralleling، وده اللي بيميّزها في الـ proximal caries." }
      ]
    },
    tech5: {
      title: "تقنية البطن: المساقط والتحضير والبطن الحادة",
      kicker: "مراجعة محاضرة 5",
      quiz: 18,
      recall: 8,
      items: [
        { w: 4, t: "الـ acute abdomen سلسلة أفلام: AP supine abdomen + AP erect abdomen + erect PA chest، والـ left lateral decubitus هو الـ special view. والـ erect و supine للـ GIT، والـ KUB للكلى." },
        { w: 4, t: "صدر واقف (erect PA chest) في سلسلة البطن الحاد: بيستبعد الـ basal pneumonia كسبب لألم أعلى البطن، وهو أحسن مسقط للـ pneumoperitoneum — الهوا الحر تحت الحجاب." },
        { w: 4, t: "الحماية (protection): collimation دقيق · gonadal shielding · تقليل الـ repeats بالتثبيت الصحيح والعوامل الصح · ومراجعة الحمل في الإناث بقاعدة الـ {{10-day rule}}." },
        { w: 3, t: "عوامل التعريض في البطن: medium kVp حوالي {{70-80}} · أقصر زمن تعريض ممكن · mAs كافي للـ density · وتعليمات تنفس واضحة والتعريض في الـ expiration عشان الـ motion." },
        { w: 3, t: "التحضير: الـ KUB الكهربي — عشا خفيف بالليل، laxative، صيام {{6-8}} ساعات، وenema الصبح لو محتاج. أما الـ acute abdomen فحالة طارئة وممنوع يتعمل له أي تحضير." },
        { w: 3, t: "تقنية الـ AP supine: فيلم {{14×17}} بوصة بالطول، الحرف السفلي بيشمل الـ symphysis pubis، الأنبوبة رأسية على {{100 سم}}، والمركز {{1 سم}} تحت الخط الواصل بين الـ iliac crests — وشرائح تانية بتحط المركز على الـ iliac crests عند L4، فاسأل المحاضر." },
        { w: 3, t: "البطن الواقف (erect): المريض واقف {{5 دقايق}} قبل التعريض عشان الغاز يستقر وتتكوّن air-fluid levels · الفيلم مركزه {{2 بوصة}} فوق الـ iliac crests · والشعاع أفقي · وبيوريك الـ air-fluid levels والكتل غير الطبيعية والـ subphrenic air." },
        { w: 3, t: "المساقط: الأساسي في البطن (KUB) هو AP supine، والخاصة PA prone و lateral decubitus (AP) و AP erect و dorsal decubitus (lateral) و lateral." },
        { w: 3, t: "دواعي أشعة البطن: انسداد الأمعاء (bowel obstruction) · الانثقاب (perforation) · بطن حاد من غير تشخيص واضح · تحديد مكان جسم غريب · abdominal aortic aneurysm · والـ calcifications أو تجمعات الغاز غير الطبيعية زي الـ abscess." },
        { w: 3, t: "الـ compression band (immobilisation band) في البطن الكبير بيضغط الأنسجة الرخوة فبيقلل الـ scatter." },
        { w: 2, t: "أقطار الأمعاء الطبيعية: الـ large bowel لحد {{55 مم}} · الـ small bowel لحد {{35 مم}} · والـ caecum ما يتسماش dilated غير لما يعدي {{80 مم}}." },
        { w: 2, t: "الـ AP supine (الأساسي) بيوريك حرف الكبد والكلى والـ psoas muscle والـ transverse processes والـ ala of ilium." },
        { w: 2, t: "الـ ascites = تجمع سائل في الـ peritoneal cavity. السونار بيوري السائل الـ echo-free المتحرك، والـ CT بيوري المرض الأساسي، والصورة العادية (plain AXR) مش مفيدة." },
        { w: 2, t: "الغاز داخل التجويف (intra-luminal) ممكن يكون طبيعي، أما الـ extra-luminal gas فغير طبيعي — بعد جراحة حديثة أو انثقاب أو gallstone ileus أو cholangitis أو abscess. والـ erect chest x-ray أحسن مسقط للـ pneumoperitoneum." }
      ]
    },
    tech6: {
      title: "مساقط البطن والأمراض: الواقف والمنبطح والـ decubitus والـ KUB",
      kicker: "مراجعة محاضرة 6",
      quiz: 14,
      recall: 8,
      items: [
        { w: 5, t: "تقنية الـ AP erect: المريض واقف وظهره للـ vertical Bucky، AP، والدراعات جنب الجسم، والأنبوبة أفقية على {{100 سم}}، والمركز في الـ midline عند الحرف الساحلي السفلي — وسلايد بتحط المركز {{2 بوصة}} فوق الـ iliac crests — والفيلم لازم يشمل الحجاب عشان الـ subphrenic air، والمريض يفضل واقف {{5 دقايق}} قبل التعريض." },
        { w: 4, t: "الـ PA prone: فيلم {{35×43 سم}}، المركز عند مستوى الـ iliac crests (L4)، الحرف السفلي للفيلم عند الـ symphysis pubis، والـ CR عمودي 90°. بيوريك الـ pathology وبيتستخدم scout قبل المواد الظليلة، وأقل تفضيلًا للكلى من الـ AP لأن الـ object-film distance بيزيد فالـ sharpness بتقل." },
        { w: 4, t: "الـ KUB: من فوق الـ upper poles للكلى لحد الـ symphysis pubis، والغرض منه يوريك الحصوات الـ radio-opaque في الكلى أو المرارة ويتأكد من التحضير والوضع وعوامل التعريض قبل الـ contrast زي الـ IVU. التحضير: low-residue diet و laxatives لمدة {{48}} ساعة، وفيلم {{14×17}} بوصة بالطول والأنبوبة رأسية 100 سم." },
        { w: 4, t: "مسقط المثانة (lower KUB): فيلم B size بالطول · supine AP · الحرف السفلي {{5 سم}} تحت الـ symphysis pubis · الأنبوبة مايلة {{15°}} caudal على 100 سم · والمركز {{5 سم}} فوق الحرف العلوي للـ symphysis." },
        { w: 3, t: "الـ decubitus: المريض على جنبه {{5 دقايق}} على الأقل، وبيوري الكتل وتجمعات الهوا والـ air-fluid levels والـ aneurysms. وبيتستخدم للمرضى الضعاف، وبيوري كمان الـ soft-tissue masses والفتق السري وتوسع الأورطى والـ calcifications." },
        { w: 3, t: "مستويات الهوا والسائل الطبيعية في الواقف: المعدة دايمًا فيها مستوى (ما عدا في الـ supine) · الأمعاء الدقيقة ممكن يبان فيها {{2-3}} مستويات · والقولون مفيش فيه مستويات طبيعي." },
        { w: 3, t: "الـ ascites: السونار بيوري سائل echo-free متحرك بيتشكل حسب الأنسجة اللي جنبه، والـ CT بيوري المرض الأساسي، والصورة العادية للبطن مش مفيدة." },
        { w: 3, t: "الـ pneumoperitoneum أحسن مسقط له erect chest x-ray. وأسباب الـ extra-luminal gas: جراحة بطن حديثة · انثقاب عضو مجوّف · gallstone ileus · cholangitis بميكروبات مولّدة للغاز · و abscess." },
        { w: 2, t: "جودة الصورة حاجتين: visibility (density و contrast) و detail (sharpness و distortion)، والـ distortion بينقسم لحجم وشكل." },
        { w: 2, t: "الفرق بين الـ large والـ small bowel في الصورة العادية بيتعرف من علامات الجدار (wall markings)." },
        { w: 2, t: "قاعدة الشعاع: أفقي في كل وضع المريض فيه واقف أو على جنبه، وعمودي في الـ prone والـ lateral recumbent." },
        { w: 1, t: "الأقطار الطبيعية: large bowel {{55 مم}} · small bowel {{35 مم}} · والـ caecum ما يتسماش dilated غير فوق {{80 مم}}." }
      ]
    },
    tech7: {
      title: "مقدمة في قراءة الصور: الكثافات الخمس والكفاية التقنية",
      kicker: "مراجعة محاضرة 7",
      quiz: 10,
      recall: 8,
      items: [
        { w: 5, t: "روتين قراءة أي صورة خمس خطوات: تعرف على المريض · شوف الصورة اتاخدت إمتى · اتأكد إن دي الصور الصح للدراسة (النوع والـ views والطرف والـ contrast) · اعدّي على الكثافات الخمسة · وبعدها احكم إذا كانت الصورة technically adequate." },
        { w: 3, t: "الكثافات الخمسة من الأفتح للأغمق: metal ← bone ← soft tissue (water) ← fat ← gas." },
        { w: 3, t: "الكفاية التقنية (technical adequacy) شيك منفصل على: الـ exposure · الـ development أو الـ display · الـ positioning · الـ contrast الصح · وخلوها من الـ artifacts زي الحركة أو التداخل." },
        { w: 3, t: "الـ modalities: radiography (أفلام عادية) · CT · MRI · ultrasound · و interventional radiology زي الـ angiography." },
        { w: 3, t: "الأشعة العادية (plain radiograph): صورة بشعاع واسع من الـ ionizing radiation، والصورة مرتبطة بكثافة الجسم (density of the subject)، وممكن تستخدم contrast: iodinated أو barium أو هوا كـ negative contrast." },
        { w: 2, t: "في صورة الـ hip والـ abdomen المثال: الهوا في القولون أسود · الدهن في الـ joint capsule أفتح شوية من الهوا · علامة المعدن (R marker) هي أفتح حاجة في الصورة · والـ psoas density بتاعته water." },
        { w: 2, t: "تعريف المريض: راجع الاسم أو الرقم حتى لو الفيلم طلع من الملف الصح، ولو في حاجة باينة غلط راجع تاني (double check)." },
        { w: 2, t: "الصور الصح: نوع الدراسة الصح · الـ views الصح والكاملة · الطرف الصح · والـ contrast لو موجود." },
        { w: 2, t: "في الصور المتسلسلة (serial) راجع التواريخ والأوقات بدقة، والـ colour-keyed stickers بتساعدك." },
        { w: 1, t: "أهداف الكورس: تعرّف الطبيعي في الصور · تحليل الأخطاء الشائعة · تفسير العلامات المرضية لكل جهاز · عرض كل modality · وطريقة تقييم الفيلم." }
      ]
    },
    tech8: {
      title: "تقييم الصورة: الـ visibility والـ sharpness والـ distortion",
      kicker: "مراجعة محاضرة 8",
      quiz: 10,
      recall: 8,
      items: [
        { w: 7, t: "الـ geometric unsharpness: {{Ug = (object-film distance × focal spot size) ÷ object-focus distance}}. وبتزيد لما الـ focal spot يكبر ولما الـ object-film distance يزيد، والـ penumbra حوالين حرف الجسم بتكبر لنفس السبب: البقعة البؤرية الكبيرة والمسافة الكبيرة بيكبروا الظل." },
        { w: 4, t: "الـ size distortion (magnification) بيتحكم فيها الـ object-image distance والـ source-image distance: الجزء القريب من الفيلم بيدّي الحجم الأصح، والـ source-image distance الأطول بيدّي صورة أقرب للحجم الحقيقي. والعلاج: قرّب الجزء من الفيلم، اختار وضع بيقرّب الجسم المهم من الفيلم، وطوّل مسافة الأنبوبة للفيلم." },
        { w: 4, t: "تقييم الصورة بيشمل المعلومة التشريحية والخصائص الفوتوغرافية: visibility = density و contrast · و sharpness = recorded detail و distortion." },
        { w: 3, t: "الـ distortion تعريفه: تغير في شكل التركيب عن شكله الحقيقي، ونوعين — size distortion اللي هي الـ magnification، و shape distortion اللي بتطلع elongated أو foreshortened (بتغير الطول والعرض)." },
        { w: 3, t: "الـ contrast هو الفرق الظاهر بين الكثافات (أسود وأبيض ورمادي)، والـ scale بتبقى short/high = صورة أسود وأبيض بفروق كبيرة، أو long/low = صورة رمادية بفروق قليلة، والمستوى المطلوب بيتغير حسب المنطقة التشريحية." },
        { w: 3, t: "الـ movement unsharpness بتيجي من حركة المريض أو الجهاز أو الفيلم وقت التعريض، وبتتقلل بزمن تعريض قصير مع mA عالي، ومسافة صغيرة بين الجسم والفيلم، وتثبيت المريض (immobilisation)." },
        { w: 3, t: "الـ photographic unsharpness مصدرها الأساسي انتشار الضوء بين بلورات الـ intensifying screen، وبتتقلل بـ fine-grain screens أو non-screen film وملامسة كويسة بين الفيلم والشاشة." },
        { w: 3, t: "الـ recorded detail هو أصغر تفصيل ظاهر في الصورة، وده اللي بيفرّقه عن الـ sharpness والـ distortion." },
        { w: 1, t: "الـ density بتمشي من فاتح (light) لأمثل (optimal) لغامق (dark)." }
      ]
    },
    tech9: {
      title: "الـ artifacts في الصورة: التحضير والتعامل والأمثلة المحلولة",
      kicker: "مراجعة محاضرة 9",
      quiz: 20,
      recall: 8,
      items: [
        { w: 6, t: "الأمثلة المحلولة اللي بتتسأل: خطوط رأسية على فيلم البطن لما الفيلم يقف شوية في الـ crossover بين الـ developer والـ fixer — المنطقة اللي لسه في المطوّر بتفضل تتحمّض · جانب أغمق في فيلم الـ lumbar spine لما الفيلم المحشور يتسحب لورا فجزء منه يفضل مغمور في المطوّر · وعلامات غامقة من فقاعات الفوم في المثبت بتمنع المحلول يوصل للفيلم فالفضة تفضل مكانها." },
        { w: 5, t: "الـ hesitation marks: بتيجي لما الـ processor يقف أو النور يقطع والفيلم جوه الـ developer، فالـ transport roller يفضل لازق في الفيلم ويسيب خطوط density أقل — وفيلم مفصل الورك طلعت عليه خطوط أفقية غامقة من ملامسة الرول." },
        { w: 4, t: "تعريف الـ artifact: كثافة بصرية أو عيب غير مطلوب بيحجب التشريح وممكن يتقري كمرض. والتصنيف تلات مجموعات: processing و exposure و handling." },
        { w: 4, t: "الـ dichroic stain لونين: بني = الفيلم اتحمّض في developer مؤكسد أو hypo retention قديم من سنين تخزين · وأصفر مخضر = silver halide غير محمّض فاضل لأن التثبيت (fixation) كان ناقص." },
        { w: 4, t: "الـ water spots نقط مية لمست فيلم لسه ما اتحمّضش وبتدّي density أعلى. والـ developer spots نقط مطوّر بترفع الكثافة في مكان وقوعها — الاتنين مختلفين وبيتسألوا مع بعض." },
        { w: 4, t: "آثار الضغط قبل التحضير (pre-processing pressure): خدوش من ضغط الصوابع الشديد على الصينية، وعلامات أظافر من كسر (kinking) الفيلم، وعلامات الهلال (crescent/crinkle) من ثني الفيلم قبل ما يتحمّض." },
        { w: 3, t: "الـ guide-shoe marks خطوط بتمشي في اتجاه حركة الفيلم جوه الـ processor، ومصدرها الـ guide shoes نفسها." },
        { w: 3, t: "الـ pi lines خطوط بتتكرر على نفس المسافة بالظبط، والمسافة = محيط الرول، لأن الخدش أو الوساخة على الرول بيسيب علامة مرة كل لفة." },
        { w: 3, t: "الـ wet-pressure sensitization من رول الدخول (entrance roller) وهو مبلول، أو من الفيلم نفسه وهو مبلول، وبتطلع density زيادة عند نقطة التلامس." },
        { w: 3, t: "الـ reticulation شبكة شقوق ناعمة على الـ emulsion كله، سببها اختلاف درجات حرارة المحاليل فالمستحلب يتمدد ويتقلص بشكل غير متساوي ويتشقق." },
        { w: 3, t: "الـ curtain effect: محلول زيادة بينزل على الفيلم، وبيبقى أشهر في الـ manual processing لما الأفلام بتتناول في أحواض بإيد." },
        { w: 3, t: "الـ hyporetention: باقي مثبت في المستحلب على هيئة بودرة بيضا من الغسل الناقص، والفيلم بيصفر (يبقى بني) مع السنين لما الباقي يتحلل." },
        { w: 3, t: "الـ chemical fog = تحميض زيادة (overdevelopment): base plus fog عالي وdensity زيادة على الفيلم كله. والـ streaking = تحميض غير متساوي في شرايط، سببه إن المحلول ما اتقلّبش أو ما اتحركش (failure to agitate or circulate)." },
        { w: 2, t: "شجرة عوامل جودة الصورة: الـ film contrast بيتوقف على نوع الفيلم وعلى التحضير (الكيمياء والحرارة والزمن والتقليب)، والـ scattered radiation بيتوقف على الـ collimation وسُمك الأنسجة والشبكة والـ air gap والضغط والـ kVp، وكمان الـ absorption differences والـ photographic density مع الـ fog (تخزين و safelight وتسريب نور)." },
        { w: 2, t: "قائمة عيوب التحضير بالكامل: emulsion pick-off · gelatin build-up · curtain effect · chemical fog · guide-shoe marks · pi lines · wet-pressure sensitization · dichroic stain." }
      ]
    },
    tech10: {
      title: "تشريح الصدر: الرئة والمنصف والحجاب وقراءة صورة الصدر",
      kicker: "مراجعة محاضرة 10",
      quiz: 23,
      recall: 9,
      items: [
        { w: 6, t: "وظايف الجهاز التنفسي تلاتة: التنفس (breathing) · تبادل الأكسجين وثاني أكسيد الكربون · وإنتاج الكلام. وخد بالك من الفرق: الـ external respiration = تبادل الغازات في الرئة · الـ internal respiration = تبادل الغازات في الخلايا · والـ ventilation = حركة الهوا بس." },
        { w: 6, t: "الـ upper respiratory tract: الأنف وتجويفه والـ pharynx والـ larynx والـ trachea · والـ lower tract: الرئتين والشجرة الشعبية. والـ pharynx تلات أجزاء: nasopharynx ورا تجويف الأنف وبيشيل هوا بس · oropharynx ورا الفم و laryngopharynx ورا الحنجرة، والاتنين بيشيلوا هوا وأكل." },
        { w: 6, t: "الحجاب الحاجز على الصورة: اليمين عادة أعلى من الشمال بـ {{1-1.5 سم}}، والـ costophrenic angles لازم تبقى حادة وحدود الـ hemidiaphragm واضحة بطولها. وعلى الفيلم الجانبي اليمين بيمتد من الجدار الخلفي للجدار الأمامي، والشمال بيقف عند حد القلب الخلفي، وهوا الـ gastric fundus تحت الشمال. والكثافة في المنصف الخلفي بتقل من فوق لتحت، والـ retrosternal airspace كثافته زي الـ retrocardiac." },
        { w: 6, t: "قبل ما تقرا الـ pathology: أخطاء التسمية (labelling) هي الأشهر — راجع اسم المريض وماركر يمين/شمال والـ dextrocardia الحقيقي وهل الفيلم PA ولا AP. والـ penetration صح لما الفقرات تبان بالعافية من ورا القلب؛ لو مش باينة يبقى photons قليلة والفيلم فاتح، ولو غامق زيادة الـ overexposure بيخفي الـ pathology." },
        { w: 5, t: "الرئتين: اليمين {{3}} فصوص والشمال {{2}}. الـ apex تحت الـ clavicle · الـ base قاعدة على الحجاب · السطح الـ costal ناحية الضلوع · والسطح الـ mediastinal ناحية المنصف وفيه الـ hilus اللي منه بتدخل وتخرج التراكيب." },
        { w: 4, t: "الضلوع {{12}} زوج: {{7}} حقيقية و {{3}} كاذبة و {{2}} سائبة، وساعات الطبيعي عنده {{11}} زوج. والـ sternum: الـ manubrium قدام T3 وT4 · الـ sternal angle عند الـ disc بين T4 وT5 · الجسم قدام T5 لـT9 · والـ xiphoid تحت." },
        { w: 3, t: "الـ larynx عند {{C4-C6}} وهو صندوق الصوت وفيه الـ vocal cords والـ glottis، والـ trachea من الحد السفلي للـ cricoid عند {{C6}} للـ carina عند مستوى الـ sternal angle اللي هو {{T5}} — وبترتفع لـT4 في الشهيق وتنزل لـT6 في الزفير." },
        { w: 3, t: "الـ trachea حلقات غضروفية hyaline على شكل C مع عضلات ملساء، وبتنقسم لشعبتين رئيسيتين، والشعب بتتفرع لـ bronchioles وتنتهي في الـ alveoli." },
        { w: 3, t: "الـ pleura: الـ parietal بتبطّن جدار الصدر من برّه والـ visceral بتغطي سطح الرئة، وبينهم الـ pleural space فيه سائل مرطب. (الشريحة مكتوبة بالعكس فخد بالك.)" },
        { w: 3, t: "الحجاب الحاجز عضلة الفصل بين الصدر والبطن وعصبها الـ phrenic nerve. وفي الشهيق بيتقبض ويتسطّح فحجم الصدر يزيد والهوا يدخل، وفي الزفير بيرتخي." },
        { w: 3, t: "كفاية الشهيق: {{6}} ضلوع أمامية أو {{10}} خلفية = adequate. أقل من 6 قدامية يبقى مجهود ضعيف وبيوريك cardiomegaly كاذب ورئة بيضا، وأكتر من 6 يبقى الرئة hyper-expanded." },
        { w: 2, t: "الـ PA أحسن من الـ AP لحجم القلب: في PA الصدر على الكاسيت فالقلب والمنصف قريبين من الفيلم ومش بيتكبّروا؛ وفي AP (مريض في السرير) القلب بيتكبّر فمينفعش تحكم على حجمه." },
        { w: 2, t: "لو الصورة rotated لشمال: النتوء الشوكي (spinous process) بيبقى قريب من الترقوة اليمين، والرئة الشمال تبان أغمق." },
        { w: 2, t: "حجم القلب بالـ cardiothoracic ratio (A/B) ولازم يبقى {{أقل من 0.5}}؛ وأكتر من 0.5 على فيلم كويس بيشير لـ cardiomegaly." },
        { w: 2, t: "الـ hila الاتنين لازم يكونوا مقعّرين (concave) وكثافتهم متقاربة، والشمال عادة أعلى بـ {{1 سم}}، ونقطة تقاطع الـ superior pulmonary vein مع الـ lower lobe artery هي اللي بتعمل التقعر. والـ trachea عادة على يمين الـ midline شوية وبيبان الـ right paratracheal stripe." },
        { w: 2, t: "المنصف تلات أقسام: anterior قدام الـ pericardium والـ trachea · middle · و posterior ورا سطح الـ pericardium." }
      ]
    },
    tech11: {
      title: "تشريح الصدر والتقنية: القفص العظمي والأسطح والحجاب",
      kicker: "مراجعة محاضرة 11",
      quiz: 15,
      recall: 8,
      items: [
        { w: 4, t: "الـ trachea بتبدأ من الحد السفلي للـ cricoid عند {{C6}} وتنتهي عند الـ carina على مستوى الـ sternal angle اللي هو {{T5}}، وبترتفع لـ{{T4}} في الشهيق وتنزل لـ{{T6}} في الزفير." },
        { w: 3, t: "الـ rotation: في فيلم PA متمركز كويس، النهايات الإنسية (medial ends) للترقوتين بتكون على مسافة متساوية من الـ spinous process. ولو فيه دوران، النتوء الشوكي بيبقى قريب من ترقوة واحدة والرئة في ناحية الدوران تبان أغمق — وممكن تقلّد مرض." },
        { w: 3, t: "الضلوع {{12}} زوج: {{7}} حقيقية و{{3}} كاذبة و{{2}} سائبة، وساعات الطبيعي عنده {{11}} زوج. والـ sternum: الـ manubrium قدام T3-T4 · الـ sternal angle مفصل غضروفي ثانوي عند الـ disc بين T4 وT5 · الجسم من T5 لـT9 فيه أربع sternebrae · والـ xiphoid بيفضل غضروفي لسنين في الكبار فمش بيبان في الصور." },
        { w: 3, t: "الـ penetration: صح لما الفقرات الصدرية تبان من ورا القلب. لو مش باينة يبقى الفيلم underpenetrated (photons قليلة)، ولو غامق زيادة يبقى overpenetrated والـ pathology بتقل وضوحًا." },
        { w: 3, t: "كفاية الشهيق: {{6}} ضلوع أمامية كاملة أو {{10}} خلفية. الشهيق الضعيف أو فيلم في الزفير بيعمل نتايج كاذبة: cardiomegaly ظاهري · تغيرات في الـ hila والمنصف · ورئة بيضا من زيادة الكثافة." },
        { w: 3, t: "الرئتين ليها أربع أسطح: costal · mediastinal · apical · diaphragmatic. واليمين {{3}} فصوص والشمال {{2}}." },
        { w: 3, t: "الـ pleura: الـ parietal بتبطّن جدار الصدر من برّه والـ visceral بتغطي الرئة، وبينهم pleural space فيه سائل مرطب." },
        { w: 3, t: "الحجاب الحاجز: الشريحة مقلوبة في الكلام عن الشهيق والزفير — الصح إنه في الشهيق بيتقبض ويتسطّح فحجم الصدر يزيد والهوا يدخل، وفي الزفير بيرتخي." },
        { w: 3, t: "الـ hemidiaphragms: اليمين أعلى من الشمال بـ {{1-1.5 سم}}، والـ costophrenic angles حادة، والحدود واضحة ما عدا الجزء الإنسي من الشمال." },
        { w: 3, t: "تلات أخطاء وضع أساسية: الـ rotation · إن الكتاف ما اتلفتش لقدام ولتحت فالعضلة scapula تفضل فوق حقول الرئة وبتحجبها · ومستوى الـ coronal مش موازي للفيلم فالمريض يميل لورا فالترقوتين تطلع واطية أو يميل لقدام." },
        { w: 2, t: "في الفيلم الجانبي: الـ hemidiaphragm اليمين بيترسم بالكامل، والشمال بيقف عند حد القلب الخلفي، وتحته هوا الـ gastric fundus." },
        { w: 2, t: "كثافة الفيلم الجانبي: بتقل من فوق لتحت في المنصف الخلفي، والـ retrosternal airspace كثافته زي الـ retrocardiac بالظبط." },
        { w: 2, t: "الـ PA بيمنع تكبير القلب (الصدر على الكاسيت)، والـ AP بيكبّر القلب والمنصف فمينفعش تحكم على الحجم." }
      ]
    },
    tech12: {
      title: "مراجعة عامة لصورة الصدر: عوامل التعريض والتقنية وأخطاء الوضع",
      kicker: "مراجعة محاضرة 12",
      quiz: 15,
      recall: 8,
      items: [
        { w: 4, t: "عوامل الـ PA erect chest: {{80 kV}} و {{2.5 mAs}} · الـ focus-film distance {{180 سم}} · فيلم {{35×43 سم}} · والشعاع المركزي أفقي عند {{T6}}." },
        { w: 3, t: "الـ lateral chest: {{85-90 kV}} و {{15 mAs}} على نفس مسافة {{180 سم}} ونفس مقاس الفيلم، والـ CR أفقي عند T6، وممكن يتعمل erect أو supine، وفيه كمان lateral decubitus." },
        { w: 3, t: "الـ {{180 سم}} FFD موجودة مخصوص عشان تمنع تكبير القلب (magnification)، وهي نفسها في الـ PA والـ lateral." },
        { w: 3, t: "الكثافات التلاتة: العضم امتصاصه عالي فبيبان أبيض · الأنسجة الرخوة في النص فتبان رمادي · والهوا امتصاصه قليل فبيبان أسود." },
        { w: 3, t: "الـ penetration: كافي لما الفقرات الصدرية تبان؛ ولو الفيلم underpenetrated مش هتشوفها. والـ overpenetration بيخلي الفيلم غامق زيادة والـ pathology بتقل وضوحًا." },
        { w: 3, t: "فحص الـ rotation: العمود الصدري لازم يبقى في النص بين الـ sternum والترقوتين، والترقوتين مستويين. ولو نهايات الترقوة الإنسية على مسافات غير متساوية من الـ midline يبقى دوران — يعني الـ median sagittal plane مش عمودي 90° على الفيلم." },
        { w: 3, t: "الـ three positioning errors: الـ rotation · عدم لف الكتاف لقدام ولتحت فالعضلة scapula تفضل فوق حقول الرئة · والـ coronal plane مش موازي للفيلم فالمريض يميل لورا (الترقوة تطلع واطية) أو لقدام." },
        { w: 3, t: "الشهيق الكامل: {{10}} ضلوع خلفية و {{6}} أمامية. والفيلم في الزفير أو الشهيق الضعيف بيدّي نتايج كاذبة: cardiomegaly ظاهري وتغيرات في الـ hila والمنصف ورئة بيضا." },
        { w: 2, t: "الـ costophrenic angles لازم تبقى حادة؛ فقدان الحدّة غير طبيعي." },
        { w: 2, t: "التأكد من الجهة: الـ gastric bubble لازم تكون على الشمال." },
        { w: 2, t: "خريطة المسار التنفسي في المحاضرة من فوق لتحت: nasal cavity · oral cavity · pharynx · epiglottis · tongue · larynx · trachea · bronchus · الرئتين · pleura · والحجاب." }
      ]
    },
    tech13: {
      title: "تشريح الجمجمة: الـ 22 عظمة والدروز والخطوط الأساسية",
      kicker: "مراجعة محاضرة 13",
      quiz: 21,
      recall: 8,
      items: [
        { w: 7, t: "الخطوط الأساسية (baselines): الـ orbitomeatal line (OML) من الـ outer canthus لمركز الـ EAM وهي الـ baseline الأصلية · والـ anthropological line (AML) من الحد السفلي للحجاج للحد العلوي للـ EAM، وبتختلف عن الـ OML بـ {{10-15°}} — والفرق الصغير ده هو الفرق بين وضع صح ووضع غلط · والـ interpupillary line بتوصل مراكز الحجاج وعمودية 90° على الـ median sagittal plane." },
        { w: 6, t: "خمس أخطاء شائعة في وضع الجمجمة: rotation · tilt · flexion زيادة · extension زيادة · وزاوية الـ central ray غلط. والـ rotation معناها الـ median sagittal plane مش موازي للفيلم، والـ tilt معناه الـ interpupillary line مش 90° عليه — وده مكتوب للفيلم الجانبي؛ في الـ PA والـ AP الـ MSP عمودي على الفيلم فالـ rotation بيتقاس بطريقة تانية، فاسأل المحاضر." },
        { w: 5, t: "الـ sphenoid عظمة بشكل الفراشة (butterfly أو bat) ليها body واتنين greater wings واتنين lesser wings وpterygoid processes = ست أجزاء، وبتلامس كل السبع عظام القحفية التانية وخمس عظام وجهية." },
        { w: 5, t: "الـ maxilla هي الـ moustache bone: شايلة الأسنان العلوية وبتكوّن أرضية الأنف، وبتلامس الـ frontal والـ ethmoid وسبع عظام وجهية. والـ mandible: جسم واتنين rami و alveolar process و condyle و coronoid process." },
        { w: 4, t: "الجمجمة {{22}} عظمة: {{8}} قحفية و {{14}} وجهية، وبتقف على أعلى العمود الفقري، ووظيفتها حماية المخ ودعم الوش. والـ 8 القحفية تنقسم لـ calvarium (سقف: frontal + parietal يمين وشمال + occipital) وأرضية (temporal يمين وشمال + sphenoid + ethmoid)." },
        { w: 4, t: "الدروز (sutures) أربعة: coronal · sagittal · lambdoid · squamosal." },
        { w: 4, t: "الـ ethmoid عظمة مكعبة spongy خفيفة، بين الحجاجين في أعلى الأنف، وبتشارك في تكوين تجويف العين وبتدعم الأنف والحجاج، وبتلامس عظمتين قحفيتين و{{11}} عظمة وجهية." },
        { w: 4, t: "الـ occipital: فيه الـ foramen magnum في مؤخرة القحف، والـ medulla oblongata بتعدي منه عشان تتصل بالـ spinal cord، وبتلامس ست عظام: الجداريتين والصدغيتين والوتدي والـ atlas." },
        { w: 4, t: "العظام الوجهية الصغيرة: الـ lacrimal هي أصغر عظمة وجهية وبتقع في الجدار الإنسي للحجاج · والـ vomer عظمة رقيقة quadrilateral في قاعدة تجويف الأنف وبتلامس الـ sphenoid والـ ethmoid والحنكيين والفكيين العلويين." },
        { w: 4, t: "الـ frontal بيكوّن الجبهة: squama frontalis رأسية و pars orbitalis أفقية، وبيلامس أربع عظام قحفية (الجداريتين والوتدي والغربالي). والـ inferior nasal conchae عظام turbinate spongy مزدوجة ووظيفتها الأساسية ترشيح الهوا." },
        { w: 2, t: "الـ parietal بيكوّن السقف والجوانب، ليه أربع حدود وأربع زوايا، وكل واحدة بتلامس خمس عظام قحفية: frontal و occipital و temporal و sphenoid والجدارية المقابلة." },
        { w: 2, t: "الـ temporal أربع أجزاء: squama و mastoid و petrous و tympanic، وبتلامس تلات عظام قحفية وعظمتين وجهيتين." },
        { w: 2, t: "الـ palatine: الحنكيان بيكوّنوا مؤخرة تجويف الأنف وسقف الفم وأرضية الحجاج، وكل واحد بيلامس ست عظام تانية." },
        { w: 2, t: "المعالم السطحية المهمة: الـ vertex · الـ external occipital protuberance (EOP) · الـ external auditory meatus (EAM) · الـ outer canthus · الـ infra-orbital point · الـ nasion · والـ glabella." },
        { w: 2, t: "المستويات التلاتة: الـ median sagittal بيقسم الجمجمة لنصين متماثلين · الـ anthropological بيقسمها لنص علوي ونص سفلي · والـ auricular بيقسمها لقدام وورا." }
      ]
    },
    tech14: {
      title: "وضع الجمجمة 1: الجانبي والـ Towne والـ SMV ومجموعات الوش",
      kicker: "مراجعة محاضرة 14",
      quiz: 24,
      recall: 8,
      items: [
        { w: 7, t: "سلسلة إصابات الجمجمة (trauma series): 0° fronto-occipital · 20° fronto-occipital بشعاع رأسي مايل {{20°}} cranial والمركز على الـ glabella · وفيلم جانبي بشعاع أفقي، ومركزه {{2 سم}} قدام و{{2 سم}} فوق الـ EAM في نص المسافة بين الـ glabella والـ occipital protuberance." },
        { w: 7, t: "الـ SMV (submentovertex): المريض مستلقي أو واقف، الذقن مرفوع والرقبة ممدودة (hyperextended) لحد ما الـ infra-orbitomeatal line يبقى موازي للفيلم · الشعاع عمودي على الـ IOML وبيعدي من الـ sella turcica، {{3/4 بوصة}} قدام الـ EAM · والـ centre point في نص المسافة بين زوايا الفك · فيلم {{10×12}} بالطول. ممنوع في الحوادث لأنه محتاج مد رقبة كامل." },
        { w: 5, t: "الفيلم الجانبي للجمجمة: الـ MSP موازي للـ image receptor والـ interpupillary line عمودي عليه، المريض semiprone في وضع Sims (مستلقي أو واقف)، والراس lateral حقيقي والجهة المطلوبة ناحية الفيلم · فيلم {{10×12}} بالعرض · والمركز {{2 بوصة}} فوق الـ EAM. والتقييم: القحف كله من غير tilt ولا rotation · الـ orbital roofs والـ EAMs والـ TMJs متراكبين · الـ sella turcica في profile · ومفيش تراكب للـ cervical spine من الفك." },
        { w: 5, t: "الـ sella turcica: الأفلام الأساسية هي الـ lateral مع الـ Towne {{30°}} fronto-occipital. والـ {{37°}} caudad بتوري الـ dorsum sellae والـ posterior clinoids، والـ {{30°}} caudad بتوري الـ anterior clinoids." },
        { w: 5, t: "الـ AP axial Towne: {{85 kV}} و {{40 mAs}} و {{100 سم}} FFD و fine focus مع grid وregular screen · الـ MSP عمودي على الباكي · الذقن مطبق لحد ما الـ OML يبقى {{90°}} على الفيلم · والشعاع {{30°}} caudad داخل على {{2.5 بوصة}} فوق الـ glabella." },
        { w: 5, t: "الـ Towne بيوري الـ occipital bone والأهرام الصخرية والـ foramen magnum، والـ dorsum sellae والـ posterior clinoids بيتعرضوا جوه الـ foramen magnum. وعلامة عدم الدوران: مسافات متساوية من حرف الجمجمة لـ margin الثقبة العظمى، والأهرام متماثلة." },
        { w: 4, t: "عظام الأنف: الـ tangential superoinferior للكسور — الـ glabelloalveolar line عمودي 90° على الكاسيت والمركز على الـ nasion · والفيلم الجانبي للأنف بشعاع عمودي ومركزه {{نص بوصة}} تحت الـ nasion." },
        { w: 3, t: "في الحوادث الجانبية بنستخدم شعاع أفقي عشان يوري air-fluid levels في الـ sphenoid sinus، وده علامة كسر في قاعدة الجمجمة مع نزيف داخلي." },
        { w: 3, t: "تقييم الـ SMV وأخطاؤه: مسافة متساوية من حرف الجمجمة للـ condyles في الناحيتين، والـ mental protuberance متراكب على العظم الجبهي، والـ condyles قدام الأهرام الصخرية. والخطأ المتوقع: under-extension للذقن فالفك مش فوق الجبهي، أو tilt." },
        { w: 2, t: "الـ AP مش منصوح بيه في الجمجمة لأنه بيدّي العينين جرعة حوالي {{200}} مرة جرعة وضع الـ PA." },
        { w: 2, t: "الـ Waters: الـ OML بيعمل {{37°}} مع الكاسيت والأهرام الصخرية بتقع تحت الـ maxillary sinus، وبيوري الحجاج والـ zygoma والـ maxilla." },
        { w: 2, t: "الـ open mouth Waters: الـ mentomeatal line عمودي والـ OML على 37° والفم مفتوح، وبيوري الـ sphenoid sinus." },
        { w: 2, t: "الـ Stenvers: الـ IOML عمودي، والراس ملفوفة {{45°}} والجهة المطلوبة لتحت ومتمركزة، وبيوري الـ petromastoid posterior profile." },
        { w: 2, t: "الـ Rhese (parietoorbital) هو المسقط الأساسي للـ optic foramen، والـ Waters بيوريه كمان." },
        { w: 2, t: "الجيوب الجانبي: المركز في نص المسافة بين الـ outer canthus والـ EAM (أو {{2 سم}} ورا الـ outer canthus)، وبيوري الـ sphenoid sinuses أحسن من غيرها، والـ frontal والـ ethmoid والـ maxillary متراكبين." },
        { w: 2, t: "الـ TMJ: الأفلام الخاصة axiolateral {{15°}} oblique (Law) و axiolateral (Schuller)، والأساسي AP axial modified Towne." }
      ]
    },
    tech15: {
      title: "الجيوب الأنفية والعظم الصدغي: التشريح والمساقط",
      kicker: "مراجعة محاضرة 15",
      quiz: 10,
      recall: 8,
      items: [
        { w: 5, t: "العظم الصدغي (temporal bone): الـ modified Towne بيوري الأهرام الصخرية الاتنين والـ internal acoustic canals — الـ OML عمودي على الفيلم والشعاع {{30°}} caudad والمركز {{بوصة}} فوق الـ glabella. والـ Stenvers: الراس ملفوفة {{45°}} والجهة المطلوبة لتحت والشعاع {{12°}} cephalad، وبيوري الأهرام في profile والـ bony labyrinth والـ tympanic cavity والـ internal auditory canal وخلايا الـ mastoid. والـ modified Law على {{75 kV}} و {{25 mAs}}: الوش ملفوف 15° ناحية الباكي والأذن ملزوقة لقدام، والشعاع 15° caudad بيخرج عند طرف الـ mastoid في الجهة السفلية." },
        { w: 3, t: "الجيوب الأنفية أربع أزواج حوالين تجويف الأنف: maxillary · frontal · ethmoidal · sphenoidal." },
        { w: 3, t: "الـ sphenoid sinus في جسم العظمة الوتدية تحت الـ sella turcica عند ملتقى الحفرة القحفية الأمامية والوسطى، والـ pneumatisation بتبدأ حوالي السنة {{الرابعة}} وتكتمل عند {{17}}، وممكن تكون غير متماثلة." },
        { w: 3, t: "الفيلم الجانبي للجيوب: بيوري الـ sphenoid sinuses، والـ frontal والـ ethmoid والـ maxillary متراكبين، مع الـ sella turcica والحجاجين المتراكبين. والمركز على الـ zygoma في نص المسافة بين الـ outer canthus والـ EAM (أو 2 سم ورا الـ outer canthus)، والمريض واقف وشعاع أفقي عشان الـ air-fluid levels." },
        { w: 3, t: "الـ Waters (parietocanthial): بيوري الـ maxillary والـ frontal والـ ethmoid والـ nasal fossae. الرقبة ممدودة والذقن على الترابيزة لحد ما الـ mentomeatal line يبقى عمودي، فالـ OML بيعمل {{37°}} مع الباكي، والشعاع بيخرج عند الـ acanthion." },
        { w: 3, t: "الـ open mouth Waters: نفس الوضع بس الفك بينزل من غير ما الراس تتحرك، وبيوري كمان الـ sphenoid sinuses، والمركز في نص المسافة بين الحدود السفلية للحجاجين." },
        { w: 2, t: "الـ maxillary sinus (antrum of Highmore) تحت الخد، وهو أكبر جيب، شكله هرمي وسعته حوالي {{30 مل}}." },
        { w: 2, t: "الـ frontal sinus هو الأكتر تنوعًا وفريد لكل شخص، وشكله L تقريبًا، ومش موجود في حوالي {{5%}} من الناس." },
        { w: 2, t: "الـ ethmoid في قاعدة الجمجمة الأمامية، مكوّن من خلايا هوا كتير مقسمة لمجموعات أمامية ووسطى وخلفية، وفيه شوية خلايا موجودة من الولادة، وهو أشهر مكان للعدوى في الأطفال." },
        { w: 2, t: "الـ Caldwell (PA axial): بيوري الـ frontal والـ ethmoid الأمامي — الأنف والجبهة على الترابيزة، والفيلم مايل 15° لورا، والـ OML عمودي على الفيلم، والشعاع بيخرج عند الـ nasion. والـ SMV للجيوب: الذقن مرفوع لحد ما الـ IOML يبقى موازي للفيلم والشعاع عمودي عليه، والمركز في نص المسافة بين زوايا الفك." }
      ]
    },
    tech16: {
      title: "وضع الجمجمة 2: العظام والخطوط الأساسية والأوضاع الخمسة",
      kicker: "مراجعة محاضرة 16",
      quiz: 18,
      recall: 8,
      items: [
        { w: 9, t: "الـ PA skull: الجبهة والأنف على الـ receptor، الـ MSP عمودي عليه، والذقن مطبق لحد ما الـ OML يبقى {{90°}}، والشعاع عمودي وبيخرج عند الـ nasion، وفيلم {{24×30 سم}} بالطول. والتقييم: القحف كله داخل، ومسافات متساوية من حرف الجمجمة لحرف الحجاج في الناحيتين، والأهرام الصخرية ماليا الحجاج (petrous pyramids fill the orbits)." },
        { w: 7, t: "الخطوط الأساسية التلاتة: الـ anthropological (Reid's base line) من الحد تحت الحجاجي للحد العلوي للـ EAM · الـ orbito-meatal من الـ nasion عبر الـ outer canthus لمركز الـ EAM · والـ interpupillary بين البؤبؤين وعمودي على الـ mid-sagittal plane." },
        { w: 5, t: "الأخطاء التلاتة وأسماؤها: الـ rotation هو «no position» لأن الـ mid-sagittal plane ما بقاش موازي للفيلم · الـ flexion والـ extension هو «yes position» · والـ tilt هو «maybe position» لأن الـ interpupillary line بتبعد عن الـ 90° على الفيلم." },
        { w: 5, t: "الأوضاع الخمسة الأساسية للجمجمة: PA على {{0°}} · PA axial Caldwell · lateral · AP axial Towne على {{30°}} · و submentovertex — كلهم على {{40 بوصة}} SID و {{10×12 بوصة}} receptor." },
        { w: 5, t: "الـ Caldwell: نفس وضع الـ PA بس الشعاع مايل {{12-15°}} caudad (خد 15° زي باقي الشرائح) وبيخرج برضه عند الـ nasion، فالأهرام الصخرية بتنزل للتلت السفلي من الحجاج وبتفضّي الجزء العلوي." },
        { w: 4, t: "عوامل التعريض للجمجمة: {{75-85 kVp}} · small focus · زمن قصير · mA عالي · grid {{40}} خط/بوصة · collimation ضيق. وفي وضع الـ AP بنحط contact shield على الرقبة والصدر عشان الـ thyroid وصدر الستات." },
        { w: 4, t: "عظام القحف {{8}}: frontal · parietal يمين وشمال · occipital · ethmoid · sphenoid · temporal يمين وشمال. والـ calvarium أربعة: frontal والجداريتين والـ occipital." },
        { w: 3, t: "عظام الوش {{14}}: maxillae اتنين · nasal اتنين · lacrimal اتنين · zygoma اتنين · palatine اتنين · inferior conchae اتنين · vomer واحد · و mandible واحد." },
        { w: 3, t: "أرضية القحف أربع عظام: ethmoid و sphenoid والـ temporal يمين وشمال." },
        { w: 2, t: "الوقوف (erect sitting) مفضل في الجمجمة عشان يمنع الـ air-fluid levels الكاذبة في تجاويف القحف والجيوب، ومعاه تثبيت المريض وراحته." },
        { w: 2, t: "الـ Towne: إسقاط AP axial (fronto-occipital) بزاوية {{30°}} caudad." },
        { w: 1, t: "وظيفة المجموعتين: عظام القحف بتكوّن القبة وحوض العين، وعظام الوش بتدي الشكل والدعم للوجه وبتحمي الأطراف العلوية للجهاز التنفسي والهضمي." }
      ]
    },
    tech17: {
      title: "تشريح العمود الفقري: الفقرات والانحناءات والأطلس والمحور",
      kicker: "مراجعة محاضرة 17",
      quiz: 13,
      recall: 8,
      items: [
        { w: 5, t: "العمود الفقري في المتوسط {{26}} فقرة منفصلة في خمس أقسام: {{7}} عنقية · {{12}} صدرية · {{5}} قطنية · الـ sacrum (5 ملتحمة) · والـ coccyx (3-5 ملتحمة)." },
        { w: 5, t: "الفقرة النموذجية أجزاؤها ست مجموعات: جسم واحد (body) كبير قدامي بيشيل الوزن · اتنين pedicles واتنين laminae بيكوّنوا القوس الفقري حوالين الـ vertebral foramen · اتنين transverse processes عند ملتقى الـ pedicle بالـ lamina · spinous process واحد ورا بيتلمس بالإيد · وأربع articular processes (اتنين فوق واتنين تحت) بتكوّن الـ zygapophyseal joints. وكلمة pedicle معناها «قدم صغيرة»." },
        { w: 4, t: "الـ intervertebral disc: الـ annulus fibrosus ليفي من برّه والـ nucleus pulposus طري من جوّه. ولما النواة تبرز (herniation) من خلال الـ annulus وتضغط على النخاع أو جذر العصب، بتدّي ألم شديد وتنميل بينزل في الطرف." },
        { w: 4, t: "الانحناءات غير الطبيعية: lordosis = تقعر قدامي زيادة في القطني (بيتربط بالحمل والبدانة والكساح والدرن الفقاري) · kyphosis = تحدب خلفي زيادة في الصدري · scoliosis = انحناء جانبي زيادة، وأسوأ شكل ليه لما يبقى S-shaped لأنه بيشوّه الصدر كله." },
        { w: 4, t: "الـ atlas (C1): من غير جسم خالص، قوسين أمامي وخلفي والـ posterior tubercle بقيّة الـ spinous process، وكتل جانبية كبيرة بوجيهات بتفصل مع الـ occipital condyles، وفيه transverse foramina." },
        { w: 3, t: "النخاع الشوكي بيبدأ من الـ medulla oblongata وبيعدي من الـ foramen magnum وينزل لحد الحد السفلي لـ {{L1}} وينتهي مدبب في الـ conus medullaris." },
        { w: 3, t: "الانحناءات الأولية (primary): الصدري والعجزي، محدبة لورا (kyphotic) وموجودة من الولادة. والثانوية: العنقي بيتكوّن لما الطفل يرفع راسه ويقعد، والقطني لما يمشي." },
        { w: 3, t: "الـ axis (C2) شايل الـ dens (odontoid process) اللي بيعمل كمحور لدوران الراس بين C1 وC2، وإصابة whiplash ممكن تكسر الـ dens وتأذي النخاع." },
        { w: 3, t: "C7 هو الـ vertebra prominens: الـ spinous process بتاعه طويل وبيتحسّ بالإيد، وبيعمل علامة لتحديد الفقرات العنقية والصدرية العليا ومركز الرئتين." },
        { w: 2, t: "بين كل زوج فقرات {{2}} intervertebral foramina، واحدة على كل ناحية، وكل واحدة بيعدي فيها عصب شوكي وأوعيته." },
        { w: 2, t: "الصدري {{12}} وكلهم عليهم facets لمفاصل الضلوع، وبيكبروا من فوق لتحت (T1-T4 صغيرة، T5-T8 نموذجية، T9-T12 شبه القطني). والقطني {{5}} بجسم ضخم block-like و spinous processes قصيرة hatchet-shape وهو الأقوى." }
      ]
    },
    tech18: {
      title: "تقنيات العمود 1: العنقي والمعالم والوضعيات",
      kicker: "مراجعة محاضرة 18",
      quiz: 19,
      recall: 8,
      items: [
        { w: 7, t: "جدول المعالم والمستويات: mastoid process عند C1 · thyroid cartilage عند C5 (وهو الـ centre point لكل الأوضاع العنقية) · vertebra prominens عند C7 · suprasternal notch عند T2-T3 · sternal angle عند T4-T5 · الناحية السفلية من لوح الكتف عند T7 · xiphoid عند T9-T10 · الحد الساحلي السفلي عند L2-L3 · iliac crest عند L4-L5 · ASIS عند S1-S2 · والـ symphysis pubis 2.5 سم تحت نهاية الـ coccyx." },
        { w: 4, t: "AP open mouth لـ C1 و C2: المريض مستلقي أو واقف، الـ MSP في النص، والخط من الحد السفلي للقواطع لطرف الـ mastoid عمودي على الترابيزة، والفم مفتوح wide من غير دوران · {{75 kV}} و {{15 mAs}} و {{100 سم}} · الشعاع عمودي من الفم المفتوح. بيوري الـ dens وجسم C2 والكتل الجانبية لـ C1 والمفاصل الـ zygapophyseal بين C1 وC2." },
        { w: 4, t: "AP cervical من C3 لـC7: مستلقي أو واقف، مستوى الإطباق عمودي على الترابيزة والفك موازي للشعاع · {{75 kV}} و {{10 mAs}} · الشعاع {{15-20°}} cephalad على C4-C5. الفيلم لازم يوري أجسام C3 لـC7 بمسافات pedicles متساوية وdisc spaces مفتوحة." },
        { w: 4, t: "الـ swimmer lateral: الدراع القريبة من الفيلم مرفوعة والساعد على الراس، والتانية منزلقة لقدام شوية عشان راس العضد تبقى قدام الفقرات، والصدر والراس lateral حقيقي · {{85-90 kV}} و {{60 mAs}} و {{180 سم}} · الشعاع عمودي على {{T1}}، بوصة فوق الثلمة الوداجية. بيوري الوصل العنقي الصدري C7-T4 اللي بيتشاف بصعوبة في الجانبي العادي." },
        { w: 4, t: "الجانبي العنقي في الرضوض: أول قاعدة متحركش الراس ولا الرقبة — المريض زي ما هو والكاسيت والأنبوبة هما اللي يتظبطوا. الكاسيت واقف على الكتف وأعلى حرفه بوصتين فوق الـ EAM، والتعريض على شهيق كامل، و{{75 kV}} و {{40 mAs}} على {{150-180 سم}}، والـ FFD بيزيد لـ {{60-72 بوصة}} عشان يقلل التكبير." },
        { w: 4, t: "الجانبي العنقي: erect، الـ MSP على نص الباكي، الكاسيت {{بوصة}} فوق الـ EAM عشان C1 تدخل، الكتاف مشدودة لتحت عشان الفقرات السفلية ما تختفيش ورا الكتف، والذقن لقدام، والتعريض على full expiration · الشعاع عمودي على C4." },
        { w: 4, t: "الـ obliques العنقية: دوران {{45°}} للجسم والراس والذقن ممدود، {{75 kV}} و {{25 mAs}}، والمركز على C4. والدوران 45° بيفتح ناحية من الـ intervertebral foramina ويقفل التانية، وعشان كده بناخد الاتنين." },
        { w: 3, t: "الثني والبسط الزائد (hyper flexion و extension): جانبي erect مرتين — الذقن على الصدر للثني، والذقن لفوق والراس لورا للبسط، بنفس عوامل الجانبي الروتيني. في الثني المسافات بين الـ spinous processes بتوسع، وفي البسط بتقفل، وبنقرا كمان أي slip بين الفقرات." },
        { w: 3, t: "الأوضاع الروتينية العنقية أربعة: AP open mouth · AP من C3 لـC7 · lateral · obliques — وفيه تلات خاصة: swimmer · horizontal beam lateral · flexion و extension." },
        { w: 2, t: "الحمل contraindication بس مش بيلغي الفحص: برّر الفحص، ادرع، قلّل عدد الأوضاع، وخلي البطن برّه الشعاع. والـ MRI أدق بس مش متاح دايمًا." },
        { w: 2, t: "الدواعي: خلقي (scoliosis و kyphosis و lordosis و spina bifida) · كسور (compression و odontoid) · وأمراض زي cervical spondylosis و Scheuermann's disease و Paget's." },
        { w: 2, t: "كل الأوضاع العنقية محتاجة collimation ضيق." },
        { w: 2, t: "عوامل الجانبي العنقي: {{75 kV}} و {{28 mAs}} و {{180 سم}}، وبيوري أجسام C1 لـC7 والـ disc spaces والـ articular pillars والـ spinous processes والـ zygapophyseal joints." },
        { w: 2, t: "الـ anterior (PA) oblique بشعاع {{15-20°}} caudad وبيوري الـ foramina والـ pedicles الأقرب للفيلم · والـ posterior (AP) oblique بشعاع {{15-20°}} cephalad وبيوري الأبعد عن الفيلم." }
      ]
    },
    tech19: {
      title: "تقنيات العمود 2: الصدري والقطني والعجز والعصعص",
      kicker: "مراجعة محاضرة 19",
      quiz: 23,
      recall: 8,
      items: [
        { w: 4, t: "AP thoracic: {{80 kV}} و {{20 mAs}} و {{100 سم}}، مستلقي، والراس عند الـ anode end عشان الـ heel effect يوحّد الكثافة من T1 لـT12، والورك والركب مثنية عشان تقلل الـ kyphosis وتفتح الـ disc spaces · الشعاع عمودي والمركز في النص عند {{T7}}، {{3-4 بوصة}} تحت الثلمة الوداجية." },
        { w: 4, t: "AP lumbar: {{80-90 kV}} و {{25 mAs}}، مستلقي والركب والورك مثنية عشان تقلل الـ lordosis وتفتح الـ disc spaces، والراس عند الـ anode end، والمركز عند مستوى الـ iliac crest. والفيلم بيشمل الـ sacroiliac joints والجزء العلوي من الـ sacrum." },
        { w: 4, t: "PA erect للـ scoliosis: واقف والوزن على الرجلين، أكبر فيلم والعمود كله في صورة واحدة، الحرف السفلي {{بوصة}} تحت الـ iliac crest، الشعاع عمودي على نص الكاسيت، والتعريض على شهيق ممسوك. والفيلم لازم يبقى واقف لأن الانحناء بيتصحح جزئيًا لما المريض ينام فالقياس على الـ supine بيقلل التشوه." },
        { w: 4, t: "AP axial sacrum: الشعاع {{15°}} cephalic والمركز في نص المسافة بين الـ symphysis pubis والـ ASIS، فبيطلع sacrum من غير foreshortening (الـ sacrum مايل لورا فالزاوية دي بتصلّحه). وأشهر خطأ في الفيلم ده هو دوران الحوض (pelvic rotation) — بيبان في عدم تساوي الـ sacroiliac joints والـ sacrum ملتوي." },
        { w: 4, t: "الـ oblique lumbar: دوران {{45°}}، و{{50°}} أحسن لـ zygapophyseal joint بتاع L1-L2 و{{30°}} أحسن لـ L5-S1." },
        { w: 3, t: "الجانبي الصدري: {{85-90 kV}} و {{50 mAs}}، left lateral recumbent والوسط مدعوم فالـ MSP موازي للفيلم، والتعريض على شهيق عشان الحجاب ينزل، والشعاع عمودي عند T7. الفقرات العليا T1 وT2 وساعات T3 مش بتتشاف كويس — وعشان كده في وضع الـ swimmer." },
        { w: 3, t: "الـ oblique thoracic: دوران {{20°}} من الجانبي (يعني 70° على الترابيزة)، الشعاع عمودي على الـ axilla عند T7، وبيوري الـ zygapophyseal joints — الـ anterior بيوري الأقرب للفيلم والـ posterior الأبعد." },
        { w: 3, t: "الجانبي القطني: {{85-90 kV}} و {{40 mAs}}، left lateral recumbent والوسط مدعوم، تعريض على شهيق، والمركز عند الـ iliac crest. وبيوري الـ intervertebral foramina من L1 لـL4 ووصل L5-S1، واللي مبيتشافش في الـ AP هو ارتفاع disc الـ L5-S1 لأن آخر ديسك مايل." },
        { w: 3, t: "AP axial coccyx: نفس وضع الـ sacrum بس الشعاع {{10°}} caudad والمركز {{2 بوصة}} فوق الـ symphysis pubis عشان الـ coccyx يبان من غير تراكب مع الـ symphysis." },
        { w: 3, t: "الجانبي للـ sacrum والـ coccyx: {{90 kV}} و {{50 mAs}}، lateral recumbent والركب مثنية ودعم تحت الوسط، حوض lateral حقيقي، والشعاع عمودي {{4 بوصة}} ورا الـ ASIS." },
        { w: 3, t: "AP axial L5-S1: {{30°}} cephalad في الرجال و{{35°}} في الستات بسبب زاوية الحوض، والمركز عند مستوى الـ ASIS. والجانبي بتاع L5-S1 عمودي أو {{5-10°}} caudad، {{4 سم}} تحت الـ iliac crest و{{5 سم}} ورا الـ ASIS." },
        { w: 2, t: "الغلطة الكلاسيكية: الـ sacrum بياخد {{15°}} cephalic والـ coccyx {{10°}} caudad — وقلبهم في بعض هو أشهر لبس." },
        { w: 2, t: "جدول المستويات: mastoid C1 · thyroid cartilage C5 · vertebra prominens C7 · suprasternal notch T2-T3 · sternal angle T4-T5 · ناحية لوح الكتف السفلية T7 · xiphoid T9-T10 · الحد الساحلي السفلي L2-L3 · والـ iliac crest L4." },
        { w: 1, t: "أوضاع الصدري: AP و lateral هي الأساسية، والـ oblique و PA erect للـ scoliosis خاصة. وأوضاع القطني: AP و lateral و obliques و lateral L5-S1، مع AP axial L5-S1 كوضع إضافي." },
        { w: 1, t: "الـ anterior oblique بيوري الـ zygapophyseal joints الأقرب للفيلم والـ posterior oblique بيوري الأبعد." }
      ]
    },
  };

  /* The rule in code: sort by weight, keep what the lecture's weight allows, mark the top third. */
  function plan(sh) {
    var want = Math.round((sh.quiz || 0) / 2 + (sh.recall || 0) / 4);
    want = Math.max(6, Math.min(16, want));
    var items = sh.items.slice().sort(function (a, b) { return (b.w || 0) - (a.w || 0); }).slice(0, want);
    var big = Math.max(3, Math.round(items.length / 3));
    for (var i = 0; i < items.length; i++) items[i].big = i < big;
    return items;
  }

  var CSS = [
    ".rv-badge{display:flex;align-items:center;justify-content:center;gap:7px;margin-top:11px;padding:9px 14px;",
    "border-radius:12px;background:#f3eefc;color:#5b21b6;font:800 13.5px/1 system-ui,-apple-system,'Segoe UI',sans-serif;",
    "box-shadow:inset 0 0 0 1.4px #d9c9f5;direction:rtl;cursor:pointer;-webkit-tap-highlight-color:transparent}",
    ".rv-badge svg{width:15px;height:15px;flex:none}",
    ".rv-badge:active{background:#e9dffa}",
    "#rvScrim{position:fixed;inset:0;z-index:2147483000;background:rgba(30,27,75,.45);display:flex;align-items:flex-end;",
    "justify-content:center;padding:0;font-family:system-ui,-apple-system,'Segoe UI',sans-serif}",
    "#rvScrim .rv-sheet{width:100%;max-width:520px;max-height:92vh;background:#fff;border-radius:20px 20px 0 0;",
    "display:flex;flex-direction:column;box-shadow:0 -6px 30px rgba(30,27,75,.22);overflow:hidden}",
    "#rvScrim .rv-top{display:flex;align-items:flex-start;gap:10px;padding:16px 16px 12px;border-bottom:1px solid #f1eefb}",
    "#rvScrim .rv-kick{font:800 11.5px/1.4 system-ui,sans-serif;color:#8b7fb0;letter-spacing:.04em}",
    "#rvScrim h3{display:block;margin:3px 0 0;padding:0;border:0;font-size:16.5px;line-height:1.55;color:#2e1065;font-weight:800;text-align:right}",
        "#rvScrim .rv-sub{margin:5px 0 0;font-size:11.5px;color:#9aa0ac;font-weight:600;text-align:right;text-align-last:right}",
    "#rvScrim .rv-body{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:8px 16px 20px}",
    "#rvScrim .rv-list{list-style:none;margin:0;padding:0;counter-reset:rv}",
    "#rvScrim .rv-list li{counter-increment:rv;position:relative;padding-inline-start:31px;margin-top:10px;",
    "font-size:13px;line-height:1.7;color:#4b5563}",
    "#rvScrim .rv-list li::before{content:counter(rv);position:absolute;inset-inline-start:0;top:2px;width:21px;height:21px;",
    "border-radius:7px;background:#f3eefc;color:#5b21b6;font:800 11.5px/21px system-ui,sans-serif;text-align:center}",
    "#rvScrim .rv-list li.big{font-size:14px;line-height:1.85;color:#1f2937;margin-top:13px}",
    "#rvScrim .rv-list li.big::before{background:#5b21b6;color:#fff;top:3px}",
    "#rvScrim .rv-ltr{direction:ltr;unicode-bidi:isolate;display:inline;white-space:nowrap}",
    "#rvScrim .rv-foot{margin-top:16px;padding-top:11px;border-top:1px dashed #e7e2f6;font-size:11.5px;color:#9aa0ac;text-align:center}",
    "@media (prefers-color-scheme:dark){#rvScrim .rv-sheet{background:#151329}#rvScrim h3{color:#e9e3ff}",
    "#rvScrim .rv-top{border-bottom-color:#2a2547}#rvScrim .rv-list li{color:#cfcbe0}#rvScrim .rv-list li.big{color:#eee9ff}}"
  ].join("");

  function style() {
    if (document.getElementById("rvCss")) return;
    var s = document.createElement("style");
    s.id = "rvCss";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>';

  function esc(t) {
    return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  /* {{...}} marks a run that must keep its own left-to-right order inside an Arabic line:
     numbers, ranges and latin terms. Everything else is plain text. */
  function rich(t) {
    return esc(t)
      .replace(/الـ /g, "الـ&nbsp;")   /* the article never gets stranded at the end of a line */
      .replace(/\n/g, "<br>")          /* one sentence per line: the data carries its own breaks */
      .replace(/\{\{(.+?)\}\}/g, function (m, inner) { return '<span class="rv-ltr">' + inner + "</span>"; });
  }

  function bodyHtml(items) {
    var h = '<ol class="rv-list">';
    for (var i = 0; i < items.length; i++) {
      h += '<li class="' + (items[i].big ? "big" : "") + '">' + rich(items[i].t) + "</li>";
    }
    h += "</ol>";
    h += '<div class="rv-foot">أهم نقاط المحاضرة · قراءة سريعة</div>';
    return h;
  }

  function open(lid) {
    var sh = SHEETS[lid];
    if (!sh) return;
    style();
    close();
    var items = plan(sh);
    var scrim = document.createElement("div");
    scrim.id = "rvScrim";
    scrim.setAttribute("dir", "rtl");
    scrim.innerHTML =
      '<div class="rv-sheet" role="dialog" aria-modal="true" aria-label="مراجعة المحاضرة">' +
        '<div class="rv-top"><div><div class="rv-kick">' + esc(sh.kicker) + "</div><h3>" + rich(sh.title) + '</h3><p class="rv-sub">' + esc(items.length + " نقاط مرتبة حسب وزنها في الامتحان") + "</p></div></div>" +
        '<div class="rv-body">' + bodyHtml(items) + "</div>" +
      "</div>";
    document.body.appendChild(scrim);
    scrim.addEventListener("click", function (e) { if (e.target === scrim) close(); });
    document.addEventListener("keydown", onKey);
    /* The phone's own back button. The app already works this way for its figure viewer: a history
       entry is pushed when the overlay opens and popstate closes it (killFull). Android's back calls
       WebView goBack(), which fires popstate, so the sheet closes and he stays exactly where he was
       on the lecture list. One entry, one press: the next back is whatever it is today. Closing by
       the dimmed area or Escape pops the same entry, so the stack never grows. */
    try { history.pushState({ rv: 1 }, ""); pushed = true; } catch (e) { pushed = false; }
    window.addEventListener("popstate", onPop);
  }

  function onKey(e) { if (e.key === "Escape") close(); }

  var pushed = false;
  function onPop() { pushed = false; close(); }

  function close() {
    var s = document.getElementById("rvScrim");
    if (!s) return;
    s.parentNode.removeChild(s);
    document.removeEventListener("keydown", onKey);
    window.removeEventListener("popstate", onPop);
    if (pushed) { pushed = false; try { history.back(); } catch (e) {} }
  }

  window.__rvOpen = function (lid, ev) {
    if (ev) { ev.stopPropagation(); ev.preventDefault(); }
    open(lid);
  };
  window.__rvClose = close;

  /* ---------- the badge in the lecture list ---------- */
  function finished(lid) {
    try {
      if (!window.lecDone || !window.lecDone(lid)) return false;
      if (window.lecLocked && window.lecLocked(lid)) return false;
      return true;
    } catch (e) { return false; }
  }

  function lidOf(card) {
    var m = /goLec\('([a-z]+\d+)'\)/.exec(card.getAttribute("onclick") || "");
    return m ? m[1] : null;
  }

  function badge(lid) {
    var b = document.createElement("span");
    b.className = "rv-badge";
    b.setAttribute("role", "button");
    b.setAttribute("tabindex", "0");
    b.setAttribute("data-rv", lid);
    b.setAttribute("aria-label", "مراجعة المحاضرة");
    b.innerHTML = ICON + "<span>مراجعة</span>";
    b.addEventListener("click", function (e) { e.stopPropagation(); e.preventDefault(); open(lid); });
    b.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.stopPropagation(); e.preventDefault(); open(lid); } });
    return b;
  }

  var queued = false;
  function decorate() {
    queued = false;
    var app = document.getElementById("app");
    if (!app) return;
    var cards = app.querySelectorAll("button[onclick]");
    for (var i = 0; i < cards.length; i++) {
      var lid = lidOf(cards[i]);
      if (!lid || !SHEETS[lid]) continue;
      var has = cards[i].querySelector(".rv-badge");
      if (finished(lid)) { if (!has) { style(); cards[i].appendChild(badge(lid)); } }
      else if (has) { has.parentNode.removeChild(has); }
    }
  }

  function schedule() {
    if (queued) return;
    queued = true;
    (window.requestAnimationFrame || function (f) { setTimeout(f, 16); })(decorate);
  }

  function start() {
    var app = document.getElementById("app");
    if (!app) return;
    if (window.MutationObserver) new MutationObserver(schedule).observe(app, { childList: true, subtree: true });
    schedule();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
