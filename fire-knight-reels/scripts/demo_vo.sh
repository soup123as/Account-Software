#!/usr/bin/env bash
# Comodo real-demo reel WITH a voiceover: word times -> cue sheet -> bed and clip sound -> the voiced mix.
#
# usage: scripts/demo_vo.sh    -> public/audio/demo-mix-vo.wav   (the composition's default audio)
#
# The voice is public/audio/vo-demo.wav with its word times in src/demo/vo-demo.json. Today that is the
# stand-in made by scripts/vo_demo.py. For the client's own take: put the recording at the same path, write its
# word times into the same json (one entry per word, with the cue names of the stand-in's file), run this
# again, set VG until the mix reads -14 LUFS, and look at frame sheets of every scene before rendering.
#
# Three layers:
#   voice  as generated or recorded: a 70 Hz high-pass and one gain (VG). Never stretched or cut.
#   bed    the score and the drawn door's effects, 10 dB down and ducked by the voice (as scripts/taala_vo.sh).
#   clips  the client's clips' own sound, at the level it had in the 62 s preview without a voice (CG = that
#          mix's mastering gain, 9.6 dB) and NOT ducked: the discharge starts under the word that names it ("responds",
#          "flame"), so a duck would take it away exactly where it has to be heard.
#
# The limiter's ceiling is 0.74, as in scripts/demo_mix.sh: the clips' short bursts overshoot it between
# samples. The delivered file's sound is encoded from this wav (MIX=public/audio/demo-mix-vo.wav
# scripts/demo_deliver.sh <raw render> <delivery file>); read the loudness and true peak it prints for the FILE.
set -euo pipefail
cd "$(dirname "$0")/.."
VO=public/audio/vo-demo.wav
RAW=public/audio/demo-raw.wav
MIX=public/audio/demo-mix-vo.wav
VG=${VG:-3.5} # voice gain in dB: the stand-in is written at -17.3 LUFS
CG=${CG:-9.6} # the clips' own sound, in dB against the raw stems: the gain they had in the 62 s preview without a voice
              # (scripts/demo_mix.sh now masters this longer timeline's mix without a voice at 10.7 dB)

python3 -I scripts/demo_vo_sync.py
python3 scripts/sound_demo.py "$RAW" --stems
REEL=$(grep -oP 'finish: \K[0-9.]+' src/demo/timing.ts)

ffmpeg -y -loglevel error -i "${RAW%.wav}-bed.wav" -i "${RAW%.wav}-clips.wav" -i "$VO" -filter_complex \
  "[2:a]highpass=f=70,volume=${VG}dB,aformat=channel_layouts=stereo,aresample=48000,apad=whole_dur=${REEL},asplit=2[vo][sc];[0:a]volume=-10dB[bed];[bed][sc]sidechaincompress=threshold=0.03:ratio=3:attack=10:release=300:makeup=1[duck];[1:a]volume=${CG}dB[clips];[duck][clips][vo]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.74:attack=4:release=80:level=disabled,atrim=0:${REEL}[out]" \
  -map "[out]" -c:a pcm_s16le -ar 48000 "$MIX"
rm -f "$RAW" "${RAW%.wav}-bed.wav" "${RAW%.wav}-clips.wav"

echo "$MIX  $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$MIX") s (reel ${REEL} s)"
ffmpeg -hide_banner -nostats -i "$MIX" -af ebur128=peak=true -f null - 2>&1 | tail -14 | grep -E "^\s+I:|Peak:" | tail -2
