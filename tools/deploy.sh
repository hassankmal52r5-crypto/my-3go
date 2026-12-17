#!/usr/bin/env bash
# tools/deploy.sh - the only way a build is stamped and pushed.
#
# The gates used to be a list in a README that a person ran by hand, so "it is in the chain"
# meant "I typed it and read the last line", and a gate that exited 1 could ship anyway.
# This script is the chain: every gate runs, any non-zero stops the run before the build stamp
# is written and before anything is pushed. gate_build.js is not here: it reads the served site,
# so it can only run after a push, and it is a verifier, not a gate.
#
#   tools/deploy.sh 2026-12-17T1430 [--no-push] [--allow-gate-lectures-backlog]
set -euo pipefail
STAMP="${1:?usage: tools/deploy.sh <build stamp, e.g. 2026-12-18T0930> [--no-push]}"
cd "$(dirname "$0")/.."
PUSH=1; for a in "${@:2}"; do [ "$a" = "--no-push" ] && PUSH=0; done

run() { echo "== $*"; "$@"; }

# 1. packs re-cut from their own bytes, no payload decoded
run python3 tools/rechunk_packs.py
# 2. the gates. set -e means the first non-zero ends the run, before the stamp.
run python3 tools/gate_inline.py
run node    tools/gate_css.js
run node    tools/gate_keys.js
run python3 tools/check_figs.py
run node    tools/gate_edges.js
run node    tools/gate_pics.js
run python3 tools/gate_lectures.py
# 2b. the manifest's own record of each lecture (bytes and content hash) recomputed from the
#     files being shipped: a patched lecture whose entry kept its old size and hash describes a
#     file that no longer exists, and the hash is the cache-busting token in every lecture URL.
run node    tools/refresh_manifest.js
# 3. the stamp, written here and nowhere else
MY3GO_DEPLOY=1 run node tools/set_build.js "$STAMP"
# 4. commit and push
git add -A
if git diff --cached --quiet; then echo "== nothing to commit"; else
  git -c user.name=my3go -c user.email=my3go@local commit -q -m "build $STAMP"
fi
if [ "$PUSH" = "1" ]; then
  GIT_ASKPASS="${GIT_ASKPASS:-/tmp/askpass.sh}" git push origin HEAD:main
  echo "== pushed $STAMP; now verify the served site: node tools/gate_build.js"
else
  echo "== gates green and stamped $STAMP; push skipped"
fi
