import {Mesh,MeshStandardMaterial,DoubleSide,Vector3} from 'three'
import {createWalker} from './streetlife-people.js'
import {Batch} from './streetlife-geometry.js'
import {distance} from './patrol-drive.js'
import {swingDoor} from './takeover-door.js'
import {smooth} from './human-geometry.js'

const ink=0x142334,brass=0xe1b260,shirt=0x17635f
const kit=new MeshStandardMaterial({vertexColors:true,roughness:.66,side:DoubleSide})
const yawTo=(a,b)=>Math.atan2(a.x-b.x,a.z-b.z)
const turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))

// Three small rigid batches. Peaked hat follows the officer's head, the
// badge and shoulder radio rise with breathing, belt follows the pelvis.
function uniform(scene,index){
  const actor=createWalker(index?6:10,{campus:true})
  actor.userData.setOutfit(shirt)
  actor.userData.protected=true
  actor.name='Patrol officer'
  const mesh=actor.children[0]
  function mount(bone,b){
    const child=new Mesh(b.geometry(),kit)
    child.castShadow=true
    child.receiveShadow=true
    mesh.skeleton.getBoneByName(bone).add(child)
  }
  const cap=new Batch()
  cap.loft(0,0,.01,[[.125,.098,.119],[.14,.107,.122],[.151,.111,.126],[.201,.123,.141],[.224,.066,.077],[.23,0,0]],ink,18)
  cap.loft(0,0,.01,[[.146,.112,.129],[.151,.114,.131]],brass,18)
  cap.oval(0,.13,-.105,.097,.009,.074,0x10171c,14)
  cap.oval(0,.177,-.127,.018,.022,.006,brass,8)
  cap.oval(0,.178,-.132,.011,.011,.004,0x257672,7)
  mount('head',cap)
  const vest=new Batch()
  for(const s of [-1,1]){
    vest.box(s*.12,.435,0,.108,.023,.053,ink)
    for(const h of [0,.017])vest.box(s*(.144-h),.447,0,.007,.004,.054,brass)
    vest.box(s*.082,.291,-.15,.098,.101,.027,0x134847)
    vest.box(s*.082,.333,-.164,.105,.027,.009,0x1b605b)
    vest.oval(s*.082,.323,-.173,.005,.005,.004,brass,6)
  }
  vest.box(-.09,.367,-.149,.08,.022,.009,ink)
  for(let k=0;k<8;k++)vest.box(-.117+k*.008,.367,-.155,.004,.009,.003,0xe5d8b7)
  vest.box(.128,.336,-.149,.056,.094,.035,ink)
  vest.tube([.14,.359,-.151],[.156,.483,-.139],.005,ink)
  for(let i=0;i<5;i++)vest.box(.127,.36-i*.008,-.169,.042,.003,.003,0x6f8584)
  mount('chest',vest)
  const belt=new Batch()
  belt.loft(0,0,0,[[.015,.204,.158],[.072,.2,.155]],ink,22)
  belt.box(0,.042,-.158,.081,.054,.013,brass)
  for(const s of [-1,1])belt.box(s*.179,.023,-.087,.072,.104,.067,ink)
  mount('pelvis',belt)
  scene.add(actor)
  return actor
}

function local(c,x,z){
  const u=Math.cos(c.yaw),v=Math.sin(c.yaw)
  return new Vector3(c.pos.x+u*x+v*z,0,c.pos.z-v*x+u*z)
}
function inside(c,x,z){
  const dx=x-c.pos.x,dz=z-c.pos.z
  if(dx*dx+dz*dz>42)return false
  const u=Math.cos(c.yaw),v=Math.sin(c.yaw)
  return Math.abs(dx*u-dz*v)<c.w*.5+.25&&Math.abs(dx*v+dz*u)<c.l*.5+.25
}

// Hold the car on the road while its driver is away. Movement is bounded
// by the same pavement footprints as the player, plus live vehicle bodies.
export function footPursuit(scene,city,cops,drivers,parked,sight){
  const deployed=new Map()
  function floor(g,x,z,y){
    for(const c of cops)if(c.active&&inside(c,x,z))return null
    for(const c of parked)if(inside(c,x,z))return null
    for(const c of drivers)if(c.active&&inside(c,x,z))return null
    const level=g.landmarks?.height(x,z,y,.2)
    if(level!==undefined)return level
    if(city.surface(x,z,0))return 0
    if(city.footpaths&&!city.footpaths.canStand(x,z))return null
    return city.surface(x,z,2.44)?.13:0
  }
  function begin(c,g){
    const u=Math.cos(c.yaw),v=Math.sin(c.yaw)
    const sign=Math.sign((g.pos.x-c.pos.x)*u-(g.pos.z-c.pos.z)*v)||1
    for(const side of [sign,-sign]){
      const end=local(c,(c.w*.5+.61)*side,-.03)
      const height=floor(g,end.x,end.z,0)
      if(height==null||Math.abs(height)>.34)continue
      end.y=height
      c.speed=0
      c.obj.userData.detailAt?.(g.pos)
      const car=c.obj.children?.find(a=>a.visible)
      const hinge=car?swingDoor({type:'sedan',obj:car},side):null
      const actor=c.officer??=uniform(scene,cops.indexOf(c))
      actor.visible=false
      actor.position.copy(end)
      const seat=local(c,side*.39,-.21)
      const state={actor,car,side,seat,end,elapsed:0,hinge,entry:0,returning:0}
      deployed.set(c,state)
      return state
    }
  }
  function release(c){
    const state=deployed.get(c)
    if(!state)return
    state.hinge?.close()
    state.actor.visible=false
    state.car?.userData.setRider?.(true)
    deployed.delete(c)
  }
  function exit(state,c,t){
    const {actor,seat,end,side,car,hinge}=state
    const step=smooth(.29,.95,t)
    hinge?.open(smooth(.03,.41,t)*(1-smooth(.93,1.27,t)))
    actor.visible=t>.25
    car?.userData.setRider?.(!actor.visible)
    actor.position.lerpVectors(seat,end,step)
    actor.rotation.y=c.yaw-side*1.39*smooth(.22,.59,t)
    actor.userData.idle(t)
    actor.userData.dismount(side,-.31-end.y,t)
    const bones=actor.children[0].skeleton
    bones.getBoneByName('chest').rotation.x-=.37*(1-smooth(.52,1,t))
    bones.getBoneByName('head').rotation.x+=.23*(1-step)
  }
  function sees(c,g){
    const state=deployed.get(c)
    if(!state||state.elapsed<.98)return
    const p=state.actor.position
    return distance(p,g.pos)<(g.blackout?14:g.rain?22:34)&&sight(g,p)
  }
  function step(c,g,dt,target,returning=false){
    let state=deployed.get(c)
    if(!state&&!returning&&c.active&&c.sees&&g.type==='foot'&&!g.onBoat&&
      Math.abs(c.speed)<5.8&&distance(c.pos,g.pos)<13)state=begin(c,g)
    if(!state)return null
    const {actor,end}=state,p=actor.position
    c.obj.userData.animate(0,g.time,true,0)
    state.elapsed+=dt
    if(state.elapsed<1.28){exit(state,c,state.elapsed);return 0}
    if(state.entry>0){
      state.entry-=dt
      if(state.entry<=0){release(c);return null}
      exit(state,c,state.entry)
      return 0
    }
    if(state.hinge){state.hinge.close();state.hinge=null}
    if(g.type!=='foot'||distance(g.pos,c.pos)>33)returning=true
    if(returning){
      state.returning+=dt
      target=end
      if(distance(p,end)<.28){
        state.entry=1.28
        if(state.car)state.hinge=swingDoor({type:'sedan',obj:state.car},state.side)
        return 0
      }
      if(state.returning>6.5){release(c);return null}
    }else state.returning=0
    const d=distance(p,target),aim=yawTo(p,target)
    actor.rotation.y+=turn(actor.rotation.y,aim)*(1-Math.exp(-dt*12))
    const stop=returning?.19:.97
    const dist=Math.min(Math.max(0,d-stop),dt*(returning?3.7:g.rain?3.78:4.67))
    let moved=0
    if(dist>0){
      // Sweeps are short even on slow frames. Try turning around the
      // bonnet or an obstacle before stopping at the last known point.
      for(const q of [0,.49,-.49,.92,-.92,1.38,-1.38]){
        const yaw=aim+q*state.side
        const x=p.x-Math.sin(yaw)*dist,z=p.z-Math.cos(yaw)*dist
        const y=floor(g,x,z,p.y)
        if(y==null||Math.abs(y-p.y)>.36)continue
        p.set(x,y,z);moved=dist
        break
      }
    }
    actor.userData.travel(moved,dt,g.time)
    if(!returning&&d<1.9)actor.userData.fight({guard:.59,time:g.time})
    return !returning&&d<1.66&&c.sees&&Math.abs(g.speed)<4.45&&!g.knockedOut&&sight(g,p)?dt:0
  }
  function hold(g){
    for(const [c,state] of deployed){
      c.obj.userData.animate(0,g.time,true,0)
      if(state.elapsed<1.28||state.entry>0)continue
      const actor=state.actor
      actor.userData.idle(g.time)
      actor.userData.social({time:g.time,accent:.34+.29*Math.sin(g.time*4.6),attention:1})
    }
  }
  return {step,sees,release,hold,active:()=>deployed.size>0}
}
