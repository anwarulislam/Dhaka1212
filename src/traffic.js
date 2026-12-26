import * as T from 'three'
import {lakeCircuits} from './shoreline.js'
import {createVehicle,prepareVehicle} from './vehicles.js'
import {prepareLivery} from './vehicle-bus-art.js'
import {lampSpill} from './vehicle-lights.js'
import {decalTexture} from './world.js'
import {pt,dist,delta,lerp,clamp,route,blocks,obstructed} from './routes.js'

const sizes={bike:[.8,2.1,33],cycle:[.69,1.84,8.25],rickshaw:[1.26,2.72,7],bus:[2.42,9.6,18],cng:[1.37,2.68,17],sedan:[1.84,4.55,32],police:[1.84,4.55,28],ambulance:[1.96,5.28,26],foot:[.45,.45,6]}
export function stats(type){const [w,l,max]=sizes[type];return {w,l,max}}
const shadow=new T.MeshBasicMaterial({map:decalTexture('#080608',.66),transparent:true,opacity:.92,depthWrite:false})
const flare=new T.SpriteMaterial({map:decalTexture('#ff642b',.15),blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:.58})
export function automobile(scene,type,color,hero,x,z,yaw){
  const source=createVehicle(type,color,hero),{w,l,max}=stats(type)
  const obj=hero?source:new T.Group()
  if(!hero)obj.add(source)
  const shade=new T.Mesh(new T.PlaneGeometry(w*1.64,l*1.32),shadow)
  shade.rotation.x=-Math.PI/2;shade.position.y=.024
  const rig=new T.Group()
  rig.add(obj,shade);scene.add(rig)
  rig.position.set(x,0,z);rig.rotation.y=yaw
  if(hero&&type==='bike'){
    const tail=new T.Sprite(flare)
    tail.position.set(0,.822,.945);tail.scale.set(.34,.21,1);obj.add(tail)
  }
  if(hero){
    const spill=lampSpill(scene,obj,type,w,l),animate=obj.userData.animate,show=obj.userData.setRider
    let occupied=true
    obj.userData.setRider=on=>{
      occupied=on;show(on);spill?.(false,0,on)
    }
    obj.userData.animate=(speed,time,braked,steer,load)=>{
      animate(speed,time,braked,steer,load)
      spill?.(braked,speed,occupied)
    }
  } else {
    // Each traffic agent keeps its original collision body and route. Swap
    // only its render group near the player. Hysteresis prevents rapid swaps
    // while vehicles cruise beside the player at nearly the same speed.
    let close=false,near=null,spill,animation,held=0,before=Infinity,boards=null
    const radius=type==='bus'?35:type==='sedan'||type==='police'?23:16
    const paint=type==='cng'?0x067e4d:type==='rickshaw'?0xbd1a40:color
    if(type==='bus'){
      const d=obj.userData
      d.busService=source.userData.busService
      d.busOpening=false
      const paintBoards=()=>{
        boards=null
        source.userData.setBusService(d.busService)
        near?.userData.setBusService(d.busService)
        source.visible=!close
      }
      d.setBusService=(service,far)=>{
        if(d.busService===service)return
        d.busService=service
        // A bus that joins the traffic far down the road shows up once its
        // boards are painted, a few frames later. Everything else about it,
        // from its place on the road to its passengers, starts right away.
        if(far&&!prepareLivery(service)){
          boards={frames:0,paint:paintBoards}
          source.visible=false
        }else paintBoards()
      }
      d.setBusDoors=open=>{
        d.busOpening=!!open
        near?.userData.setBusDoors(open)
      }
      d.setEntryDoor=(side,f)=>near?.userData.setEntryDoor(side,f)
      Object.defineProperty(d,'busDoors',{get:()=>near?.userData.busDoors||0})
    }
    obj.name=source.name+' traffic'
    obj.userData.animate=(speed,time,brake,steer,load)=>{
      animation={speed,time,brake,steer,load}
      if(close){
        near.userData.animate(speed,time,brake,steer,load)
        spill?.(brake,speed,true)
      }else source.userData.animate(speed,time,brake,steer,load)
    }
    obj.userData.detailAt=p=>{
      const r=radius+(close?5:0),d=(rig.position.x-p.x)**2+(rig.position.z-p.z)**2
      const nearing=d<before
      before=d
      if(boards&&(prepareLivery(obj.userData.busService)||d<90**2||++boards.frames>40))boards.paint()
      if(close===(d<r*r)){
        // The first of its kind on the way here: have the detailed model
        // ready by the time it replaces this one.
        if(!near&&nearing&&d<(r+14)**2)prepareVehicle(type)
        held=0
        return
      }
      // One that appears inside the radius keeps the street model for the few
      // frames the rest takes, instead of stopping the game for it. Doors and
      // seats belong to the detailed bus, so within reach it comes at once.
      if(!near&&!prepareVehicle(type,true)&&held++<24&&(type!=='bus'||d>14**2))return
      held=0
      close=!close
      if(!near){
        near=createVehicle(type,paint,true)
        if(type==='bus'){
          near.userData.setBusService(obj.userData.busService)
          near.userData.setBusDoors(obj.userData.busOpening)
          if(obj.userData.busOpening)near.userData.setEntryDoor(-1,1)
        }
        spill=lampSpill(scene,near,type,w,l)
        obj.add(near)
      }
      near.visible=close;source.visible=!close
      if(animation){
        const {speed,time,brake,steer,load}=animation
        obj.userData.animate(speed,time,brake,steer,load)
      }
    }
  }
  return {type,obj,rig,pos:rig.position,yaw,w,l,max,speed:0,braked:0,
    paint:!hero&&type==='cng'?0x067e4d:!hero&&type==='rickshaw'?0xbd1a40:color}
}
function barrier(scene,b){
  const group=new T.Group()
  scene.add(group);group.position.set(b.x,0,b.z)
  if(b.kind==='Flood'){
    const water=new T.Mesh(new T.BoxGeometry(16.2,.12,20),new T.MeshStandardMaterial({color:0x476678,metalness:.33,roughness:.13}))
    group.add(water)
    group.rotation.y=Math.PI/2
  }
  const cv=document.createElement('canvas');cv.width=1024;cv.height=128
  const c=cv.getContext('2d')
  c.fillStyle='#fdca46';c.fillRect(0,0,1024,128)
  c.fillStyle='#20221f'
  for(let i=0;i<24;i++)if(i<6||i>=18){c.save();c.translate(45*i,0);c.rotate(.36);c.fillRect(0,-20,21,200);c.restore()}
  c.font='900 72px "Noto Sans Bengali"';c.textAlign='center';c.fillText(b.kind==='Flood'?'জলাবদ্ধতা':'হরতাল',510,92)
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
  const metal=new T.MeshLambertMaterial({color:0x48443e}),sign=new T.MeshLambertMaterial({map})
  for(const z of [-4,4])for(const x of b.kind==='Flood'?[-10,10]:[0]){
    const board=new T.Mesh(new T.BoxGeometry(.16,.95,7.8),[sign,sign,metal,metal,metal,metal]);board.position.set(x,1,z);group.add(board)
    for(const zz of [-2.6,2.6]){
      const pole=new T.Mesh(new T.BoxGeometry(.2,.7,.22),metal);pole.position.set(x,.35,z+zz);group.add(pole)
    }
  }
  return group
}
// Oriented rectangles via separating axes. Signed offset lets the rider reverse
// away from an impact without getting caught on the stationary car.
export function overlap(a,b){
  const dx=a.pos.x-b.pos.x,dz=a.pos.z-b.pos.z
  if(Math.abs(dx)+Math.abs(dz)>a.l+b.l+1)return false
  const c=Math.abs(Math.cos(a.yaw-b.yaw)),s=Math.abs(Math.sin(a.yaw-b.yaw))
  for(const [p,q] of [[a,b],[b,a]]){
    const x=Math.cos(p.yaw)*dx-Math.sin(p.yaw)*dz
    const z=Math.sin(p.yaw)*dx+Math.cos(p.yaw)*dz
    if(Math.abs(x)*2>p.w+q.w*c+q.l*s||Math.abs(z)*2>p.l+q.l*c+q.w*s)return false
  }
  return true
}
export function createTraffic(scene){
  const signs=blocks.map(b=>barrier(scene,b))
  const drivers=[],parked=[]
  let seed=567
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  function driver(type,x,z,yaw,paint=0xead6b5,extra=false){
    const car=automobile(scene,type,paint,false,x,z,yaw)
    const cruise=car.max*(.25+random()*.16)
    Object.assign(car,{base:pt(x,z),initial:yaw,cruise,extra,id:drivers.length})
    drivers.push(car)
  }
  driver('rickshaw',-5.9,50,0)
  driver('cng',2.3,40,Math.PI)
  driver('bus',5.7,28,Math.PI,0xe47933)
  driver('sedan',-2,24,0,0xd7c3a1)
  const palette=[0xa62319,0x176d85,0xddd8c8,0x343937,0xeee7de,0xe2a42c,0x656662]
  const types=['sedan','bike','cng','rickshaw','cng','bus','sedan','bike']
  for(const axis of [0,1])for(let j=-160;j<=160;j+=80)for(const s of [-1,1])for(let k=0;k<9;k++){
    const offset=(k%2?5.53:2.04)*s
    const long=-145+35*k+random()*13
    if(j===0&&!axis&&long>0&&long<110)continue
    const type=types[Math.floor(random()*types.length)]
    const x=axis?long:j+offset,z=axis?j+offset:long,yaw=axis?s*Math.PI/2:s>0?Math.PI:0
    driver(type,x,z,yaw,palette[Math.floor(random()*palette.length)],k%3===2)
  }
  // Additional vehicles always available to walk up to and enter.
  const spawns=[['sedan',6.66,59,Math.PI,0xb1c8c8],['cng',-6.7,22,0],['sedan',-73.3,-51,Math.PI,0x780b17],['bus',-153.6,94,Math.PI,0x2f8370],['bike',87,-54,Math.PI],['rickshaw',-7,139,0],['sedan',-28,-233,Math.PI/2],['sedan',-7,-113,0,0xffb123],['cng',95,153,-Math.PI/2]]
  const cops=Array.from({length:2},()=>automobile(scene,'police',0,false,0,0,0))
  const circuits=lakeCircuits()
  const lake=Array.from({length:14},(_,i)=>{
    const path=circuits[i%2],dir=i%4<2?1:-1
    const c=automobile(scene,['sedan','bike','cng','sedan','bike'][i%5],palette[(i*3)%palette.length],false,0,0,0)
    const start=path.length*((i>>1)+.4*(i%2))/7
    return Object.assign(c,{path,dir,start,cruise:9+random()*4})
  })
  function updateLake(dt,g){
    for(const c of lake){
      const {path,dir}=c
      const prev=path.sample(c.progress,dir)
      let target=c.cruise
      const co=Math.cos(prev.yaw),si=Math.sin(prev.yaw)
      const yieldTo=(p,l,w)=>{
        const dx=prev.x-p.x,dz=prev.z-p.z,forward=dx*si+dz*co
        if(forward<=0||forward>18||Math.abs(dx*co-dz*si)>(c.w+w)*.5+.25)return
        const gap=forward-(l+c.l)*.5-1.3
        target=Math.min(target,Math.max(0,gap*1.68))
      }
      yieldTo(g.pos,g.body.l,g.body.w)
      for(const a of parked)yieldTo(a.pos,a.l,a.w)
      for(const a of [...lake,...drivers])if(a!==c&&a.rig.visible&&Math.cos(a.yaw-prev.yaw)>.65)yieldTo(a.pos,a.l,a.w)
      c.braked=Math.max(0,c.braked-dt)
      if(c.braked>0)target=0
      c.speed=lerp(c.speed,target,1-Math.exp(-dt*(target<c.speed?8:2)))
      c.progress+=dt*dir*c.speed
      const {x,z,yaw}=path.sample(c.progress,dir)
      c.pos.set(x,0,z);c.yaw=c.rig.rotation.y=yaw
      c.rig.visible=dist(c.pos,g.pos)<145
      if(c.rig.visible)c.obj.userData.animate(c.speed,g.time,target<c.speed-.5)
    }
  }
  function reset(){
    for(const c of lake){c.progress=c.start;c.braked=0;c.speed=c.cruise;c.rig.visible=false}
    for(const car of parked){scene.remove(car.rig);car.rig.children[1].geometry.dispose()}
    parked.length=0
    for(const [type,x,z,yaw,col] of spawns){
      const c=automobile(scene,type,col,true,x,z,yaw)
      c.obj.userData.setRider(false);parked.push(c)
    }
    for(const c of drivers){
      c.pos.set(c.base.x,0,c.base.z);c.yaw=c.initial;c.speed=c.cruise;c.braked=0;c.active=true
    }
    for(const c of cops){c.rig.visible=false;c.active=false;c.timer=0}
  }
  function update(dt,g){
    const {pos,time,closed}=g
    signs.forEach((s,i)=>s.visible=closed.includes(blocks[i]))
    for(const car of parked)car.rig.visible=dist(car.pos,pos)<125
    updateLake(dt,g)
    for(const c of drivers){
      c.active=!c.extra||g.eid
      c.rig.visible=c.active&&dist(c.pos,pos)<118
      if(!c.active)continue
      const sin=Math.round(Math.sin(c.yaw)),cos=Math.round(Math.cos(c.yaw))
      const axis=sin?'x':'z',side=sin?'z':'x',dir=-(sin||cos)
      let v=c.cruise*(g.eid?.73:1)
      const cross=dir*c.pos[axis],ahead=(Math.ceil(cross/80)*80-cross)
      if(ahead>10+c.l*.5&&ahead<14+c.l*.5&&(time+(sin?9:0))%18>8&&!g.blackout)v=0
      const front=c.l*.5+1
      if(obstructed(c.pos.x-sin*front,c.pos.z-cos*front,closed,c.w/2))v=0
      if(c.rig.visible){
        const slowFor=(p,l,w)=>{
          const separation=(p[axis]-c.pos[axis])*dir
          if(separation>0&&separation<20&&Math.abs(c.pos[side]-p[side])<(c.w+w)*.5+.18){
            v=Math.min(v,Math.max(0,1.67*(separation-front-l*.5-.5)))
          }
        }
        for(const other of drivers)if(other.rig.visible&&other!==c&&other.yaw===c.yaw)slowFor(other.pos,other.l,other.w)
        for(const other of lake)if(other.rig.visible&&Math.cos(other.yaw-c.yaw)>.6)slowFor(other.pos,other.l,other.w)
        if(g.type!=='foot')slowFor(pos,g.body.l,g.body.w)
        else slowFor(pos,1,1)
        for(const p of parked)slowFor(p.pos,p.l,p.w)
      }
      c.braked=Math.max(0,c.braked-dt)
      if(c.braked>0)v=0
      c.speed=lerp(c.speed,v,Math.min(1,dt*(v<c.speed?8:2.7)))
      c.pos[axis]+=dir*c.speed*dt
      if(c.pos[axis]*dir>165)c.pos[axis]=-162*dir
      if(c.rig.visible){
        c.rig.rotation.y=c.yaw;c.obj.userData.animate(c.speed,time,v<c.speed-.45||v===0)
      }
    }
    let pressure=0
    for(let i=0;i<cops.length;i++){
      const c=cops[i]
      if(g.heat<=i*1.5){c.active=false;c.rig.visible=false;continue}
      if(!c.active){
        c.active=true;c.rig.visible=true;c.timer=0
        const path=route(pos,pt(pos.x>0?-160:160,pos.z>0?-160:160),closed)
        let budget=36+i*26
        for(let j=1;j<path.length;j++){
          const a=path[j-1],b=path[j],len=dist(a,b)
          if(budget<=len){c.pos.set(lerp(a.x,b.x,budget/len),0,lerp(a.z,b.z,budget/len));break}
          budget-=len
        }
      }
      const d=dist(pos,c.pos)
      c.timer-=dt
      if(c.timer<=0){
        c.timer=.34
        const path=route(c.pos,pos,closed)
        c.aim=path.slice(2).find(p=>dist(p,c.pos)>3)||pos
      }
      const target=d<13?pos:c.aim
      const yaw=Math.atan2(c.pos.x-target.x,c.pos.z-target.z)
      c.yaw+=delta(c.yaw,yaw)*Math.min(1,dt*9)
      c.rig.rotation.y=c.yaw
      c.speed=clamp(d*1.36,4,12+i*2+g.heat*1.7)
      if(d>3){
        c.pos.x-=Math.sin(yaw)*dt*c.speed;c.pos.z-=Math.cos(yaw)*dt*c.speed
      }
      if(d<5.2&&Math.abs(g.speed)<6)pressure+=dt
      c.obj.userData.animate(c.speed,time,false)
    }
    return pressure
  }
  return {drivers,lake,parked,cops,reset,update}
}
