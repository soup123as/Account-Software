"""Christmas reel "Har Santa laal kapdon mein nahi aata" x The Sentinel (the client's own script of
24 Dec 2026, with its product passage rewritten the same day; src/santa-driver/VO_ELEVENLABS.txt):
its cue sheet, estimated before the client's voiceover exists or taken from the recording.

It writes src/santa-driver/timing.ts with one cue per caption word. Without a recording the words are
timed at this client's speaking pace. The word model is the one of scripts/demo_estimate.py (a fixed onset per word plus a share per
syllable, the last word of a phrase held a little), scaled to their latest take: the Comodo demo script
was estimated at 60.6 s and read in 68.2 s (23 Dec 2026), so every figure is 1.126 times the old one.
That take left 0.52 s between sentences on average.

Scenes read their beats with at(scene, cue) and ats(scene, ...cues); scripts/sound_santa.py parses the
same file. With a recording, --voice reads its word times (a json with "words": [{"cue", "start", "end"}]
in seconds of the file, one entry for each word of P, and "lead", the silence the mix puts before it) and
writes the same cue names, so re-syncing is a data edit plus a sound rerun. Nothing here stretches or cuts
the voice: the scene cuts move to its pauses.

usage: python3 scripts/santa_estimate.py                                          the estimate
       python3 scripts/santa_estimate.py --voice src/santa-driver/vo-santa.json   from a recording
       add --dry to print the sheet's figures without writing timing.ts
"""
import json
import os
import sys

BASE, PER_SYL, FINAL = 0.09, 0.113, 0.09

# (scene, [(cue, spoken word, syllables)...], pause after the phrase in seconds)
# A pause of None is no phrase end at all: a caption group or a scene starts there, in the middle of a phrase.
P = [
    # 1 "Har Santa laal kapdon mein nahi aata."
    ("street", [("har", "Har", 1), ("santa", "Santa", 2), ("laal", "laal", 1), ("kapdon", "kapdon", 2), ("mein", "mein", 1), ("nahi", "nahi", 2), ("aata", "aata.", 2)], 0.52),
    # 2 "Koi taxi chalata hai."
    ("street", [("koi", "Koi", 2), ("taxi", "taxi", 2), ("chalata", "chalata", 3), ("chalataHai", "hai.", 1)], 0.48),
    # 3 "Koi delivery karta hai."
    ("van", [("koi2", "Koi", 2), ("delivery", "delivery", 4), ("karta", "karta", 2), ("kartaHai", "hai.", 1)], 0.52),
    # 4 "Koi subah se shaam tak gaadi chalakar apna ghar chalata hai."
    ("day", [("koi3", "Koi", 2), ("subah", "subah", 2), ("se", "se", 1), ("shaam", "shaam", 1), ("tak", "tak", 1)], None),
    ("day", [("gaadi", "gaadi", 2), ("chalakar", "chalakar", 3)], None),
    ("day", [("apna", "apna", 2), ("ghar", "ghar", 1), ("chalata2", "chalata", 3), ("chalata2Hai", "hai.", 1)], 0.54),
    # 5 "Aur ghar par koi uske laaye hue gifts ka nahi… uske lautne ka intezaar karta hai."
    ("day", [("aur", "Aur", 1), ("ghar2", "ghar", 1), ("par", "par", 1), ("koi4", "koi", 2)], None),
    ("day", [("uske", "uske", 2), ("laaye", "laaye", 2), ("hue", "hue", 2), ("gifts", "gifts", 1), ("ka", "ka", 1), ("giftsNahi", "nahi…", 2)], 0.38),
    ("home", [("uske2", "uske", 2), ("lautne", "lautne", 2), ("lautneKa", "ka", 1), ("intezaar", "intezaar", 3), ("karta2", "karta", 2), ("karta2Hai", "hai.", 1)], 0.56),
    # 6 "Lekin gaadi ke andar ek electrical fault ya overheating, kab emergency ban jaaye, pata nahi chalta."
    ("risk", [("lekin", "Lekin", 2), ("gaadi2", "gaadi", 2), ("ke", "ke", 1), ("andar", "andar", 2)], None),
    ("risk", [("ek", "ek", 1), ("electrical", "electrical", 4), ("fault", "fault", 1), ("ya", "ya", 1), ("overheating", "overheating,", 4)], 0.2),
    ("risk", [("kab", "kab", 1), ("emergency", "emergency", 4), ("ban", "ban", 1), ("jaaye", "jaaye,", 2)], 0.18),
    ("risk", [("pata", "pata", 2), ("pataNahi", "nahi", 2), ("chalta", "chalta.", 2)], 0.56),
    # 7 "Sochiye, aap driving kar rahe hain aur bonnet ke andar aag shuru ho chuki hai."
    ("pov", [("sochiye", "Sochiye,", 3)], 0.2),
    ("pov", [("aap", "aap", 1), ("driving", "driving", 2), ("kar", "kar", 1), ("rahe", "rahe", 2), ("hain", "hain", 1)], 0.28),  # a breath: the picture cuts under the bonnet in it
    ("fire", [("aur2", "aur", 1), ("bonnet", "bonnet", 2), ("ke2", "ke", 1), ("andar2", "andar", 2)], None),
    ("fire", [("aag", "aag", 1), ("shuru", "shuru", 2), ("ho", "ho", 1), ("chuki", "chuki", 2), ("chukiHai", "hai.", 1)], 0.52),
    # 8 "Toh bonnet ke andar... kaun dekh raha hai?"
    ("fire", [("toh", "Toh", 1), ("bonnet2", "bonnet", 2), ("ke3", "ke", 1), ("andar3", "andar...", 2)], 0.36),
    ("fire", [("kaun", "kaun", 1), ("dekh", "dekh", 1), ("raha", "raha", 2), ("rahaHai", "hai?", 1)], 0.6),
    # 9 "The Sentinel."
    # (a longer pause: the name stands, and the system can be looked at before the voice goes on)
    ("product", [("the", "The", 1), ("sentinel", "Sentinel.", 3)], 1.05),
    # 10 "Aag aur tezi se badhti garmi detect karta hai."
    # (the studio card holds for what a module senses; the engine bay comes back on "detect")
    ("product", [("aag2", "Aag", 1), ("aur3", "aur", 1)], None),
    ("product", [("tezi", "tezi", 2), ("se2", "se", 1), ("badhti", "badhti", 2), ("garmi", "garmi", 2)], None),
    ("sense", [("detect", "detect", 2), ("karta3", "karta", 2), ("karta3Hai", "hai.", 1)], 0.5),
    # 11 "Phone par alert bhejta hai."
    ("alert", [("phone", "Phone", 1), ("par2", "par", 1), ("alert", "alert", 2), ("bhejta", "bhejta", 2), ("bhejtaHai", "hai.", 1)], 0.52),
    # 12 "Aur jahan aag hai, wahin... automatic suppression shuru kar sakta hai."
    ("spray", [("aur4", "Aur", 1), ("jahan", "jahan", 2), ("aag3", "aag", 1), ("hai", "hai,", 1)], 0.16),
    ("spray", [("wahin", "wahin...", 2)], 0.38),
    ("spray", [("automatic", "automatic", 4), ("suppression", "suppression", 3)], None),
    ("spray", [("shuru2", "shuru", 2), ("kar2", "kar", 1), ("sakta", "sakta", 2), ("saktaHai", "hai.", 1)], 0.56),
    # 13 "Taaki aapka poora dhyaan... gaadi safely rokne par rahe."
    ("stop", [("taaki", "Taaki", 2), ("aapka", "aapka", 2), ("poora", "poora", 2), ("dhyaan", "dhyaan...", 1)], 0.34),
    ("stop", [("gaadi3", "gaadi", 2), ("safely", "safely", 2), ("rokne", "rokne", 2), ("par3", "par", 1), ("rahe2", "rahe.", 2)], 0.56),
    # 14 "Kyunki ghar par intezaar gaadi ka nahi, gaadi chalane wale ka hota hai."
    ("arrive", [("kyunki", "Kyunki", 2), ("ghar3", "ghar", 1), ("par4", "par", 1), ("intezaar2", "intezaar", 3)], None),
    ("arrive", [("gaadi4", "gaadi", 2), ("ka2", "ka", 1), ("nahi2", "nahi,", 2)], 0.24),
    ("door", [("gaadi5", "gaadi", 2), ("chalane", "chalane", 3), ("wale", "wale", 2), ("ka3", "ka", 1)], None),
    ("door", [("hota", "hota", 2), ("hotaHai", "hai.", 1)], 0.58),
    # 15 "This Christmas, the greatest gift is coming home safely."
    ("door", [("this", "This", 1), ("christmas", "Christmas,", 2)], 0.22),
    ("door", [("theW", "the", 1), ("greatest", "greatest", 2), ("gift", "gift", 1), ("is", "is", 1)], None),
    ("door", [("coming", "coming", 2), ("home", "home", 1), ("safely2", "safely.", 2)], 0.58),
    # 16 "Merry Christmas from The Fire Knight."
    ("end", [("merry", "Merry", 2), ("christmas2", "Christmas", 2)], None),
    ("end", [("from", "from", 1), ("fireKnight", "The Fire Knight.", 3)], 0.0),
]
ORDER = ["street", "van", "day", "home", "risk", "pov", "fire", "product", "sense", "alert", "spray", "stop", "arrive", "door", "end"]
HOLD = 2.5  # the end frame also carries the greeting: it arrives in steps and holds
# a scene normally cuts in the middle of the pause before its first word; these cut this long before it
CUT_BEFORE = {"van": 0.1, "fire": 0.07, "sense": 0.07}

args = sys.argv[1:]
VOICE = json.load(open(args[args.index("--voice") + 1])) if "--voice" in args else None
if VOICE:
    LEAD = float(VOICE.get("lead", 0.0))
    said = {}
    for w in VOICE["words"]:
        if w["cue"]:
            said[w["cue"]] = [w["start"] + LEAD, w["end"] + LEAD]
        else:  # "Fire" and "Knight" run on from "The"
            said[list(said)[-1]][1] = w["end"] + LEAD
    names = [k for _, ws, _ in P for k, _, _ in ws]
    assert list(said) == names, "the recording's words are not the script's: %s" % (sorted(set(names) ^ set(said)) or "wrong order")
    order_ok = [said[k][0] for k in names]
    assert order_ok == sorted(order_ok), "word times out of order"

t = 0.10
cue, cuts, lines, words, syls = {}, {}, [], 0, 0
prev_scene, prev_end = None, 0.0
sentence, s_start = [], 0.0
for scene, ws, pause in P:
    if VOICE:
        t = said[ws[0][0]][0]
    if scene != prev_scene:
        cuts[scene] = 0.0 if prev_scene is None else round(t - CUT_BEFORE[scene] if scene in CUT_BEFORE else (prev_end + t) / 2, 2)
        prev_scene = scene
    if not sentence:
        s_start = t
    for i, (k, w, syl) in enumerate(ws):
        assert k not in cue, k
        if VOICE:
            t, e = said[k]
        cue[k] = round(t, 2 if not VOICE else 3)
        t = e if VOICE else t + BASE + PER_SYL * syl + (FINAL if i == len(ws) - 1 and pause is not None else 0)
        words += len(w.split())
        syls += syl
    sentence += [w for _, w, _ in ws]
    prev_end = t
    if ws[-1][1][-1] in ".?" and not ws[-1][1].endswith("..."):
        lines.append(f" * {s_start:6.2f}-{t:5.2f}  {' '.join(sentence)}")
        sentence = []
    t += pause or 0
voice_end = prev_end
cue["tag"] = round(cue["fireKnight"] + 0.95, 2)  # "Because every second matters.", after the wordmark
cue["num"] = round(cue["fireKnight"] + 1.45, 2)  # the WhatsApp line and the site
finish = round(round((voice_end + HOLD) * 30) / 30, 4)
cue["end"] = finish
cuts["finish"] = finish

out = [
    "/**",
    ' * Christmas reel "Har Santa laal kapdon mein nahi aata" x The Sentinel (the client\'s own script of',
    " * 24 Dec 2026; the product passage rewritten the same day) - cue sheet in SECONDS.",
    f" * SYNCED by scripts/santa_estimate.py --voice to {VOICE['voice']} ({words} words,"
    if VOICE
    else f" * ESTIMATED at speaking pace by scripts/santa_estimate.py: no voiceover exists yet ({words} words,",
    f" * {syls} syllables; voice {voice_end:.2f} s + {HOLD} s end frame = {finish:.2f} s). Every caption word and picture",
    " * event has its own cue, so syncing to the client's recording is a data edit: scenes read their beats",
    " * with at(scene, cue) and ats(scene, ...cues); scripts/sound_santa.py parses this file.",
    " *",
    *lines,
    " */",
    "export const CUE = {",
    *[f"  {k}: {v}," for k, v in cue.items()],
    "} as const;",
    "",
    "/** Scene cut points (seconds), each in a pause in the voice (two land on their word: the van, the fire). */",
    "const CUTS = {",
    *[f"  {k}: {v}," for k, v in cuts.items()],
    "} as const;",
    "",
    'type K = Exclude<keyof typeof CUTS, "finish">;',
    "const ORDER: K[] = [" + ", ".join(f'"{k}"' for k in ORDER) + "];",
    "const fr = (s: number) => Math.round(s * 30);",
    "",
    "export const X_START = Object.fromEntries(ORDER.map((k) => [k, fr(CUTS[k])])) as Record<K, number>;",
    "export const X_LEN = Object.fromEntries(",
    "  ORDER.map((k, i) => [k, fr(i < ORDER.length - 1 ? CUTS[ORDER[i + 1]] : CUTS.finish) - fr(CUTS[k])]),",
    ") as Record<K, number>;",
    "export const X_TOTAL = fr(CUTS.finish);",
    "",
    "/** Frame of a cue, local to a scene. */",
    "export const at = (scene: K, cue: keyof typeof CUE) => fr(CUE[cue]) - X_START[scene];",
    "",
]
path = os.path.join(os.path.dirname(__file__), "..", "src", "santa-driver", "timing.ts")
if "--dry" not in args:
    open(path, "w").write("\n".join(out))
print(f"{words} words, {syls} syllables, voice {voice_end:.2f} s ({words / voice_end:.2f} words/s), reel {finish:.2f} s, {len(cue)} cues")
order = ORDER + ["finish"]
for a, b in zip(order, order[1:]):
    print(f"  {a:8s} {cuts[a]:6.2f}  {cuts[b] - cuts[a]:5.2f} s  {round((cuts[b] - cuts[a]) * 30):4d} f")
print("cuts for scripts/render_parts.sh:", ",".join(str(int(cuts[k] * 30 + 0.5)) for k in ORDER[1:]))
print("product name at", f"{cue['sentinel'] / finish * 100:.0f}% of the reel; the re-hook question at {cue['kaun'] / finish * 100:.0f}%")
