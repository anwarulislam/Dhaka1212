import test from 'node:test'
import assert from 'node:assert/strict'
import {Object3D} from 'three'
import {createWalker} from '../src/streetlife-people.js'
import {portraitsReady} from '../src/portrait-art.js'
import {borrowLook} from '../src/ride-pose.js'

test('a body sends for its art when it is first drawn, for itself or for a rider',async t=>{
  const asked=[]
  t.mock.method(globalThis,'fetch',async url=>{asked.push(url.split('/').at(-1));return new Response(null,{status:503})})
  t.mock.method(console,'info',()=>{})
  const [rafi,nila,babu]=[0,1,2].map(id=>createWalker(id)),rider=createWalker(0)
  const cast={stranger:createWalker(11),rowshan:createWalker(4,{campus:true,senior:true})}
  globalThis.document={}
  t.after(()=>{delete globalThis.document})
  for(let i=0;i<50;i++)for(const a of [rafi,nila,babu])a.userData.idle(i/60)
  await portraitsReady()
  assert.deepEqual(asked,[])
  rafi.children[0].onBeforeRender()
  await portraitsReady()
  assert.deepEqual(asked.sort(),['face-0.bin','limb.bin','wear-man.bin','wear-rafi.bin'])
  borrowLook(rider,nila)
  rider.children[0].onBeforeRender();rider.children[0].onBeforeRender()
  await portraitsReady()
  assert.deepEqual(asked.slice(4).sort(),['face-1.bin','wear-woman.bin'])
  // Named people are fetched as the camera comes near, passers-by only in close-up.
  cast.stranger.children[0].onBeforeRender()
  await portraitsReady()
  assert.equal(asked.length,6)
  const camera=new Object3D(),draw=z=>{camera.position.z=z;camera.updateMatrixWorld();cast.rowshan.children[0].onBeforeRender(null,null,camera)}
  draw(60)
  await portraitsReady()
  assert.equal(asked.length,6)
  draw(8);draw(8)
  await portraitsReady()
  assert.deepEqual(asked.slice(6),['face-15.bin'])
})
