"""Comodo real-demo reel: the score, the effects and the demo clips' own sound, cued from src/demo/timing.ts.

usage: python3 scripts/sound_demo.py public/audio/demo-raw.wav [--sfx-only]
scripts/demo_mix.sh runs this and masters the result (public/audio/demo-mix.wav, the composition's audio).

Three layers:
  1. the bed: the dark pad and drone of the other reels. It steps back while a real take plays and is silent
     from "Aur ab dekhiye" until the unit has answered, so the discharge is heard on its own;
  2. effects on the drawn board's picture events, each on the frame of its event: the breaker's lever, the
     tube light's starter, the door, the gold tick, the viewfinder's lock, the hum of the hot terminal;
  3. the client's clips' own sound, under the window, from the same in-points as the picture (the numbers
     below are the ones src/demo/scenes.tsx computes: when a cut moves there, move it here).

The clips' sound is real and is only levelled: one gain per shot (TAKE dB for the two takes), and the quiet
stretch before a discharge is lifted (PRE dB), coming back down just before the unit acts. No effect is laid over
a discharge: what is heard there is what the phone recorded. In both clips the discharge is heard before
it is seen in the frame, as recorded: 0.11 s before in the outdoor take, 0.29 s in the indoor one (measured
on the prepared shots: the level steps up about 20 dB).

A hit under an Anton word goes 0.1 s before the word (the frame the word starts to rise).
"""
import re
import subprocess
import sys
import wave

import numpy as np

SFX_ONLY = "--sfx-only" in sys.argv  # no music: drop the pad, the drone and the tonal swells
SR = 48000
HERE = __file__.replace("scripts/sound_demo.py", "")
_ts = open(HERE + "src/demo/timing.ts").read()


def _block(name):
    body = re.search(name + r" = \{(.*?)\} as const", _ts, re.S).group(1)
    return {k: float(v) for k, v in re.findall(r"(\w+): ([0-9.]+)", body)}


Q = _block("CUE")
CUT = _block("CUTS")
fr = lambda s: int(np.floor(s * 30 + 0.5))  # JavaScript's Math.round, as in timing.ts
M = {k: fr(v) for k, v in CUT.items()}  # scene starts, in frames
G = lambda k: fr(Q[k])  # the frame a cue is heard on
T = lambda frame: frame / 30.0  # frame -> seconds
DUR = M["finish"] / 30.0
N = int(SR * DUR)
rng = np.random.default_rng(31)
L = np.zeros(N)
R = np.zeros(N)
FR = 1 / 30.0


def t_(d):
    return np.arange(int(d * SR)) / SR


def band(x, lo, hi):
    """Static FFT band-pass."""
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    m = ((f >= lo) & (f <= hi)).astype(float)
    m = np.convolve(m, np.hanning(31) / np.hanning(31).sum(), mode="same")
    return np.fft.irfft(X * m, n=len(x))


def norm(x):
    p = np.max(np.abs(x)) or 1
    return x / p


def put(x, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N or i < 0:
        return
    x = x[: N - i]
    gl = gain * np.sqrt((1 - pan) / 2) * np.sqrt(2)
    gr = gain * np.sqrt((1 + pan) / 2) * np.sqrt(2)
    L[i : i + len(x)] += x * gl
    R[i : i + len(x)] += x * gr


def adsr(n, a, r):
    t = np.arange(n) / SR
    d = n / SR
    return np.clip(np.minimum(t / max(a, 1e-4), (d - t) / max(r, 1e-4)), 0, 1)


# ---------------- instruments (the ones of scripts/sound_taala.py) ----------------
def thud(f0=58, f1=36, d=0.55, click=0.25):
    t = t_(d)
    f = f1 + (f0 - f1) * np.exp(-t * 18)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7)
    n = band(rng.standard_normal(len(t)), 200, 3000) * np.exp(-t * 80)
    return norm(x + click * norm(n))


def boom(d=2.6):
    t = t_(d)
    f = 30 + 30 * np.exp(-t * 6)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6)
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


def rattle(d=0.9):
    tt_ = t_(d)
    x = rng.standard_normal(len(tt_)) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 22 * tt_)))
    return norm(band(x, 400, 5000)) * adsr(len(tt_), 0.01, 0.5)


def riser(d):
    t = t_(d)
    n = rng.standard_normal(len(t))
    x = np.zeros_like(t)
    for i in range(5):
        lo = 200 * (2**i)
        x += band(n, lo, lo * 2) * np.clip((t / d) * 5 - i, 0, 1)
    tone = np.sin(2 * np.pi * np.cumsum(110 + 330 * (t / d) ** 2) / SR) * 0.35
    return norm(x * (t / d) ** 1.5 + tone * (t / d))


def note(f, d, a=0.6, r=0.8, partials=((1, 1), (2, 0.35), (3, 0.18), (4, 0.08))):
    t = t_(d)
    x = sum(g * (np.sin(2 * np.pi * f * k * t) + np.sin(2 * np.pi * f * k * 1.004 * t + 1.3)) for k, g in partials)
    return x * adsr(len(t), a, r)


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def click(f=4000, d=0.03):
    return norm(band(rng.standard_normal(int(d * SR)), f * 0.5, f * 2)) * np.exp(-t_(d) * 120)


def crackle(d, dens=40):
    x = np.zeros(int(d * SR))
    for _ in range(int(d * dens)):
        i = rng.integers(0, len(x) - 400)
        x[i : i + 400] += rng.standard_normal(400) * np.exp(-np.arange(400) / 60) * rng.uniform(0.2, 1)
    return norm(band(x, 800, 9000))


def buzzhum(d, f0=100):
    tt_ = t_(d)
    x = np.sin(2 * np.pi * f0 * tt_) + 0.6 * np.sin(2 * np.pi * 2 * f0 * tt_) + 0.3 * np.sign(np.sin(2 * np.pi * f0 * tt_))
    return norm(x) * adsr(len(tt_), 0.3, 0.3)


def blip(base, at, gain=0.07, pan=0.15):
    """The gold tick: two short rising notes."""
    put(beep(base, 0.06), at, gain, pan)
    put(beep(base * 4 / 3, 0.1), at + 0.07, gain, pan)


def lever(at, gain=0.5):
    """A breaker's lever thrown up: the spring's snap, the toggle against its stop, the case."""
    put(click(2400, 0.035), at, gain)
    put(click(1300, 0.05), at + 0.012, gain * 0.7)
    put(thud(140, 80, 0.14, 0.6), at + 0.005, gain * 0.55)
    put(tick(900, 0.06), at + 0.02, gain * 0.25)


def tube(at, gain=1.0):
    """A tube light's starter (the picture: on, out, on, out, on) and the choke's short buzz."""
    for df, g in ((0, 0.2), (2, 0.14), (5, 0.16)):
        put(click(4200, 0.02), at + df * FR, g * gain)
    put(buzzhum(0.55, 100), at, 0.03 * gain)


def hit(k, gain=0.4, f0=56, d=0.6):
    """The thud under an Anton word: 0.1 s before the word is heard."""
    put(thud(f0, f0 * 0.6, d), Q[k] - 0.1, gain)


# ---------------- the picture's own frames (src/demo/scenes.tsx) ----------------
UNIT_LEN, LIGHT_LEN, B_HIT, A_HIT = 94, 115, 582, 60
A2, T1, T2, CL, EN = M["intro"], M["take1"], M["take2"], M["close"], M["end"]
reset = G("reset")  # the lever goes up
slam = G("solve")  # the door lands
inA = G("par") - 4  # the push to the lever (50 frames)
outA = M["solved"] - 6  # the pull back (58 frames)
inX = G("cabinet") - 8  # the push through the door (62 frames)
lock1 = G("andar") + 2  # the viewfinder locks on the terminal
cutCard = G("yeh") - 2  # the render on its card
uOpen = max(A2, cutCard - UNIT_LEN)
uFrom = max(0, UNIT_LEN - (cutCard - A2))
cutB = G("jab") - 3  # the lighter at the rags
lFrom = max(0, min(4, LIGHT_LEN - (T1 - cutB)))
bFrom = max(0, B_HIT - (G("responds") - T1))  # the mist arrives on "responds"
aFrom = max(0, A_HIT - (G("flame2") - T2))  # the discharge starts on "flame"
reset2 = G("reset2")
upC = G("lekin") - 6  # the close: up to the terminal (58 frames)
lock2 = G("kya")

# ---------------- score: dark pad Dm - Bb - F - C ----------------
tt = np.arange(N) / SR


def curve(points):
    """A gain curve through (seconds, gain) points, which must be in time order (np.interp does not check)."""
    xs = [p[0] for p in points]
    assert all(b > a for a, b in zip(xs, xs[1:])), "gain points out of order: %s" % [round(x, 2) for x in xs]
    return np.interp(tt, xs, [p[1] for p in points])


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
S = lambda k: CUT[k]
pad_g = curve([
    (0, 0.14), (1.0, 0.26), (T(reset) - 0.25, 0.24), (T(reset) - 0.05, 0.1), (T(reset) + 0.5, 0.28), (S("solved"), 0.3), (T(slam) - 0.1, 0.32), (T(slam) + 0.1, 0.2),
    (S("inside"), 0.22), (Q["cabinet"], 0.14), (Q["rahaToh"] + 0.3, 0.1), (S("talk") + 0.2, 0.26), (Q["sirf"], 0.32), (S("intro") - 0.2, 0.24), (S("intro") + 0.3, 0.3),
    (T(cutCard) - 0.2, 0.26), (Q["comodo2"], 0.46), (Q["automatic"], 0.4), (Q["system"] + 0.4, 0.34), (T(cutB), 0.26), (Q["respond"], 0.28),
    (S("take1") - 0.2, 0.24), (S("take1") + 1.0, 0.1), (Q["comodo3"], 0.1), (Q["system3"], 0.12), (Q["saktaHai"] + 0.2, 0.1), (Q["aur3"] - 0.15, 0.0),
    (Q["responds"] + 0.9, 0.0), (Q["suppression2"] + 0.4, 0.22), (S("take2") - 0.1, 0.2), (S("take2") + 0.4, 0.08), (Q["flame2"] + 1.0, 0.08), (Q["without"], 0.2),
    (S("close") - 0.3, 0.24), (S("close") + 0.2, 0.18), (T(reset2) + 0.4, 0.26), (Q["lekin"], 0.2), (Q["important"] - 0.1, 0.3), (S("end") - 0.2, 0.3),
    (Q["tp"], 0.45), (Q["logo"], 0.7), (DUR, 0.0),
])
if not SFX_ONLY:
    L += pad * pad_g * 0.32
    R += pad * pad_g * 0.32

drone = norm(np.sin(2 * np.pi * 36.7 * tt) + 0.5 * np.sin(2 * np.pi * 55 * tt + 0.7))
drone_g = curve([
    (0, 0.1), (1, 0.14), (T(reset), 0.14), (T(reset) + 0.4, 0.06), (S("inside"), 0.1), (Q["cabinet"], 0.24), (Q["rahaToh"], 0.3), (S("talk") + 0.3, 0.14), (S("intro"), 0.08),
    (T(cutCard), 0.06), (T(cutB), 0.08), (S("take1"), 0.1), (Q["comodo3"], 0.16), (Q["system3"], 0.2), (Q["aur3"], 0.24), (Q["responds"] - 0.25, 0.26), (Q["responds"] + 0.1, 0.0),
    (Q["suppression2"], 0.06), (S("take2"), 0.1), (Q["flame2"] - 0.2, 0.2), (Q["flame2"] + 0.2, 0.0), (Q["without"], 0.06), (S("close"), 0.14), (Q["lekin"], 0.24),
    (Q["importantHai"], 0.3), (S("end"), 0.1), (Q["logo"], 0.1), (DUR, 0.0),
])
if not SFX_ONLY:
    L += drone * drone_g
    R += drone * drone_g

# ---------------- act 1: the board ----------------
# the poster, and a torch on a dead board
put(thud(58, 36, 0.6), 0.02, 0.42)
put(whoosh(1.6, 90, 2200, 0.7), 0.3, 0.1)
# "reset": the lever, then the room's tube light
lever(T(reset) - 0.5 * FR)
tube(T(reset + 3))
put(whoosh(1.5, 120, 2600, 0.6), T(inA), 0.16)  # in to the lever, on "par trip hui kyun"
put(thud(54, 32, 0.7), Q["kyun"] - 0.1, 0.34)
# "Power wapas aa gayi": back to the whole box, and the door is swung shut on "solve"
put(whoosh(1.7, 100, 2400, 0.45), T(outA), 0.18)
hit("problem", 0.38)
put(whoosh(0.5, 200, 2600, 0.9), T(slam - 15), 0.2)
put(thud(120, 60, 0.3, 0.7), T(slam), 0.55)  # sheet steel on its frame
put(rattle(0.25), T(slam) + 0.01, 0.16)
put(clank(), T(slam), 0.07)
blip(1568, T(slam + 2) + 0.03, 0.08)
# "cabinet ke andar": through the door; the terminal that is still heating
put(riser(T(inX + 62) - T(inX) - 0.5), T(inX), 0.06)
put(whoosh(1.9, 110, 3000, 0.6), T(inX), 0.2)
hit("cabinet", 0.44, 54, 0.8)
put(beep(880), T(lock1), 0.1)
put(beep(1320), T(lock1) + 0.13, 0.1)
d_h = T(A2 + 5) - Q["cabinet"]
put(buzzhum(d_h, 100) * adsr(int(d_h * SR), 0.9, 0.25), Q["cabinet"], 0.045, 0.1)  # a loose connection hums
put(crackle(d_h, 6) * adsr(int(d_h * SR), 1.2, 0.25), Q["cabinet"] + 0.1, 0.022, 0.1)
put(thud(50, 30, 0.9, 0.15), Q["rahaToh"] - 0.1, 0.3)
hit("sirf", 0.4)

# ---------------- act 2: the real demo ----------------
put(whoosh(0.6, 150, 3000, 0.5), T(A2) - 0.25, 0.2)  # the dip, and the window comes up
put(thud(60, 38, 0.4), T(A2), 0.3)
put(whoosh(0.7, 300, 5000, 0.35), T(uOpen), 0.14)
put(tick(2400, 0.035), T(uOpen + 45 - uFrom), 0.08, -0.3)  # the name on the unit
hit("real", 0.42)
# the render on its card
put(thud(64, 40, 0.35), T(cutCard), 0.34)
put(whoosh(0.9, 200, 4500, 0.6), T(cutCard) - 0.1, 0.16)
mt = t_(1.4)
if not SFX_ONLY:
    put(norm(sum(np.sin(2 * np.pi * f * mt) * g for f, g in [(196, 1), (294, 0.5), (392, 0.3)])) * (mt / 1.4) ** 1.5 * adsr(len(mt), 0.01, 0.3), Q["comodo2"], 0.12)
hit("comodo2", 0.46, 56, 0.7)
hit("and", 0.36)
# the real fire: the lighter, then the two takes. Cuts inside the window are plain cuts.
put(thud(64, 40, 0.3), T(cutB), 0.3)
put(tick(2400, 0.035), T(cutB + 3), 0.07, 0.3)
hit("actually", 0.38)
hit("respond", 0.4)
put(thud(64, 40, 0.3), T(T1), 0.26)
for k, g in (("ignition", 0.3), ("small", 0.26), ("early", 0.3), ("monitor", 0.3), ("verify", 0.3), ("automatic2", 0.32)):
    hit(k, g)
put(thud(52, 32, 0.8, 0.1), Q["comodo4"] - 0.1, 0.36)  # "COMODO" - and the discharge itself is left alone
hit("risk", 0.34)
put(thud(64, 40, 0.3), T(T2), 0.26)
hit("real2", 0.36)
hit("knock", 0.3)
hit("open", 0.36)

# ---------------- close: the same board ----------------
put(whoosh(0.6, 150, 3000, 0.5), T(CL) - 0.25, 0.2)
put(thud(58, 36, 0.5), T(CL), 0.3)
lever(T(reset2) - 0.5 * FR)
tube(T(reset2 + 3))
hit("easy", 0.4)
put(riser(1.3), T(upC), 0.05)
put(whoosh(1.8, 110, 3000, 0.6), T(upC), 0.2)
put(beep(880), T(lock2), 0.1)
put(beep(1320), T(lock2) + 0.13, 0.1)
d_c = T(EN + 4) - Q["lekin"]
put(buzzhum(d_c, 100) * adsr(int(d_c * SR), 0.8, 0.25), Q["lekin"], 0.05, 0.1)
put(crackle(d_c, 7) * adsr(int(d_c * SR), 1.0, 0.25), Q["lekin"] + 0.1, 0.025, 0.1)
put(thud(50, 30, 1.0, 0.15), Q["important"] - 0.1, 0.46)

# ---------------- end ----------------
put(whoosh(1.0, 120, 3000, 0.5), T(EN) - 0.35, 0.2)
put(thud(56, 34, 0.7), Q["tp"] - 0.1, 0.44)
put(whoosh(1.6, 100, 3000, 0.3), Q["logo"] - 0.5, 0.26)
put(boom(3.0), Q["logo"], 0.6)
put(thud(52, 30, 1.2, 0.2), Q["logo"], 0.3)
et = t_(DUR - Q["logo"])
if not SFX_ONLY:
    put(norm((np.sin(2 * np.pi * 73.4 * et) + 0.5 * np.sin(2 * np.pi * 110 * et) + 0.25 * np.sin(2 * np.pi * 146.8 * et)) * adsr(len(et), 0.4, 1.6)), Q["logo"], 0.28)
put(thud(58, 36, 0.5), Q["num"], 0.28)

# ---------------- the clips' own sound ----------------
TAKE = -5.0  # dB: a take's sound against the bed (a discharge peaks at -4 dBFS as recorded)
PRE = 13.0  # dB: the lift of the quiet stretch before a discharge, on top of TAKE


def clip(shot):
    """The shot's own sound as recorded: stereo float, 48 kHz."""
    p = subprocess.run(["ffmpeg", "-v", "error", "-i", HERE + "public/demo/%s.mp4" % shot, "-vn", "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True)
    return np.frombuffer(p.stdout, dtype="<f4").reshape(-1, 2).astype(np.float64)


def lay(shot, at_f, from_f, len_f, gain_db=0.0, lift_until=None, fin=0.008, fout=0.008):
    """`len_f` frames of a shot from its frame `from_f`, at reel frame `at_f`.
    `lift_until` (a frame of the shot): the sound before it is lifted by PRE dB, back to 0 dB over the 0.25 s before it."""
    x = clip(shot)
    a, n = int(from_f * SR / 30), int(len_f * SR / 30)
    x = x[a : a + n]
    g = np.full(len(x), 10 ** (gain_db / 20))
    if lift_until is not None:
        ts = np.arange(len(x)) / SR + from_f / 30.0
        e = lift_until / 30.0
        g *= 10 ** (np.interp(ts, [e - 0.45, e - 0.2], [PRE, 0.0]) / 20)
    g *= np.clip(np.arange(len(x)) / (fin * SR), 0, 1) * np.clip((len(x) - np.arange(len(x))) / (fout * SR), 0, 1)
    i = int(at_f * SR / 30)
    m = min(len(x), N - i)
    L[i : i + m] += x[:m, 0] * g[:m]
    R[i : i + m] += x[:m, 1] * g[:m]
    pk = 20 * np.log10(np.max(np.abs(x * g[:, None])) + 1e-9)
    rms = 20 * np.log10(np.sqrt(np.mean((x * g[:, None]) ** 2)) + 1e-9)
    print("  %-8s reel %5d-%5d (%.2f-%.2f s) from shot frame %3d: peak %.1f dBFS, rms %.1f dBFS" % (shot, at_f, at_f + len_f, at_f / 30, (at_f + len_f) / 30, from_f, pk, rms))


print("clip sound:")
lay("a_unit", uOpen, uFrom, cutCard - uOpen, gain_db=-8.0, fin=0.2)  # after the test: the room, quietly
lay("b_light", cutB, lFrom, T1 - cutB, gain_db=4.0)  # the lighter's flint is its loudest sound (-9.6 dBFS as recorded)
lay("b_take", T1, bFrom, T2 - T1, gain_db=TAKE, lift_until=B_HIT - 5)  # the discharge is heard from frame 578 of the shot
lay("a_take", T2, aFrom, CL - T2, gain_db=TAKE, lift_until=A_HIT - 9, fout=0.2)  # ... and from frame 51 here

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
print("frames: reset %d, door %d, x-ray push %d, lock %d | window %d, card %d, lighter %d, take 1 %d (from %d), take 2 %d (from %d) | close %d, reset %d, lock %d | end %d" % (
    reset, slam, inX, lock1, uOpen, cutCard, cutB, T1, bFrom, T2, aFrom, CL, reset2, lock2, EN))
