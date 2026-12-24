#!/usr/bin/env bash
# Comodo real-demo reel: the delivery file from the raw render.
#
# usage: scripts/demo_deliver.sh [raw render] [delivery file]
#   defaults: out/comodo-demo-vo-raw.mp4 -> out/TheFireKnight_Comodo_RealDemo_StoreRoom_VO_draft_70s.mp4
#   (the raw render: npx remotion render ComodoDemo out/comodo-demo-vo-raw.mp4 --codec=h264 --crf=16 --audio-bitrate=192k)
#   MIX=<wav> picks the sound: public/audio/demo-mix-vo.wav (voiced, the default) or public/audio/demo-mix.wav
#   (the same timeline without the voice).
#   The raw render may be several files joined by commas (scripts/render_parts.sh): they follow each other.
#
# Picture: the render is full range; the delivery is tv range with BT.709 tags and faststart.
#
# Sound: encoded HERE from the mix wav, not copied from the render. The renderer's own AAC encode put the
# real discharge burst of the indoor take 1.0 dB over the mix (a true peak of -0.7 dB from a mix at -1.7 dB,
# over the -1 dB limit); ffmpeg's encode of the same wav reads -1.5 dB. It is the same mix either way
# (0 ms apart, correlation 1.000), and a change to the mix then needs no new render.
#
# The last lines print what has to be read before the file goes out: the format, and the loudness and true
# peak of the FILE (-14 LUFS, true peak under -1 dB). Then run scripts/vo_verify.py on it.
set -euo pipefail
cd "$(dirname "$0")/.."
RAW=${1:-out/comodo-demo-vo-raw.mp4}
OUT=${2:-out/TheFireKnight_Comodo_RealDemo_StoreRoom_VO_draft_70s.mp4}
MIX=${MIX:-public/audio/demo-mix-vo.wav}

IFS=, read -ra PARTS <<< "$RAW"
IN=(); G=""
for i in "${!PARTS[@]}"; do IN+=(-i "${PARTS[$i]}"); G+="[$i:v]"; done

ffmpeg -y -v error "${IN[@]}" -i "$MIX" \
  -filter_complex "${G}concat=n=${#PARTS[@]}:v=1:a=0,scale=in_range=pc:out_range=tv,format=yuv420p[v]" -map "[v]" -map "${#PARTS[@]}:a" \
  -c:v libx264 -preset slow -crf 15 -profile:v high \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  -c:a aac -b:a 192k -movflags +faststart "$OUT"

echo "$OUT"
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,pix_fmt,color_range,color_space,nb_frames,duration -of compact=p=0:nk=0 "$OUT"
ffprobe -v error -select_streams a:0 -show_entries stream=codec_name,sample_rate,channels,bit_rate,duration -of compact=p=0:nk=0 "$OUT"
ffmpeg -hide_banner -nostats -i "$OUT" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+I:|Peak:" | tail -2
