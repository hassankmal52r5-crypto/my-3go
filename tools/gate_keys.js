#!/usr/bin/env node
/* gate_keys.js - does every key a lecture asks for exist in exactly one pack in the repo?
   The question is about the repository, not about what index.html happens to load: once packs
   are fetched on demand there is no list of script tags to check, and a gate that reads the page
   would answer a different question every time the loader changed.

   It reports two failures a reader can act on:
     blank card  - a data-f key no pack defines: the card draws with an empty frame
     empty zoom  - an openPic key no pack defines: the figure draws, the zoom opens nothing
   and one warning: a key defined in more than one pack, which makes the winner depend on load order.

   Run from the repo root:  node tools/gate_keys.js [--json]
   Exit 1 on any blank card or empty zoom. */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');

/* --- packs: every js file in the repo root that defines FIGDATA keys --- */
const packs = {};
const dupes = {};
fs.readdirSync(ROOT).filter(f => f.endsWith('.js')).forEach(f => {
  const t = fs.readFileSync(path.join(ROOT, f), 'utf8');
  if (t.indexOf('FIGDATA[') < 0) return;
  const keys = [...t.matchAll(/FIGDATA\["([^"]+)"\]\s*=/g)].map(m => m[1]);
  if (!keys.length) return;
  packs[f] = keys;
  keys.forEach(k => { (dupes[k] = dupes[k] || []).push(f); });
});
const defined = new Set(Object.keys(dupes));

/* --- lectures: the manifest is the list the app reads --- */
const manSrc = fs.readFileSync(path.join(ROOT, 'lec', 'manifest.js'), 'utf8');
const i = manSrc.indexOf('window.__LEC_MANIFEST=');
const man = JSON.parse(manSrc.slice(i + 'window.__LEC_MANIFEST='.length).trim().replace(/;$/, ''));

const blank = [], emptyZoom = [];
let refs = 0, zoomRefs = 0;
const refKeys = new Set();
for (const L of man.lectures) {
  const t = fs.readFileSync(path.join(ROOT, L.file), 'utf8').replace(/\\"/g, '"');
  const fig = [...t.matchAll(/data-f="([^"]+)"/g)].map(m => m[1]);
  const zoom = [...t.matchAll(/openPic\('([^']+)'\)/g)].map(m => m[1]);
  refs += fig.length; zoomRefs += zoom.length;
  fig.forEach(k => { refKeys.add(k); if (!defined.has(k)) blank.push({ lec: L.id, key: k }); });
  zoom.forEach(k => { if (!defined.has(k)) emptyZoom.push({ lec: L.id, key: k }); });
}

/* The accepted-figures record is the authority on what may be deleted. A key that no lecture
   references is dead only if tools/figures_accepted.json does not list it as accepted work. */
let accepted = [];
try {
  const fa = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'figures_accepted.json'), 'utf8'));
  accepted = (fa.figures || []).filter(f => /^accepted/.test(f.state || ''));
} catch (e) {}
const acceptedMissing = accepted.filter(f => f.key && !defined.has(f.key));
/* A generated figure may only be wired when the record says it is wireable. The other direction
   matters as much: a record marked wired that no lecture references is a figure someone believes
   is live and is not. */
/* A generated figure may be served as a cropped copy of itself: tech11g_1c.webp is the
   same approved figure as tech11g_1.webp, cut to the card. The record names whichever key
   the card actually serves, so the pattern has to accept the crop suffix. */
const GENKEY = /g_\d+c?\.webp$/;
const wiredKeys = new Set([...refKeys].filter(k => GENKEY.test(k)));
const recByKey = {};
(((() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT,'tools','figures_accepted.json'),'utf8')).figures || []; } catch(e){ return []; } })())).forEach(f => { if (f.key) recByKey[f.key] = f; });
const wiredUnrecorded = [...wiredKeys].filter(k => !recByKey[k] || recByKey[k].state !== 'wired');
const recordedButUnwired = Object.keys(recByKey).filter(k => recByKey[k].state === 'wired' && !wiredKeys.has(k));
const acceptedUnwired = accepted.filter(f => !f.key);

/* --- label legibility: a label layer is read at 362 px on a phone, not at full size ---
   font-size is in the overlay's own viewBox units, so what the reader sees is
   font * 282 / viewBox width, 282 being the width a figure card actually gets on a 390 px
   phone. Under 10 px it is unreadable on a phone even though a
   full-size render of the same card looks fine, which is how three cards shipped. */
const CARD_PX = 282, MIN_LABEL_PX = 10;   /* 282 is measured, not assumed - see tools/README.md */
const tinyLabels = [];
/* A layer with no text at all is not "legible", it is missing: the gate used to skip these
   silently, so a figure could lose every label and still report a pass. */
const emptyLayers = [];
for (const L of man.lectures) {
  const t = fs.readFileSync(path.join(ROOT, L.file), 'utf8').replace(/\\"/g, '"');
  /* A label layer is a layer whatever order its attributes are written in. The old pattern
     required class="lblov" to come before viewBox, so every layer written the other way round was
     never measured: 17 of them across five lectures, tech11 alone holding 11. The population is now
     every <svg> in the lecture that carries a label-layer class and a viewBox, which is also the
     shape a code card takes (class="figimg", the svg IS the figure), so a card drawn as code cannot
     slip past the floor by not being a raster overlay. */
  const heads = [...t.matchAll(/<svg\b[^>]*>/g)].map(m => {
    const tag = m[0];
    const cls = /\bclass\s*=\s*"([^"]*)"/.exec(tag);
    const vb = /\bviewBox\s*=\s*"0 0 ([\d.]+) [\d.]+/.exec(tag);
    if (!cls || !vb || !/\b(lblov|figimg)\b/.test(cls[1])) return null;
    return { index: m.index, w: parseFloat(vb[1]), layer_class: cls[1].trim() };
  }).filter(Boolean);
  for (const m of heads) {
    const w = m.w;
    const end = t.indexOf('</svg>', m.index);
    const body = end > 0 ? t.slice(m.index, end) : t.slice(m.index, m.index + 20000);
    const texts = [...body.matchAll(/<text[^>]*font-size\s*[:=]\s*"?([\d.]+)"?[^>]*>([^<]{0,30})/g)];
    let sizes = texts.map(x => parseFloat(x[1])).filter(n => n > 0);
    if (!w) continue;
    /* Empty means the layer holds no text node at all. A layer whose text nodes inherit their size
       from the svg tag or a wrapping <g> is not empty: it is measured from the inherited value, and
       if no size is declared anywhere it is left unmeasured rather than reported as a defect. */
    if (!/<text\b/.test(body)) { emptyLayers.push({ lec: L.id, viewBox_width: w, layer_class: m.layer_class }); continue; }
    if (!sizes.length) {
      const svgtag = body.slice(0, body.indexOf('>') + 1);
      const inh = /font-size\s*[:=]\s*"?([\d.]+)/.exec(svgtag) || /<g[^>]*font-size\s*=\s*"([\d.]+)"/.exec(body);
      if (!inh) continue;
      sizes = [parseFloat(inh[1])];
    }
    const min = Math.min(...sizes);
    const sample = (texts.find(x => parseFloat(x[1]) === min) || [,'',''])[2];
    const px = min * CARD_PX / w;
    if (px < MIN_LABEL_PX) tinyLabels.push({ lec: L.id, viewBox_width: w, layer_class: m.layer_class, smallest_font: min, px_rendered: Math.round(px * 10) / 10, text: String(sample).trim().slice(0, 24) });
  }
}

/* A figure map entry names a key; that key has to resolve to something - a payload in a pack
   or a code card in CARDS. A name that resolves to neither renders an empty card, and nothing
   else in the chain notices, because there is no image element to be blank. */
const unresolved = [];
try {
  const cardKeys = new Set();
  const mapKeys = new Set();
  for (const f of fs.readdirSync(ROOT).filter(n => /^figs_gen\d+\.js$/.test(n))) {
    const t = fs.readFileSync(path.join(ROOT, f), 'utf8');
    for (const m of t.matchAll(/"(\w[\w.\-]*)":\{en:/g)) cardKeys.add(m[1]);
    /* a card may also be attached by assignment, CARDS["key"]={en:...} */
    for (const m of t.matchAll(/\["([^"]+)"\]\s*=\s*\{en:/g)) cardKeys.add(m[1]);
    const cm = t.match(/var CTMAPS=(\{.*?\});/s);
    if (cm) for (const m of cm[1].matchAll(/:\[([^\]]*)\]/g))
      for (const k of m[1].matchAll(/"([^"]+)"/g)) mapKeys.add(k[1]);
  }
  for (const k of mapKeys) if (!defined.has(k) && !cardKeys.has(k)) unresolved.push({ key: k });
} catch (e) { unresolved.push({ key: 'scan failed: ' + e.message }); }

const multi = Object.keys(dupes).filter(k => dupes[k].length > 1);
const out = {
  build: man.build,
  packs: Object.keys(packs).length,
  keys_defined: defined.size,
  lectures: man.lectures.length,
  figure_refs: refs,
  zoom_refs: zoomRefs,
  blank_cards: blank,
  empty_zooms: emptyZoom,
  defined_in_more_than_one_pack: multi.map(k => ({ key: k, packs: dupes[k] })),
  accepted_unwired: acceptedUnwired.length,
  accepted_missing_from_packs: acceptedMissing.map(f => f.figid),
  wired_without_a_wired_record: wiredUnrecorded,
  recorded_wired_but_not_referenced: recordedButUnwired,
  labels_under_10px: tinyLabels,
  label_layers_with_no_text: emptyLayers,
  map_entries_resolving_to_nothing: unresolved,
};
if (process.argv.includes('--json')) { console.log(JSON.stringify(out, null, 1)); }
else {
  console.log('build ' + man.build + ' | ' + out.packs + ' packs | ' + out.keys_defined + ' keys defined | ' + out.lectures + ' lectures | ' + refs + ' figure refs | ' + zoomRefs + ' zoom refs');
  blank.forEach(b => console.log('  BLANK CARD  ' + b.lec + '  ' + b.key));
  emptyZoom.forEach(b => console.log('  EMPTY ZOOM  ' + b.lec + '  ' + b.key));
  out.defined_in_more_than_one_pack.forEach(d => console.log('  DUPLICATE   ' + d.key + '  in ' + d.packs.join(', ')));
  console.log('  generated figures wired: ' + wiredKeys.size + ' (' + wiredUnrecorded.length + ' without a wired record, ' + recordedButUnwired.length + ' recorded wired but not referenced)');
  console.log('  accepted figures: ' + accepted.length + ' (' + acceptedUnwired.length + ' accepted and not yet wired, ' + acceptedMissing.length + ' accepted but missing from every pack)');
  /* The canvas is part of the number: a font size means nothing until it is divided by the
     viewBox width and multiplied by the width a card actually gets. Print both, so nobody has
     to do that division by hand and get it wrong. */
  emptyLayers.forEach(t => console.log('  EMPTY LAYER  ' + t.lec + '  label layer on a ' + t.viewBox_width + ' canvas carries no text at all'));
  unresolved.forEach(u => console.log('  NO SOURCE    map entry resolves to neither a payload nor a code card: ' + u.key));
  tinyLabels.forEach(t => console.log('  TINY LABEL  ' + t.lec + '  font ' + t.smallest_font + ' on a ' + t.viewBox_width + ' canvas = ' + t.px_rendered + 'px at ' + CARD_PX + 'px  "' + t.text + '"'));
}
/* One list, one verdict, one exit code. Every check this gate performs is named here with the
   population it measured, and the verdict is computed from that same list, so the last line a
   reader sees cannot say PASS while the process exits 1. It could before: the pass line counted
   two of the five checks and the exit code counted all five. */
const CHECKS = [
  { name: 'blank cards',                    n: blank.length,             of: out.lectures + ' lectures, ' + refs + ' figure refs', fatal: true },
  { name: 'empty zooms',                    n: emptyZoom.length,         of: zoomRefs + ' zoom refs',                              fatal: true },
  { name: 'accepted but missing from packs', n: acceptedMissing.length,  of: accepted.length + ' accepted figures',                fatal: true },
  { name: 'wired without a wired record',   n: wiredUnrecorded.length,   of: wiredKeys.size + ' generated figures wired',           fatal: true },
  { name: 'recorded wired but not referenced', n: recordedButUnwired.length, of: Object.keys(recByKey).length + ' records',           fatal: true },
  { name: 'label layers under ' + MIN_LABEL_PX + 'px at ' + CARD_PX + 'px', n: tinyLabels.length, of: man.lectures.length + ' lectures', fatal: process.argv.includes('--strict') },
  { name: 'label layers carrying no text', n: emptyLayers.length, of: man.lectures.length + ' lectures', fatal: true },
  { name: 'figure map entries that resolve to nothing', n: unresolved.length, of: 'all map entries', fatal: true },
];
const failed = CHECKS.filter(c => c.fatal && c.n > 0);
if (!process.argv.includes('--json')) {
  console.log((failed.length ? 'GATE FAIL' : 'GATE PASS') + ': ' + CHECKS.map(c => c.name + ' ' + c.n + ' of ' + c.of).join(' | '));
  if (failed.length) console.log('  failing: ' + failed.map(c => c.name).join(', '));
}
process.exit(failed.length ? 1 : 0);
