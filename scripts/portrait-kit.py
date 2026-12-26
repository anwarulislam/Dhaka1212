"""Shared helpers for the character build. Blender supplies numpy.

Units are game metres. Characters face -Z with +Y up, exactly as in the game,
so a mesh leaves Blender in the space its skeleton expects. Blender's own
gravity and cameras are turned to match instead of the art.
"""
import bpy, math, sys, time
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

TAU = 2 * math.pi
def smooth(a, b, x):
    t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)
def mix(a, b, t): return a + (b - a) * t
def bump(x, w): return np.exp(-(np.asarray(x) / w) ** 2)
def blob(x, y, w, h): return np.exp(-((x / w) ** 2 + (y / h) ** 2))

def fresh():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.gravity = (0, -9.81, 0)
    return s

def make(name, verts, faces, smooth_shade=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata(np.asarray(verts, float).tolist(), [], [tuple(map(int, f)) for f in faces])
    me.validate(); me.update()
    if smooth_shade: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob

def select(ob):
    for o in bpy.context.selected_objects: o.select_set(False)
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob

def coords(ob_or_me):
    me = getattr(ob_or_me, 'data', ob_or_me)
    out = np.empty(len(me.vertices) * 3, np.float32)
    me.vertices.foreach_get('co', out)
    return out.reshape(-1, 3).astype(float)

def set_coords(ob, p):
    ob.data.vertices.foreach_set('co', np.asarray(p, np.float32).ravel())
    ob.data.update()

def normals(ob_or_me):
    me = getattr(ob_or_me, 'data', ob_or_me)
    out = np.empty(len(me.vertices) * 3, np.float32)
    me.vertex_normals.foreach_get('vector', out)
    return out.reshape(-1, 3).astype(float)

def triangles(ob_or_me):
    me = getattr(ob_or_me, 'data', ob_or_me)
    me.calc_loop_triangles()
    out = np.empty(len(me.loop_triangles) * 3, np.int32)
    me.loop_triangles.foreach_get('vertices', out)
    return out.reshape(-1, 3)

def attribute(ob, name, values):
    """Keep per-vertex numbers on the mesh so they follow it through modifiers and into the .blend."""
    me = ob.data
    if name in me.attributes: me.attributes.remove(me.attributes[name])
    a = me.attributes.new(name, 'FLOAT', 'POINT')
    a.data.foreach_set('value', np.asarray(values, np.float32))
def read(ob_or_me, name, default=0.):
    me = getattr(ob_or_me, 'data', ob_or_me)
    out = np.full(len(me.vertices), default, np.float32)
    if name in me.attributes: me.attributes[name].data.foreach_get('value', out)
    return out.astype(float)
def group(ob, name, weights):
    g = ob.vertex_groups.get(name) or ob.vertex_groups.new(name=name)
    for i, w in enumerate(np.asarray(weights, float)): g.add([i], float(w), 'REPLACE')
    return g

def apply(ob):
    """Bake every modifier into the mesh."""
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
    ob.modifiers.clear()
    old, ob.data = ob.data, me
    bpy.data.meshes.remove(old)
    return ob

def reduce(ob, tris, keep=None, factor=1.):
    """Collapse to a triangle budget. `keep` protects detail where it is 1."""
    m = ob.modifiers.new('budget', 'DECIMATE')
    m.ratio = min(1., tris / max(1, len(triangles(ob))))
    m.use_collapse_triangulate = True
    if keep is not None:
        group(ob, 'keep', np.clip(1 - keep, 0, 1))
        m.vertex_group = 'keep'; m.vertex_group_factor = factor
    return apply(ob)

def tree(p, f): return BVHTree.FromPolygons(np.asarray(p, float).tolist(), np.asarray(f, int).tolist(), all_triangles=True)

def carry(source_p, source_f, source_n, p):
    """Normals of the detailed surface at the closest point to each vertex."""
    t = tree(source_p, source_f); out = np.zeros_like(p)
    for i, q in enumerate(p):
        hit, _, k, _ = t.find_nearest(Vector(q))
        a, b, c = source_p[source_f[k]]; u, v, w = barycentric(np.array(hit), a, b, c)
        out[i] = u * source_n[source_f[k][0]] + v * source_n[source_f[k][1]] + w * source_n[source_f[k][2]]
    return unit(out)
def barycentric(p, a, b, c):
    v0, v1, v2 = b - a, c - a, p - a
    d00, d01, d11, d20, d21 = v0 @ v0, v0 @ v1, v1 @ v1, v2 @ v0, v2 @ v1
    den = d00 * d11 - d01 * d01
    if abs(den) < 1e-18: return 1., 0., 0.
    v, w = (d11 * d20 - d01 * d21) / den, (d00 * d21 - d01 * d20) / den
    return 1 - v - w, v, w
def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)

SPHERE = [Vector((math.sqrt(1 - ((j + .5) / 32 - 1) ** 2) * math.cos(j * 2.39996), (j + .5) / 32 - 1,
    math.sqrt(1 - ((j + .5) / 32 - 1) ** 2) * math.sin(j * 2.39996))) for j in range(64)]
def occlusion(p, n, blockers, radius, both=False, lift=.0012):
    """Ambient light reaching each vertex, 0 to 1, from 64 short rays."""
    out = np.ones(len(p))
    for i, (q, m) in enumerate(zip(p, n)):
        o, m = Vector(q), Vector(m); lit = [0., 0.]; total = [0., 0.]
        for ray in SPHERE:
            w = ray.dot(m); k = w < 0
            if abs(w) < .08 or (k and not both): continue
            total[k] += abs(w)
            hit = min((h for h in (b.ray_cast(o + ray * lift, ray, radius)[3] for b in blockers) if h is not None), default=None)
            lit[k] += abs(w) * (1. if hit is None else (hit / radius) ** .7)
        out[i] = max(lit[k] / total[k] for k in (0, 1) if total[k])
    return out

def neighbours(count, f):
    e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]])
    return e
def relax(values, f, steps=1, amount=.5, pin=None):
    """Laplacian smoothing of any per-vertex quantity."""
    v = np.array(values, float); e = neighbours(len(v), f)
    n = np.bincount(e[:, 0], minlength=len(v)).astype(float); n[n == 0] = 1
    flat = v.reshape(len(v), -1)
    for _ in range(steps):
        s = np.stack([np.bincount(e[:, 0], weights=flat[e[:, 1], k], minlength=len(v)) for k in range(flat.shape[1])], 1)
        d = (s / n[:, None] - flat) * amount
        if pin is not None: d *= (1 - pin)[:, None]
        flat = flat + d
    return flat.reshape(v.shape)

def preview(path, views, size=(420, 520), samples=20, tint=None):
    """Clay render on the processor. Leaves the graphics chip to others."""
    s = bpy.context.scene
    import addon_utils; addon_utils.enable('cycles')
    s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = samples; s.cycles.use_denoising = False
    s.render.resolution_x, s.render.resolution_y = size; s.render.resolution_percentage = 100
    s.render.image_settings.file_format = 'PNG'
    s.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (.55, .6, .66, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .75
    lamp = bpy.data.objects.new('key', bpy.data.lights.new('key', 'SUN')); lamp.data.energy = 2.6; lamp.data.angle = .1
    s.collection.objects.link(lamp); lamp.rotation_mode = 'QUATERNION'
    lamp.rotation_quaternion = Vector((-.45, -.75, .75)).to_track_quat('-Z', 'Y')
    clay = bpy.data.materials.new('clay'); clay.use_nodes = True
    bsdf = next(n for n in clay.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    bsdf.inputs['Base Color'].default_value = (.55, .4, .3, 1); bsdf.inputs['Roughness'].default_value = .62
    for ob in s.objects:
        if ob.type == 'MESH' and not ob.data.materials: ob.data.materials.append(clay)
    shots = []
    for i, (eye, look, fov) in enumerate(views):
        cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); s.collection.objects.link(cam)
        cam.data.sensor_fit = 'VERTICAL'; cam.data.angle = math.radians(fov); cam.data.clip_start = .01
        cam.location = eye; cam.rotation_mode = 'QUATERNION'
        # The world is Y up. Build the rotation from an explicit up vector.
        z = (Vector(eye) - Vector(look)).normalized(); x = Vector((0, 1, 0)).cross(z).normalized(); y = z.cross(x)
        from mathutils import Matrix
        cam.rotation_quaternion = Matrix((x, y, z)).transposed().to_quaternion()
        s.camera = cam; s.render.filepath = f'{path}.{i}.png'
        bpy.ops.render.render(write_still=True)
        im = bpy.data.images.load(f'{path}.{i}.png'); a = np.array(im.pixels[:], np.float32).reshape(size[1], size[0], 4); shots.append(a)
        bpy.data.images.remove(im)
        import os; os.remove(f'{path}.{i}.png')
    sheet = np.concatenate(shots, 1)
    im = bpy.data.images.new('sheet', sheet.shape[1], sheet.shape[0]); im.pixels = sheet.ravel().tolist()
    im.filepath_raw = f'{path}.png'; im.file_format = 'PNG'; im.save()
