# 3D pictures for the reels

Real 3D sets (modelled in code, path-traced) and simulated fire, used by `src/photo/`.

- `kit.py`, `home.py`: the sets (living room, photo wall, balcony, mirror, door, lane, party table, the Protector).
  Needs Python 3.11 with `pip install bpy==5.0.1 numpy pillow` in its own environment.
  `PHOTOS=<dir> python scene3d/home.py <out dir> <scale> <samples> <shot> ...`
  Scale 0.35 / 40 samples is a quick test (about 35 s a picture on 4 cores); 0.834 / 36 is what the reel uses.
  Each picture comes with a json of where key 3D points fall in it.
- The photographs on the wall: `node scripts/photo_prints.mjs <dir>` then `python3 scene3d/grade_prints.py`.
  `photos.html` / `photos.js` draw the remaining one (`hills`).
- `fire_sim.py <out> wide 3`, `... tall 5`, `... smoke 8`: flames and smoke as 96-frame loops on black
  (numpy, scipy, opencv), about 20 s each.
- `python3 scripts/photo_plates.py <renders> <fire>` puts it all into `public/photo3d/` and `src/photo/anchors.json`.
