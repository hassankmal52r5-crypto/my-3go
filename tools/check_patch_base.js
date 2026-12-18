#!/usr/bin/env node
/* check_patch_base.js - is this patch cut against the tree we are actually shipping?

   Twice in one day a patch arrived cut against a base that had moved, and once it applied
   "cleanly" in a three-way merge while silently reverting a card another lane had rebuilt.
   A patch already carries the answer in its own header: every hunk names the blob it was cut
   from, as "index <old>..<new>". This compares that <old> with the blob at origin/main now.
   If they differ, the patch is stale by definition - refuse it, do not reason about it.

   usage: node tools/check_patch_base.js <patch> [<patch> ...]
   exit 0 all blobs match, 1 stale or unreadable, 2 usage */
const fs = require('fs');
const cp = require('child_process');

const patches = process.argv.slice(2);
if (!patches.length) { console.error('usage: node tools/check_patch_base.js <patch> [...]'); process.exit(2); }

function sh(cmd) {
  try { return cp.execSync(cmd, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(); }
  catch (e) { return null; }
}

let bad = 0, checked = 0;
for (const p of patches) {
  let text;
  try { text = fs.readFileSync(p, 'utf8'); }
  catch (e) { console.log('  UNREADABLE ' + p + ' (' + e.message + ')'); bad++; continue; }
  const lines = text.split('\n');
  console.log('== ' + p);
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^diff --git a\/(\S+) b\/(\S+)$/);
    if (!m) continue;
    const path = m[2];
    let old = null, neu = null;
    for (let j = i + 1; j < Math.min(i + 8, lines.length); j++) {
      const idx = lines[j].match(/^index ([0-9a-f]+)\.\.([0-9a-f]+)/);
      if (idx) { old = idx[1]; neu = idx[2]; break; }
      if (/^diff --git /.test(lines[j])) break;
    }
    if (!old) { console.log('  NO INDEX LINE  ' + path + ' - cannot prove its base'); bad++; continue; }
    const exists = sh('git cat-file -e origin/main:' + path + ' && echo yes');
    const headHash = exists ? sh('git rev-parse origin/main:' + path) : '0000000';
    checked++;
    if (headHash.slice(0, old.length) === old) console.log('  ok              ' + path + '  base ' + old.slice(0, 10));
    else if (neu && headHash.slice(0, neu.length) === neu) console.log('  already applied ' + path + '  (origin/main is the patched blob ' + neu.slice(0, 10) + ')');
    else { console.log('  STALE           ' + path + '  patch cut from ' + old.slice(0, 10) + ', origin/main has ' + String(headHash).slice(0, 10)); bad++; }
  }
}
if (bad) { console.log('BASE CHECK FAIL: ' + bad + ' file(s) not cut from origin/main - refuse the patch, ask for a re-cut'); process.exit(1); }
console.log('BASE CHECK PASS: ' + checked + ' file(s) cut from the current origin/main');
