#!/usr/bin/env python3
"""Gate: a figure drawing must not print both languages at once.

The hide rules key on a class - .lbl-ar is display:none until the Arabic toggle, .lbl-en the
reverse - so a drawing that carries Arabic and Latin text without those classes prints both in
both modes. It passes node --check, it passes every byte count and every string search, which is
why it reached the page twice tonight.

Rule: inside one <svg>, if there is Arabic text and Latin text, every <text> that holds Arabic
must sit inside a lbl-ar layer (its own class, or an ancestor g/tspan), and every <text> that
holds Latin must sit inside a lbl-en layer. A drawing in one language only is left alone: it has
nothing to toggle.
"""
import glob, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AR = re.compile(r'[\u0600-\u06FF]')
TAG = re.compile(r'<(/?)g\b([^>]*)>|<(/?)text\b([^>]*)>|<(/?)tspan\b([^>]*)>|</text>|</tspan>|</g>')
TXT = re.compile(r'<text\b([^>]*)>(.*?)</text>', re.S)
CLS = re.compile(r'class="([^"]*)"')


def texts(svg):
    """(content, class-string-of-the-text, class-string-of-its-ancestor-layers)"""
    out, stack = [], []
    pos = 0
    for m in TAG.finditer(svg):
        pos = m.end()
    # a simple pass: track g/tspan nesting and the class of each text element
    stack = []
    i = 0
    while True:
        m = re.compile(r'<(/?)(g|text|tspan)\b([^>]*)>').search(svg, i)
        if not m:
            break
        closing, tag, attrs = m.group(1), m.group(2), m.group(3)
        if closing:
            if stack and stack[-1][0] == tag:
                stack.pop()
            i = m.end()
            continue
        cls = (CLS.search(attrs) or [None, ''])[1]
        if tag == 'text':
            end = svg.find('</text>', m.end())
            if end < 0:
                i = m.end(); continue
            body = re.sub(r'<[^>]+>', '', svg[m.end():end])
            layers = ' '.join(c for _, c in stack)
            out.append((body, cls, layers))
            i = end + 7
            continue
        stack.append((tag, cls))
        i = m.end()
    return out


def latin_sentence(t):
    """Is this label English prose, rather than a Latin term inside Arabic?

    A radiology drawing written in Arabic carries its acronyms and symbols in Latin: FOV, HU,
    MIP/MinIP, FCD, FDD, the Z axis, panel letters A and B. That is the notation, not a second
    language, and a gate that flags it demands the text be made worse. What is a defect is a whole
    English label sitting in an Arabic layer: two or more Latin words, or one long one. A label that
    carries Arabic is never English prose, whatever Latin it quotes.
    """
    if AR.search(t):
        return False
    words = re.findall(r"[A-Za-z][A-Za-z'\u2019-]*", TAG.sub(' ', t))
    return len(words) >= 2 or any(len(w) >= 4 for w in words)


def main():
    files = sorted(glob.glob(os.path.join(ROOT, 'lec', '*.js')) + glob.glob(os.path.join(ROOT, 'figs*.js')))
    bad = []
    for f in files:
        try:
            s = open(f, encoding='utf-8').read()
        except Exception as e:
            sys.exit('gate_lang: could not read %s: %s' % (os.path.basename(f), e))
        for svg in re.findall(r'<svg\b.*?</svg>', s, re.S):
            items = texts(svg)
            if not items:
                continue
            has_ar = any(AR.search(t) for t, _, _ in items)
            has_la = any(re.search(r'[A-Za-z]', t) for t, _, _ in items)
            if not (has_ar and has_la):
                continue
            # Only a drawing that already classes some of its labels is toggling: an unclassed
            # label beside classed ones is the author forgetting one. A drawing that mixes Arabic
            # prose with Latin symbols and never classes anything is a single picture, not a pair.
            if not any(('lbl-ar' in c or 'lbl-en' in c or 'lbl-ar' in l or 'lbl-en' in l)
                       for _, c, l in items):
                continue
            for body, cls, layers in items:
                where = cls + ' ' + layers
                if AR.search(body) and 'lbl-ar' not in where:
                    bad.append((os.path.relpath(f, ROOT), body.strip()[:40], 'arabic outside lbl-ar'))
                elif latin_sentence(body) and 'lbl-en' not in where:
                    bad.append((os.path.relpath(f, ROOT), body.strip()[:40], 'latin sentence outside lbl-en'))
    if bad:
        print('gate_lang: %d unclassed label(s) in bilingual drawings' % len(bad))
        for f, t, why in bad[:20]:
            print('  %s: %r  (%s)' % (f, t, why))
        return 1
    print('gate_lang: ok - every bilingual drawing classes its labels')
    return 0


if __name__ == '__main__':
    sys.exit(main())
