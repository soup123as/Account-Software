"""Sync the Restaurant Owners 2 reel to the client's ElevenLabs voiceover.

usage: python3 scripts/vo_resto2_sync.py [--gscale 0.6] [--gmax 9] [--total 0] [--hold 1.9] [--mute 22-28,32] [--dry]

  --gscale every pause between two phrases is shortened to this fraction of its length (1 keeps the
           recording exactly as it is). Scaling, not capping, keeps the reader's own rhythm: the long
           pauses after the hook, before "Notice kaun karega?" and before "The Sentinel" stay the longest.
  --gmax   an upper limit on any pause after scaling, in seconds.
           Only silence is shortened: no word is cut and the voice keeps its recorded speed.
  --total  if > 0, also change the tempo (pitch kept) so that the whole reel is exactly this many seconds.
  --hold   how long the logo holds after the last word.
  --mute   phrase numbers (from 1; ranges allowed) to silence in the voice track while keeping their time,
           for lines the picture no longer matches (a product or a wording changed after the take was
           recorded). Not needed for the current take: it was recorded from the Sentinel script.

It finds the pauses itself (ffmpeg silencedetect, -38 dB, 0.18 s), so the recording's phrases must be the
33 listed in PHRASES, in order. Every word a caption or a picture event follows has its own cue: the words
inside a phrase were located by hand from the recording's level (the dips and the s/f/t bursts between
words) and each was checked by transcribing the audio before it and from it onward. Their times are in
WORDS, in seconds of the ORIGINAL recording, so they survive any change to the pause shortening.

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
    ("hook", "Restaurant owner ho?"),  # 1
    (None, "Sabse dangerous cheez stove nahi ho..."),
    (None, "toh?"),
    ("friday", "Friday night."),  # 4
    (None, "Restaurant full."),
    (None, "Orders nonstop."),
    ("load", "Fryer, exhaust, AC, fridge, lights..."),  # 7
    (None, "sab ek saath load par."),
    ("point", "Aur peeche ek electrical point..."),  # 9
    (None, "heat ho raha hai."),
    (None, "Na flame. Na smoke."),
    (None, "Na smell."),
    ("who", "Notice kaun karega?"),  # 13
    (None, "Chef busy hai."),
    (None, "Manager floor par."),
    (None, "Customers ko pata nahi."),
    ("night", "Aur raat ko, band hone ke baad?"),  # 17
    (None, "Koi nahi."),
    ("gap", "Yahin gap hai."),  # 19
    (None, "Fire visible hone ka wait karoge..."),
    (None, "ya system ko dekhne doge?"),
    ("product", "The Sentinel."),  # 22
    (None, "Clean agent variant."),
    ("system", "Twenty-four seven flame, heat monitor."),  # 24
    (None, "Fire detected."),
    (None, "Alert seedha phone par."),
    (None, "Clean agent suppression,"),
    (None, "automatically."),
    ("both", "Busy dinner ho ya empty restaurant..."),  # 29
    (None, "insaan ka wait nahi."),
    ("nextday", "Ek fire next day ka service bhi band kar sakti hai."),  # 31
    ("end", "The Sentinel..."),  # 32
    (None, "by The Fire Knight."),
]

# cue -> (phrase number from 1, time in the ORIGINAL recording or None for the start of the phrase).
# One cue per word that something on screen follows; the comment is the word the cue marks.
WORDS = {
    "owner": (1, None),
    # 2  Sabse dangerous cheez stove nahi ho...
    "sabse": (2, None),
    "dangerous": (2, 1.96),
    "cheez": (2, 2.45),
    "stove": (2, 2.94),
    "stoveNahi": (2, 3.33),  # nahi
    "stoveHo": (2, 3.60),  # ho
    "toh2": (3, None),
    # 4-6  Friday night. Restaurant full. Orders nonstop.
    "friday": (4, None),
    "nightW": (4, 5.46),  # night
    "full": (5, None),  # Restaurant
    "fullW": (5, 6.72),  # full
    "orders": (6, None),
    "nonstop": (6, 7.91),
    # 7-8  Fryer, exhaust, AC, fridge, lights... sab ek saath load par.
    "fryer": (7, None),
    "exhaust": (7, 9.65),
    "ac": (7, 10.46),
    "fridge": (7, 11.05),
    "lights": (7, 11.71),
    "sab": (8, None),
    "sabEk": (8, 12.99),  # ek
    "saath": (8, 13.19),
    "load": (8, 13.44),
    "loadPar": (8, 13.70),  # par
    # 9-12  Aur peeche ek electrical point... heat ho raha hai. Na flame. Na smoke. Na smell.
    "peeche": (9, 14.44),
    "peecheEk": (9, 14.93),  # ek
    "electrical": (9, 15.08),
    "pointW": (9, 15.63),  # point
    "heatW": (10, None),  # heat
    "heatHo": (10, 16.60),  # ho
    "raha": (10, 16.77),
    "heatHai": (10, 16.93),  # hai
    "naFlame": (11, None),
    "naSmoke": (11, 18.32),
    "naSmell": (12, None),
    # 13-16  Notice kaun karega? Chef busy hai. Manager floor par. Customers ko pata nahi.
    "notice": (13, None),
    "kaun": (13, 20.49),
    "karega": (13, 20.67),
    "chef": (14, None),
    "chefBusy": (14, 21.72),  # busy
    "chefHai": (14, 21.97),  # hai
    "manager": (15, None),
    "floor": (15, 22.96),
    "floorPar": (15, 23.31),  # par
    "customers": (16, None),
    "custKo": (16, 24.26),  # ko
    "pata": (16, 24.375),
    "pataNahi": (16, 24.58),  # nahi
    # 17-18  Aur raat ko, band hone ke baad? Koi nahi.
    "raat": (17, 25.33),
    "raatKo": (17, 25.64),  # ko
    "band": (17, 25.97),
    "hone": (17, 26.18),
    "ke": (17, 26.44),
    "baad": (17, 26.55),
    "koi": (18, None),
    "koiNahi": (18, 27.39),  # nahi
    # 19-21  Yahin gap hai. Fire visible hone ka wait karoge... ya system ko dekhne doge?
    "yahin": (19, None),
    "gap": (19, 28.46),
    "gapHai": (19, 28.67),  # hai
    "fireV": (20, None),  # Fire
    "visible": (20, 29.59),
    "visHone": (20, 30.02),  # hone
    "visKa": (20, 30.23),  # ka
    "wait": (20, 30.36),
    "karoge": (20, 30.57),
    "ya": (21, None),
    "system": (21, 31.70),
    "sysKo": (21, 32.16),  # ko
    "dekhne": (21, 32.26),
    "doge": (21, 32.52),
    # 22-23  The Sentinel. Clean agent variant.
    "pname": (22, None),  # The (the product's name)
    "sentinel": (22, 33.54),
    "clean": (23, None),
    "agent": (23, 34.77),
    "variant": (23, 35.08),
    # 24  Twenty-four seven flame, heat monitor.
    "tw": (24, None),
    "flame": (24, 36.66),
    "heat": (24, 37.26),
    "monitor": (24, 37.58),
    # 25-28  Fire detected. Alert seedha phone par. Clean agent suppression, automatically.
    "fireDet": (25, None),  # Fire
    "detected": (25, 38.68),
    "alert": (26, None),
    "seedha": (26, 39.81),
    "phone": (26, 40.28),
    "phonePar": (26, 40.60),  # par
    "cleanSup": (27, None),  # Clean
    "agent2": (27, 41.38),  # agent
    "suppression": (27, 41.64),
    "autoW": (28, None),  # automatically
    # 29-30  Busy dinner ho ya empty restaurant... insaan ka wait nahi.
    "busy": (29, None),
    "dinner": (29, 43.84),
    "ya2": (29, 44.42),  # ya
    "empty": (29, 44.59),
    "restaurantW": (29, 44.91),  # restaurant
    "insaan": (30, None),
    "insaanKa": (30, 46.35),  # ka
    "waitNahi": (30, 46.44),  # wait
    "nahi2": (30, 46.65),  # nahi
    # 31  Ek fire next day ka service bhi band kar sakti hai.
    "ekFire": (31, None),  # Ek
    "fire2": (31, 47.50),  # fire
    "nextDay": (31, 47.87),  # next
    "day": (31, 48.27),
    "dayKa": (31, 48.41),  # ka
    "service": (31, 48.49),
    "bhi": (31, 48.86),
    "bandW": (31, 49.08),  # band
    "kar": (31, 49.29),
    "sakti": (31, 49.37),
    "saktiHai": (31, 49.70),  # hai
    # 32-33  The Sentinel... by The Fire Knight.
    "tp": (32, None),  # The
    "tpSentinel": (32, 50.41),  # Sentinel
    "logo": (33, None),  # by
    "fireKnight": (33, 51.50),  # The Fire Knight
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
_last = {}
for _k, (_n, _w) in WORDS.items():
    _a, _b = segs[_n - 1]
    _t = _a if _w is None else _w
    assert _a - 0.05 <= _t < _b, "cue %s (%.2f s) is outside phrase %d (%.2f-%.2f s)" % (_k, _t, _n, _a, _b)
    assert _t >= _last.get(_n, 0.0), "cue %s is earlier than the cue before it in phrase %d" % (_k, _n)
    _last[_n] = _t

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
        " * The lines marked [silent] below are what the recording says: the picture no longer matches them, so\n"
        " * they are silenced in the voice track and keep their time (see scenes.tsx). Record a new take from\n"
        " * VO_ELEVENLABS_40s.txt, then drop --mute.\n"
    )

sheet = (
    """/**
 * "Restaurant owners 2" reel (the electrical point behind the kitchen; the Sentinel) - cue sheet in SECONDS,
 * SYNCED TO THE CLIENT'S ELEVENLABS VOICEOVER (public/audio/vo-resto2.mp3, %.2f s, %d words).
 * Written by scripts/vo_resto2_sync.py: %s. No word is cut.
 * Voice track: public/audio/vo-resto2-sync.wav (%.2f s). Reel = voice + %.1f s logo hold = %.2f s.
 * Phrase starts and ends are measured; the words inside a phrase were located by hand from the recording's
 * level and checked by ear-by-machine (a transcript of the audio before and from each one). Every caption
 * word and picture event has its own cue. Scenes read their beats with at(scene, cue) and ats(scene, ...cues);
 * scripts/sound_resto2.py parses this file.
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
