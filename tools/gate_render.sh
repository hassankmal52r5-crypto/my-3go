#!/bin/sh
# One-line runner: node tools/gate_render.sh [--dir . | --url <site>] [--only ids] [--json]
exec node "$(dirname "$0")/gate_render.js" "$@"
