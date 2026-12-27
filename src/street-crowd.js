// Many people in one place, drawn as a few instanced bodies. They are the
// ordinary pedestrians of streetlife-people.js in the same clothes, but their
// joints are read from a texture of ready-made movements instead of being
// solved one by one. Forty of them cost about as much as two or three people
// with joints of their own, so a narrow lane can be full even on a phone.
//
//   const crowd=createCrowd(g,parent,cam,{name:'Shankhari Bazar',room:40,
//     kinds:[3,5,9,{body:4,campus:true,cut:2},{body:13,only:['cook']}],
//     clips:{walk:moves.walk,talk:moves.talk,load:{gait:1,arms(hand,k){…}}},
//     holds:{basket:{geometry,bone:'head',at:[0,1.79,0]}}})
//   crowd.prepare(urgent)      every frame until it returns true
//   const p=crowd.add({x,y,z,yaw,seed,rest:'talk',gait:'walk',hold:'basket'})
//   p.x=…;p.yaw=…;p.rest=…     move them and change what they do at any time
//   crowd.play(p,'wave')       once, then back to rest or gait
//   crowd.update(dt)           poses, props and what the camera can see
//   crowd.remove(p) crowd.clear() crowd.dispose()
//
// Whoever moves plays `gait` in step with the ground they cover, whoever
// stands plays `rest`. add() returns null when the crowd is full. The place is
// given in the frame of `parent`. Yaw 0 looks along -z, as everywhere.
import * as T from 'three'
import {createWalker,prepareBody} from './streetlife-people.js'
import {tailoredMaterial} from './human-geometry.js'
import {rigPose} from './flashmob-dancer.js'
import {limb} from './ride-pose.js'
import {stride} from './locomotion.js'
import {variant} from './actor-presence.js'
import {createPose} from './flashmob-moves.js'
import {sit} from './hall-poses.js'
import {ahead,complete,linked,underway} from './build-ahead.js'

const {PI,floor,min,max,hypot,exp,sin,cos}=Math,TAU=PI*2
const smooth=t=>{t=min(1,max(0,t));return t*t*(3-2*t)}
const noise=n=>{const x=sin(n*127.1+311.7)*43758.5453;return x-floor(x)}

// Ready-made movements. A clip has either `gait`, the walking speed it was
// made for, or `seconds`, after which it starts again without a jump. Fill it
// with any of these, in this order:
//   act(u,t)      call the walker's own actions, see streetlife-people.js
//   pose(p,k)     a whole body as in hall-poses.js, k runs from 0 to 1
//   arms(hand,k)  only the arms: hand(side,[x,y,z],curl), side -1 is the left
export const moves={
  idle:{seconds:8,frames:26},
  slow:{gait:.8,frames:24},walk:{gait:1.25,frames:24},hurry:{gait:1.85,frames:24},run:{gait:3.6,frames:22},
  talk:{seconds:6.4,frames:40,act(u,t){u.social({time:t,elapsed:t,attention:.9,accent:.85,gesture:'talk'});u.talk?.(max(0,.35+.35*sin(t*17)*sin(t*7.3)),t)}},
  listen:{seconds:7,frames:22,act:(u,t)=>u.social({time:t,elapsed:t,attention:.55,accent:.08,gesture:'talk'})},
  // One arm up to steady a load on the head.
  headload:{gait:1.05,frames:24,arms:hand=>hand(1,[.2,1.78,-.02],.5)},
  carry:{gait:1.1,frames:24,act(u){u.carry=1}},hold:{seconds:6,frames:14,act(u){u.carry=1}},
  push:{gait:.95,frames:24,arms(hand){hand(-1,[-.26,1.02,-.5],.8);hand(1,[.26,1.02,-.5],.8)}},
  umbrella:{gait:1.25,frames:24,arms:hand=>hand(1,[.19,1.2,-.24],.9)},
  phone:{seconds:7,frames:16,arms:hand=>hand(1,[.1,1.18,-.27],.7)},
  tea:{seconds:8,frames:40,act:(u,t)=>u.tea(t,0)},
  eat:{seconds:4.4,frames:32,act:(u,t)=>u.activity({time:t,dt:.12,seat:.45,eat:t%4.4})},
  sit:{seconds:7,frames:14,pose:p=>sit(p)}
}

// Points that share a small cell, a garment and a joint become one. Every
// value of a kept point is its own, so prints and seams stay in place.
export function lighter(geo,cell){
  const names=Object.keys(geo.attributes),{position,surface,skinIndex,skinWeight,normal}=geo.attributes
  const n=position.count,index=geo.index.array,groups=new Map(),of=new Uint32Array(n),list=[]
  for(let i=0;i<n;i++){
    let joint=0,most=-1
    for(let k=0;k<4;k++){const w=skinWeight.getComponent(i,k);if(w>most){most=w;joint=skinIndex.getComponent(i,k)}}
    // Heads and hands keep a finer grid than the folds of a shirt.
    const c=joint===2||joint>12?cell*.5:cell
    const key=[floor(position.getX(i)/c),floor(position.getY(i)/c),floor(position.getZ(i)/c),surface.getX(i),joint].join()
    let id=groups.get(key)
    if(id===undefined){groups.set(key,id=list.length);list.push({x:0,y:0,z:0,a:0,b:0,c:0,n:0,best:i,near:Infinity})}
    const q=list[id];of[i]=id
    q.x+=position.getX(i);q.y+=position.getY(i);q.z+=position.getZ(i);q.n++
    q.a+=normal.getX(i);q.b+=normal.getY(i);q.c+=normal.getZ(i)
  }
  for(let i=0;i<n;i++){
    const q=list[of[i]],d=(position.getX(i)-q.x/q.n)**2+(position.getY(i)-q.y/q.n)**2+(position.getZ(i)-q.z/q.n)**2
    if(d<q.near){q.near=d;q.best=i}
  }
  const out=new T.BufferGeometry(),faces=[],seen=new Set()
  for(let i=0;i<index.length;i+=3){
    const a=of[index[i]],b=of[index[i+1]],c=of[index[i+2]]
    if(a===b||b===c||a===c)continue
    const key=[a,b,c].sort((x,y)=>x-y).join()
    if(!seen.has(key)){seen.add(key);faces.push(a,b,c)}
  }
  for(const name of names){
    const from=geo.attributes[name],size=from.itemSize,array=new from.array.constructor(list.length*size)
    for(const [i,q] of list.entries())for(let k=0;k<size;k++)array[i*size+k]=from.array[q.best*size+k]
    out.setAttribute(name,new T.BufferAttribute(array,size,from.normalized))
  }
  for(const [i,q] of list.entries()){
    const l=hypot(q.a,q.b,q.c)||1
    out.attributes.normal.setXYZ(i,q.a/l,q.b/l,q.c/l)
  }
  out.setIndex(faces)
  return out
}

// Arms over whatever the rest of the body does, in the frame of the chest.
function arms(actor){
  const {bones}=actor.children[0].skeleton,find=name=>bones.find(b=>b.name===name)
  const target=new T.Vector3(),flat=new T.Quaternion()
  const list=[-1,1].map(s=>{
    const side=s<0?'left':'right',pole=new T.Vector3(s*.45,-.8,.35).normalize()
    return {solve:limb(find(side+'UpperArm'),find(side+'Forearm'),find(side+'Hand'),pole),knuckles:find(side+'Knuckles'),fingers:find(side+'Fingers')}
  })
  return (side,[x,y,z],curl=.3)=>{
    const {solve,knuckles,fingers}=list[side<0?0:1]
    solve(target.set(x,y-1,z),flat.identity())
    knuckles.rotation.z=-side*(.1+.9*curl);fingers.rotation.z=-side*(.16+1.05*curl)
  }
}

// Everything a crowd knows about one body: its shape, near and far, where
// every joint is in every frame, and where the things in its hands are. A
// generator, so a street can make it a little per frame.
export function* bakeKind(kind,clips,order=0,cell=.05){
  const {body=kind,campus=false,cut=0,only}=typeof kind==='object'?kind:{}
  const actor=createWalker(body,{campus}),u=actor.userData,mesh=actor.children[0]
  if(cut)u.setTailoring?.(cut)
  yield
  const {bones,boneInverses}=mesh.skeleton,count=bones.length
  const spans={},rig=rigPose(actor),pose=createPose(),hand=arms(actor),shape=mesh.scale.x
  let rows=0
  for(const [name,clip] of Object.entries(clips)){
    if(only&&!only.includes(name))continue
    const frames=clip.frames??24
    spans[name]={...clip,first:rows,frames,length:clip.gait?stride(clip.gait/shape)*shape:0}
    rows+=frames
  }
  const joints=new Float32Array(rows*count*12),props=new Map(),m=new T.Matrix4()
  // `share` blends this moment over what the row already holds.
  const write=(row,share)=>{
    actor.updateMatrixWorld(true)
    for(let b=0;b<count;b++){
      const e=m.multiplyMatrices(bones[b].matrixWorld,boneInverses[b]).elements,at=(row*count+b)*12
      for(let r=0;r<3;r++)for(let c=0;c<4;c++)joints[at+r*4+c]+=(e[c*4+r]-joints[at+r*4+c])*share
    }
    actor.traverseVisible(o=>{
      if(!o.isMesh||o===mesh)return
      let p=props.get(o.geometry)
      if(!p)props.set(o.geometry,p={geometry:o.geometry,material:o.material,places:new Float32Array(rows*16),shown:new Uint8Array(rows)})
      const e=o.matrixWorld.elements,at=row*16
      for(let k=0;k<16;k++)p.places[at+k]+=(e[k]-p.places[at+k])*(p.shown[row]?share:1)
      p.shown[row]=1
    })
  }
  const show=(clip,k,t)=>{
    u.carry=0
    if(clip.gait)u.stride(k*TAU,clip.gait/shape,t);else u.idle(t)
    if(clip.act){
      clip.act(u,t,k)
      // Carrying belongs to the step itself, so take that again.
      if(u.carry){if(clip.gait)u.stride(k*TAU,clip.gait/shape,t);else u.idle(t)}
    }
    if(clip.pose)rig(clip.pose(pose,k)||pose,1)
    clip.arms?.(hand,k)
  }
  for(const clip of Object.values(spans)){
    const {frames,first,seconds}=clip,start=4+order*2.7
    if(clip.gait)for(let i=0;i<frames;i++){show(clip,i/frames,start);write(first+i,1);if(i%5===4)yield}
    else{
      // Let slow reactions settle first. The end leads back into the start.
      for(let i=8;i>0;i--)show(clip,1-i*.02,start-i*.12)
      const join=Math.ceil(frames*.22)
      for(let i=0;i<frames;i++){
        const k=i/frames,over=i-(frames-join)
        show(clip,k,start+k*seconds);write(first+i,1)
        if(over>=0){show(clip,k,start+(k-1)*seconds);write(first+i,smooth((over+1)/(join+1)))}
        if(i%5===4)yield
      }
    }
  }
  yield
  const half=new Uint16Array(joints.length)
  for(let i=0;i<half.length;i++)half[i]=T.DataUtils.toHalfFloat(joints[i])
  const texture=new T.DataTexture(half,count*3,rows,T.RGBAFormat,T.HalfFloatType)
  texture.needsUpdate=true
  yield
  // The shapes themselves stay shared with every other pedestrian.
  const near=mesh.geometry,far=lighter(near,cell)
  u.disposeDye?.();mesh.skeleton.dispose()
  return {body,campus,order,bones:bones.map(b=>b.name),count,clips:spans,usual:Object.keys(spans)[0],joints,texture,props:[...props.values()],near,far,size:kind.scale??1}
}

// The ordinary clothes shader, told where the joints are and who wears it.
const head=`attribute vec4 crowdPose;attribute vec4 crowdLook;attribute vec4 crowdDye;attribute vec4 skinIndex;attribute vec4 skinWeight;
uniform highp sampler2D crowdJoints;
mat4 crowdJoin(){
  vec4 a=vec4(0.),b=vec4(0.),c=vec4(0.);
  int from=int(crowdPose.x+.5),to=int(crowdPose.y+.5);
  for(int i=0;i<4;i++){
    float w=skinWeight[i];
    if(w<=0.)continue;
    int x=int(skinIndex[i]+.5)*3;
    a+=w*mix(texelFetch(crowdJoints,ivec2(x,from),0),texelFetch(crowdJoints,ivec2(x,to),0),crowdPose.z);
    b+=w*mix(texelFetch(crowdJoints,ivec2(x+1,from),0),texelFetch(crowdJoints,ivec2(x+1,to),0),crowdPose.z);
    c+=w*mix(texelFetch(crowdJoints,ivec2(x+2,from),0),texelFetch(crowdJoints,ivec2(x+2,to),0),crowdPose.z);
  }
  return transpose(mat4(a,b,c,vec4(0.,0.,0.,1.)));
}
`
const weather=new T.Vector4();let dried=0
// Rain soaks everybody at the same pace, however many crowds there are.
function soak(g){
  const now=g.time||0,dt=min(.2,max(0,now-dried)),wet=g.clock?.rain?1:0
  dried=now;weather.w=now
  weather.y+=(wet-weather.y)*(1-exp(-dt*(wet?.78:.094)));weather.z+=(wet*.6-weather.z)*(1-exp(-dt*(wet?.2:.04)))
}
function clothes(texture){
  const base=tailoredMaterial(),material=base.clone()
  material.onBeforeCompile=shader=>{
    base.onBeforeCompile(shader)
    shader.uniforms.crowdJoints={value:texture}
    shader.uniforms.actorCloth={value:weather}
    const own='uniform vec4 actorTraits; uniform vec4 actorWind;'
    shader.vertexShader=shader.vertexShader
      .replace(own,'varying vec4 crowdTraits;varying vec3 crowdPigment;\n#define actorTraits crowdLook\n#define actorWind vec4(crowdPose.w,0.,0.,crowdDye.w)\n'+head)
      .replace('#include <skinbase_vertex>','mat4 crowdPlace=crowdJoin();crowdTraits=crowdLook;crowdPigment=crowdDye.rgb;')
      .replace('#include <skinnormal_vertex>','objectNormal=mat3(crowdPlace)*objectNormal;')
      .replace('#include <skinning_vertex>','transformed=(crowdPlace*vec4(transformed,1.)).xyz;')
    shader.fragmentShader=shader.fragmentShader
      .replace(own,'varying vec4 crowdTraits;varying vec3 crowdPigment;\n#define actorTraits crowdTraits\n#define outfitDye crowdPigment\n')
      .replace('uniform vec3 outfitDye;','')
  }
  material.customProgramCacheKey=()=>base.customProgramCacheKey()+'-crowd'
  return material
}
function shade(texture){
  const material=new T.MeshDepthMaterial()
  material.onBeforeCompile=shader=>{
    shader.uniforms.crowdJoints={value:texture}
    shader.vertexShader=head+shader.vertexShader.replace('#include <skinning_vertex>','transformed=(crowdJoin()*vec4(transformed,1.)).xyz;')
  }
  material.customProgramCacheKey=()=>'crowd-shadow'
  return material
}
let plain
const material=()=>plain??=new T.MeshStandardMaterial({vertexColors:true,roughness:.84,side:T.DoubleSide})

const local=new T.Matrix4(),place=new T.Matrix4(),thing=new T.Matrix4(),seen=new T.Frustum(),ball=new T.Sphere(),paint=new T.Color()
const euler=new T.Euler(),turn=new T.Quaternion(),one=new T.Vector3(1,1,1),spot=new T.Vector3()
let made=0

export function createCrowd(g,parent,cam,{name='Crowd',kinds,clips,holds={},room=24,dyes,range=120,sharp=15,shadow}){
  const id=++made,few=g.settings?.quality==='Performance',list=[],people=[],items=new Map()
  const casts=shadow??!few,near=few?min(sharp,8):sharp
  let baking=0,gone=false
  function layer(data,geo,casting){
    const shape=new T.BufferGeometry()
    for(const [key,value] of Object.entries(geo.attributes))shape.setAttribute(key,value)
    shape.setIndex(geo.index)
    const slot=key=>{const a=new T.InstancedBufferAttribute(new Float32Array(room*4),4);a.setUsage(T.DynamicDrawUsage);shape.setAttribute(key,a);return a}
    const pose=slot('crowdPose'),look=slot('crowdLook'),dye=slot('crowdDye')
    const mesh=new T.InstancedMesh(shape,data.cloth,room)
    mesh.name=name+' · '+data.body;mesh.count=0;mesh.visible=false
    // Everybody is tested against the picture one by one, see update().
    mesh.frustumCulled=false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.receiveShadow=true
    if(casting){mesh.castShadow=true;mesh.customDepthMaterial=data.shade}
    return {mesh,shape,pose,look,dye,n:0,borrowed:geo===data.shape}
  }
  // Whoever comes first links the shaders of all crowds, so that is done before
  // anybody is drawn.
  function* dress(data){
    data.cloth=clothes(data.texture);data.shade=casts?shade(data.texture):null
    data.shape=data.near
    data.near=layer(data,data.near,casts);data.far=layer(data,data.far,false)
    yield* linked(g.shadersReady,{traverse(see){see(data.near.mesh);see(data.far.mesh)}})
  }
  function item(key,geometry,mat){
    let it=items.get(key)
    if(!it){
      const mesh=new T.InstancedMesh(geometry,mat||material(),room)
      mesh.name=name+' · '+key;mesh.count=0;mesh.visible=false;mesh.frustumCulled=false;mesh.castShadow=casts
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      parent.add(mesh);items.set(key,it={mesh,n:0})
    }
    return it
  }

  // Bodies are made while the street is drawn. Where nothing is drawn, such
  // as in a test, the next one is made at once.
  function prepare(urgent=false){
    if(gone||baking>=kinds.length)return true
    const kind=kinds[baking]
    if(!prepareBody(kind.body??kind,urgent,!!kind.campus))return false
    const i=baking,job=function*(){const data=yield* bakeKind(kinds[i],clips,i,few?.07:.052);yield* dress(data);if(!gone&&baking===i){parent.add(data.near.mesh,data.far.mesh);list.push(data);baking++}}
    if(underway())ahead('crowd/'+id+'/'+i,job,urgent);else complete(job())
    return baking>=kinds.length
  }

  function add({kind,seed=people.length+1,dye,...rest}={}){
    if(!list.length||people.length>=room)return null
    const data=list[(kind??floor(noise(seed+3)*997))%list.length]
    const p={x:0,y:0,z:0,yaw:0,rest:data.usual,gait:data.clips.walk?'walk':data.usual,hold:null,rate:1,visible:true,...rest,
      seed,data,size:data.size*(rest.scale??.965+.07*noise(seed+4)),speed:0,clip:null,at:0,from:0,blend:1,once:null,left:0}
    p.px=p.x;p.pz=p.z
    p.look=data.campus?[0,0,0,0]:variant(seed,data.body)
    const colour=dye??(dyes&&data.campus?dyes[floor(noise(seed+5)*dyes.length)]:null)
    p.dye=colour==null?[0,0,0]:paint.setHex(colour||0x010101).toArray()
    begin(p,p.rest);p.blend=1
    people.push(p)
    return p
  }
  const row=p=>{const c=p.data.clips[p.clip];return c.first+min(c.frames-1,floor(p.at*c.frames))}
  function begin(p,clip){
    const next=p.data.clips[clip]?clip:p.data.usual,c=p.data.clips[next]
    if(p.clip){p.from=row(p);p.blend=0}
    // Nobody moves in step with a neighbour. A walker keeps the leading foot.
    if(!(c.gait&&p.clip&&p.data.clips[p.clip].gait))p.at=p.once===next?0:noise(p.seed+7.3)
    p.clip=next
  }
  function play(p,clip){
    const c=p.data.clips[clip]
    if(!c?.seconds)return false
    p.once=clip;p.left=c.seconds;begin(p,clip)
    return true
  }
  function remove(p){
    const i=people.indexOf(p)
    if(i<0)return false
    people[i]=people[people.length-1];people.pop()
    return true
  }

  // Where a joint of this person is now, times a point of the resting body.
  function joint(p,b,out){
    const {joints,count}=p.data,a=(p.rowA*count+b)*12,c=(p.rowB*count+b)*12,t=p.mix,e=out.elements
    for(let r=0;r<3;r++)for(let k=0;k<4;k++)e[k*4+r]=joints[a+r*4+k]+(joints[c+r*4+k]-joints[a+r*4+k])*t
    e[3]=e[7]=e[11]=0;e[15]=1
    return out
  }
  const bearing=(p,out)=>{
    const s=p.size*sin(p.yaw),c=p.size*cos(p.yaw),e=out.elements
    e[0]=c;e[1]=0;e[2]=-s;e[3]=0;e[4]=0;e[5]=p.size;e[6]=0;e[7]=0;e[8]=s;e[9]=0;e[10]=c;e[11]=0
    e[12]=p.x;e[13]=p.y;e[14]=p.z;e[15]=1
    return out
  }
  for(const h of Object.values(holds)){
    euler.set(...(h.turn||[0,0,0]))
    h.offset=new T.Matrix4().compose(spot.set(...(h.at||[0,0,0])),turn.setFromEuler(euler),one)
  }
  function lay(it,matrix){matrix.toArray(it.mesh.instanceMatrix.array,it.n*16);it.n++}

  function update(dt){
    if(!list.length)return
    soak(g)
    for(const l of list)l.near.n=l.far.n=0
    for(const it of items.values())it.n=0
    let ex=0,ey=0,ez=0,view=null
    if(cam&&people.length){
      parent.updateWorldMatrix(true,false)
      seen.setFromProjectionMatrix(local.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).multiply(parent.matrixWorld))
      spot.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(local.copy(parent.matrixWorld).invert())
      ex=spot.x;ey=spot.y;ez=spot.z;view=seen
    }
    for(const p of people){
      const dx=p.x-p.px,dz=p.z-p.pz
      let d=hypot(dx,dz)
      p.px=p.x;p.pz=p.z
      if(d>1.5)d=0                                     // put somewhere else, not walked
      p.speed+=((dt>0?d/dt:0)-p.speed)*(1-exp(-dt*11))
      if(p.once&&(p.left-=dt)<=0)p.once=null
      const moving=p.speed>(p.data.clips[p.clip].gait?.1:.2),want=p.once||(moving?p.gait:p.rest)
      if(want!==p.clip&&(p.data.clips[want]||p.clip!==p.data.usual))begin(p,want)
      const c=p.data.clips[p.clip]
      p.at+=c.gait?d/(c.length*p.size):dt/c.seconds*p.rate
      p.at-=floor(p.at)
      if(!p.visible)continue
      // Where the joints are, also for somebody just outside the picture whose
      // hand holds something that is in it.
      const f=p.at*c.frames,a=min(c.frames-1,floor(f))
      if(p.blend<1){
        p.blend=min(1,p.blend+dt/.28)
        p.rowA=p.from;p.rowB=c.first+a;p.mix=smooth(p.blend)
      }else{p.rowA=c.first+a;p.rowB=c.first+(a+1)%c.frames;p.mix=f-a}
      const away=hypot(p.x-ex,p.y+.9-ey,p.z-ez)
      if(view&&(away>range||!view.intersectsSphere(ball.set(spot.set(p.x,p.y+.9,p.z),casts&&away<near?3:1.35))))continue
      const l=away<near||!view?p.data.near:p.data.far,i=l.n++
      bearing(p,place).toArray(l.mesh.instanceMatrix.array,i*16)
      const q=i*4,{array:pose}=l.pose,{array:look}=l.look,{array:dye}=l.dye
      pose[q]=p.rowA;pose[q+1]=p.rowB;pose[q+2]=p.mix;pose[q+3]=min(1,p.speed/6)
      look[q]=p.look[0];look[q+1]=p.look[1];look[q+2]=p.look[2];look[q+3]=p.look[3]
      dye[q]=p.dye[0];dye[q+1]=p.dye[1];dye[q+2]=p.dye[2];dye[q+3]=c.gait?p.at*TAU:0
      // Small things are left out further off. `range` keeps a placard longer.
      const far=view?away:0
      for(const key of Array.isArray(p.hold)?p.hold:[p.hold]){
        const hold=key&&holds[key]
        if(!hold||far>(hold.range||46))continue
        hold.index??={};const b=hold.index[p.data.order]??=max(0,p.data.bones.indexOf(hold.bone||'rightHand'))
        lay(item(key,hold.geometry,hold.material),thing.multiplyMatrices(place,joint(p,b,local)).multiply(hold.offset))
      }
      if(far<46)for(const {geometry,material:mat,places,shown} of p.data.props){
        if(!shown[p.rowB])continue
        const from=shown[p.rowA]?p.rowA:p.rowB,e=local.elements
        for(let k=0;k<16;k++)e[k]=places[from*16+k]+(places[p.rowB*16+k]-places[from*16+k])*p.mix
        lay(item(geometry.uuid,geometry,mat),thing.multiplyMatrices(place,local))
      }
    }
    for(const l of list)for(const {mesh,pose,look,dye,n} of [l.near,l.far]){
      mesh.count=n;mesh.visible=n>0
      if(n)mesh.instanceMatrix.needsUpdate=pose.needsUpdate=look.needsUpdate=dye.needsUpdate=true
    }
    for(const {mesh,n} of items.values()){mesh.count=n;mesh.visible=n>0;if(n)mesh.instanceMatrix.needsUpdate=true}
  }

  return {prepare,add,remove,play,update,people,
    // Where a point of the resting body is now, for a hand to pass something.
    reach(p,bone,at,out=new T.Vector3()){
      if(p.rowA===undefined)return out.set(p.x,p.y+at[1],p.z)
      return out.set(...at).applyMatrix4(joint(p,max(0,p.data.bones.indexOf(bone)),local)).applyMatrix4(bearing(p,place))
    },
    get ready(){return baking>=kinds.length},get kinds(){return list.length},get size(){return people.length},room,
    clear(){people.length=0;update(0)},
    dispose(){
      gone=true;people.length=0
      for(const l of list){
        for(const {mesh,shape,borrowed} of [l.near,l.far]){
          mesh.removeFromParent();mesh.dispose()
          // The fine points belong to the pedestrians. Let go of them first.
          if(borrowed){for(const key of Object.keys(shape.attributes))if(!key.startsWith('crowd'))shape.deleteAttribute(key);shape.setIndex(null)}
          shape.dispose()
        }
        l.cloth.dispose();l.shade?.dispose();l.texture.dispose()
      }
      for(const {mesh} of items.values()){mesh.removeFromParent();mesh.dispose()}
      list.length=0;items.clear()
    }}
}
