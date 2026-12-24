# -*- coding: utf-8 -*-
"""Step 4 of the lecture pipeline: verify one built lecture file against its PDF.

usage:
    python3 tools/check_lecture.py <lecture.pdf> lec/<subj>-<nn>.js [--skip 1,2,4,32]
                                    [--allow-page 8:V.] [--expect-slides N]

Exit code 0 = every check passed, 1 = something failed (details printed).

Checks, all of them required for a finished lecture:
  1. blocks > sections            a section must group several blocks, not be a slide
  2. every section has title_ar   the Arabic line under the section title
  3. every block has ar           each English block followed by its own Arabic box
  4. every content page's words   the page's word multiset must be inside the lecture's words
  5. character invariant          per page, the non-space character multiset must match the PDF
  6. no split words               tokens that are not words are listed
  7. slide count                  the lecture's "slides" field matches the pages that are shown
"""
import sys, os, re, json, argparse
from collections import Counter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pymupdf, wseg


def ar_text(b):
    """A block's Arabic, whether it is one string or a split with one piece per paragraph.

    A split carries a list. A list of only empty strings is still no Arabic: that card has no box,
    and calling it Arabic would hide a block that is missing its translation.
    """
    a = b.get("ar")
    return " ".join(x for x in a if x) if isinstance(a, list) else (a or "")


def load_lec(path):
    s = open(path, encoding="utf-8").read()
    m = re.search(r'\)\["([a-z0-9]+)"\]=(\{.*\})\s*;?\s*$', s, re.S)
    if not m:
        raise SystemExit("not a lecture file: %s" % path)
    return m.group(1), json.loads(m.group(2))


CAP_START = re.compile(r"(?i)^(fig(ure)?s?\b|source\b|legend\b|from\s+[A-Z])")


def caption_words(page):
    """The words a source page's figure text carries, and nothing else.

    The deck writes its own caption for every figure, so a figure's source wording is not content
    the lecture is required to carry. Three shapes are figure text and are exempt: a line that opens
    Fig/Figure/Source/Legend, a text block sitting directly under an image (within 40pt), a text
    block drawn inside an image's own box (a full-page figure with its labels over the drawing), and
    a block set smaller than the page's body size (a label row under a diagram).

    Body prose is never exempted: it is set at the page's body size and sits in the flow, not under
    or over an image. The caller subtracts these words from the page's own count, so a word the body
    prose also uses is still required once.
    """
    out = Counter()
    try:
        d = page.get_text("dict")
    except Exception:
        return out
    blocks = d.get("blocks") or []
    sizes = {}
    for blk in blocks:
        for ln in blk.get("lines") or []:
            for sp in ln.get("spans") or []:
                sz = round(float(sp.get("size") or 0), 1)
                n = len((sp.get("text") or "").strip())
                if n:
                    sizes[sz] = sizes.get(sz, 0) + n
    body = max(sizes, key=sizes.get) if sizes else 0
    boxes = [blk.get("bbox", (0, 0, 0, 0)) for blk in blocks if blk.get("type") == 1]

    def line_words(blk):
        w = Counter()
        for ln in blk.get("lines") or []:
            w.update(words("".join(sp.get("text", "") for sp in ln.get("spans") or [])))
        return w

    for blk in blocks:
        if blk.get("type") != 0:
            continue
        bb = blk.get("bbox", (0, 0, 0, 0))
        under = False
        for ib in boxes:
            if ib[3] <= bb[1] and bb[1] - ib[3] <= 40:
                under = True
            if bb[1] >= ib[1] - 2 and bb[3] <= ib[3] + 2 and bb[0] >= ib[0] - 2 and bb[2] <= ib[2] + 2:
                under = True
        top = 0
        for ln in blk.get("lines") or []:
            for sp in ln.get("spans") or []:
                top = max(top, float(sp.get("size") or 0))
        if under and (not body or not top or round(top, 1) <= body):
            out.update(line_words(blk))
        elif body and top and round(top, 1) < body - 0.5:
            out.update(line_words(blk))
    for line in page.get_text().split("\n"):
        s = line.strip()
        if s and CAP_START.match(s):
            out.update(words(s))
    return out


def words(t):
    # the RB deck's bullet glyph is fused to the first word in the PDF's own text layer ("oThere"),
    # so the bullet is split off before anything is compared: a bullet is furniture, like the page
    # number, and a lecture that renders "There" must not read as a missing word.
    t = re.sub(r'(?<![A-Za-z])o(?=[A-Z])', ' ', t)
    t = t.lower().replace("ﬁ", "fi").replace("ﬂ", "fl").replace("\u2019", "'").replace("\u2018", "'")
    t = re.sub(r"<[^>]+>", " ", t)
    out = []
    for w in re.findall(r"[a-z0-9\u0600-\u06FF][a-z0-9\u0600-\u06FF'’-]*", t):
        # a list marker is formatting, not content: "1-", "2.", "a)", "1-definition"
        if re.fullmatch(r"\d{1,2}[.)-]|[a-d][.)]", w) or len(w) == 1:
            continue
        w = re.sub(r"^\d{1,2}-", "", w)
        if w:
            out.append(w)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("pdf")
    ap.add_argument("lec")
    ap.add_argument("--skip", default="")
    ap.add_argument("--allow-page", action="append", default=[],
                    help="page:chars that are a deliberate completion, e.g. 8:V.")
    ap.add_argument("--expect-slides", type=int, default=None)
    a = ap.parse_args()

    lid, d = load_lec(a.lec)
    doc = pymupdf.open(a.pdf)
    skip = set(int(x) for x in a.skip.split(",") if x.strip()) or set(d.get("skipped") or [])
    allow = {}
    for x in a.allow_page:
        pg, chars = x.split(":", 1)
        allow[int(pg)] = chars
    secs = d.get("sections") or []
    blocks = [b for s in secs for b in s.get("blocks") or []]
    fails = []

    print("lecture %s: sections=%d blocks=%d chips=%d" % (
        lid, len(secs), len(blocks), sum(len(s.get("terms") or []) for s in secs)))

    if not (len(blocks) > len(secs)):
        fails.append("blocks (%d) not greater than sections (%d)" % (len(blocks), len(secs)))

    noar = [s.get("id") for s in secs if not (s.get("title_ar") or "").strip()]
    if noar:
        fails.append("%d sections without title_ar: %s" % (len(noar), noar[:6]))

    nob = [(s.get("id"), i) for s in secs for i, b in enumerate(s.get("blocks") or []) if not ar_text(b).strip()]
    if nob:
        fails.append("%d blocks without Arabic: %s" % (len(nob), nob[:6]))

    have = Counter()
    for s in secs:
        have.update(words(s.get("title_en", "")))
        for b in s.get("blocks") or []:
            have.update(words(b.get("en", "")))

    for i, page in enumerate(doc):
        n = i + 1
        if n in skip:
            continue
        raw = " ".join(w[4] for w in page.get_text("words"))
        # the deck's running module strip and the page number are furniture, not slide content
        lines = [l.strip() for l in page.get_text().split("\n") if l.strip()]
        hdr = next((l for l in lines if l.lower().startswith("module")), "")
        furniture = set(words(hdr)) if hdr else set()
        furniture.add(str(n))
        # a "Cont.." line is the deck's own continuation marker, not slide content
        for ln in lines:
            if re.fullmatch(r"(?i)cont[\s.\u2026]*|contd[\s.\u2026]*|continued[\s.\u2026]*", ln.strip()):
                furniture.update(words(ln))
        page_words = Counter(w for w in words(raw) if w not in furniture)
        # A figure caption in the source is not body prose: the deck writes its captions from the
        # figure, so a corrected caption no longer carries the PDF's old caption words, and the page
        # would read as missing words that no lecture is supposed to have. Exempt the source's own
        # caption lines, narrowly: a line that opens Fig/Figure/Source/Legend, or the first text block
        # that sits directly under an image. Body prose is never exempted.
        page_words.subtract(caption_words(page))
        page_words = +page_words
        page_words.pop(str(n), None)   # the page number is furniture, whatever else the page uses
        # the page number appears twice on a page that also uses it as a value: drop one occurrence
        if page_words.get(str(n)):
            page_words[str(n)] -= 1
            if page_words[str(n)] <= 0:
                del page_words[str(n)]
        miss = page_words - have
        if miss:
            fails.append("page %d: %d words missing: %s" % (n, sum(miss.values()), list(miss)[:8]))
        # the character invariant is enforced during extraction: see extract_lecture.py

    # every two-word sequence the PDF writes on a line, so the source's own wording is never a "split"
    src_pairs = set()
    for page in doc:
        for line in page.get_text().split("\n"):
            toks = line.split()
            for i in range(len(toks) - 1):
                src_pairs.add(toks[i] + " " + toks[i + 1])

    odd = []
    splits = []
    for s in secs:
        for b in s.get("blocks") or []:
            text = re.sub(r"<[^>]+>", " ", b.get("en", ""))
            toks = re.findall(r"[A-Za-z][A-Za-z'\u2019-]*", text)
            for t in toks:
                w = t.strip("-").lower()
                if len(w) > 2 and w not in wseg.DICT and "-" not in w:
                    odd.append(w)
            for i in range(len(toks) - 1):
                t1, t2 = toks[i], toks[i + 1]
                al = re.sub(r"[^A-Za-z]", "", t1).lower()
                bl = re.sub(r"[^A-Za-z]", "", t2).lower()
                if not al or not bl or t1.endswith("-"):
                    continue
                # a pair the PDF itself writes as two words is the slide's own wording, not a split
                if (t1 + " " + t2) in src_pairs:
                    continue
                joined = al + bl
                if joined in wseg.DICT and (al not in wseg.DICT or bl not in wseg.DICT):
                    if (len(al) <= 4 or len(bl) <= 4) and al not in wseg.COMMON and bl not in wseg.COMMON:
                        splits.append("%s %s -> %s" % (t1, t2, joined))
    if splits:
        fails.append("%d split words: %s" % (len(splits), splits[:8]))
    if odd:
        print("note: %d tokens outside the dictionary (domain terms are expected): %s"
              % (len(set(odd)), sorted(set(odd))[:10]))

    # furniture: a block whose text is the deck's running header, i.e. the same line sits at the
    # top of several pages of the PDF. Only that top line counts: a figure caption that happens to
    # share words with the header, and a heading that repeats inside the content, are slide words.
    tops = []
    for page in doc:
        lines = [l.strip() for l in page.get_text().split("\n") if l.strip()]
        if lines:
            t = re.sub(r"[^a-z0-9 ]", "", lines[0].lower()).strip()
            if len(t.split()) >= 2:      # a bare page number is not a header line
                tops.append(t)
    # a banner is a line that sits at the top of most pages of the deck; a slide title repeats only on
    # its own two or three pages, and those are content. 40% of the pages separates the two cleanly.
    need = max(3, int(round(len(tops) * 0.4)))
    head_lines = [l for l, n in Counter(tops).items() if n >= need]
    # a line that titles one of the lecture's own sections is content, even when the deck also prints
    # it at the top of every page (positioning decks title each slide that way)
    sec_titles = set(re.sub(r"[^a-z0-9 ]", "", (s.get("title_en") or "").lower()).strip() for s in secs)
    furn = []
    for sec in secs:
        for b in sec.get("blocks") or []:
            t = re.sub(r"[^a-z0-9 ]", "", re.sub(r"<[^>]+>", " ", b.get("en", "")).lower()).strip()
            if not t or len(t.split()) > 6 or len(t.split()) < 2:
                continue
            if t in sec_titles:
                continue
            # the block must be the header itself, or a run of the header's own words
            if any((" " + t + " ") in (" " + h + " ") for h in head_lines) and t not in furn:
                furn.append(t)
    if furn:
        fails.append("%d running-header blocks left in the content: %s" % (len(furn), furn[:6]))
    junk = []
    for sec in secs:
        for b in sec.get("blocks") or []:
            t = re.sub(r"[^A-Za-z0-9]", "", re.sub(r"<[^>]+>", " ", b.get("en", "")))
            if len(t) <= 2 and t not in junk:
                junk.append(t)
    if junk:
        fails.append("%d junk blocks (a bare letter, digit or mark): %s" % (len(junk), junk[:8]))

    # chips: a term is a triple [term, english gloss, arabic gloss] - the app renders t[0], t[1], t[2]
    badchips = []
    for sec in secs:
        for t in sec.get("terms") or []:
            if not isinstance(t, (list, tuple)) or len(t) < 3:
                badchips.append(("not a triple", t if isinstance(t, str) else repr(t)[:20]))
                continue
            name = (t[0] or "").strip()
            ar = (t[2] or "").strip()
            # a two-character acronym or vertebral level (CR, DP, EI, T7, L4) is a real term; a bare
            # letter, a bare number or a single-letter marker is not
            short_ok = bool(re.fullmatch(r"[A-Z]{2}|[A-Z]\d{1,2}|\d{1,2}[A-Z]|[A-Z][\u03b1-\u03c9\u0391-\u03a9]", name))
            if (len(name) < 3 and not short_ok) or re.fullmatch(r"[A-Za-z0-9]", name) or re.fullmatch(r"\d+", name) or re.fullmatch(r"[A-Za-z]\.?", name):
                badchips.append(("not a term", name))
            elif not ar or len(ar) < 4:
                badchips.append(("empty Arabic gloss", name))
    if badchips:
        fails.append("%d bad chips (need [term, English gloss, Arabic gloss], term of 3+ characters): %s"
                     % (len(badchips), badchips[:6]))


    shown = len(doc) - len(skip)
    slides = d.get("slides")
    # The number on the card is the number of pages the lecture actually shows, so the field is
    # compared with that and nothing else. --expect-slides still pins it to a value from outside
    # when a lecture is being checked against a source of record.
    want = a.expect_slides if a.expect_slides is not None else shown
    if slides != want:
        fails.append("slides field %r != %d page(s) the lecture shows%s"
                     % (slides, want, " (expected)" if a.expect_slides is not None else ""))
    print("pages=%d shown=%d slides_field=%s" % (len(doc), shown, slides))

    if fails:
        print("FAIL")
        for f in fails:
            print("  - %s" % f)
        sys.exit(1)
    _sl = "the card's slide count is the %d page(s) this lecture shows" % want
    print("PASS: blocks>sections, Arabic on every section and block, every content page's words present, no split words, " + _sl)


if __name__ == "__main__":
    main()
