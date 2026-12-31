"""Fire and smoke clips for the photo reel, from a small 2D fluid simulation (numpy + scipy): buoyant hot gas,
vorticity confinement, cooling, black-body colours. Looping JPEG sequences on black, laid over the 3D plates with
'screen'.   python3 fire_sim.py <out dir> <name> <seed>      names: wide, tall, smoke"""
import sys, os, numpy as np
from scipy.fft import dctn, idctn
import cv2
out, name, seed = sys.argv[1], sys.argv[2], int(sys.argv[3])
cv2.setNumThreads(1)
W, H = {"wide": (256, 288), "tall": (160, 384), "smoke": (224, 336)}[name]
N, LOOP, WARM, SUB = 96, 24, 90, 3
rs = np.random.RandomState(seed)
yy, xx = np.mgrid[0:H, 0:W].astype("float32")
u = np.zeros((H, W), "float32"); v = u.copy(); T = u.copy(); S = u.copy()
kx = np.cos(np.pi * np.arange(W) / W)[None]; ky = np.cos(np.pi * np.arange(H) / H)[:, None]
lam = 2 * (kx + ky) - 4; lam[0, 0] = 1
def adv(q, k=1.0): return cv2.remap(q, xx - u * k, yy - v * k, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
def grad(a): gy, gx = np.gradient(a); return gx, gy
def project(q=0):
    global u, v
    d = np.gradient(u, axis=1) + np.gradient(v, axis=0) - q; p = idctn(dctn(d, type=2, norm="ortho") / lam, type=2, norm="ortho").astype("float32")
    gx, gy = grad(p); u -= gx; v -= gy
half = {"wide": .36, "tall": .27, "smoke": .2}[name]
cx = (xx / W - .5) / half
def source(t):
    n = sum(a * np.sin(cx * f + t * w + p) for a, f, w, p in ((.35, 5, .11, 0), (.3, 11, -.17, 1.3), (.25, 19, .23, 2.1), (.2, 3, -.07, 4)))
    e = np.clip(1.15 - np.abs(cx) ** 2.4, 0, 1) * np.clip(.72 + n, 0, 1.3)
    return e * np.exp(-((H - 10 - yy) / 7) ** 2)
rise, cool, curl, swell, damp = {"wide": (.056, .0088, .17, .10, .988), "tall": (.060, .0064, .16, .10, .988), "smoke": (.03, .004, .22, .05, .99)}[name]
fr = []
for f in range(WARM + N + LOOP):
    for s in range(SUB):
        src = source(f * SUB + s).astype("float32")
        T = np.maximum(T, src); S = np.minimum(1.2, S + src * .1)
        v -= rise * T; u += rs.normal(0, .12) * T * .25
        w = np.gradient(v, axis=1) - np.gradient(u, axis=0); gx, gy = grad(np.abs(w)); m = np.sqrt(gx * gx + gy * gy) + 1e-4
        u += curl * (gy / m) * w; v -= curl * (gx / m) * w
        project(src * swell); u *= damp; v *= damp; u[:, :2] *= .3; u[:, -2:] *= .3
        T = np.clip(adv(T) - cool * (.35 + .9 * (1 - T)) , 0, 1.3); S = adv(S) * .994; nu, nv = adv(u), adv(v); u, v = nu, nv
    if f >= WARM: fr.append((T.copy(), S.copy()))
fr = [tuple((fr[i + N][k] * (1 - i / LOOP) + fr[i][k] * i / LOOP) for k in (0, 1)) if i < LOOP else fr[i] for i in range(N)]
os.makedirs(f"{out}/{name}", exist_ok=True)
edge = np.clip(np.minimum(np.minimum(xx, W - 1 - xx) / (W * .08), yy / (H * .12)), 0, 1)
for i, (T_, S_) in enumerate(fr):
    big = lambda a: cv2.GaussianBlur(cv2.resize((a * edge).astype("float32"), None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC), (0, 0), .8)
    if name == "smoke":
        d = np.clip(big(S_) * .9, 0, 1) ** 1.2; im = np.dstack([d, d, d])
    else:
        t = np.clip(big(T_), 0, 1.15); a = np.clip((t - .1) / .9, 0, 1)
        a = cv2.GaussianBlur(a, (0, 0), 1.6); r = np.clip(a * 1.9, 0, 1) ** 1.3; g = np.clip(a * 1.25 - .14, 0, 1) ** 1.45 * .9; b = np.clip(a * 1.5 - .74, 0, 1) ** 1.6 * .62
        im = np.dstack([b, g, r]); im = np.clip(im + cv2.GaussianBlur(im, (0, 0), 14) * .28, 0, 1)
    cv2.imwrite(f"{out}/{name}/{i:03d}.jpg", (im * 255).astype("uint8"), [cv2.IMWRITE_JPEG_QUALITY, 88])
print(name, len(fr), max(float(a.max()) for a, _ in fr))
