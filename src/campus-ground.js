// The walkable campus of the University of Dhaka between the landmark sites:
// ground, lanes, lawns, boundary walls, trees and the outsides of about five
// hundred buildings, with the blocks of other institutes between its parts.
// Everything streams in squares of 128 m, is instanced and is built a little
// per frame. Far from the campus nothing exists.
//
// Shapes come from open map data (public/dhaka/overlay/campus.json, made by
// scripts/compile-campus.mjs). Walls, trees, lamps and doors are our reading.
import * as T from 'three'
import {assetUrl} from './assets.js'
import {ahead} from './build-ahead.js'
import {weather} from './landmark-surfaces.js'
import {area,bounds,cell,cut,edges,extent,onCampus,outside,unpack} from './campus-plan.js'
import {fronts,land,piers} from './campus-land.js'
import {building,hash} from './campus-facades.js'
import {monuments} from './campus-monuments.js'
import {createGround,layer,setSkylight} from './campus-surface.js'
import {createPen,disposeMesh} from './campus-pen.js'
import {createTrees} from './campus-trees.js'
import {createPonds} from './campus-water.js'
import {gate,postOf} from './campus-gates.js'
import {disposeSigns,paintSigns} from './campus-signs.js'
import {createStudents,network} from './campus-people.js'
import {sites as own,showWalls} from './landmark-campus.js'

const {abs,atan2,floor,hypot,max,min,PI}=Math
const reach={Performance:{shell:150,fine:42,shade:0},High:{shell:228,fine:84,shade:46},Ultra:{shell:280,fine:116,shade:74}}
const keyOf=(x,z)=>floor(x/cell)+','+floor(z/cell)

// Rebuilds the file's flat lists as metres, sorted into squares.
export function readCampus(data){
  const cells=new Map()
  const at=(x,z)=>{
    const key=keyOf(x,z)
    if(!cells.has(key)){const [i,j]=key.split(',').map(Number);cells.set(key,{key,i,j,x:i*cell,z:j*cell,base:[],fields:[],ways:[],rims:[],patches:[],kerbs:[],walls:[],mouths:[],buildings:[],lamps:[],points:[],pools:[]})}
    return cells.get(key)
  }
  const tiled=(ring,put)=>{
    const [x0,z0,x1,z1]=bounds(ring)
    for(let i=floor(x0/cell);i<=floor(x1/cell);i++)for(let j=floor(z0/cell);j<=floor(z1/cell);j++){
      const a=i*cell,b=j*cell
      const parts=[p=>p[0]-a,p=>a+cell-p[0],p=>p[1]-b,p=>b+cell-p[1]].reduce((list,side)=>list.flatMap(r=>cut(r,side)),[ring])
      for(const r of parts)if(abs(area(r))>.4)put(at(a+1,b+1),r)
    }
  }
  for(const flat of land)tiled(unpack(flat),(c,r)=>c.base.push(r))
  for(const [k,flat] of data.fields)tiled(unpack(flat),(c,r)=>c.fields.push([data.grounds[k],r]))
  // Long lines are cut in the middle of straight parts, never in a bend.
  const pieces=(ps,put)=>{
    let run=[ps[0]]
    const end=()=>{if(run.length>1){const m=run[floor(run.length/2)],n=run[floor(run.length/2)-1];put(at((m[0]+n[0])/2,(m[1]+n[1])/2),run)}}
    for(let i=1;i<ps.length;i++){
      const a=ps[i-1],b=ps[i],n=max(1,Math.round(hypot(b[0]-a[0],b[1]-a[1])/46))
      for(let s=1;s<n;s++){const p=[a[0]+(b[0]-a[0])*s/n,a[1]+(b[1]-a[1])*s/n];run.push(p);end();run=[p]}
      run.push(b)
    }
    end()
  }
  for(const [k,w,flat] of data.ways)pieces(unpack(flat),(c,ps)=>c.ways.push({surface:data.surfaces[k],w:w/10,ps}))
  for(const flat of data.rims||[])pieces(unpack(flat),(c,ps)=>c.rims.push(ps))
  for(const flat of data.patches||[]){const r=unpack(flat);at(r[0][0],r[0][1]).patches.push(r)}
  const along=(flat,put)=>{const ps=unpack(flat),n=ps.length,loop=ps[0]+''===ps[n-1]+'';for(let i=1;i<n;i++){const a=ps[i-1],b=ps[i],l=hypot(b[0]-a[0],b[1]-a[1]);if(l>.05)put({a,b,l,x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,yaw:atan2(-(b[1]-a[1]),b[0]-a[0]),first:i===1,last:i===n-1,before:ps[i-2]||loop&&ps[n-2],after:ps[i+1]||loop&&ps[1]})}}
  for(const flat of data.kerbs)along(flat,s=>at(s.x,s.z).kerbs.push(s))
  for(const [style,flat] of data.walls)along(flat,s=>at(s.x,s.z).walls.push({...s,style}))
  for(const m of data.mouths)at(m.x/10,m.z/10).mouths.push({...m,x:m.x/10,z:m.z/10,w:m.w/10})
  for(let i=0;i<data.lamps.length;i+=3)at(data.lamps[i]/10,data.lamps[i+1]/10).lamps.push([data.lamps[i]/10,data.lamps[i+1]/10,data.lamps[i+2]/100])
  for(const p of data.points)at(p.x/10,p.z/10).points.push({...p,x:p.x/10,z:p.z/10,yaw:(p.yaw||0)/100})
  for(const [k,flat,ghats=[]] of data.ponds){const ring=unpack(flat),b=bounds(ring);at((b[0]+b[2])/2,(b[1]+b[3])/2).pools.push({pool:!!k,ring,ghats:ghats.map(([x,z,w,red])=>[x/10,z/10,w/10,red])})}
  for(const b of data.buildings){
    const r=b.r.map(unpack),q=bounds(r[0])
    at((q[0]+q[2])/2,(q[1]+q[3])/2).buildings.push({...b,r,area:abs(area(r[0])),...b.d&&{d:{x:b.d[0]/10,z:b.d[1]/10,nx:b.d[2]/1000,nz:b.d[3]/1000,l:b.d[4]/10}},p:(b.p||[]).map(v=>({a:[v[0]/10,v[1]/10],b:[v[2]/10,v[3]/10],w:v[4]/10}))})
  }
  return cells
}

// What a walking person cannot pass, as solid rings. A court or a passage
// must stay open, so such buildings are taken apart into triangles first.
// Porch columns, towers and statues follow from the pen when they are drawn.
export function solidsOf(c){
  const out=[]
  const slab=(x,z,yaw,w,d)=>{const u=Math.cos(yaw),v=Math.sin(yaw);out.push([[-w,-d],[w,-d],[w,d],[-w,d]].map(([a,b])=>[x+u*a+v*b,z-v*a+u*b]))}
  for(const b of c.buildings){
    if(b.r.length===1&&!b.p.length){out.push(b.r[0]);continue}
    const flat=b.r.map(r=>r.map(([x,z])=>new T.Vector2(x,z))),all=b.r.flat()
    for(const t of T.ShapeUtils.triangulateShape(flat[0],flat.slice(1))){
      let parts=[t.map(i=>all[i])]
      for(const q of b.p){
        const l=hypot(q.b[0]-q.a[0],q.b[1]-q.a[1]),way={x:(q.a[0]+q.b[0])/2,z:(q.a[1]+q.b[1])/2,yaw:atan2(q.b[0]-q.a[0],q.b[1]-q.a[1]),w:q.w/2,d:l/2+.6}
        parts=parts.flatMap(p=>outside(p,way))
      }
      out.push(...parts)
    }
  }
  for(const w of c.walls)slab(w.x,w.z,w.yaw,w.l/2,.14)
  for(const m of c.mouths){const h=postOf(m)/2;for(const s of [-1,1])slab(m.x-m.n[1]*s*(m.w/2+h),m.z+m.n[0]*s*(m.w/2+h),atan2(m.n[0],m.n[1]),h,h)}
  for(const p of c.pools)if(p.pool)out.push(p.ring)
  return out
}

// Outline pushed outward, for the paved strip round a house.
function grown(ring,d){
  const n=ring.length,out=[]
  for(let i=0;i<n;i++){
    const a=ring[(i+n-1)%n],b=ring[i],c=ring[(i+1)%n]
    const l=hypot(b[0]-a[0],b[1]-a[1])||1,m=hypot(c[0]-b[0],c[1]-b[1])||1
    const p=[(b[1]-a[1])/l,-(b[0]-a[0])/l],q=[(c[1]-b[1])/m,-(c[0]-b[0])/m],k=1+p[0]*q[0]+p[1]*q[1]
    const s=d/max(.45,k);out.push([b[0]+(p[0]+q[0])*s,b[1]+(p[1]+q[1])*s])
  }
  return out
}

const tints={mujib:0xe6dfcd,zia:0xe6dfcd,ekattor:0xe9e4d8,surja:0xe2d6b8,mohsin:0xe5cf9a,ruqayyah:0xe9e3d3,jagannath:0xdfb7a2,sm:0xe6dcc4,haque:0xe3dcc6}
function wall(p,w){
  const {l,style}=w,h=l/2
  p.with(w.x,0,w.z,w.yaw,()=>{
    const n=max(1,Math.round(l/3.6))
    if(style==='fence'){
      p.box(0,-.06,0,l,.52,.24,0xa9553d,'brick');p.box(0,.46,0,l,.07,.3,0xd8d0bd,'stone')
      for(let i=w.first?0:1;i<=n;i++)p.box(i*l/n-h,.5,0,.09,1.5,.09,0x2f4a42,'metal')
      p.box(0,.74,0,l,.045,.035,0x2f4a42,'metal');p.box(0,1.82,0,l,.045,.035,0x2f4a42,'metal')
      p.fine(()=>{const k=max(1,Math.round(l/.17));for(let i=0;i<k;i++)p.box((i+.5)*l/k-h,.53,0,.022,1.46,.022,0x2f4a42,'metal')})
    }else if(style==='white'){
      p.box(0,-.06,0,l,.78,.22,0xeceae2,'plaster');p.box(0,.7,0,l,.08,.3,0xd8d3c4,'stone')
      for(let i=w.first?0:1;i<=n;i++)p.box(i*l/n-h,-.06,0,.3,1.75,.3,0xeceae2,'plaster')
      p.box(0,1.42,0,l,.05,.04,0xf2f0ea,'metal')
      p.fine(()=>{const k=max(1,Math.round(l/.2));for(let i=0;i<k;i++)p.box((i+.5)*l/k-h,.78,0,.028,.68,.028,0xf2f0ea,'metal')})
    }else{
      const brick=style==='brick',col=brick?0xa9553d:tints[w.group]??[0xe3dcc8,0xdcd3ba,0xe6e2d6][hash(Math.round(w.x/90)+','+Math.round(w.z/90))%3]
      p.old(()=>{
        p.box(0,-.06,0,l,1.84,.22,col,brick?'brick':'plaster')
        for(let i=w.first?0:1;i<=n;i++)p.box(i*l/n-h,-.06,0,.36,1.96,.34,col,brick?'brick':'plaster')
      })
      p.box(0,1.78,0,l+.1,.1,.34,brick?0xd9d1bd:0xcfc8b6,'stone')
      p.box(0,-.06,0,l+.02,.42,.27,brick?0x8b4331:0x9b8f7c,'plaster')
    }
  })
}

export const inPier=(x,z,room=0)=>piers.some(([a,b,w,d,yaw])=>{
  const c=Math.cos(yaw),s=Math.sin(yaw),u=x-a,v=z-b
  return hypot(max(0,abs(c*u-s*v)-w/2),max(0,abs(s*u+c*v)-d/2))<=room
})

let halo
function glow(){
  if(halo)return halo
  const page=document.createElement('canvas');page.width=page.height=64
  const c=page.getContext('2d'),g=c.createRadialGradient(32,32,1,32,32,31)
  g.addColorStop(0,'rgba(255,226,170,.85)');g.addColorStop(.4,'rgba(255,205,130,.32)');g.addColorStop(1,'rgba(255,190,110,0)')
  c.fillStyle=g;c.fillRect(0,0,64,64)
  halo=new T.MeshBasicMaterial({map:new T.CanvasTexture(page),transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:true,opacity:0})
  halo.name='Campus lamp light'
  return halo
}
const disc=new T.PlaneGeometry(11,11).rotateX(-PI/2)

export function createCampus(g,scene,cam){
  const city=g.city
  if(!city?.footpaths||!g.landmarks)return {}
  // Shops, backdrop blocks and street stalls keep off campus ground. Small
  // things are judged by their middle, a house also by its corners.
  const taken=city.reserved
  city.reserved=(x,z,r=0)=>{
    if(taken?.(x,z,r))return true
    if(x<extent[0]-r||x>extent[2]+r||z<extent[1]-r||z>extent[3]+r)return false
    if(onCampus(x,z)||r<4&&fronts.some(([a,b,w])=>(a/10-x)**2+(b/10-z)**2<(w/10+r)**2))return true
    if(r>3)for(let i=0;i<8;i++){const a=i*PI/4;if(onCampus(x+Math.cos(a)*r*.62,z+Math.sin(a)*r*.62))return true}
    return false
  }
  // The arch over Nilkhet Road stands with three piers in the street.
  if(piers.length){
    const drive=city.surface,[ax,az]=piers[0]
    city.surface=(x,z,extra=0,clearance=max(0,-extra))=>(x-ax)**2+(z-az)**2<400&&inPier(x,z,clearance+.12)?null:drive(x,z,extra,clearance)
  }
  // Every plot is tied to the street by a straight corridor in which nothing
  // else counts. On the campus it would run through other houses, so lanes
  // and gates lead to these plots instead.
  for(const {id} of own){const s=g.landmarks.byId?.get(id);if(s)s.path=()=>false}
  showWalls()
  for(const [id,x,z] of [['modhu',-655,2825.7],['ducsu',-655,2852],['library',-567,2908]]){
    const s=g.landmarks.byId?.get(id)
    if(!s)continue
    const dx=x-s.entry.x,dz=z-s.entry.z,len=dx*dx+dz*dz
    s.path=(a,b,extra=0)=>{const u=a-s.entry.x,v=b-s.entry.z,t=len?min(1,max(0,(dx*u+dz*v)/len)):0;return (u-t*dx)**2+(v-t*dz)**2<(extra+2.3)**2}
  }
  let cells=null,trees=null,loading=null,failed=0,wait=0,solids=null,ready=false,lines=null,net=null,people=null,made=0
  const gap=(c,x,z)=>hypot(max(c.x-x,0,x-c.x-cell),max(c.z-z,0,z-c.z-cell))
  const away=(x,z)=>hypot(max(extent[0]-x,0,x-extent[2]),max(extent[1]-z,0,z-extent[3]))

  async function load(){
    const r=await fetch(assetUrl('dhaka/overlay/campus.json'))
    if(!r.ok)throw Error('Could not load the campus map')
    const data=await r.json()
    cells=readCampus(data);trees=createTrees(scene,data.trees)
    // Students keep to their own ground, not to the compounds beside it.
    lines=data.ways.filter(w=>!w[3]).map(([k,w,flat])=>({surface:data.surfaces[k],w:w/10,ps:unpack(flat)}))
  }
  function* fence(){
    const release=[]
    let n=0
    for(const c of cells.values()){
      const rings=solidsOf(c);rings.push(...trees.trunks((x,z)=>x>=c.x&&x<c.x+cell&&z>=c.z&&z<c.z+cell))
      release.push(city.footpaths.register([],rings.map(r=>r.map(([x,y])=>({x,y})))))
      if(++n%6===0)yield
    }
    solids=()=>{for(const f of release)f()};ready=true
  }
  function* shell(c){
    const ground=createGround(),pen=createPen('shell'),node=new T.Group(),middle=new T.Vector3(c.x+cell/2,6,c.z+cell/2),sphere=new T.Sphere(middle,cell*.71+26)
    node.name='Campus '+c.key
    for(const r of c.base)ground.polygon(r,layer.earth,'earth')
    // Squares cut the lawns, and there the grass goes on.
    const along=(v,w)=>abs(v-w)<.02,cutLine=(a,b)=>[c.x,c.x+cell].some(v=>along(a[0],v)&&along(b[0],v))||[c.z,c.z+cell].some(v=>along(a[1],v)&&along(b[1],v))
    for(const [k,r] of c.fields){
      const kind=k==='yard'?'concrete':k==='wood'?'leaves':k
      ground.polygon(r,layer[k]??layer.lawn,kind)
      if(k==='lawn'||k==='wood'||k==='field')ground.verge(r,layer.verge,kind,cutLine)
    }
    for(const ps of c.rims)ground.fringe(ps,layer.verge,'lawn')
    // Corners between carriageways that no pavement of the street reaches.
    for(const r of c.patches)ground.polygon(r,-.03,'concrete',0xc4bba8)
    yield
    for(const b of c.buildings)if(b.f!=='platform'&&b.f!=='dome'){
      // A paved strip round the house, and grass in the middle of a court.
      const courts=b.r.slice(1).map(r=>area(r)<0?r:[...r].reverse()),lawns=courts.map(r=>grown(r,1.7))
      ground.polygon([grown(b.r[0],b.area>300?1.15:.7),...lawns],layer.apron,'concrete')
      for(const r of lawns)ground.polygon(r,layer.lawn,'lawn')
    }
    for(const w of c.ways)if(w.surface!=='corridor')ground.strip(w.ps,w.w,layer.path,w.surface==='lane'?'lane':w.surface==='earth'?'earth':'brick')
    // The pavement of the street ends in the air on its far side. A kerb
    // closes it, lowered to a ramp where a way leads through.
    for(const s of c.kerbs)kerb(ground,s)
    for(const m of c.mouths)ramp(ground,m)
    yield
    for(const q of c.pools)if(q.pool)basin(ground,pen,q)
    for(const w of c.walls)wall(pen,w)
    for(const m of c.mouths)gate(pen,m)
    for(const l of c.lamps)lamp(pen,l)
    for(const m of c.points)pen.with(m.x,0,m.z,m.yaw,()=>monuments[m.draw]?.(pen,m))
    yield
    let n=0
    for(const b of c.buildings){building(pen,b);if(++n%3===0)yield}
    for(const [rings,y,k,tint] of pen.decks)ground.polygon(rings,y,k,tint)
    for(const [points,k,tint] of pen.roofs)ground.face(points,k,tint)
    yield
    const mesh=ground.mesh(sphere)
    if(mesh)node.add(mesh)
    for(const q of c.pools)if(!q.pool)node.add(...createPonds(q,scene))
    yield true
    yield* pen.meshes(node,sphere)
    if(c.lamps.length){
      const m=new T.InstancedMesh(disc,glow(),c.lamps.length),one=new T.Matrix4()
      c.lamps.forEach(([x,z,yaw],i)=>m.setMatrixAt(i,one.makeTranslation(x-Math.cos(yaw)*.5,layer.edge-.02,z+Math.sin(yaw)*.5)))
      m.boundingSphere=sphere.clone();m.name='Campus lamp pools';m.renderOrder=3;m.layers.set(1);m.visible=lit>.03
      node.add(m);c.pools2=m
    }
    const signs=yield* paintSigns(pen.signs)
    if(signs){node.add(signs);c.signs=signs}
    if(pen.blocks.length)c.release=city.footpaths.register([],pen.blocks.map(r=>r.map(([x,y])=>({x,y}))))
    c.node=node;c.cast=undefined;made++;scene.add(node)
  }
  function* fine(c){
    const pen=createPen('fine'),sphere=new T.Sphere(new T.Vector3(c.x+cell/2,6,c.z+cell/2),cell*.71+26),node=new T.Group()
    for(const w of c.walls)wall(pen,w)
    for(const m of c.mouths)gate(pen,m)
    for(const m of c.points)pen.with(m.x,0,m.z,m.yaw,()=>monuments[m.draw]?.(pen,m))
    yield
    let n=0
    for(const b of c.buildings){building(pen,b);if(++n%2===0)yield}
    yield* pen.meshes(node,sphere)
    node.name='Campus details '+c.key;c.detail=node;made++;scene.add(node)
  }
  function drop(c,part){
    const node=c[part]
    if(!node)return
    node.removeFromParent();made--
    for(const m of [...node.children]){
      if(m===c.signs){disposeSigns(m);c.signs=null}
      else if(m===c.pools2){m.removeFromParent();m.dispose();c.pools2=null}
      else disposeMesh(m)
    }
    if(part==='node'){c.release?.();c.release=null}
    c[part]=null
  }
  function clear(){
    if(!cells)return
    for(const c of cells.values()){drop(c,'node');drop(c,'detail')}
    people?.dispose();people=null
    trees.dispose();solids?.();solids=null;ready=false
  }
  let lit=-1
  function lights(){
    setSkylight(scene.environmentIntensity??.78)
    const v=weather.value,power=v.x*v.z
    if(abs(power-lit)<.004)return
    lit=power;glow().opacity=.62*power
    for(const c of cells.values())if(c.pools2)c.pools2.visible=power>.03
  }
  function update(dt){
    people?.update(dt)
    wait-=dt
    if(wait>0)return
    wait=.2
    const {x,z}=g.pos,d=away(x,z)
    // A square that was still being built when the player was carried off is
    // finished a moment later, so it counts as well.
    if(d>560){if(d>860&&(ready||made))clear();return}
    if(!cells){
      if(!loading&&failed<4)loading=load().catch(e=>{failed++;wait=4;console.warn(e.message)}).finally(()=>{loading=null})
      return
    }
    if(!ready)ahead('campus solids',fence,true)
    else if(!net&&d<120)ahead('campus ways',function*(){net=yield* network(lines,[...cells.values()].flatMap(c=>c.buildings).filter(b=>b.d&&b.g!=='beside').map(b=>b.d))},-1)
    const quality=g.settings.quality,r=reach[quality]||reach.High
    // Students come with the ground they walk on and go when it is far behind.
    if(!people&&net&&ready&&d<60)people=createStudents(g,scene,cam,{net,buildings:[...cells.values()].flatMap(c=>c.buildings)})
    else if(people&&d>190){people.dispose();people=null}
    trees.update(x,z,quality)
    for(const c of cells.values()){
      const q=gap(c,x,z)
      if(q<r.shell&&!c.node)ahead('campus '+c.key,()=>shell(c),q<34?true:q<120?false:-1)
      else if(c.node&&q>r.shell+48)drop(c,'node')
      if(q<r.fine&&c.node&&!c.detail)ahead('campus details '+c.key,()=>fine(c),q<10)
      else if(c.detail&&q>r.fine+30)drop(c,'detail')
      if(c.node){
        const cast=q<r.shade
        if(c.cast!==cast){c.cast=cast;for(const m of c.node.children)if(m.userData.level==='shell')m.castShadow=cast}
        if(c.signs)c.signs.visible=q<r.fine+60
      }
    }
    lights()
  }
  return {
    update,
    reset(){wait=0;people?.clear()},
    // Every plot has a host who greets visitors. Not beside the graves.
    clears:person=>!!person.host&&person.a?.id==='dumosque',
    get ready(){return ready},
    get state(){
      const {x,z}=g.pos,r=reach[g.settings.quality]||reach.High,all=cells?[...cells.values()]:[]
      return {ready,away:away(x,z)>560,squares:all.filter(c=>c.node).length,details:all.filter(c=>c.detail).length,trees:trees?.shown??0,students:people?.crowd.size??0,
        pending:all.filter(c=>gap(c,x,z)<r.shell&&!c.node||gap(c,x,z)<r.fine&&!c.detail).length}
    }
  }
}

const kerbTop=.142
function kerb(ground,s){
  // Campus lies to the left of the line or to the right of it. Ask the map.
  const u=(s.b[0]-s.a[0])/s.l,v=(s.b[1]-s.a[1])/s.l,side=onCampus(s.x-v*.8,s.z+u*.8)?1:-1,nx=-v*side,nz=u*side
  // In a bend two pieces meet on the line that halves the angle. Otherwise
  // the dark ground below the city shows in the wedge between them.
  const miter=(a,b)=>{
    const l=a&&b?hypot(b[0]-a[0],b[1]-a[1]):0;if(l<.05)return [nx,nz]
    const mx=-(b[1]-a[1])/l*side,mz=(b[0]-a[0])/l*side,k=1+mx*nx+mz*nz
    return k<.5?[nx,nz]:[(mx+nx)/k,(mz+nz)/k]
  }
  const ends=new Map([[s.a,miter(s.before,s.a)],[s.b,miter(s.b,s.after)]])
  const p=(q,o,y)=>{const [mx,mz]=ends.get(q);return [q[0]+mx*o,y,q[1]+mz*o]}
  // It slips under the slabs, whose edge is up to half a metre away.
  ground.face([p(s.a,-.62,.112),p(s.b,-.62,.112),p(s.b,-.08,kerbTop),p(s.a,-.08,kerbTop)],'concrete',0xd6d1c5)
  ground.face([p(s.a,-.08,kerbTop),p(s.b,-.08,kerbTop),p(s.b,.12,kerbTop),p(s.a,.12,kerbTop)],'concrete',0xe6e2d8)
  ground.upright(p(s.a,.12,0),p(s.b,.12,0),-.06,kerbTop,[nx,nz],'concrete',0xcfcac0)
  // Where two streets meet the slabs leave a gap. Beaten earth shows there.
  ground.face([p(s.a,0,-.05),p(s.b,0,-.05),p(s.b,-3.3,-.03),p(s.a,-3.3,-.03)],'concrete',0xc4bba8)
}
// Slopes on both sides of the pavement, so a gate looks used by wheels.
function ramp(ground,m){
  if(!m.lane&&!m.mapped)return
  // Find the outer edge of the pavement in front of the gate.
  let t=0
  while(t<4.2&&onCampus(m.x+m.n[0]*t,m.z+m.n[1]*t))t+=.1
  if(t>4)return
  const h=min(3.2,m.w/2),[nx,nz]=m.n,ux=-nz,uz=nx
  const p=(s,o,y)=>[m.x+ux*s*h+nx*(t+o),y,m.z+uz*s*h+nz*(t+o)]
  ground.face([p(-1,.02,kerbTop+.004),p(1,.02,kerbTop+.004),p(1,-1.3,-.012),p(-1,-1.3,-.012)],'concrete',0xd9d4c8)
}

function lamp(p,[x,z,yaw]){
  p.with(x,0,z,yaw,()=>{
    p.box(0,-.05,0,.19,.5,.19,0x25332f,'metal');p.box(0,.4,0,.085,3.27,.085,0x25332f,'metal')
    p.box(-.28,3.62,0,.62,.05,.05,0x25332f,'metal');p.box(-.52,3.54,0,.38,.1,.24,0x25332f,'metal');p.box(-.52,3.41,0,.3,.14,.18,0xffeec4,'light')
  })
}

// The swimming pool has a raised coping. Ponds are in campus-water.js.
function basin(ground,p,{ring}){
  for(const e of edges(area(ring)>0?ring:[...ring].reverse()))p.with(e.x,0,e.z,e.yaw,()=>p.box(0,-.05,.3,e.l+.6,.2,.6,0xd9d6ca,'tile'))
  ground.polygon(ring,-.02,'stone',0x9fe4ee)
}
