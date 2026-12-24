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
    j = man.rindex("}")
    body = json.loads(man[i:j + 1])
    # every lecture entry is updated in the parsed object; the file is written back below in its
    # own pretty-printed shape, so nothing outside the counted fields moves.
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
    # Write back in the file's own shape: the manifest is a pretty-printed object and json.dumps
    # with indent=1 reproduces it byte for byte, so the counts change and nothing else moves.
    # A tool that reformats the manifest can silently drop the part it did not mean to touch: on
    # 2026-12-24 an earlier version of this script rewrote it compact, 2170 lines to 66, and took
    # the subjects, titles and packs with it. The guards below make that impossible to ship.
    head, tail = man[:i], man[j + 1:]
    out = head + json.dumps(body, ensure_ascii=False, indent=1) + tail
    old_lines = man.count("\n") + 1
    new_lines = out.count("\n") + 1
    if new_lines < old_lines * 0.5:
        print("REFUSING TO WRITE: %s would go from %d lines to %d - the rewrite is dropping "
              "structure, not just counts." % (MAN, old_lines, new_lines))
        print("the file is unchanged")
        return 1
    tmp = MAN + ".tmp"
    with open(tmp, "w", encoding="utf-8") as fh:
        fh.write(out)
    written = open(tmp, encoding="utf-8").read()
    back = json.loads(written[written.index("{"):written.rindex("}") + 1])
    if back != body:
        os.unlink(tmp)
        print("REFUSING TO WRITE: the rewritten manifest does not read back as the object it was built from")
        return 1
    os.replace(tmp, MAN)
    print("counts written for %d lectures" % done)
    if drift:
        print("was drifted:\n" + "\n".join(drift))
    return 0


if __name__ == "__main__":
    sys.exit(main())
