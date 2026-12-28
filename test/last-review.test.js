// What the last independent review of Living Dhaka found: food that was paid
// for and lost, a seat taken away by a setting, a trip that is refused after
// the clock has moved, and ground that was claimed too late.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {sites,town,visitor} from './election-lab.js'
import {boards,bridge,crossingGround} from '../src/bijoy-plan.js'
import {chairs} from '../src/madhur-plan.js'
import {keepGround} from '../src/living-ground.js'
import {createLibrary} from '../src/election-library.js'
import {createMarch} from '../src/march.js'
import {nextMarch} from '../src/march-clock.js'
import {toWorld} from '../src/sangsad-map.js'
import {Scene} from 'three'

const {hypot}=Math,quiet=console.warn,source=f=>readFileSync(new URL('../src/'+f,import.meta.url),'utf8')
test.before(()=>{console.warn=()=>{}})
test.after(()=>{console.warn=quiet})
// Somebody on a chair at Modhur Canteen with a plate in front of them.
function meal(id='egg'){
  const v=visitor({festival:'None'});v.until(v.plan.first,700)
  const c=chairs.find(c=>{v.stand('modhu',c.u,c.v).pass(2);return v.asked==='Sit down'&&v.press().e.table?.seated?.()!==false&&v.g.seat?.madhur})
  assert.ok(c,'no free chair');v.press();v.row(id)
  for(let i=0;i<80&&v.g.cash===900;i++)v.pass(.5)
  assert.ok(v.g.cash<900,'never served');return v
}

test('a meal at Modhur that was paid for counts, however early one gets up',()=>{
  const full=meal();full.pass(30);const good=full.g.health-60;assert.ok(good>20)
  full.e.input('KeyW');full.pass(1);assert.equal(full.g.health,60+good,'twice')
  for(const [id,wait] of [['egg',.2],['egg',7],['tea',5]]){
    const v=meal(id),{cash}=v.g;v.pass(wait);v.e.input('KeyW');v.pass(40)
    assert.equal(v.g.seat,null);assert.equal(v.g.cash,cash);assert.ok(v.g.health>60&&v.g.health<=60+good,id+' after '+wait+' s')
    assert.equal(v.g.ledger.living.treats,1)
  }
  const tea=meal('tea');tea.pass(30);const {health}=tea.g;tea.e.input('KeyW');tea.pass(1);assert.equal(tea.g.health,health,'a glass that is empty')
})
test('another quality of the picture leaves the visitor in the chair, and the plate on the table',()=>{
  const v=meal(),{seat}=v.g;v.pass(2);v.g.settings.quality='Performance';v.pass(2)
  assert.equal(v.g.seat,seat,'thrown off the chair');v.pass(30);assert.ok(v.g.health>80)
  v.g.settings.quality='High';v.pass(6);assert.equal(v.g.seat,seat)
  const {x,z}=seat;let nearest=9;v.scene.traverse(o=>{if(o.name==='Student body'){nearest=Math.min(nearest,hypot(o.position.x-x,o.position.z-z))}});assert.ok(nearest>.3)
})
test('the long hours of the library do not depend on the sky',()=>{
  const scene=new Scene(),lamps={set(){}},g={settings:{quality:'High'},blackout:0},room=createLibrary(g,scene,sites().get('library'),lamps)
  for(const [dark,lit] of [[.9,true],[0,false]]){room.update(true,{minute:1400,dark});assert.equal(room.open,true,'dark '+dark);assert.equal(room.lit,lit)}
  room.update(false,{minute:1400,dark:.9});assert.equal(room.open,false)
  room.update(true,{minute:800,dark:0});assert.equal(room.open,false);g.blackout=1;room.update(true,{minute:1400,dark:.9});assert.equal(room.open,false)
  room.release();assert.equal(scene.children.length,0)
  for(const f of ['campus-west.js','campus-west-door.js'])assert.doesNotMatch(source(f),/library\?\.lit/)
})

// ---- ground -----------------------------------------------------------------
test('ground beside the plots is kept from the start, before its places are loaded',()=>{
  const byId=sites(),city={...town()};city.reserved=()=>false;const market=byId.get('rajlaxmi'),at=(u,v)=>market.world([u,v]);keepGround({city,landmarks:{byId}})
  const kept=(p,r=0)=>city.reserved(p.x,p.z,r)
  assert.ok(kept(at(34,76),1),'the eastern stair at Rajlaxmi');assert.ok(!kept(at(0,30),1),'the highway')
  assert.ok(city.reserved(100,3500,2)&&!city.reserved(100,3400,2),'the yard behind the stalls')
  for(const b of boards)assert.ok(city.reserved(...b.post,.5),b.tile)
  assert.ok(crossingGround(bridge.from+.9,bridge.z+5,.5));assert.ok(!crossingGround(...boards[0].post,8),'houses do not move for a sign')
  const lake=toWorld(-528,230),far=toWorld(1500,1500);assert.ok(kept(lake,14),'the west of the Parliament');assert.ok(!kept(far,3))
  // Nobody changes the map again when a part arrives.
  for(const f of ['uttara-nikunja.js','campus-south.js','bijoy-sarani.js','sangsad-visit.js'])assert.doesNotMatch(source(f),/city\.reserved\s*=/,f)
  assert.match(source('living.js'),/keepGround\(g\)/)
})
test('the plain stand-in is for tests only, so no box is left inside a house that comes later',async()=>{
  const {drawn}=await import('../src/landmark-bijoy.js');assert.equal(drawn.novotheatre,true);assert.equal(drawn.museum,true)
})

// ---- a trip that is refused --------------------------------------------------
test('the card of the march moves neither the clock nor the player when the trip is refused',()=>{
  for(const why of ['arrivals','friend','alap']){
    const v=visitor({festival:'None'}),{g}=v,asked=[];Object.assign(g,{arrivals:null,friend:null,alap:null});g.traffic={parked:[],drivers:[],walkers:[]};g.scene=v.scene
    v.until(g.clock.ordinal+1,600);v.until(g.clock.ordinal+nextMarch(g.clock,g.ledger.living).in,600);const m=createMarch(g,v.scene,v.cam);let out=0;g.toFoot=()=>{out++};g.type='sedan';g.fastTravel=p=>{asked.push(p);return undefined}
    g[why]=why==='arrivals'?{aboard:true}:why==='friend'?{riding:true}:{busy:true}
    const {minute,ordinal}=g.clock;m.act('march')
    assert.equal(g.clock.minute,minute,why);assert.equal(g.clock.ordinal,ordinal);assert.equal(out,0,why);assert.equal(asked.length,1,'the reason is given');assert.equal(asked[0].name,undefined)
  }
})

// ---- a world that is brought back ----------------------------------------------
test('nothing of the old world is written over the one that is brought back',()=>{
  const game=source('game.js'),shops=source('shops.js'),phone=source('alap.js')
  assert.match(phone,/g\.restored=true;close\(\);g\.reset\(false,choice\)/)
  assert.match(shops,/function save\(\)\{[^}]*?if\(g\.restored\)return/)
  const reset=game.slice(game.indexOf('g.reset=(')),order=['g.living?.reset()','g.shops?.reset()','g.outings?.reset()','g.fitting?.reset()','g.restored=false'].map(s=>reset.indexOf(s))
  assert.ok(order.every((n,i)=>n>0&&(!i||n>order[i-1])),order.join())
})
