// Trees of the campus. The crowns come from the street trees, so both share
// one picture and move in the same wind. The old rain trees of Fuller Road
// are far larger than a street tree, so several crowns grow on one trunk.
// Where each tree stands is our own choice, see scripts/compile-campus.mjs.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {dhakaTree} from './dhaka-tree.js'
import {leafGeometry,leafMaterial} from './landmark-leaves.js'
import {treeTrunk} from './campus-plan.js'

const {cos,floor,PI,sin}=Math
const shape=new Map()
const placed=(g,x,y,z,sx,sy,sz,yaw)=>g.clone().applyMatrix4(new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(sx,sy,sz)).setPosition(x,y,z))

// Kinds: 0 rain tree, 1 mast tree, 2 krishnachura, 3 palm, 4 mahogany, 5 shrub,
// 6 the slim areca palms that stand in rows round the poet's tomb.
function crown(kind,near){
  const key=kind+(near?'n':'f')
  if(shape.has(key))return shape.get(key)
  let g
  if(kind===0){
    const {bark,leaf}=dhakaTree(0,near),parts=[placed(bark,0,0,0,2.1,1.42,2.1,.3),placed(leaf,0,2.5,0,1.5,1.22,1.5,0)]
    for(let i=0;i<5;i++){const a=i*2*PI/5+.4,r=3.7+.5*sin(i*5);parts.push(placed(leaf,cos(a)*r,1.5+.7*sin(i*3.1),sin(a)*r,1.12,1.02,1.12,a*2.1))}
    g=mergeGeometries(parts)
  }else if(kind===4){
    const {bark,leaf}=dhakaTree(0,near),parts=[placed(bark,0,0,0,1.35,1.5,1.35,1.2),placed(leaf,0,3.4,0,.95,1.15,.95,.7)]
    for(let i=0;i<3;i++){const a=i*2*PI/3+1;parts.push(placed(leaf,cos(a)*1.5,1.7+i*.8,sin(a)*1.5,.86,.95,.86,a*1.7))}
    g=mergeGeometries(parts)
  }else if(kind===1||kind===2){const {bark,leaf}=dhakaTree(kind,near);g=placed(mergeGeometries([bark,leaf]),0,0,0,kind===2?1.42:1.15,kind===2?1.3:1.22,kind===2?1.42:1.15,0)}
  else if(kind===3||kind===6)g=palm(near,kind===6)
  else g=placed(leafGeometry(),0,.44,0,.9,.62,.9,0)
  shape.set(key,g)
  return g
}

function palm(near,slim){
  const xyz=[],col=[],index=[],c=new T.Color()
  const push=(x,y,z,hex,k=1)=>{c.setHex(hex);xyz.push(x,y,z);col.push(c.r*k,c.g*k,c.b*k);return xyz.length/3-1}
  const sides=near?8:5,rings=near?7:3,tall=slim?6.4:7.6,thick=slim?.52:1
  let last
  for(let j=0;j<=rings;j++){
    // The areca ends in a smooth green sheath under its few stiff leaves.
    const t=j/rings,r=(.17-.06*t+(j?0:.07))*thick,bend=slim?.12*t*t:.34*t*t,row=[]
    for(let i=0;i<sides;i++){const a=i/sides*2*PI;row.push(push(bend+cos(a)*r,t*tall,sin(a)*r,slim&&t>.8?0x6f8f4a:0x9a8f7c,.8+.25*((i+j)%2)))}
    if(last)for(let i=0;i<sides;i++){const k=(i+1)%sides;index.push(last[i],row[i],last[k],last[k],row[i],row[k])}
    last=row
  }
  const fronds=slim?near?9:6:near?15:9,steps=near?5:3,mid=slim?.12:.34
  for(let i=0;i<fronds;i++){
    const a=i*2.399,up=slim?1.15-.5*(i/fronds):.9-.75*(i/fronds),len=(2.7+.4*sin(i*4))*(slim?.72:1)
    let prev
    for(let j=0;j<=steps;j++){
      const t=j/steps,d=len*t,y=tall-.05+up*2.1*t-2.6*t*t*(1.25-up*.55),w=(slim?.36:.46)*sin(PI*(.12+.86*t))
      const x=mid+cos(a)*d,z=sin(a)*d,green=i%4===3?0x7c8a3f:0x4e7a34,k=.72+.5*t
      const m=push(x,y,z,green,k),l=push(x-sin(a)*w,y-w*.42,z+cos(a)*w,green,k*.82),r=push(x+sin(a)*w,y-w*.42,z-cos(a)*w,green,k*.9)
      if(prev)index.push(prev[0],prev[1],m,prev[1],l,m,prev[0],m,prev[2],prev[2],m,r)
      prev=[m,l,r]
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(index);g.computeVertexNormals()
  return g
}
let fronds
const palmMaterial=()=>fronds??=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})

// All trees near the player in twelve draw groups at most. Matrices of far
// trees stay as they are until the player has walked a few metres.
const reach={Performance:{far:165,near:16,every:2},High:{far:235,near:30,every:1},Ultra:{far:285,near:38,every:1}}
export function createTrees(parent,flat){
  const count=flat.length/4,all=[]
  for(let i=0;i<count;i++){
    const x=flat[i*4]/10,z=flat[i*4+1]/10,k=flat[i*4+2],s=flat[i*4+3]/100,turn=(i*2.399)%(2*PI)
    all.push({x,z,k,s,i,turn,tall:s*(.94+.12*((i*7)%5)/4)})
  }
  // A coarse grid, so a step looks at a few hundred trees and not at all.
  const grid=new Map(),size=64
  for(const t of all){const key=floor(t.x/size)*4096+floor(t.z/size);if(!grid.has(key))grid.set(key,[]);grid.get(key).push(t)}
  const groups=new Map(),matrix=new T.Matrix4(),turn=new T.Quaternion(),up=new T.Vector3(0,1,0),at=new T.Vector3(),size3=new T.Vector3(),tone=new T.Color()
  let street,px=1e9,pz=1e9,last,shown=[]
  function material(k){
    if(k===3||k===6)return palmMaterial()
    if(k===5)return leafMaterial()
    if(!street){
      let root=parent;while(root.parent)root=root.parent
      root.traverse(o=>{if(!street&&o.name==='Rain tree · far')street=o.material})
    }
    return street
  }
  function group(k,near){
    const key=k+(near?'n':'f')
    let m=groups.get(key)
    if(m||!material(k))return m
    m=new T.InstancedMesh(crown(k,near),material(k),near?90:760)
    m.name='Campus tree '+key;m.count=0;m.frustumCulled=false;m.castShadow=near;m.receiveShadow=near
    // Each tree its own green, a little yellower or darker.
    m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(m.instanceMatrix.count*3).fill(1),3)
    if(k===5)m.layers.set(1)
    parent.add(m);groups.set(key,m)
    return m
  }
  return {
    get shown(){return shown.length},
    // Build one shape a frame while the player is still on the way.
    *prepare(){for(const k of [0,4,1,2,3,5,6])for(const near of [false,true]){group(k,near);yield}},
    update(x,z,quality){
      const r=reach[quality]||reach.High
      if(last===quality&&(x-px)**2+(z-pz)**2<4*4||!material(0))return
      px=x;pz=z;last=quality;shown=[]
      for(const m of groups.values())m.count=0
      const n=Math.ceil(r.far/size)
      for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)for(const t of grid.get((floor(x/size)+i)*4096+floor(z/size)+j)||[]){
        const d=(t.x-x)**2+(t.z-z)**2
        if(d>r.far**2||r.every>1&&t.i%r.every&&d>30**2)continue
        const near=d<r.near**2,m=group(t.k,near)
        if(!m||m.count>=m.instanceMatrix.count)continue
        matrix.compose(at.set(t.x,-.03,t.z),turn.setFromAxisAngle(up,t.turn),size3.set(t.s,t.tall,t.s))
        m.setMatrixAt(m.count,matrix)
        const v=((t.i*37)%17)/17
        if(t.k===5)tone.setRGB(.2+.16*v,.33+.13*v,.09+.08*((t.i*11)%7)/7);else tone.setRGB(.8+.3*v,.86+.18*v,.74+.2*((t.i*11)%7)/7)
        m.setColorAt(m.count,tone);m.count++
        shown.push(t)
      }
      for(const m of groups.values()){m.visible=m.count>0;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
    },
    // Trunks near a point as small squares, for the collision of one square.
    trunks(test){return all.filter(t=>t.k!==5&&test(t.x,t.z)).map(t=>{const r=treeTrunk(t.k);return [[t.x-r,t.z-r],[t.x+r,t.z-r],[t.x+r,t.z+r],[t.x-r,t.z+r]]})},
    dispose(){for(const m of groups.values()){m.removeFromParent();m.dispose()}groups.clear();px=pz=1e9;shown=[]}
  }
}
