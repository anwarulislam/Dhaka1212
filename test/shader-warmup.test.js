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

test('pictures go to the graphics card one a frame before the model is shown, and once',async()=>{
  for(const parallel of [true,false]){
    const r=rig({parallel}),sent=[],known=new Map()
    r.renderer.properties={get:m=>known.get(m)||{}};r.renderer.initTexture=m=>{sent.push(m);known.set(m,{__version:m.version})}
    const picture=()=>{const t=new T.Texture({width:4,height:4});t.needsUpdate=true;return t}
    const warm=createShaderWarmup(r.renderer,r.scene,null,()=>true,()=>[]),model=new T.Group(),wall=box('a'),empty=new T.Texture()
    wall.material.map=picture();wall.material.emissiveMap=empty;model.add(wall,wall.clone());model.userData.maps=[picture(),picture()]
    let shown=false
    const ready=warm.ready(model,60000).then(()=>{shown=true})
    for(let i=1;i<=3;i++){assert.equal(shown,false);warm.frame(false);assert.equal(sent.length,i)}
    for(let i=0;i<3;i++){for(const p of r.info.programs)p.linked=true;warm.frame(false)}
    await ready;assert.ok(shown);assert.equal(new Set(sent).size,3);assert.ok(!sent.includes(empty))
    await warm.ready(model,60000);assert.equal(warm.pending,0)
    // Thrown away and fetched again, it has to be sent again.
    known.delete(wall.material.map);const again=warm.ready(model,60000);warm.frame(false);await again;assert.equal(sent.length,4)
  }
})

test('a large picture goes in strips that cover it once, also when time runs out or it is thrown away',async t=>{
  globalThis.ImageBitmap=class{constructor(w,h){this.width=w;this.height=h}close(){this.width=this.height=0}}
  t.after(()=>{delete globalThis.ImageBitmap})
  const lab=()=>{
    const r=rig(),known=new Map(),sent=[],whole=[];let now=0
    t.mock.method(performance,'now',()=>now)
    Object.assign(r.renderer,{capabilities:{maxTextureSize:4096},properties:{get:m=>known.get(m)||{}},
      initTexture(m){whole.push([m,m.source.dataReady]);known.set(m,{__version:m.version})},
      copyTextureToTexture(from,to,box,at){assert.equal(from.image,to.image);assert.ok(!known.has(from),'a source the card knows is not sent');assert.equal(at.y,box.min.y);sent.push([box.min.y,box.max.y,to.generateMipmaps]);now+=1}})
    const picture=(w,h)=>{const m=new T.Texture(new ImageBitmap(w,h));m.needsUpdate=true;return m},model=new T.Group()
    return {...r,known,sent,whole,picture,model,warm:createShaderWarmup(r.renderer,r.scene,null,()=>true,()=>[])}
  }
  const a=lab(),big=a.picture(2048,1100);a.model.userData.maps=[big,a.picture(200,200)]
  const ready=a.warm.ready(a.model,60000)
  a.warm.frame();assert.equal(a.sent.length,2,'two strips fill the time of a frame')
  for(let i=0;i<3;i++)a.warm.frame();await ready
  assert.deepEqual(a.sent.map(s=>s.slice(0,2)),[[0,256],[256,512],[512,768],[768,1024],[1024,1100]])
  assert.deepEqual(a.sent.map(s=>s[2]),[false,false,false,false,true],'one set of small copies, at the end');assert.equal(big.generateMipmaps,true)
  assert.deepEqual(a.whole.map(w=>w[1]),[false,true]);assert.equal(big.source.dataReady,true)
  // The limit is over after the first frame: the rest follows at once.
  const b=lab();b.model.userData.maps=[b.picture(1024,2048)]
  const late=b.warm.ready(b.model,30);b.warm.frame();await late
  assert.equal(b.sent.at(-1)[1],2048);const all=b.sent.length;assert.equal(all,8);b.warm.frame();assert.equal(b.sent.length,all);assert.equal(b.warm.pending,0)
  // Gone again before it was complete.
  const c=lab(),lost=c.picture(1024,2048);c.model.userData.maps=[lost];const gone=c.warm.ready(c.model,60000)
  c.warm.frame();c.known.delete(lost);lost.image.close();c.warm.frame();await gone;assert.equal(c.sent.length,2)
})

test('strips are sent without asking the card for its settings, which would wait for it',async t=>{
  globalThis.ImageBitmap=class{constructor(w,h){this.width=w;this.height=h}}
  t.after(()=>{delete globalThis.ImageBitmap})
  let now=0;t.mock.method(performance,'now',()=>now)
  const r=rig(),known=new Map(),rows=[],set={},gl=r.renderer.getContext()
  Object.assign(gl,{UNPACK_ROW_LENGTH:'row',UNPACK_SKIP_ROWS:'skip',RGBA:'rgba',UNSIGNED_BYTE:'byte',TEXTURE_2D:'2d',pixelStorei(k,v){set[k]=v},small:0,generateMipmap(){this.small++},
    getParameter(){throw Error('asked')},texSubImage2D(target,level,x,y,w,h,format,type,image){assert.equal(set.skip,y);assert.equal(set.row,image.width);assert.equal(image.width,w);rows.push([y,y+h]);now+=1}})
  Object.assign(r.renderer,{getContext:()=>gl,capabilities:{maxTextureSize:4096},properties:{get:m=>known.get(m)||{}},state:{activeTexture(){},bindTexture(a,b){assert.equal(b,'here')},unbindTexture(){}},
    initTexture(m){known.set(m,{__version:m.version,__webglTexture:'here'})},copyTextureToTexture(){throw Error('the slow way')}})
  const map=new T.Texture(new ImageBitmap(1024,700));map.needsUpdate=true
  const model=new T.Group();model.userData.maps=[map]
  const warm=createShaderWarmup(r.renderer,r.scene,null,()=>true,()=>[]),ready=warm.ready(model,60000)
  for(let i=0;i<3;i++)warm.frame();await ready
  assert.deepEqual(rows,[[0,256],[256,512],[512,700]]);assert.equal(gl.small,1);assert.equal(map.generateMipmaps,true)
  assert.equal(set.row,0);assert.equal(set.skip,0)
})

test('a shadow with a shader of its own is linked with its model, the way the shadow pass will ask',async()=>{
  const r=rig(),warm=createShaderWarmup(r.renderer,r.scene,null,()=>true,()=>[]),model=box('crowd'),shade=new T.MeshDepthMaterial()
  model.material.side=T.DoubleSide;model.castShadow=true;model.customDepthMaterial=shade
  const ready=warm.ready(model,60000)
  for(let i=0;i<5;i++){warm.frame();for(const p of r.info.programs)p.linked=true}
  await ready
  assert.equal(shade.side,T.DoubleSide);assert.equal(r.calls.length,2)
})
