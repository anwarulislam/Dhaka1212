import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4,Scene} from 'three'
import {freshCity,paper} from './metro-stage.js'
import {alongTrack,metroStations,pierNumber,piers,railHeight,trackLength} from '../src/metro-corridor.js'
import {interval,trains} from '../src/metro-timetable.js'
import {pitch} from '../src/metro-plan.js'
import {complete,waiting,work} from '../src/build-ahead.js'
import {buildBlock,createMetro,leavePier} from '../src/metro.js'
import {stationHall,stationShell} from '../src/metro-station-art.js'
import {paintSigns} from '../src/metro-signs.js'
import {reserveMetro,squares} from '../src/metro-ground.js'
import {stationRooms} from '../src/transit-platform.js'

const city=freshCity(),byId=id=>metroStations.find(s=>s.id===id)
reserveMetro(city)
const wednesday=Date.UTC(2026,11,9)/864e5
const triangles=o=>{let n=0;o.traverse(m=>{if(m.isMesh)n+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3*(m.isInstancedMesh?m.count:1)});return n}
// A street at a place on the line, without a picture.
function street(at,{hour=12,quality='High'}={}){
  const scene=new Scene(),draw=createMetro(scene,null),p=alongTrack(at,{})
  const g={pos:{x:p.x,y:0,z:p.z},settings:{quality},clock:{ordinal:wednesday,minute:hour*60},city,transit:{train:null,visit:null}}
  const run=(seconds,dt=1/30)=>{for(let t=0;t<seconds;t+=dt){g.clock.minute+=dt/2;draw(dt,g);work(1e3,1e3)}}
  // The cars are the first of the shared meshes.
  const cars=scene.children.filter(m=>m.isInstancedMesh)[0]
  const places=()=>Array.from({length:cars.count},(_,i)=>[cars.instanceMatrix.array[i*16+12],cars.instanceMatrix.array[i*16+14]])
  return {scene,g,run,cars,places}
}

test('every part of the line is built from sound numbers and stays inside its budget',()=>{
  let blocks=0
  for(let i=0;i<piers.length;i+=6){
    const p=piers[i],from=i?p.at:0,next=piers[i+6]
    if(!next)break
    const b={first:i,last:i+6,from,to:next.at,...alongTrack((from+next.at)/2,{})},geo=complete(buildBlock(b,city)),{position,normal,color}=geo.attributes
    for(const a of [position,normal,color])for(const v of a.array)if(!Number.isFinite(v))assert.fail('block '+blocks)
    let low=Infinity,high=0
    for(let k=1;k<position.array.length;k+=3){low=Math.min(low,position.array[k]);high=Math.max(high,position.array[k])}
    assert.ok(low>-.6&&high<railHeight((from+next.at)/2)+8,'block '+blocks+' from '+low+' to '+high)
    assert.ok(geo.index.count/3<9000,geo.index.count/3+' triangles');blocks++
  }
  assert.ok(blocks>=100)
})

test('a single pier can be left to somebody else, and comes back',()=>{
  const p=pierNumber(541),i=p.index-p.index%6
  const b={first:i,last:i+6,from:piers[i].at,to:piers[i+6].at,...alongTrack(p.at,{})},count=()=>complete(buildBlock(b,city)).index.count
  const all=count();leavePier(541)
  const less=count();assert.ok(less<all-200,all+' '+less)
  leavePier(541,false);assert.equal(count(),all)
})

test('stations are built near the player, get their hall inside, and are dropped behind',t=>{
  paper(t)
  for(const quality of ['High','Performance']){
    const {scene,g,run}=street(byId('shahbag').at,{quality})
    run(2);assert.equal(waiting(),0)
    const groups=()=>scene.children.filter(o=>o.isGroup),near=groups()
    assert.ok(near.length>=1&&near.length<=2);assert.ok(near.some(o=>o.children.some(c=>c.isGroup)),'hall')
    const n=triangles(scene);assert.ok(n<(quality==='High'?110e3:95e3),quality+' '+n)
    const p=alongTrack(byId('pallabi').at-900,{});g.pos.x=p.x;g.pos.z=p.z;run(2)
    assert.ok(groups().every(o=>!near.includes(o)))
    g.pos.x=5000;g.pos.z=5000;run(1);assert.equal(groups().length,0)
    assert.equal(scene.children.filter(o=>o.isMesh&&!o.isInstancedMesh).length,0,'nothing stays far from the line')
  }
})

test('somebody who travels on while a hall is being built leaves nothing behind and stops nothing',t=>{
  paper(t)
  const {scene,g,run}=street(byId('shahbag').at),home={...g.pos}
  const halls=()=>scene.children.filter(o=>o.name==='metro-station').flatMap(o=>o.children.filter(c=>c.isGroup))
  run(2);assert.equal(halls().length,1)
  // One small step of building per frame, until the hall has been begun.
  const place=new Scene(),slow=createMetro(place,null),station=()=>place.children.find(o=>o.name==='metro-station')
  let n=0
  while(!station()&&n++<9000){slow(1/30,g);work(0,0)}
  for(let i=0;i<4;i++){slow(1/30,g);work(0,0)}
  assert.ok(station()&&!station().children.some(c=>c.isGroup),'the building stands, its hall is not ready')
  // Off to a place without a metro. The hall is finished all the same.
  Object.assign(g.pos,{x:9000,z:9000})
  for(let i=0;i<30;i++){slow(1/30,g);work(1e3,1e3)}
  assert.equal(station(),undefined);assert.equal(waiting(),0)
  // Back again, everything is made anew.
  Object.assign(g.pos,home);for(let i=0;i<30;i++){slow(1/30,g);work(1e3,1e3)}
  assert.ok(station().children.some(c=>c.isGroup),'hall')
  // The red flaps stand at their gates on every visit, not in a heap at 0, 0.
  const red=()=>{let m=null;station().traverse(o=>{if(o.isInstancedMesh&&o.count===10&&o.userData.shared)m=o});return m}
  const spread=()=>{const at=[];for(let i=0;i<10;i++){red().getMatrixAt(i,flapAt);at.push([flapAt.elements[12],flapAt.elements[13]])}return at}
  const flapAt=new Matrix4();assert.equal(new Set(spread().map(String)).size,10);assert.ok(spread().every(([,y])=>y>3),'on the floor of the hall')
  Object.assign(g.pos,{x:9000,z:9000});slow(1/30,g)
})

test('the shared meshes hold every train that can be in sight at once, anywhere and at any moment',()=>{
  let cars=0,ends=0;const clock={ordinal:wednesday,minute:720}
  for(let t=0;t<interval;t+=1.5){
    clock.minute=720+t/2;const all=[],heads=[]
    for(const sign of [1,-1])trains.visible(clock,sign,-200,trackLength+200,m=>{for(let k=0;k<6;k++){
      const s=m+sign*(2.5-k)*pitch;if(s<13||s>trackLength-13)continue
      const p=alongTrack(s,{});all.push(p);if(k===0||k===5)heads.push(p)
    }})
    for(let s=0;s<trackLength;s+=140){
      const p=alongTrack(s,{}),near=q=>(q.x-p.x)**2+(q.z-p.z)**2<355**2
      cars=Math.max(cars,all.filter(near).length);ends=Math.max(ends,heads.filter(near).length)
    }
  }
  const pools=[];createMetro({add:o=>pools.push(o),remove(){}},null)
  const [body,window,nose,beam]=pools.map(o=>o.instanceMatrix.count)
  assert.ok(cars>=18&&cars<=Math.min(body,window),cars+' cars');assert.ok(ends<=Math.min(nose,beam),ends+' ends')
})

test('a train in sight never vanishes, and none appears out of nothing',t=>{
  paper(t)
  // Half way between two stations, from before the last train until later.
  const at=(byId('agargaon').at+byId('bijoy-sarani').at)/2,{g,run,places,cars}=street(at,{hour:22+13/60})
  const from=p=>Math.hypot(p[0]-g.pos.x,p[1]-g.pos.z)
  let before=null,most=0,empty=false
  run(.1)
  for(let i=0;i<900;i++){
    run(.19,.1);const now=places();most=Math.max(most,now.length)
    if(before){
      // Compared by the nearest car in the other picture. 22 m/s for .2 s.
      for(const [a,b] of [[before,now],[now,before]])for(const p of a){
        const d=Math.min(...b.map(q=>Math.hypot(p[0]-q[0],p[1]-q[1])),Infinity)
        assert.ok(d<20||from(p)>200,'a car '+from(p).toFixed(0)+' m away came or went')
      }
    }
    before=now;empty=!cars.count
  }
  assert.ok(most>=6);assert.ok(empty,'the line is quiet after the last train')
  // In the middle of the day a new place shows its trains at once.
  g.clock.minute=720;let some=0
  for(let i=0;i<40;i++){g.clock.minute+=3;run(.05);some+=cars.count>0}
  assert.ok(some>15&&some<=40,some+' of 40 looks')
})

test('the passenger’s own train replaces the one of the timetable in that direction only',t=>{
  paper(t)
  const s=byId('shahbag'),{g,run,cars}=street(s.at)
  g.transit.train={sign:1,at:s.at+5000,car:3,exterior:true,open:0,drawn:false,side:1,station:null};run(.2)
  let south=0
  for(let i=0;i<60;i++){g.clock.minute+=2.7;run(.05);south+=Array.from({length:cars.count},(_,k)=>k).some(k=>{
    const x=cars.instanceMatrix.array[k*16+12],z=cars.instanceMatrix.array[k*16+14],p=alongTrack(s.at,{})
    return ((x-p.x)*p.dz-(z-p.z)*p.dx)*1>.5&&Math.hypot(x-p.x,z-p.z)<60
  })}
  assert.equal(south,0)
})

test('every station front carries its own name in both languages, and its exits their letters',t=>{
  const said=[]
  const old=globalThis.document,add={addColorStop(){}}
  const pen=new Proxy({},{get:(o,k)=>k in o?o[k]:k==='fillText'?s=>said.push(String(s)):k==='measureText'?s=>({width:String(s).length*10}):String(k).startsWith('create')?()=>add:()=>{},set:(o,k,v)=>{o[k]=v;return true}})
  globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>pen})}
  t.after(()=>{if(old)globalThis.document=old;else delete globalThis.document})
  for(const s of metroStations){
    said.length=0;complete(paintSigns(s,[0,2]))
    const text=said.join(' ')
    assert.ok(text.includes(s.bn),s.id);assert.ok(text.includes(s.name),s.id)
    assert.ok(/ক/.test(text)&&/খ/.test(text)&&/\bA\b/.test(text)&&/\bB\b/.test(text),s.id+' letters')
  }
})

test('a station costs about as much as a landmark, and less on Performance',()=>{
  for(const s of metroStations){
    const {plan}=stationRooms(s),free=squares(city,s),size=kit=>Object.values(kit).reduce((n,b)=>n+b.i.length/3,0)
    const high=size(complete(stationShell(plan,s.level,false,free))),low=size(complete(stationShell(plan,s.level,true,free)))
    assert.ok(high<24000&&low<17000&&low<high*.85,s.id+' '+high+' '+low)
    const hall=size(complete(stationHall(plan,s.level))),plain=size(complete(stationHall(plan,s.level,true)))
    assert.ok(hall<5600&&plain<3800,s.id+' '+hall+' '+plain)
  }
})
