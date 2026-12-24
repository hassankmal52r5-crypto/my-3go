#!/usr/bin/env python3
"""gate_tblfig.py - a figure whose function is a table is English in both language states.

The doctor's rule: every table is English in every mode, and the switch never makes a table Arabic.
A <table> is held by CSS alone. A figure drawn as a table - bio3_dose: three rows, each a quantity
with its formula and its unit in a cell - is a label layer over a picture, so the switch reached it
and flipped it to Arabic while the table beside it stayed English.

tools/tblfig.json lists the figures whose function is a table. Each one must:

  1 carry the tblfig class on its <svg class="lblov">, and be present in the file it names
  2 show its English labels and no Arabic label with the switch off   (measured, computed styles)
  3 show its English labels and no Arabic label with the switch on    (measured, computed styles)

A figure that is listed and fails any of the three is a failure. The gate also prints the label
layers whose geometry looks like a table but that are not listed, so a new one is seen at publish
time instead of on his phone; that list is a note, not a failure - the difference between a table
and a diagram is what the picture draws, and that is a judgement the list cannot make.

Exit 0 only when every listed figure passes in both states.
"""
import json, os, re, subprocess, sys, time, urllib.request, socket

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, ".."))
REG = os.path.join(HERE, "tblfig.json")
INDEX = os.path.join(ROOT, "index.html")

fails, notes = [], []


def fail(msg):
    fails.append(msg)


def load_registry():
    try:
        with open(REG, encoding="utf-8") as f:
            return json.load(f).get("figures") or []
    except Exception as e:
        fail("tools/tblfig.json unreadable: %s" % e)
        return []


def static_checks(figs):
    try:
        idx = open(INDEX, encoding="utf-8").read()
    except Exception as e:
        fail("index.html unreadable: %s" % e)
        return
    for rule in (".lblov.tblfig .lbl-ar{display:none!important}",
                 ".show-ar .lblov.tblfig .lbl-en{display:inline!important}",
                 ".show-ar .lblov.tblfig .lbl-ar{display:none!important}",
                 ".figcap .cap-ar{display:none!important",
                 ".show-ar .figcap .cap-en{display:inline!important}"):
        if rule not in idx:
            fail("index.html is missing the rule %s" % rule)
    for f in figs:
        fid, path = f.get("id"), f.get("file")
        if not fid or not path:
            fail("tools/tblfig.json entry without id/file: %r" % (f,))
            continue
        p = os.path.join(ROOT, path)
        if not os.path.exists(p):
            fail("%s: the file that holds %s does not exist" % (fid, path))
            continue
        s = open(p, encoding="utf-8").read().replace('\\"', '"')
        i = s.find(fid)
        if i < 0:
            fail("%s: not found in %s" % (fid, path))
            continue
        j = s.find('<svg class="lblov', i)
        if j < 0:
            fail("%s: no label layer after it in %s" % (fid, path))
            continue
        head = s[j:s.find(">", j) + 1]
        if "tblfig" not in head:
            fail("%s: its label layer is not marked tblfig (%s)" % (fid, head[:90]))
        body = s[j:s.find("</svg>", j)]
        if 'class="lbl-ar"' not in body:
            notes.append("%s: marked tblfig but carries no Arabic label at all" % fid)


TABLEISH = re.compile(r'<svg class="lblov[^"]*"[^>]*>(.*?)</svg>', re.S)
TXT = re.compile(r"<text\b([^>]*)>(.*?)</text>", re.S)
ATTR = re.compile(r'(\w[\w-]*)="([^"]*)"')


def candidates(listed):
    """label layers whose geometry reads like a table, and that are not listed"""
    import glob
    out = []
    for f in sorted(glob.glob(os.path.join(ROOT, "lec", "*.js"))) + \
             sorted(glob.glob(os.path.join(ROOT, "figs_*.js"))):
        try:
            s = open(f, encoding="utf-8").read().replace('\\"', '"')
        except Exception:
            continue
        for m in TABLEISH.finditer(s):
            body = m.group(1)
            if 'class="lbl-ar"' not in body:
                continue
            en = re.search(r'<g class="lbl-en"[^>]*>(.*?)</g>', body, re.S)
            if not en:
                continue
            rows = {}
            for t in TXT.finditer(en.group(1)):
                a = dict(ATTR.findall(t.group(1)))
                txt = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", t.group(2))).strip()
                if not txt:
                    continue
                try:
                    x, y = float(a.get("x", 0)), float(a.get("y", 0))
                except Exception:
                    x = y = 0.0
                rows.setdefault(round(y / 8) * 8, []).append(x)
            multi = 0
            xc = {}
            for y, xs in rows.items():
                xs = sorted(set(round(x / 10) * 10 for x in xs))
                if len(xs) >= 2 and (max(xs) - min(xs)) >= 120:
                    multi += 1
                for x in xs:
                    xc[x] = xc.get(x, 0) + 1
            aligned = [x for x, c in xc.items() if c >= 3]
            if multi >= 3 and len(aligned) >= 2:
                pre = s[max(0, m.start() - 3000):m.start()]
                fid = ""
                for mm in re.finditer(r'data-f="([^"]+)"|openPic\(\'([^\']+)\'\)', pre):
                    fid = mm.group(1) or mm.group(2)
                if fid and fid not in listed:
                    out.append((os.path.basename(f), fid))
    return out


def fp():
    s = socket.socket()
    s.bind(("127.0.0.1", 0))
    p = s.getsockname()[1]
    s.close()
    return p


def browser_checks(figs):
    if not figs:
        return
    try:
        import websocket
    except Exception as e:
        fail("cannot drive a browser: %s" % e)
        return
    PORT, DBG = fp(), fp()
    srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT)], cwd=ROOT,
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    chrome = subprocess.Popen(["google-chrome", "--headless=new", "--no-sandbox", "--disable-gpu",
                               "--disable-dev-shm-usage", "--remote-debugging-port=%d" % DBG,
                               "--user-data-dir=/tmp/tblfig-profile", "--window-size=430,900",
                               "about:blank"],
                              stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        for _ in range(80):
            try:
                urllib.request.urlopen("http://127.0.0.1:%d/json/version" % DBG, timeout=1).read()
                break
            except Exception:
                time.sleep(0.5)
        page = [p for p in json.loads(urllib.request.urlopen(
            "http://127.0.0.1:%d/json/list" % DBG).read().decode()) if p["type"] == "page"][0]
        ws = websocket.create_connection(page["webSocketDebuggerUrl"], timeout=180)
        mid = [0]

        def send(m, **p):
            mid[0] += 1
            ws.send(json.dumps({"id": mid[0], "method": m, "params": p}))
            while True:
                r = json.loads(ws.recv())
                if r.get("id") == mid[0]:
                    return r

        def ev(e):
            r = send("Runtime.evaluate", expression=e, returnByValue=True, awaitPromise=True)
            return (r.get("result", {}).get("result") or {}).get("value")

        UN = ("['m3g','m3gb','tourcard','tourbg','m3lock','boot','bootdua','boot-lines',"
              "'boot-watchdog','m3lock-boot','m3lock-css'].forEach(function(i){var n=document.getElementById(i);if(n)n.remove()});"
              "document.documentElement.className=document.documentElement.className.replace(/\\bm3lock\\b/g,'').replace(/\\bap-on\\b/g,'');"
              "document.body.style.visibility='visible';document.body.style.opacity='1';"
              "var a=document.getElementById('app');if(a){a.style.visibility='visible';a.style.opacity='1'};"
              "window.lecLocked=function(){return false}")
        send("Page.enable")
        send("Runtime.enable")
        send("Emulation.setDeviceMetricsOverride", width=390, height=900, deviceScaleFactor=2, mobile=True)
        U = "http://127.0.0.1:%d/index.html" % PORT
        send("Page.navigate", url=U + "?cb=%d" % int(time.time()))
        time.sleep(5)
        ev("try{localStorage.setItem('my3go_tour','1');localStorage.setItem('m3go.own.my-3go','1')}catch(e){}")
        send("Page.navigate", url=U + "?cb=%d" % int(time.time()))
        time.sleep(7)
        ev(UN)

        MEASURE = """(function(fid){
          var im=document.querySelector('img[data-f="'+fid+'"]');
          if(!im)return JSON.stringify({err:'figure not on the page'});
          var pic=im.closest('.pic'); if(!pic)return JSON.stringify({err:'no .pic'});
          var svg=pic.querySelector('svg.lblov'); if(!svg)return JSON.stringify({err:'no label layer'});
          var sec=pic.closest('.card.sec');
          var vis=function(n){var st=getComputedStyle(n);return st.display!=='none'&&st.visibility!=='hidden'&&n.getBoundingClientRect().height>0};
          var en=0,ar=0;
          svg.querySelectorAll('.lbl-en').forEach(function(n){if(vis(n))en++});
          svg.querySelectorAll('.lbl-ar').forEach(function(n){if(vis(n))ar++});
          return JSON.stringify({showAr:!!(sec&&sec.classList.contains('show-ar')),tblfig:svg.classList.contains('tblfig'),en:en,ar:ar});
        })"""

        CAPLEC = ["ct5", "tech9", "np10", "tech10"]
        CMEASURE = """(function(){
          var AR=/[\u0600-\u06FF]/, out=[];
          var vis=function(n){var st=getComputedStyle(n);var r=n.getBoundingClientRect();
            return st.display!=='none'&&st.visibility!=='hidden'&&r.height>0};
          document.querySelectorAll('.card.sec .figcap').forEach(function(c,i){
            if(!vis(c))return;
            var t='';
            (function walk(n){[].forEach.call(n.childNodes,function(k){
              if(k.nodeType===3)t+=k.textContent; else if(k.nodeType===1&&vis(k))walk(k);})})(c);
            t=t.replace(/\\s+/g,' ').trim();
            out.push({i:i,ar:AR.test(t),t:t.slice(0,70)});
          });
          return JSON.stringify(out);
        })()"""
        for lec in CAPLEC:
            ev("(function(){try{window.goLec('%s');return 'ok'}catch(e){return 'ex:'+e.message}})()" % lec)
            time.sleep(3.4)
            ev(UN)
            try:
                en = json.loads(ev(CMEASURE) or "[]")
            except Exception as e:
                fail("%s: caption read failed (%s)" % (lec, e))
                continue
            ev("(function(){document.querySelectorAll('.card.sec').forEach(function(s){"
               "if(!s.classList.contains('show-ar')){var b=s.querySelector('.langbtn');if(b)b.click()}});return 1})()")
            time.sleep(1.4)
            ev(UN)
            try:
                ar = json.loads(ev(CMEASURE) or "[]")
            except Exception as e:
                fail("%s: caption read failed in Arabic mode (%s)" % (lec, e))
                continue
            amap = {d["i"]: d for d in ar}
            for d in en:
                if d["ar"]:
                    fail("%s: a caption shows Arabic in English mode: %s" % (lec, d["t"]))
                a = amap.get(d["i"])
                if not a:
                    fail("%s: a caption disappeared in Arabic mode: %s" % (lec, d["t"]))
                    continue
                if a["ar"]:
                    fail("%s: a caption shows Arabic in Arabic mode: %s" % (lec, a["t"]))
                if a["t"] != d["t"]:
                    fail("%s: a caption changed with the switch: %r -> %r" % (lec, d["t"], a["t"]))
            print("  captions %-8s EN %d  AR %d  (English in both)" % (lec, len(en), len(ar)), flush=True)
            ev("(function(){document.querySelectorAll('.card.sec').forEach(function(s){"
               "if(s.classList.contains('show-ar')){var b=s.querySelector('.langbtn');if(b)b.click()}});return 1})()")
            time.sleep(0.8)

        for f in figs:
            fid, lec = f["id"], f.get("lec")
            ev("(function(){try{window.goLec('%s');return 'ok'}catch(e){return 'ex:'+e.message}})()" % lec)
            time.sleep(3.5)
            ev(UN)
            st = ev(MEASURE + "('%s')" % fid)
            d = json.loads(st) if st and st.startswith("{") else {"err": st}
            if d.get("err"):
                fail("%s: %s" % (fid, d["err"]))
                continue
            if not d["tblfig"]:
                fail("%s: the label layer on the page does not carry tblfig" % fid)
            if d["showAr"]:
                fail("%s: the section opened in Arabic mode; the check needs English first" % fid)
            if d["ar"] != 0:
                fail("%s: %d Arabic label(s) visible in English mode" % (fid, d["ar"]))
            if d["en"] < 1:
                fail("%s: no English label visible in English mode" % fid)
            ev("(function(){var im=document.querySelector('img[data-f=\"%s\"]');var s=im.closest('.card.sec');"
               "var b=s.querySelector('.langbtn');if(b)b.click();return 1})()" % fid)
            time.sleep(1.2)
            ev(UN)
            st = ev(MEASURE + "('%s')" % fid)
            d = json.loads(st) if st and st.startswith("{") else {"err": st}
            if d.get("err"):
                fail("%s: %s" % (fid, d["err"]))
                continue
            if not d["showAr"]:
                fail("%s: the switch did not turn the section to Arabic" % fid)
            if d["ar"] != 0:
                fail("%s: %d Arabic label(s) visible in Arabic mode" % (fid, d["ar"]))
            if d["en"] < 1:
                fail("%s: no English label visible in Arabic mode" % fid)
            print("  %-22s EN %d/%d  AR %d/%d" % (fid, d["en"], d["ar"], d["en"], d["ar"]), flush=True)
            ev("(function(){var im=document.querySelector('img[data-f=\"%s\"]');var s=im.closest('.card.sec');"
               "var b=s.querySelector('.langbtn');if(b)b.click();return 1})()" % fid)
            time.sleep(0.8)
        ws.close()
    except Exception as e:
        fail("browser check failed: %s" % e)
    finally:
        try:
            chrome.terminate()
        except Exception:
            pass
        try:
            srv.terminate()
        except Exception:
            pass


def main():
    figs = load_registry()
    if not figs:
        fail("tools/tblfig.json lists no table figure; the rule is then unguarded")
    static_checks(figs)
    browser_checks(figs)
    for f in figs:
        pass
    extra = candidates({f.get("id") for f in figs})
    for path, fid in extra:
        notes.append("label layout reads like a table but is not listed: %s (%s)" % (fid, path))
    for n in notes:
        print("  note: %s" % n)
    if fails:
        for m in fails:
            print("FAIL: %s" % m)
        print("GATE FAIL: table figures - %d failure(s) over %d listed figure(s)" % (len(fails), len(figs)))
        return 1
    print("GATE PASS: %d table figure(s) and every caption on %d lecture(s), English in both states, no Arabic visible" % (len(figs), 4))
    return 0


if __name__ == "__main__":
    sys.exit(main())
