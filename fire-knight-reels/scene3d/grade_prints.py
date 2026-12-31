"""Gives the family pictures (folk.py) the look of paper prints: softened, warm, faded blacks, light fall-off, grain.
   python3 grade_prints.py <folk renders dir> <photos dir>"""
import sys, math, numpy as np
from PIL import Image, ImageFilter
src, dst = sys.argv[1:3]
rs = np.random.RandomState(2)
def load(n): return Image.open(f"{src}/{n}.png").convert("RGB")
def grade(im, n, sat=.92, tint=(1.03, 1.0, .93), bw=0, glow=.22, gain=1.12):
    im = im.filter(ImageFilter.GaussianBlur(im.width / 1100)); a = np.asarray(im).astype(float) / 255; h, w = a.shape[:2]
    a = 1 - (1 - np.clip(a, 0, 1)) ** gain; g = a.mean(2, keepdims=True); a = g + (a - g) * (0 if bw else sat); a = a * np.array(tint)
    yy, xx = np.mgrid[0:h, 0:w]; u, v = xx / w - .5, yy / h - .5
    leak = np.exp(-(((u + .42) / .34) ** 2 + ((v + .42) / .42) ** 2))[..., None]
    a = 1 - (1 - a) * (1 - glow * leak * np.array([1, .78, .45])); a *= (1 - .6 * (u * u + v * v))[..., None]
    a = .035 + a * .95 + rs.normal(0, .014, (h, w, 1))
    Image.fromarray((np.clip(a, 0, 1) * 255).astype("uint8")).save(f"{dst}/{n}.png")
def night_sky(w, h):
    yy, xx = np.mgrid[0:h, 0:w]; t = (yy / h)[..., None]; a = np.array([.03, .05, .17]) * (1 - t) + np.array([.34, .16, .36]) * t
    for cx, cy, R, c in ((.24, .13, .20, (1, .8, .35)), (.72, .10, .23, (1, .35, .5)), (.50, .24, .13, (.45, .85, 1)), (.93, .27, .13, (.6, 1, .5))):
        d = np.zeros((h, w))
        for i in range(70):
            an = i * 2.39996; q = R * w * math.sqrt(1 - ((i + .5) / 35 - 1) ** 2 * .86)
            for s in np.linspace(.35, 1, 60):
                x, y = int(cx * w + math.cos(an) * q * s), int(cy * h + math.sin(an) * q * s + 14 * s * s)
                if 1 <= y < h and 1 <= x < w: d[y - 1:y + 1, x - 1:x + 1] = s
        g = np.asarray(Image.fromarray((d * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(9))) / 255; a = a + (d + g * 2.2)[..., None] * np.array(c)
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype("uint8"))
for n in ("beach", "wedding", "swing", "elders", "hills"): grade(load(n), n)
grade(load("birthday").crop((70, 60, 670, 660)), "birthday")
grade(load("old"), "old", bw=1, tint=(1.04, .98, .88), glow=.2)
f = Image.open(f"{src}/friends0.png").convert("RGBA"); b = night_sky(*f.size).convert("RGBA"); b.alpha_composite(f); grade(b.convert("RGB"), "selfie", tint=(1, 1, 1), glow=.1)
