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
  const flow=graph.avenue||graph.direction,next=segment.next
  if(segment.board&&(!next||busWithFlow(next,flow)&&!trap(next,graph)))return next
  return graph.onward(segment,'bus',rng)||(next&&busWithFlow(next,flow)?next:undefined)
}
// Does the line run into a wrong way before there is another street that a bus
// can take? Then it has to turn off already here, or it would stand there. The
// map does not change, so each piece of a line is looked at once.
export function trap(segment,graph){
  if(segment.trap!==undefined)return segment.trap
  const flow=graph.avenue||graph.direction,seen=[]
  let e=segment,answer=false
  for(;e;e=e.next){
    if(e.trap!==undefined){answer=e.trap;break}
    seen.push(e)
    const wrong=e.next&&!busWithFlow(e.next,flow)
    if(graph.leaves?.(e,'bus')??true){answer=false;break}
    if(wrong){answer=true;break}
  }
  for(const s of seen)s.trap=answer
  return answer
}

// Bumper clearance at rest, moving headway, launch acceleration, braking.
const behaviour={
  rickshaw:[.48,.66,1.28,3.6],bike:[.55,.5,4.7,6.4],cng:[.66,.59,3.25,5.6],
  sedan:[.83,.73,3.45,5.9],police:[.84,.72,3.8,6],bus:[1.05,.86,1.85,4.5],
  ambulance:[.8,.62,3.2,5.8]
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
export function createSight(overlap){
  const contacts=[],pose={pos:{x:0,z:0},yaw:0,w:0,l:0}
  let car,x,z,dx,dz,n
  function add(p,w,l,yaw,speed,kind,walk,who=null){
    const u=p.x-x,v=p.z-z
    if(u*u+v*v>33*33)return
    const along=u*dx+v*dz,side=u*dz-v*dx
    if(along< -19||Math.abs(side)>12)return
    const angle=car.yaw-yaw,cos=Math.cos(angle),sin=Math.sin(angle)
    const a=Math.abs(cos),b=Math.abs(sin)
    const q=contacts[n]??(contacts[n]={})
    n++
    q.kind=kind;q.who=who;q.along=along;q.side=side;q.span=(car.w+w*a+l*b)*.5
    q.length=(car.l+l*a+w*b)*.5
    q.gap=along-q.length
    q.speed=walk?walk.vx*dx+walk.vz*dz:speed*cos
    q.across=walk?walk.vx*dz-walk.vz*dx:-speed*sin
    q.aligned=cos>.85;q.stopped=Math.abs(speed)<.2
  }
  function vehicle(o,kind){
    if(o!==car)add(o.pos,o.w,o.l,o.yaw,kind==='parked'?0:o.speed||0,kind,undefined,o)
  }
  // In a turn the nose points at things beside the street for a moment, and past
  // others that are in the way. For a parked car the line along the street
  // decides. Null when it does not stand on this street or the next.
  function beside(c,q){
    const o=q.who
    q.line=null;q.here=false
    for(const e of [c.segment,c.next]){
      if(!e?.a)continue
      const u=o.pos.x-e.a.x,v=o.pos.z-e.a.z,along=u*e.dx+v*e.dz
      if(along<0||along>e.l)continue
      const cos=Math.abs(Math.sin(o.yaw)*e.dx+Math.cos(o.yaw)*e.dz),sin=Math.sqrt(Math.max(0,1-cos*cos))
      // Where it stands across the street and how much room it takes from us.
      q.line=u*e.dz-v*e.dx-laneOffset(c,e.edge);q.need=(c.w+o.w*cos+o.l*sin)*.5;q.here=e===c.segment
      return Math.abs(q.line-(c.shift||0))>q.need+.14
    }
    return null
  }
  const result={}
  function read(c,g,drivers,cops,parked,walkers,marchers){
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
    if(marchers)for(const w of marchers)if(w.visible&&w.position.y<.1)add(w.position,.48,.48,0,0,'walker',w.userData.crossing)
    let limit=Infinity,leader=null
    for(let i=0;i<n;i++){
      const q=contacts[i],foot=q.kind==='foot',person=foot||q.kind==='walker'
      // Once the nose is past the corner of a parked car it is no reason to
      // stop any more. The outlines still may not touch.
      if(q.along<=0||q.kind==='parked'&&q.gap<-.35)continue
      const margin=person?.38:q.kind==='player'?.26:.12
      const reach=q.span+margin
      // A walker already stepping into the gap gets time to finish.
      const horizon=Math.min(1.55,Math.max(.15,q.gap/Math.max(1,c.speed)))
      const crossing=person&&Math.abs(q.side+q.across*horizon)<reach
      const clear=q.kind==='parked'&&q.who?beside(c,q):null
      if(clear??(Math.abs(q.side)>reach&&!crossing))continue
      // Stop far enough behind a parked car to steer out from standstill. That
      // room is for later: use it only while the way out is open. Whoever is
      // still coming round the corner rolls on, clear of the others.
      const out=q.kind==='parked'&&c.type!=='bus'&&!c.opening&&q.here&&c.station>3?1.7:0
      const gap=q.gap-(person?.78:q.kind==='player'?.38:out)
      let speed=followLimit(c.profile,gap,Math.max(0,q.speed),g.rain)
      // The priority car may inch past a stopped crossing approach. The
      // swept body is still checked, and pedestrians always keep priority.
      if(c.box&&q.kind==='car'&&!q.aligned&&q.stopped&&c.wait>.32)speed=Math.max(speed,1.16)
      if(speed<limit||speed===limit&&q.gap<leader.gap){limit=speed;leader=q}
    }
    result.limit=limit;result.leader=leader
    return result
  }

  // From standstill the estimates above are too careful: somebody who stands
  // at an angle behind looks as if they were beside. Try the real outlines on
  // the way out, a little forward for every bit sideways.
  function sweeps(o,move){
    pose.yaw=car.yaw;pose.w=car.w+.08;pose.l=car.l+.08
    for(let k=1;k<4;k++){
      const s=move*k/3,f=Math.abs(s)/(car.type==='bus'?.31:car.slant||.85)
      pose.pos.x=x+dx*f+dz*s;pose.pos.z=z+dz*f-dx*s
      if(overlap(pose,o))return true
    }
    return false
  }
  // Check the entire move, including someone closing from behind. A gap
  // that's clear only at the intended finishing point isn't a usable gap.
  function free(move,passing=false){
    const t=Math.min(1.6,.28+Math.abs(move)*.58)
    const min=Math.min(0,move),max=Math.max(0,move)
    for(let i=0;i<n;i++){
      const q=contacts[i]
      const future=q.along+(q.speed-car.speed)*t
      if(overlap&&q.who&&q.stopped&&car.speed<1.2&&car.stuck>1.5){
        if(sweeps(q.who,move))return false
        continue
      }
      const person=q.kind==='walker'||q.kind==='foot'
      // Nobody lets a driver out who has stood behind a parked car for long
      // enough, so in the end the nose goes out first. Whoever comes up stops.
      const late=car.stuck>10&&!person
      if(Math.max(q.along,late?q.along:future)< -q.length-(late?.3:.7)||q.gap>Math.max(7,car.speed*t+3))continue
      // Away from somebody on the other side is always possible.
      if(!person&&q.side*move<0&&Math.abs(q.side)>q.span*.6&&Math.abs(q.across)<.4)continue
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
  // The lane beside a crowd. People keep to their own strip, so only what is
  // in that lane counts, and whoever comes up in it from behind.
  function lane(move){
    const min=Math.min(0,move),max=Math.max(0,move)
    for(let i=0;i<n;i++){
      const q=contacts[i],person=q.kind==='walker'||q.kind==='foot'
      const there=Math.abs(q.side-move)<q.span+(person?.45:.2)
      if(person){if(there&&q.along>-q.length&&q.gap<8)return false;continue}
      const beside=Math.abs(q.along)<q.length+.4
      if(beside&&q.side>min-q.span&&q.side<max+q.span)return false
      if(!there)continue
      if(q.along<0){if(q.along>-q.length-1.2-Math.max(0,q.speed-car.speed)*2.3)return false}
      else if(q.gap<1.4||q.gap<9&&q.speed<.6)return false
    }
    return true
  }
  // How much of a move towards the left kerb is possible without pressing into
  // somebody who stands or rides there, or getting stuck behind a parked car?
  function over(move){
    for(let i=0;i<n;i++){
      const q=contacts[i]
      if(q.side>0&&q.along>-q.length-.5&&q.gap<(q.kind==='parked'?9:.5))move=Math.min(move,Math.max(0,q.side-q.span-.2))
    }
    return move
  }
  return {read,free,lane,over}
}

// Some people have a strip of the street to themselves, see road-reservations.
// A driver slows down early, stays behind them at their pace and passes only
// where the street runs one way and a whole lane is free, at not much more
// than a run. Everybody has to think about it first, some for a good while. A
// bus full of passengers does not squeeze past anybody.
const thinking={bike:[.5,2],cng:[1.2,4],sedan:[3,9],police:[1,3],rickshaw:[6,12]}
export const passing=2.8
export function createCourtesy(city,graph){
  const way={limit:Infinity,shift:null}
  return function courtesy(c,g,sight,siren){
    way.limit=Infinity;way.shift=null;c.leaves=false
    const road=city.reservations
    if(!road?.size&&!c.wide){c.queued=c.held=false;c.passAt=0;return way}
    const q=road?.size?road.ahead(c,90):null
    const edge=c.segment.edge,half=c.w*.5,base=laneOffset(c,edge),own=half+.18
    const here=c.wide?base+(c.shift||0):Math.max(own,base+(c.shift||0))
    if(!q){
      // Nobody loses patience in the moment in which the queue sets off.
      if(c.queued)c.wait=0
      c.queued=c.held=c.pass=false;c.passAt=0
      if(c.siren){
        // The ambulance stays on the free side also where the queue is longer
        // than its driver can see.
        if(road?.size&&c.wide&&graph.direction(edge)&&.6+3.4<=edge.width*.5)way.shift=Math.min(here,.6-half)-base
        return way
      }
      // Back to the left once nobody is alongside any more.
      if(c.wide&&here>=own-.02)c.wide=false
      if(c.wide&&!sight.free(own+.05-here))way.shift=here-base
      return way
    }
    const clear=here+half+.25<=q.lo||here-half-.25>=q.hi
    // Clear of the people, and of a bus that waits behind them in its lane.
    const line=Math.min(q.lo-(c.siren?.65:.8),.6)-half
    if(clear&&(c.pass||c.siren||!c.wide)){
      // Alongside. Nobody goes fast with people an arm's length away.
      const top=c.siren?q.lo>2.3?5.4:3.4:siren&&siren!==c?4.2:passing
      c.queued=c.held=false
      if(q.gap<30)way.limit=Math.sqrt(top*top+2.4*Math.max(0,q.gap-1.5))
      if(c.wide)way.shift=Math.min(line,here)-base
      return way
    }
    // While nobody has set foot on the road, who is too close to stop goes on.
    if(q.gap<(q.entry.open?1.5+c.speed*c.speed/9:-1.3)){
      // They formed up around somebody who was standing here. Out comes first,
      // forward and towards the middle of the road, through a red light too.
      c.queued=c.held=false;c.leaves=true
      way.limit=q.gap<-2?4.2:2.6
      if(graph.direction(edge)&&line>half+3.4-edge.width*.5){c.wide=true;way.shift=line-base}
      return way
    }
    const pace=Math.max(0,q.pace),patient=c.type==='bus'
    c.queued=true;c.held=q.gap<20
    way.limit=Math.min(followLimit(c.profile,q.gap-(patient?1.7:3.5),pace,g.rain),Math.sqrt(pace*pace+2.3*Math.max(0,q.gap-4)))
    if(patient){c.pass=false;return way}
    // Nobody overtakes round a corner, against the traffic, or in front of an
    // ambulance. The strip beside the median belongs to the metro piers.
    const open=graph.direction(edge)&&graph.direction(q.edge)&&(!q.entry.hold||c.siren)&&line>=half+3.4-edge.width*.5&&
      (!c.next||c.segment.l-c.station>14||graph.direction(c.next.edge))
    if(!c.passAt&&(q.gap<18||c.siren)){
      const [least,more]=thinking[c.type]||thinking.sedan
      c.passAt=g.time+(c.siren?0:least+more*((c.id*7+5)%11)/10)
    }
    if(c.siren&&open)c.pass=true
    else if(!open||siren&&siren!==c)c.pass=false
    else if(!c.pass&&c.passAt&&g.time>=c.passAt&&sight.lane(line-here))c.pass=true
    if(c.pass){
      c.wide=true;way.shift=line-base
      // Roll while pulling out: a car does not move sideways on the spot.
      if(q.gap>1)way.limit=Math.max(way.limit,c.siren?2.4:Math.min(1.3,.4+q.gap*.35))
    }else if(c.wide&&here<own)way.shift=siren&&siren!==c&&sight.free(own+.05-here)?own+.05-base:here-base
    return way
  }
}

// How far two outlines are inside each other, 0 when they do not touch. Two
// that already touch may still move apart, only never any deeper.
export function depth(a,b){
  const dx=a.pos.x-b.pos.x,dz=a.pos.z-b.pos.z
  const c=Math.abs(Math.cos(a.yaw-b.yaw)),s=Math.abs(Math.sin(a.yaw-b.yaw))
  let least=Infinity
  for(let i=0;i<2;i++){
    const p=i?b:a,q=i?a:b,u=Math.cos(p.yaw),v=Math.sin(p.yaw)
    least=Math.min(least,(p.w+q.w*c+q.l*s)*.5-Math.abs(u*dx-v*dz),(p.l+q.l*c+q.w*s)*.5-Math.abs(v*dx+u*dz))
  }
  return Math.max(0,least)
}

// Steering intent persists while overtaking. Work in road offsets, positive
// towards the left kerb. Start a move only if there is a way back before
// the next corner. On a narrow street a bike may fit where a CNG cannot.
export function chooseLine(c,sight,leader,g,left){
  const e=c.segment,edge=e.edge,base=laneOffset(c,edge),old=c.shift||0
  const bike=c.type==='bike',small=bike||c.type==='cng'
  const straight=c.next&&e.dx*c.next.dx+e.dz*c.next.dz>.93
  // Somebody who has stood behind a parked car for a while may also pull out
  // close to a corner. Otherwise they would stand there for good.
  const held=(c.wait>2||c.stuck>3||Math.abs(old)>.15)&&leader?.kind==='parked'
  const clearOfTurn=held||left>(straight&&e.b.links.length===2?4:10)&&c.station>4
  const inner=c.w*.5+(leader?.kind==='parked'?.18:.22)-base,outer=edge.width*.5-c.w*.5-.3-base
  if(c.filterUntil>g.time&&clearOfTurn){
    const goal=clamp(c.line,inner,outer)
    return Math.abs(goal-old)<.02||sight.free(goal-old,true)?goal:old
  }

  if(clearOfTurn&&c.courtesyUntil>g.time&&c.speed<10){
    const move=outer-old
    if(move>.1&&sight.free(move))return outer
  }
  if(clearOfTurn&&leader&&(leader.aligned||leader.kind==='parked')&&leader.gap<5.8+c.speed*.67&&leader.gap>(held&&c.stuck>1.5?-.5:.25)&&
    leader.kind!=='walker'&&leader.kind!=='foot'&&leader.speed>=0&&
    leader.speed<Math.min(c.cruise*.78,small?6.4:3.6)&&c.speed<(small?8.5:6.5)){
    // In a narrow street with a rickshaw at the kerb it is a matter of inches.
    const pad=leader.kind==='player'?.35:leader.kind==='parked'&&edge.width<8?.16:bike?.23:.3
    // Whoever has waited long enough for it turns the wheel as far as it goes.
    c.slant=.85+clamp((c.stuck-5)*.05,0,.6)||.85
    const pass=side=>{
      const dest=leader.kind==='parked'&&leader.line!=null?leader.line+side*(leader.need+pad):old+leader.side+side*(leader.span+pad)
      return dest<=outer&&dest>=inner&&sight.free(dest-old,true)?dest:null
    }
    // Right side first. Small vehicles also use a clear strip at the kerb.
    const goal=pass(-1)??(small||leader.kind==='parked'||leader.kind==='player'?pass(1):null)
    if(goal!=null){
      c.line=goal;c.filterUntil=g.time+Math.min(4.4,1.85+Math.abs(goal-old)*.59+leader.length*.16)
      return goal
    }
  }
  // Do not cut back into the rider just passed, or in behind the parked car
  // one is halfway round.
  if(Math.abs(old)>.03&&(held&&leader.gap<5||!sight.free(-old)))return clamp(old,inner,outer)
  return 0
}

// Two drivers at a merge can each wait for the other, and three round a small
// square for the next one. Nobody would ever move again. `stuck` counts seconds
// without getting anywhere (a hand's width forward and braking again is not
// progress), `by` is the vehicle that is in the way. If the chain of those
// leads back to its beginning, whoever has room behind backs up a little and
// lets the other one go first.
export function creeping(c,time){
  const x=c.pos.x-c.markX,z=c.pos.z-c.markZ
  if(!(x*x+z*z<.49)){c.markX=c.pos.x;c.markZ=c.pos.z;c.markAt=time}
  return c.stuck=time-c.markAt
}
const ring=[]
export function knot(c,time){
  ring.length=0
  let o=c
  for(let i=0;i<9;i++){
    if(!o.active||!(o.stuck>3)||!(time-o.byAt<1)||!o.by)return null
    ring.push(o);o=o.by
    if(o===c)return ring
    if(!o||ring.includes(o))return null
  }
  return null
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
  const rate=Math.min(c.type==='bike'?1.76:1.4,c.speed*(c.type==='bus'?.31:c.speed<1.5?c.slant||.85:.62))
  return c.shift+clamp(goal-c.shift,-dt*rate,dt*rate)
}
