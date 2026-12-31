"""New Year reel 2 "The last photo of the year" x The Protector (the client's own script of 31 Dec 2026,
src/photo/VO_ELEVENLABS.txt): its cue sheet, estimated before the client's voiceover exists.

It writes src/photo/timing.ts with one cue per spoken word. The same tool as scripts/ranger_estimate.py.

usage: python3 scripts/photo_estimate.py            writes the file and prints the scene lengths
       python3 scripts/photo_estimate.py --dry      prints only
       python3 scripts/photo_estimate.py --voice <json>   the word times of a recording instead
"""
import os
import sys

BASE, PER_SYL, FINAL = 0.09, 0.113, 0.09

SPEC = [
    ("a", "@hook New:1 Year:1 ki:1 raat:1 /-/ ghar:1 se:1 nikalne:3 se:1 pehle:2 /-/ ek:1 photo:2 /-/ le:1 lena.:2 /0.35/ Kyun?:1", 0.6),
    ("b", "@imagine Imagine:3 karo.:2", 0.4),
    ("c", "Naye:2 kapde:2 pehne,:2 /0.15/ mirror:2 selfie:2 li,:1 /0.2/ @lock ghar:1 lock:1 kiya:2 /-/ aur:1 party:2 ke:1 liye:2 /-/ nikal:2 gaye.:2", 0.5),
    ("d", "@street Raat:1 ke:1 12:2 baje,:2 /0.15/ poora:2 mohalla:3 /-/ celebrate:3 kar:1 raha:2 hai.:1", 0.5),
    ("e", "@balcony Lekin:2 ek:1 jalta:2 hua:2 /-/ patakha:3 /-/ aapki:2 balcony:3 mein:1 /-/ gir:1 gaya.:2", 0.45),
    ("f", "Kapdon:2 mein:1 aag:1 lagi:2 /0.1/ @spread aur:1 ghar:1 ke:1 andar:2 /-/ phailne:2 lagi.:2", 0.5),
    ("g", "@party Aap:1 bahar:2 /-/ naye:2 saal:1 ki:1 memories:3 /-/ bana:2 rahe:2 ho.:1", 0.4),
    ("h", "@inside Aur:1 ghar:1 ke:1 andar?:2 /0.35/ Purani:3 memories:3 /-/ jal:1 rahi:2 hain.:1", 0.5),
    ("i", "@photos Family:3 photographs.:3 /0.35/ @toys Bachpan:2 ki:1 cheezein.:2 /0.35/ @gifts Parents:2 ke:1 gifts.:1", 0.55),
    ("j", "@shop Kuch:1 cheezein:2 dobara:3 /-/ khareedi:3 ja:1 sakti:2 hain.:1", 0.4),
    ("k", "Lekin:2 sab:1 kuch:1 nahi.:2", 0.65),
    ("l", "@empty Agar:2 aap:1 ghar:1 par:1 nahi:2 ho,:1 /0.2/ toh:1 unhe:2 protect:2 karne:2 ke:1 liye:2 kaun:1 hai?:1", 1.1),
    ("m", "@product The:1 Protector:3 /0.55/ @detect detects:2 indoor:2 /-/ fire:2 threats,:1 /0.25/ @alert sends:1 alerts:2 /0.45/ @spray and:1 automatically:6 activates:3 /-/ suppression.:3", 0.7),
    ("n", "@newmem Iss:1 New:1 Year,:1 /0.2/ nayi:2 memories:3 banao.:3 /0.35/ @wall Purani:3 memories:3 ko:1 /-/ risk:1 mein:1 mat:1 daalo.:2", 0.6),
    ("o", "@end Happy:2 and:1 Safe:1 /-/ New:1 Year:1 /0.15/ from:1 The:1 Fire:2 Knight.:1", 0.0),
]
HOLD = 2.6  # the end frame: logo, line, WhatsApp
CUT_BEFORE = 0.07  # a scene that starts in the middle of a phrase cuts this long before its word

# --voice <json>: the times of a recording (scripts/photo_vo_words.py) instead of the estimate
VOICE = None
if "--voice" in sys.argv:
    import json
    VOICE = json.load(open(sys.argv[sys.argv.index("--voice") + 1]))
    _lead = VOICE["lead"]
    _wt = [x + _lead for x in VOICE["words"]]
    _pz = [(a + _lead, b + _lead) for a, b in VOICE["pauses"]]
t = 0.10
cue, cuts, order, lines = {}, {}, [], []
words = syls = 0
prev_end = 0.0
for letter, text, after in SPEC:
    n = 0
    s_start = None
    said = []
    toks = text.split()
    pending_scene = None
    mid = False  # the next word follows a "/-/" or runs on with no pause
    for i, tok in enumerate(toks):
        if tok.startswith("@"):
            pending_scene = tok[1:]
            continue
        if tok.startswith("/"):
            v = tok.strip("/")
            if v != "-":
                cue_last = True
                t += FINAL + float(v)
            continue
        w, syl = tok.rsplit(":", 1)
        n += 1
        if VOICE:
            t = _wt[words]
            _gap = [(a, b) for a, b in _pz if b <= t + 0.06 and b >= t - 0.12]
            prev_end = _gap[0][0] if _gap else t  # where the voice stopped before this word, if a pause precedes it
        if pending_scene:
            first = not order
            cuts[pending_scene] = 0.0 if first else round((prev_end + t) / 2 if t - prev_end > 0.12 else t - CUT_BEFORE, 2)
            order.append(pending_scene)
            pending_scene = None
        if s_start is None:
            s_start = t
        cue[f"{letter}{n}"] = round(t, 2)
        t += BASE + PER_SYL * int(syl)
        prev_end = t
        words += 1
        syls += int(syl)
        said.append(w)
    t += FINAL
    prev_end = t
    if VOICE and letter == "o":
        prev_end = t = VOICE["end"] + _lead
    lines.append(f" * {s_start:6.2f}-{t:5.2f}  {' '.join(said)}")
    t += after
voice_end = prev_end
cue["tag"] = round(cue["o8"] + 0.9, 2)
cue["num"] = round(cue["o8"] + 1.4, 2)
finish = round(round((voice_end + HOLD) * 30) / 30, 4)
cue["end"] = finish
cuts["finish"] = finish

out = [
    "/**",
    ' * New Year reel "The last photo of the year" x The Protector (the client\'s own script of 31 Dec 2026)',
    " * - cue sheet in SECONDS.",
    (f" * TIMED TO THE CLIENT'S VOICEOVER (public/audio/vo-photo.mp3, word times in src/photo/vo-photo.json; {words} words," if VOICE else f" * ESTIMATED at speaking pace by scripts/photo_estimate.py: no voiceover exists yet ({words} words,"),
    f" * {syls} syllables; voice {voice_end:.2f} s + {HOLD} s end frame = {finish:.2f} s). A cue is its line's letter and",
    " * the word's number in the line. Scenes read their beats with at(scene, cue) and w(scene, line, from, to);",
    " * scripts/sound_photo.py parses this file.",
    " *",
    *lines,
    " */",
    "export const CUE = {",
    *[f"  {k}: {v}," for k, v in cue.items()],
    "} as const;",
    "",
    "/** Scene cut points (seconds), each in a pause in the voice or just before its word. */",
    "const CUTS = {",
    *[f"  {k}: {v}," for k, v in cuts.items()],
    "} as const;",
    "",
    'type K = Exclude<keyof typeof CUTS, "finish">;',
    "const ORDER: K[] = [" + ", ".join(f'"{k}"' for k in order) + "];",
    "const fr = (s: number) => Math.round(s * 30);",
    "",
    "export const P_START = Object.fromEntries(ORDER.map((k) => [k, fr(CUTS[k])])) as Record<K, number>;",
    "export const P_LEN = Object.fromEntries(",
    "  ORDER.map((k, i) => [k, fr(i < ORDER.length - 1 ? CUTS[ORDER[i + 1]] : CUTS.finish) - fr(CUTS[k])]),",
    ") as Record<K, number>;",
    "export const P_TOTAL = fr(CUTS.finish);",
    "",
    "/** Frame of a cue, local to a scene. */",
    "export const at = (scene: K, cue: keyof typeof CUE) => fr(CUE[cue]) - P_START[scene];",
    "/** The frames of words from..to of a line, local to a scene. */",
    "export const w = (scene: K, line: string, from: number, to: number) =>",
    "  Array.from({ length: to - from + 1 }, (_, i) => at(scene, `${line}${from + i}` as keyof typeof CUE));",
    "",
]
path = os.path.join(os.path.dirname(__file__), "..", "src", "photo", "timing.ts")
if "--dry" not in sys.argv:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, "w").write("\n".join(out))
print(f"{words} words, {syls} syllables, voice {voice_end:.2f} s ({words / voice_end:.2f} words/s), reel {finish:.2f} s, {len(cue)} cues")
seq = order + ["finish"]
for a, b in zip(seq, seq[1:]):
    print(f"  {a:8s} {cuts[a]:6.2f}  {cuts[b] - cuts[a]:5.2f} s  {round((cuts[b] - cuts[a]) * 30):4d} f")
print("cuts for scripts/render_parts.sh:", ",".join(str(int(cuts[k] * 30 + 0.5)) for k in order[1:]))
print(f"product name at {cue['m2'] / finish * 100:.0f}% of the reel")
