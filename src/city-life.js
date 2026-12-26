import {prepareVehicle} from './vehicles.js'
import {demandAt} from './line-demand.js'
import {createBusNetwork} from './bus-network.js'
import {AdditiveBlending} from 'three'
import {districtStyle} from './district.js'
import {closestPier} from './metro-corridor.js'
import {projection} from './city.js'
import {automobile,stats,overlap} from './traffic.js'
import {clamp,delta,lerp} from './routes.js'
import {laneOffset,trafficPeriod} from './transit-traffic.js'
import {streetStop,trafficSounds} from './dhaka-kerb.js'
import {junctions,carriageways} from './dhaka-junctions.js'
import {driverProfile,createSight,pace,chooseLine,requestRoom,steerAcross,busWithFlow,nextBusSegment} from './dhaka-traffic.js'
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
const speeds={bus:8.4,cng:8.1,sedan:12,bike:11.8,rickshaw:3.5}
const d2=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2
const choose=(list,rng)=>list[Math.floor(rng()*list.length)]
const heading=(x,z)=>Math.atan2(-x,-z)

// Orient road segments as they are used. The graph only stores references,
// even when a player drives across many neighbourhoods in one session.
function network(city){
  const links=p=>p.links,direction=carriageways(city)
  function lane(edge,reverse){
    const a=reverse?edge.end:edge.start,b=reverse?edge.start:edge.end,l=edge.length
    return {a,b,edge,l,dx:(b.x-a.x)/l,dz:(b.z-a.z)/l}
  }
  function exit(prev,edge,type){
    if(edge===prev.edge||edge.width<4.5||type==='bus'&&edge.width<8.5||
      type==='rickshaw'&&edge.kind==='motorway'||city.flooded?.(edge)||city.strikeBlocked?.(edge)||city.constructionBlocked?.(edge))return
    const reverse=edge.end===prev.b,flow=direction(edge)
    if(flow&&flow!==(reverse?-1:1))return
    const q=lane(edge,reverse)
    if(q.dx*prev.dx+q.dz*prev.dz>=-.59)return q
  }
  // Look through bends along a short road before entering it. A chain
  // of two-way segments that dead-ends beside a main road can otherwise
  // leave a permanent stationary queue across that main road.
  function through(q,type){
    for(let i=0;i<12;i++){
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
      if(!q||!through(q,type))continue
      const alignment=q.dx*prev.dx+q.dz*prev.dz
      // Continuing on the same named street is likely but a side street
      // can still be chosen. Small vehicles favour narrower routes.
      const straight=alignment>.85?2.65:alignment>.34?1.4:.75
      const shared=edge.name&&prev.edge.name===edge.name?1.5:1
      const width=clamp(edge.width/prev.edge.width,.51,1.75)
      const w=straight*shared*(type==='rickshaw'?1/width:width)
      weight+=w
      if(random()*weight<w)next=q
    }
    return next
  }
  return {links,lane,onward,direction}
}

// Interpolate a centreline over the three stations straddling the current
// axle. Offset to the left after smoothing to keep both lanes on the street.
function project(c){
  const {segment:e,previous:a,next:b,station:t}=c
  const x=e.a.x+e.dx*t,z=e.a.z+e.dz*t
  const radius=clamp(2.5+c.speed*.16+c.l*.23,2.6,6.9)
  const before=a?Math.max(0,radius-t):0,after=b?Math.max(0,t+radius-e.l):0
  let px=0,pz=0,nx=0,nz=0,offset=laneOffset(c,e.edge)
  if(before){
    px=(e.dx-a.dx)*before;pz=(e.dz-a.dz)*before
    offset=lerp(offset,laneOffset(c,a.edge),.5*before/radius)
  }
  if(after){
    nx=(b.dx-e.dx)*after;nz=(b.dz-e.dz)*after
    offset=lerp(offset,laneOffset(c,b.edge),.5*after/radius)
  }
  let dx=e.dx*radius*2+nx-px,dz=e.dz*radius*2+nz-pz
  const inv=1/(Math.hypot(dx,dz)||1)
  dx*=inv;dz*=inv
  offset=clamp(offset+(c.shift||0),c.w*.5+.18,e.edge.width*.5-c.w*.5-.22)
  if(!b&&c.terminal)offset=lerp(offset,e.edge.width*.5-c.w*.5-.25,clamp(1-(e.l-t)/13,0,1))
  offset+=c.bayOffset||0
  c.pos.set(x+(px+nx)*.25+dz*offset,0,z+(pz+nz)*.25-dx*offset)
  // Steer traffic around the median supports on divided carriageways.
  const pier=closestPier(c.pos.x,c.pos.z,9)
  if(pier){
    const x=c.pos.x-pier.x,z=c.pos.z-pier.z
    const cross=x*dz-z*dx,along=x*dx+z*dz
    const avoid=Math.max(0,1.53+c.w/2-Math.abs(cross))*clamp((8-Math.abs(along))*.23,0,1)*Math.sign(cross||1)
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
  const junction=junctions(),sight=createSight(),sounds=trafficSounds()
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
    c.rig.visible=false;cops.push(c)
  }
  const patrol=createPatrol({scene,city,cops,drivers,parked,walkers:crowd.walkers,discard,overlap,routine})
  function discard(c){
    c.rig.visible=c.active=false
    if(c.type==='bus'){
      c.served=c.pickup=null;c.doors=false;c.bayOffset=0
      c.obj.userData.setBusDoors?.(false)
    }
    c.shift=c.filterUntil=c.haltUntil=c.line=c.courtesyUntil=c.startAt=c.due=c.honkAfter=0
    c.obj.rotation.y=c.obj.rotation.z=0
    junction.release(c)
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
    for(const c of [...drivers,...cops])discard(c)
    parked.length=shelved.length=0
    junction.clear();last=region=null;seed=1212;refresh=retire=0
    sounds.reset();crowd.reset();patrol.reset()
  }
  function blocked(p,r,ignore=null){
    for(const c of cops)if(c.active&&c!==ignore&&d2(c.pos,p)<(c.l*.5+r)**2)return true
    for(const c of parked)if(c!==ignore&&d2(c.pos,p)<(c.l*.5+r)**2)return true
    for(const c of drivers)if(c.active&&c!==ignore&&d2(c.pos,p)<(c.l*.5+r)**2)return true
    return false
  }
  // A passenger pickup in the opposite lane gives pedestrians time to
  // approach a driver in a newly streamed district. Reuse a traffic slot;
  // after the stop this vehicle follows the same network as every other car.
  function pickup(g){
    const {edge,t}=city.nearest(g.pos.x,g.pos.z)
    if(restricted(edge)||edge.width<6.8||edge.length<30)return
    const c=drivers.find(vehicle=>!vehicle.active&&vehicle.type==='sedan')
    if(!c)return
    const flow=graph.direction(edge)
    const reverse=flow?flow<0:Math.sin(g.yaw)*edge.dx+Math.cos(g.yaw)*edge.dz<0
    const segment=graph.lane(edge,reverse)
    for(const distance of [9.5,15.6,21.7]){
      const station=segment.l*(reverse?1-t:t)-distance
      if(station<5||station>segment.l-6)continue
      c.segment=segment;c.station=station;c.previous=c.next=null;c.terminal=false
      c.speed=0;project(c)
      if(blocked(c.pos,c.l*.5+1.3,c))continue
      c.next=graph.onward(segment,c.type,rng);c.terminal=!c.next
      c.active=c.rig.visible=true;c.wait=0;c.braked=14
      c.obj.userData.animate(0,g.time,true)
      break
    }
  }
  function insert(c,g,fresh){
    if(!bounds.length)return
    const bus=c.type==='bus',roads=bus?corridors:bounds
    if(!roads.length)return
    for(let k=0;k<15;k++){
      const edge=k<4?roads[k%Math.min(4,roads.length)]:choose(roads,rng)
      if(restricted(edge))continue
      if(edge.length<c.l+2||edge.width<(c.type==='bus'?9.2:4.9)||c.type==='rickshaw'&&edge.kind==='motorway')continue
      let segment
      if(bus){
        const all=buses.byEdge.get(edge.id).filter(s=>busWithFlow(s,graph.direction,200))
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
      if(!bus&&(c.terminal||edge.length<15&&edge.start.links.length>2&&edge.end.links.length>2))continue
      project(c)
      const distance=d2(c.pos,g.pos)
      if(distance>(fresh?149:181)**2||distance<(fresh?10+c.l*.5:106)**2)continue
      if(blocked(c.pos,c.l*.5+3.4,c))continue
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
      const flow=graph.direction(edge)
      const lane=graph.lane(edge,flow?flow<0:rng()<.5),margin=Math.min(edge.length*.4,6+l*.5)
      const route=type==='bus'?buses.byEdge.get(edge.id).filter(v=>v.a===lane.a):null
      if(route&&!route.length)continue
      const off=edge.width*.5-w*.5-.27
      const near=(pos.x-lane.a.x)*lane.dx+(pos.z-lane.a.z)*lane.dz
      const t=fresh&&k<3?clamp(near+(rng()>.5?1:-1)*(9+rng()*24),margin,edge.length-margin):lerp(margin,edge.length-margin,rng())
      const x=lane.a.x+lane.dx*t+lane.dz*off,z=lane.a.z+lane.dz*t-lane.dx*off
      const p={x,z},d=d2(pos,p)
      if(d>125**2||d<(fresh?6:84)**2||blocked(p,l*.5+3))continue
      if(city.nearest(x,z).distance<off-1||closestPier(x,z,2+l/2))continue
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
  function advance(c,dt,g){
    let e=c.segment,left=e.l-c.station
    const distance=d2(c.pos,g.pos)
    if(distance>193**2){discard(c);return}
    c.rig.visible=distance<146**2
    let target=c.cruise*(quarter==='old'?.76:quarter==='gulshan'?1.06:1)*(g.eid?.79:1)*(g.rain?.86:1)*clamp(e.edge.width*.063,.65,1.27)
    if(period==='rush')target*=.82
    const gate=g.poth?.limit(c)??Infinity
    const crossing=junction.limit(c,gate,g.time)
    const {limit,leader}=sight.read(c,g,drivers,cops,parked,crowd.walkers)
    target=Math.min(target,limit,gate,crossing)
    if(c.next){
      const align=c.next.dx*e.dx+c.next.dz*e.dz
      if(align<.77&&left<18)target=Math.min(target,3.8+align*2+Math.max(0,left-5)*.65)
    }else{
      target=Math.min(target,Math.max(0,(left-2-c.l*.5)*1.5))
      if(target<.2&&distance>67**2&&!(c.type==='bus'&&c.rig.visible)){discard(c);return}
    }
    {
      const sx=-Math.sin(c.yaw),sz=-Math.cos(c.yaw)
      // Yield to a pedestrian within reach of a door as well as someone
      // directly in front. Give them time to get around the front bumper.
      if(g.type==='foot'&&!g.transit?.riding&&distance<(c.l/2+4)**2){
        const dx=g.pos.x-c.pos.x,dz=g.pos.z-c.pos.z
        const side=Math.abs(dx*sz-dz*sx)
        const forward=dx*sx+dz*sz
        if(side<c.w*.5+1.18&&forward>-.42&&forward<c.l*.5+3.8){
          target=Math.min(target,Math.max(0,(forward-c.l*.5-1.18)*2.5))
          if(forward<c.l*.5+1.55)c.braked=Math.max(c.braked,.84)
        }
      }
    }
    const oldShift=c.shift||0,oldBay=c.bayOffset||0
    // The bus edges over to the passenger side before a short pickup.
    // Avoid stopping inside an intersection or on a pedestrian crossing.
    let shift=0
    if(c.type==='bus'){
      let extra=0
      const at=(e.at??0)+c.station
      const scheduled=e.stop?.at<at-1?e.following:e.stop
      if(!c.pickup)c.pickup=streetStop(c,g,period,crowd.walkers,scheduled)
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
      if(!shift&&!extra&&!c.doors&&left>18&&e.edge.width>=13)
        shift=chooseLine(c,sight,leader,g,left)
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
    // Make room for an approaching ambulance without entering the footpath.
    if(g.responding&&distance<38**2&&left>6&&c.station>5&&e.edge.width>=9){
      const ahead=(g.pos.x-c.pos.x)*e.dx+(g.pos.z-c.pos.z)*e.dz
      if(ahead<5||Math.cos(c.yaw-g.yaw)<-.6){
        shift=e.edge.width*.5-c.w*.5-.36-laneOffset(c,e.edge)
        target=Math.min(target,3.5)
      }
    }
    c.shift=steerAcross(c,shift,dt)
    c.braked=Math.max(0,c.braked-dt)
    if(c.braked>0)target=0
    c.speed=pace(c,target,dt,g)
    c.wait=c.speed<.3?c.wait+dt:0
    sounds.warn(c,g,leader,distance,period)
    if(c.wait>7&&distance>75**2&&!(c.type==='bus'&&c.terminal&&c.rig.visible)){discard(c);return}
    // Independent intersections sometimes join two differently offset lanes.
    // A short SAT check catches merges and crossing traffic that were outside
    // the forward braking cone, even while the car is temporarily culled.
    const start=c.station,segment=c.segment,previous=c.previous,next=c.next
    const x=c.pos.x,z=c.pos.z
    c.station+=dt*c.speed
    while(c.station>=e.l&&c.next){
      c.station-=e.l;c.previous=e;e=c.segment=c.next
      c.next=c.type==='bus'?nextBusSegment(e,graph,rng):graph.onward(e,c.type,rng);c.terminal=!c.next
    }
    const yaw=c.yaw
    project(c)
    const personInLane=w=>{
      if(!w.visible||w.position.y>.1||d2(w.position,c.pos)>(c.l*.5+1)**2)return false
      const dx=w.position.x-c.pos.x,dz=w.position.z-c.pos.z
      const u=Math.sin(c.yaw),v=Math.cos(c.yaw)
      return Math.abs(dx*v-dz*u)<c.w*.5+.27&&Math.abs(dx*u+dz*v)<c.l*.5+.34
    }
    if(dt&&((!g.transit?.riding&&!g.flight?.active&&overlap(c,g.body))||drivers.some(o=>o!==c&&o.active&&overlap(c,o))||cops.some(o=>o!==c&&o.active&&overlap(c,o))||parked.some(o=>overlap(c,o))||crowd.walkers.some(personInLane))){
      c.shift=oldShift;c.bayOffset=oldBay
      c.station=start;c.segment=segment;c.previous=previous;c.next=next;c.terminal=!next
      c.yaw=c.rig.rotation.y=yaw;c.pos.set(x,0,z);c.speed=0;c.braked=Math.max(c.braked,.32)
    }
    if(c.rig.visible){
      // Show the front wheel turning into a gap and the bike leaning with
      // the rider. Keep the collision rig aligned with its road tangent.
      const lateral=c.shift-oldShift+(c.bayOffset||0)-oldBay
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
      for(const c of [...drivers,...cops])discard(c)
      junction.clear();region=null;refresh=0;patrol.reset(true)
      last={x:p.x,z:p.z}
    }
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
    const pressure=patrol.update(dt,g,bounds)
    for(const c of [...drivers,...cops])if(c.active&&c.rig.visible)c.obj.userData.detailAt?.(g.pos)
    return pressure
  }
  function resumeLocal(){
    for(const c of drivers)discard(c)
    region=last=null
  }
  return {drivers,parked,resumeLocal,horn:g=>requestRoom(g,drivers),lake:[],cops,patrol,walkers:crowd.walkers,reset,update,seize,returnLoan}
}
