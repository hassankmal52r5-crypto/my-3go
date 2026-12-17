/* my-3go · slide tables as real tables (15 Dec)
   Every lecture that showed a table as a cropped slide photograph now renders a typeset table
   instead. Numbers, units, symbols and rows are copied from the slide exactly; a small slide
   reference stays under each table. The photograph is still in the data, it is just no longer
   the picture shown, the same way the drawn figures replaced the slide photos.

   Each entry replaces one <div class="pic"> in its lecture by wrapping picsFor, so placement,
   notes, quiz, recall and the lock are untouched. */
(function () {
  var TBL = {
    /* bio-01 section bio1_2: the five levels of body composition, as five independent lists.
       The slide's columns do not correspond to each other - an element is not "with" a tissue - so
       they are printed as headed blocks and never as a grid of rows. The lecture counts five levels
       (atomic, molecular, cellular, tissue-system, whole body), so the fifth is here too: the chart
       said it with a silhouette, the table says it in words. Arabic headings come from bio-01's own
       Arabic prose (الذري / الجزيئي / الخلوي / الأنسجة والأجهزة / الجسم كله). */
    bio1: [
      {
        f: "bio1n_01.webp",
        groups: [
          { h: "Atomic", ha: "الذري", items: ["N, Ca, P, K, Na, Cl", "H", "C", "O"] },
          { h: "Molecular", ha: "الجزيئي", items: ["Lipid", "Water", "Proteins", "Glycogen", "Minerals"] },
          { h: "Cellular", ha: "الخلوي", items: ["Adipocytes", "Cells", "Extracellular fluid", "Extracellular solids"] },
          { h: "Tissue-system", ha: "الأنسجة والأجهزة", items: ["Adipose tissue", "Skeletal muscle", "Visceral organs and residual", "Skeleton"] },
          { h: "Whole body", ha: "الجسم كله", items: ["the body itself, the four levels above taken together"], ia: ["الجسم كله، المستويات الأربعة اللي فوقه مجتمعة"] }
        ],
        ar: [
          "المستوى الذري: العناصر، وهي النيتروجين والكالسيوم والفوسفور والبوتاسيوم والصوديوم والكلور، ثم الهيدروجين والكربون والأكسجين.",
          "المستوى الجزيئي: الدهون والمية والبروتينات والجلايكوجين والمعادن.",
          "المستوى الخلوي: الخلايا الدهنية والخلايا، والسائل خارج الخلوي والمواد الصلبة خارج الخلوية.",
          "مستوى الأنسجة والأجهزة: النسيج الدهني والعضلات الهيكلية والأعضاء الحشوية والباقي والعضم.",
          "المستوى الخامس الجسم كله: المستويات الأربعة اللي فوقه مجتمعة."
        ],
        cap: {
          en: "The five levels of body composition, each a list of its own: the elements the body is built from, the compounds those elements form, the cells those compounds make up, the tissue systems those cells build, and the body those systems make.",
          ar: "مستويات تركيب الجسم الخمسة، وكل مستوى ليه ليسته لوحده: العناصر اللي الجسم مبني منها، والمركبات اللي العناصر دي بتكوّنها، والخلايا اللي المركبات دي بتبنيها، والأنسجة والأجهزة اللي الخلايا دي بتكوّنها، والجسم كله اللي بيجمعهم."
        }
      }
    ],
    bio3: [
      {
        f: "bio3n_01.webp", slide: 7,
        head: ["Radiation", "Energy", "Relative LET value (keV/&micro;m)"],
        rows: [
          ["250 kV X-ray", "250 kV", "3"],
          ["3 MV X-ray", "3 MV", "0.3"],
          ["Cobalt 60", "1.17&ndash;133 MV", "0.3"],
          ["Beta 10 kV", "10 kV", "2.3"],
          ["Beta 1 MV", "1 MV", "0.25"],
          ["Neutron 2.5 MV", "2.5 MV", "20"],
          ["Neutron 19 MV", "19 MV", "7"],
          ["Proton 2 MV", "2 MV", "16"],
          ["Alpha 5 MV", "5 MV", "100"]
        ]
      },
      {
        f: "bio3n_02.webp", slide: 11,
        head: ["Radiation type", "Energy interval", "Weighting factor = quality"],
        rows: [
          ["Photon (gamma and X-rays)", "All energy levels", "1"],
          ["Electron", "All energy levels", "1"],
          ["Neutron", "&lt;10 kV", "5"],
          ["Neutron", "10&ndash;100 kV", "10"],
          ["Neutron", "100 kV&ndash;2 MV", "20"],
          ["Neutron", "2&ndash;20 MV", "10"],
          ["Neutron", "&gt;20 MV", "5"],
          ["Proton", "&gt;20 MV", "5"],
          ["Alpha particles, heavy nuclei", "All energy levels", "20"]
        ]
      },
      {
        f: "bio3n_03.webp", slide: 15,
        head: ["Tissue", "Tissue weighting factor (W<sub>T</sub>)"],
        rows: [
          ["Gonads", "0.20"],
          ["Lung, bone marrow, stomach, colon", "0.12"],
          ["Thyroid, liver, esophagus, breast, bladder", "0.05"],
          ["Bone surface", "0.01"],
          ["Skin", "0.01"],
          ["Other organs", "0.05"],
          ["Total", "1"]
        ]
      },
      {
        f: "bio3n_06.webp", slide: 21,
        head: ["Class", "Cells and tissues"],
        rows: [
          ["The most sensitive", "Lymphocyte<br>Immature hematopoietic cells<br>Intestinal epithelium<br>Spermatogonia<br>Ovarian follicle cells"],
          ["Sensitive", "Bladder epithelium<br>Esophagus epithelium<br>Gastric mucosa<br>Epidermal epithelium<br>Optic lens epithelium"],
          ["Moderately sensitive", "Endothelium<br>Growing bone and cartilage<br>Fibroblast<br>Glial cells<br>Mammary gland epithelium<br>Lung epithelium<br>Renal epithelium<br>Hepatic epithelium<br>Pancreas epithelium<br>Thyroid epithelium<br>Surrenal gland epithelium"],
          ["Less sensitive", "Mature erythrocyte<br>Muscle cell<br>Mature connective tissue<br>Mature bone and cartilage<br>Ganglion cell"]
        ]
      }
    ],
    np1: [
      {
        f: "np1_13.webp", slide: 13, minw: 660,
        head: ["Particle", "Symbol", "Charge<sup>a</sup>", "Mass<sup>b</sup>", "Mass (kg)", "Energy (MeV)", "Relative mass"],
        rows: [
          ["Proton", "p", "+1", "1.007276", "1.6726 &times; 10<sup>&minus;27</sup>", "938.272", "1,836"],
          ["Neutron", "n", "0", "1.008665", "1.6749 &times; 10<sup>&minus;27</sup>", "939.573", "1,839"],
          ["Electron", "e<sup>&minus;</sup>", "1", "0.000548", "9.1093 &times; 10<sup>&minus;31</sup>", "0.511", "1"]
        ],
        notes: [
          "<sup>a</sup> Unit charge 1.6 &times; 10<sup>&minus;19</sup> coulombs",
          "<sup>b</sup> Mass expressed in universal mass unit (mass of 1/12 of <sup>12</sup>C atom)",
          "Data from Particles and Nuclei (1999)"
        ]
      }
    ],
    np3: [
      {
        f: "np3_18.webp", slide: 18, minw: 760,
        title: "Table 11-2 &middot; Quantities and Units Used in Nuclear Medicine",
        labels: ["Quantity", "SI unit", "Conventional unit", "Equivalence", "Meaning"],
        head: ["Quantity", "Syst&egrave;me International (SI) Unit", "Conventional Unit", "Equivalence", "Meaning"],
        rows: [
          ["Activity", "becquerel (Bq)", "curie (Ci)", "1 Bq = 2.7 &times; 10<sup>&minus;11</sup> Ci", "Number of disintegrations of radioactive material per second"],
          ["Absorbed dose ionizing", "gray (Gy)", "rad", "1 Gy = 100 rad", "Energy absorbed from radiation per unit mass of absorber"],
          ["Exposure by", "coulombs per kilogram (C/kg)", "roentgen (R)", "1 C/kg = 3.9 &times; 10<sup>3</sup> R", "Amount of charge liberated ionizing radiation per unit mass of air"],
          ["Dose equivalent", "sievert (Sv)", "rem", "1 Sv = 100 rem", "Absorbed dose times the quality factor (Dose &times; QF)"]
        ]
      }
    ],
    np5: [
      {
        f: "np5_6.webp", slide: 6, minw: 560,
        head: ["Generator", "Parent t<sub>&frac12;</sub>", "Daughter t<sub>&frac12;</sub>", "Daughter E<sub>&gamma;</sub> (%)"],
        rows: [
          ["<sup>99</sup>Mo&ndash;<sup>99m</sup>Tc", "2.78 d", "6 hr", "140 keV (90)"],
          ["<sup>81</sup>Rb&ndash;<sup>81m</sup>Kr", "4.7 hr", "13 sec", "190 keV (65)"],
          ["<sup>113</sup>Sn&ndash;<sup>113m</sup>In", "115 d", "1.7 min", "393 keV (64)"],
          ["<sup>68</sup>Ge&ndash;<sup>68</sup>Ga", "280 d", "68 min", "511 keV (176)"],
          ["<sup>62</sup>Zn&ndash;<sup>62</sup>Cu", "9.3 hr", "9.8 min", "511 keV (196)"],
          ["<sup>82</sup>Sr&ndash;<sup>82</sup>Rb", "25 d", "1.3 min", "511 keV (192)"]
        ]
      }
    ],
    np11: [
      {
        f: "np11_5.webp", slide: 5, minw: 480,
        title: "Table 2 &middot; Quantitative risks of damage to fetal brain from irradiation at post-ovulatory age 8&ndash;15 weeks (after UNSCEAR 1993)",
        head: ["Damage", "Risk<sup>&dagger;</sup> from exposure to 1 Gy"],
        rows: [
          ["Serious mental retardation", "Increased from 0.8% to 40%"],
          ["IQ", "Loss of 25&ndash;30 percentage points"],
          ["School performance", "50th percentile reduced to 10th percentile"],
          ["Unprovoked seizure in absence of serious mental retardation", "Increased 25 times at ages 2 years and over"]
        ],
        notes: ["<sup>&dagger;</sup> Risk linearly proportional to dose."]
      }
    ]
  };

  /* Why each number is what it is - one short Arabic line per row, in row order.
     Written from the lecture's own text: LET grows with charge and falls with velocity, WR/quality
     compares biological effect, WT splits effective dose across organs, Bergonie-Tribondeau sorts
     radiosensitivity by division and differentiation. Where the lecture does not give a reason the
     line says what the value means and where it comes from instead of inventing one. */
  var WHY = {
    "bio3n_01.webp": [
      "أشعة إكس 250 كيلوفولت: طاقة أقل وسرعة أقل، فالجسيم بيبطّأ بسرعة وبيسيب أيونات كتير على مسار قصير، فـ LET = 3.",
      "3 ميجافولت: كل ما الطاقة زادت السرعة زادت، فالأيونات بتتباعد على المسار والقيمة تنزل لـ 0.3.",
      "الكوبالت-60 بيطلع فوتونات طاقة عالية (1.17 و1.33 MeV) فسرعتها عالية زي 3 MV، فـ LET = 0.3.",
      "بيتا 10 كيلوفولت: إلكترون طاقته صغيرة فسرعته أقل، فبيأين بكثافة أعلى من بيتا 1 MV، فالقيمة 2.3.",
      "بيتا 1 ميجافولت: إلكترون أسرع بكتير، فكثافة الأيونات على المسار أقل، فالقيمة 0.25.",
      "نيوترون 2.5 ميجافولت: متعادل الشحنة لكنه بيضرب أنوية الهيدروجين فيطلع بروتونات كثيفة التأين، فالـ LET عالي = 20.",
      "نفس النيوترون بطاقة 19 ميجافولت: سرعة الارتدادات أكبر فالكثافة الأيونية تقل، فنزل من 20 لـ 7.",
      "بروتون 2 ميجافولت: شحنته +1 وكتلته كبيرة، فمساره قصير وبيفرّغ طاقته بكثافة، فـ LET = 16.",
      "ألفا 5 ميجافولت: جسيم ثقيل مشحون +2 وبطيء، أعلى كثافة أيونية على المسار، فـ LET = 100 keV/ميكرومتر."
    ],
    "bio3n_02.webp": [
      "الفوتونات (جاما وأشعة إكس) LET منخفض، فهي المرجع اللي بيتقاس عليه: معامل ترجيح = 1.",
      "الإلكترون والبيتا نفس المرجع، لأن LET بتاعهم منخفض زي الفوتونات، فالمعامل 1.",
      "نيوترون أقل من 10 كيلوإلكترون فولت: بطيء جدًا فأقل ضرر من النيوترونات المتوسطة، فالمعامل 5.",
      "10–100 كيلوفولت: الطاقة المتوسطة بتطلع أنوية ارتداد أكثر تأينًا، فالمعامل بيزيد لـ 10.",
      "100 كيلوفولت–2 ميجافولت: دي الطاقة اللي كثافة التأين فيها أعلى ما تكون للنيوترون، فالمعامل 20.",
      "2–20 ميجافولت: طاقة أعلى = ارتدادات أسرع وتأين أقل كثافة، فالمعامل يرجع 10.",
      "فوق 20 ميجافولت: النيوترون بقى شبه السريع جدًا، فالمعامل 5 زي الفوتونات المتشددة.",
      "بروتون فوق 20 ميجافولت: بطاقة عالية بيسلك زي النيوترون عالي الطاقة، فالمعامل 5.",
      "الألفا والأنوية الثقيلة أعلى LET، فمعاملها 20: نفس الجراي بيبقى 20 سيفرت، لأن نفس الجرعة بتعمل ضرر أكبر."
    ],
    "bio3n_03.webp": [
      "المناسل أعلى وزن (0.20) لأن الضرر فيها بينتقل للأجيال اللي بعدها، مش بس للمريض نفسه.",
      "الرئة ونقي العظم والمعدة والقولون: أعضاء كبيرة بتتعرّض بسرعة وخلاياها بتنقسم، فاحتمال السرطان فيها عالي، فكل واحد 0.12.",
      "الغدة الدرقية والكبد والمريء والثدي والمثانة: حساسية أقل من المجموعة اللي فوق، فالوزن نصّه (0.05).",
      "سطح العظم: خلاياه بتتجدد ببطء ومعدل السرطان الناتج قليل، فالوزن 0.01.",
      "الجلد بيتعرّض كتير لكن سرطان الجلد الإشعاعي نادر نسبيًا، فالوزن 0.01.",
      "بقية الأعضاء بتتقسم عليهم نسبة صغيرة (0.05) عشان المجموع يقفل على 1.",
      "المجموع لازم يساوي 1، عشان الجرعة الفعالة تفضل بنفس مقياس الجرعة المكافئة (سيفرت)."
    ],
    "bio3n_06.webp": [
      "أعلى حساسية: خلايا غير متخصصة وبتنقسم باستمرار (ليمفاويات، نقي عظم، ظهارة الأمعاء، حيوانات منوية، جريبات المبيض) — قانون برجوني وتريبوندو.",
      "حساسة: ظهارات بتتجدد بسرعة (مثانة، مريء، معدة، جلد، عدسة العين)، فالضرر بيظهر فيها أسرع من الأنسجة البطيئة.",
      "متوسطة الحساسية: خلايا بتتقسم عند الحاجة (بطانة الأوعية، عظم نامي، ليفي، دبقي، غدد)، فاستجابتها متوسطة وبتتأخر.",
      "أقل حساسية: خلايا متخصصة مش بتنقسم (كرية دم ناضجة، عضلة، نسيج ضام وعظم ناضج، عصبونات)، والضرر الأساسي فيها بيجي من الأوعية الدموية حولها."
    ],
    "np1_13.webp": [
      "البروتون: شحنة +1 وكتلة 1.007276 u يعني 938.272 MeV، أي 1836 ضعف الإلكترون — عشان كده أغلب كتلة الذرة في النواة.",
      "النيوترون: متعادل الشحنة، كتلته 1.008665 u (939.573 MeV) أكبر شوية من البروتون، ونسبته للإلكترون 1839.",
      "الإلكترون: شحنة -1 وكتلة 0.000548 u بس (0.511 MeV)، فهو المرجع اللي الباقي بيتقاس عليه = 1."
    ],
    "np3_18.webp": [
      "البيكريل = تفكك واحد في الثانية. الكوري أكبر منه بكتير (1 Ci = 3.7×10¹⁰ Bq)، فالبيكريل بيساوي 2.7×10⁻¹¹ كوري.",
      "الجراي = جول لكل كيلوجرام، والراد = 100 إرج/جرام؛ فـ 1 Gy = 100 rad، والجراي هو وحدة الجرعة الممتصة في النظام الدولي.",
      "الرونتجن بيقيس التأين في الهوا بالفوتونات بس: 1 R = 2.58×10⁻⁴ C/kg، ومقلوبها 1 C/kg = 3.9×10³ R.",
      "السيفرت = جراي × معامل الجودة، والريم = راد × Q؛ فـ 1 Sv = 100 rem، والسيفرت هو اللي بيوصف الضرر البيولوجي."
    ],
    "np5_6.webp": [
      "أشهر مولد: الموليبدنوم-99 عمره النصفي 2.78 يوم (حوالي 67 ساعة) والتكنيشيوم 6 ساعات، فبينمو تاني بعد كل سحب؛ جاما 140 keV هي اللي بتتصور بيها.",
      "الروبديوم-81 عمره 4.7 ساعة والكريبتون-81m 13 ثانية بس، فالسحب والتصوير لازم يحصلوا فورًا لأن الابنة بتختفي في ثواني.",
      "القصدير-113 عمره طويل (115 يوم) فالمولد يعيش شهور، والابنة الإنديوم-113m دقايق — مناسب للتصوير اللي محتاج تكرار.",
      "الجاليوم-68 بوزيتروني (بيتصور بيه PET) وعمره 68 دقيقة؛ الأب جرمانيوم-68 عمره 280 يوم، فالمولد بيعيش حوالي 9 شهور.",
      "النحاس-62 ابنة عمرها 9.8 دقيقة، والأب زنك-62 عمره 9.3 ساعة — توازن مناسب للسحب المتكرر في نفس اليوم.",
      "الروبديوم-82 أسرع ابنة في الجدول (1.3 دقيقة) والأب سترونشيوم-82 عمره 25 يوم، فالمولد بيفضل يشتغل شهور بس السحب والتصوير لحظيين."
    ],
    "np11_5.webp": [
      "1 جراي على المخ في الأسبوع 8–15 بعد التلقيح بيطلع التخلف العقلي الجدي من 0.8% لـ 40% — أعلى خطر في الجدول، والعلاقة خطية مع الجرعة.",
      "نفس الجرعة بتفقد الطفل 25–30 نقطة ذكاء، لأن فترة 8–15 أسبوع هي اللي فيها الهجرة العصبية وبناء القشرة.",
      "الضرر بيبان في التحصيل الدراسي: الطفل اللي كان في المئين 50 ينزل للمئين 10.",
      "التشنجات من غير تخلف عقلي جدي بتزيد 25 ضعف من عمر سنتين وطالع، لأن الجرعة بتأثر على القشرة بدرجة أخف."
    ]
  };

  var TAPWHY = (window.TAPWHY = window.TAPWHY || {});

  var CSS = ''
    + '.tblcard{margin:12px 0 4px;border:1px solid #e5e0f5;border-radius:14px;overflow:hidden;background:#fff;box-shadow:0 1px 2px rgba(76,29,149,.05)}'
    + '.tblcard .tblttl{padding:10px 12px 9px;font-size:13px;font-weight:700;color:#3b2a6b;background:#f7f5ff;border-bottom:1px solid #ece9f8;line-height:1.45}'
    + '.tblcard .tblscroll{overflow-x:auto;-webkit-overflow-scrolling:touch}'
    + 'table.slidetbl{border-collapse:collapse;width:100%;min-width:100%;font-size:13px;line-height:1.42;color:#1f2937;background:#fff;direction:ltr;text-align:left}'
    + 'table.slidetbl thead th{background:linear-gradient(135deg,#2563eb,#7c3aed);color:#fff;font-weight:700;font-size:12.5px;letter-spacing:.2px;padding:9px 10px;text-align:left;vertical-align:bottom;white-space:nowrap}'
    + 'table.slidetbl tbody td{padding:8px 10px;border-top:1px solid #ece9f8;vertical-align:top}'
    /* a value and its unit stay on one line: the table scrolls sideways rather than breaking
       "1.17-133 MV" into a number and a stray MV on the next line */
    + 'table.slidetbl:not(.wide) tbody td{white-space:nowrap}'
    /* the row's name stays in view while the table scrolls sideways, so the reader never loses
       which row a value belongs to */
    + 'table.slidetbl:not(.wide) tbody td:first-child{position:sticky;left:0;z-index:2;background:#fff}'
    + 'table.slidetbl:not(.wide) tbody tr.alt td:first-child{background:#f8f6ff}'
    + 'table.slidetbl:not(.wide) tbody tr:active td:first-child{background:#f1ecff}'
    + 'table.slidetbl:not(.wide) thead th:first-child{position:sticky;left:0;z-index:3}'
    + 'table.slidetbl:not(.wide) thead th{white-space:nowrap}'
    + 'table.slidetbl tbody tr.alt td{background:#f8f6ff}'
    + 'table.slidetbl tbody td:first-child{font-weight:600;color:#3b2a6b}'
    + 'table.slidetbl tbody td+td{font-variant-numeric:tabular-nums}'
    + '.tblcard .tblgroups{padding:0}'
    + '.tblcard .tblgrp{padding:9px 12px;border-top:1px solid #ece9f8}'
    + '.tblcard .tblgrp:first-child{border-top:0}'
    + '.tblcard .tblgh{font-size:12.5px;font-weight:700;color:#3b2a6b;letter-spacing:.2px;margin-bottom:3px}'
    + '.tblcard .tblgh .gh-ar{display:none}'
    + '.tblcard .tblgl.gl-ar{display:none;direction:rtl;text-align:right}'
    + '.show-ar .tblcard .tblgl.gl-ar{display:block}'
    + '.show-ar .tblcard .tblgrp.bi .tblgl.gl-en{display:none}'
    + '.show-ar .tblcard .tblgh .gh-en{display:none}'
    + '.show-ar .tblcard .tblgh .gh-ar{display:block}'
    + '.tblcard .tblgl{font-size:13px;line-height:1.6;color:#1f2937}'
    + '.tblcard .tblnotes{padding:8px 12px 10px;font-size:11.5px;color:#6b7280;line-height:1.6;border-top:1px solid #ece9f8;background:#fcfbff}'
    + '.tblcard .tblnotes div+div{margin-top:2px}'
    + '@media (max-width:600px){'
    + 'table.slidetbl.wide{min-width:0!important;display:block;width:100%}'
    + 'table.slidetbl.wide thead{display:none}'
    + 'table.slidetbl.wide tbody{display:block}'
    + 'table.slidetbl.wide tr{display:block;padding:10px 12px;border-top:1px solid #ece9f8}'
    + 'table.slidetbl.wide tr:first-child{border-top:0}'
    + 'table.slidetbl.wide tr.alt{background:#f8f6ff}'
    + 'table.slidetbl.wide td{display:block;border:0;padding:1px 0;font-size:12.5px;line-height:1.5}'
    + 'table.slidetbl.wide td:first-child{font-size:13.5px;margin-bottom:4px}'
    + 'table.slidetbl.wide td[data-l]:before{content:attr(data-l);display:block;font-size:10px;letter-spacing:.4px;text-transform:uppercase;color:#9a94b3;font-weight:700;margin-top:4px}'
    + '}'
    + '.tblscroll{overflow-x:auto;-webkit-overflow-scrolling:touch}'
    + '@media (max-width:600px){'
    + 'table.slidetbl:not(.wide){font-size:12px}'
    + 'table.slidetbl:not(.wide) th,table.slidetbl:not(.wide) td{padding:6px 8px}'
    + 'table.slidetbl:not(.wide) thead th{font-size:10.5px;white-space:normal}'
    + '}'
    + '.tblcap{font-size:12px;color:#8a86a0;margin:6px 2px 0;text-align:center;line-height:1.5}'
    /* the table's Arabic box is the same box that sits under every block: hidden until the section's
       language toggle is on, then shown with the same colour, radius and right border */
    + '.tblcard .tblarb{display:none;direction:rtl;text-align:right;background:#f5f3ff;border-radius:10px;padding:8px 12px;margin:8px 12px 10px;font-size:14.5px;line-height:1.7;border-right:3px solid #7c3aed}'
    + '.tblcard .tblarb div+div{margin-top:6px}'
    + '.show-ar .tblcard .tblarb{display:block}'
    + 'button.tblcap{display:block;width:100%;background:none;border:0;font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}'
    + 'button.tblcap .tblz{color:#a78bfa}'
    + 'button.tblcap:active .tblz{color:#6d28d9}'
    /* tap.js marks table rows tappable and draws a dot in the first cell; a converted table row has
       nothing to reveal, so the dot must not appear there */
    /* only a row with nothing to reveal is dot-free: a tappable row keeps its small violet cue */
    + '.tblcard tbody tr:not(.tap) td:first-child::after,.tblcard tbody tr:not(.tap) td:first-child::before{content:none!important}'
    /* the row itself is the tap target: a small violet dot after the label is the only cue */
    + 'table.slidetbl tbody tr.tap{cursor:pointer;-webkit-tap-highlight-color:transparent}'
    + 'table.slidetbl tbody tr.tap td:first-child{position:relative;padding-right:17px}table.slidetbl tbody tr.tap td:first-child::after{content:"";position:absolute;right:6px;top:15px;width:5px;height:5px;border-radius:50%;background:#a78bfa;opacity:.6}'
    + 'table.slidetbl tbody tr.tap:active td{background:#f1ecff!important}'
    + 'table.slidetbl tbody tr.tap.on td{background:#efe9ff!important}'
    + 'table.slidetbl tbody tr.tap.on td:first-child::after{background:#6d28d9;opacity:1}'
    + 'table.slidetbl tbody tr.twhy td{padding:0!important;border-top:0!important;background:#faf8ff!important}'
    + 'table.slidetbl tbody tr.twhy .whyin{display:flex;gap:8px;align-items:flex-start;padding:9px 12px;border-inline-start:3px solid #a78bfa;background:#faf8ff;font-size:12.5px;line-height:1.6;color:#3f3a5c;direction:rtl;text-align:right}'
    + 'table.slidetbl tbody tr.twhy .whyx{flex:0 0 auto;order:2;margin-inline-start:auto;border:0;background:#ede9fe;color:#6d28d9;width:22px;height:22px;border-radius:50%;font:700 13px/1 inherit;font-family:inherit;cursor:pointer}'
    + 'table.slidetbl tbody tr.twhy .whys{order:1}';

  function style() {
    try {
      if (document.getElementById('tbl-css')) return;
      var s = document.createElement('style');
      s.id = 'tbl-css'; s.textContent = CSS;
      (document.head || document.documentElement).appendChild(s);
    } catch (e) {}
  }

  function strip(s) { return String(s).replace(/<sup[\s\S]*?<\/sup>/gi, '').replace(/<[^>]+>/g, '').trim(); }

  function card(e) {
    var h = '<div class="tblcard" dir="ltr">';
    if (e.title) h += '<div class="tblttl">' + e.title + '</div>';
    /* a grouped entry is four or more independent lists, each under its own heading. It is not a
       grid: the columns of the slide do not correspond to each other, and printing them as rows
       would pair an element with a tissue that has nothing to do with it. */
    if (e.groups && e.groups.length) {
      h += '<div class="tblgroups">';
      for (var g = 0; g < e.groups.length; g++) {
        var grp = e.groups[g];
        h += '<div class="tblgrp' + (grp.ia ? ' bi' : '') + '"><div class="tblgh">' + (grp.ha ? '<span class="gh-en">' + grp.h + '</span><span class="gh-ar">' + grp.ha + '</span>' : grp.h) + '</div>'
          + '<div class="tblgl gl-en">' + grp.items.join(' &middot; ') + '</div>'
          + (grp.ia ? '<div class="tblgl gl-ar">' + grp.ia.join(' &middot; ') + '</div>' : '')
          + '</div>';
      }
      h += '</div>';
      if (e.ar && e.ar.length) {
        h += '<div class="tblarb">';
        for (var ga = 0; ga < e.ar.length; ga++) h += '<div>' + e.ar[ga] + '</div>';
        h += '</div>';
      }
      h += '</div>';
      if (e.cap) {
        h += '<div class="figcap"><span class="cap-en">' + e.cap.en + '</span><span class="cap-ar">' + e.cap.ar + '</span></div>';
      }
      return h;
    }
    var labels = e.labels || e.head.map(strip);
    h += '<div class="tblscroll"><table class="slidetbl' + (e.minw ? ' wide' : '') + '"' + (e.minw ? ' style="min-width:' + e.minw + 'px"' : '') + '><thead><tr>';
    for (var i = 0; i < e.head.length; i++) h += '<th>' + e.head[i] + '</th>';
    h += '</tr></thead><tbody>';
    for (var r = 0; r < e.rows.length; r++) {
      /* the table itself prints what the slide prints: no Arabic in its rows, no per-row line.
         The Arabic explanation of the table sits under it in one box, like every other block. */
      h += '<tr class="trow' + (r % 2 ? ' alt' : '') + '">';
      for (var c = 0; c < e.rows[r].length; c++) h += '<td' + (c && labels[c] ? ' data-l="' + labels[c] + '"' : '') + '>' + e.rows[r][c] + '</td>';
      h += '</tr>';
    }
    h += '</tbody></table></div>';
    if (e.notes && e.notes.length) {
      h += '<div class="tblnotes">';
      for (var n = 0; n < e.notes.length; n++) h += '<div>' + e.notes[n] + '</div>';
      h += '</div>';
    }
    /* an entry that carries its own Arabic lines prints them in the box under the table, which is
       hidden until the section's language toggle is on. An entry without them ships as the table
       alone: the row-by-row explanations stay in WHY for the tap-a-row panel. */
    if (e.ar && e.ar.length) {
      h += '<div class="tblarb">';
      for (var a = 0; a < e.ar.length; a++) h += '<div>' + e.ar[a] + '</div>';
      h += '</div>';
    }
    h += '</div>';
    /* the typeset table is live text, so it cannot zoom; the slide it came from can: the caption
       opens the original crop in the same full-screen viewer the figures use */
    h += '<button type="button" class="tblcap" onclick="openPic(\'' + e.f + '\')">جدول من سلايد ' + e.slide + ' <span class="tblz">· تكبير</span></button>';
    return h;
  }

  /* swap one picture block for the table, leaving the section's other pictures alone */
  function swap(h, key, html) {
    var mark = '<div class="pic" onclick="openPic(\'' + key + '\')">';
    var start = h.indexOf(mark);
    if (start < 0) return null;
    var depth = 0, i = start, end = -1;
    while (i < h.length) {
      var open = h.indexOf('<div', i), close = h.indexOf('</div>', i);
      if (close < 0) break;
      if (open >= 0 && open < close) { depth++; i = open + 4; }
      else { depth--; i = close + 6; if (depth === 0) { end = i; break; } }
    }
    if (end < 0) return null;
    return h.slice(0, start) + html + h.slice(end);
  }

  function patch() {
    try {
      style();
      if (typeof window.picsFor !== 'function') return;
      if (window.picsFor.__tbl) return;
      var orig = window.picsFor;
      var wrapped = function (sid, i) {
        if (window.__ownFigs && window.__ownFigs(sid)) return orig(sid, i);
        var h = orig(sid, i) || '';
        var list = TBL[sid];
        if (!list) return h;
        for (var k = 0; k < list.length; k++) {
          var e = list[k];
          var out = swap(h, e.f, card(e));
          if (out !== null) h = out;
        }
        return h;
      };
      wrapped.__tbl = 1;
      window.picsFor = wrapped;
    } catch (e) {}
  }

  /* The keys this file turns into tables. tapfig.js appends any figure of a lecture that the page
     did not draw, and a converted table no longer draws its slide photograph, so it has to be able
     to tell "converted on purpose" from "missing". */
  window.TBLKEYS = window.TBLKEYS || {};
  for (var ks in TBL) for (var kq = 0; kq < TBL[ks].length; kq++) window.TBLKEYS[TBL[ks][kq].f] = 1;

  patch();
  setTimeout(patch, 0);
  setTimeout(patch, 800);
  setTimeout(patch, 2000);
  window.addEventListener('load', patch);
  /* a later script replaces window.picsFor wholesale, so a one-shot wrap is lost; re-wrap whenever
     that has happened, the same way the other figure wrappers stay installed. */
  setInterval(patch, 250);

  /* if the tab painted before this file ran, paint it again so the tables are in place: once, and
     only while a converted slide is still showing as a photograph, so no section is drawn twice */
  var repainted = 0;
  function refresh() {
    try {
      if (repainted) return;
      if (document.querySelector('.tblcard')) return;
      for (var sid in TBL) {
        var list = TBL[sid];
        for (var k = 0; k < list.length; k++) {
          if (document.querySelector('img[data-f="' + list[k].f + '"]')) {
            if (typeof render === 'function') { repainted = 1; render(); }
            return;
          }
        }
      }
    } catch (e) {}
  }
  setTimeout(refresh, 1200);
  setTimeout(refresh, 3000);
})();
