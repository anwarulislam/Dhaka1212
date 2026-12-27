import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {createAdda} from '../src/tsc-adda.js'
import {cart,forecourt,inStall,tong} from '../src/du-plan.js'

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
  adda.interact();run(20);assert.equal(adda.people.plate,null);assert.equal(g.ledger.living.treats,1);assert.ok(g.health>60)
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
