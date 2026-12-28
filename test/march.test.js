import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {readCity} from '../src/city.js'
import {makeCalendar} from '../src/dhaka-calendar.js'
import {sitesFor} from '../src/landmarks.js'
import {carriageways,circles} from '../src/dhaka-junctions.js'
import {createRoute,strip} from '../src/march-route.js'
import {calledOff,cycle,days,hartalOn,length,marchOn,nextMarch,opens,progress,stops,times} from '../src/march-clock.js'
import {createCrowd,guest,holdsUp,size,slots,stepsOut} from '../src/march-crowd.js'
import {createWalkers} from '../src/march-walkers.js'

const city=readCity(JSON.parse(readFileSync(new URL('../public/dhaka/streets.json',import.meta.url),'utf8')))
const route=createRoute(city),{hypot,abs,min,max}=Math
const day=(minute,more={})=>({ordinal:20801,minute,...more}),living={base:20800,march:{day:0,walked:0,joined:0}}
const away=(a,b)=>hypot(a.x-b.x,a.z-b.z)

test('the way runs with the traffic from TSC round Raju past Charukala to the slip lane at Shahbag',()=>{
  const {legs}=route
  assert.ok(legs.length>12)
  for(let i=1;i<legs.length;i++)assert.equal(legs[i].a,legs[i-1].b,'no gap in the way')
  assert.ok(route.road>560&&route.road<720,route.road)
  assert.ok(legs.every(l=>l.edge.width>=11))
  const avenue=carriageways(city),circle=circles(city)
  for(const l of legs){
    const flow=avenue(l.edge)||circle(l.edge)
    assert.ok(!flow||flow===l.way,'against the traffic on '+l.edge.id)
  }
  const sites=new Map(sitesFor(city).map(s=>[s.id,s]))
  assert.ok(away(route.at(stops.start),sites.get('tsc').world([0,33]))<25,'starts in front of the gate')
  assert.ok(away(route.at(stops.address),sites.get('charukala').world([0,sites.get('charukala').d*.5]))<24,'stops at the gate of Charukala')
  assert.ok(stops.end<route.length)
})

test('everything between both edges of the strip is road, clear of kerbs and metro piers',()=>{
  const piers=route.piers(),p={}
  for(let u=stops.start-15;u<=stops.end+3;u+=.5)for(let side=strip.lo;side<=strip.hi;side+=.35){
    // Where the rounded line cuts a corner, `kerb` says how far the road goes.
    route.at(u,side,p)
    if(side>p.kerb-.1)route.at(u,p.kerb-.1,p)
    assert.ok(p.kerb>6.1&&city.surface(p.x,p.z,-.05),`off the road at ${u}, ${side}`)
    for(const q of piers)assert.ok(away(p,q)>2.6,`a pier at ${u}, ${side}`)
  }
})

test('places on the way can be found again, and streets under it are named once',()=>{
  const p={},q={}
  for(let u=1;u<route.length;u+=7.3)for(const side of [2,4.1,6]){
    route.at(u,side,p);route.locate(p.x,p.z,0,route.length,q)
    assert.ok(abs(q.u-u)<1.1&&abs(q.side-side)<.45,`${u} ${side} -> ${q.u} ${q.side}`)
  }
  let sum=0
  const seen=new Set()
  route.streets(20,420,2,6,(edge,lo,hi,from,to,way)=>{
    assert.ok(!seen.has(edge)&&to>from&&hi>lo&&(way>0?lo===2:hi===-2));seen.add(edge);sum+=to-from
  })
  assert.ok(abs(sum-(route.roadAt(420)-route.roadAt(20)))<1)
})

test('one second is half a minute, and the phases follow each other through the afternoon',()=>{
  const at=(h,m)=>marchOn(day(h*60+m),living)
  assert.equal(at(14,59).phase,'none')
  assert.equal(at(15,0).phase,'gathering')
  assert.equal(at(15,29).phase,'gathering')
  assert.equal(at(15,31).phase,'walking')
  assert.equal(at(19,10).phase,'walking')
  assert.equal(at(19,20).phase,'dispersing')
  assert.equal(at(20,0).phase,'none')
  assert.equal(at(15,30).t,60)
  const seen=[],spots=new Map()
  let last=-1,from
  for(let m=890;m<1200;m+=.25){
    const s=marchOn(day(m),living)
    if(s.phase!==from)seen.push(from=s.phase)
    if(s.phase!=='none'){
      assert.ok(s.distance>=last-1e-9,'never backwards');last=s.distance
      assert.ok(abs(s.distance+s.left-stops.end)<1e-9)
      assert.ok(s.until>=0&&s.since>=0)
      spots.set(m,s.distance)
    }
    assert.equal(s.start,900);assert.equal(s.end,900+length)
  }
  assert.deepEqual(seen,['none','gathering','walking','address','walking','dispersing','none'])
  // Half way, give or take a few minutes on foot.
  const half=(stops.address-stops.start)/(stops.end-stops.start)
  assert.ok(half>.45&&half<.75,half)
  // Any order, any number of times: the same minute is the same place.
  for(const m of [1000.25,930.5,1100,905,1054.75])assert.equal(marchOn(day(m),living).distance,spots.get(m))
  assert.equal(progress(times.halts+9),stops.address)
})

test('it takes place on two days of eight and gives way to what else fills the streets',()=>{
  const on=[]
  for(let k=0;k<cycle*2;k++)if(marchOn({ordinal:20800+k,minute:1000},living).phase!=='none')on.push(k)
  assert.deepEqual(on,[...days,...days.map(d=>d+cycle)])
  for(const [key,why] of [['boishakh','boishakh'],['eid','eid'],['adha','eid'],['hartal','hartal']]){
    const s=marchOn(day(1000,{[key]:true}),living)
    assert.deepEqual([s.phase,s.today,s.why,s.distance],['none',false,why,0])
  }
  // The first of February, when the book fair opens in the same streets.
  const fair=Date.UTC(2027,1,1)/86400000
  assert.equal(calledOff({ordinal:fair}),'fair')
  assert.equal(calledOff({ordinal:fair+1}),null)
  // No march on a national day, and only the first of two while exams are on.
  for(const [m,d] of [[1,21],[2,26],[11,16]])assert.equal(calledOff({ordinal:Date.UTC(2027,m,d)/86400000,ramadan:true},1),'holiday')
  const exams=Date.UTC(2027,5,1)/86400000
  assert.deepEqual(days.map(d=>calledOff({ordinal:exams},d)),[null,'exams'])
  assert.equal(calledOff({ordinal:Date.UTC(2027,5,16)/86400000},days[1]),null)
  assert.equal(marchOn(day(1000),undefined).phase,marchOn(day(1000),{}).phase,'a save without campus life')
})

test('the hartal of the calendar is known all day, also after three when its signs are gone',()=>{
  const calendar=makeCalendar(Date.UTC(2026,3,8)),g={time:0,settings:{weather:'Dynamic',festival:'Calendar'}}
  let hartals=0
  for(let k=0;k<1500;k++){
    g.time=k*2880
    const morning=calendar.update(g,0)
    g.time+=((9*60-morning.minute+1440)%1440)*2
    const clock=calendar.update(g,0)
    assert.equal(hartalOn(clock.ordinal,clock),clock.hartal,clock.label)
    if(!clock.hartal)continue
    hartals++
    g.time+=8*60*2
    const later=calendar.update(g,0)
    assert.equal(later.hartal,false)
    assert.equal(calledOff(later),'hartal')
  }
  assert.ok(hartals>60&&hartals<160,hartals)
})

test('in Ramadan everybody is home before iftar',()=>{
  const clock=day(760,{ramadan:true}),s=marchOn(clock,living)
  assert.equal(s.start,opens(clock))
  assert.ok(s.end<1065&&s.phase==='gathering')
  assert.equal(marchOn(day(1060,{ramadan:true}),living).phase,'none')
})

test('a march that is broken up stays where it was and is over soon',()=>{
  for(const minute of [907,940,1010,1060,1130]){
    const cut={...living,march:{off:{day:20801,minute}}},before=marchOn(day(minute-.1),cut),after=marchOn(day(minute+2),cut)
    assert.equal(before.phase,marchOn(day(minute-.1),living).phase)
    assert.equal(after.phase,'dispersing')
    assert.ok(after.distance>=before.distance&&after.distance-before.distance<.5)
    assert.equal(marchOn(day(minute+31),cut).phase,'none')
    assert.equal(marchOn({...day(minute+31),ordinal:20805},cut).phase==='none',minute+31>=1186,'the next one is not touched')
  }
  assert.equal(marchOn(day(1000),{...living,march:{off:{day:20801,minute:600}}}).today,false)
})

test('the board knows the next one, and what fell out on the way',()=>{
  const calendar=makeCalendar(Date.UTC(2026,3,8)),g={time:0,settings:{weather:'Dynamic',festival:'Calendar'}}
  let skipped=0
  for(let k=0;k<400;k++){
    g.time=k*2880
    const clock=calendar.update(g,0),anchor={base:clock.ordinal-k%cycle-cycle},next=nextMarch(clock,anchor)
    assert.ok(next.in>=0&&next.in<40)
    skipped+=next.skipped.length
    g.time+=(next.in*1440+next.sets-clock.minute+1)*2
    const then=calendar.update(g,0)
    assert.equal(then.ordinal,next.ordinal)
    assert.equal(then.label,next.label)
    assert.equal(marchOn(then,anchor).phase,'walking',then.label)
    for(const {ordinal,why} of next.skipped)assert.ok(ordinal>=clock.ordinal&&ordinal<next.ordinal&&why)
  }
  assert.ok(skipped>20)
})

// ---- The people ------------------------------------------------------------
const crowd=createCrowd(route)
const all=()=>Array.from({length:size},()=>({}))
test('thirty-six people, two in front with a place for a banner between them',()=>{
  assert.equal(size,36)
  assert.equal(slots.length,36)
  const [a,b,leader]=slots
  assert.ok(a.role==='banner'&&b.role==='banner'&&a.lag===b.lag&&b.side-a.side>2.8&&b.side-a.side<3.4)
  assert.ok(leader.role==='leader'&&leader.lag<-1.4)
  assert.deepEqual(slots.filter(s=>s.role==='marshal').map(s=>s.i),[34,35])
  const rows=new Map()
  for(const s of slots)if(s.row>=0)rows.set(s.row,(rows.get(s.row)||0)+1)
  const wide=[...rows.values()],mean=wide.slice(0,-1).reduce((a,b)=>a+b)/(wide.length-1)
  assert.ok(mean>3.4&&mean<4.4,'about four abreast, '+mean)
  for(const s of slots)assert.ok(hypot(s.lag-guest.lag,s.side-guest.side)>.85,'the visitor has a place of their own')
})

test('the whole way on foot: on the road, clear of piers and kerbs, nobody on somebody’s toes',()=>{
  const now=all(),before=all(),piers=route.piers()
  let near=9,fast=0,slide=0
  for(let t=times.sets-1;t<times.ends+2;t+=.25){
    for(let i=0;i<size;i++){
      const p=now[i]
      crowd.place(i,t,p)
      assert.ok(p.here&&p.road,`${i} is missing at ${t}`)
      assert.ok(city.surface(p.x,p.z,-.18),`${i} off the road at ${t}`)
      assert.ok(p.side>1.9&&p.side<p.kerb-.15)
      for(const q of piers)if(abs(q.u-p.u)<8)assert.ok(away(p,q)>2.4)
      for(let j=0;j<i;j++)near=min(near,away(p,now[j]))
      const o=before[i]
      if(o.here){
        const moved=away(p,o)
        fast=max(fast,moved/.25);slide=max(slide,abs(moved-(p.step-o.step))/.25)
        assert.ok(p.step>=o.step-1e-6)
      }
      Object.assign(o,p)
    }
  }
  assert.ok(near>.6,near)
  assert.ok(fast<1.95,fast)
  assert.ok(slide<.08,'feet and ground differ by '+slide+' m/s')
})

test('they come from TSC along the paving, meet, and step out behind two marshals',()=>{
  const now=all(),before=all()
  let onRoad=0,first=null
  for(let t=-50;t<times.sets;t+=.25){
    for(let i=0;i<size;i++){
      const p=now[i],o=before[i]
      crowd.place(i,t,p)
      if(!p.here){assert.ok(t<30&&!o.here,'nobody leaves again');continue}
      if(p.road){onRoad++;first??=i}
      if(t<(i<34?stepsOut:holdsUp))assert.ok(!p.road&&!city.surface(p.x,p.z,-.1),`${i} walks on the road at ${t}`)
      if(o.here)assert.ok(away(p,o)<2.2*.25,`${i} runs at ${t}`)
      Object.assign(o,p)
    }
  }
  assert.ok(first>=34,'the marshals go first')
  assert.ok(onRoad>36*20)
  assert.ok(now.every(p=>p.here&&p.road&&p.speed<.01),'all in line before the clock sets them off')
  assert.ok(crowd.first<-10&&crowd.ready<times.sets-4)
  // Those who cross each other's way brush past at most.
  const people=createWalkers(route)
  let near=9
  for(let t=-50;t<times.sets;t+=1/30){
    people.update(t,t===-50?0:1/30,{})
    people.list.forEach((p,i)=>{for(let j=0;j<i;j++)if(p.visible&&people.list[j].visible)near=min(near,away(p.position,people.list[j].position))})
  }
  assert.ok(near>.33,near)
})

test('afterwards they are off the road within forty seconds and gone within two minutes',()=>{
  const p={}
  for(const stopped of [Infinity,5,33,58,120,245,335,420]){
    // Whoever is still on the way to the others arrives first.
    const last=max(28,min(stopped,times.ends)),over=crowd.over(stopped)
    assert.ok(over.road<last+40&&over.gone<last+110,`${stopped}: ${JSON.stringify(over)}`)
    for(let i=0;i<size;i++){
      crowd.place(i,over.road+1,p,stopped);assert.ok(!p.here||!p.road,`${i} still stands on the road`)
      crowd.place(i,over.gone+.1,p,stopped);assert.equal(p.here,false)
    }
  }
})

test('any minute can be asked for in any order, by any number of games at once',()=>{
  const other=createCrowd(route),a={},b={}
  const minutes=[430.5,12.25,58,-20,300,37.5,540,99.9,365]
  for(const t of minutes)for(let i=0;i<size;i++)crowd.place(i,t,a)
  for(const t of [...minutes].sort((a,b)=>a-b))for(let i=0;i<size;i+=5){
    crowd.place(i,t,a);other.place(i,t,b)
    assert.deepEqual([a.here,a.x,a.z,a.yaw,a.step],[b.here,b.x,b.z,b.yaw,b.step])
  }
})

test('they walk round a car that stands in the strip, and round the player, and close up again',()=>{
  const people=createWalkers(route),o=route.at(200,4.6),car={pos:{x:o.x,z:o.z},yaw:o.yaw,l:4.5,w:1.8,speed:0,active:true}
  const me={u:240,side:4},spot=route.at(me.u,me.side),{sin,cos}=Math
  let near=9,out=0,seen=0
  const start=times.sets+(200-stops.start)/1.55-22
  for(let t=start;t<start+62;t+=1/30){
    people.update(t,t===start?0:1/30,{vehicles:[[car]],foot:me})
    for(const p of people.list){
      assert.ok(p.visible)
      const x=p.position.x-car.pos.x,z=p.position.z-car.pos.z,along=abs(x*sin(car.yaw)+z*cos(car.yaw)),side=abs(x*cos(car.yaw)-z*sin(car.yaw))
      if(along<car.l*.5+.1&&side<car.w*.5+.1)assert.fail(`${p.i} walks through the car at ${t}`)
      if(!city.surface(p.position.x,p.position.z,-.1))out++
      const d=away(p.position,spot)
      near=min(near,d);if(d<2)seen++
    }
  }
  assert.equal(out,0,'nobody is pushed off the road')
  assert.ok(near>.42,near)
  assert.ok(seen>100,'they really passed')
  for(const p of people.list)assert.ok(abs(p.dev)<.05&&hypot(p.ox,p.oz)<.05,'back in line')
})

test('a car that stops right in front of their feet: they wait, go round it, and are in place again soon',()=>{
  const {sin,cos,PI}=Math,start=times.sets+100,spare={}
  for(const [l,w,turned,side,gap] of [[4.4,1.85,0,2.4,.4],[4.4,1.85,90,2.4,1],[4.4,1.85,45,3.2,.4],[4.4,1.85,90,4,8],[9.6,2.5,0,3.2,1],[9.6,2.5,90,4,2],[9.6,2.5,90,3.2,1],[9.6,2.5,90,1.5,14]]){
    const people=createWalkers(route),what=`${l} m car turned ${turned} at ${side}, ${gap} m ahead`
    let t=start
    people.update(t,0,{})
    for(let i=0;i<30;i++)people.update(t+=1/30,1/30,{})
    const lead=people.list[2],u=lead.u+gap+(l*cos(turned*PI/180)+w*sin(turned*PI/180))/2,o=route.at(u,side)
    const car={pos:{x:o.x,z:o.z},yaw:o.yaw+turned*PI/180,l,w,speed:0,active:true},s=sin(car.yaw),k=cos(car.yaw)
    let near=9,held=0,fast=0,apart=0
    const was=people.list.map(p=>({...p.position}))
    for(let i=0;i<30*(l>5?75:60);i++){
      people.update(t+=1/30,1/30,{vehicles:[[car]]})
      held=max(held,people.held);apart=max(apart,away(people.list[0].position,people.list[1].position))
      people.list.forEach((p,n)=>{
        const x=p.position.x-car.pos.x,z=p.position.z-car.pos.z
        assert.ok(abs(x*s+z*k)>l/2-.02||abs(x*k-z*s)>w/2-.02,`${p.i} walks through the ${what}`)
        assert.ok(city.surface(p.position.x,p.position.z,-.1),`${p.i} leaves the road beside the ${what}`)
        for(let j=0;j<n;j++)near=min(near,away(p.position,people.list[j].position))
        fast=max(fast,away(p.position,was[n])*30);was[n].x=p.position.x;was[n].z=p.position.z
      })
    }
    assert.ok(near>.25,`${near.toFixed(2)} m between two beside the ${what}`)
    // The banner stays between its two carriers, and the march behind it.
    assert.ok(apart<3.4,`carriers ${apart.toFixed(2)} m apart beside the ${what}`)
    assert.ok(fast<3.6,fast)
    if(gap<2)assert.ok(held>1,'somebody had to wait for the '+what)
    assert.equal(people.held,0)
    for(const p of people.list){
      crowd.place(p.i,t,spare)
      assert.ok(p.late<.05&&abs(p.u-spare.u)<.05&&abs(p.dev)<.05&&hypot(p.ox,p.oz)<.05,`${p.i} is ${p.late.toFixed(2)} m late after the ${what}`)
    }
  }
})

test('a jump in time, a loaded game or a cancelled march finds everybody in place at once',()=>{
  const people=createWalkers(route),fresh=createWalkers(route)
  for(const t of [8,45,140,333,505]){
    people.update(t-200,0,{});people.update(t-199.97,1/30,{})
    people.clear()
    people.update(t,0,{});fresh.clear();fresh.update(t,0,{})
    people.list.forEach((p,i)=>assert.deepEqual([p.visible,p.position,p.yaw],[fresh.list[i].visible,fresh.list[i].position,fresh.list[i].yaw]))
    // Called off right now: nobody jumps, and before long nobody is left.
    const was=people.list.map(p=>({...p.position,here:p.visible}))
    people.update(t+1/30,1/30,{stopped:t})
    people.list.forEach((p,i)=>{if(was[i].here&&p.visible)assert.ok(away(p.position,was[i])<.09)})
    for(let s=t;s<t+110;s+=.1)people.update(s,.1,{stopped:t})
    assert.ok(people.list.every(p=>!p.visible),'at '+t)
    assert.equal(people.extent(),null)
  }
})
