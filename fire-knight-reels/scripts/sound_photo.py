"""Synthesise the score + SFX of the New Year reel "The last photo of the year"
(the Protector), cued from src/photo/timing.ts.

usage: python3 scripts/sound_photo.py public/audio/photo-raw.wav      (scripts/photo_mix.sh runs it and masters it)

The offsets are the ones src/photo/scenes.tsx uses: when a picture event moves there, move it here. Every effect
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
_ts = open(__file__.replace("scripts/sound_photo.py", "src/photo/timing.ts")).read()
def _block(name):
    body = re.search(name + r" = \{(.*?)\} as const", _ts, re.S).group(1)
    return {k: float(v) for k, v in re.findall(r"(\w+): ([0-9.]+)", body)}
Q = _block("CUE")
CUT = _block("CUTS")
DUR = round(CUT["finish"] * 30) / 30.0
N = int(SR * DUR)
rng = np.random.default_rng(31)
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




def shutter():
    """A phone camera's shutter: two short clicks."""
    x = np.zeros(int(0.16 * SR))
    a, b = click(3600, 0.04), click(2400, 0.06)
    x[: len(a)] += a
    i = int(0.075 * SR)
    x[i : i + len(b)] += 0.8 * b
    return norm(x)


def firework(d=1.7):
    """A shell bursting some streets away: a dull thump, then a wash of crackle."""
    tt_ = t_(d)
    x = band(rng.standard_normal(len(tt_)), 40, 260) * np.exp(-tt_ * 6)
    c = crackle(d, 60)[: len(tt_)] * np.exp(-tt_ * 2.4) * np.clip(tt_ * 5 - 0.6, 0, 1)
    return norm(norm(x) + 0.3 * c)


def whistle(d=0.7):
    tt_ = t_(d)
    f = 900 + 1500 * (tt_ / d) ** 0.7
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt_ / d) ** 1.5


def crowd(d):
    """People cheering at a distance."""
    n = int(d * SR)
    ts = np.arange(n) / SR
    w = 0.7 + 0.3 * np.sin(2 * np.pi * 0.7 * ts) * np.sin(2 * np.pi * 0.23 * ts + 1)
    return norm(sum(norm(band(rng.standard_normal(n), lo, hi)) * g for lo, hi, g in ((480, 760, 1), (1000, 1500, 0.7), (2300, 3100, 0.35))) * w)


# picture events, as src/photo/scenes.tsx computes them
snap = Q["a11"] + 4 * FR
hit_ = Q["e9"] + 2 * FR
cut_in = Q["h5"] - 5 * FR
mist = Q["m11"] - 12 * FR
BAR = 2.4
dark = [[50, 57, 62, 65], [46, 53, 58, 62], [43, 50, 58, 62], [45, 52, 57, 61]]  # Dm - Bb - Gm - A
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
    xs = [p[0] for p in points]
    assert all(b > a for a, b in zip(xs, xs[1:])), "gain points out of order: %s" % [round(x, 2) for x in xs]
    return np.interp(tt, xs, [p[1] for p in points])


warm_g = curve([(0, 0.3), (Q["a14"] - 0.5, 0.26), (Q["a14"] - 0.2, 0.0), (S("imagine"), 0.1), (S("imagine") + 1, 0.3), (S("street"), 0.34), (S("balcony"), 0.12), (hit_, 0.0), (S("newmem") - 0.4, 0.0), (S("newmem") + 0.6, 0.34), (S("wall"), 0.36), (S("end"), 0.46), (DUR - 0.5, 0.34), (DUR, 0.0)])
dark_g = curve([(0, 0.0), (Q["a14"] - 0.4, 0.0), (Q["a14"], 0.36), (S("imagine"), 0.2), (S("imagine") + 0.8, 0.0), (S("balcony"), 0.0), (hit_, 0.26), (S("spread"), 0.38), (S("party"), 0.14), (S("inside"), 0.32), (cut_in, 0.4), (S("shop"), 0.2), (Q["k1"], 0.34), (S("empty"), 0.26), (Q["l13"], 0.3), (S("product") - 0.3, 0.26), (S("product") - 0.05, 0.04), (S("detect"), 0.32), (mist, 0.36), (S("newmem"), 0.08), (S("newmem") + 0.6, 0.0), (DUR, 0.0)])
drone = norm(np.sin(2 * np.pi * 36.7 * tt) + 0.5 * np.sin(2 * np.pi * 55 * tt + 0.7))
drone_g = curve([(0, 0.05), (Q["a14"], 0.2), (S("imagine"), 0.03), (hit_, 0.05), (S("spread"), 0.28), (S("party"), 0.06), (S("inside"), 0.28), (S("shop"), 0.1), (S("empty"), 0.18), (S("product"), 0.05), (S("detect"), 0.18), (mist + 1, 0.08), (S("newmem"), 0.0), (DUR, 0.0)])
if not SFX_ONLY:
    mus = bed(warm, 0.0, S("balcony") + 1.0) * warm_g * 0.32 + bed(dark, Q["a14"] - 0.4, S("newmem")) * dark_g * 0.32 + drone * drone_g
    tail = bed(warm, S("newmem") - 0.4, DUR) * warm_g * 0.32
    tail[: int((S("newmem") - 0.4) * SR)] = 0
    mus += tail
    L += mus
    R += mus
    # the reel's tune, on a music box: whole at the start, broken off by the fire, whole again at the end
    tune = [77, 81, 84, 81, 79, 77, 76, 72, 74, 77, 81, 79, 77]
    for i, m in enumerate(tune[:6]):
        box(m, 0.25 + i * 0.6, 0.085, -0.2 + 0.08 * i)
    for i, m in enumerate(tune[:5]):
        box(m, S("imagine") + 1.0 + i * 0.6, 0.07, 0.2)
    for i, m in enumerate([65, 69, 72]):  # the same three notes, slow and an octave down, over the burnt picture
        box(m, Q["k1"] + 0.3 + i * 0.95, 0.09, 0.0, 3.2)
    for i, m in enumerate([62, 65, 69, 65]):
        box(m, S("empty") + 0.6 + i * 1.1, 0.06, -0.2, 3.0)
    for i, m in enumerate(tune):
        at_ = S("wall") - 0.1 + i * 0.6
        if at_ < DUR - 0.6:
            box(m, at_, 0.085, -0.25 + 0.04 * i)


def hit(k, g=0.4, f0=58):
    put(thud(f0, f0 - 22, 0.55), Q[k] - 0.1, g)


def firebed(t0, t1, pts, gain, pan=0.0):
    d = t1 - t0
    n = int(d * SR)
    lv = np.interp(np.arange(n) / SR + t0, [p[0] for p in pts], [p[1] for p in pts])
    put(fire(d)[:n] * lv * adsr(n, 0.05, 0.2), t0, gain, pan)


# ---------------- hook: the picture is taken, then it burns ----------------
put(shutter(), snap, 0.32)
firebed(Q["a14"] - 0.5, S("imagine") + 0.1, [(Q["a14"] - 0.5, 0.0), (Q["a14"], 0.8), (S("imagine"), 0.9)], 0.18)
put(boom(1.8), Q["a14"] - 0.1, 0.46)
# ---------------- getting ready, leaving ----------------
hit("b1", 0.3)
put(cloth(0.4), Q["c2"], 0.05, 0.2)
put(shutter(), Q["c5"] + 6 * FR, 0.32)
hit("c4", 0.28)
put(clank(), Q["c8"] - 0.02, 0.16, 0.2)
put(click(1500, 0.05), Q["c8"] + 0.12, 0.2, 0.2)
put(click(2600, 0.04), Q["c9"], 0.1, 0.2)
for i in range(3):
    put(thud(90, 70, 0.12, 0.6), Q["c14"] + i * 0.28, 0.08 - 0.02 * i, 0.3)
# ---------------- midnight ----------------
put(whistle(0.6), Q["d3"] - 0.6, 0.02, -0.3)
for at_, g, p in ((Q["d3"], 0.36, -0.3), (Q["d3"] + 0.55, 0.26, 0.4), (Q["d5"], 0.3, 0.1), (Q["d7"] - 0.1, 0.4, -0.2), (Q["d8"], 0.26, 0.5), (S("balcony") + 0.4, 0.16, -0.4), (S("balcony") + 1.5, 0.12, 0.4)):
    put(firework(), at_, g, p)
d_c = S("balcony") + 0.4 - Q["d3"]
put(crowd(d_c) * adsr(int(d_c * SR), 0.3, 0.5), Q["d3"], 0.09)
# ---------------- the cracker falls ----------------
d_f = hit_ - Q["e3"]
fz = band(rng.standard_normal(int(d_f * SR)), 2500, 9000)
put(norm(fz) * np.linspace(0.2, 1, len(fz)) ** 2, Q["e3"], 0.05, 0.3)
put(whistle(0.6)[::-1], hit_ - 0.75, 0.03, 0.2)
hit("e5", 0.34)
put(thud(110, 60, 0.25, 0.8), hit_, 0.3, 0.2)
firebed(hit_, S("party"), [(hit_, 0.25), (Q["f3"], 0.6), (S("spread"), 0.9), (S("party"), 1.0)], 0.24)
put(boom(1.8), Q["f3"] - 0.1, 0.44)
put(whoosh(0.8, 120, 2600, 0.5), S("spread") - 0.2, 0.18)
hit("f8", 0.4, 52)
# ---------------- outside: laughter and a shutter; inside: only the fire ----------------
d_p = S("inside") - S("party")
put(crowd(d_p) * adsr(int(d_p * SR), 0.15, 0.15), S("party"), 0.1)
put(firework(), S("party") + 0.2, 0.2, 0.4)
put(firework(), S("party") + 1.9, 0.18, -0.4)
put(shutter(), Q["g6"], 0.32)
hit("g6", 0.28)
firebed(S("inside") - 0.03, S("shop") + 0.05, [(S("inside"), 1.0), (cut_in, 0.9), (S("photos"), 0.8), (S("shop"), 0.5)], 0.27)
put(boom(1.8), Q["h4"] - 0.1, 0.42)
hit("h6", 0.38, 50)
for k, m in (("i2", 77), ("i3", 81), ("i8", 74)):
    hit(k, 0.3, 50)
    box(m - 12, Q[k], 0.1, 0.0, 2.6)
# ---------------- what can be bought again ----------------
for n_, kk in enumerate(("j1", "j2", "j3")):
    put(cloth(0.25), Q[kk], 0.05, -0.2 + 0.2 * n_)
for n_ in range(3):
    blip(784 * (1 + 0.12 * n_), 0.06, -0.2 + 0.2 * n_)(Q["j4"] + 8 * n_ * FR)
put(boom(2.4), Q["k1"] - 0.15, 0.4)
hit("k4", 0.36, 48)
# ---------------- nobody at home ----------------
put(firework(), S("empty") + 0.7, 0.07, 0.4)
put(firework(), S("empty") + 2.4, 0.06, -0.4)
hit("l5", 0.36, 50)
hit("l13", 0.42, 52)
# ---------------- the Protector ----------------
put(riser(0.7), S("product") - 0.75, 0.07)
put(whoosh(1.0, 150, 4000, 0.7), S("product") - 0.15, 0.24)
hit("m2", 0.46, 56)
mt = t_(1.6)
put(norm(sum(np.sin(2 * np.pi * f * mt) * g for f, g in [(196, 1), (294, 0.5), (392, 0.3)])) * (mt / 1.6) ** 1.5 * adsr(len(mt), 0.01, 0.3), Q["m2"], 0.11)
firebed(S("detect"), mist + 1.0, [(S("detect"), 0.4), (mist, 0.7), (mist + 1.0, 0.0)], 0.16)
put(beep(880, 0.08), Q["m3"], 0.08)
put(beep(1320, 0.12), Q["m3"] + 0.12, 0.08)
hit("m3", 0.34)
for f0, o in ((1318.5, 0), (1568, 0.09), (2093, 0.18)):
    put(beep(f0, 0.14), Q["m7"] - 2 * FR + o, 0.07, 0.2)
hit("m8", 0.36)
hit("m10", 0.4, 54)
d_h = S("newmem") + 0.2 - mist
put(hiss(d_h), mist, 0.13)
# ---------------- new memories, old ones safe ----------------
d_n = S("wall") - S("newmem")
put(crowd(d_n) * adsr(int(d_n * SR), 0.3, 0.4), S("newmem"), 0.08)
put(firework(), S("newmem") + 0.3, 0.22, -0.4)
put(firework(), S("newmem") + 1.7, 0.2, 0.4)
hit("n4", 0.3)
put(shutter(), Q["n5"] + 3 * FR, 0.3)
put(thud(120, 90, 0.12, 0.6), S("wall") + 15 * FR, 0.12, -0.3)
hit("n7", 0.32)
# ---------------- the logo ----------------
put(whoosh(0.8, 150, 3600, 0.7), S("end") - 0.15, 0.16)
put(firework(), S("end") + 0.3, 0.24, -0.3)
put(firework(), S("end") + 1.2, 0.22, 0.3)
hit("o4", 0.34)
put(boom(2.6), Q["o6"] - 0.1, 0.48)
et = t_(2.4)
put(norm(sum(np.sin(2 * np.pi * f * et) * g for f, g in [(174.6, 1), (261.6, 0.5), (349.2, 0.35), (440, 0.2)])) * adsr(len(et), 0.3, 1.2), Q["o7"], 0.15)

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


