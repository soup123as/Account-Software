"""Pictures from scene3d/home.py -> public/photo3d/*.webp and src/photo/anchors.json; flames and smoke with them.
python3 scripts/photo_plates.py <renders dir> <fire dir>"""
import sys, os, json, glob, shutil
from PIL import Image
src, fire = sys.argv[1:3]
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); out = f"{R}/public/photo3d"; os.makedirs(out, exist_ok=True)
J = f"{R}/src/photo/anchors.json"; an = json.load(open(J)) if os.path.exists(J) else {}
for f in sorted(glob.glob(f"{src}/*.png")):
    n = os.path.basename(f)[:-4]
    try: im = Image.open(f); im.load()
    except Exception: print("skip", n); continue
    if im.mode == "RGBA" and im.getextrema()[3][0] > 250: im = im.convert("RGB")
    im.save(f"{out}/{n}.webp", quality=91, method=4)
    if not os.path.exists(f[:-4] + ".json"): continue  # people cut out: no set behind them
    an[n] = json.load(open(f[:-4] + ".json"))
json.dump(an, open(J, "w"), indent=0, sort_keys=True)
for k in ("wide", "tall", "smoke"):
    if os.path.isdir(f"{fire}/{k}"): shutil.copytree(f"{fire}/{k}", f"{out}/fire/{k}", dirs_exist_ok=True)
print(len(an), "pictures")
