# Overriding the app's chrome: read this before writing a rule

**Two lines that each cost a round today:**

- `:root:root` has to be a compound on the `html` element — `:root html` matches nothing, because
  `html` is the root and can never be its own descendant.
- Day ships with the theme attribute **absent**, not set to `"day"`. A day rule written as
  `[data-theme="day"]` silently never fires; use `:not([data-theme="night"])`.

**The app injects its felt-chrome stylesheet at runtime, into the document, after every stylesheet
that ships in `index.html`.** A `<link>` in the head, or a style block in the body, is still earlier
in the cascade than the injected sheet.

## What that costs you

`!important` on both sides does not help. At equal specificity the injected rule wins on source
order, so your rule does nothing and the page looks exactly as it did before. This has now cost a
round three times in one day: the header, the tab strip, the chips.

Measured on the served 1.8.22 build:

| rule | sheet | specificity | result |
|---|---|---|---|
| `html body #app #tabstrip > button[data-tab="notes"]` | mine | 2 ids, 1 attr | loses |
| `html body #app #tabstrip button[data-tab="notes"]` | injected | 2 ids, 1 attr | wins |

`>` adds no specificity. Two ids and one attribute on each side, so the later sheet takes it.

## How to write it

Two class-levels above the app's rule, and repeat every state the app keys on:

```css
html:root:root:not([data-theme="night"]) body #app #tabstrip > button[data-tab="notes"]{ ... }
html:root:root[data-theme="night"] body #app #tabstrip > button[data-tab="notes"]{ ... }
```

- `:root:root` is a compound on the same element. `:root html` matches nothing: html *is* the root,
  so it can never be its own descendant. That mistake silently drops the whole rule.
- **Day ships with the theme attribute off**, not set to `day`. Guard day rules with
  `:not([data-theme="night"])`, never `[data-theme="day"]`, or they stop applying in the real app.
- Repeat the id (`#app #tabstrip`) and the attribute (`[data-tab="notes"]`). An override that drops
  either loses however many classes it stacks.

## Verify it where it ships

A harness that appends your CSS to the end of `<body>` proves nothing: it puts you after the
injected sheet and every rule appears to work. Load the page with the files as real `<link>` tags in
the head, then read the **computed** value off the element. Grep cannot answer this question, and
neither can a screenshot taken from a harness.

## Contrast on the wool

Label ink has to be measured against the wool actually under the glyphs, not the plate's average:
sample the pixels under the label's own text box (a Range over the button's text), take the median
luminance, and use that. Worst-pixel percentiles on wool are dominated by the fibre's own clumps and
come out around 1.2:1 on every label, including ones that read perfectly. Measured 26 Dec 17:10 on
the served build, all sixteen labels are at or above 4.5:1 by median; before the ink pass nine were
under, the lowest at 2.59.

## A number written in a stylesheet is a claim, not a measurement

The ink file that went in with this round carried its own note: "prog 5.80:1, already passed,
untouched". Measured on the served build, night Progress was **3.63:1** — the worst label in the
set, on a screen he opens every night. Two more labels were still under 4.5 *after* the pass had
been applied: day Doctor 4.41, night Mistake 4.45.

So: every contrast number you find in a patch file, a comment, a commit message or a handover note
is a claim. Re-measure it on the served build before you trust it, **including numbers you wrote
yourself an hour earlier**. They drift whenever the plate, the dye, the shadow stack or the injected
runtime sheet changes, and the comment in the file has no way of knowing that happened.

The cost of checking is one render and one table. The cost of not checking is a label nobody can
read that everybody believes is fine.
