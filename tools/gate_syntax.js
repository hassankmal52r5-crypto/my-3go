#!/usr/bin/env node
/* gate_syntax.js - no lecture file may be unparseable.
   A lecture is one .js file loaded by the app; a single bad quote in it means the lecture opens
   blank for the reader and nothing else notices. This parses every lecture (and every figure pack
   this checkout adds) with the same engine the browser uses, and fails the build on the first one.

   usage: node tools/gate_syntax.js [--quiet] */
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const files = fs.readdirSync(path.join(ROOT, 'lec')).filter(f => f.endsWith('.js')).map(f => 'lec/' + f)
  .concat(fs.readdirSync(ROOT).filter(f => /^figs.*\.js$/.test(f)));
const bad = [];
for (const f of files) {
  const r = cp.spawnSync(process.execPath, ['--check', path.join(ROOT, f)], { encoding: 'utf8' });
  if (r.status !== 0) bad.push({ file: f, error: (r.stderr || '').split('\n').filter(Boolean).slice(0, 2).join(' ') });
}
if (process.argv.includes('--json')) console.log(JSON.stringify({ checked: files.length, failed: bad }, null, 1));
else {
  bad.forEach(b => console.log('  UNPARSEABLE ' + b.file + '  ' + b.error));
  console.log('gate_syntax: ' + (files.length - bad.length) + ' of ' + files.length + ' files parse' +
    (bad.length ? ' | FAILED ' + bad.length : ' | GATE PASS'));
}
process.exit(bad.length ? 1 : 0);
