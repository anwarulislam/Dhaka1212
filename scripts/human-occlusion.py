"""Blender BVH ray bake for the procedurally skinned street characters."""
from pathlib import Path
import numpy as np
from math import cos,sin,sqrt
from mathutils import Vector
from mathutils.bvhtree import BVHTree

folder=Path('tmp/people-bake')
# 32 approximately uniform rays per vertex, cosine weighted on the exposed
# hemisphere. Look at both sides of the cloth, keeping the more open side.
sphere=[]
for j in range(32):
    y=(j+.5)/16-1
    r=sqrt(1-y*y)
    sphere.append(Vector((r*cos(j*2.39996),y,r*sin(j*2.39996))))
for i in range(14):
    with (folder/f'{i}.bin').open('rb') as f:
        n,m=np.fromfile(f,np.uint32,2)
        xyz=np.fromfile(f,np.float32,n*3).reshape(-1,3)
        normals=np.fromfile(f,np.float32,n*3).reshape(-1,3)
        surfaces=np.fromfile(f,np.float32,n)
        faces=np.fromfile(f,np.uint32,m).reshape(-1,3)
    valid=np.linalg.norm(np.cross(xyz[faces[:,1]]-xyz[faces[:,0]],xyz[faces[:,2]]-xyz[faces[:,0]]),axis=1)>1e-12
    faces=faces[valid]
    tree=BVHTree.FromPolygons(xyz.tolist(),faces.tolist(),all_triangles=True)
    lighting=np.ones(n,np.float32)
    for j,(pos,normal,kind) in enumerate(zip(xyz,normals,surfaces)):
        if kind in (4,5,9,10): continue
        origin=Vector(pos)
        norm=Vector(normal)
        if norm.length<.8: continue
        # Anatomical meshes already include fine ambient shading. Only add
        # contact from the collar, beard or adjacent geometry at that scale.
        head=pos[1]>1.485 and kind==1
        radius=.037 if head else .079
        blocked=[0.,0.]
        for ray in sphere:
            w=ray.dot(norm)
            if abs(w)<.12: continue
            hit=tree.ray_cast(origin+ray*.0012,ray,radius)[3]
            if hit is not None: blocked[w<0]+=abs(w)*(1-hit/radius)
        lighting[j]=max(.31,1.-min(blocked)*(.064 if head else .118))
    # Blur once in mesh space. Preserve seams, which have separate normals.
    weight=np.zeros(n)
    total=np.zeros(n)
    for k in range(3):
        src=faces[:,k]
        for d in (1,2):
            dst=faces[:,(k+d)%3]
            np.add.at(weight,dst,1.)
            np.add.at(total,dst,lighting[src])
    lighting=(lighting*6+total)/(weight+6)
    (folder/f'{i}.ao').write_bytes(np.uint8(np.clip(lighting*255+.5,0,255)).tobytes())
    print(f'[{i}] {n} vertex shadow samples',flush=True)
