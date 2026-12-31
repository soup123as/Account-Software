"""The people of the photo reel, always the same faces: him and her (the couple), their children, his parents, friends."""
import numpy as np
from human import *

WAIST = 1.02
def skin(p, tone="#e2bd9c", k=.34, old=0, g=None):
    g = g or ("male" if p.male > .5 else "female"); a = "old" if old else "young"
    return skin_mat(p.name + "s", f"skin_{a}_caucasian_{g}.jpg", f"skin_{a}_african_{g}.jpg", k, tone)


def shirt(p, col, tex_="male_casualsuit03", pants=None, rough=.75):
    """The long sleeved shirt of a two-piece outfit, dyed; the trousers of the same outfit in their own colour."""
    f = f"outfit_{tex_}_solid.jpg"
    hi = p.add("outfit", tex_, dye_mat(p.name + "sh", f, col, rough), keep=lambda lo, up, n: up > p.J["spine02____head"][1])
    lo = p.add("outfit", tex_, dye_mat(p.name + "pt", f, pants or "#20232c", .8), keep=lambda lo, up, n: up <= p.J["spine02____head"][1])
    return hi, lo


def him(name="him", smile=.95, teeth=False):
    return Person(name, 1, race={"caucasian": .78, "african": .1, "asian": .12}, weight=.55, muscle=.55, height=.52, smile=smile, teeth=teeth, extra={"nose/nose-scale-vert-incr": .3, "nose/nose-hump-incr": .25, "head/head-oval": .5, "chin/chin-width-incr": .2, "eyes/l-eye-scale-incr": .25, "eyes/r-eye-scale-incr": .25})


def her(name="her", smile=.95, teeth=False):
    return Person(name, 0, race={"caucasian": .72, "african": .08, "asian": .2}, weight=.48, muscle=.42, height=.52, smile=smile, teeth=teeth, extra={"head/head-oval": .7, "nose/nose-scale-horiz-decr": .15, "eyes/l-eye-scale-incr": .5, "eyes/r-eye-scale-incr": .5, "mouth/mouth-upperlip-volume-incr": .3, "mouth/mouth-lowerlip-volume-incr": .3})


def legs(p, gap=.09, turn=0):
    """Stand naturally: feet a little apart."""
    for sd, x in (("L", 1), ("R", -1)): p.aim(f"upperleg01.{sd}", (x * gap * .55, -1, .03), p.head(f"lowerleg01.{sd}")); p.aim(f"lowerleg01.{sd}", (x * gap * .15, -1, -.05), p.head(f"foot.{sd}")); p.R.pop(f"foot.{sd}", None); p.solve(); R = p.G[f"lowerleg02.{sd}"][0]; p.R[f"foot.{sd}"] = R.T @ np.array(Matrix.Rotation(math.radians(x * 10), 3, "Y"))


def arms_down(p, sides="LR", out=.16, fwd=.06, bend=.12):
    for sd in sides: x = 1 if sd == "L" else -1; p.aim(f"upperarm01.{sd}", (x * out, -1, fwd - .05), p.head(f"lowerarm01.{sd}")); p.aim(f"lowerarm01.{sd}", (x * out * .3, -1, bend), p.head(f"wrist.{sd}")); p.curl(sd, .28)


def saree(p, col="#a3123a", col2="#7d0c2c", gold="#e0b04a", blouse="#b8892a", waist=1.06, pallu=True):
    """Blouse, skirt with the pleats at the front, and the pallu over the left shoulder."""
    b = p.add("outfit", "female_casualsuit01", dye_mat(p.name + "bl", "outfit_female_casualsuit01_solid.jpg", blouse, .7, .5), keep=lambda lo, up, n: up > p.J["spine02____head"][1])
    sm = saree_mat(p.name + "sk", col, col2, gold, .05, across=False); sk = skirt(p, "skirt", sm, waist, .02, ease=.13, flare=.35, front=.12, hold=.5)
    if pallu:
        pm = saree_mat(p.name + "pl", col, col2, gold, .08, end=.10); q = p.skin(p.v[:13380], p.W[:13380]); fl = q[:, 1].min(); S = p.at(p.J["shoulder01.L____tail"], "shoulder01.L"); sx, sy, sz = S[0] / 10, (S[1] - fl) / 10, S[2] / 10; c = p.at(p.J["spine03____head"], "spine03") / 10; x0, z0 = c[0], c[2]
        x1 = x0 + (sx - x0) * .62
        path = [((x0 - .11, waist - .03, z0), (.25, .97, 0), (.8, 0, -.6)), ((x0 - .05, waist + .07, z0), (.45, .9, 0), (.25, 0, -1)), ((x0 + .03, waist + .20, z0), (.72, .7, 0), (0, 0, -1)), ((x1 - .02, sy - .10, z0), (.95, .3, 0), (0, -.15, -1)), ((x1, sy + .01, sz + .01), (1, 0, 0), (0, -1, -.35)), ((x1, sy - .02, sz - .06), (1, 0, 0), (0, -.6, 1)), ((x1 - .01, sy - .22, z0), (1, 0, 0), (0, 0, 1)), ((x1 - .01, waist - .10, z0), (1, 0, 0), (0, 0, 1)), ((x1 - .01, .62, z0 - .02), (1, 0, 0), (0, 0, 1))]
        drape(p, "pallu", pm, path, lambda t: .30 - .10 * math.exp(-((t - .5) / .16) ** 2) + .05 * t, over=(b, sk), folds=6, depth=.09, off=.07)
    return b, sk


def kurta(p, col="#1d3a78", col2=None, pants="#efe6d4", hem=.50, vest=None, buttons="#d9a441"):
    hi, lo = shirt(p, col, pants=pants); top = .98 * (p.J["spine05____head"][1] - p.v[:13380, 1].min()) / 10
    sk = skirt(p, "kurta", cloth_mat(p.name + "kt", col, col2 or col, "silk"), top + .06, hem, ease=.07, flare=.42, slit=.35, hold=.2)
    return hi, lo, sk


def suit(p, mul=None, outfit="male_elegantsuit01"):
    return p.add("outfit", outfit, img_mat(p.name + "su", f"outfit_{outfit}.jpg", .82, mul=mul, **{"Sheen Weight": .15}))
