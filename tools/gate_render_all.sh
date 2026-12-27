#!/bin/sh
# tools/gate_render_all.sh - run the render gate over every lecture in batches, then merge.
#
#   tools/gate_render_all.sh [--size N] [--dir D] [--from A] [--to B]
#
# Why this exists: the gate loads each lecture in headless Chrome in English and again in Arabic,
# and measures about 10 seconds per lecture. A full pass over the 65 lectures in the manifest is
# roughly eleven minutes, which is longer than any single shell call is allowed to run, so a
# one-shot `node tools/gate_render.js` is killed before it prints anything. That is why the gate
# "hung": it was not hanging, it was working and nobody could wait for it.
#
# This splits the manifest into batches of --size lectures (default 9, about 90 seconds each),
# runs each batch as its own gate pass writing its JSON to $PARTS, and skips a batch whose part
# file is already there and non-empty, so the run can be resumed across calls. The last step is
# tools/gate_render_finalize.js, which refuses to write tools/gate_render_last.json unless every
# batch exited clean and the batches cover every lecture exactly once.
set -eu
cd "$(dirname "$0")/.."
SIZE=9
DIR=.
FROM=1
TO=999
while [ $# -gt 0 ]; do
  case "$1" in
    --size) shift; SIZE="$1" ;;
    --dir)  shift; DIR="$1" ;;
    --from) shift; FROM="$1" ;;
    --to)   shift; TO="$1" ;;
    *) echo "usage: tools/gate_render_all.sh [--size N] [--dir D] [--from A] [--to B]" >&2; exit 2 ;;
  esac
  shift
done
PARTS="${PARTS:-/tmp/gate_render_parts}"
mkdir -p "$PARTS"
IDS=$(node -e "const m=require('fs').readFileSync('lec/manifest.js','utf8');const j=JSON.parse(m.slice(m.indexOf('{'),m.lastIndexOf('}')+1));console.log(j.lectures.map(l=>l.id).join(' '))")
T0=$(date +%s)
B=0; G=""; I=0
run_batch() {  # $1 = batch number, $2 = comma list
  P="$PARTS/p$1.json"
  if [ -s "$P" ]; then echo "batch$1: already done ($(wc -c < "$P") bytes)"; return 0; fi
  S=$(date +%s)
  if ! node tools/gate_render.js --dir "$DIR" --only "$2" --json > "$P.tmp" 2>"$P.err"; then
    echo "batch$1: FAILED - see $P.err"; rm -f "$P.tmp"; return 1
  fi
  mv "$P.tmp" "$P"
  echo "batch$1: $(( $(date +%s) - S ))s, $(node -e "const d=require('$P');console.log(d.lectures+' lectures, '+(d.new||0)+' new, '+(d.violations||[]).length+' violations')")"
}
for id in $IDS; do
  G="$G,$id"; I=$((I + 1))
  if [ $((I % SIZE)) -eq 0 ]; then
    B=$((B + 1))
    if [ "$B" -ge "$FROM" ] && [ "$B" -le "$TO" ]; then run_batch "$B" "${G#,}" || exit 1; fi
    G=""
  fi
done
if [ -n "$G" ]; then
  B=$((B + 1))
  if [ "$B" -ge "$FROM" ] && [ "$B" -le "$TO" ]; then run_batch "$B" "${G#,}" || exit 1; fi
fi
echo "batches this run: $FROM..$TO, $(( $(date +%s) - T0 ))s"
ALL=$(ls "$PARTS"/p*.json 2>/dev/null | sort -V | tr '\n' ' ')
echo "parts so far: $ALL"
if [ "$TO" -ge "$B" ]; then
  node tools/gate_render_finalize.js $ALL
fi
