// The lengths of recorded lines are read from the folder of a part when
// somebody comes near. Whatever is missing there leaves a caption alone.
import test from 'node:test'
import assert from 'node:assert/strict'

const nodes=[],asked=[],shelf=new Map(),sounds=[]
globalThis.document={hidden:false,createElement:()=>({className:'',hidden:false,innerHTML:'',firstChild:{textContent:''}}),body:{appendChild:n=>nodes.push(n)},querySelector:()=>null}
globalThis.fetch=async url=>{asked.push(url);if(!shelf.has(url))throw Error('offline');const v=shelf.get(url);return {ok:v!==404,json:async()=>{if(typeof v==='string')throw SyntaxError(v);return v}}}
globalThis.Audio=class{
  constructor(){this.on={};this.paused=true;this.ended=false;this.error=null;this.readyState=4;this.currentTime=0;sounds.push(this)}
  addEventListener(n,f){this.on[n]=f}
  set src(v){this.url=v;this.currentTime=0;this.ended=false;this.error=null}
  play(){this.paused=false;return Promise.resolve()}
  pause(){this.paused=true}
  removeAttribute(){this.url=null}
}
const {createLineVoice,reading}=await import('../src/living-voice.js')
const knob=()=>({value:0,setTargetAtTime(){}}),node=()=>({type:'',frequency:knob(),pan:knob(),gain:knob(),connect:n=>n,disconnect(){}})
const game=(o={})=>({pos:{x:0,z:0},camYaw:0,settings:{subtitle:'Both',mute:false,voices:100,volume:100,...o},mixer:{shows:new Set(),bus:{},ctx:{currentTime:0,createBiquadFilter:node,createStereoPanner:node,createGain:node,createMediaElementSource:node}}})
const line=(id,rest)=>({id,who:'হাশেম চাচা',name:'Hashem chacha',bn:'চা ঠিকই আছে চাচা, আপনের ঘুমটা কাটে নাই।',en:'The tea’s fine, chacha.',...rest})
const here={x:1,z:1,reach:15},rest=()=>new Promise(r=>setTimeout(r,5))
// How long a line stays, in seconds of play. `each` sees every frame.
function lasts(voice,each){let t=0;while((voice.busy)&&t<30){voice.update(.05);each?.();t+=.05}return t}

test('a recorded line lasts as long as its recording, whatever its module says',async()=>{
  shelf.set('/audio/a/index.json',{'a-1':4.2,'a-2':1.1});const g=game(),v=createLineVoice(g,'audio/a/')
  assert.deepEqual(asked,[],'nobody reads the list before the part wakes up')
  v.update(.05);await rest();assert.deepEqual(asked,['/audio/a/index.json'])
  v.say(line('a-1',{silent:true}),here);v.update(.05);assert.equal(sounds.at(-1).url,'/audio/a/a-1.mp3')
  assert.ok(Math.abs(lasts(v)-4.45)<.2)
  v.say(line('a-3'),here);const t=lasts(v);assert.ok(Math.abs(t-reading(line('a-3'))-.25)<.2,'a line without a recording stays for a reading time, not '+t)
  assert.equal(sounds.at(-1).url,'/audio/a/a-1.mp3','and nobody asks for its file')
})
test('the list is read once, for every visit and every game',async()=>{
  const before=asked.length,one=createLineVoice(game(),'audio/a/'),two=createLineVoice(game(),'audio/a/')
  one.update(.05);two.update(.05);one.dispose();const again=createLineVoice(game(),'audio/a/');again.update(.05);await rest()
  assert.equal(asked.length,before)
  // Two games speak at once and do not take each other’s words.
  two.say(line('a-1'),here);again.say(line('a-2'),here);two.update(.05);again.update(.05)
  assert.equal(two.speaking.id,'a-1');assert.equal(again.speaking.id,'a-2');two.dispose();assert.equal(again.speaking.id,'a-2')
})
test('the hall and the election bring their own lengths',async()=>{
  const before=asked.length
  for(const f of ['audio/tsc/','audio/election/']){const v=createLineVoice(game(),f);v.say(line('x',{seconds:2}),here);v.update(.05);assert.ok(sounds.at(-1).url.endsWith('x.mp3'));assert.ok(Math.abs(lasts(v)-2.25)<.2)}
  await rest();assert.equal(asked.length,before)
})
test('no list, a broken list or no file leave the caption alone',async()=>{
  shelf.set('/audio/c/index.json',404);shelf.set('/audio/d/index.json','<html>');shelf.set('/audio/e/index.json',{'e-1':1})
  for(const f of ['b','c','d']){
    const v=createLineVoice(game(),'audio/'+f+'/'),n=sounds.length;v.say(line(f+'-1'),here);v.update(.05);await rest()
    const t=lasts(v);assert.ok(Math.abs(t-reading(line(f))-.25)<.3,f+' '+t);assert.ok(!sounds.slice(n).some(s=>s.url))
  }
  const v=createLineVoice(game(),'audio/e/');v.update(.05);await rest();v.say(line('e-1'),here);v.update(.05)
  const s=sounds.at(-1);s.error={code:4};s.readyState=0;s.on.error()
  assert.ok(lasts(v)>2.8,'the caption of a missing file was gone before anybody could read it')
})
test('the first words wait for a slow list, but not for long, and not at all without sound',()=>{
  const slow=globalThis.fetch;globalThis.fetch=()=>new Promise(()=>{})
  const loud=createLineVoice(game(),'audio/f/'),mute=createLineVoice(game({mute:true}),'audio/f/')
  for(const v of [loud,mute])v.say(line('f-1'),here)
  loud.update(.05);mute.update(.05);assert.equal(loud.speaking,null);assert.ok(mute.speaking)
  for(let i=0;i<22;i++)loud.update(.05);assert.ok(loud.speaking);globalThis.fetch=slow
})
test('without sound a line stays long enough to be read, and no file is fetched',async()=>{
  for(const o of [{mute:true},{voices:0},{volume:0}]){
    const v=createLineVoice(game(o),'audio/a/'),n=sounds.length;v.update(.05);await rest();v.say(line('a-2'),here);const t=lasts(v)
    assert.ok(t>2.8,'gone after '+t);assert.ok(!sounds.slice(n).some(s=>s.url))
  }
})
test('a recording that begins late is not cut off',async()=>{
  const v=createLineVoice(game(),'audio/a/');v.update(.05);await rest();v.say(line('a-1'),here);v.update(.05)
  const s=sounds.at(-1);s.readyState=0;for(let i=0;i<20;i++)v.update(.05)
  s.readyState=4;s.paused=false;let end=0
  for(let i=0;i<200&&v.speaking;i++){v.update(.05);if(i>8)s.currentTime+=.05;end=s.currentTime}
  assert.ok(end>=4.2,'cut at '+end)
})
test('one voice at a time, and a new visit does not repeat the last one',async()=>{
  const v=createLineVoice(game(),'audio/a/');v.update(.05);await rest()
  v.say(line('a-1'),here);v.say(line('a-2'),here);const order=[];lasts(v,()=>{const id=v.speaking?.id;if(id&&order.at(-1)!==id)order.push(id)})
  assert.deepEqual(order,['a-1','a-2'])
  v.say(line('a-1'),here);v.update(.05);v.dispose();assert.equal(v.busy,false);assert.equal(sounds.at(-1).url,null)
})
