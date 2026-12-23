"""Comodo real-demo reel: cut the client's two demo clips into the shots the reel plays.

The clips are WhatsApp-size copies (848x478 and 752x480), so every shot is prepared once, here, and the
reel only plays the result:

  * nothing is sped up, slowed, frozen, re-ordered inside a shot, generated or painted on;
  * a shot is one continuous piece of the clip at its recorded speed, on a 30 fps clock;
  * the picture is cropped to the 4:3 window of the reel (820x616) and enlarged with Lanczos;
  * clean-up is mild and the same for every frame: deblocking and a light denoise at the clip's own size,
    a light sharpen after enlarging. The outdoor clip, shot into full sun, also gets a small lift
    (contrast 1.07, saturation 1.10, gamma 0.96). No colour is changed beyond that.
  * the crop of a shot may drift (a slow re-framing that follows the camera's own move); the keyframes
    are below, in clip pixels.

What is left out on purpose: the outdoor clip from 5.4 s to 7.4 s, where the person lighting the test is
seen from the shoulders up, and the top 80 rows of its first seconds, where a maker's mark shows on the
person's shorts.

usage: python3 scripts/demo_footage.py <container clip> <outdoor clip> [shot ...]
writes public/demo/<shot>.mp4 (H.264, 30 fps, BT.709, with the clip's own sound)
"""
import os
import subprocess
import sys

from PIL import Image

OUT_W, OUT_H = 820, 616
HERE = os.path.dirname(os.path.abspath(__file__))
DEST = os.path.join(HERE, "..", "public", "demo")

# clip, size, colour matrix of the file, pre-filter at the clip's own size
CLIPS = {
    "A": dict(size=(848, 478), matrix="bt601", pre="deblock=filter=weak:block=8,hqdn3d=1.2:1.2:5:5"),
    "B": dict(size=(752, 480), matrix="bt709", pre="deblock=filter=weak:block=8,hqdn3d=1.2:1.2:5:5,eq=contrast=1.07:saturation=1.10:gamma=0.96"),
}

# shot: clip, in and out (seconds of the clip), crop size (clip pixels), keyframes (t, x0, y0) of the crop's corner
SHOTS = {
    # the real unit: the camera tilts up from the wet box to the unit on the wall. It starts 0.7 s before the
    # tilt (it was 21.30) so that a slower reading of "Hum aapko Comodo ka real product demo dikhayenge."
    # still has footage under it; the clip ends at 24.49, so the shot cannot be longer at its other end.
    "a_unit": dict(clip="A", t0=20.60, t1=24.46, crop=(440, 330), keys=[(20.6, 210, 0)]),
    # the indoor test, one uncut take: fire on the box; the spray shows at the nozzle from 1.77 s (frame 53), the
    # fire flares from 2.03 s (frame 61), and the last small flame on the box top is seen at 4.7 s (frame 141)
    "a_take": dict(clip="A", t0=0.0, t1=10.5, crop=(637, 478), keys=[(0.0, 137, 0)]),
    # the outdoor test being lit; the unit is the black cylinder on the blocks at the right. The camera comes to
    # rest on it at 1.45; the half second before that (the unit already in view, the camera still drifting) is
    # used only when a slower voice needs the shot to start earlier. Before 0.9 the unit is not in the frame.
    # In that half second the crop drifts with the camera (left and down), which keeps the unit where it will rest.
    "b_light": dict(clip="B", t0=0.95, t1=5.30, crop=(533, 400), keys=[(0.95, 219, 58), (1.45, 180, 80), (3.0, 180, 80), (4.3, 118, 80), (5.3, 110, 80)]),
    # the outdoor test, one uncut take: small flames, the fire grows, discharge at 35.4 s
    "b_take": dict(
        clip="B",
        t0=16.0,
        t1=40.5,
        crop=(500, 375),
        keys=[(16.0, 90, 22), (16.5, 68, 22), (17.0, 42, 12), (17.5, 23, 2), (18.0, 15, 0), (35.6, 15, 0), (36.0, 86, 0), (36.5, 177, 0), (37.0, 214, 2), (37.5, 238, 27), (38.0, 252, 50), (38.5, 252, 55), (39.0, 252, 52), (40.5, 252, 52)],
    ),
}


def smooth(t, keys):
    """Crop corner at time t: straight lines between the keyframes (track() rounds off the corners)."""
    if t <= keys[0][0]:
        return keys[0][1], keys[0][2]
    for (ta, xa, ya), (tb, xb, yb) in zip(keys, keys[1:]):
        if t <= tb:
            p = (t - ta) / (tb - ta)
            return xa + (xb - xa) * p, ya + (yb - ya) * p
    return keys[-1][1], keys[-1][2]


def track(shot, n):
    """Per-frame crop corners, low-passed (a 9-frame triangle) so the re-framing never steps."""
    t0, keys = shot["t0"], shot["keys"]
    raw = [smooth(t0 + i / 30, keys) for i in range(-8, n + 8)]
    out = []
    for i in range(n):
        wsum = xs = ys = 0.0
        for k in range(-8, 9):
            w = 9 - abs(k)
            x, y = raw[i + 8 + k]
            xs, ys, wsum = xs + x * w, ys + y * w, wsum + w
        out.append((xs / wsum, ys / wsum))
    return out


def build(name, src):
    shot = SHOTS[name]
    clip = CLIPS[shot["clip"]]
    w, h = clip["size"]
    cw, ch = shot["crop"]
    dur = shot["t1"] - shot["t0"]
    n = int(round(dur * 30))
    os.makedirs(DEST, exist_ok=True)
    out = os.path.join(DEST, f"{name}.mp4")
    dec = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-ss", f"{shot['t0']:.3f}", "-t", f"{dur + 0.2:.3f}", "-i", src, "-an", "-vf", f"fps=30,{clip['pre']},scale=in_color_matrix={clip['matrix']}:out_range=full,format=rgb24", "-f", "rawvideo", "-"],
        stdout=subprocess.PIPE,
    )
    enc = subprocess.Popen(
        [
            "ffmpeg", "-v", "error", "-y",
            "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{OUT_W}x{OUT_H}", "-r", "30", "-i", "-",
            "-ss", f"{shot['t0']:.3f}", "-t", f"{dur:.3f}", "-i", src,
            "-map", "0:v", "-map", "1:a",
            "-vf", "unsharp=5:5:0.5:5:5:0.0,scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p",
            "-c:v", "libx264", "-preset", "slow", "-crf", "15", "-g", "15", "-bf", "2",
            "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
            "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", "-movflags", "+faststart", out,
        ],
        stdin=subprocess.PIPE,
    )
    corners = track(shot, n)
    for i in range(n):
        buf = dec.stdout.read(w * h * 3)
        if len(buf) < w * h * 3:
            raise SystemExit(f"{name}: the clip ended at frame {i} of {n}")
        x0, y0 = corners[i]
        x0 = min(max(x0, 0), w - cw)
        y0 = min(max(y0, 0), h - ch)
        im = Image.frombytes("RGB", (w, h), buf).resize((OUT_W, OUT_H), Image.LANCZOS, box=(x0, y0, x0 + cw, y0 + ch))
        enc.stdin.write(im.tobytes())
    enc.stdin.close()
    dec.kill()
    if enc.wait() != 0:
        raise SystemExit(f"{name}: encode failed")
    print(f"{name}: {n} frames ({dur:.2f} s) from {shot['clip']} {shot['t0']:.2f}-{shot['t1']:.2f}, crop {cw}x{ch} -> {OUT_W}x{OUT_H} (x{OUT_W / cw:.2f}), {os.path.getsize(out) / 1e6:.1f} MB")


if __name__ == "__main__":
    a, b = sys.argv[1], sys.argv[2]
    for name in sys.argv[3:] or SHOTS:
        build(name, a if SHOTS[name]["clip"] == "A" else b)
