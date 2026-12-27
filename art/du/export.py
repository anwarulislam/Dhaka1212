# Writes the model for the game: one GLB, Draco packed, without pictures.
# blender -b hall.blend -P art/du/export.py -- out.glb light.json
import bpy, json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.dont_write_bytecode = True
from kit import PLAN
import hall
args = sys.argv[sys.argv.index('--') + 1:]
out, light = os.path.abspath(args[0]), json.load(open(args[1]))
s = bpy.context.scene
plain = bpy.data.materials.new('hall')
corner = list(bpy.data.objects['probes']['corner'])
for o in list(bpy.data.objects):
    if o.name == 'probes' or o.name[:2] in ('X:', 'L:'): bpy.data.objects.remove(o, do_unlink=True)
for o in bpy.data.objects:
    me = o.data
    me.materials.clear(); me.materials.append(plain)
    if 'bake' in me.uv_layers: me.uv_layers.remove(me.uv_layers['bake'])
    me.uv_layers['paint'].active_render = True
    me.color_attributes.active_color = me.color_attributes['Tint']
    me.color_attributes.render_color_index = 0
    # Only the sun-lit front and the chairs need normals.
    if o.name in ('front', 'PROTO_seat', 'PROTO_seat_far', 'PROTO_blades'): o['normals'] = True
    for k in ('baked',):
        if k in o: del o[k]

def anchor(name, x, y, z, **k):
    e = bpy.data.objects.new(name, None); s.collection.objects.link(e)
    e.location = (x, -z, y)
    for a, b in k.items(): e[a] = b
for i, f in enumerate(PLAN['fans']): anchor('fan_%d' % (i + 1), f['x'], f['y'], f['z'])
for i, x in enumerate((-7.2, 7.2)): anchor('standfan_%d' % (i + 1), x, 1.32, -9.12)
anchor('onair', 0, 3.44, hall.LOBBY + .07)
anchor('projector', -1.6, 5.2, hall.REAR - .08)
b = PLAN['stage']['backdrop']
anchor('titles', 0, b['y'] + b['h'] / 2, b['z'] + .06, width=b['w'] - .12, height=b['h'] - .12)
anchor('info', 0, 0, 0, probes=[int(c) for c in corner], sheet=int(s['size']), open=.19, day=light['day']['scale'], house=light['house']['scale'], lamps=[round(float(v), 3) for v in s['lamps']])
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_image_format='NONE', export_materials='EXPORT', export_attributes=True,
    export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True, export_extras=True, export_yup=True, export_apply=False, export_animations=False, export_skins=False, export_morph=False,
    export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=10, export_draco_position_quantization=16, export_draco_normal_quantization=8,
    export_draco_texcoord_quantization=13, export_draco_color_quantization=8, export_draco_generic_quantization=10)
print('Exported', out, os.path.getsize(out))
