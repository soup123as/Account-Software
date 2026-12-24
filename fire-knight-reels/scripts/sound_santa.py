"""Synthesise the Christmas reel's score + SFX ("Har Santa laal kapdon mein nahi aata", the Sentinel), cued from
src/santa-driver/timing.ts.

usage: python3 scripts/sound_santa.py public/audio/santa-raw.wav      (scripts/santa_mix.sh runs it and masters it)

The offsets are the ones src/santa-driver/scenes.tsx uses: when a picture event moves there, move it here.
Every effect sits on the frame of its picture event (the roof sign, the pan, the first flame, the lock, the
banner, the mist, the hazard relay, the door); a hit under an Anton word goes 0.1 s before the word.
The Christmas sound is sleigh bells and a four-note music-box figure written for this reel: wistful (D minor)
over the taxi at the start, and resolved (F major) when he is home. It is not an existing carol.
"""
import re
import sys

SFX_ONLY = "--sfx-only" in sys.argv  # no music: drop the pad, the drone and the music box
import wave
import numpy as np

SR = 48000
# ---- read the cue sheet straight from the Remotion timing file ----
_ts = open(__file__.replace("scripts/sound_santa.py", "src/santa-driver/timing.ts")).read()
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


# picture events, as the scene files compute them
pan0 = loc("street", 124)  # the camera swings along the kerb
on = Q["taxi"] - 2 * FR  # roof sign and lamps
ignite = Q["aag"] - 1 * FR
go = Q["suppression"] - 2 * FR  # the mist
lock = Q["detect"] + 3 * FR
stand = S("arrive") - 10 * FR  # the car stands still
door0 = Q["this"] - 4 * FR

# ---------------- score: a dark pad that turns warm when he is home ----------------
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


turn = Q["this"] - 0.3
dark_g = curve([
    (0, 0.12), (0.8, 0.26), (Q["taxi"], 0.26), (S("day"), 0.3), (Q["ghar"], 0.36), (Q["aur"], 0.28), (Q["giftsNahi"] - 0.1, 0.22), (Q["giftsNahi"] + 0.25, 0.08),
    (S("home") + 0.5, 0.22), (Q["intezaar"], 0.26), (S("risk"), 0.24), (Q["overheating"], 0.2), (Q["emergency"], 0.16), (Q["pata"], 0.2), (S("pov") + 0.3, 0.28),
    (S("fire") - 0.08, 0.26), (S("fire") + 0.04, 0.08), (Q["aag"], 0.16), (Q["toh"] - 0.1, 0.14), (Q["toh"] + 0.35, 0.0), (S("product") - 0.3, 0.0), (S("product") + 0.12, 0.08),
    (Q["sentinel"], 0.5), (Q["aag2"], 0.4), (S("sense"), 0.32), (S("alert"), 0.34), (S("spray"), 0.3), (Q["automatic"], 0.34), (Q["suppression"], 0.46), (S("stop"), 0.36),
    (Q["rokne"], 0.28), (Q["rahe2"], 0.2), (S("arrive") + 0.4, 0.3), (Q["gaadi4"], 0.3), (Q["nahi2"] + 0.2, 0.22), (S("door") + 0.4, 0.26), (turn - 0.2, 0.26), (turn + 0.9, 0.0), (DUR, 0.0),
])
warm_g = curve([(0, 0.0), (turn - 0.2, 0.0), (turn + 0.9, 0.34), (Q["home"], 0.58), (S("end") - 0.05, 0.46), (Q["merry"], 0.5), (Q["fireKnight"], 0.66), (DUR - 0.4, 0.3), (DUR, 0.0)])
drone = norm(np.sin(2 * np.pi * 36.7 * tt) + 0.5 * np.sin(2 * np.pi * 55 * tt + 0.7))
drone_g = curve([
    (0, 0.06), (S("day"), 0.08), (S("home"), 0.05), (S("risk"), 0.12), (Q["emergency"], 0.24), (Q["pata"] + 0.4, 0.12), (S("pov") + 0.2, 0.07), (S("fire"), 0.2), (Q["toh"], 0.26), (Q["kaun"], 0.36),
    (S("product") - 0.3, 0.3), (S("product"), 0.06), (S("sense"), 0.18), (S("alert"), 0.1), (S("spray"), 0.16), (Q["suppression"], 0.2), (S("stop"), 0.1), (S("arrive"), 0.05), (S("door"), 0.05), (S("end"), 0.06), (DUR, 0.0),
])
if not SFX_ONLY:
    mus = bed(chords, 0.0, turn + 1.0) * dark_g * 0.32 + bed(warm, turn - 0.3, DUR) * warm_g * 0.32 + drone * drone_g
    L += mus
    R += mus
    # the music box: four notes over the taxi, the same figure answered when the door opens and on the greeting
    for i, m in enumerate((69, 74, 77, 76)):
        box(m, 0.12 + i * 0.6, 0.085, -0.2 + 0.13 * i)
    for i, m in enumerate((65, 69, 72, 76)):
        box(m, S("arrive") + 0.25 + i * 0.42, 0.05, -0.2 + 0.13 * i)
    for i, m in enumerate((69, 72, 77, 76, 81)):
        box(m, Q["greatest"] - 0.05 + i * 0.36, 0.075, -0.25 + 0.12 * i)
    for i, m in enumerate((77, 81, 84, 89)):
        box(m, Q["merry"] + i * 0.2, 0.07, -0.25 + 0.16 * i)

# ---------------- 1 street: Santa's sleigh in the road, and the taxi it belongs to ----------------
put(thud(56, 34, 0.7), 0.02, 0.36)
bells(0.05, 7, 0.24, 0.085, -0.15)
put(norm(band(rng.standard_normal(int(4.0 * SR)), 180, 900)) * adsr(int(4.0 * SR), 0.6, 0.6), 0.0, 0.012)  # the street, far off
put(click(2600, 0.03), on, 0.32)  # the roof sign: on, a dip, on
put(click(4200, 0.02), on + 2 * FR, 0.18)
put(click(3400, 0.02), on + 4 * FR, 0.2)
put(buzzhum(0.7, 100), on + 0.05, 0.03)
put(whoosh(0.8, 500, 5200, 0.35), on + 0.02, 0.09)  # the reflection stirs
put(thud(58, 36, 0.5), Q["taxi"] - 0.1, 0.4)
put(whoosh(0.62, 200, 5200, 0.55), pan0, 0.26)
put(thud(58, 36, 0.5), Q["delivery"] - 0.1, 0.42)
put(rattle(0.3), pan0 + 0.56, 0.045, 0.1)  # the load settles

# ---------------- 2 day: from morning to night behind one wheel ----------------
d_d = S("home") - S("day") - 0.15
put(road(d_d) * adsr(int(d_d * SR), 0.4, 0.5), S("day") + 0.05, 0.075)
for k, p_ in (("subah", -0.5), ("shaam", 0.5), ("gaadi", -0.4)):
    put(whoosh(0.7, 200, 2600, 0.5), Q[k] - 0.2, 0.07, p_)  # something passes
put(thud(58, 36, 0.6), Q["ghar"] - 0.1, 0.44)
put(whoosh(1.9, 90, 1800, 0.7), loc("day", round((Q["aur"] - S("day")) * 30) - 4), 0.13)
bells(Q["gifts"] - 0.04, 3, 0.18, 0.05, -0.1)
put(thud(54, 32, 0.6), Q["gifts"] - 0.1, 0.38)
put(powerdown(0.8), Q["giftsNahi"] - 2 * FR, 0.045)

# ---------------- 3 home: somebody moves the curtain ----------------
d_h = S("risk") - S("home")
put(norm(np.sin(2 * np.pi * 4300 * t_(d_h)) * (np.sin(2 * np.pi * 23 * t_(d_h)) > 0.3) * ((t_(d_h) % 0.9) < 0.42)) * adsr(int(d_h * SR), 0.3, 0.3), S("home"), 0.006, 0.4)  # a cricket
put(thud(56, 34, 0.6), Q["lautne"] - 0.1, 0.4)
put(cloth(0.45), Q["intezaar"] - 3 * FR, 0.05, -0.1)

# ---------------- 4 risk: the bonnet opens, the metal warms ----------------
d_r = S("pov") - S("risk")
put(road(d_r) * adsr(int(d_r * SR), 0.3, 0.3), S("risk"), 0.06)
put(whoosh(1.4, 100, 2600, 0.6), Q["gaadi2"] - 2 * FR, 0.18)
put(thud(56, 34, 0.7), Q["overheating"] - 0.1, 0.46)
for i in range(13):  # hot metal ticks as it grows
    put(tick(1900 + 900 * rng.uniform(0, 1), 0.04), Q["fault"] + 0.05 + i * 0.19 + rng.uniform(-0.05, 0.05), 0.03 + 0.004 * i, 0.1 * rng.uniform(-1, 1))
put(thud(50, 30, 0.9, 0.15), Q["emergency"] - 0.1, 0.5)
d_z = Q["pata"] + 0.1 - Q["emergency"]
put(norm(band(rng.standard_normal(int(d_z * SR)), 2600, 9000)) * adsr(int(d_z * SR), 0.5, 0.15), Q["emergency"], 0.018)  # rubber on hot steel
put(whoosh(0.8, 120, 2600, 0.6), Q["pata"] - 5 * FR, 0.17)
put(thud(92, 52, 0.22, 0.4), Q["pata"] + 15 * FR, 0.2)  # closed: a car like any other

# ---------------- 5 pov: calm ----------------
d_p = S("fire") - S("pov")
put(road(d_p) * adsr(int(d_p * SR), 0.25, 0.01), S("pov"), 0.075)
put(thud(58, 36, 0.5), Q["driving"] - 0.1, 0.38)

# ---------------- 6 fire: the same moment under the bonnet ----------------
put(thud(46, 28, 1.0, 0.15), S("fire"), 0.52)
d_s = ignite - S("fire")
put(norm(band(rng.standard_normal(int(d_s * SR)), 2400, 9500)) * np.linspace(0.3, 1, int(d_s * SR)), S("fire"), 0.034)
put(whoosh(0.5, 90, 1500, 0.25), ignite, 0.3)  # it catches
put(thud(60, 34, 0.7, 0.2), Q["aag"] - 0.1, 0.5)
d_f = S("product") - 0.2 - ignite
swell = np.interp(np.arange(int(d_f * SR)) / SR + ignite, [ignite, Q["ho"], Q["ke3"], Q["kaun"], S("product")], [0.5, 1.0, 0.95, 0.42, 0.36])  # further off once the camera leaves
put(fire(d_f)[: int(d_f * SR)] * swell * adsr(int(d_f * SR), 0.12, 0.25), ignite, 0.17)
put(whoosh(1.3, 90, 2200, 0.5), Q["ke3"] - 4 * FR, 0.2)
for k, g_ in ((Q["andar3"] + 0.18, 0.3), (Q["andar3"] + 0.42, 0.22)):  # the pause: one heartbeat
    put(thud(48, 32, 0.4, 0.05), k, g_)
put(boom(1.8), Q["kaun"] - 0.1, 0.5)
put(thud(52, 32, 0.8), Q["raha"] - 0.1, 0.4)

# ---------------- 7 product ----------------
put(riser(0.7), S("product") - 0.75, 0.07)
put(whoosh(1.0, 150, 4000, 0.7), S("product") - 0.15, 0.3)
mt = t_(1.6)
if not SFX_ONLY:
    put(norm(sum(np.sin(2 * np.pi * f * mt) * g for f, g in [(196, 1), (294, 0.5), (392, 0.3)])) * (mt / 1.6) ** 1.5 * adsr(len(mt), 0.01, 0.3), Q["sentinel"], 0.13)
put(thud(56, 34, 0.7, 0.1), Q["sentinel"] - 0.1, 0.5)
put(whoosh(0.4, 300, 4200, 0.6), Q["aag2"] - 6 * FR, 0.13)
blip(1397)(Q["aag2"])
blip(1568)(Q["garmi"])

# ---------------- 8 sense: the viewfinder locks ----------------
d_n = S("alert") - S("sense")
put(fire(d_n)[: int(d_n * SR)] * adsr(int(d_n * SR), 0.02, 0.15), S("sense"), 0.13)
put(road(d_n) * adsr(int(d_n * SR), 0.05, 0.15), S("sense"), 0.05)
put(thud(54, 32, 0.8), Q["detect"] - 0.07, 0.46)
put(beep(880), lock, 0.12)
put(beep(1320), lock + 0.13, 0.12)

# ---------------- 9 alert: the banner drops ----------------
put(whoosh(0.45, 200, 3000, 0.6), S("alert") - 0.08, 0.18)
bz = t_(0.22)
buzz = norm(band(rng.standard_normal(len(bz)), 120, 300) * adsr(len(bz), 0.01, 0.05))
put(buzz, Q["alert"], 0.22)
put(buzz, Q["alert"] + 0.3, 0.2)
put(beep(1568, 0.09), Q["alert"] + 0.02, 0.09, 0.1)
put(beep(2093, 0.14), Q["alert"] + 0.14, 0.09, 0.1)
put(thud(56, 34, 0.6), Q["alert"] - 0.1, 0.4)

# ---------------- 10 spray: there, and only there ----------------
d_y = S("stop") - S("spray")
put(road(d_y) * adsr(int(d_y * SR), 0.2, 0.3), S("spray"), 0.055)
put(whoosh(0.8, 200, 3600, 0.5), S("spray") - 0.05, 0.14)
blip(1760)(Q["aag3"] + 2 * FR)
d_g = go + 1.2 - S("spray")
near_ = np.interp(np.arange(int(d_g * SR)) / SR + S("spray"), [S("spray"), Q["wahin"] - 0.2, Q["wahin"] + 0.6, go, go + 1.1], [0.35, 0.4, 1.0, 1.0, 0.12])
put(fire(d_g)[: int(d_g * SR)] * near_ * adsr(int(d_g * SR), 0.2, 0.2), S("spray"), 0.16)
put(whoosh(0.9, 120, 3000, 0.6), Q["wahin"] - 6 * FR, 0.2)
put(thud(54, 32, 0.8), Q["automatic"] - 0.1, 0.46)
put(click(1500, 0.05), go, 0.4)  # the valve
put(hiss(2.1), go, 0.17, 0.12)
put(norm(band(rng.standard_normal(int(1.7 * SR)), 300, 1500)) * adsr(int(1.7 * SR), 0.05, 1.0), go, 0.05)
put(thud(50, 30, 0.9, 0.15), Q["suppression"] - 0.1, 0.5)

# ---------------- 11 stop: hazard lamps, on to the shoulder, still ----------------
d_t = stand - S("stop")
n_t = int(d_t * SR)
put(road(d_t) * np.linspace(1, 0.05, n_t) ** 0.8 * adsr(n_t, 0.15, 0.1), S("stop"), 0.08)
tk = loc("stop", 10)
i = 0
while tk < S("arrive") - 0.05:  # the relay
    put(click(1900 if i % 2 == 0 else 1500, 0.03), tk, 0.17, 0.1)
    tk += 11 * FR
    i += 1
put(thud(58, 36, 0.6), Q["poora"] - 0.1, 0.42)
put(norm(band(rng.standard_normal(int(1.1 * SR)), 1200, 4200)) * adsr(int(1.1 * SR), 0.5, 0.3), stand - 1.3, 0.02)  # tyres on the gravel edge
put(thud(80, 46, 0.25, 0.3), stand, 0.22)

# ---------------- 12 arrive: home ----------------
bells(S("arrive") + 0.12, 6, 0.24, 0.06, 0.2)
put(norm(band(rng.standard_normal(int(1.7 * SR)), 300, 2600)) * np.linspace(1, 0.0, int(1.7 * SR)) ** 1.4 * adsr(int(1.7 * SR), 0.08, 0.2), S("arrive"), 0.045, 0.3)  # wet road under the tyres
put(thud(58, 36, 0.6), Q["gaadi4"] - 0.1, 0.42)
put(thud(76, 44, 0.24, 0.3), loc("arrive", 50), 0.16)

# ---------------- 13 door: the curtain, the lamp, the door ----------------
put(cloth(0.4), Q["chalane"] - 4 * FR, 0.055, 0.1)
put(thud(56, 34, 0.7), Q["chalane"] - 0.1, 0.44)
put(click(2400, 0.03), Q["hota"], 0.24, 0.1)  # the porch lamp
put(click(1500, 0.05), door0, 0.34, -0.1)  # the latch
put(thud(120, 70, 0.12, 0.4), door0, 0.14)
put(creak(0.8), door0 + 0.12, 0.02, -0.1)
put(whoosh(1.7, 160, 3200, 0.75), Q["gift"] - 4 * FR, 0.1)  # the light comes out
put(thud(56, 34, 0.7), Q["coming"] - 0.1, 0.42)
put(boom(1.6), Q["home"] - 0.05, 0.3)
put(thud(56, 34, 0.7), Q["safely2"] - 0.1, 0.38)

# ---------------- 14 end ----------------
bells(Q["merry"] - 0.02, 9, 0.22, 0.095, 0.0)
put(thud(58, 36, 0.6), Q["merry"] - 0.1, 0.42)
put(thud(56, 34, 0.7), Q["christmas2"] - 0.1, 0.42)
put(whoosh(1.2, 100, 3000, 0.4), Q["fireKnight"] - 0.45, 0.2)
put(boom(3.0), Q["fireKnight"], 0.6)
put(thud(52, 30, 1.2, 0.2), Q["fireKnight"], 0.3)
et = t_(DUR - Q["fireKnight"])
tone = (np.sin(2 * np.pi * 87.3 * et) + 0.5 * np.sin(2 * np.pi * 130.8 * et) + 0.25 * np.sin(2 * np.pi * 174.6 * et)) * adsr(len(et), 0.4, 1.4)
if not SFX_ONLY:
    put(norm(tone), Q["fireKnight"], 0.24)
put(thud(58, 36, 0.5), Q["num"], 0.24)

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
