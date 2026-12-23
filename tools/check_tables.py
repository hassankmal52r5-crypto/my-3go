#!/usr/bin/env python3
"""check_tables.py - the table-language gate.

One rule, two halves, because a table can break it in two places.

1. The content half. A table is English in its header row and in its cells, even when the app
   is in Arabic. The Arabic of those cells may stay in the data, wrapped in the .lbl-ar layer,
   which the stylesheet hides; Arabic sitting outside that layer is visible in both languages and
   fails. A cell that carries a .lbl-ar and no .lbl-en shows nothing at all in Arabic mode and
   fails too.

2. The stylesheet half. Hiding that layer inside a table is two rules in index.html. They were
   there and they lost: the two `.show-ar .lblov` rules outrank them by one class, so every table
   whose cells wrap their pair in the overlay class flipped to Arabic - 51 of 73 on 2026-12-23.
   The fix is the same two rules at the table scope. A file that loses them again fails here.

Usage: python3 tools/check_tables.py [lecture-id ...]
Exit 0 only when both halves hold.
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LEC = os.path.join(ROOT, 'lec')
AR = re.compile(r'[\u0600-\u06FF]')
TBL = re.compile(r'<table\b.*?</table>', re.S | re.I)
TAG = re.compile(r'<[^>]+>')
SPAN = re.compile(r'<span\b([^>]*)>', re.I)
CELL = re.compile(r'<(th|td)\b[^>]*>(.*?)</\1>', re.S | re.I)
REQUIRED_CSS = [
    '.show-ar table .lbl-en{display:inline!important}',
    '.show-ar table .lbl-ar{display:none!important}',
    '.show-ar table .lblov .lbl-en{display:inline!important}',
    '.show-ar table .lblov .lbl-ar{display:none!important}',
]


def strip_layer(html, cls):
    """Remove every <span class="cls">...</span>, counting nesting."""
    out, i = [], 0
    while True:
        m = SPAN.search(html, i)
        if not m:
            out.append(html[i:])
            break
        out.append(html[i:m.start()])
        if re.search(r'class="[^"]*\b%s\b' % cls, m.group(1)):
            depth, p = 1, m.end()
            while depth > 0:
                nxt = re.compile(r'<span\b|</span>', re.I).search(html, p)
                if not nxt:
                    p = len(html)
                    break
                depth += -1 if nxt.group(0).lower() == '</span>' else 1
                p = nxt.end()
            i = p
        else:
            out.append(m.group(0))
            i = m.end()
    return ''.join(out)


def load(path):
    s = open(path, encoding='utf-8').read()
    i = s.index('(window.__LECQ=window.__LECQ||{})[')
    j = s.index(']=', i) + 2
    k = s.rstrip().rfind(';')
    return json.loads(s[j:k])


def text(v):
    if isinstance(v, list):
        return ' '.join(str(x) for x in v)
    return v or ''


def main():
    only = set(sys.argv[1:])
    bad, tables = [], 0
    for name in sorted(os.listdir(LEC)):
        if not name.endswith('.js') or name in ('loader.js', 'manifest.js'):
            continue
        path = os.path.join(LEC, name)
        try:
            lec = load(path)
        except Exception as e:
            bad.append((name, '-', -1, 'cannot load: %s' % e))
            continue
        if only:
            ids = {s['id'].split('_')[0] for s in lec.get('sections', [])}
            if not ids & only:
                continue
        for sec in lec.get('sections', []):
            for bi, blk in enumerate(sec.get('blocks', [])):
                for key in ('en', 'ar'):
                    for t in TBL.findall(text(blk.get(key))):
                        tables += 1
                        visible = strip_layer(t, 'lbl-ar')
                        if AR.search(TAG.sub('', visible)):
                            bad.append((name, sec['id'], bi,
                                        'Arabic outside the hidden layer, so it shows in both languages'))
                            continue
                        for tag, inner in CELL.findall(t):
                            if AR.search(TAG.sub('', strip_layer(inner, 'lbl-ar'))) and \
                               not re.search(r'class="lbl-en', inner):
                                bad.append((name, sec['id'], bi,
                                            'a cell has Arabic and no English layer: blank in Arabic mode'))
                                break

    css = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    css_bad = [r for r in REQUIRED_CSS if r not in css]

    for row in bad:
        print('TABLE %s %s card %s: %s' % row)
    for r in css_bad:
        print('CSS missing: %s' % r)

    print('tables scanned: %d' % tables)
    print('tables failing: %d' % len(bad))
    print('stylesheet rules missing: %d' % len(css_bad))
    ok = not bad and not css_bad
    print('GATE PASS: every table is English in both states' if ok
          else 'GATE FAIL: a table shows Arabic, or the stylesheet rule that keeps it English is gone')
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(main())
