# A small set of shapes for the TSC hall. Everything is given in the frame of
# the hall: x across the seats, y up, z from the stage to the lawn, metres.
# Every flat piece gets a place in the painted sheet (what it is made of) and
# a second place in the light sheet (how much light falls on it).
import json, math, os, random
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
PLAN = json.load(open(os.path.join(HERE, 'plan.json')))
CELL = json.load(open(os.path.join(HERE, 'atlas.json')))
rnd = random.Random(1212)

def srgb(h):
    """A screen colour as linear light, because glTF stores vertex colours so."""
    if isinstance(h, (tuple, list)):
        return tuple(h)
    out = []
    for s in (16, 8, 0):
        v = (h >> s & 255) / 255
        out.append(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4)
    # Black things are never quite black: a dusty case still shows its edges.
    return tuple(.017 + v * .55 if max(out) < .037 else v for v in out)

def shade(c, k):
    return tuple(v * k for v in srgb(c))

class Mesh:
    def __init__(self, name):
        self.name, self.v, self.uv, self.lm, self.col, self.fx, self.f = name, [], [], [], [], [], []

class Kit:
    def __init__(self):
        self.nodes, self.charts, self.M, self.node, self.lamps = {}, [], [np.eye(4)], None, []
        self.density = 10

    # ---- where the next piece goes
    def lamp(self, r, code, p=(0, 0, 0)):
        """A place where the game lets a lamp glow into the air."""
        m = self.M[-1]
        q = m[:3, :3] @ np.asarray(p, float) + m[:3, 3]
        self.lamps.append([round(float(v), 3) for v in q] + [r, int(code)])

    def on(self, name):
        self.node = self.nodes.setdefault(name, Mesh(name))
        return self

    def at(self, x=0, y=0, z=0, yaw=0, pitch=0, roll=0, scale=1):
        kit = self
        cy, sy, cp, sp, cr, sr = (f(a) for a in (yaw, pitch, roll) for f in (math.cos, math.sin))
        Y = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
        X = np.array([[1, 0, 0], [0, cp, -sp], [0, sp, cp]])
        Z = np.array([[cr, -sr, 0], [sr, cr, 0], [0, 0, 1]])
        m = np.eye(4)
        m[:3, :3] = Y @ X @ Z * scale
        m[:3, 3] = x, y, z

        class Place:
            def __enter__(self):
                kit.M.append(kit.M[-1] @ m)

            def __exit__(self, *_):
                kit.M.pop()
        return Place()

    # ---- pieces of the light sheet
    def chart(self, w, h, d=None):
        d = self.density if d is None else d
        if d > 1: d *= 1.3 if max(w, h) > 1.2 else 1.08
        W, H = max(1, round(w * d)), max(1, round(h * d))
        self.charts.append([W, H])
        return len(self.charts) - 1

    def vert(self, p, uv, lm, col, fx):
        n, m = self.node, self.M[-1]
        q = m[:3, :3] @ np.asarray(p, float) + m[:3, 3]
        n.v.append(tuple(q)); n.uv.append(uv); n.lm.append(lm); n.col.append(col); n.fx.append(fx)
        return len(n.v) - 1

    @staticmethod
    def place(cell, s, t):
        x, y, w, h = CELL[cell]['at']
        return (x + s * w, 1 - (y + (1 - t) * h))

    # ---- a flat surface of any size, cut where the paint repeats
    def plane(self, o, U, V, w, h, cell='white', tint=(1, 1, 1), fx=0, d=None, m=None, holes=(), top=None, turn=False,
              shift=(0, 0), fit=False, step=None, colour=None, mirror=False):
        """o is the lower left corner seen from the front, U right, V up. Holes are
        (s0, t0, s1, t1). `top(s)` cuts the upper edge, for walls under the vault."""
        o, U, V = (np.asarray(a, float) for a in (o, U, V))
        mw, mh = m or CELL[cell]['m']
        if turn:
            mw, mh = mh, mw
        col = srgb(tint)
        chart = self.chart(w, h, d)
        if fit:
            shift = (rnd.random() * max(0, mw - w - .002), rnd.random() * max(0, mh - h - .002))
        S = {0., w}
        T = {0., h}
        for q, L, M_, K in ((S, w, mw, shift[0]), (T, h, mh, shift[1])):
            k = math.ceil((K + 1e-6) / M_)
            while k * M_ - K < L - 1e-6:
                q.add(k * M_ - K); k += 1
        for a, b, c, e in holes:
            S |= {max(0, a), min(w, c)}
            T |= {max(0, b), min(h, e)}
        if top or step:
            n = max(1, round(w / (step or .55)))
            S |= {w * i / n for i in range(n + 1)}
        S, T = sorted(S), sorted(T)
        S = [a for i, a in enumerate(S) if i == 0 or a - S[i - 1] > 1e-5]
        T = [a for i, a in enumerate(T) if i == 0 or a - T[i - 1] > 1e-5]
        for i in range(len(S) - 1):
            s0, s1 = S[i], S[i + 1]
            for j in range(len(T) - 1):
                t0, t1 = T[j], T[j + 1]
                sm, tm = (s0 + s1) / 2, (t0 + t1) / 2
                if any(a - 1e-6 < sm < c + 1e-6 and b - 1e-6 < tm < e + 1e-6 for a, b, c, e in holes):
                    continue
                poly = [(s0, t0), (s1, t0), (s1, t1), (s0, t1)]
                if top:
                    h0, h1 = top(s0), top(s1)
                    line = lambda s: h0 + (h1 - h0) * (s - s0) / (s1 - s0)
                    poly = clip(poly, line)
                    if len(poly) < 3:
                        continue
                ki, kj = math.floor((sm + shift[0]) / mw), math.floor((tm + shift[1]) / mh)
                ids = []
                for s, t in poly:
                    a, b = (s + shift[0]) / mw - ki, (t + shift[1]) / mh - kj
                    if mirror and ki % 2:
                        a = 1 - a
                    if turn:
                        a, b = b, a
                    c = colour(s / w, t / h) if colour else col
                    ids.append(self.vert(o + U * s + V * t, self.place(cell, a, b), (chart, s / w, t / h), c, fx))
                self.node.f.append(ids)

    def quad(self, a, b, c, d, cell='white', tint=(1, 1, 1), fx=0, uv=(0, 0, 1, 1), den=None, cols=None):
        """Corners from the lower left, against the clock. The whole cell by default."""
        w = np.linalg.norm(np.subtract(b, a)); h = np.linalg.norm(np.subtract(d, a))
        chart = self.chart(w, h, den)
        u0, v0, u1, v1 = uv
        col = [srgb(tint)] * 4 if cols is None else cols
        ids = [self.vert(p, self.place(cell, s, t), (chart, x, y), k, fx) for p, s, t, x, y, k in
               ((a, u0, v0, 0, 0, col[0]), (b, u1, v0, 1, 0, col[1]), (c, u1, v1, 1, 1, col[2]), (d, u0, v1, 0, 1, col[3]))]
        self.node.f.append(ids)

    # ---- solids
    def box(self, x, y, z, w, h, d, cell='white', tint=(1, 1, 1), fx=0, faces='nsewt', turn=False, den=None, m=None, topcell=None):
        """Base in the middle of the floor plan, like b.box in the game."""
        a, b, c, e, f, g = x - w / 2, x + w / 2, y, y + h, z - d / 2, z + d / 2
        k = dict(tint=tint, fx=fx, turn=turn, d=den, m=m, fit=True)
        X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
        nx, nz = (-1, 0, 0), (0, 0, -1)
        if 's' in faces: self.plane((a, c, g), X, Y, w, h, cell, **k)
        if 'n' in faces: self.plane((b, c, f), nx, Y, w, h, cell, **k)
        if 'e' in faces: self.plane((b, c, g), nz, Y, d, h, cell, **k)
        if 'w' in faces: self.plane((a, c, f), Z, Y, d, h, cell, **k)
        if 't' in faces: self.plane((a, e, g), X, nz, w, d, topcell or cell, **k)
        if 'b' in faces: self.plane((a, c, f), X, Z, w, d, cell, **k)

    def beam(self, a, b, w, h, cell='white', tint=(1, 1, 1), fx=0, up=(0, 1, 0), den=None, turn=False, ends=False):
        """A bar from a to b, w wide and h high around its middle."""
        a, b, up = (np.asarray(v, float) for v in (a, b, up))
        L = np.linalg.norm(b - a); D = (b - a) / L
        X = np.cross(D, up); X /= np.linalg.norm(X); Y = np.cross(X, D)
        k = dict(tint=tint, fx=fx, d=den, turn=not turn, fit=True)
        self.plane(a + X * w / 2 - Y * h / 2, D, Y, L, h, cell, **k)
        self.plane(b - X * w / 2 - Y * h / 2, -D, Y, L, h, cell, **k)
        self.plane(a + X * w / 2 + Y * h / 2, D, -X, L, w, cell, **k)
        self.plane(a - X * w / 2 - Y * h / 2, D, X, L, w, cell, **k)
        if ends:
            self.plane(b + X * w / 2 - Y * h / 2, -X, Y, w, h, cell, **k)
            self.plane(a - X * w / 2 - Y * h / 2, X, Y, w, h, cell, **k)

    def surface(self, fn, nu, nv, w, h, cell='white', tint=(1, 1, 1), fx=0, d=None, m=None, colour=None, uv=None, close=False, shift=(0, 0)):
        """A bent sheet. fn(a, b) with a and b from 0 to 1 gives the point."""
        chart = self.chart(w, h, d)
        mw, mh = m or CELL[cell]['m']
        col = srgb(tint)
        def cuts(n, L, M_, k0):
            q = {i / n for i in range(n + 1)}
            if uv is None:
                k = math.ceil((k0 + 1e-6) / M_)
                while k * M_ - k0 < L - 1e-6:
                    q.add((k * M_ - k0) / L); k += 1
            q = sorted(q)
            return [a for i, a in enumerate(q) if i == 0 or a - q[i - 1] > 1e-5]
        A, B, known = cuts(nu, w, mw, shift[0]), cuts(nv, h, mh, shift[1]), {}
        for i in range(len(A) - 1):
            for j in range(len(B) - 1):
                am, bm = (A[i] + A[i + 1]) / 2, (B[j] + B[j + 1]) / 2
                ki, kj = math.floor((am * w + shift[0]) / mw), math.floor((bm * h + shift[1]) / mh)
                ids = []
                for p, q in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)):
                    key = (p, q, ki, kj) if uv is None else (p, q)
                    if key not in known:
                        a, b = A[p], B[q]
                        if uv is None:
                            at = self.place(cell, (a * w + shift[0]) / mw - ki, (b * h + shift[1]) / mh - kj)
                        else:
                            at = self.place(cell, uv[0] + a * (uv[2] - uv[0]), uv[1] + b * (uv[3] - uv[1]))
                        known[key] = self.vert(fn(a, b), at, (chart, a, b), colour(a, b) if colour else col, fx)
                    ids.append(known[key])
                self.node.f.append(ids)

    def cyl(self, x, y, z, r, h, n=8, cell='white', tint=(1, 1, 1), fx=0, r2=None, cap='t', den=None, uv=None, arc=(0, 1)):
        r2 = r if r2 is None else r2
        ang = lambda a: (arc[0] + a * (arc[1] - arc[0])) * 2 * math.pi
        self.surface(lambda a, b: (x + (r + (r2 - r) * b) * math.sin(ang(a)), y + h * b, z + (r + (r2 - r) * b) * math.cos(ang(a))),
                     n, 1, 2 * math.pi * max(r, r2) * (arc[1] - arc[0]), h, cell, tint, fx, den, uv=uv or (0, 0, 1, 1))
        if 't' in cap: self.disc((x, y + h, z), (0, 1, 0), r2, n, cell, tint, fx, den)
        if 'b' in cap: self.disc((x, y, z), (0, -1, 0), r, n, cell, tint, fx, den)

    def disc(self, c, normal, r, n=12, cell='white', tint=(1, 1, 1), fx=0, den=None, up=(0, 0, -1), uv=(0, 0, 1, 1), squash=1):
        c, N = np.asarray(c, float), np.asarray(normal, float)
        N /= np.linalg.norm(N)
        up = np.asarray((0, 1, 0) if abs(N[1]) < .9 else up, float)
        X = np.cross(up, N); X /= np.linalg.norm(X); Y = np.cross(N, X)
        chart, col = self.chart(2 * r, 2 * r, den), srgb(tint)
        ids = []
        for i in range(n):
            a = 2 * math.pi * (i + .5) / n
            s, t = math.cos(a), math.sin(a)
            ids.append(self.vert(c + X * r * s + Y * r * t * squash, self.place(cell, uv[0] + (s + 1) / 2 * (uv[2] - uv[0]), uv[1] + (t + 1) / 2 * (uv[3] - uv[1])),
                                 (chart, (s + 1) / 2, (t + 1) / 2), col, fx))
        self.node.f.append(ids)

    def tube(self, pts, r, n=5, cell='white', tint=(1, 1, 1), fx=0, den=None, close=False):
        """A round bar along points."""
        P = [np.asarray(p, float) for p in pts]
        m = len(P)
        L = [0.]
        for i in range(1, m):
            L.append(L[-1] + np.linalg.norm(P[i] - P[i - 1]))
        frames, up = [], None
        for i in range(m):
            D = P[min(m - 1, i + 1)] - P[max(0, i - 1)]
            D /= np.linalg.norm(D)
            if up is None:
                up = np.array([0, 1, 0.]) if abs(D[1]) < .9 else np.array([1, 0, 0.])
            X = np.cross(up, D); X /= np.linalg.norm(X); up = np.cross(D, X)
            frames.append((X, up))
        chart, col, ids = self.chart(L[-1], 2 * math.pi * r, den), srgb(tint), []
        for i in range(m):
            row = []
            for k in range(n + 1):
                a = 2 * math.pi * k / n
                p = P[i] + frames[i][0] * r * math.cos(a) + frames[i][1] * r * math.sin(a)
                row.append(self.vert(p, self.place(cell, .1 + .8 * (k / n), .1 + .8 * (L[i] / L[-1])), (chart, L[i] / L[-1], k / n), col, fx))
            ids.append(row)
        for i in range(m - 1):
            for k in range(n):
                self.node.f.append([ids[i][k], ids[i][k + 1], ids[i + 1][k + 1], ids[i + 1][k]])

    def ribbon(self, pts, w, y, tint=0x15161a, den=4):
        """A cable lying on the floor, as a flat strip."""
        P = [np.asarray((p[0], y, p[1]), float) for p in pts]
        chart, col, last = self.chart(len(P) * .1, w, den), srgb(tint), None
        for i, p in enumerate(P):
            D = P[min(len(P) - 1, i + 1)] - P[max(0, i - 1)]
            D /= np.linalg.norm(D)
            N = np.array([D[2], 0, -D[0]]) * w / 2
            t = i / (len(P) - 1)
            now = [self.vert(p + N, self.place('white', .5, .5), (chart, t, 0), col, 0), self.vert(p - N, self.place('white', .5, .5), (chart, t, 1), col, 0)]
            if last:
                self.node.f.append([last[0], now[0], now[1], last[1]])
            last = now

    def ball(self, c, r, n=6, m=4, cell='white', tint=(1, 1, 1), fx=0, squash=1, den=None):
        self.surface(lambda a, b: (c[0] + r * math.sin(math.pi * b) * math.sin(2 * math.pi * a), c[1] - r * squash * math.cos(math.pi * b), c[2] + r * math.sin(math.pi * b) * math.cos(2 * math.pi * a)),
                     n, m, 6.28 * r, 3.14 * r, cell, tint, fx, den, uv=(0, 0, 1, 1))

    def cloth(self, a, b, y0, y1, folds, amp, tint, cell='cloth', rows=1, per=4, d=None, fx=0, wave=0, gather=0, deep=.55, seed=1, flare=0, back=None):
        """Hanging cloth from a to b (x, z). The dye is darker in the folds.
        `back` is the colour of the other side, which has light of its own. It
        hangs 8 mm behind, because two sheets in one place would shade each
        other black."""
        r = random.Random(seed)
        ph = [r.random() * 6.28 for _ in range(4)]
        ax, az, bx, bz = *a, *b
        L = math.hypot(bx - ax, bz - az)
        nx, nz = -(bz - az) / L, (bx - ax) / L
        def off(s, t):
            q = s * folds * 2 * math.pi
            v = math.sin(q + ph[0] + .5 * math.sin(s * folds * .9 + ph[1])) * (.75 + .25 * math.sin(s * folds * 1.7 + ph[2]))
            return v * (1 + flare * (1 - t))
        def fn(s, t):
            v = off(s, t) * amp
            y = y0 + (y1 - y0) * t
            if wave and t < .5:
                y += wave * math.sin(s * folds * math.pi / 2 + ph[3]) * (1 - 2 * t)
            side = gather * math.sin(s * folds * 2 * math.pi * .5 + ph[1]) * (1 - t)
            return (ax + (bx - ax) * s + nx * v + side, y, az + (bz - az) * s + nz * v)
        def colour(s, t, dye=tint, side=1):
            k = 1 - deep * max(0, .5 - .5 * side * off(s, t)) ** 1.3
            return tuple(c * k for c in srgb(dye))
        self.surface(fn, folds * per, rows, L * 1.25, y1 - y0, cell, tint, fx, d, colour=colour)
        if back is not None:
            def behind(s, t):
                x, y, z = fn(1 - s, t)
                return (x - nx * .008, y, z - nz * .008)
            self.surface(behind, folds * per, rows, L * 1.25, y1 - y0, cell, back, fx, d and d * .7, colour=lambda s, t: colour(1 - s, t, back, -1))

def clip(poly, line):
    """Keep what lies below line(s)."""
    out = []
    for i, (s, t) in enumerate(poly):
        p, q = poly[i - 1]
        a, b = q - line(p), t - line(s)
        if (a <= 1e-7) != (b <= 1e-7):
            k = a / (a - b)
            out.append((p + (s - p) * k, q + (t - q) * k))
        if b <= 1e-7:
            out.append((s, t))
    return out

def pack(charts, size, pad=2):
    """Always the lowest free place, tall pieces first. Returns the corner of
    every piece and the height that was needed."""
    order = sorted(range(len(charts)), key=lambda i: (-max(charts[i][1], charts[i][0] * .35), -charts[i][0]))
    at, line = [None] * len(charts), [(0, 0, size)]            # x, height, width
    for i in order:
        w, h = charts[i]
        p = pad if max(w, h) > 5 else 1                       # tiny pieces need less room
        w, h, best = w + p, h + p, None
        for k in range(len(line)):
            x, y, room, j = line[k][0], 0, 0, k
            if x + w > size: break
            waste = 0
            while room < w:
                y = max(y, line[j][1]); room += line[j][2]; j += 1
            if best is None or y < best[0]: best = (y, k, x)
        y, k, x = best
        if y + h > size: raise SystemExit('The light sheet is full')
        at[i] = (x, y)
        new, end = [(x, y + h, w)], x + w
        j = k
        while j < len(line) and line[j][0] < end:
            a, b, c = line[j]
            if a + c > end: new.append((end, b, a + c - end))
            j += 1
        line[k:j] = new
        # Join steps of equal height.
        flat = [line[0]]
        for a, b, c in line[1:]:
            if flat[-1][1] == b: flat[-1] = (flat[-1][0], b, flat[-1][2] + c)
            else: flat.append((a, b, c))
        line = flat
    return at, max(b for _, b, _ in line)
