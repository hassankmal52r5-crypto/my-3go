v8 - labels that stay inside their canvas, and labels that stay readable at night

WHAT CHANGED (on top of v7)
1. Night contrast. Night mode paints svg labels light; over the cream felt drawings that was
   white on white. Two mechanisms now run together:
   - a dark scrim rect behind each label (class lblscrim, #14102d at 0.78), hidden in day and
     shown at night: 77 in photo9, 54 in tech4, and the rest of the four lectures;
   - a dark stroke halo (paint-order: stroke) on the label text in the same four lectures.
   The text stays light, the ground behind it is dark, in both directions of artwork.
2. lec/photo-05.js was rebuilt from its pre-night copy after a bad edit; it carries the scrims
   only (no halo) and is verified below.

VERIFIED (tools/measure_edges.js, measured in the browser, not estimated)
   photo9, photo5, np9, tech4 at 320 and 390, both label layers:
   0 labels past their canvas, 0 overlapping pairs, 678 label measurements.

NOT DONE YET
   tools/measure_contrast.js measures the contrast of each label against the pixels behind it.
   It reports 0 failures on the current tree, but it also reports 0 when the scrims, the halos
   and the text colour are deliberately broken, so it is NOT yet a gate. Do not treat its PASS
   as evidence. The images (night-contrast-320.png, night-state-320.png) are the evidence for now.

Base: 75a3971. Supersedes v7.
