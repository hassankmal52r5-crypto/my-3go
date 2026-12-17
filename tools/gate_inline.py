#!/usr/bin/env python3
"""Check that every inline <script> block in index.html parses.

The page's own logic lives in four inline blocks. A syntax error in one of them does not stop the
home screen from drawing, because that comes from an earlier block, so the app looks alive and then
does nothing when a lecture is tapped. This gate fails the build instead.
"""
import io, re, subprocess, sys, tempfile, os

src = io.open("index.html", encoding="utf-8").read()
blocks = [(m.start(), m.group(1)) for m in re.finditer(r"<script(?![^>]*\bsrc=)[^>]*>(.*?)</script>", src, re.S)]
if not blocks:
    sys.exit("gate_inline: no inline script blocks found - is index.html the page?")
bad = []
for n, (pos, code) in enumerate(blocks):
    line = src[:pos].count("\n") + 1
    with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False) as f:
        f.write(code); path = f.name
    r = subprocess.run(["node", "--check", path], capture_output=True, text=True)
    os.unlink(path)
    if r.returncode:
        first = [l for l in r.stderr.strip().split("\n") if l.strip()][:3]
        bad.append((n, line, first))
if bad:
    for n, line, err in bad:
        print("FAIL inline block %d (starts at index.html line %d): %s" % (n, line, " | ".join(err)))
    sys.exit("gate_inline: %d of %d inline blocks do not parse" % (len(bad), len(blocks)))
print("GATE PASS: %d inline script blocks parse" % len(blocks))
