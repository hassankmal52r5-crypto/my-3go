#!/usr/bin/env node
/* resolve_labels.js - move labels until no two of them touch, measured, not guessed.

   The measurement (tools/measure_labels.py) gives the real getBBox() of every <text>. This takes
   those boxes and, for each intersecting pair, moves the less important label (the shorter text, or
   the smaller type) by the smallest amount along the axis with the smaller overlap. It then
   re-checks every pair analytically on the moved boxes - the glyph box keeps its measured size, so
   the check is the same measurement, not a new estimate - and repeats until nothing intersects.

   A label that would need more than --max shift stops being moved and is listed as `margin`: it has
   to leave the drawing and take a leader, which is a different edit and is not made here.

   usage:
     node tools/resolve_labels.js --measured m.json --dry      # the table, write nothing
     node tools/resolve_labels.js --measured m.json --write    # write the new coordinates back
   The write goes to the label sources the overlays are generated from, never to the lecture files. */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const argv = process.argv.slice(2);
const arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const MAX = Number(arg('max', 40));
const MEAS = arg('measured');
if (!MEAS) { console.error('need --measured m.json (from tools/measure_labels.py --json)'); process.exit(2); }
const measured = JSON.parse(fs.readFileSync(MEAS, 'utf8'));

/* the label sources: ct-04 keeps its coordinates in the package file, ct-05 in figures.json */
const SRC = {
  ct4: { file: path.join(ROOT, 'felt-labels-1600.json'), alt: path.join(ROOT, 'tools/figures_ct04.json') },
  ct5: { file: path.join(ROOT, 'felt/ct-05/figures.json') }
};
function loadSource(k) {
  for (const f of [SRC[k].file, SRC[k].alt].filter(Boolean)) if (fs.existsSync(f)) {
    const j = JSON.parse(fs.readFileSync(f, 'utf8'));
    const figs = j.figures || j;
    const list = Array.isArray(figs) ? figs : Object.entries(figs).map(([id, f]) => Object.assign({ id }, f));
    return { file: f, json: j, figs: list };
  }
  return null;
}
const shifts = [], margins = [];
let moved = 0, rounds = 0;
for (const lec of Object.keys(measured)) {
  const src = loadSource(lec);
  if (!src) { console.log(`${lec}: no label source found - skipping`); continue; }
  const byId = {}; for (const f of src.figs) byId[f.id] = f;
  for (const layer of measured[lec]) {
    const fig = src.figs[layer.svg];
    if (!fig) continue;
    const boxes = layer.labels.map(b => ({ t: b.t, x: b.x, y: b.y, w: b.w, h: b.h, fs: b.fs, dx: 0, dy: 0 }));
    const labelFor = t => (fig.labels || []).find(L => L.t === t.t);
    let guard = 0;
    for (;;) {
      if (++guard > 200) break;
      let hit = null;
      for (let i = 0; i < boxes.length && !hit; i++) for (let j = i + 1; j < boxes.length; j++) {
        const p = boxes[i], q = boxes[j];
        const ox = Math.min(p.x + p.w, q.x + q.w) - Math.max(p.x, q.x);
        const oy = Math.min(p.y + p.h, q.y + q.h) - Math.max(p.y, q.y);
        if (ox > 0 && oy > 0) { hit = { p, q, ox, oy }; break; }
      }
      if (!hit) break;
      rounds++;
      /* the shorter text gives way; on a tie, the smaller type */
      const a = hit.p, b = hit.q;
      const give = (a.t.length < b.t.length || (a.t.length === b.t.length && a.fs <= b.fs)) ? a : b;
      const axis = hit.ox < hit.oy ? 'x' : 'y';
      const step = (axis === 'x' ? hit.ox : hit.oy) + 1;
      const dir = axis === 'x' ? 1 : 1;
      if (Math.abs(give.dx) + Math.abs(give.dy) + step > MAX) {
        margins.push(`${fig.id}: "${give.t}" needs ${Math.round(step)} on ${axis} (over the ${MAX} cap) - move it to the margin with a leader`);
        break;
      }
      if (axis === 'x') { give.x += dir * step; give.dx += dir * step; } else { give.y += dir * step; give.dy += dir * step; }
      moved++;
      shifts.push({ fig: fig.id, t: give.t, axis, by: +step.toFixed(1) });
    }
    if (argv.includes('--write')) {
      for (const b of boxes) {
        if (!b.dx && !b.dy) continue;
        const L = labelFor(b);
        if (!L) continue;
        L.x = +(b.x).toFixed(1); L.y = +(b.y).toFixed(1);
        if (L.svg_x !== undefined) { L.svg_x = +(b.x).toFixed(1); L.svg_y = +(b.y).toFixed(1); }
      }
    }
  }
  if (argv.includes('--write')) fs.writeFileSync(src.file, JSON.stringify(src.json, null, 1) + '\n');
}
console.log(`resolve_labels: ${rounds} collision round(s), ${moved} move(s), ${margins.length} label(s) over the ${MAX} cap`);
for (const s of shifts) console.log(`  MOVE ${s.fig} "${s.t}" ${s.axis}${s.by > 0 ? '+' : ''}${s.by}`);
for (const m of margins) console.log('  MARGIN ' + m);
if (!argv.includes('--write')) console.log('dry run: nothing written');
