import * as T from 'three'
import {createWalker} from './streetlife.js'
import {channel,navigable,distance,bearing,wrap} from './ghat-channel.js'
import {Batch} from './streetlife-geometry.js'

const origin=channel(57,54)
const rings=[channel(57,64),channel(48,74),channel(36,84)]
export function beginSwim(){
  return {...origin,yaw:bearing(origin,rings[0]),speed:0,depth:0,air:16,swim:true,elapsed:0,gate:0,view:0}
}
export function stroke(city,a,dt,keys){
  const down=k=>Number(keys.has(k))
  const effort=(down('KeyW')-down('KeyS')*.51)*(down('ShiftLeft')?2.8:1.73)
  a.speed+=(effort-a.speed)*(1-Math.exp(-dt*2.9))
  a.yaw+=(down('KeyA')-down('KeyD'))*dt*1.82
  const p={x:a.x-Math.sin(a.yaw)*a.speed*dt,z:a.z-Math.cos(a.yaw)*a.speed*dt}
  if(distance(p,origin)<82&&navigable(city,p)){a.x=p.x;a.z=p.z}
  else a.speed=0
  if(!down('Space'))a.surface=false
  if(a.air<.08)a.surface=true
  a.depth=Math.min(3.4,Math.max(0,a.depth+(down('Space')&&!a.surface?1.65:-2.2)*dt))
  a.air=a.depth>.48?Math.max(0,a.air-dt):Math.min(16,a.air+dt*5)
  const next=rings[a.gate]
  if(next&&a.depth>1.48&&distance(next,a)<2.56){a.gate++;return true}
}
export function swimHint(a){
  const to=rings[a.gate]
  if(!to)return 'All three rings collected · E to climb out'
  const r=wrap(bearing(a,to)-a.yaw)
  return (Math.abs(r)<.22?'↑':r>0?'←':'→')+'  Ring '+(a.gate+1)+'/3 · '+Math.round(distance(a,to))+' m · Hold Space to dive · '+Math.ceil(a.air)+'s air'
}
function swimmer(id){
  const pivot=new T.Group(),actor=createWalker(id)
  pivot.add(actor);actor.position.y=-.91
  const bone=name=>actor.children[0].skeleton.getBoneByName(name)
  return {pivot,move(a){
    const w=a.elapsed*(a.speed>1.83?6:4.6),kick=Math.sin(w),t=Math.min(1,Math.abs(a.speed))
    actor.userData.idle(a.elapsed)
    pivot.rotation.set(-.58-.73*t-.08*Math.cos(w*2),a.yaw,.13*kick,'YXZ')
    pivot.position.set(a.x,-.51+.36*t+.044*kick-a.depth,a.z)
    bone('chest').rotation.set(-.07,kick*.21,.035)
    bone('head').rotation.set(.64+.21*t,kick*.31,.08)
    for(const sign of [-1,1]){
      const prefix=sign===1?'right':'left',phase=w+(sign===1?0:Math.PI)
      bone(prefix+'UpperArm').rotation.set(t>0.12?-phase:1.32+.56*Math.sin(phase),.13,sign*(.65+.35*Math.sin(phase)))
      bone(prefix+'Forearm').rotation.set(.72+.44*Math.cos(phase),0,0)
      bone(prefix+'Thigh').rotation.set(.2+sign*kick*.4,0,sign*.08)
      bone(prefix+'Shin').rotation.x=-.31+.28*Math.cos(phase)
      bone(prefix+'Foot').rotation.x=.64
    }
  }}
}
function deepWater(){
  const root=new T.Group()
  const sand=new Batch()
  sand.box(0,-6,0,95,.5,95,0x76674b)
  for(let i=0;i<135;i++){
    const x=37*Math.sin(i*83),z=38*Math.cos(i*57)
    sand.oval(x,-5.72,z,.31,.1,.21,0x6e6957,6)
    for(let k=-1;k<2;k++)sand.tube([x,-5.8,z],[x+k*.18,-4.8+.42*Math.sin(i+k),z+.28],.038,0x566940,4)
  }
  const bed=new T.Mesh(sand.geometry(),new T.MeshStandardMaterial({vertexColors:true,roughness:1}))
  const wall=new T.Mesh(new T.CylinderGeometry(28,28,7,32,1,true),new T.MeshBasicMaterial({color:0x1a4e48,side:T.BackSide}))
  wall.position.y=-3.5
  const ceiling=new T.Mesh(new T.PlaneGeometry(78,78),new T.MeshBasicMaterial({color:0x53887a}))
  ceiling.rotation.x=Math.PI/2;ceiling.position.y=-.23
  root.add(wall,bed,ceiling)
  const clock={value:0}
  bed.material.onBeforeCompile=shader=>{
    shader.uniforms.swimSeconds=clock
    shader.vertexShader='varying vec3 riverPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nriverPoint = (modelMatrix * vec4(position, 1.0)).xyz;')
    shader.fragmentShader='varying vec3 riverPoint; uniform float swimSeconds;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 uv=riverPoint.xz*1.7;
      float t=swimSeconds*.56;
      float waves=sin(uv.x+cos(uv.y*1.4+t)+t)+sin(uv.y*1.56+cos(uv.x+t)-t);
      float grain=fract(sin(dot(floor(uv*15.),vec2(42.37,36.11)))*4927.21);
      vec3 colour=vec3(.19,.42,.35)*(.64+.23*grain+.11*waves+.39*pow(abs(waves)*.5,6.));
      diffuseColor.rgb*=colour;
    `)
  }
  const positions=[]
  for(let i=0;i<870;i++)positions.push(12*Math.sin(45.1*i),-5.6+(i%45)*.12,12*Math.cos(72.3*i))
  const bits=new T.BufferGeometry()
  bits.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  const flecks=new T.Points(bits,new T.PointsMaterial({color:0xacc8a7,size:.021,transparent:true,opacity:.45,depthWrite:false}))
  root.add(flecks)
  const fish=new Batch()
  for(let i=0;i<32;i++){
    const x=Math.sin(i*71)*12,z=Math.cos(i*7)*11,y=-1.6+Math.sin(i*8)*.6
    fish.oval(x,y,z,.22,.084,.048,0x81a19d,7)
    fish.oval(x-.223,y,z,.06,.095,.015,0xd3803d,5)
    fish.oval(x+.139,y+.02,z,.025,.025,.055,0x0b2124,5)
  }
  const shoal=new T.Mesh(fish.geometry(),new T.MeshStandardMaterial({vertexColors:true}))
  root.add(shoal)
  return {root,shoal,clock,flecks}
}
export function createSwim(scene,cam){
  const group=new T.Group(),people=new Map(),{root,shoal,clock,flecks}=deepWater()
  group.add(root);scene.add(group)
  const hoops=rings.map(p=>{
    const mesh=new T.Mesh(new T.TorusGeometry(1.15,.089,10,42),new T.MeshStandardMaterial({color:0xffb32d,emissive:0xc96505}))
    mesh.position.set(p.x,-2.43,p.z);group.add(mesh)
    const buoy=new T.Mesh(new T.SphereGeometry(.22,10,9),new T.MeshStandardMaterial({color:0xff6816,emissive:0x6f3709}))
    buoy.position.set(p.x,.05,p.z);group.add(buoy)
    return {mesh,buoy}
  })
  const wake=Array.from({length:5},()=>{
    const ripple=new T.Mesh(new T.RingGeometry(.83,.89,30),new T.MeshBasicMaterial({color:0xe2fff2,transparent:true,depthWrite:false}))
    ripple.rotation.x=-Math.PI/2;group.add(ripple);return ripple
  })
  let hero
  function start(a,id){
    if(!people.has(id)){
      const actor=swimmer(id)
      group.add(actor.pivot);people.set(id,actor)
    }
    hero=people.get(id)
    for(const h of people.values())h.pivot.visible=h===hero
    group.visible=true
  }
  function frame(dt,a){
    hero.move(a)
    const deep=a.depth>.72
    root.visible=deep
    if(deep&&scene.fog){
      scene.fog.density=.089;scene.fog.color.setHex(0x266262)
      flecks.position.y=.3*Math.sin(a.elapsed*.41);flecks.rotation.y=a.elapsed*.028
      clock.value=a.elapsed
    }
    root.position.set(a.x,0,a.z)
    shoal.position.x=5*Math.sin(a.elapsed/4)
    const sx=Math.sin(a.yaw),sz=Math.cos(a.yaw)
    for(const [i,h] of hoops.entries()){
      h.mesh.visible=h.buoy.visible=i>=a.gate
      h.mesh.rotation.y=bearing(rings[i-1]||origin,rings[i])
      h.buoy.position.y=.035+Math.sin(a.elapsed*3+i)*.078
    }
    wake.forEach((r,i)=>{
      const s=(a.elapsed*.93+i/5)%1
      r.visible=a.depth<.28;r.material.opacity=.38*(1-s)
      r.scale.setScalar(.24+1.08*s)
      r.position.set(a.x+sx*a.speed*s,.016,a.z+sz*a.speed*s)
    })
    const dist=a.view?5.9:3.47
    cam.position.set(a.x+sx*dist,deep?-a.depth+.27:a.view?4.4:1.35,a.z+sz*dist)
    cam.lookAt(a.x-sx*1.32,deep?-a.depth-.43:-.17,a.z-sz*1.32)
    cam.updateMatrixWorld()
  }
  return {start,frame,hide(){group.visible=false}}
}
