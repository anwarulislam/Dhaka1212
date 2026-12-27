# The lamps of the hall for the bake, one layer at a time.
import bpy, math
from mathutils import Vector

def B(x, y, z): return Vector((x, -z, y))

def glow(**k):
    """Strength of every lamp group, by number."""
    for i in range(16):
        bpy.data.materials['lamp%02d' % i].node_tree.nodes['Glow'].inputs[1].default_value = k.get('g%d' % i, 0)

def clear():
    for o in [o for o in bpy.data.objects if o.name.startswith('L:')]:
        bpy.data.objects.remove(o, do_unlink=True)
    glow()
    w = bpy.context.scene.world or bpy.data.worlds.new('World')
    bpy.context.scene.world = w
    w.use_nodes = True
    w.node_tree.nodes.clear()
    bg, out = w.node_tree.nodes.new('ShaderNodeBackground'), w.node_tree.nodes.new('ShaderNodeOutputWorld')
    w.node_tree.links.new(bg.outputs[0], out.inputs[0])
    bg.inputs[1].default_value = 0
    return bg

def spot(x, y, z, to, power, angle=1.1, blend=.9, size=.12, color=(1, 1, 1)):
    d = bpy.data.lights.new('L:spot', 'SPOT')
    d.energy, d.spot_size, d.spot_blend, d.shadow_soft_size, d.color = power, angle, blend, size, color
    o = bpy.data.objects.new('L:spot', d); bpy.context.scene.collection.objects.link(o)
    o.location = B(x, y, z)
    o.rotation_euler = (B(*to) - o.location).to_track_quat('-Z', 'Y').to_euler()

def area(x, y, z, to, w, h, power, color=(1, 1, 1)):
    d = bpy.data.lights.new('L:area', 'AREA')
    d.shape, d.size, d.size_y, d.energy, d.color = 'RECTANGLE', w, h, power, color
    o = bpy.data.objects.new('L:area', d); bpy.context.scene.collection.objects.link(o)
    o.location = B(x, y, z)
    o.rotation_euler = (B(*to) - o.location).to_track_quat('-Z', 'Z').to_euler()

def day():
    bg = clear()
    bg.inputs[0].default_value, bg.inputs[1].default_value = (.72, .86, 1, 1), 1.6
    glow(g1=3.0, g12=.9)

def house():
    clear()
    glow(g2=3, g9=2.4, g3=1.6, g12=.55, g10=2)
    # A tube is thin, so an unseen strip next to it carries most of its light.
    for z in (-7.3, -3.0, 1.4, 5.8, 10.2):
        for s in (-1, 1):
            if (s, z) == (1, 5.8): continue
            area(s * 6.3, 7.35, z, (s * 3.2, 0, z), .12, 1.2, 84, (.97, 1, .96))
    for x in (-6, -2, 2, 6): area(x, 3.5, 15.9, (x, 0, 15.9), 1.2, .1, 17, (1, .98, .92))
    for s in (-1, 1):
        area(s * 8.3, 3.85, -15.4, (s * 8.3, 0, -15.4), 1.0, .12, 90, (1, .86, .62))
        spot(s * 8.62, 3.49, -10.8, (s * 8.5, 0, -11.1), 240, 2.8, .4, .05, (1, .78, .5))
        # A dim running light for the black legs, which swallow everything else.
        area(s * 8.9, 2.5, -10.62, (s * 6.9, 2.2, -11.6), .7, 1.6, 15, (1, .84, .62))
        for z in (-.8, 3.6, 8.2): spot(s * 10.1, 1.98, z, (s * 10.2, 6, z), 16, 2.2, 1, .05, (1, .66, .32))
        for z in (-.8, 3.6, 8.2): spot(s * 10.1, 1.6, z, (s * 10.2, 0, z), 10, 2.0, 1, .05, (1, .66, .32))
    spot(-4.47, 1.05, 10.42, (-4.4, 0, 10.5), 9, 2.2, 1, .05, (1, .7, .38))

def key():
    clear()
    glow(g4=2)
    for s in (-1, 1):
        spot(s * 5.0, 7.6, -5.2, (-s * 1.2, 2, -12.6), 9000, .85, 1, .15)
        spot(s * 5.65, 7.45, -5.2, (s * 3.4, 1.8, -12.2), 7000, .8, 1, .15)
        # What the bright stage throws on the backs of the curtains.
        area(s * 4.4, 3.2, -13.0, (s * 6.2, 3.4, -10.6), 1.2, 2.4, 70)
    for x, t in ((-3, -3.6), (-.5, -.6), (.7, 1.2), (3.1, 3.8)): spot(x, 5.4, -10.75, (t, 1, -13), 1500, 1.5, 1, .12)

def wash(xs, aim):
    clear()
    for x in xs: spot(x, 5.4, -10.75, (x * .8 + aim, 2.2, -16.8), 3000, 1.5, 1, .12)
def wash_a():
    wash((-5.6, -1.7, 4.5), .6); glow(g5=2)
def wash_b():
    wash((-4.4, 1.9, 5.6), -.6); glow(g6=2)
LAYERS = {'day': day, 'house': house, 'key': key, 'washa': wash_a, 'washb': wash_b}

def surroundings():
    """Things that send light in or take it away, but are not exported."""
    def plane(name, pts, col, glow=0):
        me = bpy.data.meshes.new(name); me.from_pydata([B(*p) for p in pts], [], [tuple(range(len(pts)))])
        o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
        m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear()
        d, e, a, out = (t.nodes.new(k) for k in ('ShaderNodeBsdfDiffuse', 'ShaderNodeEmission', 'ShaderNodeAddShader', 'ShaderNodeOutputMaterial'))
        d.inputs[0].default_value = e.inputs[0].default_value = (*col, 1); e.inputs[1].default_value = glow
        t.links.new(d.outputs[0], a.inputs[0]); t.links.new(e.outputs[0], a.inputs[1]); t.links.new(a.outputs[0], out.inputs[0])
        me.materials.append(m)
        return o
    lawn = plane('X:lawn', [(-30, 0, 60), (30, 0, 60), (30, 0, 18.8), (-30, 0, 18.8)], (.16, .22, .06), 0)
    plane('X:canopy', [(-18, 3.4, 18.7), (18, 3.4, 18.7), (18, 3.4, 22.8), (-18, 3.4, 22.8)], (.6, .58, .52))
    # The front above the canopy and the brick behind the stage close the box.
    for z in (18.75, -17.2):
        plane('X:end', [(-14, 3.3 if z > 0 else 0, z), (14, 3.3 if z > 0 else 0, z), (14, 12, z), (-14, 12, z)], (.3, .12, .08))
    # Opaque behind the frosted panes, open at the doors.
    for a, b in ((-14, -7.67), (-5.92, -1.8), (1.8, 5.92), (7.67, 14)):
        plane('X:front', [(a, 0, 18.75), (b, 0, 18.75), (b, 3.4, 18.75), (a, 3.4, 18.75)], (.2, .2, .2))
    for a, b in ((-7.67, -5.92), (-1.8, 1.8), (5.92, 7.67)):
        plane('X:front', [(a, 2.5, 18.75), (b, 2.5, 18.75), (b, 3.4, 18.75), (a, 3.4, 18.75)], (.2, .2, .2))
    # The vault itself.
    from hall import V
    n = 32; xs = [-11.5 + 23 * i / n for i in range(n + 1)]
    me = bpy.data.meshes.new('X:vault')
    me.from_pydata([B(x, V(x) + .06, z) for x in xs for z in (-17.4, 19)], [], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)])
    o = bpy.data.objects.new('X:vault', me); bpy.context.scene.collection.objects.link(o)
    return lawn

def chairs(src='PROTO_seat_far'):
    import json, os
    from kit import PLAN
    proto = bpy.data.objects[src]
    for i, (_, x, z) in enumerate(PLAN['seats']):
        o = bpy.data.objects.new('X:seat', proto.data); o.location = B(x, .02, z)
        bpy.context.scene.collection.objects.link(o)
    for name in ('PROTO_seat', 'PROTO_seat_far', 'PROTO_blades', 'front', 'glow', 'glass'):
        bpy.data.objects[name].hide_render = True
