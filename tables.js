/* my-3go · slide tables as real tables (15 Dec)
   Every lecture that showed a table as a cropped slide photograph now renders a typeset table
   instead. Numbers, units, symbols and rows are copied from the slide exactly; a small slide
   reference stays under each table. The photograph is still in the data, it is just no longer
   the picture shown, the same way the drawn figures replaced the slide photos.

   Each entry replaces one <div class="pic"> in its lecture by wrapping picsFor, so placement,
   notes, quiz, recall and the lock are untouched. */
(function () {
  var TBL = {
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

  var CSS = ''
    + '.tblcard{margin:12px 0 4px;border:1px solid #e5e0f5;border-radius:14px;overflow:hidden;background:#fff;box-shadow:0 1px 2px rgba(76,29,149,.05)}'
    + '.tblcard .tblttl{padding:10px 12px 9px;font-size:13px;font-weight:700;color:#3b2a6b;background:#f7f5ff;border-bottom:1px solid #ece9f8;line-height:1.45}'
    + '.tblcard .tblscroll{overflow-x:auto;-webkit-overflow-scrolling:touch}'
    + 'table.slidetbl{border-collapse:collapse;width:100%;min-width:100%;font-size:13px;line-height:1.42;color:#1f2937;background:#fff;direction:ltr;text-align:left}'
    + 'table.slidetbl thead th{background:linear-gradient(135deg,#2563eb,#7c3aed);color:#fff;font-weight:700;font-size:12.5px;letter-spacing:.2px;padding:9px 10px;text-align:left;vertical-align:bottom;white-space:nowrap}'
    + 'table.slidetbl tbody td{padding:8px 10px;border-top:1px solid #ece9f8;vertical-align:top}'
    + 'table.slidetbl tbody tr:nth-child(even) td{background:#f8f6ff}'
    + 'table.slidetbl tbody td:first-child{font-weight:600;color:#3b2a6b}'
    + 'table.slidetbl tbody td+td{font-variant-numeric:tabular-nums}'
    + '.tblcard .tblnotes{padding:8px 12px 10px;font-size:11.5px;color:#6b7280;line-height:1.6;border-top:1px solid #ece9f8;background:#fcfbff}'
    + '.tblcard .tblnotes div+div{margin-top:2px}'
    + '@media (max-width:600px){'
    + 'table.slidetbl.wide{min-width:0!important;display:block;width:100%}'
    + 'table.slidetbl.wide thead{display:none}'
    + 'table.slidetbl.wide tbody{display:block}'
    + 'table.slidetbl.wide tr{display:block;padding:10px 12px;border-top:1px solid #ece9f8}'
    + 'table.slidetbl.wide tr:first-child{border-top:0}'
    + 'table.slidetbl.wide tr:nth-child(even){background:#f8f6ff}'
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
    + '.tblcap{font-size:12px;color:#8a86a0;margin:6px 2px 0;text-align:center;line-height:1.5}';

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
    var labels = e.labels || e.head.map(strip);
    h += '<div class="tblscroll"><table class="slidetbl' + (e.minw ? ' wide' : '') + '"' + (e.minw ? ' style="min-width:' + e.minw + 'px"' : '') + '><thead><tr>';
    for (var i = 0; i < e.head.length; i++) h += '<th>' + e.head[i] + '</th>';
    h += '</tr></thead><tbody>';
    for (var r = 0; r < e.rows.length; r++) {
      h += '<tr>';
      for (var c = 0; c < e.rows[r].length; c++) h += '<td' + (c && labels[c] ? ' data-l="' + labels[c] + '"' : '') + '>' + e.rows[r][c] + '</td>';
      h += '</tr>';
    }
    h += '</tbody></table></div>';
    if (e.notes && e.notes.length) {
      h += '<div class="tblnotes">';
      for (var n = 0; n < e.notes.length; n++) h += '<div>' + e.notes[n] + '</div>';
      h += '</div>';
    }
    h += '</div>';
    h += '<div class="tblcap">جدول من سلايد ' + e.slide + '</div>';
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

  patch();
  setTimeout(patch, 0);
  setTimeout(patch, 800);
  setTimeout(patch, 2000);
  window.addEventListener('load', patch);
  /* if the tab painted before this file ran, paint it again so the tables are in place */
  function refresh() {
    try {
      for (var sid in TBL) {
        var list = TBL[sid];
        for (var k = 0; k < list.length; k++) {
          if (document.querySelector('img[data-f="' + list[k].f + '"]')) {
            if (typeof render === 'function') render();
            return;
          }
        }
      }
    } catch (e) {}
  }
  setTimeout(refresh, 1200);
  setTimeout(refresh, 3000);
})();
