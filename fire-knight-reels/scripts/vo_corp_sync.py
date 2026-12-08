"""Sync the Corporate Owners reel (the Sentinel, clean agent variant) to the client's ElevenLabs voiceover.

usage: python3 scripts/vo_corp_sync.py [--gscale 1] [--gmax 9] [--total 0] [--hold 1.9] [--mute 25-26] [--dry]

THIS IS THE SECOND TAKE (8 Dec 2026, 66.8 s). The first one named the Comodo. The client then moved the reel
to the Sentinel (the Comodo is water-based and for small spaces; an electrical fire gets the clean agent
model), the three Comodo lines were silenced for one cut, and this take says the Sentinel lines: nothing is
muted any more. It was read with different pauses (35 phrases against 31: "Presentation ready." and "Client
ten minutes..." are now apart, "Bas ek problem hai" is one, "Client waiting. / Team stuck. / Operations
stop." are three, the fault line breaks after "wajah se"), so PHRASES and every time in WORDS were measured
again. Never carry a cue over from one take to the next.

  --gscale every pause between two phrases is shortened to this fraction of its length. 1 (the default)
           keeps the recording exactly as it is: this take is 66.8 s, which is the length the reel was
           written for, so nothing is shortened. Only silence is ever shortened: no word is cut and the
           voice keeps its recorded speed.
  --gmax   an upper limit on any pause after scaling, in seconds.
  --total  if > 0, also change the tempo (pitch kept) so that the whole reel is exactly this many seconds.
  --hold   how long the logo holds after the last word.
  --mute   phrase numbers (from 1; ranges allowed) to silence in the voice track while keeping their time,
           for lines the picture no longer matches. Not used for this take.

It finds the pauses itself (ffmpeg silencedetect, -38 dB, 0.18 s), so the recording's phrases must be the
35 listed in PHRASES, in order. Every caption word and picture event has its own cue (one per word). Their
times are in WORDS, in seconds of the ORIGINAL recording, so they survive any change to the pauses.

How the word times were found (no forced aligner is installed here; scripts/vo_corp_words.py does it):
  * the sherpa-onnx Omnilingual CTC model (asr-models release on GitHub) writes one character at a time and
    gives each a timestamp; a word starts at the boundary the model marks before it, or 0.03 s before its
    first character, whichever is earlier (never more than 0.07 s before the character);
  * a phrase's first word is NOT the phrase start when the voice breathes in first, because silencedetect
    hears the breath as the start of the phrase. The first take did that before eleven phrases; this one
    does it once ("Client ten minutes...": the breath is 0.22 s before the word). The word is placed where
    the level comes up after the gap that follows the breath;
  * every time was checked by cutting the phrase there and transcribing both halves: the left half ends
    with the word before, the right half begins with this word;
  * one time is set by hand: the closing "hai" of "...bachane ke liye hai." is a soft glide out of "liye"
    that the model never writes (see MAP in scripts/vo_corp_words.py).

Writes public/audio/vo-corp-sync.wav and src/corp/timing.ts, prints the cue sheet, and checks the written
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
SRC = os.path.join(ROOT, "public/audio/vo-corp.mp3")
OUT = os.path.join(ROOT, "public/audio/vo-corp-sync.wav")
SHEET = os.path.join(ROOT, "src/corp/timing.ts")


def arg(name, default):
    return float(sys.argv[sys.argv.index(name) + 1]) if name in sys.argv else default


GSCALE = arg("--gscale", 1.0)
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
    ("hook", "Corporate owners,"),  # 1
    (None, "this one is for you..."),
    ("monday", "Imagine Monday morning."),  # 3
    (None, "Aaj company ki biggest client presentation hai."),
    (None, "Team ready."),
    (None, "Presentation ready."),
    (None, "Client ten minutes mein join karega."),
    ("problem", "Bas ek problem hai..."),  # 8
    (None, "jo abhi kisi ko pata nahi."),
    (None, "Server room ke electrical cabinet mein ek connection raat se heat le raha hai."),
    ("normal", "Bahar?"),  # 11
    (None, "Everything looks perfectly normal."),
    (None, "Laptop on. Wi-Fi on."),
    (None, "Coffee bhi aa gayi."),
    ("down", "Phir suddenly..."),  # 15
    (None, "network down."),
    (None, "Systems offline."),
    (None, "Aur electrical room se smoke."),
    ("stakes", "Ab problem sirf IT issue nahi hai."),  # 19
    (None, "Client waiting."),
    (None, "Team stuck."),
    (None, "Operations stop."),
    ("fault", "Aur sab ek aise fault ki wajah se..."),  # 23
    (None, "jo cabinet ke andar quietly build ho raha tha."),
    ("product", "Yahin The Sentinel ka role aata hai."),  # 25
    ("system", "Sentinel ka clean agent variant enclosed electrical spaces ko monitor karta hai,"),  # 26
    (None, "threat detect karta hai,"),
    (None, "alert bhejta hai..."),
    (None, "aur automatic suppression initiate kar sakta hai."),
    ("sign", "So problem ka first sign smoke nahi..."),  # 30
    (None, "system ka alert ho sakta hai."),
    ("business", "Because corporate fire safety sirf office bachane ke liye nahi hai."),  # 32
    (None, "Business ko rukne se bachane ke liye hai."),
    ("end", "The Sentinel..."),  # 34
    (None, "by The Fire Knight."),
]

# A scene cuts in the middle of the pause before its first phrase: halfway between the last word of the line
# before and the first WORD of the phrase (this voice breathes in first, and the breath belongs to the pause).
# One exception: the voice runs straight on
# from the product line ("...ka role aata hai. Sentinel ka clean agent variant enclosed electrical spaces...")
# with under half a second between them, which would leave the studio card of the real product about two
# seconds on screen. So the card holds through "Sentinel ka clean agent variant" (the words that are about
# the product itself, and its second caption) and the cut to the cabinet lands on "enclosed", the word that
# names the new picture: scene -> (cue, frames before the cue).
CUT_ON = {"system": ("enclosed", 4)}

# cue -> (phrase number from 1, time in the ORIGINAL recording or None for the start of the phrase).
# One cue per word; the comment is the word the cue marks. "corp" is not used for the caption (the title is
# on screen from frame 0) and is set to 0 below.
WORDS = {
    # 1
    "corp": (1, 0.07),  # Corporate
    "owners": (1, 0.45),  # owners,
    # 2
    "thisW": (2, 1.30),  # this
    "one": (2, 1.61),  # one
    "isW": (2, 1.89),  # is
    "forW": (2, 2.07),  # for
    "you": (2, 2.25),  # you…
    # 3
    "imagine": (3, 3.28),  # Imagine
    "monday": (3, 3.76),  # Monday
    "morning": (3, 4.06),  # morning.
    # 4
    "aaj": (4, 4.93),  # Aaj
    "company": (4, 5.16),  # company
    "ki": (4, 5.52),  # ki
    "biggest": (4, 5.78),  # biggest
    "client": (4, 6.20),  # client
    "presentation": (4, 6.46),  # presentation
    "presHai": (4, 7.00),  # hai.
    # 5
    "team": (5, 7.57),  # Team
    "teamReady": (5, 7.74),  # ready.
    # 6
    "pres2": (6, 8.36),  # Presentation
    "presReady": (6, 8.87),  # ready.
    # 7
    "client2": (7, 9.58),  # Client
    "ten": (7, 9.96),  # ten
    "minutes": (7, 10.18),  # minutes
    "mein": (7, 10.42),  # mein
    "join": (7, 10.54),  # join
    "karega": (7, 10.76),  # karega.
    # 8
    "bas": (8, 11.72),  # Bas
    "basEk": (8, 12.23),  # ek
    "problem": (8, 12.45),  # problem
    "problemHai": (8, 12.81),  # hai…
    # 9
    "jo": (9, 13.45),  # jo
    "abhi": (9, 13.66),  # abhi
    "kisi": (9, 14.04),  # kisi
    "kisiKo": (9, 14.36),  # ko
    "pata": (9, 14.48),  # pata
    "pataNahi": (9, 14.70),  # nahi.
    # 10
    "server": (10, 15.48),  # Server
    "room": (10, 15.85),  # room
    "roomKe": (10, 16.03),  # ke
    "electrical": (10, 16.15),  # electrical
    "cabinet": (10, 16.61),  # cabinet
    "cabMein": (10, 17.09),  # mein
    "ek": (10, 17.35),  # ek
    "connection": (10, 17.53),  # connection
    "raat": (10, 18.05),  # raat
    "raatSe": (10, 18.41),  # se
    "heat": (10, 18.57),  # heat
    "heatLe": (10, 18.85),  # le
    "raha": (10, 18.97),  # raha
    "rahaHai": (10, 19.13),  # hai.
    # 11
    "bahar": (11, 19.79),  # Bahar?
    # 12
    "everything": (12, 20.62),  # Everything
    "looks": (12, 20.99),  # looks
    "perfectly": (12, 21.19),  # perfectly
    "normal": (12, 21.63),  # normal.
    # 13
    "laptop": (13, 22.36),  # Laptop
    "laptopOn": (13, 22.76),  # on.
    "wifi": (13, 23.24),  # Wi-Fi
    "wifiOn": (13, 23.68),  # on.
    # 14
    "coffee": (14, 24.35),  # Coffee
    "coffeeBhi": (14, 24.57),  # bhi
    "aa": (14, 24.71),  # aa
    "gayi": (14, 24.81),  # gayi.
    # 15
    "phir": (15, 25.47),  # Phir
    "suddenly": (15, 25.67),  # suddenly…
    # 16
    "network": (16, 26.62),  # network
    "down": (16, 27.06),  # down.
    # 17
    "systems": (17, 27.75),  # Systems
    "offline": (17, 28.30),  # offline.
    # 18
    "aur": (18, 29.21),  # Aur
    "elec2": (18, 29.30),  # electrical
    "room2": (18, 29.82),  # room
    "se": (18, 30.06),  # se
    "smoke": (18, 30.28),  # smoke.
    # 19
    "ab": (19, 31.28),  # Ab
    "problem2": (19, 31.44),  # problem
    "sirf": (19, 31.92),  # sirf
    "it": (19, 32.24),  # IT
    "issue": (19, 32.56),  # issue
    "nahi": (19, 32.80),  # nahi
    "nahiHai": (19, 33.00),  # hai.
    # 20
    "client3": (20, 33.61),  # Client
    "waiting": (20, 33.97),  # waiting.
    # 21
    "team2": (21, 34.63),  # Team
    "stuck": (21, 34.87),  # stuck.
    # 22
    "operations": (22, 35.48),  # Operations
    "stop": (22, 36.12),  # stop.
    # 23
    "aurSab": (23, 36.97),  # Aur
    "sab": (23, 37.15),  # sab
    "sabEk": (23, 37.51),  # ek
    "aise": (23, 37.77),  # aise
    "fault": (23, 38.11),  # fault
    "faultKi": (23, 38.39),  # ki
    "wajah": (23, 38.51),  # wajah
    "wajahSe": (23, 38.77),  # se…
    # 24
    "jo2": (24, 39.33),  # jo
    "cabinet2": (24, 39.49),  # cabinet
    "cabKe": (24, 39.95),  # ke
    "andar": (24, 40.07),  # andar
    "quietly": (24, 40.49),  # quietly
    "build": (24, 41.09),  # build
    "buildHo": (24, 41.39),  # ho
    "raha2": (24, 41.49),  # raha
    "tha": (24, 41.69),  # tha.
    # 25
    "yahin": (25, 42.42),  # Yahin
    "the": (25, 42.77),  # The
    "sentinel": (25, 42.99),  # Sentinel
    "ka": (25, 43.47),  # ka
    "role": (25, 43.57),  # role
    "aata": (25, 43.79),  # aata
    "aataHai": (25, 43.99),  # hai.
    # 26
    "sentinel2": (26, 44.60),  # Sentinel
    "senKa": (26, 45.07),  # ka
    "clean": (26, 45.21),  # clean
    "agent": (26, 45.49),  # agent
    "variant": (26, 45.81),  # variant
    "enclosed": (26, 46.33),  # enclosed
    "elec3": (26, 46.91),  # electrical
    "spaces": (26, 47.37),  # spaces
    "spacesKo": (26, 47.79),  # ko
    "monitor": (26, 47.95),  # monitor
    "monKarta": (26, 48.37),  # karta
    "monHai": (26, 48.65),  # hai,
    # 27
    "threat": (27, 49.11),  # threat
    "detect": (27, 49.31),  # detect
    "detKarta": (27, 49.63),  # karta
    "detHai": (27, 49.93),  # hai,
    # 28
    "alert": (28, 50.30),  # alert
    "bhejta": (28, 50.60),  # bhejta
    "bhejHai": (28, 50.96),  # hai…
    # 29
    "aur3": (29, 51.37),  # aur
    "automatic": (29, 51.59),  # automatic
    "suppression": (29, 52.15),  # suppression
    "initiate": (29, 52.67),  # initiate
    "kar": (29, 53.13),  # kar
    "sakta": (29, 53.29),  # sakta
    "saktaHai": (29, 53.59),  # hai.
    # 30
    "so": (30, 54.20),  # So
    "problem3": (30, 54.32),  # problem
    "probKa": (30, 54.70),  # ka
    "first": (30, 54.86),  # first
    "sign": (30, 55.22),  # sign
    "smoke2": (30, 55.64),  # smoke
    "smokeNahi": (30, 56.04),  # nahi…
    # 31
    "system": (31, 56.62),  # system
    "sysKa": (31, 57.07),  # ka
    "alert2": (31, 57.31),  # alert
    "ho": (31, 57.69),  # ho
    "sakta2": (31, 57.81),  # sakta
    "sakta2Hai": (31, 58.11),  # hai.
    # 32
    "because": (32, 58.68),  # Because
    "corporate2": (32, 58.94),  # corporate
    "fire": (32, 59.36),  # fire
    "safety": (32, 59.66),  # safety
    "sirf2": (32, 60.14),  # sirf
    "office": (32, 60.40),  # office
    "bachane": (32, 60.74),  # bachane
    "ke": (32, 61.10),  # ke
    "liye": (32, 61.20),  # liye
    "nahi2": (32, 61.34),  # nahi
    "nahi2Hai": (32, 61.52),  # hai.
    # 33
    "business": (33, 62.10),  # Business
    "bizKo": (33, 62.55),  # ko
    "rukne": (33, 62.75),  # rukne
    "rukneSe": (33, 63.13),  # se
    "bachane2": (33, 63.25),  # bachane
    "ke2": (33, 63.63),  # ke
    "liye2": (33, 63.73),  # liye
    "hai2": (33, 63.90),  # hai.
    # 34
    "tp": (34, 64.55),  # The
    "tpSentinel": (34, 64.69),  # Sentinel…
    # 35
    "logo": (35, 65.62),  # by
    "fireKnight": (35, 65.80),  # The Fire Knight.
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
cue["corp"] = 0.0  # the title is on screen from frame 0: a finished poster
cue["dm"] = round(cue["logo"] + min(1.2, (finish - cue["logo"]) * 0.42), 2)
cue["end"] = finish
cuts = []
for i, (scene, _) in enumerate(PHRASES):
    if scene in CUT_ON:
        k, lead_frames = CUT_ON[scene]
        cuts.append((scene, round((int(cue[k] * 30 + 0.5) - lead_frames) / 30, 4)))  # timing.ts rounds x.5 up
    elif scene:
        # the pause runs to the phrase's first WORD: the breath before it is part of the pause, not of the line
        first = next(k for k, (n, _) in WORDS.items() if n == i + 1)
        cuts.append((scene, 0.0 if i == 0 else round((end[i - 1] / T + cue[first]) / 2, 2)))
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
        " * they are silenced in the voice track and keep their time. Their cues are where the new words are\n"
        " * expected to fall: estimates, until a new take is measured.\n"
    )

sheet = (
    """/**
 * "Corporate owners" reel (Monday-morning client presentation; a connection heating inside the
 * server room's electrical cabinet; the Sentinel, clean agent model) - cue sheet in SECONDS,
 * SYNCED TO THE CLIENT'S ELEVENLABS VOICEOVER (public/audio/vo-corp.mp3, %.2f s, %d words).
 * Written by scripts/vo_corp_sync.py: %s. No word is cut.
 * Voice track: public/audio/vo-corp-sync.wav (%.2f s). Reel = voice + %.1f s logo hold = %.2f s.
 * Every caption word and picture event has its own cue, measured on the recording (see the script for
 * how). Scenes read their beats with at(scene, cue) and ats(scene, ...cues); scripts/sound_corp.py parses
 * this file. Scene cuts sit in the middle of a pause in the voice, except the cut to the cabinet, which
 * lands on "enclosed" so the product card holds through "Sentinel ka clean agent variant".
%s *
%s
 */
export const CUE = {
"""
    % (dur, words, mode, vo_end, HOLD, finish, muted, "\n".join(rows))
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
