# Turns the shapes of hall.py into Blender meshes.
# blender -b -P art/du/build.py -- <file.blend> [folder with atlas.png]
import bpy, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.dont_write_bytecode = True
import hall, kit
from kit import PLAN

SIZE = 1024                                   # side of the light sheet
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = os.path.abspath(args[0]) if args else os.path.join(HERE, 'hall.blend')
RAW = os.path.abspath(args[1]) if len(args) > 1 else os.path.join(HERE, '../../tmp/living-dhaka/hall-art/raw')
# These carry light in the sheet. The rest is lit by the sun or by probes.
BAKED = ('hall', 'foyer', 'stage', 'detail', 'curtain_l', 'curtain_r', 'screen')
OPEN = .19                                    # how narrow a curtain half hangs when open

def clean():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def materials():
    """One for each lamp group, so a light layer can switch them."""
    img = bpy.data.images.load(os.path.join(RAW, 'atlas.png'))
    img.pack()
    out = []
    for i in range(16):
        m = bpy.data.materials.new('lamp%02d' % i)
        m.use_nodes = True
        t = m.node_tree; t.nodes.clear()
        N = lambda k, **p: _node(t, k, **p)
        tex, col, mul = N('ShaderNodeTexImage'), N('ShaderNodeVertexColor'), N('ShaderNodeMix')
        uv = N('ShaderNodeUVMap'); uv.uv_map = 'paint'
        tex.image, col.layer_name = img, 'Tint'
        mul.data_type, mul.blend_type = 'RGBA', 'MULTIPLY'
        mul.inputs[0].default_value = 1
        dif, emi, add, out_ = N('ShaderNodeBsdfDiffuse'), N('ShaderNodeEmission'), N('ShaderNodeAddShader'), N('ShaderNodeOutputMaterial')
        L = t.links.new
        L(uv.outputs[0], tex.inputs[0])
        a, b = [s for s in mul.inputs if s.type == 'RGBA'][:2]
        res = [s for s in mul.outputs if s.type == 'RGBA'][0]
        L(tex.outputs[0], a); L(col.outputs[0], b); L(res, dif.inputs[0]); L(res, emi.inputs[0])
        emi.inputs[1].default_value = 0; emi.name = 'Glow'
        L(dif.outputs[0], add.inputs[0]); L(emi.outputs[0], add.inputs[1]); L(add.outputs[0], out_.inputs[0])
        m.use_backface_culling = False
        out.append(m)
    return out

def _node(t, k, **p):
    n = t.nodes.new(k)
    for a, b in p.items(): setattr(n, a, b)
    return n

def mesh(n, at, charts, mats):
    """Hall frame to Blender: x stays, height is z, the stage lies at +y."""
    v = np.array(n.v, np.float32)
    co = np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1)
    me = bpy.data.meshes.new(n.name)
    loops = np.concatenate([np.array(f, np.int32) for f in n.f])
    counts = np.array([len(f) for f in n.f], np.int32)
    starts = np.concatenate([[0], np.cumsum(counts)[:-1]]).astype(np.int32)
    me.vertices.add(len(co)); me.vertices.foreach_set('co', co.ravel())
    me.loops.add(len(loops)); me.loops.foreach_set('vertex_index', loops)
    me.polygons.add(len(counts)); me.polygons.foreach_set('loop_start', starts)
    fx = np.array(n.fx, np.float32)
    for m in mats: me.materials.append(m)
    first = np.array([f[0] for f in n.f], np.int32)
    me.polygons.foreach_set('material_index', (fx[first] % 16).astype(np.int32))
    paint = me.uv_layers.new(name='paint')
    paint.uv.foreach_set('vector', np.array(n.uv, np.float32)[loops].ravel())
    if at is not None:
        light, wide = me.uv_layers.new(name='light'), me.uv_layers.new(name='bake')
        lm = np.array([(c, s, t) for c, s, t in n.lm], np.float32)
        c = lm[:, 0].astype(int)
        corner, size = np.array([at[i] for i in c], np.float32), np.array([charts[i] for i in c], np.float32)
        st = np.clip(lm[:, 1:], 0, 1)
        # The game reads from the middle of the first texel to the middle of
        # the last. Baking covers all of them. So no piece ever sees another.
        run = corner + .5 + st * (size - 1)
        full = corner + st * size
        light.uv.foreach_set('vector', (run / SIZE)[loops].ravel())
        wide.uv.foreach_set('vector', (full / SIZE)[loops].ravel())
    tint = me.color_attributes.new('Tint', 'FLOAT_COLOR', 'POINT')
    tint.data.foreach_set('color', np.concatenate([np.array(n.col, np.float32), np.ones((len(v), 1), np.float32)], 1).ravel())
    a = me.attributes.new('_fx', 'FLOAT', 'POINT')
    a.data.foreach_set('value', fx)
    me.update(calc_edges=True)
    if me.validate(verbose=False): print('Cleaned', n.name)
    ob = bpy.data.objects.new(n.name, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob

# Light felt by everything that is not part of the building: chairs, blades.
# Six little faces at every seat and every fan.
SIDES = ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1))
def probes(corner, cols=24, rows=17, px=2):
    P = [(x, .78, z) for _, x, z in PLAN['seats']]
    P += [(f['x'], f['y'] - .12, f['z']) for f in PLAN['fans']] + [(-7.2, 1.4, -8.7), (7.2, 1.4, -8.7)]
    P += [(0, 3, 0)] * (cols * rows - len(P))
    v, f, uv = [], [], []
    for i, p in enumerate(P):
        p = np.array(p)
        for k, n in enumerate(SIDES):
            n = np.array(n, float)
            up = np.array((0, 1., 0)) if abs(n[1]) < .5 else np.array((0, 0, -1.))
            X = np.cross(up, n); Y = np.cross(n, X); c = p + n * .05; r = .04
            x0, y0 = corner[0] + (k * cols + i % cols) * px, corner[1] + (i // cols) * px
            b = len(v)
            for s, t in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                q = c + X * r * s + Y * r * t
                v.append((q[0], -q[2], q[1])); uv.append(((x0 + (s + 1) / 2 * px) / SIZE, (y0 + (t + 1) / 2 * px) / SIZE))
            f.append((b, b + 1, b + 2, b + 3))
    me = bpy.data.meshes.new('probes'); me.from_pydata(v, [], f)
    for name in ('paint', 'light', 'bake'):
        me.uv_layers.new(name=name).uv.foreach_set('vector', np.array(uv, np.float32).ravel())
    ob = bpy.data.objects.new('probes', me); bpy.context.scene.collection.objects.link(ob)
    return ob

def main():
    clean()
    K = hall.build()
    mats = materials()
    # Only pieces with baked light take room in the sheet.
    used = sorted({int(c) for n in K.nodes.values() if n.name in BAKED for c, _, _ in n.lm})
    spot = {c: i for i, c in enumerate(used)}
    charts = [K.charts[c] for c in used] + [[24 * 6 * 2 + 2, 17 * 2 + 2]]
    at, rows = kit.pack(charts, SIZE)
    print('Light sheet: %d pieces, %d of %d rows' % (len(charts), rows, SIZE))
    for n in K.nodes.values():
        baked = n.name in BAKED
        if baked: n.lm = [(spot[int(c)], s, t) for c, s, t in n.lm]
        ob = mesh(n, at if baked else None, charts, mats)
        ob['baked'] = baked
        if n.name.startswith('curtain'):
            s = -1 if n.name.endswith('l') else 1
            ob.location = (s * (hall.ST['opening'] + .06), -(hall.FRONT - .6), 0)
            ob.scale = (OPEN, 1, 1)
    # On even texels, so that neither the half size sheets nor the colour
    # packing of WebP mixes two probes.
    corner = [q + q % 2 for q in at[-1]]
    p = probes(corner); p['corner'] = corner
    # Plain white: the baker divides by the paint, and black would leave nothing.
    m = bpy.data.materials.new('lampwhite'); m.use_nodes = True
    t = m.node_tree; t.nodes.clear()
    d, o = t.nodes.new('ShaderNodeBsdfDiffuse'), t.nodes.new('ShaderNodeOutputMaterial')
    d.inputs[0].default_value = (.8, .8, .8, 1); t.links.new(d.outputs[0], o.inputs[0])
    p.data.materials.append(m)
    bpy.context.scene['size'] = SIZE
    bpy.context.scene['lamps'] = [v for q in K.lamps for v in q]
    bpy.ops.wm.save_as_mainfile(filepath=OUT, compress=True)
    print('Saved', OUT, os.path.getsize(OUT))
main()
