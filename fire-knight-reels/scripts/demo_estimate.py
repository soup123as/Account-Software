"""Comodo real-demo reel (the client's script of 17 Dec 2026, built round the client's two real demo
clips): the cue sheet BEFORE the client's voiceover exists.

The script's opening and closing were written round an electrical fault ("MCB trip hui, aapne reset ki…",
"cabinet ke andar"). The Comodo is water-based and for small spaces with an ordinary fire, so on 21 Dec
2026 the client chose to have those lines rewritten for a shop's store room ("Jalne ki smell aayi, aapne
ignore ki…", "store room ke andar", "open the door", "Smell ignore karna easy hai."). Five lines changed;
every other word is the client's. The MCB cut is commit 10d6ef9.

It writes src/demo/timing.ts with one cue per caption word, timed at this client's speaking pace. The word
model was fitted to their last take ("Do baar", 177 words, 279 syllables, 45.4 s of speech and 8.2 s of
pauses): a fixed onset per word plus a share per syllable, the last word of a phrase held a little. This
script has far more syllables per word (English technical terms), so it runs longer than its word count
suggests.

Scenes read their beats with at(scene, cue) and ats(scene, ...cues); scripts/sound_demo.py parses the same
file. The two real takes are tied to cues, not to seconds: the scene works out each take's in-point so the
frame the discharge is first seen on lands on its word (see src/demo/scenes.tsx). When the recording
arrives, a sync script writes the same cue names from the word times of the take (scripts/vo_taala_sync.py
is the template), so re-syncing is a data edit plus a sound rerun.

usage: python3 scripts/demo_estimate.py
"""
import os

BASE, PER_SYL, FINAL = 0.08, 0.100, 0.08

# (scene, [(cue, spoken word, syllables)...], pause after the phrase in seconds)
P = [
    # 1 "Jalne ki smell aayi, aapne ignore ki… par smell aayi kahan se, kabhi socha?"
    ("hook", [("jalne", "Jalne", 2), ("jalneKi", "ki", 1), ("smell", "smell", 1), ("aayi", "aayi,", 2)], 0.14),
    ("hook", [("aapne", "aapne", 2), ("ignore", "ignore", 2), ("ki", "ki…", 1)], 0.34),
    ("hook", [("par", "par", 1), ("smell2", "smell", 1), ("aayi2", "aayi", 2), ("kahan", "kahan", 2), ("se", "se,", 1)], 0.16),
    ("hook", [("kabhi", "kabhi", 2), ("socha", "socha?", 2)], 0.50),
    # 2 "Smell chali gayi, toh lagta hai problem solve ho gayi."
    ("solved", [("smell3", "Smell", 1), ("chali", "chali", 2), ("gayi", "gayi,", 2)], 0.14),
    ("solved", [("toh", "toh", 1), ("lagta", "lagta", 2), ("lagtaHai", "hai", 1), ("problem", "problem", 2), ("solve", "solve", 1), ("solveHo", "ho", 1), ("solveGayi", "gayi.", 2)], 0.45),
    # 3 "But agar issue store room ke andar abhi bhi build ho raha ho toh?"
    ("inside", [("but", "But", 1), ("agar", "agar", 2), ("issue", "issue", 2), ("store", "store", 1), ("room", "room", 1), ("ke", "ke", 1), ("andar", "andar", 2)], 0.10),
    ("inside", [("abhi", "abhi", 2), ("bhi", "bhi", 1), ("build", "build", 1), ("buildHo", "ho", 1), ("raha", "raha", 2), ("rahaHo", "ho", 1), ("rahaToh", "toh?", 1)], 0.50),
    # 4 "Aur isi liye aaj hum sirf baat nahi karenge."
    ("talk", [("aur", "Aur", 1), ("isi", "isi", 2), ("liye", "liye", 2), ("aaj", "aaj", 1), ("hum", "hum", 1), ("sirf", "sirf", 1), ("baat", "baat", 1), ("nahi", "nahi", 2), ("karenge", "karenge.", 3)], 0.42),
    # 5 "Hum aapko Comodo ka real product demo dikhayenge."
    ("intro", [("hum2", "Hum", 1), ("aapko", "aapko", 2), ("comodo", "Comodo", 3), ("ka", "ka", 1), ("real", "real", 1), ("product", "product", 2), ("demo", "demo", 2), ("dikhayenge", "dikhayenge.", 4)], 0.45),
    # 6 "Yeh hai Comodo — enclosed, high-value spaces ke liye automatic fire detection and suppression system."
    ("product", [("yeh", "Yeh", 1), ("yehHai", "hai", 1), ("comodo2", "Comodo —", 3)], 0.28),
    ("product", [("enclosed", "enclosed,", 2)], 0.12),
    ("product", [("high", "high-value", 3), ("spaces", "spaces", 2), ("keLiye", "ke", 1), ("liye2", "liye", 2)], 0.10),
    ("product", [("automatic", "automatic", 4), ("fire", "fire", 1), ("detection", "detection", 3), ("and", "and", 1), ("suppression", "suppression", 3), ("system", "system.", 2)], 0.42),
    # 7 "Ab dekhiye, jab controlled fire actually start hoti hai, system kaise respond karta hai."
    ("setup", [("ab", "Ab", 1), ("dekhiye", "dekhiye,", 3)], 0.16),
    ("setup", [("jab", "jab", 1), ("controlled", "controlled", 2), ("fire2", "fire", 1), ("actually", "actually", 3), ("start", "start", 1), ("hoti", "hoti", 2), ("hotiHai", "hai,", 1)], 0.14),
    ("setup", [("system2", "system", 2), ("kaise", "kaise", 2), ("respond", "respond", 2), ("karta", "karta", 2), ("kartaHai", "hai.", 1)], 0.42),
    # 8 "Controlled ignition start hoti hai."
    ("take1", [("controlled2", "Controlled", 2), ("ignition", "ignition", 3), ("start2", "start", 1), ("hoti2", "hoti", 2), ("hoti2Hai", "hai.", 1)], 0.36),
    # 9 "Initially flame small hai."
    ("take1", [("initially", "Initially", 4), ("flame", "flame", 1), ("small", "small", 1), ("smallHai", "hai.", 1)], 0.38),
    # 10 "Yahi woh stage hai jahan early detection sabse zyada matter karti hai."
    ("take1", [("yahi", "Yahi", 2), ("woh", "woh", 1), ("stage", "stage", 1), ("stageHai", "hai", 1), ("jahan", "jahan", 2), ("early", "early", 2), ("detection2", "detection", 3)], 0.08),
    ("take1", [("sabse", "sabse", 2), ("zyada", "zyada", 2), ("matter", "matter", 2), ("karti", "karti", 2), ("kartiHai", "hai.", 1)], 0.38),
    # 11 "Comodo protected zone ko continuously monitor karta hai."
    ("take1", [("comodo3", "Comodo", 3), ("protected", "protected", 3), ("zone", "zone", 1), ("ko", "ko", 1), ("continuously", "continuously", 5), ("monitor", "monitor", 3), ("monKarta", "karta", 2), ("monHai", "hai.", 1)], 0.38),
    # 12 "Threat detect aur verify hone ke baad, system automatic response initiate kar sakta hai."
    ("take1", [("threat", "Threat", 1), ("detect", "detect", 2), ("aur2", "aur", 1), ("verify", "verify", 3), ("hone", "hone", 2), ("keBaad", "ke", 1), ("baad", "baad,", 1)], 0.14),
    ("take1", [("system3", "system", 2), ("automatic2", "automatic", 4), ("response", "response", 2), ("initiate", "initiate", 4), ("kar", "kar", 1), ("sakta", "sakta", 2), ("saktaHai", "hai.", 1)], 0.42),
    # 13 "Aur ab dekhiye—"  14 "Comodo responds."
    ("take1", [("aur3", "Aur", 1), ("ab2", "ab", 1), ("dekhiye2", "dekhiye—", 3)], 0.40),
    ("take1", [("comodo4", "Comodo", 3), ("responds", "responds.", 2)], 0.42),
    # 15 "Suppression directly risk area par deploy hota hai."
    ("take1", [("suppression2", "Suppression", 3), ("directly", "directly", 3), ("risk", "risk", 1), ("area", "area", 3), ("par2", "par", 1), ("deploy", "deploy", 2), ("hota", "hota", 2), ("hotaHai", "hai.", 1)], 0.42),
    # 16 "Aap real time mein dekh sakte ho ki flame quickly knock down hoti hai."
    ("take2", [("aap", "Aap", 1), ("real2", "real", 1), ("time", "time", 1), ("mein", "mein", 1), ("dekh", "dekh", 1), ("sakte", "sakte", 2), ("sakteHo", "ho", 1), ("ki2", "ki", 1)], 0.06),
    ("take2", [("flame2", "flame", 1), ("quickly", "quickly", 2), ("knock", "knock", 1), ("down", "down", 1), ("hoti3", "hoti", 2), ("hoti3Hai", "hai.", 1)], 0.38),
    # 17 "Without waiting for someone to first open the door or reach for an extinguisher."
    ("take2", [("without", "Without", 2), ("waiting", "waiting", 2), ("for", "for", 1), ("someone", "someone", 2), ("to", "to", 1), ("first", "first", 1), ("open", "open", 2), ("the", "the", 1), ("door", "door", 1)], 0.10),
    ("take2", [("or", "or", 1), ("reach", "reach", 1), ("for2", "for", 1), ("an", "an", 1), ("extinguisher", "extinguisher.", 4)], 0.50),
    # 18 "Smell ignore karna easy hai."
    ("close", [("smell4", "Smell", 1), ("ignore2", "ignore", 2), ("karna", "karna", 2), ("easy", "easy", 2), ("easyHai", "hai.", 1)], 0.40),
    # 19 "Lekin andar kya ho raha hai, woh jaanna zyada important hai."
    ("close", [("lekin", "Lekin", 2), ("andar2", "andar", 2), ("kya", "kya", 1), ("ho2", "ho", 1), ("raha2", "raha", 2), ("raha2Hai", "hai,", 1)], 0.16),
    ("close", [("woh2", "woh", 1), ("jaanna", "jaanna", 2), ("zyada2", "zyada", 2), ("important", "important", 3), ("importantHai", "hai.", 1)], 0.60),
    # 20 "Comodo by The Fire Knight."
    ("end", [("tp", "Comodo", 3)], 0.10),
    ("end", [("logo", "by", 1), ("fireKnight", "The Fire Knight.", 3)], 0.0),
]
ORDER = ["hook", "solved", "inside", "talk", "intro", "product", "setup", "take1", "take2", "close", "end"]
HOLD = 1.9  # logo hold after the last word
# a scene normally cuts in the middle of the pause before its first word; these cut this long before it
CUT_BEFORE = {}

t = 0.10
cue, cuts, lines, words, syls = {}, {}, [], 0, 0
prev_scene, prev_end = None, 0.0
for scene, ws, pause in P:
    if scene != prev_scene:
        cuts[scene] = 0.0 if prev_scene is None else round(t - CUT_BEFORE[scene] if scene in CUT_BEFORE else (prev_end + t) / 2, 2)
        prev_scene = scene
    start = t
    for i, (k, w, syl) in enumerate(ws):
        assert k not in cue, k
        cue[k] = round(t, 2)
        t += BASE + PER_SYL * syl + (FINAL if i == len(ws) - 1 else 0)
        words += len([x for x in w.split() if x not in ("—",)])
        syls += syl
    lines.append(f" * {start:6.2f}-{t:5.2f}  {' '.join(w for _, w, _ in ws)}")
    prev_end = t
    t += pause
voice_end = prev_end
cue["num"] = round(cue["fireKnight"] + 0.95, 2)  # the WhatsApp line, after the wordmark
finish = round(round((voice_end + HOLD) * 30) / 30, 4)
cue["end"] = finish
cuts["finish"] = finish

out = [
    "/**",
    " * Comodo real-demo reel (the client's script of 17 Dec 2026, built round their two real demo clips; the",
    " * opening and closing lines rewritten on 21 Dec 2026 for a shop's store room, not an electrical cabinet) -",
    " * cue sheet in SECONDS.",
    f" * ESTIMATED at speaking pace by scripts/demo_estimate.py: no voiceover exists yet ({words} words,",
    f" * {syls} syllables; voice {voice_end:.2f} s + {HOLD} s logo hold = {finish:.2f} s). Every caption word and picture",
    " * event has its own cue, so syncing to the client's recording is a data edit: scenes read their beats",
    " * with at(scene, cue) and ats(scene, ...cues); scripts/sound_demo.py parses this file.",
    " *",
    *lines,
    " */",
    "export const CUE = {",
    *[f"  {k}: {v}," for k, v in cue.items()],
    "} as const;",
    "",
    "/** Scene cut points (seconds), each in a pause in the voice. */",
    "const CUTS = {",
    *[f"  {k}: {v}," for k, v in cuts.items()],
    "} as const;",
    "",
    'type K = Exclude<keyof typeof CUTS, "finish">;',
    "const ORDER: K[] = [" + ", ".join(f'"{k}"' for k in ORDER) + "];",
    "const fr = (s: number) => Math.round(s * 30);",
    "",
    "export const M_START = Object.fromEntries(ORDER.map((k) => [k, fr(CUTS[k])])) as Record<K, number>;",
    "export const M_LEN = Object.fromEntries(",
    "  ORDER.map((k, i) => [k, fr(i < ORDER.length - 1 ? CUTS[ORDER[i + 1]] : CUTS.finish) - fr(CUTS[k])]),",
    ") as Record<K, number>;",
    "export const M_TOTAL = fr(CUTS.finish);",
    "",
    "/** Frame of a cue, local to a scene. */",
    "export const at = (scene: K, cue: keyof typeof CUE) => fr(CUE[cue]) - M_START[scene];",
    "",
]
path = os.path.join(os.path.dirname(__file__), "..", "src", "demo", "timing.ts")
os.makedirs(os.path.dirname(path), exist_ok=True)
open(path, "w").write("\n".join(out))
print(f"{words} words, {syls} syllables, voice {voice_end:.2f} s ({words / voice_end:.2f} words/s), reel {finish:.2f} s, {len(cue)} cues")
order = ORDER + ["finish"]
for a, b in zip(order, order[1:]):
    print(f"  {a:8s} {cuts[a]:6.2f}  {cuts[b] - cuts[a]:5.2f} s  {round((cuts[b] - cuts[a]) * 30):4d} f")
fr = lambda s: int(s * 30 + 0.5)
print("take1: scene start to 'responds'", fr(cue["responds"]) - fr(cuts["take1"]), "f; after it", fr(cuts["take2"]) - fr(cue["responds"]), "f")
print("take2: scene start to 'flame'", fr(cue["flame2"]) - fr(cuts["take2"]), "f, to 'quickly'", fr(cue["quickly"]) - fr(cuts["take2"]), "f; scene", fr(cuts["close"]) - fr(cuts["take2"]), "f")
print("intro: scene start to 'real'", fr(cue["real"]) - fr(cuts["intro"]), "f; scene", fr(cuts["product"]) - fr(cuts["intro"]), "f")
print("setup: scene start to 'jab'", fr(cue["jab"]) - fr(cuts["setup"]), "f; from 'jab' to the end", fr(cuts["take1"]) - fr(cue["jab"]), "f")
