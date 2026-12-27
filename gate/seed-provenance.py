#!/usr/bin/env python3
"""Seed gate/provenance.json from the audit's 78-plate worklist.

One-off. The output is committed data; CI never runs this.

Input (not in the repo, kept by the audit):
  plates-index.json          182 plates with the labels the app draws over each one
  my3go-worklist-78.json     the 78 image-page plates with deck, page and page-kind as measured

A plate the worklist does not cover is seeded with no deck and no page on purpose. An inferred
page would launder a guess into a pass, which is the defect the gate exists to catch.

usage: python3 gate/seed-provenance.py PLATES_INDEX WORKLIST OUT
"""
import collections, json, sys

idx_path = sys.argv[1]
wl_path = sys.argv[2]
out_path = sys.argv[3]

idx = json.load(open(idx_path, encoding='utf-8'))
wl = json.load(open(wl_path, encoding='utf-8'))

by = collections.defaultdict(list)
for r in wl:
    by[(r['lec'], str(r['sec']).lstrip('s'), r['plate'])].append(r)

plates = []
for p in idx:
    key = (p['lec'], str(p['sec']).lstrip('s'), p['fig'])
    rec = by.get(key) or [x for k, v in by.items()
                          if k[0] == p['lec'] and k[2] == p['fig'] for x in v]
    page = deck = kind = verdict = None
    if rec:
        e = rec[0]
        deck = e.get('deck')
        page = str(e['page']).lstrip('p') if e.get('page') else None
        kind = e.get('page_kind')
        verdict = e.get('verdict')
    plates.append({
        'plate': p['fig'],
        'lec': p['lec'],
        'sec': p['sec'],
        'labels': [l for l in (p.get('labels') or []) if l],
        'deck': deck,
        'page': page,
        'page_kind': kind,
        'recorded': 'worklist-78:%s' % verdict if rec else 'none',
        'image_sha256': None,
    })

json.dump({
    'generated_by': 'gate/seed-provenance.py',
    'note': ('Every plate the app ships must appear here with the deck and page it was copied '
             'from. No page means no check, so the gate refuses it.'),
    'plates': plates,
}, open(out_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

c = collections.Counter('page' if p['page'] else 'no-page' for p in plates)
print('%d plates -> %s  %s' % (len(plates), out_path, dict(c)))
