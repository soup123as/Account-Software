"""Word times of the Corporate Owners take, one per cue: the numbers in WORDS in scripts/vo_corp_sync.py.

No forced aligner runs in the cloud container (no torch, and Hugging Face is blocked). What does: the
sherpa-onnx Omnilingual CTC model. It writes one character at a time and gives each a timestamp (20 ms
steps), and it writes a space, with its own timestamp, at every word boundary.

  pip install sherpa-onnx soundfile numpy
  curl -LO https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-omnilingual-asr-1600-languages-300M-ctc-int8-2025-11-12.tar.bz2
  tar xf sherpa-onnx-omnilingual-asr-*.tar.bz2          (292 MB; keep it outside the repository)
  python3 scripts/vo_corp_words.py <the unpacked folder> [--list] [--check]

For a new take, in this order:
  1. --list prints every phrase of the recording with the model's words and characters and their indexes,
     and flags each phrase whose word count differs from its cues in P. A new take pauses in different
     places (the first take of this script had 31 phrases, the second 35), so P is written again from
     this listing; then MAP is written for the flagged phrases.
  2. Without a flag it prints a table (phrase, cue, what the model wrote, the boundary and character
     times, the time chosen and the rule that chose it), then the WORDS lines to paste into
     scripts/vo_corp_sync.py.
  3. --check (below) is read by eye before anything is rendered.

The rules, each found by listening to where the first cut put a word:
  * inside a phrase a word starts 0.03 s before its first character, or at the boundary the model marks
    before it if that is earlier (words that begin with s, n, m, r, w, y or h start 20 to 50 ms before
    their character is written), and never more than 0.07 s before the character;
  * the first word of a phrase is NOT where silencedetect starts the phrase when the voice breathes in
    first: the breath is loud enough to count (up to 0.3 s early). The first take did that before eleven
    of its 31 phrases, the second before one of its 35, so it has to be found again in every take. The
    word is placed where the level comes back up after the quietest spot before its first character;
  * a cue inside a word the model ran together (the "on" of "laptopon", the "se" of "rooms e") is placed
    0.03 s before its own character. MAP says which model word and which character each cue is; it counts
    from the end where the model's spelling of the start varies from run to run. The spelling of the END
    can vary too, so the run finishes by listing every cue that differs by more than a frame from the
    checked time already in the sync script: look at those rows before pasting anything;
  * a word the model never writes (a soft closing "hai" that glides out of the word before it) is still
    spoken and still needs its cue. Confirm it is there (the level steps down but does not stop, and the
    first formant opens the way it does in a clear "hai" elsewhere in the take), then give it a time by
    hand in MAP as ("at", seconds).

--check cuts every phrase at each word time and transcribes both halves: the left half must end with the
word before and the right half must begin with this word. Read the two columns by eye. The model writes
the same word in Latin, Devanagari or another script from one decode to the next, so the automatic
comparison flags nearly everything and only the reading tells you whether a cut is on the boundary.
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
SRC = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public/audio/vo-corp.mp3")
BACK = 0.03  # a character's spike sits about this long after its sound begins

# phrase -> cue names, in spoken order (the take of 8 Dec 2026: 35 phrases)
P = [
    ["corp", "owners"],
    ["thisW", "one", "isW", "forW", "you"],
    ["imagine", "monday", "morning"],
    ["aaj", "company", "ki", "biggest", "client", "presentation", "presHai"],
    ["team", "teamReady"],
    ["pres2", "presReady"],
    ["client2", "ten", "minutes", "mein", "join", "karega"],
    ["bas", "basEk", "problem", "problemHai"],
    ["jo", "abhi", "kisi", "kisiKo", "pata", "pataNahi"],
    ["server", "room", "roomKe", "electrical", "cabinet", "cabMein", "ek", "connection", "raat", "raatSe", "heat", "heatLe", "raha", "rahaHai"],
    ["bahar"],
    ["everything", "looks", "perfectly", "normal"],
    ["laptop", "laptopOn", "wifi", "wifiOn"],
    ["coffee", "coffeeBhi", "aa", "gayi"],
    ["phir", "suddenly"],
    ["network", "down"],
    ["systems", "offline"],
    ["aur", "elec2", "room2", "se", "smoke"],
    ["ab", "problem2", "sirf", "it", "issue", "nahi", "nahiHai"],
    ["client3", "waiting"],
    ["team2", "stuck"],
    ["operations", "stop"],
    ["aurSab", "sab", "sabEk", "aise", "fault", "faultKi", "wajah", "wajahSe"],
    ["jo2", "cabinet2", "cabKe", "andar", "quietly", "build", "buildHo", "raha2", "tha"],
    ["yahin", "the", "sentinel", "ka", "role", "aata", "aataHai"],
    ["sentinel2", "senKa", "clean", "agent", "variant", "enclosed", "elec3", "spaces", "spacesKo", "monitor", "monKarta", "monHai"],
    ["threat", "detect", "detKarta", "detHai"],
    ["alert", "bhejta", "bhejHai"],
    ["aur3", "automatic", "suppression", "initiate", "kar", "sakta", "saktaHai"],
    ["so", "problem3", "probKa", "first", "sign", "smoke2", "smokeNahi"],
    ["system", "sysKa", "alert2", "ho", "sakta2", "sakta2Hai"],
    ["because", "corporate2", "fire", "safety", "sirf2", "office", "bachane", "ke", "liye", "nahi2", "nahi2Hai"],
    ["business", "bizKo", "rukne", "rukneSe", "bachane2", "ke2", "liye2", "hai2"],
    ["tp", "tpSentinel"],
    ["logo", "fireKnight"],
]
# where the model's words do not match the cues one to one: phrase -> [(model word, character in it)] per cue.
# Run with --list first: it prints every phrase's model words and characters with their indexes.
# ("at", seconds) is a time set by hand, for a word the model does not write at all.
MAP = {
    1: [(0, 0), (-1, -4)],  # "copr donus": the d is the end of "Corporate"; "onus" is "owners"
    7: [(0, 0), (1, 0), (2, 0), (3, 0), (4, 0), (5, 0)],  # "kare ga" is one cue
    14: [(0, 0), (1, 0), (2, 0), (2, 1)],  # "aagayi": the g is "gayi"
    19: [(0, 0), (1, 0), (2, 0), (3, 0), (5, 0), (6, 0), (7, 0)],  # "I T" is one cue
    21: [(0, 0), (0, -4)],  # "dimstak": the s is "stuck"
    25: [(0, 0), (1, 0), (2, 0), (3, 0), (3, 1), (3, -3), (4, 0)],  # "karolaata": k is "ka", r is "role", the aa is "aata"
    32: [(0, 0), (1, 0), (2, 0), (3, 0), (5, 0), (6, 0), (7, 0), (8, 0), (9, 0), (10, 0), (11, 0)],  # "safe ty"
    # the closing "hai" is spoken, but as a soft glide out of "liye" (about 8 dB under it, no h) and the model
    # never writes it. Placed where the vowel starts to open (first formant 380 -> 460 Hz, on its way to the
    # 600-700 Hz of the "hai" that ends phrase 32) and the level steps down.
    33: [(0, 0), (1, 0), (2, 0), (3, 0), (4, 0), (5, 0), (6, 0), ("at", 63.90)],
    35: [(0, 0), (1, 0)],  # by | The Fire Knight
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

last = {}
for n, k, word, s, tok, t, how in rows:
    assert t >= last.get(n, 0) + 0.03, "cue %s is not after the one before it" % k
    last[n] = t
    a, b = segs[n - 1]
    print("%2d %-13s %-14s space %s  char %6.2f  ->  %6.3f  %s%s" % (n, k, word, "%6.2f" % s if s is not None else "   -  ", tok, t, how, "   (phrase %.2f-%.2f)" % (a, b) if k == P[n - 1][0] else ""))
print(len(out), "cues")
print("\nWORDS for scripts/vo_corp_sync.py (cue: (phrase, seconds in the recording)):")
for n, k, word, s, tok, t, how in rows:
    if k == P[n - 1][0]:
        print("    # %d" % n)
    print('    "%s": (%d, %.2f),  # %s' % (k, n, t, word))

# The times in the sync script are the ones that were listened to and checked. The model does not always
# spell a run-together word the same way (it wrote "rooms" for "room se" on one run and "room" on another,
# which moved "se" by 0.1 s because MAP then pointed at a different character), so say what has moved.
sync = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "vo_corp_sync.py")).read()
have = {k: float(v) for k, v in re.findall(r'"(\w+)": \(\d+, ([0-9.]+)\)', sync)}
moved = [(k, have[k], out[k][1]) for k in out if k in have and abs(have[k] - out[k][1]) > 0.033]
new = [k for k in out if k not in have]
print("\nagainst WORDS in scripts/vo_corp_sync.py: %d cues within a frame%s" % (len(out) - len(moved) - len(new), "" if not new else ", %d not in it yet" % len(new)))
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
