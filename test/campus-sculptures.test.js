import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import * as T from 'three'
import {drawSculpture,placeSculpture,plainShape,sculptures} from '../src/campus-sculptures.js'
import {assembleSculpture,grainInUse} from '../src/campus-sculptures-stone.js'
import {drawFoot,footMesh,foots} from '../src/campus-sculptures-plinth.js'
import {compileSite} from '../src/landmark-kit.js'

const names=Object.keys(sculptures),fileOf=name=>new URL('../public/'+sculptures[name].file,import.meta.url)
const tick=()=>new Promise(done=>setTimeout(done))

// The real files, unpacked with the decoder that ships with the game.
const draco=await (async()=>{
  const source=readFileSync(new URL('../node_modules/three/examples/jsm/libs/draco/gltf/draco_decoder.js',import.meta.url),'utf8'),box={exports:{}}
  new Function('module','exports','require','__dirname','__filename',source)(box,box.exports,()=>({}),'','')
  return new Promise(done=>{const m=(box.exports.default||box.exports)({onModuleLoaded:q=>done(q)});m?.then?.(q=>done(q))})
})()
function open(name){
  const file=readFileSync(fileOf(name)),long=file.readUInt32LE(12),json=JSON.parse(file.subarray(20,20+long)),bin=file.subarray(28+long)
  const pack=json.meshes[0].primitives[0].extensions.KHR_draco_mesh_compression,view=json.bufferViews[pack.bufferView]
  const data=bin.subarray(view.byteOffset||0,(view.byteOffset||0)+view.byteLength),decoder=new draco.Decoder(),mesh=new draco.Mesh()
  assert.ok(decoder.DecodeArrayToMesh(new Int8Array(data),data.length,mesh).ok(),name)
  const geometry=new T.BufferGeometry(),n=mesh.num_points()
  for(const [key,id] of Object.entries(pack.attributes)){
    const a=decoder.GetAttributeByUniqueId(mesh,id),out=new draco.DracoFloat32Array(),parts=a.num_components()
    decoder.GetAttributeFloatForAllPoints(mesh,a,out)
    geometry.setAttribute({POSITION:'position',NORMAL:'normal',TEXCOORD_0:'uv',COLOR_0:'color'}[key]||key.toLowerCase(),new T.BufferAttribute(Float32Array.from({length:n*parts},(_,i)=>out.GetValue(i)),parts))
  }
  const index=new Uint32Array(mesh.num_faces()*3),face=new draco.DracoInt32Array()
  for(let i=0;i<mesh.num_faces();i++){decoder.GetFaceFromMesh(mesh,i,face);for(let k=0;k<3;k++)index[i*3+k]=face.GetValue(k)}
  geometry.setIndex(new T.BufferAttribute(index,1))
  const scene=new T.Group(),o=new T.Mesh(geometry,new T.MeshBasicMaterial());o.name=name;scene.add(o)
  return {scene,json,geometry}
}
const models=Object.fromEntries(names.map(name=>[name,open(name)]))
const box=g=>new T.Box3().setFromBufferAttribute(g.attributes.position)

test('each sculpture is one small file with one mesh',()=>{
  for(const name of names){
    const {json,geometry}=models[name],bytes=statSync(fileOf(name)).size
    assert.ok(bytes<=350*1024,name+' '+bytes+' bytes')
    assert.equal(json.meshes.length,1,name);assert.equal(json.meshes[0].primitives.length,1,name)
    // No pictures, so there is nothing in it that came from a photograph.
    assert.ok(!json.images?.length&&!json.textures?.length,name)
    for(const node of json.nodes)assert.ok(!node.translation&&!node.rotation&&!node.scale&&!node.matrix,name)
    assert.ok(geometry.index.count/3<=45000,name+' '+geometry.index.count/3+' triangles')
    assert.ok(geometry.index.count/3<=sculptures[name].triangles,name)
  }
})

test('it stands in the middle of its plinth and is as large as it says',()=>{
  for(const name of names){
    const {geometry}=models[name],b=box(geometry),{size,radius}=sculptures[name],s=b.getSize(new T.Vector3()).toArray(),p=geometry.attributes.position
    s.forEach((q,i)=>assert.ok(Math.abs(q-size[i])<.06,name+' '+'xyz'[i]+' '+q.toFixed(2)+' m, stated '+size[i]))
    // The rim goes a little below the edge of the plinth, never deep into it.
    assert.ok(b.min.y>-.13&&b.min.y<.02,name+' '+b.min.y)
    let widest=0
    for(let i=0;i<p.count;i++)if(p.getY(i)<.4)widest=Math.max(widest,Math.hypot(p.getX(i),p.getZ(i)))
    assert.ok(widest<=radius+.02,name+' needs '+widest.toFixed(2)+' m')
  }
  // Published for Aparajeyo Bangla: figures of 12 feet, 3.66 m.
  const top=box(models.aparajeyo.geometry).max.y
  assert.ok(top>3.6&&top<4.15,'top '+top)
})

test('its surface is lit from outside and carries sensible measures',()=>{
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),n=new T.Vector3(),q=new T.Vector3()
  for(const name of names){
    const {geometry:{index,attributes:{position,normal,uv,color}}}=models[name]
    let along=0,volume=0
    for(let i=0;i<index.count;i+=3){
      a.fromBufferAttribute(position,index.getX(i));b.fromBufferAttribute(position,index.getX(i+1));c.fromBufferAttribute(position,index.getX(i+2));n.set(0,0,0);for(let k=0;k<3;k++)n.add(q.fromBufferAttribute(normal,index.getX(i+k)))
      volume+=a.dot(b.clone().cross(c))/6;if(b.sub(a).cross(c.sub(a)).dot(n)>0)along++
    }
    assert.ok(volume>1,name+' is turned inside out')
    assert.ok(along/(index.count/3)>.97,name+' '+along/(index.count/3))
    for(let i=0;i<uv.count;i+=7)assert.ok(uv.getX(i)>-.01&&uv.getX(i)<1.01&&uv.getY(i)>-.01&&uv.getY(i)<1.01,name)
    for(let i=0;i<color.count;i+=7)assert.ok(color.getX(i)>.01&&color.getX(i)<=1.001,name)
  }
})

test('the plain shape has the same outline for a fraction of the triangles',()=>{
  for(const name of names){
    const list=plainShape(name),b=new T.Box3(),m=box(models[name].geometry)
    assert.ok(list.length>200&&list.length<2500,name+' '+list.length)
    assert.equal(plainShape(name),list,'made once')
    for(const t of list){for(const q of t.slice(0,3))b.expandByPoint(new T.Vector3(...q));assert.ok(t[3]>=0&&t[3]<=0xffffff)}
    for(const side of ['min','max'])assert.ok(b[side].distanceTo(m[side])<.45,name+' '+side+' '+b[side].toArray().map(q=>q.toFixed(2)))
  }
})

test('from far away it is part of the one mesh of its site',()=>{
  const at={u:2,v:5,y:1.8,yaw:1.1}
  const chunk=compileSite({name:'x',x:0,z:0,yaw:0,w:30,d:30,build:b=>drawSculpture(b,'raju',at)}),meshes=[]
  chunk.node.traverse(o=>o.isMesh&&meshes.push(o))
  assert.equal(meshes.length,1)
  const b=new T.Box3().setFromObject(chunk.node),c=b.getCenter(new T.Vector3())
  assert.ok(Math.hypot(c.x-2,c.z-5)<.6&&b.min.y>1.6&&b.max.y<5.3,JSON.stringify(b))
  chunk.dispose()
})

function stand(load,name='raju',before={}){
  const node=new T.Group(),chunk={node,...before},shown=[]
  const visit=placeSculpture(chunk,name,{u:3,v:-4,y:2,yaw:.5,ready:async o=>shown.push(o)},load)
  return {chunk,node,visit,shown,go:(d,quality='High')=>chunk.focus([3+d,-4],quality)}
}
const fake=()=>{
  const root=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial()),m={root,gone:0,level:null,quality:q=>m.level=q,dispose:()=>m.gone++}
  return m
}

test('the model comes when somebody is near and goes when they leave',async()=>{
  const made=[],told=[],s=stand(async()=>(made.push(fake()),made.at(-1)),'raju',{focus:(at,q)=>told.push(q),dispose:()=>told.push('gone')})
  assert.ok(s.visit.plain.visible&&s.visit.plain.castShadow)
  assert.deepEqual([s.visit.plain.position.toArray(),s.visit.plain.rotation.y],[[3,2,-4],.5])
  s.go(150);await tick();assert.equal(made.length,0)
  s.go(40);s.go(38);await tick();await tick()
  assert.equal(made.length,1,'one download, however often the player moves')
  const {root}=made[0]
  assert.ok(s.node.children.includes(root)&&!s.visit.plain.visible,'one of the two is seen, never both')
  assert.deepEqual([root.position.toArray(),root.rotation.y,root.castShadow,made[0].level],[[3,2,-4],.5,true,'High'])
  assert.deepEqual(s.shown,[root],'its shader is there before it is hung up')
  s.go(20,'Performance');assert.equal(made[0].level,'Performance')
  // A few steps back over the edge change nothing.
  s.go(74);assert.ok(!s.visit.plain.visible)
  s.go(95);assert.ok(s.visit.plain.visible&&!s.node.children.includes(root)&&made[0].gone===1)
  s.go(30);await tick();await tick();assert.equal(made.length,2)
  let freed=0;s.visit.plain.geometry.addEventListener('dispose',()=>freed++)
  s.chunk.dispose();assert.deepEqual([made[1].gone,freed,s.node.children.length],[1,1,0])
  // What was on the site before still hears everything.
  assert.deepEqual([told.at(-1),told.filter(q=>q==='gone').length,told.length],['gone',1,8])
})

test('without the file the plain shape stays',async()=>{
  const warn=console.warn;let tries=0,said=0;console.warn=()=>said++
  try{
    const s=stand(async()=>{tries++;throw Error('offline')})
    for(let i=0;i<8;i++){s.go(10);await tick()}
    assert.equal(tries,3);assert.equal(said,3)
    assert.ok(s.visit.plain.visible&&s.node.children.length===2,'the plain shape and its base')
    s.chunk.dispose()
  }finally{console.warn=warn}
})

test('leaving in the middle of the download keeps nothing',async()=>{
  let give;const m=fake(),s=stand(()=>new Promise(done=>give=done))
  s.go(10);await tick();s.chunk.dispose();give(m);await tick();await tick()
  assert.deepEqual([m.gone,s.node.children.length],[1,0])
  let give2;const m2=fake(),s2=stand(()=>new Promise(done=>give2=done))
  s2.go(10);await tick();s2.go(200);give2(m2);await tick();await tick()
  assert.ok(m2.gone===1&&s2.visit.plain.visible&&!s2.visit.model)
  s2.chunk.dispose()
})

test('the finished surface is one draw call and gives its grain back',()=>{
  assert.equal(grainInUse(),0)
  const all=names.map(name=>{
    const {scene,geometry}=models[name],m=assembleSculpture(name,scene)
    assert.ok(m.root.isMesh&&!Array.isArray(m.root.material)&&m.root.geometry===geometry,name)
    assert.ok(m.root.receiveShadow&&m.root.material.vertexColors,name)
    let gone=0;geometry.addEventListener('dispose',()=>gone++)
    m.quality('Performance');m.quality('Ultra')
    return ()=>{m.dispose();assert.equal(gone,1,name)}
  })
  assert.ok(grainInUse()>0)
  for(const away of all)away()
  assert.equal(grainInUse(),0)
})

test('the bases of the two groups have eight sides and name the sculptors',()=>{
  const draw=(name,distant)=>{
    const round=[],words=[]
    drawFoot({distant,cyl:(...c)=>round.push(c),with:(x,y,z,a,make)=>make(),sign:(x,y,z,w,h,text)=>words.push(text)},name)
    return {round,words:words.join(' ')}
  }
  for(const name of ['raju','aparajeyo']){
    const p=foots[name],{round,words}=draw(name,false),far=draw(name,true)
    // What throws the shadow stands inside what is seen, eight-sided like it.
    assert.deepEqual([round.length,far.round.length,round[0][7],far.words],[1,1,8,''])
    assert.ok(words.includes(sculptures[name].by.en.split(',')[0])&&words.includes(sculptures[name].by.bn.split(',')[0]),words)
    const f=footMesh(name),{position,normal,uv}=f.mesh.geometry.attributes
    assert.ok(f.mesh.isMesh&&!f.root.isMesh&&!f.mesh.castShadow&&f.mesh.geometry.index.count/3<900)
    for(let i=0;i<position.count;i++){
      const [x,y,z]=[position.getX(i),position.getY(i),position.getZ(i)],r=p.wide+(p.narrow-p.wide)*(y-p.foot)/(p.top-p.foot)
      assert.ok(normal.getX(i)*x+normal.getZ(i)*z>0&&normal.getY(i)>0,'every side looks out and a little up')
      assert.ok(y>=p.foot-1e-6&&y<=p.top+1e-6&&Math.hypot(x,z)<r+.05&&Math.hypot(x,z)>r*Math.cos(Math.PI/8))
      assert.ok(uv.getX(i)<-5||uv.getX(i)>=0)
    }
    // The bed of the figures reaches the edge of the base and not beyond it by a step.
    assert.ok(Math.abs(sculptures[name].radius-p.narrow)<.1,name)
    f.dispose();assert.equal(grainInUse(),0)
  }
})

test('every sculpture names its sculptor',()=>{
  for(const name of names){
    const s=sculptures[name]
    for(const q of [s.bn,s.by.bn])assert.match(q,/^[ঀ-৿।,\s-]+$/u,name)
    for(const q of [s.en,s.by.en])assert.match(q,/^[\x20-\x7e]+$/,name)
  }
  assert.throws(()=>placeSculpture({node:new T.Group()},'nobody'),/nobody/)
})
