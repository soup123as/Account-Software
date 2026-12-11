"""Sync the "Do baar" reel (the Protector at home) to the client's ElevenLabs voiceover.

usage: python3 scripts/vo_taala_sync.py [--gscale 1] [--gmax 9] [--hold 1.9] [--frames] [--dry]

THE TAKE (11 Dec 2026, public/audio/vo-taala.mp3): 177 words in 53.8 s, about 3.9 words a second while
speaking, in 30 phrases with pauses of 0.18 to 0.52 s. The preview was timed at 70 s of voice, so every cue
moved and the reel is a quarter shorter. The voice is used exactly as recorded: nothing is cut, stretched or
moved, and no pause is shortened (--gscale 1).

  --gscale every pause between two phrases is shortened to this fraction of its length. 1 (the default)
           keeps the recording exactly as it is. Only silence is ever shortened.
  --gmax   an upper limit on any pause after scaling, in seconds.
  --hold   how long the logo holds after the last word.
  --frames also print every cue as a frame of the reel and of its scene (for reading frame sheets).

It finds the pauses itself (ffmpeg silencedetect, -38 dB, 0.18 s), so the recording's phrases must be the
30 listed in PHRASES, in order. Every caption word and picture event has its own cue (one per word). Their
times are in WORDS, in seconds of the ORIGINAL recording, so they survive any change to the pauses.

How the word times were found (scripts/vo_taala_words.py prints the WORDS block):
  * the sherpa-onnx Omnilingual CTC model gives every character a time; a word starts at the boundary the
    model marks before it, or 0.03 s before its first character (never more than 0.07 s before it);
  * at this pace that is not good to a frame (the model was 40 ms early to 110 ms late against the sound),
    so EVERY cue was then read on a 10 ms sound strip (scripts/vo_strip.py) and 65 of the 175 were set by
    hand (FIX in the words script): a stop 0.03 s before its burst, a hiss where it starts, a soft f or h
    0.07 s before the voice comes in, a vowel or glide where the level dips or the formants start to move;
  * every time was checked by cutting the phrase there and transcribing both halves.

A scene cuts in the middle of the pause before its first phrase (halfway between the last word of the line
before and the phrase's first WORD), except the three hard cuts in CUT_ON, which land on their word.

Writes public/audio/vo-taala-sync.wav and src/taala/timing.ts, prints the cue sheet, and checks the written
audio: the level curve of every phrase of the recording is looked for around the time the sheet gives it.
"""
import os
import re
import subprocess
import sys

import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SRC = os.path.join(ROOT, "public/audio/vo-taala.mp3")
OUT = os.path.join(ROOT, "public/audio/vo-taala-sync.wav")
SHEET = os.path.join(ROOT, "src/taala/timing.ts")


def arg(name, default):
    return float(sys.argv[sys.argv.index(name) + 1]) if name in sys.argv else default


GSCALE = arg("--gscale", 1.0)
GMAX = arg("--gmax", 9.0)
HOLD = arg("--hold", 1.9)
LEAD = 0.08  # a breath of silence before the first word

# the recording, phrase by phrase (one per pause), with the scene each one opens
PHRASES = [
    ("hook", "Taala laga ke do baar kheench ke dekhte ho?"),  # 1
    ("lift", "Phir lift mein jaate-jaate ek thought aata hai…"),  # 2
    ("gas", "“Gas band ki thi na?”"),  # 3
    (None, "Wapas jaake check."),
    ("checks", "Iron unplugged?"),  # 5
    (None, "Lights off?"),
    (None, "Charger nikala?"),
    ("leave", "Sab confirm karke finally nikle."),  # 8
    ("still", "Lekin fridge?"),  # 9
    (None, "Woh on rahega."),
    (None, "Wi-Fi router?"),
    (None, "On."),
    (None, "Inverter?"),
    (None, "Connected."),
    ("board", "Aur woh extension board jo sofa ke peeche chhupa hai?"),  # 15
    (None, "Usko last time kab dekha tha?"),
    ("problem", "Problem yahi hai."),  # 17
    (None, "Hum ghar se nikalte waqt un cheezon ko check karte hain jo humein yaad aati hain."),
    (None, "Fire risk zaroori nahi wahi se aaye."),
    ("empty", "Aur agar ghar khaali ho…"),  # 20
    (None, "smoke alarm baj bhi gaya, toh sunega kaun?"),
    (None, "Extinguisher rakha hai, toh use karega kaun?"),
    ("product", "Yahin The Protector difference create karta hai."),  # 23
    ("monitor", "Ceiling se flame, heat aur gas monitor karta rehta hai."),  # 24
    ("respond", "Threat confirm ho toh alert aapke phone par aa sakta hai, photo capture hoti hai—"),  # 25
    (None, "aur suppression automatically activate ho sakta hai."),
    ("lock", "Ghar se nikalte waqt hum taala check karte hain."),  # 27
    (None, "Shayad ab yeh bhi check karna chahiye ki andar koi dekh raha hai ya nahi."),
    ("end", "The Protector"),  # 29
    (None, "by The Fire Knight."),
]

# Three scenes open on a hard cut that lands on their first word instead of in the middle of the pause
# before it: scene -> (cue, frames before the cue is heard).
#   gas     the thought itself: the lift holds through the silence after "aata hai…", and the dark kitchen
#           arrives with "GAS" (an Anton word starts rising 3 frames before it is heard);
#   checks  "Wapas jaake check." is over in under a second, so the knob and its tick keep every frame of the
#           pause; the iron arrives two frames before "Iron";
#   leave   the same for the charger's tick: the door arrives two frames before "Sab".
CUT_ON = {"gas": ("gas", 3), "checks": ("iron", 2), "leave": ("sab", 2)}

# cue -> (phrase number from 1, time in the ORIGINAL recording). One cue per word; the comment is the
# word the cue marks. "taala" is not used for the caption (the title is on screen from frame 0: a
# finished poster) and is set to 0 below.
WORDS = {
    # 1
    "taala": (1, 0.06),  # Taala
    "laga": (1, 0.33),  # laga
    "ke": (1, 0.59),  # ke
    "doW": (1, 0.935),  # do
    "baar": (1, 1.12),  # baar
    "kheench": (1, 1.395),  # kheench
    "ke2": (1, 1.77),  # ke
    "dekhte": (1, 1.895),  # dekhte
    "ho": (1, 2.19),  # ho?
    # 2
    "phir": (2, 2.863),  # Phir
    "lift": (2, 2.983),  # lift
    "mein": (2, 3.243),  # mein
    "jaate": (2, 3.385),  # jaate-jaate
    "ek": (2, 3.863),  # ek
    "thought": (2, 4.023),  # thought
    "aata": (2, 4.283),  # aata
    "aataHai": (2, 4.483),  # hai…
    # 3
    "gas": (3, 5.09),  # “Gas
    "band": (3, 5.405),  # band
    "ki": (3, 5.606),  # ki
    "thi": (3, 5.746),  # thi
    "na": (3, 5.886),  # na?”
    # 4
    "wapas": (4, 6.504),  # Wapas
    "jaake": (4, 6.8),  # jaake
    "check": (4, 7.064),  # check.
    # 5
    "iron": (5, 7.695),  # Iron
    "unplugged": (5, 7.96),  # unplugged?
    # 6
    "lights": (6, 8.657),  # Lights
    "off": (6, 8.977),  # off?
    # 7
    "charger": (7, 9.515),  # Charger
    "nikala": (7, 9.858),  # nikala?
    # 8
    "sab": (8, 10.59),  # Sab
    "confirm": (8, 10.856),  # confirm
    "karke": (8, 11.31),  # karke
    "finally": (8, 11.685),  # finally
    "nikle": (8, 12.076),  # nikle.
    # 9
    "lekin": (9, 12.743),  # Lekin
    "fridge": (9, 12.99),  # fridge?
    # 10
    "woh": (10, 13.675),  # Woh
    "on": (10, 13.885),  # on
    "rahega": (10, 14.085),  # rahega.
    # 11
    "wifi": (11, 14.713),  # Wi-Fi
    "router": (11, 15.035),  # router?
    # 12
    "on2": (12, 15.698),  # On.
    # 13
    "inverter": (13, 16.244),  # Inverter?
    # 14
    "connected": (14, 17.013),  # Connected.
    # 15
    "aur": (15, 17.748),  # Aur
    "woh2": (15, 17.855),  # woh
    "extension": (15, 17.943),  # extension
    "board": (15, 18.475),  # board
    "jo": (15, 18.69),  # jo
    "sofa": (15, 18.783),  # sofa
    "ke3": (15, 19.123),  # ke
    "peeche": (15, 19.25),  # peeche
    "chhupa": (15, 19.443),  # chhupa
    "chhupaHai": (15, 19.703),  # hai?
    # 16
    "usko": (16, 20.159),  # Usko
    "last": (16, 20.409),  # last
    "time": (16, 20.709),  # time
    "kab": (16, 20.93),  # kab
    "dekha": (16, 21.069),  # dekha
    "tha": (16, 21.289),  # tha?
    # 17
    "problem": (17, 21.766),  # Problem
    "yahi": (17, 22.091),  # yahi
    "yahiHai": (17, 22.36),  # hai.
    # 18
    "hum": (18, 22.805),  # Hum
    "ghar": (18, 22.955),  # ghar
    "se": (18, 23.125),  # se
    "nikalte": (18, 23.245),  # nikalte
    "waqt": (18, 23.605),  # waqt
    "un": (18, 23.915),  # un
    "cheezon": (18, 24.065),  # cheezon
    "ko": (18, 24.345),  # ko
    "check2": (18, 24.465),  # check
    "karte": (18, 24.685),  # karte
    "hain": (18, 24.945),  # hain
    "jo2": (18, 25.1),  # jo
    "humein": (18, 25.205),  # humein
    "yaad": (18, 25.405),  # yaad
    "aati": (18, 25.705),  # aati
    "aatiHain": (18, 25.945),  # hain.
    # 19
    "fire": (19, 26.384),  # Fire
    "risk": (19, 26.73),  # risk
    "zaroori": (19, 26.984),  # zaroori
    "nahi": (19, 27.324),  # nahi
    "wahi": (19, 27.464),  # wahi
    "wahiSe": (19, 27.724),  # se
    "aaye": (19, 27.884),  # aaye.
    # 20
    "aur2": (20, 28.318),  # Aur
    "agar": (20, 28.398),  # agar
    "ghar2": (20, 28.635),  # ghar
    "khaali": (20, 28.818),  # khaali
    "khaaliHo": (20, 29.205),  # ho…
    # 21
    "smoke": (21, 29.64),  # smoke
    "alarm": (21, 29.935),  # alarm
    "baj": (21, 30.215),  # baj
    "bhi": (21, 30.425),  # bhi
    "gaya": (21, 30.575),  # gaya,
    "toh": (21, 30.835),  # toh
    "sunega": (21, 30.93),  # sunega
    "kaun": (21, 31.405),  # kaun?
    # 22
    "ext": (22, 31.913),  # Extinguisher
    "rakha": (22, 32.533),  # rakha
    "rakhaHai": (22, 32.873),  # hai,
    "toh2": (22, 33.12),  # toh
    "use": (22, 33.213),  # use
    "karega": (22, 33.533),  # karega
    "kaun2": (22, 33.97),  # kaun?
    # 23
    "yahin": (23, 34.545),  # Yahin
    "the": (23, 34.795),  # The
    "protector": (23, 34.9),  # Protector
    "difference": (23, 35.525),  # difference
    "create": (23, 35.874),  # create
    "karta": (23, 36.205),  # karta
    "kartaHai": (23, 36.45),  # hai.
    # 24
    "ceiling": (24, 36.821),  # Ceiling
    "ceilSe": (24, 37.206),  # se
    "flame": (24, 37.45),  # flame,
    "heat": (24, 37.95),  # heat
    "aur3": (24, 38.226),  # aur
    "gas2": (24, 38.43),  # gas
    "monitor": (24, 38.746),  # monitor
    "monKarta": (24, 39.166),  # karta
    "rehta": (24, 39.43),  # rehta
    "rehtaHai": (24, 39.646),  # hai.
    # 25
    "threat": (25, 40.038),  # Threat
    "confirm2": (25, 40.268),  # confirm
    "confHo": (25, 40.728),  # ho
    "confToh": (25, 40.92),  # toh
    "alert": (25, 41.028),  # alert
    "aapke": (25, 41.328),  # aapke
    "phone": (25, 41.655),  # phone
    "par": (25, 41.895),  # par
    "aa": (25, 42.005),  # aa
    "sakta": (25, 42.128),  # sakta
    "saktaHai": (25, 42.368),  # hai,
    "photo": (25, 42.72),  # photo
    "capture": (25, 42.988),  # capture
    "hoti": (25, 43.33),  # hoti
    "hotiHai": (25, 43.585),  # hai—
    # 26
    "aur4": (26, 43.915),  # aur
    "suppression": (26, 44.015),  # suppression
    "automatically": (26, 44.635),  # automatically
    "activate": (26, 45.255),  # activate
    "actHo": (26, 45.655),  # ho
    "sakta2": (26, 45.755),  # sakta
    "sakta2Hai": (26, 46.015),  # hai.
    # 27
    "ghar3": (27, 46.395),  # Ghar
    "se2": (27, 46.569),  # se
    "nikalte2": (27, 46.689),  # nikalte
    "waqt2": (27, 47.049),  # waqt
    "hum2": (27, 47.249),  # hum
    "taala2": (27, 47.44),  # taala
    "check3": (27, 47.72),  # check
    "karte2": (27, 47.909),  # karte
    "hain2": (27, 48.169),  # hain.
    # 28
    "shayad": (28, 48.534),  # Shayad
    "ab": (28, 48.789),  # ab
    "yeh": (28, 48.885),  # yeh
    "bhi2": (28, 49.069),  # bhi
    "check4": (28, 49.22),  # check
    "karna": (28, 49.409),  # karna
    "chahiye": (28, 49.669),  # chahiye
    "kiW": (28, 50.),  # ki
    "andar": (28, 50.165),  # andar
    "koi": (28, 50.469),  # koi
    "dekh": (28, 50.745),  # dekh
    "raha": (28, 50.989),  # raha
    "rahaHai": (28, 51.149),  # hai
    "ya": (28, 51.209),  # ya
    "yaNahi": (28, 51.329),  # nahi.
    # 29
    "tp": (29, 51.821),  # The
    "tpProtector": (29, 51.955),  # Protector
    # 30
    "logo": (30, 52.705),  # by
    "fireKnight": (30, 52.845),  # The Fire Knight.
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
    assert _a - 0.05 <= _w < _b, "cue %s (%.3f s) is outside phrase %d (%.2f-%.2f s)" % (_k, _w, _n, _a, _b)
    assert _w >= _last.get(_n, 0.0), "cue %s is earlier than the cue before it in phrase %d" % (_k, _n)
    _last[_n] = _w

# --- the pauses (kept whole at --gscale 1); nothing else is touched ---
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
    start.append(cur + (a - a2))
    end.append(cur + (a - a2) + (b - a))
    parts.append(y)
    cur += len(y) / sr
tight = np.concatenate(parts)
vo_end = len(tight) / sr
finish = round(round((vo_end + HOLD) * 30) / 30, 4)
fr = lambda s: int(s * 30 + 0.5)  # timing.ts rounds x.5 up


def out_time(n, w):
    return start[n - 1] + (w - segs[n - 1][0])


cue = {k: round(out_time(n, w), 3) for k, (n, w) in WORDS.items()}
cue["taala"] = 0.0  # the title is on screen from frame 0: a finished poster
cue["num"] = round(cue["fireKnight"] + 0.95, 3)  # the WhatsApp line, after the wordmark
cue["end"] = finish
cuts = []
for i, (scene, _) in enumerate(PHRASES):
    if scene in CUT_ON:
        k, lead_frames = CUT_ON[scene]
        cuts.append((scene, round((fr(cue[k]) - lead_frames) / 30, 4)))
    elif scene:
        # the pause runs to the phrase's first WORD: a breath before it is part of the pause, not of the line
        first = next(k for k, (n, _) in WORDS.items() if n == i + 1)
        cuts.append((scene, 0.0 if i == 0 else round(fr((end[i - 1] + cue[first]) / 2) / 30, 4)))
cuts.append(("finish", finish))

words = sum(len(re.findall(r"[A-Za-z0-9'-]+", p)) for _, p in PHRASES)
mode = "pauses untouched" if GSCALE >= 1 and GMAX >= 9 else "every pause shortened to %d%% of its length" % round(GSCALE * 100) + ("" if GMAX >= 9 else ", none longer than %.2f s" % GMAX)
print("recording %.2f s, %d phrases, %d words  ->  voice %.2f s (%s)  ->  reel %.2f s (%d frames)" % (dur, len(segs), words, vo_end, mode, finish, fr(finish)))
rows = []
for i, (scene, text) in enumerate(PHRASES):
    rows.append(" *  %5.2f-%5.2f  %s" % (start[i], end[i], text))
    print("%-8s %6.2f %6.2f  %s" % (scene or "", start[i], end[i], text))
print("cuts: " + "  ".join("%s %d" % (k, fr(v)) for k, v in cuts))
if "--frames" in sys.argv:
    scene_of, cur_scene = {}, None
    for i, (scene, _) in enumerate(PHRASES):
        cur_scene = scene or cur_scene
        scene_of[i + 1] = cur_scene
    s0 = {k: fr(v) for k, v in cuts}
    for i in range(len(PHRASES)):
        ks = [k for k, (n, _) in WORDS.items() if n == i + 1]
        sc = scene_of[i + 1]
        print("%2d %-8s " % (i + 1, sc) + "  ".join("%s %d/%d" % (k, fr(out_time(*WORDS[k])), fr(out_time(*WORDS[k])) - s0[sc]) for k in ks) + "  | ends %d/%d" % (fr(end[i]), fr(end[i]) - s0[sc]))

sheet = (
    """/**
 * "Do baar" reel (the client's script of 10 Dec 2026: the lock you check twice, the things left on,
 * the extension board behind the sofa; the Protector) - cue sheet in SECONDS,
 * SYNCED TO THE CLIENT'S ELEVENLABS VOICEOVER (public/audio/vo-taala.mp3, %.2f s, %d words).
 * Written by scripts/vo_taala_sync.py: %s. No word is cut and the voice keeps its recorded speed.
 * Voice track: public/audio/vo-taala-sync.wav (%.2f s). Reel = voice + %.1f s logo hold = %.2f s.
 * Every caption word and picture event has its own cue, measured on the recording (see the script for
 * how). Scenes read their beats with at(scene, cue) and ats(scene, ...cues); scripts/sound_taala.py parses
 * this file. Scene cuts sit in the middle of a pause in the voice, except the three hard cuts that land on
 * their word ("Gas", "Iron", "Sab").
 *
%s
 */
export const CUE = {
"""
    % (dur, words, mode, vo_end, HOLD, finish, "\n".join(rows))
    + "".join("  %s: %s,\n" % (k, v) for k, v in cue.items())
    + """} as const;

/** Scene cut points (seconds): the middle of a pause in the voice, or the frame a word cut lands on. */
const CUTS = {
"""
    + "".join("  %s: %s,\n" % (k, v) for k, v in cuts)
    + """} as const;

type K = Exclude<keyof typeof CUTS, "finish">;
const ORDER: K[] = ["""
    + ", ".join('"%s"' % k for k, _ in cuts[:-1])
    + """];
const fr = (s: number) => Math.round(s * 30);

export const D_START = Object.fromEntries(ORDER.map((k) => [k, fr(CUTS[k])])) as Record<K, number>;
export const D_LEN = Object.fromEntries(
  ORDER.map((k, i) => [k, fr(i < ORDER.length - 1 ? CUTS[ORDER[i + 1]] : CUTS.finish) - fr(CUTS[k])]),
) as Record<K, number>;
export const D_TOTAL = fr(CUTS.finish);

/** Frame of a cue, local to a scene. */
export const at = (scene: K, cue: keyof typeof CUE) => fr(CUE[cue]) - D_START[scene];
"""
)

if "--dry" not in sys.argv:
    sf.write(OUT, tight, sr, subtype="PCM_16")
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
        es = env(x[int(a * sr) : int(b * sr)], sr)
        ts = (np.arange(len(es)) + 0.5) * HOP + start[i]
        best, lag = -1.0, 0.0
        for k in range(-60, 61):
            c = np.corrcoef(es, np.interp(ts + k * HOP, to, eo))[0, 1]
            if c > best:
                best, lag = c, k * HOP
        worst, weakest = max(worst, abs(lag)), min(weakest, best)
    print("check: all %d spoken phrases found in the written track; largest offset from the sheet %.0f ms, weakest match %.3f; length %.2f s" % (len(segs), worst * 1000, weakest, len(y) / sr2))
    assert worst <= 0.03 and weakest > 0.8, "the written track does not match the cue sheet"
os.remove(tmp)
