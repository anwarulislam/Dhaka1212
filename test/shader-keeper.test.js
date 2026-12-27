import test from 'node:test'
import assert from 'node:assert/strict'
import {keepShaders} from '../src/shader-keeper.js'

// The part of WebGLPrograms in three.js that shares and frees programs.
function rig(){
  const info={programs:[]},r={info,linked:0,
    use(key){let p=info.programs.find(p=>p.cacheKey===key);if(p)p.usedTimes++;else{p={cacheKey:key,usedTimes:1};info.programs.push(p);r.linked++}return p},
    free(p){if(--p.usedTimes===0){const i=info.programs.indexOf(p);info.programs[i]=info.programs.at(-1);info.programs.pop()}}}
  return r
}

test('a place that is visited again finds its shaders still linked',()=>{
  const visit=keeper=>{
    const r=rig(),keep=keeper?keepShaders(r):()=>{}
    r.use('street');keep()
    for(let i=0;i<4;i++){const here=['sign','glass','lamp'].map(k=>r.use(k));keep();keep();for(const p of here)r.free(p);keep()}
    return r
  }
  assert.equal(visit(false).linked,1+4*3);assert.equal(visit(true).linked,4)
  // Each is held once, however often it is used.
  assert.deepEqual(visit(true).info.programs.map(p=>p.usedTimes),[2,1,1,1])
})

test('there is a limit, and a restored graphics chip starts again',()=>{
  const r=rig(),keep=keepShaders(r,3)
  for(const k of 'abcd')r.use(k)
  keep();for(const k of 'ef'){r.use(k);keep()}
  assert.ok(r.info.programs.filter(p=>p.usedTimes===2).length<=4)
  const before=r.info.programs;r.info.programs=[];r.use('a');keep()
  assert.notEqual(before,r.info.programs);assert.equal(r.info.programs[0].usedTimes,2)
  r.info.programs=null;keep()
})
