"""Word times of the client's take for the Christmas reel: src/santa-driver/vo-santa.json.

  python3 scripts/santa_vo_words.py <the unpacked model folder> [--list] [--check] [--write]

  --list   every phrase of the recording with the model's words and characters (write PHRASES and MAP from it)
  (none)   the table of cues with their times, then the cue lines scripts/vo_strip.py reads
  --check  cuts every phrase at each word time and transcribes both halves; read the two columns by eye
  --write  writes the json; scripts/santa_estimate.py --voice turns that file into src/santa-driver/timing.ts

The same tool as scripts/vo_demo_words.py: its docstring has the model, the method and the rules for setting
a cue by hand, each found by listening. The script's words and cue names come from P in
scripts/santa_estimate.py, so the two files cannot disagree.

No take has been measured yet (24 Dec 2026). PHRASES, MAP and FIX belong to one recording: run --list on the
take, fill in PHRASES (how many words it says between one pause and the next) and MAP (where the model's
words do not match the script's one to one), then read every cue on the sound and put corrections in FIX.
SRC may be set from outside: SRC=<recording> python3 scripts/santa_vo_words.py <model> --list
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
SRC = os.environ.get("SRC") or os.path.join(HERE, "public/audio/vo-santa.mp3")
OUT = os.path.join(HERE, "src/santa-driver/vo-santa.json")
VOICE = "the client's own take, public/audio/vo-santa.mp3, as recorded"
BACK = 0.03  # a character's spike sits about this long after its sound begins
# Silence the mix puts before the recording (scripts/santa_vo.sh). The times in the json stay those of the recording.
LEAD = 0.08

# The script, line by line: scene, text, and the cue name of each word ("-" = a word that belongs to the cue
# before it: "Fire" and "Knight" after "The").
_src = open(os.path.join(HERE, "scripts", "santa_estimate.py")).read()
_ns = {}
exec(_src[_src.index("P = [") : _src.index("ORDER = [")], _ns)
LINES, _text, _cs = [], [], []
for _scene, _words, _pause in _ns["P"]:
    if not _text:
        _first = _scene
    for _cue, _w, _syl in _words:
        _text.append(_w)
        _cs += [_cue] + ["-"] * (len(_w.split()) - 1)
    if _text[-1][-1] in ".?" and not _text[-1].endswith("..."):
        LINES.append((_first, " ".join(_text), " ".join(_cs)))
        _text, _cs = [], []
assert not _text and len(LINES) == 16
# every word of the script in order: (line, key, cue or None, the word as written)
FLAT = []
for _n, (_scene, _text, _cues) in enumerate(LINES, 1):
    _ws = [w for w in _text.split() if re.search(r"\w", w)]
    _cs = _cues.split()
    assert len(_ws) == len(_cs), (_n, len(_ws), len(_cs))
    for _w, _c in zip(_ws, _cs):
        FLAT.append((_n, _c if _c != "-" else "_%d" % len(FLAT), None if _c == "-" else _c, _w))
assert len(FLAT) == 145 and len({k for _, k, _, _ in FLAT}) == 145

# How many words the take says between one pause and the next (--list shows them).
PHRASES = []
# where the model's words do not match the cues one to one: phrase -> [(model word, character in it)] per cue.
# ("at", seconds) is a time set by hand.
MAP = {}
# Cue times set by hand from the sound (scripts/vo_strip.py), in seconds of the recording.
FIX = {}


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
# (the folder is sherpa-onnx-omnilingual-asr-1600-languages-300M-ctc-int8-2025-11-12, unpacked)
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
