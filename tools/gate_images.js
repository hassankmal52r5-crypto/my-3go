#!/usr/bin/env node
/* gate_images.js - no lecture may point at an image that cannot arrive.

   A lecture's figures are webp payloads inside figs*.js packs, and the loader fetches only the packs
   the manifest lists for that lecture. A key that no listed pack carries, or a src that is not a file,
   renders the browser's broken-image icon with the alt text - what mri3 showed for "MRI figure flair".

   usage: node tools/gate_images.js
*/
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
function readObject(file) {
  const src = fs.readFileSync(file, 'utf8');
  let i = src.indexOf(']=');
  if (i < 0) i = src.indexOf('__LEC_MANIFEST');
  i = src.indexOf('{', i);
  let depth = 0, inStr = false, q = '', esc = false;
  for (let k = i; k < src.length; k++) {
    const c = src[k];
    if (inStr) { if (esc) { esc = false; continue; } if (c === '\\') { esc = true; continue; } if (c === q) inStr = false; continue; }
    if (c === '"' || c === "'") { inStr = true; q = c; continue; }
    if (c === '{' || c === '[') depth++;
    else if (c === '}' || c === ']') { depth--; if (depth === 0) return JSON.parse(src.slice(i, k + 1)); }
  }
  throw new Error('unbalanced object in ' + file);
}
const man = readObject(path.join(ROOT, 'lec', 'manifest.js'));
const packKeys = {};
for (const f of fs.readdirSync(ROOT)) {
  if (!/^figs.*\.js$/.test(f)) continue;
  const t = fs.readFileSync(path.join(ROOT, f), 'utf8');
  const keys = new Set();
  /* a key is whatever FIGDATA names: older packs end in .webp, the felt packs use the figure id
     (ct05-01) with no extension, so the suffix is not part of the contract */
  const re = /FIGDATA\["([^"]+)"\]/g; let m;
  while ((m = re.exec(t))) keys.add(m[1]);
  if (keys.size) packKeys[f] = keys;
}
const bad = [];
let refs = 0;
for (const L of man.lectures) {
  const p = path.join(ROOT, L.file);
  if (!fs.existsSync(p)) { bad.push(L.id + ': lecture file missing'); continue; }
  const src = fs.readFileSync(p, 'utf8');
  const listed = (L.packs || []).filter(f => packKeys[f]);
  const reachable = new Set();
  for (const f of listed) for (const k of packKeys[f]) reachable.add(k);
  const re = /<img[^>]*data-f=\\?"([^"\\]+)\\?"/g; let m;
  while ((m = re.exec(src))) {
    refs++;
    const key = m[1];
    if (!reachable.has(key)) {
      const holder = Object.keys(packKeys).find(f => packKeys[f].has(key));
      bad.push(L.id + ': ' + key + (holder ? ' (held by ' + holder + ', not in this lecture\'s packs)' : ' (no pack holds it)'));
    }
  }
  const re2 = /<img[^>]*src=\\?"(?!data:)([^"\\]+)\\?"/g;
  while ((m = re2.exec(src))) {
    refs++;
    const rel = m[1].split('?')[0].replace(/^\.?\//, '');
    if (!fs.existsSync(path.join(ROOT, rel))) bad.push(L.id + ': src ' + m[1] + ' is not a file');
  }
}
if (process.argv.includes('--selftest')) {
  /* a wider key pattern must not stop the gate from catching a missing key: feed it one */
  const reach = new Set(Object.values(packKeys).flatMap(s => [...s]));
  const probes = ['<img alt="figure" data-f="ct05-01">', '<img alt="figure" data-f="__not_in_any_pack__.webp">'];
  const caught = probes.map(p => { const m = p.match(/<img[^>]*data-f=\\?"([^"\\]+)\\?"/); return m && !reach.has(m[1]); });
  console.log('selftest: a real key is accepted: ' + (caught[0] === false) + ' | a missing key is caught: ' + (caught[1] === true));
  process.exit(caught[0] === false && caught[1] === true ? 0 : 3);
}
console.log('gate_images: ' + man.lectures.length + ' lecture(s), ' + refs + ' image reference(s), ' +
            Object.keys(packKeys).length + ' pack(s), ' + bad.length + ' broken');
if (bad.length) {
  for (const b of bad) console.log('  BROKEN ' + b);
  console.error('gate_images: ' + bad.length + ' image(s) a reader would see as a broken icon');
  process.exit(1);
}
console.log('GATE PASS: every image a lecture references is carried by a pack that lecture loads');
