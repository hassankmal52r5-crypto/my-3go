#!/usr/bin/env python3
"""gate_full.py - the publish gate the app is judged by: nothing he can open may be broken.

It serves this checkout, drives it in headless Chrome at phone width, and checks, measured rather
than eyeballed:

  1 every lecture in lec/manifest.js opens from its own subject, in both themes, with no exception
  2 the counts are the counts: one review sheet per lecture, each carrying at least the
    points its own rule asks for, and the per-lecture numbers
  3 every reachable screen opens and closes: home, subject, lecture, the seven tabs, the Boss, the
     settings sheet, the exam sub-screen, the profile, the data sheet
  4 no console exception on any of those paths
  5 the build stamp on the header reads the build.json the server is serving

Exit 0 only when all five pass. Usage: python3 tools/gate_full.py [--dir .] [--json]
"""
import json, os, re, subprocess, sys, time, urllib.request, socket

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(sys.argv[sys.argv.index("--dir") + 1]) if "--dir" in sys.argv else os.path.abspath(os.path.join(HERE, ".."))
AS_JSON = "--json" in sys.argv

def free_port():
    s = socket.socket(); s.bind(("127.0.0.1", 0)); p = s.getsockname()[1]; s.close(); return p

PORT = free_port(); DBG = free_port()
fails, notes = [], []

def fail(msg): fails.append(msg)

def start():
    srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT)], cwd=ROOT,
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    chrome = subprocess.Popen(["google-chrome", "--headless=new", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage",
                               "--remote-debugging-port=%d" % DBG, "--user-data-dir=/tmp/gatefull-profile",
                               "--window-size=430,900", "about:blank"],
                              stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(60):
        try:
            urllib.request.urlopen("http://127.0.0.1:%d/json/version" % DBG, timeout=1).read()
            break
        except Exception:
            time.sleep(0.5)
    return srv, chrome

def main():
    import websocket
    srv, chrome = start()
    try:
        pages = json.loads(urllib.request.urlopen("http://127.0.0.1:%d/json/list" % DBG).read().decode())
        page = [p for p in pages if p["type"] == "page"][0]
        ws = websocket.create_connection(page["webSocketDebuggerUrl"], timeout=180)
        mid = [0]; errors = []
        def send(m, **p):
            mid[0] += 1; ws.send(json.dumps({"id": mid[0], "method": m, "params": p}))
            while True:
                r = json.loads(ws.recv())
                if r.get("method") == "Runtime.exceptionThrown":
                    d = r["params"]["exceptionDetails"]
                    errors.append((d.get("text") or "") + "|" + ((d.get("exception") or {}).get("description") or "")[:160])
                if r.get("id") == mid[0]:
                    return r
        def ev(e):
            r = send("Runtime.evaluate", expression=e, returnByValue=True, awaitPromise=True)
            if "exceptionDetails" in r.get("result", {}):
                d = r["result"]["exceptionDetails"]
                return "EXC " + ((d.get("exception") or {}).get("description") or d.get("text") or "")[:160]
            return r["result"]["result"].get("value")
        send("Page.enable"); send("Runtime.enable")
        send("Emulation.setDeviceMetricsOverride", width=430, height=900, deviceScaleFactor=2, mobile=True)
        ev("try{localStorage.setItem('m3go.own.my-3go','1');localStorage.setItem('my3go_tour','1')}catch(e){}")
        send("Page.navigate", url="http://127.0.0.1:%d/index.html?gate=%d" % (PORT, int(time.time())))
        time.sleep(12)
        ev("document.documentElement.className=document.documentElement.className.replace(/\\s*m3lock/g,'')")
        ev("['m3g','tourcard','tourbg'].forEach(function(i){var n=document.getElementById(i);if(n)n.remove()})")

        # ---- 5. the stamp reads what the server serves ----
        served = json.loads(urllib.request.urlopen("http://127.0.0.1:%d/build.json?t=%d" % (PORT, time.time())).read().decode()).get("build", "")
        shown = ev("(function(){var e=document.getElementById('verline');return e?e.textContent:''})()")
        if served and served not in str(shown):
            fail("stamp: header reads %r, build.json says %s" % (shown, served))

        # ---- 2. the counts ----
        # One sheet per lecture, and each sheet carries at least the points its own rule asks for:
        # want = round(quiz/2 + recall/4), clamped to 6..16 (review.js ranks the items by weight and
        # keeps that many). The numbers used to be typed here - "54 sheets and 703 points" - so the
        # gate went red the moment a tenth sheet was written. They are counted from the manifest and
        # from each sheet's own two numbers now.
        rv = open(os.path.join(ROOT, "review.js"), encoding="utf-8").read()
        man_src = open(os.path.join(ROOT, "lec", "manifest.js"), encoding="utf-8").read()
        man_ids = [l["id"] for l in json.loads(man_src[man_src.index("{"): man_src.rindex("}") + 1])["lectures"]]
        blocks = re.split(r"\n    ([a-z]+\d*): \{", rv)
        sheets_map = {}
        for i in range(1, len(blocks), 2):
            sheets_map[blocks[i]] = blocks[i + 1]
        sheets = len(sheets_map)
        points = len(re.findall(r"\{ w: \d+, t: ", rv))
        if sheets != len(man_ids): fail("counts: %d review sheets for %d lectures" % (sheets, len(man_ids)))
        missing = [l for l in man_ids if l not in sheets_map]
        if missing: fail("counts: no sheet for " + ", ".join(missing[:6]))
        # A number the gate cannot read is NOT a zero. Recording 0 for an unparsed line
        # reported two healthy sheets as "below their own floor" for two hours tonight,
        # so every unread number now fails loudly and names the sheet and the field.
        short, unread = [], []
        for lid, body in sheets_map.items():
            q = re.search(r"quiz: (\d+)", body)
            r = re.search(r"recall: (\d+)", body)
            n = len(re.findall(r"\{ w: \d+, t: ", body))
            missing = [name for name, hit in (("quiz", q), ("recall", r)) if not hit]
            if missing:
                unread.append("%s: no readable %s line" % (lid, "/".join(missing)))
                continue
            if n == 0:
                unread.append("%s: no readable items ({ w: N, t: ... })" % lid)
                continue
            want = max(6, min(16, round(int(q.group(1)) / 2 + int(r.group(1)) / 4)))
            if n < want: short.append("%s %d<%d" % (lid, n, want))
        if unread: fail("counts: could not READ the number, not a zero: " + "; ".join(unread[:6]))
        if short: fail("counts: " + str(len(short)) + " sheet(s) below their own floor: " + ", ".join(short[:6]))
        notes.append("%d sheets / %d points" % (sheets, points))

        # ---- 1. every lecture opens, in both themes ----
        man = open(os.path.join(ROOT, "lec", "manifest.js"), encoding="utf-8").read()
        ids = [l["id"] for l in json.loads(man[man.index("{"): man.rindex("}") + 1])["lectures"]]
        opened = 0
        for theme in ("night", "day"):
            ev("document.documentElement.setAttribute('data-theme','%s')" % theme)
            for lid in ids:
                ev("document.documentElement.className=document.documentElement.className.replace(/\\s*m3lock/g,'')")
                r = ev("(async function(){try{goLec('%s','learn');await new Promise(function(r){setTimeout(r,350)});var a=document.getElementById('app');var t=(a&&a.textContent||'').trim();return t.length>80?'ok':'empty:'+t.slice(0,50)}catch(e){return 'ex:'+e.message}})()" % lid)
                if r != "ok":
                    fail("lecture %s (%s): %s" % (lid, theme, r))
                else:
                    opened += 1
        notes.append("lectures opened: %d of %d" % (opened, len(ids) * 2))

        # ---- 3. every screen opens and closes ----
        ev("try{goHome()}catch(e){}")
        screens = {
            "home": "document.querySelectorAll('#app .card.subj').length>=6",
            "subject": "(function(){goSubj('ct');return document.querySelectorAll('#app .card.subj').length>=5})()",
            "tabs": "(function(){var ok=0;['learn','quiz','recall','flash','notes','review','figs'].forEach(function(t){try{setTab(t);ok++}catch(e){}});return ok===7})()",
            "boss": "(function(){try{goLabTo('lab:boss');return document.getElementById('app').textContent.length>20}catch(e){return false}})()",
            "settings": "(function(){try{window.__settingsOpen();return !!document.querySelector('#setov .setrow')}catch(e){return false}})()",
            "exam": "(function(){try{ovClose('setov');window.__examScreen();return !!document.querySelector('#exov2 .setrow')}catch(e){return false}})()",
            "profile": "(function(){try{ovClose('exov2');window.__profileScreen();return !!document.querySelector('#profov .setrow')}catch(e){return false}})()",
            "data": "(function(){try{ovClose('profov');window.__dataScreen();return !!document.querySelector('#dataov .setnav')}catch(e){return false}})()",
        }
        for name, expr in screens.items():
            v = ev(expr)
            if v is not True:
                fail("screen %s: %s" % (name, v))
        notes.append("screens checked: %d" % len(screens))

        # ---- 4. exceptions ----
        if errors:
            for e in errors[:6]:
                fail("console exception: " + e)

        ws.close()
    finally:
        for p in (chrome, srv):
            try: p.terminate()
            except Exception: pass

    out = {"ok": not fails, "failures": fails, "notes": notes}
    if AS_JSON:
        print(json.dumps(out, ensure_ascii=False, indent=1))
    else:
        for n in notes: print("  " + n)
        for f in fails: print("GATE FAIL: " + f)
        print("GATE PASS: full gate clean" if not fails else "GATE FAIL: %d problem(s)" % len(fails))
    sys.exit(0 if not fails else 1)

if __name__ == "__main__":
    main()
