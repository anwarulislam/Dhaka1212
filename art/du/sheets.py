# Finishes the baked light: a little smoothing, sixty years of dirt, and
# eight bits. Runs with Blender's own Python, no Blender needed.
# python art/du/sheets.py raw-folder public-folder
#
# light-day and light-house hold coloured light. light-stage holds three
# single lamps, one in each channel, so the game can colour them.
import json, math, os, struct, subprocess, sys, zlib
import numpy as np
raw, out = sys.argv[1], sys.argv[2]
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE); sys.dont_write_bytecode = True
from kit import PLAN

def lum(a): return a @ np.array((.2126, .7152, .0722))
def png(path, a):
    h, w, _ = a.shape
    rows = b''.join(b'\0' + a[y].tobytes() for y in range(h))
    part = lambda k, d: struct.pack('>I', len(d)) + k + d + struct.pack('>I', zlib.crc32(k + d))
    open(path, 'wb').write(b'\x89PNG\r\n\x1a\n' + part(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)) + part(b'IDAT', zlib.compress(rows, 6)) + part(b'IEND', b''))

def encode(v):
    v = np.clip(v, 0, 1)
    return (np.where(v <= .0031308, v * 12.92, 1.055 * np.power(np.maximum(v, 1e-9), 1 / 2.4) - .055) * 255 + .5).astype(np.uint8)

P, N = np.load(raw + '/position.npy'), np.load(raw + '/normal.npy') * 2 - 1
X, Y, Z = P[..., 0], P[..., 2], -P[..., 1]                 # back to the frame of the hall
NX, NY, NZ = N[..., 0], N[..., 2], -N[..., 1]
SIZE = P.shape[0]
seen = np.abs(P).sum(-1) > 0

# A lone bright texel is a stray ray, not a lamp.
def still(L):
    k = lum(L)
    ring_ = np.stack([np.roll(k, (dy, dx), (0, 1)) for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (-1, -1), (1, -1), (-1, 1))])
    near = np.stack([np.abs(np.roll(P, (dy, dx), (0, 1)) - P).sum(-1) < .6 for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (-1, -1), (1, -1), (-1, 1))])
    ring_ = np.where(near, ring_, np.nan)
    with np.errstate(all='ignore'):
        import warnings; warnings.simplefilter('ignore')
        mid = np.nanmedian(ring_, 0)
    hot = np.isfinite(mid) & (k > mid * 1.35 + .004)
    return np.where(hot[..., None], L * (mid / np.maximum(k, 1e-6))[..., None], L)
# Neighbouring texels of the same surface agree with each other.
def smooth(L, rounds=2):
    for step in (1, 2)[:rounds]:
        total, weight = L * 1., np.ones(L.shape[:2] + (1,))
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (-1, -1), (1, -1), (-1, 1)):
            q, p, n = (np.roll(a, (dy * step, dx * step), (0, 1)) for a in (L, P, N))
            near = np.abs(((p - P) * N).sum(-1)) < .03
            w = np.exp(-((p - P) ** 2).sum(-1) / (.35 * step) ** 2) * (np.clip((n * N).sum(-1), 0, 1) ** 16) * near * seen * (.6 if dx and dy else 1)
            a, b = L.max(-1), q.max(-1)
            w = w * np.exp(-((np.log(a + .02) - np.log(b + .02)) / .35) ** 2)
            total += q * w[..., None]; weight += w[..., None]
        L = total / weight
    return L

def lattice(x, y, s):
    h = np.sin(np.floor(x) * 127.1 + np.floor(y) * 311.7 + s * 74.7) * 43758.5453
    return h - np.floor(h)
def noise(x, y, s=0):
    fx, fy = x - np.floor(x), y - np.floor(y)
    u, v = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    a, b, c, d = lattice(x, y, s), lattice(x + 1, y, s), lattice(x, y + 1, s), lattice(x + 1, y + 1, s)
    return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v
def fbm(x, y, s=0, n=4):
    t, a, w = 0, .5, 0
    for i in range(n):
        t = t + a * noise(x, y, s + i * 13); w += a; a *= .5; x, y = x * 2, y * 2
    return t / w
def step(a, b, v):
    t = np.clip((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)

H = PLAN['hall']; R, RISE = H['radius'], H['rise']
def dirt():
    """How much light the grime leaves. Water stains, soot, scuffs: invented."""
    g = np.ones((SIZE, SIZE, 3))
    vault = RISE * (1 - (X / R) ** 2)
    shell = seen & (np.abs(vault - Y) < .35) & (NY < -.2)
    arc = np.sign(X) * np.sqrt(np.clip(RISE - Y, 0, None)) * 3.4     # runs down the slope
    tone = lambda c, k: g.__imul__(1 - (1 - np.array(c)) * np.clip(k, 0, 1)[..., None])
    # Rain found its way in along a few cracks and ran down to the walls.
    for x0, z0, w, k in ((4.6, 7.0, .8, .8), (-6.2, -2.2, 1.1, .7), (-3.4, 11.6, .7, .6), (7.4, 2.4, .9, .8), (1.0, -6.6, .6, .5), (-7.8, 6.4, .7, .7), (6.8, -7.4, 1.0, .7)):
        side, below = np.sign(x0) * X, np.abs(X) - abs(x0)
        run = step(-.25, .5, below) * step(7.5, 1.0, below) * (side > 0)
        wob = (fbm(Z * 1.7, arc * .35, z0) - .5) * 1.1
        streak = step(1.0, .15, np.abs(Z - z0 + wob) / (w * (1 + below.clip(0) * .22))) * (.45 + .55 * step(.35, .75, fbm(Z * 6, arc * .4, 5 + z0)))
        tone((.62, .52, .38), shell * run * streak * k)
        # The brown edge where it dried: crooked, and gone in places.
        ring_ = np.abs(np.hypot(Z - z0 + wob * .4, (np.abs(X) - abs(x0)) * 1.5) + (fbm(Z * 1.3, arc * 1.1, z0 + 3) - .5) * 1.9 - w * .75)
        tone((.66, .54, .40), shell * (side > 0) * step(.16, .02, ring_) * step(.36, .66, fbm(Z * .9, arc * .8, z0 + 9)) * k * .75)
    # Soot above the tubes, dust in the lower curve, damp near the springing.
    for z0 in (-7.3, -3.0, 1.4, 5.8, 10.2):
        d = np.hypot((np.abs(X) - 6.4) * 1.0, np.maximum(np.abs(Z - z0) - .6, 0))
        tone((.74, .71, .67), shell * step(.95, .1, d) * .34)
    tone((.74, .70, .62), shell * step(3.6, 2.1, Y) * (.35 + .65 * fbm(Z * .9, Y * 1.4, 3)))
    tone((.86, .84, .80), shell * step(.42, .72, fbm(arc * .5, Z * .4, 9)) * .8)
    flat, wall = seen & (NY > .6), seen & (np.abs(NY) < .35)
    # Floors: dust along the walls, the aisles rubbed pale, dark by the doors.
    ground = flat & (Y < .06)
    tone((.70, .64, .56), ground * step(9.4, 10.3, np.abs(X)) * .8)
    tone((.74, .68, .62), ground * (Z < 13.2) * step(.45, .75, fbm(X * .7, Z * .7, 21)) * .55)
    g[ground & (Z < 13)] *= (1 + .16 * step(1.0, .3, np.abs(X)) * step(-9.4, -7, Z))[ground & (Z < 13)][..., None]
    for x0, w in ((0, 1.6), (-8.4, 1), (8.4, 1)):
        tone((.66, .60, .54), ground * step(1.6, .2, np.hypot((X - x0) / w, (Z - 13.2) * .9)) * .55)
    tone((.60, .54, .46), ground * (Z > 13.3) * step(2.2, .2, np.hypot(X * .55, Z - 18.8)) * .7)       # mud from the lawn
    # Walls: feet below, hands beside the doors, a tide mark near the ground.
    tone((.62, .56, .48), wall * (np.abs(NY) < .2) * (Y < 3.6) * step(.55, .02, Y) * .75)
    for x0 in (-9.3, -7.5, -1.5, 1.5, 7.5, 9.3):
        tone((.70, .62, .52), wall * step(.55, .05, np.hypot(X - x0, (Y - 1.15) * .6)) * (np.abs(Z - 13.2) < .3) * .8)
    # The painted wall over the stage and the fins hold dust and old leaks.
    over = wall & (np.abs(Z + 9.55) < .16) & (Y > 5.9)
    tone((.70, .62, .48), over * step(.50, .78, fbm(X * 1.4, Y * .28, 31)) * step(5.6, 9.5, Y + 1.2 * fbm(X * 2, X * 0 + 3, 7)) * .9)
    # Rear wall above the battens' dado.
    rear = wall & (np.abs(Z - 13.05) < .08) & (Y > 3.3)
    tone((.72, .68, .60), rear * step(.52, .8, fbm(X * 1.1, Y * .3, 41)) * .8)
    # Stage: thousands of shoes. Paths from both wings to the lectern.
    deck = flat & (np.abs(Y - 1.007) < .03) & (Z < -9.5)
    trod = np.maximum(step(1.5, .3, np.abs(Z + 12.3 - .3 * np.sin(X))), step(1.6, .3, np.hypot(X + 5.6, Z + 11.6)))
    tone((.74, .66, .64), deck * step(.35, .7, fbm(X * 1.6, Z * 1.6, 51)) * (.35 + .5 * trod))
    tone((.60, .52, .50), deck * step(.62, .8, fbm(X * 2.6, Z * 2.6, 57)) * .7)
    # Foyer ceiling, one big stain with a brown edge.
    top = seen & (NY < -.6) & (Z > 13.3) & (Y > 3.3)
    d = np.hypot(X - 7.1, (Z - 15.0) * 1.2) + (fbm(X * 1.5, Z * 1.5, 61) - .5) * 1.6
    tone((.80, .70, .52), top * step(1.5, 1.1, d) * .8); tone((.62, .46, .28), top * step(.14, .02, np.abs(d - 1.35)) * .75)
    return g

# Every free texel takes the colour of its neighbours, ring by ring, so that
# neither filtering nor the blocks of WebP pull black into an edge.
def spread(a, rounds=6):
    a, full = np.where(seen[..., None], a, 0), seen.copy()
    for _ in range(rounds):
        total, n = np.zeros_like(a), np.zeros(full.shape)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (-1, -1), (1, -1), (-1, 1)):
            f = np.roll(full, (dy, dx), (0, 1)); w = f * (1 if dx * dy == 0 else .5)
            total += np.roll(a, (dy, dx), (0, 1)) * w[..., None]; n += w
        new = ~full & (n > 0)
        a[new] = (total / np.maximum(n, 1e-6)[..., None])[new]; full |= new
    # Far from everything: the mean, which costs nothing to store.
    a[~full] = a[seen].mean(0)
    return a
G = dirt()
L = {k: smooth(still(np.nan_to_num(np.load('%s/%s.npy' % (raw, k))))) for k in ('day', 'house', 'key', 'washa', 'washb') if os.path.exists('%s/%s.npy' % (raw, k))}
info = {'size': SIZE}
def put(name, a):
    peak = float(np.percentile(a[seen], 99.6))
    top = max(peak, 1e-4)
    info[name] = {'scale': round(top, 4), 'mean': round(float(a[seen].mean()), 4)}
    path = os.path.join(raw, 'light-%s.png' % name)
    png(path, encode(spread(a / top)))
    for size, q in ((1024, 90), (512, 88)):
        subprocess.run(['cwebp', '-quiet', '-q', str(q), '-m', '6', '-sharp_yuv'] + (['-resize', str(size), str(size)] if size != SIZE else []) + [path, '-o', os.path.join(out, 'light-%s-%d.webp' % (name, size))], check=True)
if 'day' in L: put('day', L['day'] * G)
if 'house' in L: put('house', L['house'] * G)
if 'key' in L and 'washa' in L and 'washb' in L:
    a = np.stack([lum(L[k] * G) for k in ('key', 'washa', 'washb')], -1)
    peaks = [float(np.percentile(a[..., i][seen], 99.6)) for i in range(3)]
    info['stage'] = {'scale': [round(p, 4) for p in peaks]}
    path = os.path.join(raw, 'light-stage.png'); png(path, encode(spread(a / np.array(peaks))))
    for size, q in ((1024, 90), (512, 90)):
        subprocess.run(['cwebp', '-quiet', '-q', str(q), '-m', '6', '-sharp_yuv'] + (['-resize', str(size), str(size)] if size != SIZE else []) + [path, '-o', os.path.join(out, 'light-stage-%d.webp' % size)], check=True)
png(os.path.join(raw, 'dirt.png'), encode(G * .8))
json.dump(info, open(os.path.join(raw, 'light.json'), 'w'), indent=1)
print(json.dumps(info))
