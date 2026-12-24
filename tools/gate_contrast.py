#!/usr/bin/env python3
"""gate_contrast.py - WCAG contrast for every piece of text a lecture draws.

A figure caption in tech-05 was near-black on the night card: the element existed, the text was
there, and every other gate was green. Contrast is a number, so this measures it: for every visible
text node in a lecture card it takes the colour the browser actually paints and the background it is
actually drawn on, computes the WCAG ratio, and fails by name below the line.

    normal text   4.5:1
    large text    3:1   (>= 24px, or >= 18.66px bold)

    python3 tools/gate_contrast.py                 # every lecture, both themes, 320 and 390
    python3 tools/gate_contrast.py --only tech5,ct4
    python3 tools/gate_contrast.py --json
"""
import json, sys, os, time, socket, subprocess, urllib.request, base64

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
args = sys.argv[1:]
only = []
if '--only' in args:
    only = [x for x in args[args.index('--only') + 1].split(',') if x]
JSON_OUT = '--json' in args

JS = r"""
(function(){
  function parse(c){
    var m=/rgba?\(([^)]+)\)/.exec(c||''); if(!m) return null;
    var p=m[1].split(',').map(function(x){return parseFloat(x)});
    return {r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1};
  }
  function lum(c){
    function f(v){v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)}
    return 0.2126*f(c.r)+0.7152*f(c.g)+0.0722*f(c.b);
  }
  function bgOf(el){
    var n=el;
    while(n&&n.nodeType===1){
      var c=parse(getComputedStyle(n).backgroundColor);
      if(c&&c.a>0.5) return c;
      n=n.parentElement;
    }
    var b=parse(getComputedStyle(document.body).backgroundColor);
    return b&&b.a>0.5?b:{r:255,g:255,b:255,a:1};
  }
  var out=[];
  var nodes=document.querySelectorAll('#app .sec *, #app .card *');
  for(var i=0;i<nodes.length;i++){
    var el=nodes[i];
    var own=[].slice.call(el.childNodes).filter(function(n){return n.nodeType===3&&(n.textContent||'').trim().length>1});
    if(!own.length) continue;
    var cs=getComputedStyle(el);
    if(cs.display==='none'||cs.visibility==='hidden'||el.offsetParent===null) continue;
    if(parseFloat(cs.opacity||'1')<0.5) continue;
    var fg=parse(cs.color); if(!fg) continue;
    var bg=bgOf(el);
    var L1=lum(fg),L2=lum(bg);
    var ratio=(Math.max(L1,L2)+0.05)/(Math.min(L1,L2)+0.05);
    var size=parseFloat(cs.fontSize)||14;
    var weight=parseInt(cs.fontWeight,10)||400;
    var large=(size>=24)||(size>=18.66&&weight>=700);
    var need=large?3:4.5;
    if(ratio+0.01<need){
      out.push({text:(el.textContent||'').replace(/\s+/g,' ').trim().slice(0,60),
                tag:el.tagName.toLowerCase(),cls:(el.className||'').toString().slice(0,40),
                fg:cs.color,bg:'rgb('+Math.round(bg.r)+','+Math.round(bg.g)+','+Math.round(bg.b)+')',
                ratio:Math.round(ratio*100)/100,need:need,size:Math.round(size)});
    }
  }
  return JSON.stringify(out.slice(0,40));
})()
"""

def free_port():
    s = socket.socket(); s.bind(("127.0.0.1", 0)); p = s.getsockname()[1]; s.close(); return p

def main():
    import websocket
    man = open(os.path.join(ROOT, 'lec', 'manifest.js'), encoding='utf-8').read()
    ids = [l['id'] for l in json.loads(man[man.index('{'):man.rindex('}') + 1])['lectures']]
    if only: ids = only
    port, dbg = free_port(), free_port()
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(port)], cwd=ROOT,
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    chrome = subprocess.Popen(['google-chrome', '--headless=new', '--no-sandbox', '--disable-gpu',
                               '--disable-dev-shm-usage', '--remote-debugging-port=%d' % dbg,
                               '--user-data-dir=/tmp/prof-contrast', '--window-size=420,1200',
                               'about:blank'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(80):
        try:
            urllib.request.urlopen('http://127.0.0.1:%d/json/version' % dbg, timeout=1).read(); break
        except Exception: time.sleep(0.5)
    t = [x for x in json.loads(urllib.request.urlopen('http://127.0.0.1:%d/json/list' % dbg).read().decode()) if x['type'] == 'page'][0]
    ws = websocket.create_connection(t['webSocketDebuggerUrl'], timeout=180); mid = [0]
    def send(m, **p):
        mid[0] += 1; ws.send(json.dumps({'id': mid[0], 'method': m, 'params': p}))
        while True:
            r = json.loads(ws.recv())
            if r.get('id') == mid[0]: return r
    def ev(e):
        r = send('Runtime.evaluate', expression=e, returnByValue=True, awaitPromise=True)
        return (r.get('result', {}).get('result') or {}).get('value')
    UN = ("['m3g','m3gb','tourcard','tourbg','m3lock','boot','bootdua','boot-lines','boot-watchdog',"
          "'m3lock-boot','m3lock-css'].forEach(function(i){var n=document.getElementById(i);if(n)n.remove()});"
          "document.documentElement.className=document.documentElement.className.replace(/\\bm3lock\\b/g,'')"
          ".replace(/\\bap-on\\b/g,'');document.body.style.visibility='visible';document.body.style.opacity='1';"
          "var a=document.getElementById('app');if(a){a.style.visibility='visible';a.style.opacity='1'};"
          "window.lecLocked=function(){return false}")
    send('Page.enable'); send('Runtime.enable')
    U = 'http://127.0.0.1:%d/index.html' % port
    send('Page.navigate', url=U + '?cb=%d' % int(time.time())); time.sleep(8)
    ev("try{localStorage.setItem('my3go_tour','1');localStorage.setItem('m3go.own.my-3go','1')}catch(e){}")
    send('Page.navigate', url=U + '?cb=%d' % int(time.time())); time.sleep(9); ev(UN)
    fails = []
    for lid in ids:
        for W in (320, 390):
            for theme in ('night', 'day'):
                send('Emulation.setDeviceMetricsOverride', width=W, height=900, deviceScaleFactor=1, mobile=True)
                ev(UN); ev("window.lecLocked=function(){return false}")
                ev("document.documentElement.setAttribute('data-theme','%s')" % theme)
                ev("try{goLec('%s','learn')}catch(e){}" % lid); time.sleep(1.6)
                raw = ev(JS)
                try: bad = json.loads(raw) if raw else []
                except Exception: bad = []
                for b in bad:
                    fails.append(dict(b, lec=lid, w=W, theme=theme))
    srv.terminate(); chrome.terminate()
    if JSON_OUT:
        print(json.dumps(fails, indent=1, ensure_ascii=False))
    else:
        if fails:
            print('gate_contrast: %d text element(s) below the WCAG line' % len(fails))
            seen = set()
            for f in fails:
                k = (f['lec'], f['text'], f['theme'])
                if k in seen: continue
                seen.add(k)
                print('  %-7s %-5s %3dpx  %-4.2f<%-3.1f  %s on %s  "%s"'
                      % (f['lec'], f['theme'], f['size'], f['ratio'], f['need'], f['fg'], f['bg'], f['text'][:44]))
            print('GATE FAIL: fix the colour or the background, do not lower the threshold')
        else:
            print('GATE PASS: every measured text element is at or above 4.5:1 (3:1 for large text)')
    sys.exit(1 if fails else 0)

if __name__ == '__main__':
    main()
