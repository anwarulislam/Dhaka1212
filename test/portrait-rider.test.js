import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createWalker} from '../src/streetlife-people.js'
import {installPortrait} from '../src/portrait-art.js'
import {HumanMesh} from '../src/human-geometry.js'
import {driverPose} from '../src/vehicle-occupant.js'
import {borrowLook,releaseSeat} from '../src/ride-pose.js'

function uniforms(actor){
  const shader={uniforms:{},vertexShader:'',fragmentShader:''}
  actor.children[0].material.onBeforeCompile(shader)
  return shader.uniforms
}

test('a rider takes late art from a hidden player without animating the on-foot rig',async t=>{
  const player=createWalker(0),rider=createWalker(0),pose=driverPose(rider,'bike')
  player.visible=false
  player.userData.setTailoring(2,1,'blue')
  player.userData.setOutfit(0x267943)
  const head=player.getObjectByName('head')
  head.rotation.y=.75
  const original=player.children[0].geometry
  let freed=0
  original.addEventListener('dispose',()=>freed++)
  borrowLook(rider,player,true)
  assert.equal(rider.children[0].geometry,original)
  for(const name of ['face-0','limb','wear-man','wear-rafi']){
    const data=readFileSync(new URL('../public/art/portraits/'+name+'.bin',import.meta.url))
    await installPortrait(name,new Uint8Array(data).buffer)
  }
  const queue=[]
  globalThis.requestAnimationFrame=f=>queue.push(f)
  t.after(()=>{delete globalThis.requestAnimationFrame})
  const builds=t.mock.method(HumanMesh.prototype,'geometry')
  // The only on-foot tick while driving is weather. Only the seat is posed.
  for(let i=0;i<180;i++){
    for(const callback of queue.splice(0))callback()
    const before=builds.mock.callCount()
    player.userData.conditions({rain:true,dt:1/60})
    borrowLook(rider,player,true)
    pose(i/60,8,.2,false,1/60)
    assert.ok(builds.mock.callCount()-before<=1)
    assert.equal(rider.children[0].geometry,player.children[0].geometry)
  }
  const next=rider.children[0].geometry
  assert.notEqual(next,original)
  assert.ok(next.index.count<original.index.count)
  assert.equal(freed,1)
  assert.equal(builds.mock.callCount(),2) // The styled body, then the player's cut.
  assert.equal(head.rotation.y,.75)
  assert.equal(player.visible,false)
  const {actorCloth,outfitDye}=uniforms(rider)
  assert.equal(actorCloth.value.x,next.userData.headStart)
  assert.equal(actorCloth.value.y,player.userData.motion.wet)
  assert.equal(outfitDye.value.getHex(),0x267943)
  assert.equal(rider.userData.embroidery,'blue')
  assert.equal(rider.userData.cut,2)
  assert.equal(rider.userData.hair,1)
  assert.equal(uniforms(player).actorCloth.value.x,0)
  borrowLook(rider,player,false,true)
  assert.equal(actorCloth.value.x,next.userData.headStart)
  borrowLook(rider,player)
  assert.equal(actorCloth.value.x,0)
  releaseSeat(rider)
})
