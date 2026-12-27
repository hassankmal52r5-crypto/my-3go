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
        f: "felt_np1_13.webp", slide: 13, minw: 660,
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
    + '.tblcard{margin:12px 0 4px;border:1px solid var(--tbl-line);border-radius:14px;overflow:hidden;background:var(--tbl-card,#fff);box-shadow:0 1px 2px rgba(76,29,149,.05)}'
    + '.tblcard .tblttl{padding:10px 12px 9px;font-size:13px;font-weight:700;color:var(--tbl-ttl,#3b2a6b);background:var(--tbl-ttl-bg,#f7f5ff);border-bottom:1px solid var(--tbl-line);line-height:1.45}'
    + '.tblcard .tblscroll{overflow-x:auto;-webkit-overflow-scrolling:touch}'
    + 'table.slidetbl{border-collapse:collapse;width:100%;min-width:100%;font-size:13px;line-height:1.42;color:var(--tbl-ink);background:var(--tbl-card,#fff);direction:ltr;text-align:left}'
    + 'table.slidetbl thead th{background:linear-gradient(135deg,#2563eb,#7c3aed);color:#fff;font-weight:700;font-size:12.5px;letter-spacing:.2px;padding:9px 10px;text-align:left;vertical-align:bottom;white-space:nowrap}'
    + 'table.slidetbl tbody td{padding:8px 10px;border-top:1px solid var(--tbl-line);vertical-align:top}'
    /* a value and its unit stay on one line: the table scrolls sideways rather than breaking
       "1.17-133 MV" into a number and a stray MV on the next line */
    + 'table.slidetbl:not(.wide) tbody td{white-space:nowrap}'
    /* the row's name stays in view while the table scrolls sideways, so the reader never loses
       which row a value belongs to */
    + 'table.slidetbl:not(.wide) tbody td:first-child{position:sticky;left:0;z-index:2;background:var(--tbl-card,#fff)}'
    + 'table.slidetbl:not(.wide) tbody tr.alt td:first-child{background:var(--tbl-alt,#f8f6ff)}'
    + 'table.slidetbl:not(.wide) tbody tr:active td:first-child{background:#f1ecff}'
    + 'table.slidetbl:not(.wide) thead th:first-child{position:sticky;left:0;z-index:3}'
    + 'table.slidetbl:not(.wide) thead th{white-space:nowrap}'
    + 'table.slidetbl tbody tr.alt td{background:var(--tbl-alt,#f8f6ff)}'
    + 'table.slidetbl tbody td:first-child{font-weight:600;color:var(--tbl-ttl,#3b2a6b)}'
    + 'table.slidetbl tbody td+td{font-variant-numeric:tabular-nums}'
    + '.tblcard .tblgroups{padding:0}'
    + '.tblcard .tblgrp{padding:9px 12px;border-top:1px solid var(--tbl-line)}'
    + '.tblcard .tblgrp:first-child{border-top:0}'
    + '.tblcard .tblgh{font-size:12.5px;font-weight:700;color:var(--tbl-ttl,#3b2a6b);letter-spacing:.2px;margin-bottom:3px}'
    + '.tblcard .tblgh .gh-ar{display:none}'
    + '.tblcard .tblgl.gl-ar{display:none;direction:rtl;text-align:right}'
    + '.show-ar .tblcard .tblgl.gl-ar{display:block}'
    + '.show-ar .tblcard .tblgrp.bi .tblgl.gl-en{display:none}'
    + '.show-ar .tblcard .tblgh .gh-en{display:none}'
    + '.show-ar .tblcard .tblgh .gh-ar{display:block}'
    + '.tblcard .tblgl{font-size:13px;line-height:1.6;color:var(--tbl-ink)}'
    + '.tblcard .tblgl .gl-ar{display:none}'
    + '.show-ar .tblcard .tblgl .gl-en{display:none}'
    + '.show-ar .tblcard .tblgl .gl-ar{display:inline}'
    + '.show-ar .tblcard .tblgl{direction:rtl;text-align:right}'
    + 'table.slidetbl{border-collapse:separate;border-spacing:0}'
    + '.tblcard table.slidetbl tbody tr.t0{background:#eef2ff}'
    + '.tblcard table.slidetbl tbody tr.t0 td:first-child{color:#3730a3}'
    + '.tblcard table.slidetbl tbody tr.t1{background:#fef3c7}'
    + '.tblcard table.slidetbl tbody tr.t1 td:first-child{color:#92400e}'
    + '.tblcard table.slidetbl tbody tr.t2{background:#d1fae5}'
    + '.tblcard table.slidetbl tbody tr.t2 td:first-child{color:#065f46}'
    + '.tblcard table.slidetbl tbody tr.t3{background:#ffe4e6}'
    + '.tblcard table.slidetbl tbody tr.t3 td:first-child{color:#9f1239}'
    + '.tblcard table.slidetbl tbody tr.t4{background:#dbeafe}'
    + '.tblcard table.slidetbl tbody tr.t4 td:first-child{color:#1e40af}'
    + '.tblcard table.slidetbl tbody tr.t5{background:#ffedd5}'
    + '.tblcard table.slidetbl tbody tr.t5 td:first-child{color:#9a3412}'
    + '.tblcard table.slidetbl tbody tr td{background:transparent;border-top:0}'
    + '.tblcard table.slidetbl tbody tr{height:auto}'
    + '.tblcard table.slidetbl tbody tr td:first-child{border-radius:9px 0 0 9px}'
    + '.tblcard table.slidetbl tbody tr td:last-child{border-radius:0 9px 9px 0}'
    + '.tblcard table.slidetbl tbody tr td:only-child{border-radius:9px}'
    + '.tblcard .tblgrp.g0{background:#eef2ff}'
    + '.tblcard .tblgrp.g0 .tblgh{color:#3730a3}'
    + '.tblcard .tblgrp.g1{background:#fef3c7}'
    + '.tblcard .tblgrp.g1 .tblgh{color:#92400e}'
    + '.tblcard .tblgrp.g2{background:#d1fae5}'
    + '.tblcard .tblgrp.g2 .tblgh{color:#065f46}'
    + '.tblcard .tblgrp.g3{background:#ffe4e6}'
    + '.tblcard .tblgrp.g3 .tblgh{color:#9f1239}'
    + '.tblcard .tblgrp.g4{background:#dbeafe}'
    + '.tblcard .tblgrp.g4 .tblgh{color:#1e40af}'
    + '.tblcard .tblgrp.g5{background:#ffedd5}'
    + '.tblcard .tblgrp.g5 .tblgh{color:#9a3412}'
    + '.tblcard .tblgrp{border-radius:9px;margin:6px 8px}'
    + '.tblcard table.slidetbl.kv{width:100%}'
    /* a rewritten table is laid out to the width it is given, never to the width of its text: fixed
       layout plus a 100% width means it cannot overflow whatever column it lands in, and a long
       definition wraps instead of being cut off at the card edge */
    + 'table.slidetbl.wrap{table-layout:fixed;width:100%;min-width:0}'
    + 'table.slidetbl.wrap tbody td,table.slidetbl.wrap thead th{white-space:normal;overflow-wrap:anywhere;word-break:break-word}'
    + 'table.slidetbl.wrap tbody td:first-child{position:static;background:transparent;white-space:normal;width:34%}'
    + 'table.slidetbl.wrap tbody tr{background-clip:padding-box}'
    /* one continuous band per row: no sticky first cell painting a second shade, no divider */
    + 'table.slidetbl.kv tbody td:first-child{position:static;background:transparent}'
    + 'table.slidetbl.kv tbody td{border-left:0!important;border-right:0!important;background:transparent!important}'
    + 'table.slidetbl.kv tbody tr{background-clip:padding-box}'
    + '.tblcard table.slidetbl.kv td{border:0;padding:7px 10px;vertical-align:top}'
    + '.tblcard table.slidetbl.kv td.kvk{font-weight:700;white-space:nowrap}'
    + '.tblcard table.slidetbl.kv td.kvv{text-align:right;font-variant-numeric:tabular-nums}'
    + '.tblcard table.slidetbl.kv td.kvk .gl-ar{display:none}'
    + '.show-ar .tblcard table.slidetbl.kv td.kvk .gl-en{display:none}'
    + '.show-ar .tblcard table.slidetbl.kv td.kvk .gl-ar{display:inline}'
    + '.show-ar .tblcard table.slidetbl.kv td.kvv{direction:ltr;text-align:left;unicode-bidi:isolate}'
    + '.tblcard .tblgrp:first-child{border-top:0}'
    + '.tblcard .tblnotes{padding:8px 12px 10px;font-size:11.5px;color:#6b7280;line-height:1.6;border-top:1px solid #ece9f8;background:#fcfbff}'
    + '.tblcard .tblnotes div+div{margin-top:2px}'
    + '@media (max-width:600px){'
    + 'table.slidetbl.wide{min-width:0!important;display:block;width:100%}'
    + 'table.slidetbl.wide thead{display:none}'
    + 'table.slidetbl.wide tbody{display:block;padding:0 8px 6px}'
    /* one record is one tinted block, and its height comes from what is in it: a label-value line
       that wraps makes the block taller, never clips */
    + 'table.slidetbl.wide tr{display:block;padding:8px 10px;border-top:0;border-radius:9px;margin:6px 0;height:auto}'
    + 'table.slidetbl.wide tr.alt{background:transparent}'
    + 'table.slidetbl.wide td{display:block;border:0;padding:2px 0;font-size:12.5px;line-height:1.45;height:auto;overflow:visible;white-space:normal;text-align:right}'
    + 'table.slidetbl.wide td:first-child{display:block;font-size:13.5px;font-weight:700;margin-bottom:3px;border-radius:0!important;text-align:left}'
    + 'table.slidetbl.wide td[data-l]:before{content:attr(data-l);float:left;font-size:11.5px;letter-spacing:0;text-transform:none;color:inherit;opacity:.8;font-weight:600;margin:0;max-width:58%}'
    + 'table.slidetbl.wide td[data-l]{font-weight:700;font-variant-numeric:tabular-nums;min-height:1.45em}'
    + 'table.slidetbl.wide td sup{font-size:.72em;vertical-align:super;line-height:0}'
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

  /* Arabic pairs, keyed by table then by the figure key it belongs to. A cell is [english, arabic]
     or [english, null]: null means the cell is a symbol, a number or a unit and prints once in both
     languages, which is what a bare cell must do - never an empty string. */
  var ARPAIRS = {"bio1": {"note": "group items: [english, arabic]; null arabic means the item is a symbol and stays bare", "fixes": [{"where": "ar prose, line 2", "before": "الدهون والمية والبروتينات والجلايكوجين والمعادن.", "after": "الدهون والماء والبروتينات والجلايكوجين والمعادن.", "why": "المية colloquial for water, term should be الماء"}, {"where": "ar prose, line 4", "before": "...والأعضاء الحشوية والباقي والعضم.", "after": "...والأعضاء الحشوية والباقي والعظم.", "why": "العضم colloquial spelling of العظم in a list of anatomical terms"}, {"where": "ar prose, line 5", "before": "المستوى الخامس الجسم كله: المستويات الأربعة اللي فوقه مجتمعة.", "after": "المستوى الخامس، الجسم كله: المستويات الأربعة السابقة مجتمعة.", "why": "اللي فوقه is colloquial inside a term list; the other four lines are standard"}], "groups": [{"group": "Atomic", "ha": "الذري", "pairs": [["N, Ca, P, K, Na, Cl", null], ["H", null], ["C", null], ["O", null]]}, {"group": "Molecular", "ha": "الجزيئي", "pairs": [["Lipid", "الدهون"], ["Water", "الماء"], ["Proteins", "البروتينات"], ["Glycogen", "الجلايكوجين"], ["Minerals", "المعادن"]]}, {"group": "Cellular", "ha": "الخلوي", "pairs": [["Adipocytes", "الخلايا الدهنية"], ["Cells", "الخلايا"], ["Extracellular fluid", "السائل خارج الخلوي"], ["Extracellular solids", "المواد الصلبة خارج الخلوية"]]}, {"group": "Tissue-system", "ha": "الأنسجة والأجهزة", "pairs": [["Adipose tissue", "النسيج الدهني"], ["Skeletal muscle", "العضلات الهيكلية"], ["Visceral organs and residual", "الأعضاء الحشوية والباقي"], ["Skeleton", "العظم"]]}, {"group": "Whole body", "ha": "الجسم كله", "pairs": [["the body itself, the four levels above taken together", "الجسم كله، المستويات الأربعة اللي فوقه مجتمعة"]]}]}, "bio3": {"bio3n_01": {"head": [["Radiation", "الإشعاع"], ["Energy", "الطاقة"], ["Relative LET value (keV/&micro;m)", "قيمة النقل الخطي للطاقة النسبية (keV/&micro;m)"]], "rows": [[["250 kV X-ray", "أشعة إكس ٢٥٠ كيلوفولت"], ["250 kV", null], ["3", null]], [["3 MV X-ray", "أشعة إكس ٣ ميغافولت"], ["3 MV", null], ["0.3", null]], [["Cobalt 60", "الكوبالت-٦٠"], ["1.17&ndash;133 MV", null], ["0.3", null]], [["Beta 10 kV", "بيتا ١٠ كيلوفولت"], ["10 kV", null], ["2.3", null]], [["Beta 1 MV", "بيتا ١ ميغافولت"], ["1 MV", null], ["0.25", null]], [["Neutron 2.5 MV", "النيوترون ٢٫٥ ميغافولت"], ["2.5 MV", null], ["20", null]], [["Neutron 19 MV", "النيوترون ١٩ ميغافولت"], ["19 MV", null], ["7", null]], [["Proton 2 MV", "البروتون ٢ ميغافولت"], ["2 MV", null], ["16", null]], [["Alpha 5 MV", "جسيمات ألفا ٥ ميغافولت"], ["5 MV", null], ["100", null]]]}, "bio3n_02": {"head": [["Radiation type", "نوع الإشعاع"], ["Energy interval", "مجال الطاقة"], ["Weighting factor = quality", "عامل الترجيح = عامل الجودة"]], "rows": [[["Photon (gamma and X-rays)", "الفوتون (أشعة جاما وأشعة إكس)"], ["All energy levels", "كل مستويات الطاقة"], ["1", null]], [["Electron", "الإلكترون"], ["All energy levels", "كل مستويات الطاقة"], ["1", null]], [["Neutron", "النيوترون"], ["&lt;10 kV", null], ["5", null]], [["Neutron", "النيوترون"], ["10&ndash;100 kV", null], ["10", null]], [["Neutron", "النيوترون"], ["100 kV&ndash;2 MV", null], ["20", null]], [["Neutron", "النيوترون"], ["2&ndash;20 MV", null], ["10", null]], [["Neutron", "النيوترون"], ["&gt;20 MV", null], ["5", null]], [["Proton", "البروتون"], ["&gt;20 MV", null], ["5", null]], [["Alpha particles, heavy nuclei", "جسيمات ألفا والأنوية الثقيلة"], ["All energy levels", "كل مستويات الطاقة"], ["20", null]]]}, "bio3n_03": {"head": [["Tissue", "النسيج"], ["Tissue weighting factor (W<sub>T</sub>)", "عامل ترجيح النسيج (W<sub>T</sub>)"]], "rows": [[["Gonads", "الغدد التناسلية"], ["0.20", null]], [["Lung, bone marrow, stomach, colon", "الرئة ونخاع العظم والمعدة والقولون"], ["0.12", null]], [["Thyroid, liver, esophagus, breast, bladder", "الغدة الدرقية والكبد والمريء والثدي والمثانة"], ["0.05", null]], [["Bone surface", "سطح العظم"], ["0.01", null]], [["Skin", "الجلد"], ["0.01", null]], [["Other organs", "أعضاء أخرى"], ["0.05", null]], [["Total", "المجموع"], ["1", null]]]}, "bio3n_06": {"head": [["Class", "الصنف"], ["Cells and tissues", "الخلايا والأنسجة"]], "rows": [[["The most sensitive", "الأكثر حساسية"], ["Lymphocyte<br>Immature hematopoietic cells<br>Intestinal epithelium<br>Spermatogonia<br>Ovarian follicle cells", "الخلايا اللمفية<br>الخلايا المكوّنة للدم غير الناضجة<br>الظهارة المعوية<br>الخلايا المنوية الأم<br>خلايا الجريب المبيضي"]], [["Sensitive", "حساسة"], ["Bladder epithelium<br>Esophagus epithelium<br>Gastric mucosa<br>Epidermal epithelium<br>Optic lens epithelium", "ظهارة المثانة<br>ظهارة المريء<br>الغشاء المخاطي المعدي<br>الظهارة البشروية<br>ظهارة عدسة العين"]], [["Moderately sensitive", "متوسطة الحساسية"], ["Endothelium<br>Growing bone and cartilage<br>Fibroblast<br>Glial cells<br>Mammary gland epithelium<br>Lung epithelium<br>Renal epithelium<br>Hepatic epithelium<br>Pancreas epithelium<br>Thyroid epithelium<br>Surrenal gland epithelium", "البطانة الوعائية<br>العظم والغضروف الناميان<br>الأرومات الليفية<br>الخلايا الدبقية<br>ظهارة الغدة الثديية<br>ظهارة الرئة<br>ظهارة الكلية<br>ظهارة الكبد<br>ظهارة البنكرياس<br>ظهارة الغدة الدرقية<br>ظهارة الغدة الكظرية"]], [["Less sensitive", "أقل حساسية"], ["Mature erythrocyte<br>Muscle cell<br>Mature connective tissue<br>Mature bone and cartilage<br>Ganglion cell", "الكريات الحمراء الناضجة<br>الخلية العضلية<br>النسيج الضام الناضج<br>العظم والغضروف الناضجان<br>الخلية العقدية"]]]}}, "np1": {"np1_13": {"head": [["Particle", "الجسيم"], ["Symbol", "الرمز"], ["Charge<sup>a</sup>", "الشحنة<sup>a</sup>"], ["Mass<sup>b</sup>", "الكتلة<sup>b</sup>"], ["Mass (kg)", "الكتلة (kg)"], ["Energy (MeV)", "الطاقة (MeV)"], ["Relative mass", "الكتلة النسبية"]], "rows": [[["Proton", "البروتون"], ["p", null], ["+1", null], ["1.007276", null], ["1.6726 &times; 10<sup>&minus;27</sup>", null], ["938.272", null], ["1,836", null]], [["Neutron", "النيوترون"], ["n", null], ["0", null], ["1.008665", null], ["1.6749 &times; 10<sup>&minus;27</sup>", null], ["939.573", null], ["1,839", null]], [["Electron", "الإلكترون"], ["e<sup>&minus;</sup>", null], ["1", null], ["0.000548", null], ["9.1093 &times; 10<sup>&minus;31</sup>", null], ["0.511", null], ["1", null]]], "notes": [["<sup>a</sup> Unit charge 1.6 &times; 10<sup>&minus;19</sup> coulombs", "<sup>a</sup> وحدة الشحنة ١٫٦ &times; 10<sup>&minus;19</sup> كولوم"], ["<sup>b</sup> Mass expressed in universal mass unit (mass of 1/12 of <sup>12</sup>C atom)", "<sup>b</sup> الكتلة بوحدة الكتلة الذرية الموحّدة (كتلة ١/١٢ من ذرة <sup>12</sup>C)"], ["Data from Particles and Nuclei (1999)", null]]}}, "np3": {"np3_18": {"title": ["Table 11-2 &middot; Quantities and Units Used in Nuclear Medicine", "جدول ١١-٢ &middot; المقادير والوحدات المستخدمة في الطب النووي"], "head": [["Quantity", "المقدار"], ["Syst&egrave;me International (SI) Unit", "وحدة النظام الدولي (SI)"], ["Conventional Unit", "الوحدة التقليدية"], ["Equivalence", "التكافؤ"], ["Meaning", "المعنى"]], "rows": [[["Activity", "النشاط"], ["becquerel (Bq)", "البيكريل (Bq)"], ["curie (Ci)", "الكوري (Ci)"], ["1 Bq = 2.7 &times; 10<sup>&minus;11</sup> Ci", null], ["Number of disintegrations of radioactive material per second", "عدد التحللات للمادة المشعة في الثانية"]], [["Absorbed dose ionizing", "الجرعة الممتصة من الإشعاع المؤين"], ["gray (Gy)", "الغراي (Gy)"], ["rad", "الراد (rad)"], ["1 Gy = 100 rad", null], ["Energy absorbed from radiation per unit mass of absorber", "الطاقة الممتصة من الإشعاع لكل وحدة كتلة من المادة الماصة"]], [["Exposure by", "التعرض"], ["coulombs per kilogram (C/kg)", "الكولوم لكل كيلوغرام (C/kg)"], ["roentgen (R)", "الرونتغن (R)"], ["1 C/kg = 3.9 &times; 10<sup>3</sup> R", null], ["Amount of charge liberated ionizing radiation per unit mass of air", "مقدار الشحنة التي يحررها الإشعاع المؤين لكل وحدة كتلة من الهواء"]], [["Dose equivalent", "الجرعة المكافئة"], ["sievert (Sv)", "السيفرت (Sv)"], ["rem", "الريم (rem)"], ["1 Sv = 100 rem", null], ["Absorbed dose times the quality factor (Dose &times; QF)", "الجرعة الممتصة مضروبة في عامل الجودة (الجرعة &times; QF)"]]]}}, "np5": {"np5_6": {"head": [["Generator", "المولّد"], ["Parent t<sub>&frac12;</sub>", "عمر نصف النواة الأم t<sub>&frac12;</sub>"], ["Daughter t<sub>&frac12;</sub>", "عمر نصف النواة الابنة t<sub>&frac12;</sub>"], ["Daughter E<sub>&gamma;</sub> (%)", "طاقة جاما للابنة E<sub>&gamma;</sub> (٪)"]], "rows": [[["<sup>99</sup>Mo&ndash;<sup>99m</sup>Tc", null], ["2.78 d", null], ["6 hr", null], ["140 keV (90)", null]], [["<sup>81</sup>Rb&ndash;<sup>81m</sup>Kr", null], ["4.7 hr", null], ["13 sec", null], ["190 keV (65)", null]], [["<sup>113</sup>Sn&ndash;<sup>113m</sup>In", null], ["115 d", null], ["1.7 min", null], ["393 keV (64)", null]], [["<sup>68</sup>Ge&ndash;<sup>68</sup>Ga", null], ["280 d", null], ["68 min", null], ["511 keV (176)", null]], [["<sup>62</sup>Zn&ndash;<sup>62</sup>Cu", null], ["9.3 hr", null], ["9.8 min", null], ["511 keV (196)", null]], [["<sup>82</sup>Sr&ndash;<sup>82</sup>Rb", null], ["25 d", null], ["1.3 min", null], ["511 keV (192)", null]]]}}, "np11": {"np11_5": {"title": ["Table 2 &middot; Quantitative risks of damage to fetal brain from irradiation at post-ovulatory age 8&ndash;15 weeks (after UNSCEAR 1993)", "جدول ٢ &middot; المخاطر الكمية لتلف دماغ الجنين من التعرض للإشعاع في عمر ٨&ndash;١٥ أسبوعًا بعد الإباضة (عن UNSCEAR ١٩٩٣)"], "head": [["Damage", "الضرر"], ["Risk<sup>&dagger;</sup> from exposure to 1 Gy", "الخطر<sup>&dagger;</sup> من التعرض لجرعة ١ غراي"]], "rows": [[["Serious mental retardation", "التخلف العقلي الشديد"], ["Increased from 0.8% to 40%", "يزيد من ٠٫٨٪ إلى ٤٠٪"]], [["IQ", "حاصل الذكاء (IQ)"], ["Loss of 25&ndash;30 percentage points", "فقدان ٢٥&ndash;٣٠ نقطة مئوية"]], [["School performance", "الأداء الدراسي"], ["50th percentile reduced to 10th percentile", "ينزل من المئين الخمسين إلى المئين العاشر"]], [["Unprovoked seizure in absence of serious mental retardation", "نوبة صرع غير مستثارة في غياب التخلف العقلي الشديد"], ["Increased 25 times at ages 2 years and over", "يزيد ٢٥ ضعفًا في عمر سنتين وأكثر"]]], "notes": [["<sup>&dagger;</sup> Risk linearly proportional to dose.", "<sup>&dagger;</sup> الخطر يتناسب خطيًا مع الجرعة."]]}}};

  function style() {
    try {
      if (document.getElementById('tbl-css')) return;
      var s = document.createElement('style');
      s.id = 'tbl-css'; s.textContent = CSS;
      (document.head || document.documentElement).appendChild(s);
    } catch (e) {}
  }

  /* the Arabic arrives as pairs keyed by table and figure key; fold it into the entries so the
     renderer has one shape to draw, and never replace the English with anything but itself */
  (function mergePairs() {
    for (var key in ARPAIRS) {
      var list = TBL[key];
      if (!list) continue;
      for (var i = 0; i < list.length; i++) {
        var e = list[i];
        var add = ARPAIRS[key][e.f];
        if (!add) continue;
        if (add.head) e.head = add.head;
        if (add.rows) e.rows = add.rows;
        if (add.groups) {
          e.groups = [];
          for (var g = 0; g < add.groups.length; g++) {
            var gr = add.groups[g];
            e.groups.push({ h: gr.group, ha: gr.ha, items: gr.pairs });
          }
        }
      }
    }
  })();

  function strip(s) {
    if (Object.prototype.toString.call(s) === '[object Array]') s = s[0];
    return String(s).replace(/<sup[\s\S]*?<\/sup>/gi, '').replace(/<[^>]+>/g, '').trim();
  }
  /* The six exposure-factor labels are symbols - kV, mAs, FFD, Focus, Grid, Film - so a lecture
     writes them once and has nothing to translate beside them. Arabic mode hides the English half
     of a label, so the key column of those cards came out as six empty boxes with the values
     against them and no names. The Arabic here is his own spelling, from his sentence in tech-19:
     "80 كيلو ڤولت و40 مللي أمبير ثانية ومسافة 100 سنتيمتر وبؤرة صغيرة وشبكة وفيلم عادي" -
     ڤ in كيلو ڤولت, a doubled ل in مللي, and المسافة for FFD because the long phrase will not fit
     the key column. الشبكة and الفيلم also stand in the deck's own table label layers (tech-17,
     clark-01). A label that already carries authored Arabic is never overwritten. */
  var KVLAB_AR = { kv: 'كيلو ڤولت', mas: 'مللي أمبير ثانية', ffd: 'المسافة', focus: 'البؤرة', grid: 'الشبكة', film: 'الفيلم' };
  function kvLabelAr(en, ar) {
    if (/[\u0600-\u06FF]/.test(ar || '')) return ar;
    var key = strip(en).toLowerCase().replace(/[\s.]+/g, '');
    return KVLAB_AR[key] || ar || '';
  }

  /* a cell is a string, or [english, arabic]. A null arabic is a symbol or a number: it prints once
     in both languages, because there is nothing to translate and an empty string would be a hole. */
  function cell(v) {
    if (Object.prototype.toString.call(v) !== '[object Array]') return v;
    if (!v[1]) return v[0];
    return '<span class="gl-en">' + v[0] + '</span><span class="gl-ar">' + v[1] + '</span>';
  }

  /* A list item is either a symbol, which stays as it is in both languages, or a word, which needs
     its Arabic beside it: a student reads Arabic first, and an English word under an Arabic heading
     is the thing that looks unfinished. An item given as [en, ar] prints one or the other; an item
     that is a bare string is the same in both. */
  function itemsHtml(grp) {
    var out = [];
    for (var i = 0; i < grp.items.length; i++) {
      var it = grp.items[i];
      if (Object.prototype.toString.call(it) === '[object Array]') {
        out.push('<span class="gl-en">' + it[0] + '</span><span class="gl-ar">' + (it[1] || it[0]) + '</span>');
      } else {
        out.push(it);
      }
    }
    return out.join(' &middot; ');
  }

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
        h += '<div class="tblgrp g' + (g % 6) + (grp.ia ? ' bi' : '') + '"><div class="tblgh">' + (grp.ha ? '<span class="gh-en">' + grp.h + '</span><span class="gh-ar">' + grp.ha + '</span>' : grp.h) + '</div>'
          + '<div class="tblgl">' + itemsHtml(grp) + '</div>'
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
    /* a key-value entry is one line per attribute: label on the left, value on the right, the same
       tinted row treatment as a table. This is the shape the technique cards print in. */
    if (e.kv && e.kv.length) {
      h += '<div class="tblscroll"><table class="slidetbl kv"><tbody>';
      for (var q = 0; q < e.kv.length; q++) {
        var pair = e.kv[q];
        var lab = pair[0], val = pair[1];
        var labAr = kvLabelAr(lab, pair[2] || '');
        h += '<tr class="trow t' + (q % 6) + '"><td class="kvk"><span class="gl-en">' + lab + '</span>'
          + (labAr ? '<span class="gl-ar">' + labAr + '</span>' : '') + '</td><td class="kvv">' + val + '</td></tr>';
      }
      h += '</tbody></table></div>';
      if (e.cap) h += '<div class="figcap"><span class="cap-en">' + e.cap.en + '</span><span class="cap-ar">' + e.cap.ar + '</span></div>';
      h += '</div>';
      return h;
    }
    var labels = e.labels || e.head.map(strip);
    h += '<div class="tblscroll"><table class="slidetbl' + (e.minw ? ' wide' : '') + (e.wrap ? ' wrap' : '') + '"' + (e.minw ? ' style="min-width:' + e.minw + 'px"' : '') + '><thead><tr>';
    for (var i = 0; i < e.head.length; i++) h += '<th>' + cell(e.head[i]) + '</th>';
    h += '</tr></thead><tbody>';
    for (var r = 0; r < e.rows.length; r++) {
      /* the table itself prints what the slide prints: no Arabic in its rows, no per-row line.
         The Arabic explanation of the table sits under it in one box, like every other block. */
      h += '<tr class="trow' + (r % 2 ? ' alt' : '') + ' t' + (r % 6) + '">';
      for (var c = 0; c < e.rows[r].length; c++) h += '<td' + (c && labels[c] ? ' data-l="' + labels[c] + '"' : '') + '>' + cell(e.rows[r][c]) + '</td>';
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
    if (!e.noCap) h += '<button type="button" class="tblcap" onclick="openPic(\'' + e.f + '\')">جدول من سلايد ' + e.slide + ' <span class="tblz">· تكبير</span></button>';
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

  /* Every table in the app is drawn by this file. A lecture that writes its own table, with a class
     or without one - 32 of the 71 tables in the deck carry no class at all, which is why matching
     table.tbl left them plain -
     gets the same card as one that carries an entry, so a table added next month comes out coloured
     without anyone registering it. A table with one body row and more than two columns is an
     exposure-factor card - six labels over six values - so it prints as one line per attribute
     instead of a six-column grid squeezed into 282 px. Nothing inside a figure drawing is touched,
     and the pass is idempotent: a re-render finds no table.tbl left to convert. */
  function rewriteTables() {
    try {
      if (typeof document === 'undefined' || !document.querySelectorAll) return;
      var nodes = document.querySelectorAll('table');
      for (var i = 0; i < nodes.length; i++) {
        var t = nodes[i];
        var host = t.parentNode;
        var inCard = false;
        for (var up = t; up; up = up.parentNode) {
          if (up.className && String(up.className).indexOf('tblcard') >= 0) { inCard = true; break; }
          if (up.tagName && (up.tagName.toLowerCase() === 'svg' || String(up.className || '').indexOf('svgfig') >= 0 || String(up.className || '').indexOf('pic') >= 0)) { inCard = true; break; }
        }
        if (inCard) continue;
        var head = [], rows = [];
        var th = t.querySelectorAll('thead th');
        for (var k = 0; k < th.length; k++) head.push(th[k].innerHTML);
        var trs = t.querySelectorAll('tbody tr');
        for (var r = 0; r < trs.length; r++) {
          var tds = trs[r].querySelectorAll('td'), row = [];
          for (var c = 0; c < tds.length; c++) row.push(tds[c].innerHTML);
          if (row.length) rows.push(row);
        }
        if (!head.length || !rows.length) continue;
        var entry;
        if (rows.length === 1 && head.length > 2) {
          /* The label cell carries its Arabic inside the same span as the English -
             <span class="lblov"><span class="lbl-en">kV</span><span class="lbl-ar">kV</span></span>.
             Passing that markup straight through as the label put the whole pair inside .gl-en, and
             Arabic mode hides .gl-en, so the key column came out empty: six values with no names
             against them. Split the two languages here and hand the Arabic over as the pair's third
             element, which is the shape card() already knows and the CSS already styles. */
          var kv = [];
          var ths = t.querySelectorAll('thead th');
          for (var q = 0; q < head.length; q++) {
            var labEn = head[q], labAr = '';
            var thEl = ths[q];
            if (thEl) {
              var arEl = thEl.querySelector('.lbl-ar');
              var enEl = thEl.querySelector('.lbl-en');
              if (arEl) {
                labAr = arEl.innerHTML;
                if (enEl) labEn = enEl.innerHTML;
              }
            }
            kv.push([labEn, rows[0][q] || '', labAr]);
          }
          entry = { noCap: 1, kv: kv };
        } else {
          entry = { noCap: 1, wrap: 1, head: head, rows: rows };
        }
        var holder = document.createElement('div');
        holder.innerHTML = card(entry);
        var cardEl = holder.firstChild;
        if (!cardEl || !host) continue;
        cardEl.setAttribute('data-tbl-rewritten', '1');
        host.replaceChild(cardEl, t);
      }
    } catch (e) {}
  }

  function patch() {
    try {
      style();
      rewriteTables();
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
  /* The figure record decides where a section's figure comes from; when that figure is a slide this
     file has typeset, the record asks for the table instead of the photograph. Exported so the one
     decision can be read by the renderer without this file having to wrap anything. */
  window.__tblCard = function (f) {
    try {
      for (var ks in TBL) {
        var L = TBL[ks];
        for (var i = 0; i < L.length; i++) if (L[i].f === f) return card(L[i]);
      }
    } catch (e) {}
    return "";
  };
  /* The figure record decides where a section's figure comes from; when that figure is a slide this
     file has typeset, the record asks for the table instead of the photograph. Exported so the one
     decision can be read by the renderer without this file having to wrap anything. */
  window.__tblCard = function (f) {
    try {
      for (var ks in TBL) {
        var L = TBL[ks];
        for (var i = 0; i < L.length; i++) if (L[i].f === f) return card(L[i]);
      }
    } catch (e) {}
    return "";
  };
  /* The figure record decides where a section's figure comes from; when that figure is a slide this
     file has typeset, the record asks for the table instead of the photograph. Exported so the one
     decision can be read by the renderer without this file having to wrap anything. */
  window.__tblCard = function (f) {
    try {
      for (var ks in TBL) {
        var L = TBL[ks];
        for (var i = 0; i < L.length; i++) if (L[i].f === f) return card(L[i]);
      }
    } catch (e) {}
    return "";
  };
  /* The figure record decides where a section's figure comes from; when that figure is a slide this
     file has typeset, the record asks for the table instead of the photograph. Exported so the one
     decision can be read by the renderer without this file having to wrap anything. */
  window.__tblCard = function (f) {
    try {
      for (var ks in TBL) {
        var L = TBL[ks];
        for (var i = 0; i < L.length; i++) if (L[i].f === f) return card(L[i]);
      }
    } catch (e) {}
    return "";
  };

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
  /* every artbl/tbl table sits in its own scroll box, so a table wider than the card scrolls
     sideways without taking the caption with it: the caption is a sibling of the table, so it
     stays where it is and never slides or clips. */
  function wrapTables() {
    var list = document.querySelectorAll('table.artbl,table.tbl');
    for (var i = 0; i < list.length; i++) {
      var t = list[i], par = t.parentElement;
      if (par && par.classList && par.classList.contains('tblsw')) continue;
      var d = document.createElement('div');
      d.className = 'tblsw';
      if (t.parentNode) { t.parentNode.insertBefore(d, t); d.appendChild(t); }
    }
  }
  setInterval(wrapTables, 250);
  window.addEventListener('load', wrapTables);

})();
