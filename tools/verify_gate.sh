#!/bin/sh
# gate: verify_layer.py must pass with 0 issues, and must fail loudly when inputs are missing
set -e
[ -f "$1" ] || { echo "FAIL: png not found: $1" >&2; exit 2; }
[ -f "$2" ] || { echo "FAIL: layer html not found: $2" >&2; exit 2; }
out=$(python3 "$(dirname "$0")/verify_layer.py" "$1" "$2")
echo "$out"
n=$(echo "$out" | sed -n 's/.*issues \([0-9]*\).*/\1/p')
[ "$n" = "0" ] || { echo "FAIL: $n layout issue(s)" >&2; exit 1; }
