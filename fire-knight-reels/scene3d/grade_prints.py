"""Gives the printed family pictures the look of paper prints: softened, warm, faded blacks, light fall-off, grain.
   python3 grade_prints.py <prints dir> <photos dir>"""
import sys, numpy as np
from PIL import Image, ImageFilter
src, dst = sys.argv[1:3]
rs = np.random.RandomState(2)
def load(n): return Image.open(f"{src}/{n}.png").convert("RGB")
def grade(im, n, sat=.84, tint=(1.05, 1.0, .88), bw=0, glow=.35):
    im = im.filter(ImageFilter.GaussianBlur(im.width / 640)); a = np.asarray(im).astype(float) / 255; h, w = a.shape[:2]
    g = a.mean(2, keepdims=True); a = g + (a - g) * (0 if bw else sat); a = a * np.array(tint); a = a ** 1.08
    yy, xx = np.mgrid[0:h, 0:w]; u, v = xx / w - .5, yy / h - .5
    leak = np.exp(-(((u + .42) / .34) ** 2 + ((v + .42) / .42) ** 2))[..., None]
    a = 1 - (1 - a) * (1 - glow * leak * np.array([1, .78, .45])); a *= (1 - .75 * (u * u + v * v))[..., None]
    a = .045 + a * .93 + rs.normal(0, .018, (h, w, 1))
    Image.fromarray((np.clip(a, 0, 1) * 255).astype("uint8")).save(f"{dst}/{n}.png")
for n in ("beach", "wedding", "swing", "elders", "birthday", "selfie"): grade(load(n), n)
grade(load("wedding").crop((0, 120, 760, 880)), "old", bw=1, tint=(1.04, .98, .88), glow=.2)
Image.open(f"{src}/couple.png").save(f"{dst}/couple.png")
