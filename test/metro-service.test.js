import test from 'node:test'
import assert from 'node:assert/strict'
import {metroStations,trackLength} from '../src/metro-corridor.js'
import {stops} from '../src/metro-stations.js'
import {ticketFare} from '../src/metro-fares.js'
import {hours,interval,nextTrain,running,stamp,trains,weekday} from '../src/metro-timetable.js'
import {journey} from '../src/transit-routes.js'

const byId=id=>metroStations.find(s=>s.id===id)
// Ordinals are days since 1 January 1970: a Wednesday, a Friday, a Saturday.
const day=(y,m,d)=>Date.UTC(y,m-1,d)/864e5
const wednesday=day(2026,12,9),friday=day(2026,12,11),saturday=day(2026,12,12)
const at=(ordinal,h,m=0)=>({ordinal,minute:h*60+m})

test('fares are the published ones: 20 to 100 taka, the same both ways, never less for a longer ride',()=>{
  for(const a of stops)for(const b of stops){
    const fare=ticketFare(a,b)
    if(a===b){assert.equal(fare,0);continue}
    assert.equal(fare,ticketFare(b,a));assert.ok(fare>=20&&fare<=100&&fare%10===0)
    const on=stops[b.index+Math.sign(b.index-a.index)]
    if(on)assert.ok(ticketFare(a,on)>=fare,a.id+' '+on.id)
  }
  // Spot checks against the scanned table of the authority.
  for(const [a,b,fare] of [['uttara-north','motijheel',100],['uttara-north','agargaon',60],['uttara-north','uttara-south',20],['pallabi','farmgate',50],
    ['mirpur-10','secretariat',60],['agargaon','motijheel',50],['shahbag','dhaka-university',20],['farmgate','motijheel',30],['kazipara','karwan-bazar',40]])
    assert.equal(ticketFare(a,b),fare,a+' '+b)
})

test('first and last trains follow the timetable of the operator, with a late start on Fridays',()=>{
  const north=byId('uttara-north'),south=byId('motijheel')
  assert.deepEqual([wednesday,friday,saturday].map(ordinal=>weekday({ordinal})),[3,5,6])
  for(const [ordinal,a,b] of [[wednesday,'06:30','07:15'],[saturday,'06:30','07:15'],[friday,'15:00','15:20']]){
    assert.equal(stamp(nextTrain(at(ordinal,3),north,1).at),a);assert.equal(stamp(nextTrain(at(ordinal,3),south,-1).at),b)
    // The last train that a passenger can still board at each end.
    assert.equal(stamp(hours(at(ordinal,12),north).last),'21:50');assert.equal(stamp(hours(at(ordinal,12),south).last),'22:30')
    assert.ok(nextTrain(at(ordinal,21,49),north,1));assert.equal(nextTrain(at(ordinal,21,51),north,1),null)
    assert.ok(nextTrain(at(ordinal,22,29),south,-1));assert.equal(nextTrain(at(ordinal,22,31),south,-1),null)
  }
  // Nothing leaves the last station onwards.
  assert.equal(nextTrain(at(wednesday,12),south,1),null);assert.equal(nextTrain(at(wednesday,12),north,-1),null)
  assert.ok(!hours(at(friday,12),byId('shahbag')).open&&hours(at(friday,16),byId('shahbag')).open&&hours(at(wednesday,12),byId('shahbag')).open)
})

test('somebody can wait for a train from twenty minutes before the first one until the last has left',()=>{
  const open=(m,s,sign,ordinal=wednesday)=>running(nextTrain({ordinal,minute:m},s,sign))
  const north=byId('uttara-north'),shahbag=byId('shahbag')
  assert.ok(!open(360,north,1)&&open(372,north,1))
  // The interval changes from 20 to 10 minutes after ten past seven, which is
  // no reason to close the platform in between.
  for(let m=390;m<=21*60+50;m+=.5)assert.ok(open(m,north,1),stamp(m))
  for(let m=390+24;m<=21*60+74;m+=.5)assert.ok(open(m,shahbag,1),stamp(m))
  assert.ok(!open(21*60+51,north,1)&&!open(23*60+30,shahbag,1)&&!open(700,shahbag,1,friday))
})

test('the wait is never longer than the interval in service hours, and grows shorter by the minute',()=>{
  for(const s of metroStations)for(const sign of [1,-1]){
    if(s.index===(sign>0?15:0))continue
    let before=null
    for(let m=9*60;m<20*60;m+=.5){
      const n=nextTrain({ordinal:wednesday,minute:m},s,sign)
      assert.ok(n.wait>=0&&n.wait<=8&&n.every>=5&&n.every<=8,s.id+' '+m)
      if(before!=null&&n.wait>before)assert.ok(before<.51,'only after a train has left')
      before=n.wait
    }
  }
})

test('passing trains keep to the line and the hours, never jump, and stop at all sixteen stations',()=>{
  for(const sign of [1,-1]){
    const clock={ordinal:wednesday,minute:720},stood=new Map(),last=new Map()
    for(let i=0;i<trains.duration(sign)*10+400;i++){
      clock.minute=720+i/20
      trains.visible(clock,sign,-60,trackLength+60,(s,time,k)=>{
        if(last.has(k)){const step=(s-last.get(k))*sign;assert.ok(step>-1e-6&&step<2.4,'moved '+step)}
        last.set(k,s)
        const stop=metroStations.find(q=>Math.abs(q.at-s)<1e-6)
        if(stop){if(!stood.has(k))stood.set(k,new Set());stood.get(k).add(stop.id)}
      })
    }
    assert.ok([...stood.values()].some(set=>set.size===16))
    assert.ok(last.size>trains.duration(sign)/interval)
  }
  for(const [ordinal,h,some] of [[wednesday,3,false],[wednesday,12,true],[friday,12,false],[friday,17,true],[wednesday,23.8,false]])
    for(const sign of [1,-1])for(const s of metroStations)assert.equal(trains.serving(at(ordinal,h),sign,s.at),some,ordinal+' '+h+' '+s.id)
  // The last train goes south half an hour later in Motijheel than in Uttara.
  const late=at(wednesday,22,5);assert.ok(!trains.serving(late,1,metroStations[0].at)&&trains.serving(late,1,metroStations[15].at))
})

test('trains in the same direction keep their distance, and look the same after a pause or a loaded game',()=>{
  const seen=()=>{const list=[];trains.visible(at(wednesday,12,7.25),1,0,trackLength,s=>list.push(s));return list.sort((a,b)=>a-b)}
  const list=seen();assert.deepEqual(list,seen())
  for(let i=1;i<list.length;i++)assert.ok(list[i]-list[i-1]>200,'gap '+(list[i]-list[i-1]))
})

test('a ride speeds up, coasts, brakes and arrives exactly, between all pairs of neighbours and over the whole line',()=>{
  const pairs=metroStations.slice(1).flatMap((s,i)=>[[metroStations[i],s],[s,metroStations[i]]])
  pairs.push([metroStations[0],metroStations[15]],[metroStations[15],metroStations[0]])
  for(const [a,b] of pairs){
    const {duration,position,speed}=journey(a.at,b.at,0);let last=position,quick=0
    assert.equal(position,a.at);assert.equal(speed,0)
    for(let t=.1;t<duration;t+=.1){
      const p=journey(a.at,b.at,t),step=(p.position-last)*Math.sign(b.at-a.at)
      assert.ok(step>=0&&step<4.41);last=p.position;quick=Math.max(quick,p.speed)
    }
    const end=journey(a.at,b.at,duration+.1)
    assert.ok(end.done&&end.speed===0&&Math.abs(end.position-b.at)<1e-5)
    assert.ok(quick>20,'top speed '+quick);assert.ok(duration>14)
  }
})
