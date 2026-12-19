#!/usr/bin/env node
/* gate_render_check.js - the publish gate: a fresh, passing render gate must cover this exact tree.

   deploy.sh runs this after gate_stamp and before the commit and the push. It passes only when
   tools/gate_render_last.json says the gate ran clean over every lecture, and when that result is
   newer than every file the gate reads - so a lecture, a figure pack or index.html edited after the
   last pass makes the result stale and stops the publish. A stale or failing result is not a
   warning: nothing goes out.
*/
'use strict';
const fs = require('fs'), path = require('path');
const F = 'tools/gate_render_last.json';
if (!fs.existsSync(F)) {
  console.error(`GATE FAIL: ${F} is missing - run the render gate over every lecture and finalize it`);
  process.exit(1);
}
const r = JSON.parse(fs.readFileSync(F, 'utf8'));
const _man = fs.readFileSync('lec/manifest.js', 'utf8');
const want = JSON.parse(_man.slice(_man.indexOf('{'), _man.lastIndexOf('}') + 1)).lectures.length;
const problems = [];
if (r.ok !== true) problems.push('the last render gate did not pass');
if ((r.new || 0) > 0) problems.push(`${r.new} new finding(s)`);
if ((r.violations || 0) > 0) problems.push(`${r.violations} violation(s)`);
if ((r.lectures || 0) !== want) problems.push(`covers ${r.lectures} of ${want} lectures`);
const saved = Date.parse(r.saved);
if (!saved) problems.push('the result carries no timestamp');
const inputs = [];
for (const d of ['lec', '.']) {
  for (const f of fs.readdirSync(d)) {
    if (!f.endsWith('.js')) continue;
    if (d === 'lec' && f === 'manifest.js') continue; // written by set_build at deploy time, not read by the gate
    const p = d === '.' ? f : path.join(d, f);
    if (d === '.' && !/^(figs|index|extra|figload|figcaps|figgen|tables|planv5|notes-unified|dict_ar)/.test(f)) continue;
    inputs.push(p);
  }
}
inputs.push('index.html');
for (const p of inputs) {
  const m = fs.statSync(p).mtimeMs;
  if (saved < m) problems.push(`${p} changed after the last gate pass`);
}
if (problems.length) {
  console.error('GATE FAIL: the render gate does not cover this tree:');
  for (const p of problems) console.error('  ' + p);
  process.exit(1);
}
console.log(`GATE PASS: render gate clean over ${r.lectures} lectures, ${r.total} finding(s), 0 new, build ${r.build}`);
