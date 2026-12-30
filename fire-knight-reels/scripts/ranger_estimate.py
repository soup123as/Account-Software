"""New Year reel "Revenue zero, expenses wahi" x The Ranger (the client's own script of 30 Dec 2026,
src/ranger/VO_ELEVENLABS.txt): its cue sheet, estimated before the client's voiceover exists.

It writes src/ranger/timing.ts with one cue per spoken word. Cue names are the line's letter and the word's
number in the line ("a1" is "New", "l4" is "Ranger"). The same tool as scripts/ghar_estimate.py (its
docstring has the word model): "/0.3/" is a pause, "/-/" a caption break, "@name" starts a scene.

usage: python3 scripts/ranger_estimate.py            writes the file and prints the scene lengths
       python3 scripts/ranger_estimate.py --dry      prints only
       python3 scripts/ranger_estimate.py --voice <json>   the word times of a recording instead
"""
import os
import sys

BASE, PER_SYL, FINAL = 0.09, 0.113, 0.09

SPEC = [
    ("a", "@hook New:1 Year:1 ki:1 subah:2 /-/ aapke:2 business:2 ka:1 /-/ revenue:3 zero:2 /-/ ho:1 jaaye…:2 /0.35/ lekin:2 expenses:3 /-/ wahi:2 rahein,:2 toh?:1", 0.6),
    ("b", "@date 31st:3 December.:3", 0.5),
    ("c", "@gone Employees:3 /-/ ghar:1 ja:1 chuke:2 hain.:1", 0.45),
    ("d", "@plan Aap:1 naye:2 saal:1 ke:1 /-/ sales:1 targets:2 /-/ bana:2 rahe:2 ho.:1", 0.5),
    ("e", "@fault Lekin:2 factory:3 mein:1 /-/ chal:1 rahe:2 generator:4 ke:1 andar:2 /-/ ek:1 fault:1 /-/ develop:3 ho:1 raha:2 hai.:1", 0.5),
    ("f", "@fire Overheating:4 se:1 /-/ aag:1 lagti:2 hai.:1", 0.5),
    ("g", "@damage Jab:1 tak:1 kisi:2 ko:1 /-/ pata:2 chalta:2 hai,:1 /0.2/ machinery:4 /-/ damage:2 ho:1 chuki:2 hai.:1", 0.6),
    ("h", "@expect Naye:2 saal:1 mein:1 /-/ naye:2 targets,:2 /0.2/ naye:2 orders,:2 /0.2/ nayi:2 achievements:4 /-/ expect:2 ki:1 hongi…:2 /0.4/ @loss aisa:2 nuksaan:2 /-/ toh:1 nahi.:2", 0.6),
    ("i", "@prod Aag:1 toh:1 bujh:1 gayi.:2 /0.4/ Lekin:2 ab:1 /-/ production:3 ka:1 kya?:1", 0.6),
    ("j", "@bills Pending:2 orders.:2 /0.3/ Customer:3 commitments.:3 /0.3/ Employees:3 ki:1 salaries.:3 /0.3/ Machine:2 ki:1 EMI.:3", 0.5),
    ("k", "@chhutti Expenses:3 ko:1 toh:1 /-/ chhutti:2 /-/ nahi:2 milti.:2", 0.7),
    ("l", "@product That's:1 where:1 /-/ The:1 Ranger:2 /-/ comes:1 in.:1", 1.0),
    (
        "m",
        "@heat Advanced:3 heat:1 detection,:3 /0.3/ @spray automatic:4 targeted:3 /-/ fire:2 suppression:3 /0.3/ "
        "@backup aur:1 battery:3 backup,:2 /0.25/ taaki:2 power:2 interruption:4 /-/ ke:1 dauraan:2 bhi:1 /-/ system:2 operate:3 kar:1 sake.:1",
        0.6,
    ),
    ("n", "@homes Ek:1 machine:2 band:1 hone:2 se:1 /-/ kitne:2 gharon:2 ki:1 /-/ kamai:3 /-/ ruk:1 sakti:2 hai,:1 /0.3/ kabhi:2 calculate:3 kiya:2 hai?:1", 0.6),
    ("o", "@newplan Iss:1 New:1 Year,:1 /0.25/ sirf:1 business:2 badhane:3 ka:1 /-/ plan:1 mat:1 banao.:3 /0.4/ Use:2 protect:2 karne:2 ka:1 /-/ bhi:1 banao.:3", 0.6),
    ("p", "@end Happy:2 and:1 Safe:1 /-/ New:1 Year:1 /0.15/ from:1 The:1 Fire:2 Knight.:1", 0.0),
]
HOLD = 2.6  # the end frame: logo, line, WhatsApp
CUT_BEFORE = 0.07  # a scene that starts in the middle of a phrase cuts this long before its word

# --voice <json>: the times of a recording (scripts/ranger_vo_words.py) instead of the estimate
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
cue["tag"] = round(cue["p8"] + 0.9, 2)
cue["num"] = round(cue["p8"] + 1.4, 2)
finish = round(round((voice_end + HOLD) * 30) / 30, 4)
cue["end"] = finish
cuts["finish"] = finish

out = [
    "/**",
    ' * New Year reel "Revenue zero, expenses wahi" x The Ranger (the client\'s own script of 30 Dec 2026)',
    " * - cue sheet in SECONDS.",
    (f" * TIMED TO THE CLIENT'S VOICEOVER (public/audio/vo-ranger.mp3, word times in src/ranger/vo-ranger.json; {words} words," if VOICE else f" * ESTIMATED at speaking pace by scripts/ranger_estimate.py: no voiceover exists yet ({words} words,"),
    f" * {syls} syllables; voice {voice_end:.2f} s + {HOLD} s end frame = {finish:.2f} s). A cue is its line's letter and",
    " * the word's number in the line. Scenes read their beats with at(scene, cue) and w(scene, line, from, to);",
    " * scripts/sound_ranger.py parses this file.",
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
    "export const R_START = Object.fromEntries(ORDER.map((k) => [k, fr(CUTS[k])])) as Record<K, number>;",
    "export const R_LEN = Object.fromEntries(",
    "  ORDER.map((k, i) => [k, fr(i < ORDER.length - 1 ? CUTS[ORDER[i + 1]] : CUTS.finish) - fr(CUTS[k])]),",
    ") as Record<K, number>;",
    "export const R_TOTAL = fr(CUTS.finish);",
    "",
    "/** Frame of a cue, local to a scene. */",
    "export const at = (scene: K, cue: keyof typeof CUE) => fr(CUE[cue]) - R_START[scene];",
    "/** The frames of words from..to of a line, local to a scene. */",
    "export const w = (scene: K, line: string, from: number, to: number) =>",
    "  Array.from({ length: to - from + 1 }, (_, i) => at(scene, `${line}${from + i}` as keyof typeof CUE));",
    "",
]
path = os.path.join(os.path.dirname(__file__), "..", "src", "ranger", "timing.ts")
if "--dry" not in sys.argv:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, "w").write("\n".join(out))
print(f"{words} words, {syls} syllables, voice {voice_end:.2f} s ({words / voice_end:.2f} words/s), reel {finish:.2f} s, {len(cue)} cues")
seq = order + ["finish"]
for a, b in zip(seq, seq[1:]):
    print(f"  {a:8s} {cuts[a]:6.2f}  {cuts[b] - cuts[a]:5.2f} s  {round((cuts[b] - cuts[a]) * 30):4d} f")
print("cuts for scripts/render_parts.sh:", ",".join(str(int(cuts[k] * 30 + 0.5)) for k in order[1:]))
print(f"product name at {cue['k6'] / finish * 100:.0f}% of the reel")
