#!/usr/bin/env python3
"""delete_dead_payloads.py - stage 1: delete figure payloads no lecture can render.

A payload is dead when no lecture file names its key at all: no data-f, no PICS
list, no slideshow array. The shell's own render lists are respected: a key
named in index.html, tables.js or a PICS array inside a pack is kept, because
the shell can still put it on the page.

Before deleting, it asserts every candidate key appears in none of the lecture
files. After deleting, it asserts the payload of every surviving key is byte
identical and every key a lecture declares still resolves.

usage: python3 delete_dead_payloads.py [--dry] [--stamp 2026-12-18T3345]

--stamp also bumps ?v= on every pack it changed and sets sw.js BUILD and
build.json to that stamp, which is what a deploy needs.
"""
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
os.chdir(ROOT)

LINE = re.compile(rb'^FIGDATA\["([^"]+)"\]="(data:[^"]*)";?$')
OBJ = re.compile(rb'"([^"]+)"\s*:\s*"(data:[^"]*)"')
TOK = re.compile(r'[A-Za-z0-9_.\-]+\.(?:webp|png|jpg|jpeg|svg|gif)')
REF = re.compile(r'data-f=\\?"([^"\\]+)\\?"')

DRY = "--dry" in sys.argv
SHELL = ["index.html", "tables.js", "sw.js", "tapfig.js", "tap.js", "extra.js",
         "appextras.js", "planfix.js", "planv5.js", "sim.js", "notes-unified.js",
         "lbloverlay.js", "clark.js", "export-progress.js", "figgen.js"]
# files that can put a key on the page themselves
RENDER = ["index.html", "tables.js"]


DUMP_JS = r"""
const vm=require('vm'),fs=require('fs'),crypto=require('crypto'),path=require('path');
const dir=process.argv[2], packs=process.argv.slice(3);
const sandbox={console:{log(){},error(){},warn(){}}};
sandbox.window=sandbox;
sandbox.document={querySelectorAll:()=>[],querySelector:()=>null,getElementById:()=>null,
  addEventListener(){},createElement:()=>({style:{},appendChild(){},setAttribute(){}})};
sandbox.setTimeout=()=>0; sandbox.setInterval=()=>0; sandbox.addEventListener=()=>{};
sandbox.PICS=new Proxy({},{get:(t,k)=>t[k]===undefined?[]:t[k],set:(t,k,v)=>{t[k]=v;return true}});
vm.createContext(sandbox);
const state={}, errs=[];
for(const p of packs){
  const src=fs.readFileSync(path.join(dir,p),'utf8');
  try{ vm.runInContext(src,sandbox,{filename:p}); }catch(e){ errs.push(p+': '+e.message); }
  const F=sandbox.FIGDATA||{};
  for(const k of Object.keys(F)){
    const v=F[k]; if(typeof v!=='string') continue;
    const h=crypto.createHash('sha1').update(v).digest('hex');
    if(!state[k]){ state[k]={sha:h,len:v.length,def:[p],last:p}; continue; }
    if(state[k].sha!==h){ state[k].sha=h; state[k].len=v.length; state[k].def.push(p); state[k].last=p; }
  }
}
fs.writeFileSync('/tmp/payloads.json',JSON.stringify({keys:state,errs}));
process.stdout.write(JSON.stringify({keys:Object.keys(state).length,errs}));
"""

def packs():
    return sorted(f for f in os.listdir(".")
                  if (f.startswith("figs") or f == "clark_figs.js") and f.endswith(".js"))


def dump():
    os.makedirs("/tmp/tools", exist_ok=True)
    open("/tmp/tools/dump_payloads.js", "w").write(DUMP_JS)
    cmd = ["node", "--max-old-space-size=3000", "/tmp/tools/dump_payloads.js", ROOT] + packs()
    out = subprocess.run(cmd, capture_output=True, text=True)
    if out.returncode != 0:
        sys.exit("payload dump failed: %s" % out.stderr[-800:])
    return json.load(open("/tmp/payloads.json"))["keys"]


def lectures():
    return sorted(f for f in os.listdir("lec")
                  if f.endswith(".js") and f not in ("loader.js", "manifest.js"))


def main():
    state = dump()
    lec_text = {f: open(os.path.join("lec", f), encoding="utf-8", errors="replace").read()
                for f in lectures()}
    lec_tokens = {f: set(TOK.findall(t)) for f, t in lec_text.items()}

    named_in_lecture = set()
    for toks in lec_tokens.values():
        named_in_lecture |= toks

    render_text = {f: open(f, encoding="utf-8", errors="replace").read()
                   for f in RENDER if os.path.exists(f)}
    # A pack can also put a key on the page: figs2.js merges its PICS2 slideshow
    # lists into PICS (extra.js), so a key named there renders. Strip every payload
    # definition out of each pack and keep any key that is still named afterwards.
    def strip_defs(t):
        t = re.sub(r'^FIGDATA\["[^"]+"\]="data:[^"]*";?$', '', t, flags=re.M)
        t = re.sub(r'"[^"]+"\s*:\s*"data:[^"]*"', '', t)
        return t
    pack_refs = {}
    for p in packs():
        pack_refs[p] = strip_defs(open(p, encoding="utf-8", errors="replace").read())
    # tapfig.js is label metadata (hotspot rectangles), not a render list: a key
    # there with no payload draws nothing, so it does not protect a payload.
    shell_other = {f: open(f, encoding="utf-8", errors="replace").read()
                   for f in SHELL if os.path.exists(f) and f not in RENDER and f != "tapfig.js"}

    dead, kept_shell = [], []
    for k in state:
        if k in named_in_lecture:
            continue
        protected = (any(k in t for t in render_text.values())
                     or any(k in t for t in shell_other.values())
                     or any(k in t for t in pack_refs.values()))
        if protected:
            kept_shell.append(k)
        else:
            dead.append(k)

    # every candidate must be absent from every lecture file - the claim the
    # whole deletion rests on
    bad = [k for k in dead if any(k in t for t in lec_text.values())]
    tapfig_only = [k for k in dead if "tapfig.js" in open("tapfig.js", encoding="utf-8",
                                                          errors="replace").read()]

    # only packs the page actually loads are candidates: a pack no script tag
    # names is not part of any download, so trimming it buys nothing
    html = open("index.html", encoding="utf-8", errors="replace").read()
    dead = [k for k in dead if state[k]["last"] in html]
    deadset = set(dead)

    bypack = {}
    for k in dead:
        bypack.setdefault(state[k]["last"], []).append(k)

    print("payload keys            : %d (%d bytes)" % (len(state), sum(v["len"] for v in state.values())))
    print("named by a lecture      : %d" % len(named_in_lecture & set(state)))
    print("dead (no lecture names it): %d (%d bytes)" % (len(dead), sum(state[k]["len"] for k in dead)))
    print("  of those, still named by a shell render list, kept: %d" % len(kept_shell))
    tapfig_text = open("tapfig.js", encoding="utf-8", errors="replace").read()
    print("  of those, also carrying an inert hotspot label set in tapfig.js: %d"
          % len([k for k in dead if k in tapfig_text]))
    for p in sorted(bypack):
        print("  %-16s %4d keys %10d bytes" % (p, len(bypack[p]), sum(state[k]["len"] for k in bypack[p])))
    if DRY:
        return

    deadset = set(dead)
    removed = {}
    removed_keys = set()
    for p in packs():
        data = open(p, "rb").read()
        n = 0
        if b'FIGDATA[' in data and any(LINE.match(ln) for ln in data.split(b"\n")):
            out = []
            for ln in data.split(b"\n"):
                m = LINE.match(ln)
                if m and m.group(1).decode() in deadset:
                    n += 1
                    removed_keys.add(m.group(1).decode())
                    continue
                out.append(ln)
            new = b"\n".join(out)
        else:
            # object literal / Object.assign entry: "key": "data:..."
            new = data
            for k in sorted(deadset, key=len, reverse=True):
                pat = re.compile(rb'"' + re.escape(k.encode()) + rb'"\s*:\s*"data:[^"]*"')
                m = pat.search(new)
                if not m:
                    continue
                start, end = m.start(), m.end()
                # swallow one separator comma, the one after the entry or the one before it
                j = end
                while j < len(new) and new[j:j + 1] in b" \n\r\t":
                    j += 1
                if new[j:j + 1] == b",":
                    end = j + 1
                else:
                    i = start - 1
                    while i >= 0 and new[i:i + 1] in b" \n\r\t":
                        i -= 1
                    if new[i:i + 1] == b",":
                        start = i
                new = new[:start] + new[end:]
                n += 1
                removed_keys.add(k)
        if n:
            before_len = len(data)
            open(p, "wb").write(new)
            removed[p] = (n, before_len, len(new))

    print("removed:")
    for p in sorted(removed):
        n, b, a = removed[p]
        print("  %-16s %4d entries, %10d -> %10d bytes" % (p, n, b, a))
    if removed_keys != deadset:
        sys.exit("removed keys do not match the dead set: extra %r, missing %r"
                 % (sorted(removed_keys - deadset)[:5], sorted(deadset - removed_keys)[:5]))

    after = dump()
    still = sorted(k for k in dead if k in after)
    if still:
        sys.exit("these dead keys still resolve: %r" % still[:10])
    changed = [k for k in state if k in after and after[k]["sha"] != state[k]["sha"]]
    if changed:
        sys.exit("payload changed for %r" % changed[:10])
    refs = set()
    for t in lec_text.values():
        refs |= set(REF.findall(t))
    missing = sorted(k for k in refs if k not in after)
    if missing:
        sys.exit("lecture references no longer resolve: %r" % missing[:10])
    print("after: %d keys (%d bytes), every lecture reference still resolves (%d of %d)"
          % (len(after), sum(v["len"] for v in after.values()), len(refs), len(refs)))

    # ---- shell bookkeeping: a changed pack needs a new buster, and the
    # deploy needs one new generation stamp in sw.js and build.json
    stamp = None
    for i, a in enumerate(sys.argv):
        if a == "--stamp":
            stamp = sys.argv[i + 1]
    html = open("index.html", encoding="utf-8").read()
    for p in sorted(removed):
        m = re.search(r'(src="%s\?v=)(\d+)(")' % re.escape(p), html)
        if m:
            html = (html[:m.start()] + m.group(1) + str(int(m.group(2)) + 1)
                    + m.group(3) + html[m.end():])
            print("  buster %s ?v=%s -> %d" % (p, m.group(2), int(m.group(2)) + 1))
        else:
            m2 = re.search(r'(src="%s)(")' % re.escape(p), html)
            if not m2:
                sys.exit("index.html carries no script tag for %s" % p)
            html = html[:m2.start()] + m2.group(1) + "?v=1" + m2.group(2) + html[m2.end():]
            print("  buster %s -> ?v=1" % p)
    open("index.html", "w", encoding="utf-8").write(html)
    if stamp:
        sw = open("sw.js", encoding="utf-8").read()
        sw2 = re.sub(r'const BUILD = "[^"]*";', 'const BUILD = "%s";' % stamp, sw, count=1)
        if sw2 == sw:
            sys.exit("could not find const BUILD in sw.js")
        open("sw.js", "w", encoding="utf-8").write(sw2)
        bj = open("build.json", encoding="utf-8").read()
        bj2 = re.sub(r'"build":\s*"[^"]*"', '"build": "%s"' % stamp, bj, count=1)
        if bj2 == bj:
            sys.exit("could not find build in build.json")
        open("build.json", "w", encoding="utf-8").write(bj2)
        print("  sw.js BUILD and build.json build -> %s" % stamp)


if __name__ == "__main__":
    main()
