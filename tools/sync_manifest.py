#!/usr/bin/env python3
"""Add every lecture file on disk to lec/manifest.js, structure read from the file itself.

A lecture file names its own subject ("name"), its own number and title ("lec": "Lecture 3 - ...")
and its own slide count. So a new lecture needs no hand-written manifest entry: this reads the
file, appends the entry under the right subject, and lets gen_counts.py and refresh_manifest.js
fill the numbers. A subject the manifest does not know yet takes its key and short name from
NEW_SUBJECTS below, because a key is a name, not something a file can invent.

    python3 tools/sync_manifest.py           # add what is missing
    python3 tools/sync_manifest.py --check   # list what is missing, write nothing
"""
import json, os, re, sys

MAN = "lec/manifest.js"
NEW_SUBJECTS = {
    # subject name in the lecture file -> (key, short)
    "MRI Instrumentation": ("inst", "Inst"),
}


def lecture_head(path):
    src = open(path, encoding="utf-8").read()
    m = re.search(r'window\.__LECQ=window\.__LECQ\|\|\{\}\)\["([^"]+)"\]=', src)
    if not m:
        return None
    lid = m.group(1)
    i = src.index("]=", m.start()) + 2
    depth = 0
    for k in range(i, len(src)):
        if src[k] == "{":
            depth += 1
        elif src[k] == "}":
            depth -= 1
            if depth == 0:
                obj = json.loads(src[i:k + 1])
                break
    lec = obj.get("lec") or ""
    m2 = re.match(r"Lecture (\d+)\s*[-–]\s*(.+)$", lec)
    num, title = (int(m2.group(1)), m2.group(2).strip()) if m2 else (0, lec)
    return {"id": lid, "name": obj.get("name") or "", "num": num, "title": title,
            "slides": obj.get("slides")}


def main():
    check = "--check" in sys.argv
    man = open(MAN, encoding="utf-8").read()
    i = man.index("{")
    body = json.loads(man[i:man.rindex("}") + 1])
    subs = {s["name"]: s for s in body.get("subjects", [])}
    have = {l["id"] for l in body.get("lectures", [])}
    added = []
    for f in sorted(os.listdir("lec")):
        if not f.endswith(".js") or f.startswith(("clark-", "manifest", "figs")):
            continue
        p = "lec/" + f
        h = lecture_head(p)
        if not h:
            continue
        if h["id"] in have:
            # an entry that already exists can still be stale: a lane that moves a lecture's
            # content into another file leaves the old title behind (mri2 said "Pulse sequences
            # mechanisms" while its file had become the instrumentation lecture)
            for L in body["lectures"]:
                if L["id"] == h["id"]:
                    # A file that does not name a number ("Radiographic Photography I - Darkroom")
                    # leaves num at 0 here, and 0 is not a card: the lecture is drawn at its place
                    # in the list. Keep the number the entry already carries.
                    if not h["num"] and L.get("num"):
                        h["num"] = L["num"]
                    if L.get("title") != h["title"] or L.get("num") != h["num"]:
                        print("TITLE %s: %r -> %r" % (h["id"], L.get("title"), h["title"]))
                        L["title"], L["num"] = h["title"], h["num"]
                    if h["name"] and h["name"] in subs and L.get("subj") != subs[h["name"]]["key"]:
                        print("SUBJ  %s: %s -> %s" % (h["id"], L.get("subj"), subs[h["name"]]["key"]))
                        L["subj"] = subs[h["name"]]["key"]
            continue
        name = h["name"]
        if name not in subs:
            if name not in NEW_SUBJECTS:
                print("SKIP %s: subject %r has no key in NEW_SUBJECTS" % (p, name))
                continue
            key, short = NEW_SUBJECTS[name]
            subs[name] = {"key": key, "name": name, "short": short, "titles": []}
            body["subjects"].append(subs[name])
        s = subs[name]
        body["lectures"].append({"id": h["id"], "subj": s["key"], "num": h["num"],
                                 "file": p, "title": h["title"], "slides": h["slides"]})
        have.add(h["id"])
        added.append("%s -> %s/%s (%s)" % (p, s["key"], h["num"], h["title"]))
    # the subject's title list is its lectures in number order
    for s in body["subjects"]:
        s["titles"] = [l["title"] for l in sorted(
            (x for x in body["lectures"] if x["subj"] == s["key"]), key=lambda x: x["num"])]
    if check:
        print("\n".join(added) or "manifest already lists every lecture file")
        return 0
    lines = [json.dumps(l, ensure_ascii=False, separators=(",", ":")) for l in body["lectures"]]
    rest = json.dumps({k: v for k, v in body.items() if k != "lectures"},
                      ensure_ascii=False, separators=(",", ":"))
    open(MAN, "w", encoding="utf-8").write(man[:i] + rest[:-1] + ',"lectures":[\n' + ",\n".join(lines) + "\n]}")
    print("added %d lecture(s):\n  %s" % (len(added), "\n  ".join(added)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
