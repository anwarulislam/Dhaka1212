import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Color,Group} from 'three'
import {prop} from '../src/fare-props.js'
import {people} from '../src/fare-people.js'

// Bounds in the passenger's local frame, triangle counts and paint order
// measured from the individual meshes in 0.19, before batching.
const cases={
  bundle:[932,[-.23,-.00091,-.229,.23,.465012,.229],[0xa93a31,0xe9d9b8,0xa93a31,0xe9d9b8]],
  files:[36,[-.015,-.155,-.1175,.059,.155,.1175],[0x2f6fa3,0xf4efe0,0xe0a832]],
  umbrella:[194,[-.05121,.02,-.052,.095,.933,.048864],[0x6d4a2c,0x23262b,0x6d4a2c]],
  tiffin:[1032,[-.088,0,-.084,.088,.352,.084],[0xc3cac8,0x8a9492,0xc3cac8]],
  sacks:[1620,[-.228,-.0272,-.191866,.657755,.7378,.620776],
    Array(3).fill([0xb08d57,0x6f5430,0x3e8f3a]).flat()],
  trunk:[1572,[-.3175,-.0125,-.198,.3175,.3725,.189],[0x3f7f86,0x35707a,0xd9b34a,0xd2453f,0xd9b34a]]
}
test('luggage keeps its shape, paint and lighting in one draw per consecutive finish',()=>{
  for(const [kind,[triangles,extent,colours]] of Object.entries(cases)){
    const {group}=prop(kind,new Group())
    const bounds=new Box3().setFromObject(group,true)
    const values=[...bounds.min.toArray(),...bounds.max.toArray()]
    assert.ok(values.every((x,i)=>Math.abs(x-extent[i])<1e-6),kind)
    const finishes=kind==='trunk'?[true,false,true]:[kind==='tiffin']
    assert.equal(group.children.length,finishes.length,kind)
    let count=0
    const sequence=[],rgb=new Color()
    for(const [i,mesh] of group.children.entries()){
      const {material:m,geometry:{index,attributes:a}}=mesh
      assert.ok(mesh.castShadow&&!mesh.receiveShadow&&m.vertexColors)
      assert.equal(m.color.getHex(),0xffffff)
      assert.equal(m.roughness,finishes[i] ? .42 : .94)
      assert.equal(m.metalness,finishes[i] ? .55 : 0)
      count+=index.count/3
      for(const v of index.array){
        const c=rgb.fromBufferAttribute(a.color,v).getHex()
        if(sequence.at(-1)!==c)sequence.push(c)
        const n=a.normal
        assert.ok(Math.abs(Math.hypot(n.getX(v),n.getY(v),n.getZ(v))-1)<1e-5)
      }
    }
    assert.equal(count,triangles,kind)
    assert.deepEqual(sequence,colours,kind)
  }
})

test('onion and chilli sacks keep their own paint as the bag moves to the CNG and back',()=>{
  const passenger=new Group(),vehicle=new Group()
  const onion=prop('sacks',passenger,people.kuddus.friend.crop)
  const chilli=prop('sacks',new Group())
  const pigment=item=>{
    const {color}=item.group.children[0].geometry.attributes
    return new Color().fromBufferAttribute(color,color.count-1).getHex()
  }
  onion.hold(true)
  assert.equal(onion.group.visible,false)
  onion.load(vehicle,'cng')
  assert.equal(onion.group.parent===vehicle,true)
  assert.equal(onion.group.visible,true)
  assert.equal(onion.group.scale.x,.62)
  assert.equal(pigment(onion),people.kuddus.friend.crop)
  assert.equal(pigment(chilli),0x3e8f3a)
  onion.hold(false)
  assert.equal(onion.group.parent===passenger,true)
  assert.equal(onion.group.scale.x,1)
  assert.equal(onion.group.rotation.y,0)
})
