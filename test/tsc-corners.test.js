// What an independent reader found in the finished auditorium. Each of these
// failed before its correction.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {adda,clockLib,data,plan,visitor} from './tsc-lab.js'
import {Mixer} from '../src/audio.js'
import {promptOrder} from '../src/prompt-order.js'

const {isAct}=clockLib,{cart,hall}=plan
const listeners=me=>me.tsc.house
const acts=me=>me.tsc.now.plan.filter(s=>isAct(s.item))
const start=(quality='High',minute=700)=>{const me=visitor({quality});me.until(me.g.clock.ordinal+1,minute);me.putHall(0,2,[0,-12]);me.pass(12);return me}

test('the sounds of a game that rests leave the other game alone',()=>{
  const me=start(),{g}=me,shows=[...g.mixer.shows]
  assert.ok(shows.length>1);assert.ok(shows.every(s=>s.owner===g),'every sound knows its game')
  assert.ok(shows.some(s=>s.hush<.3),'the hall is quiet')
  // Only the part of the real mixer that asks the shows.
  const param=()=>({value:0,setTargetAtTime(v){this.value=v}}),clip=()=>({paused:true,ended:true,pause(){},play:()=>Promise.resolve()})
  const real=Object.assign(Object.create(Mixer.prototype),{shows:g.mixer.shows,ctx:g.mixer.ctx,voice:clip(),ad:clip(),jam:{update(){}},clips:{engine:{}},bus:{gain:param()},
    gains:Object.fromEntries(['engine','rain','theme','rock','folk','city'].map(k=>[k,{gain:param()}]))})
  const story={type:'foot',radio:1,time:0,pos:g.pos}
  let loud
  try{real.update(g.settings,g,true);loud=real.hushed;real.update(g.settings,story,true)}
  catch(e){assert.fail(e.stack)}
  assert.ok(loud<.3);assert.equal(real.hushed,1)
  // A laugh or a clap runs out by itself, at no volume.
  assert.deepEqual(me.sound.media.filter(m=>!m.paused&&!/laugh|applause|mic|chairs|murmur/.test(m.src)).map(m=>m.src),[],'nothing of the hall plays on')
  real.update(g.settings,g,true);assert.ok(real.hushed<.3,'and back again')
})

test('another quality in the settings keeps the house full',()=>{
  const me=start();me.until(me.g.clock.ordinal,acts(me).find(s=>s.item.kind==='debate').start+30);me.pass(3)
  const many=listeners(me);assert.ok(many>100,many+' listeners')
  me.g.settings.quality='Performance';me.pass(2)
  const few=listeners(me);assert.ok(few>40&&few<=many,few+' after the change')
  me.g.settings.quality='High';me.pass(2);assert.ok(listeners(me)>=many-2)
})

test('listeners stay for the next talk, nobody vanishes from the picture',()=>{
  for(const quality of ['High','Performance']){
    const me=start(quality,630),[a,b]=acts(me),{g}=me
    me.until(g.clock.ordinal,a.end-6);me.putHall(0,11,[0,-12]);me.pass(3)
    const before=listeners(me);let least=before,last=before,walked=0,drop=0
    me.pass((b.start+(b.end-b.start)/2-g.clock.minute)*2,()=>{const n=listeners(me);least=Math.min(least,n);drop=Math.max(drop,last-n);last=n},.1)
    assert.ok(least>=before*.6,quality+': '+before+' listeners, at one time only '+least);assert.ok(drop<=1,drop+' at once')
    const full=visitor({quality});full.until(g.clock.ordinal,g.clock.minute);full.putHall(0,11,[0,-12]);full.pass(3)
    assert.ok(listeners(me)>=listeners(full)*.55,quality+': '+listeners(me)+' of '+listeners(full))
  }
})

test('no speaker is in the hall twice',()=>{
  const me=start(),{g,scene}=me,slots=me.tsc.now.plan
  for(const [i,slot] of slots.entries())if(isAct(slot.item)&&slots[i-1]){
    me.until(g.clock.ordinal,Math.max(g.clock.minute,slot.start-8))
    me.pass(40,()=>{
      const names=[];scene.traverse(o=>{if(/^TSC · /.test(o.name))names.push(o.name)})
      assert.equal(new Set(names).size,names.length,slot.item.id+': '+names.sort().join(', '))
    },.25)
  }
})

test('the stools fill on foot, and after closing time they are empty',()=>{
  for(const quality of ['High','Performance']){
    const me=visitor({quality}),{g,tsc}=me;me.until(g.clock.ordinal+1,1000);me.put(9,31);me.pass(20)
    const eaters=()=>tsc.adda.people.crowd.filter(p=>cart.stools.some(s=>Math.hypot(p.x-s[0],p.z-s[1])<.3))
    const known=new Set(eaters());let popped=0
    me.pass(240,()=>{for(const p of eaters())if(!known.has(p)){known.add(p);if(!p.wasOn)popped++}for(const p of tsc.adda.people.crowd)p.wasOn=true},.1)
    assert.equal(popped,0,quality+': appeared on a stool')
    me.until(g.clock.ordinal,adda.hours.tea[1]-2);me.pass(8);me.pass(60)
    assert.equal(tsc.adda.people.guests,0,'somebody eats beside a closed stall')
  }
})

test('nothing is cut off at midnight, and the empty hall has its hour on every kind of day',()=>{
  for(const day of [{},{friday:true},{ramadan:true},{eid:true}])for(let n=0;n<40;n++){
    const list=clockLib.dayPlan(n,day,data.programmes),end=list.at(-1)
    assert.ok(end.end<=1440,JSON.stringify(day)+' ends at '+end.end);assert.equal(end.item.kind,'night')
  }
})

test('the microphone in an empty hall gets no wave',()=>{
  const me=visitor();me.until(me.g.clock.ordinal+1,186);me.putHall(0,-10.3);me.pass(1)
  assert.match(me.prompt(),/microphone/);me.press();assert.doesNotMatch(me.said.at(-1),/waves/)
  const you=start();you.until(you.g.clock.ordinal,acts(you)[0].start-6);you.pass(2);you.putHall(0,-10.3);you.pass(1)
  if(/microphone/.test(you.prompt())){you.press();assert.match(you.said.at(-1),/waves/)}
})

test('a plate in the hand is offered after everything else',()=>{
  const text=readFileSync(new URL('../src/game.js',import.meta.url),'utf8')
  assert.ok(text.indexOf("'living','happenings'")<text.indexOf("{name:'plate'"));assert.ok(text.indexOf("{name:'plate'")<text.indexOf("{name:'passer-by'"))
  const said=[],march={prompt:()=>['E','Join the march'],interact:()=>said.push('march')},plate={prompt:()=>['E','Eat standing up'],interact:()=>said.push('plate')}
  const order=promptOrder([march,plate]);assert.equal(order.prompt()[1],'Join the march')
})

test('nobody waits for a programme with the police behind them',()=>{
  const me=visitor(),{g}=me;me.until(g.clock.ordinal+1,700);me.put(5.6,31.6);me.pass(1);me.press()
  const page=me.sheets.at(-1)
  const id=page.rows.find(r=>/^wait:/.test(r.id)).id,minute=g.clock.minute
  g.heat=1;page.act(id);assert.ok(Math.abs(g.clock.minute-minute)<1,'the clock stays');g.heat=0
  page.act(id);assert.ok(g.clock.minute>minute+1,'and moves when all is quiet')
})
