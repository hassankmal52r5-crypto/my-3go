#!/usr/bin/env node
/* gate_stamp.js - the build stamp must be one number, written by one tool, and every file that
   carries it must carry the same one. Before the push.

   This is the check gate_build.js makes, moved to where it can stop something. gate_build.js reads
   the served site, so it can only answer after the push, when the bad build is already live - it
   stays as a verifier, but it is not a gate and nothing may depend on it. The disagreement it looks
   for (build.json, sw.js and the app's own manifest naming different builds) is a fact about this
   working copy before anything is pushed, so that is where it is checked.

   Two failures:
     DISAGREE  two carriers of the stamp name different builds: a phone prunes its cache on one and
               reports another, and the version a reader sees is whichever file loaded first
     SECOND    a shipped file sets a build number of its own. tools/set_build.js is the only writer;
               a stamp typed into the page is a build claim nobody gated

   Usage:  node tools/gate_stamp.js [--expect 2026-12-18T0930] [--json]
   Exit 1 on a disagreement or a second place. */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const expect = arg('--expect');
const STAMP = /\d{4}-\d\d-\d\dT\d{4}/;

/* Every file that carries the stamp, and the expression that finds it in that file. Each one is
   written by tools/set_build.js; if a new carrier is added it belongs in this list, and if one is
   removed this list says so instead of quietly checking nothing. */
const CARRIERS = [
  { file: 'build.json',        re: /"build"\s*:\s*"(\d{4}-\d\d-\d\dT\d{4})"/ },
  { file: 'sw.js',             re: /const BUILD = "(\d{4}-\d\d-\d\dT\d{4})"/ },
  { file: 'lec/manifest.js',   re: /"build":\s*"(\d{4}-\d\d-\d\dT\d{4})"/ },
  { file: 'lec/manifest.json', re: /"build":\s*"(\d{4}-\d\d-\d\dT\d{4})"/ },
  { file: 'manifest.json',     re: /"build"\s*:\s*"(\d{4}-\d\d-\d\dT\d{4})"/ },
  { file: 'shell.json',        re: /"build":\s*"(\d{4}-\d\d-\d\dT\d{4})"/ },
];

const found = [], missing = [];
for (const c of CARRIERS) {
  const p = path.join(ROOT, c.file);
  if (!fs.existsSync(p)) { missing.push(c.file); continue; }
  const m = fs.readFileSync(p, 'utf8').match(c.re);
  found.push({ file: c.file, stamp: m ? m[1] : null });
}

/* A second place: a shipped file that carries a stamp-shaped literal. The carriers above are the
   only files allowed to name a build; anything else that does is a number set outside the deploy. */
const shipped = ['index.html', ...fs.readdirSync(ROOT).filter(f => f.endsWith('.js') && f !== 'sw.js')];
const second = [];
for (const f of shipped) {
  const p = path.join(ROOT, f);
  if (!fs.existsSync(p)) continue;
  const m = fs.readFileSync(p, 'utf8').match(STAMP);
  if (m) second.push({ file: f, stamp: m[0] });
}
const lecDir = path.join(ROOT, 'lec');
if (fs.existsSync(lecDir)) {
  for (const f of fs.readdirSync(lecDir).filter(f => f.endsWith('.js') && f !== 'manifest.js')) {
    const m = fs.readFileSync(path.join(lecDir, f), 'utf8').match(STAMP);
    if (m) second.push({ file: 'lec/' + f, stamp: m[0] });
  }
}

const values = [...new Set(found.map(f => f.stamp))];
const disagree = values.length > 1 || (expect && found.some(f => f.stamp !== expect));
const unreadable = found.filter(f => !f.stamp).map(f => f.file);

const out = {
  expected: expect, carriers: found, missing, unreadable,
  distinct_stamps: values, second_place: second,
  pass: !disagree && !second.length && !unreadable.length,
};
if (process.argv.includes('--json')) console.log(JSON.stringify(out, null, 1));
else {
  found.forEach(f => console.log('  ' + f.file.padEnd(20) + (f.stamp || '(no stamp found)')));
  missing.forEach(f => console.log('  ' + f.padEnd(20) + '(missing)'));
  second.forEach(s => console.log('  SECOND PLACE  ' + s.file + ' sets a build number of its own: ' + s.stamp));
  if (unreadable.length) console.log('  UNREADABLE  ' + unreadable.join(', ') + ' carry no readable stamp');
  if (disagree) console.log('  DISAGREE  ' + values.length + ' different stamps across ' + found.length + ' carrier(s): ' + values.join(', '));
  console.log((out.pass ? 'GATE PASS: ' : 'GATE FAIL: ') + found.length + ' carrier(s) of the build stamp, ' +
    values.length + ' distinct value(s)' + (expect ? ', all ' + (out.pass ? 'equal to ' : 'expected to be ') + expect : '') +
    ' | second places ' + second.length + ' | unreadable ' + unreadable.length);
}
process.exit(out.pass ? 0 : 1);
