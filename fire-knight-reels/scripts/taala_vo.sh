#!/usr/bin/env bash
# "Do baar" (the Protector at home) with the client's voiceover: voice track + cue sheet -> bed -> final mix.
#
# usage: scripts/taala_vo.sh    -> public/audio/taala-mix-vo.wav   (the composition's default audio)
#
# The voice is used exactly as recorded (no pause shortened, nothing cut): the sync script only adds a short
# lead, writes src/taala/timing.ts from the word times it holds, and the bed is then synthesised from that
# same sheet, so every effect sits on the picture event it belongs to.
#
# For a new take: replace public/audio/vo-taala.mp3, list its phrases again (they will not be the old ones),
# measure the words (scripts/vo_taala_words.py, then read every cue on scripts/vo_strip.py), update PHRASES
# and WORDS in scripts/vo_taala_sync.py (one cue per word: see its docstring), run this again, set VG until
# the mix reads -14 LUFS, and look at frame sheets of every scene before rendering.
set -euo pipefail
cd "$(dirname "$0")/.."
MIX=public/audio/taala-mix-vo.wav

python3 -I scripts/vo_taala_sync.py
python3 scripts/sound_taala.py public/audio/taala-raw.wav

REEL=$(grep -oP 'finish: \K[0-9.]+' src/taala/timing.ts)
VG=${VG:-4.9} # voice gain in dB: this take arrives at -18.5 LUFS

# bed 10 dB down and ducked by the voice; the voice padded to the reel length so the mix does not end with it.
# Limiter ceiling 0.84 (-1.5 dBFS): the AAC encode of the delivery file adds about 0.2 dB of overshoot.
ffmpeg -y -loglevel error -i public/audio/taala-raw.wav -i public/audio/vo-taala-sync.wav -filter_complex \
  "[0:a]volume=-10dB[bed];[1:a]highpass=f=70,volume=${VG}dB,aformat=channel_layouts=stereo,aresample=48000,apad=whole_dur=${REEL},asplit=2[vo][sc];[bed][sc]sidechaincompress=threshold=0.03:ratio=3:attack=10:release=300:makeup=1[duck];[duck][vo]amix=inputs=2:normalize=0:duration=first,volume=-0.3dB,alimiter=limit=0.84:attack=4:release=80:level=disabled,atrim=0:${REEL}[out]" \
  -map "[out]" -c:a pcm_s16le -ar 48000 "$MIX"

echo "$MIX  $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$MIX") s (reel ${REEL} s)"
ffmpeg -hide_banner -nostats -i "$MIX" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+I:|Peak:" | tail -2
