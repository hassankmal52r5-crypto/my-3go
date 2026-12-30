/* search.js - one word search across a subject, or across all of them.

   Additive by design, the same way review.js is additive: its own file, its own styles (every
   class prefixed s3-), its own overlay node on <body>, and it replaces no render function and
   writes no progress key. Nothing in app-core.js, app-features.js, notes-unified.js, tap.js,
   tables.js or index.html's markup is edited.

   Why it lives on <body> and not in #app: the inline-gloss painter in app-features.js walks
   `#app .card` and matches `data-sec`, so a snippet drawn as a card would have glosses injected
   into it. The tap-a-word sheet, the figure hotspots and the table row taps are all delegated
   from the document, so a body-level overlay never sees them. And an overlay cannot lose its
   input when a lecture file lands in the background and the page re-renders.

   What it indexes, all of it already in memory at runtime, so there is nothing to download:
     - the Learn-tab prose blocks, English and Arabic      (2,063)
     - the section terms                                   (2,055)
     - the Doctor questions                                (878)
     - the recall items                                    (943)
     - the Notes-tab prose                                 (4,150)   [missing from the old attempt]
   Not indexed on purpose: figure captions and the 8 typeset tables have no stable anchor to open,
   and dict_ar.json is a dictionary, which the tap-a-word sheet already serves.

   Three repairs over the dead block in app-features.js, each measured on the live build:
     1. its cache stamped on window.__LEC_STATE.loaded, which lec/loader.js writes once and which
        sat at 0 while all 65 lectures were in memory, so it would have frozen an empty index.
        Here the count is read live from DATA on every open.
     2. Arabic was matched by raw substring: «أشعة» 46 hits, «اشعه» 0. Folded on both sides
        (hamza, taa marbuta, alef maqsura, taaweel, tashkeel) the same query returns 46.
     3. the Notes tab prose was absent from the index entirely.

   The index is built when the sheet opens and dropped when it closes: 40 ms for all seven
   subjects on a desktop, under 3 ms for one, and no permanent memory cost. */
(function () {
  if (window.__S3) return;
  window.__S3 = 1;

  /* Locked lectures. "hide" is the rule the app ships today: a hit in a lecture the order rule
     still holds back is counted but not shown. "show" lists the row with the lecture and section
     and a lock, never the snippet, and tapping it gives the app's own lock message. Flip this one
     word when he decides; nothing else changes. */
  var LOCK_MODE = "show";

  var DIAC1 = /[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/;
  var DIACG = /[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g;

  /* One fold for the index and for the query, so both sides speak the same alphabet. */
  function fold(s) {
    return String(s == null ? "" : s)
      .replace(DIACG, "")
      .replace(/[\u0623\u0625\u0622\u0671]/g, "\u0627")
      .replace(/\u0649/g, "\u064A")
      .replace(/\u0629/g, "\u0647")
      .replace(/\u0624/g, "\u0648")
      .replace(/\u0626/g, "\u064A")
      .toLowerCase();
  }
  function txt(x) {
    return String(x == null ? "" : x)
      .replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
      .replace(/\s+/g, " ").trim();
  }
  function esc(x) {
    return String(x == null ? "" : x).replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function icon(n) { try { return window.ic ? window.ic(n) : ""; } catch (e) { return ""; } }
  function subjOf(lid) { return String(lid).replace(/\d+$/, ""); }
  function subjName(k) { try { return (SUBJECTS[k] && SUBJECTS[k].name) || k; } catch (e) { return k; } }
  function subjKeys() {
    try { if (window.__SUBJORDER && window.__SUBJORDER.length) return window.__SUBJORDER.slice(); } catch (e) {}
    try { return Object.keys(SUBJECTS); } catch (e) { return []; }
  }
  function lecList(k) { try { return builtLecs(k) || []; } catch (e) { return []; } }
  function loadedCount() {
    var n = 0, k;
    try { for (k in DATA) { if (DATA[k] && DATA[k].sections && DATA[k].sections.length) n++; } } catch (e) {}
    return n;
  }
  function totalLectures() {
    try { return (window.__LEC_MANIFEST.lectures || []).length; } catch (e) { return 0; }
  }

  /* ---------------- the index ---------------- */
  var cache = null;

  function rowsFor(one) {
    var rows = [], keys = one ? [one] : subjKeys(), i, j, n;
    for (i = 0; i < keys.length; i++) {
      var sk = keys[i], L = lecList(sk);
      for (j = 0; j < L.length; j++) {
        var lid = L[j], d = DATA[lid];
        if (!d || !d.sections) continue;
        var locked = false;
        try { locked = !!(window.lecLocked && window.lecLocked(lid)); } catch (e) {}
        var lec = d.lec || d.name || lid;

        (d.sections || []).forEach(function (sec) {
          var head = txt(sec.title_en) || "Section";
          (sec.blocks || []).forEach(function (b, bi) {
            var t = txt(b.en);
            if (!t) return;
            rows.push(row(lid, sk, "note", sec.id, bi, -1, "Notes", head, t, txt([].concat(b.ar == null ? "" : b.ar).join(" ")), locked, lec));
          });
          (sec.terms || []).forEach(function (tm) {
            var t = txt(tm[0]) + " - " + txt(tm[1]);
            rows.push(row(lid, sk, "term", sec.id, -1, -1, "Term", head, t, txt(tm[2]), locked, lec));
          });
        });
        (d.quiz || []).forEach(function (q, qi) {
          var t = txt(q.q) + " · " + txt((q.o || []).join(" · ")) + " · " + txt(q.w);
          rows.push(row(lid, sk, "quiz", "", -1, qi, "Doctor", "Question " + (qi + 1), t, "", locked, lec));
        });
        (d.recall || []).forEach(function (q, qi) {
          var t = txt(q.q) + " · " + txt(q.a);
          rows.push(row(lid, sk, "recall", "", -1, qi, "Recall", "Recall " + (qi + 1), t, "", locked, lec));
        });
        /* The Notes tab prose. One row per paragraph, so a hit opens on the paragraph itself. */
        (d.notes || []).forEach(function (p, ni) {
          if (!p) return;
          var body = txt(p.p || ""), h = txt(p.h || "");
          if (!body && !h) return;
          rows.push(row(lid, sk, "prose", p.sec || "", -1, ni, "Notes tab", h || "Notes", h ? h + ". " + body : body, txt(p.ar || ""), locked, lec));
        });
      }
    }
    return rows;
  }

  function row(lid, sk, kind, sec, b, qi, lab, head, t, ar, locked, lec) {
    var ft = fold(t), fa = fold(ar || ""), fh = fold(head || "");
    return { lid: lid, sk: sk, kind: kind, sec: sec, b: b, qi: qi, lab: lab, head: head,
             t: t, ar: ar, ft: ft, fa: fa, locked: locked, lec: lec,
             f: ft + " " + fa + " " + fh, score: 0 };
  }

  /* ---------------- the query ---------------- */
  function toks(q) {
    var parts = fold(q).split(/\s+/), out = [], i;
    for (i = 0; i < parts.length; i++) if (parts[i].length >= 2) out.push(parts[i]);
    return out;
  }

  function run(rows, q) {
    var t = toks(q);
    if (!t.length) return { rows: [], total: 0, locked: 0, short: true };
    var phrase = fold(q).replace(/\s+/g, " ").trim();
    var out = [], locked = 0, i, k;
    for (i = 0; i < rows.length; i++) {
      var r = rows[i], ok = true;
      for (k = 0; k < t.length; k++) { if (r.f.indexOf(t[k]) < 0) { ok = false; break; } }
      if (!ok) continue;
      if (r.locked) { locked++; if (LOCK_MODE === "hide") continue; }
      r.score = (phrase.length > 1 && r.f.indexOf(phrase) >= 0) ? 2 : 1;
      out.push(r);
    }
    out.sort(function (a, b) { return b.score - a.score; });
    return { rows: out.slice(0, 60), total: out.length, locked: locked };
  }

  /* folded index -> index in the text he actually sees (diacritics were removed, nothing else) */
  function origIdx(t, fi) {
    var f = 0, i;
    for (i = 0; i < t.length; i++) {
      if (DIAC1.test(t.charAt(i))) continue;
      if (f >= fi) return i;
      f++;
    }
    return 0;
  }

  function snippet(text, folded, t0) {
    var at = t0 ? folded.indexOf(t0) : -1;
    var oi = at > 0 ? origIdx(text, at) : 0;
    var s0 = Math.max(0, oi - 55);
    if (s0 > 0) { var sp = text.indexOf(" ", s0); if (sp >= 0 && sp < oi) s0 = sp + 1; }
    var e1 = s0 + 175;
    if (e1 < text.length) { var sp2 = text.lastIndexOf(" ", e1); if (sp2 > s0 + 60) e1 = sp2; }
    var s = text.slice(s0, e1);
    return (s0 > 0 ? "… " : "") + s + (e1 < text.length ? " …" : "");
  }

  /* The line he reads comes from the side the word was found on: an Arabic hit shows the Arabic
     sentence it sits in, an English hit shows the English one, and a term shows its own line. */
  function line(r, t0) {
    if (r.ft && r.ft.indexOf(t0) >= 0) return snippet(r.t, r.ft, t0);
    if (r.fa && r.fa.indexOf(t0) >= 0) return snippet(r.ar, r.fa, t0);
    return snippet(r.t, r.f, t0);
  }

  /* highlight on the original text, so «اشعه» still marks «أشعة» */
  var CLS = { "\u0627": "[\u0627\u0623\u0625\u0622\u0671]", "\u0647": "[\u0647\u0629]",
              "\u064A": "[\u064A\u0649]", "\u0648": "[\u0648\u0624]" };
  function tokRe(t) {
    var out = "", i, c;
    for (i = 0; i < t.length; i++) {
      c = t.charAt(i);
      out += (CLS[c] || c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")) + "[\u064B-\u0652\u0670\u0640]*";
    }
    return out;
  }
  function mark(safe, t) {
    if (!t.length) return safe;
    try {
      var re = new RegExp("(" + t.map(tokRe).join("|") + ")", "gi");
      return safe.split(re).map(function (p, i) { return i % 2 ? "<mark>" + p + "</mark>" : p; }).join("");
    } catch (e) { return safe; }
  }

  /* ---------------- the sheet ---------------- */
  /* The search field and the result rows are the ones index.html already styles (.srchbox,
     .srchmeta, .srhit, .srk, .srl, .srs, mark, both themes), so the sheet adds only its own
     shell: the scrim, the panel, the scope chips and the entry row. */
  var CSS = [
    "#s3Scrim{position:fixed;inset:0;z-index:2147483000;background:rgba(30,27,75,.42);display:flex;align-items:flex-start;justify-content:center;font-family:inherit}",
    "#s3Scrim[hidden]{display:none}",
    "#s3Scrim .s3-sheet{width:100%;max-width:560px;max-height:92vh;margin-top:8vh;background:var(--bg,#f7f5ff);border-radius:18px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 18px 50px rgba(30,27,75,.28)}",
    "#s3Scrim .s3-top{display:flex;align-items:center;gap:8px;padding:11px 12px 9px}",
    "#s3Scrim .s3-top .srchbox{flex:1;min-width:0}",
    "#s3Scrim .s3-top .srchclr{width:32px;height:32px}",
    "#s3Scrim .s3-scope{display:flex;gap:7px;padding:0 12px 9px;flex-wrap:wrap}",
    "#s3Scrim .s3-scope[hidden]{display:none}",
    "#s3Scrim .s3-chip{border:1px solid #ddd6fe;background:#fff;color:#4c1d95;border-radius:999px;padding:7px 13px;font-family:inherit;font-size:12px;font-weight:700;line-height:1;cursor:pointer;white-space:nowrap}",
    "#s3Scrim .s3-chip.on{background:#7c3aed;border-color:#7c3aed;color:#fff}",
    "#s3Scrim .s3-body{overflow:auto;-webkit-overflow-scrolling:touch;padding:0 12px 16px}",
    "#s3Scrim .s3-body .srhit{margin:0 0 7px;display:block;width:100%;box-sizing:border-box;cursor:pointer;font-family:inherit}",
    "#s3Scrim .s3-body .srhit:focus-visible{outline:2px solid #7c3aed;outline-offset:2px}",
    "#s3Scrim .srchclr{display:flex;align-items:center;justify-content:center;cursor:pointer;flex:none}",
    "#s3Scrim .srhit .srk{float:none;display:inline-block;margin:0 0 3px}",
    "#s3Scrim .s3-sub{font-size:10.5px;font-weight:800;color:#7c3aed;opacity:.9;margin-inline-start:6px}",
    "#s3Scrim .s3-lk{font-size:10px;font-weight:800;color:#b45309;background:#fef3c7;border-radius:8px;padding:1px 6px;margin-inline-start:6px}",
    "#s3Scrim .s3-note{font-size:12.5px;color:var(--muted,#6b6489);margin:10px 2px;line-height:1.6}",
    "html[data-theme=night] #s3Scrim{background:rgba(6,4,18,.62)}",
    "html[data-theme=night] #s3Scrim .s3-sheet{background:#120d2b;box-shadow:0 18px 50px rgba(0,0,0,.6)}",
    "html[data-theme=night] #s3Scrim .s3-chip{background:#1d1839;border-color:#3b2f6b;color:#c4b5fd}",
    "html[data-theme=night] #s3Scrim .s3-chip.on{background:#7c3aed;border-color:#7c3aed;color:#fff}",
    "html[data-theme=night] #s3Scrim .s3-sub{color:#a5b4fc}",
    "html[data-theme=night] #s3Scrim .s3-lk{background:#3a2a08;color:#fcd34d}",
    /* the entry row, on the home screen and at the top of a subject */
    ".s3-entrywrap{margin:0 0 12px}",
    /* a global sheet inside index.html (felt-one) strips every border and outline from #app *
       with !important, so the field is drawn with a background and an inset ring instead: those
       two properties are not touched by it, and the look is the app's own search field. */
    ".s3-entry{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;background:#fff;border:0;border-radius:14px;padding:12px 14px;font-family:inherit;font-size:13.5px;font-weight:600;line-height:1.35;color:#4c1d95;text-align:start;cursor:pointer;box-shadow:inset 0 0 0 2px #ddd6fe,0 2px 10px rgba(30,27,75,.10)}",
    ".s3-entry:active{background:#f5f3ff}",
    ".s3-entry .s3-ic{display:flex;align-items:center;opacity:.75}",
    ".s3-entry .s3-lbl{flex:1;min-width:0}",
    "html[data-theme=night] .s3-entry{background:#1d1839;color:#c4b5fd;box-shadow:inset 0 0 0 2px #3b2f6b,0 2px 10px rgba(0,0,0,.35)}",
    "html[data-theme=night] .s3-entry:active{background:#251d4a}",
    /* the block a hit lands on, and the prose paragraph a Notes-tab hit lands on */
    ".s3-ring{position:fixed;z-index:2147482998;pointer-events:none;border:3px solid #f59e0b;border-radius:12px;box-shadow:0 0 0 3px rgba(245,158,11,.22),0 6px 22px rgba(245,158,11,.20);transition:opacity .5s ease}",
    "@media (max-width:420px){#s3Scrim .s3-sheet{margin-top:4vh;max-height:94vh}}"
  ].join("\n");

  var S = { open: false, subj: null, scope: "all", q: "", timer: 0, repaint: 0 };
  var el = {};

  function style() {
    if (document.getElementById("s3css")) return;
    var s = document.createElement("style");
    s.id = "s3css"; s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  function shell() {
    if (document.getElementById("s3Scrim")) { el = grab(); return; }
    style();
    var scrim = document.createElement("div");
    scrim.id = "s3Scrim"; scrim.hidden = true;
    scrim.innerHTML =
      '<div class="s3-sheet" role="dialog" aria-modal="true" aria-label="Search">' +
        '<div class="s3-top">' +
          '<div class="srchbox"><span class="sic">' + icon("search") + '</span>' +
            '<input id="s3q" type="search" autocomplete="off" enterkeyhint="search" placeholder="دوّر في المادة · find a word" aria-label="Search">' +
          '</div>' +
          '<div class="srchclr" id="s3x" role="button" tabindex="0" aria-label="Close">' + icon("close") + '</div>' +
        '</div>' +
        '<div class="s3-scope" id="s3scope" hidden></div>' +
        '<div class="s3-body" id="s3res"></div>' +
      '</div>';
    document.body.appendChild(scrim);
    el = grab();
    bind();
  }

  function grab() {
    return { scrim: document.getElementById("s3Scrim"), q: document.getElementById("s3q"),
             x: document.getElementById("s3x"), scope: document.getElementById("s3scope"),
             res: document.getElementById("s3res") };
  }

  /* ---------------- open, paint, close ---------------- */
  function bind() {
    if (el._bound) return;
    el._bound = 1;
    el.q.addEventListener("input", function () {
      clearTimeout(S.timer);
      S.timer = setTimeout(function () { S.q = el.q.value; paint(); }, 140);
    });
    el.q.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { clearTimeout(S.timer); S.q = el.q.value; paint(); try { el.q.blur(); } catch (x) {} }
      if (e.key === "Escape") close();
    });
    el.x.addEventListener("click", close);
    el.x.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") { e.preventDefault(); close(); }
    });
    el.res.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest(".srhit") : null;
      if (!b || !el.res._rows) return;
      var i = Array.prototype.indexOf.call(el.res.querySelectorAll(".srhit"), b);
      if (i >= 0) openRow(el.res._rows[i]);
    });
    el.res.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " " && e.key !== "Spacebar") return;
      var b = e.target && e.target.closest ? e.target.closest(".srhit") : null;
      if (!b || !el.res._rows) return;
      e.preventDefault();
      var i = Array.prototype.indexOf.call(el.res.querySelectorAll(".srhit"), b);
      if (i >= 0) openRow(el.res._rows[i]);
    });
    el.scrim.addEventListener("click", function (e) { if (e.target === el.scrim) close(); });
    function pickScope(e) {
      var b = e.target && e.target.closest ? e.target.closest(".s3-chip") : null;
      if (!b) return;
      S.scope = b.getAttribute("data-scope");
      cache = null;
      scopePaint();
      paint();
    }
    el.scope.addEventListener("click", pickScope);
    el.scope.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") { e.preventDefault(); pickScope(e); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && S.open) close();
    }, true);
  }

  function scopePaint() {
    if (!S.subj) { el.scope.hidden = true; el.scope.innerHTML = ""; return; }
    el.scope.hidden = false;
    el.scope.innerHTML =
      '<div class="s3-chip' + (S.scope === "subj" ? " on" : "") + '" role="button" tabindex="0" data-scope="subj">' + esc(subjName(S.subj)) + '</div>' +
      '<div class="s3-chip' + (S.scope === "all" ? " on" : "") + '" role="button" tabindex="0" data-scope="all">كل المواد</div>';
  }

  function openSheet(subj) {
    shell();
    S.open = true;
    S.subj = subj || null;
    S.scope = subj ? "subj" : "all";
    cache = null;
    scopePaint();
    el.scrim.hidden = false;
    el.q.value = S.q || "";
    paint();
    setTimeout(function () { try { el.q.focus(); } catch (e) {} }, 80);
  }

  function close() {
    if (!el.scrim) return;
    S.open = false;
    el.scrim.hidden = true;
    cache = null;            /* the index goes with the sheet: no standing memory cost */
    clearTimeout(S.repaint);
    try { el.q.blur(); } catch (e) {}
  }

  function paint() {
    if (!el.res) return;
    clearTimeout(S.repaint);
    var q = S.q;
    if (!toks(q).length) {
      el.res.innerHTML = q
        ? '<div class="s3-note">اكتب كلمة من حرفين على الأقل.</div>'
        : hint();
      return;
    }
    var scope = S.scope === "subj" ? S.subj : null;
    var key = (scope || "*") + "|" + loadedCount() + "|" + (S.lockStamp || "");
    if (!cache || cache.key !== key) cache = { key: key, rows: rowsFor(scope) };
    var res = run(cache.rows, q);
    var tt = toks(q);

    var meta = res.total + (res.total === 1 ? " نتيجة" : " نتيجة");
    if (res.total > 60) meta += " (أول 60)";
    if (LOCK_MODE === "hide" && res.locked) meta += " · و" + res.locked + " في محاضرات لسّا مقفولة";
    var left = totalLectures() - loadedCount();
    if (left > 0) meta += " · بجهّز " + loadedCount() + " من " + totalLectures() + " محاضرة";

    var h = '<div class="srchmeta">' + meta + '</div>';
    if (!res.rows.length) {
      h += '<div class="s3-note">' + (res.locked && LOCK_MODE === "hide"
        ? "مفيش نتايج في المحاضرات المفتوحة. اللي لقيتها كلها في محاضرات مقفولة."
        : "مفيش نتايج لـ «" + esc(q) + "».") + '</div>';
      el.res.innerHTML = h;
    } else {
      res.rows.forEach(function (r) {
        var sub = (S.scope === "all") ? '<span class="s3-sub">' + esc(subjName(r.sk)) + '</span>' : "";
        var lk = r.locked ? '<span class="s3-lk">مقفولة</span>' : "";
        var lecLine = esc(r.lec) + ' · <b>' + esc(r.head) + '</b>';
        var body = r.locked
          ? '<div class="srs">المحاضرة دي لسّا مقفولة.</div>'
          : '<div class="srs" dir="auto">' + mark(esc(line(r, tt[0])), tt) + '</div>';
        h += '<div class="srhit" role="button" tabindex="0">' +
             '<span class="srk">' + esc(r.lab) + '</span>' + sub + lk +
             '<div class="srl">' + lecLine + '</div>' + body + '</div>';
      });
      el.res.innerHTML = h;
      el.res._rows = res.rows;
    }
    /* a lecture file that lands while the sheet is open changes the answer: repaint once it does */
    if (left > 0) S.repaint = setTimeout(paint, 1600);
  }

  function hint() {
    var scope = S.scope === "subj" ? subjName(S.subj) : "كل المواد";
    return '<div class="s3-note">دوّر في ' + esc(scope) + ' · ' + loadedCount() + ' من ' + totalLectures() + ' محاضرة جاهزة.<br>' +
           'بيدوّر في شرح المحاضرات، النوتس، المصطلحات، أسئلة الدكتور والريكول.</div>';
  }

  /* ---------------- where a hit opens ---------------- */
  function go(lid, tabName) { try { (window.goLec || goLec)(lid, tabName); } catch (e) {} }

  /* The ring is its own element on <body>, not a class on the block. index.html paints felt and
     strips backgrounds and outlines from #app * with !important, so a class on the block loses the
     cascade whatever it declares; an element outside #app cannot. It follows the block while it is
     up, in case the page scrolls. */
  function flash(node) {
    if (!node) return;
    try { node.scrollIntoView({ block: "center" }); } catch (e) { try { node.scrollIntoView(); } catch (x) {} }
    var ring = document.createElement("div");
    ring.className = "s3-ring";
    document.body.appendChild(ring);
    var t0 = Date.now();
    function place() {
      if (!node.isConnected || Date.now() - t0 > 2800) { try { ring.remove(); } catch (e) {} return; }
      var r = node.getBoundingClientRect();
      ring.style.left = (r.left - 5) + "px";
      ring.style.top = (r.top - 5) + "px";
      ring.style.width = (r.width + 10) + "px";
      ring.style.height = (r.height + 10) + "px";
      ring.style.opacity = (Date.now() - t0 > 2300) ? "0" : "1";
      requestAnimationFrame(place);
    }
    place();
  }

  /* the block a Learn-tab hit lives in, and the section card a term lives under */
  function jump(sec, b, n) {
    var node = null;
    try {
      node = b >= 0
        ? document.querySelector('#app [data-bid="' + sec + '-' + b + '"]')
        : document.querySelector('#app [data-sec="' + sec + '"]');
    } catch (e) {}
    if (!node) { if (n < 24) setTimeout(function () { jump(sec, b, n + 1); }, 250); return; }
    flash(node);
  }

  /* a Notes-tab paragraph has no id of its own, so the hit is found by its own opening words */
  function flashProse(r) {
    var key = r.t.slice(0, 28), root = document.getElementById("app");
    if (!root) return;
    var nodes = root.querySelectorAll(".naprose .pp, .naprose .ph, .nu .nus, .nu .nub li, .naprose p, .naprose h3");
    for (var i = 0; i < nodes.length; i++) {
      if ((nodes[i].textContent || "").indexOf(key) >= 0) { flash(nodes[i]); return; }
    }
  }

  function openRow(r) {
    close();
    if (r.locked) { go(r.lid, "learn"); return; }   /* the app's own lock message explains it */
    if (r.kind === "quiz") {
      go(r.lid, "quiz");
      setTimeout(function () {
        try {
          var dr = window.__DR ? window.__DR() : null;
          if (dr && dr.lid === r.lid) {
            var j = -1;
            dr.q.forEach(function (x, i) { if (x.lid === r.lid && x.i === r.qi) j = i; });
            if (j >= 0) { dr.k = j; dr.done = false; dr.lock = false; dr.sel = null; dr.ans = null; if (window.docStartQ) window.docStartQ(); render(); }
          }
          window.scrollTo(0, 0);
        } catch (e) {}
      }, 40);
      return;
    }
    if (r.kind === "recall") {
      go(r.lid, "recall");
      setTimeout(function () {
        try { rdeck = null; ri = r.qi; rshown = false; render(); window.scrollTo(0, 0); } catch (e) {}
      }, 40);
      return;
    }
    if (r.kind === "prose") { go(r.lid, "notes"); setTimeout(function () { flashProse(r); }, 70); return; }
    go(r.lid, "learn");
    jump(r.sec, r.b, 0);
  }

  /* ---------------- the way in ---------------- */
  /* A div with role=button, not a <button>: index.html gives every <button> inside #app a felt
     texture in its ::after at 0.6 opacity, which is the app's material for actions but turns the
     search field into a mottled strip. The field keeps the look the app's own .srchbox CSS already
     describes - white, a 2px violet edge, 14px radius - and a div keeps it. The border is drawn as
     an inset shadow because a global rule strips borders from #app * with !important. */
  function entryRow(where, subj) {
    var wrap = document.createElement("div");
    wrap.className = "s3-entrywrap";
    wrap.setAttribute("data-where", where);
    var label = subj ? "دوّر في المادة دي" : "دوّر في كل المواد";
    wrap.innerHTML = '<div class="s3-entry" role="button" tabindex="0" aria-label="' + label + '">' +
      '<span class="s3-ic">' + icon("search") + '</span>' +
      '<span class="s3-lbl">' + label + '</span></div>';
    var btn = wrap.querySelector(".s3-entry");
    btn.addEventListener("click", function () { openSheet(subj); });
    btn.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") { e.preventDefault(); openSheet(subj); }
    });
    return wrap;
  }

  /* Which screen is drawn, read from the DOM the app already writes, never guessed:
     a lecture carries the tab strip; a subject sets body[data-subj] and a back button to
     "All subjects"; the home screen has neither and shows the subject cards. The lab screen
     also carries that back button, which is why the body attribute is required too. */
  function screen() {
    if (document.getElementById("tabstrip")) return { kind: "lecture" };
    var app = document.getElementById("app");
    if (!app) return { kind: "none" };
    var back = document.querySelector("#hdr .back");
    var subj = document.body.getAttribute("data-subj");
    if (subj && back && /All subjects/.test(back.textContent || "")) return { kind: "subject", subj: subj };
    if (!back && app.querySelector(".card.subj")) return { kind: "home" };
    return { kind: "other" };
  }

  function tick() {
    var app = document.getElementById("app");
    if (!app) return;
    style();   /* the entry row is styled by this file too, so the sheet is not the only way in */
    var sc = screen(), mine = document.querySelectorAll(".s3-entrywrap"), i;
    for (i = 0; i < mine.length; i++) {
      var w = mine[i], want = sc.kind === "subject" ? sc.subj : sc.kind;
      if (w.getAttribute("data-where") !== want) w.parentNode.removeChild(w);
    }
    if (sc.kind === "home" && !document.querySelector('.s3-entrywrap[data-where="home"]')) {
      app.insertBefore(entryRow("home", null), app.firstChild);
    } else if (sc.kind === "subject" && !document.querySelector('.s3-entrywrap[data-where="' + sc.subj + '"]')) {
      app.insertBefore(entryRow(sc.subj, sc.subj), app.firstChild);
    }
  }

  var tmr = 0;
  function schedule() { clearTimeout(tmr); tmr = setTimeout(tick, 120); }

  function boot() {
    var app = document.getElementById("app");
    if (!app) return setTimeout(boot, 400);
    try { new MutationObserver(schedule).observe(app, { childList: true, subtree: true }); } catch (e) {}
    tick();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(tick, 900);
  setTimeout(tick, 2400);

  window.__s3 = { open: openSheet, close: close, state: S, tick: tick, _fold: fold, _rows: rowsFor, _run: run, _toks: toks, _snip: snippet, _line: line, _mark: mark };
})();
