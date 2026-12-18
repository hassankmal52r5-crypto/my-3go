#!/usr/bin/env bash
# tools/deploy.sh - the only way a build is stamped and pushed.
#
# The gates used to be a list in tools/README.md that a person ran by hand, so "it is in the chain"
# meant "I typed it and read the last line", and a gate that exited 1 could ship anyway: builds 1412
# and 1426 went out with five labels painted outside their canvas, and gate_keys printed GATE PASS
# while returning 1. This script is the chain. Every gate runs in order, set -e stops the run at the
# first non-zero, and the build stamp, the commit and the push all come after every gate has passed.
# Nothing here can be skipped by not typing it.
#
#   tools/deploy.sh 2026-12-18T0930 [--no-push] [--allow-backlog] [--require-pdfs] [--archive F ...]
#
#   --no-push        run the gates and write the stamp, do not commit or push (for a dry run)
#   --allow-backlog  a lecture failure already recorded in tools/check_lecture_baseline.json is
#                    reported but does not stop the deploy; a failure that is not recorded still does
#   --require-pdfs   a lecture mapped to a source PDF that cannot be read is a failure
#   --archive F      an incoming package: its .js members must parse, and any lec/*.js it carries
#                    must pass tools/gate_package.js (no section dropped, every live prose block
#                    still there, no undeclared text change, no undeclared lecture file)
#
# The build stamp is written here and nowhere else: tools/set_build.js refuses to run without
# MY3GO_DEPLOY=1, which this script is the only thing that sets. gate_stamp.js then proves every file
# that carries the stamp carries the same one, before the push.
#
# gate_build.js is not in this chain: it reads the served site, so it can only answer after the push.
# Its check - three build strings that must agree - is made before the push by gate_stamp.js. It runs
# after the push as a verifier, and nothing depends on its answer.
set -Eeuo pipefail

if [ $# -lt 1 ] || [ "${1#-}" != "$1" ]; then
  echo "usage: tools/deploy.sh <build stamp, e.g. 2026-12-18T0930> [--no-push] [--allow-backlog] [--require-pdfs] [--archive F]" >&2
  exit 2
fi
STAMP="$1"; shift
PUSH=1
ALLOWED_BACKLOG=0
LEC_ARGS=()
ARCHIVES=()
ARCHIVE_ARGS=(--tree)
while [ $# -gt 0 ]; do
  case "$1" in
    --no-push)       PUSH=0 ;;
    --allow-backlog) ALLOWED_BACKLOG=1; LEC_ARGS+=(--allow-backlog) ;;
    --require-pdfs)  LEC_ARGS+=(--require-pdfs) ;;
    --archive)       shift; [ $# -gt 0 ] || { echo "deploy.sh: --archive needs a path" >&2; exit 2; }
                     ARCHIVES+=("$1"); ARCHIVE_ARGS+=("$1") ;;
    *) echo "deploy.sh: unknown option $1" >&2; exit 2 ;;
  esac
  shift
done
cd "$(dirname "$0")/.."

CURRENT=""
refuse() {
  rc=$?
  echo
  echo "DEPLOY REFUSED: '$CURRENT' failed (exit $rc)."
  echo "  No build stamp was written, nothing was committed, nothing was pushed."
  if [ "$CURRENT" = "python3 tools/gate_lectures.py" ] && [ "$ALLOWED_BACKLOG" = "0" ]; then
    echo "  If the failures above are the recorded backlog and you mean to ship anyway: --allow-backlog."
  fi
  exit "$rc"
}
trap refuse ERR

gate() { CURRENT="$1"; shift; echo "== $*"; "$@"; }

# 1. packs re-cut from their own bytes, no payload decoded
gate "python3 tools/rechunk_packs.py" python3 tools/rechunk_packs.py
# 2. every .js parses: the working copy, plus any package about to be installed
gate "node tools/gate_archive.js" node tools/gate_archive.js "${ARCHIVE_ARGS[@]}"
# 2b. a package may add to a live lecture, never quietly replace it
if [ ${#ARCHIVES[@]} -gt 0 ]; then
  gate "node tools/gate_package.js" node tools/gate_package.js "${ARCHIVES[@]}"
fi
# 3. the page's own inline script blocks
gate "python3 tools/gate_inline.py" python3 tools/gate_inline.py
# 4. every figure key a lecture asks for exists, exactly once
gate "node tools/gate_keys.js" node tools/gate_keys.js
# 5. no figure assigned from another key, no crop shadow
gate "python3 tools/check_figs.py" python3 tools/check_figs.py
# 6. no label painted outside its canvas
gate "node tools/gate_edges.js" node tools/gate_edges.js
# 7. every mapped payload still sits under the heading recorded with it
gate "node tools/gate_pics.js" node tools/gate_pics.js
# 8. check_lecture.py on every lecture: shape for all, source PDF for every lecture mapped to one
gate "python3 tools/gate_lectures.py" python3 tools/gate_lectures.py ${LEC_ARGS[@]+"${LEC_ARGS[@]}"}

# 9. the stamp, written here and nowhere else
CURRENT="the build stamp"
echo "== MY3GO_DEPLOY=1 node tools/set_build.js $STAMP"
MY3GO_DEPLOY=1 node tools/set_build.js "$STAMP"
# 10. one stamp across every file that carries it, and no second place that sets one
gate "node tools/gate_stamp.js" node tools/gate_stamp.js --expect "$STAMP"

# 11. commit and push, only now
CURRENT="git commit"
git add -A
if git diff --cached --quiet; then
  echo "== nothing to commit"
else
  git -c user.name=my3go -c user.email=my3go@local commit -q -m "build $STAMP"
  echo "== committed build $STAMP"
fi
if [ "$PUSH" = "1" ]; then
  CURRENT="git push"
  GIT_ASKPASS="${GIT_ASKPASS:-/tmp/askpass.sh}" git push origin HEAD:main
  echo "== pushed $STAMP"
  # after the push, and not a gate: this reads the served site, which can only disagree now
  node tools/gate_build.js || echo "== WARNING: the served site does not show $STAMP yet; re-run node tools/gate_build.js in a minute"
else
  echo "== every gate passed and the build is stamped $STAMP; push skipped (--no-push)"
fi
