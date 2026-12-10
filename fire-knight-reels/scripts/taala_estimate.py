"""'Do baar' reel (the client's own script of 10 Dec 2026; the Protector at home): the cue sheet BEFORE the
client's voiceover exists.

It writes src/taala/timing.ts with one cue per caption word, timed at this client's speaking pace (their
ElevenLabs takes run 2.37 to 2.65 words a second including pauses). Scenes read their beats with
at(scene, cue) and ats(scene, ...cues); scripts/sound_taala.py parses the same file. When the recording
arrives, a sync script writes the same cue names from the word times of the take, so re-syncing is a data
edit plus a sound rerun (scripts/vo_corp_sync.py is the template).

usage: python3 scripts/taala_estimate.py
"""
import os

# word length: a fixed onset plus a share per syllable; the last word of a phrase is held a little
BASE, PER_SYL, FINAL = 0.10, 0.104, 0.08

# (scene, [(cue, spoken word, syllables)...], pause after the phrase in seconds)
P = [
    ("hook", [("taala", "Taala", 2), ("laga", "laga", 2), ("ke", "ke", 1), ("doW", "do", 1), ("baar", "baar", 1), ("kheench", "kheench", 1), ("ke2", "ke", 1), ("dekhte", "dekhte", 2), ("ho", "ho?", 1)], 0.70),
    ("lift", [("phir", "Phir", 1), ("lift", "lift", 1), ("mein", "mein", 1), ("jaate", "jaate-jaate", 4), ("ek", "ek", 1), ("thought", "thought", 1), ("aata", "aata", 2), ("aataHai", "hai…", 1)], 0.50),
    ("gas", [("gas", "“Gas", 1), ("band", "band", 1), ("ki", "ki", 1), ("thi", "thi", 1), ("na", "na?”", 1)], 0.85),
    ("gas", [("wapas", "Wapas", 2), ("jaake", "jaake", 2), ("check", "check.", 1)], 0.70),
    ("checks", [("iron", "Iron", 2), ("unplugged", "unplugged?", 2)], 0.40),
    ("checks", [("lights", "Lights", 1), ("off", "off?", 1)], 0.40),
    ("checks", [("charger", "Charger", 2), ("nikala", "nikala?", 3)], 0.55),
    ("leave", [("sab", "Sab", 1), ("confirm", "confirm", 2), ("karke", "karke", 2), ("finally", "finally", 3), ("nikle", "nikle.", 2)], 0.85),
    ("still", [("lekin", "Lekin", 2), ("fridge", "fridge?", 1)], 0.42),
    ("still", [("woh", "Woh", 1), ("on", "on", 1), ("rahega", "rahega.", 3)], 0.55),
    ("still", [("wifi", "Wi-Fi", 2), ("router", "router?", 2)], 0.38),
    ("still", [("on2", "On.", 1)], 0.55),
    ("still", [("inverter", "Inverter?", 3)], 0.38),
    ("still", [("connected", "Connected.", 3)], 0.65),
    ("board", [("aur", "Aur", 1), ("woh2", "woh", 1), ("extension", "extension", 3), ("board", "board", 1)], 0.12),
    ("board", [("jo", "jo", 1), ("sofa", "sofa", 2), ("ke3", "ke", 1), ("peeche", "peeche", 2), ("chhupa", "chhupa", 2), ("chhupaHai", "hai?", 1)], 0.60),
    ("board", [("usko", "Usko", 2), ("last", "last", 1), ("time", "time", 1), ("kab", "kab", 1), ("dekha", "dekha", 2), ("tha", "tha?", 1)], 0.90),
    ("problem", [("problem", "Problem", 2), ("yahi", "yahi", 2), ("yahiHai", "hai.", 1)], 0.70),
    ("problem", [("hum", "Hum", 1), ("ghar", "ghar", 1), ("se", "se", 1), ("nikalte", "nikalte", 3), ("waqt", "waqt", 1)], 0.14),
    ("problem", [("un", "un", 1), ("cheezon", "cheezon", 2), ("ko", "ko", 1), ("check2", "check", 1), ("karte", "karte", 2), ("hain", "hain", 1)], 0.14),
    ("problem", [("jo2", "jo", 1), ("humein", "humein", 2), ("yaad", "yaad", 1), ("aati", "aati", 2), ("aatiHain", "hain.", 1)], 0.65),
    ("problem", [("fire", "Fire", 1), ("risk", "risk", 1), ("zaroori", "zaroori", 3), ("nahi", "nahi", 2), ("wahi", "wahi", 2), ("wahiSe", "se", 1), ("aaye", "aaye.", 2)], 0.90),
    ("empty", [("aur2", "Aur", 1), ("agar", "agar", 2), ("ghar2", "ghar", 1), ("khaali", "khaali", 2), ("khaaliHo", "ho…", 1)], 0.55),
    ("empty", [("smoke", "smoke", 1), ("alarm", "alarm", 2), ("baj", "baj", 1), ("bhi", "bhi", 1), ("gaya", "gaya,", 2)], 0.18),
    ("empty", [("toh", "toh", 1), ("sunega", "sunega", 3), ("kaun", "kaun?", 1)], 0.65),
    ("empty", [("ext", "Extinguisher", 4), ("rakha", "rakha", 2), ("rakhaHai", "hai,", 1)], 0.18),
    ("empty", [("toh2", "toh", 1), ("use", "use", 1), ("karega", "karega", 3), ("kaun2", "kaun?", 1)], 0.90),
    ("product", [("yahin", "Yahin", 2), ("the", "The", 1), ("protector", "Protector", 3), ("difference", "difference", 3), ("create", "create", 2), ("karta", "karta", 2), ("kartaHai", "hai.", 1)], 0.80),
    ("monitor", [("ceiling", "Ceiling", 2), ("ceilSe", "se", 1), ("flame", "flame,", 1), ("heat", "heat", 1), ("aur3", "aur", 1), ("gas2", "gas", 1), ("monitor", "monitor", 3), ("monKarta", "karta", 2), ("rehta", "rehta", 2), ("rehtaHai", "hai.", 1)], 0.65),
    ("respond", [("threat", "Threat", 1), ("confirm2", "confirm", 2), ("confHo", "ho", 1), ("confToh", "toh", 1)], 0.40),
    ("respond", [("alert", "alert", 2), ("aapke", "aapke", 2), ("phone", "phone", 1), ("par", "par", 1), ("aa", "aa", 1), ("sakta", "sakta", 2), ("saktaHai", "hai,", 1)], 0.38),
    ("respond", [("photo", "photo", 2), ("capture", "capture", 2), ("hoti", "hoti", 2), ("hotiHai", "hai—", 1)], 0.45),
    ("respond", [("aur4", "aur", 1), ("suppression", "suppression", 3), ("automatically", "automatically", 5), ("activate", "activate", 3), ("actHo", "ho", 1), ("sakta2", "sakta", 2), ("sakta2Hai", "hai.", 1)], 1.00),
    ("lock", [("ghar3", "Ghar", 1), ("se2", "se", 1), ("nikalte2", "nikalte", 3), ("waqt2", "waqt", 1), ("hum2", "hum", 1), ("taala2", "taala", 2), ("check3", "check", 1), ("karte2", "karte", 2), ("hain2", "hain.", 1)], 0.65),
    ("lock", [("shayad", "Shayad", 2), ("ab", "ab", 1), ("yeh", "yeh", 1), ("bhi2", "bhi", 1), ("check4", "check", 1), ("karna", "karna", 2), ("chahiye", "chahiye", 3), ("kiW", "ki", 1)], 0.40),  # a held "ki…" before the reveal: the door caption has to leave first
    ("lock", [("andar", "andar", 2), ("koi", "koi", 2), ("dekh", "dekh", 1), ("raha", "raha", 2), ("rahaHai", "hai", 1), ("ya", "ya", 1), ("yaNahi", "nahi.", 2)], 1.00),
    ("end", [("tp", "The", 1), ("tpProtector", "Protector", 3)], 0.30),
    ("end", [("logo", "by", 1), ("fireKnight", "The Fire Knight.", 3)], 0.0),
]
ORDER = ["hook", "lift", "gas", "checks", "leave", "still", "board", "problem", "empty", "product", "monitor", "respond", "lock", "end"]
HOLD = 1.9  # logo hold after the last word
PAUSE = 1.0  # every pause above, scaled
# a scene normally cuts in the middle of the pause before its first word; these cut this long before it
CUT_BEFORE = {"gas": 0.10, "checks": 0.10}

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
cue["num"] = round(cue["fireKnight"] + 0.95, 2)  # the WhatsApp line, after the wordmark
finish = round(round((voice_end + HOLD) * 30) / 30, 4)
cue["end"] = finish
cuts["finish"] = finish

out = [
    "/**",
    ' * "Do baar" reel (the client\'s script of 10 Dec 2026: the lock you check twice, the things left on,',
    " * the extension board behind the sofa; the Protector) - cue sheet in SECONDS.",
    f" * ESTIMATED at speaking pace by scripts/taala_estimate.py: no voiceover exists yet ({words} words,",
    f" * voice {voice_end:.2f} s + {HOLD} s logo hold = {finish:.2f} s). Every caption word and picture event has its own",
    " * cue, so syncing to the client's recording is a data edit: scenes read their beats with",
    " * at(scene, cue) and ats(scene, ...cues); scripts/sound_taala.py parses this file.",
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
    "export const D_START = Object.fromEntries(ORDER.map((k) => [k, fr(CUTS[k])])) as Record<K, number>;",
    "export const D_LEN = Object.fromEntries(",
    "  ORDER.map((k, i) => [k, fr(i < ORDER.length - 1 ? CUTS[ORDER[i + 1]] : CUTS.finish) - fr(CUTS[k])]),",
    ") as Record<K, number>;",
    "export const D_TOTAL = fr(CUTS.finish);",
    "",
    "/** Frame of a cue, local to a scene. */",
    "export const at = (scene: K, cue: keyof typeof CUE) => fr(CUE[cue]) - D_START[scene];",
    "",
]
path = os.path.join(os.path.dirname(__file__), "..", "src", "taala", "timing.ts")
os.makedirs(os.path.dirname(path), exist_ok=True)
open(path, "w").write("\n".join(out))
print(f"{words} words, voice {voice_end:.2f} s ({words / voice_end:.2f} words/s), reel {finish:.2f} s, {len(cue)} cues")
for k in ORDER:
    print(f"  {k:9s} {cuts[k]:6.2f}")
