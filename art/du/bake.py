# Bakes the light of the hall, one layer in one run, so no run is long.
# blender -b hall.blend -P art/du/bake.py -- out-folder samples layer…
# Layers: day house key washa washb, and where (position and normal).
import bpy, os, sys, time
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.dont_write_bytecode = True
import light
args = sys.argv[sys.argv.index('--') + 1:]
out, spp, layers = os.path.abspath(args[0]), int(args[1]), args[2:]
os.makedirs(out, exist_ok=True)
s = bpy.context.scene
SIZE = int(s['size'])
s.render.engine = 'CYCLES'
s.cycles.samples, s.cycles.max_bounces, s.cycles.diffuse_bounces = spp, 7, 7
s.cycles.use_adaptive_sampling = False
s.cycles.sample_clamp_indirect, s.cycles.sample_clamp_direct = 1.2, 12
prefs = bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type = 'METAL'; prefs.get_devices()
for d in prefs.devices: d.use = d.type == 'METAL'
s.cycles.device = 'GPU'
light.surroundings(); light.chairs()
img = bpy.data.images.new('bake', SIZE, SIZE, alpha=False, float_buffer=True)
img.colorspace_settings.name = 'Non-Color'
baked = [o for o in bpy.data.objects if o.get('baked')] + [bpy.data.objects['probes']]
p = bpy.data.objects['probes']
for k in ('visible_diffuse', 'visible_glossy', 'visible_transmission', 'visible_shadow', 'visible_volume_scatter'): setattr(p, k, False)
for o in baked:
    o.data.uv_layers['bake'].active_render = True
    o.data.uv_layers.active = o.data.uv_layers['bake']
for m in bpy.data.materials:
    if m.name.startswith('lamp'):
        n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = img
        m.node_tree.nodes.active = n
bpy.ops.object.select_all(action='DESELECT')
for o in baked: o.select_set(True)
bpy.context.view_layer.objects.active = baked[0]
# Without a margin: Blender adds it object by object and would paint over its
# neighbours. sheets.py spreads the edges instead.
def shot(kind, **k):
    bpy.ops.object.bake(type=kind, margin=0, use_clear=True, uv_layer='bake', target='IMAGE_TEXTURES', **k)
    a = np.empty(SIZE * SIZE * 4, np.float32); img.pixels.foreach_get(a)
    return a.reshape(SIZE, SIZE, 4)[::-1, :, :3].copy()
for name in layers:
    t = time.time()
    if name == 'where':
        s.cycles.samples = 1
        np.save(os.path.join(out, 'position.npy'), shot('POSITION')); np.save(os.path.join(out, 'normal.npy'), shot('NORMAL', normal_space='OBJECT'))
    else:
        light.LAYERS[name]()
        s.cycles.samples = spp
        np.save(os.path.join(out, name + '.npy'), shot('DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}))
    print('Baked %s in %.0f s' % (name, time.time() - t), flush=True)
