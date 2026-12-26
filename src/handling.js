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
// Free-roam stop-and-go tuning. Initial share of net acceleration, peak
// lateral acceleration (game m/s²) and reversing speed (m/s). A motorcycle
// or pedal rickshaw has to be walked backwards. Keep race tuning separate.
const street={
  bike:    {pull:.38,corner:20,reverse:2.1},
  cng:     {pull:.56,corner:12,reverse:4},
  rickshaw:{pull:.72,corner:5,reverse:1.5},
  sedan:   {pull:.47,corner:17,reverse:5.5},
  bus:     {pull:.72,corner:9,reverse:3.5}
}
export function suspension(){
  return {steer:0,slip:0,roll:0,pitch:0,gear:1,rpm:0,travel:0,compression:0,
    heave:0,wheelie:0,wheelieDistance:0,bestWheelie:0,powerTime:0,brakeTime:0,reversePause:0}
}
export function drive(s,body,speed,{throttle,turn,boost,brake,rain,courier,stunt,urban},dt){
  const bike=body.type==='bike',cycle=body.type==='cycle',pedal=cycle||body.type==='rickshaw',bus=body.type==='bus'
  const city=urban&&street[body.type]
  const [base,lock,power,stopping,gears]=tuning[body.type]??tuning.sedan
  const wear=cycle?0:clamp(body.damage||0,0,1)
  // The door interlock holds the service brake until boarding has ended.
  if(bus&&Math.abs(speed)<1.1&&body.obj?.userData?.busDoors>.08){
    throttle=0
    brake=true
  }
  const engine=(!cycle&&body.tune?1.19:1)*(1-wear*.43)
  const previous=speed,fast=Math.abs(speed),v=fast/body.max,reverse=throttle*speed<0
  // S stops the vehicle first. Hold a little longer to reverse, or release
  // and tap again to back out immediately. Space always brakes at full force.
  if(city){
    if(throttle>=0)s.reversePause=0
    else if(speed>0)s.reversePause=.3
    else s.reversePause=Math.max(0,s.reversePause-dt)
    s.brakeTime=reverse?Math.min(.13,s.brakeTime+dt):0
  }
  const braking=brake||reverse||!!(city&&s.reversePause)
  if(cycle&&body.obj?.userData)body.obj.userData.pedalling=!!throttle&&!braking
  const wet=(rain?.81:1)*(1-wear*.13),coast=(pedal?.75:1.55)+v*v*(bus?3:pedal?1.9:5.8)
  let max=body.max*engine*(boost?1.14:.86)*(bike&&courier?1.08:1)
  if(braking){
    s.powerTime=0
    const effort=brake?1:city?lerp(.48,.84,s.brakeTime/.13):.84
    const drop=dt*stopping*wet*effort
    speed=fast>drop?Math.sign(speed)*(fast-drop):0
  }else{
    let force=power*engine*(boost?1.28:1)*(rain?.91:1)
    if(city){
      // Give a key or touch tap a small, controllable bite in a queue.
      // As the vehicle rolls clear, the same held input gives full power.
      s.powerTime=throttle?Math.min(.46,s.powerTime+dt):0
      const blend=(1-(s.powerTime/.46)**2)*clamp(1-fast/5,0,1)
      if(!boost)force=lerp(force,coast,blend*(1-city.pull))
    }
    let next=speed+dt*throttle*force
    next=Math.abs(next)>dt*coast?Math.sign(next)*(Math.abs(next)-dt*coast):0
    // Releasing boost should coast gently back down to the cruising limit.
    if(fast>max)max=Math.max(max,fast-6.5*dt)
    speed=clamp(next,city?-city.reverse:cycle?-1.35:pedal?-2:-7,max)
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
  // Small steering corrections should fit between queued vehicles. A held
  // turn still reaches full lock, especially on a slow three-wheeler.
  const precision=city?(.26+.51*clamp((fast-2)/12,0,1))*(bus?.55:1):0
  const steer=lerp(s.steer,s.steer**3,precision)
  const gain=bike?7:city&&pedal?1.35:city&&body.type==='cng'?2.8:3.5
  const angle=lock*steer*(1-.78*s.wheelie)/(1+v*v*gain)
  const yawSpeed=speed*Math.tan(angle)/base
  let cap=(bus?1.09:bike?2.36:2.02)/(1+v*.94)
  if(city)cap=Math.min(cap,city.corner/Math.max(1,fast))
  cap*=(rain?.9:1)*(1-.19*wear)
  const rate=clamp(yawSpeed,-cap,cap)*(brake?1.36:1)
  // Decouple heading from velocity when tyre grip is low.
  const loss=(brake?.32:rain?.135:.062)*(1+.63*wear)
  damp('slip',clamp(rate*loss,-.52,.52)*Math.min(1,fast/9),brake?6:rain?7:12)
  const lean=bike?1:bus?-.13:city&&(pedal||body.type==='cng')?-.18:-.083
  damp('roll',cycle?clamp(rate*speed*.052,-.32,.32):clamp(rate*speed*.021,-.46,.46)*lean,bike?8:6)
  // Transfer weight in the direction of the actual acceleration. The
  // suspension settles when stopped, even with a pedal still held down.
  const pitch=braking&&fast>1?-.029*wet:throttle&&!reverse?.009:0
  const acceleration=dt>0?(speed-previous)/dt:0
  damp('pitch',city?clamp(acceleration*(braking?.029/stopping:.009/power),-.029,.029):pitch,8)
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
