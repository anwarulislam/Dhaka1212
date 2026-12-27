"""From clay to the file of the game.

  blender --background --python art/sculptures/build.py -- doyel [picture.png]

1. The module of the work gives its pieces as distance fields (clay.py).
2. Each becomes a fine surface, what lies inside another piece is dropped, and
   Blender's Decimate takes it down to the budget, keeping faces and hands.
3. Shade, dirt and paint are computed again at the points that are left.
4. One mesh, one material, Draco: public/dhaka/du/<name>.glb
5. A plain far shape goes as numbers into src/campus-sculptures-shell.js.
"""
import bpy,sys,os,time,base64,struct,importlib
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.dirname(os.path.dirname(HERE));sys.path.insert(0,HERE);sys.dont_write_bytecode=True
from clay import *
args=sys.argv[sys.argv.index('--')+1:];work=importlib.import_module(args[0]);T0=time.time()
def say(*a):print('[%5.1f s]'%(time.time()-T0),*a,flush=True)
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene

def mesh_of(name,P,Q):
    me=bpy.data.meshes.new(name);n,k=Q.shape;me.vertices.add(len(P));me.vertices.foreach_set('co',np.asarray(P,np.float32).ravel())
    me.loops.add(n*k);me.loops.foreach_set('vertex_index',Q.astype(np.int32).ravel());me.polygons.add(n);me.polygons.foreach_set('loop_start',np.arange(0,n*k,k,dtype=np.int32))
    me.update(calc_edges=True);return me
def arrays(me):
    P=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',P);me.calc_loop_triangles();T=np.empty(len(me.loop_triangles)*3,np.int32);me.loop_triangles.foreach_get('vertices',T)
    return P.reshape(-1,3).astype(float),T.reshape(-1,3)
def near_to(P,zoom):
    "1 close to a face or a hand, 0 elsewhere. zoom: centre, radius, how much."
    w=np.zeros(len(P))
    for c,r,k in zoom:w=np.maximum(w,k*smooth(r*1.35,r*.9,np.linalg.norm(P-np.asarray(c,float),axis=1)))
    return w
last=[3e-4]
def fewer(P,Q,target,w=None,factor=.004,zoom=None,share=.3):
    """Decimate to about `target` triangles. w 0..1: how much a point is worth
    keeping, a small extra on the cost of a collapse. With zoom the size of
    that extra is searched until `share` of all points lie in its first place,
    the head, because a face needs more than its size gives it."""
    have=len(Q)*(Q.shape[1]-2)
    if have<=target:return P,Q if Q.shape[1]==3 else np.concatenate([Q[:,[0,1,2]],Q[:,[0,2,3]]])
    if zoom:w=near_to(P,zoom)
    o=bpy.data.objects.new('x',mesh_of('x',P,Q));S.collection.objects.link(o);m=o.modifiers.new('d','DECIMATE');m.ratio=target/have;m.use_collapse_triangulate=True
    if w is not None:
        # Blender collapses freely where the weight is 1 and holds on where it is 0
        g=o.vertex_groups.new(name='w');lv=np.clip(np.round((1-.9*w)*20),1,20).astype(int)
        for i in range(1,21):
            ix=np.where(lv==i)[0]
            if len(ix):g.add(ix.tolist(),i/20,'REPLACE')
        m.vertex_group='w'
    def run(f):
        m.vertex_group_factor=f;o.update_tag();dg=bpy.context.evaluated_depsgraph_get();e=o.evaluated_get(dg);me=e.to_mesh();r=arrays(me);e.to_mesh_clear();return r
    if zoom:
        c,r,_=zoom[0];part=lambda R:(np.linalg.norm(R[0]-np.asarray(c,float),axis=1)<r).mean();f=last[0];lo=hi=None
        for _ in range(9):
            R=run(f);q=part(R)
            if abs(q-share)<.03:break
            if q<share:lo=f;f=f*4 if hi is None else (lo*hi)**.5
            else:hi=f;f=f/4 if lo is None else (lo*hi)**.5
        last[0]=f;say('    extra cost %.2g, head %.0f %%'%(f,q*100))
    else:R=run(factor)
    md=o.data;bpy.data.objects.remove(o,do_unlink=True);bpy.data.meshes.remove(md);return R
def tidy(P,T):
    "Drop triangles without area and points nobody uses."
    a=np.linalg.norm(np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]),axis=1);T=T[a>1e-9];u,i=np.unique(T,return_inverse=True);return P[u],i.reshape(-1,3)

near=work.scene();say('scene',near.d.shape)
parts=[]
for i,p in enumerate(work.pieces()):
    c=p['clay'];P,Q=skin(c);say('piece',i,p.get('name',''),c.d.shape,len(Q),'faces')
    if p.get('hidden'):
        h=p['hidden'](P);keep=~h[Q].all(1);u,ix=np.unique(Q[keep],return_inverse=True);P,Q=P[u],ix.reshape(-1,4);say('  seen from outside',len(Q))
    w=p['weight'](P,None) if p.get('weight') else None
    P2,T2=fewer(P,Q,p['tris'],w,p.get('factor',.004),p.get('zoom'),p.get('share',.3));P2,T2=tidy(P2,T2);N=c.slope(P2,e=p.get('soft',c.h*1.4)) if 'soft' in p else c.slope(P2)
    say('  kept',len(P2),'points',len(T2),'triangles',*['%d near %s'%((np.linalg.norm(P2-np.asarray(c),axis=1)<r).sum(),k) for k,(c,r,_) in zip(('the head','a hand','a hand'),p.get('zoom',[]))],*(('dense part',int((p['weight'](P2,None)>.5).sum())) if w is not None else ()))
    # 1 on flat and rounded places, less in a crease, a corner of an eye, a fold
    hollow=np.mean([np.clip((c.at(P2+N*r)-c.at(P2))/r,0,1) for r in(1.6*c.h,3.6*c.h)],0);say('  in hollows %.0f %%'%(100*(hollow<.7).mean()))
    for k,f in enumerate(p.get('copies',[lambda P:P])):
        t=p['turns'][k] if 'turns' in p else 1;parts.append((f(P2),T2,N*(t,1,t),k if 'copies' in p else i,hollow))
P=np.concatenate([q[0] for q in parts]);N=np.concatenate([q[2] for q in parts]);off=np.cumsum([0]+[len(q[0]) for q in parts]);T=np.concatenate([q[1]+o for q,o in zip(parts,off)])
see=shade(near,P,N,far=1.3);C=np.empty_like(P);U=np.empty((len(P),2))
for q,o,e in zip(parts,off,off[1:]):C[o:e],U[o:e]=work.finish(P[o:e],N[o:e],see[o:e],q[3],q[4])
say('shaded, light on average %.2f'%see.mean())

# Blender's z is up
B=np.stack([P[:,0],-P[:,2],P[:,1]],1);BN=np.stack([N[:,0],-N[:,2],N[:,1]],1)
me=mesh_of(work.NAME,B,T);o=bpy.data.objects.new(work.NAME,me);S.collection.objects.link(o)
me.normals_split_custom_set_from_vertices(BN.tolist())
a=me.color_attributes.new('Color','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.concatenate([C,np.ones((len(C),1))],1).astype(np.float32).ravel());me.color_attributes.active_color=a;me.color_attributes.render_color_index=0
uv=me.uv_layers.new(name='paint');q=U[T.ravel()].copy();q[:,1]=1-q[:,1];uv.data.foreach_set('uv',q.astype(np.float32).ravel())
mt=bpy.data.materials.new(work.NAME);me.materials.append(mt)
out=os.path.join(ROOT,'public/dhaka/du',work.NAME+'.glb')
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_image_format='NONE',export_materials='EXPORT',export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_active_vertex_color_when_no_material=True,
    export_normals=True,export_yup=True,export_apply=False,export_animations=False,export_skins=False,export_morph=False,export_extras=False,
    export_draco_mesh_compression_enable=True,export_draco_mesh_compression_level=10,export_draco_position_quantization=14,export_draco_normal_quantization=9,export_draco_texcoord_quantization=10,export_draco_color_quantization=8)
say('wrote',out,os.path.getsize(out),'bytes',len(P),'points',len(T),'triangles','bounds',P.min(0).round(2),P.max(0).round(2))

# ---- the plain shape ----
if hasattr(work,'shell'):far=work.shell()
else:
    # everything melted together again, coarse and closed, and few triangles for the ground
    P0,Q0=skin(work.scene(work.FARH));q,t=fewer(P0,Q0,10000);w=np.where(q[:,1]<work.GROUND,.12,1.)
    for c,r,k in work.far_zoom():w=np.maximum(w,1+4*smooth(r*1.4,r*.9,np.linalg.norm(q-np.asarray(c),axis=1)))
    q,t=tidy(*rough(q,t,work.FAR,w));n=np.array([np.argmin(((P-x)**2).sum(1)) for x in q]);col=C[n]*work.far_colour(U[n]) if hasattr(work,'far_colour') else C[n]
    far=[(q[a],q[b],q[c],col[[a,b,c]].mean(0)) for a,b,c in t]
key={};pts=[];tri=[]
for a,b,c,col in far:
    ix=[]
    for v in(a,b,c):
        k=tuple(int(round(float(x)*1000)) for x in v)
        if k not in key:key[k]=len(pts);pts.append(k)
        ix.append(key[k])
    tri.append((*ix,*(int(round(255*max(0.,min(1.,float(x)))**(1/2.2))) for x in col)))
raw=struct.pack('<HH',len(pts),len(tri))+b''.join(struct.pack('<hhh',*p) for p in pts)+b''.join(struct.pack('<HHHBBB',*t) for t in tri)
js=os.path.join(ROOT,'src/campus-sculptures-shell.js');rows={}
if os.path.exists(js):
    for l in open(js,encoding='utf8'):
        if l.startswith("  ") and ":'" in l:rows[l.strip().split(':')[0]]=l.strip().rstrip(',')
rows[work.NAME]="%s:'%s'"%(work.NAME,base64.b64encode(raw).decode())
open(js,'w',encoding='utf8').write("// Written by art/sculptures/build.py, do not edit. The three sculptures seen from\n// far away, and close by until the model is there. Numbers: count of points and of\n// triangles, the points in millimetres, then three points and a colour (three bytes) each.\nexport const shells={\n"+',\n'.join('  '+rows[k] for k in sorted(rows))+"\n}\n")
say('far shape',len(pts),'points',len(tri),'triangles',len(raw),'bytes')
np.savez(os.path.join(ROOT,'tmp/living-dhaka/sculptures/work',work.NAME+'-final.npz'),P=P,T=T,N=N,C=C,U=U,see=see)
