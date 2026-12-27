import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {Batch} from './streetlife-geometry.js'
import {createWalker} from './streetlife-people.js'
import {alongTrack,rise} from './metro-corridor.js'
import {pitch} from './metro-plan.js'
import {doorways,tracks} from './metro-models.js'
import {bangla} from './metro-stations.js'

const jade=0x16805e,silver=0xbac3be,black=0x222c30,bone=0xe7e7dc,red=0xbb3d2e,lemon=0xffc442
const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
// `back` is the thickness of a board that reads the same from behind.
function board(parent,x,y,z,w,h,text,yaw=0,back=0){
  const canvas=document.createElement('canvas')
  canvas.width=768;canvas.height=180
  const ctx=canvas.getContext('2d')
  const map=new T.CanvasTexture(canvas)
  map.anisotropy=4;map.colorSpace=T.SRGBColorSpace
  const face=new T.PlaneGeometry(w,h)
  const obj=new T.Mesh(back?mergeGeometries([face,face.clone().rotateY(Math.PI).translate(0,0,-back)]):face,new T.MeshBasicMaterial({map,toneMapped:false}))
  obj.rotation.y=yaw;obj.position.set(x,y,z);parent.add(obj)
  function lines(label){
    const [top,bottom]=label.split('|')
    ctx.fillStyle='#0d443f';ctx.fillRect(0,0,768,180)
    ctx.fillStyle='#e3ad37';ctx.fillRect(0,164,768,16)
    ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.font='bold 64px "Noto Sans Bengali Variable", sans-serif'
    ctx.fillStyle='#f4f7ed';ctx.fillText(top,384,51,718)
    ctx.font='bold 43px "DM Sans Variable", sans-serif'
    ctx.fillStyle='#ffe7ac';ctx.fillText(bottom||'',384,125,724)
    map.needsUpdate=true
  }
  lines(text)
  return {map,lines}
}
function cabin(scene){
  const g=new T.Group(),b=new Batch(),doors=[]
  // Seen from the silver carriage, the windows are actual openings through
  // to the city. The camera looks outward across the aisle to the right.
  b.box(0,9.02,0,2.95,.12,15,0x5e6360)
  b.box(0,11.92,0,2.95,.13,15,bone)
  b.box(1.47,11.67,0,.14,.43,15,bone)
  for(const s of [-1,1]){
    const z=s*2.46
    b.box(1.43,9.64,z,.12,1.15,2.9,bone)
    b.box(1.42,10.79,z+s*1.4,.14,1.48,.23,silver)
    b.box(1.42,10.79,z-s*1.37,.14,1.48,.24,silver)
    for(const y of [10.2,11.42])b.box(1.36,y,z,.14,.078,2.73,black)
    b.box(1.1,9.56,z,.6,.16,2.65,0x348679)
    b.box(1.3,9.86,z,.14,.53,2.65,0x316957)
    b.tube([.82,9.1,s*1.07],[.82,11.9,s*1.07],.032,0xcbc3a2,12)
    b.box(1.26,10.3,s*1.02,.21,2.51,.068,0xb7a969)
    const d=new Batch()
    d.box(1.41,9.45,0,.12,.82,.97,silver)
    d.box(1.41,11.38,0,.12,.33,.97,silver)
    for(const k of [-1,1]){
      d.box(1.41,10.5,k*.455,.12,1.51,.061,silver)
      d.box(1.36,10.5,k*.411,.04,1.48,.034,black)
    }
    for(const y of [9.88,11.19])d.box(1.39,y,0,.1,.038,.86,black)
    d.box(1.32,10.48,-s*.463,.05,2.4,.048,lemon)
    d.box(1.33,9.54,0,.055,.09,.94,jade)
    d.box(1.33,9.63,0,.055,.03,.94,red)
    const door=d.mesh(material,false)
    g.add(door);doors.push({door,s})
  }
  b.tube([.71,11.56,-5],[.71,11.56,5],.033,silver,12)
  for(let j=-5;j<=5;j++){
    if(!j)continue
    const z=j*.72
    b.box(.71,11.43,z,.051,.25,.051,black)
    for(const s of [-1,1])b.tube([.71,11.34,z],[.71,11.19,z+s*.082],.014,bone,6)
    b.tube([.71,11.19,z-.082],[.71,11.19,z+.082],.014,bone,6)
  }
  g.add(b.mesh(material,false))
  const led=board(g,1.25,11.56,0,1.79,.366,'MRT 6|ঢাকা',-Math.PI*.5)
  const glow=new T.PointLight(0xfff1d6,3.5,3.6)
  glow.position.set(.5,11.58,0);g.add(glow)
  scene.add(g);g.visible=false
  return {g,doors,led}
}
export function trainCamera(scene,cam){
  let inside,last=''
  const prev=new T.Vector3(),aim=new T.Vector3(),here={}
  return (ride,g)=>{
    if(!ride){if(inside)inside.g.visible=false;return}
    inside??=cabin(scene)
    // The camera sits at a door of the car the player got into, so that the
    // doors stand where the gates of the platform are.
    const {sign,car=3,exterior,open,next}=ride,at=ride.at+sign*((2.5-car)*pitch+doorways[2])
    const p=alongTrack(at,here),yaw=p.yaw+(sign<0?Math.PI:0)
    const root=inside.g
    root.position.set(p.x+Math.cos(yaw)*tracks,rise(at),p.z-Math.sin(yaw)*tracks)
    root.rotation.y=yaw
    root.visible=!exterior
    root.updateMatrixWorld()
    g.pos.copy(root.position);g.pos.y+=10.44;g.camYaw=g.yaw=yaw+Math.PI
    if(inside.led&&last!==next.name){
      last=next.name
      inside.led.lines(next.bn+'|NEXT  •  '+next.name)
    }
    for(const {door,s} of inside.doors)door.position.z=s*(.482+.96*open)
    const wave=Math.sin(g.time*4.8)*ride.speed*.00053
    if(exterior){
      // High three-quarter tracking shot above platform roofs.
      prev.set(10.2,22.8,-32)
      aim.set(-.6,10.7,13.4)
      cam.fov=58
    }else{
      prev.set(-.63,10.47+wave,.02)
      aim.set(1.45,10.51+wave*.28,.07+Math.sin(g.time*.27)*.15)
      cam.fov=67
    }
    cam.position.copy(root.localToWorld(prev))
    cam.lookAt(root.localToWorld(aim))
    cam.updateProjectionMatrix()
  }
}
function seated(actor,type,i,time=1){
  actor.userData.idle(time)
  const bones=actor.children[0].skeleton.bones
  for(const bone of bones){
    const name=bone.name,s=name.startsWith('left')?-1:1
    if(name.endsWith('Thigh'))bone.rotation.set(type==='bike'?1.19:1.49,0,s*(type==='bike'?.53:.09))
    if(name.endsWith('Shin'))bone.rotation.set(-1.44,0,0)
    if(name.endsWith('UpperArm'))bone.rotation.set(.43,0,s*.1)
    if(name.endsWith('Forearm'))bone.rotation.set(.63,0,0)
  }
  actor.scale.setScalar(type==='bus'?.96:.935)
  if(type==='bus'){
    const [x,z]=[[-.912,-2.872],[.469,-2.872],[-.469,-2.048],[.912,-2.048]][i]
    actor.position.set(x,.65,z)
  }
  if(type==='bike')actor.position.set(0,.045,.68)
  if(type==='cng')actor.position.set(0,-.14,.575)
  if(type==='rickshaw')actor.position.set(0,.03,.66)
  actor.rotation.set(0,0,0)
}
// A passenger who is somebody: breathing, looking about, or fast asleep.
export function seatPassenger(actor,type,time,{asleep=0,look=0,talk=0}={}){
  seated(actor,type,0,time)
  const bone=name=>actor.children[0].skeleton.getBoneByName(name),head=bone('head'),chest=bone('chest')
  const nod=asleep*(.5+.05*Math.sin(time*1.1))
  head.rotation.x+=-nod;head.rotation.z+=asleep*.27
  head.rotation.y+=(1-asleep)*(look+.12*Math.sin(time*.63))
  chest.rotation.x-=asleep*.1;chest.rotation.z+=asleep*.07
  if(talk&&!asleep){head.rotation.x+=.05*Math.sin(time*5.1);bone('rightForearm').rotation.x+=.35*Math.max(0,Math.sin(time*2.3))}
}
// Reuse the same four skinned actors across dispatches and shifts.
export function riders(scene){
  const pool=[]
  function clear(){
    for(const p of pool){
      if(p.parent!==scene)scene.add(p)
      p.visible=false;p.scale.setScalar(1)
    }
  }
  function update(job,g){
    const status=job.state,stop=job.stops[job.index],bus=job.type==='bus'
    const queued=status==='pickup'||status==='offer'||status==='board'
    const party=bus?Math.min(4,job.load+(queued?job.group:0)):1
    const d=Math.hypot(g.pos.x-stop.x,g.pos.z-stop.z)
    for(let i=0;i<Math.max(pool.length,party);i++){
      let p=pool[i]
      if(!p){p=createWalker([6,8,11,5][i]);pool.push(p);scene.add(p)}
      p.visible=i<party
      if(!p.visible)continue
      if(i<job.load){
        if(p.parent!==job.vehicle.obj){
          job.vehicle.obj.add(p)
          seated(p,job.type,i)
        }
        p.visible=job.vehicle.rig.visible
      }else{
        if(p.parent!==scene)scene.add(p)
        if(d>98){p.visible=false;continue}
        const row=i-job.load
        const u=status==='board'?Math.min(1,Math.max(0,(job.boarded-row*.19)*.78)):0
        const x=stop.kerb.x-stop.dx*row*1.16,z=stop.kerb.z-stop.dz*row*1.16
        const yaw=job.vehicle.yaw,side=job.vehicle.w/2+.11
        const ox=bus?-4.012:0
        const a=job.vehicle.pos.x-Math.cos(yaw)*side+Math.sin(yaw)*ox
        const b=job.vehicle.pos.z+Math.sin(yaw)*side+Math.cos(yaw)*ox
        const step=bus?Math.max(0,(u-.68)/.32):0
        p.position.set(x+(a-x)*u+Math.cos(yaw)*step*.72,.14*(1-u)+step*.91,z+(b-z)*u-Math.sin(yaw)*step*.72)
        p.rotation.y=Math.atan2(x-a,z-b)
        p.userData.walk(g.time*7+row*1.66,status==='board'?.55:.035)
      }
    }
  }
  return {clear,update}
}

// The train that a waiting passenger can see into. Six open cars take the
// place of the closed ones, with leaves that slide at the platform side.
const leaves=doorways.length*2*6
function openCar(b){
  const alloy=0xc5cdcb,trim=0x51676a,glass=0x193940,seat=0x287568
  const wall=[[-8.92,-6.82],[-4.87,-2.92],[-.97,.97],[2.92,4.87],[6.82,8.92]]
  b.box(0,9.33,0,2.92,1.06,17.91,trim)
  b.box(0,9.555,0,2.961,.55,17.78,jade)
  b.box(0,9.844,0,2.94,.042,17.9,0xaeaea8)
  b.box(0,11.96,0,2.96,.2,17.94,bone)
  for(const z of [-5.8,0,5.8])b.box(0,12.21,z,1.86,.54,3.14,0x9eaaa8)
  for(const s of [-1,1]){
    const x=s*1.428
    b.box(0,10.53,s*8.93,2.86,2.66,.18,silver)
    b.box(0,10.73,s*8.83,2.83,1.79,.06,bone);b.box(0,10.83,s*8.78,1.1,1.94,.06,glass)
    b.box(x,11.72,0,.12,.37,17.81,alloy)
    b.box(x*1.048,11.71,0,.058,.111,17.81,jade);b.box(x*1.048,11.82,0,.058,.042,17.81,red);b.box(x*1.049,9.63,0,.053,.12,17.76,red)
    b.tube([s*.71,11.61,-8.65],[s*.71,11.61,8.65],.027,trim,6)
    for(const [a,c] of wall){
      const z=(a+c)/2,l=c-a
      b.box(x,10.14,z,.13,.56,l,alloy);b.box(x,10.41,z,.18,.095,l,glass);b.box(x,11.52,z,.18,.12,l,glass)
      for(const e of [a+.09,c-.09])b.box(x,10.96,e,.18,1.12,.18,trim)
      b.box(s*1.068,10.28,z,.622,.139,l-.1,seat);b.box(s*1.326,10.56,z,.134,.497,l-.1,0x406e6e)
      b.tube([s*.721,9.87,a],[s*.721,11.83,a],.026,trim,6)
      for(const h of [-.44,.44]){b.box(s*.71,11.4,z+h,.04,.36,.04,trim);b.box(s*.71,11.2,z+h,.033,.031,.2,bone)}
    }
    // Doors of the far side stay shut.
    if(s<0)for(const z of doorways){
      b.box(x,10.1,z,.1,.52,1.95,alloy);b.box(x,11.53,z,.1,.2,1.95,alloy)
      for(const e of [-.93,-.04,.04,.93])b.box(x,10.9,z+e,.1,1.1,.09,trim)
    }
  }
}
function leaf(b){
  const alloy=0xc5cdcb,trim=0x51676a
  b.box(1.51,10.135,0,.096,.55,.971,alloy);b.box(1.51,11.53,0,.11,.196,.971,alloy)
  b.box(1.57,10.05,0,.036,.101,.965,jade);b.box(1.57,10.14,0,.036,.034,.965,red)
  for(const v of [-1,1])b.box(1.51,10.94,v*.416,.118,1.12,.14,trim)
}
export function waitingService(scene){
  const cars=new T.Group(),platform=new T.Group(),people=[],matrix=new T.Matrix4(),here={}
  const smoke=new T.MeshStandardMaterial({vertexColors:true,roughness:.24,metalness:.36})
  function pool(draw,mat,n){
    const b=new Batch();draw(b)
    const m=new T.InstancedMesh(b.geometry(),mat,n)
    m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    cars.add(m);return m
  }
  const bodies=pool(openCar,smoke,6),panels=pool(leaf,material,leaves)
  // Hanging boards beside the usual door and further along, clear of the way
  // out of the lift, where one would hang right in front of the camera.
  const boards=[[9.2,Math.PI],[-7.6,0]].map(([z,yaw])=>{
    const y=11.62,b=board(platform,5.9,y+1.15,z,3.7,.87,'',yaw,.12)
    const frame=new Batch()
    frame.box(5.9,y+1.15,z+(yaw?.06:-.06),3.84,.98,.08,0x2b3a3d)
    for(const x of [4.6,7.2])frame.box(x,y+2.1,z+(yaw?.06:-.06),.05,1.1,.05,0x4a565a)
    platform.add(frame.mesh(material,false))
    return b
  })
  // Where people wait and sit, seen from the train: x to the platform, z ahead.
  // The lift opens between 4 m behind the middle and 4 m ahead of it.
  const places=[[3,6.4,6.4,1.7],[7,6.5,-6.1,1.35],[10,5.35,9.6,1.6],[5,6.7,-13.4,1.9],[8,.2,-9.1,-1.4],[9,-.35,-5.6,2.9]]
  scene.add(platform,cars);platform.visible=cars.visible=false
  let shown=null,said=''
  return (visit,end,time,few=false)=>{
    platform.visible=cars.visible=!!visit
    if(!visit){shown=null;return}
    const s=visit.service,{station,sign,at,open}=s,lift=rise(station.at)
    if(!people.length)for(const [i,x,z,yaw] of places.slice(0,few?3:6)){
      const a=createWalker(i)
      a.userData.at=[x,z,yaw];people.push(a);platform.add(a)
    }
    if(shown!==s){
      shown=s;said=''
      platform.position.set(station.x,lift,station.z);platform.rotation.y=station.yaw+(sign<0?Math.PI:0)
    }
    // After the last train nobody waits, and none stands down the line.
    const quiet=s.phase==='closed'
    cars.visible=!quiet
    const wait=Math.ceil(s.wait()),line=s.phase==='stand'&&open>0?'ট্রেনে উঠুন|BOARDING':s.phase==='in'&&wait<9?'ট্রেন আসছে|ARRIVING':
      wait<1e3?'পরের ট্রেন '+bangla(wait)+' সেকেন্ড|NEXT TRAIN  '+wait+' s':'আপাতত ট্রেন নেই|NO TRAIN NOW'
    const label=end.bn+'  ·  '+line.split('|')[0]+'|'+end.name.toUpperCase()+'  ·  '+line.split('|')[1]
    if(label!==said){said=label;for(const b of boards)b.lines(label)}
    let n=0
    for(let k=0;k<6;k++){
      const place=at+sign*(2.5-k)*pitch,p=alongTrack(place,here),a=p.yaw+(sign<0?Math.PI:0),c=Math.cos(a),d=Math.sin(a),x=p.x+c*tracks,z=p.z-d*tracks,y=rise(place)
      matrix.makeRotationY(a).setPosition(x,y,z);bodies.setMatrixAt(k,matrix)
      for(const w of doorways)for(const e of [-1,1]){
        const v=w+e*(.487+open*.96)
        matrix.makeRotationY(a).setPosition(x+d*v,y,z+c*v);panels.setMatrixAt(n++,matrix)
      }
    }
    bodies.instanceMatrix.needsUpdate=panels.instanceMatrix.needsUpdate=true
    for(let i=0;i<people.length;i++){
      const a=people[i],[x,z,yaw]=a.userData.at,inside=x<3
      // Those in the train come and go with it.
      a.visible=!quiet&&(!inside||s.phase!=='gap')
      a.position.set(x,9.866,z+(inside?(at-station.at)*sign:0));a.rotation.y=yaw
      a.userData.idle(time+i*1.7)
    }
  }
}
