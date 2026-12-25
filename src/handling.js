import {clamp,lerp} from './routes.js'

// Wheelbase, peak steering angle, acceleration, braking, engine ratios.
// Torque and stopping distances are compressed to suit 80 m city blocks.
const tuning={
  bike:[1.36,.54,11.6,26,[.29,.48,.7,.92,1.28]],
  cycle:[1.1,.59,3.35,7.8,[.36,.71,1.22]],
  sedan:[2.64,.6,9,21,[.28,.51,.76,1.22]],
  ambulance:[3.13,.58,7.3,17.8,[.28,.48,.73,1.22]],
  police:[2.77,.61,9.8,22,[.28,.51,.76,1.22]],
  cng:[1.88,.58,6.9,17,[.39,.71,1.25]],
  bus:[5.602,.68,5.35,13,[.31,.53,.78,1.19]],
  rickshaw:[1.86,.62,4.2,10,[1.25]]
}
export function suspension(){
  return {steer:0,slip:0,roll:0,pitch:0,gear:1,rpm:0,travel:0,compression:0,
    heave:0,wheelie:0,wheelieDistance:0,bestWheelie:0}
}
export function drive(s,body,speed,{throttle,turn,boost,brake,rain,courier,stunt},dt){
  const bike=body.type==='bike',cycle=body.type==='cycle',pedal=cycle||body.type==='rickshaw',bus=body.type==='bus'
  const [base,lock,power,stopping,gears]=tuning[body.type]??tuning.sedan
  const wear=cycle?0:clamp(body.damage||0,0,1)
  // The door interlock holds the service brake until boarding has ended.
  if(bus&&Math.abs(speed)<1.1&&body.obj?.userData?.busDoors>.08){
    throttle=0
    brake=true
  }
  const engine=(!cycle&&body.tune?1.19:1)*(1-wear*.43)
  const fast=Math.abs(speed),v=fast/body.max,reverse=throttle*speed<0
  const braking=brake||reverse
  if(cycle&&body.obj?.userData)body.obj.userData.pedalling=!!throttle&&!braking
  const wet=(rain?.81:1)*(1-wear*.13),coast=(pedal?.75:1.55)+v*v*(bus?3:pedal?1.9:5.8)
  let max=body.max*engine*(boost?1.14:.86)*(bike&&courier?1.08:1)
  if(braking){
    speed=Math.sign(speed)*Math.max(0,fast-dt*stopping*wet*(brake?1:.84))
  }else{
    // Releasing boost should coast gently back down to the cruising limit.
    let next=speed+dt*throttle*power*engine*(boost?1.28:1)*(rain?.91:1)
    next=Math.sign(next)*Math.max(0,Math.abs(next)-dt*coast)
    if(fast>max)max=Math.max(max,fast-6.5*dt)
    speed=clamp(next,cycle?-1.35:pedal?-2:-7,max)
  }
  const damp=(key,value,rate)=>s[key]=lerp(s[key],value,1-Math.exp(-dt*rate))
  damp('steer',turn,(turn?1:1.62)*(bus?5.4:bike?11.5:8.3))
  // The rear contact patch drives the bike. Let the fork settle before
  // resetting a run, so a tiny throttle correction doesn't split a streak.
  const lift=bike&&stunt&&throttle>0&&!braking&&speed>4&&Math.abs(s.steer)<.63
  const before=s.wheelie
  damp('wheelie',lift?(rain?.78:1):0,lift?4.7:braking?15:8)
  if(s.wheelie>.25){
    s.wheelieDistance+=Math.max(0,speed)*dt
    s.bestWheelie=Math.max(s.bestWheelie,s.wheelieDistance)
  }else if(s.wheelie<.06)s.wheelieDistance=0
  // Blend the low speed bicycle model with speed-limited yaw. Decouple
  // heading from velocity when tyre grip is low, especially on a wet stop.
  const angle=lock*s.steer*(1-.78*s.wheelie)/(1+v*v*(bike?7:3.5))
  const yawSpeed=speed*Math.tan(angle)/base
  const cap=(bus?1.09:bike?2.36:2.02)/(1+v*.94)*(rain?.9:1)*(1-.19*wear)
  const rate=clamp(yawSpeed,-cap,cap)*(brake?1.36:1)
  const loss=(brake?.32:rain?.135:.062)*(1+.63*wear)
  damp('slip',clamp(rate*loss,-.52,.52)*Math.min(1,fast/9),brake?6:rain?7:12)
  damp('roll',cycle?clamp(rate*speed*.052,-.32,.32):clamp(rate*speed*.021,-.46,.46)*(bike?1:bus?-.13:-.083),bike?8:6)
  damp('pitch',braking&&fast>1?-.029*wet:throttle&&!reverse?.009:0,8)
  s.travel+=speed*dt
  const ripple=.13*Math.sin(s.travel*1.92)+.06*Math.sin(s.travel*4.34)
  // Damped suspension with a landing impulse. Use small integration steps
  // even on low FPS machines to keep the spring stable and frame independent.
  const load=clamp(-s.pitch*16+ripple*Math.min(1,fast*.11)-s.wheelie*.28,-.32,.87)
  if(before>.25&&s.wheelie<=.25)s.heave+=8
  const freq=bus?13:bike?24:19
  for(let t=0;t<dt;t+=1/120){
    const step=Math.min(1/120,dt-t)
    s.heave+=((load-s.compression)*freq**2-1.18*freq*s.heave)*step
    s.compression=clamp(s.compression+s.heave*step,-.4,1)
  }
  let i=clamp(s.gear-1,0,gears.length-1)
  if(v>gears[i]&&i<gears.length-1)i++
  if(i>0&&v<gears[i-1]-.052)i--
  s.gear=speed<-.1?0:i+1
  damp('rpm',cycle?(throttle&&!braking?v:0):clamp(v/gears[i]+(throttle&&!braking?.12:0),0,1.06),11)
  return {speed,yaw:rate*dt,braking,steering:-angle/lock}
}
