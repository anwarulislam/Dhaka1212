import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {createWalker} from '../src/streetlife-people.js'
import {campusGear} from '../src/human-campus.js'
import {awning,injury,toAwning} from '../src/human-street.js'

test('barber variants preserve dye and rig, remain local and restore original geometry',()=>{
  for(const id of [0,1,2]){
    const a=createWalker(id),mesh=a.children[0],other=createWalker(id)
    const old=mesh.geometry,rig=mesh.skeleton
    a.userData.setOutfit(0x9b3728)
    const dye=mesh.material
    for(const style of [1,2]){
      a.userData.setHair(style)
      assert.notEqual(mesh.geometry,old)
      assert.equal(mesh.material,dye)
      assert.equal(rig,mesh.skeleton)
      assert.equal(other.children[0].geometry,old)
      const {position,skinIndex}=mesh.geometry.attributes
      assert.ok(position.array.every(Number.isFinite))
      assert.ok(skinIndex.array.every(i=>i<rig.bones.length))
      if(id===1&&style===2){
        const tail=rig.getBoneByName('ponytail')
        assert.ok(skinIndex.array.includes(rig.bones.indexOf(tail)))
        a.userData.run(.4)
        const q=tail.quaternion.clone()
        a.userData.run(2.3)
        assert.ok(q.angleTo(tail.quaternion)>.04)
      }
    }
    a.userData.setHair(0)
    assert.equal(mesh.geometry,old)
  }
})

test('tea sits on the common bench, plants both soles, meets the lips and releases the cup',()=>{
  for(const id of [0,1,2]){
    const a=createWalker(id),rig=a.children[0].skeleton
    a.position.set(2,0,-3);a.rotation.y=2.53
    a.userData.tea(2.34,1)
    a.updateMatrixWorld(true)
    const cup=a.getObjectByName('cha')
    assert.equal(cup.parent,rig.getBoneByName('rightHand'))
    assert.ok(cup.visible)
    const lip=new Vector3(0,id===1?.029:.026,id===1?-.098:-.103)
      .applyMatrix4(rig.getBoneByName('head').matrixWorld)
    const rim=new Vector3(0,.04,.031).applyMatrix4(cup.matrixWorld)
    assert.ok(lip.distanceTo(rim)<.003)
    assert.equal(Math.abs(rig.getBoneByName('jaw').rotation.x),0)
    for(const name of ['leftFoot','rightFoot']){
      const heel=new Vector3(0,-.081,.075).applyMatrix4(rig.getBoneByName(name).matrixWorld)
      assert.ok(Math.abs(heel.y)<.003)
    }
    a.userData.tea(5.14,1)
    assert.ok(rig.getBoneByName('jaw').rotation.x<-.1)
    assert.ok(cup.getWorldPosition(new Vector3()).y<lip.y-.25)
    a.userData.travel(.07,1/30,2.6)
    assert.equal(cup.visible,false)
  }
})

test('street portrait LOD, umbrella and pain gesture preserve the shared pedestrian skeleton',()=>{
  const a=createWalker(7),mesh=a.children[0],geo=mesh.geometry
  const head=mesh.skeleton.getBoneByName('head')
  mesh.layers.set(1)
  const gear=campusGear(a,{seed:7,role:'visitor'})
  gear(true,false,true)
  const umbrella=a.getObjectByProperty('name','umbrella'+0x9c2338)
  assert.ok(umbrella.visible)
  assert.equal(umbrella.layers.mask,mesh.layers.mask)
  a.userData.detail(true)
  assert.ok(mesh.geometry.index.count>geo.index.count*2)
  assert.equal(head,mesh.skeleton.getBoneByName('head'))
  const memory=injury()
  a.userData.impact=memory.impact
  a.userData.fight({guard:1})
  assert.equal(memory.advance(1),0)
  a.userData.fight({hit:.86,side:-1})
  assert.equal(memory.side,-1)
  const pain=memory.advance(4)
  assert.equal(pain,1)
  a.userData.travel(.025,1/60,20)
  const old=head.rotation.x
  a.userData.streetPose(20,0,1,pain,-1,.61,true)
  assert.ok(head.rotation.x<old)
  assert.equal(memory.advance(25),0)
  gear(false,false,false)
  a.userData.detail(false)
  assert.equal(mesh.geometry,geo)
  assert.equal(umbrella.visible,false)
})

test('pedestrians seek an open awning on their pavement and reverse the approach after rain',()=>{
  const city={surface:()=>false,footpaths:{canStand:()=>true}}
  const sites=[{wall:{x:4,z:-3},yaw:0}]
  const w={path:{x:0,z:0,dx:1,dz:0,length:12},body:{position:{x:1,z:0}},speed:1,t:1}
  const people=[w]
  w.shelter=awning(city,sites,people,w)
  assert.ok(w.shelter)
  for(let i=0;i<100;i++)toAwning(w,1/20,true)
  assert.equal(w.t,w.shelter.t)
  assert.equal(w.shelter.blend,1)
  assert.ok(Math.abs(w.shelter.x-4)>1)
  for(let i=0;i<80&&w.shelter;i++)toAwning(w,1/20,false)
  assert.equal(w.shelter,null)
  city.footpaths.canStand=()=>false
  assert.equal(awning(city,sites,people,w),null)
  city.footpaths.canStand=()=>true
  w.path.half=2
  assert.equal(awning(city,sites,people,w),null)
})
