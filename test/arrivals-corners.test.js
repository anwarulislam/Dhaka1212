// The corners of a visit to the arrivals: what an independent reviewer found
// by doing things in another order than the builder had in mind. A guest is
// driven home by somebody who gets out on the way, families are held up, time
// is skipped twice, and the player's car stands where people walk.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {readCity} from '../src/city.js'
import {compileSite} from '../src/landmark-kit.js'
import {legacyTerminals} from '../src/airport-legacy.js'
import {approach} from '../src/gateway-approach.js'
import {sitesFor} from '../src/landmarks.js'
import {makeCalendar} from '../src/dhaka-calendar.js'
import {createArrivals} from '../src/airport-arrivals.js'
import {createCars} from '../src/arrivals-cars.js'
import {createField} from '../src/arrivals-walk.js'
import {createNeighborhoodLife} from '../src/neighborhoods.js'
import {travelCards} from '../src/gateway-network.js'
import {createAirportTraffic,road,walks} from '../src/gateway-traffic.js'
import {driveway} from '../src/gateway-paths.js'
import {drive,suspension} from '../src/handling.js'
import {addStory} from '../src/story.js'
import {createWalker} from '../src/streetlife-people.js'
import * as plan from '../src/arrivals-plan.js'

const {PI,abs,atan2,cos,hypot,max,min,sin}=Math
const paint=new Proxy({},{get:(o,k)=>k==='measureText'?()=>({width:50}):o[k]??(()=>paint),set:(o,k,v)=>{o[k]=v;return true}}),realNow=Date.now
test.before(()=>{globalThis.document={createElement:()=>({getContext:()=>paint,firstChild:{},hidden:true}),body:{appendChild(){}},querySelector:()=>null}})
test.after(()=>{delete globalThis.document;Date.now=realNow})
const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json'))),{blocks}=compileSite({id:'airport',w:250,d:116,x:0,z:0,build:legacyTerminals},false)
const swing=v=>atan2(sin(v),cos(v)),[one,two]=plan.canopies,source=file=>readFileSync(new URL('../src/'+file,import.meta.url),'utf8')

// The runtime with a player who can be put anywhere, walk and drive.
function world({quality='High',date='2026-12-28',hour=20.9,place=[-54,24],traffic=false}={}){
  Date.now=()=>Date.parse(date+'T02:00:00Z')
  const sites=sitesFor(city),site=sites.find(s=>s.id==='airport'),scene=new T.Scene(),cam=new T.PerspectiveCamera(58,1.6,.1,500),alerts=[],pages=[],opened=[],w=site.world(place),foot={type:'foot',w:.45,l:.45}
  const g={settings:{quality,weather:'Dynamic',subtitle:'বাংলা',camera:'Third person'},time:0,cash:900,health:60,pos:new T.Vector3(w.x,0,w.z),yaw:site.yaw,camYaw:site.yaw,heat:0,seat:null,speed:0,type:'foot',body:foot,transit:{},city,
    calendar:makeCalendar(),ledger:{living:{treats:0}},traffic:{parked:[]},openActivities:id=>opened.push([id,travelCards(g).map(r=>r.id)]),
    landmarks:{byId:new Map(sites.map(s=>[s.id,s])),height:()=>0,get current(){return sites.find(s=>s.contains(g.pos.x,g.pos.z,.2))}},
    living:{sheet:{open(p){pages.push(typeof p==='function'?p:()=>p)},close(){}}},alert:t=>alerts.push(t),banner(){}}
  g.calendar.skip(0,hour);g.clock=g.calendar.update(g,0)
  // The airport road of the test before must not stand in the way here.
  road.cars.length=road.guests.length=0
  const a=g.arrivals=createArrivals(g,scene,cam),buses=traffic?createAirportTraffic(scene):null
  const local=()=>site.local(g.pos.x,g.pos.z),go=(u,v)=>{const p=site.world([u,v]);g.pos.x=p.x;g.pos.z=p.z}
  const run=(seconds,each,dt=1/30)=>{for(let i=0;i<seconds/dt-1e-6;i++){
    g.time+=dt;g.clock=g.calendar.update(g,dt);cam.position.set(g.pos.x,1.7,g.pos.z);cam.rotation.set(0,g.camYaw,0);cam.updateMatrixWorld();buses?.(g,true);a.update(dt)
    if(each?.()===true)return i*dt
  }}
  const car=(u,v,yaw=-PI/2,o)=>{const p=site.world([u,v]);return {type:'sedan',owned:true,pos:new T.Vector3(p.x,0,p.z),yaw:site.yaw+yaw,w:1.84,l:4.55,max:32,rig:{visible:true,rotation:{}},obj:{userData:{},rotation:{}},...o}}
  const park=c=>{g.traffic.parked.push(c);g.lastRide=c;return c}
  const sit=c=>{const i=g.traffic.parked.indexOf(c);if(i>=0)g.traffic.parked.splice(i,1);g.type=c.type;g.body=c;g.pos.copy(c.pos);g.yaw=c.yaw;g.speed=0}
  const out=()=>{const c=park(g.body);g.type='foot';g.body=foot;g.speed=0;g.pos.x+=cos(c.yaw)*1.7;g.pos.z-=sin(c.yaw)*1.7}
  // From the board at the rail into the car, which stands in bay 3.
  const board=(k=0)=>{go(one.u+one.boards[k].x,one.boards[k].z);run(.3)}
  const fetch=c=>{
    board();a.interact();assert.ok(a.visitor.guest,'a board is held up');const {home}=a.visitor.guest
    assert.ok(run(260,()=>!!a.visitor.guest?.met)!==undefined,'the guest finds the board');run(3)
    const [u,v]=site.local(c.pos.x,c.pos.z);go(u-1,v-1.9);run(5);sit(c);run(14);return home
  }
  return {g,a,run,go,local,alerts,pages,opened,scene,cam,site,sites,car,park,sit,out,board,fetch}
}
// The player's vehicle, moved as in game.js: straight on, or along whatever
// is in the way. `route` drives through points in the frame of the terminal.
function wheel(w){
  const {g,site,run,local}=w,s=suspension(),open=(x,z)=>{const r=max(.3,g.body.w*.5);return driveway(x,z,g.pos.y,r)!==undefined||!!city.surface(x,z,.04-r)}
  const step=(throttle,turn,o={},dt=1/60)=>{
    const r=drive(s,g.body,g.speed,{throttle,turn,urban:true,...o},dt);g.speed=r.speed;g.yaw+=r.yaw
    const {x,z}=g.pos,h=g.yaw-s.slip,X=x-sin(h)*g.speed*dt,Z=z-cos(h)*g.speed*dt,fast=abs(g.speed)
    if(open(X,Z)){g.pos.x=X;g.pos.z=Z}else{if(open(X,z))g.pos.x=X;if(open(g.pos.x,Z))g.pos.z=Z;if(hypot(g.pos.x-x,g.pos.z-z)<fast*dt*.7)g.speed*=.25}
    g.body.pos.copy(g.pos);g.body.yaw=g.yaw;run(dt,null,dt)
  }
  const route=(points,{fast=9,near=1.6,limit=60,each}={})=>{let t=0
    for(const [u,v] of points)for(;;t+=1/60){
      const [x,z]=local(),d=hypot(u-x,v-z);if(d<near)break
      if(t>limit)return [x,z]
      const turn=swing(site.yaw+atan2(x-u,z-v)-g.yaw);step(abs(g.speed)<fast?1:0,max(-1,min(1,turn*2.4)));each?.()
    }
  }
  const stop=()=>{for(let i=0;i<90&&abs(g.speed)>.02;i++)step(0,0,{brake:true})}
  return {step,route,stop}
}
// How deep a person is inside a vehicle, both in the frame of the terminal.
const inside=(p,x,z,yaw,w=1.84,l=4.55)=>{const dx=p.x-x,dz=p.z-z,s=sin(yaw),c=cos(yaw);return min(w/2-abs(dx*c-dz*s),l/2-abs(dx*s+dz*c))}

// ---- The guest -------------------------------------------------------------
test('1 · whoever is fetched has a home on the map, and a car can stand where the fare is paid',()=>{
  const went=new Set()
  for(let k=0;k<4;k++){
    const w=world({hour:20.9+k/60}),{g,a,run,car,park,fetch}=w;run(3)
    const c=park(car(-28.6,30.35)),home=fetch(c);went.add(home[2])
    assert.ok(a.fare,home[2]+': in the car, but there is no fare');assert.ok(g.landmarks.byId.get(home[0]),home[0]+' is no place')
    assert.match(g.waypoint?.name||'',new RegExp('^'+home[2]+' · guest'))
    // The nearest place for a car, on a street of the real map.
    const {x,z}=a.fare;let at=null
    for(let r=0;r<26&&!at;r+=.5)for(let i=0;i<48&&!at;i++){const X=x+r*cos(i*PI/24),Z=z+r*sin(i*PI/24);if(city.surface(X,Z,.04-.92))at={X,Z,r}}
    assert.ok(at&&at.r<20,home[2]+': no street within the distance that counts')
    const cash=g.cash;g.pos.set(at.X,0,at.Z);c.pos.copy(g.pos);g.speed=0;run(.5)
    assert.equal(g.cash,cash+home[3],home[2]);assert.equal(a.fare,null);assert.equal(g.waypoint,null)
  }
  assert.equal(went.size,4)
})
test('2 · nobody else is offered a lift while somebody sits in the car',()=>{
  const w=world(),{g,a,run,car,park,out,board,fetch}=w;run(3)
  const c=park(car(-28.6,30.35)),home=fetch(c),to={...a.fare};assert.ok(a.fare);out();run(.5)
  for(let k=0;k<4;k++){board(k);assert.ok(!/name/.test(a.prompt()?.[1]||''),a.prompt()?.[1])}
  w.sit(c);g.pos.set(to.x+6,0,to.z);c.pos.copy(g.pos);const cash=g.cash;run(.5);assert.equal(g.cash,cash+home[3])
  // The next one is welcome.
  g.type='foot';g.body={type:'foot'};w.go(-54,24);const p=w.site.world([-28.6,30.35]);c.pos.set(p.x,0,p.z);park(c);run(6);board();assert.match(a.prompt()?.[1]||'',/name board/)
})
test('3 · the fare is for the drive: not on foot, not in another car, and the guest waits while one gets out',()=>{
  const w=world(),{g,a,run,car,park,sit,out,alerts,fetch}=w;run(3)
  const c=park(car(-28.6,30.35)),home=fetch(c),to={x:a.fare.x,z:a.fare.z},cash=g.cash
  // Out of the car on the way, a few steps, and back.
  c.pos.set(to.x+190,0,to.z);g.pos.copy(c.pos);run(1);out();run(30);assert.ok(a.fare,'the guest stays in the car');sit(c);run(1);assert.ok(a.fare);assert.ok(a.aboard);assert.ok(g.waypoint)
  // Another pin on the way. When it is taken off, the way home is shown again.
  g.waypoint=g.target={x:0,z:0,name:'Tea'};run(1);assert.equal(g.waypoint.name,'Tea');g.waypoint=g.target=null;run(1);assert.match(g.waypoint?.name||'',/guest/)
  // On foot at the door, with the car round the corner, and in somebody else's car.
  c.pos.set(to.x+90,0,to.z);g.pos.copy(c.pos);out();g.pos.set(to.x+4,0,to.z);run(1);assert.equal(g.cash,cash,'paid on foot');assert.ok(a.fare)
  const other=car(0,0,0,{owned:false});other.pos.set(to.x+5,0,to.z);sit(other);run(1);assert.equal(g.cash,cash,'paid in another car');assert.ok(a.fare)
  g.traffic.parked.push(other);sit(c);g.pos.set(to.x+8,0,to.z);c.pos.copy(g.pos);run(1);assert.equal(g.cash,cash+home[3]);assert.equal(a.fare,null);assert.match(alerts.at(-1),/thanks/)
})
test('3 · a car that is sold, towed away or left for good ends the errand, with a word about it',()=>{
  for(const how of ['sold','far away','for good']){
    const w=world(),{g,a,run,car,park,out,alerts,fetch}=w;run(3)
    const c=park(car(-28.6,30.35));fetch(c);const to={x:a.fare.x,z:a.fare.z},cash=g.cash;out();run(1);const said=alerts.length
    if(how==='sold')g.traffic.parked.splice(g.traffic.parked.indexOf(c),1)
    else if(how==='far away')g.pos.set(to.x,0,to.z)
    run(how==='for good'?400:2)
    assert.equal(a.fare,null,how);assert.equal(g.cash,cash,how);assert.ok(!/guest/.test(g.waypoint?.name||''),how);assert.ok(alerts.slice(said).some(t=>/guest/i.test(t)),how+': '+alerts.slice(said))
  }
})
test('3 · no fast travel with a guest on board, and always a way to call it off',()=>{
  // The game itself needs a screen, so its own function runs here on its own.
  const text=source('game.js').replace(/\r\n/g,'\n'),start='g.fastTravel=point=>{'
  const from=text.indexOf(start),end=text.indexOf('\n  }\n',from)
  assert.ok(from>=0&&end>from,'find the fast travel function in game.js')
  const body=text.slice(from+start.length,end)
  const travel=g=>{let left=false;const start=()=>{left=true;throw Error('off')};try{new Function('g','metro','clear','point',body)(g,true,start,{})}catch(e){if(e.message!=='off')throw e}return left}
  const w=world(),{g,a,run,car,park,out,alerts,fetch}=w;Object.assign(g,{takeover:{busy:false},recover(){}});run(3)
  assert.equal(travel(g),true)
  const c=park(car(-28.6,30.35));fetch(c);assert.ok(a.fare);const said=alerts.length
  assert.equal(travel(g),false,'travels with the guest');assert.match(alerts.slice(said).join(),/guest/i)
  out();run(1);assert.equal(travel(g),false,'travels and leaves the guest in the car')
  // A shuttle or a train that arrives sets the player down with the same call.
  g.time+=9;assert.equal(travel(g),true,'a ride that ends must end');g.time-=9
  const card=a.rows().find(r=>/guest/i.test(r.name));assert.ok(card,'a card in the list of activities');assert.equal(a.act(card.id),true)
  assert.equal(a.fare,null);assert.equal(travel(g),true);assert.ok(!a.rows().some(r=>/guest/i.test(r.name)))
})
test('9 · the guest looks before crossing the airport road',()=>{
  const w=world({traffic:true}),{g,a,run,go,local,site,car,park,sit}=w;run(3)
  const c=park(car(-10,75.2,PI/2));w.board(1);a.interact();assert.ok(run(260,()=>!!a.visitor.guest?.met)!==undefined);run(3)
  const guest=a.visitor.guest.p,hits=new Set();let over=0,side=0
  const watch=()=>{
    if(guest.gone||guest.inside)return
    const q=site.world([guest.x,guest.z]),now=guest.z>78?1:guest.z<61?-1:0
    if(now&&now!==side){if(side)over++;side=now}
    for(const o of road.cars)if(o.speed>.5&&!o.occluded&&inside(q,o.p.x,o.p.z,o.p.yaw,o.w,o.l)>-.1)hits.add(o.type+' at '+o.speed.toFixed(1)+' m/s, guest at '+guest.x.toFixed(0)+'/'+guest.z.toFixed(0))
  }
  const to=(u,v,speed)=>{for(let i=0;i<900;i++){const [x,z]=local(),d=hypot(u-x,v-z);if(d<.2)break;const k=min(d,speed/30);go(x+(u-x)/d*k,z+(v-z)/d*k);run(1/30);watch()}}
  to(one.u+5.6,22,2.55);to(one.u+6,26,2.55);to(-10,45,2.55);to(-10,56,2.55)
  for(let i=0;i<14;i++){to(-10,i%2?56:81,i%4<2?6.8:2.55);for(let t=0;t<30*(9+i%7*3);t++){run(1/30);watch()}}
  assert.deepEqual([...hits],[]);assert.ok(!guest.gone&&!a.visitor.guest?.lost,'the guest is still there');assert.ok(over>=8,'crossed '+over+' times')
  // And gets in where the car stands, on the far side.
  to(-11,81,2.55);sit(c);assert.ok(run(60,()=>{watch();return !!a.fare})!==undefined,'the guest gets in');assert.deepEqual([...hits],[])
})

// ---- The canopies ----------------------------------------------------------
test('4 · a car whose family has given up does not stay in a bay with an open boot',()=>{
  // One car alone, sent away while it is still coming.
  for(const late of [2,12]){
    const cars=createCars({limit:3}),bay=plan.bay(5),c=cars.call({bay});bay.car=c
    for(let i=0;i<20*late;i++)cars.update(1/20);assert.equal(c.state,'come');c.go()
    for(let i=0;i<20*90;i++)cars.update(1/20)
    assert.ok(!cars.list.includes(c)||c.state==='leave',c.state+' in bay '+bay.no+' after a minute and a half');assert.equal(bay.car,null)
  }
  // And an evening on which somebody stands in the lane for two minutes and a half.
  const {a,run,go}=world({quality:'Performance',place:[-59.95,19.2],hour:20.7});run(6);go(-54,36.4);run(150);go(-59.95,19.2);run(200)
  const left=a.cars.list.filter(c=>c.state==='bay'&&c.party.car!==c&&c.rest>40);assert.deepEqual(left.map(c=>'bay '+c.bay.no+' for '+c.rest.toFixed(0)+' s'),[])
})
test('5 · time skipped twice, or a quick visit, leaves nobody blind to the traffic',()=>{
  const blind=a=>{
    // Nobody may step off the kerb while the cars have their turn.
    const s=a.stages[0],[gate]=s.gates([[-4.5,50],[-4.5,80]],1),{rest}=walks[0],was=[...rest];rest[0]=rest[1]=5
    const went=gate.ok();rest[0]=was[0];rest[1]=was[1];return went
  }
  for(const how of ['once','twice','left again']){
    const w=world({traffic:true,hour:20.7}),{g,a,run,go}=w
    if(how==='left again'){run(1/30);assert.ok(a.working);go(-54,900);run(1);assert.equal(a.awake,false);go(-54,24);run(8)}
    else{run(5);g.calendar.skip(g.time,(g.clock.minute+32)/60);if(how==='twice'){run(1/30);assert.ok(a.working);g.calendar.skip(g.time,(g.clock.minute+20)/60)}run(12)}
    assert.equal(a.working,false);assert.equal(blind(a),false,how+': people walk into the traffic')
  }
})
test('6 · whoever just stands there and watches holds nobody up',()=>{
  for(const [name,at] of [['at the kerb by the crossing',[-55.3,26.3]],['where the shuttle puts one down',[-54,49]]]){
    const {a,run}=world({place:at,hour:20.7,traffic:true});run(6)
    const held=new Map(),long=new Set(),before=a.field.stats.ghosts
    run(150,()=>{for(const o of a.field.groups){const t=o.hit?.you&&o.v<.1?(held.get(o)||0)+1/20:0;held.set(o,t);if(t>9)long.add(o.party.kind||o.party)}},1/20)
    assert.deepEqual([...long],[],name);assert.ok(a.field.stats.ghosts-before<=6,name+': '+(a.field.stats.ghosts-before)+' forced ways')
  }
})
test('7 · where the desk sends one for the shuttle, the shuttle can be taken',()=>{
  const w=world({traffic:true}),{g,a,run,go,site,sites,pages,opened}=w,life=createNeighborhoodLife(g,new Map(sites.map(s=>[s.id,s])));run(4)
  const offer=()=>[a.prompt(),life.prompt()].some(p=>/shuttle/i.test(p?.[1]||''))
  for(const [i,c] of plan.canopies.entries()){
    go(c.u+c.info.x,17.7);run(.3);a.interact();pages.at(-1)().act('bus');const [u,v]=site.local(g.waypoint.x,g.waypoint.z)
    go(u,v);run(.3);assert.ok(offer(),'nothing is offered at the mark of canopy '+c.id)
    // Also at the door of the bus, where everybody else gets on.
    const [x,z]=site.local(road.halts[i].x,road.halts[i].z);go(x,z-.7);run(.3);assert.ok(offer(),'nothing at the door of canopy '+c.id)
    const had=opened.length;if(a.prompt())a.interact();else life.interact();run(.4)
    assert.equal(opened.length,had+1);assert.ok(opened.at(-1)[1].includes('link-shuttle-airport-rail'),'the list has no shuttle: '+opened.at(-1)[1])
    // A motorbike left at that very place is no reason to stay outside.
    const bike=w.park(w.car(u,v,0,{type:'bike',w:.8,l:2.1}));run(.3);go(x,z-.7);run(.3);a.interact();run(.4)
    const [bu,bv]=site.local(g.pos.x,g.pos.z);assert.ok(inside({x:bu,z:bv},u,v,0,.8,2.1)<-.2,'in the motorbike');assert.ok(opened.at(-1)[1].includes('link-shuttle-airport-rail'))
    g.traffic.parked.splice(g.traffic.parked.indexOf(bike),1)
  }
})
test('8 · cars that leave are not taken out of the picture',()=>{
  for(const [name,at,look] of [['at the crossing of canopy 2, looking along the lane',[54,31],[1,.1]],['between the crossing and the bays of canopy 2',[60,30],[1,.12]]]){
    const {g,a,run,cam,site}=world({place:at,hour:20.7});g.camYaw=site.yaw+atan2(-look[0],-look[1]);run(6)
    const f=new T.Frustum(),m=new T.Matrix4(),was=new Map(),bad=[];let gone=0
    run(200,()=>{
      f.setFromProjectionMatrix(m.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));const now=new Set(a.cars.list)
      for(const [c,p] of was)if(!now.has(c)){const q=site.world([p.x,p.z]),d=hypot(q.x-g.pos.x,q.z-g.pos.z);gone++;if(d<115&&f.containsPoint(new T.Vector3(q.x,1,q.z)))bad.push(d.toFixed(0)+' m away');was.delete(c)}
      for(const c of now)was.set(c,{x:c.x,z:c.z})
    })
    assert.deepEqual(bad,[],name);assert.ok(gone>=5,name+': '+gone+' cars have left')
  }
})
test('11 · the marks of the desk and of the journal go out when one is there',()=>{
  const w=world(),{g,a,run,go,site,pages,alerts}=w;Object.assign(g,{story:null,beat:null,race:0,timer:0,feed(){}});addStory(g);run(3)
  const near=()=>{g.progress(1/30);run(1/30);g.progress(1/30)}
  for(const id of ['taxi','bus','cng','train','three']){
    go(one.u+one.info.x,17.7);run(.3);a.interact();pages.at(-1)().act(id);const at=g.waypoint;assert.ok(at,id)
    near();assert.equal(g.waypoint,at,id+': still on the way');g.pos.set(at.x,0,at.z);near();assert.equal(g.waypoint,null,id+' stays on the map');assert.match(alerts.at(-1),/reached/)
    g.pos.set(...(p=>[p.x,0,p.z])(site.world([-54,24])));run(8)
  }
  go(-54,400);run(1);a.act('arrivals');assert.ok(g.waypoint);const {x,z}=g.waypoint;g.pos.set(x,0,z);near();assert.equal(g.waypoint,null)
})

// ---- The player's car on the forecourt ---------------------------------------
const site=sitesFor(city).find(s=>s.id==='airport'),may=(u,v,r=.92)=>{const p=site.world([u,v]);return driveway(p.x,p.z,0,r)!==undefined||!!city.surface(p.x,p.z,.04-r)}
test('10 · a car fits into the lane and every bay, and nowhere over a kerb, a post or a bed',()=>{
  const grounds=compileSite({x:0,z:0,build:approach},false).blocks
  for(let i=1;i<plan.carWay.length;i++){
    const [a,b]=[plan.carWay[i-1],plan.carWay[i]],n=Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/.3)
    for(let k=0;k<=n;k++){const u=a[0]+(b[0]-a[0])*k/n,v=a[1]+(b[1]-a[1])*k/n,p=site.world([u,v]);assert.ok(may(u,v),'the lane is closed at '+u.toFixed(1)+'/'+v.toFixed(1));assert.notEqual(grounds.height(p.x,p.z,0,1),null,'scenery at '+u.toFixed(1)+'/'+v.toFixed(1))}
  }
  for(const b of plan.bays)for(const x of [-1.5,0,plan.ahead,1.5])assert.ok(may(b.u+x,plan.bayZ),'bay '+b.no)
  let n=0
  for(let u=-175;u<=180;u+=.5)for(let v=-10;v<=112;v+=.25){
    const p=site.world([u,v]);if(driveway(p.x,p.z,0,.92)===undefined)continue
    n++;if(abs(u)<124.9&&v<57.9)assert.notEqual(blocks.height(u,v,0,.9),null,'something solid at '+u+'/'+v)
    if(abs(u)<108)assert.ok(v>plan.kerb+.92&&v<45||v>60,'off the road at '+u+'/'+v)
  }
  assert.ok(n>4000,n+' places')
  // No bus, and people on foot go by the floor of the terminal as before.
  const p=site.world([0,plan.laneZ]);assert.equal(driveway(p.x,p.z,0,1.21),undefined);assert.equal(driveway(p.x,p.z,0,.26,true),undefined)
})
test('10 · from the airport road into a bay, out again and away',()=>{
  for(const no of [3,8,13]){
    const b=plan.bay(no),w=world({hour:4,place:[-150,85]}),{g,run,sit,car,local}=w,{route,stop}=wheel(w);run(8)
    sit(car(-163,101.5,atan2(-5.1,9.7)));const way=plan.carWay.slice(2,10)
    assert.equal(route([...way,[b.u-15,plan.laneZ]]),undefined,'on the way to bay '+no)
    assert.equal(route([[b.u-6.5,33.6],[b.u-1.2,30.6],[b.u+.4,plan.bayZ]],{fast:3,near:.9,limit:25}),undefined,'into bay '+no);stop()
    const [u,v]=local();assert.ok(abs(u-b.u)<2.2&&abs(v-plan.bayZ)<1,'stands at '+u.toFixed(1)+'/'+v.toFixed(1)+' in bay '+no)
    assert.equal(route([[b.u+5,32],[b.u+12,plan.laneZ],...plan.carWay.slice(12,20)],{near:2}),undefined,'out of bay '+no);assert.ok(g.speed>3)
  }
})
test('10 · full throttle past the canopies: never fast, never into anybody, and through in the end',()=>{
  for(const [quality,seed] of [['High',20.7],['Performance',20.9]]){
    const w=world({quality,hour:seed,place:[-150,85],traffic:true}),{g,a,run,sit,car,local,site}=w,{route,step}=wheel(w);run(10)
    sit(car(-163,101.5,atan2(-5.1,9.7)));let top=0,deep=-9,scrape=-9
    const each=()=>{
      const [x,z]=local(),yaw=g.yaw-site.yaw
      if(abs(x)<104&&z<42)top=max(top,abs(g.speed))
      for(const p of a.field.folk)if(!p.inside&&!p.riding)deep=max(deep,inside(p,x,z,yaw))
      for(const c of a.cars.list)for(const [i,k] of [[1,1],[1,-1],[-1,1],[-1,-1],[0,1],[0,-1]]){const s=sin(yaw),q=cos(yaw);scrape=max(scrape,inside({x:x+q*i*.92-s*k*2.27,z:z-s*i*.92-q*k*2.27},c.x,c.z,c.yaw,1.9,4.6))}
    }
    assert.equal(route([...plan.carWay.slice(2,10),[60,plan.laneZ+2],[96,plan.laneZ],...plan.carWay.slice(12,17)],{fast:40,near:2.2,limit:240,each}),undefined,'stuck on the way')
    assert.ok(top>3&&top<5.4,(top*3.6).toFixed(0)+' km/h');assert.ok(deep<.02,'somebody '+deep.toFixed(2)+' m inside the car');assert.ok(scrape<.05,'another car '+scrape.toFixed(2)+' m inside')
  }
})
test('10 · held at people on purpose, forwards and backwards, the car stops by itself',()=>{
  const w=world({hour:20.8,place:[-54,24]}),{g,a,run,sit,car,local,site}=w,{step}=wheel(w);run(6)
  let met=0
  for(const k of [1,-1])for(let i=0;i<12;i++){
    // Eight metres from somebody on the crossing or at the kerb.
    const list=a.field.folk.filter(p=>!p.inside&&!p.riding&&p.z>29&&p.z<41&&abs(p.x)<100);if(!list.length){w.go(-54,24);g.type='foot';run(3);continue}
    const p=list[i%list.length],q=p.x>-20?-1:1,yaw=q>0?-PI/2:PI/2;sit(car(p.x-q*7.5,max(29,min(41,p.z)),k>0?yaw:yaw+PI));let deep=-9
    for(let t=0;t<150;t++){
      step(k,0);const [x,z]=local()
      for(const f of a.field.folk)if(!f.inside&&!f.riding){const d=inside(f,x,z,g.yaw-site.yaw);deep=max(deep,d);if(d>-1)met++}
    }
    assert.ok(deep<.12,'somebody '+deep.toFixed(2)+' m inside the car, '+(k>0?'forwards':'backwards'))
  }
  assert.ok(met>20,met)
  // Nor does its nose go over the kerb.
  sit(car(-30,38,0));for(let t=0;t<240;t++)step(1,0);const [,v]=local();assert.ok(v-2.27>=plan.kerb,'nose at '+(v-2.27).toFixed(2))
})
test('10 · people walk round a car that is left on the crossing, and nobody through it',()=>{
  for(const [name,u,v,yaw] of [['across the crossing',-54,36,-PI/2],['along the crossing',-53,35,0]]){
    const w=world({hour:20.7,place:[-59.95,19.2]}),{a,run,car,park}=w;run(6);park(car(u,v,yaw));run(8)
    const through=new Set(),held=new Map(),long=new Set(),past=new Set()
    run(200,()=>{
      for(const p of a.field.folk)if(!p.inside&&!p.riding){if(inside(p,u,v,yaw)>.12)through.add(p.kind+' at '+p.x.toFixed(1)+'/'+p.z.toFixed(1));if(abs(p.x-u)<5&&p.z>42)past.add(p)}
      for(const o of a.field.groups){const t=o.hit?.car&&o.v<.1?(held.get(o)||0)+1/20:0;held.set(o,t);if(t>12)long.add(o.party.kind||o.party)}
    },1/20)
    assert.deepEqual([...through],[],name);assert.deepEqual([...long],[],name+': held up');assert.ok(past.size>=3,name+': '+past.size+' people have come past')
  }
})
test('10 · however a car has stopped in front of somebody, they get past it, and not through it',()=>{
  // Straight on, 25 m; the car stops when they are at 0. On foot and with a trolley.
  const stuck=[],through=[];let n=0
  for(const trolley of [true,false])for(let x=.6;x<5.6;x+=.55)for(let z=-2.6;z<2.7;z+=.52)for(const yaw of [-1.2,-.8,-.4,0,.4,.8,PI/2]){
    // It has kept its distance.
    if(max(inside({x:0,z:0},x,z,yaw),trolley?max(inside({x:.85,z:0},x,z,yaw)-.1,inside({x:1.3,z:0},x,z,yaw)):-9)>-.45)continue
    const field=createField({}),lead=field.add({x:-7,z:0,yaw:-PI/2}),cart=trolley?{x:-6.15,z:0,yaw:-PI/2,roll:0,load:[]}:null,none=[],box=[{x,z,yaw,w:1.84,l:4.55,v:0,parked:true,hard:true}];if(cart)field.carts.add(cart)
    const g=field.createGroup({kind:'solo'},lead,[],{cart,speed:1.08}),walk=g.take([[-7,0],[18,0]]);let deep=-9,on=false
    for(let i=0;i<60*30&&!g.arrived;i++){on||=lead.x>=-.02;field.gather(1/30,null,none,on?box:none);walk(1/30);field.settle(1/30);if(on)deep=max(deep,inside(lead,x,z,yaw),cart?inside(cart,x,z,yaw):-9)}
    n++;const name=[trolley?'trolley':'on foot',x.toFixed(2),z.toFixed(2),yaw.toFixed(1)].join(' ');if(!g.arrived)stuck.push(name);if(deep>.02)through.push(name)
  }
  assert.ok(n>800,n+' places');assert.deepEqual(through,[],'through the car');assert.ok(stuck.length<=n/200,stuck.length+' of '+n+' are still there after a minute: '+stuck.slice(0,5).join(', '))
})
test('4 · nobody creeps over a closed line while they step round somebody who stands there',()=>{
  // The kerb before the car has come, or a road. Someone stands right at it.
  for(const trolley of [true,false])for(const x of [.1,.4,.7,1,1.3])for(const z of [-.25,0,.25]){
    const field=createField({}),lead=field.add({x:-6,z:0,yaw:-PI/2}),cart=trolley?{x:-5.15,z:0,yaw:-PI/2,roll:0,load:[]}:null;if(cart)field.carts.add(cart)
    Object.assign(field.add({x,z,yaw:0}),{fixed:true})
    const g=field.createGroup({kind:'solo'},lead,[],{cart,speed:1.08}),walk=g.take([[-6,0],[9,0]],{gates:[{s:6,ok:()=>false}]}),front=trolley?1.45:.22;let far=-9
    for(let i=0;i<60*30;i++){field.gather(1/30,null);walk(1/30);field.settle(1/30);far=max(far,lead.x+front)}
    assert.ok(far<.3,(trolley?'a trolley':'somebody')+' is '+far.toFixed(2)+' m over the line, past '+x+'/'+z)
  }
})
test('10 · wedged beside a car on the narrow way out: its driver gives way',()=>{
  for(const [how,keys] of [['forward to the left',()=>[1,1]],['forward to the right',()=>[1,-1]],['forth and back',t=>t%4<2?[1,-1]:[-1,1]],['back and forth',t=>t%4<2?[-1,-1]:[1,1]]]){
    const w=world({quality:'Performance',hour:20.7,place:[-54,24]}),{a,run,sit,car,local}=w,{step}=wheel(w);run(6);let c,free
    assert.ok(run(240,()=>!!(c=a.cars.list.find(c=>c.state==='leave'&&c.x>104.5&&c.x<106.5)))!==undefined,'no car')
    // The place where a random driver was held for good: the edge on one side, the car on the other.
    sit(car(c.x+2.81,c.z+4,-2.3))
    for(let t=0;t<30*60&&free===undefined;t++){step(...keys(t/60));const [x,z]=local();if(!a.cars.list.includes(c)||hypot(x-c.x,z-c.z)>9)free=t/60}
    assert.ok(free!==undefined,how+': still side by side after half a minute, at '+local().map(v=>v.toFixed(1)))
  }
})
test('10 · a car in a bay: the marshal has his say, and the families take another bay',()=>{
  const w=world({hour:20.7,place:[-59.95,19.2]}),{g,a,run,car,park,go}=w;run(6)
  // Where somebody is expected in a moment.
  assert.ok(run(120,()=>a.cars.list.some(c=>c.state==='come'&&c.bay.canopy===1&&c.x<c.bay.u-30))!==undefined)
  const coming=a.cars.list.find(c=>c.state==='come'&&c.bay.canopy===1&&c.x<c.bay.u-30),{bay}=coming,mine=park(car(bay.u+.4,plan.bayZ));let near=9
  run(200,()=>{for(const c of a.cars.list)near=min(near,-inside({x:c.x,z:c.z},bay.u+.4,plan.bayZ,-PI/2,1.84+1.9,4.55+4.6))},1/20)
  assert.ok(near>-.05,'another car '+(-near).toFixed(2)+' m inside mine')
  assert.ok(!a.cars.list.includes(coming)||coming.state==='bay',coming.state+' at '+coming.x.toFixed(0)+' for '+(coming.waits||0)+' s');assert.ok(a.cars.list.filter(c=>c.state==='come'&&c.v<.1&&c.s>coming.s).length<3)
  // He tells the driver, once, when they stand near him and the car.
  const {marshal}=a.stages[0].staff,{yours}=a.stages[0];let asked=0;a.stages[0].yours=p=>{const c=yours(p);if(c)asked++;return c}
  assert.ok(run(120,()=>{go(marshal.x+2,marshal.z-1.6);return marshal.act==='whistle'&&asked>0})!==undefined,'the marshal has said nothing about the car in the bay')
  g.traffic.parked.splice(g.traffic.parked.indexOf(mine),1)
})
test('10 · whoever parks behind a waiting car: nobody loads into it, and that car gets away',()=>{
  for(const [du,v,yaw] of [[-5.1,plan.bayZ,-PI/2],[-4.6,31.2,-.9]]){
    const w=world({hour:20.7,place:[-59.95,19.2]}),{a,run,car,park}=w;run(6);let c
    // It waits, and its family is not there yet.
    assert.ok(run(150,()=>!!(c=a.cars.list.find(c=>c.state==='bay'&&!c.entry&&c.bay.canopy===1&&c.bay.no>1&&c.rest<12&&!a.field.folk.some(p=>!p.inside&&hypot(p.x-c.bay.u-du,p.z-v)<3.4)&&!a.cars.list.some(o=>o!==c&&abs(o.x-c.x-du)<5&&abs(o.z-v)<3))))!==undefined,'no waiting car')
    const u=c.bay.u+du;park(car(u,v,yaw));let deep=-9
    run(150,()=>{for(const p of a.field.folk)if(!p.inside&&!p.riding)deep=max(deep,inside(p,u,v,yaw))},1/20)
    assert.ok(deep<.12,'somebody '+deep.toFixed(2)+' m inside my car');assert.ok(!a.cars.list.includes(c)||c.state==='leave','it still stands in its bay')
  }
})
// What people cover of the picture who stand between the held camera and the
// player: a ray meets a head or a body, as wide as those in the crowd.
function cover(cam,folk,most){
  const eye=cam.position,ray=new T.Vector3();let hit=0
  for(let i=0;i<16;i++)for(let j=0;j<10;j++){
    ray.set((i+.5)/8-1,(j+.5)/5-1,.5).unproject(cam).sub(eye).normalize();const l=ray.x**2+ray.z**2
    if(folk.some(p=>{
      const dx=p.u-eye.x,dz=p.v-eye.z,t=(dx*ray.x+dz*ray.z)/l;if(t<=0||t*Math.sqrt(l)>most)return false
      const off=hypot(ray.x*t-dx,ray.z*t-dz),y=eye.y+ray.y*t
      return off<.12&&y>p.tall-.3&&y<p.tall||off<.23&&y>.7&&y<=p.tall-.3
    }))hit++
  }
  return hit/160
}
test('12 · at the rail nobody stands in front of the camera, and the way out stays in view',()=>{
  const low={girl:1.18,boy:1.2,mother:1.55,wife:1.57,sister:1.58},figure=createWalker(3,{campus:true});figure.visible=true
  for(const [id,canopy,hour] of [['airport',one,20.8],['terminal-3',plan.third,18.35]])for(const at of canopy.squeeze)for(const aspect of [1.78,.46]){
    const w=world({hour,place:[-54,24]}),{g,a,run,sites}=w,site=sites.find(s=>s.id===id),shift=id==='airport'?0:23,W=(u,v)=>site.world([u,v+shift]),name=id+' '+at.x+' '+(aspect<1?'portrait':'landscape')
    const p=W(canopy.u+at.x,at.z+.2);g.pos.x=p.x;g.pos.z=p.z;run(10);a.interact();assert.equal(a.visitor.mode,'rail',name+': no place at the rail')
    const cam=new T.PerspectiveCamera(58,aspect,.1,100),flat=cam.clone();let worst=0,sum=0,n=0,free=0,m=0
    run(110,()=>{
      if(n++%8)return
      a.camera(cam,0,figure)
      // The same picture in the frame of the canopy.
      const [u,v]=site.local(cam.position.x,cam.position.z);flat.position.set(u,cam.position.y,v-shift);flat.quaternion.copy(cam.quaternion).premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-site.yaw));flat.updateMatrixWorld()
      const you=[canopy.u+at.x,at.z],far=hypot(flat.position.x-you[0],flat.position.z-you[1])
      const folk=a.field.folk.filter(q=>!q.inside&&!q.riding).map(q=>({u:q.x,v:q.z,tall:low[q.kind]||1.72})),c=cover(flat,folk.filter(q=>hypot(q.u-flat.position.x,q.v-flat.position.z)<2.2),far-.35)
      worst=max(worst,c);sum+=c;m++
      // Can one see who comes through the way out?
      const eye=flat.position;let seen=0
      for(const x of [-1.2,-.6,0,.6,1.2]){const dx=canopy.u+x-eye.x,dz=16.4-eye.z,L=hypot(dx,dz);if(!folk.some(q=>{const t=((q.u-eye.x)*dx+(q.v-eye.z)*dz)/L/L;if(q.v<17.2||t<=.02||t>=1)return false;const y=eye.y+(1.3-eye.y)*t;return hypot(eye.x+dx*t-q.u,eye.z+dz*t-q.v)<.2&&y<q.tall}))seen++}
      free+=seen/5
    })
    assert.ok(worst<(aspect<1?.16:.08),name+': people close by cover '+(worst*100).toFixed(0)+'% of the picture');assert.ok(free/m>.5,name+': the way out is free only '+(free/m*100).toFixed(0)+'% of the time')
  }
})
