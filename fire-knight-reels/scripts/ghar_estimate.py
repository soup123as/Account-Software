"""Home reel "Sabse pehle kya lekar bhagoge?" x The Protector (the client's own script of 29 Dec 2026;
src/ghar/VO_ELEVENLABS.txt): its cue sheet, estimated before the client's voiceover exists.

It writes src/ghar/timing.ts with one cue per spoken word. Cue names are the line's letter and the word's
number in the line ("a1" is "Agar", "k6" is "Protector."). The word model is the one of
scripts/santa_estimate.py (a fixed onset per word plus a share per syllable, the last word of a phrase held
a little), at this client's pace in their latest take.

In SPEC, a word is written word:syllables; "/0.2/" ends a phrase with that pause; "/-/" starts a new caption
group with no pause; "@name" starts a scene at the next word. The number after a line is the pause after it.

usage: python3 scripts/ghar_estimate.py          writes timing.ts and prints the figures
       python3 scripts/ghar_estimate.py --dry    prints only
"""
import os
import sys

BASE, PER_SYL, FINAL = 0.09, 0.113, 0.09

SPEC = [
    ("a", "@hook Agar:2 ghar:1 mein:1 aag:1 lagi,:2 /0.2/ toh:1 sabse:2 pehle:2 /-/ kya:1 lekar:2 bhagoge?:3", 0.6),
    ("b", "@grab Laptop?:2 /0.34/ Locker:2 ki:1 chaabi?:2 /0.36/ Ya:1 woh:1 iPhone:2 /-/ jiski:2 EMI:3 abhi:2 bhi:1 /-/ chal:1 rahi:2 hai?:1", 0.56),
    ("c", "@mummy Mummy:2 ko:1 toh:1 /-/ almari:3 mein:1 rakhe:2 /-/ sone:2 ki:1 tension:2 hogi.:2", 0.5),
    ("d", "@papa Papa:2 ko:1 /-/ ghar:1 ke:1 documents:3 ki.:1", 0.62),
    ("e", "@why Lekin:2 ek:1 second…:2 /0.42/ aisi:2 situation:4 /-/ aaye:2 hi:1 kyun?:1", 0.66),
    ("f", "@save Saalon:2 tak:1 paise:2 bachaye,:3 /0.22/ kitni:2 cheezein:2 khareedne:3 se:1 pehle:2 /-/ budget:2 dekha.:2", 0.52),
    ("g", "@build Ghar:1 ki:1 ek-ek:2 cheez:1 /-/ banane:3 mein:1 /-/ saal:1 lage.:2", 0.54),
    ("h", "@lose Aur:1 unhe:2 khone:2 mein:1 /0.12/ kitna:2 waqt:1 lagega?:3", 0.66),
    ("i", "@ext Fire:2 extinguisher:4 /-/ rakha:2 hai?:1 /0.34/ Achhi:2 baat:1 hai.:1", 0.5),
    ("j", "@burn Lekin:2 jab:1 tak:1 aapko:2 /-/ aag:1 ka:1 pata:2 chalega,:3 /0.24/ tab:1 tak:1 /-/ kya-kya:2 /-/ jal:1 chuka:2 hoga?:2", 0.7),
    ("k", "@product Yahin:2 kaam:1 aata:2 hai:1 /0.14/ The:1 Protector.:3", 0.9),
    (
        "l",
        "@detect Aag:1 detect:2 karte:2 hi:1 /0.1/ phone:1 par:1 /-/ instant:2 alert:2 /-/ bhejta:2 hai,:1 /0.3/ "
        "@photo suppression:3 se:1 pehle:2 /-/ insurance:3 evidence:3 ke:1 liye:2 /0.1/ photo:2 capture:2 /-/ karta:2 hai:1 /0.3/ "
        "@spray aur:1 automatically:5 /-/ fire:2 suppression:3 /-/ activate:3 kar:1 sakta:2 hai.:1",
        0.6,
    ),
    ("m", "@remote Ghar:1 par:1 nahi:2 ho?:1 /0.3/ Phone:1 se:1 /-/ live:1 system:2 status:2 /-/ check:1 karo,:2 /0.26/ aur:1 zaroorat:3 padne:2 par:1 /-/ remotely:3 activate:3 /-/ bhi:1 kar:1 sakte:2 ho.:1", 0.6),
    ("n", "@exit Emergency:4 mein:1 aapka:2 kaam:1 /-/ safely:2 bahar:2 nikalna:3 hai,:1 /0.26/ samaan:2 bachana:3 nahi.:2", 0.62),
    ("o", "@emi Ghar:1 ki:1 EMI:3 /-/ khatam:2 hone:2 mein:1 /-/ saal:1 lagte:2 hain.:1 /0.5/ Agar:2 EMI:3 khatam:2 hone:2 /-/ se:1 pehle:2 /0.15/ ghar:1 hi:1 khatam:2 /-/ ho:1 jaye:2 toh?:1", 0.7),
    ("p", "@end The:1 Fire:2 Knight.:1", 0.0),
]
HOLD = 2.6  # the end frame: logo, line, WhatsApp
CUT_BEFORE = 0.07  # a scene that starts in the middle of a phrase cuts this long before its word

# --voice <json>: the times of a recording (scripts/ghar_vo_words.py) instead of the estimate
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
    if VOICE and letter == "p":
        prev_end = t = VOICE["end"] + _lead
    lines.append(f" * {s_start:6.2f}-{t:5.2f}  {' '.join(said)}")
    t += after
voice_end = prev_end
cue["tag"] = round(cue["p1"] + 1.0, 2)
cue["num"] = round(cue["p1"] + 1.5, 2)
finish = round(round((voice_end + HOLD) * 30) / 30, 4)
cue["end"] = finish
cuts["finish"] = finish

out = [
    "/**",
    ' * Home reel "Sabse pehle kya lekar bhagoge?" x The Protector (the client\'s own script of 29 Dec 2026)',
    " * - cue sheet in SECONDS.",
    (f" * TIMED TO THE CLIENT'S VOICEOVER (public/audio/vo-ghar.mp3, word times in src/ghar/vo-ghar.json; {words} words," if VOICE else f" * ESTIMATED at speaking pace by scripts/ghar_estimate.py: no voiceover exists yet ({words} words,"),
    f" * {syls} syllables; voice {voice_end:.2f} s + {HOLD} s end frame = {finish:.2f} s). A cue is its line's letter and",
    " * the word's number in the line. Scenes read their beats with at(scene, cue) and w(scene, line, from, to);",
    " * scripts/sound_ghar.py parses this file.",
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
    "export const G_START = Object.fromEntries(ORDER.map((k) => [k, fr(CUTS[k])])) as Record<K, number>;",
    "export const G_LEN = Object.fromEntries(",
    "  ORDER.map((k, i) => [k, fr(i < ORDER.length - 1 ? CUTS[ORDER[i + 1]] : CUTS.finish) - fr(CUTS[k])]),",
    ") as Record<K, number>;",
    "export const G_TOTAL = fr(CUTS.finish);",
    "",
    "/** Frame of a cue, local to a scene. */",
    "export const at = (scene: K, cue: keyof typeof CUE) => fr(CUE[cue]) - G_START[scene];",
    "/** The frames of words from..to of a line, local to a scene. */",
    "export const w = (scene: K, line: string, from: number, to: number) =>",
    "  Array.from({ length: to - from + 1 }, (_, i) => at(scene, `${line}${from + i}` as keyof typeof CUE));",
    "",
]
path = os.path.join(os.path.dirname(__file__), "..", "src", "ghar", "timing.ts")
if "--dry" not in sys.argv:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, "w").write("\n".join(out))
print(f"{words} words, {syls} syllables, voice {voice_end:.2f} s ({words / voice_end:.2f} words/s), reel {finish:.2f} s, {len(cue)} cues")
seq = order + ["finish"]
for a, b in zip(seq, seq[1:]):
    print(f"  {a:8s} {cuts[a]:6.2f}  {cuts[b] - cuts[a]:5.2f} s  {round((cuts[b] - cuts[a]) * 30):4d} f")
print("cuts for scripts/render_parts.sh:", ",".join(str(int(cuts[k] * 30 + 0.5)) for k in order[1:]))
print(f"product name at {cue['k6'] / finish * 100:.0f}% of the reel")
