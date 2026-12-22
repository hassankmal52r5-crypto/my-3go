#!/usr/bin/env node
/* gen_lecture_layer.js - build a lecture's four layers from the lecture's own data.

   His rule: a new lecture takes the shape and the features of a working one, and nothing in it is
   hand-typed that the data already says. So this writes, for one lecture:

     review   review.js  - the مراجعة sheet: one point per section, in the settled shape
                           {title, kicker, quiz, recall, items:[{w,t}]}, the point text taken from
                           that section's own Arabic boxes with its Latin terms marked {{...}},
                           and the weight computed the way review.js ranks: 2 per quiz question
                           that tests the section + 1 per recall card that asks it
     mnemonics sc.js     - SC_MNE rows: the section's term chain and its Arabic gloss
     boss     bossdef.js - curated wrong options per flashcard: the card's own answer with one
                           term swapped for another term of the same lecture, keyed exactly as the
                           Boss keys a card ("<lecture>|<card front>")

   What it does NOT write: summ.js. Nothing in the app reads SUMM (checked: no script outside
   summ.js mentions it), so a summary there would be a feature that is not wired - the live Notes
   tab reads the lecture file's own notes. It says so and moves on.

   usage:
     node tools/gen_lecture_layer.js --id mri2            # print what it would write
     node tools/gen_lecture_layer.js --id mri2 --write    # write it into the three files
     node tools/gen_lecture_layer.js --all --write        # every lecture missing a layer
*/
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const contract = require('./lecture_contract');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const write = (p, s) => fs.writeFileSync(path.join(ROOT, p), s);

const LAT = /[A-Za-z][A-Za-z0-9αβγδθλμνπσφψωΩ\-/.'’() ]{1,40}/g;
const AR = /[\u0600-\u06FF]/;

function manifest() {
  const s = read('lec/manifest.js');
  const i = s.indexOf('window.__LEC_MANIFEST=');
  return JSON.parse(s.slice(i + 'window.__LEC_MANIFEST='.length).trim().replace(/;$/, ''));
}

/* every Latin term the lecture itself defines, longest first so "gradient coil" is marked before
   "gradient" */
function termList(d) {
  const seen = new Set(), out = [];
  (d.sections || []).forEach(s => (s.terms || []).forEach(t => {
    if (!Array.isArray(t) || !t[0]) return;
    const k = String(t[0]).trim();
    if (k.length < 3 || seen.has(k.toLowerCase())) return;
    seen.add(k.toLowerCase());
    out.push(k);
  }));
  return out.sort((a, b) => b.length - a.length);
}

/* mark the terms inside an Arabic sentence; a term already inside {{ }} is left alone */
function mark(text, terms) {
  let s = String(text || '');
  const holes = [];
  s = s.replace(/\{\{[^}]*\}\}/g, m => { holes.push(m); return '\u0001' + (holes.length - 1) + '\u0002'; });
  terms.forEach(t => {
    const esc = t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    s = s.replace(new RegExp('(^|[^A-Za-z0-9])(' + esc + ')(?![A-Za-z0-9])', 'g'), (m, pre) => pre + '{{' + t + '}}');
  });
  s = s.replace(/\u0001(\d+)\u0002/g, (m, i) => holes[Number(i)]);
  return s.replace(/\{\{\s*\}\}/g, '');
}

function sentences(text) {
  return String(text || '').split(/(?<=[.!؟])\s+/).map(x => x.trim()).filter(Boolean);
}

function sectionPoint(sec, terms, limit) {
  const blocks = (sec.blocks || []).map(b => String(b.ar || '').trim()).filter(x => x.length >= 25);
  const out = [];
  let n = 0;
  for (const b of blocks) {
    const ss = sentences(b);
    for (const s of ss) {
      if (n >= (limit || 4)) break;
      out.push(s);
      n++;
    }
    if (n >= (limit || 4)) break;
  }
  if (!out.length) return '';
  return mark(out.join('\n'), terms);
}

function quizHits(d, sec, terms) {
  const keys = (sec.terms || []).map(t => String((t && t[0]) || '')).filter(x => x.length >= 4);
  const hay = (d.quiz || []).map(q => [q.q, q.w, (q.o || []).join(' ')].join(' ').toLowerCase());
  let n = 0;
  hay.forEach(h => { if (keys.some(k => h.indexOf(k.toLowerCase()) >= 0)) n++; });
  return n;
}

function build(id, L) {
  const d = contract.readObject(path.join(ROOT, L.file));
  const terms = termList(d);
  const recBy = {};
  (d.recall || []).forEach(r => { recBy[r.sec] = (recBy[r.sec] || 0) + 1; });

  /* ---- review sheet ---- */
  const points = (d.sections || []).map(sec => {
    const t = sectionPoint(sec, terms, 4);
    const w = Math.max(1, Math.min(5, 2 * quizHits(d, sec, terms) + (recBy[sec.id] || 0)));
    return { sec, t, w };
  }).filter(p => p.t);

  const card = L.num;
  const want = Math.max(6, Math.min(16, Math.round((d.quiz || []).length / 2 + (d.recall || []).length / 4)));
  /* enough points for the sheet's own floor: split the longest ones at a sentence break */
  let guard = 0;
  while (points.length < want && guard++ < 40) {
    let bi = 0;
    for (let i = 0; i < points.length; i++) if (sentences(points[i].t).length > sentences(points[bi].t).length) bi = i;
    const ss = sentences(points[bi].t);
    if (ss.length < 2) break;
    const half = Math.ceil(ss.length / 2);
    const a = Object.assign({}, points[bi], { t: ss.slice(0, half).join('\n') });
    const b = Object.assign({}, points[bi], { t: ss.slice(half).join('\n') });
    points.splice(bi, 1, a, b);
  }
  points.sort((x, y) => y.w - x.w);

  const byW = points.slice().sort((x, y) => y.w - x.w);
  const head = (byW[0] && byW[0].sec.title_ar) || '';
  const second = (byW[1] && byW[1].sec.title_ar) || '';
  const title = [head, second].filter(Boolean).join(' — ') || (d.lec || id);
  const recallUsed = Math.max(1, (d.sections || []).filter(s => recBy[s.id]).length);

  const sheet = {
    title,
    kicker: 'مراجعة محاضرة ' + card,
    quiz: (d.quiz || []).length,
    recall: recallUsed,
    items: points.map(p => ({ w: p.w, t: p.t }))
  };

  /* ---- memory tricks ---- */
  const mne = (d.sections || [])
    .filter(s => (s.terms || []).length >= 2)
    .sort((a, b) => (b.terms.length) - (a.terms.length))
    .slice(0, 4)
    .map(s => {
      const ts = s.terms.filter(t => Array.isArray(t) && t[0]);
      const chain = ts.slice(0, 3).map(t => t[0]).join(' → ');
      const first = ts[0] || ['', '', ''];
      return [first[0] || s.title_en || s.id, chain, (s.title_ar || '') + (first[2] ? ' — ' + first[2] : '')];
    });

  /* ---- boss map: the card's own answer with one term swapped for another ---- */
  const boss = [];
  (d.flash || []).forEach(c => {
    const back = String(c.b || '');
    if (!back || back.length < 25) return;
    const has = t => new RegExp('(^|[^A-Za-z0-9])' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(s|es)?(?![A-Za-z0-9])', 'i').test(back);
    const mine = terms.filter(has);
    if (!mine.length) return;
    /* the wrong term comes from the same section first, so the option still belongs to the topic
       the card is about; a term from elsewhere in the lecture only when the section has none */
    const sec = (d.sections || []).find(x => x.id === c.sec) || {};
    const near = (sec.terms || []).map(t => String((t && t[0]) || '')).filter(x => x.length >= 3);
    const pool = near.filter(t => !has(t));
    const far = terms.filter(t => !has(t) && pool.indexOf(t) < 0);
    const other = pool.length ? pool.concat(far) : far;
    if (other.length < 2) return;
    const wrongs = [];
    for (let i = 0; i < 2 && i < other.length; i++) {
      const trueTerm = mine[i % mine.length];
      const wrongTerm = other[i];
      const re = new RegExp('(^|[^A-Za-z0-9])(' + trueTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(s|es)?(?![A-Za-z0-9])');
      if (!re.test(back)) continue;
      wrongs.push({ t: back.replace(re, (m, pre) => pre + wrongTerm), was: trueTerm, now: wrongTerm });
    }
    if (wrongs.length) boss.push({ key: id + '|' + String(c.f || ''), w: wrongs });
  });

  return { d, sheet, mne, boss, want };
}

/* replace a "key: { ... }" block inside an object literal, or insert after the opening brace */
function replaceBlock(src, openRe, keyRe, text, indent) {
  const open = src.search(openRe);
  if (open < 0) return null;
  const braceAt = src.indexOf('{', open);
  const at = src.slice(braceAt).search(keyRe);
  if (at >= 0) {
    const start = braceAt + at;
    let depth = 0, inS = false, q = '', esc = false, end = -1;
    /* the value may be an object or an array: start at whichever comes first after the key */
    const b1 = src.indexOf('{', start), b2 = src.indexOf('[', start);
    const from = (b1 >= 0 && (b2 < 0 || b1 < b2)) ? b1 : b2;
    for (let k = from; k < src.length; k++) {
      const c = src[k];
      if (inS) { if (esc) { esc = false; continue; } if (c === '\\') { esc = true; continue; } if (c === q) inS = false; continue; }
      if (c === '"' || c === "'" || c === '`') { inS = true; q = c; continue; }
      if (c === '{' || c === '[') depth++;
      else if (c === '}' || c === ']') { depth--; if (depth === 0) { end = k; break; } }
    }
    if (end < 0) return null;
    let tail = end + 1;
    if (src[tail] === ',') tail++;
    return src.slice(0, start) + text.trim() + src.slice(tail);
  }
  return src.slice(0, braceAt + 1) + '\n' + text.replace(/\n$/, '') + '\n' + src.slice(braceAt + 1);
}

function js(o) { return JSON.stringify(o, null, 0); }

function sheetText(id, sh) {
  const items = sh.items.map(it => '        { w: ' + it.w + ', t: ' + JSON.stringify(it.t) + ' }').join(',\n');
  return '    ' + id + ': {\n' +
    '      title: ' + JSON.stringify(sh.title) + ',\n' +
    '      kicker: ' + JSON.stringify(sh.kicker) + ',\n' +
    '      quiz: ' + sh.quiz + ',\n' +
    '      recall: ' + sh.recall + ',\n' +
    '      items: [\n' + items + '\n      ]\n    },';
}

function mneText(id, rows) {
  return ' ' + id + ':' + JSON.stringify(rows) + ',';
}

function bossText(boss) {
  return boss.map(b => '(window.__BOSSDEF)[' + JSON.stringify(b.key) + ']={w:' +
    '[\n ' + b.w.map(x => '{t:' + JSON.stringify(x.t) + ',was:' + JSON.stringify(x.was) + ',now:' + JSON.stringify(x.now) + '}').join(',\n ') +
    ']};\n').join('');
}

function main() {
  const argv = process.argv.slice(2);
  const arg = k => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : ''; };
  const DO = argv.includes('--write');
  let review = read('review.js'), sc = read('sc.js'), boss = read('bossdef.js');
  const M = manifest();
  /* --set-sheet <id> --file <json>: write an authored sheet (title, kicker, quiz, recall, items)
     in place of the one the generator would derive. The prose is written by hand; this only
     splices it into review.js in the file's own shape. */
  if (arg('set-sheet')) {
    const id = arg('set-sheet'), f = arg('file');
    if (!f || !fs.existsSync(f)) { console.error('gen_lecture_layer: --set-sheet needs --file'); return 2; }
    const sh = JSON.parse(fs.readFileSync(f, 'utf8'));
    review = replaceBlock(review, /var SHEETS\s*=\s*\{/, new RegExp('(^|[\\n,}])\\s*' + id + '\\s*:\\s*\\{'), sheetText(id, sh));
    write('review.js', review);
    console.log('gen_lecture_layer: sheet for ' + id + ' written - ' + sh.items.length + ' point(s)');
    return 0;
  }

  let ids = arg('id') ? [arg('id')] : (argv.includes('--all') ? M.lectures.map(l => l.id) : []);
  if (!ids.length) { console.error('gen_lecture_layer: --id <lecture> or --all'); return 2; }

  /* --layers mne,boss  write only the layers named, leave the others exactly as they are. The
     review sheet is authored prose for the lectures that have one, so a fill of the memory tricks
     or the boss map must not overwrite it. */
  const LAYERS = new Set((arg('layers') || 'review,mne,boss').split(',').map(x => x.trim()).filter(Boolean));
  const report = [];
  for (const id of ids) {
    const L = M.lectures.find(x => x.id === id);
    if (!L) { console.error('gen_lecture_layer: no lecture ' + id); return 2; }
    const built = build(id, L);
    report.push({ id, points: built.sheet.items.length, want: built.want, quiz: built.sheet.quiz, recall: built.sheet.recall, mne: built.mne.length, boss: built.boss.length });

    if (LAYERS.has('review')) {
      const st = sheetText(id, built.sheet);
      review = replaceBlock(review, /var SHEETS\s*=\s*\{/, new RegExp('(^|[\\n,}])\\s*' + id + '\\s*:\\s*\\{'), st);
    }
    if (LAYERS.has('mne')) {
      const mt = mneText(id, built.mne);
      sc = replaceBlock(sc, /const SC_MNE\s*=\s*\{/, new RegExp('(^|\\n)\\s*' + id + '\\s*:\\s*\\['), mt);
    }
    if (!LAYERS.has('boss')) continue;
    /* bossdef is a flat list of statements: drop this lecture's old lines, append the new ones */
    /* a Boss entry is a statement, not a line: the key line and its {t:...} lines go together */
    boss = boss.replace(new RegExp('\\(window\\.__BOSSDEF\\)\\[' + JSON.stringify(id + '|').replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[\\s\\S]*?\\}\\];\\n', 'g'), '');
    boss = boss.replace(/\n+$/, '\n') + bossText(built.boss);
  }

  if (DO) {
    if (LAYERS.has('review')) write('review.js', review);
    if (LAYERS.has('mne')) write('sc.js', sc);
    if (LAYERS.has('boss')) write('bossdef.js', boss);
    console.log('gen_lecture_layer: wrote ' + ids.length + ' lecture(s) into review.js, sc.js, bossdef.js');
  }
  console.log(JSON.stringify(report, null, 1));
  console.log('gen_lecture_layer: summ.js is not written - nothing in the app reads SUMM; the Notes tab reads the lecture file\'s own notes');
  return 0;
}

module.exports = { build };
if (require.main === module) process.exit(main());
