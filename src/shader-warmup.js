import * as T from 'three'
import {heroMaterial} from './vehicle-detail.js'
import {vehicleMaterial} from './vehicles.js'

// Tiny meshes that need the same shaders as traffic which is not in the first
// view of a street: a painted bus, a detailed bike and its rider, a parked
// row. They are never drawn or uploaded. [mesh, whether it is for the shadows]
function standIns(){
  const points=n=>new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(9),n))
  const flat=points(3),bent=points(3),tucked=points(3),map=new T.Texture()
  for(const geo of [flat,bent,tucked]){
    geo.setAttribute('normal',geo.attributes.position);geo.setAttribute('color',geo.attributes.position)
    geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(6),2))
  }
  // The rider's tuck and planted foot, as in vehicles.js.
  tucked.morphAttributes.position=[flat.attributes.position]
  bent.morphAttributes.position=bent.morphAttributes.normal=[flat.attributes.position,flat.attributes.position]
  const finish=heroMaterial(vehicleMaterial(),0xc92327)
  const row=material=>new T.InstancedMesh(flat,material,1)
  const lit=new T.MeshStandardMaterial(),tinted=row(lit)
  tinted.setColorAt(0,new T.Color())
  const livery=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,side:T.FrontSide})
  // Shadows of single-sided things are drawn from the back.
  return [
    [new T.Mesh(flat,livery)],
    [new T.Mesh(flat,new T.MeshDepthMaterial({side:T.BackSide})),true],
    [new T.Mesh(bent,finish)],
    [new T.Mesh(bent,new T.MeshDepthMaterial({map,side:T.DoubleSide})),true],
    [new T.Mesh(tucked,new T.MeshDepthMaterial({map,side:T.DoubleSide})),true],
    [row(finish)],
    [tinted]
  ]
}

// three.js links a shader when something is first drawn with it, and the game
// stands still meanwhile. Ask for it earlier instead and let the driver link
// in the background: one mesh per frame, once the street is on the screen.
export function createShaderWarmup(renderer,scene,cam,offscreen,first=standIns){
  // Without this extension asking early would only move the wait.
  const parallel=renderer.extensions.has('KHR_parallel_shader_compile')
  const pass=new T.WebGLRenderTarget(1,1),wanted=[],linking=[],paths=new Set(),shown=new Set()
  let meshes
  function link(mesh,shadow){
    const {fog}=scene,known=new Set(renderer.info.programs),target=renderer.getRenderTarget()
    try{
      // The shadow pass knows no fog. The output of a shader depends on
      // whether it draws to a buffer or straight to the canvas.
      if(shadow)scene.fog=null
      renderer.setRenderTarget(shadow||offscreen()?pass:null)
      renderer.compile(mesh,cam,scene)
    }finally{scene.fog=fog;renderer.setRenderTarget(target)}
    return renderer.info.programs.filter(p=>!known.has(p))
  }
  const finish=group=>{if(group&&!--group.left)group.done()}
  // Meshes alike in these ways share a shader.
  const kind=mesh=>[offscreen(),...[mesh.material].flat().map(m=>m.uuid),!!mesh.isInstancedMesh,!!mesh.instanceColor,!!mesh.isSkinnedMesh,...Object.keys(mesh.geometry.attributes),
    ...Object.keys(mesh.geometry.morphAttributes)].join()
  return {
    get pending(){return wanted.length+linking.length},
    // Call after each frame. Rooms have lights of their own, so the traffic
    // waits until the view is of a street.
    frame(street=true){
      if(!parallel||renderer.getContext().isContextLost())return
      const path=offscreen()
      if(street&&!paths.has(path)){
        paths.add(path)
        for(const [mesh,shadow] of meshes??=first())wanted.push({mesh,shadow})
      }
      const i=linking.findIndex(l=>l.program.isReady())
      if(i>=0){
        // Leave the program alone until its first draw, which reads the
        // locations and reports link errors as ever. Reading them here made
        // each later frame 0.3 ms slower in Chrome, with the same draw calls.
        finish(linking.splice(i,1)[0].group)
      }
      if(!wanted.length)return
      const {mesh,shadow,group}=wanted.shift()
      for(const program of link(mesh,shadow)){
        if(group)group.left++
        linking.push({program,group})
      }
      finish(group)
    },
    // Resolves once a model can be shown without waiting for its shaders, and
    // in any case after `limit` ms: a slow driver must not hold a place back.
    ready(root,limit=700){
      if(!parallel)return Promise.resolve()
      return new Promise(done=>{
        const kinds=new Map()
        root.traverse(mesh=>{if(mesh.isMesh&&!shown.has(kind(mesh)))kinds.set(kind(mesh),mesh)})
        // On a second visit everything is there already.
        if(!kinds.size)return done()
        const timer=setTimeout(done,limit),group={left:kinds.size,done(){
          clearTimeout(timer)
          for(const k of kinds.keys())shown.add(k)
          done()
        }}
        for(const mesh of kinds.values())wanted.push({mesh,group})
      })
    }
  }
}
