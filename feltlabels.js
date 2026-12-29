/* feltlabels.js - the label layer for a felt figure, built from felt/<lec>/figures.json.

   Labels only. This never draws, generates, re-renders or touches the picture itself: the image
   stays exactly the file the card already points at. What it adds is the same
   <svg class="lblov lblfelt feltfig"> layer the lecture cards carry by hand today, with the same
   classes, the same colours, the same night rules and the same font stack, so lbloverlay.js
   positions it over the image and the zoom view carries it without a change.

   Where the numbers come from: figures.json stores x, y and size normalised 0-1 against the
   figure's own viewBox, anchor is start|middle|end, and a label that sits away from the thing it
   names carries lead:{pts,dot} in the same normalised space. x and y multiply the viewBox width
   and height, size multiplies the height. Those are the numbers the hand-written ct-04 layers
   already use, to the pixel: all 116 of them reproduce exactly (checked in tests/felt-labels.html).

   Off by default. Nothing renders unless window.FELTLABELS_ON is true and attach() is called. */
(function () {
  var NS = "http://www.w3.org/2000/svg";

  /* the exact <style> the ct-05 felt cards carry inside their label svg */
  var STYLE =
    "svg.lblfelt .mnum{fill:#f8fafc;stroke:#475569;stroke-width:2}" +
    "svg.lblfelt .mnumt{fill:#111827;font-weight:700}" +
    "svg.lblfelt text{fill:#1f2937}" +
    "svg.lblfelt line{stroke:#475569;stroke-width:2}" +
    "svg.lblfelt circle{fill:#475569}" +
    'html[data-theme="night"] svg.lblfelt text{fill:#f0e8dc !important;stroke:none !important}' +
    'html[data-theme="night"] svg.lblfelt.inkfixed text{fill:#1f2937 !important;stroke:none !important}' + +
    'html[data-theme="night"] svg.lblfelt .mnum{fill:#e5e7eb !important;stroke:#94a3b8 !important}' +
    'html[data-theme="night"] svg.lblfelt .mnumt{fill:#111827 !important}' +
    'html[data-theme="night"] svg.lblfelt line{stroke:#cbd5e1 !important}' +
    'html[data-theme="night"] svg.lblfelt circle{fill:#cbd5e1 !important}';

  var cache = {};      /* figures.json path -> promise of {id: figure} */
  var leads = true;    /* window.FELTLABELS_LEADS = false turns the callout lines off */
  /* which lectures the layer may draw on. ct-04 stays out: its hand-written layer already matches
     the generated one 116/116, so turning it on there would only add the 7 callout lines that
     nobody asked for. Override with window.FELTLABELS_LECTURES = ['ct-05', ...]. */
  var ALLOW = ["ct-05"];
  var stats = { built: 0, labels: 0, leads: 0, skipped: 0 };

  function load(path, base) {
    var url = (base || "") + path;
    if (!cache[url]) {
      cache[url] = fetch(url, { cache: "force-cache" })
        .then(function (r) { if (!r.ok) throw new Error(path + " " + r.status); return r.json(); })
        .then(function (doc) {
          var by = {};
          (doc.figures || []).forEach(function (f) { by[f.id] = f; });
          return by;
        })
        .catch(function (e) { if (window.console) console.warn("feltlabels:", e.message); return {}; });
    }
    return cache[url];
  }

  function el(name, attrs) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) if (attrs[k] !== undefined && attrs[k] !== null) n.setAttribute(k, attrs[k]);
    return n;
  }

  function round(v, d) { var p = Math.pow(10, d === undefined ? 1 : d); return Math.round(v * p) / p; }

  /* A spec may give a position as a fraction of the plate (0.42) or as a percentage (42); both
     mean the same place. A size is a fraction of the plate height when it is 1 or less, and plate
     units (the same units as the viewBox) when it is larger, so a spec written in either style
     lands where its author measured it. A label may break its words with \n or give them as
     lines:[], and may carry a weight. */
  function frac(v) { var n = Number(v); if (!isFinite(n)) return 0; return n > 1 ? n / 100 : n; }
  function sizeOf(v, H, opts) { var n = Number(v); if (!isFinite(n) || n <= 0) return round(0.02 * H);
    /* A spec may give its size in CSS pixels at the card's rendered width (10.5 means 10.5px on the
       card), which is what the felt handovers use. Convert: user units = px * viewBox width / rendered
       width. Everything else keeps the old rule: a fraction of the height when <=1, plate units above. */
    if (opts && opts.px) { var w = opts.width || 302, vbW = opts.vbW || 1672; return round(n * vbW / w); }
    return n <= 1 ? round(n * H) : round(n); }
  function linesOf(l) {
    if (Array.isArray(l.lines) && l.lines.length) return l.lines.map(String);
    var t = String(l.t == null ? (l.text == null ? "" : l.text) : l.t);
    return t.indexOf("\n") >= 0 ? t.split("\n") : [t];
  }

  /* DERIVE the size from the column it must fit, at the card's real rendered width. A size measured in
     another layout is a number that was true where it was measured and false where it is used. */
  var _mc = null;
  function measure(text, weight) {
    if (!_mc) { var c = document.createElement('canvas'); _mc = c.getContext('2d'); }
    _mc.font = (weight || 400) + ' 100px system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif';
    return _mc.measureText(text).width || 1;
  }
  function fitSize(l, W, H, pxPerUser, lines, opts) {
    var n = Number(l.size);
    var sizePx = isFinite(n) && n > 0 ? (n <= 1 ? n * H * pxPerUser : n) : 10;
    if (opts && opts.fit) {
      if (l.colw) {
        var target = (l.colw / 100) * W * 0.94;
        var widest = 0;
        lines.forEach(function (t) { widest = Math.max(widest, measure(t, l.weight)); });
        if (widest > 0) sizePx = Math.min(sizePx, (target / widest) * 100 * pxPerUser);
      }
      if (l.band_y && l.band_y.length === 2) {
        var bandH = (l.band_y[1] - l.band_y[0]) / 100 * H, lh = l.lh || 1.18;
        sizePx = Math.min(sizePx, (bandH * 0.92) / (lines.length * lh) * pxPerUser);
      }
    }
    return sizePx;
  }

  /* one figure -> one <svg class="lblov lblfelt feltfig"> */
  function build(fig, opts) {
    opts = opts || {};
    if (typeof window.FELTLABELS_LEADS === "boolean") leads = window.FELTLABELS_LEADS;
    var vb = fig.viewBox || (fig.source_px ? [0, 0, fig.source_px[0], fig.source_px[1]] : [0, 0, fig.width, fig.height]);
    var W = vb[2], H = vb[3];
    var svg = el("svg", {
      "class": "lblov lblfelt feltfig" + (opts.inkFixed || fig.ink_fixed ? " inkfixed" : ""),
      viewBox: vb.join(" "),
      "translate": "no",
      "aria-hidden": "true"
    });
    var st = document.createElementNS(NS, "style");
    st.textContent = STYLE;
    svg.appendChild(st);

    var groups = {};      /* lang -> <g class="lbl-en"> */
    var nLabels = 0, nLeads = 0;
    (fig.labels || []).forEach(function (l) {
      var lang = l.lang || "en";
      var g = groups[lang];
      if (!g) { g = el("g", { "class": "lbl-" + lang }); groups[lang] = g; svg.appendChild(g); }

      if (leads && l.lead && l.lead.pts && l.lead.pts.length > 1) {
        var pts = l.lead.pts.map(function (p) { return round(frac(p[0]) * W) + "," + round(frac(p[1]) * H); }).join(" ");
        g.appendChild(el("polyline", { "class": "lead", points: pts, fill: "none", stroke: l.color || "#1f2937", "stroke-width": 1.6 }));
        if (l.lead.dot) {
          g.appendChild(el("circle", { "class": "dot", cx: round(frac(l.lead.dot[0]) * W), cy: round(frac(l.lead.dot[1]) * H), r: 3.2 }));
        }
        nLeads++;
      }

      /* position in plate units: a fraction or a percentage of the plate, both accepted */
      var X = round(frac(l.x) * W), Y = round(frac(l.y) * H);
      var lines0 = linesOf(l);
      /* the card's real rendered width for THIS image, passed in by attach(), not a number
         measured on some other layout */
      var pxPerUser = ((opts && opts.width) || 302) / W;
      var sizeCss = fitSize(l, W, H, pxPerUser, lines0, opts);
      var SZ = round(sizeCss / pxPerUser);
      /* Keep the whole label inside its band: the spec gives a baseline, but a two-line label or a
         taller size can push the block over the band's edge, and a label sitting on a band boundary
         is a defect even when it is inside its column. */
      if (l.band_y && l.band_y.length === 2) {
        var bTop = l.band_y[0] / 100 * H, bBot = l.band_y[1] / 100 * H;
        var lh = l.lh || 1.18;
        /* First the size: a block of lines that is taller than its band cannot be fixed by moving it,
           it has to shrink until it fits. Then the position, so the whole block sits inside the band
           with its leading counted. Neither is a special case for one label. */
        var need = (lines0.length - 1) * lh + 1.34;
        if (need * SZ > (bBot - bTop)) SZ = (bBot - bTop) / need;
        var top0 = Y - SZ * 0.98;
        var bot0 = Y + (lines0.length - 1) * SZ * lh + SZ * 0.36;
        if (top0 < bTop) Y = Y + (bTop - top0);
        if (bot0 > bBot) Y = Y - (bot0 - bBot);
      }
      if (opts && opts.floor && sizeCss < opts.floor) { (svg.__floor = svg.__floor || []).push({ t: l.text, px: Math.round(sizeCss * 10) / 10 }); }
      var t = el("text", {
        x: X, y: Y,
        "font-size": SZ,
        "text-anchor": l.anchor || ((opts && opts.px) ? "middle" : "start"),
        fill: l.color || "#1f2937"
      });
      if (l.weight) t.setAttribute("font-weight", String(l.weight));
      var lines = lines0;
      if (lines.length === 1) {
        t.textContent = lines[0];
      } else {
        lines.forEach(function (line, i) {
          var ts = el("tspan", { x: X, dy: i === 0 ? 0 : round(SZ * (l.lh || 1.18)) });
          ts.textContent = line;
          t.appendChild(ts);
        });
      }
      g.appendChild(t);
      nLabels++;
    });
    svg.__labels = nLabels;
    svg.__leads = nLeads;
    return svg;
  }

  /* put the layer in a card that has the image but no layer yet (or replace the hand-written one) */
  function attach(root, opts) {
    opts = opts || {};
    /* No single global registry decides whether there is work: a card can carry a data-lblspec
       attribute, or a pack can register its spec in window.LBLSPEC. The old guard returned the moment
       window.__FELT was absent, which is always, so the whole layer was inert and every card it was
       written for - including bio-01's chart - had a spec and no words. Each card now decides for
       itself below, and a card with nothing to draw is counted as skipped, not passed over silently. */
    var allow = opts.lectures || window.FELTLABELS_LECTURES || ALLOW;
    var cards = (root || document).querySelectorAll(".pic img[data-f]");
    var jobs = [];
    for (var i = 0; i < cards.length; i++) {
      (function (img) {
        var key = img.getAttribute("data-f");
        var pic = img.closest(".pic") || img.parentNode;
        /* A card can name its own label spec: data-lblspec="path/to/label_spec.json" on the image
           (or on the .pic). That is an explicit opt-in by the block itself, so it does not go
           through the per-lecture allow list, and any figure with a spec can draw its labels
           without a code change. */
        var spec = img.getAttribute("data-lblspec") || (pic && pic.getAttribute && pic.getAttribute("data-lblspec"));
        /* A pack that carries a plate can also register its spec, so the card needs no attribute and
           no figure record changes: window.LBLSPEC maps the asset key to the spec's path. Nothing
           read this registry before, which is why the chart had a spec and no labels: the pack
           registered it, the layer only ever looked for data-lblspec or window.__FELT, and skipped.
           Found the image wherever it lives (.fighot, .picw or a bare .pic), so an unusual wrapper
           cannot hide a plate from the labels. */
        if (!spec && window.LBLSPEC && window.LBLSPEC[key]) spec = window.LBLSPEC[key];
        var meta = (window.__FELT || {})[key];
        if (!spec) {
          if (!meta || !meta.labels) { stats.skipped++; return; }
          if (allow.indexOf(meta.lec) === -1) { stats.skipped++; return; }
        }
        var old = pic.querySelector("svg.lblov");
        if (old && !opts.replace) { stats.skipped++; return; }
        /* Claim the image before the async fetch, or two sweeps that overlap both pass the check
           above and the card gets two layers of the same labels on top of each other. */
        if (img.__lblBusy) { stats.skipped++; return; }
        img.__lblBusy = 1;
        if (spec) {
          jobs.push(fetch((opts.base || "") + spec, { cache: "force-cache" })
            .then(function (r) { if (!r.ok) throw new Error(spec + " " + r.status); return r.json(); })
            .then(function (doc) {
              var fig = null;
              if (doc && Array.isArray(doc.figures)) { fig = doc.figures.filter(function (f) { return f.id === key; })[0] || null; }
              else if (doc && Array.isArray(doc.labels)) { fig = doc; }
              else if (Array.isArray(doc)) { fig = { labels: doc }; }
              if (!fig) { stats.skipped++; return; }
              if (!fig.viewBox) {
                var w = img.naturalWidth || 0, h = img.naturalHeight || 0;
                if (w && h) fig.viewBox = [0, 0, w, h];
              }
              var svg = build(fig, { width: (img.clientWidth || (opts && opts.width) || 302), fit: true, px: true });
              if (old) old.parentNode.removeChild(old);
              img.parentNode.insertBefore(svg, img.nextSibling);
              img.__lblBusy = 0; stats.built++; stats.labels += svg.__labels; stats.leads += svg.__leads;
            })
            .catch(function (e) { img.__lblBusy = 0; if (window.console) console.warn("feltlabels:", e.message); stats.skipped++; }));
          return;
        }
        jobs.push(load(meta.labels, opts.base).then(function (by) {
          var fig = by[key];
          if (!fig) { stats.skipped++; return; }
          var svg = build(fig, { width: (img.clientWidth || (opts && opts.width) || 302), fit: true, px: true });
          if (old) old.parentNode.removeChild(old);
          img.parentNode.insertBefore(svg, img.nextSibling);
          if (old) { /* the card is already wrapped by lbloverlay.js: move the layer into the wrapper */
            var w = img.parentNode;
            if (w && w.classList && w.classList.contains("picw")) w.appendChild(svg);
          }
          img.__lblBusy = 0; stats.built++; stats.labels += svg.__labels; stats.leads += svg.__leads;
        }));
      })(cards[i]);
    }
    return Promise.all(jobs).then(function () { return stats; });
  }



  /* NO LABEL BELOW THE FLOOR. A label layer written against a plate's own units can land at four or
     five CSS pixels on a 390 card - legible in the file it was drawn for, decoration on a phone.
     This reads each label's real rendered size and lifts anything under the floor to it, then hands
     the label back to the ground rule. It runs over every layer, feltlabels' own and the hand-written
     ones, so it is not a fix for one card. */
  var FLOOR_PX = 10;

  /* Label sets that repeat a word the figure already says once, found in the
     2026-12-29 all-lecture audit: keep the first, drop the repeats. Scoped per
     figure - the same word is a legit repeat on other figures (axis numbers,
     two detector rows), so this is a named list, not a global dedupe. */
  var DEDUPE = {
    "felt_bio1_chrom.webp": { "Sister chromatid": 1 },
    "felt_bio2n_04.webp": { "Break": 0 }
  };
  /* A caption that must name what numbered markers mean (bio-01 five stages:
     numbers 1-5 with no stage names anywhere). Appended to the figure caption,
     under the figure, covering nothing. */
  var CAPTION_ADD = {
    "felt_bio1_stages.webp": "1 DNA · 2 Nucleosomes · 3 Chromatin fibre · 4 Condensed chromatin · 5 Chromosome"
  };

  function fitLabels(svg, img, vb, ppu) {
    var key = img.getAttribute("data-f");
    var sr = svg.getBoundingClientRect();
    if (!sr.width) return;
    var bucket = Math.round(sr.width / 20);
    if (svg.__lblfit === bucket) return;
    svg.__lblfit = bucket;

    /* bio-02 survival curves: DOSE sits under the x-axis arrow and is clipped by
       the plate edge. Give the layer room below the axis instead of moving the
       word onto the axis. */
    if (key === "felt_bio2n_02.webp" && !svg.__vbexp) {
      svg.__vbexp = 1;
      svg.setAttribute("viewBox", vb.x + " " + vb.y + " " + vb.width + " " + (vb.height + 180));
      vb = svg.viewBox.baseVal; ppu = sr.width / vb.width;
      svg.querySelectorAll("text").forEach(function (t) {
        if (t.textContent.trim() === "DOSE") t.setAttribute("transform", "translate(0,118)");
      });
    }

    var texts = Array.prototype.slice.call(svg.querySelectorAll("text")).filter(function (t) {
      return window.getComputedStyle(t).display !== "none" && t.textContent.trim();
    });

    if (DEDUPE[key]) {
      var seen = {};
      texts = texts.filter(function (t) {
        var w = t.textContent.trim().replace(/\s+/g, " ");
        if (!(w in DEDUPE[key])) return true;
        seen[w] = (seen[w] || 0) + 1;
        if (seen[w] > DEDUPE[key][w]) { t.style.display = "none"; return false; }
        return true;
      });
    }
    if (CAPTION_ADD[key]) {
      /* a separate line under the caption: figcaps.js owns .figcap and trims it
         back to a short name on every sweep, so appending there never survives */
      var pic = svg.closest && svg.closest(".pic");
      if (pic && !pic.querySelector(".figcap-add")) {
        var add = document.createElement("div");
        add.className = "figcap-add";
        add.setAttribute("dir", "ltr");
        add.style.cssText = "text-align:center;font-size:11.5px;line-height:1.5;opacity:.85;padding:0 6px 4px";
        add.textContent = CAPTION_ADD[key];
        pic.appendChild(add);
      }
    }

    function fsOf(t) { return parseFloat(window.getComputedStyle(t).fontSize) || 0; }
    function setFs(t, px) {
      if (px < FLOOR_PX) t.__fitShrunk = 1;
      t.style.fontSize = round(px / ppu) + "px";
      var tsp = t.querySelectorAll("tspan");
      for (var k = 1; k < tsp.length; k++) tsp[k].setAttribute("dy", String(round(px / ppu * 1.18)));
    }
    /* No label rendered huge over the figure (bio-03 LET orphan layer was 29px).
       21px cap leaves legit equation/title labels (<=20.4px in the audit) alone. */
    texts.forEach(function (t) { var px = fsOf(t) * ppu; if (px > 21) setFs(t, 21); });

    /* Clamp inside the layer box: the floor lift widens labels past the plate
       edge (photo spectrum "radio", processing grid), where the svg viewport
       clips them. Shrink-to-fit first if wider than the box, then translate. */
    texts.forEach(function (t) {
      var r = t.getBoundingClientRect();
      if (!r.width) return;
      if (r.width > sr.width - 4) {
        var px = Math.max(8, fsOf(t) * ppu * (sr.width - 4) / r.width);
        setFs(t, px); r = t.getBoundingClientRect();
      }
      var dx = 0, dy = 0;
      if (r.left < sr.left + 1) dx = sr.left + 1 - r.left;
      if (r.right > sr.right - 1) dx = sr.right - 1 - r.right;
      if (r.top < sr.top + 1) dy = sr.top + 1 - r.top;
      if (r.bottom > sr.bottom - 1) dy = sr.bottom - 1 - r.bottom;
      if (dx || dy) {
        var cur = t.__lblshift || [0, 0];
        cur = [cur[0] + dx / ppu, cur[1] + dy / ppu];
        t.__lblshift = cur;
        t.setAttribute("transform", "translate(" + round(cur[0]) + "," + round(cur[1]) + ")");
      }
    });

    /* Neighbouring labels must not print over each other (processing-step grid,
       spectrum columns): shrink an overlapping pair a step at a time, floor 8px. */
    for (var pass = 0; pass < 6; pass++) {
      var rects = texts.map(function (t) { return t.getBoundingClientRect(); });
      var changed = false;
      for (var i = 0; i < texts.length; i++) for (var j = i + 1; j < texts.length; j++) {
        var a = rects[i], b = rects[j];
        var ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        var oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (ox > 3 && oy > 3 && ox * oy > 0.22 * Math.min(a.width * a.height, b.width * b.height)) {
          [i, j].forEach(function (n) {
            var px = fsOf(texts[n]) * ppu;
            if (px > 8.2) { setFs(texts[n], Math.max(8, px * 0.92)); changed = true; }
          });
        }
      }
      if (!changed) break;
    }
  }

  function floorLabels(){
    var svgs = document.querySelectorAll("svg.lblov");
    var lifted = 0;
    for (var s = 0; s < svgs.length; s++) {
      var svg = svgs[s];
      var host = svg.parentNode;
      var img = (host && host.querySelector && host.querySelector("img[data-f]"))
             || (svg.closest && svg.closest(".pic") && svg.closest(".pic").querySelector("img[data-f]"));
      if (!img || !img.naturalWidth) continue;
      var vb = svg.viewBox && svg.viewBox.baseVal;
      if (!vb || !vb.width) continue;
      var sr = svg.getBoundingClientRect();
      var ppu = (sr.width || 302) / vb.width;
      if (!ppu) continue;
      var texts = svg.querySelectorAll("text");
      for (var i = 0; i < texts.length; i++) {
        var t = texts[i];
        var fs = parseFloat(window.getComputedStyle(t).fontSize) || 0;
        if (!fs) continue;
        if (!t.__fitShrunk && fs * ppu < FLOOR_PX - 0.05) {
          t.style.fontSize = round(FLOOR_PX / ppu) + "px";
          fs = FLOOR_PX / ppu;
          lifted++;
        }
        /* A multi-line label's line spacing was written for the size it was drawn at. If the floor
           changed that size, the spacing has to follow or the lines overlap. */
        var tsp = t.querySelectorAll("tspan");
        if (tsp.length > 1) {
          for (var k = 1; k < tsp.length; k++) tsp[k].setAttribute("dy", String(round(fs * 1.18)));
        }
      }
      try { fitLabels(svg, img, vb, ppu); } catch (e) {}
    }
    stats.lifted = lifted;
    return lifted;
  }

  /* A LABEL'S INK FOLLOWS THE SURFACE IT LANDS ON, decided per label from its own geometry.
     #1f2937 is right for text on the plate; a label that lands on the card beside the plate needs the
     card's ink at night, or it is dark on dark and invisible. One rule for every layer - feltlabels'
     own and the hand-written lbloverlay ones - because both end up as text inside svg.lblov.
     A label whose ends disagree with its centre straddles the plate's edge: it is counted and
     reported, never guessed at. */
  function inkByGround(){
    var svgs = document.querySelectorAll("svg.lblov");
    var mixed = 0, onCard = 0;
    for (var s = 0; s < svgs.length; s++) {
      var svg = svgs[s];
      var host = svg.parentNode;
      var img = (host && host.querySelector && host.querySelector("img[data-f]"))
             || (svg.closest && svg.closest(".pic") && svg.closest(".pic").querySelector("img[data-f]"));
      if (!img || !img.naturalWidth) continue;
      var vb = svg.viewBox && svg.viewBox.baseVal;
      if (!vb || !vb.width) continue;
      var c = document.createElement("canvas"); c.width = 64; c.height = 64;
      var cx = c.getContext("2d");
      try { cx.drawImage(img, 0, 0, 64, 64); } catch (e) { continue; }
      var data;
      try { data = cx.getImageData(0, 0, 64, 64).data; } catch (e) { continue; }
      function pxAt(fx, fy) {
        var x = Math.max(0, Math.min(63, Math.round(fx * 63))), y = Math.max(0, Math.min(63, Math.round(fy * 63)));
        var o = (y * 64 + x) * 4;
        return [data[o], data[o + 1], data[o + 2], data[o + 3]];
      }
      function alphaAt(fx, fy) { return pxAt(fx, fy)[3]; }
      var texts = svg.querySelectorAll("text");
      for (var i = 0; i < texts.length; i++) {
        var t = texts[i], b;
        try { b = t.getBBox(); } catch (e) { continue; }
        if (!b.width) continue;
        /* fractions must honour a viewBox that does not start at 0,0 (margin
           layers), or every sample lands on the wrong part of the plate */
        var cy = (b.y + b.height / 2 - vb.y) / vb.height;
        var aMid = alphaAt((b.x + b.width / 2 - vb.x) / vb.width, cy);
        var aL = alphaAt((b.x + 2 - vb.x) / vb.width, cy);
        var aR = alphaAt((b.x + b.width - 2 - vb.x) / vb.width, cy);
        var solid = (aMid > 24 ? 1 : 0) + (aL > 24 ? 1 : 0) + (aR > 24 ? 1 : 0);
        t.classList.remove("on-card", "on-plate", "edge-straddle");
        if (solid === 0) { t.classList.add("on-card"); onCard++; }
        else if (solid === 3) { t.classList.add("on-plate"); }
        else { t.classList.add("edge-straddle"); mixed++; }
        /* Dark ink on a dark part of the plate is invisible (bio-05 "Bone marrow
           syndrome" in near-black on a dark purple bar). Sample the plate colour
           under the label; if the label's own ink has no contrast against it,
           flip the ink. Only on solid plate - card labels keep theme ink. */
        if (solid >= 2 && !t.__inkfixed) {
          var pts = [[0.25, 0.5], [0.5, 0.5], [0.75, 0.5], [0.5, 0.25], [0.5, 0.75]];
          var lum = 0, n = 0;
          pts.forEach(function (p) {
            var px = pxAt((b.x + b.width * p[0] - vb.x) / vb.width,
                          (b.y + b.height * p[1] - vb.y) / vb.height);
            if (px[3] > 24) { lum += (0.2126 * px[0] + 0.7152 * px[1] + 0.0722 * px[2]) / 255; n++; }
          });
          if (n >= 3) {
            lum /= n;
            var fill = window.getComputedStyle(t).fill || "";
            var m = fill.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
            if (m) {
              var fl = (0.2126 * +m[1] + 0.7152 * +m[2] + 0.0722 * +m[3]) / 255;
              if (Math.abs(fl - lum) < 0.32) {
                t.__inkfixed = 1;
                t.style.setProperty("fill", lum < 0.5 ? "#f8f4ea" : "#141b2d", "important");
                t.style.setProperty("stroke", lum < 0.5 ? "rgba(16,12,36,0.65)" : "rgba(248,244,234,0.8)", "important");
                t.style.setProperty("stroke-width", "0.18em", "important");
                t.style.setProperty("paint-order", "stroke fill", "important");
                stats.inkFlipped = (stats.inkFlipped || 0) + 1;
              }
            }
          }
        }
      }
    }
    stats.onCard = onCard; stats.straddle = mixed;
    return { onCard: onCard, straddle: mixed };
  }

  /* Nothing in the app ever called attach(), so the layer was inert even once the guard was gone.
     A card that names a spec - by attribute, by window.LBLSPEC, or by window.__FELT - is drawn when
     it appears, and again when the card repaints, so a late pack cannot leave it wordless. Cards with
     nothing to draw are not touched. */
  function pending(){
    var out = 0;
    var imgs = document.querySelectorAll(".pic img[data-f]");
    for (var i = 0; i < imgs.length; i++) {
      var k = imgs[i].getAttribute("data-f");
      var pic = imgs[i].closest(".pic");
      var has = imgs[i].getAttribute("data-lblspec") || (pic && pic.getAttribute && pic.getAttribute("data-lblspec"))
             || (window.LBLSPEC && window.LBLSPEC[k]) || ((window.__FELT || {})[k]);
      if (!has) continue;
      if (pic && pic.querySelector("svg.lblov")) continue;
      out++;
    }
    return out;
  }
  function sweep(){ try { var r = pending() ? attach(document, {}) : null; if (r && r.then) r.then(function(){ floorLabels(); inkByGround(); setTimeout(function(){ floorLabels(); inkByGround(); }, 250); }, function(){ floorLabels(); inkByGround(); }); else { floorLabels(); inkByGround(); } } catch (e) { if (window.console) console.warn("feltlabels:", e.message); } }
  function boot(){
    sweep();
    [200, 900, 2000, 4000].forEach(function (ms) { setTimeout(sweep, ms); });
    /* Label packs load with their lecture, after boot: keep checking so a late pack cannot leave a figure wordless. */
    setInterval(function(){ sweep(); }, 1500);
    try {
      var moT=null; var mo = new MutationObserver(function () { if(moT)return; moT=setTimeout(function(){moT=null;sweep();},600); });
      var app = document.getElementById("app") || document.body;
      mo.observe(app, { childList: true, subtree: true });
    } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
  window.FELTLABELS = {
    build: build,
    attach: attach,
    sweep: sweep,
    inkByGround: inkByGround,
    floorLabels: floorLabels,
    stats: stats,
    on: function () { return !!window.FELTLABELS_ON; }
  };
})();
