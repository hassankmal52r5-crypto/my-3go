# -*- coding: utf-8 -*-
"""check_slides.py - find figure cards that reproduce a whole slide instead of one object.

WHY THIS EXISTS. The 13:41 check scanned the raster payloads in the packs for a purple
template band down a crop edge. That population is "images stored in the packs", not
"figures the app draws": bio-01 and bio-02 carry no raster payload at all, so no result it
could ever print describes them. This check reads the figure cards themselves.

WHAT IT LOOKS FOR. A whole-slide reproduction carries the slide's own running prose inside
the card, wrapped across consecutive text lines, which a crop or a drawn diagram does not.
The test is a sentence continued from one line to the next: a line that ends without
punctuation, followed by a line that starts with a lower-case word.

WHAT IT DOES NOT PROVE. Prose inside a card is necessary for a slide reproduction but not
sufficient: a heavily annotated diagram carries explanatory sentences too. So this is a
review list, not a gate. Confirming a hit needs the card in front of an eye.

Usage: python3 tools/check_slides.py [--verbose]
"""
import re, json, os, sys, glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKIP = {'loader', 'manifest'}
VERBOSE = '--verbose' in sys.argv


def wrapped_sentence(texts):
    """lines where a sentence runs on from one text element to the next"""
    hits = 0
    for a, b in zip(texts, texts[1:]):
        a, b = a.strip(), b.strip()
        if not a or not b:
            continue
        if len(a.split()) < 3 or len(b.split()) < 2:
            continue
        first = b.split()[0]
        if not a.endswith(('.', ':', ';', '?', '!', '؟')) and first[:1].islower():
            hits += 1
    return hits


def main():
    rows, tot, flagged = [], 0, 0
    for f in sorted(glob.glob(os.path.join(ROOT, 'lec', '*.js'))):
        name = os.path.basename(f)[:-3]
        if name in SKIP:
            continue
        try:
            d = json.loads(re.search(r'(\["[a-z0-9-]+"\]\s*=\s*)(\{.*\})(\s*;?\s*)$',
                                     open(f, encoding='utf-8').read(), re.S).group(2))
        except Exception as e:
            print('  UNREADABLE %s: %s' % (name, e))
            continue
        nfig, hits = 0, []
        for sec in d.get('sections') or []:
            for i, b in enumerate(sec.get('blocks') or []):
                html = b.get('en') or ''
                for m in re.finditer(r'<div[^>]*class="(?:svgfig|pic)"[^>]*>(.*?)(?=<div class="figcap"|$)', html, re.S):
                    nfig += 1
                    card = m.group(1)
                    texts = [re.sub(r'<[^>]+>', '', t) for t in re.findall(r'<text[^>]*>([^<]*)</text>', card)]
                    n = wrapped_sentence(texts)
                    if n:
                        sample = next((t for t in texts if len(t.split()) >= 4), '')[:60]
                        hits.append((sec['id'], i, n, sample))
        tot += nfig
        flagged += len(hits)
        rows.append((name, nfig, hits))
    print('%-10s %8s %8s' % ('lecture', 'cards', 'flagged'))
    for name, nfig, hits in rows:
        if hits:
            print('%-10s %8d %8d' % (name, nfig, len(hits)))
            if VERBOSE:
                for sec, i, n, sample in hits:
                    print('     %-9s blk %-2d %d wrapped line(s) | %s' % (sec, i, n, sample))
    print('TOTAL: %d figure cards, %d flagged, across %d lectures' % (tot, flagged, len(rows)))
    print('unit: a figure card is one svgfig or pic element; a flag is a card carrying prose '
          'that runs on from one text line to the next')


main()
