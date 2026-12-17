#!/usr/bin/env python3
"""reencode_generated.py - re-encode the generated figures at q90.

The generated illustrations ship as lossless webp. They carry no text - the labels
are a separate SVG layer over the bitmap - so lossless buys nothing but bytes.
Measured on tech-17's thirteen: q90 is 18.8% of the lossless size with a mean
absolute error of 0.59/255 and a worst single-pixel channel delta of 35, invisible
at the width the cards are shown.

Only figures the record marks wired are touched: a rejected or not-yet-wired
payload is not in the load path, and re-encoding it would be work with no reader.

Nothing else about a payload changes: the key stays, the pixel dimensions stay,
the line stays in the same pack. Run rechunk_packs.py afterwards - it must be the
last thing that writes the packs.

usage: python3 reencode_generated.py [--dry] [--quality 90]
"""
import base64
import hashlib
import io
import json
import os
import re
import sys

from PIL import Image, ImageChops, ImageStat

ROOT = os.path.abspath(os.environ.get("REPO", os.getcwd()))
os.chdir(ROOT)
DRY = "--dry" in sys.argv
Q = 90
if "--quality" in sys.argv:
    Q = int(sys.argv[sys.argv.index("--quality") + 1])
DEF = re.compile(rb'^FIGDATA\["([^"]+)"\]="data:image/(\w+);base64,([^"]*)";$')

# The encoder is not idempotent: a second pass over bytes that are already q90 webp
# would encode the loss once more. This state file holds, per key, the sha1 of the
# payload bytes this tool produced, so a run skips what it has already done and only
# touches a payload that changed underneath it (a fresh lossless one, say).
STATE = "tools/reencode_state.json"
RECORD_ONLY = "--record-only" in sys.argv


def main():
    rec = json.load(open("tools/figures_accepted.json", encoding="utf-8"))
    wired = [f["key"] for f in rec.get("figures", [])
             if f.get("state") == "wired" and f.get("provenance") == "generated" and f.get("key")]
    packs = sorted(f for f in os.listdir(".") if f.startswith("figs_lec_") and f.endswith(".js"))
    state = {}
    if os.path.exists(STATE):
        state = json.load(open(STATE, encoding="utf-8"))

    where = {}
    for p in packs:
        for i, ln in enumerate(open(p, "rb").read().split(b"\n")):
            m = DEF.match(ln)
            if m and m.group(1).decode() in wired:
                where[m.group(1).decode()] = (p, i)

    missing = [k for k in wired if k not in where]
    if missing:
        sys.exit("wired generated figures with no payload in a pack: %r" % missing[:5])

    before_total = 0
    after_total = 0
    worst = (0, 0.0, "")
    changed = {}
    skipped = 0
    recorded = 0
    for k in sorted(where):
        p, i = where[k]
        lines = changed.get(p) or open(p, "rb").read().split(b"\n")
        m = DEF.match(lines[i])
        raw = base64.b64decode(m.group(3))
        if RECORD_ONLY:
            state[k] = hashlib.sha1(raw).hexdigest()
            recorded += 1
            continue
        if state.get(k) == hashlib.sha1(raw).hexdigest():
            skipped += 1
            continue
        im = Image.open(io.BytesIO(raw)).convert("RGB")
        w, h = im.size
        buf = io.BytesIO()
        im.save(buf, format="WEBP", quality=Q, method=6)
        new = buf.getvalue()
        back = Image.open(io.BytesIO(new)).convert("RGB")
        if back.size != (w, h):
            sys.exit("dimensions changed for %s" % k)
        diff = ImageChops.difference(im, back)
        mx = max(e[1] for e in diff.getextrema())
        mae = sum(ImageStat.Stat(diff).mean) / 3
        if mx > worst[0]:
            worst = (mx, mae, k)
        before_total += len(raw)
        after_total += len(new)
        line = b'FIGDATA["' + k.encode() + b'"]="data:image/webp;base64,' + base64.b64encode(new) + b'";'
        lines[i] = line
        changed[p] = lines
        state[k] = hashlib.sha1(new).hexdigest()

    if not DRY:
        for p, lines in changed.items():
            open(p, "wb").write(b"\n".join(lines))
        with open(STATE, "w", encoding="utf-8") as f:
            json.dump(dict(sorted(state.items())), f, indent=1)
            f.write("\n")

    print("re-encoded %d wired generated figures at q%d in %d packs" % (len(where), Q, len(changed)))
    print("  skipped %d already at q%d (recorded in %s), recorded %d without encoding"
          % (skipped, Q, STATE, recorded))
    if before_total:
        print("  bytes %d -> %d (%.1f%%, saves %d)" % (before_total, after_total,
              100.0 * after_total / before_total, before_total - after_total))
        print("  worst single-pixel channel delta %d, mean absolute error %.2f (%s)" % (worst[0], worst[1], worst[2]))
    else:
        print("  nothing to encode")
    print("OK")


if __name__ == "__main__":
    main()
