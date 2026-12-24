#!/usr/bin/env bash
# Renders a composition in several parts at the same time; scripts/demo_deliver.sh joins them.
#
# usage: scripts/render_parts.sh <compId> <out base> <cut,cut,...> ['<props json>']
#   e.g. scripts/render_parts.sh SantaDriver out/santa-raw 650,1098
#        -> out/santa-raw-1.mp4 (frames 0-649), -2 (650-1097), -3 (1098 to the end)
#        MIX=<wav> scripts/demo_deliver.sh out/santa-raw-1.mp4,out/santa-raw-2.mp4,out/santa-raw-3.mp4 <file>
#   LAST=<frame> stops there instead of at the end (for a quick test).
#
# Why: all the tabs of one render share one graphics process, and with sets full of blurs and masks that
# process is the limit. On 24 Dec 2026 a render of the Christmas reel with --concurrency=4 ran at 0.7 to 1 frame
# a second with the machine 60% idle. Each part here has its own browser. Three parts fill four cores; a
# fourth gains nothing.
#
# Put the cuts on scene cuts (the sync script prints their frames): a part starts a new encode there, and
# the picture changes on that frame anyway. Choose them so that the parts take about the same time.
# The sound is left out: the delivery encodes it from the mix wav.
set -euo pipefail
cd "$(dirname "$0")/.."
ID=$1; BASE=$2; IFS=, read -ra CUT <<< "$3"; PROPS=${4:-"{}"}

B=$(mktemp -d "${TMPDIR:-/tmp}/parts-bundle-XXXXXX")
trap 'rm -rf "$B"' EXIT
npx remotion bundle src/index.ts --out-dir="$B" --log=error > /dev/null

from=0; n=1; pids=(); files=()
for to in "${CUT[@]}" ""; do
  f="$BASE-$n.mp4"
  if [ -n "$to" ]; then end=$((to - 1)); else end=${LAST:-}; fi
  npx remotion render "$B" "$ID" "$f" --frames="$from-$end" --props="$PROPS" --muted --codec=h264 --crf=16 --concurrency=3 --log=error &
  pids+=($!); files+=("$f")
  from=$to; n=$((n + 1))
done
bad=0
for p in "${pids[@]}"; do wait "$p" || bad=1; done
[ "$bad" = 0 ] || { echo "a part failed" >&2; exit 1; }

total=0
for f in "${files[@]}"; do
  k=$(ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of csv=p=0 "$f")
  echo "$f  $k frames"
  total=$((total + k))
done
echo "$total frames in $((n - 1)) parts: $(IFS=,; echo "${files[*]}")"
