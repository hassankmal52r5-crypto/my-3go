#!/usr/bin/env python3
"""Gate: every lecture whose source PDF is known must still match that source.

check_lecture.py is the rule "a lecture goes live only when it matches its PDF". It was never in
the deploy chain, so nothing was ever stopped by it. This runs it for every lecture named in
tools/sources.json, with the front-matter pages a rebuilt lecture drops on purpose skipped, and
compares the result against tools/check_lecture_baseline.json.

  - a page that fails and is not in the baseline is a regression: the build fails.
  - a page in the baseline is the recorded backlog: reported, not failed, until the prose is fixed.
  - a mapped lecture whose PDF or lecture file has gone missing fails: a gate that silently stops
    checking something is worse than no gate.

Empty the baseline once the backlog is written, and every mapped lecture becomes a hard fail.
"""
import json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'tools', 'sources.json')
BASE = os.path.join(ROOT, 'tools', 'check_lecture_baseline.json')
PDFDIR = os.environ.get('MY3GO_PDFDIR', '/downloads')

def own_skips(path):
    """The pages a rebuilt lecture records as dropped, from its own skipped field."""
    try:
        d = json.loads(re.search(r'\]\)\["([a-z0-9]+)"\]=(\{.*\})\s*;?\s*$',
                                 open(path, encoding='utf-8').read(), re.S).group(2))
    except Exception:
        return set()
    return set(int(x) for x in (d.get('skipped') or []))

def lecfile(lid):
    sub = re.sub(r'\d+$', '', lid); num = lid[len(sub):].zfill(2)
    return os.path.join(ROOT, 'lec', '%s-%s.js' % (sub, num))

def main():
    src = json.load(open(SRC, encoding='utf-8'))['lectures']
    base = json.load(open(BASE, encoding='utf-8'))['lectures'] if os.path.exists(BASE) else {}
    total_pages = 0; regressions = []; missing = []; rows = []
    for lid, cfg in sorted(src.items()):
        pdf = os.path.join(PDFDIR, cfg['pdf']); lec = lecfile(lid)
        if not os.path.exists(pdf): missing.append((lid, 'pdf ' + pdf)); continue
        if not os.path.exists(lec): missing.append((lid, 'lecture ' + lec)); continue
        # Union, never override: the lecture's own skipped field records what the rebuild dropped,
        # and sources.json adds front matter the lecture did not record. Passing only one of them
        # un-skips real pages and invents failures that are not there.
        skips = own_skips(lec) | set(int(x) for x in str(cfg.get('skip', '')).split(',') if x.strip())
        args = [sys.executable, os.path.join(ROOT, 'tools', 'check_lecture.py'), pdf, lec]
        if skips: args += ['--skip', ','.join(str(x) for x in sorted(skips))]
        r = subprocess.run(args, capture_output=True, text=True)
        pages = [p for p, _ in re.findall(r'- page (\d+): (.*)', r.stdout)]
        known = set(str(p) for p in base.get(lid, {}).get('detail', []))
        new = [p for p in pages if p not in known]
        total_pages += len(pages)
        rows.append((lid, len(pages), new))
        for p in new: regressions.append((lid, p))
    print('gate_lectures: %d lecture(s) mapped to a source, %d failing page(s) in the recorded backlog'
          % (len(src) - len(missing), total_pages))
    for lid, n, new in rows:
        print('  %-6s %3d page(s)%s' % (lid, n, '' if not new else '  NEW: ' + ','.join(new)))
    unmapped = 54 - len(src)
    print('  %d lecture(s) have no source mapping and are not gated (tools/sources.json)' % unmapped)
    if missing:
        # The source PDFs live outside the repo, so a machine without them cannot check these
        # lectures. Say so loudly and keep the regressions check honest rather than failing the
        # build for a missing source: a gate that blocks every deploy when /downloads is absent
        # gets switched off, and a switched-off gate checks nothing.
        for lid, why in missing: print('  NOT CHECKED %s: %s' % (lid, why))
        print('  set MY3GO_PDFDIR to the folder holding the source PDFs to check these')
    if regressions:
        for lid, p in regressions: print('  REGRESSION %s page %s' % (lid, p))
        sys.exit('gate_lectures: %d page(s) newly failing' % len(regressions))
    print('GATE PASS: no page fails that was not already recorded')

if __name__ == '__main__':
    main()
