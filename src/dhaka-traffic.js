// Short city blocks and mixed traffic. Values are tuned for play in metres
// and seconds. A small rider can take a gap that a car behind cannot use.
import {clamp} from './routes.js'
import {laneOffset} from './transit-traffic.js'

// The passenger network uses the same streets for both directions. Ambient
// buses must also respect the direction inferred for a divided avenue.
export function busWithFlow(segment,direction,ahead=0){
  for(let e=segment;e&&e.at<=segment.at+ahead;e=e.next){
    const flow=direction(e.edge)
    if(flow&&flow!==(e.a===e.edge.start?1:-1))return false
  }
  return true
}

// A bus followed beyond the spawn horizon may reach a conflicting turn.
// Continue on the regular road graph, leaving the player timetable intact.
export function nextBusSegment(segment,graph,rng){
  if(segment.board&&(!segment.next||busWithFlow(segment.next,graph.direction)))return segment.next
  return graph.onward(segment,'bus',rng)
}

// Bumper clearance at rest, moving headway, launch acceleration, braking.
const behaviour={
  rickshaw:[.48,.66,1.28,3.6],bike:[.55,.5,4.7,6.4],cng:[.66,.59,3.25,5.6],
  sedan:[.83,.73,3.45,5.9],police:[.84,.72,3.8,6],bus:[1.05,.86,1.85,4.5]
}

export function driverProfile(c){
  const [space,headway,launch,brake]=behaviour[c.type]||behaviour.sedan
  // A driver keeps their temperament between frames, including after a stop.
  const patient=((c.id*17+3)%11)/10
  return {space:space*(.86+patient*.27),headway:headway*(.86+patient*.34),
    launch:launch*(1.11-patient*.22),brake,delay:.11+.26*patient+(c.type==='bus'?.22:0)}
}

export function followLimit(profile,gap,leadSpeed,rain=false){
  const room=gap-profile.space
  if(room<=0)return 0
  const time=profile.headway*(rain?1.35:1),decel=profile.brake*(rain?.75:1)
  // Match a moving leader at a short headway, easing in at walking pace
  // behind a stopped one. Cap closing speed by free braking distance.
  const approach=(room+leadSpeed*.38)/(time+.38)
  return Math.min(approach,Math.sqrt(leadSpeed*leadSpeed+2*decel*room))
}

export function pace(c,target,dt,g){
  const p=c.profile
  if(target<.12&&c.speed<.18){
    c.startAt=g.time+p.delay
    return 0
  }
  if(c.speed===0&&c.startAt>g.time)return 0
  const diff=target-c.speed
  // Throttle opens progressively. Actual hazards still get hard braking.
  const max=diff<0?p.brake*(diff< -3?2:1):p.launch*(g.rain?.84:1)
  const change=Math.min(max*dt,Math.abs(diff)*(1-Math.exp(-dt*(diff<0?7:2.4))))
  return Math.max(0,c.speed+Math.sign(diff)*change)
}

// A single scratch list per city, used only during one driver's decision.
// Project neighbours onto longitudinal and lateral axes, including the
// extent of the far corner of a bus swinging across a turn.
export function createSight(){
  const contacts=[]
  let car,x,z,dx,dz,n
  function add(p,w,l,yaw,speed,kind,walk){
    const u=p.x-x,v=p.z-z
    if(u*u+v*v>33*33)return
    const along=u*dx+v*dz,side=u*dz-v*dx
    if(along< -19||Math.abs(side)>12)return
    const angle=car.yaw-yaw,cos=Math.cos(angle),sin=Math.sin(angle)
    const a=Math.abs(cos),b=Math.abs(sin)
    const q=contacts[n]??(contacts[n]={})
    n++
    q.kind=kind;q.along=along;q.side=side;q.span=(car.w+w*a+l*b)*.5
    q.length=(car.l+l*a+w*b)*.5
    q.gap=along-q.length
    q.speed=walk?walk.vx*dx+walk.vz*dz:speed*cos
    q.across=walk?walk.vx*dz-walk.vz*dx:-speed*sin
    q.aligned=cos>.85;q.stopped=Math.abs(speed)<.2
  }
  function vehicle(o,kind){
    if(o!==car)add(o.pos,o.w,o.l,o.yaw,kind==='parked'?0:o.speed||0,kind)
  }
  const result={}
  function read(c,g,drivers,cops,parked,walkers){
    n=0;car=c;x=c.pos.x;z=c.pos.z;dx=-Math.sin(c.yaw);dz=-Math.cos(c.yaw)
    if(!g.transit?.riding&&!g.flight?.active&&Math.abs(g.pos.y||0)<2.2){
      const foot=g.type==='foot'
      add(g.pos,g.body?.w??.51,g.body?.l??.51,g.yaw,foot?0:g.speed||0,foot?'foot':'player')
    }
    for(const o of drivers)if(o.active)vehicle(o,'car')
    for(const o of cops)if(o.active)vehicle(o,'police')
    for(const o of parked)if(Math.abs(o.pos.y||0)<2.2)vehicle(o,'parked')
    for(const w of walkers)if(w.visible&&w.position.y<.1){
      add(w.position,.48,.48,0,0,'walker',w.userData.crossing)
    }
    let limit=Infinity,leader=null
    for(let i=0;i<n;i++){
      const q=contacts[i],foot=q.kind==='foot',person=foot||q.kind==='walker'
      if(q.along<=0)continue
      const margin=person?.38:q.kind==='player'?.26:.12
      const reach=q.span+margin
      // A walker already stepping into the gap gets time to finish.
      const horizon=Math.min(1.55,Math.max(.15,q.gap/Math.max(1,c.speed)))
      const crossing=person&&Math.abs(q.side+q.across*horizon)<reach
      if(Math.abs(q.side)>reach&&!crossing)continue
      const gap=q.gap-(person?.78:q.kind==='player'?.38:0)
      let speed=followLimit(c.profile,gap,Math.max(0,q.speed),g.rain)
      // The priority car may inch past a stopped crossing approach. The
      // swept body is still checked, and pedestrians always keep priority.
      if(c.box&&q.kind==='car'&&!q.aligned&&q.stopped&&c.wait>.32)speed=Math.max(speed,1.16)
      if(speed<limit||speed===limit&&q.gap<leader.gap){limit=speed;leader=q}
    }
    result.limit=limit;result.leader=leader
    return result
  }

  // Check the entire move, including someone closing from behind. A gap
  // that's clear only at the intended finishing point isn't a usable gap.
  function free(move,passing=false){
    const t=Math.min(1.6,.28+Math.abs(move)*.58)
    const min=Math.min(0,move),max=Math.max(0,move)
    for(let i=0;i<n;i++){
      const q=contacts[i]
      const future=q.along+(q.speed-car.speed)*t
      if(Math.max(q.along,future)< -q.length-.7||q.gap>Math.max(7,car.speed*t+3))continue
      const person=q.kind==='walker'||q.kind==='foot'
      const span=q.span+(person?.5:q.kind==='player'?.34:.17)
      const side=q.side+q.across*t
      if(Math.min(q.side,side)>max+span||Math.max(q.side,side)<min-span)continue
      if(q.along<=q.length+.28||person||q.speed<-.1)return false
      // Move over behind a slower vehicle, then accelerate past it.
      if(passing&&Math.abs(q.side-move)<span)return false
      if(!passing&&future<q.length+.75)return false
    }
    return true
  }
  return {read,free}
}

// Steering intent persists while overtaking. Work in road offsets, positive
// towards the left kerb. Start a move only if there is a way back before
// the next corner. On a narrow street a bike may fit where a CNG cannot.
export function chooseLine(c,sight,leader,g,left){
  const e=c.segment,edge=e.edge,base=laneOffset(c,edge),old=c.shift||0
  const bike=c.type==='bike',small=bike||c.type==='cng'
  const straight=c.next&&e.dx*c.next.dx+e.dz*c.next.dz>.93
  const clearOfTurn=left>(straight&&e.b.links.length===2?4:10)&&c.station>4
  const inner=c.w*.5+.22-base,outer=edge.width*.5-c.w*.5-.3-base
  if(c.filterUntil>g.time&&clearOfTurn){
    const goal=clamp(c.line,inner,outer)
    return Math.abs(goal-old)<.02||sight.free(goal-old,true)?goal:old
  }

  if(clearOfTurn&&c.courtesyUntil>g.time&&c.speed<10){
    const move=outer-old
    if(move>.1&&sight.free(move))return outer
  }
  if(clearOfTurn&&leader&&leader.aligned&&leader.gap<5.8+c.speed*.67&&leader.gap>.25&&
    leader.kind!=='walker'&&leader.kind!=='foot'&&leader.speed>=0&&
    leader.speed<Math.min(c.cruise*.78,small?6.4:3.6)&&c.speed<(small?8.5:6.5)){
    const pad=leader.kind==='player'?.35:bike?.23:.3
    const pass=side=>{
      const dest=old+leader.side+side*(leader.span+pad)
      return dest<=outer&&dest>=inner&&sight.free(dest-old,true)?dest:null
    }
    // Right side first. Small vehicles also use a clear strip at the kerb.
    const goal=pass(-1)??(small||leader.kind==='parked'||leader.kind==='player'?pass(1):null)
    if(goal!=null){
      c.line=goal;c.filterUntil=g.time+Math.min(4.4,1.85+Math.abs(goal-old)*.59+leader.length*.16)
      return goal
    }
  }
  // Do not cut back into the rider just passed.
  if(Math.abs(old)>.03&&!sight.free(-old))return clamp(old,inner,outer)
  return 0
}

// The closest driver ahead may edge left after hearing the player's horn.
// Never override the stop line, boarding interlock, or somebody alongside.
export function requestRoom(g,drivers){
  const dx=-Math.sin(g.yaw),dz=-Math.cos(g.yaw)
  let closest=20,driver
  for(const c of drivers){
    if(!c.active||c.type==='bus'||c.doors||!c.segment||Math.cos(g.yaw-c.yaw)<.84)continue
    const x=c.pos.x-g.pos.x,z=c.pos.z-g.pos.z,ahead=x*dx+z*dz
    if(ahead<=0||ahead>=closest||Math.abs(x*dz-z*dx)>(g.body.w+c.w)*.5+.48)continue
    closest=ahead;driver=c
  }
  if(driver)driver.courtesyUntil=g.time+2.6
  return driver
}

// A held vehicle must not slide across the road, even when it has already
// chosen a new gap. Faster two-wheelers can take a sharper diagonal.
export function steerAcross(c,goal,dt){
  if(c.doors||c.braked>0||c.speed<.08)return c.shift
  const rate=Math.min(c.type==='bike'?1.76:1.4,c.speed*(c.type==='bus'?.31:.62))
  return c.shift+clamp(goal-c.shift,-dt*rate,dt*rate)
}
