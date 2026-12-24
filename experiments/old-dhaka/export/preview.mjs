import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'

// Render the standard GLB materials alone. The original game's bespoke
// animated shader passes are deliberately absent from this import test.
export async function preview(id,{camera:c,lights,environment:e},base){
  const scene=new T.Scene()
  const fixture=await new GLTFLoader().loadAsync(base+id+'.glb')
  scene.add(fixture.scene)
  const camera=new T.PerspectiveCamera(c.fovY,c.aspect,c.near,c.far)
  camera.position.fromArray(c.position)
  camera.quaternion.fromArray(c.quaternion)
  const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
  renderer.setSize(1600,900);renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=e.exposure;renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  document.body.appendChild(renderer.domElement)
  scene.background=new T.Color().fromArray(e.background||e.fog?.color||[1,1,1])
  if(e.fog)scene.fog=new T.FogExp2(new T.Color().fromArray(e.fog.color),e.fog.density)
  if(id==='street'){
    const sky=await new HDRLoader().loadAsync('/texture/sky.hdr')
    sky.mapping=T.EquirectangularReflectionMapping
    scene.environment=sky;scene.environmentIntensity=e.envIntensity
  }
  for(const source of lights){
    const l=new T[source.type]()
    l.color.fromArray(source.color);l.position.fromArray(source.position);l.intensity=source.intensity
    if(l.isHemisphereLight){l.position.set(0,1,0);l.groundColor.fromArray(source.groundColor)}
    if(l.isDirectionalLight){
      const range=id==='street'?25:6
      l.position.fromArray(source.direction).multiplyScalar(-80)
      Object.assign(l.shadow.camera,{left:-range,right:range,top:range,bottom:-range,near:1,far:180})
      l.shadow.camera.updateProjectionMatrix()
      l.shadow.mapSize.set(2048,2048);l.shadow.normalBias=.018;l.shadow.bias=-.0004
      l.castShadow=true
    }
    if(l.isPointLight){l.distance=source.distance;l.decay=source.decay}
    scene.add(l)
  }
  const counts=prepareMeshes(scene)
  renderer.render(scene,camera)
  return counts
}

export function prepareMeshes(scene){
  const counts={vertices:0,triangles:0,materials:0}
  scene.traverse(o=>{
    if(!o.isMesh)return
    const {position,normal,uv,color}=o.geometry.attributes
    if(!position||!color||!normal||!uv||[normal,color,uv].some(a=>a.count!==position.count))throw Error('Missing attributes')
    o.castShadow=!o.material.transparent
    o.receiveShadow=true
    if(o.material.map)o.material.map.anisotropy=8
    counts.materials++
    counts.vertices+=position.count
    counts.triangles+=o.geometry.index.count/3
  })
  return counts
}

export {T,GLTFLoader}
