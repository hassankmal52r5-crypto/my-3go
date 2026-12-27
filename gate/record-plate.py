#!/usr/bin/env python3
"""Record a plate's provenance: the deck and page it was copied from.

The gate refuses a plate with no page, so this is the only way a plate gets in. It records the
page a human actually looked at, plus the image hash, so a redraw shows up as a changed plate.

  python3 gate/record-plate.py --lec photo-04 --sec 2 --plate felt_photo4_01.webp \
      --deck 4.pdf --page 8 --page-kind FIGURE

  # labels are read from the plate's entry in gate/provenance.json; pass --labels to replace
  # them (repeatable), or --labels-file with one label per line.

A page that is a title slide, or a page the deck does not have, is refused here too, so a
mistyped page cannot enter the record.
"""
import argparse, hashlib, json, os, sys

GATE = os.path.dirname(os.path.abspath(__file__))
PROV = os.path.join(GATE, 'provenance.json')
PAGES = os.path.join(GATE, 'pages.json')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--lec', required=True)
    ap.add_argument('--sec', required=True)
    ap.add_argument('--plate', required=True)
    ap.add_argument('--deck', required=True)
    ap.add_argument('--page', required=True)
    ap.add_argument('--page-kind', default='FIGURE',
                    choices=['FIGURE', 'LIST', 'TEXT', 'UNKNOWN'])
    ap.add_argument('--labels', action='append')
    ap.add_argument('--labels-file')
    ap.add_argument('--image', help='path to the plate image, to record its hash')
    a = ap.parse_args()

    pages = json.load(open(PAGES, encoding='utf-8'))['decks']
    if a.deck not in pages:
        sys.exit('refused: %r is not a deck in gate/pages.json' % a.deck)
    d = pages[a.deck]
    if a.page not in d['pages']:
        sys.exit('refused: %s has no page %s' % (a.deck, a.page))
    if a.page == '1' and 1 in (d.get('title_pages') or []):
        sys.exit('refused: %s p1 is a title slide - a cover is not a source' % a.deck)

    doc = json.load(open(PROV, encoding='utf-8'))
    hit = None
    for p in doc['plates']:
        if p['plate'] == a.plate:
            hit = p
            break
    if hit is None:
        hit = {'plate': a.plate, 'lec': a.lec, 'sec': a.sec, 'labels': []}
        doc['plates'].append(hit)

    hit.update({'deck': a.deck, 'page': a.page, 'page_kind': a.page_kind,
                'recorded': 'record-plate.py %s' % __import__('time').strftime('%Y-%m-%d'),
                'image_sha256': None})
    if a.labels_file:
        hit['labels'] = [l.strip() for l in open(a.labels_file, encoding='utf-8') if l.strip()]
    elif a.labels:
        hit['labels'] = a.labels
    if a.image:
        h = hashlib.sha256()
        with open(a.image, 'rb') as f:
            for chunk in iter(lambda: f.read(1 << 20), b''):
                h.update(chunk)
        hit['image_sha256'] = h.hexdigest()

    json.dump(doc, open(PROV, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('recorded %s -> %s p%s (%s), %d labels%s'
          % (a.plate, a.deck, a.page, a.page_kind, len(hit.get('labels') or []),
             ', sha256 ' + hit['image_sha256'][:12] if hit.get('image_sha256') else ''))
    print('now run: python3 gate/check.py --mode strict')
    return 0


if __name__ == '__main__':
    sys.exit(main())
