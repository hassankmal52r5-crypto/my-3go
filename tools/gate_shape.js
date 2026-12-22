#!/usr/bin/env node
/* gate_shape.js - every lecture file must have the shape of a working one, and no tab may be empty.

   A lecture that arrives with a missing field does not fail to load: it renders, and one tab is
   quietly blank or the boss has no questions to build. Nobody notices until a student opens it.
   This gate compares each lecture against the reference lecture (lec/np-01.js) and fails on:

     shape      a field the reference has is missing, at the top level or in a section, block,
                quiz item, flashcard, recall card or note
     tab        learn / notes / quiz / recall / flashcards has nothing in it
     boss       the quiz has no item the boss can build a question from (options array + answer index)

   The reference is read from the file, so the contract cannot drift from the app by hand.

   usage: node tools/gate_shape.js            # check every lecture in lec/manifest.js
          node tools/gate_shape.js --update   # record today's deviations as the known backlog
   A lecture not in the baseline must be clean; a lecture in it may only repeat what was recorded,
   so a new lecture can never inherit an old exemption.
*/
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const REF = path.join(ROOT, 'lec', 'np-01.js');
const BASE = path.join(__dirname, 'gate_shape_baseline.json');
const UPDATE = process.argv.includes('--update');

function readObject(file) {
  const src = fs.readFileSync(file, 'utf8');
  let i = src.indexOf(']=');
  if (i < 0) i = src.indexOf('__LEC_MANIFEST');
  if (i < 0) throw new Error('no lecture object in ' + file);
  i = src.indexOf('{', i);
  let depth = 0, inStr = false, q = '', esc = false;
  for (let k = i; k < src.length; k++) {
    const c = src[k];
    if (inStr) {
      if (esc) { esc = false; continue; }
      if (c === '\\') { esc = true; continue; }
      if (c === q) inStr = false;
      continue;
    }
    if (c === '"' || c === "'") { inStr = true; q = c; continue; }
    if (c === '{' || c === '[') depth++;
    else if (c === '}' || c === ']') { depth--; if (depth === 0) return JSON.parse(src.slice(i, k + 1)); }
  }
  throw new Error('unbalanced object in ' + file);
}

const ref = readObject(REF);
const KEYS = {
  top: Object.keys(ref),
  section: Object.keys(ref.sections[0]),
  block: Object.keys(ref.sections[0].blocks[0]),
  quiz: Object.keys(ref.quiz[0]),
  flash: Object.keys(ref.flash[0]),
  recall: Object.keys(ref.recall[0]),
  note: Object.keys(ref.notes[0]),
};
const TABS = [['learn', d => (d.sections || []).length],
              ['notes', d => (d.notes || []).length],
              ['quiz', d => (d.quiz || []).length],
              ['recall', d => (d.recall || []).length],
              ['flashcards', d => (d.flash || []).length]];

function check(d) {
  const out = [];
  const miss = (label, want, have) => {
    const m = want.filter(k => !have.includes(k));
    if (m.length) out.push('shape ' + label + ' missing ' + m.join(','));
  };
  miss('lecture', KEYS.top, Object.keys(d));
  const s0 = (d.sections || [])[0] || {};
  miss('section', KEYS.section, Object.keys(s0));
  const b0 = ((s0.blocks || [])[0]) || {};
  miss('block', KEYS.block, Object.keys(b0));
  miss('quiz item', KEYS.quiz, Object.keys((d.quiz || [])[0] || {}));
  miss('flashcard', KEYS.flash, Object.keys((d.flash || [])[0] || {}));
  miss('recall card', KEYS.recall, Object.keys((d.recall || [])[0] || {}));
  miss('note', KEYS.note, Object.keys((d.notes || [])[0] || {}));
  for (const [name, n] of TABS) if (!n(d)) out.push('tab ' + name + ' is empty');
  // the term chips under each Learn card: a lecture with no terms anywhere draws no chips at all
  const withTerms = (d.sections || []).filter(sc => (sc.terms || []).some(t => String((Array.isArray(t) ? t[0] : t) || '').trim())).length;
  if (!withTerms) out.push('no term chips: no section carries terms');
  const usable = (d.quiz || []).filter(q => Array.isArray(q.o) && typeof q.a === 'number').length;
  if ((d.quiz || []).length && !usable) out.push('boss has no question to build (no options/answer)');
  return out;
}

const man = readObject(path.join(ROOT, 'lec', 'manifest.js'));
const baseline = fs.existsSync(BASE) ? JSON.parse(fs.readFileSync(BASE, 'utf8')) : {};
const found = {}, fresh = [];
for (const L of man.lectures) {
  let d;
  try { d = readObject(path.join(ROOT, L.file)); }
  catch (e) { fresh.push(L.id + ': unreadable (' + e.message + ')'); continue; }
  const bad = check(d);
  if (!bad.length) continue;
  found[L.id] = bad;
  const known = new Set(baseline[L.id] || []);
  const added = bad.filter(x => !known.has(x));
  if (added.length) fresh.push(L.id + ': ' + added.join('; '));
}
if (UPDATE) {
  fs.writeFileSync(BASE, JSON.stringify(found, null, 1) + '\n');
  console.log('gate_shape: recorded ' + Object.keys(found).length + ' lecture(s) as the known backlog');
  process.exit(0);
}
/* A lecture file sitting in lec/ that the manifest does not list is a lecture no gate reads and no
   student opens. The files that are deliberately outside the tree are named, with the reason, in
   tools/out_of_tree.json; anything else is a new orphan and stops the run. */
const listed = new Set(man.lectures.map(L => path.basename(L.file)));
const OUT = path.join(__dirname, 'out_of_tree.json');
const excused = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
const orphans = fs.readdirSync(path.join(ROOT, 'lec'))
  .filter(f => f.endsWith('.js') && f !== 'manifest.js' && !listed.has(f) && !excused[f]);
if (orphans.length) {
  for (const o of orphans) console.log('  ORPHAN lec/' + o + ' is in no manifest entry, so no gate and no screen sees it');
  console.error('gate_shape: ' + orphans.length + ' lecture file(s) outside the manifest - list it in the ' +
                'manifest or record it with a reason in tools/out_of_tree.json');
  process.exit(1);
}
const excusedNow = Object.keys(excused).filter(f => listed.has(f));
if (excusedNow.length) console.log('  now in the manifest, remove from out_of_tree.json: ' + excusedNow.join(' '));

const stale = Object.keys(baseline).filter(id => !found[id]);
console.log('gate_shape: reference ' + path.basename(REF) + ', ' + man.lectures.length +
            ' lecture(s), ' + Object.keys(found).length + ' with a recorded deviation, ' +
            fresh.length + ' new');
if (stale.length) console.log('  fixed since the baseline (run --update to shrink it): ' + stale.join(' '));
if (fresh.length) {
  for (const f of fresh) console.log('  NEW ' + f);
  console.error('gate_shape: ' + fresh.length + ' new shape deviation(s) - a new lecture must match ' +
                path.basename(REF) + ' and fill every tab');
  process.exit(1);
}
console.log('GATE PASS: no lecture departs from the reference shape beyond the recorded backlog');
