"""The people of the photo reel, photographed: the prints in the frames, the friends' selfie, the crowd.
HUMAN=<ara3d-data/assets> python folk.py <out dir> <scale> <samples> <shot> ...      shots: see SHOTS at the end"""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import kit
from cast import *


def someone(name, male, age="young", tone=None, hair=None, brow=None, height=.5, weight=.5, race=None, smile=.95, extra=None, dye=None, n=14000):
    p = Person(name, male, age={age: 1.0}, race=race or {"caucasian": .72, "asian": .16, "african": .12}, height=height, weight=weight, smile=smile, extra=extra or {})
    look(p, hair or ("short02" if male else "long01"), brow, tone, age == "old", n, dye); return p


def look(p, hair, brow=None, tone=None, old=False, n=16000, dye=None):
    ml = p.male > .5; p.kit = (hair, brow or ("eyebrow001" if ml else "eyebrow006"), dye); p.tone = tone or ("#d9b08c" if ml else "#ecc9a6"); p.old = old; p.n = n; return p


def dressed(p, loc, rz=0, length=.03):
    h, b, d = p.kit; face_kit(p, h, b, *([d] if d else [])); finish(p, p.n, length); p.build(loc, rz, skin(p, p.tone, .30, p.old)); return p


def kurti(p, col, rough=.75): return p.add("outfit", "female_casualsuit01", dye_mat(p.name + "kt", "outfit_female_casualsuit01_solid.jpg", col, rough, .4), keep=lambda lo, up, n: up > p.J["spine02____head"][1])


def backdrop(a="#8a7a66", b="#4d4136"):
    m = M("bd", a, .95); m.color(m.mix(m.noise(m.coord("Object"), .9, 6, .6), b, a)); box("bd", m.done(0), (0, 1.5, 1.5), (9, .1, 6), 0); box("bf", M("bf", "#5a4a3c", .7).done(0), (0, 0, -.05), (9, 6, .1), 0)


def studio(k=1.0, warm="#ffe9d2", z=1.6):
    light("AREA", (-1.7, -2.3, z + .9), 120 * k, warm, 1.1, (0, 0, z - .2), 1.1); light("AREA", (2.2, -1.8, z + .2), 42 * k, "#ffdcbc", 1.4, (0, 0, z - .2), 1.4); light("AREA", (1.6, 1.2, z + 1.0), 60 * k, "#fff2e2", .8, (0, 0, z), .8)


def start(col="#6f6a66", k=.35): BURN["v"] = 0; reset(); world(col, k)


def mg_mats(): return [M("mga", "#f59a16", .8, **{"Subsurface Weight": .15}).done(0), M("mgb", "#e2571a", .8).done(0)]


def marigolds(mg, x0, x1, y, z, n, drop, step=.052):
    for i in range(n):
        x = x0 + (x1 - x0) * i / (n - 1)
        for j in range(int(drop / step)): ball("mg", mg[(i + j // 4) % 2], (x + .01 * math.sin(j * 1.7 + i), y, z - j * step), .03, (1, 1, .85), 16)


def eyes(p): return (p.spot("eye.L", "head") + p.spot("eye.R", "head")) / 2
def more(p, *o): p.extra_objs = getattr(p, "extra_objs", []) + list(o)


# ------------------------------------------------------------------ prints
def family():
    """At the sea, late afternoon."""
    start("#ffd9b0", .75)
    sky = M("sky", "#000000", 1); x = sky.n.new("ShaderNodeSeparateXYZ"); sky.l.new(sky.n.new("ShaderNodeTexCoord").outputs["Generated"], x.inputs[0])
    sky.l.new(sky.ramp(x.outputs[2], [(0, "#ffc98a"), (.7, "#7fb0d8")]), sky.b.inputs["Emission Color"]); sky.b.inputs["Emission Strength"].default_value = 1.15; box("sk", sky.done(0), (0, 40, 12), (90, .1, 26), 0)
    sea = M("sea", "#2f7f92", .12, **{"Specular IOR Level": .6}); sea.bump(sea.noise(sea.coord("Object", (.5, 2.2, 1)), 2.2, 6), .5, .12); box("sea", sea.done(0), (0, 23, -.06), (90, 34, .1), 0)
    sand = M("sand", "#d9b98a", .95); v = sand.coord("Object"); sand.color(sand.mix(sand.noise(v, 3, 6), "#dcbd90", "#b8935f")); sand.bump(sand.noise(v, 12, 7), .6, .03); box("sa", sand.done(0), (0, 0, -.05), (40, 12.4, .1), 0)
    sheet("fo", M("foam", "#ffffff", .8).done(0), (-20, 6.1, .012), (40, 0, 0), (0, .5, 0), 200, 2, lambda u, v: (0, .35 * noise.noise(Vector((u * 34, v, 0))), 0))
    d = look(him(), "short02"); arms_down(d); d.turn("head", y=6, z=-3); shirt(d, "#4f86b8"); beard(d, style="moustache", length=.008, n=5000); dressed(d, (-.27, 0, 0), 6)
    m = look(her(), "long01"); arms_down(m); m.turn("head", y=-6, z=4); saree(m, "#c2264d", "#8f1236"); jewels(m); dressed(m, (.27, .02, 0), -6, .06)
    s = someone("son", 1, "child", height=.42, hair="short04"); arms_down(s); s.turn("head", y=5); kurti(s, "#2b4f9a"); dressed(s, (-.17, -.42, 0), 4)
    g = someone("dau", 0, "child", height=.33, hair="ponytail01"); arms_down(g); g.turn("head", y=-5, z=5); kurti(g, "#2f9a7a"); dressed(g, (.2, -.44, 0), -4)
    light("AREA", (-3.4, -3.4, 3.4), 420, "#ffdcb0", 1.6, (0, 0, 1.2), 1.6); light("AREA", (2.6, 2.2, 2.4), 260, "#ffb878", 1.0, (0, 0, 1.4), 1.0)
    camera((0, -2.75, 1.42), (0, 0, 1.24), 37, (0, -.15, 1.4), 3.2); return 1240, 880, .1


def garland(p):
    """A flower garland round the neck, down to the waist."""
    mg = [M(p.name + "ga", "#f7a81c", .8, **{"Subsurface Weight": .15}).done(0), M(p.name + "gb", "#f3ead6", .8, **{"Subsurface Weight": .2}).done(0), M(p.name + "gc", "#b81f2e", .8).done(0)]
    from mathutils.bvhtree import BVHTree
    Q = p.skin(p.v[:13380], p.W[:13380]); Q[:, 1] -= Q[:, 1].min(); t = BVHTree.FromPolygons([tuple(x) for x in Q], torso_faces(p)); c = unB(p.spot("neck01", "neck01")); n = 62
    for i in range(n):
        a = (i / (n - 1) - .5) * 2; x = c[0] + 1.05 * math.sin(a * math.pi / 2) * (1 - .25 * (1 - abs(a)) ** 2); y = c[1] + .42 - 4.6 * (1 - abs(a) ** 2.2); h = t.ray_cast(Vector((x, y, 9)), Vector((0, 0, -1)), 14); z = h[0][2] if h[0] is not None else c[2]
        bead(p, B(np.array([x, y, z + .75])), .025, mg[0 if i % 7 < 4 else (2 if i % 7 == 5 else 1)], (1, .9, .8))


def turban(p, col):
    """A wound safa: rolls of cloth round the crown."""
    m = cloth_mat(p.name + "tu", col, "#c23a4a", "silk"); g = M(p.name + "tg", "#e0ab45", .2, 1.0).done(0); c = eyes(p) + np.array([0, .085, .075])
    for i in range(9):
        q = i / 8; o = add(bpy.ops.mesh.primitive_torus_add, "tb", m, tuple(c + np.array([0, 0, .098 * q])), (.16 * (1 if i % 2 else -1), .13 * math.cos(i * 2.1), 0), (1, 1.16, 1.15), major_radius=(.094 + .012 * math.sin(q * 3.1)) * (1 - .55 * q ** 2.4), minor_radius=.024, major_segments=64, minor_segments=16); more(p, o)
    bead(p, c + np.array([0, .02, .10]), .055, m, (1, 1.1, .8)); bead(p, c + np.array([0, -.135, .045]), .014, g, (1, .4, 1.3))


def wedding():
    start("#5a3a2a", .4); sheet("dr", M("dr", "#a3182c", .6, **{"Sheen Weight": .6}).done(0), (-2.4, 1.1, 3.4), (4.8, 0, 0), (0, 0, -3.6), 300, 20, lambda u, v: (0, .09 * math.sin(u * 95 + math.sin(u * 13)), 0)); box("bf", M("bf", "#7a2a22", .9).done(0), (0, 0, -.05), (9, 6, .1), 0)
    mg = mg_mats(); marigolds(mg, -1.3, 1.3, .9, 2.35, 13, .75); [ball("mg", mg[i % 2], (-1.3 + 2.6 * i / 26, .86, 2.36 - .1 * abs(math.sin(i / 26 * math.pi * 3))), .036, (1, 1, .85), 16) for i in range(27)]
    h = look(him(), "short01"); legs(h); arms_down(h); h.turn("head", y=6, z=-3); kurta(h, "#efe0bd", "#e4d0a2"); garland(h); beard(h, style="moustache", length=.008, n=5000); turban(h, "#b01f35"); dressed(h, (-.22, 0, 0), 8)
    w = look(her(), "long01"); legs(w, .05); arms_down(w); w.turn("head", y=-6, z=3, x=3); saree(w, "#b5132f", "#7d0c22"); jewels(w); garland(w); dressed(w, (.23, -.02, 0), -8, .06)
    studio(.95); camera((0, -2.75, 1.5), (0, 0, 1.53), 17.5, (0, 0, 1.5), 3.5); return 760, 1060, 0


def cake(c, s=1.0):
    x, y, z = c; ic = M("ice", "#fff3e6", .5, **{"Subsurface Weight": .25}).done(0); ck = M("ckr", "#d8324a", .3).done(0)
    cyl("ck", ic, (x, y, z + .05 * s), .13 * s, .1 * s, bevel=.015); cyl("ck2", M("cho", "#5a2f1c", .4).done(0), (x, y, z + .102 * s), .131 * s, .012 * s, bevel=.005)
    for i in range(16): a = i * math.pi / 8; ball("cr", ic, (x + .112 * s * math.cos(a), y + .112 * s * math.sin(a), z + .115 * s), .017 * s, (1, 1, .9), 16); ball("cb", ck, (x + .131 * s * math.cos(a), y + .131 * s * math.sin(a), z + .012 * s), .012 * s, seg=16)
    for i in range(6):
        a = i * math.pi / 3 + .2; q = (x + .06 * s * math.cos(a), y + .06 * s * math.sin(a)); cyl("cn", M("cn%d" % i, ("#4a90c9", "#e0a42a", "#d8324a")[i % 3], .5).done(0), (*q, z + .145 * s), .0045 * s, .075 * s, bevel=0); ball("fl", emit("cfl", "#ffb850", 60), (*q, z + .195 * s), .0065 * s, (1, 1, 1.9), 16)


def partyhat(p, col="#d8324a"):
    e = eyes(p); o = add(bpy.ops.mesh.primitive_cone_add, "hat", M(p.name + "ht", col, .4, **{"Coat Weight": .4}).done(0), tuple(e + np.array([0, .075, .205])), (.1, 0, 0), radius1=.062, radius2=.003, depth=.15, vertices=64); more(p, o); bead(p, e + np.array([0, .082, .285]), .014, M(p.name + "hp", "#f2c04a", .3, .6).done(0))


def birthday():
    start("#6a5a4c", .45); backdrop("#b9a583", "#8a765a")
    for x, y, z, r, c in ((-.62, .9, 1.62, .16, "#d9a441"), (-.38, 1.0, 1.86, .16, "#d8324a"), (.55, .95, 1.75, .17, "#4a90c9"), (.8, .9, 1.45, .15, "#efe6d6"), (.02, 1.1, 1.95, .16, "#3fa06a")): ball("bal", M("bal" + c, c, .2, **{"Coat Weight": .7}).done(0), (x, y, z), r, (1, 1, 1.18))
    b = someone("boy", 1, "child", height=.36, hair="short02"); arms_down(b); b.turn("head", x=8); kurti(b, "#c9302f"); partyhat(b, "#3f7fc0"); dressed(b, (0, 0, 0), 0)
    box("tb", wood("bt", "#7a4a28", "#4a2a16"), (0, -.45, .74), (1.6, .6, .05), .01); cake((0, -.42, .765)); studio(.7, z=1.1); light("POINT", (0, -.42, 1.02), 3, "#ffb060", .03)
    camera((0, -2.1, 1.26), (0, 0, 1.09), 27, (0, -.1, 1.1), 3.0); return 760, 760, 0


GREY = ("#8d8780", "#d9d5cc")
def elders():
    start("#6a6058", .4); backdrop("#8f8474", "#554a40")
    h = someone("gpa", 1, "old", hair="short04", dye=GREY, extra={"nose/nose-scale-vert-incr": .4}); arms_down(h); h.turn("head", y=5, z=-2); kurta(h, "#ece5d6", "#dcd2bd"); beard(h, "#c9c4ba", "moustache", .009, 5000); dressed(h, (-.2, 0, 0), 9)
    w = someone("gma", 0, "old", hair="rehmanpolanski_hair_bun_brown", dye=GREY); arms_down(w); w.turn("head", y=-5, z=3); saree(w, "#7a4a8a", "#5a2f6a", blouse="#5a2f6a"); jewels(w); dressed(w, (.2, -.02, 0), -9)
    studio(.9); camera((0, -2.6, 1.5), (0, 0, 1.42), 22, (0, 0, 1.5), 3.5); return 760, 760, 0


def old():
    """The grandparents, young (printed in black and white)."""
    start("#6a6a6a", .4); backdrop("#a0a0a0", "#5a5a5a")
    h = someone("yg", 1, hair="short01", extra={"nose/nose-scale-vert-incr": .4}, smile=.45); arms_down(h); suit(h); beard(h, "#15100d", "moustache", .007, 5000); dressed(h, (-.19, 0, 0), 9)
    w = someone("yw", 0, hair="rehmanpolanski_hair_bun_brown", smile=.6); arms_down(w); w.turn("head", y=-4); saree(w, "#8a8a8a", "#6a6a6a", "#dddddd", blouse="#555555"); jewels(w); dressed(w, (.19, -.02, 0), -9)
    studio(.9); camera((0, -2.6, 1.5), (0, 0, 1.42), 22, (0, 0, 1.5), 3.5); return 760, 760, 0


def siblings():
    start("#5f6a5a", .5); backdrop("#7f9a78", "#4f6a50")
    s = someone("sb", 1, "child", height=.36, hair="short04"); arms_down(s); s.turn("head", y=-7, z=5); kurti(s, "#2f6fa8"); dressed(s, (-.13, .05, 0), -8)
    d = someone("sd", 0, "child", height=.3, hair="ponytail01"); arms_down(d); d.turn("head", y=7, z=-6); kurti(d, "#1f7a5c"); dressed(d, (.14, -.05, 0), 8)
    studio(.7, z=1.1); camera((0, -2.0, 1.1), (0, 0, 1.0), 24, (0, 0, 1.05), 3.0); return 760, 760, 0


def hills():
    """A family trip, seen from behind."""
    start("#a9c4e0", 1.0)
    for k, (y, z, a, c, c2) in enumerate(((60, -6, 17, "#8fa8c4", "#e8eef6"), (38, -5, 9.5, "#6d8c9a", "#4f6f6a"), (20, -4, 4.4, "#4f7a55", "#2f5a35"))):
        m = M("hl%d" % k, c, .95); m.color(m.mix(m.noise(m.coord("Object"), .35, 8), c, c2))
        sheet("hl", m.done(0), (-50, y, z), (100, 0, 0), (0, -14, -3), 260, 40, lambda u, v, k=k, a=a: (0, 0, (1 - v) ** 1.6 * a * (.55 + .8 * noise.noise(Vector((u * (5 + 3 * k) + k * 9, k, 0))) + .3 * noise.noise(Vector((u * 21, k + v, 0))) + .1 * noise.noise(Vector((u * 60, k + v * 4, 0))))))
    gr = M("gr", "#5f8a45", .95); gr.color(gr.mix(gr.noise(gr.coord("Object"), 5, 7), "#6d9a4c", "#3f6a30")); gr.bump(gr.noise(gr.coord("Object"), 50, 5), .9, .03); box("gr", gr.done(0), (0, 2, -.05), (40, 7, .1), 0)
    for i, (n, ml, age, x, c, h, hr) in enumerate((("a", 1, "young", -.42, "#3f6fa0", .5, "short02"), ("b", 0, "young", .1, "#c23a55", .5, "long01"), ("c", 1, "child", .5, "#1f7a4a", .36, "short04"))):
        p = someone("h" + n, ml, age, height=h, hair=hr); legs(p); arms_down(p, out=.3)
        if i == 0: shirt(p, c)
        else:  # dark trousers: light clothes read as bare skin in firelight
            kurti(p, c); p.add("outfit", "female_casualsuit01", dye_mat(p.name + "tr", "outfit_female_casualsuit01_solid.jpg", "#1d2333", .8), keep=lambda lo, up, n, p=p: up <= p.J["spine02____head"][1])
        dressed(p, (x, 0, 0), 180 + (i - 1) * 7)
    light("SUN", (0, 0, 9), 3.2, "#fff0d6", .03).rotation_euler = (.8, .5, 0); camera((0, -4.2, 1.7), (0, 0, 1.15), 34, (0, 0, 1.2), 5.6); return 1000, 740, 0


# ------------------------------------------------------------------ tonight
def friends(k=0):
    """The rooftop selfie: he holds the phone. k: 0 posing, 1 the next moment. The sky stays clear for the fireworks."""
    start("#2a2f66", .5)
    h = look(him("hm"), "short02", n=26000); legs(h); arms_down(h, "L"); h.reach("R", (-.22, 1.36, .62), (-1, -.6, 0)); h.turn("head", y=2 + 5 * k, z=4 - 3 * k, x=-2 * k); kurta(h, "#1d3a78", "#16305f"); beard(h, style="short", length=.0035, n=9000); dressed(h, (-.20, .02, 0), 0)
    w = look(her("hr"), "long01", n=26000); legs(w); arms_down(w); w.turn("head", y=-5, z=8 + 3 * k, x=1); saree(w, "#a8133c", "#7d0c2c"); jewels(w); dressed(w, (.17 - .012 * k, .02, .06), -6, .06)
    a = someone("fa", 1, hair="short04", height=.49, tone="#c9996f", weight=.6, extra={"head/head-round": .5}, n=20000); arms_down(a); a.turn("head", y=12, z=6 + 5 * k); shirt(a, "#d9951f"); beard(a, style="full", length=.007, n=14000); dressed(a, (-.47, .46, .03), 12)
    b = someone("fb", 0, hair="ponytail01", tone="#e6bf98", brow="eyebrow004", extra={"head/head-round": .4}, n=20000); arms_down(b); b.turn("head", y=-10, z=-6 - 4 * k); kurti(b, "#1f8a74"); jewels(b, neck=False); dressed(b, (.44, .44, .07), -12, .05)
    light("AREA", (-.3, -1.5, 2.1), 34, "#ffd9ae", .5, (0, 0, 1.5), .5); light("AREA", (1.7, .6, 2.3), 62, "#ff8f5a", .6, (0, .1, 1.5), .6); light("AREA", (-1.8, .8, 2.2), 62, "#7f8cff", .6, (0, .1, 1.5), .6); light("AREA", (.4, 1.6, 2.6), 60, "#ff9ad0", .7, (0, .1, 1.6), .7)
    camera((-.06, -1.05, 1.68), (-.01, .1, 1.52), 47, (-.05, 0, 1.6), 5.6); return 760, 1064, .35


CH = [("#5a4a8a", 1, "short02", "LR"), ("#a82a55", 0, "long01", "LR"), ("#3f6f96", 1, "short02", "R"), ("#b8902f", 0, "ponytail01", "LR"), ("#3a8068", 1, "short01", "LR")]
def cheer(i):
    """One of the crowd, from behind, against the lit sky (cut out)."""
    start("#141a3a", .7); c, ml, hair, up = CH[i]; p = someone("c%d" % i, ml, hair=hair, height=.5 + .02 * (i % 2)); legs(p); arms_down(p)
    for sd in up:
        x = 1 if sd == "L" else -1; r = sd == "R"; p.reach(sd, (x * (.34 + .05 * (i % 3)), 2.02 + .05 * ((i * 2 + r) % 3), .06), (x, -.2, .2), hand=(x * .15, 1, 0), palm=(0, 0, 1)); p.curl(sd, .95 if (i + r) % 3 == 0 else .12)
    if i == 2:  # filming it
        p.reach("R", (-.16, 1.86, .30), (-1, -.4, .1), hand=(.1, 1, .1), palm=(0, 0, -1)); p.curl("R", .55); q = p.spot("finger3-1.R", "wrist.R")
        more(p, box("ph", M("ph", "#101216", .3).done(0), tuple(q + np.array([.02, .012, .035])), (.078, .009, .16), .004), box("ps", emit("ps", "#8fb4ff", 2.2), tuple(q + np.array([.02, .018, .035])), (.07, .002, .15), 0))
    if ml: shirt(p, c)
    else: p.add("outfit", "female_casualsuit01", dye_mat(p.name + "o", "outfit_female_casualsuit01_solid.jpg", c))
    p.turn("head", x=-14, y=(-8, 6, 0, -5, 9)[i]); dressed(p, (0, 0, 0), 180, .03 if ml else .06)
    light("AREA", (-1.5, 2.2, 2.9), 420, "#ffb066", .7, (0, 0, 1.6), .7); light("AREA", (1.7, 1.9, 2.7), 420, "#ff7ab0" if i % 2 else "#7fa8ff", .7, (0, 0, 1.6), .7); light("AREA", (0, -2.6, 2.2), 26, "#7a88e8", 1.5, (0, 0, 1.5), 1.5)
    camera((0, -3.6, 1.5), (0, 0, 1.68), 18); return 760, 1000, .6


SHOTS = {"beach": family, "wedding": wedding, "swing": birthday, "elders": elders, "old": old, "birthday": siblings, "hills": hills, "friends0": lambda: friends(0), "friends1": lambda: friends(1), **{f"cheer{i}": (lambda i=i: cheer(i)) for i in range(5)}}
if __name__ == "__main__":
    import time
    out, sc, sa = sys.argv[1], float(sys.argv[2]), int(sys.argv[3]); os.makedirs(out, exist_ok=True)
    for n in sys.argv[4:]:
        t = time.time(); kit.rnd.seed(7); w, h, ex = SHOTS[n](); a = time.time(); render(f"{out}/{n}.png", sc, sa, w, h, exposure=ex, transparent=n[:3] in ("fri", "che")); print("SHOT %s build %.0fs render %.0fs" % (n, a - t, time.time() - a), flush=True)
