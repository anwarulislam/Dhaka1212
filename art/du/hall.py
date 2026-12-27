# The TSC auditorium, built from the numbers of src/du-plan.js.
# What is documented and what is our reading of it stands in the notes of the
# task and in public/dhaka/du/NOTICE.txt. In short: the vault, the level floor,
# chairs, tiles, side walls, battens, fans and the dressing of the stage follow
# dated photographs. Ribs, foyer, wings and every object in them are invented.
import math
from kit import Kit, PLAN, srgb, shade, rnd

H, SEAT, STAGE, MIC, DESK = PLAN['hall'], PLAN['seating'], PLAN['stage'], PLAN['mics'], PLAN['soundDesk']
R, RISE, ST = H['radius'], H['rise'], H['stage']
def V(x): return RISE * (1 - (x / R) ** 2)
def half(y): return R * math.sqrt(max(0, 1 - y / RISE))

SIDE = H['wall'] - .03                     # face of the long walls
REAR, LOBBY = H['inner'] - .12, H['inner'] + .12   # the wall with the doors, both faces
FRONT, BACK, DECK = ST['front'], ST['back'], ST['height']
GLASS = H['gable'] - .1                    # inner face of the street screens
LAND = .023                                # just above the lawn that runs below the hall
LINING = .045                              # our lining hangs inside the vault
TOP = 2.16                                 # head of the long walls
RIBS = [-5.2, -.8, 3.6, 8.0, 12.4]
BAYS = [-3.0, 1.4, 5.8]
DOORS = H['doors']['inner']; HEAD = H['doors']['innerHeight']
STREET = H['doors']['street']; SHEAD = H['doors']['height']
WING = H['wings']

# What a piece does with light, see src/tsc-model.js. Sixteen lamps, then the
# shine of the surface in steps of sixteen.
DAY, TUBE, WARM, KEY, WASHA, WASHB, SIGN, AIR, FLICK, WORK, SCREEN, BORROW, DEAD, DESKLIT, NIGHTGLOW = range(1, 16)
TILE, STONE, VARNISH = 16, 32, 48

PALE, CREAM, CHAR = 0xd5dfe6, 0xf0e4cb, 0x4d4b4b
WOOD, STEEL, BRASS, BLACK = 0xffffff, 0xb8bab6, 0xc9a24e, 0x17171a
CRIMSON, INK, ROYAL, OXBLOOD = 0xa3202f, 0x383b45, 0x2446a0, 0x8c1a27
LEG = 0x4d505c                             # black cloth seen from close by in the wings
REDBACK = 0xa0655c                         # the other side of the red curtains
K = Kit()

def wall(z, facing, x0, x1, y0, y1=99, holes=(), cell='plaster', tint=PALE, d=10, inset=.05, step=.9, **k):
    """A wall across the hall, cut by the vault. Holes are (x0, y0, x1, y1)."""
    lim = lambda x: min(y1, V(x) - inset)
    n = 60
    h = max(lim(x0 + (x1 - x0) * i / n) for i in range(n + 1)) - y0
    if facing > 0:
        o, U, X = (x0, y0, z), (1, 0, 0), lambda s: x0 + s
        cut = [(a - x0, b - y0, c - x0, e - y0) for a, b, c, e in holes]
    else:
        o, U, X = (x1, y0, z), (-1, 0, 0), lambda s: x1 - s
        cut = [(x1 - c, b - y0, x1 - a, e - y0) for a, b, c, e in holes]
    flat = min(lim(x0 + (x1 - x0) * i / n) for i in range(n + 1)) >= y1 - 1e-6
    K.plane(o, U, (0, 1, 0), x1 - x0, h, cell, tint, d=d, holes=cut, top=None if flat else lambda s: max(0, lim(X(s)) - y0), step=step if not flat else None, **k)

def long_wall(side, z0, z1, y0, y1, cell, tint, holes=(), x=SIDE, d=12, **k):
    """A wall along the hall. Holes are (z0, y0, z1, y1)."""
    if side > 0:
        K.plane((x, y0, z0), (0, 0, 1), (0, 1, 0), z1 - z0, y1 - y0, cell, tint, d=d, holes=[(a - z0, b - y0, c - z0, e - y0) for a, b, c, e in holes], **k)
    else:
        K.plane((-x, y0, z1), (0, 0, -1), (0, 1, 0), z1 - z0, y1 - y0, cell, tint, d=d, holes=[(z1 - c, b - y0, z1 - a, e - y0) for a, b, c, e in holes], **k)

def floor(x0, x1, z0, z1, y, cell, tint=0xffffff, fx=0, d=12, **k):
    K.plane((x0, y, z1), (1, 0, 0), (0, 0, -1), x1 - x0, z1 - z0, cell, tint, fx=fx, d=d, **k)

def ceiling(x0, x1, z0, z1, y, cell, tint=0xffffff, fx=0, d=10, **k):
    K.plane((x0, y, z0), (1, 0, 0), (0, 0, 1), x1 - x0, z1 - z0, cell, tint, fx=fx, d=d, **k)

# Even steps along the curve of the vault, so boards keep their width.
_arc = [(0., 0.)]
for _i in range(1, 2001):
    _x = 10.36 * _i / 2000; _p = 10.36 * (_i - 1) / 2000
    _arc.append((_arc[-1][0] + math.hypot(_x - _p, V(_x) - V(_p)), _x))
ARC = _arc[-1][0]
def across(a):
    s = (2 * a - 1) * ARC; q = abs(s)
    lo, hi = 0, 2000
    while hi - lo > 1:
        m = (lo + hi) // 2
        if _arc[m][0] < q: lo = m
        else: hi = m
    (s0, x0), (s1, x1) = _arc[lo], _arc[hi]
    return math.copysign(x0 + (x1 - x0) * ((q - s0) / (s1 - s0) if s1 > s0 else 0), s)
def under(x, off):
    """A point `off` below the vault, measured square to it."""
    g = 2 * RISE * x / R ** 2; n = math.hypot(1, g)
    return x - off * g / n, V(x) - off / n

# ---------------------------------------------------------------------------
def vault():
    K.on('hall')
    for z0, z1, tint, d, n in ((FRONT, REAR, 0xfbfaf4, 8, 30), (BACK + .05, FRONT - .3, 0xa09c98, 5, 24)):
        def fn(a, b):
            x, y = under(across(a), LINING)
            return (x, y, z0 + (z1 - z0) * b)
        K.on('hall' if z0 == FRONT else 'stage').surface(fn, n, 1, 2 * ARC, z1 - z0, 'vault', tint, d=d)
    K.on('hall')
    for z in RIBS:
        w, deep = .3, .2
        for z0, z1, o0, o1, flip in ((z - w / 2, z + w / 2, deep, deep, 0), (z - w / 2, z - w / 2, LINING, deep, 1), (z + w / 2, z + w / 2, deep, LINING, 1)):
            def fn(a, b):
                x, y = under(across(a), o0 + (o1 - o0) * b)
                return (x, y, z0 + (z1 - z0) * b)
            K.surface(fn, 30, 1, 2 * ARC, w if not flip else deep, 'vault', 0xfffaf0, d=6, uv=None if not flip else (0, .2, 1, .24))
    # The beam the vault springs from, with a conduit along it.
    for s in (-1, 1):
        for z0, z1, node in ((FRONT, REAR, 'hall'), (LOBBY, GLASS, 'foyer')):
            K.on(node)
            K.beam((s * (SIDE - .05), TOP - .06, z0), (s * (SIDE - .05), TOP - .06, z1), .14, .13, 'vault', 0xf2e8d4, den=8)
        K.on('detail')
        K.tube([(s * (SIDE - .13), TOP + .02, z) for z in (FRONT + .1, 0, REAR - .1)], .014, 4, 'steel', 0x9a968c, den=3)

def long_walls():
    for s in (-1, 1):
        K.on('hall')
        cuts = [(z - 1.75, .42, z + 1.75, 2.02) for z in BAYS]
        low = [(z - 1.75, 0, z + 1.75, 9) for z in BAYS]
        long_wall(s, FRONT, REAR, 0, 1.3, 'planks', WOOD, low, fx=VARNISH, d=12)
        long_wall(s, FRONT, REAR, 1.3, TOP, 'plaster', CHAR, low, d=12)
        for z in BAYS:
            long_wall(s, z - 1.75, z + 1.75, 0, .42, 'planks', WOOD, fx=VARNISH, d=12)
            long_wall(s, z - 1.75, z + 1.75, 2.02, TOP, 'plaster', CHAR, d=10)
        # Rail on the panelling, skirting on the floor.
        edges = [FRONT] + [q for z in BAYS for q in (z - 1.75, z + 1.75)] + [REAR]
        for a, b in zip(edges[::2], edges[1::2]):
            K.beam((s * (SIDE - .02), 1.32, a), (s * (SIDE - .02), 1.32, b), .06, .05, 'planks', 0xdcc4b4, den=5)
        K.beam((s * (SIDE - .015), .07, FRONT), (s * (SIDE - .015), .07, REAR), .04, .14, 'planks', 0x9a8070, den=5)
        for i, z in enumerate(BAYS):
            bay(s, z, i + (0 if s < 0 else 3))
        # Behind the stage opening the same wall, painted out.
        K.on('stage')
        long_wall(s, BACK + .05, FRONT - .3, DECK, TOP, 'plaster', 0x5b544e, d=7)
        # Foyer ends.
        K.on('foyer')
        long_wall(s, LOBBY, GLASS, 0, 1.05, 'planks', WOOD, fx=VARNISH, d=12)
        long_wall(s, LOBBY, GLASS, 1.05, TOP, 'plaster', CREAM, d=12)
        K.beam((s * (SIDE - .02), 1.07, LOBBY), (s * (SIDE - .02), 1.07, GLASS), .06, .05, 'planks', 0xdcc4b4, den=5)

def bay(s, z, k):
    """A wide window in dark wood: daylight below, dark panes above."""
    x = s * (SIDE + .012)
    n, w = 4, 3.5 / 4
    shut = {0: (3,), 1: (0,), 2: (), 3: (0,), 4: (), 5: (2, 3)}[k]
    def pane(a, b, y0, y1, cell, tint, fx, uv, d):
        p = [(x, y0, a), (x, y0, b), (x, y1, b), (x, y1, a)] if s > 0 else [(x, y0, b), (x, y0, a), (x, y1, a), (x, y1, b)]
        K.quad(*p, cell, tint, fx, uv, d)
    for i in range(n):
        a = z - 1.75 + i * w; b = a + w
        u = rnd.random() * .4
        if i in shut:
            pane(a, b, .42, 1.44, 'planks', 0xc79a78, VARNISH, (u, .1, u + .36, .5), 10)
            for q in range(9):                      # louvred shutter
                y = .52 + q * .1
                K.beam((s * (SIDE - .02), y, a + .07), (s * (SIDE - .02), y, b - .07), .05, .035, 'planks', 0xe0ad84, den=6)
        else:
            pane(a, b, .42, 1.44, 'day1' if (i + k) % 2 else 'day2', 0xffffff, DAY, (u, .02, u + .55, .98), 8)
        pane(a, b, 1.44, 2.02, 'pane', 0xffffff, 0, (0, 0, 1, 1), 10)
    X = s * (SIDE - .035)
    for i in range(n + 1):
        zz = z - 1.75 + i * w
        big = i in (0, n)
        K.beam((X, .42, zz), (X, 2.02, zz), .10 if big else .055, .095 if big else .075, 'planks', 0xa08474, up=(s, 0, 0), fx=VARNISH, den=9)
    for y, t in ((.44, .075), (1.44, .06), (2.0, .07)):
        K.beam((X, y, z - 1.8), (X, y, z + 1.8), .11 if y < 1 else .085, t, 'planks', 0xa08474, fx=VARNISH, den=9)
    # One shutter stands open.
    if k in (1, 4):
        with K.at(s * (SIDE - .06), .46, z + (.875 if k == 1 else -.875), yaw=(-1 if s > 0 else 1) * .34 + (0 if k == 1 else math.pi)):
            K.box(0, 0, .42, .035, .94, .8, 'planks', 0xd3a27c, VARNISH, 'nsewt', den=8)

def tube_lamp(x, z, node, fx, y=None, length=1.24, along='z'):
    K.on(node)
    if y is None:
        px, py = under(x, .1)
        roll = -math.atan(2 * RISE * x / R ** 2)
        with K.at(px, py, z, roll=roll):
            tube_body(length, fx)
    else:
        with K.at(x, y, z, yaw=0 if along == 'z' else math.pi / 2):
            tube_body(length, fx)

def tube_body(length, fx):
    K.box(0, 0, 0, .085, .05, length + .06, 'white', 0xd8d4c6, 0, 'nsewb', den=5)
    for q in (-1, 1):
        K.box(0, -.055, q * (length / 2 + .005), .05, .06, .03, 'white', 0xc8c4b6, 0, 'nsewb', den=5)
    K.surface(lambda a, b: (.019 * math.sin(-a * 6.2832), -.036 + .019 * math.cos(-a * 6.2832), (b - .5) * length), 6, 1, .12, length, 'bulb', 0xffffff, fx, d=2, uv=(.45, .45, .55, .55))
    for q in (-.36, 0, .36): K.lamp(.46, fx, (0, -.04, q * length))

def hall_lamps():
    for i, z in enumerate((-7.3, -3.0, 1.4, 5.8, 10.2)):
        for s in (-1, 1):
            fx = DEAD if (s, i) == (1, 3) else FLICK if (s, i) == (-1, 4) else TUBE
            tube_lamp(s * 6.5, z, 'hall', fx)
    # Small wall lamps on the piers, warm, each a little different.
    K.on('hall')
    for s in (-1, 1):
        for z in (-.8, 3.6, 8.2):
            K.box(s * (SIDE - .05), 1.66, z, .09, .2, .13, 'steel', BRASS, 0, 'nsewb', den=6)
            with K.at(s * (SIDE - .115), 1.66, z, yaw=s * -math.pi / 2):
                K.cyl(0, 0, 0, .075, .19, 8, 'bulb', 0xffe2ae, WARM, r2=.095, cap='tb', den=5, uv=(.3, .3, .7, .7))
                K.lamp(.55, WARM, (0, .1, 0))

def rear_wall():
    """The wall opposite the stage: pale, with thin dark battens."""
    K.on('hall')
    holes = [(d['x'] - d['w'] / 2, 0, d['x'] + d['w'] / 2, HEAD) for d in DOORS]
    high = [(a, 0, c, 3.3) for a, _, c, _ in holes]
    wall(REAR, -1, -SIDE, SIDE, 0, 1.05, holes, 'planks', WOOD, 11, fx=VARNISH)
    wall(REAR, -1, -SIDE, SIDE, 1.05, 99, high, 'plaster', PALE, 10)
    for x0, _, x1, _ in holes:
        door_frame((x0 + x1) / 2, x1 - x0)
    gap = .38
    n = int(SIDE / gap)
    for i in range(-n, n + 1):
        x = i * gap
        top = V(abs(x) + .02) - .07
        y = 1.05
        for a, _, c, _ in holes:
            if a - .13 < x < c + .13: y = 3.42
        if top - y < .2: continue
        w, z = .034, REAR - .022
        c = 0x6d5546 if i % 5 else 0x5b463a
        K.quad((x + w / 2, y, z), (x - w / 2, y, z), (x - w / 2, top, z), (x + w / 2, top, z), 'planks', c, 0, (.4, 0, .42, .9), 4)
        for q in (-1, 1):
            a, b = (x + q * w / 2, z), (x + q * w / 2, REAR)
            if q > 0: a, b = b, a
            K.quad((a[0], y, a[1]), (b[0], y, b[1]), (b[0], top, b[1]), (a[0], top, a[1]), 'planks', shade(c, .6), 0, (.4, 0, .42, .9), 3)
    for y in (1.07, 3.38, 6.2):
        h = min(SIDE, half(y) - .1)
        ends = [-h] + sorted(q for a, _, c, _ in holes for q in (a - .1, c + .1)) + [h] if y < 3 else [-h, h]
        for a, b in zip(ends[::2], ends[1::2]):
            if b - a > .1: K.beam((b, y, REAR - .025), (a, y, REAR - .025), .05, .07, 'planks', 0xc3a898, den=6)
    # The quarter round of dark wood beside the middle door.
    r, cx, z = 2.5, 1.66, REAR - .06
    pts = [(cx, LAND)] + [(cx + r * math.cos(a * math.pi / 32), LAND + r * math.sin(a * math.pi / 32)) for a in range(17)]
    chart = K.chart(r, r, 14)
    ids = [K.vert((x, y, z), K.place('planks', (x - cx) / 2.6, y / 2.6), (chart, 1 - (x - cx) / r, y / (r + .05)), srgb(0xb98d78), VARNISH) for x, y in pts]
    for i in range(1, 17):
        K.node.f.append([ids[0], ids[i + 1], ids[i]])
    K.surface(lambda a, b: (cx + (r + .001) * math.cos(a * math.pi / 2), LAND + (r + .001) * math.sin(a * math.pi / 2), z + .06 * b), 16, 1, 4, .06, 'planks', 0x8a6858, d=6, uv=(.1, .1, .9, .16))
    # Projection ports above the foyer. The left one still works.
    for s in (-1, 1):
        K.box(s * 1.6, 4.86, REAR - .02, 1.06, .7, .09, 'planks', 0x9a7a68, VARNISH, 'newtb', den=9)
        K.quad((s * 1.6 + .44, 4.95, REAR - .07), (s * 1.6 - .44, 4.95, REAR - .07), (s * 1.6 - .44, 5.47, REAR - .07), (s * 1.6 + .44, 5.47, REAR - .07), 'pane', 0xffffff, 0, den=10)
    K.disc((-1.6, 5.2, REAR - .078), (0, 0, -1), .13, 12, 'steel', 0x5a5c60, 0, 10)
    K.disc((-1.6, 5.2, REAR - .082), (0, 0, -1), .095, 12, 'bulb', 0xcfe2ff, SCREEN, 10)
    # A banner of some festival, a clock, a lamp that says when to be quiet.
    sag = lambda a: -.05 * math.sin(math.pi * a)
    K.surface(lambda a, b: (2.15 - 4.3 * a, 3.52 + .94 * b + sag(a) * b, REAR - .05 - .035 * math.sin(a * 21) * (1 - b) - .02 * b), 24, 2, 4.3, .94, 'banner', 0xffffff, d=9, uv=(0, 0, 1, 1))
    K.disc((3.55, 4.25, REAR - .06), (0, 0, -1), .31, 20, 'clock', 0xffffff, 0, 16)
    K.surface(lambda a, b: (3.55 - .31 * math.sin(a * 6.2832), 4.25 + .31 * math.cos(a * 6.2832), REAR - .06 + .05 * b), 20, 1, 2, .05, 'planks', 0x8a6858, d=5, uv=(.1, .1, .5, .12))
    for d in DOORS:
        sign(d['x'], 3.49 if d['x'] else 3.36, REAR - .07, -1, .62 if d['x'] else .56, .2, 'exit', SIGN)

def sign(x, y, z, facing, w, h, cell, fx=0, tint=0xffffff, deep=.05, node=None):
    """A small lit or painted sign. y is its lower edge."""
    f = facing
    K.quad((x - f * w / 2, y, z), (x + f * w / 2, y, z), (x + f * w / 2, y + h, z), (x - f * w / 2, y + h, z), cell, tint, fx, den=24)
    K.box(x, y - .015, z - f * (deep / 2 + .006), w + .03, h + .03, deep, 'white', 0x3a3632, 0, ('n' if f < 0 else 's') + 'ewtb', den=6)

def door_frame(x, w):
    """Dark frame and frosted transom, seen from both rooms."""
    a, b, deep, mid = x - w / 2, x + w / 2, .32, H['inner']
    c = 0xb09484
    for q, s in ((a, -1), (b, 1)):
        K.box(q + s * .055, LAND, mid, .11, 3.3, deep, 'planks', c, VARNISH, 'nsew', den=12)
    K.box(x, HEAD, mid, w, .1, deep, 'planks', c, VARNISH, 'nsbt', turn=True, den=12)
    K.box(x, 3.22, mid, w, .1, deep, 'planks', c, VARNISH, 'nsbt', turn=True, den=12)
    n = max(2, round(w / .75))
    for i in range(n):
        p, q = a + w * i / n + .02, a + w * (i + 1) / n - .02
        for z, f in ((mid - .03, -1), (mid + .03, 1)):
            l, r = (q, p) if f < 0 else (p, q)
            K.quad((l, HEAD + .1, z), (r, HEAD + .1, z), (r, 3.22, z), (l, 3.22, z), 'frost', 0xffffff, BORROW, (.05, .1, .95, .6), 10)
        if i: K.box(a + w * i / n, HEAD + .1, mid, .05, .52, .12, 'planks', c, 0, 'nsew', den=8)
    # Brass strip where the two floors meet.
    K.box(x, LAND - .01, mid, w, .018, .3, 'planks', 0xc09a80, VARNISH, 'nst', turn=True, den=12)

def leaf(w, h, y=LAND + .012):
    """One glazed door leaf, hung at the origin, reaching along +x."""
    t, c = .045, 0xd0a88e
    k = dict(cell='planks', tint=c, fx=VARNISH, den=14)
    K.box(.05, y, 0, .1, h, t, faces='nsewt', **k)
    K.box(w - .05, y, 0, .1, h, t, faces='nsewt', **k)
    for y0, hh in ((0, .46), (1.18, .1), (h - .12, .12)):
        K.box(w / 2, y + y0, 0, w - .2, hh, t * .9, faces='nstb', turn=hh < .2, **k)
    K.box(w / 2, y + .46, 0, .035, h - .58, t * .7, faces='nsew', **k)
    K.box(w / 2, y + 1.85, 0, w - .2, .035, t * .7, faces='nstb', **k)
    for f in (1, -1):
        K.quad((w - .16 if f > 0 else w - .02, y + 1.02, f * .031), (w - .02 if f > 0 else w - .16, y + 1.02, f * .031), (w - .02 if f > 0 else w - .16, y + 1.16, f * .031), (w - .16 if f > 0 else w - .02, y + 1.16, f * .031), 'push', 0xffffff, VARNISH, den=14)
        K.tube([(w - .09, y + 1.24, f * .02), (w - .09, y + 1.27, f * .075), (w - .09, y + 1.5, f * .075), (w - .09, y + 1.53, f * .02)], .012, 5, 'steel', BRASS, den=5)
    glass_pane((.1, y + .46), (w - .1, y + h - .12))

def glass_pane(a, b):
    was = K.node
    K.on('glass')
    K.quad((a[0], a[1], 0), (b[0], a[1], 0), (b[0], b[1], 0), (a[0], b[1], 0), 'pane', 0xffffff, 0, (.05, .05, .95, .95), 3)
    K.node = was

def doors():
    K.on('foyer')
    # Inner doors fold back into the foyer, street doors as well.
    for s in (-1, 1):
        for off, turn in ((.045, .03), (.105, -.02)):
            with K.at(s * (1.5 + off), 0, LOBBY + .05, yaw=-math.pi / 2 + s * turn): leaf(.74, 2.54)
            with K.at(s * (1.8 + off), 0, GLASS - .03, yaw=math.pi / 2 + s * turn): leaf(.88, 2.42)
        for x, w, a in ((8.4, .88, .10), (6.79, .85, .16)):
            for q in (-1, 1):
                tilt = q * (a + .07 * rnd.random())
                if w == .88:
                    with K.at(s * x + q * .945, 0, LOBBY + .05, yaw=-math.pi / 2 + tilt): leaf(w, 2.54)
                else:
                    with K.at(s * x + q * .905, 0, GLASS - .03, yaw=math.pi / 2 - tilt): leaf(w, 2.42)

def foyer():
    K.on('foyer')
    floor(-SIDE, SIDE, H['inner'], H['gable'] + .08, LAND, 'mosaic', 0xffffff, STONE, 14, shift=(.36, 0))
    c = 9.42
    ceiling(-c, c, LOBBY, GLASS, H['foyer'] - .04, 'plaster', 0xf6ead4, d=10)
    for x in (-7.76, -3.88, 0, 3.88, 7.76):
        K.box(x, H['foyer'] - .27, (LOBBY + GLASS) / 2, .22, .24, GLASS - LOBBY, 'vault', 0xf6ecd8, 0, 'ewb', den=8)
    for s in (-1, 1):
        def fn(a, b):
            x = s * (9.36 + (10.36 - 9.36) * (b if s > 0 else 1 - b))
            p, q = under(x, LINING)
            return (p, q, LOBBY + (GLASS - LOBBY) * a)
        K.surface(lambda a, b: fn(b, a), 4, 1, 1.9, GLASS - LOBBY, 'vault', 0xf6ecd8, d=9)
    # Wall with the doors.
    holes = [(d['x'] - d['w'] / 2, 0, d['x'] + d['w'] / 2, HEAD) for d in DOORS]
    high = [(a, 0, b, 3.3) for a, _, b, _ in holes]
    wall(LOBBY, 1, -SIDE, SIDE, 0, 1.05, holes, 'planks', WOOD, 13, fx=VARNISH)
    wall(LOBBY, 1, -SIDE, SIDE, 1.05, H['foyer'] - .04, high, 'plaster', CREAM, 13)
    ends = [-SIDE] + sorted(q for a, _, b, _ in holes for q in (a - .1, b + .1)) + [SIDE]
    for a, b in zip(ends[::2], ends[1::2]):
        if b - a > .1: K.beam((a, 1.07, LOBBY + .02), (b, 1.07, LOBBY + .02), .05, .06, 'planks', 0xdcc4b4, den=6)
    street_screens()
    # The slab of the canopy runs on into the foyer. A beam takes it up.
    K.on('foyer')
    K.box(0, 3.28, 18.455, 18.84, H['foyer'] - .04 - 3.28, .33, 'vault', 0xf6ecd8, 0, 'nb', den=8)
    for x in (-6.0, -2.0, 2.0, 6.0):
        tube_lamp(x, 15.9, 'foyer', TUBE if x != 6.0 else FLICK, H['foyer'] - .1, along='x')
    K.on('foyer')
    # Quiet, please.
    sign(0, 3.34, LOBBY + .07, 1, .66, .21, 'onair', AIR)
    for s in (-1, 1): sign(s * 8.4, 3.35, LOBBY + .07, 1, .5, .18, 'exit', SIGN)
    sign(-2.42, 1.62, LOBBY + .025, 1, .98, .25, 'quiet', deep=.02)
    # Posters in thin frames, none of them quite straight.
    for i, x in enumerate((2.2, 2.95, 3.7, 4.45, 5.2)):
        framed(x, 1.27 + (.02 if i % 2 else 0), LOBBY + .02, .56, .79, 'poster%d' % (i + 1), (rnd.random() - .5) * .035)
    framed(-6.02, 1.25, LOBBY + .02, .56, .79, 'poster6', .02)
    notice(6.62, 1.2, LOBBY + .02)
    ticket_table(3.95, 14.35)
    extinguisher(-7.05, LOBBY)
    bench(4.0, 18.02, 2.0)
    for x, z, h in ((-2.45, 18.1, 1.25), (-9.55, 14.1, 1.0), (9.5, 17.9, 1.15), (-4.9, 18.12, .8)):
        plant(x, z, h)

def street_screens():
    """The inside of the glazed front: frosted glass in wooden bars."""
    pitch, z = 1.94, GLASS
    free = lambda x: any(abs(x - d['x']) < d['w'] / 2 - .02 for d in STREET)
    for i in range(-5, 6):
        x = i * pitch
        y = SHEAD if free(x) else 0
        K.box(x, y or LAND, z - .02, .17, min(H['foyer'] - .04, V(abs(x) + .09) - .02) - (y or LAND), .13, 'vault', 0xf6ecd8, 0, 'newb', den=9)
    for i in range(-5, 5):
        a, b = i * pitch + .085, (i + 1) * pitch - .085
        mid = (a + b) / 2
        door = next((d for d in STREET if abs(mid - d['x']) < d['w'] / 2), None)
        if door:
            y0 = SHEAD
            K.box(mid, SHEAD - .02, z, b - a, .1, .1, 'planks', 0xc3a898, VARNISH, 'nb', turn=True, den=10)
            for x in (door['x'] - door['w'] / 2, door['x'] + door['w'] / 2):
                if a - .1 < x < b + .1: K.box(x + (.03 if x > door['x'] else -.03), LAND, z, .06, SHEAD, .12, 'planks', 0xc3a898, VARNISH, 'new', den=10)
        else:
            y0 = .58
            K.plane((b, LAND, z), (-1, 0, 0), (0, 1, 0), b - a, .54, 'planks', WOOD, VARNISH, 12, fit=True)
            K.box(mid, .54, z - .05, b - a, .05, .15, 'planks', 0xe0c0a8, VARNISH, 'ntb', turn=True, den=10)
        n, rows = 3, [y0 + .07, (y0 + 3.3) / 2 + .1, 3.3] if not door else [y0 + .08, 3.3]
        for j in range(len(rows) - 1):
            p, q = rows[j], rows[j + 1]
            for k in range(n):
                l, r = a + (b - a) * k / n, a + (b - a) * (k + 1) / n
                v0, v1 = (.02, .55) if j == 0 and not door else (.5, .98)
                u = rnd.random() * .5
                K.quad((r, p, z), (l, p, z), (l, q, z), (r, q, z), 'day1' if (i + k + j) % 2 else 'day2', 0xffffff, DAY, (u, v0, u + .45, v1), 8)
            K.box(mid, q - .03, z - .02, b - a, .06, .07, 'planks', 0xc3a898, 0, 'ntb', turn=True, den=8)
        for k in range(1, n):
            K.box(a + (b - a) * k / n, y0, z - .02, .05, 3.3 - y0, .06, 'planks', 0xc3a898, 0, 'new', den=8)
        high = H['foyer'] - .04 - 3.3          # under the vault at both ends
        K.plane((b, 3.3, z), (-1, 0, 0), (0, 1, 0), b - a, high, 'plaster', CREAM, 0, 9, fit=True, top=lambda s: max(0, min(high, V(b - s) - 3.32)), step=.24)
    for s in (-1, 1):
        a, b = 5 * pitch + .08, SIDE
        wall(z, -1, min(s * a, s * b), max(s * a, s * b), 0, H['foyer'] - .04, (), 'plaster', CREAM, 10, step=.3)

def framed(x, y, z, w, h, cell, tilt):
    with K.at(x, y + h / 2, z, roll=tilt):
        K.quad((-w / 2, -h / 2, .006), (w / 2, -h / 2, .006), (w / 2, h / 2, .006), (-w / 2, h / 2, .006), cell, 0xffffff, 0, den=20)
        for a in (-1, 1):
            K.box(a * (w / 2 + .012), -h / 2 - .024, .012, .026, h + .048, .03, 'planks', 0x9a8070, VARNISH, 'sew', den=6)
            K.box(0, a * (h / 2 + .012) - .013, .012, w, .026, .03, 'planks', 0x9a8070, VARNISH, 'stb', turn=True, den=6)

def notice(x, y, z):
    w, h = 1.42, .89
    K.quad((x - w / 2, y, z + .012), (x + w / 2, y, z + .012), (x + w / 2, y + h, z + .012), (x - w / 2, y + h, z + .012), 'notice', 0xffffff, 0, den=20)
    for a in (-1, 1):
        K.box(x + a * (w / 2 + .025), y - .05, z + .02, .05, h + .1, .045, 'planks', 0xdcb294, VARNISH, 'sew', den=8)
        K.box(x, (y + h if a > 0 else y - .05), z + .02, w, .05, .045, 'planks', 0xdcb294, VARNISH, 'stb', turn=True, den=8)

def ticket_table(x, z):
    K.on('foyer')
    K.box(x, .735, z, 1.5, .035, .62, 'planks', 0xffd8b8, VARNISH, 'nsewtb', turn=True, den=14)
    K.box(x, .6, z, 1.36, .135, .5, 'planks', 0xe0b89c, VARNISH, 'nsew', turn=True, den=10)
    for a in (-1, 1):
        for b in (-1, 1): K.box(x + a * .66, LAND, z + b * .23, .06, .72, .06, 'planks', 0xd0a88c, 0, 'nsew', den=8)
    # A ticket sign, a cash box, a roll of tickets, a lamp.
    with K.at(x - .38, .77, z + .12, pitch=-.2):
        sign(0, 0, .02, 1, .42, .21, 'ticket', deep=.02)
    K.on('detail')
    K.box(x + .42, .77, z - .05, .3, .11, .2, 'white', 0x3f6b58, 0, 'nsewt', den=12)
    K.box(x + .42, .88, z - .05, .08, .02, .03, 'steel', STEEL, 0, 'nsewt', den=6)
    K.cyl(x + .08, .77, z + .1, .05, .035, 8, 'white', 0xe8b0a0, den=8)
    for i in range(3): K.box(x + .02 + i * .012, .772 + i * .004, z - .12, .15, .004, .21, 'paper', 0xffffff, 0, 't', den=14)
    K.on('foyer')
    office_chair(x + .1, 13.68, LAND, math.pi, 'plastic')

def extinguisher(x, z):
    K.on('foyer')
    K.box(x, .5, z + .01, .34, .95, .02, 'planks', 0xc07060, 0, 'sewt', den=10)
    K.quad((x - .15, 1.18, z + .024), (x + .15, 1.18, z + .024), (x + .15, 1.42, z + .024), (x - .15, 1.42, z + .024), 'extinguisher', 0xffffff, 0, den=20)
    K.cyl(x, .56, z + .1, .075, .42, 10, 'white', 0xb5201a, 0, cap='b', den=12)
    K.cyl(x, .98, z + .1, .075, .05, 10, 'white', 0xb5201a, 0, r2=.03, cap='', den=8)
    K.cyl(x, 1.03, z + .1, .025, .05, 6, 'steel', 0x55575a, 0, den=6)
    K.box(x + .02, 1.075, z + .1, .11, .02, .03, 'white', BLACK, 0, 'nsewt', den=6)
    K.tube([(x + .05, 1.05, z + .1), (x + .12, .98, z + .13), (x + .11, .78, z + .14), (x + .095, .64, z + .13)], .011, 5, 'white', BLACK, den=5)

def bench(x, z, w):
    K.on('foyer')
    for i in range(4): K.box(x, .42, z - .15 + i * .1, w, .03, .085, 'planks', 0xffc8a0, VARNISH, 'nsewt', turn=True, den=10)
    for a in (-1, 1):
        K.box(x + a * (w / 2 - .2), LAND, z, .05, .4, .34, 'planks', 0xc09078, 0, 'nsew', den=8)
        K.box(x + a * (w / 2 - .2), .39, z, .06, .035, .38, 'planks', 0xc09078, 0, 'nsew', den=6)

def plant(x, z, h):
    K.on('foyer')
    K.cyl(x, LAND, z, .15, .3, 9, 'white', 0xa85834, 0, r2=.2, cap='', den=9)
    K.cyl(x, .3, z, .215, .05, 9, 'white', 0xb8623c, 0, cap='', den=9)
    K.disc((x, .325, z), (0, 1, 0), .195, 9, 'white', 0x3a2a1c, 0, 8)
    n = 13
    for i in range(n):
        a = i * 2.4 + rnd.random() * .5
        lean, L = .25 + .75 * (i / n), h * (.75 + .3 * rnd.random()) * (1 - .25 * i / n)
        w = .055 + .03 * rnd.random()
        dx, dz = math.sin(a), math.cos(a)
        px, pz = math.cos(a), -math.sin(a)
        last = None
        chart = K.chart(L, w * 2, 5)
        tint = shade(rnd.choice((0xffffff, 0xe6ffd8, 0xd8f0c0, 0xfff0b8)), .8 + .3 * rnd.random())
        for k in range(5):
            t = k / 4
            r = L * lean * t * .75
            y = .31 + L * (t - .42 * lean * t * t)
            ww = w * (.35 + 2.2 * t * (1 - t) ** .8 + .02) if k < 4 else .004
            now = [K.vert((x + dx * r + q * px * ww, min(y, V(abs(x) + .3) - .15), z + dz * r + q * pz * ww), K.place('leaf', .5 + q * .48, t), (chart, t, (q + 1) / 2), tint, 0) for q in (-1, 1)]
            if last: K.node.f.append([last[0], last[1], now[1], now[0]])
            last = now

# ---------------------------------------------------------------------------
def hall_floor():
    K.on('hall')
    floor(-SIDE, SIDE, FRONT, H['inner'], LAND, 'tiles', 0xffffff, TILE, 13, shift=(0, 0))

def fire_buckets(x, z):
    """Sand buckets, on a rack as the rules ask."""
    K.on('hall')
    K.box(x + .03, 1.38, z, .05, .3, 1.5, 'planks', 0xc05040, 0, 'nwstb', den=8)
    for i in range(4):
        zz = z - .54 + i * .36
        K.cyl(x - .16, .96, zz, .1, .26, 9, 'white', 0xc03024, 0, r2=.14, cap='', den=10)
        K.disc((x - .16, 1.2, zz), (0, 1, 0), .13, 9, 'white', 0xc8a878, 0, 8)
        K.tube([(x - .16, 1.2, zz - .135), (x - .16, 1.42, zz - .06), (x - .16, 1.42, zz + .06), (x - .16, 1.2, zz + .135)], .006, 4, 'steel', 0x8a8a88, den=4)
        K.tube([(x - .16, 1.42, zz), (x, 1.44, zz)], .01, 4, 'steel', 0x5a5a58, den=4)

def switchboard():
    K.on('hall')
    x, z = -SIDE + .02, 10.75
    K.box(x + .05, .92, z, .12, 1.04, .84, 'planks', 0xb09080, VARNISH, 'nsetb', den=10)
    K.quad((x + .115, .95, z + .39), (x + .115, .95, z - .39), (x + .115, 1.93, z - .39), (x + .115, 1.93, z + .39), 'switch', 0xffffff, 0, den=22)
    K.quad((x + .02, 1.5, z + .82), (x + .02, 1.5, z + .54), (x + .02, 1.78, z + .54), (x + .02, 1.78, z + .82), 'danger', 0xffffff, 0, den=20)
    K.on('detail')
    for i in range(4): K.tube([(x + .03, 1.96, z - .25 + i * .15), (x + .03, TOP - .1, z - .25 + i * .15)], .012, 4, 'steel', 0xa8a498, den=4)

def ceiling_fans():
    for f in PLAN['fans']:
        K.on('hall')
        x, y, z = f['x'], f['y'], f['z']
        top = V(x) - LINING
        K.cyl(x, y + .1, z, .016, top - y - .1, 5, 'steel', 0xb8a487, 0, cap='', den=3)
        K.cyl(x, top - .16, z, .035, .15, 7, 'white', 0xb09a78, 0, r2=.085, cap='', den=5)
        K.cyl(x, y + .06, z, .1, .06, 9, 'white', 0xb8a182, 0, r2=.045, cap='', den=5)
        K.cyl(x, y - .05, z, .115, .11, 9, 'white', 0xc0a888, 0, r2=.1, cap='', den=6)
        K.disc((x, y - .05, z), (0, -1, 0), .115, 9, 'white', 0x9c8666, 0, 6)

def blades():
    """Three blades around the origin, one copy for each fan."""
    K.on('PROTO_blades')
    for i in range(3):
        with K.at(yaw=i * 2 * math.pi / 3):
            K.box(0, -.012, .15, .035, .008, .16, 'steel', 0x9a8c74, 0, 'nsewtb')
            L, w0, w1 = .6, .062, .078
            for f in (1, -1):
                y = f * .004
                a, b, c, d = (-w0, y - .012, .2), (w0, y + .012, .2), (w1, y + .014, .2 + L), (-w1, y - .014, .2 + L)
                p = (d, c, b, a) if f > 0 else (a, b, c, d)
                K.quad(*p, 'white', 0xbca27e if f < 0 else 0x84735c, 0, (.2, .2, .8, .8))

def pedestal_fan(x, z, yaw):
    K.on('hall')
    y = LAND
    K.cyl(x, y, z, .26, .035, 12, 'white', 0x5b5c60, 0, r2=.22, den=8)
    K.cyl(x, y + .03, z, .024, 1.16, 6, 'steel', 0xc8cac8, 0, cap='', den=5)
    with K.at(x, 1.32, z, yaw=yaw, pitch=-.1):
        K.cyl_z = None
        K.surface(lambda a, b: (.075 * math.sin(a * 6.2832), .075 * math.cos(a * 6.2832), -.22 + .17 * b), 8, 1, .47, .17, 'white', 0x5b5c60, 0, 6, uv=(.2, .2, .8, .8))
        K.disc((0, 0, -.22), (0, 0, -1), .075, 8, 'white', 0x4b4c50, 0, 6)
        r = .39
        for zz, rr in ((.07, r * .62), (.02, r), (-.05, r * .98)):
            ring(rr, zz, .009, 22, 0xd8dcdc)
        for i in range(20):
            a = i * math.pi / 10
            s, c = math.sin(a), math.cos(a)
            wire([(s * .05, c * .05, .085), (s * r * .62, c * r * .62, .07), (s * r, c * r, .02), (s * r * .98, c * r * .98, -.05), (s * .08, c * .08, -.07)], .0045, (c, -s, 0), 0xc4c8c8)
        K.disc((0, 0, .088), (0, 0, 1), .055, 9, 'white', 0x2b4f86, 0, 6)

def ring(r, z, w, n, tint):
    for f in (0, 1):
        K.surface(lambda a, b: (r * math.sin(a * 6.2832) + (0 if f else (b - .5) * 2 * w * math.sin(a * 6.2832)), r * math.cos(a * 6.2832) + (0 if f else (b - .5) * 2 * w * math.cos(a * 6.2832)), z + ((b - .5) * 2 * w if f else 0)),
                  n, 1, 6.28 * r, .02, 'steel', tint, 0, 2, uv=(.4, .4, .6, .6))

def wire(pts, w, side, tint):
    chart, last, col = K.chart(1, .02, 3), None, srgb(tint)
    for i, p in enumerate(pts):
        t = i / (len(pts) - 1)
        now = [K.vert((p[0] + q * w * side[0], p[1] + q * w * side[1], p[2] + q * w * side[2]), K.place('steel', .5, .5), (chart, t, .5), col, 0) for q in (-1, 1)]
        if last: K.node.f.append([last[0], last[1], now[1], now[0]])
        last = now

def speaker(x, y, z, w, h, d, yaw=0, pitch=0):
    with K.at(x, y, z, yaw=yaw, pitch=pitch):
        K.box(0, -h / 2, -.01, w, h, d - .02, 'white', 0x1f2023, 0, 'nsewtb', den=8)
        K.quad((-w / 2 + .02, -h / 2 + .02, d / 2 - .01), (w / 2 - .02, -h / 2 + .02, d / 2 - .01), (w / 2 - .02, h / 2 - .02, d / 2 - .01), (-w / 2 + .02, h / 2 - .02, d / 2 - .01), 'grille', 0xffffff, 0, den=10)

# ---------------------------------------------------------------------------
def proscenium():
    K.on('hall')
    o, head = ST['opening'], ST['head']
    w = WING['w'] / 2
    wings = [(s * WING['x'] - w, 0, s * WING['x'] + w, DECK + 2.6) for s in (-1, 1)]
    hole = [(-o, 0, o, head)] + wings
    wall(FRONT, 1, -SIDE, SIDE, DECK, 99, hole, 'plaster', 0xeee1c8, 11)
    # Below the deck: planks between the two stairs, plaster beyond them.
    inner = WING['x'] - w
    K.plane((-inner, LAND, FRONT), (1, 0, 0), (0, 1, 0), 2 * inner, DECK - LAND, 'planks', 0xb8a090, 0, 16)
    for i in range(3):
        x = -7.5 + i * 5
        K.quad((x, .16, FRONT + .008), (x + 5, .16, FRONT + .008), (x + 5, .78, FRONT + .008), (x, .78, FRONT + .008), 'alpona', 0xffffff, 0, den=14)
    K.beam((-inner, DECK - .039, FRONT + .015), (inner, DECK - .039, FRONT + .015), .07, .07, 'boards', 0xd8b090, VARNISH, den=14)
    for s in (-1, 1):
        a, b = sorted((s * (WING['x'] + w), s * SIDE))
        K.plane((a, 0, FRONT), (1, 0, 0), (0, 1, 0), b - a, DECK, 'planks', WOOD, VARNISH, 10)
    # Upright fins of cast concrete, painted with the wall, and a deep wooden
    # frame around the opening.
    n = 24
    for i in range(-n, n + 1):
        x = i * .42
        y0, y1 = head + .30 if abs(x) < o + .34 else (4.0 if abs(x) < 7.8 else DECK + 3.1), V(abs(x) + .05) - .09
        if y1 - y0 > .3 and abs(x) < 9.6:
            K.box(x, y0, FRONT + .045, .07, y1 - y0, .09, 'white', 0xe4d8c0, 0, 'sew', den=5)
    for s in (-1, 1):
        K.box(s * (o + .15), DECK, FRONT + .03, .3, head - DECK, .12, 'planks', 0xd9b8a2, VARNISH, 'nsew', den=12)
        K.box(s * (o + .02), DECK, FRONT - .165, .04, head - DECK, .27, 'planks', 0x9c8272, 0, 'ew', den=8)
        # Slatted cheeks behind the loudspeakers.
        for i in range(5):
            x = s * (o + .42 + i * .125)
            K.box(x, DECK, FRONT + .02, .07, 3.85, .05, 'planks', 0xc8a490, VARNISH, 'sewt', den=6)
        wing_door(s)
        speaker(s * 7.35, 3.5, FRONT + .28, .44, 1.5, .36, yaw=-s * .16, pitch=.06)
        K.beam((s * 7.35, 3.5, FRONT), (s * 7.35, 3.5, FRONT + .14), .1, .1, 'steel', 0x3a3a3c, den=5)
    K.beam((-o - .3, head + .15, FRONT + .03), (o + .3, head + .15, FRONT + .03), .12, .3, 'planks', 0xd9b8a2, VARNISH, den=12)
    K.beam((-o, head - .01, FRONT - .15), (o, head - .01, FRONT - .15), .3, .02, 'planks', 0x9c8272, den=6)
    # Back of the same wall, painted out.
    K.on('stage')
    wall(FRONT - .3, -1, -SIDE, SIDE, DECK, 99, hole, 'plaster', 0x4a4542, 6)

def wing_door(s):
    x, w, y = s * WING['x'], WING['w'], DECK + 2.6
    c = 0xc8a490
    for q in (-1, 1): K.box(x + q * (w / 2 + .045), DECK if q == s else DECK, FRONT - .13, .09, 2.69, .42, 'planks', c, VARNISH, 'nsew', den=9)
    K.box(x, y, FRONT - .13, w, .09, .42, 'planks', c, VARNISH, 'nstb', turn=True, den=9)
    sign(x, y + .2, FRONT + .06, 1, .6, .19, 'onair' if s < 0 else 'exit', AIR if s < 0 else SIGN)
    # A dark curtain, tied back.
    K.cloth((x + s * (w / 2 - .02), FRONT - .32), (x + s * (w / 2 - .34), FRONT - .32), DECK + .02, y, 5, .045, 0x3a2024, rows=2, seed=7 + s)

def stairs():
    K.on('hall')
    n, run = 7, WING['run']
    for s in (-1, 1):
        x, w = s * WING['x'], WING['w']
        for i in range(n):
            z1 = FRONT + run - i * run / n
            y0, y1 = max(0, (i - .5) / n), (i + .5) / n
            K.box(x, y0 if i else LAND, z1 - run / n / 2, w, y1 - (y0 if i else LAND), run / n + .001, 'boards', 0xb89078, VARNISH, 's', den=14, topcell='boards')
            K.plane((x - w / 2, y1, z1 + .02), (1, 0, 0), (0, 0, -1), w, run / n + .02, 'boards', 0xe0b494, VARNISH, 14, fit=True)
            K.box(x, y1 - .012, z1 + .012, w, .016, .03, 'steel', BRASS, 0, 'st', den=8)
        for q in (-1, 1):
            X = x + q * (w / 2 + .012)
            pts = [(X, LAND, FRONT + run), (X, .5 / n, FRONT + run), (X, 1 - .5 / n, FRONT + run / n), (X, DECK, FRONT), (X, LAND, FRONT)]
            order = pts if q < 0 else pts[::-1]
            chart = K.chart(run, 1, 12)
            K.node.f.append([K.vert(p, K.place('planks', (p[2] - FRONT) / 2.4, p[1] / 2.4), (chart, (p[2] - FRONT) / run, p[1]), srgb(0xc0a090), 0) for p in order])
        # Pipe rail on the wall side.
        X = x + s * (w / 2 + .05)
        K.tube([(X, LAND, FRONT + run), (X, .92, FRONT + run), (X, 1.0, FRONT + run - .08), (X, 1.92, FRONT + .1), (X, 1.92, FRONT + .02)], .021, 6, 'steel', 0x9c9a90, den=6)
        K.tube([(X, .62, FRONT + run / 2), (X, 1.44, FRONT + run / 2)], .017, 5, 'steel', 0x9c9a90, den=5)

def deck():
    K.on('stage')
    floor(-SIDE, SIDE, BACK + .05, FRONT + .05, DECK, 'boards', 0xe8c4a4, VARNISH, 12)
    floor(-6.85, 6.85, -16.35, FRONT - .1, DECK + .007, 'carpet', 0xffffff, 0, 13, shift=(0, .3))
    # Hem of the matting, taped down where feet catch it.
    for a, b in (((-6.85, FRONT - .1), (6.85, FRONT - .1)), ((-6.85, -16.35), (-6.85, FRONT - .1)), ((6.85, -16.35), (6.85, FRONT - .1))):
        x0, z0, x1, z1 = *a, *b
        along = x1 - x0 > 1
        floor(min(x0, x1) - (0 if along else .035), max(x0, x1) + (0 if along else .035), min(z0, z1) - (.035 if along else 0), max(z0, z1) + (.035 if along else 0), DECK + .011, 'white', 0x2a2426, 0, 6)
    # Back wall: brick under old black paint, and the door to the dressing rooms.
    wall(BACK + .1, 1, -SIDE, SIDE, DECK, 99, (), 'brick', 0x7a6a66, 7)
    x, z = -8.75, BACK + .12
    K.box(x, DECK, z + .02, .92, 2.08, .05, 'planks', 0x9ab0a8, 0, 'sewt', den=12)
    for q in (-1, 1): K.box(x + q * .5, DECK, z + .03, .08, 2.14, .09, 'planks', 0xd0b8a4, 0, 'sew', den=8)
    K.box(x, DECK + 2.08, z + .03, .92, .08, .09, 'planks', 0xd0b8a4, 0, 'stb', turn=True, den=8)
    sign(x, DECK + 1.52, z + .055, 1, .46, .165, 'dressing', deep=.01)
    K.box(x, DECK + .001, z + .05, .84, .014, .02, 'bulb', 0xffd59a, WARM, 'st', den=6)
    K.ball((x + .36, DECK + 1.0, z + .085), .028, 6, 4, 'steel', BRASS, den=5)

def drapes():
    K.on('stage')
    K.cloth((-7.0, BACK + .32), (7.0, BACK + .32), DECK + .02, 6.9, 34, .075, INK, rows=1, d=7, gather=.02, seed=3)
    # Black legs and borders hide the wings and the pipes above.
    for z, x0, x1, y1 in ((-11.55, 6.5, 7.75, 5.9), (-14.2, 6.35, 7.9, 5.9)):
        for s in (-1, 1): K.cloth((s * x0, z), (s * x1, z), DECK + .02, y1, 7, .07, LEG, rows=1, d=7, seed=int(10 * x1) + s, back=LEG)
    for z, y0, y1, h in ((-11.5, 5.75, 6.95, 6.9), (-14.15, 5.6, 6.9, 6.9)):
        K.cloth((-h, z), (h, z), y0, y1, 26, .05, LEG, rows=1, d=6, seed=int(-z), wave=.03, back=LEG)
    # Valance in crimson with a dull gold fringe.
    z = FRONT - .37
    K.cloth((-6.6, z), (6.6, z), 5.38, 6.12, 40, .045, CRIMSON, rows=2, d=10, wave=.05, seed=21, back=REDBACK)
    K.cloth((-6.6, z + .01), (6.6, z + .01), 5.27, 5.40, 40, .045, 0xb8893a, rows=1, d=10, wave=.05, seed=21, per=4, deep=.35, back=REDBACK)

CURTAIN = 6.72                               # width of one drawn half
def curtains():
    """Two halves. The game narrows them along x to open the stage."""
    for s, name in ((-1, 'curtain_l'), (1, 'curtain_r')):
        K.on(name)
        a, b = ((0, 0), (CURTAIN, 0)) if s < 0 else ((-CURTAIN, 0), (0, 0))
        K.cloth(a, b, DECK + .025, 5.95, 24, .085, CRIMSON, rows=2, d=10, gather=.012, seed=31 + s, deep=.6, back=REDBACK)
        K.cloth((a[0], .008), (b[0], .008), DECK + .02, DECK + .13, 24, .085, 0xb8893a, rows=1, d=10, seed=31 + s, deep=.4, back=REDBACK)

def screen():
    p = STAGE['backdrop']
    K.on('screen')
    a, y, w, h = -p['w'] / 2 + .06, p['y'] + .06, p['w'] - .12, p['h'] - .12
    K.surface(lambda s, t: (a + w * s, y + h * t, p['z'] + .055 + .02 * math.sin(s * 9) * math.sin(t * 3.1)), 12, 3, w, h, 'white', 0xffffff, SCREEN, 9, uv=(.3, .3, .42, .42))
    K.on('stage')
    # A black hem, a pipe above and below, cords up into the dark.
    for q in (-1, 1): K.box(q * (p['w'] / 2 - .03), p['y'], p['z'] + .045, .075, p['h'], .012, 'white', BLACK, 0, 'sew', den=6)
    for yy in (p['y'], p['y'] + p['h'] - .07): K.box(0, yy, p['z'] + .045, p['w'], .07, .012, 'white', BLACK, 0, 'stb', den=5)
    K.box(0, p['y'] - .01, p['z'] + .035, p['w'], p['h'] + .02, .004, 'white', 0x1c1c20, 0, 'n', den=3)
    K.tube([(-p['w'] / 2 - .2, p['y'] + p['h'] + .06, p['z'] + .04), (p['w'] / 2 + .2, p['y'] + p['h'] + .06, p['z'] + .04)], .026, 6, 'steel', 0x8a8a88, den=4)
    for i in range(7): K.tube([(-5.4 + i * 1.8, p['y'] + p['h'] + .06, p['z'] + .04), (-5.4 + i * 1.8, 6.9, p['z'] + .04)], .007, 4, 'white', 0x5a5148, den=2)

def truss():
    K.on('stage')
    z, y = -10.75, 5.62
    for dy, dz in ((0, -.13), (0, .13), (.22, 0)):
        K.tube([(-6.4, y + dy, z + dz), (6.4, y + dy, z + dz)], .021, 5, 'steel', 0x9a9c9c, den=3)
    n = 26
    for i in range(n):
        x0, x1 = -6.4 + 12.8 * i / n, -6.4 + 12.8 * (i + 1) / n
        a, b = ((0, -.13), (.22, 0)) if i % 2 else ((.22, 0), (0, .13))
        K.tube([(x0, y + a[0], z + a[1]), (x1, y + b[0], z + b[1])], .009, 3, 'steel', 0x8a8c8c, den=2)
    # Round LED lamps. Red and blue ones are the two washes.
    for i, (x, fx, tint) in enumerate(((-5.6, WASHA, 0xffffff), (-4.4, WASHB, 0xffffff), (-3.0, KEY, 0xfff0d2), (-1.7, WASHA, 0xffffff), (-.5, KEY, 0xfff0d2), (.7, KEY, 0xfff0d2), (1.9, WASHB, 0xffffff), (3.1, KEY, 0xfff0d2), (4.5, WASHA, 0xffffff), (5.6, WASHB, 0xffffff))):
        par(x, y - .14, z, .62, 0, fx, tint)
    # Two on each side of the hall, on a pipe at the first rib.
    K.on('hall')
    for s in (-1, 1):
        px, py = under(s * 6.1, .3)
        K.tube([(px - s * 1.3, py - .05, -5.2), (px + s * .12, py - .05, -5.2)], .024, 6, 'steel', 0x8a8c8c, den=3)
        for q in (-.85, -.25): par(px + s * q, py - .16, -5.2, .42, -s * .75, KEY, 0xfff0d2)

def par(x, y, z, tilt, yaw, fx, tint):
    """A lamp that looks down towards the back of the stage."""
    K.box(x, y - .02, z, .2, .16, .02, 'white', 0x202022, 0, 'nsew', den=4)
    with K.at(x, y - .1, z, yaw=yaw, pitch=-tilt):
        K.surface(lambda a, b: ((.1 + .012 * b) * math.sin(-a * 6.2832), (.1 + .012 * b) * math.cos(-a * 6.2832), .12 - .25 * b), 9, 1, .66, .25, 'white', 0x26262a, 0, 5, uv=(.2, .2, .8, .8))
        K.disc((0, 0, -.115), (0, 0, -1), .1, 9, 'lamp', tint, fx, 8)
        K.lamp(.34, fx, (0, 0, -.15))
        K.disc((0, 0, .12), (0, 0, 1), .1, 9, 'white', 0x1c1c20, 0, 5)

def hanging_mics():
    K.on('stage')
    for x, z, y in ((-5.0, -11.9, 3.55), (-3.0, -12.5, 3.3), (-1.15, -11.7, 3.62), (.95, -12.4, 3.42), (2.9, -11.9, 3.7), (4.9, -12.6, 3.36)):
        K.tube([(x, y + .15, z), (x + .015, (y + 7) / 2, z), (x, 6.9, z)], .006, 3, 'white', 0xa8a49a, den=2)
        K.cyl(x, y, z, .016, .17, 6, 'steel', 0xd8d8d4, 0, r2=.012, cap='', den=5)
        K.ball((x, y - .02, z), .027, 6, 4, 'white', 0x3a3a3e, den=5)

def lectern():
    K.on('stage')
    l = STAGE['lectern']
    x, z, y = l['x'], l['z'], DECK + .008
    c = 0xffffff
    K.box(x, y, z, .68, .09, .48, 'varnish', 0xb89880, VARNISH, 'nsewt', den=14)
    def ring_(yy, w, d, zc): return [(x - w / 2, yy, zc + d / 2), (x + w / 2, yy, zc + d / 2), (x + w / 2, yy, zc - d / 2), (x - w / 2, yy, zc - d / 2)]
    a, b = ring_(y + .09, .56, .36, z), ring_(y + 1.02, .64, .44, z)
    for i in range(4):
        j = (i + 1) % 4
        K.quad(a[i], a[j], b[j], b[i], 'varnish', c, VARNISH, (.02, .02, .62 if i % 2 == 0 else .42, .95), 18)
    for i in (0, 1):                      # framed front
        K.box(x + (-1 if i else 1) * .27, y + .12, z + .205, .045, .86, .03, 'varnish', 0xc49a78, VARNISH, 'sew', den=10)
    # Sloping top towards the speaker, who stands at -z.
    t0, t1 = y + 1.12, y + 1.02
    p = [(x - .37, t1, z - .27), (x + .37, t1, z - .27), (x + .37, t0 + .03, z + .26), (x - .37, t0 + .03, z + .26)]
    K.quad(p[1], p[0], p[3], p[2], 'varnish', 0xfff0dc, VARNISH, (.05, .1, .8, .7), 18)
    q = [(v[0], v[1] - .05, v[2]) for v in p]
    for i in range(4):
        j = (i + 1) % 4
        K.quad(q[j], q[i], p[i], p[j], 'varnish', 0xa88468, VARNISH, (.1, .1, .8, .16), 10)
    K.quad(b[0], b[1], (x + .32, t0, z + .22), (x - .32, t0, z + .22), 'varnish', c, VARNISH, (.02, .8, .62, .92), 10)
    K.disc((x, y + .62, z + .222), (0, 0, 1), .185, 20, 'emblem', 0xffffff, VARNISH, 24, uv=(.02, .02, .98, .98))
    # Microphone on a goose neck, with the red ring that says it is live.
    m = MIC['lectern']
    gooseneck((x + .14, t1 + .05, z - .02), (m['x'], m['y'], m['z']))
    K.on('detail')
    K.box(x - .06, t1 + .045, z - .02, .22, .004, .3, 'paper', 0xffffff, 0, 't', den=16)
    garland([(x - .33, y + 1.0, z + .27), (x - .18, y + .78, z + .275), (x, y + .70, z + .28), (x + .18, y + .78, z + .275), (x + .33, y + 1.0, z + .27)], 26)

def gooseneck(a, b):
    mid = (a[0] * .8 + b[0] * .2, a[1] * .35 + b[1] * .65 + .05, a[2] * .7 + b[2] * .3)
    pts = [tuple((1 - t) ** 2 * p + 2 * t * (1 - t) * q + t * t * r for p, q, r in zip(a, mid, b)) for t in (0, .2, .4, .6, .8, 1)]
    K.tube(pts, .006, 4, 'white', 0x2a2a2c, den=3)
    K.cyl(a[0], a[1] - .02, a[2], .035, .03, 8, 'white', 0x222224, den=6)
    d = [b[i] - pts[-2][i] for i in range(3)]; n = math.sqrt(sum(v * v for v in d)); d = [v / n for v in d]
    e = tuple(b[i] + d[i] * .055 for i in range(3)); f = tuple(b[i] + d[i] * .012 for i in range(3))
    K.tube([b, e], .017, 6, 'white', 0x2c2c30, den=5)
    K.ball(e, .018, 6, 3, 'white', 0x2c2c30, den=4)
    K.tube([b, f], .0195, 6, 'bulb', 0xff5a2a, AIR, den=3)

def garland(pts, n):
    """Marigolds on a string, plastic by now."""
    L = [0]
    for i in range(1, len(pts)): L.append(L[-1] + math.dist(pts[i], pts[i - 1]))
    for i in range(n):
        s = L[-1] * (i + .5) / n
        k = next(j for j in range(1, len(L)) if L[j] >= s)
        t = (s - L[k - 1]) / (L[k] - L[k - 1])
        c = tuple(a + (b - a) * t for a, b in zip(pts[k - 1], pts[k]))
        K.ball(c, .024, 6, 4, 'white', (0xff9c24, 0xffc93c, 0xff8420)[i % 3], squash=.8, den=4)

def mic_stand():
    K.on('stage')
    x, z = STAGE['stand']['x'], STAGE['stand']['z']
    m, y, bz = MIC['stand'], DECK + .008, z + .52
    for i in range(3):
        a = i * 2 * math.pi / 3 + .5
        K.tube([(x, y + .12, bz), (x + .24 * math.sin(a), y + .015, bz + .24 * math.cos(a))], .011, 4, 'white', 0x2a2a2c, den=4)
    K.cyl(x, y + .06, bz, .012, 1.2, 5, 'steel', 0x5a5c60, cap='', den=4)
    K.tube([(x, y + 1.24, bz + .1), (m['x'], m['y'] - .02, m['z'] + .05)], .009, 4, 'steel', 0x5a5c60, den=4)
    K.tube([(m['x'], m['y'] - .035, m['z'] + .1), (m['x'], m['y'], m['z'])], .015, 6, 'white', 0x2c2c30, den=5)
    K.ball((m['x'], m['y'] + .005, m['z'] - .01), .027, 7, 4, 'steel', 0x55575c, den=6)

def speaker_table(i):
    K.on('stage')
    d = STAGE['desks'][i]
    skirt = (OXBLOOD, ROYAL)[i]
    y, w, dp, h = DECK + .008, 2.2, .66, .735
    with K.at(d['x'], y, d['z'], yaw=d['yaw'] + math.pi):
        # Local front is +z: the plan turns a desk by pi, towards the hall.
        # The white cloth hangs clear of the skirt, or their folds would cross.
        def sides(o):
            x, z = w / 2 + o, dp / 2 + o
            return ((-x, z), (x, z), 22), ((x, z), (x, -z), 7), ((-x, -z), (-x, z), 7)
        K.surface(lambda a, b: ((a - .5) * (w + .092), h + .006 * math.sin(a * 17) * math.sin(b * 6), (.5 - b) * (dp + .092)), 6, 2, w, dp, 'cloth', 0xf4f1ea, 0, 14)
        for a, b, n in sides(.016): K.cloth(a, b, .02, h - .06, n, .016, skirt, rows=1, per=3, d=12, seed=5 + n, deep=.5, flare=.5)
        for a, b, n in sides(.046): K.cloth(a, b, h - .14, h + .002, max(4, n // 3), .012, 0xf4f1ea, rows=1, per=3, d=12, seed=6 + n, deep=.22, wave=.012)
    c, s = math.cos(d['yaw']), math.sin(d['yaw'])
    def spot(a, b): return d['x'] + a * c + b * s, d['z'] - a * s + b * c
    m = MIC[('left', 'right')[i]]
    bx, bz = spot(0, -.12)
    gooseneck((m['x'] + (bx - m['x']) * .3, y + h + .03, m['z'] - .28), (m['x'], m['y'], m['z']))
    K.on('detail')
    for a, b in ((-.75, .1), (.7, .14), (.86, .02)): bottle(*spot(a, b), y + h)
    for a in (-.35, .45):
        x, z = spot(a, .05)
        with K.at(x, y + h + .012, z, yaw=d['yaw'] + .2 * a): K.box(0, 0, 0, .21, .003, .3, 'paper', 0xffffff, 0, 't', den=14)
    x, z = spot(0, .24)
    with K.at(x, y + h, z, yaw=d['yaw'] + math.pi):
        K.quad((-.13, .002, .05), (.13, .002, .05), (.13, .1, .01), (-.13, .1, .01), 'tag', 0xffffff, 0, den=16)
    with K.at(d['x'], y, d['z'], yaw=d['yaw'] + math.pi):
        for k in range(4):
            a, b = -w / 2 + k * w / 4 + .02, -w / 2 + (k + 1) * w / 4 - .02
            zz = dp / 2 + .072
            garland([(a, h - .03, zz), ((a * 3 + b) / 4, h - .12, zz + .01), ((a + b) / 2, h - .15, zz + .012), ((a + b * 3) / 4, h - .12, zz + .01), (b, h - .03, zz)], 11)
    # Behind the table, where the speaker sits.
    x, z = spot(0, -.78)
    office_chair(x, z, y, d['yaw'], 'office')

def bottle(x, z, y):
    K.cyl(x, y, z, .031, .15, 7, 'bottle', 0xffffff, VARNISH, den=8, cap='')
    K.cyl(x, y + .15, z, .031, .045, 7, 'white', 0xc8e4ec, VARNISH, r2=.013, cap='', den=6)
    K.cyl(x, y + .195, z, .014, .02, 6, 'white', 0x2f7fb8, 0, den=5)

def office_chair(x, z, y, yaw, kind):
    """A chair that faces +z at yaw 0. Seat 44 cm high, as people sit on it."""
    with K.at(x, y, z, yaw=yaw):
        if kind == 'office':
            c = 0x2c2d31
            K.box(0, .375, 0, .47, .065, .45, 'cloth', c, 0, 'nsewtb', den=10)
            K.surface(lambda a, b: ((a - .5) * .44, .54 + .42 * b, -.2 - .045 * b - .03 * math.cos((a - .5) * 3)), 4, 2, .44, .42, 'cloth', c, 0, 10)
            K.surface(lambda a, b: ((.5 - a) * .45, .53 + .44 * b, -.235 - .05 * b - .03 * math.cos((a - .5) * 3)), 4, 2, .45, .44, 'cloth', 0x222327, 0, 10)
            K.box(0, .36, -.24, .06, .24, .02, 'white', 0x1c1c1f, 0, 'nsew', den=5)
            K.cyl(0, .1, 0, .026, .28, 6, 'steel', 0x77797c, cap='', den=5)
            for i in range(5):
                a = i * 2 * math.pi / 5
                K.tube([(0, .11, 0), (.25 * math.sin(a), .055, .25 * math.cos(a))], .016, 4, 'white', 0x222327, den=4)
                K.ball((.25 * math.sin(a), .03, .25 * math.cos(a)), .028, 5, 3, 'white', 0x18181a, den=4)
            for q in (-1, 1):
                K.tube([(q * .25, .38, .02), (q * .275, .5, .02), (q * .27, .615, 0)], .012, 4, 'white', 0x222327, den=4)
                K.box(q * .268, .615, -.03, .05, .025, .26, 'white', 0x222327, 0, 'nsewt', den=6)
        else: plastic(c=0x2c6db0)

def plastic(c=0xb93a30, y=0, back=True):
    """The moulded chair of every programme in the country."""
    col = lambda k: shade(c, k)
    K.surface(lambda a, b: ((a - .5) * (.42 + .04 * b), y + .44 - .018 * math.sin(a * 3.1416) * math.sin(b * 3.1416), -.2 + .42 * b), 4, 2, .44, .42, 'white', c, VARNISH, 8, colour=lambda a, b: col(.8 + .3 * b))
    K.surface(lambda a, b: ((a - .5) * (.42 - .05 * b * b), y + .44 + .42 * b, -.2 - .1 * b - .05 * math.sin(a * 3.1416)), 5, 3, .44, .44, 'white', c, VARNISH, 8, colour=lambda a, b: col((.62 if .25 < b < .8 and int(a * 5 + .01) % 2 else 1.05)))
    K.surface(lambda a, b: ((.5 - a) * (.42 - .05 * b * b), y + .44 + .42 * b, -.212 - .1 * b - .05 * math.sin(a * 3.1416)), 5, 1, .44, .44, 'white', c, VARNISH, 6, colour=lambda a, b: col(.7))
    for q in (-1, 1):
        for zz, sp in ((.19, .02), (-.2, -.05)):
            K.box(q * .2, y, zz + sp / 2, .04, .44, .035, 'white', col(.75), 0, 'nsew', den=4)
        K.surface(lambda a, b: (q * (.215 + (.055 if q > 0 else -.0) * 0 + .05 * b) , y + .64 + .015 * math.sin(a * 3), -.22 + .42 * a), 3, 1, .42, .05, 'white', col(1.02), VARNISH, 6)
        K.box(q * .24, y + .43, .19, .035, .21, .035, 'white', col(.85), 0, 'nsew', den=4)

def stage_furniture():
    for i in (0, 1): speaker_table(i)
    for p in STAGE['panel']: office_chair_on_stage(p['x'], p['z'])
    office_chair_on_stage(STAGE['chair']['x'], STAGE['chair']['z'])
    K.on('stage')
    # Wedge monitors at the lip, each on its cable.
    for x, a in ((-2.55, .16), (2.55, -.16), (-5.35, .5)):
        with K.at(x, DECK + .008, FRONT - .42, yaw=math.pi + a):
            w, d, h = .52, .4, .34
            pts = [(-d / 2, 0), (d / 2, 0), (d / 2 - .06, h * .35), (-d / 2 + .1, h), (-d / 2, h * .9)]
            side = [(w / 2, y, z) for z, y in pts]
            K.quad((-w / 2, h * .35, d / 2 - .06), (w / 2, h * .35, d / 2 - .06), (w / 2, h, -d / 2 + .1), (-w / 2, h, -d / 2 + .1), 'grille', 0xffffff, 0, den=16)
            K.quad((-w / 2, 0, d / 2), (w / 2, 0, d / 2), (w / 2, h * .35, d / 2 - .06), (-w / 2, h * .35, d / 2 - .06), 'white', 0x1f2023, 0, den=10)
            K.quad((-w / 2, h, -d / 2 + .1), (w / 2, h, -d / 2 + .1), (w / 2, h * .9, -d / 2), (-w / 2, h * .9, -d / 2), 'white', 0x2a2b2e, 0, den=8)
            K.quad((w / 2, 0, -d / 2), (-w / 2, 0, -d / 2), (-w / 2, h * .9, -d / 2), (w / 2, h * .9, -d / 2), 'white', 0x18181a, 0, den=10)
            for q in (-1, 1):
                chart = K.chart(d, h, 8)
                order = pts if q < 0 else pts[::-1]
                K.node.f.append([K.vert((q * w / 2, y, z), K.place('white', .5, .5), (chart, (z + d / 2) / d, y / h), srgb(0x1c1d20), 0) for z, y in order])
    music_corner(5.2, -15.35)
    K.on('detail')
    wavy = lambda pts, n=7: smooth_line(pts, n)
    y = DECK + .017
    for pts in (((-2.55, -10.25), (-2.2, -10.7), (-1.0, -10.35), (-.2, -10.45), (0, -10.4)), ((2.55, -10.25), (2.9, -10.9), (1.4, -11.3), (.3, -10.6), (.05, -10.35)),
                ((-3.6, -11.0), (-3.3, -10.5), (-4.6, -10.2), (-5.9, -10.7), (-6.7, -11.0)), ((-4.0, -12.4), (-5.3, -12.0), (-6.0, -11.2), (-6.8, -11.05)),
                ((4.0, -12.4), (5.1, -11.6), (6.1, -11.3), (6.9, -10.9)), ((5.3, -14.9), (5.9, -13.8), (6.2, -12.9), (6.9, -10.95))):
        K.ribbon(wavy(pts), .017, y)
    # Marks of white and yellow tape: where to stand.
    for x, z, a, c in ((0, -11.02, .7, 0xf2ead2), (-1.9, -12.1, .2, 0xe8c23a), (1.9, -12.1, 1.1, 0xe8c23a), (0, -13.2, .78, 0xf2ead2), (3.4, -10.9, .5, 0x58b0d8)):
        for q in (0, math.pi / 2):
            with K.at(x, DECK + .013, z, yaw=a + q): K.plane((-.15, 0, .022), (1, 0, 0), (0, 0, -1), .3, .044, 'white', c, 0, 6)
    # Silver tape over the cable crossings.
    for x, z, a in ((-4.6, -10.22, .1), (1.4, -11.28, 1.2), (6.1, -11.3, .9)):
        with K.at(x, DECK + .019, z, yaw=a): K.plane((-.13, 0, .03), (1, 0, 0), (0, 0, -1), .26, .06, 'steel', 0xc4c6c4, 0, 6)

def smooth_line(pts, n):
    out = []
    for i in range(len(pts) - 1):
        p0, p1, p2, p3 = pts[max(0, i - 1)], pts[i], pts[i + 1], pts[min(len(pts) - 1, i + 2)]
        for k in range(n):
            t = k / n
            out.append(tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3) for a, b, c, d in zip(p0, p1, p2, p3)))
    return out + [pts[-1]]

def office_chair_on_stage(x, z):
    K.on('stage')
    office_chair(x, z, DECK + .008, (rnd.random() - .5) * .12, 'office')

def music_corner(x, z):
    """A harmonium and a pair of tabla on a mat, out of the way."""
    K.on('stage')
    y = DECK + .012
    with K.at(x, y, z, yaw=-.35):
        K.plane((-.95, .004, .62), (1, 0, 0), (0, 0, -1), 1.9, 1.24, 'cloth', 0x3f6f78, 0, 10, fit=False)
        for q in (-1, 1): K.plane((-.95, .006, q * .5 + .05), (1, 0, 0), (0, 0, -1), 1.9, .1, 'cloth', 0xd8a83a, 0, 6)
        K.box(-.3, 0, 0, .62, .24, .32, 'varnish', 0xb06a50, VARNISH, 'nsewt', den=14)
        K.box(-.3, .24, .09, .56, .03, .1, 'white', 0xf0ead8, VARNISH, 'nsewt', den=14)
        for i in range(10): K.box(-.555 + i * .056, .27, .07, .02, .012, .06, 'white', BLACK, 0, 'nsewt', den=6)
        K.box(-.3, .24, -.1, .6, .1, .05, 'varnish', 0x9a5a44, VARNISH, 'nsewt', den=10)
        for a, r, h, c in ((.32, .125, .23, 0xb8b6ae), (.62, .09, .26, 0x7a4428)):
            K.cyl(a, .03, .05, r * .8, h * .55, 10, 'steel' if a < .5 else 'varnish', c, VARNISH, r2=r * 1.06, cap='', den=10)
            K.cyl(a, .03 + h * .55, .05, r * 1.06, h * .45, 10, 'steel' if a < .5 else 'varnish', c, VARNISH, r2=r, cap='', den=10)
            K.disc((a, .031 + h, .05), (0, 1, 0), r, 12, 'white', 0xe8dcc0, 0, 12)
            K.disc((a + r * .12, .034 + h, .05), (0, 1, 0), r * .42, 9, 'white', 0x26221f, 0, 8)
            K.cyl(a, 0, .05, r * .9, .04, 9, 'cloth', 0xa83a30, cap='', den=6)

# ---------------------------------------------------------------------------
def wings():
    K.on('stage')
    y = DECK
    # Audience left: stacks of plastic chairs, a ladder, rolled banners.
    for x, z, c, n in ((-9.62, -14.35, 0xb93a30, 7), (-9.5, -15.05, 0x2c6db0, 5), (-8.98, -15.0, 0xe6e2d6, 6)):
        for i in range(n):
            with K.at(x + (rnd.random() - .5) * .02, y + i * .085, z, yaw=math.pi / 2 + (rnd.random() - .5) * .06):
                stacked(c, i == n - 1, i == 0)
    ladder((-9.36, y, -13.2), (-9.92, y + 1.76, -13.2))   # leans on the vault
    for i, (x, z, a, L) in enumerate(((-9.7, -16.75, .06, 1.9), (-9.52, -16.83, .02, 2.1), (-9.36, -16.78, -.05, 1.7), (-9.6, -16.6, .1, 1.5))):
        v = i / 8
        K.surface(lambda p, q: (x + a * L * q + .055 * math.sin(p * 6.2832), y + L * q, z + .055 * math.cos(p * 6.2832)), 8, 1, .35, L, 'rolls', 0xffffff, 0, 8, uv=(.05, v + .012, .95, v + .11))
        K.disc((x + a * L, y + L, z), (0, 1, 0), .055, 8, 'white', 0x6a5a48, 0, 5)
    trunk(-7.75, -16.45, .12)
    # Audience right: flats of an old play, crates, a rail of costumes.
    flat_piece(8.35, -16.72, 2.1, 2.45, -.02, 1)
    flat_piece(9.35, -16.55, .9, 1.9, .05, 0)
    crate(7.55, -16.35, .6, .5, .2); crate(7.5, -16.38, .42, .36, -.25, .5)
    crate(9.75, -15.75, .5, .42, .5)
    costumes(9.72, -14.35)
    dimmer(SIDE, -11.6)
    ropes()
    for s in (-1, 1):
        tube_lamp(s * 8.3, -15.4, 'stage', WORK, V(8.9) - .35, along='x')
        # A bulb under a tin shade, just inside the side door.
        x, z, h = s * 8.62, -10.8, 3.5
        K.tube([(x, h + .1, z), (x, V(8.62) - .01, z)], .008, 4, 'white', 0x1c1a18, den=3)
        K.cyl(x, h, z, .19, .12, 12, 'white', 0x3f6a58, 0, r2=.045, cap='', den=5)
        K.surface(lambda a, b: (x + (.185 - .14 * b) * math.sin(-a * 6.2832), h + .11 * b, z + (.185 - .14 * b) * math.cos(-a * 6.2832)), 12, 1, .9, .2, 'white', 0xe8e4d6, 0, 5, uv=(.3, .3, .4, .4))
        K.cyl(x, h + .1, z, .035, .07, 7, 'white', 0x1c1a18, 0, cap='t', den=4)
        K.ball((x, h + .015, z), .042, 8, 5, 'bulb', 0xffe6b8, WORK, den=5)
        K.lamp(.6, WORK, (x, h - .02, z))
    prompt_stool(-7.72, -11.05)

def stacked(c, top, bottom):
    col = lambda k: shade(c, k)
    if top:
        plastic(c)
        return
    # Only the rims show between the chairs of a stack.
    K.surface(lambda a, b: ((a - .5) * .42, .44 + .42 * b, -.2 - .1 * b - .05 * math.sin(a * 3.1416)), 3, 1, .44, .44, 'white', c, VARNISH, 5, colour=lambda a, b: col(.55 + .5 * b))
    K.surface(lambda a, b: ((.5 - a) * .42, .44 + .42 * b, -.212 - .1 * b - .05 * math.sin(a * 3.1416)), 3, 1, .44, .44, 'white', c, VARNISH, 5, colour=lambda a, b: col(.55 + .5 * b))
    K.box(0, .405, .02, .42, .035, .42, 'white', col(.8), VARNISH, 'sew', den=5)
    if bottom:
        for q in (-1, 1):
            for zz in (.2, -.22): K.box(q * .2, 0, zz, .04, .42, .035, 'white', col(.7), 0, 'nsew', den=5)

def ladder(a, b):
    dx, dy, dz = (b[i] - a[i] for i in range(3))
    for q in (-.19, .19): K.beam((a[0], a[1], a[2] + q), (b[0], b[1], b[2] + q), .03, .06, 'steel', 0xc8ccca, den=6, up=(1, 0, 0))
    for i in range(6):
        t = (i + .7) / 6.4
        K.tube([(a[0] + dx * t, a[1] + dy * t, a[2] + dz * t - .19), (a[0] + dx * t, a[1] + dy * t, a[2] + dz * t + .19)], .015, 5, 'steel', 0xb8bcba, den=5)

def trunk(x, z, yaw):
    with K.at(x, DECK, z, yaw=yaw):
        K.box(0, 0, 0, .95, .46, .5, 'trunk', 0xffffff, 0, 'ew', den=10)
        K.quad((-.475, 0, .25), (.475, 0, .25), (.475, .46, .25), (-.475, .46, .25), 'trunk', 0xffffff, 0, den=14)
        K.quad((.475, .46, -.25), (-.475, .46, -.25), (-.475, .46, .25), (.475, .46, .25), 'trunk', 0xd8d8d8, 0, (0, .3, 1, .95), 12)
        for i in range(3): K.box(-.2 + i * .05, .46 + i * .03, .02, .3, .03, .22, 'white', (0x7a2a22, 0x2a5a4a, 0xc8a03a)[i], 0, 'nsewt', den=8)

def crate(x, z, w, h, yaw, y=0):
    with K.at(x, DECK + y, z, yaw=yaw):
        for f, (a, b) in enumerate((((-w / 2, w / 2), (w / 2, w / 2)), ((w / 2, w / 2), (w / 2, -w / 2)), ((w / 2, -w / 2), (-w / 2, -w / 2)), ((-w / 2, -w / 2), (-w / 2, w / 2)))):
            K.quad((a[0], 0, a[1]), (b[0], 0, b[1]), (b[0], h, b[1]), (a[0], h, a[1]), 'crate', 0xffffff if f % 2 == 0 else 0xd8c8b8, 0, den=12)
        K.quad((-w / 2, h, w / 2), (w / 2, h, w / 2), (w / 2, h, -w / 2), (-w / 2, h, -w / 2), 'boards', 0xb89878, 0, (0, 0, .25, .25), 10)

def flat_piece(x, z, w, h, roll, front):
    """Painted scenery leaning on the back wall, one of them the wrong way round."""
    with K.at(x, DECK, z, pitch=-.1, roll=roll):
        if front:
            K.quad((-w / 2, .01, .03), (w / 2, .01, .03), (w / 2, h, .03), (-w / 2, h, .03), 'flat', 0xffffff, 0, den=16)
        else:
            K.quad((-w / 2, .01, 0), (w / 2, .01, 0), (w / 2, h, 0), (-w / 2, h, 0), 'cloth', 0xb8a684, 0, (0, 0, .7, .95), 10)
            for q in (-1, 1): K.box(q * (w / 2 - .035), 0, .02, .07, h, .035, 'boards', 0xd8b890, 0, 'sew', turn=True, den=6)
            for yy in (.02, h * .5, h - .08): K.box(0, yy, .02, w, .07, .035, 'boards', 0xd8b890, 0, 'stb', den=6)
        for q in (-1, 1): K.box(q * w / 2, 0, 0, .02, h, .055, 'boards', 0xa88868, 0, 'ew' if front else 'e', turn=True, den=5)

def costumes(x, z):
    """A rail with saris, a policeman's khaki, a king's coat."""
    y = DECK
    for q in (-1, 1):
        K.tube([(x, y, z + q * .75), (x, y + 1.52, z + q * .75)], .016, 5, 'steel', 0xa8aaa8, den=4)
        K.tube([(x - .2, y + .03, z + q * .75), (x + .2, y + .03, z + q * .75)], .016, 5, 'steel', 0xa8aaa8, den=4)
    K.tube([(x, y + 1.52, z - .75), (x, y + 1.52, z + .75)], .016, 5, 'steel', 0xa8aaa8, den=4)
    for i, (c, L) in enumerate(((0xc02848, 1.15), (0xe0a02c, 1.2), (0x8a7a48, .95), (0x1f6a5c, 1.2), (0x5a2a6a, 1.05), (0xe8e0cc, 1.1), (0xb84a1c, 1.18), (0x24406a, .9))):
        zz = z - .62 + i * .175
        for f in (1, -1):
            K.cloth((x - f * .21, zz + f * .035), (x + f * .21, zz + f * .035), y + 1.46 - L, y + 1.45, 4, .02, c, rows=1, per=3, d=8, seed=i, deep=.5)

def dimmer(x, z):
    """Slider dimmers and the prompter's switches on the wall of the wing."""
    s = 1
    K.box(x - .07, DECK + .2, z, .14, .92, .9, 'white', 0x4c5250, 0, 'nswtb', den=9)
    K.quad((x - .145, DECK + .25, z - .4), (x - .145, DECK + .25, z + .4), (x - .145, DECK + .62, z + .4), (x - .145, DECK + .62, z - .4), 'mixer', 0xffffff, DESKLIT, den=14)
    K.quad((x - .145, DECK + .64, z - .4), (x - .145, DECK + .64, z + .4), (x - .145, DECK + 1.08, z + .4), (x - .145, DECK + 1.08, z - .4), 'rack', 0xffffff, 0, den=14)

def ropes():
    """Lines to the curtain and the borders, tied off on a rail."""
    for s in (-1, 1):
        x, z = s * 7.05, FRONT - .42
        K.beam((s * 6.95, DECK + 1.05, z), (s * 7.65, DECK + 1.05, z), .05, .07, 'boards', 0xc8a07c, den=6)
        for i in range(5):
            X = s * (7.02 + i * .14)
            K.tube([(X, DECK + 1.05, z - .03), (X + .02 * s, DECK + 2.8, z - .05), (X, min(6.6, V(X) - .05), z - .05)], .009, 4, 'white', 0xc8b48c, den=3)
            K.tube([(X, DECK + 1.06, z - .045), (X + .035, DECK + .9, z - .06), (X + .01, DECK + .68, z - .06), (X - .035, DECK + .88, z - .06), (X, DECK + 1.05, z - .05)], .011, 4, 'white', 0xc8b48c, den=4)

def prompt_stool(x, z):
    y = DECK
    K.cyl(x, y + .44, z, .16, .035, 10, 'boards', 0xd8b08a, VARNISH, cap='tb', den=10)
    for i in range(3):
        a = i * 2 * math.pi / 3
        K.tube([(x + .05 * math.sin(a), y + .44, z + .05 * math.cos(a)), (x + .16 * math.sin(a), y, z + .16 * math.cos(a))], .014, 5, 'boards', 0xb08a68, den=5)
    K.box(x, y + .476, z, .15, .02, .21, 'paper', 0xffffff, 0, 'nsewt', den=16)

def sound_desk():
    K.on('hall')
    x, z, w, d = DESK['x'], DESK['z'], DESK['w'], DESK['d']
    K.box(x, .72, z, w, .04, d, 'planks', 0xe8c4a8, VARNISH, 'nsewtb', turn=True, den=14)
    K.box(x, LAND, z - d / 2 + .03, w - .06, .7, .03, 'planks', 0xc8a490, VARNISH, 'ns', den=12)
    for q in (-1, 1): K.box(x + q * (w / 2 - .04), LAND, z + .02, .05, .7, d - .06, 'planks', 0xb8988a, 0, 'nsew', den=9)
    sign(x + .52, .3, z - d / 2 + .004, -1, .54, .18, 'sound', deep=.01)
    with K.at(x - .15, .76, z + .02, pitch=0):
        a, b, h0, h1 = .55, .3, .05, .13
        K.quad((a, h0, b), (-a, h0, b), (-a, 0, b), (a, 0, b), 'white', 0x202225, 0, den=8)
        # The operator sits at +z and looks at the stage.
        K.quad((-a, h0, b), (a, h0, b), (a, h1, -b), (-a, h1, -b), 'mixer', 0xffffff, DESKLIT, den=22)
        K.quad((a, 0, -b), (-a, 0, -b), (-a, h1, -b), (a, h1, -b), 'white', 0x202225, 0, den=8)
        for q in (-1, 1):
            p = [(q * (a + .015), 0, b), (q * (a + .015), 0, -b), (q * (a + .015), h1 + .01, -b), (q * (a + .015), h0 + .01, b)]
            K.quad(*(p if q > 0 else (p[1], p[0], p[3], p[2])), 'planks', 0xd8a888, VARNISH, (.1, .1, .3, .16), 8)
    with K.at(x + .74, .76, z - .02, yaw=-.25):
        K.box(0, 0, .06, .33, .016, .23, 'white', 0x3c3e42, 0, 'nsewt', den=10)
        K.quad((-.16, .02, -.055), (.16, .02, -.055), (.16, .23, -.13), (-.16, .23, -.13), 'laptop', 0xffffff, DESKLIT, den=16)
        K.quad((.16, .02, -.062), (-.16, .02, -.062), (-.16, .23, -.137), (.16, .23, -.137), 'white', 0x55575c, 0, den=10)
    # Amplifiers below, a warm lamp, tea.
    K.box(x - .74, LAND, z + .06, .5, .56, .48, 'white', 0x1c1d20, 0, 'ewt', den=8)
    K.quad((x - .49, LAND, z + .3), (x - .99, LAND, z + .3), (x - .99, .58, z + .3), (x - .49, .58, z + .3), 'rack', 0xffffff, DESKLIT, den=14)
    K.quad((x - .99, LAND, z + .305), (x - .49, LAND, z + .305), (x - .49, .58, z + .305), (x - .99, .58, z + .305), 'rack', 0xffffff, DESKLIT, den=14)
    K.cyl(x - .92, .76, z - .22, .07, .02, 9, 'steel', 0x3a3a3c, den=6)
    K.tube([(x - .92, .78, z - .22), (x - .97, 1.0, z - .24), (x - .8, 1.16, z - .14)], .009, 4, 'steel', BRASS, den=4)
    K.cyl(x - .77, 1.07, z - .13, .085, .09, 9, 'white', 0x2f6a50, 0, r2=.03, cap='', den=6)
    K.disc((x - .77, 1.075, z - .13), (0, -1, 0), .075, 9, 'bulb', 0xffd08a, WARM, 6)
    K.on('detail')
    K.cyl(x + .4, .76, z + .24, .035, .08, 8, 'white', 0xd8d2c4, 0, den=8)
    K.disc((x + .4, .835, z + .24), (0, 1, 0), .03, 8, 'white', 0x7a4a24, 0, 6)
    K.surface(lambda a, b: (x + .22 + .09 * math.cos(a * 3.1416), .80 + .07 * math.sin(a * 3.1416), z - .26 + .02 * b), 8, 1, .3, .02, 'white', 0x1c1c1f, 0, 5, uv=(.2, .2, .8, .8))
    for q in (-1, 1): K.cyl(x + .22 + q * .09, .765, z - .25, .035, .045, 8, 'white', 0x26262a, 0, den=5)
    for pts in (((x - .3, z - .35), (x - .6, z - .7), (x - 2.0, z - .55), (x - 4.2, z - .8), (-SIDE + .12, z - .4)),):
        K.ribbon(smooth_line(pts, 9), .02, LAND + .006)
    K.on('hall')
    with K.at(x - .1, LAND, z + .86, yaw=math.pi + .2): plastic(0xe6e2d6)

def hall_props():
    pedestal_fan(-7.2, -9.12, .35)
    pedestal_fan(7.2, -9.12, -.35)
    switchboard()
    fire_buckets(SIDE - .02, 10.5)
    # Paper chains left over from the last orientation, between two ribs.
    K.on('detail')
    for x0, x1, z, c in ((-6.0, 6.0, -.8, (0xd83a30, 0xf0c040, 0x3a9a5a)), (-6.4, 6.4, 8.0, (0xf0c040, 0xd83a30, 0x3a78c0))):
        n = 54
        ya = under(x0, .24)[1]
        chart = K.chart(8, .3, 4)
        for i in range(n):
            t0, t1 = i / n, (i + 1) / n
            x_ = lambda t: x0 + (x1 - x0) * t
            y_ = lambda t: ya - 1.15 * (1 - (2 * t - 1) ** 2) * .55
            col = srgb(c[i % 3])
            xa, xb = x_(t0) + .02, x_(t1) - .02
            ids = [K.vert(p, K.place('white', .5, .5), (chart, t0, .5), col, 0) for p in ((xa, y_(t0), z + .01), (xb, y_(t1), z + .01), ((xa + xb) / 2, (y_(t0) + y_(t1)) / 2 - .2, z))]
            K.node.f.append(ids)

# ---------------------------------------------------------------------------
def letters(x, y, z, width, deep, tint):
    """The name as solid letters, traced by art/du/letters.mjs."""
    import json, os
    L = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'letters.json')))
    col, side = srgb(tint), srgb(shade(tint, .55))
    at = K.place('white', .5, .5)
    for shape in L['shapes']:
        P = [(x + a * width, y + b * width) for a, b in shape['points']]
        chart = K.chart(.5, .5, 1)
        front = [K.vert((a, b, z), at, (chart, .5, .5), col, NIGHTGLOW) for a, b in P]
        for f in shape['faces']:
            a, b, c = (P[i] for i in f)
            turn = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
            K.node.f.append([front[i] for i in (f if turn > 0 else f[::-1])])
        k = 0
        for q, n in enumerate(shape['loops']):
            ring_ = P[k:k + n]; k += n
            size = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(ring_, ring_[1:] + ring_[:1]))
            if (size > 0) != (q == 0): ring_ = ring_[::-1]
            for a, b in zip(ring_, ring_[1:] + ring_[:1]):
                K.node.f.append([K.vert(p, at, (chart, .5, .5), side, 0) for p in ((*a, z), (*a, z - deep), (*b, z - deep), (*b, z))])

def front():
    """What the sun sees: crown, vents, perforated brick, glazing, the name."""
    K.on('front')
    g, pitch = H['gable'], 1.94
    for i in range(-3, 3):
        a, b = i * pitch + .075, (i + 1) * pitch - .075
        y0 = 9.29
        lim = lambda x: V(x) - .12
        edge = half(y0 + .13)                      # the arch cuts the outer panes
        a, b = max(a, -edge), min(b, edge)
        if b - a < .2: continue
        h = max(lim(a + (b - a) * k / 12) for k in range(13)) - y0
        K.plane((a, y0, g + .075), (1, 0, 0), (0, 1, 0), b - a, h, 'louvre', 0xffffff, 0, 1, m=(b - a, 1.0), top=lambda s: max(0, lim(a + s) - y0), step=.24)
        for k in range(1, 9):                     # blades catch the light
            y = y0 + k * 1.0 / 7
            w = [q for q in (a, b)]
            hw = half(y + .16) - .1
            l, r = max(a, -hw), min(b, hw)
            if r - l > .2: K.box((l + r) / 2, y - .02, g + .11, r - l, .012, .07, 'steel', 0xb8c8cc, 0, 'nstb', den=1)
    for s in (-1, 1):
        for x in (3.25, 4.85, 6.4):
            K.cyl_front = None
            K.disc((s * x, 6.36, g + .105), (0, 0, 1), .29, 18, 'vent', 0xffffff, 0, 1, uv=(.03, .03, .97, .97))
            K.surface(lambda a, b: (s * x + (.29 + .035 * (1 if b > .5 else 0)) * math.sin(a * 6.2832), 6.36 + (.29 + .035 * (1 if b > .5 else 0)) * math.cos(a * 6.2832), g + .13), 18, 1, 1.8, .04, 'white', 0xd8d2c0, 0, 1, uv=(.2, .2, .8, .8))
            K.surface(lambda a, b: (s * x + .325 * math.sin(a * 6.2832), 6.36 + .325 * math.cos(a * 6.2832), g + .02 + .11 * (1 - b)), 18, 1, 1.8, .1, 'white', 0xb8b2a0, 0, 1, uv=(.2, .2, .8, .8))
        K.quad((s * pitch / 2 - .84, 6.32, g + .07), (s * pitch / 2 + .84, 6.32, g + .07), (s * pitch / 2 + .84, 7.08, g + .07), (s * pitch / 2 - .84, 7.08, g + .07), 'jali', 0xffffff, 0, den=1)
        for yy in (6.28, 7.07): K.box(s * pitch / 2, yy, g + .08, 1.74, .05, .1, 'white', 0xcfc8b4, 0, 'stb', den=1)
    K.tube([(4.1, 3.6, g + .2), (4.1, 7.0, g + .2)], .04, 6, 'steel', 0x8a8a84, den=1)
    # Brick below the panes and bars across them.
    free = lambda x: any(abs(x - d['x']) < d['w'] / 2 for d in STREET)
    for i in range(-5, 5):
        a, b = i * pitch + .07, (i + 1) * pitch - .07
        mid, z = (a + b) / 2, g + .15
        if free(mid): continue
        K.box(mid, 0, g + .19, b - a, .56, .09, 'brick', 0xffffff, 0, 'sew', den=1)
        K.box(mid, .56, g + .2, b - a + .02, .05, .15, 'white', 0xd9d2bd, 0, 'sewt', den=1)
        for x in (a + (b - a) / 3, a + (b - a) * 2 / 3): K.box(x, .6, z + .02, .035, 2.7, .04, 'white', 0x6a5a4a, 0, 'sew', den=1)
        for y in (1.42, 2.44): K.box(mid, y, z + .02, b - a, .04, .045, 'white', 0x6a5a4a, 0, 'stb', den=1)
        # At night the foyer shows through the panes.
        K.on('glow')
        for k in range(3):
            l, r = a + (b - a) * k / 3, a + (b - a) * (k + 1) / 3
            K.quad((l, .61, z + .003), (r, .61, z + .003), (r, 3.29, z + .003), (l, 3.29, z + .003), 'frost', 0xffffff, NIGHTGLOW, (.1, .1, .9, .9), den=1)
        K.on('front')
    # Frames of the three open doors.
    for d in STREET:
        for s in (-1, 1): K.box(d['x'] + s * (d['w'] / 2 + .02), 0, g + .11, .05, SHEAD, .12, 'planks', 0xc3a898, 0, 'sew', den=1)
        K.box(d['x'], SHEAD - .05, g + .11, d['w'], .06, .12, 'planks', 0xc3a898, 0, 'sb', turn=True, den=1)
    # A sign board under the canopy would hide behind a post, so the name
    # stands on the canopy, on two rails.
    c = H['canopy']
    y, z = c['height'] + .19, c['to'] - .5
    for dy in (.08, .6): K.beam((-3.95, y + dy, z - .05), (3.95, y + dy, z - .05), .025, .035, 'steel', 0x3a3632, den=1)
    for i in range(8):
        x = -3.85 + i * 1.1
        K.box(x, y, z - .06, .03, .66, .03, 'steel', 0x3a3632, 0, 'nsew', den=1)
        K.beam((x, y + .01, z - .5), (x, y + .6, z - .07), .02, .02, 'steel', 0x3a3632, den=1)
    # Yellow, because white would drown in the white bars of the front.
    letters(0, y + .02, z + .02, 7.8, .06, 0xffc850)

# ---------------------------------------------------------------------------
def seat(name, fine):
    """One chair of a linked row. The sitter looks to -z."""
    K.on(name)
    slat = lambda i: (0, 1 - (i + 1) / 8 + .006, 1, 1 - i / 8 - .006)
    y0, tw = SEAT['height'], .5
    G = lambda i: 16. * (i + 1)                # which slat, so a chair can lose one
    if not fine:
        s = slat(1)
        q = lambda *a, **k: K.quad(*a, **k)
        q((-.25, y0, .19), (.25, y0, .19), (.25, y0, -.22), (-.25, y0, -.22), cell='slats', tint=0xf0e0d8, fx=0, uv=slat(2))
        q((.25, y0 - .045, -.22), (-.25, y0 - .045, -.22), (-.25, y0, -.22), (.25, y0, -.22), cell='slats', tint=0xb0a098, fx=0, uv=slat(3))
        for f in (1, -1):
            for y, h, zz, i in ((.52, .11, .195, 0), (.655, .11, .225, 4), (.79, .115, .255, 1)):
                p = [(-.25, y, zz + f * .012), (.25, y, zz + f * .012), (.25, y + h, zz + .025 + f * .012), (-.25, y + h, zz + .025 + f * .012)]
                q(*(p if f > 0 else (p[1], p[0], p[3], p[2])), cell='slats', tint=0xffffff if f > 0 else 0xd8c8c0, fx=0, uv=slat(i))
        for sx in (-1, 1):
            x = sx * .263
            q((x, 0, .20), (x, 0, .155), (x, .88, .225), (x, .88, .27), cell='steel', tint=0x9a9a98, fx=0, uv=(.4, 0, .5, 1))
            q((x, 0, -.17), (x, 0, -.205), (x, .62, -.215), (x, .62, -.18), cell='steel', tint=0x8a8a88, fx=0, uv=(.4, 0, .5, 1))
            q((x - .022, .64, .2), (x + .022, .64, .2), (x + .022, .64, -.2), (x - .022, .64, -.2), cell='slats', tint=0x8a7870, fx=0, uv=slat(5))
        return
    # Seat: five slats over a shallow curve.
    n = 5
    for i in range(n):
        a = -.225 + i * .084
        dip = lambda z: y0 - .012 * math.sin((z + .225) / .42 * math.pi)
        b = a + .073
        ya, yb = dip(a), dip(b)
        u = slat((i * 3) % 7)
        K.quad((-.25, yb, b), (.25, yb, b), (.25, ya, a), (-.25, ya, a), 'slats', 0xf4e4dc, G(i), u)
        K.quad((.25, ya - .018, a), (-.25, ya - .018, a), (-.25, ya, a), (.25, ya, a), 'slats', 0xc8b4a8, G(i), (0, u[1], 1, u[1] + .05))
        K.quad((-.25, yb - .018, b), (.25, yb - .018, b), (.25, yb, b), (-.25, yb, b), 'slats', 0x98867c, G(i), (0, u[1], 1, u[1] + .05))
    K.quad((.25, y0 - .03, .19), (.25, y0 - .03, -.22), (-.25, y0 - .03, -.22), (-.25, y0 - .03, .19), 'slats', 0x5a4a44, 0, slat(3))
    # Back: four slats and a thick rail, leaning away and bowed a little.
    def back(y, h, thick, i, u, tint, lift=0):
        lean = lambda q: .175 + (q - .46) * .19
        bow = lambda x: .018 * (1 - (x / .25) ** 2)
        xs = (-.25, -.09, .09, .25)
        for k in range(3):
            p, q = xs[k], xs[k + 1]
            s0, s1 = (p + .25) / .5, (q + .25) / .5
            zf = lambda x, yy: lean(yy) + bow(x) - thick / 2
            zb = lambda x, yy: lean(yy) + bow(x) + thick / 2
            K.quad((q, y, zf(q, y)), (p, y, zf(p, y)), (p, y + h, zf(p, y + h)), (q, y + h, zf(q, y + h)), 'slats', tint, i, (s1, u[1], s0, u[3]))
            K.quad((p, y, zb(p, y)), (q, y, zb(q, y)), (q, y + h, zb(q, y + h)), (p, y + h, zb(p, y + h)), 'slats', tint, i, (s0, u[1], s1, u[3]))
            K.quad((p, y + h, zb(p, y + h)), (q, y + h, zb(q, y + h)), (q, y + h, zf(q, y + h)), (p, y + h, zf(p, y + h)), 'slats', shade(tint, 1.35), i, (s0, u[3] - .035, s1, u[3] - .005))
    for i in range(4): back(.505 + i * .075, .054, .014, G(n + i), slat((i * 2 + 1) % 7), 0xffffff)
    back(.812, .088, .032, 0, slat(0), 0xffeee4)
    # Sides: a flat steel upright, a bent tube in front, a dark arm rest.
    for s in (-1, 1):
        x = s * .264
        a, b = np_(x, 0, .185), np_(x, .885, .262)
        for f in (-1, 1):
            X = x + f * .004
            p = [(X, 0, .165), (X, 0, .205), (X, .885, .282), (X, .885, .242)]
            K.quad(*(p if f < 0 else (p[1], p[0], p[3], p[2])), 'steel', 0xc4c6c4, 0, (.4, 0, .5, 1))
        K.quad((x - .004, 0, .205), (x + .004, 0, .205), (x + .004, .885, .282), (x - .004, .885, .282), 'steel', 0xe0e2e0, 0, (.4, 0, .5, 1))
        K.quad((x + .004, 0, .165), (x - .004, 0, .165), (x - .004, .885, .242), (x + .004, .885, .242), 'steel', 0xa0a2a0, 0, (.4, 0, .5, 1))
        K.tube([(x, 0, -.155), (x, .3, -.2), (x, .55, -.215), (x, .615, -.185), (x, .628, -.05), (x, .628, .2)], .0115, 4, 'steel', 0x9a9c9a)
        K.tube([(x, .2, -.187), (x, .3, .19)], .009, 3, 'steel', 0x8a8c8a)
        K.box(x, .636, 0, .046, .024, .37, 'slats', 0xa8948a, 0, 'nsewt', turn=True, m=(1, 1))

def np_(*a): return a

def build():
    vault(); long_walls(); hall_lamps(); rear_wall(); doors(); foyer(); hall_floor(); proscenium(); stairs(); deck()
    drapes(); curtains(); screen(); truss(); hanging_mics(); lectern(); mic_stand(); stage_furniture(); wings(); sound_desk()
    hall_props(); ceiling_fans(); blades(); front(); seat('PROTO_seat', True); seat('PROTO_seat_far', False)
    return K
