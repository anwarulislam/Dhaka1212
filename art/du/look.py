# Quick pictures from Blender, to judge shapes before the light is baked.
# blender -b hall.blend -P art/du/look.py -- out-folder [samples] [names…]
import bpy, os, sys, math
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.dont_write_bytecode = True
import light
from light import B
args = sys.argv[sys.argv.index('--') + 1:]
out, spp, names = args[0], int(args[1]) if len(args) > 1 else 24, args[2:]
s = bpy.context.scene
s.render.engine = 'CYCLES'; s.cycles.samples = spp; s.cycles.use_denoising = True; s.cycles.max_bounces = 5
prefs = bpy.context.preferences.addons['cycles'].preferences
try:
    prefs.compute_device_type = 'METAL'; prefs.get_devices()
    for d in prefs.devices: d.use = d.type == 'METAL'
    s.cycles.device = 'GPU'
except Exception as e: print('No GPU', e)
s.render.resolution_x, s.render.resolution_y = 800, 450
s.view_settings.view_transform = 'AgX'; s.view_settings.exposure = .4
light.surroundings(); light.chairs('PROTO_seat')
bpy.data.objects['front'].hide_render = False
bpy.data.objects['probes'].hide_render = True
def all_on():
    light.house()
    keep = []
    glow = {i: bpy.data.materials['lamp%02d' % i].node_tree.nodes['Glow'].inputs[1] for i in range(16)}
    glow[1].default_value = 1.1; glow[12].default_value = 1
    bg = s.world.node_tree.nodes[0]; bg.inputs[0].default_value = (.72, .86, 1, 1); bg.inputs[1].default_value = 1.4
    for g, v in ((4, 3), (5, 2), (6, 2), (7, .8), (8, 1.2), (11, .35), (14, .7)): glow[g].default_value = v
    for q in (-1, 1): light.spot(q * 5, 7.6, -5.2, (-q * 1.2, 2, -12.6), 7000, .9, 1, .15); light.spot(q * 3, 5.4, -10.75, (q * 3, 2.2, -16.8), 1500, 1.5, 1, .1, (1, .3, .3) if q < 0 else (.4, .5, 1))
all_on()
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); s.collection.objects.link(cam); s.camera = cam
cam.data.clip_start = .05
VIEWS = {
 'lawn': ((9, 1.9, 45), (0, 4, 18.7), 50), 'porch': ((2.6, 1.65, 24.6), (-.6, 2.2, 13), 62),
 'foyer': ((7.8, 1.7, 17.7), (-4, 1.5, 13.6), 64), 'foyer2': ((-8.8, 1.7, 14.4), (5, 1.6, 17.9), 64), 'foyer3': ((0, 1.7, 17.6), (4.4, 1.4, 13.4), 62), 'foyer4': ((-1, 1.7, 17.0), (-6.5, 1.4, 13.4), 60),
 'row': ((0, 1.7, 12.4), (0, 2.6, -12), 62), 'aisle': ((8.9, 1.7, 10.8), (-4, 2.2, -9), 62), 'seat': ((2.2, 1.3, .45), (-.8, 2.4, -12), 58),
 'stage': ((.6, 2.75, -13.2), (0, 2.6, 8), 62), 'wing': ((8.5, 2.6, -10.5), (7.4, 2, -17), 66), 'wing2': ((-7.4, 2.6, -11.0), (-9.4, 1.9, -17), 66), 'vault': ((-3, 1.6, 7), (3, 8.2, -7), 70),
 'chairs': ((-.2, 1.25, 3.2), (2.2, .45, 1.2), 50), 'desk': ((-1.4, 1.75, 12.6), (-4.4, .7, 10.2), 52), 'lectern': ((-1.2, 2.2, -7.6), (-3.9, 1.95, -12), 46), 'side': ((-3, 1.6, 3), (-10.3, 1.4, 6), 60)}
os.makedirs(out, exist_ok=True)
for name, (eye, at, fov) in VIEWS.items():
    if names and name not in names: continue
    cam.location = B(*eye); cam.rotation_euler = (B(*at) - B(*eye)).to_track_quat('-Z', 'Y').to_euler()
    cam.data.sensor_fit = 'VERTICAL'; cam.data.angle = math.radians(fov)
    s.render.image_settings.file_format = 'JPEG'; s.render.filepath = os.path.join(os.path.abspath(out), name + '.jpg')
    bpy.ops.render.render(write_still=True)
