# -*- coding: utf-8 -*-
"""Rebuild a page's text from word boxes: x-gaps inside a line, flush-edge test across lines."""
import pymupdf, re
import os as _os, gzip as _gzip
_HERE=_os.path.dirname(_os.path.abspath(__file__))
def _load_words(name):
    plain=_os.path.join(_HERE,name); gz=plain+'.gz'
    if _os.path.exists(gz):
        with _gzip.open(gz,'rt',encoding='utf-8',errors='ignore') as f: return set(f.read().split())
    if _os.path.exists(plain):
        return set(open(plain,encoding='utf-8',errors='ignore').read().split())
    return set()
DICT=_load_words('vocab_full.txt')
MINED=_load_words('vocab_mined.txt')
if not DICT:
    _d=_os.path.join(_HERE,'dict.txt')
    DICT=MINED|(set(open(_d,encoding='utf-8',errors='ignore').read().split()) if _os.path.exists(_d) else set())
KNOWN=DICT|MINED
COMMON=set('''a an the and or but if then than that this these those of in on at to from by for with as is are was were be been being it its he she they we you i his her their our your my me us them him do does did done have has had not no nor so such very can could may might must shall should will would there here when where which who whom whose what how why all any each every some most more much many few less least own same other another also just only even still yet again once about above after against before below between both during into through under until up down out off over two one per via etc vs'''.split())
def merge_ok(a,b):
    if not a or not b: return False
    if not a[-1].isalpha() or not b[0].isalpha(): return False
    al=re.sub(r'[^A-Za-z]','',a.split('-')[-1]).lower(); bl=re.sub(r'[^A-Za-z]','',b).lower()
    if not al or not bl: return False
    if bl in COMMON and al in DICT: return False
    if len(bl)<=3 and (al+bl) in DICT: return True
    if al in DICT and bl in DICT: return False
    if (al+bl) in KNOWN: return True
    if len(al)<=2 and al not in DICT: return True
    return False
def median_gap(page):
    words=page.get_text('words')
    gaps=[]
    lines={}
    for w in words:
        x0,y0,x1,y1,t,b,l,n=w[:8]
        if t.strip(): lines.setdefault((b,l),[]).append((x0,x1,t))
    for k,ln in lines.items():
        ln.sort()
        for i in range(1,len(ln)):
            a=re.sub(r'[^A-Za-z]','',ln[i-1][2]).lower(); c=re.sub(r'[^A-Za-z]','',ln[i][2]).lower()
            if a in DICT and c in DICT:
                gaps.append(ln[i][0]-ln[i-1][1])
    if not gaps: return None
    gaps.sort()
    return gaps[len(gaps)//2]

def page_text(page):
    thr=None
    mg=median_gap(page)
    if mg: thr=0.4*mg
    words=page.get_text('words')      # x0,y0,x1,y1,word,block,line,wordno
    if not words: return ''
    lines={}
    for w in words:
        x0,y0,x1,y1,t,b,l,n=w[:8]
        if not t.strip(): continue
        lines.setdefault((b,l),[]).append((x0,x1,t))
    ordered=[lines[k] for k in sorted(lines)]
    blockof=[k[0] for k in sorted(lines)]
    for ln in ordered: ln.sort()
    # paragraph left edge = most common line start
    starts=[ln[0][0] for ln in ordered if ln]
    left=min(starts) if starts else 0
    out=[]           # list of paragraphs (strings)
    cur=''
    prev=None
    prevblock=None
    for idx,ln in enumerate(ordered):
        if not ln: continue
        thisblock=blockof[idx]
        # inside the line: join fragments whose gap is tiny
        # the space width is a property of THIS line's font and size, not of the page: a caption
        # set larger than the body has wider spaces, and a line written as one run has narrower
        # ones. A page-wide threshold glued whole sentences together (ct-06 p38). So the line's own
        # median gap is the base, and only a gap far tighter than it - or a pair the dictionary
        # says is one word - is joined.
        gaps=[ln[i][0]-ln[i-1][1] for i in range(1,len(ln))]
        base=mg
        if len(gaps)>=2:
            g=sorted(gaps); base=g[len(g)//2]
        line=''
        for i,(x0,x1,t) in enumerate(ln):
            if i==0: line=t; continue
            gap=x0-ln[i-1][1]
            if gap < 0: join=True
            elif base: join = gap < 0.15*base or (gap < 0.35*base and merge_ok(ln[i-1][2], t))
            else: join = merge_ok(ln[i-1][2], t)
            line += t if join else ' '+t
        if prev is None or thisblock!=prevblock:
            if prev is not None: out.append(cur)
            cur=line
        elif prev is None:
            cur=line
        else:
            flush = prev[-1][1] >= max(p[1] for p in prev) - 2.0
            start_ok = ln[0][0] <= left + 6.0
            if flush and start_ok:
                if merge_ok(prev[-1][2], ln[0][2]): cur+=line
                else: cur+=' '+line
            else:
                out.append(cur); cur=line
        prev=ln; prevblock=thisblock
    if cur: out.append(cur)
    # a paragraph that starts with a lower-case word is a continuation
    merged=[]
    for p in out:
        if merged and p[:1].islower() and not merged[-1].rstrip().endswith(('.',':',';','!','?')):
            merged[-1]=merged[-1]+' '+p
        else:
            merged.append(p)
    return '\n'.join(x.strip() for x in merged if x.strip())

def finalize(text, vocab):
    known=DICT|vocab
    SHORT=set('a i an am as at be by do go he if in is it me my no of on or ox so to up us we'.split())
    def core(w): return re.sub(r'[^A-Za-z]','',w).lower()
    def is_ok(c, raw=''):
        # a short all-caps token is a term, not a broken word: CT, MPR, PET, HU, Gy, kVp. Without
        # this, "a CT" became "aCT" and "and MPR" became "andMPR", because the repair merged a
        # two-letter acronym into its neighbour whenever the glued form happened to be a word.
        if raw and len(raw) <= 5 and raw.isupper() and raw.isalpha(): return True
        return (c in known and len(c)>=3) or c in SHORT
    toks=[t for t in text.split(' ') if t]
    for _pass in range(400):
        changed=False
        for i,w in enumerate(toks):
            c=core(w)
            if not c or is_ok(c, w): continue
            if w[0] in '-–—' or w[-1] in '-–—': continue
            cands=[]
            if i>0 and toks[i-1][-1] not in '-–—' and is_ok(core(toks[i-1]+w)): cands.append(('L',i-1))
            if i+1<len(toks) and toks[i+1][0] not in '-–—' and is_ok(core(w+toks[i+1])): cands.append(('R',i))
            pass  # splitting a token is disabled: it can drop characters
            if len(cands)!=1: continue
            kind,val=cands[0]
            if kind=='L': toks[val]=toks[val]+w; toks[i]=''
            elif kind=='R': toks[i]=w+toks[i+1]; toks[i+1]=''
            else: toks[i]=val[0]+' '+val[1]
            toks=[t for t in toks if t]
            changed=True
            break
        if not changed: break
    residue=[w for w in toks if core(w) and not is_ok(core(w)) and len(core(w))>2]
    return ' '.join(toks), residue

def last_resort(text, vocab):
    known=DICT|vocab
    def core(w): return re.sub(r'[^A-Za-z]','',w).lower()
    toks=[t for t in text.split(' ') if t]
    for _ in range(4):
        changed=False
        for i,w in enumerate(toks):
            c=core(w)
            if len(c)<3 or c in known: continue
            if w[0] in '-–—' or w[-1] in '-–—': continue
            merged=False
            if i+1<len(toks) and toks[i+1][0] not in '-–—':
                j=core(w+toks[i+1])
                if j in known: toks[i]=w+toks[i+1]; toks[i+1]=''; merged=True
            if not merged and i>0 and toks[i-1][-1] not in '-–—':
                j=core(toks[i-1]+w)
                if j in known: toks[i-1]=toks[i-1]+w; toks[i]=''; merged=True
            if merged:
                toks=[t for t in toks if t]; changed=True; break
        if not changed: break
    return ' '.join(toks)


def check_invariant(page, text):
    """Every non-space character of the raw words must survive into the text."""
    import collections
    raw=''.join(w[4] for w in page.get_text('words'))
    a=collections.Counter(c for c in raw if not c.isspace())
    b=collections.Counter(c for c in text if not c.isspace())
    missing={k:a[k]-b.get(k,0) for k in a if a[k]>b.get(k,0)}
    if missing:
        raise AssertionError('page %d lost characters: %s' % (page.number+1, missing))
    return True
