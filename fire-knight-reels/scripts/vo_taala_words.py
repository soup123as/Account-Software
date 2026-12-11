"""Word times of the "Do baar" take, one per cue: the numbers in WORDS in scripts/vo_taala_sync.py.

The same tool as scripts/vo_corp_words.py (its docstring has the method and the rules, each found by
listening): the sherpa-onnx Omnilingual CTC model writes one character at a time with a timestamp, and a
space with its own timestamp at every word boundary.

  python3 scripts/vo_taala_words.py <the unpacked model folder> [--list] [--check]

  --list   every phrase of the recording with the model's words and characters (write P and MAP from it)
  (none)   the table of cues and the WORDS lines to paste into scripts/vo_taala_sync.py
  --check  cuts every phrase at each word time and transcribes both halves; read the two columns by eye

The take (11 Dec 2026, "Bunty", 53.79 s, 177 words) is quick: 30 phrases, pauses of 0.18 to 0.52 s, and
about four words a second while it speaks. Several lines the script sets apart are one phrase here
("Hum ghar se ... yaad aati hain." is sixteen words without a pause; "Threat confirm ho toh alert ...
photo capture hoti hai" is fifteen; "Shayad ab yeh bhi ... ya nahi." is fifteen).

What this take added: the model's character times are not good to a frame at this pace. Against the sound
itself (scripts/vo_strip.py: a 10 ms strip of level and hiss round every cue, formants where the level says
nothing) its spikes sat from 40 ms before a sound to 110 ms after it ("The Protector": "the" 55 ms late,
"Protector" 65 ms late, in a phrase the model chose to write in Malayalam script; "yeh" 45 ms late;
"sunega" 35 ms late), and the 0.03/0.07 s rule puts a word that opens with a long closure up to 0.1 s
before its burst ("do", "toh", "dekh", "taala"). So every cue was read on the strip and the ones more than
about 15 ms late or 70 ms early are set by hand in FIX, by these rules:
  p t k b d g ch j    0.03 s before the burst or release (the closure before it is silence or a murmur)
  s sh z, strong      where the hiss starts
  f h, faint          0.07 s before the voice comes in (the hiss before that is 25 to 30 dB down)
  l r n m w y, vowels where the level dips or the formants start to move; the model's time if nothing shows
  "... ta hai", "... ti hain", "chhupa hai", "yahi hai" are one vowel that glides: "hai" starts where the
  second formant starts to rise (or the first to open), about 40 ms into the vowel
"""
import os
import re
import subprocess
import sys

import numpy as np
import sherpa_onnx

args = [a for a in sys.argv[1:] if not a.startswith("--")]
if not args:
    sys.exit(__doc__)
D = args[0]
SRC = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public/audio/vo-taala.mp3")
BACK = 0.03  # a character's spike sits about this long after its sound begins

# phrase -> cue names, in spoken order (the take of 11 Dec 2026: 30 phrases)
P = [
    ["taala", "laga", "ke", "doW", "baar", "kheench", "ke2", "dekhte", "ho"],
    ["phir", "lift", "mein", "jaate", "ek", "thought", "aata", "aataHai"],
    ["gas", "band", "ki", "thi", "na"],
    ["wapas", "jaake", "check"],
    ["iron", "unplugged"],
    ["lights", "off"],
    ["charger", "nikala"],
    ["sab", "confirm", "karke", "finally", "nikle"],
    ["lekin", "fridge"],
    ["woh", "on", "rahega"],
    ["wifi", "router"],
    ["on2"],
    ["inverter"],
    ["connected"],
    ["aur", "woh2", "extension", "board", "jo", "sofa", "ke3", "peeche", "chhupa", "chhupaHai"],
    ["usko", "last", "time", "kab", "dekha", "tha"],
    ["problem", "yahi", "yahiHai"],
    ["hum", "ghar", "se", "nikalte", "waqt", "un", "cheezon", "ko", "check2", "karte", "hain", "jo2", "humein", "yaad", "aati", "aatiHain"],
    ["fire", "risk", "zaroori", "nahi", "wahi", "wahiSe", "aaye"],
    ["aur2", "agar", "ghar2", "khaali", "khaaliHo"],
    ["smoke", "alarm", "baj", "bhi", "gaya", "toh", "sunega", "kaun"],
    ["ext", "rakha", "rakhaHai", "toh2", "use", "karega", "kaun2"],
    ["yahin", "the", "protector", "difference", "create", "karta", "kartaHai"],
    ["ceiling", "ceilSe", "flame", "heat", "aur3", "gas2", "monitor", "monKarta", "rehta", "rehtaHai"],
    ["threat", "confirm2", "confHo", "confToh", "alert", "aapke", "phone", "par", "aa", "sakta", "saktaHai", "photo", "capture", "hoti", "hotiHai"],
    ["aur4", "suppression", "automatically", "activate", "actHo", "sakta2", "sakta2Hai"],
    ["ghar3", "se2", "nikalte2", "waqt2", "hum2", "taala2", "check3", "karte2", "hain2"],
    ["shayad", "ab", "yeh", "bhi2", "check4", "karna", "chahiye", "kiW", "andar", "koi", "dekh", "raha", "rahaHai", "ya", "yaNahi"],
    ["tp", "tpProtector"],
    ["logo", "fireKnight"],
]
# where the model's words do not match the cues one to one: phrase -> [(model word, character in it)] per cue.
# Run with --list first: it prints every phrase's model words and characters with their indexes.
# ("at", seconds) is a time set by hand.
MAP = {
    2: [(0, 0), (1, 0), (2, 0), (3, 0), (5, 0), (6, 0), (7, 0), (8, 0)],  # "jaate jaate" is one cue
    3: [(0, 0), (1, 0), (2, 0), (3, 0), (3, -2)],  # "thina": the n is "na"
    4: [(0, 0), (1, 0), (1, -4)],  # "jagchhek": the chh is "check"
    11: [(0, 0), (0, -2)],  # "wayfair out": the r that ends the first word begins "router"
    15: [(0, 0), (1, 0), (2, 0), (3, 0), (4, 0), (5, 0), (6, 0), (7, 0), (8, 0), (8, -1)],  # "chhupay": the y is "hai"
    16: [(0, 0), (2, 0), (3, 0), (4, 0), (5, 0), (6, 0)],  # "us ko" is one cue
    17: [(0, 0), (1, 0), (1, -1)],  # "yahie": the last vowel is "hai"
    21: [(0, 0), (0, -3), (1, 0), (1, -2), (2, 0), (3, 0), (4, 0), (6, 0)],  # "smokalam", "bajbhi", "sune ga"
    23: [(0, 0), (1, 0), (2, 0), (3, 0), (4, 0), (5, 0), (5, -1)],  # "kartae": the last vowel is "hai"
    25: [(0, 0), (1, 0), (2, 0), (3, 0), (4, 0), (5, 0), (6, 0), (7, 0), (8, 0), (8, 1), (9, 0), (10, 0), (11, 0), (12, 0), (13, 0)],  # "aasakta"
    28: [(0, 0), (1, 0), (2, 0), (3, 0), (4, 0), (5, 0), (6, 0), (7, 0), (8, 0), (9, 0), (10, 0), (11, 0), (11, -1), (12, 0), (13, 0)],  # "raae": the last vowel is "hai"
    30: [(0, 0), (1, 0)],  # by | The Fire Knight
}
# Cue times set by hand from the sound (scripts/vo_strip.py), in seconds of the recording: see the docstring.
# The comment gives what was read: b = burst or release, v = the voice comes in, h = the hiss starts.
FIX = {
    # 1  Taala laga ke do baar kheench ke dekhte ho?
    "doW": 0.935,  # b 0.965 after a 0.17 s closure
    "baar": 1.12,  # b 1.155
    "kheench": 1.395,  # b 1.425
    "dekhte": 1.895,  # b 1.925
    "ho": 2.19,  # "te" is 2.13 to 2.19; the second formant starts down at 2.19
    # 2
    "jaate": 3.385,  # v 3.42
    # 3  Gas band ki thi na?
    "gas": 5.09,  # b 5.12 after 0.07 s of voice bar
    "band": 5.405,  # b 5.435
    # 4
    "jaake": 6.80,  # the s of "wapas" runs into the j; v 6.85
    # 5, 7
    "iron": 7.695,  # v 7.69
    "charger": 9.515,  # b 9.525
    # 8  Sab confirm karke finally nikle.
    "sab": 10.59,  # h 10.58
    "karke": 11.31,  # b 11.345
    "finally": 11.685,  # faint f from 11.61, v 11.755
    # 9
    "fridge": 12.99,  # faint f from 12.985, v 13.06
    # 11
    "router": 15.035,  # the r is the dip at 15.05
    # 15  Aur woh extension board jo sofa ke peeche chhupa hai?
    "woh2": 17.855,  # the w is the dip at 17.87
    "board": 18.475,  # b 18.505
    "jo": 18.69,  # b 18.725 (the d of "board" and the j are one closure from 18.63)
    "peeche": 19.25,  # b 19.285
    # 16
    "kab": 20.93,  # b 20.96
    # 17
    "yahiHai": 22.36,  # the first formant starts to open at 22.35
    # 18  Hum ghar se nikalte waqt un cheezon ko check karte hain jo humein yaad aati hain.
    "ghar": 22.955,  # b 22.985
    "un": 23.915,  # v rises from 23.92
    "jo2": 25.10,  # b 25.135
    # 19
    "risk": 26.73,  # two taps: "fire" 26.705, "risk" 26.745
    # 20
    "ghar2": 28.635,  # b 28.665
    "khaaliHo": 29.205,  # the formants leave "i" at 29.21
    # 21  smoke alarm baj bhi gaya, toh sunega kaun?
    "alarm": 29.935,  # the k of "smoke" opens into it at 29.935
    "baj": 30.215,  # b 30.245
    "gaya": 30.575,  # b 30.605
    "toh": 30.835,  # b 30.865 after a 0.08 s closure
    "sunega": 30.93,  # h 30.93 ("toh" is 0.05 s long)
    "kaun": 31.405,  # b 31.435
    # 22
    "toh2": 33.12,  # b 33.15
    "kaun2": 33.97,  # b 34.00
    # 23  Yahin The Protector difference create karta hai.
    "yahin": 34.545,  # v 34.54
    "the": 34.795,  # the first formant jumps from 336 to 585 Hz at 34.80; no closure
    "protector": 34.90,  # b 34.93
    "difference": 35.525,  # b 35.555
    "karta": 36.205,  # b 36.235
    "kartaHai": 36.45,  # one vowel, 36.41 to 36.50
    # 24  Ceiling se flame, heat aur gas monitor karta rehta hai.
    "flame": 37.45,  # faint f from 37.385, v 37.52
    "heat": 37.95,  # the m of "flame" ends 37.93, v 38.02
    "gas2": 38.43,  # b 38.46
    "rehta": 39.43,  # the r is the dip at 39.455
    # 25  Threat confirm ho toh alert aapke phone par aa sakta hai, photo capture hoti hai
    "confToh": 40.92,  # b 40.95
    "phone": 41.655,  # faint f from 41.60, v 41.705
    "par": 41.895,  # b 41.925
    "aa": 42.005,  # after the tap of "par" at 41.995
    "photo": 42.72,  # faint f from 42.66, v 42.77
    "hoti": 43.33,  # after the tap of "capture" at 43.325
    "hotiHai": 43.585,  # the first formant starts to open at 43.59
    # 26
    "automatically": 44.635,  # v rises from 44.64
    # 27  Ghar se nikalte waqt hum taala check karte hain.
    "ghar3": 46.395,  # b 46.425 after 0.05 s of voice bar
    "taala2": 47.44,  # b 47.47 after a 0.08 s closure
    "check3": 47.72,  # b 47.75
    # 28  Shayad ab yeh bhi check karna chahiye ki andar koi dekh raha hai ya nahi.
    "yeh": 48.885,  # the b of "ab" opens straight into the y (second formant 2200 Hz at 48.89)
    "check4": 49.22,  # b 49.25
    "kiW": 50.00,  # b 50.03
    "andar": 50.165,  # a 0.02 s gap after "ki", v 50.17
    "dekh": 50.745,  # b 50.775 after a 0.12 s closure
    # 29, 30
    "tpProtector": 51.955,  # b 51.985
    "logo": 52.705,  # "by": b 52.735 after 0.05 s of voice bar
    "fireKnight": 52.845,  # "The": b 52.875
}


def silences(path, noise=-38, d=0.18):
    log = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", f"silencedetect=noise={noise}dB:d={d}", "-f", "null", "-"], capture_output=True, text=True).stderr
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


sr = 16000  # what the model takes
# 16-bit, as a .wav would hold it: the model's spelling is sensitive to the last bit of its input
x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", SRC, "-ac", "1", "-ar", str(sr), "-f", "s16le", "-"], capture_output=True, check=True).stdout, dtype=np.int16).astype(np.float32) / 32768.0
dur = len(x) / sr
segs = phrases(silences(SRC), dur)
LIST = "--list" in sys.argv
# a new take has its own phrases: --list shows them whatever P says, everything else needs P to match
assert LIST or len(segs) == len(P), "the recording has %d phrases and P lists %d: run --list and write P again" % (len(segs), len(P))
rec = sherpa_onnx.OfflineRecognizer.from_omnilingual_asr_ctc(model=D + "/model.int8.onnx", tokens=D + "/tokens.txt", num_threads=4)


def decode(a, b):
    """Characters and their times (seconds in the recording) for the audio from a to b."""
    a, b = max(0.0, a), min(dur, b)
    y = x[int(a * sr) : int(b * sr)].copy()
    n = int(0.004 * sr)
    y[:n] *= np.linspace(0, 1, n)
    y[-n:] *= np.linspace(1, 0, n)
    s = rec.create_stream()
    s.accept_waveform(sr, y)
    rec.decode_stream(s)
    r = s.result
    return list(r.tokens), [a + t for t in r.timestamps]


def groups(toks, times):
    """Model words as lists of (character, time); also the time of the space before each word."""
    ws, sp, cur, last_space = [], [], [], None
    for c, t in zip(toks, times):
        if c == " ":
            if cur:
                ws.append(cur)
                cur = []
            last_space = t
        else:
            if not cur:
                sp.append(last_space)
            cur.append((c, t))
    if cur:
        ws.append(cur)
    return ws, sp


# level in dB, 20 ms window, 5 ms hop
HOP = int(0.005 * sr)
WIN = int(0.020 * sr)
pw = np.concatenate([[0.0], np.cumsum(x.astype(np.float64) ** 2)])


def level(t):
    i = int(t * sr)
    a, b = max(0, i - WIN // 2), min(len(x), i + WIN // 2)
    return 10 * np.log10((pw[b] - pw[a]) / max(1, b - a) + 1e-12)


def onset_from_level(tok, lo):
    """The first moment the voice is up after the last quiet spot before the first character (phrase starts)."""
    ts = np.arange(max(lo, tok - 0.16), tok + 0.035, 0.005)
    lv = np.array([level(t) for t in ts])
    q = int(np.argmin(lv))  # the quietest spot: the gap between the breath and the word
    if lv[q] > -45:
        return None  # no clear gap
    for j in range(q, len(ts)):
        if lv[j] > -38:
            return float(ts[j]) - 0.005
    return None


if LIST:
    # what the model writes for each phrase of the recording: word index, the word, each character and its time
    for n, (a, b) in enumerate(segs, 1):
        cues = P[n - 1] if n <= len(P) else []
        toks, times = decode(a - 0.2, b + 0.2)
        ws, sp = groups(toks, times)
        flag = "" if len(ws) == len(cues) else "   <-- %d model words for %d cues: needs MAP" % (len(ws), len(cues))
        print("%2d  %.2f-%.2f  cues: %s%s" % (n, a, b, " ".join(cues) or "(none in P)", flag))
        for i, w in enumerate(ws):
            print("      [%d] %-14s space %s   %s" % (i, "".join(c for c, _ in w), "%6.2f" % sp[i] if sp[i] is not None else "   -  ", "  ".join("%s %.2f" % (c, t) for c, t in w)))
    if len(segs) != len(P):
        print("\nthe recording has %d phrases and P lists %d: write P again from this listing" % (len(segs), len(P)))
    sys.exit(0)

out, rows, full = {}, [], {}
for n, cues in enumerate(P, 1):
    a, b = segs[n - 1]
    toks, times = decode(a - 0.2, b + 0.2)
    ws, sp = groups(toks, times)
    full[n] = (toks, times, ws)
    m = MAP.get(n) or [(i, 0) for i in range(len(cues))]
    assert len(m) == len(cues), (n, len(m), len(cues))
    if n not in MAP:
        assert len(ws) == len(cues), "phrase %d: %d model words for %d cues: %s" % (n, len(ws), len(cues), " ".join("".join(c for c, _ in w) for w in ws))
    for k, (wi, ci) in zip(cues, m):
        if wi == "at":
            out[k] = [n, round(ci, 3)]
            rows.append((n, k, "(by hand)", None, ci, ci, "hand"))
            continue
        tok = ws[wi][ci][1]
        t = tok - BACK
        how = "char"
        space = sp[wi % len(ws)] if ci == 0 else None
        if space is not None and k != cues[0]:
            # the boundary the model marks before the word; a long first sound (s, n, m, r, w, y, h) starts there,
            # well before its character is written. Never more than 0.07 s before the character.
            t = max(min(tok - BACK, space - 0.01), tok - 0.07)
            how = "space" if t < tok - BACK - 1e-6 else "char"
        if k == cues[0]:
            o = onset_from_level(tok, a - 0.02)
            if o is not None and tok - 0.12 <= o <= tok + 0.03:
                t, how = max(o, tok - 0.06), "level"
        t = max(t, a - 0.04)
        word = "".join(c for c, _ in ws[wi][ci:]) if ci else "".join(c for c, _ in ws[wi])
        out[k] = [n, round(t, 3)]
        rows.append((n, k, word, sp[wi % len(ws)] if ci == 0 else None, tok, t, how))

assert set(FIX) <= set(out), sorted(set(FIX) - set(out))
rows = [(n, k, word, s, tok, FIX.get(k, t), "strip (the rule gave %.3f)" % t if k in FIX else how) for n, k, word, s, tok, t, how in rows]
for k, t in FIX.items():
    out[k][1] = t

last = {}
for n, k, word, s, tok, t, how in rows:
    assert t >= last.get(n, 0) + 0.03, "cue %s is not after the one before it" % k
    last[n] = t
    a, b = segs[n - 1]
    print("%2d %-13s %-14s space %s  char %6.2f  ->  %6.3f  %s%s" % (n, k, word, "%6.2f" % s if s is not None else "   -  ", tok, t, how, "   (phrase %.2f-%.2f)" % (a, b) if k == P[n - 1][0] else ""))
print(len(out), "cues")
print("\nWORDS for scripts/vo_taala_sync.py (cue: (phrase, seconds in the recording)):")
for n, k, word, s, tok, t, how in rows:
    if k == P[n - 1][0]:
        print("    # %d" % n)
    print('    "%s": (%d, %s),  # %s' % (k, n, ("%.3f" % t).rstrip("0"), word))

# The times in the sync script are the ones that were listened to and checked. The model does not always
# spell a run-together word the same way (it wrote "rooms" for "room se" on one run and "room" on another,
# which moved "se" by 0.1 s because MAP then pointed at a different character), so say what has moved.
sync = os.path.join(os.path.dirname(os.path.abspath(__file__)), "vo_taala_sync.py")
sync = open(sync).read() if os.path.exists(sync) else ""
have = {k: float(v) for k, v in re.findall(r'"(\w+)": \(\d+, ([0-9.]+)\)', sync)}
moved = [(k, have[k], out[k][1]) for k in out if k in have and abs(have[k] - out[k][1]) > 0.033]
new = [k for k in out if k not in have]
print("\nagainst WORDS in scripts/vo_taala_sync.py: %d cues within a frame%s" % (len(out) - len(moved) - len(new), "" if not new else ", %d not in it yet" % len(new)))
for k, a, b in moved:
    print("  moved: %-13s %.2f there, %.2f here: read its row in the table (and MAP) before pasting" % (k, a, b))

if "--check" in sys.argv:
    def text(toks):
        return "".join(toks).strip()

    def lev(a, b):
        d = list(range(len(b) + 1))
        for i, ca in enumerate(a, 1):
            p, d[0] = d[0], i
            for j, cb in enumerate(b, 1):
                p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (ca != cb))
        return d[-1]

    bad = 0
    for n, cues in enumerate(P, 1):
        a, b = segs[n - 1]
        toks, times, ws = full[n]
        for k in cues[1:]:
            t = out[k][1]
            tok = [r for r in rows if r[1] == k][0][4]
            # what the whole-phrase decode has before and from this word's first character
            cut = min(range(len(times)), key=lambda i: abs(times[i] - tok))
            eL, eR = text(toks[:cut]), text(toks[cut:])
            L, R = text(decode(a - 0.2, t)[0]), text(decode(t, b + 0.2)[0])
            dl = lev(L.replace(" ", "")[-6:], eL.replace(" ", "")[-6:])
            dr = lev(R.replace(" ", "")[:6], eR.replace(" ", "")[:6])
            flag = "" if dl + dr == 0 else "  <-- left %d, right %d   want L[…%s] R[%s…]" % (dl, dr, eL[-12:], eR[:12])
            bad += bool(flag)
            print("%2d %-13s %6.2f  L[…%s]  R[%s…]%s" % (n, k, t, L[-12:], R[:12], flag))
    print("flagged:", bad)
