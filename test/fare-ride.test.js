import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group,PerspectiveCamera,Scene,Vector3} from 'three'
import {readCity} from '../src/city.js'
import {newLedger} from '../src/para-life.js'
import {stampOf} from '../src/story-clock.js'
import {people,stopAt} from '../src/fare-people.js'
import {day} from '../src/fare-state.js'

const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json','utf8')))
// The real fare engine, the real streets and the real actors. Only the
// browser, the traffic and the talk panel are stand-ins.
async function world(t,{ledger,start=20*day+15*60+10,routes}={}){
  const old=globalThis.document,any=()=>new Proxy(function(){},{get:(_,k)=>k===Symbol.toPrimitive?()=>0:any(),apply:()=>any(),set:()=>true})
  globalThis.document={createElement:()=>({getContext:()=>any(),classList:{add(){}},style:{},setAttribute(){},append(){},get firstChild(){return {}}}),getElementById:()=>null,body:{append(){}}}
  t.after(()=>{if(old)globalThis.document=old;else delete globalThis.document})
  const {createTransit}=await import('../src/transit.js')
  const scene=new Scene(),vehicle=type=>{const rig=new Group(),obj=new Group();rig.add(obj);scene.add(rig);return {type,rig,obj,pos:new Vector3(),yaw:0,w:1.3,l:2.7,max:7}}
  let base=start
  const g={city:routes?{...city,route:routes}:city,scene,type:'foot',pos:new Vector3(),yaw:0,camYaw:0,speed:0,time:0,persona:0,cash:500,rep:0,rain:0,heat:0,health:100,immunity:0,settings:{},saves:0,posts:[],alerts:[],
    ledger:ledger||newLedger(),takeover:{},shops:{},landmarks:{sites:[]},traffic:{parked:[],drivers:[],walkers:[],cops:[]},lane:{},
    get clock(){const m=base+Math.floor(this.time*.5);return {ordinal:Math.floor(m/day),minute:m%day,hour:Math.floor(m%day/60),stamp:stampOf(m)}},set clock(c){},
    calendar:{skip(time,hour){const m=base+Math.floor(time*.5);base+=((hour*60-m%day)%day+day)%day},update:()=>g.clock},
    clearKeys(){},banner(...a){this.banners=[...this.banners||[],a]},saveWallet(){this.saves++},alert(s){this.alerts.push(s)},post(s){this.posts.push(s)},openActivities(){},
    toFoot(){if(this.type==='foot')return;this.traffic.parked.push(this.body);this.type='foot';this.body={type:'foot',pos:this.pos,rig:null}},
    mountVehicle(v){this.type=v.type;this.body=v;this.pos.copy(v.pos);this.yaw=v.yaw}}
  g.outings={get busy(){return transit.active}}
  const transit=g.transit=createTransit(g,scene,new PerspectiveCamera())
  const talk=g.footTalk={active:false,interact(){const w=g.regulars.near(()=>1);if(!w)return false;this.m=w.userData.local;this.active=true;return this.say(undefined)},
    say(a){const s=this.m.host.dialogue(this.m,a);this.scene=s;if(s.close){this.active=false;s.then?.()}return true},close(){this.active=false}}
  const run=(secs,dt=1/20)=>{for(let i=0;i<secs/dt&&!talk.active;i++){g.time+=dt;transit.update(dt)}}
  const at=(stop,back=0)=>{const s=stopAt(stop);g.pos.set(s.x-s.dx*back,0,s.z-s.dz*back);g.yaw=s.yaw;if(g.body?.rig){g.body.pos.copy(g.pos);g.body.yaw=s.yaw}g.speed=0}
  const drive=type=>{const v=vehicle(type);g.mountVehicle(v);return v}
  return {g,transit,talk,run,at,drive,later:m=>{base+=m;run(.1)},p:id=>g.ledger.regulars.people[id]}
}
const say=(w,...a)=>{for(const x of a){assert.ok(w.talk.active,'still talking before '+x);w.talk.say(x)}}
const board=(w,id,...answers)=>{w.at(people[id].from,1);w.run(.3);assert.match(w.transit.prompt()?.[1]||'',/Talk to/);w.transit.interact();say(w,...answers);w.run(6)}

test('one ride with Oishi: agreed, boarded, driven, paid and remembered once',async t=>{
  const w=await world(t);w.drive('rickshaw');board(w,'oishi','sixty','go')
  assert.ok(w.transit.active);assert.match(w.transit.objective,/DU Library · ৳60 · Comfort 100%/)
  assert.equal(w.g.target.x,stopAt(people.oishi.to).x);assert.equal(w.g.cash,500);assert.equal(w.p('oishi').trips,0)
  w.at(people.oishi.to);w.run(.1);assert.deepEqual(w.transit.prompt(),['E','Drop off Oishi']);w.transit.interact()
  assert.equal(w.transit.prompt(),null);w.run(8);assert.ok(w.talk.active)
  assert.equal(w.g.cash,500);say(w,'bus','pay')
  assert.equal(w.g.type,'rickshaw');assert.equal(w.g.cash,560);assert.equal(w.g.ledger.fares,1);assert.equal(w.g.ledger.ratings,5)
  assert.ok(!w.transit.active);assert.equal(w.g.waypoint,null)
  assert.deepEqual([w.p('oishi').owed,w.p('oishi').step,w.p('oishi').trips,w.p('oishi').met],[10,1,1,1])
  // E again on the same kerb the same day finds nobody to charge.
  w.transit.interact();w.run(3);assert.equal(w.g.cash,560);assert.equal(w.g.ledger.fares,1)
  // The next afternoon, in a world loaded from the save.
  const saved=JSON.parse(JSON.stringify({...w.g.ledger,lastDay:20,lastMinute:1000}))
  const n=await world(t,{ledger:newLedger(saved),start:21*day+15*60+5});n.drive('rickshaw');n.at(people.oishi.to,1);n.run(.3)
  n.transit.interact();say(n,'then','take','bye');assert.equal(n.g.cash,510);assert.equal(n.p('oishi').owed,0)
  n.run(2);n.transit.interact();assert.ok(!n.talk.active);assert.equal(n.g.cash,510)
})
test('cancelling, crashing out or loading another world pays and writes nothing',async t=>{
  for(const stop of ['cancel','reset']){
    const w=await world(t);w.drive('rickshaw');board(w,'oishi','sixty','go');const before=JSON.stringify(w.g.ledger.regulars)
    if(stop==='cancel')w.transit.cancel();else w.transit.reset()
    w.run(1);assert.ok(!w.transit.active);assert.equal(w.g.cash,500);assert.equal(w.g.ledger.fares,0);assert.equal(JSON.stringify(w.g.ledger.regulars),before)
    // She is back at the same kerb a little later, the same day.
    w.at(people.oishi.to);w.run(60);w.at(people.oishi.from,1);w.run(16);assert.match(w.transit.prompt()?.[1]||'',/Talk to Oishi/,stop)
  }
})
test('a hard knock costs comfort and gets one remark, not a stream of them',async t=>{
  const w=await world(t);w.drive('rickshaw');board(w,'oishi','sixty','go');w.g.speed=6;w.run(.1);w.g.speed=0;w.run(.6)
  const ride=[...w.g.regulars.rigs.values()].find(r=>r.ride).ride;assert.ok(ride.bumped);assert.match(w.transit.objective,/Comfort 8\d%/);w.run(2);assert.equal(w.g.cash,500)
})
test('closing the last talk still pays, once, and counts as silence',async t=>{
  const w=await world(t);w.drive('rickshaw');board(w,'oishi','sixty','go');w.at(people.oishi.to);w.run(.1);w.transit.interact();w.run(8)
  w.talk.close();w.run(1);assert.equal(w.g.cash,560);assert.equal(w.p('oishi').line,9);w.run(5);assert.equal(w.g.cash,560);assert.equal(w.g.type,'rickshaw')
})
test('every button about a regular speaks the chosen language',async t=>{
  const w=await world(t);w.g.settings.subtitle='বাংলা';w.drive('rickshaw');w.at(people.oishi.from,1);w.run(.3);assert.equal(w.transit.prompt()[1],'ঐশী · কথা বলুন')
  w.g.speed=3;assert.equal(w.transit.prompt()[1],'ঐশী · থামুন');w.g.speed=0;w.transit.interact()
  say(w,'sixty','go');w.run(6);w.at(people.oishi.to);w.run(.1);assert.equal(w.transit.prompt()[1],'ঐশী · নামিয়ে দিন')
})
test('a refused passenger remembers, taken by another rickshaw or by the passing day',async t=>{
  for(const how of ['rival','rest']){
    const w=await world(t);w.drive('rickshaw');w.at(people.oishi.from,1);w.run(.3)
    w.g.regulars.pin('oishi')
    w.transit.interact();say(w,'hold');assert.ok(w.g.regulars.rivalCar(),how)
    assert.equal(w.g.regulars.pickup('oishi'),w.g.regulars.rigs.get('oishi').b.position)
    assert.ok(w.g.waypoint)
    if(how==='rival')w.run(45);else w.run(3)
    w.later(day);assert.equal(w.g.waypoint,null);assert.ok(w.p('oishi').missed,how);assert.equal(w.g.cash,500);assert.equal(w.g.ledger.fares,0)
    w.at(people.oishi.from,1);w.run(.3);w.transit.interact();assert.match(w.talk.scene.line[1],/Last time you wanted seventy/,how)
  }
})
test('the launch gives a careful rickshaw driver time to spare',async t=>{
  const w=await world(t);w.drive('rickshaw');board(w,'jalil','bet','deal')
  const [,h,m]=w.transit.objective.match(/leaves (\d+):(\d+)/),left=(h*60+ +m)-w.g.clock.minute
  // At 4 m/s, well under a rickshaw's 6.2, in real seconds at two a minute.
  assert.ok(left*2>people.jalil.metres/4+30,left+' minutes');assert.ok(left<=300)
})
test('a longer road after the handshake moves the launch, never the fare',async t=>{
  const long=(a,b)=>[a,{x:a.x+1100,z:a.z},{x:a.x+1100,z:a.z+10},b]
  const stamp=async routes=>{const w=await world(t,{routes});w.drive('rickshaw');board(w,'jalil','bet','deal');const o=w.transit.objective;assert.match(o,/৳80/);return o.match(/leaves (\d+):(\d+)/).slice(1).reduce((n,v)=>n*60+ +v,0)}
  assert.ok(await stamp(long)>await stamp()+60)
})
test('a missed appointment sends one message a day and ten taka once, across long gaps',async t=>{
  const w=await world(t);Object.assign(w.p('oishi'),{met:1,trips:1,step:1,owed:10,due:21*day+15*60,last:20*day+960})
  w.run(.1);w.later(day+5*60);assert.equal(w.g.cash,500);assert.equal(w.p('oishi').step,1);assert.equal(w.g.ledger.inbox.length,1)
  w.later(9*day);assert.equal(w.g.cash,510);assert.equal(w.p('oishi').step,2);w.later(9*day);w.run(2);assert.equal(w.g.cash,510)
})
test('regulars keep out of the way of Jui, police, deliveries and other work',async t=>{
  const w=await world(t);w.drive('rickshaw');w.at(people.oishi.from,1);w.run(.3);assert.ok(w.transit.prompt());assert.ok(w.g.regulars.hail())
  for(const [key,busy] of [['lane',{opening:{point:{x:0,z:0}}}],['heat',1],['delivery',{name:'x'}],['alap',{busy:true}],['knockedOut',true]]){
    const was=w.g[key];w.g[key]=busy;assert.equal(w.g.regulars.driverPrompt(),null,key);assert.equal(w.g.regulars.hail(),null,key);assert.equal(w.g.regulars.near(()=>1),null,key);w.g[key]=was
  }
  assert.ok(w.transit.prompt())
})
test('the wrong vehicle and bare feet are offered a loan, not refused',async t=>{
  const w=await world(t);w.drive('cng');w.at(people.oishi.from,1);w.run(.3);w.transit.interact()
  assert.match(w.talk.scene.line[1],/I need a rickshaw/);assert.deepEqual(w.talk.scene.actions.map(a=>a[0]),['bring','leave'])
  say(w,'leave');w.run(.2);assert.equal(w.g.type,'cng');assert.ok(!w.transit.active)
})
test('resting stops exactly at the appointment, tomorrow or in three days, and only on foot',async t=>{
  const w=await world(t,{start:20*day+20*60});w.drive('rickshaw');assert.equal(w.g.regulars.rest('oishi'),false);w.g.toFoot()
  for(const [id,days] of [['oishi',1],['jalil',2]]){
    Object.assign(w.p(id),{met:1,trips:1,step:1,last:w.g.clock.ordinal*day,due:(w.g.clock.ordinal+days)*day+people[id].window[0]*60})
    const due=w.p(id).due;assert.ok(w.g.regulars.rest(id),id)
    assert.equal(w.g.clock.ordinal*day+w.g.clock.minute,due,id);assert.ok(w.g.regulars.summary(id).open,id)
    assert.equal(w.g.regulars.rest(id),false,'already here')
  }
})

test('Jalil’s appointment settles and clears his pin even on Escape after buying the ticket',async t=>{
  for(const reply of ['bye','escape']){
    const w=await world(t),g=w.g
    Object.assign(w.p('jalil'),{met:1,trips:1,step:2,due:20*day+14*60,last:19*day+960})
    w.drive('rickshaw');w.at(people.jalil.to,1);w.run(.3)
    assert.equal(g.regulars.pin('jalil'),'')
    assert.deepEqual(g.waypoint.kerb,stopAt(people.jalil.to).kerb)
    w.transit.interact();say(w,'ticket')
    if(reply==='bye')say(w,'bye')
    else w.talk.close()
    w.run(.3)
    assert.equal(g.waypoint,null);assert.equal(g.target,null)
    assert.equal(g.cash,400);assert.equal(g.saves,1)
    assert.equal(w.p('jalil').last,20*day+15*60+10)
    assert.equal(g.regulars.summary('jalil').place,people.jalil.from)
    assert.ok(!w.transit.prompt())
  }
})

test('when Kuddus and Moti take turns the previous passenger can walk away',async t=>{
  const w=await world(t,{start:20*day+6*60})
  w.drive('cng')
  for(const [key,answer] of [['kuddus','fair'],['kuddus/friend','go']]){
    w.g.regulars.pin('kuddus')
    if(key==='kuddus/friend')assert.match(w.g.waypoint.name,/Moti/)
    board(w,'kuddus',answer)
    const r=w.g.regulars.rigs.get(key)
    assert.equal(r.mode,'board')
    w.at(people.kuddus.to);w.run(.1);w.transit.interact();w.run(8)
    say(w,'pay')
    w.at(people.kuddus.from);w.run(.3)
    assert.equal(r.mode,'off',key)
    assert.equal(r.b.visible,false)
    w.later(day)
  }
})

test('reset during a ride takes personal belongings out of the old vehicle',async t=>{
  const w=await world(t),vehicle=w.drive('rickshaw')
  board(w,'oishi','sixty','go')
  const r=w.g.regulars.rigs.get('oishi')
  assert.equal(r.item.group.parent===vehicle.obj,true)
  w.transit.reset()
  assert.equal(r.item.group.parent===r.b,true)
  assert.equal(r.b.visible,false)
})

test('Jalil’s wager uses the drop-off press, before the walk to the kerb',async t=>{
  for(const late of [0,1]){
    const w=await world(t),g=w.g
    w.drive('rickshaw');board(w,'jalil','bet','deal')
    const ride=g.regulars.rigs.get('jalil').ride
    w.at(people.jalil.to)
    w.later(ride.deadline-g.clock.ordinal*day-g.clock.minute+late)
    w.transit.interact();w.run(8)
    assert.equal(ride.made,!late)
    w.talk.close();w.run(.3)
    assert.equal(g.cash,late?500:588)
  }
})

test('the Bangla conversation prompt and the driving prompt stay independent',async t=>{
  const w=await world(t)
  w.g.settings.subtitle='বাংলা'
  w.at(people.jalil.from);w.run(.3)
  const r=w.g.regulars.rigs.get('jalil')
  assert.equal(r.m.host.prompt(r.m),'জলিল · কথা বলুন')
  assert.equal(w.g.regulars.driverPrompt(),null)
  w.drive('rickshaw');w.at(people.jalil.from,1);w.run(.3)
  assert.deepEqual(w.transit.prompt(),['E','জলিল · কথা বলুন'])
  w.g.speed=3
  assert.deepEqual(w.transit.prompt(),['E','জলিল · থামুন'])
  assert.equal(r.m.host.prompt(r.m),'জলিল · কথা বলুন')
})
