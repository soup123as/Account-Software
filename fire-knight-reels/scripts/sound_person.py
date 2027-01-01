"""Score and effects of the introduction reel (src/person/PersonIntro.tsx), cued from its scene lengths.
usage: python3 scripts/sound_person.py public/audio/person-mix.wav     (mastered to -14 LUFS with ffmpeg)"""
import re, subprocess, sys, os, wave
import numpy as np
SR = 48000; here = os.path.dirname(os.path.abspath(__file__))
src = open(here + "/../src/person/PersonIntro.tsx").read()
PI = {k: int(v) for k, v in re.findall(r"(\w+): (\d+)", re.search(r"export const PI = \{(.*?)\}", src).group(1))}
at, x = {}, 0
for k, v in PI.items(): at[k] = x / 30; x += v
DUR = x / 30; N = round(SR * DUR); rng = np.random.default_rng(7); L, R = np.zeros(N), np.zeros(N)
c = lambda k, f=0: at[k] + f / 30
T = lambda d: np.arange(int(d * SR)) / SR
norm = lambda a: a / (np.abs(a).max() or 1)
def band(a, lo, hi):
    X = np.fft.rfft(a); f = np.fft.rfftfreq(len(a), 1 / SR); return np.fft.irfft(X / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4), len(a))
def put(a, t, g, pan=0.0):
    i = int(t * SR); a = a[: max(0, N - i)]; L[i:i + len(a)] += a * g * np.sqrt(1 - pan); R[i:i + len(a)] += a * g * np.sqrt(1 + pan)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def pad(ms, d, cut=1500):
    t = T(d + 1.2); e = np.clip(np.minimum(t / .9, (d + 1.2 - t) / 1.2), 0, 1) ** 1.3
    for j, m in enumerate(ms):
        for s in (-1, 1):
            f = hz(m) * (1 + s * .0022); a = sum(np.sin(2 * np.pi * f * k * t + rng.random() * 6) / k ** 1.5 for k in range(1, 9)); yield band(a, 60, cut) * e, s * .5
def piano(m, d=2.6):
    t = T(d); f = hz(m); return norm(sum(np.sin(2 * np.pi * f * k * (1 + .0004 * k * k) * t) * np.exp(-t * (1.1 + .8 * k)) / k ** 1.2 for k in range(1, 8)) * np.clip(t / .006, 0, 1))
def boom(d=2.4): t = T(d); return norm(np.sin(2 * np.pi * np.cumsum(34 + 42 * np.exp(-t * 9)) / SR) * np.exp(-t * 2) + .35 * norm(band(rng.standard_normal(len(t)), 30, 260)) * np.exp(-t * 5))
def whoosh(d=.7, pk=.6): t = T(d); e = np.where(t < d * pk, (t / (d * pk)) ** 2.2, np.exp(-(t - d * pk) * 9)); return norm(band(rng.standard_normal(len(t)), 350, 5200) * e)
def rise(d): t = T(d); return norm(band(rng.standard_normal(len(t)), 500, 7000) * (t / d) ** 2.6 + .5 * np.sin(2 * np.pi * np.cumsum(110 + 220 * (t / d) ** 2) / SR) * (t / d) ** 2)
def fire(d):
    t = T(d); a = norm(band(rng.standard_normal(len(t)), 60, 700)) * .5; n = np.zeros(len(t))
    for i in rng.integers(0, len(t) - 500, int(d * 26)): n[i:i + 500] += rng.standard_normal(500) * np.exp(-np.arange(500) / 70) * rng.uniform(.1, 1)
    return (a + norm(band(n, 900, 9000))) * np.clip(np.minimum((t + .05) / .2, (d - t) / .6), 0, 1)
# harmony: D minor in the dark, D major from the reveal on
CH = [(c("force"), (38, 50, 57, 65)), (c("person"), (34, 46, 53, 62)), (c("reveal", 20), (38, 50, 57, 66)), (c("vision"), (43, 55, 59, 66)), (c("vision", 93), (35, 47, 54, 62)), (c("journey"), (43, 55, 62, 66)), (c("journey", 93), (45, 52, 57, 64)), (c("close"), (43, 55, 59, 66)), (c("close", 48), (45, 57, 61, 64)), (c("end"), (38, 50, 57, 66))]
for i, (t0, ms) in enumerate(CH):
    d = (CH[i + 1][0] if i + 1 < len(CH) else DUR - .9) - t0
    for a, p in pad(ms, d, 900 if t0 < c("reveal") else 2000): put(a, t0, .05, p)
# a steady pulse once the face is there
t0 = c("reveal", 20); k = 0
while t0 < c("end", 30):
    ms = [m for s, m in CH if s <= t0 + .01][-1]; put(piano(ms[(1, 2, 3, 2)[k % 4]] + 12, 1.4), t0, .085 if k % 4 else .12, .35 * (-1) ** k)
    if k % 4 == 0 and t0 > c("vision"): put(boom(.7), t0, .16)
    t0 += .4; k += 1
put(fire(c("person") + .4), 0, .30); put(boom(), .02, .5); put(fire(3.0), c("person"), .07)
put(rise(2.5), c("reveal", 6) - 2.5, .24); put(whoosh(1.0, .45), c("reveal", 2), .34, -.2); put(boom(3), c("reveal", 33), .7)
for m, d in ((74, 0), (78, .12), (81, .24)): put(piano(m, 3), c("reveal", 36) + d, .2, .2)
put(whoosh(.5), c("vision") - .25, .2)
for i, f in enumerate((74, 94, 114)): put(whoosh(.42, .5), c("vision", f) - .1, .2, (-.3, 0, .3)[i]); put(piano((78, 81, 86)[i]), c("vision", f + 4), .2, (-.3, 0, .3)[i])
put(whoosh(.6), c("journey") - .3, .2); put(boom(1.4), c("journey", 18), .32); put(whoosh(.9, .5), c("journey", 40), .12); put(boom(1.4), c("journey", 146), .36)
put(rise(1.5), c("close", 42) - 1.5, .13); put(boom(2), c("close", 42), .45)
put(whoosh(.6), c("end") - .2, .18); put(boom(3), c("end", 14), .6)
for m, d in ((74, 0), (78, .14), (81, .28), (86, .42)): put(piano(m, 3.2), c("end", 44) + d, .18, d - .2)
X = np.stack([L, R], 1); n = int(.7 * SR); X[-n:] *= np.linspace(1, 0, n)[:, None] ** 1.5; X /= np.abs(X).max() / .8
out = sys.argv[1]; raw = out.replace(".wav", "-raw.wav")
with wave.open(raw, "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((X * 32767).astype("<i2").tobytes())
def lufs(f): r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", f, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr; return float(re.findall(r"I:\s+(-?[\d.]+)", r)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+)", r)[-1])
g = -14 - lufs(raw)[0]
for _ in range(4):
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", raw, "-af", f"volume={g}dB,alimiter=limit=0.74:attack=4:release=80:level=disabled", "-c:a", "pcm_s16le", "-ar", str(SR), out], check=True); i, pk = lufs(out); g += -14 - i
os.remove(raw); print(f"{out} {DUR:.2f}s {i} LUFS peak {pk} dB")
