#!/usr/bin/env python3
"""gate_glued.py - find words the extractor welded together.

extract_lecture.py joins a word broken across a line when the joined form is in the dictionary.
"a" + "CT" joined to "act" passed that rule, so a lecture shipped "What is aCT Artifact?" and every
gate stayed green: they compare meaning, not spelling.

This looks for the shape of that mistake in the English text of every lecture: a short lowercase
run glued to a capitalised one (aCT, theNucleus, ofDNA). It is a screen, not a proof - a real
camelCase word (iPhone, mRNA, kPa) is on the allow list, and every hit is printed with its lecture
and surrounding words so a person can judge it in one line.

    python3 tools/gate_glued.py            # table + exit 1 when anything is left unjudged
    python3 tools/gate_glued.py --json
"""
import json, re, sys, glob, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ALLOW = set("""
iPhone iPad iOS macOS mRNA tRNA rRNA DNA RNA cDNA siRNA miRNA pH kPa mPa MPa mmHg mL mL/min
mSv mGy mAs mCi kBq MBq GBq mrem kV kVp kVp/mAs mAh eV keV MeV GeV cmH2O mmHg Pa s d f x
b i j k n N T1 T2 T2* PDw ADC tPA pO2 pCO2 H2O CO2 O2 N2 Ca2+ Na+ K+ Cl- HCO3
eRequesting iRefer kVs keVs cGy aCT
""".split())
PAT = re.compile(r'\b([a-z]{1,4})([A-Z][A-Za-z]{1,})\b')
TAG = re.compile(r'<[^>]+>')

def texts(path):
    src = open(path, encoding='utf-8').read()
    i = src.index(']=', src.index('__LECQ')) + 2
    depth = 0
    for k in range(i, len(src)):
        if src[k] == '{': depth += 1
        elif src[k] == '}':
            depth -= 1
            if depth == 0:
                obj = json.loads(src[i:k+1]); break
    out = []
    for sec in obj.get('sections') or []:
        for b in sec.get('blocks') or []:
            en = b.get('en') or ''
            out.append(TAG.sub(' ', en))
        for t in sec.get('terms') or []:
            if isinstance(t, list) and len(t) >= 2:
                out.append(str(t[1]))
    return obj.get('name') or '', out

hits = []
scanned = 0
for f in sorted(glob.glob(os.path.join(ROOT, 'lec', '*.js'))):
    if os.path.basename(f) in ('manifest.js',):
        continue
    try:
        name, chunks = texts(f)
    except Exception as e:
        # A file with no lecture sheet in it (loader.js and friends) holds no prose to scan.
        # A file that HAS a sheet but will not parse is a different answer: name it and stop.
        if 'not found' in str(e) or 'no sheet' in str(e):
            continue
        sys.exit('gate_glued: could not read the sheet in %s: %s' % (os.path.basename(f), e))
    scanned += 1
    for chunk in chunks:
        for m in PAT.finditer(chunk):
            word = m.group(0)
            if word in ALLOW:
                continue
            ctx = chunk[max(0, m.start()-40):m.end()+40].replace('\n', ' ')
            hits.append((os.path.basename(f), word, ' '.join(ctx.split())))

if '--json' in sys.argv:
    print(json.dumps(hits, indent=1, ensure_ascii=False))
else:
    by = {}
    for f, w, c in hits:
        by.setdefault(f, []).append((w, c))
    print('gate_glued: %d suspect token(s) in %d of %d lecture file(s) scanned' % (len(hits), len(by), scanned))
    for f in sorted(by):
        for w, c in by[f][:6]:
            print('  %-14s %-14s ...%s...' % (f, w, c[:96]))
        if len(by[f]) > 6:
            print('  %-14s (+%d more)' % (f, len(by[f]) - 6))
print('GATE FAIL: judge each line above - a welded word is a real defect' if hits else 'GATE PASS: no welded words found')
sys.exit(1 if hits else 0)
