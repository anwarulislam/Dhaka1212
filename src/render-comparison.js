// Development-only benchmark. No imports from the game entry point.
// Both backends submit the same Old Dhaka meshes, textures and camera path.
// Intentionally omit WebGL-only shader hooks, post FX and planar mirrors
// on BOTH sides. This is a backend prototype, not a gameplay FPS estimate.
import * as T from 'three'
import {loadCity} from './city.js'
import {districtMesh} from './city-road.js'
import {createBuildings,loadFootprints} from './city-buildings.js'
import {createVehicle} from './vehicles.js'
import {assetUrl} from './assets.js'
import {busBoard,lines} from './dhaka-lines.js'
import {utilityMaterial} from './city-road-fittings.js'

const width=1280,height=720
const nextPaint=()=>new Promise(resolve=>requestAnimationFrame(resolve))
const time=()=>performance.now()
const round=n=>Number(n.toFixed(3))

function portableVehicle(type,paint){
  const car=createVehicle(type,paint,true)
  if(type==='bus')car.userData.setBusService(busBoard(lines[0]))
  const lacquer=new T.Color(paint)
  car.traverse(m=>{
    if(!m.material)return
    const source=m.material
    if(source.name==='Automotive finishes'){
      // Production selects a paint swatch in GLSL. Bake just that swatch,
      // retaining the UV atlas and the other per-vertex surface colours.
      const geo=m.geometry=m.geometry.clone(),{uv,color}=geo.attributes
      for(let i=0;i<color.count;i++){
        const cell=Math.floor(uv.getX(i)*4)+Math.floor((1-uv.getY(i))*10)*4
        if(cell===21)color.setXYZ(i,color.getX(i)*lacquer.r,color.getY(i)*lacquer.g,color.getZ(i)*lacquer.b)
      }
      m.material=new T.MeshStandardMaterial({vertexColors:true,map:source.map,roughness:.535,side:T.DoubleSide})
    }else if(source.transparent){
      m.material=new T.MeshStandardMaterial({color:0x668287,roughness:.225,transparent:true,depthWrite:false,opacity:.425,side:T.DoubleSide})
    }
  })
  return car
}

async function street(){
  const [city,road]=await Promise.all([loadCity(),new T.TextureLoader().loadAsync(assetUrl('texture/road_diff.jpg')),loadFootprints()])
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(56,width/height,.085,195)
  scene.background=new T.Color(0xb5d5e1)
  scene.fog=new T.FogExp2(0xbbcacd,.011)
  const p=city.spawn(),right=new T.Vector3(Math.cos(p.yaw),0,-Math.sin(p.yaw))
  const world=(x,y,z)=>new T.Vector3(p.x-z*Math.sin(p.yaw),y,p.z-z*Math.cos(p.yaw)).addScaledVector(right,x)
  const buildings=createBuildings(scene,city)
  city.buildingQuality='Performance'
  // Finish the queue before either backend starts timing.
  for(let i=0;i<64;i++)buildings(0,0,false,p)
  const common=new Map()
  for(const m of scene.children.slice()){
    if(m.material?.isShaderMaterial){scene.remove(m);continue}
    if(!m.material)continue
    const src=m.material
    if(!common.has(src))common.set(src,new T.MeshLambertMaterial({
      vertexColors:true,map:src.map,alphaTest:src.alphaTest,side:src.side
    }))
    m.material=common.get(src)
  }
  const build=districtMesh(city,p)
  let part
  do part=build.next();while(!part.done)
  const {geo,sidewalk,markings,fittings}=part.value
  road.colorSpace=T.SRGBColorSpace;road.wrapS=road.wrapT=T.RepeatWrapping;road.repeat.set(73,73)
  const streets=new T.Mesh(geo,new T.MeshStandardMaterial({color:0xababaf,map:road,roughness:.88}))
  streets.rotation.x=-Math.PI/2
  scene.add(streets,new T.Mesh(sidewalk,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})),
    new T.Mesh(markings,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})),
    new T.Mesh(fittings,utilityMaterial()))
  const light=new T.DirectionalLight(0xffdda4,2.57)
  light.position.set(-5,9,4)
  scene.add(light,new T.HemisphereLight(0xf4f6ff,0xeecfbb,1.73))
  const vehicles=[
    ['bike',0xc21f16,0,2.4],['rickshaw',0x803468,-.36,8.5],
    ['bus',0x126348,3.91,13],['cng',0x167342,.27,18],
    ['sedan',0x2a597d,3.61,24],['bike',0xe8e3d7,2.12,17]
  ].map(([type,paint,x,z])=>{
    const car=portableVehicle(type,paint)
    car.position.copy(world(x,0,z))
    car.rotation.y=p.yaw+(x>2?Math.PI:0)
    scene.add(car)
    return car
  })
  function sample(t){
    cam.position.copy(world(Math.sin(t*Math.PI*2)*.69,2.27+.19*Math.sin(t*Math.PI*2),-2.69+.65*Math.cos(t*Math.PI*2)))
    cam.lookAt(world(.91,1.48,6.7))
    vehicles.forEach(car=>car.userData.animate(0,t,false))
  }
  sample(0)
  return {scene,cam,sample}
}

async function backend(preferGPU){
  const canvas=document.createElement('canvas')
  document.body.replaceChildren(canvas)
  const options={canvas,antialias:false,alpha:false,powerPreference:'high-performance'}
  if(preferGPU&&navigator.gpu){
    let candidate
    try{
      const {WebGPURenderer}=await import('three/webgpu')
      candidate=new WebGPURenderer(options)
      await candidate.init()
      if(candidate.backend?.isWebGPUBackend)
        return {renderer:candidate,api:'WebGPU',sync:()=>candidate.backend.device.queue.onSubmittedWorkDone()}
      candidate.dispose()
    }catch(err){
      candidate?.dispose()
      console.warn('WebGPU unavailable',err)
    }
    // Canvas context type is fixed after the first successful getContext.
    // Replace it before trying the WebGL path.
    options.canvas=document.createElement('canvas')
    canvas.replaceWith(options.canvas)
  }
  const renderer=new T.WebGLRenderer({...options,preserveDrawingBuffer:true})
  const gl=renderer.getContext(),pixel=new Uint8Array(4)
  return {renderer,api:'WebGL2',sync:()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)}
}

export async function compareOldDhaka({preferGPU=true,batches=9,frames=12}={}){
  const {scene,cam,sample}=await street()
  const init=time(),{renderer,api,sync}=await backend(preferGPU)
  renderer.setSize(width,height)
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.08
  const draw=t=>{sample(t);renderer.render(scene,cam)}
  if(api==='WebGPU')await renderer.compileAsync(scene,cam)
  draw(0)
  await sync()
  const firstFrame=round(time()-init)
  // One complete traversal warms all visible material + geometry pairs.
  for(let i=0;i<18;i++)draw(i/18)
  await sync()
  const samples=[]
  for(let j=0;j<batches;j++){
    await nextPaint()
    const start=time()
    for(let i=0;i<frames;i++)draw((j*frames+i)/(frames*batches))
    await sync()
    samples.push(round((time()-start)/frames))
  }
  renderer.info.reset()
  draw(0)
  await sync()
  const sorted=samples.slice().sort((a,b)=>a-b)
  const info=renderer.info.render
  return {requested:preferGPU?'WebGPU':'WebGL2',api,width,height,framesPerBatch:frames,
    firstFrameMs:firstFrame,medianMs:sorted[Math.floor(sorted.length/2)],batchesMs:samples,
    triangles:info.triangles,calls:info.drawCalls??info.calls}
}
