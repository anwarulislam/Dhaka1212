import {prepareVehicle} from './vehicles.js'
import {demandAt} from './line-demand.js'
import {createBusNetwork} from './bus-network.js'
import {AdditiveBlending} from 'three'
import {districtStyle} from './district.js'
import {closestPier} from './metro-corridor.js'
import {onMedian} from './median.js'
import {projection} from './city.js'
import {automobile,stats,overlap} from './traffic.js'
import {clamp,delta,lerp} from './routes.js'
import {laneOffset,trafficPeriod} from './transit-traffic.js'
import {streetStop,trafficSounds} from './dhaka-kerb.js'
import {junctions,carriageways,circles} from './dhaka-junctions.js'
import {driverProfile,createSight,createCourtesy,pace,chooseLine,requestRoom,steerAcross,busWithFlow,nextBusSegment,trap,creeping,knot,depth} from './dhaka-traffic.js'
import {createStreetProps} from './city-life-props.js'
import {createCrowd} from './city-life-people.js'
import {createPatrol} from './city-patrol.js'

const colors=[0xdde0d6,0x752820,0x30465d,0xe4dad1,0xa7b8b9,0x242433,0xe6ac52,0xd1bd98]
const mix=['cng','bike','sedan','rickshaw','sedan','bus','cng','bike','sedan','bike','rickshaw','sedan']
// What stands at the kerb in each quarter, in the order it fills up.
const curbside={
  gulshan:['sedan','bike','sedan','sedan','sedan','cng','bike'],
  mirpur:['bus','bike','cng','sedan','rickshaw','bus','bike'],
  old:['rickshaw','bike','cng','rickshaw','cng','bike','sedan'],
  central:['sedan','bike','cng','rickshaw','sedan','bus','bike']
}
const speeds={bus:8.4,cng:8.1,sedan:12,bike:11.8,rickshaw:3.5,ambulance:11.5}
const nobody=[]
const d2=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2
const choose=(list,rng)=>list[Math.floor(rng()*list.length)]
const heading=(x,z)=>Math.atan2(-x,-z)

// Orient road segments as they are used. The graph only stores references,
// even when a player drives across many neighbourhoods in one session.
function network(city){
  const links=p=>p.links,avenue=carriageways(city),circle=circles(city),road=city.reservations
  const direction=e=>avenue(e)||circle(e)
  function lane(edge,reverse){
    const a=reverse?edge.end:edge.start,b=reverse?edge.start:edge.end,l=edge.length
    return {a,b,edge,l,dx:(b.x-a.x)/l,dz:(b.z-a.z)/l}
  }
  // A street one may turn into, whatever is going on there today.
  function turning(prev,edge,type){
    if(edge===prev.edge||edge.width<4.5||type==='bus'&&edge.width<8.5||type==='rickshaw'&&edge.kind==='motorway')return
    const reverse=edge.end===prev.b,flow=direction(edge)
    if(flow&&flow!==(reverse?-1:1))return
    const q=lane(edge,reverse)
    if(q.dx*prev.dx+q.dz*prev.dz>=-.59)return q
  }
  const exit=(prev,edge,type)=>city.flooded?.(edge)||city.strikeBlocked?.(edge)||city.constructionBlocked?.(edge)||
    road?.size&&road.closed(edge,type==='bus'?2.42:type==='bike'?.8:1.84)?undefined:turning(prev,edge,type)
  // Nobody drives into a quarter of blind alleys: at the end of one a car would
  // stand for good, and behind it everybody who followed. A lane leads on when
  // many others can be reached one after the other. Every answer is kept, also
  // for the lanes on the way, so this is asked once for each street. Only the
  // last ones of a long way are left open: that may be the blind alley itself.
  const known={bus:new Map(),rickshaw:new Map(),other:new Map()}
  function leads(q,type){
    const memo=known[type]||known.other,key=q=>q.edge.id*2+(q.a===q.edge.start?0:1)
    let answer=memo.get(key(q))
    if(answer!==undefined)return answer
    const seen=new Set(),path=[]
    let far=false
    const walk=q=>{
      const k=key(q),said=memo.get(k)
      if(said!==undefined)return said
      if(seen.has(k))return false
      seen.add(k);path.push(k)
      if(path.length>240)return far=true
      for(const edge of q.b.links){const o=turning(q,edge,type);if(o&&walk(o))return true}
      path.pop()
      return false
    }
    answer=walk(q)
    for(const k of answer?far?path.slice(0,-60):path:seen)memo.set(k,answer)
    return answer
  }
  // And today? Look through bends along a short road before entering it. A
  // chain of two-way segments that ends at a flood or a building site can
  // leave a permanent stationary queue across the main road. The same goes
  // for the small square inside a junction of two divided avenues: whoever
  // turns the wrong way there finds every exit too sharp and goes round for ever.
  const passed=[]
  function through(q,type){
    passed.length=0
    for(let i=0;i<12;i++){
      if(passed.includes(q.edge))return false
      passed.push(q.edge)
      let next
      for(const edge of q.b.links){
        const out=exit(q,edge,type)
        if(!out)continue
        if(next)return true
        next=out
      }
      if(!next)return false
      q=next
    }
    return true
  }
  function onward(prev,type,random){
    let next,weight=0
    for(const edge of links(prev.b)){
      const q=exit(prev,edge,type)
      if(!q||!leads(q,type)||!through(q,type))continue
      const alignment=q.dx*prev.dx+q.dz*prev.dz
      // Continuing on the same named street is likely but a side street
      // can still be chosen. Small vehicles favour narrower routes.
      const straight=alignment>.85?2.65:alignment>.34?1.4:.75
      const shared=edge.name&&prev.edge.name===edge.name?1.5:1
      const width=clamp(edge.width/prev.edge.width,.51,1.75)
      // Some know about the people on the road ahead and go another way.
      const w=straight*shared*(type==='rickshaw'?1/width:width)*(road?.size&&road.cost(edge)?.35:1)
      weight+=w
      if(random()*weight<w)next=q
    }
    return next
  }
  // Is there a street at its end that does not belong to the line?
  const leaves=(e,type)=>links(e.b).some(edge=>{
    const q=edge!==e.next?.edge&&turning(e,edge,type)
    return !!q&&leads(q,type)
  })
  // Who is already passing people stays on the main road at a fork.
  function beside(prev,type){
    let best=null,score=.8
    for(const edge of links(prev.b)){
      const q=direction(edge)&&!road?.on(edge)&&exit(prev,edge,type)
      const alignment=q?q.dx*prev.dx+q.dz*prev.dz:0
      if(alignment>score){score=alignment;best=q}
    }
    return best
  }
  // Bus lines are drawn on the map without looking at the circles.
  return {links,lane,onward,direction,avenue,beside,leaves}
}

// How far before a corner somebody begins to turn. It is the same at any speed:
// if it depended on that, a car that brakes in a turn would jump sideways on
// the spot, into whoever stands beside it. On the inside of a left turn it has
// to be early enough, or the lane at the kerb would lead back on itself.
function sweep(c,p,q){
  let far=3.05+c.l*.23
  const cos=p.dx*q.dx+p.dz*q.dz
  if(cos<.94&&p.dz*q.dx-p.dx*q.dz>0)
    far=Math.max(far,Math.min(12,(Math.max(laneOffset(c,p.edge),laneOffset(c,q.edge))+1.9)*Math.sqrt((1-cos)*2)/(1+cos)))
  return Math.min(far,p.l,q.l)
}
// Into a wider or a narrower street the lane moves sideways. Take a while for it.
const taper=(c,p,q,far)=>Math.min(Math.max(far,Math.abs(laneOffset(c,p.edge)-laneOffset(c,q.edge))*2.6),p.l,q.l)
// Interpolate a centreline over the three stations straddling the current
// axle. Offset to the left after smoothing to keep both lanes on the street.
function project(c){
  const {segment:e,previous:a,next:b,station:t}=c
  const x=e.a.x+e.dx*t,z=e.a.z+e.dz*t
  const back=a?sweep(c,a,e):1,front=b?sweep(c,e,b):1
  const before=a?Math.max(0,1-t/back):0,after=b?Math.max(0,1-(e.l-t)/front):0
  // Round a corner the line is a parabola from `sweep` metres before it to as
  // many behind it: (px, pz) is how far it cuts the corner here, (dx, dz)
  // where it points and (kx, kz) how fast that changes.
  let px=0,pz=0,kx=0,kz=0,dx=e.dx,dz=e.dz
  if(before){
    const u=e.dx-a.dx,v=e.dz-a.dz,w=back*before*before*.25
    px=u*w;pz=v*w;dx-=u*before*.5;dz-=v*before*.5;kx=u/(back*2);kz=v/(back*2)
  }
  if(after){
    const u=b.dx-e.dx,v=b.dz-e.dz,w=front*after*after*.25
    px+=u*w;pz+=v*w;dx+=u*after*.5;dz+=v*after*.5;kx+=u/(front*2);kz+=v/(front*2)
  }
  const own=laneOffset(c,e.edge),width=e.edge.width
  let offset=own,half=width*.5
  if(a&&a.edge.width!==width){
    const k=.5*Math.max(0,1-t/taper(c,a,e,back))
    offset+=(laneOffset(c,a.edge)-own)*k;half+=(a.edge.width-width)*.5*k
  }
  if(b&&b.edge.width!==width){
    const k=.5*Math.max(0,1-(e.l-t)/taper(c,e,b,front))
    offset+=(laneOffset(c,b.edge)-own)*k;half+=(b.edge.width-width)*.5*k
  }
  const size=Math.hypot(dx,dz)||1,inv=1/size
  dx*=inv;dz*=inv
  // Only somebody who passes people on a street of one direction may use the
  // half beside the median.
  offset=clamp(offset+(c.shift||0),c.wide?c.w*.5+.3-half:c.w*.5+.18,half-c.w*.5-.22)
  if(!b&&c.terminal)offset=lerp(offset,e.edge.width*.5-c.w*.5-.25,clamp(1-(e.l-t)/13,0,1))
  c.across=offset+=c.bayOffset||0
  c.pos.set(x+px+dz*offset,0,z+pz-dx*offset)
  // Metres on this lane for a metre on the centre line. The inside of a corner
  // is shorter, and nobody on the outside runs to keep up.
  c.along=clamp(size-offset*(kx*dz-kz*dx)*inv,.35,2.3)
  // Steer traffic around the median supports on divided carriageways.
  // A bus begins earlier and ends later, or its corners would touch the column.
  const ends=Math.max(0,c.l/2-2.3),pier=closestPier(c.pos.x,c.pos.z,9+ends)
  if(pier){
    const x=c.pos.x-pier.x,z=c.pos.z-pier.z
    const cross=x*dz-z*dx,along=x*dx+z*dz
    const avoid=Math.max(0,1.53+c.w/2-Math.abs(cross))*clamp((8+ends-Math.abs(along))*.23,0,1)*Math.sign(cross||1)
    c.pos.x+=dz*avoid;c.pos.z-=dx*avoid
  }
  c.yaw=c.rig.rotation.y=heading(dx,dz)
}

export function createCityLife(scene,city){
  const graph=network(city)
  const buses=city.busNetwork=createBusNetwork(city)
  const restricted=e=>city.flooded?.(e)||city.strikeBlocked?.(e)||city.constructionBlocked?.(e)
  let corridors=[]
  let quarter='central',period='normal'
  let seed=1212
  const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const props=createStreetProps(scene,city,graph)
  const crowd=createCrowd(scene,city,graph,rng)
  const parked=[],drivers=[],cops=[],shelved=[]
  let last=null,region=null,bounds=[],refresh=0,retire=0,settled=0
  const junction=junctions(()=>city.signal),sight=createSight(overlap),sounds=trafficSounds()
  const road=city.reservations,courtesy=createCourtesy(city,graph)
  // An event may send for one vehicle of its own, such as an ambulance. The
  // drivers see it like a police car, the player's vehicle can bump into it.
  const guests=[],service=[],out=[]
  for(let i=0;i<36;i++){
    const type=mix[i%mix.length]
    const c=automobile(scene,type,choose(colors,rng),false,0,0,0)
    c.rig.visible=false
    Object.assign(c,{cruise:speeds[type]*(.76+rng()*.47),id:i,curb:type==='rickshaw'||type==='cng'||i%7===2,
      active:false,station:0,segment:null,previous:null,next:null,terminal:false})
    c.profile=driverProfile(c)
    drivers.push(c)
  }
  for(let i=0;i<2;i++){
    const c=automobile(scene,'police',0,false,0,0,0)
    Object.assign(c,{id:50+i,cruise:8.7,active:false,station:0,segment:null,previous:null,next:null,terminal:false})
    c.profile=driverProfile(c)
    c.rig.visible=false;cops.push(c);service.push(c)
  }
  // Police cars in a chase find their own way, see patrol-drive.js. The people
  // who have the road are as solid to them as another car. These are the free
  // metres in front of the bumper, below 0 with somebody right beside the car.
  // `soon` also counts who will walk into its way within so many seconds.
  function toPeople(c,soon=0){
    const s=-Math.sin(c.yaw),k=-Math.cos(c.yaw)
    let gap=Infinity
    for(const p of road?.people||nobody){
      if(!p.visible||p.position.y>.09)continue
      const x=p.position.x-c.pos.x,z=p.position.z-c.pos.z,side=x*k-z*s
      let along=x*s+z*k
      if(Math.abs(side)>1.25){
        const v=p.userData.crossing,t=v?(Math.sign(side)*1.25-side)/(v.vx*k-v.vz*s):0
        if(!(t>0&&t<soon))continue
        along+=(v.vx*s+v.vz*k)*t
        if(along<2.67)continue
      }
      if(along>-2.67&&along<26)gap=Math.min(gap,along-2.67)
    }
    return gap
  }
  // The patrol asks for the player's body once per place it tries.
  let body=null
  const patrol=createPatrol({scene,city,cops,drivers,parked,walkers:crowd.walkers,discard,routine,
    overlap:(a,b)=>overlap(a,b)||b===body&&toPeople(a)<0})
  function discard(c){
    c.rig.visible=c.active=false
    if(c.type==='bus'){
      c.served=c.pickup=null;c.doors=false;c.bayOffset=0
      c.obj.userData.setBusDoors?.(false)
    }
    c.shift=c.filterUntil=c.haltUntil=c.line=c.courtesyUntil=c.startAt=c.due=c.honkAfter=c.passAt=0
    c.wide=c.pass=c.queued=c.held=c.siren=c.opening=c.leaves=false;c.plan=c.by=c.after=null
    c.backing=c.stuck=c.gave=c.hops=0;c.markX=c.byAt=undefined
    c.obj.rotation.y=c.obj.rotation.z=0
    junction.release(c)
    if(c.guest){const i=out.indexOf(c);if(i>=0)out.splice(i,1)}
  }
  // The next street: the one an event asked for while it is open, otherwise
  // whatever this driver would choose.
  function nextFor(c,e){
    const plan=c.plan
    if(plan){
      const i=plan.indexOf(e)
      if(i>=0&&plan[i+1]&&!restricted(plan[i+1].edge))return plan[i+1]
      if(i<0||!plan[i+1])c.plan=null
    }
    return c.type==='bus'?nextBusSegment(e,graph,rng):graph.onward(e,c.type,rng)
  }
  // Put a vehicle on a lane, for an event or for the end of a queue. It has to
  // be out of sight unless the player has only just arrived.
  function place(c,g,lane,station,{plan=null,speed=c.cruise,fresh=false,least=106}={}){
    if(!lane||station<c.l*.5||station>lane.l-.5||restricted(lane.edge))return false
    const was=[c.segment,c.station,c.previous,c.next,c.shift]
    c.segment=lane;c.station=station;c.previous=null;c.shift=0;c.plan=plan
    c.next=nextFor(c,lane);c.terminal=!c.next
    project(c)
    const d=d2(c.pos,g.pos)
    if(d<(fresh?6+c.l*.5:least)**2||d>181**2||blocked(c.pos,c.l*.5+1.6,c)||c.terminal){
      [c.segment,c.station,c.previous,c.next,c.shift]=was;c.plan=null
      return false
    }
    c.speed=speed;c.braked=0;c.due=g.time+40;c.wait=0;c.passAt=0
    if(c.type==='bus'){c.service=null;c.served=c.pickup=null;c.doors=false;c.bayOffset=0}
    c.active=c.rig.visible=true
    c.obj.userData.animate(c.speed,g.time,false)
    return true
  }
  function summon(type,g,lane,station,options){
    let c
    if(type==='ambulance'){
      c=guests.find(v=>v.type===type)
      if(c?.active)return null
      if(!c){
        c=automobile(scene,type,0xfaf9ef,true,0,0,0)
        Object.assign(c,{cruise:speeds[type],id:60,guest:true,active:false,station:0,segment:null,previous:null,next:null,terminal:false})
        c.profile=driverProfile(c);c.obj.userData.setRider?.(true);c.rig.visible=false
        guests.push(c);service.push(c)
      }
    }else c=drivers.find(v=>!v.active&&v.type===type)
    if(!c||!place(c,g,lane,station,options))return null
    if(c.guest)out.push(c)
    return c
  }
  // Release the old traffic slot (and its junction reservation) before
  // transferring this exact model, paint, heading and position to the player.
  // The pooled traffic shell can subsequently respawn outside sight range.
  function seize(c,g){
    if(!c.active||!drivers.includes(c))return null
    const vehicle=automobile(scene,c.type,c.paint,true,c.pos.x,c.pos.z,c.yaw)
    vehicle.obj.userData.animate(0,g.time,true,0,0)
    if(c.service){vehicle.service=c.service;vehicle.obj.userData.setBusService?.(c.service)}
    vehicle.fromTraffic=true
    parked.push(vehicle)
    discard(c)
    return vehicle
  }
  function clearParked(c){
    scene.remove(c.rig)
    c.rig.children[1]?.geometry.dispose()
    c.obj.traverse(child=>{
      child.skeleton?.dispose()
      if(child.material?.blending===AdditiveBlending&&child.isMesh)child.material.dispose()
    })
  }
  function returnLoan(){
    for(let i=parked.length-1;i>=0;i--){
      if(!parked[i].cupLoan)continue
      clearParked(parked[i])
      parked.splice(i,1)
    }
  }
  function reset(){
    for(const c of parked)clearParked(c)
    for(const c of shelved)clearParked(c)
    for(const c of [...drivers,...service])discard(c)
    parked.length=shelved.length=0
    road?.clear()
    junction.clear();last=region=null;seed=1212;refresh=retire=0
    sounds.reset();crowd.reset();patrol.reset()
  }
  function blocked(p,r,ignore=null){
    for(const c of service)if(c.active&&c!==ignore&&d2(c.pos,p)<(c.l*.5+r)**2)return true
    for(const c of parked)if(c!==ignore&&d2(c.pos,p)<(c.l*.5+r)**2)return true
    for(const c of drivers)if(c.active&&c!==ignore&&d2(c.pos,p)<(c.l*.5+r)**2)return true
    return false
  }
  // A passenger pickup in the opposite lane gives pedestrians time to
  // approach a driver in a newly streamed district. Reuse a traffic slot;
  // after the stop this vehicle follows the same network as every other car.
  // Behind a march the drivers go at walking pace anyway, and one who waits for
  // a passenger there would only keep the others from closing up.
  function pickup(g){
    if(road?.size&&road.refill)return
    const {edge,t}=city.nearest(g.pos.x,g.pos.z)
    if(restricted(edge)||edge.width<6.8||edge.length<30)return
    const c=drivers.find(vehicle=>!vehicle.active&&vehicle.type==='sedan')
    if(!c)return
    const flow=graph.direction(edge)
    let reverse=flow?flow<0:Math.sin(g.yaw)*edge.dx+Math.cos(g.yaw)*edge.dz<0
    let segment=graph.lane(edge,reverse)
    // A slip road leads somewhere only one way round.
    if(!graph.onward(segment,c.type,rng)){
      if(flow)return
      reverse=!reverse;segment=graph.lane(edge,reverse)
      if(!graph.onward(segment,c.type,rng))return
    }
    for(const distance of [9.5,15.6,21.7]){
      const station=segment.l*(reverse?1-t:t)-distance
      if(station<5||station>segment.l-6)continue
      c.segment=segment;c.station=station;c.previous=c.next=null;c.terminal=false
      c.speed=0;c.wide=false;project(c)
      if(blocked(c.pos,c.l*.5+1.3,c)||road?.near(c.pos.x,c.pos.z,c.l*.5+3,1))continue
      c.next=graph.onward(segment,c.type,rng);c.terminal=!c.next
      c.active=c.rig.visible=true;c.wait=0;c.braked=14
      c.obj.userData.animate(0,g.time,true)
      break
    }
  }
  function insert(c,g,fresh){
    if(!bounds.length)return
    // A queue that was there before fills up again from its end.
    if(road?.size&&road.refill?.(c,g,fresh))return
    const bus=c.type==='bus',roads=bus?corridors:bounds
    if(!roads.length)return
    for(let k=0;k<15;k++){
      const edge=k<4?roads[k%Math.min(4,roads.length)]:choose(roads,rng)
      if(restricted(edge))continue
      if(edge.length<c.l+2||edge.width<(c.type==='bus'?9.2:4.9)||c.type==='rickshaw'&&edge.kind==='motorway')continue
      let segment
      if(bus){
        const all=buses.byEdge.get(edge.id).filter(s=>busWithFlow(s,graph.avenue,200)&&!trap(s,graph))
        if(!all.length)continue
        const varied=all.filter(v=>!drivers.some(d=>d.active&&d.service?.id===v.board.id))
        segment=choose(varied.length?varied:all,rng)
      }else{
        const flow=graph.direction(edge)
        segment=graph.lane(edge,flow?flow<0:rng()<.5)
      }
      const margin=1.1+c.l*.5
      let station=margin+rng()*(edge.length-2*margin)
      if(k<4){
        const initial=(g.pos.x-segment.a.x)*segment.dx+(g.pos.z-segment.a.z)*segment.dz
        const sign=segment.dx*Math.sin(g.yaw)+segment.dz*Math.cos(g.yaw)<0?1:-1
        station=clamp(initial+sign*(fresh?12+rng()*37:(rng()>.3?1:-1)*(108+rng()*35)),margin,edge.length-margin)
      }
      c.segment=segment;c.previous=segment.prev||null;c.station=station
      if(bus&&segment.at+station>segment.stop.at+2&&!segment.following)continue
      c.next=bus?nextBusSegment(segment,graph,rng):graph.onward(c.segment,c.type,rng);c.terminal=!c.next
      c.speed=c.cruise;c.braked=0
      c.due=g.time+3+c.id%9
      if(c.terminal&&(!bus||segment.next)||!bus&&edge.length<15&&edge.start.links.length>2&&edge.end.links.length>2)continue
      project(c)
      const distance=d2(c.pos,g.pos)
      if(distance>(fresh?149:181)**2||distance<(fresh?10+c.l*.5:106)**2)continue
      if(blocked(c.pos,c.l*.5+3.4,c)||road?.near(c.pos.x,c.pos.z,c.l*.5+5,1))continue
      if(bus){
        c.service=segment.board
        c.obj.userData.setBusService?.(c.service,!fresh)
      }
      c.active=true;c.rig.visible=true;c.wait=0
      c.obj.userData.animate(c.speed,g.time,false)
      return
    }
  }
  // Curb vehicles are detailed from the start, but stay hidden until 73 m.
  // Have each kind this quarter parks ready before its first one is needed. The
  // first moments after a start or a jump have enough to do without it.
  function stock(dt,jump){
    settled=jump?0:settled+dt
    if(settled<1.5)return
    const types=curbside[quarter]??curbside.central
    for(let i=0;i<types.length;i++)if(!prepareVehicle(types[(retire+i)%types.length],-1))return
  }
  function bend(edge){
    for(const node of [edge.start,edge.end])for(const o of node.links){
      if(o===edge||o.width<edge.width*.8)continue
      const turn=Math.abs(edge.dx*o.dx+edge.dz*o.dz)/(edge.length*o.length)
      if(turn<.965&&turn>.5)return true
    }
    return false
  }
  // Parked cars that nobody can see are gone before a crowd needs their place.
  // The player's own stays, and people walk round it.
  function clearKerb(){
    for(let i=parked.length-1;i>=0;i--){
      const c=parked[i]
      if(c.stock&&!c.rig.visible&&road.near(c.pos.x,c.pos.z,c.l*.5+.5,2)){parked.splice(i,1);shelved.push(c)}
    }
  }
  // A small pool of fully drivable curb vehicles follows the populated
  // area. A vehicle actually left by the player stays where they parked it.
  function fillParking(g,fresh){
    const pos=g.pos
    for(let i=parked.length-1;i>=0;i--){
      const c=parked[i],d=d2(c.pos,pos)
      c.rig.visible=d<73**2
      if(c.fromTraffic&&d>159**2){
        parked.splice(i,1);clearParked(c);continue
      }
      if(c.stock&&d>159**2){
        parked.splice(i,1);shelved.push(c)
      }
    }
    if(!bounds.length)return
    const types=curbside[quarter]??curbside.central
    let count=parked.filter(c=>c.stock).length
    for(let k=0;count<types.length&&k<52;k++){
      const edge=fresh&&k<3?bounds[k%bounds.length]:choose(bounds,rng)
      if(restricted(edge))continue
      // Narrow lanes can accommodate a motorcycle without blocking both
      // directions. Reserve large curb vehicles for the broad avenues.
      const favoured=types[retire%types.length]
      const type=edge.width<8?(favoured==='rickshaw'?'rickshaw':'bike'):(edge.width<12||!buses.byEdge.has(edge.id))&&favoured==='bus'?'cng':favoured
      const {l,w}=stats(type)
      if(edge.length<l+10)continue
      const reserve=shelved.findIndex(c=>c.type===type)
      // Nobody leaves a car in the bend of a roundabout.
      if(edge.length<26&&bend(edge))continue
      const flow=graph.direction(edge)
      const lane=graph.lane(edge,flow?flow<0:rng()<.5),margin=Math.min(edge.length*.4,11+l*.5)
      const route=type==='bus'?buses.byEdge.get(edge.id).filter(v=>v.a===lane.a):null
      if(route&&!route.length)continue
      // Nobody parks along the median of a divided road.
      if(onMedian(city,edge,lane.dx*edge.dx+lane.dz*edge.dz<0?1:-1,edge.length/2))continue
      // In a narrow street everybody stands hard against the kerb, or a car
      // could not get past them in its own half.
      const off=edge.width*.5-w*.5-(edge.width<8?.05:.27)
      const near=(pos.x-lane.a.x)*lane.dx+(pos.z-lane.a.z)*lane.dz
      const t=fresh&&k<3?clamp(near+(rng()>.5?1:-1)*(9+rng()*24),margin,edge.length-margin):lerp(margin,edge.length-margin,rng())
      const x=lane.a.x+lane.dx*t+lane.dz*off,z=lane.a.z+lane.dz*t-lane.dx*off
      const p={x,z},d=d2(pos,p)
      if(d>125**2||d<(fresh?6:84)**2||blocked(p,l*.5+3))continue
      if(city.nearest(x,z).distance<off-1||closestPier(x,z,2+l/2)||road?.near(x,z,l*.5+1.5,2))continue
      // Not where a bus pulls in to its stop.
      if(buses.byEdge.get(edge.id)?.some(s=>s.a===lane.a&&s.stop.segment===s.i&&t>s.stop.station-18-l&&t<s.stop.station+15+l))continue
      // Not on the lanes of a wider street that passes beside this one.
      if(city.nearby(x,z,14).some(o=>o!==edge&&projection(x,z,o).distance<(o.width+w)*.5-.2))continue
      const yaw=heading(lane.dx,lane.dz)
      const c=reserve>=0?shelved.splice(reserve,1)[0]:automobile(scene,type,choose(colors,rng),true,x,z,yaw)
      if(route){
        c.service=choose(route,rng).board;c.obj.userData.setBusService?.(c.service)
      }
      c.stock=true;c.pos.set(x,0,z);c.rig.visible=true;c.yaw=c.rig.rotation.y=yaw
      c.obj.userData.setRider(false);c.obj.userData.animate(0,g.time,false)
      parked.push(c)
      count++;retire++
    }
  }
  // Does somebody's car stand at the kerb along this stretch of the lane?
  const taken=(e,from,to)=>parked.some(o=>{
    const x=o.pos.x-e.a.x,z=o.pos.z-e.a.z,t=x*e.dx+z*e.dz,side=x*e.dz-z*e.dx
    return t>from&&t<to&&side>0&&side<e.edge.width*.5+1
  })
  // Is this step into somebody? `was` is where the driver stood before it. Two
  // who touch already may always move apart. And in a turn the tail swings out:
  // whoever drives away from the one it brushes still goes on after a while,
  // the longer it took the more freely, or both would stay there.
  const was={pos:{x:0,z:0},yaw:0,w:0,l:0}
  let rolling=false
  function into(c,o){
    if(!overlap(c,o))return false
    was.w=c.w;was.l=c.l
    const now=depth(c,o)
    if(now<=depth(was,o)+.0005)return false
    const behind=(o.pos.x-c.pos.x)*Math.sin(c.yaw)+(o.pos.z-c.pos.z)*Math.cos(c.yaw)
    return !(c.stuck>4&&(rolling?behind< -.2:behind>.2)&&now<Math.min(.9,.4+(c.stuck-4)*.03))
  }
  function touching(c,x,z,yaw){
    was.pos.x=x;was.pos.z=z;was.yaw=yaw
    for(const o of drivers)if(o!==c&&o.active&&into(c,o))return o
    for(const o of service)if(o!==c&&o.active&&into(c,o))return o
    for(const o of parked)if(into(c,o))return o
    return null
  }
  function onPeople(c){
    const inLane=w=>{
      if(!w.visible||w.position.y>.1||d2(w.position,c.pos)>(c.l*.5+1)**2)return false
      const dx=w.position.x-c.pos.x,dz=w.position.z-c.pos.z
      const u=Math.sin(c.yaw),v=Math.cos(c.yaw)
      return Math.abs(dx*v-dz*u)<c.w*.5+.27&&Math.abs(dx*u+dz*v)<c.l*.5+.34
    }
    return crowd.walkers.some(inLane)||!!road?.size&&(road.people||nobody).some(inLane)
  }
  // Somebody on a bridge or a platform above the street is in nobody's way.
  const onStreet=g=>!g.transit?.riding&&!g.flight?.active&&Math.abs(g.pos.y||0)<2.2
  const onPlayer=(c,g)=>onStreet(g)&&overlap(c,g.body)
  // Roll back along the way one came, at a walk. False when there is no room.
  function backUp(c,move,g){
    const {station,segment,previous,next,terminal,yaw}=c,x=c.pos.x,z=c.pos.z
    c.station-=move
    if(c.station<0&&c.previous){
      c.next=segment;c.segment=c.previous;c.previous=null
      c.station+=c.segment.l;c.terminal=false
    }
    if(c.station>=0){
      project(c)
      rolling=true
      const hit=touching(c,x,z,yaw)
      rolling=false
      if(!hit&&!onPeople(c)&&!onPlayer(c,g))return true
    }
    Object.assign(c,{station,segment,previous,next,terminal,yaw})
    c.rig.rotation.y=yaw;c.pos.set(x,0,z)
    return false
  }
  // How far could somebody roll back? Try it, and put everything back.
  function roomBehind(o,g,want){
    const {station,segment,previous,next,terminal,yaw}=o,x=o.pos.x,z=o.pos.z
    let room=0
    while(room<want&&backUp(o,.3,g))room+=.3
    Object.assign(o,{station,segment,previous,next,terminal,yaw})
    o.rig.rotation.y=yaw;o.pos.set(x,0,z)
    return room
  }
  // Could the player be looking at it? Nobody who only waits is taken away then.
  function watched(c,g){
    const x=c.pos.x-g.pos.x,z=c.pos.z-g.pos.z,d=Math.hypot(x,z),yaw=g.camYaw??g.yaw
    return d<146&&-(x*Math.sin(yaw)+z*Math.cos(yaw))>.4*d
  }
  const asked=[]
  // Is that one in front of the bumper rather than beside the door? Above 0 it
  // is ahead at all, and the more the straighter.
  function ahead(c,o){
    const x=o.pos.x-c.pos.x,z=o.pos.z-c.pos.z,s=Math.sin(c.yaw),k=Math.cos(c.yaw)
    return -(x*s+z*k)/(Math.abs(x*k-z*s)+.3)
  }
  // Several drivers wait for each other in a ring. One of them makes room.
  function untangle(c,g){
    c.lookAt=g.time+.5
    const all=knot(c,g.time)
    if(!all)return
    for(const o of all)o.lookAt=g.time+2.5
    // Whoever has the other one across the bumper goes back, but not the same
    // one every time. Who is in front has no reason to. Where there is no room
    // those behind roll back first, so the last one of a dense queue begins.
    const turn=o=>(g.time-(o.gave||-99)<25?-9:0)+ahead(o,o.by)
    for(const first of [...all].sort((a,b)=>turn(b)-turn(a))){
      asked.length=0
      asked.push(first)
      for(let i=0;i<asked.length;i++){
        const o=asked[i]
        if(ahead(o,o.by)<=0)break
        if(!o.guest&&!o.doors&&o.segment&&!(o.backing>0)){
          const room=roomBehind(o,g,2.6)
          if(room>=.6){
            o.backing=room;o.gave=g.time
            // Whoever it was in the way of goes first.
            o.after=i?o.by:all[(all.indexOf(o)+all.length-1)%all.length];o.until=g.time+(i?5:7)
            return
          }
        }
        if(asked.length<12)for(const v of drivers)
          if(v.active&&v.by===o&&v.stuck>2&&g.time-v.byAt<1&&!asked.includes(v)&&!all.includes(v))asked.push(v)
      }
    }
    // Nobody has room. Somebody the player cannot see may turn off.
    if(c.stuck<14)return
    for(const o of all)if(d2(o.pos,g.pos)>24**2&&!watched(o,g)&&!o.guest&&!o.queued&&!cops.includes(o)){discard(o);return}
  }
  function advance(c,dt,g){
    if(c.backing>0){
      const move=Math.min(c.backing,dt*.8)
      c.backing=backUp(c,move,g)?c.backing-move:0
      c.speed=0;c.wait=0;c.obj.userData.animate(-.8,g.time,c.backing<=0)
      return
    }
    let e=c.segment,left=e.l-c.station
    const distance=d2(c.pos,g.pos)
    if(distance>193**2){discard(c);return}
    c.rig.visible=distance<146**2
    let target=c.cruise*(quarter==='old'?.76:quarter==='gulshan'?1.06:1)*(g.eid?.79:1)*(g.rain?.86:1)*clamp(e.edge.width*.063,.65,1.27)
    if(period==='rush')target*=.82
    const gate=Math.min(g.poth?.limit(c)??Infinity,city.signal?.hold(c)??Infinity)
    const line=junction.limit(c,gate,g.time),crossing=c.leaves?gate:line
    const {limit,leader}=sight.read(c,g,drivers,service,parked,crowd.walkers,road?.people)
    // An ambulance on its way: the player's own, or one that an event sent.
    const siren=g.responding?g:out.find(v=>v.siren&&v!==c)||null
    const way=courtesy(c,g,sight,siren&&d2(siren.pos,c.pos)<75**2?siren:null)
    // However long the queue behind some people gets, its end belongs to it.
    if(c.queued)c.hops=0
    else if(road?.size&&leader?.who?.queued&&leader.aligned&&leader.gap<16&&leader.who.hops<14&&c.speed<4){
      c.queued=true;c.hops=leader.who.hops+1
    }
    if(c.pass&&c.next&&(road.on(c.next.edge)||!graph.direction(c.next.edge)))c.next=graph.beside(e,c.type)||c.next
    target=Math.min(target,limit,gate,crossing,way.limit)
    creeping(c,g.time)
    if(limit<.4&&leader?.who){c.by=leader.who;c.byAt=g.time}
    // Let the one go first for whom one has just made room.
    if(c.after){
      if(c.after.active&&c.after.stuck>.4&&g.time<c.until&&d2(c.after.pos,c.pos)<16**2)target=0
      else c.after=null
    }
    if(c.stuck>5&&g.time>(c.lookAt||0)){
      if(leader?.kind==='parked'&&leader.gap<(c.type==='bus'?3.4:.6)&&!c.doors){
        // Too close to the parked car to steer round it. Back a little first.
        c.lookAt=g.time+4
        c.backing=roomBehind(c,g,c.type==='bus'?5:1.8)
      }else untangle(c,g)
      if(!c.active)return
    }
    if(c.next){
      const align=c.next.dx*e.dx+c.next.dz*e.dz
      if(align<.77&&left<18)target=Math.min(target,3.8+align*2+Math.max(0,left-5)*.65)
      if(c.along<.8)target=Math.min(target,1.4+3.2*c.along)
    }else{
      target=Math.min(target,Math.max(0,(left-2-c.l*.5)*1.5))
      if(target<.2&&distance>67**2&&!(c.type==='bus'&&c.rig.visible)&&(c.wait>90||!watched(c,g))){discard(c);return}
    }
    {
      const sx=-Math.sin(c.yaw),sz=-Math.cos(c.yaw)
      // Yield to a pedestrian within reach of a door as well as someone
      // directly in front. Give them time to get around the front bumper.
      if(g.type==='foot'&&onStreet(g)&&distance<(c.l/2+4)**2){
        const dx=g.pos.x-c.pos.x,dz=g.pos.z-c.pos.z
        const side=Math.abs(dx*sz-dz*sx)
        const forward=dx*sx+dz*sz
        if(side<c.w*.5+1.18&&forward>-.42&&forward<c.l*.5+3.8){
          target=Math.min(target,Math.max(0,(forward-c.l*.5-1.18)*2.5))
          if(forward<c.l*.5+1.55)c.braked=Math.max(c.braked,.84)
        }
      }
    }
    const oldShift=c.shift||0,oldBay=c.bayOffset||0,across=c.across
    // The bus edges over to the passenger side before a short pickup.
    // Avoid stopping inside an intersection or on a pedestrian crossing.
    let shift=0
    if(c.type==='bus'){
      let extra=0
      const at=(e.at??0)+c.station
      const scheduled=e.stop?.at<at-1?e.following:e.stop
      // Where a parked car has the kerb there is no pulling in. Somebody who
      // waves from the pavement has to walk on a little.
      const barred=!c.doors&&leader?.kind==='parked'
      if(barred&&c.pickup){c.pickup=null;c.due=g.time+8}
      if(!c.pickup&&!c.queued&&!barred){
        const p=c.pickup=streetStop(c,g,period,crowd.walkers,scheduled)
        // It also needs a good stretch to swing out again.
        if(p&&taken(e,c.station,p.at-(e.at??0)+18)){c.pickup=null;c.due=g.time+4}
      }
      const stop=c.pickup||scheduled
      if(c.next&&restricted(c.next.edge))target=Math.min(target,Math.max(0,left-6))
      if(stop&&at>stop.at-Math.max(32,stop.drawOut*4.5)&&(c.served!==stop||g.time<c.haltUntil)){
        const remaining=Math.max(0,stop.at-at)
        shift=e.edge.width*.5-c.w*.5-(stop.street?1.22:.55)-laneOffset(c,e.edge)
        extra=Math.min(stop.drawOut,22)
        if(extra>3)target=Math.min(target,6.9)
        target=Math.min(target,Math.sqrt(remaining*6),remaining*1.14)
        if(remaining<.65&&c.speed<.45&&c.served!==stop){
          c.served=stop;c.speed=0
          c.haltUntil=g.time+(stop.street?2.5+c.id%4*.38:demandAt(g,c.service,stop)?.dwell??(4+c.id%3))
          c.doors=true;c.obj.userData.setBusDoors?.(true)
          sounds.conductor(c,g,stop)
        }
        if(c.doors)target=0
      }
      if(c.doors&&g.time>=c.haltUntil){
        c.obj.userData.setBusDoors?.(false);c.doors=false
        if(c.pickup){c.pickup=null;c.due=g.time+32}
        if(!e.following&&c.served===e.stop){discard(c);return}
      }
      if(!c.doors&&c.braked<=0&&c.speed>.08){
        const pull=oldBay+clamp(extra-oldBay,-dt*2.1,dt*2.1)
        const across=pull-oldBay
        c.bayOffset=pull>0&&city.surface(c.pos.x+e.dz*across,c.pos.z-e.dx*across,-1.17)?pull:0
      }
      // A bus can also ease around a parked vehicle on a wide boulevard.
      if((!shift&&!extra||barred)&&!c.doors&&e.edge.width>=13)
        shift=left>18?chooseLine(c,sight,leader,g,left):barred?Math.min(shift,oldShift):shift
    }else{
      shift=chooseLine(c,sight,leader,g,left)
      if(c.filterUntil>g.time){
        // Let a stopped rider roll into a verified opening, retaining a
        // front buffer. A horn never overrides a pedestrian or a red light.
        if((c.type==='bike'||c.type==='cng')&&target===limit&&Math.abs(shift-oldShift)>.08&&
            leader?.aligned&&leader.kind!=='walker'&&leader.kind!=='foot'&&leader.gap>.6)
          target=Math.min(gate,crossing,Math.max(target,Math.min(.75,leader.gap-.38)))
        target=Math.min(target,c.type==='bike'?5.8:4.8)
      }
    }
    // Round the corner of a parked car at a crawl, as soon as that is possible.
    c.opening=c.filterUntil>g.time&&(Math.abs(shift-oldShift)>.02||Math.abs(c.line-oldShift)<.03)
    if(c.opening&&leader?.kind==='parked')
      target=Math.min(gate,crossing,way.limit,Math.max(target,clamp(leader.gap*.6,.35,.9)))
    // Beside people on the road the driver keeps to the lane that is free.
    if(way.shift!==null)shift=way.shift
    // Make room for an approaching ambulance without entering the footpath.
    if(siren&&d2(siren.pos,c.pos)<38**2&&left>6&&c.station>5&&e.edge.width>=9&&!c.wide){
      const x=siren.pos.x-c.pos.x,z=siren.pos.z-c.pos.z,ahead=x*e.dx+z*e.dz
      // Beyond the median it is no business of theirs.
      const near=!graph.direction(e.edge)||Math.abs(x*e.dz-z*e.dx)<e.edge.width-1
      if(near&&(ahead<5||Math.cos(c.yaw-siren.yaw)<-.6)){
        const old=c.shift||0,goal=e.edge.width*.5-c.w*.5-.36-laneOffset(c,e.edge)
        shift=goal>old?old+sight.over(goal-old):goal
        target=Math.min(target,3.5)
      }
    }
    // The ambulance itself drives down the middle.
    if(c.siren&&way.shift===null&&graph.direction(e.edge)&&left>9){c.wide=true;shift=Math.min(shift,1.05-laneOffset(c,e.edge))}
    c.shift=steerAcross(c,shift,dt)
    c.braked=Math.max(0,c.leaves?Math.min(.3,c.braked)-dt:c.braked-dt)
    if(c.braked>0)target=0
    c.speed=pace(c,target,dt,g)
    c.wait=c.speed<.3?c.wait+dt:0
    // Nobody sounds the horn at people, or at the car that waits for them.
    if(!c.queued&&!c.siren)sounds.warn(c,g,leader,distance,period)
    if(c.wait>7&&distance>75**2&&!c.queued&&!c.red&&!c.siren&&!(c.type==='bus'&&c.terminal&&c.rig.visible)&&(c.wait>90||!watched(c,g))){discard(c);return}
    // Independent intersections sometimes join two differently offset lanes.
    // A short SAT check catches merges and crossing traffic that were outside
    // the forward braking cone, even while the car is temporarily culled.
    const start=c.station,segment=c.segment,previous=c.previous,next=c.next
    const x=c.pos.x,z=c.pos.z
    c.station+=dt*c.speed/(c.along||1)
    while(c.station>=e.l&&c.next){
      c.station-=e.l;c.previous=e;e=c.segment=c.next
      c.next=nextFor(c,e);c.terminal=!c.next
    }
    const yaw=c.yaw
    project(c)
    const hit=dt?touching(c,x,z,yaw):null
    if(hit){c.by=hit;c.byAt=g.time}
    if(hit||dt&&(onPlayer(c,g)||onPeople(c))){
      c.shift=oldShift;c.bayOffset=oldBay
      c.station=start;c.segment=segment;c.previous=previous;c.next=next;c.terminal=!next
      c.yaw=c.rig.rotation.y=yaw;c.pos.set(x,0,z);c.speed=0;c.braked=Math.max(c.braked,.32);c.across=across
    }
    if(c.rig.visible){
      // Show the front wheel turning into a gap and the bike leaning with
      // the rider. Keep the collision rig aligned with its road tangent.
      const lateral=c.across-across
      const angle=clamp(Math.atan2(lateral,Math.max(.01,dt*c.speed)),-.18,.18)
      const turn=clamp(delta(yaw,c.yaw)/Math.max(.01,dt),-1,1)
      c.obj.rotation.y=lerp(c.obj.rotation.y,angle,1-Math.exp(-dt*9))
      if(c.type==='bike')c.obj.rotation.z=lerp(c.obj.rotation.z,clamp((turn+angle*2)*c.speed*.023,-.24,.24),1-Math.exp(-dt*7))
      c.obj.userData.animate(c.speed,g.time,c.speed>target+.35||c.speed<.23,clamp(-turn-angle*2,-1,1))
    }
  }
  // Off duty units rejoin the usual traffic instead of disappearing when
  // an appeal goes through. A regular patrol follows the same junction rules.
  function routine(c,dt,g){
    if(!c.active){insert(c,g,false);return}
    if(!c.segment){
      const p=city.nearest(c.pos.x,c.pos.z),e=p.edge
      const flow=graph.direction(e)
      const reverse=flow?flow<0:e.dx*Math.sin(c.yaw)+e.dz*Math.cos(c.yaw)>0
      const lane=c.segment=graph.lane(e,reverse)
      c.station=lane.l*(reverse?1-p.t:p.t)
      c.previous=null;c.next=graph.onward(lane,c.type,rng);c.terminal=!c.next
      c.wait=0;c.braked=0;c.shift=0
    }
    advance(c,dt,g)
  }
  function update(dt,g){
    const p=g.pos
    period=trafficPeriod(g.clock)
    if(period==='normal'&&g.districtPulse?.commuters>8)period='rush'
    if(g.body?.stock)g.body.stock=false
    for(const c of parked){
      c.rig.visible=d2(p,c.pos)<73**2
    }
    const jump=!last||d2(last,p)>67**2
    if(jump){
      for(const c of [...drivers,...service])discard(c)
      junction.clear();region=null;refresh=0;patrol.reset(true)
      last={x:p.x,z:p.z}
    }
    // People first: the drivers act on where they are in this very frame.
    road?.update(dt,g,jump)
    if(!region||d2(region,p)>14**2){
      region={x:p.x,z:p.z}
      quarter=districtStyle(p.x,p.z)
      bounds=[...city.nearby(p.x,p.z,200)].filter(e=>e.length>3.2)
      const proximity=new Map(bounds.map(e=>[e,projection(p.x,p.z,e).distance]))
      bounds.sort((a,b)=>proximity.get(a)-proximity.get(b))
      corridors=bounds.filter(e=>buses.byEdge.has(e.id)&&proximity.get(e)<184)
      if(jump&&!g.transit?.riding&&!g.flight?.active)pickup(g)
      fillParking(g,jump)
      props.rebuild(p,bounds)
    }
    stock(dt,jump)
    last.x=p.x;last.z=p.z
    props.light(g)
    crowd.update(dt,g,bounds,jump)
    refresh-=dt
    if(refresh<=0){
      refresh=.37
      if(road?.size)clearKerb()
      const max=g.settings?.quality==='Performance'?(period==='quiet'?13:20)
        :g.eid||period==='rush'?36:period==='quiet'?17:30
      // Populate the nearest road first, so the mix changes with the
      // neighbourhood even when many side streets are in streaming range.
      const types=quarter==='old'?['rickshaw','cng','bike','sedan','bus']
        :quarter==='gulshan'?['sedan','bike','cng','bus','rickshaw']
        :quarter==='mirpur'?['bus','cng','rickshaw','sedan','bike']:null
      const priority=drivers.slice(0,max-(cops[0].active?1:0))
      if(types)priority.sort((a,b)=>types.indexOf(a.type)-types.indexOf(b.type))
      if(corridors.length&&jump)priority.sort((a,b)=>Number(b.type==='bus')-Number(a.type==='bus'))
      for(const c of priority)if(!c.active)insert(c,g,jump)
    }
    for(const c of drivers)if(c.active)advance(c,dt,g)
    for(const c of guests)if(c.active)advance(c,dt,g)
    // They brake for people in time, let them cross and follow at their pace.
    body=g.body
    for(const c of cops)if(c.active&&!c.segment){
      const gap=toPeople(c,3.4)
      if(gap<24)c.speed=Math.min(c.speed,gap<.6?0:Math.sqrt(11*(gap-.6)))
    }
    const pressure=patrol.update(dt,g,bounds)
    for(const c of [...drivers,...service])if(c.active&&c.rig.visible)c.obj.userData.detailAt?.(g.pos)
    return pressure
  }
  function resumeLocal(){
    for(const c of drivers)discard(c)
    region=last=null
  }
  return {drivers,parked,resumeLocal,horn:g=>requestRoom(g,drivers),lake:out,graph,place,summon,discard,cops,patrol,walkers:crowd.walkers,reset,update,seize,returnLoan}
}
