#!/usr/bin/env python3
"""Build gate/pages.json: the text of every source page, for the felt gate.

Run this on a machine that has the lecture PDFs and pdftotext. The output is
committed so CI needs neither. Regenerate whenever a source deck changes.

usage: python3 gate/build-pages.py /downloads gate/pages.json
"""
import glob, json, os, re, subprocess, sys

SRC = sys.argv[1] if len(sys.argv) > 1 else '/downloads'
OUT = sys.argv[2] if len(sys.argv) > 2 else 'gate/pages.json'

def flat(s):
    """lowercase, letters and digits only: immune to line breaks and punctuation,
    which is what PDF text layers do to words like 'cassette'."""
    return re.sub(r'[^a-z0-9]', '', s.lower())

def words(s):
    return len(re.findall(r'[A-Za-z]{2,}', s))

decks = {}
for path in sorted(glob.glob(os.path.join(SRC, '*.pdf'))):
    name = os.path.basename(path)
    txt = subprocess.run(['pdftotext', '-q', path, '-'], capture_output=True, text=True).stdout
    pages = txt.split('\f')
    if pages and not pages[-1].strip():
        pages = pages[:-1]
    entry = {'pages': {}, 'title_pages': []}
    for i, p in enumerate(pages, 1):
        entry['pages'][str(i)] = flat(p)
        # a page carrying almost no prose is a cover: it can never be a plate's page
        if words(p) <= 25:
            entry['title_pages'].append(i)
    decks[name] = entry

json.dump({'generated_by': 'gate/build-pages.py', 'decks': decks},
          open(OUT, 'w'), separators=(',', ':'), sort_keys=True)
total = sum(len(d['pages']) for d in decks.values())
print('%d decks, %d pages -> %s (%.1f KB)' % (len(decks), total, OUT, os.path.getsize(OUT) / 1024))
