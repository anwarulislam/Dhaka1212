import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {PerspectiveCamera} from 'three'
import {createWalker} from '../src/streetlife-people.js'
import {portraitsReady,portraitPack} from '../src/portrait-art.js'

function stream(t,request){
  globalThis.document={}
  globalThis.requestIdleCallback=cb=>queueMicrotask(cb)
  t.after(()=>{delete globalThis.document;delete globalThis.requestIdleCallback})
  t.mock.method(globalThis,'fetch',async url=>{
    const file=url.split('/').at(-1)
    const error=request(file)
    if(error)return error
    return new Response(readFileSync(new URL('../public/art/portraits/'+file,import.meta.url)))
  })
}
function draw(walker,metres){
  const camera=new PerspectiveCamera()
  camera.position.z=metres
  camera.updateMatrixWorld()
  walker.children[0].onBeforeRender(null,null,camera)
}

test('a distant shopkeeper only requests art when the camera approaches',async t=>{
  const requested=[]
  const keeper=createWalker(6,{portrait:true})
  stream(t,file=>{requested.push(file)})
  draw(keeper,120);draw(keeper,9)
  await portraitsReady()
  assert.deepEqual(requested,[])
  draw(keeper,8)
  await portraitsReady()
  draw(keeper,2)
  await portraitsReady()
  assert.deepEqual(requested.sort(),['face-14.bin','limb.bin','wear-woman.bin'])
})

test('a missing final jacket still lets the visible player wear the sculpted face',async t=>{
  const hero=createWalker(0),initial=hero.children[0].geometry
  let jacket=false
  stream(t,file=>{
    if(file!=='wear-rafi.bin')return
    jacket=true
    // The animation sees the successful files while the jacket is pending.
    hero.userData.idle(1)
    return new Response(null,{status:404})
  })
  draw(hero,12)
  await portraitsReady()
  assert.ok(jacket&&portraitPack('face-0'))
  assert.equal(portraitPack('wear-rafi'),null)
  assert.equal(hero.children[0].geometry,initial)
  hero.userData.idle(2)
  assert.notEqual(hero.children[0].geometry,initial)
  assert.ok(hero.children[0].geometry.index.count<initial.index.count)
})

test('only the chosen player preloads, and repeated draws reuse the in-flight assets',async t=>{
  const {preparePlayer,portraitPieces,portraitSet}=await import('../src/portrait-art.js')
  const hero=createWalker(2),requested=[]
  stream(t,file=>{requested.push(file)})
  const expected=['face-2.bin','wear-babu.bin','wear-large.bin']
  if(!portraitPack('limb'))expected.push('limb.bin')
  preparePlayer(2)
  preparePlayer(2)
  draw(hero,5)
  assert.deepEqual(requested.sort(),expected.sort())
  await portraitsReady()
  assert.ok(portraitSet(portraitPieces(2,2,true)))
  assert.equal(portraitPack('face-1'),undefined)
})
