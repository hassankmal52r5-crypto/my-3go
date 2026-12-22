#!/usr/bin/env node
/* gate_colors.js - every subject the app knows must carry its four colour variables, in both themes.

   The subject colour set is what draws the language switch (border and knob), the term chips, the
   section heads and the subject card. A subject key with no set draws a switch with no track and no
   knob: it is not missing a decoration, it is missing the switch. MRI Instrumentation shipped that
   way because the six colour sets were written by hand and the seventh subject was added without
   one, so this check reads the keys from the manifest and the sets from index.html and refuses to
   ship while any key is short of any variable in either theme.

   usage: node tools/gate_colors.js        # the sweep, and a pass or fail
          node tools/gate_colors.js --json */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const man = (() => {
  const src = fs.readFileSync(path.join(ROOT, 'lec', 'manifest.js'), 'utf8');
  const i = src.indexOf('{');
  return JSON.parse(src.slice(i, src.lastIndexOf('}') + 1));
})();
const VARS = ['--sc', '--sc-soft', '--sc-line', '--sc-ink'];

/* Every rule in the file that sets a subject's variables, split into the two themes by whether it
   is prefixed with html[data-theme="night"]. A rule may carry one variable or all four. */
const rules = [];
const re = /(html\[data-theme="night"\]\s*)?body\[data-subj="([a-z0-9_-]+)"\]\s*\{([^}]*)\}/g;
let m;
while ((m = re.exec(html))) {
  const vars = {};
  VARS.forEach(v => {
    const mm = new RegExp(v + '\\s*:([^;}]*)').exec(m[3]);
    if (mm) vars[v] = mm[1].trim();
  });
  rules.push({ night: !!m[1], key: m[2], vars });
}
function has(key, night, v) {
  return rules.some(r => r.key === key && r.night === night && r.vars[v]);
}
const keys = (man.subjects || []).map(s => s.key);
const rows = keys.map(k => ({ key: k, day: VARS.filter(v => !has(k, false, v)), night: VARS.filter(v => has(k, false, v) && !has(k, true, v)) }));
const missing = rows.filter(r => r.day.length || r.night.length);
const JSONOUT = process.argv.includes('--json');
if (JSONOUT) { console.log(JSON.stringify({ subjects: rows.length, missing: missing.map(r => ({ key: r.key, day: r.day, night: r.night })) }, null, 1)); }
else {
  console.log('gate_colors: ' + keys.length + ' subject key(s) from lec/manifest.js against the sets in index.html');
  console.log('  ' + 'key'.padEnd(8) + VARS.map(v => v.replace('--sc', 'sc').padEnd(9)).join('') + 'theme');
  for (const r of rows) {
    const cells = VARS.map(v => (has(r.key, false, v) ? (has(r.key, true, v) ? 'both' : 'day') : (has(r.key, true, v) ? 'night' : 'MISSING')));
    console.log('  ' + r.key.padEnd(8) + cells.map(c => c.padEnd(9)).join('') + (r.day.length || r.night.length ? '  <-- ' + [...r.day.map(v => v + ' (day)'), ...r.night.map(v => v + ' (night)')].join(', ') : ''));
  }
}
if (missing.length) {
  console.error('gate_colors: ' + missing.length + ' subject key(s) missing a colour variable - the switch and the chips for that subject draw empty');
  process.exit(1);
}
console.log('GATE PASS: every subject carries --sc, --sc-soft, --sc-line and --sc-ink in day and in night');
