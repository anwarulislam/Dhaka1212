import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {createShaderWarmup} from '../src/shader-warmup.js'

// Enough of a renderer to follow what is linked, when and for which pass.
function rig({parallel=true}={}){
  const scene=new T.Scene(),calls=[],info={programs:[]}
  scene.fog=new T.FogExp2(0x888888,.01)
  let target=null
  const program=key=>({key,linked:false,uniforms:0,isReady(){return this.linked},getUniforms(){this.uniforms++},getAttributes(){this.uniforms++}})
  const renderer={info,extensions:{has:name=>name==='KHR_parallel_shader_compile'&&parallel},
    getContext:()=>({isContextLost:()=>r.lost}),getRenderTarget:()=>target,setRenderTarget:t=>{target=t},
    compile(mesh,cam,world){
      const key=[mesh.material.type,mesh.material.name,!!mesh.isInstancedMesh,!!world.fog,!!target].join()
      calls.push({mesh,key})
      if(!info.programs.some(p=>p.key===key))info.programs.push(program(key))
    }}
  const r={scene,renderer,calls,info,lost:false,get target(){return target}}
  return r
}
const box=(name,instanced)=>{const m=new T.MeshLambertMaterial({name}),g=new T.BoxGeometry();return instanced?new T.InstancedMesh(g,m,2):new T.Mesh(g,m)}

test('variants are linked one per frame after the street appears, each for its own pass',()=>{
  const r=rig(),fog=r.scene.fog
  let offscreen=true
  const first=()=>[[box('paint')],[box('shade'),true],[box('paint')]]
  const warm=createShaderWarmup(r.renderer,r.scene,null,()=>offscreen,first)
  // Indoors has other lights, so nothing is asked for there.
  warm.frame(false);assert.equal(r.calls.length,0)
  for(let i=1;i<=3;i++){warm.frame();assert.equal(r.calls.length,i)}
  assert.deepEqual(r.calls.map(c=>c.key),['MeshLambertMaterial,paint,false,true,true','MeshLambertMaterial,shade,false,false,true','MeshLambertMaterial,paint,false,true,true'])
  assert.equal(r.scene.fog,fog);assert.equal(r.target,null)
  assert.equal(warm.pending,2)
  warm.frame();assert.equal(warm.pending,2,'still linking')
  for(const p of r.info.programs)p.linked=true
  warm.frame();warm.frame();warm.frame()
  assert.equal(warm.pending,0)
  // Reading locations early slowed down every later frame in Chrome.
  assert.deepEqual(r.info.programs.map(p=>p.uniforms),[0,0])
  // Performance draws straight to the canvas: once more for that, not again.
  offscreen=false
  for(let i=0;i<9;i++)warm.frame()
  offscreen=true
  for(let i=0;i<9;i++)warm.frame()
  assert.equal(r.calls.length,6)
  assert.equal(r.calls[3].key,'MeshLambertMaterial,paint,false,true,false')
  assert.equal(r.calls[4].key,'MeshLambertMaterial,shade,false,false,true')
})

test('a model waits for its own shaders, but never longer than the limit',async()=>{
  const r=rig(),warm=createShaderWarmup(r.renderer,r.scene,null,()=>true,()=>[])
  const model=new T.Group(),wall=box('a');model.add(wall,wall.clone(),box('a'),box('b',true))
  let shown=false
  const ready=warm.ready(model,60000).then(()=>{shown=true})
  const turn=async()=>{warm.frame(false);await null;await null}
  for(let i=0;i<6;i++)await turn()
  assert.equal(r.calls.length,3);assert.equal(shown,false)
  for(const p of r.info.programs)p.linked=true
  await turn();assert.equal(shown,false)
  await turn();await ready;assert.equal(shown,true)
  await warm.ready(new T.Group())
  // The second visit finds everything linked and does not wait a single frame.
  await warm.ready(model,60000);assert.equal(warm.pending,0)
  model.add(box('c'))
  // No frame is drawn at all, as behind a menu.
  const start=performance.now()
  await warm.ready(model,40)
  assert.ok(performance.now()-start<2000)
})

test('without background linking nothing is asked for early',async()=>{
  const r=rig({parallel:false}),warm=createShaderWarmup(r.renderer,r.scene,null,()=>true,()=>[[box('paint')]])
  for(let i=0;i<5;i++)warm.frame()
  await warm.ready(box('model'))
  assert.equal(r.calls.length,0)
})

test('a lost graphics context is left alone',()=>{
  const r=rig(),warm=createShaderWarmup(r.renderer,r.scene,null,()=>true,()=>[[box('paint')]])
  r.lost=true;warm.frame();assert.equal(r.calls.length,0)
  r.lost=false;warm.frame();assert.equal(r.calls.length,1)
})

test('a failing compile leaves the scene and the target as they were',()=>{
  const r=rig(),fog=r.scene.fog
  r.renderer.compile=()=>{throw Error('lost')}
  const warm=createShaderWarmup(r.renderer,r.scene,null,()=>true,()=>[[box('shade'),true]])
  assert.throws(()=>warm.frame(),/lost/)
  assert.equal(r.scene.fog,fog);assert.equal(r.target,null)
})
