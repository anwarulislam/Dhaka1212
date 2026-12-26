// The game's daylight, sky map and tone mapping around one character. Views
// are drawn into tiles of a single sheet so a whole cast fits one picture.
import * as T from 'three'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {createWalker} from '../src/streetlife-people.js'
import {people} from '../src/fare-people.js'
import {portraitsReady} from '../src/portrait-art.js'

const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
renderer.info.autoReset=false
document.body.append(renderer.domElement)
const scene=new T.Scene();scene.background=new T.Color(0x8d8a80)
const env=await new HDRLoader().loadAsync('/public/texture/sky.hdr').catch(()=>new HDRLoader().loadAsync('/texture/sky.hdr'))
env.mapping=T.EquirectangularReflectionMapping
scene.environment=env;scene.environmentIntensity=.78
const hemi=new T.HemisphereLight(0xfff4e0,0x92817a,1.9),sun=new T.DirectionalLight(0xffbd7c,3.2)
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.012
Object.assign(sun.shadow.camera,{left:-1.6,right:1.6,top:2.2,bottom:-.4,near:.1,far:14})
const floor=new T.Mesh(new T.PlaneGeometry(9,9).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0x77736a,roughness:.95}))
floor.receiveShadow=true
scene.add(hemi,sun,sun.target,floor)

const roster={...people,moti:people.kuddus.friend}
const actors=new Map()
function actor(who,close){
  const key=who+(close?'+':'')
  if(actors.has(key))return actors.get(key)
  let b
  const heroes=['rafi','nila','babu']
  if(roster[who]){
    const c=roster[who]
    b=createWalker(c.look[0],{campus:true,senior:c.senior})
    b.userData.setTailoring(c.look[1]);b.userData.setOutfit(c.look[2]);b.userData.detail?.(close)
  }else if(heroes.some(h=>who.startsWith(h))){
    // rafi, rafi/2 for a haircut, rafi/2/1 for a haircut and a garment.
    const [name,hair=0,cut=0]=who.split('/')
    b=createWalker(heroes.indexOf(name))
    b.userData.setTailoring(+cut,+hair)
  }else if(who.startsWith('keeper'))b=createWalker(+who.slice(6),{portrait:true})
  else{
    b=createWalker(+who.replace(/\D/g,''),{campus:who.startsWith('campus')})
    b.userData.detail?.(close)
  }
  b.children[0].onBeforeRender()
  b.visible=false;scene.add(b)
  actors.set(key,b)
  return b
}
const count=b=>b.children[0].geometry.index.count/3
// Camera positions are measured from the eye line, facing the character.
const views={
  front:{at:[0,.0,1.0],look:[0,-.09,0],fov:28},
  quarter:{at:[.62,.02,.78],look:[0,-.09,0],fov:28},
  top:{at:[.0,.52,.42],look:[0,.05,.06],fov:26},
  brow:{at:[.03,.05,.42],look:[0,.03,0],fov:26},
  side:{at:[1.0,.02,0],look:[0,-.09,.03],fov:28},
  back:{at:[-.5,.05,-.88],look:[0,-.1,0],fov:28},
  face:{at:[.09,.0,.56],look:[0,-.035,0],fov:25},
  eyes:{at:[.05,.0,.3],look:[0,-.01,-.02],fov:32},
  mouth:{at:[.05,-.06,.34],look:[0,-.066,-.02],fov:28},
  talk:{at:[0,.022,1.32],look:[0,-.18,0],fov:42},
  bust:{at:[.5,.05,1.4],look:[0,-.27,0],fov:30},
  bustback:{at:[-.6,.12,-1.4],look:[0,-.27,0],fov:30},
  cuff:{at:[.75,-.42,.7],look:[.2,-.62,0],fov:20},
  shoulderRight:{at:[-0.62,.12,.75],look:[-0.13,-.2,0],fov:22},
  cuffRight:{at:[-0.75,-.42,.7],look:[-0.2,-.62,0],fov:20},
  collar:{at:[.03,-.02,.5],look:[0,-.2,0],fov:30},
  shoulder:{at:[.62,.12,.75],look:[.13,-.2,0],fov:22},
  nose:{at:[.1,-.03,.3],look:[.01,-.045,-.02],fov:16},
  hand:{at:[.55,-.62,.62],look:[.2,-.84,.02],fov:22},
  full:{at:[.9,-.25,3.0],look:[0,-.76,0],fov:36},
  fullback:{at:[-1.1,-.2,-2.9],look:[0,-.76,0],fov:36},
  street:{at:[1.4,.25,6],look:[0,-.7,0],fov:24}
}
const poses={
  idle:(b,t)=>b.userData.idle(t),
  walk:(b,t)=>b.userData.walk(t*5,.55,t),
  run:(b,t)=>b.userData.run(t*7,t),
  talk:(b,t)=>{b.userData.idle(t);b.userData.social?.({time:t,attention:1,gesture:'talk',accent:.8,elapsed:t,speech:{level:.9,closed:0,round:.1,wide:.5,accent:.8}})},
  open:(b,t)=>{b.userData.idle(t);b.userData.talk(1,t,{closed:0,round:0,wide:.2,accent:.5})},
  round:(b,t)=>{b.userData.idle(t);b.userData.talk(1,t,{closed:0,round:1,wide:0,accent:.5})},
  greet:(b,t)=>{b.userData.idle(t);b.userData.social?.({time:t,attention:1,gesture:'greet',elapsed:.55})},
  point:(b,t)=>{b.userData.idle(t);b.userData.social?.({time:t,attention:1,gesture:'point',elapsed:.7})},
  phone:(b,t)=>{b.userData.idle(t);b.userData.activity?.({gesture:'phone',dt:.1,time:t,weight:1})},
  sit:(b,t)=>b.userData.tea?.(t,.5),
  turn:(b,t)=>{b.userData.idle(t);b.getObjectByName('head').rotation.y+=.7},
  blink:(b,t)=>{b.userData.idle(t);for(const n of ['leftLid','rightLid'])b.getObjectByName(n).rotation.x=-.82}
}
window.sheet=async({cells,cols=4,w=480,h=600,wire=false,light='day',time=1.2})=>{
  const rows=Math.ceil(cells.length/cols),gl=renderer
  gl.setPixelRatio(1);gl.setSize(cols*w,rows*h);gl.setScissorTest(true);gl.setClearColor(0x222222);gl.clear()
  sun.position.set(...(light==='rim'?[-3,3.2,-3.4]:light==='side'?[4.6,3.1,.6]:[2.6,4.4,3.4]))
  sun.intensity=light==='shade'?.35:3.2
  scene.environmentIntensity=light==='shade'?.5:.78
  const info=[]
  for(const {who,close=true} of cells)actor(who,close)
  await window.artReady()
  // One mesh changes over per frame. Wait until everybody has.
  const cast=[...new Set(cells.map(c=>actor(c.who,c.close??true)))]
  for(let calm=0,k=0;calm<cast.length+4&&k<600;k++,calm++){
    const before=cast.map(b=>b.children[0].geometry)
    for(const b of cast)b.userData.idle(time+k/60)
    if(cast.some((b,i)=>b.children[0].geometry!==before[i]))calm=0
    await new Promise(requestAnimationFrame)
  }
  for(const [i,cell] of cells.entries()){
    const {who,view='front',pose='idle',close=true,wait=0}=cell,b=actor(who,close),v=views[view]
    const mesh=b.children[0]
    await new Promise(r=>setTimeout(r,16))
    for(let k=0;k<3;k++)poses[pose](b,time+wait-.066+.033*k)
    b.visible=true;b.rotation.y=Math.PI
    b.updateMatrixWorld(true)
    const eye=b.userData.eyeHeight,cam=new T.PerspectiveCamera(v.fov*(cell.zoom||1),w/h,.05,60)
    cam.position.set(v.at[0],eye+v.at[1],v.at[2]);cam.lookAt(v.look[0],eye+v.look[1],v.look[2])
    cam.layers.enableAll()
    const x=i%cols*w,y=(rows-1-Math.floor(i/cols))*h
    gl.setViewport(x,y,w,h);gl.setScissor(x,y,w,h)
    gl.info.reset()
    if(wire){scene.overrideMaterial=null;mesh.material.wireframe=true}
    gl.render(scene,cam)
    if(wire)mesh.material.wireframe=false
    b.visible=false
    info.push({who,view,pose,close,triangles:count(b),head:mesh.geometry.userData.headStart,verts:mesh.geometry.attributes.position.count,calls:gl.info.render.calls})
  }
  gl.setScissorTest(false)
  return info
}
window.actor=actor;window.T=T;window.scene=scene;window.renderer=renderer
window.artReady=portraitsReady
window.ready=true
