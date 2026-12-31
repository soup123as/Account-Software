"""The home of the "last photo of the year" reel, as one 3D set. x: right, y: into the picture, z: up, metres.
The living room is x -2.4..2.4, y -4..3, ceiling 2.8; a sliding door in the back wall opens on the balcony
(y 3..4.5). Family photos hang on the left wall over a console with the toys and the gifts.

  python home.py <out dir> <scale> <samples> <shot> [<shot> ...]      shots: see SHOTS at the end
"""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import kit
PH = os.environ["PHOTOS"]
W_PX, H_PX = 1296, 2304; SHIFT["v"] = (0, 210 / 1080)  # a full 9:16 frame; the old 1296 x 1800 picture is its lower part
W, YB, YF, H = 2.4, 3.0, -4.0, 2.8
DX0, DX1, DH = -1.35, 1.75, 2.36
UNIT = (-0.62, 1.95, H)


def gold(n="gold", r=0.22): return M(n, "#d9a441", r, 1.0).done()
def black(n="black", r=0.35): return M(n, "#0e0f11", r, 0.6).done()


def shell():
    wall = M("wall", "#cdbfae", 0.85); v = wall.coord("Object")
    wall.color(wall.mix(wall.noise(v, 1.4, 5), "#cfc2b1", "#c0b19e")); wall.bump(wall.noise(v, 90, 4), 0.12, 0.004); wall = wall.done(0.9)
    feat = M("feat", "#2f4a4b", 0.8); v = feat.coord("Object")
    feat.color(feat.mix(feat.noise(v, 1.2, 5), "#2c4648", "#36585a")); feat.bump(feat.noise(v, 90, 4), 0.12, 0.004); feat = feat.done(0.9)
    ceil = M("ceil", "#e4ded5", 0.9).done(0.85)
    fl = M("floor", "#7a4d2c", 0.25, **{"Coat Weight": 0.3, "Coat Roughness": 0.12})
    v = fl.coord("Object", (1, 1, 1), (0, 0, math.pi / 2))
    br = fl.n.new("ShaderNodeTexBrick"); fl.l.new(v, br.inputs["Vector"])
    for k, x in {"Scale": 1.0, "Mortar Size": 0.0025, "Brick Width": 1.5, "Row Height": 0.14, "Bias": 0.0}.items(): br.inputs[k].default_value = x
    br.inputs["Color1"].default_value = srgb("#8a5933"); br.inputs["Color2"].default_value = srgb("#5f3a20"); br.inputs["Mortar"].default_value = srgb("#1c100a")
    g = fl.noise(fl.coord("Object", (14, 1, 1)), 3, 9, 0.65)
    fl.color(fl.mix(0.55, br.outputs[0], fl.ramp(g, [(0.3, "#4a2c18"), (0.7, "#c08a58")]), "MULTIPLY"))
    fl.color(fl.mix(0.35, fl.col, "#a06a3e")); fl.rough(fl.ramp(g, [(0.2, "#383838"), (0.8, "#606060")])); fl.bump(br.outputs[1], -0.25, 0.002)
    fl = fl.done(0.8)
    box("floor", fl, (0, -0.5, -0.05), (2 * W, YB - YF, 0.1), 0)
    box("ceil", ceil, (0, -0.5, H + 0.05), (2 * W, YB - YF, 0.1), 0)
    box("wl", feat, (-W - 0.05, -0.5, H / 2), (0.1, YB - YF, H), 0)
    box("wr", wall, (W + 0.05, -0.5, H / 2), (0.1, YB - YF, H), 0)
    box("wb1", wall, ((-W + DX0) / 2, YB + 0.07, H / 2), (DX0 + W, 0.14, H), 0)
    box("wb2", wall, ((W + DX1) / 2, YB + 0.07, H / 2), (W - DX1, 0.14, H), 0)
    box("wb3", wall, ((DX0 + DX1) / 2, YB + 0.07, (DH + H) / 2), (DX1 - DX0, 0.14, H - DH), 0)
    box("wf", wall, (0, YF - 0.05, H / 2), (2 * W, 0.1, H), 0)
    sk = M("skirt", "#efe9e0", 0.4).done()
    box("sk1", sk, (-W + 0.008, -0.5, 0.05), (0.016, YB - YF, 0.1), 0.004); box("sk2", sk, (W - 0.008, -0.5, 0.05), (0.016, YB - YF, 0.1), 0.004)
    # a dropped border in the ceiling that hides the cove light
    for c, s in (((-W + 0.2, -0.5, H - 0.07), (0.4, YB - YF, 0.14)), ((W - 0.2, -0.5, H - 0.07), (0.4, YB - YF, 0.14)), ((0, YB - 0.16, H - 0.07), (2 * W, 0.32, 0.14))):
        box("cove", ceil, c, s, 0.004)
    # aluminium sliding door: frame, and one leaf slid behind the other
    al = black("al", 0.4)
    for x in (DX0 + 0.03, DX1 - 0.03): box("jb", al, (x, YB + 0.06, DH / 2), (0.06, 0.12, DH), 0.004)
    box("hd", al, ((DX0 + DX1) / 2, YB + 0.06, DH - 0.03), (DX1 - DX0, 0.12, 0.06), 0.004); box("sl", al, ((DX0 + DX1) / 2, YB + 0.06, 0.012), (DX1 - DX0, 0.12, 0.024), 0.003)
    for x in (0.25, 1.62): box("lf", al, (x, YB + 0.05, DH / 2), (0.05, 0.04, DH - 0.08), 0.003)


def balcony(clothes=True):
    til = M("til", "#8c8378", 0.35); v = til.coord("Object"); br = til.n.new("ShaderNodeTexBrick"); til.l.new(v, br.inputs["Vector"]); br.offset = 0
    for k, x in {"Scale": 1.0, "Mortar Size": 0.004, "Brick Width": 0.4, "Row Height": 0.4}.items(): br.inputs[k].default_value = x
    br.inputs["Color1"].default_value = srgb("#968b7e"); br.inputs["Color2"].default_value = srgb("#7d7368"); br.inputs["Mortar"].default_value = srgb("#3c3833"); til.color(br.outputs[0]); til = til.done()
    conc = M("conc", "#a79a8a", 0.85); v = conc.coord("Object"); conc.color(conc.mix(conc.noise(v, 2.5, 7), "#b0a392", "#8f8374")); conc.bump(conc.noise(v, 60, 4), 0.2, 0.004); conc = conc.done()
    box("bf", til, (0.2, 3.85, -0.06), (4.4, 1.42, 0.1), 0.0); box("bs", conc, (0.2, 4.6, -0.1), (4.4, 0.14, 0.22), 0.01)
    box("bw1", conc, (-1.95, 3.85, 1.4), (0.12, 1.5, 3.0), 0); box("bw2", conc, (2.35, 3.85, 1.4), (0.12, 1.5, 3.0), 0); box("bt", conc, (0.2, 3.9, 2.9), (4.4, 1.6, 0.14), 0.01)
    for a, b in ((-2.4, DX0), (DX1, 2.6)): box("bo", conc, ((a + b) / 2, 3.16, 1.4), (b - a, 0.05, 3), 0)
    box("bo", conc, ((DX0 + DX1) / 2, 3.16, 2.62), (DX1 - DX0, 0.05, 0.5), 0)
    ir = M("iron", "#15171a", 0.45, 0.7).done()
    box("rl", wood("rail", "#7a4a28", "#4a2a16", (1, 12, 12)), (0.2, 4.58, 1.07), (4.2, 0.075, 0.045), 0.015)
    box("rl2", ir, (0.2, 4.58, 0.1), (4.2, 0.03, 0.02), 0.003)
    for i in range(34): box("bar", ir, (-1.82 + i * 0.1225, 4.58, 0.58), (0.013, 0.013, 0.95), 0.002, 2)
    # plants
    pot = M("pot", "#a8542f", 0.75).done()
    for px, py, s in ((-1.6, 4.2, 1.0), (2.0, 4.15, 1.2), (1.7, 4.35, 0.7)): plant((px, py, 0), s, pot)
    if clothes: washing()


def plant(c, s, pot, leaves=54):
    cyl("pot", pot, (c[0], c[1], c[2] + 0.13 * s), 0.1 * s, 0.26 * s, r2=0.14 * s)
    if BURN["v"] > 0.5: return
    lf = M("leaf", "#2f6a34", 0.45, **{"Subsurface Weight": 0.1}); lf.color(lf.mix(lf.noise(lf.coord("Object"), 3), "#2a5f2f", "#5b8f3e")); lf = lf.done()
    for i in range(leaves):
        a = i * 2.399; t = (i + 1) / leaves; ln = (0.2 + 0.2 * rnd.random()) * s; h = c[2] + (0.27 + 0.62 * t) * s
        r0 = 0.05 * s; el = 0.2 + 0.9 * t + rnd.random() * 0.2
        d = Vector((math.cos(a) * math.cos(el), math.sin(a) * math.cos(el), math.sin(el))); side = d.cross(Vector((0, 0, 1))).normalized()
        o = Vector((c[0] + math.cos(a) * r0, c[1] + math.sin(a) * r0, h - 0.2 * s))
        vs, fs = [], []
        for j in range(9):
            q = j / 8; wd = 0.045 * s * math.sin(math.pi * min(1, q * 0.94 + 0.05)) ** 0.8; p = o + d * ln * q + Vector((0, 0, -0.5 * ln * q * q))
            vs += [tuple(p - side * wd + Vector((0, 0, wd * 0.35))), tuple(p), tuple(p + side * wd + Vector((0, 0, wd * 0.35)))]
            if j: k = 3 * j; fs += [(k - 3, k - 2, k + 1, k), (k - 2, k - 1, k + 2, k + 1)]
        me = D.meshes.new("lf"); me.from_pydata(vs, [], fs); me.materials.append(lf)
        for p in me.polygons: p.use_smooth = True
        bpy.context.collection.objects.link(D.objects.new("lf", me))


LINE_Y, LINE_Z = 3.98, 2.02


def garment(name, kind, col, col2, x, w, h, y=LINE_Y, z=LINE_Z, seed=0.0, sway=0.0):
    """Cloth on the line, cut to a garment's outline by an alpha texture painted here."""
    from PIL import Image, ImageDraw, ImageFilter
    import numpy as np
    n = 700; im = Image.new("L", (n, n), 0); d = ImageDraw.Draw(im)
    if kind == "kurta": d.polygon([(262, 0), (300, 34), (400, 34), (438, 0), (560, 46), (612, 130), (690, 520), (606, 540), (536, 250), (540, 470), (562, 700), (138, 700), (160, 470), (164, 250), (94, 540), (10, 520), (88, 130), (140, 46)], fill=255)
    elif kind == "shirt": d.polygon([(250, 0), (300, 46), (400, 46), (450, 0), (590, 60), (692, 330), (588, 384), (530, 250), (536, 690), (440, 700), (260, 700), (164, 690), (170, 250), (112, 384), (8, 330), (110, 60)], fill=255)
    else: d.rectangle([0, 0, n, n], fill=255)
    im = im.filter(ImageFilter.GaussianBlur(1.2))
    a = np.array(Image.new("RGB", (n, n), col)).astype(float); c2 = np.array([int(col2[i:i + 2], 16) for i in (1, 3, 5)], float)
    yy, xx = np.mgrid[0:n, 0:n]
    if kind == "saree":
        m = (xx > n * 0.9) | (xx < n * 0.06) | (yy > n * 0.93) | (((xx // 35 + yy // 35) % 2 == 0) & (((xx % 35) - 17) ** 2 + ((yy % 35) - 17) ** 2 < 22))
    elif kind == "towel": m = ((yy // 14) % 6 == 0) | (yy > n * 0.88)
    elif kind == "kurta": m = (abs(xx - 350) < 16) & (yy < 330) | (yy > 672) | ((abs(xx - 350) < 90) & (yy < 60))
    else: m = ((xx // 24) % 3 == 0)
    a[m] = c2
    out = Image.merge("RGBA", [*Image.fromarray(a.astype("uint8")).split(), im]); p = os.path.join(PH, f"cloth_{name}.png"); out.save(p)
    mt = image_mat("c_" + name, p, 0.85, alpha=True); mt.node_tree.nodes["Principled BSDF"].inputs["Sheen Weight"].default_value = 0.3
    b = mt.node_tree; tr = b.nodes.new("ShaderNodeBsdfTranslucent"); mx = b.nodes.new("ShaderNodeMixShader"); mx.inputs[0].default_value = 0.0
    fr = 7 if kind in ("saree", "sheet") else 4
    def f(u, v):
        fold = math.sin(u * fr * 6.283 + seed + 0.7 * math.sin(v * 3 + seed)) * (0.014 + 0.05 * v)
        fold += noise.noise(Vector((u * 4 + seed, v * 3, seed))) * 0.05 * v
        sag = -0.05 * math.sin(u * math.pi) * (1 - v)
        return (0.012 * math.sin(v * 7 + seed) * v, fold + sway * v * v, sag * 0.5 + 0.012 * math.cos(u * fr * 6.283 + seed) * v)
    sheet(name, mt, (x - w / 2, y, z), (w, 0, 0), (0, 0, -h), 90, 90, f)
    peg = M("peg", "#d8b98a", 0.6).done()
    for q in ((0.36, 0.64) if kind in ("kurta", "shirt") else (0.06, 0.5, 0.94)): box("peg", peg, (x - w / 2 + w * q, y, z - 0.005), (0.013, 0.022, 0.07), 0.003)


def washing():
    tube("line", M("rope", "#d9d4c8", 0.8).done(), [(-1.9, LINE_Y, LINE_Z + 0.03), (0.2, LINE_Y, LINE_Z - 0.012), (2.3, LINE_Y, LINE_Z + 0.03)], 0.004)
    if BURN["v"] > 0.5: return
    garment("saree", "saree", "#8f1d3f", "#e0a33c", -1.12, 0.86, 1.22, seed=1.1)
    garment("kurta", "kurta", "#e9e2d2", "#b98a3a", -0.18, 0.78, 0.98, seed=2.3)
    garment("towel", "towel", "#2f7f8f", "#f0ece2", 0.55, 0.44, 0.78, seed=0.4)
    garment("shirt", "shirt", "#dfe7ef", "#5c86b8", 1.24, 0.72, 0.78, seed=3.7)


def curtains(right=True):
    if BURN["v"] > 0.5: return
    rod = black("rod", 0.3); cyl("rod", rod, (0.2, YB - 0.1, 2.5), 0.012, 3.9, (0, math.pi / 2, 0)); [ball("rk", gold(), (x, YB - 0.1, 2.5), 0.025) for x in (-1.75, 2.15)]
    m = M("curt", "#c9b48f", 0.9, **{"Sheen Weight": 0.4}); v = m.coord("Object"); m.color(m.mix(m.noise(v, 3), "#cdb891", "#b9a27a")); m.bump(m.noise(v, 500, 2), 0.3, 0.002)
    t = m.n.new("ShaderNodeBsdfTranslucent"); t.inputs[0].default_value = srgb("#c9ab78"); mx = m.n.new("ShaderNodeMixShader"); mx.inputs[0].default_value = 0.3
    m.l.new(m.b.outputs[0], mx.inputs[1]); m.l.new(t.outputs[0], mx.inputs[2]); m.l.new(mx.outputs[0], m.out.inputs[0]); m = m.done()
    for x0, w, sd in ((-1.72, 0.62, 0.3), (1.5, 0.6, 1.9)):
        def f(u, v, sd=sd):
            a = u * 9 * 6.283 + sd + 0.5 * math.sin(u * 5 + sd)
            return (0.02 * math.sin(a * 2) * (0.4 + v * 0.6) + 0.02 * v * math.sin(u * 7), 0.05 * math.sin(a) * (0.7 + 0.45 * v), 0)
        sheet("curt", m, (x0, YB - 0.1, 2.49), (w, 0, 0), (0, 0, -2.46), 260, 40, f)


FR = [  # (y along the wall, z, w, h, picture)
    (0.62, 1.86, 0.62, 0.44, "beach"), (0.02, 1.80, 0.36, 0.50, "wedding"), (1.16, 1.78, 0.32, 0.32, "swing"),
    (0.50, 1.40, 0.32, 0.32, "elders"), (0.93, 1.40, 0.42, 0.31, "hills"), (0.08, 1.36, 0.30, 0.30, "old"), (1.34, 1.37, 0.28, 0.28, "birthday"),
]


def frame(y, z, w, h, pic, x=-W, mats=None, burn=1.0):
    fm = [gold("fg", 0.3), M("fb", "#17120e", 0.35, **{"Coat Weight": 0.4}).done(), wood("fw", "#8a5a34", "#5a3519", (4, 4, 14))][abs(hash(pic)) % 3 if False else (len(pic) % 3)]
    b = 0.026
    for c, s in (((y, z + h / 2), (w + b, b)), ((y, z - h / 2), (w + b, b)), ((y - w / 2, z), (b, h - b)), ((y + w / 2, z), (b, h - b))):
        box("fr", fm, (x + 0.018, c[0], c[1]), (0.034, s[0], s[1]), 0.006)
    box("mt", M("mount", "#efe8da", 0.8).done(burn), (x + 0.008, y, z), (0.008, w, h), 0)
    mt = image_mat("p_" + pic, f"{PH}/{pic}.png", 0.25, burn=burn, coat=0.6); p = 0.028
    # seen from the room (+x), left to right is +y... mirrored so that the picture reads the right way round
    sheet("pic", mt, (x + 0.0135, y - w / 2 + p, z + h / 2 - p), (0, w - 2 * p, 0), (0, 0, -(h - 2 * p)), 1, 1, lambda u, v: (0, 0, 0))


def photowall():
    for q in FR: frame(*q)


CON = dict(x=-W + 0.21, y0=-0.35, y1=1.65, z=0.86)


def teddy(c, s=1.0, rz=0.0):
    fur = M("fur", "#a8713f", 0.95, **{"Sheen Weight": 0.6}); fur.color(fur.mix(fur.noise(fur.coord("Object"), 9), "#a06a3a", "#bd8850")); fur.bump(fur.noise(fur.coord("Object"), 160, 4, 0.8), 0.9, 0.006); fur = fur.done()
    pad = fabric("pad", "#e0c08e"); blk = M("eye", "#0a0807", 0.08).done(); rib = fabric("rib", "#a3202c", "#8c1822", 0.5)
    R = lambda x, y, z: (c[0] + s * (x * math.cos(rz) - y * math.sin(rz)), c[1] + s * (x * math.sin(rz) + y * math.cos(rz)), c[2] + s * z)
    parts = [((0, 0, .115), .098, (1, .92, 1.12)), ((0, .012, .285), .083, (1.06, .95, .95)), ((-.066, 0, .352), .033, (1, .6, 1)), ((.066, 0, .352), .033, (1, .6, 1)),
             ((-.105, .03, .16), .037, (.9, 1, 1.75)), ((.105, .03, .16), .037, (.9, 1, 1.75)), ((-.07, .105, .042), .045, (.95, 1.75, .95)), ((.07, .105, .042), .045, (.95, 1.75, .95))]
    for p, r, sc in parts:
        o = ball("ted", fur, R(*p), r * s, sc); o.rotation_euler[2] = rz
        if BURN["v"] < 0.5:
            ps = o.modifiers.new("h", "PARTICLE_SYSTEM").particle_system.settings
            ps.type = "HAIR"; ps.count = 2600; ps.hair_length = 0.0115 * s; ps.child_type = "INTERPOLATED"; ps.rendered_child_count = 9; ps.clump_factor = 0.25; ps.roughness_2 = 0.012; ps.radius_scale = 0.0011 if s > 0 else 0; ps.root_radius = 1.0; ps.tip_radius = 0.2
    for p, r, sc, m in [((0, .085, .262), .035, (1.1, .8, .85), pad), ((0, .118, .275), .011, (1.3, .8, .9), blk), ((-.03, .083, .31), .0105, (1, 1, 1), blk), ((.03, .083, .31), .0105, (1, 1, 1), blk), ((-.07, .176, .046), .028, (1, .3, 1), pad), ((.07, .176, .046), .028, (1, .3, 1), pad), ((-.05, .085, .206), .026, (1.5, .5, .9), rib), ((.05, .085, .206), .026, (1.5, .5, .9), rib), ((0, .094, .206), .013, (1, .8, 1), rib)]:
        o = ball("tp", m, R(*p), r * s, sc); o.rotation_euler[2] = rz


def toycar(c, s=1.0, rz=0.0):
    red = M("tred", "#c9281f", 0.25, **{"Coat Weight": 0.8, "Coat Roughness": 0.05}).done(); w = wood("twood", "#d8a868", "#b98548", (3, 14, 14)); bk = M("tyre", "#17120e", 0.6).done()
    a, b = math.cos(rz), math.sin(rz); R = lambda x, y, z: (c[0] + s * (x * a - y * b), c[1] + s * (x * b + y * a), c[2] + s * z)
    box("cb", red, R(0, 0, .042), (.17 * s, .078 * s, .04 * s), .014 * s, 5, (0, 0, rz)); box("cc", w, R(-.008, 0, .08), (.088 * s, .066 * s, .042 * s), .016 * s, 5, (0, 0, rz))
    for x in (-.052, .052):
        for y in (-.042, .042): cyl("wh", bk, R(x, y, .023), .023 * s, .016 * s, (math.pi / 2, 0, rz)); cyl("hb", w, R(x, y * 1.19, .023), .01 * s, .008 * s, (math.pi / 2, 0, rz), 0.002)


def giftbox(c, s=(.24, .24, .16), col="#1f5a4c", rib="#d9a441", rz=0.0):
    m = M("gp" + col, col, 0.35, **{"Coat Weight": 0.4}).done(); r = M("gr" + rib, rib, 0.28, 0.75).done(); x, y, z = c
    box("g", m, (x, y, z + s[2] / 2), s, .006, 4, (0, 0, rz)); box("gl", m, (x, y, z + s[2] * .9), (s[0] * 1.05, s[1] * 1.05, s[2] * .24), .006, 4, (0, 0, rz))
    box("r1", r, (x, y, z + s[2] * .515), (.026, s[1] * 1.062, s[2] * 1.04), .002, 2, (0, 0, rz)); box("r2", r, (x, y, z + s[2] * .515), (s[0] * 1.062, .026, s[2] * 1.04), .002, 2, (0, 0, rz))
    for k in range(6):
        a = rz + k * math.pi / 3 + .3; L = .075; tz = z + s[2] * 1.035
        pts = []
        for j in range(13):
            q = j / 12 * math.pi * 2; e = (1 - math.cos(q)) / 2; pts.append(Vector((x + math.cos(a) * L * e, y + math.sin(a) * L * e, tz + .032 * math.sin(q) * (1 if q < math.pi else .35) + .012)))
        sd = Vector((-math.sin(a), math.cos(a), 0)) * .0125; vs = [tuple(p + sd * f) for p in pts for f in (-1, 1)]
        me = D.meshes.new("bow"); me.from_pydata(vs, [], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(12)]); me.materials.append(r); [setattr(p, "use_smooth", True) for p in me.polygons]
        o = D.objects.new("bow", me); bpy.context.collection.objects.link(o); o.modifiers.new("s", "SOLIDIFY").thickness = .0012


def watch(c, rz=0.0, s=1.0):
    """A wristwatch on its cushion in an open gift case."""
    x, y, z = c; lea = M("lea", "#4a1f18", 0.5).done(); vel = fabric("vel", "#d9c9a8", "#c8b58e"); g = gold("wg", 0.15); st = M("strap", "#3b2114", 0.45).done()
    box("case", lea, (x, y, z + .03 * s), (.15 * s, .15 * s, .06 * s), .008 * s, 4, (0, 0, rz)); lid = box("lid", lea, (x - .08 * s, y, z + .118 * s), (.02 * s, .15 * s, .125 * s), .006 * s, 4, (0, -.22, rz)); box("lin", vel, (x - .066 * s, y, z + .115 * s), (.004 * s, .13 * s, .108 * s), .002, 3, (0, -.22, rz))
    cushion("cu", vel, (x + .004 * s, y, z + .066 * s), (.115 * s, .125 * s, .05 * s), .5)
    cyl("dial", g, (x + .012 * s, y, z + .105 * s), .031 * s, .013 * s, (0, .28, 0), .003 * s); f = (math.sin(.28) * .0072 * s, 0, math.cos(.28) * .0072 * s)
    cyl("face", M("face", "#f6f0e2", 0.3).done(), (x + .012 * s + f[0], y, z + .105 * s + f[2]), .027 * s, .001 * s, (0, .28, 0), 0)
    ink = M("ink", "#1a1410", .4).done()
    for k in range(12):
        a = k * math.pi / 6; px, py = math.cos(a) * .022 * s, math.sin(a) * .022 * s
        box("tk", ink, (x + .012 * s + f[0] * 1.09 + px * math.cos(.28), y + py, z + .105 * s + f[2] * 1.09 - px * math.sin(.28)), (.005 * s, .0014 * s, .0006 * s), 0, 1, (0, .28, a))
    for a, L in ((2.2, .014), (3.6, .019)): box("hd", ink, (x + .012 * s + f[0] * 1.12 + math.cos(a) * L / 2 * s * math.cos(.28), y + math.sin(a) * L / 2 * s, z + .105 * s + f[2] * 1.12 - math.cos(a) * L / 2 * s * math.sin(.28)), (L * s, .0016 * s, .0006 * s), 0, 1, (0, .28, a))
    for q in (-1, 1): sheet("st", st, (x + .012 * s - .01 * s, y + q * .029 * s, z + .106 * s), (.02 * s, 0, -.005 * s), (0, q * .045 * s, 0), 4, 14, lambda u, v: (0, 0, -.045 * s * v * v), .003 * s)


def console(items=True):
    w = wood("conw", "#6a4022", "#3d2211", (12, 1, 12)); x, y0, y1, z = CON["x"], CON["y0"], CON["y1"], CON["z"]
    box("ct", w, (x, (y0 + y1) / 2, z - .018), (.42, y1 - y0, .036), .006); box("cs", w, (x, (y0 + y1) / 2, .3), (.38, y1 - y0 - .1, .025), .005); box("cd", w, (x, (y0 + y1) / 2, z - .1), (.38, y1 - y0 - .08, .13), .005)
    for yy in (y0 + .05, y1 - .05):
        for xx in (x - .17, x + .17): box("cl", w, (xx, yy, z / 2), (.04, .04, z - .02), .005)
    for yy in (y0 + .5, (y0 + y1) / 2 + .0, y1 - .5): ball("kn", gold(), (x + .2, yy, z - .1), .013)
    if not items: return
    teddy((x + .02, 1.28, z), .95, -math.pi / 2 - .35); toycar((x + .09, .93, z), 1.0, 1.9)
    giftbox((x - .01, .02, z), (.22, .24, .15), "#1f5a4c", "#d9a441", .2); giftbox((x + .0, .3, z), (.15, .16, .1), "#a3283a", "#efe2c4", -.25); watch((x + .07, .58, z), 0, 1.0)
    # books and a lamp-free stack below
    for k, (c, h) in enumerate((("#7a2f2a", .05), ("#c9b48a", .035), ("#2f4f6b", .045))): box("bk", M("bk" + c, c, .7).done(), (x, .1, .3125 + .02 + sum((.05, .035, .045)[:k]) + h / 2 - .02), (.24, .32, h), .004, 2, (0, 0, .1 * k))
    for yy, c in ((.75, "#8d7a5a"), (1.2, "#5a6b5a")): box("bsk", fabric("bsk" + c, c, None, .95, 60), (x, yy, .41), (.3, .36, .2), .03)


def furniture(party=True):
    so = fabric("sofa", "#5d6d63", "#53625a"); cu1 = fabric("cu1", "#d98f2f", "#c67f25"); cu2 = fabric("cu2", "#e6dccb", "#d9cdb8"); cu3 = fabric("cu3", "#96323a", "#842b33")
    X = 1.62  # sofa on the right wall, facing the photos
    box("sb", so, (X + .05, .35, .24), (.92, 2.0, .24), .05, 6); box("sbk", so, (X + .42, .35, .56), (.24, 2.0, .62), .09, 6)
    for y in (-.62, 1.32): box("sa", so, (X + .02, y, .4), (.9, .2, .44), .08, 6)
    for y in (-.09, .79): cushion("sc", so, (X - .02, y, .44), (.74, .87, .2), .18)
    for y in (-.09, .79): cushion("sbc", so, (X + .24, y, .72), (.44, .84, .2), .3, (0, -1.32, 0))
    for (x, y, z), m, r in (((X + .0, -.38, .7), cu1, (0, -1.15, .15)), ((X - .05, -.12, .67), cu2, (0, -1.05, -.2)), ((X + .02, 1.06, .7), cu3, (0, -1.15, -.1))): cushion("tp", m, (x, y, z), (.42, .42, .15), .8, r)
    rug = fabric("rug", "#b8a88c", "#a39274", .98, 230, .3); bd = fabric("rugb", "#6b2f2a", "#5a2622", .98, 230, .3)
    for q, w_ in ((.09, .05), (.18, .015)):
        for c_, s_ in (((.15, .3 - 1.35 + q), (2.3 - 2 * q + w_, w_)), ((.15, .3 + 1.35 - q), (2.3 - 2 * q + w_, w_)), ((.15 - 1.15 + q, .3), (w_, 2.7 - 2 * q)), ((.15 + 1.15 - q, .3), (w_, 2.7 - 2 * q))): box("rb", bd, (*c_, .0185), (*s_, .002), 0)
    box("rug", rug, (.15, .3, .009), (2.3, 2.7, .018), .006)
    tw = wood("tw", "#8a5a34", "#5b371c", (3, 14, 3)); cyl("tt", tw, (.3, .3, .37), .44, .035, bevel=.01)
    for a in (0.5, 2.6, 4.7): cyl("tl", tw, (.3 + .28 * math.cos(a), .3 + .28 * math.sin(a), .18), .018, .36, (.12 * math.sin(a), -.12 * math.cos(a), 0), r2=.024)
    cer = M("cer", "#efe9dd", .3).done(); cyl("vase", cer, (.16, .42, .46), .05, .15, r2=.03)
    if BURN["v"] < .5:
        for i in range(16):
            a = i * 2.4; tube("st", M("stm", "#6d7a45", .7).done() if i == 0 else D.materials["stm"], [(.16, .42, .5), (.16 + .05 * math.cos(a), .42 + .05 * math.sin(a), .64), (.16 + .15 * math.cos(a), .42 + .15 * math.sin(a), .74 + .1 * rnd.random())], .0016)
            ball("fl", M("flw", "#f2e6d2", .8).done() if i == 0 else D.materials["flw"], (.16 + .15 * math.cos(a), .42 + .15 * math.sin(a), .755 + .08 * rnd.random()), .017, seg=12)
    box("mag", M("mag", "#c8b8a0", .4).done(), (.42, .2, .395), (.2, .27, .014), .002, 2, (0, 0, .4))
    if party and BURN["v"] < .5:
        # balloons by the door, on ribbons
        for (x, y, z, r), c, mt in (((-1.98, 2.5, 1.86, .17), "#d9a441", .85), ((-1.72, 2.3, 1.62, .16), "#f0ebe2", 0), ((-2.08, 2.18, 1.5, .155), "#b8283a", 0)):
            m = M("bal" + c, c, .16 if mt else .22, mt, **{"Coat Weight": .7}).done(); ball("bal", m, (x, y, z), r, (1, 1, 1.18)); add(bpy.ops.mesh.primitive_cone_add, "bk", m, (x, y, z - r * 1.2), (0, 0, 0), radius1=.014, radius2=.004, depth=.025)
            tube("rb", M("rbn", "#e8dcc0", .4).done(), [(x, y, z - r * 1.2), (x + .03, y, z - .5), (-1.95, 2.35, .5), (-1.95, 2.35, .08)], .0016)
        box("wt", gold(), (-1.95, 2.35, .04), (.08, .08, .08), .01)


def floorlamp(on=1.0, x=2.05, y=-2.9):
    cyl("lb", black(), (x, y, .012), .14, .024); cyl("lp", black(), (x, y, .76), .011, 1.5)
    sh = M("shade", "#ead9b8", .8); sh.b.inputs["Emission Color"].default_value = srgb("#ffbe72"); sh.b.inputs["Emission Strength"].default_value = 1.6 * on; sh = sh.done()
    sheet("ls", sh, (x, y, 1.75), (0, 0, 0), (0, 0, 0), 48, 4, lambda u, v: ((.15 + .06 * v) * math.cos(u * 2 * math.pi), (.15 + .06 * v) * math.sin(u * 2 * math.pi), -.3 * v))
    if on: light("POINT", (x, y, 1.6), 34 * on, "#ffc88c", .06)


def protector(c=UNIT, led="#35ff6a", rz=0.0, lamp=0.0):
    """After the official render: a flat black stadium plate, two nozzles, a sensor disc, screws, an LED."""
    m = M("unit", "#141416", .42, .15).done(0); L, R = .62, .125; x, y, z = c
    vs = [(L / 2 * sx + R * math.cos(a), R * math.sin(a)) for sx, a0 in ((1, -math.pi / 2), (-1, math.pi / 2)) for a in [a0 + k / 32 * math.pi for k in range(33)]]
    n = len(vs); me = D.meshes.new("u"); me.from_pydata([(p[0], p[1], 0) for p in vs] + [(p[0], p[1], -.02) for p in vs], [], [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)]); me.materials.append(m)
    o = D.objects.new("u", me); bpy.context.collection.objects.link(o); o.location = (x, y, z - .004); o.rotation_euler[2] = rz; b = o.modifiers.new("b", "BEVEL"); b.width = .003; b.segments = 3
    R2 = lambda a: (x + a * math.cos(rz), y + a * math.sin(rz))
    ch = M("chrome", "#d8dce0", .12, 1.0).done(0); bk = M("noz", "#0b0b0d", .3, .3).done(0)
    for a in (-.21, .27):
        px, py = R2(a); cyl("n1", bk, (px, py, z - .045), .0125, .05); cyl("n2", ch, (px, py, z - .073), .0145, .006); cyl("n3", ch, (px, py, z - .092), .0125, .032, r2=.0135); ball("n4", ch, (px, py, z - .11), .008)
    px, py = R2(.09); cyl("sd", bk, (px, py, z - .026), .034, .005); ball("sl", M("lens", "#0a0c14", .03).done(0), (px, py, z - .028), .012, (1, 1, .5))
    px, py = R2(-.04); ball("led", emit("led" + led, led, 60), (px, py, z - .025), .0052, seg=16)
    if lamp: light("POINT", (px, py, z - .06), lamp, "#ffffff", .02)


def room(clothes=True):
    shell(); balcony(clothes); curtains(); photowall(); console(); furniture()


# ---------------------------------------------------------------- light
def warm(k=1.0):
    for a in (light("AREA", (-W + .42, -.3, H - .05), 13 * k, "#ffd0a0", .06, (-.6, -.3, H - .03), 5.8), light("AREA", (W - .42, -.3, H - .05), 13 * k, "#ffd0a0", .06, (.6, -.3, H - .03), 5.8)): a.visible_glossy = False
    light("AREA", (.2, -1.6, H - .12), 75 * k, "#ffe0c0", 1.2, (0, .6, .6), 1.2)
    light("SPOT", (-1.2, .65, H - .1), 95 * k, "#ffdcb4", .04, (-W, .65, 1.5), spot=78, blend=.8)
    floorlamp(1.0 * k)


def night(k=1.0, lamp=False):
    light("AREA", (.4, 6.4, 3.2), 260 * k, "#7f9fff", 2.6, (0, 1.5, .4), 2.6); light("AREA", (1.4, 5.6, 1.6), 60 * k, "#ff9a5a", 1.4, (-1, 1, 1), 1.4)
    light("AREA", (0, -3.4, 2.4), 9 * k, "#5f7ad0", 2.0, (0, 1, 1), 2.0)
    if not lamp: floorlamp(0)


def firelight(k=1.0, p=((-1.3, 2.6, .7, 1.0), (-1.4, 2.7, 1.7, .8), (1.7, 2.6, .8, .5))):
    for x, y, z, e in p: light("POINT", (x, y, z), 95 * k * e, "#ff8438", .16)


# ---------------------------------------------------------------- shots
MAIN = dict(loc=(1.35, -3.7, 1.45), target=(-.72, 3.0, 1.22), hfov=52)
def cam_main(): camera(**MAIN, focus=(-.2, 1.2, 1.1), fstop=5.6)
SKY = "#05070d"


def living(state):
    BURN["v"] = .95 if state == "burnt" else 0; reset(); world({"warm": "#0b1230", "night": "#0a1026", "fire": "#080a18", "burnt": "#8fa6c4", "guard": "#0a1026", "gfire": "#0a1026"}[state], {"burnt": .5}.get(state, .6))
    room(state != "burnt")
    if state == "warm": warm(); night(.25, True)
    if state == "night": night(2.1)
    if state == "guard": night(2.1); protector()
    if state == "fire": night(.85); firelight(1.0)
    if state == "gfire": night(1.7); firelight(.34, ((-1.35, 2.6, .5, 1), (-1.4, 2.65, 1.1, .5))); protector(led="#ff2a1a", lamp=1.2)
    if state == "burnt": floorlamp(0); light("AREA", (.3, 5.2, 2.6), 420, "#b9cdf0", 2.4, (0, .5, .4), 2.4); light("AREA", (0, -3.2, 2.5), 26, "#93a6c4", 2.2, (0, 1, .8), 2.2)
    cam_main()
    return {"warm": .25, "night": .55, "guard": .9, "fire": .35, "burnt": .1, "gfire": .8}[state]


def wallshot(state):
    BURN["v"] = 0; reset(); world(SKY); room()
    if state == "last": frame(-.40, 1.62, .30, .40, "selfie"); protector()
    if state in ("warm", "last"): warm(1.0)
    elif state == "night": night(2.3)
    else: night(1.0); firelight(.5, ((-1.5, 2.3, .9, 1), (-1.7, 1.9, 1.9, .7), (-1.5, -.6, .7, .55)))
    camera((-.02, -.34, 1.5), (-W, .41, 1.40), 56, (-W, .5, 1.5), 3.2)
    return {"fire": .9, "night": 1.2}.get(state, .3)


def closeup(kind, state="fire"):
    BURN["v"] = 0; reset(); world(SKY); room()
    x, z = CON["x"], CON["z"]
    if state == "fire": night(1.0); firelight(.24, ((-1.75, 2.15, 1.05, 1), (-1.4, -.7, 1.0, .8), (-2.2, 1.9, 1.5, .5)))
    else: warm(.9)
    if kind == "frames": camera((-1.38, .08, 1.62), (-W, .5, 1.66), 50, (-W, .5, 1.72), 2.4)
    if kind == "toys": camera((-1.45, .74, 1.12), (x, 1.12, .985), 40, (x + .1, 1.2, .98), 2.0)
    if kind == "gifts": camera((-1.5, .72, 1.2), (x, .33, .935), 42, (x + .09, .52, .95), 2.0)
    return 1.35


def balcony_shot(state):
    BURN["v"] = 0; reset(); world("#0a1230", .8); shell(); balcony(state != "bare"); curtains(); photowall(); console(); furniture(False)
    light("AREA", (2.6, 8.4, 4.4), 300, "#8fa6ff", 2.2, (0, 3.9, 1.2), 2.2); light("AREA", (-3.0, 7.6, 2.6), 130, "#ff9d70", 1.6, (0, 3.9, 1.2), 1.6); floorlamp(.35)
    if state != "night": firelight(.8, ((-.5, 4.25, 1.0, 1), (-.95, 4.2, 1.5, .8), (.1, 4.3, 1.6, .5)))
    camera((.95, 7.35, 1.75), (-.12, 3.9, 1.22), 46, (-.3, 4.0, 1.4), 4.0)
    return .7 if state == "night" else .45


def couple(mirror):
    """The two of them, dressed for the party: at the mirror with the phone up, or at their door from behind."""
    from cast import him, her, legs, arms_down, kurta, saree, jewels, beard, skin
    from folk import look, dressed, more
    h = look(him("mh"), "short02", n=26000); legs(h); arms_down(h); kurta(h, "#1d3a78", "#16305f"); beard(h, style="short", length=.0035, n=9000)
    w = look(her("mw"), "long01", n=26000); legs(w, .05); arms_down(w)
    if mirror:
        h.turn("head", y=5, z=-3); w.reach("L", (.06, 1.36, .30), (.9, -1, -.1), hand=(-.12, 1, .06), palm=(0, 0, -1)); w.curl("L", .42, thumb=.5); w.turn("head", y=-3, z=5)
    else:
        h.reach("R", (-.10, 1.02, .42), (-1, -.7, -.2), hand=(.25, .0, 1), palm=(1, 0, 0)); h.curl("R", .7); h.turn("head", x=14, y=-6); w.turn("head", y=22, z=4)
    saree(w, "#b8143f", "#7d0c2c"); jewels(w)
    if mirror:
        q = w.spot("finger3-1.L", "wrist.L") + [0, .030, .030]; bk = M("phn", "#17191e", .25, .3, **{"Coat Weight": .8}).done(); ln = M("phl", "#05060a", .05, .2).done(); more(w, box("ph", bk, tuple(q), (.078, .0085, .162), .004, 4)); [more(w, cyl("lens", ln, (q[0] + a, q[1] - .0055, q[2] + b), .0105, .004, (math.pi / 2, 0, 0), .001)) for a, b in ((-.018, .062), (-.018, .034), (.008, .048))]
        fl = more(w, ball("fls", emit("fls", "#fff4dc", 60), (q[0] + .008, q[1] - .006, q[2] + .068), .0032, seg=16))
        dressed(h, (1.40, -1.62, 0), 90); dressed(w, (1.46, -1.20, 0), 86, .06)
        for p in (h, w):
            for o in p.objs: o.visible_camera = False
    else: dressed(h, (.30, -.66, 0), 176); dressed(w, (-.34, -.80, 0), 168, .06)


def mirror():
    BURN["v"] = 0; reset(); world(SKY); room(); warm(1.0); y = -1.75
    g = gold("mg", .25); ms = M("mir", "#f4f6f6", .015, 1.0).done()
    vs = [(-.36, 0), (.36, 0)] + [(.36 * math.cos(a), 1.35 + .36 * math.sin(a)) for a in [k / 40 * math.pi for k in range(41)]]
    me = D.meshes.new("mi"); me.from_pydata([(W - .05, y - p[0], .22 + p[1]) for p in vs], [], [tuple(range(len(vs)))]); me.materials.append(ms); bpy.context.collection.objects.link(D.objects.new("mi", me))
    cu = tube("mfr", g, [(W - .045, y - p[0], .22 + p[1]) for p in vs], .02, True); cu.data.splines[0].order_u = 2
    # the outfit's hanger on a peg rail, now with the everyday clothes on it, and party shoes
    box("peg", wood("pr", "#7a4a28", "#4a2a16", (12, 1, 12)), (W - .03, y + .92, 1.98), (.03, .7, .08), .008)
    for q in (.7, .92, 1.14): cyl("pg", g, (W - .07, y + q, 1.98), .009, .08, (0, math.pi / 2, 0))
    k = fabric("kk", "#3b5f8a", "#345580"); 
    sheet("tw", k, (W - .1, y + .72, 1.99), (0, .42, 0), (0, 0, -.95), 60, 60, lambda u, v: (-.03 * math.sin(u * 19 + 1) * (.4 + v), .06 * (1 - v) * (.5 - u) * 2.4, -.05 * abs(u - .5) * (1 - v)))
    c = cushion("pf", fabric("pf", "#a8632f", "#96562a"), (W - .42, y + .95, .2), (.5, .5, .38), .25)
    giftbox((W - .42, y + .95, .39), (.2, .2, .12), "#1d2c55", "#d9a441", .3)
    couple(mirror=True)
    light("AREA", (2.1, -1.0, 1.9), 9, "#ffe2c4", .5, (1.42, -1.4, 1.2), .5).visible_glossy = False
    light("AREA", (.6, y - .4, 2.3), 34, "#ffdcb4", .7, (W, y, 1.1), .7)
    camera((.42, y - .72, 1.42), (W, y + .3, 1.2), 50, (W - .05, y, 1.3), 4.0)
    return .2


def door(state):
    BURN["v"] = 0; reset(); world("#0a0c12", .5)
    wl = M("cw", "#b9a58c", .85); wl.bump(wl.noise(wl.coord("Object"), 80, 4), .15, .004); wl = wl.done()
    box("w1", wl, (-1.6, 0, 1.9), (2.2, .2, 3.9), 0); box("w2", wl, (1.6, 0, 1.9), (2.2, .2, 3.9), 0); box("w3", wl, (0, 0, 3.0), (1.0, .2, 1.7), 0); box("fl", M("cf", "#6f675e", .18).done(), (0, -2, -.05), (6, 5, .1), 0)
    for x in (-1.0, 1.0): box("wsc", M("wsb", "#d9a441", .22, 1).done(), (x, -.12, 1.95), (.06, .05, .2), .01); ball("wsl", emit("wsl", "#ffcf8a", 9), (x, -.17, 2.08), .055); light("POINT", (x, -.32, 2.1), 9, "#ffc47a", .06)
    dw = wood("dw", "#6e3d1f", "#3c1d0d", (14, 1, 1.1), .28, .5); fr = wood("df", "#4a2814", "#2c160a", (12, 1, 1.4), .35, .3)
    for x in (-.52, .52): box("jb", fr, (x, -.08, 1.06), (.08, .1, 2.12), .008)
    box("jt", fr, (0, -.08, 2.13), (1.12, .1, .08), .008); box("d", dw, (0, -.04, 1.052), (.95, .045, 2.085), .004)
    for cz, h in ((1.6, .82), (.55, .8)):
        for q in (-.21, .21): box("pn", dw, (q, -.068, cz), (.33, .022, h), .012, 5); box("pn2", dw, (q, -.082, cz), (.25, .012, h - .08), .01, 5)
    b = gold("br", .18); lx = .4
    box("pl", b, (lx, -.072, 1.05), (.055, .012, .27), .006, 5); cyl("rs", b, (lx, -.088, 1.09), .019, .03, (math.pi / 2, 0, 0)); tube("lv", b, [(lx, -.115, 1.09), (lx - .03, -.125, 1.09), (lx - .08, -.123, 1.092), (lx - .14, -.118, 1.088)], .0095)
    cyl("kc", b, (lx, -.082, .985), .0125, .014, (math.pi / 2, 0, 0))
    if state == "lit":
        box("ky", M("ks", "#c9ced2", .2, 1.0).done(), (lx, -.1, .985), (.0035, .035, .009), .001); t = add(bpy.ops.mesh.primitive_torus_add, "kh", b, (lx, -.133, .985), (0, math.pi / 2, 0), major_radius=.016, minor_radius=.0032)
        add(bpy.ops.mesh.primitive_torus_add, "kr", M("kr", "#d5d8da", .15, 1).done(), (lx, -.15, .966), (0, math.pi / 2, .5), major_radius=.013, minor_radius=.0013); ball("fob", M("fob", "#a3202c", .3, **{"Coat Weight": .8}).done(), (lx, -.152, .925), .017, (1, .5, 1.3)); tube("fc", b, [(lx, -.152, .955), (lx, -.152, .94)], .0015)
    box("np", b, (0, -.07, 1.72), (.24, .008, .1), .006, 4)
    tx = D.curves.new("n", "FONT"); tx.body = "302"; tx.size = .07; tx.align_x = tx.align_y = "CENTER"; tx.extrude = .002; o = D.objects.new("n", tx); bpy.context.collection.objects.link(o); o.location = (0, -.077, 1.72); o.rotation_euler = (math.pi / 2, 0, 0); tx.materials.append(M("dk", "#1c0f08", .5).done())
    # marigold toran over the door
    mg = [M("mg1", "#f59a16", .8, **{"Subsurface Weight": .15}).done(), M("mg2", "#e8641a", .8).done()]; lf = M("tl", "#2f6a34", .5).done()
    for i in range(27):
        q = i / 26; x = -.52 + 1.04 * q; z = 2.1 - .1 * abs(math.sin(q * math.pi * 3)); p = ball("mg", mg[i % 2], (x, -.16, z), .024, (1, 1, .85), 20); d = p.modifiers.new("d", "DISPLACE"); t = D.textures.new("t", "VORONOI"); t.noise_scale = .012; d.texture = t; d.strength = .012
        if i % 4 == 2: ball("lf", lf, (x, -.155, z - .07), .02, (.8, .25, 2.2), 16)
    box("mat", fabric("mat", "#7a4a2a", "#5a351d", .98, 120), (0, -.55, .012), (.85, .5, .024), .006)
    light("AREA", (.9, -2.2, 2.7), 46, "#ffcf9a", .5, (.1, 0, 1.1), .5); light("AREA", (-1.7, -1.8, 1.8), 12, "#7f9cff", 1.0, (0, 0, 1.0), 1.0)
    if state == "lit": light("AREA", (0, -.03, .012), 5, "#ffb768", .8, (0, -1, .0), .012)
    if state == "lit": couple(mirror=False)
    light("AREA", (-1.2, -2.6, 2.6), 60, "#ffd9ae", .6, (0, -.6, 1.2), .6); light("AREA", (1.9, -.6, 2.2), 45, "#ffb878", .5, (0, -.7, 1.3), .5)
    camera((-.12, -3.05, 1.55), (.02, 0, 1.32), 44, (.0, -.6, 1.2), 3.5)
    return .5


def window(i, col, s):
    """A lit room seen through a window: lamp light falling off, curtains at the sides, a cross bar, things on the sill."""
    from PIL import Image
    import numpy as np
    n = 256; yy, xx = np.mgrid[0:n, 0:n] / n; c = np.array(srgb(col)[:3]); q = .35 + 1.0 * np.exp(-(((xx - (.35, .6, .5, .4, .55)[i]) / .42) ** 2 + ((yy - .18) / .5) ** 2)); q *= 1 - .45 * (yy > .72)
    cw = (.20, .30, .12, .24, .42)[i]; cur = (xx < cw) | (xx > 1 - cw * (.4 if i == 4 else 1)); q = np.where(cur, q * (.42 + .22 * np.sin(xx * 95 + 2 * yy)), q)
    if i in (0, 2): q = np.where((xx - .62) ** 2 / .010 + (yy - .80) ** 2 / .05 < 1, .06, q)
    if i in (1, 3): q = np.where((abs(xx - .45) < .16) & (yy > .66), .10, q)
    a = q[..., None] * c * np.array([1, 1 - .10 * i / 5, 1 - .22 * i / 5]); fr = (xx < .035) | (xx > .965) | (yy < .035) | (yy > .965) | (abs(xx - .5) < .016) | (abs(yy - .3) < .012); a[fr] = .012
    p = os.path.join(PH, f"win{i}.png"); Image.fromarray((np.clip(a, 0, 1) ** (1 / 2.2) * 255).astype("uint8")).save(p)
    m = M("win%d" % i, "#050505", .2); t = m.n.new("ShaderNodeTexImage"); t.image = D.images.load(p, check_existing=True); m.l.new(t.outputs[0], m.b.inputs["Emission Color"]); m.b.inputs["Emission Strength"].default_value = s; return m.done(0)


def town():
    """The neighbourhood from a high floor. The sky stays transparent: fireworks are composited behind."""
    BURN["v"] = 0; reset(); world("#22306a", 1.1); r = random.Random(11)
    cols = ["#8f8172", "#7c6d64", "#a08c74", "#6d6a70", "#94796a", "#7a7f86"]; mats = [M("b" + c, c, .9).done() for c in cols]
    win = [window(i, c, s) for i, (c, s) in enumerate((("#ffb765", 2.6), ("#ffd6a0", 3.0), ("#ff9a4a", 2.4), ("#bcd4ff", 2.0), ("#ffc27a", 3.6)))]; dark = M("dkw", "#0c1018", .1).done(); rail = M("rl", "#2b2a2c", .6).done(); tank = M("tank", "#14161a", .6).done()
    quads = {i: ([], []) for i in range(6)}
    def quad(k, p):
        v, f = quads[k]; n = len(v); v.extend(p); f.append((n, n + 1, n + 2, n + 3))
    for gy in range(9):
        for gx in range(-6, 7):
            y = 9 + gy * 11 + r.uniform(-1.5, 1.5); x = gx * (7.4 + gy * .3) + r.uniform(-1.2, 1.2) + (3 if gy % 2 else 0)
            if gy == 0 and abs(x) < 3.5: continue
            fl = r.randint(3, 6) + (gy > 4) * r.randint(0, 5); w = r.uniform(5, 6.6); d = r.uniform(5, 7); h = fl * 3.0; z0 = -9
            box("b", r.choice(mats), (x, y + d / 2, z0 + h / 2), (w, d, h), 0); box("pp", mats[0], (x, y + .1, z0 + h + .4), (w, .15, .8), 0); box("pp", mats[0], (x - w / 2, y + d / 2, z0 + h + .4), (.15, d, .8), 0); box("pp", mats[0], (x + w / 2, y + d / 2, z0 + h + .4), (.15, d, .8), 0)
            if gy < 6: cyl("tk", tank, (x + r.uniform(-1.5, 1.5), y + d * .6, z0 + h + 1.1), .6, 1.3, seg=20, bevel=0)
            for f_ in range(fl):
                z = z0 + f_ * 3 + .9
                if gy < 4: box("sl", mats[2], (x, y - .45, z - .5), (w * .92, .9, .12), 0); box("rr", rail, (x, y - .88, z + .5), (w * .92, .03, .05), 0)
                n = 3
                for i in range(n):
                    cx = x - w / 2 + w * (i + .5) / n; ww = w / n * r.uniform(.42, .62); k = r.choices(range(6), (5, 4, 3, 1.4, 2.4, 9))[0]; quad(k, [(cx - ww / 2, y - .02, z), (cx + ww / 2, y - .02, z), (cx + ww / 2, y - .02, z + 1.45), (cx - ww / 2, y - .02, z + 1.45)])
                for sx in (-1, 1):
                    k = r.choices(range(6), (4, 3, 3, 1, 2, 12))[0]; xx = x + sx * (w / 2 + .02); quad(k, [(xx, y + d * .3, z), (xx, y + d * .55, z), (xx, y + d * .55, z + 1.4), (xx, y + d * .3, z + 1.4)])
            if gy < 5 and r.random() < .75:  # strings of lights along the parapet and down the front
                m = emit("s%d" % r.randint(0, 3), r.choice(["#ffb030", "#ff5a4a", "#4aa8ff", "#5dff9a", "#ffd890"]), 22)
                for i in range(26): ball("s", m, (x - w / 2 + w * i / 25, y - .02, z0 + h + .75 - .3 * abs(math.sin(i / 25 * math.pi * 4))), .055, seg=8)
                if r.random() < .5:
                    for i in range(int(h / .5)): ball("s", m, (x + w / 2 - .1, y - .05, z0 + h - i * .5), .05, seg=8)
    for k, (v, f) in quads.items():
        me = D.meshes.new("q"); me.from_pydata(v, [], f); me.materials.append(win[k] if k < 5 else dark); uv = me.uv_layers.new(name="UVMap"); [setattr(uv.data[j], "uv", ((0, 0), (1, 0), (1, 1), (0, 1))[j % 4]) for j in range(len(uv.data))]; bpy.context.collection.objects.link(D.objects.new("q", me))
    box("gr", M("grd", "#3a3632", .7).done(), (0, 55, -9.1), (160, 130, .1), 0)
    for i in range(10): light("POINT", (r.uniform(-9, 9), 7 + i * 5.5, -4.5), 1500, "#ffa14a", .4)
    light("AREA", (12, 20, 46), 60000, "#7f9aff", 24, (0, 32, 0), 24); light("AREA", (-20, 60, 40), 42000, "#ff86b0", 14, (0, 28, 0), 14)
    camera((0, -2.5, 6.2), (0, 40, -2.6), 52)
    return .7


def party():
    """The rooftop the owner is at: a table under string lights, everything behind it out of focus."""
    BURN["v"] = 0; reset(); world("#26306a", .9); r = random.Random(4)
    box("tb", wood("ptw", "#7a4a28", "#4a2a16", (1.5, 14, 14), .22, .5), (0, .3, -.03), (3, 1.5, .06), .01)
    gl = M("glass", "#ffffff", .0, **{"Transmission Weight": 1.0, "IOR": 1.45}).done(); jc = M("jc", "#ffb02e", .0, **{"Transmission Weight": .9, "IOR": 1.33}).done()
    for x, y, lv in ((-.17, .16, .1), (.06, .3, .085), (.26, .13, .095)):
        g = cyl("g", gl, (x, y, .075), .033, .15, r2=.04, bevel=.003); cyl("j", jc, (x, y, .008 + lv / 2), .0305, lv, r2=.0355, bevel=0)
        for k in range(16): ball("bb", gl, (x + r.uniform(-.02, .02), y + r.uniform(-.02, .02), .015 + r.random() * lv * .85), .0014 + r.random() * .001, seg=8)
        o = add(bpy.ops.mesh.primitive_torus_add, "lm", M("lmn", "#ffd23a", .4).done() if x < -.1 else D.materials["lmn"], (x + .035, y - .012, .15), (1.4, .2, .3), major_radius=.018, minor_radius=.006)
    bowl = M("bowl", "#1f4a5a", .2, **{"Coat Weight": .6}).done(); cyl("bw", bowl, (-.42, .34, .03), .06, .06, r2=.1); sn = [M("sn%d" % i, c, .7).done() for i, c in enumerate(("#d98f2f", "#b8651c", "#e8b45a"))]
    for i in range(46): a = r.random() * 6.28; q = r.random() ** .5 * .085; ball("s", r.choice(sn), (-.42 + q * math.cos(a), .34 + q * math.sin(a), .064 + .02 * (1 - q / .085) + r.random() * .01), .012, (1, r.uniform(.6, 1), .7), 10)
    # paper hat, streamers
    add(bpy.ops.mesh.primitive_cone_add, "hat", M("hat", "#b8283a", .4, **{"Coat Weight": .4}).done(), (.52, .36, .09), (0, 0, 0), radius1=.065, radius2=.002, depth=.18, vertices=64); ball("hp", gold(), (.52, .36, .185), .016)
    for i in range(46): box("cf", M("cf%d" % (i % 5), ("#d9a441", "#b8283a", "#4a90c9", "#f0ebe2", "#3fa06a")[i % 5], .35, .3 if i % 5 == 0 else 0).done() if i < 5 else D.materials["cf%d" % (i % 5)], (r.uniform(-.7, .7), r.uniform(-.1, .75), .003), (.014, .009, .0008), 0, 1, (r.uniform(-.2, .2), r.uniform(-.2, .2), r.random() * 3))
    # parapet, string lights and the lit town, all far beyond the focus
    box("pp", M("pp", "#7b6a5c", .9).done(), (0, 4.6, -.1), (12, .2, 1.1), 0); light("AREA", (0, 2.6, 1.6), 90, "#ff9a5a", 1.2, (0, 4.6, 0), 1.2)
    for row, (y, z) in enumerate(((1.9, 1.02), (3.0, 1.5), (4.4, 1.9))):
        for i in range(-9, 10): ball("sl", emit("sl", "#ffb14f", 42), (i * .34 + row * .11, y, z - .16 * abs(math.sin(i * .52))), .022, seg=16)
    for i in range(70): ball("tw", emit("tw%d" % (i % 5), ("#ffb765", "#ff8a4a", "#bcd4ff", "#ff5a6a", "#ffd6a0")[i % 5], 30), (r.uniform(-9, 9), r.uniform(14, 26), r.uniform(-3.4, .6)), r.uniform(.05, .13), seg=8)
    light("AREA", (-.8, .9, 1.5), 30, "#ffbd78", .5, (0, .2, 0), .5); light("AREA", (1.4, 1.6, 1.4), 28, "#9a86ff", .7, (0, .2, .05), .7); light("AREA", (0, -1, 1.1), 5, "#ffd9b0", .8, (0, .3, .05), .8)
    camera((.02, -.72, .3), (.0, .4, .135), 44, (.05, .2, .1), 2.2)
    return .3


def unit(state):
    """The Protector on the ceiling, from the room below."""
    BURN["v"] = 0; reset(); world(SKY); room(); x, y, z = UNIT
    if state == "idle": night(.9); light("AREA", (1.4, .4, 1.5), 16, "#ffe0bd", .9, UNIT, .9); light("AREA", (-1.2, 2.4, 1.9), 9, "#8fb0ff", .7, UNIT, .7); protector()
    else: night(.4); firelight(.42); light("AREA", (1.4, .4, 1.5), 6, "#ffe0bd", .9, UNIT, .9); protector(led="#ff2a1a", lamp=2.2)
    camera((x + .42, y - 1.12, z - .78), (x + .01, y + .12, z - .03), 48, (x, y - .05, z - .02), 3.5)
    return .5


def relic():
    """After the fire: one frame from the wall, on the floor, its picture half gone."""
    BURN["v"] = 0; reset(); world("#8fa6c4", .25)
    fl = M("af", "#2a2320", .9); v = fl.coord("Object"); n = fl.noise(v, 7, 9, .7); fl.color(fl.ramp(n, [(.3, "#0b0a09"), (.6, "#2b2521"), (.8, "#5a524b")])); fl.bump(n, .8, .02); fl = fl.done(); add(bpy.ops.mesh.primitive_plane_add, "f", fl, size=16)
    from PIL import Image, ImageFilter
    import numpy as np
    im = Image.open(f"{PH}/beach.png").convert("RGB"); a = np.asarray(im).astype(float) / 255; h, w = a.shape[:2]; yy, xx = np.mgrid[0:h, 0:w]
    rs = np.random.RandomState(3); f = np.zeros((h, w))
    for o in range(6): k = 4 * 2 ** o; f += np.asarray(Image.fromarray(rs.rand(k, k).astype("float32")).resize((w, h), 3)) / 2 ** o
    f = (f - f.min()) / (f.max() - f.min()); d = (xx / w) * .95 + (1 - yy / h) * .42 + (f - .5) * .55  # burnt from the top right
    ch = np.clip((d - .60) / .13, 0, 1)[..., None]; hole = np.clip((d - .80) / .015, 0, 1); br = np.clip(1 - abs(d - .60) / .10, 0, 1)[..., None]
    a = a * (1 - .55 * br * np.array([.35, .65, .9])); a = a * (1 - ch) + np.array([.02, .017, .015]) * ch; a = a * .92 + .03
    Image.fromarray((np.dstack([np.clip(a, 0, 1), 1 - hole]) * 255).astype("uint8")).save(f"{PH}/relic.png")
    pm = image_mat("rel", f"{PH}/relic.png", .5, alpha=True); ch = M("char", "#0d0b0a", .85); n = ch.noise(ch.coord("Object"), 34, 8, .7); ch.color(ch.ramp(n, [(.35, "#060505"), (.7, "#2c2622")])); ch.bump(n, .9, .01); ch = ch.done(); wd = M("fw", "#5a3a22", .6); n = wd.noise(wd.coord("Object", (3, 3, 3)), 5, 8, .7); wd.color(wd.ramp(n, [(.42, "#0b0908"), (.55, "#6b4427"), (.75, "#8a5a34")])); wd.bump(n, .4, .006); wd = wd.done()
    W_, H_ = .62, .44; rz = .16
    grp = []
    for (x, y), s, m in (((0, H_ / 2), (W_ + .06, .034, .03), ch), ((0, -H_ / 2), (W_ + .06, .034, .03), wd), ((-W_ / 2, 0), (.034, H_, .03), wd), ((W_ / 2, .0), (.034, H_, .03), ch)): grp.append(box("fr", m, (x, y, .02), s, .005))
    grp.append(box("bk", ch, (0, 0, .004), (W_, H_, .006), 0))
    def curl(u, v): e = max(0, u + (1 - v) * .5 - .85); return (-.05 * e, -.02 * e, .16 * e * e)
    grp.append(sheet("pc", pm, (-W_ / 2 + .02, H_ / 2 - .02, .012), (W_ - .04, 0, 0), (0, -(H_ - .04), 0), 60, 40, curl))
    e = D.objects.new("e", None); bpy.context.collection.objects.link(e)
    for o in grp: o.parent = e
    e.rotation_euler[2] = rz
    # broken glass and ash
    gl = M("gls", "#dfe9ee", .0, **{"Transmission Weight": 1.0, "IOR": 1.5}).done(); r = random.Random(5)
    for i in range(34):
        x, y = r.uniform(-.48, .5), r.uniform(-.42, .36); q = r.uniform(.012, .05); a = r.random() * 6; p = [(x + q * math.cos(a + k * 2.1 + r.random() * .6), y + q * math.sin(a + k * 2.1), .0) for k in range(3)]; on = abs(x) < .3 and abs(y) < .21; z = .024 if on else .003
        me = D.meshes.new("gs"); me.from_pydata([(px, py, z + r.random() * .004) for px, py, _ in p], [], [(0, 1, 2)]); me.materials.append(gl); o = D.objects.new("gs", me); bpy.context.collection.objects.link(o); o.modifiers.new("t", "SOLIDIFY").thickness = .0025
    for i in range(150):
        a = r.random() * 6.28; q = .3 + r.random() ** .6 * .9; s = r.uniform(.004, .026); o = add(bpy.ops.mesh.primitive_ico_sphere_add, "as", ch, (q * math.cos(a), q * math.sin(a) * .8, s * .3), (r.random() * 3, r.random() * 3, 0), (1, r.uniform(.4, 1), r.uniform(.2, .6)), smooth=False, radius=s, subdivisions=2)
    light("AREA", (-1.4, 1.1, 1.1), 52, "#c4d6f5", .5, (0, 0, 0), .8); light("AREA", (1.2, -.6, .5), 13, "#ff8a4a", .4, (0, 0, 0), .4)
    camera((.05, -.78, .66), (.02, .0, .0), 48, (-.12, -.06, .02), 2.8)
    return .35


def lastframe():
    """Home, safe: the photo wall with one new frame on it (the picture is put in by the reel)."""
    BURN["v"] = 0; reset(); world(SKY); room(); warm(1.0); protector()
    camera((-.35, -.35, 1.5), (-W, .78, 1.42), 50, (-W, .6, 1.5), 3.2)
    return .3


PTS = {  # places the reel puts fire, smoke, mist and marks on
    "curt_foot": (-1.45, 2.88, .03), "curt_mid": (-1.42, 2.88, 1.2), "curt_top": (-1.42, 2.9, 2.4), "curtR_foot": (1.8, 2.88, .03), "door_mid": (.2, 3.0, 1.2),
    "n1": (UNIT[0] - .21, UNIT[1], H - .11), "n2": (UNIT[0] + .27, UNIT[1], H - .11), "unit": UNIT, "con0": (CON["x"] + .2, CON["y0"], CON["z"]), "con1": (CON["x"] + .2, CON["y1"], CON["z"]),
    "ted": (CON["x"] + .02, 1.28, 1.1), "car": (CON["x"] + .09, .93, .9), "watch": (CON["x"] + .07, .58, .95), "land": (-.45, 4.2, .02), "rail": (-.45, 4.58, 1.07),
    "g_saree": (-1.12, LINE_Y, LINE_Z), "g_saree_b": (-1.12, LINE_Y, .8), "g_kurta": (-.18, LINE_Y, LINE_Z), "g_kurta_b": (-.18, LINE_Y, 1.04), "g_towel": (.55, LINE_Y, LINE_Z), "g_towel_b": (.55, LINE_Y, 1.24), "g_shirt": (1.24, LINE_Y, LINE_Z), "g_shirt_b": (1.24, LINE_Y, 1.24),
    "phone": (2.35, -1.75, 1.45),
}
for _y, _z, _w, _h, _p in FR + [(-.40, 1.62, .30, .40, "selfie")]:
    for _k, (_a, _b) in enumerate(((-1, 1), (1, 1), (1, -1), (-1, -1))): PTS[f"{_p}{_k}"] = (-W + .014, _y + _a * (_w / 2 - .028), _z + _b * (_h / 2 - .028))


def anchors(out, n):
    """Where PTS land in this shot, as fractions of the picture (x right, y down)."""
    import json
    from bpy_extras.object_utils import world_to_camera_view as wv
    bpy.context.scene.render.resolution_x, bpy.context.scene.render.resolution_y = W_PX, H_PX; bpy.context.view_layer.update()
    s = bpy.context.scene; r = {}
    for k, p in PTS.items():
        q = wv(s, s.camera, Vector(p))
        if q.z > 0: r[k] = [round(q.x, 4), round(1 - q.y, 4)]
    os.makedirs(out, exist_ok=True); json.dump(r, open(f"{out}/{n}.json", "w"))


SHOTS = {
    "living_warm": lambda: living("warm"), "living_night": lambda: living("night"), "living_guard": lambda: living("guard"), "living_fire": lambda: living("fire"), "living_burnt": lambda: living("burnt"),
    "wall_warm": lambda: wallshot("warm"), "wall_fire": lambda: wallshot("fire"),
    "frames_fire": lambda: closeup("frames"), "toys_fire": lambda: closeup("toys"), "gifts_fire": lambda: closeup("gifts"), "toys_warm": lambda: closeup("toys", "warm"),
    "balcony_night": lambda: balcony_shot("night"), "balcony_fire": lambda: balcony_shot("fire"), "mirror": mirror, "door_lit": lambda: door("lit"), "door_dark": lambda: door("dark"),
    "wall_last": lambda: wallshot("last"), "wall_night": lambda: wallshot("night"), "living_gfire": lambda: living("gfire"), "balcony_bare": lambda: balcony_shot("bare"),
    "town": town, "party": party, "unit_idle": lambda: unit("idle"), "unit_fire": lambda: unit("fire"), "relic": relic,
}
if __name__ == "__main__":
    import time
    out, sc, sa = sys.argv[1], float(sys.argv[2]), int(sys.argv[3])
    for n in sys.argv[4:]:
        t = time.time(); kit.rnd.seed(7); ex = SHOTS[n](); anchors(out, n); a = time.time(); render(f"{out}/{n}.png", sc, sa, W_PX, H_PX, exposure=ex); print("SHOT %s build %.0fs render %.0fs" % (n, a - t, time.time() - a), flush=True)
