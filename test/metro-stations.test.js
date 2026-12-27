import test from 'node:test'
import assert from 'node:assert/strict'
import {freshCity} from './metro-stage.js'
import {metroStations,piers} from '../src/metro-corridor.js'
import {approach,departure,doorAt,platformTrain,sideOf,spots,stationRooms,stay,visitStation} from '../src/transit-platform.js'
import {box,entry,gateLine,lift,pavement,plotLength,standing,wayIn} from '../src/metro-plan.js'
import {doorways} from '../src/metro-models.js'
import {sitesFor} from '../src/landmarks.js'
import {branches} from '../src/shop-branches.js'

const city=freshCity(),byId=id=>metroStations.find(s=>s.id===id)
// Every corner and every half metre of the ground an entrance stands on.
function* ground(q,floor){
  const end=plotLength(floor)-entry.left
  for(let a=-entry.left;a<=end;a+=.5)for(let b=0;b<=entry.deep;b+=.55)yield q.at(a,b)
  for(const b of [0,entry.deep])yield q.at(end,b)
}

test('all sixteen stations have an entrance on each side of the road, and each leads to both platforms on foot',()=>{
  let steps=0
  for(const s of metroStations){
    const {plan,areas}=stationRooms(s),at={}
    assert.deepEqual(plan.gates.map(q=>q.side).sort(),[-1,1],s.id)
    for(const q of plan.gates)for(const side of [1,-1]){
      const way=wayIn(plan,q,side);let y=way[0].y
      for(let i=1;i<way.length;i++){
        const a=way[i-1],b=way[i],n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.05)
        for(let k=0;k<=n;k++,steps++){
          const x=a.x+(b.x-a.x)*k/n,z=a.z+(b.z-a.z)*k/n
          assert.ok(standing(areas,x,z,y,at),s.id+' gate '+q.side+' to platform '+side+', part '+i)
          // One step up is 17 cm. Two may meet in one stride of five.
          assert.ok(Math.abs(at.y-y)<.2,s.id+' step of '+(at.y-y))
          y=at.y
        }
      }
      assert.ok(Math.abs(y-plan.platform)<.01)
    }
  }
  assert.ok(steps>1e5)
})

test('entrances stand on open ground beside a real pavement, clear of roads, water, piers and every other place',()=>{
  const sites=sitesFor(city)
  for(const s of metroStations){
    const {plan}=stationRooms(s)
    for(const q of plan.gates){
      const name=s.id+' '+q.side
      assert.ok(city.surface(q.door.x,q.door.z,2.44)&&!city.surface(q.door.x,q.door.z),name+' pavement')
      assert.ok(city.surface(q.lift.x,q.lift.z,2.44)&&!city.surface(q.lift.x,q.lift.z),name+' lift')
      for(const p of ground(q,plan.floor)){
        assert.equal(city.surface(p.x,p.z),null,name+' on the road')
        assert.ok(!city.isWater(p.x,p.z),name+' in the water')
        for(const site of sites)assert.ok(!site.contains(p.x,p.z,.3),name+' on '+site.id)
        for(const [shop,,x,z] of branches)assert.ok(Math.hypot(p.x-x,p.z-z)>7,name+' at '+shop)
        assert.ok(piers.every(k=>Math.hypot(k.x-p.x,k.z-p.z)>1.7),name+' at a pier')
      }
      // The foot of the stairs is a short walk from the hall it belongs to.
      assert.ok(q.reach>1&&q.reach<30,name+' bridge '+q.reach)
    }
  }
})

test('the hall and the platforms keep clear of every site beside the line',()=>{
  const sites=sitesFor(city)
  for(const s of metroStations){
    const {hub}=stationRooms(s).plan
    for(let w=-box.half;w<=box.half;w+=2)for(const p of [-box.wall-.5,0,box.wall+.5]){
      const m=hub.world(p,w)
      for(const site of sites)if(site.contains(m.x,m.z))assert.fail(s.id+' over '+site.id)
    }
  }
})

test('the university station has its western stairs at the corner of TSC and leaves its ground alone',()=>{
  const s=byId('dhaka-university'),{plan}=stationRooms(s),tsc=sitesFor(city).find(q=>q.id==='tsc')
  const west=plan.gates.find(q=>Math.hypot(q.x+366,q.z-3130)<6)
  assert.ok(west)
  // The foot of the stairs, not the lift, is the end that points to TSC.
  const far=p=>Math.hypot(p.x-tsc.entry.x,p.z-tsc.entry.z)
  assert.ok(far(west.door)<far(west.lift)-8&&far(west.door)<95)
  for(const q of plan.gates)for(const p of ground(q,plan.floor))assert.ok(!tsc.contains(p.x,p.z,4))
  // The plot on the map reaches over the Raju junction. Piers may stand there,
  // but only on the street.
  const onStreet=p=>city.nearby(p.x,p.z,12).some(e=>{
    const l=e.length,t=Math.max(0,Math.min(1,((p.x-e.start.x)*e.dx+(p.z-e.start.z)*e.dz)/l**2))
    return Math.hypot(p.x-e.start.x-e.dx*t,p.z-e.start.z-e.dz*t)<e.width/2+1.3
  })
  for(const p of piers)if(tsc.contains(p.x,p.z,1.3))assert.ok(onStreet(p),p.id+' in TSC')
  assert.ok(!metroStations.some(q=>/curzon/i.test(q.id+q.name)))
})

test('the way of the procession from Raju to Shahbag has its piers beside the median only',()=>{
  // Edges of the western carriageway from north of Raju, by their map numbers.
  const way=[6685,6382,6050,5717,5389,5076,4792,4520,4519,4791,5029].map(id=>city.segments.find(e=>e.id===id))
  let seen=0
  for(const p of piers)for(const e of way){
    const l=e.length,ex=e.dx/l,ez=e.dz/l,along=(p.x-e.start.x)*ex+(p.z-e.start.z)*ez
    if(along<0||along>l)continue
    const off=Math.abs((p.x-e.start.x)*ez-(p.z-e.start.z)*ex)
    if(off>e.width/2+1.27)continue
    seen++;assert.ok(e.width/2-off<1.95,p.id+' stands '+(e.width/2-off).toFixed(2)+' m inside edge '+e.id)
  }
  assert.ok(seen<30)
})

test('walls, tracks and shut gates hold, and the way out is always open',()=>{
  for(const s of metroStations){
    const v=visitStation(s,()=>false),{plan}=v,step=(p,w)=>{const q=plan.hub.world(p,w);return v.walkable(q.x,q.z)}
    for(const side of [1,-1]){
      v.enter(spots.platform(plan,side))
      for(let w=-58.6;w<=58.6;w+=.4){
        assert.ok(step(side*5.6,w),s.id+' platform '+w)
        assert.ok(!step(side*3.98,w),s.id+' track '+w)
        assert.ok(!step(side*8.3,w),s.id+' wall '+w)
      }
      assert.ok(!step(side*5.6,60)&&!step(side*5.6,-60))
    }
    // From the free side of the hall towards the gates.
    v.enter(spots.hall(plan,plan.gates[0]));assert.equal(v.zone,'bridge')
    v.enter({...plan.hub.world(2.6,plan.line+1.6),y:plan.floor});assert.equal(v.zone,'hall free')
    for(const p of gateLine.lanes)assert.ok(!step(p,plan.line),s.id+' gate open without a ticket')
    v.ticket={used:false}
    for(const p of gateLine.lanes)assert.ok(step(p,plan.line)&&step(p,plan.line-.9)&&step(p,plan.line+.9),s.id+' lane '+p)
    for(const p of [-1.95,-.65,.65,1.95,3.4,-3.4,6])assert.ok(!step(p,plan.line),s.id+' between the lanes')
    v.ticket=null;v.enter({...plan.hub.world(2.6,plan.line-1.6),y:plan.floor});assert.ok(v.paid&&step(2.6,plan.line),s.id+' out')
  }
})

test('all 24 doors of a train open onto the platform, one of them beside the lift',()=>{
  for(const side of [1,-1]){
    const at=[0,1,2,3,4,5].flatMap(car=>doorways.map((_,i)=>doorAt(car,side,i)))
    assert.equal(new Set(at.map(w=>w.toFixed(2))).size,24)
    assert.ok(at.every(w=>Math.abs(w)<58.5))
    assert.ok(Math.min(...at.map(w=>Math.abs(w-(lift.from+lift.to)/2)))<4)
  }
})

test('a train brakes into the station, opens only while it stands, and leaves the way it was going',()=>{
  for(const s of metroStations)for(const sign of [1,-1]){
    const t=platformTrain(s,sign,null,{phase:'in'});let last=Infinity,seconds=0,stood=0
    assert.equal(t.side,sideOf(s,sign))
    while(t.phase==='in'){
      const at=t.at;t.advance(1/24);seconds+=1/24
      const moved=(t.at-at)*sign
      assert.ok(moved>=-1e-9&&moved<=last+1e-6,'braking');last=moved
      assert.equal(t.open,0)
    }
    assert.ok(Math.abs(seconds-approach)<.1);assert.equal(t.at,s.at)
    while(t.phase==='stand'){t.advance(1/24);stood+=1/24;if(t.phase==='stand')assert.equal(t.at,s.at);else assert.equal(t.open,0)}
    assert.ok(Math.abs(stood-stay)<.1)
    last=0
    for(let i=0;i<departure*24-4;i++){const at=t.at;t.advance(1/24);const moved=(t.at-at)*sign;assert.ok(moved>=last-1e-6);last=moved}
    assert.ok((t.at-s.at)*sign>300)
  }
})

test('somebody at the doors is waited for, but not forever',()=>{
  const t=platformTrain(byId('shahbag'),1,null,{phase:'stand'});let n=0
  while(t.phase==='stand'&&n<200){t.advance(.25,null,true);n+=.25}
  assert.ok(n>stay+15&&n<stay+40,n)
})

test('a pavement under the stairs is not mistaken for the hall above',()=>{
  for(const s of metroStations){
    const {plan,areas}=stationRooms(s)
    for(const q of plan.gates){
      const p=q.at(q.top,1.2)
      assert.equal(standing(areas,p.x,p.z,pavement),null)
      assert.ok(standing(areas,p.x,p.z,plan.floor))
    }
  }
})
