import test from 'node:test'
import assert from 'node:assert/strict'
import {statSync} from 'node:fs'
import {createPeopleVoices,marketCast,streetCast,streetCue} from '../src/people-voices.js'
import {passerby,answer,greeting,localNews} from '../src/foot-talk-life.js'
import {localCue,localVoice} from '../src/place-voices.js'
import {cues,replies,streetResponses} from '../src/people-lines.js'
import {counters,riddles} from '../src/bazaar-stock.js'
import {regulars} from '../src/bazaar-favours.js'
import {sampleMouth} from '../src/viseme.js'

test('every cast slot has its own playable, disjoint speech regions',()=>{
  const keys=[...streetCast,...marketCast,...Object.keys(counters),'student','guide','attendant','merchant']
  assert.equal(new Set(keys).size,keys.length)
  for(const key of keys){
    const path=new URL('../public/audio/people/'+key+'.mp3',import.meta.url)
    assert.ok(statSync(path).size>10000,key)
    assert.equal(cues[key].length,streetCast.includes(key)?streetResponses.length+2:replies[key].length)
    let last=0
    for(const [start,duration] of cues[key]){
      assert.ok(start>=last&&duration>.25,key)
      last=start+duration
    }
  }
  for(const [id,data] of Object.entries(counters))assert.equal(replies[id][0],data[3])
  assert.deepEqual(replies.books.slice(4),riddles.map(r=>r[0]))
  regulars.forEach((row,i)=>assert.deepEqual(replies[marketCast[i]].slice(0,2),[row[4],row[6]]))
})

test('residents keep their voice for a second hello, local news, apologies and work',()=>{
  for(let i=0;i<streetCast.length;i++){
    const m=passerby(i,{})
    const check=line=>assert.ok(cues[streetCast[m.id]][streetCue(m,line[0])],line[0])
    check(greeting(m))
    check(answer(m,'hello'));check(answer(m,'hello'));check(greeting(m))
    check(answer(m,'tease'));check(greeting(m));check(answer(m,'apology'))
    m.offence='hit';check(greeting(m));check(answer(m,'apology'))
    m.helped=true;check(greeting(m))
    for(const [x,z] of [[0,0],[480,4530],[1420,-3090],[-2690,-5740]]){
      for(let n=0;n<3;n++)check(localNews({pos:{x,z}},m))
    }
    for(const key of ['blackout','rain','eid','night']){
      m.gossip=0;check(localNews({[key]:true},m))
    }
    assert.equal(streetCue(m,'unrecorded'),-1)
  }
})

test('role and action select a recorded line for landmark visitors and hosts',()=>{
  for(const role of ['medic','seller','student','staff','visitor'])for(const female of [true,false]){
    const person={role,female,site:{university:true},seed:3}
    const bank=cues[localVoice(person)]
    for(const id of ['meet','hello','stamp','tea','tip','favour','exhibit']){
      assert.ok(bank[localCue(person,id,0)])
      assert.ok(bank[localCue(person,id,4)])
    }
    assert.ok(bank[localCue(person,'give',3,'favourite')])
  }
})

test('a delayed decode cannot speak over a new reply and a stopped clip releases the mouth',async t=>{
  const started=[],fetches=[]
  const pcm=new Float32Array(24000).fill(.12)
  const buffer={duration:1,sampleRate:24000,getChannelData:()=>pcm}
  const ctx={
    currentTime:3,decodeAudioData:async()=>buffer,
    createBufferSource:()=>({connect(){},disconnect(){},stop(){},start(){started.push(this)}}),
    createGain:()=>({connect(){},disconnect(){},gain:{cancelScheduledValues(){},setTargetAtTime(){}}})
  }
  t.mock.method(globalThis,'fetch',url=>new Promise(resolve=>fetches.push(()=>resolve({ok:true,arrayBuffer:async()=>url}))))
  const g={mixer:{ctx},settings:{voices:75}},v=createPeopleVoices(g)
  const late=v.speak('asha',0),first=v.speak('joy',0)
  fetches[1]();assert.equal(await first,true)
  fetches[0]();assert.equal(await late,false)
  assert.equal(started.length,1)
  assert.equal(v.sample(.05).level,0)
  ctx.currentTime+=.1
  assert.ok(v.sample(.05).level>.25)
  await v.speak('joy',0)
  started[0].onended()
  assert.equal(fetches.length,2)
  assert.ok(v.playing&&g.mixer.chatting)
  v.stop()
  assert.equal(v.sample(.1).level,0)
  assert.equal(g.mixer.chatting,false)
  assert.equal(sampleMouth(buffer,.24,0,.24).level,0)
  pcm.fill(0)
  assert.equal(sampleMouth(buffer,.32).level,0)
})
