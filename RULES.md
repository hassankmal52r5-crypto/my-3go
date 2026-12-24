# RULES.md - rules learned the hard way

Short, one rule per entry. Each one is here because breaking it cost a real build or a real hour.

## Lecture files that arrive inside a package are MERGED, never copied over

A lecture file in a delivered figure/content package replaces the file in the repo only after the
repo's own version is read and every local edit in it is carried across. The package's `sha256` is
**not** evidence that the repo copy is unmodified: the repo may have moved on after the package was
built, and the hash only proves the package is what the team sent.

What went wrong: the complete `ct-05.js` from a package was copied over the repo's file and it
silently removed the figure wiring that had been added locally (the `data-f` references and their
label layers). Every gate stayed green because the lecture still opened; the figures were simply
gone from it.

How to apply it:
1. Before writing any lecture file from a package, `diff` the repo version against the package
   version and list what the repo has that the package does not.
2. Write the package file, then re-apply every local edit the diff found, or merge the two.
3. Re-run `node tools/gate_keys.js` and the label measurement after the write; a lecture that lost
   its wiring passes every other gate.

## A number the gate cannot read is not a zero

A gate that reads a number out of text fails loudly and names the sheet and the field
(`could not READ the number, not a zero: ct6: no readable quiz line`). It never records 0 and
reports "below the floor", because "missing" and "unreadable" are different answers and the second
one looks like a content defect for as long as nobody checks the parser.

## Say how many files a scan looked at

A scan prints `0 of 79 lecture files scanned`, never a bare `0 suspects`: a zero that could mean
"nothing found" or "nothing opened" is not a result.

## Measure on the image, not on a render of it

A coordinate read from a 1600x1200 render is not a coordinate in the app. The card is ~300px wide on
a phone, the label layer shares the drawing's own frame, and a percentage that sits at 81.6% in the
render can be nowhere near the button on the device. Screenshot the real navigation and judge the
picture.

## Nothing ships without the doctor seeing it

No push, no release, no APK from a working session. The gates passing is the start of the
conversation, not permission.
