import * as T from 'three'
import {createVehicle} from './vehicles.js'
import {drives,sample} from './gateway-paths.js'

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

// Semicircular returns inside the paved ends avoid spawning or reversing
// in the player's view. Pitch follows the longitudinal slope of the flyover.
function pose(distance){
  const leg=distance%loop,back=leg>=half,u=leg%half
  const along=Math.min(length,u)
  const p=sample(line,margin+(back?length-along:along))
  const yaw=p.yaw+(back?Math.PI:0)-Math.max(0,u-length)/lane
  return {x:p.x-lane*Math.cos(yaw),y:p.y,z:p.z+lane*Math.sin(yaw),yaw,back}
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
    fleet.push({type,at,w,l,p:pose(at),speed:8,cruise:12.7+Math.sin(i*35)*1.2,model:null})
  }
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
    group.add(model)
    return model
  }
  const visible=[]
  let last=null
  return (g,near)=>{
    if(!near){
      group.visible=false
      last=null
      return
    }
    if(!group.parent)scene.add(group)
    group.visible=true
    const dt=last==null?0:Math.max(0,Math.min(.1,g.time-last))
    last=g.time
    visible.length=0
    const range=g.settings?.quality==='Performance'?92:130
    for(let i=0;i<fleet.length;i++){
      const car=fleet[i],leader=fleet[(i+1)%fleet.length]
      car.clearance=(leader.at-car.at+loop)%loop-(leader.l+car.l)*.5-2
      car.occluded=false
      car.d2=(car.p.x-g.pos.x)**2+(car.p.z-g.pos.z)**2
      if(car.d2<(range+25)**2)checkRoad(car,g)
      const target=Math.min(turnLimit(car),Math.sqrt(8*Math.max(0,car.clearance)))
      car.brake=target<car.speed-.33||target<.3
      car.speed=Math.max(0,Math.min(car.speed+2.4*dt,Math.max(car.speed-6.8*dt,target)))
      if(dt>0&&car.clearance<car.speed*dt)car.speed=Math.max(0,car.clearance/dt)
    }
    for(const car of fleet){
      car.at=(car.at+dt*car.speed)%loop
      car.p=pose(car.at)
      if(car.occluded||car.d2>range*range)release(car)
      else visible.push(car)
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
      if(car.type==='bus'&&obj.userData.busService!==boards[+p.back])obj.userData.setBusService(boards[+p.back])
      obj.userData.animate(car.speed,g.time,car.brake)
    }
  }
}
