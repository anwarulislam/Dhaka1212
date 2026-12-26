import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {PerspectiveCamera,Scene} from 'three'
import {createWalker} from '../src/streetlife-people.js'
import {installPortrait} from '../src/portrait-art.js'
import {createRiverRun} from '../src/boat.js'
import {makeCraft} from '../src/ghat-craft.js'

test('both speedboats pick up late art while the captain keeps the helm pose',async t=>{
  const cam=new PerspectiveCamera(),scene=new Scene(),keys=new Set()
  for(let i=0;i<3;i++)createWalker(i)
  // Only the hull lettering, flag and foam need a canvas.
  const paint={fillRect(){},fillText(){},beginPath(){},arc(){},ellipse(){},fill(){}}
  globalThis.document={createElement:()=>({getContext:()=>paint})}
  t.after(()=>{delete globalThis.document})
  const story=createRiverRun(scene),port=makeCraft(scene,cam,false)
  delete globalThis.document
  const trip={x:0,z:0,yaw:0,elapsed:0,speed:0}
  story.start(1);port.start(trip,1)
  const drivers=[]
  scene.traverseVisible(o=>{if(o.isSkinnedMesh)drivers.push(o)})
  assert.equal(drivers.length,2)
  const old=drivers[0].geometry,arm=drivers[0].skeleton.bones[5].rotation.x
  for(const name of ['face-1','limb','wear-woman']){
    const data=readFileSync(new URL('../public/art/portraits/'+name+'.bin',import.meta.url))
    await installPortrait(name,new Uint8Array(data).buffer)
  }
  story.frame(1/60,keys,cam)
  port.frame(1/60,trip,keys)
  for(const driver of drivers){
    assert.notEqual(driver.geometry,old)
    assert.ok(driver.geometry.index.count<old.index.count)
    assert.equal(driver.skeleton.bones[5].rotation.x,arm)
  }
})
