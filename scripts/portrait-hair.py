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
        self.need = need; self.split = 0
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
    root = smooth(0, .12, t); shade = (.62 + .38 * root) * (.93 + .15 * cap.clump(u, t))
    rgb = np.array(colour)[None] * shade[:, None]
    if cap.split:
        # Scalp shows along the part.
        w = abs((u + .5) % 1 - .5) * 360 / cap.split; line = smooth(.012, .002, t) * smooth(.02, .2, w) * smooth(1.04, .96, w); rgb = rgb * (1 - line)[:, None] + np.array(cap.scalp) * line[:, None]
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

def swept(cap, colour, count, seed, lift=(1.0, 2.6), width=(5, 13), steps=9, us=None, length=(.35, .8), bend=.02):
    """Ribbons that travel with the cap towards its pole."""
    r = np.random.default_rng(seed); items = []
    for i in range(count):
        u = us(r) if us else r.random(); t0 = r.random() ** 1.7 * .62; L = mix(*length, r.random()); t1 = min(.985, t0 + L); t = np.linspace(t0, t1, steps)
        uu = u + bend * (r.random() - .5) * np.sin(np.linspace(0, 1, steps) * pi); e = mix(*lift, r.random())
        rise = e * np.sin(np.linspace(.12, 1, steps) * pi * .8)
        pts = cap.at(uu, t, rise); items.append(ribbon(pts, mix(*width, r.random() ** 1.5), vary(colour, r), int(r.integers(1, 1e6)), pts - cap.s.centre))
    return items

def fringe(cap, colour, seed, reach=5.5, inside=.075, n=150, pitch=.62, skip=0.):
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
            for e, back in ((lo_, 0.), (hi_, 1.)):
                yy = y + e * hgt - back * lean * .22 * q; xx = x + lean * (back - .4); P.append(np.array([(a, b, (z(s * a, b) or 10) + .3 + .4 * back + .1 * j) for a, b in zip(xx, yy)]))
            p = np.concatenate(P) * np.array([s, 1, 1]); f = np.array([(i, i + 1, i + m) for i in range(m - 1)] + [(i + 1, i + m + 1, i + m) for i in range(m - 1)])
            n = np.tile([0., .15, 1.], (2 * m, 1)) + np.stack([s * np.tile(q, 2) * .8, np.zeros(2 * m), np.zeros(2 * m)], 1); cols = x / .52 + 90 * j + 7
            uv = np.concatenate([np.stack([cols, np.full(m, 2.)], 1), np.stack([cols, np.full(m, 3.)], 1)]); items.append((p, f, unit(n), np.tile(np.array(colour, float) * tone, (2 * m, 1)), uv))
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
    form = h['form']; F = cast.FRAME[form]; woman = form == cast.WOMAN; out = []; r = F['globe']; front = skin_front(h)
    for s in (-1, 1):
        up, low = aperture(h, s)
        for which, edge, reach in (('lid', up, 6.4 if woman else 4.2), ('lowerLid', low, 2.9 if woman else 1.9)):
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

def shade_hair(h, chunks, extra=()):
    """Darken hair where the head, the ears or other hair closes over it."""
    trees = [k.tree(*h['hi'][:2])] + [k.tree(c.p, c.f) for c in chunks if c.name in ('cap', 'bun')] + list(extra)
    for c in chunks:
        a = k.occlusion(c.p + c.n * .0008, c.n, trees, .03); c.rgb = c.rgb * (.4 + .6 * a)[:, None]
    return chunks
def scalp_tint(h):
    """How much of the scalp shows root colour: everything under the cap."""
    v = H.unplace(h['p'], h['form']); cap = h['cap']; d = unit(v - cap.s.centre); az = np.degrees(np.arctan2(d[:, 0], d[:, 2])); need = np.interp(az % 360, np.arange(360), cap.need, period=360)
    return smooth(-3.5, 4.5, v[:, 1] - need) * (np.linalg.norm(v - cap.s.centre, axis=1) < cap.s.radius(d) + 3)
