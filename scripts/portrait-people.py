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
B = hair.BLACK; GREY = (74, 69, 65); WHITE = (158, 152, 143)
def seven(h): return hair.braid(h)
# Hair by person. Heroes have two more cuts to choose from.
STYLE = {
    0: [hair.waves, lambda h: hair.crop(h, seed=21), lambda h: hair.sweep(h, seed=22)],
    1: [lambda h: hair.low_bun(h, part=9., seed=31), lambda h: hair.bob(h, seed=32), lambda h: hair.ponytail(h, seed=33)],
    2: [lambda h: hair.sweep(h, seed=41, quiff=5., top=8., side=3., part=(30, 66), wave=(.8, 4)), lambda h: hair.crop(h, seed=42, line=hair.HIGH), lambda h: hair.sweep(h, seed=43)],
    3: [lambda h: hair.side_part(h, seed=51, top=12., side=5., wave=(1.8, 6), x=-22)],
    4: [lambda h: hair.low_bun(h, part=-4., seed=61, colour=(19, 15, 14), wisps=False)],
    5: [lambda h: hair.crop(h, seed=71, line=hair.HIGH, top=7., side=3., nape=2.4, length=(.16, .34), grey=.10, light=(120, 114, 106))],
    6: [lambda h: hair.side_part(h, seed=81, x=30, quiff=5.)],
    7: [seven],
    8: [hair.low_bun],
    9: [lambda h: hair.crop(h, seed=91, line=hair.HIGH, top=5., side=2.4, nape=2., grey=.14, light=(120, 114, 106))],
    10: [lambda h: hair.sweep(h, seed=101, quiff=8., top=11., side=1.4, nape=1.2, part=(-28, 60))],
    11: [lambda h: hair.follow(hair.bob(h, (24, 17, 15), 111, -116, part=-16., tuck=4., volume=9.), 1)],
    12: [lambda h: hair.crop(h, (112, 106, 99), seed=121, top=2., side=2.6, nape=2.4, grey=.4, light=WHITE, width=(1.6, 4))],
    13: [lambda h: hair.side_part(h, (46, 40, 37), seed=131, line=hair.HIGH, x=28, top=7., grey=.22, light=(86, 80, 74))],
    14: [None],
    15: [lambda h: hair.low_bun(h, part=3., seed=151, colour=GREY, wisps=False)],
}
BEARD = {
    2: lambda h: hair.beard(h, (24, 18, 16), 201, lambda a: 11., rows=11),
    5: lambda h: [hair.whiskers(h, B, 501, 1.5, light=(120, 114, 106), grey=.12)],
    12: lambda h: hair.beard(h, (126, 120, 112), 1201, lambda a: mix(44, 13, k.smooth(6, 56, a)), rows=11, light=(172, 166, 156), grey=.6, side=.9, out=.34),
}
mix = k.mix
BROWS = {12: (118, 112, 104), 15: (70, 64, 60), 13: (58, 50, 45)}
def person(id):
    t = time.time(); h = heads.build_head(id); cuts = []
    for i, style in enumerate(STYLE[id]):
        h['cap'] = None; locks = style(h) if style else []
        # The scalp under every cut is tinted once, by the shortest hairline they share.
        cuts.append((hair.shade_hair(h, locks), h['cap']))
    h['cap'] = cuts[0][1]; h['hairline'] = hair.scalp_tint(h); extra = []
    if h['cap']: hair.bury(h)
    if id == 12: extra += hair.tupi(h)
    whisk = hair.shade_hair(h, BEARD[id](h)) if id in BEARD else []
    brow = hair.brows(h, BROWS.get(id, (40, 28, 23))); lash = hair.lashes(h); lids = hair.lids(h)
    cover = [k.tree(c.p, c.f) for c in cuts[0][0] + extra if c.name in hair.SOLID]
    heads.finish_skin(h, cover); heads.split_neck(h)
    for i, (locks, _) in enumerate(cuts):
        for c in locks: store(id, c, 'hair' + (str(i) if i else ''))
    for c in extra: store(id, c, c.name)
    groups = {}
    for c in brow + lash + lids + whisk: groups.setdefault((c.name, c.joint), []).append(c)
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
