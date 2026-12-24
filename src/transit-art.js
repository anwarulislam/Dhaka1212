import * as T from 'three'
import {Batch} from './streetlife-geometry.js'
import {createWalker} from './streetlife-people.js'
import {alongTrack} from './metro-corridor.js'

const jade=0x16805e,silver=0xbac3be,black=0x222c30,bone=0xe7e7dc,red=0xbb3d2e,lemon=0xffc442
const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
function board(parent,x,y,z,w,h,text,yaw=0){
  const canvas=document.createElement('canvas')
  canvas.width=768;canvas.height=180
  const ctx=canvas.getContext('2d')
  const map=new T.CanvasTexture(canvas)
  map.anisotropy=4;map.colorSpace=T.SRGBColorSpace
  const obj=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false}))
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
export function stationEntrance(scene,station){
  const {name,bn,gateYaw,gate}=station
  const g=new T.Group(),b=new Batch()
  g.position.set(gate.x,.13,gate.z);g.rotation.y=gateYaw
  for(const s of [-1,1]){
    b.box(s*1.75,1.66,0,.13,3.32,.15,silver)
    b.box(s*1.75,.32,0,.21,.64,.21,black)
    b.box(s*1.75,2.15,0,.17,.34,.17,jade)
    b.box(s*1.3,1.03,0,.36,2.06,.61,black)
    b.box(s*1.3,1.42,.312,.28,.46,.025,0x4d9cb1)
    b.box(s*1.3,1.1,.316,.18,.06,.03,lemon)
    b.box(s*1.3,.66,.313,.21,.055,.027,silver)
  }
  b.box(0,3.16,0,3.97,.98,.27,jade)
  b.box(0,3.66,0,4.32,.17,1.58,silver)
  b.box(0,3.77,0,4.3,.11,1.52,jade)
  b.box(0,3.55,.53,3.6,.05,.12,bone)
  g.add(b.mesh(material))
  board(g,0,3.16,.14,3.9,.95,bn+'|MRT 6   •   '+name)
  const platform=new T.Group()
  platform.position.set(station.x,0,station.z);platform.rotation.y=station.yaw
  // Keep platform lettering legible to riders travelling either way.
  const fixtures=new Batch()
  for(const s of [1,-1]){
    board(platform,8.07*s,11.28,0,5.5,1.22,bn+'|'+name,-s*Math.PI*.5)
    fixtures.box(s*4.47,9.88,0,.31,.04,69,lemon)
    for(let i=-4;i<=4;i++){
      fixtures.box(s*8.14,11.47,i*5.87+2.93,.22,3.8,.25,silver)
      fixtures.box(s*8.17,12.51,i*5.87,.27,.12,5.65,bone)
      fixtures.box(s*7.58,10.24,i*5.87,.67,.21,3.43,silver)
      for(const side of [-1,1])fixtures.box(s*7.65,10.04,i*5.87+side*1.4,.5,.4,.22,black)
    }
  }
  platform.add(fixtures.mesh(material,false))
  scene.add(g,platform)
  g.visible=platform.visible=false
  return {group:g,platform}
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
  const prev=new T.Vector3(),aim=new T.Vector3()
  return (ride,g)=>{
    if(!ride){if(inside)inside.g.visible=false;return}
    inside??=cabin(scene)
    const {sign,at,exterior,open,next}=ride
    const p=alongTrack(at),yaw=p.yaw+(sign<0?Math.PI:0)
    const root=inside.g
    root.position.set(p.x+Math.cos(yaw)*2.08,0,p.z-Math.sin(yaw)*2.08)
    root.rotation.y=yaw
    root.visible=!exterior
    root.updateMatrixWorld()
    g.pos.copy(root.position);g.pos.y=10.44;g.camYaw=g.yaw=yaw+Math.PI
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
function seated(actor,type,i){
  actor.userData.idle(1)
  const bones=actor.children[0].skeleton.bones
  for(const bone of bones){
    const name=bone.name,s=name.startsWith('left')?-1:1
    if(name.endsWith('Thigh'))bone.rotation.set(type==='bike'?1.19:1.49,0,s*(type==='bike'?.53:.09))
    if(name.endsWith('Shin'))bone.rotation.set(-1.44,0,0)
    if(name.endsWith('UpperArm'))bone.rotation.set(.43,0,s*.1)
    if(name.endsWith('Forearm'))bone.rotation.set(.63,0,0)
  }
  actor.scale.setScalar(type==='bus'?.96:.935)
  if(type==='bus')actor.position.set(i%2?.72:-.72,.8,-2.54+Math.floor(i/2)*1.12)
  if(type==='bike')actor.position.set(0,.045,.68)
  if(type==='cng')actor.position.set(0,-.14,.575)
  if(type==='rickshaw')actor.position.set(0,.03,.66)
  actor.rotation.set(0,0,0)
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
        const ox=bus?-3.84:0
        const a=job.vehicle.pos.x-Math.cos(yaw)*side+Math.sin(yaw)*ox
        const b=job.vehicle.pos.z+Math.sin(yaw)*side+Math.cos(yaw)*ox
        p.position.set(x+(a-x)*u,.14*(1-u),z+(b-z)*u)
        p.rotation.y=Math.atan2(x-a,z-b)
        p.userData.walk(g.time*7+row*1.66,status==='board'?.55:.035)
      }
    }
  }
  return {clear,update}
}
