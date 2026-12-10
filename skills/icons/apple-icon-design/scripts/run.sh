#!/usr/bin/env bash
# Run a Plugin API script in Figma with the skill's helper library prepended.
#   run.sh <script.js> [timeout_ms]
# The script can use top-level await and `return <value>`; the returned value is printed.
# Library order: core.js (geometry, gradients, vectors) -> shapes.js (tubes, rings, weaves) -> character.js (themes, buildCharacter,
# iconFrame, addBadge) -> family.js (buildFamilyRow) -> glass.js (glass, backdrop, Icon Composer template) -> checks.js (check sheet). Extra spec files can be passed with
# EXTRA="a.js b.js" run.sh script.js, and are inserted after the library.
set -euo pipefail
DIR="$(cd "$(dirname "$0")" && pwd)"
SCRIPT="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"
TIMEOUT="${2:-90000}"
WORK="$(mktemp -d "${TMPDIR:-/tmp}/apple-icon.XXXXXX")"
cat "$DIR/lib/core.js" "$DIR/lib/shapes.js" "$DIR/lib/character.js" "$DIR/lib/family.js" "$DIR/lib/glass.js" "$DIR/lib/checks.js" ${EXTRA:-} "$SCRIPT" > "$WORK/run.js"
printf '[{"name":"figma_execute","codeFile":"run.js","arguments":{"timeout":%s}}]' "$TIMEOUT" > "$WORK/calls.json"
timeout $(( TIMEOUT / 1000 + 60 )) node "$DIR/figma-call.mjs" "$WORK/calls.json"
