import test from 'node:test'
import assert from 'node:assert/strict'
import {createStreetSound,hear,render,soundKinds} from '../src/living-sound.js'
import {work} from '../src/build-ahead.js'

const loops=['hammer','anvil','spoon','kettle','frying','saw','machine','sewing','trolley','cart','generator','fountain']
test('every sound is audible, clean and closes without a click',()=>{
  for(const kind of soundKinds){
    const a=render(kind);let top=0,sum=0,step=0
    for(let i=0;i<a.length;i++){assert.ok(Number.isFinite(a[i]),kind);top=Math.max(top,Math.abs(a[i]));sum+=a[i]*a[i];if(i)step=Math.max(step,Math.abs(a[i]-a[i-1]))}
    assert.ok(top>.25&&top<.861,kind+' peaks at '+top);const loud=Math.sqrt(sum/a.length);assert.ok(loud>.02&&loud<.23,kind+' is at '+loud)
    if(loops.includes(kind))assert.ok(Math.abs(a[0]-a[a.length-1])<=step+.02,kind+' has a seam')
    else assert.ok(Math.abs(a[a.length-1])<.03,kind+' is cut off')
  }
  assert.deepEqual(render('hammer'),render('hammer'),'The same hammer every time')
})

// Just enough of a sound card.
function card(){
  const param=()=>({value:0,setTargetAtTime(v){this.value=v}}),node=o=>Object.assign({connect(n){return n},disconnect(){}},o)
  const started=[]
  return {started,currentTime:0,destination:{},createGain:()=>node({gain:param()}),createStereoPanner:()=>node({pan:param()}),createBiquadFilter:()=>node({frequency:param(),Q:param()}),
    createBuffer:(c,n,r)=>({duration:n/r,copyToChannel(){}}),createBufferSource(){const s=node({playbackRate:param(),start(){this.on=true},stop(){this.on=false}});started.push(s);return s}}
}
const world=(quality='High')=>{const ctx=card();return {settings:{quality},pos:{x:0,z:0},camYaw:0,mixer:{ctx,bus:{},shows:new Set()}}}
const opts={voices:95,mute:false}
const run=(g,s,n=12)=>{for(let i=0;i<n;i++){for(const show of g.mixer.shows)show.mix(opts,true);s.update(.11);g.mixer.ctx.currentTime+=.11}}

test('the nearest things sound, from their own side, and only a few at once',()=>{
  const g=world(),s=createStreetSound(g),spots=Array.from({length:9},(_,i)=>s.place({kind:loops[i],x:i-1,z:0,reach:12}))
  run(g,s)
  assert.equal(s.playing,4);assert.deepEqual(spots.filter(p=>p.line).map(p=>p.x).sort((a,b)=>a-b),[-1,0,1,2])
  assert.ok(hear(g,{x:3,z:0,reach:10})[1]>.7&&hear(g,{x:-3,z:0,reach:10})[1]<-.7)
  g.camYaw=Math.PI;assert.ok(hear(g,{x:3,z:0,reach:10})[1]<-.7,'turned round')
  g.pos.x=7;run(g,s);assert.ok(spots[8].line&&!spots[0].line)
  spots[8].on=false;run(g,s);assert.ok(!spots[8].line);spots[7].end();run(g,s);assert.equal(s.spots.length,8)
  assert.equal(createStreetSound(world('Performance')).playing,0)
})
test('a bell rings once, mute and a closed menu silence the street',()=>{
  const g=world('Performance'),s=createStreetSound(g)
  for(let i=0;i<5;i++)s.place({kind:'machine',x:i,z:0})
  run(g,s);assert.equal(s.playing,3)
  assert.ok(s.ring('bell',1,0));assert.equal(s.playing,3)
  assert.equal(s.ring('bell',90,0),false,'too far')
  run(g,s,14);assert.equal(s.playing,3)
  const live=()=>g.mixer.ctx.started.filter(q=>q.on&&q.loop).length
  assert.equal(live(),3)
  for(const show of g.mixer.shows)show.mix({...opts,mute:true},true)
  s.update(.2);assert.equal(live(),0);assert.equal(s.playing,0)
  run(g,s);assert.equal(live(),3)
  s.dispose();assert.equal(live(),0);assert.equal(g.mixer.shows.size,0)
  assert.throws(()=>createStreetSound(world()).place({kind:'trumpet'}))
})
test('while the street is drawn a tape is made a little per frame, and an early bell rings a moment later',()=>{
  work()                                                 // the street is being drawn
  const g=world(),s=createStreetSound(g),guitar=s.place({kind:'guitar',x:1,z:0})
  let frames=0,rang=0
  const frame=()=>{for(const show of g.mixer.shows)show.mix(opts,true);s.update(1/60);work(.2,.4);g.mixer.ctx.currentTime+=1/60;frames++}
  frame();assert.equal(guitar.line,null,'made in one go')
  s.ring('bell',0,1);assert.equal(g.mixer.ctx.started.filter(q=>!q.loop).length,0)
  while(frames<900&&!(guitar.line&&g.mixer.ctx.started.some(q=>!q.loop))){frame();rang=frames}
  assert.ok(guitar.line&&rang>4&&rang<900,'after '+rang+' frames')
  s.dispose()
})
