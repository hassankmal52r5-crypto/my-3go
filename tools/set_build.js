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
/* A script whose bytes moved while the ?v= that names it stayed put is invisible in every other
   gate: the build looks right and the phone, whose worker cache answers scripts cache first, keeps
   the old file and runs old code under the new stamp. Refuse to stamp that build. */
try {
  cp.execFileSync('node', [path.join(__dirname, 'gate_versions.js')], { cwd: ROOT, stdio: 'inherit' });
} catch (e) {
  console.error('set_build.js: refuse. A versioned script changed without its ?v= moving; nothing was stamped.');
  process.exit(3);
}
/* The app decides whether to update by versionCode, not by the stamp: a build stamped tonight that
   still says versionCode 83 is invisible to a phone already running versionCode 83, and nothing
   anywhere looks broken. Build 2026-12-25T1935 went out exactly that way. So a publish whose
   versionCode has not moved since the last published build is refused here, the same way a changed
   script with an unchanged ?v= is refused above - before the stamp is written, before the commit. */
try {
  const head = JSON.parse(cp.execFileSync('git', ['show', 'HEAD:build.json'], { cwd: ROOT, encoding: 'utf8' }));
  const cur = JSON.parse(fs.readFileSync(path.join(ROOT, 'build.json'), 'utf8'));
  if (head && head.versionCode === cur.versionCode) {
    console.error(`set_build.js: refuse. versionCode is still ${cur.versionCode} - the last published build has the same one.`);
    console.error(`  Bump versionCode (and versionName) in build.json before deploying; a new stamp with an old versionCode never reaches an installed app.`);
    process.exit(4);
  }
} catch (e) {
  if (e && e.status === 4) throw e;
  /* no build.json in HEAD (a fresh tree) or git unavailable: nothing to compare against */
}

/* With no argument the stamp is derived from the clock, so it always moves: a build stamp that
   can be typed twice by hand is not a build stamp. Pass one only to reproduce an existing build. */
const arg = process.argv[2] && !process.argv[2].startsWith('-') ? process.argv[2] : null;
const d = new Date();
const pad = n => String(n).padStart(2, '0');
const derived = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + pad(d.getMinutes());
const stamp = arg || derived;
/* The shape is not enough: builds stamped 2026-12-18T3715 and 2026-12-18T3645 shipped, which are a
   real date and a time that does not exist. Check the date and the hour and minute too. */
const sm = stamp.match(/^(\d{4})-(\d\d)-(\d\d)T(\d\d)(\d\d)$/);
const bad = !sm || +sm[2] < 1 || +sm[2] > 12 || +sm[3] < 1 || +sm[3] > 31 || +sm[4] > 23 || +sm[5] > 59;
if (bad) { console.error('usage: node tools/set_build.js [yyyy-mm-ddThhmm] - got ' + stamp + ', which is not a real date and time'); process.exit(2); }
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

/* lec/manifest.json is a copy of lec/manifest.js from before the manifest became a .js file. Nothing
   reads it, but a second copy of the stamp that nothing updates is exactly the drift this tool exists
   to stop: it had been sitting three days and five lectures behind. Write it in step, so the two can
   never disagree. */
fs.writeFileSync(path.join(ROOT, 'lec', 'manifest.json'), JSON.stringify(o, null, 1) + '\n');

/* shell.json is what the Android updater reads for a shell update, and it carries the stamp too. It
   used to be written only by the APK build, so the served copy lagged every deploy. */
cp.execFileSync('node', [path.join(ROOT, 'android', 'make-shell.js')], { cwd: ROOT, stdio: 'inherit' });
/* manifest.json hashes every shipped file, so it is written last, after the files it lists. */
if (!process.argv.includes('--no-manifest-json')) cp.execFileSync('node', [path.join(ROOT, 'android', 'make-manifest.js')], { cwd: ROOT, stdio: 'inherit' });
console.log('build.json, sw.js, lec/manifest.js, lec/manifest.json, shell.json and manifest.json all set to ' + stamp);
