import test from 'node:test'
import assert from 'node:assert/strict'
import {Mixer} from '../src/audio.js'

// Record the policy at the instant the browser can select each resource.
// Setting preload after new Audio(url) is too late on some browsers.
function mixer(t){
  const requests=[],started=[],bound=new Set()
  class Media {
    paused=true
    readyState=4
    preload='auto'
    constructor(url){if(url)this.src=url}
    set src(url){requests.push([url,this.preload]);this.url=url}
    get src(){return this.url}
    removeAttribute(key){if(key==='src')this.url=undefined}
    pause(){this.paused=true}
    play(){this.paused=false;started.push(this.src);return Promise.resolve()}
  }
  class Context {
    currentTime=1
    resume(){return Promise.resolve()}
    createGain(){return {gain:{setTargetAtTime(value){this.value=value}},connect(node){return node}}}
    createMediaElementSource(media){
      assert.ok(!bound.has(media),'media connected twice')
      bound.add(media)
      return {connect(node){return node}}
    }
  }
  for(const [name,value] of Object.entries({Audio:Media,AudioContext:Context,document:{hidden:false}})){
    const old=Object.getOwnPropertyDescriptor(globalThis,name)
    Object.defineProperty(globalThis,name,{value,configurable:true})
    t.after(()=>{if(old)Object.defineProperty(globalThis,name,old);else delete globalThis[name]})
  }
  return {audio:new Mixer(),requests,started}
}
const settings={volume:80,music:100,voices:100}

test('only the two menu layers preload, all loops unlock together on the first gesture',t=>{
  const {audio,requests,started}=mixer(t)
  audio.reset()
  audio.update(settings,null,false)
  const urls=policy=>requests.filter(([,p])=>p===policy).map(([url])=>url).sort()
  assert.deepEqual(urls('auto'),['/audio/city.mp3','/audio/theme.mp3'])
  assert.deepEqual(urls('none'),['ad','door','engine','folk','rain','rock','shop'].map(k=>'/audio/'+k+'.mp3'))
  assert.deepEqual(started,[])
  audio.start()
  assert.deepEqual(started,['theme','engine','rain','city','rock','folk'].map(k=>'/audio/'+k+'.mp3'))
  audio.start()
  assert.equal(started.length,6)
  audio.update(settings,null,false)
  assert.equal(audio.gains.theme.gain.value,.31)
  assert.equal(audio.gains.city.gain.value,.19)
  for(const id of ['rain','engine','rock','folk'])assert.equal(audio.gains[id].gain.value,0)
})

test('the radio and door still work without loading or playing the jam ad on a free road',t=>{
  const {audio,started}=mixer(t)
  audio.start();audio.reset()
  const g={radio:2,rain:1,type:'bike',time:0}
  audio.update(settings,g,true)
  assert.equal(audio.gains.rock.gain.value,.38)
  assert.equal(audio.gains.rain.gain.value,3.8)
  assert.equal(audio.ad.preload,'none')
  g.time=48;g.radio=0
  audio.update(settings,g,true)
  assert.equal(audio.ad.preload,'none')
  g.radio=3
  audio.update(settings,g,true)
  assert.equal(audio.ad.preload,'none')
  assert.equal(audio.gains.folk.gain.value,.58)
  assert.equal(audio.gains.rock.gain.value,0)
  assert.equal(started.length,6)
  g.time=52
  audio.update(settings,g,true)
  g.time=169
  audio.update(settings,g,true)
  assert.equal(started.length,6)
  audio.effect('door')
  assert.equal(started[6],'/audio/door.mp3')
})

test('the radio ducks only during a jam spot and never resumes a partial ad over dialogue',t=>{
  const {audio,started}=mixer(t)
  audio.start();audio.reset()
  const car=z=>({pos:{x:0,y:0,z},l:4,w:2,yaw:0,active:true,rig:{visible:true},speed:.5})
  const g={time:0,type:'sedan',radio:2,speed:.5,body:car(0),traffic:{drivers:[car(-5),car(-10)]}}
  audio.update(settings,g,true)
  assert.equal(audio.ad.preload,'auto')
  assert.equal(started.length,6)
  for(let i=1;i<=20;i++){g.time=i/4;audio.update(settings,g,true)}
  assert.equal(started[6],'/audio/ad.mp3')
  assert.equal(audio.gains.rock.gain.value,.38*.37)
  audio.ad.currentTime=1.3
  audio.say(3)
  audio.update(settings,g,true)
  assert.equal(started[7],'/audio/vo/3.mp3')
  assert.ok(audio.ad.paused)
  assert.equal(audio.ad.currentTime,0)
  audio.voice.ended=true;audio.voice.pause()
  for(let i=21;i<=60;i++){g.time=i/4;audio.update(settings,g,true)}
  assert.equal(audio.gains.rock.gain.value,.38)
  assert.equal(started.length,8)
})
