"""Synthesise the Corporate Owners (Monday presentation; the Comodo) score + SFX, cued from src/corp/timing.ts.

Every effect sits on the picture event it belongs to, and the picture events sit on the spoken words
(the cue sheet has one cue per word). A hit under an Anton word lands 0.1 s before the word is heard,
which is when the word starts rising (HIT_LEAD = 3 frames in src/fk/ui.tsx).

usage: python3 scripts/sound_corp.py public/audio/corp-raw.wav
Then loudness-normalise with ffmpeg (see scripts/render.sh).
"""
import re
import sys

SFX_ONLY = "--sfx-only" in sys.argv  # no music: drop the pad, drone and tonal swells
import wave
import numpy as np

SR = 48000
# ---- read the cue sheet straight from the Remotion timing file ----
_ts = open(__file__.replace("scripts/sound_corp.py", "src/corp/timing.ts")).read()
def _block(name):
    body = re.search(name + r" = \{(.*?)\} as const", _ts, re.S).group(1)
    return {k: float(v) for k, v in re.findall(r"(\w+): ([0-9.]+)", body)}
Q = _block("CUE")
CUT = _block("CUTS")
DUR = round(CUT["finish"] * 30) / 30.0
N = int(SR * DUR)
rng = np.random.default_rng(11)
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
pad_g = np.interp(
    tt,
    [0, 1.0, S("monday"), Q["aaj"], S("problem"), Q["server"] - 0.3, S("normal"), Q["laptop"], S("down"), Q["phir"] + 0.6, Q["network"], S("stakes"), S("fault"), Q["jo2"], S("product") - 0.05, S("product") + 0.4, S("system"), Q["threat"], Q["suppression"] + 1.0, S("sign"), S("business"), S("end"), Q["logo"], DUR],
    [0.14, 0.26, 0.34, 0.44, 0.28, 0.16, 0.4, 0.42, 0.3, 0.1, 0.0, 0.16, 0.2, 0.1, 0.0, 0.5, 0.36, 0.2, 0.34, 0.3, 0.5, 0.5, 0.7, 0],
)
if not SFX_ONLY:
    L += pad * pad_g * 0.32
    R += pad * pad_g * 0.32

drone = norm(np.sin(2 * np.pi * 36.7 * tt) + 0.5 * np.sin(2 * np.pi * 55 * tt + 0.7))
drone_g = np.interp(tt, [0, 1, S("problem"), S("normal"), S("down"), Q["network"], S("fault"), S("product"), S("system"), S("sign"), S("business"), Q["logo"], DUR], [0.16, 0.2, 0.3, 0.1, 0.16, 0.34, 0.36, 0.12, 0.26, 0.2, 0.1, 0.1, 0])
if not SFX_ONLY:
    L += drone * drone_g
    R += drone * drone_g


def sizzle(d, g=1.0):
    t = t_(d)
    x = band(rng.standard_normal(len(t)), 2500, 11000) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 3.1 * t + rng.uniform(0, 6))))
    return norm(x) * adsr(len(t), 0.05, d * 0.4) * g


def bell(f=2637, d=0.9):
    t = t_(d)
    return norm(np.sin(2 * np.pi * f * t) * np.exp(-t * 6) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 9))


def ignite():
    t = t_(0.5)
    return norm(band(rng.standard_normal(len(t)), 150, 2500) * np.exp(-t * 9)) + 0.5 * thud(70, 40, 0.5, 0.1)[: len(t)]


def murmur(d):
    """A room with people in it, far off."""
    t = t_(d)
    x = band(rng.standard_normal(len(t)), 250, 1400) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * t) ** 2)
    return norm(x) * adsr(len(t), 0.2, 0.3)


def heart(a, b, step=0.7, g=1.0):
    hb = a
    while hb < b:
        put(thud(50, 32, 0.3, 0.0), hb, 0.26 * g)
        put(thud(44, 30, 0.3, 0.0), hb + 0.17, 0.16 * g)
        hb += step


def chime(fs, d=0.5, gap=0.11):
    """Soft interface chime: a few sine notes, each ringing out."""
    out = np.zeros(int((d + gap * len(fs)) * SR))
    for i, f in enumerate(fs):
        t = t_(d)
        x = (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t)) * np.exp(-t * 9) * np.clip(t / 0.004, 0, 1)
        j = int(i * gap * SR)
        out[j : j + len(x)] += x
    return norm(out)


def hit(k, g=0.42, f0=54, f1=32, d=0.8, c=0.2):
    """The thud under an Anton word: 0.1 s before the word is heard, when it starts rising."""
    put(thud(f0, f1, d, c), Q[k] - 0.1, g)


def cutto(t, g=1.0):
    """A hard shot change: a short whoosh into a low thud on the cut."""
    put(whoosh(0.3, 300, 5000, 0.7), t - 0.09, 0.2 * g)
    put(thud(60, 36, 0.35), t, 0.34 * g)


F3 = 3 / 30.0  # shots cut three frames before their first word
F4 = 4 / 30.0

# ---------------- 1 hook: the tower at night, one window glowing ----------------
put(thud(58, 36, 0.6), 0.02, 0.44)
heart(0.12, S("monday") - 0.2, 0.8)  # the glow breathing
put(whoosh(1.9, 90, 2500, 0.55), 0.25, 0.2)  # the camera pulls back off the window
put(thud(54, 32, 0.7), Q["thisW"] - 0.05, 0.3)

# ---------------- 2 monday ----------------
hit("monday", 0.42)
put(chime([587.3, 880.0], 0.9, 0.16), Q["morning"] + 0.05, 0.05, 0.2)  # sunrise
put(whoosh(1.5, 120, 3500, 0.75), Q["aaj"] - 1.35, 0.2)  # in through the window
put(murmur(S("problem") - Q["aaj"] + 0.3), Q["aaj"] - 0.3, 0.05)
hit("biggest", 0.44)
hit("presentation", 0.36, 58, 36, 0.5)
put(tick(2400, 0.035), Q["team"], 0.09)
put(thud(60, 36, 0.35), Q["team"] + 0.03, 0.3)  # the light comes up on the team
put(chime([659.3, 987.8], 0.5, 0.1), Q["pres2"] - 0.08, 0.07, -0.2)  # the display wakes
put(thud(60, 36, 0.35), Q["pres2"] + 0.03, 0.26)
put(chime([1318.5, 1568.0], 0.4, 0.09), Q["client2"] - 0.08, 0.06, -0.2)  # "joining in 10 min"
put(thud(60, 36, 0.35), Q["client2"] + 0.03, 0.26)

# ---------------- 3 problem ----------------
hit("problem", 0.46, 52, 32, 0.9, 0.1)
hit("pata", 0.42)
IN = Q["server"] - 8 / 30.0  # the cut into the room
cutto(IN, 1.1)
put(buzzhum(S("normal") - IN, 50), IN, 0.05)  # mains hum: the cabinet
hit("electrical", 0.42)
put(tick(1800, 0.04), Q["electrical"] - 0.12, 0.1)  # the viewfinder closes on the cabinet
put(whoosh(1.0, 100, 3000, 0.6), Q["cabinet"] - 0.3, 0.2)  # the door goes clear, the camera goes in
put(whoosh(1.1, 90, 2500, 0.6), Q["connection"] - 0.3, 0.24)  # down to the connection
heart(Q["connection"] + 0.5, S("normal") - 0.1, 0.72)
put(tick(2200, 0.04), Q["connection"] + 16 / 30.0, 0.1)  # the tag
put(beep(1320, 0.05), Q["connection"] + 16 / 30.0 + 0.02, 0.04, 0.2)
hit("heat", 0.46, 52, 32, 0.9, 0.1)
put(sizzle(S("normal") - Q["connection"], 1.0), Q["connection"], 0.035, 0.2)  # it is warm, and has been all night

# ---------------- 4 normal ----------------
put(murmur(Q["laptop"] - S("normal")), S("normal"), 0.06)
hit("perfectly", 0.42)
DESK = Q["laptop"] - 7 / 30.0
cutto(DESK, 0.8)
put(chime([523.3, 784.0, 1046.5], 0.6, 0.09), Q["laptop"] - 0.08, 0.07, -0.2)  # the laptop wakes
for i in range(3):
    put(beep(1175 + i * 196, 0.05), Q["wifi"] - 0.05 + i * 0.13, 0.05, 0.3)  # the three arcs
put(tick(2400, 0.035), Q["wifi"] - 0.05, 0.08, 0.3)
put(whoosh(0.5, 300, 3000, 0.8), Q["coffee"] - 0.1, 0.08, 0.5)  # the cup slides in
put(thud(120, 70, 0.16, 0.5), Q["coffee"] + 0.5, 0.16, 0.4)  # and is set down
put(click(2600, 0.03), Q["coffee"] + 0.5, 0.14, 0.4)

# ---------------- 5 down ----------------
put(thud(52, 32, 0.9, 0.1), Q["phir"] - 0.1, 0.44)
put(riser(Q["network"] - Q["suddenly"] - 0.15), Q["suddenly"], 0.07)
put(powerdown(1.2), Q["network"] - 0.05, 0.2)
hit("network", 0.5, 50, 30, 1.0, 0.1)
put(beep(392, 0.14), Q["down"] - 0.02, 0.07)  # the laptop's error tone
put(beep(294, 0.2), Q["down"] + 0.14, 0.07)
RACK = Q["systems"] - F4
cutto(RACK, 1.0)
put(buzzhum(Q["aur"] - F4 - RACK, 50), RACK, 0.05)
put(powerdown(1.8), Q["systems"], 0.2)  # the racks spin down
for i in range(7):
    put(click(2200 - i * 150, 0.03), Q["systems"] + 0.05 + i * 0.13, 0.12, -0.3 + (i % 3) * 0.2)  # LEDs going out
hit("systems", 0.46)
DOOR = Q["aur"] - F4
cutto(DOOR, 1.0)
put(crackle(S("stakes") + (Q["client3"] - S("stakes")) - DOOR, 22), DOOR, 0.06)  # fire behind the door, until the cut to the client
put(riser(Q["smoke"] - Q["aur"] - 0.1), Q["aur"], 0.07)
put(boom(1.8), Q["smoke"] - 0.1, 0.54)  # "SMOKE."

# ---------------- 6 stakes ----------------
hit("it", 0.44)
put(whoosh(0.25, 800, 6000, 0.7), Q["nahi"] - 0.07, 0.16)  # the strike through "IT ISSUE"
put(thud(58, 36, 0.4), Q["nahi"] - 0.04, 0.3)
for k in ("client3", "team2", "operations"):
    cutto(Q[k] - F3, 1.0)
put(beep(440, 0.22), Q["client3"] + 0.25, 0.035)  # the client's waiting tone
put(beep(440, 0.22), Q["client3"] + 0.58, 0.035)  # both tones inside the client's shot (it is under a second long)
put(murmur(Q["operations"] - Q["team2"]), Q["team2"] - F3, 0.05)
for i in range(3):
    put(click(2400 - i * 300, 0.03), Q["operations"] + i * 0.2, 0.14, -0.3 + i * 0.3)  # three screens, one after another
put(powerdown(1.4), Q["stop"] - 0.1, 0.18)
put(thud(52, 32, 0.9, 0.1), Q["stop"] - 0.05, 0.4)

# ---------------- 7 fault ----------------
put(whoosh(0.7, 150, 3000, 0.6), S("fault") - 0.25, 0.2)
put(crackle(Q["jo2"] + 0.2 - S("fault"), 30), S("fault"), 0.075)  # what it has become
hit("fault", 0.48, 52, 32, 0.9, 0.1)
put(whoosh(0.8, 200, 4000, 0.75), Q["jo2"] - 0.6, 0.2)  # back through the night to where it began
heart(Q["jo2"], S("product") - 0.3, 0.66)
put(sizzle(S("product") - Q["jo2"], 1.0), Q["jo2"], 0.05, 0.2)
hit("quietly", 0.44)
hit("build", 0.36, 58, 36, 0.5)
put(crackle(S("product") - Q["build"], 16), Q["build"], 0.05)
put(riser(S("product") - Q["build"] - 0.05), Q["build"], 0.09)

# ---------------- 8 product ----------------
put(boom(1.6), S("product") - 0.12, 0.5)  # the heat flash
put(whoosh(0.7, 150, 4000, 0.7), S("product") - 0.15, 0.26)
hit("the", 0.48, 56, 34, 0.7, 0.1)

# ---------------- 9 system ----------------
put(buzzhum(S("sign") - S("system"), 50), S("system"), 0.04)
put(whoosh(1.2, 100, 3000, 0.6), S("system") + 0.1, 0.16)  # in to the unit
hit("monitor", 0.42)
for i in range(3):
    put(beep(1320, 0.05), Q["monitor"] - 0.05 + i * 0.5, 0.045 - i * 0.008, -0.2)  # sensing
put(ignite(), Q["threat"] - 2 / 30.0, 0.2, 0.2)  # the connection flares
put(crackle(Q["suppression"] + 1.4 - Q["threat"], 26), Q["threat"], 0.06, 0.2)
hit("threat", 0.42)
put(beep(880, 0.07), Q["detect"], 0.07, 0.1)  # the viewfinder locks
put(beep(1320, 0.1), Q["detect"] + 0.1, 0.07, 0.1)
put(click(3800, 0.025), Q["camera"] - 1 / 30.0, 0.34, -0.2)  # the shutter, with the flash
put(click(2600, 0.03), Q["camera"] + 0.05, 0.26, -0.2)
hit("verify", 0.4)
put(whoosh(0.3, 500, 5000, 0.7), Q["verify"] - 0.2, 0.12, -0.3)  # the still image lands
hit("alert", 0.42)
put(chime([1568.0, 2093.0], 0.45, 0.11), Q["alert"] - 0.04, 0.085, -0.3)  # sent
hit("automatic", 0.44)
hit("suppression", 0.46, 50, 32, 0.9, 0.0)
put(hiss(min(2.6, S("sign") + 0.2 - Q["suppression"])), Q["suppression"] - 1 / 30.0, 0.2)  # the fog leaves the nozzles

# ---------------- 10 sign ----------------
put(whoosh(0.8, 200, 5000, 0.5), S("sign") - 0.25, 0.16)
hit("smoke2", 0.42)
put(whoosh(0.45, 300, 4000, 0.7), Q["system"] - 0.36, 0.14)  # the phone comes up
NOTE = Q["alert2"] - 2 / 30.0  # the banner drops
bz = t_(0.2)
buzz = band(rng.standard_normal(len(bz)), 120, 300) * adsr(len(bz), 0.01, 0.05)
put(norm(buzz), NOTE, 0.22)
put(norm(buzz), NOTE + 0.27, 0.22)
put(chime([1568.0, 2093.0], 0.45, 0.12), NOTE + 0.02, 0.1, 0.1)
hit("alert2", 0.44)

# ---------------- 11 business ----------------
put(whoosh(0.8, 120, 3000, 0.5), S("business") - 0.2, 0.18)
hit("office", 0.42)
put(whoosh(1.0, 120, 3500, 0.75), Q["business"] - 1.0, 0.18)  # in through the window, to the meeting that is still running
put(murmur(S("end") - Q["business"] + 0.3), Q["business"] - 0.3, 0.055)
hit("business", 0.48, 52, 32, 0.9, 0.1)
hit("rukne", 0.42)
put(chime([784.0, 1046.5, 1318.5], 0.6, 0.1), Q["bachane2"] + 0.1, 0.045, -0.2)
put(riser(1.1), S("end") - 1.1, 0.06)

# ---------------- 12 end ----------------
put(thud(54, 32, 0.9, 0.1), Q["tp"] - 0.1, 0.46)
put(whoosh(1.2, 100, 3000, 0.3), Q["logo"] - 0.45, 0.26)
put(boom(3.0), Q["logo"], 0.8)
put(thud(52, 30, 1.2, 0.2), Q["logo"], 0.42)
et = t_(DUR - Q["logo"])
tone = (np.sin(2 * np.pi * 73.4 * et) + 0.5 * np.sin(2 * np.pi * 110 * et) + 0.25 * np.sin(2 * np.pi * 146.8 * et)) * adsr(len(et), 0.4, 1.6)
if not SFX_ONLY:
    put(norm(tone), Q["logo"], 0.28)
put(thud(58, 36, 0.5), Q["dm"], 0.3)
put(beep(1568, 0.08), Q["dm"] + 0.05, 0.06, 0.2)
put(beep(2093, 0.12), Q["dm"] + 0.14, 0.06, 0.2)

# ---------------- out ----------------
mix = np.stack([L, R], axis=1)
fade = np.ones(N)
fo = int(0.5 * SR)
fade[-fo:] = np.linspace(1, 0, fo)
mix *= fade[:, None]
mix /= max(1e-6, np.max(np.abs(mix))) / 0.89
pcm = (mix * 32767).astype("<i2")
with wave.open([a for a in sys.argv[1:] if not a.startswith("--")][0], "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print("wrote", [a for a in sys.argv[1:] if not a.startswith("--")][0], round(DUR, 2), "s", "(sfx only)" if SFX_ONLY else "")
