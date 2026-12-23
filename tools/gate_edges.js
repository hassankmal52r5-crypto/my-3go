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

   Coordinates are read through the transform stack: a label layer is often wrapped in
   <g transform="scale(0.8)"> so that the same artwork serves a smaller canvas. A gate that
   compares the raw y with the viewBox height reports every one of those labels as clipped
   when they are all inside, so scale and translate on ancestor groups are composed first.

   What is firm and what is estimated:
     - top and bottom come from the font-size, which bounds the painted height, so those two
       are firm and they are what fails the gate.
     - left and right come from an average advance width (0.52 of the font-size per character).
       Arabic joins and narrows, Latin widens, so that number is an estimate: it is printed on
       every run and it only fails when the estimate runs more than 20% of the canvas past the
       edge, which is a real overflow rather than the estimate's own error.
   The numbers below are therefore advisory except where the gate says FAIL.

   Run from the repo root:  node tools/gate_edges.js [--json]
   Exit 1 when any text's painted bottom or top leaves the canvas. */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const MARGIN = 0.02;          /* of the canvas height, the margin a line must keep */
const SIDE_TOLERANCE = 0.20;  /* of the canvas width: how far an ESTIMATED box may pass the side */
const ASC = 0.80, DESC = 0.24; /* of font-size, above and below the baseline */

const man = JSON.parse(fs.readFileSync(path.join(ROOT, 'lec', 'manifest.js'), 'utf8')
  .replace(/^[\s\S]*?window\.__LEC_MANIFEST=/, '').trim().replace(/;$/, ''));

const overflow = [], outside = [], tight = [], sideOver = [];

/* one transform attribute -> {sx, sy, tx, ty}; only the forms a label layer uses */
function parseTransform(attr) {
  let sx = 1, sy = 1, tx = 0, ty = 0;
  if (!attr) return { sx, sy, tx, ty };
  for (const m of attr.matchAll(/(scale|translate)\(\s*(-?[\d.]+)(?:[\s,]+(-?[\d.]+))?\s*\)/g)) {
    if (m[1] === 'scale') { sx *= +m[2]; sy *= (m[3] !== undefined ? +m[3] : +m[2]); }
    else { tx += +m[2]; ty += (m[3] !== undefined ? +m[3] : 0); }
  }
  return { sx, sy, tx, ty };
}

for (const L of man.lectures) {
  const t = fs.readFileSync(path.join(ROOT, L.file), 'utf8').replace(/\\"/g, '"');
  const svgs = [...t.matchAll(/<svg\b[^>]*viewBox="0 0 ([\d.]+) ([\d.]+)"[^>]*>/g)];
  for (const m of svgs) {
    const W = +m[1], H = +m[2];
    if (!W || !H) continue;
    const end = t.indexOf('</svg>', m.index);
    const body = end > 0 ? t.slice(m.index, end) : '';

    /* walk the body in document order so every text knows its ancestor transforms */
    const stack = [{ sx: 1, sy: 1, tx: 0, ty: 0 }];
    for (const tok of body.matchAll(/<g\b([^>]*)>|<\/g>|<text\b([^>]*)>([^<]*)<\/text>/g)) {
      if (tok[0].startsWith('<g')) {
        const tf = parseTransform((tok[1].match(/transform="([^"]*)"/) || [0, ''])[1]);
        const p = stack[stack.length - 1];
        stack.push({ sx: p.sx * tf.sx, sy: p.sy * tf.sy, tx: p.tx + tf.tx * p.sx, ty: p.ty + tf.ty * p.sy });
        continue;
      }
      if (tok[0].startsWith('</g')) { if (stack.length > 1) stack.pop(); continue; }
      const at = tok[2] || '';
      const fs_ = parseFloat((at.match(/font-size\s*[:=]\s*"?([\d.]+)/) || [0, 0])[1]);
      if (!fs_) continue;
      const tf = stack[stack.length - 1];
      const y = parseFloat((at.match(/\by="(-?[\d.]+)"/) || [0, 0])[1]) * tf.sy + tf.ty;
      const x = parseFloat((at.match(/\bx="(-?[\d.]+)"/) || [0, 0])[1]) * tf.sx + tf.tx;
      const fsz = fs_ * tf.sy;
      const anchor = (at.match(/text-anchor="(\w+)"/) || [0, 'start'])[1];
      const label = String(tok[3]).trim();
      const top = y - fsz * ASC, bottom = y + fsz * DESC;
      const w = fsz * 0.52 * label.length;
      const x0 = anchor === 'end' ? x - w : anchor === 'middle' ? x - w / 2 : x;
      const rec = { lec: L.id, canvas: W + 'x' + H, text: label.slice(0, 26), font: Math.round(fsz * 10) / 10, top: Math.round(top), bottom: Math.round(bottom), left: Math.round(x0), right: Math.round(x0 + w) };
      if (bottom > H || top < 0) overflow.push(rec);
      else if (bottom > H * (1 - MARGIN) || top < H * MARGIN) tight.push(rec);
      if (x0 < 0 || x0 + w > W) outside.push(rec);
      /* The 0.52 advance is calibrated on Latin. Arabic joins its letters and runs narrower,
         so an Arabic label that the estimate says is past the side is measured in the browser
         before anyone moves it: here it stays advisory. A Latin label more than SIDE_TOLERANCE
         past the edge is a real overflow and fails the gate. */
      const past = Math.max(-x0, x0 + w - W);
      const arabic = /[\u0600-\u06FF]/.test(label);
      if (past > W * SIDE_TOLERANCE && !arabic) sideOver.push(Object.assign({}, rec, { past: Math.round(past) }));
    }
  }
}
const out = { lectures: man.lectures.length, painted_outside_the_canvas: overflow.length, inside_but_within_the_margin: tight.length, past_the_side_estimated: outside.length, past_the_side_beyond_20_percent: sideOver.length, clipped_detail: overflow, tight_detail: tight, side_detail: outside.slice(0, 40), side_over_detail: sideOver };
if (process.argv.includes('--json')) console.log(JSON.stringify(out, null, 1));
else {
  overflow.forEach(r => console.log('  CLIPPED   ' + r.lec + '  "' + r.text + '"  bottom ' + r.bottom + ' of ' + r.canvas + ' (font ' + r.font + ')'));
  tight.forEach(r => console.log('  TIGHT     ' + r.lec + '  "' + r.text + '"  bottom ' + r.bottom + ' of ' + r.canvas + ' (font ' + r.font + ')'));
  sideOver.forEach(r => console.log('  SIDE OVER ' + r.lec + '  "' + r.text + '"  ' + r.past + ' past the edge of ' + r.canvas));
  console.log('  side estimate (advisory): ' + outside.length + ' label(s) whose ESTIMATED box passes the side, ' + sideOver.length + ' of them past ' + (SIDE_TOLERANCE * 100) + '% of the canvas');
  const bad = overflow.length + sideOver.length;
  console.log((bad ? 'GATE FAIL: ' : 'GATE PASS: ') + overflow.length + ' label(s) painted outside their canvas, ' + sideOver.length + ' estimated past the side by more than 20%, ' + tight.length + ' inside but closer than the margin, ' + outside.length + ' past the side by estimate, of ' + man.lectures.length + ' lectures');
}
process.exit((overflow.length + sideOver.length) ? 1 : 0);
