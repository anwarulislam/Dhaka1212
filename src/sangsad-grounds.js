// Everything round the Assembly building that is seen from far away: the lake,
// the great lawn, the drives, trees, lamps and the avenue fence.
import * as T from 'three'
import {mason,straight,mortar,outline} from './sangsad-mason.js'
import {leafGeometry,leafMaterial} from './landmark-leaves.js'
import {trackDistance} from './metro-corridor.js'
import {lake,drives,gates,front,back,sides,lawn,strip,plaza,inner,corner,flank,kerbs,kerbside,skirts,yard,quarter,shore,farShore,promenade,park,fields,hostels,shut,inside,edgeDistance,toWorld} from './sangsad-map.js'

// The city's air is thick so that streets can stream. A building 135 m wide on
// an open lawn is seen from much further, so all of the precinct uses less.
export const haze=.29

const turf=0x587037,asphalt=0x484743,tile=0x8a8172,kerb=0xb9b3a5
const [west,eastern]=sides,[far,east]=lawn

// Where the pavement of the sheets below lies, and where any of them does on
// ground that no plot covers.
export const paved=(u,v)=>kerbside.some(p=>inside(p,u,v))
export const laid=(u,v)=>paved(u,v)||(u<-396||u>east)&&inside(yard,u,v)
export function* ground(){
  const m=mason()
  m.sheet(yard,0,'grass',turf,{holes:[lake]});for(const f of fields)m.sheet(f,.02,'soil',0x8f8259)
  yield
  for(const p of kerbside)m.sheet(p,.015,'paving',tile)
  for(const line of kerbs)for(const p of skirts(line,paved))m.sheet(p,-.035,'paving',tile)
  m.sheet(quarter,-.045,'grass',0x5b6b39);m.sheet(promenade,-.035,'paving',tile);m.sheet(park,-.0475,'grass',0x5b6b39)
  // Drives over the lawn. Each piece ends square, so corners need a patch.
  for(const [k,{w,line,low}] of drives.entries())for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[p,q]=line[i],l=Math.hypot(p-a,q-b),x=(q-b)/l*w/2,z=-(p-a)/l*w/2,y=low?-.024+k*.001:.03+k*.004,edge=low?.02:.1
    const side=(d,h)=>[[a+x*d,h,b+z*d],[p+x*d,h,q+z*d]]
    const [A,B]=side(1,y),[C,D]=side(-1,y)
    m.quad(...(up(A,B,D)?[A,B,D,C]:[C,D,B,A]),'plain',asphalt)
    for(const d of [-1,1]){
      const e=side(d,edge),f=side(d*1.07,edge),r=up(e[0],e[1],f[1])?[e[0],e[1],f[1],f[0]]:[f[0],f[1],e[1],e[0]]
      m.quad(...r,'marble',kerb)
    }
  }
  // Brick apron before the steps, and beds of marigold along the lawn.
  m.sheet([[-63,222],[64,222],[64,232],[-63,232]],.02,'paving',0x8c5344)
  yield
  for(const [a,b] of [...outline(lake),...shore.slice(1).map((p,i)=>[shore[i],p])]){
    // Going round the water its bank faces inwards, a low edge of stone.
    const l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.3)continue
    const nx=-(b[1]-a[1])/l*.42,nz=(b[0]-a[0])/l*.42
    m.quad([a[0],.17,a[1]],[b[0],.17,b[1]],[b[0]-nx,.17,b[1]-nz],[a[0]-nx,.17,a[1]-nz],'marble',kerb,{n:[0,1,0]})
    m.quad([b[0]-nx,-.3,b[1]-nz],[a[0]-nx,-.3,a[1]-nz],[a[0]-nx,.17,a[1]-nz],[b[0]-nx,.17,b[1]-nz],'concrete',0xffffff,{shade:.7})
    m.quad([a[0],0,a[1]],[b[0],0,b[1]],[b[0],.17,b[1]],[a[0],.17,a[1]],'marble',kerb,{shade:.8})
  }
  yield
  for(const [x,w] of [[-88,30],[-52,30],[-16,30],[20,30],[56,30]]){
    const v=front(x+w/2)-9
    m.box(x+w/2,0,v,w,.16,2.6,'soil',0x5b4a35)
    m.box(x+w/2,.16,v,w-.3,.26,2.2,'flowers',0xffffff)
  }
  return m
}
const up=(a,b,d)=>(b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2])>0

// ----- trees -----
const between=(a,b,step)=>{const n=Math.max(1,Math.round((b-a)/step));return Array.from({length:n+1},(_,i)=>a+(b-a)*i/n)}
const wobble=(i,k)=>Math.sin(i*12.9898+k*78.233)*43758.5453%1
export function planting(){
  const palms=[],trees=[]
  // Date palms line the plaza and stand along the avenue end of the lawn.
  for(const x of [-91,90])for(const z of between(136,232,8.7))palms.push([x,z,7.4+wobble(z,x)*.9])
  for(const x of between(-96,90,15.5))palms.push([x,front(x)-14.5,7.9+wobble(x,3)*.9])
  // Rain trees and krishnachura shade the drives and the edges of the lawns.
  for(const u of [-113,106])for(const d of [-7.4,7.4])for(const z of between(262,front(u)-16,13.5))trees.push([u+d,z,9.6+2*wobble(z,d)])
  for(const x of between(-380,-136,15))trees.push([x,front(x)-4.6+wobble(x,1)*1.2,9.2+1.8*wobble(x,2)])
  for(const x of between(128,332,15))trees.push([x,front(x)-4.6+wobble(x,1)*1.2,9.2+1.8*wobble(x,2)])
  for(const x of [...between(-384,-128,17),...between(120,334,17)])trees.push([x,138+wobble(x,5)*3,10+2.2*wobble(x,6)])
  for(const x of between(-384,372,16.5))trees.push([x,back+5+wobble(x,7)*2,9.6+2*wobble(x,8)])
  for(let i=0;i<130;i++){
    const x=-380+wobble(i,11)*190-190+Math.abs(wobble(i,17))*560,z=-90+wobble(i,13)*150
    trees.push([x,z,9+3*wobble(i,19)])
  }
  // The east side: two loose rows where the map has a wood, and a few by the
  // fence. The viaduct of the metro crosses this corner of the lawn.
  for(const z of between(-226,106,14.4))trees.push([459+4*Math.sign(wobble(z,9)),z,9.6+2*wobble(z,8)])
  for(const z of between(150,390,20))trees.push([474-(z-150)*.012+wobble(z,3),z,9.2+1.8*wobble(z,4)])
  for(const x of between(356,452,16))trees.push([x,411.6+wobble(x,1)*1.2,9.2+1.8*wobble(x,2)],[x,137+wobble(x,5)*3,10+2.2*wobble(x,6)])
  // The western corner: along Mirpur Road, by the lake, and a small wood.
  for(const x of between(-450,-396,13.5))trees.push([x,front(x)-4.6+wobble(x,1)*1.2,9.2+1.8*wobble(x,2)])
  for(const x of between(-474,-402,18))trees.push([x,139.5+wobble(x,5)*2,10+2.2*wobble(x,6)],[x,back+5.4+wobble(x,7)*2,9.6+2*wobble(x,8)])
  for(const t of between(.04,.96,.085)){const [a,b]=corner[1],[p,q]=corner[2];trees.push([a+(p-a)*t+5.6+wobble(t,3),b+(q-b)*t-2.4,9.4+2*wobble(t,4)])}
  for(let i=0;i<8;i++)trees.push([-520+wobble(i,31)*17,166+wobble(i,37)*20,9+3*wobble(i,41)])
  const railway=(x,z)=>{const p=toWorld(x,z);return trackDistance(p.x,p.z,10)<10}
  const dry=([x,z])=>inside(yard,x,z)&&edgeDistance(yard,x,z)>2.9&&!(inside(lake,x,z)||edgeDistance(lake,x,z)<3)&&!built(x,z)&&!(x>380&&railway(x,z))
  // Outside, along the road to the west gate and the lane beside the fence. Then
  // across Lake Road, by the crescent lake, in a row along its far shore, and
  // two loose rows behind that, so that the park closes the view over the water.
  const along=(deep,step,loose=0)=>farShore.slice(1).flatMap(([p,q],i)=>{
    const [a,b]=farShore[i],l=Math.hypot(p-a,q-b)
    return between(8,l-8,step).map((t,k)=>{const d=deep+loose*wobble(i*9+k,61),s=(t+loose*wobble(i*9+k,67))/l;return [a+(p-a)*s+(q-b)/l*d,b+(q-b)*s-(p-a)/l*d]})
  })
  const row=[...along(5,17),...[...along(27,21,4),...along(49,23,5)].filter(([x])=>Math.abs(x-4)>13)]
  const beside=[...between(-578,-506,12).map(x=>[x,125]),...between(-576,-550,13).map(x=>[x,141.4]),...between(-236,106,19).map(z=>[-500.6,z]),
    ...[-108,-79,-50,50,79,108].map(x=>[x,-283.2]),...row]
    .map(([x,z],i)=>[x+wobble(i,51),z+wobble(i,53),9.2+2*wobble(i,59),z<back?2:0])
  // The last number is 1 behind the hedge, where nobody can walk into a tree, and
  // 2 north of Lake Road.
  return {palms:palms.filter(dry),trees:[...trees.filter(dry).map(([x,z,h])=>[x,z,h,z<inner?1:0]),...beside]}
}
// Keep trunks off the drives, the plazas and the hostels.
function built(x,z){
  if(x>-46&&x<50&&z<-78&&z>-166)return true
  if(x>90&&x<370&&z>-172&&z<108||x>-420&&x<-86&&z>40&&z<86)return true
  if(x<-190&&x>-370&&z>-162&&z<26&&edgeDistance([[-341.5,-137],[-210.5,-5.5]],x,z)<30)return true
  if(x>-86&&x<85&&z>110&&z<234)return true
  if(x>348&&x<445&&z>-240&&z<-164)return true
  // The low houses and the playing fields.
  if(fields.some(f=>inside(f,x,z))||hostels.some(h=>h.low&&(inside(h.p,x,z)||edgeDistance(h.p,x,z)<5)))return true
  return drives.some(({w,line})=>line.some((p,i)=>i&&edgeDistance([line[i-1],p],x,z)<w/2+1.6))
}
function crown(bunches){
  const one=leafGeometry(),n=one.attributes.position.count,parts=[]
  for(const [x,y,z,s,t] of bunches){
    const g=one.clone();g.scale(s,s*.94,s);g.rotateY(t);g.translate(x,y,z);parts.push(g)
  }
  const g=new T.BufferGeometry()
  for(const [k,size] of [['position',3],['normal',3],['color',3],['uv',2]]){
    const all=new Float32Array(n*size*parts.length)
    parts.forEach((p,i)=>all.set(p.attributes[k].array,i*n*size))
    g.setAttribute(k,new T.BufferAttribute(all,size))
  }
  const index=[];parts.forEach((p,i)=>{for(const v of p.index.array)index.push(v+i*n)})
  g.setIndex(index)
  return g
}
// A date palm carries a round head of long feathers, the oldest hanging. Each
// is a folded strip with its leaflets cut out of a drawing.
let feathers
function feather(){
  if(feathers!==undefined||typeof document==='undefined')return feathers??null
  const page=document.createElement('canvas');page.width=128;page.height=512
  const c=page.getContext('2d')
  c.lineCap='round'
  for(let i=0;i<58;i++)for(const s of [-1,1]){
    const y=500-i*8.3,l=58*Math.sin(Math.PI*Math.min(1,.16+i/66)),lean=15+i*.32
    c.strokeStyle=['#b9c98d','#a7bb7a','#c8d3a0','#97ad6c'][(i*3+(s>0?1:0))%4];c.lineWidth=3.6
    c.beginPath();c.moveTo(64,y);c.quadraticCurveTo(64+s*l*.5,y-lean*.35,64+s*l,y-lean);c.stroke()
  }
  c.strokeStyle='#d3c993';c.lineWidth=5;c.beginPath();c.moveTo(64,511);c.lineTo(64,14);c.stroke()
  feathers=new T.CanvasTexture(page);feathers.colorSpace=T.SRGBColorSpace;feathers.anisotropy=2
  return feathers
}
function frond(count){
  const p=[],c=[],index=[],n=[],uv=[],tint=new T.Color()
  for(let i=0;i<count;i++){
    const age=i/(count-1),a=i*2.39996,dx=Math.cos(a),dz=Math.sin(a),l=.33+.05*Math.sin(i*1.7)
    // Young feathers stand up, the oldest droop against the trunk.
    const rise=1.15-1.75*age,fall=.55+.35*age
    let x=0,y=.975,t0=rise
    for(let k=0;k<=5;k++){
      const t=k/5,w=.062*(1-t*.35)
      if(k){const s=l/5;t0=rise-fall*t*1.5;x+=Math.cos(t0)*s;y+=Math.sin(t0)*s}
      for(const s of [-1,0,1]){
        p.push(dx*x-dz*w*s,y-Math.abs(s)*w*.42,dz*x+dx*w*s);n.push(dx*.35,.94,dz*.35);uv.push(.5+s*.5,t)
        tint.setHex(age>.86?0xb09a62:0x8fa866).multiplyScalar(.62+.5*t+(s?0:.12));c.push(tint.r,tint.g,tint.b)
      }
      if(k)for(const s of [0,1]){const q=i*18+k*3+s;index.push(q-3,q-2,q+1,q-3,q+1,q)}
    }
  }
  const g=new T.BufferGeometry()
  for(const [k,v,size] of [['position',p,3],['normal',n,3],['color',c,3],['uv',uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(v,size))
  g.setIndex(index)
  return g
}
const clearer=(mat,key,thin)=>{
  mat.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <fog_vertex>','#ifdef USE_FOG\nvFogDepth=-mvPosition.z*'+haze+';\n#endif')
    // A thin leaf glows when the sun is behind it, so both sides count as lit.
    if(thin)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
  }
  mat.customProgramCacheKey=()=>key
  return mat
}
let foliage,fronds
// Only trees within a hundred metres can throw a shadow into the shadow map,
// even when the sun is low. With the nearest first in the list
// the others can be left out there.
const few=(_,o)=>{o.count=o.userData.near},many=(_,o)=>{o.count=o.userData.trees.length}
export function nearest(group,u,v,reach=96){
  for(const o of group.children){
    const {trees}=o.userData
    let near=0
    for(const t of trees)if((t.d=Math.hypot(t.x-u,t.z-v))<reach)near++
    trees.sort((a,b)=>a.d-b.d)
    for(let i=0;i<trees.length;i++){o.setMatrixAt(i,trees[i].matrix);if(trees[i].tint)o.setColorAt(i,trees[i].tint)}
    o.userData.near=near;o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true
  }
}
export function grove(quality,plants=planting()){
  foliage??=clearer(leafMaterial().clone(),'precinct-leaves')
  fronds??=clearer(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:feather(),alphaTest:feather()?.42:0}),'precinct-fronds',true)
  const low=quality==='Performance',{palms,trees}=plants,node=new T.Group(),stem=mason(),bole=mason()
  stem.tube(0,0,0,.031,.1,'bark',0x6f5d47,{n:8,top:.0235,cap:false});stem.tube(0,.1,0,.0235,.76,'bark',0x7b684f,{n:8,top:.0225,cap:false})
  stem.tube(0,.86,0,.0225,.125,'bark',0x8b7446,{n:8,top:.037,cap:false})
  // A trunk that tapers into the crown, with limbs as thick as arms.
  bole.tube(0,0,0,.036,.08,'timber',0x6a5a49,{n:7,top:.027,cap:false});bole.tube(0,.08,0,.027,.36,'timber',0x6a5a49,{n:7,top:.02,cap:false})
  for(const [x,z,y] of [[.17,.06,.7],[-.13,.15,.74],[-.07,-.17,.7],[.03,.02,.84]]){
    const n=5,r0=.015,r1=.006,from=.4
    for(let i=0;i<n;i++){
      const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2,p=(q,r,t)=>[x*t+r*Math.cos(q),from+(y-from)*t,z*t+r*Math.sin(q)]
      bole.quad(p(b,r0,0),p(a,r0,0),p(a,r1,1),p(b,r1,1),'timber',0x6a5a49,{n:[[Math.cos(b),0,Math.sin(b)],[Math.cos(a),0,Math.sin(a)],[Math.cos(a),0,Math.sin(a)],[Math.cos(b),0,Math.sin(b)]]})
    }
  }
  const bunches=low?[[0,.76,0,.33,0],[.15,.66,.06,.24,1.4],[-.14,.68,-.08,.24,2.9]]:
    [[0,.82,0,.25,0],[.2,.7,.07,.22,1.1],[-.13,.73,.17,.21,2.3],[-.09,.69,-.2,.22,3.3],[.12,.76,-.14,.2,4.4],[-.21,.66,.0,.19,5.2]]
  const ob=new T.Object3D()
  const put=(list,geo,mat,tints,seed)=>{
    const mesh=new T.InstancedMesh(geo,mat,list.length),trees=[]
    for(const [i,[x,z,h]] of list.entries()){
      ob.position.set(x,0,z);ob.rotation.set(0,i*2.4+seed,0);ob.scale.set(h*(1+.12*wobble(i,seed)),h,h*(1+.12*wobble(i,seed+1)));ob.updateMatrix()
      trees.push({x,z,d:0,matrix:ob.matrix.clone(),tint:tints&&new T.Color(tints[i%tints.length])})
      mesh.setMatrixAt(i,ob.matrix)
      if(tints)mesh.setColorAt(i,trees[i].tint)
    }
    mesh.userData.trees=trees;mesh.userData.near=trees.length;mesh.onBeforeShadow=few;mesh.onAfterShadow=many
    mesh.computeBoundingSphere();node.add(mesh)
    return mesh
  }
  // Performance leaves some out, but none that still has a trunk to walk into.
  const tall=low?trees.filter((t,i)=>t[3]!==1||i%2):trees
  put(palms,stem.geometry(),mortar(haze),null,1);put(palms,frond(low?20:34),fronds,null,1)
  // The trees by the crescent lake are meshes of their own, in two halves, which
  // are skipped whenever the camera looks elsewhere or stands far off.
  const wood=bole.geometry(),leaves=crown(bunches)
  for(const part of [tall.filter(t=>t[3]!==2),tall.filter(t=>t[3]===2&&t[0]<4),tall.filter(t=>t[3]===2&&t[0]>=4)])if(part.length){
    put(part,wood,mortar(haze),null,2);put(part,leaves,foliage,[0x5f8a45,0x6d9549,0x587f3f,0x7b9a50,0x638c4c,0x537a3c],2)
  }
  return node
}

// ----- the fence -----
// Pickets are only modelled near the player. Further off the low wall and the
// posts stand for the whole.
export const bay=3.05
export function* fence(){
  const m=mason()
  for(const [i,[x,z,yaw]] of bays().entries()){
    // One bay with its concrete post.
    m.with(x,0,z,yaw,()=>{
      const w=bay/2,d=.12,h=.5,col=0x83493c
      m.quad([-w,0,d],[w,0,d],[w,h,d],[-w,h,d],'brick',col);m.quad([w,0,-d],[-w,0,-d],[-w,h,-d],[w,h,-d],'brick',col)
      m.quad([-w,h,d],[w,h,d],[w,h,-d],[-w,h,-d],'brick',col)
      m.box(-w,0,0,.2,2.15,.26,'plain',0xc4bfb1)
    })
    if(i%60===59)yield
  }
  yield
  // A clipped hedge along the inner drive, with a bar where a lane goes through.
  const lanes=[-374,-237,265.7]
  for(const [a,b] of [[west+1,lanes[0]-3.2],[lanes[0]+3.2,lanes[1]-3.2],[lanes[1]+3.2,-87],[86,lanes[2]-3.2],[lanes[2]+3.2,479]]){
    const n=Math.round((b-a)/7),l=(b-a)/n
    for(let i=0;i<n;i++){const u=a+(i+.5)*l;m.box(u,0,inner,l,1.02+.07*wobble(u,1),.86+.08*wobble(u,2),'grass',0x31502a)}
  }
  for(const u of lanes){
    for(const s of [-1,1])m.box(u+s*3,0,inner,.16,1.1,.16,'metal',0xd7d2c4)
    m.box(u,.92,inner,6,.09,.07,'metal',0xb8453a);m.box(u,.5,inner,6,.05,.05,'metal',0xd7d2c4)
  }
  return m
}
export function pickets(){
  const m=mason()
  for(const y of [.72,1.86])m.box(0,y,0,bay-.2,.045,.045,'metal',0xb9bfb8)
  for(let i=0;i<14;i++){
    const x=-bay/2+.3+i*(bay-.46)/13
    m.box(x,.5,0,.032,1.52,.032,'metal',0xcfd2c8);m.box(x,2.02,0,.05,.09,.05,'metal',0xcfd2c8)
  }
  return m.geometry()
}
export const bays=()=>{
  const list=[]
  for(let u=far;u<east-bay/2;u+=bay)if(!gates.some(g=>Math.abs(u+bay/2-g.u)<g.w/2+1.6)){
    const a=front(u),b=front(u+bay);list.push([u+bay/2,(a+b)/2,Math.atan2(-(b-a),bay)])
  }
  // Everywhere else the bays are squeezed a little to fit each piece between
  // two corners or shut gates.
  const [north,lane,left,right]=shut,pair=line=>line.slice(1).map((p,i)=>[line[i],p])
  const beside=(u,v)=>flank[0][0]+(flank[1][0]-flank[0][0])*(v-back)/(flank[1][1]-back)
  const lines=[[[west,back],[north[0]-5.5,back]],[[north[0]+5.5,back],[lane[0]-5.5,back]],[[lane[0]+5.5,back],flank[0]],
    [flank[0],[beside(0,right[1]-5.5),right[1]-5.5]],[[beside(0,right[1]+5.5),right[1]+5.5],flank[1]],...pair(flank.slice(1)),
    ...pair(corner),[[west,left[1]-5.5],[west,back]]]
  for(const [[a,b],[p,q]] of lines){
    const l=Math.hypot(p-a,q-b),n=Math.ceil(l/bay)
    for(let i=0;i<n;i++)list.push([a+(p-a)*(i+.5)/n,b+(q-b)*(i+.5)/n,Math.atan2(-(q-b),p-a)])
  }
  return list
}

// ----- lamps -----
// Clusters of globes on slim posts, along the drives and round the plaza.
export function lampPosts(){
  const list=[]
  for(const u of [-113,106])for(const [i,z] of between(244,front(u)-9,24).entries())list.push([u+(i%2?4.6:-4.6),z,0])
  for(const z of [140,170,206])for(const x of [-59.5,60.5])list.push([x,z,z<158?plaza.top:z<176?4.7:1.6])
  for(const x of [-40,-20,20,40])list.push([x,125.4,plaza.top])
  for(const x of between(-380,330,32))if(Math.abs(x+113)>9&&Math.abs(x-106)>9)list.push([x,front(x)+strip-1.1,0])
  for(const x of [-475,-443.5,-412,...between(-380,372,32),403,434,470])if(Math.abs(x-10)>7)list.push([x,back-5.9,0])
  return list
}
export function lamps(){
  const m=mason()
  m.tube(0,0,0,.09,4.5,'metal',0x3c4441,{n:7,top:.05});m.tube(0,0,0,.2,.34,'metal',0x3c4441,{n:8,top:.12})
  for(const [x,y,z] of [[0,4.62,0],[.44,4.2,0],[-.44,4.2,0],[0,4.2,.44],[0,4.2,-.44]]){
    // Six sided globes are round enough at this size.
    m.tube(x,y-.02,z,.1,.12,'lamp',0xfff0cf,{n:6,top:.19,cap:false});m.tube(x,y+.1,z,.19,.12,'lamp',0xfff0cf,{n:6,top:.1})
    if(x||z)m.quad([x*.1,4.1,z*.1-.02],[x,4.16,z-.02],[x,4.21,z+.02],[x*.1,4.15,z*.1+.02],'metal',0x3c4441,{n:[0,1,0]})
  }
  return m.geometry()
}
export {inner}
