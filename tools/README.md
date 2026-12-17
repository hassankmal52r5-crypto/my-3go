# tools/ - the lecture pipeline

Everything here runs from a fresh clone with no state: the only inputs are the lecture PDF
and the files in this folder. Python 3 + `pymupdf` (`pip install pymupdf`) is all it needs.

## What a lecture is

One file per lecture: `lec/<subject>-<nn>.js`, one line, keyed by the lecture id:

```
(window.__LECQ=window.__LECQ||{})["ct5"]={"lec":"Lecture 5 - CT Image Quality","name":"Basic CT Radiography",
 "slides":34,"sections":[{"id":"ct5_1","title_en":"...","title_ar":"...","figs":[],"terms":["..."],
 "blocks":[{"en":"<p>...</p>","ar":"<p>...</p>"}]}],"quiz":[],"recall":[],"flash":[]};
```

- a **section** is a topic. It groups several slides' blocks. `title_en` is the purple title,
  `title_ar` is the Arabic line under it.
- a **block** is one slide's content (or one paragraph of it). `en` is the slide's own words,
  `ar` is the Arabic box that follows it on screen.
- `terms` are the keyword chips under the section.
- `figs` holds figure ids; the figure data lives in the `figs*.js` files.

## How to run it on one PDF

```
# 1. segment - deterministic, one block list per PDF. Run it twice and compare the block count.
python3 tools/extract_lecture.py bio-04.pdf /tmp/bio04.json --skip 1,2,4,32

# 2. check the block list. Every page's characters must come back whole; a loss exits non-zero.
#    Do not write any Arabic until this passes twice with the same block count.

# 3. write the lecture file: group the blocks into topic sections, give every section its
#    Arabic title line, and give every block its Arabic box - one Arabic box per block, in the
#    same order, written in his Egyptian teaching register. Never merge, trim or reorder blocks
#    at this step; the Arabic is aligned to the block list you froze in step 1.

# 4. verify
python3 tools/check_lecture.py bio-04.pdf lec/bio-04.js --skip 1,2,4,32
```

`check_lecture.py` exits 0 only when every rule below holds, and prints what failed otherwise.

## What a finished lecture must satisfy (checkable)

1. **blocks > sections** - a section groups several blocks; one card per slide is not this shape.
2. **no empty `title_ar`** - every section has its Arabic line under the title.
3. **no empty block Arabic** - every English block is followed by its own Arabic box.
4. **every content page's words are present** - for each page that is not deliberately skipped,
   its word multiset must be inside the lecture's words. Nothing paraphrased, trimmed or summarised.
   His typos stay ("difinition", "celluar", "gnerally").
5. **character invariant** - per page, the multiset of non-space characters in the extracted text
   must equal pymupdf's raw words. `extract_lecture.py` asserts this and fails loudly with the page
   and the missing characters. A deliberate completion (a unit the PDF's text layer clips at the
   page edge) is recorded, not silently made.
6. **no split words** - tokens like "radiati on" or "expe nsive" are failures. `check_lecture.py`
   lists anything outside the dictionary; domain terms (snr, transaxial, voxel's) are expected.
7. **badge counts correct** - `slides` is the number of content slides the lecture really has, and
   the header reads `<slides> سلايد · <sections> سكشن` from the data, never hardcoded.

8. **chips are real terms** - a chip is a triple `["term", "English gloss", "Arabic gloss"]`, because
   the app renders `t[0]`, `t[1]` and `t[2]`. A chip whose term is shorter than three characters, a
   bare list marker (`a.`, `1-`), a single letter or a number is a hard failure, and so is a chip with
   no Arabic gloss - drop the chip rather than emit an empty box.
9. **no running-header blocks and no junk blocks** - the deck's repeated header line must not sit in
   the content as a block, and neither must a bare page number, letter or mark.

Skippable, and only these, each listed in the file's `skipped` array: title page, prepared-by,
objectives, contents, references, thank-you / END.

## Figures

- **Diagrams, charts, timelines, flowcharts, tables drawn as graphics** are redrawn in the app's own
  figure style as clean 2D figures, carrying every label, axis and value from the original and
  nothing that is not in it.
- **Real photographs** (X-rays, CT images, equipment, positioning) stay images: cropped from the
  slide at the figure's own area, inside the app's figure frame, with the caption.
- **Never** a full-slide screenshot pasted into a card. If a diagram cannot be redrawn faithfully
  yet, leave it out and report it - do not paste the screenshot.

## Shared-repo rules

- One agent per subject. Write only your subject's `lec/<subj>-*.js` files, your `figs_<subj>*.js`,
  and your own manifest entries; never touch another subject's files or CT1-3.
- A lecture goes live only after `check_lecture.py` passes on it.
- A lecture that is not rebuilt stays as it is rather than going missing.
- Live lecture files are merged, not replaced: keep the existing `quiz`, `recall` and `flash` arrays.

## Label legibility (gate_keys)

A figure card is **282 CSS px wide** on a 390 px phone. That is measured on the live page, not
derived from the `.wrap` max-width: `.wrap` is 390, its own padding and the section padding come
off it, and a `.pic` card lands at 282. Do not re-derive it from 362 - that number was an
assumption about the wrap width and it is 22 per cent optimistic.

So a label layer's font is in its own viewBox units and what a student reads is:

    rendered px = font-size * 282 / viewBox width

`node tools/gate_keys.js` lists every label layer under 10 px and fails on them only with
`--strict`. The floor is 10 px at 282. Annotations count: a caption word nobody can read is
still a label. Repack worst first.

## Bottom-edge check (gate_edges)

Twice in one morning a card shipped with its last line cut off by a canvas one line too short,
and both times the Arabic line was the taller one and the worker had rendered the card and looked
at it. A clipped line looks like a line.

`node tools/gate_edges.js` walks every `<svg>` in every lecture, estimates each `<text>`'s box
from its own font-size, anchor and baseline, and compares it with the viewBox. The canvas is the
viewBox: anything painted outside it is not painted at all.

- painted outside the canvas - fails the gate
- inside but closer to the edge than 2% - reported, not failed
- past the left or right edge - reported, not failed: the horizontal figure is an average advance
  width, and Arabic is narrower than that estimate

Run it in the verify pass, after the font report and before the build stamp.

## Counting rule: the population is part of the number

A count without its unit is half a finding, and the half that goes wrong. Every number in a
report, a gate line or a figure-worker handoff names what it counted, in the same sentence:

- not "18 labels", but "nine names per language, eighteen text elements across the two layers";
- not "43.2 font", but "43.2 on a 1672 canvas, which is 7.3 px at 282";
- not "425 figures", but "425 raster cards, excluding inline svg".

Four wrong numbers in one day all had the same shape: the number was right and its population
was wrong, and each one sent work down a road that did not exist. `tools/gate_keys.js` prints the
canvas width and the px-at-282 next to every font size for the same reason: nobody should have to
divide by hand and get it wrong quietly.
