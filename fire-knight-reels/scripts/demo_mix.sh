#!/usr/bin/env bash
# Comodo real-demo reel WITHOUT a voice: bed + effects + the clips' own sound -> the mix.
#
# usage: scripts/demo_mix.sh    -> public/audio/demo-mix.wav   (the composition's default audio)
#
# It follows whatever cue sheet src/demo/timing.ts holds: the estimate at speaking pace
# (scripts/demo_estimate.py, the 62 s preview of 21 Dec 2026) or a voice's word times
# (scripts/demo_vo_sync.py). The voiced mix is scripts/demo_vo.sh; this one is the same timeline with the
# voice left out (pass it to the reel with --props '{"audio":"audio/demo-mix.wav"}' or MIX= in
# scripts/demo_deliver.sh).
#
# G is the mastering gain: set it until the mix reads -14 LUFS, and measure it again whenever the effects
# change (9.6 dB for the 62 s store-room preview, 10.7 dB on the 72.5 s voiced timeline). The limiter's ceiling is low (0.74) because the short effects
# overshoot it by about 1 dB between samples; the wav's true peak then reads -1.7 dBFS. The delivered file's
# sound is encoded from this wav by scripts/demo_deliver.sh (true peak -1.5 dBFS after the AAC encode).
set -euo pipefail
cd "$(dirname "$0")/.."
RAW=public/audio/demo-raw.wav
MIX=public/audio/demo-mix.wav
G=${G:-10.7}

python3 scripts/sound_demo.py "$RAW"
ffmpeg -y -loglevel error -i "$RAW" -af "volume=${G}dB,alimiter=limit=0.74:attack=4:release=80:level=disabled" -c:a pcm_s16le -ar 48000 "$MIX"
rm -f "$RAW"

echo "$MIX  $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$MIX") s"
ffmpeg -hide_banner -nostats -i "$MIX" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+I:|Peak:" | tail -2
