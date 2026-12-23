"""Word times of the client's own take for the Comodo real-demo reel: src/demo/vo-demo.json.

  python3 scripts/vo_demo_words.py <the unpacked model folder> [--list] [--check] [--write]

  --list   every phrase of the recording with the model's words and characters (write PHRASES and MAP from it)
  (none)   the table of cues with their times, then the cue lines scripts/vo_strip.py reads, then what
           differs from the json already written
  --check  cuts every phrase at each word time and transcribes both halves; read the two columns by eye
  --write  writes src/demo/vo-demo.json (every line and word, in seconds of the recording, and the lead
           of silence the mix puts before it);
           scripts/demo_vo_sync.py turns that file into src/demo/timing.ts

The same tool as scripts/vo_corp_words.py and scripts/vo_taala_words.py (their docstrings have the method
and the rules, each found by listening): the sherpa-onnx Omnilingual CTC model
(sherpa-onnx-omnilingual-asr-1600-languages-300M-ctc-int8-2025-11-12) writes one character at a time with
a timestamp, and a space with its own timestamp at every word boundary. Its times are a first placement,
good to about a tenth of a second. Every cue is then read on the sound itself (scripts/vo_strip.py: a
10 ms strip of level and hiss round the cue, formants where the level says nothing) and the ones more than
about 15 ms late or 70 ms early are set by hand in FIX, by these rules:
  p t k b d g ch j    0.03 s before the burst or release (the closure before it is silence or a murmur)
  s sh z, strong      where the hiss starts
  f h, faint          0.07 s before the voice comes in (the hiss before that is 25 to 30 dB down)
  l r n m w y, vowels where the level dips or the formants start to move; the model's time if nothing shows
  "... ta hai", "... ti hai", "ho raha hai" are one vowel that glides: "hai" starts where the first
  formant starts to open or the second to rise
A caption may lead its word a little and must never trail it.

The take (23 Dec 2026, ElevenLabs, public/audio/vo-demo.mp3, 68.36 s, 188 words) is the script of
src/demo/VO_ELEVENLABS.txt word for word. LINES is that script with the cue name of every word (the names
the scenes read); PHRASES is how this take groups the words between its pauses. A new take has its own
phrases, breaths and pace: run --list and write PHRASES, MAP and FIX again from nothing.

What this take taught (55 of its 188 cues were set by hand):
  - Its length was not the forecast. The 62 s estimate (scripts/demo_estimate.py) was fitted to the client's
    last take, "Do baar" (6.15 syllables a second while speaking), and gave this script 49.7 s of speech and
    10.5 s of pauses. This take speaks at 5.72 syllables a second (55.7 s of speech for the script's 319
    syllables) and pauses for 12.4 s (25 pauses, 0.20 to 0.68 s): 68.1 s. A reader's pace changes from take
    to take and with the script (this one is full of English technical terms). Give a forecast as a range,
    and measure the take before saying how long its reel will be.
  - A long hiss is one sound: the "s" of "sabse" runs 0.16 s, and the cue is where it starts, not where the
    vowel comes in.
  - A short word after a tapped r hides in it: "ab" in "aur ab dekhiye" starts on the tap's release (the
    level never dips; the second formant turns).
  - Most "... ta hai" and "... ti hai" endings were within the tolerance as the model placed them. Probe
    the formants before moving one: two hand times entered from the level alone ("jalne", "but") were
    withdrawn when the probe showed the voice bar and the release where the tool's own rule had put them.
  - The --check columns cannot be read by their count. The model changes script between the whole phrase
    and a cut clip (Devanagari, Urdu, Malayalam, Roman), drops "aur", "ab", "hai", "the", "an", "ki" and
    "and" from short clips, and writes a stop for a clip that ends in a closure. Read every line by eye
    for a word that sits on the wrong side of a cut; nothing else in it means anything.
  - On the strip (scripts/vo_strip.py) the cue is the eleventh cell: ten cells before the bar, the cue's
    own cell after it. Three cues were first read one cell off.
"""
import json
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
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(HERE, "public/audio/vo-demo.mp3")
OUT = os.path.join(HERE, "src/demo/vo-demo.json")
VOICE = "the client's own take (ElevenLabs, 23 Dec 2026), public/audio/vo-demo.mp3, as recorded"
BACK = 0.03  # a character's spike sits about this long after its sound begins
# Silence the mix puts before the recording (scripts/demo_vo.sh): the take starts on its first word, 0.02 s
# into the file. scripts/demo_vo_sync.py adds it to every time; the times in the json stay those of the recording.
LEAD = 0.08

# The script, line by line: scene, text, and the cue name of each word ("-" = a word no scene reads).
LINES = [
    ("hook", "Jalne ki smell aayi, aapne ignore ki… par smell aayi kahan se, kabhi socha?",
     "jalne jalneKi smell aayi aapne ignore ki par smell2 aayi2 kahan se kabhi socha"),
    ("solved", "Smell chali gayi, toh lagta hai problem solve ho gayi.",
     "smell3 chali gayi toh lagta lagtaHai problem solve solveHo solveGayi"),
    ("inside", "But agar issue store room ke andar abhi bhi build ho raha ho toh?",
     "but agar issue store room ke andar abhi bhi build buildHo raha rahaHo rahaToh"),
    ("talk", "Aur isi liye aaj hum sirf baat nahi karenge.",
     "aur isi liye aaj hum sirf baat nahi karenge"),
    ("intro", "Hum aapko Comodo ka real product demo dikhayenge.",
     "hum2 aapko comodo ka real product demo dikhayenge"),
    ("product", "Yeh hai Comodo — enclosed, high-value spaces ke liye automatic fire detection and suppression system.",
     "yeh yehHai comodo2 enclosed high spaces keLiye liye2 automatic fire detection and suppression system"),
    ("setup", "Ab dekhiye, jab controlled fire actually start hoti hai, system kaise respond karta hai.",
     "ab dekhiye jab controlled fire2 actually start hoti hotiHai system2 kaise respond karta kartaHai"),
    ("take1", "Controlled ignition start hoti hai.",
     "controlled2 ignition start2 hoti2 hoti2Hai"),
    ("take1", "Initially flame small hai.",
     "initially flame small smallHai"),
    ("take1", "Yahi woh stage hai jahan early detection sabse zyada matter karti hai.",
     "yahi woh stage stageHai jahan early detection2 sabse zyada matter karti kartiHai"),
    ("take1", "Comodo protected zone ko continuously monitor karta hai.",
     "comodo3 protected zone ko continuously monitor monKarta monHai"),
    ("take1", "Threat detect aur verify hone ke baad, system automatic response initiate kar sakta hai.",
     "threat detect aur2 verify hone keBaad baad system3 automatic2 response initiate kar sakta saktaHai"),
    ("take1", "Aur ab dekhiye—",
     "aur3 ab2 dekhiye2"),
    ("take1", "Comodo responds.",
     "comodo4 responds"),
    ("take1", "Suppression directly risk area par deploy hota hai.",
     "suppression2 directly risk area par2 deploy hota hotaHai"),
    ("take2", "Aap real time mein dekh sakte ho ki flame quickly knock down hoti hai.",
     "aap real2 time mein dekh sakte sakteHo ki2 flame2 quickly knock down hoti3 hoti3Hai"),
    ("take2", "Without waiting for someone to first open the door or reach for an extinguisher.",
     "without waiting for someone to first open the door or reach for2 an extinguisher"),
    ("close", "Smell ignore karna easy hai.",
     "smell4 ignore2 karna easy easyHai"),
    ("close", "Lekin andar kya ho raha hai, woh jaanna zyada important hai.",
     "lekin andar2 kya ho2 raha2 raha2Hai woh2 jaanna zyada2 important importantHai"),
    ("end", "Comodo by The Fire Knight.",
     "tp logo fireKnight - -"),
]
# every word of the script in order: (line, key, cue or None, the word as written)
FLAT = []
for _n, (_scene, _text, _cues) in enumerate(LINES, 1):
    _ws = [w for w in _text.split() if re.search(r"\w", w)]
    _cs = _cues.split()
    assert len(_ws) == len(_cs), (_n, len(_ws), len(_cs))
    for _w, _c in zip(_ws, _cs):
        FLAT.append((_n, _c if _c != "-" else "_%d" % len(FLAT), None if _c == "-" else _c, _w))
assert len(FLAT) == 188 and len({k for _, k, _, _ in FLAT}) == 188

# How many words this take says between one pause and the next (26 phrases; --list shows them).
PHRASES = [4, 3, 5, 2, 10, 14, 9, 8, 3, 11, 9, 5, 5, 4, 12, 8, 14, 3, 2, 8, 14, 14, 5, 11, 1, 4]
# where the model's words do not match the cues one to one: phrase -> [(model word, character in it)] per cue.
# Run with --list first: it prints every phrase's model words and characters with their indexes.
# ("at", seconds) is a time set by hand.
MAP = {
    2: [(0, 0), (1, 0), (1, -2)],  # "ignorki": the k is "ki"
    6: [(0, 0), (1, 0), (2, 0), (3, 0), (3, -3), (4, 0), (5, 0), (6, 0), (7, 0), (8, 0), (9, 0), (9, -2), (10, 0), (10, -2)],  # "storroom", "hora", "hoto"
    7: [(0, 0), (1, 0), (2, 0), (3, 0), (4, 0), (5, 0), (6, 0), (7, 0), (8, 0)],  # "karen ge" is one cue
    9: [(0, 0), (1, 0), (1, 2)],  # "heku modo": the k is "Comodo"
    10: [(0, 0), (1, 0), (3, 0), (4, 0), (5, 0), (6, 0), (7, 0), (8, 0), (9, 0), (10, 0), (11, 0)],  # "high value" is one cue
    13: [(0, 0), (1, 1), (2, 0), (3, 0), (4, 0)],  # "control dignition": the d ends "controlled"
    15: [(0, 0), (1, 0), (2, 0), (3, 0), (4, 0), (5, 0), (6, 0), (7, 0), (9, 0), (10, 0), (11, 0), (12, 0)],  # "sab se" is one cue
    18: [(0, 0), (0, -2), (1, 0)],  # "aurb": the b is "ab" (its vowel is not written: see FIX)
    21: [(0, 0), (1, 0), (2, 0), (3, 0), (4, 0), (5, 0), (6, 0), (7, 0), (8, 0), (9, 0), (10, 0), (10, 3), (11, 0), (12, 0)],  # "nakdaun"
    26: [(0, 0), (1, 0), (2, 0), (2, -3)],  # "firenit"
}
# Cue times set by hand from the sound (scripts/vo_strip.py), in seconds of the recording: see the docstring.
# The comment gives what was read: b = burst or release, v = the voice comes in, h = the hiss starts.
FIX = {
    # 3
    "par": 2.945,  # b 2.975
    # 4
    "kabhi": 4.51,  # b 4.54
    # 5
    "toh": 6.66,  # b 6.69 after a closure of 0.13 s
    "solve": 7.64,  # h 7.64
    # 6
    "issue": 9.205,  # v 9.22 after a glottal dip (the r of "agar" taps at 9.11)
    "store": 9.52,  # h 9.52
    "abhi": 10.55,  # v 10.56 after a gap of 60 ms
    "build": 10.94,  # b 10.975
    "buildHo": 11.115,  # the d closes at 11.10 and opens into "ho"
    # 7
    "baat": 13.79,  # b 13.82
    # 8
    "hum2": 15.0,  # a faint h from 15.01, v 15.05
    "aapko": 15.13,  # the m of "hum" ends and the vowel rises from 15.13
    "comodo": 15.48,  # b 15.51
    "real": 16.125,  # a long weak r from 16.13 (third formant down), its vowel at 16.28
    "product": 16.56,  # b 16.59
    "demo": 16.99,  # b 17.02
    # 9
    "yeh": 18.32,  # v 18.33
    "comodo2": 18.8,  # b 18.835 after a closure of 80 ms
    # 10
    "high": 20.39,  # the h is heard from 20.39, v 20.48
    "spaces": 20.92,  # h 20.925
    "keLiye": 21.37,  # b 21.40; the hiss before it is the end of "spaces"
    # 11
    "jab": 25.425,  # b 25.455 after a closure of 70 ms
    "start": 26.975,  # h 26.98
    "hoti": 27.295,  # the h starts as the t of "start" opens, 27.29
    # 12
    "kaise": 28.415,  # b 28.445 after a closure of 70 ms
    # 13
    "controlled2": 30.055,  # b 30.085
    "ignition": 30.54,  # v 30.545, as the d of "controlled" opens
    # 14
    "flame": 32.7,  # h 32.70
    "small": 33.045,  # h 33.05
    # 15
    "early": 35.315,  # v 35.33 after a gap of 40 ms
    "sabse": 36.105,  # h 36.11: its s is 0.16 s long
    # 16
    "comodo3": 38.185,  # b 38.215
    "protected": 38.63,  # b 38.66 after a closure of 80 ms
    "continuously": 39.615,  # b 39.645 after a closure of 80 ms
    "monitor": 40.24,  # the m closes at 40.245 (second formant falls, the hiss band drops), its vowel at 40.34
    # 17
    "aur2": 42.29,  # v 42.30; the blip before it (42.20 to 42.27) is the t of "detect" opening
    "baad": 43.205,  # b 43.235 after a closure of 70 ms
    "initiate": 45.285,  # v 45.29, straight out of the s of "response"
    # 18
    "ab2": 46.96,  # the r of "aur" taps at 46.96 and the vowel of "ab" follows (the model writes only its b)
    # 19
    "comodo4": 47.86,  # b 47.89
    # 20
    "directly": 50.13,  # b 50.16 after a closure of 80 ms
    "par2": 51.245,  # b 51.275
    "deploy": 51.405,  # b 51.435 after a closure of 80 ms
    # 21
    "real2": 52.695,  # the r starts as the p of "aap" opens, 52.69
    "ki2": 54.02,  # b 54.05
    "quickly": 54.6,  # b 54.63 after a closure of 0.1 s
    # 22
    "someone": 56.95,  # h 56.95
    "first": 57.4,  # h 57.405
    "open": 57.77,  # v 57.775, as the t of "first" opens
    # 23
    "smell4": 60.43,  # h 60.42 to 60.44 (it fades in)
    "easy": 61.41,  # the formants leave the a of "karna" at 61.41 (first down, second up) and reach the i by 61.50
    # 24
    "woh2": 64.08,  # v 64.09: a soft w for 0.1 s before its vowel
    # 25
    "tp": 66.345,  # b 66.375
    # 26
    "logo": 67.22,  # b 67.25 after a murmur of 60 ms
    "_187": 67.825,  # the n starts at 67.825 (the hiss band drops)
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
# a new take has its own phrases: --list shows them whatever PHRASES says, everything else needs it to match
assert LIST or (len(segs) == len(PHRASES) and sum(PHRASES) == len(FLAT)), "the recording has %d phrases and PHRASES lists %d (%d words of %d): run --list and write PHRASES again" % (len(segs), len(PHRASES), sum(PHRASES), len(FLAT))
P, _i = [], 0
for _c in PHRASES:
    P.append([k for _, k, _, _ in FLAT[_i : _i + _c]])
    _i += _c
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


# level in dB, 20 ms window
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


def word_end(t0, t1):
    """Where the voice of a phrase's last word stops: the last moment over -38 dB between t0 and t1."""
    ts = np.arange(t0, t1, 0.005)
    up = [t for t in ts if level(t) > -38]
    return float(up[-1]) + 0.005 if up else t1


if LIST:
    # what the model writes for each phrase of the recording: word index, the word, each character and its time
    i = 0
    for n, (a, b) in enumerate(segs, 1):
        c = PHRASES[n - 1] if n <= len(PHRASES) else 0
        cues = [k for _, k, _, _ in FLAT[i : i + c]]
        i += c
        toks, times = decode(a - 0.2, b + 0.2)
        ws, sp = groups(toks, times)
        flag = "" if len(ws) == len(cues) else "   <-- %d model words for %d cues: needs MAP" % (len(ws), len(cues))
        print("%2d  %.2f-%.2f  cues: %s%s" % (n, a, b, " ".join(cues) or "(none in PHRASES)", flag))
        for j, w in enumerate(ws):
            print("      [%d] %-14s space %s   %s" % (j, "".join(ch for ch, _ in w), "%6.2f" % sp[j] if sp[j] is not None else "   -  ", "  ".join("%s %.2f" % (ch, t) for ch, t in w)))
    if len(segs) != len(PHRASES):
        print("\nthe recording has %d phrases and PHRASES lists %d: write PHRASES again from this listing" % (len(segs), len(PHRASES)))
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
    assert t >= last.get(n, -1) + 0.03, "cue %s is not after the one before it" % k
    last[n] = t
    a, b = segs[n - 1]
    print("%2d %-13s %-14s space %s  char %6.2f  ->  %6.3f  %s%s" % (n, k, word, "%6.2f" % s if s is not None else "   -  ", tok, t, how, "   (phrase %.2f-%.2f)" % (a, b) if k == P[n - 1][0] else ""))
print(len(out), "cues")
print("\ncue lines for scripts/vo_strip.py (cue: (phrase, seconds in the recording)):")
for n, k, word, s, tok, t, how in rows:
    if k == P[n - 1][0]:
        print("    # %d" % n)
    print('    "%s": (%d, %s),  # %s' % (k, n, ("%.3f" % t).rstrip("0"), word))

# ---------------- the json: lines and words ----------------
start = {k: out[k][1] for k in out}
phrase_of = {k: out[k][0] for k in out}
keys = [k for _, k, _, _ in FLAT]
words = []
for i, (ln, k, cue, w) in enumerate(FLAT):
    n = phrase_of[k]
    a, b = segs[n - 1]
    if i + 1 < len(FLAT) and phrase_of[keys[i + 1]] == n:
        e = start[keys[i + 1]]
    else:
        e = word_end(start[k], min(dur, b + 0.1))
    words.append({"line": ln, "cue": cue, "w": w, "start": round(start[k], 3), "end": round(e, 3)})
lines = []
for n, (scene, text, _) in enumerate(LINES, 1):
    ws = [w for w in words if w["line"] == n]
    lines.append({"n": n, "scene": scene, "text": text, "start": ws[0]["start"], "end": ws[-1]["end"], "pause": 0.0})
for l, nxt in zip(lines, lines[1:]):
    l["pause"] = round(nxt["start"] - l["end"], 3)
spans = []
for n, cues in enumerate(P, 1):
    ws = [w for w, (_, k, _, _) in zip(words, FLAT) if phrase_of[k] == n]
    spans.append([ws[0]["start"], ws[-1]["end"]])
speech = sum(b - a for a, b in spans)
meta = {
    "voice": VOICE,
    "lead": LEAD,
    "duration": words[-1]["end"],
    "file_duration": round(dur, 3),
    "speech": round(speech, 3),
    "phrases": spans,
    "lines": lines,
    "words": words,
}
print("\n%d words in %d phrases, speech %.1f s (%.2f words/s), pauses %.1f s, last word ends %.2f s, file %.2f s" % (len(words), len(P), speech, len(words) / speech, words[-1]["end"] - words[0]["start"] - speech, words[-1]["end"], dur))

# The times in the json are the ones that were read on the strip and checked. The model does not always
# spell a run-together word the same way (which moves a cue whose MAP entry points at a character), so say
# what a new run would change before writing over it.
if os.path.exists(OUT):
    old = {w["cue"]: w["start"] for w in json.load(open(OUT))["words"] if w["cue"]}
    moved = [(w["cue"], old[w["cue"]], w["start"]) for w in words if w["cue"] in old and abs(old[w["cue"]] - w["start"]) > 0.001]
    print("against %s: %d cues unchanged%s" % (os.path.relpath(OUT, HERE), sum(1 for w in words if w["cue"] in old) - len(moved), "" if not moved else ", %d moved:" % len(moved)))
    for k, a, b in moved:
        print("  moved: %-13s %.3f there, %.3f here%s" % (k, a, b, "   (more than a frame)" if abs(a - b) > 0.033 else ""))
if "--write" in sys.argv:
    with open(OUT, "w") as f:
        json.dump(meta, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print("wrote", os.path.relpath(OUT, HERE))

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
