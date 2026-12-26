// Metres, seconds, radians. The plane is an arcade trainer with a speed
// governor and altitude hold. The helicopter retains separate longitudinal,
// collective and yaw controls. No player input is required to maintain hover.
import {field,local,yaw,bays} from './flight-runway.js'

const pi=Math.PI,tau=pi*2
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
const angle=(v)=>Math.atan2(Math.sin(v),Math.cos(v))
const positive=v=>Math.abs(Math.sin(v*.5))<1e-7?0:((v%tau)+tau)%tau
const damp=(v,t,s,dt)=>v+(t-v)*(1-Math.exp(-s*dt))
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
export const limits={west:-5510,east:5580,north:-14640,south:7240,ceiling:358}
export function newAircraft(kind){
  const [u,v]=bays[kind]
  return {kind,...field(u,v),yaw,h:0,speed:0,vz:0,bank:0,pitch:0,rpm:0,throttle:0,
    airborne:false,up:false,warning:'',landing:null,landed:false,rollout:false}
}
export function safeHeight(x,z,kind){
  const {u,v}=local(x,z)
  const d=Math.hypot(Math.max(0,Math.abs(u)-16),Math.max(0,Math.abs(v-120)-842))
  const h=kind==='helicopter'?Math.max(0,Math.hypot(u+76,v-40)-12):Infinity
  // An altitude envelope keeps the training routes over, not inside, the
  // tallest city towers. The public airfield has a much lower obstacle ring.
  const clearance=Math.min(d,h)
  // Tight slopes only at the two tower masts and the low hangar roofs.
  // Taxiing on the centre line and vertical departures remain unaffected.
  const tower=(x,z)=>Math.min(39,1.91*(24-Math.hypot(u-x,v-z)))
  const roof=(x,z)=>Math.min(14,1.08*(28-Math.hypot(u-x,v-z)))
  const obstacles=clearance>80?0:Math.max(
    tower(-41.3,125),tower(45.4,-512),roof(-77,4),roof(-76,82),
    roof(36,576),roof(36,613),roof(36,650))
  return Math.max(0,obstacles,Math.min(45,clearance*.727),139*ease((clearance-45)/493))
}
function bank(a,rate,dt){
  a.bank=damp(a.bank,Math.atan(rate*Math.abs(a.speed)/9.81),3.38,dt)
}
function vertical(a,rate,dt){
  a.vz=damp(a.vz,rate,a.kind==='plane'?2.17:3.28,dt)
  a.h+=a.vz*dt
  const floor=safeHeight(a.x,a.z,a.kind)
  if(a.h<floor){
    if(floor>0){
      if(a.vz<0)a.warning='Altitude hold · return to the airfield to land'
      a.vz=Math.max(0,a.vz)
    }
    a.h=floor
  }
  if(a.h>limits.ceiling){
    a.h=limits.ceiling;a.vz=0;a.warning='Service ceiling'
  }
}
function touchdown(a){
  a.h=a.vz=a.throttle=0
  a.airborne=false
  a.landed=true
  a.landing=null
  a.rollout=a.speed>.1
}
function fixedWing(a,dt,power,climb,turn){
  const wasFlying=a.airborne
  if(!wasFlying){
    if(power>0){a.rollout=false;a.landed=false}
    else if(power<0)a.rollout=true
  }
  a.throttle=clamp(a.throttle+power*dt*.67,0,1)
  const target=Math.max(wasFlying?21:0,72*a.throttle)
  const drag=wasFlying?.034*Math.abs(a.bank)*a.speed:0
  const accel=clamp((target-a.speed)*.462,-(wasFlying?6.48:9.8),wasFlying?5.6:7.9)
  a.speed=clamp(a.speed+dt*(accel-drag),0,72)
  if(!wasFlying&&a.rollout){
    a.speed=Math.max(0,a.speed-4.91*dt)
    if(a.speed<.3)a.speed=0
  }
  const pos=local(a.x,a.z)
  const forward=Math.cos(a.yaw-yaw)>0?1:-1
  const end=forward>0?pos.v+701:937-pos.v
  if(!wasFlying){
    // Nosewheel steering is progressively centred as the wing takes load.
    const heading=yaw+(forward>0?0:pi)
    const desired=clamp(turn*.138+pos.u*forward*.015,-.173,.173)
    a.yaw+=angle(heading+desired-a.yaw)*clamp(dt*a.speed*.426,0,1)
    if(end<a.speed*a.speed/14+20){
      a.speed=Math.max(0,a.speed-19*dt)
      a.throttle=0;a.rollout=true;a.warning='End of runway · R to reset'
    }
    if(a.speed>=27.58&&power>=0&&!a.rollout)a.airborne=true
  }
  if(a.airborne){
    const desired=turn*(.721+.124*ease(a.speed/50))
    a.bank=damp(a.bank,desired,3.17,dt)
    a.yaw+=9.81*Math.tan(a.bank)/Math.max(22,a.speed)*dt
    // A positive excess over approach speed allows climb. At idle the
    // governor holds a flyable approach speed and gently lowers the nose.
    const lift=ease((a.speed-20)/11)
    let rate=climb>0?Math.min(a.speed*.364,19)*lift:climb<0?-Math.min(15,a.speed*.31):0
    if(a.h<21&&a.throttle>.68&&climb>=0)rate=Math.max(rate,8.4*lift)
    if(a.h<65&&climb===0&&a.throttle>.42)rate=Math.max(rate,Math.min(8.7,(65-a.h)*.77)*lift)
    if(a.throttle<.178)rate=Math.min(rate,-3.42)
    if(a.h<7&&a.throttle<.28&&climb<=0)rate=Math.max(rate,-1.73)
    vertical(a,rate,dt)
    if(a.h<.015&&wasFlying&&a.vz<0){
      if(a.speed<39&&Math.abs(a.bank)<.38&&Math.abs(Math.sin(a.yaw-yaw))<.245){
        touchdown(a)
      }else{
        a.h=.38;a.vz=3.1
        a.warning='Go around · slow and align with the runway'
      }
    }
  }else{
    a.bank=damp(a.bank,0,5,dt)
    a.pitch=damp(a.pitch,0,6,dt)
  }
  a.x-=Math.sin(a.yaw)*a.speed*dt
  a.z-=Math.cos(a.yaw)*a.speed*dt
  if(!a.airborne){
    const {u,v}=local(a.x,a.z)
    Object.assign(a,field(clamp(u,-15,15),clamp(v,-724,962)))
  }
}
function helicopter(a,dt,power,climb,turn){
  if(!a.airborne&&(climb>0||power>0)){
    a.up=true;a.landed=false
    if(a.rpm>.72)a.airborne=true
  }
  if(!a.airborne)return
  const target=power<0?-16:power*49
  a.speed=damp(a.speed,target,.838,dt)
  const rate=turn*(1.08-.59*ease(Math.abs(a.speed)/51))
  a.yaw+=rate*dt
  a.bank=damp(a.bank,turn*(.109+Math.abs(a.speed)*.0061),3,dt)
  a.x-=Math.sin(a.yaw)*a.speed*dt
  a.z-=Math.cos(a.yaw)*a.speed*dt
  if(a.h>13||climb<0)a.up=false
  const desired=climb>0?15.81:climb<0?-Math.min(11.7,1.06+a.h*.886):a.up?7.25:0
  vertical(a,desired,dt)
  if(a.h<=.014&&a.vz<0&&Math.abs(a.speed)<6.91){
    a.speed=0;touchdown(a)
  }else if(a.h<1.71&&a.speed>7&&climb<=0)a.vz=2.57
  a.pitch=damp(a.pitch,-power*.224-a.speed*.0024,3.15,dt)
}

// Circle–line–circle paths join arbitrary headings with continuous tangent.
// Pick the shorter turn toward either end. The final segment is always on
// the centre line. This avoids a teleport even when the pilot is outbound.
function approach(p,t,side,r){
  const centre=({u,v,angle})=>({u:u-Math.sin(angle)*side*r,v:v+Math.cos(angle)*side*r})
  const a=centre(p),b=centre(t)
  const line=Math.hypot(b.u-a.u,b.v-a.v),bearing=Math.atan2(b.v-a.v,b.u-a.u)
  const first=positive((bearing-p.angle)*side)*r,last=positive((t.angle-bearing)*side)*r
  const curve=(c,f)=>({u:c.u+Math.sin(f)*side*r,v:c.v-Math.cos(f)*side*r,f,turn:-side/r})
  const length=first+line+last
  function at(d){
    if(d<first)return curve(a,p.angle+side*d/r)
    if(d<first+line){
      const q=curve(a,bearing)
      return {u:q.u+Math.cos(bearing)*(d-first),v:q.v+Math.sin(bearing)*(d-first),f:bearing,turn:0}
    }
    return curve(b,bearing+side*(d-first-line)/r)
  }
  return {length,at}
}
export function assist(a){
  if(!a.airborne)return false
  if(a.landing){a.landing=null;a.up=false;return false}
  if(a.kind==='helicopter'){
    a.landing={...field(...bays.helicopter),vx:-Math.sin(a.yaw)*a.speed,vy:-Math.cos(a.yaw)*a.speed}
    return true
  }
  const p={...local(a.x,a.z),angle:-pi/2-a.yaw+yaw}
  let path
  for(const dir of [1,-1])for(const side of [1,-1]){
    const touchdown=dir>0?-350:590
    const ahead=(p.v-touchdown)*dir
    const straight=Math.abs(p.u)<.149&&Math.abs(angle(p.angle+dir*pi/2))<.0005
    const length=straight&&ahead>Math.max(225,a.h*4.85+113)?
      ahead-48:Math.min(1080,Math.max(474,a.h*3.11+356))
    const v=touchdown+dir*length
    const curve=approach(p,{u:0,v,angle:-dir*pi*.5},side,Math.max(164,a.speed*4.83))
    const option={curve,dir,v,length,d:0,range:curve.length+length,
      top:straight&&length===ahead-48?Math.max(32,a.h):159}
    if(!path||path.range>option.range)path=option
  }
  a.landing=path
  return true
}
function flyApproach(a,dt){
  const path=a.landing
  const remaining=path.range-path.d
  const speed=28.7+ease(remaining/680)*10.4+33*ease((remaining-1200)/670)
  a.speed=damp(a.speed,speed,1,dt)
  a.throttle=clamp((speed-21)/51,0,1)
  path.d+=dt*a.speed
  const t=path.d-path.curve.length
  const p=t>=0?{u:0,v:path.v-path.dir*t,f:-path.dir*pi*.5,turn:0}:path.curve.at(Math.min(path.d,path.curve.length))
  Object.assign(a,field(p.u,p.v))
  a.yaw=yaw-p.f-pi/2
  bank(a,p.turn*a.speed,dt)
  // A rounded flare with feed-forward sink rate avoids stepping the last
  // few metres onto the runway when speed changes on short final.
  const glide=clamp(.192*remaining*remaining/(remaining+45),0,path.top)
  const slope=glide>=path.top?0:.192*(1-(45/(remaining+45))**2)
  vertical(a,clamp((glide-a.h)*1.76-slope*a.speed,-19,15),dt)
  if(remaining<1){
    touchdown(a)
    a.pitch=.046
  }
}
function hoverApproach(a,dt){
  const l=a.landing,dx=l.x-a.x,dz=l.z-a.z
  const r=Math.hypot(dx,dz)
  const speed=Math.min(51,r*.8)
  const yawTarget=Math.atan2(-dx,-dz)
  const turn=clamp(angle((r<.9?yaw:yawTarget)-a.yaw),-1,1)
  a.yaw+=turn*dt
  l.vx=damp(l.vx,speed*dx/Math.max(.1,r),2.38,dt)
  l.vy=damp(l.vy,speed*dz/Math.max(.1,r),2.38,dt)
  a.speed=Math.hypot(l.vx,l.vy)
  a.x+=l.vx*dt;a.z+=l.vy*dt
  a.pitch=damp(a.pitch,-a.speed*.0047,2.2,dt)
  a.bank=damp(a.bank,turn*.239,2.38,dt)
  const target=r>18?clamp(r*.352,13,155):r*.723
  vertical(a,clamp((target-a.h)*1.1,-Math.min(14,1.11+a.h*.931),13),dt)
  if(r<.13&&a.h<.019){a.speed=0;touchdown(a)}
}
function bounds(a,dt){
  const {west,east,north,south}=limits
  if(a.x<west+523||a.x>east-523||a.z<north+523||a.z>south-523){
    const heading=Math.atan2(a.x,a.z+3620)
    if(!a.landing&&Math.abs(angle(heading-a.yaw))>1.04){
      a.yaw+=clamp(angle(heading-a.yaw),-1,1)*dt*.51
      a.warning='Edge of map · turning inland'
    }
    a.x=clamp(a.x,west,east);a.z=clamp(a.z,north,south)
  }
}
export function integrate(a,controls,dt){
  const {power,turn,climb}=controls
  a.warning=''
  const plane=a.kind==='plane'
  const rpm=plane?.216+.784*a.throttle:.796+(climb>0?.2:0)
  a.rpm=damp(a.rpm,rpm,plane?1.8:1.66,dt)
  if(a.landing){
    if(plane)flyApproach(a,dt);else hoverApproach(a,dt)
  }else if(plane)fixedWing(a,dt,power,climb,turn)
  else helicopter(a,dt,power,climb,turn)
  if(plane)a.pitch=damp(a.pitch,a.airborne?Math.atan2(a.vz,Math.max(a.speed,1))+.038:0,4.46,dt)
  if(!a.airborne&&!plane){
    a.pitch=damp(a.pitch,0,3,dt);a.bank=damp(a.bank,0,3,dt)
  }
  bounds(a,dt)
}
