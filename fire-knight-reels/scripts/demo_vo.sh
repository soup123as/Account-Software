#!/usr/bin/env bash
# Comodo real-demo reel WITH a voiceover: word times -> cue sheet -> bed and clip sound -> the voiced mix.
#
# usage: scripts/demo_vo.sh    -> public/audio/demo-mix-vo.wav   (the composition's default audio)
#        VO=<recording> JSON=<its word times> VG=<dB> scripts/demo_vo.sh    for another voice
#
# The voice is the client's own take of 23 Dec 2026, public/audio/vo-demo.mp3, with its word times in
# src/demo/vo-demo.json (scripts/vo_demo_words.py measures them on the recording). The json's "lead" is the
# silence put before the recording here (the take starts on its first word); scripts/demo_vo_sync.py adds the
# same number to every cue. For a new take: replace the recording, measure it again from nothing, run this,
# set VG until the mix reads -14 LUFS, and look at frame sheets of every scene before rendering.
# The stand-in voice of the first voiced cut is kept: VO=public/audio/vo-demo-standin.wav
# JSON=src/demo/vo-demo-standin.json VG=3.5 scripts/demo_vo.sh rebuilds that cut's sheet and mix.
#
# Three layers:
#   voice  as recorded: the lead's silence before it, a 70 Hz high-pass and one gain (VG). Never stretched or cut.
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
VO=${VO:-public/audio/vo-demo.mp3}
JSON=${JSON:-src/demo/vo-demo.json}
RAW=public/audio/demo-raw.wav
MIX=public/audio/demo-mix-vo.wav
VG=${VG:-4.5} # voice gain in dB: the client's take reads -18.4 LUFS as recorded (the stand-in, written at -17.3 LUFS, took 3.5).
              # The voice is mono and goes to both channels 3 dB down, so at 4.5 its loudest syllables pass the limiter's
              # ceiling by about 3 dB: 0.1 s of the reel is held back by more than that, and the longest of it is the
              # lighter's flint and the discharge, not the voice.
CG=${CG:-9.6} # the clips' own sound, in dB against the raw stems: the gain they had in the 62 s preview without a voice
              # (scripts/demo_mix.sh masters the same timeline's mix without a voice at 9.3 dB; 10.7 dB on the stand-in's 72.5 s)

python3 -I scripts/demo_vo_sync.py "$JSON"
LEAD_MS=$(python3 -I -c 'import json, sys; print(int(round(float(json.load(open(sys.argv[1])).get("lead", 0)) * 1000)))' "$JSON")
python3 scripts/sound_demo.py "$RAW" --stems
REEL=$(grep -oP 'finish: \K[0-9.]+' src/demo/timing.ts)

# the three layers, then the mix of them. LAYERS=<dir> also writes each layer as it goes into the mix (voice.wav,
# bed.wav, clips.wav) for scripts/mix_balance.py: when nobody can listen, that is how the balance is read.
GRAPH="[2:a]adelay=${LEAD_MS}:all=1,highpass=f=70,volume=${VG}dB,aformat=channel_layouts=stereo,aresample=48000,apad=whole_dur=${REEL},asplit=2[vo][sc];[0:a]volume=-10dB[bed];[bed][sc]sidechaincompress=threshold=0.03:ratio=3:attack=10:release=300:makeup=1[duck];[1:a]volume=${CG}dB[clips]"
ffmpeg -y -loglevel error -i "${RAW%.wav}-bed.wav" -i "${RAW%.wav}-clips.wav" -i "$VO" -filter_complex \
  "${GRAPH};[duck][clips][vo]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.74:attack=4:release=80:level=disabled,atrim=0:${REEL}[out]" \
  -map "[out]" -c:a pcm_s16le -ar 48000 "$MIX"
if [ -n "${LAYERS:-}" ]; then
  mkdir -p "$LAYERS"
  ffmpeg -y -loglevel error -i "${RAW%.wav}-bed.wav" -i "${RAW%.wav}-clips.wav" -i "$VO" -filter_complex \
    "${GRAPH};[vo]atrim=0:${REEL}[v];[duck]atrim=0:${REEL}[d];[clips]atrim=0:${REEL}[c]" \
    -map "[v]" -c:a pcm_f32le "$LAYERS/voice.wav" -map "[d]" -c:a pcm_f32le "$LAYERS/bed.wav" -map "[c]" -c:a pcm_f32le "$LAYERS/clips.wav"
  echo "layers in $LAYERS: voice.wav bed.wav clips.wav"
fi
rm -f "$RAW" "${RAW%.wav}-bed.wav" "${RAW%.wav}-clips.wav"

echo "$MIX  $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$MIX") s (reel ${REEL} s)"
ffmpeg -hide_banner -nostats -i "$MIX" -af ebur128=peak=true -f null - 2>&1 | tail -14 | grep -E "^\s+I:|Peak:" | tail -2
