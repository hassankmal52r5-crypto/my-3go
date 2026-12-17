#!/usr/bin/env node
/* gate_build.js - the three build strings on the served site must agree.
   build.json names the deploy, sw.js BUILD names the service worker cache generation, and
   lec/manifest.js carries the build the app itself reports. Any two disagreeing means either a
   phone that never prunes its cache or an app that reports a build it is not running.
   Reads the site with a cache-buster so a stale CDN copy cannot pass. Exit 1 on disagreement. */
const BASE = (process.argv[2] && !process.argv[2].startsWith('-')) ? process.argv[2] : 'https://hassankmal52r5-crypto.github.io/my-3go/';
const bust = '?t=' + Date.now();
const get = async p => (await fetch(BASE + p + bust, { cache: 'no-store' })).text();

(async () => {
  const out = {};
  try {
    out['build.json'] = JSON.parse(await get('build.json')).build;
    out['sw.js'] = (await get('sw.js')).match(/const BUILD = "([^"]+)";/)[1];
    const lm = await get('lec/manifest.js');
    out['lec/manifest.js'] = JSON.parse(lm.slice(lm.indexOf('window.__LEC_MANIFEST=') + 'window.__LEC_MANIFEST='.length).trim().replace(/;$/, '')).build;
  } catch (e) { console.log('GATE FAIL: could not read the three build strings - ' + e.message); process.exit(1); }
  const vals = Object.values(out), same = vals.every(v => v === vals[0]);
  Object.keys(out).forEach(k => console.log('  ' + k.padEnd(16) + out[k]));
  console.log((same ? 'GATE PASS: one build across all three' : 'GATE FAIL: the three build strings disagree') + ' (served, cache-busted)');
  process.exit(same ? 0 : 1);
})();
