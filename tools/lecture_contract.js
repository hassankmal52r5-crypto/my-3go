#!/usr/bin/env node
/* lecture_contract.js - one lecture file, measured against a known-good one.

   His ruling: sync is the most important thing, and everything moves together, including anything
   added new. So a lecture file has to be the same shape and the same completeness as a lecture that
   already works before it can enter the tree. This is that check.

   The reference is lec/np-01.js, read from the file itself, so the contract cannot drift from the
   app by hand.

     shape      a field the reference has is missing, at the top level or in a section, a block, a
                quiz item, a flashcard, a recall card or a note
     terms      a section's terms are [term, English, Arabic] triples, all three non-empty, the
                Arabic actually Arabic
     complete   every section carries a note topic, a recall question and a flashcard, attached to
                that section by its own id; a card attached to no section is not coverage
     tab        learn / notes / quiz / recall / flashcards has something in it
     boss       the quiz has an item the boss can build a question from

   usage:
     node tools/lecture_contract.js                    # every lecture in lec/manifest.js
     node tools/lecture_contract.js --file lec/x.js    # one file, nothing excused
     node tools/lecture_contract.js --json             # machine readable
     node tools/lecture_contract.js --update           # record today's gaps as the known backlog

   A lecture already in the baseline may only repeat what was recorded there; anything new fails.
   A lecture checked with --file is never excused. Exit 0 clean, 1 a fresh failure, 2 cannot run. */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const REF = path.join(ROOT, 'lec', 'np-01.js');
const BASE = path.join(__dirname, 'lecture_contract_baseline.json');
const AR = /[\u0600-\u06FF]/;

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

/* Every card that names a section has to name one that exists: a card carrying a stale id is a card
   the section it was written for does not get. */
function check(d) {
  const out = [];
  const miss = (label, want, have) => {
    const m = want.filter(k => !have.includes(k));
    if (m.length) out.push('shape ' + label + ' missing ' + m.join(','));
  };
  miss('lecture', KEYS.top, Object.keys(d));
  const s0 = (d.sections || [])[0] || {};
  miss('section', KEYS.section, Object.keys(s0));
  miss('block', KEYS.block, Object.keys(((s0.blocks || [])[0]) || {}));
  miss('quiz item', KEYS.quiz, Object.keys((d.quiz || [])[0] || {}));
  miss('flashcard', KEYS.flash, Object.keys((d.flash || [])[0] || {}));
  miss('recall card', KEYS.recall, Object.keys((d.recall || [])[0] || {}));
  miss('note', KEYS.note, Object.keys((d.notes || [])[0] || {}));

  /* terms: the chip shows the term, the box shows the English and then the Arabic, so all three
     have to be there and the third one has to be Arabic */
  const badTerms = [];
  (d.sections || []).forEach(sc => {
    (sc.terms || []).forEach((t, i) => {
      const a = Array.isArray(t) ? t : null;
      const why = !a ? 'not a triple'
        : a.length !== 3 ? a.length + ' field(s)'
        : !String(a[0] || '').trim() ? 'no term'
        : !String(a[1] || '').trim() ? 'no English'
        : !String(a[2] || '').trim() ? 'no Arabic'
        : !AR.test(String(a[2])) ? 'third field is not Arabic'
        : '';
      if (why) badTerms.push((sc.id || '?') + '[' + i + '] ' + why);
    });
  });
  if (badTerms.length) out.push('terms ' + badTerms.slice(0, 4).join('; ') + (badTerms.length > 4 ? ' (+' + (badTerms.length - 4) + ')' : ''));

  /* completeness: the three things every section is supposed to carry, attached by section id */
  const ids = (d.sections || []).map(sc => String(sc.id || '')).filter(Boolean);
  const attached = (list, key) => {
    const s = new Set();
    (list || []).forEach(x => { const v = String((x && x[key]) || ''); if (v) s.add(v); });
    return s;
  };
  const notes = attached(d.notes, 'sec'), recs = attached(d.recall, 'sec'), fls = attached(d.flash, 'sec');
  const noNote = ids.filter(id => !notes.has(id));
  const noRec = ids.filter(id => !recs.has(id));
  const noFlash = ids.filter(id => !fls.has(id));
  if (noNote.length) out.push('complete no note topic for ' + noNote.length + '/' + ids.length + ' section(s): ' + noNote.slice(0, 4).join(' '));
  if (noRec.length) out.push('complete no recall question for ' + noRec.length + '/' + ids.length + ' section(s): ' + noRec.slice(0, 4).join(' '));
  if (noFlash.length) out.push('complete no flashcard for ' + noFlash.length + '/' + ids.length + ' section(s): ' + noFlash.slice(0, 4).join(' '));
  const orphans = [];
  (d.notes || []).forEach(x => { const v = String(x.sec || ''); if (!v) orphans.push('note'); else if (!ids.includes(v)) orphans.push('note->' + v); });
  (d.recall || []).forEach(x => { const v = String(x.sec || ''); if (!v) orphans.push('recall'); else if (!ids.includes(v)) orphans.push('recall->' + v); });
  (d.flash || []).forEach(x => { const v = String(x.sec || ''); if (!v) orphans.push('flash'); else if (!ids.includes(v)) orphans.push('flash->' + v); });
  if (orphans.length) out.push('complete ' + orphans.length + ' card(s) attached to no section: ' + orphans.slice(0, 4).join(' '));

  for (const [name, n] of TABS) if (!n(d)) out.push('tab ' + name + ' is empty');
  const usable = (d.quiz || []).filter(q => Array.isArray(q.o) && typeof q.a === 'number').length;
  if ((d.quiz || []).length && !usable) out.push('boss has no question to build (no options/answer)');
  return out;
}

function lectures() {
  const man = readObject(path.join(ROOT, 'lec', 'manifest.js'));
  return man.lectures.map(L => ({ id: L.id, file: path.join(ROOT, L.file) }));
}

function main() {
  const argv = process.argv.slice(2);
  const arg = k => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : ''; };
  const FILE = arg('file');
  const JSONOUT = argv.includes('--json');
  const UPDATE = argv.includes('--update');
  let list;
  if (FILE) list = [{ id: path.basename(FILE).replace(/\.js$/, ''), file: path.resolve(FILE) }];
  else list = lectures();
  const baseline = fs.existsSync(BASE) ? JSON.parse(fs.readFileSync(BASE, 'utf8')) : {};
  const found = {}, fresh = [], rows = [];
  for (const L of list) {
    let d;
    try { d = readObject(L.file); }
    catch (e) { fresh.push(L.id + ': unreadable (' + e.message + ')'); rows.push({ id: L.id, pass: false, why: ['unreadable'] }); continue; }
    const bad = check(d);
    if (bad.length) {
      found[L.id] = bad;
      const known = new Set(FILE ? [] : (baseline[L.id] || []));
      const added = bad.filter(x => !known.has(x));
      if (added.length) fresh.push(L.id + ': ' + added.join('; '));
      rows.push({ id: L.id, pass: !added.length, why: bad });
    } else rows.push({ id: L.id, pass: true, why: [] });
  }
  if (UPDATE && !FILE) {
    fs.writeFileSync(BASE, JSON.stringify(found, null, 1) + '\n');
    console.log('lecture_contract: recorded ' + Object.keys(found).length + ' lecture(s) as the known backlog');
    return 0;
  }
  if (JSONOUT) {
    console.log(JSON.stringify({ reference: path.basename(REF), lectures: rows.length, clean: rows.filter(r => r.pass).length, failed: rows.filter(r => !r.pass).map(r => r.id), fresh, rows }, null, 1));
  } else {
    console.log('lecture_contract: reference ' + path.basename(REF) + ', ' + rows.length + ' lecture(s), ' +
                rows.filter(r => r.pass).length + ' pass, ' + rows.filter(r => !r.pass).length + ' fail');
    rows.forEach(r => console.log('  ' + (r.pass ? 'PASS ' : 'FAIL ') + r.id + (r.pass ? '' : ' - ' + r.why.join('; '))));
  }
  if (fresh.length) {
    if (!JSONOUT) for (const f of fresh) console.error('  NEW ' + f);
    console.error('lecture_contract: ' + fresh.length + ' lecture(s) outside the recorded backlog - a lecture must match ' + path.basename(REF) + ' in shape and completeness');
    return 1;
  }
  if (!JSONOUT) console.log('GATE PASS: every lecture matches the reference in shape and completeness' + (FILE ? '' : ' (beyond the recorded backlog)'));
  return 0;
}

module.exports = { readObject, check, lectures, REF };
if (require.main === module) process.exit(main());
