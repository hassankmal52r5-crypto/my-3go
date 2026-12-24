#!/usr/bin/env node
/* gate_labels_ct.js - no two ct label boxes may touch.

   The ct label layers come from the package's JSON, not from us. Two labels whose boxes intersect,
   even by one pixel, read as one smudged word on a phone: the doctor saw "Spatial frequency (lp/cm)"
   sitting on "Smooth kernel". This measures every pair inside a figure and prints the overlaps, so
   a bad coordinate is a number here and not a complaint later.

   The box is an estimate: width = glyphs * 0.55 * font-size for latin, 0.60 for arabic, height =
   font-size, anchored start/middle/end at (x,y) with y as the baseline. Rotated labels are skipped
   (a rotated box needs the transform to be judged, and none of the ct figures rotates one).

   usage: node tools/gate_labels_ct.js [--json]
   exit 0 clean, 1 overlaps found. */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const arg = k => { const i = process.argv.indexOf('--' + k); return i >= 0 ? process.argv[i + 1] : null; };
function labelsFrom(file, key) {
  const j = JSON.parse(fs.readFileSync(file, 'utf8'));
  const figs = j.figures || j;
  const out = [];
  const list = Array.isArray(figs) ? figs.map(f => [f.id, f]) : Object.entries(figs);
  for (const [id, f] of list) {
    if (key && !id.startsWith(key)) continue;
    for (const t of (f.labels || [])) {
      if (t.rotate) continue;
      const size = t.size;
      const w = (t.t || '').length * (t.lang === 'ar' ? 0.60 : 0.55) * size;
      const x0 = t.anchor === 'middle' ? t.x - w / 2 : t.anchor === 'end' ? t.x - w : t.x;
      out.push({ fig: id, t: t.t, x0, x1: x0 + w, y0: t.y - size * 0.78, y1: t.y + size * 0.22 });
    }
  }
  return out;
}
const srcs = [];
for (const [file, key] of [[path.join(ROOT, 'felt/ct-05/figures.json'), 'ct05'], [path.join(ROOT, 'felt/ct-04/figures.json'), 'ct04']]) {
  if (fs.existsSync(file)) srcs.push(...labelsFrom(file, key));
}
let hits = 0; const rows = [];
const byFig = {};
for (const l of srcs) (byFig[l.fig] = byFig[l.fig] || []).push(l);
for (const fig of Object.keys(byFig)) {
  const a = byFig[fig];
  for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) {
    const p = a[i], q = a[j];
    const ox = Math.min(p.x1, q.x1) - Math.max(p.x0, q.x0);
    const oy = Math.min(p.y1, q.y1) - Math.max(p.y0, q.y0);
    if (ox > 0 && oy > 0) { hits++; rows.push(`${fig}: "${p.t}" x "${q.t}"  overlap ${ox.toFixed(1)}x${oy.toFixed(1)}px`); }
  }
}
const figures = Object.keys(byFig).length, labels = srcs.length;
if (process.argv.includes('--json')) console.log(JSON.stringify({ figures, labels, overlaps: hits, rows }, null, 1));
else {
  console.log(`gate_labels_ct: ${labels} label(s) in ${figures} figure(s), ${hits} overlapping pair(s)`);
  for (const r of rows) console.log('  OVERLAP ' + r);
  console.log(hits ? 'GATE FAIL: two labels that touch read as one word' : 'GATE PASS: no two label boxes touch');
}
process.exit(hits ? 1 : 0);
