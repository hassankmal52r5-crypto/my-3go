/* update-bar.js - "a new version is available", tapped by the user, never automatic.
   The new service worker installs and WAITS (sw.js skips waiting only on a first install), so the
   app keeps running the build it already has. When a worker is waiting we show a small bar; the tap
   asks that worker to take over (SKIP_WAITING) and the reload happens on controllerchange, once.
   Nothing here reloads on a timer, and nothing reloads while a question or a reading is in progress:
   if he taps mid-question the reload waits until he is free. Offline there is no waiting worker, so
   the bar never appears. */
(function () {
  if (!("serviceWorker" in navigator) || location.protocol !== "https:") return;
  var bar = null, reg = null, pending = 0, reloaded = 0;

  function busy() {
    try {
      var ae = document.activeElement;
      if (ae && (ae.tagName === "INPUT" || ae.tagName === "TEXTAREA" || ae.isContentEditable)) return true;
      if (typeof qlock !== "undefined" && qlock) return true;
      if (typeof tab !== "undefined" && (tab === "quiz" || tab === "recall")) {
        if ((typeof qi !== "undefined" && qi > 0) || (typeof qscore !== "undefined" && qscore > 0)) return true;
      }
      if (typeof DR !== "undefined" && DR && !DR.done) return true;
    } catch (e) {}
    return false;
  }

  function reload() {
    if (reloaded) return;
    if (busy()) { pending = 1; if (bar) bar.querySelector("span").textContent = "A new version is ready - it will load when you finish"; return; }
    reloaded = 1;
    try { sessionStorage.setItem("my3go.upd.reload", String(Date.now())); } catch (e) {}
    location.reload();
  }

  function css() {
    if (document.getElementById("updbar-css")) return;
    var s = document.createElement("style");
    s.id = "updbar-css";
    s.textContent = "#updbar{position:fixed;left:10px;right:10px;bottom:12px;z-index:2147482000;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 14px;border:0;border-radius:14px;background:#4f46e5;color:#fff;font:600 13.5px/1.35 system-ui,-apple-system,sans-serif;box-shadow:0 8px 24px rgba(49,46,129,.35);direction:ltr;text-align:left;cursor:pointer}"
      + "#updbar b{background:#fff;color:#4338ca;padding:5px 10px;border-radius:999px;font-size:12.5px;white-space:nowrap}"
      + "#updbar:active{transform:scale(.99)}";
    (document.head || document.documentElement).appendChild(s);
  }

  function show() {
    if (bar || !document.body) return;
    css();
    bar = document.createElement("button");
    bar.id = "updbar";
    bar.type = "button";
    bar.innerHTML = "<span>A new version is available</span><b>تحديث · Update</b>";
    bar.onclick = function () {
      if (pending) { reload(); return; }
      bar.querySelector("b").textContent = "…";
      try {
        if (reg && reg.waiting) { reg.waiting.postMessage({ type: "SKIP_WAITING" }); return; }
      } catch (e) {}
      reload();
    };
    document.body.appendChild(bar);
  }

  function watch(r) {
    if (!r) return;
    reg = r;
    if (r.waiting && navigator.serviceWorker.controller) show();
    try {
      r.addEventListener("updatefound", function () {
        var w = r.installing;
        if (!w) return;
        w.addEventListener("statechange", function () {
          if (w.state === "installed" && navigator.serviceWorker.controller) show();
        });
      });
    } catch (e) {}
  }

  try {
    if (navigator.serviceWorker.ready) navigator.serviceWorker.ready.then(watch).catch(function () {});
    navigator.serviceWorker.getRegistration().then(watch).catch(function () {});
    navigator.serviceWorker.addEventListener("controllerchange", function () { if (bar) reload(); });
  } catch (e) {}

  setInterval(function () { if (pending && !busy()) reload(); }, 3000);
})();
