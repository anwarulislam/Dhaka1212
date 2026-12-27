import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {readCity} from '../src/city.js'
import {sitesFor} from '../src/landmarks.js'
import {compileSite} from '../src/landmark-kit.js'
import {createAdda} from '../src/tsc-adda.js'
import {circles,ends,lawnPlan,main,stand,table} from '../src/tsc-lawn.js'
import {createProgrammeClock} from '../src/programme-clock.js'
import {boards,hall,toHall} from '../src/du-plan.js'

const paint=new Proxy({},{get:(o,k)=>k==='measureText'?()=>({width:50}):o[k]??(()=>paint),set:(o,k,v)=>{o[k]=v;return true}})
test.before(()=>{globalThis.document={createElement:()=>({getContext:()=>paint}),querySelector:()=>null}})
test.after(()=>{delete globalThis.document})
const {blocks}=compileSite(sitesFor(readCity(JSON.parse(readFileSync('public/dhaka/streets.json')))).find(s=>s.id==='tsc'),false)
const solid=(u,v,r=.2)=>blocks.height(u,v,0,r)===null
const act=(id,seconds,kind='debate')=>({id,kind,seconds,bn:id,en:id,clips:[{id,seconds}],lines:[{at:1,to:4,who:'a',bn:'এক',en:'One'}]})
const library=[act('a',170),act('b',190,'lecture'),act('c',150,'rehearsal'),act('x',40,'changeover'),act('y',34,'changeover'),act('n',60,'night')]
function world(quality='High',minute=1080,cam=null){
  const site={yaw:0,world:([u,v])=>({x:u,z:v}),local:(x,z)=>[x,z]},scene=new T.Scene(),alerts=[],pages=[],voice={busy:false,speaking:null,said:[],say(l){this.said.push(l)},stop(){}}
  const g={type:'foot',settings:{quality,subtitle:'বাংলা'},time:0,cash:900,health:60,pos:new T.Vector3(0,0,34),yaw:0,camYaw:0,heat:0,seat:null,
    clock:{minute,ordinal:12,rain:false,ramadan:false,dark:0},ledger:{living:{treats:0}},landmarks:{height:()=>0},living:{sheet:{open(p){pages.push(p)},close(){}}},alert:t=>alerts.push(t),clearKeys(){}}
  const adda=createAdda(g,scene,site,{voice,cam}),talks=createProgrammeClock(library),bills=[]
  const run=(seconds,each)=>{for(let i=0;i<seconds*20;i++){g.time+=.05;g.clock.minute+=.025;adda.update(.05,{state:talks.now(g.clock,0),within:false,bill:()=>bills.push(1)});each?.()}}
  return {g,adda,run,alerts,voice,scene,talks,bills,lawn:adda.lawn}
}

test('every way over the campus is open ground, and so is every place on the grass',()=>{
  const along=(points,name)=>{for(let i=1;i<points.length;i++)for(let k=0;k<=40;k++){
    const [a,b]=points[i-1],[c,d]=points[i],u=a+(c-a)*k/40,v=b+(d-b)*k/40;assert.ok(!solid(u,v),name+' '+u.toFixed(1)+' '+v.toFixed(1))}}
  for(let s=0;s<=main.length;s+=.4)for(const o of [-1,0,1]){const p=main.at(s,o*(main.half(s)-.27));assert.ok(!solid(p.x,p.z),'main '+s.toFixed(1)+' '+o)}
  for(const e of ends){along([...e.path,e.join],e.id);assert.ok(main.near(...e.join).d<.6,e.id)}
  for(const c of circles){for(const s of c.seats)assert.ok(!solid(...s,.3),c.id);along([c.seats[1],...c.dry],c.id)}
  // The last steps lead through the open front door of the hall.
  const [x,z]=toHall(...main.points.at(-1));assert.ok(Math.abs(x)<hall.doors.street[0].w/2&&z<hall.gable&&z>hall.inner)
  assert.ok(!solid(table.u,table.v)&&stand.every(s=>!solid(s.u,s.v)))
})

test('students cross the lawn to the next programme and nobody walks through a wall',()=>{
  const {g,lawn,run,talks}=world();let bound=0,most=0,arrived=0,before=new Set()
  // Two minutes before the next act until it has begun.
  const slot=talks.now(g.clock,0).next;g.clock.minute=slot.start-62
  run(150,()=>{
    const people=lawn.flow.list.map(m=>m.p),now=new Set(people.filter(p=>p.bound))
    bound=Math.max(bound,now.size);most=Math.max(most,lawn.count)
    for(const p of before)if(!now.has(p)){const [x,z]=toHall(p.x,p.z);assert.ok(Math.abs(x)<1.8&&z<hall.gable,'left at '+p.x+' '+p.z);arrived++}
    before=now
    for(const p of people)assert.ok(!solid(p.x,p.z,.12),'inside something at '+p.x.toFixed(2)+' '+p.z.toFixed(2))
  })
  assert.ok(bound>=6,bound+' on their way');assert.ok(arrived>=6,arrived+' arrived');assert.ok(most<=34,most+' people')
})

test('the grass fills in the afternoon, empties into the arcade in the rain and fills again',()=>{
  const {g,lawn,run}=world('High',940);run(20)
  const sitting=()=>lawn.seats.filter(q=>!q.dry&&!q.p.path)
  assert.equal(sitting().length,14);assert.ok(lawn.seats.some(q=>q.role==='strums')&&lawn.seats.some(q=>q.role==='reads'))
  assert.ok(lawn.seats.every(q=>q.i>0),'one place stays free')
  g.clock.rain=true;run(45)
  assert.equal(sitting().length,0);assert.ok(lawn.seats.every(q=>!q.p.path&&(Math.abs(q.p.x)<6.4&&Math.abs(q.p.z)<5||q.p.z<-52)),'everybody has a roof')
  g.clock.rain=false;run(110);assert.ok(sitting().length>=10,sitting().length+' came back')
  const few=lawnPlan({minute:1080},'Performance'),night=lawnPlan({minute:1300},'High')
  assert.deepEqual(few.seated,{elm:3});assert.ok(few.most<=9);assert.deepEqual(night.seated,{});assert.equal(night.handbills,false)
})

test('a visitor sits down on the grass, takes a handbill and bumps into nobody',()=>{
  const {g,adda,run,voice,bills,lawn}=world();run(20)
  const [u,v]=circles[0].seats[0];g.pos.set(u+.5,0,v);run(.2)
  assert.match(adda.prompt()[1],/grass/);assert.ok(!adda.blocked(u+.5,v)&&adda.blocked(...circles[0].seats[1]))
  adda.interact();assert.equal(g.seat.adda,'lawn');assert.equal(g.seat.height,0);assert.ok(!adda.blocked(g.pos.x,g.pos.z))
  run(20);assert.ok(voice.said.length>0,'they talk')
  assert.ok(adda.input('KeyE'));assert.equal(g.seat,null)
  g.pos.set(table.u+1.1,0,table.v);run(.2);assert.match(adda.prompt()[1],/handbill/);adda.interact();assert.equal(bills.length,1)
  assert.ok(adda.blocked(table.u,table.v))
  adda.release();assert.equal(lawn.seats.length,0)
})

test('nobody appears or leaves where the camera looks',()=>{
  const cam=new T.PerspectiveCamera(60,1.6,.1,400);cam.position.set(0,3,40);cam.lookAt(0,1,0);cam.updateMatrixWorld()
  const {lawn,run}=world('High',1080,cam),known=new Map();run(6)
  for(const m of [...lawn.flow.list])known.set(m.p,1)
  run(90,()=>{for(const {p} of lawn.flow.list)known.set(p,1)})
  assert.ok(known.size>4)
})

test('the waiting rickshaws leave the programme board in view from the road',()=>{
  const b=boards.find(b=>b.id==='gate')
  for(const u of [-2,0,2,4,6])for(const v of [50,46,42])for(let i=0;i<=10;i++)for(let t=0;t<=1;t+=.01){
    const x=u+(b.u+(i/10-.5)*b.w-u)*t,z=v+(b.v-v)*t
    for(const s of stand){const c=Math.cos(s.yaw),n=Math.sin(s.yaw);assert.ok(Math.abs((x-s.u)*c-(z-s.v)*n)>.6||Math.abs((x-s.u)*n+(z-s.v)*c)>1.2,`from ${u} ${v}`)}
  }
})
