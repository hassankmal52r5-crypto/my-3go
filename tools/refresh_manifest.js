#!/usr/bin/env node
/* refresh_manifest.js - keep lec/manifest.js honest about the lecture files it lists.
   Each entry carries the file's byte size and a 6-hex content hash (md5, first 6). The hash is
   also the cache-busting token every lecture URL carries as ?v=, and the byte size is the only
   record of how big a lecture is. Both were written once, by hand or by an early script, and a
   patched lecture kept the old pair: np-09 shipped at 62,310 bytes while the manifest still said
   51,497. This recomputes both from the file on disk for every lecture that has one.
   It writes nothing unless a value actually changed, and it never touches the build stamp.

   It also prunes the "scripts" list. That list names the extra figure packs the loader fetches for
   a lecture, and nothing ever checked it against the lecture's own "rejected" list: bio2 fetched
   figs_gen10.js, 202 KB, where every one of the six figures was rejected for that lecture, and bio3
   fetched figs_gen11.js the same way. A pack whose every key this lecture has rejected cannot draw
   anything for it, so it is dropped from the list. A pack with even one live key stays, and a pack
   that cannot be read is left alone rather than guessed at.
   usage: node tools/refresh_manifest.js [--check] */
const fs = require('fs'), path = require('path'), crypto = require('crypto'), vm = require('vm');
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
/* --- the "scripts" list: drop the packs this lecture has rejected in full ---------------------- */
function packKeys(file) {
  const p = path.join(ROOT, file);
  if (!fs.existsSync(p)) return null;
  const sandbox = {console: {log() {}, error() {}, warn() {}}};
  sandbox.window = sandbox;
  sandbox.document = {querySelectorAll: () => [], querySelector: () => null, getElementById: () => null,
    addEventListener() {}, createElement: () => ({style: {}, appendChild() {}, setAttribute() {}})};
  sandbox.setTimeout = () => 0; sandbox.setInterval = () => 0; sandbox.addEventListener = () => {};
  sandbox.PICS = new Proxy({}, {get: (t, k) => (t[k] === undefined ? [] : t[k]), set: (t, k, v) => { t[k] = v; return true; }});
  vm.createContext(sandbox);
  try {
    vm.runInContext(fs.readFileSync(p, 'utf8'), sandbox, {filename: file});
  } catch (e) {
    return null;
  }
  const F = sandbox.FIGDATA || {};
  return Object.keys(F).filter(k => typeof F[k] === 'string');
}
/* Only a lecture the figure lane has cleared for this is pruned. "Every key rejected" is not enough
   on its own: bio1 rejects all six bio1n_* keys, yet figs_gen3.js carries a map that draws those
   keys, and their pixels live in figs_gen1/2/3 - dropping them left bio1 with one figure. A pack
   can draw a key its own lecture file never names, so each lecture is cleared by hand after the
   lane has watched it render. Add an id here only with that clearance. */
/* Empty on purpose. bio2 and bio3 were cleared once and both broke: their keys are drawn by a map
   inside the pack, so "every key rejected" said nothing about whether the lecture still needs the
   pack, and pruning it left Radiobiology 2 and 3 with a broken image where the plate should be. A
   lecture goes back in here only after someone has opened it and seen the figures draw without it. */
const CLEARED = new Set([]);
let pruned = 0, prunedBytes = 0;
const keysOf = {};
lectures.forEach(L => {
  if (!L || !Array.isArray(L.scripts) || !L.scripts.length) return;
  if (!CLEARED.has(L.id)) return;
  const rejected = new Set(L.rejected || []);
  const keep = [];
  L.scripts.forEach(f => {
    if (!(f in keysOf)) keysOf[f] = packKeys(f);
    const keys = keysOf[f];
    const dead = keys && keys.length > 0 && keys.every(k => rejected.has(k));
    if (dead) {
      let size = 0;
      try { size = fs.statSync(path.join(ROOT, f)).size; } catch (e) {}
      pruned++; prunedBytes += size;
      console.log('  ' + (L.id || '?').padEnd(8) + ' drop ' + f + ' (' + keys.length + ' key(s), all rejected, ' + Math.round(size / 1024) + ' KB)');
      return;
    }
    keep.push(f);
  });
  if (keep.length !== L.scripts.length) {
    changed++;
    if (keep.length) L.scripts = keep; else delete L.scripts;
  }
});
if (pruned) console.log('scripts: dropped ' + pruned + ' pack(s), ' + Math.round(prunedBytes / 1024) + ' KB that no lecture could draw');
/* A name the repo does not hold cannot draw anything, whatever the clearance rules say about
   pruning a live pack: there is no file to fetch. bio1, tech10 and tech17 still named one pack
   each that an earlier consolidation had removed, so three lectures asked the loader for a 404
   on every open. This is not a judgement about keys, so it is not behind CLEARED. */
let gone = 0;
lectures.forEach(L => {
  ['packs', 'scripts'].forEach(k => {
    if (!Array.isArray(L[k]) || !L[k].length) return;
    const keep = L[k].filter(f => fs.existsSync(path.join(ROOT, f)));
    if (keep.length === L[k].length) return;
    L[k].forEach(f => { if (!fs.existsSync(path.join(ROOT, f))) console.log('  ' + String(L.id || '?').padEnd(8) + ' drop ' + k + ' ' + f + ' (not in the repo)'); });
    gone += L[k].length - keep.length;
    changed++;
    if (keep.length) L[k] = keep; else delete L[k];
  });
});
if (gone) console.log('names: dropped ' + gone + ' file(s) the repo does not hold');
console.log('lectures ' + lectures.length + ', updated ' + changed + ', missing files ' + missing);
/* --- surfaces: the manifest is the contract ---------------------------------------------------
   His ruling (23 Dec): a lecture that drops in must be set up in every screen the app has, and the
   manifest is where that is declared, so nobody has to remember a list. tools/surfaces.js declares
   each surface once and counts what the shipped files actually hold for each lecture; this writes
   both into the manifest - o.surfaces the declaration, L.surfaces the per-lecture record. A count
   that stops matching its file is a stale manifest, and --check fails on it like any other. */
const { scan: scanSurfaces } = require('./surfaces');
const SFC = scanSurfaces(ROOT);
if (JSON.stringify(o.surfaces) !== JSON.stringify(SFC.surfaces)) { o.surfaces = SFC.surfaces; changed++; }
lectures.forEach(L => {
  const r = SFC.rows[L.id];
  if (!r) return;
  if (JSON.stringify(L.surfaces) !== JSON.stringify(r)) { L.surfaces = r; changed++; }
});
const gapList = Object.keys(SFC.gaps).filter(k => SFC.gaps[k].length);
gapList.forEach(k => console.log('  surface ' + k + ': ' + SFC.gaps[k].length + ' lecture(s) not set up - ' + SFC.gaps[k].join(',')));
if (CHECK) { if (changed) { console.error('refresh_manifest: --check found ' + changed + ' stale entr' + (changed === 1 ? 'y' : 'ies')); process.exit(1); } process.exit(0); }
if (changed) fs.writeFileSync(lm, raw.slice(0, i) + PREFIX + JSON.stringify(o, null, 1) + ';\n');
