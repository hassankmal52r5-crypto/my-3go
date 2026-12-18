#!/usr/bin/env node
/* gate_archive.js - does every .js file INSIDE an incoming archive parse?

   Two packaging defects shipped silently in one morning: a canvas one line too short, and a
   pack with a doubled quote in six figure assignments, which makes the browser refuse the whole
   pack rather than those six figures. A syntax check on the working copy does not catch the
   second, because the file is broken before it is ever copied in.

   This reads the archive and parses each .js member as it sits in the zip, so a pack that cannot
   parse never reaches a build.

   Usage:  node tools/gate_archive.js <archive.zip|.tar.gz|.tgz> [...]
           node tools/gate_archive.js --tree [<archive> ...]
   Exit 1 on any member that fails to parse.

   --tree checks every .js in the working copy as well, and the deploy chain always passes it: the
   archive path only covers a file on its way in, and the file that ships is the one in the repo. A
   pack with a doubled quote is a whole pack the browser refuses, and nothing else in the chain
   parses the packs. */
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const TREE = process.argv.includes('--tree');
const files = process.argv.slice(2).filter(a => !a.startsWith('-'));
if (!files.length && !TREE) { console.error('usage: node tools/gate_archive.js [--tree] <archive> [...]'); process.exit(2); }
let bad = 0, checked = 0;
const ROOTDIR = path.resolve(__dirname, '..');
if (TREE) {
  /* the working copy: every .js the site or the pipeline runs */
  const SKIP = new Set(['.git', 'apk', 'node_modules', 'android/app/build', 'android/build']);
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => {
    if (e.isDirectory()) return SKIP.has(e.name) ? [] : walk(path.join(d, e.name));
    return e.isFile() && e.name.endsWith('.js') ? [path.join(d, e.name)] : [];
  });
  const tree = walk(ROOTDIR);
  let treeBad = 0;
  for (const p of tree) {
    checked++;
    const c = cp.spawnSync(process.execPath, ['--check', p], { encoding: 'utf8' });
    if (c.status !== 0) {
      treeBad++; bad++;
      console.log('  SYNTAX  working copy :: ' + path.relative(ROOTDIR, p));
      console.log('          ' + (c.stderr || '').split('\n').filter(l => /SyntaxError/.test(l)).slice(0, 1).join(''));
    }
  }
  console.log('  working copy: ' + tree.length + ' js file(s) parsed, ' + treeBad + ' broken');
}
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
console.log((bad ? 'GATE FAIL: ' : 'GATE PASS: ') + bad + ' bad of ' + checked + ' js file(s) checked ('
  + files.length + ' archive(s)' + (TREE ? ' and the working copy' : '') + ')');
process.exit(bad ? 1 : 0);
