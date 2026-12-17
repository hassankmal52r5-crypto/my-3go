#!/usr/bin/env node
/* refresh_manifest.js - keep lec/manifest.js honest about the lecture files it lists.
   Each entry carries the file's byte size and a 6-hex content hash (md5, first 6). The hash is
   also the cache-busting token every lecture URL carries as ?v=, and the byte size is the only
   record of how big a lecture is. Both were written once, by hand or by an early script, and a
   patched lecture kept the old pair: np-09 shipped at 62,310 bytes while the manifest still said
   51,497. This recomputes both from the file on disk for every lecture that has one.
   It writes nothing unless a value actually changed, and it never touches the build stamp.
   usage: node tools/refresh_manifest.js [--check] */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.resolve(__dirname, '..');
const CHECK = process.argv.includes('--check');
const lm = path.join(ROOT, 'lec', 'manifest.js');
const raw = fs.readFileSync(lm, 'utf8');
const PREFIX = 'window.__LEC_MANIFEST=';
const i = raw.indexOf(PREFIX);
if (i < 0) { console.error('refresh_manifest: lec/manifest.js has no __LEC_MANIFEST'); process.exit(2); }
const o = JSON.parse(raw.slice(i + PREFIX.length).trim().replace(/;$/, ''));
const lectures = o.lectures || [];
let changed = 0, missing = 0;
lectures.forEach(L => {
  if (!L || !L.file) return;
  const p = path.join(ROOT, L.file);
  if (!fs.existsSync(p)) { missing++; console.log('  MISSING ' + L.id + ' ' + L.file); return; }
  const b = fs.readFileSync(p);
  const bytes = b.length;
  const h = crypto.createHash('md5').update(b).digest('hex').slice(0, 6);
  if (L.bytes !== bytes || L.h !== h) {
    changed++;
    console.log('  ' + (L.id || '?').padEnd(8) + ' bytes ' + String(L.bytes).padStart(7) + ' -> ' + String(bytes).padStart(7) +
                '   h ' + String(L.h) + ' -> ' + h);
    L.bytes = bytes; L.h = h;
  }
});
console.log('lectures ' + lectures.length + ', updated ' + changed + ', missing files ' + missing);
if (CHECK) { if (changed) { console.error('refresh_manifest: --check found ' + changed + ' stale entr' + (changed === 1 ? 'y' : 'ies')); process.exit(1); } process.exit(0); }
if (changed) fs.writeFileSync(lm, raw.slice(0, i) + PREFIX + JSON.stringify(o, null, 1) + ';\n');
