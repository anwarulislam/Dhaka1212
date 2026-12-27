import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {readCity} from '../src/city.js'
import {sitesFor} from '../src/landmarks.js'
import {compileSite} from '../src/landmark-kit.js'
import {makeCalendar} from '../src/dhaka-calendar.js'
import {readLiving,shiftLiving} from '../src/living-state.js'
import {clipAt,createProgrammeClock,dayPlan,doorstep,isAct,lineAt,modeOf,nightFrom,pace,publicHours} from '../src/programme-clock.js'
import {correction,createPlayer} from '../src/programme-player.js'
import {footing,open,roomView,seatNear,seatedView,soundAt,speakerView,underVault,within,zoneOf} from '../src/tsc-house.js'
import {createPerson,fillSeats,lookOf,onChair,spotOf,turnout,wayIn,wayOut} from '../src/hall-crowd.js'
import {crowdOutside,hours} from '../src/tsc-adda.js'
import {cart,forecourt,gate,hall,seatById,seating,seats,stage,toPlot,tong,vault} from '../src/du-plan.js'

const site=sitesFor(readCity(JSON.parse(readFileSync('public/dhaka/streets.json')))).find(s=>s.id==='tsc')
const {blocks}=compileSite(site,false)
const act=(id,seconds,kind='debate')=>({id,kind,seconds,bn:id,en:id,
  clips:[{id:id+'-1',seconds:seconds/2},{id:id+'-2',seconds:seconds/2}],lines:[{at:1,to:4,who:'a',bn:'এক',en:'One'},{at:9,to:12,who:'b',bn:'দুই',en:'Two'}]})
const library=[act('a',170),act('b',190,'lecture'),act('c',150,'rehearsal'),act('d',200,'forum'),act('x',40,'changeover'),act('y',34,'changeover'),act('n',60,'night')]
const clock=(ordinal,minute,flags={})=>({ordinal,minute,...flags})

test('the usher only promises a start that is near, on every kind of day',()=>{
  const programme=createProgrammeClock(library)
  for(const flags of [{},{friday:true},{ramadan:true},{eid:true}]){
    const said=new Set()
    for(let m=581;m<1330;m++){
      const s=programme.now(clock(40,m,flags),35),says=doorstep(s,m);said.add(says)
      if(says==='soon'&&!(s.slot&&isAct(s.slot.item)))assert.ok(s.next&&s.next.start-m<=6,JSON.stringify(flags)+' '+m)
      if(says==='act')assert.ok(isAct(s.slot.item))
      if(says==='over')assert.ok(!s.next)
    }
    for(const says of ['act','soon','over'])assert.ok(said.has(says),says)
  }
  const friday=programme.now(clock(40,700,{friday:true}),35)
  assert.equal(doorstep(friday,700),'early')
})
test('the hall has a full day of talks with a break before each',()=>{
  const plan=dayPlan(5,{},library),acts=plan.filter(s=>isAct(s.item))
  assert.equal(plan[0].start,600)
  assert.equal(plan[0].item.kind,'changeover')
  for(const [i,s] of plan.entries()){
    assert.equal((s.end-s.start)*pace,s.item.seconds)
    if(i&&s.item.kind!=='night')assert.equal(s.start,plan[i-1].end)
    if(isAct(s.item))assert.equal(plan[i-1].item.kind,'changeover')
  }
  // The last talk may run late. The hall closes when it is over.
  assert.ok(acts.at(-1).start<=publicHours()[0][1]+20&&acts.at(-1).end<1380)
  assert.equal(plan.at(-1).item.kind,'night');assert.ok(plan.at(-1).start>=Math.max(nightFrom,acts.at(-1).end))
  // Every talk is on the board within a day or two, in another order each day.
  assert.equal(new Set(acts.map(s=>s.item.id)).size,4)
  const first=n=>dayPlan(n,{},library).find(s=>isAct(s.item)).item.id
  assert.equal(new Set([0,1,2,3,4,5,6,7].map(first)).size,4)
  for(let n=0;n<9;n++)assert.notEqual(first(n),first(n+1))
})
test('somebody says hello once a day, and the board already names the first talk',()=>{
  const hello=act('hello',17,'welcome'),all=[...library,hello]
  for(const day of [{},{friday:true},{ramadan:true}]){
    const plan=dayPlan(5,day,all)
    assert.equal(plan[0].item,hello);assert.equal(plan[0].start,publicHours(day)[0][0]);assert.equal(plan.filter(s=>s.item===hello).length,1)
    assert.deepEqual(plan.filter(s=>isAct(s.item)).map(s=>s.item.id),dayPlan(5,day,library).filter(s=>isAct(s.item)).map(s=>s.item.id))
  }
  const talks=createProgrammeClock(all),now=talks.now(clock(5,601),0)
  assert.equal(now.slot.item,hello);assert.ok(isAct(now.next.item));assert.ok(isAct(talks.now(clock(5,540),0).next.item))
})
test('Jumma, iftar and Eid move the hours',()=>{
  const starts=flags=>dayPlan(3,flags,library).filter(s=>isAct(s.item)).map(s=>s.start)
  assert.ok(Math.min(...starts({friday:true}))>=870)
  assert.ok(Math.min(...starts({eid:true}))>=960)
  assert.ok(!starts({ramadan:true}).some(m=>m>1020&&m<1170),'nothing begins at iftar')
  assert.ok(starts({ramadan:true}).some(m=>m>1170))
})
test('two play seconds make one game minute, and any time of day lands on the right word',()=>{
  const talks=createProgrammeClock(library),plan=dayPlan(5,{},library)[1]
  const at=m=>({...talks.now(clock(105,m),100)})
  assert.equal(at(plan.start+10).t,20)
  assert.equal(at(plan.start+10).slot.item.id,plan.item.id)
  // Early, between sessions and at night there is always something to announce.
  assert.equal(at(300).slot,null);assert.equal(at(300).next.item.kind!=='changeover',true)
  assert.equal(at(1420).slot,null)
  // The calendar of the game agrees with it. One day lasts 48 minutes.
  const calendar=makeCalendar(Date.UTC(2026,3,8,6)),g={time:0,settings:{weather:'Dynamic',festival:'None'}}
  calendar.skip(0,14);const a=calendar.update(g,0)
  g.time=60;const b=calendar.update(g,60)
  assert.ok(Math.abs((b.minute-a.minute)*pace-60)<1e-6)
})
test('a clip changes on the second and a line leaves with its speaker',()=>{
  const [item]=library
  assert.equal(clipAt(item,84.9).clip.id,'a-1');assert.equal(clipAt(item,84.9).next.id,'a-2')
  assert.equal(clipAt(item,85).clip.id,'a-2');assert.equal(clipAt(item,85).offset,0)
  assert.equal(lineAt(item,.5),null);assert.equal(lineAt(item,2).bn,'এক')
  assert.equal(lineAt(item,4.2).bn,'এক');assert.equal(lineAt(item,6),null);assert.equal(lineAt(item,10).bn,'দুই')
})
test('a saved visitor comes back to the same talk, also on a Friday',()=>{
  const wednesday=Math.floor(Date.UTC(2026,3,8)/86400000),talks=createProgrammeClock(library)
  const saved={v:1,base:wednesday-4,talk:null,march:{}}
  const before={...talks.now(clock(wednesday,700),saved.base)}
  saved.talk={id:before.slot.item.id,at:Math.floor(before.t),day:wednesday,minute:700,mode:before.mode}
  const life=readLiving(JSON.parse(JSON.stringify(saved)))
  assert.deepEqual(life.talk,saved.talk)
  shiftLiving(life,2)                                  // closed for two nights
  const friday=clock(wednesday+2,700,{friday:true})
  const after=talks.now(friday,life.base,life.talk)
  assert.equal(after.slot.item.id,before.slot.item.id);assert.equal(after.t,before.t)
  // The next day follows its own hours again.
  assert.equal(talks.now(clock(wednesday+2,700,{friday:true}),life.base,{...life.talk,day:1}).slot,null)
  assert.equal(modeOf({friday:true,eid:true}),5)
})
test('old and damaged saves open with an empty campus diary',()=>{
  for(const raw of [undefined,null,7,'x',{v:99,base:4},{talk:{id:'<b>'},heard:[1],visits:'no',votes:{a:{}},treats:-3}]){
    const s=readLiving(raw)
    assert.equal(s.talk,null);assert.deepEqual(s.votes,{});assert.equal(s.treats,0);assert.equal(s.v,1)
  }
  shiftLiving(null,3)
})

test('each part of the grounds knows its own sound',()=>{
  assert.equal(zoneOf(0,0,.3),'hall');assert.equal(zoneOf(0,-12,.95),'stage')
  assert.equal(zoneOf(0,hall.inner+1,.6),'foyer');assert.equal(zoneOf(2,hall.gable+2),'porch')
  assert.equal(zoneOf(0,0,12),'away')
  const at=(x,z,yaw=0)=>soundAt(zoneOf(x,z,.3),x,z,yaw,{})
  const front=at(0,-6),back=at(0,12),foyer=at(0,hall.inner+1.5),lawn=at(4,hall.gable+12)
  assert.ok(front.left>back.left&&back.left>foyer.left&&foyer.left>lawn.left)
  assert.ok(back.room>front.room,'the back of the hall is roomier')
  assert.ok(back.tone>foyer.tone&&foyer.tone>lawn.tone,'doors and walls take the highs')
  assert.equal(front.horn,0);assert.ok(lawn.horn>0)
  // Radio and traffic step back inside and return outside.
  assert.ok(front.quiet<.2&&front.hush<.2);assert.equal(lawn.hush,1)
  // Left and right follow the head.
  const facing=at(0,-7),turned=at(0,-7,Math.PI)
  assert.ok(facing.panL<0&&facing.panR>0);assert.ok(turned.panL>0&&turned.panR<0)
  // Out on the avenue there is nothing left of it.
  const [far]=[soundAt('street',90,90,0,{})]
  assert.ok(far.level<.002)
})

test('a visitor drops into the free seat they walk up to',()=>{
  const free=new Set(seats.map(s=>s.id)),s=seatById.get('r5-9'),[x,z]=footing(s)
  assert.equal(seatNear(x,z,0,id=>free.has(id)).id,s.id)
  free.delete(s.id)
  const other=seatNear(x,z,0,id=>free.has(id))
  assert.ok(other&&other.id!==s.id&&Math.abs(other.n-s.n)<=2)
  assert.equal(seatNear(x,z,0,()=>false),null)
  assert.equal(seatNear(0,hall.stage.back+1,0,()=>true),null,'no seats on the stage')
  // From the middle aisle the row they look into, past the people in it.
  const taken=new Set(['r7-13','r7-14','r7-15']),row=seatById.get('r7-13')
  assert.equal(seatNear(0,row.z-.3,-Math.PI/2,id=>!taken.has(id)).id,'r7-16')
  assert.ok(seatNear(0,row.z-.3,Math.PI/2,()=>true).n<=12)
  for(const q of seats){
    const [a,b]=footing(q),[u,v]=toPlot(a,b)
    assert.notEqual(blocks.height(u,v,q.y),null,'stuck after '+q.label)
  }
})
test('the seated camera stays inside the hall from every seat',()=>{
  for(const s of seats)for(let turn=-3;turn<=3;turn+=.75)for(const tilt of [-.3,0,.5]){
    const {eye}=seatedView(s,turn,tilt,{})
    assert.ok(Math.abs(eye[0])<=hall.wall-.3&&eye[2]>hall.stage.front&&eye[2]<hall.inner-.1,s.label+' '+eye)
    assert.ok(eye[1]>s.y+1.3)
  }
  for(const place of ['lectern','left','right','stand','panel1','panel4','floor'])for(const portrait of [false,true])
    assert.ok(open(...(({eye})=>[eye[0],eye[2]])(speakerView(spotOf(place),3,portrait,{}))),place)
  for(let t=0;t<160;t+=7){const {eye}=roomView(t,false,{});assert.ok(open(eye[0],eye[2]))}
  assert.equal(open(hall.wall+.2,0),false);assert.equal(open(5,hall.inner),false);assert.equal(open(hall.doors.inner[0].x,hall.inner),true)
})

test('the camera behind a visitor on foot stays under the vault',()=>{
  for(let x=-14;x<=14;x+=.5)for(const y of [1,2.3,6,12]){
    const p=underVault({x,y,z:0})
    assert.ok(Math.abs(p.x)<hall.wall&&p.y<vault(p.x)-.15,`${x},${y}`)
    if(Math.abs(x)<8&&y===2.3)assert.deepEqual([p.x,p.y],[x,y])
  }
})

test('the audience has a seat each and a clear way in and out',()=>{
  for(const kind of ['debate','lecture','rehearsal','film'])assert.ok(turnout(kind,'Performance')<=turnout(kind,'High'))
  const list=fillSeats(turnout('debate','High'),31)
  assert.equal(new Set(list.map(s=>s.id)).size,list.length)
  assert.deepEqual(fillSeats(60,8).map(s=>s.id),fillSeats(60,8).map(s=>s.id))
  const walk=(path,name,y)=>{
    for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1],[x,z]=path[i],n=Math.ceil(Math.hypot(x-a,z-b)/.3)
      for(let k=0;k<=n;k++){
        const [u,v]=toPlot(a+(x-a)*k/n,b+(z-b)*k/n),h=blocks.height(u,v,y)
        assert.notEqual(h,null,name+' walks into something at '+u.toFixed(1)+','+v.toFixed(1));y=h
      }
    }
  }
  // Skip the last metre over the plot edge, which belongs to the street.
  for(const id of ['r1-1','r1-9','r6-16','r9-8','r12-24','r16-12'])walk(wayOut(seatById.get(id)).slice(1,-1),id,seatById.get(id).y)
  assert.ok(wayIn(seatById.get('r3-3')).length>5)
})
test('a speaker takes a microphone in the hand when the power goes',()=>{
  const world=new T.Group(),run=(p,talk,seconds)=>{for(let i=0;i<seconds*60;i++)p.update(1/60,i/60,talk)}
  const held=p=>!!p.actor.getObjectByName('Hand microphone')
  const speaker=place=>{const p=createPerson(world,'test '+place,lookOf('test',true));p.mic=true;p.place(spotOf(place));return p}
  for(const place of ['lectern','left','panel2']){
    const p=speaker(place)
    run(p,1,1);assert.equal(held(p),false,place+' has a microphone on a stand')
    p.cut=true;run(p,1,1);assert.equal(held(p),true,place)
    const m=p.actor.getObjectByName('Hand microphone').position
    assert.ok(m.y>.95&&m.y<1.5&&m.z<-.1,place+' holds it to the mouth: '+m.toArray())
    run(p,0,2);assert.equal(held(p),false,place+' hands it on')
    p.dispose()
  }
  const stand=speaker('stand');run(stand,0,1);assert.equal(held(stand),true);stand.go([[0,-9]]);run(stand,0,.2);assert.equal(held(stand),false)
  const asks=speaker('floor');run(asks,0,1);assert.equal(held(asks),false);run(asks,1,2);assert.equal(held(asks),true)
  for(const p of [stand,asks])p.dispose()
  assert.equal(world.children.length,0)
})

test('the stalls keep their hours, their corner and a place for the visitor',()=>{
  const quiet=crowdOutside({minute:700},'High'),busy=crowdOutside({minute:1080},'High'),rain=crowdOutside({minute:1080,rain:true},'High'),light=crowdOutside({minute:1080},'Performance')
  assert.ok(busy.queue>quiet.queue&&rain.queue===0&&rain.eaters===0&&light.queue+light.eaters+light.adda<=5)
  assert.ok(hours.food[0]<hours.food[1]&&hours.tea[0]<hours.tea[1])
  assert.ok(cart.stools.length>=4&&tong.stools.length>=6)
  for(const [u,v] of [...cart.stools,...tong.stools,...cart.queue]){
    assert.ok(v>gate.v,'off the paved corner')
    assert.ok(Math.abs(blocks.height(u,v,0)-forecourt.y)<.01)
  }
})

// A stand-in for the browser's sound, enough to see what the player asks of it.
function fakeSound(){
  const media=[],param=()=>({value:0,setTargetAtTime(v){this.value=v}})
  const node=()=>({gain:param(),pan:param(),frequency:param(),Q:param(),delayTime:param(),connect(to){return to},getFloatTimeDomainData(a){a.fill(0)}})
  const ctx={sampleRate:8000,currentTime:0,createBuffer:(c,n)=>({getChannelData:()=>new Float32Array(n)})}
  for(const k of ['Gain','StereoPanner','BiquadFilter','Analyser','Convolver','Delay','MediaElementSource'])ctx['create'+k]=node
  globalThis.document={hidden:false}
  globalThis.Audio=class{
    constructor(){Object.assign(this,{currentTime:0,playbackRate:1,paused:true,readyState:4,duration:100,on:{}});media.push(this)}
    addEventListener(k,f){this.on[k]=f}
    removeAttribute(){this.src=''}
    load(){} pause(){this.paused=true} play(){this.paused=false;return Promise.resolve()}
  }
  return {media,mixer:{ctx,bus:node(),shows:new Set()}}
}
test('the hall microphone follows the calendar through mute, skips and a pause',()=>{
  const {media,mixer}=fakeSound(),now={clip:'a-1',offset:12,left:70,next:'a-2',frozen:false}
  const player=createPlayer(mixer,{where:out=>Object.assign(out,now)}),[show]=mixer.shows
  const loud={voices:80,volume:70,mute:false},place={left:.5,right:.5,panL:0,panR:0,horn:0,hornPan:0,room:.1,tone:9000,level:.5,quiet:.1,hush:.1}
  show.mix(loud,true)
  assert.equal(media.length,0,'far away nothing is loaded')
  player.place(place);show.mix(loud,true)
  assert.equal(media[0].src.endsWith('audio/tsc/a-1.mp3'),true);assert.equal(media[0].currentTime,12);assert.equal(media[0].paused,false)
  assert.equal(show.quiet,.1)
  // Small drift is pulled in by speed. A muted visitor comes back to now.
  now.offset=media[0].currentTime+.2;show.mix(loud,true);assert.ok(media[0].playbackRate>1&&media[0].currentTime===12)
  show.mix({...loud,mute:true},true);assert.equal(media[0].paused,true)
  now.offset=40;show.mix(loud,true);assert.equal(media[0].currentTime,40);assert.equal(media[0].paused,false)
  now.frozen=true;show.mix(loud,true);assert.equal(media[0].paused,true)
  show.mix(loud,false);assert.equal(media[0].paused,true)
  // The next clip waits on the other deck and takes over without a load.
  Object.assign(now,{frozen:false,offset:80,left:5});show.mix(loud,true)
  assert.equal(media[1].src.endsWith('a-2.mp3'),true);assert.equal(media[1].paused,true)
  Object.assign(now,{clip:'a-2',offset:0,left:85,next:null});show.mix(loud,true)
  assert.equal(media[0].paused,true);assert.equal(media[1].paused,false)
  // A broken file stays silent for a while and does not stop the evening.
  media[1].on.error();show.mix(loud,true);assert.equal(media[1].paused,true);assert.equal(player.failed,true)
  player.dispose();assert.equal(mixer.shows.size,0)
  delete globalThis.Audio;delete globalThis.document
})
test('drift is corrected gently unless it is a jump',()=>{
  assert.deepEqual(correction(0),{seek:false,rate:1})
  assert.ok(correction(.2).rate>1&&correction(-.2).rate<1&&!correction(.2).seek)
  assert.equal(correction(3).seek,true);assert.equal(correction(-3).seek,true)
})
test('no scarf hangs through the back of a chair',()=>{
  const at=(...p)=>new T.BufferAttribute(new Float32Array(p.flat()),3),rows=[[0,.55,.29],[0,.8,.4],[0,1.2,.3],[0,.6,-.2],[0,.3,.35]]
  const g=new T.BufferGeometry();g.setAttribute('position',at(...rows));g.setAttribute('lifted',at(...rows));onChair(g)
  // The slats of the model lie at 0.206 m half a metre up and at 0.274 m at 0.8.
  for(const name of ['position','lifted']){
    const p=g.attributes[name];assert.ok(p.getZ(0)<=.2&&p.getZ(1)<=.26);assert.ok(Math.abs(p.getZ(2)-.3)<1e-6&&Math.abs(p.getZ(3)+.2)<1e-6&&Math.abs(p.getZ(4)-.35)<1e-6)
  }
})
