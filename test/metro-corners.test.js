// What an independent look at the metro and the crossing has found: ways to
// get stuck, to lose money or a mark, or to never arrive.
import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera} from 'three'
import {freshCity,paper,passenger} from './metro-stage.js'
import {metroStations,supports} from '../src/metro-corridor.js'
import {stationRooms} from '../src/transit-platform.js'
import {loadWallet,saveWallet} from '../src/shop-stock.js'

const city=freshCity(),{hypot,atan2,sin,cos,PI,abs}=Math
const byId=id=>metroStations.find(s=>s.id===id)
// In front of an entrance, `a` along the building and `b` out of the door.
function stand(g,id,a=-.3,b=-1.3){
  const gate=stationRooms(byId(id)).plan.gates[0],p=gate.at(a,b)
  g.pos.set(p.x,.13,p.z);g.pass(.2);return gate
}
// One step over the threshold.
function enter(g,id){
  const gate=stand(g,id,-.3,-.9),q=gate.at(-.3,2)
  g.speed=2.5;g.yaw=atan2(g.pos.x-q.x,g.pos.z-q.z);g.pass(1/60,1/60);g.speed=0
  return gate
}

test('nobody who asks for the road is put into a pier',()=>{
  const middle=[]
  for(const p of supports){
    const a=city.nearest(p.x,p.z);if(hypot(a.x-p.x,a.z-p.z)>1.6)continue
    if(!city.surface(a.x,a.z,-.26))middle.push(p.number)
    for(const r of [.26,.3,.375,.7,.9,1.05,1.25])for(const turn of [0,PI]){
      const yaw=atan2(-a.edge.dx,-a.edge.dz)+turn,s=city.standing(a,yaw,r)
      assert.ok(city.surface(s.x,s.z,-r),'pier '+p.number+', '+r+' m')
      assert.ok(hypot(s.x-a.x,s.z-a.z)<a.edge.width/2,'still on the road at '+p.number)
    }
  }
  assert.ok(middle.length>=6,middle.join()+' stand on the middle line of a street')
})

test('asking for the end of the ride again and again does not put it off',async t=>{
  paper(t)
  for(const every of [.4,1,2.3]){
    const g=await passenger(city);stand(g,'uttara-north');g.transit.select('rail-mirpur-11');g.pass(4)
    assert.ok(g.transit.riding)
    let presses=0
    const took=g.pass(20,.05,()=>{if(g.time*1>presses*every+4.2){g.transit.interact();presses++}return !g.transit.riding})
    assert.ok(took<7,'every '+every+' s: '+took.toFixed(1)+' s')
  }
})

test('a mark on the map outlives a step into a station and is taken off by a ride',async t=>{
  paper(t)
  const g=await passenger(city),pin={x:0,z:0,name:'My pin'}
  g.waypoint=g.target=pin
  enter(g,'farmgate');assert.ok(g.transit.onPlatform)
  assert.equal(g.waypoint,pin)
  g.transit.cancel();assert.ok(!g.transit.onPlatform);assert.equal(g.waypoint,pin,'and leaving again')
  stand(g,'farmgate');g.transit.select('rail-shahbag');assert.ok(g.transit.riding);assert.equal(g.waypoint,null)
})

test('an unused ticket is still money after a break in the main menu',async t=>{
  paper(t)
  const g=await passenger(city,{cash:1000});Object.assign(g,{contacts:0,rep:0,perks:[],drops:[],outfits:[],visited:[]})
  enter(g,'uttara-north')
  const {visit}=g.transit,hall=visit.world(0,visit.plan.line+4)
  visit.enter({...hall,y:visit.plan.floor});g.pos.set(hall.x,visit.plan.floor,hall.z)
  g.transit.select('rail-motijheel')
  const {ticket}=g.transit
  assert.ok(ticket&&!ticket.used);assert.equal(g.cash,1000-ticket.fare)
  const purse=()=>loadWallet(saveWallet(g)).cash
  assert.equal(purse(),1000)
  ticket.used=true;assert.equal(purse(),1000-ticket.fare,'a ticket that has been through the gate is spent')
})

test('the autosave sees the current ticket when buying, exchanging and boarding',async t=>{
  paper(t)
  const g=await passenger(city,{cash:1000}),{transit}=g
  let saved
  g.saveWallet=()=>{saved=loadWallet(saveWallet(g)).cash}
  stand(g,'uttara-north');transit.select('metro-platform')
  transit.select('rail-motijheel')
  assert.equal(saved,1000,'a new unused ticket is refundable')
  const original=transit.ticket.fare
  transit.select('rail-mirpur-11')
  assert.notEqual(transit.ticket.fare,original)
  assert.equal(saved,1000,'the previous ticket is no longer refundable')
  const {plan,side}=transit.visit,door=plan.hub.world(side*5.6,side*(-.5*18.74+1.947))
  g.pos.set(door.x,plan.platform,door.z)
  assert.ok(g.pass(80,.25,()=>/^Board/.test(transit.prompt()?.[1]))<80)
  transit.interact()
  assert.ok(transit.riding)
  assert.equal(saved,1000-transit.ticket.fare,'boarding spends the fare exactly once')
  transit.cancel()
  assert.equal(saved,1000,'cancelling before departure restores the fare')
})

test('whoever has touched an entrance walks on along the pavement',async t=>{
  paper(t)
  const g=await passenger(city),street=(x,z)=>!!city.surface(x,z,2.44);let tried=0
  for(const s of metroStations)for(const gate of stationRooms(s).plan.gates)for(const dir of [1,-1]){
    let open=true;for(let u=0;u<=4;u+=.2){const p=gate.at(dir*u,-.8);if(!street(p.x,p.z))open=false}
    if(!open)continue
    const a=gate.at(0,-.9),q=gate.at(0,1);g.transit.reset()
    g.pos.set(a.x,.13,a.z);g.speed=2.5;g.yaw=atan2(a.x-q.x,a.z-q.z);g.pass(1/60,1/60)
    if(!g.transit.onPlatform)continue
    tried++
    const to=gate.at(dir*30,-.9);assert.equal(g.walk([gate.at(dir*3.4,-.9)]),true,s.id+' '+dir)
    assert.ok(abs(gate.local(g.pos.x,g.pos.z)[0])>3,s.id);assert.ok(to)
  }
  assert.ok(tried>40,tried+' ways')
})

test('at a stop on the way every text says what E does',async t=>{
  paper(t)
  const g=await passenger(city);stand(g,'uttara-north');g.transit.select('rail-motijheel');g.pass(2.5)
  assert.ok(!g.transit.calling);assert.match(g.transit.objective,/E arrive/)
  g.pass(90,.1,()=>g.transit.calling)
  assert.ok(g.transit.calling);assert.match(g.transit.objective,/E step off/);assert.match(g.transit.prompt().join(' '),/Step off/)
})

test('one red light costs one fine, also after rolling back over the line',async()=>{
  const {lab}=await import('./march-lab.js'),{arms}=await import('../src/bijoy-plan.js'),{createBijoySarani}=await import('../src/bijoy-sarani.js')
  const l=lab({march:false}),{g}=l,said=[]
  Object.assign(g,{alert:s=>said.push(s),cash:5000,saveWallet(){},type:'bike',living:{sheet:{open(){},close(){}}}})
  const b=createBijoySarani(g,l.scene,new PerspectiveCamera());l.traffic.update=()=>{}
  const {stop:[p,q],dir:[u,v]}=arms.n,at=d=>{g.pos.set((p[0]+q[0])/2-u*d,0,(p[1]+q[1])/2-v*d);g.yaw=atan2(-u,-v)}
  const step=dt=>{g.time+=dt;l.set(l.t);b.update(dt)}
  // Rolls back and forth over the line for as long as the light is red.
  function red(){
    at(30);g.speed=0
    for(let k=0;k<900&&b.signal.lights.n==='red';k++)step(.5)
    for(let k=0;k<900&&!(b.signal.lights.n==='red'&&b.signal.until('n')>8);k++)step(.5)
    let d=6,dir=1,over=0;const cash=g.cash
    at(d);b.update(.001)
    for(let i=0;i<200&&b.signal.lights.n==='red';i++){
      if(d<-1.2)dir=-1;if(d>1.2&&dir<0)dir=1
      const was=d;d-=6/30*dir;if(was>0&&d<=0)over++
      g.speed=6*dir;at(d);step(1/30)
    }
    return {over,paid:cash-g.cash}
  }
  const first=red(),second=red(),third=red();l.end()
  assert.ok(second.over>3,second.over+' times over the line')
  assert.equal(first.paid,0,'the first time is a warning');assert.equal(second.paid,200);assert.equal(third.paid,200)
})
