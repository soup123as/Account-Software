"""Small Blender (bpy) helpers for the photo reel's 3D sets: materials with a shared 'burn' control, soft
boxes, cloth, lamps, cameras, render settings. Run with a Python 3.11 that has bpy 5.0.1 (see README.md)."""
import bpy, math, os, random
from mathutils import Vector, noise

D = bpy.data
rnd = random.Random(7)
SHIFT = {"v": (0, 0)}  # moves the picture up the film: home.py uses it to add the part behind the captions
BURN = {"v": 0.0}  # 0 = as new, 1 = after the fire (set before the materials are made)
_m = {}


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _m.clear(); _shared.clear()


def srgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c) + (1,)


class M:
    """A Principled material; the colour goes through a soot mix when BURN is on."""

    def __init__(s, name, col="#808080", rough=0.5, metal=0.0, **kw):
        s.m = D.materials.new(name); s.m.use_nodes = True
        s.t = s.m.node_tree; s.n = s.t.nodes; s.l = s.t.links
        s.b = s.n["Principled BSDF"]; s.out = s.n["Material Output"]
        s.b.inputs["Base Color"].default_value = srgb(col)
        s.b.inputs["Roughness"].default_value = rough
        s.b.inputs["Metallic"].default_value = metal
        for k, v in kw.items():
            s.b.inputs[k].default_value = v
        s.col = None

    def node(s, typ, **inp):
        n = s.n.new(typ)
        for k, v in inp.items():
            n.inputs[k].default_value = v
        return n

    def coord(s, kind="Object", scale=(1, 1, 1), rot=(0, 0, 0)):
        c = s.n.new("ShaderNodeTexCoord"); mp = s.n.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = scale; mp.inputs["Rotation"].default_value = rot
        s.l.new(c.outputs[kind], mp.inputs["Vector"])
        return mp.outputs[0]

    def noise(s, vec, scale=5, detail=6, rough=0.55):
        n = s.node("ShaderNodeTexNoise", Scale=scale, Detail=detail, Roughness=rough)
        if vec is not None: s.l.new(vec, n.inputs["Vector"])
        return n.outputs["Fac"] if "Fac" in n.outputs else n.outputs[0]

    def ramp(s, fac, stops):
        r = s.n.new("ShaderNodeValToRGB"); e = r.color_ramp.elements
        while len(e) < len(stops): e.new(0.5)
        for el, (p, c) in zip(e, stops):
            el.position = p; el.color = srgb(c) if isinstance(c, str) else c
        s.l.new(fac, r.inputs[0])
        return r.outputs[0]

    def mix(s, fac, a, b, mode="MIX"):
        m = s.n.new("ShaderNodeMix"); m.data_type = "RGBA"; m.blend_type = mode
        for sock, v in ((m.inputs[0], fac), (m.inputs[6], a), (m.inputs[7], b)):
            if hasattr(v, "links"): s.l.new(v, sock)
            elif isinstance(v, str): sock.default_value = srgb(v)
            else: sock.default_value = v
        return m.outputs[2]

    def color(s, sock):
        s.col = sock; s.l.new(sock, s.b.inputs["Base Color"]); return s

    def bump(s, h, strength=0.2, dist=0.01):
        b = s.node("ShaderNodeBump", Strength=strength, Distance=dist)
        s.l.new(h, b.inputs["Height"]); s.l.new(b.outputs[0], s.b.inputs["Normal"]); return s

    def rough(s, sock):
        s.l.new(sock, s.b.inputs["Roughness"]); return s

    def done(s, burn=1.0):
        k = BURN["v"] * burn
        if k > 0:
            v = s.n.new("ShaderNodeNewGeometry").outputs["Position"]
            f = s.ramp(s.noise(v, 2.2, 8, 0.62), [(max(0, 0.62 - 0.55 * k), "#000000"), (min(1, 0.86 - 0.5 * k), "#ffffff")])
            base = s.col if s.col is not None else tuple(s.b.inputs["Base Color"].default_value)
            soot = s.ramp(s.noise(v, 30, 6), [(0.3, "#050505"), (0.75, "#1c1a18")])
            c = s.mix(f, base, soot)
            for l in list(s.b.inputs["Base Color"].links): s.l.remove(l)
            s.l.new(c, s.b.inputs["Base Color"])
            s.b.inputs["Roughness"].default_value = max(0.75, s.b.inputs["Roughness"].default_value)
            for l in list(s.b.inputs["Roughness"].links): s.l.remove(l)
        return s.m


def emit(name, col, strength):
    k = "e" + name
    if k not in _m:
        m = D.materials.new(name); m.use_nodes = True
        b = m.node_tree.nodes["Principled BSDF"]
        b.inputs["Base Color"].default_value = (0, 0, 0, 1)
        b.inputs["Emission Color"].default_value = srgb(col); b.inputs["Emission Strength"].default_value = strength
        _m[k] = m
    return _m[k]


def wood(name, a="#6b4326", b="#3a2212", scale=(1, 12, 12), rough=0.35, coat=0.25):
    m = M(name, a, rough, **{"Coat Weight": coat, "Coat Roughness": 0.2})
    v = m.coord("Object", scale)
    n = m.noise(v, 3.2, 9, 0.62)
    m.color(m.ramp(n, [(0.3, b), (0.52, a), (0.72, b)])); m.bump(n, 0.08, 0.004)
    return m.done()


def fabric(name, col, col2=None, rough=0.9, scale=420, sheen=0.35):
    m = M(name, col, rough, **{"Sheen Weight": sheen, "Sheen Roughness": 0.4})
    v = m.coord("Object")
    n = m.noise(v, scale, 2)
    m.color(m.mix(m.noise(v, 6, 5), col, col2 or col)); m.bump(n, 0.35, 0.003)
    return m.done()


def image_mat(name, path, rough=0.4, alpha=False, burn=1.0, coat=0.0, translucent=0.0):
    m = M(name, "#808080", rough, **{"Coat Weight": coat, "Coat Roughness": 0.03})
    t = m.n.new("ShaderNodeTexImage"); t.image = D.images.load(path, check_existing=True)
    m.color(t.outputs[0])
    if alpha: m.l.new(t.outputs[1], m.b.inputs["Alpha"])
    mat = m.done(burn)
    return mat


def add(mesh_op, name, mat, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), smooth=True, **kw):
    mesh_op(location=loc, rotation=rot, **kw)
    o = bpy.context.object; o.name = name; o.scale = scale
    if mat: o.data.materials.append(mat)
    if smooth: bpy.ops.object.shade_smooth()
    return o


def box(name, mat, c, s, bevel=0.01, seg=4, rot=(0, 0, 0)):
    """Centre c, full size s, bevelled."""
    if not bevel:
        x, y, z = (q / 2 for q in s)
        me = D.meshes.new(name); me.from_pydata([(a * x, b * y, d * z) for a in (-1, 1) for b in (-1, 1) for d in (-1, 1)], [], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])
        if mat: me.materials.append(mat)
        o = D.objects.new(name, me); bpy.context.collection.objects.link(o); o.location = c; o.rotation_euler = rot
        return o
    o = add(bpy.ops.mesh.primitive_cube_add, name, mat, c, rot, size=1)
    o.scale = s
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        m = o.modifiers.new("b", "BEVEL"); m.width = min(bevel, min(s) * 0.49); m.segments = seg; m.limit_method = "NONE"
        o.modifiers.new("w", "WEIGHTED_NORMAL")
    return o


def cushion(name, mat, c, s, puff=0.25, rot=(0, 0, 0)):
    """A soft cushion: a subdivided box, inflated and wrinkled."""
    bpy.ops.mesh.primitive_cube_add(size=2, location=c, rotation=rot); o = bpy.context.object; o.name = name
    o.data.materials.append(mat)
    m = o.modifiers.new("s", "SUBSURF"); m.subdivision_type = "SIMPLE"; m.levels = m.render_levels = 5
    bpy.ops.object.modifier_apply(modifier="s")
    seed = rnd.random() * 50
    for v in o.data.vertices:
        x, y, z = v.co
        e = 7
        r = (abs(x) ** e + abs(y) ** e + abs(z) ** e) ** (1 / e)
        k = 1 / r
        f = 1 + puff * (1 - min(1, x * x)) * (1 - min(1, y * y)) * (1 if abs(z) > 0.6 else 0.3)
        w = noise.noise(Vector((x * 1.8 + seed, y * 1.8, z))) * 0.05 + noise.noise(Vector((x * 5 + seed, y * 5, z * 2))) * 0.014
        v.co = Vector((x * k * s[0] / 2, y * k * s[1] / 2, (z * k * f + w) * s[2] / 2))
    bpy.ops.object.shade_smooth()
    return o


def sheet(name, mat, origin, u, v, nu, nv, disp, thick=0.0):
    """A cloth: origin + a*u + b*v (a, b in 0..1, b runs down), moved by disp(a, b) -> Vector."""
    o0, U, V = Vector(origin), Vector(u), Vector(v)
    vs = [tuple(o0 + U * (i / nu) + V * (j / nv) + Vector(disp(i / nu, j / nv))) for j in range(nv + 1) for i in range(nu + 1)]
    fs = [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(nv) for i in range(nu)]
    me = D.meshes.new(name); me.from_pydata(vs, [], fs)
    uv = me.uv_layers.new(name="UVMap")
    for p in me.polygons:
        for li in p.loop_indices:
            k = me.loops[li].vertex_index
            uv.data[li].uv = ((k % (nu + 1)) / nu, 1 - (k // (nu + 1)) / nv)
        p.use_smooth = True
    ob = D.objects.new(name, me); bpy.context.collection.objects.link(ob)
    if mat: me.materials.append(mat)
    if thick:
        m = ob.modifiers.new("t", "SOLIDIFY"); m.thickness = thick
    return ob


def tube(name, mat, pts, r=0.01, cyclic=False):
    cu = D.curves.new(name, "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = r; cu.bevel_resolution = 4
    sp = cu.splines.new("NURBS"); sp.points.add(len(pts) - 1)
    for p, q in zip(sp.points, pts): p.co = (*q, 1)
    sp.use_endpoint_u = not cyclic; sp.use_cyclic_u = cyclic; sp.order_u = 3
    o = D.objects.new(name, cu); bpy.context.collection.objects.link(o)
    if mat: cu.materials.append(mat)
    return o


_shared = {}


def ball(name, mat, c, r, scale=(1, 1, 1), seg=48):
    if seg <= 16:  # small lights and beads by the hundred: one mesh, linked (operators slow down with the scene)
        k = (mat.name, seg)
        if k not in _shared:
            o = add(bpy.ops.mesh.primitive_uv_sphere_add, name, mat, (0, 0, -500), (0, 0, 0), radius=1, segments=seg, ring_count=seg // 2)
            _shared[k] = o.data
        o = D.objects.new(name, _shared[k]); bpy.context.collection.objects.link(o)
        o.location = c; o.scale = tuple(q * r for q in scale)
        return o
    return add(bpy.ops.mesh.primitive_uv_sphere_add, name, mat, c, (0, 0, 0), scale, radius=r, segments=seg, ring_count=seg // 2)


def cyl(name, mat, c, r, h, rot=(0, 0, 0), bevel=0.004, r2=None, seg=64):
    o = add(bpy.ops.mesh.primitive_cone_add, name, mat, c, rot, radius1=r, radius2=r if r2 is None else r2, depth=h, vertices=seg)
    if bevel:
        m = o.modifiers.new("b", "BEVEL"); m.width = bevel; m.segments = 3; m.limit_method = "ANGLE"
        o.modifiers.new("w", "WEIGHTED_NORMAL")
    return o


def light(kind, loc, energy, col="#ffffff", size=0.3, target=None, size_y=None, spread=None, spot=None, blend=0.6):
    l = D.lights.new("l", kind); l.energy = energy; l.color = srgb(col)[:3]
    if kind == "AREA":
        l.size = size
        if size_y: l.shape = "RECTANGLE"; l.size_y = size_y
        if spread: l.spread = math.radians(spread)
    elif kind in ("POINT", "SPOT"): l.shadow_soft_size = size
    if kind == "SPOT": l.spot_size = math.radians(spot or 45); l.spot_blend = blend
    if kind == "SUN": l.angle = size
    o = D.objects.new("l", l); bpy.context.collection.objects.link(o); o.location = loc
    if target is not None: aim(o, target)
    o.visible_camera = False
    return o


def aim(o, target):
    o.rotation_euler = (Vector(target) - Vector(o.location)).to_track_quat("-Z", "Y").to_euler()


def camera(loc, target, hfov=50, focus=None, fstop=4.0, shift=None):
    shift = shift or SHIFT["v"]
    c = D.cameras.new("cam"); o = D.objects.new("cam", c); bpy.context.collection.objects.link(o)
    c.sensor_fit = "HORIZONTAL"; c.angle = math.radians(hfov); o.location = loc; aim(o, target)
    c.shift_x, c.shift_y = shift; c.clip_start = 0.02
    if focus is not None:
        c.dof.use_dof = True; c.dof.aperture_fstop = fstop
        c.dof.focus_distance = (Vector(focus) - Vector(loc)).length if not isinstance(focus, (int, float)) else focus
    bpy.context.scene.camera = o
    return o


def world(col="#05070d", strength=1.0):
    w = D.worlds.new("w"); bpy.context.scene.world = w; w.use_nodes = True
    b = w.node_tree.nodes["Background"]; b.inputs[0].default_value = srgb(col); b.inputs[1].default_value = strength


def render(path, scale=1.0, samples=128, w=1296, h=1800, exposure=0.0, transparent=True, look="AgX - Medium High Contrast"):
    s = bpy.context.scene; r = s.render
    r.engine = "CYCLES"; c = s.cycles; c.device = "CPU"; c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.02
    c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"; c.max_bounces = 8; c.diffuse_bounces = 4; c.glossy_bounces = 4
    c.transmission_bounces = 8; c.transparent_max_bounces = 12; c.sample_clamp_indirect = 6; c.caustics_reflective = c.caustics_refractive = False
    r.resolution_x = int(w * scale); r.resolution_y = int(h * scale); r.resolution_percentage = 100; r.film_transparent = transparent
    r.image_settings.file_format = "PNG"; r.image_settings.color_mode = "RGBA" if transparent else "RGB"; r.use_persistent_data = True
    s.view_settings.view_transform = "AgX"; s.view_settings.look = look; s.view_settings.exposure = exposure
    r.filepath = path
    if os.environ.get("ONLY"):  # x0,y0,x1,y1 from the top left, 0..1: render just this part, the rest stays empty
        x0, y0, x1, y1 = map(float, os.environ["ONLY"].split(",")); r.use_border = True; r.use_crop_to_border = False; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = x0, x1, 1 - y1, 1 - y0
    bpy.ops.render.render(write_still=True)
