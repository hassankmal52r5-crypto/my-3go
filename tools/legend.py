# -*- coding: utf-8 -*-
"""Turn a dense label layer into numbered markers on the structures plus a legend under the
   figure. One number per label, in reading order (top to bottom, then left to right), the same
   number in both language groups because both are pinned to the same structure points."""
import re

def _groups(body):
    out={}
    for cls in ('lbl-en','lbl-ar'):
        m=re.search(r'<g class="%s"[^>]*>(.*?)</g>'%cls, body, re.S)
        if m: out[cls]=(m.start(1),m.end(1),m.group(1))
    return out

def _items(inner):
    items=[]; dot=None
    for m in re.finditer(r'<circle cx="([-\d.]+)" cy="([-\d.]+)"[^>]*/>|<text([^>]*)>([^<]*)</text>', inner):
        if m.group(1) is not None:
            dot=(float(m.group(1)),float(m.group(2)))
        else:
            items.append({'attrs':m.group(3),'txt':m.group(4),'dot':dot})
    return items

def convert(html, marker_r=None, font=None, card_px=282):
    """Returns (html, legend_en, legend_ar, n) or (html, None, None, 0) if nothing to do."""
    m=re.search(r'(<svg[^>]*class="lblov"[^>]*viewBox="0 0 ([\d.]+) ([\d.]+)"[^>]*>)(.*?)(</svg>)', html, re.S)
    if not m: return html, None, None, 0
    head, W, H, body, tail = m.group(1), float(m.group(2)), float(m.group(3)), m.group(4), m.group(5)
    gs=_groups(body)
    if 'lbl-en' not in gs: return html, None, None, 0
    en=_items(gs['lbl-en'][2]); ar=_items(gs['lbl-ar'][2]) if 'lbl-ar' in gs else []
    if not en: return html, None, None, 0
    order=sorted(range(len(en)), key=lambda i:(round(en[i]['dot'][1]/40), en[i]['dot'][0]))
    num={i:n+1 for n,i in enumerate(order)}
    f = font if font else round(10.2*W/card_px,1)
    r = marker_r if marker_r else round(f*0.68,1)
    def spread(items):
        # keep two markers from sitting on each other: nudge along the line between them
        pos={i:[it['dot'][0],it['dot'][1]] for i,it in enumerate(items)}
        for _ in range(40):
            moved=False
            for i in pos:
                for j in pos:
                    if j<=i: continue
                    dx=pos[j][0]-pos[i][0]; dy=pos[j][1]-pos[i][1]
                    d=(dx*dx+dy*dy)**0.5
                    if d>=2.15*r: continue
                    if d<0.01: dx,dy,d=1.0,0.0,1.0
                    push=(2.15*r-d)/2+0.5
                    ux,uy=dx/d,dy/d
                    pos[i][0]-=ux*push; pos[i][1]-=uy*push
                    pos[j][0]+=ux*push; pos[j][1]+=uy*push
                    moved=True
            if not moved: break
        for i in pos:
            pos[i][0]=min(max(pos[i][0],r+2),W-r-2); pos[i][1]=min(max(pos[i][1],r+2),H-r-2)
        return pos
    def rebuild(items):
        out=[]
        pos=spread(items)
        for i,it in enumerate(items):
            x,y=pos[i]; n=num[i]
            out.append('<circle cx="%.1f" cy="%.1f" r="%.1f" fill="#1d4ed8" stroke="#ffffff" stroke-width="%.1f"/>'%(x,y,r,r*0.16))
            out.append('<text x="%.1f" y="%.1f" font-size="%.1f" fill="#ffffff" text-anchor="middle" font-weight="700">%d</text>'%(x,y+f*0.34,f,n))
        return ''.join(out)
    fam=re.search(r'<g class="lbl-en"([^>]*)>',body).group(1)
    new_body=('<g class="lbl-en"%s>%s</g>'%(fam,rebuild(en)))
    if ar: new_body+='<g class="lbl-ar"%s>%s</g>'%(fam,rebuild(ar))
    new_svg=head+new_body+tail
    legend_en=' · '.join('%d %s'%(num[i], en[i]['txt'].strip()) for i in order)
    # arabic legend follows the same numbers, matched by structure point
    def key(p): return (round(p[0]),round(p[1]))
    byk={key(it['dot']):it['txt'].strip() for it in ar}
    legend_ar=' · '.join('%d %s'%(num[i], byk.get(key(en[i]['dot']),'')) for i in order)
    return html.replace(m.group(0), new_svg, 1), legend_en, legend_ar, len(en)
