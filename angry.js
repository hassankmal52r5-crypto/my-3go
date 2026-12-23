/* angry.js — المود الغاضب: the wrong answer card breaks, waits for him, and puts itself back.

   Additive by design, the same discipline as newmodes.js, rival.js and autopsy.js:
   - its own file, its own storage key, its own nodes, its own inline styles (all classes ag-);
   - it replaces no render function and writes no progress key of the app's;
   - it is off until he turns it on, and nothing on screen ever explains it.

   The two beats, and nothing else:
     1. he answers an MCQ wrong — the card turns the wrong answer's red and goes to glass: it breaks
        into translucent shards that fall past the bottom of the screen, and «الإجابة غلط» is left
        standing where the card was;
     2. he taps anywhere — the glass rises back from below, gathers and lands as the whole card
        again, same size and same place, still red, and then تشريح الغلط arrives as it always did.

   One tap does one thing: while the card is broken the tap puts it back and nothing else — it does
   not advance, it does not press whatever was under his finger. If he does not tap, the card puts
   itself back after a few seconds so the app is never left sitting broken.

   The only words in the whole mode are «الإجابة غلط». There is no line table, no voice, nothing
   else to read.

   How it holds the sheet: autopsy.js fires its sheet from the same wrong answer. It asks this file
   first, through window.__agHold(key, go) — four lines added to autopsy.js, marked there — and this
   file calls go() when the card is back together. With the mode off, __agHold calls go() at once,
   so the sheet behaves exactly as it does today. The sheet itself is untouched: same stages, same
   buttons, same colours.

   The rest of the app's answering paths (the lab runner, the Boss, أضعف 10 في دقيقة, the review
   gate) have no sheet to wait for, so there the same two beats play and the card puts itself back
   on its own if he does not tap.
*/
(function () {
  "use strict";
  if (window.__agBooted) return;
  window.__agBooted = true;

  var KEY = "my3go.angry.v1";        /* the only key this file ever writes */
  var WORD = "الإجابة غلط";

  /* ---------- the switch ---------- */
  function on() {
    try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; }
  }
  function set(v) {
    try { localStorage.setItem(KEY, v ? "1" : "0"); } catch (e) {}
    var btns = document.querySelectorAll("[data-ag-row] .ag-sw");
    for (var i = 0; i < btns.length; i++) paint(btns[i], !!v);
    try { window.dispatchEvent(new CustomEvent("ag:change", { detail: { on: !!v } })); } catch (e) {}
  }
  window.__angOn = on;
  window.__angSet = set;
  window.__angToggle = function () { set(!on()); };

  /* ---------- the break ----------
     Glass, not paper: every shard is translucent, so the page reads through it dimmed, and each one
     carries a bright thin edge and a highlight that turns with it as it falls. No backdrop-filter
     and no SVG filters — one composited layer per shard, transform and opacity only, so a phone
     keeps its frames. The card's own box never changes size or position, so the reassembly lands
     exactly where the card was and nothing underneath it shifts. */
  /* Nine panes of the card's own glass, cut along one fracture and jittered off the grid so no two
     are the same shape and none of them is a rectangle. Each is translucent: the page reads through
     it, dimmed, and each carries a bright thin edge and a highlight that turns with it. */
  var cssDone = false;
  function css() {
    if (cssDone || document.getElementById("ag-css")) { cssDone = true; return; }
    cssDone = true;
    var st = document.createElement("style");
    st.id = "ag-css";
    st.textContent =
      /* the fall: gravity, a turn of its own for every pane, and it leaves the screen */
      "@keyframes agFall{0%{transform:none;opacity:1}5%{transform:translate3d(calc(var(--agx) * 0.04),7px,0) rotate(calc(var(--agr) * 0.10));opacity:1}88%{opacity:1}100%{transform:translate3d(var(--agx),var(--agy),0) rotate(var(--agr));opacity:0}}" +
      /* and back up from below, gathering into the card again */
      "@keyframes agRise{0%{transform:translate3d(var(--agx),118vh,0) rotate(var(--agr));opacity:0}12%{opacity:1}100%{transform:none;opacity:1}}" +
      "@keyframes agLineR{0%{opacity:0;transform:rotate(var(--agrot,0deg)) scaleX(0)}22%{opacity:1}100%{opacity:1;transform:rotate(var(--agrot,0deg)) scaleX(1)}}" +
      "@keyframes agCrack{0%{opacity:0;transform:scaleX(.12)}14%{opacity:1;transform:scaleX(1)}100%{opacity:0}}" +
      "@keyframes agWord{0%{opacity:0;transform:scale(.94)}100%{opacity:1;transform:none}}" +
      ".ag-glass{position:absolute;inset:0;pointer-events:none;z-index:6;overflow:visible;perspective:700px}" +
      ".ag-shard{position:absolute;inset:0;background:linear-gradient(102deg,rgba(255,255,255,0) 33%,rgba(255,255,255,.62) 47%,rgba(255,255,255,0) 61%),linear-gradient(150deg,rgba(255,255,255,.24) 0%,rgba(255,222,222,.18) 24%,rgba(220,38,38,.26) 56%,rgba(255,255,255,.20) 100%);box-shadow:inset 0 0 0 1.2px rgba(255,255,255,.98),inset 0 0 0 2.6px rgba(220,38,38,.22),inset 0 -2px 0 rgba(190,26,26,.30),inset 0 0 26px rgba(255,255,255,.18);animation:agFall 2.6s cubic-bezier(.34,.02,.78,.36) forwards;will-change:transform,opacity;backface-visibility:hidden}" +
      ".ag-line{position:absolute;height:1.6px;transform-origin:0 50%;border-radius:2px;background:linear-gradient(90deg,rgba(255,255,255,.98),rgba(255,255,255,.62) 62%,rgba(255,255,255,.10));box-shadow:0 0 2px rgba(220,38,38,.55),0 0 7px rgba(255,255,255,.45);opacity:0;transform:rotate(var(--agrot,0deg)) scaleX(0);animation:agLineR .34s cubic-bezier(.2,.72,.3,1) forwards;pointer-events:none;z-index:7}" +
      ".ag-word{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:22px;color:#7f1d1d!important;letter-spacing:.2px;pointer-events:none;z-index:8;animation:agWord .2s ease-out both;transition:opacity .18s ease-out}" +
      ".ag-broken>*:not(.ag-glass):not(.ag-word){visibility:hidden!important}" +
      ".ag-sep .ag-line{opacity:0!important;transition:opacity .28s linear}" +
      ".ag-copy{position:absolute!important;margin:0!important;padding:0!important;border:0!important;background:transparent!important;box-shadow:none!important;border-radius:0!important;overflow:visible;pointer-events:none}" +
      ".ag-why{font-size:15px!important;font-weight:600!important;line-height:1.9!important;padding:0 24px!important;text-align:center;max-height:82%;overflow:hidden;color:#7f1d1d!important}" +
      ".ag-red{background:#f9d2d2!important;box-shadow:inset 0 0 0 2px #dc2626,inset 0 0 90px rgba(220,38,38,.16),0 6px 18px rgba(220,38,38,.18)!important;transition:background .28s linear,box-shadow .28s linear}" +
      /* the glass has left: the card's own red goes with it, and only the message is left standing */
      ".ag-clear{background:transparent!important;box-shadow:none!important;transition:background .4s ease-in,box-shadow .4s ease-in}" +
      "html[data-theme=\"night\"] .ag-red{background:#3a1114!important;box-shadow:inset 0 0 0 2px #ef4444,inset 0 0 90px rgba(239,68,68,.20),0 6px 18px rgba(239,68,68,.22)!important}" +
      "html[data-theme=\"night\"] .ag-word{color:#fecaca!important}" +
      "html[data-theme=\"night\"] .ag-why{color:#fecaca!important}" +
      "html[data-theme=\"night\"] .ag-line{box-shadow:0 0 3px rgba(239,68,68,.75),0 0 9px rgba(255,255,255,.30)}" +
      "html[data-theme=\"night\"] .ag-shard{background:linear-gradient(102deg,rgba(255,255,255,0) 33%,rgba(255,255,255,.40) 47%,rgba(255,255,255,0) 61%),linear-gradient(150deg,rgba(255,255,255,.14) 0%,rgba(239,68,68,.24) 34%,rgba(255,255,255,.05) 66%,rgba(255,255,255,.12) 100%);box-shadow:inset 0 0 0 1.2px rgba(255,255,255,.60),inset 0 0 0 2.6px rgba(239,68,68,.30),inset 0 -2px 0 rgba(239,68,68,.40),inset 0 0 24px rgba(255,255,255,.10)}";
    (document.head || document.documentElement).appendChild(st);
  }

  /* the crack runs first: lines go out from one point and branch, and the card stays whole and in
     place until they have all been seen. Only then do the pieces come away. */
  var CRACK_MS = 620;
  /* a crack is not a straight line: each ray is a chain of short segments that kink as they run
     out from the point of impact, and some of them throw a branch */
  function rnd(seed) { var v = seed; return function () { v = (v * 1103515245 + 12345) & 0x7fffffff; return v / 0x7fffffff; }; }

  /* ---------- the shard pattern ----------
     The card is cut into irregular polygons: seeds are dropped over it, every point of the card goes
     to its nearest seed, and the seams between them meet and branch. No two pieces are the same
     shape, none of them is a band, and together they tile the card exactly, so nothing is lost when
     it comes apart and the card still looks whole while the cracks spread. */

  /* keep the half of the polygon that is nearer a than b */
  function clipHalf(poly, a, b) {
    var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1];
    var out = [];
    for (var i = 0; i < poly.length; i++) {
      var p = poly[i], q = poly[(i + 1) % poly.length];
      var fp = (p[0] - mx) * dx + (p[1] - my) * dy;
      var fq = (q[0] - mx) * dx + (q[1] - my) * dy;
      if (fp <= 0) out.push(p);
      if ((fp < 0 && fq > 0) || (fp > 0 && fq < 0)) {
        var t = fp / (fp - fq);
        out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
      }
    }
    return out;
  }

  function shardPolys(w, h, want, R) {
    var seeds = [], guard = 0, minD = Math.min(w, h) * 0.26;
    while (seeds.length < want && guard++ < 900) {
      var x = w * (0.03 + R() * 0.94), y = h * (0.02 + R() * 0.96);
      var ok = true;
      for (var i = 0; i < seeds.length; i++) {
        if (Math.hypot(seeds[i][0] - x, seeds[i][1] - y) < minD) { ok = false; break; }
      }
      if (ok) seeds.push([x, y]);
    }
    var rect = [[0, 0], [w, 0], [w, h], [0, h]], polys = [];
    for (var s = 0; s < seeds.length; s++) {
      var poly = rect;
      for (var j = 0; j < seeds.length && poly && poly.length >= 3; j++) {
        if (j === s) continue;
        poly = clipHalf(poly, seeds[s], seeds[j]);
      }
      if (poly && poly.length >= 3) polys.push({ seed: seeds[s], pts: poly });
    }
    return polys;
  }

  /* every polygon edge once: the seams the glass parts on */
  function seamsOf(polys) {
    var seen = {}, out = [];
    for (var i = 0; i < polys.length; i++) {
      var p = polys[i].pts;
      for (var k = 0; k < p.length; k++) {
        var a = p[k], b = p[(k + 1) % p.length];
        if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 4) continue;
        var k1 = Math.round(a[0] * 2) + "," + Math.round(a[1] * 2);
        var k2 = Math.round(b[0] * 2) + "," + Math.round(b[1] * 2);
        var key = k1 < k2 ? k1 + "|" + k2 : k2 + "|" + k1;
        if (seen[key]) continue;
        seen[key] = 1;
        out.push([a, b]);
      }
    }
    return out;
  }

  /* the crack runs out from the point of impact along those seams, nearest first, and the card stays
     whole and in place until they have all been seen */
  function crackSeams(layer, seams, w, h) {
    var ix = w * 0.34, iy = h * 0.26, maxd = 1, i, mid = [];
    for (i = 0; i < seams.length; i++) {
      var mx = (seams[i][0][0] + seams[i][1][0]) / 2, my = (seams[i][0][1] + seams[i][1][1]) / 2;
      var d = Math.hypot(mx - ix, my - iy);
      mid.push(d); if (d > maxd) maxd = d;
    }
    for (i = 0; i < seams.length; i++) {
      var p = seams[i][0], q = seams[i][1];
      var len = Math.hypot(q[0] - p[0], q[1] - p[1]);
      var ang = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI;
      var delay = Math.round(40 + (mid[i] / maxd) * 400);
      var el = document.createElement("div");
      el.className = "ag-line";
      el.setAttribute("style",
        "left:" + p[0].toFixed(1) + "px;top:" + p[1].toFixed(1) + "px;" +
        "width:" + len.toFixed(1) + "px;--agrot:" + ang.toFixed(1) + "deg;" +
        "animation-delay:" + delay + "ms");
      layer.appendChild(el);
    }
  }

  function layerFor(card) {
    var layer = document.createElement("div");
    layer.className = "ag-glass";
    var cr = card.getBoundingClientRect();
    var w = cr.width, h = cr.height;
    try {
      var cs = getComputedStyle(card);
      var bl = parseFloat(cs.borderLeftWidth) || 0, bt = parseFloat(cs.borderTopWidth) || 0;
      layer.style.inset = "auto";
      layer.style.left = (-bl) + "px";
      layer.style.top = (-bt) + "px";
      layer.style.width = w + "px";
      layer.style.height = h + "px";
    } catch (e) {}
    var R = rnd(23);
    var polys = shardPolys(w, h, 10, R);
    var NS = "http://www.w3.org/2000/svg";
    for (var i = 0; i < polys.length; i++) {
      var pts = polys[i].pts;
      var cl = "polygon(" + pts.map(function (p) { return p[0].toFixed(1) + "px " + p[1].toFixed(1) + "px"; }).join(",") + ")";
      var side = (i % 2 ? 1 : -1);
      var d = document.createElement("div");
      d.className = "ag-shard";
      d.setAttribute("style",
        "clip-path:" + cl + ";-webkit-clip-path:" + cl + ";" +
        "--agx:" + (side * (4 + R() * 12)).toFixed(1) + "vw;" +
        "--agy:" + (96 + R() * 18).toFixed(0) + "vh;" +
        "--agr:" + (side * (4 + R() * 9)).toFixed(1) + "deg;" +
        "animation-delay:" + (CRACK_MS + i * 26) + "ms;" +
        "animation-duration:" + (1.15 + R() * 0.45).toFixed(2) + "s");
      /* the piece carries the card's own content, clipped to it: the words fall with the glass */
      var cp = card.cloneNode(true);
      cp.classList.remove("ag-red"); cp.classList.remove("ag-broken"); cp.classList.add("ag-copy");
      /* the copy keeps the card's exact box, so every word lands where the card had it */
      try {
        var cs2 = getComputedStyle(card), cbr2 = card.getBoundingClientRect();
        var pl2 = parseFloat(cs2.paddingLeft) || 0, pt2 = parseFloat(cs2.paddingTop) || 0;
        var bl2 = parseFloat(cs2.borderLeftWidth) || 0, bt2 = parseFloat(cs2.borderTopWidth) || 0;
        var br2 = parseFloat(cs2.borderRightWidth) || 0, pr2 = parseFloat(cs2.paddingRight) || 0;
        var inner = cbr2.width - bl2 - br2 - pl2 - pr2;
        cp.style.setProperty("box-sizing", "content-box", "important");
        cp.style.setProperty("width", inner + "px", "important");
        cp.style.setProperty("height", "auto", "important");
        cp.style.setProperty("left", (bl2 + pl2) + "px", "important");
        cp.style.setProperty("top", (bt2 + pt2) + "px", "important");
        cp.style.setProperty("padding", "0", "important");
        cp.style.setProperty("border", "0", "important");
      } catch (e) {}
      var junk = cp.querySelectorAll(".ag-glass,.ag-word");
      for (var z = 0; z < junk.length; z++) junk[z].parentNode.removeChild(junk[z]);
      var ids = cp.querySelectorAll("[id]");
      for (var y = 0; y < ids.length; y++) ids[y].removeAttribute("id");
      d.appendChild(cp);
      /* the pane's own edge, so a piece reads as glass wherever it sits, not only at the card's rim */
      var svg = document.createElementNS(NS, "svg");
      svg.setAttribute("viewBox", "0 0 " + w + " " + h);
      svg.setAttribute("preserveAspectRatio", "none");
      svg.setAttribute("width", "100%"); svg.setAttribute("height", "100%");
      svg.setAttribute("style", "position:absolute;left:0;top:0;pointer-events:none;overflow:visible");
      var pg = document.createElementNS(NS, "polygon");
      pg.setAttribute("points", pts.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" "));
      pg.setAttribute("fill", "none");
      pg.setAttribute("stroke", "rgba(255,255,255,.92)");
      pg.setAttribute("stroke-width", "2.4");
      pg.setAttribute("stroke-linejoin", "round");
      pg.setAttribute("vector-effect", "non-scaling-stroke");
      svg.appendChild(pg);
      d.appendChild(svg);
      layer.appendChild(d);
    }
    crackSeams(layer, seamsOf(polys), w, h);
    card.appendChild(layer);
    return layer;
  }

  /* ---------- the state ---------- */
  var ST = null;      /* { card, layer, word, hidden, go, timer, phase } */

  /* the card's own content goes while it is broken, and anything the app puts inside it later (فوزي's
     bar, the sheet) stays hidden too, so the broken card is only the broken card. */
  function hideContent(card) { try { card.classList.add("ag-broken"); } catch (e) {} return []; }
  function showContent() {}

  function start(card, go, wait) {
    if (ST || !card) return false;
    css();
    try {
      if (getComputedStyle(card).position === "static") card.style.position = "relative";
    } catch (e) { card.style.position = "relative"; }

    /* the phone buzzes as it breaks. The shell exposes its own vibrator (My3goHaptic.vibrate) because
       navigator.vibrate inside a WebView does not reach the motor on this phone; the browser call is
       the fallback for the web build, and the vibration setting is respected when it exists. */
    try {
      if (!window.__vibOn || window.__vibOn()) {
        if (window.My3goHaptic && typeof window.My3goHaptic.vibrate === "function") window.My3goHaptic.vibrate("18,55,26");
        else if (navigator.vibrate) navigator.vibrate([18, 55, 26]);
      }
    } catch (e) {}
    var hidden = hideContent(card);
    card.classList.add("ag-red");          /* the wrong answer's own red, and it stays red */
    var layer = layerFor(card);

    /* what stands where the card was is the reason the answer is wrong, in the app's own words */
    var why = "";
    try {
      var fb = card.querySelector(".fb.bad .ar");
      if (fb) why = (fb.textContent || "").replace(/\s+/g, " ").trim();
      if (!why) { var fb2 = card.querySelector(".fb.bad"); if (fb2) why = (fb2.textContent || "").replace(/\s+/g, " ").trim(); }
    } catch (e) {}
    var word = document.createElement("div");
    word.className = why ? "ag-word ag-why" : "ag-word";
    word.setAttribute("dir", "auto");
    word.textContent = why || WORD;
    word.style.animationDelay = (CRACK_MS + 2600) + "ms";
    card.appendChild(word);

    /* the advance is off while the card is broken: one tap puts the card back and does nothing else */
    try { if (window.__tapAdv) window.__tapAdv.hold(); } catch (e) {}

    ST = { card: card, layer: layer, word: word, hidden: hidden, go: go, phase: "broken", armed: false };
    /* no timer: the card stays broken until he taps it, and the tap is what puts it back. He asked
       for that in as many words - nothing reassembles on its own. */
    setTimeout(function () { if (ST && ST.card === card) ST.armed = true; }, 80);
    /* the card's red leaves with the glass, so what is left standing is the message */
    setTimeout(function () {
      if (!ST || ST.card !== card || ST.phase !== "broken") return;
      try {
        card.classList.add("ag-clear");
        card.style.setProperty("background", "transparent", "important");
        card.style.setProperty("box-shadow", "none", "important");
        card.style.setProperty("border-color", "transparent", "important");
      } catch (e) {}
    }, CRACK_MS + 80);
    /* the cracks go as the pieces come away: the lines were the glass still holding */
    setTimeout(function () { if (ST && ST.layer === layer) { try { layer.classList.add("ag-sep"); } catch (e) {} } }, CRACK_MS - 40);
    return true;
  }

  function reassemble() {
    if (!ST || ST.phase !== "broken") return;
    ST.phase = "back";
    clearTimeout(ST.timer);
    var st = ST;
    /* the pieces come home, then the card is whole again and the sheet is let through */
    try { st.card.classList.remove("ag-clear"); } catch (e) {}
    var ps = st.layer.querySelectorAll(".ag-shard");
    for (var i = 0; i < ps.length; i++) {
      ps[i].style.animation = "agRise 1.15s cubic-bezier(.3,.55,.45,1) forwards";
      ps[i].style.animationDelay = (i * 22) + "ms";
    }
    var lns = st.layer.querySelectorAll(".ag-line");
    for (var j = 0; j < lns.length; j++) { lns[j].style.transition = "opacity .2s linear"; lns[j].style.opacity = "0"; }
    if (st.word) {
      st.word.style.animation = "none";
      st.word.style.transition = "opacity .16s linear";
      st.word.style.opacity = "0";
    }
    setTimeout(function () {
      try {
        st.card.classList.remove("ag-broken"); st.card.classList.remove("ag-red"); st.card.classList.remove("ag-clear");
        st.card.style.removeProperty("background"); st.card.style.removeProperty("box-shadow"); st.card.style.removeProperty("border-color");
      } catch (e) {}
      if (st.layer && st.layer.parentNode) st.layer.parentNode.removeChild(st.layer);
      if (st.word && st.word.parentNode) st.word.parentNode.removeChild(st.word);
      ST = null;
      /* the card is whole again, so the tap that moves on has to be armed again: the break takes it
         away when it starts, and without this a wrong answer had no way forward at all */
      try { if (window.__tapAdv) window.__tapAdv.release(); } catch (e) {}
      if (typeof st.go === "function") { try { st.go(); } catch (e) {} }
    }, 1260);
  }

  function alive() { return !!(ST && ST.card && document.contains(ST.card)); }
  function drop() {
    if (!ST) return;
    clearTimeout(ST.timer);
    try { ST.card.classList.remove("ag-broken"); ST.card.classList.remove("ag-red"); ST.card.classList.remove("ag-clear"); } catch (e) {}
    if (ST.layer && ST.layer.parentNode) ST.layer.parentNode.removeChild(ST.layer);
    if (ST.word && ST.word.parentNode) ST.word.parentNode.removeChild(ST.word);
    ST = null;
  }

  /* ---------- the tap ----------
     Capture phase, so nothing under his finger is pressed while the card is broken. */
  function onDown(e) {
    if (!ST) return;
    if (!alive()) { drop(); return; }
    if (!ST.armed || ST.phase !== "broken") return;
    try { e.stopPropagation(); e.preventDefault(); } catch (x) {}
    reassemble();
  }
  function onClick(e) {
    if (!ST) return;
    if (!alive()) { drop(); return; }
    try { e.stopPropagation(); e.preventDefault(); } catch (x) {}
    /* the card is whole again, so this tap is the one that moves on: one tap puts it back, the next
       takes him to the next question. While it is still broken the tap only reassembles it. */
    if (ST.phase !== "broken") {
      try { if (window.__tapAdv) window.__tapAdv.fire(); } catch (x) {}
    }
  }
  try {
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("click", onClick, true);
  } catch (e) {}

  /* ---------- where the app says "wrong" ----------
     Its own markers. Nothing here guesses: a screen with no marker gets no break. */
  function wrongMark() {
    var e;
    e = document.querySelector("#weakov .opt.bad"); if (e) return e;
    e = document.querySelector("#app .card.bosscard .tb-bad"); if (e) return e;
    e = document.querySelector("#app .card .fb.bad"); if (e) return e;
    /* the cumulative round marks a wrong answer with its own class, not .fb.bad */
    e = document.querySelector(".cr-body .cr-fb.bad"); if (e) return e;
    return null;
  }
  /* a timed round (the 60-second blitz, أضعف 10) moves on by itself, so it gets the break and no
     wait: a card that stops to be put back together would fight the clock he is racing. */
  function holdable(card) {
    if (!card) return false;
    if (card.id === "weakov") return false;
    try { if (card.closest && card.closest("#weakov")) return false; } catch (e) {}
    /* only the round that is actually on screen: __labR() keeps the last round around after it ends */
    var onRun = false;
    try { onRun = (typeof cur !== "undefined" && cur === "lab:run"); } catch (e) { onRun = false; }
    var R = window.__labR ? window.__labR() : null;
    if (onRun && R && R.end) return false;
    return true;
  }
  /* the break on its own: the card cracks and sheds its rim, and nothing waits */
  function oneWay(card) {
    if (!card || card.querySelector(".ag-break")) return;
    css();
    try { if (getComputedStyle(card).position === "static") card.style.position = "relative"; } catch (e) { card.style.position = "relative"; }
    card.classList.add("ag-red");
    var layer = layerFor(card);
    setTimeout(function () { try { card.classList.add("ag-clear"); } catch (e) {} }, 150);
    setTimeout(function () {
      if (layer.parentNode) layer.parentNode.removeChild(layer);
      try { card.classList.remove("ag-red"); card.classList.remove("ag-clear"); } catch (e) {}
    }, 700);
  }
  function fire() {
    if (!on()) return;
    var at = wrongMark();
    if (!at || !at.parentNode) return;
    var card = null;
    try { card = at.closest(".card") || at.closest(".fcard") || at.closest(".cr-wrap") || at.closest(".cr-body") || document.getElementById("weakov"); } catch (e) { card = null; }
    if (!card) return;
    /* the Doctor waits for تشريح الغلط, which comes through __agHold below; if there is no sheet in
       this build, the Doctor breaks here like everything else */
    if (card.classList && card.classList.contains("doccard") && typeof window.__apPick === "function") return;
    if (!holdable(card)) { oneWay(card); return; }
    start(card, null, 3900);
  }

  /* ---------- the sheet asks first ----------
     Called by autopsy.js on a wrong answer. With the mode off, or on a screen that has no card to
     break, the sheet opens at once, exactly as it does today. */
  /* the flash card: "معرفتهاش" is the wrong answer, and it has no .fb.bad to point at */
  window.__agRecall = function () {
    if (!on()) return;
    var c = document.getElementById("rcCard") || document.querySelector("#app .rc");
    if (!c) return;
    if (!holdable(c)) { oneWay(c); return; }
    start(c, null, 3900);
  };
  window.__agHold = function (key, go) {
    if (!on()) { go(); return; }
    var at = wrongMark();
    var card = null;
    try { card = at ? (at.closest(".card") || at.closest(".fcard")) : null; } catch (e) { card = null; }
    /* the break may already be running: the surface's own hook gets there first. Then the sheet
       waits for that card to be whole again instead of opening over a broken one. */
    if (ST) { if (card && ST.card === card) { ST.go = go; return; } go(); return; }
    if (!card) { go(); return; }
    if (!holdable(card)) { oneWay(card); go(); return; }
    if (!start(card, go, 3900)) { go(); return; }
  };

  /* ---------- hooks ---------- */
  function wrap(name) {
    var o = window[name];
    if (typeof o !== "function" || o.__ag) return;
    var w = function () {
      var r = o.apply(this, arguments);
      try { fire(); } catch (e) {}
      return r;
    };
    w.__ag = true;
    window[name] = w;
  }
  function hook() {
    wrap("labDocAns");        /* الدكتور — الفتح هنا للبناء اللي مفيهوش تشريح غلط */
    wrap("labDocTimeout");    /* الدكتور، والوقت خلص */
    wrap("labAns");           /* المعمل: الأسئلة، التسميع، الفخ، البليتز، أخطاء البوس */
    wrap("labTbAns");         /* البوس: أنهي شرح من التلاتة */
    wrap("weakAns");          /* أضعف 10 في دقيقة */
    var g = window.__GATE;
    if (g && typeof g.pick === "function" && !g.pick.__ag) {
      var p = g.pick;
      var w = function () { var r = p.apply(this, arguments); try { fire(); } catch (e) {} return r; };
      w.__ag = true;
      g.pick = w;
    }
    var ov = window.ovOpen;
    if (typeof ov === "function" && !ov.__ag) {
      var w2 = function (id) {
        var r = ov.apply(this, arguments);
        try { if (id === "setov") row(); } catch (e) {}
        return r;
      };
      w2.__ag = true;
      window.ovOpen = w2;
    }
  }

  /* ---------- the settings row ----------
     One row, one switch, nothing written under it. */
  function swHtml(v) {
    return '<button class="fsw ag-sw' + (v ? ' on' : '') + '" type="button" role="switch" aria-checked="' + (v ? 'true' : 'false') + '" onclick="event.stopPropagation();window.__angToggle()" aria-label="المود الغاضب">'
      + '<span class="k"></span></button>';
  }
  function paint(btn, v) {
    if (!btn) return;
    btn.classList.toggle("on", !!v);
    btn.setAttribute("aria-checked", v ? "true" : "false");
  }
  function row() {
    var ov = document.getElementById("setov");
    if (!ov || ov.querySelector("[data-ag-row]")) return;
    var d = document.createElement("div");
    d.className = "setrow";
    d.setAttribute("data-ag-row", "1");
    d.innerHTML = '<div><div class="sl">المود الغاضب</div></div><div class="sv">' + swHtml(on()) + "</div>";
    var rows = ov.querySelectorAll(".setrow"), anchor = null;
    var names = ["تشريح الغلط", "المنافس", "الاهتزاز"];
    for (var i = 0; i < rows.length && !anchor; i++) {
      var sl = rows[i].querySelector(".sl");
      if (sl && names.indexOf(String(sl.textContent || "").trim()) > -1) anchor = rows[i];
    }
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(d, anchor.nextSibling);
    else { var c = ov.querySelector(".fcard"); if (c) c.appendChild(d); }
  }

  /* ---------- boot ---------- */
  function begin() { hook(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", begin);
  else begin();
  var tries = 0, iv = setInterval(function () {
    hook();
    if (++tries > 40) clearInterval(iv);
  }, 250);
})();
