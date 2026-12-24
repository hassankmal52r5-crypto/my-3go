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

  /* one figure -> one <svg class="lblov lblfelt feltfig"> */
  function build(fig) {
    if (typeof window.FELTLABELS_LEADS === "boolean") leads = window.FELTLABELS_LEADS;
    var vb = fig.viewBox || [0, 0, fig.width, fig.height];
    var W = vb[2], H = vb[3];
    var svg = el("svg", {
      "class": "lblov lblfelt feltfig",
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
        var pts = l.lead.pts.map(function (p) { return round(p[0] * W) + "," + round(p[1] * H); }).join(" ");
        g.appendChild(el("polyline", { "class": "lead", points: pts, fill: "none", stroke: l.color || "#1f2937", "stroke-width": 1.6 }));
        if (l.lead.dot) {
          g.appendChild(el("circle", { "class": "dot", cx: round(l.lead.dot[0] * W), cy: round(l.lead.dot[1] * H), r: 3.2 }));
        }
        nLeads++;
      }

      var t = el("text", {
        x: round(l.x * W), y: round(l.y * H),
        "font-size": round(l.size * H),
        "text-anchor": l.anchor || "start",
        fill: l.color || "#1f2937"
      });
      t.textContent = l.t;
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
    if (!window.__FELT) return stats;
    var allow = opts.lectures || window.FELTLABELS_LECTURES || ALLOW;
    var cards = (root || document).querySelectorAll(".pic img[data-f]");
    var jobs = [];
    for (var i = 0; i < cards.length; i++) {
      (function (img) {
        var key = img.getAttribute("data-f");
        var meta = window.__FELT[key];
        if (!meta || !meta.labels) { stats.skipped++; return; }
        if (allow.indexOf(meta.lec) === -1) { stats.skipped++; return; }
        var pic = img.closest(".pic") || img.parentNode;
        var old = pic.querySelector("svg.lblov");
        if (old && !opts.replace) { stats.skipped++; return; }
        jobs.push(load(meta.labels, opts.base).then(function (by) {
          var fig = by[key];
          if (!fig) { stats.skipped++; return; }
          var svg = build(fig);
          if (old) old.parentNode.removeChild(old);
          img.parentNode.insertBefore(svg, img.nextSibling);
          if (old) { /* the card is already wrapped by lbloverlay.js: move the layer into the wrapper */
            var w = img.parentNode;
            if (w && w.classList && w.classList.contains("picw")) w.appendChild(svg);
          }
          stats.built++; stats.labels += svg.__labels; stats.leads += svg.__leads;
        }));
      })(cards[i]);
    }
    return Promise.all(jobs).then(function () { return stats; });
  }

  window.FELTLABELS = {
    build: build,
    attach: attach,
    stats: stats,
    on: function () { return !!window.FELTLABELS_ON; }
  };
})();
