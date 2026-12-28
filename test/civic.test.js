import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {Group,Matrix4,Vector3} from 'three'
import {readCity} from '../src/city.js'
import {sitesFor} from '../src/landmarks.js'
import {compileSite} from '../src/landmark-kit.js'
import {frontages,CELL} from '../src/city-build-plots.js'
import {sites as parliament,desk,benches as pavement,lakeBenches as benchesByLake} from '../src/landmark-sangsad.js'
import {sites as museum} from '../src/landmark-july.js'
import * as S from '../src/sangsad-map.js'
import * as J from '../src/july-map.js'
import {panels,panelById,about,guide,rooms as titles,lines,bookLines,labels,places,spoken} from '../src/july-text.js'
import {cards,lines as words,spoken as tour} from '../src/sangsad-text.js'

// The pages are drawn by the browser, a test needs no style sheet.
registerHooks({load(url,context,next){return url.endsWith('.css')?{format:'module',source:'',shortCircuit:true}:next(url,context)}})
const visit=await import('../src/july-day.js'),outside=await import('../src/sangsad-day.js')
const {grove,nearest,paved:avenue,planting:wood}=await import('../src/sangsad-grounds.js'),{paved:street,planting:garden,kerbs:edge}=await import('../src/july-grounds.js'),{toShore}=await import('../src/sangsad-visit.js'),{beyond}=await import('../src/sangsad-map.js')

const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json')))
const everything=sitesFor(city),mine=[...parliament,...museum].map(({id})=>everything.find(s=>s.id===id))
for(const s of mine){s.blocks=compileSite(s,false).blocks;s.host=s.world(s.meet)}
// The ground as the game knows it: a site, or open street.
function height(x,z,previous,r=.24){
  for(const s of mine)if(s.contains(x,z,.2))return s.blocks.height(...s.local(x,z),previous,r)
  return 0
}
const on=frame=>(u,v,y,r)=>{const p=frame.toWorld(u,v);return height(p.x,p.z,y,r)}
const H=on(J),F=on(S)
const {hypot,abs,ceil,PI,cos,sin}=Math
// Walks along straight lines with the steps of a person. Returns the last height.
function walk(floor,list,y,what,r=.22){
  for(let i=1;i<list.length;i++){
    const [a,b]=list[i-1],[c,d]=list[i],n=ceil(hypot(c-a,d-b)/.16)
    for(let k=0;k<=n;k++){
      const u=a+(c-a)*k/n,v=b+(d-b)*k/n,h=floor(u,v,y,r)
      assert.notEqual(h,null,what+' is blocked at '+u.toFixed(2)+' '+v.toFixed(2)+' height '+y)
      y=h
    }
  }
  return y
}
const both=(floor,list,y,what,r)=>{const end=walk(floor,list,y,what,r);walk(floor,[...list].reverse(),end,what+' back',r);return end}
const saturday=Date.UTC(2026,3,11)/864e5,monday=saturday+2

test('Parliament and the museum stand clear of every road and every other site',()=>{
  assert.equal(mine.filter(Boolean).length,4)
  for(const s of mine){
    for(let u=-s.w/2;u<=s.w/2;u+=3)for(let v=-s.d/2;v<=s.d/2;v+=3){
      const p=s.world([u,v])
      assert.ok(!city.surface(p.x,p.z,2.44),s.id+' covers a road or a footpath at '+u+' '+v)
      const other=everything.find(a=>!mine.includes(a)&&a.contains(p.x,p.z))
      assert.ok(!other,s.id+' and '+other?.id+' share ground')
    }
  }
})

test('the pavement outside both fences reaches the footpath of the city, with no bare strip between',()=>{
  const from=(frame,paved,a,b,n,make,what)=>{
    for(let i=0;i<=n;i++){
      const [u,v,du,dv]=make(a+(b-a)*i/n);let met=false
      for(let k=.3;k<30&&!met;k+=.2){
        const q=[u+du*k,v+dv*k],p=frame.toWorld(...q)
        met=!!city.surface(p.x,p.z,2.44)
        assert.ok(met||paved(...q)||mine.some(s=>s.contains(p.x,p.z,.2)),what+' is bare at '+q.map(n=>n.toFixed(1)))
      }
      assert.ok(met,what+' never meets the footpath at '+u.toFixed(1)+' '+v.toFixed(1))
    }
  }
  from(S,avenue,S.lawn[0]+1,S.lawn[1]-1,60,u=>[u,S.front(u),0,1],'Manik Mia Avenue')
  // Along Mirpur Road and Begum Rokeya Sarani, straight out from the fence.
  for(const [[a,b],[p,q]] of [[0,2],[1,3]].map(k=>S.corner.slice(...k)).concat([[0,2],[1,3],[2,4]].map(k=>S.flank.slice(...k)))){
    const l=hypot(p-a,q-b),n=[(q-b)/l,-(p-a)/l]
    from(S,avenue,.03,.97,40,t=>[a+(p-a)*t,b+(q-b)*t,...n],'the side at '+a)
  }
  // It never lies on a carriageway, and between its edge and the road there is
  // no slit through which bare earth shows.
  for(const [frame,paved,lines,u0,u1,v0,v1] of [[S,avenue,S.kerbs,-600,500,-262,440],[J,street,[edge],-340,70,-100,110]]){
    const road=(u,v)=>{const p=frame.toWorld(u,v);return !!city.surface(p.x,p.z,0)},at=(u,v)=>u.toFixed(1)+' '+v.toFixed(1)
    for(let u=u0;u<u1;u+=4.7)for(let v=v0;v<v1;v+=3.1)assert.ok(!paved(u,v)||!road(u,v),'paving on the road at '+at(u,v))
    const low=lines.flatMap(line=>S.skirts(line,paved))
    for(const line of lines)for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],[p,q]=line[i],l=hypot(p-a,q-b),side=paved((a+p)/2+(q-b)/l*.3,(b+q)/2-(p-a)/l*.3)?-1:1
      for(let s=.2;s<l;s+=2.3)for(let d=0;d<3;d+=.4){
        const u=a+(p-a)*s/l+(q-b)/l*side*d,v=b+(q-b)*s/l-(p-a)/l*side*d,met=road(u,v)
        assert.ok(d||!met,'paving on the road at '+at(u,v));if(met)break
        assert.ok(!d||paved(u,v)||low.some(k=>S.inside(k,u,v)),'a slit at '+at(u,v))
      }
    }
  }
  from(S,avenue,S.sides[0]+1,S.sides[1]-1,60,u=>[u,S.back,0,-1],'Lake Road')
  from(J,street,-90,56,40,v=>[J.wallU(v),v,-1,0],'Mirpur Road')
  from(J,street,J.wallU(56)+2,J.sides[1]-1,40,u=>[u,J.southWall(u),0,1],'the road south of the museum')
  // Our grass covers the whole park across Crescent Lake. It reaches under a
  // road only where the city's own park does.
  for(let u=-355;u<495;u+=6)for(let v=-662;v<-272;v+=6){
    const p=S.toWorld(u,v),ours=S.inside(S.park,u,v),at=u+' '+v
    if(ours)assert.ok(city.isPark(p.x,p.z)||!city.surface(p.x,p.z,2.44),'grass on the road at '+at)
    else if(u>-343&&u<479&&v>-650&&v<-345)assert.ok(!city.isPark(p.x,p.z),'the park is dark at '+at)
  }
})

test('no generated house stands on the grounds of the Parliament, and its fence has no hole',()=>{
  const seen=new Set();let looked=0
  for(let u=-620;u<=540;u+=30)for(let v=-310;v<=450;v+=30){
    const p=S.toWorld(u,v),ix=Math.floor(p.x/CELL),iz=Math.floor(p.z/CELL),key=ix+' '+iz
    if(seen.has(key))continue
    seen.add(key)
    for(const l of frontages(city,ix,iz)){
      const x=l.x-l.fx*l.d/2,z=l.z-l.fz*l.d/2,r=Math.max(l.d,l.w)*.55;looked++
      if(everything.some(s=>s.contains(x,z,r)||s.path(x,z,r))||beyond(...S.fromWorld(x,z),r))continue
      for(const a of [-.5,0,.5])for(const d of [0,.5,1]){
        const q=S.fromWorld(l.x+l.fz*l.w*a-l.fx*l.d*d,l.z-l.fx*l.w*a-l.fz*l.d*d)
        assert.ok(!S.inside(S.yard,...q)&&!S.kerbside.some(k=>S.inside(k,...q)),'a house at '+q.map(n=>n.toFixed(1)))
      }
    }
  }
  assert.ok(looked>300,looked+' houses')
  assert.ok(beyond(-528,230,14)&&!beyond(0,200)&&!beyond(-620,200,8))
  // No shop house between Lake Road and the crescent lake, but posts and railing.
  assert.ok(beyond(0,-281,7.6)&&beyond(-347,-279,8)&&!beyond(0,-278,2.25)&&!beyond(533,-323,6.7))
  // The one house on the lawn is ours. Nobody walks through it.
  assert.ok(outside.fenced(-528,230)&&!outside.fenced(-508,230))
  // From the street to the lawn in steps of a person, all the way round.
  const line=[...S.yard,S.yard[0]]
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[p,q]=line[i],l=hypot(p-a,q-b),nx=(q-b)/l,nz=-(p-a)/l
    for(let s=.4;s<l;s+=1.3){
      const u=a+(p-a)*s/l,v=b+(q-b)*s/l
      // The two gates on the avenue are moving leaves.
      if(S.gates.some(g=>abs(u-g.u)<g.w/2+.6)&&v>300)continue
      let stopped=false
      for(let k=-1.6;k<1.7&&!stopped;k+=.16){const [x,z]=[u+nx*k,v+nz*k];stopped=outside.fenced(x,z)||F(x,z,0)===null}
      assert.ok(stopped,'the fence is open at '+u.toFixed(1)+' '+v.toFixed(1))
    }
  }
})

test('the museum can be walked from Mirpur Road to every panel and out again',()=>{
  const start=J.fromWorld(mine[2].entry.x,mine[2].entry.z)
  let y=both(H,[start,visit.counter.player,[J.mirpur(-54)+2.4,-54],[visit.G-2.4,-60.4],...J.path.slice(1),[-5,-24.4],[-5,-18.4]],0,'the drive')
  assert.ok(abs(y-J.levels[0])<.01)
  const [ground,upper]=visit.floors.map(f=>Array.from({length:ceil(f.line.l*2)+1},(_,i)=>f.line.at(i/2)))
  both(H,ground,J.levels[0],'the ground floor')
  both(H,upper,J.levels[1],'the upper floor')
  // Both stairs, and the round theatre.
  y=both(H,[[-28.95,-6.2],[-28.95,-12.6],[-25.8,-12.6],[-25.8,-6.4]],J.levels[0],'the stairs up');assert.ok(abs(y-J.levels[1])<.01)
  y=both(H,[[-12.6,-1.7],[-12.6,9.6],[-10,9.6],[-10,8.3],[-1.4,8.3]],J.levels[1],'the stairs down');assert.ok(abs(y-J.levels[0])<.01)
  y=both(H,[[-10,16],[-10,24],...J.garden.slice(1),[visit.G+2,-60.4],[visit.G-2.4,-60.4],start],J.levels[0],'the garden');assert.equal(y,0)
  for(const [i,f] of visit.floors.entries())for(const {b,s} of f.stops)
    both(H,[f.line.at(s),...visit.detour(b),b.read],J.levels[i],'panel '+b.id)
  for(const w of visit.ways)for(const {b,s} of w.stops)both(H,[w.line.at(s),b.read],0,'panel '+b.id)
  const reached=[...visit.floors,...visit.ways].flatMap(f=>f.stops.map(s=>s.b.id))
  assert.deepEqual(reached.sort(),J.boards.map(b=>b.id).sort())
})

test('benches, counter, queue and staff have free ground, and nobody can walk through the shut house',()=>{
  for(const s of visit.seats){
    assert.notEqual(H(...s.behind,s.y),null,'behind the bench at '+s.u+' '+s.v)
    assert.equal(H(s.u,s.v,s.y),null,'a bench is solid')
  }
  for(let k=1;k<5;k++)assert.equal(H(...visit.slot(k),0),0)
  for(const p of [visit.counter.player,visit.counter.guest,visit.exit])assert.equal(H(...p,0),0)
  assert.equal(H(visit.staff.guard.x,visit.staff.guard.z,0),0)
  assert.notEqual(H(visit.staff.hall.x,visit.staff.hall.z,.3),null)
  assert.notEqual(H(visit.staff.upper.x,visit.staff.upper.z,4.9),null)
  // The walls round the grounds have one opening, the gate on Mirpur Road.
  let holes=0
  for(let v=-84;v<50;v+=.4){const u=J.wallU(v);let free=true;for(let k=-1;k<4;k+=.2)if(H(u+k,v,0)===null)free=false;if(free)holes++}
  assert.ok(holes*.4<J.gate.w&&holes*.4>J.gate.w-2,'opening of '+holes*.4+' m')
  for(let u=-290;u<60;u+=.4)assert.ok([-1,-.5,0,.5,1].some(k=>H(u,J.southWall(u)+k*.3,0)===null),'the wall on Lake Road is open at '+u)
  // Windows and panels do not share a wall.
  const side={n:'v',s:'v',e:'u',w:'u'}
  for(const b of J.boards)if(b.room)for(const w of J.windows)if(!w.blind&&w.f===b.f&&w.side===b.side){
    const wall=J.roomById[b.room].box[{w:0,n:1,e:2,s:3}[b.side]],outer=J.outline.some(p=>abs(p[side[b.side]==='v'?1:0]-wall)<.8)
    if(outer)assert.ok(abs(w.at-b.at)>J.boardSize.w/2+(w.r||1),b.id+' hangs over a window')
  }
})

const latin=/[A-Za-z0-9]/,bengali=/[\u0980-\u09ff]/
const sentences=text=>text.split(/[।.?](?:\s|$)/).filter(s=>s.trim()).length
test('every panel has a date, a place, two languages and a source',()=>{
  assert.equal(panels.length,31);assert.deepEqual(panels.map(p=>p.id).sort(),J.boards.map(b=>b.id).sort())
  for(const p of panels){
    assert.ok(about[p.about],p.id)
    for(const key of ['title','date','place','text']){
      const [bn,en]=p[key]
      assert.match(bn,bengali,p.id+' '+key);assert.doesNotMatch(bn,latin,p.id+' '+key+' keeps Bangla letters and digits')
      assert.match(en,/[A-Za-z0-9]/);assert.doesNotMatch(en,bengali,p.id+' '+key)
      assert.doesNotMatch(bn+en,/!/,p.id+' stays calm')
    }
    assert.match(p.date[0]+p.place[0],/[\u09e6-\u09ef]|ঢাকা|জাদুঘর|খেলা/)
    assert.match(p.date[1],/20\d\d|19\d\d/,p.id+' has a year')
    assert.ok(p.source.length>12&&/\d{4}/.test(p.source),p.id+' names a dated source')
    for(const text of p.text)assert.ok(sentences(text)>=2&&sentences(text)<=4,p.id+' has '+sentences(text)+' sentences')
  }
  // What was found after the uprising and what the museum shows are told apart.
  assert.equal(panelById.found.about,'found');assert.equal(panelById.glass.about,'today');assert.equal(panelById.objects.about,'ours')
  // The days people come to learn about.
  for(const id of ['circular','ruling','blockade','july15','july16','july17','july18','blackout','july19','curfew','verdict','august4','august5','august8','dead','injured','making'])assert.ok(panelById[id],id)
})

test('numbers name their sources and the lights on the tables show the same ones',()=>{
  const {dead}=panelById
  assert.match(dead.text[1],/843/);assert.match(dead.text[1],/1,400/);assert.match(dead.text[1],/do not agree/)
  assert.match(dead.source,/OHCHR/);assert.match(dead.source,/Prothom Alo/)
  for(const f of J.fields){
    const text=panelById[f.id].text[1].replace(/,/g,'')
    assert.ok(text.includes(f.id==='july16'?'Six':String(f.lit)),f.id+' '+f.lit)
    assert.ok(text.includes(f.id==='july16'?'Six':String(f.all)),f.id+' '+f.all)
    assert.ok(labels.counts[f.id])
  }
  // Fifty-six and seven of a hundred, as the cubes stand.
  const sum=list=>list.filter(Boolean).slice(0,-1).reduce((n,[,en])=>n+ +en,0)
  assert.equal(sum(labels.shares.before),56);assert.equal(sum(labels.shares.now),7)
})

test('all other lines come in both languages',()=>{
  const pairs=[...Object.values(guide),...Object.values(titles),...Object.values(lines),...bookLines,...Object.values(words),...cards.flatMap(c=>[[c.bn,c.en],c.text]),places,...Object.values(about)]
  for(const [bn,en] of pairs){assert.match(bn,bengali);assert.doesNotMatch(bn,latin,bn);assert.match(en,/[A-Za-z]/);assert.doesNotMatch(en,bengali);assert.doesNotMatch(bn+en,/!/)}
  for(const r of J.rooms)if(!['stairs','bridge'].includes(r.id))assert.ok(guide[r.id],'the written guide knows '+r.id)
  for(const c of cards)assert.ok(c.source)
  assert.ok(bookLines.length>=4)
  // Whatever is said has an id of its own, so that a recording can follow.
  const said=[...Object.values(spoken),...Object.values(tour)]
  assert.equal(new Set(said.map(a=>a.id)).size,said.length)
  for(const a of said){
    assert.match(a.id,/^(museum|parliament)-[a-z]+$/);assert.ok(a.who&&a.name&&a.bn&&a.en,a.id)
    assert.ok(a.silent||a.seconds>0&&existsSync('public/audio/civic/'+a.id+'.mp3'),a.id)
  }
})

test('opening hours are the published ones and the reason for a shut gate is told',()=>{
  const at=(day,minute,more)=>visit.museumState({ordinal:day,minute,...more})
  assert.equal(at(saturday,659).state,'early');assert.equal(at(saturday,660).state,'open')
  assert.equal(at(saturday,1050).state,'soon');assert.equal(at(saturday,1050).open,true);assert.equal(at(saturday,1080).state,'late')
  assert.equal(at(saturday-1,880).open,false);assert.equal(at(saturday-1,900).open,true);assert.equal(at(saturday-1,1109).open,true);assert.equal(at(saturday-1,1110).open,false)
  assert.equal(at(saturday-2,720).why,'thursday')
  for(const day of ['2026-02-21','2026-03-26','2026-04-14','2026-08-05','2026-12-25'])assert.equal(at(Date.parse(day)/864e5,720).open,false,day)
  const victory=at(Date.parse('2026-12-16')/864e5,720);assert.ok(victory.open&&victory.free)
  assert.equal(at(saturday,720,{eid:true}).open,false);assert.equal(at(saturday,720,{hartal:true}).open,true)
  const why=(day,minute)=>visit.reason(at(day,minute),{ordinal:day,minute})
  assert.deepEqual(why(saturday,600),['আজ বেলা ১১টায় খুলবে।','Opens today at 11:00.'])
  assert.deepEqual(why(saturday-1,600),['আজ বিকেল ৩টায় খুলবে।','Opens today at 15:00.'])
  assert.deepEqual(why(saturday-2,720),['বৃহস্পতিবার বন্ধ। খুলবে কাল বিকেল ৩টায়।','Closed on Thursdays. Opens again tomorrow at 15:00.'])
  // Wednesday evening: Thursday is skipped.
  assert.match(why(saturday-3,1200)[1],/on Friday at 15:00/)
  // Every day of a year has a next opening within a few days.
  for(let i=0;i<366;i++)assert.ok(visit.nextDay(saturday+i).days<=3)
})

// A small game around the visit: a player, a clock, a purse and a page.
function game(day,minute,quality='High'){
  let page=null
  const now=()=>typeof page==='function'?page():page
  const g={pos:new Vector3(),type:'foot',yaw:0,camYaw:0,time:0,speed:0,heat:0,cash:500,health:80,said:[],
    clock:{ordinal:day,minute,rain:0,friday:(day+4)%7===5},settings:{quality,subtitle:'English'},
    landmarks:{byId:new Map(mine.map(s=>[s.id,s]))},ledger:{living:{visits:{},treats:0}},alert(t){g.said.push(t)},
    living:{sheet:{open(p){page=p},close(){const p=now();page=null;p?.closed?.()},get active(){return !!page}}}}
  return {g,page:now,press:id=>now().act(id)}
}
function museumDay(day,minute,quality){
  const game_=game(day,minute,quality),{g}=game_,part=visit.createJulyDay(g)
  part.attach(new Group())
  const put=(u,v,y=0,yaw=0)=>{const p=J.toWorld(u,v);g.pos.set(p.x,y,p.z);g.yaw=g.camYaw=J.frame.yaw+yaw}
  // `each` looks at the place after every step.
  const run=(seconds,each)=>{for(let t=0;t<seconds;t+=.1){g.time+=.1;g.clock.minute+=.05;part.update(.1);each?.()}}
  return {...game_,part,put,run,free:(u,v)=>{const p=J.toWorld(u,v);return !part.blocked(p.x,p.z)}}
}

test('a visit: ticket, gate, panel, bench, book and the way out',()=>{
  const {g,page,press,part,put,run,free}=museumDay(saturday,720)
  put(visit.G-2.5,-60);run(6)
  // The gate stands open, but not for somebody without a ticket.
  assert.equal(part.slide,1);assert.equal(free(visit.G-.1,-60),false);assert.match(g.said.at(-1),/ticket/i)
  put(...visit.counter.player);run(.3)
  assert.equal(part.prompt()[0],'E');part.interact()
  assert.equal(page().rows[0].id,'buy');press('about');assert.match(page().extra,/OpenStreetMap/);press('back')
  press('buy')
  assert.equal(g.cash,450);assert.equal(g.ledger.living.visits['july-ticket'],saturday);assert.equal(g.living.sheet.active,false)
  part.interact();assert.equal(page().rows[0].disabled,true);press('buy');assert.equal(g.cash,450,'nobody pays twice');g.living.sheet.close()
  put(visit.G-2.5,-60);run(.3);assert.equal(free(visit.G-.1,-60),true)
  assert.equal(part.calm,false);put(-280,-56);run(.3);assert.equal(part.calm,true)
  // Every panel is read where people stop for it, and it is the right one.
  for(const b of J.boards){
    put(...b.read,b.y,b.yaw+PI);run(.2)
    const [key,label]=part.prompt()||[]
    assert.equal(key,'E',b.id);assert.ok(label.includes(panelById[b.id].title[1]),b.id+': '+label)
    part.interact();const p=page()
    assert.equal(p.title,panelById[b.id].title[1]);assert.match(p.extra,/সূত্র · Source/);assert.match(p.extra,/<time>/)
    g.settings.subtitle='বাংলা';assert.equal(page().title,panelById[b.id].title[0]);g.settings.subtitle='English'
    assert.equal(part.prompt(),null,'no second prompt behind a page');g.living.sheet.close()
  }
  for(const s of visit.seats){
    put(...s.behind,s.y);run(.2)
    if(part.prompt()?.[1]!=='Sit down')continue                // somebody else has it
    part.interact();assert.ok(g.seat?.bench);assert.ok(abs(g.seat.y-s.y)<.01);assert.ok(part.help)
    const [u,v]=J.fromWorld(g.pos.x,g.pos.z);assert.notEqual(H(u,v,s.y),null)
    assert.equal(part.input('KeyW'),true);assert.equal(g.seat,null)
  }
  put(J.props.book.u-.9,J.props.book.v,.3);run(.2);part.interact()
  assert.equal(page().rows.length,bookLines.length);press('line-1');press('line-2')
  assert.equal(g.ledger.living.visits['july-book-1'],saturday);assert.equal(g.ledger.living.visits['july-book-2'],undefined,'one line a day')
  g.living.sheet.close()
  for(const id of Object.keys(g.ledger.living.visits))assert.match(id,/^[\w-]{1,40}$/)
  // No blows and no horn in the grounds, and E outside of them is untouched.
  assert.equal(part.input('KeyJ'),true);put(-330,-60);run(.3);assert.equal(part.input('KeyJ'),false)
  put(visit.G+3,-60);run(2);assert.equal(free(visit.G,-60),true,'the way out')
})

test('people in the museum never stand in a wall, and closing time leaves nobody behind',()=>{
  for(const quality of ['High','Performance']){
    const {g,part,put,run}=museumDay(saturday,705,quality)
    const look=()=>{
      let n=0
      for(const c of part.crowds)for(const a of c.list){
        const p=a.p.actor.position;n++
        if(a.sits||a.over||a.id==='Ticket clerk')continue
        const h=H(p.x,p.z,p.y,.16)
        assert.ok(h!==null&&abs(h-p.y)<.45,a.id+' at '+p.x.toFixed(1)+' '+p.z.toFixed(1)+' height '+p.y.toFixed(1))
      }
      assert.ok(n<=(quality==='High'?26:12),n+' people')
    }
    const most=[0,0,0]
    for(const [u,v,y] of [[-316,-54,0],[-200,-55,0],[-5,-30,0],[-5,-12,.3],[20,-10,.3],[-26,4,.3],[-10,-12,4.9],[30,-9,4.9],[2,2,4.9],[-34,5,4.9],[-10,26,0],[-238,-18,0]]){
      put(u,v,y,u*.7);run(22,look);part.people.forEach((n,i)=>most[i]=Math.max(most[i],n))
    }
    assert.ok(most.every(n=>n>=2),'somebody is there: '+most)
    // Closing time with the player upstairs, then with a clock that jumps.
    put(2,2,4.9);g.clock.minute=1076;run(9,look)
    assert.equal(part.state.state,'late');assert.match(g.said.join(' '),/closes in 30 minutes.*closed/)
    run(80,look)
    const [u,v]=J.fromWorld(g.pos.x,g.pos.z)
    assert.ok(hypot(u-visit.exit[0],v-visit.exit[1])<.01,'shown to the street');assert.equal(H(u,v,0),0);assert.equal(g.pos.y,0)
    run(20,look);assert.deepEqual(part.people.slice(1),[0,0]);assert.ok(part.people[0]<=2);assert.equal(part.slide,0)
    put(-280,-56);g.clock.minute=1300;run(40)
    assert.equal(visit.grounds(...J.fromWorld(g.pos.x,g.pos.z)),false,'nobody stays for the night')
    // Whoever is out stays out.
    put(visit.G-2.5,-60);run(1);const p=J.toWorld(visit.G-.1,-60);assert.equal(part.blocked(p.x,p.z),true);assert.match(g.said.at(-1),/Closed for today/)
    part.detach();assert.deepEqual(part.people,[0,0,0])
  }
})

test('the Assembly building has its published proportions',()=>{
  // Banglapedia: outer blocks 110 ft, middle 155 ft. Marble every five feet.
  assert.equal(S.lift,1.524);assert.ok(abs(S.roof-33.53)<.02);assert.ok(abs(S.crown-47.24)<.02)
  // South Plaza stands 20 ft 6 in above the lawn, reached by a walk with no jump.
  assert.ok(abs(S.plaza.top-6.25)<.01)
  const top=both(F,[[88,S.front(88)+3.4],[97,S.front(97)+3.4],[104,S.front(104)+1.6]],0,'the pavement');assert.equal(top,0)
  const y=both(F,[[104,S.front(104)-4],[104,300],[40,236],[22,168],[1.5,119.5],[0,93]],0,'lawn, plaza and bridge')
  assert.ok(abs(y-S.plaza.top)<.02)
  // Behind the doors and in the lake nobody can walk.
  assert.equal(F(0,88,S.plaza.top),null);assert.equal(F(-60,20,0),null);assert.equal(F(100,20,0),null)
})

test('every trunk that stops a walker is drawn, also on Performance',()=>{
  for(const quality of ['Performance','High'])for(const [plants,reach] of [[wood(),t=>t[1]>S.inner||t[0]<S.sides[0]||t[1]<S.back],[garden(),()=>true]]){
    // Palms come first, then trunks and crowns of each group of trees in turn.
    const m=new Matrix4(),p=new Vector3(),there=new Set()
    for(const drawn of grove(quality,plants).children.filter((_,i)=>i>1&&i%2<1))for(let i=0;i<drawn.count;i++){drawn.getMatrixAt(i,m);p.setFromMatrixPosition(m);there.add(p.x.toFixed(1)+' '+p.z.toFixed(1))}
    for(const t of plants.trees)if(reach(t))assert.ok(there.has(t[0].toFixed(1)+' '+t[1].toFixed(1)),quality+' leaves out the tree at '+t.slice(0,2).map(n=>n.toFixed(1)))
  }
})

test('trees far from the player stay out of the shadow map, and the lake is mirrored only near its shore',()=>{
  const trees=grove('High'),spots=o=>{const m=new Matrix4(),p=new Vector3();return Array.from({length:o.count},(_,i)=>(o.getMatrixAt(i,m),p.setFromMatrixPosition(m),[p.x,p.z]))}
  const key=o=>spots(o).map(p=>p.map(n=>n.toFixed(2)).join()).sort().join(' '),was=trees.children.map(key)
  for(const [u,v] of [[0,408],[-330,-243]]){
    nearest(trees,u,v)
    for(const [i,o] of trees.children.entries()){
      assert.equal(key(o),was[i])
      const all=o.count,list=spots(o).map(([x,z])=>hypot(x-u,z-v))
      o.onBeforeShadow(null,o);assert.equal(o.count,list.filter(d=>d<96).length);assert.ok(list.slice(0,o.count).every(d=>d<96));assert.ok(o.count<all)
      o.onAfterShadow(null,o);assert.equal(o.count,all)
    }
  }
  assert.equal(toShore(0,92),0);assert.ok(toShore(-330,-243)<20);assert.ok(toShore(0,408)>200)
})

test('Parliament: the public edge is open, the lawn needs the desk and the doors stay shut',()=>{
  const {g,page,press}=game(monday,700),part=outside.createSangsadDay(g)
  part.attach(new Group())
  const put=(u,v,y=0)=>{const p=S.toWorld(u,v);g.pos.set(p.x,y,p.z);g.yaw=g.camYaw=S.frame.yaw}
  const run=(seconds,each)=>{for(let t=0;t<seconds;t+=.1){g.time+=.1;g.clock.minute+=.05;part.update(.1);each?.()}}
  const free=(u,v)=>{const p=S.toWorld(u,v);return !part.blocked(p.x,p.z)}
  const east=S.gates[1]
  put(east.u,S.front(east.u)+2);run(3)
  assert.equal(free(east.u,S.front(east.u)+.1),false);assert.match(g.said.at(-1),/visitors.? table/i)
  put(desk.u,S.front(desk.u)+2.4);run(.3);part.interact()
  press('plaza');assert.match(page().extra,/223,000/);press('back');press('join')
  assert.equal(g.ledger.living.visits['sangsad-tour'],monday);assert.equal(g.living.sheet.active,false)
  put(east.u,S.front(east.u)+2);run(4);assert.equal(free(east.u,S.front(east.u)+.1),true)
  // The keys for fists are off in here, and the hint line does not offer them.
  put(0,300);run(.3);assert.equal(part.calm,true);assert.equal(part.input('KeyJ'),true);assert.doesNotMatch(part.help,/Punch|Block/)
  put(0,92,S.plaza.top);run(.3);assert.match(part.prompt()[1],/Doors/);part.interact();assert.match(g.said.at(-1),/pass/)
  // The card on the screen may then name the Parliament, not the road behind the lake.
  const lakeside=g.landmarks.byId.get('crescent-lake');assert.equal(lakeside.shownAs?.bn,'জাতীয় সংসদ ভবন')
  const look=()=>{for(const a of part.crowd.list){const p=a.p.actor.position;if(a.pose||a.over||a.id==='Visitors’ clerk')continue;const h=F(p.x,p.z,p.y,.16);assert.ok(h!==null&&abs(h-p.y)<.5,a.id+' at '+p.x.toFixed(1)+' '+p.z.toFixed(1))}}
  put(60,200,3);run(90,look);assert.ok(part.people>3)
  // After hours the visitor is asked to go and is led out in the end.
  g.clock.minute=1019;put(40,300);run(100,look)
  const [u,v]=S.fromWorld(g.pos.x,g.pos.z);assert.ok(v>S.front(u));assert.equal(F(u,v,0),0)
  // Dusk on the avenue: runners, walkers and the peanut seller.
  put(-20,S.front(-20)+3);g.clock.minute=1080;run(40,look);assert.equal(lakeside.shownAs,null)
  const ids=part.crowd.list.map(a=>a.id).join(' ');for(const who of [/Runner/,/Walker/,/Child/,/Peanut/,/Jhalmuri/,/Sitting/])assert.match(ids,who)
  // The family keeps together, on the way and at the stops.
  let apart=0
  run(200,()=>{
    look();const [a,b,c]=['Walker 0a','Walker 0b','Child 0'].map(id=>part.crowd.list.find(x=>x.id===id).p.actor.position)
    apart=Math.max(apart,hypot(a.x-b.x,a.z-b.z),hypot(a.x-c.x,a.z-c.z))
  })
  assert.ok(apart<2.2,'the family is '+apart.toFixed(2)+' m apart')
  for(const v of outside.vendors){
    put(v.u,S.front(v.u)+2.5);run(.5);const cash=g.cash;assert.match(part.prompt()[1],/৳/);part.interact();assert.equal(cash-g.cash,v.price)
    const p=S.toWorld(v.u,S.front(v.u)+1.7);assert.equal(part.blocked(p.x,p.z),true)
  }
  put(pavement.at[2],S.front(pavement.at[2])+pavement.out+.8);run(.3);part.interact();assert.ok(g.seat?.bench);assert.equal(part.input('Space'),true)
  assert.equal(part.calm,false);assert.ok(!part.input('KeyJ'));assert.equal(part.help,null)
  // The benches on Lake Road can be used too, and one looks at the lake there.
  put(benchesByLake.at[2],benchesByLake.v-1);run(.3);assert.deepEqual(part.prompt(),['E','Sit down']);part.interact()
  assert.equal(g.seat?.yaw,S.frame.yaw);assert.ok(S.fromWorld(g.pos.x,g.pos.z)[1]<benchesByLake.v);part.input('KeyE');assert.equal(g.seat,null)
  assert.equal(outside.deskOpen({ordinal:saturday,minute:700}),'off');assert.equal(outside.deskOpen({ordinal:monday,minute:599}),'shut');assert.equal(outside.deskOpen({ordinal:monday,minute:600}),'open')
  // Rain empties the avenue.
  assert.deepEqual(outside.strollers({minute:1080,rain:.6},'High'),{runners:0,pairs:0,sitting:0,children:0})
})

test('both places can be pinned from the activity menu',()=>{
  const {g}=game(saturday,720),a=visit.createJulyDay(g),b=outside.createSangsadDay(g)
  for(const part of [a,b]){
    const [row]=part.rows();assert.ok(row.id&&row.name&&row.info&&row.tag)
    assert.equal(part.act('something else'),false);assert.equal(part.act(row.id),true);assert.equal(g.waypoint.name,row.name);assert.ok(Number.isFinite(g.target.x))
  }
})
