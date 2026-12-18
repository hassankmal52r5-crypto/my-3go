#!/usr/bin/env node
/* gate_package.js - a package may add to a live lecture, never quietly replace it.

   What this exists for: a lane rebuilt lec/bio-05.js around its own cards instead of inserting its
   cards into the live file. Its package carried a whole lecture shape of its own, and applying it
   would have deleted sections and most of the lecture's prose. It was caught by a person diffing
   against live. Nothing in the gates was measuring the thing that would have broken - the same
   shape of failure as the counter that printed "0 lost" while dropping keys.

   Four rules, for every lec/*.js file a package carries:

     1. sections must not decrease against the live file
     2. every live prose block must still be present, matched on its own text, not on "the section
        exists"
     3. a block whose text changed must be declared by the package, with a reason. Undeclared is a
        hard failure whatever changed. A declared change passes - prose included, because a lane
        correcting Arabic prose needs it - and every declared change that passed is printed with its
        lecture, section, block and reason, so a prose change is never something nobody can see.
        A declaration that names a block which did not actually change is a failure: it says a
        reviewer looked at a change that is not there.
     4. every lec file in the package must be named in the package's own apply list. A file present
        but undeclared is a file nobody reviewed.

   The package declares itself with apply.txt (one repo-relative path per line, # for comments) or
   apply.json:
     {"files": ["lec/bio-05.js"],
      "changes": [{"lecture": "bio5", "section": "bio5_4", "block": 2, "reason": "figure caption"}]}
   With apply.txt and no changes list, any text change is a failure - which is the right default: a
   package that only adds cards does not change a block's text. changes[] entries are
   {"lecture": "tech15", "section": "tech15_2", "block": 0, "reason": "..."}: lecture is the lecture
   id as the file carries it, section is the section id, block is the 0-based index of the block in
   that section's blocks array, and reason is required.

   A file listed in tools/package_blocklist.txt is refused from any package until that line is
   removed. It is there for a lecture whose rebuild is known to be in flight.

   Usage:  node tools/gate_package.js <package.zip|.tar.gz|.tgz|dir> [...] [--json]
   Exit 1 on any failure. Run it before the package is applied, not after. */
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const BLOCKLIST = path.join(__dirname, 'package_blocklist.txt');

const args = process.argv.slice(2).filter(a => !a.startsWith('-'));
const asJson = process.argv.includes('--json');
if (!args.length) { console.error('usage: node tools/gate_package.js <package.zip|.tar.gz|.tgz|dir> [...]'); process.exit(2); }

/* ---------- unpack ---------- */
function unpack(p) {
  /* a directory is already unpacked: use it as it is, do not make an empty temp dir and walk that */
  if (fs.statSync(p).isDirectory()) return { dir: p, cleanup: () => {} };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pkg-'));
  const r = /\.zip$/i.test(p)
    ? cp.spawnSync('unzip', ['-q', '-o', p, '-d', dir])
    : cp.spawnSync('tar', ['-xzf', p, '-C', dir]);
  if (r.status !== 0) return { dir, error: 'could not unpack ' + p };
  return { dir, cleanup: () => {} };
}

/* ---------- lecture parsing ---------- */
function loadLecture(text) {
  const m = text.match(/\)\["([a-z0-9]+)"\]=(\{[\s\S]*\})\s*;?\s*$/);
  if (!m) return null;
  try { return { id: m[1], data: JSON.parse(m[2]) }; } catch (e) { return null; }
}

const norm = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();

/* Balanced removal of an element, so a nested div inside a figure card cannot end the mask early. */
function dropElement(html, openRe) {
  let out = html, guard = 0;
  for (;;) {
    const m = openRe.exec(out);
    if (!m || guard++ > 500) break;
    const tag = m[1];
    const start = m.index;
    const re = new RegExp('<' + tag + '\\b|</' + tag + '>', 'gi');
    re.lastIndex = start;
    let depth = 0, end = -1, t;
    while ((t = re.exec(out))) {
      if (t[0][1] === '/') { depth--; if (depth === 0) { end = t.index + t[0].length; break; } }
      else depth++;
    }
    if (end < 0) break;
    out = out.slice(0, start) + out.slice(end);
  }
  return out;
}

/* The prose of a block: everything that is not a figure or a caption. A change confined to a figure
   or its caption leaves this string identical. */
function proseOf(html) {
  let t = dropElement(html, /<(div)\b[^>]*class="[^"]*(?:pic|svgfig)[^"]*"[^>]*>/gi);
  t = dropElement(t, /<(span)\b[^>]*class="[^"]*cap-(?:en|ar)[^"]*"[^>]*>/gi);
  t = t.replace(/<[^>]*>/g, ' ');
  return norm(t);
}

const isFigureBlock = html => /class="[^"]*(?:pic|svgfig)[^"]*"/.test(html);

/* ---------- declarations ---------- */
function readApplyList(dir) {
  const json = ['apply.json', 'APPLY.json'].map(f => path.join(dir, f)).find(fs.existsSync);
  if (json) {
    try {
      const d = JSON.parse(fs.readFileSync(json, 'utf8'));
      return { kind: 'apply.json', files: (d.files || []).map(norm), changes: d.changes || [] };
    } catch (e) {
      return { kind: 'apply.json', files: [], changes: [], error: 'apply.json does not parse: ' + e.message };
    }
  }
  const txt = ['apply.txt', 'APPLY.txt'].map(f => path.join(dir, f)).find(fs.existsSync);
  if (txt) {
    const files = fs.readFileSync(txt, 'utf8').split('\n')
      .map(l => l.replace(/#.*$/, '').trim()).filter(Boolean);
    return { kind: 'apply.txt', files, changes: [] };
  }
  return null;
}

function blocklist() {
  if (!fs.existsSync(BLOCKLIST)) return [];
  return fs.readFileSync(BLOCKLIST, 'utf8').split('\n')
    .map(l => l.replace(/#.*$/, '').trim()).filter(Boolean)
    .map(l => { const [file, ...why] = l.split(/\s{2,}|\t/); return { file: file.trim(), why: (why.join(' ') || '').trim() }; });
}

/* ---------- the check ---------- */
const failures = [];
const notes = [];
const accepted = [];
const blocked = blocklist();

for (const pkg of args) {
  const name = path.basename(pkg);
  const { dir, error } = unpack(pkg);
  if (error) { failures.push({ pkg: name, rule: 0, text: error }); continue; }
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e =>
    e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
  const members = walk(dir).filter(f => /[\\/]lec[\\/][a-z0-9-]+\.js$/.test(f) && !/[\\/]lec[\\/]manifest\.js$/.test(f));
  if (!members.length) { notes.push(name + ': no lec/*.js in this package, nothing for this gate to check'); continue; }

  const apply = readApplyList(dir);
  if (apply && apply.error) failures.push({ pkg: name, rule: 4, text: apply.error });
  if (!apply) failures.push({ pkg: name, rule: 4, text: 'no apply list in the package: every lec file it carries is unreviewed. Add apply.txt (one path per line) or apply.json.' });

  const declaredFiles = new Set((apply ? apply.files : []).map(f => f.replace(/^\.?\//, '')));
  /* keyed by lecture|section|block, carrying the reason: a declaration is the review, so the reason
     travels with it and is printed. */
  const declaredChanges = new Map((apply ? apply.changes : []).map(c =>
    [[c.lecture || '', c.section || '', String(c.block)].join('|'), c]));
  const declaredSeen = new Set();

  for (const m of members) {
    const rel = 'lec/' + path.basename(m);
    const base = path.basename(m);

    /* rule 4 */
    if (apply && !declaredFiles.has(rel)) {
      failures.push({ pkg: name, rule: 4, text: rel + ' is in the package but not in its apply list (' + apply.kind + '): a file present but undeclared is a file nobody reviewed' });
    }
    /* blocklist */
    const bl = blocked.find(b => b.file === rel);
    if (bl) {
      failures.push({ pkg: name, rule: 0, text: rel + ' is refused from any package until its rebuild lands: ' + (bl.why || 'see tools/package_blocklist.txt') });
      continue;
    }

    const pkgText = fs.readFileSync(m, 'utf8');
    const pkgLec = loadLecture(pkgText);
    if (!pkgLec) { failures.push({ pkg: name, rule: 0, text: rel + ' does not parse as a lecture file' }); continue; }
    const livePath = path.join(ROOT, rel);
    if (!fs.existsSync(livePath)) { notes.push(name + ': ' + rel + ' is a new lecture, no live file to protect'); continue; }
    const liveLec = loadLecture(fs.readFileSync(livePath, 'utf8'));
    if (!liveLec) { failures.push({ pkg: name, rule: 0, text: 'live ' + rel + ' does not parse, cannot compare' }); continue; }

    const liveSecs = liveLec.data.sections || [], pkgSecs = pkgLec.data.sections || [];
    /* rule 1 */
    if (pkgSecs.length < liveSecs.length) {
      failures.push({ pkg: name, rule: 1, text: rel + ': ' + pkgSecs.length + ' sections in the package, ' + liveSecs.length + ' live - a package may add sections, never drop them' });
    }

    const pkgBlocks = pkgSecs.flatMap(s => (s.blocks || []).map((b, i) => ({ sid: s.id, i, b })));
    const pkgByText = new Map(pkgBlocks.map(x => [norm(x.b.en), x]));
    const pkgByPos = new Map(pkgBlocks.map(x => [x.sid + '|' + x.i, x.b]));

    /* rules 2 and 3, block by block, over the live file */
    for (const s of liveSecs) {
      (s.blocks || []).forEach((b, i) => {
        const text = norm(b.en);
        if (pkgByText.has(text)) return;                 /* present verbatim: nothing changed */
        const key = liveLec.id + '|' + s.id + '|' + i;
        const declared = declaredChanges.has(key);
        const fig = isFigureBlock(b.en);
        const cand = pkgByPos.get(s.id + '|' + i);

        if (!cand) {
          failures.push({ pkg: name, rule: 2, text: rel + ' ' + s.id + ' block[' + i + '] is gone from the package: "' + text.slice(0, 60) + '"' });
          return;
        }
        /* The block changed. Undeclared is a hard failure whatever changed. A declared change passes,
           because the declaration with its reason is the review happening - and it is printed, so a
           prose change is never something nobody can see. */
        if (!declared) {
          const prose = proseOf(b.en) !== proseOf(cand.en);
          failures.push({ pkg: name, rule: 3, text: rel + ' ' + s.id + ' block[' + i + '] text changed' +
            (prose ? ' including prose outside a figure or its caption' : '') +
            ' but the package does not declare it (apply.json changes[]): "' + text.slice(0, 50) + '"' + (fig ? ' [figure card]' : '') });
          return;
        }
        declaredSeen.add(key);
        const why = norm(declaredChanges.get(key).reason);
        if (!why) {
          failures.push({ pkg: name, rule: 3, text: rel + ' ' + s.id + ' block[' + i + '] is declared with no reason: a change nobody can see is what this gate exists to stop' });
          return;
        }
        accepted.push({ pkg: name, lecture: liveLec.id, section: s.id, block: i,
          prose: proseOf(b.en) !== proseOf(cand.en), reason: why });
      });
    }
  }

  /* a declaration that does not match the diff is worse than none: it says a reviewer looked at a
     change that is not there, and it would cover a different change made quietly */
  for (const [key, c] of declaredChanges) {
    if (declaredSeen.has(key)) continue;
    const [lec, sec, blk] = key.split('|');
    if (!members.some(m => path.basename(m) === fileForLecture(lec))) continue;   /* not this package */
    if (!fs.existsSync(path.join(ROOT, 'lec', fileForLecture(lec)))) continue;    /* a new lecture has no diff */
    failures.push({ pkg: name, rule: 3, text: 'declares a change at ' + lec + ' ' + sec + ' block[' + blk + '] (' + (norm(c.reason) || 'no reason') + ') that is not in the diff: the block is either unchanged or not there' });
  }
}

function fileForLecture(lid) {
  const m = String(lid).match(/^([a-z]+)(\d+)$/);
  if (!m) return lid + '.js';
  return m[1] + '-' + String(m[2]).padStart(2, '0') + '.js';
}

const RULES = {
  0: 'package',
  1: 'sections must not decrease',
  2: 'every live prose block must still be present',
  3: 'text changes must be declared, and a declaration must match the diff',
  4: 'every lec file must be declared in the apply list',
};
if (asJson) {
  console.log(JSON.stringify({ packages: args.length, failures, notes, accepted, pass: !failures.length }, null, 1));
} else {
  failures.forEach(f => console.log('  FAIL  rule ' + f.rule + ' (' + RULES[f.rule] + ')  ' + f.pkg + ': ' + f.text));
  notes.forEach(n => console.log('  note  ' + n));
  if (accepted.length) {
    console.log('  declared changes accepted (' + accepted.length + ') - each one reviewed, none silent:');
    accepted.forEach(a => console.log('    ' + a.pkg + '  ' + a.lecture + '  ' + a.section + ' block[' + a.block + ']  ' +
      (a.prose ? 'prose and figure' : 'figure or caption only') + '  reason: ' + a.reason));
  }
  const byRule = {};
  failures.forEach(f => { byRule[f.rule] = (byRule[f.rule] || 0) + 1; });
  console.log((failures.length ? 'GATE FAIL: ' : 'GATE PASS: ') + failures.length + ' failure(s) in ' +
    args.length + ' package(s)' + (failures.length ? ' - ' + Object.keys(byRule).map(r => 'rule ' + r + ' x' + byRule[r]).join(', ') : ''));
}
process.exit(failures.length ? 1 : 0);
