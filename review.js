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
        { w: 6, t: "مركبات الجسم خمس مجموعات: lipids و water و proteins و carbohydrates و minerals. والـ water لحد {{60%}} من جسم البالغ، والـ extracellular منه بيتقسم لخمسة: interstitial و plasma و connective tissue و bone و gut. والـ proteins حوالي {{10.6}} كجم، يعني {{15.1%}} من الكتلة في الرجل المرجعي." },
        { w: 6, t: "كل organelle ووظيفتها: الـ mitochondria وحدة الطاقة وبتطلعها بكسر الروابط الكيميائية · الـ Golgi تخزين وتغليف وإفراز الـ proteins · الـ ER قنوات مواصلات وتصنيع lipids و steroid hormones · الـ lysosome إنزيمات هاضمة بتنضّف الزيادة والضرر · الـ ribosomes {{65%}} {{RNA}} و{{35%}} protein، على الـ ER وفي الـ cytoplasm، وتصنع الـ protein." },
        { w: 5, t: "شغل الـ nucleus إنها تحافظ على integrity الجينات وتتحكم في وظايف الخلية بتنظيم الـ gene expression، ومعظم المعلومة الوراثية فيها على هيئة chromosomes = {{DNA}} ملفوف على histones. والترتيب اللي بيتسأل عليه: {{DNA}} ← chromatin ← chromatids ← chromosomes." },
        { w: 3, t: "الجسم بخمس levels: atomic ← molecular ← cellular ← tissue-system ← whole body، وأكتر من {{30}} مكوّن رئيسي مرتبين عليها. الإشعاع بيأثر في كل مستوى، والنتايج بتتصاعد لفوق." },
        { w: 3, t: "الـ prokaryotic (بكتيريا وطحالب خضراء مزرقة): membrane و ribosomes، بدون nucleus وبدون membranous organelles، والـ DNA سايح في الـ cytoplasm. والـ eukaryotic: nucleus حقيقية فيها الـ chromosomes، و organelles غشائية، وبتنقسم بالـ mitosis." },
        { w: 3, t: "الـ mitosis أربع مراحل: prophase (تكثف الـ chromosomes وتكوين الـ spindle) · metaphase (اصطفاف على الـ equatorial plane) · anaphase (الـ centromeres تفك والـ chromatids تنفصل) · telophase (الـ nuclei ترجع والـ cytokinesis تخلّص)." },
        { w: 3, t: "الخلية في الـ mitosis حساسة أربع أضعاف الـ interphase: الأكتر حساسية early {{G2}} والـ mitosis، والأكتر مقاومة {{S}} و late {{G1}} و {{G0}} — لأن {{S}} فيها إنزيمات repair كتيرة." },
        { w: 2, t: "الـ radiobiology في الـ radiation oncology = التفاعل بين الـ ionizing radiation والأنظمة الحية ونتايجه. ده الـ mechanism، وهو اللي بيفسّر ليه الـ dose بتتقسم على fractions." },
        { w: 2, t: "{{O · C · H · N}} أكتر من {{95%}} من الكتلة، وزيهم {{Na · K · P · Cl · Ca · Mg · S}} بيوصلوا لأكتر من {{99.5%}} — من حوالي {{50}} عنصر طبيعي في الجسم." },
        { w: 2, t: "الـ interphase أطول مرحلة (حوالي {{22}} ساعة في خلية جلد): {{G1}} نمو وتصنيع {{RNA}} · {{S}} تضاعف الـ{{DNA}} · {{G2}} إنزيمات الانقسام والـ centrosomes تتحرك للأقطاب · {{G0}} توقف مؤقت." },
        { w: 1, t: "الـ carcinogenesis = طفرات في الـ survival والـ growth control والـ differentiation بفعل الـ oncogenes ← تكاثر غير منضبط ونقيلة." }
      ]
    }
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
    "#rvScrim .rv-body{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:8px 16px 18px}",
    "#rvScrim .rv-back{flex:none;padding:10px 16px calc(10px + env(safe-area-inset-bottom,0px));border-top:1px solid #f1eefb;background:#fff}",
    "#rvScrim .rv-back button{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:13px 16px;border:0;border-radius:14px;background:#5b21b6;color:#fff;font:800 15px system-ui,-apple-system,'Segoe UI',sans-serif;cursor:pointer;-webkit-tap-highlight-color:transparent}",
    "#rvScrim .rv-back button:active{background:#4c1d95}",
    "#rvScrim .rv-back svg{width:17px;height:17px;flex:none}",
    "#rvScrim .rv-list{list-style:none;margin:0;padding:0;counter-reset:rv}",
    "#rvScrim .rv-list li{counter-increment:rv;position:relative;padding-inline-start:31px;margin-top:10px;",
    "font-size:13px;line-height:1.7;color:#4b5563}",
    "#rvScrim .rv-list li::before{content:counter(rv);position:absolute;inset-inline-start:0;top:2px;width:21px;height:21px;",
    "border-radius:7px;background:#f3eefc;color:#5b21b6;font:800 11.5px/21px system-ui,sans-serif;text-align:center}",
    "#rvScrim .rv-list li.big{font-size:14px;line-height:1.85;color:#1f2937;margin-top:13px}",
    "#rvScrim .rv-list li.big::before{background:#5b21b6;color:#fff;top:3px}",
    "#rvScrim .rv-ltr{direction:ltr;unicode-bidi:isolate;display:inline-block}",
    "#rvScrim .rv-foot{margin-top:16px;padding-top:11px;border-top:1px dashed #e7e2f6;font-size:11.5px;color:#9aa0ac;text-align:center}",
    "@media (prefers-color-scheme:dark){#rvScrim .rv-sheet{background:#151329}#rvScrim h3{color:#e9e3ff}",
    "#rvScrim .rv-top,#rvScrim .rv-back{border-color:#2a2547}#rvScrim .rv-back{background:#151329}#rvScrim .rv-back button{background:#7c3aed}#rvScrim .rv-list li{color:#cfcbe0}#rvScrim .rv-list li.big{color:#eee9ff}}"
  ].join("");

  function style() {
    if (document.getElementById("rvCss")) return;
    var s = document.createElement("style");
    s.id = "rvCss";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  var BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';

  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>';

  function esc(t) {
    return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  /* {{...}} marks a run that must keep its own left-to-right order inside an Arabic line:
     numbers, ranges and latin terms. Everything else is plain text. */
  function rich(t) {
    return esc(t)
      .replace(/الـ /g, "الـ&nbsp;")   /* the article never gets stranded at the end of a line */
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
        '<div class="rv-back"><button type="button" id="rvBack" aria-label="رجوع للمحاضرات">' + BACK + "<span>رجوع للمحاضرات</span></button></div>" +
      "</div>";
    document.body.appendChild(scrim);
    scrim.querySelector("#rvBack").addEventListener("click", function (e) { e.stopPropagation(); close(); });
    scrim.addEventListener("click", function (e) { if (e.target === scrim) close(); });
    document.addEventListener("keydown", onKey);
  }

  function onKey(e) { if (e.key === "Escape") close(); }

  function close() {
    var s = document.getElementById("rvScrim");
    if (s) s.parentNode.removeChild(s);
    document.removeEventListener("keydown", onKey);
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
