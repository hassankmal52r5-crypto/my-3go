#!/usr/bin/env python3
"""Write each lecture's secs/quiz/recall/bytes into lec/manifest.js from the lecture file itself.

Nothing here is a number somebody typed: sections, quiz and recall are counted in the file, and
bytes is the file's size on disk. Run it after adding or editing a lecture; gate_lectures.py fails
if the manifest disagrees with the files, so a stale count cannot ship.

    python3 tools/gen_counts.py           # rewrite the counts in place
    python3 tools/gen_counts.py --check   # exit 1 and list the drift, write nothing
"""
import json, os, re, sys

MAN = "lec/manifest.js"


def lecture_counts(path):
    src = open(path, encoding="utf-8").read()
    # the file assigns one object after the key: (window.__LECQ=window.__LECQ||{})["tech14"]={...}
    i = src.index("]=", src.index("__LECQ")) + 2
    # the file is one object literal: take the balanced braces from the first one
    depth = 0
    for k in range(i, len(src)):
        if src[k] == "{":
            depth += 1
        elif src[k] == "}":
            depth -= 1
            if depth == 0:
                obj = json.loads(src[i:k + 1])
                break
    return {"secs": len(obj.get("sections") or []),
            "quiz": len(obj.get("quiz") or []),
            "recall": len(obj.get("recall") or []),
            "slides": obj.get("slides") if isinstance(obj.get("slides"), int) else None,
            "bytes": os.path.getsize(path)}


def main():
    check = "--check" in sys.argv
    man = open(MAN, encoding="utf-8").read()
    drift, done = [], 0
    i = man.index("{")
    body = json.loads(man[i:man.rindex("}") + 1])
    out = json.dumps(body, ensure_ascii=False, indent=0, separators=(",", ":"))
    # rebuild each lecture entry as a compact one-line object with the counted fields
    new_man = man
    for lec in body.get("lectures", []):
        f = lec.get("file")
        if not f or not os.path.exists(f):
            continue
        c = lecture_counts(f)
        for k, v in c.items():
            if v is None:
                continue
            old = lec.get(k)
            if old is not None and old != v:
                drift.append("%s %s: manifest %s, file %s" % (lec.get("id"), k, old, v))
        lec.update(c)
        done += 1
    if check:
        if drift:
            print("DRIFT:\n" + "\n".join(drift))
            return 1
        print("counts match the files (%d lectures)" % done)
        return 0
    # write back: one line per lecture object, keys in the original order plus the counted four
    lines = []
    head = man[:i]
    for lec in body.get("lectures", []):
        lines.append(json.dumps(lec, ensure_ascii=False, separators=(",", ":")))
    body2 = dict(body)
    body2["lectures"] = None
    # keep everything but the lecture list as it was, only the list is rewritten
    rest = json.dumps({k: v for k, v in body.items() if k != "lectures"},
                      ensure_ascii=False, separators=(",", ":"))
    out = rest[:-1] + ',"lectures":[\n' + ",\n".join(lines) + "\n]}"
    open(MAN, "w", encoding="utf-8").write(head + out)
    print("counts written for %d lectures" % done)
    if drift:
        print("was drifted:\n" + "\n".join(drift))
    return 0


if __name__ == "__main__":
    sys.exit(main())
