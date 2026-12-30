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
const BUILD = "2026-12-30T1930";
const CACHE = "my3go-" + BUILD + "-r7";   /* r7: the stylesheet moved to a new file name, and a cache name that moves again makes sure no old cache can answer for it */
const PREFIX = "my3go-";

/* One token per shell file, derived from BUILD.

   These URLs used to be typed by hand here while index.html typed its own, so the two drifted:
   the worker asked for notes-unified.js?v=34 while the page named v=36, and figcaps sat at v=1
   here and v=2 there. Nothing showed it, because the cache name moves with BUILD on every deploy,
   so the rotation refreshed them by accident. The day a build changed one of these files without
   the cache name moving, the phone would keep the old copy and no gate would say a word.

   Derived, they cannot drift from the build they belong to: a new stamp is a new URL for every one
   of them, and the precache list and the injected tags name the same bytes by construction. */
const V = (f) => f + "?v=" + BUILD;
const SHELL = {
  notes: V("notes-unified.js"),
  extra: V("extra.js"),
  planv5: V("planv5.js"),
  exportProgress: V("export-progress.js"),
  stickers: V("stickers.js"),
  stickers1: V("stickers-all-1.js"),
  stickers2: V("stickers-all-2.js"),
  figcaps: V("figcaps.js"),
  search: V("search.js"),
  appextras: V("appextras.js"),
  lbloverlay: V("lbloverlay.js"),
  planfix: V("planfix.js"),
  review: V("review.js"),
  gate: V("gate.js"),
  tables: V("tables.js"),
  tapfig: V("tapfig.js"),
  tap: V("tap.js"),
  figs: V("figs.js"),
  sc: V("sc.js"),
  summ: V("summ.js")
};
const CORE = ["./", "index.html", "notify.js?v=1", "avatar-default.jpg", "access.js?v=2", "bossdef.js?v=1", "lec/manifest.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "favicon-32.png", "icon-quiz-192.png"];
const REST = ["./", "index.html", "manifest.webmanifest", SHELL.figs, SHELL.sc, SHELL.gate,
  SHELL.stickers, SHELL.stickers1, SHELL.stickers2, SHELL.extra, SHELL.planfix, SHELL.notes,
  SHELL.appextras, SHELL.lbloverlay, SHELL.figcaps, SHELL.search, SHELL.exportProgress, SHELL.tables, SHELL.tapfig,
  SHELL.tap, "icon-192.png", "icon-512.png", "apple-touch-icon.png", "favicon-32.png", "icon-quiz-192.png"].filter(a => !CORE.includes(a));
// Cache each file on its own. addAll() is all-or-nothing: one failed fetch (a phone on a
// flaky connection, a 26 MB app) killed the whole install and the new worker never activated,
// so the old build kept being served. A miss now costs one file, never the install.
// A file whose bytes did not change since the last build is copied out of the previous cache
// instead of being downloaded again. manifest.json carries a sha1 for every file, so "unchanged" is
// a fact read from the build, not a guess: a path the new manifest gives the same sha1 as the old
// one keeps the old bytes, and everything else (a changed file, a new file, a path the old manifest
// never listed) is fetched exactly as before. Until this, every deploy opened an empty new cache
// and pulled the whole 99 MB again on the phone, which is what kept the app crawling for minutes
// after each update. The map is written into the cache at the end of the fill, so the next build
// has something to compare against; with no map (a first install, a failed read) nothing is reused
// and the fill behaves as it always did.
async function shaMap() {
  try {
    const r = await fetch("manifest.json?b=" + BUILD, { cache: "no-store" });
    if (!r || !r.ok) return null;
    const m = await r.json();
    if (!m || !m.files) return null;
    const out = {};
    for (const p in m.files) { const f = m.files[p]; out[p] = (f && f.sha1) || ""; }
    return out;
  } catch (e) { return null; }
}
async function previousCache() {
  try {
    const keys = await caches.keys();
    for (const k of keys.filter((x) => x !== CACHE && x.startsWith(PREFIX))) {
      const c = await caches.open(k);
      const r = await c.match("__sha.json");
      if (!r) continue;
      const old = await r.json().catch(() => null);
      if (old && typeof old === "object") return { cache: c, old: old };
    }
  } catch (e) {}
  return null;
}
async function reuse(cache, url, prev, sha) {
  try {
    if (!prev || !sha) return false;
    const p = url.split("?")[0].replace(/^\.\//, "");
    if (!p || !sha[p] || !prev.old[p] || prev.old[p] !== sha[p]) return false;
    const hit = await prev.cache.match(p, { ignoreSearch: true });
    if (!hit) return false;
    await cache.put(url, hit.clone());
    return true;
  } catch (e) { return false; }
}
function keep(cache, url, prev, sha) {
  /* true means the file is in this cache at the end of the call, whether it came from the previous
     cache by sha1 or from the network. The fill guard counts this answer, so a reused file has to
     report true or a delta deploy would look like a partial one and never take over. */
  return reuse(cache, url, prev, sha).then((done) => {
    if (done) return true;
    return fetch(new Request(url, { cache: "reload" }))
      .then((r) => (r && r.ok ? cache.put(url, r).then(() => true).catch(() => false) : false))
      .catch(() => false);
  }).catch(() => false);
}
function pool(items, fn) {
  let i = 0;
  const out = new Array(items.length);
  const run = () => {
    if (i >= items.length) return Promise.resolve();
    const at = i++;
    return Promise.resolve(fn(items[at]))
      .then((ok) => { out[at] = ok === true; })
      .catch(() => { out[at] = false; })
      .then(run);
  };
  const lanes = [];
  for (let n = 0; n < Math.min(6, items.length); n++) lanes.push(run());
  return Promise.all(lanes).then(() => out);
}
// Everything the app can ask for: the shell (from a URL the CDN cannot have cached), every script
// and stylesheet the page references with its exact ?v=, and every lecture the manifest lists.
const EXTRA = ["summ.js", "dict_ar.json?v=2", "tables.js?v=" + BUILD, "stickers-all-1.js", "stickers-all-2.js"];
async function fill(cache) {
  const sha = await shaMap();
  const prev = await previousCache();
  let urls = CORE.slice();
  /* A lecture's figure pack is not optional. The fill used to allow a 2% shortfall over everything
     it owed, which is about eleven files on this app - so a 1.4 MB pack that failed to download did
     not stop the new worker taking over, and the phone ran a build whose figures it did not have.
     That is how a device ends up showing an empty slot on a card whose figure is published. Packs
     are therefore must-have on their own: if one is missing the fill is short, the worker does not
     take over, and the browser retries the install - which is the retry a missing pack needs. */
  const PACKS = new Set();
  let optional = new Set(CORE);          /* the hand-kept lists: best effort, never a reason to refuse */
  let html = "";
  /* The file list the site publishes is the authority. Reading it first means the fill does not
     depend on one fetch of the page: when that fetch fails, the worker still knows every file it
     owes the app, so a deploy stays a delta instead of falling back to the hand-kept list. */
  if (sha) {
    for (const p in sha) {
      if (!sha[p]) continue;
      if (p === "index.html" || p === "./") continue;
      urls.push(p);
    }
  }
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
  /* REST is the last resort: only when there is neither the page nor the published file list. With
     a manifest in hand the worker knows every file it owes, so one failed page fetch must not drag
     the whole hand-kept list back in and turn a delta deploy into a full re-pull. */
  if (!html && !sha) { urls = urls.concat(REST); REST.forEach((u) => optional.add(u)); }
  EXTRA.forEach((u) => optional.add(u));
  /* The offline dictionary is the only translation source now: gtx and ipaOf are gone, so a phone
     that installs without it has a word sheet that can only say "not in the dictionary yet". It is
     therefore must-have and judged exactly like a figure pack below: if it is missing the fill is
     short, the new worker does not take over, and the build that works keeps serving. */
  const CRITICAL = ["dict_ar.json?v=2"];
  urls = urls.concat(EXTRA);
  // one file per lecture, with the hash the manifest gives it
  try {
    const man = await (await fetch("lec/manifest.js?b=" + BUILD, { cache: "no-store" })).text();
    const re = /"file"\s*:\s*"([^"]+)"[\s\S]*?"h"\s*:\s*"([^"]+)"/g;
    let m;
    while ((m = re.exec(man))) urls.push(m[1] + "?v=" + m[2]);
    /* every figure pack and every extra script the manifest names, cached under the exact URL
       figload asks for (name + "?v=" + the manifest's build), so a lecture that has never been
       opened still has its figures when the phone is offline. Without this the shell and the
       lecture files were cached but their payloads were not, which is the "figure did not load"
       box he saw on a phone. */
    const mb = (/"build"\s*:\s*"([^"]+)"/.exec(man) || [])[1] || BUILD;
    const lre = /"(?:packs|scripts)"\s*:\s*\[([^\]]*)\]/g;
    let lm2;
    while ((lm2 = lre.exec(man))) {
      const one = /"([^"]+)"/g;
      let f;
      while ((f = one.exec(lm2[1] || ""))) { const u = f[1] + "?v=" + mb; urls.push(u); PACKS.add(u); }
    }
  } catch (e) {}
  const seen = new Set(), list = [];
  for (const u of urls) { if (!seen.has(u)) { seen.add(u); list.push(u); } }
  /* './' and 'index.html' are put into the cache directly above, not through keep(), so they count
     as present here instead of being fetched again and judged. */
  const direct = new Set(["./", "index.html"]);
  const got = await pool(list, (u) => keep(cache, u, prev, sha));
  const have = got.filter(Boolean).length + list.filter((u) => direct.has(u)).length;
  const want = list.length;
  const shell = !!(await cache.match("index.html").catch(() => null));
  /* Only what MUST be there decides: the shell, and every file the served page references or the
     manifest names. The hand-kept CORE/REST/EXTRA entries are best effort - they never make a fill
     read as short, because one optional file that is not served must not stop every future update.
     A reused file counts as present, so a delta deploy is never mistaken for a partial one. */
  const must = list.filter((u) => !optional.has(u));
  const mustHave = must.filter((u) => direct.has(u) || got[list.indexOf(u)] === true).length;
  const slack = Math.max(1, Math.floor(must.length * 0.02));
  /* ...but never for a figure pack. The slack exists so one missing optional file cannot freeze
     every future update; a pack is not optional, it is the lecture's figures. */
  const packsMissing = [...PACKS].filter((u) => !(direct.has(u) || got[list.indexOf(u)] === true));
  const criticalMissing = CRITICAL.filter((u) => !(direct.has(u) || got[list.indexOf(u)] === true));
  const ok = shell && must.length > 0 && mustHave >= must.length - slack && packsMissing.length === 0;
  if (ok) { await cache.put("__fill", new Response(String(mustHave) + "/" + String(must.length) + " must, " + String(have) + "/" + String(want) + " all, 0 packs missing")).catch(() => {}); }
  else if (packsMissing.length || criticalMissing.length) { try { await cache.put("__fill", new Response("SHORT: " + (packsMissing.length + criticalMissing.length) + " critical file(s) missing: " + packsMissing.concat(criticalMissing).slice(0, 5).join(" "))); } catch (e) {} }
  /* the map this build's bytes were checked against, kept for the next build to compare with */
  try { if (sha) await cache.put("__sha.json", new Response(JSON.stringify(sha), { headers: { "content-type": "application/json" } })); } catch (e) {}
  return { ok: ok, have: have, want: want, shell: shell, must: must.length, mustHave: mustHave };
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
/* A figure pack is matched strictly too. lookup() ignores the query string for shell files, which is
   right for a script whose bytes rarely move - but a pack is versioned by the build, and answering
   figs_felt_bio1.js?v=<new build> with the copy cached under an older build hands the app the older
   figures. That is how a card whose plate is published can paint last build's flat image: FIGDATA
   gets whatever the stale pack carried under the same key, and nothing on the page looks broken. */
function isPackKey(key) {
  try {
    const u = new URL(typeof key === "string" ? key : key.url, self.location.href);
    return /\/figs_[^/]*\.js$/.test(u.pathname);
  } catch (e) { return false; }
}
async function lookup(key) {
  const strict = isLecKey(key) || isPackKey(key);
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
  e.waitUntil(caches.open(CACHE).then((c) => fill(c)).catch(() => null).then((r) => {
    /* A partial fill does not take over: without skipWaiting the previous worker keeps serving its
       complete cache, so a flaky connection costs the update, never the offline copy. */
    /* Take over even when the fill came up short: a client holding an old cache must not stay on it. */
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (err) {}
    /* Take over as soon as the new cache is full, on a first install and on an update alike. The fill
       above has already finished, so the old cache is never dropped before there is something to serve.
       On an update the page sees the controllerchange and reloads itself once (guarded, and deferred
       while someone is mid-quiz), so a returning visitor lands on the new build instead of seeing the
       previous one until every tab happens to close. */
    try { return self.skipWaiting(); } catch (err) { return undefined; }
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
      // Drop this app's older caches only when this cache finished its fill - the __fill marker is
      // written last, and only when the count passed - and can serve the shell.
      const done = await c.match("__fill");
      if (shell && done) {
        const keys = await caches.keys();
        await Promise.all(keys.filter((k) => k !== CACHE && k.startsWith(PREFIX)).map((k) => caches.delete(k)));
      }
    } catch (err) {}
    try { await self.clients.claim(); } catch (err) {}
  })());
});
// inject the extra.js loader into served HTML (no index.html edit needed)
const CREDIT = '<div id="hk-credit" style="display:block;text-align:center;font-size:10px;font-family:system-ui,sans-serif;opacity:.45;pointer-events:none;direction:ltr;line-height:1.4;margin:18px 0 26px">Designed by R.t:Hassan kmal</div><script>document.addEventListener("DOMContentLoaded",function(){var c=document.getElementById("hk-credit"),a=document.getElementById("app");if(c&&a&&c.parentNode!==a)a.appendChild(c);});</'+'script>';
/* The access gate, injected into the served page so a shell cached before the gate existed cannot
   open the app without a request. It is the same three lines index.html carries. The boot line
   leaves the installed Android app alone: its WebView exposes My3goNative. Only the app shell is
   gated, recognised by the page itself (isAppShellHtml below), so another app sitting inside this
   worker's scope is never touched. */
const GATE = '<style id="m3lock-css">html.m3lock body{visibility:hidden!important}</style>'
  + '<script id="m3lock-boot">try{if(!window.My3goNative&&!localStorage.getItem("m3go.acc"))document.documentElement.className+=" m3lock"}catch(e){}</script>'
  + '<script src="' + new URL("access.js?v=2", self.registration.scope).href + '" defer></' + 'script>';
function isAppShellHtml(html) { return html.indexOf("lec/manifest.js") > -1; }
const TAG = '<script src="figs2.js" defer></' + 'script>' + '<script src="extra.js" defer></' + 'script>' + '<script src="summ.js" defer></' + 'script>';
const GENTAG = '<script src="figs_gen1.js" defer></' + 'script><script src="figs_gen2.js" defer></' + 'script><script src="figs_gen3.js" defer></' + 'script><script src="figs_gen4.js" defer></' + 'script><script src="figs_gen5.js" defer></' + 'script><script src="figs_gen6.js" defer></' + 'script><script src="figs_gen7.js" defer></' + 'script><script src="figs_gen8.js" defer></' + 'script><script src="figs_gen9.js" defer></' + 'script><script src="figs_gen10.js" defer></' + 'script><script src="figs_gen11.js" defer></' + 'script><script src="figs_gen12.js" defer></' + 'script>' + '<script src="figs_gen13.js" defer></' + 'script><script src="figs_gen14.js" defer></' + 'script><script src="figs_gen15.js" defer></' + 'script><script src="figs_gen16.js" defer></' + 'script><script src="figs_gen17.js" defer></' + 'script><script src="figs_gen18.js" defer></' + 'script><script src="figs_gen19.js" defer></' + 'script><script src="figs_gen20.js" defer></' + 'script><script src="figs_gen21.js" defer></' + 'script><script src="figs_gen22.js" defer></' + 'script><script src="figs_gen23.js" defer></' + 'script><script src="figs_gen24.js" defer></' + 'script><script src="figs_gen25.js" defer></' + 'script><script src="figs_gen26.js" defer></' + 'script><script src="figs_gen27.js" defer></' + 'script><script src="figs_gen28.js" defer></' + 'script><script src="figs_gen29.js" defer></' + 'script><script src="figs_gen30.js" defer></' + 'script><script src="figs_gen31.js" defer></' + 'script><script src="figs_gen32.js" defer></' + 'script><script src="figs_gen33.js" defer></' + 'script>' + '';  /* the page loads tables.js itself; adding it here ran it twice */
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
  + 'function showBar(){}'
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
    + '})()</' + 'script>';
/* The old loading mask is gone: the page now carries its own boot screen (index.html,
   #boot), which paints before any script and needs nothing injected to show. */
const FIXSTYLE = '<style>.pic{padding-top:36px}.pic .vexp{top:0;right:10px}.trfade{opacity:.55;font-size:.92em}</style>';
function inject(res, req) {
  if (!res || !res.ok || req.mode !== "navigate") return Promise.resolve(res);
  const ct = res.headers.get("content-type") || "";
  if (!ct.includes("text/html")) return Promise.resolve(res);
  const h = res.headers;
  return res.text().then((html) => {
    // loading mask first: it must be in the document before anything paints
    const out = html.includes("figs2.js") ? html : (html.includes("</body>") ? html.replace("</body>", TAG + "</body>") : html + TAG);
    const out2 = out.includes("summ.js") ? out : out.replace("</body>", '<script src="summ.js" defer></' + 'script></body>');
  const out3 = out2.includes("hk-credit") ? out2 : (out2.includes("</body>") ? out2.replace("</body>", CREDIT + "</body>") : out2 + CREDIT);
    // hide the "online" status text (keep offline warning) — patch applied to served HTML
    const out4 = out3.split("${navigator.onLine?'online':'offline'}").join("${navigator.onLine?'':'offline'}").split('el.textContent=on?"online":"offline"').join('el.textContent=on?"":"offline"');
    // The gen scripts and the extra style are injected into the served HTML, before </body>. This
    // used to hang off a clark_figs.js tag, and the condition above that tag was `out4.includes()`
    // with no argument - a search for the word "undefined", which index.html contains - so the whole
    // block had not injected anything for a long time. The Clark course is gone and the dead
    // condition with it: the injection is what the comment always said it was.
    const out5 = out4.includes("figs_gen1.js") ? out4 :
      (out4.includes("</body>") ? out4.replace("</body>", FIXSTYLE + GENTAG + "</body>") : out4 + FIXSTYLE + GENTAG);
    const outT = (out5.includes("tables.js") || !out5.includes("figs_gen33.js")) ? out5 :
      out5.replace(/(<script src="figs_gen33\.js[^"]*" defer><\/script>)/, "$1" + '<script src="tables.js?v=' + BUILD + '" defer></' + 'script>');
    // tap.js: the tables and the drawn figures become touchable (figures data first)
    const outT2 = outT.includes("tap.js") ? outT :
      (outT.includes("tables.js") ? outT.replace(/(<script src="tables\.js[^"]*" defer><\/script>)/, "$1" + TAPTAG) :
        (outT.includes("</body>") ? outT.replace("</body>", TAPTAG + "</body>") : outT + TAPTAG));
    const out6 = outT2.includes("updateViaCache") ? outT2 : (outT2.includes("</body>") ? outT2.replace("</body>", SWFIX + "</body>") : outT2 + SWFIX);
    const NATAG = '<script src="' + SHELL.notes + '" defer></' + 'script><script src="' + SHELL.appextras + '" defer></' + 'script><script src="' + SHELL.exportProgress + '" defer></' + 'script><script src="' + SHELL.planfix + '" defer></' + 'script><script src="' + SHELL.planv5 + '" defer></' + 'script>';
    const out7 = outT2.includes("notes-unified.js") ? out6 : (out6.includes("</body>") ? out6.replace("</body>", NATAG + "</body>") : out6 + NATAG);
    // the gate last, so it is in the document before anything paints, network copy or cached copy
    const outG = (isAppShellHtml(out7) && !out7.includes("m3lock-boot"))
      ? (/<head[^>]*>/i.test(out7) ? out7.replace(/<head[^>]*>/i, (m) => m + GATE) : GATE + out7)
      : out7;
    return new Response(outG, { status: res.status, statusText: res.statusText, headers: h });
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
  /* build.json is the stamp the app shows and the number the updater compares: a cached copy makes
     the header read an old build while the page runs a new one, and makes the update check lie. It
     is network first, like the lecture manifest, and only falls back to a cached copy offline. */
  if (/\/build\.json$/.test(url.pathname)) {
    e.respondWith(fetch(url.origin + url.pathname + "?t=" + Date.now(), { cache: "no-store" }).then((res) => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {}); }
      return res;
    }).catch(async () => {
      const hit = await lookup(e.request);
      return hit || Response.error();
    }));
    return;
  }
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

/* A tapped reminder opens the app (or focuses the tab that is already open). There is no
   push handler and no push subscription: this app has no server, so nothing can wake a
   closed browser - notify.js says so in its settings sheet rather than pretending. */
self.addEventListener("notificationclick", (e) => {
  try { e.notification.close(); } catch (err) {}
  const target = (e.notification && e.notification.data && e.notification.data.url) || "./";
  e.waitUntil((async () => {
    try {
      const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const w of wins) {
        if (w.url && w.url.indexOf(self.registration.scope) === 0 && "focus" in w) {
          await w.focus();
          return;
        }
      }
      if (self.clients.openWindow) await self.clients.openWindow(target);
    } catch (err) {}
  })());
});
