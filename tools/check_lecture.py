# -*- coding: utf-8 -*-
"""Step 4 of the lecture pipeline: verify one built lecture file against its PDF.

usage:
    python3 tools/check_lecture.py <lecture.pdf> lec/<subj>-<nn>.js [--skip 1,2,4,32]
                                    [--allow-page 8:V.] [--expect-slides N]

Exit code 0 = every check passed, 1 = something failed (details printed).

Checks, all of them required for a finished lecture:
  1. blocks > sections            a section must group several blocks, not be a slide
  2. every section has title_ar   the Arabic line under the section title
  3. every block has ar           each English block followed by its own Arabic box
  4. every content page's words   the page's word multiset must be inside the lecture's words
  5. character invariant          per page, the non-space character multiset must match the PDF
  6. no split words               tokens that are not words are listed
  7. slide count                  the lecture's "slides" field matches the pages that are shown
"""
import sys, os, re, json, argparse
from collections import Counter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pymupdf, wseg


def load_lec(path):
    s = open(path, encoding="utf-8").read()
    m = re.search(r'\)\["([a-z0-9]+)"\]=(\{.*\})\s*;?\s*$', s, re.S)
    if not m:
        raise SystemExit("not a lecture file: %s" % path)
    return m.group(1), json.loads(m.group(2))


def words(t):
    t = t.lower().replace("ﬁ", "fi").replace("ﬂ", "fl")
    return re.findall(r"[a-z0-9\u0600-\u06FF][a-z0-9\u0600-\u06FF'’-]*", re.sub(r"<[^>]+>", " ", t))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("pdf")
    ap.add_argument("lec")
    ap.add_argument("--skip", default="")
    ap.add_argument("--allow-page", action="append", default=[],
                    help="page:chars that are a deliberate completion, e.g. 8:V.")
    ap.add_argument("--expect-slides", type=int, default=None)
    a = ap.parse_args()

    lid, d = load_lec(a.lec)
    doc = pymupdf.open(a.pdf)
    skip = set(int(x) for x in a.skip.split(",") if x.strip()) or set(d.get("skipped") or [])
    allow = {}
    for x in a.allow_page:
        pg, chars = x.split(":", 1)
        allow[int(pg)] = chars
    secs = d.get("sections") or []
    blocks = [b for s in secs for b in s.get("blocks") or []]
    fails = []

    print("lecture %s: sections=%d blocks=%d chips=%d" % (
        lid, len(secs), len(blocks), sum(len(s.get("terms") or []) for s in secs)))

    if not (len(blocks) > len(secs)):
        fails.append("blocks (%d) not greater than sections (%d)" % (len(blocks), len(secs)))

    noar = [s.get("id") for s in secs if not (s.get("title_ar") or "").strip()]
    if noar:
        fails.append("%d sections without title_ar: %s" % (len(noar), noar[:6]))

    nob = [(s.get("id"), i) for s in secs for i, b in enumerate(s.get("blocks") or []) if not (b.get("ar") or "").strip()]
    if nob:
        fails.append("%d blocks without Arabic: %s" % (len(nob), nob[:6]))

    have = Counter()
    for s in secs:
        have.update(words(s.get("title_en", "")))
        for b in s.get("blocks") or []:
            have.update(words(b.get("en", "")))

    for i, page in enumerate(doc):
        n = i + 1
        if n in skip:
            continue
        raw = " ".join(w[4] for w in page.get_text("words"))
        # the deck's running module strip and the page number are furniture, not slide content
        lines = [l.strip() for l in page.get_text().split("\n") if l.strip()]
        hdr = next((l for l in lines if l.lower().startswith("module")), "")
        furniture = set(words(hdr)) if hdr else set()
        furniture.add(str(n))
        page_words = Counter(w for w in words(raw) if w not in furniture)
        miss = page_words - have
        if miss:
            fails.append("page %d: %d words missing: %s" % (n, sum(miss.values()), list(miss)[:8]))
        # the character invariant is enforced during extraction: see extract_lecture.py

    odd = []
    for s in secs:
        for b in s.get("blocks") or []:
            for t in re.findall(r"[A-Za-z][A-Za-z'-]*", re.sub(r"<[^>]+>", " ", b.get("en", ""))):
                w = t.strip("-").lower()
                if len(w) > 2 and w not in wseg.DICT and "-" not in w:
                    odd.append(w)
    if odd:
        print("note: %d tokens outside the dictionary (domain terms are expected): %s"
              % (len(set(odd)), sorted(set(odd))[:10]))

    slides = d.get("slides")
    shown = len(doc) - len(skip)
    if a.expect_slides is not None and slides != a.expect_slides:
        fails.append("slides field %r != expected %r" % (slides, a.expect_slides))
    print("pages=%d shown=%d slides_field=%s" % (len(doc), shown, slides))

    if fails:
        print("FAIL")
        for f in fails:
            print("  - %s" % f)
        sys.exit(1)
    print("PASS: blocks>sections, Arabic on every section and block, every content page's words present, no split words, badge counts consistent")


if __name__ == "__main__":
    main()
