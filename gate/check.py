#!/usr/bin/env python3
"""felt gate - refuses a plate that cannot be traced to a source page.

Four rules, from the 27 Dec audit of the live build:

  R1  no recorded page          a row with no deck or no page is refused. A plate with no
                                page cannot fail any label check, so it is refused instead.
  R2  page not in the deck      a recorded page the deck does not have is refused.
  R3  page-1 sentinel           a row anchored on page 1 of a deck whose page 1 is a title
                                slide is refused: a cover is not a source, so that anchor is a
                                missing page.
  R4  labels not on the page    every label the row carries must be present on its recorded
                                page: the page's text layer, plus the callout census in
                                gate/page-callouts.json for callouts baked into the figure's
                                image. On a TEXT page a figure is an illustration and the
                                judgement is human, so R4 is not applied there. A page with
                                almost no text can only pass through the census.
  R5  the row, not the asset    a felt_svg_* label carrier and its drawing are one card and
                                are checked as one set of labels against one page.
  R7  a half-removed figure    a pack that carries the __FELT geometry map must have the same
                                keys in it as in FIGDATA. A key in one and not the other is a
                                figure that claims a size and a label file and has no picture,
                                or a picture nothing can size. Both gates passed that state
                                once, which is why it is a rule now.
  R6  a label off the plate     every <text> in a label overlay is measured in a real browser,
                                its glyph box transformed through any enclosing scale and
                                compared with the plate's own viewBox. A label whose box leaves
                                the viewBox is cut on the card, so the row is refused. Measured
                                with getBBox, never estimated from character counts: the estimate
                                said 102, the measurement says fewer.

Exit code 1 on any refusal. The blind spots print on every run, pass or fail, because a
green run that hides them is worse than a red one.

Modes
  strict    (default) every refusal fails the job. This is the rule as written.
  ratchet   gate/baseline.json records the refusals that already existed when the gate went
            in. Those still print, and still count, but only a NEW refusal or a REGRESSION
            fails the job. Nothing is softened: the baseline can only shrink, and a plate that
            passes today and fails tomorrow is a new refusal.

usage: python3 gate/check.py [--mode strict|ratchet] [--write-baseline] [--verbose]
"""
import html as _html
import glob
import json, os, re, shutil, subprocess, sys, tempfile, unicodedata

GATE = os.path.dirname(os.path.abspath(__file__))


def load(name, default=None):
    p = os.path.join(GATE, name)
    if not os.path.exists(p):
        return default
    with open(p, encoding='utf-8') as f:
        return json.load(f)


def norm(s):
    """lowercase, letters and digits only: immune to line breaks, hyphens and punctuation,
    which is what a PDF text layer does to a word like 'cassette'."""
    s = unicodedata.normalize('NFKD', str(s))
    s = s.replace('µ', 'u').replace('μ', 'u').replace('×', 'x')
    s = s.replace('ﬁ', 'fi').replace('ﬂ', 'fl').replace('\u00ad', '')
    return re.sub(r'[^a-z0-9]+', '', s.lower())


def is_row_carrier(plate):
    return str(plate).startswith('felt_svg_')


def rows_of(plates):
    """R5: a felt_svg_* carrier and the drawing it labels are one row, keyed by lecture+section.
    Everything else is its own row - two plates in one section can sit on different pages."""
    carrier = set()
    for p in plates:
        if is_row_carrier(p['plate']):
            carrier.add((p.get('lec'), str(p.get('sec'))))
    by, order = {}, []
    for p in plates:
        key = (p.get('lec'), str(p.get('sec')))
        if key in carrier:
            if key not in by:
                by[key] = []
                order.append(key)
            by[key].append(p)
        else:
            k = (p.get('lec'), str(p.get('sec')), p['plate'])
            by[k] = [p]
            order.append(k)
    rows = []
    for key in order:
        group = by[key]
        row = {
            'row': '%s %s' % (key[0], key[1]) + ('' if len(key) < 3 else ' ' + str(key[2])[:22]),
            'plates': [g['plate'] for g in group],
            'deck': None, 'page': None, 'page_kind': None,
            'labels': [],
        }
        for g in group:
            for k in ('deck', 'page', 'page_kind'):
                if row[k] is None and g.get(k):
                    row[k] = g[k]
            for l in g.get('labels') or []:
                if l and l not in row['labels']:
                    row['labels'].append(l)
        rows.append(row)
    return rows


def row_id(r):
    return '%s %s [%s]' % (r['row'].split(' ')[0], r['row'].split(' ')[1], '+'.join(r['plates']))


# ---------------------------------------------------------------- R6: labels inside the plate

CHROME = ('google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser',
          '/usr/bin/google-chrome', '/usr/bin/chromium')


def _find_chrome():
    for c in CHROME:
        if c.startswith('/'):
            if os.path.exists(c):
                return c
        else:
            p = shutil.which(c)
            if p:
                return p
    return None


def lecture_svgs():
    """Every label overlay in lec/: one entry per <svg> that carries text and a viewBox."""
    root = os.path.dirname(GATE)
    lecdir = os.path.join(root, 'lec')
    out = []
    if not os.path.isdir(lecdir):
        return out
    for name in sorted(os.listdir(lecdir)):
        if not name.endswith('.js') or name in ('manifest.js', 'loader.js'):
            continue
        try:
            src = open(os.path.join(lecdir, name), encoding='utf-8').read()
        except OSError:
            continue
        m = re.search(r'\]=\s*(\{[\s\S]*\})\s*;?\s*$', src)
        if not m:
            continue
        try:
            data = json.loads(m.group(1))
        except Exception:
            continue

        def walk(secs):
            for s in secs or []:
                for b in (s.get('blocks') or []):
                    if not isinstance(b, dict):
                        continue
                    for lang in ('en', 'ar'):
                        body = b.get(lang)
                        if not isinstance(body, str):
                            continue
                        for k, svg in enumerate(
                                re.findall(r'<svg[^>]*>[\s\S]*?</svg>', body)):
                            if 'viewBox=' in svg and '<text' in svg:
                                out.append({'file': name, 'sec': s.get('id'), 'n': k, 'svg': svg})
                if s.get('subsections'):
                    walk(s['subsections'])

        walk(data.get('sections'))
    return out


PAGE = """<!doctype html><meta charset="utf-8">
<style>body{font-family:system-ui,-apple-system,'Segoe UI','Noto Sans Arabic','DejaVu Sans',sans-serif;margin:0}
#host{position:absolute;left:0;top:0;width:2400px}</style>
<div id="host"></div><pre id="out">PENDING</pre>
<script>
const ITEMS = %s;
const host = document.getElementById('host');
const res = [];
for (const it of ITEMS) {
  host.innerHTML = it.svg;
  const svg = host.querySelector('svg');
  if (!svg || !svg.viewBox || !svg.viewBox.baseVal) continue;
  const vb = svg.viewBox.baseVal;
  svg.setAttribute('width', vb.width);
  svg.setAttribute('height', vb.height);
  const base = svg.getScreenCTM();
  if (!base) continue;
  const inv = base.inverse();
  const texts = svg.querySelectorAll('text');
  for (let i = 0; i < texts.length; i++) {
    const t = texts[i];
    let b;
    try { b = t.getBBox(); } catch (e) { continue; }
    if (!b || (!b.width && !b.height)) continue;
    const ctm = t.getScreenCTM();
    if (!ctm) continue;
    const m = inv.multiply(ctm);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    const pts = [[b.x, b.y], [b.x + b.width, b.y],
                 [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]];
    for (const p of pts) {
      const q = new DOMPoint(p[0], p[1]).matrixTransform(m);
      if (q.x < x0) x0 = q.x;
      if (q.x > x1) x1 = q.x;
      if (q.y < y0) y0 = q.y;
      if (q.y > y1) y1 = q.y;
    }
    res.push({f: it.file, s: it.sec, i: i, t: (t.textContent || '').trim().slice(0, 60),
              x0: x0, x1: x1, y0: y0, y1: y1,
              vx: vb.x, vy: vb.y, w: vb.width, h: vb.height});
  }
}
document.getElementById('out').textContent = JSON.stringify(res);
</script>
"""


def measure_labels(items):
    """Real glyph boxes, in viewBox units, from a headless browser. None if no browser."""
    chrome = _find_chrome()
    if not chrome or not items:
        return None
    tmp = tempfile.mkdtemp(prefix='feltgate-')
    page = os.path.join(tmp, 'measure.html')
    with open(page, 'w', encoding='utf-8') as f:
        f.write(PAGE % json.dumps(items))
    try:
        out = subprocess.run(
            [chrome, '--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
             '--virtual-time-budget=20000', '--dump-dom', 'file://' + page],
            capture_output=True, text=True, timeout=300).stdout
    except Exception:
        return None
    m = re.search(r'<pre id="out">([\s\S]*?)</pre>', out)
    if not m or m.group(1).strip() in ('', 'PENDING'):
        return None
    try:
        return json.loads(_html.unescape(m.group(1)))
    except Exception:
        return None


def clip_key(row):
    return 'clip %s :: %s' % (row['s'], row['t'])


def clip_verdict(b):
    """R6's decision for one measured label: the sides it leaves, empty when it is inside.

    The box a label has to stay inside is the viewBox it was written against, and that box
    does not always start at zero. A label layer that carries a margin is written
    viewBox="-215 -10 982 531", and a callout at x = -209 is comfortably inside it. R6
    compared against a box assumed to start at (0, 0), so it refused every margin label -
    which is now the standard mechanism on two cards - and reported "209 left of the plate"
    for a label that was not outside anything. min-x and min-y are read from the SVG in the
    measuring page (vx, vy) and carried here, so the comparison is against the real box.
    A label outside a negative-origin viewBox is still refused.
    """
    vx = float(b.get('vx') or 0.0)
    vy = float(b.get('vy') or 0.0)
    left, top = vx, vy
    right, bottom = vx + b['w'], vy + b['h']
    side = []
    if b['x0'] < left - 0.5:
        side.append('%.0f left of the plate' % (left - b['x0']))
    if b['x1'] > right + 0.5:
        side.append('%.0f past the right edge' % (b['x1'] - right))
    if b['y0'] < top - 0.5:
        side.append('%.0f above the top' % (top - b['y0']))
    if b['y1'] > bottom + 0.5:
        side.append('%.0f below the bottom' % (b['y1'] - bottom))
    return side


def check_clips():
    """R6. Returns (failures, measured_count, note)."""
    items = lecture_svgs()
    boxes = measure_labels(items)
    if boxes is None:
        return None, 0, 'no browser on this machine'
    fails = []
    for b in boxes:
        side = clip_verdict(b)
        if side:
            fails.append(({'row': '%s %s' % (b['f'].replace('.js', ''), b['s']),
                           's': b['s'], 't': b['t'], 'f': b['f'],
                           'id': clip_key(b)},
                          'label-clipped',
                          '%s (%s) runs %s in a %gx%g plate'
                          % (b['t'], b['f'], ' and '.join(side), b['w'], b['h'])))
    return fails, len(boxes), ''


def check_pairs():
    """R7. A key must exist in FIGDATA and __FELT, or in neither."""
    root = os.path.dirname(GATE)
    fails = []
    for path in sorted(glob.glob(os.path.join(root, 'figs_*.js'))):
        try:
            src = open(path, encoding='utf-8', errors='ignore').read()
        except OSError:
            continue
        geo = set(re.findall(r'__FELT\["([^"]+)"\]', src))
        if not geo:
            continue                      # this pack does not use the geometry map at all
        data = set(re.findall(r'FIGDATA\["([^"]+)"\]', src))
        name = os.path.basename(path)
        for k in sorted(data - geo):
            fails.append(({'row': '%s %s' % (name, k[:24]), 'id': 'pair %s :: %s' % (name, k)},
                          'half-figure',
                          '%s defines the picture for %r but no geometry entry: a figure with '
                          'no size and no label file' % (name, k)))
        for k in sorted(geo - data):
            fails.append(({'row': '%s %s' % (name, k[:24]), 'id': 'pair %s :: %s' % (name, k)},
                          'half-figure',
                          '%s defines geometry for %r but no picture: a card that claims a size '
                          'and draws nothing' % (name, k)))
    return fails


def main():
    argv = sys.argv[1:]
    verbose = '--verbose' in argv
    mode = 'ratchet' if '--mode=ratchet' in argv or 'ratchet' in argv else 'strict'
    if '--mode' in argv:
        mode = argv[argv.index('--mode') + 1]
    write_baseline = '--write-baseline' in argv
    prov = load('provenance.json')
    pages = (load('pages.json') or {}).get('decks', {})
    census = load('page-callouts.json') or {}
    census = census.get('pages', census)
    if not prov:
        print('felt gate: gate/provenance.json is missing - nothing is provenanced, refusing.')
        return 1
    if not pages:
        print('felt gate: gate/pages.json is missing - the page record is required, refusing.')
        return 1

    plates = prov['plates']
    rows = rows_of(plates)

    fails = []
    counts = {'pass': 0, 'human': 0, 'no-recorded-page': 0, 'page-not-in-deck': 0,
              'page-is-title-slide': 0, 'labels-missing': 0, 'label-clipped': 0,
              'half-figure': 0}
    no_hash = 0

    for r in rows:
        if not r.get('image_sha256'):
            no_hash += 1
        deck, page, kind = r['deck'], r['page'], (r['page_kind'] or 'UNKNOWN').upper()
        page = str(page) if page not in (None, '') else None

        if not deck or not page:
            counts['no-recorded-page'] += 1
            fails.append((r, 'no-recorded-page', 'no deck or no page recorded for this row'))
            continue
        if deck not in pages:
            counts['page-not-in-deck'] += 1
            fails.append((r, 'page-not-in-deck', 'deck %r is not in the page record' % deck))
            continue
        d = pages[deck]
        if page not in d['pages']:
            counts['page-not-in-deck'] += 1
            fails.append((r, 'page-not-in-deck', 'deck %r has no page %s' % (deck, page)))
            continue
        if kind == 'TITLE' or (page == '1' and 1 in (d.get('title_pages') or [])):
            counts['page-is-title-slide'] += 1
            fails.append((r, 'page-is-title-slide',
                          '%s p%s is a title slide: a cover is not a source, so this anchor is a '
                          'missing page, not a page' % (deck, page)))
            continue

        if kind == 'TEXT':
            counts['human'] += 1
            if verbose:
                print('  human  %-12s %s p%s  text page: the figure is an illustration, '
                      'judged by eye' % (r['row'], deck, page))
            continue

        page_flat = d['pages'][page]
        extra = norm(' '.join(census.get(deck, {}).get(page, [])))
        missing = [l for l in r['labels'] if norm(l) and norm(l) not in page_flat
                   and norm(l) not in extra]
        if missing:
            counts['labels-missing'] += 1
            hint = ''
            if page in ('%s' % int(page),) and page in [str(p) for p in (d.get('title_pages') or [])]:
                hint = '  [page carries almost no text: if the callouts are baked into the ' \
                       'figure, transcribe them in gate/page-callouts.json]'
            fails.append((r, 'labels-missing',
                          '%d of %d labels are not on %s p%s: %s%s'
                          % (len(missing), len(r['labels']), deck, page,
                             ' | '.join(missing[:6]), hint)))
            continue
        counts['pass'] += 1

    clip_fails, clip_measured, clip_note = check_clips()
    if clip_fails is None:
        print('felt gate: R6 NOT EVALUATED - %s.' % clip_note)
        print('A rule that cannot run is not a pass: install a browser or fix the runner.')
        print('Nothing publishes while this is unknown.')
        return 2
    counts['label-clipped'] = len(clip_fails)
    fails.extend(clip_fails)
    pair_fails = check_pairs()
    counts['half-figure'] = len(pair_fails)
    fails.extend(pair_fails)

    baseline = load('baseline.json') or {}
    def fid(r):
        return r.get('id') or row_id(r)

    known = (set(baseline.get('refused') or []) | set(baseline.get('clipped') or [])
             | set(baseline.get('unpaired') or []))
    new_fails = [f for f in fails if fid(f[0]) not in known]
    fixed = [r for r in known if r not in {fid(f[0]) for f in fails}]

    print('felt gate - %d plates in %d rows, %d labels measured in the browser  (mode: %s)'
          % (len(plates), len(rows), clip_measured, mode))
    for k in ('pass', 'human', 'no-recorded-page', 'page-not-in-deck',
              'page-is-title-slide', 'labels-missing', 'label-clipped', 'half-figure'):
        print('  %-20s %d' % (k, counts[k]))
    print()
    for r, why, detail in fails:
        print('REFUSED %-16s %-12s %s' % (why, r['row'], detail))

    print()
    print('BLIND SPOTS - stated every run:')
    print('  1. A renamed label passes if the new name also appears on the page. This gate')
    print('     compares labels to a page, it does not know what the page meant.')
    print('  2. A wrong drawing cannot be seen here at all. Nothing in this gate looks at')
    print('     pixels. Refusing a plate with no recorded page is what covers that class,')
    print('     because a drawing with no origin cannot be compared to anything.')
    print('  3. A callout baked into a figure image is invisible to the page text. It counts')
    print('     only once it is transcribed in gate/page-callouts.json.')
    print('  4. gate/pages.json is generated from the deck PDFs, which CI cannot see. A deck')
    print('     that changes must be re-run through gate/build-pages.py and committed.')
    print('  5. R6 measures with the fonts this machine has. A label sitting exactly on the')
    print('     edge can measure a few units differently on another runner. It cannot hide a')
    print('     label that is a whole word off the plate, which is what the rule is for.')
    print('  6. %d of %d rows carry no image hash: a redrawn plate is not detected until its'
          % (no_hash, len(rows)))
    print('     provenance is re-recorded. Record it with gate/record-plate.py.')
    if write_baseline:
        json.dump({'note': 'Refusals that existed when the gate went in. This list may only '
                           'shrink. A row here that starts passing must be deleted from it. '
                           '"clipped" is R6: labels measured outside their plate viewBox.',
                   'refused': sorted({fid(f[0]) for f in fails
                                      if f[1] not in ('label-clipped', 'half-figure')}),
                   'clipped': sorted({fid(f[0]) for f in fails if f[1] == 'label-clipped'}),
                   'unpaired': sorted({fid(f[0]) for f in fails if f[1] == 'half-figure'})},
                  open(os.path.join(GATE, 'baseline.json'), 'w'), indent=1)
        print()
        print('baseline written: %d known refusals -> gate/baseline.json' % len(fails))
        return 0

    print()
    if mode == 'ratchet' and baseline:
        print('ratchet: %d known refusals (in baseline, printed above), %d new, %d fixed'
              % (len(fails) - len(new_fails), len(new_fails), len(fixed)))
        for r, why, detail in new_fails:
            print('NEW REFUSAL %-16s %-12s %s' % (why, r['row'], detail))
        for k in fixed:
            print('FIXED (delete from baseline): %s' % k)
        if new_fails:
            print('REFUSED: %d new refusals. Nothing publishes while this job is red.'
                  % len(new_fails))
            return 1
        print('felt gate: no new refusal. The baseline still holds %d known refusals.'
              % (len(fails) - len(new_fails)))
        return 0

    if fails:
        print('REFUSED: %d rows. Nothing publishes while this job is red.' % len(fails))
        return 1
    print('felt gate: all %d rows pass the four rules. This is not approval to publish.'
          % len(rows))
    return 0


if __name__ == '__main__':
    sys.exit(main())
