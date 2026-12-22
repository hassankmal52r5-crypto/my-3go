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

## Adding a lecture: `tools/lecture_onboard.js`

This is the one path a lecture takes into the app. A lecture that does not pass it does not ship:
`tools/deploy.sh` runs it after `refresh_manifest.js`, and it refuses by name and lists what is
missing. Do not add a lecture any other way - not by hand in the manifest, not by dropping a file
into `lec/` and hoping the app finds it.

His rule (Telegram 222870518, then 222892502): a new lecture is wired into the system the working
lectures already use and takes the shape, the features and everything else from one of them - and
its numbers and tabs read from the one store at render, so whatever changes on the device shows up
everywhere. Not a parallel copy, not a hardcoded list.

```
node tools/lecture_onboard.js --id mri2           # one lecture, nothing excused
node tools/lecture_onboard.js --add lec/x-01.js   # the derivable steps, then the check
node tools/lecture_onboard.js                     # every lecture, against the recorded backlog
node tools/lecture_onboard.js --json              # the same, machine readable
node tools/lecture_onboard.js --update            # rewrite the baseline (old gaps only)
```

What it asks, and where each answer comes from:

| check | the question |
|---|---|
| id | is the id `<subject><number>`, is the subject in the manifest, and does any other lecture claim the same id or the same number? |
| file | does `lec/<subject>-<nn>.js` exist, is it keyed by that id, and does the file's own `Lecture N - title` agree with the manifest? |
| manifest | does the entry carry every field the app reads, and are `secs`, `quiz`, `recall`, `slides`, `bytes` and `h` recomputed from the file rather than remembered? |
| picker | does `subjects[].titles[]` put this lecture on the card the picker draws for it (`subj + index + 1`)? This is the check that catches a card showing another lecture's title. |
| shape | `tools/lecture_contract.js`: the same sections, blocks, term triples, quiz, recall, flash and notes as the reference lecture, every section carrying a note topic, a recall question and a flashcard |
| colour | does the subject carry `--sc`, `--sc-soft`, `--sc-line` and `--sc-ink` in day and in night? (the same scan `gate_colors.js` runs, so the rule is written once) |
| tabs | do learn, notes, quiz, recall and flashcards all have something in them, and does the lecture have a slide count the header can read from data? |
| review | does `review.js` hold the lecture's sheet in the settled shape - `title`, `kicker`, `quiz`, `recall`, `items[]` of `{w, t}` - with numbers that agree with the lecture's own counts, because the sheet ranks itself from them at render? |
| store | is the lecture's progress the one store's key, and is it absent from no list that enumerates the lectures? A script that keeps its own list of lecture ids beside `lec/manifest.js` is the parallel copy he ruled out, and a lecture missing from it is a lecture that list's feature skips |
| precache | does the entry carry a content hash (the cache-busting token `sw.js` fills the offline cache with), and does every pack and extra script it names exist in the repo? |
| features | does the lecture carry what a working lecture carries: a summary in `summ.js`, memory tricks in `sc.js`, a Boss map in `bossdef.js`? |

A lecture already in `tools/lecture_onboard_baseline.json` may only repeat what is recorded there;
anything new fails. `--update` rewrites the baseline - use it only to record a gap that is old and
known, never to get a lecture through, because a new lecture is not in the baseline and that is the
whole point.

Its first run, recorded so nobody has to rediscover it:

- the nine new lectures (mri2, mri3, mri4, mri5, inst1..inst5) have no review sheet, no summary,
  no memory tricks and no Boss map, and none of them is in the `extra.js` translation list;
- three manifest entries named a figure pack the repo no longer held (`figs_bio1_dna.js`,
  `figs_tech10_sternum.js`, `figs_tech17_spine.js`) - `refresh_manifest.js` now drops any name the
  repo does not hold, and those three are gone;
- `photo10` carries `num: 0` while its id ends in 10, so every Photography card from 1 to 10 shows
  another lecture's title. It is recorded in the baseline, not fixed here.

## The deploy chain: `tools/deploy.sh`

There is one way a build is stamped and pushed, and this is it. There is no list to run by hand
and no gate that lives only in this README: a gate that is not in the chain is a gate that ran
when someone remembered, which is how builds 1412 and 1426 went out with five labels painted
outside their canvas.

```
tools/deploy.sh 2026-12-18T0930 [--no-push] [--allow-backlog] [--require-pdfs] [--archive F]
```

`set -e` stops the run at the first non-zero gate, and the build stamp, the commit and the push
all come after every gate has passed. The order is the order below, and it is the only place the
order is written down:

| # | gate | what it refuses |
|---|------|-----------------|
| 1 | `tools/rechunk_packs.py` | packs that do not re-cut cleanly from their own bytes |
| 2 | `tools/gate_archive.js --tree` | any `.js` in the working copy, or in an incoming archive, that does not parse |
| 2b | `tools/gate_package.js` | a package whose `lec/*.js` would drop a section, drop a live block, change text it did not declare, declare a change that is not there, or carry a lecture file it did not declare |
| 3 | `tools/gate_inline.py` | an inline `<script>` block in `index.html` that does not parse |
| 4 | `tools/gate_keys.js` | a figure key a lecture asks for that no pack defines, a wired figure with no wired record, a label layer with no text, a map entry that resolves to nothing |
| 5 | `tools/check_figs.py` | a figure assigned from another key, a crop shadow, an unbumped change |
| 6 | `tools/gate_edges.js` | a label painted outside its canvas |
| 7 | `tools/gate_pics.js` | a payload whose recorded heading is gone from the lecture |
| 8 | `tools/gate_lectures.py` | a lecture that fails `check_lecture.py`: shape for all 55, source PDF for every lecture mapped in `tools/sources.json` |
| 9 | `tools/lecture_onboard.js` | a lecture missing any part of the one path in: the file, the manifest entry and its numbers, the picker card, the shape, the subject's colours, the tabs, the review sheet, the one store, the offline cache, the features |
| 10 | `tools/set_build.js` | nothing - it writes the stamp. `MY3GO_DEPLOY=1` is set by `deploy.sh` and by nothing else, so the stamp cannot be moved without a gate run |
| 10 | `tools/gate_stamp.js` | two files naming different builds, or a shipped file setting a build number of its own |

`tools/gate_build.js` is not in the chain. It reads the served site, so it can only answer after
the push, which is useless as a gate; the check it makes - the build strings must agree - is made
before the push by `gate_stamp.js`, and `deploy.sh` runs `gate_build.js` after the push as a
verifier that nothing depends on.

A verdict and an exit code are one decision. Every gate computes both from the same list of
checks, and the last line it prints is that list. `gate_keys.js` used to print `GATE PASS` while
exiting 1, because the pass line counted two of its five checks and the exit code counted all
five; if you add a check, add it to the list the verdict is computed from.

## Incoming packages: `tools/gate_package.js`

A lane that ships a `lec/*.js` file can rebuild the file around its own cards instead of inserting
its cards into the live file. One did: its package carried 12 sections against a live file the lane
believed had 27, and applying it would have deleted sections and most of the lecture's prose. It was
caught by a person diffing against live, which is not a gate. This is the gate.

Every package that carries a `lec/*.js` file is checked against the live file, before it is applied:

1. **sections must not decrease.** A package may add a section; it may never drop one.
2. **every live prose block must still be present**, matched on the block's own text, not on "the
   section still exists". A block that is gone is named by section and index.
3. **a text change must be declared, with a reason.** Undeclared is a hard failure, whatever
   changed. A declared change passes, prose included, because a lane correcting Arabic prose in a
   lecture needs to change prose outside a figure. Every declared change that passes is printed with
   its lecture, section, block and reason, so a prose change is never something nobody can see. A
   declaration that names a block which did not actually change is a failure: it says a reviewer
   looked at a change that is not there.
4. **every lec file in the package must be named in the package's own apply list.** A file present
   but undeclared is a file nobody reviewed. No apply list at all fails outright.

The package declares itself with `apply.txt`, one repo-relative path per line (`#` starts a comment):

```
lec/tech-15.js
```

or `apply.json`, which also carries the declared changes:

```json
{"files": ["lec/tech-15.js"],
 "changes": [{"lecture": "tech15", "section": "tech15_2", "block": 0, "reason": "Arabic prose correction: side order"}]}
```

`lecture` is the lecture id as the file carries it (`tech15`, `bio5`), `section` is the section id,
`block` is the 0-based index of the block in that section's `blocks` array, and `reason` is
required: a declaration with no reason fails.

With `apply.txt` and no changes list, any text change fails. That is the right default: a package
that only adds cards does not change a block's text.

`tools/package_blocklist.txt` refuses a named lecture from **any** package until its line is
removed. It is for a lecture whose rebuild is known to be in flight, so "refuse this file" is
something a gate enforces instead of something a person remembers.

```
node tools/gate_package.js incoming.zip            # one package
node tools/gate_package.js a.zip b.tar.gz --json    # several, machine-readable
```

It takes a directory too, which is how the tests drive it.

## check_lecture.py in the chain

`check_lecture.py` is the rule "a lecture goes live only when it matches its source". It was never
in the chain, so a lecture with missing prose shipped and nothing stopped it.

It runs two ways, and `tools/gate_lectures.py` runs both on every deploy:

- **shape**, on every lecture in `lec/manifest.js`, needs no source PDF: `blocks > sections`, an Arabic line on every
  section, an Arabic box on every block, real chips, no junk blocks, and the badge count against
  `lec/manifest.js`. This half can fail on any machine, which is why it is the half that covers
  everything.
- **source**, on every lecture mapped in `tools/sources.json`, compares each content page's words
  with the page it came from. The source PDFs live outside this repository (`MY3GO_PDFDIR`,
  default `/downloads`), so a machine without them cannot run this half; the gate names every
  lecture it could not read rather than passing quietly. Pass `--require-pdfs` on a machine that
  has the sources to make a missing source a failure.

Front-matter pages are skippable, and only the pages the lecture itself records in `skipped` plus
the front matter recorded in `tools/sources.json`. The two are unioned, never one overriding the
other: passing only one of them un-skips real pages and invents failures that are not there.

`tools/check_lecture_baseline.json` is the ledger of what already fails. A recorded failure still
stops the deploy by default - a build that ships a lecture whose prose is missing is a bad build
whatever the ledger says. `--allow-backlog` downgrades the recorded failures to a printed list so
a deploy can go out while the backlog is being written; it never downgrades a failure that is not
recorded.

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

It is step 6 of `tools/deploy.sh`, before the build stamp.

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

## The 14 `lec/clark-*.js` files are deliberate

`lec/clark-01.js` … `lec/clark-14.js` are Clark's *Positioning in Radiography* lectures. They are
**not** in `lec/manifest.js` and nothing loads them: that source's prose is kept in the tree for
reference and for a later pass, not shipped to the app. So `ls lec/*.js` counts more files than the
manifest has lectures, and that gap is not a missing entry. Their own header still says "Loaded by
lec/manifest.js"; that line is out of date and the file content is not touched.

## Numbers in the manifest are counted, never typed

`tools/gen_counts.py` writes each lecture's `secs`, `quiz`, `recall` and `bytes` into
`lec/manifest.js` from the lecture file itself. `--check` lists drift, and `gate_lectures.py` runs
it on every deploy, so a hand-typed count cannot disagree with the data again (photo8 shipped with
10 quiz questions where the file holds 11).
