"""Garments draped by Blender's cloth solver over a figure of each build.

    blender -b --factory-startup --python scripts/portrait-cloth.py -- [names]

A garment starts as one closed shape around the figure, is cut open at the
neck, cuffs and hem, then falls, wrinkles and settles. Sleeve and body are
one cloth, so nothing has to be hidden at the shoulder. The result is
reduced for the game and keeps the light and folds of the full drape.
"""
import importlib.util, sys, time, json
sys.dont_write_bytecode = True
import numpy as np
from math import pi, sin, cos
from mathutils import Vector
def load(name):
    if name in sys.modules: return sys.modules[name]
    s = importlib.util.spec_from_file_location(name, f'scripts/portrait-{name}.py'); m = importlib.util.module_from_spec(s); sys.modules[name] = m; s.loader.exec_module(m); return m
k, cast = load('kit'), load('cast'); import bpy
from mathutils import Vector
smooth, mix, unit = k.smooth, k.mix, k.unit
WOMAN, MAN, LARGE = 1, 0, 2
W = {WOMAN: .912, MAN: 1., LARGE: 1.145}

# Figures ------------------------------------------------------------------
# Height, half width, half depth, middle. Metres in the game's rest pose.
TORSO = {
    WOMAN: [(.74, .150, .098, .012), (.80, .163, .108, .014), (.87, .166, .116, .016), (.94, .152, .108, .010), (1.02, .124, .090, .000), (1.08, .116, .086, -.004), (1.15, .124, .094, -.010),
            (1.22, .136, .112, -.018), (1.27, .141, .114, -.018), (1.32, .145, .102, -.010), (1.36, .148, .088, -.004), (1.385, .142, .078, .000), (1.405, .118, .070, .000), (1.428, .086, .060, -.002), (1.45, .058, .055, -.008)],
    MAN: [(.74, .150, .100, .010), (.80, .158, .108, .012), (.87, .158, .112, .012), (.94, .150, .104, .006), (1.02, .142, .098, .000), (1.08, .144, .100, -.002), (1.15, .154, .108, -.006),
          (1.22, .166, .116, -.008), (1.27, .172, .118, -.008), (1.32, .176, .112, -.004), (1.36, .178, .100, .000), (1.388, .168, .088, .002), (1.408, .138, .078, .002), (1.43, .100, .067, .000), (1.45, .066, .060, -.008)],
}
for form in (WOMAN, MAN):
    # From the collarbones up the figure is the sculpted bust, a touch fuller so cloth clears the skin.
    TORSO[form] = [r for r in TORSO[form] if r[0] < 1.34] + [(y, x + .0045, z + .0025, c) for y, x, z, c in sorted(cast.BUST[form]) if y < 1.46]
TORSO[LARGE] = [(y, x * 1.13, z * (1.14 + .14 * np.exp(-((y - 1.04) / .16) ** 2)), c - .016 * np.exp(-((y - 1.04) / .14) ** 2)) for y, x, z, c in TORSO[MAN]]
ARM = {WOMAN: [(1.398, .010), (1.390, .024), (1.374, .036), (1.342, .043), (1.30, .043), (1.20, .038), (1.09, .034), (1.03, .036), (.95, .031), (.85, .023), (.80, .021)],
       MAN: [(1.402, .012), (1.393, .028), (1.376, .043), (1.344, .051), (1.30, .051), (1.20, .046), (1.09, .039), (1.03, .042), (.95, .037), (.85, .028), (.80, .025)]}
ARM[LARGE] = [(y, r * 1.12) for y, r in ARM[MAN]]
LEG = {WOMAN: [(.86, .078), (.76, .078), (.62, .064), (.47, .050), (.38, .050), (.25, .040), (.12, .032)], MAN: [(.86, .080), (.76, .080), (.62, .067), (.47, .054), (.38, .054), (.25, .043), (.12, .036)]}
LEG[LARGE] = [(y, r * 1.12) for y, r in LEG[MAN]]
FOREARM = np.array([(.70, -.066), (.77, -.056), (.81, -.050), (.86, -.040), (.92, -.026), (.97, -.013), (1.02, -.001), (1.06, .008), (1.10, .012), (1.16, .010), (1.25, .005), (1.369, .001), (1.45, .000)])
def arm_axis(form, y):
    """Middle of the arm at a height, on the wearer's +x side. The table is repeated in src/portrait-wear.js."""
    y = np.asarray(y, float); x = .198 * W[form]; t = np.clip((1.369 - y) / .294, 0, 1); u = np.clip((1.075 - y) / .275, 0, 1); cap = smooth(1.36, 1.43, y)
    return x + .05 * t - .001 * u - .030 * cap, np.interp(y, FOREARM[:, 0], FOREARM[:, 1])
def tube(rings, n=28, power=1.):
    """A closed loft from (centre x, y, centre z, half width, half depth) rows, bottom to top."""
    P = []; a = np.arange(n) / n * 2 * pi
    for x, y, z, rx, rz in rings:
        s, c = np.sin(a), np.cos(a); P.append(np.stack([x + np.sign(s) * abs(s) ** power * rx, np.full(n, y), z - np.sign(c) * abs(c) ** power * rz], 1))
    m = len(rings); f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(m - 1) for i in range(n)]
    f += [tuple(range(n))[::-1], tuple((m - 1) * n + i for i in range(n))]; return np.concatenate(P), f
def dense(rows, step=.022):
    rows = np.array(sorted(rows)); y = np.linspace(rows[0, 0], rows[-1, 0], int((rows[-1, 0] - rows[0, 0]) / step) + 2)
    from numpy import interp
    return [tuple([v] + [float(interp(v, rows[:, 0], rows[:, j])) for j in range(1, rows.shape[1])]) for v in y]
def solid(name, tubes, voxel=.010, soften=6):
    """Fuse closed tubes into one even skin."""
    obs = [k.make(name, p, f) for p, f in tubes]; k.select(obs[0])
    for o in obs: o.select_set(True)
    bpy.ops.object.join(); ob = bpy.context.object
    import bmesh
    bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(ob.data); bm.free()
    m = ob.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel; m.adaptivity = 0; k.apply(ob)
    if soften:
        m = ob.modifiers.new('s', 'SMOOTH'); m.factor = .5; m.iterations = soften; k.apply(ob)
    return ob
def figure(form, legs=True):
    t = [tube([(0, y, c, x, z) for y, x, z, c in dense(TORSO[form])], power=.92)]
    for s in (-1, 1):
        rows = dense(ARM[form]); t.append(tube([(s * float(arm_axis(form, y)[0]), y, float(arm_axis(form, y)[1]), r, r * 1.05) for y, r in rows], 18))
        t.append(tube([(s * float(arm_axis(form, y)[0]), y, float(arm_axis(form, y)[1]), .022, .040) for y in (.70, .74, .78, .81)], 14))
        if legs: t.append(tube([(s * .089 * W[form], y, .002 - .010 * smooth(.6, .3, y), r, r * 1.08) for y, r in dense(LEG[form])], 20))
    return solid('figure', t, .0095, 5)

# Cutting ------------------------------------------------------------------
def clip(p, f, field, extra=(), snap=.3):
    """Keep the part of a triangle mesh where `field` is positive, with a clean new edge."""
    p, d = p.copy(), np.array(field, float); e = np.unique(np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1), axis=0)
    # Slide vertices that nearly touch the cut onto it, so no slivers appear.
    a, b = e[:, 0], e[:, 1]; cross = d[a] * d[b] < 0; a, b = a[cross], b[cross]; t = d[a] / (d[a] - d[b]); moved = {}
    for i, j, q in zip(a, b, t):
        for v, w, s in ((i, j, q), (j, i, 1 - q)):
            if s < snap and (v not in moved or s < moved[v][1]): moved[v] = (p[v] + (p[w] - p[v]) * s, s)
    for v, (q, _) in moved.items(): p[v] = q; d[v] = 0
    P, keep, made = [*p], [], {}
    def edge(i, j):
        key = (min(i, j), max(i, j))
        if key not in made: s = d[i] / (d[i] - d[j]); made[key] = len(P); P.append(p[i] + (p[j] - p[i]) * s)
        return made[key]
    for tri in f:
        s = d[tri]
        if (s <= 0).all(): continue
        if (s >= 0).all(): keep.append(tuple(tri)); continue
        poly = []
        for i in range(3):
            u, v = tri[i], tri[(i + 1) % 3]
            if d[u] >= 0: poly.append(int(u))
            if d[u] * d[v] < 0: poly.append(edge(u, v))
        for i in range(1, len(poly) - 1): keep.append((poly[0], poly[i], poly[i + 1]))
    P, F = np.array(P), np.array(keep); used = np.unique(F); where = np.full(len(P), -1); where[used] = np.arange(len(used)); return P[used], where[F]
def lift_out(p, f, d): o = k.make('n', p, f); n = k.normals(o); bpy.data.objects.remove(o); return p + n * d
def border(p, f):
    e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); s = np.sort(e, 1); _, inv, n = np.unique(s, axis=0, return_inverse=True, return_counts=True); return e[n[inv.ravel()] == 1]
def largest(p, f):
    """Drop loose scraps after a cut."""
    n = len(p); tag = np.arange(n)
    e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]]])
    while True:
        lo = np.minimum(tag[e[:, 0]], tag[e[:, 1]]); new = tag.copy(); np.minimum.at(new, e[:, 0], lo); np.minimum.at(new, e[:, 1], lo); new = new[new]
        if (new == tag).all(): break
        tag = new
    ids, c = np.unique(tag[f[:, 0]], return_counts=True); f = f[tag[f[:, 0]] == ids[np.argmax(c)]]; used = np.unique(f); where = np.full(n, -1); where[used] = np.arange(len(used)); return p[used], where[f]
def even(p, f, steps=3, amount=.35):
    """Relax inside vertices so the solver sees even cloth."""
    pin = np.zeros(len(p)); pin[np.unique(border(p, f))] = 1; return k.relax(p, f, steps, amount, pin)

# Draping ------------------------------------------------------------------
def drape(p, f, body, frames=40, pin=None, tension=18., bend=.35, shrink=0., mass=.22, gap=.0035, damping=6., friction=12., pressure=None, stitches=None, goal=1., self_hit=False):
    s = bpy.context.scene; ob = k.make('cloth', p, f)
    for b in body:
        if 'hit' not in b.modifiers: b.modifiers.new('hit', 'COLLISION'); b.collision.thickness_outer = gap; b.collision.cloth_friction = friction; b.collision.use_culling = False
    if pin is not None: k.group(ob, 'pin', pin)
    m = ob.modifiers.new('cloth', 'CLOTH'); c = m.settings; c.quality = 7; c.mass = mass; c.air_damping = 1.5
    c.tension_stiffness = c.compression_stiffness = tension; c.shear_stiffness = tension * .4; c.bending_stiffness = bend
    c.tension_damping = c.compression_damping = c.shear_damping = damping; c.bending_damping = .6; c.shrink_min = shrink
    if pin is not None: c.vertex_group_mass = 'pin'; c.pin_stiffness = goal
    m.collision_settings.distance_min = gap; m.collision_settings.collision_quality = 3; m.collision_settings.use_self_collision = self_hit
    if self_hit: m.collision_settings.self_distance_min = .003
    m.point_cache.frame_end = frames + 2; s.frame_start = 1; s.frame_end = frames + 2
    for i in range(1, frames + 1): s.frame_set(i)
    dg = bpy.context.evaluated_depsgraph_get(); q = k.coords(ob.evaluated_get(dg).data); s.frame_set(1); bpy.data.objects.remove(ob); return q

def fine(p, f, soft=0):
    """Smooth subdivision of a finished drape."""
    ob = k.make('fine', p, f); m = ob.modifiers.new('s', 'SUBSURF'); m.levels = 1; m.subdivision_type = 'CATMULL_CLARK'; k.apply(ob)
    if soft: m = ob.modifiers.new('w', 'SMOOTH'); m.factor = .4; m.iterations = soft; k.apply(ob)
    q, t = k.coords(ob), k.triangles(ob); n = k.normals(ob); bpy.data.objects.remove(ob); return q, t, n
def thin(p, f, n, budget, keep):
    ob = k.make('thin', p, f); k.reduce(ob, budget, keep, 4.); q, t = k.coords(ob), k.triangles(ob); bpy.data.objects.remove(ob); return q, t, k.carry(p, f, n, q)

# The figure starts with its arms held out and lowers them while the cloth
# falls. Sleeves and sides stay apart at first, and the folds at the armpit
# come from the movement, as they do in a real shirt.
RAISE = .44
def pivot(form, s): return np.array([s * .150 * W[form], 1.392, .001])
def turn(p, form, s, angle, weight):
    """Rotate about the shoulder in the frontal plane by angle times weight."""
    c = pivot(form, s); a = angle * weight * s; q = p - c; ca, sa = np.cos(a), np.sin(a); return np.stack([q[:, 0] * ca - q[:, 1] * sa, q[:, 0] * sa + q[:, 1] * ca, q[:, 2]], 1) + c
def raised_arm(form, rows, n, angle=RAISE):
    """Arm rings (height, half width, half depth) carried to the raised pose."""
    out = []
    for s in (-1, 1):
        ring = [(s * float(arm_axis(form, y)[0]), y, float(arm_axis(form, y)[1]), a, b) for y, a, b in rows]; p, f = tube(ring, n); out.append((turn(p, form, s, angle, np.ones(len(p))), f))
    return out
def along(p, form, s, angle=RAISE):
    """Distance from the shoulder along a raised arm and away from its middle."""
    q = turn(p, form, s, -angle, np.ones(len(p))) - pivot(form, s); return -q[:, 1], q
def arm_share(p, form, reach=(-.012, .075)):
    """0 on the body, 1 on a sleeve, eased across the armhole. Uses the raised pose, where they are far apart."""
    w = np.zeros(len(p)); side = np.zeros(len(p))
    for s in (-1, 1):
        t, q = along(p, form, s); ax, az = arm_axis(form, 1.392 - t); near = np.hypot(q[:, 0] - (s * ax - pivot(form, s)[0]), q[:, 2] - az + .001)
        m = smooth(*reach, t + .35 * s * q[:, 0]) * smooth(.15, .10, near) * (p[:, 0] * s > .08); w = np.where(m > w, m, w); side = np.where(m > 0, s, side)
    return w, np.where(side == 0, np.sign(p[:, 0]), side)
def posed_figure(form, legs=True):
    """The figure with keys that carry it from raised arms to the rest pose."""
    t = [tube([(0, y, c, x, z) for y, x, z, c in dense(TORSO[form])], power=.92)]
    t += raised_arm(form, [(y, r, r * 1.05) for y, r in dense(ARM[form])], 18) + raised_arm(form, [(y, .022, .040) for y in (.70, .74, .78, .81)], 14)
    if legs:
        for s in (-1, 1): t.append(tube([(s * .089 * W[form], y, .002 - .010 * smooth(.6, .3, y), r, r * 1.08) for y, r in dense(LEG[form])], 20))
    ob = solid('figure', t, .0095, 5); p = k.coords(ob); w, side = arm_share(p, form, (-.01, .05)); ob.shape_key_add(name='Basis'); n = 4
    for i in range(1, n + 1):
        key = ob.shape_key_add(name=f'down{i}'); q = p.copy()
        for s in (-1, 1): m = side == s; q[m] = turn(p[m], form, s, -RAISE * i / n, w[m])
        key.data.foreach_set('co', q.astype(np.float32).ravel())
        a, b, c = 2 + (i - 1) * 6, 2 + i * 6, 2 + (i + 1) * 6
        for fr, v in ((a, 0.), (b, 1.), (c, 1. if i == n else 0.)): key.value = v; key.keyframe_insert('value', frame=fr)
    for fc in curves(ob.data.shape_keys): 
        for q in fc.keyframe_points: q.interpolation = 'LINEAR'
    return ob
def curves(keys):
    act = keys.animation_data.action
    if hasattr(act, 'fcurves'): return list(act.fcurves)
    return [f for layer in act.layers for strip in layer.strips for bag in strip.channelbags for f in bag.fcurves]

def neckline(form, front, side, back, width):
    """How far a point lies outside the neck opening. Positive is cloth."""
    def field(p):
        x, y, z = p.T; a = np.arctan2(x, -(z + .006)); c = np.cos(a); drop = np.where(c > 0, mix(side, front, abs(c) ** 1.6), mix(side, back, abs(c) ** 1.4)); r = np.hypot(x / width, (z + .006) / (width * .92))
        return np.where(y > 1.30, np.minimum(np.maximum((r - 1) * .09, drop - y), .05), .05)
    return field

def garment(form, body, arms, hem, cuff, neck, voxel=.0115, slit=None, frames=42, sim={}, front=None, under=None):
    """body: (height, half width, half depth, middle) rows. arms: (height, half width, half depth) rows or None."""
    t0 = time.time(); ob = solid('shell', [tube([(0, y, c, x, z) for y, x, z, c in dense(body)], 40, .9)] + raised_arm(form, dense(arms), 22), voxel, 8)
    p, f = k.coords(ob), k.triangles(ob); bpy.data.objects.remove(ob)
    w, side = arm_share(p, form); p, f = clip(p, f, np.where(w > .5, 1., p[:, 1] - hem(p) if callable(hem) else p[:, 1] - hem))
    d = np.full(len(p), 1.)
    w, side = arm_share(p, form)
    for s in (-1, 1): t, _ = along(p, form, s); m = (w > .5) & (side == s); d[m] = (1.392 - cuff) - t[m]
    p, f = clip(p, f, d); p, f = clip(p, f, neck(p)); p, f = largest(p, f)
    if slit:
        top, wide = slit; m = p[:, 1]; gap = np.where(m < top, wide * smooth(top, top - .06, m), -1.); w, _ = arm_share(p, form); p, f = clip(p, f, np.where(w > .3, 1., abs(p[:, 2] - .012) - gap)); p, f = largest(p, f)
    if front: a = np.arctan2(p[:, 0], -(p[:, 2] + .004)); w, _ = arm_share(p, form); p, f = clip(p, f, np.where(w > .3, .2, (abs(a) - front(p[:, 1])) * .14)); p, f = largest(p, f)
    p = even(p, f, 6); w, side = arm_share(p, form); man = posed_figure(form)
    edge = neck(p); pin = smooth(.012, .0, edge) * (p[:, 1] > 1.38); worn = [man]
    if under: u = recall(under); worn.append(k.make('under', lift_out(u['p'], u['f'], .002), u['f']))
    q = drape(p, f, worn, frames, pin, **sim)
    print('DRAPE', len(p), f'{time.time() - t0:.1f}s', flush=True); s = bpy.context.scene; s.frame_set(frames); rest = figure(form); [bpy.data.objects.remove(o) for o in worn]
    return dict(form=form, raised=p, p=q, f=f, arm=w, side=side, figure=(k.coords(rest), k.triangles(rest)), hem=hem, cuff=cuff)

def scale_rows(rows, x, z): return [(r[0], r[1] * x, r[2] * z, *r[3:]) for r in rows]
def shoes_under(form):
    """Something solid for a trouser hem to break over."""
    L = load('limbs'); w = {WOMAN: .93, MAN: 1., LARGE: 1.05}[form]; out = []
    for s in (-1, 1):
        p, f = L.loaf(L.LAST, .006, tall=1.04); q, g = L.ankle(.26, 1.06)
        for a, b in ((p, f), (q, g)): a = a * w; a[:, 0] = a[:, 0] * s + s * .089 * W[form]; out.append((a, [t[::-1] for t in b] if s < 0 else b))
    return solid('shoes', out, .0075, 3)
def legwear(form, legs, hem, waist=.945, loose=.008, frames=40, sim={}, voxel=.0105):
    """Both legs and the seat in one piece. legs: (height, half width, half depth, centre z)."""
    t0 = time.time(); hips = [(y, x + loose, z + loose, c) for y, x, z, c in TORSO[form] if .73 < y < 1.03]; t = [tube([(0, y, c, x, z) for y, x, z, c in dense(hips)], 40, .92)]
    for s in (-1, 1): t.append(tube([(s * (.089 * W[form] + .004), y, c, x, z) for y, x, z, c in dense(legs)], 26))
    ob = solid('shell', t, voxel, 7); p, f = k.coords(ob), k.triangles(ob); bpy.data.objects.remove(ob); p, f = clip(p, f, p[:, 1] - hem); p, f = clip(p, f, waist - p[:, 1]); p, f = largest(p, f); p = even(p, f, 6)
    body = figure(form); feet = shoes_under(form); q = drape(p, f, [body, feet], frames, smooth(waist - .012, waist, p[:, 1]), **sim); rest = (k.coords(body), k.triangles(body)); shoe = (k.coords(feet), k.triangles(feet))
    print('LEGS', len(p), f'{time.time() - t0:.1f}s', flush=True); return dict(form=form, start=p, p=q, f=f, figure=rest, shoe_p=shoe[0], shoe_f=shoe[1], hem=hem, waist=waist)

def show(g, extra=(), path='tmp/portrait/shots/cloth', views=None, soft=1):
    q, t, n = fine(g['p'], g['f'], soft) if 'f' in g else g; k.make('show', q, t)
    for e in extra: k.make('x', *e)
    k.preview(path, views or [((0, 1.1, -2.6), (0, 1.0, 0), 34), ((-1.7, 1.15, -2.0), (0, 1.0, 0), 34), ((-.3, 1.2, 2.6), (0, 1.0, 0), 34), ((-.75, 1.4, -1.0), (0, 1.22, 0), 34)], (440, 620), 24)

SALWAR = [(.050, .042, .052, .004), (.15, .049, .056, .000), (.25, .060, .064, .002), (.38, .066, .072, .004), (.47, .067, .074, .002), (.62, .073, .084, .004), (.72, .080, .094, .007), (.80, .086, .102, .010), (.86, .086, .104, .012)]
TROUSER = [(.040, .064, .078, .010), (.15, .062, .074, .006), (.25, .062, .073, .004), (.38, .065, .076, .004), (.47, .067, .078, .002), (.62, .074, .089, .004), (.72, .081, .099, .007), (.80, .087, .106, .010), (.86, .089, .109, .012)]
KAMEEZ = [(.50, .232, .160, .014), (.62, .222, .152, .014), (.74, .206, .144, .014), (.87, .188, .136, .013), (.94, .172, .126, .009), (1.02, .146, .108, .000), (1.08, .138, .104, -.004), (1.15, .143, .110, -.010),
    (1.22, .152, .126, -.017), (1.27, .156, .127, -.017), (1.32, .160, .115, -.009), (1.36, .164, .105, -.008), (1.388, .157, .096, -.008), (1.408, .137, .086, -.008), (1.425, .108, .076, -.009), (1.441, .082, .069, -.010), (1.460, .066, .065, -.012)]
PANJABI = [(.53, .228, .162, .008), (.62, .219, .156, .010), (.74, .205, .146, .012), (.87, .187, .134, .012), (.94, .178, .126, .008), (1.02, .168, .117, .000), (1.08, .166, .116, -.002), (1.15, .171, .121, -.006),
    (1.22, .182, .128, -.008), (1.27, .188, .131, -.008), (1.32, .192, .128, -.004), (1.36, .194, .120, -.007), (1.390, .186, .109, -.008), (1.410, .162, .097, -.008), (1.427, .124, .084, -.008), (1.443, .090, .075, -.010), (1.460, .074, .072, -.012)]
LONG = [(.76, .048, .054), (.80, .049, .055), (.95, .053, .058), (1.09, .056, .061), (1.20, .059, .065), (1.30, .063, .069), (1.342, .060, .067), (1.376, .049, .056), (1.394, .034, .040), (1.405, .014, .018)]
SHORT = [(1.06, .068, .074), (1.15, .067, .073), (1.22, .066, .073), (1.30, .066, .073), (1.342, .061, .068), (1.376, .050, .057), (1.394, .034, .041), (1.405, .014, .018)]
LEATHER = [(.86, .058, .063), (.945, .060, .065), (1.02, .060, .065), (1.09, .060, .066), (1.20, .063, .069), (1.30, .068, .075), (1.342, .065, .072), (1.378, .053, .060), (1.397, .036, .042), (1.408, .016, .020)]
def widen(rows, d): return [(r[0], r[1] + d, r[2] + d, *r[3:]) for r in rows]
def big(rows): return [(y, x * 1.13, z * (1.14 + .14 * np.exp(-((y - 1.04) / .16) ** 2)), c - .016 * np.exp(-((y - 1.04) / .14) ** 2)) for y, x, z, c in rows]
def tails(y, d):
    """A shirt tail: longer in front and behind, cut up at the sides."""
    return lambda p: y + d * np.cos(2 * np.arctan2(p[:, 0], -p[:, 2])) * -1
SOFT, CRISP, HIDE = dict(tension=15., bend=.22, shrink=-.03, mass=.22), dict(tension=18., bend=.5, shrink=-.02, mass=.24), dict(tension=38., bend=5.5, shrink=-.045, mass=.55, gap=.005)
def men(form, kind):
    fit = big if form == LARGE else (lambda r: r); arm = (lambda r: scale_rows(r, 1.12, 1.12)) if form == LARGE else (lambda r: r); under = 'trouser-large' if form == LARGE else 'trouser'; wide = 1.12 if form == LARGE else 1.
    if kind == 'panjabi': return garment(form, fit(PANJABI), arm(LONG), .58, .812, neckline(form, 1.436, 1.448, 1.448, .078 * wide), slit=(.76, .009), under=under, sim=SOFT)
    if kind == 'shirt': return garment(form, fit([r for r in PANJABI if r[0] > .72]), arm(SHORT), tails(.872, .014), 1.135, neckline(form, 1.432, 1.446, 1.448, .078 * wide), under=under, sim=CRISP)
    if kind == 'resort': return garment(form, fit(widen([r for r in PANJABI if r[0] > .72], .004)), arm(SHORT), .858, 1.128, neckline(form, 1.436, 1.446, 1.448, .080 * wide), under=under, sim=SOFT, front=lambda y: .004 + .50 * smooth(1.235, 1.43, y))
    if kind == 'jacket': return garment(form, widen([r for r in PANJABI if r[0] > .72], .010), LEATHER, .896, .938, neckline(form, 1.436, 1.450, 1.452, .080), under=under, sim=HIDE, front=lambda y: .139 + .363 * smooth(.888, 1.413, y))
    if kind == 'tee': return garment(form, widen([r for r in PANJABI if r[0] > .72], -.008), SHORT, .865, 1.16, neckline(form, 1.402, 1.44, 1.44, .074), sim=SOFT, frames=40)
def kameez():
    arms = [(.76, .040, .046), (.80, .041, .047), (.95, .046, .050), (1.09, .049, .053), (1.20, .049, .054), (1.30, .052, .058), (1.342, .051, .057), (1.374, .042, .048), (1.392, .028, .034), (1.402, .012, .016)]
    return garment(WOMAN, KAMEEZ, arms, .545, .81, neckline(WOMAN, 1.408, 1.452, 1.446, .076), slit=(.80, .010), under='salwar', sim=dict(tension=14., bend=.12, shrink=-.035, mass=.2))

# Orna ---------------------------------------------------------------------
def rail(points, n):
    """Even steps along a smooth curve through the points."""
    p = np.array(points, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1) ** .5)]; t = np.linspace(0, d[-1], 600); out = np.zeros((600, p.shape[1]))
    for i in range(len(p) - 1):
        m = (t >= d[i]) & (t <= d[i + 1]); u = (t[m] - d[i]) / (d[i + 1] - d[i]); a, b, c, e = p[max(i - 1, 0)], p[i], p[i + 1], p[min(i + 2, len(p) - 1)]
        out[m] = .5 * ((2 * b) + (c - a) * u[:, None] + (2 * a - 5 * b + 4 * c - e) * u[:, None] ** 2 + (3 * b - a - 3 * c + e) * u[:, None] ** 3)
    L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(out[:, :3], axis=0), axis=1))]; q = np.linspace(0, L[-1], n); return np.stack([np.interp(q, L, out[:, j]) for j in range(p.shape[1])], 1), L[-1]
def orna(under, inner, outer, nu=170, nv=30, pleats=5.5, depth=.013, frames=46, fall=.05):
    """A soft U over the chest with both ends behind the shoulders. `inner` runs beside the neck and `outer`
    along the lower edge, both from the left end behind to the right end behind."""
    a, _ = rail(inner, nu); b, L = rail(outer, nu); V = np.linspace(0, 1, nv); P = a[:, None] + (b - a)[:, None] * V[None, :, None]
    u = np.linspace(0, 1, nu); tan = np.gradient((a + b) / 2, axis=0); out = unit(np.cross(tan, b - a)); mid = (a + b) / 2; flip = np.sign(np.einsum('ij,ij->i', out, mid - np.array([0, 0, 0]) * 1. - np.stack([np.zeros(nu), mid[:, 1] - .02, np.zeros(nu)], 1))); out = out * np.where(flip == 0, 1, flip)[:, None]
    phase = 2 * pi * pleats * V[None] + .9 * np.sin(u * 9)[:, None] + .5 * np.sin(u * 23)[:, None]; flat = np.exp(-((mid[:, 2] - .012) / .04) ** 2) * (mid[:, 1] > 1.3); P = P + out[:, None] * ((depth * (1 - .72 * flat))[:, None] * (1 + np.sin(phase)) + .012 - .006 * flat[:, None])[..., None]
    p = P.reshape(-1, 3); f = np.array([(i * nv + j, i * nv + j + 1, (i + 1) * nv + j) for i in range(nu - 1) for j in range(nv - 1)] + [(i * nv + j + 1, (i + 1) * nv + j + 1, (i + 1) * nv + j) for i in range(nu - 1) for j in range(nv - 1)])
    # Held where it lies on the shoulders, free everywhere else.
    top = np.repeat(np.exp(-((mid[:, 2] - .012) / .018) ** 2) * (mid[:, 1] > 1.3), nv); q = drape(p, f, under, frames, top, tension=9., bend=.03, shrink=-.01, mass=.12, gap=.003, friction=20.)
    U, Q = np.meshgrid(u, V, indexing='ij'); return dict(p=q, f=f, u=U.ravel(), v=Q.ravel(), length=L)
def chest_orna(under):
    """Both edges: (x, y, z) from behind the left shoulder, over the chest, to behind the right."""
    inner = [(.070, .86, .175), (.072, 1.10, .150), (.074, 1.32, .125), (.076, 1.425, .066), (.078, 1.449, .010), (.074, 1.430, -.055), (.050, 1.385, -.115), (.0, 1.345, -.140),
             (-.050, 1.385, -.115), (-.074, 1.430, -.055), (-.078, 1.449, .010), (-.076, 1.425, .066), (-.074, 1.32, .125), (-.072, 1.10, .150), (-.070, .93, .170)]
    outer = [(.205, .84, .165), (.200, 1.09, .135), (.190, 1.31, .115), (.170, 1.390, .062), (.162, 1.408, .008), (.156, 1.375, -.072), (.105, 1.265, -.165), (.0, 1.200, -.185),
             (-.105, 1.265, -.165), (-.156, 1.375, -.072), (-.162, 1.408, .008), (-.170, 1.390, .062), (-.190, 1.31, .115), (-.200, 1.09, .135), (-.205, .91, .160)]
    return orna(under, inner, outer)

# Finish -------------------------------------------------------------------
def sample(p, f, q, *values):
    """Read numbers of a detailed surface at the nearest point to each vertex of another."""
    t = k.tree(p, f); out = [np.zeros((len(q),) + np.shape(v)[1:]) for v in values]
    for i, x in enumerate(q):
        hit, _, j, _ = t.find_nearest(Vector(x)); tri = f[j]; w = k.barycentric(np.array(hit), *p[tri])
        for o, v in zip(out, values): o[i] = w[0] * v[tri[0]] + w[1] * v[tri[1]] + w[2] * v[tri[2]]
    return out if len(out) > 1 else out[0]
def cut_uv(f, corner, period=None):
    """Split vertices wherever the pattern does not continue across an edge."""
    uv = corner.copy()
    if period:
        u = uv[..., 0]; far = u.max(1, keepdims=True) - u > period / 2; uv[..., 0] = np.where(far, u + period, u)
    key = {}; back, F, U = [], np.empty_like(f), []
    for i in range(len(f)):
        for c in range(3):
            q = (int(f[i, c]), round(uv[i, c, 0], 3), round(uv[i, c, 1], 3))
            if q not in key: key[q] = len(back); back.append(q[0]); U.append(uv[i, c])
            F[i, c] = key[q]
    return np.array(back), F, np.array(U)
def upright(p, f, n):
    """In a tight fold the nearest cloth may be the next layer, facing the other way. Trust the thinned surface there."""
    c = np.cross(p[f[:, 1]] - p[f[:, 0]], p[f[:, 2]] - p[f[:, 0]]); own = np.zeros_like(p)
    for j in range(3): np.add.at(own, f[:, j], c)
    own = unit(own); wrong = (own * n).sum(1) < .3; return np.where(wrong[:, None] & (abs(own).sum(1) > .5)[:, None], own, n)
def store(pack, part, p, f, n, uv, joint='body', kind='cloth', **attrs):
    n = upright(p, f, n)
    ob = k.make(f'{pack} {part}', p, f); ob['pack'] = pack; ob['part'] = part; ob['kind'] = kind; ob['joint'] = joint
    for i, a in enumerate(('nx', 'ny', 'nz')): k.attribute(ob, a, n[:, i])
    if uv is not None: k.attribute(ob, 'u', uv[:, 0]); k.attribute(ob, 'v', uv[:, 1])
    for name, v in attrs.items(): k.attribute(ob, name, v)
    return ob
def light(p, n, blockers, wide=.07, small=.014, both=False):
    a = k.occlusion(p, n, blockers, wide, both, .0016); b = k.occlusion(p, n, blockers, small, both, .0009); return np.clip(a ** .8 * b ** .5, .12, 1)
def finish(g, pack, part, budget, bands=(), over=None, soft=1, tile=(4., 3.1, 1.4)):
    """Reduce one garment, split off its bands of trim and store it. `bands`: (name, field on (raised, sleeve, side))."""
    form = g['form']; q, t, n = fine(g['p'], g['f'], soft); raised = fine(g['raised'], g['f'], soft)[0]; w, side = arm_share(raised, form)
    e = np.zeros(len(q)); e[np.unique(border(q, t))] = 1; e = k.relax(e, t, 3, .6); chest = smooth(1.05, 1.2, q[:, 1]) * (1 - w) * .25
    tp, tf, _ = thin(q, t, n, budget, np.clip(e * 2 + chest, 0, 1)); rest = [('', tp, tf)]
    for name, field in bands:
        _, bp, bf = rest.pop(0); r = sample(q, t, bp, raised); a, sd = arm_share(r, form); d = field(r, a, sd); rest.insert(0, ('', *clip(bp, bf, d, snap=.2)))
        if (d < 0).any(): rest.append((name, *clip(bp, bf, -d, snap=.2)))
    blockers = [k.tree(q, t)]; extra = [k.tree(*over)] if over is not None else None
    for name, bp, bf in rest:
        # Cut along the armhole first, so that the seam in the weave is a clean curve.
        a, _ = arm_share(sample(q, t, bp, raised), form); parts, ps, ns, arms = [], [], [], []
        for on in (False, True):
            d = (a - .5) * (.08 if on else -.08)
            if not (d > 1e-6).any(): continue
            cp, cf = clip(bp, bf, d, snap=.25)
            if not len(cf): continue
            r, nn = sample(q, t, cp, raised, n); w_, sd = arm_share(r, form)
            if on:
                s_ = np.where(sd >= 0, 1, -1); tt = np.zeros(len(r)); ph = np.zeros(len(r))
                for s in (-1, 1):
                    m = s_ == s; L, v = along(r[m], form, s); ax, az = arm_axis(form, 1.392 - L); tt[m] = L; ph[m] = np.arctan2(v[:, 2] + .001 - az, s * (v[:, 0] - (s * ax - pivot(form, s)[0])))
                # Sleeves are sewn along the inside of the arm.
                src, per = np.stack([(ph + pi) / (2 * pi) * tile[2], 9 - tt * tile[1]], 1), tile[2]
            else: th = np.arctan2(r[:, 0], -(r[:, 2] - .002)); th = np.where(th < 0, th + 2 * pi, th); src, per = np.stack([th / (2 * pi) * tile[0], r[:, 1] * tile[1]], 1), tile[0]
            back, F, U = cut_uv(cf, src[cf], per); parts.append((F, U)); ps.append(cp[back]); ns.append(unit(nn)[back]); arms.append(w_[back])
        off = np.cumsum([0] + [len(x) for x in ps]); F = np.concatenate([x[0] + o for x, o in zip(parts, off)]); U = np.concatenate([x[1] for x in parts]); P, nn = np.concatenate(ps), np.concatenate(ns)
        shade = light(P, nn, blockers); at = dict(shade=shade, arm=np.concatenate(arms))
        if extra: at['weight'] = np.minimum(shade, light(P, nn, blockers + extra, .06, .02))
        store(pack, part + ('-' + name if name else ''), P, F, nn, U, **at)
        print('PART', pack, part, name or 'main', len(F), len(P), flush=True)
def finish_legs(g, pack, part, budget, over=None, tile=(3., 3.1)):
    q, t, n = fine(g['p'], g['f'], 1); start = fine(g['start'], g['f'], 1)[0]; e = np.zeros(len(q)); e[np.unique(border(q, t))] = 1; e = k.relax(e, t, 3, .6)
    look = np.clip(e * (q[:, 1] < .3) * 1.6 + .30 * smooth(.55, .35, q[:, 1]), 0, 1); tp, tf, _ = thin(q, t, n, budget, look); r, nn = sample(q, t, tp, start, n); nn = unit(nn); form = g['form']
    s_ = np.where(r[:, 0] >= 0, 1., -1.); ph = np.arctan2(r[:, 2] - .004, (r[:, 0] - s_ * .089 * W[form]) * s_); uv = np.stack([(ph + pi) / (2 * pi) * tile[0] + 4 * (s_ > 0), r[:, 1] * tile[1]], 1); side = (r[tf][:, :, 0].mean(1) >= 0)
    parts = [cut_uv(tf[pick], uv[tf[pick]] * 1. + 0, tile[0]) for pick in (side, ~side) if pick.any()]; back = np.concatenate([x[0] for x in parts]); off = np.cumsum([0] + [len(x[0]) for x in parts]); F = np.concatenate([x[1] + o for x, o in zip(parts, off)]); U = np.concatenate([x[2] for x in parts])
    b = [k.tree(q, t)] + ([k.tree(*over)] if over is not None else []); shade = light(tp, nn, b); store(pack, part, tp[back], F, nn[back], U, shade=shade[back]); print('PART', pack, part, len(F), len(back), flush=True)
def finish_koti(g, pack, budget):
    """A waistcoat over a kurta: the same drape without sleeves, set a little further out."""
    q, t, n = fine(g['p'], g['f'], 2); raised = fine(g['raised'], g['f'], 2)[0]; w, side = arm_share(raised, g['form'], (-.030, .020)); a = np.arctan2(q[:, 0], -q[:, 2])
    e = np.minimum((.5 - k.relax(w, t, 4, .5)) * .05, q[:, 1] - (.944 + .026 * np.cos(2 * a))); p, f = clip(q, t, e); p, f = largest(p, f); rim = np.zeros(len(p)); rim[np.unique(border(p, f))] = 1; soft = np.clip(k.relax(rim, f, 3, .6), 0, 1); m, r = sample(q, t, p, n, raised); m = unit(k.relax(m, f, 3, .5)); p = p + m * (.0085 * (1 - .25 * soft))[:, None]
    p = k.relax(p, f, 4, .4, rim); o = k.make('n', p, f); hn = k.normals(o); bpy.data.objects.remove(o); tp, tf, nn = thin(p, f, hn, budget, rim * .8); r = sample(p, f, tp, r); th = np.arctan2(r[:, 0], -(r[:, 2] - .002)); th = np.where(th < 0, th + 2 * pi, th); uv = np.stack([th / (2 * pi) * 4, r[:, 1] * 3.1], 1)
    shade = light(tp, nn, [k.tree(p, f)]); back, F, U = cut_uv(tf, uv[tf], 4.); store(pack, 'koti', tp[back], F, nn[back], U, shade=shade[back], arm=np.zeros(len(back))); print('PART', pack, 'koti', len(F), len(back), flush=True)
def finish_front(g, pack, part, budget, over):
    """Only the strip that shows between the open fronts of a jacket."""
    q, t, n = fine(g['p'], g['f'], 1); a = np.arctan2(q[:, 0], -q[:, 2]); q2, t2 = clip(q, t, np.minimum(1.02 - abs(a), .062 + .05 * smooth(1.40, 1.2, q[:, 1]) + .03 - abs(q[:, 0])) * .12); q2, t2 = largest(q2, t2); n2 = unit(sample(q, t, q2, n)); q2 = q2 + n2 * .0035; e = np.zeros(len(q2)); e[np.unique(border(q2, t2))] = 1
    tp, tf, nn = thin(q2, t2, n2, budget, e * (q2[:, 1] > 1.38)); shade = light(tp, nn, [k.tree(q, t), k.tree(*over)]); store(pack, part, tp, tf, nn, np.stack([tp[:, 0] * 4, tp[:, 1] * 3.1], 1), shade=shade); print('PART', pack, part, len(tf), len(tp), flush=True)
def finish_orna(g, under, pack, part, budget, joint='body', edge=.045, soft=0):
    q, t, n = fine(g['p'], g['f'], soft); u, v = g['u'], g['v']; src = k.make('uv', np.stack([u, v, u * 0], 1), g['f']); m = src.modifiers.new('s', 'SUBSURF'); m.levels = 1; m.subdivision_type = 'SIMPLE'; k.apply(src); uv = k.coords(src)[:, :2]; bpy.data.objects.remove(src)
    e = np.zeros(len(q)); e[np.unique(border(q, t))] = 1; e = k.relax(e, t, 2, .6); tp, tf, _ = thin(q, t, n, budget, np.clip(e * .45, 0, 1)); U = sample(q, t, tp, uv)
    d = np.minimum(np.minimum(U[:, 1], 1 - U[:, 1]) * .62, np.minimum(U[:, 0], 1 - U[:, 0]) * g['length']) - edge * .62; blockers = [k.tree(q, t)] + [k.tree(*x) for x in under]
    for name, bp, bf in (('', *clip(tp, tf, d, snap=.2)), ('border', *clip(tp, tf, -d, snap=.2))):
        U, nn = sample(q, t, bp, uv, n); nn = upright(bp, bf, unit(nn)); store(pack, part + ('-' + name if name else ''), bp, bf, nn, np.stack([U[:, 1] * 2., U[:, 0] * g['length'] * 3.2], 1), joint, shade=light(bp, nn, blockers, .05, .012, True)); print('PART', pack, part, name or 'main', len(bf), len(bp), flush=True)

# Store --------------------------------------------------------------------
import os
CACHE = 'tmp/portrait/build'
def keep(name, g):
    os.makedirs(CACHE, exist_ok=True); flat = {}
    for key, v in g.items():
        if key == 'figure': flat['figure_p'], flat['figure_f'] = v
        elif not callable(v): flat[key] = v
    np.savez_compressed(f'{CACHE}/{name}.npz', **flat); return g
def settle(g):
    """Raised arms leave spare cloth over the shoulder once they come down. Press it back towards the
    body there, so a sleeve head follows the shoulder instead of standing above it."""
    if 'raised' not in g or 'arm' not in g or 'figure' not in g: return g
    form, p, f = g['form'], g['p'].copy(), g['f']; t = k.tree(*g['figure']); w = W[form]; zone = smooth(1.21, 1.30, p[:, 1]) * smooth(.095 * w, .150 * w, abs(p[:, 0]))
    def press(p, base, keep, low):
        for i in np.nonzero(zone > .01)[0]:
            at, n, _, d = t.find_nearest(Vector(p[i])); at, n = np.array(at), np.array(n); d = d if (p[i] - at) @ n > 0 else -d; way = unit(p[i] - at) if d > .004 else n
            want = max(low, d if d < base else base + keep * (d - base)); p[i] += (at + way * want - p[i]) * zone[i]
        return p
    p = press(p, .0055, .20, .003); hold = 1 - zone
    for _ in range(3): p = k.relax(p, f, 2, .5, hold); p = press(p, .008, .5, .0035)
    g['p'] = p; return g
def recall(name): return settle(load_drape(name))
def load_drape(name):
    d = dict(np.load(f'{CACHE}/{name}.npz')); g = {a: (b.item() if b.shape == () else b) for a, b in d.items()}
    if 'figure_p' in g: g['figure'] = (g.pop('figure_p'), g.pop('figure_f'))
    return g
def dress_set(name):
    if name == 'kameez': return keep('kameez', kameez())
    if name == 'salwar': return keep('salwar', legwear(WOMAN, SALWAR, .092, sim=dict(tension=12., bend=.10, shrink=-.055, mass=.2)))
    if name == 'trouser': return keep('trouser', legwear(MAN, TROUSER, .074, sim=dict(tension=18., bend=.5, shrink=-.03, mass=.28)))
    if name == 'trouser-large': return keep('trouser-large', legwear(LARGE, scale_rows(TROUSER, 1.10, 1.10), .074, sim=dict(tension=18., bend=.5, shrink=-.03, mass=.28)))
    if name.split('-')[0] in ('panjabi', 'shirt', 'resort', 'jacket', 'tee'): return keep(name, men(LARGE if 'large' in name or name == 'resort' else MAN, name.split('-')[0]))
    if name == 'orna':
        g = recall('kameez'); return keep('orna', chest_orna([k.make('under', g['p'], g['f']), k.make('figure', *g['figure'])]))
def band(kind, form, at, width):
    """Trim: how far inside an edge a point of the raised garment lies."""
    if kind == 'hem': return lambda r, a, sd: np.where(a > .5, .1, r[:, 1] - at - width)
    if kind == 'cuff':
        def cuff(r, a, sd):
            t = np.zeros(len(r))
            for s in (-1, 1): m = np.sign(sd + .1) == s; t[m] = along(r[m], form, s)[0]
            return np.where(a > .5, 1.392 - at - width - t, .1)
        return cuff
    return lambda r, a, sd: at(r) - width
def collar_of(form, front, side, back, width): return neckline(form, front, side, back, width * (1.12 if form == LARGE else 1))
def assemble(pack):
    if pack in ('wear-man', 'wear-large'):
        form, end = (MAN, '') if pack == 'wear-man' else (LARGE, '-large'); g, h, l = recall('panjabi' + end), recall('shirt' + end), recall('trouser' + end)
        finish(g, pack, 'panjabi', 4600, [('hem', band('hem', form, g['hem'], .020)), ('cuff', band('cuff', form, g['cuff'], .020))])
        finish(h, pack, 'shirt', 3600, [('cuff', band('cuff', form, h['cuff'], .024))])
        finish_legs(l, pack, 'trouser', 2300); finish_koti(g, pack, 1500)
    if pack == 'wear-rafi':
        g, h = recall('jacket'), recall('tee'); finish(g, pack, 'jacket', 5400, [('cuff', band('cuff', MAN, g['cuff'], .030))]); finish_front(h, pack, 'tee', 520, fine(g['p'], g['f'])[:2])
    if pack == 'wear-babu': g = recall('resort'); finish(g, pack, 'resort', 4200, [('cuff', band('cuff', LARGE, g['cuff'], .022))])
    if pack == 'wear-woman':
        g, o = recall('kameez'), recall('orna'); neck = neckline(WOMAN, 1.408, 1.452, 1.446, .076)
        finish(g, pack, 'kameez', 5200, [('hem', band('hem', WOMAN, g['hem'], .026)), ('cuff', band('cuff', WOMAN, g['cuff'], .020)), ('neck', band('neck', WOMAN, neck, .010))], over=fine(o['p'], o['f'])[:2])
        finish_orna(o, [fine(g['p'], g['f'])[:2]], pack, 'orna', 3000); finish_koti(g, pack, 1500); finish_legs(recall('salwar'), pack, 'salwar', 2300, over=fine(g['p'], g['f'])[:2])
if __name__ == '__main__' and '--' in sys.argv:
    args = sys.argv[sys.argv.index('--') + 1:]
    if args[0] == 'pack':
        k.fresh(); names = args[1].split(',')
        for name in names: assemble(name)
        for o in [o for o in bpy.data.objects if 'pack' not in o]: bpy.data.objects.remove(o)
        bpy.context.preferences.filepaths.save_version = 0
        for name in names:
            # One source file per wardrobe, so each can be opened and changed alone.
            others = [o for o in bpy.data.objects if o['pack'] != name]; ids = {o.name for o in others}
            bpy.data.libraries.write(os.path.abspath(f'art/portraits/{name}.blend'), {o for o in bpy.data.objects if o.name not in ids}, compress=True)
        load('export').export()
    else:
        for name in args[0].split(','): k.fresh(); g = dress_set(name)
    if '--show' in args:
        # Outfits side by side: a+b,c+d
        k.fresh(); outfits = args[args.index('--show') + 1].split(','); span = .72
        for i, outfit in enumerate(outfits):
            x = np.array([(i - (len(outfits) - 1) / 2) * -span, 0, 0])
            for j, name in enumerate(outfit.split('+')):
                g = recall(name); q, t, _ = fine(g['p'], g['f'], 1); k.make(name, q + x, t)
                if not j: k.make('figure', g['figure'][0] + x, g['figure'][1])
                if 'shoe_p' in g: k.make('shoe', g['shoe_p'] + x, g['shoe_f'])
        size = (280 * len(outfits), 640)
        for name, side in (('cloth', -1), ('cloth-back', 1)): k.preview('tmp/portrait/shots/' + name, [((side * .12 * len(outfits), 1.0, side * 7.), (0, .74, 0), 13.4)], size, 14)
