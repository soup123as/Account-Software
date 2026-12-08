#!/usr/bin/env bash
# Corporate owners (the Sentinel) with the client's voiceover: voice track + cue sheet -> bed -> final mix.
#
# usage: scripts/corp_vo.sh    -> public/audio/corp-mix-vo.wav   (the composition's default audio)
#
# The voice is used exactly as recorded (no pause shortened, nothing cut): the sync script only adds a short
# lead, writes src/corp/timing.ts from the word times it holds, and the bed is then synthesised from that
# same sheet, so every effect sits on the picture event it belongs to.
#
# MUTE: phrase numbers to silence in the voice track (they keep their time), for lines the picture no longer
# matches. Empty for the take in public/audio/vo-corp.mp3 (the second one, 8 Dec 2026), which says the
# Sentinel lines the picture shows. It was needed once: the first take named the Comodo, the client moved
# the reel to the Sentinel, and the three Comodo lines were silent for one cut until this take arrived.
# For a new take: replace public/audio/vo-corp.mp3, list its phrases again (they will not be the old ones),
# measure the words with scripts/vo_corp_words.py, update PHRASES and WORDS in scripts/vo_corp_sync.py
# (one cue per word: see its docstring) and run this again before rendering.
set -euo pipefail
cd "$(dirname "$0")/.."
MIX=public/audio/corp-mix-vo.wav
MUTE=""

python3 scripts/vo_corp_sync.py ${MUTE:+--mute "$MUTE"}
python3 scripts/sound_corp.py public/audio/corp-raw.wav

REEL=$(grep -oP 'finish: \K[0-9.]+' src/corp/timing.ts)
VG=${VG:-5.3} # voice gain in dB: this take arrives at -18.9 LUFS (the first one was -18.3, gain 4.7)

# bed 10 dB down and ducked by the voice; the voice padded to the reel length so the mix does not end with it.
# Limiter ceiling 0.84 (-1.5 dBFS): the AAC encode of the delivery file adds about 0.2 dB of overshoot, and with
# the ceiling at 0.86 the encoded file measured exactly -1.0 dBTP. This keeps it under -1 with room to spare.
ffmpeg -y -loglevel error -i public/audio/corp-raw.wav -i public/audio/vo-corp-sync.wav -filter_complex \
  "[0:a]volume=-10dB[bed];[1:a]highpass=f=70,volume=${VG}dB,aformat=channel_layouts=stereo,aresample=48000,apad=whole_dur=${REEL},asplit=2[vo][sc];[bed][sc]sidechaincompress=threshold=0.03:ratio=3:attack=10:release=300:makeup=1[duck];[duck][vo]amix=inputs=2:normalize=0:duration=first,volume=-0.3dB,alimiter=limit=0.84:attack=4:release=80:level=disabled,atrim=0:${REEL}[out]" \
  -map "[out]" -c:a pcm_s16le -ar 48000 "$MIX"

echo "$MIX  $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$MIX") s (reel ${REEL} s)"
ffmpeg -hide_banner -nostats -i "$MIX" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+I:|Peak:" | tail -2
