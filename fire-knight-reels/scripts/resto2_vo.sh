#!/usr/bin/env bash
# Restaurant Owners 2 with the client's voiceover: tight voice track + cue sheet -> bed -> final mix.
#
# usage: scripts/resto2_vo.sh       natural voice speed, pauses at 60% (about 49.4 s)
#                                   -> public/audio/resto2-mix-vo.wav   (the composition's default audio)
#        scripts/resto2_vo.sh 40    the 40-second cut: pauses at 30%, then tempo up with the pitch kept
#                                   -> public/audio/resto2-mix-vo40.wav (render with --props audio=audio/resto2-mix-vo40.wav)
#
# Every run rewrites src/resto2/timing.ts, so render straight after it. Run it without arguments again
# before committing: the committed cue sheet is the natural-speed one.
#
# MUTE: phrase numbers to silence in the voice track (they keep their time), for a line the picture no
# longer matches, e.g. "22-28,32". Empty for the current take, which was recorded from the Sentinel script
# (the first take named the Protector, and its product lines were silenced until this one arrived).
# For a new take: replace public/audio/vo-resto2.mp3, then update PHRASES and WORDS in
# scripts/vo_resto2_sync.py (one cue per word: see its docstring).
set -euo pipefail
cd "$(dirname "$0")/.."
MUTE=""

if [ "${1:-}" = "40" ]; then
  python3 scripts/vo_resto2_sync.py --gscale 0.3 --total 40 --hold 1.8 ${MUTE:+--mute "$MUTE"}
  MIX=public/audio/resto2-mix-vo40.wav
else
  python3 scripts/vo_resto2_sync.py --gscale 0.6 ${MUTE:+--mute "$MUTE"}
  MIX=public/audio/resto2-mix-vo.wav
fi
python3 scripts/sound_resto2.py public/audio/resto2-raw.wav

REEL=$(grep -oP 'finish: \K[0-9.]+' src/resto2/timing.ts)
VG=5.3 # voice gain in dB: the recording arrives at -18.9 LUFS

# bed 10 dB down and ducked by the voice; the voice padded to the reel length so the mix does not end with it
ffmpeg -y -loglevel error -i public/audio/resto2-raw.wav -i public/audio/vo-resto2-sync.wav -filter_complex \
  "[0:a]volume=-10dB[bed];[1:a]highpass=f=70,volume=${VG}dB,aformat=channel_layouts=stereo,aresample=48000,apad=whole_dur=${REEL},asplit=2[vo][sc];[bed][sc]sidechaincompress=threshold=0.03:ratio=3:attack=10:release=300:makeup=1[duck];[duck][vo]amix=inputs=2:normalize=0:duration=first,volume=-0.3dB,alimiter=limit=0.86:attack=4:release=80:level=disabled,atrim=0:${REEL}[out]" \
  -map "[out]" -c:a pcm_s16le -ar 48000 "$MIX"

echo "$MIX  $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$MIX") s (reel ${REEL} s)"
ffmpeg -hide_banner -nostats -i "$MIX" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+I:|Peak:" | tail -2
