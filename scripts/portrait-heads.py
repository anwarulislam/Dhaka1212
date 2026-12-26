"""Sculpt, paint and reduce the heads.  blender -b --python scripts/portrait-heads.py -- ids"""
import importlib.util, os, sys
sys.dont_write_bytecode=True
import numpy as np
from math import cos, sin, pi
sys.path.insert(0, 'scripts')
def load(name):
    s = importlib.util.spec_from_file_location(name.replace('-', '_'), f'scripts/portrait-{name}.py'); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
k, cast = load('kit'), load('cast')
from mathutils import Vector
smooth, blob, bump, mix, unit = k.smooth, k.blob, k.bump, k.mix, k.unit

def template(form):
    raw = open(f'tmp/portrait/build/template{form}.bin', 'rb').read(); n, m = np.frombuffer(raw, np.uint32, 2)
    v = np.frombuffer(raw, np.int16, n * 4, 8).reshape(-1, 4)[:, :3] / 100.
    return v.astype(float), np.frombuffer(raw, np.uint16, m, 8 + n * 8).reshape(-1, 3).astype(int)

def lip_line(a, form):
    """Vermilion border above and below the seam, as height against distance from the middle."""
    w = 25.2 if form == cast.WOMAN else 26.4
    t = np.clip(a / w, 0, 1)
    up = 6.9 * (1 - t ** 2.1) ** .85 + 1.25 * bump(a - 5.4, 3.6) - .75 * bump(a, 2.6)
    low = -9.6 * (1 - t ** 2.7) ** .8
    if form != cast.WOMAN: up, low = up * .84, low * .93
    return up, low, w

def sculpt(who, v, f):
    """Move the template towards one person. Every control has a soft, local footprint."""
    F = cast.FRAME[who['form']]; g = lambda n: who[n]
    x, y, z = v.T.copy(); a, s = abs(x), np.sign(x)
    lip, tip, ala, chin, ex, ey = F['lip'], F['tip'], F['ala'], F['chin'], F['eye_x'], F['eye_y']
    woman = who['form'] == cast.WOMAN
    # Skin directions of the smooth template, for fullness rather than scaling.
    tmp = k.make('n', v, f); nx, ny, nz = k.normals(tmp).T
    front = smooth(-12, 12, z); d = y - lip
    out = np.zeros_like(v)
    def push(amount, mask):
        out[:, 0] += amount * mask * nx; out[:, 1] += amount * mask * ny; out[:, 2] += amount * mask * nz
    # Cheeks, cheekbones, temples.
    buccal = blob(a - 43, y - mix(ala, lip, .45), 19, 21) * smooth(-34, -4, z)
    push(g('cheek') + (0. if woman else -.3), buccal)
    push(g('malar'), blob(a - 46, y + 23, 18, 11) * smooth(-22, 2, z))
    push(g('temple'), blob(a - 62, y - 16, 16, 24) * smooth(-40, -6, z))
    # Jaw: overall width first, then the angle below the ear on its own.
    lower = smooth(-26, lip - 6, y) * smooth(18, 46, a) * smooth(-126, chin - 2, y) * smooth(-95, -62, z)
    out[:, 0] += s * g('jaw') * lower
    push(g('gonial'), blob(a - 54, y - (lip + 1), 14, 17) * smooth(-68, -34, z) * smooth(0, -18, z))
    below = smooth(lip - 7, chin - 2, y) * smooth(-46, 4, z)
    out[:, 1] -= g('chin_len') * below
    point = blob(a, y - chin - 4, 19, 14) * smooth(-14, 14, z)
    out[:, 2] += g('chin_out') * point
    out[:, 0] += s * g('chin_w') * blob(a - 19, y - chin - 2, 13, 13) * smooth(-16, 8, z)
    # Nose. Bengali noses here run from narrow and high to soft and broad.
    ridge = blob(a, y + 13, 7.5, 17) * smooth(16, 26, z)
    out[:, 2] += g('bridge') * ridge
    out[:, 0] += s * g('bridge_w') * blob(a - 8, y + 16, 6, 15) * smooth(12, 24, z)
    ball = blob(a, y - tip, 11, 9) * smooth(24, 36, z)
    push(g('tip'), ball); out[:, 1] += g('tip_y') * ball
    wing = blob(a - 14, y - ala, 8.5, 8.5) * smooth(9, 20, z)
    out[:, 0] += s * g('nostril') * wing; out[:, 2] += .22 * g('nostril') * wing
    # Brow ridge and the plane above the outer eye.
    push(g('ridge'), blob(a - 24, y - 13, 20, 7) * front)
    push(g('brow_out'), blob(a - 42, y - 12, 11, 8) * front)
    # Lips. Meet at the seam, fill out the red, then place the corners.
    up, low, w = lip_line(a, who['form']); mouthz = smooth(6, 17, z)
    band = smooth(w + 7, w - 6, a) * mouthz
    part = (1.75 if woman else 1.6) + .2 * bump(a - 8, 7)
    out[:, 1] += part * np.tanh(-d * .67) * band * smooth(17, 4, abs(d))
    red_up = smooth(-.8, 1.2, d) * smooth(up + 2.6, up - 1.8, d) * smooth(w + 1, w - 7, a) * mouthz
    red_low = smooth(.8, -1.2, d) * smooth(low - 3., low + 2., d) * smooth(w, w - 8, a) * mouthz
    push(g('lip_up'), red_up); push(g('lip_low'), red_low)
    out[:, 1] += .55 * g('lip_up') * blob(a, d - up, 22, 3) * mouthz - .5 * g('lip_low') * blob(a, d - low, 20, 3.4) * mouthz
    corner = blob(a - w, d, 9, 9) * smooth(-4, 12, z)
    # A closed smile: corners rise and tuck back, the cheek gathers above them.
    out[:, 0] += s * (g('mouth') + .55 * g('smile')) * corner
    out[:, 1] += (g('smile') * 1.25 + s * .16 * g('skew')) * corner
    out[:, 2] -= .5 * g('smile') * corner
    push(.55 * g('smile'), blob(a - 37, y + 33, 14, 11) * front)
    # Eyes. Open the lids around the globe and tilt the outer corner.
    dx, dy = a - ex, y - ey
    lid = np.exp(-((dx / 13) ** 2 + (dy / 9) ** 2)) * smooth(2, 9, z)
    upper, under = smooth(-1.5, 3, dy), smooth(1.5, -3, dy)
    arch = 1 - .55 * np.clip((dx - 1.5) / 13, -1, 1) ** 2
    out[:, 1] += lid * arch * (g('eye_open') * upper - .34 * g('eye_open') * under)
    out[:, 1] += g('tilt') * np.clip(dx / 12, -1.1, 1.1) * np.exp(-((dx / 17) ** 2 + (dy / 10) ** 2)) * smooth(0, 8, z)
    # A fuller upper lid makes the fold read, more of it with age.
    push(.55 + g('hood'), np.exp(-(((dx - 3) / 14) ** 2 + ((dy - 8.5) / 3.6) ** 2)) * front)
    age = g('age')
    out[:, 1] -= 1.7 * age * blob(a - 45, y - lip - 4, 18, 20) * smooth(-44, -6, z)
    push(-1.15 * age, blob(a - ex + 2, y + 15.5, 15, 3.4) * front)
    push((g('bag') + .5 * age), blob(a - ex, y + 10.8, 12, 3.2) * front)
    fold = a - 17.5 - .36 * (ala + 3 - y)
    crease = np.exp(-(fold / 2.7) ** 2) * smooth(ala + 9, ala - 3, y) * smooth(lip - 15, lip + 4, y) * smooth(2, 13, z)
    push(-(.35 + 1.0 * age), crease)
    push(.35 + 1.05 * age, np.exp(-((fold - 6.5) / 5) ** 2) * smooth(ala + 10, ala - 4, y) * smooth(lip - 16, lip + 6, y) * smooth(0, 12, z))
    push(-1.6 * age, blob(a - 50, y - (lip - 8), 11, 17) * smooth(-40, -10, z))
    q = v + out
    # Skin never sinks into the eye, whatever the controls ask for.
    c = np.stack([s * ex, np.full_like(s, ey), np.zeros_like(s)], 1); r = q - c; dist = np.linalg.norm(r, axis=1)
    near = (dist < F['globe'] + 1.15) & (v[:, 2] > 5.5) & (dist > 6)
    q[near] = c[near] + r[near] / dist[near, None] * (F['globe'] + 1.15)
    # The two halves of a face never match exactly.
    q[:, 1] += .22 * g('skew') * s * blob(a - 38, y + 20, 24, 40) * front
    import bpy; bpy.data.objects.remove(tmp)
    return q

def hexrgb(c): return np.array([(c >> 16) & 255, (c >> 8) & 255, c & 255], float)
def noise(p, seed, scale):
    """Smooth value noise on three planes, enough to break up flat skin."""
    r = np.random.default_rng(seed); t = r.random((32, 32, 32)); q = p / scale + 500.; i = np.floor(q).astype(int); f = q - i; f = f * f * (3 - 2 * f)
    o = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                w = (f[:, 0] if dx else 1 - f[:, 0]) * (f[:, 1] if dy else 1 - f[:, 1]) * (f[:, 2] if dz else 1 - f[:, 2])
                o = o + w * t[(i[:, 0] + dx) % 32, (i[:, 1] + dy) % 32, (i[:, 2] + dz) % 32]
    return o * 2 - 1

def beard_mask(a, y, z, d, form):
    F = cast.FRAME[form]; jawline = F['lip'] - 13 + np.maximum(0, a - 14) * 1.02 + np.maximum(a - 50, 0) * 1.35
    cheek = smooth(9, -12, y - jawline) * smooth(-74, -38, z)
    chin = smooth(F['lip'] - 13, F['lip'] - 24, y) * smooth(-34, -2, z)
    lipup = smooth(31, 20, a) * smooth(17.5, 10.5, d + a * .1) * smooth(3.5, 7.5, d) * smooth(12, 20, z)
    soul = blob(a, d + 15, 7, 5)
    return np.clip(np.maximum.reduce([cheek, chin, lipup, soul]), 0, 1) * smooth(-128, -114, y)

def paint(who, v0, v, n, light, hairline, seed):
    """Skin in display colour: pigment, blood, natural lips, stubble and baked shade."""
    F = cast.FRAME[who['form']]; x, y, z = v.T; a = abs(x); woman = who['form'] == cast.WOMAN
    x0, y0, z0 = v0.T; a0 = abs(x0); d = y0 - F['lip']; ex, ey = F['eye_x'], F['eye_y']; front = smooth(-10, 12, z0)
    tone = hexrgb(who['tone']); c = np.tile(tone, (len(v), 1))
    def tint(rgb, w): nonlocal c; c *= 1 + (np.array(rgb) - 1) * np.asarray(w)[:, None]
    p = np.stack([x, y, z], 1)
    tint((1.045, 1.03, 1.0), noise(p, seed, 17)); tint((1.03, .985, .97), noise(p, seed + 1, 6.5))
    # Warmth where blood sits close to the surface.
    tint((1.05, .94, .92), blob(a0 - 41, y0 + 29, 17, 15) * front)
    tint((1.06, .92, .89), blob(a0, y0 - F['tip'], 12, 12) * front + .7 * blob(a0 - 14, y0 - F['ala'], 7, 7) * front)
    tint((1.05, .90, .86), smooth(62, 76, a0) * smooth(30, 10, abs(y0 + 22)))
    # More pigment around the eyes, a little under the nose and along the jaw.
    socket = blob(a0 - ex + 1, y0 - 3, 17, 11) * front
    tint((.88, .82, .82), socket * .75); tint((.90, .85, .86), blob(a0 - ex + 3, y0 + 9.5, 12, 4.5) * front * (.5 + who['age']))
    tint((.94, .92, .92), blob(a0, d - 16, 14, 6) * front); tint((.94, .92, .91), smooth(F['lip'] - 6, F['chin'], y0) * front * .6)
    tint((1.05, 1.05, 1.03), blob(a0, y0 + 16, 6, 18) * front + blob(a0, y0 - 42, 32, 17) * front * .6)
    t = np.clip((a0 - 9.8) / 42.5, 0, 1); by = (12.4 if woman else 10.6) + who['brow_y'] * 2 + (6. if woman else 4.2) * np.sin(pi * np.minimum(t * .84 + .02, 1)) - 6.4 * t ** 3
    tint((.60, .54, .52), np.exp(-((y0 - by) / (2.9 if woman else 3.7) / max(.5, who['brow'])) ** 2) * smooth(7, 15, a0) * smooth(54, 44, a0) * front * .8)
    # Lips are the wearer's own colour, darker above and at the edge.
    up, low, w = lip_line(a0, who['form'])
    body = smooth(up + .55, up - .75, d) * smooth(low - .6, low + .9, d) * smooth(w + .3, w - 2.6, a0) * smooth(4, 12, z0)
    red = tone * np.array(who['lips']); above = smooth(-.8, .8, d)
    edge = np.clip(1 - np.minimum(up - d, d - low) / 2.2, 0, 1)
    lipc = red[None] * (1.06 - .15 * above - .09 * edge * (1 - above * .5))[:, None] * (1 + .04 * noise(p, seed + 5, 2.4))[:, None]
    c = c * (1 - body)[:, None] + lipc * body[:, None]
    tint((.42, .36, .36), np.exp(-(d / .85) ** 2) * smooth(w + 1.2, w - 2.5, a0) * smooth(4, 12, z0) * .82)
    tint((.72, .66, .66), blob(a0 - w - .4, d, 2.1, 1.9) * smooth(0, 8, z0) * .7)
    # Nostrils and the crease beside the wing.
    tint((.42, .34, .33), blob(a0 - 7.6, y0 - (F['ala'] - 2.4), 4.2, 2.5) * smooth(.1, -.55, n[:, 1]) * smooth(12, 22, z0))
    tint((.80, .73, .72), np.exp(-((a0 - 19.6) / 2.) ** 2) * bump(y0 - F['ala'], 6) * smooth(6, 14, z0))
    # Lid margin, and kajal for those who wear it.
    dx, dy = a0 - ex, y0 - ey; rim = np.linalg.norm(np.stack([dx, dy, z0], 1), axis=1)
    margin = smooth(F['globe'] + 1.9, F['globe'] + .5, rim) * smooth(5, 9, z0) * smooth(16, 12, abs(dx))
    aperture = smooth(8.6, 4.4, abs(dy) + .018 * dx ** 2) * smooth(15.5, 12.5, abs(dx)) * smooth(4, 9, z0)
    tint((.62, .52, .50), margin * aperture)
    if who['kajal']: tint((.22, .19, .19), margin * aperture * who['kajal'] * (.75 + .25 * (dy < 0)))
    age = who['age']
    lines = np.exp(-((y0 - 27 - .05 * a0) / 2.4) ** 2) + np.exp(-((y0 - 36 - .03 * a0) / 2.4) ** 2)
    tint((.80, .74, .72), np.clip(lines, 0, 1) * smooth(40, 20, a0) * front * age * .22)
    fold = a0 - 17.5 - .36 * (F['ala'] + 3 - y0)
    tint((.80, .73, .71), np.exp(-(fold / 1.9) ** 2) * smooth(F['ala'] + 6, F['ala'] - 4, y0) * smooth(F['lip'] - 13, F['lip'] + 2, y0) * smooth(4, 13, z0) * (.22 + .75 * age))
    if who['scar']:
        # A healed cut across one cheek, paler than the skin round it.
        t = (x0 + 45) / 13; line = np.exp(-((y0 + 20.5 - 9.2 * t * .72) / .95) ** 2) * smooth(1.2, .95, abs(t)) * front; tint((1.24, 1.17, 1.15), line); tint((.84, .74, .70), np.exp(-((y0 + 22.4 - 9.2 * t * .72) / 1.0) ** 2) * smooth(1.2, .95, abs(t)) * front * .8)
    if who['beard']:
        m = beard_mask(a0, y0, z0, d, who['form']) * who['beard']
        grey = np.array([124, 117, 110]) * who['grey'] + np.array([34, 28, 25]) * (1 - who['grey'])
        m = m * (1 + .18 * noise(p, seed + 9, 3.1)); m = np.clip(m, 0, .93)[:, None]
        c = c * (1 - m) + (c * .2 + grey * .8) * m
    # Scalp takes the colour of the roots above it.
    if hairline is not None: c = c * (1 - .86 * hairline[:, None]) + np.array([24, 19, 17]) * .86 * hairline[:, None]
    # Shade falls warm in skin because light scatters through it.
    s = np.clip(light, 0, 1)[:, None]; c *= s ** np.array([.80, 1.0, 1.08])
    return np.clip(c, 0, 255)

def place(v, form):
    F = cast.FRAME[form]; sx, sy, sz = F['scale']; y0, z0 = F['eye']
    return np.stack([-v[:, 0] * sx * .001, y0 + v[:, 1] * sy * .001, z0 - v[:, 2] * sz * .001], 1)
def unplace(p, form):
    F = cast.FRAME[form]; sx, sy, sz = F['scale']; y0, z0 = F['eye']
    return np.stack([-p[:, 0] / (sx * .001), (p[:, 1] - y0) / (sy * .001), -(p[:, 2] - z0) / (sz * .001)], 1)

def eyeball(form, s):
    F = cast.FRAME[form]; r = F['globe']; vs, fs = [], []
    for j in range(13):
        for i in range(24):
            t, u = pi * j / 12, 2 * pi * i / 24; vs.append((s * F['eye_x'] + r * sin(t) * cos(u), F['eye_y'] + r * cos(t), r * sin(t) * sin(u)))
    for j in range(12):
        for i in range(24): a, b = j * 24 + i, j * 24 + (i + 1) % 24; fs += [(a, b, b + 24), (a, b + 24, a + 24)]
    return place(np.array(vs), form), np.array(fs)

def rim_loop(p, f):
    """The open edge at the bottom of the neck, in order."""
    e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); key = e.min(1) * len(p) + e.max(1); _, back, n = np.unique(key, return_inverse=True, return_counts=True)
    step = {int(a): int(b) for a, b in e[n[back] == 1]}; best = []
    left = set(step)
    while left:
        i = start = next(iter(left)); loop = []
        while i in left: left.discard(i); loop.append(i); i = step[i]
        if len(loop) > len(best): best = loop
    return np.array(best)
BUST = cast.BUST
# An open shirt shows more of the chest than any other collar.
CHEST = [(1.32, .199, .128, -.005), (1.27, .1945, .1355, -.008), (1.22, .188, .1335, -.008), (1.19, .184, .131, -.008)]
def add_bust(p, f, form, open_=False):
    """Continue the neck into collarbones and shoulders, so no seam shows above any collar."""
    loop = rim_loop(p, f); L = p[loop]; prof = np.array(BUST[form] + (CHEST if open_ else [])); steps = 27 if open_ else 16; w = {cast.WOMAN: .912, cast.MAN: 1., cast.LARGE: 1.13}[form]
    c0 = np.array([0, L[:, 1].mean(), (L[:, 2].max() + L[:, 2].min()) / 2]); ang = np.arctan2(L[:, 0], -(L[:, 2] - c0[2])); r0 = np.hypot(L[:, 0], L[:, 2] - c0[2]); rows = []; s, c = np.sin(ang), np.cos(ang)
    for i in range(1, steps + 1):
        t = i / 16; y = 1.474 - .129 * t if t <= 1 else 1.345 - .15 * (t - 1) / .6875; t = min(t, 1); rx, rz, cz = (np.interp(-y, -prof[:, 0], prof[:, j]) for j in (1, 2, 3)); ease = smooth(0, .3, t)
        # A squarer outline over the shoulders than round the neck.
        q = mix(1., .82, smooth(.3, .8, t)); ux, uz = np.sign(s) * abs(s) ** q * rx, np.sign(c) * abs(c) ** q * rz
        x = mix(r0 * s, ux, ease); z = mix(L[:, 2], cz - uz, ease); yy = mix(L[:, 1], y, smooth(0, .45, t)) + .012 * smooth(.25, .6, t) * abs(s) ** 2 * smooth(1.1, .5, t)
        a = abs(x)
        # Two cords meet at the notch above the breastbone, and the collarbones run out from it.
        cord = np.exp(-((a - (.012 + .24 * np.clip(yy - 1.424, 0, 1))) / .0085) ** 2) * smooth(1.42, 1.436, yy) * smooth(1.50, 1.47, yy) * (c > 0)
        notch = np.exp(-((x / .012) ** 2 + ((yy - 1.421) / .011) ** 2)) * (c > 0)
        bone = np.exp(-((yy - (1.4125 + .13 * a)) / .0068) ** 2) * smooth(.012, .026, a) * smooth(.155 * w, .11 * w, a) * smooth(-.1, .35, c)
        hollow = np.exp(-((yy - (1.434 + .10 * a)) / .010) ** 2) * smooth(.028, .05, a) * smooth(.12 * w, .08 * w, a) * smooth(0, .4, c)
        out = .0034 * cord - .0055 * notch + .0042 * bone - .0046 * hollow; rows.append(np.stack([x + s * out * .5, yy + .3 * out, z - c * out], 1))
    n = len(loop); base = len(p); P = np.concatenate([p] + rows); ids = [loop] + [base + i * n + np.arange(n) for i in range(steps)]; F = []
    for a, b in zip(ids, ids[1:]): a2, b2 = np.roll(a, -1), np.roll(b, -1); F += [np.stack([a, b, a2], 1), np.stack([a2, b, b2], 1)]
    F = np.concatenate(F); t = P[F[:, 0]], P[F[:, 1]], P[F[:, 2]]; out = np.cross(t[1] - t[0], t[2] - t[0])
    if np.einsum('ij,ij->i', out, np.stack([P[F[:, 0]][:, 0], np.zeros(len(F)), P[F[:, 0]][:, 2] + .01], 1)).sum() < 0: F = F[:, ::-1]
    return P, np.concatenate([f, F]), base

def build_head(id, budget=7800):
    who = cast.CAST[id]; form = who['form']; F = cast.FRAME[form]
    v0, f = template(form); v = sculpt(who, v0, f)
    level = (-112 if form == cast.WOMAN else -122)
    p = place(v, form); ob = k.make(f'head{id}', p, f)
    for name, arr in (('x0', v0[:, 0]), ('y0', v0[:, 1]), ('z0', v0[:, 2])): k.attribute(ob, name, arr)
    # Trim the ragged neck to one tilted plane.
    import bmesh, bpy
    bm = bmesh.new(); bm.from_mesh(ob.data)
    F_ = F['scale']; no = Vector((0, 1 / F_[1], -.10 / F_[2])); co = Vector((0, F['eye'][0] + level * F_[1] * .001, F['eye'][1]))
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no, clear_inner=True)
    bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.to_mesh(ob.data); bm.free()
    p, f = k.coords(ob), k.triangles(ob); raw = np.stack([k.read(ob, a) for a in ('x0', 'y0', 'z0')], 1); bpy.data.objects.remove(ob)
    p, f, base = add_bust(p, f, form, id == 2); raw = np.concatenate([raw, unplace(p[base:], form)])
    # Ease the join between the sculpted neck and its continuation.
    near = np.exp(-((p[:, 1] - (F['eye'][0] + level * F_[1] * .001)) / .012) ** 2); p = k.relax(p, f, 6, .5, 1 - near)
    ob = k.make(f'head{id}', p, f)
    for name, arr in zip(('x0', 'y0', 'z0'), raw.T): k.attribute(ob, name, arr)
    hi_p, hi_f = k.coords(ob), k.triangles(ob); hi_n = k.normals(ob); a0, y0, z0 = abs(raw[:, 0]), raw[:, 1], raw[:, 2]; d = y0 - F['lip']
    # Triangles go where people look: lids, lips, nostrils, ears and profile.
    eye = np.exp(-(((a0 - F['eye_x']) / 17) ** 2 + ((y0 - F['eye_y']) / 10) ** 2)) * smooth(-2, 6, z0)
    mouth = np.exp(-((a0 / 27) ** 2 + ((d + 1) / 13) ** 2) ** 2) * smooth(-2, 8, z0)
    nose = blob(a0, y0 - F['ala'] - 4, 19, 17) * smooth(6, 16, z0); ear = smooth(62, 70, a0) * smooth(44, 26, abs(y0 + 21)) * .5 * (y0 > level)
    face = smooth(-46, -8, z0) * smooth(68, 46, y0) * .34; neck = .16 * smooth(level + 40, level + 5, y0) * smooth(1.35, 1.40, p[:, 1])
    keep = np.clip(np.maximum.reduce([eye, mouth, .8 * nose, ear, face, neck]), 0, 1)
    k.reduce(ob, budget, keep, 6.)
    q = k.coords(ob); tri = k.triangles(ob); n = k.carry(hi_p, hi_f, hi_n, q)
    for i, axis in enumerate('xyz'): k.attribute(ob, 'n' + axis, n[:, i])
    return dict(id=id, who=who, form=form, ob=ob, p=q, f=tri, n=n, hi=(hi_p, hi_f, hi_n), level=level)
def split_neck(h):
    """The neck belongs with the clothes: a helmet or the first-person view hides the head, never the throat."""
    ob = h['ob']; p, f = k.coords(ob), k.triangles(ob); F = cast.FRAME[h['form']]; q = p[f].mean(1)
    up = (q[:, 1] - F['eye'][0]) / (F['scale'][1] * .001) - .10 * (q[:, 2] - F['eye'][1]) / (F['scale'][2] * .001) > h['level'] + 14
    # No collar in the wardrobe opens wider than this.
    show = (q[:, 1] > 1.384) & (abs(q[:, 0]) < (.092 if h['form'] == cast.WOMAN else .098 if h['form'] == cast.MAN else .112))
    if h['id'] == 2: show |= (abs(np.arctan2(q[:, 0], -(q[:, 2] + .004))) < .50 * smooth(1.235, 1.43, q[:, 1]) + .14) & (q[:, 1] > 1.21)
    parts = []
    for name, pick in (('skin', up), ('neck', ~up & show)):
        used = np.unique(f[pick]); where = np.full(len(p), -1); where[used] = np.arange(len(used)); o = k.make(f"{h['id']:02d} {name}", p[used], where[f[pick]])
        for a in ('nx', 'ny', 'nz', 'r', 'g', 'b', 'seam'): k.attribute(o, a, k.read(ob, a)[used])
        o['part'] = name; o['kind'] = 'skin'; o['joint'] = 'face'; o['pack'] = f"face-{h['id']}"; parts.append(o)
    import bpy; bpy.data.objects.remove(ob); return parts

def finish_skin(h, blockers=()):
    ob, who, form = h['ob'], h['who'], h['form']; q, n = h['p'], h['n']
    v = unplace(q, form); v0 = np.stack([k.read(ob, 'x0'), k.read(ob, 'y0'), k.read(ob, 'z0')], 1)
    trees = [k.tree(*h['hi'][:2])] + [k.tree(*eyeball(form, s)) for s in (-1, 1)] + list(blockers)
    fine = k.occlusion(q, n, trees, .009); wide = k.occlusion(q, n, trees, .036)
    light = k.relax(np.clip(fine ** .55 * wide ** .75, .16, 1), h['f'], 1, .35)
    c = paint(who, v0, v, n, light, h.get('hairline'), h['id'] * 71 + 5)
    for i, ch in enumerate('rgb'): k.attribute(ob, ch, c[:, i])
    k.attribute(ob, 'seam', v0[:, 1] - cast.FRAME[form]['lip'])
    ob['kind'] = 'skin'; ob['joint'] = 'face'
    return c
