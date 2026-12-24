ct-felt-final - the felt figure package for the CT lectures
===========================================================

What this is
------------
Needle-felt 3D redraws of the inline-SVG figures in CT lecture 4 and CT lecture 5:
23 figures, 2x RGBA PNGs on a transparent background, with every label kept as live
text in JSON instead of being baked into the picture.

Contents (paths are final - extract at the repo root)
-----------------------------------------------------
  felt/ct-04/ct04-01@2x.png ... ct04-13@2x.png   13 figures
  felt/ct-04/figures.json                        13 figures, 116 labels
  felt/ct-05/ct05-01@2x.png ... ct05-10@2x.png   10 figures
  felt/ct-05/figures.json                        10 figures, 77 labels
  felt/MANIFEST.json                             what is in it, how it is read, order, sizes
  felt/versions.json                             sha256 + bytes of every packaged PNG
  figs_felt_ct.js                                the pack: FIGDATA["<id>"] = final path,
                                                 plus __FELT["<id>"] = {lec,w,h,vb,n,labels}
  lec/manifest.js                                the modified manifest (see below)

Not included, on purpose
------------------------
  manifest.json   the site file list - the release flow writes it
  build.json      the build stamp - the release flow writes it
  nothing else in the tree is modified.

What changed in lec/manifest.js
-------------------------------
  ct4  "packs": []                                -> ["figs_felt_ct.js"]              surfaces.packs 0 -> 1
  ct5  "packs": ["figs_lec_ct5.js"]               -> ["figs_lec_ct5.js","figs_felt_ct.js"]  surfaces.packs 1 -> 2
Nothing else in that file moved: no bytes, no hash, no title, no build stamp.

How the app reads it
--------------------
figload.js fetches a lecture's packs when the lecture is opened, with ?v=<manifest build>.
It is not a <script src> in the page. The pack defines one FIGDATA key per figure and the
value is the figure's path in the tree; the labels, size and anchors for the same id are in
felt/ct-0N/figures.json (a label is {t, lang:"en", x, y, size, anchor, color, rotate?}).

Order
-----
1. extract this archive at the repo root (it only adds files and rewrites lec/manifest.js)
2. node tools/set_build.js          stamps build.json + lec/manifest.js, regenerates manifest.json
3. node tools/gate_felt.js          syntax, keys, files, labels, versions
   node tools/gate_keys.js          no blank card, no empty zoom
   node tools/gate_versions.js      every ?v= still names its bytes
   python3 tools/gate_lectures.py   the 63 lectures still agree with their files
   python3 tools/gate_inline.py     16 inline script blocks parse

State of the gates at hand-off (run in this tree)
-------------------------------------------------
  gate_felt        PASS   2 lectures, 23 keys, 23 assets matching their record (re-recorded after the 3D redo of ct05-01 and ct05-10)
  gate_keys        PASS   blank cards 0, empty zooms 0
  gate_versions    PASS   29 versioned files
  gate_lectures    PASS   63 lectures
  gate_inline      PASS   16 inline blocks
  gate_lang        FAIL   pre-existing, only figs_gen9.js - not this package

gate_felt was bite-tested three ways before hand-off: a byte appended to a PNG fails the
version check, a renamed key fails the key check in both directions, and a broken line fails
syntax. Each was restored and the gate returned PASS.

header_only
-----------
Empty, on purpose. No figure became a header-only card: every one of the 23 still carries its
drawing (4 to 72 shapes in the source SVG), and no figure in either lecture is a bare formula,
so none had to stay as text.

Untouched by design
-------------------
  ct-01, ct-02, ct-03   carry no inline SVG (they use FIGDATA rasters) and are not in this package
  ct-05's eight real <img> figures (radiographs and a dental photo) are not touched

Rules the figures follow
------------------------
  every shape comes from the image model, never from code
  every figure is solid 3D: a visible edge and side wall, a cast shadow on the piece below it,
  never a flat sheet of felt lying on the surface (the doctor's rule, added 2026-12-24)
  labels are live text over the picture, English only, never baked in
  transparent background; the inset cream panel belongs to the app card, not the asset
  English digits; violet lead and amber second, the rest from the lecture's own palette
