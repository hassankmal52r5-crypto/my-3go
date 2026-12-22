#!/usr/bin/env node
/* gate_css.js - the rules the app depends on must be present in index.html.
   The gates checked the lectures and nothing checked the stylesheet, so a CSS rule that was never
   written could not fail a build: the Arabic label swap and the caption swap both reached his
   phone broken while every gate was green. This is that check.
   usage: node tools/gate_css.js */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const css = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const rules = [
  ['.show-ar .lbl-en{display:none}', 'Arabic mode hides the English label layer'],
  ['.show-ar .lbl-ar{display:inline}', 'Arabic mode shows the Arabic label layer'],
  /* A figure caption is English only in both modes: the Arabic of the slide already shows once in
     the block's own box, so the caption never repeats it. The rule is written with !important so
     the Arabic switch cannot bring it back. */
  ['.cap-ar{display:none!important', 'the Arabic caption is hidden everywhere'],
  ['.show-ar .cap-ar{display:none!important', 'the Arabic switch does not bring it back'],
  ['.show-ar .figcap .cap-en{display:block}', 'the English caption stays visible in Arabic mode'],
  ['.figcap .cap-en{', 'the caption spans are styled at all'],
  ['.show-ar .sec .lbl-en{display:none}', 'the per-section label swap is still there'],
  ['.show-ar .figimg .lbl-en{display:none}', 'the drawing label swap is still there']
];
const missing = rules.filter(r => css.indexOf(r[0]) < 0);
// the table transform is a script reference plus its CSS; both have to be there
const tblRef = /tables\.js\?v=\d+/.test(css);
/* the key-value card styles are injected by tables.js itself, not written in index.html */
let tbljs = '';
try { tbljs = fs.readFileSync(path.join(ROOT, 'tables.js'), 'utf8'); } catch (e) {}
const tblCss = /\.kvk/.test(tbljs);
if (!tblRef) missing.push(['tables.js?v=<n>', 'the table transform script is referenced']);
if (!tblCss) missing.push(['.kvk', 'the key-value card CSS exists']);
if (missing.length) {
  missing.forEach(m => console.log('  MISSING ' + m[0] + '  (' + m[1] + ')'));
  console.error('GATE FAIL: ' + missing.length + ' required CSS rule(s) absent from index.html');
  process.exit(1);
}
console.log('GATE PASS: ' + (rules.length + 2) + ' required CSS rules and the table transform are present in index.html');
