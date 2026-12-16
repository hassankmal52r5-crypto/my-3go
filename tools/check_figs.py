#!/usr/bin/env python3
"""check_figs.py - catch figures that render another slide's picture.

check_lecture.py compares slide text, so both of these pass it silently:

  1. an alias: FIGDATA["X_n"] = FIGDATA["Y_m"] where the names differ, so one slide
     renders another lecture's or another slide's image
  2. the same FIGDATA key defined in two figure files that both load; the later
     script in index.html wins, so a drawn illustration can overwrite a real crop
     (or one bundle can overwrite another)

usage: python3 tools/check_figs.py [www_dir] [--allow PATH] [--quiet]

www_dir defaults to the repo root and must contain index.html: the script order
there is the load order the app uses. Exit status is 1 when either count is
non-zero, so a build cannot pass quietly with one of these in it.

Slides that genuinely share one image go in the allow-list, one entry per line:

  alias  tech12_4=tech11_4      # a key may be assigned from another key
  share  tech18_5               # a key may be defined in more than one file

Lines starting with # are ignored.
"""
import os
import re
import sys

ALIAS = re.compile(
    r"""FIGDATA\s*\[\s*(["'])([^"']+)\1\s*\]\s*=\s*FIGDATA\s*\[\s*(["'])([^"']+)\3\s*\]""")
DEF = re.compile(r"""FIGDATA\s*\[\s*(["'])([^"']+)\1\s*\]\s*=""")
SRC = re.compile(r"""<script[^>]*\bsrc=["']([^"']+\.js)(?:\?[^"']*)?["']""")
FIG = re.compile(r"^(?:figs|clark_figs)")


def load_allow(path):
    alias, share = set(), set()
    if not path or not os.path.exists(path):
        return alias, share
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
    return alias, share


def load_order(www):
    """Figure files in the order index.html loads them."""
    index = os.path.join(www, "index.html")
    if not os.path.exists(index):
        raise SystemExit("check_figs: no index.html in %s - cannot know the load order" % www)
    with open(index, encoding="utf-8", errors="replace") as fh:
        html = fh.read()
    order = []
    for name in SRC.findall(html):
        name = name.split("?")[0].lstrip("./")
        if FIG.match(os.path.basename(name)) and name not in order:
            order.append(name)
    return [n for n in order if os.path.exists(os.path.join(www, n))]


def main(argv):
    www, allow_path, quiet = ".", None, False
    it = iter(argv)
    for a in it:
        if a == "--allow":
            allow_path = next(it, None)
        elif a == "--quiet":
            quiet = True
        elif not a.startswith("-"):
            www = a
    allow_alias, allow_share = load_allow(allow_path)

    order = load_order(www)
    if not order:
        raise SystemExit("check_figs: no figure files listed in %s/index.html" % www)

    aliases, defs = [], {}
    for name in order:
        with open(os.path.join(www, name), encoding="utf-8", errors="replace") as fh:
            text = fh.read()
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

    if not quiet:
        print("figures: %d alias(es), %d shared-key collision(s) across %d files"
              % (len(aliases), len(shared), len(order)))
        for name, key, target in aliases:
            print("  alias  %s: %s = %s" % (name, key, target))
        for key, files, winner in shared:
            print("  shared %s: %s -> %s wins" % (key, " + ".join(files), winner))
        if aliases or shared:
            print("  fix the file, or allow-list the slide in tools/figs_alias_allow.txt")
    return 1 if (aliases or shared) else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
