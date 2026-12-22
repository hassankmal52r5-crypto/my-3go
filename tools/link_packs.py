#!/usr/bin/env python3
"""Point every lecture at the figure packs that actually carry its images.

A lecture's <img data-f="x.webp"> is filled by a figure pack, and the loader only fetches the packs
the manifest lists for that lecture. A new lecture with images and no packs entry renders a broken
image icon with its alt text - which is what mri3 did for "MRI figure flair".

This reads the keys each lecture references, finds the packs that hold them, and writes the list
into the manifest. Nothing is typed by hand and nothing is guessed: a key no pack holds is reported
and left alone for gate_images to fail.

    python3 tools/link_packs.py            # write the lists
    python3 tools/link_packs.py --check    # report only
"""
import json, os, re, sys

MAN = "lec/manifest.js"


def main():
    check = "--check" in sys.argv
    raw = open(MAN, encoding="utf-8").read()
    i = raw.index("{")
    body = json.loads(raw[i:raw.rindex("}") + 1])
    packs = {}
    for f in sorted(os.listdir(".")):
        if not re.match(r"^figs.*\.js$", f):
            continue
        keys = set(re.findall(r'"([^"]+\.webp)"\]', open(f, encoding="utf-8", errors="replace").read()))
        if keys:
            packs[f] = keys
    missing, changed = [], 0
    for L in body.get("lectures", []):
        f = L.get("file")
        if not f or not os.path.exists(f):
            continue
        src = open(f, encoding="utf-8", errors="replace").read()
        want = set(re.findall(r'<img[^>]*data-f=\\?"([^"\\]+)\\?"', src))
        # a lecture's list is what it already had plus whatever its own images need: a pack can be
        # listed for reasons the <img> tags do not show, so this never takes one away
        need = sorted(set(L.get("packs") or []) | {p for p, keys in packs.items() if want & keys})
        for k in sorted(want):
            if not any(k in keys for keys in packs.values()):
                missing.append("%s: %s" % (L["id"], k))
        if need != sorted(L.get("packs") or []):
            if not check:
                L["packs"] = need
            changed += 1
            print("  %-6s packs %s -> %s" % (L["id"], L.get("packs"), need))
    for m in missing:
        print("  NO PACK HOLDS " + m)
    if check:
        print("link_packs: %d lecture(s) would change, %d key(s) held by no pack" % (changed, len(missing)))
        return 1 if (changed or missing) else 0
    if not changed:
        print("link_packs: every lecture already lists its packs")
        return 0
    lines = [json.dumps(l, ensure_ascii=False, separators=(",", ":")) for l in body["lectures"]]
    rest = json.dumps({k: v for k, v in body.items() if k != "lectures"},
                      ensure_ascii=False, separators=(",", ":"))
    open(MAN, "w", encoding="utf-8").write(raw[:i] + rest[:-1] + ',"lectures":[\n' + ",\n".join(lines) + "\n]}")
    print("link_packs: wrote pack lists for %d lecture(s)" % changed)
    return 0


if __name__ == "__main__":
    sys.exit(main())
