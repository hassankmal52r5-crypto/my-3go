#!/usr/bin/env python3
"""Leader-path gate: a leader must be a near-straight line to its anchor.
Fails a leader when it has more than one bend, or its length exceeds 1.5x the direct distance,
or it runs over the drawing's ink. Prints figure, label, bends, length, direct distance."""
import json, math, os
import numpy as np
from PIL import Image
figs=json.load(open('figures.json'))['figures']
bad=[]
for f in figs:
    fid=f['figid']
    img='out/%s.png'%fid
    ink=None; sx=sy=1
    if os.path.exists(img) and not f.get('text_only'):
        a=np.array(Image.open(img).convert('RGBA')); ink=a[...,3]>40
        H,W=ink.shape; vw,vh=f['viewBox'][2],f['viewBox'][3]; sx,sy=W/vw,H/vh
    for L in f.get('labels') or []:
        pts=L.get('leader')
        if not pts or len(pts)<2: continue
        # Douglas-Peucker with a 2-unit tolerance, then count bends
        def dp(points, eps):
            if len(points)<3: return points
            (x1,y1),(x2,y2)=points[0],points[-1]
            dx,dy=x2-x1,y2-y1
            n=(dx*dx+dy*dy)**0.5 or 1e-9
            imax,dmax=0,-1
            for i in range(1,len(points)-1):
                px,py=points[i]
                d=abs(dy*px-dx*py+x2*y1-y2*x1)/n
                if d>dmax: dmax,imax=d,i
            if dmax>eps:
                return dp(points[:imax+1],eps)[:-1]+dp(points[imax:],eps)
            return [points[0],points[-1]]
        simp=dp([tuple(p) for p in pts],2.0)
        bends=max(0,len(simp)-2)
        ln=sum(math.dist(simp[i],simp[i+1]) for i in range(len(simp)-1))
        tx,ty=L.get('target_x',simp[-1][0]),L.get('target_y',simp[-1][1])
        direct=math.dist((simp[0][0],simp[0][1]),(tx,ty)) or 1e-6
        ratio=ln/direct
        over=0.0
        if ink is not None:
            n=max(2,int(ln))
            for i in range(n+1):
                t=i/float(n)
                # walk the polyline
                seg=ln*t; acc=0
                for k in range(len(simp)-1):
                    d=math.dist(simp[k],simp[k+1])
                    if acc+d>=seg or k==len(simp)-2:
                        u=0 if d==0 else min(1,(seg-acc)/d)
                        px=simp[k][0]+(simp[k+1][0]-simp[k][0])*u
                        py=simp[k][1]+(simp[k+1][1]-simp[k][1])*u
                        X=int(px*sx); Y=int(py*sy)
                        if 0<=Y<ink.shape[0] and 0<=X<ink.shape[1] and ink[Y,X]: over+=1
                        break
                    acc+=d
            over=over/float(n+1)
        if bends>1 or ratio>1.5 or over>0.25:
            bad.append((fid,L['text'][:26],bends,round(ln,1),round(direct,1),round(ratio,2),round(over,2)))
print('LEADER PATH FAILURES (bends>1, length>1.5x direct, or over ink):',len(bad))
for b in sorted(bad,key=lambda r:-r[5]): print('   ',b)
json.dump(bad,open('/tmp/leaderpath.json','w'))
