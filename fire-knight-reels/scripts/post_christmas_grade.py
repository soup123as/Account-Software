"""Light (EXR, scene-linear) -> picture (16-bit PNG): glow round the lights, a film-like curve, the floor fading to black.

The picture stays at 16 bits because its red glow is a very dark, very slow gradient: at 8 bits it shows steps.
scripts/post_christmas.sh brings it to 8 bits, with grain.

usage: python3 scripts/post_christmas_grade.py <in.exr> <out.png> [exposure = 1] [glow = 3]
  needs: numpy, opencv-python-headless, OpenEXR
"""
import sys
import cv2
import numpy as np
import OpenEXR

src, out = sys.argv[1:3]
EXPO = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
GLOW = float(sys.argv[4]) if len(sys.argv) > 4 else 3.0
FADE = (0.820, 0.897)  # share of the height: full light, black

ch = OpenEXR.File(src).channels()
px = next(c.pixels for n, c in ch.items() if n in ("RGB", "RGBA")) if any(n in ("RGB", "RGBA") for n in ch) else np.dstack([ch[c].pixels for c in "RGB"])
lin = np.nan_to_num(np.asarray(px, np.float32)[..., :3]) * EXPO
h, w = lin.shape[:2]


def blur(im, s):
    """Gaussian blur; a wide one is done on a small copy, which looks the same and is far quicker."""
    f = max(1, int(s / 6))
    if f == 1:
        return cv2.GaussianBlur(im, (0, 0), s, borderType=cv2.BORDER_CONSTANT)
    small = cv2.resize(im, (-(-w // f), -(-h // f)), interpolation=cv2.INTER_AREA)
    small = cv2.GaussianBlur(small, (0, 0), s / f, borderType=cv2.BORDER_CONSTANT)
    return np.maximum(cv2.resize(small, (w, h), interpolation=cv2.INTER_CUBIC), 0)


# glow: what a lens does with a very bright point. Four blurs, wide ones weak
src_l = np.minimum(lin, 60.0)
# the floor's shine ends above the greeting line: the words stand on plain black
r = np.clip((np.arange(h, dtype=np.float32) / h - FADE[0]) / (FADE[1] - FADE[0]), 0, 1)
fade = ((1 - r) ** 2.3)[:, None, None]  # even steps to the eye, not in light
glow = np.zeros_like(lin)
for s, k in ((0.0018, 0.10), (0.0052, 0.055), (0.0165, 0.034), (0.052, 0.022), (0.13, 0.010)):
    glow += k * blur(src_l, s * w)
# the haze between the bulbs is firelight: without this tint the dim yellow turns khaki
glow *= np.array([1.08, 0.76, 0.44], np.float32)
x = (lin * 0.86 + glow * GLOW) * fade

# curve: colours hold until they are really bright, then they run to a warm white
lum = x @ np.array([0.2126, 0.7152, 0.0722], np.float32)
over = np.clip((lum - 1.0) / 9.0, 0, 1)[..., None]
x = x * (1 - over) + (lum[..., None] * np.array([1.0, 0.86, 0.62], np.float32)) * over
y = 1.0 - np.exp(-x * 1.15)
# a little toe, so the blacks stay black
y = np.where(y < 0.02, y * (0.35 + 0.65 * y / 0.02), y)
s = np.where(y <= 0.0031308, 12.92 * y, 1.055 * np.power(np.maximum(y, 1e-6), 1 / 2.4) - 0.055)
cv2.imwrite(out, (np.clip(s, 0, 1)[..., ::-1] * 65535 + 0.5).astype(np.uint16))
print(out, w, h, "max", float(lin.max()))
