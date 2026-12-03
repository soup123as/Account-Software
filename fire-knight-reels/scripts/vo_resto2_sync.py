"""Sync the Restaurant Owners 2 reel to the client's ElevenLabs voiceover.

usage: python3 scripts/vo_resto2_sync.py [--gscale 0.6] [--gmax 9] [--total 0] [--hold 1.9] [--mute 20-25,29] [--dry]

  --gscale every pause between two phrases is shortened to this fraction of its length (1 keeps the
           recording exactly as it is). Scaling, not capping, keeps the reader's own rhythm: the long
           pauses after the hook, before "Notice kaun karega?" and before "The Protector" stay the longest.
  --gmax   an upper limit on any pause after scaling, in seconds.
           Only silence is shortened: no word is cut and the voice keeps its recorded speed.
  --total  if > 0, also change the tempo (pitch kept) so that the whole reel is exactly this many seconds.
  --hold   how long the logo holds after the last word.
  --mute   phrase numbers (from 1; ranges allowed) to silence in the voice track while keeping their time,
           for lines the picture no longer matches. The product changed from the Protector to the Sentinel
           after this take was recorded, so the product lines are silenced until a new take arrives.

It finds the pauses itself (ffmpeg silencedetect, -38 dB, 0.18 s), so the recording's phrases must be the
30 listed in PHRASES, in order. The words inside the longer phrases were located by hand from the
recording's level (dips between words); their times are in WORDS, in seconds of the ORIGINAL recording.

Writes public/audio/vo-resto2-sync.wav and src/resto2/timing.ts, prints the cue sheet, and checks the
written audio: the level curve of every phrase of the recording is looked for around the time the sheet
gives it (a shortened pause can be too short to find as a pause, so the phrases themselves are matched).
"""
import os
import re
import subprocess
import sys

import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SRC = os.path.join(ROOT, "public/audio/vo-resto2.mp3")
OUT = os.path.join(ROOT, "public/audio/vo-resto2-sync.wav")
SHEET = os.path.join(ROOT, "src/resto2/timing.ts")


def arg(name, default):
    return float(sys.argv[sys.argv.index(name) + 1]) if name in sys.argv else default


GSCALE = arg("--gscale", 0.6)
GMAX = arg("--gmax", 9.0)
TOTAL = arg("--total", 0.0)
HOLD = arg("--hold", 1.9)
MUTE = set()
if "--mute" in sys.argv:
    for part in sys.argv[sys.argv.index("--mute") + 1].split(","):
        lo, _, hi = part.partition("-")
        MUTE.update(range(int(lo), int(hi or lo) + 1))
LEAD = 0.08  # a breath of silence before the first word

# the recording, phrase by phrase (one per pause), with the scene each one opens
PHRASES = [
    ("hook", "Restaurant owner ho?"),
    (None, "Sabse dangerous cheez stove nahi ho..."),
    (None, "toh?"),
    ("friday", "Friday night."),
    (None, "Restaurant full."),
    (None, "Orders nonstop."),
    ("load", "Fryer, exhaust, AC, fridge, lights... sab ek saath load par."),
    ("point", "Aur peeche ek electrical point..."),
    (None, "heat ho raha hai."),
    (None, "Na flame. Na smoke. Na smell."),
    ("who", "Notice kaun karega?"),
    (None, "Chef busy hai."),
    (None, "Manager floor par."),
    (None, "Customers ko pata nahi."),
    ("night", "Aur raat ko,"),
    (None, "band hone ke baad?"),
    (None, "Koi nahi."),
    ("gap", "Yahin gap hai."),
    (None, "Fire visible hone ka wait karoge... ya system ko dekhne doge?"),
    ("product", "The Protector."),
    (None, "Ceiling-mounted."),
    ("system", "Twenty-four seven flame, heat, gas monitor."),
    (None, "Photo capture."),
    (None, "Alert seedha phone par."),
    (None, "Water-based suppression, automatically."),
    ("both", "Busy dinner ho ya empty restaurant..."),
    (None, "insaan ka wait nahi."),
    ("nextday", "Ek fire next day ka service bhi band kar sakti hai."),
    ("end", "The Protector..."),
    (None, "by The Fire Knight."),
]

# cue -> (phrase number from 1, time in the ORIGINAL recording or None for the start of the phrase)
WORDS = {
    "owner": (1, None),
    "sabse": (2, None),
    "stove": (2, 3.20),
    "toh2": (3, None),
    "friday": (4, None),
    "full": (5, None),
    "orders": (6, None),
    "fryer": (7, 9.12),
    "exhaust": (7, 9.78),
    "ac": (7, 10.62),
    "fridge": (7, 11.34),
    "lights": (7, 11.82),
    "sab": (7, 12.64),
    "load": (7, 13.62),
    "peeche": (8, 14.66),
    "point": (8, 15.33),
    "heatW": (9, None),
    "naFlame": (10, None),
    "naSmoke": (10, 18.56),
    "naSmell": (10, 19.39),
    "notice": (11, None),
    "chef": (12, None),
    "manager": (13, None),
    "customers": (14, None),
    "raat": (15, 25.50),
    "band": (16, None),
    "koi": (17, None),
    "yahin": (18, None),
    "gap": (18, 28.62),
    "visible": (19, None),
    "wait": (19, 30.60),
    "ya": (19, 31.82),
    "system": (19, 31.98),
    "pname": (20, None),  # the product's name
    "ceiling": (21, None),
    "tw": (22, None),
    "flame": (22, 36.76),
    "heat": (22, 37.34),
    "gas": (22, 37.72),
    "monitor": (22, 38.08),
    "photo": (23, None),
    "alert": (24, None),
    "phone": (24, 40.66),
    "water": (25, None),
    "autoW": (25, 42.65),
    "busy": (26, None),
    "empty": (26, 44.50),
    "insaan": (27, None),
    "waitNahi": (27, 46.40),
    "ekFire": (28, None),
    "nextDay": (28, 47.98),
    "bandW": (28, 49.10),
    "tp": (29, None),
    "logo": (30, None),
}


def silences(path):
    """Pauses of at least 0.18 s below -38 dB, as (start, end) pairs."""
    log = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "silencedetect=noise=-38dB:d=0.18", "-f", "null", "-"], capture_output=True, text=True).stderr
    out, st = [], None
    for m in re.finditer(r"silence_(start|end): ([0-9.]+)", log):
        if m.group(1) == "start":
            st = float(m.group(2))
        elif st is not None:
            out.append((st, float(m.group(2))))
            st = None
    return out


def phrases(sil, dur):
    segs, t = [], 0.0
    for a, b in sil:
        if a - t > 0.12:
            segs.append((t, a))
        t = b
    if dur - t > 0.12:
        segs.append((t, dur))
    return segs


tmp = OUT + ".src.wav"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", SRC, "-ar", "48000", "-ac", "1", tmp], check=True)
x, sr = sf.read(tmp, dtype="float32")
dur = len(x) / sr
segs = phrases(silences(SRC), dur)
assert len(segs) == len(PHRASES), "found %d phrases in the recording, expected %d" % (len(segs), len(PHRASES))

# --- shorten the pauses; nothing else is touched ---
cap = lambda g: min(g * GSCALE, GMAX)
parts, cur, start, end = [np.zeros(int(LEAD * sr), dtype=np.float32)], LEAD, [], []
for i, (a, b) in enumerate(segs):
    gb = a - (segs[i - 1][1] if i else 0.0)
    ga = (segs[i + 1][0] if i + 1 < len(segs) else dur) - b
    a2 = max(0.0, a - cap(gb) / 2)
    b2 = min(dur, b + cap(ga) / 2)
    y = x[int(a2 * sr) : int(b2 * sr)].copy()
    f = int(0.012 * sr)
    y[:f] *= np.linspace(0, 1, f)
    y[-f:] *= np.linspace(1, 0, f)
    if i + 1 in MUTE:
        y[:] = 0.0  # the line keeps its time, without the voice
    start.append(cur + (a - a2))
    end.append(cur + (a - a2) + (b - a))
    parts.append(y)
    cur += len(y) / sr
tight = np.concatenate(parts)
T = 1.0
if TOTAL > 0:
    T = (len(tight) / sr) / (TOTAL - HOLD)
vo_end = len(tight) / sr / T
finish = round(round((vo_end + HOLD) * 30) / 30, 4)


def out_time(n, w):
    a = segs[n - 1][0]
    return (start[n - 1] + ((w - a) if w is not None else 0.0)) / T


cue = {k: round(out_time(n, w), 2) for k, (n, w) in WORDS.items()}
cue["owner"] = 0.0
cue["dm"] = round(cue["logo"] + min(1.2, (finish - cue["logo"]) * 0.42), 2)
cue["end"] = finish
cuts = []
for i, (scene, _) in enumerate(PHRASES):
    if scene:
        cuts.append((scene, 0.0 if i == 0 else round((end[i - 1] + start[i]) / 2 / T, 2)))
cuts.append(("finish", finish))

words = sum(len(re.findall(r"[A-Za-z0-9'-]+", p)) for _, p in PHRASES)
mode = "pauses untouched" if GSCALE >= 1 and GMAX >= 9 else "every pause shortened to %d%% of its length" % round(GSCALE * 100) + ("" if GMAX >= 9 else ", none longer than %.2f s" % GMAX)
if T != 1.0:
    mode += ", tempo x%.3f (pitch kept)" % T
print("recording %.2f s, %d phrases, %d words  ->  voice %.2f s (%s)  ->  reel %.2f s" % (dur, len(segs), words, vo_end, mode, finish))
rows = []
for i, (scene, text) in enumerate(PHRASES):
    off = "   [silent]" if i + 1 in MUTE else ""
    rows.append(" *  %5.2f-%5.2f  %s%s" % (start[i] / T, end[i] / T, text, off))
    print("%-8s %6.2f %6.2f  %s%s" % (scene or "", start[i] / T, end[i] / T, text, off))
muted = ""
if MUTE:
    muted = (
        " * THE PRODUCT IS NOW THE SENTINEL: the lines marked [silent] below are what this recording says, they\n"
        " * are silenced in the voice track and keep their time, and the picture shows the Sentinel lines in their\n"
        " * place (see scenes.tsx). Record a new take from VO_ELEVENLABS_40s.txt, then drop --mute.\n"
    )

sheet = (
    """/**
 * "Restaurant owners 2" reel (the electrical point behind the kitchen; the Sentinel) - cue sheet in SECONDS,
 * SYNCED TO THE CLIENT'S ELEVENLABS VOICEOVER (public/audio/vo-resto2.mp3, %.2f s, %d words).
 * Written by scripts/vo_resto2_sync.py: %s. No word is cut.
 * Voice track: public/audio/vo-resto2-sync.wav (%.2f s). Reel = voice + %.1f s logo hold = %.2f s.
 * Phrase starts and ends are measured; the words inside the longer phrases were located by hand from the
 * recording's level. Scenes read their beats with at(scene, cue); scripts/sound_resto2.py parses this file.
%s *
%s
 */
export const CUE = {
"""
    % (dur, words, mode, vo_end, HOLD, finish, muted, "\n".join(rows))
    + "".join("  %s: %s,\n" % (k, v) for k, v in cue.items())
    + """} as const;

/** Scene cut points (seconds), each in the middle of a pause in the voice. */
const CUTS = {
"""
    + "".join("  %s: %s,\n" % (k, v) for k, v in cuts)
    + """} as const;

type K = Exclude<keyof typeof CUTS, "finish">;
const ORDER: K[] = ["""
    + ", ".join('"%s"' % k for k, _ in cuts[:-1])
    + """];
const fr = (s: number) => Math.round(s * 30);

export const Q_START = Object.fromEntries(ORDER.map((k) => [k, fr(CUTS[k])])) as Record<K, number>;
export const Q_LEN = Object.fromEntries(
  ORDER.map((k, i) => [k, fr(i < ORDER.length - 1 ? CUTS[ORDER[i + 1]] : CUTS.finish) - fr(CUTS[k])]),
) as Record<K, number>;
export const Q_TOTAL = fr(CUTS.finish);

/** Frame of a cue, local to a scene. */
export const at = (scene: K, cue: keyof typeof CUE) => fr(CUE[cue]) - Q_START[scene];
"""
)

if "--dry" not in sys.argv:
    tfile = OUT + ".tight.wav"
    sf.write(tfile, tight, sr, subtype="PCM_16")
    if T != 1.0:
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tfile, "-af", "atempo=%.6f" % T, "-ar", "48000", "-c:a", "pcm_s16le", OUT], check=True)
        os.remove(tfile)
    else:
        os.replace(tfile, OUT)
    open(SHEET, "w").write(sheet)
    # check: look for the level curve of each phrase of the recording in what was written, around its sheet time
    y, sr2 = sf.read(OUT, dtype="float32")
    HOP = 0.002

    def env(sig, rate):
        n = int(rate * HOP)
        m = len(sig) // n
        p = (sig[: m * n].reshape(m, n) ** 2).mean(axis=1)
        return np.sqrt(np.convolve(p, np.ones(8) / 8, mode="same") + 1e-12)  # 16 ms window: the pitch pulses are smoothed out

    eo = env(y, sr2)
    to = (np.arange(len(eo)) + 0.5) * HOP
    worst, weakest = 0.0, 1.0
    for i, (a, b) in enumerate(segs):
        if i + 1 in MUTE:
            continue
        es = env(x[int(a * sr) : int(b * sr)], sr)
        ts = (np.arange(len(es)) + 0.5) * HOP / T + start[i] / T
        best, lag = -1.0, 0.0
        for k in range(-60, 61):
            c = np.corrcoef(es, np.interp(ts + k * HOP, to, eo))[0, 1]
            if c > best:
                best, lag = c, k * HOP
        worst, weakest = max(worst, abs(lag)), min(weakest, best)
    print("check: all %d spoken phrases found in the written track%s; largest offset from the sheet %.0f ms, weakest match %.3f; length %.2f s" % (len(segs) - len(MUTE), " (%d silenced)" % len(MUTE) if MUTE else "", worst * 1000, weakest, len(y) / sr2))
    assert worst <= 0.03 and weakest > 0.8, "the written track does not match the cue sheet"
os.remove(tmp)
