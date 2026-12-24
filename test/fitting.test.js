import test from 'node:test'
import assert from 'node:assert/strict'
import {createWalker} from '../src/streetlife-people.js'
import {wardrobe,fittingStock,fit,quote} from '../src/fitting-stock.js'

test('the fitting room keeps separate closets and charges once per owned outfit',()=>{
  const closet=wardrobe(),hair=[0,1,2]
  let saves=0
  const g={persona:1,cash:430,saveWallet(){saves++},outings:{
    getHair:i=>hair[i],setHair:(i,cut)=>hair[i]=cut
  }}
  assert.equal(fittingStock('cloth',1)[2][1],'Boishakhi kurti')
  assert.equal(fittingStock('cloth',0)[2][1],'Boishakhi panjabi')
  assert.equal(quote('cloth',1,3,closet,1,430).short,65)
  assert.equal(fit(g,closet,'cloth',1,3),false)
  assert.equal(fit(g,closet,'cloth',0,2),false)
  assert.equal(fit(g,closet,'cloth',1,-1),false)
  assert.equal(saves,0)
  assert.deepEqual(closet,wardrobe())
  assert.equal(fit(g,closet,'cloth',1,2),true)
  assert.equal(g.cash,70)
  assert.equal(fit(g,closet,'cloth',1,2),false)
  assert.equal(fit(g,closet,'cloth',1,0),true)
  assert.equal(fit(g,closet,'cloth',1,2),true)
  assert.equal(g.cash,70)
  assert.equal(saves,3)
  const restored=wardrobe(JSON.stringify(closet))
  assert.deepEqual(restored,closet)
  assert.deepEqual(restored.map(c=>c.wearing),[0,2,0])
  assert.equal(quote('cloth',0,2,restored,0,70).cost,360)
  assert.equal(fit(g,restored,'salon',1,1),false)
  assert.equal(fit(g,restored,'salon',1,3),false)
  assert.equal(fit(g,restored,'salon',1,0),true)
  assert.equal(g.cash,10)
  assert.equal(fit(g,restored,'salon',1,1),false)
  assert.deepEqual(hair,[0,0,2])
  assert.deepEqual(restored,closet)
  assert.equal(saves,4)
})

test('corrupt fitting saves recover only valid purchased choices',()=>{
  assert.deepEqual(wardrobe('{broken'),wardrobe())
  assert.deepEqual(wardrobe(JSON.stringify([
    {owned:[1,1,-1,3,4,2.5],wearing:2},
    {owned:'all',wearing:1},
    {owned:[1],wearing:1}
  ])),[{owned:[0,1,3],wearing:0},{owned:[0],wearing:0},{owned:[0,1],wearing:1}])
})

test('a refit retains the same dyed rig, face, hands and independent hairstyle',()=>{
  for(const id of [0,1,2]){
    const actor=createWalker(id),preview=createWalker(id)
    const model=actor.children[0],mesh=preview.children[0],base=model.geometry
    const rig=mesh.skeleton
    const data=preview.userData
    data.setOutfit(0xacda56)
    const dye=mesh.material
    for(const cut of [1,2,3]){
      data.setTailoring(cut)
      const {position,skinIndex,skinWeight,surface}=mesh.geometry.attributes
      assert.ok(surface.array.includes(28+cut))
      assert.ok(position.array.every(Number.isFinite))
      assert.ok(mesh.geometry.index.array.every(i=>i<position.count))
      assert.ok(skinIndex.array.every(j=>j<rig.bones.length))
      assert.ok(!surface.array.includes(17))
      assert.ok(skinIndex.array.includes(rig.bones.indexOf(rig.getBoneByName('leftFingers'))))
      for(let i=0;i<position.count;i++){
        const sum=skinWeight.getX(i)+skinWeight.getY(i)+skinWeight.getZ(i)+skinWeight.getW(i)
        assert.ok(Math.abs(1-sum)<1e-5)
      }
      assert.deepEqual(position.array.slice(-300),base.attributes.position.array.slice(-300))
      assert.equal(mesh.material,dye)
      assert.equal(mesh.skeleton,rig)
      assert.equal(model.geometry,base)
      data.run(.94)
    }
    let disposed=false
    mesh.geometry.addEventListener('dispose',()=>{disposed=true})
    data.setHair(2)
    assert.equal(disposed,true)
    assert.equal(data.cut,3)
    assert.equal(data.hair,2)
    if(id===1)for(const bone of ['scarf0','fringe1','ponytail']){
      assert.ok(mesh.geometry.attributes.skinIndex.array.includes(rig.bones.indexOf(rig.getBoneByName(bone))))
    }
    assert.equal(mesh.material,dye)
    data.setTailoring(0,0)
    assert.equal(mesh.geometry,base)
  }
})
