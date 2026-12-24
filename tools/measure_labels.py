#!/usr/bin/env python3
"""measure_labels.py - the real label boxes, measured by the browser.

Why this exists: an estimate (glyphs * 0.55 * font-size) under-measures. On the ct label layers the
estimate found 11 overlapping pairs, all under 1px; the browser found 27, some 130 and 686px wide.
A guess is not a measurement, so this asks the layout engine.

It serves the checkout, opens each lecture in headless Chrome over CDP, calls goLec(), then reads
getBBox() for every <text> inside every svg.lblfelt - the box the browser actually painted - and
reports every pair whose boxes intersect, plus the label's distance to the figure edges.

    python3 tools/measure_labels.py --lectures ct4,ct5 [--json out.json]

Needs google-chrome/chromium and the `websocket-client` package (pip install websocket-client).
Exit 0 always: this is a measuring instrument, not a gate; the gate is whatever consumes --json.
"""
import json, time, socket, subprocess, sys, urllib.request

try:
    import websocket
except ImportError:
    sys.exit("needs websocket-client: pip install websocket-client")

ROOT = __file__.rsplit('/tools/', 1)[0]


def free_port():
    s = socket.socket(); s.bind(("127.0.0.1", 0)); p = s.getsockname()[1]; s.close(); return p


def main():
    argv = sys.argv[1:]
    lectures = (argv[argv.index('--lectures') + 1] if '--lectures' in argv else 'ct4,ct5').split(',')
    out = argv[argv.index('--json') + 1] if '--json' in argv else None
    port, dbg = free_port(), free_port()
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(port)], cwd=ROOT,
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    chrome = subprocess.Popen(['google-chrome', '--headless=new', '--no-sandbox', '--disable-gpu',
                               '--disable-dev-shm-usage', '--remote-debugging-port=%d' % dbg,
                               '--user-data-dir=/tmp/prof-measure-labels', '--window-size=520,1400',
                               'about:blank'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        for _ in range(80):
            try:
                urllib.request.urlopen('http://127.0.0.1:%d/json/version' % dbg, timeout=1).read(); break
            except Exception:
                time.sleep(0.5)
        tab = [t for t in json.loads(urllib.request.urlopen('http://127.0.0.1:%d/json/list' % dbg).read().decode())
               if t['type'] == 'page'][0]
        ws = websocket.create_connection(tab['webSocketDebuggerUrl'], timeout=180)
        mid = [0]

        def send(method, **params):
            mid[0] += 1
            ws.send(json.dumps({'id': mid[0], 'method': method, 'params': params}))
            while True:
                r = json.loads(ws.recv())
                if r.get('id') == mid[0]:
                    return r

        def ev(expr):
            r = send('Runtime.evaluate', expression=expr, returnByValue=True, awaitPromise=True)
            d = r.get('result') or {}
            if 'exceptionDetails' in d:
                return 'EXC:' + str(d['exceptionDetails'])[:200]
            return (d.get('result') or {}).get('value')

        send('Page.enable'); send('Runtime.enable')
        # 412 CSS px: the width the doctor reads on, at 2x for a sharp crop
        send('Emulation.setDeviceMetricsOverride', width=412, height=1200, deviceScaleFactor=2, mobile=True)
        url = 'http://127.0.0.1:%d/index.html' % port
        send('Page.navigate', url=url + '?cb=%d' % int(time.time())); time.sleep(8)
        ev("try{localStorage.setItem('my3go_tour','1');localStorage.setItem('m3go.own.my-3go','1')}catch(e){}")
        send('Page.navigate', url=url + '?cb=%d' % int(time.time())); time.sleep(8)
        ev("['m3g','m3gb','tourcard','tourbg','m3lock','boot'].forEach(function(i){"
           "var n=document.getElementById(i);if(n)n.remove()});"
           "document.body.style.visibility='visible';window.lecLocked=function(){return false}")

        report = {}
        for lid in lectures:
            ev("goLec('%s','learn')" % lid); time.sleep(5)
            got = ev(r"""(function(){
              var out=[];
              [].slice.call(document.querySelectorAll('svg.lblfelt')).forEach(function(s,si){
                var vb=s.viewBox&&s.viewBox.baseVal?{w:s.viewBox.baseVal.width,h:s.viewBox.baseVal.height}:null;
                var boxes=[].slice.call(s.querySelectorAll('text')).map(function(t){
                  var b; try{b=t.getBBox()}catch(e){return null}
                  return b?{t:t.textContent.trim(),x:+b.x.toFixed(2),y:+b.y.toFixed(2),
                            w:+b.width.toFixed(2),h:+b.height.toFixed(2),
                            fs:+(t.getAttribute('font-size')||0)}:null}).filter(Boolean);
                var pairs=[];
                for(var i=0;i<boxes.length;i++)for(var j=i+1;j<boxes.length;j++){
                  var p=boxes[i],q=boxes[j];
                  var ox=Math.min(p.x+p.w,q.x+q.w)-Math.max(p.x,q.x);
                  var oy=Math.min(p.y+p.h,q.y+q.h)-Math.max(p.y,q.y);
                  if(ox>0&&oy>0)pairs.push({a:p.t,b:q.t,ox:+ox.toFixed(2),oy:+oy.toFixed(2)});
                }
                out.push({svg:si,viewBox:vb,labels:boxes,pairs:pairs});
              });
              return JSON.stringify(out);
            })()""")
            try:
                report[lid] = json.loads(got)
            except Exception:
                report[lid] = {'error': got}

        total_pairs = sum(len(s['pairs']) for L in report.values() for s in L if isinstance(s, dict) and 'pairs' in s)
        total_labels = sum(len(s['labels']) for L in report.values() for s in L if isinstance(s, dict) and 'labels' in s)
        print('measure_labels: %d lecture(s), %d label(s), %d overlapping pair(s)' %
              (len(report), total_labels, total_pairs))
        for lid, L in report.items():
            for s in L:
                for p in s.get('pairs', []):
                    print('  %s svg%d  "%s" x "%s"  %sx%s px' % (lid, s['svg'], p['a'], p['b'], p['ox'], p['oy']))
        if out:
            json.dump(report, open(out, 'w'), indent=1, ensure_ascii=False)
            print('written ' + out)
        ws.close()
    finally:
        chrome.terminate(); srv.terminate()


if __name__ == '__main__':
    main()
