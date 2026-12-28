import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {createAdda} from '../src/tsc-adda.js'
import {cart,forecourt,inStall,tong} from '../src/du-plan.js'
import {queue as chatter,stall as mama,tea as teaMan} from '../src/tsc-lines.js'

const paint=new Proxy({},{get:(o,k)=>k==='measureText'?()=>({width:50}):o[k]??(()=>paint),set:(o,k,v)=>{o[k]=v;return true}})
test.before(()=>{globalThis.document={createElement:()=>({getContext:()=>paint}),querySelector:()=>null}})
test.after(()=>{delete globalThis.document})
function world(quality='High',minute=1080){
  const site={yaw:0,world:([u,v])=>({x:u,z:v}),local:(x,z)=>[x,z]},scene=new T.Scene(),alerts=[],pages=[]
  const g={settings:{quality,subtitle:'বাংলা'},time:0,cash:900,health:60,pos:new T.Vector3(...[cart.queue[0][0],0,cart.queue[0][1]]),yaw:0,camYaw:0,heat:0,seat:null,
    clock:{minute,ordinal:12,rain:false,ramadan:false,dark:0},ledger:{living:{treats:0}},landmarks:{height:()=>0},living:{sheet:{open(p){pages.push(p())},close(){}}},alert:t=>alerts.push(t)}
  const voice={busy:false,speaking:null,said:[],say(l){this.said.push(l)},stop(){}}
  const adda=createAdda(g,scene,site,{voice,cam:null})
  const run=(seconds,each)=>{for(let i=0;i<seconds*30;i++){g.time+=1/30;adda.update(1/30);each?.()}}
  return {g,adda,run,alerts,pages,voice,scene}
}

test('the stalls fill up, serve in order and nobody stands inside anything',()=>{
  const {adda,run,scene}=world();let most=0
  run(90,()=>{
    const {crowd,guests,queue}=adda.people;most=Math.max(most,guests+queue)
    for(const p of crowd){assert.ok(Number.isFinite(p.x+p.y+p.z+p.yaw));if(!p.path&&p.rest!=='cook'&&p.rest!=='call')assert.ok(!inStall(cart,p.x,p.z)&&!inStall(tong,p.x,p.z))}
  })
  const {crowd}=adda.people
  assert.ok(most>=9&&most<=16,most+' people');assert.equal(crowd.filter(p=>p.rest==='cook').length,2)
  assert.ok(crowd.filter(p=>p.rest==='eat').length>=2&&crowd.filter(p=>p.rest==='tea').length===5)
  adda.release();assert.equal(scene.children.length,0);adda.release()
})

test('the player waits for a turn, pays once at the counter and eats',()=>{
  const {g,adda,run,pages,alerts}=world()
  run(20);assert.match(adda.prompt()[1],/Order/)
  adda.interact();const page=pages[0];assert.ok(page.rows.some(r=>r.id==='buy'))
  page.act('hot2');page.act('buy');page.act('buy');assert.equal(g.cash,900,'nothing paid yet')
  let t=0;while(!adda.people.plate&&t<60){run(1);t++}
  assert.ok(t<45,'the plate took '+t+' s');assert.equal(g.cash,845)
  assert.match(adda.leftover()[1],/Eat standing up/);adda.eat();assert.equal(adda.leftover(),null)
  run(20);assert.equal(adda.people.plate,null);assert.equal(g.ledger.living.treats,1);assert.ok(g.health>60)
  assert.equal(g.cash,845);assert.ok(alerts.some(a=>a.includes('উফ')))
})

test('rain sends the queue home and at night the vendors leave',()=>{
  const {g,adda,run}=world();run(40);g.clock.rain=true;run(40)
  const {crowd}=adda.people
  assert.equal(crowd.filter(p=>p.rest==='eat').length,0);assert.ok(crowd.filter(p=>p.rest==='tea').length<=5)
  g.clock.rain=false;g.clock.minute=1420;run(40);assert.equal(adda.people.crowd.filter(p=>p.rest==='cook').length,0)
  assert.equal(adda.prompt(),null)
  const few=world('Performance');few.run(60);assert.ok(few.adda.people.guests+few.adda.people.queue<=7)
})

test('in Ramadan nobody eats or drinks before sunset, and a friend sends nobody to a shut canteen',()=>{
  const {g,adda,run,voice}=world('High',1002);g.clock.ramadan=true;g.clock.sunset=1080
  const busy=()=>adda.people.crowd.filter(p=>['eat','tea','cook','call'].includes(p.rest)).length+adda.people.queue
  run(60);assert.equal(busy(),0);assert.equal(adda.prompt(),null)
  g.clock.minute=1070;run(20);assert.equal(busy(),0)
  assert.ok(!voice.said.some(l=>/^madhu/.test(l.id)),'an invitation to Modhur')
  g.clock.minute=1100;run(60);assert.ok(busy()>=8,busy()+' at the stalls after iftar')
})

test('people at the stalls talk to each other and to the player, each at the right moment',()=>{
  const {g,adda,run,pages,voice}=world(),count=set=>voice.said.filter(l=>set?.includes(l)).length
  run(70)
  // Somebody orders before a plate is handed out, and the line talks in pairs.
  const first=voice.said.findIndex(l=>chatter.order.includes(l))
  assert.ok(first>=0&&voice.said.slice(first).some(l=>mama.serve.includes(l)),'an order and an answer')
  const talk=voice.said.filter(l=>chatter.chat.includes(l))
  assert.ok(talk.length>=2);for(let i=0;i+1<talk.length;i+=2)assert.equal(chatter.chat.indexOf(talk[i+1]),chatter.chat.indexOf(talk[i])+1)
  // The first plate comes with a word, the second with change.
  for(const [n,set] of [[1,mama.serve],[2,mama.change]]){
    const asked=count(mama.ask);adda.interact();assert.equal(count(mama.ask),asked+1)
    pages.at(-1).act('buy');voice.said.length=0
    for(let t=0;!adda.people.plate&&t<60;t++)run(1)
    assert.ok(voice.said.filter(l=>set.includes(l)).length>=1,'plate '+n)
    adda.eat();run(20);voice.said.length=0
    g.pos.set(cart.queue[0][0],0,cart.queue[0][1]);run(.2)
  }
  // Water needs a moment. The glass is in the hand afterwards, never before.
  g.pos.set(tong.stools[5][0],0,tong.stools[5][1]);run(.1)
  assert.match(adda.prompt()[1],/tea/);voice.said.length=0;adda.interact()
  assert.equal(count(teaMan.wait)+count(teaMan.ask),1);assert.equal(count(teaMan.serve),0)
  const glass=[],hand={visible:true,userData:{tea:t=>glass.push(t)}}
  try{adda.camera(null,0,hand)}catch{}
  assert.equal(glass.length,0);run(4.5);assert.equal(count(teaMan.serve),1)
  adda.camera({position:new T.Vector3()},0,hand);assert.ok(glass[0]>=0)
  const treats=g.ledger.living.treats;run(27);assert.equal(g.ledger.living.treats,treats+1)
  adda.interact()
  g.pos.set(cart.queue[0][0],0,cart.queue[0][1]);g.clock.minute=1331;run(1)
  g.pos.set(tong.stools[5][0],0,tong.stools[5][1]);g.clock.minute=1391;run(1)
  assert.equal(count(mama.close),1);assert.equal(count(teaMan.close),1)
})

test('a glass of tea that was paid for helps once, however long somebody stays',()=>{
  for(const [seconds,how] of [[1,'KeyE'],[12,'KeyW'],[50,'KeyE'],[12,'gone']]){
    const {g,adda,run,alerts}=world();const [u,v]=tong.stools[5];g.pos.set(u,0,v);run(8)
    assert.match(adda.prompt()[1],/^Sit down for tea/);adda.interact();assert.equal(g.cash,880)
    run(seconds);if(how==='gone')g.seat=null;else adda.input(how);run(40)
    assert.equal(g.health,75,seconds+' s, '+how);assert.equal(g.ledger.living.treats,1);assert.equal(g.cash,880);assert.ok(alerts.some(a=>/health/.test(a)))
  }
})
