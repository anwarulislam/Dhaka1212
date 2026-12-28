// The corners that a walk round the Parliament, the July museum, the
// planetarium, the Military Museum, the Central Library and Bijoy Sarani found
// open: tickets and tours that came too late, closing rules that ended in the
// wrong place, ways round a shut gate, and houses in the stairs of a footbridge.
import {lab,streets} from './bijoy-landmarks-lab.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {Group,PerspectiveCamera,Ray,Scene,Vector3} from 'three'
import {sitesFor} from '../src/landmarks.js'
import {compileSite} from '../src/landmark-kit.js'
import {sites as campus} from '../src/landmark-du.js'
import {load} from '../scripts/city-facade-survey.mjs'
import {reserveMetro} from '../src/metro-ground.js'
import {identify} from '../src/street-signs.js'
import * as P from '../src/novotheatre-plan.js'
import * as M from '../src/military-museum-plan.js'
import * as S from '../src/sangsad-map.js'
import * as J from '../src/july-map.js'
import * as street from '../src/bijoy-street.js'
import {clearance} from '../src/bijoy-plan.js'
import {length as showTime} from '../src/novotheatre-sky.js'
import {lines as words} from '../src/sangsad-text.js'
import {hours as library} from '../src/campus-west-day.js'
import {createNovotheatre} from '../src/novotheatre.js'
import {createMilitaryMuseum} from '../src/military-museum.js'

registerHooks({load(url,context,next){return url.endsWith('.css')?{format:'module',source:'',shortCircuit:true}:next(url,context)}})
const parliament=await import('../src/sangsad-day.js'),july=await import('../src/july-day.js'),{createCampusWest}=await import('../src/campus-west.js')
const {abs,atan2,ceil,cos,floor,hypot,max,min,sin}=Math
const both={novotheatre:createNovotheatre,militaryMuseum:createMilitaryMuseum},city=streets()
const at=(u,v)=>P.ground.to(u,v),H=(a,c)=>P.house.to(a,c),L=(u,v)=>M.toWorld(u,v)
const [wednesday,thursday,monday]=['2026-04-08','2026-04-09','2026-04-13'],day=date=>Date.parse(date)/864e5

// ----- the planetarium and the museum beside it -----
// Goes from place to place, and round anybody who stands on the way.
function go(t,list,pace=2.4){
  const {pos}=t.g
  for(const [x,z] of list){
    let left=t.walk(x,z,{pace,most:hypot(x-pos.x,z-pos.z)/pace+3})
    for(const side of [.9,-.9,1.4,-1.4])if(left>.6){const dx=(x-pos.x)/left,dz=(z-pos.z)/left;t.walk(pos.x+dz*side,pos.z-dx*side,{pace,most:1});left=t.walk(x,z,{pace,most:12})}
    assert.ok(left<1,'stuck before '+[x,z].map(n=>n.toFixed(1))+' at '+[pos.x,pos.z].map(n=>n.toFixed(1))+' '+t.said.at(-1))
  }
}
const wing=(t,d)=>H(...P.wingAt(-1,t,d))
const toHall=[at(-31.6,60.4),at(...P.gateAt(0,3)),at(...P.gateAt(0,-3)),at(-31,41.5),H(39.6*sin(-.56),39.6*cos(-.56)),H(30*sin(-.5),30*cos(-.5)),
  wing(3.9,2.7),wing(3.4,-4.6),wing(3.4,-9),H(-25.6,4.2),H(-24,-3),H(-19,-2.6)]
const seat=[H(-14.2,-2),H(-13,6.6),H(0,5.9),H(0,.9),H(3,.55)]

test('a ticket for the planetarium always leads to a seat, also the last one of the day',()=>{
  // Six minutes before the end of the sale, at the pace of somebody who walks.
  for(const [date,hour] of [[monday,18+28/60],['2026-04-10',18+44/60]]){
    const t=lab({makers:both,date,hour}),{g}=t,n=g.novotheatre
    try{
      t.place(...at(-54.6,58.6));t.run(3);assert.match(t.prompt()[1],/Tickets/);t.press()
      g.living.sheet.active().act('buy');assert.equal(g.cash,500-P.price,'the ticket is still on sale')
      go(t,toHall,2.55);t.run(1.5)
      const last=P.novoDay(g.clock.ordinal).shows.at(-1).at;assert.ok(g.clock.minute>last+4,'the way took its time')
      go(t,seat);assert.ok(P.inHall(...P.house.from(g.pos.x,g.pos.z)),'the doors of the hall opened')
      assert.match(t.prompt()[1],/Sit down/);t.press();assert.ok(n.show.running);t.run(showTime+3);assert.ok(!n.show.running)
      // It is shown once more to nobody, and nobody is shut in.
      t.press();assert.ok(!g.seat);assert.equal(n.hallOpen,false)
      // Along the row to the aisle first.
      go(t,[H(0,P.house.from(g.pos.x,g.pos.z)[1]),H(0,5.9),H(-13,6.6),H(-14.2,-2),toHall.at(-1),toHall.at(-2)])
    }finally{t.end()}
  }
})

test('when nothing is left today the window says so and sells nothing',()=>{
  const t=lab({makers:both,date:monday,hour:18+40/60}),{g}=t
  try{
    t.place(...at(-54.6,58.6));t.run(3);assert.match(t.prompt()[1],/No more shows/);t.press()
    const page=g.living.sheet.active();assert.match(page.rows[0].label,/আর কোনো প্রদর্শনী নেই/);assert.match(page.rows[0].description,/no other show today.*tomorrow at 10:00/i);assert.ok(page.rows[0].disabled)
    page.act('buy');assert.equal(g.cash,500)
  }finally{t.end()}
})

// Everything one can reach on foot from the pavement, in steps of a foot.
function reach(t,start,[u0,v0,u1,v1],step=.3){
  const {g}=t,nu=ceil((u1-u0)/step),nv=ceil((v1-v0)/step),seen=new Uint8Array(nu*nv),place=i=>[u0+i%nu*step,v0+floor(i/nu)*step]
  const list=[floor((start[0]-u0)/step)+nu*floor((start[1]-v0)/step)];seen[list[0]]=1
  while(list.length){
    const i=list.pop(),p=place(i),[x,z]=at(...p);g.pos.set(x,0,z)
    for(const d of [1,-1,nu,-nu]){
      const k=i+d;if(k<0||k>=nu*nv||seen[k]||abs(d)===1&&floor(k/nu)!==floor(i/nu))continue
      const [X,Z]=at(...place(k)),h=g.landmarks.height(X,Z,0,.24)
      if(h===null||h>.5||t.parts.some(p=>p.blocked?.(X,Z)&&!p.blocked(x,z)))continue
      seen[k]=1;list.push(k)
    }
  }
  return Array.from(seen.keys()).filter(i=>seen[i]).map(place)
}
test('at night no way leads into the planetarium or the museum',()=>{
  for(const [date,hour] of [[thursday,22],[wednesday,12]]){
    const t=lab({makers:both,date,hour})
    try{
      t.place(...at(52.8,71));t.run(4);t.place(...at(0,72));t.run(3)
      const found=reach(t,[0,72],[-82,-82,272,74]);assert.ok(found.length>50000)
      const novo=found.filter(([u,v])=>abs(u)<30&&v>30&&v<42||abs(u-50)<4&&v>40&&v<58),museum=found.filter(p=>{const [u,v]=M.toLot(...at(...p));return u>-93&&u<86&&v>-64&&v<56})
      assert.equal(novo.length,0,'inside the planetarium at '+novo[0]);assert.equal(museum.length,0,'inside the museum at '+museum[0])
    }finally{t.end()}
  }
})

test('the gate for cars gives its reason, is drawn where it stands, and lets everybody out',()=>{
  const t=lab({makers:both,date:thursday,hour:22}),{g}=t,n=g.novotheatre
  const span=()=>{const b=n.parts.wheels.geometry.boundingBox||(n.parts.wheels.geometry.computeBoundingBox(),n.parts.wheels.geometry.boundingBox);return [b.min.x,b.max.x].map(x=>{const p=new Vector3(x,1,0).applyMatrix4(n.parts.wheels.matrixWorld);return P.ground.from(p.x,p.z)})}
  try{
    t.place(...at(52.8,71));t.run(4);t.said.length=0
    assert.ok(t.walk(...at(52.8,58),{most:5})>5,'it is shut');assert.equal(t.said.length,1);assert.match(t.said[0],/বন্ধ/);assert.equal(t.prompt()[1],'Closed gate')
    const [a,b]=span();assert.ok(min(a[0],b[0])<48.4&&max(a[0],b[0])>57.2,'the leaf fills the opening');assert.ok(abs(a[1]-64.78)<.3&&abs(b[1]-64.78)<.3)
    // Somebody is still inside: out by the one and by the other gate.
    for(const [from,to] of [[[50,47],[52.8,70]],[P.gateAt(0,-9),P.gateAt(0,4)]]){t.place(...at(...from));t.run(.5);assert.equal(t.walk(...at(...to),{most:20}),0,'locked in at '+from)}
    // In opening hours cars and people come in, and the leaf is out of the way.
    t.set(10);t.set(12);t.place(...at(52.8,71));t.run(6);assert.equal(t.walk(...at(52.8,56),{most:12}),0);assert.ok(max(...span().map(p=>p[0]))<48.6)
  }finally{t.end()}
})

test('outside the walls of planetarium and museum nobody is sent away, behind them everybody is',()=>{
  const t=lab({makers:both,date:monday,hour:21}),{g}=t,parts=[g.novotheatre,g.militaryMuseum]
  try{
    for(const [what,p] of [['behind the planetarium',at(0,-69.2)],['east of it',at(-69.8,-30)],['west of the museum',L(90.75,-20)],['before the car gate',at(52.8,65.5)],['before the boom',L(-77,59.6)]]){
      t.place(...p);t.run(2);t.said.length=0;assert.ok(!parts.some(n=>n.calm),what+' counts as inside');t.run(80)
      assert.ok(hypot(g.pos.x-p[0],g.pos.z-p[1])<.1&&!t.said.length,what+' '+t.said)
    }
    for(const [what,p] of [['the car park',at(50,47)],['the back yard',at(20,-64)],['the strip between both',L(-98,30)],['the lane behind',L(-110,-50)],['the way in',L(-84,50)]]){
      t.place(...p);t.run(2);assert.ok(parts.filter(n=>n.calm).length===1,what);t.said.length=0;t.place(...p);t.run(80);assert.ok(hypot(g.pos.x-p[0],g.pos.z-p[1])>5&&!parts.some(n=>n.calm),what+' stays open all night')
    }
  }finally{t.end()}
})

// ----- the Parliament and the July museum -----
const everything=sitesFor(city),civic=['sangsad','crescent-lake','july-museum'].map(id=>everything.find(s=>s.id===id)).filter(Boolean)
for(const s of civic){s.blocks=compileSite(s,false).blocks;s.host=s.world(s.meet)}
function visit(make,frame,ordinal,minute){
  let page=null
  const now=()=>typeof page==='function'?page():page
  const g={pos:new Vector3(),type:'foot',yaw:0,camYaw:0,time:0,speed:0,heat:0,cash:500,health:80,said:[],clock:{ordinal,minute,rain:0,friday:(ordinal+4)%7===5},settings:{quality:'High',subtitle:'English'},
    landmarks:{byId:new Map(civic.map(s=>[s.id,s]))},ledger:{living:{visits:{},treats:0}},alert(t){g.said.push(t)},living:{sheet:{open(p){page=p},close(){page=null},get active(){return !!page}}}}
  const part=make(g);part.attach(new Group())
  const where=()=>frame.fromWorld(g.pos.x,g.pos.z)
  return {g,part,where,page:now,put(u,v,y=0){const p=frame.toWorld(u,v);g.pos.set(p.x,y,p.z)},
    run(seconds,each){for(let t=0;t<seconds;t+=.1){g.time+=.1;g.clock.minute+=.05;part.update(.1);if(each?.()===false)return}}}
}
const {hours}=parliament,desk=S.front(104)
function join(t){t.put(106,desk+3);t.run(1);t.g.ledger.living.visits={};const near=[...Array(40)].map((_,i)=>70+i*2).find(u=>{t.put(u,S.front(u)+2.3);return /desk/.test(t.part.prompt()?.[1]||'')});assert.ok(near,'the desk was not found');t.part.interact();const p=t.page();p.act('join');return p}

test('whoever joins the last group at the Parliament gets the whole walk before the grounds close',()=>{
  const t=visit(parliament.createSangsadDay,S,day(monday),hours.to-1),{g,part}=t;join(t)
  const guide=()=>part.crowd.list.find(a=>a.id==='Guide');assert.ok(guide());let doors=0,moved=0
  t.run(900,()=>{
    const a=guide();if(!a)return false
    const {x,z}=a.p.actor.position,before=t.where();if(hypot(before[0]-x,before[1]-z)>30&&doors)moved++
    if(hypot(x-1.5,z-119.5)<1)doors=doors||g.clock.minute
    t.put(x+1,z+1,a.p.actor.position.y)
  })
  assert.ok(doors,'the group never came to the doors');assert.equal(moved,0,'put out on the way');assert.ok(!guide());assert.ok(g.clock.minute<hours.end,'back at '+g.clock.minute);assert.ok(!g.said.includes(words.late[1]))
  // Every text names the same hour.
  const bn=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]),[a,b]=[hours.from/60,hours.to/60],span=a+':00–'+b+':00'
  for(const l of [words.shut,words.off]){assert.ok(l[0].includes(bn(a)+'টা–'+bn(b)+'টা'),l[0]);assert.ok(l[1].includes(span),l[1])}
  const closed=visit(parliament.createSangsadDay,S,day(monday),hours.to+5);assert.ok(join(closed).note.includes(span));assert.equal(closed.part.crowd.list.some(a=>a.tour),false)
  assert.ok(readFileSync('docs/living-dhaka-sources.md','utf8').split('\n').some(l=>/Visitor Branch/.test(l)&&l.includes(span)),'the register of sources')
})

test('nobody is put out while the group is still walking, but a night asleep ends the walk',()=>{
  const t=visit(parliament.createSangsadDay,S,day(monday),hours.to-1),{g,part}=t;join(t);t.put(60,300)
  // The clock runs faster than the guide.
  const tour=()=>part.crowd.list.some(a=>a.tour)
  for(let i=0;g.clock.minute<hours.end+5;i++){g.clock.minute+=10;t.run(.1)}
  t.run(150);assert.ok(tour());assert.ok(parliament.grounds(...t.where()));assert.ok(!g.said.includes(words.late[1]))
  t.run(900,()=>tour());t.run(5);assert.ok(g.said.includes(words.late[1]));t.run(90);assert.ok(!parliament.grounds(...t.where()),'led out afterwards')
  const u=visit(parliament.createSangsadDay,S,day(monday),hours.to-1);join(u);u.put(60,300);u.g.clock.minute=hours.end+60;u.run(100);assert.ok(!parliament.grounds(...u.where()))
})

test('closing time counts on every lawn of the Parliament',()=>{
  let seen=0
  for(const [u,v] of [[-478,300],[-420,30],[-100,300],[60,20],[0,-60],[380,250],[-300,150]]){
    if(!parliament.grounds(u,v))continue
    seen++
    const t=visit(parliament.createSangsadDay,S,day(monday),hours.end-2);t.put(u,v);t.run(1);assert.ok(!t.g.said.length);t.run(100)
    assert.ok(t.g.said.includes(words.late[1]),'nothing was said at '+u+' '+v);const [a,b]=t.where();assert.ok(b>S.front(a),'still there at '+u+' '+v)
  }
  assert.ok(seen>=5,seen+' places')
})

test('the rules of the July museum end at the wall that is drawn',()=>{
  // One step to either side of every piece of the garden wall.
  for(const [[a,b],[p,q]] of J.gardenWalls()){
    const l=hypot(p-a,q-b),n=[(q-b)/l,-(p-a)/l],side=july.grounds((a+p)/2+n[0]*3,(b+q)/2+n[1]*3)?1:-1
    for(let s=2;s<l-2;s+=1.7){const u=a+(p-a)*s/l,v=b+(q-b)*s/l;for(const [d,inside] of [[.75,true],[-.45,false]])assert.equal(july.grounds(u+n[0]*side*d,v+n[1]*side*d),inside,(inside?'inside':'outside')+' at '+u.toFixed(1)+' '+v.toFixed(1))}
  }
  for(const [date,minute] of [['2026-04-11',1320],[thursday,720]]){
    const t=visit(july.createJulyDay,J,day(date),minute);t.put(-296.1,-87.5);t.run(90)
    assert.equal(t.part.calm,false);assert.equal(t.g.said.length,0);const [u,v]=t.where();assert.ok(hypot(u+296.1,v+87.5)<.1,'moved away')
  }
})

// ----- the Central Library -----
const du=new Map(campus.map(def=>{
  const c=cos(def.yaw),s=sin(def.yaw),site={...def};site.world=([u,v])=>({x:def.x+c*u+s*v,z:def.z-s*u+c*v});site.local=(x,z)=>[c*(x-def.x)-s*(z-def.z),s*(x-def.x)+c*(z-def.z)]
  site.host=site.world(def.meet);site.road=site.world(def.spawn);return [def.id,site]
}))
function reading(date,minute,from=[0,16]){
  const site=du.get('library'),walls=compileSite(site,false).blocks,said=[],cam=new PerspectiveCamera(58,16/9,.1,600),p=site.world(from)
  const g={settings:{quality:'High',subtitle:'English'},time:0,cash:100,heat:0,seat:null,type:'foot',pos:new Vector3(p.x,0,p.z),yaw:0,camYaw:site.yaw,election:null,
    clock:{ordinal:day(date),minute,rain:false,eid:false,ramadan:false,boishakh:false,sunset:1110,dark:minute<360||minute>1110?1:0,blackout:false},
    ledger:{living:{visits:{},treats:0}},outings:{bag:{},save(){}},landmarks:{byId:du,height:()=>0},living:{sheet:{open(){},close(){}}},city:{footpaths:{register:()=>()=>{}}},alert:t=>said.push(t),saveWallet(){}}
  const part=createCampusWest(g,new Scene(),cam),where=()=>site.local(g.pos.x,g.pos.z)
  const t={g,part,said,where,step(){g.time+=.05;g.clock.minute+=.025;cam.position.set(g.pos.x,2.2,g.pos.z+3);part.update(.05)},
    run(s,each){for(let i=0;i<s*20;i++){t.step();each?.()}},
    walk(u,v,most=12){
      for(let i=0;i<most*20;i++){
        const [a,b]=where(),d=hypot(u-a,v-b);if(d<.15)return 0
        const k=min(d,.12)/d,q=site.world([a+(u-a)*k,b+(v-b)*k])
        if(walls.height(a+(u-a)*k,b+(v-b)*k,0,.24)!==null&&!part.blocked(q.x,q.z)){g.pos.x=q.x;g.pos.z=q.z}
        t.step()
      }
      const [a,b]=where();return hypot(u-a,v-b)
    },put(u,v){const p=site.world([u,v]);g.pos.set(p.x,0,p.z)}}
  t.run(8);said.length=0
  return t
}
test('the library is shut before eight, at night and on holidays, and says when it opens',()=>{
  assert.deepEqual(library.library,[480,1320],'the sentences at the door name these hours')
  for(const [date,minute,line] of [[monday,440,/opens at 8:00/],[monday,186,/opens at 8:00/],[monday,1350,/closed now.*the day after tomorrow at 8:00/],['2026-04-14',726,/closed now.*tomorrow at 8:00/],['2026-03-19',1350,/closed now.*on Monday at 8:00/]]){
    const t=reading(date,minute);assert.ok(t.walk(.2,3)>1.5,date+' '+minute+': walked in');assert.match(t.said[0],line);assert.ok(t.said.length<3&&new Set(t.said).size===1,t.said.join('|'));assert.match(t.part.prompt()?.[1]||'',/Closed door/)
    t.said.length=0;t.part.interact();assert.match(t.said[0],line)
    // Both halves are drawn across the whole opening.
    const kit=t.part.things.kits.get('library');assert.ok(abs(kit.parts['grille-1'].scale.x)>.99&&abs(kit.parts.grille1.scale.x)>.99)
  }
  const t=reading(monday,600);assert.equal(t.walk(.2,3),0,'open in the morning');assert.equal(t.said.length,0);assert.ok(abs(t.part.things.kits.get('library').parts.grille1.scale.x)<.25)
})
test('at closing time everybody gets out of the library, and the night library stays open',()=>{
  const t=reading(monday,1312,[.2,3]);t.put(-4.9,-.9);t.run(12);assert.match(t.said.join('|'),/closing/)
  for(const p of [[-4.9,-1.6],[.2,-1.6],[.2,8]])assert.equal(t.walk(...p),0,'locked in');t.run(5);assert.ok(t.walk(.2,3)>1.5,'back in after closing')
  const u=reading(monday,1316,[.2,3]);u.put(-4.9,-.9);u.run(100);assert.ok(u.where()[1]>8.5,'stays all night')
  const w=reading(monday,1350);w.g.election={troupe:()=>null,library:{open:true}};w.run(4);assert.equal(w.walk(.2,3),0,'the election won longer hours');w.said.length=0;w.run(90);assert.ok(w.where()[1]<4&&!w.said.length)
})
test('the students in the line wait outside the grille and walk in through open doors',()=>{
  const t=reading(monday,470,[8,16]),inside=[];let waited=0
  t.run(60,()=>{
    const [ox,oz]=t.part.people.origin
    for(const m of t.part.people.active.get('library-line')||[])if(m.body){
      const [u,v]=du.get('library').local(m.body.x+ox,m.body.z+oz);if(t.g.clock.minute<480){waited++;assert.ok(v>7,'waits in the doorway')}
      if(abs(v-5.25)<.35&&abs(u)<2.05)inside.push(t.part.door.fold)
    }
  })
  assert.ok(waited>100&&inside.length>3);assert.ok(inside.every(f=>f>.6),'walks through the bars')
})

// ----- Bijoy Sarani -----
const kit=await load('.'),names=JSON.parse(readFileSync('public/dhaka/frontages.json','utf8')).plots;reserveMetro(kit.city)
const same=l=>[l.x,l.z,l.w,l.d,l.seed].join()
// Every house within `r` metres as the city builds it, with its signs.
function* houses(x,z,r){
  const {CELL,frontages,design,shell,trim,CityBlock,atlas}=kit
  for(let i=floor((x-r-30)/CELL);i<=floor((x+r+30)/CELL);i++)for(let j=floor((z-r-30)/CELL);j<=floor((z+r+30)/CELL);j++)for(const plot of frontages(kit.city,i,j)){
    const lot=kit.city.setBack?.(plot)??plot;if(hypot(lot.x-x,lot.z-z)>r||kit.city.reserved?.(lot.x-lot.fx*lot.d/2,lot.z-lot.fz*lot.d/2,max(lot.d,lot.w)*.55))continue
    const a=identify(design({...lot}),kit.city.district(lot),names),parts=[0,1,2].map(()=>new CityBlock(atlas.tiles)),tris=[];shell(parts[0],a);trim(parts[1],parts[2],a)
    for(const b of parts)for(let k=0;k<b.index.length;k+=3)tris.push([0,1,2].map(n=>{const o=b.index[k+n]*3;return new Vector3(b.pos[o],b.pos[o+1],b.pos[o+2])}))
    const put=(l,p,r,q,b,t)=>{const c=[[l,p,b],[r,q,b],[r,q,t],[l,p,t]].map(([u,o,y])=>new Vector3(a.x+u*a.fz+o*a.fx,y,a.z+o*a.fz-u*a.fx));tris.push([c[0],c[1],c[2]],[c[0],c[2],c[3]])}
    for(const {x,y,z,w,h,blade} of a.boards){put(x-w/2,z+.02,x+w/2,z+.02,y,y+h);if(blade)for(const s of [-1,1])put(blade.x+s*.095,blade.z+s*.749,blade.x+s*.095,blade.z-s*.749,blade.y+.04,blade.y+.65)}
    yield {plot,lot,a,tris}
  }
}
const q=new Vector3()
const touches=([a,b,c],inside)=>{for(let u=0;u<=1;u+=.05)for(let v=0;v<=1-u+1e-9;v+=.05){q.copy(a).multiplyScalar(1-u-v).addScaledVector(b,u).addScaledVector(c,v);if(inside(q))return true}}

test('no house, canopy or sign reaches into the stairs of the footbridge or the room above them',()=>{
  const {z,w,deck,from,to,stair,run}=street.bridge,step=v=>{const d=abs(v-z);return d<=w/2?deck:d<=w/2+run?deck*(1-(d-w/2)/run):null}
  const inside=p=>{if(!(p.x>from-.05&&p.x<from+stair||p.x>to-stair&&p.x<to+.05))return false;const h=step(p.z);return h!==null&&p.y>max(.2,h-.3)&&p.y<h+2.3}
  let near=0
  for(const x of [from,to])for(const {lot,tris} of houses(x,z,30)){near++;const n=tris.filter(t=>touches(t,inside)).length;assert.equal(n,0,n+' triangles of the house at '+lot.x.toFixed(1)+' '+lot.z.toFixed(1))}
  assert.ok(near>=6,near+' houses')
})
test('only the houses beside the stairs moved, and they are the same houses',()=>{
  let moved=0,seen=0
  const {x,z}={x:-1110,z:-420}
  for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++)for(const plot of kit.frontages(kit.city,floor(x/kit.CELL)+i,floor(z/kit.CELL)+j)){
    seen++;const lot=kit.city.setBack(plot);if(!lot||same(lot)===same(plot)||hypot(plot.x-x,plot.z-z)>140)continue
    moved++;assert.ok(abs(plot.z-street.bridge.z)<20,'far from the bridge');assert.equal(lot.seed,plot.seed);assert.equal(names[Math.round(plot.x*10)+','+Math.round(plot.z*10)],undefined,'it had a name of its own')
    const [a,b]=[plot,lot].map(l=>kit.design({...l}));for(const k of ['floors','upscale','home','glass','arterial','zone'])assert.deepEqual(b[k],a[k],k);assert.deepEqual(b.look,a.look);assert.deepEqual(b.shops,a.shops)
    // Its back wall stays where it was.
    assert.ok(hypot(plot.x-plot.fx*plot.d-lot.x+lot.fx*lot.d,plot.z-plot.fz*plot.d-lot.z+lot.fz*lot.d)<1e-6)
  }
  assert.ok(seen>300);assert.equal(moved,2)
})
test('the direction boards hang free over the lane, above every bus, and drivers can read them',()=>{
  const {w,h,y}=street.plate??{w:3.04,h:1.9,y:4.75},ray=new Ray(),hit=new Vector3()
  assert.ok(y-h/2>=clearance,'a bus would hit it at '+(y-h/2))
  for(const s of street.boards){
    const n=[sin(s.yaw),cos(s.yaw)],r=[cos(s.yaw),-sin(s.yaw)],[px,pz]=s.post??[s.x,s.z],road=(x,z)=>!!city.surface(x,z,0)
    assert.ok(!road(px,pz)&&!road(px+r[0]*.15,pz+r[1]*.15)&&road(px+r[0]*.7,pz+r[1]*.7),s.tile+': the post stands at the kerb')
    for(const o of [-w/2+.1,0,w/2])assert.ok(road(s.x+r[0]*o,s.z+r[1]*o),s.tile+': the plate hangs over the lane')
    const tris=[...houses(s.x+n[0]*25,s.z+n[1]*25,62)].flatMap(b=>b.tris),front=p=>{const dx=p.x-s.x,dz=p.z-s.z,a=dx*r[0]+dz*r[1],f=dx*n[0]+dz*n[1];return abs(a)<w/2+.15&&abs(f)<.5&&p.y>y-h/2-.1&&p.y<y+h/2+.1}
    assert.equal(tris.filter(t=>touches(t,front)).length,0,s.tile+': a house grows through it')
    // From a car in each lane, 50 to 15 metres before it.
    for(const side of [-.4,2.6,6])for(const d of [50,35,25,15]){
      const eye=new Vector3(s.x+n[0]*d+r[0]*side,1.9,s.z+n[1]*d+r[1]*side);let hidden=0
      for(let i=0;i<6;i++)for(let j=0;j<4;j++){
        const a=-w/2+.1+(w-.2)*i/5,p=new Vector3(s.x+r[0]*a+n[0]*.07,y-h/2+.1+(h-.2)*j/3,s.z+r[1]*a+n[1]*.07),far=p.distanceTo(eye);ray.set(eye,p.clone().sub(eye).normalize())
        if(tris.some(t=>ray.intersectTriangle(t[0],t[1],t[2],false,hit)&&hit.distanceTo(eye)<far-.03))hidden++
      }
      assert.equal(hidden,0,s.tile+' is hidden from '+d+' m, '+side+' m to the side')
    }
  }
})
