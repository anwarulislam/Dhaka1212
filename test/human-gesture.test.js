import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {createWalker} from '../src/streetlife-people.js'

const joint=(actor,name)=>actor.children[0].skeleton.getBoneByName(name)
const position=(actor,name)=>joint(actor,name).getWorldPosition(new Vector3())
const frame=(actor,gesture,elapsed,options={})=>{
  actor.userData.idle(elapsed)
  actor.userData.social({time:elapsed,gesture,elapsed,attention:1,accent:1,...options})
  actor.updateMatrixWorld(true)
}

test('a silent pedestrian waves, points with a single finger and releases the pose',()=>{
  for(const close of [false,true]){
    const walker=createWalker(3)
    walker.userData.detail(close)
    frame(walker,'greet',.48)
    const wave=position(walker,'rightFingers')
    assert.ok(wave.y>1.39)
    assert.equal(joint(walker,'jaw').rotation.x,0)
    frame(walker,'point',.63)
    const tip=joint(walker,'rightIndexTip'),curl=joint(walker,'rightFingers')
    assert.ok(tip.rotation.z>1.8&&curl.rotation.z<-.7)
    assert.ok(position(walker,'rightHand').z<wave.z-.15)
    assert.equal(joint(walker,'jaw').rotation.x,0)
    const {skinIndex,skinWeight}=walker.children[0].geometry.attributes
    const j=walker.children[0].skeleton.bones.indexOf(tip)
    assert.ok(skinIndex.array.some((v,i)=>v===j&&skinWeight.array[i]>.85))
    frame(walker,'talk',1.2,{speech:{level:.85}})
    assert.ok(joint(walker,'jaw').rotation.x<-.08)
    assert.equal(tip.rotation.z,0)
    assert.equal(tip.position.length(),0)
    walker.userData.idle(1.4)
    assert.equal(joint(walker,'jaw').rotation.x,0)
  }
})

test('a wave uses the free hand when the other hand holds an umbrella',()=>{
  const walker=createWalker(4)
  frame(walker,'greet',.48,{cover:1})
  const wave=position(walker,'leftHand'),grip=position(walker,'rightHand')
  frame(walker,'talk',.48,{cover:1,accent:0})
  assert.ok(wave.y-position(walker,'leftHand').y>.35)
  assert.ok(grip.distanceTo(position(walker,'rightHand'))<.05)
})

test('counter staff alternate hands over a phrase and return to rest without moving the lips',()=>{
  for(const id of [4,6,9,10,13]){
    const speaker=createWalker(id,{portrait:true}),listener=createWalker(id,{portrait:true})
    const lift=[0,0]
    for(let i=0;i<210;i++){
      const time=i/60
      for(const actor of [listener,speaker]){
        actor.userData.idle(time)
        actor.userData.serve({time,dt:1/60,level:i<127&&actor===speaker?.86:0,attention:1})
        actor.updateMatrixWorld(true)
        assert.equal(joint(actor,'jaw').rotation.x,0)
      }
      for(const [j,name] of ['leftFingers','rightFingers'].entries()){
        const active=position(speaker,name),rest=position(listener,name)
        assert.ok(active.y>1&&rest.y>1)
        lift[j]=Math.max(lift[j],active.y-rest.y)
        if(i===209)assert.ok(active.distanceTo(rest)<.017)
      }
    }
    assert.ok(lift.every(x=>x>.096),`${id} ${lift}`)
  }
})

test('all three player characters can gesture over a shop dialogue without overriding the recorded voice',()=>{
  for(const id of [0,1,2]){
    const player=createWalker(id)
    const start=position(player,'rightHand')
    frame(player,'ask',.5)
    assert.ok(position(player,'rightHand').distanceTo(start)>.16)
    assert.equal(joint(player,'jaw').rotation.x,0)
    player.userData.talk(.9,.5)
    assert.ok(joint(player,'jaw').rotation.x<-.08)
  }
})

test('nearby pedestrians change garment detail in place while retaining rig and pose',()=>{
  for(const id of [3,4,5,6,7,9,10,13]){
    const actor=createWalker(id),mesh=actor.children[0],regular=mesh.geometry,rig=mesh.skeleton
    frame(actor,'shop',.95)
    const hand=position(actor,'rightHand')
    actor.userData.detail(true)
    const {skinIndex,skinWeight,position:vertices}=mesh.geometry.attributes
    assert.ok(vertices.count>regular.attributes.position.count)
    assert.ok(vertices.array.every(Number.isFinite))
    assert.ok(skinIndex.array.every(v=>v<rig.bones.length))
    assert.ok(skinWeight.array.every(v=>v>=0&&v<=1))
    assert.equal(mesh.skeleton,rig)
    assert.ok(position(actor,'rightHand').equals(hand))
    actor.userData.detail(false)
    assert.equal(mesh.geometry,regular)
  }
})
