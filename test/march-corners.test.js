import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {lab,touches,first,day} from './march-lab.js'
import {town,sites} from './election-lab.js'
import {PerspectiveCamera} from 'three'
import {createMarch} from '../src/march.js'
import {createRoute} from '../src/march-route.js'
import {createCrowd,size} from '../src/march-crowd.js'
import {stops,times,progress,nextMarch,marchOn} from '../src/march-clock.js'
import {stand} from '../src/tsc-lawn.js'
import {automobile} from '../src/traffic.js'
import {prepareVehicle} from '../src/vehicles.js'
import {createPara,itinerary} from '../src/para-world.js'
import {createLateBus,nextBus,beside} from '../src/election-bus.js'
import {frontages,CELL} from '../src/city-build-plots.js'
import {reserveMetro} from '../src/metro-ground.js'
import {pedestrianSpace} from '../src/pedestrian-space.js'

// What an independent review found where the march and the late bus meet the
// rest of the game: houses, parked cars, the police, a ride somebody hired.
const {hypot,abs,min,max,sin,cos,floor,atan2}=Math,quiet=console.warn
test.before(()=>{console.warn=()=>{}})
test.after(()=>{console.warn=quiet})

function game(o={}){
  const r=lab({...o,march:false}),{g,scene}=r,cam=new PerspectiveCamera(58,16/9,.1,500)
  g.alerts=[];g.alert=t=>{g.alerts.push(t)};g.banner=(a,b)=>{g.alerts.push(a+' '+b)};g.saveWallet=()=>{};g.clearKeys=()=>{};g.cash=5000;g.ledger.log=[]
  g.calendar={skip(){},update:()=>g.clock}
  const actor={userData:{travel(){}}};g.persona=0;g.playerActors=[actor]
  const m=g.march=createMarch(g,scene,cam)
  return Object.assign(r,{m,frame(dt=.05){cam.position.set(g.pos.x+3,2.4,g.pos.z+3);cam.updateMatrixWorld();r.step(dt);m.update(dt)},run(s){for(let i=0;i<s*20;i++)r.frame()},
    beside(back=6,side=8){return r.at((r.t<times.sets?stops.start:min(stops.end,progress(r.t)))-back,side)}})
}

test('nobody walks through a house, neither on the way nor on the way home',async()=>{
  const bytes=readFileSync(new URL('../public/dhaka/buildings.bin',import.meta.url)),old=globalThis.fetch
  globalThis.fetch=async()=>({ok:true,arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)})
  const {backdropSteps,loadFootprints}=await import('../src/city-build-footprints.js')
  await loadFootprints();globalThis.fetch=old
  const city=town(),route=createRoute(city),crowd=createCrowd(route),all=[...sites().values()],space=pedestrianSpace(city),done=new Set()
  city.reserved=(x,z,r=0)=>all.some(a=>a.contains(x,z,r)||a.path(x,z,r));reserveMetro(city)
  const block=new Proxy({index:{length:0}},{get:(o,k)=>k in o?o[k]:()=>{}})
  const build=(x,z)=>{
    const ix=floor(x/CELL),iz=floor(z/CELL)
    for(let i=ix-1;i<=ix+1;i++)for(let j=iz-1;j<=iz+1;j++){
      const k=i+','+j;if(done.has(k))continue
      done.add(k)
      const lots=frontages(city,i,j).map(l=>city.setBack?.(l)??l).filter(l=>!city.reserved(l.x-l.fx*l.d/2,l.z-l.fz*l.d/2,max(l.d,l.w)*.55)),rings=[]
      for(const _ of backdropSteps(block,city,i,j,rings));
      space.register(lots,rings)
    }
  }
  const p={}
  for(const [from,to,off] of [[-60,60,Infinity],[60,510,Infinity],[510,700,Infinity],[200,380,200],[420,600,420]])for(let i=0;i<size;i++)for(let t=from;t<to;t+=.5){
    crowd.place(i,t,p,off)
    if(!p.here)continue
    build(p.x,p.z)
    assert.ok(!space.solid(p.x,p.z,.02),'person '+i+' at '+t+' s stands in a house, '+p.x.toFixed(1)+', '+p.z.toFixed(1))
  }
})

test('whoever stays at Shahbag sees nobody vanish close by',()=>{
  const r=lab({quality:'High',t:505,seed:5}),{g}=r,was=new Map()
  r.at(stops.end-8,8)
  while(r.t<times.gone+30){
    r.step(.1)
    for(const w of r.march.walkers.list){
      const d=hypot(w.position.x-g.pos.x,w.position.z-g.pos.z)
      if(w.visible)was.set(w.i,d)
      else if(was.has(w.i)){assert.ok(was.get(w.i)>28,'person '+w.i+' vanishes '+was.get(w.i).toFixed(0)+' m away at '+r.t.toFixed(0));was.delete(w.i)}
    }
  }
  r.end()
})

test('they gather around a car that stands at the kerb, and around the waiting rickshaws',()=>{
  const r=lab({t:-20,quality:'High',seed:31}),site=sites().get('tsc')
  const p=r.route.at(14,5.2),car=automobile(r.scene,'sedan',0x224466,true,p.x,p.z,p.yaw)
  r.traffic.parked.push(car);r.at(10,9.5)
  let inCar=0,inCycle=0
  while(r.t<95){
    r.step(.05)
    for(const w of r.march.walkers.list)if(w.visible&&w.speed<.1){
      if(touches(car,w,-.12))inCar+=.05
      const [u,v]=site.local(w.position.x,w.position.z)
      for(const s of stand){const c=cos(s.yaw),k=sin(s.yaw),x=u-s.u,z=v-s.v;if(abs(x*c-z*k)<.5&&abs(x*k+z*c)<1.3)inCycle+=.05}
    }
  }
  assert.ok(inCar<1,'they stand in the car for '+inCar.toFixed(1)+' person seconds')
  assert.ok(inCycle<1,'they stand in a rickshaw for '+inCycle.toFixed(1)+' person seconds')
  r.end()
})

test('the march lets go of whoever is taken elsewhere, and does not walk off with a prisoner',()=>{
  const r=game({t:70,seed:7}),{g,m}=r
  r.beside(9);r.run(1);m.interact();r.run(5);assert.equal(m.holding,true)
  const there=sites().get('tsc').entry;g.pos.set(there.x,.13,there.z);r.run(1)
  assert.equal(m.holding,false);assert.ok(hypot(g.pos.x-there.x,g.pos.z-there.z)<.01,'fast travel stays done')
  const q=game({t:150,seed:7})
  q.beside(10);q.run(1);q.m.interact();q.run(6);assert.equal(q.m.holding,true)
  q.g.heat=1;assert.ok(q.traffic.patrol.capture(q.g));q.run(.2)
  const {x,z}=q.g.pos;q.run(4)
  assert.equal(q.m.holding,false);assert.ok(hypot(q.g.pos.x-x,q.g.pos.z-z)<.1,'nobody marches in custody')
  // With the police behind them nobody is invited either.
  const w=game({t:150,seed:7});w.g.heat=2;w.beside(10);w.run(1);assert.ok(!/Walk along/.test(w.m.prompt()?.[1]||''))
  w.g.heat=0;assert.match(w.m.prompt()?.[1]||'',/Walk along/)
  r.end()
})

test('the card knows when it is over, and a festival set by hand counts',()=>{
  const r=game({t:times.ends-20}),{g,m}=r
  assert.match(m.rows()[0].tag,/On now/)
  r.set(times.ends+20);const [row]=m.rows()
  assert.ok(row.tag!=='Go'||!/Today/.test(row.info),'not again today: '+row.info)
  // Eid by hand means nobody marches, today and on the days after.
  const clock={ordinal:day,minute:700,hour:11,friday:false,fixed:'Eid',eid:true},living={base:first}
  assert.equal(marchOn({...clock,minute:1000},living,{}).phase,'none')
  assert.equal(nextMarch(clock,living).ordinal,null)
  // With the calendar off, no strike of the calendar gets in the way.
  const none={ordinal:day,minute:700,hour:11,friday:false,fixed:'None'}
  assert.ok(nextMarch(none,living).ordinal!==null)
  r.end()
})

test('a ride somebody hired goes round the march and touches nobody',()=>{
  for(const [type,t] of [['cng',110],['rickshaw',300]]){
    const r=lab({quality:'Performance',t,seed:5,march:false}),{g,scene,city,traffic}=r,cam=new PerspectiveCamera(58,16/9,.1,500)
    g.alerts=[];g.alert=x=>g.alerts.push(x);g.banner=()=>{};g.post=()=>{};g.saveWallet=()=>{};g.clearKeys=()=>{};g.playLine=()=>{}
    g.cash=5000;g.outings={busy:false};g.shops={sites:[],inside:false};g.takeover={busy:false};g.landmarks={remote:null,byId:new Map()}
    Object.assign(g.ledger,{zones:{},units:{},inbox:[],press:[],merchants:{},injury:0,lastDay:0,wheelie:0})
    g.calendar={skip(){},update:()=>g.clock};g.motion={};g.friend={};g.persona=0;g.playerActors=[{userData:{travel(){}}}]
    g.toFoot=()=>{g.type='foot';g.body={type:'foot',pos:g.pos,w:.51,l:.51,yaw:g.yaw,speed:0};g.speed=0}
    g.collectRide=kind=>{const a=city.nearest(g.pos.x,g.pos.z),c=automobile(scene,kind,0x8a5526,true,a.x,a.z,0);g.type=kind;g.body=c;g.speed=0;return true}
    const m=createMarch(g,scene,cam),para=createPara(g,scene),from=r.route.at(2,8)
    g.pos.set(from.x,.13,from.z);g.yaw=from.yaw;r.step(1/60);m.update(1/60)
    assert.equal(para.hire(itinerary(g,{x:-466,z:2440,name:'Shahbag'}),type),undefined)
    const start=r.t;let hit=0,slow=0
    while(para.riding&&r.t-start<230){
      para.update(1/60);r.step(1/60);m.update(1/60)
      if(abs(g.speed)<1.6)slow+=1/60
      if(para.riding)for(const w of m.road.walkers.list)if(w.visible&&touches(g.body,w,-.02))hit++
    }
    assert.ok(!para.riding,type+' arrives');assert.equal(hit,0,type+' touches nobody')
    assert.ok(r.t-start<165&&slow<40,type+' took '+(r.t-start).toFixed(0)+' s, '+slow.toFixed(0)+' of them at a crawl')
    assert.ok(!g.alerts.some(a=>/Pass slowly/.test(a)),'the passenger does not drive')
    r.end()
  }
})

test('the late bus waits for whoever stands in front of it, and stays away from a car at its stop',()=>{
  const site=sites().get('tsc')
  prepareVehicle('bus',true)
  const evening=(kind,seconds=94)=>{
    const r=lab({quality:'High',seed:7,march:false}),{g}=r,said=[],out={said,shown:0,near:99}
    g.alert=x=>said.push(x)
    const bus=createLateBus(g,r.scene,site),p=site.world(beside(kind==='stands'||kind==='steps aside'?9.5:30,kind==='free'||kind==='car'?9:4.6)),aside=site.world(beside(30,9))
    const at=site.world(beside(20,5.25)),front=site.world(beside(18,5.25))
    if(kind==='car')g.traffic.parked.push({rig:{visible:true},pos:{x:at.x,y:0,z:at.z},w:1.84,l:4.55,yaw:atan2(at.x-front.x,at.z-front.z)})
    g.pos.set(p.x,0,p.z)
    let m=1290-34,waited=0
    for(let i=0;i<20*seconds;i++){
      m+=.025;g.time+=.05
      if(kind==='steps aside'&&said.length&&(waited+=.05)>6)g.pos.set(aside.x,0,aside.z)
      const n=nextBus(m);bus.update(n?n.t:null,.05)
      if(!bus.shown)continue
      out.shown+=.05;out.last=n?.t
      const {position:b,rotation}=bus.body,dx=g.pos.x-b.x,dz=g.pos.z-b.z,c=cos(rotation.y),s=sin(rotation.y)
      out.near=min(out.near,hypot(max(0,abs(dx*c-dz*s)-1.25),max(0,abs(dx*s+dz*c)-5.5)))
      assert.equal(g.traffic.guests.length,1,'drivers can run into it')
    }
    out.still=bus.shown;bus.release();assert.ok(!g.traffic.guests?.length);r.end()
    return out
  }
  const free=evening('free');assert.ok(free.shown>70&&free.shown<78);assert.deepEqual(free.said,[]);assert.equal(free.still,false)
  const stands=evening('stands');assert.ok(stands.near>.6,'nearest '+stands.near.toFixed(2));assert.equal(stands.still,true);assert.match(stands.said[0],/waits for you/)
  const steps=evening('steps aside',110);assert.ok(steps.near>.6);assert.ok(steps.shown>free.shown+4&&!steps.still,'it leaves late and is not gone at once')
  const car=evening('car');assert.equal(car.shown,0);assert.match(car.said[0],/car stands at the stop/)
})
