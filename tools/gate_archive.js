#!/usr/bin/env node
/* gate_archive.js - does every .js file INSIDE an incoming archive parse?

   Two packaging defects shipped silently in one morning: a canvas one line too short, and a
   pack with a doubled quote in six figure assignments, which makes the browser refuse the whole
   pack rather than those six figures. A syntax check on the working copy does not catch the
   second, because the file is broken before it is ever copied in.

   This reads the archive and parses each .js member as it sits in the zip, so a pack that cannot
   parse never reaches a build.

   Usage:  node tools/gate_archive.js <archive.zip|.tar.gz|.tgz> [...]
   Exit 1 on any member that fails to parse. */
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const files = process.argv.slice(2);
if (!files.length) { console.error('usage: node tools/gate_archive.js <archive> [...]'); process.exit(2); }
let bad = 0, checked = 0;
for (const f of files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'arch-'));
  const r = /\.zip$/i.test(f)
    ? cp.spawnSync('unzip', ['-q', '-o', f, '-d', dir])
    : cp.spawnSync('tar', ['-xzf', f, '-C', dir]);
  if (r.status !== 0) { console.log('  UNREADABLE  ' + f); bad++; continue; }
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e =>
    e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
  const js = walk(dir).filter(p => p.endsWith('.js'));
  for (const p of js) {
    checked++;
    const c = cp.spawnSync(process.execPath, ['--check', p], { encoding: 'utf8' });
    if (c.status !== 0) {
      bad++;
      console.log('  SYNTAX  ' + path.basename(f) + ' :: ' + path.relative(dir, p));
      console.log('          ' + (c.stderr || '').split('\n').filter(l => /SyntaxError/.test(l)).slice(0, 1).join(''));
    }
  }
  /* a generated card must carry an img whose key resolves to exactly one payload in the archive,
     not just a caption and a label layer with nothing behind them */
  /* a key may already live in a pack in the repo that this archive does not carry: an install
     adds and replaces, it does not rebuild the world. Resolve against the archive AND the repo. */
  const packsIn = {};
  const repoRoot = path.resolve(__dirname, '..');
  try {
    for (const f of fs.readdirSync(repoRoot).filter(x => x.endsWith('.js'))) {
      const t = fs.readFileSync(path.join(repoRoot, f), 'utf8');
      for (const m of t.matchAll(/FIGDATA\["([^"]+)"\]\s*=/g)) (packsIn[m[1]] = packsIn[m[1]] || []).push('repo:' + f);
    }
  } catch (e) {}
  for (const p of js) {
    const t = fs.readFileSync(p, 'utf8');
    for (const m of t.matchAll(/FIGDATA\["([^"]+)"\]\s*=/g)) (packsIn[m[1]] = packsIn[m[1]] || []).push(path.relative(dir, p));
  }
  for (const p of js.filter(x => /[\\/]lec[\\/]/.test(x))) {
    const t = fs.readFileSync(p, 'utf8').replace(/\\"/g, '"');
    for (const c of t.matchAll(/<div class="pic"[\s\S]{0,600}?<\/div>/g)) {
      const card = c[0];
      if (!/<img\b/.test(card)) { bad++; console.log('  NO IMG   ' + path.relative(dir, p) + ' :: ' + card.slice(0, 90)); continue; }
      const key = (card.match(/data-f="([^"]+)"/) || [])[1];
      if (key && !packsIn[key]) { bad++; console.log('  NO PAYLOAD ' + path.relative(dir, p) + ' :: ' + key + ' (not in the archive and not in the repo)'); }
      else if (key && packsIn[key].length > 1) console.log('  TWO PAYLOADS ' + key + ' in ' + packsIn[key].join(', '));
    }
  }
  console.log('  ' + path.basename(f) + ': ' + js.length + ' js member(s) parsed');
}
console.log((bad ? 'GATE FAIL: ' : 'GATE PASS: ') + bad + ' bad of ' + checked + ' js file(s) inside the archive(s)');
process.exit(bad ? 1 : 0);
