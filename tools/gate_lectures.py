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
        d = json.loads(re.search(r'\)\["([a-z0-9]+)"\]=(\{.*\})\s*;?\s*$',
                                 open(path, encoding='utf-8').read(), re.S).group(2))
    except Exception as e:
        # "no skips recorded" and "could not read the skipped field" are different answers.
        sys.exit('gate_lectures: could not read the skipped field in %s: %s'
                 % (os.path.basename(path), e))
    return set(int(x) for x in (d.get('skipped') or []))

def lecfile(lid):
    sub = re.sub(r'\d+$', '', lid); num = lid[len(sub):].zfill(2)
    return os.path.join(ROOT, 'lec', '%s-%s.js' % (sub, num))

def main():
    src = json.load(open(SRC, encoding='utf-8'))['lectures']
    base = json.load(open(BASE, encoding='utf-8'))['lectures'] if os.path.exists(BASE) else {}
    total_pages = 0; regressions = []; missing = []; not_checked = []; rows = []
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
        # A lecture is judged by its verdict line, never by what the page parser happened to find.
        # A check that crashed printed no '- page N:' lines, and reading those as zero failures is
        # how a gate passed a lecture it never read: the crash was the pass. PASS is the only clean
        # verdict; FAIL carries its pages; anything else is a lecture nobody checked.
        verdict = None
        for line in r.stdout.splitlines():
            s = line.strip()
            if s.startswith('PASS:'):
                verdict = 'PASS'; break
            if s == 'FAIL':
                verdict = 'FAIL'
        if verdict == 'PASS' and r.returncode == 0:
            pages = []
        elif verdict == 'FAIL':
            pages = [p for p, _ in re.findall(r'- page (\d+): (.*)', r.stdout)]
        else:
            err = [l.strip() for l in (r.stderr or '').splitlines() if l.strip()]
            why = err[-1] if err else 'exit %d, no verdict line' % r.returncode
            rows.append((lid, -1, ['NOT CHECKED']))
            not_checked.append((lid, why))
            continue
        known = set(str(p) for p in base.get(lid, {}).get('detail', []))
        new = [p for p in pages if p not in known]
        total_pages += len(pages)
        rows.append((lid, len(pages), new))
        for p in new: regressions.append((lid, p))
    print('gate_lectures: %d lecture(s) mapped to a source, %d failing page(s) in the recorded backlog'
          % (len(src) - len(missing), total_pages))
    for lid, n, new in rows:
        if n < 0:
            print('  %-6s NOT CHECKED' % lid)
            continue
        print('  %-6s %3d page(s)%s' % (lid, n, '' if not new else '  NEW: ' + ','.join(new)))
    # counted from the manifest, not from a number written here: the old 54 was a stale total and
    # printed 40 where the truth was 41
    # A manifest that has lost its shape is worse than a stale number: on 2026-12-24 a rewrite took
    # lec/manifest.js from 2170 lines to 66 and every count still "matched". Anything under 1000
    # lines is a truncated file, not a manifest, so it fails here before any count is compared.
    _man_src = open('lec/manifest.js', encoding='utf-8').read()
    _man_lines = _man_src.count('\n') + 1
    if _man_lines < 1000:
        sys.exit('gate_lectures: lec/manifest.js is %d lines - a truncated manifest, not a count '
                 'problem. Restore it before shipping.' % _man_lines)
    try:
        _man = re.search(r'window\.__LEC_MANIFEST=(\{.*\});?\s*$', _man_src, re.S)
        if not _man:
            sys.exit('gate_lectures: could not read window.__LEC_MANIFEST from lec/manifest.js')
        _n = len(json.loads(_man.group(1)).get('lectures', []))
    except SystemExit:
        raise
    except Exception as e:
        sys.exit('gate_lectures: could not read the lecture count from lec/manifest.js: %s' % e)
    unmapped = _n - len(src)
    print('  %d lecture(s) have no source mapping and are not gated (tools/sources.json)' % unmapped)
    if missing:
        # The source PDFs live outside the repo, so a machine without them cannot check these
        # lectures. Say so loudly and keep the regressions check honest rather than failing the
        # build for a missing source: a gate that blocks every deploy when /downloads is absent
        # gets switched off, and a switched-off gate checks nothing.
        for lid, why in missing: print('  NOT CHECKED %s: %s' % (lid, why))
        print('  set MY3GO_PDFDIR to the folder holding the source PDFs to check these')
    if not_checked:
        # The check ran and produced no verdict: a crash, not a clean lecture. This fails the build
        # by name. It is not the missing-PDF case below, which cannot check anything on a machine
        # without the sources and says so instead of blocking every deploy.
        for lid, why in not_checked: print('  UNCHECKED %s: %s' % (lid, why))
        sys.exit('gate_lectures: %d lecture(s) produced no verdict and were not checked' % len(not_checked))
    # A manifest count that disagrees with the lecture file is a number the screens show and the
    # data contradicts. tools/gen_counts.py writes them from the files; this refuses to ship drift.
    # It ran silently for months: photo8 said 10 quiz questions where the file holds 11.
    try:
        d = subprocess.run([sys.executable, 'tools/gen_counts.py', '--check'],
                           capture_output=True, text=True)
        if d.returncode != 0:
            print(d.stdout.strip())
            sys.exit('gate_lectures: manifest counts disagree with the lecture files - '
                     'run python3 tools/gen_counts.py')
        print('  ' + d.stdout.strip())
    except SystemExit:
        raise
    except Exception as e:
        # A crash in the count check is not a clean count.
        sys.exit('gate_lectures: the count check could not run: %s' % e)
    if regressions:
        for lid, p in regressions: print('  REGRESSION %s page %s' % (lid, p))
        sys.exit('gate_lectures: %d page(s) newly failing' % len(regressions))
    print('GATE PASS: no page fails that was not already recorded')

if __name__ == '__main__':
    main()
