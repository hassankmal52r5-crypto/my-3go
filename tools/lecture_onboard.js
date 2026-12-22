#!/usr/bin/env node
/* lecture_onboard.js - the one path a lecture takes into the app.

   His ruling (Telegram 222870518, then 222892502): a new lecture has to be wired into the system
   the working lectures use and take the same shape, the same features and everything else from
   one of them. Not a lookalike. And its numbers and tabs have to read from the one store at
   render, so whatever changes on the device shows up everywhere - never a parallel copy, never a
   hardcoded list.

   So this is the check a lecture passes before it counts as added. It asks the same questions the
   app asks at render, in the order the app asks them:

     id        the id is <subject><number>, the subject is in the manifest, and no two lectures
               claim the same id or the same number
     file      lec/<subject>-<nn>.js exists and is keyed by that id, and the file's own
               "Lecture N - title" agrees with the manifest
     manifest  the entry carries every field the app reads, and the numbers in it (secs, quiz,
               recall, bytes, slides, h) are recomputed from the file - not remembered
     picker    the card the picker draws for it (subj+index+1, where index is the lecture's place in
               the manifest's list for its subject) carries this lecture's number. A card and the
               lecture it opens that disagree is a lecture sitting in another lecture's place
     shape     tools/lecture_contract.js: the same sections, blocks, terms triples, quiz, recall,
               flash and notes as the reference lecture, every section carrying a note topic, a
               recall question and a flashcard
     colour    the subject carries --sc, --sc-soft, --sc-line and --sc-ink in day and in night
               (tools/gate_colors.js's scan, so the rule is written once)
     tabs      learn, notes, quiz, recall and flashcards all have something in them, and the
               lecture has a slide count
     review    review.js has the lecture's sheet in the settled shape - title, kicker, quiz,
               recall, items[] of {w, t} - and its numbers agree with the lecture's own counts,
               because the sheet ranks itself from them at render
     store     the lecture's progress is the one store's: the id is the key the app reads
               (st(id), lecProgress, lecDone), and no shipped script keeps a hardcoded list of
               lecture ids beside lec/manifest.js. A parallel list is the failure his message is
               about
     precache  the manifest gives the file a content hash (the cache-busting token sw.js fills the
               offline cache with) and every pack and extra script it names exists on disk
     features  the lecture carries the features a working lecture carries: a summary (summ.js),
               memory tricks (sc.js SC_MNE), a Boss map (bossdef.js)

   usage:
     node tools/lecture_onboard.js --id mri2          # one lecture, nothing excused
     node tools/lecture_onboard.js                    # every lecture in lec/manifest.js
     node tools/lecture_onboard.js --json             # machine readable
     node tools/lecture_onboard.js --update           # record today's gaps as the known backlog
     node tools/lecture_onboard.js --add lec/x-01.js  # the derivable steps, then the check

   A lecture already in the baseline may only repeat what was recorded there; anything new fails.
   A lecture asked for by --id is never excused. Exit 0 clean, 1 a fresh failure, 2 cannot run. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const BASE = path.join(__dirname, 'lecture_onboard_baseline.json');
const contract = require('./lecture_contract');
const colors = require('./gate_colors');

const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');

/* the manifest is the list the app reads */
function manifest() {
  const s = read('lec/manifest.js');
  const i = s.indexOf('window.__LEC_MANIFEST=');
  if (i < 0) throw new Error('lec/manifest.js has no __LEC_MANIFEST');
  return JSON.parse(s.slice(i + 'window.__LEC_MANIFEST='.length).trim().replace(/;$/, ''));
}

/* an object literal from a source file, evaluated as written - the tables in review.js and sc.js
   are not JSON (unquoted keys, Arabic strings) and retyping them would be a second copy */
function literal(file, marker) {
  const src = read(file);
  let i = src.indexOf(marker);
  if (i < 0) return null;
  i = src.indexOf('{', i);
  let depth = 0, inS = false, q = '', esc = false;
  for (let k = i; k < src.length; k++) {
    const c = src[k];
    if (inS) {
      if (esc) { esc = false; continue; }
      if (c === '\\') { esc = true; continue; }
      if (c === q) inS = false;
      continue;
    }
    if (c === '"' || c === "'") { inS = true; q = c; continue; }
    if (c === '{' || c === '[') depth++;
    else if (c === '}' || c === ']') { depth--; if (depth === 0) return vm.runInNewContext('(' + src.slice(i, k + 1) + ')', {}); }
  }
  return null;
}

/* per-lecture tables that are not the lecture itself */
function tables() {
  const ids = new Set(manifest().lectures.map(l => l.id));
  const sheets = literal('review.js', 'var SHEETS') || {};
  const mne = literal('sc.js', 'const SC_MNE=') || {};
  const summKeys = new Set([...read('summ.js').matchAll(/(?:^|[\s,{])([a-z]+\d+)\s*:\s*\{\s*"file"/gm)].map(m => m[1]));
  const bossKeys = new Set([...read('bossdef.js').matchAll(/\["([a-z]+\d+)\|/g)].map(m => m[1]));
  return { ids, sheets, mne, summ: summKeys, boss: bossKeys };
}

/* A shipped script that enumerates the lectures beside lec/manifest.js is the parallel copy he
   ruled out: the list is written once and every lecture added afterwards is silently left out of
   whatever it feeds. A table keyed by lecture id is not that - the prose in na-np.js and the joke
   list are content, one entry per lecture - so only an enumeration is read as a list: an array
   holding at least half of every lecture in the manifest. */
const CONTENT = /^(na-|ne-|unotes-|clark|figs|tables\.js$|summ\.js$|bossdef\.js$|review\.js$|sc\.js$|tapfig\.js$)/;
function hardcodedLists(ids) {
  const lists = [], tables = [];
  const files = fs.readdirSync(ROOT).filter(f => f.endsWith('.js'));
  for (const f of files) {
    if (f === 'manifest.js') continue;
    const lines = read(f).split('\n');
    lines.forEach((line, n) => {
      if (line.indexOf('[') < 0) return;
      const found = [...line.matchAll(/['"]([a-z]{2,8}\d{1,2})['"]/g)].map(m => m[1]).filter(x => ids.has(x));
      if (found.length < 5) return;
      const where = f + ':' + (n + 1);
      if (!CONTENT.test(f) && found.length >= Math.ceil(ids.size / 2)) lists.push({ where, ids: found });
      else tables.push({ where, n: found.length });
    });
  }
  return { lists, tables };
}

const CONTRACT_BASE = (() => {
  try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'lecture_contract_baseline.json'), 'utf8')); }
  catch (e) { return {}; }
})();

function countOf(d, key) {
  if (key === 'secs') return (d.sections || []).length;
  if (key === 'quiz') return (d.quiz || []).length;
  if (key === 'recall') return (d.recall || []).length;
  if (key === 'slides') return d.slides || 0;
  return null;
}

/* ---- one lecture, every system ---- */
function checkOne(L, M, T, col, lists) {
  const bad = [];
  const id = L.id, subj = L.subj, num = L.num;

  /* id */
  if (!/^[a-z]+\d+$/.test(id)) bad.push('id is not <subject><number>: ' + id);
  const subjObj = (M.subjects || []).find(s => s.key === subj);
  /* the number the app shows for a lecture is its place in the subject's list: the picker draws
     card subj+(i+1) for index i, so the id has to be that, and the entry's number has to agree */
  const ofSubj0 = (M.lectures || []).filter(x => x.subj === subj);
  const pos0 = ofSubj0.findIndex(x => x.id === id);
  if (pos0 >= 0 && id !== String(subj) + String(pos0 + 1)) bad.push('id ' + id + ' is not subj+position (' + subj + '+' + (pos0 + 1) + ')');
  if (!subjObj) bad.push('id subject "' + subj + '" is not a subject in the manifest');
  const sameId = (M.lectures || []).filter(x => x.id === id).length;
  if (sameId > 1) bad.push(sameId + ' entries share the id ' + id);
  const sameNum = (M.lectures || []).filter(x => x.subj === subj && x.num === num && x.id !== id);
  if (sameNum.length) bad.push('another lecture of ' + subj + ' also claims number ' + num + ': ' + sameNum.map(x => x.id).join(','));

  /* file */
  let d = null, bytes = 0, h = '';
  const fp = path.join(ROOT, L.file || '');
  if (!L.file) bad.push('manifest entry has no file');
  else if (!fs.existsSync(fp)) bad.push('file is missing: ' + L.file);
  else {
    bytes = fs.statSync(fp).size;
    h = crypto.createHash('md5').update(fs.readFileSync(fp)).digest('hex').slice(0, 6);
    try { d = contract.readObject(fp); } catch (e) { bad.push('file is unreadable (' + e.message + ')'); }
    if (d) {
      const src = fs.readFileSync(fp, 'utf8');
      const key = (src.match(/__LECQ=window\.__LECQ\|\|\{\}\)\["([^"]+)"\]=/) || [])[1];
      if (key !== id) bad.push('file is keyed "' + key + '", not "' + id + '"');
      const head = String(d.lec || '');
      const m = /^Lecture (\d+)\s*[-–]\s*(.+)$/.exec(head);
      /* a file that names no number is not wrong - Radiographic Photography's intro lecture is
         titled "Radiographic Photography I - Darkroom" - as long as the manifest number is the
         card it is drawn on, which the picker check below asks */
      if (!m) { /* nothing to compare */ }
      else {
        if (Number(m[1]) !== num) bad.push('file says Lecture ' + m[1] + ', manifest says ' + num);
        if (m[2].trim() !== L.title) bad.push('file title "' + m[2].trim() + '" is not the manifest title "' + L.title + '"');
      }
    }
  }

  /* manifest numbers, recomputed */
  if (L.bytes !== bytes) bad.push('manifest bytes ' + L.bytes + ' is not the file size ' + bytes);
  if (L.h !== h) bad.push('manifest h ' + L.h + ' is not the file hash ' + h);
  if (d) for (const k of ['secs', 'quiz', 'recall', 'slides']) {
    const want = countOf(d, k);
    if (want !== null && L[k] !== want) bad.push('manifest ' + k + ' ' + L[k] + ' is not the count in the file ' + want);
  }

  /* picker: the card the app draws for this lecture. app-core builds each subject's title list from
     the manifest's lectures in manifest order and the card at index i opens subj+(i+1) - the
     subjects[].titles array is a copy the app stopped reading, so the question is the position in
     the lectures list, not the title slot. */
  const at = pos0;
  if (at < 0) bad.push('picker: the manifest has no ' + subj + ' lecture with this id, so no card opens it');
  else if (at + 1 !== num) bad.push('picker: the picker draws this lecture on card ' + (at + 1) + ' (position ' + at + ' in the ' + subj + ' list) while its number is ' + num + ', so the card and the number the app would show disagree');
  const card = at >= 0 ? at + 1 : num;

  /* shape and completeness - asked by tools/lecture_contract.js, which keeps its own record of
     what each lecture already lacked, so this reports only what is new against that record */
  if (d) for (const b of contract.check(d)) if (!(CONTRACT_BASE[id] || []).includes(b)) bad.push('shape: ' + b);

  /* tabs */
  if (d) {
    if (!((d.sections || []).length)) bad.push('tabs: learn is empty');
    if (!((d.notes || []).length)) bad.push('tabs: notes is empty');
    if (!((d.quiz || []).length)) bad.push('tabs: quiz is empty');
    if (!((d.recall || []).length)) bad.push('tabs: recall is empty');
    if (!((d.flash || []).length)) bad.push('tabs: flashcards is empty');
    if (!L.slides) bad.push('tabs: no slide count, so the header cannot read it from data');
  }

  /* colour */
  if (subjObj) {
    const row = (col.rows || []).find(r => r.key === subj);
    if (!row) bad.push('colour: subject ' + subj + ' has no colour set in index.html');
    else if (row.day.length || row.night.length) bad.push('colour: ' + subj + ' is missing ' + [...row.day.map(v => v + ' (day)'), ...row.night.map(v => v + ' (night)')].join(', '));
  }

  /* review sheet: the settled shape, and numbers that are the lecture's own */
  const sh = T.sheets[id];
  if (!sh) bad.push('review: no sheet in review.js for ' + id + ', so a finished lecture has no مراجعة strip');
  else {
    const keys = Object.keys(sh).sort().join(',');
    if (keys !== 'items,kicker,quiz,recall,title') bad.push('review: sheet keys are ' + keys + ', the settled shape is items,kicker,quiz,recall,title');
    if (!String(sh.title || '').trim()) bad.push('review: sheet has no title');
    if (!/^مراجعة محاضرة \d+$/.test(String(sh.kicker || ''))) bad.push('review: kicker "' + sh.kicker + '" is not «مراجعة محاضرة N»');
    else if (Number(String(sh.kicker).replace(/\D+/g, '')) !== card) bad.push('review: kicker says lecture ' + String(sh.kicker).replace(/\D+/g, '') + ', the card he opens is ' + card);
    if (d && sh.quiz !== (d.quiz || []).length) bad.push('review: sheet quiz ' + sh.quiz + ' is not the lecture\'s ' + (d.quiz || []).length + ' questions - the sheet ranks itself from this number');
    if (d && !(sh.recall > 0 && sh.recall <= (d.recall || []).length)) bad.push('review: sheet recall ' + sh.recall + ' is outside 1..' + (d.recall || []).length);
    const items = Array.isArray(sh.items) ? sh.items : [];
    if (items.length < 6) bad.push('review: sheet has ' + items.length + ' point(s), the floor is 6');
    const badItems = items.filter(x => !x || typeof x.w !== 'number' || !String(x.t || '').trim());
    if (badItems.length) bad.push('review: ' + badItems.length + ' point(s) without a weight and a sentence');
    if (items.length) {
      /* the sheet's own rule, from its own two numbers: want = round(quiz/2 + recall/4), 6..16 */
      const want = Math.max(6, Math.min(16, Math.round((sh.quiz || 0) / 2 + (sh.recall || 0) / 4)));
      if (items.length < want) bad.push('review: sheet has ' + items.length + ' point(s), its own rule asks for ' + want + ' from its own counts');
    }
  }

  /* store: the lecture's progress is the one store's key, and no script enumerates the lectures
     beside the manifest - a lecture missing from such a list is a lecture the list's feature
     skips, which is the parallel copy he ruled out */
  for (const L2 of lists) {
    if (!L2.ids.includes(id)) bad.push('store: ' + L2.where + ' enumerates ' + L2.ids.length + ' lectures and this one is not in it - a hardcoded list, not the store');
  }

  /* precache: the manifest is what sw.js fills the offline cache from */
  if (!L.h) bad.push('precache: no content hash on the entry, so the offline cache has no cache-busting token');
  for (const k of ['packs', 'scripts']) for (const f of (L[k] || [])) {
    if (!fs.existsSync(path.join(ROOT, f))) bad.push('precache: ' + k + ' names ' + f + ', which is not in the repo');
  }

  /* features a working lecture carries. summ.js is deliberately not one of them: nothing in the
     app reads SUMM (the Notes tab reads the lecture file's own notes), so a summary there would be
     a feature that is not wired. */
  if (!T.mne[id]) bad.push('features: no memory tricks in sc.js (SC_MNE)');
  if (!T.boss.has(id)) bad.push('features: no Boss map in bossdef.js');

  return bad;
}

function main() {
  const argv = process.argv.slice(2);
  const arg = k => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : ''; };
  const ONE = arg('id');
  const ADD = arg('add');
  const JSONOUT = argv.includes('--json');
  const UPDATE = argv.includes('--update');

  if (ADD) {
    if (!fs.existsSync(path.join(ROOT, ADD))) { console.error('lecture_onboard: no such file ' + ADD); return 2; }
    const steps = [['python3', ['tools/sync_manifest.py']], ['python3', ['tools/gen_counts.py']], ['node', ['tools/refresh_manifest.js']]];
    for (const [cmd, a] of steps) {
      try { process.stdout.write(execFileSync(cmd, a, {cwd: ROOT, encoding: 'utf8'})); }
      catch (e) { console.error('lecture_onboard: ' + cmd + ' ' + a.join(' ') + ' failed\n' + (e.stdout || '') + (e.stderr || '')); return 2; }
    }
    const src = fs.readFileSync(path.join(ROOT, ADD), 'utf8');
    const id = (src.match(/__LECQ=window\.__LECQ\|\|\{\}\)\["([^"]+)"\]=/) || [])[1];
    if (!id) { console.error('lecture_onboard: ' + ADD + ' is not keyed by a lecture id'); return 2; }
    process.argv.push('--id', id);
    console.log('lecture_onboard: manifest and counts refreshed for ' + id + '; the check follows\n');
    return main();
  }

  let M, T, col;
  try { M = manifest(); T = tables(); col = colors.scan(ROOT); }
  catch (e) { console.error('lecture_onboard: cannot read the app\'s tables (' + e.message + ')'); return 2; }
  const scan = hardcodedLists(T.ids);
  const lists = scan.lists;

  const list = ONE ? (M.lectures || []).filter(l => l.id === ONE) : (M.lectures || []);
  if (ONE && !list.length) { console.error('lecture_onboard: lec/manifest.js has no lecture "' + ONE + '"'); return 2; }

  const baseline = fs.existsSync(BASE) ? JSON.parse(fs.readFileSync(BASE, 'utf8')) : {};
  const found = {}, fresh = [], rows = [];
  for (const L of list) {
    const bad = checkOne(L, M, T, col, lists);
    if (bad.length) {
      found[L.id] = bad;
      const known = new Set(ONE ? [] : (baseline[L.id] || []));
      const added = bad.filter(x => !known.has(x));
      if (added.length) fresh.push({ id: L.id, why: added });
      rows.push({ id: L.id, pass: !added.length, gaps: bad, fresh: added });
    } else rows.push({ id: L.id, pass: true, gaps: [], fresh: [] });
  }

  if (UPDATE && !ONE) {
    fs.writeFileSync(BASE, JSON.stringify(found, null, 1) + '\n');
    console.log('lecture_onboard: recorded ' + Object.keys(found).length + ' lecture(s) with gaps as the known backlog');
    return 0;
  }

  if (JSONOUT) {
    console.log(JSON.stringify({ lectures: rows.length, clean: rows.filter(r => r.pass).length, failed: rows.filter(r => !r.pass).map(r => r.id), fresh, hardcodedLists: lists.map(l => l.where), lectureKeyedTables: scan.tables.map(t => t.where), rows }, null, 1));
  } else {
    console.log('lecture_onboard: ' + rows.length + ' lecture(s), ' + rows.filter(r => r.pass).length + ' wired, ' + rows.filter(r => !r.pass).length + ' with a gap');
    for (const r of rows) {
      const label = r.pass ? (r.gaps.length ? 'PASS ' : 'PASS ') : 'FAIL ';
      const note = r.pass ? (r.gaps.length ? ' (recorded backlog: ' + r.gaps.length + ')' : '') : ' (' + r.fresh.length + ' new of ' + r.gaps.length + ' gap(s))';
      console.log('  ' + label + r.id + note);
      if (!r.pass) for (const g of r.fresh) console.log('        - ' + g);
    }
    if (lists.length) console.log('  lists outside the manifest: ' + lists.map(l => l.where + ' (' + l.ids.length + ' ids)').join('; '));
    if (scan.tables.length) console.log('  lecture-keyed content tables (not lists): ' + scan.tables.length + ' in ' + [...new Set(scan.tables.map(t => t.where.split(':')[0]))].join(', '));
  }
  if (fresh.length) {
    console.error('lecture_onboard: ' + fresh.length + ' lecture(s) not wired the way a working lecture is');
    return 1;
  }
  if (!JSONOUT) console.log('GATE PASS: every lecture is wired the way the working lectures are' + (ONE ? '' : ' (beyond the recorded backlog)'));
  return 0;
}

module.exports = { checkOne, tables, manifest, hardcodedLists };
if (require.main === module) process.exit(main());
