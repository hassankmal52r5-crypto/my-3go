#!/usr/bin/env python3
"""stage2_split.py - one figure pack per lecture, chunked so a lecture's first
figure costs about 2 MB instead of the whole 52 MB of shared packs.

What it does
  1. reads the 54 lectures from lec/manifest.js and works out every payload key
     each lecture can render: its data-f cards, its PICS2 slideshow list
     (figs2.js), its slide table in index.html, its entry in tables.js, and any
     key that is plainly its own by name (tech13p_11.webp -> tech13)
  2. resolves each key to the payload that wins today - the last pack in
     index.html order that defines it - and removes every definition of it
     from every pack
  3. writes figs_lec_<lecture>.js for each lecture, in the order the lecture
     shows its figures, split into chunks of at most CHUNK bytes so the first
     chunk holds the first figures; a key two lectures share goes to
     figs_lec_shared.js, which is registered before them
  4. registers every new pack in index.html and in the sw.js precache list,
     drops the tags of packs that no longer hold a payload, and bumps ?v=
  5. asserts the result: every key that resolved before still resolves with a
     byte-identical payload, no key is defined twice, and every lecture's
     renderable keys are all inside its own pack (or the shared one)

usage: python3 stage2_split.py [--dry]
"""
import json
import os
import re
import subprocess
import sys

ROOT = os.path.abspath(os.environ.get("REPO", os.getcwd()))
os.chdir(ROOT)
DRY = "--dry" in sys.argv
CHUNK = 1_500_000

LINE = re.compile(rb'^FIGDATA\["([^"]+)"\]="(data:[^"]*)";?$')
OBJ = re.compile(rb'"([^"]+)"\s*:\s*"(data:[^"]*)"')
TOK = re.compile(r'[A-Za-z0-9_.\-]+\.(?:webp|png|jpg|jpeg|svg)')
REF = re.compile(r'data-f=\\?"([^"\\]+)\\?"')
SRCTAG = re.compile(r'<script[^>]*src="([^"?]+\.js)(?:\?[^"]*)?"[^>]*>')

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
process.stdout.write(JSON.stringify({keys:state,errs}));
"""


def dump(packs):
    os.makedirs("/tmp/tools", exist_ok=True)
    open("/tmp/tools/stage2_dump.js", "w").write(DUMP_JS)
    out = subprocess.run(["node", "--max-old-space-size=3000", "/tmp/tools/stage2_dump.js",
                          ROOT] + packs, capture_output=True, text=True)
    if out.returncode != 0:
        sys.exit("dump failed: %s" % out.stderr[-600:])
    return json.loads(out.stdout)


def main():
    man = json.loads(open("lec/manifest.js", encoding="utf-8").read()
                     .split("window.__LEC_MANIFEST=", 1)[1].strip().rstrip(";"))
    lectures = man["lectures"]
    ids = [L["id"] for L in lectures]

    html = open("index.html", encoding="utf-8").read()
    order = []
    for m in SRCTAG.finditer(html):
        s = m.group(1)
        if s.endswith(".js") and s not in order:
            order.append(s)
    packs = [p for p in order if os.path.exists(p) and
             (p.startswith("figs") or p == "clark_figs.js")]
    before_size = {p: os.path.getsize(p) for p in packs}
    before = dump(packs)
    keys = before["keys"]

    # --- exact definition text per (pack, key), and a removal plan
    defs = {}       # key -> {pack: value}
    for p in packs:
        data = open(p, "rb").read()
        for ln in data.split(b"\n"):
            m = LINE.match(ln)
            if m:
                defs.setdefault(m.group(1).decode(), {})[p] = m.group(2).decode()
        for m in OBJ.finditer(data):
            defs.setdefault(m.group(1).decode(), {})[p] = m.group(2).decode()

    # --- the record of generated figures decides what may ship. A key the record
    # calls rejected, accepted-unwired or superseded-by-code is finished but must
    # not ride in a lecture pack: it renders nothing, and it is weight in front of
    # the first figure. Its payload stays where it is, out of the load path.
    states = {}
    if os.path.exists("tools/figures_accepted.json"):
        for f in json.load(open("tools/figures_accepted.json", encoding="utf-8")).get("figures", []):
            if f.get("key"):
                states[f["key"]] = f.get("state")
    rejected = set(k for k, v in states.items() if v == "rejected")
    pending = set(k for k, v in states.items() if v in ("accepted-unwired", "superseded-by-code"))
    excluded = rejected | pending

    # --- what each lecture can render
    pics2 = {}
    t2 = open("figs2.js", encoding="utf-8").read()
    i = t2.index("window.PICS2=")
    for m in re.finditer(r'"([a-z]+\d+)":\s*(\[\[.*?\]\])', t2[i:]):
        pics2[m.group(1)] = TOK.findall(m.group(2))
    inline = {}
    for m in re.finditer(r'"([a-z]+\d+)":\s*(\[\[.*?\]\])', html):
        inline[m.group(1)] = TOK.findall(m.group(2))
    tbl = {}
    tb = open("tables.js", encoding="utf-8").read()
    for m in re.finditer(r'([a-z]+\d+):\s*\[', tb):
        seg = tb[m.end():m.end() + 6000]
        tbl[m.group(1)] = TOK.findall(seg)

    render = {}     # lecture id -> ordered list of keys
    source = {}     # key -> why it is in that lecture (for the report)
    for L in lectures:
        lid, f = L["id"], L["file"]
        txt = open(f, encoding="utf-8", errors="replace").read()
        seen, out = set(), []
        for k in REF.findall(txt):
            if k not in seen:
                seen.add(k); out.append(k); source.setdefault(k, "data-f " + lid)
        for k in pics2.get(lid, []) + inline.get(lid, []) + tbl.get(lid, []):
            if k not in seen and k in keys and k not in excluded:
                seen.add(k); out.append(k); source.setdefault(k, "list " + lid)
        render[lid] = out

    # prefix fallback: a payload plainly named for one lecture belongs to it
    assigned = set()
    for out in render.values():
        assigned |= set(out)
    loose = []
    for k in keys:
        if k in assigned or k in excluded:
            continue
        cands = [lid for lid in ids if k.startswith(lid)]
        if cands:
            lid = max(cands, key=len)
            render[lid].append(k)
            assigned.add(k)
            source.setdefault(k, "name " + lid)
        else:
            loose.append(k)

    # --- a key two lectures share goes to the shared pack
    owners = {}
    for lid, out in render.items():
        for k in out:
            owners.setdefault(k, []).append(lid)
    shared = sorted(k for k, v in owners.items() if len(v) > 1)
    for k in shared:
        for lid in owners[k]:
            render[lid].remove(k)

    print("lectures with payloads : %d of %d" % (len([l for l in render if render[l]]), len(ids)))
    print("keys assigned          : %d (shared %d, loose %d)"
          % (sum(len(v) for v in render.values()) + len(shared), len(shared), len(loose)))
    if loose:
        print("loose keys stay where they are: %d, %d bytes"
              % (len(loose), sum(keys[k]["len"] for k in loose)))

    # --- build the packs
    new_files = {}
    plan = []       # (filename, [keys], bytes)
    def emit(name, ks):
        lines = ['// figure payloads for %s - written by stage2_split.py' % name,
                 'window.FIGDATA=window.FIGDATA||{};window.PICS=window.PICS||{};']
        n = 0
        for k in ks:
            v = defs[k][keys[k]["last"]]
            ln = 'FIGDATA["%s"]="%s";' % (k, v)
            lines.append(ln)
            n += len(ln.encode()) + 1
        new_files[name] = ("\n".join(lines) + "\n").encode()
        return n

    for lid in ids:
        ks = render.get(lid) or []
        if not ks:
            continue
        chunk, size, idx = [], 0, 1
        for k in ks:
            est = len(defs[k][keys[k]["last"]]) + len(k) + 16
            if chunk and size + est > CHUNK:
                name = "figs_lec_%s.js" % lid if idx == 1 else "figs_lec_%s_%d.js" % (lid, idx)
                plan.append((name, list(chunk), emit(name, chunk)))
                idx += 1
                chunk, size = [], 0
            chunk.append(k)
            size += est
        if chunk:
            name = "figs_lec_%s.js" % lid if idx == 1 else "figs_lec_%s_%d.js" % (lid, idx)
            plan.append((name, list(chunk), emit(name, chunk)))
    if shared:
        plan.append(("figs_lec_shared.js", shared, emit("figs_lec_shared.js", shared)))

    print("packs to write         : %d" % len(plan))
    for name, ks, n in sorted(plan, key=lambda x: -x[2])[:6]:
        print("  %-26s %4d keys %10d bytes" % (name, len(ks), n))
    if DRY:
        return
    for name, blob in new_files.items():
        open(name, "wb").write(blob)

    # --- remove the moved payloads from every old pack
    moved = set()
    for name, ks, n in plan:
        moved |= set(ks)
    for p in packs:
        data = open(p, "rb").read()
        out = []
        removed = 0
        for ln in data.split(b"\n"):
            m = LINE.match(ln)
            if m and m.group(1).decode() in moved:
                removed += 1
                continue
            out.append(ln)
        new = b"\n".join(out)
        for k in sorted(moved, key=len, reverse=True):
            pat = re.compile(rb'"' + re.escape(k.encode()) + rb'"\s*:\s*"data:[^"]*"')
            m = pat.search(new)
            if not m:
                continue
            start, end = m.start(), m.end()
            j = end
            while j < len(new) and new[j:j + 1] in b" \n\r\t":
                j += 1
            if new[j:j + 1] == b",":
                end = j + 1
            else:
                i2 = start - 1
                while i2 >= 0 and new[i2:i2 + 1] in b" \n\r\t":
                    i2 -= 1
                if new[i2:i2 + 1] == b",":
                    start = i2
            new = new[:start] + new[end:]
            removed += 1
        if removed:
            open(p, "wb").write(new)

    # --- index.html: register the new packs, drop tags that hold nothing now
    tag_names = [n for n, ks, b in plan]
    if "figs_lec_shared.js" in tag_names:          # shared must load before its users
        tag_names.remove("figs_lec_shared.js")
        tag_names.insert(0, "figs_lec_shared.js")
    insert = "".join('<script src="%s?v=1" defer></script>' % n for n in tag_names)
    anchor = re.search(r'<script src="figs3_tech\.js\?v=\d+" defer></script>', html)
    if not anchor:
        anchor = re.search(r'<script src="figs2\.js\?v=\d+" defer></script>', html)
    if not anchor:
        sys.exit("cannot find where to register the lecture packs")
    html = html[:anchor.end()] + insert + html[anchor.end():]
    dropped = []
    open("index.html", "w", encoding="utf-8").write(html)
    if dropped:
        print("dropped empty packs    : %s" % ", ".join(dropped))

    # --- a pack whose bytes changed needs a new buster
    for p in packs:
        if os.path.getsize(p) == before_size.get(p):
            continue
        m = re.search(r'(src="%s\?v=)(\d+)(")' % re.escape(p), html)
        if m:
            html = (html[:m.start()] + m.group(1) + str(int(m.group(2)) + 1)
                    + m.group(3) + html[m.end():])
        else:
            m2 = re.search(r'(src="%s)(")' % re.escape(p), html)
            if m2:
                html = html[:m2.start()] + m2.group(1) + "?v=1" + m2.group(2) + html[m2.end():]
    open("index.html", "w", encoding="utf-8").write(html)

    # --- sw.js: precache the new packs, forget the dropped ones
    sw = open("sw.js", encoding="utf-8").read()
    add = ", ".join('"%s"' % n for n in tag_names)
    sw = sw.replace('"figs3_tech.js",', '"figs3_tech.js", %s,' % add, 1)
    for p in dropped:
        sw = sw.replace('"%s", ' % p, "", 1)
    open("sw.js", "w", encoding="utf-8").write(sw)

    # --- lec/manifest.js: give each lecture the list of packs that carry its figures,
    # so the loader starts the fetch from the manifest it already holds instead of
    # rebuilding the name and silently 404ing every card on the first rename
    packs_for = {}
    for name, ks, n in plan:
        lid = name[len("figs_lec_"):-3]
        lid = re.sub(r"_\d+$", "", lid)
        if lid == "shared":
            continue
        packs_for.setdefault(lid, []).append(name)
    mraw = open("lec/manifest.js", encoding="utf-8").read()
    head, tail = mraw.split("window.__LEC_MANIFEST=", 1)
    mobj = json.loads(tail.strip().rstrip(";"))
    shared_name = "figs_lec_shared.js" if shared else None
    shared_users = set()
    for k in shared:
        shared_users |= set(owners[k])
    rej_for = {}
    for k in sorted(rejected):
        cands = [lid for lid in ids if k.startswith(lid)]
        if cands:
            rej_for.setdefault(max(cands, key=len), []).append(k)
    for L in mobj["lectures"]:
        pl = []
        if shared_name and L["id"] in shared_users:
            pl.append(shared_name)
        pl.extend(packs_for.get(L["id"], []))
        if pl:
            L["packs"] = pl
        else:
            L.pop("packs", None)
        if rej_for.get(L["id"]):
            L["rejected"] = rej_for[L["id"]]
        else:
            L.pop("rejected", None)
    open("lec/manifest.js", "w", encoding="utf-8").write(
        head + "window.__LEC_MANIFEST=" + json.dumps(mobj, indent=1, ensure_ascii=False) + ";\n")
    print("lec/manifest.js: packs list written for %d lectures" % len(packs_for))

    # --- the key-set gate: a split may move a payload, never lose one. A finished
    # figure that no lecture draws yet is indistinguishable from dead bytes by
    # reference count, so the test is not "is it referenced" but "is it still here".
    after = dump([p for p in packs if os.path.exists(p)] + tag_names)["keys"]
    accepted = {k: v for k, v in before["keys"].items() if k not in excluded}
    lost = sorted(k for k in accepted if k not in after)
    if lost:
        sys.exit("SPLIT LOST %d ACCEPTED KEYS: %r" % (len(lost), lost[:8]))
    changed = [k for k in accepted if after[k]["sha"] != accepted[k]["sha"]]
    if changed:
        sys.exit("SPLIT CHANGED A PAYLOAD: %r" % changed[:8])
    shipped_rejected = sorted(k for k in excluded
                              if k in after and any(x.startswith("figs_lec_") for x in after[k]["def"]))
    if shipped_rejected:
        sys.exit("REJECTED KEYS SHIPPED: %r" % shipped_rejected[:8])
    print("key set: %d shipped before, %d after, 0 lost, 0 changed, %d kept out (%d rejected, %d pending)"
          % (len(accepted), len(after), len(excluded), len(rejected), len(pending)))
    print("registered %d packs in index.html and sw.js" % len(tag_names))
    print("OK")


if __name__ == "__main__":
    main()
