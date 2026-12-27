import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {readCity} from '../src/city.js'
import {sitesFor} from '../src/landmarks.js'
import {sites as north} from '../src/landmark-north.js'
import {areaLabels,areaName} from '../src/nikunja-names.js'
import {bridge,bridgeGround,bridgeHeight,bridgeLevel,bridgeSolid,island} from '../src/uttara-bridge.js'
import {corner,dayOf,high,kitchen,lakeside,sector,statusOf,weekday} from '../src/uttara-hours.js'
import {singles,talks} from '../src/uttara-lines.js'
import {plots} from '../src/uttara-plan.js'
import {burns,habits} from '../src/uttara-windows.js'

const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json')))
const sites=new Map(sitesFor(city).map(s=>[s.id,s]))
const {abs,hypot,ceil}=Math
// Sunday 27 December 2026 is day 20814 of the calendar.
const sunday=20814,clock=(minute,rest={})=>({minute,ordinal:sunday,season:'Winter',sunset:1035,rain:false,wet:0,ramadan:false,dark:minute<380||minute>1050?1:0,blackout:false,friday:false,eid:null,...rest})
const day=n=>({ordinal:sunday+n,friday:n===5})
const at=(h,m=0)=>h*60+m

test('the five plots keep off every carriageway and off every other site',()=>{
  let seen=0
  for(const def of north){
    const s=sites.get(def.id);assert.ok(s,def.id)
    for(const edge of city.segments){
      const {start,end}=edge
      if(hypot((start.x+end.x)/2-s.x,(start.z+end.z)/2-s.z)>edge.length/2+80)continue
      const [a,b]=[s.local(start.x,start.z),s.local(end.x,end.z)],half=edge.width/2,n=ceil(edge.length);seen++
      for(let i=0;i<=n;i++){
        const u=a[0]+(b[0]-a[0])*i/n,v=a[1]+(b[1]-a[1])*i/n
        assert.ok(abs(u)>def.w/2+half||abs(v)>def.d/2+half,def.id+' lies on '+(edge.name||'a road')+' at '+u.toFixed(1)+', '+v.toFixed(1))
      }
    }
    for(const o of sites.values()){
      if(o.id===def.id||hypot(o.x-s.x,o.z-s.z)>120)continue
      const [u,v]=s.local(o.target.x,o.target.z);assert.ok(abs(u)>def.w/2-.5||abs(v)>def.d/2-.5,o.id+' is entered through '+def.id)
    }
  }
  assert.ok(seen>=20,'only '+seen+' roads near the plots')
  // The numbers of the plan are the ones of the sites.
  for(const [name,id] of Object.entries({park:'uttara-park',houses:'uttara-sector',market:'rajlaxmi',kitchen:'azampur',lake:'nikunja-1',corner:'nikunja-2'})){
    const s=sites.get(id),p=plots[name];assert.ok(hypot(s.x-p.x,s.z-p.z)<.02&&abs(s.yaw-p.yaw)<.001,id)
  }
})

test('shops rest on Wednesday and half of Thursday, the kitchen market has two halves',()=>{
  assert.deepEqual([0,1,3,5].map(n=>weekday({ordinal:sunday+n})),[0,1,3,5])
  const open=(h,rest)=>high(clock(at(h),rest)).open
  assert.equal(open(12),true);assert.equal(open(9),false);assert.equal(open(20),true);assert.equal(open(21.5),false)
  assert.equal(open(12,day(3)),false);assert.equal(open(19,day(3)),false)
  assert.equal(open(12,day(4)),false);assert.equal(open(15,day(4)),true)
  assert.equal(high(clock(at(19),day(3))).vans,true)
  // The street is fullest between six and nine.
  for(const h of [8,11,14,16,22,23.5])assert.ok(high(clock(at(h))).shoppers<high(clock(at(19))).shoppers,'at '+h)
  assert.ok(high(clock(at(19),{rain:true})).shoppers<high(clock(at(19))).shoppers)
  const market=(h,rest)=>kitchen(clock(at(h),rest)).open
  assert.deepEqual([7,8,12,13.5,17,21].map(h=>market(h)),[false,true,true,false,true,false])
  assert.equal(market(12.5),false);assert.equal(market(12.5,day(5)),true)
})

test('Sector 7 follows the day: club, school, van, cricket, silence',()=>{
  const s=(h,rest)=>sector(clock(at(h),rest))
  assert.equal(s(6.6).club,true);assert.equal(s(7.2).club,false)
  assert.equal(s(7.5).schoolOut,true);assert.equal(s(7.5,day(5)).schoolOut,false);assert.equal(s(7.5,day(6)).schoolOut,false)
  assert.equal(s(9).van,true);assert.equal(s(16.5).cricket,true);assert.equal(s(9).cricket,false);assert.equal(s(9,day(5)).cricket,true)
  assert.equal(s(19).badminton,true);assert.equal(s(19,{season:'Spring'}).badminton,false)
  assert.equal(s(16.5,{rain:true}).cricket,false);assert.equal(s(16.5,{rain:true}).shelter,true)
  const night=s(23.5);assert.equal(night.quiet,true);assert.equal(night.walkers+night.passers,0)
  assert.equal(s(6.6,{ramadan:true}).club,false);assert.ok(s(6.8,{ramadan:true}).walkers<s(6.8).walkers)
  assert.equal(dayOf(clock(at(7))).cold,true);assert.equal(dayOf(clock(at(12))).cold,false);assert.equal(dayOf(clock(at(7),{season:'Summer'})).cold,false)
})

test('Nikunja 1 walks at both ends of the day and Nikunja 2 stays up late',()=>{
  const lake=h=>lakeside(clock(at(h))),road=(h,rest)=>corner(clock(at(h),rest))
  assert.ok(lake(7.2).walkers>.8&&lake(18).walkers>.8&&lake(13).walkers<.2&&lake(23).walkers===0)
  assert.equal(lakeside(clock(at(18),{rain:true})).anglers,false)
  assert.equal(road(20.5).carrom,true);assert.equal(road(10).carrom,false);assert.equal(road(11,day(6)).carrom,true);assert.equal(road(20.5,{rain:true}).carrom,false)
  assert.equal(road(20.5).laundry,true);assert.equal(road(20.5,day(3)).laundry,false);assert.equal(road(20.5,day(3)).tea,true)
  assert.equal(road(18.5).pitha,true);assert.equal(road(18.5,{season:'Summer'}).pitha,false)
  assert.equal(road(12,{ramadan:true,sunset:1085}).tea,false);assert.equal(road(19,{ramadan:true,sunset:1085}).tea,true)
  assert.ok(road(20.5).walkers>lake(20.5).walkers)
})

test('every place has a short status at every quarter of an hour of every kind of day',()=>{
  for(const rest of [{},day(3),day(4),day(5),{ramadan:true,season:'Spring',sunset:1085},{rain:true,wet:1,season:'Monsoon',sunset:1125},{eid:1,season:'Summer'}])
    for(let m=0;m<1440;m+=15)for(const id of ['uttara-7','rajlaxmi','azampur','nikunja-1','nikunja-2']){
      const {tag,info}=statusOf(id,clock(m,rest));assert.ok(tag&&info&&info.length<62,id+' at '+m+': '+info)
      assert.doesNotMatch(tag+info,/NaN|undefined/)
    }
})

test('at least eight talks, all in both languages, all with their own id',()=>{
  const all=Object.values(talks).flat(),lines=[...all.flatMap(t=>t.lines),...singles],ids=new Set()
  assert.ok(all.length>=8);for(const [id,list] of Object.entries(talks))assert.ok(list.length>=3,id)
  for(const l of lines){
    assert.ok(!ids.has(l.id),l.id);ids.add(l.id)
    assert.match(l.bn,/\p{Script=Bengali}/u,l.id);assert.doesNotMatch(l.bn,/[0-9]/,l.id+' has Latin digits')
    assert.match(l.en,/[a-z]/i,l.id);assert.doesNotMatch(l.en,/\p{Script=Bengali}/u,l.id)
    assert.ok(l.bn.length<100&&l.en.length<130,l.id);assert.equal(l.silent,true);assert.equal(l.seconds,undefined)
  }
})

test('both Nikunjas have a name of their own, and the thirty districts stay',()=>{
  assert.equal(areaName(1954,-7157),'Nikunja 1');assert.equal(areaName(1749,-8050),'Nikunja 2')
  for(const [id,name] of [['nikunja-1','Nikunja 1'],['nikunja-2','Nikunja 2']]){const s=sites.get(id);assert.equal(areaName(s.x,s.z),name)}
  for(const [x,z] of [[-316,-12245],[-43,-11613],[2012,-6700],[0,0]])assert.equal(areaName(x,z),undefined)
  for(const [x,z,name] of areaLabels)assert.equal(areaName(x,z),name)
})

test('the overbridge can be walked both ways and nothing stands on a carriageway',()=>{
  for(const way of [bridge.way,[...bridge.way].reverse()]){
    let y=bridgeLevel(...way[0]),top=0
    for(let i=1;i<way.length;i++){
      const [a,b]=way[i-1],[c,d]=way[i],n=ceil(hypot(c-a,d-b)/.05)
      for(let j=0;j<=n;j++){
        const u=a+(c-a)*j/n,v=b+(d-b)*j/n
        assert.ok(!bridgeSolid(u,v,y),'blocked at '+u.toFixed(2)+', '+v.toFixed(2))
        const h=bridgeHeight(u,v,y)??bridgeLevel(u,v);assert.ok(abs(h-y)<.3,'step of '+(h-y).toFixed(2)+' at '+u.toFixed(2)+', '+v.toFixed(2));y=h;top=Math.max(top,y)
      }
    }
    assert.equal(top,bridge.deck);assert.ok(y<.2)
  }
  // A bus passes below. Both carriageways are free of piers, stairs and fences.
  assert.ok(bridge.deck-.7>4.4)
  for(let u=-40;u<=48;u+=1)for(const v of [22,26,30,34,38,41,55,59,63,67,71])assert.ok(!bridgeSolid(u,v,0),'something at '+u+', '+v)
  assert.ok(bridgeSolid(27.7,47.7,0));assert.ok(bridgeSolid(0,47.4,0),'the fence of the island')
  // The same against the roads of the map, with the real width of each.
  const market=sites.get('rajlaxmi'),feet=[...bridge.posts.map(([u,v,r])=>[u,v,r]),...[15.5,20,25].map(u=>[u,bridge.west.v,bridge.west.w/2]),...[30,35,39.9].map(u=>[u,bridge.east.v,bridge.east.w/2]),...[-34,-10,10,42].map(u=>[u,47.4,(island.east(u)-island.west(u))/2])]
  for(const [u,v,r] of feet){
    const [x,z]=(p=>[p.x,p.z])(market.world([u,v]))
    for(const e of city.segments){
      const {start,dx,dz}=e;if(hypot(start.x-x,start.z-z)>e.length+60)continue
      const t=Math.max(0,Math.min(1,((x-start.x)*dx+(z-start.z)*dz)/(dx*dx+dz*dz))),d=hypot(start.x+dx*t-x,start.z+dz*t-z)
      assert.ok(d>e.width/2+r-.05,'something of the bridge at '+u+', '+v+' stands on '+(e.name||'a road')+', '+d.toFixed(1)+' of '+e.width/2)
    }
  }
  // Nobody falls off the deck.
  for(let v=22;v<72;v+=2)assert.ok(bridgeSolid(bridge.at-1.2,v,bridge.deck)&&bridgeSolid(bridge.at+1.2,v,bridge.deck))
})

test('the city leaves the island and the eastern stair free, and little else',()=>{
  for(let u=-30;u<=42;u+=4)assert.ok(bridgeGround(u,47.4,3))
  assert.ok(bridgeGround(36,76,2));assert.ok(!bridgeGround(0,30,2),'the road');assert.ok(!bridgeGround(-70,47,3));assert.ok(!bridgeGround(0,82,3))
  assert.ok(island.east(0)-island.west(0)<9)
})

test('windows light up in the evening, most go dark by midnight, all in a power cut',()=>{
  const list=late=>Array.from({length:126},(_,i)=>habits(i,late)),count=(l,m,rest={})=>{const c=clock(m,rest),t=dayOf(c);return l.filter(q=>burns(q,c,t)).length}
  const family=list(.08),tenants=list(.3)
  assert.equal(count(family,at(13)),0);const eight=count(family,at(20.5));assert.ok(eight>60&&eight<100,'lit '+eight)
  assert.ok(count(family,at(1))<eight*.25);assert.ok(count(tenants,at(0.5))>count(family,at(0.5)))
  assert.equal(count(tenants,at(20.5),{blackout:true}),0)
  assert.ok(count(family,at(4),{ramadan:true,sunset:1085,season:'Spring'})>count(family,at(4))+20,'sehri')
})
