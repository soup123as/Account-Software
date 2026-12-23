"""Enlarged tiles of one region of a finished reel, a tile per frame, each labelled with its frame and time.

usage: python3 scripts/frame_zoom.py <reel.mp4> <out.jpg> <x> <y> <w> <h> <scale> <columns> <f1,f2,...>
   eg: python3 scripts/frame_zoom.py out/reel.mp4 /tmp/nozzle.jpg 340 856 180 110 3 6 1616,1617,1618,1619,1620,1621

x y w h is the region in the reel's own pixels (w and h even); the frames are read from the file itself, so
the sheet shows what the viewer gets. Use it wherever real footage has to be described: the unit's nozzle, the
place of the fire, to the end of each take. Whole-frame strips had missed both the spray leaving the nozzle
of the Comodo indoors and a small glow left on the outdoor pile (23 Dec 2026; skill section 7b, item 11).

The label comes from the frame list. ffmpeg's drawtext %{n} after a select prints the output index instead.
"""
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw

if len(sys.argv) != 10:
    sys.exit(__doc__)
F, out = sys.argv[1], sys.argv[2]
x, y, w, h = (int(v) for v in sys.argv[3:7])
sc, cols = float(sys.argv[7]), int(sys.argv[8])
fs = [int(v) for v in sys.argv[9].split(",")]
if w % 2 or h % 2:
    sys.exit("w and h must be even (the crop is rounded to even sizes otherwise)")
sel = "+".join(f"eq(n,{f})" for f in fs)
p = subprocess.run(
    ["ffmpeg", "-v", "error", "-i", F, "-vf", f"select='{sel}',crop={w}:{h}:{x}:{y}", "-fps_mode", "passthrough", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"],
    capture_output=True,
)
fr = np.frombuffer(p.stdout, dtype=np.uint8).reshape(-1, h, w, 3)
if len(fr) != len(fs):
    sys.exit(f"{len(fr)} frames came back for {len(fs)} asked: list them in rising order, each once, inside the reel")
fps = 30
W, H = int(w * sc), int(h * sc)
rows = -(-len(fs) // cols)
im = Image.new("RGB", (cols * W, rows * (H + 22)), "white")
d = ImageDraw.Draw(im)
for k, f in enumerate(fs):
    px, py = (k % cols) * W, (k // cols) * (H + 22)
    d.text((px + 4, py + 4), f"frame {f}  {f / fps:.2f} s", fill="black")
    im.paste(Image.fromarray(fr[k]).resize((W, H), Image.LANCZOS), (px, py + 22))
im.save(out, quality=90)
print(out, im.size)
