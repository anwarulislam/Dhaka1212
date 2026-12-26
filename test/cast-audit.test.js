import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,rm,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {BoxGeometry,Group,Mesh,MeshBasicMaterial} from 'three'
import {inspectBody,loadPortraits,visibleCost} from '../scripts/cast-audit.mjs'
import {createWalker} from '../src/streetlife-people.js'

test('portrait audit waits for each real face file and passes its exact bytes to the decoder',async t=>{
  const dir=await mkdtemp(join(tmpdir(),'cast-audit-'))
  t.after(()=>rm(dir,{recursive:true,force:true}))
  await writeFile(join(dir,'face-8.bin.partial'),'unfinished')
  await writeFile(join(dir,'hair-8.bin'),'other')
  await assert.rejects(loadPortraits(dir,assert.fail),/No face packs found/)
  await writeFile(join(dir,'face-8.bin'),Uint8Array.of(1,2,255))
  await writeFile(join(dir,'face-12.bin'),Uint8Array.of(0,127))
  const installed={}
  const packs=await loadPortraits(dir,async(name,data)=>{
    assert.ok(data instanceof ArrayBuffer)
    await new Promise(resolve=>setImmediate(resolve))
    installed[name]=[...new Uint8Array(data)]
  })
  assert.deepEqual(installed,{'face-8':[1,2,255],'face-12':[0,127]})
  assert.deepEqual(packs,{'face-8':{bytes:3,profiles:[]},'face-12':{bytes:2,profiles:[]}})
  await assert.rejects(loadPortraits(dir,async()=>{throw Error('bad pack')}),/bad pack/)
})

test('cast audit counts visible material ranges and deduplicates shared attribute storage',()=>{
  const g=new BoxGeometry()
  const mats=Array.from({length:6},()=>new MeshBasicMaterial())
  mats[0].visible=false
  g.setDrawRange(0,18)
  const a=new Group(),mesh=new Mesh(g,mats)
  a.add(mesh)
  const single=visibleCost(a)
  assert.equal(single.draws,2)
  assert.equal(single.triangles,4)
  const twin=mesh.clone()
  a.add(twin)
  assert.deepEqual(visibleCost(a),{...single,triangles:8,draws:4})
  twin.visible=false
  assert.deepEqual(visibleCost(a),single)
})
test('cast audit catches broken exports without changing the cached walker',()=>{
  const source=createWalker(8).children[0],geometry=source.geometry.clone()
  const mesh={skeleton:source.skeleton,geometry}
  const {samples}=inspectBody(mesh)
  assert.ok(Number.isInteger(samples.jaw))
  const a=geometry.attributes
  const x=a.position.getX(0)
  a.position.setX(0,NaN)
  assert.throws(()=>inspectBody(mesh),/non-finite position/)
  a.position.setX(0,x)
  const j=a.skinIndex.getX(0)
  a.skinIndex.setX(0,mesh.skeleton.bones.length)
  assert.throws(()=>inspectBody(mesh),/unknown skin joint/)
  a.skinIndex.setX(0,j)
  a.skinWeight.setXYZW(0,0,0,0,0)
  assert.throws(()=>inspectBody(mesh),/sum to one/)
  assert.deepEqual(inspectBody(source).samples,samples)
})
