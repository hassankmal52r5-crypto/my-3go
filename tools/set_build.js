#!/usr/bin/env node
/* set_build.js - move the build stamp in all three files that carry it, together.
   A deploy that updates build.json and sw.js but not lec/manifest.js leaves the app's own
   manifest claiming an older build, which is invisible until someone reads the wrong one.
   usage: node tools/set_build.js 2026-12-18T3345 [--no-manifest-json] */
const fs = require('fs'), path = require('path'), cp = require('child_process');
/* Only tools/deploy.sh may move the stamp. A build stamp that exists without a gate run is a
   claim that the app was checked; this makes that claim impossible to make by accident. */
if (process.env.MY3GO_DEPLOY !== '1') {
  console.error('set_build.js: refuse. The build stamp is written by tools/deploy.sh, which runs the gates first.');
  console.error('  To stamp by hand anyway, set MY3GO_DEPLOY=1 and own what that means.');
  process.exit(2);
}

const ROOT = path.resolve(__dirname, '..');
/* With no argument the stamp is derived from the clock, so it always moves: a build stamp that
   can be typed twice by hand is not a build stamp. Pass one only to reproduce an existing build. */
const arg = process.argv[2] && !process.argv[2].startsWith('-') ? process.argv[2] : null;
const d = new Date();
const pad = n => String(n).padStart(2, '0');
const derived = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + pad(d.getMinutes());
const stamp = arg || derived;
if (!/^\d{4}-\d\d-\d\dT\d{4}$/.test(stamp)) { console.error('usage: node tools/set_build.js [yyyy-mm-ddThhmm]'); process.exit(2); }
if (!arg) console.log('stamp derived from the clock: ' + stamp);

const bj = path.join(ROOT, 'build.json');
const b = JSON.parse(fs.readFileSync(bj, 'utf8')); b.build = stamp;
fs.writeFileSync(bj, JSON.stringify(b));

const sw = path.join(ROOT, 'sw.js');
let s = fs.readFileSync(sw, 'utf8');
if (!/const BUILD = "[^"]+";/.test(s)) { console.error('sw.js has no BUILD constant'); process.exit(2); }
fs.writeFileSync(sw, s.replace(/const BUILD = "[^"]+";/, 'const BUILD = "' + stamp + '";'));

const lm = path.join(ROOT, 'lec', 'manifest.js');
let m = fs.readFileSync(lm, 'utf8');
const i = m.indexOf('window.__LEC_MANIFEST=');
const o = JSON.parse(m.slice(i + 'window.__LEC_MANIFEST='.length).trim().replace(/;$/, ''));
o.build = stamp;
fs.writeFileSync(lm, m.slice(0, i) + 'window.__LEC_MANIFEST=' + JSON.stringify(o, null, 1) + ';\n');

if (!process.argv.includes('--no-manifest-json')) cp.execFileSync('node', [path.join(ROOT, 'android', 'make-manifest.js')], { cwd: ROOT, stdio: 'inherit' });
console.log('build.json, sw.js and lec/manifest.js all set to ' + stamp);
