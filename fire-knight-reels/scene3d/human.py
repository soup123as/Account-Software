"""3D people for the sets, built from the CC0 MakeHuman data in the npm package `ara3d-data` (read as plain data, none
of its code runs). HUMAN=<.../ara3d-data/assets>. Data space: y up, facing +z, decimetres. Blender: z up, facing -y, metres.

  p = Person(male=1, age="young", ...); p.pose(...); p.build(loc, rz)
Clothes are fitted to the unposed body and then follow the body's own bone weights, so any pose works."""
import os, json, gzip, struct, math
import numpy as np
import bpy
from mathutils import Matrix, Vector
from mathutils.kdtree import KDTree
from kit import M, D, srgb

A = os.environ.get("HUMAN", "")
_c = {}


def pack(f):
    if f not in _c:
        b = gzip.decompress(open(f"{A}/{f}", "rb").read()); n = struct.unpack("<I", b[4:8])[0]; m = json.loads(b[8:8 + n]); r = {"meta": m["meta"]}
        for a in m["arrays"]:
            t = {"Uint32Array": "<u4", "Uint16Array": "<u2", "Uint8Array": "u1", "Float32Array": "<f4"}[a["type"]]
            r[a["name"]] = np.frombuffer(b, t, a["length"], 8 + n + a["offset"])
        _c[f] = r
    return _c[f]


def target(n):
    t = pack("targets.pack"); s, k, q = t["meta"]["targets"][n]; e = slice(s, s + k)
    d = np.stack([(t[c + "lo"][e].astype(np.int32) | (t[c + "hi"][e].astype(np.int32) << 8)) for c in "xyz"], 1)
    d = np.cumsum(d, 0) & 65535; d = np.where(d > 32767, d - 65536, d) * q  # stored as running differences
    i = t["idx"][e].astype(np.int64)
    if t["meta"].get("format") == 2: i = np.cumsum(i)
    return i, d


def faces(p):
    s = p.get("faceSizes")
    if s is None: return p["faceVerts"].reshape(-1, 4), p["faceUVs"].reshape(-1, 4)
    e = np.cumsum(s); return [p["faceVerts"][b - k:b] for b, k in zip(e, s)], [p["faceUVs"][b - k:b] for b, k in zip(e, s)]


def B(v): v = np.asarray(v, float); return np.stack([v[..., 0], -v[..., 2], v[..., 1]], -1) / 10.0
def unB(v): v = np.asarray(v, float); return np.stack([v[..., 0], v[..., 2], -v[..., 1]], -1) * 10.0


def parts(F, U, n, keep, q):
    """Keep only some connected pieces of a garment: keep(lowest y, highest y, number of faces) -> bool."""
    p = list(range(n))
    def r(i):
        while p[i] != i: p[i] = p[p[i]]; i = p[i]
        return i
    for f in F:
        a = r(int(f[0]))
        for i in f[1:]: p[r(int(i))] = a
    g = {}
    for k, f in enumerate(F): g.setdefault(r(int(f[0])), []).append(k)
    ks = []
    for v in g.values():
        i = np.unique(np.concatenate([F[k] for k in v]).astype(int))
        if keep(q[i, 1].min(), q[i, 1].max(), len(v)): ks += v
    return [F[k] for k in ks], [U[k] for k in ks]


def rot_to(a, b):
    return np.array(Vector(a).normalized().rotation_difference(Vector(b).normalized()).to_matrix())


def tex(name): return D.images.load(f"{A}/textures/{name}", check_existing=True)


def skin_mat(name, a, b, k, tone, freckle=0.0, beard=0.0):
    """Two skin photographs blended (a..b by k) and pulled to a tone; soft light under the skin, fine pores."""
    m = M(name, "#a06a48", .6, **{"Subsurface Weight": .18, "Subsurface Scale": .01, "Specular IOR Level": .32})
    m.b.inputs["Subsurface Radius"].default_value = (1, .35, .18)
    ta, tb = m.n.new("ShaderNodeTexImage"), m.n.new("ShaderNodeTexImage"); ta.image = tex(a); tb.image = tex(b)
    c = m.mix(k, ta.outputs[0], tb.outputs[0]); c = m.mix(1.0, c, tone, "MULTIPLY"); m.color(c)
    v = m.coord("Object"); n = m.noise(v, 900, 3); m.bump(n, .10, .0012)
    m.rough(m.ramp(m.noise(v, 60, 4), [(.3, "#b8b8b8"), (.7, "#d2d2d2")]))
    return m.done(0)


def cloth_mat(name, col, col2=None, kind="silk", bump=None, uvtex=None):
    """silk: a sheen and a woven glint; cotton: matt; velvet; zari: gold thread; sequin: small bright plates."""
    r = {"silk": .56, "cotton": .85, "velvet": .7, "zari": .32, "wool": .8}[kind]
    m = M(name, col, r, **{"Sheen Weight": {"velvet": .9, "silk": .35}.get(kind, .2), "Sheen Roughness": .35, "Metallic": .55 if kind == "zari" else 0})
    v = m.coord("Object"); c = m.mix(m.noise(v, 9, 4), col, col2 or col); w = m.noise(v, 520, 2)
    m.color(c); m.bump(w, .25, .0016)
    return m.done(0)


class Person:
    def __init__(s, name, male=1.0, age=None, race=None, weight=.5, muscle=.5, height=.5, extra=None, smile=.6, teeth=False, eyes="darkbrown"):
        s.name = name; s.male = male; s.eyes = eyes; s.items = []; s.hide = set(); s.teeth = teeth
        base = pack("base.pack"); s.base = base; v = base["positions"].reshape(-1, 3).astype(float).copy()
        age = age or {"young": 1.0}; race = race or {"caucasian": .75, "asian": .1, "african": .15}
        W = {"maxweight": max(0, weight * 2 - 1), "minweight": max(0, 1 - weight * 2)}; W["averageweight"] = 1 - sum(W.values())
        U = {"maxmuscle": max(0, muscle * 2 - 1), "minmuscle": max(0, 1 - muscle * 2)}; U["averagemuscle"] = 1 - sum(U.values())
        H = {"maxheight": max(0, height * 2 - 1), "minheight": max(0, 1 - height * 2)}
        have = pack("targets.pack")["meta"]["targets"]
        def put(n, k):
            if abs(k) > 1e-4 and n in have: i, d = target(n); np.add.at(v, i, d * k)
        for g, gk in (("male", male), ("female", 1 - male)):
            for a, ak in age.items():
                for r, rk in race.items(): put(f"macrodetails/{r}-{g}-{a}", gk * ak * rk)
                for mu, mk in U.items():
                    for we, wk in W.items():
                        put(f"macrodetails/universal-{g}-{a}-{mu}-{we}", gk * ak * mk * wk)
                        for he, hk in H.items(): put(f"macrodetails/height/{g}-{a}-{mu}-{we}-{he}", gk * ak * mk * wk * hk)
        for n, k in (extra or {}).items():
            assert n in have, n; put(n, k)
        e = "expression/units/caucasian/"
        for n, k in (("mouth-corner-puller", .85), ("mouth-upward-retraction", .15), ("eye-left-slit", .25), ("eye-right-slit", .25), ("mouth-part-later", .4 if teeth else 0), ("mouth-elevation", .1)): put(e + n, k * smile)
        s.v = v; J = base["meta"]["joints"]; s.J = {k: v[i].mean(0) for k, i in J.items()}
        s.bones = base["meta"]["bones"]; s.bi = {b["name"]: i for i, b in enumerate(s.bones)}; s.R = {}
        W_ = np.zeros((len(v), len(s.bones))); o = base["wOff"]; row = np.repeat(np.arange(len(v)), np.diff(o)); np.add.at(W_, (row, base["wBone"]), base["wVal"]); t = W_.sum(1, keepdims=True); s.W = W_ / np.where(t > 0, t, 1)
        s.kd = None

    # ------------------------------------------------------------ pose
    def head(s, b): return s.J[b + "____head"]
    def tail(s, b): return s.J[b + "____tail"]

    def solve(s):
        G = {}
        done = {}
        def g(n):
            if n in done: return done[n]
            b = s.bones[s.bi[n]]; p = b.get("parent"); P = g(p) if p and p in s.bi else (np.eye(3), np.zeros(3))
            h = s.head(n); R = s.R.get(n, np.eye(3)); r = P[0] @ R; t = P[0] @ (h - R @ h) + P[1]; done[n] = (r, t); return done[n]
        for n in s.bi: g(n)
        s.G = done; return done

    def at(s, p, bone): R, t = s.solve()[bone]; return R @ p + t

    def turn(s, bone, x=0, y=0, z=0):
        """Degrees about the data axes (x: nod forward +, y: turn to the person's left +, z: tilt) on top of what is there."""
        r = Matrix.Rotation(math.radians(y), 3, "Y") @ Matrix.Rotation(math.radians(x), 3, "X") @ Matrix.Rotation(math.radians(z), 3, "Z")
        s.R[bone] = np.array(r) @ s.R.get(bone, np.eye(3)); return s

    def aim(s, bone, d, end=None):
        """Point a bone along d (person space: x left hand side of the person, y up, z forward)."""
        s.R.pop(bone, None); s.solve(); p = s.bones[s.bi[bone]]["parent"]; Rp = s.G[p][0]
        rest = (end if end is not None else s.tail(bone)) - s.head(bone); s.R[bone] = rot_to(rest, Rp.T @ np.asarray(d, float)); return s

    def reach(s, side, wrist, pole=(0, -1, -.4), roll=0, hand=None, palm=None):
        """Two-bone reach: the wrist to a point (metres, person space: x left, y up from the floor, z forward)."""
        u, l, w = f"upperarm01.{side}", f"lowerarm01.{side}", f"wrist.{side}"
        for b in (u, l, w): s.R.pop(b, None)
        T = np.array(wrist, float) * 10 + np.array([0, s.v[:13380, 1].min(), 0]); S = s.at(s.head(u), s.bones[s.bi[u]]["parent"])
        a = np.linalg.norm(s.head(l) - s.head(u)); b = np.linalg.norm(s.head(w) - s.head(l)); d = T - S; L = min(np.linalg.norm(d), (a + b) * .995); d = d / np.linalg.norm(d)
        c = (a * a + L * L - b * b) / (2 * L); h = math.sqrt(max(0, a * a - c * c)); p = np.array(pole, float); p = p - d * (p @ d); p /= np.linalg.norm(p)
        E = S + d * c + p * h; s.aim(u, E - S, s.head(l)); s.aim(l, S + d * L - E, s.head(w))
        if roll: ax = (s.head(w) - s.head(l)); s.R[f"lowerarm02.{side}"] = np.array(Matrix.Rotation(math.radians(roll), 3, Vector(ax)))
        if hand is not None: s.aim(w, hand, s.head(f"finger3-1.{side}"))
        if palm is not None: s.face_palm(side, palm)
        return s

    def face_palm(s, side, d):
        """Turn the hand about its own length until the palm looks along d."""
        w = f"wrist.{side}"; s.solve(); G = s.G[w][0]; Rp = s.G[s.bones[s.bi[w]]["parent"]][0]
        f = s.head(f"finger3-1.{side}") - s.head(w); c = s.head(f"finger5-1.{side}") - s.head(f"finger2-1.{side}"); n = np.cross(c, f); n *= -np.sign(n[1])
        ax = G @ f; ax /= np.linalg.norm(ax); u = lambda v: (lambda q: q / np.linalg.norm(q))(v - ax * (v @ ax)); a, b = u(G @ n), u(np.asarray(d, float))
        ang = math.atan2(np.cross(a, b) @ ax, a @ b); s.R[w] = Rp.T @ np.array(Matrix.Rotation(ang, 3, Vector(ax))) @ G; return s

    def spot(s, joint, bone):
        """Where a joint of the posed body is, in Blender metres of the person."""
        q = s.at(s.head(joint), bone); q[1] -= s.skin(s.v[:13380], s.W[:13380])[:, 1].min(); return B(q)

    def curl(s, side, k=.5, spread=0, thumb=None, only=None):
        """Close the fingers by k (0 flat, 1 a fist)."""
        x = {n: s.head(f"finger{n}-1.{side}") for n in (2, 5)}; across = (x[5] - x[2]) / np.linalg.norm(x[5] - x[2]); q = 1 if side == "L" else -1
        fwd = s.tail(f"finger3-3.{side}") - s.head(f"finger3-1.{side}"); down = s.head(f"finger3-1.{side}") * 0; ax = Vector(across)
        for n in (2, 3, 4, 5):
            kk = (only or {}).get(n, k)
            for j, a in ((1, 62), (2, 85), (3, 55)): s.R[f"finger{n}-{j}.{side}"] = np.array(Matrix.Rotation(math.radians(a * kk) * s._cs(side, across, fwd), 3, ax))
        t = k if thumb is None else thumb
        for j, a in ((2, 38), (3, 45)): s.R[f"finger1-{j}.{side}"] = np.array(Matrix.Rotation(math.radians(a * t) * s._cs(side, across, fwd), 3, ax))
        return s

    def _cs(s, side, across, fwd):
        # the palm looks down in the rest pose (y up): closing means the finger tips go down
        t = np.cross(across, fwd); return 1 if t[1] < 0 else -1

    # ------------------------------------------------------------ parts
    def fit(s, f):
        """A MakeHuman proxy (clothes, hair, eyes) on this body: rest vertices, weights, faces, uvs."""
        p = pack(f); r = p["refs"].reshape(-1, 3).astype(int); w = p["weights"].reshape(-1, 3); o = p["offsets"].reshape(-1, 3).astype(float)
        sc = p["meta"].get("scale") or [None] * 3
        for a in range(3):
            if sc[a]: o = o.copy(); o[:, a] *= abs(s.v[sc[a][0], a] - s.v[sc[a][1], a]) / sc[a][2]
        q = (s.v[r] * w[..., None]).sum(1) + o; W = (s.W[r] * w[..., None]).sum(1); W = np.clip(W, 0, None); W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
        F, U = faces(p); return q, W, F, U, p["uvs"].reshape(-1, 2), p.get("deleteVerts", [])

    def add(s, kind, id_, mat, delete=True, sub=1, push=0.0, keep=None, mats=None):
        q, W, F, U, uv, de = s.fit(f"proxies/{kind}_{id_}.pack")
        if delete: s.hide.update(int(i) for i in de)
        if keep is not None: F, U = parts(F, U, len(q), keep, q)
        s.items.append(dict(n=f"{s.name}_{id_}", v=q, W=W, F=F, U=U, uv=uv, m=mat, sub=sub, push=push)); return s.items[-1]

    def weights_for(s, q, k=6):
        """Bone weights for home-made cloth: from the nearest points of the body, blended."""
        if s.kd is None:
            s.kd = KDTree(13380)
            for i in range(13380): s.kd.insert(s.v[i], i)
            s.kd.balance()
        W = np.zeros((len(q), len(s.bones)))
        for i, p in enumerate(q):
            n = s.kd.find_n(p, k); t = 0
            for _, j, d in n: w = 1 / (d + .05); W[i] += s.W[j] * w; t += w
            W[i] /= t
        return W

    def raw(s, name, q, F, mat, W=None, uv=None, U=None, sub=1, thick=.0, push=0.0):
        s.items.append(dict(n=f"{s.name}_{name}", v=np.asarray(q, float), W=s.weights_for(q) if W is None else W, F=F, U=U, uv=uv, m=mat, sub=sub, thick=thick, push=push)); return s.items[-1]

    # ------------------------------------------------------------ build
    def skin(s, v, W):
        s.solve(); R = np.stack([s.G[b["name"]][0] for b in s.bones]); t = np.stack([s.G[b["name"]][1] for b in s.bones])
        return np.einsum("vb,bij,vj->vi", W, R, v) + W @ t

    def build(s, loc=(0, 0, 0), rz=0.0, skin=None, scale=1.0, body_sub=1):
        e = D.objects.new(s.name, None); bpy.context.collection.objects.link(e); objs = []
        F, U = faces(s.base); uv = s.base["uvs"].reshape(-1, 2)
        if s.hide: k = np.array([not all(int(i) in s.hide for i in f) for f in F]); F, U = F[k], U[k]
        s.items.insert(0, dict(n=s.name + "_body", v=s.v, W=s.W, F=F, U=U, uv=uv, m=skin, sub=body_sub))
        floor = s.v[:13380, 1].min()
        for it in s.items:
            q = it["v"].copy() if it.get("posed") else s.skin(it["v"], it["W"]); q[:, 1] -= floor; me = D.meshes.new(it["n"]); F = [list(map(int, f)) for f in it["F"]]
            me.from_pydata([tuple(p) for p in B(q)], [], F)
            if it.get("uv") is not None:
                l = me.uv_layers.new(name="UVMap"); U = np.concatenate([np.asarray(u) for u in it["U"]]); l.data.foreach_set("uv", it["uv"][U.astype(int)].astype("f4").ravel())
            me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); me.update()
            o = D.objects.new(it["n"], me); bpy.context.collection.objects.link(o); o.parent = e; me.materials.append(it["m"]); objs.append(o)
            # loose helper points have no faces: drop them
            if len(q) == len(s.v):
                import bmesh
                b = bmesh.new(); b.from_mesh(me); bmesh.ops.delete(b, geom=[x for x in b.verts if not x.link_faces], context="VERTS"); b.to_mesh(me); b.free()
            if it.get("push"): m = o.modifiers.new("p", "DISPLACE"); m.strength = it["push"]; m.mid_level = 0
            if it.get("sub"): m = o.modifiers.new("s", "SUBSURF"); m.levels = m.render_levels = it["sub"]
            if it.get("thick"): m = o.modifiers.new("t", "SOLIDIFY"); m.thickness = it["thick"]; m.offset = 0
        for o in getattr(s, "extra_objs", []): o.parent = e; objs.append(o)
        e.location = loc; e.rotation_euler = (0, 0, math.radians(rz)); e.scale = (scale,) * 3; s.objs = objs; s.root = e
        return e


def strands(p, it, col="#1a110c", col2="#3f2a1c", n=16000, length=.03, r=.00007, seed=5, stray=.12):
    """Real hairs laid over a hair card mesh along the direction its texture runs, so the edge and the shine are hair."""
    q = p.skin(it["v"], it["W"]); q[:, 1] -= p.skin(p.v[:13380], p.W[:13380])[:, 1].min(); tri, tu = [], []
    for f, u in zip(it["F"], it["U"]):
        for k in range(1, len(f) - 1): tri.append((f[0], f[k], f[k + 1])); tu.append((u[0], u[k], u[k + 1]))
    P, T = q[np.array(tri, int)], it["uv"][np.array(tu, int)]; e1, e2 = P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]; a1, a2 = T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]
    det = a1[:, 0] * a2[:, 1] - a1[:, 1] * a2[:, 0]; ok = abs(det) > 1e-9; P, e1, e2, a1, a2, det, T = P[ok], e1[ok], e2[ok], a1[ok], a2[ok], det[ok], T[ok]
    dv = (-a2[:, 0:1] * e1 + a1[:, 0:1] * e2) / det[:, None]; dv = -dv / np.maximum(np.linalg.norm(dv, axis=1, keepdims=True), 1e-9); N = np.cross(e1, e2); ar = np.linalg.norm(N, axis=1); N /= np.maximum(ar[:, None], 1e-9)
    im = it["img"]; w, h = im.size; px = np.empty(w * h * 4, "f4"); im.pixels.foreach_get(px); al = px.reshape(h, w, 4)[..., 3]
    rs = np.random.RandomState(seed); f = rs.choice(len(P), n, p=ar / ar.sum()); b = rs.rand(n, 2); fl = b.sum(1) > 1; b[fl] = 1 - b[fl]; o = P[f, 0] + e1[f] * b[:, :1] + e2[f] * b[:, 1:]; uv = T[f, 0] + a1[f] * b[:, :1] + a2[f] * b[:, 1:]
    A_ = al[np.clip((uv[:, 1] % 1 * h).astype(int), 0, h - 1), np.clip((uv[:, 0] % 1 * w).astype(int), 0, w - 1)] > .5; o, f = o[A_], f[A_]; n = len(o)
    H = p.at(p.J["head____tail"], "head") * 0 + (p.at((p.J["eye.L____head"] + p.J["eye.R____head"]) / 2, "head")); H[1] -= p.skin(p.v[:13380], p.W[:13380])[:, 1].min(); H = H + p.G["head"][0] @ np.array([0, .1, -.85])
    nn = N[f] * np.sign(((o - H) * N[f]).sum(1))[:, None]; d = dv[f] + rs.normal(0, stray, (n, 3)); d /= np.linalg.norm(d, axis=1, keepdims=True); L = length * 10 * rs.uniform(.5, 1.3, n)[:, None]; lift = .02 + .05 * rs.rand(n)[:, None] ** 3
    X = np.stack([o - d * L * .5 - nn * .02, o - d * L * .17 + nn * lift, o + d * L * .17 + nn * lift, o + d * L * .5 - nn * .02 + nn * rs.normal(0, .03, (n, 1))], 1); hc = D.hair_curves.new(p.name + "st"); hc.add_curves([4] * n); hc.attributes["position"].data.foreach_set("vector", B(X.reshape(-1, 3)).astype("f4").ravel())
    ra = hc.attributes.get("radius") or hc.attributes.new("radius", "FLOAT", "POINT"); ra.data.foreach_set("value", np.tile([r * .3, r, r, r * .2], n).astype("f4"))
    m = M(p.name + "st", col, .38, **{"Specular IOR Level": .5}); m.color(m.mix(m.n.new("ShaderNodeHairInfo").outputs["Random"], col, col2)); hc.materials.append(m.done(0)); ob = D.objects.new(p.name + "st", hc); bpy.context.collection.objects.link(ob); p.extra_objs = getattr(p, "extra_objs", []) + [ob]


def hair_mat(name, f, col="#17100c", col2="#3a261a", rough=.55):
    """The hair card's own strands, dyed."""
    m = M(name, col, rough, **{"Specular IOR Level": .28, "Anisotropic": .6}); t = m.n.new("ShaderNodeTexImage"); t.image = tex(f)
    g = m.n.new("ShaderNodeRGBToBW"); m.l.new(t.outputs[0], g.inputs[0]); m.color(m.ramp(g.outputs[0], [(.12, col), (.62, col2)])); m.l.new(t.outputs[1], m.b.inputs["Alpha"]); m.bump(g.outputs[0], .5, .004)
    return m.done(0)


def img_mat(name, f, rough=.4, alpha=False, mul=None, **kw):
    m = M(name, "#808080", rough, **kw); t = m.n.new("ShaderNodeTexImage"); t.image = tex(f); m.color(m.mix(1.0, t.outputs[0], mul, "MULTIPLY") if mul else t.outputs[0])
    if alpha: m.l.new(t.outputs[1], m.b.inputs["Alpha"])
    return m.done(0)


def dye_mat(name, f, col, rough=.7, sheen=.3, nrm=None, metal=0):
    """A garment's own texture (seams, folds) in greys, times a colour."""
    m = M(name, col, rough, **{"Sheen Weight": sheen, "Sheen Roughness": .4, "Metallic": metal}); t = m.n.new("ShaderNodeTexImage"); t.image = tex(f)
    m.color(m.mix(1.0, t.outputs[0], col, "MULTIPLY")); v = m.coord("Object"); m.bump(m.mix(.6, m.noise(v, 700, 2), m.noise(v, 26, 5)), .32, .004)
    return m.done(0)


def face_kit(p, hair, brow="eyebrow001", dye=("#120c09", "#33221a"), lash=True):
    """Eyes, brows, lashes, teeth and hair."""
    n = p.name
    p.add("eyes", "high-poly", img_mat(n + "e", f"eyes_{p.eyes}.png", .05, True, **{"Coat Weight": 1.0, "Coat Roughness": .0}), sub=1)
    p.add("eyebrows", brow, hair_mat(n + "b", f"eyebrows_{brow}.png", dye[0], dye[1], .7), sub=0)
    if lash: p.add("eyelashes", "eyelashes02", hair_mat(n + "l", "eyelashes_eyelashes02.png", "#060404", "#0d0908", .6), sub=0)
    if p.teeth: p.add("teeth", "teeth_base", img_mat(n + "t", "teeth_teeth_base.png", .25, True), sub=0); p.add("tongue", "tongue01", img_mat(n + "tg", "tongue_tongue01.jpg", .4), sub=0)
    if hair:
        cat = [h for h in json.load(open(f"{A}/catalog.json"))["hair"] if h["id"] == hair][0]
        it = p.add("hair", hair, hair_mat(n + "h", cat["material"]["diffuse"], *dye), sub=0); it["img"] = tex(cat["material"]["diffuse"]); p.hair = it; p.dye = dye
    return p


# ------------------------------------------------------------ clothes made here, on the posed body
def torso_faces(p):
    """Faces of the trunk and legs only: what cloth can lie on."""
    n = [b["name"] for b in p.bones]; ok = np.array([x.startswith(("spine", "clavicle", "shoulder", "breast", "pelvis", "upperleg", "lowerleg", "root", "neck01")) for x in n]); d = ok[p.W.argmax(1)]; F, _ = faces(p.base)
    return [tuple(map(int, f)) for f in F if max(f) < 13380 and d[f].all()]


def posed(p, arms=False):
    """The posed body's points (data space), without head, hands and (by default) arms."""
    q = p.skin(p.v[:13380], p.W[:13380]); n = [b["name"] for b in p.bones]; d = p.W[:13380].argmax(1)
    bad = [i for i, x in enumerate(n) if x.startswith(("finger", "metacarpal", "wrist", "lowerarm", "head", "neck", "jaw", "special", "oculi", "levator", "oris", "orbic", "temp", "risor", "tongue", "eye", "foot", "toe")) or (not arms and x.startswith(("upperarm", "shoulder01", "clavicle")))]
    return q[~np.isin(d, bad)]


def grid_faces(nu, nv, closed):
    m = nu if closed else nu - 1; F = [(j * nu + i, j * nu + (i + 1) % nu, (j + 1) * nu + (i + 1) % nu, (j + 1) * nu + i) for j in range(nv - 1) for i in range(m)]
    U = [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(nv - 1) for i in range(m)]
    uv = np.array([(i / nu, 1 - j / (nv - 1)) for j in range(nv) for i in range(nu + 1)]); return F, U, uv


def skirt(p, name, mat, y0, y1, ease=.12, flare=.6, pleats=0, depth=.1, front=None, nu=360, nv=90, slit=0, thick=.012, seed=1, hold=.35):
    """A skirt or the lower part of a kurta: hangs from height y0 to y1 (metres from the floor) round hips and legs."""
    P = posed(p); fl = p.skin(p.v[:13380], p.W[:13380])[:, 1].min(); th = np.linspace(0, 2 * np.pi, nu, endpoint=False); D2 = np.stack([np.sin(th), np.cos(th)], 1)
    ys = np.linspace(y0, y1, nv) * 10 + fl; R = np.zeros((nv, nu)); C = np.zeros((nv, 2))
    for j, y in enumerate(ys):
        s = P[abs(P[:, 1] - y) < .45][:, (0, 2)]; c = (s.min(0) + s.max(0)) / 2 if len(s) else C[j - 1]; C[j] = c; R[j] = ((s - c) @ D2.T).max(0) if len(s) else R[j - 1]
    k = np.ones(9) / 9; C = np.stack([np.convolve(np.pad(C[:, a], 4, "edge"), k, "valid") for a in (0, 1)], 1); C[:] = C  # a straight, calm axis
    for j in range(1, nv): R[j] = np.maximum(R[j], R[j - 1] * (1 - hold / nv) )  # cloth falls from its widest point, it does not cling
    rs = np.random.RandomState(seed); t = np.linspace(0, 1, nv)[:, None]; w = sum(np.sin(th * f + rs.rand() * 6.3 + t * rs.uniform(-1.4, 1.4)) / f ** .7 for f in (5, 8, 13, 21)) / 1.6
    R = R + ease + flare * t ** 1.3 + w * .16 * t ** 1.2 * (.4 + flare)
    if pleats: R = R + depth * (np.abs(np.sin(th * pleats / 2)) - .5) * (.25 + .75 * t ** .6)
    if front:  # the bunch of pleats at the front of a saree
        a = (th + np.pi) % (2 * np.pi) - np.pi - front; g = np.exp(-(a / .34) ** 2); R = R + g * (.10 + .13 * np.sin(a * 46)) * (.35 + .65 * t ** .5)
    X = C[:, None, :] + R[..., None] * D2[None]; v = np.stack([X[..., 0], np.repeat(ys[:, None], nu, 1) - .05 * w * t, X[..., 1]], -1).reshape(-1, 3)
    F, U, uv = grid_faces(nu, nv, True)
    if slit:  # open at both sides below t = slit
        F2, U2 = [], []
        for f, u in zip(F, U):
            j, i = divmod(f[0], nu); a = th[i]
            if j / nv > slit and (abs(a - np.pi / 2) < .012 or abs(a - 3 * np.pi / 2) < .012): continue
            F2.append(f); U2.append(u)
        F, U = F2, U2
    p.items.append(dict(n=f"{p.name}_{name}", v=v, W=None, F=F, U=U, uv=uv, m=mat, sub=0, thick=thick, posed=True)); return p.items[-1]


def drape(p, name, mat, path, width, over=(), off=.10, nu=46, nv=170, folds=7, depth=.07, thick=.01, border=None, seed=2, loose=0.0):
    """A length of cloth laid on the posed body along a path. path: list of (centre xyz in metres from the floor,
    across vector, direction the cloth is pressed from), interpolated smoothly. over: other items to lie on."""
    from mathutils.bvhtree import BVHTree
    q = p.skin(p.v[:13380], p.W[:13380]); fl = q[:, 1].min(); T = [BVHTree.FromPolygons([tuple(x) for x in q], torso_faces(p))]
    for it in over:
        z = it["v"] if it.get("posed") else p.skin(it["v"], it["W"]); T.append(BVHTree.FromPolygons([tuple(x) for x in z], [tuple(map(int, f)) for f in it["F"]]))
        T[-1] and None
    K = np.array([[*c, *a, *d] for c, a, d in path], float); K[:, :3] *= 10; K[:, 1] += fl; t = np.linspace(0, len(K) - 1, nv); out = np.zeros((nv, nu, 3)); hit = np.zeros((nv, nu), bool)
    def cr(t):
        i = min(int(t), len(K) - 2); f = t - i; a, b, c, d = K[max(0, i - 1)], K[i], K[i + 1], K[min(len(K) - 1, i + 2)]
        return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3)
    N = np.zeros_like(out); rs = np.random.RandomState(seed); ph = rs.rand(4) * 6
    for j, tt in enumerate(t):
        k = cr(tt); c, a, d = k[:3], k[3:6] / np.linalg.norm(k[3:6]), k[6:] / np.linalg.norm(k[6:]); wd = (width(tt / (len(K) - 1)) if callable(width) else width) * 10
        for i in range(nu):
            o = c + a * wd * (i / (nu - 1) - .5); best = None
            for b in T:
                h = b.ray_cast(Vector(o - d * 6), Vector(d), 9)
                if h[0] is not None and (best is None or h[3] < best): best = h[3]
            out[j, i] = o - d * 6 + d * best if best is not None else np.nan; hit[j, i] = best is not None; N[j, i] = -d
    # where the cloth leaves the body it hangs: carry on from its neighbours
    for j in range(nv):
        g = np.where(hit[j])[0]
        if len(g) == 0: out[j] = out[j - 1] + ([0, -.12, 0]); continue
        for i in range(nu):
            if not hit[j, i]:
                m = g[np.argmin(abs(g - i))]; k = cr(t[j]); a = k[3:6] / np.linalg.norm(k[3:6]); d = k[6:] / np.linalg.norm(k[6:]); wd = (width(t[j] / (len(K) - 1)) if callable(width) else width) * 10; s = (i - m) / (nu - 1) * wd; out[j, i] = out[j, m] + a * s + d * abs(s) * .55
    base = out.copy()
    for _ in range(26):  # smooth, but never into the body
        z = out.copy(); z[1:-1] = (out[:-2] + out[2:] + 2 * out[1:-1]) / 4; y = z.copy(); y[:, 1:-1] = (z[:, :-2] + z[:, 2:] + 2 * z[:, 1:-1]) / 4; dd = ((y - base) * N).sum(-1, keepdims=True); out = y + N * np.clip(-dd, 0, None)
    u = np.linspace(0, 1, nu)[None, :, None]; tn = np.linspace(0, 1, nv)[:, None, None]
    out = out + N * (off + depth * (.5 + .5 * np.sin(u * folds * 6.283 + 1.2 * np.sin(tn * 5 + ph[0]) + ph[1])) + loose * np.sin(tn * 9 + u * 3) ** 2)
    F, U, uv = grid_faces(nu, nv, False); U = [(j * nu + i, j * nu + i + 1, (j + 1) * nu + i + 1, (j + 1) * nu + i) for j in range(nv - 1) for i in range(nu - 1)]; uv = np.array([(i / (nu - 1), 1 - j / (nv - 1)) for j in range(nv) for i in range(nu)])
    p.items.append(dict(n=f"{p.name}_{name}", v=out.reshape(-1, 3), W=None, F=F, U=U, uv=uv, m=mat, sub=1, thick=thick, posed=True)); return p.items[-1]


def saree_mat(name, col, col2, gold="#d9a441", border=.09, across=True, motif=26, end=0.0):
    """Silk with a gold thread border along the cloth's edges and small gold motifs (uv: u across, v along)."""
    m = M(name, col, .58, **{"Sheen Weight": .5, "Sheen Roughness": .35, "Specular IOR Level": .35}); c = m.n.new("ShaderNodeTexCoord"); x = m.n.new("ShaderNodeSeparateXYZ"); m.l.new(c.outputs["UV"], x.inputs[0])
    def math_(op, a, b=0.0):
        n = m.n.new("ShaderNodeMath"); n.operation = op
        for k, q in enumerate((a, b)):
            if hasattr(q, "links"): m.l.new(q, n.inputs[k])
            else: n.inputs[k].default_value = q
        return n.outputs[0]
    e = x.outputs["X" if across else "Y"]; o = x.outputs["Y" if across else "X"]
    d = math_("MINIMUM", e, math_("SUBTRACT", 1.0, e)) if across else e
    b = math_("LESS_THAN", d, border); st = math_("GREATER_THAN", math_("SINE", math_("MULTIPLY", d, 300 if across else 260)), -.35); b = math_("MULTIPLY", b, st)
    if end: b = math_("MAXIMUM", b, math_("MULTIPLY", math_("LESS_THAN", o, end), math_("GREATER_THAN", math_("SINE", math_("MULTIPLY", o, 420)), -.2)))
    s1 = math_("SINE", math_("MULTIPLY", e, motif * 6.283)); s2 = math_("SINE", math_("MULTIPLY", o, motif * (3.2 if across else 3) * 6.283)); mo = math_("GREATER_THAN", math_("MULTIPLY", s1, s2), .86)
    g = math_("MAXIMUM", b, math_("MULTIPLY", mo, .8)); m.color(m.mix(g, m.mix(m.noise(m.coord("Object"), 7, 4), col, col2), gold))
    m.l.new(math_("MULTIPLY", g, .75), m.b.inputs["Metallic"]); m.bump(m.noise(m.coord("Object"), 460, 2), .18, .0014)
    return m.done(0)


def beard(p, col="#140d0a", style="full", length=.004, n=9000, seed=3, r=.00011):
    """Real strands on the face: style full | short | moustache | stubble. After pose, before build."""
    J = p.J; F, _ = faces(p.base); F = F[(F < 13380).all(1)]; q0 = p.v; c = q0[F].mean(1); hd = p.W[F[:, 0]].argmax(1); eyeL, eyeR = J["eye.L____head"], J["eye.R____head"]; eye = (eyeL + eyeR) / 2; up = J["oris05____head"]; mo = J["oris01____head"] if "oris01____head" in J else up
    mouth = q0[pack("base.pack")["faceVerts"]].mean(0) * 0 + (J["oris05____tail"] + J["oris01____tail"]) / 2; chin = J["jaw____tail"]
    e = np.linalg.norm(eyeL - eyeR); X = (c[:, 0] - eye[0]) / e; Y = (c[:, 1] - mouth[1]) / e; Z = (c[:, 2] - chin[2]) / e; nose = (mouth[1] + .30 * e)
    must = (abs(X) < .52) & (Y > .10 + .0 * X) & (Y < .30 - .18 * abs(X)) & (Z > -.6)
    lip = (abs(X) < .46) & (Y > -.22) & (Y < .10)
    jaw = (Y < .42 - 0 * X) & (Y > -1.05) & (Z > -1.9) & ((abs(X) > .62) | (Y < -.22)) & (Y < -.22 + 1.05 * np.clip(abs(X) - .45, 0, 1.0)) & (c[:, 1] > J["neck02____head"][1] + .15)
    sel = must if style == "moustache" else ((must | jaw) & ~lip)
    k = np.where(sel)[0]
    if not len(k): return
    a = q0[F]; A2 = np.linalg.norm(np.cross(a[k, 1] - a[k, 0], a[k, 2] - a[k, 0]), axis=1) + np.linalg.norm(np.cross(a[k, 2] - a[k, 0], a[k, 3] - a[k, 0]), axis=1); rs = np.random.RandomState(seed); f = rs.choice(k, n, p=A2 / A2.sum()); w = rs.rand(n, 2); w4 = np.stack([(1 - w[:, 0]) * (1 - w[:, 1]), w[:, 0] * (1 - w[:, 1]), w[:, 0] * w[:, 1], (1 - w[:, 0]) * w[:, 1]], 1)
    Q = p.skin(p.v, p.W); a = Q[F[f]]; o = (a * w4[..., None]).sum(1); nn = np.cross(a[:, 1] - a[:, 0], a[:, 3] - a[:, 0]); nn /= np.linalg.norm(nn, axis=1, keepdims=True); o[:, 1] -= Q[:13380, 1].min()
    Rh = p.G["head"][0]; side = np.sign(c[f, 0] - eye[0])[:, None]; dn = (Rh @ np.array([0, -1, .15])); d = nn * .55 + dn * .75 + side * (Rh @ np.array([1, 0, 0])) * np.where(must[f], .9, .15)[:, None] + rs.normal(0, .22, (n, 3)); d /= np.linalg.norm(d, axis=1, keepdims=True); L = length * 10 * rs.uniform(.6, 1.15, n)[:, None]
    P = np.stack([o - nn * .01, o + d * L * .5 + nn * L * .12, o + d * L], 1); hc = D.hair_curves.new(p.name + "bd"); hc.add_curves([3] * n); hc.attributes["position"].data.foreach_set("vector", B(P.reshape(-1, 3)).astype("f4").ravel())
    ra = hc.attributes.get("radius") or hc.attributes.new("radius", "FLOAT", "POINT"); ra.data.foreach_set("value", np.tile([r, r * .8, r * .25], n).astype("f4")); m = M(p.name + "bd", col, .5, **{"Specular IOR Level": .3}).done(0); hc.materials.append(m); ob = D.objects.new(p.name + "bd", hc); bpy.context.collection.objects.link(ob); p.extra_objs = getattr(p, "extra_objs", []) + [ob]


def finish(p, hair_n=16000, hair_len=.03):
    """After the pose: the hairs."""
    if getattr(p, "hair", None): strands(p, p.hair, *p.dye, n=hair_n, length=hair_len)


def surface(p, x, y, off=0.0):
    """The point of the face at (x, y) in eye distances from between the eyes, in posed space; with the outward normal."""
    from mathutils.bvhtree import BVHTree
    F, _ = faces(p.base); t = BVHTree.FromPolygons([tuple(q) for q in p.v[:13380]], [tuple(map(int, f)) for f in F if max(f) < 13380]); e = (p.J["eye.L____head"] + p.J["eye.R____head"]) / 2; k = np.linalg.norm(p.J["eye.L____head"] - p.J["eye.R____head"])
    h = t.ray_cast(Vector((e[0] + x * k, e[1] + y * k, e[2] + 4)), Vector((0, 0, -1))); q = np.array(h[0]) + np.array(h[1]) * off * 10; R = p.solve()["head"]; z = R[0] @ q + R[1]; z[1] -= p.skin(p.v[:13380], p.W[:13380])[:, 1].min(); return B(z), B(R[0] @ np.array(h[1]))


def bead(p, c, r, mat, scale=(1, 1, 1)):
    from kit import ball
    o = ball("bd", mat, tuple(c), r, scale, 24); p.extra_objs = getattr(p, "extra_objs", []) + [o]; return o


def jewels(p, bindi="#8f0f1f", ears=True, neck=True, sindoor=False):
    from kit import tube
    g = M(p.name + "jw", "#e0ab45", .2, 1.0).done(0); red = M(p.name + "bi", bindi, .35).done(0)
    if bindi: c, n = surface(p, 0, .42); o = bead(p, c, .0042, red, (1, .3, 1))
    fl = p.skin(p.v[:13380], p.W[:13380])[:, 1].min(); hd = np.where(np.array([p.bones[i]["name"].startswith(("head", "special", "neck03")) for i in p.W[:13380].argmax(1)]))[0]; q = p.v[hd]; ey = p.J["eye.L____head"]
    if ears:
        for sg in (1, -1):
            k = np.where((q[:, 0] * sg > (q[:, 0] * sg)[abs(q[:, 1] - ey[1] + .1) < .5].max() * .90) & (abs(q[:, 1] - ey[1]) < .9))[0]; e = q[k[q[k, 1].argmin()]]; R = p.G["head"]; z = R[0] @ (e + np.array([sg * .02, 0, .06])) + R[1]; z[1] -= fl; z = B(z)
            bead(p, z, .0045, g); bead(p, z + np.array([0, 0, -.012]), .0085, g, (1, 1, .75)); bead(p, z + np.array([0, 0, -.02]), .0105, g, (1, 1, .3))
            for a in range(9): bead(p, z + np.array([.009 * math.cos(a * .698), .009 * math.sin(a * .698), -.026]), .0019, g)
    if neck:
        from mathutils.bvhtree import BVHTree
        Q = p.skin(p.v[:13380], p.W[:13380]); Q[:, 1] -= fl; t = BVHTree.FromPolygons([tuple(x) for x in Q], torso_faces(p)); c = p.at(p.J["neck01____head"], "neck01"); c[1] -= fl
        for drop, r_, k in ((.62, .0026, 50), (.95, .0034, 50)):
            for i in range(k):
                a = (i / (k - 1) - .5) * 2.5; o = np.array([c[0] + math.sin(a) * .72, c[1] + .22 - drop * math.cos(a * 1.05) ** 2, c[2] + 5]); h = t.ray_cast(Vector(o), Vector((0, 0, -1)), 9)
                if h[0] is not None: bead(p, B(np.array(h[0]) + np.array(h[1]) * .035), r_ * (1.9 if i == k // 2 else 1), g)
