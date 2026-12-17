#!/usr/bin/env python3
"""stage3_fetch.py - stop loading every figure pack at page load.

Runs after stage2_split.py. What it changes:

  1. the per-lecture packs leave index.html: a lecture's packs are fetched when the
     lecture is opened, by figload.js, from the packs list the splitter wrote into
     lec/manifest.js
  2. figload.js is registered in the page
  3. a pack that no longer holds an accepted payload loses its script tag, so the
     rejected generated figures stop being downloaded (their files stay in the repo)
  4. sw.js stops precaching the per-lecture packs and the dropped ones: they are
     cached when a lecture first fetches them, which is what keeps an opened lecture
     working offline

usage: python3 stage3_fetch.py [--dry]
"""
import os
import re
import sys

ROOT = os.path.abspath(os.environ.get("REPO", os.getcwd()))
os.chdir(ROOT)
DRY = "--dry" in sys.argv

LINE = re.compile(rb'^FIGDATA\["([^"]+)"\]="data:', re.M)
OBJ = re.compile(rb'"([^"]+)"\s*:\s*"data:')
TAG = re.compile(r'<script src="([^"?]+\.js)(?:\?[^"]*)?"[^>]*></script>')


def main():
    import json
    excluded = set()
    if os.path.exists("tools/figures_accepted.json"):
        for f in json.load(open("tools/figures_accepted.json", encoding="utf-8")).get("figures", []):
            if f.get("key") and f.get("state") in ("rejected", "accepted-unwired", "superseded-by-code"):
                excluded.add(f["key"])

    html = open("index.html", encoding="utf-8").read()
    tags = [m.group(1) for m in TAG.finditer(html)]

    drop = []
    for p in tags:
        if p.startswith("figs_lec_"):
            drop.append(p)
            continue
        if not p.endswith(".js") or not (p.startswith("figs") or p == "clark_figs.js"):
            continue
        if not os.path.exists(p):
            continue
        if p == "figs2.js":
            # keep: it carries the PICS2 slideshow lists and the slide crops those
            # lists name. The rejected figures are the generated copies in figs_gen*,
            # and those are what must stop loading, not the real crops.
            continue
        d = open(p, "rb").read()
        ks = set(m.group(1).decode() for m in LINE.finditer(d))
        ks |= set(m.group(1).decode() for m in OBJ.finditer(d))
        accepted = ks - excluded
        if not accepted:
            drop.append(p)

    print("dropped from the page (%d): %s" % (len(drop), ", ".join(sorted(drop))))
    for p in drop:
        html = re.sub(r'<script src="%s\?v=\d+" defer></script>' % re.escape(p), "", html)
        html = re.sub(r'<script src="%s" defer></script>' % re.escape(p), "", html)

    if 'src="figload.js' not in html:
        anchor = '<script src="tap.js?v=1" defer></script>'
        if anchor not in html:
            sys.exit("cannot find the tap.js tag to register figload.js beside")
        html = html.replace(anchor, anchor + '<script src="figload.js?v=1" defer></script>', 1)
    if DRY:
        return
    open("index.html", "w", encoding="utf-8").write(html)

    sw = open("sw.js", encoding="utf-8").read()
    for p in drop:
        sw = sw.replace('"%s", ' % p, "").replace('"%s",' % p, "")
    # the fallback TAG that injects packs into an older cached shell: keep its own
    # list, minus the packs that no longer load
    mt = re.search(r"const TAG = (.*?);\n", sw)
    if mt:
        names = re.findall(r'src="([^"]+)"', mt.group(1))
        keep = [n for n in names if n not in drop]
        parts = []
        for n in keep:
            parts.append("'<script src=\"" + n + "\" defer></' + 'script>'")
        sw = sw[:mt.start()] + "const TAG = " + " + ".join(parts) + ";\n" + sw[mt.end():]
    open("sw.js", "w", encoding="utf-8").write(sw)

    left = [t for t in TAG.findall(html) if t.startswith("figs")]
    print("figure packs still in the page: %d" % len(left))
    print("figs_lec entries left in sw.js: %d" % sw.count("figs_lec_"))
    print("OK")


if __name__ == "__main__":
    main()
