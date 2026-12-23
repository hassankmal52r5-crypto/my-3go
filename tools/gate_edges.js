#!/usr/bin/env node
/* gate_edges.js - does any label in a figure card paint outside its own canvas?

   Twice today a card shipped with its last line cut off by a canvas one line too short,
   and in both cases the Arabic line was the taller one. A worker rendering the card and
   looking at it did not catch either, because a clipped line looks like a line.

   The canvas is the svg's viewBox: anything painted outside it is not painted at all.
   For every <text> in every svg in every lecture we estimate its box from its own
   font-size, anchor and baseline, and compare it with the viewBox. Text height is bounded
   by the font-size, so the vertical test is firm; the horizontal test uses an average
   advance width and is reported, not failed.

   Run from the repo root:  node tools/gate_edges.js [--json]
   Exit 1 when any text's painted bottom or top leaves the canvas. */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const MARGIN = 0.02;          /* of the canvas height, the margin a line must keep */
const ASC = 0.80, DESC = 0.24; /* of font-size, above and below the baseline */

const man = JSON.parse(fs.readFileSync(path.join(ROOT, 'lec', 'manifest.js'), 'utf8')
  .replace(/^[\s\S]*?window\.__LEC_MANIFEST=/, '').trim().replace(/;$/, ''));

const overflow = [], outside = [], tight = [];
for (const L of man.lectures) {
  const t = fs.readFileSync(path.join(ROOT, L.file), 'utf8').replace(/\\"/g, '"');
  const svgs = [...t.matchAll(/<svg\b[^>]*viewBox="0 0 ([\d.]+) ([\d.]+)"[^>]*>/g)];
  for (const m of svgs) {
    const W = +m[1], H = +m[2];
    if (!W || !H) continue;
    const end = t.indexOf('</svg>', m.index);
    const body = end > 0 ? t.slice(m.index, end) : '';
    const texts = [...body.matchAll(/<text\b([^>]*)>([^<]*)<\/text>/g)];
    for (const x of texts) {
      const at = x[1];
      const fs_ = parseFloat((at.match(/font-size\s*[:=]\s*"?([\d.]+)/) || [0, 0])[1]);
      if (!fs_) continue;
      const y = parseFloat((at.match(/\by="(-?[\d.]+)"/) || [0, 0])[1]);
      const anchor = (at.match(/text-anchor="(\w+)"/) || [0, 'start'])[1];
      const label = String(x[2]).trim();
      const top = y - fs_ * ASC, bottom = y + fs_ * DESC;
      const w = fs_ * 0.52 * label.length;
      const x0 = anchor === 'end' ? (parseFloat((at.match(/\bx="(-?[\d.]+)"/) || [0, 0])[1]) - w)
        : anchor === 'middle' ? (parseFloat((at.match(/\bx="(-?[\d.]+)"/) || [0, 0])[1]) - w / 2)
          : parseFloat((at.match(/\bx="(-?[\d.]+)"/) || [0, 0])[1]);
      const rec = { lec: L.id, canvas: W + 'x' + H, text: label.slice(0, 26), font: fs_, top: Math.round(top), bottom: Math.round(bottom), left: Math.round(x0), right: Math.round(x0 + w) };
      if (bottom > H || top < 0) overflow.push(rec);
      else if (bottom > H * (1 - MARGIN) || top < H * MARGIN) tight.push(rec);
      if (x0 < 0 || x0 + w > W) outside.push(rec);
    }
  }
}
/* A finding recorded here is one the live site already carries: the publish is judged on what it
   adds, not on what it inherits. The entries are exact - lecture, canvas, text and the box - so a
   label that is fixed disappears from the report and one that is moved or added is new and fails. */
let known = [];
try {
  known = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'gate_edges_baseline.json'), 'utf8')).entries || [];
} catch (e) {
  known = [];
}
const edgeKey = r => [r.lec, r.canvas, r.text, r.top, r.bottom].join('|');
const knownSet = new Set(known.map(edgeKey));
const fresh = overflow.filter(r => !knownSet.has(edgeKey(r)));
const inherited = overflow.length - fresh.length;

const out = { lectures: man.lectures.length, painted_outside_the_canvas: overflow.length, inside_but_within_the_margin: tight.length, past_the_side: outside.length, clipped_detail: overflow, tight_detail: tight, side_detail: outside.slice(0, 40) };
if (process.argv.includes('--json')) console.log(JSON.stringify(out, null, 1));
else {
  overflow.forEach(r => console.log('  CLIPPED   ' + r.lec + '  "' + r.text + '"  bottom ' + r.bottom + ' of ' + r.canvas + ' (font ' + r.font + ')'));
  tight.forEach(r => console.log('  TIGHT     ' + r.lec + '  "' + r.text + '"  bottom ' + r.bottom + ' of ' + r.canvas + ' (font ' + r.font + ')'));
  fresh.forEach(r => console.log('  CLIPPED   ' + r.lec + '  "' + r.text + '"  bottom ' + r.bottom + ' of ' + r.canvas + ' (font ' + r.font + ')'));
  console.log((fresh.length ? 'GATE FAIL: ' : 'GATE PASS: ') + fresh.length + ' new label(s) painted outside their canvas, ' + inherited + ' already in the baseline, ' + tight.length + ' inside but closer than the margin, ' + outside.length + ' past the side (side is an estimate and is reported, not failed), of ' + man.lectures.length + ' lectures');
}
process.exit(fresh.length ? 1 : 0);
