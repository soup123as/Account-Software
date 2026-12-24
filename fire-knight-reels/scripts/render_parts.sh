#!/usr/bin/env bash
# Renders a composition scene by scene, three scenes at a time; scripts/demo_deliver.sh joins the files.
#
# usage: scripts/render_parts.sh <compId> <out base> <cut,cut,...> ['<props json>']
#   e.g. scripts/render_parts.sh SantaDriver out/santa-raw 130,184,392,...
#        -> out/santa-raw-01.mp4 (frames 0-129), -02 (130-183), ... the last one runs to the end
#        MIX=<wav> scripts/demo_deliver.sh "$(cat out/santa-raw.parts)" <file>
#   The cuts are the scene cuts, in frames (scripts/santa_estimate.py prints them ready to paste).
#   ONLY=5,7      renders just those scenes (counted from 1) and keeps the files of the others: after a fix
#   JOBS=<n>      scenes at a time, 3 by default
#   LAST=<frame>  stops there instead of at the end (for a quick test)
#
# Why: all the tabs of one render share one graphics process, and with sets full of blurs and masks that
# process is the limit. On 24 Dec 2026 a render of the Christmas reel with --concurrency=4 ran at 0.7 to 1 frame
# a second with the machine 60% idle. Each scene here has its own browser, and three of them fill four
# cores. Scenes cost very different times (the product card 7 frames a second, the burning engine bay at 4x
# zoom 0.6), so a free worker takes the next scene, the longest first, instead of owning a third of the reel.
#
# Split on scene cuts only: a part starts a new encode, and there the picture changes on that frame anyway.
# The sound is left out: the delivery encodes it from the mix wav.
set -euo pipefail
cd "$(dirname "$0")/.."
export ID=$1 BASE=$2 PROPS=${4:-"{}"}
IFS=, read -ra CUT <<< "$3"

B=$(mktemp -d "${TMPDIR:-/tmp}/parts-bundle-XXXXXX")
export B
trap 'rm -rf "$B"' EXIT
npx remotion bundle src/index.ts --out-dir="$B" --log=error > /dev/null
[ -n "${ONLY:-}" ] || rm -f "$BASE"-[0-9][0-9].mp4
rm -f "$BASE.parts"

START=(0 "${CUT[@]}")
for i in "${!START[@]}"; do
  n=$((i + 1)); next=${START[$n]:-}; len=0; end=${LAST:-}
  if [ -n "${ONLY:-}" ] && [[ ",$ONLY," != *",$n,"* ]]; then continue; fi
  if [ -n "$next" ]; then end=$((next - 1)); len=$((next - START[i])); fi
  printf '%d %02d %s-%s\n' "$len" "$n" "${START[$i]}" "$end"
done | sort -k1,1nr | cut -d' ' -f2- | xargs -P "${JOBS:-3}" -L 1 bash -c \
  'npx remotion render "$B" "$ID" "$BASE-$0.mp4" --frames="$1" --props="$PROPS" --muted --codec=h264 --crf=16 --concurrency=3 --log=error > /dev/null'

total=0
for i in "${!START[@]}"; do
  f=$(printf '%s-%02d.mp4' "$BASE" $((i + 1)))
  k=$(ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of csv=p=0 "$f" | tr -dc 0-9)
  next=${START[$((i + 1))]:-}
  [ -z "$next" ] || [ "$k" = $((next - START[i])) ] || { echo "$f has $k frames, not $((next - START[i]))" >&2; exit 1; }
  total=$((total + k))
done
ls "$BASE"-[0-9][0-9].mp4 | paste -sd, - > "$BASE.parts"
echo "$total frames in ${#START[@]} parts, listed in $BASE.parts"
