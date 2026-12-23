"""How far the voice sits above the music and the clips' own sound: the balance, read as numbers.

usage: LAYERS=/tmp/layers scripts/demo_vo.sh                       (writes voice.wav, bed.wav, clips.wav as mixed)
       python3 scripts/mix_balance.py /tmp/layers src/demo/timing.ts [from-to ...]
   eg: python3 scripts/mix_balance.py /tmp/layers src/demo/timing.ts 48.2-48.8 53.8-55.2

Nobody listens to a reel in a cloud session, so this is what can be said about the balance (23 Dec 2026, the
Comodo real-demo reel with the client's take; skill section 7b, item 11):

  * per scene, over the tenths of a second in which the voice speaks: the middle value, the tenth-lowest
    value and the lowest of "voice minus everything else", in dB. A drawn scene with only the bed under the
    voice read 17 to 32 dB; a footage shot with its own sound, which is not ducked, 12 to 15 dB.
  * for each from-to range given (seconds): the same in 20 ms steps, with the frame number, so that a loud
    clip event (a discharge, a flint) can be set against the word cues. The tenth-of-a-second figures mislead
    there: they average a stop's silence and a weak consonant into "the voice is 10 dB under".

It reads levels. It cannot say whether a covered syllable is heard as impact or as a fault: name the place
to the client and let their ear decide.
"""
import re
import sys

import numpy as np
import soundfile as sf

if len(sys.argv) < 3:
    sys.exit(__doc__)
D, TIMING = sys.argv[1], sys.argv[2]
v, sr = sf.read(f"{D}/voice.wav")
b, _ = sf.read(f"{D}/bed.wav")
c, _ = sf.read(f"{D}/clips.wav")
n = min(len(v), len(b), len(c))
v, b, c = v[:n], b[:n], c[:n]

cuts = re.search(r"const CUTS = \{(.*?)\}", open(TIMING).read(), re.S)
if not cuts:
    sys.exit("no CUTS block in " + TIMING)
SC = [(k, float(x)) for k, x in re.findall(r"(\w+):\s*([0-9.]+)", cuts.group(1))]


def level(x, i, w):
    s = x[i * w : (i + 1) * w]
    return 20 * np.log10(np.sqrt((s**2).mean()) + 1e-9)


W = sr // 10
N = n // W
rv = np.array([level(v, i, W) for i in range(N)])
rb = np.array([level(b, i, W) for i in range(N)])
rc = np.array([level(c, i, W) for i in range(N)])
ro = np.array([level(b + c, i, W) for i in range(N)])
speak = rv > -32
print("voice while speaking: middle value %.1f dBFS; it speaks in %d of %d tenths of a second" % (np.median(rv[speak]), speak.sum(), N))
print("scene      seconds   | voice over the rest: middle, tenth-lowest, lowest | bed under the voice | clips under the voice | bed in the gaps")
for (name, a), (_, e) in zip(SC, SC[1:]):
    i0, i1 = int(a * 10), min(N, int(e * 10))
    s = speak[i0:i1]
    if not s.any():
        print("%-8s %5.1f-%5.1f | no voice; bed %.1f dBFS" % (name, a, e, np.median(rb[i0:i1])))
        continue
    d = (rv - ro)[i0:i1][s]
    g = ~s
    print(
        "%-8s %5.1f-%5.1f | %5.1f %5.1f %5.1f dB | %6.1f dBFS | %s | %s"
        % (
            name, a, e, np.median(d), np.percentile(d, 10), d.min(), np.median(rb[i0:i1][s]),
            ("%6.1f dBFS" % np.median(rc[i0:i1][s])) if np.median(rc[i0:i1][s]) > -120 else "   none    ",
            ("%.1f dBFS" % np.median(rb[i0:i1][g])) if g.any() else "-",
        )
    )
d = (rv - ro)[speak]
print("whole reel: middle %.1f dB, tenth-lowest %.1f dB; under 6 dB for %.1f s, under 0 dB for %.1f s" % (np.median(d), np.percentile(d, 10), (d < 6).sum() / 10, (d < 0).sum() / 10))

w = sr // 50
for rng in sys.argv[3:]:
    t0, t1 = (float(x) for x in rng.split("-"))
    print("%.2f to %.2f s, in 20 ms steps:" % (t0, t1))
    for i in range(int(round(t0 * 50)), int(round(t1 * 50))):
        a, k, m = level(v, i, w), level(c, i, w), level(b, i, w)
        print("  %6.2f s (frame %4d)  voice %6.1f  clips %6.1f  bed %6.1f   voice over clips %+6.1f  %s" % (i / 50, int(i / 50 * 30 + 1e-6), a, k, m, a - k, "#" * max(0, int((a - k + 12) / 2))))
