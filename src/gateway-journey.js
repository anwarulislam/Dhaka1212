import * as T from 'three'
import {compileSite} from './landmark-kit.js'
import {coach,furnishCoach} from './intercity.js'
import {engine} from './airport-rail-train.js'
import {createVehicle} from './vehicles.js'
import {sample,drives,shuttleAt} from './gateway-paths.js'
import {interchange,planRide,stopTarget,travelCards} from './gateway-network.js'

// Recycle a small strip of track around the train. Its absolute positions
// follow the rail curve, so sleepers stay still even when changing camera.
function rails(parent){
  const count=66,box=new T.BoxGeometry(),material=new T.MeshStandardMaterial({roughness:.94})
  const mesh=new T.InstancedMesh(box,material,count*11)
  mesh.frustumCulled=false;mesh.receiveShadow=true
  parent.add(mesh)
  const helper=new T.Object3D(),color=new T.Color()
  let centre
  return (line,at)=>{
    const key=Math.floor(at/6)
    if(centre===key)return
    centre=key
    let index=0
    for(let i=key-count/2;i<key+count/2;i++){
      const d=i*6
      if(d<50||d>line.at(-1).at-48)continue
      const p=sample(line,d),c=Math.cos(p.yaw),s=Math.sin(p.yaw)
      const bar=(x,y,z,w,h,l,tint)=>{
        helper.position.set(p.x+c*x+s*z,y,p.z-s*x+c*z)
        helper.rotation.y=p.yaw;helper.scale.set(w,h,l);helper.updateMatrix()
        mesh.setMatrixAt(index,helper.matrix);mesh.setColorAt(index++,color.setHex(tint))
      }
      bar(0,.014,0,3.75,.078,6.1,0x5d5b52)
      for(let j=0;j<8;j++)bar(0,.087,(j-3.5)*.75,2.65,.085,.215,j%2?0x655445:0x554232)
      for(const side of [-1,1])bar(side*.822,.153,0,.11,.099,6.09,0xa4acad)
    }
    mesh.count=index;mesh.instanceMatrix.needsUpdate=true
    if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
  }
}
function localTrain(scene){
  const root=new T.Group(),people=[]
  scene.add(root);root.name='Dhaka local'
  const carriage=compileSite({x:0,z:0,build:b=>coach(b,true)}).node
  const cars=[carriage,carriage.clone(),carriage.clone()]
  const loco=compileSite({x:0,z:0,build:b=>b.with(0,0,0,Math.PI/2,()=>engine(b,0,0))}).node
  root.add(...cars,loco)
  furnishCoach(carriage,people)
  const track=rails(root)
  function update(ride,time){
    const {line,at,sign}=ride
    track(line,at)
    for(const [i,car] of [...cars,loco].entries()){
      const d=at+[0,-14.39,14.39,26.65][i]*sign
      const p=sample(line,d)
      const extra=d-Math.max(0,Math.min(d,line.at(-1).at))
      p.x-=Math.sin(p.yaw)*extra;p.z-=Math.cos(p.yaw)*extra
      car.position.set(p.x,i===3?0:1.07,p.z)
      car.rotation.y=p.yaw+(sign<0?Math.PI:0)
    }
    for(const [i,p] of people.entries())p.children[0].skeleton.getBoneByName('head').rotation.y=.16*Math.cos(time*.94+i*3)
  }
  return {root,update}
}
const trainCams=[
  [0,2.58,4.54,0,2.44,-4.6],[-1.21,2.31,1.13,-6,2.32,.43],
  [-9.4,4.97,12.4,0,2,-4],[-9.8,3.14,-39,0,1.8,-22.7]
]
const busCams=[
  [-5.96,4.24,10.61,0,1.82,-1.8],[0,2.26,2.6,0,2.17,-6],
  [-.86,2.05,.17,-5,1.57,-2.12],[4.4,3.27,-11.7,0,1.81,-1.49]
]
export function advanceRide(ride,dt){
  if(ride.wait>0){ride.wait-=dt;return}
  const next=ride.via?.[0],goal=next?.at??ride.end
  const distance=Math.abs(goal-ride.at)
  const accel=ride.train?4:2.8
  const v=Math.min(ride.train?37:ride.shuttle?12:15,ride.speed+accel*dt,Math.sqrt(2*accel*distance))
  ride.speed=v;ride.at+=ride.sign*Math.min(distance,v*dt)
  if(distance>v*dt+.025)return
  ride.speed=0;ride.at=goal
  if(!next)return 'end'
  ride.wait=3.2;ride.via.shift()
  return next
}
export function createJourney(g,scene,cam){
  let rail,bus,ride
  function start(plan){
    if(!plan)return g.alert('Choose a different stop or a reachable map pin')
    if(g.cash<plan.fare)return g.alert('You need ৳'+plan.fare+' for a ticket')
    if(plan.train){
      rail??=localTrain(scene)
      rail.root.visible=true
    }else{
      if(!bus){
        bus=createVehicle('bus',0x00786c,true)
        bus.name='City shuttle'
        scene.add(bus)
      }
      bus.visible=true
      bus.userData.setBusService({
        id:plan.shuttle?'shuttle':'feeder',name:plan.shuttle?'Airport Shuttle':'City Link',
        bn:plan.shuttle?'বিমানবন্দর শাটল':'নগর সংযোগ',from:plan.from,to:plan.to,toBn:plan.bn,
        via:plan.shuttle?'T1 • T2 • T3':'Dhaka',viaBn:plan.shuttle?'বিমানবন্দর • রেলস্টেশন':'ঢাকা'
      })
      bus.userData.setBusDoors(true)
      g.playLine?.('conductor',0)
    }
    g.toFoot();g.clearKeys()
    g.cash-=plan.fare;g.saveWallet()
    g.waypoint=g.target=null;g.pathTime=g.speed=0
    const sign=Math.sign(plan.end-plan.start)
    ride={...plan,sign,at:plan.start,speed:0,wait:1.65,mode:0,minute:g.clock.minute}
    g.banner(plan.train?'ঢাকা লোকাল':plan.shuttle?'বিমানবন্দর শাটল':'নগর সংযোগ',
      plan.from+' → '+plan.to+'   ·   '+(plan.fare?'৳'+plan.fare:'Free')+'   ·   C view',1.8)
    update(0)
  }
  function reset(){
    if(bus)bus.visible=false
    if(rail)rail.root.visible=false
    ride=null
  }
  function arrive(early=false){
    if(!ride)return
    const via=early&&ride.via?.[0]
    const {minute}=ride
    const to=via?via.name:ride.to
    const arrival=via?{...stopTarget(g,via.id),spot:via.platform,turn:Math.PI}:ride.arrival
    const minutes=via?ride.minutes-8*ride.via.length:ride.minutes
    reset()
    const elapsed=(g.clock.minute-minute+1440)%1440
    if(elapsed<minutes)g.calendar.skip(g.time,(minute+minutes)/60)
    g.fastTravel(arrival)
    g.immunity=2
    g.saveWallet()
    g.banner(to,'পৌঁছে গেছেন  ·  G for onward travel')
  }
  function select(key){
    if(g.landmarks.remote||g.alap?.busy||g.traffic.patrol?.detained||g.friend?.riding||g.seat)
      return g.alert('Return to free roam to board')
    if(key.startsWith('visit-')){
      const id=key.slice(6)
      if(['airport-rail','terminal-3'].includes(id))g.fastTravel(stopTarget(g,id))
      return
    }
    if(key==='drive'){
      if(!Object.hasOwn(shuttleAt,interchange(g)))return
      const p=sample(drives[0],shuttleAt['terminal-3']-313)
      if(!g.collectRide('sedan',0x335260,p))return
      g.pos.set(p.x,p.y,p.z);g.body.pos.copy(g.pos)
      g.yaw=g.camYaw=g.body.rig.rotation.y=g.body.yaw=p.yaw
      g.banner('Terminal 3  •  Flyover','Follow the rising road  ·  F to get out at departures')
      return
    }
    start(planRide(g,key))
  }
  function update(dt){
    if(!ride)return
    const stop=advanceRide(ride,dt)
    if(stop==='end')return arrive()
    if(stop)g.banner(stop.bn,stop.name+'  ·  Continuing to '+ride.to,2.7)
    const p=sample(ride.line,ride.at)
    const yaw=p.yaw+(ride.sign<0?Math.PI:0),s=Math.sin(yaw),c=Math.cos(yaw)
    g.yaw=g.camYaw=yaw
    if(ride.train)rail.update(ride,g.time)
    else{
      const lane=ride.shuttle?2.3:1.52
      p.x-=lane*c;p.z+=lane*s
      bus.position.set(p.x,p.y+.034,p.z)
      const front=sample(ride.line,ride.at+ride.sign*3)
      bus.rotation.set(Math.atan((front.y-p.y)/3),yaw,0,'YXZ')
      bus.userData.setBusDoors(ride.wait>.7)
      bus.userData.animate(ride.speed,g.time,ride.wait>0,0,0)
    }
    g.pos.set(p.x,p.y,p.z)
    const [x,y,z,tx,ty,tz]=(ride.train?trainCams:busCams)[ride.mode]
    cam.position.set(p.x+x*c+z*s,p.y+y+.012*Math.sin(ride.at*.74),p.z-x*s+z*c)
    cam.lookAt(p.x+tx*c+tz*s,p.y+ty,p.z-tx*s+tz*c)
    cam.updateMatrixWorld()
  }
  return {options:()=>travelCards(g),select,reset,arrive,
    next(){if(ride?.via?.length)arrive(true)},
    update,view(){if(ride)ride.mode=(ride.mode+1)%4},
    get current(){return ride},
    get label(){return ride?.train?'Dhaka Local':ride?.shuttle?'Airport Shuttle':'City Link'},
    get hint(){
      const next=ride.via?.[0]
      return (next?'Q  ·  Exit at '+next.name+'   /   ':'')+ride.to+'   ·   '+(Math.abs(ride.end-ride.at)/1000).toFixed(1)+' km   ·   C view   ·   E arrive'
    }}
}
