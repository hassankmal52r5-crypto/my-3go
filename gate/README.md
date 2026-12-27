# The felt gate

Every figure the app draws must be traceable to the slide it was copied from. A plate with no
recorded page cannot be checked against anything, so the repo refuses it before it can ship.

`gate/check.py` is the whole gate. It is plain Python, no dependencies, about a second.

## What it refuses

| rule | refusal |
| --- | --- |
| R1 | a plate with no recorded deck or page |
| R2 | a recorded page the deck does not have |
| R3 | a plate anchored on page 1 of a deck whose page 1 is a title slide |
| R4 | a plate carrying a label that is not on its recorded page |
| R5 | nothing extra: a `felt_svg_*` label carrier and its drawing are one card and are checked as one row |

R4 reads the page two ways: the page's own text layer, and the callout census in
`gate/page-callouts.json` for callouts printed inside the figure's image, where no text layer
can see them. A page absent from the census can only pass R4 on its text layer.

A TEXT page is not held to R4. There the figure is an illustration, not a copy, and the
judgement is human. It still needs a page.

## The blind spots, printed on every run

1. A renamed label passes if the new name also appears on the page.
2. A wrong drawing cannot be seen at all. Nothing here looks at pixels. Refusing a plate with no
   recorded page is what covers that class: a drawing with no origin cannot be compared to
   anything.
3. A callout baked into a figure image counts only once it is in the census.
4. `gate/pages.json` is generated from the deck PDFs, which CI cannot see. A deck that changes
   must be re-run through `gate/build-pages.py` and committed.
5. A plate's image hash is recorded only when `record-plate.py --image` was used. Until then a
   redraw is not detected.

## Modes

- `python3 gate/check.py --mode strict` - every refusal fails. The rule as written.
- `python3 gate/check.py --mode ratchet` - the refusals that existed when the gate went in are
  in `gate/baseline.json` and only count. A new refusal, or a plate that passed yesterday and
  fails today, fails the job. The baseline may only shrink.

The workflow runs ratchet, because main is a publish branch: in strict mode nothing can be
merged, including the fixes that would empty the baseline. Switching is one word in
`.github/workflows/felt-gate.yml`.

## Recording a plate

```
python3 gate/record-plate.py --lec photo-04 --sec 2 --plate felt_photo4_01.webp \
    --deck 4.pdf --page 8 --page-kind FIGURE --image path/to/felt_photo4_01.webp
```

It refuses a page the deck does not have and a page-1 anchor on a title slide, so a mistyped
page cannot enter the record. Labels come from the plate's existing entry; pass `--labels` or
`--labels-file` to replace them.

## Files

| file | what it is |
| --- | --- |
| `gate/check.py` | the gate |
| `gate/provenance.json` | every plate, the deck and page it was copied from, its labels |
| `gate/pages.json` | the text of every page of every deck, plus which pages are covers |
| `gate/page-callouts.json` | callouts transcribed from figure images, by deck and page |
| `gate/baseline.json` | the refusals that existed when the gate went in; may only shrink |
| `gate/build-pages.py` | regenerates `pages.json` from the deck PDFs |
| `gate/seed-provenance.py` | one-off: seeded `provenance.json` from the 78-plate audit |
| `gate/seed-census.py` | one-off: seeded the census from the plates the audit verified faithful |
| `gate/record-plate.py` | record one plate's page and hash |

## Branch protection on main

Settings -> Branches -> Add branch protection rule, branch name pattern `main`:

- Require a pull request before merging: **on**
  - Required approvals: **0** (the check is the gate, not a reviewer)
- Require status checks to pass before merging: **on**
  - Require branches to be up to date before merging: **on**
  - Required checks: **felt gate**
- Do not allow bypassing the above settings: **on** (this is the admin enforcement; without it
  the owner can merge red)
- Restrict who can push to matching branches: **on**, with no users or teams listed
- Allow force pushes: **off**. Allow deletions: **off**

The same thing through the API:

```
gh api -X PUT repos/hassankmal52r5-crypto/my-3go/branches/main/protection \
  -H "Accept: application/vnd.github+json" \
  -F required_status_checks[strict]=true \
  -f 'required_status_checks[contexts][]=felt gate' \
  -F enforce_admins=true \
  -F required_pull_request_reviews[required_approving_review_count]=0 \
  -F required_pull_request_reviews[dismiss_stale_reviews]=true \
  -F allow_force_pushes=false -F allow_deletions=false
```

The check appears in the list only after the workflow has run once on the repo. Commit the
workflow first, let it run, then set it as required.

A passing gate is not approval to publish. The user still approves every change.
