"""Comodo real-demo reel: the cue sheet (src/demo/timing.ts) from a voiceover's word times.

usage: python3 scripts/demo_vo_sync.py [src/demo/vo-demo.json]

The json holds every spoken word of the take with its start and end in seconds of the recording, its line,
and the cue name the scenes read. scripts/vo_demo_words.py writes it for the client's own take (measured on
their recording, public/audio/vo-demo.mp3) and scripts/vo_demo.py for the stand-in voice
(src/demo/vo-demo-standin.json). "lead" in the json is the silence the mix puts before the recording
(scripts/demo_vo.sh reads the same number): it is added to every time here, so the sheet is in seconds of
the reel. This script only places things:

  * a cue is the second its word starts on. The scenes turn it into a frame and lead the text themselves;
  * a scene cut sits midway between the last word of one line and the first word of the next;
  * the cut to the indoor take is different, because that take has only A_HIT frames before its discharge
    and the outdoor take only B_LEN - B_HIT frames after its own: the cut goes on the first of [the pause
    before "Aap", "real", "time", "mein", "dekh"] from which "flame" is at most A_HIT frames away and which
    the outdoor take's footage still reaches;
  * the reel ends HOLD seconds after the last word.

It then checks the take against what the footage can give (the lengths are the ones in
src/demo/scenes.tsx and scripts/sound_demo.py) and stops if a take cannot be cut without holding, slowing
or repeating a frame of the client's clips. It checks the caption lines the same way: a line leaves eight
frames before the next line's first word (seven before a hard cut), and it stops if a line would start to
go before its own last word has been heard. Nothing here stretches or cuts the voice.
"""
import json
import os
import sys

HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "src", "demo", "vo-demo.json")
J = json.load(open(SRC))
LEAD = float(J.get("lead", 0.0))  # silence before the recording in the mix; the stand-in's file has its own
ORDER = ["hook", "solved", "inside", "talk", "intro", "product", "setup", "take1", "take2", "close", "end"]
HOLD = 1.9  # the logo, after the last word
# the shots (scripts/demo_footage.py): length, and the frame each take's cut is keyed to. B_HIT: the mist enters
# the picture (the unit is out of frame). A_HIT: the last frame before the fire flares under the discharge (the
# spray shows at the unit's nozzle from frame 53 of that take, which is small and was found on an enlargement)
UNIT_LEN, LIGHT_LEN, B_LEN, B_HIT, A_LEN, A_HIT = 115, 130, 735, 582, 315, 60
LIGHT_WORDS = ["jab", "controlled", "fire2", "actually", "start"]  # as in scenes.tsx: where the lighter may cut in
fr = lambda s: int(s * 30 + 0.5)  # JavaScript's Math.round, as in timing.ts

cue = {}
for w in J["words"]:
    if w["cue"]:
        assert w["cue"] not in cue, w["cue"]
        cue[w["cue"]] = round(w["start"] + LEAD, 3)
lines = [dict(l, start=l["start"] + LEAD, end=l["end"] + LEAD) for l in J["lines"]]
assert sorted({l["scene"] for l in lines}, key=ORDER.index) == ORDER, "a scene has no line"
starts = [cue[k] for k in cue]
assert starts == sorted(starts), "word times out of order"

# ---------------- scene cuts, in frames ----------------
cutf, prev = {}, None
for i, l in enumerate(lines):
    if l["scene"] != prev:
        cutf[l["scene"]] = 0 if i == 0 else fr((lines[i - 1]["end"] + l["start"]) / 2)
        prev = l["scene"]
F = lambda k: fr(cue[k])
mid2 = cutf["take2"]
cands = [("the pause before 'Aap'", mid2, A_HIT + 2)] + [(f"'{k}' - 3", F(k) - 3, A_HIT) for k in ("aap", "real2", "time", "mein", "dekh")]
pick = next(((n, f) for n, f, lim in cands if F("flame2") - f <= lim and f - F("responds") <= B_LEN - B_HIT), None)
assert pick, "no cut to the indoor take fits: 'responds' to 'flame' is %d frames (limit %d)" % (F("flame2") - F("responds"), B_LEN - B_HIT + A_HIT)
cutf["take2"] = pick[1]

voice_end = J["words"][-1]["end"] + LEAD
cue["num"] = round(cue["fireKnight"] + 0.95, 3)  # the WhatsApp line, after the wordmark
finish_f = fr(voice_end + HOLD)
finish = round(finish_f / 30, 4)
cue["end"] = finish
cuts = {k: round(cutf[k] / 30, 4) for k in ORDER}
cuts["finish"] = finish
for k in ORDER:
    assert fr(cuts[k]) == cutf[k], k

# ---------------- what the footage can give ----------------
A2, PR, T1, T2, CL = cutf["intro"], cutf["product"], cutf["take1"], cutf["take2"], cutf["close"]
cutCard = F("yeh") - 2
cutB = next((F(k) - 3 for k in LIGHT_WORDS if T1 - (F(k) - 3) <= LIGHT_LEN), None)
assert cutB is not None, "the lighter shot (%d frames) cannot reach the take's cut from any of its words" % LIGHT_LEN
bFrom = B_HIT - (F("responds") - T1)
aFrom = max(0, A_HIT - (F("flame2") - T2))
hit2 = T2 + A_HIT - aFrom
problems = []
if cutCard - A2 > UNIT_LEN:
    problems.append("the unit shot is %d frames and the intro needs %d: the window would open %d frames late" % (UNIT_LEN, cutCard - A2, cutCard - A2 - UNIT_LEN))
if bFrom < 0:
    problems.append("'responds' comes %d frames after the outdoor take's cut; the take has %d before its discharge" % (F("responds") - T1, B_HIT))
if (T2 - T1) + bFrom > B_LEN:
    problems.append("the outdoor take runs out %d frames before the cut to the indoor take" % ((T2 - T1) + bFrom - B_LEN))
if (CL - T2) + aFrom > A_LEN:
    problems.append("the indoor take runs out %d frames before the close" % ((CL - T2) + aFrom - A_LEN))
if F("flame2") - hit2 > 2 or hit2 > F("flame2"):
    problems.append("the indoor discharge is seen on frame %d and 'flame' is heard on %d" % (hit2, F("flame2")))
assert not problems, "this take does not fit the footage:\n  " + "\n  ".join(problems)

# ---------------- what the caption lines can give ----------------
# The lines of src/demo/scenes.tsx: first cue, last cue, the frame the line starts to leave on (leave() there is
# the next line's first word - 8; a line that ends at a hard cut or at the end of its act has gone by the cut).
# "…dekh sakte ho ki flame quickly…" changes line after "ho" when "ho" can be heard first, else after "flame":
# `late` is the same test as in scenes.tsx.
late = F("ki2") - 8 <= F("sakteHo")
shown = [
    ("smell3", "solveGayi", F("but") - 8), ("but", "rahaToh", F("aur") - 8), ("aur", "karenge", A2 - 8),
    ("hum2", "dikhayenge", min(F("yeh") - 8, cutCard - 7)), ("yeh", "liye2", F("automatic") - 8), ("automatic", "system", F("ab") - 8),
    ("ab", "hotiHai", F("system2") - 8), ("system2", "kartaHai", min(F("controlled2") - 8, T1 - 7)),
    ("controlled2", "hoti2Hai", F("initially") - 8), ("initially", "smallHai", F("yahi") - 8), ("yahi", "kartiHai", F("comodo3") - 8),
    ("comodo3", "monHai", F("threat") - 8), ("threat", "baad", F("system3") - 8), ("system3", "saktaHai", F("aur3") - 8),
    ("aur3", "responds", F("suppression2") - 8), ("suppression2", "hotaHai", min(F("aap") - 8, T2 - 7)),
    ("aap", "flame2" if late else "sakteHo", F("quickly" if late else "ki2") - 8), ("quickly" if late else "ki2", "hoti3Hai", F("without") - 8),
    ("without", "extinguisher", CL - 8), ("smell4", "easyHai", F("lekin") - 8), ("lekin", "importantHai", cutf["end"] - 8),
]
stand = [(out_f - F(b), a, b) for a, b, out_f in shown]
short = ["the line '%s … %s' would start to leave %d frames before '%s' is heard" % (a, b, 1 - d, b) for d, a, b in stand if d < 1]
assert not short, "this take does not fit the caption lines (regroup them in src/demo/scenes.tsx):\n  " + "\n  ".join(short)

# ---------------- write ----------------
n_words = len(J["words"])
head = [f" * {l['start']:6.2f}-{l['end']:5.2f}  {l['text']}" for l in lines]
out = [
    "/**",
    " * Comodo real-demo reel (the client's script of 17 Dec 2026, built round their two real demo clips; the",
    " * opening and closing lines rewritten on 21 Dec 2026 for a shop's store room, not an electrical cabinet) -",
    " * cue sheet in SECONDS.",
    f" * SYNCED by scripts/demo_vo_sync.py to the voiceover in {os.path.relpath(SRC, HERE)}:",
    f" * {J['voice']}.",
    f" * {n_words} words, voice {voice_end:.2f} s + {HOLD} s logo hold = {finish:.2f} s. Every caption word and picture event has its",
    " * own cue, the second its word starts on: scenes read their beats with at(scene, cue) and ats(scene, ...cues);",
    " * scripts/sound_demo.py parses this file. For another take, write its word times and run the script again.",
    " *",
    *head,
    " */",
    "export const CUE = {",
    *[f"  {k}: {v}," for k, v in cue.items()],
    "} as const;",
    "",
    "/** Scene cut points (seconds), each in a pause in the voice (take2: see scripts/demo_vo_sync.py). */",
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
open(os.path.join(HERE, "src", "demo", "timing.ts"), "w").write("\n".join(out))

speech = sum(l["end"] - l["start"] for l in lines)
print(f"{n_words} words, speech {speech:.1f} s ({n_words / speech:.2f} words/s), voice {voice_end:.2f} s, reel {finish:.2f} s ({finish_f} frames), {len(cue)} cues")
order = ORDER + ["finish"]
ends = dict(cutf, finish=finish_f)
for a, b in zip(order, order[1:]):
    print(f"  {a:8s} frame {ends[a]:5d}  {(ends[b] - ends[a]) / 30:5.2f} s  {ends[b] - ends[a]:4d} f")
print("footage:")
print(f"  unit shot      window opens at the cut, shot from its frame {max(0, UNIT_LEN - (cutCard - A2))} ({cutCard - A2} of {UNIT_LEN} frames used)")
print(f"  lighter        cut at frame {cutB} ({next(k for k in LIGHT_WORDS if F(k) - 3 == cutB)} - 3): {T1 - cutB} of {LIGHT_LEN} frames used")
print(f"  outdoor take   from its frame {bFrom}; mist on frame {T1 + B_HIT - bFrom} = 'responds' {F('responds')}; {T2 - F('responds')} of {B_LEN - B_HIT} frames after it used")
print(f"  indoor take    cut at frame {T2} ({pick[0]}), from its frame {aFrom}; discharge on frame {hit2}, 'flame' heard on {F('flame2')}; {(CL - T2) + aFrom} of {A_LEN} frames used")
d, a, b = min(stand)
print(f"captions: {len(shown)} lines; the shortest stand of a last word before its line leaves is {d} frame{'' if d == 1 else 's'} ('{a} … {b}'); "
      + ("the 'dekh sakte ho' line runs on to 'flame' (no room after 'ho')" if late else "the 'dekh sakte ho' line ends on 'ho'"))
