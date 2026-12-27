import {Euler,Quaternion,Vector3,MathUtils} from 'three'
import {PI,TAU,sin,cos,mix,smooth,sat} from './human-geometry.js'

// One stride is a complete left-right cycle. The two feet share a clock
// that advances with ground distance (including collision response).
export function stride(speed){
  const run=smooth(2.55,3.93,speed)
  return mix(.96+.205*Math.min(2.7,speed),1.015+.318*speed,run)
}

// In-place turns pivot around one foot. Each planted shoe counter-rotates
// by the body's heading change until it is lifted for the next short step.
function pivot(feet,delta,dt,moving){
  if(moving||!dt||Math.abs(delta)>1.35){
    feet.angle[0]=feet.angle[1]=feet.lift[0]=feet.lift[1]=0
    feet.swing=-1
    return
  }
  // Limit ankle twist on very fast mouse flicks and pedestrian U-turns.
  for(let i=0;i<2;i++)feet.angle[i]=MathUtils.clamp(feet.angle[i]-delta,-.83,.83)
  if(feet.swing<0){
    const [left,right]=feet.angle
    const next=Math.abs(left)===Math.abs(right)?Number(delta<0):Number(Math.abs(left)<Math.abs(right))
    const movingTurn=Math.abs(delta)>.002
    if(Math.abs(feet.angle[next])<(movingTurn?.2:.014))return
    feet.swing=next;feet.elapsed=0
    feet.duration=movingTurn?.161:.209
    feet.initial=feet.angle[next]+delta
  }
  const i=feet.swing
  feet.initial=MathUtils.clamp(feet.initial-delta,-.83,.83)
  feet.elapsed+=dt
  const u=sat(feet.elapsed/feet.duration)
  const anticipation=MathUtils.clamp(delta/dt*.089,-.21,.21)
  feet.angle[i]=mix(feet.initial,anticipation,smooth(0,1,u))
  feet.lift[i]=.054*sin(PI*u)
  if(u===1)feet.swing=-1
}
export function gaitClock(group,scale,pose){
  let last=-Infinity,yaw=0,speed=0,turn=0,phase=0,amount=0
  // Two different responses to a change of pace create a short, signed
  // impulse for the shoulders without disturbing planted shoe positions.
  const feet={angle:[0,0],lift:[0,0],swing:-1,drive:0,group,scale}
  let intent=0,momentum=0
  return (distance,dt,time,seed=0)=>{
    const heading=group.rotation.y
    feet.ground=group.userData.motion?.ground
    const travel=distance/(scale*group.scale.x)
    const velocity=dt>0?Math.min(9,Math.abs(travel)/dt):0
    const reset=time<last||time-last>.25||!dt
    if(reset){
      phase=.238+seed
      speed=velocity
      intent=momentum=velocity
      amount=velocity>.01?1:0
      yaw=heading;turn=0
    }
    const moving=velocity>.01
    intent=MathUtils.damp(intent,velocity,24,dt)
    momentum=MathUtils.damp(momentum,velocity,5.4,dt)
    feet.drive=Math.tanh((intent-momentum)*.69)
    const delta=Math.atan2(sin(heading-yaw),cos(heading-yaw))
    pivot(feet,delta,dt,moving||reset)
    turn=MathUtils.damp(turn,MathUtils.clamp(delta/Math.max(.001,dt*3),-1,1),12,dt)
    yaw=heading;last=time
    // Keep the length of the final stride during braking. Shrinking it
    // abruptly would pull a planted foot back under the pelvis in one tick.
    if(moving)speed=MathUtils.damp(speed,velocity,18,dt)
    if(!moving&&amount<.003)speed=amount=0
    amount=MathUtils.damp(amount,moving?1:0,moving?17:14,dt)
    phase=(phase+travel/stride(speed))%1
    pose(phase*TAU,speed,amount,time,turn,feet)
  }
}

const soles=[new Vector3(),new Vector3()]
const rotations=[new Quaternion(),new Quaternion()]
const airborne=[0,0]
const upper=new Vector3(),offset=new Vector3(),angles=new Euler()
const inverse=new Quaternion(),upperRotation=new Quaternion(),target=new Quaternion()
const thigh=.404,shin=.372
const reach=thigh+shin-.00035
function plant(joints,i,x,z,yaw,pitch,clearance,weight=1){
  // Layer guard and exit animation in contact space. Blending the knee,
  // hip and ankle rotations separately can push a shoe through the ground.
  const goals=joints[0].userData.contacts??=[{},{}]
  const goal=goals[i]
  if(weight<1&&goal.x!==undefined){
    x=mix(goal.x,x,weight);z=mix(goal.z,z,weight)
    yaw=mix(goal.yaw,yaw,weight);pitch=mix(goal.pitch,pitch,weight)
    clearance=mix(goal.clearance,clearance,weight)
  }
  goal.x=x;goal.z=z;goal.pitch=pitch;goal.yaw=yaw;goal.clearance=clearance
  // The outsole is formed by two rings at the ankle. Pin the lowest edge
  // of either ring to the ground, including during heel strike and push-off.
  const heel=pitch>=0,c=cos(pitch),s=sin(pitch)
  const height=Math.max(.081*c+(heel?.075:-.181)*s,.072*c+(heel?.088:-.194)*s)
  const pivot=.081*s+(heel?.075:-.181)*(1-c)
  airborne[i]=smooth(0,.027,clearance)
  soles[i].set(x+sin(yaw)*pivot,height+.0015+clearance,z+cos(yaw)*pivot)
  rotations[i].setFromEuler(angles.set(pitch,yaw,0,'YXZ'))
}
function solve(joints,sides){
  const hips=joints[0]
  // Keep the leg just short of hyperextension. Only a weight-bearing foot
  // can lower the pelvis. The swinging foot may have a shorter reach.
  let height=hips.position.y
  for(let i=0;i<2;i++){
    const foot=soles[i]
    upper.copy(joints[sides[i].leg].position).applyQuaternion(hips.quaternion)
    const x=foot.x-hips.position.x-upper.x,z=foot.z-hips.position.z-upper.z
    const down=Math.sqrt(Math.max(.20,reach*reach-x*x-z*z))
    foot.y+=airborne[i]*Math.max(0,height+upper.y-foot.y-down)
    height=Math.min(height,foot.y-upper.y+down)
  }
  hips.position.y=height
  inverse.copy(hips.quaternion).invert()
  for(let i=0;i<2;i++){
    const {leg,knee,ankle}=sides[i],a=joints[leg],b=joints[knee],c=joints[ankle]
    // During a fall the torso can rotate almost horizontal. Measure knee
    // flexion in the vertical plane, then transform back to pelvis space.
    const tilted=hips.rotation.x!==0
    offset.copy(soles[i]).sub(hips.position)
    if(tilted)offset.sub(upper.copy(a.position).applyQuaternion(hips.quaternion))
    else offset.applyQuaternion(inverse).sub(a.position)
    const d=Math.sqrt(offset.x*offset.x+offset.y*offset.y)
    const bend=Math.acos(MathUtils.clamp((offset.lengthSq()-thigh*thigh-shin*shin)/(2*thigh*shin),-.999,.9999))
    const angle=Math.atan2(-offset.z,d)+Math.atan2(shin*sin(bend),thigh+shin*cos(bend))
    target.setFromEuler(angles.set(angle,0,Math.atan2(offset.x,-offset.y),'ZXY'))
    if(tilted)target.premultiply(inverse)
    a.quaternion.copy(target)
    b.rotation.x=-bend
    target.copy(b.quaternion).invert().multiply(upperRotation.copy(a.quaternion).invert())
      .multiply(inverse).multiply(rotations[i])
    c.quaternion.copy(target)
  }
}
export function gaitFeet(joints,sides,look,phase,speed,amount,run,feet,capture){
  const length=stride(speed)
  // A walk has two periods of double support. A run has a distinct flight
  // phase between each pair of contacts, with the rear knee folding early.
  const contact=mix(.586-.03*smooth(1.72,2.55,speed),.619/length,run)
  const front=mix(.396*contact*length,.214,run)
  let support=-Infinity
  for(let i=0;i<2;i++){
    const side=sides[i].s
    const f=((phase/TAU+(i===0?.5:0))%1+1)%1
    const lift=sat((f-contact)/(1-contact))
    const bell=sin(PI*lift)
    // Cubic recovery matches the velocity of the stance at both ends.
    const foot=front+length*(lift*lift*(3-2*lift)-f)
    const peak=contact+mix(.065,.087,run)
    const toe=smooth(contact*mix(.63,.49,run),peak,f)*(1-smooth(peak,.884,f))
    const heel=smooth(.842,.985,f)+1-smooth(0,.10,f)
    const pitch=(heel*mix(.226,.055,run)-toe*mix(.718,1.16,run))*amount
    const clearance=amount*bell**1.48*mix(.088-.043*lift,.476-.215*lift,run)
    const relaxed=side*(look.id===1?.08:look.large?.156:.124)*look.w
    const width=side*look.w*(.073-.014*run+.041*bell)
    const rest=side*(look.id===0?-.047:look.id===1?.038:-.031)
    const twist=feet?.angle[i]||0
    const x=relaxed*cos(twist)+rest*sin(twist),z=rest*cos(twist)-relaxed*sin(twist)
    const swing=bell*amount*smooth(.005,.033,clearance)
    const k=7+i*3
    const spread=capture?capture[k+2]*.18*swing:0
    const reach=capture?capture[k+1]*.18*swing:0
    const rise=capture?capture[k]*.22*swing:0
    plant(joints,i,mix(x,width,amount)+spread,mix(z,-foot,amount)-reach,-side*mix(.142,.048,amount)+twist,
      pitch,Math.max(clearance*.84,clearance+rise)+(feet?.lift[i]||0))
    if(feet?.ground){
      // Probe a heel and forefoot separately. A step edge is a hard
      // support, not a ramp. Ignore gaps and walls outside a single riser.
      const {group,ground}=feet,scale=feet.scale*group.scale.x
      const p=group.position,yaw=group.rotation.y,sole=soles[i]
      const wx=p.x+scale*(sole.x*cos(yaw)+sole.z*sin(yaw))
      const wz=p.z+scale*(sole.z*cos(yaw)-sole.x*sin(yaw))
      const hy=ground(wx+.052*scale*sin(yaw),wz+.052*scale*cos(yaw))
      const ty=ground(wx-.139*scale*sin(yaw),wz-.139*scale*cos(yaw))
      const height=Math.max(Number.isFinite(hy)?hy:-Infinity,Number.isFinite(ty)?ty:-Infinity)
      if(Math.abs(height-p.y)<.32){
        const delta=(height-p.y)/scale
        sole.y+=delta+Math.abs(delta)*bell*.38
        if(airborne[i]<.5)support=Math.max(support,delta)
      }
    }
  }
  if(Number.isFinite(support))joints[0].position.y+=support
  solve(joints,sides)
}

export function guardFeet(joints,sides,look,weight,step,block,lunge,fall){
  for(let i=0;i<2;i++){
    const side=sides[i].s,lead=side<0
    const spread=look.w*(.17+.024*block)
    const forward=lead?.19+step*(.08+Math.max(0,lunge-.25)):-.175+step*Math.max(0,lunge-.26)
    const rise=lead?.041*sin(PI*step):0
    const pitch=mix(lead?0:-.134-.408*step,lead?1.29:.64,fall)
    plant(joints,i,side*spread,mix(-forward,lead?-.339:-.092,fall),lead?.12:-.42,pitch,rise,weight)
  }
  solve(joints,sides)
}

// Keep the model's origin on the road through a car exit. Its pelvis starts
// at seat height while the feet sweep from the pedals over the sill in turn.
export function dismount(joints,sides,look,doorSide,height,time){
  const rise=smooth(.535,1.06,time),grounded=smooth(.927,1.26,time)
  if(grounded===1)return
  const seat=height/look.scale
  joints[0].position.y+=seat*(1-rise)-.037*sin(PI*rise)
  for(let i=0;i<2;i++){
    const s=sides[i].s,delay=s===doorSide?0:.124
    const swing=smooth(.35+delay,.755+delay,time)
    const step=smooth(.73+delay,1.09+delay,time)
    const width=look.w*s*(.125+.045*swing)
    const z=mix(-.458+.034*s,-.158,swing)+.259*step*s
    const lift=(Math.max(0,seat)+.093)*(1-swing)+.076*sin(PI*swing)
    plant(joints,i,width,z,-s*.127,mix(.176,0,step)-.15*sin(PI*swing),lift,1-grounded)
  }
  solve(joints,sides)
}

// Foot contacts are world-grounded even when a shorter actor sits on the
// same bench. One shoe rests slightly behind the knee, the other forward.
export function seatFeet(joints,sides,look,weight=1){
  const spread=(look.woman?.101:look.large?.183:.143)*look.w
  for(let i=0;i<2;i++){
    const s=sides[i].s
    plant(joints,i,s*spread,-.368-.068*s,-.14*s,0,0,weight)
  }
  solve(joints,sides)
}
