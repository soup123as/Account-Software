"""Synthesise the score + SFX of the home reel "Agar ghar mein aag lagi, toh sabse pehle kya lekar bhagoge?"
(the Protector), cued from src/ranger/timing.ts.

usage: python3 scripts/sound_ranger.py public/audio/ghar-raw.wav      (scripts/ghar_mix.sh runs it and masters it)

The offsets are the ones src/ghar/scenes.tsx uses: when a picture event moves there, move it here. Every effect
sits on the frame of its picture event (the coin, the first flame, the lock, the banner, the shutter, the mist,
the button, the door); a hit under an Anton word goes 0.1 s before the word.
"""
import re
import sys

SFX_ONLY = "--sfx-only" in sys.argv  # no music: drop the pad, the drone and the music box
import wave
import numpy as np

SR = 48000
# ---- read the cue sheet straight from the Remotion timing file ----
_ts = open(__file__.replace("scripts/sound_ranger.py", "src/ranger/timing.ts")).read()
def _block(name):
    body = re.search(name + r" = \{(.*?)\} as const", _ts, re.S).group(1)
    return {k: float(v) for k, v in re.findall(r"(\w+): ([0-9.]+)", body)}
Q = _block("CUE")
CUT = _block("CUTS")
DUR = round(CUT["finish"] * 30) / 30.0
N = int(SR * DUR)
rng = np.random.default_rng(24)
L = np.zeros(N)
R = np.zeros(N)


def t_(d):
    return np.arange(int(d * SR)) / SR


def band(x, lo, hi):
    """Static FFT band-pass."""
    X = np.fft.rfft(x)
    fr = np.fft.rfftfreq(len(x), 1 / SR)
    m = ((fr >= lo) & (fr <= hi)).astype(float)
    # soft edges
    m = np.convolve(m, np.hanning(31) / np.hanning(31).sum(), mode="same")
    return np.fft.irfft(X * m, n=len(x))


def norm(x):
    p = np.max(np.abs(x)) or 1
    return x / p


def put(x, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N:
        return
    x = x[: N - i]
    gl = gain * np.sqrt((1 - pan) / 2) * np.sqrt(2)
    gr = gain * np.sqrt((1 + pan) / 2) * np.sqrt(2)
    L[i : i + len(x)] += x * gl
    R[i : i + len(x)] += x * gr


def env(n, a, d, curve=4.0):
    """attack seconds, exp decay seconds."""
    t = np.arange(n) / SR
    e = np.where(t < a, t / max(a, 1e-4), np.exp(-(t - a) / max(d, 1e-4) * curve / 4))
    return e


def adsr(n, a, r):
    t = np.arange(n) / SR
    d = n / SR
    return np.clip(np.minimum(t / max(a, 1e-4), (d - t) / max(r, 1e-4)), 0, 1)


# ---------------- instruments ----------------
def thud(f0=58, f1=36, d=0.55, click=0.25):
    t = t_(d)
    fr = f1 + (f0 - f1) * np.exp(-t * 18)
    ph = 2 * np.pi * np.cumsum(fr) / SR
    x = np.sin(ph) * np.exp(-t * 7)
    n = band(rng.standard_normal(len(t)), 200, 3000) * np.exp(-t * 80)
    return norm(x + click * norm(n))


def boom(d=2.6):
    t = t_(d)
    fr = 30 + 30 * np.exp(-t * 6)
    x = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 1.6)
    n = band(rng.standard_normal(len(t)), 20, 220) * np.exp(-t * 2.2)
    return norm(x + 0.6 * norm(n))


def whoosh(d=0.7, lo=300, hi=6000, peak=0.6):
    t = t_(d)
    n = rng.standard_normal(len(t))
    e = np.where(t < d * peak, (t / (d * peak)) ** 2, np.exp(-(t - d * peak) * 9))
    a = band(n, lo, lo * 3) * np.clip(1 - t / d * 1.3, 0, 1)
    b = band(n, lo * 3, hi) * np.clip(t / d * 1.4, 0, 1)
    return norm((a + b) * e)


def tick(f=3200, d=0.05):
    t = t_(d)
    return norm(np.sin(2 * np.pi * f * t) * np.exp(-t * 120) + 0.4 * band(rng.standard_normal(len(t)), 3000, 9000) * np.exp(-t * 200))


def beep(f, d=0.1):
    t = t_(d)
    x = np.sin(2 * np.pi * f * t) + 0.15 * np.sin(2 * np.pi * 2 * f * t)
    return x * adsr(len(t), 0.005, 0.03)


def clank():
    t = t_(0.5)
    x = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, a, k in [(523, 1, 9), (1371, 0.6, 14), (2210, 0.4, 20), (3300, 0.2, 30)])
    return norm(x + 0.3 * band(rng.standard_normal(len(t)), 2000, 8000) * np.exp(-t * 90))


def hiss(d):
    t = t_(d)
    return norm(band(rng.standard_normal(len(t)), 1800, 11000)) * adsr(len(t), 0.08, d * 0.5)


def riser(d):
    t = t_(d)
    n = rng.standard_normal(len(t))
    x = np.zeros_like(t)
    k = 5
    for i in range(k):
        lo = 200 * (2 ** i)
        seg = band(n, lo, lo * 2)
        w = np.clip((t / d) * k - i, 0, 1)
        x += seg * w
    tone = np.sin(2 * np.pi * np.cumsum(110 + 330 * (t / d) ** 2) / SR) * 0.35
    return norm(x * (t / d) ** 1.5 + tone * (t / d))


def note(f, d, a=0.6, r=0.8, partials=((1, 1), (2, 0.35), (3, 0.18), (4, 0.08))):
    t = t_(d)
    x = sum(g * (np.sin(2 * np.pi * f * k * t) + np.sin(2 * np.pi * f * k * 1.004 * t + 1.3)) for k, g in partials)
    return x * adsr(len(t), a, r)


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)



# ---------------- extra instruments ----------------
def ring(d=1.6):
    """phone ringtone: two-tone marimba-ish pattern + vibration buzz"""
    out = np.zeros(int(d * SR))
    seq = [(1318.5, 0.0), (1046.5, 0.14), (1318.5, 0.28), (1568, 0.42)]
    for f0, s in seq:
        x = np.sin(2 * np.pi * f0 * t_(0.22)) * np.exp(-t_(0.22) * 18)
        i = int(s * SR)
        out[i : i + len(x)] += x
    vt = t_(d)
    buzz = band(rng.standard_normal(len(vt)), 120, 260) * (np.sin(2 * np.pi * 0.0 * vt) + 1) * ((vt % 0.8) < 0.5)
    return norm(out) * 0.8 + norm(buzz) * 0.35


def siren(d):
    tt = t_(d)
    f = np.where((tt % 0.7) < 0.35, 960, 760)
    ph = np.cumsum(f) / SR
    x = np.sign(np.sin(2 * np.pi * ph)) * 0.4 + np.sin(2 * np.pi * ph)
    return band(x, 300, 3000) * adsr(len(tt), 0.05, 0.2)


def rattle(d=0.9):
    """steel shutter rattle"""
    tt = t_(d)
    x = rng.standard_normal(len(tt)) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 22 * tt)))
    return norm(band(x, 400, 5000)) * adsr(len(tt), 0.01, 0.5)


def click(f=4000, d=0.03):
    return norm(band(rng.standard_normal(int(d * SR)), f * 0.5, f * 2)) * np.exp(-t_(d) * 120)


def crackle(d, dens=40):
    x = np.zeros(int(d * SR))
    for _ in range(int(d * dens)):
        i = rng.integers(0, len(x) - 400)
        x[i : i + 400] += rng.standard_normal(400) * np.exp(-np.arange(400) / 60) * rng.uniform(0.2, 1)
    return norm(band(x, 800, 9000))


def buzzhum(d, f0=100):
    tt = t_(d)
    x = np.sin(2 * np.pi * f0 * tt) + 0.6 * np.sin(2 * np.pi * 2 * f0 * tt) + 0.3 * np.sign(np.sin(2 * np.pi * f0 * tt))
    return norm(x) * adsr(len(tt), 0.3, 0.3)


def powerdown(d=1.6):
    tt = t_(d)
    f = 240 * np.exp(-tt * 1.6) + 38
    ph = np.cumsum(f) / SR
    x = np.sin(2 * np.pi * ph) + 0.4 * np.sin(4 * np.pi * ph)
    return norm(x) * adsr(len(tt), 0.02, 0.5) * (1 - tt / d) ** 0.6


FR = 1 / 30.0
S = lambda k: CUT[k]  # scene start (s)
loc = lambda scene, frames: S(scene) + frames * FR  # a scene-local frame as seconds


def blip(base, gain=0.07, pan=0.15):
    """The gold tick: two short rising notes."""
    def go(at):
        put(beep(base, 0.06), at, gain, pan)
        put(beep(base * 4 / 3, 0.1), at + 0.07, gain, pan)
    return go


def bells(at, shakes=6, step=0.2, gain=0.1, pan=0.0):
    """Sleigh bells: a strap of small bells shaken in time, every second shake lighter."""
    for i in range(shakes):
        tt_ = t_(0.32)
        x = band(rng.standard_normal(len(tt_)), 5200, 12500) * np.exp(-tt_ * 26) * 0.7
        for f, k in ((4980, 15), (5730, 13), (6420, 17), (7350, 15), (8240, 19)):
            x = x + np.sin(2 * np.pi * f * (1 + 0.006 * rng.uniform(-1, 1)) * tt_ + rng.uniform(0, 6)) * np.exp(-tt_ * k) * 0.3
        put(norm(x) * adsr(len(tt_), 0.003, 0.1), at + i * step + rng.uniform(-0.006, 0.006), gain * (1.0 if i % 2 == 0 else 0.55) * (1 - 0.07 * i), pan)


def box(m, at, gain=0.09, pan=0.0, d=2.4):
    """One music-box note."""
    tt_ = t_(d)
    f = hz(m)
    x = np.sin(2 * np.pi * f * tt_) * np.exp(-tt_ * 2.2) + 0.34 * np.sin(2 * np.pi * 2.0 * f * tt_) * np.exp(-tt_ * 4) + 0.2 * np.sin(2 * np.pi * 5.4 * f * tt_) * np.exp(-tt_ * 16)
    put(x * adsr(len(tt_), 0.002, 0.3), at, gain, pan)


def road(d, lo=55, hi=420):
    """Tyres and wind from inside a small car."""
    n = int(d * SR)
    x = norm(band(rng.standard_normal(n), lo, hi)) + 0.16 * norm(band(rng.standard_normal(n), 700, 2200))
    w = 1 + 0.18 * np.sin(2 * np.pi * 0.37 * np.arange(n) / SR + 1) + 0.1 * np.sin(2 * np.pi * 0.9 * np.arange(n) / SR)
    return norm(x * w)


def fire(d, dens=26):
    """A small fire under a bonnet: a soft roar and the crackle over it."""
    n = int(d * SR)
    w = 0.7 + 0.3 * np.interp(np.arange(n) / SR, np.arange(0, d + 0.4, 0.13), rng.uniform(0, 1, len(np.arange(0, d + 0.4, 0.13))))
    return norm(norm(band(rng.standard_normal(n), 90, 520)) * w + 0.5 * crackle(d, dens)[:n])


def cloth(d=0.4):
    tt_ = t_(d)
    return norm(band(rng.standard_normal(len(tt_)), 900, 5200) * np.sin(np.pi * tt_ / d) ** 2 * (0.6 + 0.4 * np.sin(2 * np.pi * 13 * tt_)))


def creak(d=0.8):
    """A door on an old hinge, quietly."""
    tt_ = t_(d)
    f = 190 + 60 * np.sin(2 * np.pi * 0.7 * tt_) + 20 * np.sin(2 * np.pi * 5 * tt_)
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (0.5 + 0.5 * np.sin(2 * np.pi * 31 * tt_))
    return norm(band(x, 300, 2400)) * adsr(len(tt_), 0.12, 0.3)



# picture events, as src/ranger/scenes.tsx computes them
ignite = Q["f3"] - 3 * FR
sense = Q["m2"] - 2 * FR
alarm = Q["m4"] - 2 * FR
go = Q["m7"] - 2 * FR
cut = Q["m12"] - 3 * FR

BAR = 2.4
chords = [[50, 57, 62, 65], [46, 53, 58, 62], [41, 53, 57, 60], [48, 55, 60, 64]]  # Dm - Bb - F - C
warm = [[41, 53, 60, 65], [48, 55, 60, 64], [46, 53, 58, 65], [41, 53, 57, 65]]  # F - C - Bb - F
tt = np.arange(N) / SR

def bed(prog_, t0, t1):
    x = np.zeros(N)
    k = 0
    at = t0
    while at < t1:
        for m in prog_[k % 4]:
            y = note(hz(m), BAR + 0.9, a=0.9, r=1.0)
            i = int(at * SR)
            y = y[: max(0, N - i)]
            x[i : i + len(y)] += y
        at += BAR
        k += 1
    return norm(band(x, 40, 1800))


def curve(points):
    """A gain curve through (seconds, gain) points, which must be in time order (np.interp does not check)."""
    xs = [p[0] for p in points]
    assert all(b > a for a, b in zip(xs, xs[1:])), "gain points out of order: %s" % [round(x, 2) for x in xs]
    return np.interp(tt, xs, [p[1] for p in points])


dark_g = curve([
    (0, 0.26), (S("date") - 0.1, 0.26), (S("date") + 0.1, 0.12), (S("plan"), 0.16), (S("fault"), 0.22), (ignite, 0.32), (S("damage"), 0.36), (S("expect"), 0.14), (S("loss"), 0.3),
    (S("bills"), 0.26), (Q["k4"], 0.34), (S("product") - 0.3, 0.3), (S("product") - 0.05, 0.04), (Q["l4"], 0.46), (S("heat"), 0.3), (go + 0.4, 0.4), (cut, 0.12), (S("homes"), 0.24),
    (Q["n9"], 0.32), (S("newplan"), 0.2), (S("end") - 0.3, 0.16), (S("end"), 0.0), (DUR, 0.0),
])
warm_g = curve([(0, 0.0), (S("newplan"), 0.0), (Q["o11"], 0.3), (S("end"), 0.5), (DUR - 0.5, 0.36), (DUR, 0.0)])
drone = norm(np.sin(2 * np.pi * 36.7 * tt) + 0.5 * np.sin(2 * np.pi * 55 * tt + 0.7))
drone_g = curve([
    (0, 0.16), (S("date"), 0.04), (S("fault"), 0.1), (ignite, 0.22), (S("damage"), 0.32), (S("expect"), 0.05), (S("loss"), 0.18), (S("bills"), 0.1), (S("product"), 0.04),
    (S("heat"), 0.14), (go + 1.0, 0.08), (S("homes"), 0.1), (S("newplan"), 0.04), (DUR, 0.0),
])
if not SFX_ONLY:
    mus = bed(chords, 0.0, S("end") + 0.6) * dark_g * 0.32 + bed(warm, S("newplan") - 0.4, DUR) * warm_g * 0.32 + drone * drone_g
    L += mus
    R += mus

def hit(k, g=0.42, f0=58):
    put(thud(f0, f0 - 22, 0.55), Q[k] - 0.1, g)


def firebed(t0, t1, pts, gain, pan=0.0):
    """Fire between t0 and t1 with a level curve through (seconds, level) points."""
    d = t1 - t0
    n = int(d * SR)
    lv = np.interp(np.arange(n) / SR + t0, [p[0] for p in pts], [p[1] for p in pts])
    put(fire(d)[:n] * lv * adsr(n, 0.05, 0.2), t0, gain, pan)


# ---------------- hook: the morning after ----------------
put(thud(48, 28, 0.9, 0.15), 0.02, 0.24)
put(powerdown(1.4), 0.1, 0.05)
hit("a9", 0.4, 54)
hit("a14", 0.4, 56)
# ---------------- 31 December: the floor working, then the shift ends ----------------
put(whoosh(0.5, 300, 5000, 0.5), S("date") - 0.2, 0.2)
hit("b2", 0.36)
d_r = Q["c2"] - S("date")
put(buzzhum(d_r, 100) * adsr(int(d_r * SR), 0.1, 0.3), S("date"), 0.05)
for i in range(int(d_r / 0.21)):
    put(tick(1900, 0.03), S("date") + i * 0.21, 0.03, 0.3)
for i in range(3):
    put(clank(), Q["c2"] + i * 0.22, 0.05, -0.4 + 0.4 * i)  # the lamps go out
put(powerdown(1.0), Q["c2"], 0.05, 0.2)
hit("c2", 0.36)
# ---------------- the planner ----------------
for kk in ["d2", "d4", "d6", "d8"]:
    put(cloth(0.3), Q[kk], 0.04, 0.2)
hit("d6", 0.36)
# ---------------- the generator ----------------
d_g = S("damage") + 1.2 - S("fault")
put(buzzhum(d_g, 62) * adsr(int(d_g * SR), 0.4, 1.0), S("fault"), 0.06, -0.3)
put(whoosh(1.4, 120, 2600, 0.6), Q["e4"] - 6 * FR, 0.16, -0.3)
hit("e10", 0.42, 52)
put(riser(1.2), ignite - 1.25, 0.06)
firebed(ignite, S("expect") - 0.1, [(ignite, 0.3), (S("damage"), 0.6), (Q["g8"], 1.0), (S("expect") - 0.1, 0.9)], 0.2, -0.2)
put(boom(1.8), Q["f3"] - 0.1, 0.46)
put(boom(2.0), Q["g8"] - 0.1, 0.46)
hit("g9", 0.38, 50)
# ---------------- expectations, then the morning ----------------
for kk in ["h5", "h7", "h9"]:
    put(cloth(0.3), Q[kk] - 2 * FR, 0.04, 0.2)
hit("h10", 0.34)
put(whoosh(0.9, 100, 2000, 0.5), S("loss") - 0.2, 0.18)
put(boom(1.8), Q["h13"] - 0.1, 0.44)
hit("i7", 0.42, 52)
# ---------------- the bills ----------------
for n_, kk in enumerate(["j1", "j3", "j5", "j8"]):
    blip(659 * (1.0 + 0.12 * n_), 0.06, -0.3 + 0.2 * n_)(Q[kk] - 2 * FR)
for n_ in range(4):
    put(tick(3000, 0.04), Q["k1"] - 2 * FR + n_ * 4 * FR, 0.07, -0.3 + 0.2 * n_)
hit("k4", 0.42, 54)
# ---------------- the product ----------------
put(riser(0.7), S("product") - 0.75, 0.07)
put(whoosh(1.0, 150, 4000, 0.7), S("product") - 0.15, 0.26)
put(thud(56, 34, 0.7, 0.1), Q["l3"] - 0.1, 0.5)
mt = t_(1.6)
put(norm(sum(np.sin(2 * np.pi * f * mt) * g for f, g in [(196, 1), (294, 0.5), (392, 0.3)])) * (mt / 1.6) ** 1.5 * adsr(len(mt), 0.01, 0.3), Q["l4"], 0.12)
# ---------------- the Ranger at work ----------------
firebed(S("heat"), go + 2.2, [(S("heat"), 0.5), (go, 0.6), (go + 2.2, 0.0)], 0.12, -0.2)
put(beep(880, 0.08), sense, 0.07, -0.2)
put(beep(1320, 0.12), sense + 0.12, 0.07, -0.2)
hit("m2", 0.36)
d_a = min(2.2, Q["m8"] + 0.5 - alarm)
put(siren(d_a), alarm, 0.045, 0.3)
d_h = 2.6
put(hiss(d_h) * adsr(int(d_h * SR), 0.05, 1.2), go, 0.11, -0.2)
hit("m7", 0.4, 54)
hit("m9", 0.38)
put(powerdown(1.2), cut, 0.08)
put(clank(), cut + 0.05, 0.06)
put(beep(1047, 0.1), Q["m17"] - 2 * FR, 0.05, 0.3)
hit("m18", 0.38)
# ---------------- the homes ----------------
for n_ in range(15):
    put(tick(2200 + 60 * n_, 0.03), Q["n6"] - 4 * FR + n_ * 1.6 * FR, 0.035, -0.5 + n_ / 15)
for n_ in range(15):
    put(click(1600, 0.03), Q["n9"] - 2 * FR + n_ * 2.2 * FR, 0.05, -0.5 + n_ / 15)
hit("n9", 0.42, 52)
hit("n14", 0.38)
# ---------------- the new plan, the logo ----------------
hit("o8", 0.36)
put(cloth(0.5), Q["o12"], 0.05, 0.2)
hit("o12", 0.4)
put(whoosh(0.8, 150, 3600, 0.7), S("end") - 0.15, 0.2)
hit("p4", 0.36)
put(boom(2.6), Q["p6"] - 0.1, 0.5)
et = t_(2.4)
put(norm(sum(np.sin(2 * np.pi * f * et) * g for f, g in [(174.6, 1), (261.6, 0.5), (349.2, 0.35), (440, 0.2)])) * adsr(len(et), 0.3, 1.2), Q["p7"], 0.16)

# ---------------- out ----------------
mix = np.stack([L, R], axis=1)
fade = np.ones(N)
fo = int(0.5 * SR)
fade[-fo:] = np.linspace(1, 0, fo)
mix *= fade[:, None]
mix /= max(1e-6, np.max(np.abs(mix))) / 0.89
pcm = (mix * 32767).astype("<i2")
out = [a for a in sys.argv[1:] if not a.startswith("--")][0]
with wave.open(out, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print("wrote", out, round(DUR, 2), "s", "(sfx only)" if SFX_ONLY else "")


