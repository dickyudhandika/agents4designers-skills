#!/usr/bin/env bash
# Build a verification sheet for one or more icon frames, export it at 1x (so 120/58 px are true pixels),
# then delete it from the canvas. Rows: 1024 · 120/58 on light and dark wallpaper · Tinted (grayscale) 120/58.
#   check-sheet.sh "<nodeId> [<nodeId> ...]" out.png
# Example: check-sheet.sh "231:3856 231:2068" ./checks.png   — then Read the PNG and look at every tile.
set -euo pipefail
DIR="$(cd "$(dirname "$0")" && pwd)"
[ $# -ge 2 ] || { echo "usage: check-sheet.sh \"<nodeId> ...\" out.png"; exit 2; }
OUT="$(cd "$(dirname "$2")" && pwd)/$(basename "$2")"
WORK="$(mktemp -d "${TMPDIR:-/tmp}/apple-icon.XXXXXX")"
ARR=$(printf "'%s'," $1); ARR="[${ARR%,}]"
printf "const r = await buildCheckSheet(%s); return r.id + '|' + r.width;" "$ARR" > "$WORK/build.js"
RES=$("$DIR/run.sh" "$WORK/build.js" 120000 | tail -1 | grep -o '"result":"[^"]*"' | cut -d'"' -f4 || true)
[ -n "$RES" ] || { echo "check sheet build failed"; "$DIR/run.sh" "$WORK/build.js" 120000 | tail -1 | head -c 600; exit 1; }
SID="${RES%%|*}"; WIDTH="${RES##*|}"
"$DIR/export.sh" "$SID" "$WIDTH" "$OUT"
printf "const n = await figma.getNodeByIdAsync('%s'); if (n) n.remove(); return 'removed';" "$SID" > "$WORK/rm.js"
"$DIR/run.sh" "$WORK/rm.js" 30000 > /dev/null
