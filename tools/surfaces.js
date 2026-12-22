/* surfaces.js - what every screen that reads a lecture needs from that lecture, counted from the
   shipped files.

   His ruling (23 Dec): the manifest is the contract. A lecture that drops in has to be set up in
   every surface the app has - the review sheet, the memory tricks, the boss map, the tables, the
   figure captions, the page geometry, the subject colours in both themes - and nobody should have
   to remember any of it. So the list of surfaces lives here, once, and the counts are read from the
   files that actually draw them, never typed.

   Two callers: tools/refresh_manifest.js writes the result into lec/manifest.js (o.surfaces is the
   declaration, L.surfaces the per-lecture record), and tools/lecture_onboard.js checks a lecture
   against it. Neither keeps a list of its own. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');

/* The declaration. `need` is what a lecture must have for the surface to be set up:
     must    the surface draws something for every lecture - a zero is a broken screen
     declared the surface only exists where the lecture needs it, but the count must be true
     derived  the surface comes from the lecture's own file or its place in the manifest */
const SURFACES = {
  file:     { what: 'the lecture file the loader fetches',           src: 'manifest field',      need: 'derived' },
  packs:    { what: 'figure packs fetched for the lecture',          src: 'manifest field',      need: 'derived' },
  scripts:  { what: 'extra figure scripts fetched for it',           src: 'manifest field',      need: 'derived' },
  notes:    { what: 'the Notes tab',                                 src: 'the lecture file',    need: 'derived' },
  picker:   { what: 'the picker card and its number',                src: 'manifest order',      need: 'derived' },
  progress: { what: 'the progress store key',                        src: 'the lecture id',      need: 'derived' },
  colour:   { what: 'subject colour tokens, day and night',          src: 'index.html',          need: 'must' },
  review:   { what: 'the review sheet and its points',               src: 'review.js SHEETS',    need: 'must' },
  tricks:   { what: 'memory tricks',                                 src: 'sc.js SC_MNE',        need: 'must' },
  boss:     { what: 'boss map wrong options',                        src: 'bossdef.js',          need: 'must' },
  tables:   { what: 'typeset tables',                                src: 'tables.js TBLKEYS',   need: 'declared' },
  captions: { what: 'figure captions',                               src: 'figcaps.js',          need: 'declared' },
  pageobj:  { what: 'figure page geometry for tools/lint.js',        src: 'tools/pageobjects.json', need: 'declared' }
};

const COLOUR_TOKENS = ['--sc', '--sc-soft', '--sc-line', '--sc-ink'];

function lit(src, marker) {
  const i = src.indexOf(marker);
  if (i < 0) return null;
  const st = src.indexOf('{', i);
  let d = 0;
  for (let k = st; k < src.length; k++) {
    if (src[k] === '{') d++;
    else if (src[k] === '}') { d--; if (d === 0) return src.slice(st, k + 1); }
  }
  return null;
}
function vmLoad(file, key) {
  const sb = { console: { log() {}, error() {}, warn() {} } };
  sb.window = sb;
  sb.document = { querySelectorAll: () => [], querySelector: () => null, getElementById: () => null,
    addEventListener() {}, createElement: () => ({ style: {}, appendChild() {}, setAttribute() {} }) };
  sb.setTimeout = () => 0; sb.setInterval = () => 0; sb.addEventListener = () => {};
  vm.createContext(sb);
  try { vm.runInContext(fs.readFileSync(file, 'utf8'), sb, { filename: file }); } catch (e) { return null; }
  return sb[key] || null;
}
/* a figure key is "<lecture><nn>[n_|_]..." - bio3n_01.webp is bio3, np11_5.webp is np11 */
function lectureOfFigure(key) {
  const m = String(key).match(/^([a-z]{2,5})([0-9]{1,2})(?=[n_]|$)/);
  return m ? m[1] + m[2] : null;
}

function scan(ROOT) {
  const rd = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
  const manRaw = rd('lec/manifest.js');
  const PREFIX = 'window.__LEC_MANIFEST=';
  const M = JSON.parse(manRaw.slice(manRaw.indexOf(PREFIX) + PREFIX.length).trim().replace(/;$/, ''));
  const ids = (M.lectures || []).map(l => l.id);

  let SHEETS = {};
  try { SHEETS = vm.runInNewContext('(' + lit(rd('review.js'), 'var SHEETS =') + ')', {}); } catch (e) {}
  let MNE = {};
  try { MNE = vm.runInNewContext('(' + lit(rd('sc.js'), 'SC_MNE') + ')', {}); } catch (e) {}
  const BOSS = vmLoad(path.join(ROOT, 'bossdef.js'), '__BOSSDEF') || {};
  const TBL = vmLoad(path.join(ROOT, 'tables.js'), 'TBLKEYS') || {};
  const CAP = vmLoad(path.join(ROOT, 'figcaps.js'), '__figcaps') || {};
  let PO = {};
  try { PO = JSON.parse(rd('tools/pageobjects.json')); } catch (e) {}

  const bossBy = {};
  for (const k of Object.keys(BOSS)) { const id = String(k).split('|')[0]; bossBy[id] = (bossBy[id] || 0) + 1; }
  const tblBy = {};
  for (const k of Object.keys(TBL)) { const id = lectureOfFigure(k); if (id) tblBy[id] = (tblBy[id] || 0) + 1; }
  const capBy = {};
  const capMap = (CAP && CAP.map) || {};
  for (const k of Object.keys(capMap)) {
    const id = (capMap[k] && capMap[k].lec) || lectureOfFigure(k);
    if (id) capBy[id] = (capBy[id] || 0) + 1;
  }
  const html = rd('index.html');
  const colourOf = key => {
    const day = new RegExp('body\\[data-subj="' + key + '"\\]\\{--sc:').test(html);
    const night = new RegExp('data-theme="night"\\] body\\[data-subj="' + key + '"\\]\\{--sc:').test(html);
    const tokens = COLOUR_TOKENS.filter(t => html.indexOf(t) > -1).length;
    return day && night && tokens === COLOUR_TOKENS.length;
  };

  const rows = {};
  for (const L of (M.lectures || [])) {
    rows[L.id] = {
      file: L.file ? 1 : 0,
      packs: Array.isArray(L.packs) ? L.packs.length : 0,
      scripts: Array.isArray(L.scripts) ? L.scripts.length : 0,
      review: SHEETS[L.id] && SHEETS[L.id].items ? SHEETS[L.id].items.length : 0,
      tricks: Array.isArray(MNE[L.id]) ? MNE[L.id].length : 0,
      boss: bossBy[L.id] || 0,
      tables: tblBy[L.id] || 0,
      captions: capBy[L.id] || 0,
      pageobj: PO[L.id] ? 1 : 0,
      colour: colourOf(L.subj) ? 1 : 0
    };
  }
  const gaps = {};
  for (const s of Object.keys(SURFACES)) {
    if (SURFACES[s].need !== 'must') continue;
    gaps[s] = ids.filter(id => !rows[id] || !rows[id][s]);
  }
  return { surfaces: SURFACES, colourTokens: COLOUR_TOKENS, rows, gaps, ids };
}

module.exports = { scan, SURFACES, COLOUR_TOKENS, lectureOfFigure };
