import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {lab} from './march-lab.js'
import {readCity} from '../src/city.js'
import {overlap} from '../src/traffic.js'
import {createBusNetwork} from '../src/bus-network.js'
import {carriageways,circles,junctions} from '../src/dhaka-junctions.js'
import {busWithFlow,nextBusSegment,trap,chooseLine,createSight,creeping,depth,driverProfile,followLimit,knot,pace,requestRoom,steerAcross} from '../src/dhaka-traffic.js'
import {streetStop,trafficSounds} from '../src/dhaka-kerb.js'
import {laneOffset} from '../src/transit-traffic.js'

const game=()=>({pos:{x:70,z:0},body:{w:.8,l:2.1},yaw:0,speed:0,time:5,type:'bike'})
const sizes={bike:[.8,2.1],cng:[1.37,2.68],sedan:[1.84,4.55],rickshaw:[1.26,2.72],bus:[2.42,9.6]}
function car(type='bike',x=0,z=0){
  const [w,l]=sizes[type],c={w,l,active:true,curb:true,id:3,type,speed:2,cruise:9,station:20,
    pos:{x,z},yaw:0,shift:0,wait:0,braked:0,segment:{dx:0,dz:-1,l:100,at:200,
      edge:{width:16},a:{x:0,z:20},b:{links:[{},{}]}},next:{dx:0,dz:-1}}
  c.profile=driverProfile(c)
  return c
}

test('a moving queue follows closer than an abrupt stop, and rain increases the interval',()=>{
  const bike=car(),bus=car('bus')
  const dry=followLimit(bike.profile,6,5)
  assert.ok(dry>followLimit(bike.profile,6,0))
  assert.ok(dry>followLimit(bike.profile,6,5,true))
  assert.ok(dry>followLimit(bus.profile,6,5))
  assert.equal(followLimit(bus.profile,.4,6),0)
  assert.equal(followLimit(bus.profile,-1,0),0)
})

test('different vehicle launches are staggered and independent of rendering speed',()=>{
  function roll(type,hz){
    const c=car(type),g=game()
    c.speed=0
    pace(c,0,1/hz,g)
    g.time+=.05
    assert.equal(pace(c,8,1/hz,g),0)
    for(let i=0;i<hz;i++){g.time+=1/hz;c.speed=pace(c,10,1/hz,g)}
    return c.speed
  }
  assert.ok(roll('bike',60)>roll('cng',60))
  assert.ok(roll('cng',60)>roll('bus',60))
  assert.ok(Math.abs(roll('bike',120)-roll('bike',20))<.24)
})

test('a bike passes a slowed car only inside its own half, then rechecks a closing gap',()=>{
  const rider=car(),front=car('sedan',0,-6),sight=createSight(),g=game()
  front.speed=0
  const move=others=>chooseLine(rider,sight,sight.read(rider,g,[front,...others],[],[],[]).leader,g,60)
  const shift=move([])
  assert.ok(shift< -1.3)
  assert.ok(shift+laneOffset(rider,rider.segment.edge)>rider.w/2)
  const rival=car('bike',-shift,0)
  g.time+=.1;rider.shift=-.08;rider.pos.x=.08
  assert.equal(move([rival]),rider.shift)
  assert.equal(move([]),shift)
  rival.pos.z=5;rival.speed=11
  assert.equal(move([rival]),rider.shift)
  rider.shift=shift;rider.pos.x=-shift;front.pos.z=12;g.time+=6
  assert.equal(move([]),0)
})

test('a narrow gap accepts a motorcycle but rejects a CNG and a turn',()=>{
  const sight=createSight(),g=game(),front=car('rickshaw',0,-5)
  function pass(type,left=40){
    const c=car(type)
    c.segment.edge.width=7;c.next={dx:-1,dz:0}
    const {leader}=sight.read(c,g,[front],[],[],[])
    return chooseLine(c,sight,leader,g,left)
  }
  assert.ok(pass('bike')>1)
  assert.equal(pass('cng'),0)
  assert.equal(pass('bike',4),0)
})

test('a crossing walker gets priority before reaching the vehicle path',()=>{
  const c=car('sedan'),sight=createSight(),g=game()
  const w={visible:true,position:{x:-2.1,y:0,z:-7},userData:{crossing:{vx:1.4,vz:0}}}
  c.speed=5
  const check=()=>sight.read(c,g,[],[],[],[w]).limit
  assert.ok(check()<5)
  w.userData.crossing.vx=-1.4
  assert.equal(check(),Infinity)
  w.position.x=0;w.position.z=-3
  assert.equal(check(),0)
})

test('only a safe nearby driver can respond to the player’s horn',()=>{
  const g=game(),sight=createSight(),ahead=car('sedan',0,-8),far=car('sedan',0,-14)
  const opposite=car('sedan',0,-4),behind=car('cng',0,4)
  opposite.yaw=Math.PI;g.pos.x=0
  assert.equal(requestRoom(g,[behind,opposite,far,ahead]),ahead)
  assert.equal(far.courtesyUntil,undefined)
  const line=others=>chooseLine(ahead,sight,sight.read(ahead,g,others,[],[],[]).leader,g,48)
  assert.ok(line([])>.1)
  assert.equal(line([car('bike',-1.7,-8)]),0)
  g.time+=3
  assert.equal(line([]),0)
  assert.equal(requestRoom(g,[car('bus',0,-10)]),undefined)
})

test('boarding, seized and stationary vehicles never slide sideways',()=>{
  const bus=car('bus')
  bus.shift=.76
  for(const state of [{doors:true},{braked:14},{speed:0}]){
    assert.equal(steerAcross({...bus,...state},2,.05),bus.shift)
  }
  assert.ok(steerAcross(bus,2,.05)>bus.shift)
})

test('street pickups require a person on the correct kerb and a clear stretch between stops',()=>{
  const c=car('bus'),g=game(),w={visible:true,position:{x:-9,z:-24},userData:{local:{path:{}}}}
  const check=(period='rush',at=500)=>streetStop({...c,due:0},g,period,[w],{at})
  const pickup=check()
  assert.ok(pickup.street&&pickup.at>c.segment.at+c.station)
  assert.equal(check('quiet'),undefined)
  assert.equal(check('normal'),undefined)
  assert.equal(check('rush',260),undefined)
  w.position.x=9
  assert.equal(check(),undefined)
  w.position.x=-9;w.userData.local.path.half=2
  assert.equal(check(),undefined)
})

test('a horn or bell is local, rate limited, quieter at a distance and suppressed during dialogue',()=>{
  const sounds=trafficSounds(),g=game(),heard=[]
  g.pos.x=0;g.mixer={effect:(id,opts)=>heard.push({id,...opts})}
  const hear=(type,x,period='rush')=>sounds.warn({...car(type,x,0),speed:0,wait:3},g,{gap:1},x*x,period)
  hear('bus',3);hear('bus',2)
  assert.equal(heard.length,1);assert.ok(heard[0].pan>0)
  g.time+=5;hear('rickshaw',-22)
  assert.equal(heard[1].id,'bell')
  assert.ok(heard[1].pan<0&&heard[1].level<heard[0].level)
  g.time+=6;hear('cng',2,'quiet')
  g.mixer.areaSpeaking=true;hear('bike',2)
  assert.equal(heard.length,2)
})

const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json','utf8')))
test('ambient buses take legal exits without changing either direction of a passenger line',()=>{
  const buses=createBusNetwork(city),direction=carriageways(city)
  const allowed=e=>!direction(e.edge)||direction(e.edge)===(e.a===e.edge.start?1:-1)
  const detour={edge:{}}
  const graph={direction,onward:(e,type)=>{assert.equal(type,'bus');return detour}}
  let diverted=0,through=0
  for(const run of buses.runs)for(const e of run.segments){
    assert.equal(busWithFlow(e,direction),allowed(e))
    if(!allowed(e))continue
    const scheduled=e.next
    const next=nextBusSegment(e,graph,Math.random)
    if(scheduled&&!allowed(scheduled)){
      diverted++
      assert.equal(next,detour)
      if(e.l<=200)assert.equal(busWithFlow(e,direction,200),false)
    }else{
      through++
      assert.equal(next,scheduled)
    }
    assert.equal(e.next,scheduled)
  }
  assert.ok(diverted>0&&through>diverted)
  assert.equal(nextBusSegment(detour,graph,Math.random),detour)
  assert.equal(nextBusSegment(detour,{direction,onward:()=>undefined},Math.random),undefined)
})

test('the paired arms north of Shahbag carry opposite streams while Tatibazar stays two way',()=>{
  const direction=carriageways(city)
  const arms=city.nearby(-414,2408,20).filter(e=>e.name==='Kazi Nazrul Islam Avenue'&&e.length>40&&
    (e.start.z-2408)*(e.end.z-2408)<0).sort((a,b)=>a.start.x-b.start.x)
  assert.equal(arms.length,2)
  assert.ok(direction(arms[0])*arms[0].dz<0)
  assert.ok(direction(arms[1])*arms[1].dz>0)
  assert.equal(direction(city.spawn(0).edge),0)
})

test('short links share priority across a junction, respect the officer, then let a waiting bus start',()=>{
  const j=junctions()
  const node=(x,z)=>({x,z,links:[]})
  const north=node(0,-80),west=node(-80,0),center=node(0,0),east=node(7,0),south=node(7,80)
  function road(a,b){
    const dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz)
    const edge={start:a,end:b,width:16,dx,dz,length}
    a.links.push(edge);b.links.push(edge)
    return {a,b,edge,dx:dx/length,dz:dz/length,l:length}
  }
  const one=road(north,center),two=road(node(80,0),east)
  road(west,center);road(center,east);road(east,south)
  const a={...car('sedan'),segment:one,station:one.l-11,next:{dx:1,dz:0}}
  const b={...car('bus'),segment:two,station:two.l-14,next:{dx:0,dz:1}}
  j.limit(a,0,1);assert.ok(!a.box)
  j.limit(a,Infinity,2);assert.ok(a.box)
  assert.ok(j.limit(b,Infinity,2)<2)
  b.wait=6
  j.release(a);j.limit(b,Infinity,2.1)
  assert.ok(b.box)
  assert.ok(j.limit(a,Infinity,2.3)<2)
  j.clear()
  assert.equal(b.box,null)
})

test('two outlines know how deep they are in each other, so whoever touches may still move apart',()=>{
  const a={pos:{x:0,z:0},yaw:0,w:1.8,l:4.4},at=(x,z,yaw=0)=>({pos:{x,z},yaw,w:1.8,l:4.4})
  assert.equal(depth(a,at(2,0)),0);assert.equal(depth(a,at(0,-4.5)),0)
  assert.ok(Math.abs(depth(a,at(1.7,0))-.1)<1e-9);assert.ok(Math.abs(depth(a,at(0,4.2))-.2)<1e-9)
  assert.ok(depth(a,at(1,1,.6))>depth(a,at(1.4,1,.6)))
})

test('seconds without getting anywhere are counted, and a ring of waiting drivers is found',()=>{
  const all=['sedan','bike','cng'].map((t,i)=>({...car(t,i*4,0),id:i}))
  for(const c of all)creeping(c,0)
  // A hand's width to and fro is not progress, a metre is.
  for(let t=.5;t<9;t+=.5)for(const c of all){c.pos.z=Math.sin(t*9)*.2;creeping(c,t)}
  assert.ok(all.every(c=>c.stuck>8))
  all.forEach((c,i)=>{c.by=all[(i+1)%3];c.byAt=8.6})
  assert.deepEqual(knot(all[0],8.7)?.map(c=>c.id),[0,1,2])
  assert.equal(knot(all[0],11),null,'that was a while ago')
  all[2].by=car('bus');assert.equal(knot(all[0],8.7),null,'a queue is not a ring')
  all[1].pos.z=3;creeping(all[1],9);assert.equal(all[1].stuck,0)
})

test('making room for a siren ends at whoever stands there and never behind a parked car',()=>{
  const c=car('sedan'),g=game(),sight=createSight(overlap)
  const room=(others,parked=[])=>{sight.read(c,g,others,[],parked,[]);return sight.over(3)}
  assert.equal(room([]),3)
  // Left of a car that drives north is west.
  const beside=room([car('cng',-2.4,0)])
  assert.ok(beside>.4&&beside<.7,beside)
  assert.equal(room([car('cng',2.4,0)]),3,'on the other side')
  assert.equal(room([car('cng',-2.4,-9)]),3,'far enough ahead')
  assert.ok(room([],[{...car('sedan',-2.4,-9),yaw:0}])<.6,'but a parked car will still be there')
})

test('out from behind a parked car: sideways first, then the nose, and away from a neighbour at any time',()=>{
  const c=car('sedan'),g=game(),sight=createSight(overlap)
  c.speed=0;c.stuck=3
  // Somebody comes up in the lane one wants to get into.
  const rival=car('sedan',2.3,7);rival.speed=5
  const free=move=>{sight.read(c,g,[rival],[],[],[]);return sight.free(move,true)}
  assert.equal(free(-2),false)
  c.stuck=12;assert.equal(free(-2),true,'nobody lets one out, so in the end the nose goes first')
  rival.pos.z=1;assert.equal(free(-2),false,'but not into the door of the one beside')
  rival.pos.x=1.95;rival.speed=2;assert.equal(free(1),true,'away from them is always possible')
})

test('who waits at a street that comes back at a sharp angle stands further up',()=>{
  const node=(x,z)=>({x,z,links:[]}),limit=angle=>{
    const j=junctions(),center=node(0,0),south=node(0,90),north=node(0,-90),arm=node(Math.sin(angle)*80,Math.cos(angle)*80)
    const road=(a,b)=>{
      const dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz),edge={start:a,end:b,width:13,dx,dz,length}
      a.links.push(edge);b.links.push(edge)
      return {a,b,edge,dx:dx/length,dz:dz/length,l:length}
    }
    const own=road(south,center);road(center,north);road(center,arm)
    // Somebody else has the junction. Where does the next one stop?
    const other={...car('sedan'),segment:road(node(90,1),center),station:85,next:{dx:-1,dz:0}}
    j.limit(other,Infinity,1)
    const c={...car('sedan'),segment:own,next:{dx:0,dz:-1},curb:false}
    let at=0
    for(c.station=55;c.station<89;c.station+=.25)if(j.limit(c,Infinity,1.1)<.05){at=c.station;break}
    return 90-at
  }
  const square=limit(Math.PI/2),sharp=limit(.62)
  assert.ok(square<12,square);assert.ok(sharp>square+2,sharp+' against '+square);assert.ok(sharp<23)
})

test('round an island everybody drives clockwise',()=>{
  const circle=circles(city),flow=e=>circle(e)
  // The ring round Raju in front of TSC.
  const ring=[...city.nearby(-415,3035,60)].filter(e=>flow(e))
  assert.ok(ring.length>4,ring.length)
  let x=0,z=0
  for(const e of ring){x+=(e.start.x+e.end.x)/2/ring.length;z+=(e.start.z+e.end.z)/2/ring.length}
  for(const e of ring){
    const s=flow(e),mx=(e.start.x+e.end.x)/2-x,mz=(e.start.z+e.end.z)/2-z
    // Seen from above, clockwise with z to the south.
    assert.ok((mx*e.dz-mz*e.dx)*s>0,'link '+e.id)
  }
  // An ordinary block of houses is not a circle.
  assert.equal(flow(city.spawn(0).edge),0)
})

test('a bus line that meets a wrong way is left while there is another street, and nobody starts on such a piece',()=>{
  const r=lab({march:false}),{graph}=r.traffic,buses=r.city.busNetwork
  let turned=0,shut=0
  for(const run of buses.runs)for(const e of run.segments){
    if(!busWithFlow(e,graph.avenue))continue
    if(trap(e,graph)){shut++;continue}
    const next=nextBusSegment(e,graph,()=>0)
    if(!next){assert.equal(e.next,undefined,'stands at '+e.edge.id+' on '+run.board.id);continue}
    if(next!==e.next)turned++
    // Still on the line: then there is a way on from there as well.
    else assert.equal(trap(next,graph),false)
  }
  assert.ok(turned>20&&shut>0&&shut<turned*9,turned+' turn off, '+shut+' pieces are left out')
})

test('drivers never choose a street that only leads into blind alleys',()=>{
  const {graph}=lab({march:false}).traffic
  let seed=7
  const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(const type of ['sedan','rickshaw','bike']){
    let walks=0,ends=0
    for(let k=0;k<160;k++){
      const edge=city.segments[Math.floor(rng()*city.segments.length)]
      if(!edge||edge.width<4.5)continue
      const flow=graph.direction(edge)
      let lane=graph.lane(edge,flow?flow<0:rng()<.5),next=graph.onward(lane,type,rng)
      if(!next)continue                       // nobody is put on such a street
      walks++
      for(let i=0;i<120&&next;i++)next=graph.onward(next,type,rng)
      if(!next)ends++
    }
    assert.ok(walks>60&&!ends,`${type}: ${ends} of ${walks} end somewhere`)
  }
})

test('real traffic: nobody jumps, slides sideways or drives backwards round a corner, whatever they brake for',()=>{
  const r=lab({quality:'High',march:false,t:60}),{traffic}=r
  for(const u of [12,470]){
    r.at(u,8.4);r.step()
    let turns=0
    for(let i=0;i<45*20;i++){
      const was=traffic.drivers.filter(c=>c.active).map(c=>[c,c.pos.x,c.pos.z,c.yaw,c.backing>0])
      // Somebody steps out now and then.
      if(i%160===0)for(const c of traffic.drivers)if(c.active&&(c.id+i/160)%3===0)c.braked=1.2
      r.step()
      for(const [c,x,z,yaw,back] of was)if(c.active&&!back&&!(c.backing>0)){
        const dx=c.pos.x-x,dz=c.pos.z-z,s=Math.sin(yaw),k=Math.cos(yaw),far=Math.hypot(dx,dz)
        assert.ok(far<c.cruise*.05*2.4+.02,`${c.type} jumps ${far.toFixed(2)} m`)
        assert.ok(-(dx*s+dz*k)>-.02,`${c.type} goes backwards`)
        assert.ok(Math.abs(dx*k-dz*s)<.2,`${c.type} slides ${Math.abs(dx*k-dz*s).toFixed(2)} m sideways`)
        if(Math.abs(Math.sin(c.yaw-yaw))>.02)turns++
      }
    }
    assert.ok(turns>60,'corners: '+turns)
  }
})

test('real traffic keeps moving round Raju and at Shahbag: no permanent knot, and nobody inside another',()=>{
  const r=lab({quality:'High',march:false,t:60}),{traffic}=r
  for(const u of [12,620]){
    r.at(u,8.4);r.step()
    let longest=0,still=0,n=0
    for(let i=0;i<100*20;i++){
      r.step()
      const all=traffic.drivers.filter(c=>c.active)
      for(const c of all){longest=Math.max(longest,c.stuck||0);if(i>400){n++;if(c.speed<.2)still++}}
      if(i%10===0)for(let a=0;a<all.length;a++)for(let b=0;b<a;b++)
        if(Math.abs(all[a].pos.x-all[b].pos.x)+Math.abs(all[a].pos.z-all[b].pos.z)<14)assert.ok(depth(all[a],all[b])<.55,`${all[a].type} in ${all[b].type}`)
    }
    assert.ok(longest<75,longest);assert.ok(still/n<.5,(still/n).toFixed(2))
  }
})
