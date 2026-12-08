"""Sync the Corporate Owners reel (the Sentinel) to the client's ElevenLabs voiceover.

usage: python3 scripts/vo_corp_sync.py [--gscale 1] [--gmax 9] [--total 0] [--hold 1.9] [--mute 23-25,30] [--dry]

THE PRODUCT CHANGED AFTER THIS TAKE WAS RECORDED (client, 8 Dec 2026: the Comodo is water-based and for small
spaces only; an electrical fire gets the clean agent model, the Sentinel). The take still says the three
Comodo lines (phrases 23-25 and 30), so scripts/corp_vo.sh silences them with --mute until the new take
arrives. PHRASES below stays what the RECORDING says. The cues of those silent phrases are placed where
the NEW words are expected to fall (see WORDS, phrases 23-25 and 30): they are estimates at this voice's
pace, there to drive the captions and the picture until they can be measured on the new take.

  --gscale every pause between two phrases is shortened to this fraction of its length. 1 (the default)
           keeps the recording exactly as it is: this take is 67.5 s, which is the length the reel was
           written for, so nothing is shortened. Only silence is ever shortened: no word is cut and the
           voice keeps its recorded speed.
  --gmax   an upper limit on any pause after scaling, in seconds.
  --total  if > 0, also change the tempo (pitch kept) so that the whole reel is exactly this many seconds.
  --hold   how long the logo holds after the last word.
  --mute   phrase numbers (from 1; ranges allowed) to silence in the voice track while keeping their time,
           for lines the picture no longer matches. For this take: 23-25,30 (see above).

It finds the pauses itself (ffmpeg silencedetect, -38 dB, 0.18 s), so the recording's phrases must be the
31 listed in PHRASES, in order. Every caption word and picture event has its own cue (one per word). Their
times are in WORDS, in seconds of the ORIGINAL recording, so they survive any change to the pauses.

How the word times were found (no forced aligner is installed here):
  * the sherpa-onnx Omnilingual CTC model (asr-models release on GitHub) writes one character at a time and
    gives each a timestamp; a word starts at the boundary the model marks before it, or 0.03 s before its
    first character, whichever is earlier (never more than 0.07 s before the character);
  * this voice breathes in before eleven of the phrases, and silencedetect hears the breath as the start
    of the phrase (up to 0.3 s early). So a phrase's first word is NOT the phrase start: it is placed where
    the level comes up after the gap that follows the breath;
  * every time was checked by cutting the phrase there and transcribing both halves: the left half ends
    with the word before, the right half begins with this word.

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
    (None, "Presentation ready. Client ten minutes mein join karega."),
    ("problem", "Bas"),  # 7
    (None, "ek problem hai..."),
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
    (None, "Client waiting. Team stuck. Operations stop."),
    ("fault", "Aur sab ek aise fault ki wajah se... jo cabinet ke andar"),  # 21
    (None, "quietly build ho raha tha."),
    ("product", "Yahin The Comodo ka role aata hai."),  # 23
    ("system", "Comodo enclosed electrical spaces ko monitor karta hai,"),  # 24
    (None, "threat detect karta hai, camera se verify karta hai, alert bhejta hai... aur automatic suppression initiate kar sakta hai."),
    ("sign", "So problem ka first sign smoke nahi..."),  # 26
    (None, "system ka alert ho sakta hai."),
    ("business", "Because corporate fire safety sirf office bachane ke liye nahi hai."),  # 28
    (None, "Business ko rukne se bachane ke liye hai."),
    ("end", "The Comodo..."),  # 30
    (None, "by The Fire Knight."),
]

# A scene cuts in the middle of the pause before its first phrase: halfway between the last word of the line
# before and the first WORD of the phrase (this voice breathes in first, and the breath belongs to the pause).
# One exception: the voice runs straight on
# from the product line ("...ka role aata hai. Sentinel ka clean agent variant enclosed electrical spaces...")
# with a third of a second between them, which would leave the studio card of the real product about two
# seconds on screen. So the card holds through "Sentinel ka clean agent variant" (the words that are about
# the product itself, and its second caption) and the cut to the cabinet lands on "enclosed", the word that
# names the new picture: scene -> (cue, frames before the cue).
CUT_ON = {"system": ("enclosed", 4)}

# cue -> (phrase number from 1, time in the ORIGINAL recording or None for the start of the phrase).
# One cue per word; the comment is the word the cue marks. "corp" is not used for the caption (the title is
# on screen from frame 0) and is set to 0 below.
WORDS = {
    # 1
    "corp": (1, 0.09),  # Corporate
    "owners": (1, 0.39),  # owners,
    # 2
    "thisW": (2, 1.28),  # this
    "one": (2, 1.58),  # one
    "isW": (2, 1.86),  # is
    "forW": (2, 2.04),  # for
    "you": (2, 2.22),  # you…
    # 3
    "imagine": (3, 3.25),  # Imagine
    "monday": (3, 3.63),  # Monday
    "morning": (3, 3.94),  # morning.
    # 4
    "aaj": (4, 4.70),  # Aaj
    "company": (4, 4.89),  # company
    "ki": (4, 5.25),  # ki
    "biggest": (4, 5.50),  # biggest
    "client": (4, 5.93),  # client
    "presentation": (4, 6.24),  # presentation
    "presHai": (4, 6.79),  # hai.
    # 5
    "team": (5, 7.36),  # Team
    "teamReady": (5, 7.53),  # ready.
    # 6
    "pres2": (6, 8.06),  # Presentation
    "presReady": (6, 8.57),  # ready.
    "client2": (6, 9.13),  # Client
    "ten": (6, 9.59),  # ten
    "minutes": (6, 9.83),  # minutes
    "mein": (6, 10.07),  # mein
    "join": (6, 10.17),  # join
    "karega": (6, 10.41),  # karega.
    # 7
    "bas": (7, 11.32),  # Bas
    # 8
    "basEk": (8, 11.99),  # ek
    "problem": (8, 12.19),  # problem
    "problemHai": (8, 12.55),  # hai…
    # 9
    "jo": (9, 13.14),  # jo
    "abhi": (9, 13.29),  # abhi
    "kisi": (9, 13.59),  # kisi
    "kisiKo": (9, 13.89),  # ko
    "pata": (9, 14.01),  # pata
    "pataNahi": (9, 14.23),  # nahi.
    # 10
    "server": (10, 15.11),  # Server
    "room": (10, 15.46),  # room
    "roomKe": (10, 15.66),  # ke
    "electrical": (10, 15.76),  # electrical
    "cabinet": (10, 16.24),  # cabinet
    "cabMein": (10, 16.66),  # mein
    "ek": (10, 16.96),  # ek
    "connection": (10, 17.12),  # connection
    "raat": (10, 17.62),  # raat
    "raatSe": (10, 17.96),  # se
    "heat": (10, 18.14),  # heat
    "heatLe": (10, 18.46),  # le
    "raha": (10, 18.60),  # raha
    "rahaHai": (10, 18.72),  # hai.
    # 11
    "bahar": (11, 19.38),  # Bahar?
    # 12
    "everything": (12, 20.24),  # Everything
    "looks": (12, 20.58),  # looks
    "perfectly": (12, 20.82),  # perfectly
    "normal": (12, 21.24),  # normal.
    # 13
    "laptop": (13, 22.03),  # Laptop
    "laptopOn": (13, 22.48),  # on.
    "wifi": (13, 22.84),  # Wi-Fi
    "wifiOn": (13, 23.32),  # on.
    # 14
    "coffee": (14, 23.92),  # Coffee
    "coffeeBhi": (14, 24.16),  # bhi
    "aa": (14, 24.28),  # aa
    "gayi": (14, 24.38),  # gayi.
    # 15
    "phir": (15, 25.11),  # Phir
    "suddenly": (15, 25.29),  # suddenly…
    # 16
    "network": (16, 26.31),  # network
    "down": (16, 26.80),  # down.
    # 17
    "systems": (17, 27.56),  # Systems
    "offline": (17, 28.05),  # offline.
    # 18
    "aur": (18, 29.01),  # Aur
    "elec2": (18, 29.11),  # electrical
    "room2": (18, 29.57),  # room
    "se": (18, 29.83),  # se
    "smoke": (18, 30.07),  # smoke.
    # 19
    "ab": (19, 31.25),  # Ab
    "problem2": (19, 31.40),  # problem
    "sirf": (19, 31.84),  # sirf
    "it": (19, 32.14),  # IT
    "issue": (19, 32.46),  # issue
    "nahi": (19, 32.68),  # nahi
    "nahiHai": (19, 32.88),  # hai.
    # 20
    "client3": (20, 33.49),  # Client
    "waiting": (20, 33.85),  # waiting.
    "team2": (20, 34.41),  # Team
    "stuck": (20, 34.79),  # stuck.
    "operations": (20, 35.33),  # Operations
    "stop": (20, 35.91),  # stop.
    # 21
    "aurSab": (21, 36.75),  # Aur
    "sab": (21, 36.94),  # sab
    "sabEk": (21, 37.26),  # ek
    "aise": (21, 37.54),  # aise
    "fault": (21, 37.92),  # fault
    "faultKi": (21, 38.20),  # ki
    "wajah": (21, 38.30),  # wajah
    "wajahSe": (21, 38.56),  # se…
    "jo2": (21, 39.06),  # jo
    "cabinet2": (21, 39.24),  # cabinet
    "cabKe": (21, 39.70),  # ke
    "andar": (21, 39.84),  # andar
    # 22
    "quietly": (22, 40.34),  # quietly
    "build": (22, 40.95),  # build
    "buildHo": (22, 41.25),  # ho
    "raha2": (22, 41.37),  # raha
    "tha": (22, 41.51),  # tha.
    # 23 - SILENT in this cut. The recording says "Yahin The Comodo ka role aata hai."; the new line is
    # "Yahin The Sentinel ka role aata hai.", which has the same rhythm, so the measured times are kept.
    "yahin": (23, 42.43),  # Yahin
    "the": (23, 42.76),  # The
    "sentinel": (23, 42.94),  # Sentinel
    "ka": (23, 43.38),  # ka
    "role": (23, 43.48),  # role
    "aata": (23, 43.68),  # aata
    "aataHai": (23, 43.90),  # hai.
    # 24 and 25 - SILENT in this cut. The recording says "Comodo enclosed electrical spaces ko monitor karta
    # hai, threat detect karta hai, camera se verify karta hai, alert bhejta hai... aur automatic suppression
    # initiate kar sakta hai." The new sentence is "Sentinel ka clean agent variant enclosed electrical spaces
    # ko monitor karta hai, threat detect karta hai, alert bhejta hai... aur automatic suppression initiate
    # kar sakta hai.": four words more at the start, five fewer in the middle, the same from "alert" on.
    # ESTIMATES up to "detect karta hai," (each word given the length it has in this recording, or this
    # voice's usual pace); from "alert" the measured times are kept. Measure them all again on the new take.
    "sentinel2": (24, 44.59),  # Sentinel
    "senKa": (24, 45.04),  # ka
    "clean": (24, 45.16),  # clean
    "agent": (24, 45.46),  # agent
    "variant": (24, 45.84),  # variant
    "enclosed": (24, 46.36),  # enclosed
    "elec3": (24, 46.93),  # electrical
    "spaces": (24, 47.36),  # spaces
    "spacesKo": (25, 47.78),  # ko
    "monitor": (25, 47.91),  # monitor
    "monKarta": (25, 48.32),  # karta
    "monHai": (25, 48.61),  # hai,
    "threat": (25, 49.10),  # threat
    "detect": (25, 49.32),  # detect
    "detKarta": (25, 49.68),  # karta
    "detHai": (25, 49.99),  # hai,
    "alert": (25, 50.67),  # alert
    "bhejta": (25, 51.05),  # bhejta
    "bhejHai": (25, 51.44),  # hai,
    "aur3": (25, 51.84),  # aur
    "automatic": (25, 52.09),  # automatic
    "suppression": (25, 52.63),  # suppression
    "initiate": (25, 53.16),  # initiate
    "kar": (25, 53.58),  # kar
    "sakta": (25, 53.72),  # sakta
    "saktaHai": (25, 53.99),  # hai.
    # 26
    "so": (26, 54.63),  # So
    "problem3": (26, 54.74),  # problem
    "probKa": (26, 55.10),  # ka
    "first": (26, 55.30),  # first
    "sign": (26, 55.66),  # sign
    "smoke2": (26, 56.10),  # smoke
    "smokeNahi": (26, 56.48),  # nahi…
    # 27
    "system": (27, 57.16),  # system
    "sysKa": (27, 57.59),  # ka
    "alert2": (27, 57.85),  # alert
    "ho": (27, 58.29),  # ho
    "sakta2": (27, 58.41),  # sakta
    "sakta2Hai": (27, 58.69),  # hai.
    # 28
    "because": (28, 59.30),  # Because
    "corporate2": (28, 59.56),  # corporate
    "fire": (28, 59.98),  # fire
    "safety": (28, 60.26),  # safety
    "sirf2": (28, 60.72),  # sirf
    "office": (28, 61.02),  # office
    "bachane": (28, 61.38),  # bachane
    "ke": (28, 61.72),  # ke
    "liye": (28, 61.80),  # liye
    "nahi2": (28, 61.92),  # nahi
    "nahi2Hai": (28, 62.10),  # hai.
    # 29
    "business": (29, 62.79),  # Business
    "bizKo": (29, 63.26),  # ko
    "rukne": (29, 63.48),  # rukne
    "rukneSe": (29, 63.90),  # se
    "bachane2": (29, 64.02),  # bachane
    "ke2": (29, 64.38),  # ke
    "liye2": (29, 64.48),  # liye
    "hai2": (29, 64.64),  # hai.
    # 30 - SILENT in this cut: the recording says "The Comodo..."; the new line is "The Sentinel..."
    "tp": (30, 65.37),  # The
    "tpSentinel": (30, 65.47),  # Sentinel
    # 31
    "logo": (31, 66.34),  # by
    "fireKnight": (31, 66.52),  # The Fire Knight.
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
        " * they are silenced in the voice track and keep their time. Their cues are where the NEW words (the\n"
        " * Sentinel lines in VO_ELEVENLABS.txt) are expected to fall: estimates, until the new take is measured.\n"
        " * Record the new take from VO_ELEVENLABS.txt, update PHRASES and WORDS, then drop --mute.\n"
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
