import test from 'node:test'
import assert from 'node:assert/strict'
import {freshCity} from './metro-stage.js'
import {alongTrack,closestPier,metroStations,pierNumber,piers,railHeight,rise,stationOf,supports,trackDistance,trackLength} from '../src/metro-corridor.js'
import {stationId,stationInfo,stops} from '../src/metro-stations.js'
import {ticketFare} from '../src/metro-fares.js'
import {laneOffset} from '../src/transit-traffic.js'
import {createBusNetwork} from '../src/bus-network.js'
import {footing} from '../scripts/compile-dhaka-overlays.mjs'
import {lanes,leap} from '../scripts/metro-lanes.mjs'

const city=freshCity()
const ids=['uttara-north','uttara-center','uttara-south','pallabi','mirpur-11','mirpur-10','kazipara','shewrapara','agargaon','bijoy-sarani',
  'farmgate','karwan-bazar','shahbag','dhaka-university','secretariat','motijheel']

test('sixteen stations keep their ids and stand in order from Uttara North to Motijheel',()=>{
  assert.deepEqual(stops.map(s=>s.id),ids)
  assert.deepEqual(metroStations.map(s=>s.id),ids)
  assert.equal(new Set(stops.flatMap(s=>[s.name,s.bn])).size,32)
  metroStations.forEach((s,i)=>{
    assert.equal(s.index,i)
    if(i){const gap=s.at-metroStations[i-1].at;assert.ok(gap>750&&gap<2300,s.id+' '+gap)}
    const p=alongTrack(s.at)
    assert.ok(Math.hypot(s.x-p.x,s.z-p.z)<.01)
  })
  assert.ok(trackLength>19500&&trackLength<20500)
})

test('every reference that was ever saved finds the same station again',()=>{
  // Five stations were once numbered from the south.
  for(const [i,id] of ['shewrapara','kazipara','mirpur-10','mirpur-11','pallabi'].entries()){
    assert.equal(stationId('rail-'+i),id);assert.equal(stationId(i),id);assert.equal(stationId(String(i)),id)
    assert.equal(stationOf('rail-'+i).id,id)
  }
  for(const s of stops)for(const ref of [s.id,'rail-'+s.id,s.name,s.bn,s.name.toUpperCase(),s,{name:s.name}])assert.equal(stationId(ref),s.id)
  for(const ref of [null,undefined,'',5,-1,'rail-5','rail-camera','rail-next','rail-arrive','Kamalapur'])assert.equal(stationId(ref),null)
  assert.equal(stationInfo('nowhere'),undefined)
  assert.throws(()=>ticketFare('nowhere','shahbag'))
})

test('the track has no kink, stays level at the platforms and clears the traffic below',()=>{
  let last=alongTrack(0,{})
  for(let s=2;s<=trackLength;s+=2){
    const p=alongTrack(s,{}),step=Math.hypot(p.x-last.x,p.z-last.z)
    assert.ok(Math.abs(step-2)<.06,'even at '+s)
    assert.ok(p.dx*last.dx+p.dz*last.dz>Math.cos(2/110),'curve at '+s)
    assert.ok(Math.abs(railHeight(s)-railHeight(s-2))<2*.04,'grade at '+s)
    // Underside of the girder, above the 5.5 m a tall lorry needs.
    assert.ok(rise(s)+7.02>5.7,'height at '+s)
    last=p
  }
  for(const s of metroStations){
    const c=Math.cos(s.yaw),n=Math.sin(s.yaw)
    for(let d=-62;d<=62;d+=2){
      const p=alongTrack(s.at+d,{})
      assert.ok(Math.abs((p.x-s.x)*c-(p.z-s.z)*n)<.05,s.id+' straight')
      assert.equal(railHeight(s.at+d),s.level,s.id+' level')
    }
  }
})

test('the piers stand in one order, with numbers that agree with published reports',()=>{
  assert.equal(new Set(piers.map(p=>p.id)).size,piers.length)
  piers.forEach((p,i)=>{
    assert.equal(p.index,i);assert.equal(p.number,piers[0].number+i);assert.equal(p.id,'p-'+p.number)
    assert.ok(Math.abs(p.dx**2+p.dz**2-1)<1e-9&&Number.isFinite(p.yaw)&&p.height>5&&p.radius>1)
    if(i){const span=p.at-piers[i-1].at;assert.ok(span>18&&span<46,p.id+' span '+span)}
  })
  const near=(n,x,z,r)=>{const p=pierNumber(n);assert.ok(Math.hypot(p.x-x,p.z-z)<r,n+' at '+p.x+','+p.z)}
  const raju=pierNumber(541),station=metroStations.find(s=>s.id==='dhaka-university')
  assert.ok(station.at>raju.at&&station.at-raju.at<260,'541 stands before the university station')
  near(541,-395,2990,140)
  assert.ok(Math.abs(pierNumber(433).at-metroStations.find(s=>s.id==='farmgate').at)<140)
  for(const n of [359,364])assert.ok(Math.abs(pierNumber(n).at-metroStations.find(s=>s.id==='agargaon').at)<300)
  assert.ok(Math.abs(pierNumber(464).at-metroStations.find(s=>s.id==='karwan-bazar').at)<300)
  assert.ok(Math.abs(pierNumber(520).at-metroStations.find(s=>s.id==='shahbag').at)<300)
  assert.deepEqual(piers.filter(p=>p.documented).map(p=>p.number),[359,364,430,433,464,520,541])
})

test('no pier stands in a lane, anywhere on the line',()=>{
  const bus={type:'bus',w:2.5,curb:false},kinds={}
  for(const p of supports){
    // The one portal frame has slim legs outside the carriageway.
    const r=p.pier?.95:1.2,kind=footing(city,p,p.x,p.z,p.pier?.95:1.27).kind
    kinds[kind]=(kinds[kind]||0)+1
    assert.notEqual(kind,'lane',(p.id||p.pier.id)+' at '+p.x+','+p.z)
    assert.ok(!city.isWater(p.x,p.z)||kind!=='lane')
    // Independent of the rule that placed them: the line a bus keeps to.
    for(const e of city.nearby(p.x,p.z,12)){
      const l=e.length,ex=e.dx/l,ez=e.dz/l,along=(p.x-e.start.x)*ex+(p.z-e.start.z)*ez
      if(along<0||along>l)continue
      const off=Math.abs((p.x-e.start.x)*ez-(p.z-e.start.z)*ex)
      if(Math.abs(ex*p.dx+ez*p.dz)<.9){assert.ok(off>e.width/2+r,'crossing road '+e.id);continue}
      if(kind==='centre'||kind==='tight'){assert.ok(off<.7||off>=3.7,kind+' '+off);continue}
      if(off<e.width/2+1.3)assert.ok(off-laneOffset(bus,e)>1.25+r,(p.id||p.pier.id)+' and the lane of '+e.id)
    }
  }
  assert.ok(kinds.tight<50&&kinds.centre<9,JSON.stringify(kinds))
})

// Asks the drivers' own code in city-life.js. If this fails after a change to
// the streets or to the way people drive, nothing is wrong with that change:
// run scripts/compile-dhaka-overlays.mjs again, and it finds better places.
test('whoever drives past a pier stays on the road, on one side of it and out of the concrete',()=>{
  const harm=lanes(city),grazed=[],again=', so run scripts/compile-dhaka-overlays.mjs'
  for(const p of supports){
    const h=harm(p.x,p.z),name=p.id||p.pier.id+' leg'
    assert.equal(h.over,0,name+' sends somebody '+h.over.toFixed(1)+' m over the kerb'+again)
    assert.ok(h.jump<leap,name+' throws somebody '+h.jump.toFixed(1)+' m to the side'+again)
    // Two carriageways that overlap on the map leave no room for more.
    if(h.touch>.02){grazed.push(p.number);assert.ok(p.kind==='tight'&&h.touch<.15,name+' '+h.touch.toFixed(2))}
  }
  assert.ok(grazed.length<8,grazed.join())
  // The check itself notices a column in a driving line.
  const e=city.nearby(-3353,-5803,30).find(e=>e.width>=13),l=e.length,at=k=>[(e.start.x+e.end.x)/2+e.dz/l*k,(e.start.z+e.end.z)/2-e.dx/l*k]
  assert.ok([1,-1].some(s=>{const h=harm(...at(s*(e.width/2-2.4)));return h.over||h.jump>leap||h.touch>.02}))
})

test('buses reach every stop beside the line, and nobody waits inside a pier',()=>{
  let near=0
  for(const run of createBusNetwork(city).runs)for(const s of run.stops){
    assert.ok(!closestPier(s.kerb.x,s.kerb.z,2.8),s.name)
    // Eleven metres of bus and the way out, 1.25 m to each side.
    for(let t=-13;t<=7;t+=.5)assert.ok(!closestPier(s.x+s.dx*t,s.z+s.dz*t,1.27+1.25+.2),s.name+' at '+t)
    near+=!!closestPier(s.x,s.z,9)
  }
  assert.ok(near>=3)
})

test('the fast search for piers and for the track agrees with looking at all of them',()=>{
  let seed=7
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let i=0;i<3000;i++){
    const p=alongTrack(random()*trackLength,{}),x=p.x+(random()-.5)*70,z=p.z+(random()-.5)*70,range=1+random()*11
    let best,near=range*range
    for(const q of supports){const d=(q.x-x)**2+(q.z-z)**2;if(d<near){near=d;best=q}}
    assert.equal(closestPier(x,z,range),best)
  }
  for(const p of supports){
    assert.equal(closestPier(p.x,p.z),p)
    assert.equal(city.surface(p.x,p.z),null)
  }
  const line=[];for(let s=0;s<=trackLength;s+=.5)line.push(alongTrack(s,{}))
  for(let i=0;i<250;i++){
    const p=line[Math.floor(random()*line.length)],x=p.x+(random()-.5)*36,z=p.z+(random()-.5)*36
    let d=Infinity
    for(const q of line)d=Math.min(d,Math.hypot(q.x-x,q.z-z))
    const got=trackDistance(x,z,20)
    if(d<19)assert.ok(Math.abs(got-d)<.35,got+' against '+d);else if(d>21)assert.equal(got,Infinity)
  }
  assert.equal(closestPier(5000,5000,12),undefined);assert.equal(trackDistance(5000,5000),Infinity)
})
