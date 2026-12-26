import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {catalog,exportLandmark} from '../scripts/export-landmark.mjs'
import {compileSite} from '../src/landmark-kit.js'

const sites=catalog()
test('Jamuna exports as linked, separately editable mesh instances with sign metadata',async()=>{
  const site=sites.find(a=>a.id==='jamuna')
  const data=exportLandmark(site)
  assert.equal(data.toString('ascii',0,4),'glTF')
  assert.equal(data.readUInt32LE(4),2)
  assert.equal(data.readUInt32LE(8),data.length)
  const json=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)))
  const root=json.nodes[0]
  assert.equal(root.extras.landmark,'jamuna')
  assert.equal(root.extras.metresPerUnit,1)
  assert.deepEqual([root.extras.worldX,root.extras.worldZ],[site.x,site.z])
  assert.ok(json.nodes.length>json.meshes.length*4)
  assert.ok(json.nodes.some(n=>n.name==='Motion · lift'))
  assert.ok(json.nodes.some(n=>n.extras?.label==='যমুনা ফিউচার পার্ক'))
  assert.ok(json.materials.some(m=>m.pbrMetallicRoughness.metallicFactor>.45))
  const {scene}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')
  const size=new Box3().setFromObject(scene).getSize(new Vector3())
  assert.ok(Math.abs(size.x-site.w)<1)
  assert.ok(size.y>20&&size.y<26)
  assert.ok(Math.abs(size.z-site.d)<1)
})

test('Distant architecture cuts draw geometry while retaining the on-foot collision plan',()=>{
  for(const site of sites.filter(s=>s.mall)){
    const near=compileSite(site,'asset'),far=compileSite(site,'shell')
    const count=part=>part.node.children.reduce((total,mesh)=>total+(mesh.count??1),0)
    assert.ok(count(far)<count(near)*.5)
    assert.deepEqual(far.blocks.elements,near.blocks.elements)
    const panel=near.node.children.find(m=>m.userData.mechanism==='door1')
    near.move('door1',1.99,0,0)
    assert.equal(panel.position.x,1.99)
    for(const part of [near,far])part.dispose()
  }
})
