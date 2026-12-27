// One small record per crossing route, reused for both directions.
// The traffic controller reads the actual horizontal velocity after a step.
export function crossingState(){
  return {vx:0,vz:0,look:0,scan:0,held:0,hurry:0,palm:0}
}

// Compare time intervals in the vehicle's own forward/sideways coordinates.
// A bike can be behind a stopped bus, then be across the walker’s path by
// the time they step clear of its nose. Check every lane, including the player.
function inspect(s,b,dx,dz,pace,reach,c,parked=false){
  const vehicle=c.body||c,speed=parked?0:c.speed||0
  const x=b.x-c.pos.x,z=b.z-c.pos.z
  if(x*x+z*z>Math.min(86,10+Math.abs(speed)*4.4)**2||Math.abs(c.pos.y||0)>1.6)return
  const u=-Math.sin(c.yaw),v=-Math.cos(c.yaw)
  const across=x*v-z*u,along=x*u+z*v
  const lateral=dx*v-dz*u,forward=dx*u+dz*v
  const width=vehicle.w*.5+.36,length=vehicle.l*.5+.43
  const inLane=Math.abs(across)<=width
  if(!inLane&&across*lateral>=0)return
  if(inLane){
    // Clear a lane already entered, especially when a driver has yielded.
    // Do not walk through a stationary vehicle straddling the crossing.
    if(Math.abs(along)<length&&Math.abs(across)>.01&&across*lateral>=0)return
    if(!parked&&Math.abs(forward)<.72&&Math.abs(along)>=length){
      if(along>0&&along<length+Math.max(2,speed*1.55))s.hurry=.9
      return
    }
  }
  const enter=inLane?0:(Math.abs(across)-width)/Math.abs(lateral)
  if(enter>reach)return
  const leave=Math.abs(lateral)<.001?Infinity:(width-across*Math.sign(lateral))/Math.abs(lateral)
  const relative=forward*pace-speed
  const a=along+relative*Math.max(0,enter/pace-.14)
  const bEnd=along+relative*Math.max(enter/pace,Math.min(4.4,leave/pace+.27))
  if(Math.min(a,bEnd)>length||Math.max(a,bEnd)<-length)return
  s.stop=true
  // If the crossing itself is occupied, return to the kerb. Short queues
  // get a chance to roll through first.
  if(parked||s.held>3.2&&Math.abs(speed)<.15&&Math.abs(along)<length)s.reverse=true
  if(enter<s.nearest){
    s.nearest=enter
    s.side=Math.sign(z*dx-x*dz)
    s.slow=Math.abs(speed)<5.5&&along>0&&along<length+9
  }
}

export function checkCrossing(s,w,g,dt,pace){
  const p=w.path,dx=w.dir*p.dx,dz=w.dir*p.dz,b=w.body.position
  const progress=w.dir===1?w.t:p.length-w.t
  // Left-hand street. Check the right first, then the opposite carriageway.
  // Near the centre, judge the next gap instead of waiting for both halves
  // of a busy road to be empty at once.
  const kerb=progress<p.half
  const reach=kerb?Math.min(4.6,p.length*.5-progress):1.58
  s.stop=s.reverse=s.slow=false
  s.nearest=Infinity;s.side=0
  s.hurry=Math.max(0,s.hurry-dt)
  if(progress<p.length-p.half){
    if(g.body&&g.type!=='foot'&&!g.transit?.riding&&!g.flight?.active)
      inspect(s,b,dx,dz,pace,reach,g)
    for(const c of g.traffic.drivers)if(c.active)inspect(s,b,dx,dz,pace,reach,c)
    for(const c of g.traffic.cops)if(c.active)inspect(s,b,dx,dz,pace,reach,c)
    for(const c of g.traffic.lake||[])if(c.active)inspect(s,b,dx,dz,pace,reach,c)
    for(const c of g.traffic.parked)if(c.rig.visible)inspect(s,b,dx,dz,pace,reach,c,true)
  }
  if(kerb)s.scan+=dt
  const scan=kerb&&s.scan<.9
  const centre=progress-p.length*.5
  const glance=scan?(s.scan<.36||s.scan>.67?-1:1):s.side||(centre>-.71&&centre<.15?.77:0)
  s.look+=(glance-s.look)*(1-Math.exp(-dt*13))
  if(Math.abs(s.look)<.01)s.look=0
  s.held=s.stop?s.held+dt:0
  // A short raised palm asks a slow driver for space. It never forces a
  // car to brake, and the walker still waits for a real gap.
  const signal=s.slow&&s.held>.55&&s.held<1.55
  s.palm+=((signal?1:0)-s.palm)*(1-Math.exp(-dt*8))
  return !scan&&!s.stop
}
