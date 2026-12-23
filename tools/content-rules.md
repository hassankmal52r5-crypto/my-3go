# my-3go · the manifest

The app's specification. Every screen, every block, the content and the theme are judged against it, and a new lecture does not go up until it has been reviewed here.

How to read a rule: **what it says**, **what a violation looks like**, **how to check it**, and **who enforces it today** — a gate in `tools/`, or only the eye.

Status column: `enforced` = a gate refuses it; `partial` = a gate covers part of it; `by eye` = nothing automatic catches it yet.

---

## 1 · Screens

| # | rule | a violation looks like | how to check | enforced by | status |
|---|---|---|---|---|---|
| S1 | Every screen exists in day and in night. | a screen that is only styled for one theme, or reads wrong in the other. | open every screen in both themes and compare. | `tools/gate_css.js` covers presence of the required rules, not every screen. | partial |
| S2 | One plush language everywhere: tab bar, header, buttons, cards, pills, badges, type. Nothing left on the old flat material. | a screen still on the old flat card while the rest are plush. | contact sheet of every screen, both themes, side by side. | by eye | by eye |
| S3 | One light, from the upper left, on every surface. | a card lit from below, or a shadow that disagrees with its neighbour. | visual pass on the contact sheet. | by eye | by eye |
| S4 | Day and night never disagree about a screen's shape or hierarchy — only about colour. | a control that moves, resizes or changes order between themes. | flip the theme on each screen and diff the layout. | by eye | by eye |
| S5 | The sheets that open over a screen are styled like the screen under them. | a sheet on old material over a plush screen. | open each sheet in both themes. | by eye | by eye |
| S6 | Every screen is reachable and readable in Arabic and in English. | a label that only exists in one language, or an English string inside Arabic chrome. | switch the language on each screen. | by eye | by eye |
| S7 | Nothing ships to him before he has seen the screen and said «نزل». | a build on his phone he has not approved. | the deploy chain's last step is his yes. | process, not a gate. | by eye |

The named screens today: boot, the lecture picker, the lecture card (learn), notes, quiz, recall, flashcards, progress, the test bank, the mistakes screen, the rival screen, the boss map and the boss success screen, settings, and the export-progress screen.

---

## 2 · Blocks

| # | rule | a violation looks like | how to check | enforced by | status |
|---|---|---|---|---|---|
| B1 | One Arabic box per English block, in the same order. | a block with no Arabic, or two blocks sharing one box. | `tools/check_lecture.py`, rule 3. | `tools/lint.js` R6, `check_lecture.py` | enforced |
| B2 | A section groups several blocks. One card per slide is not this shape. | `blocks` not greater than `sections`. | `tools/check_lecture.py`, rule 1. | `check_lecture.py` | enforced |
| B3 | Every section carries its Arabic title line. | an empty `title_ar`. | `tools/check_lecture.py`, rule 2. | `check_lecture.py` | enforced |
| B4 | No running-header block, no bare page number, letter or mark. | the deck's repeated header as a card. | `tools/lint.js` R1. | `lint.js` | enforced |
| B5 | No card that retypes a table the lecture already renders, and no sentence repeated across cards. | the same rows twice, once as prose. | `tools/lint.js` R5. | `lint.js` | enforced |
| B6 | A card that is not a table says something. | a card of eleven words or fewer with no table. | `tools/lint.js` R10. | `lint.js` | enforced |
| B7 | An arrow in a card points at a scheme that is drawn on that card. | "→" with nothing drawn. | `tools/lint.js` R2. | `lint.js` | enforced |
| B8 | The card does not talk about the slide as a slide ("shown on the slide", "from the slide"). | source-talk in the prose. | `tools/lint.js` R3. | `lint.js` | enforced |
| B9 | Every block that opens has its night counterpart that matches. | a block or figure with no night treatment, or one that differs in shape. | flip the theme on every block of the lecture. | by eye | by eye |
| B10 | A figure carries exactly one caption; no caption sits without a figure. | two captions on one picture, or a caption over nothing. | `tools/lint.js` R13 / R11. | `lint.js` | enforced |
| B11 | The card's own words are the source page's words — nothing paraphrased, trimmed or summarised, and his typos stay. | a rewritten sentence, a dropped clause. | `tools/check_lecture.py`, rule 4 and 5. | `check_lecture.py` | enforced |
| B12 | No split word in the prose ("radiati on"). | a broken token outside the dictionary. | `tools/check_lecture.py`, rule 6. | `check_lecture.py` | enforced |

---

## 3 · Content

| # | rule | a violation looks like | how to check | enforced by | status |
|---|---|---|---|---|---|
| C1 | A table is English in its header row and in its cells, even when the app is in Arabic. The prose around it stays Arabic. | a table whose headers or cells read Arabic in Arabic mode. | `tools/check_tables.py` — Arabic outside the hidden layer fails, and so does a missing stylesheet rule. | `tools/check_tables.py` (added 2026-12-23) | enforced |
| C2 | The Arabic block covers every sentence of the English it translates — not word for word, but nothing dropped and no meaning missing. | an Arabic box that stops early, like the WR/QF sentence that was missing in bio3. | `tools/lint.js` R6 (word ratio), then read the block. | `lint.js` R6 | partial |
| C3 | An Arabic term stands on its own line, and a Latin term stands on its own when there is no Arabic word for it. The two are never run together. | "الـCR" or a Latin word welded into an Arabic word. | scan for a Latin letter touching an Arabic letter. | by eye | by eye |
| C4 | The exam is English and the explanation is Arabic. | an Arabic question, or an English explanation under an English question. | check each quiz item's `q` and its explanation field. | by eye | by eye |
| C5 | Badge counts come from the data, never hardcoded. | a header that says 34 slides for a 30-slide lecture. | `tools/check_lecture.py`, rule 7. | `check_lecture.py` | enforced |
| C6 | A chip is a real term with an English gloss and an Arabic gloss. | a chip under three characters, a list marker, a letter, or a chip with no Arabic. | `tools/check_lecture.py`, rule 8, `tools/lint.js`. | `check_lecture.py` | enforced |
| C7 | Every source slide maps to a card, or is listed as a reported gap. | a slide that appears nowhere. | `tools/lint.js` R9. | `lint.js` | enforced |

---

## 4 · Theme

| # | rule | a violation looks like | how to check | enforced by | status |
|---|---|---|---|---|---|
| T1 | No purple anywhere. | a purple accent, a purple gradient, a purple hairline. | scan `index.html` for the purple tokens. | nothing — 46 purple tokens still in the sheet. | by eye |
| T2 | Each lecture takes its subject's colour, and that colour is defined in day and in night. | a subject with a missing `--sc`, `--sc-soft`, `--sc-line` or `--sc-ink`. | `tools/gate_colors.js`. | `gate_colors.js` | enforced |
| T3 | A term chip takes the subject colour. | a chip on the global accent instead of the subject's. | `.chip{background:var(--sc-soft);border-color:var(--sc-line);color:var(--sc-ink)}`. | CSS rule + `gate_colors.js` | enforced |
| T4 | The theme is the material, not a layer over it — one pass across every screen, not a patch on one. | one screen plush, the next flat. | contact sheet. | by eye | by eye |
| T5 | Night keeps the same language as day: same hierarchy, same density, only the light changes. | night that changes the layout, or a card that disappears. | flip each screen. | by eye | by eye |
| T6 | Text keeps its contrast in both themes — including the table ink and the table header ink. | an invisible cell on the night card. | the night table rules in `index.html`; visual pass. | `gate_css.js` (presence) | partial |

---

## 5 · Figures

| # | rule | a violation looks like | how to check | enforced by | status |
|---|---|---|---|---|---|
| F1 | No generated or fake radiograph. A weak real image stays as it is. | a synthesized radiograph on a lecture card. | read the figure's record and its key. | `tools/check_figs.py` (declaration), not the origin. | partial |
| F2 | Every figure is produced by an image model, never drawn by code. | an inline `<svg>` standing in for a picture. | count inline `<svg>` in the lecture files. | by eye | by eye |
| F3 | Figures are delivered in batches for his approval, not one at a time. | a single figure sent for a yes. | the delivery, not the file. | process | by eye |
| F4 | Figures and tables never translate: their labels stay English, and their Arabic stays in the data, unshown. | an Arabic label on a drawing in Arabic mode. | `.lbl-ar` is hidden inside tables, `.pic`, `.svgfig` and `#vfull`. | CSS rules + `gate_css.js` (presence) | enforced |
| F5 | A figure is declared: a kept photograph names its page and its key, a drawn figure names its reason, and nothing is upscaled. | a bundle image with no declaration. | `tools/lint.js` R4. | `lint.js` | enforced |
| F6 | A label is painted inside its canvas. | a label cut at the edge. | `tools/gate_edges.js`. | `gate_edges.js` | enforced |
| F7 | A caption is a real caption, not a placeholder and not a duplicate. | an empty caption, or the same sentence under four pictures. | `tools/lint.js` R11. | `lint.js` | enforced |

---

# The audit

Run 2026-12-23 against `8b926a0` plus today's fixes. Scope: the 63 lectures in `lec/manifest.js`. The 14 `clark-*` files sit in the repo but are not in the manifest, so no code path loads them; `lint.js` counts them separately (359 defects) and they are not in the numbers below.

## Screens

| rule | lectures / screens failing | count | where |
|---|---|---|---|
| S1–S6 | every screen | — | the theme pass is running now in the build lane; nothing to audit until it lands. |
| S7 | — | 0 | his last yes was «تمام نزلها», then he widened it to «تتنفذ فكل الشاشات». |

## Blocks

| rule | lectures failing | count | where |
|---|---|---|---|
| B4 thin card | inst3, mri3 | 6 | inst3_2 card 6, inst3_3 card 4, inst3_5 card 3, mri3_2 card 6, mri3_3 card 4, mri3_5 card 3 (11, 11, 6, 11, 11, 6 words) |
| B7 arrow with no drawn scheme | np2 | 1 | np2_2 card 0 |
| B12 unbreakable token | bio3 | 3 | bio3_2 card 2 (tokens of 62, 63 and 65 characters) |
| B10 caption | tech4, tech10 | 7 | tech4_3 cards 3–7 (one caption repeated five times), tech10_14 card 1 and tech10_16 card 0 (empty caption) |
| B11 source words / B2 / B3 | all 63 | 0 | `check_lecture.py` passes for every shipped lecture with a source PDF. |
| B9 night counterpart | every block | — | by eye; nothing measured yet. |

## Content

| rule | lectures failing | count | where |
|---|---|---|---|
| C1 table in Arabic — fixed | 18 lectures carried `.lblov`-wrapped cells, and 2 tables in np-11 were Arabic outright | 51 of 73 tables | the CSS rule that says "a table stays English" was outranked by the `.lblov` rules, so 51 tables flipped to Arabic. Fixed with two lines in `index.html`, and `tools/check_tables.py` now refuses a regression. After: 0 tables show Arabic in either theme. np-11's two tables are now real English tables with the Arabic in the box above them. |
| C2 Arabic short | 10 lectures | 14 blocks fixed | bio3_3, photo9_4, photo10_8, tech4_4, tech5_1, tech5_3, tech5_5 (×2), tech5_7, tech16_1, tech17_1 (×2), tech17_4, tech19_10 |
| C2 still flagged | 13 blocks | 16 flags | all of them the gate counting a table, an inline `<svg>` or a `<style>` block as English words. The Arabic there covers every sentence: bio3_2, tech3_4, tech4_4, tech5_5, tech6_6, tech18_3, tech18_6, tech18_7, tech19_1, tech19_6, tech19_7, tech19_8 (×2), tech19_9, tech19_11, tech19_12 |
| C3 Arabic and Latin run together | 60 lectures | 495 spots | mostly the Arabic conjunction welded to a Latin unit («وGy», «الـCR»). The rule's wording does not say whether that counts; needs his call. |
| C4 exam language | 1 lecture | 1008 items | every quiz question is English (1112 of 1112) ✓, but the explanation field `w` is English in 1008 items and Arabic in 108. If the rule means `w`, the corpus is 90% short of it. |
| C5 badge counts | all 63 | 0 | `check_lecture.py` rule 7. |
| C6 chips | all 63 | 0 | `check_lecture.py` rule 8. |
| C7 coverage gap | photo1, photo5, photo6, photo7, photo11 | 5 | 23/24, 23/26, 28/31, 28/31, 23/25 slides mapped |

## Theme

| rule | failing | count | where |
|---|---|---|---|
| T1 no purple | the app's own stylesheet | 46 | 20 × `#7c3aed`, 7 × `#6d28d9`, 6 × `#a78bfa`, 3 × `#8b5cf6`, 16 × the word `purple`, across the header gradient, the tab bar, chips and the boot screen |
| T2 subject colour | 0 | 0 | `gate_colors.js` passes: all 7 subjects carry `--sc`, `--sc-soft`, `--sc-line`, `--sc-ink` in day and night |
| T3 chip colour | 0 | 0 | `.chip` reads `var(--sc-soft)`, `var(--sc-line)`, `var(--sc-ink)` |
| T4 / T5 / T6 | every screen | — | the theme pass in the build lane owns this; not measured here |

## Figures

| rule | failing | count | where |
|---|---|---|---|
| F5 declaration | 30 lectures | 90 | `lint.js` R4; the heaviest are tech4 (12), tech10 (11), inst3 (9), mri3 (9), photo2 (9), photo4 (9) |
| F2 drawn by code | 47 lectures | 256 inline `<svg>` | bio, ct, np, photo, tech, mri and inst files. If the rule is "every figure comes from an image model", these all fail; if a drawn scheme is a separate, allowed class, the rule needs that sentence. |
| F1 fake radiograph | — | — | `check_figs.py` checks declarations, not origin; nothing automatic can tell a generated radiograph from a real one. |
| F6 label outside canvas | 0 | 0 | `gate_edges.js` passes |
| F7 caption | tech4, tech10 | 7 | same seven as B10 |

---

# Open — needs his call

1. **C4, the exam explanation.** 1008 quiz explanations are English, 108 Arabic. Which field is "the explanation" that must be Arabic: the `w` sentence under the answer, or only the recall/flashcard backs?
2. **F2, drawn figures.** 256 inline `<svg>` figures across 47 lectures are drawn by code. Does the "image model, never code" rule retire them all, or do drawn schemes stand and the rule only covers pictures?
3. **C3, Arabic and Latin run together.** 495 spots, most of them a normal Arabic prefix on a Latin unit («وGy»). Does the rule forbid that, or only a Latin word welded inside an Arabic word?
4. **T1, purple.** The stylesheet still carries 46 purple tokens. Is the theme pass replacing them, or is a purple accent allowed somewhere (the boot screen, the boss)?
5. **The gate counts non-prose as prose.** `lint.js` R6 counts a table, an inline `<svg>` and a `<style>` block inside an English block as English words, so 16 blocks read "thin" while their Arabic covers every sentence. One fix in the gate (strip `<style>`, `<svg>` and `<table>` before counting) would clear all 16. That is a gate change, so it is his call, not ours.
