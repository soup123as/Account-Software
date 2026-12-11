"""Checks on an ENCODED reel against its cue sheet and its mix (skill section 7b, "verify on the encoded file").

usage: python3 scripts/vo_verify.py <reel.mp4> <src/<reel>/timing.ts> <public/audio/<mix>.wav> <out dir>
           [--skip cue,cue,...] [--joins frame,frame,...] [--low cue,cue,...] [--lowband y:h] [--all]

What it prints and writes into <out dir>:
 1. Format: codec, size, frame rate, pixel format, colour tags, frame count, audio stream.
 2. Loudness and true peak of the encoded file (the AAC encode adds up to 0.2 dB over the wav).
 3. The file's sound against the mix wav: lag in ms and correlation (0 ms and about 1.0 expected).
 4. Black or frozen stretches.
 5. sheet-N.jpg: contact sheets at 1.5 frames a second. joins.jpg: the frame before and the frame after
    every scene cut in the sheet, plus any shot changes inside a scene named with --joins (global frames).
 6. Caption arrival, cue by cue: the bright text in the caption band (x 130-950, y 370-680) is measured
    frame by frame, and the frame it starts to grow on is compared with each cue's frame. Typed words
    start one frame before they are heard and Anton words three, so every cue should read -4..+1.
    In a quick read one typed word runs straight into the next and the band never stops growing, so a
    word's start is taken as the frame the growth picks up again after slowing to under half.
    Cues that are not caption words go in --skip (a poster title that is on screen from frame 0, picture
    beats); everything from the end scene's cut onward (logo beats) is skipped by itself. Cues whose text
    sits below the band (a list's fourth row) go in --low, measured in a second band (--lowband, default
    654:54). A cue reported under "look at" is not a fault by itself: a camera move, a flash or a hard
    cut next to the cue also changes the band. Read the numbers printed beside it, then the frames.

The cue-to-frame rounding is JavaScript's Math.round (floor(x * 30 + 0.5)), as in timing.ts.
"""
import argparse, os, re, subprocess, sys
import numpy as np
import soundfile as sf
from PIL import Image, ImageDraw

ap = argparse.ArgumentParser()
ap.add_argument("reel"); ap.add_argument("sheet"); ap.add_argument("mix"); ap.add_argument("out")
ap.add_argument("--skip", default=""); ap.add_argument("--joins", default="")
ap.add_argument("--low", default=""); ap.add_argument("--lowband", default="654:54")
ap.add_argument("--all", action="store_true")  # print every cue's offset, scene by scene
a = ap.parse_args()
os.makedirs(a.out, exist_ok=True)
F = a.reel


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def raw(vf, w, h, ch=1):
    # passthrough: without it ffmpeg pads the gaps between selected frames with copies
    p = subprocess.run(["ffmpeg", "-v", "error", "-i", F, "-vf", vf, "-fps_mode", "passthrough", "-pix_fmt", "gray" if ch == 1 else "rgb24", "-f", "rawvideo", "-"], capture_output=True)
    return np.frombuffer(p.stdout, dtype=np.uint8).reshape((-1, h, w) if ch == 1 else (-1, h, w, 3))


ts = open(a.sheet).read()
blk = lambda n: {k: float(v) for k, v in re.findall(r"(\w+): ([0-9.]+)", re.search(n + r" = \{(.*?)\} as const", ts, re.S).group(1))}
Q, C = blk("CUE"), blk("CUTS")
fr = lambda s: int(np.floor(s * 30 + 0.5))

print("== format")
print(run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-count_frames", "-show_entries",
           "stream=codec_name,width,height,r_frame_rate,pix_fmt,color_range,color_space,color_transfer,color_primaries,nb_read_frames,duration",
           "-of", "default=nw=1", F]).stdout.strip())
print(run(["ffprobe", "-v", "error", "-select_streams", "a:0", "-show_entries", "stream=codec_name,sample_rate,channels,bit_rate,duration", "-of", "default=nw=1", F]).stdout.strip())
print(run(["ffprobe", "-v", "error", "-show_entries", "format=duration,size,bit_rate", "-of", "default=nw=1", F]).stdout.strip())
print("sheet: %d frames (%.2f s)" % (fr(C["finish"]), fr(C["finish"]) / 30))

print("== loudness of the encoded file")
e = run(["ffmpeg", "-hide_banner", "-nostats", "-i", F, "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr
tail = e[e.rfind("Summary:"):]
print("  " + " | ".join(x.strip() for x in re.findall(r"^\s+(?:I|LRA|Peak):.*$", tail, re.M)))

print("== sound against the mix")
for src, name in ((F, "final"), (a.mix, "mix")):
    run(["ffmpeg", "-y", "-v", "error", "-i", src, "-vn", "-ac", "1", "-ar", "8000", os.path.join(a.out, name + ".wav")])
x, sr = sf.read(os.path.join(a.out, "final.wav")); y, _ = sf.read(os.path.join(a.out, "mix.wav"))
hop = 16  # 2 ms at 8 kHz
env = lambda v: np.sqrt(np.convolve(v * v, np.ones(64) / 64, "same"))[::hop]
n = min(len(x), len(y)); ex, ey = env(x[:n]), env(y[:n]); ex = ex - ex.mean(); ey = ey - ey.mean()
seg = lambda k: (ex[max(0, k):len(ex) + min(0, k)], ey[max(0, -k):len(ey) + min(0, -k)])
best = max(range(-100, 101), key=lambda k: float(np.dot(*seg(k))))
print("  lag %.0f ms, correlation %.3f, lengths %.2f s and %.2f s" % (best * hop / sr * 1000, float(np.corrcoef(*seg(best))[0, 1]), len(x) / sr, len(y) / sr))

print("== black or frozen stretches")
e = run(["ffmpeg", "-hide_banner", "-nostats", "-i", F, "-vf", "blackdetect=d=0.2:pix_th=0.06,freezedetect=n=-60dB:d=1.2", "-an", "-f", "null", "-"]).stderr
hits = re.findall(r"(black_start:\S+ black_end:\S+ black_duration:\S+|freeze_start: \S+|freeze_end: \S+)", e)
print("  " + ("; ".join(hits) if hits else "none found"))

print("== sheets")
for old in [f for f in os.listdir(a.out) if re.match(r"sheet-\d+\.jpg", f)]:
    os.remove(os.path.join(a.out, old))
run(["ffmpeg", "-y", "-v", "error", "-i", F, "-vf", "fps=1.5,scale=240:-1,tile=9x5", "-q:v", "3", os.path.join(a.out, "sheet-%d.jpg")])
cuts = [(k, fr(v)) for k, v in C.items() if k != "finish" and fr(v) > 0]
extra = [("shot", int(v)) for v in a.joins.split(",") if v.strip()]
pts = sorted(cuts + extra, key=lambda kv: kv[1])
want = sorted({f for _, c in pts for f in (c - 1, c)})
g = raw("select='" + "+".join("eq(n\\,%d)" % f for f in want) + "',scale=216:384", 216, 384, 3)
if len(g) == len(want):
    cols = 12 if len(want) > 12 else len(want)
    rows = (len(want) + cols - 1) // cols
    S = Image.new("RGB", (cols * 216, rows * 406), "white"); dr = ImageDraw.Draw(S)
    lab = {c: k for k, c in pts}
    for i, f in enumerate(want):
        px, py = (i % cols) * 216, (i // cols) * 406
        S.paste(Image.fromarray(g[i]), (px, py + 22))
        dr.text((px + 6, py + 5), "%d%s" % (f, "  > " + lab[f] if f in lab else ""), fill="black")
    S.save(os.path.join(a.out, "joins.jpg"), quality=88)
else:
    print("  joins.jpg NOT written: asked for %d frames, read %d" % (len(want), len(g)))
print("  " + " ".join(sorted(f for f in os.listdir(a.out) if f.endswith(".jpg"))))

print("== caption arrival against the cue sheet")
band = raw("crop=820:310:130:370,scale=410:155", 410, 155).astype(np.float32)
ly, lh = (int(v) for v in a.lowband.split(":"))
low = raw("crop=820:%d:130:%d,scale=410:%d" % (lh, ly, lh // 2), 410, lh // 2).astype(np.float32)
mass = lambda v: np.clip(v - 110, 0, None).sum(axis=(1, 2)) / 1000.0
dA = np.diff(mass(band), prepend=mass(band)[:1]); dB = np.diff(mass(low), prepend=mass(low)[:1])
LOW = set(k for k in a.low.split(",") if k)
skip = set(k for k in a.skip.split(",") if k) | {k for k, t in Q.items() if t >= C.get("end", 1e9)}
allcuts = sorted(c for _, c in pts)
print("  %d frames read" % len(band))
rows, bad = [], []
for k, t in Q.items():
    if k in skip:
        continue
    c = fr(t); d = dB if k in LOW else dA; arr = None
    for f in range(max(1, c - 7), min(len(band) - 2, c + 6)):
        # a word starts where the growth picks up again: the frame before grew by less than half as much
        # (the last letters of the word before are settling, or nothing was arriving at all)
        if d[f] > 0.6 and d[f + 1] > 0.6 and d[f - 1] <= max(0.6, 0.45 * max(d[f], d[f + 1])):
            arr = f
            if f >= c - 4:
                break
    off = None if arr is None else arr - c
    rows.append((k, c, off))
    if off is None or not (-4 <= off <= 1):
        bad.append((k, c, off, any(abs(c - q) <= 6 for q in allcuts)))
ok = sum(1 for _, _, o in rows if o is not None and -4 <= o <= 1)
print("  %d of %d cues: text starts arriving 0 to 4 frames before the cue (or 1 frame after)" % (ok, len(rows)))
hist = {}
for _, _, o in rows:
    hist[o] = hist.get(o, 0) + 1
print("  offsets (frames, text minus cue): " + " ".join("%s:%d" % (o, n) for o, n in sorted(hist.items(), key=lambda q: (q[0] is None, q[0] or 0))))
if a.all:
    names = [k for k, _ in sorted(C.items(), key=lambda kv: kv[1]) if k != "finish"]
    for i, sc in enumerate(names):
        lo, hi = fr(C[sc]), fr(sorted(C.values())[i + 1])
        got = ["%s %s" % (k, "?" if o is None else "%+d" % o) for k, c, o in rows if lo <= c < hi]
        if got:
            print("  %-8s %s" % (sc, "  ".join(got)))
for k, c, o, nc in bad:
    d = dB if k in LOW else dA
    print("  look at: %s (frame %d, %.2f s): offset %s%s; growth from frame %d: %s" % (
        k, c, c / 30, o, "  [next to a cut]" if nc else "", max(1, c - 6), " ".join("%.1f" % d[f] for f in range(max(1, c - 6), min(len(band), c + 4)))))
