import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {sites as list} from '../src/landmark-du.js'
import {compileSite} from '../src/landmark-kit.js'
import {bell,cast,dayOf,floorOf,lesson,libraryOpen,news,others,playing,teaOpen} from '../src/campus-west-day.js'
import {arts,charukala,hakim,library,pupil} from '../src/campus-west-plan.js'
import {clips,facesFor,holdsFor,speaking} from '../src/campus-west-moves.js'
import {allLines,boardOf,notices,talks} from '../src/campus-west-lines.js'
import {topics,wayOut} from '../src/campus-west-people.js'
import {lampsAt} from '../src/campus-west-things.js'
import {createCampusWest,page,readable,seats,tea} from '../src/campus-west.js'
import {benchPlan} from '../src/freedom-seats.js'

const {hypot,min,max,abs}=Math
const paint=new Proxy({},{get:(o,k)=>k==='measureText'?()=>({width:50}):/Gradient/.test(k)?()=>({addColorStop(){}}):o[k]??(()=>paint),set:(o,k,v)=>{o[k]=v;return true}})
test.before(()=>{globalThis.document={createElement:()=>({getContext:()=>paint,firstChild:{}}),querySelector:()=>null,body:{appendChild(){}}}})
test.after(()=>{delete globalThis.document})
const ordinal=(m,d,y=2027)=>Date.UTC(y,m-1,d)/86400000
const clock=(m,d,minute,more)=>({ordinal:ordinal(m,d),minute,rain:false,eid:false,ramadan:false,boishakh:false,sunset:1080,dark:minute<360||minute>1090?1:0,blackout:false,...more})
const byId=new Map(list.map(def=>{
  const c=Math.cos(def.yaw),s=Math.sin(def.yaw),site={...def}
  site.world=([u,v])=>({x:def.x+c*u+s*v,z:def.z-s*u+c*v});site.local=(x,z)=>[c*(x-def.x)-s*(z-def.z),s*(x-def.x)+c*(z-def.z)]
  site.host=site.world(def.meet);site.road=site.world(def.spawn);return [def.id,site]
}))
const ids=['arts','library','charukala','hakim'],built=Object.fromEntries(ids.map(id=>[id,compileSite(byId.get(id),false)])),blocks=Object.fromEntries(ids.map(id=>[id,built[id].blocks]))
// Ordinary class days, a Friday, exam weeks, weeks of masks, feasts, Ramadan.
const days=[[1,12],[1,15],[5,25],[11,30],[3,24],[4,8],[4,13],[4,14],[2,21],[7,6],[1,19,{ramadan:true}],[3,10,{eid:true}]],qualities=['High','Performance']
const each=function*(step,rains=[false,true]){for(const [m,d,more] of days)for(const quality of qualities)for(let minute=3;minute<1440;minute+=step)for(const rain of rains){const now=clock(m,d,minute,{rain,...more});yield [now,quality,[m,d,minute,rain?'rain':'dry',quality].join(' ')]}}
const holds=holdsFor()

test('the year: exams, three weeks of masks, and a day off after them',()=>{
  const at=(m,d,more)=>dayOf(clock(m,d,600,more))
  assert.ok(at(5,25).exams&&at(12,1).exams&&!at(7,6).exams)
  assert.ok(at(3,22).masks===0||at(3,22).masks<.2);assert.equal(at(3,20).masks,0);assert.ok(at(4,13).masks>.95&&at(4,1).masks<at(4,8).masks)
  assert.ok(at(4,14).feast&&!at(4,14).classes);assert.ok(!at(1,15).classes&&!at(2,21).classes&&at(1,12).classes)
})

test('the bell, the lessons and the hours of the library',()=>{
  assert.equal(bell(clock(1,12,595)),592);assert.equal(bell(clock(1,15,595)),null);assert.equal(bell(clock(1,12,300)),null)
  assert.equal(lesson(clock(1,12,620)),10);assert.equal(lesson(clock(1,12,800)),null,'lunch');assert.equal(lesson(clock(1,12,658)),null);assert.equal(lesson(clock(1,16,620)),null)
  assert.ok(!libraryOpen(clock(1,12,470))&&libraryOpen(clock(1,12,490))&&!libraryOpen(clock(2,21,700)))
  assert.ok(!teaOpen(clock(1,19,700,{ramadan:true}))&&teaOpen(clock(1,19,1100,{ramadan:true}))&&teaOpen(clock(1,12,700)))
  assert.ok(!playing(clock(5,25,1200)),'no guitar in exam weeks')
  for(let d=0;d<20;d++)if(playing(clock(7,6+d,1200)))return
  assert.fail('nobody ever plays')
})

test('nobody stands in a wall, on air or in somebody else',()=>{
  const names=facesFor('High');let seen=0
  for(const [now,quality,when] of each(31)){
    const standing=[]
    for(const group of cast(now,quality)){
      assert.match(group.id,/^[\w-]+$/)
      for(const role of group.roles){
        const what=when+' '+group.id+' '+role.who
        assert.ok(names.kindOf(role.who)>=0,what)
        const spots=[]
        if(role.walk){const w=role.walk;for(let t=0;t<w.length;t+=1.7)spots.push(w.at(t,{}))}
        else spots.push({u:role.at[0],v:role.at[1],rest:role.rest,hold:role.hold,gait:'walk',y:role.y})
        for(const p of spots){
          seen++
          assert.ok(clips[p.rest],what+' '+p.rest);assert.ok(clips[p.gait],what+' '+p.gait)
          const only=names.only(role.who);if(only)for(const n of [p.rest,p.gait])assert.ok(only.includes(n),what+' never learnt '+n)
          for(const h of [p.hold].flat())assert.ok(!h||holds[h],what+' '+h)
          const y=p.y||floorOf(group.place,p.u,p.v)
          assert.ok(Number.isFinite(p.u+p.v+y),what)
          if(/^(step|bench|seat|sip|claps|strum|chess|notes|hears|studies|thinks|throws|seller)/.test(p.rest))continue
          const ground=blocks[group.place].height(p.u,p.v,y)
          assert.notEqual(ground,null,what+' in a wall at '+p.u.toFixed(1)+' '+p.v.toFixed(1))
          if(ground!==undefined)assert.ok(abs(ground-y)<.24,what+' at '+p.u.toFixed(1)+' '+p.v.toFixed(1)+' is '+y.toFixed(2)+' and the floor '+ground.toFixed(2))
        }
        if(!role.walk)standing.push([group.place,role.at,what])
      }
    }
    for(let i=0;i<standing.length;i++)for(let j=0;j<i;j++)if(standing[i][0]===standing[j][0]){
      const [a,b]=[standing[i][1],standing[j][1]];assert.ok(hypot(a[0]-b[0],a[1]-b[1])>.42,standing[i][2]+' / '+standing[j][2])
    }
  }
  assert.ok(seen>20000)
})

test('whoever walks goes round those who stand',()=>{
  for(const [now,quality,when] of each(37)){
    const roles=cast(now,quality).flatMap(g=>g.roles.map(r=>({...r,id:g.id,place:g.place})))
    for(const w of roles)if(w.walk)for(let t=0;t<w.walk.length;t+=.5){
      const p=w.walk.at(t,{})
      for(const s of roles)if(!s.walk&&s.place===w.place&&abs((s.y??floorOf(s.place,...s.at))-(p.y||floorOf(w.place,p.u,p.v)))<1.5)assert.ok(hypot(p.u-s.at[0],p.v-s.at[1])>.46,[when,w.id,w.who,'through',s.id,s.who,p.u.toFixed(1),p.v.toFixed(1)].join(' '))
    }
  }
})

test('hosts, quest scenes, polls and entrances keep their room',()=>{
  const keep=ids.flatMap(id=>{const {spawn,meet}=byId.get(id);return [[id,...spawn,2.1],[id,...meet,1.05]]}).concat([['charukala',0,-23,1],['hakim',0,-6,1]])
  for(const [now,quality,when] of each(37))for(const group of cast(now,quality))for(const role of group.roles)
    for(const [id,u,v,r] of keep)if(id===group.place){
      const spots=role.walk?Array.from({length:Math.ceil(role.walk.length)},(_,t)=>{const p=role.walk.at(t,{});return [p.u,p.v]}):[role.at]
      for(const [a,b] of spots)assert.ok(hypot(a-u,b-v)>r,[when,group.id,role.who,'at',a.toFixed(1),b.toFixed(1)].join(' '))
    }
})

test('the line before the library keeps its distance and is gone soon after eight',()=>{
  for(const quality of qualities){
    const {roles}=cast(clock(1,12,470),quality).find(g=>g.id==='library-line');let least=Infinity
    const end=max(...roles.map(r=>r.t0+r.walk.length))/2
    for(let t=0;t<(end-405)*2;t+=.5){
      const all=roles.map(r=>t<r.walk.length?r.walk.at(t,{}):null).filter(Boolean)
      for(let i=0;i<all.length;i++)for(let j=0;j<i;j++)least=min(least,hypot(all[i].u-all[j].u,all[i].v-all[j].v))
    }
    assert.ok(least>.5,quality+' '+least);assert.ok(end>482&&end<540,quality+' '+end)
  }
})

function world({quality='High',m=1,d=12,minute=1000,at='arts',local,rain=false,more}={}){
  const scene=new T.Scene(),alerts=[],pages=[],cam=new T.PerspectiveCamera(58,16/9,.1,600),site=byId.get(at)
  const p=local?site.world(local):site.road
  const g={settings:{quality,subtitle:'বাংলা'},time:0,cash:1000,heat:0,seat:null,type:'foot',pos:new T.Vector3(p.x,0,p.z),yaw:site.yaw,camYaw:site.yaw,clock:clock(m,d,minute,{rain,...more}),
    ledger:{living:{visits:{},treats:0}},outings:{bag:{},save(){}},landmarks:{byId,height:()=>0},living:{sheet:{open:p=>pages.push(p),close(){}}},city:{footpaths:{register:()=>()=>{}}},alert:t=>alerts.push(t),saveWallet(){}}
  const part=createCampusWest(g,scene,cam)
  const run=(seconds,every)=>{for(let i=0;i<seconds*20;i++){
    g.time+=.05;g.clock.minute+=.025
    cam.position.set(g.pos.x+Math.sin(g.camYaw)*3,2.2,g.pos.z+Math.cos(g.camYaw)*3);cam.lookAt(g.pos.x-Math.sin(g.camYaw)*8,1.2,g.pos.z-Math.cos(g.camYaw)*8)
    part.update(.05);every?.()
  }}
  return {g,scene,part,run,alerts,pages,cam,go([u,v],y=0){const q=site.world([u,v]);g.pos.set(q.x,y,q.z)}}
}

test('few enough people for every setting, at every place',()=>{
  for(const quality of qualities)for(const [at,local,minute] of [['arts',[0,24],640],['arts',[0,24],652],['library',[4,16],470],['library',[4,16],700],['charukala',[0,14],700],['hakim',[0,8],1000],['hakim',[-13,18],1000]]){
    const {g,part,run}=world({quality,at,local,minute}),limit=quality==='High'?20:7;let most=0
    run(14,()=>{most=max(most,part.people.crowd?.size||0)})
    const hosts=others.filter(([id,u,v])=>{const p=byId.get(id).world([u,v]);return hypot(p.x-g.pos.x,p.z-g.pos.z)<58}).length
    assert.ok(most>0&&most+hosts<=limit,[quality,at,minute,most,hosts].join(' '))
    if(quality==='High')assert.ok(most>=9,at+' looks empty with '+most)
    part.people.release()
  }
  const known=ids.flatMap(id=>[byId.get(id).meet,...built[id].people.map(p=>[p.x,p.z])].map(([u,v])=>[id,u,v]))
  assert.equal(known.length,others.length)
  for(const [id,u,v] of known)assert.ok(others.some(o=>o[0]===id&&hypot(o[1]-u,o[2]-v)<.2),[id,u,v].join(' '))
})

test('where the election has its own people ours stay away, and the reading room is left to it',()=>{
  const {g,part,run}=world({at:'library',local:[4,16],minute:700});run(8)
  assert.ok([...part.people.active.keys()].some(k=>k.startsWith('library-')));assert.equal(part.things.kits.get('library').parts.chairs.visible,true)
  g.election={troupe:id=>id==='library'?{people:new Map([[1,1]])}:null,library:{open:false}};run(60)
  assert.ok(![...part.people.active.keys()].some(k=>k.startsWith('library-')));assert.ok(part.people.leaving.every(m=>m.place!=='library'))
  g.election={troupe:()=>null,library:{open:true}};run(2)
  assert.equal(part.things.kits.get('library').parts.chairs.visible,false)
  assert.ok(![...part.people.active.keys()].some(k=>k.startsWith('library-')))
})

test('night, a skip in time, and nothing left far away',()=>{
  const {g,part,run,scene}=world({minute:640,local:[4,24]});run(6);assert.ok(part.people.crowd.size>8)
  g.clock.minute=1420;run(1.5);assert.deepEqual([...part.people.active.keys()],['arts-watch']);assert.equal(part.people.crowd.size,1);assert.equal(part.people.leaving.length,0)
  g.pos.x+=1400;run(4);assert.equal(part.state.people,0);assert.equal(part.people.crowd,null);assert.equal(part.things.kits.size,0);assert.deepEqual(part.things.sheets,[])
  const left=[];scene.traverse(o=>{if(o.isMesh)left.push(o.name)});assert.deepEqual(left,[])
})

test('after a lesson people leave on their feet, and rain sends them under a roof',()=>{
  const {part,run,g}=world({minute:1000,at:'hakim',local:[2,9]});run(5)
  const before=part.people.crowd.size;g.clock.rain=true;run(1)
  assert.ok(before>8&&part.people.leaving.length>4,part.people.leaving.length+' of '+before);for(const m of part.people.leaving)assert.ok(m.body.path?.length)
  run(60);assert.equal(part.people.leaving.length,0);assert.ok([...part.people.active.keys()].includes('hakim-shelter'))
})

test('masks and the bird grow from day to day and are gone on the day itself',()=>{
  const {g,part,run}=world({m:3,d:26,minute:700,at:'charukala',local:[0,18]});run(4)
  const kit=part.things.kits.get('charukala'),size=()=>kit.parts.birdSkin.geometry.attributes.position.count,first=size();assert.ok(kit.level>0&&kit.level<.5)
  g.clock.ordinal=ordinal(4,12);run(4);assert.ok(size()>first&&kit.level>.9)
  g.clock.ordinal=ordinal(4,14);run(4);assert.equal(kit.parts.birdSkin,undefined);assert.equal(kit.parts.tables,undefined)
  g.clock.ordinal=ordinal(7,6);run(4);assert.equal(kit.parts.masks,undefined);assert.ok(kit.parts.clay&&kit.parts.wall)
})

test('one can sit down at Bottola, in class and with an adda, and stand up with any step',()=>{
  for(const [id,s] of Object.entries(seats)){
    assert.equal(blocks[s.site].height(...s.step,s.y)??0,blocks[s.site].height(...s.step,s.y)??0)
    assert.notEqual(blocks[s.site].height(...s.step,s.y),null,id+' steps down into a wall')
    const {g,part,run,go}=world({at:s.site,local:s.step,minute:640});g.pos.y=s.y;run(4)
    assert.deepEqual(part.prompt(),['E',s.label],id);part.interact();assert.ok(g.seat.living&&g.seat.west===id&&g.seat.height===s.height)
    assert.equal(part.prompt()[1],'Stand up');assert.ok(!part.input('KeyQ')&&part.input('KeyW'));assert.equal(g.seat,null);go(s.step,s.y)
    // The place is free at every hour.
    for(const [now,quality,when] of each(43))for(const group of cast(now,quality))if(group.place===s.site)for(const r of group.roles)if(!r.walk&&abs((r.y??0)-s.y)<1)assert.ok(hypot(r.at[0]-s.at[0],r.at[1]-s.at[1])>.5,[when,group.id,'sits on',id].join(' '))
  }
  assert.ok(pupil[0]>arts.room.from&&pupil[0]<arts.room.to)
})

test('the notices, the black board and the stone can be read',()=>{
  for(const [id,r] of Object.entries(readable)){
    const y=blocks[r.site].height(...r.at,r.site==='arts'&&id!=='plaque'?.6:0);assert.notEqual(y,null,id+' is read from inside a wall')
    const p=page(id);assert.ok(p.title&&p.caption&&p.extra.includes('lang="bn"'),id)
    const {g,part,run,pages}=world({at:r.site,local:r.at,minute:1300});g.pos.y=y||0;run(1)
    assert.match(part.prompt()?.[1]||'',/^(Read|Look|Take)/,id)
    if(part.prompt()[1]===r.label){part.interact();assert.equal(pages.length,1)}
  }
  for(const list of Object.values(boardOf))for(const n of list)assert.ok(notices.some(o=>o.id===n),n)
  for(const n of notices)assert.ok(!/[A-Za-z0-9]/.test(n.bn+n.text)&&/[A-Za-z]/.test(n.en),n.id)
})

test('a glass of tea is paid for once and does good after a moment',()=>{
  const {g,part,run,alerts}=world({at:'hakim',local:tea.at,minute:1000});g.health=50;run(5)
  assert.match(part.prompt()[1],/^Lemon tea.+৳10$/);part.interact();assert.equal(g.cash,990);assert.equal(g.health,50)
  assert.ok(!/tea/.test(part.prompt()?.[1]||''),'one glass at a time');run(7);assert.equal(g.health,56);assert.ok(g.energyUntil>g.time);assert.equal(g.ledger.living.treats,1);assert.match(alerts.at(-1),/health/)
  g.cash=3;part.interact();assert.equal(g.cash,3);assert.match(alerts.at(-1),/Not enough/)
  g.clock.minute=1400;run(2);assert.ok(!/tea/.test(part.prompt()?.[1]||''),'closed at night')
  const shut=world({at:'hakim',local:tea.at,m:1,d:19,minute:800,more:{ramadan:true}});shut.run(5);assert.ok(!/tea/.test(shut.part.prompt()?.[1]||''))
})

test('one card, and it always leads somewhere',()=>{
  const {g,part}=world()
  for(const [now] of each(41)){g.clock=now;const rows=part.rows();assert.equal(rows.length,1);assert.ok(rows[0].info.length<100&&rows[0].tag&&rows[0].name);assert.ok(byId.has(news(now).place))}
  assert.equal(part.act('campus-west'),true);assert.ok(g.waypoint.landmark);assert.equal(part.act('other'),false)
})

test('every line has a stable name, Bangla letters only and an English version',()=>{
  const all=allLines(),seen=new Set()
  for(const l of all){assert.ok(!seen.has(l.id),l.id);seen.add(l.id);assert.match(l.id,/^west-[\w-]+$/);assert.ok(!/[A-Za-z0-9]/.test(l.bn),l.bn);assert.ok(l.en&&l.name&&l.who&&/[A-Za-z]/.test(l.en))}
  assert.ok(all.length>80)
  for(const rest of Object.values(speaking))assert.ok(clips[rest],rest)
  for(const topic of Object.values(topics))assert.ok(talks[topic]?.length,topic)
  // Every group that has something to talk about exists at some hour.
  const met=new Set();for(const [now,quality] of each(11))for(const g of cast(now,quality))met.add(g.id)
  for(const id of Object.keys(topics))assert.ok(met.has(id),id)
})

test('the ways out are open',()=>{
  const from=new Map();for(const [now,quality] of each(67))for(const g of cast(now,quality))for(const r of g.roles)if(!r.walk)from.set(g.place+r.at,[g.place,...r.at])
  for(const [place,u,v] of from.values())for(const [a,b] of wayOut(place,u,v)){const y=floorOf(place,a,b);assert.notEqual(blocks[place].height(a,b,y),null,[place,'from',u.toFixed(1),v.toFixed(1),'by',a.toFixed(1),b.toFixed(1)].join(' '))}
})

test('lamps hang where one can see them, and seats of the landmark stay seats',()=>{
  for(const id of ids){assert.ok(lampsAt[id].length<=8);for(const seat of benchPlan(id))assert.equal(blocks[id].height(seat.x,seat.z,seat.y||0),null,id+' bench '+[seat.x,seat.z])}
  for(const [now,quality,when] of each(61))for(const g of cast(now,quality))for(const r of g.roles)if(!r.walk)for(const s of benchPlan(g.place)){const d=hypot(r.at[0]-s.x,r.at[1]-s.z);if(d<.4)assert.match(r.rest,/^(bench|sip|step)/,when+' '+g.id)}
})

test('no site costs more than a third more than before',()=>{
  const before={arts:35782,library:31632,charukala:52005,hakim:21046}
  const count=root=>{let n=0;root.traverse(o=>{if(o.isMesh){const g=o.geometry;n+=(g.index?g.index.count:g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1)}});return n}
  for(const id of ids){
    const near=count(compileSite(byId.get(id),true).node)
    const {part,run}=world({at:id,m:4,d:13,minute:700});run(4);const own=count(part.things.kits.get(id).group);part.people.release()
    console.log(id,'near',Math.round(near),'things',Math.round(own))
    assert.ok(near+own<before[id]*1.36,[id,near,own].join(' '))
  }
})
