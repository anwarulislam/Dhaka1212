import * as T from 'three'
import {createVehicle} from './vehicles.js'
import {lampSpill} from './vehicle-lights.js'
import {decalTexture} from './world.js'
import {closestPier} from './metro-corridor.js'
import {clamp,delta,lerp} from './routes.js'

const cars={
  bike:{w:.8,l:2.1,top:31,power:8,brake:14,grip:9.5,anchor:[-.15,.88,.64]},
  cng:{w:1.37,l:2.68,top:17,power:5,brake:10,grip:5.2,anchor:[-.56,1.56,1.26]},
  sedan:{w:1.84,l:4.55,top:30,power:7,brake:13,grip:8.4,anchor:[-.4,.925,2.22]}
}
const liveries=[
  {number:'৭',paint:0xf8a812,kit:2,weave:'#db1c32'},
  {number:'৩',paint:0xfc7412,kit:0,weave:'#007d70'},
  {number:'৯',paint:0xe9be33,kit:2,weave:'#5556b2'}
]

// Resample uneven road segments, easing the heading through each junction.
// The turn limit is lateral acceleration divided by local curvature (v²).
function plan(course,car,seconds){
  const {points,length,start}=course
  const n=Math.max(2,Math.ceil(length/2)),step=length/n
  function at(s){
    let i=0,j=points.length-1
    while(i+1<j){
      const mid=(i+j)>>1
      if(points[mid].s<=s)i=mid
      else j=mid
    }
    const a=points[i],b=points[j],f=clamp((s-a.s)/(b.s-a.s||1),0,1)
    return {x:lerp(a.x,b.x,f),z:lerp(a.z,b.z,f),width:Math.min(a.width,b.width)}
  }
  const path=[]
  for(let i=0;i<=n;i++){
    const s=i*step,c=at(s),r=Math.min(c.width*.43,5,s,length-s)
    const a=at(s-r),b=at(s+r),direction=Math.atan2(b.x-a.x,b.z-a.z)
    const heading=!i?Math.atan2(start.dx,start.dz):i===n?path[i-1].heading:direction
    path.push({x:(a.x+2*c.x+b.x)/4,z:(a.z+2*c.z+b.z)/4,heading,s,
      limit:Math.max(0,(c.width-car.w)*.5-.25),lane:Math.min(2.2,c.width*.19)})
  }
  for(let i=1;i<n;i++){
    const bend=delta(path[i-1].heading,path[i+1].heading)
    path[i].corner=Math.sqrt(car.grip*2*step/Math.max(.001,Math.abs(bend)))
    // Reserve some lateral room on very sharp turns.
    path[i].limit*=1-Math.min(.55,Math.abs(bend)*.52)
  }
  // Plan braking backwards from every bend, then integrate forwards from
  // rest. Vary cruise speed to meet the requested time on an empty road.
  function run(cruise){
    path[n].v=cruise
    for(let i=n-1;i>0;i--)path[i].v=Math.min(cruise,path[i].corner,Math.sqrt(path[i+1].v**2+2*car.brake*step))
    path[0].v=path[0].time=0
    for(let i=1;i<=n;i++){
      const a=path[i-1],b=path[i]
      b.v=Math.min(b.v,Math.sqrt(a.v*a.v+2*car.power*step))
      b.time=a.time+2*step/(a.v+b.v)
    }
    return path[n].time
  }
  let low=0,high=car.top
  for(let i=0;i<18;i++){
    const mid=(low+high)/2
    if(run(mid)>seconds)low=mid
    else high=mid
  }
  run(high)
  return path
}

// Pick a gap ahead of the front axle. The field is non-contact so a blocked
// junction costs time without an accidental collision with a race opponent.
function gap(g,p,car,lane,speed){
  const {dx,dz,limit}=p,reach=clamp(speed*1.6,14,36)
  let target=clamp(p.preferred,-limit,limit),pace=1
  const options=[target,-limit*.87,0,limit*.87,lane].map(x=>({x,cost:Math.abs(x-target)*.32+Math.abs(x-lane)*.16}))
  function avoid(c,player=false){
    if(!c.pos||c.active===false||c.rig?.visible===false)return
    const x=c.pos.x-p.x,z=c.pos.z-p.z,along=x*dx+z*dz,side=-x*dz+z*dx
    if(along>reach+5||along< -5||Math.abs(side)>limit+6)return
    const dot=-Math.sin(c.yaw||0)*dx-Math.cos(c.yaw||0)*dz
    const sine=Math.sqrt(Math.max(0,1-dot*dot)),width=c.w||1.6,len=c.l||4
    const room=.5*(car.w+Math.abs(dot)*width+sine*len)+.36
    const ahead=along-.5*(car.l+Math.abs(dot)*len+sine*width)
    const closing=speed-dot*(c.speed||0)
    if(ahead>reach||along<0&&ahead<-car.l-len||closing< -1&&ahead>2)return
    const pressure=clamp(1-ahead/reach,.04,1)
    for(const o of options)o.cost+=12*pressure*clamp((room-Math.abs(side-o.x))*2,0,1)
    if(along>0&&Math.abs(side-lane)<room-.12&&closing>1){
      const urgency=clamp((Math.min(15,3+closing*.82)-ahead)/11,0,1)
      pace=Math.min(pace,1-(player?.32:.55)*urgency)
    }
  }
  for(const list of [g.traffic?.drivers,g.traffic?.parked,g.traffic?.cops]){
    if(list)for(const c of list)if(c!==g.body)avoid(c)
  }
  if(g.pos)avoid({pos:g.pos,w:g.body?.w,l:g.body?.l,yaw:g.yaw,speed:g.speed},true)
  const pier=closestPier(p.x+dx*5,p.z+dz*5,10)
  if(pier)avoid({pos:pier,w:2.35,l:2.35,yaw:Math.atan2(-dx,-dz)})
  target=options.reduce((a,b)=>a.cost<=b.cost?a:b).x
  return {target:clamp(target,-limit,limit),pace}
}

export function createRallyRival(scene){
  const pos=new T.Vector3()
  let path,car,visual,index,metres,speed,phase,lane,rate,yaw,last,finishTime,stopping
  function reset(){
    visual?.dispose()
    path=visual=finishTime=null
    index=metres=speed=phase=last=0
    pos.set(0,0,0)
  }
  function start(course,type,seconds){
    reset()
    car=cars[type]
    path=plan(course,car,seconds)
    const a=path[0]
    yaw=a.heading-Math.PI
    lane=Math.min(a.limit,a.lane)
    rate=1
    pos.set(a.x-Math.cos(a.heading)*lane,0,a.z+Math.sin(a.heading)*lane)
    if(scene){
      visual=rivalModel(scene,type,car,liveries[course.index]||liveries[0])
      visual.move(pos,yaw,0,0,0,true,0)
    }
  }
  function update(dt,g,elapsed){
    if(!path)return
    dt=Math.min(dt,elapsed-last)
    if(dt<=0)return
    if(finishTime!=null){
      // Roll past the arch and brake on the straight beyond it. Do not
      // bill the extra distance or time to the scored run.
      const h=path.at(-1).heading,t=Math.min(dt,speed/stopping)
      const travel=speed*t-.5*stopping*t*t
      speed=Math.max(0,speed-dt*stopping)
      pos.x+=Math.sin(h)*travel
      pos.z+=Math.cos(h)*travel
      yaw+=delta(yaw,h-Math.PI)*Math.min(1,t*6)
      last=elapsed
      visual?.move(pos,yaw,dt,speed,0,true,elapsed,g)
      return
    }
    const end=path.at(-1),before=phase,old=speed
    const a=path[index],b=path[index+1]
    const f=(metres-a.s)/(b.s-a.s)
    const heading=a.heading+delta(a.heading,b.heading)*f
    // Leave the grid on the right, then tuck back into the left lane.
    const p={x:lerp(a.x,b.x,f),z:lerp(a.z,b.z,f),dx:Math.sin(heading),dz:Math.cos(heading),
      limit:lerp(a.limit,b.limit,f),preferred:a.lane*(1-2*T.MathUtils.smoothstep(metres,14,48))}
    const {target,pace}=gap(g,p,car,lane,speed)
    // Recover small delays more urgently near the finish. This only uses
    // time lost on the road, never the player's progress or position.
    const catchUp=clamp((last-phase)/Math.max(3,end.time-phase)*1.7,0,.15)
    const goal=(1+catchUp)*pace*(g.rain?.91:1)
    rate+=clamp(goal-rate,-dt*.96,dt*.53)
    rate=Math.min(rate,car.top/Math.max(1,a.v,b.v))
    phase=Math.min(end.time,phase+rate*dt)
    while(index<path.length-2&&path[index+1].time<=phase)index++
    const u=path[index],v=path[index+1],t=phase-u.time
    const velocity=lerp(u.v,v.v,t/(v.time-u.time))
    metres=Math.min(end.s,u.s+(u.v+velocity)*.5*t)
    speed=velocity*rate
    const frac=(metres-u.s)/(v.s-u.s)
    const angle=u.heading+delta(u.heading,v.heading)*frac
    const bound=lerp(u.limit,v.limit,frac),lateral=Math.min(2.85,speed*.21)*dt
    const previous=lane
    lane=clamp(lane+clamp((target-lane)*(1-Math.exp(-dt*4)),-lateral,lateral),-bound,bound)
    const slide=Math.atan2(previous-lane,Math.max(1,speed)*dt)
    const turn=delta(yaw,angle-Math.PI+clamp(slide,-.28,.28))
    yaw+=turn*(1-Math.exp(-dt*13))
    pos.set(lerp(u.x,v.x,frac)-Math.cos(angle)*lane,0,lerp(u.z,v.z,frac)+Math.sin(angle)*lane)
    if(phase>=end.time){
      metres=end.s
      finishTime=elapsed-dt+(end.time-before)/rate
      stopping=Math.max(.82*car.brake,speed**2/32)
    }
    last=elapsed
    visual?.move(pos,yaw,dt,speed,clamp(turn*4,-1,1),old-speed>dt*1.8||!speed,elapsed,g)
  }
  reset()
  return {start,update,reset,pos,get metres(){return metres},get speed(){return speed},
    get finished(){return finishTime!=null},get finishTime(){return finishTime},get targetTime(){return path?.at(-1).time}}
}

// A checked gamchha tied to the pillion rail or boot. Its loose end hangs
// down at rest. As air speed rises a wave travels away from the knot.
function gamchha(anchor,weave){
  const canvas=document.createElement('canvas')
  canvas.width=128;canvas.height=384
  const c=canvas.getContext('2d')
  c.fillStyle=weave;c.fillRect(0,0,128,384)
  for(let i=0;i<384;i+=32){
    c.fillStyle='#61092188'
    c.fillRect(0,i,128,12);c.fillRect(i,0,12,384)
    c.fillStyle='#fff1b8bb'
    c.fillRect(0,i+17,128,3);c.fillRect(i+17,0,3,384)
  }
  for(let i=0;i<4;i++){
    c.fillStyle=i%2?'#055645':'#ffcb45'
    c.fillRect(0,329+10*i,128,9)
    c.fillRect(i%2?118:3,0,6,384)
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  const geo=new T.PlaneGeometry(1,1,6,15)
  const cloth=new T.Mesh(geo,new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.94}))
  cloth.position.set(...anchor)
  cloth.name='Goli Cup · gamchha'
  const p=geo.attributes.position
  function wave(time,speed){
    const air=T.MathUtils.smoothstep(speed,0,17)
    const wind=.14+.83*air
    for(let i=0;i<=15;i++){
      const t=i/15,phase=t*8-time*(4+12*air)
      const x=-.12*t+.047*t*Math.sin(phase)
      const y=-t*.57*Math.sqrt(1-wind**2)
      const z=t*.57*wind+.025*t
      for(let j=0;j<=6;j++){
        const u=j/6-.5,edge=u*(.054+.16*Math.min(1,4*t))
        const ripple=t*(.021+.044*air)*Math.sin(phase+u*1.3)+.012*Math.cos(12*u+t*3)
        p.setXYZ(i*7+j,x+edge,y+wind*ripple+edge*.34,z+(1-wind)*ripple)
      }
    }
    p.needsUpdate=true;geo.computeVertexNormals()
  }
  wave(0,0)
  return {cloth,wave}
}

function marker(number){
  const c=document.createElement('canvas')
  c.width=c.height=128
  const ctx=c.getContext('2d')
  ctx.lineJoin='round'
  ctx.beginPath();ctx.moveTo(12,68);ctx.lineTo(64,100);ctx.lineTo(116,68)
  for(const [width,ink] of [[32,'#10242c'],[22,'#51f4d4']]){
    ctx.lineWidth=width;ctx.strokeStyle=ink;ctx.stroke()
  }
  ctx.fillStyle='#10242c';ctx.strokeStyle='#51f4d4';ctx.lineWidth=5
  ctx.beginPath();ctx.arc(64,40,32,0,Math.PI*2);ctx.fill();ctx.stroke()
  ctx.fillStyle='#fff7de';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font='800 54px "Noto Sans Bengali",sans-serif';ctx.fillText(number,64,43)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  const icon=new T.Sprite(new T.SpriteMaterial({map,toneMapped:false,fog:false,depthWrite:false}))
  icon.name='Goli Cup · '+number
  return icon
}

function rivalModel(scene,type,car,{number,paint,kit,weave}){
  const rig=new T.Group()
  rig.name='Goli Cup · rival'
  const body=createVehicle(type,paint,true)
  if(type!=='cng')body.userData.setPersona(kit)
  const spill=lampSpill(scene,body,type,car.w,car.l)
  const shade=new T.Mesh(new T.PlaneGeometry(car.w*1.7,car.l*1.4),
    new T.MeshBasicMaterial({map:decalTexture('#0a0605',.56),transparent:true,depthWrite:false,opacity:.93}))
  shade.rotation.x=-Math.PI/2;shade.position.y=.024
  const {cloth,wave}=gamchha(car.anchor,weave),icon=marker(number)
  body.children[0].add(cloth)
  rig.add(body,shade,icon);scene.add(rig)
  function move(pos,yaw,dt,speed,steer,brake,time,g){
    const d=g?.pos?Math.hypot(g.pos.x-pos.x,g.pos.z-pos.z):0
    rig.visible=d<145
    rig.position.copy(pos);rig.rotation.y=yaw
    if(!rig.visible)return
    body.rotation.z=lerp(body.rotation.z,type==='bike'?steer*Math.min(.4,speed*.033):-.026*steer,1-Math.exp(-dt*8))
    body.userData.animate(speed,time,brake,-steer,brake?.32:0)
    spill(brake,speed,true)
    cloth.visible=d<44
    if(cloth.visible)wave(time,speed)
    icon.visible=d>4.5&&d<90
    if(icon.visible){
      const scale=clamp(d*.061,.52,2.6)
      icon.position.y=2.04+scale*.6
      icon.scale.setScalar(scale)
      icon.material.opacity=T.MathUtils.smoothstep(d,4.5,7)*(1-T.MathUtils.smoothstep(d,72,90))
    }
  }
  function dispose(){
    scene.remove(rig)
    // The base vehicle, lamp textures, light meshes and sprite geometry
    // share renderer caches across the city. Dispose only local resources.
    body.traverse(m=>{
      m.skeleton?.dispose()
      if(m.isMesh&&m.material?.blending===T.AdditiveBlending)m.material.dispose()
    })
    for(const m of [shade,cloth,icon]){
      if(!m.isSprite)m.geometry.dispose()
      m.material.map.dispose();m.material.dispose()
    }
  }
  return {move,dispose}
}
