"""Pack finished objects from art/portraits/*.blend for the game.

    blender -b art/portraits/heads.blend --python scripts/portrait-export.py

Every mesh object with a `pack` property is written. Edit a mesh in Blender,
save the file and run this again to ship the change.
Layout: gzip( u32 header length, JSON header, planes ). Each number is stored as
its difference from the previous one, split into low and high byte planes.
"""
import bpy, gzip, importlib.util, json, sys, os
sys.dont_write_bytecode=True
import numpy as np
if 'kit' not in globals():
    s = importlib.util.spec_from_file_location('kit', 'scripts/portrait-kit.py'); k = importlib.util.module_from_spec(s); s.loader.exec_module(k)
OUT = 'public/art/portraits'

def order(p, f):
    """Spatially coherent triangles, then vertices in the order they are first used."""
    if len(f) > 2:
        by = [[] for _ in range(len(p))]
        for i, t in enumerate(f):
            for v in t: by[v].append(i)
        left = np.ones(len(f), bool); out = []; stack = [0]; scan = 0
        while len(out) < len(f):
            t = -1
            while stack:
                t = stack.pop()
                if left[t]: break
                t = -1
            if t < 0:
                while not left[scan]: scan += 1
                t = scan
            left[t] = False; out.append(t)
            for v in f[t]:
                for n in by[v]:
                    if left[n]: stack.append(n)
            stack = stack[-64:]
        f = f[out]
    seen = np.full(len(p), -1); n = 0; idx = np.empty(f.size, int)
    for i, v in enumerate(f.ravel()):
        if seen[v] < 0: seen[v] = n; n += 1
        idx[i] = seen[v]
    back = np.empty(n, int); used = seen >= 0; back[seen[used]] = np.nonzero(used)[0]
    return back, idx.reshape(-1, 3)
def zig(d): d = d.astype(np.int64); return ((d << 1) ^ (d >> 63)) & 0xffff
def planes(values, bits):
    """values: n by c integers. Differences run down each column."""
    out = b''
    for c in np.asarray(values, np.int64).reshape(len(values), -1).T:
        d = np.diff(c, prepend=0)
        if bits == 8: out += (d & 0xff).astype(np.uint8).tobytes()
        else: z = zig(((d + 32768) % 65536) - 32768); out += (z & 0xff).astype(np.uint8).tobytes() + (z >> 8).astype(np.uint8).tobytes()
    return out
def octa(n):
    n = n / np.maximum(np.abs(n).sum(1, keepdims=True), 1e-9); q = n[:, :2].copy(); low = n[:, 2] < 0
    q[low] = (1 - np.abs(n[low][:, 1::-1])) * np.where(n[low][:, :2] >= 0, 1, -1); return np.clip(np.round(q * 127), -127, 127)

def pack(ob):
    p, f = k.coords(ob), k.triangles(ob); back, idx = order(p, f); at = lambda name, d=0.: k.read(ob, name, d)[back]
    p = p[back]; names = ob.data.attributes; lo, hi = p.min(0), p.max(0); span = np.maximum(hi - lo, 1e-6)
    head = dict(part=ob['part'], kind=ob['kind'], joint=ob['joint'], n=len(p), m=idx.size, lo=[round(float(x), 6) for x in lo], span=[round(float(x), 6) for x in span], has=[])
    body = planes(np.round((p - lo) / span * 65535), 16)
    n = np.stack([at('nx'), at('ny'), at('nz')], 1) if 'nx' in names else k.normals(ob)[back]
    body += planes(octa(n), 8)
    if 'r' in names: head['has'].append('rgb'); body += planes(np.round(np.stack([at(c) for c in 'rgb'], 1)), 8)
    if 'u' in names:
        uv = np.stack([at('u'), at('v')], 1); a, b = uv.min(0), np.maximum(np.ptp(uv, axis=0), 1e-6); head['has'].append('uv'); head['uv'] = [round(float(x), 5) for x in (*a, *b)]
        body += planes(np.round((uv - a) / b * 65535), 16)
    if 'seam' in names: head['has'].append('seam'); body += planes(np.round(np.clip(at('seam'), -300, 300) * 100), 16)
    for name in ('weight', 'shade', 'arm'):
        if name in names: head['has'].append(name); body += planes(np.round(np.clip(at(name), 0, 1) * 255), 8)
    # Indices count down from the newest vertex, which is nearly always close.
    top, code = 0, []
    for v in idx.ravel():
        code.append(top - v)
        if v == top: top += 1
    code = np.array(code); body += (code & 0xff).astype(np.uint8).tobytes() + (code >> 8).astype(np.uint8).tobytes()
    if 'extra' in ob: head['extra'] = json.loads(ob['extra'])
    return head, body

def export():
    os.makedirs(OUT, exist_ok=True); packs = {}
    for ob in sorted(bpy.data.objects, key=lambda o: o.name):
        if ob.type == 'MESH' and 'pack' in ob: packs.setdefault(ob['pack'], []).append(ob)
    for name, obs in packs.items():
        heads, bodies = zip(*map(pack, obs)); h = json.dumps(list(heads), separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4)
        data = gzip.compress(np.uint32(len(h)).tobytes() + h + b''.join(bodies), 9, mtime=0)
        open(f'{OUT}/{name}.bin', 'wb').write(data)
        print(f'PACK {name}: {len(data) / 1024:.1f} KB, {sum(x["m"] // 3 for x in heads)} triangles in {len(heads)} parts')
    listing()
def listing():
    """Tell the game which packs exist. Anybody else keeps the generated look without a request."""
    names = sorted((f[:-4] for f in os.listdir(OUT) if f.endswith('.bin')), key=lambda n: (n.rstrip('0123456789'), int('0' + ''.join(c for c in n if c.isdigit()))))
    open('src/portrait-packs.js', 'w').write('// Written by scripts/portrait-export.py from the files in public/art/portraits.\nexport const portraitPacks=[' + ','.join(f"'{n}'" for n in names) + ']\n')
if __name__ == '__main__': export()
