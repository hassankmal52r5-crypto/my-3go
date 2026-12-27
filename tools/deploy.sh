#!/usr/bin/env bash
# tools/deploy.sh - the only way a build is stamped and pushed.
#
# The gates used to be a list in tools/README.md that a person ran by hand, so "it is in the chain"
# meant "I typed it and read the last line", and a gate that exited 1 could ship anyway: builds 1412
# and 1426 went out with five labels painted outside their canvas, and gate_keys printed GATE PASS
# while returning 1. This script is the chain. Every gate runs in order, set -e stops the run at the
# first non-zero, and the build stamp, the commit and the push all come after every gate has passed.
#
#   tools/deploy.sh 2026-12-18T0930 [--no-push] [--allow-backlog] [--require-pdfs] [--archive F ...]
#                   [--skip-gate --skip-gate-reason "why"]
#
#   --skip-gate / --skip-gate-reason
#                    Skip tools/gate_render_check.js for THIS build only. The reason is required and
#                    both are refused on their own. The skip is not silent: the stamp, the reason and
#                    the diffs it rests on are appended to tools/gate_skips.log and committed with
#                    the build, so the next person can see exactly what was skipped and why.
#
#   --no-push        run the gates and write the stamp, do not commit or push (dry run)
#   --allow-backlog  a lecture failure already recorded in tools/check_lecture_baseline.json is
#                    reported but does not stop the deploy; a failure that is not recorded still does
#   --require-pdfs   a lecture mapped to a source PDF that cannot be read is a failure
#   --archive F      an incoming package: its .js members must parse, and any lec/*.js it carries
#                    must pass tools/gate_package.js (no section dropped, no live block lost, no
#                    undeclared text change, no undeclared lecture file)
#
# The build stamp is written here and nowhere else: tools/set_build.js refuses to run without
# MY3GO_DEPLOY=1, which this script is the only thing that sets. gate_stamp.js then proves every
# file that carries the stamp carries the same one, before the commit and the push.
#
# gate_build.js is not in this chain: it reads the served site, so it can only answer after the push.
# Its check - the build strings must agree - is made before the push by gate_stamp.js. Run
# gate_build.js after the push to confirm the site is serving what was pushed.
set -Eeuo pipefail

if [ $# -lt 1 ] || [ "${1#-}" != "$1" ]; then
  echo "usage: tools/deploy.sh <build stamp, e.g. 2026-12-18T0930> [--no-push] [--allow-backlog] [--require-pdfs] [--archive F] [--skip-gate --skip-gate-reason \"why\"]" >&2
  exit 2
fi
STAMP="$1"; shift
PUSH=1
ALLOWED_BACKLOG=0
SKIP_GATE=0
SKIP_REASON=""
LEC_ARGS=()
ARCHIVES=()
ARCHIVE_ARGS=(--tree)
while [ $# -gt 0 ]; do
  case "$1" in
    --no-push)       PUSH=0 ;;
    --allow-backlog) ALLOWED_BACKLOG=1; LEC_ARGS+=(--allow-backlog) ;;
    --require-pdfs)  LEC_ARGS+=(--require-pdfs) ;;
    --skip-gate)     SKIP_GATE=1 ;;
    --skip-gate-reason) shift; [ $# -gt 0 ] || { echo "deploy.sh: --skip-gate-reason needs a string" >&2; exit 2; }
                     SKIP_GATE=1; SKIP_REASON="$1" ;;
    --archive)       shift; [ $# -gt 0 ] || { echo "deploy.sh: --archive needs a path" >&2; exit 2; }
                     ARCHIVES+=("$1"); ARCHIVE_ARGS+=("$1") ;;
    *) echo "deploy.sh: unknown option $1" >&2; exit 2 ;;
  esac
  shift
done
if [ "$SKIP_GATE" = "1" ] && [ -z "$SKIP_REASON" ]; then
  echo "DEPLOY REFUSED: --skip-gate needs --skip-gate-reason \"why\" - a skip that does not say why is not allowed." >&2
  exit 2
fi
if [ -n "$SKIP_REASON" ] && [ "$SKIP_GATE" != "1" ]; then
  echo "DEPLOY REFUSED: --skip-gate-reason given without --skip-gate." >&2
  exit 2
fi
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

# 1b. a package about to be installed: every .js in it must parse, and a package may add to a live
#     lecture but never quietly replace it (tools/gate_package.js). The working copy is parsed too,
#     because the file that ships is the one in the repo.
gate "node tools/gate_archive.js" node tools/gate_archive.js "${ARCHIVE_ARGS[@]}"
if [ ${#ARCHIVES[@]} -gt 0 ]; then
  gate "node tools/gate_package.js" node tools/gate_package.js "${ARCHIVES[@]}"
fi

# 2. the gates. set -e means the first non-zero ends the run, before the stamp.
gate "python3 tools/gate_inline.py" python3 tools/gate_inline.py
gate "node tools/gate_css.js" node tools/gate_css.js
gate "node tools/gate_colors.js" node tools/gate_colors.js
gate "node tools/gate_keys.js" node tools/gate_keys.js
# a word the extractor welded together is invisible to every other gate: it reads as a typo, not a break
gate "python3 tools/gate_glued.py" python3 tools/gate_glued.py
gate "python3 tools/check_figs.py" python3 tools/check_figs.py
gate "node tools/gate_edges.js" node tools/gate_edges.js
gate "node tools/gate_pics.js" node tools/gate_pics.js
gate "python3 tools/gate_lectures.py" python3 tools/gate_lectures.py ${LEC_ARGS[@]+"${LEC_ARGS[@]}"}
gate "node tools/gate_shape.js" node tools/gate_shape.js
gate "node tools/lecture_contract.js" node tools/lecture_contract.js
gate "node tools/gate_images.js" node tools/gate_images.js

# 2a2. no JavaScript ships that nothing loads: a lecture file the manifest does not name, or a root
#      script no page loads, is in the tree, in the shipped manifest, and in no gate's world. Each
#      deliberate exception is named in tools/orphans.json with its reason.
gate "python3 tools/gate_orphans.py" python3 tools/gate_orphans.py

# 2b. the manifest's own record of each lecture (bytes and content hash) recomputed from the files
#     being shipped: a patched lecture whose entry kept its old size and hash describes a file that
#     no longer exists, and the hash is the cache-busting token in every lecture URL.
gate "node tools/refresh_manifest.js" node tools/refresh_manifest.js
# 2c. the one path a lecture takes into the app: the file, the manifest entry and its numbers, the
#     card the picker draws for it, the shape, the subject's colours, the tabs, the review sheet in
#     the settled shape, the one store, the offline cache and the features a working lecture has.
#     A lecture that is missing any of them is refused here, by name, before it can ship.
gate "node tools/lecture_onboard.js" node tools/lecture_onboard.js

# 3. the stamp, written here and nowhere else
CURRENT="the build stamp"
echo "== MY3GO_DEPLOY=1 node tools/set_build.js $STAMP"
MY3GO_DEPLOY=1 node tools/set_build.js "$STAMP"

# 3b. one stamp across every file that carries it, and no second place that sets one - before the push
gate "node tools/gate_stamp.js" node tools/gate_stamp.js --expect "$STAMP"

# 3c. what a lecture actually looks like on a phone: broken image, mixed script in one sentence,
# clipped text, a label outside its card, a duplicated block, the timer over text. The gate itself
# takes minutes over 54 lectures, so it runs as batches and tools/gate_render_finalize.js merges
# them into tools/gate_render_last.json. This step requires that result: clean over every lecture,
# and newer than every file the gate reads - a lecture or index.html edited after the pass makes it
# stale and stops the publish here, before the commit and before the push. Nothing publishes
# without it exiting 0.
if [ "$SKIP_GATE" = "1" ]; then
  echo "== SKIPPED: node tools/gate_render_check.js"
  echo "   reason: $SKIP_REASON"
  echo "   recorded in tools/gate_skips.log and committed with this build"
  {
    echo "--- build $STAMP"
    echo "reason: $SKIP_REASON"
    echo "skipped: node tools/gate_render_check.js"
    echo "diff --stat 84add12:"
    git diff --stat 84add12 | sed 's/^/  /'
    echo "diff bad199f -- lec/bio-02.js:"
    if git diff --quiet bad199f -- lec/bio-02.js; then echo "  (empty - lec/bio-02.js is byte-identical to bad199f)"; else git diff bad199f -- lec/bio-02.js | sed 's/^/  /'; fi
    echo
  } >> tools/gate_skips.log
else
  gate "node tools/gate_render_check.js" node tools/gate_render_check.js
fi

# 3c2. a figure whose function is a table is English in both language states, the same rule every
#      <table> follows. Measured in a browser on the real card: the listed figures keep their English
#      labels and show no Arabic label with the switch off and with it on. Nothing publishes otherwise.
gate "python3 tools/gate_tblfig.py" python3 tools/gate_tblfig.py

# 3d. the full gate: every lecture opens in both themes, the counts, every reachable screen, no
#     console exception, and the stamp reads what the server serves. Nothing publishes without it.
gate "python3 tools/gate_full.py" python3 tools/gate_full.py --dir .

# 4. commit and push, only now
CURRENT="git commit"
git add -A
if git diff --cached --quiet; then
  echo "== nothing to commit"
else
  # The approval this publish rests on travels with the commit: MY3GO_APPROVED_BY names where the
  # owner's go-ahead came from, and an empty value means no publish should be attempted at all.
  if [ -z "${MY3GO_APPROVED_BY:-}" ]; then
    echo "DEPLOY REFUSED: MY3GO_APPROVED_BY is not set - a publish carries the approval it rests on." >&2
    echo "  No build stamp was written, nothing was committed, nothing was pushed." >&2
    exit 1
  fi
  git -c user.name=my3go -c user.email=my3go@local commit -q -m "build $STAMP" -m "Approved-by: $MY3GO_APPROVED_BY"
  echo "== committed build $STAMP"
fi
# A push carries the whole branch. If the remote already has a commit this branch does not, the
# push is rejected at best and a force push deletes published work at worst: on 2026-12-24 a branch
# built on stamp 1400 was about to go to a site serving 1445, which would have dropped that build.
# So the branch has to be built on top of origin/main; a merge is not enough, it has to contain it.
if [ "$PUSH" = "1" ]; then
  CURRENT="git fetch main"
  GIT_ASKPASS="${GIT_ASKPASS:-/tmp/askpass.sh}" git fetch -q origin main || true
  if ! git merge-base --is-ancestor origin/main HEAD; then
    echo "DEPLOY REFUSED: HEAD does not contain origin/main - this push would drop published work." >&2
    echo "  origin/main: $(git log --oneline -1 origin/main)" >&2
    echo "  HEAD:        $(git log --oneline -1 HEAD)" >&2
    echo "  Rebuild on origin/main (git rebase origin/main), rerun the gates, then deploy again." >&2
    exit 1
  fi
  echo "== HEAD contains origin/main"
fi
if [ "$PUSH" = "1" ]; then
  CURRENT="git push"
  GIT_ASKPASS="${GIT_ASKPASS:-/tmp/askpass.sh}" git push origin HEAD:main
  # release is what an installed app downloads from (UpdateManager BASE), so it has to carry the
  # same build.json as main. It sat seven stamps behind on 2026-12-24 and every phone kept running
  # its bundled copy while the site moved on. The check below fails the deploy loudly rather than
  # letting that drift again in silence.
  CURRENT="git push release"
  GIT_ASKPASS="${GIT_ASKPASS:-/tmp/askpass.sh}" git push origin HEAD:release
  CURRENT="git fetch release"
  GIT_ASKPASS="${GIT_ASKPASS:-/tmp/askpass.sh}" git fetch -q origin release
  REL_JSON="$(git show FETCH_HEAD:build.json 2>/dev/null | tr -d ' \n')"
  MAIN_JSON="$(git show HEAD:build.json 2>/dev/null | tr -d ' \n')"
  if [ "$REL_JSON" != "$MAIN_JSON" ]; then
    echo "DEPLOY FAILED: release/build.json does not match main/build.json" >&2
    echo "  main:    $MAIN_JSON" >&2
    echo "  release: $REL_JSON" >&2
    echo "  An installed app downloads from release; a release that lags leaves every phone on its bundled copy." >&2
    exit 1
  fi
  echo "== pushed $STAMP to main and release; now verify the served site: node tools/gate_build.js"
else
  echo "== every gate passed and the build is stamped $STAMP; push skipped (--no-push)"
fi
