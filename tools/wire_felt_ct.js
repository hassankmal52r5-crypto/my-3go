#!/usr/bin/env node
/* wire_felt_ct.js - bind the ct felt pack's keys to the ct lectures, and prove the binding.

   The ct felt package ships 23 keys (ct04-01..13, ct05-01..10) and nothing that asks for them:
   lec/ct-04.js and lec/ct-05.js draw their figures as inline <svg class="figimg">. A key that no
   element asks for is a picture nobody sees, so this tool does two jobs:

     node tools/wire_felt_ct.js --check            # verify only: every key bound exactly once
     node tools/wire_felt_ct.js --plan             # list the candidate figure slots per lecture
     node tools/wire_felt_ct.js --map m.json       # apply the map, then run the check
     node tools/wire_felt_ct.js --map m.json --dry # show what would change, write nothing

   The map is one row per key: {figid, lecture, cap} where cap is the exact start of the figure's
   English caption (what a reader sees under it), or {figid, lecture, index} counting the lecture's
   figures from 0. A row that matches nothing, or more than one slot, is an error and stops the run -
   a guess here puts the wrong picture on the wrong caption. */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const PACK = path.join(ROOT, 'figs_felt_ct.js');
const argv = process.argv.slice(2);
const flag = k => argv.includes('--' + k);
const arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };

function packKeys() {
  const s = fs.readFileSync(PACK, 'utf8');
  const keys = [...s.matchAll(/FIGDATA\["([^"]+)"\]/g)].map(m => m[1]);
  return [...new Set(keys)];
}
/* every lecture file, as the app loads it: window.__LECQ[...] = {en:"<div class=\"svgfig\">...", ar:"..."} */
function lectures() {
  const dir = path.join(ROOT, 'lec');
  return fs.readdirSync(dir).filter(f => /^(ct-0[45])\.js$/.test(f)).map(f => ({ file: f, path: path.join(dir, f), src: fs.readFileSync(path.join(dir, f), 'utf8') }));
}
function slots(src) {
  /* both ct lectures end a figure the same way: ...<svg ...>...</svg></div><div class="figcap"> */
  const out = [];
  const re = /<svg\b[^>]*>[\s\S]*?<\/svg><\/div><div class=\\?"figcap\\?"[^>]*>([\s\S]*?)<\/div>/g;
  let m, i = 0;
  while ((m = re.exec(src))) {
    const svg = m[0].slice(0, m[0].indexOf('</div><div class'));
    const capEn = (m[1].match(/cap-en\\?"[^>]*>([\s\S]*?)(?:<span|<\/span>)/) || [])[1] || '';
    out.push({ index: i++, bodyStart: m.index, body: svg, cap: capEn.replace(/<[^>]*>/g, '').trim() });
  }
  return out;
}
function lectureObj(src) {
  const i = src.indexOf(']=', src.indexOf('__LECQ')) + 2;
  let d = 0;
  for (let k = i; k < src.length; k++) {
    if (src[k] === '{') d++;
    else if (src[k] === '}') { d--; if (d === 0) return JSON.parse(src.slice(i, k + 1)); }
  }
  return {};
}
function boundKeys() {
  const found = new Map();
  for (const f of fs.readdirSync(path.join(ROOT, 'lec'))) {
    if (!f.endsWith('.js')) continue;
    const s = fs.readFileSync(path.join(ROOT, 'lec', f), 'utf8');
    for (const m of s.matchAll(/data-f=\\?"([^"\\]+)\\?"/g)) {
      if (!found.has(m[1])) found.set(m[1], []);
      found.get(m[1]).push(f);
    }
  }
  return found;
}
function check() {
  const keys = packKeys(), bound = boundKeys();
  let bad = 0;
  for (const k of keys) {
    const where = bound.get(k) || [];
    const n = where.length;
    const ok = n === 1;
    if (!ok) bad++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${k.padEnd(9)} bound ${n}x${n ? ' in ' + [...new Set(where)].join(',') : ' - the pack carries it and nothing asks for it'}`);
  }
  const ctBound = [...bound.keys()].filter(k => /^ct0[45]-/.test(k)).length;
  console.log(`\n${keys.length} key(s) in ${path.basename(PACK)} | ${ctBound} of them bound | ${bad} key(s) not bound exactly once`);
  return bad === 0 ? 0 : 1;
}
function plan() {
  for (const L of lectures()) {
    console.log(`\n== ${L.file}`);
    for (const s of slots(L.src)) console.log(`  #${String(s.index).padStart(2)} ${s.cap.slice(0, 90)}`);
  }
}
function apply(mapPath, dry) {
  const map = JSON.parse(fs.readFileSync(mapPath, 'utf8'));
  const keys = new Set(packKeys());
  const seen = new Set();
  let writes = 0;
  for (const row of map) {
    if (!keys.has(row.figid)) { console.error(`unknown figid ${row.figid}`); process.exit(2); }
    if (seen.has(row.figid)) { console.error(`figid ${row.figid} appears twice in the map`); process.exit(2); }
    seen.add(row.figid);
    const f = path.join(ROOT, 'lec', row.lecture + '.js');
    if (!fs.existsSync(f)) { console.error(`no lecture ${row.lecture}`); process.exit(2); }
    let src = fs.readFileSync(f, 'utf8');
    let cand;
    if (row.sec_i !== undefined && row.block !== undefined) {
      const o = lectureObj(src);
      const blk = (((o.sections || [])[row.sec_i] || {}).blocks || [])[row.block] || {};
      const en = blk.en || '';
      const all = [...en.matchAll(/<svg\b[\s\S]*?<\/svg>/g)].map(x => x[0]);
      if (!all.length) { console.error(`${row.figid}: no <svg> in sections[${row.sec_i}].blocks[${row.block}]`); process.exit(2); }
      const sha12 = t => require('crypto').createHash('sha1').update(t).digest('hex').slice(0, 12);
      /* the package normalised whitespace before hashing; accept the same three readings it could mean */
      const norms = t => [t, t.replace(/\s+/g, ' ').trim(), t.replace(/>\s+</g, '><').trim()];
      const hit = row.sha ? all.filter(t => norms(t).some(v => sha12(v) === row.sha)) : all;
      if (hit.length !== 1) {
        console.error(`${row.figid}: ${hit.length} of ${all.length} svg(s) in sections[${row.sec_i}].blocks[${row.block}] match sha ${row.sha} - need exactly 1; refusing`);
        process.exit(2);
      }
      const m = [hit[0]];
      /* the file stores the same markup with escaped quotes: find it in the raw text that way */
      const raw = m[0].replace(/"/g, '\\"');
      const at = src.indexOf(raw);
      if (at < 0) { console.error(`${row.figid}: matched in the parsed object but not in the raw file`); process.exit(2); }
      cand = [{ index: row.block, bodyStart: at, body: raw, cap: '' }];
    } else {
      cand = slots(src).filter(s => row.cap ? s.cap.startsWith(row.cap) : s.index === row.index);
    }
    if (cand.length !== 1) { console.error(`${row.figid}: ${cand.length} slot(s) matched in ${row.lecture} - need exactly 1`); process.exit(2); }
    const s = cand[0];
    const felt = fs.readFileSync(PACK, 'utf8').match(new RegExp(`__FELT\\["${row.figid}"\\]=\\{([^}]*)\\}`));
    const geo = felt ? felt[1] : '';
    const native = geo.includes('w:') ? ` data-native=\\"${(geo.match(/w:(\d+)/) || [])[1]}x${(geo.match(/h:(\d+)/) || [])[1]}\\"` : '';
    /* the tag must be closed here: an <img> without its '>' swallows the overlay that follows it as
       attributes, and the labels vanish from the DOM while the file still looks right. */
    const img = `<img class=\\"figimg\\" alt=\\"figure\\" data-f=\\"${row.figid}\\"${native}>`;
    if (!img.endsWith('>')) { console.error('generated img has no closing >'); process.exit(2); }
    const old = s.body.match(/<svg[\s\S]*?<\/svg>/);
    if (!old) { console.error(`${row.figid}: the matched slot has no inline svg`); process.exit(2); }
    const nextBody = s.body.replace(old[0], img);
    src = src.slice(0, s.bodyStart) + nextBody + src.slice(s.bodyStart + s.body.length);
    if (!dry) fs.writeFileSync(f, src);
    console.log(`${dry ? 'would wire' : 'wired'} ${row.figid} -> ${row.lecture} #${s.index} "${s.cap.slice(0, 60)}"`);
    writes++;
  }
  console.log(`${dry ? 'dry run: ' : ''}${writes} figure(s)`);
}
if (flag('plan')) { plan(); process.exit(0); }
if (arg('map')) { apply(arg('map'), flag('dry')); }
process.exit(check());
