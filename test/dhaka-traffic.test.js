import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {readCity} from '../src/city.js'
import {createBusNetwork} from '../src/bus-network.js'
import {carriageways,junctions} from '../src/dhaka-junctions.js'
import {busWithFlow,nextBusSegment,chooseLine,createSight,driverProfile,followLimit,pace,requestRoom,steerAcross} from '../src/dhaka-traffic.js'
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
