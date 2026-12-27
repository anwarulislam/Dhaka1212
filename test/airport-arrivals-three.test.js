import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {compileSite} from '../src/landmark-kit.js'
import {animateTerminalThree,terminalThree} from '../src/airport-three.js'
import {sitesFor} from '../src/landmarks.js'
import {makeCalendar} from '../src/dhaka-calendar.js'
import {createArrivals} from '../src/airport-arrivals.js'
import {createField} from '../src/arrivals-walk.js'
import {createCars} from '../src/arrivals-cars.js'
import {createStage} from '../src/arrivals-stage.js'
import {cngs,doors,slips,third} from '../src/arrivals-plan.js'
import {thirdSigns} from '../src/arrivals-signs.js'
import {createRank} from '../src/arrivals-rank.js'
import {rng} from '../src/human-geometry.js'

// Terminal 3 is open in part: two arrivals a day come out of one door. The
// CNGs that wait outside the canopies of Terminals 1 and 2 are tested here too.
const three=compileSite({id:'terminal-3',w:380,d:190,x:0,z:0,build:terminalThree},false).blocks
const at=(date,time)=>{const [h,m]=time.split(':');return Date.parse(date)/864e5*1440+ +h*60+ +m}
const options={terminal:3,after:1500}

function evening({few=false,date='2026-12-28',time='18:05',seconds=280,each}){
  const field=createField({solid:(x,z,r)=>Math.abs(x)<189&&z<36&&three.height(x,z+third.shift,0,r)!==0}),cars=createCars({dice:rng(1),field})
  const said=[],s=createStage(third,{field,cars,few,options,say:l=>said.push(l)}),start=at(date,time)
  const step=(dt,o)=>{field.gather(dt,null,[]);s.step(dt,o);field.walk(dt);field.settle(dt)}
  s.now=start-55;for(let i=0;i<880;i++)step(.125,{warm:true,hands:0})
  for(let t=0;t<seconds;t+=.05){step(.05,{});each?.(s,field)}
  return {s,field,said,cars}
}
test('Terminal 3: its two flights are met at the rail, and everybody finds a clear way out',()=>{
  for(const [few,date] of [[false,'2026-12-28'],[true,'2026-12-28'],[false,'2026-12-29'],[false,'2027-01-05']]){
    const seen=new Set(),bad=new Set()
    const {s,field,said,cars}=evening({few,date,each(s,field){
      for(const o of s.parties)seen.add(o)
      for(const p of field.folk){
        if(p.inside||p.riding)continue
        if(three.height(p.x,p.z+third.shift,0,.1)!==0)bad.add(p.kind+' in a wall at '+(p.x-third.u).toFixed(1)+'/'+p.z.toFixed(1))
        // The lanes of the shuttle and the places of Runa’s story stay free.
        if(p.z+third.shift>54)bad.add('on the road');if(p.x>-24)bad.add('in front of the main door')
      }
    }})
    assert.deepEqual([...bad],[],date)
    const met=[...seen].filter(o=>o.log.met&&o.log.leave)
    assert.ok(met.length>=3,met.length+' reunions on '+date);for(const o of met)assert.ok(o.log.leave-o.log.met>=10&&o.log.leave-o.log.met<=25,o.kind)
    assert.ok(field.stats.ghosts<=3);assert.equal(cars.size,0);assert.ok(said.length>8)
    assert.deepEqual(Object.keys(s.staff),['guard'])
  }
})
test('Terminal 3: nobody waits there in the morning',()=>{
  const {field}=evening({time:'9:00',seconds:30});assert.equal(field.folk.length,1)
})
test('Terminal 3: signs hang clear of heads, and the glass door opens for whoever comes out',()=>{
  for(const s of thirdSigns())assert.ok(s.y>2.3||s.y<1.4,'a sign at head height '+s.y)
  const moved={},chunk={move:(id,x)=>{moved[id]=x}}
  doors.third=Infinity;animateTerminalThree(chunk,0,80,0);assert.equal(moved['dac-door-80/1'],0)
  doors.third=1;animateTerminalThree(chunk,0,80,0);assert.ok(moved['dac-door-80/1']>3);assert.equal(moved['dac-door80/1'],0)
  doors.third=Infinity
})

// ---- In the game -----------------------------------------------------------
const paint=new Proxy({},{get:(o,k)=>k==='measureText'?()=>({width:50}):o[k]??(()=>paint),set:(o,k,v)=>{o[k]=v;return true}}),realNow=Date.now
test.before(()=>{globalThis.document={createElement:()=>({getContext:()=>paint,firstChild:{},hidden:true}),body:{appendChild(){}},querySelector:()=>null}})
test.after(()=>{delete globalThis.document;Date.now=realNow})
test('the same scene wakes at either terminal, never at both, and keeps the board of the one it is at',()=>{
  Date.now=()=>Date.parse('2026-12-28T02:00:00Z')
  const sites=sitesFor({nearest:(x,z)=>({x,z})}),of=id=>sites.find(s=>s.id===id),scene=new T.Scene(),cam=new T.PerspectiveCamera(58,1.6,.1,500),pages=[]
  const g={settings:{quality:'High',weather:'Dynamic',subtitle:'বাংলা',camera:'Third person'},time:0,cash:900,health:60,pos:new T.Vector3(),yaw:0,camYaw:0,heat:0,seat:null,speed:0,type:'foot',
    calendar:makeCalendar(),ledger:{living:{treats:0}},landmarks:{byId:new Map(sites.map(s=>[s.id,s])),height:()=>0},traffic:{parked:[]},living:{sheet:{open(p){pages.push(typeof p==='function'?p:()=>p)},close(){}}},alert(){},banner(){}}
  g.calendar.skip(0,18.5);g.clock=g.calendar.update(g,0)
  const a=createArrivals(g,scene,cam),stand=(id,p)=>{const w=of(id).world(p);g.pos.set(w.x,0,w.z);g.yaw=g.camYaw=of(id).yaw}
  const run=(seconds,until)=>{for(let t=0;t<seconds;t+=1/30){g.time+=1/30;g.clock=g.calendar.update(g,1/30);cam.position.set(g.pos.x,1.7,g.pos.z);cam.rotation.set(0,g.camYaw,0);cam.updateMatrixWorld();a.update(1/30);if(until?.())return true}}
  stand('terminal-3',[0,45]);run(1);assert.equal(a.awake,true);assert.equal(a.place,'terminal-3');run(8)
  assert.equal(a.working,false);assert.equal(a.stages.length,1);assert.equal(a.farewells,null);assert.equal(a.rank,null)
  assert.ok(a.field.folk.length>=6,a.field.folk.length+' people at half past six')
  // At the rail, between two families.
  const s=third.squeeze[0];stand('terminal-3',[third.u+s.x,s.z+third.shift]);run(.4)
  assert.deepEqual(a.prompt(),['E','Wait at the rail']);a.interact();assert.equal(a.holding,true);assert.deepEqual(a.prompt(),['E','Read the board'])
  a.interact();const page=pages.at(-1)();assert.match(page.area,/Terminal 3/);assert.equal(page.rows.length,2);assert.match(page.rows[0].description+page.rows[1].description,/Bangkok.*Singapore|Singapore.*Bangkok/s)
  a.input('KeyS');assert.equal(a.holding,false)
  assert.ok(run(120,()=>doors.third<1),'somebody comes out');
  // The card always speaks of the canopies, where most people arrive.
  assert.match(a.rows()[0].info,/canopies 1 and 2/)
  stand('airport',[54,24]);run(1.2);assert.equal(a.place,'airport');assert.equal(doors.third,Infinity);run(6);assert.equal(a.stages.length,2)
  stand('terminal-3',[-80,45]);g.calendar.skip(g.time,3);g.clock=g.calendar.update(g,0);run(6)
  a.visitor.board();assert.equal(pages.at(-1)().rows.length,2,'tomorrow’s flights are on the board at night')
  a.reset();assert.equal(scene.children.length,0)
})

// ---- CNGs ------------------------------------------------------------------
test('CNGs stand beside the way out, clear of its lane, and their drivers come and go with the player',()=>{
  const way=slips[1],off=(x,z)=>Math.min(...way.slice(1).map((b,i)=>{const a=way[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),t=Math.max(0,Math.min(1,((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/l/l));return Math.hypot(x-a[0]-(b[0]-a[0])*t,z-a[1]-(b[1]-a[1])*t)}))
  assert.equal(cngs.length,4)
  for(const [i,c] of cngs.entries()){
    const s=Math.sin(c.yaw),k=Math.cos(c.yaw)
    for(const a of [-1.35,1.35])for(const b of [-.82,.82])assert.ok(off(c.x-s*a+k*b,c.z-k*a-s*b)>3.1,'in the lane')
    if(i)assert.ok(Math.hypot(c.x-cngs[i-1].x,c.z-cngs[i-1].z)>3.1);assert.ok(c.x<125&&c.z<58,'outside the plot')
  }
  const field=createField(),root=new T.Group(),said=[],rank=createRank(root,{field,say:l=>said.push(l.bn)}),you={x:54,z:22,on:true}
  const run=t=>{for(let i=0;i<t*10;i++)rank.update(.1,{you,hour:21})}
  run(1);assert.equal(field.folk.length,0);assert.ok(root.children.length>=3);const triangles=root.children.reduce((n,m)=>n+m.count*(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0);assert.ok(triangles<18000,triangles+' triangles')
  you.x=112;you.z=38;run(30);assert.equal(field.folk.length,2);assert.ok(said.length>=1&&said.length<=3)
  you.x=-20;run(2);assert.equal(field.folk.length,0);assert.ok(root.children.every(m=>!m.visible))
  rank.dispose();assert.equal(root.children.length,0)
})
