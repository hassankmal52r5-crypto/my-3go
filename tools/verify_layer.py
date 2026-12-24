import json,re,struct,zlib,sys
def alpha(p):
    raw=open(p,'rb').read(); pos=8; w=h=None; idat=b''
    while pos<len(raw):
        ln=struct.unpack('>I',raw[pos:pos+4])[0]; typ=raw[pos+4:pos+8]; data=raw[pos+8:pos+8+ln]
        if typ==b'IHDR': w,h=struct.unpack('>II',data[:8])
        if typ==b'IDAT': idat+=data
        pos+=12+ln
    px=zlib.decompress(idat); ch=4; prev=bytearray(w*ch); i=0; A=[]; RGB=[]
    for y in range(h):
        ft=px[i]; i+=1; line=bytearray(px[i:i+w*ch]); i+=w*ch
        if ft==1:
            for x in range(ch,len(line)): line[x]=(line[x]+line[x-ch])&255
        elif ft==2:
            for x in range(len(line)): line[x]=(line[x]+prev[x])&255
        elif ft==3:
            for x in range(len(line)): line[x]=(line[x]+(((line[x-ch] if x>=ch else 0)+prev[x])//2))&255
        elif ft==4:
            for x in range(len(line)):
                a=line[x-ch] if x>=ch else 0; b=prev[x]; c=prev[x-ch] if x>=ch else 0
                pp=a+b-c; pa=abs(pp-a); pb=abs(pp-b); pc=abs(pp-c)
                pr=a if (pa<=pb and pa<=pc) else (b if pb<=pc else c)
                line[x]=(line[x]+pr)&255
        prev=line; A.append(bytes(line[x*4+3] for x in range(w)))
        RGB.append(bytes(b for x in range(w) for b in (line[x*4], line[x*4+1], line[x*4+2])))
    return w,h,A,RGB
def ink_at(A,w,h,vx,vy,vbw,vbh):
    px=int(round(vx/vbw*w)); py=int(round(vy/vbh*h))
    if not(0<=px<w and 0<=py<h): return False,None
    for dy in range(-2,3):
        for dx in range(-2,3):
            x,y=px+dx,py+dy
            if 0<=x<w and 0<=y<h and A[y][x]>12: return True,(px,py)
    return False,(px,py)
def parse_card(html):
    svg=re.search(r'<svg[^>]*viewBox="0 0 (\d+) (\d+)"[^>]*class="lblov[^"]*"[^>]*>(.*?)</svg>',html,re.S)
    vbw,vbh=int(svg.group(1)),int(svg.group(2)); body=svg.group(3)
    labels=[]; markers=[]
    for gm in re.finditer(r'<g class="(lbl-en|lbl-ar|mk)">(.*?)</g>', body, re.S):
        kind, seg = gm.group(1), gm.group(2)
        pending=None
        for m in re.finditer(r'<line[^>]*x1="([\d.]+)"[^>]*y1="([\d.]+)"[^>]*x2="([\d.]+)"[^>]*y2="([\d.]+)"|<text[^>]*x="([\d.]+)"[^>]*y="([\d.]+)"[^>]*(?:font-size="([\d.]+)")?[^>]*text-anchor="(\w+)"[^>]*>([^<]*)</text>',seg):
            if m.group(1):
                pending={'x1':float(m.group(1)),'y1':float(m.group(2)),'x2':float(m.group(3)),'y2':float(m.group(4))}
            else:
                fsm=re.search(r'font-size="([\d.]+)"', m.group(0))
                rec={'x':float(m.group(5)),'y':float(m.group(6)),'fs':float(fsm.group(1)) if fsm else 20,'anchor':m.group(8),'text':m.group(9),'leader':pending}
                pending=None
                if kind=='mk': markers.append(rec)
                else: rec['lang']='en' if kind=='lbl-en' else 'ar'; labels.append(rec)
    
    return vbw,vbh,labels,markers
def check(png,html):
    vbw,vbh,labels,markers=parse_card(html)
    w,h,A,RGB=alpha(png)
    issues=[]
    for l in markers:
        if l['leader']:
            hit,_=ink_at(A,w,h,l['leader']['x2'],l['leader']['y2'],vbw,vbh)
            if not hit: issues.append('MARKER-IN-VOID: %s -> (%s,%s)'%(l['text'],l['leader']['x2'],l['leader']['y2']))
    for l in labels:
        est_w=len(l['text'])*l['fs']*0.52
        x0={'middle':l['x']-est_w/2,'start':l['x'],'end':l['x']-est_w}[l['anchor']]
        box=(x0,l['y']-l['fs']*0.8,x0+est_w,l['y']+l['fs']*0.2)
        l['box']=box
        # contrast test: sample the pixels under the label box; a flat light plate under dark text is fine
        x0,y0,x1,y1=[int(round(v)) for v in (box[0]/vbw*w, box[1]/vbh*h, box[2]/vbw*w, box[3]/vbh*h)]
        # contrast against whatever ink sits under the box (flat plates are fine, busy art is not)
        # readability: contrast of the text colour against what is under it, and how busy that is
        vals=[]
        for yy in range(max(0,y0), min(h,y1)):
            row=A[yy]; rgb=RGB[yy]
            for xx in range(max(0,x0), min(w,x1)):
                if row[xx]>12:
                    vals.append(0.2126*rgb[xx*3]/255.0+0.7152*rgb[xx*3+1]/255.0+0.0722*rgb[xx*3+2]/255.0)
        if vals:
            mean=sum(vals)/len(vals)
            var=sum((v-mean)**2 for v in vals)/len(vals)
            sd=var**0.5
            dark=0.017; light=0.83
            cd=(max(mean,light)+0.05)/(min(mean,light)+0.05)
            cl=(max(mean,dark)+0.05)/(min(mean,dark)+0.05)
            if max(cd,cl)<4.5:
                issues.append('TEXT-LOW-CONTRAST: %s (bg L=%.2f, contrast %.1f:1)'%(l['text'],mean,max(cd,cl)))
            elif sd>0.28:
                issues.append('TEXT-OVER-BUSY-INK: %s (sd %.2f)'%(l['text'],sd))
        if box[2]>0.83*vbw and box[1]<0.16*vbh: issues.append('IN-ZOOM-ZONE: '+l['text'])
        EDGE=4.0
        if box[0]<0 or box[2]>vbw or box[1]<0 or box[3]>vbh: issues.append('OFF-CARD: '+l['text'])
        elif box[0]<EDGE or box[1]<EDGE or box[2]>vbw-EDGE or box[3]>vbh-EDGE:
            issues.append('EDGE-TOO-CLOSE: %s (l=%.1f t=%.1f r=%.1f b=%.1f)'%(l['text'],box[0],box[1],vbw-box[2],vbh-box[3]))
        if l['leader']:
            hit,px=ink_at(A,w,h,l['leader']['x2'],l['leader']['y2'],vbw,vbh)
            if not hit: issues.append('LEADER-IN-VOID: %s -> (%s,%s)'%(l['text'],l['leader']['x2'],l['leader']['y2']))
    for i in range(len(labels)):
        for j in range(i+1,len(labels)):
            if labels[i].get('lang') != labels[j].get('lang'): continue
            a,b=labels[i]['box'],labels[j]['box']
            if min(a[2],b[2])-max(a[0],b[0])>0 and min(a[3],b[3])-max(a[1],b[1])>0:
                issues.append('TEXT-ON-TEXT: %s / %s'%(labels[i]['text'],labels[j]['text']))
    return len(labels),issues
if __name__=='__main__':
    n,iss=check(sys.argv[1],open(sys.argv[2],encoding='utf-8').read())
    print('labels',n,'issues',len(iss))
    for i in iss: print(' -',i)
