"""Word times of the client's take for the New Year reel (The Ranger): src/ranger/vo-ranger.json.

  python3 scripts/ghar_vo_list.py public/audio/vo-ranger.mp3 <the unpacked model folder> <list.json>
  python3 scripts/ranger_vo_words.py <list.json>            writes src/ranger/vo-ranger.json
  python3 scripts/ranger_estimate.py --voice src/ranger/vo-ranger.json     writes src/ranger/timing.ts

The same method as scripts/ghar_vo_words.py (its docstring explains MAP). The take is the client's of
31 Dec 2026, the second one (ElevenLabs, 61.81 s, 27 phrases; the first was 62.54 s in 26 phrases and MAP
was written again from nothing); it says src/ranger/VO_ELEVENLABS.txt word for word. Floats
in MAP are times set by hand where the model wrote two words as one; they are good to about 0.1 s.
"""
import json
import os
import sys

BACK = 0.03  # a character's spike sits about this long after its sound begins
LEAD = 0.2  # silence the mix puts before the recording (scripts/ghar_vo.sh)
I = None  # identity: script word k is model word k
MAP = [
    [0, 0.28, 1, 2, 3, 4, 5, 6, 7, 8, 9],  # "New Year" as one word
    I,
    I,
    [0, 2],  # "31st" is two model words
    [0, 1, 2, 8.92, 3],  # "ja chuke"
    I,
    I,
    [0, 2, 3, 4, 5],  # Overheating = two model words
    I,
    [0, 2, 3, 4, 5],  # machinery = two model words
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],  # hongi = two model words
    I,
    I,
    I,
    I,
    I,
    [0, 33.93, 34.04],  # "ki" was written into "Employees"
    [0, 1, 2],  # EMI = two model words
    I,
    [0, 1, 2, 3, 4, 40.1],  # "comes in"
    I,
    [0, 1, 2, 3, 4, 5, 6],  # backup = two model words
    I,
    I,
    I,
    I,
    [0, 1, 2, 3, 4, 5, 6, 7, 61.34],  # "Fire Knight"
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
assert len(times) == 171, len(times)
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src", "ranger", "vo-ranger.json")
json.dump({"voice": "the client's take, public/audio/vo-ranger.mp3, as recorded", "lead": LEAD, "end": ph[-1]["b"], "words": times, "pauses": pauses}, open(out, "w"), indent=0)
print("wrote", os.path.normpath(out), len(times), "words,", len(pauses), "pauses, voice ends at", ph[-1]["b"])
