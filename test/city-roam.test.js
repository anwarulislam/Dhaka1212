import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync,readdirSync} from 'node:fs'
import {readCity} from '../src/city.js'
import {schedule,makeCalendar,nextOpening} from '../src/dhaka-calendar.js'
import {pooling} from '../src/monsoon.js'
import {pedestrianSpace} from '../src/pedestrian-space.js'
import {sitesFor} from '../src/landmarks.js'
import {compileSite} from '../src/landmark-kit.js'
import {tours,itinerary,bookChoices,price,produce,readLife} from '../src/city-errands.js'
import {dialogue} from '../src/place-voices.js'

const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json')))
const sites=sitesFor(city),index=new Map(sites.map(s=>[s.id,s]))
for(const s of sites)s.plan=compileSite(s,false).blocks

test('every landmark has an unobstructed entrance from its road',()=>{
  assert.equal(sites.length,index.size)
  assert.ok(sites.filter(s=>s.university).length>=26)
  for(const s of sites){
    for(const pt of [s.spawn,s.meet])if(pt)assert.notEqual(s.plan.height(...pt,0),null,s.id)
    for(const a of sites)if(a!==s)assert.ok(!a.contains(s.entry.x,s.entry.z),a.id+' covers '+s.id)
    const steps=Math.ceil(Math.hypot(s.entry.x-s.road.x,s.entry.z-s.road.z)*5)
    let y=0
    for(let i=0;i<=steps;i++){
      const point=s.local(s.entry.x+(s.road.x-s.entry.x)*i/steps,s.entry.z+(s.road.z-s.entry.z)*i/steps)
      y=s.plan.height(...point,y)
      assert.notEqual(y,null,s.id+' path at '+point)
    }
  }
})
test('all tour markers can be reached at the indicated floor',()=>{
  for(const t of tours){
    assert.ok(index.has(t.start))
    for(const pt of itinerary(t.id,index)){
      const s=index.get(pt.site),h=s.plan.height(...s.local(pt.x,pt.z),pt.y)
      assert.notEqual(h,null,pt.site+' '+pt.label)
      assert.ok(Math.abs(pt.y-h)<1.2)
    }
  }
})
test('Chawk warehouse stairs lead up to the phone and back down',()=>{
  const {plan}=index.get('chawk')
  let y=0
  for(const d of [1,-1]){
    for(let i=0;i<=360;i++){
      y=plan.height(10.52,12.5+d*(7.5-i/24),y)
      assert.notEqual(y,null)
    }
    assert.ok(Math.abs(y-(d>0?4.8:0))<.01)
  }
  const iftar=itinerary('rush',index,3)
  assert.equal(new Set(iftar.filter(s=>s.kind==='stand').map(s=>s.label)).size,5)
})
test('streamed footprints block walking through houses but leave the alley open',()=>{
  const space=pedestrianSpace({data:{bounds:[-100,-100,100,100]},isWater:(x,z)=>z>50})
  const release=space.register([{x:3,z:2,w:8,d:6,fx:1,fz:0}],[[{x:5,y:1},{x:10,y:1},{x:10,y:4},{x:5,y:4}]])
  assert.equal(space.canStand(6,2),false)
  assert.equal(space.canStand(0,2),false)
  assert.equal(space.canStand(4,2),true)
  assert.equal(space.canStand(0,64),false)
  assert.equal(space.canStand(-101,1),false)
  release()
  assert.equal(space.canStand(0,2),true)
  assert.equal(space.canStand(6,2),true)
})
test('Dhaka local date, night travel, midnight, and day rollover',()=>{
  const c=makeCalendar(Date.UTC(2026,11,23,18,8)),g={settings:{weather:'Dynamic'},time:0}
  assert.equal(c.update(g,0).label,'Thu 24 Dec')
  for(const t of [75,77,114,144,275,360]){g.time=t;assert.equal(c.update(g,1).rain,false)}
  c.skip(g.time,23.5);assert.equal(c.update(g,0).night,true)
  g.time+=60
  const next=c.update(g,0)
  assert.equal(next.friday,true);assert.equal(next.stamp,'00:00')
  c.skip(g.time,8)
  assert.equal(c.update(g,0).night,false)
})
test('monsoon days are much more common in July than winter, with dry days in both seasons',()=>{
  const count=[0,6,11].map(m=>{
    let wet=0
    for(let y=2020;y<2030;y++)for(let d=1;d<=31;d++)if(schedule(Date.UTC(y,m,d)).showers.length)wet++
    return wet
  })
  assert.ok(count[1]>150&&count[1]<275)
  assert.ok(count[0]<30&&count[2]<30)
})
test('weather and festival overrides, accumulating water, dry roads and drainage',()=>{
  const g={time:0,settings:{weather:'Monsoon',festival:'Ramadan'}},c=makeCalendar()
  assert.equal(c.update(g,0).ramadan,true)
  assert.equal(c.update(g,20).wet,20/55)
  assert.equal(c.update(g,60).wet,1)
  g.settings={weather:'Daylight',festival:'Eid'}
  const v=c.update(g,96)
  assert.equal(v.wet,0);assert.equal(v.eid,true);assert.equal(v.rain,false)
  const low=city.segments.find(s=>pooling(s)>.81)
  assert.ok(low)
  for(const fix of [{rank:3},{length:6},{bridge:true},{tunnel:true}])assert.equal(pooling({...low,...fix}),0)
})
test('Friday lunch is observed by local shops and pharmacy access remains open',()=>{
  const clock={hour:13,minute:780,friday:true}
  assert.equal(nextOpening({kind:'tech'},clock),14)
  assert.equal(nextOpening({kind:'pharmacy'},clock),null)
  assert.equal(nextOpening({kind:'books',primary:true},clock),null)
  assert.equal(nextOpening({kind:'tailor'},{hour:21,minute:1260}),9)
  assert.equal(nextOpening({kind:'tailor'},{hour:21,minute:1260,ramadan:true}),null)
})
test('every recorded line has a subtitle and every cue has a packaged track',()=>{
  const clips=[]
  for(const [name,lines] of Object.entries(dialogue)){
    lines.forEach((line,i)=>{
      if(!line)return
      const file=name+'-'+i+'.mp3'
      assert.ok(existsSync('public/audio/places/'+file),file)
      assert.match(line,/[\u0980-\u09ff]/);clips.push(file)
    })
  }
  assert.deepEqual(readdirSync('public/audio/places').filter(f=>/-\d.mp3$/.test(f)).sort(),clips.sort())
})
test('book editions rotate, each has one affordable match and trade has a margin',()=>{
  for(let i=0;i<9;i++){
    const {book,choices}=bookChoices(i)
    assert.equal(choices.filter(([year,cost])=>year===book[2]&&cost<=150).length,1)
    for(const item of produce)assert.ok(price(item,'gulshan',i*60,false)>price(item,'chawk',i*60,false))
  }
  const saved={stamps:['nsu'],homes:['chawk'],friends:{'tsc/host':4},guest:'chawk',cash:1e6}
  const v=readLife(JSON.stringify(saved))
  assert.deepEqual(v.homes,saved.homes);assert.deepEqual(v.friends,saved.friends)
  assert.equal(v.cash,undefined)
  assert.deepEqual(readLife('broken').stamps,[])
})
test('all ambulance pickups and returns are on connected roads wide enough for the van',()=>{
  const calls=new Set()
  for(let i=0;i<4;i++){
    const [to,home]=itinerary('ambulance',index,i)
    calls.add(to.site)
    for(const p of [to,home])assert.ok(city.surface(p.x,p.z,-1.23))
    for(const path of [city.route(home,to),city.route(to,home)]){
      assert.ok(path.length>=3)
      for(const p of path)assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.z))
    }
  }
  assert.equal(calls.size,4)
})
