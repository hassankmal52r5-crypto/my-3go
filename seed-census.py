#!/usr/bin/env python3
"""Seed gate/page-callouts.json - the callout census for pages whose figure prints its
callouts inside the image, where no PDF text layer can see them.

One-off. Only rows the audit verified faithful today (verdict PASS) are transcribed, because
a census entry is a statement that a human read the page's figure and wrote down what it says.
Nothing is inferred: a page that was not verified stays out of the census, and its plates keep
being refused until someone looks at the page.

usage: python3 gate/seed-census.py PLATES_INDEX WORKLIST OUT
"""
import collections, json, sys

idx = json.load(open(sys.argv[1], encoding='utf-8'))
wl = json.load(open(sys.argv[2], encoding='utf-8'))
out = sys.argv[3]

labels = {(p['lec'], str(p['sec']).lstrip('s'), p['fig']): p.get('labels') or [] for p in idx}
census = collections.defaultdict(lambda: collections.defaultdict(list))
seeded = 0
for r in wl:
    if r.get('verdict') != 'PASS' or not r.get('page'):
        continue
    page = str(r['page']).lstrip('p')
    got = labels.get((r['lec'], str(r['sec']).lstrip('s'), r['plate'])) or []
    if not got:
        continue
    bucket = census[r['deck']][page]
    for l in got:
        if l not in bucket:
            bucket.append(l)
    seeded += 1

data = {d: dict(p) for d, p in census.items()}
json.dump({
    'note': ('Callouts printed inside a figure image, transcribed from the page by a human. '
             'A page absent here is not in the census and its plates are refused on labels.'),
    'pages': data,
}, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('%d verified rows -> census for %d decks / %d pages -> %s'
      % (seeded, len(data), sum(len(v) for v in data.values()), out))
