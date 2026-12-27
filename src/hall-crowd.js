// The people inside the TSC hall. Listeners are a few student bodies baked
// in two poses and drawn as instances, one per seat. Whoever speaks, asks a
// question, comes late or leaves early is a real walker. All positions are
// in the frame of the hall, see du-plan.js.
import * as T from 'three'
import {createDancer,releaseDancer} from './flashmob-dancer.js'
import {bakeSteps,dyes,fanMaterial} from './flashmob-crowd.js'
import {hallModel} from './tsc-model.js'
import {prepareBody} from './streetlife-people.js'
import {complete,underway} from './build-ahead.js'
import {unveil} from './wake-steps.js'
import {P,createPose,listeners,listensOnStage,mixPose,sit,speaks,stand} from './hall-poses.js'
import {Batch} from './streetlife-geometry.js'
import {hall,rowZ,seatById,seating,seats,stage} from './du-plan.js'

const {sin,cos,min,hypot,floor}=Math
const noise=n=>{const x=sin(n*127.1+311.7)*43758.5453;return x-floor(x)}
export const hashOf=text=>{
  let h=2166136261
  for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619)
  return (h^h>>>15)>>>0
}
const bodies=[[4,'claps'],[10,'claps'],[11,'claps'],[3,'thinks'],[7,'notes'],[8,'claps'],[6,'thinks'],[10,'asks']]

// How many come, by kind of programme. A rehearsal is nearly private.
const interest={debate:.36,lecture:.27,forum:.4,film:.26,poetry:.24,recital:.09,rehearsal:.08,drama:.08,changeover:.2,night:0}
export function turnout(kind,quality){
  const share=interest[kind]??.2,cap=quality==='Performance'?62:quality==='High'?150:196
  return min(cap,Math.round(seats.length*share*(quality==='Performance'?.55:1)))
}
// Friends sit together near the front and the middle aisle, with gaps. The
// same day and programme always fill the same seats.
export function fillSeats(count,seed){
  const ranked=seats.map((s,i)=>{
    const group=floor((s.n-1)/3)+s.row*9
    return [s,s.row*.032+Math.abs(s.x)*.035+noise(group*3.7+seed*13.1)*.95+noise(i*1.9+seed*7.7)*.34]
  }).sort((a,b)=>a[1]-b[1])
  return ranked.slice(0,count).map(([s])=>s)
}

// A scarf that hangs down the back of a standing person ends behind the chair
// of a sitting one. Nothing goes further back than the slats, in either pose.
export function onChair(geo){
  for(const name of ['position','lifted']){
    const p=geo.attributes[name];if(!p)continue
    for(let i=0;i<p.count;i++){const y=p.getY(i),back=.18+(y-.5)*.24;if(y>.44&&y<.92&&p.getZ(i)>back)p.setZ(i,back)}
    p.needsUpdate=true
  }
  return geo
}
export function createAudience(parent,quality,ready){
  const few=quality==='Performance',kinds=few?bodies.slice(0,5):bodies
  // Everybody in the rows is coarse. Whoever sits next to the camera changes
  // into a finer copy of the same body, on High and Ultra.
  const levels=few?[[.088,22]]:[[.068,48],[.034,9]]
  // Baked bodies know nothing of the lamps in the hall, see tsc-model.js.
  const own=fanMaterial(),fabric=own.clone();fabric.onBeforeCompile=own.onBeforeCompile;fabric.customProgramCacheKey=own.customProgramCacheKey
  const list=[],taken=new Map(),ob=new T.Object3D(),paint=new T.Color(),tone=new Float32Array(3)
  let sorted=0,making=null
  // One step per call, so the caller can spread them over the walk in. Where
  // no frames are drawn, a body is made in one go.
  function bake(){
    if(list.length>=kinds.length*levels.length)return false
    const [body,kind]=kinds[list.length%kinds.length],level=Math.floor(list.length/kinds.length),[cell,room]=levels[level]
    if(!making&&!prepareBody(body,true,true))return true
    making??=bakeSteps(body,(p,open)=>listeners[kind](p,open),cell)
    const step=underway()?making.next():{done:true,value:complete(making)}
    if(!step.done)return true
    const geo=onChair(step.value);making=null
    const raise=new T.InstancedBufferAttribute(new Float32Array(room),1),cloth=new T.InstancedBufferAttribute(new Float32Array(room*3),3)
    raise.setUsage(T.DynamicDrawUsage)
    geo.setAttribute('raise',raise);geo.setAttribute('cloth',cloth)
    const mesh=new T.InstancedMesh(geo,fabric,room)
    mesh.name='TSC audience '+list.length
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.count=0;mesh.castShadow=false;mesh.receiveShadow=!few
    mesh.boundingSphere=new T.Sphere(new T.Vector3(0,1.6,1),13)
    parent.add(mesh);unveil(ready,mesh)
    list.push({mesh,raise,cloth,kind,room,level,people:[]})
    return list.length<kinds.length*levels.length
  }
  function put(group,i){
    const p=group.people[i],{seat,seed}=p
    ob.position.set(seat.x+(noise(seed+1)-.5)*.05,seat.y,seat.z)
    ob.rotation.set(0,-seat.x*.028+(noise(seed+9)-.5)*.16+p.sway,0)
    ob.scale.setScalar(.95+.08*noise(seed+4))
    ob.updateMatrix()
    group.mesh.setMatrixAt(i,ob.matrix)
  }
  function join(p,group){
    const i=group.people.push(p)-1
    p.group=group
    group.cloth.array.set(p.dye,i*3);group.cloth.needsUpdate=true
    group.raise.array[i]=p.open;group.raise.needsUpdate=true
    group.mesh.count=group.people.length
    put(group,i);group.mesh.instanceMatrix.needsUpdate=true
  }
  function quit(p){
    const {group}=p,i=group.people.indexOf(p),last=group.people.length-1
    if(i!==last){
      const q=group.people[last]
      group.people[i]=q
      group.cloth.array.set(q.dye,i*3);group.cloth.needsUpdate=true
      group.raise.array[i]=q.open;group.raise.needsUpdate=true
      put(group,i)
    }
    group.people.pop();group.mesh.count=last
    group.mesh.instanceMatrix.needsUpdate=true
  }
  // The next body with room, so a full house never drops anybody.
  function groupFor(seed){
    const n=min(kinds.length,list.length)
    for(let k=0;k<n;k++){
      const group=list[(seed+k)%n]
      if(group.people.length<group.room)return group
    }
  }
  const dyeFor=(seed,day)=>dyes[floor(noise(seed+5+day*17.3)*dyes.length)]
  function add(seat,day=0){
    if(taken.has(seat.id))return false
    const seed=hashOf(seat.id)%9973,group=groupFor(seed)
    if(!group)return false
    const p={seat,seed,own:noise(seed+2),sway:0,open:0,dye:paint.set(dyeFor(seed,day)).toArray()}
    join(p,group);taken.set(seat.id,p)
    return true
  }
  function remove(id){
    const p=taken.get(id)
    if(!p)return false
    quit(p);taken.delete(id)
    return true
  }
  // Sharpen the neighbours of a camera at (x,z), a few times a second.
  function focus(x,z){
    if(levels.length<2||list.length<kinds.length*2)return
    for(const p of taken.values()){
      const d=hypot(p.seat.x-x,p.seat.z-z),i=list.indexOf(p.group),fine=p.group.level===1
      if(fine===(d<(fine?5.4:4.7)))continue
      const to=list[fine?i-kinds.length:i+kinds.length]
      if(to.people.length<to.room){quit(p);join(p,to)}
    }
  }
  // `mood` is what the script asks of the room, `level` how much of it.
  function update(dt,time,mood,level,eye){
    fabric.color.setScalar(hallModel.level)
    if(eye&&(sorted-=dt)<=0){sorted=.3;focus(eye[0],eye[1])}
    for(const group of list){
      const {raise,kind,people,mesh}=group
      if(!people.length)continue
      for(let i=0;i<people.length;i++){
        const p=people[i],{own,seed}=p
        let want=0
        if(mood==='applause'){
          const keen=T.MathUtils.smoothstep(level,.1+.5*own,.3+.55*own)
          want=kind==='claps'?keen*(.5-.5*cos(time*(12.4+3*own)+seed)):kind==='notes'?keen:0
        }else if(mood==='laugh')want=kind==='thinks'?level:kind==='notes'?level*.8:0
        else if(mood==='hands')want=kind==='asks'&&own<.72?level:0
        else if(kind==='notes')want=sin(time*.17+seed)>.78?1:0
        p.open+=(want-p.open)*(1-Math.exp(-dt*(mood==='applause'?26:4)))
        raise.array[i]=p.open
        const sway=.05*sin(time*.21+seed)+(mood==='murmur'?.22*level*sin(time*.6+seed*2):0)
        if(Math.abs(sway-p.sway)>.004){p.sway=sway;put(group,i);mesh.instanceMatrix.needsUpdate=true}
      }
      raise.needsUpdate=true
    }
  }
  return {bake,add,remove,update,taken,
    // Body and dye of whoever has, or would get, this seat.
    look(seat,day=0){
      const seed=hashOf(seat.id)%9973,group=taken.get(seat.id)?.group||groupFor(seed)||list[0]
      return [kinds[list.indexOf(group)%kinds.length]?.[0]??4,dyeFor(seed,day),0]
    },
    get ready(){return list.length>=kinds.length},get complete(){return list.length>=kinds.length*levels.length},get size(){return taken.size},
    set visible(v){for(const {mesh} of list)mesh.visible=v},
    clear(){for(const id of [...taken.keys()])remove(id)},
    dispose(){for(const {mesh} of list){mesh.removeFromParent();mesh.geometry.dispose();mesh.dispose()}list.length=0;taken.clear();fabric.dispose()}
  }
}

// Clothes for people who have a name. Everyone else gets theirs from it.
const women=[4,7,8,11],men=[3,6,10,13]
const looks={}
export const dress=table=>Object.assign(looks,table)
export function lookOf(id,female){
  if(looks[id])return looks[id]
  const h=hashOf(id),list=female?women:men
  return [list[h%list.length],dyes[(h>>>5)%dyes.length],(h>>>9)%2?2:0]
}

const spots={
  lectern:{...stage.lectern,z:stage.lectern.z-.52,kind:'lectern'},
  stand:{...stage.stand,kind:'stand'},
  left:{x:stage.desks[0].x,z:stage.desks[0].z-.78,yaw:stage.desks[0].yaw,kind:'desk'},
  right:{x:stage.desks[1].x,z:stage.desks[1].z-.78,yaw:stage.desks[1].yaw,kind:'desk'}
}
stage.panel.forEach((p,i)=>{spots['panel'+(i+1)]={...p,kind:'desk'}})
// Seats for whoever speaks from the rows. Listeners never get one of them. An
// act begins with the first, a changeover with the last, because its people
// are still there when the next ones arrive.
// True once the body of this look can be created without a wait.
export const bodyReady=look=>prepareBody(look[0],true,true)
export const askers=['r9-8','r11-17','r7-19']
export const floorSeat=(n,free=()=>true)=>seatById.get([0,1,2].map(k=>askers[(n+k)%3]).find(free)||askers[n%3])
export function spotOf(name,n=0,free){
  if(name==='floor'){const s=floorSeat(n,free);return {x:s.x,z:s.z,y:s.y,yaw:0,kind:'floor',seat:s}}
  const s=spots[name]||spots.stand
  return {...s,y:hall.stage.height}
}

// A microphone in the right hand, placed from the pose so it never leaves it.
let mic
const up=new T.Vector3(0,1,0),aim=new T.Vector3()
function grip(me,p){
  if(!p){me.held?.removeFromParent();me.held=null;return}
  if(!me.held){
    if(!mic){
      const b=new Batch()
      b.tube([0,-.1,0],[0,.07,0],.012,0x1d2125,8,.018,true);b.tube([0,.045,0],[0,.06,0],.021,0xb23a2c,10,.021,true);b.oval(0,.1,0,.026,.031,.026,0x8d9396,10)
      mic={shape:b.geometry(),skin:new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.25})}
    }
    me.held=new T.Mesh(mic.shape,mic.skin);me.held.castShadow=true;me.held.name='Hand microphone';me.actor.add(me.held)
  }
  const x=p[P.handR],y=p[P.handR+1],near=y>.95
  me.held.position.set(x,y-.01,p[P.handR+2]-.02)
  me.held.quaternion.setFromUnitVectors(up,near?aim.set(.012-x,.36,.1).normalize():aim.set(-.3,.6,-.7).normalize())
}

const swing=v=>Math.atan2(sin(v),cos(v))
// Height underfoot in the hall frame.
const treads=(x,z)=>z<hall.stage.front+.02?hall.stage.height:z<hall.stage.front+hall.wings.run&&Math.abs(x)>7.9
  ?hall.stage.height*(1-(z-hall.stage.front)/hall.wings.run):0
// One person with a body of their own. They walk along a list of points and
// then do what their place asks of them. `ground` is the floor of their frame.
export function createPerson(parent,id,look,ground=treads){
  const body=createDancer(look,id),{actor,pose}=body
  const now=createPose(),want=createPose(),shown=createPose()
  const me={id,actor,spot:null,path:null,speaking:0,standing:0,done:false,seed:hashOf(id)%97}
  actor.name='TSC · '+id
  parent.add(actor)
  stand(shown)
  me.place=spot=>{
    me.spot=spot;me.path=null
    actor.position.set(spot.x,spot.y??ground(spot.x,spot.z),spot.z);actor.rotation.y=spot.yaw??0
  }
  me.go=(points,then=null,speed=1.24)=>{me.path=[...points];me.speed=speed;me.spot=then;me.done=false}
  // `talk` 0 to 1 is how much they speak now, `mouth` the shape of the lips.
  me.update=(dt,time,talk=0,mouth=null)=>{
    const u=actor.userData,p=actor.position
    if(me.path?.length){
      const [x,z]=me.path[0],dx=x-p.x,dz=z-p.z,d=hypot(dx,dz),step=min(d,me.speed*dt)
      if(d<.06)me.path.shift()
      else{
        const heading=Math.atan2(-dx,-dz)
        actor.rotation.y+=swing(heading-actor.rotation.y)*(1-Math.exp(-dt*7))
        p.x+=dx/d*step;p.z+=dz/d*step;p.y+=(ground(p.x,p.z)-p.y)*min(1,dt*12)
      }
      u.travel(step,dt,time,me.seed*.13)
      if(!me.path.length){
        me.path=null;me.done=true;me.settle=0
        if(me.spot)me.from=[p.x,p.z]
      }
      if(me.mic)grip(me)
      return
    }
    u.idle(time+me.seed)
    const s=me.spot
    if(!s)return
    me.settle=min(1,(me.settle??1)+dt*1.6)
    p.x+=(s.x-p.x)*min(1,dt*5);p.z+=(s.z-p.z)*min(1,dt*5);p.y+=((s.y??ground(s.x,s.z))-p.y)*min(1,dt*9)
    actor.rotation.y+=swing((s.yaw??0)-actor.rotation.y)*min(1,dt*5)
    me.speaking+=(talk-me.speaking)*(1-Math.exp(-dt*3.2))
    // `mic`: this place has microphones. `cut`: the power is gone, the ones on
    // stands are dead, and one with a battery goes from hand to hand.
    const lively=me.speaking,cut=!!me.cut&&s.kind!=='floor'
    if(s.kind==='floor'){
      // A question from the rows: stand up, ask, sit down again.
      me.standing+=((talk>0?1:0)-me.standing)*(1-Math.exp(-dt*2.6))
      sit(now);speaks(want,'stand',time,lively,me.seed)
      mixPose(shown,now,want,me.standing)
      pose(shown,me.settle)
      p.z+=(s.z-.2*me.standing-p.z)*min(1,dt*6)
    }else{
      listensOnStage(now,s.kind,time,me.seed);speaks(want,cut?s.kind==='desk'?'deskmic':'stand':s.kind,time,lively,me.seed)
      mixPose(shown,now,want,s.kind==='desk'||cut?lively:.35+.65*lively)
      pose(shown,me.settle)
    }
    if(me.mic)grip(me,(s.kind==='floor'?me.standing>.3:cut?lively>.12:s.kind==='stand')&&shown)
    if(talk>0||lively>.03)u.talk?.(mouth?mouth.level:talk*(.35+.3*sin(time*17)*sin(time*7.3)),time,mouth||undefined)
  }
  me.rig=pose
  me.dispose=()=>{grip(me);releaseDancer(body)}
  return me
}

// Ways in and out for people with a body of their own.
export const wing=side=>[[side*9.3,-12.6],[side*7.2,-12.4]]
export function wayOut(seat){
  const [x,z]=seat.aisle,middle=Math.abs(x)<1,door=middle?0:Math.sign(x)*hall.doors.inner[2].x,street=middle?(seat.n%2?-1:1)*.7:Math.sign(x)*6.79
  return [[seat.x,z],[x,z],[middle?x:door,rowZ(seating.rows-1)+1.3],[door,hall.inner-.3],[door,hall.inner+.6],
    [street,hall.gable-.9],[street,hall.gable+1.9],[18,hall.gable+2.3],[64,hall.at[0]]]
}
export const wayIn=seat=>[...wayOut(seat)].reverse().slice(1)
export {rowZ,seating}
