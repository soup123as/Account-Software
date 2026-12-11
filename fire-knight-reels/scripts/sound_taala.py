"""Synthesise the "Do baar" (client script, the Protector) score + SFX, cued from src/taala/timing.ts.

usage: python3 scripts/sound_taala.py public/audio/taala-raw.wav
With the client's voiceover, scripts/taala_vo.sh runs this and mixes the voice over it.

The offsets below are the ones the scene files use (src/taala/scenes1.tsx and scenes2.tsx): when a picture
event moves there, move it here.

Every effect sits on the frame of its picture event (the lock's two pulls, the switch, the camera
flash, the unit's siren); a hit under an Anton word goes 0.1 s before the word.
A thing that appears on a word (the four tiles, the four question marks, the three chips, the alert
banner) starts two frames before the word is heard (ON_LEAD in src/taala/kit.tsx), so that it is
readable as the word starts. Its sound stays on the word itself: it marks the landing.
The instruments are the ones of scripts/sound_bed.py.
"""
import re
import sys

SFX_ONLY = "--sfx-only" in sys.argv  # no music: drop the pad, drone and tonal swells
import wave
import numpy as np

SR = 48000
# ---- read the cue sheet straight from the Remotion timing file ----
_ts = open(__file__.replace("scripts/sound_taala.py", "src/taala/timing.ts")).read()
def _block(name):
    body = re.search(name + r" = \{(.*?)\} as const", _ts, re.S).group(1)
    return {k: float(v) for k, v in re.findall(r"(\w+): ([0-9.]+)", body)}
Q = _block("CUE")
CUT = _block("CUTS")
DUR = round(CUT["finish"] * 30) / 30.0
N = int(SR * DUR)
rng = np.random.default_rng(23)
L = np.zeros(N)
R = np.zeros(N)
F = lambda frame: frame / 30.0  # frame -> seconds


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


S = lambda k: CUT[k]  # scene start (s)


def alarm_t3(d, f0=3100):
    """Smoke-alarm temporal-3 pattern: three beeps, then a pause."""
    out = np.zeros(int(d * SR))
    s = 0.0
    while s < d:
        for k in range(3):
            a = s + k * 0.42
            if a + 0.24 < d:
                x = beep(f0, 0.24) + 0.4 * beep(f0 * 1.005, 0.24)
                i = int(a * SR)
                out[i : i + len(x)] += x
        s += 0.42 * 3 + 0.75
    return out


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


def lockpull(at, gain=0.3):
    """A padlock jerked against its hasp."""
    put(clank(), at, gain * 0.55, 0.1)
    put(rattle(0.22), at + 0.01, gain * 0.5, 0.1)
    put(thud(120, 70, 0.16, 0.6), at, gain * 0.9)


def ping(at, gain=0.035):
    """The unit sensing: one soft, long note."""
    t = t_(0.9)
    put((np.sin(2 * np.pi * 1174.7 * t) + 0.3 * np.sin(2 * np.pi * 2349.3 * t)) * np.exp(-t * 5.5) * adsr(len(t), 0.004, 0.3), at, gain, 0.0)


# cut points inside scenes (frames, as the scene files compute them)
gasB = Q["wapas"] - 8 * FR  # back up in the lift
gasC = Q["check"] - 4 * FR  # the kitchen, the tube light
chk1 = Q["lights"] - 2 * FR
chk2 = Q["charger"] - 2 * FR
roomC = Q["fire"] - 10 * FR  # the whole room comes back
cutDoor = Q["activate"] + 9 * FR  # outside: the door is still locked
diveA = Q["andar"] - 12 * FR
diveB = Q["dekh"] + 2 * FR

# ---------------- score: dark pad Dm - Bb - F - C ----------------
BAR = 2.4
chords = [[50, 57, 62, 65], [46, 53, 58, 62], [41, 53, 57, 60], [48, 55, 60, 64]]
pad = np.zeros(N)
for b in range(int(DUR / BAR) + 1):
    for m in chords[b % 4]:
        x = note(hz(m), BAR + 0.9, a=0.9, r=1.0)
        i = int(b * BAR * SR)
        x = x[: max(0, N - i)]
        pad[i : i + len(x)] += x
pad = norm(band(pad, 40, 1800))
tt = np.arange(N) / SR
pts = [
    (0, 0.14), (1.0, 0.26), (S("lift"), 0.26), (S("gas") - 0.05, 0.22), (S("gas") + 0.05, 0.04), (Q["wapas"] - 0.2, 0.05), (Q["wapas"] + 0.4, 0.26),
    (S("checks"), 0.3), (S("leave"), 0.34), (Q["nikle"] + 0.2, 0.2), (S("still"), 0.14), (S("board"), 0.2), (Q["usko"], 0.26),
    (Q["problem"] - 0.5, 0.26), (Q["problem"] - 0.2, 0.0), (Q["yahi"], 0.0), (Q["hum"], 0.34), (Q["yaad"], 0.36), (Q["fire"] - 0.3, 0.28), (Q["wahi"], 0.2),
    (S("empty"), 0.18), (Q["khaali"] + 0.3, 0.04), (Q["smoke"], 0.07), (Q["ext"], 0.1), (S("product") - 0.5, 0.0), (S("product") + 0.1, 0.0),
    (Q["protector"], 0.5), (S("monitor"), 0.42), (S("respond"), 0.4), (Q["suppression"], 0.46), (cutDoor, 0.2), (S("lock"), 0.22), (Q["shayad"], 0.28),
    (Q["kiW"] + 0.2, 0.02), (Q["dekh"], 0.02), (Q["dekh"] + 0.4, 0.4), (S("end") - 0.2, 0.34), (Q["tp"], 0.45), (Q["logo"], 0.7), (DUR, 0.0),
]
def curve(points):
    """A gain curve through (seconds, gain) points, which must be in time order (np.interp does not check)."""
    xs = [p[0] for p in points]
    assert all(b > a for a, b in zip(xs, xs[1:])), "gain points out of order: %s" % [round(x, 2) for x in xs]
    return np.interp(tt, xs, [p[1] for p in points])


pad_g = curve(pts)
if not SFX_ONLY:
    L += pad * pad_g * 0.32
    R += pad * pad_g * 0.32

drone = norm(np.sin(2 * np.pi * 36.7 * tt) + 0.5 * np.sin(2 * np.pi * 55 * tt + 0.7))
dpts = [
    (0, 0.08), (1, 0.1), (S("gas"), 0.2), (Q["wapas"], 0.1), (S("leave"), 0.1), (S("still"), 0.2), (S("board"), 0.24), (Q["last"], 0.3), (S("problem"), 0.2),
    (Q["hum"], 0.12), (Q["fire"], 0.2), (S("empty"), 0.26), (Q["khaali"], 0.34), (S("product") - 0.3, 0.3), (S("product"), 0.08), (S("monitor"), 0.14),
    (S("respond"), 0.2), (Q["confirm2"], 0.28), (cutDoor, 0.2), (S("lock"), 0.14), (Q["kiW"], 0.2), (diveB, 0.34), (Q["yaNahi"], 0.2), (S("end"), 0.1), (Q["logo"], 0.1), (DUR, 0.0),
]
drone_g = curve(dpts)
if not SFX_ONLY:
    L += drone * drone_g
    R += drone * drone_g

# ---------------- 1 hook: the padlock, pulled twice ----------------
put(thud(58, 36, 0.6), 0.02, 0.42)
put(whoosh(2.2, 90, 2200, 0.7), 0.4, 0.14)
lockpull(Q["doW"] - 1 * FR)
lockpull(Q["baar"])
put(thud(58, 36, 0.5), Q["doW"] - 0.1, 0.36)

# ---------------- 2 lift: the floors count down ----------------
d_l = S("gas") - S("lift")
put(buzzhum(d_l, 100) * adsr(int(d_l * SR), 0.3, 0.05), S("lift"), 0.035, -0.1)
put(norm(band(rng.standard_normal(int(d_l * SR)), 300, 1400)) * adsr(int(d_l * SR), 0.4, 0.05), S("lift"), 0.012)
for fr_ in (round((Q["jaate"] - S("lift")) * 30) + 3, round((Q["thought"] - S("lift")) * 30) + 11):
    put(tick(1500, 0.05), loc("lift", fr_), 0.1, 0.0)
    put(beep(660, 0.05), loc("lift", fr_) + 0.01, 0.035)
put(thud(56, 34, 0.6), Q["ek"] - 0.1, 0.42)
put(powerdown(0.9), Q["thought"] - 4 * FR, 0.05)

# ---------------- 3 gas: the thought, the ride back up, the knob at OFF ----------------
put(thud(48, 30, 0.9, 0.15), S("gas"), 0.5)  # the hard cut into the dark kitchen; "GAS" rises on the same frame
put(thud(54, 32, 0.6), Q["ki"] - 0.1, 0.36)
put(whoosh(0.5, 200, 3000, 0.75), gasB - 0.12, 0.2)
d_u = gasC - gasB
put(buzzhum(d_u, 110) * adsr(int(d_u * SR), 0.1, 0.05), gasB, 0.04)
put(tick(1500, 0.05), gasB + d_u * 0.5, 0.09)
put(click(2600, 0.03), gasC, 0.35)  # the switch, and a tube light that never comes on at once
put(click(4200, 0.02), gasC + 3 * FR, 0.2)
put(click(4200, 0.02), gasC + 6 * FR, 0.22)
put(buzzhum(0.5, 100), gasC + 0.05, 0.03)
put(thud(58, 36, 0.5), Q["check"] - 0.1, 0.42)
blip(1397)(Q["check"] + 2 * FR)

# ---------------- 4 checks: three looks, a tick each ----------------
for cut in (S("checks"), chk1, chk2):
    put(whoosh(0.28, 500, 6000, 0.7), cut - 0.1, 0.13)
    put(thud(64, 40, 0.3), cut, 0.3)
put(click(2200, 0.035), Q["off"] - 1 * FR, 0.45)  # the last rocker goes off
put(thud(110, 70, 0.12, 0.5), Q["off"] - 1 * FR, 0.2)
blip(1568)(Q["unplugged"] + 4 * FR)
blip(1760)(Q["off"] + 3 * FR)
blip(1976)(Q["nikala"] + 4 * FR)

# ---------------- 5 leave: the bolt, the lock, two pulls, the door falls behind ----------------
put(click(1700, 0.05), loc("leave", 2), 0.4)
put(clank(), loc("leave", 2), 0.1)
t1 = Q["confirm"] + 2 * FR
lockpull(t1, 0.28)
lockpull(t1 + 7 * FR, 0.28)
put(thud(56, 34, 0.7), Q["finally"] - 0.1, 0.46)
put(whoosh(1.2, 100, 2600, 0.4), Q["finally"], 0.2)

# ---------------- 6 still on: each thing found by its own light ----------------
d_s = S("problem") - S("still")
put(norm(band(rng.standard_normal(int(d_s * SR)), 60, 500)) * adsr(int(d_s * SR), 1.0, 1.0), S("still"), 0.02)  # room tone
d_f = Q["wifi"] - Q["fridge"] + 0.4
put(buzzhum(d_f, 50) * adsr(int(d_f * SR), 0.25, 0.5), Q["fridge"] - 0.3, 0.06, -0.3)  # the compressor
put(thud(90, 55, 0.2, 0.4), Q["fridge"] - 0.3, 0.16, -0.3)
put(thud(56, 34, 0.6), Q["fridge"] - 0.1, 0.44)
put(whoosh(0.7, 150, 3000, 0.5), Q["wifi"] - 10 * FR - 0.05, 0.18)
put(thud(56, 34, 0.6), Q["wifi"] - 0.1, 0.42)
for i, dt in enumerate((0.0, 0.11, 0.19, 0.42, 0.5, 0.71, 0.93)):
    put(tick(4300 + 300 * (i % 3), 0.02), Q["router"] + dt, 0.035, 0.25)  # the router's lights
put(whoosh(0.65, 150, 3000, 0.5), Q["inverter"] - 8 * FR - 0.05, 0.18)
d_i = S("board") + 0.9 - Q["inverter"]
put(buzzhum(d_i, 100) * adsr(int(d_i * SR), 0.2, 0.7), Q["inverter"] - 0.2, 0.05, 0.2)  # the inverter's transformer
put(thud(56, 34, 0.6), Q["inverter"] - 0.1, 0.44)
put(click(1900, 0.04), Q["connected"], 0.22, 0.2)

# ---------------- 7 board: behind the sofa ----------------
put(whoosh(1.1, 100, 2400, 0.5), S("board"), 0.18)
put(riser(0.75), Q["sofa"] + 2 * FR, 0.05)  # the sofa turns to a ghost
put(thud(54, 32, 0.7), Q["chhupa"] - 0.1, 0.46)
put(whoosh(1.2, 120, 2800, 0.6), Q["usko"] - 12 * FR, 0.2)
put(thud(50, 30, 0.9, 0.15), Q["last"] - 0.1, 0.5)
d_b = S("problem") + 1.2 - Q["usko"]
put(buzzhum(d_b, 100) * adsr(int(d_b * SR), 0.6, 0.8), Q["usko"], 0.035, 0.1)  # a loaded board hums
put(crackle(d_b, 5), Q["usko"] + 0.2, 0.02, 0.1)

# ---------------- 8 problem: what was checked, and what was not ----------------
put(thud(48, 30, 1.0, 0.15), Q["problem"] - 0.1, 0.52)
for i, k in enumerate(("hum", "se", "waqt", "cheezon")):
    put(whoosh(0.3, 400, 5000, 0.7), Q[k] - 0.1, 0.11, -0.3 + 0.2 * i)
    put(thud(70, 44, 0.25), Q[k] + 0.03, 0.24, -0.3 + 0.2 * i)
for i, base in enumerate((1397, 1568, 1760, 1976)):
    blip(base, 0.06, -0.3 + 0.2 * i)(Q["check2"] + i * 5 * FR)
put(thud(56, 34, 0.7), Q["yaad"] - 0.1, 0.46)
put(whoosh(1.0, 100, 2400, 0.5), roomC - 0.1, 0.2)
for i, k in enumerate(("fire", "risk", "zaroori", "wahi")):
    put(tick(1700, 0.04), Q[k], 0.09, -0.4 + 0.27 * i)
    put(beep(740 - 60 * i, 0.09), Q[k] + 0.02, 0.05, -0.4 + 0.27 * i)  # each one a question, falling
put(thud(52, 32, 0.9, 0.15), Q["wahi"] - 0.1, 0.5)

# ---------------- 9 empty: nobody home ----------------
put(whoosh(1.1, 90, 2000, 0.5), S("empty"), 0.16)
put(boom(1.6), Q["khaali"] - 0.1, 0.4)
d_e = S("product") - 0.3 - Q["khaali"]
put(buzzhum(d_e, 100) * adsr(int(d_e * SR), 1.5, 0.3), Q["khaali"], 0.04, 0.2)
put(crackle(d_e, 9) * adsr(int(d_e * SR), 2.0, 0.3), Q["khaali"], 0.03, 0.2)
put(whoosh(0.8, 150, 3000, 0.5), Q["smoke"] - 10 * FR - 0.05, 0.18)
ring0 = Q["alarm"] - 1 * FR
d_a = S("product") - 0.25 - ring0
al = alarm_t3(d_a)
far = np.interp(np.arange(len(al)) / SR + ring0, [ring0, Q["ext"] - 0.3, Q["ext"] + 0.43, S("product") - 0.25], [1.0, 1.0, 0.4, 0.32])  # further off once the camera leaves it
put(band(al, 2400, 4200) * far * adsr(len(al), 0.005, 0.25), ring0, 0.085, -0.2)
put(thud(54, 32, 0.8), Q["sunega"] - 0.1, 0.46)
put(whoosh(0.75, 150, 3000, 0.5), Q["ext"] - 9 * FR - 0.05, 0.18)
put(thud(52, 32, 0.9, 0.15), Q["use"] - 0.1, 0.5)
put(boom(1.4), Q["kaun2"], 0.36)

# ---------------- 10 product ----------------
put(riser(0.7), S("product") - 0.75, 0.07)
put(whoosh(1.0, 150, 4000, 0.7), S("product") - 0.15, 0.3)
mt2 = t_(1.4)
if not SFX_ONLY:
    put(norm(sum(np.sin(2 * np.pi * f * mt2) * g for f, g in [(196, 1), (294, 0.5), (392, 0.3)])) * (mt2 / 1.4) ** 1.5 * adsr(len(mt2), 0.01, 0.3), Q["protector"], 0.14)
put(thud(56, 34, 0.7, 0.1), Q["protector"] - 0.1, 0.5)

# ---------------- 11 monitor: the unit on the ceiling ----------------
put(whoosh(1.0, 120, 3000, 0.5), S("monitor") - 0.25, 0.2)
for i, k in enumerate(("flame", "heat", "gas2")):
    put(tick(2400, 0.035), Q[k], 0.09)
    put(beep(1175 + 147 * i, 0.05), Q[k] + 0.04, 0.05, 0.2)
put(thud(58, 36, 0.6), Q["monitor"] - 0.1, 0.44)
p_ = Q["flame"] - 4 * FR
while p_ < Q["suppression"] - 0.4:  # sensing, until it acts
    if not (Q["alert"] - 0.5 < p_ < Q["photo"] - 0.3):
        ping(p_)
    p_ += 1.05

# ---------------- 12 respond: lock, alert, photo, the unit, the door ----------------
d_r = cutDoor - S("respond")
put(buzzhum(d_r, 100) * adsr(int(d_r * SR), 0.8, 0.05), S("respond"), 0.04, 0.2)
put(crackle(d_r, 8) * adsr(int(d_r * SR), 0.8, 0.05), S("respond"), 0.03, 0.2)
put(thud(54, 32, 0.8), Q["threat"] - 0.1, 0.46)
put(beep(880), Q["confirm2"] + 2 * FR, 0.11)  # the viewfinder locks
put(beep(1320), Q["confirm2"] + 2 * FR + 0.13, 0.11)
put(whoosh(0.45, 200, 3000, 0.6), Q["alert"] - 8 * FR - 0.05, 0.18)  # the phone comes up
bz = t_(0.22)
buzz = band(rng.standard_normal(len(bz)), 120, 300) * adsr(len(bz), 0.01, 0.05)
put(norm(buzz), Q["alert"], 0.22)  # the banner drops on "alert"
put(norm(buzz), Q["alert"] + 0.3, 0.22)
put(beep(1568, 0.09), Q["alert"] + 0.02, 0.09, 0.1)
put(beep(2093, 0.14), Q["alert"] + 0.14, 0.09, 0.1)
put(thud(56, 34, 0.6), Q["alert"] - 0.1, 0.42)
sh = Q["photo"] - 1 * FR  # the flash
put(click(2600, 0.025), sh, 0.5)
put(click(1700, 0.035), sh + 0.055, 0.4)
put(thud(100, 60, 0.14, 0.5), sh, 0.2)
put(thud(56, 34, 0.6), Q["photo"] - 0.1, 0.36)
put(whoosh(0.7, 150, 3200, 0.6), Q["aur4"] - 8 * FR, 0.2)  # up to the unit
act = Q["suppression"] - 3 * FR  # the unit acts: status light, siren, emergency light
put(click(1500, 0.05), act, 0.4)
put(thud(52, 32, 0.8, 0.1), act, 0.4)
put(tick(5200, 0.05), act + 0.15, 0.07, -0.2)  # the nozzles catch the light
put(tick(5600, 0.05), act + 0.3, 0.07, 0.2)
d_si = cutDoor - act
put(siren(d_si), act, 0.065)
put(thud(50, 30, 0.9, 0.15), Q["automatically"] - 0.1, 0.5)
# outside: the same siren through a closed door, until the light under it goes
d_o = S("lock") + 0.55 - cutDoor
far_s = band(siren(d_o + 0.2), 180, 620)[: int(d_o * SR)]
put(norm(far_s) * adsr(int(d_o * SR), 0.01, 0.5), cutDoor, 0.07)
put(thud(46, 30, 0.9, 0.1), cutDoor, 0.46)

# ---------------- 13 lock: the lock, the viewer, and through it ----------------
put(whoosh(1.1, 100, 2600, 0.6), S("lock") + 0.1, 0.18)
lockpull(Q["taala2"] - 1 * FR, 0.3)
lockpull(Q["taala2"] + 7 * FR, 0.3)
put(thud(56, 34, 0.6), Q["taala2"] - 0.1, 0.4)
put(whoosh(1.3, 120, 3000, 0.55), Q["shayad"] - 8 * FR, 0.2)
put(riser(diveB - diveA), diveA, 0.1)
put(whoosh(diveB - diveA + 0.1, 200, 6000, 0.9), diveA, 0.22)
put(boom(2.2), diveB, 0.6)
put(thud(50, 30, 1.0, 0.15), Q["dekh"] - 0.1, 0.44)
p_ = diveB + 0.3
while p_ < S("end") - 0.6:
    ping(p_, 0.04)
    p_ += 1.05

# ---------------- 14 end ----------------
put(whoosh(1.0, 120, 3000, 0.5), S("end") - 0.35, 0.2)
put(thud(56, 34, 0.7), Q["tp"] - 0.1, 0.44)
put(whoosh(1.6, 100, 3000, 0.3), Q["logo"] - 0.5, 0.26)
put(boom(3.0), Q["logo"], 0.6)
put(thud(52, 30, 1.2, 0.2), Q["logo"], 0.3)
et = t_(DUR - Q["logo"])
tone = (np.sin(2 * np.pi * 73.4 * et) + 0.5 * np.sin(2 * np.pi * 110 * et) + 0.25 * np.sin(2 * np.pi * 146.8 * et)) * adsr(len(et), 0.4, 1.6)
if not SFX_ONLY:
    put(norm(tone), Q["logo"], 0.28)
put(thud(58, 36, 0.5), Q["num"], 0.28)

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
