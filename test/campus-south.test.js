import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {sites as list} from '../src/landmark-du.js'
import {compileSite} from '../src/landmark-kit.js'
import {bell,cast,dayOf,floorOf,fountain,news,others,stallsOpen} from '../src/campus-south-day.js'
import {bazar,benches,rear,stalls} from '../src/campus-south-plan.js'
import {clips,facesFor,holdsFor,speaking} from '../src/campus-south-moves.js'
import {allTalks,seedling,talks,wares} from '../src/campus-south-lines.js'
import {topics,wayOut} from '../src/campus-south-people.js'
import {createCampusSouth} from '../src/campus-south.js'
import {inYard} from '../src/campus-south-bazar.js'
import {benchPlan} from '../src/freedom-seats.js'

const paint=new Proxy({},{get:(o,k)=>k==='measureText'?()=>({width:50}):/Gradient/.test(k)?()=>({addColorStop(){}}):o[k]??(()=>paint),set:(o,k,v)=>{o[k]=v;return true}})
test.before(()=>{globalThis.document={createElement:()=>({getContext:()=>paint,firstChild:{}}),querySelector:()=>null,body:{appendChild(){}}}})
test.after(()=>{delete globalThis.document})
const ordinal=(m,d,y=2027)=>Date.UTC(y,m-1,d)/86400000
const clock=(m,d,minute,more)=>({ordinal:ordinal(m,d),minute,rain:false,eid:false,ramadan:false,boishakh:false,dark:minute<360||minute>1090?1:0,blackout:false,...more})
const byId=new Map(list.map(def=>{
  const c=Math.cos(def.yaw),s=Math.sin(def.yaw),site={...def}
  site.world=([u,v])=>({x:def.x+c*u+s*v,z:def.z-s*u+c*v});site.local=(x,z)=>[c*(x-def.x)-s*(z-def.z),s*(x-def.x)+c*(z-def.z)]
  site.host=site.world(def.meet);site.road=site.world(def.spawn);return [def.id,site]
}))
const ids=['minar','doyel','curzon']
const blocks=Object.fromEntries(ids.map(id=>[id,compileSite(byId.get(id),false).blocks]))
const days=[[1,12],[1,15],[2,19],[2,21],[2,22],[3,26],[7,6]],qualities=['High','Performance']

test('the year of the Shaheed Minar: paint before 21 February, flowers on it, quiet all day',()=>{
  const at=(m,d)=>dayOf(clock(m,d,600))
  assert.ok(at(2,18).painting&&at(2,20).painting&&!at(2,17).painting&&!at(2,21).painting)
  assert.ok(at(2,21).martyrs&&at(2,21).flowers===1&&at(2,22).flowers>0&&at(2,23).flowers===0)
  assert.ok(at(2,21).paint>at(4,8).paint&&at(4,8).paint>at(10,1).paint&&at(10,1).paint>0)
  assert.ok(at(3,1).sun&&at(12,16).sun&&!at(9,6).sun)
  assert.ok(!at(2,21).classes&&!at(1,15).classes&&at(1,12).classes)
  for(let d=0;d<366;d++){const day=dayOf({ordinal:ordinal(1,1)+d});if(day.martyrs||day.at===326||day.at===1216)assert.ok(!day.gowns,'no party on a day of remembrance')}
  const line=cast(clock(2,21,600),'High').filter(g=>g.place==='minar')
  assert.ok(line.every(g=>g.id==='minar-line'||g.id==='minar-order'));assert.equal(line[0].roles.length,15)
  assert.ok(!stallsOpen(clock(2,21,900))&&stallsOpen(clock(2,22,900))&&!stallsOpen(clock(2,22,900,{eid:true})))
  assert.equal(cast(clock(2,21,900),'High').some(g=>g.place==='bazar'),false)
})

test('the painted ground wears off from February to the rains',()=>{
  let last=1
  for(let i=0;i<300;i++){const {paint}=dayOf({ordinal:ordinal(2,21)+i});assert.ok(paint<=last&&paint>=.2);last=paint}
  assert.ok(dayOf({ordinal:ordinal(3,10)}).paint>.7);assert.ok(dayOf({ordinal:ordinal(4,8)}).paint<.44,'only pale rings in April');assert.equal(last,.2)
})

test('the bell only rings on days with classes, and the fountain rests in rain',()=>{
  assert.equal(bell(clock(1,12,598),dayOf(clock(1,12,598))),593);assert.equal(bell(clock(1,15,600),dayOf(clock(1,15,600))),null)
  assert.equal(bell(clock(1,12,635),dayOf(clock(1,12,635))),null);assert.equal(bell(clock(1,12,300),dayOf(clock(1,12,300))),null)
  const f=(minute,more)=>fountain(clock(1,12,minute,more),dayOf(clock(1,12,minute)))
  assert.ok(f(1080)&&!f(1080,{rain:true})&&!f(1080,{blackout:true})&&!f(700)&&!f(120))
})

// Every place and every step of everybody, on ordinary and special days.
test('nobody stands in a wall, on air or in somebody else',()=>{
  const names=facesFor('High');let seen=0
  for(const [m,d] of days)for(const quality of qualities)for(let minute=3;minute<1440;minute+=quality==='High'?29:67)for(const rain of [false,true]){
    const now=clock(m,d,minute,{rain}),standing=[]
    for(const group of cast(now,quality)){
      assert.match(group.id,/^[\w-]+$/)
      for(const role of group.roles){
        const what=[m,d,minute,rain,quality,group.id,role.who].join(' ')
        assert.ok(names.kindOf(role.who)>=0,what)
        const spots=[]
        if(role.walk){const w=role.walk;for(let t=0;t<w.length;t+=1.7)spots.push(w.at(t,{}))}
        else spots.push({u:role.at[0],v:role.at[1],rest:role.rest,hold:role.hold,gait:'walk',y:role.y})
        for(const p of spots){
          seen++
          assert.ok(clips[p.rest],what+' '+p.rest);assert.ok(clips[p.gait],what+' '+p.gait)
          for(const h of [p.hold].flat())assert.ok(!h||holds[h],what+' '+h)
          const y=p.y||floorOf(group.place,p.u,p.v)
          assert.ok(Number.isFinite(p.u+p.v+y),what)
          if(group.place==='bazar'){
            const x=bazar.x+p.u,z=bazar.z+p.v,out=z-rear(x)
            assert.ok(out>-.35&&out<2.55,what+' leaves the pavement '+out.toFixed(2))
            if(p.rest!=='seller')assert.ok(out>.36,what+' walks into the goods '+out.toFixed(2))
            continue
          }
          const ground=blocks[group.place].height(p.u,p.v,y)
          if(/^(step|kerb|bench)/.test(p.rest))continue
          assert.notEqual(ground,null,what+' in a wall at '+p.u.toFixed(1)+' '+p.v.toFixed(1))
          if(ground!==undefined)assert.ok(Math.abs(ground-y)<.24,what+' at '+p.u.toFixed(1)+' '+p.v.toFixed(1)+' is '+y.toFixed(2)+' and the floor '+ground.toFixed(2))
        }
        if(!role.walk)standing.push([group.place,role.at,what])
      }
    }
    for(let i=0;i<standing.length;i++)for(let j=0;j<i;j++)if(standing[i][0]===standing[j][0]){
      const [a,b]=[standing[i][1],standing[j][1]];assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])>.42,standing[i][2]+' / '+standing[j][2])
    }
  }
  assert.ok(seen>20000)
})
const holds=holdsFor()

test('whoever walks goes round those who stand',()=>{
  for(const [m,d] of days)for(const quality of qualities)for(let minute=3;minute<1440;minute+=31)for(const rain of [false,true]){
    const roles=cast(clock(m,d,minute,{rain}),quality).flatMap(g=>g.roles.map(r=>({...r,id:g.id,place:g.place})))
    for(const w of roles)if(w.walk)for(let t=0;t<w.walk.length;t+=.5){
      const p=w.walk.at(t,{})
      for(const s of roles)if(!s.walk&&s.place===w.place)assert.ok(Math.hypot(p.u-s.at[0],p.v-s.at[1])>.5,[m,d,minute,rain,quality,w.id,w.who,'through',s.id,s.who].join(' '))
    }
  }
})

test('hosts, quest scenes and the entrance keep their room',()=>{
  const keep=ids.flatMap(id=>{const {spawn,meet}=byId.get(id);return [[id,...spawn,2.1],[id,...meet,1.05]]})
  for(const [m,d] of days)for(const quality of qualities)for(let minute=3;minute<1440;minute+=31)for(const rain of [false,true])for(const group of cast(clock(m,d,minute,{rain}),quality))for(const role of group.roles)
    for(const [id,u,v,r] of keep)if(id===group.place){
      const spots=role.walk?Array.from({length:Math.ceil(role.walk.length)},(_,t)=>{const p=role.walk.at(t,{});return [p.u,p.v]}):[role.at]
      for(const [a,b] of spots)assert.ok(Math.hypot(a-u,b-v)>r,[m,d,minute,quality,group.id,role.who,'at',a.toFixed(1),b.toFixed(1)].join(' '))
    }
})

test('the line of 21 February keeps its distance and moves on',()=>{
  for(const quality of qualities){
    const {roles}=cast(clock(2,21,600),quality).find(g=>g.id==='minar-line'),{walk}=roles[0]
    let least=Infinity,queue=0,n=0
    for(let t=0;t<walk.length;t+=.5,n++){
      const all=roles.map(r=>walk.at(t+r.phase,{}));queue+=all.filter(p=>p.hold==='bunch'&&!p.walking).length
      for(let i=0;i<all.length;i++)for(let j=0;j<i;j++)least=Math.min(least,Math.hypot(all[i].u-all[j].u,all[i].v-all[j].v))
    }
    assert.ok(least>1.2,quality+' '+least);assert.ok(queue/n>(quality==='High'?4:.5),quality+' waiting '+queue/n)
  }
})

function world({quality='High',m=1,d=12,minute=1020,at='minar',local,rain=false}={}){
  const scene=new T.Scene(),alerts=[],cam=new T.PerspectiveCamera(58,16/9,.1,600),site=byId.get(at)
  const p=local?site.world(local):site.road,saved=[]
  const g={settings:{quality,subtitle:'বাংলা'},time:0,cash:1000,heat:0,seat:null,type:'foot',pos:new T.Vector3(p.x,0,p.z),yaw:site.yaw,camYaw:site.yaw,clock:clock(m,d,minute,{rain}),
    ledger:{living:{visits:{},treats:0}},outings:{bag:{},save(){}},landmarks:{byId,height:()=>0},living:{sheet:{close(){}}},city:{footpaths:{register:()=>()=>{}}},alert:t=>alerts.push(t),saveWallet:()=>saved.push(1)}
  const part=createCampusSouth(g,scene,cam)
  const run=(seconds,each)=>{for(let i=0;i<seconds*20;i++){
    g.time+=.05;g.clock.minute+=.025
    cam.position.set(g.pos.x+Math.sin(g.camYaw)*3,2.2,g.pos.z+Math.cos(g.camYaw)*3);cam.lookAt(g.pos.x-Math.sin(g.camYaw)*8,1.2,g.pos.z-Math.cos(g.camYaw)*8)
    part.update(.05);each?.()
  }}
  return {g,scene,part,run,alerts,saved,cam}
}

test('few enough people for every setting, at every place',()=>{
  for(const quality of qualities)for(const [at,local] of [['minar',[0,10]],['curzon',[0,24]],['doyel',[0,12]],['curzon',[70,64]]]){
    const {g,part,run}=world({quality,at,local,minute:1015}),limit=quality==='High'?20:7;let most=0
    run(12,()=>{most=Math.max(most,part.people.crowd?.size||0)})
    const hosts=others.filter(([id,u,v])=>{const p=byId.get(id).world([u,v]);return Math.hypot(p.x-g.pos.x,p.z-g.pos.z)<58}).length
    assert.ok(most>0&&most+hosts<=limit,[quality,at,most,hosts].join(' '))
    if(quality==='High')assert.ok(most>=9,at+' looks empty with '+most)
    part.people.release()
  }
  // Who else stands there is written down by hand, so compare it with the sites.
  const known=ids.flatMap(id=>[byId.get(id).meet,...compileSite(byId.get(id),false).people.map(p=>[p.x,p.z])].map(([u,v])=>[id,u,v]))
  assert.equal(known.length,others.length)
  for(const [id,u,v] of known)assert.ok(others.some(o=>o[0]===id&&Math.hypot(o[1]-u,o[2]-v)<.2),[id,u,v].join(' '))
})

test('a night leaves one guard, a skip in time never shows people on the way, and far away nothing is left',()=>{
  const {g,part,run}=world({minute:1000,local:[2,12]})
  run(6);assert.ok(part.people.crowd.size>10)
  g.clock.minute=1400;run(1.5);assert.deepEqual([...part.people.active.keys()],['minar-watch']);assert.equal(part.people.crowd.size,1)
  assert.equal(part.people.leaving.length,0)
  g.pos.x+=900;run(3);assert.equal(part.state.people,0);assert.equal(part.people.crowd,null)
  assert.equal(part.calm,false)
})

test('people whose time is over walk away on their feet, and rain sends them to a roof',()=>{
  const {g,part,run}=world({minute:1000,local:[-2,16]});run(5)
  const before=part.people.crowd.size;g.clock.rain=true
  run(1);const leaving=part.people.leaving.length
  assert.ok(before>10&&leaving>4,leaving+' of '+before+' on their way')
  for(const m of part.people.leaving)assert.ok(m.body.path?.length)
  run(60);assert.equal(part.people.leaving.length,0);assert.ok(part.people.crowd.size<=4)
  for(const group of part.people.active.values())for(const m of group)if(m.body)assert.ok([m.body.hold].flat().some(h=>/^brolly/.test(h)))
})

test('shoes stand at the steps while somebody is up at the altar',()=>{
  const {part,run}=world({minute:1000,local:[4,14]});let most=0
  run(8,()=>{most=Math.max(most,part.people.barefoot)});assert.ok(most>=4&&most<=10)
  assert.equal(part.calm,true)
  const feb=world({m:2,d:21,minute:600,local:[-8,14]});feb.run(8);assert.ok(feb.part.people.barefoot>=5)
  assert.equal(feb.part.people.talk,null);assert.equal(feb.part.prompt(),null)
  feb.run(30);assert.equal(feb.part.voice.busy,false,'nobody chats on that day')
})

test('one clay thing and one plant a day, paid once',()=>{
  const {g,part,run,alerts,saved}=world({at:'curzon',minute:700}),clay=stalls.find(s=>s.id==='clay'),plants=stalls.find(s=>s.id==='plants')
  g.pos.set(clay.x-.5,0,clay.z+1.5);part.bazar.update=()=>{};Object.defineProperty(part.bazar,'open',{value:true})
  run(6)
  const ask=part.prompt();assert.match(ask[1],/^Buy .+৳\d+$/)
  const price=+ask[1].match(/\d+$/)[0],ware=wares.find(w=>w.price===price&&ask[1].includes(w.bn));assert.ok(ware)
  part.interact();assert.equal(g.cash,1000-price);assert.equal(g.ledger.living.visits[ware.id],g.clock.ordinal);assert.equal(saved.length,1);assert.match(alerts.at(-1),/1 of 6/)
  part.interact();assert.equal(g.cash,1000-price,'nothing is sold twice');assert.match(part.prompt()[1],/^Look/)
  g.clock.ordinal++;run(3);assert.match(part.prompt()[1],/^Buy/);assert.ok(!part.prompt()[1].includes(ware.bn),'something else the next day')
  g.pos.set(plants.x+3.7,0,plants.z+1.5);run(3);assert.match(part.prompt()[1],new RegExp(seedling.bn))
  g.cash=10;part.interact();assert.equal(g.cash,10);assert.match(alerts.at(-1),/Not enough/)
  g.cash=500;part.interact();assert.equal(g.cash,500-seedling.price)
  g.clock.minute=1390;run(3);assert.equal(part.prompt(),null,'nobody sells at night')
  for(const w of [...wares,seedling])assert.match(w.id,/^[\w-]{1,40}$/)
})

test('a place on the kerb of the altar, and up again with any step',()=>{
  const {g,part,run}=world({minute:1000,local:[-10.3,-13.6]});g.pos.y=1.65;run(4)
  assert.deepEqual(part.prompt(),['E','Sit down']);part.interact();assert.ok(g.seat.living&&g.seat.height===.3)
  assert.equal(part.prompt()[1],'Stand up');assert.ok(!part.input('KeyQ')&&part.input('KeyW'));assert.equal(g.seat,null)
})

test('one card, and it always leads somewhere',()=>{
  const {g,part}=world()
  for(const [m,d] of days)for(let minute=5;minute<1440;minute+=45)for(const rain of [false,true]){
    g.clock=clock(m,d,minute,{rain});const rows=part.rows();assert.equal(rows.length,1);assert.ok(rows[0].info.length<100&&rows[0].tag&&rows[0].name)
    assert.ok(byId.has(news(g.clock).place))
  }
  assert.equal(part.act('campus-south'),true);assert.ok(g.waypoint.landmark);assert.equal(part.act('other'),false)
})

test('every line has a stable name, natural Bangla letters and an English version',()=>{
  const all=allTalks(),seen=new Set()
  for(const l of all){assert.ok(!seen.has(l.id),l.id);seen.add(l.id);assert.match(l.id,/^south-[\w-]+$/);assert.ok(!/[A-Za-z0-9]/.test(l.bn),l.bn);assert.ok(l.en&&l.name&&l.who&&/[A-Za-z]/.test(l.en))}
  assert.ok(all.length>40)
  for(const rest of Object.values(speaking))assert.ok(clips[rest])
  for(const set of Object.values(talks))assert.ok(set.length)
  for(const topic of Object.values(topics))assert.ok(talks[topic],topic)
})

test('the ways out, the benches and the yard are where the buildings leave room',()=>{
  for(const [place,u,v] of [['minar',-8,.5],['minar',9,-14.6],['minar',-14,11],['curzon',14,21],['curzon',-13,21],['curzon',31,6.3],['curzon',0,.5]])
    for(const [a,b] of wayOut(place,u,v)){const y=floorOf(place,a,b);assert.notEqual(blocks[place].height(a,b,y),null,[place,u,v,a,b].join(' '))}
  for(const [u,v] of benches){assert.equal(blocks.curzon.height(u,v,0),null,'a bench stands there');assert.ok(!benchPlan('curzon').some(s=>s.x===u&&s.z===v),'and it is not one for the player')}
  for(const seat of benchPlan('curzon'))assert.equal(blocks.curzon.height(seat.x,seat.z,0),null)
  assert.ok(inYard(100,3500)&&inYard(100,3541)&&!inYard(100,3546)&&!inYard(100,3400))
})
