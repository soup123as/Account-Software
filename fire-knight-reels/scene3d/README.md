# 3D pictures for the reels

Real 3D sets (modelled in code, path-traced) and simulated fire, used by `src/photo/`.

- `kit.py`, `home.py`: the sets (living room, photo wall, balcony, mirror, door, lane, party table, the Protector).
  Needs Python 3.11 with `pip install bpy==5.0.1 numpy pillow` in its own environment.
  `HUMAN=<assets> PHOTOS=<dir> python scene3d/home.py <out dir> <scale> <samples> <shot> ...`
  Pictures are full frame, 9:16 (1296x2304 at scale 1). Scale 0.3 / 16 samples is a quick test; 0.834 / 32 is what
  the reel uses (the mirror at 1.25, because the camera goes in to 1.5x). Two at a time on 4 cores.
  Each picture comes with a json of where key 3D points fall in it.
- `human.py`, `cast.py`: 3D people (body, face, hair, fitted clothes, poses) and this reel's couple. They need the
  MakeHuman data from the npm package `ara3d-data` (CC0): `npm pack ara3d-data`, unpack it, and set `HUMAN` to its
  `assets` folder. Only its data is read. Smile with the mouth closed (`smile=.95`): open smiles look uncanny.
- `folk.py`: the people in the photographs, the friends' selfie, the cheering crowd.
  `HUMAN=<assets> python scene3d/folk.py <out dir> <scale> <samples> <shot> ...`, then
  `python3 scene3d/grade_prints.py <folk dir> <photos dir>` ages the prints for the wall (`PHOTOS` above).
  Order: folk, grade_prints, home, photo_plates. Copy `friends0/1.png` and `cheer0-4.png` in with the home renders first.
- `fire_sim.py <out> wide 3`, `... tall 5`, `... smoke 8`: flames and smoke as 96-frame loops on black
  (numpy, scipy, opencv), about 20 s each.
- `python3 scripts/photo_plates.py <renders> <fire>` puts it all into `public/photo3d/` and `src/photo/anchors.json`.
