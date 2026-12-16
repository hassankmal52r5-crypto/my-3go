/* My 3go service worker - the app opens offline, cold, with no online-first step.

   Why this version exists:
   1. The page deleted every my3go cache and unregistered the worker the moment it noticed a newer
      build, then reloaded. Between that wipe and the new worker finishing its ~30 MB refill the app
      had nothing cached, so a cold open - or an open after a refill that did not finish on a weak
      connection - had no offline copy at all and asked to be opened online first.
   2. The figure scripts and the lecture files were precached under plain names while the page asks
      for them with a ?v= suffix, so those cached bytes never answered a real request; a lecture
      that had not been opened during an online session was not available offline at all.
   3. activate() filled the cache, so a deploy that did not finish activating left the shell only.
   Now: install fills the whole cache (the shell, every script the page asks for with its exact
   ?v=, and every lecture the manifest lists), each file on its own so one miss costs one file;
   the new worker only takes over once that is done; activate drops this app's older caches only,
   and only once the new cache can serve the shell; fetch is cache first, so a cold offline open
   renders immediately. BUILD still names the cache, so a new deploy installs a new worker, which
   fills a new cache and reloads the page once when it takes control.

   Bump BUILD on every deploy. */
const BUILD = "2026-12-16T1640";
const CACHE = "my3go-" + BUILD;
const PREFIX = "my3go-";
const CORE = ["./", "index.html", "bossdef.js?v=1", "lec/manifest.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "favicon-32.png", "icon-quiz-192.png"];
const REST = ["./", "index.html", "manifest.webmanifest", "figs.js", "sc.js", "sim.js", "stickers.js", "stickers-all-1.js", "stickers-all-2.js", "extra.js?v=75", "planfix.js?v=7", "figs2.js", "figs3_np.js", "figs3_photo.js", "figs3_tech.js", "clark.js", "clark_figs.js", "summ.js", "notes-unified.js?v=33", "appextras.js", "export-progress.js", "ne-mri.js", "unotes-bio.js", "unotes-np.js", "unotes-ct.js", "unotes-photo.js", "unotes-mri.js", "unotes-tech.js", "update-bar.js", "figs_drawn.js", "figs_drawn.js", "figs_gen1.js", "figs_gen2.js", "figs_gen3.js", "figs_gen4.js", "figs_gen5.js", "figs_gen6.js", "figs_gen7.js", "figs_gen8.js", "figs_gen9.js", "figs_gen10.js", "figs_gen11.js", "figs_gen12.js", "figs_gen13.js", "figs_gen14.js", "figs_gen15.js", "figs_gen16.js", "figs_gen17.js", "figs_gen18.js", "figs_gen19.js", "figs_gen20.js", "figs_gen21.js", "figs_gen22.js", "figs_gen23.js", "figs_gen24.js", "figs_gen25.js", "figs_gen26.js", "figs_gen27.js", "figs_gen28.js", "figs_gen29.js", "figs_gen30.js", "figs_gen31.js", "figs_gen32.js", "figs_gen33.js", "tables.js", "tapfig.js", "tap.js", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "favicon-32.png", "icon-quiz-192.png"].filter(a => !CORE.includes(a));
// Cache each file on its own. addAll() is all-or-nothing: one failed fetch (a phone on a
// flaky connection, a 26 MB app) killed the whole install and the new worker never activated,
// so the old build kept being served. A miss now costs one file, never the install.
function keep(cache, url) {
  return fetch(new Request(url, { cache: "reload" }))
    .then((r) => (r && r.ok ? cache.put(url, r).catch(() => {}) : null))
    .catch(() => null);
}
function pool(items, fn) {
  let i = 0;
  const run = () => (i >= items.length ? Promise.resolve()
    : Promise.resolve(fn(items[i++])).catch(() => {}).then(run));
  const lanes = [];
  for (let n = 0; n < Math.min(6, items.length); n++) lanes.push(run());
  return Promise.all(lanes);
}
// Everything the app can ask for: the shell (from a URL the CDN cannot have cached), every script
// and stylesheet the page references with its exact ?v=, and every lecture the manifest lists.
const EXTRA = ["summ.js", "dict_ar.json", "ne-mri.js", "ne-clark.js"];
async function fill(cache) {
  let urls = CORE.slice();
  let html = "";
  try {
    const r = await fetch("./index.html?b=" + BUILD, { cache: "no-store" });
    if (r && r.ok) {
      html = await r.text();
      const page = new Response(html, { headers: r.headers });
      await cache.put("./", page.clone()).catch(() => {});
      await cache.put("index.html", page).catch(() => {});
      const re = /<(?:script|link)[^>]*(?:src|href)=["']([^"'#]+)["']/gi;
      let m;
      while ((m = re.exec(html))) {
        const u = m[1];
        if (/^https?:|^\/\//.test(u)) continue;
        urls.push(u);
      }
    }
  } catch (e) {}
  // If the page could not be read, fall back to the old hand-kept list, so a bad connection during
  // install still leaves a working offline copy.
  if (!html) urls = urls.concat(REST);
  urls = urls.concat(EXTRA);
  // one file per lecture, with the hash the manifest gives it
  try {
    const man = await (await fetch("lec/manifest.js?b=" + BUILD, { cache: "no-store" })).text();
    const re = /"file"\s*:\s*"([^"]+)"[\s\S]*?"h"\s*:\s*"([^"]+)"/g;
    let m;
    while ((m = re.exec(man))) urls.push(m[1] + "?v=" + m[2]);
  } catch (e) {}
  const seen = new Set(), list = [];
  for (const u of urls) { if (!seen.has(u)) { seen.add(u); list.push(u); } }
  await pool(list, (u) => keep(cache, u));
}
// current cache first, then any older cache of this app, and the same path with the query ignored
// (a file cached under one ?v= still answers a request for another)
// A lecture file is matched on its exact URL, hash included: the ignoreSearch fallback let an old
// copy answer a request for a new ?v= hash, which is how a rebuilt question bank could be served
// stale. Everything else keeps the fallback, so a script cached under one ?v= still answers another.
function isLecKey(key) {
  try {
    const u = new URL(typeof key === "string" ? key : key.url, self.location.href);
    return /\/lec\/[^/]+\.js$/.test(u.pathname) && !/\/lec\/manifest\.(js|json)$/.test(u.pathname);
  } catch (e) { return false; }
}
async function lookup(key) {
  const strict = isLecKey(key);
  try {
    const cur = await caches.open(CACHE);
    let hit = await cur.match(key);
    if (!hit && !strict) hit = await cur.match(key, { ignoreSearch: true });
    if (hit) return hit;
  } catch (e) {}
  try {
    const keys = await caches.keys();
    for (const k of keys) {
      if (k === CACHE || !k.startsWith(PREFIX)) continue;
      const c = await caches.open(k);
      let h = await c.match(key);
      if (!h && !strict) h = await c.match(key, { ignoreSearch: true });
      if (h) return h;
    }
  } catch (e) {}
  return null;
}
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => fill(c)).catch(() => {}).then(() => {
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (err) {}
    /* first install (no active worker yet): activate at once so the app works offline immediately.
       An UPDATE leaves the old worker in charge and waits, so the page can offer the new build and the
       tap is what activates it. */
    try { if (!self.registration.active) return self.skipWaiting(); } catch (err) { return self.skipWaiting(); }
    return undefined;
  }).catch(() => {}));
});
self.addEventListener("message", (e) => {
  if (e.data === "build" && e.source) e.source.postMessage({ build: BUILD });
  if (e.data && e.data.type === "SKIP_WAITING") { try { self.skipWaiting().catch(() => {}); } catch (err) {} }
});
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    try {
      const c = await caches.open(CACHE);
      const shell = await c.match("index.html");
      // Drop this app's older caches only, and only once the new cache can serve the shell: the old
      // code dropped them first, which left nothing to open offline if the refill did not finish.
      if (shell) {
        const keys = await caches.keys();
        await Promise.all(keys.filter((k) => k !== CACHE && k.startsWith(PREFIX)).map((k) => caches.delete(k)));
      }
    } catch (err) {}
    try { await self.clients.claim(); } catch (err) {}
  })());
});
// inject the extra.js loader into served HTML (no index.html edit needed)
const CREDIT = '<div id="hk-credit" style="display:block;text-align:center;font-size:10px;font-family:system-ui,sans-serif;opacity:.45;pointer-events:none;direction:ltr;line-height:1.4;margin:18px 0 26px">Designed by R.t:Hassan kmal</div><script>document.addEventListener("DOMContentLoaded",function(){var c=document.getElementById("hk-credit"),a=document.getElementById("app");if(c&&a&&c.parentNode!==a)a.appendChild(c);});</'+'script>';
const TAG = '<script src="figs2.js" defer></' + 'script><script src="figs3_np.js" defer></' + 'script><script src="figs3_photo.js" defer></' + 'script><script src="figs3_tech.js" defer></' + 'script><script src="extra.js" defer></' + 'script><script src="clark.js" defer></' + 'script><script src="clark_figs.js" defer></' + 'script><script src="summ.js" defer></' + 'script>';
const GENTAG = '<script src="figs_gen1.js" defer></' + 'script><script src="figs_gen2.js" defer></' + 'script><script src="figs_gen3.js" defer></' + 'script><script src="figs_gen4.js" defer></' + 'script><script src="figs_gen5.js" defer></' + 'script><script src="figs_gen6.js" defer></' + 'script><script src="figs_gen7.js" defer></' + 'script><script src="figs_gen8.js" defer></' + 'script><script src="figs_gen9.js" defer></' + 'script><script src="figs_gen10.js" defer></' + 'script><script src="figs_gen11.js" defer></' + 'script><script src="figs_gen12.js" defer></' + 'script>' + '<script src="figs_gen13.js" defer></' + 'script><script src="figs_gen14.js" defer></' + 'script><script src="figs_gen15.js" defer></' + 'script><script src="figs_gen16.js" defer></' + 'script><script src="figs_gen17.js" defer></' + 'script><script src="figs_gen18.js" defer></' + 'script><script src="figs_gen19.js" defer></' + 'script><script src="figs_gen20.js" defer></' + 'script><script src="figs_gen21.js" defer></' + 'script><script src="figs_gen22.js" defer></' + 'script><script src="figs_gen23.js" defer></' + 'script><script src="figs_gen24.js" defer></' + 'script><script src="figs_gen25.js" defer></' + 'script><script src="figs_gen26.js" defer></' + 'script><script src="figs_gen27.js" defer></' + 'script><script src="figs_gen28.js" defer></' + 'script><script src="figs_gen29.js" defer></' + 'script><script src="figs_gen30.js" defer></' + 'script><script src="figs_gen31.js" defer></' + 'script><script src="figs_gen32.js" defer></' + 'script><script src="figs_gen33.js" defer></' + 'script>' + '<script src="tables.js?v=6" defer></' + 'script>';
const TAPTAG = '<script src="tapfig.js?v=' + BUILD + '" defer></' + 'script><script src="tap.js?v=' + BUILD + '" defer></' + 'script>';
const SWFIX = '<script>(function(){'
  + 'if(!("serviceWorker" in navigator)||location.protocol!=="https:")return;'
  + 'var CUR="' + BUILD + '";'
  + 'document.documentElement.setAttribute("data-build",CUR);'
  + 'navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).then(function(r){r.update().catch(function(){})}).catch(function(){});'
  /* ask the browser to keep this origin's cache: without it the cache can be evicted when the
     phone is short of space, which is how a few days without opening the app used to empty it */
  + 'try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){});}catch(e){}'
  + 'var RL="my3go.rl";'
  + 'function busy(){try{'
  + 'var ae=document.activeElement;'
  + 'if(ae&&(ae.tagName==="INPUT"||ae.tagName==="TEXTAREA"||ae.isContentEditable))return true;'
  + 'if(typeof qlock!=="undefined"&&qlock)return true;'
  + 'if(typeof tab!=="undefined"&&(tab==="quiz"||tab==="recall")){'
  + 'if((typeof qi!=="undefined"&&qi>0)||(typeof qscore!=="undefined"&&qscore>0)||(typeof ri!=="undefined"&&ri>0)||(typeof rshown!=="undefined"&&rshown))return true;'
  + '}'
  + '}catch(e){}return false;}'
  + 'var pending=0,reg=null,bar=null;'
  + 'function reloadNow(){'
  + 'if(busy()){pending=1;return;}'
  + 'try{var k=sessionStorage.getItem(RL);if(k&&Date.now()-Number(k)<20000)return;}catch(e){}'
  + 'try{sessionStorage.setItem(RL,String(Date.now()))}catch(e){}'
  + 'location.reload();'
  + '}'
  + 'window.my3goReload=reloadNow;'
  + 'function showBar(){if(bar||!document.body)return;'
  + 'bar=document.createElement("button");bar.id="updbar";bar.type="button";'
  + 'bar.innerHTML="<span>A new version is available</span><b>تحديث · Update</b>";'
  + 'bar.onclick=function(){if(pending)return;try{'
  + 'if(reg&&reg.waiting){bar.innerHTML="<span>Updating…</span>";reg.waiting.postMessage({type:"SKIP_WAITING"});}'
  + 'else{reloadNow();}}catch(e){reloadNow();}};'
  + 'document.body.appendChild(bar);}'
  + 'function watch(r){if(!r||reg===r&&r.__w)return;reg=r;r.__w=1;'
  + 'if(r.waiting&&navigator.serviceWorker.controller)showBar();'
  + 'try{r.addEventListener("updatefound",function(){var w=r.installing;if(!w)return;'
  + 'w.addEventListener("statechange",function(){if(w.state==="installed"&&navigator.serviceWorker.controller)showBar();});});}catch(e){}}'
  + 'try{if(navigator.serviceWorker.ready)navigator.serviceWorker.ready.then(watch).catch(function(){});'
  + 'navigator.serviceWorker.getRegistration().then(function(r){if(r)watch(r);}).catch(function(){});'
  + 'navigator.serviceWorker.addEventListener("controllerchange",function(){if(bar)reloadNow();});}catch(e){}'
  + 'setInterval(function(){if(pending&&!busy())reloadNow();},3000);'
  + 'function probe(){'
  + 'if(busy()){setTimeout(probe,20000);return;}'
  + 'fetch("sw.js?probe="+Date.now(),{cache:"no-store"}).then(function(r){return r.text()}).then(function(t){'
  + 'var m=/const BUILD = "([^"]+)"/.exec(t);'
  + 'if(!m||m[1]===CUR)return;'
  + 'var guard="my3go.upd";if(sessionStorage.getItem(guard)===m[1])return;'
  + 'sessionStorage.setItem(guard,m[1]);'
  /* a newer build exists: let the browser install it. Nothing is deleted here - the new worker
     fills its own cache first and only then drops the old one, so the offline copy is never gone. */
  + 'navigator.serviceWorker.getRegistration().then(function(rg){return rg&&rg.update()}).catch(function(){});'
  + '}).catch(function(){});'
  + '}'
  + 'setTimeout(probe,3000);setInterval(probe,30000);'
  + 'document.addEventListener("visibilitychange",function(){if(!document.hidden)probe()});'
  + 'window.addEventListener("online",probe);'
  + 'try{var st=document.createElement("style");st.textContent="#updbar{position:fixed;left:10px;right:10px;bottom:12px;z-index:2147482000;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 14px;border:0;border-radius:14px;background:#4f46e5;color:#fff;font:600 13.5px/1.35 system-ui,-apple-system,sans-serif;box-shadow:0 8px 24px rgba(49,46,129,.35);direction:ltr;text-align:left}#updbar b{background:#fff;color:#4338ca;padding:5px 10px;border-radius:999px;font-size:12.5px;white-space:nowrap}";document.head.appendChild(st);}catch(e){}'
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
    const outT = (out5.includes("tables.js") || !out5.includes("figs_gen33.js")) ? out5 :
      out5.replace(/(<script src="figs_gen33\.js[^"]*" defer><\/script>)/, "$1" + '<script src="tables.js?v=6" defer></' + 'script>');
    // tap.js: the tables and the drawn figures become touchable (figures data first)
    const outT2 = outT.includes("tap.js") ? outT :
      (outT.includes("tables.js") ? outT.replace(/(<script src="tables\.js[^"]*" defer><\/script>)/, "$1" + TAPTAG) :
        (outT.includes("</body>") ? outT.replace("</body>", TAPTAG + "</body>") : outT + TAPTAG));
    const out6 = outT2.includes("updateViaCache") ? outT2 : (outT2.includes("</body>") ? outT2.replace("</body>", SWFIX + "</body>") : outT2 + SWFIX);
    const NATAG = '<script src="notes-unified.js?v=33" defer></' + 'script><script src="appextras.js?v=9" defer></' + 'script><script src="export-progress.js?v=2" defer></' + 'script><script src="planfix.js?v=7" defer></' + 'script><script src="planv5.js?v=3" defer></' + 'script>';
    const out7 = outT2.includes("notes-unified.js?v=33") ? out6 : (out6.includes("</body>") ? out6.replace("</body>", NATAG + "</body>") : out6 + NATAG);
    return new Response(out7, { status: res.status, statusText: res.statusText, headers: h });
  });
}
// cache first: a cold open renders from the offline copy with no connection at all; the network is
// only asked when the file is not in the cache. A new build is still picked up through the worker
// update - BUILD names the cache, so a deploy installs a new worker, which fills a new cache and
// reloads the page once when it takes control.
let shellChecked = false;
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  // Only our own files are cached or served from cache. A cross-origin request (translation,
  // pronunciation, any API) is network only: if it fails it must fail, never be answered with a
  // cached response for a different query or with the app page.
  if (url.origin !== location.origin) return;
  // The lecture manifest is the one file that must never come from a cache: it is how a newly
  // added lecture appears on the next open. Network first, cache busted past the CDN.
  // Lecture files themselves are cache first again. Every lecture URL carries the manifest's hash
  // as ?v=, so a rebuilt file has a new URL: it misses the cache once, is fetched once, and is then
  // served from cache instantly. Serving them network first made every open re-download the whole
  // lecture set (69 requests, 2.1 MB) and left a lecture on the loading card whenever that refetch
  // was slow or failed.
  if (/\/lec\/manifest\.(js|json)$/.test(url.pathname)) {
    e.respondWith(fetch(url.origin + url.pathname + "?t=" + Date.now(), { cache: "no-store" }).then((res) => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {}); }
      return res;
    }).catch(async () => {
      const hit = await lookup(e.request) || await lookup("lec/manifest.js");
      return hit || Response.error();
    }));
    return;
  }
  if (e.request.mode === "navigate") {
    // NETWORK FIRST for the page itself: an online open must always run the newest app code, because
    // the shell carries the UI logic (timers, tabs, quiz view) and a cached shell kept an old build
    // running for a whole session after a deploy. The cache still answers instantly offline, and a
    // slow connection falls back to it after a short wait instead of hanging.
    e.respondWith((async () => {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => { try { ctrl.abort(); } catch (err) {} }, 3500);
        let res = null;
        try {
          const dir = url.pathname.replace(/[^/]*$/, "");
          res = await fetch(new Request(url.origin + dir + "index.html?b=" + BUILD + "&t=" + Date.now(), { cache: "no-store", signal: ctrl.signal, credentials: "same-origin" }));
        } finally { clearTimeout(timer); }
        if (res && res.ok) {
          const ct = res.headers.get("content-type") || "";
          if (ct.includes("text/html")) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => { c.put("./", copy.clone()).catch(() => {}); c.put("index.html", copy).catch(() => {}); }).catch(() => {});
            return inject(res, e.request);
          }
        }
      } catch (err) {}
      const hit = await lookup("./") || await lookup("index.html");
      if (hit) return inject(hit, e.request);
      try {
        const res = await fetch(e.request);
        return inject(res, e.request);
      } catch (err) {
        return Response.error();
      }
    })());
    return;
  }
  e.respondWith((async () => {
    const hit = await lookup(e.request);
    if (hit) return hit;
    try {
      const res = await fetch(new Request(e.request, { cache: "no-cache" }));
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy).catch(() => {})).catch(() => {});
      }
      return res;
    } catch (err) {
      return Response.error();
    }
  })());
});
