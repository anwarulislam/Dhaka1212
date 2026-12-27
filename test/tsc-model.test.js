import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import * as T from 'three'
import {readCity} from '../src/city.js'
import {sitesFor} from '../src/landmarks.js'
import {compileSite} from '../src/landmark-kit.js'
import {hall,seating,seats,toPlot,vault} from '../src/du-plan.js'
import {disposeHall,gap,hallModel,lampsFor,prepareHall,sceneOf} from '../src/tsc-model.js'
import {scenes} from '../src/tsc-model-lamps.js'
import {assembleHall} from '../src/tsc-model-hall.js'
import {showOf} from '../src/tsc-model-show.js'

// HALL_MODEL=<folder> looks at a new export before it is published.
const {HALL_MODEL}=process.env,folder=HALL_MODEL?pathToFileURL(HALL_MODEL+'/'):new URL('../public/dhaka/du/',import.meta.url)
const size=name=>statSync(new URL(name,folder)).size
const air=(dark=0,wet=0,power=1)=>new T.Vector3(dark,wet,power)

// The real file, unpacked with the decoder that ships with the game.
async function openModel(){
  const source=readFileSync(new URL('../node_modules/three/examples/jsm/libs/draco/gltf/draco_decoder.js',import.meta.url),'utf8')
  const box={exports:{}}
  new Function('module','exports','require','__dirname','__filename',source)(box,box.exports,()=>({}),'','')
  const draco=await new Promise(done=>{const m=(box.exports.default||box.exports)({onModuleLoaded:q=>done(q)});m?.then?.(q=>done(q))})
  const file=readFileSync(new URL('hall.glb',folder)),long=file.readUInt32LE(12),json=JSON.parse(file.subarray(20,20+long)),bin=file.subarray(28+long)
  const scene=new T.Group(),types={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}
  for(const node of json.nodes){
    if(node.mesh===undefined){
      const o=new T.Object3D();o.name=node.name;if(node.translation)o.position.fromArray(node.translation)
      o.userData=node.extras||{};scene.add(o);continue
    }
    const primitive=json.meshes[node.mesh].primitives[0],pack=primitive.extensions.KHR_draco_mesh_compression,view=json.bufferViews[pack.bufferView]
    const data=bin.subarray(view.byteOffset||0,(view.byteOffset||0)+view.byteLength),decoder=new draco.Decoder(),mesh=new draco.Mesh()
    assert.ok(decoder.DecodeArrayToMesh(new Int8Array(data),data.length,mesh).ok(),node.name)
    const geometry=new T.BufferGeometry(),n=mesh.num_points()
    for(const [name,id] of Object.entries(pack.attributes)){
      const a=decoder.GetAttributeByUniqueId(mesh,id),out=new draco.DracoFloat32Array(),parts=a.num_components()
      decoder.GetAttributeFloatForAllPoints(mesh,a,out)
      const list=Float32Array.from({length:n*parts},(_,i)=>out.GetValue(i))
      geometry.setAttribute({POSITION:'position',NORMAL:'normal',TEXCOORD_0:'uv',TEXCOORD_1:'uv1',COLOR_0:'color'}[name]||name.toLowerCase(),new T.BufferAttribute(list,parts))
    }
    const index=new Uint32Array(mesh.num_faces()*3),face=new draco.DracoInt32Array()
    for(let i=0;i<mesh.num_faces();i++){decoder.GetFaceFromMesh(mesh,i,face);for(let k=0;k<3;k++)index[i*3+k]=face.GetValue(k)}
    geometry.setIndex(new T.BufferAttribute(index,1))
    const o=new T.Mesh(geometry,new T.MeshBasicMaterial());o.name=node.name
    if(node.translation)o.position.fromArray(node.translation)
    if(node.scale)o.scale.fromArray(node.scale)
    scene.add(o)
  }
  scene.updateMatrixWorld(true)
  assert.ok(types[5126])
  return scene
}
const scene=await openModel(),part=name=>scene.getObjectByName(name)
const inside=['hall','stage','foyer','detail','curtain_l','curtain_r','screen','glass'].map(part)
const v=new T.Vector3()
function points(mesh,visit){
  const p=mesh.geometry.attributes.position
  for(let i=0;i<p.count;i++)visit(v.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld))
}
const ray=new T.Raycaster()
const hits=(from,to,meshes=inside)=>{
  const a=new T.Vector3(...from),d=new T.Vector3(...to).sub(a),l=d.length()
  ray.set(a,d.normalize());ray.near=0;ray.far=l
  return ray.intersectObjects(meshes,false)
}

test('the auditorium is small enough to stream',()=>{
  const all=low=>size('hall.glb')+size('hall-'+(low?1024:2048)+'.webp')+['day','house','stage'].reduce((n,k)=>n+size('light-'+k+'-'+(low?512:1024)+'.webp'),0)
  assert.ok(all(false)<1.6e6,all(false)+' bytes')
  assert.ok(all(true)<all(false)*.75,all(true)+' bytes on Performance')
  const count=m=>m.geometry.index.count/3
  let total=0
  for(const m of scene.children)if(m.isMesh&&!m.name.startsWith('PROTO_'))total+=count(m)
  assert.ok(count(part('PROTO_seat'))<=700)
  assert.ok(count(part('PROTO_seat_far'))<60)
  // Even if every chair were the detailed one.
  assert.ok(total+seats.length*count(part('PROTO_seat'))+10*count(part('PROTO_blades'))<160000)
})

test('nothing sticks out of the vault or into the city',()=>{
  for(const mesh of inside)points(mesh,p=>{
    assert.ok(p.y<vault(p.x)+.012,`${mesh.name} ${p.toArray()}`)
    assert.ok(p.y>-.03&&Math.abs(p.x)<hall.radius&&p.z>hall.stage.back-.15&&p.z<hall.gable+.2,`${mesh.name} ${p.toArray()}`)
  })
  // The front stays under its arch, and the name on its canopy.
  points(part('front'),p=>{
    assert.ok(p.z>hall.gable-.05&&p.z<hall.canopy.to+.05,p.toArray())
    if(p.z<hall.gable+.6)assert.ok(p.y<vault(p.x)+.05,p.toArray())
    else assert.ok(p.y>hall.canopy.height&&p.y<hall.canopy.height+1&&Math.abs(p.x)<4.1,p.toArray())
  })
})

test('feet meet the floor that is drawn',()=>{
  const site=sitesFor(readCity(JSON.parse(readFileSync('public/dhaka/streets.json')))).find(s=>s.id==='tsc')
  const {blocks}=compileSite(site,false),floors=['hall','stage','foyer'].map(part)
  let seen=0
  const check=(x,z,from,to)=>{
    const walk=blocks.height(...toPlot(x,z),from,.05)
    if(walk===null)return
    const hit=hits([x,walk+.5,z],[x,walk-.6,z],floors)[0]
    assert.ok(hit,`no floor at ${x}, ${z}`)
    assert.ok(Math.abs(hit.point.y-walk)<=to,`${x}, ${z}: drawn ${hit.point.y.toFixed(3)}, walked ${walk.toFixed(3)}`)
    seen++
  }
  for(const x of [-9.4,-8.6,-.5,0,.5,8.6])for(let z=-5;z<12.8;z+=.7)check(x,z,0,.045)
  for(let x=-9;x<=9;x+=.9)for(const z of [15,15.6,16.4])check(x,z,0,.045)
  // On the stage, between the furniture, the cables and the microphone.
  for(const [x,z] of [[-6.6,-12.3],[-6.6,-13.4],[-1.2,-11.6],[1.2,-11.8],[3,-11.8],[-2.4,-13.4],[2.4,-13.8],[6.6,-12.6]])check(x,z,hall.stage.height,.045)
  assert.ok(seen>120,seen+' places')
})

test('doors, aisles and the front of the stage stay open',()=>{
  for(const [z,doors,height] of [[hall.inner,hall.doors.inner,hall.doors.innerHeight],[hall.gable-.1,hall.doors.street,hall.doors.height]])
    for(const d of doors)for(let x=-d.w/2+.12;x<d.w/2-.1;x+=.22)for(let y=.12;y<height-.12;y+=.3)
      assert.equal(hits([d.x+x,y,z-.25],[d.x+x,y,z+.25]).length,0,`door ${d.x} at ${x}, ${y}`)
  for(let x=-5.1;x<=5.1;x+=.6)for(let y=1.75;y<4.9;y+=.5)
    assert.equal(hits([x,y,-8.8],[x,y,-9.85]).length,0,`stage opening at ${x}, ${y}`)
  for(const x of [-9.7,-9,-8.4,-.6,0,.6,8.4,9,9.7])for(let z=-6.2;z<9;z+=.35)
    assert.equal(hits([x,1.9,z],[x,.07,z]).length,0,`aisle at ${x}, ${z}`)
})

test('people sit on the chairs, not in them',()=>{
  const chair=part('PROTO_seat'),tops=[]
  for(let z=-.2;z<.12;z+=.02)for(const x of [-.15,.02,.15]){const hit=hits([x,seating.height+.3,z],[x,.1,z],[chair])[0];if(hit)tops.push(hit.point.y)}
  // A shallow curve, never higher than where the bodies of the crowd rest.
  assert.ok(tops.length>30&&Math.max(...tops)<=seating.height+.005&&Math.min(...tops)>seating.height-.035,Math.min(...tops)+' to '+Math.max(...tops))
  points(chair,p=>assert.ok(p.y>-.004&&p.y<=seating.back+.02&&Math.abs(p.x)<seating.gap/2+.02&&Math.abs(p.z)<.31,p.toArray()))
})

test('the lamps follow the programme, the day and the mains',()=>{
  const sum=a=>a[0]+a[1]+a[2],at=(kind,sky)=>lampsFor({kind,air:sky})
  const talk=at('debate',air()),evening=at('poetry',air(1)),empty=at(null,air(1)),cut=at('debate',air(1,0,0)),noon=at('debate',air(0,0,0))
  assert.ok(sum(talk.day)>4&&sum(talk.house)>5)
  assert.ok(sum(evening.house)<sum(talk.house)*.6&&sum(evening.house)>sum(talk.house)*.35,'the house is dimmed, not dark')
  assert.ok(evening.a[2]>evening.a[1],'violet')
  assert.ok(evening.haze>0&&talk.haze===0)
  assert.equal(sum(empty.house)+sum(empty.key)+empty.screen,0)
  assert.ok(empty.curtain>0&&talk.curtain===0)
  assert.equal(sum(cut.house)+sum(cut.glow[2])+cut.fans*cut.power,0)
  assert.ok(sum(cut.low)>sum(evening.low)&&sum(cut.key)>0,'phones and one battery lamp')
  assert.ok(sum(noon.day)===sum(talk.day),'daylight needs no mains')
  // The street windows show the lit foyer after dark and mirror the sky by day.
  assert.ok(evening.veil>talk.veil&&evening.veil>.8&&sum(evening.pane)>sum(talk.pane)&&sum(talk.pane)>.3&&sum(cut.pane)<.01)
  assert.ok(sum(lampsFor({kind:'debate',act:true,air:air()}).glow[8])>sum(talk.glow[8]),'on air')
  for(const kind of ['debate','lecture','rehearsal','recital','forum','film','poetry','drama','night','changeover','welcome','something new'])assert.ok(scenes[sceneOf(kind)],kind)
  assert.equal(sceneOf(null),'dark')
})

test('the screen names what is on, what is next, or nothing',()=>{
  const item={id:'a',kind:'debate',bn:'এক',en:'One'},rest={id:'x',kind:'changeover'}
  assert.equal(showOf({slot:{item}}).key,'a')
  assert.equal(showOf({slot:{item:rest},next:{item,start:640}}).item,item)
  assert.equal(showOf({slot:{item:rest},next:null}),null)
  assert.equal(showOf({slot:{item:{id:'n',kind:'night'}}}),null)
  assert.equal(showOf({slot:null}),null)
})

// A canvas that swallows everything, and pictures without pixels.
const blank=()=>new Proxy({},{get:(o,k)=>k==='measureText'?()=>({width:100}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):o[k]??(()=>{}),set:(o,k,x)=>(o[k]=x,true)})
globalThis.document??={createElement:()=>({getContext:blank})}
const maps=side=>{const t=()=>{const m=new T.Texture();m.image={width:side,height:side};return m};return {atlas:t(),day:t(),house:t(),stage:t()}}
const camera=(x,y,z)=>{const c=new T.PerspectiveCamera();c.position.set(x,y,z);c.updateMatrixWorld();return c}
function fresh(quality){
  const copy=scene.clone()
  copy.traverse(o=>{if(o.isMesh)o.geometry=o.geometry.clone()})
  return assembleHall(copy,maps(quality==='Performance'?512:1024),quality)
}
const plot=(x,y,z)=>{const [u,w]=toPlot(x,z);return camera(u,y,w)}

test('chairs, fans, curtains and lamps run',()=>{
  const model=fresh('High')
  model.step(0,{kind:'debate',air:air()});model.look(plot(0,1.6,8))
  const [near,far]=['TSC chairs near','TSC chairs far'].map(n=>model.root.getObjectByName(n))
  assert.equal(near.count+far.count,seats.length);assert.ok(near.count>40&&far.count>40)
  const detailed=near.count
  model.quality('Performance');model.look(plot(0,1.6,8));assert.ok(near.count<detailed/2&&near.count+far.count===seats.length)
  assert.equal(model.root.getObjectByName('TSC fan blades').count,10)
  assert.ok(model.stats().draws<=20,model.stats().draws+' draw calls')
  for(const name of ['fan_1','fan_8','standfan_1','standfan_2','onair','titles','projector'])assert.ok(model.anchors[name],name)
  const was=model.u.uSpin.value;model.step(.1,{kind:'debate',air:air()});assert.ok(model.u.uSpin.value>was)
  // The power goes: lamps at once, blades later.
  model.step(.2,{kind:'debate',air:air(1,0,0)});assert.ok(model.u.uHouse.value.x<.05)
  const turn=model.u.uSpin.value;model.step(.1,{kind:'debate',air:air(1,0,0)});assert.ok(model.u.uSpin.value-turn>.3)
  const wide=()=>model.meshes.curtain_l.scale.x,open=wide()
  for(let i=0;i<60;i++)model.step(.1,{kind:null,curtain:1,air:air(1)})
  assert.ok(open<.25&&wide()>.95)
  // Nobody sees the inside from behind the building.
  model.look(plot(0,1.6,-40));assert.equal(model.meshes.hall.visible,false);assert.equal(model.meshes.front.visible,true);assert.equal(model.stats().draws,1)
  model.look(plot(3,1.6,34));assert.equal(model.meshes.hall.visible,true)
  model.dispose();assert.equal(model.root.parent,null)
  const low=fresh('Performance');assert.equal(low.meshes.detail,undefined);assert.equal(low.meshes.beams,undefined);low.dispose()
})

test('the model takes the place of the plain hall and gives it back',async()=>{
  const quiet=console.warn;console.warn=()=>{}
  const make=()=>{
    const node=new T.Group(),shell=new T.Mesh(),wall=new T.Mesh();shell.userData.mechanism='tsc-hall';node.add(shell,wall)
    let gone=0
    return {node,shell,wall,dispose(){gone++},get gone(){return gone}}
  }
  const tick=()=>new Promise(r=>setTimeout(r,5)),beside=toPlot(0,24),away=toPlot(0,220)
  let asked=[],made=[]
  const load=async quality=>{asked.push(quality);await tick();const m=fresh(quality);made.push(m);return m}
  const a=make();prepareHall(a,async()=>{},load)
  a.focus(away,'High');await tick();assert.deepEqual(asked,[],'nothing is fetched from far away')
  a.focus(beside,'High');a.focus(beside,'High');assert.equal(a.shell.visible,true)
  await tick();await tick();await tick()
  assert.deepEqual(asked,['High']);assert.equal(a.shell.visible,false);assert.equal(a.wall.visible,true);assert.ok(hallModel.ready)
  assert.ok(hallModel.anchors.fan_1&&hallModel.seat('r1-1'))
  hallModel.update(.016,{},{state:{slot:{item:{id:'q',kind:'debate',bn:'এক',en:'One'}}}})
  // A mirrored camera may draw in the middle of the main picture.
  const {u,meshes}=hallModel.model,seen=(frame,lens)=>{meshes.front.onBeforeRender({info:{render:{frame}}},null,lens);return u.uEye.value.y}
  const eye=plot(3,1.6,34),mirror=plot(3,-1.6,34)
  assert.ok(seen(1,eye)>1.5&&seen(2,mirror)<-1.5&&seen(2,eye)>1.5)
  // Another quality class needs other pictures.
  a.focus(beside,'Performance');await tick();await tick();await tick()
  assert.deepEqual(asked,['High','Performance']);assert.equal(a.node.children.length,3)
  a.focus(away,'Performance');assert.equal(a.shell.visible,true);assert.equal(hallModel.ready,false);assert.equal(a.node.children.length,2)
  // Leaving in the middle of the download attaches nothing.
  a.focus(beside,'High');a.dispose();await tick();await tick();await tick()
  assert.equal(a.gone,1);assert.equal(a.node.children.length,2);assert.equal(hallModel.ready,false)
  // Without the file the plain hall stays, and it is not asked for for ever.
  let tries=0
  const b=make();prepareHall(b,undefined,async()=>{tries++;throw Error('offline')})
  for(let i=0;i<6;i++){b.focus(beside,'High');await tick()}
  assert.equal(b.shell.visible,true);assert.ok(tries>1&&tries<=3)
  hallModel.update(.016,{},{state:null});hallModel.lights('dark');hallModel.lights();hallModel.curtain(1);hallModel.curtain();disposeHall(b);disposeHall(null)
  assert.ok(gap(0,0)===0&&gap(0,hall.gable+10)===10)
  console.warn=quiet
})
