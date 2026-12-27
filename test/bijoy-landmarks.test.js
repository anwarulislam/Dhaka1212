// The planetarium and the Military Museum beside the Bijoy Sarani crossing: the
// ground they stand on, their hours, the sky in the dome, and whole visits by a
// player who walks, buys a ticket, sits down and leaves again.
import test from 'node:test'
import assert from 'node:assert/strict'
import {lab,streets,ids,under} from './bijoy-landmarks-lab.js'
import {sitesFor} from '../src/landmarks.js'
import {compileSite} from '../src/landmark-kit.js'
import {frontages,CELL} from '../src/city-build-plots.js'
import {createBusNetwork} from '../src/bus-network.js'
import {bridge as footbridge,plants} from '../src/bijoy-street.js'
import {boxes,flood,masts,posts,inArea} from '../src/bijoy-plan.js'
import * as P from '../src/novotheatre-plan.js'
import * as M from '../src/military-museum-plan.js'
import * as K from '../src/novotheatre-sky.js'
import * as words from '../src/novotheatre-lines.js'
import {settle,spot} from '../src/novotheatre-names.js'
import {seats,planets} from '../src/novotheatre-rooms.js'
import {classAt,limit,sells,visitorsAt} from '../src/novotheatre-people.js'
import {plays} from '../src/military-museum-water.js'
import {reading} from '../src/living-voice.js'
import {createNovotheatre,reach} from '../src/novotheatre.js'
import {createMilitaryMuseum} from '../src/military-museum.js'

const {abs,cos,hypot,max,min,PI,sin}=Math
const city=streets(),all=sitesFor(city),mine=all.filter(s=>ids.includes(s.id)),[novo,museum]=ids.map(id=>all.find(s=>s.id===id))
const both={novotheatre:createNovotheatre,militaryMuseum:createMilitaryMuseum}
const S=(u,v)=>P.ground.to(u,v),H=(a,c)=>P.house.to(a,c),L=(u,v)=>M.toWorld(u,v)
const day=(date,minute)=>({ordinal:Date.parse(date)/864e5,minute})
// 9 April 2026 is a Thursday.
const [sunday,wednesday,thursday,friday,saturday]=['2026-04-12','2026-04-15','2026-04-09','2026-04-10','2026-04-11']

// Walks a list of places and says where it got stuck. Somebody else may stand
// in the way: then a step to the side and on, as anybody would. A party that
// comes up while we go down may take a second try.
function through(t,list,what){
  const {pos}=t.g
  for(const [name,x,z] of list){
    const most=hypot(x-pos.x,z-pos.z)/2.4+3;let left=t.walk(x,z,{most})
    for(const side of [.9,-.9,1.4,-1.4,.6,-.6])if(left&&t.g.novotheatre.people.cast.some(m=>{const [px,pz]=H(m.p.x,m.p.z);return hypot(px-pos.x,pz-pos.z)<1.2})){const dx=(x-pos.x)/left,dz=(z-pos.z)/left;t.walk(pos.x+dz*side,pos.z-dx*side,{most:1});left=t.walk(x,z,{most})}
    // Somebody may stand on the very spot.
    if(left<1&&t.g.novotheatre.people.cast.some(m=>{const [px,pz]=H(m.p.x,m.p.z);return hypot(px-x,pz-z)<.6}))left=0
    assert.equal(left,0,what+' stops before '+name+' at '+pos.toArray().map(v=>v.toFixed(1))+' '+t.said.at(-1))
  }
}
const named=(to,places)=>Object.entries(places).map(([n,p])=>[n,...to(...p)])

test('both houses are on the map, clear of roads and of each other',()=>{
  assert.equal(mine.length,2)
  assert.equal(novo.bn,'নভোথিয়েটার');assert.equal(museum.bn,'সামরিক জাদুঘর')
  for(const s of mine){
    // The rectangle may touch the edge of the lane behind it, never a road.
    for(const e of city.nearby(s.x,s.z,260))for(let t=0;t<=1;t+=.02)assert.ok(!s.contains(e.start.x+(e.end.x-e.start.x)*t,e.start.z+(e.end.z-e.start.z)*t,e.width>7?e.width/2:0),s.id+' covers road '+e.id)
    for(const o of all)if(o!==s)for(const u of [-1,0,1])for(const v of [-1,0,1]){const p=o.world([u*o.w/2,v*o.d/2]);assert.ok(!s.contains(p.x,p.z,-.3),s.id+' covers a corner of '+o.id)}
    const {blocks}=compileSite(s,false),p=s.local(s.host.x,s.host.z)
    assert.ok(blocks.height(...p,0)<.1&&blocks.height(...p,0)!==null,s.id+' has a wall where its guard stands')
    assert.notEqual(blocks.height(...s.spawn,0),null,s.id+' starts in a wall')
  }
})

test('nothing of the crossing, the footbridge or the bus lines is covered',()=>{
  const covered=(x,z,r)=>mine.find(s=>s.contains(x,z,r)||s.path(x,z,r))?.id
  let near=0
  for(const {stops} of createBusNetwork(city).runs)for(const s of stops)for(const [x,z] of [[s.x,s.z],[s.kerb.x,s.kerb.z]]){
    assert.equal(covered(x,z,2),undefined,'bus stop '+s.id);if(hypot(x-novo.x,z-novo.z)<520)near++
  }
  assert.ok(near>0,'no stop was looked at')
  for(const x of [footbridge.from,footbridge.to])for(let d=-footbridge.run-3;d<=footbridge.run+3;d+=1)assert.equal(covered(x,footbridge.z+d,1.5),undefined,'stairs of the footbridge')
  for(const p of [...masts,...posts,...boxes,flood])assert.equal(covered(p.x,p.z,1),undefined,'something at the crossing')
  // The drive of the planetarium and the lane of the museum stay open.
  const free=(site,to,list)=>{const {blocks}=compileSite(site,false);for(const p of list){const h=blocks.height(...site.local(...to(...p)),0,1);assert.equal(h,0,site.id+' blocks its drive at '+p)}}
  free(novo,S,[[52.8,69],[52.8,64],[52.8,56],[50,47]])
})

test('the dome is free from the stop line of the arm in the east',()=>{
  // From the eye of a driver there to the crown of the dome.
  const eye=[-1084,1.7,-476],top=[P.axis.x,P.dome.y+P.dome.r-1.5,P.axis.z],d=hypot(top[0]-eye[0],top[2]-eye[2]),dir=[(top[0]-eye[0])/d,(top[2]-eye[2])/d],line=t=>eye[1]+(top[1]-eye[1])*t/d
  const off=(x,z)=>{const t=(x-eye[0])*dir[0]+(z-eye[2])*dir[1];return [t,abs((x-eye[0])*dir[1]-(z-eye[2])*dir[0])]}
  assert.ok(d>200&&d<240,d)
  const hides=(x,z,r,h,what)=>{const [t,side]=off(x,z);assert.ok(t<2||t>d-P.dome.r||side>r||line(t)>h,what+' hides the dome at '+t.toFixed(0)+' m')}
  for(const [x,z,,k=1] of plants)hides(x,z,2.6*k,9*k,'a tree of the crossing')
  // Houses of the city that would stand in between are left out.
  const reserved=(x,z,r)=>mine.some(s=>s.contains(x,z,r)||s.path(x,z,r))
  let seen=0
  for(let i=Math.floor(-1320/CELL);i<=Math.floor(-1080/CELL);i++)for(let j=Math.floor(-500/CELL);j<=Math.floor(-400/CELL);j++)for(const q of frontages(city,i,j)){
    const x=q.x-q.fx*q.d/2,z=q.z-q.fz*q.d/2;seen++
    if(!reserved(x,z,max(q.d,q.w)*.55))hides(x,z,max(q.w,q.d)/2,9,'a house')
  }
  assert.ok(seen>0)
})

test('hours: closed on Wednesdays, a break on Fridays, and the museum keeps its own',()=>{
  const novoAt=(date,m)=>P.novoState(day(date,m)).state,museumAt=(date,m)=>M.museumState(day(date,m)).state
  assert.deepEqual([540,600,700,1155,1171].map(m=>novoAt(thursday,m)),['early','open','open','soon','late'])
  assert.deepEqual([700,740,860,1100].map(m=>novoAt(friday,m)),['open','break','open','open'])
  assert.equal(novoAt(wednesday,700),'off')
  // From the museum's own page: 10:30 to 18:00, Friday from 15:00 to 19:00, Saturday until 19:00.
  assert.deepEqual([620,630,1059,1065,1080].map(m=>museumAt(sunday,m)),['early','open','open','soon','late'])
  assert.deepEqual([700,900,1130,1140].map(m=>museumAt(friday,m)),['early','open','soon','late'])
  assert.deepEqual([630,1100,1140].map(m=>museumAt(saturday,m)),['open','open','late']);assert.equal(museumAt(wednesday,700),'off')
  assert.equal(M.museumState({...day(thursday,700),eid:true}).off,'holiday')
  // Boishakh is a public holiday, Victory Day is one on which the museum opens.
  const date=s=>Date.parse(s+'T00:00:00Z')/864e5
  assert.equal(M.museumDay(date('2026-04-14')).off,'holiday');assert.equal(M.museumDay(date('2026-12-25')).off,'holiday');assert.equal(M.museumDay(date('2027-12-16')).off,undefined);assert.equal(P.novoDay(date('2026-04-14')).off,undefined)
  for(const plan of [P.novoDay,M.museumDay])for(let d=0;d<8;d++)for(const m of [0,500,760,1300]){
    const q=P.reopening({ordinal:20552+d,minute:m},plan);assert.ok(q.bn&&q.en&&q.days<4&&!/NaN|undefined/.test(q.bn+q.en),JSON.stringify(q))
  }
  // Every show ends while the house is still open.
  for(let d=0;d<7;d++){const {shows,spans}=P.novoDay(20552+d);for(const s of shows)assert.ok(spans.some(([a,b])=>s.at>=a&&s.at+30<=b+1),'show at '+s.at)}
  // The fountain has quiet times and none outside the hours.
  const jets=Array.from({length:1440},(_,m)=>plays(day(thursday,m),M.museumState(day(thursday,m)).open))
  assert.ok(jets.some(v=>v)&&jets.every((v,m)=>!v||m>=960&&m<1080)&&jets.slice(960,1080).some(v=>!v))
})

test('the sky of the show is the sky of that evening',()=>{
  const noon=Date.UTC(2026,3,9,6)
  let low=99,high=0,sirius=-99
  for(let h=0;h<24;h+=.1){
    const pole=K.place(K.star.polaris,noon+h*36e5);low=min(low,pole.alt);high=max(high,pole.alt);assert.ok(pole.az<1.2||pole.az>358.8,'the Pole Star is in the north')
    sirius=max(sirius,K.place(K.star.sirius,noon+h*36e5).alt)
  }
  // The middle of its little circle is the latitude of the city.
  assert.ok(abs((low+high)/2-K.latitude)<.05,(low+high)/2);assert.ok(high-low<1.4)
  assert.ok(abs(sirius-(90-23.764-16.75))<.15,sirius)
  // In April the Lion stands high in the evening, in October the Scorpion sets.
  const at=(date,h)=>Date.parse(date+'T00:00:00Z')+(h-6)*36e5
  assert.ok(K.place(K.star.regulus,at('2026-04-09',20)).alt>60);assert.ok(K.place(K.star.antares,at('2026-10-09',19.5)).alt<30)
  assert.ok(K.place(K.star.vega,at('2026-07-15',22)).alt>60)
  for(const s of K.stars)assert.ok(s.at.every(Number.isFinite)&&abs(hypot(...s.at)-1)<1e-9,s.id)
  for(const id of [...Object.keys(K.names),...Object.keys(K.sages)])assert.ok(K.star[id],id)
  assert.ok(Object.keys(K.names).length>=12)
})

test('every night of the year has words for both programmes, and they fit',()=>{
  for(let d=20454;d<20454+366;d+=1)for(const id of ['sky','seven']){
    const list=K.script(d,id),text=JSON.stringify(list)
    assert.ok(list.length>=5&&!/undefined|NaN|null/.test(text),d+' '+id+' '+text)
    for(const [i,l] of list.entries()){
      assert.ok(/[\u0980-\u09ff]/.test(l.bn)&&!/[0-9]/.test(l.bn)&&/[a-z]/.test(l.en)&&!/[\u0980-\u09ff]/.test(l.en),l.bn+' / '+l.en)
      // Time to read the one before.
      assert.ok(l.at>=4&&l.at<K.length-4&&(!i||l.at-list[i-1].at>=reading(list[i-1])),'words too close at '+l.at+' on '+d)
      for(const s of l.show||[])assert.ok(K.star[s])
      // Nobody points at a star below the horizon.
      if(l.look)assert.ok(K.place(K.star[l.look],K.moment(d,K.nightAt(l.at+1))).alt>-1,l.look+' on '+d+' at '+l.at)
    }
  }
  assert.equal(K.nightAt(0),K.dusk);assert.equal(K.nightAt(K.length),K.dawn);assert.ok(K.length>=55&&K.length<=70)
})

test('names in the sky never lie on each other or behind the caption box for long',()=>{
  const all={...K.names,...K.sages},dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2]
  let named=0,low=0
  for(let d=0;d<366;d+=11)for(const id of ['sky','seven']){
    const script=K.script(20452+d,id)
    for(const [i,l] of script.entries()){
      if(!(l.show?.length>1))continue
      let old=new Map()
      for(let t=l.at+1.2;t<min(script[i+1]?.at??K.length,l.at+8);t+=.8){
        const m=K.skyMatrix(K.moment(20452+d,K.nightAt(t))),dir=n=>m.map(r=>dot(r,K.star[n].at)),to=dir(l.look),yaw=Math.atan2(-to[0],-to[2]),pitch=max(.2,Math.asin(to[1])-.15)
        const f=[-sin(yaw)*cos(pitch),sin(pitch),-cos(yaw)*cos(pitch)],right=[cos(yaw),0,-sin(yaw)],up=[sin(yaw)*sin(pitch),cos(pitch),cos(yaw)*sin(pitch)]
        const list=l.show.map(n=>{const v=dir(n),c=dot(v,f);return {id:n,x:dot(v,right)/c,y:dot(v,up)/c,w:.012+all[n][1].length*.0075,h:.036,seen:c>.3&&v[1]>.03}}).filter(s=>s.seen&&abs(s.x)<1.3&&abs(s.y)<.8)
        old=settle(list,[{x:0,y:-.55,w:.75,h:.35}],[],old)
        const put=list.map(s=>{const [x,y]=spot(s,old.get(s.id));return {...s,x:s.x+x,y:s.y+y}})
        for(const [k,p] of put.entries()){
          named++;if(abs(p.x)<.75&&p.y-p.h<-.2)low++
          for(const q of put.slice(0,k))assert.ok(abs(p.x-q.x)>p.w+q.w-1e-6||abs(p.y-q.y)>p.h+q.h-1e-6,p.id+' on '+q.id+' night '+d+' at '+t)
        }
      }
    }
  }
  assert.ok(named>3000&&low<named*.06,low+' of '+named+' behind the caption')
})

test('all player text is in both languages and in its own digits',()=>{
  let n=0
  const check=v=>{
    if(!Array.isArray(v)||typeof v[0]!=='string')return
    for(let i=0;i+1<v.length;i+=2){
      const [b,e]=[v[i],v[i+1]];n++
      // The sign for taka belongs to both.
      assert.ok(/[\u0980-\u09f1]/.test(b),b);assert.ok(!/[\u0980-\u09f1]/.test(e)&&/[A-Za-z0-9]/.test(e),e);assert.ok(!/[0-9]/.test(b),'digits in '+b)
      assert.ok(!/[।]\s*$/.test(e)&&!/ ।/.test(b)&&!/ {2}[^·]/.test(b.replace(/ {2}· {2}/g,'')),b)
    }
  }
  const line=l=>{if(l?.bn!==undefined){n++;check([l.bn,l.en]);assert.ok(l.who&&l.name&&/^[a-z0-9-]+$/.test(l.id),l.id)}}
  const walk=(v,k='')=>{if(k==='museumSource'||k==='aboutSource'||typeof v==='function'||typeof v==='string')return;line(v);if(Array.isArray(v)&&typeof v[0]==='string')check(v);else if(v&&typeof v==='object'&&v.bn===undefined)for(const q of Object.values(v))walk(q)}
  for(const [k,v] of Object.entries(words))if(k!=='invented')walk(v,k)
  for(const d of [thursday,friday,wednesday])for(let m=0;m<1440;m+=60)for(const [state,plan] of [[P.novoState,P.novoDay],[M.museumState,M.museumDay]]){const c=day(d,m),q=words.closed(state(c),c,plan);if(q)check(q)}
  for(const [,,size] of planets)check(words.planet('Mars',size))
  assert.ok(n>90,n)
  // One id for every line, or a recording would be used twice.
  const said=[...words.school.flat(),...words.family.flat(),...words.outside.flat(),...words.seller,words.sold,words.hello,words.door,words.museum.hello].map(l=>l.id)
  assert.equal(new Set(said).size,said.length)
})

test('classes come on school days, families on Friday, balloons at dusk',()=>{
  const at=(date,m,o)=>classAt({...day(date,m),...o})?.stage
  assert.deepEqual([590,620,660,700,760].map(m=>at(thursday,m)),['bus','court','steps','lobby','pond'])
  assert.equal(at(friday,620),undefined);assert.equal(at(saturday,620),undefined);assert.equal(at(wednesday,620),undefined);assert.equal(at(thursday,620,{eid:true}),undefined)
  assert.equal(at(thursday,860),'court');assert.equal(at(thursday,1100),undefined);assert.equal(at(thursday,620,{rain:1}),'lobby')
  assert.ok(visitorsAt(day(friday,960),true,'High')>visitorsAt(day(thursday,860),true,'High'))
  assert.equal(visitorsAt(day(friday,960),false,'High'),0)
  assert.ok(!sells(day(thursday,900))&&sells(day(thursday,1080))&&!sells(day(thursday,1300))&&!sells({...day(thursday,1080),rain:1}))
  assert.equal(limit('Performance'),7);assert.equal(limit('High'),16)
})

test('a visit to the planetarium: gate, ticket, steps, lobby, a minute of stars, and out again',()=>{
  const t=lab({makers:both,hour:14.6,date:thursday}),{g}=t,n=g.novotheatre
  try{
    const inn={fore:S(-31.6,60.4),out:S(...P.gateAt(0,3)),gate:S(...P.gateAt(0,-3)),court:S(-31,41.5)},
      up={foot:H(39.6*sin(-.56),39.6*cos(-.56)),top:H(30*sin(-.5),30*cos(-.5)),porch:H(...P.wingAt(-1,3.9,2.7)),door:H(...P.wingAt(-1,3.4,-4.6)),inside:H(...P.wingAt(-1,3.4,-9)),hallway:H(-24,-3)}
    t.place(...S(-24,66.9));t.run(6);assert.ok(n.ready,'the near model is there')
    // At the window: the ticket costs what the board says, and only once.
    through(t,[['fore',...inn.fore],['booth',...S(-54.6,58.6)]],'the way to the window');assert.match(t.prompt()[1],/Tickets/)
    t.press();const page=g.living.sheet.active();assert.equal(page.rows[0].id,'buy');page.act('buy');assert.equal(g.cash,500-P.price);assert.ok(n.ticket());assert.equal(n.rows()[0].info.includes('ticket'),false)
    g.living.sheet.close();t.press();g.living.sheet.active().act('buy');assert.equal(g.cash,500-P.price);g.living.sheet.close()
    through(t,Object.entries({fore:inn.fore,...inn,...up}).map(([k,p])=>[k,...p]),'the way in')
    assert.ok(abs(g.pos.y-P.deck)<.01);assert.ok(n.calm&&n.help)
    // Nobody looks for a parked car in here, but E still works where it says so.
    g.prompt=t.prompt;assert.equal(t.prompt(),undefined);assert.ok(t.input('KeyE')&&t.input('KeyF'))
    through(t,[['planets',...H(...P.wingAt(-1,16.6,-9.4))]],'the lobby');assert.ok(!t.input('KeyE'));assert.match(t.prompt()[1],/·/);t.said.length=0;t.press();assert.equal(t.said.length,1)
    // The doors of the hall open for the ticket.
    through(t,[['corner',...H(-25.6,4.2)],['hallway',...H(-24,-3)],['doors',...H(-19,-2.6)]],'the lobby');t.run(1)
    through(t,[['hall',...H(-14.2,-2)],['front',...H(-13,6.6)],['aisle',...H(0,5.9)],['row',...H(0,.9)],['seat',...H(3,.55)]],'the hall')
    const hud=n.prompt();assert.match(hud[1],/Sit down/)
    t.press();assert.ok(g.seat&&n.show.running);const began=g.clock.minute;assert.ok(P.novoDay(g.clock.ordinal).shows.some(s=>abs(s.at-began)<3),'the show begins on time')
    assert.ok(t.input('KeyA')&&g.seat,'one may look around')
    t.run(30);assert.ok(n.show.light<.1&&n.show.running);assert.ok(n.show.t>29)
    // Out in the middle of the night, and back in for the rest of it.
    t.press();assert.ok(!g.seat&&!n.show.running);t.run(2);assert.ok(n.show.light>.8);assert.ok(t.free(g.pos.x,g.pos.z),'nobody gets up into a wall')
    t.press();assert.ok(g.seat);t.run(K.length+3);assert.ok(g.seat&&!n.show.running&&n.show.light>.9);t.press();assert.ok(!g.seat)
    through(t,[['row',...H(0,.9)],['aisle',...H(0,5.9)],['front',...H(-13,6.6)],['hall',...H(-14.2,-2)],['lobby',...H(-20.4,-2.8)],['past the column',...H(-24,-3)],['hallway',...H(-25.6,4.2)],['inside',...up.inside],['door',...up.door],['porch',...up.porch],['top',...up.top],['foot',...up.foot],['court',...inn.court],['gate',...inn.gate],['out',...inn.out]],'the way out')
    // Far away nothing is left of it.
    t.place(...S(-6,700));t.run(1);assert.equal(t.scene.children.length,0);assert.ok(!n.parts.root&&!g.militaryMuseum.parts.root)
  }finally{t.end()}
})

test('without a ticket the hall stays shut, and an empty purse buys none',()=>{
  const t=lab({makers:both,hour:14.6,date:thursday}),{g}=t,n=g.novotheatre
  try{
    g.cash=40;t.place(...H(-24,-3),P.deck);t.run(4)
    t.walk(...H(-19,-2.6),{most:4});assert.ok(t.walk(...H(-14.2,-2),{most:3})>1);assert.ok(t.said.some(l=>l===words.tells.ticket[0]),t.said.join())
    const at=H(-18.8,-2.6);t.place(...at,P.deck);t.run(.3);assert.match(t.prompt()[1],/৳100/);t.press();assert.equal(g.cash,40);assert.equal(t.said.at(-1),words.tells.poor[0])
    g.cash=100;t.press();assert.equal(g.cash,0);assert.ok(n.ticket());t.run(1);assert.equal(t.walk(...H(-14.2,-2)),0)
    // Every free seat can be reached and left.
    let bad=0;for(const s of seats){const h=g.landmarks.height(...H(abs(s.a)<1.6?Math.sign(s.a)*.36:s.a,s.c+.48),s.y,.24);if(h===null||abs(h-s.y)>.05)bad++}
    assert.ok(seats.length>=250&&bad===0,seats.length+' seats, '+bad+' bad')
  }finally{t.end()}
})

test('a shut gate says why once, and closing time leads everybody out',()=>{
  const t=lab({makers:both,hour:9,date:thursday}),{g}=t
  try{
    t.place(...S(...P.gateAt(0,5)));t.run(4)
    assert.ok(t.walk(...S(...P.gateAt(0,-4)),{most:5})>3);assert.equal(t.said.length,1);assert.match(t.said[0],/এখনো খোলেনি/);assert.equal(t.prompt()[1],'Closed gate')
    t.place(...L(28.1,68));t.run(8);t.said.length=0
    assert.ok(t.walk(...L(28.1,50),{most:6})>5);assert.equal(t.said.length,1);assert.match(t.said[0],/সাড়ে দশটা|১০টা ৩০/)
    // Inside at the end of the day.
    t.set(17.9);t.place(...L(20,30));t.run(1);t.said.length=0;t.set(18.05);t.run(2)
    assert.equal(t.said[0],words.museum.shut[0]);t.run(72);const [u,v]=M.toLot(g.pos.x,g.pos.z);assert.ok(v>M.bridge.gate&&abs(u-28.1)<1,'at the gate '+u+' '+v)
    // The same up among the tanks, on the Friday after, when it closes at seven.
    t.set(10);t.set(18.9);t.place(...L(...M.around(37.8,PI*.95)),M.ring.y);t.run(1);t.said.length=0;t.set(19.05);t.run(2)
    assert.equal(t.said[0],words.museum.shut[0]);t.run(72);assert.ok(M.toLot(g.pos.x,g.pos.z)[1]>M.bridge.gate&&g.pos.y<.2,'led down from the ring')
    t.place(...S(-31,41.5));t.set(19.6);t.run(75);const [,z]=P.gateFrom(...P.ground.from(g.pos.x,g.pos.z));assert.ok(z>1,'outside the gate '+z)
  }finally{t.end()}
})

test('a visit to the museum: bridge, plaza, door, the ring with the tanks, the water',()=>{
  const t=lab({makers:both,hour:15.2,date:thursday}),{g}=t,on=(r,a)=>L(...M.around(r,a*PI/180)),arc=(r,a,b,n=14)=>Array.from({length:n+1},(_,i)=>['ring '+(a+(b-a)*i/n).toFixed(0),...on(r,a+(b-a)*i/n)])
  try{
    t.place(...L(26,76.2));t.run(7);assert.ok(g.militaryMuseum.ready)
    through(t,named(L,{gate:[28.1,66],into:[28.1,55.4],plaza:[25,41],middle:[23,21]}),'the way in')
    const [du,dv]=M.face(M.entrance.t,-M.recess);t.said.length=0;through(t,[['door',...L(du,dv+1.4)]],'the plaza')
    // The museum's inside is not in the game, and the door says so by itself.
    assert.ok(t.said.includes(words.museum.door[0]),t.said.join());assert.match(t.prompt()[1],/Galleries/)
    through(t,named(L,{middle:[23,21],board:[15,54.4]}),'the plaza');assert.match(t.prompt()[1],/Site map/)
    t.press();const page=g.living.sheet.active();assert.ok(page.extra.includes('<img')&&page.extra.includes('২০২২')&&page.foot);g.living.sheet.close()
    // Up the ramp, along the ring and back.
    through(t,named(L,{middle:[23,21],beds:[15,2],foot:[-7,1.4]}),'the plaza')
    through(t,arc(47,31.5,90),'the ramp');assert.ok(abs(g.pos.y-M.ring.y)<.1,'height '+g.pos.y)
    through(t,[['landing',...on(44.4,92)],...arc(37.8,95,131,5)],'the ring');assert.ok(abs(g.pos.y-M.ring.y)<.1)
    t.said.length=0;assert.match(t.prompt()[1],/Tank/);t.press();assert.deepEqual(t.said,[words.exhibits.tank[2]])
    through(t,arc(37.8,131,255),'the ring')
    through(t,[...arc(37.8,255,95,20),['landing',...on(44.4,92)],...arc(47,90,31.5)],'the way back');assert.ok(g.pos.y<.4)
    // Under the ring to the water.
    through(t,[['passage',...L(-7.6,1.4)],['passage 2',...L(-12.8,.7)],['passage 3',...L(-16.6,-.1)],...[[39,39],[39,47],[36.7,52],[33.4,56]].map(p=>['shore '+p[1],...on(...p)]),...arc(33.4,56,200,14)],'the shore');assert.ok(g.pos.y<.5)
    t.walk(...on(4,200),{most:4});const [r]=M.polar(...M.toLot(g.pos.x,g.pos.z));assert.ok(r>M.lake.r-.4,'nobody walks into the lake '+r)
  }finally{t.end()}
})

test('people: never too many, never in a wall, a class in the morning, balloons at dusk',()=>{
  const run=(quality,date,hour,here,seconds)=>{
    const t=lab({makers:both,hour,date,quality}),{g}=t,people=g.novotheatre.people,seen=new Set();let most=0,bad=0,looked=0
    try{
      t.place(...here);t.run(2)
      for(let i=0;i<seconds*20;i++){
        t.step(.05);most=max(most,people.size)
        if(i%10)continue
        for(const m of people.cast){
          seen.add(m.id.replace(/-?\d+(-\d)?/,''));if(['clerk','helper','mclerk'].includes(m.id)||['sit','steps'].includes(m.p.rest)&&!m.path)continue
          const h=g.landmarks.height(...H(m.p.x,m.p.z),m.p.y,.05);looked++;if(h===null||abs(h-m.p.y)>.35)bad++
        }
      }
      return {most,bad,looked,seen:[...seen],crowd:t.tris(o=>under(o,'Planetarium people'))}
    }finally{t.end()}
  }
  const court=S(-26,46),plaza=L(24,36)
  for(const [quality,date,hour,here,who] of [['High',thursday,10,court,['teacher','pupil','guard']],['High',friday,17.4,court,['seller','visitor']],['Performance',thursday,10,court,['teacher','pupil']],['High',thursday,11,plaza,['mguard','visitor']],['Performance',saturday,12,plaza,['mguard']]]){
    const r=run(quality,date,hour,here,24),what=quality+' '+date+' '+hour
    assert.ok(r.most<=limit(quality)&&r.most>2,what+' '+r.most);assert.ok(r.bad<=r.looked*.01,what+' '+r.bad+' of '+r.looked+' in a wall')
    for(const w of who)assert.ok(r.seen.includes(w),what+' has no '+w+' but '+r.seen)
  }
})

test('near models stay under sixty thousand triangles, far ones are cheap',()=>{
  const size=(quality,here,part)=>{const t=lab({makers:both,hour:14.6,date:thursday,quality});try{t.place(...here);t.run(5);return [t.tris(o=>under(o,'Novo Theatre')),t.tris(o=>under(o,'Military Museum')),!!part(t.g)]}finally{t.end()}}
  const court=size('High',S(-31,41.5),g=>g.novotheatre.ready),plaza=size('High',L(24,40),g=>g.militaryMuseum.ready)
  assert.ok(court[2]&&court[0]<60000,'planetarium '+court[0]);assert.ok(plaza[2]&&plaza[1]<60000,'museum '+plaza[1])
  const away=size('High',[-1084,-476],g=>g.novotheatre.parts.far)
  assert.ok(away[2]&&away[0]<20000&&away[1]<20000,'from the crossing '+away)
  const low=size('Performance',S(-31,41.5),g=>g.novotheatre.ready);assert.ok(low[0]<court[0],'Performance '+low[0]+' High '+court[0])
  for(const q of ['Performance','High','Ultra'])assert.ok(reach(q).far>=221&&reach(q).near<reach(q).far)
})

test('the ring of the museum with its armour close up, and the hall with people in the seats',()=>{
  const at=(hour,date,fn)=>{const t=lab({makers:both,hour,date});try{return fn(t)}finally{t.end()}}
  // The fountain plays and three pieces stand near: the most there is to draw.
  at(16.1,thursday,t=>{
    let most=0,close=0
    for(let a=46;a<250;a+=17){t.place(...L(...M.around(37.5,a*PI/180)),M.ring.y);t.run(a===46?6:.4);most=max(most,t.tris(o=>under(o,'Military Museum')));close=max(close,t.g.militaryMuseum.parts.fine.armour.filter(m=>m.visible).length)}
    assert.equal(close,3);assert.ok(most<60000,'museum on the ring '+most)
  })
  const hall=t=>{t.place(...H(0,.9),3.3);t.run(5);const n=name=>t.tris(o=>under(o,name));return {hall:n('Planetarium hall'),guests:n('Planetarium guests'),museum:n('Military Museum'),all:t.tris()}}
  const open=at(14.6,thursday,hall),shut=at(14.6,wednesday,hall)
  assert.ok(open.hall>8000&&open.all<60000,'hall '+open.all);assert.ok(open.guests>0);assert.equal(open.museum,0,'the museum is drawn behind closed walls')
  assert.equal(shut.guests,0,'somebody waits for a show on a Wednesday')
})
