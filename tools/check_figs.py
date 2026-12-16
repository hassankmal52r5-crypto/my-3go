#!/usr/bin/env python3
"""check_figs.py - catch figures that render the wrong picture, and busters that did not move.

check_lecture.py compares slide text, so all of these pass it silently:

  1. an alias: FIGDATA["X_n"] = FIGDATA["Y_m"] where the names differ, so one slide
     renders another lecture's or another slide's image
  2. the same FIGDATA key defined in two figure files that both load; the later
     script in index.html wins, so a drawn illustration can overwrite a real crop
     (or one bundle can overwrite another)
  3. a figure file whose bytes changed while its ?v= in index.html stayed the same,
     so a phone that already has the old copy keeps showing it
  4. a generated-illustration file defining a key for a slide that already has a real
     crop - in a subject bundle or in the page's own PICS list - so a drawing stands
     in for the picture that exists

usage: python3 tools/check_figs.py [www_dir] [--allow PATH] [--baseline PATH]
                                   [--update-baseline] [--quiet]

www_dir defaults to the repo root and must contain index.html: the script order
there is the load order the app uses. Exit status is 1 when any count is non-zero,
so a build cannot pass quietly with one of these in it.

Slides that genuinely share one image go in the allow-list, one entry per line:

  alias  tech12_4.webp=tech11_4.webp   # identical embedded image, md5 b5c29dbf...
  share  tech18_5.webp                 # why both files may define it
  crop   tech18_5.webp                 # why a drawing may stand in for a real crop

Lines starting with # are ignored.

The buster baseline (tools/figs_busters.json) records each figure file's md5 next to
the ?v= index.html gives it. After changing a figure file AND bumping its buster, run
with --update-baseline to record the new pair.
"""
import hashlib
import json
import os
import re
import sys

ALIAS = re.compile(
    r"""FIGDATA\s*\[\s*(["'])([^"']+)\1\s*\]\s*=\s*FIGDATA\s*\[\s*(["'])([^"']+)\3\s*\]""")
DEF = re.compile(r"""FIGDATA\s*\[\s*(["'])([^"']+)\1\s*\]\s*=""")
SRC = re.compile(r"""<script[^>]*\bsrc=["']([^"']+\.js)(?:\?([^"']*))?["']""")
FIG = re.compile(r"^(?:figs|clark_figs)")


def load_allow(path):
    alias, share, crop = set(), set(), set()
    if not path or not os.path.exists(path):
        return alias, share, crop
    with open(path, encoding="utf-8") as fh:
        for line in fh:
            line = line.split("#", 1)[0].strip()
            if not line:
                continue
            kind, _, rest = line.partition(" ")
            rest = rest.strip()
            if kind == "alias" and "=" in rest:
                a, _, b = rest.partition("=")
                alias.add((a.strip(), b.strip()))
            elif kind == "share":
                share.add(rest)
            elif kind == "crop":
                crop.add(rest.split("=")[0].strip())
    return alias, share, crop


def load_order(www):
    """Figure files in the order index.html loads them, with their ?v= value."""
    index = os.path.join(www, "index.html")
    if not os.path.exists(index):
        raise SystemExit("check_figs: no index.html in %s - cannot know the load order" % www)
    with open(index, encoding="utf-8", errors="replace") as fh:
        html = fh.read()
    order, versions = [], {}
    for name, query in SRC.findall(html):
        name = name.split("?")[0].lstrip("./")
        if not FIG.match(os.path.basename(name)):
            continue
        if name not in order:
            order.append(name)
        m = re.search(r"(?:^|&)v=([^&]*)", query or "")
        if m:
            versions[name] = m.group(1)
    return [n for n in order if os.path.exists(os.path.join(www, n))], versions


def md5_of(path):
    h = hashlib.md5()
    with open(path, "rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def main(argv):
    www, allow_path, base_path, update, quiet = ".", None, None, False, False
    it = iter(argv)
    for a in it:
        if a == "--allow":
            allow_path = next(it, None)
        elif a == "--baseline":
            base_path = next(it, None)
        elif a == "--update-baseline":
            update = True
        elif a == "--quiet":
            quiet = True
        elif not a.startswith("-"):
            www = a
    base_path = base_path or os.path.join(os.path.dirname(os.path.abspath(__file__)),
                                          "figs_busters.json")
    allow_alias, allow_share, allow_crop = load_allow(allow_path)

    order, versions = load_order(www)
    if not order:
        raise SystemExit("check_figs: no figure files listed in %s/index.html" % www)

    aliases, defs, digests = [], {}, {}
    for name in order:
        path = os.path.join(www, name)
        with open(path, encoding="utf-8", errors="replace") as fh:
            text = fh.read()
        digests[name] = md5_of(path)
        for m in ALIAS.finditer(text):
            key, target = m.group(2), m.group(4)
            if key != target and (key, target) not in allow_alias:
                aliases.append((name, key, target))
        for m in DEF.finditer(text):
            defs.setdefault(m.group(2), [])
            if name not in defs[m.group(2)]:
                defs[m.group(2)].append(name)

    shared = []
    for key, files in defs.items():
        if len(files) > 1 and key not in allow_share:
            files = sorted(files, key=order.index)
            shared.append((key, files, files[-1]))

    # rule 4: a drawing where a real crop exists. The inventory is every key the subject
    # bundles define, plus the page's own PICS list of slide crops.
    bundle_keys = set()
    for name in order:
        if re.match(r"^figs_gen", os.path.basename(name)) or os.path.basename(name) == "clark_figs.js":
            continue
        with open(os.path.join(www, name), encoding="utf-8", errors="replace") as fh:
            bundle_keys |= set(m.group(2) for m in DEF.finditer(fh.read()))
    with open(os.path.join(www, "index.html"), encoding="utf-8", errors="replace") as fh:
        html = fh.read()
    pics = re.search(r"const PICS\s*=\s*(\{.*?\});\n", html, re.S)
    if pics:
        bundle_keys |= set(re.findall(r'"([A-Za-z0-9_]+\.webp)"', pics.group(1)))
    shadows = []
    for name in order:
        if not re.match(r"^figs_gen", os.path.basename(name)):
            continue
        with open(os.path.join(www, name), encoding="utf-8", errors="replace") as fh:
            for m in DEF.finditer(fh.read()):
                key = m.group(2)
                if key in bundle_keys and key not in allow_crop:
                    shadows.append((name, key))

    # a changed figure file with an unchanged buster keeps serving the old copy from a phone
    stale = []
    baseline = {}
    if os.path.exists(base_path):
        with open(base_path, encoding="utf-8") as fh:
            baseline = json.load(fh)
    for name in order:
        was = baseline.get(name)
        if was and was.get("md5") != digests[name] and was.get("v") == versions.get(name):
            stale.append((name, was.get("v")))
    if update:
        with open(base_path, "w", encoding="utf-8") as fh:
            json.dump({n: {"md5": digests[n], "v": versions.get(n)} for n in order},
                      fh, indent=1, sort_keys=True)
            fh.write("\n")

    if not quiet:
        print("figures: %d alias(es), %d shared-key collision(s), %d crop-shadow(s), %d unbumped"
              " change(s) across %d files"
              % (len(aliases), len(shared), len(shadows), len(stale), len(order)))
        for name, key, target in aliases:
            print("  alias  %s: %s = %s" % (name, key, target))
        for key, files, winner in shared:
            print("  shared %s: %s -> %s wins" % (key, " + ".join(files), winner))
        for name, key in shadows:
            print("  shadow %s: %s is drawn although a real crop of that slide exists" % (name, key))
        for name, v in stale:
            print("  unbumped %s: bytes changed, ?v= still %s" % (name, v))
        if aliases or shared or shadows or stale:
            print("  fix the file, bump the ?v= in index.html, or allow-list the slide in"
                  " tools/figs_alias_allow.txt")
    return 1 if (aliases or shared or shadows or stale) else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
