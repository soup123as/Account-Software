# Christmas 2026: static feed post

**Idea:** from far away the picture is a flame. Close up it is a Christmas tree made only of fairy lights. "Jalna" means both "to burn" and "to be lit", so the line and the picture say the same thing: this Christmas, may only the lights burn.

**On the post**

- Iss Christmas, jalein toh
- SIRF LIGHTS.
- Merry Christmas
- The official logo

A greeting. It names no product and makes no claim.

## Caption

```
Door se aag. Paas se Christmas tree.

Zoom karke dekhiye, yeh sirf lights hain.

Aaj raat ek chhoti si aadat: sone se pehle tree aur balcony ki lights band karke plug nikaal dijiye.

Yeh post unhe bhejiye jo aapke ghar mein lights lagate hain.

Merry Christmas from The Fire Knight.

#MerryChristmas #ChristmasLights #FireSafety #HomeSafety #TheFireKnight
```

**First comment:** Aapke ghar mein Christmas lights kaun lagata hai? Tag kijiye.

**Alt text:** A Christmas tree in the shape of a flame, made only of glowing fairy lights, with a gold star on top and wrapped gifts around it on a dark floor. Text: Iss Christmas, jalein toh sirf lights. Merry Christmas. The Fire Knight.

The plug tip is plain housekeeping advice, not a claim about a product.

## Files

| What | Where |
|---|---|
| Layout (Remotion still `ChristmasPost`, 1080 x 1350) | `src/posts/ChristmasPost.tsx` |
| The picture, as light | `scripts/post_christmas_tree.py` (Blender as a Python package) |
| Light to picture: glow, curve, floor fade | `scripts/post_christmas_grade.py` |
| Picture + words to the file for Instagram | `scripts/post_christmas.sh` |
| A copy of the picture for the layout | `public/posts/christmas-tree.jpg` |
| The look in words | `src/posts/DESIGN_PHILOSOPHY.md` |

Delivered as `out/TheFireKnight_Christmas_Post_1080x1350.png` on 24 Dec 2026. To make it again (`$PY` is a Python 3.13 with `bpy==5.3.1`, `opencv-python-headless`, `OpenEXR`):

```bash
$PY scripts/post_christmas_tree.py /tmp/tree.exr 2160 2700 64      # 3 min 40 s on four cores
$PY scripts/post_christmas_grade.py /tmp/tree.exr /tmp/tree.png    # 2 s
PY=$PY scripts/post_christmas.sh /tmp/tree.png out/<name>.png      # 5 s
```

To change only the words, edit `src/posts/ChristmasPost.tsx` and run the last line again (in a new container, all three: the 16-bit picture is not in the repo). `npx remotion still src/index.ts ChristmasPost <file> --props='{"guides":true}'` draws the margins, the type boxes and Instagram's 3:4 profile-grid crop.
