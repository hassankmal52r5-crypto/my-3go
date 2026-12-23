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

The whole result is worked out in memory first: every chunk's bytes, every key it
will define, and every file that will be removed. The lost-key / changed-payload /
double-definition guard runs on that plan BEFORE the first write or delete, so a
refused run leaves the tree exactly as it found it. Files are only ever removed
when they were listed as a pack of some lecture and no lecture is about to write
that same name as a chunk.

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


def is_recut(p):
    """Only the per-lecture chunks are this tool's business. A payload pack the figure bundles
    ship (figs_felt_*.js) is theirs: it is left in place and never removed, because a lecture's
    pack list is what says which figures it draws."""
    return os.path.basename(p).startswith("figs_lec_") and os.path.basename(p) != "figs_lec_shared.js"


def defs(blob):
    """Every key -> whole definition line in this file's bytes."""
    out = {}
    for m in DEF.finditer(blob):
        out[m.group(1).decode()] = b'FIGDATA["%s"]="%s";' % (m.group(1), m.group(2))
    return out


def collect(man):
    per, before = {}, {}
    for L in man["lectures"]:
        packs = L.get("packs") or []
        if not packs:
            continue
        lines, seen = [], {}
        for p in packs:
            if not is_recut(p):
                continue
            if not os.path.exists(p):
                sys.exit("missing pack %s (lecture %s)" % (p, L["id"]))
            blob = open(p, "rb").read()
            for k, ln in defs(blob).items():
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
    return per, before


def build(per):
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
        blobs = []
        for name, ch in zip(names, chunks):
            blobs.append(("\n".join([HEADER[0] % name, HEADER[1]] +
                                    [l.decode() for l in ch]) + "\n").encode())
        plan[lid] = (names, blobs, packs)
    return plan


def guard(plan, before):
    """What the tree will hold once this run is done, checked before anything is touched."""
    names = set()
    for lid, (n, blobs, packs) in plan.items():
        names.update(n)
    to_delete = set()
    for lid, (n, blobs, packs) in plan.items():
        for p in packs:
            if is_recut(p) and p not in n:
                to_delete.add(p)
    # a pack another lecture is about to write as a chunk is that chunk, never a file to remove
    to_delete -= names

    after, twice = {}, []
    for lid, (n, blobs, packs) in plan.items():
        for blob in blobs:
            for k, ln in defs(blob).items():
                if k in after:
                    if after[k] != ln:
                        twice.append(k)
                    continue
                after[k] = ln
    # packs that stay as they are keep their keys too
    for lid, (n, blobs, packs) in plan.items():
        for p in packs:
            if p in to_delete or p in names or p == "figs_lec_shared.js":
                continue
            if not os.path.exists(p):
                continue
            for k, ln in defs(open(p, "rb").read()).items():
                after.setdefault(k, ln)

    lost = sorted(k for k in before if k not in after)
    if lost:
        sys.exit("RECHUNK LOST %d KEYS: %r" % (len(lost), lost[:5]))
    if twice:
        sys.exit("RECHUNK DEFINED A KEY TWICE: %r" % twice[:5])
    diff = sorted(k for k in before if after[k] != before[k])
    if diff:
        sys.exit("RECHUNK CHANGED A PAYLOAD: %r" % diff[:5])
    return names, to_delete, after


def main():
    raw = open("lec/manifest.js", encoding="utf-8").read()
    head, tail = raw.split("window.__LEC_MANIFEST=", 1)
    man = json.loads(tail.strip().rstrip(";"))

    per, before = collect(man)
    plan = build(per)
    names, to_delete, after = guard(plan, before)

    if DRY:
        print("dry: %d files to write, %d to remove" % (len(names), len(to_delete)))
        print("keys: %d before, %d after, 0 lost, 0 changed, 0 twice" % (len(before), len(after)))
        print("OK")
        return

    changed = []
    for lid, (n, blobs, packs) in plan.items():
        for name, blob in zip(n, blobs):
            old = open(name, "rb").read() if os.path.exists(name) else b""
            if old != blob:
                changed.append((name, len(old), len(blob)))
                open(name, "wb").write(blob)
    for p in sorted(to_delete):
        if os.path.exists(p):
            changed.append((p, os.path.getsize(p), 0))
            os.remove(p)

    for L in man["lectures"]:
        lid = L["id"]
        if lid not in plan:
            continue
        # the chunks take the place of the packs they replace; a pack this tool does not cut
        # (figs_felt_*.js and friends) keeps its place in the list, because that list is what
        # says which figures the lecture draws
        pl, placed = [], False
        for p in (L.get("packs") or []):
            if is_recut(p):
                if not placed:
                    pl.extend(plan[lid][0])
                    placed = True
                continue
            pl.append(p)
        if not placed:
            pl.extend(plan[lid][0])
        L["packs"] = pl
    open("lec/manifest.js", "w", encoding="utf-8").write(
        head + "window.__LEC_MANIFEST=" + json.dumps(man, indent=1, ensure_ascii=False) + ";\n")

    # read the tree back: every planned chunk is there and defines the keys it was built from,
    # and nothing the run removed is still on disk.
    bad = []
    for lid, (n, blobs, packs) in plan.items():
        for name, blob in zip(n, blobs):
            if not os.path.exists(name):
                bad.append("missing after write: %s" % name)
                continue
            if defs(open(name, "rb").read()) != defs(blob):
                bad.append("readback differs: %s" % name)
    for p in sorted(to_delete):
        if os.path.exists(p):
            bad.append("still on disk: %s" % p)
    if bad:
        sys.exit("RECHUNK WRITE CHECK FAILED: %r" % bad[:5])

    print("files written/removed: %d" % len(changed))
    for name, b, a in sorted(changed, key=lambda x: -x[1])[:6]:
        print("  %-28s %10d -> %10d" % (name, b, a))
    print("keys: %d before, %d after, 0 lost, 0 changed, 0 twice" % (len(before), len(after)))
    print("OK")


if __name__ == "__main__":
    main()
