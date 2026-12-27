#!/usr/bin/env python3
"""test-clips.py - R6's own test.

A label inside its viewBox must pass and a label outside it must be refused, and the box a
label is measured against must be the viewBox it was written in, not a box assumed to start at
(0, 0). The negative-origin case is the one that matters: a label layer carrying a margin is
written viewBox="-215 -10 982 531", and a callout at x = -209 is inside it. R6 refused every
such label until it read min-x and min-y, and this test is here so that cannot come back.

Run: python3 gate/test-clips.py      (needs the same headless browser R6 needs)
Exit 0 when every case behaves; 1 otherwise.
"""
import importlib.util
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('feltcheck', os.path.join(HERE, 'check.py'))
chk = importlib.util.module_from_spec(spec)
spec.loader.exec_module(chk)

CASES = [
    ('zero origin, inside',        '0 0 100 100',       10,  50, True),
    ('zero origin, past the side', '0 0 100 100',      -30,  50, False),
    ('negative origin, inside',    '-215 -10 982 531', -209,  80, True),
    ('negative origin, outside',   '-215 -10 982 531', -260,  80, False),
    ('negative origin, right ok',  '-215 -10 982 531',  700,  80, True),
    ('negative origin, right out', '-215 -10 982 531',  780,  80, False),
]


def svg(viewbox, x, y, label):
    # a short single glyph keeps the box predictable: ~7 units wide at font-size 10, so a case
    # that is meant to sit inside does not fail because its own name is long
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s">'
            '<text x="%g" y="%g" font-size="10" text-anchor="start" fill="#000">A</text>'
            '</svg>' % (viewbox, x, y))


def main():
    items = [{'file': 'test-clips.js', 'sec': name, 'svg': svg(vb, x, y, name)}
             for name, vb, x, y, _ in CASES]
    boxes = chk.measure_labels(items)
    if boxes is None:
        print('test-clips: no headless browser - R6 cannot be tested here')
        return 2
    by_name = {}
    for b in boxes:
        by_name.setdefault(b['s'], []).append(b)
    bad = 0
    for name, vb, x, y, should_pass in CASES:
        got = by_name.get(name)
        if not got:
            print('  MISSING  %-30s the browser measured nothing for this case' % name)
            bad += 1
            continue
        side = chk.clip_verdict(got[0])
        passed = not side
        ok = (passed == should_pass)
        print('  %-8s %-30s viewBox=%-16s x=%-6g %s'
              % ('ok' if ok else 'FAIL', name, vb, x,
                 'inside' if passed else 'refused: ' + ', '.join(side)))
        if not ok:
            bad += 1
    print('test-clips: %d of %d cases behave' % (len(CASES) - bad, len(CASES)))
    return 0 if bad == 0 else 1


if __name__ == '__main__':
    sys.exit(main())
