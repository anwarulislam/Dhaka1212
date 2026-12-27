import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {createVehicle} from './vehicles.js'
import {drives,sample} from './gateway-paths.js'
import {canopies,roadWalk} from './arrivals-plan.js'

// The main shuttle keeps the inner lane at 2.3 m. These background taxis,
// CNGs and courtesy buses run on the left, in the outer lanes of the same
// deck. No extra cars enter the city traffic graph or the takeover system.
const line=drives[0],lane=4.99,turn=Math.PI*lane,margin=15
const length=line.at(-1).at-2*margin,half=length+turn,loop=2*half
const palette=[0xdad4c6,0x282d38,0xbda765,0x305361,0xdad4c6,0x913632]
const shape={sedan:[1.84,4.55],bus:[2.42,9.6],cng:[1.37,2.68]}
const boards=[1,-1].map(sign=>({
  id:'shuttle',name:'Airport Shuttle',bn:'বিমানবন্দর শাটল',
  from:sign>0?'Rail Station':'Terminal 3',to:sign>0?'Terminal 3':'Rail Station',
  fromBn:sign>0?'রেলস্টেশন':'টার্মিনাল ৩',toBn:sign>0?'টার্মিনাল ৩':'রেলস্টেশন',
  via:'T1 • T2 • T3',viaBn:'টার্মিনাল ১ • ২ • ৩'
}))

// On their way back to the railway station the buses pull over at both
// arrivals canopies, front door at the head of the queue, see arrivals-plan.js.
// `at` is the place on the loop, `x,z` the middle of the front door.
const beside=6.9,passing=4.44,stay=10.5,swerve=24
const terminal={x:512,z:-9760,c:Math.cos(2.22),s:Math.sin(2.22)}
const along=p=>(p.x-terminal.x)*terminal.c-(p.z-terminal.z)*terminal.s
export const halts=[-45.4,62.6].map((u,i)=>{
  let a=half+1100,b=loop-300
  while(b-a>.01){const m=(a+b)/2;if(along(pose(m))<u)a=m;else b=m}
  const p=pose(a,beside),s=Math.sin(p.yaw),c=Math.cos(p.yaw)
  return {id:i+1,at:a,x:p.x-s*4.012-c*1.21,z:p.z-c*4.012+s*1.21,yaw:p.yaw,bus:null,open:false,since:0}
})
// What the arrivals share with this road. `guests` are their cars, listed
// with pos, yaw, w and l, and the queue brakes for them. `cars` is whoever is
// near the player here.
export const road={guests:[],cars:[],halts}
// Two crossings between the canopies and the car park. The lanes away from the
// station come first in every pair here, those back to it, along the building,
// second. `want` runs down while somebody waits or walks there, and every car
// that still can stops. `at` is the middle of the crossing on the loop.
export const walks=canopies.map(c=>{
  const u=c.u+roadWalk.x,find=(a,b,s)=>{while(b-a>.01){const m=(a+b)/2;if((along(pose(m))-u)*s<0)a=m;else b=m}return a}
  const at=[find(455,745,-1),find(half+1100,loop-300,1)],p=pose(at[1],0)
  return {u,half:roadWalk.half,mid:(p.x-terminal.x)*terminal.s+(p.z-terminal.z)*terminal.c,at,want:[0,0],busy:[0,0],rest:[0,0]}
})
// Somebody wants to step onto one half of the crossing, `far` the one next to
// the car park, from the kerb or from the middle of the road. True when nobody
// comes who could not stop, and nobody stands in the way.
export function mayWalk(i,far=false,middle=false){
  const w=walks[i],k=far?0:1
  if(!middle&&(w.rest[0]>0||w.rest[1]>0))return false
  w.want[k]=Math.max(w.want[k],.7)
  for(const car of road.cars){
    if(+car.p.back!==k)continue
    const d=ahead(car,w.at[k]),front=d-w.half-car.l/2,v=car.speed
    if(d>loop/2?loop-d<w.half+car.l/2+.4:front<.3||v>.35&&front<v*v/5.2+1.6)return false
  }
  // Long enough for the first steps, then see below.
  w.want[k]=Math.max(w.want[k],3.2)
  return true
}
// Somebody is on the crossing, `z` metres from the building, on the way out
// (dir 1) or back. Each half of the road is held for as long as they are on it.
export function onWalk(i,z,dir){
  const w=walks[i],d=z-w.mid
  if(d<(dir>0?-2.3:1.3))w.want[1]=Math.max(w.want[1],.4)
  if(d>(dir>0?-1.3:2.3))w.want[0]=Math.max(w.want[0],.4)
}

// Semicircular returns inside the paved ends avoid spawning or reversing
// in the player's view. Pitch follows the longitudinal slope of the flyover.
// `off` is another distance from the middle of the road, `slant` how fast it
// changes.
function pose(distance,off=lane,slant=0){
  const leg=distance%loop,back=leg>=half,u=leg%half
  const along=Math.min(length,u)
  const p=sample(line,margin+(back?length-along:along))
  const yaw=p.yaw+(back?Math.PI:0)-Math.max(0,u-length)/lane
  return {x:p.x-off*Math.cos(yaw),y:p.y,z:p.z+off*Math.sin(yaw),yaw:yaw+Math.atan(slant),back}
}
const ease=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
// How far a car is out of its lane, and into which direction it is turning.
function steer(car,dt){
  const was=car.off
  if(car.halt){
    const d=ahead(car,car.halt.at)
    car.off=lane+(beside-lane)*(d<loop/2?ease(1-(d-1.5)/swerve):1-ease((loop-d-1)/swerve))
  }else if(car.off!==lane||car.passes){
    const to=car.passes?passing:lane,step=.55*dt
    car.off+=Math.max(-step,Math.min(step,to-car.off))
  }
  car.slant=car.speed>.2&&dt>0?Math.max(-.2,Math.min(.2,(car.off-was)/(car.speed*dt))):0
}
const ahead=(car,at)=>(at-car.at+loop)%loop
// A bus waits at the canopy while the others go round it.
function serve(car,fleet,i,dt){
  if(!car.halt){
    const h=halts.find(h=>!h.bus&&ahead(car,h.at)<58)
    if(h&&car.last!==h){car.halt=h;h.bus=car;car.since=0;car.stage='near'}
    else if(car.last&&ahead(car,car.last.at)>300&&ahead(car,car.last.at)<loop-300)car.last=null
    return
  }
  const h=car.halt,d=ahead(car,h.at)
  if(car.stage==='near'){
    car.pace=Math.sqrt(2*1.25*Math.max(0,d-.16))+.05
    if(d<.2||d>loop/2)car.stage='stand'
  }else if(car.stage==='stand'){
    car.pace=0
    if(car.speed>.05)return
    car.since+=dt;h.since=car.since
    h.open=car.since>.8&&car.since<stay-1.2
    if(car.since<stay)return
    // Its indicator blinks until nobody is beside it and the next one stops.
    const behind=fleet[(i-1+fleet.length)%fleet.length],room=ahead(behind,car.at)
    if(room>loop/2||room>12+behind.speed*2.2||yields(behind,car))car.stage='leave'
  }else if(loop-d>swerve+1&&d>loop/2){h.bus=null;h.since=0;car.last=h;car.halt=null;car.off=lane}
}
const aside=car=>!!car.halt&&car.stage!=='leave'&&car.off>beside-.05
// Whoever can still stop behind a bus that wants to go on lets it out.
const yields=(car,bus)=>bus.stage==='stand'&&bus.since>stay+1&&ahead(car,bus.at)>(bus.l+car.l)*.5+.9+car.speed*car.speed/8
// Stop in front of a crossing on which somebody is, and do not drive onto it
// while the queue behind it leaves no room.
function giveWay(car,leader){
  const k=+car.p.back
  for(const w of walks){
    const d=ahead(car,w.at[k])-w.half-car.l/2-1.1
    if(!(d>-.6&&d<46&&d>car.speed*car.speed/11-.6))continue
    if(w.want[k]<=0){
      const room=ahead({at:w.at[k]},leader.at)-w.half-leader.l/2,halting=leader.halt&&leader.stage!=='leave'
      if(room+(halting?0:leader.speed*1.2)>car.l+1.4)continue
    }
    car.pace=Math.min(car.pace,Math.sqrt(5.2*Math.max(0,d)))
  }
}

function turnLimit(car){
  const p=car.p,q=pose(car.at+9),r=pose(car.at+22)
  const d=a=>Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))
  const bend=Math.max(d(q.yaw-p.yaw),d(r.yaw-p.yaw)*.46)
  return Math.min(car.cruise,Math.max(3.35,Math.sqrt(22/Math.max(.057,bend))))
}

function obstacle(car,p,w,l,yaw){
  const dx=p.x-car.p.x,dz=p.z-car.p.z
  if(Math.abs(dx)>36||Math.abs(dz)>36||Math.abs((p.y||0)-car.p.y)>2.36)return
  const c=Math.cos(car.p.yaw),s=Math.sin(car.p.yaw)
  const across=Math.abs(dx*c-dz*s),ahead=-dx*s-dz*c
  const a=(yaw||0)-car.p.yaw,sa=Math.abs(Math.sin(a)),ca=Math.abs(Math.cos(a))
  if(across>(car.w+w*ca+l*sa)*.5+.123)return
  const gap=(car.l+l*ca+w*sa)*.5
  if(ahead<=-gap)return
  // Other systems may teleport or drive into a parked queue. Do not
  // show two bodies intersecting, even in the first frame after a warp.
  if(ahead<gap+.06){
    car.occluded=true
    return
  }
  car.clearance=Math.min(car.clearance,ahead-gap-.78)
}

function checkRoad(car,g){
  const ride=g.transit?.connection
  const body=ride&&!ride.train?{l:9.6,w:2.42}:g.body
  obstacle(car,g.pos,body?.w??.54,body?.l??.54,g.yaw)
  const t=g.traffic
  if(!t)return
  for(const other of road.guests)obstacle(car,other.pos,other.w,other.l,other.yaw)
  for(const list of [t.parked,t.drivers,t.cops]){
    if(!list)continue
    for(const other of list)if((list===t.parked||other.active!==false)&&other.rig?.visible!==false)
      obstacle(car,other.pos,other.w,other.l,other.yaw)
  }
  if(t.walkers)for(const walker of t.walkers)if(walker.visible)
    obstacle(car,walker.position,.54,.54,0)
}

// A shared feathered patch anchors tyres to the ramp when sun shadows
// are disabled. The colour and vehicle geometry pools remain bounded.
let shade
const plane=new T.PlaneGeometry()
function contact(w,l){
  if(!shade){
    const bytes=new Uint8Array(32*32*4)
    for(let y=0;y<32;y++)for(let x=0;x<32;x++){
      const d=Math.hypot((x-15.5)/16,(y-15.5)/16)
      bytes[(y*32+x)*4+3]=Math.round(166*Math.max(0,1-d*d))
    }
    const map=new T.DataTexture(bytes,32,32)
    map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true
    shade=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
  }
  const patch=new T.Mesh(plane,shade)
  patch.scale.set(w*1.77,l*1.44,1)
  patch.rotation.x=-Math.PI/2;patch.position.y=.034
  return patch
}

// The front door of a bus that stands at a canopy: leaves folded back to both
// sides, three steps with yellow edges and the lit aisle behind them. Drawn
// just outside the closed door of the model, which has no moving parts.
let entry
function frontDoor(){
  if(!entry){
    const tone=new T.Color(),parts=[],box=(x,y,z,w,h,d,hex)=>{
      const g=new T.BoxGeometry(w,h,d),n=g.attributes.position.count,c=new Float32Array(n*3)
      tone.setHex(hex);for(let i=0;i<n;i++)tone.toArray(c,i*3)
      g.deleteAttribute('uv');g.deleteAttribute('normal');g.setAttribute('color',new T.BufferAttribute(c,3));g.translate(x,y,z-4.012);parts.push(g)
    }
    box(-1.2555,1.49,0,.006,2.27,.94,0x1a1f20)
    box(-1.259,1.98,.05,.004,1.16,.68,0x4d4638);box(-1.262,2.5,.05,.004,.05,.6,0xfff0cf)
    for(const [i,y] of [.46,.72,.98].entries()){box(-1.263,y,0,.006,.2,.92,[0x33383a,0x2b3031,0x24292a][i]);box(-1.268,y+.11,0,.012,.03,.92,0xd39a22)}
    box(-1.268,1.62,-.3,.012,.7,.03,0xd39a22)
    for(const s of [-1,1]){box(-1.43,1.49,s*.485,.36,2.27,.05,0x2b3436);box(-1.43,1.84,s*.485,.27,1.36,.06,0x3f545b)}
    entry={geometry:mergeGeometries(parts),material:new T.MeshBasicMaterial({vertexColors:true})}
    for(const g of parts)g.dispose()
  }
  return new T.Mesh(entry.geometry,entry.material)
}

export function createAirportTraffic(scene){
  const group=new T.Group()
  group.name='Airport expressway traffic'
  const fleet=[],free={bus:[],cng:[],sedan:[]},counts={bus:0,cng:0,sedan:0}
  const cap={bus:2,cng:4,sedan:6}
  // The queue is circular and stays ordered. Off-camera entries are
  // numbers only. Two physical buses cover both directions of the line.
  for(let i=0;i<108;i++){
    const type=i%9===0?'bus':i%3===1?'cng':'sedan'
    const at=(i+.67)*loop/108,[w,l]=shape[type]
    fleet.push({type,at,w,l,p:pose(at),speed:8,cruise:12.7+Math.sin(i*35)*1.2,model:null,off:lane,slant:0,pace:Infinity,passes:false,halt:null,last:null,stage:'',since:0})
  }
  for(const h of halts){h.bus=null;h.open=false;h.since=0}
  for(const w of walks)for(const k of [0,1])w.want[k]=w.busy[k]=w.rest[k]=0
  function release(car){
    if(!car.model)return
    car.model.visible=false
    free[car.type].push(car.model)
    car.model=null
  }
  function obtain(car){
    const {type,w,l}=car
    if(free[type].length)return free[type].pop()
    if(counts[type]>=cap[type])return
    const n=counts[type]++
    const model=createVehicle(type,type==='sedan'?palette[n]:type==='cng'?0x07814c:0x005379,false)
    model.add(contact(w,l))
    if(type==='bus'){const door=model.userData.frontDoor=frontDoor();door.visible=false;model.add(door)}
    group.add(model)
    return model
  }
  const visible=[]
  let last=null
  return (g,near)=>{
    if(!near){
      group.visible=false
      last=null;road.cars.length=0
      return
    }
    if(!group.parent)scene.add(group)
    group.visible=true
    const dt=last==null?0:Math.max(0,Math.min(.1,g.time-last))
    last=g.time
    visible.length=0
    const range=g.settings?.quality==='Performance'?92:130
    // After a while the cars have their turn again.
    for(const w of walks)for(const k of [0,1]){
      w.want[k]=Math.max(0,w.want[k]-dt);w.rest[k]=Math.max(0,w.rest[k]-dt);w.busy[k]=w.want[k]>0?w.busy[k]+dt:0
      if(w.busy[k]>18&&!w.rest[k]){w.rest[k]=9;w.busy[k]=0}
    }
    for(let i=0;i<fleet.length;i++){
      const car=fleet[i],next=fleet[(i+1)%fleet.length]
      car.pace=Infinity;car.passes=false
      if(car.type==='bus')serve(car,fleet,i,dt)
      // Round a bus that has pulled over, a little to the right, and so does
      // everybody who follows. The bus itself has nobody in front of it then.
      // Another bus is too wide for that and waits behind it, even if a few
      // cars are still between them.
      let leader=next
      if(car.type==='bus'){
        if(!car.halt)for(let k=1;k<6;k++){const bus=fleet[(i+k)%fleet.length];if(aside(bus)){if(ahead(car,bus.at)<80)leader=bus;break}}
      }else{
        if(next!==car&&aside(next)&&!yields(car,next))leader=fleet[(i+2)%fleet.length]
        for(let k=1;k<4;k++){const bus=fleet[(i+k)%fleet.length];if(aside(bus)&&ahead(car,bus.at)<27&&!yields(car,bus))car.passes=true}
        const prior=fleet[(i-1+fleet.length)%fleet.length]
        if(prior.halt&&ahead(prior,car.at)<9.5)car.passes=true
      }
      const gap=o=>ahead(car,o.at)-(o.l+car.l)*.5-2
      car.clearance=aside(car)?Infinity:leader===next||car.type!=='bus'?gap(leader):Math.min(gap(next),gap(leader))
      giveWay(car,leader)
      car.occluded=false
      car.d2=(car.p.x-g.pos.x)**2+(car.p.z-g.pos.z)**2
      if(car.d2<(range+25)**2)checkRoad(car,g)
      const target=Math.min(turnLimit(car),car.pace,car.passes?6.5:Infinity,Math.sqrt(8*Math.max(0,car.clearance)))
      car.brake=target<car.speed-.33||target<.3
      car.speed=Math.max(0,Math.min(car.speed+2.4*dt,Math.max(car.speed-6.8*dt,target)))
      if(dt>0&&car.clearance<car.speed*dt)car.speed=Math.max(0,car.clearance/dt)
    }
    road.cars.length=0
    for(const car of fleet){
      car.at=(car.at+dt*car.speed)%loop
      steer(car,dt)
      car.p=pose(car.at,car.off,car.slant)
      if(car.d2<150*150)road.cars.push(car)
      if(car.occluded||car.d2>range*range)release(car)
      else visible.push(car)
    }
    // Whoever has gone round a bus is ahead of it from now on.
    for(let i=0;i<fleet.length;i++){
      const k=(i+1)%fleet.length,car=fleet[i],next=fleet[k]
      if(next.halt&&!car.halt&&ahead(car,next.at)>loop/2){fleet[i]=next;fleet[k]=car}
    }
    visible.sort((a,b)=>a.d2-b.d2)
    // Release the furthest entries first if two neighbouring roads are
    // both visible or a queue has built up at a crossing.
    const used={bus:0,cng:0,sedan:0}
    for(const car of visible)if(++used[car.type]>cap[car.type])release(car)
    for(const car of visible){
      const obj=car.model??=obtain(car)
      if(!obj)continue
      const p=car.p,front=pose(car.at+2.4)
      obj.visible=true
      obj.position.set(p.x,p.y+.038,p.z)
      obj.rotation.set(Math.atan2(front.y-p.y,2.4),p.yaw,0,'YXZ')
      if(car.type==='bus'){
        if(obj.userData.busService!==boards[+p.back])obj.userData.setBusService(boards[+p.back])
        obj.userData.frontDoor.visible=!!car.halt?.open
      }
      obj.userData.animate(car.speed,g.time,car.brake)
    }
  }
}
