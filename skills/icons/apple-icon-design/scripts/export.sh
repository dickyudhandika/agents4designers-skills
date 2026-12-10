#!/usr/bin/env bash
# Export a Figma node to PNG through exportAsync (works for big sections where
# figma_capture_screenshot times out).
#   export.sh <nodeId> <widthPx> <out.png>
# Example: export.sh 1567:493 1600 ./family.png ; export.sh 12:34 120 ./icon@120.png
set -euo pipefail
DIR="$(cd "$(dirname "$0")" && pwd)"
OUT="$(cd "$(dirname "$3")" && pwd)/$(basename "$3")"
WORK="$(mktemp -d "${TMPDIR:-/tmp}/apple-icon.XXXXXX")"
cat > "$WORK/export.js" <<EOF
const n = await figma.getNodeByIdAsync('$1');
if (!n) throw new Error('node $1 not found');
const bytes = await n.exportAsync({ format: 'PNG', constraint: { type: 'WIDTH', value: $2 } });
return figma.base64Encode(bytes);
EOF
printf '[{"name":"figma_execute","codeFile":"export.js","saveB64":"%s","arguments":{"timeout":90000}}]' "$OUT" > "$WORK/calls.json"
timeout 150 node "$DIR/figma-call.mjs" "$WORK/calls.json" | tail -1
