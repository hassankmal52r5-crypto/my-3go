# felt label layer - test harness

`feltlabels.js` draws the label layer of a felt figure from `felt/<lec>/figures.json`.
It never touches the picture: the image stays the file the card already points at.

## Run it

    python3 tests/extract-style.py          # writes tests/app-style.css from index.html
    (cd . && python3 -m http.server 8765)  # serve the repo root
    node tests/run.mjs http://127.0.0.1:8765 /tmp/shots

`run.mjs` needs `puppeteer-core` and a local Chrome (`/usr/bin/google-chrome`).
It writes `RESULT` (labels drawn, labels outside the frame, label pairs that overlap,
and the generated-vs-hand-written comparison) plus one screenshot per lecture and theme.

## What it checks

* every label's box sits inside the figure's box;
* no two labels overlap;
* for ct-04 the generated layer is compared attribute by attribute with the 116 labels the
  lecture cards already carry by hand.

## Turning it on in the app (not done here)

Add `<script src="feltlabels.js" defer></script>` and, once `__FELT` is populated,

    window.FELTLABELS_ON = true;
    window.FELTLABELS.attach();

Nothing renders unless both happen, so the live lectures are unchanged until someone opts in.
