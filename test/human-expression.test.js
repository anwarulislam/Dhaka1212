import test from 'node:test'
import assert from 'node:assert/strict'
import {createWalker} from '../src/streetlife-people.js'
import {shadows} from '../src/human-occlusion.js'

const bone=(actor,name)=>actor.children[0].skeleton.getBoneByName(name)

test('shopkeeper lip, cheek, brow and jaw animation follows speech independently',()=>{
  for(const id of [4,5,6,7,8,9,11,12,13]){
    const a=createWalker(id,{portrait:true}),b=createWalker(id,{portrait:true})
    const mesh=a.children[0],street=createWalker(id).children[0]
    assert.equal(mesh.geometry,b.children[0].geometry)
    assert.notEqual(mesh.geometry,street.geometry)
    assert.ok(mesh.geometry.index.count>street.geometry.index.count*3)
    const {skinIndex,skinWeight}=mesh.geometry.attributes
    for(const name of ['upperLip','leftLipCorner','rightLipCorner','jaw','leftBrow','rightBrow']){
      const joint=mesh.skeleton.bones.indexOf(bone(a,name))
      assert.ok(joint>=0&&skinIndex.array.some((s,i)=>s===joint&&skinWeight.array[i]>.02))
    }
    const before=bone(a,'upperLip').position.y
    a.userData.talk(1,.7)
    assert.ok(bone(a,'upperLip').position.y>before)
    assert.ok(bone(a,'jaw').rotation.x<-.1)
    assert.equal(bone(b,'jaw').rotation.x,0)
    const raised=bone(a,'leftBrow').position.y
    a.userData.talk(1,.7)
    assert.equal(bone(a,'leftBrow').position.y,raised)
    a.userData.idle(.7)
    assert.equal(bone(a,'jaw').rotation.x,0)
    assert.equal(bone(a,'upperLip').position.y,before)
  }
})

test('fabrics can be dyed and restored without recolouring another actor or their skin',()=>{
  for(const id of [0,1,2]){
    const a=createWalker(id),b=createWalker(id)
    const mesh=a.children[0],material=mesh.material
    assert.equal(mesh.geometry,b.children[0].geometry)
    const surfaces=mesh.geometry.attributes.surface.array
    assert.ok(surfaces.some(s=>s>=16))
    assert.ok(!surfaces.includes(17)) // surface 1 is skin
    a.userData.setOutfit(0x603f2c)
    assert.notEqual(mesh.material,material)
    const dyed=mesh.material
    a.userData.setOutfit(0x19324d)
    assert.equal(mesh.material,dyed)
    assert.equal(b.children[0].material,material)
    a.userData.setOutfit(null)
    assert.equal(mesh.material,material)
  }
})

test('street rigs blink, use valid joint weights and match Blender contact shadows',()=>{
  for(let id=0;id<14;id++){
    const a=createWalker(id),mesh=a.children[0]
    const {skinIndex,skinWeight,position}=mesh.geometry.attributes
    assert.equal(atob(shadows[id]).length,position.count)
    assert.ok(skinIndex.array.every(x=>x<mesh.skeleton.bones.length))
    for(let i=0;i<position.count;i++){
      const sum=skinWeight.getX(i)+skinWeight.getY(i)+skinWeight.getZ(i)+skinWeight.getW(i)
      assert.ok(Math.abs(sum-1)<1e-5)
    }
    const t=1.85-.763*id+3*(3.8+.149*(id%6))
    a.userData.idle(t)
    assert.ok(bone(a,'leftLid').rotation.x<-.8)
    a.userData.idle(t+.5)
    assert.ok(Math.abs(bone(a,'leftLid').rotation.x)<.01)
  }
})
