#!/usr/bin/env python3
"""rechunk_packs.py - re-cut every per-lecture figure pack to the chunk size.

The splitter cuts a lecture's payloads into chunks of at most CHUNK bytes so the
first chunk carries the first figures. That only holds while the splitter is the
last thing that writes the packs: a figure wired into a lecture afterwards lands
in one big file, and that lecture's first figure then costs the whole pack.

This re-cuts the packs from their own bytes. No payload is decoded, re-encoded or
changed: each FIGDATA line is moved whole. Within a lecture the lines are ordered
by the order that lecture draws its figures, so the first chunk really does hold
the first figures, and every key is defined once (the last definition wins, as it
does in the page).

usage: python3 rechunk_packs.py [--dry]
"""
import json
import os
import re
import sys

ROOT = os.path.abspath(os.environ.get("REPO", os.getcwd()))
os.chdir(ROOT)
DRY = "--dry" in sys.argv
CHUNK = 1_500_000
HEADER = ['// figure payloads for %s - written by stage2_split.py',
          'window.FIGDATA=window.FIGDATA||{};window.PICS=window.PICS||{};']
# Anchored to a whole line, this regex missed every pack that writes more than one definition on a
# line: figs_lec_photo2.js held 20 definitions on 9 matching lines and the other 11 were invisible
# to the parser. Because the before and after sets were built with the same regex, the lost-key
# check reported "0 lost" while 11 keys were dropped. It now finds a definition anywhere in the
# file, and every definition is rewritten one per line.
DEF = re.compile(rb'FIGDATA\["([^"]+)"\]="(data:[^"]*)";')
REF = re.compile(r'data-f=\\?"([^"\\]+)\\?"')


def main():
    raw = open("lec/manifest.js", encoding="utf-8").read()
    head, tail = raw.split("window.__LEC_MANIFEST=", 1)
    man = json.loads(tail.strip().rstrip(";"))

    per = {}
    before = {}
    for L in man["lectures"]:
        packs = L.get("packs") or []
        if not packs:
            continue
        lines, seen = [], {}
        for p in packs:
            if p == "figs_lec_shared.js":
                continue
            if not os.path.exists(p):
                sys.exit("missing pack %s" % p)
            for m in DEF.finditer(open(p, "rb").read()):
                ln = b'FIGDATA["%s"]="%s";' % (m.group(1), m.group(2))
                k = m.group(1).decode()
                if k in seen:
                    lines[seen[k]] = ln          # the last definition wins
                else:
                    seen[k] = len(lines)
                    lines.append(ln)
                before[k] = ln
        txt = open(L["file"], encoding="utf-8", errors="replace").read()
        order = {}
        for i, k in enumerate(REF.findall(txt)):
            order.setdefault(k, i)

        def rank(ln, order=order):
            k = DEF.match(ln).group(1).decode()  # one definition per line now
            return (0, order[k]) if k in order else (1, 0)

        lines.sort(key=rank)                     # stable: the rest keep their order
        per[L["id"]] = (packs, lines)

    plan = {}
    for lid, (packs, lines) in per.items():
        chunks, cur, size = [], [], 0
        for ln in lines:
            if cur and size + len(ln) + 1 > CHUNK:
                chunks.append(cur)
                cur, size = [], 0
            cur.append(ln)
            size += len(ln) + 1
        if cur:
            chunks.append(cur)
        names = ["figs_lec_%s.js" % lid if i == 1 else "figs_lec_%s_%d.js" % (lid, i)
                 for i in range(1, len(chunks) + 1)]
        plan[lid] = (names, chunks, packs)

    changed = []
    for lid, (names, chunks, packs) in plan.items():
        for name, ch in zip(names, chunks):
            blob = ("\n".join([HEADER[0] % name, HEADER[1]] +
                              [l.decode() for l in ch]) + "\n").encode()
            old = open(name, "rb").read() if os.path.exists(name) else b""
            if old != blob:
                changed.append((name, len(old), len(blob)))
                if not DRY:
                    open(name, "wb").write(blob)
        for p in packs:
            if p != "figs_lec_shared.js" and p not in names and os.path.exists(p):
                changed.append((p, os.path.getsize(p), 0))
                if not DRY:
                    os.remove(p)

    for L in man["lectures"]:
        lid = L["id"]
        if lid not in plan:
            continue
        pl = []
        if L.get("packs") and L["packs"][0] == "figs_lec_shared.js":
            pl.append("figs_lec_shared.js")
        pl.extend(plan[lid][0])
        L["packs"] = pl
    if not DRY:
        open("lec/manifest.js", "w", encoding="utf-8").write(
            head + "window.__LEC_MANIFEST=" + json.dumps(man, indent=1, ensure_ascii=False) + ";\n")

    after, twice = {}, []
    for L in man["lectures"]:
        for p in (L.get("packs") or []):
            if p == "figs_lec_shared.js" or not os.path.exists(p):
                continue
            for m in DEF.finditer(open(p, "rb").read()):
                ln = b'FIGDATA["%s"]="%s";' % (m.group(1), m.group(2))
                k = m.group(1).decode()
                if k in after:
                    # Two lectures can legitimately carry the same figure (inst3 reuses mri3's
                    # slides). Identical bytes are the same picture named twice, not a conflict;
                    # only two different payloads under one key are a real collision.
                    if after[k] != ln:
                        twice.append(k)
                    continue
                after[k] = ln
    lost = sorted(k for k in before if k not in after)
    if lost:
        sys.exit("RECHUNK LOST %d KEYS: %r" % (len(lost), lost[:5]))
    if twice:
        sys.exit("RECHUNK DEFINED A KEY TWICE: %r" % twice[:5])
    diff = [k for k in before if after[k] != before[k]]
    if diff:
        sys.exit("RECHUNK CHANGED A PAYLOAD: %r" % diff[:5])

    print("files written/removed: %d" % len(changed))
    for name, b, a in sorted(changed, key=lambda x: -x[1])[:6]:
        print("  %-28s %10d -> %10d" % (name, b, a))
    print("keys: %d before, %d after, 0 lost, 0 changed, 0 twice" % (len(before), len(after)))
    print("OK")


if __name__ == "__main__":
    main()
