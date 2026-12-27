// The strip that shows a spoken line. The older strip of place-voices.js
// stands at the same place, so only one of the two may be seen.
import test from 'node:test'
import assert from 'node:assert/strict'

const nodes=[],classes=n=>n.className.split(' ')
globalThis.document={
  createElement:()=>({className:'',hidden:false,innerHTML:'',firstChild:{textContent:''}}),
  body:{appendChild:n=>nodes.push(n)},
  querySelector:()=>nodes.find(n=>classes(n).includes('voice-cue')&&!classes(n).includes('living-cue')&&!n.hidden)||null
}
const {createLineVoice}=await import('../src/living-voice.js')
const line={id:'m-book-3',who:'সাদিয়া',name:'Sadia',bn:'গত মাসেও বিশ পাতা বাকি ছিল।',en:'It was twenty pages last month as well.'}

test('an answer to the visitor takes the place of an overheard line',()=>{
  const g={pos:{x:0,z:0},settings:{subtitle:'Both'},camYaw:0},voice=createLineVoice(g,'x/')
  const run=(seconds,each)=>{for(let i=0;i<seconds*20;i++){voice.update(.05);each?.()}}
  voice.say(line,{x:1,z:1,reach:15});run(.3)
  const mine=nodes[0];assert.equal(mine.hidden,false,'the overheard line is shown')
  const other=document.createElement('div');other.className='voice-cue';document.body.appendChild(other)
  run(1.5,()=>assert.ok(mine.hidden,'two strips at one place'))
  // When the answer is over before the line, the line comes back.
  other.hidden=true;run(.1);assert.equal(mine.hidden,false)
  run(20);assert.equal(mine.hidden,true);assert.equal(voice.busy,false)
})

test('words do not stay on screen while a talk or a ride stops the street',async()=>{
  const shows=new Set(),g={pos:{x:0,z:0},settings:{subtitle:'Both'},camYaw:0,mixer:{shows}},voice=createLineVoice(g,'x/')
  voice.say({...line,id:'m-book-4',bn:'আরেকটা কথা।'},{x:1,z:1,reach:15});voice.update(.05);voice.update(.05)
  const strip=nodes[0];assert.equal(strip.hidden,false)
  // Only the mixer runs on. A moment later the strip is empty.
  const mix=()=>{for(const s of shows)s.mix({voices:100},true)}
  mix();assert.equal(strip.hidden,false)
  await new Promise(r=>setTimeout(r,430))
  mix();assert.equal(strip.hidden,true)
  voice.update(.05);assert.equal(strip.hidden,false,'and comes back with the street')
})
