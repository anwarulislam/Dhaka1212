import test from 'node:test'
import assert from 'node:assert/strict'
import {createMarchVoice} from '../src/march-voice.js'

const loud={voices:90,volume:75,mute:false}
const word=(id,since=0)=>({now:{kind:'call',line:{id,seconds:4}},since,t:10+since,next:null})

function walk(t){
  const media=[],knob=()=>({setTargetAtTime(){}}),node=()=>({gain:knob(),frequency:knob(),pan:knob(),Q:knob(),connect:n=>n})
  const ctx={currentTime:0,createMediaElementSource:node,createGain:node,createBiquadFilter:node,createStereoPanner:node}
  const mixer={shows:new Set(),ctx,bus:node()},voice=createMarchVoice({mixer,pos:{x:0,z:0},camYaw:0})
  let stamp=0
  t.mock.method(performance,'now',()=>stamp)
  globalThis.document={hidden:false}
  globalThis.Audio=class{
    constructor(){Object.assign(this,{paused:true,readyState:4,playbackRate:1,currentTime:0});media.push(this)}
    addEventListener(event,fn){this[event]=fn}
    removeAttribute(){this.src=''}
    load(){} pause(){this.paused=true} play(){this.paused=false;return Promise.resolve()}
  }
  t.after(()=>{voice.dispose();delete globalThis.Audio;delete globalThis.document})
  // Inside the shop the march is heard through a wall without a subtitle.
  const [show]=mixer.shows
  return {media,show,voice,advance:ms=>{stamp+=ms},say:w=>voice.update(w,1,{indoors:true})}
}

test('muted, hidden and paused marches request no clips and resume on the right call',t=>{
  const {media,show,voice,say}=walk(t)
  say(word('one'))
  for(const opts of [{mute:true},{voices:0},{volume:0}])show.mix({...loud,...opts},true)
  show.mix(loud,false)
  document.hidden=true;show.mix(loud,true);document.hidden=false
  assert.equal(media.filter(m=>m.src).length,0)
  show.mix(loud,true)
  assert.equal(voice.heard,true);assert.equal(media[0].src,'/audio/march/one.mp3')
  say(word('two',2));show.mix({...loud,voices:0},true)
  assert.equal(voice.heard,false);assert.equal(media[0].src,'/audio/march/one.mp3')
  show.mix(loud,true)
  assert.equal(media[0].src,'/audio/march/two.mp3');assert.equal(media[0].currentTime,2)
})

test('a conversation that stops the march clock cannot repeat the same half second',t=>{
  const {media,show,voice,say,advance}=walk(t)
  say(word('one',1));show.mix(loud,true)
  media[0].currentTime=1.6;advance(600);show.mix(loud,true)
  assert.equal(voice.heard,false);assert.equal(media[0].currentTime,1.6)
  say(word('one',2.5));show.mix(loud,true)
  assert.equal(voice.heard,true);assert.equal(media[0].currentTime,2.5)
})

test('a failed crowd loop cannot repeat the applause from the previous address',t=>{
  const {media,show,say}=walk(t)
  const quiet={now:null,next:null},clap={now:{kind:'clap'},next:null}
  say(quiet);show.mix(loud,true)
  const crowd=media[2]
  crowd.error()
  say(clap);show.mix(loud,true)
  assert.equal(crowd.src,'/audio/tsc/applause-small.mp3');assert.equal(crowd.paused,false)
  say(quiet);show.mix(loud,true)
  assert.equal(crowd.paused,true)
})
