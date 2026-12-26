"""Hair, brows and lashes on top of a finished sculpt.

A fitted cap carries the volume. Ribbons over it are cut into tapering strands
by the shader, so a few triangles give an edge that dissolves like hair.
Ribbon coordinates: u counts strands across, v runs 2 (root) to 3 (tip).
"""
import numpy as np
from math import pi, radians, sin, cos
from mathutils import Vector
import sys
H = sys.modules['heads']; k, cast = H.k, H.cast
smooth, mix, bump, unit = k.smooth, k.mix, k.bump, k.unit

class Chunk:
    """Plain arrays for one part of the head, in game space."""
    def __init__(self, name, kind, joint, p, f, n, rgb, uv, weight=None):
        self.name, self.kind, self.joint = name, kind, joint
        self.p, self.f, self.n = np.asarray(p, float), np.asarray(f, int).reshape(-1, 3), np.asarray(n, float)
        self.rgb, self.uv, self.weight = np.clip(np.asarray(rgb, float), 0, 255), np.asarray(uv, float), weight
def join(name, chunks):
    a = chunks[0]; base = 0; fs = []
    for c in chunks: fs.append(c.f + base); base += len(c.p)
    cat = lambda g: np.concatenate([g(c) for c in chunks])
    return Chunk(name, a.kind, a.joint, cat(lambda c: c.p), np.concatenate(fs), cat(lambda c: c.n), cat(lambda c: c.rgb), cat(lambda c: c.uv),
        cat(lambda c: c.weight) if a.weight is not None else None)

def grid_faces(nu, nv, wrap=False):
    """nu by nv points, row major along u."""
    f = []; m = nu if wrap else nu - 1
    for j in range(nv - 1):
        for i in range(m):
            a, b = j * nu + i, j * nu + (i + 1) % nu; f += [(a, b, a + nu), (b, b + nu, a + nu)]
    return np.array(f)
def face_out(p, f, centre):
    """Turn every triangle away from a point inside."""
    a, b, c = p[f[:, 0]], p[f[:, 1]], p[f[:, 2]]; n = np.cross(b - a, c - a); flip = np.einsum('ij,ij->i', n, (a + b + c) / 3 - centre) < 0
    f = f.copy(); f[flip] = f[flip][:, ::-1]; return f
def vertex_normals(p, f):
    a, b, c = p[f[:, 0]], p[f[:, 1]], p[f[:, 2]]; n = np.cross(b - a, c - a); o = np.zeros_like(p)
    for i in range(3): np.add.at(o, f[:, i], n)
    return unit(o)

class Scalp:
    """Distance from the middle of the skull to the skin in any direction."""
    centre = np.array([0., 28., -66.])
    def __init__(self, h):
        self.h = h; p, f, _ = h['hi']; self.form = h['form']; self.v = H.unplace(p, self.form)
        t = k.tree(self.v, f); c = Vector(self.centre); self.r = np.zeros((91, 180))
        for j in range(91):
            for i in range(180):
                el, az = radians(j * 2 - 90), radians(i * 2)
                hit = t.ray_cast(c, Vector((sin(az) * cos(el), sin(el), cos(az) * cos(el))), 400)[3]
                self.r[j, i] = hit if hit else 0
        # Fill the open neck from above so nothing falls through it.
        for j in range(89, -1, -1):
            row = self.r[j]; row[row < 20] = self.r[j + 1][row < 20]
    def radius(self, d):
        d = unit(d); el = np.degrees(np.arcsin(np.clip(d[..., 1], -1, 1))) / 2 + 45; az = np.degrees(np.arctan2(d[..., 0], d[..., 2])) % 360 / 2
        j = np.clip(np.floor(el).astype(int), 0, 89); i = np.floor(az).astype(int) % 180; fj, fi = el - j, az - np.floor(az); i2 = (i + 1) % 180
        return mix(mix(self.r[j, i], self.r[j, i2], fi), mix(self.r[j + 1, i], self.r[j + 1, i2], fi), fj)
    def at(self, d, lift=0.):
        d = unit(d); return self.centre + d * (self.radius(d) + lift)[..., None]

def rim(points):
    """A closed hairline through (degrees from the front, height) pairs, mirrored unless both sides are given."""
    pts = sorted(points + ([(-a, y) for a, y in points if 0 < a < 180] if min(a for a, _ in points) >= 0 else []))
    a, y = np.array(pts, float).T
    a = np.concatenate([a - 360, a, a + 360]); y = np.tile(y, 3)
    def at(deg):
        deg = (np.asarray(deg, float) + 180) % 360 - 180; i = np.clip(np.searchsorted(a, deg) - 1, 1, len(a) - 3)
        t = (deg - a[i]) / (a[i + 1] - a[i]); p0, p1, p2, p3 = y[i - 1], y[i], y[i + 1], y[i + 2]
        m1, m2 = (p2 - p0) / (a[i + 1] - a[i - 1]) * (a[i + 1] - a[i]), (p3 - p1) / (a[i + 2] - a[i]) * (a[i + 1] - a[i])
        return (2 * t ** 3 - 3 * t ** 2 + 1) * p1 + (t ** 3 - 2 * t ** 2 + t) * m1 + (3 * t ** 2 - 2 * t ** 3) * p2 + (t ** 3 - t ** 2) * m2
    return at

def slerp(a, b, t):
    w = np.arccos(np.clip(np.einsum('...i,...i->...', a, b), -1, 1)); s = np.maximum(np.sin(w), 1e-4); t = np.asarray(t, float)
    return unit((np.sin((1 - t) * w) / s)[..., None] * a + (np.sin(t * w) / s)[..., None] * b)
class Cap:
    """Strands leave the hairline and gather at one pole: a bun, a crown or a tie."""
    def __init__(self, scalp, hairline, pole, volume, seed, ragged=2.2, crown=2.4, part=None):
        self.s, self.pole, self.volume = scalp, unit(np.array(pole, float) - scalp.centre), volume; self.crown = crown; self.scalp = [c * .62 for c in H.hexrgb(scalp.h['who']['tone'])]
        self.rand = np.random.default_rng(seed); r = self.rand
        az = np.radians(np.arange(0, 360, 1.)); need = hairline(np.degrees(az)) + ragged * (.6 * np.sin(az * 9 + seed) + .4 * np.sin(az * 23 + seed * 2))
        self.need = need; self.split = 0; self.shown = (.02, .2)
        # Find the direction whose skin point sits at the wanted height.
        el = np.radians(np.linspace(-70, 88, 160)); D = np.stack([np.sin(az)[:, None] * np.cos(el), np.repeat(np.sin(el)[None], len(az), 0), np.cos(az)[:, None] * np.cos(el)], -1)
        yy = scalp.at(D)[..., 1]; idx = np.argmax(yy >= need[:, None], 1); self.edge = D[np.arange(len(az)), idx]
        if part:
            # part=(sideways millimetres at the front, how far back it reaches in degrees). The outline then
            # runs up the forehead and along the part, so hair on both sides leaves it like hair combed flat.
            x, back = part; self.split = m = 30; full = self.edge.copy(); front = np.degrees(np.arctan2(full[0][1], full[0][2]))
            e = np.radians(np.linspace(180 - back, front, m)); line = unit(np.stack([np.full(m, x / 95.), np.sin(e), np.cos(e)], -1))
            old = np.interp(np.arange(m, 181), [m, 180], [0, 180]); pick = lambda deg: unit(mix(full[np.floor(deg).astype(int) % 360], full[(np.floor(deg).astype(int) + 1) % 360], (deg % 1)[:, None]))
            right = np.concatenate([line, pick(old)[:181 - m]]); left = np.concatenate([line, pick(360 - old)[:181 - m]])
            self.edge = np.concatenate([right[:180], left[180:0:-1]])
        self.waves = [(r.integers(3, 9), r.random() * 6.28, r.random() * 1.4), (r.integers(11, 21), r.random() * 6.28, r.random() * 2), (r.integers(27, 45), r.random() * 6.28, r.random() * 3)]
    def start(self, u):
        """Hairline direction. u goes once round the head from the front."""
        x = (np.asarray(u, float) % 1) * 360; i = np.floor(x).astype(int) % 360; f = (x - np.floor(x))[..., None]
        return unit(mix(self.edge[i], self.edge[(i + 1) % 360], f))
    def direction(self, u, t):
        """Combed path from the hairline to the pole. Hair at the front rises over the crown before it
        falls, instead of taking the short way round the side and leaving the top bare."""
        a = self.start(u); t = np.asarray(t, float); p = np.broadcast_to(self.pole, a.shape)
        over = np.clip(-(a @ self.pole), 0, 1); z = np.zeros_like(over)
        if self.split:
            w = (np.asarray(u, float) + .5) % 1 - .5; away = np.sign(w) * smooth(0, self.split / 360 * .8, abs(w)) * over ** .7
            m = unit(a + p + np.stack([1.25 * away, .12 + .42 * over, z], -1))
        else: m = unit(a + p + np.stack([z, self.crown * over + .12, z], -1))
        return slerp(slerp(a, m, t), slerp(m, p, t), t)
    def clump(self, u, t):
        u = np.asarray(u) * 2 * pi; o = 0
        for amp, (n, ph, sh) in zip((.45, .34, .3), self.waves): o = o + amp * np.sin(n * u + ph + sh * t)
        return o
    def at(self, u, t, lift=0.):
        d = self.direction(u, t); base = self.s.at(d)
        v = self.volume(u, np.asarray(t, float), base) + self.clump(u, t) * .95 * smooth(0, .16, t)
        return self.s.at(d, np.maximum(.25, v) + lift)

def cap_mesh(cap, nu, nv, colour, name='cap', strands=170):
    U, T = np.meshgrid(np.arange(nu + 1) / nu, np.concatenate([[0, .014], np.linspace(.05, 1, nv - 2) ** 1.1])); u, t = U.ravel(), T.ravel()
    p = cap.at(u, t); f = grid_faces(nu + 1, nv)
    # Detailed normals come from a denser copy of the same surface.
    U2, T2 = np.meshgrid(np.arange(nu * 4 + 1) / (nu * 4), np.linspace(0, 1, nv * 3) ** 1.15); hp = cap.at(U2.ravel(), T2.ravel()); hf = grid_faces(nu * 4 + 1, nv * 3)
    g, hg = H.place(p, cap.s.form), H.place(hp, cap.s.form); c = H.place(cap.s.centre[None], cap.s.form)[0]
    f, hf = face_out(g, f, c), face_out(hg, hf, c); n = k.carry(hg, hf, vertex_normals(hg, hf), g)
    root = smooth(0, .12, t)
    if cap.split: root = np.maximum(root, .9 * smooth(.3, .1, abs((u + .5) % 1 - .5) * 360 / cap.split))
    shade = (.62 + .38 * root) * (.93 + .15 * cap.clump(u, t))
    rgb = np.array(colour)[None] * shade[:, None]
    if cap.split:
        # Scalp shows along the part.
        w = abs((u + .5) % 1 - .5) * 360 / cap.split; line = smooth(.012, .002, t) * smooth(*cap.shown, w) * smooth(1.04, .96, w); rgb = rgb * (1 - line)[:, None] + np.array(cap.scalp) * line[:, None]
    return Chunk(name, 'groom', 'head', g, f, n, rgb, np.stack([u * strands / 64, t * .98], 1))

def ribbon(points, width, colour, seed, out, strands=None, taper=True):
    """One strip of hair along `points` (sculpt mm). `out` gives the direction away from the head."""
    pts = np.asarray(points, float); m = len(pts); tan = unit(np.gradient(pts, axis=0)); o = unit(np.asarray(out, float)); side = unit(np.cross(tan, o))
    v = np.linspace(0, 1, m); w = width * (np.minimum(1, .45 + 2.2 * v) if taper else np.ones(m)) * .5
    p = np.concatenate([pts - side * w[:, None], pts + side * w[:, None]]); n = np.concatenate([o - side * .45, o + side * .45])
    f = np.array([(i, i + m, i + 1) for i in range(m - 1)] + [(i + 1, i + m, i + m + 1) for i in range(m - 1)])
    cols = strands or max(3, width / .75); u0 = float(seed % 977)
    uv = np.concatenate([np.stack([np.full(m, u0), 2 + v], 1), np.stack([np.full(m, u0 + cols), 2 + v], 1)])
    rgb = np.array(colour, float)[None] * np.tile(.74 + .3 * np.sin(np.minimum(v * 1.5, 1.) * pi / 2), 2)[:, None]
    return p, f, n, rgb, uv
def ribbons(name, items, form, joint='head', kind='groom', weight=None):
    P, F, N, C, U = [], [], [], [], []; base = 0
    for p, f, n, c, u in items: P.append(p); F.append(f + base); N.append(n); C.append(c); U.append(u); base += len(p)
    p = H.place(np.concatenate(P), form); nn = np.concatenate(N) * np.array([-1, 1, -1]); f = np.concatenate(F)
    # Front faces follow the outward normal so lighting agrees on both sides.
    a, b, c = p[f[:, 0]], p[f[:, 1]], p[f[:, 2]]; flip = np.einsum('ij,ij->i', np.cross(b - a, c - a), nn[f[:, 0]] + nn[f[:, 1]] + nn[f[:, 2]]) < 0; f[flip] = f[flip][:, ::-1]
    return Chunk(name, kind, joint, p, f, unit(nn), np.concatenate(C), np.concatenate(U), weight)

def vary(colour, r, lo=.72, hi=1.32): return np.array(colour) * (lo + (hi - lo) * r.random() ** 1.6)

def swept(cap, colour, count, seed, lift=(1.0, 2.6), width=(5, 13), steps=9, us=None, length=(.35, .8), bend=.02, wave=(0., 0.), grey=0., light=(150, 145, 138), first=.62):
    """Ribbons that travel with the cap towards its pole."""
    r = np.random.default_rng(seed); items = []
    for i in range(count):
        u = us(r) if us else r.random(); t0 = r.random() ** 1.7 * first; L = mix(*length, r.random()); t1 = min(.985, t0 + L); t = np.linspace(t0, t1, steps)
        uu = u + bend * (r.random() - .5) * np.sin(np.linspace(0, 1, steps) * pi); e = mix(*lift, r.random())
        rise = e * np.sin(np.linspace(.12, 1, steps) * pi * .8)
        if wave[0]: ph = r.random() * 6.28; w = np.sin(np.linspace(0, 1, steps) * wave[1] * mix(.7, 1.3, r.random()) + ph); uu = uu + wave[0] * .0035 * w * (1 - smooth(.35, .8, t)); rise = rise + wave[0] * .55 * (1 + np.cos(np.linspace(0, 1, steps) * wave[1] + ph))
        pale = r.random() < grey; tone = light if pale else colour
        pts = cap.at(uu, t, rise); items.append(ribbon(pts, mix(*width, r.random() ** 1.5) * (.45 if pale else 1), vary(tone, r), int(r.integers(1, 1e6)), pts - cap.s.centre))
    return items

def fringe(cap, colour, seed, reach=7.5, inside=.075, n=150, pitch=.62, skip=0.):
    """A strip of single fine hairs astride the hairline. Each column is one hair with its own length,
    so the edge between skin and hair thins out instead of stopping."""
    r = np.random.default_rng(seed); items = []; u0 = cap.split / 360 * .93 if cap.split else 0
    for lo, hi in (((u0, 1 - u0),) if u0 else ((0, 1),)):
        for layer in range(2):
            u = np.linspace(lo, hi, n + 1); a = u * 2 * pi; slant = .006 * np.sin(a * 11 + layer * 2 + seed) + .004 * np.sin(a * 29 + layer)
            L = reach * (.72 + .4 * np.sin(a * 7 + seed + layer) ** 2 + .3 * np.sin(a * 31 + layer * 3) ** 2) * (1 if layer else .7)
            e0 = cap.at(u, np.full(n + 1, .0), .3); e1 = cap.at(u, np.full(n + 1, .02), .3); back = unit(e0 - e1)
            rows = [cap.at(u + slant, np.full(n + 1, inside * (1 + layer * .4)), .8), e0]
            for q in (.5, 1.):
                p = e0 + back * (L * q)[:, None]; d = unit(p - cap.s.centre); rows.append(cap.s.at(d, .32 - .12 * q))
            v = np.array([2.02, 2.34, 2.62, 3.]); p = np.concatenate(rows); step = np.linalg.norm(np.diff(e0, axis=0), axis=1); run = np.concatenate([[0], np.cumsum(step)]) / pitch
            f = np.array([(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(3) for i in range(n)] + [(j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(3) for i in range(n)])
            uv = np.concatenate([np.stack([run + 400 * layer, np.full(n + 1, q)], 1) for q in v])
            items.append((p, f, unit(p - cap.s.centre), np.tile(np.array(colour, float) * (1.05 + .1 * layer), (len(p), 1)), uv))
    return items

def coil(form, centre, colour, seed, radius=22., rope=14., turns=1.75, squash=.72, tilt=.25, nu=16, nv=44):
    """A khopa: hair twisted into a rope and wound flat against the head."""
    r = np.random.default_rng(seed)
    def surface(u, v, extra=0.):
        a = v * turns * 2 * pi; R = radius * (1.06 - .74 * v ** 1.15); lift = 16 * v ** 1.6
        thick = rope * (1 - .28 * v) * smooth(-.04, .07, v) * (1 - .55 * smooth(.9, 1., v))
        tw = 2 * pi * u; twist = tw * 1. + a * 1.3; g = .9 * np.sin(5 * twist) + .55 * np.sin(11 * twist + 1.7) + .4 * np.sin(19 * twist)
        rr = thick + g * .85 + extra; ring = np.stack([np.cos(a), np.sin(a), np.zeros_like(a)], -1)
        axis = np.array([0, 0, -1.]); c = ring * R[..., None] * np.array([1.12, .98, 1]) + axis * lift[..., None]
        q = c + ring * (rr * np.cos(tw))[..., None] + axis * (rr * np.sin(tw) * squash)[..., None]
        ct, st = cos(tilt), sin(tilt); return np.stack([q[..., 0], q[..., 1] * ct - q[..., 2] * st, q[..., 1] * st + q[..., 2] * ct], -1) + np.array(centre)
    def mesh(a, b):
        U, V = np.meshgrid(np.arange(a + 1) / a, np.linspace(0, 1, b)); return U.ravel(), V.ravel(), surface(U.ravel(), V.ravel()), grid_faces(a + 1, b)
    u, v, p, f = mesh(nu, nv); _, _, hp, hf = mesh(nu * 4, nv * 3); g, hg = H.place(p, form), H.place(hp, form)
    ang = v * turns * 2 * pi; hn = vertex_normals(hg, hf); probe = np.einsum('ij,ij->i', hn, hg - H.place(np.array([centre]), form)[0]).mean()
    if probe < 0: hn, hf, f = -hn, hf[:, ::-1], f[:, ::-1]
    n = k.carry(hg, hf, hn, g); rgb = np.array(colour)[None] * (.8 + .25 * np.sin(2 * pi * u) + .1 * np.sin(5 * (2 * pi * u + ang * 1.3)))[:, None]
    body = Chunk('bun', 'groom', 'head', g, f, n, rgb, np.stack([u * .55 + v * .4, v * .98], 1))
    items = []
    for i in range(34):
        a0, u0, L = r.random() * .8, r.random(), .1 + .16 * r.random(); v = np.linspace(a0, min(1, a0 + L), 9); pts = surface(u0 + .12 * np.linspace(0, 1, 9) - v * turns * 1.3 * .5, v, .9 + 1.8 * np.sin(np.linspace(.1, 1, 9) * pi) * r.random())
        mid = surface(np.linspace(0, 1, 9), v) * 0 + np.array(centre); items.append(ribbon(pts, 3 + 6 * r.random(), vary(colour, r, .8, 1.45), int(r.integers(1, 1e6)), pts - mid))
    return [body, ribbons('bunstrands', items, form)]

def wisp(cap, side, u, colour, seed, length, width=3.4, curl=5., out=6., steps=12):
    """A loose lock from the temple that hangs clear of the cheek."""
    r = np.random.default_rng(seed); s = np.linspace(0, 1, steps); root = cap.at(np.array([u]), np.array([.03]), .6)[0]
    y = root[1] - length * s ** 1.15 + 3 * np.sin(s * pi); x = root[0] + side * (out * np.sin(s * pi * .55) + curl * .4 * np.sin(s * 7 + r.random() * 6) * s); z = root[2] + curl * np.sin(s * 5.2 + r.random() * 3) * s + 3 * s
    pts = np.stack([x, y, z], 1); keep = pts - cap.s.centre; d = unit(keep); R = cap.s.radius(d) + 1.6; low = np.linalg.norm(keep, axis=1) < R; pts[low] = cap.s.centre + d[low] * R[low][:, None]
    return ribbon(pts, width, vary(colour, r, .9, 1.4), int(r.integers(1, 1e6)), keep * np.array([1, .1, 1]), strands=max(2, width / .9))

# Brows and lashes ---------------------------------------------------------
def skin_front(h):
    v = H.unplace(h['hi'][0], h['form']); t = k.tree(v, h['hi'][1])
    def z(x, y):
        hit = t.ray_cast(Vector((float(x), float(y), 160.)), Vector((0, 0, -1)), 400); return hit[0][2] if hit[0] is not None else None
    return z
def brow_line(who, form, q):
    woman = form == cast.WOMAN; b = who['brow_y'] * 2
    x = 9.8 + 42.5 * q ** .95; y = (12.4 if woman else 10.6) + b + (6. if woman else 4.2) * np.sin(pi * np.minimum(q * .84 + .02, 1)) - 6.4 * q ** 3.
    h = (6.1 if woman else 8.8) * who['brow'] * (.66 + .46 * np.sin(np.minimum(q * 2.3 + .3, 1.57))) * (1 - .72 * q ** 2.1); return x, y, h
def brows(h, colour):
    who, form = h['who'], h['form']; z = skin_front(h); out = []
    for s in (-1, 1):
        items = []; m = 13; q = np.linspace(0, 1, m); x, y, hgt = brow_line(who, form, q); y = y + s * .3 * who['skew']
        for j, (lo_, hi_, tone) in enumerate(((-.62, .2, .92), (-.36, .52, 1.), (-.08, .74, 1.1))):
            lean = mix(1.4, 8.6, smooth(-.05, .75, q)) * (.75 + .1 * j); P = []
            for e, back in ((lo_, 0.), ((lo_ + hi_) / 2, .5), (hi_, 1.)):
                yy = y + e * hgt - back * lean * .22 * q; xx = x + lean * (back - .4); P.append(np.array([(a, b, (z(s * a, b) or 10) + .3 + .4 * back + .1 * j) for a, b in zip(xx, yy)]))
            p = np.concatenate(P) * np.array([s, 1, 1]); f = np.array([(b * m + i, b * m + i + 1, b * m + i + m) for b in range(2) for i in range(m - 1)] + [(b * m + i + 1, b * m + i + m + 1, b * m + i + m) for b in range(2) for i in range(m - 1)])
            n = np.tile([0., .15, 1.], (3 * m, 1)) + np.stack([s * np.tile(q, 3) * .8, np.zeros(3 * m), np.zeros(3 * m)], 1); cols = x / .52 + 90 * j + 7
            uv = np.concatenate([np.stack([cols, np.full(m, v)], 1) for v in (2., 2.5, 3.)]); items.append((p, f, unit(n), np.tile(np.array(colour, float) * tone, (3 * m, 1)), uv))
        out.append(ribbons('brow', items, form, 'browL' if s > 0 else 'browR', 'hair'))
    return out
def aperture(h, s):
    """Visible edge of the upper and lower lid, found by looking at the eye from the front."""
    F = cast.FRAME[h['form']]; z = skin_front(h); ex, ey, r = F['eye_x'], F['eye_y'], F['globe']; up, low = [], []
    for dx in np.linspace(-11.2, 13.4, 25):
        for sign, store in ((1, up), (-1, low)):
            y = 0.
            while y < 11:
                q = z(s * (ex + dx), ey + sign * y - .4); globe = np.sqrt(max(0, r * r - dx * dx - (sign * y - .4) ** 2))
                if q is not None and q > globe - .1: break
                y += .2
            store.append((dx, ey + sign * y - .4))
    return np.array(up), np.array(low)
def lashes(h, colour=(24, 16, 13)):
    form = h['form']; F = cast.FRAME[form]; woman = form == cast.WOMAN; out = []; r = F['globe']; front = skin_front(h); colour = colour if woman else (46, 33, 27)
    for s in (-1, 1):
        up, low = aperture(h, s)
        for which, edge, reach in (('lid', up, 5.6 if woman else 3.0), ('lowerLid', low, 2.2 if woman else 1.1)):
            pick = np.linspace(2 if which == 'lid' else 6, 23, 13); dx = np.interp(pick, np.arange(25), edge[:, 0]); y = np.interp(pick, np.arange(25), np.convolve(np.pad(edge[:, 1], 1, 'edge'), [.25, .5, .25], 'valid'))
            q = np.linspace(0, 1, 13); sg = 1 if which == 'lid' else -1; zz = np.sqrt(np.maximum(0, r * r - dx ** 2 - (y - F['eye_y']) ** 2))
            # In front of whichever is nearer, the globe or the skin of the lid.
            zz = np.maximum(zz, np.array([max(front(s * (F['eye_x'] + a), b + sg * e) or 0 for e in (.2, .7, 1.2)) for a, b in zip(dx, y)]) - .35); L = reach * (.42 + .58 * np.sin(np.minimum(1, .25 + q) * pi * .62)); sign = 1 if which == 'lid' else -1
            rows = []
            for t, (fy, fz, fx) in ((0., (0, .4, 0)), (.5, (.16, .62, .16)), (1., (.6 if which == 'lid' else .5, .86, .42))):
                rows.append(np.stack([s * (F['eye_x'] + dx + L * fx * (q * 1.5 - .45) * (t > 0)), y + sign * (L * fy) - sign * .15, zz + (.3 if t == 0 else .3 + L * fz * t)], 1))
            p = np.concatenate(rows); m = 13; f = np.array([(j * m + i, j * m + i + 1, (j + 1) * m + i) for j in range(2) for i in range(m - 1)] + [(j * m + i + 1, (j + 1) * m + i + 1, (j + 1) * m + i) for j in range(2) for i in range(m - 1)])
            cols = q * (30 if which == 'lid' else 20); uv = np.concatenate([np.stack([cols, np.full(m, 2 + t)], 1) for t in (.2, .5, 1.)])
            n = np.tile([0., 0., 1.], (3 * m, 1)); c = ribbons('lash', [(p, f, n, np.tile(np.array(colour, float), (3 * m, 1)), uv)], form, which + ('L' if s > 0 else 'R'), 'hair')
            # Anchored at both corners while the middle follows the lid.
            c.weight = np.tile(.38 + .53 * np.clip(abs(dx) / 12.6, 0, 1) ** 2.5, 3) if which == 'lid' else np.full(3 * m, .3); out.append(c)
    return out
def lids(h):
    """The part of each lid that is hidden until a blink."""
    form = h['form']; F = cast.FRAME[form]; tone = H.hexrgb(h['who']['tone']) * np.array([.74, .66, .64]); out = []
    for s in (-1, 1):
        U, T = np.meshgrid(np.linspace(-1.16, 1.16, 11), np.linspace(0, 1, 6)); lon, t = U.ravel(), T.ravel(); lat = .4 + t * 1.0; r = F['globe'] + 1.02
        p = np.stack([s * F['eye_x'] + np.sin(lon) * r * np.cos(lat), F['eye_y'] + r * np.sin(lat), r * np.cos(lat) * np.cos(lon)], 1); n = unit(p - np.array([s * F['eye_x'], F['eye_y'], 0]))
        rgb = tone[None] * (.24 + .76 * smooth(0, .12, t))[:, None]; g = H.place(p, form); f = face_out(g, grid_faces(11, 6), H.place(np.array([[s * F['eye_x'], F['eye_y'], 0]]), form)[0])
        out.append(Chunk('lid', 'skin', 'lidL' if s > 0 else 'lidR', g, f, n * np.array([-1, 1, -1]), rgb, np.stack([lon, t], 1)))
    return out

BLACK = (17, 13, 12)
SOLID = ('cap', 'bun', 'curtain', 'tail', 'braid', 'tupi')
WOMANS = [(0, 63), (22, 60), (40, 50), (54, 27), (66, 8), (78, 9), (90, 24), (104, 22), (118, -2), (135, -34), (158, -54), (180, -58)]
def low_bun(h, colour=BLACK, part=0., seed=8, wisps=True, back=84):
    """Parted, combed flat over the ears and wound at the nape."""
    s = Scalp(h); pole = (0, -10, -150)
    def volume(u, t, base):
        w = abs((np.asarray(u) + .5) % 1 - .5); line = smooth(30 / 360, 24 / 360, w) * smooth(0, 6 / 360, w); rise = smooth(0, mix(.2, .13, line), t)
        return mix(1.2, .7, line) + rise * (4.4 + 2.6 * smooth(.2, .6, t)) - 1.6 * smooth(.72, 1., t)
    cap = Cap(s, rim(WOMANS), pole, volume, seed, part=(part, back)); body = cap_mesh(cap, 84, 17, colour)
    items = swept(cap, colour, 116, seed + 1, lift=(.7, 2.), bend=.012) + fringe(cap, colour, seed + 2)
    if wisps:
        for i, (side, u, L, w) in enumerate([(1, .218, 84, 3.6), (1, .235, 58, 2.4), (-1, .778, 70, 3.), (-1, .765, 96, 2.2)]): items.append(wisp(cap, side, u, colour, seed * 9 + i, L, w))
    h['cap'] = cap
    return [body, ribbons('strands', items, h['form'])] + coil(h['form'], (0, -12, -163), colour, seed + 5)

MENS = [(0, 63), (16, 64), (30, 57), (42, 56), (50, 46), (58, 33), (64, 16), (68, -4), (73, -21), (80, -19), (87, 14), (102, 23), (116, 6), (134, -24), (158, -48), (180, -53)]
HIGH = [(0, 74), (14, 75), (26, 76), (36, 64), (44, 55), (52, 44), (59, 30), (65, 13), (69, -4), (74, -19), (81, -17), (88, 14), (102, 23), (116, 6), (134, -24), (158, -48), (180, -53)]
def mens(h, colour=BLACK, seed=1, line=MENS, part=None, top=9., side=3., nape=2.2, quiff=0., pole=(0, 74, -150), count=150, width=(3.5, 9.5), lift=(.8, 2.6), wave=(0, 0), length=(.3, .7), grey=0., light=(150, 145, 138), nu=64, nv=14, crown=2.4, fine=1.):
    """Short hair by its depth on top, at the sides and at the nape."""
    s = Scalp(h)
    def volume(u, t, base):
        up = smooth(24, 88, base[..., 1]); back = smooth(-70, -130, base[..., 2]) * smooth(30, -20, base[..., 1]); front = smooth(-75, 5, base[..., 2]) * up
        v = mix(mix(side, nape, back), top, up) + quiff * front
        if part: w = abs((np.asarray(u) + .5) % 1 - .5) * 360 / 30; v = v * (1 - .62 * smooth(1.25, .75, w) * smooth(.22, .0, t))
        return .8 + v * smooth(0, .15, t)
    cap = Cap(s, rim(line), pole, volume, seed, crown=crown, part=part); h['cap'] = cap
    body = cap_mesh(cap, nu, nv, colour, strands=190); items = swept(cap, colour, count, seed + 1, lift=lift, width=width, length=length, wave=wave, grey=grey, light=light, bend=.03, steps=11 if wave[0] > 2 else 8) + fringe(cap, colour, seed + 2, reach=5. * fine, inside=.09, n=110)
    return [body], items
def finish(h, bodies, items, extra=()): return bodies + [ribbons('strands', items, h['form'])] + list(extra)
def forelock(cap, u, t, colour, seed, drop, aside, forward=9., width=6., steps=11, curl=2.6, rise=5.):
    """A lock that leaves the crown and falls over the forehead."""
    r = np.random.default_rng(seed); q = np.linspace(0, 1, steps); root = cap.at(np.array([u]), np.array([t]), -1.)[0]; ph = r.random() * 6.28
    pts = root + np.stack([aside * q + curl * np.sin(q * 6.5 + ph) * q, rise * np.sin(np.minimum(1, q * 1.7) * pi) - drop * q ** 1.7, forward * np.sin(np.minimum(1, q * 1.25) * pi * .62) + curl * .5 * np.cos(q * 6 + ph) * q], 1)
    d = pts - cap.s.centre; R = cap.s.radius(d) + 1.4 + 1.6 * r.random(); L = np.linalg.norm(d, axis=1); low = L < R; pts[low] = cap.s.centre + unit(d[low]) * R[low][:, None]
    return ribbon(pts, width, vary(colour, r, .85, 1.35), int(r.integers(1, 1e6)), pts - cap.s.centre)
def waves(h, colour=BLACK, seed=3):
    """Rafi: thick, slightly long and never quite combed."""
    b, items = mens(h, colour, seed, part=(24, 70), top=15., side=6.5, nape=6.5, quiff=5., count=190, width=(4, 13), lift=(1.2, 4.6), wave=(4.2, 9.), length=(.3, .75)); cap = h['cap']; r = np.random.default_rng(seed + 9)
    for i in range(30):
        # Mostly to one side of the part, a few to the other.
        big = i < 23; u = (1 - r.random() * .10) if big else r.random() * .055; items.append(forelock(cap, u % 1, .10 + .2 * r.random(), colour, seed * 31 + i, mix(10, 30, r.random()), (-1 if big else 1) * mix(8, 34, r.random()), mix(8, 14, r.random()), mix(2.5, 8.5, r.random() ** 1.5), curl=mix(1.5, 4., r.random()), rise=mix(3, 8, r.random())))
    return finish(h, b, items)
def crop(h, colour=BLACK, seed=4, **kw): b, i = mens(h, colour, seed, **{**dict(top=6., side=2., nape=1.3, quiff=.6, count=170, width=(2.2, 5.5), lift=(.6, 2.6), length=(.10, .22), wave=(1.2, 5)), **kw}); return finish(h, b, i)
def sweep(h, colour=BLACK, seed=5, **kw):
    """Long on top and brushed up and back from the forehead, close at the sides."""
    b, i = mens(h, colour, seed, **{**dict(top=14., side=2.2, nape=1.8, quiff=12., count=170, width=(3.5, 11), lift=(.8, 3.6), length=(.4, .85), wave=(1.8, 5), pole=(0, 60, -152), crown=3.4), **kw}); return finish(h, b, i)
def side_part(h, colour=BLACK, seed=6, x=26, **kw): b, i = mens(h, colour, seed, **{**dict(part=(x, 74), top=9.5, side=3.2, nape=2.4, quiff=4., count=150, wave=(1.1, 4)), **kw}); return finish(h, b, i)

def curtain(h, colour, seed, length, volume=8., tuck=8., count=120, nu=52, nv=18, part=0., grey=0., light=(150, 145, 138)):
    """Hair worn down: from the part over the crown, past the ears and straight to `length` (sculpt height)."""
    s = Scalp(h); form = h['form']; r = np.random.default_rng(seed); out = []; k1 = .52
    def lock(side, v, t, lift=0.):
        v, t = np.broadcast_arrays(np.asarray(v, float), np.asarray(t, float)); q = np.clip(t / k1, 0, 1); el = np.radians(mix(80, 2, q ** 1.05)); edge = np.interp(q, [0, .25, .5, .75, 1.], [4, 13, 30, 56, 70]); az = np.radians(mix(edge, 180, v)) * side
        d = np.stack([np.sin(az) * np.cos(el) + part / 100 * (1 - q), np.sin(el), np.cos(az) * np.cos(el)], -1); vol = volume * smooth(0, .35, q) + 1.6 + lift + 1.1 * np.sin(v * 23 + 3 * t + side) * smooth(.1, .5, t); p = s.at(d, vol)
        f = np.clip((t - k1) / (1 - k1), 0, 1); end = length + 7 * np.sin(v * 9 + side) + 4 * np.sin(v * 31); y = p[..., 1] + (end - p[..., 1]) * f
        flat = np.stack([np.sin(az), np.zeros_like(az), np.cos(az)], -1); wave = 1.5 * np.sin(v * 17 + f * 6) * f; o = p + flat * (4.5 * np.sin(f * pi * .8) - tuck * f ** 2.4 + wave)[..., None]; o[..., 1] = y
        return o
    for side in (1, -1):
        def grid(a, b): V, T = np.meshgrid(np.linspace(0, 1, a + 1), np.linspace(0, 1, b)); return V.ravel(), T.ravel(), grid_faces(a + 1, b)
        v, t, f = grid(nu // 2, nv); v2, t2, f2 = grid(nu * 2, nv * 3); p, hp = H.place(lock(side, v, t), form), H.place(lock(side, v2, t2), form); c = H.place(np.array([[0, 0, -66.]]), form)[0]; f, f2 = face_out(p, f, c), face_out(hp, f2, c)
        n = k.carry(hp, f2, vertex_normals(hp, f2), p); rgb = np.array(colour)[None] * (.72 + .22 * np.sin(v * 40 + t * 3) * .5 + .2 * smooth(0, .3, t))[:, None]; out.append(Chunk('curtain', 'groom', 'head', p, f, n, rgb, np.stack([v * 1.4 + (side > 0), t * .98], 1)))
        items = []
        for i in range(count // 2):
            v0 = r.random() ** 1.4; t0 = r.random() ** 1.5 * .7; q = np.linspace(t0, min(1.02, t0 + mix(.35, .8, r.random())), 10); pts = lock(side, v0 + .02 * np.sin(q * 5 + r.random() * 6) * r.random(), q, mix(.8, 3.2, r.random())); mid = pts * 0; mid[:, 1] = pts[:, 1]; mid[:, 2] = -66
            items.append(ribbon(pts, mix(4, 12, r.random() ** 1.5), vary(light if r.random() < grey else colour, r), int(r.integers(1, 1e6)), pts - mid + np.array([0, 1, 0]) * smooth(.4, 0, q)[:, None] * 40))
        # Ends thin out strand by strand.
        m = nu; vv = np.linspace(0, 1, m + 1); rows = [lock(side, vv, np.full(m + 1, a), .6) for a in (.86, .95, 1.)]; tip = rows[-1] + np.array([0, -9., 0]); P = np.concatenate(rows + [tip]); F = np.array([(j * (m + 1) + i, j * (m + 1) + i + 1, (j + 1) * (m + 1) + i) for j in range(3) for i in range(m)] + [(j * (m + 1) + i + 1, (j + 1) * (m + 1) + i + 1, (j + 1) * (m + 1) + i) for j in range(3) for i in range(m)])
        run = np.r_[0, np.cumsum(np.linalg.norm(np.diff(rows[-1], axis=0), axis=1))] / .7; uv = np.concatenate([np.stack([run, np.full(m + 1, q)], 1) for q in (2.12, 2.4, 2.66, 3.)]); mid = P * [0, 1, 0] + [0, 0, -66]; items.append((P, F, unit(P - mid), np.tile(np.array(colour, float) * .95, (len(P), 1)), uv)); out.append(ribbons('strands', items, form))
    return out
def follow(chunks, form, top=-84, low=-128):
    """Long hair settles on the shoulders: below the jaw it follows the chest."""
    for c in chunks: y = H.unplace(c.p, form)[:, 1]; c.weight = smooth(top, low, y) * .85
    return chunks
def parted(h, colour, seed, pole=(0, -10, -150), part=0., back=84, volume=(4.4, 2.6), count=96, **kw):
    s = Scalp(h)
    def vol(u, t, base): w = abs((np.asarray(u) + .5) % 1 - .5); line = smooth(30 / 360, 24 / 360, w) * smooth(0, 6 / 360, w); return mix(1.2, .7, line) + smooth(0, mix(.2, .13, line), t) * (volume[0] + volume[1] * smooth(.2, .6, t)) - 1.6 * smooth(.72, 1., t)
    cap = Cap(s, rim(WOMANS), pole, vol, seed, part=(part, back)); h['cap'] = cap
    return cap, [cap_mesh(cap, 76, 15, colour)], swept(cap, colour, count, seed + 1, lift=(.7, 2.), bend=.012, **kw) + fringe(cap, colour, seed + 2)
def bob(h, colour=BLACK, seed=11, length=-84, part=14., **kw):
    s = Scalp(h); cap = Cap(s, rim(WOMANS), (0, 40, -160), lambda u, t, b: 1. + 1.4 * smooth(0, .2, t), seed, part=(part, 80)); h['cap'] = cap; cap.shown = (.42, .6)
    return [cap_mesh(cap, 84, 10, colour), ribbons('strands', fringe(cap, colour, seed + 2), h['form'])] + curtain(h, colour, seed + 3, length, part=part, **kw)
def rope(path, radius, colour, seed, form, joint='head', twist=3, turns=9., nu=18, nv=60, flat=.72, name='braid', taper=.45):
    """Three strands crossing over one another down a path."""
    path = np.array(path, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))]
    def at(t): return np.stack([np.interp(t * d[-1], d, path[:, i]) for i in range(3)], -1)
    P, F, C, U, base = [], [], [], [], 0
    for s in range(twist):
        t = np.linspace(0, 1, nv); a = t * turns * 2 * pi / 2 + s * 2 * pi / twist; R = radius * (1 - taper * t) ; c = at(t) + np.stack([np.sin(a) * R * .78, 0 * t, np.sin(2 * a) * R * .34], 1); tan = unit(np.gradient(c, axis=0)); e = unit(np.cross(tan, np.array([0, 0, 1.]))); g = np.cross(e, tan); r = R * .62 * smooth(0, .03, t) * mix(1., .55, smooth(.93, 1., t))
        th = np.arange(8) / 8 * 2 * pi; ring = c[:, None] + e[:, None] * (np.cos(th)[None] * r[:, None])[..., None] + g[:, None] * (np.sin(th)[None] * r[:, None] * flat)[..., None]; P.append(ring.reshape(-1, 3)); F += [(base + j * 8 + i, base + j * 8 + (i + 1) % 8, base + (j + 1) * 8 + i) for j in range(nv - 1) for i in range(8)] + [(base + j * 8 + (i + 1) % 8, base + (j + 1) * 8 + (i + 1) % 8, base + (j + 1) * 8 + i) for j in range(nv - 1) for i in range(8)]
        q = np.tile(th, nv); C.append(np.array(colour)[None] * (.78 + .3 * np.sin(np.repeat(a, 8) * 2 + q))[:, None]); U.append(np.stack([q / 6.28 * .3 + s * .31, np.repeat(t, 8) * .98], 1)); base += nv * 8
    p = np.concatenate(P); f = np.array(F); g = H.place(p, form); n = vertex_normals(g, f); mid = H.place(at(np.tile(np.repeat(np.linspace(0, 1, nv), 8), twist)), form)
    if np.einsum('ij,ij->i', n, g - mid).sum() < 0: f = f[:, ::-1]; n = -n
    return Chunk(name, 'groom', joint, g, f, n, np.concatenate(C), np.concatenate(U))
def braid(h, colour=BLACK, seed=12):
    """A beni: combed back and plaited down the spine."""
    cap, body, items = parted(h, colour, seed, pole=(0, -44, -140), back=82); path = [(0, -30, -146), (0, -56, -166), (0, -96, -176), (0, -150, -196), (1, -220, -205), (3, -300, -206), (4, -372, -203)]
    b = rope(path, 15., colour, seed, h['form'], turns=11.); r = np.random.default_rng(seed + 4); tail = [ribbon(np.array([(4 + a * q, -366 - 46 * q, -203 + 3 * np.sin(q * 3 + a)) for q in np.linspace(0, 1, 6)]), 7, vary(colour, r), int(r.integers(1, 1e6)), np.array([(a * .2, 0, -1.)] * 6)) for a in np.linspace(-9, 9, 7)]
    y = H.unplace(b.p, h['form'])[:, 1]; b.weight = smooth(-66, -118, y); t = ribbons('strands', tail, h['form']); t.weight = np.ones(len(t.p)); s = ribbons('strands', items, h['form']); s.weight = np.zeros(len(s.p)); body[0].weight = np.zeros(len(body[0].p))
    for i, (side, u, L, w) in enumerate([(-1, .775, 88, 3.4), (-1, .76, 62, 2.2), (1, .228, 60, 2.4)]): items.append(wisp(cap, side, u, colour, seed * 9 + i, L, w))
    s = ribbons('strands', items, h['form']); s.weight = np.zeros(len(s.p)); return body + [s, b, t]
def ponytail(h, colour=BLACK, seed=13):
    cap, body, items = parted(h, colour, seed, pole=(0, -26, -150), part=10, back=70, volume=(4.8, 3.)); form = h['form']; r = np.random.default_rng(seed + 5); out = []
    def tail(u, t, lift=0.):
        a = np.asarray(u) * 2 * pi; t = np.asarray(t, float); w = (9 + 17 * np.sin(np.minimum(1, t * 1.6) * pi * .5) - 21 * t ** 3) + lift; mid = np.stack([5 * np.sin(5 * t), -26 - 236 * t ** 1.08 + 12 * np.sin(t * pi) * (t < 1), -156 - 34 * np.sin(np.minimum(1, t * 2.2) * pi * .5) - 22 * t], -1); w = w * (1 + .10 * np.sin(5 * a + 4 * t)); return mid + np.stack([np.cos(a) * w * 1.1, np.zeros_like(w), np.sin(a) * w * .8], -1)
    U, T = np.meshgrid(np.arange(17) / 16, np.linspace(0, 1, 16)); u, t = U.ravel(), T.ravel(); p = H.place(tail(u, t), form); f = grid_faces(17, 16); n = vertex_normals(p, f); mid = H.place(tail(u, t) * 0 + np.repeat(tail(np.arange(16) / 16, np.linspace(0, 1, 16)[:, None]).mean(1), 17, 0), form)
    if np.einsum('ij,ij->i', n, p - mid).sum() < 0: f = f[:, ::-1]; n = -n
    c = Chunk('tail', 'groom', 'tie', p, f, n, np.array(colour)[None] * (.8 + .2 * np.sin(5 * u * 2 * pi + 4 * t))[:, None], np.stack([u * 1.2, t * .98], 1)); c.weight = smooth(.22, .62, t); locks = []; ws = []
    for i in range(46): t0 = r.random() * .55; q = np.linspace(t0, min(1.07, t0 + mix(.4, .8, r.random())), 9); a = r.random(); pts = tail(a + .05 * np.sin(q * 5 + i), np.minimum(q, 1.05), mix(.5, 3, r.random())); m = tail(np.arange(8) / 8, np.minimum(q, 1.)[:, None]).mean(1); locks.append(ribbon(pts, mix(4, 10, r.random()), vary(colour, r), int(r.integers(1, 1e6)), pts - m)); ws.append(np.tile(smooth(.22, .62, q), 2))
    l = ribbons('strands', locks, form, 'tie'); l.weight = np.concatenate(ws); band = rope([(-1, -24, -160), (0, -33, -170)], 13, (110, 26, 38), 1, form, 'tie', twist=1, turns=.2, nv=4, name='band', taper=0); band.kind = 'cloth'; band.weight = np.zeros(len(band.p)); return body + [ribbons('strands', items, form), c, l, band]

# Beards ------------------------------------------------------------------
def beard(h, colour, seed, length=lambda th: 6., rows=7, spread=88., light=None, grey=0., moustache=True, side=1., out=.42, pitch=.62, n=76, rough=2.6):
    """Rows of short hairs from the jaw line to the throat, each row lying over the next."""
    who, form = h['who'], h['form']; F = cast.FRAME[form]; r = np.random.default_rng(seed); v = H.unplace(h['hi'][0], form); t = k.tree(v, h['hi'][1]); c = np.array([0, F['lip'] - 2, -34.]); items = []
    def cast_ray(d): hit = t.ray_cast(Vector(c + np.array(d) * 160), Vector(-np.array(d)), 200)[0]; return np.array(hit) if hit is not None else c + np.array(d) * 60
    th = np.radians(np.linspace(-spread, spread, n + 1)); a = np.degrees(abs(th)); top = np.interp(a, [0, 14, 26, 40, 55, 70, 88], [-20, -16, -2, 3, 12, 22, 30]) * side
    for j in range(rows):
        q = j / max(1, rows - 1); el = np.radians(mix(top, np.interp(a, [0, 30, 60, 88], [-58, -56, -44, -24]), q) + rough * (r.random(n + 1) * 2 - 1)); d = np.stack([np.sin(th) * np.cos(el), np.sin(el), np.cos(th) * np.cos(el)], 1); P = np.array([cast_ray(x) for x in d]); N = unit(P - c); L = np.array([length(x) for x in a]) * (.55 + .45 * np.sin(min(1., q * 1.6 + .25) * pi / 2)) * (.72 + .5 * r.random(n + 1)) * smooth(spread + 2, spread - 14, a)
        fall = unit(np.array([0, -1., .10])[None] + N * out * np.array([1, .3, 1])); root = P - N * .3; mid = root + fall * (L * .5)[:, None] + N * (1.5 + .7 * q); tip = root + fall * L[:, None] + N * (.9 + .12 * L[:, None]); p = np.concatenate([root, mid, tip]); m = n + 1
        f = np.array([(b * m + i, b * m + i + 1, (b + 1) * m + i) for b in range(2) for i in range(n)] + [(b * m + i + 1, (b + 1) * m + i + 1, (b + 1) * m + i) for b in range(2) for i in range(n)]); run = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))] / pitch + 500 * j
        tone = np.array(colour, float)[None] * (.8 + .4 * r.random((m, 1)))
        if light is not None: g = r.random((m, 1)) < grey; tone = np.where(g, np.array(light, float)[None] * (.85 + .3 * r.random((m, 1))), tone)
        items.append((p, f, unit(np.tile(N, (3, 1)) + [0, -.15, 0]), np.tile(tone, (3, 1)), np.concatenate([np.stack([run, np.full(m, z)], 1) for z in (2.1, 2.5, 3.)])))
    chunks = [ribbons('beard', items, form, 'jaw', 'hair')]
    if moustache: chunks.append(whiskers(h, colour, seed + 1, light=light, grey=grey))
    return chunks
def whiskers(h, colour, seed, thick=1., light=None, grey=0., reach=27.):
    who, form = h['who'], h['form']; F = cast.FRAME[form]; z = skin_front(h); r = np.random.default_rng(seed); items = []; n = 46
    for layer in range(3):
        x = np.linspace(-reach, reach, n + 1); a = abs(x); y0 = F['lip'] + 12.6 - 2.2 * layer + 1.6 * smooth(0, 6, a) - .0105 * a ** 2 + .5 * np.sin(x * .6 + layer * 2); L = (7. - .7 * layer) * thick * (.62 + .6 * r.random(n + 1)) * smooth(reach + 1, reach - 7, a) * mix(.75, 1., smooth(0, 5, a))
        root = np.array([(i, j, (z(i, j) or 18) - .2) for i, j in zip(x, y0)]); lean = np.sign(x) * .55 * smooth(0, 9, a); tip = root + np.stack([lean * L, -L, .8 + .22 * L], 1); mid = (root + tip) / 2 + [0, .2, 1.3]; P = np.concatenate([root, mid, tip]); m = n + 1; f = np.array([(b * m + i, b * m + i + 1, (b + 1) * m + i) for b in range(2) for i in range(n)] + [(b * m + i + 1, (b + 1) * m + i + 1, (b + 1) * m + i) for b in range(2) for i in range(n)])
        tone = np.array(colour, float)[None] * (.8 + .4 * r.random((m, 1)))
        if light is not None: g = r.random((m, 1)) < grey; tone = np.where(g, np.array(light, float)[None], tone)
        items.append((P, f, unit(np.stack([np.tile(x / 40, 3), np.zeros(3 * m), np.ones(3 * m)], 1)), np.tile(tone, (3, 1)), np.concatenate([np.stack([(x + 40) / .58 + 90 * layer, np.full(m, q)], 1) for q in (2.3, 2.62, 3.)])))
    return ribbons('beard', items, form, 'head', 'hair')

# Headwear ----------------------------------------------------------------
def tupi(h, colour=(226, 219, 203), band=(191, 170, 126)):
    """The white prayer cap: a soft upright band and a flat, stitched crown."""
    s = Scalp(h); form = h['form']; nu = 56; az = np.arange(nu + 1) / nu * 2 * pi; dirs = np.stack([np.sin(az), np.zeros(nu + 1), np.cos(az)], 1); c = np.array([0, 0, -70.]); rows = []
    base = 60 + 4 * np.cos(az) - 12 * smooth(.2, -1., np.cos(az))
    def outline(y): return np.array([np.hypot(*(s.at(unit(np.array([d[0], (y_ - 28) / 85, d[2]])), 0.)[[0, 2]] - [0, -70.])) for d, y_ in zip(dirs, y)])
    # Walls lean in with the skull, then a soft crown closes over it.
    r0 = outline(np.full(nu + 1, 58.)) + 3.4; top = 112.; prof = [(0, .992, 0), (.02, 1.010, 0), (.13, 1.008, 0), (.15, .998, 0), (.45, .975, 0), (.72, .938, 0), (.90, .895, 0), (1., .845, 0), (1.05, .74, 0), (1.10, .56, 0), (1.135, .32, 0), (1.15, .02, 0)]
    for q, w, _ in prof: y = mix(base, top, min(q, 1.)) + max(0, q - 1) * 92; rows.append(np.stack([dirs[:, 0] * r0 * w, y, -70 + dirs[:, 2] * r0 * w], 1))
    P = np.concatenate(rows); f = grid_faces(nu + 1, len(prof)); g = H.place(P, form); f = face_out(g, f, H.place(np.array([[0, 70., -70.]]), form)[0]); n = vertex_normals(g, f)
    for j in range(len(prof)): a, b = j * (nu + 1), j * (nu + 1) + nu; m = unit(n[a] + n[b]); n[a] = n[b] = m
    U = np.tile(az / 6.28, len(prof)); V = np.repeat([q for q, _, _ in prof], nu + 1); stitch = (np.sin(U * 6.28 * 28) * np.sin(V * 34) > .55) * (V > .16) * (V < 1.); edge = (V < .14); rgb = np.where(edge[:, None], np.array(band, float), np.array(colour, float)) * (1 - .10 * stitch)[:, None] * (.92 + .08 * smooth(0, .3, V))[:, None]
    c_ = Chunk('tupi', 'cloth', 'head', g, f, n, rgb, np.stack([U * 4, V], 1)); return [c_]

def shade_hair(h, chunks, extra=()):
    """Darken hair where the head, the ears or other hair closes over it."""
    trees = [k.tree(*h['hi'][:2])] + [k.tree(c.p, c.f) for c in chunks if c.name in SOLID] + list(extra)
    for c in chunks:
        a = k.occlusion(c.p + c.n * .0008, c.n, trees, .03); c.rgb = c.rgb * (.4 + .6 * a)[:, None]
    return chunks
def bury(h, depth=3.4):
    """Lower the scalp a little under the hair, so that no coarse triangle of it breaks through."""
    c = h['cap'].s.centre; v = H.unplace(h['p'], h['form']); d = v - c; w = smooth(.80, 1., h['hairline']); v = v - unit(d) * (depth * w)[:, None]
    h['p'] = H.place(v, h['form']); h['ob'].data.vertices.foreach_set('co', h['p'].astype(np.float32).ravel()); h['ob'].data.update()
def scalp_tint(h):
    """How much of the scalp shows root colour: everything under the cap."""
    if h.get('cap') is None: return None
    v = H.unplace(h['p'], h['form']); cap = h['cap']; d = unit(v - cap.s.centre); az = np.degrees(np.arctan2(d[:, 0], d[:, 2])); need = np.interp(az % 360, np.arange(360), cap.need, period=360)
    return smooth(-7., 4.5, v[:, 1] - need) * (np.linalg.norm(v - cap.s.centre, axis=1) < cap.s.radius(d) + 3)
