#!/usr/bin/env bash
# Christmas reel ("Har Santa laal kapdon mein nahi aata", the Sentinel) WITHOUT a voice: the bed and the
# effects, mastered.
#
# usage: scripts/santa_mix.sh    -> public/audio/santa-mix.wav   (the composition's default audio)
#
# It follows whatever cue sheet src/santa-driver/timing.ts holds (now the estimate of scripts/santa_estimate.py).
# G is the mastering gain: set it until the mix reads -14 LUFS, and measure it again whenever an effect or the
# timeline changes (scripts/sound_santa.py scales the raw mix to its largest sample).
set -euo pipefail
cd "$(dirname "$0")/.."
RAW=public/audio/santa-raw.wav
MIX=public/audio/santa-mix.wav
G=${G:-9.1}

python3 scripts/sound_santa.py "$RAW"
ffmpeg -y -loglevel error -i "$RAW" -af "volume=${G}dB,alimiter=limit=0.74:attack=4:release=80:level=disabled" -c:a pcm_s16le -ar 48000 "$MIX"
rm -f "$RAW"

echo "$MIX  $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$MIX") s"
ffmpeg -hide_banner -nostats -i "$MIX" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+I:|Peak:" | tail -2
