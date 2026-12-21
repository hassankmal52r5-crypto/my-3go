#!/usr/bin/env node
/* gate_versions.js - a script's bytes may not change without the ?v= that names it moving.

   Why this exists: the phone keeps a service worker whose cache answers cache first for scripts.
   A file served at the same URL with new bytes is never fetched again, so the page runs old code
   under a new build and nothing in the build says so. Three times in one day that cost a whole
   session, and every time the bytes had changed while the ?v= stayed put.

   The rule is the one index.html already uses everywhere: change the bytes, move the ?v=.
   tools/asset_versions.json records the sha256 that each version means. This gate fails when
   - a versioned file's bytes no longer match what its ?v= was recorded as,
   - index.html names a version that was never recorded,
   - a file is named at two different versions in the same page.

   usage: node tools/gate_versions.js [--update]
     --update   record the current bytes for every versioned reference (run it right after a bump) */
const fs = require('fs'), path = require('path'), cp = require('crypto');
const ROOT = path.resolve(__dirname, '..');
const REC = path.join(__dirname, 'asset_versions.json');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const refs = new Map();   // file -> Set of versions
const plain = new Set();  // files named in the page with no ?v= at all
const RE = /([A-Za-z0-9_][A-Za-z0-9_./-]*\.js)(\?v=([A-Za-z0-9._-]+))?/g;
let m;
while ((m = RE.exec(html))) {
  const f = m[1], v = m[3] || null;
  if (!fs.existsSync(path.join(ROOT, f))) continue;  // a name mentioned in prose is not a reference
  if (!v) { plain.add(f); continue; }
  if (!refs.has(f)) refs.set(f, new Set());
  refs.get(f).add(v);
}
const sha = (f) => cp.createHash('sha256').update(fs.readFileSync(path.join(ROOT, f))).digest('hex');
const rec = fs.existsSync(REC) ? JSON.parse(fs.readFileSync(REC, 'utf8')) : {};

if (process.argv.includes('--update')) {
  const out = {};
  for (const [f, vs] of [...refs].sort()) {
    const v = [...vs][0];
    out[f] = { v, sha256: sha(f) };
  }
  fs.writeFileSync(REC, JSON.stringify(out, null, 1) + '\n');
  console.log('gate_versions: recorded ' + Object.keys(out).length + ' versioned file(s) in tools/asset_versions.json');
  process.exit(0);
}

const bad = [];
for (const [f, vs] of [...refs].sort()) {
  if (vs.size > 1) { bad.push(f + ': named at two versions (' + [...vs].join(', ') + ')'); continue; }
  const v = [...vs][0];
  const r = rec[f];
  if (!r) { bad.push(f + '?v=' + v + ': never recorded - run node tools/gate_versions.js --update'); continue; }
  if (r.v !== v) { bad.push(f + ': index.html asks for v=' + v + ' but the record says v=' + r.v + ' - run --update after the bump'); continue; }
  const real = sha(f);
  if (r.sha256 !== real) {
    bad.push(f + '?v=' + v + ': the bytes changed and the version did not (' + r.sha256.slice(0, 12) + ' -> ' + real.slice(0, 12) + ') - bump the ?v= in index.html, then run --update');
  }
}
if (bad.length) {
  console.error('GATE FAIL: ' + bad.length + ' versioned file(s) out of step');
  for (const b of bad) console.error('  ' + b);
  process.exit(1);
}
console.log('GATE PASS: ' + refs.size + ' versioned file(s), every ?v= matches the bytes it names; ' + plain.size + ' script(s) named with no ?v=');
