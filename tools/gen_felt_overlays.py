#!/usr/bin/env python3
"""gen_felt_overlays.py - rebuild the ct felt label layers from their coordinate sources.

The overlays in lec/ct-04.js and lec/ct-05.js are generated, never hand-typed: the coordinates come
from felt-labels-1600.json (ct-04) and felt/ct-05/figures.json (ct-05), and this rewrites every
<svg class="lblov lblfelt feltfig ctfelt"> in place. Update the JSON, run this, and the layer
follows - that is the one-line update the ct team asked for.

    python3 tools/gen_felt_overlays.py            # write
    python3 tools/gen_felt_overlays.py --dry      # count only
"""
import html, json, re, sys

ROOT = __file__.rsplit('/tools/', 1)[0]
DRY = '--dry' in sys.argv

def figures(path):
    j = json.load(open(path, encoding='utf-8'))
    figs = j.get('figures', j)
    if isinstance(figs, list):
        return {f['id']: f for f in figs}
    return {k: dict(v, id=k) for k, v in figs.items()}

def layer(fig, vbw, vbh, scale=1.0, off=(0.0, 0.0), abs_px=False):
    parts = []
    for t in fig['labels']:
        if abs_px and 'xframe' in t:
            x, y, size = t['xframe'], t['yframe'], t['sizeframe']
            rot = ' transform="rotate(%s %s %s)"' % (t['rot'], round(x, 2), round(y, 2)) if t.get('rot') else ''
            parts.append('<text x="%s" y="%s" font-size="%s" text-anchor="%s" fill="%s"%s>%s</text>' % (
                round(x, 2), round(y, 2), round(size, 2), t.get('anchor', 'start'),
                t.get('color', '#1f2937'), rot, html.escape(t['t'])))
            continue
        # ct-05 keeps 0-1 fractions of its own viewBox
        fx = t.get('x', 0); fy = t.get('y', 0); fs = t['size']
        if fx <= 1 and fy <= 1 and fs <= 1:
            x, y, size = fx * vbw, fy * vbh, fs * vbh
        else:
            x, y, size = fx * scale + off[0], fy * scale + off[1], fs * (scale if scale != 1.0 else 1.0)
        rot = ' transform="rotate(%s %s %s)"' % (t['rotate'], round(x, 2), round(y, 2)) if t.get('rotate') else ''
        parts.append('<text x="%s" y="%s" font-size="%s" text-anchor="%s" fill="%s"%s>%s</text>' % (
            round(x, 2), round(y, 2), round(size, 2), t.get('anchor', 'start'),
            t.get('color', '#1f2937'), rot, html.escape(t['t'])))
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %s %s" class="lblov lblfelt feltfig ctfelt"'
           ' translate="no" aria-hidden="true" font-family="system-ui,-apple-system,Segoe UI,'
           'Noto Sans Arabic,DejaVu Sans,sans-serif">%s</svg>') % (vbw, vbh, ''.join(parts))
    return svg.replace('"', '\\"')

total = 0
for lec, src, key_prefix in (('ct-04', 'felt-labels-ct04-full.json', 'ct04-'), ('ct-05', 'felt/ct-05/figures.json', 'ct05-')):
    path = ROOT + '/lec/' + lec + '.js'
    s = open(path, encoding='utf-8').read()
    figs = figures(ROOT + '/' + src)
    for fid, fig in sorted(figs.items()):
        if not fid.startswith(key_prefix):
            continue
        m = re.search(r'data-f=\\"%s\\"' % re.escape(fid), s)
        if not m:
            continue
        if 'ct05-' in fid:
            vb = fig['viewBox']; svg = layer(fig, vb[2], vb[3])
        else:
            # ct-04: the label layer shares the figure's own frame, and the coordinates come in that
            # frame's pixels (xframe/yframe/sizeframe). No 1600x1200 box, no conversion: a layer in a
            # 1200x1020 frame given 1600x1200 numbers put every label 4/3 out, which is what the
            # doctor saw as "0.50 missing" and "12 cut at the edge".
            fw, fh = [float(v) for v in fig['frame'].split('x')]
            svg = layer(fig, fw, fh, 1.0, (0.0, 0.0), abs_px=True)
        old = re.compile(r'<svg[^>]*class=\\"lblov lblfelt[^"]*\\"[^>]*>.*?</svg>', re.S).search(s, m.start())
        if old and old.start() - m.end() < 40:
            s = s[:old.start()] + svg + s[old.end():]
        else:
            s = s[:m.end()] + svg + s[m.end():]
        total += 1
    if not DRY:
        open(path, 'w', encoding='utf-8').write(s)
print('%s %d overlay(s)' % ('would rebuild' if DRY else 'rebuilt', total))
