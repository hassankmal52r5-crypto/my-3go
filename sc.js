var ICO=function(n){try{return (window.ic&&window.ic(n))||''}catch(e){return ''}};
const SC_ABBR={
 np4:[["SA","Specific Activity"]],
 np10:[["PET","Positron Emission Tomography"],["FDG","Fluorodeoxyglucose"]],
 np11:[["ALI","Annual Limit on Intake"]],
 photo3:[["AE","Absorption Efficiency"],["CE","Conversion Efficiency"]],
 photo4:[["AEC","Automatic Exposure Control (phototimer)"]]
};
/* ---------- shortcuts tab: abbreviations, keywords, quick facts ---------- */
/* ---------- memory tricks (mnemonics), built from each lecture's own lists ---------- */
const SC_MNE={
 mri1:[["hydrogen proton","hydrogen proton → spinning charge → B0 field","بروتون الهيدروجين — بروتون واحد بشحنة موجبة واحدة"],["MRI","MRI → NMR → Paul Lauterbur","إيه هو التصوير بالرنين المغناطيسي — التصوير بالرنين المغناطيسي"],["tesla","tesla → field strength → water content","المغناطيس والتسلا — وحدة شدة المجال المغناطيسي"],["precessional frequency","precessional frequency → RF pulse → on resonance","التردد الاستباقي — سرعة دوران البروتونات في المجال"]],

 ct6:[["beam hardening", "beam hardening → cupping → dark bands", "تصلّب الحزمة — الفوتون المنخفض بيتشال الأول، فالمركز يتقدّر أقل ويطلع التقوّس"], ["photon starvation", "photon starvation → lateral shoulders → streaks along the path", "تجويع الفوتونات — أطول مسار بأقل فوتونات، فالخطوط على اتجاه التوهين"], ["partial volume", "partial volume → one voxel two tissues → thinner slices", "الحجم الجزئي — فوكسل يضم نسيجين، والحل شرائح أرفع"], ["ring artifact", "ring artifact → one detector element → air calibration", "الحلقة من كاشف واحد مزاح عند كل الزوايا، وتتصحح بالمعايرة"]],
 bio5:[["somatic effects","somatic effects → genetic effects → myeloid leukaemia","التأثيرات المتأخرة: جسدية ووراثية — سرطان وقصر عمر وكتاراكت وتلف أجنة"],["prodromal syndrome","prodromal syndrome → latent period → petechial haemorrhage","الفترة الكامنة — غثيان وقيء بعد التعرض بفترة قصيرة"],["haematopoietic growth factors","haematopoietic growth factors → pneumonitis → A-bomb survivors","المتلازمة الرئوية — علاج بيعدّي المرضى مرحلة النخاع"],["cutaneous radiation injury","cutaneous radiation injury → integument → dry desquamation","الإصابة الجلدية الإشعاعية — تلف جلدي ممكن يصاحب المتلازمة الحادة"]],
 bio6:[["radon", "radon → underground miners → 10% of lung cancer deaths", "الرادون — عمال المناجم، وحوالي ١٠٪ من وفيات سرطان الرئة"], ["radium dial painters", "radium → calcium pathway → bone sarcoma above 5 Gy", "الراديوم — مسار الكالسيوم للعظم، والساركوما فوق ٥ Gy"], ["posterior pole", "posterior pole → vacuoles → shorter latency at higher dose", "الإعتام يبدأ في القطب الخلفي، والكُمون يقصر مع الجرعة"], ["8 to 15 weeks", "8 to 15 weeks → mental retardation → 40% at 1 Gy", "٨–١٥ أسبوع أخطر فترة للتخلف العقلي، و٤٠٪ عند ١ جيراي"]],

 bio4:[["cerebrovascular syndrome","cerebrovascular syndrome → gastrointestinal syndrome → hematopoietic syndrome","الوفيات المبكرة وأنواع الموت التلاتة — المتلازمة المخية الوعائية."],["acute radiation syndrome (ARS)","acute radiation syndrome (ARS) → early lethal effects","المحاضرة دي بتتكلم عن إيه — متلازمة الإشعاع الحادة: مرض الجسم كله بعد جرعة حادة كبيرة."],["total body irradiation","total body irradiation → Tokaimura","بيانات المتلازمة جاية منين — تشعيع الجسم كله."],["latent period","latent period → manifest illness","مراحل متلازمة الإشعاع الحادة — الفترة الكامنة."]],

 bio3:[["Gray (Gy)","Gray (Gy) → Sievert (Sv) → WR","الجرعة الممتصة والمكافئة والفعالة — وحدة الجرعة الممتصة."],["LET","LET → high LET → low LET","نقل الطاقة الخطي — نقل الطاقة الخطي."],["H-type","H-type → F-type → repopulation","تصنيف ميخالوفسكي واستجابة الأنسجة — نوع H."],["serial organ","serial organ → parallel organ → FSU","عوامل أنسل وفينتمبرجر — عضو متسلسل."]],

 bio2:[["photon","photon → λ = 12.4/E → extranuclear","الإشعاع الكهرومغناطيسي: الأشعة السينية وجاما — حزمة الطاقة."],["proton","proton → α-particle → neutron","الإشعاعات الجسيمية — بروتون."],["direct effect","direct effect → LET → p53","التأثير المباشر وغير المباشر — التأثير المباشر."],["free radical","free radical → radiolysis of water → HO₂","التأثير غير المباشر — جذر حر."]],

 bio1:[["triacylglycerols","triacylglycerols → 60% water → hydroxyapatite","المستوى الجزيئي — الدهون الثلاثية."],["lysosome","lysosome → histones → nucleolus","الليزوسومات والنواة — الليزوسوم."],["G1","G1 → S phase → G2","مراحل المرحلة البينية — مرحلة النمو الأولى."],["oncogene","oncogene → carcinogenesis → metastasis","تكوّن السرطان ودورة الخلية — الجين الورمي."]],

 ct5:[["diagnostic fitness","diagnostic fitness → ALARA → spatial resolution","ما الذي يحدد جودة صورة المقطعي — الملاءمة التشخيصية: مدى صدق الصورة في تمثيل التشريح"],["tube potential","tube potential → mAs → collimation","المعاملات التقنية ومقاييس الجودة والمهام السريرية — جهد الأنبوبة: كيلوفولت، معامل تقني للاكتساب"],["in-plane (x–y)","in-plane (x–y) → through-plane (z-axis) → lp/cm","الدقة المكانية: التعريف والقياس — داخل المستوى: الدقة في مستوى الشريحة المستعرضة"],["focal spot size","focal spot size → penumbra → pixel size","ما يحدّ من الدقة المكانية: الهندسة والبكسلات والسماكة والنواة — حجم البؤرة: البؤرة الأصغر تقلل عدم الحدة الهندسي"]],

 ct4:[["pitch","pitch → unitless ratio → overlapping","درجة التقدّم (pitch) في المقطعي أحادي الشريحة — مسافة حركة الترابيزة في اللفة مقسومة على عرض الشعاع"],["scan time","scan time → tube current modulation → slice sensitivity profile","ما الذي تغيّره درجة التقدّم: الزمن والجرعة وسماكة الشريحة — زمن المسح: يتناسب عكسيًا مع درجة التقدّم"],["non-planar sampling","non-planar sampling → interpolation → 360° linear interpolation","الاستيفاء في المقطعي الحلزوني — أخذ عينات غير مستوٍ: الإسقاطات ليست في مستوى محوري مسطح"],["retrospective reconstruction","retrospective reconstruction → reconstruction interval → windmill-like streaks","إعادة البناء الرجعي وأرتيفاكت الحلزوني والبيانات الحجمية — إعادة بناء رجعي: شرائح تُبنى بأي مسافة بعد الاكتساب"]],

 ct3:[["AEC","AEC → angular modulation → z-axis modulation","التحكم التلقائي في التعريض — التحكم التلقائي في التعريض."],["afterglow","afterglow → scintillator → photodiode","كواشف التصوير المقطعي والبلورة الوميضية — التوهج اللاحق."],["gantry","gantry → couch → console","الأنظمة الرئيسية لجهاز التصوير المقطعي — الحلقة الرئيسية للجهاز."],["rotating anode","rotating anode → liquid-metal bearing → dual focal spot","تصميم الأنود وسعة الحرارة — الأنود الدوّار."]],

 ct2:[["WL","WL → WW → narrow window","عرض النافذة ومستواها — مستوى النافذة."],["brain window","brain window → bone window → lung window","أمثلة النوافذ الإكلينيكية — نافذة المخ."],["MIP","MIP → MinIP → SSD","تقنيات العرض ثلاثي الأبعاد — إسقاط أقصى الكثافة."],["IR","IR → MBIR → DLIR","إعادة البناء التكرارية والذكاء الاصطناعي — إعادة البناء التكرارية."]],

 ct1:[["DAS","DAS → FBP → IR","مراحل العمل التلاتة — نظام تجميع البيانات."],["tomography","tomography → CAT → emission CT","يعني إيه التصوير المقطعي المحوسب؟ — تسجيل شريحة من الجسم."],["HU","HU → μ → pixel","الطبيعة الكمية للتصوير المقطعي — وحدة قياس الكثافة في CT."],["Cormack","Cormack → Hounsfield → EMI","كورماك وهاونسفيلد — طوّر خوارزميات إعادة البناء."]],

 inst5:[["slip ring","slip ring → gantry aperture → heat capacity","مجموعة الحلقة — الحلقة اللي بتنقل الكهربا والبيانات للأجزاء اللي بتلف"],["source collimator","source collimator → pre-patient collimator → post-patient collimator","التلات محددات — المحدد عند الأنبوبة اللي بيحد الحزمة على الشريحة"],["hardening","hardening → inherent filtration → Teflon","الفلتر — شيل الفوتونات الضعيفة عشان الحزمة تقرب لطاقة واحدة"],["scintillation detector","scintillation detector → photodiode → xenon gas detector","الكاشف — بلورة بتدي ضوء لما الأشعة تضربها"]],
 inst4:[["signal chain","signal chain → A/D converter → Doppler","الماسح: تشكيل الحزمة ومعالجة الإشارة — المسار اللي الإشارة بتمشي فيه من العنصر للصورة"],["transducer","transducer → matching layer → damping layer","المجس مكوّن من إيه — المجس اللي بيحول الكهربا لصوت والعكس"],["linear array","linear array → convex array → phased array","أنواع المصفوفات وبتصور إيه — مصفوفة مسطحة بتدي صورة مستطيلة"],["user interface","user interface → soft-key → visual feedback","واجهة المستخدم — الكيبورد والشاشة والتحكم اللي المستخدم بيشتغل بيهم"]],
 inst3:[["pulse sequence","pulse sequence → RF pulse → gradient","ميكانيزمات السيكوانس — سلسلة نبضات RF وجراديينت وفترات بينها"],["spin echo","spin echo → TAU → excitation pulse","السيكوانس التقليدي (SE) — الإيكو اللي بتعمله نبضة الـ 180"],["gradient echo","gradient echo → flip angle → T2*","سيكوانس الـ gradient echo — جراديينت إيكو: إعادة طور بالجراديينت"],["inversion recovery","inversion recovery → TI → STIR","الـ inversion recovery (IR) — إنفرجن ريكافري: نبضة 180 انعكاس وبعدها 90"]],
 inst2:[["tubehead","tubehead → insulating oil → transformer","راس الأنبوبة ومكوناتها — العلبة المعدنية المغلقة اللي شايلة أنبوبة الأسنان"],["mains","mains → capacitor → battery","مصدر الطاقة — كهربا الحيط، الجهد الرئيسي"],["low resistance conductor","low resistance conductor → storage drum → earth connection","الأجهزة اللي بتعتمد على الكهربا — واحد من التلات موصلات في كابل الكهربا"],["kVp","kVp → mAs → high tension generator","أجهزة تفريغ المكثف — أقصى جهد اختاره الفني"]],
 inst1:[["IR","IR → C arm → floating tabletop","أجهزة الأشعة التداخلية — الأشعة التداخلية: إجراءات موجهة بالتصوير"],["fluoroscopy","fluoroscopy → fluoroscope → image intensifier","التنظير الفلوري بالتكبير الضوئي — تصوير بالأشعة في الوقت الحقيقي للأجزاء المتحركة"],["rotating anode","rotating anode → tube current → over-the-table tube","أنبوبة الأشعة الفلورية — أنود قرص بيلف لتوزيع الحرارة"],["input screen","input screen → output screen → vacuum","إيه هو مكبّر الصورة — الشاشة الأمامية اللي بتستقبل صورة الأشعة"]],
 mri5:[["gradient coil","gradient coil → linear → amplitude","الجراديينت: إيه هو — كويل سلك بيغير قوة المجال بشكل متحكم فيه"],["precessional frequency","precessional frequency → precessional phase → encode","الجراديينت بيغير إيه — سرعة دوران اللفّة، بتتحدد بالمجال اللي هي فيه"],["Z gradient","Z gradient → isocentre → B0","تلات جراديينت والمركز — الجراديينت اللي بيختار الشرائح المحورية"],["slice selection","slice selection → phase encoding → frequency encoding","مهام الجراديينت التلاتة — اختيار مستوى الصورة"]],
 mri4:[["aliasing","aliasing → field of view → oversampling","الألياسينج (اللف حول الصورة) — الجزء اللي بره مجال الرؤية بيتلف ويظهر على الناحية التانية"],["truncation","truncation → phase encoding steps → Gibbs artifact","التقطيع أو أرتيفاكت جيبس — خطوط لامعة بتيجي من قلة العينات عند الحدود الحادة"],["magnetic susceptibility","magnetic susceptibility → ferromagnetic → dephasing","أرتيفاكت القابلية المغناطيسية — قدرة المادة إنها تشوّه المجال المغناطيسي حواليها"],["shading","shading → flip angle → coil loading","أرتيفاكت التظليل — جزء من الصورة بيطلع غامق عن الباقي"]],
 mri3:[["pulse sequence","pulse sequence → RF pulse → gradient","ميكانيزمات السيكوانس — سلسلة نبضات RF وجراديينت وفترات بينها"],["spin echo","spin echo → TAU → excitation pulse","السيكوانس التقليدي (SE) — الإيكو اللي بتعمله نبضة الـ 180"],["gradient echo","gradient echo → flip angle → T2*","سيكوانس الـ gradient echo — جراديينت إيكو: إعادة طور بالجراديينت"],["inversion recovery","inversion recovery → TI → STIR","الـ inversion recovery (IR) — إنفرجن ريكافري: نبضة 180 انعكاس وبعدها 90"]],
 mri2:[["superconducting magnet","superconducting magnet → ramping → quench","المغناطيس السوبركونداكتنج — كويل بيبرد لحد ما مقاومته تختفي، فبيحتفظ بمجال قوي من غير كهربا"],["volume coil","volume coil → bird-cage → surface coil","كوايل الحجم والسطح ومصفوفة الطور — كويل كبير بيشتغل على مساحة واسعة"],["gradient coil","gradient coil → slice selection → phase encoding","كوايل الجراديينت وشغلها — كويل بيخلي المجال يميل من طرف المغناطيس للطرف التاني"],["magnet","magnet → RF coil → gradient coil","أربع أجزاء في جهاز الرنين — الجزء اللي بيعمل المجال المغناطيسي الأساسي"]],
np1:[["Isotopes","Iso-TOPE = same TOP number (Z)","Same Z, different neutrons. Nucleons = protons + neutrons"],
 ["Hydrogen isotopes","1 proton → +1 neutron (deuterium) → +2 neutrons (tritium)","الأمثلة في المحاضرة"],
 ["Z and A","Z = protons (atomic number). A = Z + N (mass number)","ثابتة"]],
np2:[["Z change per decay","Alpha: Z - 2. Beta minus: Z + 1. Beta plus: Z - 1. EC: Z - 1. Gamma: no change","Beta minus: neutron becomes proton. Beta plus: proton becomes neutron"],
 ["Pure beta emitters","He Can Play Soccer Tonight = H-3, C-14, P-32, S-35, Tl-204","الخمس عناصر"],
 ["PET atoms","C N O F = C-11, N-13, O-15, F-18 (also Na-22, Ga-68)","Positron emitters"],
 ["511 and 1022","2 × 511 = 1022 keV","threshold للـ β+؛ لو الطاقة أقل يبقى electron capture"]],
np3:[["Quantities chain","E-A-E-E = Exposure (R), Absorbed (Gy, rad), Equivalent (Sv, rem), Effective (Sv)","1 Gy = 100 rad, 1 Sv = 100 rem"],
 ["WR","Photons and electrons 1, alpha 20, neutrons up to 20","H = WR × D"],
 ["WT (ICRP 103)","12-8-4-1: Lung, Colon, Stomach, Marrow, Breast = 0.12; Gonads 0.08; Thyroid, Liver, Bladder, Esophagus = 0.04; Skin, Brain, Bone surface, Salivary = 0.01","Effective dose = sum of WT × HT"],
 ["Organ dose","D = cumulated activity × S","Source organ holds activity, target gets dose"]],
np4:[["Half-life","T½ = 0.693 ÷ λ","0.693 = ln 2"],
 ["Decay law","A = A0 × e^(-λt)","بعد n half-lives يفضل 1 ÷ 2^n"],
 ["Units","Becquerel = 1 decay per second","Specific activity = activity per unit mass"]],
np5:[["Equilibrium","Secular: parent lives MUCH longer (Ge-68/Ga-68, Sr-82/Rb-82). Transient: Mo-99/Tc-99m","Moly → Techne = Transient"],
 ["Ideal generator","Sterile and Pyrogen-free, short-lived gamma daughter, different chemistry","Column: alumina; elution يفصل daughter"],
 ["Generator pairs","Ge-68/Ga-68, Rb-81/Kr-81m, Sr-82/Rb-82, Mo-99/Tc-99m, Sn-113/In-113m","الجنريتور محدود بنصف عمر الـ parent"]],
np6:[["PET isotopes half-lives","C N O F = 20 - 10 - 2 - 110 min","C-11 20.4, N-13 9.96, O-15 2.05, F-18 110"],
 ["Gamma cyclotron products","Cow Gets In It Tonight = Co-57, Ga-67, In-111, I-123, Tl-201","نصف عمر أطول فسهل النقل"],
 ["Cyclotron products","Neutron-deficient → decay by β+ or EC","Parts: ion source, 2 dees, magnet, RF oscillator"]],
np7:[["NM vs radiology","NM = Function. CT/MRI = Anatomy","الـ radiotracer بيوري الوظيفة"],
 ["Main isotopes","Tc-99m (workhorse), I-131 (thyroid), F-18 (PET)","الثلاثة الأساسيين"],
 ["Static vs dynamic","Static = one picture. Dynamic = series over time","SPECT/PET = tomography"]],
np8:[["Gamma camera chain","Collimator → NaI(Tl) crystal → PM tubes → Position circuit → PHA (photopeak)","الفوتون يعدي بنفس الترتيب"],
 ["Collimator trade-off","Sensitivity vs resolution","لو زودت واحد، التاني بيقل"],
 ["Anger","Anger = gamma camera","اسم مخترع الكاميرا"]],
np9:[["SPECT","S-P-E-C-T = Single Photon Emission Computed Tomography","projections 360° ثم reconstruction"],
 ["Heads","More heads = faster scan (dual, triple)","كل head يشوف زاوية"],
 ["Agents","MIBI = heart, MAG3 = kidney","من التطبيقات"]],
np10:[["PET in one line","Positron + electron → two 511 keV photons at 180°","Coincidence detection ثم sinogram"],
 ["FDG","FDG = F-18 glucose analog","F-18 بيتعمل في cyclotron"],
 ["Numbers","5-1-1 at 180","511 keV × 2 photons × 180 degrees"]],
np11:[["Deterministic vs stochastic","Deterministic = Dose threshold, severity rises (cell death). Stochastic = Statistical chance, no threshold (cancer)","LNT model من ICRP"],
 ["Risk numbers","1 mSv = 1 in 25,000. 10 mSv = 1 in 2,500. 50 mSv = 1 in 500","ICRP: 0.004 per Sv. Children 2-3× higher"],
 ["Latent period","Leukemia shortest (7-10 y), brain and cervix longest (27 y)","للامتحان"]],
np12:[["3 ICRP principles","J-O-L = Justification, Optimization, Limitation","ALARA تحت Optimization"],
 ["Dose limits","Worker 20, Public 1, Trainee 6 (mSv/yr)","Lens 150, extremities 500 mSv/yr. مفيش limits على medical exposure"],
 ["Protection","T-D-S = Time, Distance, Shielding","كلها بتقلل الجرعة"]],
photo1:[["X-ray tube","Cathode = Filament (electron source). Anode = Target (tungsten)","Electrons hit tungsten → X-rays"],
 ["Dates","1895 Roentgen (8 Nov). Nobel 1901","Photography: word in 1839; Kodachrome 1936"],
 ["Photograph vs radiograph","Photo = reflected light. Radiograph = transmitted X-rays (shadow image)","Latent image on film"]],
photo2:[["Film layers bottom to top","Big Apples Eat Sugar = Base, Adhesive, Emulsion, Supercoat","الـ crossover في double-emulsion"],
 ["Base history","Nitrate burns, Triacetate safe, Polyester modern = N-T-P","Base 0.2 mm"],
 ["Emulsion","Silver bromide (and iodide) in gelatin","Single emulsion: mammography, CRT, duplication, subtraction"]],
photo3:[["Screen layers","P-P-R-B = Protective coat, Phosphor, Reflective layer, Base","Reflective layer يرد الضوء للفيلم"],
 ["Fluoro vs phospho","Fluorescence = Flash only (good). Phosphorescence = Prolonged afterglow (bad)","الـ lag"],
 ["Fast vs detail screens","Fast = thick, big crystals, more noise and unsharp. Detail = thin, small crystals","Sensitivity (mR) = 128 ÷ speed"],
 ["Resolution lp/mm","Direct 50, Detail 15, Eye 10, High-speed 7","ترتيبهم من الأحسن"]],
photo4:[["Cassette parts","Front = radiolucent (carbon fiber), Back = lead, Foam = firm contact","Foam presses the film against screens"],
 ["Wire mesh test","Mesh checks contact: poor contact = blur, cloudy","40 inches SID، مرتين في السنة"],
 ["Screen cleaning","Antistatic cleaner, NEVER alcohol","dirty screens = white spots"]],
photo5:[["Manual cycle","D-R-F-W-D = Develop, Rinse, Fix, Wash, Dry","في automatic مفيش rinse"],
 ["Roles","Developer reveals. Fixer removes. Wash cleans","Developer: latent → visible"],
 ["Latent image steps","Exposure → electrons → trapped at sensitivity speck → Ag+ neutralized → silver atoms","Gurney-Mott، Frenkel defect، بياخد حوالي 10 ms"]],
photo6:[["Developer 8 components","R-A-H-P-R-S-B-S = Reducing agent, Activator, Hardener, Preservative, Restrainer, Solvent, Buffer, Sequestering","Reducing: hydroquinone, phenidone. Activator: sodium carbonate. Hardener: glutaraldehyde. Preservative: sulfite. Restrainer: KBr. Sequestering: EDTA"],
 ["MQ vs PQ","MQ = Manual, PQ = automatic (P for Processor)","Phenidone-hydroquinone"],
 ["Time and temperature","Hotter = faster. Under-developed = dull. Over-developed = dark","Replenishment يعوض carry-over وevaporation"]],
photo7:[["Fixer compounds","C-H-A-B-P-S + solvent = Clearing agent, Hardener, Activator, Buffer, Preservative, Sequestering","Clearing: thiosulphate. Hardener: aluminium chloride. Activator: acetic acid. Preservative: sulfite. Sequestering: boric acid"],
 ["Sodium vs ammonium","Sodium = Slow (manual, 4-5 min clearing). Ammonium = fAst (automatic, 8-10 s)","Fixing time = 2 × clearing, min 3 min (manual)"],
 ["4 functions of fixation","Stop, Clear, Fix, Harden","Stop development, clear, fix the image, harden emulsion"]],
photo8:[["Automatic processor parts","Entry, Transport, Replenishment, Recirculation, Temperature, Water, Dryer, Electrical","8 أجزاء"],
 ["Numbers","Rapid cycle 90-115 s. Developer about 30°C. Fixer clears in ~8 s","Dry-to-dry = entry to dry film"],
 ["Developer type","PQ = Phenidone + hydroquinone","Rollers replace rinse"]],
photo9:[["Transport roller assemblies","E-D-T-C-S-D = Entrance, Deep racks, Turnaround, Crossover, Squeegee, Dryer","ست أنواع"],
 ["Recirculation","Agitates, keeps temperature even, filters","~6 tank volumes per minute"],
 ["Temperature and water","Heater + thermostat in tank, Heat exchanger in water jacket, wash ~12 L/min","Dryer ~50-60°C"]],
photo10:[["Safelight","25 W, 4 ft (1.2 m), amber filter","للـ blue-sensitive film"],
 ["Humidity","40-60%. Above = fog, below = static","Store film on edge, 50-70°F"],
 ["Darkroom tests","Coin test = film fog. Safelight test = 3-4 min","Wall shielding 2 mm lead"]],
photo11:[["Pi lines","π × roller diameter = spacing of lines","Spaced at roller circumference"],
 ["Artifact cause pairs","Guide-shoe = lines along travel. Hesitation = processor stopped. Wet-pressure = wet roller. Reticulation = temperature change. Hyporetention = unwashed fixer","كل artifact وسببه"],
 ["3 artifact classes","P-E-H = Processing, Exposure, Handling","التصنيف"]],
photo12:[["4 fogs","L-A-R-S = Light, Age, Radiation, Safelight","Age: expired or warm humid storage"],
 ["Handling marks","Static = low humidity. Crescent = bending. Kink = fingernail","كلها قبل المعالجة"],
 ["Grid errors","Upside-down grid = cutoff (low density at edges). Grid cassette in Bucky = moire/zebra","فكرها بسهولة"]],
tech1:[["Tooth layers","Every Dentist Prays = Enamel, Dentin, Pulp (cementum covers the root)","من بره لجوه"],
 ["Adult teeth","32 = per quadrant 2-1-2-3: Incisors, Canine, Premolars, Molars","I-C-P-M"],
 ["Deciduous","20 teeth: a,b incisors, c canine, d,e molars","الحروف a to e"]],
tech2:[["Packet sizes","0 = small (22x35), 2 = adult (31x41), 4 = occlusal (57x76)","كل رقم له استخدام"],
 ["Radiolucent vs radiopaque","Lucent = Light passes = Dark. Opaque = Blocks = White","Enamel, dentin, bone = radiopaque"],
 ["Dental kVp","60-70","Dot toward the incisal/crown side"]],
tech3:[["Entry points for upper teeth","Tip, Ala, Pupil, Corner = Central (nose tip), Canine (ala), Premolar (pupil), Molar (outer corner of eye)","ركب النقطة على الوجه"],
 ["Angles","Molar +25-30, Incisor +55-65","Vertical angles"],
 ["Bitewing vs periapical","Bitewing = crowns and crest (caries). Periapical = root and apex","3 أنواع intraoral: periapical, bitewing, occlusal"]],
tech4:[["Film orientation","Anterior = Vertical (22x35). Posterior = Horizontal (31x41)","في الـ paralleling"],
 ["Paralleling pros and cons","+ Accurate, reproducible, less distortion. - Gagging, shallow palate","Bisecting: quick but distortion"],
 ["Full mouth survey","20 = 4 bitewings + 8 anterior + 8 posterior","4+8+8"]],
tech5:[["Acute abdomen series","S-E-C = Supine, Erect, Chest (PA erect)","+ left lateral decubitus special"],
 ["Bowel width","Small 35, Large 55, Caecum 80 mm","3.5 - 5.5 - 8"],
 ["Pregnancy","10-day rule","Abdomen exposure on expiration, 70-80 kVp"]],
tech6:[["Air rises, fluid sinks","Erect shows air under diaphragm and air-fluid levels. Decubitus shows free air and levels with horizontal beam","Best for pneumoperitoneum = erect chest"],
 ["KUB","Kidneys to symphysis pubis, low-residue diet 48 h","KUB يستخدم قبل IVU"],
 ["Wait time","5 minutes upright or on side before the film","للـ erect و decubitus"]],
tech7:[["5 densities dark to bright","Go Find Wild Beautiful Metal = Gas, Fat, Water (soft tissue), Bone, Metal","Darkest = gas، Brightest = metal"],
 ["Reading steps","P-W-P-D-A = Patient, When, Proper images, Densities, Adequacy","خمس خطوات"],
 ["Technical adequacy","E-D-P-C-A = Exposure, Development, Positioning, Contrast, Artifacts","من المحاضرة"]],
tech8:[["3 unsharpness","G-M-P = Geometric (focal spot, OFD), Movement, Photographic (screen)","Ug = OFD × focal spot ÷ object-focus distance"],
 ["Distortion","Size = magnification. Shape = elongation / foreshortening","Part close to film + long SID = least size distortion"],
 ["Contrast scale","Short scale = high contrast (B and W). Long scale = low (grey)","للامتحان"]],
tech9:[["Pi lines","π × roller diameter = spacing of lines","Spaced at roller circumference"],
 ["Artifact cause pairs","Guide-shoe = lines along travel. Hesitation = processor stopped. Wet-pressure = wet roller. Reticulation = temperature change. Hyporetention = unwashed fixer","كل artifact وسببه"]],
tech10:[["Airway order","Nose, Pharynx, Larynx, Trachea, Bronchi, Lungs","Trachea C6 to T7، Carina T5"],
 ["Lung lobes","Right lung = 3 lobes, Left = 2 (the heart takes room)","Right three, left two"],
 ["Ribs","12 pairs = 7 true, 3 false, 2 floating","7-3-2"],
 ["Pleura","Parietal = on the wall. Visceral = on the lung","Phrenic nerve = diaphragm"]],
tech11:[["CXR quality checklist","L-P-P-R-I = Labelling, PA vs AP, Penetration, Rotation, Inspiration","Rotation sign: clavicle ends not equal distance from spinous process"],
 ["Inspiration","10 posterior ribs (6 anterior)","Poor inspiration = apparent cardiomegaly, white lung"],
 ["Normal CTR","Less than 0.5","الحاجة اللي بتتأثر بالـ AP"]],
tech12:[["Chest technique","PA 80 kV, 2.5 mAs. Lateral 85-90 kV, 15 mAs. 180 cm FFD, T6","FFD كبير يقلل تكبير القلب"],
 ["Positioning errors","Rotation, Scapulae on lungs, Leaning back (clavicles too low)","ثلاثة أخطاء"],
 ["Gastric bubble","On the left, so it also tells you the film is not flipped","Underpenetration = vertebrae not visible"]],
tech13:[["8 cranial bones","F-O-P-T-S-E = 1 Frontal, 1 Occipital, 2 Parietal, 2 Temporal, 1 Sphenoid, 1 Ethmoid","8 + 14 facial = 22"],
 ["14 facial","2 Maxillae, 2 Zygomatic, 2 Nasal, 2 Lacrimal, 2 Palatine, 2 Inferior conchae, Vomer, Mandible","Lacrimal smallest. Maxilla = moustache bone"],
 ["4 sutures","Coronal, Sagittal, Lambdoid, Squamosal","C-S-L-S"],
 ["Lines","OML = outer canthus to EAM. Anthropological = inferior orbit to EAM. IPL = between pupils","Positioning errors: rotation, tilt, flexion, extension, wrong CR angle"]],
tech14:[["Towne","Caudad 30°, chin tucked, shows foramen magnum, dorsum sellae, petrous","Dorsum sellae inside foramen magnum"],
 ["Lateral skull","MSP parallel to film, IPL perpendicular","Sella in profile"],
 ["SMV","IOML parallel to film, NOT for trauma","Neck hyperextended"]],
tech15:[["4 paired sinuses","My Frog Eats Slugs = Maxillary, Frontal, Ethmoid, Sphenoid","Largest = maxillary"],
 ["Sinus views","Caldwell 15° = Frontal and ethmoid. Waters 37° = Maxillary. Open-mouth Waters = adds Sphenoid","Caldwell exit nasion, Waters exit acanthion"],
 ["Mastoid views","Law 15/15, Stenvers 45/12, Schuller 25-30","Modified Towne 30° caudad"]],
tech16:[["Basic skull series","P-C-L-T-S = PA, Caldwell, Lateral, Towne, SMV","5 views"],
 ["Positioning errors","Rotation = NO. Flexion/extension = YES. Tilt = maybe","حركة الرأس"],
 ["Special views","Rhese = optic foramina. Waters = zygomatic/arch. TMJ: modified Towne, Law, Schuller","Trauma series: 0 FO, 20 FO, horizontal-beam lateral"]],
tech17:[["How many vertebrae","Breakfast at 7, Lunch at 12, Dinner at 5","C7, T12, L5, then sacrum (5 fused) and coccyx (3-5 fused) = 26"],
 ["C1 and C2","Atlas = no body (holds the globe). Axis = dens, pivot","C7 = vertebra prominens"],
 ["Curves","Primary: thoracic and sacral. Secondary: cervical (head up) and lumbar (walking)","Lordosis = lumbar. Kyphosis = hump. Scoliosis = side"],
 ["Spinal cord end","Conus medullaris at L1","من المحاضرة"]],
tech18:[["Landmark levels","Mastoid C1, Thyroid C5, Prominens C7, Jugular notch T2-3, Sternal angle T4-5, Scapular angle T7, Xiphoid T9-10, Costal margin L2-3, Iliac crest L4-5, ASIS S1-2","كل landmark وليفل"],
 ["Cervical views","AP open mouth: dens. AP C3-C7: 15-20° cephalad. Lateral: 180 cm FFD, expiration","Swimmer: C7-T4"],
 ["Obliques","Anterior oblique: caudad, foramina closest to film. Posterior oblique: cephalad, farthest","15-20°"]],
tech19:[["Sacrum UP, Coccyx DOWN","Sacrum 15° cephalic. Coccyx 10° caudad","الاتنين AP axial"],
 ["Lumbar obliques","L1-L2 joints 50°, L5-S1 joints 30°, general 45°","L5-S1 axial: 30° male, 35° female"],
 ["Breathing","AP thoracic = expiration. Lateral thoracic = inspiration","AP thoracic: anode at head (heel effect)"]]
};

const SCACHE={};
const SC_DULL=new Set("after before body define defined defines equals which what about between during called following correct answer units unit type types from into than that this with when where does used uses using ______ likely mean means value values result results other each both more less most least many much only also same their there these those first second third high higher low lower large small list name give state explain describe".split(" "));
function scStrip(s){return String(s||"").replace(/<[^>]*>/g," ").replace(/&nbsp;/g," ").replace(/\s+/g," ").trim()}
function scData(sid){
 if(SCACHE[sid])return SCACHE[sid];
 const d=DATA[sid];
 const texts=[];
 d.sections.forEach(sc=>{sc.blocks.forEach(b=>texts.push(scStrip(b.en)));(sc.terms||[]).forEach(t=>texts.push(scStrip(t[0]+" "+t[1])))});
 d.flash.forEach(c=>texts.push(scStrip(c.f+": "+c.b)));
 d.quiz.forEach(q=>texts.push(scStrip(q.q)));
 d.recall.forEach(q=>texts.push(scStrip(q.q+" "+q.a)));
 const abl=(SC_ABBR[sid]||[]).map(x=>({a:x[0],f:x[1]}));
 // keywords
 const kw=[],seen=new Set();
 d.sections.forEach(sc=>(sc.terms||[]).forEach(tm=>{const k=tm[0].trim().toLowerCase();if(seen.has(k))return;seen.add(k);kw.push({t:tm[0].trim(),e:tm[1],a:tm[2]||""})}));
 // exam-focus words (how often a word appears in the lecture's questions)
 const cnt={};
 const qt=d.quiz.map(q=>q.q+" "+(q.o&&q.o[q.a]!=null?q.o[q.a]:"")).concat(d.recall.map(q=>q.q+" "+q.a));
 qt.forEach(q=>nToks(q).forEach(w=>{cnt[w]=(cnt[w]||0)+1}));
 const dfL={};
 texts.forEach(t=>nToks(t).forEach(w=>{dfL[w]=(dfL[w]||0)+1}));
 const focus=Object.keys(cnt).filter(w=>cnt[w]>=2&&!SC_DULL.has(w)).sort((x,y)=>cnt[y]-cnt[x]||x.localeCompare(y)).slice(0,14).map(w=>({w:w,n:cnt[w]}));
 // quick facts: flash cards with numbers / lists / limits
 const facts=[];
 const trig=/\d|\bnot\b|\bonly\b|\balways\b|\bnever\b|\bexcept\b|\bversus\b|\bvs\b|\bhigher\b|\blower\b|\bmost\b|\bfirst\b|\blargest\b|\bsmallest\b/i;
 const nd=noteData(sid);
 nd.cards.forEach(c=>{
  const b=scStrip(c.b);
  if(!trig.test(b)&&!/\d/.test(c.f))return;
  facts.push({f:scStrip(c.f),b:b.length>170?b.slice(0,167).replace(/\s+\S*$/,"")+"...":b,hits:c.hits,tier:c.tier});
 });
 return SCACHE[sid]={abbr:abl,kw:kw,focus:focus,facts:facts.slice(0,14)};
}


/* ---------- the short sheet: one card, and the full list behind a flap ----------
   The screen used to be five cards of equal weight holding 43 rows of plain text: 3,654px on a 390
   phone, a paragraph at the top describing the screen, and no way to tell a mnemonic from an exam
   fact. What he revises from - the tricks, the numbers, the words the questions keep using - is
   about a third of that. So the sheet is one object now, and only what he revises from is printed on
   it. The keywords and the abbreviations are not deleted: they sit behind one flap sewn across the
   bottom edge, and the flap opens them inside the same card.

   The open state is not kept here. It is one entry in the per-lecture store the viewstate block at
   the foot of this file already keeps (OPEN[lid]), so it follows his rule without a second
   mechanism: open stays open while the lecture is open, across a tab switch, and a lecture entered
   fresh starts folded. */

const SCS_CSS=`
#app .scs-card{--acc:var(--sc,#6d28d9);--accd:color-mix(in srgb,var(--sc,#6d28d9) 80%,#1a0f2e);--accink:var(--sc-ink,#3b1478);
 --ink:#2a1f38;--ink2:#4d4260;--hair:rgba(70,50,110,.20);
 position:relative;margin:0 0 14px;padding:15px 15px 13px;border-radius:22px;color:var(--ink);font-size:14px;
 background-color:#fdf7ea;
 background-image:radial-gradient(120% 70% at 50% -8%,rgba(255,255,255,.75) 0%,rgba(255,255,255,.22) 42%,rgba(255,255,255,0) 72%),radial-gradient(160% 60% at 50% 112%,rgba(92,70,42,.22) 0%,rgba(92,70,42,.06) 40%,rgba(92,70,42,0) 70%),url("felt-dense.png");
 background-size:100% 100%,100% 100%,180px 180px;background-repeat:no-repeat,no-repeat,repeat;background-blend-mode:normal,normal,multiply;
 box-shadow:inset 0 2px 0 rgba(255,255,255,.7),inset 0 -14px 20px -14px rgba(92,70,42,.45),inset 0 14px 20px -16px rgba(255,255,255,.6),0 2px 3px rgba(58,44,26,.26),0 10px 16px -8px rgba(58,44,26,.34),0 24px 38px -20px rgba(58,44,26,.26)}
html[data-theme="night"] #app .scs-card{--accink:#c9b8ff;--ink:#efeaff;--ink2:#c2b8e8;--hair:rgba(210,200,255,.18);--accd:color-mix(in srgb,var(--sc,#a78bfa) 55%,#120c26);
 background-color:#1e1938;
 background-image:radial-gradient(115% 60% at 50% -10%,rgba(170,150,255,.22) 0%,rgba(170,150,255,0) 62%),url("plush-night.png");
 background-size:100% 100%,256px 256px;background-blend-mode:normal,soft-light;
 box-shadow:inset 0 2px 0 rgba(255,255,255,.10),inset 0 -26px 34px -16px rgba(0,0,0,.6),0 2px 4px rgba(0,0,0,.5),0 14px 26px -12px rgba(0,0,0,.6)}
#app .scs-card::after{content:"";position:absolute;inset:5px;border-radius:18px;border:1.5px dashed rgba(120,95,60,.30);pointer-events:none}
html[data-theme="night"] #app .scs-card::after{border-color:rgba(200,190,255,.20)}
#app .scs-hd{padding:2px 3px 4px;direction:rtl;text-align:right}
#app .scs-hd b svg,#app .scs-hd b .ic{width:15px;height:15px;vertical-align:-2px;stroke-width:2}
#app .scs-hd b{display:block;font-size:15px;font-weight:800;color:var(--accink);letter-spacing:-.2px;line-height:1.25}
#app .scs-hd i{display:block;margin-top:1px;font-style:normal;font-size:10px;font-weight:700;color:var(--accink);opacity:.62}
#app .scs-sec{display:flex;align-items:center;gap:8px;margin:13px 0 5px;direction:rtl}
#app .scs-sec span{font-size:12px;font-weight:800;color:var(--accink);white-space:nowrap}
#app .scs-sec em{font-style:normal;font-size:9px;font-weight:800;color:var(--acc);opacity:.65;letter-spacing:.5px}
#app .scs-sec b{font-size:9.5px;font-weight:800;color:var(--acc);opacity:.55}
#app .scs-sec i{flex:1;height:0;border-top:1.5px dashed rgba(120,95,60,.42)}
html[data-theme="night"] #app .scs-sec i{border-top-color:rgba(200,190,255,.26)}
#app .scs-r{position:relative;padding:7px 0 8px;border-bottom:1px dotted var(--hair)}
#app .scs-r:last-child{border-bottom:0}
#app .scs-n{position:absolute;left:0;top:8px;width:15px;height:15px;border-radius:5px;display:flex;align-items:center;justify-content:center;
 font-size:9px;font-weight:800;color:#fff;background-color:var(--accd);box-shadow:inset 0 1px 0 rgba(255,255,255,.3),inset 0 -1px 0 rgba(0,0,0,.25)}
#app .scs-b{padding-left:23px}
#app .scs-t{font-size:13px;font-weight:800;color:var(--accink);line-height:1.25}
#app .scs-c{margin:1px 0 0;font-size:12.5px;font-weight:700;color:var(--ink);line-height:1.32;direction:ltr;text-align:left}
#app .scs-a{position:relative;margin:3px 0 0;padding:0 8px 0 0;font-size:12px;line-height:1.45;color:var(--accink);direction:rtl;text-align:right}
#app .scs-a::before{content:"";position:absolute;right:0;top:2px;width:2px;height:calc(100% - 5px);max-height:3.2em;border-radius:2px;background:currentColor;opacity:.4}
#app .scs-q{font-size:12.5px;font-weight:800;color:var(--accink);line-height:1.32}
#app .scs-an{margin:1px 0 0;font-size:12.5px;line-height:1.42;color:var(--ink2)}
#app .scs-chips{display:flex;flex-wrap:wrap;gap:5px;margin:2px 0 0}
#app .scs-ch{position:relative;display:inline-flex;align-items:baseline;gap:4px;padding:3px 9px 4px;border-radius:999px;font-size:11.5px;font-weight:800;color:var(--ink);
 background-color:#f8f0e3;background-image:url("wool-surface.png");background-size:256px 256px;background-blend-mode:multiply;
 box-shadow:inset 0 1.5px 0 rgba(255,255,255,.95),inset 0 -2px 0 rgba(150,178,214,.45),0 1px 2px rgba(40,70,120,.16),0 3px 6px -3px rgba(40,70,120,.22)}
html[data-theme="night"] #app .scs-ch{background-color:#2b2452;background-image:url("wool-night-glow.png"),url("wool-night-shade.png");background-blend-mode:normal,normal;color:#efeaff;
 box-shadow:inset 0 1px 0 rgba(255,255,255,.14),inset 0 -1px 0 rgba(0,0,0,.45),0 1px 3px rgba(0,0,0,.5)}
#app .scs-ch s{text-decoration:none;font-size:9.5px;font-weight:800;opacity:.55}
#app .scs-flap{display:block;width:calc(100% + 30px);margin:14px -15px -13px;padding:11px 15px 12px;border:0;border-radius:0 0 22px 22px;
 font-family:inherit;text-align:center;cursor:pointer;color:var(--accink);
 background-color:color-mix(in srgb,var(--sc,#6d28d9) 12%,#f6ecd8);
 background-image:linear-gradient(180deg,rgba(255,255,255,.5),rgba(255,255,255,0) 40%),url("wool-surface.png");
 background-size:100% 100%,256px 256px;background-repeat:no-repeat,repeat;background-blend-mode:normal,multiply;
 box-shadow:inset 0 2px 0 rgba(255,255,255,.75),inset 0 3px 6px -4px rgba(92,70,42,.5),inset 0 -2px 0 rgba(120,92,52,.16)}
html[data-theme="night"] #app .scs-flap{color:var(--accink);background-color:color-mix(in srgb,var(--sc,#a78bfa) 26%,#1b1638);
 background-image:linear-gradient(180deg,rgba(255,255,255,.10),rgba(255,255,255,0) 46%),url("wool-night-glow.png"),url("wool-night-shade.png");
 background-size:100% 100%,256px 256px,256px 256px;background-repeat:no-repeat,repeat,repeat;background-blend-mode:normal,normal,normal;
 box-shadow:inset 0 2px 0 rgba(255,255,255,.10),inset 0 3px 6px -4px rgba(0,0,0,.6),inset 0 -2px 0 rgba(0,0,0,.4)}
#app .scs-flap b{display:block;font-size:12.5px;font-weight:800}
#app .scs-flap em{display:block;margin-top:1px;font-style:normal;font-size:10px;font-weight:700;opacity:.62}
#app .scs-flap::before{content:"";position:absolute;left:10px;right:10px;top:3px;height:0;border-top:1.5px dashed rgba(120,95,60,.42)}
html[data-theme="night"] #app .scs-flap::before{border-top-color:rgba(200,190,255,.26)}
#app .scs-fold{display:block;width:100%;margin:12px 0 -4px;padding:8px 0 9px;border:0;border-radius:12px;cursor:pointer;font-family:inherit;
 font-size:11px;font-weight:800;color:var(--accink);background:transparent;box-shadow:inset 0 0 0 1.5px rgba(120,95,60,.26)}
html[data-theme="night"] #app .scs-fold{box-shadow:inset 0 0 0 1.5px rgba(200,190,255,.22)}
#app .scs-ab{display:flex;gap:6px;align-items:baseline;font-size:12.5px;line-height:1.4;color:var(--ink2)}
#app .scs-ab b{font-size:12.5px;font-weight:800;color:var(--accink)}
`;

(function(){
 if(document.getElementById("scs-sheet"))return;
 const s=document.createElement("style");s.id="scs-sheet";s.textContent=SCS_CSS;document.head.appendChild(s);
})();

/* The open state lives in the per-lecture view store the other lane owns; this screen only reads it
   when it draws and writes it when he taps. No second store, no second key, no copy of the state.
   With no lecture open the read is false and the write does nothing, which is the rule he gave. */
function scPanelOpen(){
 try{return !!(window.__vsPanel&&window.__vsPanel("fullkeys"))}catch(e){return false}
}
function scSheetToggle(){
 var open=scPanelOpen();
 try{if(window.__vsPanel)window.__vsPanel("fullkeys",!open)}catch(e){}
 render();
}

function scSheetHtml(sid){
 const r=scData(sid), m=SC_MNE[sid]||[];
 const abbr=r.abbr||[], kw=r.kw||[], focus=r.focus||[], facts=r.facts||[];
 const nAll=abbr.length+kw.length, open=scPanelOpen();
 let n=0, h=`<div class="scs-card">`;
 h+=`<div class="scs-hd"><b>${ICO('bolt')} اختصارات المحاضرة · Shortcuts</b><i>كل اللي تراجعه قبل الامتحان · كله من المحاضرة نفسها</i></div>`;
 if(m.length){
  n++;
  h+=`<div class="scs-sec"><em>0${n}</em><span>حيل للحفظ · Memory tricks</span><b>${m.length}</b><i></i></div>`;
  h+=m.map((x,i)=>`<div class="scs-r"><span class="scs-n">${i+1}</span><div class="scs-b"><div class="scs-t">${x[0]}</div><div class="scs-c">${x[1]}</div><div class="scs-a">${x[2]}</div></div></div>`).join("");
 }
 if(facts.length){
  n++;
  h+=`<div class="scs-sec"><em>0${n}</em><span>أرقام وقواعد · Quick facts</span><b>${facts.length}</b><i></i></div>`;
  h+=facts.map(c=>`<div class="scs-r"><div class="scs-b"><div class="scs-q">${c.f}</div><div class="scs-an">${c.b}</div></div></div>`).join("");
 }
 if(focus.length){
  n++;
  h+=`<div class="scs-sec"><em>0${n}</em><span>كلمات بتتكرر · Exam words</span><b>${focus.length}</b><i></i></div>`;
  h+=`<div class="scs-chips">`+focus.map(x=>`<span class="scs-ch">${x.w} <s>×${x.n}</s></span>`).join("")+`</div>`;
 }
 if(nAll&&open){
  n++;
  h+=`<div class="scs-sec"><em>0${n}</em><span>كلمات مفتاحية ومصطلحات · Full list</span><b>${nAll}</b><i></i></div>`;
  if(abbr.length)h+=abbr.map(x=>`<div class="scs-r"><div class="scs-b"><div class="scs-ab"><b>${x.a}</b><span>= ${x.f}</span></div></div></div>`).join("");
  h+=kw.map(x=>`<div class="scs-r"><div class="scs-b"><div class="scs-t">${x.t}</div><div class="scs-an">${x.e}</div>${x.a?`<div class="scs-a">${x.a}</div>`:""}</div></div>`).join("");
  h+=`<button class="scs-fold" data-vs-panel="fullkeys" onclick="scSheetToggle()">اطوِ القائمة</button>`;
 }else if(nAll){
  h+=`<button class="scs-flap" data-vs-panel="fullkeys" onclick="scSheetToggle()"><b>كل الكلمات والمصطلحات · ${nAll}</b><em>افتح القائمة الكاملة</em></button>`;
 }
 return h+`</div>`;
}

function shortcuts(sid){return scSheetHtml(sid);}


/* hook the new tab into the app without touching the main file */
(function(){
 const _th=tabsHtml;
 tabsHtml=function(sid){
  const h=_th(sid);
  const k="onclick=\"setTab('notes')\"";
  const i=h.indexOf(k);
  if(i<0)return h;
  const e=h.indexOf("</button>",i)+9;
  return h.slice(0,e)+`<button class="${tab==="sc"?"on":""}" onclick="setTab('sc')"><span class="ti">${ICO('bolt')}</span> اختصار</button>`+h.slice(e);
 };
 const _pg=prog;
 prog=function(sid){return tab==="sc"?shortcuts(sid):_pg(sid)};
})();

/* Where each screen was left: the scroll offset and the tab it was on. The scroll listener keeps
   the screen on show up to date; the back button reads that entry back when it returns there. */
window.__bkMem={};

/* A screen is built from innerHTML, so its height is only final after the first frame: put the
   scroll back now, then again on the next frame, then once more after it. */
window.__bkScroll=function(k){
 var m=window.__bkMem[k],y=m?m.y:0;
 function put(){try{window.scrollTo(0,y)}catch(e){}}
 put();requestAnimationFrame(function(){put();setTimeout(put,80)});
};

/* ---------- the phone's back button ----------
   Every screen the app moves forward to is a history entry of its own, and the browser's own
   traversal is what the button does. Nothing is pushed from inside the popstate handler: a push
   made there is not reliable in a WebView, and a back button that works once and then stops is
   exactly what that looks like. The entry also carries the screen's key, so the press says which
   screen to show instead of the app guessing from an internal stack. */
(function(){
if(window.__bk)return;
window.__bk=1;
var mem=window.__bkMem;
var trail=[],idx=0,pop=0,lastKey=null;
/* the overlays that are open right now, the entries each was given, and the two counters that keep
   one close from taking a second entry with it */
var bkOpen=[],bkGuard=0,bkSkip=0,bkGuardT=0,bkHold=0;

function keyOf(){return cur===null?"null":String(cur)}
function keep(){try{var k=keyOf(),m=mem[k]||(mem[k]={y:0,t:"learn"});m.y=Math.round(window.scrollY||0);m.t=tab}catch(e){}}
addEventListener("scroll",keep,{passive:true});

function show(k){
 var m=mem[k]||null;
 cur=k==="null"?null:k;tab=(m&&m.t)||"learn";
 DR=null;ER=null;qi=0;qscore=0;qmiss=[];qlock=false;fi=0;flipped=false;deck=null;ri=0;rshown=false;rdeck=null;
 render();
 window.__bkScroll(k);
}

/* a forward step adds an entry; the back button takes one away */
window.__bkSync=function(){
 var n=keyOf();
 if(n===lastKey)return;
 lastKey=n;
 if(pop)return;
 /* An overlay's entry is spent the moment the same tap that closes the overlay also moves to a
    screen: the settings sheet's المعمل row closes the sheet and opens the lab in one press, and the
    profile sheet's gear closes itself and opens the settings. The entry the overlay was given is
    that screen's now, so it is relabelled rather than a second one pushed on top of it. Pushing
    leaves the overlay's entry buried under the new screen, and the press after that takes the new
    screen away instead of the overlay - which is why the lab, reached the only way it can be
    reached, lost its own entry and the press below it left the app. */
 var st=history.state||{};
 if(st.o&&!document.querySelector(".fov,.shov")){
  try{history.replaceState({s:n},"")}catch(e){}
  trail.length=idx+1;trail.push(n);idx=trail.length-1;return}
 trail.length=idx+1;trail.push(n);idx=trail.length-1;
 try{history.pushState({s:n},"")}catch(e){}
};

function closeTop(){
 /* One press closes one thing, top-most first: the fullscreen figure or 3D viewer, then a dialog
    or the share sheet, then the cumulative review, the word sheet and the pomodoro panel. The tour
    is last because it only runs on its own, over an otherwise empty screen. The review sheet and
    the figure viewer carry entries of their own and close themselves, so neither is listed here. */
 var o=[function(){if(typeof fullV!=="undefined"&&fullV){killFull();return true}},
 /* The overlay on top, not the first one in the page. A sheet opened over another sheet - the exam
    screen, the data screen, the pomodoro screen over the settings, the settings over the profile -
    sits after it in the page, and taking the first one closed the sheet underneath while the screen
    he was looking at stayed exactly where it was: a press that looks like nothing happened. It is
    closed through its own close when it has one, so whatever the overlay has to put back is put
    back. */
 function(){var a=document.querySelectorAll(".fov,.shov"),e=a.length?a[a.length-1]:null;
  if(e){var i=e.id;if(i&&typeof ovClose==="function")ovClose(i);else e.remove();return true}},
 function(){var c=document.getElementById("crScrim");if(c&&getComputedStyle(c).display!=="none"){if(window.__crClose)window.__crClose();else c.remove();return true}},
 function(){var s=document.getElementById("sp-sheet");if(s&&getComputedStyle(s).display!=="none"){var d=document.getElementById("sp-dim");if(d)d.dispatchEvent(new MouseEvent("click",{bubbles:true}));return true}},
 function(){var p=document.getElementById("pm-panel");if(p&&getComputedStyle(p).display!=="none"){if(window.pomoOpen)window.pomoOpen(false);return true}},
 function(){var t=document.getElementById("tourcard");if(t&&getComputedStyle(t).display!=="none"){tourEnd();return true}}];
 for(var i=0;i<o.length;i++){try{if(o[i]())return true}catch(e){}}return false}

/* One step up, asked for by a button inside a sheet. It is the same press the phone's back makes:
   the entry the sheet was given is taken back, the popstate handler closes the sheet that is open,
   and the screen underneath is the one he came from. A sheet with no entry of its own has nothing
   to take back, so whatever is open on top is closed in place. */
window.__bkStep=function(){
 try{var st=history.state||{};if(st.o){history.back();return true}}catch(e){}
 return closeTop()};

/* A sheet that is closed by the same press that opens a screen does not take its entry back: the
   screen is drawn on that entry instead, so the press after the screen is the screen below it and
   no spent entry is left behind. The count covers the sheets that one press closes; it is cleared
   on the next task, so a sheet that never came cannot leave it standing. */
window.__bkHold=function(n){bkHold=n||1;setTimeout(function(){bkHold=0},0)};
/* Escape is the keyboard's back press: one press closes the top overlay only, through the same
   history entry the phone's back button would take, so no dead entry is left behind. */
addEventListener("keydown",function(e){
 if(e.key!=="Escape")return;
 if(!document.querySelector(".fov,.shov,#pm-panel,#crScrim,#sp-sheet,#tourcard"))return;
 e.preventDefault();window.__bkStep()});

addEventListener("popstate",function(){
 if(bkGuard>0){bkGuard--;return}    /* a close took back the entry it had pushed: nothing to close */
 var st=history.state||{},k=(typeof st.s==="string")?st.s:null;
 if(closeTop()){
  bkSkip++;                         /* the overlay this press closed must not take a second entry */
  /* the press closed something that was open on top. A fullscreen figure carries an entry of its
     own, so the entry we landed on is the screen underneath: that is the screen we are on. */
  if(k!==null){var c=trail.lastIndexOf(k);if(c>=0){idx=c;trail.length=c+1;lastKey=k}}
  return}
 if(k===null)return;                 /* below the app's first entry: let the browser leave */
 var j=trail.lastIndexOf(k);
 if(j<0)return;
 pop=1;try{show(k)}finally{pop=0}
 idx=j;trail.length=j+1;lastKey=k;
});

/* An overlay that opens over the app is given a history entry of its own, so the phone's back
   button closes it and he stays exactly where he was. Before this, on the app's first entry there
   was nothing to take away and the button left the app instead of closing the sheet in front of
   him. Closing an overlay by its own button takes its entry back with it, so the two stay in step
   and no dead press is left behind. Nothing is pushed from inside the popstate handler: the entry
   is pushed here, from the change that opened the overlay. */
(function(){
 var IDS={crScrim:1,"pm-panel":1,"sp-sheet":1};
 function isOv(n){return !!(n&&n.nodeType===1&&((n.classList&&(n.classList.contains("fov")||n.classList.contains("shov")))||IDS[n.id]))}
 function overlays(){
  var out=[],a=document.querySelectorAll(".fov,.shov"),i,e;
  for(i=0;i<a.length;i++)out.push(a[i]);
  for(i in IDS){e=document.getElementById(i);
   if(e&&getComputedStyle(e).display!=="none"&&e.getClientRects().length)out.push(e)}
  return out}
 function scan(){
  var now=overlays(),i,j,e,hit;
  for(i=bkOpen.length-1;i>=0;i--){
   hit=false;for(j=0;j<now.length;j++)if(now[j]===bkOpen[i].el)hit=true;
   if(hit)continue;
   e=bkOpen.splice(i,1)[0];
   if(!e.pushed)continue;
   if(bkHold>0){bkHold--;continue}   /* the screen that replaces this sheet is drawn on its entry */
   if(bkSkip>0){bkSkip--;continue}
   /* Only an entry that is still the top one can be taken back here. When the same tap closed the
      overlay and moved to a screen, that entry has already been relabelled for the screen (__bkSync),
      and a back() now would take the screen away instead of the overlay. */
   if(!(history.state&&history.state.o))continue;
   bkGuard++;clearTimeout(bkGuardT);
   bkGuardT=setTimeout(function(){bkGuard=0},900);
   try{history.back()}catch(x){bkGuard--}}
  for(i=0;i<now.length;i++){
   hit=false;for(j=0;j<bkOpen.length;j++)if(bkOpen[j].el===now[i])hit=true;
   if(hit)continue;
   var rec={el:now[i],pushed:false};
   try{history.pushState({s:keyOf(),o:1},"");rec.pushed=true}catch(x){}
   bkOpen.push(rec)}}
 function relevant(ms){
  for(var i=0;i<ms.length;i++){var m=ms[i],a,r,j;
   if(m.type==="childList"){
    a=m.addedNodes;for(j=0;j<a.length;j++)if(isOv(a[j]))return true;
    r=m.removedNodes;for(j=0;j<r.length;j++)if(isOv(r[j]))return true}
   else if(m.target&&IDS[m.target.id])return true}
  return false}
 try{
  new MutationObserver(function(ms){if(relevant(ms))scan()})
   .observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["style","class"]});
 }catch(e){}
})();

/* The app's own way up walks the same entries: back one, back two, however far the screen it is
   going to sits below. A screen that was never visited has no entry, so it is shown in place and
   the current entry is relabelled - no dead press is left behind. */
function upTo(target){
 for(var i=idx-1;i>=0;i--){if(trail[i]===target){history.go(i-idx);return true}}
 return false}
function upNow(fn,target,args){
 pop=1;var r;try{r=fn.apply(window,args)}finally{pop=0}
 try{history.replaceState({s:target},"")}catch(e){}
 trail.length=idx+1;trail[idx]=target;lastKey=target;
 return r}

(function(){
 var gs=window.goSubj;
 if(gs)window.goSubj=function(s){
  var t="subj:"+s;
  /* only a lecture of that subject is "up" from here; from anywhere else this is a step forward */
  var up=(cur!==null&&String(cur)!==t&&String(cur).indexOf(s)===0);
  if(!up)return gs.apply(window,arguments);
  if(upTo(t))return;
  return upNow(gs,t,arguments)};
 var gh=window.goHome;
 if(gh)window.goHome=function(){
  if(cur===null)return gh.apply(window,arguments);
  if(upTo("null"))return;
  return upNow(gh,"null",arguments)};
 /* the welcome tour has no entry of its own; give it one so the first press closes it */
 var ts=window.tourStart;
 if(ts)window.tourStart=function(){
  var r=ts.apply(window,arguments);
  try{history.pushState({s:keyOf(),o:1},"")}catch(e){}
  return r};
})();

lastKey=keyOf();trail=[lastKey];idx=0;
try{history.replaceState({s:lastKey},"")}catch(e){}
/* The page restores scroll itself, so the browser's own guess is off: on the phone it does not
   happen at all, and on the web it would land wherever it liked after we already put it back. */
try{history.scrollRestoration="manual"}catch(e){}
var _r=render;render=function(){var r=_r.apply(this,arguments);window.__bkSync();return r};
})();

/* ---------- where he was: the tab, the section, and the list he had opened ----------
   Every lecture screen is drawn again from innerHTML on every render, and goLec starts a lecture on
   tab "learn" with window.scrollTo(0,0). So the tab he was on, the section he had reached and any
   list he had opened were thrown away the moment he went out to the lecture list and came back in:
   he landed on section 1 of Learn. The tab strip's own sideways scroll was the only thing kept, and
   only for as long as he stayed in the lecture.

   What is kept now, per lecture, in localStorage:
     - the tab he was on,
     - inside each tab, the element that was at the top of the screen and how far into it he was.
   An element plus an offset, not a pixel count: the figures above a section load and grow after the
   first frame, and a pixel count drifts while an anchor does not.

   The open state of a list is kept in memory only, for as long as the lecture is open, and dropped
   the moment he leaves it - which is the rule he gave for the full list in Shortcuts. */
(function(){
if(window.__vs)return;window.__vs=1;
var KEY="my3go.view.v1";
var MEM={},OPEN={},busy=0,self=0,raf=0,pt=0;
try{MEM=JSON.parse(localStorage.getItem(KEY)||"{}")||{}}catch(e){MEM={}}
/* The open lists live in the app's own session, keyed by lecture, so a reload the app does to
   itself keeps them and a cold start does not. Nothing here outlives the session. */
var OK="my3go.open.v1";
try{OPEN=JSON.parse(sessionStorage.getItem(OK)||"{}")||{}}catch(e){OPEN={}}
function opSave(){try{sessionStorage.setItem(OK,JSON.stringify(OPEN))}catch(e){}}
function isLec(k){try{return !!(k&&typeof DATA!=="undefined"&&DATA[k])}catch(e){return false}}
function rec(lid){var r=MEM[lid];if(!r)r=MEM[lid]={t:"",p:{}};if(!r.p)r.p={};return r}
function persist(){clearTimeout(pt);pt=setTimeout(function(){try{localStorage.setItem(KEY,JSON.stringify(MEM))}catch(e){}},200)}
/* The children that carry the screen. The tab strip is stuck to the top edge, so it is the first
   child at the top of every screen and it sits the same 10px from the top at every scroll position:
   anchoring on it wrote the same entry for every tab and the way back always landed at the top of
   the tab, which is the "back to section 1" he reported. It is a control, not content. */
function kids(){
 var a=[].slice.call(document.querySelectorAll("#app > *")),out=[],i,e,cs;
 for(i=0;i<a.length;i++){
  e=a[i];
  try{cs=getComputedStyle(e)}catch(_){cs=null}
  if(cs&&(cs.position==="sticky"||cs.position==="fixed"))continue;
  out.push(e);
 }
 return out;
}
function where(){
 var a=kids(),i,r,best=null;
 for(i=0;i<a.length;i++){
  r=a[i].getBoundingClientRect();
  if(r.bottom<=4)continue;                              /* above the screen */
  if(r.top<=8){best={i:i,o:-Math.round(r.top)};continue} /* the one covering the top edge */
  if(!best)best={i:i,o:-Math.round(r.top)};              /* the first one below it */
  break;
 }
 return best||{i:-1,o:0};
}
/* The heading he is reading, so the way back can name the place instead of counting pixels. A list
   that was open when he left and is closed when he returns takes its own section with it; the
   heading is what survives that, and the count of headings tells us where it sat. */
function secEls(){return [].slice.call(document.querySelectorAll("#app .scs-sec, #app .ph, #app .ntier, #app .nuh, #app .card > h2, #app .card > h3"))}
/* The tab strip is stuck to the top of the screen, so the first ~60px of the page sit behind it:
   the heading he is reading is the one below the strip, not the one the strip covers. vtop() is
   that line, measured off the strip itself so it follows its real height in either theme. */
function vtop(){
 var a=[].slice.call(document.querySelectorAll("#app > *")),i,e,cs,r;
 for(i=0;i<a.length;i++){
  e=a[i];try{cs=getComputedStyle(e)}catch(_){cs=null}
  if(!cs||(cs.position!=="sticky"&&cs.position!=="fixed"))continue;
  try{r=e.getBoundingClientRect()}catch(_){continue}
  if(r.bottom>0&&r.bottom<200)return Math.round(r.bottom);
 }
 return 0;
}
function sect(){
 var a=secEls(),i,r,top=vtop(),best=null;
 for(i=0;i<a.length;i++){
  r=a[i].getBoundingClientRect();
  if(!r.height&&!r.width)continue;   /* inside something collapsed: it has no place on the screen */
  if(r.top<=top+2){best={i:i,o:top-Math.round(r.top),t:(a[i].innerText||"").replace(/\s+/g," ").trim().slice(0,60),id:a[i].id||""};continue}
  break;
 }
 return best;
}
function save(){
 if(!isLec(cur))return;
 /* The app scrolls the new screen to the top on the way in. That scroll is not him moving: while a
    restore is in flight it would write the top of the page over the place he is being returned to. */
 if(Date.now()<busy)return;
 var t=(typeof tab==="string")?tab:"learn",w=where(),q=sect(),r=rec(cur);
 r.t=t;r.p[t]={y:Math.round(window.scrollY||0),i:w.i,o:w.o,st:q?q.t:"",si:q?q.i:-1,so:q?q.o:0,sid:q?(q.id||""):""};persist();
}
function spot(lid,t){var r=MEM[lid];return (r&&r.p&&r.p[t])||null}
function put(lid,t){
 var m=spot(lid,t);if(!m)return;
 var y=null,a,el,i,hit=null,top=vtop(),hi=-1;
 /* 1. the heading itself: the same place on the page, whatever grew above it. A heading that
      carries an id is found by it; the same words can head two sections, so a text match takes
      the one nearest the count that was written down, never simply the first. */
 if(m.st){
  var h=secEls();
  if(m.sid){for(i=0;i<h.length;i++){if(h[i].id===m.sid&&h[i].getBoundingClientRect().height){hi=i;break}}}
  if(hi<0){
   var near=-1,nd=1e9;
   for(i=0;i<h.length;i++){
    var rr=h[i].getBoundingClientRect();
    if(!rr.height&&!rr.width)continue;
    if((h[i].innerText||"").replace(/\s+/g," ").trim().slice(0,60)!==m.st)continue;
    if(near<0)near=i;
    var dd=Math.abs(i-(m.si<0?0:m.si));
    if(dd<nd){nd=dd;hi=i}
   }
   if(hi<0&&near>=0)hi=near;
  }
  if(hi>=0)hit=h[hi];
  if(!hit&&m.si>=0&&h.length){var k=Math.min(m.si,h.length-1);hit=h[k];
   y=Math.round(hit.getBoundingClientRect().top+Math.round(window.scrollY||0))-top}
  else if(hit)y=Math.round(hit.getBoundingClientRect().top+Math.round(window.scrollY||0))-top+m.so;
 }
 /* 2. the card that held it, 3. the pixel count */
 if(y==null&&m.i>=0){a=kids();el=a[m.i];
  if(el)y=Math.round(el.getBoundingClientRect().top+Math.round(window.scrollY||0))+m.o}
 if(y==null)y=m.y;
 if(y==null)return;
 var max=Math.max(0,document.documentElement.scrollHeight-window.innerHeight);
 if(y>max)y=max;                       /* a screen that is still growing cannot be scrolled past */
 if(y<0)y=0;
 if(Math.abs((window.scrollY||0)-y)<6)return;
 self=1;try{window.scrollTo(0,y)}catch(e){}
 setTimeout(function(){self=0},80);
}
function top(){
 if(!(window.scrollY||0))return;
 self=1;try{window.scrollTo(0,0)}catch(e){}
 setTimeout(function(){self=0},80);
}
/* The figures above the anchor arrive after the first frame and push it down, and on a slow
   connection they can arrive after the ladder has finished. While a restore is in flight the
   screen's own growth re-puts the anchor, so the page stays on the section he was reading for as
   long as it is still growing. His first touch stops it, like every other put. */
var ro=null;
function watchGrow(lid,t){
 try{
  if(!window.ResizeObserver)return;
  if(!ro)ro=new ResizeObserver(function(){if(Date.now()<busy)put(lid,t)});
  ro.disconnect();
  var a=document.getElementById("app");
  if(a)ro.observe(a);
 }catch(e){}
}
function unwatch(){try{if(ro)ro.disconnect()}catch(e){}}
function restore(lid,t,full){
 if(!isLec(lid))return;
 /* A tab he has not read yet opens at its top. Without this it kept whatever pixel the tab he came
    from was at, clamped into the new page - the reason Notes and Shortcuts used to open half way
    down when he switched from Learn. */
 if(!spot(lid,t)){if(full)top();return}
 busy=Date.now()+3000;
 watchGrow(lid,t);
 /* The figures above the anchor load after the first frame and push it down. Each put reads the
    anchor again, so the screen stays on the section he was reading while the page grows. */
 var d=full?[0,80,300,700,1200,1900,2700]:[0,120,400];
 for(var i=0;i<d.length;i++)(function(ms){setTimeout(function(){if(Date.now()<busy)put(lid,t)},ms)})(d[i]);
}
/* He takes over the moment he touches the screen: the put ladder stops and his finger wins. */
addEventListener("scroll",function(){
 if(self)return;
 if(!raf){raf=requestAnimationFrame(function(){raf=0;save()})}
},{passive:true});
["touchstart","pointerdown","wheel","keydown"].forEach(function(e){
 addEventListener(e,function(){busy=0;unwatch()},{passive:true})});

/* The open state of a list, for anything that draws a list he can open. One read, one write, and it
   is scoped to the lecture he is in:
     window.__vsPanel("fullkeys")        -> is it open
     window.__vsPanel("fullkeys", true)  -> open it (false closes it)
   The store is emptied when he leaves the lecture, so a list never has to clean up after itself. */
window.__vsPanel=function(id,on){
 var lid=(typeof cur==="undefined"?null:cur);
 if(!isLec(lid))return false;
 var o=OPEN[lid]||(OPEN[lid]={});
 if(on===undefined)return !!o[id];
 o[id]=!!on;opSave();return o[id];
};

/* A reload the app does to itself - the shell pull after a deploy, a new service worker taking
   over, the phone swapping in a new copy - throws the running screen away and lands him on the home
   screen, mid-lecture. The screen is written down on the way out and reopened on the way back, once,
   and only for a reload: a cold start still opens at home. */
var RK="my3go.resume";
function markResume(){
 try{
  if(isLec(cur))sessionStorage.setItem(RK,JSON.stringify({l:String(cur),t:(typeof tab==="string")?tab:"learn",ts:Date.now()}));
  else sessionStorage.removeItem(RK);
 }catch(e){}
}
function resumeAfterReload(){
 try{
  var nav=performance.getEntriesByType&&performance.getEntriesByType("navigation")[0];
  if(!nav||nav.type!=="reload")return;
  var m=JSON.parse(sessionStorage.getItem(RK)||"null");
  sessionStorage.removeItem(RK);
  if(!m||!m.l||Date.now()-(+m.ts||0)>120000)return;
  var tries=0;
  (function wait(){
   tries++;
   if(typeof cur==="undefined"||!window.__appPainted||!isLec(m.l)){if(tries<60)setTimeout(wait,150);return}
   goLec(m.l,m.t||"learn");
  })();
 }catch(e){}
}

/* The render hook: a list he opened is open again before the screen is drawn, and the section he was
   reading is put back after it. Entering a lecture (or changing tab) gets the full ladder because the
   screen's height is only final once the figures have loaded; a re-draw of the same tab gets one put. */
/* His rule: a list stays open for as long as he has that lecture open, and a lecture entered
   fresh starts closed. KEEP_ON_RETURN is what "as long as he has the lecture open" means once he
   has been out to the lecture list and come back: true keeps the lecture's own view, so he returns
   to the list exactly as he left it; false drops it the moment he leaves, the sentence read
   literally, and a lecture re-entered starts closed. One line either way. */
var KEEP_ON_RETURN=false;
var lastCur=null,lastTab=null;
var _r=window.render;
render=function(){
 var lid=(typeof cur==="undefined"?null:cur),t=(typeof tab==="string")?tab:"learn";
 if(isLec(lid))notesTop=!!(OPEN[lid]&&OPEN[lid].notesAll);
 var out=_r.apply(this,arguments);
 var entry=(lid!==lastCur||t!==lastTab);
 if(lastCur&&lastCur!==lid&&!KEEP_ON_RETURN){delete OPEN[lastCur];opSave()}
 lastCur=lid;lastTab=t;
 if(isLec(lid))restore(lid,t,entry);
 return out;
};

/* Entering a lecture: come back to the tab he was on, then to the section inside it. goLec ends with
   window.scrollTo(0,0), so the restore is put on the frame after it. */
var _gl=window.goLec;
window.goLec=function(lid,t){
 save();
 var want=t||"learn";
 var out=_gl.call(window,lid,want);
 restore(lid,want,true);
 return out;
};
var _st=window.setTab;
window.setTab=function(t){save();var out=_st.apply(window,arguments);restore(cur,t,true);return out};
var _gs=window.goSubj;
window.goSubj=function(){save();return _gs.apply(window,arguments)};
var _gh=window.goHome;
window.goHome=function(){save();return _gh.apply(window,arguments)};

/* The one list that opens and closes inside a lecture today is the Notes list (الأهم بس / عرض الكل).
   It follows the same rule: open stays open for this lecture, and a lecture entered fresh starts
   closed. A list built later - the full keyword list in Shortcuts - takes the same store. */
var _tn=window.toggleNotesTop;
window.toggleNotesTop=function(){
 var lid=(typeof cur==="undefined"?null:cur);
 if(isLec(lid)){var o=OPEN[lid]||(OPEN[lid]={});o.notesAll=!notesTop;opSave()}
 return _tn.apply(window,arguments);
};
addEventListener("pagehide",function(){save();markResume();unwatch()});
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden"){save();markResume()}});
resumeAfterReload();
})();
