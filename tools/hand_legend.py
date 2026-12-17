# -*- coding: utf-8 -*-
"""Hand-built legends for figures where several labels share one structure point.

Grouping by geometry is what put the moisture note on the lead foil: the note labels share
their leader with the structure above them, so a nearest-dot rule silently attaches a note
to the wrong thing. Here the pairing is written out by hand per figure, the marker either
sits on its point or is offset with a short leader to it, and the legend is appended as a
span pair inside the figure caption so both languages switch together.

Table shape: (lecture, section id, block index) -> dots + legend text.
A dot is (n, x, y) or (n, marker_x, marker_y, point_x, point_y).
"""
"""Hand-built legends for figures where several labels share one structure point.
The pairing of a note to a structure is given here by hand, not derived from geometry."""
import re, json, sys

def marks(dots, W, card=282):
    f=round(10.2*W/card,1); r=round(f*0.68,1)
    out=[]
    for d in dots:
        n,x,y = d[0],d[1],d[2]
        px,py = (d[3],d[4]) if len(d)>4 else (x,y)
        if (px,py)!=(x,y):
            out.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/>'%(x,y,px,py))
            out.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#475569" stroke-width="3" stroke-linecap="round"/>'%(x,y,px,py))
            out.append('<circle cx="%.1f" cy="%.1f" r="%.1f" fill="#ffffff"/><circle cx="%.1f" cy="%.1f" r="%.1f" fill="#475569"/>'%(px,py,r*0.22,px,py,r*0.13))
        out.append('<circle cx="%.1f" cy="%.1f" r="%.1f" fill="#1d4ed8" stroke="#ffffff" stroke-width="%.1f"/>'%(x,y,r,r*0.16))
        out.append('<text x="%.1f" y="%.1f" font-size="%.1f" fill="#ffffff" text-anchor="middle" font-weight="700">%d</text>'%(x,y+f*0.34,f,n))
    return ''.join(out)

def convert(html, dots, le, la, card=282):
    m=re.search(r'(<svg[^>]*class="lblov"[^>]*viewBox="0 0 ([\d.]+) ([\d.]+)"[^>]*>)(.*?)(</svg>)', html, re.S)
    if not m: return html
    head,W,H,body,tail=m.group(1),float(m.group(2)),float(m.group(3)),m.group(4),m.group(5)
    fam=re.search(r'<g class="lbl-en"([^>]*)>',body).group(1)
    new='<g class="lbl-en"%s>%s</g><g class="lbl-ar"%s>%s</g>'%(fam,marks(dots,W,card),fam,marks(dots,W,card))
    html=html.replace(m.group(0), head+new+tail, 1)
    def addcap(mm):
        g=re.sub(r'(<br>)?<span class="cap-en legend-en">.*?</span><span class="cap-ar legend-ar">.*?</span>','',mm.group(0),flags=re.S)
        return g.replace('</div>','<br><span class="cap-en legend-en">%s</span><span class="cap-ar legend-ar">%s</span></div>'%(le,la))
    return re.sub(r'<div class="figcap">.*?</div>', addcap, html, count=1, flags=re.S)

TABLE={
 ('tech-02','tech2_2',2): dict(
   dots=[(1,230,390),(2,640,620),(3,1010,590),(4,1300,620)],
   en='1 Outer plastic wrapper — prevents moisture contamination · 2 Black paper wrapping — protects the emulsion · 3 X-ray film — sensitive emulsion on both sides · 4 Lead foil sheet — reduces backscatter. Each layer wraps the one inside it, and the wrapper is doubled on the reverse side.',
   ar='1 الغلاف البلاستيكي الخارجي — يمنع تسرب الرطوبة إلى الفيلم · 2 الغلاف الورقي الأسود — يحمي المستحلب · 3 فيلم الأشعة — مستحلب حساس على الوجهين · 4 صفيحة الرصاص — تقلل الإشعاع المرتد. كل طبقة تغلّف اللي بداخلها، والغلاف مضاعف على الوجه الخلفي.'),
 ('tech-02','tech2_2',3): dict(
   dots=[(1,210,319),(2,1255,330),(3,900,620)],
   en='1 Raised dot in one corner — the TUBE SIDE, which faces the teeth and the tube · 2 Opening flap — the LABEL SIDE, which faces away from the tube · 3 Colour coded. A dot in the wrong corner means the film is reversed, and the image comes out lighter and less sharp.',
   ar='1 نقطة بارزة في أحد الأركان — جهة الأنبوب، اللي بتواجه الأسنان والأنبوب · 2 لسان الفتح — جهة الملصق، اللي بتواجه بعيداً عن الأنبوب · 3 مرمّز بالألوان. النقطة في الزاوية الخطأ معناها إن الفيلم معكوس، والصورة بتطلع أفتح وأقل حدة.'),
 ('tech-03','tech3_4',10): dict(
   dots=[(1,706,536,740,584),(2,868,548,833,593),(3,540,730,575,777),(4,690,852,652,808)],
   en='1 Pupil of eye — premolar · 2 Outer canthus — molar · 3 Tip of nose · 4 Ala of nose — central incisor and canine. Each number marks where the central ray meets the face for that tooth.',
   ar='1 بؤبؤ العين — الضاحك · 2 الموق الخارجي — الطاحن · 3 طرف الأنف · 4 جناح الأنف — القاطع المركزي والناب. كل رقم بيحدد وين يلتقي الشعاع المركزي بالوجه عشان السن ده.'),
}
done=0
for (lec,secid,idx),t in TABLE.items():
    P='lec/%s.js'%lec
    s=open(P,encoding='utf-8').read()
    m=re.search(r'(\["[a-z0-9-]+"\]\s*=\s*)(\{.*\})(\s*;?\s*)$',s,re.S)
    d=json.loads(m.group(2))
    sec=next(x for x in d['sections'] if x['id']==secid)
    b=sec['blocks'][idx]
    b['en']=convert(b['en'], t['dots'], t['en'], t['ar'])
    if b.get('ar'): b['ar']=convert(b['ar'], t['dots'], t['en'], t['ar'])
    open(P,'w',encoding='utf-8').write(s[:m.start(2)]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+m.group(3))
    print('done',lec,secid,idx); done+=1
print('figures converted',done)
