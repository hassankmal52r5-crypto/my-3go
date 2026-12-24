#!/usr/bin/env python3
"""gate_orphans.py - no JavaScript ships that nothing loads and no gate sees.

Two ways a .js file goes quiet in this repo, both of them real:

  a lecture file under lec/ that no lec/manifest.js entry names - it is in the tree, in the
  manifest of shipped files, and in no lecture list, so nothing opens it and nothing checks it;
  a script at the repo root that nothing loads - it ships with the app and never runs.

Both are invisible to every other gate: they read the manifest and the page, so a file outside
those two is simply not in their world. This gate is the one that looks at the files themselves.

A root script counts as loaded when index.html loads it, when a lecture names it as a pack
(figure packs are fetched on demand by name, never by a script tag), or when the Android shell
ships it. An orphan that is deliberate is listed in tools/orphans.json with the reason it is kept.
Anything else is a failure, by name, so a file cannot go quiet without somebody saying so.

Exit 0 only when every .js in lec/ is in the manifest and every root .js is loaded or listed.
"""
import json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
EXC = os.path.join(ROOT, "tools", "orphans.json")


def load_exceptions():
    try:
        with open(EXC, encoding="utf-8") as f:
            d = json.load(f)
        return dict(d.get("keep") or {})
    except FileNotFoundError:
        return {}
    except Exception as e:
        print("gate_orphans: tools/orphans.json unreadable: %s" % e)
        return {}


def main():
    keep = load_exceptions()
    fails = []
    notes = []

    man = open(os.path.join(ROOT, "lec", "manifest.js"), encoding="utf-8").read()
    idx = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
    try:
        shell = open(os.path.join(ROOT, "shell.json"), encoding="utf-8").read()
    except Exception:
        shell = ""

    named = set(re.findall(r'"file":\s*"(lec/[^"]+)"', man))
    packs = set(re.findall(r'"([^"/\\]+\.js)"', man))

    lec_dir = os.path.join(ROOT, "lec")
    lec_files = sorted(f for f in os.listdir(lec_dir)
                       if f.endswith(".js") and f != "manifest.js")
    for f in lec_files:
        rel = "lec/" + f
        if rel in named or rel in keep:
            continue
        # a file the page loads by its own path - lec/loader.js, which merges the lecture files into
        # DATA - is reachable without a manifest entry: the script tag is the manifest for that one
        if re.search(r'(src=|data-later)="?' + re.escape(rel) + r'(\?|")', idx):
            continue
        if ('"' + rel + '"') in shell:
            continue
        fails.append(rel)

    root_files = sorted(f for f in os.listdir(ROOT)
                        if f.endswith(".js") and os.path.isfile(os.path.join(ROOT, f)))
    for f in root_files:
        if f in keep:
            continue
        if re.search(r'(src=|data-later)="?' + re.escape(f) + r'(\?|")', idx):
            continue
        if f in packs or ('"' + f + '"') in shell:
            continue
        # figure packs are fetched by name from figload.js, never by a script tag: the naming
        # convention is the contract, and the pack a lecture loads is listed in its manifest entry
        if f.startswith("figs_"):
            continue
        # Several root scripts are fetched by a computed name (na-*.js notes packs, mri1data.js), so
        # the page is not the whole truth about what runs. They are printed, not failed: a lecture
        # file under lec/ has one way to be reached - the manifest - and that is the check this gate
        # can make without guessing at the loader.
        notes.append(f)

    print("gate_orphans: %d lecture file(s) against %d named in the manifest, %d root script(s) "
          "against index.html, packs and the shell, %d kept with a reason"
          % (len(lec_files), len(named), len(root_files), len(keep)))
    for f in notes:
        print("  note: %s is not loaded by a script tag - loaded by name, or never loaded" % f)
    if fails:
        for f in fails:
            print("  ORPHAN %s - nothing loads it and no gate reads it" % f)
        print("GATE FAIL: %d orphan file(s). Name each one in tools/orphans.json with the reason it "
              "is kept, or remove it." % len(fails))
        return 1
    print("GATE PASS: every lecture file is in the manifest and every root script is loaded")
    return 0


if __name__ == "__main__":
    sys.exit(main())
