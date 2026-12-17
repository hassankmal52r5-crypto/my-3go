# -*- coding: utf-8 -*-
"""Apply an Arabic caption batch to the lecture files.

Input is one JSON file and nothing else: a list of {"key": ..., "en": ..., "ar": ...}.
The lecture is derived from the key (np7_9 -> lecture id np7 -> lec/np-07.js), and each
entry is matched to its figure by its English caption, compared byte for byte against the
text already inside that figure's <div class="figcap">. Nothing is retyped and nothing is
placed by position, so an entry whose English does not match the lecture exactly is
reported and left alone rather than guessed at.

A key ending in ".caption" names a figure drawn inside the block html, which has no
data-f key of its own; those are matched in figure order among the captions that still
have no Arabic twin.

Usage: python3 tools/caption_apply.py <batch.json> [--dry]
"""
import json, re, sys, os, html as htmllib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def lecture_file(sid):
    for name in os.listdir(os.path.join(ROOT, 'lec')):
        if not name.endswith('.js'):
            continue
        p = os.path.join(ROOT, 'lec', name)
        head = open(p, encoding='utf-8').read(4000)
        if re.search(r'\["%s"\]\s*=' % re.escape(sid), head):
            return p
    return None


def load(path):
    s = open(path, encoding='utf-8').read()
    m = re.search(r'(\["[a-z0-9-]+"\]\s*=\s*)(\{.*\})(\s*;?\s*)$', s, re.S)
    if not m:
        raise SystemExit('cannot find the lecture object in ' + path)
    return s, m, json.loads(m.group(2))


def plain(inner):
    return re.sub(r'<[^>]+>', '', inner)


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    dry = '--dry' in sys.argv
    if len(args) != 1:
        raise SystemExit(__doc__)
    batch = json.load(open(args[0], encoding='utf-8'))
    if isinstance(batch, dict):
        batch = batch.get('entries') or batch.get('captions') or list(batch.values())
    by_lecture = {}
    for e in batch:
        k = str(e['key'])
        sid = k.split('_')[0]
        # an image-name key carries a trailing i (np10i_2): the lecture is np10
        if sid not in ('',) and re.match(r'^[a-z]+\d+i$', sid):
            sid = sid[:-1]
        by_lecture.setdefault(sid, []).append(e)
    total_applied = 0
    problems = []
    # A batch may not carry the same English twice in one lecture: the matcher would have to
    # pick an occurrence, and picking is exactly what it must never do. Refuse the lecture whole.
    for sid, entries in list(by_lecture.items()):
        seen_en = {}
        for e in entries:
            seen_en[e['en']] = seen_en.get(e['en'], 0) + 1
        dup = [k for k, v in seen_en.items() if v > 1]
        if dup:
            for k in dup:
                problems.append('%s: the same English caption appears %d times in the batch, '
                                'refusing the whole lecture: %r' % (sid, seen_en[k], k[:70]))
            del by_lecture[sid]
    for sid, entries in sorted(by_lecture.items()):
        path = lecture_file(sid)
        if not path:
            problems.append('no lecture file for %s' % sid)
            continue
        src, m, data = load(path)
        applied = 0
        # inline figures: the captions still without a twin, in figure order
        inline = [e for e in entries if '.caption' in str(e['key'])]
        inline_by_sec = {}
        for e in inline:
            sec_of = str(e['key']).split('.caption')[0]
            inline_by_sec.setdefault(sec_of, []).append(e)
        named = [e for e in entries if not str(e['key']).endswith('.caption')]
        want = {e['en']: e for e in named}
        seen = set()
        for sec in data.get('sections') or []:
            for b in sec.get('blocks') or []:
                for lang in ('en', 'ar'):
                    t = b.get(lang)
                    if not t or 'figcap' not in t:
                        continue
                    def repl(mm):
                        nonlocal applied
                        inner = mm.group(1)
                        en_span = re.search(r'<span class="cap-en">(.*?)</span>', inner, re.S)
                        txt = plain(en_span.group(1)) if en_span else plain(inner)
                        if 'cap-ar' in inner:
                            e0 = want.get(txt)
                            if e0 is None or not str(e0.get('status', '')).startswith('replace'):
                                return mm.group(0)
                            seen.add(txt)
                            applied += 1
                            if dry:
                                print('  REPLACE %-14s -> %s %s (existing Arabic twin overwritten)' % (e0['key'], sec.get('id'), lang))
                            return ('<div class="figcap"><span class="cap-en">%s</span>'
                                    '<span class="cap-ar">%s</span></div>' % (e0['en'], e0['ar']))
                        e = want.get(txt)
                        if e is None:
                            return mm.group(0)
                        seen.add(txt)
                        applied += 1
                        if dry:
                            print('  MATCH %-14s -> %s %s' % (e['key'], sec.get('id'), lang))
                        return ('<div class="figcap"><span class="cap-en">%s</span>'
                                '<span class="cap-ar">%s</span></div>' % (e['en'], e['ar']))
                    t2 = re.sub(r'<div class="figcap">(.*?)</div>', repl, t, flags=re.S)
                    queue = inline_by_sec.get(sec.get('id'))
                    if queue:
                        def repl2(mm):
                            nonlocal applied
                            inner = mm.group(1)
                            if 'cap-ar' in inner or not queue:
                                return mm.group(0)
                            e = queue.pop(0)
                            applied += 1
                            if dry:
                                print('  MATCH %-14s -> %s %s (inline, inside its own section)' % (e['key'], sec.get('id'), lang))
                            return ('<div class="figcap"><span class="cap-en">%s</span>'
                                    '<span class="cap-ar">%s</span></div>' % (e['en'], e['ar']))
                        t2 = re.sub(r'<div class="figcap">(.*?)</div>', repl2, t2, flags=re.S)
                    b[lang] = t2
        for e in named:
            if e['en'] not in seen:
                problems.append('%s: English not found in %s: %r' % (e['key'], os.path.basename(path), e['en'][:70]))
        for sec_of, q in inline_by_sec.items():
            for e in q:
                problems.append('%s: no figure without a twin left in section %s' % (e['key'], sec_of))
        if not dry and applied:
            open(path, 'w', encoding='utf-8').write(
                src[:m.start(2)] + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + m.group(3))
        total_applied += applied
        print('%s: %d caption(s) twinned' % (os.path.basename(path), applied))
    print('applied %d of %d' % (total_applied, len(batch)))
    for p in problems:
        print('  UNMATCHED ' + p)
    return 0 if not problems else 1


if __name__ == '__main__':
    sys.exit(main())
