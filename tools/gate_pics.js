#!/usr/bin/env node
/* gate_pics.js - every mapped payload must still sit under the heading recorded with it.
   A payload used to be placed by its position in the list, so re-cutting a lecture's sections
   shifted every figure by one and nothing noticed. Each entry now records the heading it belongs
   under, and this fails the build when that heading is gone from the lecture or when an entry
   carries no heading at all. */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const src = fs.readFileSync(path.join(ROOT, 'figs2.js'), 'utf8');
const i = src.indexOf('window.PICS2=');
let body = src.slice(i + 'window.PICS2='.length).trim().replace(/;$/, '');
const pics = JSON.parse(body);
const FILES = { ct1: 'ct-01', ct2: 'ct-02', ct3: 'ct-03', bio1: 'bio-01', bio2: 'bio-02', bio3: 'bio-03', bio4: 'bio-04', tech8: 'tech-08' };
const missing = [], unlabelled = [];
let total = 0;
for (const [k, ps] of Object.entries(pics)) {
  const f = path.join(ROOT, 'lec', (FILES[k] || k) + '.js');
  const t = fs.readFileSync(f, 'utf8');
  const m = t.match(/\["[a-z0-9]+"\]\s*=\s*(\{[\s\S]*\})\s*;?\s*$/);
  if (!m) { missing.push({ lecture: k, key: '(lecture file)', heading: 'unreadable' }); continue; }
  const d = JSON.parse(m[1]);
  const titles = new Set((d.sections || []).map(s => String(s.title_en || '').trim()));
  for (const p of ps) {
    total++;
    if (!p[3]) { unlabelled.push(k + ' ' + p[0]); continue; }
    if (!titles.has(String(p[3]).trim())) missing.push({ lecture: k, key: p[0], heading: p[3] });
  }
}
missing.forEach(m => console.log('  HEADING GONE  ' + m.lecture + '  ' + m.key + '  "' + m.heading + '"'));
unlabelled.forEach(u => console.log('  NO HEADING    ' + u));
const lectures = Object.keys(pics).length;
console.log((missing.length || unlabelled.length ? 'GATE FAIL' : 'GATE PASS') + ': ' +
  'payloads with a heading that still exists ' + (total - missing.length - unlabelled.length) + ' of ' + total +
  ' across ' + lectures + ' lectures | heading gone ' + missing.length + ' | no heading recorded ' + unlabelled.length);
process.exit(missing.length || unlabelled.length ? 1 : 0);
