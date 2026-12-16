# -*- coding: utf-8 -*-
"""Step 1 of the lecture pipeline: one PDF -> its paragraph blocks, page by page.

usage:
    python3 tools/extract_lecture.py <lecture.pdf> <out.json> [--skip 1,2,4,32]

Writes {"pdf": ..., "pages": N, "skip": [...], "blocks": [{"page": n, "text": "..."}], "invariant": {...}}

The character invariant is asserted here: for every page, the multiset of non-space
characters in the extracted blocks must equal the multiset from pymupdf's raw words.
A page that fails is printed with the missing and extra characters and the script
exits non-zero, so a silent loss becomes an error at extraction time.

Deterministic: the same PDF gives the same block list every run. Run it twice and
compare the block count before writing any Arabic - re-segmenting later throws the
Arabic away.
"""
import sys, os, json, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pymupdf, wseg


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("pdf")
    ap.add_argument("out")
    ap.add_argument("--skip", default="", help="page numbers to leave out, comma separated")
    a = ap.parse_args()
    skip = set(int(x) for x in a.skip.split(",") if x.strip())
    doc = pymupdf.open(a.pdf)
    out = {"pdf": os.path.abspath(a.pdf), "pages": len(doc), "skip": sorted(skip),
           "blocks": [], "invariant": {"checked": 0, "failed": []}}
    for i, page in enumerate(doc):
        n = i + 1
        if n in skip:
            continue
        raw = "".join(w[4] for w in page.get_text("words"))
        t = wseg.page_text(page)
        t, _ = wseg.finalize(t, wseg.DICT)
        t = wseg.last_resort(t, wseg.DICT)
        out["invariant"]["checked"] += 1
        try:
            wseg.check_invariant(page, t)
        except AssertionError as e:
            out["invariant"]["failed"].append({"page": n, "detail": str(e)})
        for para in [p.strip() for p in t.split("\n") if p.strip()]:
            out["blocks"].append({"page": n, "text": para})
    json.dump(out, open(a.out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("%s: pages=%d skipped=%s blocks=%d" % (a.pdf, out["pages"], sorted(skip), len(out["blocks"])))
    if out["invariant"]["failed"]:
        for f in out["invariant"]["failed"]:
            print("  INVARIANT FAIL %s" % f["detail"])
        sys.exit(1)


if __name__ == "__main__":
    main()
