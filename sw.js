// Bump BUILD on every deploy: it names the cache, so a new deploy installs a new worker,
// activate() drops the old cache, and the page reloads itself once the new worker takes control.
const BUILD = "2026-12-15T0645";
const CACHE = "my3go-" + BUILD;
const CORE = ["./", "index.html", "lec/manifest.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "favicon-32.png", "icon-quiz-192.png"];
const REST = ["./", "index.html", "manifest.webmanifest", "figs.js", "sc.js", "sim.js", "stickers.js", "stickers-all-1.js", "stickers-all-2.js", "extra.js?v=75", "planfix.js?v=7", "figs2.js", "figs3_np.js", "figs3_photo.js", "figs3_tech.js", "clark.js", "clark_figs.js", "summ.js", "notes-ar.js?v=31", "appextras.js", "export-progress.js", "ne-mri.js", "figs_gen1.js", "figs_gen2.js", "figs_gen3.js", "figs_gen4.js", "figs_gen5.js", "figs_gen6.js", "figs_gen7.js", "figs_gen8.js", "figs_gen9.js", "figs_gen10.js", "figs_gen11.js", "figs_gen12.js", "figs_gen13.js", "figs_gen14.js", "figs_gen15.js", "figs_gen16.js", "figs_gen17.js", "figs_gen18.js", "figs_gen19.js", "figs_gen20.js", "figs_gen21.js", "figs_gen22.js", "figs_gen23.js", "figs_gen24.js", "figs_gen25.js", "figs_gen26.js", "figs_gen27.js", "figs_gen28.js", "figs_gen29.js", "figs_gen30.js", "figs_gen31.js", "figs_gen32.js", "figs_gen33.js", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "favicon-32.png", "icon-quiz-192.png"].filter(a => !CORE.includes(a));
// Cache each file on its own. addAll() is all-or-nothing: one failed fetch (a phone on a
// flaky connection, a 26 MB app) killed the whole install and the new worker never activated,
// so the old build kept being served. A miss now costs one file, never the install.
function cacheEach(cache, list) {
  return Promise.all(list.map((a) => fetch(new Request(a, { cache: "reload" }))
    .then((r) => (r && r.ok ? cache.put(a, r).catch(() => {}) : null))
    .catch(() => null)));
}
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => cacheEach(c, CORE)).catch(() => {}).then(() => self.skipWaiting().catch(() => {})));
});
self.addEventListener("message", (e) => {
  if (e.data === "build" && e.source) e.source.postMessage({ build: BUILD });
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k.startsWith("my3go-")).map((k) => caches.delete(k)))).then(() => self.clients.claim()).then(() => caches.open(CACHE).then((c) => cacheEach(c, REST))).catch(() => {}));
});
// inject the extra.js loader into served HTML (no index.html edit needed)
const CREDIT = '<div id="hk-credit" style="position:fixed;bottom:3px;left:0;right:0;text-align:center;font-size:10px;font-family:system-ui,sans-serif;opacity:.45;pointer-events:none;z-index:99999;direction:ltr;line-height:1.4">Designed by R.t:Hassan kmal</div>';
const TAG = '<script src="figs2.js" defer></' + 'script><script src="figs3_np.js" defer></' + 'script><script src="figs3_photo.js" defer></' + 'script><script src="figs3_tech.js" defer></' + 'script><script src="extra.js" defer></' + 'script><script src="clark.js" defer></' + 'script><script src="clark_figs.js" defer></' + 'script><script src="summ.js" defer></' + 'script>';
const GENTAG = '<script src="figs_gen1.js" defer></' + 'script><script src="figs_gen2.js" defer></' + 'script><script src="figs_gen3.js" defer></' + 'script><script src="figs_gen4.js" defer></' + 'script><script src="figs_gen5.js" defer></' + 'script><script src="figs_gen6.js" defer></' + 'script><script src="figs_gen7.js" defer></' + 'script><script src="figs_gen8.js" defer></' + 'script><script src="figs_gen9.js" defer></' + 'script><script src="figs_gen10.js" defer></' + 'script><script src="figs_gen11.js" defer></' + 'script><script src="figs_gen12.js" defer></' + 'script>' + '<script src="figs_gen13.js" defer></' + 'script><script src="figs_gen14.js" defer></' + 'script><script src="figs_gen15.js" defer></' + 'script><script src="figs_gen16.js" defer></' + 'script><script src="figs_gen17.js" defer></' + 'script><script src="figs_gen18.js" defer></' + 'script><script src="figs_gen19.js" defer></' + 'script><script src="figs_gen20.js" defer></' + 'script><script src="figs_gen21.js" defer></' + 'script><script src="figs_gen22.js" defer></' + 'script><script src="figs_gen23.js" defer></' + 'script><script src="figs_gen24.js" defer></' + 'script><script src="figs_gen25.js" defer></' + 'script><script src="figs_gen26.js" defer></' + 'script><script src="figs_gen27.js" defer></' + 'script><script src="figs_gen28.js" defer></' + 'script><script src="figs_gen29.js" defer></' + 'script><script src="figs_gen30.js" defer></' + 'script><script src="figs_gen31.js" defer></' + 'script><script src="figs_gen32.js" defer></' + 'script><script src="figs_gen33.js" defer></' + 'script>';
const SWFIX = '<script>(function(){'
  + 'if(!("serviceWorker" in navigator)||location.protocol!=="https:")return;'
  + 'var CUR="' + BUILD + '";'
  + 'document.documentElement.setAttribute("data-build",CUR);'
  + 'navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).then(function(r){r.update().catch(function(){})}).catch(function(){});'
  + 'var RL="my3go.rl";'
  + 'function busy(){try{'
  + 'var ae=document.activeElement;'
  + 'if(ae&&(ae.tagName==="INPUT"||ae.tagName==="TEXTAREA"||ae.isContentEditable))return true;'
  + 'if(typeof qlock!=="undefined"&&qlock)return true;'
  + 'if(typeof tab!=="undefined"&&(tab==="quiz"||tab==="recall")){'
  + 'if((typeof qi!=="undefined"&&qi>0)||(typeof qscore!=="undefined"&&qscore>0)||(typeof ri!=="undefined"&&ri>0)||(typeof rshown!=="undefined"&&rshown))return true;'
  + '}'
  + '}catch(e){}return false;}'
  + 'function reloadNow(){'
  + 'try{var k=sessionStorage.getItem(RL);if(k&&Date.now()-Number(k)<30000)return;}catch(e){}'
  + 'if(busy()){setTimeout(reloadNow,20000);return;}'
  + 'try{sessionStorage.setItem(RL,String(Date.now()))}catch(e){}'
  + 'location.reload();'
  + '}'
  + 'window.my3goReload=reloadNow;'
  + 'if(navigator.serviceWorker.addEventListener){navigator.serviceWorker.addEventListener("controllerchange",function(){setTimeout(reloadNow,600)});}'
  + 'function probe(){'
  + 'if(busy()){setTimeout(probe,20000);return;}'
  + 'fetch("sw.js?probe="+Date.now(),{cache:"no-store"}).then(function(r){return r.text()}).then(function(t){'
  + 'var m=/const BUILD = "([^"]+)"/.exec(t);'
  + 'if(!m||m[1]===CUR)return;'
  + 'var guard="my3go.upd";if(sessionStorage.getItem(guard)===m[1])return;'
  + 'sessionStorage.setItem(guard,m[1]);'
  + 'caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k.indexOf("my3go")===0}).map(function(k){return caches.delete(k)}))})'
  + '.then(function(){return navigator.serviceWorker.getRegistration()})'
  + '.then(function(rg){return rg&&rg.unregister()})'
  + '.then(function(){reloadNow()}).catch(function(){reloadNow()});'
  + '}).catch(function(){});'
  + '}'
  + 'setTimeout(probe,3000);setInterval(probe,30000);'
  + 'document.addEventListener("visibilitychange",function(){if(!document.hidden)probe()});'
  + 'window.addEventListener("online",probe);'
  + '})()</' + 'script>';
const MASK = "<style id=\"jl-mask-css\">html.jl-loading body{visibility:hidden!important}html.jl-loading::before{content:\"\";position:fixed;inset:0;background:#f7f9fc;z-index:2147483000}html.jl-loading::after{content:\"Preparing your lectures...\";position:fixed;top:45%;left:0;right:0;text-align:center;font:600 17px/1.5 system-ui,-apple-system,sans-serif;color:#334155;z-index:2147483001;animation:jlpulse 1.3s ease-in-out infinite}@keyframes jlpulse{0%,100%{opacity:.35}50%{opacity:1}}</style><script id=\"jl-mask-boot\">(function(){var d=document.documentElement;d.className+=\" jl-loading\";var done=false;window.jlReady=function(){if(done)return;done=true;d.className=d.className.replace(/\\s*jl-loading/g,\"\")};window.addEventListener(\"load\",function(){setTimeout(window.jlReady,400)});setTimeout(window.jlReady,15000)})();</script>";
const FIXSTYLE = '<style>.pic{padding-top:36px}.pic .vexp{top:0;right:10px}.trfade{opacity:.55;font-size:.92em}</style>';
function inject(res, req) {
  if (!res || !res.ok || req.mode !== "navigate") return Promise.resolve(res);
  const ct = res.headers.get("content-type") || "";
  if (!ct.includes("text/html")) return Promise.resolve(res);
  const h = res.headers;
  return res.text().then((html) => {
    // loading mask first: it must be in the document before anything paints
    if (!html.includes("jl-mask-css") && /<head[^>]*>/i.test(html)) html = html.replace(/<head[^>]*>/i, function (m) { return m + MASK; });
    const out = html.includes("figs2.js") ? html : (html.includes("</body>") ? html.replace("</body>", TAG + "</body>") : html + TAG);
    const out2 = out.includes("summ.js") ? out : out.replace("</body>", '<script src="summ.js" defer></' + 'script></body>');
  const out3 = out2.includes("hk-credit") ? out2 : (out2.includes("</body>") ? out2.replace("</body>", CREDIT + "</body>") : out2 + CREDIT);
    // hide the "online" status text (keep offline warning) — patch applied to served HTML
    const out4 = out3.split("${navigator.onLine?'online':'offline'}").join("${navigator.onLine?'':'offline'}").split('el.textContent=on?"online":"offline"').join('el.textContent=on?"":"offline"');
    // gen scripts must execute AFTER figs2/figs3 (they override FIGDATA keys); index.html puts those scripts after </html>, so inject after clark_figs.js tag
    const out5 = out4.includes("figs_gen1.js") ? out4 :
      (out4.includes("clark_figs.js") ?
        out4.replace(/(<script src="clark_figs\.js[^"]*" defer><\/script>)/, FIXSTYLE + "$1" + GENTAG) :
        (out4.includes("</body>") ? out4.replace("</body>", FIXSTYLE + GENTAG + "</body>") : out4 + FIXSTYLE + GENTAG));
    const out6 = out5.includes("updateViaCache") ? out5 : (out5.includes("</body>") ? out5.replace("</body>", SWFIX + "</body>") : out5 + SWFIX);
    const NATAG = '<script src="notes-ar.js?v=31" defer></' + 'script><script src="appextras.js?v=9" defer></' + 'script><script src="export-progress.js?v=1" defer></' + 'script><script src="planfix.js?v=7" defer></' + 'script><script src="planv5.js?v=3" defer></' + 'script>';
    const out7 = out6.includes("notes-ar.js?v=31") ? out6 : (out6.includes("</body>") ? out6.replace("</body>", NATAG + "</body>") : out6 + NATAG);
    return new Response(out7, { status: res.status, statusText: res.statusText, headers: h });
  });
}
// network first (fresh content when online), cache fallback (works offline)
// A page load must never be answered from a stale edge or disk copy. GitHub Pages serves HTML
// through a CDN with a ten-minute TTL, so the navigation is fetched from a URL that carries the
// build stamp: a new build is a new URL, which the CDN cannot have cached.
function freshNav() {
  return fetch("./index.html?b=" + BUILD, { cache: "no-store" }).then((res) => {
    if (res && res.ok) {
      const copy = res.clone();
      caches.open(CACHE).then((c) => { c.put("./", copy.clone()); c.put("index.html", copy); }).catch(() => {});
      return res;
    }
    return res;
  });
}
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  // Only our own files are cached or served from cache. A cross-origin request (translation,
  // pronunciation, any API) is network only: if it fails it must fail, never be answered with a
  // cached response for a different query or with the app page.
  if (url.origin !== location.origin) return;
  // The lecture manifest is the one file that must never come from a cache: it is how a newly
  // added lecture appears on the next open. Network first, cache busted past the CDN.
  if (/\/lec\/manifest\.(js|json)$/.test(url.pathname)) {
    e.respondWith(fetch(url.origin + url.pathname + "?t=" + Date.now(), { cache: "no-store" }).then((res) => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {}); }
      return res;
    }).catch(() => caches.match(e.request).then((h) => h || caches.match("lec/manifest.js")).then((r) => r || Response.error())));
    return;
  }
  const isNav = e.request.mode === "navigate";
  if (isNav) {
    e.respondWith(freshNav().then((res) => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {}); }
      return inject(res, e.request);
    }).catch(() => caches.match(e.request).then((hit) => inject(hit, e.request)).then((r) => {
      if (r) return r;
      return caches.match("./").then((h) => inject(h, e.request));
    })));
    return;
  }
  // Code is network-first: the app shell, the loader, the plan, the notes and the figure scripts
  // are always asked for over the network (revalidated, so a 304 costs almost nothing) and only
  // fall back to this build's cache when there is no connection. A stale build can no longer be
  // pinned as the thing we serve.
  const isCode = /\.(?:js|mjs|json|webmanifest)$/i.test(url.pathname) || url.pathname === "/" || /\/index\.html$/.test(url.pathname);
  if (isCode) {
    e.respondWith(fetch(new Request(e.request, { cache: "no-cache" })).then((res) => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {}); }
      return res;
    }).catch(() => caches.match(e.request).then((hit) => hit || Response.error())));
    return;
  }
  // Heavy immutable assets (figures, icons, fonts) stay cache-first so the app opens instantly
  // offline and does not re-download them on every launch. They are refreshed in the background.
  e.respondWith(caches.match(e.request).then((hit) => {
    const refresh = fetch(e.request, { cache: "reload" }).then((res) => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {}); }
      return res;
    });
    if (hit) { refresh.catch(() => {}); return hit; }
    return refresh.catch(() => Response.error());
  }));
});
