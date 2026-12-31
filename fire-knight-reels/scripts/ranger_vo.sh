#!/usr/bin/env bash
# New Year reel (The Ranger) WITH the client's voiceover:
# word times -> cue sheet -> bed and effects on the new times -> the voiced mix.
#
# usage: scripts/ranger_vo.sh    -> public/audio/ranger-mix-vo.wav   (then make it the default in RangerNewYear.tsx)
#        VO=<recording> JSON=<its word times> VG=<dB> scripts/ranger_vo.sh    for another voice
#
# scripts/ranger_vo_words.py measures the word times on the recording and writes the json. Its "lead" is the
# silence put before the recording here; scripts/ranger_estimate.py adds the same number to every cue.
# The voice goes in as recorded: a 70 Hz high-pass and one gain (VG), never stretched or cut. The bed and its
# effects sit 10 dB down and duck under it (the graph of scripts/demo_vo.sh). Set VG until the mix reads
# -14 LUFS, and read the loudness and true peak of the DELIVERED file as well.
set -euo pipefail
cd "$(dirname "$0")/.."
VO=${VO:-public/audio/vo-ranger.mp3}
JSON=${JSON:-src/ranger/vo-ranger.json}
OUT=${OUT:-public/audio/ranger-mix-vo.wav}
RAW=public/audio/ranger-raw.wav
VG=${VG:-5.0}

python3 -I scripts/ranger_estimate.py --voice "$JSON"
LEAD_MS=$(python3 -I -c 'import json, sys; print(int(round(float(json.load(open(sys.argv[1])).get("lead", 0)) * 1000)))' "$JSON")
python3 scripts/sound_ranger.py "$RAW"
REEL=$(grep -oP 'finish: \K[0-9.]+' src/ranger/timing.ts)
ffmpeg -y -loglevel error -i "$RAW" -i "$VO" -filter_complex \
  "[1:a]adelay=${LEAD_MS}:all=1,highpass=f=70,volume=${VG}dB,aformat=channel_layouts=stereo,aresample=48000,apad=whole_dur=${REEL},asplit=2[vo][sc];[0:a]volume=-10dB[bed];[bed][sc]sidechaincompress=threshold=0.03:ratio=3:attack=10:release=300:makeup=1[duck];[duck][vo]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.74:attack=4:release=80:level=disabled,atrim=0:${REEL}[out]" \
  -map "[out]" -c:a pcm_s16le -ar 48000 "$OUT"
rm -f "$RAW"

echo "$OUT  $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT") s (reel ${REEL} s)"
ffmpeg -hide_banner -nostats -i "$OUT" -af ebur128=peak=true -f null - 2>&1 | tail -14 | grep -E "^\s+I:|Peak:" | tail -2
