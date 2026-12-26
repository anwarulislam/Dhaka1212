"""Build heads with hair into art/portraits/heads.blend, then pack them.

    node scripts/portrait-build.mjs heads [ids]
"""
import importlib.util, sys, time, json
sys.dont_write_bytecode=True
import numpy as np
def load(name):
    s = importlib.util.spec_from_file_location(name, f'scripts/portrait-{name}.py'); m = importlib.util.module_from_spec(s); sys.modules[name] = m; s.loader.exec_module(m); return m
import types
heads = load('heads'); hair = load('hair'); k = heads.k; import bpy

def store(id, c, part):
    ob = k.make(f'{id:02d} {part} {c.name}', c.p, c.f); ob['pack'] = f'face-{id}'; ob['part'] = part; ob['kind'] = c.kind; ob['joint'] = c.joint
    for i, a in enumerate(('nx', 'ny', 'nz')): k.attribute(ob, a, c.n[:, i])
    for i, a in enumerate('rgb'): k.attribute(ob, a, c.rgb[:, i])
    k.attribute(ob, 'u', c.uv[:, 0]); k.attribute(ob, 'v', c.uv[:, 1])
    if c.weight is not None: k.attribute(ob, 'weight', c.weight)
    return ob
STYLE = {8: lambda h: hair.low_bun(h)}
def person(id):
    t = time.time(); h = heads.build_head(id); locks = STYLE[id](h); h['hairline'] = hair.scalp_tint(h)
    hair.shade_hair(h, locks); brow = hair.brows(h, (40, 28, 23)); lash = hair.lashes(h); lids = hair.lids(h)
    cover = [k.tree(c.p, c.f) for c in locks if c.name in ('cap', 'bun')]
    heads.finish_skin(h, cover); heads.split_neck(h)
    for c in locks: store(id, c, 'hair')
    groups = {}
    for c in brow + lash + lids: groups.setdefault((c.name, c.joint), []).append(c)
    for (name, joint), cs in groups.items(): store(id, cs[0] if len(cs) == 1 else hair.join(name, cs), name).name += ' ' + joint
    count = {}
    for o in bpy.data.objects:
        if o.get('pack') == f'face-{id}': count[o['part']] = count.get(o['part'], 0) + len(k.triangles(o))
    print('BUILT', id, count, 'total', sum(count.values()), f'{time.time() - t:.1f}s', flush=True)
args = sys.argv[sys.argv.index('--') + 1:]; ids = [int(i) for i in args[0].split(',')]
k.fresh()
for i in ids: person(i)
out = args[1] if len(args) > 1 else 'art/portraits/heads.blend'
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=__import__('os').path.abspath(out), compress=True)
exporter = load('export'); exporter.export()
