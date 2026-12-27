import test from 'node:test'
import assert from 'node:assert/strict'
import {work,waiting} from '../src/build-ahead.js'
import {createWalker} from '../src/streetlife-people.js'
import {portraitsReady,wakePortraits} from '../src/portrait-art.js'

test('a passer-by prepared on the way costs no download until they are close',async t=>{
  const asked=[],{fetch}=globalThis
  const pen=new Proxy({},{get:(o,k)=>k in o?o[k]:/^create/.test(k)?()=>({addColorStop(){}}):()=>{},set:(o,k,v)=>(o[k]=v,true)})
  globalThis.document={createElement:()=>({getContext:()=>pen})}
  // A connection that never delivers: the body must not wait for it either.
  globalThis.fetch=async url=>{asked.push(/([\w-]+)\.bin/.exec(url)[1]);return {ok:false,status:503}}
  t.after(()=>{globalThis.fetch=fetch;delete globalThis.document})
  wakePortraits()
  let now=0
  t.mock.method(performance,'now',()=>now)
  const tick=()=>{now+=1000/60;work(0,0)},walker=createWalker(5),{prepare,detail}=walker.userData
  tick()
  assert.equal(prepare(),false)
  await portraitsReady()
  assert.deepEqual(asked,[],'nothing is fetched for somebody who may turn off')
  let frames=0
  while(!prepare(true)){assert.ok(++frames<200);tick()}
  assert.equal(waiting(),0)
  const street=walker.children[0].geometry
  detail(true)
  assert.notEqual(walker.children[0].geometry,street)
  await portraitsReady()
  assert.ok(asked.includes('face-5'),asked.join())
  assert.equal(new Set(asked).size,asked.length,'every file is asked for once')
})
