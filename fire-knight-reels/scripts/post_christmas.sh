#!/usr/bin/env bash
# The Christmas post, from the graded picture to the file for Instagram.
#
# usage: PY=<python with numpy and opencv> scripts/post_christmas.sh <picture.png> <out.png>
#   picture: 2160 x 2700, 16 bits, from post_christmas_tree.py + post_christmas_grade.py
#
# The words are rendered at double size without the picture, both are brought down to 1080 x 1350 once and laid over each
# other at full precision. Only then does the image go to 8 bits, with a little grain wherever there is light: without it
# the dark red glow shows steps. Plain black stays plain black. A copy for the Remotion layout goes to public/posts/.
set -euo pipefail
cd "$(dirname "$0")/.."
PIC=${1:?picture.png}; OUT=${2:?out.png}; PY=${PY:-python3}
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
npx remotion still src/index.ts ChristmasPost "$TMP/words.png" --image-format=png --scale=2 --props='{"picture":null}' --log=error
"$PY" - "$PIC" "$TMP/words.png" "$OUT" <<'PYEOF'
import sys
import cv2
import numpy as np

pic = cv2.imread(sys.argv[1], cv2.IMREAD_UNCHANGED)
words = cv2.imread(sys.argv[2], cv2.IMREAD_UNCHANGED).astype(np.float32) / 255
assert pic.dtype == np.uint16 and pic.shape == (2700, 2160, 3), (pic.dtype, pic.shape)
assert words.shape == (2700, 2160, 4) and words[..., 3].min() == 0, "the words need a transparent ground"
cv2.imwrite("public/posts/christmas-tree.jpg", (pic / 257 + 0.5).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 94, cv2.IMWRITE_JPEG_SAMPLING_FACTOR, cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])


def half(im):
    return np.clip(cv2.resize(im, (1080, 1350), interpolation=cv2.INTER_AREA), 0, 1)


pic = half(pic.astype(np.float32) / 65535) * 255
ink = half(words[..., :3] * words[..., 3:]) * 255
a = half(words[..., 3])[..., None]
lum = pic.mean(2, keepdims=True)
grain = np.random.default_rng(24).normal(0, 1, pic.shape[:2] + (1,)) * (0.62 + 0.9 * np.clip(lum / 90, 0, 1)) * np.clip(pic.max(2, keepdims=True) / 0.8, 0, 1)
out = (pic + grain) * (1 - a) + ink
cv2.imwrite(sys.argv[3], np.clip(out + 0.5, 0, 255).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 9])
PYEOF
ls -la "$OUT"
