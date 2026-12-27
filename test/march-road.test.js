import test from 'node:test'
import assert from 'node:assert/strict'
import {lab,touches} from './march-lab.js'
import {createMarchRoad} from '../src/march-road.js'
import {jamRadio} from '../src/jam-radio.js'
import {progress,stops,times} from '../src/march-clock.js'
import {size} from '../src/march-crowd.js'
import {stats} from '../src/traffic.js'

// The real map, the real drivers and the real march in fixed steps. These runs
// are long, so most of them use the smaller traffic of the Performance setting.
const {hypot,min,max,abs}=Math,quiet=console.warn
test.before(()=>{console.warn=()=>{}})
test.after(()=>{console.warn=quiet})
const away=(a,b)=>hypot(a.x-b.x,a.z-b.z)
// Three streets that open onto the way, each closed by somebody else.
function closures(city,route){
  const side=[...new Set(route.legs.flatMap(l=>[...l.a.links,...l.b.links]))].filter(e=>!route.edges.has(e)&&e.length>40)
  const shut=[side[0],side[side.length>>1],side.at(-1)]
  city.flooded=e=>e===shut[0];city.constructionBlocked=e=>e===shut[1];city.strikeBlocked=e=>e===shut[2]
  city.shut=shut
}
// Walk along beside them, a few steps behind the banner.
const follow=(r,t=r.t)=>r.at((t<times.sets?stops.start:min(stops.end,progress(t)))-6,8)
const alert=(r,where)=>{
  for(const c of r.vehicles())for(const p of r.march.walkers.list)
    if(p.visible&&p.road&&touches(c,p,.2))assert.fail(`${c.type} touches person ${p.i} at ${r.t.toFixed(1)} ${where||''}`)
}
// Nothing in the street remembers the march any more.
function empty(r){
  assert.equal(r.road.failed,null)
  assert.equal(r.road.size,0)
  assert.deepEqual(r.road.entries,[])
  assert.equal(r.road.people.length,0)
  assert.equal(r.march.near,false)
  assert.equal(r.march.duty.bus,null)
  for(const c of r.vehicles()){
    assert.ok(!c.queued&&!c.held&&!c.pass&&!c.leaves,`${c.type} still minds a march`)
    assert.ok(!c.siren)
  }
}

test('from before the march to ten minutes after it, with a bus, an ambulance, a flood, road works and a hartal',()=>{
  const r=lab({t:-60,close:closures}),{g,march,traffic,road}=r,{shut}=r.city
  const passed=[],queued=[],seen={bus:null,left:0,doors:0,served:0}
  let gone=0,worst=0,through=null,parted=null,moved=0,count=0
  while(r.t<times.gone+600){
    follow(r)
    const before=[...r.vehicles()].map(c=>[c,c.pos.x,c.pos.z,c.type])
    r.step()
    alert(r)
    const s=Math.sin(g.yaw),k=Math.cos(g.yaw)
    for(const [c,x,z,type] of before)if(!c.active){
      // A bus at its last stop is the only one that ends in front of somebody.
      const d=hypot(x-g.pos.x,z-g.pos.z)
      if(d<146&&-((x-g.pos.x)*s+(z-g.pos.z)*k)>.4*d&&!(type==='bus'))assert.fail(`${type} vanished ${d.toFixed(0)} m in front of the player at ${r.t.toFixed(0)}`)
      if(d<60)gone++
    }
    for(const c of r.vehicles()){
      assert.ok(!shut.includes(c.segment?.edge),'somebody drives through a closed street')
      if(!c.queued)worst=max(worst,c.stuck)
    }
    // All of them are there, in time, and on the road.
    if(r.t>times.sets&&r.t<times.ends){
      const {list}=march.walkers
      assert.equal(list.filter(p=>p.visible&&p.road).length,size)
      assert.ok(road.size>0)
      if(!r.city.strikeBlocked)assert.fail('somebody else’s closure was taken away')
      queued.push([r.t,march.queue.count])
    }
    // The bus stays behind them with its doors shut, then goes on to its stop.
    const {bus,ambulance}=march.duty
    if(bus&&!seen.bus){seen.bus=bus;seen.from=r.t}
    if(seen.bus&&bus===seen.bus){
      seen.left=r.t
      if(bus.doors)seen.doors++
      assert.ok(march.metres(bus)<march.route.roadAt(march.stretch.from),'the bus stays behind the people')
    }
    if(seen.bus&&bus!==seen.bus&&!seen.after)seen.after={x:seen.bus.pos.x,z:seen.bus.pos.z,active:seen.bus.active}
    if(ambulance&&!through)through={from:r.t}
    if(through&&!through.to){
      const m=traffic.lake[0]&&march.metres(traffic.lake[0])
      if(m>march.route.roadAt(march.stretch.to)+3){through.to=r.t;passed.push(through)}
    }
    if(through?.to&&!ambulance)through=null
    // The last person left the road: from then on everybody drives again.
    if(r.t>times.ends&&!parted&&!road.size)parted=r.t
    if(parted&&r.t>parted+15)for(const c of traffic.drivers)if(c.active){moved+=c.speed;count++}
  }
  empty(r)
  assert.equal(gone,0,'nobody close by is taken away')
  assert.ok(worst<75,'somebody stood in one spot for '+worst.toFixed(0)+' s')
  assert.ok(parted<times.ends+34,parted)
  assert.ok(moved/count>2,'traffic is back: '+(moved/count).toFixed(1)+' m/s')
  assert.ok(seen.bus&&seen.from<times.sets+20&&seen.left>times.goes+40,'one bus follows them the whole way')
  assert.equal(seen.doors,0)
  assert.ok(seen.after.active,'and it does not vanish afterwards')
  assert.equal(passed.length,2,'the ambulance gets through both times')
  for(const p of passed)assert.ok(p.to-p.from<45,`it took ${(p.to-p.from).toFixed(0)} s`)
  const walking=queued.filter(([t])=>t>times.sets+30&&t<times.goes+40)
  assert.ok(walking.reduce((n,[,q])=>n+q,0)/walking.length>3,'a queue forms')
  assert.ok(max(...queued.map(q=>q[1]))>6)
})

test('full traffic round the ring: some wait behind them, some squeeze past, nobody touches anybody',()=>{
  const r=lab({quality:'High',t:56}),{traffic,march}=r
  let slow=0,overtook=0
  const was=new Map()
  while(r.t<135){
    follow(r);r.step();alert(r)
    const back=march.route.roadAt(march.stretch.from),head=march.route.roadAt(march.stretch.to)
    for(const c of traffic.drivers)if(c.active){
      const m=march.metres(c)
      if(m===null)continue
      if(m<back)was.set(c,m)
      else if(was.has(c)&&m>head+c.l*.5+1){was.delete(c);overtook++}
      // Beside people nobody is faster than a run.
      if(m>back+c.l*.5+2&&m<head-c.l*.5-2&&c.pass)slow=max(slow,c.speed)
    }
  }
  assert.ok(overtook>1,'some squeeze past: '+overtook)
  assert.ok(slow>1.5&&slow<3.3,'at '+slow.toFixed(1)+' m/s')
})

test('the player’s own car across their way: they go round it, and the cars behind wait for the last of them',()=>{
  const r=lab({t:150}),{g,march}=r
  follow(r);for(let i=0;i<40;i++){follow(r);r.step()}
  const p=march.route.at(progress(r.t)+6,2.8)
  g.pos.set(p.x,0,p.z);g.type='sedan';g.speed=0;g.yaw=g.camYaw=p.yaw+Math.PI/2
  g.body={type:'sedan',pos:g.pos,l:4.4,w:1.85,yaw:g.yaw,speed:0,active:true}
  const end=r.t+45
  let held=0
  while(r.t<end){
    r.step();alert(r,'beside the parked car')
    held=max(held,march.walkers.held)
    for(const w of march.walkers.list)assert.ok(!touches(g.body,w,-.02),`${w.i} walks through the player’s car at ${r.t.toFixed(1)}`)
  }
  assert.ok(march.walkers.list.every(w=>w.u>progress(r.t)-30),'all of them came past')
  assert.equal(march.walkers.held,0)
  assert.equal(r.road.failed,null)
})

test('a patrol after the player gives way to them instead of driving through',()=>{
  const r=lab({t:70,quality:'High',seed:1282}),{g,march,traffic}=r
  Object.assign(g,{hits:0,health:100,cash:500,contacts:0,persona:0,arrest:0,pursuit:0,alert(){},outings:{stand(){},recordRide(){}}})
  const beside=()=>r.at(max(3,min(636,progress(r.t)+24)),8)
  for(let i=0;i<60;i++){beside();r.step()}
  let chasing=0,close=99
  for(const end=r.t+45;r.t<end;){
    beside();g.heat=2;r.step()
    for(const c of traffic.cops)if(c.active&&!c.segment)for(const w of march.walkers.list){
      chasing++;close=min(close,away(c.pos,w.position))
      assert.ok(!touches(c,w,.05),`the patrol drives into ${w.i} at ${r.t.toFixed(1)}`)
    }
  }
  assert.ok(chasing>1000&&close<6,'it did come near them, '+close.toFixed(1)+' m')
})

test('the player at the wheel of an ambulance gets through as well: they draw to the kerb, then spread out again',()=>{
  const r=lab({t:190}),{g,march,traffic}=r,{w,l}=stats('ambulance')
  let u=progress(r.t)-26-90
  const drive=v=>{
    u+=v*.05
    const p=march.route.at(u,-1.6)
    g.pos.set(p.x,0,p.z);g.yaw=g.camYaw=g.body.yaw=p.yaw;g.speed=g.body.speed=v
  }
  Object.assign(g,{type:'ambulance',responding:true,body:{type:'ambulance',pos:g.pos,w,l,yaw:0,speed:0}})
  let room=99,drawn=0,least=1,at=null
  while(r.t<222){
    // Behind another car the player has to wait like anybody.
    const p=march.route.at(u,-1.6),s=-Math.sin(p.yaw),k=-Math.cos(p.yaw)
    const free=traffic.drivers.every(c=>{
      if(!c.active)return true
      const x=c.pos.x-p.x,z=c.pos.z-p.z,gap=x*s+z*k-(c.l+l)/2
      return gap<-l||gap>3.5||abs(x*k-z*s)>(c.w+w)/2+.2
    })
    drive(free?6:0);r.step();alert(r,'beside the ambulance')
    const inside=u+l/2>march.stretch.from&&u-l/2<march.stretch.to
    if(inside){at??=r.t;least=min(least,march.squeeze);drawn=max(drawn,march.squeeze)}
    for(const v of march.walkers.list){
      const x=v.position.x-g.pos.x,z=v.position.z-g.pos.z,sx=Math.sin(g.yaw),kz=Math.cos(g.yaw)
      if(abs(x*sx+z*kz)<l/2)room=min(room,abs(x*kz-z*sx)-w/2)
    }
  }
  assert.ok(at,'it did reach them')
  assert.ok(least>.95,'they have already made room when it comes, '+least.toFixed(2))
  assert.ok(room>.9,`${room.toFixed(2)} m beside it`)
  assert.ok(u-l/2>march.stretch.to+5,'it is through')
  assert.equal(march.squeeze,0)
  assert.equal(march.duty.ambulance,null)
})

const moments=[25,150,330,430,505]
test('a jump in time leaves an open road behind, wherever they were',()=>{
  const r=lab({close:closures})
  for(const t of moments){
    r.set(t-10);follow(r)
    for(let i=0;i<200;i++){r.step();if(i>1)alert(r,'before the jump')}
    assert.ok(r.road.size&&r.march.near)
    r.set(1500)
    r.step()
    assert.equal(r.march.walkers.list.filter(p=>p.visible).length,0)
    empty(r)
    let still=0
    for(let i=0;i<40*20;i++){r.step();for(const c of r.vehicles())still=max(still,c.stuck)}
    empty(r)
    assert.ok(still<75)
    // The other way round: suddenly in the middle of it. Nobody stands among
    // them, and those who wait behind them have been there for a while.
    r.set(t);follow(r);r.step();r.step();alert(r,'after the jump')
    assert.equal(r.march.walkers.list.filter(p=>p.visible).length>(t<30?20:size-1),true)
    if(t>times.sets+60&&t<times.goes+20){
      for(let i=0;i<30;i++)r.step()
      assert.ok(r.traffic.drivers.filter(c=>c.active&&r.march.metres(c)!==null&&r.march.metres(c)<r.march.route.roadAt(r.march.stretch.from)).length>=2,'a queue at '+t)
    }
  }
})

test('a loaded game finds everybody where they were, and the queue behind them',()=>{
  for(const t of moments){
    const one=lab({t:t-8});follow(one)
    for(let i=0;i<160;i++)one.step()
    const two=lab({t:one.t-.05});follow(two,one.t);two.step()
    assert.ok(abs(two.t-one.t)<1e-6)
    const mine=one.march.walkers.list,theirs=two.march.walkers.list
    for(let i=0;i<size;i++){
      assert.equal(mine[i].visible,theirs[i].visible)
      if(!mine[i].visible)continue
      // Only whoever is just stepping round something is a pace away from it.
      assert.ok(abs(mine[i].u-theirs[i].u)<1e-6||!mine[i].road)
      assert.ok(away(mine[i].position,theirs[i].position)<1.6)
    }
    alert(two,'after loading')
    assert.deepEqual([one.march.state.phase,one.march.state.distance],[two.march.state.phase,two.march.state.distance])
    two.march.reset();two.traffic.reset()
    empty(two)
  }
})

test('called off anywhere: everybody goes home and the road is free within a minute',()=>{
  for(const t of moments){
    const r=lab({t:t-8});follow(r)
    for(let i=0;i<160;i++)r.step()
    r.g.ledger.living.march.off={day:r.g.clock.ordinal,minute:r.g.clock.minute}
    let free=null
    for(let i=0;i<100*20;i++){
      r.step();alert(r,'while they leave')
      if(!r.road.size)free??=r.t
    }
    assert.ok(free!==null&&free<max(t,28)+45,`at ${t}: free after ${free-t} s`)
    assert.equal(r.march.walkers.list.filter(p=>p.visible).length,0)
    empty(r)
    for(const c of r.vehicles())assert.ok(c.stuck<60)
  }
})

test('while the player is somewhere else only the clock runs, and the queue is there again on return',()=>{
  const r=lab({t:300}),{march,road,g,traffic}=r
  follow(r)
  for(let i=0;i<40*20;i++)r.step()
  const count=march.queue.count,t=r.t
  assert.ok(count>=3,count)
  // Two streets away nobody is drawn, but routing still knows the strip.
  g.pos.set(g.pos.x+900,.13,g.pos.z+300)
  r.step()
  assert.equal(march.near,false)
  assert.equal(march.walkers.list.filter(p=>p.visible).length,0)
  assert.ok(road.size>0&&road.people.length===0)
  for(let i=0;i<12*20;i++)r.step()
  const claims=road.entries.filter(e=>!e.soft)
  assert.ok(claims.length&&claims.every(e=>march.route.edges.has(e.edge)&&e.expires<=g.time+1.6))
  // Back again beside them, all at once.
  follow(r);r.step()
  assert.equal(march.near,true)
  for(let i=0;i<20;i++)r.step()
  const back=march.route.roadAt(march.stretch.from)
  const waiting=traffic.drivers.filter(c=>c.active&&march.metres(c)!==null&&march.metres(c)<back&&march.metres(c)>back-150)
  assert.ok(waiting.length>=min(3,count-3),`${count.toFixed(0)} waited, ${waiting.length} are back after ${(r.t-t).toFixed(0)} s`)
  alert(r)
  // And after two hours nobody waits any more.
  r.set(times.gone+100);r.step();r.step()
  empty(r)
})

test('a street that somebody closes ahead of them is seen at once, one behind them is not',()=>{
  const r=lab({t:120}),{march,city,route}=r
  follow(r);r.step()
  assert.equal(march.closed,null)
  const ahead=route.legs.at(-3).edge,behind=route.legs[0].edge
  city.flooded=e=>e===behind
  for(let i=0;i<30;i++)r.step()
  assert.equal(march.closed,null)
  city.constructionBlocked=e=>e===ahead
  for(let i=0;i<30;i++)r.step()
  assert.equal(march.closed,ahead)
  city.constructionBlocked=null
  for(let i=0;i<30;i++)r.step()
  assert.equal(march.closed,null)
})

test('an error on the march’s side frees the road instead of stopping the city',t=>{
  const r=lab({t:200}),{march,road}=r,say=console.error
  follow(r)
  for(let i=0;i<60;i++)r.step()
  assert.ok(road.size)
  console.error=()=>{};t.after(()=>{console.error=say})
  march.walkers.update=()=>{throw Error('test')}
  for(let i=0;i<400;i++)r.step()
  assert.match(road.failed.message,/test/)
  assert.equal(road.size,0)
  for(const c of r.vehicles())assert.ok(!c.queued)
})

test('the jam song knows this queue: the player’s car waits behind two others',()=>{
  const r=lab({t:times.halts+12}),{g,march,route,traffic}=r
  follow(r)
  // Let the queue stand still behind the halt first.
  for(let i=0;i<25*20;i++)r.step()
  const back=route.roadAt(march.stretch.from)
  const line=traffic.drivers.filter(c=>c.active&&c.queued&&c.speed<.5&&march.metres(c)!==null&&march.metres(c)<back)
    .map(c=>({c,m:march.metres(c),side:route.locate(c.pos.x,c.pos.z,0,route.length,{}).side})).sort((a,b)=>b.m-a.m)
  // Two in the same lane with the usual gap, and the player's car behind them.
  let pair=null
  for(const a of line)for(const b of line)if(!pair&&a.m-b.m>1&&abs(a.side-b.side)<.7&&a.m-b.m-(a.c.l+b.c.l)*.5<3)pair=[a,b]
  assert.ok(pair,'two cars in line: '+line.map(v=>v.c.type+' '+v.m.toFixed(0)+'/'+v.side.toFixed(1)).join(', '))
  const last=pair[1].c,starts=[],ad={readyState:4,preload:'auto',currentTime:0,pause(){},play(){starts.push(g.time);return Promise.resolve()}}
  for(const c of traffic.drivers)if(c.active&&!pair.some(p=>p.c===c)&&away(c.pos,last.pos)<11&&march.metres(c)<march.metres(last))traffic.discard(c)
  const gap=last.l*.5+4.5*.5+1.4
  g.type='sedan';g.speed=0
  g.pos.set(last.pos.x+Math.sin(last.yaw)*gap,0,last.pos.z+Math.cos(last.yaw)*gap);g.yaw=g.camYaw=last.yaw
  g.body={type:'sedan',pos:g.pos,w:1.84,l:4.5,yaw:g.yaw,speed:0}
  const radio=jamRadio(ad)
  g.keys.add('KeyW');radio.update(g,true);g.keys.clear()
  for(let i=0;i<9*20&&!starts.length;i++){r.step();radio.update(g,true)}
  assert.equal(starts.length,1,'after five seconds in the queue')
})

test('one city can hold the register without a march, and a march needs its streets',()=>{
  const r=lab({t:100,march:false})
  follow(r)
  for(let i=0;i<100;i++)r.step()
  assert.equal(r.road.size,0)
  const own=createMarchRoad(r.g,r.route)
  r.step();r.step()
  assert.ok(own.near&&r.road.size)
})
