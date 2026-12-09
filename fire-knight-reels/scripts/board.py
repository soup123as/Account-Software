#!/usr/bin/env python3
"""Storyboard sheet: key frames tiled in a grid, each with its time and beat label.

  python3 scripts/board.py <frames dir> <out.jpg> --title "Reel name" [--note "what is estimated"] \
      [--fps 30] [--cols 5] [--tile 540] 56:"HOOK: orders online" 138:"HOOK: all in one room" ...

<frames dir> is what scripts/frames.mjs writes (NNN_f<frame>.jpg, any size). Each tile argument is
<frame>:<label>; the time printed on the tile is frame / fps. Tiles keep the order given.
"""
import argparse
import glob
import os
import sys

from PIL import Image, ImageDraw, ImageFont

BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
GOLD = (240, 178, 66)
FA = (250, 250, 250)
SILVER = (156, 156, 164)
BG = (10, 10, 10)


def font(path, size):
    try:
        return ImageFont.truetype(path, size)
    except OSError:
        return ImageFont.load_default()


def fit(draw, text, path, size, width):
    """The largest size up to `size` at which `text` fits `width`."""
    while size > 14:
        f = font(path, size)
        if draw.textlength(text, font=f) <= width:
            return f
        size -= 1
    return font(path, size)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("dir")
    ap.add_argument("out")
    ap.add_argument("tiles", nargs="+", help='<frame>:<label>')
    ap.add_argument("--title", default="")
    ap.add_argument("--note", default="")
    ap.add_argument("--fps", type=float, default=30)
    ap.add_argument("--cols", type=int, default=5)
    ap.add_argument("--tile", type=int, default=540, help="tile width in px")
    a = ap.parse_args()

    tiles = []
    for spec in a.tiles:
        fr, _, label = spec.partition(":")
        hits = glob.glob(os.path.join(a.dir, f"*_f{int(fr)}.jpg"))
        if not hits:
            sys.exit(f"no frame {fr} in {a.dir}")
        tiles.append((int(fr), label, hits[0]))

    first = Image.open(tiles[0][2])
    tw = a.tile
    th = round(tw * first.height / first.width)
    cols = a.cols
    rows = -(-len(tiles) // cols)
    M, G, BAR = 40, 26, 70
    head = 132 if (a.title or a.note) else 0
    W = 2 * M + cols * tw + (cols - 1) * G
    H = M + head + rows * (BAR + th) + (rows - 1) * G + M
    im = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(im)

    if a.title:
        d.text((M, M - 6), a.title, font=fit(d, a.title, BOLD, 46, W - 2 * M), fill=FA)
    if a.note:
        d.text((M, M + 60), a.note, font=fit(d, a.note, REG, 28, W - 2 * M), fill=SILVER)

    for i, (fr, label, path) in enumerate(tiles):
        x = M + (i % cols) * (tw + G)
        y = M + head + (i // cols) * (BAR + th + G)
        n = f"{i + 1:02d}"
        t = f"{fr / a.fps:.1f} s"
        fn = font(BOLD, 30)
        d.text((x, y + 16), n, font=fn, fill=SILVER)
        nx = x + d.textlength(n + "  ", font=fn)
        d.text((nx, y + 16), t, font=fn, fill=GOLD)
        lx = nx + d.textlength(t + "   ", font=fn)
        d.text((lx, y + 19), label, font=fit(d, label, BOLD, 26, x + tw - lx), fill=FA)
        frame = Image.open(path).convert("RGB").resize((tw, th), Image.LANCZOS)
        im.paste(frame, (x, y + BAR))
        d.rectangle((x - 1, y + BAR - 1, x + tw, y + BAR + th), outline=(58, 58, 62), width=1)

    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    im.save(a.out, quality=91, subsampling=0)
    print(a.out, im.size)


if __name__ == "__main__":
    main()
