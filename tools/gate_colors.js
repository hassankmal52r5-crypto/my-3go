#!/usr/bin/env node
/* gate_colors.js - every subject the app knows must carry its four colour variables, in both themes.

   The subject colour set is what draws the language switch (border and knob), the term chips, the
   section heads and the subject card. A subject key with no set draws a switch with no track and no
   knob: it is not missing a decoration, it is missing the switch. MRI Instrumentation shipped that
   way because the six colour sets were written by hand and the seventh subject was added without
   one, so this check reads the keys from the manifest and the sets from index.html and refuses to
   ship while any key is short of any variable in either theme.

   The scan is exported so tools/lecture_onboard.js asks the same question of one subject before a
   lecture is added, instead of restating the rule in a second place.

   usage: node tools/gate_colors.js        # the sweep, and a pass or fail
          node tools/gate_colors.js --json */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const VARS = ['--sc', '--sc-soft', '--sc-line', '--sc-ink'];

function scan(root) {
  const dir = root || ROOT;
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const man = (() => {
    const src = fs.readFileSync(path.join(dir, 'lec', 'manifest.js'), 'utf8');
    const i = src.indexOf('{');
    return JSON.parse(src.slice(i, src.lastIndexOf('}') + 1));
  })();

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
  return { keys, rows, missing, has, VARS };
}

module.exports = { scan, VARS };

if (require.main === module) {
  const s = scan();
  const JSONOUT = process.argv.includes('--json');
  if (JSONOUT) { console.log(JSON.stringify({ subjects: s.rows.length, missing: s.missing.map(r => ({ key: r.key, day: r.day, night: r.night })) }, null, 1)); }
  else {
    console.log('gate_colors: ' + s.keys.length + ' subject key(s) from lec/manifest.js against the sets in index.html');
    console.log('  ' + 'key'.padEnd(8) + VARS.map(v => v.replace('--sc', 'sc').padEnd(9)).join('') + 'theme');
    for (const r of s.rows) {
      const cells = VARS.map(v => (s.has(r.key, false, v) ? (s.has(r.key, true, v) ? 'both' : 'day') : (s.has(r.key, true, v) ? 'night' : 'MISSING')));
      console.log('  ' + r.key.padEnd(8) + cells.map(c => c.padEnd(9)).join('') + (r.day.length || r.night.length ? '  <-- ' + [...r.day.map(v => v + ' (day)'), ...r.night.map(v => v + ' (night)')].join(', ') : ''));
    }
  }
  if (s.missing.length) {
    console.error('gate_colors: ' + s.missing.length + ' subject key(s) missing a colour variable - the switch and the chips for that subject draw empty');
    process.exit(1);
  }
  console.log('GATE PASS: every subject carries --sc, --sc-soft, --sc-line and --sc-ink in day and in night');
}
