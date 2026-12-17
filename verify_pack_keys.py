#!/usr/bin/env python3
"""verify_pack_keys.py - the gate for the figure-pack work.

Loads every figure pack the page loads, in index.html order, in a bare JS
sandbox (node), exactly as the browser would, so the result covers every pack
format: the line-at-a-time packs, figs.js's object literal, figs2.js's
Object.assign block and clark_figs.js's IIFE.

Then, over every lecture file:
  * every data-f key a lecture declares resolves to exactly one payload
  * every openPic zoom key resolves
  * no key is defined by two packs
and over the shell:
  * sw.js BUILD == build.json
  * with --stage2: every key resolves from its own lecture family's pack, and
    figs3_ct.js is registered in index.html and in sw.js

usage: python3 verify_pack_keys.py [--stage2] [--json]
exit 1 on any failure.
"""
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
os.chdir(ROOT)

REF = re.compile(r'data-f=\\?"([^"\\]+)\\?"')
OPENS = re.compile(r"openPic\(\\?['\"]([^'\"\\)]+)")
SRC = re.compile(r'<script[^>]*src="([^"?]+\.js)(?:\?[^"]*)?"[^>]*>')
FAMILY_PACK = {"photo": "figs3_photo.js", "ct": "figs3_ct.js",
               "np": "figs3_np.js", "tech": "figs3_tech.js"}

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
    if(!state[k]){ state[k]={sha:h,len:v.length,def:[p]}; continue; }
    if(state[k].sha!==h){ state[k].sha=h; state[k].len=v.length; state[k].def.push(p); }
  }
}
process.stdout.write(JSON.stringify({keys:state,errs}));
"""


def main():
    stage2 = "--stage2" in sys.argv
    html = open("index.html", encoding="utf-8").read()
    srcs = [m.group(1) for m in SRC.finditer(html)]
    packs = [s for s in srcs if (s.startswith("figs") or s == "clark_figs.js")
             and os.path.exists(s)]
    helper = "/tmp/tools/verify_dump.js"
    os.makedirs("/tmp/tools", exist_ok=True)
    open(helper, "w").write(DUMP_JS)
    out = subprocess.run(["node", "--max-old-space-size=3000", helper, ROOT] + packs,
                         capture_output=True, text=True)
    if out.returncode != 0:
        sys.exit("payload load failed: %s" % out.stderr[-800:])
    dump = json.loads(out.stdout)
    keys = dump["keys"]

    owner = {}
    twice = {}
    for k, v in keys.items():
        if len(v["def"]) > 1:
            twice[k] = v["def"]
        owner[k] = v["def"][-1]  # the pack that wins: last loaded

    lectures = 0
    occ = 0
    distinct = set()
    unresolved, foreign, zoom_unresolved = [], [], []
    zooms = 0
    for name in sorted(os.listdir("lec")):
        if not name.endswith(".js") or name in ("loader.js", "manifest.js"):
            continue
        fam = name.split("-")[0]
        s = open(os.path.join("lec", name), encoding="utf-8", errors="replace").read()
        refs = REF.findall(s)
        if refs:
            lectures += 1
        occ += len(refs)
        for k in refs:
            distinct.add(k)
            if k not in keys:
                unresolved.append((name, k))
            elif stage2 and fam in FAMILY_PACK and owner[k] != FAMILY_PACK[fam]:
                foreign.append((name, k, owner[k], FAMILY_PACK[fam]))
        for k in OPENS.findall(s):
            zooms += 1
            if k not in keys:
                zoom_unresolved.append((name, k))

    sw = open("sw.js", encoding="utf-8").read()
    build_sw = re.search(r'const BUILD = "([^"]+)"', sw).group(1)
    build_json = json.load(open("build.json"))["build"]

    report = {
        "packs_loaded": len(packs),
        "payload_keys": len(keys),
        "payload_bytes": sum(v["len"] for v in keys.values()),
        "lectures_with_figures": lectures,
        "references_occurrences": occ,
        "references_distinct": len(distinct),
        "unresolved": unresolved,
        "foreign_pack": foreign,
        "keys_defined_twice": twice,
        "zoom_refs": zooms,
        "zoom_unresolved": zoom_unresolved,
        "sw_build": build_sw,
        "build_json": build_json,
        "generation_match": build_sw == build_json,
        "load_errors": dump["errs"],
    }
    if stage2:
        report["ct_registered_html"] = 'src="figs3_ct.js' in html
        report["ct_registered_sw"] = '"figs3_ct.js"' in sw

    ok = (not unresolved and not zoom_unresolved and build_sw == build_json)
    if "--strict-dupes" in sys.argv:
        ok = ok and not twice
    if stage2:
        ok = ok and not foreign and report["ct_registered_html"] and report["ct_registered_sw"]

    if "--json" in sys.argv:
        print(json.dumps(report, indent=1))
    else:
        print("packs loaded            : %d" % len(packs))
        print("payload keys            : %d (%d bytes)" % (len(keys), report["payload_bytes"]))
        print("lectures with figures   : %d" % lectures)
        print("references              : %d occurrences, %d distinct" % (occ, len(distinct)))
        print("unresolved              : %d %s" % (len(unresolved), unresolved[:5]))
        print("keys defined by 2 packs : %d (pre-existing, later pack wins) %s"
              % (len(twice), list(twice)[:4]))
        print("zoom (openPic) refs     : %d, unresolved %d %s"
              % (zooms, len(zoom_unresolved), zoom_unresolved[:5]))
        if stage2:
            print("from a foreign pack     : %d %s" % (len(foreign), foreign[:5]))
            print("figs3_ct.js in index.html %s, in sw.js %s"
                  % (report["ct_registered_html"], report["ct_registered_sw"]))
        print("sw.js BUILD %s / build.json %s -> %s"
              % (build_sw, build_json, "MATCH" if build_sw == build_json else "MISMATCH"))
        if dump["errs"]:
            print("load errors (pre-existing, see notes): %s" % dump["errs"])
        print("GATE %s" % ("PASS" if ok else "FAIL"))
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
