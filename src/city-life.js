import {AdditiveBlending} from 'three'
import {districtStyle} from './district.js'
import {closestPier} from './metro-corridor.js'
import {projection} from './city.js'
import {automobile,stats,overlap} from './traffic.js'
import {clamp,delta,lerp} from './routes.js'
import {createStreetProps} from './city-life-props.js'
import {createCrowd} from './city-life-people.js'

const colors=[0xdde0d6,0x752820,0x30465d,0xe4dad1,0xa7b8b9,0x242433,0xe6ac52,0xd1bd98]
const mix=['cng','bike','sedan','rickshaw','sedan','bus','cng','bike','sedan','bike','rickshaw','sedan']
const speeds={bus:8.4,cng:8.1,sedan:12,bike:11.8,rickshaw:3.5}
const d2=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2
const key=p=>p.id??(p.x+'/'+p.z)
const choose=(list,rng)=>list[Math.floor(rng()*list.length)]
const heading=(x,z)=>Math.atan2(-x,-z)

// Orient road segments as they are used. The graph only stores references,
// even when a player drives across many neighbourhoods in one session.
function network(){
  const links=p=>p.links
  function lane(edge,reverse){
    const a=reverse?edge.end:edge.start,b=reverse?edge.start:edge.end,l=edge.length
    return {a,b,edge,l,dx:(b.x-a.x)/l,dz:(b.z-a.z)/l}
  }
  function onward(prev,type,random){
    let next,weight=0
    for(const edge of links(prev.b)){
      if(edge===prev.edge||edge.width<4.5||type==='bus'&&edge.width<8.5)continue
      const q=lane(edge,key(edge.end)===key(prev.b))
      const alignment=q.dx*prev.dx+q.dz*prev.dz
      if(alignment<-.59)continue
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
  return {links,lane,onward}
}

function laneOffset(car,edge){
  const half=edge.width*.5
  if(half>=6.4)return car.curb?half-1.89:half*.33
  return Math.min(half-car.w*.5-.39,Math.max(1.21,half*.36))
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
  if(!b&&c.terminal)offset=lerp(offset,e.edge.width*.5-c.w*.5-.25,clamp(1-(e.l-t)/13,0,1))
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
  const graph=network()
  let quarter='central'
  let seed=1212
  const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const props=createStreetProps(scene,city,graph)
  const crowd=createCrowd(scene,city,graph,rng)
  const parked=[],drivers=[],cops=[],shelved=[]
  let last=null,region=null,bounds=[],refresh=0,retire=0
  const busy=new Map()
  for(let i=0;i<36;i++){
    const type=mix[i%mix.length]
    const c=automobile(scene,type,choose(colors,rng),false,0,0,0)
    c.rig.visible=false
    Object.assign(c,{cruise:speeds[type]*(.76+rng()*.47),id:i,curb:type==='rickshaw'||type==='cng'||i%7===2,
      active:false,station:0,segment:null,previous:null,next:null,terminal:false})
    drivers.push(c)
  }
  for(let i=0;i<2;i++){
    const c=automobile(scene,'police',0,false,0,0,0)
    c.rig.visible=false;c.active=false;cops.push(c)
  }
  function discard(c){
    c.rig.visible=c.active=false
    for(const e of [c.segment,c.previous])if(e&&busy.get(key(e.b))===c)busy.delete(key(e.b))
  }
  // Release the old traffic slot (and its junction reservation) before
  // transferring this exact model, paint, heading and position to the player.
  // The pooled traffic shell can subsequently respawn outside sight range.
  function seize(c,g){
    if(!c.active||!drivers.includes(c))return null
    const vehicle=automobile(scene,c.type,c.paint,true,c.pos.x,c.pos.z,c.yaw)
    vehicle.obj.userData.animate(0,g.time,true,0,0)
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
  function reset(){
    for(const c of parked)clearParked(c)
    for(const c of shelved)clearParked(c)
    for(const c of [...drivers,...cops])discard(c)
    parked.length=shelved.length=0
    busy.clear();last=region=null;seed=1212;refresh=retire=0
    crowd.reset()
  }
  function blocked(p,r,ignore=null){
    for(const c of parked)if(c!==ignore&&d2(c.pos,p)<(c.l*.5+r)**2)return true
    for(const c of drivers)if(c.active&&c!==ignore&&d2(c.pos,p)<(c.l*.5+r)**2)return true
    return false
  }
  // A passenger pickup in the opposite lane gives pedestrians time to
  // approach a driver in a newly streamed district. Reuse a traffic slot;
  // after the stop this vehicle follows the same network as every other car.
  function pickup(g){
    const {edge,t}=city.nearest(g.pos.x,g.pos.z)
    if(edge.width<6.8||edge.length<30)return
    const c=drivers.find(vehicle=>!vehicle.active&&vehicle.type==='sedan')
    if(!c)return
    const reverse=Math.sin(g.yaw)*edge.dx+Math.cos(g.yaw)*edge.dz<0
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
    for(let k=0;k<15;k++){
      const edge=k<4?bounds[k%Math.min(4,bounds.length)]:choose(bounds,rng)
      if(edge.length<c.l+2||edge.width<(c.type==='bus'?9.2:4.9))continue
      const segment=graph.lane(edge,rng()<.5)
      const margin=1.1+c.l*.5
      let station=margin+rng()*(edge.length-2*margin)
      if(k<4){
        const initial=(g.pos.x-segment.a.x)*segment.dx+(g.pos.z-segment.a.z)*segment.dz
        const sign=segment.dx*Math.sin(g.yaw)+segment.dz*Math.cos(g.yaw)<0?1:-1
        station=clamp(initial+sign*(fresh?12+rng()*37:(rng()>.3?1:-1)*(108+rng()*35)),margin,edge.length-margin)
      }
      c.segment=segment;c.previous=null;c.station=station
      c.next=graph.onward(c.segment,c.type,rng);c.terminal=!c.next
      c.speed=c.cruise;c.braked=0
      if(c.terminal&&edge.length-station<17)continue
      project(c)
      const distance=d2(c.pos,g.pos)
      if(distance>(fresh?149:181)**2||distance<(fresh?10+c.l*.5:106)**2)continue
      if(blocked(c.pos,c.l*.5+3.4,c))continue
      c.active=true;c.rig.visible=true;c.wait=0
      c.obj.userData.animate(c.speed,g.time,false)
      return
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
    const types=quarter==='gulshan'?['sedan','bike','sedan','sedan','sedan','cng','bike']
      :quarter==='mirpur'?['bus','bike','cng','sedan','rickshaw','bus','bike']
      :quarter==='old'?['rickshaw','bike','cng','rickshaw','cng','bike','sedan']
      :['sedan','bike','cng','rickshaw','sedan','bus','bike']
    let count=parked.filter(c=>c.stock).length
    for(let k=0;count<types.length&&k<52;k++){
      const edge=fresh&&k<3?bounds[k%bounds.length]:choose(bounds,rng)
      // Narrow lanes can accommodate a motorcycle without blocking both
      // directions. Reserve large curb vehicles for the broad avenues.
      const favoured=types[retire%types.length]
      const type=edge.width<8?(favoured==='rickshaw'?'rickshaw':'bike'):edge.width<12&&favoured==='bus'?'cng':favoured
      const {l,w}=stats(type)
      if(edge.length<l+10)continue
      const reserve=shelved.findIndex(c=>c.type===type)
      const lane=graph.lane(edge,rng()<.5),margin=Math.min(edge.length*.4,6+l*.5)
      const off=edge.width*.5-w*.5-.27
      const near=(pos.x-lane.a.x)*lane.dx+(pos.z-lane.a.z)*lane.dz
      const t=fresh&&k<3?clamp(near+(rng()>.5?1:-1)*(9+rng()*24),margin,edge.length-margin):lerp(margin,edge.length-margin,rng())
      const x=lane.a.x+lane.dx*t+lane.dz*off,z=lane.a.z+lane.dz*t-lane.dx*off
      const p={x,z},d=d2(pos,p)
      if(d>125**2||d<(fresh?6:84)**2||blocked(p,l*.5+3))continue
      if(city.nearest(x,z).distance<off-1||closestPier(x,z,2+l/2))continue
      const yaw=heading(lane.dx,lane.dz)
      const c=reserve>=0?shelved.splice(reserve,1)[0]:automobile(scene,type,choose(colors,rng),true,x,z,yaw)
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
    if(c.next){
      const align=c.next.dx*e.dx+c.next.dz*e.dz
      if(align<.77&&left<18)target=Math.min(target,3.8+align*2+Math.max(0,left-5)*.65)
      if(left<15&&graph.links(e.b).length>2){
        const node=key(e.b),other=busy.get(node)
        // Cars already inside a junction take precedence over turners.
        if(other&&other!==c&&other.active&&d2(other.pos,e.b)<(5+other.l*.5)**2){
          target=Math.min(target,Math.max(0,(left-5.6-c.l*.5)*1.28))
        }else if(left<6+c.l*.5)busy.set(node,c)
      }
    }else{
      target=Math.min(target,Math.max(0,(left-2-c.l*.5)*1.5))
      if(target<.2&&distance>67**2){discard(c);return}
    }
    {
      const sx=-Math.sin(c.yaw),sz=-Math.cos(c.yaw)
      const yieldTo=(p,w,l,yaw,hard)=>{
        const x=p.x-c.pos.x,z=p.z-c.pos.z
        if(x*x+z*z>27**2)return
        const ahead=x*sx+z*sz
        if(ahead<=0)return
        const ca=Math.abs(Math.cos(c.yaw-yaw)),sa=Math.abs(Math.sin(c.yaw-yaw))
        const cross=Math.abs(x*sz-z*sx)
        if(cross>(c.w+w*ca+l*sa)*.5+.11)return
        const gap=ahead-(c.l+l*ca+w*sa)*.5-(hard?1.35:.94)
        target=Math.min(target,Math.max(0,gap*1.33))
      }
      yieldTo(g.pos,g.body?.w??.51,g.body?.l??.51,g.yaw,true)
      // Yield to a pedestrian within reach of a door as well as someone
      // directly in front. Give them time to get around the front bumper.
      if(g.type==='foot'&&distance<(c.l/2+4)**2){
        const dx=g.pos.x-c.pos.x,dz=g.pos.z-c.pos.z
        const side=Math.abs(dx*sz-dz*sx)
        const forward=dx*sx+dz*sz
        if(side<c.w*.5+1.18&&forward>-.42&&forward<c.l*.5+3.8){
          target=Math.min(target,Math.max(0,(forward-c.l*.5-1.18)*2.5))
          if(forward<c.l*.5+1.55)c.braked=Math.max(c.braked,.84)
        }
      }
      for(const p of parked)if(p.rig.visible)yieldTo(p.pos,p.w,p.l,p.yaw,false)
      for(const o of drivers)if(o.active&&o!==c)yieldTo(o.pos,o.w,o.l,o.yaw,false)
      for(const w of crowd.walkers)if(w.visible&&w.position.y<.08)yieldTo(w.position,.48,.48,0,true)
    }
    c.braked=Math.max(0,c.braked-dt)
    if(c.braked>0)target=0
    c.speed=lerp(c.speed,target,1-Math.exp(-dt*(target<c.speed?6:1.41)))
    c.wait=c.speed<.3?c.wait+dt:0
    if(c.wait>7&&distance>75**2){discard(c);return}
    // Independent intersections sometimes join two differently offset lanes.
    // A short SAT check catches merges and crossing traffic that were outside
    // the forward braking cone, even while the car is temporarily culled.
    const start=c.station,segment=c.segment,previous=c.previous,next=c.next
    const x=c.pos.x,z=c.pos.z
    c.station+=dt*c.speed
    while(c.station>=e.l&&c.next){
      if(c.previous&&busy.get(key(c.previous.b))===c)busy.delete(key(c.previous.b))
      c.station-=e.l;c.previous=e;e=c.segment=c.next
      c.next=graph.onward(e,c.type,rng);c.terminal=!c.next
    }
    const yaw=c.yaw
    project(c)
    const personInLane=w=>{
      if(!w.visible||w.position.y>.1||d2(w.position,c.pos)>(c.l*.5+1)**2)return false
      const dx=w.position.x-c.pos.x,dz=w.position.z-c.pos.z
      const u=Math.sin(c.yaw),v=Math.cos(c.yaw)
      return Math.abs(dx*v-dz*u)<c.w*.5+.27&&Math.abs(dx*u+dz*v)<c.l*.5+.34
    }
    if(dt&&((g.type==='foot'&&overlap(c,g.body))||drivers.some(o=>o!==c&&o.active&&overlap(c,o))||parked.some(o=>overlap(c,o))||crowd.walkers.some(personInLane))){
      c.station=start;c.segment=segment;c.previous=previous;c.next=next;c.terminal=!next
      c.yaw=c.rig.rotation.y=yaw;c.pos.set(x,0,z);c.speed=0;c.braked=Math.max(c.braked,.32)
    }
    if(c.rig.visible)c.obj.userData.animate(c.speed,g.time,c.speed>target+.35||c.speed<.23,clamp(-delta(yaw,c.yaw)/Math.max(.01,dt),-1,1))
  }
  function patrol(dt,g){
    let pressure=0
    for(let i=0;i<cops.length;i++){
      const c=cops[i]
      if(g.heat<=i*1.5){discard(c);continue}
      if(!c.active){
        const e=bounds.find(e=>d2(e.start,g.pos)>(35+i*20)**2)
        if(!e)continue
        c.pos.set(e.start.x,0,e.start.z)
        c.yaw=Math.atan2(c.pos.x-g.pos.x,c.pos.z-g.pos.z)
        c.rig.visible=c.active=true;c.repath=0
      }
      const distance=Math.sqrt(d2(c.pos,g.pos))
      if(distance>220){discard(c);continue}
      c.repath-=dt
      if(c.repath<=0){
        c.repath=.68
        c.path=city.route(c.pos,g.pos).filter(p=>d2(p,c.pos)>2.8**2)
      }
      while(c.path.length&&d2(c.path[0],c.pos)<3**2)c.path.shift()
      const aim=distance<13||!c.path.length?g.pos:c.path[0]
      const yaw=Math.atan2(c.pos.x-aim.x,c.pos.z-aim.z)
      c.yaw+=delta(c.yaw,yaw)*(1-Math.exp(-dt*8.5))
      c.rig.rotation.y=c.yaw
      c.speed=distance<3?0:clamp(distance*1.18,3,11+i*1.5+g.heat*1.55)
      c.pos.x-=Math.sin(yaw)*dt*c.speed;c.pos.z-=Math.cos(yaw)*dt*c.speed
      if(distance<5.1&&Math.abs(g.speed)<5.5)pressure+=dt
      c.obj.userData.animate(c.speed,g.time,c.speed<3)
    }
    return pressure
  }
  function update(dt,g){
    const p=g.pos
    if(g.body?.stock)g.body.stock=false
    for(const c of parked){
      c.rig.visible=d2(p,c.pos)<73**2
    }
    const jump=!last||d2(last,p)>67**2
    if(jump){
      for(const c of [...drivers,...cops])discard(c)
      busy.clear();region=null;refresh=0
      last={x:p.x,z:p.z}
    }
    if(!region||d2(region,p)>14**2){
      region={x:p.x,z:p.z}
      quarter=districtStyle(p.x,p.z)
      bounds=[...city.nearby(p.x,p.z,200)].filter(e=>e.length>3.2)
      const proximity=new Map(bounds.map(e=>[e,projection(p.x,p.z,e).distance]))
      bounds.sort((a,b)=>proximity.get(a)-proximity.get(b))
      if(jump)pickup(g)
      fillParking(g,jump)
      props.rebuild(p,bounds)
    }
    last.x=p.x;last.z=p.z
    props.light(g)
    crowd.update(dt,g,bounds,jump)
    refresh-=dt
    if(refresh<=0){
      refresh=.37
      const max=g.settings?.quality==='Performance'?20:g.eid?36:30
      // Populate the nearest road first, so the mix changes with the
      // neighbourhood even when many side streets are in streaming range.
      const types=quarter==='old'?['rickshaw','cng','bike','sedan','bus']
        :quarter==='gulshan'?['sedan','bike','cng','bus','rickshaw']
        :quarter==='mirpur'?['bus','cng','rickshaw','sedan','bike']:null
      const priority=drivers.slice(0,max)
      if(types)priority.sort((a,b)=>types.indexOf(a.type)-types.indexOf(b.type))
      for(const c of priority)if(!c.active)insert(c,g,jump)
    }
    for(const c of drivers)if(c.active)advance(c,dt,g)
    const pressure=patrol(dt,g)
    for(const c of [...drivers,...cops])if(c.active&&c.rig.visible)c.obj.userData.detailAt?.(g.pos)
    return pressure
  }
  return {drivers,parked,lake:[],cops,walkers:crowd.walkers,reset,update,seize}
}
