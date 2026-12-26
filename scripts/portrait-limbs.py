"""Hands and footwear shared by the whole cast, for the wearer's right side.

    blender -b --factory-startup --python scripts/portrait-limbs.py -- [--show]

Feet stand at the origin: z runs from the toes (negative) to the heel, x away
from the other foot, y up from the ground. The game mirrors and scales them.
"""
import importlib.util, os, sys, time
sys.dont_write_bytecode = True
import numpy as np
from math import pi, sin, cos
def load(name):
    if name in sys.modules: return sys.modules[name]
    s = importlib.util.spec_from_file_location(name, f'scripts/portrait-{name}.py'); m = importlib.util.module_from_spec(s); sys.modules[name] = m; s.loader.exec_module(m); return m
C = load('cloth'); k = C.k; import bpy
from mathutils import Vector
smooth, mix, unit = k.smooth, k.mix, k.unit

# The last ----------------------------------------------------------------
# z, middle x, half width, height
LAST = [(.079, .000, .016, .034), (.070, .000, .025, .060), (.052, .000, .0300, .082), (.030, .001, .0315, .098), (.005, .001, .0318, .100), (-.022, .001, .0335, .090), (-.050, .000, .0375, .074),
    (-.080, -.001, .0435, .058), (-.105, -.002, .0475, .046), (-.128, -.003, .0465, .037), (-.148, -.005, .0410, .031), (-.165, -.009, .0320, .026), (-.177, -.012, .0200, .020)]
TOES = [(-.030, -.182, .0128), (-.010, -.183, .0090), (.0055, -.174, .0084), (.0195, -.162, .0080), (.0325, -.147, .0082)]
def loaf(rows, grow=0., flat=0., n=36, tall=1.):
    """A closed loft along z whose underside stays level."""
    rows = np.array(sorted(rows)); z = np.linspace(rows[0, 0] - grow, rows[-1, 0] + grow, 46); q = np.interp(z, np.linspace(rows[0, 0] - grow, rows[-1, 0] + grow, 200), np.linspace(rows[0, 0], rows[-1, 0], 200))
    cx, w, h = (np.interp(q, rows[:, 0], rows[:, i]) for i in (1, 2, 3)); w = w + grow; h = h * tall + grow; a = np.arange(n) / n * 2 * pi; P = []
    for i in range(len(z)):
        c, s = np.cos(a), np.sin(a); up = np.clip(s, 0, 1); lean = 1 - .42 * up ** 1.5
        x = cx[i] + np.sign(c) * abs(c) ** .82 * w[i] * lean; y = np.where(s > 0, .010 + (h[i] - .010) * up ** .92, .010 * (1 - abs(s) ** .45)) - flat; P.append(np.stack([x, y, np.full(n, z[i])], 1))
    m = len(z); f = [(j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n) for j in range(m - 1) for i in range(n)] + [tuple(range(n)), tuple((m - 1) * n + i for i in range(n))[::-1]]
    return np.concatenate(P), f
def capsule(a, b, ra, rb, n=14, m=9):
    a, b = np.array(a, float), np.array(b, float); d = unit(b - a); e = unit(np.cross(d, [0, 1, .01])); g = np.cross(e, d); P = []
    for t in np.linspace(-pi / 2, 0, m)[1:]: P.append((a + d * sin(t) * ra, cos(t) * ra))
    for t in np.linspace(0, pi / 2, m)[:-1]: P.append((b + d * sin(t) * rb, cos(t) * rb))
    q = np.arange(n) / n * 2 * pi; V = np.concatenate([c + np.cos(q)[:, None] * e * r + np.sin(q)[:, None] * g * r for c, r in P]); M = len(P)
    return V, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(M - 1) for i in range(n)] + [tuple(range(n))[::-1], tuple((M - 1) * n + i for i in range(n))]
def ankle(top=.20, r=1.): return C.tube([(0, y, z, a * r, b * r) for y, z, a, b in ((.045, .012, .024, .034), (.075, .012, .029, .038), (.10, .010, .0300, .038), (.14, .004, .0320, .037), (.17, -.002, .036, .040), (top, -.006, .040, .044))], 22)
def foot():
    rows = [r for r in LAST if r[0] > -.135] + [(-.140, -.004, .036, .026), (-.148, -.004, .024, .020)]
    t = [loaf(rows), ankle()]
    for x, z, r in TOES: t.append(capsule((x * .92, .0125 + r * .55, -.118), (x, r * .98, z + r), r * 1.05, r))
    ob = C.solid('foot', t, .0032, 3); p = k.coords(ob); return ob
def outline(rows, grow, n=34):
    """The foot seen from above as a closed curve."""
    r = np.array(sorted(rows)); z = np.linspace(r[0, 0], r[-1, 0], 60); cx, w = np.interp(z, r[:, 0], r[:, 1]), np.interp(z, r[:, 0], r[:, 2])
    e = np.sqrt(np.clip(1 - ((z - z.mean()) / (np.ptp(z) / 2)) ** 8, 0, 1)); w = w * e; P = np.concatenate([np.stack([cx + w, z], 1), np.stack([cx - w, z], 1)[::-1]])
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.vstack([P, P[:1]]), axis=0), axis=1))]; q = np.linspace(0, d[-1], n, endpoint=False); Q = np.stack([np.interp(q, d, np.r_[P[:, i], P[0, i]]) for i in (0, 1)], 1)
    t = unit(np.roll(Q, -1, 0) - np.roll(Q, 1, 0)); return Q + np.stack([t[:, 1], -t[:, 0]], 1) * grow * (1 if (Q[:, 0] * np.roll(Q[:, 1], -1) - Q[:, 1] * np.roll(Q[:, 0], -1)).sum() > 0 else -1)
def slab(rows, grow, y0, y1, heel=0., bulge=.0015, waist=0.):
    """A sole with rolled edges. Hard, so it is built as rings instead of remeshed."""
    def ring(g, y):
        Q = outline(rows, g); a = np.clip((Q[:, 1] + .02) / .05, 0, 1); lift = heel * smooth(0, 1, a); return np.stack([Q[:, 0] * (1 - waist * np.exp(-((Q[:, 1] + .015) / .03) ** 2)), np.where(y > y0, y + lift, y), Q[:, 1]], 1)
    R = [ring(grow - .002, y0), ring(grow + bulge, mix(y0, y1, .45)), ring(grow - .0003, y1 - .001), ring(grow - .0045, y1)]; n = len(R[0]); P = np.concatenate(R + [R[0].mean(0)[None], R[-1].mean(0)[None]]); m = len(R)
    f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n) for j in range(m - 1) for i in range(n)] + [(j * n + i, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(m - 1) for i in range(n)]
    f += [(m * n, (i + 1) % n, i) for i in range(n)] + [(m * n + 1, (m - 1) * n + i, (m - 1) * n + (i + 1) % n) for i in range(n)]; f = np.array(f)
    a, b, c = P[f[:, 0]], P[f[:, 1]], P[f[:, 2]]; mid = np.array([P[:, 0].mean(), (y0 + y1) / 2, P[:, 2].mean()]); flip = np.einsum('ij,ij->i', np.cross(b - a, c - a), ((a + b + c) / 3 - mid) * np.array([1, 12, 1])) < 0; f[flip] = f[flip][:, ::-1]
    return P, f
def soft_normals(p, f, name='n'):
    o = k.make(name, p, f); n = k.normals(o); bpy.data.objects.remove(o); return n
def cut(ob, *fields):
    p, f = k.coords(ob), k.triangles(ob)
    for fn in fields: p, f = C.clip(p, f, fn(p), snap=.3)
    return p, f
def lift(p, f, amount, by=None):
    n = soft_normals(p, f) if by is None else by; return p + n * np.asarray(amount).reshape(-1, 1)
def add(part, p, f, budget, blockers, kind='leather', keep=None, colour=None, uv=None, wide=.05):
    n = soft_normals(p, f); hp, hf = p, f
    if budget and budget < len(f):
        e = np.zeros(len(p)); b = C.border(p, f)
        if len(b): e[np.unique(b)] = .8
        p, f, n = C.thin(p, f, n, budget, e if keep is None else np.maximum(e, keep))
    at = dict(shade=C.light(p, n, blockers, wide, .010))
    ob = C.store('limb', part, p, f, n, uv(p) if uv else None, 'body', kind, **at)
    if colour is not None:
        c = colour(p, n)
        for i, a in enumerate('rgb'): k.attribute(ob, a, np.clip(c[:, i], 0, 255))
    print('PART limb', part, len(f), len(p), flush=True); return ob

def shift(rows, dz=0., dx=0.): return [(z + dz, x + dx, w, h) for z, x, w, h in rows]
def sandals():
    ob = foot(); up = .016; p, f = k.coords(ob), k.triangles(ob); p = p + [0, up, 0]; ground = slab(LAST, .0065, .002, .0165, .007, waist=.06); hard = k.tree(*ground); body = k.tree(p, f); n = soft_normals(p, f)
    toes = smooth(-.13, -.15, p[:, 2]) * .9; nail = np.zeros(len(p))
    for x, z, r in TOES: nail = np.maximum(nail, np.exp(-(((p[:, 0] - x) / (r * .62)) ** 2 + ((p[:, 2] - (z + r * .55)) / (r * .75)) ** 2) ** 2) * smooth(.2, .6, n[:, 1]) * smooth(.012, .018, p[:, 1]))
    # Multipliers over the wearer's own skin: warm heels and joints, pale nails.
    def paint(q, m):
        na = C.sample(p, f, q, nail)[:, None]; warm = np.clip(np.exp(-((q[:, 2] - .07) / .02) ** 2) + smooth(-.12, -.17, q[:, 2]) * .6, 0, 1)[:, None]; base = 128 * np.array([.96, .93, .92]) * (1 + warm * np.array([.05, -.05, -.07]))
        return base * (1 - na) + na * 128 * np.array([1.34, 1.38, 1.42])
    q, t = C.clip(p, f, np.minimum(p[:, 1] - .010, .16 - p[:, 1])); add('sandal-foot', q, t, 620, [body, hard], 'skin', smooth(-.12, -.15, q[:, 2]) * .7, paint)
    # Straps are bands of the foot's own surface, lifted by the thickness of the leather.
    def band(field, thick=.0042):
        z = np.minimum(field(p), .112 - p[:, 1]); q, t = C.clip(p, f, z, snap=.35); m = C.sample(p, f, q, n); e = np.zeros(len(q)); e[np.unique(C.border(q, t))] = 1; e = k.relax(e, t, 2, .6); return lift(q, t, thick * (1 - .72 * np.clip(e, 0, 1)) + .0006, unit(m)), t
    x, y, z = p.T; over = smooth(.020, .026, y)
    chevron = lambda q: np.minimum(.0175 - abs(q[:, 2] + .093 + .30 * abs(q[:, 0] + .002) - .012), q[:, 1] - .017)
    cross = lambda q: np.minimum(.0085 - abs(q[:, 2] + .052 - .35 * abs(q[:, 0])), q[:, 1] - .017)
    heel = lambda q: np.minimum(.0062 - abs(q[:, 1] - .062 - .25 * (q[:, 2] - .06)), q[:, 2] + .012)
    s = [band(chevron), band(cross), band(heel)]; P, F = [], []; base = 0
    for q, t in s: P.append(q); F.append(t + base); base += len(q)
    add('sandal-strap', np.concatenate(P), np.concatenate(F), 520, [body, hard]); add('sandal-sole', *ground, None, [body]); bpy.data.objects.remove(ob)
    # The plain two-strap slipper that half of Dhaka wears.
    v = lambda q: np.minimum(.0066 - abs(abs(q[:, 0] + .018 * smooth(-.05, -.13, q[:, 2])) - .034 * smooth(-.145, -.045, q[:, 2]) ** .8 + .001), np.minimum(q[:, 1] - .017, np.minimum(-.030 - q[:, 2], q[:, 2] + .146)))
    q, t = band(v, .0055); add('slipper-strap', q, t, 300, [body, hard]); g = slab(LAST, .0065, .002, .0165, .004); add('slipper-sole', *g, None, [body])
def shoes():
    toe = [r for r in LAST if r[0] > -.17] + [(-.176, -.010, .024, .026), (-.184, -.011, .012, .018)]
    def upper(grow, collar, tall=1., open_toe=None):
        ob = C.solid('last', [loaf(toe, grow, tall=tall), C.tube([(0, y, z, a + grow, b + grow) for y, z, a, b in ((.045, .010, .026, .036), (.08, .012, .031, .040), (.12, .012, .034, .042))], 24)], .0034, 5); p, f = k.coords(ob) + [0, .010, 0], k.triangles(ob); bpy.data.objects.remove(ob)
        q, t = C.clip(p, f, collar(p)); q, t = C.clip(q, t, q[:, 1] - .012); return C.largest(q, t)
    def rim_roll(p, f, amount=.0022):
        """Thicken the edge round the ankle and turn it in, so the leather has a body."""
        b = np.unique(C.border(p, f)); top = b[p[b, 1] > .026]; e = np.zeros(len(p)); e[top] = 1; e = np.clip(k.relax(e, f, 2, .6) * 1.7, 0, 1); q = lift(p, f, amount * np.sin(e * pi * .8)); inside = q[:, 0] * 0; c = np.stack([q[:, 0] * .0, q[:, 1], np.full(len(q), .012)], 1); d = unit(c - q); d[:, 1] = 0; q[top] += d[top] * .004; q[top, 1] -= .002; return q, f
    # Loafers with a stitched apron.
    col = lambda q: np.where(q[:, 2] > -.045, mix(.060, .082, smooth(.02, .07, q[:, 2])) + .012 * smooth(-.03, -.045, q[:, 2]) - q[:, 1], .05) + .05 * smooth(-.040, -.056, q[:, 2])
    p, f = rim_roll(*upper(.0045, col)); n = soft_normals(p, f); seam = np.exp(-(((np.hypot((p[:, 0] + .004) / .033, (p[:, 2] + .085) / .066) - 1) / .06) ** 2)) * smooth(.4, .7, n[:, 1] + .3) * smooth(-.03, -.05, p[:, 2]); p = p + n * (.0016 * seam)[:, None]
    strap = smooth(.012, .009, abs(p[:, 2] + .062)) * smooth(.040, .048, p[:, 1]); p = p + n * (.0022 * strap)[:, None]; sole = slab(toe, .0075, .002, .015, .012, .001); add('loafer-upper', p, f, 640, [k.tree(p, f), k.tree(*sole)], keep=np.clip(seam * .5 + strap * .5, 0, .6)); add('loafer-sole', *sole, None, [k.tree(p, f)])
    # Flats: a low topline that shows the instep.
    line = lambda q: mix(.036, .062, smooth(-.02, .07, q[:, 2])) + .10 * smooth(-.106, -.122, q[:, 2] + .5 * abs(q[:, 0] + .004) ** 1.3) - q[:, 1]
    p, f = rim_roll(*upper(.0035, line)); sole = slab(toe, .005, .002, .0135, .005, .001); add('flat-upper', p, f, 420, [k.tree(p, f), k.tree(*sole)]); add('flat-sole', *sole, None, [k.tree(p, f)])
    ob = foot(); q, t = C.clip(k.coords(ob) + [0, .012, 0], k.triangles(ob), k.coords(ob)[:, 1] + .012 - .030); q, t = C.clip(q, t, np.minimum(.16 - q[:, 1], q[:, 2] + .125)); bpy.data.objects.remove(ob); add('flat-foot', q, t, 260, [k.tree(p, f), k.tree(q, t)], 'skin')
    # Canvas sneakers.
    high = lambda q: mix(.080, .094, smooth(.03, .07, q[:, 2])) + .010 * smooth(-.02, -.05, q[:, 2]) + .06 * smooth(-.050, -.066, q[:, 2]) - q[:, 1]
    p, f = rim_roll(*upper(.0075, high, 1.05), .003); n = soft_normals(p, f); a = abs(p[:, 0] + .002)
    tongue = smooth(.020, .015, a) * smooth(-.118, -.105, p[:, 2]) * smooth(.04, .05, p[:, 1]); facing = np.exp(-((a - .021) / .0035) ** 2) * smooth(-.118, -.106, p[:, 2]) * smooth(.045, .055, p[:, 1]) * (p[:, 2] < .01); cap = smooth(-.137, -.141, p[:, 2]); p = p + n * (-.0022 * tongue + .0014 * facing + .0012 * cap)[:, None]
    sole = slab(toe, .0105, .002, .027, .006, .0012); blockers = [k.tree(p, f), k.tree(*sole)]; add('sneaker-upper', p, f, 760, blockers, keep=np.clip(tongue * .3 + facing * .5 + cap * .3, 0, .6)); add('sneaker-sole', *sole, None, [k.tree(p, f)])
    top = k.tree(p, f); P, F = [], []; base = 0
    for i in range(5):
        z = -.112 + i * .0098; pts = []
        for x in np.linspace(-.024, .020, 7):
            hit = top.ray_cast(Vector((x, .3, z + .10 * (x + .002) * (1 if i % 2 else -1))), Vector((0, -1, 0)))[0]; pts.append(np.array(hit) + [0, .0022, 0])
        pts = np.array(pts); w = np.array([0, 0, .0032]); h = np.array([0, .0016, 0]); q = np.concatenate([pts - w, pts + h, pts + w]); m = len(pts); t = np.array([(j * m + a, j * m + a + 1, (j + 1) * m + a) for j in range(2) for a in range(m - 1)] + [(j * m + a + 1, (j + 1) * m + a + 1, (j + 1) * m + a) for j in range(2) for a in range(m - 1)]); u, v, w_ = q[t[:, 0]], q[t[:, 1]], q[t[:, 2]]
        if np.cross(v - u, w_ - u)[:, 1].sum() < 0: t = t[:, ::-1]
        P.append(q); F.append(t + base); base += len(q)
    add('sneaker-lace', np.concatenate(P), np.concatenate(F), None, blockers, 'cloth')
def hand():
    """The sculpted hand in metres from the wrist, thinned where nobody looks."""
    raw = open('tmp/portrait/build/template6.bin', 'rb').read(); n, m = np.frombuffer(raw, np.uint32, 2); v = np.frombuffer(raw, np.int16, n * 4, 8).reshape(-1, 4); f = np.frombuffer(raw, np.uint16, m, 8 + n * 8).reshape(-1, 3).astype(int); p = v[:, :3].astype(float) * 1e-5; ao = v[:, 3] / 255.
    ob = k.make('hand', p, f); s = ob.modifiers.new('s', 'SUBSURF'); s.levels = 1; k.apply(ob); hp, hf = k.coords(ob), k.triangles(ob); hn = k.normals(ob); bpy.data.objects.remove(ob); shade = C.sample(p, f, hp, ao)
    tip = smooth(-.10, -.15, hp[:, 1]); q, t, nn = C.thin(hp, hf, hn, 1500, np.clip(.25 + tip * .5, 0, 1)); a = C.sample(hp, hf, q, shade); print('hand', q.min(0), q.max(0), len(t))
    C.store('limb', 'hand', q, t, nn, None, 'body', 'skin', shade=a)
    return q, t
if __name__ == '__main__' and '--' in sys.argv:
    k.fresh(); t0 = time.time(); sandals(); shoes(); hand()
    for o in [o for o in bpy.data.objects if 'pack' not in o]: bpy.data.objects.remove(o)
    print(f'LIMBS {time.time() - t0:.1f}s', flush=True)
    if '--show' in sys.argv:
        keep = {o['part']: (k.coords(o), k.triangles(o)) for o in bpy.data.objects}; k.fresh(); x = 0
        for name in ('sandal', 'slipper', 'loafer', 'flat', 'sneaker'):
            for part, (p, f) in keep.items():
                if part.startswith(name) or name == 'slipper' and part == 'sandal-foot': k.make(part, p + [x, 0, 0], f)
            x += .14
        p, f = keep['hand']; k.make('hand', p + [x + .03, .2, -.02], f)
        k.preview('tmp/portrait/shots/limbs', [((.3, .42, -.75), (.33, .05, -.05), 34), ((1.15, .28, -.55), (.33, .05, -.04), 30), ((.3, .5, .75), (.33, .05, -.03), 34)], (820, 420), 24)
    else:
        bpy.context.preferences.filepaths.save_version = 0; bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('art/portraits/limb.blend'), compress=True); load('export').export()
