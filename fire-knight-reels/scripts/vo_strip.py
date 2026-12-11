"""Read word starts on the sound itself: a 10 ms "strip" of the recording round every cue.

usage: python3 -I scripts/vo_strip.py <audio> <table.txt | sync.py> [first phrase [last phrase]]
       python3 -I scripts/vo_strip.py <audio> --probe <t0> <t1> [step]

A character model (scripts/vo_*_words.py) gets every word of a quick take to within about a tenth of a
second. That is three frames, and a caption that is three frames late is seen. This prints what the sound
is doing in the 100 ms either side of each cue, so the time can be set to where the word really starts.

STRIP (default). The second argument is any text holding cue lines of the form `"name": (phrase, seconds)`,
such as the WORDS block of a sync script. One line per cue, one cell per 10 ms from -100 to +100 ms:
    .  silence          ^  hiss or burst (the band above 3 kHz at or over the band under 1 kHz)
    =  voiced, full     -  voiced, weak
then the level as -dB, and `!` where the level jumps 8 dB or more in 10 ms.
Where a word starts (the cue goes on that cell):
    p t k b d g ch j    0.03 s before the burst (the `!` after a run of `.`)
    s sh z              where the hiss (`^`) starts
    f h (faint)         0.07 s before the voice comes in
    l r n m w y, vowels where the level dips, or (no dip) where the formants start to move: use --probe
Move a cue only when it is more than about 15 ms late or 70 ms early: a caption may lead its word a little
and must never trail it.

PROBE. Level, low and high band, and the first three formants (LPC) every `step` seconds from t0 to t1. For
words that run into their neighbours with no dip ("…ta hai", "yahi hai", "the Protector"): the new word
starts where F1 or F2 turns.
"""
import re
import subprocess
import sys

import numpy as np

SR = 16000


def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768


def bands(y):
    lv = 10 * np.log10(np.mean(y**2) + 1e-12)
    s = np.abs(np.fft.rfft(y * np.hanning(len(y)))) ** 2
    fq = np.fft.rfftfreq(len(y), 1 / SR)
    return lv, 10 * np.log10(s[fq < 1000].sum() + 1e-12), 10 * np.log10(s[fq > 3000].sum() + 1e-12)


def window(x, t, w):
    i, n = int(round(t * SR)), int(w * SR)
    y = x[max(0, i - n // 2) : i + n // 2]
    return np.pad(y, (0, n - len(y))) if len(y) < n else y


def formants(y, order=14):
    y = np.append(y[0], y[1:] - 0.97 * y[:-1]) * np.hamming(len(y))
    r = np.correlate(y, y, "full")[len(y) - 1 : len(y) + order]
    if r[0] <= 1e-9:
        return []
    a = np.zeros(order + 1)
    a[0] = 1
    e = r[0]
    for i in range(1, order + 1):
        k = -(r[i] + np.dot(a[1:i], r[i - 1 : 0 : -1])) / e
        a[1 : i + 1] += k * np.append(a[i - 1 : 0 : -1], 1.0)
        e *= 1 - k * k
    f = sorted((np.angle(z) * SR / (2 * np.pi), -SR / np.pi * np.log(abs(z))) for z in np.roots(a) if z.imag > 0.01)
    return [int(fr) for fr, bw in f if 150 < fr < 3800 and bw < 500][:3]


x = load(sys.argv[1])
if sys.argv[2] == "--probe":
    t0, t1 = float(sys.argv[3]), float(sys.argv[4])
    step = float(sys.argv[5]) if len(sys.argv) > 5 else 0.01
    t = t0
    while t <= t1 + 1e-9:
        y = window(x, t, 0.025)
        lv, lo, hi = bands(y)
        print("%6.3f  %6.1f dB   low %6.1f  high %6.1f   F %s" % (t, lv, lo, hi, formants(y)))
        t += step
    sys.exit(0)

cues = re.findall(r'^\s+"(\w+)":\s*\((\d+),\s*([\d.]+)\)', open(sys.argv[2]).read(), re.M)
first = int(sys.argv[3]) if len(sys.argv) > 3 else 1
last = int(sys.argv[4]) if len(sys.argv) > 4 else 999


def cell(t):
    lv, lo, hi = bands(window(x, t, 0.020))
    before = bands(window(x, t - 0.01, 0.020))[0]
    c = "." if lv < -45 else "^" if hi > lo - 3 else "=" if lo >= 22 else "-"
    return "%s%02d%s" % (c, min(99, max(0, int(round(-lv)))), "!" if lv - before >= 8 else " ")


print("%-22s %s|%s" % ("cue  (ms from cue)", "".join("%-4d" % k for k in range(-100, 0, 10)), "".join("%-4d" % k for k in range(0, 101, 10))))
for name, ph, t in cues:
    if not first <= int(ph) <= last:
        continue
    t = float(t)
    print("%2s %-11s %7.3f %s|%s" % (ph, name, t, "".join(cell(t + k / 100) for k in range(-10, 0)), "".join(cell(t + k / 100) for k in range(0, 11))))
