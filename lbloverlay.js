/* Label overlays for figures.
   A generated illustration carries no text; its labels are a separate svg layer laid over the
   image. A figure opts in by putting that layer in its card as <svg class="lblov" viewBox="0 0 W H">
   straight after the img, where W and H are the image's own pixel size. Nothing else changes:
   a figure with no .lblov is not touched, not wrapped, not re-rendered.
   The overlay is pointer-events:none and translate="no" so it never takes a tap and a browser
   never machine-translates the labels. */
(function () {
  var st = document.createElement("style");
  st.textContent =
    ".picw{position:relative;display:inline-block;line-height:0;max-width:100%}" +
    ".picw>img{width:100%;display:block}" +
    ".lblov{position:absolute;left:0;top:0;width:100%;height:100%;z-index:5;pointer-events:none;user-select:none;-webkit-user-select:none}";
  document.head.appendChild(st);

  window.__LBL = window.__LBL || {};

  /* An orphan label layer: an svg.lblov that sits OUTSIDE its .pic (bio-03's LET
     figure ships the layer in a wrapper div beside the picture, with no CSS for the
     wrapper). Unwired, it renders at natural size as huge loose text over the card
     and the figure itself looks unlabelled. Adopt it into the nearest picture in
     the same wrapper/section so the normal wiring below positions it. */
  function adoptOrphans() {
    var svgs = document.querySelectorAll("svg.lblov");
    for (var i = 0; i < svgs.length; i++) {
      var svg = svgs[i];
      if (svg.closest(".pic")) continue;
      /* A side-label column (bio-03 LET: labels in a flex column beside the
         picture, each aligned to its track) is not an overlay at all. The
         rough-wool rule svg.lblov.lblfelt{position:absolute} pulls it out of
         the flex row and stretches it over the whole card as huge loose text.
         Put it back in flow at its column size; do not adopt it onto the image. */
      if (svg.closest(".letlab")) {
        if (!svg.__sidestatic) {
          svg.__sidestatic = 1;
          svg.style.position = "static";
          svg.style.width = "100%";
          svg.style.height = "100%";
        }
        continue;
      }
      var host = svg.parentElement, pic = null, hops = 0;
      while (host && hops < 4 && !pic) {
        pic = host.querySelector(".pic img[data-f]") ? host.querySelector(".pic") : null;
        host = host.parentElement; hops++;
      }
      if (pic) pic.appendChild(svg);
    }
  }

  function wire() {
    adoptOrphans();
    var pics = document.querySelectorAll(".pic");
    for (var i = 0; i < pics.length; i++) {
      var pic = pics[i];
      if (pic.getAttribute("data-lblwired")) continue;
      var img = pic.querySelector("img[data-f]");
      var svg = pic.querySelector("svg.lblov");
      if (!img || !svg) continue;
      var w = document.createElement("div");
      w.className = "picw";
      img.parentNode.insertBefore(w, img);
      w.appendChild(img);
      svg.setAttribute("translate", "no");
      svg.setAttribute("aria-hidden", "true");
      w.appendChild(svg);
      var key = img.getAttribute("data-f");
      if (key) window.__LBL[key] = svg.outerHTML;
      pic.setAttribute("data-lblwired", "1");
    }
  }

  var t = null;
  function soon() { if (t) return; t = setTimeout(function () { t = null; try { wire(); } catch (e) {} }, 120); }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", soon);
  else soon();
  try {
    new MutationObserver(soon).observe(document.documentElement, { childList: true, subtree: true });
  } catch (e) {}
  setInterval(function () { try { wire(); } catch (e) {} }, 1200);

  /* Zoom must carry the labels with the picture: the fullscreen view shows the same image, so the
     same layer goes over it at the same viewBox. Composited in the DOM, not baked into a new image,
     so the labels stay code and stay translatable-off. */
  var _open = window.openPic;
  if (typeof _open === "function") {
    window.openPic = function (src) {
      _open(src);
      var lay = window.__LBL && window.__LBL[src];
      if (!lay) return;
      var box = document.querySelector("#vfull .svgin");
      if (!box) return;
      var img = box.querySelector("img");
      if (!img) return;
      var w = document.createElement("div");
      w.className = "picw";
      w.style.width = "100%";
      box.insertBefore(w, img);
      w.appendChild(img);
      var holder = document.createElement("div");
      holder.innerHTML = lay;
      var svg = holder.firstChild;
      if (svg) {
        svg.setAttribute("translate", "no");
        svg.setAttribute("aria-hidden", "true");
        w.appendChild(svg);
      }
    };
  }
})();
