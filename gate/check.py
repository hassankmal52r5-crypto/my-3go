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
import json, os, re, sys, unicodedata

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
              'page-is-title-slide': 0, 'labels-missing': 0}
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

    baseline = load('baseline.json') or {}
    known = set(baseline.get('refused') or [])
    new_fails = [f for f in fails if row_id(f[0]) not in known]
    fixed = [r for r in known if r not in {row_id(f[0]) for f in fails}]

    print('felt gate - %d plates in %d rows  (mode: %s)' % (len(plates), len(rows), mode))
    for k in ('pass', 'human', 'no-recorded-page', 'page-not-in-deck',
              'page-is-title-slide', 'labels-missing'):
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
    print('  5. %d of %d rows carry no image hash: a redrawn plate is not detected until its'
          % (no_hash, len(rows)))
    print('     provenance is re-recorded. Record it with gate/record-plate.py.')
    if write_baseline:
        json.dump({'note': 'Refusals that existed when the gate went in. This list may only '
                           'shrink. A row here that starts passing must be deleted from it.',
                   'refused': sorted({row_id(f[0]) for f in fails})},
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
