// Reachable from the Chawk Bazar warehouse stairs. The launch strips align
// through a gap between two real collision floors, with no invisible bridge.
import {clamp,delta,lerp} from './routes.js'
export const roofJump={x:10.52,near:-23.39,far:-26.88,lower:4.8,upper:5.08}
const flight=.758,gravity=9.81,runout=.59
const smooth=t=>t*t*(3-2*t)
const limit=t=>clamp(t,0,1)
const speed=(roofJump.near-roofJump.far)/flight

export function createRoofHop(g){
  const site=g.landmarks.byId.get('chawk')
  const {x,near,far,lower,upper}=roofJump
  let jump
  function ready(){
    if(jump||!site||g.type!=='foot'||g.knockedOut||g.takeover?.busy||g.fighting||g.onFerry||g.shops?.inside)return 0
    if(!site.contains(g.pos.x,g.pos.z))return 0
    const [u,z]=site.local(g.pos.x,g.pos.z)
    if(Math.abs(u-x)>1.22)return 0
    if(Math.abs(g.pos.y-lower)<.1&&z>=near-.17&&z<near+3.21)return 1
    if(Math.abs(g.pos.y-upper)<.1&&z<=far+.17&&z>far-3.28)return -1
    return 0
  }
  function prompt(){
    const sign=ready()
    if(sign)return ['E',sign>0?'Jump to the kite workshop':'Jump back to the warehouse']
    return null
  }
  function interact(){
    const dir=ready()
    if(!dir)return false
    const [u,z]=site.local(g.pos.x,g.pos.z)
    const takeoff=dir===1?near:far,landing=dir===1?far:near
    const begin=dir===1?lower:upper,end=dir===1?upper:lower
    const run=Math.max(.31,2*Math.abs(takeoff-z)/speed,Math.abs(u-x)*.322)
    const target=site.yaw+(dir===1?0:Math.PI)
    jump={u,z,dir,run,begin,end,takeoff,landing,time:0,target,oldYaw:g.yaw,oldCam:g.camYaw}
    g.clearKeys()
    g.speed=0
    return true
  }
  // Short, bounded hop over planters, seats and low walls. Probe the
  // entire swept capsule and both feet at the landing before taking off.
  function leap(){
    if(jump||g.type!=='foot'||g.knockedOut||g.fighting||g.onFerry||g.transit?.active||g.seat)return false
    const {x:px,y,z:pz}=g.pos
    const place=g.landmarks.find(px,pz)
    if(!place)return false
    const dx=-Math.sin(g.yaw),dz=-Math.cos(g.yaw)
    const span=g.speed>4?3.3:2.18
    const at=t=>[px+dx*t*span,pz+dz*t*span]
    const [x,z]=at(1)
    if(!place.contains(x,z,-.34))return false
    const end=g.landmarks.height(x,z,y,.32)
    if(end==null||Math.abs(end-y)>.33)return false
    for(let i=1;i<=24;i++){
      const f=i/24,[u,v]=at(f),base=lerp(y,end,f)
      const h=base+gravity*flight*flight*.5*f*(1-f)
      if(!g.landmarks.clearance(place,u,v,h,.23)||g.outings?.blocked?.(u,v))return false
    }
    jump={at,span,begin:y,end,run:.135,time:0}
    g.clearKeys();g.speed=0
    return true
  }
  function update(dt){
    const a=jump
    if(!a)return
    a.time+=dt
    const t=a.time-a.run
    if(a.at){
      const f=limit(t/flight),[u,v]=a.at(f)
      g.pos.set(u,lerp(a.begin,a.end,f)+gravity*flight*flight*.5*f*(1-f),v)
      g.speed=t>0&&t<flight?a.span/flight:0
      if(t>=flight+.38)jump=null
      return
    }
    let u=x,z,h
    if(t<0){
      const f=limit(a.time/a.run),ease=smooth(f)
      u=lerp(a.u,x,ease)
      z=lerp(a.z,a.takeoff,f*f)
      h=a.begin
      g.speed=2*Math.abs(a.z-a.takeoff)*f/a.run
      g.yaw=a.oldYaw+delta(a.oldYaw,a.target)*ease
      g.camYaw=a.oldCam+delta(a.oldCam,a.target)*ease
    }else{
      g.camYaw=g.yaw=a.target
      if(t<flight){
        // Constant horizontal velocity and 9.81 m/s² of gravity, with
        // a different initial vertical speed on the higher return route.
        z=lerp(a.takeoff,a.landing,t/flight)
        h=lerp(a.begin,a.end,t/flight)+.5*gravity*t*(flight-t)
        g.speed=speed
      }else{
        const f=limit((t-flight)/runout)
        z=a.landing-a.dir*speed*runout*f*(1-.5*f)
        h=a.end;g.speed=speed*(1-f)
        if(f===1){jump=null;g.cityLife?.complete('shortcut')}
      }
    }
    const p=site.world([u,z])
    g.pos.set(p.x,h,p.z)
  }
  function pose(actor){
    const a=jump
    if(!a||!actor)return
    const t=a.time-a.run
    const k=limit(t/flight),land=limit((t-flight)/runout)
    const crouch=Math.sin(Math.PI*limit((t+.3)/.3))
    const weight=Math.sin(Math.PI*limit(land*1.82))
    const load=.31*crouch+weight
    const spring=Math.sin(Math.PI*k),swing=Math.sin(2*Math.PI*k)
    const influence=smooth(limit((t+.258)/.258))*(1-smooth(limit((land-.28)/.72)))
    actor.userData.walk(a.time*12.8,limit(a.time/.17)*(1-smooth(land)),g.time)
    const bones=actor.children[0].skeleton.bones
    const hips=bones[0],chest=bones[1],head=bones[2]
    hips.position.y=lerp(hips.position.y,.902-.171*load-.043*spring,influence)
    hips.rotation.y=lerp(hips.rotation.y,.18*spring,influence)
    chest.rotation.x=lerp(chest.rotation.x,-.16-.345*load-.121*spring,influence)
    chest.rotation.y=lerp(chest.rotation.y,-.282*spring,influence)
    head.rotation.x=lerp(head.rotation.x,.119+.21*load,influence)
    // Lead knee rises while the other leg trails. Counter-swing the arms
    // then bend both knees to absorb the impact during the deceleration.
    for(const [leg,knee,arm,elbow,s] of [[3,4,5,6,1],[7,8,9,10,-1]]){
      const pitch=(n,value)=>{bones[n].rotation.x=lerp(bones[n].rotation.x,value,influence)}
      pitch(leg,.268+.429*load+(.533+s*.78)*spring+.117*swing*s)
      pitch(knee,-.44-.843*load-(1.072-.23*s)*spring-.217*swing*s)
      pitch(arm,-.193+.43*load-.927*s*spring-.17*swing)
      pitch(elbow,.61+.487*spring)
      bones[arm].rotation.z=lerp(bones[arm].rotation.z,-s*(.155+.589*spring),influence)
    }
  }
  return {prompt,interact,leap,update,pose,reset(){jump=null},get active(){return !!jump}}
}
