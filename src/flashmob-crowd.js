// The ring of students round the alpona, the kites strung above it and the
// petals thrown at the end. A few poses are baked from the ordinary student
// bodies, thinned out and drawn as instances, so a full plaza costs less
// than a handful of separate people.
import * as T from 'three'
import {createWalker} from './streetlife-people.js'
import {rigPose} from './flashmob-dancer.js'
import {audience,createPose} from './flashmob-moves.js'
import {complete} from './build-ahead.js'

const looks=[[4,'claps'],[10,'claps'],[8,'cheers'],[3,'cheers'],[7,'films'],[11,'sits'],[6,'sits'],[11,'claps']]
export const variants=looks.length
export const dyes=[0xf0b429,0xd63a4a,0x1f8f88,0xe8792f,0xf4e3b0,0xb63a78,0x3f7fae,0xf3efe2,0x7aa23c,0xf7c9d2,0x8a3b6e,0xd9b23f]

// Merge vertices that share a small cell and a material. Both poses use the
// cells of the first, so the arms can still move between them.
export const thin=(source,cell)=>complete(thinning(source,cell))
function* thinning(source,cell=.055){
  const {a,b,color,tint,index}=source,map=new Map(),ids=new Uint32Array(a.length/3)
  const sum=[]
  for(let i=0;i<ids.length;i++){
    // Heads and hands keep a finer grid than the folds of a kameez.
    const size=source.fine[i]?cell*.6:cell
    const key=Math.round(a[i*3]/size)+','+Math.round(a[i*3+1]/size)+','+Math.round(a[i*3+2]/size)+','+source.part[i]
    let id=map.get(key)
    if(id===undefined){id=sum.length;map.set(key,id);sum.push([0,0,0,0,0,0,0,0,0,0,0])}
    const s=sum[id]
    for(let k=0;k<3;k++){s[k]+=a[i*3+k];s[3+k]+=b[i*3+k];s[6+k]+=color[i*3+k]}
    s[9]+=tint[i];s[10]++
    ids[i]=id
    if(i%9000===8999)yield
  }
  yield
  const faces=[]
  for(let i=0;i<index.length;i+=3){
    const p=ids[index[i]],q=ids[index[i+1]],r=ids[index[i+2]]
    if(p!==q&&q!==r&&p!==r)faces.push(p,q,r)
  }
  yield
  const n=sum.length,position=new Float32Array(n*3),lifted=new Float32Array(n*3),rgb=new Float32Array(n*3),dyed=new Float32Array(n)
  for(const [i,s] of sum.entries()){
    for(let k=0;k<3;k++){
      position[i*3+k]=s[k]/s[10];lifted[i*3+k]=s[3+k]/s[10];rgb[i*3+k]=s[6+k]/s[10]
    }
    dyed[i]=s[9]/s[10]
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(position,3))
  geo.setAttribute('lifted',new T.BufferAttribute(lifted,3))
  geo.setAttribute('color',new T.BufferAttribute(rgb,3))
  geo.setAttribute('dyed',new T.BufferAttribute(dyed,1))
  geo.setIndex(faces);yield
  geo.computeVertexNormals()
  return geo
}
export function bakeFan(k){
  const [body,kind]=looks[k]
  return bakeBody(body,(p,open)=>audience[kind](p,open))
}
// Two poses of one student as a single thinned body. `pose(p,open)` fills the
// resting pose first and the lively one second. The steps can be spread over
// several frames.
export const bakeBody=(...a)=>complete(bakeSteps(...a))
export function* bakeSteps(body,shape,cell){
  const actor=createWalker(body,{campus:true}),mesh=actor.children[0],geo=mesh.geometry
  const pose=rigPose(actor),p=createPose(),v=new T.Vector3()
  const {position,color,surface,skinIndex}=geo.attributes,n=position.count
  const at=open=>{
    actor.userData.idle(0)
    pose(shape(p,open))
    actor.updateMatrixWorld(true)
    mesh.skeleton.update()
    const out=new Float32Array(n*3)
    for(let i=0;i<n;i++){
      v.fromBufferAttribute(position,i)
      mesh.applyBoneTransform(i,v).applyMatrix4(mesh.matrixWorld).toArray(out,i*3)
    }
    return out
  }
  yield
  const a=at(false);yield
  const b=at(true);yield
  const tint=new Float32Array(n),part=new Uint8Array(n),fine=new Uint8Array(n),rgb=new Float32Array(n*3)
  for(let i=0;i<n;i++){
    const s=surface.getX(i),joint=skinIndex.getX(i)
    tint[i]=s>=32?1:0
    part[i]=s%16
    fine[i]=joint===2||joint>=12&&joint!==13?1:0
    rgb[i*3]=color.getX(i);rgb[i*3+1]=color.getY(i);rgb[i*3+2]=color.getZ(i)
  }
  yield
  const result=yield* thinning({a,b,color:rgb,tint,part,fine,index:geo.index.array},cell)
  actor.userData.disposeDye?.()
  mesh.skeleton.dispose()
  return result
}
let cloth
export function fanMaterial(){
  if(cloth)return cloth
  cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,side:T.DoubleSide})
  cloth.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec3 lifted;attribute float dyed;attribute float raise;attribute vec3 cloth;varying vec4 vCloth;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','vec3 transformed=mix(position,lifted,raise);vCloth=vec4(cloth,dyed);')
    shader.fragmentShader='varying vec4 vCloth;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      diffuseColor.rgb=mix(diffuseColor.rgb,vCloth.rgb*dot(diffuseColor.rgb,vec3(.24,.61,.15))*1.19,step(.5,vCloth.a));`)
  }
  cloth.customProgramCacheKey=()=>'flashmob-fan'
  return cloth
}

function noise(n){const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
// Seats round the ring in stage space. The side facing the audience stays
// open for the player and the cameras, and so does the passage to the street.
export function seats(count,free=()=>true){
  const list=[]
  for(const [r,kind,step] of [[8.95,'sits',.72],[9.65,'stands',.6],[10.4,'stands',.62],[11.15,'stands',.66]]){
    const n=Math.floor(Math.PI*2*r/step)
    for(let i=0;i<n;i++){
      const seed=r*100+i,turn=(i+(noise(seed)-.5)*.4)/n*Math.PI*2,rr=r+(noise(seed+7)-.5)*.24
      const a=Math.sin(turn)*rr,b=Math.cos(turn)*rr
      if(Math.abs(Math.atan2(a,b))<.62)continue
      if(!free(a,b))continue
      list.push({a,b,kind,seed,order:noise(seed+3)+(kind==='sits'?.12:0)})
    }
  }
  // Drop people evenly instead of leaving one side of the ring empty.
  return list.sort((p,q)=>p.order-q.order).slice(0,count)
}

export function createFans(parent,shadow){
  const meshes=[],people=[],ob=new T.Object3D(),paint=new T.Color()
  let made=0
  // One body per call. The caller spreads these over the walk to the plaza.
  const pending=[]
  function bake(){
    if(made>=variants)return false
    pending.push(bakeFan(made++))
    return made<variants
  }
  function fill(list){
    while(bake());
    clear()
    const kinds={sits:[5,6],stands:[0,1,2,3,7,0,2,4]}
    const groups=Array.from({length:variants},()=>[])
    for(const p of list){
      const options=kinds[p.kind]
      groups[options[Math.floor(noise(p.seed+11)*options.length)]].push(p)
    }
    for(const [k,group] of groups.entries()){
      if(!group.length)continue
      const geo=pending[k].clone()
      const raise=new T.InstancedBufferAttribute(new Float32Array(group.length),1),tones=new Float32Array(group.length*3)
      raise.setUsage(T.DynamicDrawUsage)
      geo.setAttribute('raise',raise)
      for(const [i,p] of group.entries())paint.set(dyes[Math.floor(noise(p.seed+5)*dyes.length)]).toArray(tones,i*3)
      geo.setAttribute('cloth',new T.InstancedBufferAttribute(tones,3))
      const mesh=new T.InstancedMesh(geo,fanMaterial(),group.length)
      mesh.name='Flashmob crowd '+k
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      mesh.castShadow=shadow;mesh.receiveShadow=true
      mesh.boundingSphere=new T.Sphere(new T.Vector3(0,1.5,0),14)
      parent.add(mesh)
      meshes.push({mesh,raise,kind:looks[k][1],group})
      people.push(...group)
    }
  }
  function clear(){
    for(const {mesh} of meshes){mesh.removeFromParent();mesh.geometry.dispose();mesh.dispose()}
    meshes.length=people.length=0
  }
  // b is the beat and level how lively the crowd is. Everybody claps along
  // a little early or late, and the cheer spreads as the level climbs.
  function update(b,level){
    for(const {mesh,raise,kind,group} of meshes){
      for(const [i,p] of group.entries()){
        const own=noise(p.seed+2),keen=T.MathUtils.smoothstep(level,.32+.42*own,.62+.42*own)
        const swing=.5-.5*Math.cos((b+(own-.5)*.24)*Math.PI*2)
        raise.array[i]=kind==='cheers'?keen*(.84+.16*swing):kind==='films'?.5+.4*Math.sin(b*.4+own*9):swing*(.35+.65*Math.min(1,level*1.7))
        const hop=kind==='sits'?.012:.018+.1*keen
        ob.position.set(p.x+.02*Math.sin(b*Math.PI*.5+own*6),p.y+hop*Math.abs(Math.sin((b*(keen>.4?1:.5)+own*.2)*Math.PI)),p.z)
        ob.rotation.set(0,p.yaw+.12*Math.sin(b*.31+own*20),.03*Math.sin(b*Math.PI*.5+own*6))
        ob.scale.setScalar(.95+.09*noise(p.seed+4))
        ob.updateMatrix()
        mesh.setMatrixAt(i,ob.matrix)
      }
      raise.needsUpdate=mesh.instanceMatrix.needsUpdate=true
    }
  }
  function dispose(){
    clear()
    for(const geo of pending)geo.dispose()
    pending.length=0;made=0
  }
  return {bake,fill,clear,update,dispose,people,get size(){return people.length},get ready(){return made>=variants}}
}

// Paper kites and marigold balls on strings across the court.
export function createBunting(spans,poles=[]){
  const position=[],color=[],c=new T.Color()
  const paper=[0xe23c5c,0xf6a51e,0x2aa79b,0x7b4fa3,0xf2d23c,0x3f86c6,0xe8672b]
  function tri(p,q,r,tone){
    c.set(tone)
    for(const v of [p,q,r]){position.push(...v);color.push(c.r,c.g,c.b)}
  }
  function quad(p,q,r,s,tone){tri(p,q,r,tone);tri(p,r,s,tone)}
  for(const [k,[from,to,sag]] of spans.entries()){
    const at=t=>from.map((v,j)=>v+(to[j]-v)*t-(j===1?sag*4*t*(1-t):0))
    for(let i=0;i<22;i++){
      const p=at(i/22),q=at((i+1)/22)
      quad([p[0],p[1]-.012,p[2]],[q[0],q[1]-.012,q[2]],[q[0],q[1]+.012,q[2]],[p[0],p[1]+.012,p[2]],0xe9dcc0)
    }
    for(let i=1;i<14;i++){
      const [x,y,z]=at(i/14),n=noise(k*31+i),tone=paper[(i*3+k)%paper.length]
      if(i%3===0){
        // A pom-pom of three crossed discs reads as a marigold from below.
        for(let d=0;d<3;d++)for(let j=0;j<8;j++){
          const u=j*Math.PI/4,w=u+Math.PI/4,r=.13,f=a=>d===0?[x+r*Math.cos(a),y-.16+r*Math.sin(a),z]:d===1?[x,y-.16+r*Math.sin(a),z+r*Math.cos(a)]:[x+r*Math.cos(a),y-.16,z+r*Math.sin(a)]
          tri([x,y-.16,z],f(u),f(w),i%2?0xf7a11b:0xe5571f)
        }
        continue
      }
      const turn=n*Math.PI,s=.24+.1*n,dx=Math.cos(turn)*s,dz=Math.sin(turn)*s,lean=(noise(k+i*7)-.5)*.3
      const top=[x+lean*.4,y-.05,z],low=[x-lean,y-.05-2.15*s,z+lean]
      const l=[x-dx,y-.05-s,z-dz],r=[x+dx,y-.05-s,z+dz]
      tri(top,l,low,tone);tri(top,low,r,paper[(i*3+k+2)%paper.length])
      quad([low[0]-.02,low[1],low[2]],[low[0]+.02,low[1],low[2]],[low[0]+.05,low[1]-.42,low[2]+.04],[low[0]+.01,low[1]-.42,low[2]+.04],0xf6efdd)
    }
  }
  // Bamboo wrapped in red and marigold cloth, tall enough to clear a dancer.
  for(const [x,z] of poles)for(let k=0;k<9;k++){
    const low=k*.71,tone=k<4?[0xd63a4a,0xf6a51e][k%2]:0xb48a4e,r=k<4?.075:.055
    for(let j=0;j<7;j++){
      const p=a=>[x+r*Math.cos(a),z+r*Math.sin(a)],[a,b]=[p(j/7*Math.PI*2),p((j+1)/7*Math.PI*2)]
      quad([a[0],low,a[1]],[b[0],low,b[1]],[b[0],low+.71,b[1]],[a[0],low+.71,a[1]],tone)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(position,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
  geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  mesh.name='Flashmob kites'
  return mesh
}

export function createPetals(parent,count){
  const geo=new T.PlaneGeometry(.075,.055),mat=new T.MeshLambertMaterial({side:T.DoubleSide})
  const mesh=new T.InstancedMesh(geo,mat,count),ob=new T.Object3D(),paint=new T.Color(),bits=[]
  mesh.name='Flashmob petals'
  mesh.frustumCulled=false
  mesh.visible=false
  for(let i=0;i<count;i++){
    mesh.setColorAt(i,paint.set([0xf7a11b,0xe5571f,0xf6d13d,0xd63a4a,0xf7e9c8][i%5]))
    bits.push({x:0,y:-1,z:0,u:0,v:0,w:0,seed:noise(i+.5)})
  }
  parent.add(mesh)
  let live=0
  function burst(x,y,z,spread=1){
    live=9;mesh.visible=true
    for(const [i,p] of bits.entries()){
      const turn=noise(i*3.1)*Math.PI*2,r=noise(i*5.7)
      Object.assign(p,{x,y:y+.2*r,z,u:Math.cos(turn)*r*3.4*spread,v:4.4+3.2*noise(i*2.3),w:Math.sin(turn)*r*3.4*spread})
    }
  }
  function update(dt){
    if(live<=0)return
    live-=dt
    if(live<=0){mesh.visible=false;return}
    for(const [i,p] of bits.entries()){
      // Paper leaves the hand fast, then drag takes over and it flutters.
      const drag=Math.exp(-dt*1.5)
      p.u*=drag;p.w*=drag;p.v=Math.max(-.85-.35*p.seed,p.v*drag-5.2*dt)
      if(p.y>.03){
        p.x+=(p.u+.35*Math.sin(live*3+p.seed*40))*dt
        p.y=Math.max(.03,p.y+p.v*dt)
        p.z+=(p.w+.35*Math.cos(live*2.6+p.seed*30))*dt
        ob.rotation.set(live*(4+p.seed*3),live*3+p.seed*9,live*2)
      }else ob.rotation.set(-Math.PI/2,0,p.seed*6)
      ob.position.set(p.x,p.y,p.z)
      ob.scale.setScalar(Math.min(1,live))
      ob.updateMatrix()
      mesh.setMatrixAt(i,ob.matrix)
    }
    mesh.instanceMatrix.needsUpdate=true
  }
  return {burst,update,clear(){live=0;mesh.visible=false},dispose(){mesh.removeFromParent();geo.dispose();mat.dispose();mesh.dispose()}}
}
