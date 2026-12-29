"""Word times of the client's take for the home reel ("kya lekar bhagoge", the Protector): src/ghar/vo-ghar.json.

  python3 scripts/ghar_vo_list.py public/audio/vo-ghar.mp3 <the unpacked model folder> <list.json>
  python3 scripts/ghar_vo_words.py <list.json>            writes src/ghar/vo-ghar.json
  python3 scripts/ghar_estimate.py --voice src/ghar/vo-ghar.json     writes src/ghar/timing.ts

ghar_vo_list.py cuts the recording at its pauses and has the sherpa-onnx Omnilingual CTC model
(sherpa-onnx-omnilingual-asr-1600-languages-300M-ctc-int8-2025-11-12) write each phrase one character at a
time with a timestamp. Here each of the script's 187 words gets the time of a model word: MAP lists, per
phrase, which model word each script word is (the model splits some words and joins others), or a time set
by hand where two words came out as one. The first word of a phrase takes the phrase's own start (where the
level rises out of the pause), which is more exact than the model's first character.

The take (29 Dec 2026, ElevenLabs, 65.02 s, 23 phrases) says the script of src/ghar/VO_ELEVENLABS.txt word
for word. The model's times are a first placement, good to about a tenth of a second; captions lead their
word by one to three frames. A new take has its own phrases: run the list again and write MAP again.
"""
import json
import os
import sys

BACK = 0.03  # a character's spike sits about this long after its sound begins
LEAD = 0.2  # silence the mix puts before the recording (scripts/ghar_vo.sh)
I = None  # identity: script word k is model word k
MAP = [
    list(range(11)),  # ... bhagoge (the model writes it as two words)
    I,
    I,
    [0, 1, 2, 3, 5, 8, 9, 10, 11, 12],  # jiski = two model words, EMI = three
    [0, 8.87, 1, 2, 3, 4, 5, 6, 7, 8],  # "Mummy ko" came out as one word
    I,
    [0, 13.74, 1],  # "Lekin ek" as one word
    I,
    [0, 1, 2, 3, 4, 6, 7, 8, 9, 10, 11],  # kitni = two model words
    [0, 1, 2, 4, 5, 6, 7, 8],  # ek-ek
    I,
    I,
    I,
    [0, 1, 2, 3, 4, 30.19, 5, 6, 7, 8, 9, 11, 12, 13],  # "aag ka" as one word; kya-kya is one script word
    I,
    I,
    I,
    I,
    I,
    [0, 1, 2, 4, 5, 7, 8, 9],  # aapka, safely: two model words each
    I,
    [0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22],  # EMI twice
    I,
]
ph = json.load(open(sys.argv[1]))
assert len(ph) == len(MAP), (len(ph), len(MAP))
times, pauses = [], []
for n, (p, m) in enumerate(zip(ph, MAP)):
    ws = p["words"]
    m = list(range(len(ws))) if m is None else m
    for k, i in enumerate(m):
        t = float(i) if isinstance(i, float) else ws[i][1] - BACK
        if k == 0:
            t = p["a"]
        assert not times or t > times[-1], (n, k, t, times[-1])
        assert p["a"] - 0.05 <= t <= p["b"], (n, k, t)
        times.append(round(t, 3))
    if n + 1 < len(ph):
        pauses.append([p["b"], ph[n + 1]["a"]])
assert len(times) == 187, len(times)
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src", "ghar", "vo-ghar.json")
json.dump({"voice": "the client's take, public/audio/vo-ghar.mp3, as recorded", "lead": LEAD, "end": ph[-1]["b"], "words": times, "pauses": pauses}, open(out, "w"), indent=0)
print("wrote", os.path.normpath(out), len(times), "words,", len(pauses), "pauses, voice ends at", ph[-1]["b"])
