// Audit the public walker API without a renderer, server or save file. Run from
// this worktree with dependencies installed. A second checkout is read only.
//   node scripts/cast-audit.mjs --out main
//   node scripts/cast-audit.mjs --root ../Dhaka1212-Portraits --portraits --out art --compare main
// Add --variants to both runs to cover every player cut and hairstyle together.
// JSON goes in tmp/cast/. Counts describe one colour pass before culling.
// Buffer bytes exclude textures, JS objects and GPU driver overhead. These
// are geometry budgets, not a measurement of resident memory or frame time.
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {parseArgs} from 'node:util'
import {Vector3} from 'three'
import {hair,groom,cloth,leather,print} from '../src/human-geometry.js'

const sizes={position:3,normal:3,color:3,uv:2,surface:1,skinIndex:4,skinWeight:4}
const limbs=['leftFoot','rightFoot','leftHand','rightHand','jaw']
const round=x=>Math.round(x*100)/100
const buffers=geo=>new Set([geo.index,...Object.values(geo.attributes)].filter(Boolean).map(a=>a.array.buffer))
const bytes=set=>[...set].reduce((n,b)=>n+b.byteLength,0)

// Keep an actual vertex for each moving part. A joint can animate correctly
// while its vertices are detached, e.g. after a mesh or bone-order change.
export function inspectBody(mesh){
  const {geometry:geo,skeleton:{bones}}=mesh
  const {attributes:a,index,userData:{headStart}}=geo
  const names=bones.map(b=>b.name),n=a.position.count
  assert.equal(new Set(names).size,names.length,'duplicate joint name')
  assert.deepEqual(names.slice(0,3),['pelvis','chest','head'])
  for(const name of [...limbs,'lowerLip','upperLip','leftEye','rightEye','leftIndex','rightIndex']){
    assert.ok(names.includes(name),'missing '+name)
  }
  assert.ok(Number.isInteger(headStart)&&headStart>0&&headStart<n,'missing head or body')
  for(const [key,size] of Object.entries(sizes)){
    const attr=a[key]
    assert.ok(attr&&attr.count===n&&attr.itemSize===size,'invalid '+key+' layout')
    for(let i=0;i<attr.array.length;i++)if(!Number.isFinite(attr.array[i]))throw Error('non-finite '+key)
  }
  const samples={},max=new Float32Array(bones.length),vertices=new Uint32Array(bones.length)
  let clothed=false
  for(let i=0;i<n;i++){
    const material=a.surface.getX(i)%16,y=a.position.getY(i)
    if(i<headStart&&y>1&&y<1.4&&(material===cloth||material===leather||material>=print&&material!==groom))clothed=true
    let total=0
    for(let k=0;k<4;k++){
      const joint=a.skinIndex.array[4*i+k],w=a.skinWeight.getComponent(i,k)
      if(!Number.isInteger(joint)||joint<0||joint>=bones.length)throw Error('unknown skin joint')
      if(w<0||w>1)throw Error('invalid skin weight')
      if(w>max[joint]){max[joint]=w;vertices[joint]=i}
      total+=w
    }
    if(Math.abs(total-1)>.0001)throw Error('skin weights do not sum to one')
  }
  assert.ok(clothed,'missing torso garment')
  for(const name of limbs){
    const joint=names.indexOf(name)
    assert.ok(max[joint]>0,'no skin binding for '+name)
    samples[name]=vertices[joint]
  }
  const count=index?.count??n
  assert.ok(count>0&&count%3===0,'incomplete triangle')
  let head=0,hairTriangles=0
  for(let i=0;i<count;i++){
    const v=index?index.getX(i):i
    if(!Number.isInteger(v)||v<0||v>=n)throw Error('index outside vertex buffer')
    if(i%3)continue
    if(v>=headStart)head++
    const tag=a.surface.getX(v)%16
    if(tag===hair||tag===groom)hairTriangles++
  }
  return {vertices:n,triangles:count/3,head,hair:hairTriangles,bytes:bytes(buffers(geo)),bones:bones.length,samples}
}

function exercise(actor,samples){
  const mesh=actor.children[0],user=actor.userData,rig=mesh.skeleton
  function pose(){
    actor.updateMatrixWorld(true)
    rig.update()
    assert.ok(rig.boneMatrices.every(Number.isFinite),'non-finite bone transform')
    return Object.fromEntries(limbs.map(k=>[k,mesh.getVertexPosition(samples[k],new Vector3())]))
  }
  user.idle(0)
  const rest=pose()
  user.talk(1,.25)
  const jaw=pose().jaw.distanceTo(rest.jaw)
  assert.ok(jaw>.001,'speech did not move the jaw')
  user.walk(.99,.4,.33)
  const walk=pose()
  for(const k of limbs.slice(0,4))assert.ok(walk[k].distanceTo(rest[k])>.01,'stuck '+k)
  user.run(2.3,.71);pose()
  user.idle(1)
  if(user.board){
    user.board({side:1,type:'rickshaw',t:1,seated:1,enter:true,grip:0})
    pose()
  }
  user.idle(2)
  user.social?.({time:2,gesture:'greet',attention:1,elapsed:.55,accent:1})
  pose()
  return {jawMm:round(jaw*1000),leftFootMm:round(walk.leftFoot.distanceTo(rest.leftFoot)*1000)}
}

// Include held gear in scene totals, separately from the skinned model.
// A single mesh can still issue several draws when it uses material groups.
export function visibleCost(actor){
  let triangles=0,draws=0
  const storage=new Set()
  actor.traverseVisible(m=>{
    if(!m.isMesh)return
    const g=m.geometry,{start,count}=g.drawRange,n=g.index?.count??g.attributes.position.count
    const groups=Array.isArray(m.material)?g.groups:[{start:0,count:n}]
    for(const group of groups){
      const material=Array.isArray(m.material)?m.material[group.materialIndex]:m.material
      if(!material?.visible)continue
      const size=Math.min(n,start+count,group.start+group.count)-Math.max(start,group.start)
      if(size<=0)continue
      draws++
      triangles+=Math.floor(size/3)*(m.isInstancedMesh?m.count:1)
      for(const b of buffers(g))storage.add(b)
    }
  })
  return {draws,triangles,bytes:bytes(storage)}
}

// The loader waits for all pieces of an outfit. Use the target checkout's
// shipping manifest and decoder before any procedural stand-ins are cached.
export async function loadPortraits(directory,names,install){
  const packs={}
  assert.ok(names.length,'Empty portrait manifest')
  for(const name of names){
    assert.match(name,/^[a-z0-9-]+$/)
    const data=await readFile(resolve(directory,name+'.bin'))
    await install(name,data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength))
    packs[name]={bytes:data.byteLength,profiles:[]}
  }
  return packs
}

// The fitter reshapes positions but retains the sculpted normals. Look for
// entire parts so a downloaded file alone cannot count as a rendered asset.
const view=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength)
const tops=new Set(['panjabi','shirt','kameez','jacket','resort'])
const bottoms=new Set(['trouser','salwar'])
export function portraitParts(geo,packs,portraitPack){
  const {normal,uv}=geo.attributes,start=geo.userData.headStart
  const body=view(normal.array.subarray(0,start*3)),head=view(normal.array.subarray(start*3))
  const found={}
  for(const name of Object.keys(packs)){
    const face=name.startsWith('face-')
    for(const {part,normal} of portraitPack(name)){
      if(face?part!=='skin':!tops.has(part)&&!bottoms.has(part)&&!part.endsWith('-sole'))continue
      if(!(face?head:body).includes(view(normal)))continue
      found[name]??=[]
      found[name].push(part)
    }
  }
  assert.equal(uv.getY(start)>19,Object.keys(found).some(n=>n.startsWith('face-')),'incorrect portrait skin shader')
  return found
}

async function audit(root,portraits,variants){
  const source=file=>import(pathToFileURL(resolve(root,'src',file+'.js')).href)
  let packs,partsOf
  if(portraits){
    const {installPortrait,portraitPack}=await source('portrait-art')
    const {portraitPacks}=await source('portrait-packs')
    packs=await loadPortraits(resolve(root,'public/art/portraits'),portraitPacks,installPortrait)
    partsOf=geo=>portraitParts(geo,packs,portraitPack)
  }
  const {createWalker}=await source('streetlife-people')
  const {characters}=await source('story'),{people}=await source('fare-people'),{prop}=await source('fare-props')
  const {cast}=await source('lane-people'),{campusIdentity}=await source('landmark-crowd')
  const {campusGear}=await source('human-campus'),{residentSlot}=await source('foot-talk-life')
  const profiles={},cache=new WeakMap(),unique=new WeakSet()
  let distinctBodyBytes=0
  function inspect(label,actor,face){
    const mesh=actor.children[0],geo=mesh.geometry
    try{
      if(!cache.has(geo)){
        cache.set(geo,{...inspectBody(mesh),first:label,parts:partsOf?.(geo)})
        for(const b of buffers(geo))if(!unique.has(b)){unique.add(b);distinctBodyBytes+=b.byteLength}
      }
      const {samples,first,parts,...body}=cache.get(geo)
      if(packs){
        if(label.endsWith('/street'))assert.deepEqual(parts,{},'portrait leaked into street detail')
        else{
          assert.ok(parts['face-'+face],'expected sculpted face-'+face)
          assert.ok(parts.limb,'missing sculpted footwear')
          const clothes=Object.values(parts).flat()
          assert.ok(clothes.some(p=>bottoms.has(p)),'missing sculpted trousers')
          assert.ok(clothes.some(p=>tops.has(p)),'missing sculpted top')
          for(const name of Object.keys(parts))packs[name].profiles.push(label)
        }
      }
      const total=visibleCost(actor)
      assert.ok(total.draws&&total.triangles>=body.triangles,'body missing from colour pass')
      const motion=exercise(actor,samples)
      profiles[label]={body,total,motion,...first!==label?{sharedWith:first}:{}}
    }catch(error){throw new Error(label+' · '+error.message,{cause:error})}
  }
  function pair(label,actor,face){
    const m=actor.children[0],base=m.geometry,rig=m.skeleton
    inspect(label+'/street',actor,face)
    actor.userData.detail(true)
    assert.ok(m.skeleton===rig,label+' replaced rig')
    inspect(label+'/close',actor,face)
    actor.userData.detail(false)
    assert.ok(m.geometry===base,label+' lost original geometry')
    assert.ok(m.skeleton===rig,label+' lost original rig')
  }
  for(const [id,{name}] of characters.entries()){
    const a=createWalker(id)
    inspect('player/'+name,a,id)
    for(const cut of [1,2,3]){
      a.userData.setTailoring(cut,cut%3,[null,'red','blue',null][cut])
      inspect('wardrobe/'+name+'/'+cut,a,id)
    }
    if(variants)for(const cut of [0,1,2,3])for(const style of [0,1,2]){
      if(style===cut%3)continue // Already exercised by the default profiles.
      a.userData.setTailoring(cut,style,null)
      inspect('wardrobe/'+name+'/'+cut+'/hair-'+style,a,id)
    }
    a.userData.setTailoring(0,0,null)
    assert.ok(a.children[0].geometry===createWalker(id).children[0].geometry,name+' lost default geometry')
  }
  for(let id=3;id<14;id++){
    pair('passer/'+id,createWalker(id),id)
    pair('campus/'+id,createWalker(id,{campus:true}),id)
    inspect('counter/'+id,createWalker(id,{portrait:true}),id===6?14:id)
  }
  for(const c of Object.values(people))for(const person of [c,c.friend].filter(Boolean)){
    const [model,cut,dye]=person.look
    const actor=createWalker(model,{campus:true,senior:person.senior})
    actor.userData.setTailoring(cut);actor.userData.setOutfit(dye)
    prop(c.prop,actor,person.crop).hold(false)
    pair('fare/'+person.name,actor,model===4&&person.senior?15:model)
  }
  for(const c of Object.values(cast)){
    const actor=createWalker(c.model,{campus:true})
    for(const [occasion,cut,dye] of [['work',0,c.dye],['wedding',...c.wedding]]){
      actor.userData.setTailoring(cut);actor.userData.setOutfit(dye)
      pair('lane/'+c.name+'/'+occasion,actor,c.model)
    }
  }
  for(const id of ['nsu','dmc','kawran','library']){
    const identity=campusIdentity({id,university:id==='nsu'})
    const actor=createWalker(identity.body,{campus:true})
    actor.userData.setOutfit(identity.shirt)
    campusGear(actor,identity)(true,false,false)
    pair('host/'+id,actor,identity.body)
  }

  // Synthetic upper-bound population for a full Old Dhaka pool at street
  // detail. This excludes shadows, carried items and promotions for dialogue.
  const rigs=new Set(),shared=new Map(),pool=new Set()
  let triangles=0,draws=0,unsharedBytes=0
  for(let i=0;i<40;i++){
    const slot=residentSlot(i)
    const actor=slot===7?createWalker(4,{campus:true}):createWalker(slot+3)
    actor.userData.setVariant(i+1)
    const {geometry,skeleton}=actor.children[0],cost=visibleCost(actor)
    if(shared.has(slot))assert.ok(geometry===shared.get(slot),'duplicate street buffer for slot '+slot)
    shared.set(slot,geometry);rigs.add(skeleton)
    triangles+=cost.triangles;draws+=cost.draws;unsharedBytes+=cost.bytes
    for(const b of buffers(geometry))pool.add(b)
  }
  assert.equal(rigs.size,40,'two walkers share a skeleton')
  if(packs)for(const [name,p] of Object.entries(packs))assert.ok(p.profiles.length,'unused pack '+name)
  return {profiles,distinctBodyBytes,packs,streetPool:{actors:rigs.size,slots:shared.size,
    triangles,draws,sharedBytes:bytes(pool),unsharedBytes}}
}

async function main(){
  const {values:{root,out,compare,portraits,variants}}=parseArgs({options:{
    root:{type:'string',default:'.'},out:{type:'string',default:'current'},compare:{type:'string'},
    portraits:{type:'boolean'},variants:{type:'boolean'}
  }})
  const file=name=>{
    assert.match(name,/^[\w.-]+$/)
    return 'tmp/cast/'+name+'.json'
  }
  const before=compare?JSON.parse(await readFile(file(compare),'utf8')):null
  const report=await audit(root,portraits,variants)
  if(report.packs)console.table(Object.entries(report.packs).map(([name,p])=>({name,bytes:p.bytes,profiles:p.profiles.length})))
  if(before){
    report.delta={}
    for(const [key,old] of Object.entries(before.profiles)){
      const next=report.profiles[key]
      assert.ok(next,'missing profile '+key)
      const row={triangles:next.body.triangles-old.body.triangles,hair:next.body.hair-old.body.hair,
        bytes:next.body.bytes-old.body.bytes,draws:next.total.draws-old.total.draws,
        totalTriangles:next.total.triangles-old.total.triangles,totalBytes:next.total.bytes-old.total.bytes}
      if(Object.values(row).some(Boolean))report.delta[key]=row
    }
    console.log('Changed profiles:',Object.keys(report.delta).length)
  }
  await mkdir('tmp/cast',{recursive:true})
  await writeFile(file(out),JSON.stringify(report,null,2)+'\n')
  const summary=Object.entries(report.profiles).filter(([key])=>/^(player|fare)\//.test(key))
  console.table(Object.fromEntries(summary.map(([key,{body,total}])=>[key,{body:body.triangles,head:body.head,
    hair:body.hair,draws:total.draws,withProps:total.triangles,bodyMiB:round(body.bytes/2**20)}])))
  console.log('Street pool:',report.streetPool)
  console.log(Object.keys(report.profiles).length,'profiles passed.',file(out))
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await main()
