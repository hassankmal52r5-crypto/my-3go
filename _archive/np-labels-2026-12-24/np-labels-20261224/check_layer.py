#!/usr/bin/env python3
"""Verify that every label layer matches its image 1:1 in aspect.
The app (lbloverlay.js) overlays labels/<fid>.svg on out/<fid>.png inside .picw with
.lblov{width:100%;height:100%}. If the svg viewBox aspect differs from the image aspect the
browser letterboxes the layer and every label shifts. This prints the check for all figures.
Usage: python3 check_layer.py [dir]   (default: the directory holding out/ and labels/)"""
import os,re,sys,json
from PIL import Image
root=sys.argv[1] if len(sys.argv)>1 else '.'
textonly=set()
fj=os.path.join(root,'figures.json')
if os.path.exists(fj):
    for e in json.load(open(fj)).get('figures',[]):
        if e.get('text_only') or not e.get('image'): textonly.add(e['figid'])
bad=0; n=0
for fn in sorted(os.listdir(os.path.join(root,'labels'))):
    if not fn.endswith('.svg'): continue
    fid=fn[:-4]
    svg=open(os.path.join(root,'labels',fn),encoding='utf-8').read(400)
    m=re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"',svg)
    if not m: print('%-16s no viewBox'%fid); bad+=1; continue
    vw,vh=float(m.group(1)),float(m.group(2))
    img=os.path.join(root,'out',fid+'.png')
    if fid in textonly or not os.path.exists(img):
        print('%-16s viewBox %.0fx%.0f  (text-only, no image)'%(fid,vw,vh)); continue
    W,H=Image.open(img).size; n+=1
    d=abs((vw/vh)-(W/H))/(W/H)*100
    flag='OK ' if d<0.05 else 'BAD'
    if d>=0.05: bad+=1
    print('%s %-16s viewBox %.0fx%.0f  image %dx%d  aspect diff %.2f%%'%(flag,fid,vw,vh,W,H,d))
print('\n%d figures checked, %d bad'%(n,bad))
sys.exit(1 if bad else 0)
