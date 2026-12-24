# np felt figures - label layers (2026-12-24)

This package carries the **label layer for every np figure** (50 felt figures + 6 text-only blocks).
Nothing here changes an image pixel: the images are untouched, only the text layer and its coordinates.

## What is inside

| path | what |
|---|---|
| `labels/<figid>.svg` | the label layer for one figure |
| `figures.json` | figid -> image file, viewBox, and every label (text, x, y, size, anchor, leader points) |
| `check_layer.py` | the verification script below |

## Where the files go

The app (`my-3go/lbloverlay.js`) expects, inside a lecture card:

```html
<div class="pic" onclick="openPic('np10_s7_b0.webp')">
  <button class="vexp" type="button">Zoom</button>
  <img alt="..." data-f="np10_s7_b0.webp">
  <svg class="lblov" viewBox="0 0 <imgW> <imgH>" translate="no" aria-hidden="true"> ... </svg>
</div>
```

1. Encode `out/<figid>.png` to webp exactly as the other lectures do (`figs_lec_*.js`, base64 in
   `FIGDATA["<name>.webp"]`).
2. Put `labels/<figid>.svg` **inline, unchanged**, straight after that `<img>`. Do not edit the svg:
   its `viewBox` is already `0 0 <image pixel width> <image pixel height>`.
3. Keep `data-f` equal to the image file name - `lbloverlay.js` keys the zoom overlay on it.

`lbloverlay.js` needs no change. It wraps the `<img>` in `.picw` and absolutely positions `.lblov`
over it at `width:100%;height:100%`.

## Why the viewBox is the image's pixel size

`.lblov` is stretched to the image box. An svg whose `viewBox` **aspect** differs from the image
aspect is letterboxed by the browser (`preserveAspectRatio` default = `meet`) and every label shifts -
on `np10_s7_b0` that is a 370 px shift. 18 of the 50 figures had a mismatched aspect (22.9% .. 63.0%)
before this package; all 50 are now written in image space, so the layer is 1:1 in any viewer.

A uniform scale factor is fine: `bio3_dose.webp` is 2800x1840 and its layer is `viewBox 0 0 1400 920`
- half size, same aspect, no shift. What breaks is a **different aspect**, not a different size.

## Verify

```
python3 check_layer.py            # run next to out/ and labels/
```

It prints, per figure, the viewBox, the image size and the aspect difference. **Every figure with an
image must read `0.00%` and the script must exit 0.** The 6 text-only blocks have no image and print
`(text-only, no image)`; they are rendered as the svg alone.

## Gates the build must confirm

Measured at a 320 px card width, in the figure's own coordinates:

- labels outside the canvas: **0**
- overlapping label pairs: **0**
- strict text-on-text (any bbox intersection): **0**
- text under 11 px: **0**
- orphans (element label not touching the drawing, no leader, further than 45 px from its target): **16**
- leader path: at most **one bend**, length **<= 1.5x** the direct distance to its anchor, and never over
  the drawing's ink (`gate_leader_path.py`). Currently **15 failures**, all accepted as documented exceptions
  (see below).

**Axis tick exception (agreed with the owner):** a short numeric label (1-4 characters, digits and
.,+-) whose box lies within **N = 24 px at 320 card width** of the drawing's ink is labelling its
axis and never needs a leader. It is not counted as an orphan. Anything further away is still an
orphan and must get a leader or be moved next to its element.

Known and still open, not covered by this package: 24 labels sit over the drawing's ink, 15 element
labels are orphans, 8 leaders cross ink, 13 labels need a leader. Those are the next pass.


## Accepted exceptions (owner decision, 2026-12-24)

These are known, measured and deliberately left as they are. Do not "fix" them silently.

### Leader paths still failing the path gate (15)

Every one of them is a long sentence label in a narrow figure: there is no ink-free, label-free spot
within 115 units of its anchor, so the straight segment cannot be drawn without crossing the drawing.
The owner's decision: **do not shorten the author's text and do not change the canvas aspect**. The real
fix, recorded as a proposal only, is to move long labels to the figure caption and leave a number on the
drawing - that needs the app owner's approval and is not done here.

| figure | label | bends | length | direct | ratio |
|---|---|---|---|---|---|
| np10_s5_b1 | keeps only pairs within a  | 6 | 440 | 252 | 1.75 |
| np10_s5_b1 | Sinograms | 8 | 219 | 93 | 2.36 |
| np10_s5_b1 | one per angle | 9 | 462 | 179 | 2.58 |
| np10_s7_b2 | the bore | 8 | 274 | 248 | 1.10 |
| np1_s11_b0 | x = emitted particle or qu | 8 | 406 | 74 | 5.48 |
| np1_s11_b0 | Q = [m(A) − m(B) − m(x)] × | 10 | 504 | 173 | 2.91 |
| np1_s11_b0 | positive Q: the change can | 4 | 298 | 186 | 1.60 |
| np1_s3_b0-a | λ = 2×10⁻¹¹ m | 6 | 230 | 97 | 2.37 |
| np1_s6_b1 | × 10⁻²⁷ kg | 10 | 409 | 455 | 0.90 |
| np1_s6_b1 | ≈ 1 u | 11 | 1167 | 330 | 3.53 |
| np2_s12_b1 | Z drops by 1, mass number  | 5 | 178 | 145 | 1.23 |
| np2_s3_b1-a | He | 3 | 98 | 178 | 0.55 |
| np2_s8_b0 | ground state | 0 | 22 | 22 | 1.00 |
| np6_s2_b3 | S | 0 | 29 | 29 | 1.00 |
| np8_s10_b1 | Crystal | 4 | 305 | 179 | 1.70 |

### np1_s10_b1 "Percentage of parent isotope remaining" (measured, accepted)

Rotated axis title, 39.4 units = **11.6 px at a 320 px card** - above the 11 px floor and legible in the
320 card render. It has no free spot in its canvas, so it stays where it is, over the plot. Owner's decision:
do not shorten the author's text and do not change the canvas aspect.

### Labels that legitimately sit on ink (5)

A label whose whole job is to mark the element it sits on is correct on the ink:
`np1_s6_b3` 1H / 2H / 3H (isotope symbol inside its atom), `np1_s3_b1` IR (band name on its own band),
`np5_s3_b0-b` 99m (standard nuclide notation above 43, left of Tc).

### Deferred felt-lane defect

`np1_s6_b3`: the generated felt protons are orange/amber while the source and the legend say red
(`#dc2626`). The live app still shows the flat SVG, which is correct, so this is not shipped yet; the
image must be regenerated with red protons before np ships as felt. A label change cannot fix it.
