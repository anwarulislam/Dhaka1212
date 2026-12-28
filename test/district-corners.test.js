// The corners of the districts: shutters and whoever is behind them, food that
// was paid for, bodies that are in the way of a walker, a rider or a driver,
// people who meet the player, and the rules of Ramadan. Every test here began
// as a defect that somebody found by walking there.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {readCity} from '../src/city.js'
import {createGulshanBanani} from '../src/gulshan-banani.js'
import {at as inHouse,eleven,home as inLane,lane} from '../src/gulshan-plan.js'
import {compileSite} from '../src/landmark-kit.js'
import {sitesFor} from '../src/landmarks.js'
import {createFooting} from '../src/make-room.js'
import {lanes} from '../src/old-lane-plan.js'
import {createOldLanes} from '../src/old-lanes.js'
import {pack,unpack} from '../src/iftar-bag.js'
import {readLiving} from '../src/living-state.js'
import {pedestrianSpace} from '../src/pedestrian-space.js'
import {rideSurface} from '../src/ride-footpaths.js'
import {createUttaraNikunja} from '../src/uttara-nikunja.js'
import {corner} from '../src/uttara-plan.js'

const {abs,hypot,max,min,round,sin,cos,PI}=Math
const paint=new Proxy({},{get:(o,k)=>k==='measureText'?()=>({width:50}):o[k]??(()=>paint),set:(o,k,v)=>{o[k]=v;return true}}),walls=new Map()
const makers={old:createOldLanes,gb:createGulshanBanani,un:createUttaraNikunja}
let city,sites
test.before(()=>{
  globalThis.document={createElement:()=>({getContext:()=>paint,firstChild:{},style:{}}),querySelector:()=>null,body:{appendChild(){}}}
  city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json')));city.footpaths=pedestrianSpace(city);city.kerbProps=[]
  sites=new Map(sitesFor(city).map(s=>[s.id,s]))
})
test.after(()=>{delete globalThis.document})
const wall=id=>{if(!walls.has(id))walls.set(id,compileSite(sites.get(id),false).blocks);return walls.get(id)}
function height(x,z,prev=.1,r=.24){
  for(const s of sites.values())if(abs(x-s.x)<s.radius+5&&abs(z-s.z)<s.radius+5&&s.contains(x,z,.2)){const [a,b]=s.local(x,z);return wall(s.id).height(a,b,prev,r)}
}
// Where one arrives in each place, and an hour at which much is going on.
const spots={
  shankhari:['old',[-4.5,5],690],'tatibazar-lane':['old',[0,.9],690],'chawk-lane':['old',[1.9,-1.6],690],
  rajlaxmi:['un',[2.6,12.4],1080],'nikunja-2':['un',[-10.6,8.9],1140],'nikunja-1':['un',[-23.6,12.2],1000],azampur:['un',[8.2,3.4],600],'uttara-park':['un',[2.6,43.2],1000],
  'banani-11':['gb',[2,9],1125],'gulshan-school':['gb',[0,9.5],762],gulshan:['gb',[0,20],555],'gulshan-lane':['gb',[3,12],1290],'banani-lake':['gb',[-2,-11],1010]
}
// One place awake with the player in it and the real rule for walking: walls,
// living obstacles and the steps aside of make-room.js.
function world(plot,at,{quality='High',minute,cash=900,...clock}={}){
  const [kind,start,hour]=spots[plot],site=sites.get(plot),p=site.world(at||start),alerts=[];minute??=hour
  const g={city:{...city},type:'foot',settings:{quality,subtitle:'বাংলা'},time:0,cash,health:20,pos:new T.Vector3(p.x,.1,p.z),yaw:0,camYaw:0,heat:0,seat:null,saves:0,page:null,body:{type:'bike',w:.8,l:2.1},
    clock:{minute,ordinal:20814,season:'Winter',sunset:1035,rain:false,wet:0,ramadan:false,dark:minute<330||minute>1070?1:0,blackout:false,friday:false,eid:null,...clock},ledger:{living:{treats:0}},
    alert:t=>{alerts.push(t)},banner(){},clearKeys(){},saveWallet(){this.saves++},landmarks:{byId:sites,height},calendar:{update:()=>g.clock},traffic:{list:[],walkers:[]}}
  const cam=new T.PerspectiveCamera(50,16/9,.1,900),part=makers[kind](g,new T.Scene(),cam)
  g.living={sheet:{open(q){g.page=typeof q==='function'?q():q},close(){g.page=null}},solid:(x,z,r)=>!!part.solid?.(x,z,r)}
  const feet=createFooting(g,[part],(x,z)=>height(x,z,g.pos.y)!==null),yaw=site.yaw
  const w={g,part,site,alerts,
    get place(){return part.place},get people(){return part.place.crowd.people},
    can(x,z){return !feet.blocked(x,z)&&(part.ground?.(x,z)??height(x,z,g.pos.y))!==null},
    // The place itself asks only about what is within three metres of `you`.
    aim(){const q=part.place;if(q)[q.you[0],q.you[1]]=(q.site||site).local(g.pos.x,g.pos.z);return w},
    run(seconds,each,{still=true,dt=.05}={}){
      for(let i=0;i<seconds/dt;i++){
        g.time+=dt;if(!still&&(g.clock.minute+=dt/2)>=1440){g.clock.minute-=1440;g.clock.ordinal++}
        cam.position.set(g.pos.x+3,2,g.pos.z+3);cam.lookAt(g.pos.x,1,g.pos.z);cam.updateMatrixWorld();part.update(dt);unpack(g);feet.update(dt,!!part.holding);if(each?.(i)===false)break
      }
      return w
    },
    go([a,b],y=.1){const q=site.world([a,b]);g.pos.set(q.x,y,q.z);return w.aim()},
    at:()=>site.local(g.pos.x,g.pos.z),
    // In the frame of the running place, which may be another plot than ours.
    local:()=>w.place.site.local(g.pos.x,g.pos.z),
    // Every spot one can walk to from here.
    flood(step=.3,reach=30,within=()=>true){
      const x0=g.pos.x,z0=g.pos.z,keep=g.pos.clone(),level=y=>y>1.8?1:0,seen=new Set(['0,0,'+level(g.pos.y)]),q=[[0,0,g.pos.y]]
      for(let head=0;head<q.length&&q.length<40000;head++){
        const [i,j,y]=q[head];g.pos.set(x0+i*step,y,z0+j*step);w.aim()
        for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){
          const I=i+a,J=j+b,k=I+','+J+',';if(seen.has(k+level(y))||hypot(I,J)*step>reach)continue
          const x=x0+I*step,z=z0+J*step;if(!within(x,z)||!w.can(x,z))continue
          // Upstairs is another place than the street below.
          const h=part.ground?.(x,z)??height(x,z,y)??y;if(seen.has(k+level(h)))continue
          seen.add(k+level(h));q.push([I,J,h])
        }
      }
      g.pos.copy(keep);w.aim()
      const cells=q.map(([i,j,y])=>[...site.local(x0+i*step,z0+j*step),y]),[u,v]=w.at()
      return {cells,far:max(...cells.map(([a,b])=>hypot(a-u,b-v)))}
    },
    // Go to a reachable spot where E offers this.
    find(re,step=.4){for(const c of w.flood(step,28).cells){w.go(c,c[2]);if(re.test(part.prompt()?.[1]||''))return c}return null},
    press(){const p=part.prompt();if(p)part.interact();return p},
    clock(q){Object.assign(g.clock,q);return w}}
  part.update(.05);w.yaw=yaw
  return w
}
// Spots at least a metre from each other are enough.
const thin=(list,d=1)=>list.reduce((out,c)=>out.some(o=>hypot(o[0]-c[0],o[1]-c[1])<d)?out:[...out,c],[])
const free=(w,why)=>{const f=w.flood(.3,12.5);assert.ok(f.far>11,why+': only '+f.cells.length+' cells, '+f.far.toFixed(1)+' m, player at '+w.at().map(v=>v.toFixed(1)))}

// ---- 1. shutters ---------------------------------------------------------------
// Whatever can be reached while the shops are open and not while they are shut
// is behind a shutter. From there one always gets out.
for(const [plot,day,night,rooms] of [['gulshan-lane',780,1300,1],['banani-11',900,200,1],['shankhari',720,1410,1],['tatibazar-lane',720,1410,0],['chawk-lane',720,1410,0]])test('nobody is locked in behind a shutter: '+plot,()=>{
  const open=world(plot,null,{minute:day}).run(3),[,start]=spots[plot];open.go(start)
  const shut=world(plot,null,{minute:night}).run(3);shut.go(start)
  // People and carts are elsewhere at night, only walls and shutters count.
  open.people.length=0;shut.people.length=0
  const known=new Set(shut.flood().cells.map(([a,b])=>round((a-start[0])/.3)+','+round((b-start[1])/.3)))
  const behind=thin(open.flood().cells.filter(([a,b])=>!known.has(round((a-start[0])/.3)+','+round((b-start[1])/.3))),1.1).filter(c=>{shut.go(c);const p=shut.g.pos;return height(p.x,p.z,.1)!==null}).filter((c,i,all)=>i%Math.ceil(all.length/14)===0)
  if(rooms)assert.ok(behind.length>=2,'there is no room behind a shutter in '+plot)
  for(const c of behind){
    const name=plot+' '+c.slice(0,2).map(v=>v.toFixed(1))
    free(world(plot,c,{minute:night}).run(1),name+' after a reload')
    const w=world(plot,c,{minute:day}).run(2);free(w,name+' while it is open')
    w.go(c).clock({minute:night,dark:1}).run(6);w.go(c).run(.1);free(w,name+' after a skip of time')
    w.g.settings.quality='Performance';w.go(c).run(3);w.go(c);free(w,name+' after a change of quality')
  }
})
test('the rice house shuts with somebody in it, and nobody sits down through its shutter',()=>{
  const inside=(x,z)=>inHouse(lane.houses.rice,x,z)
  for(const spot of [[-1,-2.2],[1.5,-.8],[-4,-.9]]){
    const w=world('gulshan-lane',inside(...spot),{minute:926}).run(1);w.run(40,null,{still:false})
    assert.equal(w.place.state.rice,false);free(w,'closing time at '+spot)
  }
  for(const minute of [660,1290]){
    const w=world('gulshan-lane',[2,8],{minute}).run(3)
    for(const c of w.flood().cells)if(w.go(c,c[2]).part.prompt()?.[1]==='Sit down at the table')assert.fail('a seat behind the shutter from '+c)
  }
  // Somebody sits at the table when they close: up, and out.
  const w=world('gulshan-lane',inside(-.4,.4),{minute:920}).run(1);assert.ok(w.find(/^Sit down at the table$/));w.press();assert.ok(w.g.seat)
  w.run(60,null,{still:false});assert.equal(w.g.seat,null,'still on a stool of a closed shop');free(w,'after the meal')
})
test('the shop with the step in Shankhari Bazar lets go of whoever is in it',()=>{
  const w=world('shankhari',[-6.6,10.2],{minute:1230}).run(2);w.run(330,null,{still:false});free(w,'after closing time')
  // Shut, and somebody stands behind it without the shop knowing.
  const shop=w.place.shops.find(s=>s.h.step);shop.k=0;shop.to=0;free(w,'behind a shutter that is down')
  // From the street it stays shut.
  w.go([-8.45,12.4]).run(8);assert.equal(shop.k,0);assert.ok(w.flood().far>11);assert.ok(!w.flood().cells.some(([a,b])=>hypot(a+8.45,b-9.4)<.7),'one can walk in through the shutter')
})

// ---- 2. food that was packed before sunset ------------------------------------------
for(const [plot,re] of [['gulshan-lane',/haleem/],['banani-11',/at the caf/]])test('what is packed for iftar is eaten at iftar, once: '+plot,()=>{
  const buy=()=>{
    const w=world(plot,null,{minute:1000,ramadan:true}).run(10);assert.ok(w.find(re),'nobody sells there');w.press();const row=w.g.page.rows[0];w.g.page.act(row.id)
    w.g.saveWallet=()=>{w.saved=JSON.stringify({cash:w.g.cash,living:w.g.ledger.living})}
    w.run(150,()=>w.g.cash===900);assert.ok(w.g.cash<900,'nothing was sold');return w
  }
  // Waited for sunset beside the stall.
  let w=buy();const cash=w.g.cash,here=w.at();assert.equal(w.g.health,20);assert.match(w.part.help||'',/packed for iftar/)
  // Closing the game as soon as the price is deducted keeps the meal.
  const saved=JSON.parse(w.saved),back={time:0,health:20,clock:{...w.g.clock},ledger:{living:readLiving(saved.living)}}
  assert.equal(saved.cash,cash);assert.equal(unpack(back),false)
  back.clock.minute=1040;assert.ok(unpack(back),'a meal paid for at the stall survives a reload');assert.equal(unpack(back),false)
  w.press();w.run(20);assert.equal(w.g.health,20,'eaten before sunset');w.part.input('KeyE');w.go(here)
  w.clock({minute:1034.5}).run(3,null,{still:false});w.go(here).run(.1);assert.ok(w.part.prompt(),'nothing to do with the food in the hand')
  w.press();w.run(30,null,{still:false});const {health}=w.g;assert.ok(health>20,'it was never eaten')
  assert.equal(health,back.health,'one meal, whether eaten here or after a reload')
  back.ledger.living=readLiving(JSON.parse(w.saved).living);assert.equal(unpack(back),false,'no second helping from a save')
  w.part.input('KeyE');w.run(60,null,{still:false});assert.equal(w.g.health,health,'eaten twice');assert.equal(w.g.cash,cash)
  w.clock({minute:1125,dark:1}).run(12);assert.ok(w.find(re),'no second order possible')
  // Walked off with it: still nothing before sunset, and then once.
  w=buy();const p=w.g.pos,x=p.x;p.x+=400;w.run(5);assert.equal(w.g.health,20,'eaten on the way while everybody fasts')
  const said=w.alerts.length;w.clock({minute:1040}).run(5);assert.equal(w.g.health,health,'the bag was forgotten');assert.ok(w.alerts.length>said)
  p.x=x;w.run(10);assert.equal(w.g.health,health)
  // The same over a change of quality.
  w=buy();w.g.settings.quality='Performance';w.run(4);assert.equal(w.g.health,20);w.clock({minute:1040}).run(20);w.press();w.run(30);assert.equal(w.g.health,health)
})

test('an iftar bag opens wherever one is, and never by day while others fast',()=>{
  const g={time:0,health:20,ledger:{living:{treats:0}},clock:{ordinal:50,minute:1000,sunset:1085,ramadan:true},said:[],alert(t){g.said.push(t)},saveWallet(){}}
  pack(g,{heal:20,sprint:30});assert.equal(unpack(g),false)
  Object.assign(g.clock,{ordinal:52,minute:620});assert.equal(unpack(g),false,'an old bag, at ten in the morning')
  g.clock.minute=1086;assert.ok(unpack(g));assert.equal(g.health,40);assert.match(g.said[0],/^Sunset/);assert.equal(unpack(g),false,'twice')
  pack(g,{heal:20,sprint:30});Object.assign(g.clock,{ordinal:90,minute:620,ramadan:false});assert.ok(unpack(g));assert.doesNotMatch(g.said[1],/Sunset/)
  // The hub asks, not a place that may be far away.
  const hub=readFileSync('src/living.js','utf8');assert.match(hub,/from '\.\/iftar-bag\.js'/);assert.match(hub,/unpack\(g\)/)
})

// ---- 3. tea on the bench ----------------------------------------------------------------
for(const [plot,at,heal] of [['nikunja-2',corner.tea.rise,15],['tatibazar-lane',lanes['tatibazar-lane'].tea.rise,null]])test('a glass of tea that was paid for does its work once: '+plot,()=>{
  const start=()=>{const w=world(plot,at,{minute:1080}).run(3);assert.match(w.press()?.[1]||'',/^Sit down for tea/);assert.ok(w.g.cash<900);w.run(1);return w}
  const full=(()=>{const w=start();w.run(45);return w})(),good=full.g.health-20;assert.ok(good>0&&(!heal||good===heal))
  full.part.input('KeyE');full.run(5);assert.equal(full.g.health,20+good,'twice');assert.equal(full.g.ledger.living.treats,1)
  for(const how of ['stood up at once','stood up after ten seconds','another quality','drove off']){
    const w=start(),{cash}=w.g;if(how!=='stood up at once')w.run(9)
    const said=w.alerts.length
    if(how.startsWith('stood'))w.part.input(how.endsWith('once')?'KeyE':'KeyW')
    else if(how==='another quality')w.g.settings.quality='Performance'
    else{w.g.seat=null;w.g.pos.x+=400}
    w.run(40);assert.equal(w.g.health,20+good,how);assert.equal(w.g.cash,cash,how);assert.equal(w.g.ledger.living.treats,1,how);assert.ok(w.alerts.length>said,how+': not a word about it')
  }
  // Without money there is only the bench.
  const w=world(plot,at,{minute:1080,cash:3}).run(3);w.press();w.run(40);w.part.input('KeyE');w.run(2);assert.equal(w.g.health,20);assert.equal(w.g.cash,3)
})
test('the tea won at carrom is still on the house after a change of quality',()=>{
  const w=world('nikunja-2',corner.tea.rise,{minute:1140}).run(3),table=w.place.scenes.find(s=>s.shoot)
  // The red one goes in, in the game's own way.
  w.go(corner.carrom.you).run(.1);assert.ok(w.press());for(const d of table.discs)d.gone=d.kind!=='coinRed';const red=table.discs.find(d=>d.kind==='coinRed');Object.assign(red,{x:26,y:26});w.run(.5);w.part.input('KeyE');Object.assign(red,{vx:-300,vy:-300});w.run(6);w.part.input('KeyS')
  w.go(corner.tea.rise).run(.2);assert.match(w.part.prompt()?.[1]||'',/on the house/)
  w.g.settings.quality='Performance';w.run(3);w.go(corner.tea.rise).run(.2);assert.match(w.part.prompt()?.[1]||'',/on the house/,'the gift is gone')
  w.press();w.run(1);w.part.input('KeyE');w.run(2);assert.equal(w.g.cash,900);w.go(corner.tea.rise).run(.2);assert.doesNotMatch(w.part.prompt()?.[1]||'',/on the house/,'a gift for ever')
})

// ---- 4. low stools ------------------------------------------------------------------------
test('low stools are offered while they stand there, and only then',()=>{
  const stools=q=>q.places.filter(p=>p.label==='Sit down on a stool')
  const seen=w=>{let n=0;for(const c of w.flood().cells)if(w.go(c,c[2]).part.prompt()?.[1]==='Sit down on a stool')n++;return n}
  for(const [minute,more] of [[660,{}],[1020,{}],[1260,{rain:true}]])assert.equal(seen(world('gulshan-lane',null,{minute,...more}).run(3)),0,minute+' '+JSON.stringify(more))
  const w=world('gulshan-lane',null,{minute:1260}).run(3);assert.ok(seen(w)>4)
  // The rain packs them away under whoever sits there.
  w.go(spots['gulshan-lane'][1]).run(1);assert.ok(w.find(/^Sit down on a stool$/));w.press();assert.ok(w.g.seat);w.run(5);assert.ok(w.g.seat)
  w.clock({rain:true}).run(60);const night=w.place.scenes.find(s=>s.places&&stools(s).length);assert.equal(w.place.state.food,false);assert.equal(w.g.seat,null,'sits on nothing');assert.ok(stools(night).every(q=>!q.by));free(w,'after the rain')
})

// ---- 5. riding ------------------------------------------------------------------------------
const kinds={bike:[.4,.8,2.1],cycle:[.345,.6,1.8],sedan:[.9,1.8,4.6]}
// Can this vehicle be ridden along here from three metres away?
function rides(w,type,x,z){
  const {g}=w,[r,wide,l]=kinds[type];g.type=type;g.body={type,w:wide,l}
  for(let k=0;k<8;k++){
    const yaw=g.yaw=k*PI/4;let ok=true,n=0
    for(let d=3;d>-.01&&ok;d-=.2){const X=x+sin(yaw)*d,Z=z+cos(yaw)*d;if(d>2.95){g.pos.set(X,0,Z);continue}ok=!!rideSurface(g,X,Z,r);if(ok){g.pos.set(X,0,Z);n++}}
    if(ok)return yaw.toFixed(1)
  }
  return null
}
test('no rider goes through people, whether they stand, sit or walk',()=>{
  const hit=[]
  for(const plot of Object.keys(spots)){
    const w=world(plot).run(12),{place}=w
    for(const p of place.crowd.people){
      if((p.y||0)>.6)continue
      const q=place.site.world([p.x,p.z]);w.g.type='foot';w.g.pos.set(q.x,.1,q.z);w.aim()
      for(const type of ['bike','cycle','sedan'])if(rides(w,type,q.x,q.z))hit.push(plot+' '+type+' '+(p.role||'?'))
    }
  }
  assert.deepEqual(hit,[])
})
test('the car that waits on Road 11 is solid for wheels, and one can always ride away from it',()=>{
  const w=world('banani-11',null,{minute:1200}),{g}=w;let car
  w.run(240,()=>!(car=w.place.scenes.flatMap(s=>s.cars?.list||[]).find(c=>c.shown&&c.hazard&&hypot(c.x,c.z-12)<.2)))
  assert.ok(car,'no car came');const q=w.site.world([car.x,car.z])
  for(const type of ['bike','cycle','sedan'])assert.equal(rides(w,type,q.x,q.z),null,type)
  // It stopped where you are: every way that leads out of it is free.
  g.type='bike';g.body={type:'bike',w:.8,l:2.1};g.pos.set(q.x,0,q.z);w.aim();g.yaw=w.site.yaw;let out=0
  for(let k=0;k<8;k++){let x=q.x,z=q.z,ok=true;g.pos.set(x,0,z);for(let i=0;i<20&&ok;i++){x-=sin(k*PI/4)*.2;z-=cos(k*PI/4)*.2;ok=!!g.living.solid(x,z,.4)===false;if(ok)g.pos.set(x,0,z)}out+=ok}
  assert.ok(out>=2,'locked in the car')
})
test('ordinary riding is as before, and far away nobody is asked',()=>{
  let same=0
  for(const plot of ['banani-11','gulshan-school','gulshan','rajlaxmi','uttara-park','nikunja-2','shankhari']){
    const w=world(plot).run(4),{g,place}=w,{solid}=g.living,c={x:g.pos.x,z:g.pos.z}
    const people=place.crowd.people.map(p=>place.site.world([p.x,p.z]))
    for(const type of ['bike','sedan']){
      const [r,wide,l]=kinds[type];g.type=type;g.body={type,w:wide,l}
      for(let i=-24;i<=24;i+=1.5)for(let j=-24;j<=24;j+=1.5){
        const x=c.x+i,z=c.z+j,s=city.surface(x,z,.04-r);if(!s)continue
        // Along the road, in the lane somebody would use.
        g.yaw=Math.atan2(-s.edge.dx,-s.edge.dz);g.pos.set(x+sin(g.yaw)*.1,0,z+cos(g.yaw)*.1)
        if(people.some(p=>hypot(p.x-x,p.z-z)<l/2+.9))continue
        g.type='foot';w.aim();let thing=false;for(let a=-3;a<=3&&!thing;a+=.5)for(let b=-1.5;b<=1.5&&!thing;b+=.5){const X=x-sin(g.yaw)*a+cos(g.yaw)*b,Z=z-cos(g.yaw)*a-sin(g.yaw)*b;[place.you[0],place.you[1]]=place.site.local(X,Z);thing=place.scenes.some(q=>q.blocked?.(...place.you,99,99))}
        g.type=type;w.aim();if(thing)continue
        g.living.solid=()=>false;const before=rideSurface(g,x,z,r);g.living.solid=solid;assert.deepEqual(rideSurface(g,x,z,r),before,plot+' '+type+' at '+x.toFixed(1)+','+z.toFixed(1));same++
      }
    }
  }
  assert.ok(same>1500,'only '+same+' spots were compared')
  // Thirty metres off the part does not even look at its place.
  const w=world('banani-11').run(2),{g,part}=w;g.pos.x+=40;g.pos.z+=40;w.run(1);assert.ok(part.place);let asked=0;const real=part.place.solid;part.place.solid=(...a)=>{asked++;return real(...a)};assert.equal(part.solid(g.pos.x,g.pos.z,.4),false);assert.equal(asked,0)
  assert.equal(part.blocked(g.pos.x,g.pos.z),false)
})

// ---- 6. bodies ----------------------------------------------------------------------------------
const stays=p=>(p.y||0)<.7&&!p.path&&!(p.member&&!(p.member.wait>0))
test('who stands, sits, sells or plays is in the way of a walker',()=>{
  const into=[];let all=0
  for(const plot of Object.keys(spots)){
    const w=world(plot).run(12),{place,g}=w,was=new Map(place.crowd.people.map(p=>[p,[p.x,p.z]]));w.run(3)
    for(const p of place.crowd.people.filter(p=>was.has(p)&&stays(p)&&hypot(p.x-was.get(p)[0],p.z-was.get(p)[1])<.05)){
      all++
      for(let i=0;i<16;i++){
        const a=i*PI/8;let ok=true
        for(let r=1.2;r>=-.001&&ok;r-=.1){const q=place.site.world([p.x+sin(a)*r,p.z+cos(a)*r]);if(r>1.15){g.pos.set(q.x,p.y||.1,q.z);w.aim();ok=height(q.x,q.z,.1)!==null&&!w.part.blocked(q.x,q.z)}else ok=w.can(q.x,q.z);if(ok){g.pos.x=q.x;g.pos.z=q.z;w.aim()}}
        if(ok){into.push(plot+' '+(p.role||p.member?.role||'?')+':'+p.rest);break}
      }
    }
  }
  assert.ok(all>120,'only '+all+' people');assert.deepEqual(into,[],into.length+' of '+all)
})
test('after a skip of time nobody stands inside the player',()=>{
  const inside=[]
  for(const plot of Object.keys(spots)){
    const b=world(plot).run(2),spotsOf=thin(b.people.filter(stays).map(p=>b.site.local(...(q=>[q.x,q.z])(b.place.site.world([p.x,p.z])))),1.5).slice(0,8)
    for(const c of spotsOf){
      const w=world(plot,null,{minute:300}).go(c);if(!w.can(w.g.pos.x,w.g.pos.z))continue
      w.run(2);if(!w.place)continue
      w.clock({minute:spots[plot][2],dark:spots[plot][2]>1070?1:0}).run(3);const [u,v]=w.local(),p=w.people.find(p=>(p.y||0)<.6&&stays(p)&&hypot(p.x-u,p.z-v)<.3)
      if(p)inside.push(plot+' '+(p.role||'?')+' at '+c.map(n=>n.toFixed(1)));else free(w,plot+' after a skip at '+c)
    }
  }
  assert.deepEqual(inside,[])
})
test('every seat, stall and offer can still be reached, with everybody in place',()=>{
  const lost=[]
  for(const plot of Object.keys(spots)){
    const w=world(plot).run(20),{g,place}=w,offers=new Set(),got=new Set(),cells=w.flood(.3,32).cells
    for(const c of cells){const p=w.go(c,c[2]).part.prompt();if(p)got.add(p[1])}
    // The same without bodies: whatever is offered there is meant to be used.
    const all=place.crowd.people.slice();place.crowd.people.length=0;w.go(spots[plot][1]);const open=w.flood(.3,32).cells;place.crowd.people.push(...all)
    for(const c of open){const p=w.go(c,c[2]).part.prompt();if(p)offers.add(p[1])}
    for(const o of offers)if(!got.has(o))lost.push(plot+': '+o)
    for(const s of place.scenes)for(const q of s.places||[])if(q.seat&&!q.by&&(!q.free||q.free(place.w))&&!cells.some(([a,b,y])=>{const p=w.site.world([a,b]),[u,v]=place.site.local(p.x,p.z);return hypot(u-q.at[0],v-q.at[1])<1.3&&abs((q.y??0)-y)<.8}))lost.push(plot+': seat at '+q.at)
  }
  assert.deepEqual(lost,[])
})
test('nobody slips in between the handcart and the men who move it, and out of there every way is free',()=>{
  const w=world('chawk-lane',null,{minute:690}).run(4),scene=w.place.scenes.find(s=>s.cart),{body}=scene
  let seen=0
  for(let i=0;i<40;i++){
    w.run(1.5)
    for(const p of [body.puller,body.pusher]){
      const a=p.x-body.x,b=p.z-body.z,d=hypot(a,b),fx=a/d,fz=b/d,at=(l,o)=>[body.x+fx*l-fz*o,body.z+fz*l+fx*o]
      for(const l of [1.25,1.36,1.44])for(const s of [-1,1]){
        seen++
        let o=.7*s,k=0;for(;abs(o)>.02&&k<60;k++){const next=at(l,o-.03*s);if(scene.blocked(...next,...at(l,o)))break;o-=.03*s}
        assert.ok(abs(o)>.2,'one gets '+(.7-abs(o)).toFixed(2)+' m in at '+l)
        // Put there all the same: out on this side, straight or a little askew.
        let far=l;for(o=0;abs(o)<.7;o+=.03*s){
          const askew=[0,.015,-.015].find(t=>!scene.blocked(...at(far+t,o+.03*s),...at(far,o)))
          assert.ok(askew!==undefined,'held at '+l+', '+o.toFixed(2));far+=askew
        }
      }
    }
  }
  assert.ok(seen>400)
})
test('a narrow lane never closes because of the people in it',()=>{
  for(const [plot,k] of [['tatibazar-lane',0],['chawk-lane',0],['shankhari',2]])for(const minute of [690,1100]){
    const w=world(plot,null,{minute}).run(4),{place}=w,{way}=place.flows[k].flow,end=f=>{const p=way.at(way.length*f);return [p.x,p.z]},a=end(.13),b=end(.87);let open=0
    // Only the lane itself counts, not the way round by other streets.
    const lane=(x,z)=>{const [u,v]=w.site.local(x,z),q=way.near(u,v);return q.d<way.half(q.s)+1.6}
    for(let i=0;i<12;i++){
      w.go(a).run(5);w.go(a);const list=place.crowd.people,all=list.slice(),there=()=>w.flood(.2,90,lane).cells.some(([u,v])=>hypot(u-b[0],v-b[1])<1.2)
      if(there()){open++;continue}
      list.length=0;const bare=there();list.push(...all);assert.ok(!bare,plot+' '+minute+' is closed by people in second '+i*5)
    }
    assert.ok(open>4,plot+' '+minute+' was open only '+open+' times')
    // A person and a handcart can close it together for a moment. Whoever only
    // looks at a shop goes on when you press against them.
    let m;w.go(a).run(60,()=>!(m=place.flows[k].flow.list.find(m=>m.role&&m.stop&&m.wait>7&&!m.stop.shut&&abs(m.stop.o)<way.half(m.s))));if(!m)continue
    const {stop}=m,ways=[...Array(8)].map((_,i)=>[m.p.x+.4*sin(i*PI/4),m.p.z+.4*cos(i*PI/4)]).filter(q=>{const p=w.site.world(q);return height(p.x,p.z,.1)!==null})
    assert.ok(ways.length);w.go(ways[0]);const {x,z}=w.g.pos;for(let i=0;i<50;i++){w.g.pos.x=x;w.g.pos.z=z;w.run(.05)}
    assert.ok(m.stop!==stop,plot+': '+m.role+' stays in the way')
  }
})

// ---- 7. people who meet the player -------------------------------------------------------------------
// Whoever sits on a motorcycle is traffic and stops for as long as you stand there.
test('nobody walks through a player who stands still, and nobody is stuck in front of one',()=>{
  const cases=[['nikunja-1',1000,/sharmin|lubna|aunt|uncle/],['gulshan',555,/clerk|nabil|arif/],['gulshan',1060,/./],['gulshan-school',762,/./],['uttara-park',1000,/./],['banani-11',1125,/./],['gulshan-lane',1290,/./],['banani-lake',1010,/./],['chawk-lane',1080,/./],['shankhari',690,/./],['rajlaxmi',1080,/./],['nikunja-2',1080,/./]]
  const through=[],stuck=[];let met=0
  for(const [plot,minute,re] of cases){
    const w=world(plot,null,{minute}).run(8),{place,g}=w,{site}=place;let tries=0
    for(let r=0;r<50&&tries<14;r++){
      const list=place.crowd.people.filter(p=>re.test(p.role||p.member?.role||'')&&(p.y||0)<.5),was=new Map(list.map(p=>[p,[p.x,p.z]]));w.run(.5)
      const p=list.find((p,i)=>i>=r%max(1,list.length)&&hypot(p.x-was.get(p)[0],p.z-was.get(p)[1])>.35);if(!p)continue
      const dx=p.x-was.get(p)[0],dz=p.z-was.get(p)[1],l=hypot(dx,dz),at=[p.x+dx/l*1.9,p.z+dz/l*1.9],q=site.world(at);g.pos.set(q.x,.1,q.z);w.aim()
      if(!w.can(q.x,q.z)||place.crowd.people.some(o=>o!==p&&hypot(o.x-at[0],o.z-at[1])<1.4))continue
      tries++;let least=9,past=false,still=0,longest=0,x=p.x,z=p.z
      w.run(16,()=>{if(!place.crowd.people.includes(p))return false;const [u,v]=site.local(g.pos.x,g.pos.z),d=hypot(p.x-u,p.z-v);least=min(least,d);if((p.x-u)*dx+(p.z-v)*dz>.3)past=true;if(d<1.6&&p.speed<.12&&!p.settled&&!(p.member?.wait>0)&&!/^gb(Ride|Bike)/.test(p.rest))longest=max(longest,still+=.05);else still=0;x=p.x;z=p.z})
      const who=plot+' '+(p.role||p.member?.role)+(p.member?.follows?' (second)':'')
      if(least<.3)through.push(who+' '+least.toFixed(2));if(longest>9)stuck.push(who+' for '+longest.toFixed(0)+' s')
    }
    met+=tries
  }
  assert.ok(met>80,'only '+met+' met');assert.deepEqual(through,[],'of '+met);assert.deepEqual(stuck,[],'of '+met)
})

// ---- 8 and 9. Ramadan and Eid ----------------------------------------------------------------------------
test('pitha is sold after sunset in Ramadan and not on Eid',()=>{
  const [u,v]=corner.pitha,sells=(minute,more)=>/pitha/i.test(world('nikunja-2',[u,v+1.05],{minute,...more}).run(3).part.prompt()?.[1]||'')
  for(const m of [420,540,1022,1030])assert.equal(sells(m,{ramadan:true}),false,'Ramadan '+m)
  for(const m of [1050,1200])assert.equal(sells(m,{ramadan:true}),true,'Ramadan '+m)
  for(const m of [420,540,1050])assert.equal(sells(m,{eid:'fitr'}),false,'Eid '+m)
  for(const m of [420,540,1050])assert.equal(sells(m,{}),true,'any day '+m)
})
test('no lunch boxes and no tea round while everybody fasts, and none on Eid',()=>{
  const roles=(minute,more)=>{const w=world('tatibazar-lane',null,{minute,...more}),seen=new Set();w.run(60,i=>{if(i%20===0&&w.place)for(const p of w.people)seen.add(p.role||p.member?.role)});return seen}
  for(const m of [720,800]){
    const fast=roles(m,{ramadan:true});assert.ok(!fast.has('tiffin')&&!fast.has('teaBoy'),'Ramadan '+m)
    const eid=roles(m,{eid:'fitr'});assert.ok(!eid.has('tiffin'),'Eid '+m)
  }
  const day=roles(720,{});assert.ok(day.has('tiffin')&&day.has('teaBoy'),'an ordinary noon has both')
  assert.ok(roles(1080,{ramadan:true}).has('teaBoy'),'after sunset the tea comes round again')
  // Overnight into the first fasting day: whoever carried it is not there any more.
  const w=world('tatibazar-lane',null,{minute:720}).run(20);w.clock({ordinal:20815,ramadan:true}).run(2);assert.ok(!w.people.some(p=>p.member?.role==='teaBoy'||p.member?.role==='tiffin'))
})

// ---- 10. the café ------------------------------------------------------------------------------------------
test('the café on Road 11 is shut at night and open by day',()=>{
  const {cafe}=eleven,[u,v]=cafe.tables[2],inside=w=>w.flood(.2,24).cells.filter(([a,b])=>hypot(a-u,b-v)<1.2).length
  for(const minute of [200,480]){const w=world('banani-11',null,{minute}).run(3);assert.equal(w.place.state.open,false);assert.equal(inside(w),0,'one can walk in at '+minute);for(const c of w.flood().cells)assert.doesNotMatch(w.go(c,c[2]).part.prompt()?.[1]||'',/caf/i)}
  for(const minute of [780,1200]){const w=world('banani-11',null,{minute}).run(3);assert.ok(inside(w)>4,'shut at '+minute);assert.ok(w.find(/^Sit down in the café$/));assert.ok(w.find(/^Order at the café$/))}
  // The terrace belongs to the street all day, as before.
  assert.ok(world('banani-11',null,{minute:480}).run(3).find(/^Sit down over Road 11$/))
})

// ---- 11. the supershop -----------------------------------------------------------------------------------------
test('the door of the supershop is drawn, and one stops in front of the glass',()=>{
  const h=lane.houses.shop,w=world('gulshan-lane',inHouse(h,0,1.5),{minute:840}).run(2);assert.equal(w.place.state.shop,true)
  for(const x of [-1,-.5,0,.5,1]){
    let z=1.5;for(;z>-3;z-=.05){const p=w.site.world(inHouse(h,x,z));if(!w.can(p.x,p.z))break;w.g.pos.x=p.x;w.g.pos.z=p.z;w.aim()}
    assert.ok(z>-.4&&z<.1,'at x '+x+' one stops at '+z.toFixed(2))
  }
  // A look through the doorway from the lane meets glass where the panes are.
  const {node}=compileSite(sites.get('gulshan-lane')),ray=new T.Raycaster();node.position.set(0,0,0);node.rotation.y=0;node.updateMatrixWorld(true)
  for(const x of [-.6,.6]){
    const [a,b]=inHouse(h,x,1),[c,d]=inHouse(h,x,-1);ray.set(new T.Vector3(a,1.2,b),new T.Vector3(c-a,0,d-b).normalize())
    const hits=ray.intersectObject(node,true).map(i=>i.distance);assert.ok(hits.some(i=>abs(i-1.55)<.12),'nothing hangs in the doorway at x '+x+': '+hits.slice(0,4).map(i=>i.toFixed(2)))
  }
})

test('who arrives by map or phone in a district looks at the place, not away from it',()=>{
  for(const id of ['tatibazar-lane','shankhari','chawk-lane','gulshan','gulshan-lane','gulshan-school','banani-11','banani-lake','uttara-park','uttara-sector','rajlaxmi','azampur','nikunja-1','nikunja-2']){
    const s=sites.get(id),e=s.arrival?s.world(s.arrival):s.entry,c=s.world([0,0]),yaw=s.yaw+(s.arrivalYaw??0)
    const k=(-sin(yaw)*(c.x-e.x)-cos(yaw)*(c.z-e.z))/hypot(c.x-e.x,c.z-e.z)
    assert.ok(k>.3,id+' looks '+k.toFixed(2))
  }
})

// ---- what the last review saw ----------------------------------------------------------
test('the cooks of the evening come up the lane one behind another',()=>{
  // Somebody watches the lane, so they walk in and do not simply stand there.
  const roles=['grill','fuchka','pot','luchi','sweet','boot'];let seen=0,close=0,least=9
  for(const quality of ['High','Performance']){
    const w=world('gulshan-lane',null,{minute:1195,quality}).run(6)
    w.run(90,()=>{
      const list=w.people.filter(p=>roles.includes(p.role)&&p.path?.length&&!(p.wait>0));if(list.length>1)seen++
      for(let i=0;i<list.length;i++)for(let k=0;k<i;k++){const d=hypot(list[i].x-list[k].x,list[i].z-list[k].z);least=min(least,d);if(d<.25)close++}
    },{still:false})
  }
  assert.ok(seen>40,'nobody was seen on the way');assert.ok(close<4,close+' frames inside one another, '+least.toFixed(2)+' m')
})
test('the women at the vegetable van go through the gate and not through the wall',()=>{
  const w=world('uttara-park',null,{minute:600}),went=new Set();let inside=0
  w.run(400,()=>{for(const p of w.people)if(['help','help2'].includes(p.role)&&p.path?.length){went.add(p.role);const q=w.place.site.world([p.x,p.z]);if(height(q.x,q.z,(p.y||0)+.05,.06)===null)inside++}},{still:false})
  assert.equal(went.size,2,'they never came');assert.ok(inside<3,inside+' frames in the wall')
})
test('people walk round a bike that was left in a lane, and the lane does not stop',()=>{
  for(const [plot,most] of [['shankhari',.5],['tatibazar-lane',.5],['nikunja-2',3],['nikunja-1',3],['gulshan-lane',.5]]){
    const [free,left]=[false,true].map(bike=>{
      const w=world(plot).run(6),{flow}=w.place.flows.filter(f=>!f.yard).sort((a,b)=>b.flow.list.length-a.flow.list.length)[0],{way}=flow,mid=way.at(way.length/2,0,{}),q=w.place.site.world([mid.x,mid.z])
      if(bike)w.g.traffic.parked=[{pos:new T.Vector3(q.x,0,q.z),yaw:w.place.site.yaw+mid.yaw,w:.8,l:2.1}]
      const side=new Map();let over=0,passed=0
      w.run(150,()=>{for(const m of flow.list)if(m.role){
        const dx=m.p.x-mid.x,dz=m.p.z-mid.z,s=sin(mid.yaw),c=cos(mid.yaw),along=-dx*s-dz*c,now=along>1.4?1:along<-1.4?-1:0
        if(abs(dx*c-dz*s)<.3&&abs(along)<1)over+=.05
        if(now&&side.get(m)===-now)passed++;if(now)side.set(m,now)
      }})
      return {passed,over}
    })
    assert.ok(left.over<=most,plot+': '+left.over.toFixed(1)+' s of somebody inside the bike, '+free.over.toFixed(1)+' without it')
    assert.ok(left.passed>=free.passed*.5,plot+': '+left.passed+' got past, '+free.passed+' without it')
  }
})
