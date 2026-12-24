"""The picture of the Christmas post: a flame that is a Christmas tree of fairy lights.

usage: <python with bpy 5.3> scripts/post_christmas_tree.py <out.exr> [width] [height] [samples]
       REGION=x0,y0,x1,y1 (0..1, from the top left) renders only that part, for a close look at a detail
  uv venv -p 3.13 v && uv pip install -p v/bin/python bpy==5.3.1   (Blender as a Python package, 1.1 GB)

Writes scene-linear light (EXR). scripts/post_christmas_grade.py turns it into the picture: glow, tone curve, PNG.

One metre is one unit. The tree is 2 m tall. Everything that glows is a bulb or the star: the "fire" is only lights.
"""
import math, os, random, sys
import bpy
from mathutils import Vector

OUT = sys.argv[1]
W, H, SPP = (int(a) for a in (sys.argv[2:5] + ["432", "540", "48"][len(sys.argv) - 2:]))
R = random.Random(24)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
col = sc.collection


def link(name, data):
    o = bpy.data.objects.new(name, data)
    col.objects.link(o)
    return o


# ---------- materials
def mat(name, base=(0, 0, 0), rough=0.5, metal=0.0, coat=0.0, emit=None, power=0.0, sheen=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*base, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Sheen Weight"].default_value = sheen
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = power
    return m


def bulb_glass():
    """A lit bulb: an edge in the bulb's own colour (the object's colour), a hotter middle (its "hot" property)."""
    m = bpy.data.materials.new("bulb")
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    n.clear()
    out, em = n.new("ShaderNodeOutputMaterial"), n.new("ShaderNodeEmission")
    info, lw = n.new("ShaderNodeObjectInfo"), n.new("ShaderNodeLayerWeight")
    lw.inputs["Blend"].default_value = 0.42
    core = n.new("ShaderNodeMapRange")
    core.interpolation_type = "SMOOTHSTEP"
    core.inputs["From Min"].default_value, core.inputs["From Max"].default_value = 0.75, 0.05
    l.new(lw.outputs["Facing"], core.inputs["Value"])
    hot = n.new("ShaderNodeAttribute")
    hot.attribute_type, hot.attribute_name = "OBJECT", "hot"
    mix = n.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    l.new(core.outputs["Result"], mix.inputs["Factor"])
    l.new(info.outputs["Color"], mix.inputs[6])
    l.new(hot.outputs["Color"], mix.inputs[7])
    amp = n.new("ShaderNodeMapRange")
    amp.inputs["To Min"].default_value, amp.inputs["To Max"].default_value = 0.9, 3.4
    l.new(core.outputs["Result"], amp.inputs["Value"])
    # the object's alpha is the bulb's brightness
    mul = n.new("ShaderNodeMath")
    mul.operation = "MULTIPLY"
    l.new(amp.outputs["Result"], mul.inputs[0])
    l.new(info.outputs["Alpha"], mul.inputs[1])
    l.new(mix.outputs[2], em.inputs["Color"])
    l.new(mul.outputs["Value"], em.inputs["Strength"])
    l.new(em.outputs["Emission"], out.inputs["Surface"])
    return m


WIRE = mat("wire", (0.012, 0.045, 0.016), 0.38)
GLASS = bulb_glass()


# ---------- the flame, as curves of height (0 foot, 1 tip)
def curve(pts):
    """Monotone cubic through the points: no overshoot, no corners."""
    xs, ys = zip(*pts)
    d = [(ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]) for i in range(len(xs) - 1)]
    m = [d[0]] + [0 if d[i - 1] * d[i] <= 0 else 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]) for i in range(1, len(d))] + [d[-1]]

    def f(x):
        x = min(max(x, xs[0]), xs[-1])
        i = next(k for k in range(len(d)) if x <= xs[k + 1])
        h = xs[i + 1] - xs[i]
        t = (x - xs[i]) / h
        return ((1 + 2 * t) * (1 - t) ** 2 * ys[i] + t * (1 - t) ** 2 * h * m[i]
                + t * t * (3 - 2 * t) * ys[i + 1] + t * t * (t - 1) * h * m[i + 1])
    return f


class Tongue:
    """One lick of the flame: a bent, flattened cone that a string of lights is wound round."""

    def __init__(self, z0, z1, axis, width, turns, depth=0.82, y=0.0, scallop=7):
        self.z0, self.z1, self.axis, self.width, self.turns = z0, z1, curve(axis), curve(width), turns
        self.depth, self.y, self.scallop = depth, y, scallop

    def at(self, h, a, k=1.0):
        w = self.width(h) * k
        return Vector((self.axis(h) + w * math.cos(a), self.y + self.depth * w * math.sin(a), self.z0 + (self.z1 - self.z0) * h))

    def riser(self, a0, k=0.99, foot=0.03, top=0.96, swirl=0.7, phase=0.0):
        """A string from the foot to the tip, following the flame's own line."""
        n, pts = 900, []
        for i in range(n + 1):
            h = foot + (top - foot) * i / n
            p = self.at(h, a0 + swirl * h + 0.05 * math.sin(9 * h + phase), k)
            p.x += 0.012 * math.sin(14 * h + phase) * min(1.0, self.width(h) / 0.2)
            pts.append(p)
        return pts

    def string(self, k=1.0, start=0.0, top=0.985, turns=None, sag=0.022):
        n, turns = 2600, turns or self.turns
        ph = start * 2 * math.pi
        pts, h = [], 0.0
        for i in range(n + 1):
            u = i / n
            # the loops sit closer together towards the tip, where the flame is thin
            h = top * (1 - (1 - u) ** 1.18)
            a = ph + 2 * math.pi * turns * u
            p = self.at(h, a, k)
            fade = min(1.0, self.width(h) / 0.22)
            p.z -= sag * fade * abs(math.sin(self.scallop * a / 2))
            p.x += 0.010 * fade * math.sin(3.1 * a + ph)
            p.z += 0.012 * fade * math.sin(1.7 * a + 2 * ph)
            pts.append(p)
        return pts


MAIN = Tongue(0.05, 2.0,
              axis=[(0, 0.0), (0.2, -0.02), (0.38, -0.075), (0.54, -0.105), (0.68, -0.055), (0.80, 0.05), (0.90, 0.155), (1, 0.215)],
              width=[(0, 0.40), (0.08, 0.51), (0.18, 0.565), (0.30, 0.535), (0.42, 0.435), (0.54, 0.315), (0.66, 0.215),
                     (0.78, 0.138), (0.88, 0.078), (0.95, 0.038), (1, 0.004)], turns=16)
RIGHT = Tongue(0.36, 1.40,
               axis=[(0, 0.22), (0.25, 0.31), (0.45, 0.385), (0.65, 0.435), (0.80, 0.47), (0.92, 0.525), (1, 0.575)],
               width=[(0, 0.26), (0.2, 0.245), (0.42, 0.185), (0.62, 0.115), (0.80, 0.058), (0.92, 0.026), (1, 0.004)], turns=10, scallop=5)
LEFT = Tongue(0.32, 1.13,
              axis=[(0, -0.27), (0.25, -0.40), (0.48, -0.495), (0.68, -0.535), (0.86, -0.515), (1, -0.465)],
              width=[(0, 0.21), (0.25, 0.185), (0.48, 0.13), (0.68, 0.078), (0.86, 0.034), (1, 0.004)], turns=8, scallop=5)


def ramp(t):
    """Bulb colours, core to tip: warm white, amber, orange, red (scene-linear)."""
    stops = [(-0.3, (1.0, 0.78, 0.44)), (0.0, (1.0, 0.64, 0.22)), (0.28, (1.0, 0.46, 0.085)), (0.55, (1.0, 0.215, 0.018)), (0.8, (1.0, 0.085, 0.008)), (1.0, (0.85, 0.028, 0.005))]
    t = max(t, stops[0][0])
    for (a, ca), (b, cb) in zip(stops, stops[1:]):
        if t <= b:
            k = max(0.0, (t - a) / (b - a))
            return [ca[i] + (cb[i] - ca[i]) * k for i in range(3)]
    return list(stops[-1][1])


# ---------- the bulb: a small glass drop in a dark socket
def bulb_mesh(r=0.0105, length=0.030):
    prof = [(0.0, 0.30), (0.10, 0.62), (0.30, 0.95), (0.48, 1.0), (0.68, 0.86), (0.85, 0.55), (0.96, 0.22), (1.0, 0.0)]
    seg, v, f, mi = 14, [], [], []
    for t, k in prof[:-1]:
        for s in range(seg):
            a = 2 * math.pi * s / seg
            v.append((r * k * math.cos(a), r * k * math.sin(a), t * length))
    v.append((0, 0, length))
    n = len(prof) - 1
    for i in range(n - 1):
        for s in range(seg):
            f.append((i * seg + s, i * seg + (s + 1) % seg, (i + 1) * seg + (s + 1) % seg, (i + 1) * seg + s))
            mi.append(0)
    for s in range(seg):
        f.append(((n - 1) * seg + s, (n - 1) * seg + (s + 1) % seg, len(v) - 1))
        mi.append(0)
    b0 = len(v)
    for z, k in ((-0.017, 0.62), (0.002, 0.70)):
        for s in range(seg):
            a = 2 * math.pi * s / seg
            v.append((r * k * math.cos(a), r * k * math.sin(a), z))
    for s in range(seg):
        f.append((b0 + s, b0 + (s + 1) % seg, b0 + seg + (s + 1) % seg, b0 + seg + s))
        mi.append(1)
    f.append(tuple(b0 + s for s in reversed(range(seg))))
    mi.append(1)
    me = bpy.data.meshes.new("bulb")
    me.from_pydata(v, [], f)
    me.materials.append(GLASS)
    me.materials.append(WIRE)
    me.polygons.foreach_set("material_index", mi)
    me.polygons.foreach_set("use_smooth", [True] * len(f))
    me.update()
    return me


BULB = bulb_mesh()
count = 0


def hang(pts, tongue, gap, bright=1.0, warm=0.0, big=1.0):
    """A wire along the points with a bulb every `gap` metres."""
    global count
    cu = bpy.data.curves.new("wire", "CURVE")
    cu.dimensions, cu.bevel_depth, cu.bevel_resolution = "3D", 0.0021, 1
    sp = cu.splines.new("POLY")
    step = pts[::2]
    sp.points.add(len(step) - 1)
    for q, p in zip(sp.points, step):
        q.co = (*p, 1)
    cu.materials.append(WIRE)
    link("wire", cu)
    run, nxt = 0.0, gap * 0.5
    for p, q in zip(pts, pts[1:]):
        run += (q - p).length
        if run < nxt:
            continue
        nxt += gap * R.uniform(0.86, 1.14)
        h = (q.z - tongue.z0) / (tongue.z1 - tongue.z0)
        cx, w = tongue.axis(h), max(0.03, tongue.width(h))
        side = min(1.0, abs(q.x - cx) / w)
        # how far from the heart of the fire, which sits low in the middle
        far = math.hypot((q.x + 0.02) / 0.62, max(0.0, q.z - 0.42) / 1.45, max(0.0, 0.42 - q.z) / 1.1)
        t = max(0.0, min(1.0, 1.10 * far ** 1.25 + 0.12 * side ** 3 - warm + R.uniform(-0.06, 0.06)))
        o = link("b", BULB)
        out = Vector((q.x - cx, (q.y - tongue.y) / tongue.depth, 0.0))
        out = out.normalized() if out.length > 1e-4 else Vector((0, -1, 0))
        # bulbs stand up and lean outwards, each a little differently
        d = (out * R.uniform(0.35, 1.0) + Vector((R.uniform(-0.3, 0.3), R.uniform(-0.3, 0.3), R.uniform(0.5, 1.2)))).normalized()
        o.location = q + d * 0.012
        o.rotation_mode = "QUATERNION"
        o.rotation_quaternion = d.to_track_quat("Z", "Y")
        s = big * R.uniform(0.92, 1.1)
        o.scale = (s, s, s)
        o["hot"] = ramp(t - 0.30)
        o.color = (*ramp(t), bright * R.uniform(0.75, 1.2) * (1.25 - 0.35 * far))
        count += 1


hang(MAIN.string(1.0, 0.0), MAIN, 0.062)
hang(MAIN.string(0.97, 0.47, turns=13.4, top=0.93), MAIN, 0.070, bright=0.95)
hang(MAIN.string(0.55, 0.2, top=0.74, turns=11), MAIN, 0.060, bright=1.25, warm=0.18)
hang(MAIN.string(0.26, 0.6, top=0.52, turns=9), MAIN, 0.050, bright=1.45, warm=0.30)
for i in range(18):
    hang(MAIN.riser(2 * math.pi * (i + 0.3) / 18, top=0.97 if i % 3 == 0 else (0.80 if i % 3 == 1 else 0.62), phase=1.7 * i), MAIN, 0.072, bright=0.95)
for i in range(7):
    hang(RIGHT.riser(2 * math.pi * (i + 0.2) / 7, top=0.98 if i % 2 == 0 else 0.84, swirl=0.5, phase=2.1 * i), RIGHT, 0.066)
hang(RIGHT.string(1.0, 0.1), RIGHT, 0.056)
hang(RIGHT.string(0.5, 0.6, top=0.78, turns=6), RIGHT, 0.052, bright=1.1, warm=0.08)
hang(LEFT.string(1.0, 0.7), LEFT, 0.056)
hang(LEFT.string(0.5, 0.2, top=0.78, turns=5), LEFT, 0.052, bright=1.1, warm=0.08)
print("bulbs", count)

# ---------- the star on the tip
tip = MAIN.at(1.0, 0)
star = bpy.data.meshes.new("star")
ro, ri, dp = 0.125, 0.052, 0.034
v = [(0, -dp, 0), (0, dp, 0)]
for i in range(10):
    a = math.pi / 2 + i * math.pi / 5
    r = ro if i % 2 == 0 else ri
    v.append((r * math.cos(a), 0, r * math.sin(a)))
f, mi = [], []
for i in range(10):
    a, b = 2 + i, 2 + (i + 1) % 10
    f += [(0, b, a), (1, a, b)]
    mi += [i % 2, i % 2]
star.from_pydata(v, [], f)
star.materials.append(mat("star light", (0.8, 0.5, 0.1), 0.4, emit=(1.0, 0.53, 0.115), power=2.0))
star.materials.append(mat("star shade", (0.8, 0.5, 0.1), 0.4, emit=(1.0, 0.34, 0.045), power=0.95))
star.polygons.foreach_set("material_index", mi)
star.update()
so = link("star", star)
so.location = tip + Vector((0.012, 0, 0.085))
so.rotation_euler = (0, math.radians(9), math.radians(-6))


# ---------- gifts: a box, two bands, a bow
def box(size, m, bevel=0.006):
    x, y, z = (s / 2 for s in size)
    me = bpy.data.meshes.new("box")
    me.from_pydata([(sx * x, sy * y, sz * z) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)], [],
                   [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])
    me.materials.append(m)
    o = link("box", me)
    b = o.modifiers.new("b", "BEVEL")
    b.width, b.segments = bevel, 3
    for p in me.polygons:
        p.use_smooth = True
    o.modifiers.new("n", "WEIGHTED_NORMAL")
    return o


def ribbon(pts, width, m, up):
    """A flat band along the points. `up` gives the band's flat side at each point."""
    me = bpy.data.meshes.new("ribbon")
    v, f = [], []
    for p, u in zip(pts, up):
        v += [p - u * width / 2, p + u * width / 2]
    for i in range(len(pts) - 1):
        f.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
    me.from_pydata(v, [], f)
    me.materials.append(m)
    o = link("ribbon", me)
    for p in me.polygons:
        p.use_smooth = True
    s = o.modifiers.new("s", "SOLIDIFY")
    s.thickness = 0.0016
    ss = o.modifiers.new("u", "SUBSURF")
    ss.levels = ss.render_levels = 2
    return o


def gift(at, size, turn, paper, band, bow=0.10, bw=0.036):
    root = link("gift", None)
    root.location = (at[0], at[1], at[2])
    root.rotation_euler = (0, 0, math.radians(turn))
    x, y, z = size
    parts = [box((x, y, z), paper)]
    parts[0].location = (0, 0, z / 2)
    lid = box((x + 0.008, y + 0.008, z * 0.26), paper, 0.004)
    lid.location = (0, 0, z - z * 0.13 + 0.003)
    parts.append(lid)
    e = 0.0065
    for sx, sy in ((bw, y + 2 * e), (x + 2 * e, bw)):
        b = box((sx, sy, z + 2 * e), band, 0.0015)
        b.location = (0, 0, z / 2 + 0.002)
        parts.append(b)
    top = z + e + 0.003
    # the bow: two pairs of loops and two tails
    for ang, r, lift in ((28, bow, 0.60), (152, bow, 0.60), (-38, bow * 0.86, 0.42), (218, bow * 0.86, 0.42)):
        a = math.radians(ang)
        d, s = Vector((math.cos(a), math.sin(a), 0)), Vector((-math.sin(a), math.cos(a), 0))
        pts, up = [], []
        for i in range(21):
            t = i / 20
            q = 2 * math.pi * t
            pts.append(d * r * (0.5 - 0.5 * math.cos(q)) * (1.0 + 0.12 * math.sin(q)) + Vector((0, 0, top + 0.008 + lift * r * (0.5 - 0.5 * math.cos(q)) * 0.55 + 0.34 * r * math.sin(q))))
            up.append((s * (1 if s.y < 0 else -1) + Vector((0, 0, 0.62)) + d * 0.10 * math.sin(q)).normalized())
        parts.append(ribbon(pts, bw * (0.92 if r == bow else 0.8), band, up))
    for ang in (-78, 104):
        a = math.radians(ang)
        d, s = Vector((math.cos(a), math.sin(a), 0)), Vector((-math.sin(a), math.cos(a), 0))
        pts = [d * bow * 1.25 * t + Vector((0, 0, top + 0.010 + 0.05 * bow * math.sin(5 * t) + 0.12 * bow * math.sin(math.pi * t))) for t in [i / 10 for i in range(11)]]
        parts.append(ribbon(pts, bw * 0.8, band, [s] * 11))
    k = box((bw * 0.9, bw * 0.75, 0.026), band, 0.009)
    k.location = (0, 0, top + 0.014)
    parts.append(k)
    for p in parts:
        p.parent = root
    return root


RED = mat("red paper", (0.42, 0.010, 0.012), 0.42, coat=0.25)
GREEN = mat("green paper", (0.010, 0.115, 0.040), 0.45, coat=0.25)
KRAFT = mat("kraft paper", (0.36, 0.20, 0.085), 0.72)
CREAM = mat("cream satin", (0.80, 0.58, 0.30), 0.32, sheen=0.4)
GOLD = mat("gold satin", (0.75, 0.42, 0.09), 0.28, metal=0.55)

gift((-0.83, -0.26, 0), (0.42, 0.38, 0.31), 24, RED, CREAM, 0.130, 0.044)
gift((-0.47, -0.70, 0), (0.25, 0.23, 0.17), -17, KRAFT, mat("red satin", (0.50, 0.015, 0.012), 0.3, sheen=0.4), 0.080, 0.027)
gift((0.305, -0.58, 0), (0.37, 0.31, 0.205), -24, GREEN, GOLD, 0.112, 0.037)


# ---------- baubles on the floor
def bauble(x, y, r, m, tilt):
    me = bpy.data.meshes.new("bauble")
    import bmesh
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=24, radius=r)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    me.materials.append(m)
    o = link("bauble", me)
    o.location = (x, y, r)
    cap = bpy.data.meshes.new("cap")
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=24, radius1=r * 0.24, radius2=r * 0.21, depth=r * 0.24)
    bm.to_mesh(cap)
    bm.free()
    cap.materials.append(mat("cap", (0.85, 0.55, 0.18), 0.22, metal=1.0))
    c = link("cap", cap)
    d = Vector(tilt).normalized()
    c.location = Vector((x, y, r)) + d * r * 1.06
    c.rotation_mode = "QUATERNION"
    c.rotation_quaternion = d.to_track_quat("Z", "Y")


bauble(-0.135, -0.88, 0.072, mat("red satin glass", (0.50, 0.006, 0.006), 0.21, metal=0.75), (-0.7, -0.2, 0.75))
bauble(0.02, -1.00, 0.050, mat("gold satin glass", (0.90, 0.52, 0.13), 0.20, metal=1.0), (0.8, -0.3, 0.6))

# ---------- a dark, glossy floor
floor = bpy.data.meshes.new("floor")
floor.from_pydata([(-14, -9, 0), (14, -9, 0), (14, 16, 0), (-14, 16, 0)], [], [(0, 1, 2, 3)])
fm = mat("floor", (0.008, 0.008, 0.009), 0.16)
nt = fm.node_tree
nz, mr = nt.nodes.new("ShaderNodeTexNoise"), nt.nodes.new("ShaderNodeMapRange")
nz.inputs["Scale"].default_value, nz.inputs["Detail"].default_value = 2.2, 5
mr.inputs["From Min"].default_value, mr.inputs["From Max"].default_value = 0.35, 0.68
mr.inputs["To Min"].default_value, mr.inputs["To Max"].default_value = 0.10, 0.24
geo = nt.nodes.new("ShaderNodeNewGeometry")
nt.links.new(geo.outputs["Position"], nz.inputs["Vector"])
nt.links.new(nz.outputs["Fac"] if "Fac" in nz.outputs else nz.outputs[0], mr.inputs["Value"])
nt.links.new(mr.outputs["Result"], nt.nodes["Principled BSDF"].inputs["Roughness"])
floor.materials.append(fm)
link("floor", floor)


# ---------- a soft fill from the front, so the gifts keep their colours
def area(at, to, size, power, color, shine=True):
    d = bpy.data.lights.new("fill", "AREA")
    d.shape, d.size, d.energy, d.color = "DISK", size, power, color
    o = link("fill", d)
    o.location = at
    o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
    # they stand in front of everything, so the floor never mirrors them. Only the left one shows as a highlight on the
    # baubles and the satin: two dots side by side on a ball look like a face
    o.visible_camera, o.visible_glossy = False, shine


area((-2.6, -4.2, 2.6), (0, -0.4, 0.1), 2.2, 30, (1.0, 0.80, 0.58))
area((3.2, -2.6, 1.6), (0.3, -0.5, 0.1), 1.4, 17, (1.0, 0.74, 0.48), shine=False)


def heart(z, power, radius, color):
    d = bpy.data.lights.new("heart", "POINT")
    d.energy, d.shadow_soft_size, d.color = power, radius, color
    o = link("heart", d)
    o.location = (0, 0.05, z)
    o.visible_camera = o.visible_glossy = False


heart(0.40, 10, 0.30, (1.0, 0.52, 0.18))
heart(0.95, 6, 0.22, (1.0, 0.36, 0.09))

# ---------- camera, world, render
cam = bpy.data.cameras.new("cam")
# at the tree one metre is SCALE pixels of a 1080 x 1350 picture; its foot stands at FOOT
SCALE, FOOT, DIST, EYE = 428, (728, 1080), 6.4, 0.80
cam.sensor_fit, cam.sensor_height, cam.lens = "VERTICAL", 36, 36 * DIST * SCALE / 1350
cam.dof.use_dof, cam.dof.focus_distance, cam.dof.aperture_fstop = True, 5.95, 1.6
co = link("cam", cam)
co.location = (-(FOOT[0] - 540) / SCALE, -DIST, EYE)
co.rotation_euler = (math.radians(90), 0, 0)
cam.shift_y = (FOOT[1] - 675 - EYE * SCALE) / 1350
sc.camera = co
wd = bpy.data.worlds.new("w")
wd.use_nodes = True
wd.node_tree.nodes["Background"].inputs[0].default_value = (0, 0, 0, 1)
sc.world = wd

sc.render.engine = "CYCLES"
cy = sc.cycles
cy.device, cy.samples, cy.use_adaptive_sampling, cy.adaptive_threshold = "CPU", SPP, True, 0.015
cy.use_denoising, cy.denoiser = True, "OPENIMAGEDENOISE"
cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces = 5, 2, 4
cy.sample_clamp_indirect, cy.blur_glossy, cy.use_light_tree = 6.0, 0.6, True
cy.caustics_reflective = cy.caustics_refractive = False
sc.render.threads_mode = "AUTO"
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = W, H, 100
if os.environ.get("REGION"):
    x0, y0, x1, y1 = map(float, os.environ["REGION"].split(","))
    sc.render.use_border = sc.render.use_crop_to_border = True
    sc.render.border_min_x, sc.render.border_max_x, sc.render.border_min_y, sc.render.border_max_y = x0, x1, 1 - y1, 1 - y0
sc.render.image_settings.file_format = "OPEN_EXR"
sc.render.image_settings.color_depth = "16"
sc.view_settings.view_transform = "Raw" if "Raw" in {i.identifier for i in sc.view_settings.bl_rna.properties["view_transform"].enum_items} else "Standard"
sc.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print("written", OUT)
