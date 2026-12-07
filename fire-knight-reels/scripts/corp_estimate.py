"""Corporate Owners reel (the Comodo): the cue sheet BEFORE the client's voiceover existed.

SUPERSEDED: the recording arrived on 7 Dec 2026 and src/corp/timing.ts is now written by
scripts/vo_corp_sync.py from the word times of that take (run scripts/corp_vo.sh). This file is kept
as the record of how the 70.5 s preview was timed, and as the template for the next pre-VO preview.
Running it would replace the synced sheet with the estimate, so it refuses unless given --force.

It writes src/corp/timing.ts with one cue per caption word, timed at this client's speaking pace
(about 2.6 words a second including pauses, measured on their earlier ElevenLabs takes; the take for
this reel came in at 3.15). The cue names are the ones the sync script uses, which is why re-syncing
was a data edit plus a sound rerun.

usage: python3 scripts/corp_estimate.py --force
"""
import os
import sys

if "--force" not in sys.argv:
    sys.exit("corp_estimate.py: src/corp/timing.ts is synced to the client's voiceover (scripts/vo_corp_sync.py). Pass --force to overwrite it with the estimate.")

# word length: a fixed onset plus a share per syllable; the last word of a phrase is held a little
BASE, PER_SYL, FINAL = 0.095, 0.10, 0.08

# (scene, [(cue, spoken word, syllables)...], pause after the phrase in seconds)
P = [
    ("hook", [("corp", "Corporate", 3), ("owners", "owners,", 2)], 0.24),
    ("hook", [("thisW", "this", 1), ("one", "one", 1), ("isW", "is", 1), ("forW", "for", 1), ("you", "you…", 1)], 1.00),
    ("monday", [("imagine", "Imagine", 3), ("monday", "Monday", 2), ("morning", "morning.", 2)], 0.42),
    ("monday", [("aaj", "Aaj", 1), ("company", "company", 3), ("ki", "ki", 1), ("biggest", "biggest", 2), ("client", "client", 2), ("presentation", "presentation", 4), ("presHai", "hai.", 1)], 0.42),
    ("monday", [("team", "Team", 1), ("teamReady", "ready.", 2)], 0.40),
    ("monday", [("pres2", "Presentation", 4), ("presReady", "ready.", 2)], 0.40),
    ("monday", [("client2", "Client", 2), ("ten", "ten", 1), ("minutes", "minutes", 2), ("mein", "mein", 1), ("join", "join", 1), ("karega", "karega.", 3)], 0.60),
    ("problem", [("bas", "Bas", 1), ("basEk", "ek", 1), ("problem", "problem", 2), ("problemHai", "hai…", 1)], 0.42),
    ("problem", [("jo", "jo", 1), ("abhi", "abhi", 2), ("kisi", "kisi", 2), ("kisiKo", "ko", 1), ("pata", "pata", 2), ("pataNahi", "nahi.", 2)], 0.55),
    ("problem", [("server", "Server", 2), ("room", "room", 1), ("roomKe", "ke", 1), ("electrical", "electrical", 4), ("cabinet", "cabinet", 3), ("cabMein", "mein", 1)], 0.26),
    ("problem", [("ek", "ek", 1), ("connection", "connection", 3), ("raat", "raat", 1), ("raatSe", "se", 1), ("heat", "heat", 1), ("heatLe", "le", 1), ("raha", "raha", 2), ("rahaHai", "hai.", 1)], 0.65),
    ("normal", [("bahar", "Bahar?", 2)], 0.42),
    ("normal", [("everything", "Everything", 3), ("looks", "looks", 1), ("perfectly", "perfectly", 3), ("normal", "normal.", 2)], 0.42),
    ("normal", [("laptop", "Laptop", 2), ("laptopOn", "on.", 1)], 0.42),
    ("normal", [("wifi", "Wi-Fi", 2), ("wifiOn", "on.", 1)], 0.42),
    ("normal", [("coffee", "Coffee", 2), ("coffeeBhi", "bhi", 1), ("aa", "aa", 1), ("gayi", "gayi.", 2)], 0.65),
    ("down", [("phir", "Phir", 1), ("suddenly", "suddenly…", 3)], 0.70),
    ("down", [("network", "network", 2), ("down", "down.", 1)], 0.70),
    ("down", [("systems", "Systems", 2), ("offline", "offline.", 2)], 0.70),
    ("down", [("aur", "Aur", 1), ("elec2", "electrical", 4), ("room2", "room", 1), ("se", "se", 1), ("smoke", "smoke.", 1)], 0.65),
    ("stakes", [("ab", "Ab", 1), ("problem2", "problem", 2), ("sirf", "sirf", 1), ("it", "IT", 2), ("issue", "issue", 2), ("nahi", "nahi", 2), ("nahiHai", "hai.", 1)], 0.60),
    ("stakes", [("client3", "Client", 2), ("waiting", "waiting.", 2)], 0.75),
    ("stakes", [("team2", "Team", 1), ("stuck", "stuck.", 1)], 0.75),
    ("stakes", [("operations", "Operations", 4), ("stop", "stop.", 1)], 0.80),
    ("fault", [("aurSab", "Aur", 1), ("sab", "sab", 1), ("sabEk", "ek", 1), ("aise", "aise", 2), ("fault", "fault", 1), ("faultKi", "ki", 1), ("wajah", "wajah", 2), ("wajahSe", "se…", 1)], 0.42),
    ("fault", [("jo2", "jo", 1), ("cabinet2", "cabinet", 3), ("cabKe", "ke", 1), ("andar", "andar", 2), ("quietly", "quietly", 3), ("build", "build", 1), ("buildHo", "ho", 1), ("raha2", "raha", 2), ("tha", "tha.", 1)], 0.70),
    ("product", [("yahin", "Yahin", 2), ("the", "The", 1), ("comodo", "Comodo", 3), ("ka", "ka", 1), ("role", "role", 1), ("aata", "aata", 2), ("aataHai", "hai.", 1)], 1.25),
    ("system", [("comodo2", "Comodo", 3), ("enclosed", "enclosed", 2), ("elec3", "electrical", 4), ("spaces", "spaces", 2), ("spacesKo", "ko", 1), ("monitor", "monitor", 3), ("monKarta", "karta", 2), ("monHai", "hai,", 1)], 0.32),
    ("system", [("threat", "threat", 1), ("detect", "detect", 2), ("detKarta", "karta", 2), ("detHai", "hai,", 1)], 0.32),
    ("system", [("camera", "camera", 3), ("camSe", "se", 1), ("verify", "verify", 3), ("verKarta", "karta", 2), ("verHai", "hai,", 1)], 0.32),
    ("system", [("alert", "alert", 2), ("bhejta", "bhejta", 2), ("bhejHai", "hai,", 1)], 0.42),
    ("system", [("aur3", "aur", 1), ("automatic", "automatic", 4), ("suppression", "suppression", 3), ("initiate", "initiate", 4), ("kar", "kar", 1), ("sakta", "sakta", 2), ("saktaHai", "hai.", 1)], 0.70),
    ("sign", [("so", "So", 1), ("problem3", "problem", 2), ("probKa", "ka", 1), ("first", "first", 1), ("sign", "sign", 1), ("smoke2", "smoke", 1), ("smokeNahi", "nahi…", 2)], 0.48),
    ("sign", [("system", "system", 2), ("sysKa", "ka", 1), ("alert2", "alert", 2), ("ho", "ho", 1), ("sakta2", "sakta", 2), ("sakta2Hai", "hai.", 1)], 0.65),
    ("business", [("because", "Because", 2), ("corporate2", "corporate", 3), ("fire", "fire", 1), ("safety", "safety", 2)], 0.22),
    ("business", [("sirf2", "sirf", 1), ("office", "office", 2), ("bachane", "bachane", 3), ("ke", "ke", 1), ("liye", "liye", 2), ("nahi2", "nahi", 2), ("nahi2Hai", "hai.", 1)], 0.48),
    ("business", [("business", "Business", 2), ("bizKo", "ko", 1), ("rukne", "rukne", 2), ("rukneSe", "se", 1), ("bachane2", "bachane", 3), ("ke2", "ke", 1), ("liye2", "liye", 2), ("hai2", "hai.", 1)], 0.65),
    ("end", [("tp", "The", 1), ("tpComodo", "Comodo", 3)], 0.30),
    ("end", [("logo", "by", 1), ("fireKnight", "The Fire Knight.", 3)], 0.0),
]
ORDER = ["hook", "monday", "problem", "normal", "down", "stakes", "fault", "product", "system", "sign", "business", "end"]
HOLD = 1.9  # logo hold after the last word
PAUSE = 0.9  # every pause below, scaled (the client's takes are cut with their pauses shortened)
# a scene normally cuts in the middle of the pause before its first word; these cut this long before it
CUT_BEFORE = {"system": 0.30}

t = 0.10
cue, cuts, lines, words = {}, {}, [], 0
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
        words += len(w.split())
    lines.append(f" * {start:6.2f}-{t:5.2f}  {' '.join(w for _, w, _ in ws)}")
    prev_end = t
    t += pause * PAUSE
voice_end = prev_end
cue["corp"] = 0.0  # the title is on screen from frame 0: a finished poster
cue["dm"] = round(cue["fireKnight"] + 1.0, 2)
finish = round(round((voice_end + HOLD) * 30) / 30, 4)
cue["end"] = finish
cuts["finish"] = finish

out = [
    "/**",
    ' * "Corporate owners" reel (Monday-morning client presentation; a connection heating inside the',
    " * server room's electrical cabinet; the Comodo) - cue sheet in SECONDS.",
    f" * ESTIMATED at speaking pace by scripts/corp_estimate.py: no voiceover exists yet ({words} words,",
    f" * voice {voice_end:.2f} s + {HOLD} s logo hold = {finish:.2f} s). Every caption word and picture event has its own",
    " * cue, so syncing to the client's recording is a data edit: scenes read their beats with",
    " * at(scene, cue) and ats(scene, ...cues); scripts/sound_corp.py parses this file.",
    " *",
    *lines,
    " */",
    "export const CUE = {",
    *[f"  {k}: {v}," for k, v in cue.items()],
    "} as const;",
    "",
    "/** Scene cut points (seconds), each in the middle of a pause in the voice. */",
    "const CUTS = {",
    *[f"  {k}: {v}," for k, v in cuts.items()],
    "} as const;",
    "",
    'type K = Exclude<keyof typeof CUTS, "finish">;',
    "const ORDER: K[] = [" + ", ".join(f'"{k}"' for k in ORDER) + "];",
    "const fr = (s: number) => Math.round(s * 30);",
    "",
    "export const Q_START = Object.fromEntries(ORDER.map((k) => [k, fr(CUTS[k])])) as Record<K, number>;",
    "export const Q_LEN = Object.fromEntries(",
    "  ORDER.map((k, i) => [k, fr(i < ORDER.length - 1 ? CUTS[ORDER[i + 1]] : CUTS.finish) - fr(CUTS[k])]),",
    ") as Record<K, number>;",
    "export const Q_TOTAL = fr(CUTS.finish);",
    "",
    "/** Frame of a cue, local to a scene. */",
    "export const at = (scene: K, cue: keyof typeof CUE) => fr(CUE[cue]) - Q_START[scene];",
    "",
]
path = os.path.join(os.path.dirname(__file__), "..", "src", "corp", "timing.ts")
os.makedirs(os.path.dirname(path), exist_ok=True)
open(path, "w").write("\n".join(out))
print(f"{words} words, voice {voice_end:.2f} s, reel {finish:.2f} s, {len(cue)} cues")
for k in ORDER:
    print(f"  {k:9s} {cuts[k]:6.2f}")
