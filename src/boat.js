import * as T from 'three'
import { Batch } from './streetlife-geometry.js'
import { createWalker } from './streetlife-people.js'
import { clamp, delta, pt } from './routes.js'

const water=-4.44, TAU=Math.PI*2
const white=0xfaf3df, gray=0xb4bdbc, dark=0x11191e, teal=0x0c4a52, orange=0xf04818
const course=[pt(94,247),pt(139,255),pt(177,235),pt(139,204),pt(106,231),pt(71,247),pt(75,204)]
const startYaw=Math.atan2(-19,-43)
const startTime=62
const range=8.75

function transom() {
  const canvas=document.createElement('canvas')
  canvas.width=768;canvas.height=192
  const c=canvas.getContext('2d')
  c.fillStyle='#102a33';c.fillRect(0,0,768,192)
  c.fillStyle='#ff5821';c.fillRect(0,0,18,192);c.fillRect(750,0,18,192)
  c.fillStyle='#fff7e0';c.textBaseline='middle';c.textAlign='center'
  c.font='800 99px "Noto Sans Bengali",sans-serif';c.fillText('বজ্র',173,97,232)
  c.font='italic bold 122px sans-serif';c.fillText('1212',526,98,336)
  const tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
  const geo=new T.PlaneGeometry(.504,.146,14,1)
  const pos=geo.attributes.position
  for(let i=0;i<pos.count;i++){
    const a=pos.getX(i)/.35
    pos.setXYZ(i,.35*Math.sin(a),pos.getY(i),.382*Math.cos(a))
  }
  geo.computeVertexNormals()
  const panel=new T.Mesh(geo,new T.MeshLambertMaterial({map:tex}))
  panel.position.set(0,.856,2.684)
  return panel
}

function buildBoat() {
  const group=new T.Group()
  group.rotation.order='YXZ'
  const body=new Batch(),metal=new Batch(),glass=new Batch()
  // Bidirectionally swept deck and chine, narrowing toward the raised bow.
  const stations=[[-3.31,.054,1.018],[-3.073,.37,1.012],[-2.712,.677,.989],
    [-2.307,.855,.954],[-1.87,.997,.919],[-1.36,1.085,.882],
    [-.981,1.138,.847],[-.264,1.183,.81],[.419,1.206,.768],[1.337,1.208,.741],
    [2.193,1.19,.724],[2.47,1.111,.724]]
  for(let j=1;j<stations.length;j++) {
    const [z,w,y]=stations[j-1],[q,v,h]=stations[j]
    const bow=j<=6
    for(const s of [-1,1]){
      const p=(a,t)=>[s*w*a,y*t,z],f=(a,t)=>[s*v*a,h*t,q]
      const panel=(x1,a,x2,b,col)=>body.quad(p(x1,a),p(x2,b),f(x2,b),f(x1,a),col)
      panel(.31,-.44,.871,.04,dark)
      panel(.871,.04,.921,.21,orange)
      panel(.921,.21,.947,.42,teal)
      panel(.947,.42,.965,.58,white)
      panel(.965,.58,.979,.698,orange)
      panel(.979,.698,.995,.831,white)
      panel(.995,.831,1,.922,dark)
      panel(1,.922,1,1,white)
      panel(1,1,bow?0:.847,1,white)
      if(!bow){
        panel(.847,1,.836,.46,0xc4caca)
        panel(.836,.46,0,.46,0x546669)
        body.tube(p(.957,1.012),f(.957,1.012),.031,teal,6)
      }else{
        metal.tube(p(.887,1.168),f(.887,1.168),.021,gray,7)
        if(j%2===0)metal.tube(f(.887,1),f(.887,1.175),.022,gray,6)
      }
      if(j>6 && j<11){
        body.quad(p(.04,.476),p(.829,.476),f(.829,.476),f(.04,.476),0x626056)
        for(let i=0;i<6;i++){
          const a=.051+i*.133
          body.quad(p(a,.481),p(a+.122,.481),f(a+.122,.481),f(a,.481),0xa67b4f)
        }
      }
    }
  }
  body.box(0,.463,-3.305,.109,1.138,.018,white)
  metal.tube([-.049,1.189,-3.31],[.049,1.189,-3.31],.021,gray,7)
  body.box(0,.898,-1.971,1.016,.108,1.563,gray)
  body.box(0,.964,-1.973,.971,.056,1.441,white)
  body.box(0,.826,-1.28,1.825,.185,.38,white)
  body.box(0,.631,2.404,2.19,.263,.136,white)
  body.box(0,.129,2.426,2.06,.725,.094,teal)
  body.box(0,.277,2.488,2.043,.089,.039,orange)
  body.box(0,.539,2.531,2.003,.075,.115,dark)
  body.box(0,.891,-1.097,1.903,.246,.629,dark)
  body.box(0,.762,-1.132,1.91,.468,.481,white)
  body.box(0,1.023,-1.224,1.903,.047,.311,teal)
  // Laminated windshield and its swept stainless supports.
  glass.quad([-.954,.959,-1.354],[.954,.959,-1.354],[.912,1.437,-.921],[-.912,1.437,-.921],0x73979d)
  metal.tube([-.916,1.443,-.921],[.916,1.443,-.921],.028,gray,8)
  metal.tube([0,.99,-1.35],[0,1.447,-.921],.019,gray,6)
  for(const s of [-1,1]){
    glass.quad([.954*s,.959,-1.354],[.912*s,1.437,-.921],[1.008*s,.844,-.184],[1.008*s,.829,-.451],0x618289)
    metal.tube([.954*s,.959,-1.354],[.912*s,1.437,-.921],.034,gray,8)
    metal.tube([.912*s,1.437,-.921],[1.008*s,.844,-.184],.025,gray,7)
    // Paired bucket seats, split vinyl seams and aft side rails.
    const x=.438*s
    metal.tube([x,.353,.21],[x,.659,.21],.093,gray,12)
    body.box(x,.651,.123,.653,.125,.646,orange)
    body.box(x,.704,.123,.661,.104,.628,white)
    body.loft(x,0,.398,[[.646,.316,.081],[.861,.329,.089,.049],[1.056,.295,.079,.067],[1.118,.251,.071,.074],[1.138,.014,.023,.074]],white,14)
    body.loft(x,0,.398,[[.878,.33,.092,.052],[.962,.318,.093,.056]],orange,14)
    body.box(x,.961,.535,.162,.034,.029,teal)
    for(const dx of [-.277,.277])body.box(x+dx,.814,.112,.079,.112,.494,white)
    metal.tube([1.092*s,.865,.862],[1.092*s,.865,2.15],.027,gray,8)
    for(const z of [.861,1.433,2.153])metal.tube([1.092*s,.72,z],[1.092*s,.884,z],.019,gray,7)
    body.box(.839*s,.562,2.559,.555,.114,.397,white)
    for(let k=0;k<5;k++)body.box((.661+k*.089)*s,.624,2.553,.059,.013,.294,teal)
  }
  // Steering column, instruments and wheel.
  body.tube([.435,.891,-.932],[.435,1.053,-.391],.054,dark,12,.042,true)
  for(let i=0;i<24;i++){
    const at=t=>[.435+Math.cos(t)*.208,1.06+Math.sin(t)*.188,-.393-Math.sin(t)*.063]
    const a=i*TAU/24
    body.tube(at(a),at(a+TAU/24),.021,dark,7)
    if(i%8===0)metal.tube([.435,1.06,-.393],at(a),.017,gray,5)
  }
  for(let j=0;j<3;j++)metal.tube([.226+j*.18,.949,-.792],[.226+j*.18,.949,-.762],.057,gray,10,.055,true)
  // Locked cargo cases behind the helm.
  for(let i=-1;i<=1;i++){
    const x=i*.642,c=i===0?0x18444b:0xab5821
    body.box(x,.637,1.646,.606,.488,.94,c)
    body.box(x,.899,1.646,.619,.092,.953,i===0?teal:orange)
    for(const d of [-.212,.212]){
      body.box(x+d,.655,1.646,.053,.617,.98,0x2a2b27)
      metal.box(x+d,.863,2.139,.083,.144,.026,gray)
    }
    body.box(x,.949,1.649,.182,.018,.21,ivoryPaper)
    body.box(x,.963,1.69,.143,.013,.037,0x393931)
  }
  // Suspended outboard with a rounded, vented cowling.
  metal.box(0,.376,2.552,.462,.47,.316,0x646e75)
  body.tube([0,-.465,2.778],[0,.641,2.704],.128,dark,10,.177)
  body.loft(0,0,2.684,[[.277,.19,.164],[.454,.319,.346],[.963,.338,.371],[1.033,.281,.313],[1.081,.237,.265],[1.094,0,0]],dark,20)
  body.loft(0,0,2.684,[[.684,.34,.371],[.732,.34,.378]],orange,20)
  for(let i=0;i<4;i++)body.box(0,.507+i*.042,3.038,.379,.021,.031,0x494e4e)
  group.add(transom())
  const hullMat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.36,metalness:.074})
  const steelMat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.23,metalness:.804})
  const tintMat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.129,metalness:.264,transparent:true,opacity:.372,depthWrite:false})
  group.add(body.mesh(hullMat),metal.mesh(steelMat),glass.mesh(tintMat,false))
  return group
}

const ivoryPaper=0xe6d8b3

function captain(id) {
  const driver=createWalker(id)
  const mesh=driver.children[0]
  const joints=mesh.skeleton.bones
  joints[1].rotation.x=-.147
  joints[2].rotation.x=.108
  for(const [leg,knee,arm,forearm] of [[3,4,5,6],[7,8,9,10]]){
    joints[leg].rotation.x=1.43
    joints[knee].rotation.x=-1.175
    joints[arm].rotation.x=.807
    joints[forearm].rotation.x=.866
  }
  driver.position.set(.433,.753-.737*mesh.scale.y,.168)
  return driver
}

function pennant() {
  const group=new T.Group()
  const pole=new T.Mesh(new T.CylinderGeometry(.014,.018,1.217,8),
    new T.MeshStandardMaterial({color:gray,metalness:.73,roughness:.32}))
  pole.position.y=.562
  group.add(pole)
  const canvas=document.createElement('canvas')
  canvas.width=240;canvas.height=144
  const c=canvas.getContext('2d')
  c.fillStyle='#006a4e';c.fillRect(0,0,240,144)
  c.fillStyle='#f42a41';c.beginPath();c.arc(109,72,48,0,TAU);c.fill()
  const tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace
  const geo=new T.PlaneGeometry(.791,.476,12,4).translate(.396,.915,0)
  const flag=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}))
  group.add(flag)
  group.position.set(-1.046,.726,2.011)
  flag.rotation.y=-2.531
  const position=geo.attributes.position
  const base=position.array.slice()
  function animate(t,throttle) {
    for(let i=0;i<position.count;i++){
      const x=base[i*3],y=base[i*3+1],f=x/.791
      position.setXYZ(i,x,y-.2*f*(1-throttle)+Math.sin(t*7-x*8)*f*.028,
        f*.094*Math.sin(t*11-x*14+y*2)+.035*f*Math.sin(t*23-x*6))
    }
    position.needsUpdate=true
  }
  return {group,animate}
}

function gate() {
  const group=new T.Group(),b=new Batch()
  for(const s of [-1,1]){
    const x=s*range
    b.tube([x,-.25,0],[x,.47,0],.55,orange,12,.381,true)
    b.tube([x,.465,0],[x,1.442,0],.322,white,12,.176,true)
    b.tube([x,.63,0],[x,.918,0],.304,orange,12,.28,true)
    b.tube([x,1.441,0],[x,3.665,0],.046,gray,8)
    for(let i=0;i<4;i++)for(let k=0;k<3;k++){
      const a=x+s*i*.391,q=a+s*.391,y=2.51+k*.372
      b.quad([a,y,0],[q,y,0],[q,y+.372,0],[a,y+.372,0],(i+k)%2?dark:ivoryPaper)
    }
  }
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  group.add(b.mesh(mat))
  const ring=new T.Mesh(new T.TorusGeometry(range,.139,7,72),
    new T.MeshBasicMaterial({color:0xffb73c,toneMapped:false}))
  ring.rotation.x=-Math.PI/2
  ring.position.y=.287
  const beacon=new T.Mesh(new T.CylinderGeometry(range,range,1.27,64,1,true),
    new T.MeshBasicMaterial({color:0xffb334,transparent:true,side:T.DoubleSide,depthWrite:false,opacity:.224}))
  beacon.position.y=.822
  group.add(ring,beacon)
  return {group,beacon}
}

// A pair of expanding foam ribbons follows the actual path of the transom.
// Samples stay in world space, so the wake keeps its curve after a turn.
function buildWake() {
  let seed=418
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const canvas=document.createElement('canvas')
  canvas.width=256;canvas.height=512
  const c=canvas.getContext('2d')
  for(let i=0;i<2900;i++){
    const x=rand()*256,y=rand()*512
    const strength=Math.pow(Math.sin(x/256*Math.PI),1.66)*(1-y/512)
    c.fillStyle='rgba(214,247,238,'+strength*(.12+rand()*.6)+')'
    c.beginPath();c.ellipse(x,y,2+rand()*12,2+rand()*16,rand(),0,TAU);c.fill()
  }
  const tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace
  const foam=new T.MeshBasicMaterial({map:tex,transparent:true,opacity:.82,side:T.DoubleSide,depthWrite:false})
  const root=new T.Group(),history=[],count=29
  for(let i=0;i<count;i++)history.push({x:0,z:0,yaw:0,speed:0})
  const strips=Array.from({length:3},(_,k)=>{
    const geo=new T.PlaneGeometry(1,1,1,count-1)
    const mesh=new T.Mesh(geo,foam)
    mesh.frustumCulled=false
    root.add(mesh)
    return {p:geo.attributes.position,side:k-1}
  })
  const n=264
  const sprayGeo=new T.BufferGeometry()
  const sprayPos=new T.BufferAttribute(new Float32Array(n*3),3)
  sprayGeo.setAttribute('position',sprayPos)
  const points=new T.Points(sprayGeo,new T.PointsMaterial({color:0xebfaff,size:.095,transparent:true,opacity:.61,depthWrite:false}))
  points.frustumCulled=false
  root.add(points)
  const drops=Array.from({length:n},(_,i)=>({side:i%2?1:-1,phase:rand(),start:rand(),height:.56+rand()*.91,spread:rand()}))
  let age=0
  function write(a,p,yaw,speed) {
    a.x=p.x+Math.sin(yaw)*2.347
    a.z=p.z+Math.cos(yaw)*2.347
    a.yaw=yaw;a.speed=speed
  }
  function reset(p,yaw) {
    for(const a of history)write(a,p,yaw,0)
    root.visible=false;age=0
  }
  function update(dt,time,pos,yaw,throttle){
    root.visible=throttle>.029
    if(!root.visible){reset(pos,yaw);return}
    age+=dt
    if(age>.039){
      age%=.039
      history.unshift(history.pop())
    }
    write(history[0],pos,yaw,throttle)
    foam.opacity=.82*Math.min(1,throttle*2.78)
    for(const {p,side} of strips){
      for(let j=0;j<count;j++){
        const h=history[j],f=j/(count-1)
        const w=side?.42+f*1.355:.251+2.54*f
        const a=side*(.931+f*4.296)*Math.min(1,h.speed*2)
        for(const k of [0,1]){
          const b=a+(k?1:-1)*w
          p.setXYZ(j*2+k,h.x+Math.cos(h.yaw)*b,water+.146+Math.sin(time*3-j*.758)*.024,h.z-Math.sin(h.yaw)*b)
        }
      }
      p.needsUpdate=true
    }
    points.material.opacity=Math.min(.74,throttle*1.54)
    for(let i=0;i<n;i++){
      const d=drops[i],t=(d.phase+time*(1.22+d.start))%1
      const s=(1.021+d.spread*2.361*t*throttle)*d.side
      const z=d.start*2.71-.74+t*(.6+throttle*7.036)
      const y=water+.079+(d.height*throttle)*(t-t*t)*3.45
      sprayPos.setXYZ(i,pos.x+Math.cos(yaw)*s+Math.sin(yaw)*z,y,pos.z+Math.cos(yaw)*z-Math.sin(yaw)*s)
    }
    sprayPos.needsUpdate=true
  }
  return {root,reset,update}
}

function capsuleDistance(x,z,obstacle,out) {
  const {halfLength,radius}=obstacle.userData.hull
  const dx=x-obstacle.position.x,dz=z-obstacle.position.z
  const ax=Math.sin(obstacle.rotation.y),az=Math.cos(obstacle.rotation.y)
  const t=clamp(dx*ax+dz*az,-halfLength,halfLength)
  out.set(dx-ax*t,dz-az*t)
  return out.length()-radius
}

function channelMarkers() {
  const b=new Batch()
  function buoy(x,z) {
    b.tube([x,water-.28,z],[x,water+.45,z],.41,orange,10,.291,true)
    b.tube([x,water+.434,z],[x,water+.63,z],.292,white,10,.191,true)
    b.tube([x,water+.617,z],[x,water+.868,z],.194,orange,10,.048,true)
  }
  for(let i=0;i<17;i++){
    const x=16+i*11.94
    if(x<64||x>93)buoy(x,186)
    buoy(x,283)
  }
  for(let i=1;i<9;i++)for(const x of [16,207])buoy(x,186+i*10.78)
  return b.mesh(new T.MeshLambertMaterial({vertexColors:true}))
}

export function createRiverRun(scene) {
  const boat=buildBoat(),flag=pennant(),goal=gate(),wake=buildWake()
  const root=new T.Group(),hulls=[]
  const drivers=[captain(0),captain(1),captain(2)]
  boat.add(flag.group,...drivers)
  root.name='Sadarghat express'
  root.add(boat,goal.group,wake.root,channelMarkers())
  root.visible=false
  scene.add(root)
  const normal=new T.Vector2()
  const pos=boat.position
  const state={pos,yaw:startYaw,speed:0,target:course[0],index:1,count:course.length,timeLeft:startTime,result:'running'}
  let elapsed=0,yaw=startYaw,heading=startYaw,speed=0,steer=0,cameraYaw=startYaw,camDist=7.14
  function checkpoint() {
    const p=course[state.index-1]
    const prev=course[state.index===1?course.length-1:state.index-2]
    state.target=p
    goal.group.position.set(p.x,water,p.z)
    goal.group.rotation.y=Math.atan2(prev.x-p.x,prev.z-p.z)
  }
  function start(persona=0) {
    root.visible=true
    for(let j=0;j<drivers.length;j++)drivers[j].visible=j===(drivers[persona]?persona:0)
    hulls.length=0
    scene.traverse(o=>{if(o.userData.hull)hulls.push(o)})
    elapsed=speed=steer=0
    yaw=heading=cameraYaw=startYaw;camDist=7.14
    pos.set(75,water,204)
    boat.rotation.set(0,yaw,0,'YXZ')
    wake.reset(pos,yaw)
    Object.assign(state,{yaw,speed,index:1,timeLeft:startTime,result:'running'})
    checkpoint()
    return state
  }
  // Resolve a compact bow and stern against the moving launches and moored
  // boats. Removing only the closing impulse keeps the craft free to slide.
  function separate() {
    const dx=Math.sin(yaw),dz=Math.cos(yaw)
    for(const o of hulls){
      if(!o.visible||Math.abs(o.position.x-pos.x)>22||Math.abs(o.position.z-pos.z)>22)continue
      for(const offset of [-1.74,0,1.66]){
        const gap=capsuleDistance(pos.x+dx*offset,pos.z+dz*offset,o,normal)
        if(gap>=1.212)continue
        if(normal.lengthSq()<.001)normal.set(1,0)
        normal.normalize()
        pos.x+=normal.x*(1.213-gap);pos.z+=normal.y*(1.213-gap)
        const closing=(normal.x*dx+normal.y*dz)*Math.sign(speed)
        if(closing>.03)speed*=Math.max(.1,1-.82*closing)
      }
    }
    // Remain clear of the quay, low trusses, and the sand bank.
    const x=clamp(pos.x,18,205),z=clamp(pos.z,188,281)
    if(x!==pos.x)speed*=1-.56*Math.abs(dx)
    if(z!==pos.z)speed*=1-.56*Math.abs(dz)
    pos.x=x;pos.z=z
    if(pos.z<200.25&&Math.abs(pos.x-75)<6.16){
      pos.z=200.25
      if(dz*speed>0)speed*=.23
    }
  }
  function physics(dt,keys) {
    const down=(key,alt)=>keys.has(key)||keys.has(alt)
    const throttle=Number(down('KeyW','ArrowUp'))-Number(down('KeyS','ArrowDown'))
    const turn=Number(down('KeyA','ArrowLeft'))-Number(down('KeyD','ArrowRight'))
    const brake=keys.has('Space'),boost=down('ShiftLeft','ShiftRight')
    steer+=(turn-steer)*(1-Math.exp(-dt*8.66))
    const opposing=speed*throttle<0
    if(brake)speed*=Math.exp(-dt*4.14)
    else{
      const drive=opposing?13.623:throttle<0?4.67:boost?11.948:8.254
      speed+=dt*throttle*drive
      speed*=Math.exp(-dt*(.16+.021*Math.abs(speed)+(throttle===0?.53:0)))
    }
    speed=clamp(speed,-5.63,21.48)
    const fast=Math.min(1,Math.abs(speed)/16)
    yaw+=dt*steer*(speed<-.241?-1:1)*(.923+1.062*Math.sqrt(fast))*(brake?1.26:1)
    heading+=delta(heading,yaw)*(1-Math.exp(-dt*(9.64-fast*3.7)))
    pos.x-=Math.sin(heading)*dt*speed
    pos.z-=Math.cos(heading)*dt*speed
    separate()
    elapsed+=dt
    state.timeLeft=Math.max(0,startTime-elapsed)
    if(Math.hypot(pos.x-state.target.x,pos.z-state.target.z)<range){
      if(state.index===course.length)state.result='won'
      else {state.index++;checkpoint()}
    }
    if(state.timeLeft<=0&&state.result==='running')state.result='lost'
  }
  function camera(dt,cam,throttle){
    cameraYaw+=delta(cameraYaw,yaw)*(1-Math.exp(-dt*8.64))
    const dx=Math.sin(cameraYaw),dz=Math.cos(cameraYaw)
    let length=7.14+throttle*1.13
    for(const o of hulls){
      if(!o.visible||Math.abs(o.position.x-pos.x)>27||Math.abs(o.position.z-pos.z)>27)continue
      for(let i=1.86;i<length;i+=.49){
        if(capsuleDistance(pos.x+i*dx,pos.z+i*dz,o,normal)<.53){
          length=Math.max(1.53,i-.61)
          break
        }
      }
    }
    if(dz<0&&Math.abs(pos.x+dx*length-75)<9)length=Math.min(length,Math.max(1.644,(pos.z-196.41)/-dz))
    camDist=Math.min(length,camDist+(length-camDist)*(1-Math.exp(-dt*5.74)))
    const up=3.133+.43*throttle+Math.max(0,6.2-camDist)*.41
    cam.position.set(pos.x+dx*camDist,water+up+Math.sin(elapsed*2.347)*.043,pos.z+dz*camDist)
    cam.lookAt(pos.x-dx*4.61,water+.703,pos.z-dz*4.61)
    cam.fov=(cam.aspect<1?76:59)+throttle*7.263
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
  }
  function frame(dt,keys,cam) {
    if(!root.visible)return state
    for(const driver of drivers)if(driver.visible)driver.userData.refreshArt()
    // Keep hull collisions and checkpoint tests independent of frame rate.
    const steps=Math.max(1,Math.ceil(dt*80))
    for(let i=0;i<steps&&dt>0&&state.result==='running';i++)physics(dt/steps,keys)
    const throttle=Math.min(1,Math.abs(speed)/19.76)
    const bob=Math.sin(elapsed*2.347)*.073+Math.sin(elapsed*5.157)*.029
    pos.y=water+bob+throttle*.098
    boat.rotation.x=.019*Math.cos(elapsed*2.3)+throttle*.076
    boat.rotation.y=yaw
    boat.rotation.z=steer*throttle*.214+.026*Math.sin(elapsed*1.91)
    goal.beacon.material.opacity=.217+.058*Math.sin(elapsed*4)
    goal.group.position.y=water+.047*Math.sin(elapsed*2.28)
    flag.animate(elapsed,throttle)
    wake.update(dt,elapsed,pos,yaw,Math.max(0,speed)/19.76)
    camera(dt,cam,throttle)
    state.yaw=yaw;state.speed=speed
    return state
  }
  function stop() {root.visible=false}
  return {start,frame,stop}
}

// The Sadarghat boat service shares this hull, animated driver, flag and foam.
export {buildBoat,captain,pennant,gate,buildWake}
