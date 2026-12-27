// Gulshan 2, the school on Road 45, Banani Road 11 and the lake, running
// without a browser.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {readCity} from '../src/city.js'
import {createGulshanBanani} from '../src/gulshan-banani.js'
import {dayOf,eleven,gulshan,lakeside,school as schoolDay,statusOf} from '../src/gulshan-hours.js'
import {allLines,cast,talks} from '../src/gulshan-lines.js'
import {things} from '../src/gulshan-craft.js'
import {kitchens,menus} from '../src/gulshan-market.js'
import {places,titles} from '../src/gulshan-places.js'
import {eleven as street,home,lake,office,plots,school} from '../src/gulshan-plan.js'
import {compileSite} from '../src/landmark-kit.js'
import {sitesFor} from '../src/landmarks.js'

const paint=new Proxy({},{get:(o,k)=>k==='measureText'?()=>({width:50}):o[k]??(()=>paint),set:(o,k,v)=>{o[k]=v;return true}})
const mine=['gulshan','gulshan-lane','gulshan-school','banani-11','banani-lake'],blocks=new Map(),{abs,hypot,max}=Math
const spot={'gulshan-2':[0,20],'gulshan-school':[0,9.5],'banani-11':[2,9],'banani-lake':[-2,-11]},night=home(3,12)
let sites,city
test.before(()=>{
  globalThis.document={createElement:()=>({getContext:()=>paint,firstChild:{},style:{}}),querySelector:()=>null,body:{appendChild(){}}}
  city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json')));sites=new Map(sitesFor(city).map(s=>[s.id,s]))
})
test.after(()=>{delete globalThis.document})
const wall=id=>{if(!blocks.has(id))blocks.set(id,compileSite(sites.get(id),false).blocks);return blocks.get(id)}
function floor(x,z,prev=.1,r=.24){for(const id of mine){const s=sites.get(id);if(abs(x-s.x)<90&&abs(z-s.z)<90&&s.contains(x,z,.2)){const [a,b]=s.local(x,z);return wall(id).height(a,b,prev,r)}}}

// The game as far as this part needs it, with the player at u, v of a place.
function world(id,[u,v],{quality='High',minute=720,...clock}={}){
  const def=places.find(p=>p.id===id),site=sites.get(def.plot),p=site.world([u,v]),scene=new T.Scene(),alerts=[]
  const g={city,type:'foot',settings:{quality,subtitle:'বাংলা'},time:0,cash:900,health:60,pos:new T.Vector3(p.x,.1,p.z),yaw:0,camYaw:0,heat:0,seat:null,saves:0,page:null,
    clock:{minute,ordinal:20814,season:'Winter',sunset:1035,rain:false,wet:0,ramadan:false,dark:minute<330||minute>1070?1:0,blackout:false,friday:false,eid:null,...clock},ledger:{living:{treats:0}},
    alert:t=>alerts.push(t),banner:(...a)=>alerts.push(a.join(' | ')),clearKeys(){},saveWallet(){this.saves++},living:{sheet:{open(q){g.page=typeof q==='function'?q():q},close(){g.page=null}}},
    landmarks:{byId:sites,height:floor}}
  const cam=new T.PerspectiveCamera(50,16/9,.1,900),part=createGulshanBanani(g,scene,cam)
  return {g,part,scene,site,alerts,def,cam,
    // `still`: the clock stands, for whatever takes longer than its hour.
    run(seconds,each,{dt=.05,still=false}={}){
      for(let i=0;i<seconds/dt;i++){
        g.time+=dt;if(!still)g.clock.minute+=dt/2;if(g.clock.minute>=1440){g.clock.minute-=1440;g.clock.ordinal++}
        cam.position.set(g.pos.x+3,2,g.pos.z+3);cam.lookAt(g.pos.x,1,g.pos.z);cam.updateMatrixWorld();part.update(dt);each?.(i)
      }
      return this
    },
    go([a,b],y=.1){const q=site.world([a,b]);g.pos.set(q.x,y,q.z);return this},
    get people(){return part.place.crowd.people},
    has:name=>part.place.scenes.find(s=>name in s)
  }
}
const days=[{},{ordinal:20817},{ordinal:20819,friday:true},{ramadan:true,season:'Spring',sunset:1085},{rain:true,wet:1,season:'Monsoon'}]

test('a place wakes when the player comes near and leaves nothing behind',()=>{
  for(const {id} of places){
    const q=world(id,spot[id],{minute:1000});q.g.pos.x+=700;q.run(1)
    assert.equal(q.part.place,null);assert.equal(q.scene.children.length,0)
    q.go(spot[id]).run(2);assert.equal(q.part.place?.id,id);assert.ok(q.part.place.size>0)
    assert.equal(q.g.ledger.living.visits['gb-'+id],20814);assert.equal(q.g.saves,1)
    q.g.pos.x+=700;q.run(1);assert.equal(q.part.place,null);assert.equal(q.scene.children.length,0,id)
  }
  // Nothing holds a piece of road any more.
  assert.ok(![...(city.reservations?.owners?.()||[])].some(o=>/^(gulshan|banani)/.test(o)))
})

test('never more than 40 people on High and 20 on Performance, at any hour of any day',()=>{
  for(const {id} of places)for(const [quality,limit] of [['High',40],['Performance',20]]){
    let most=0
    for(const rest of days){
      const q=world(id,spot[id],{quality,minute:5,...rest});q.run(1)
      for(let m=0;m<1440;m+=45){
        q.go(id==='gulshan-2'&&(m>1140||m<120||m>720&&m<900)?night:spot[id]);q.g.clock.minute=m+1;q.g.clock.dark=m<330||m>1070?1:0;q.run(1);most=max(most,q.part.place.size)
        for(const f of q.people)assert.ok(Number.isFinite(f.x+f.y+f.z+f.yaw),id+' '+f.role)
      }
      q.part.reset();assert.equal(q.scene.children.length,0)
    }
    assert.ok(most<=limit,id+' '+quality+' has '+most);assert.ok(most>=limit*.35,id+' '+quality+' has only '+most)
  }
})

test('people walk on the ground and through no wall, and every pose exists',()=>{
  const seats=/Stool|Table|bench|guard|doze|Bike|Ride|Flask|Still|Point/
  for(const [id,at,minute] of [['gulshan-2',spot['gulshan-2'],555],['gulshan-2',spot['gulshan-2'],1065],['gulshan-2',night,795],['gulshan-2',night,1290],['gulshan-school',[0,9.5],762],['banani-11',[2,9],1125],['banani-lake',[-2,-11],1010]]){
    const q=world(id,at,{minute}),names=new Set(['idle','walk','stroll','talk','listen','phone','umbrella',...q.def.clips]);q.run(1);let n=0,bad=0,where=''
    q.run(60,i=>{
      if(i%8)return
      for(const f of q.people){
        assert.ok(names.has(f.rest)&&names.has(f.gait),id+' '+f.role+' has the pose '+f.rest+' / '+f.gait)
        for(const h of [f.hold].flat())if(/^gb/.test(h||''))assert.ok(q.def.holds.includes(h),id+' '+f.role+' carries '+h)
        if(f.y>2||seats.test(f.rest)&&!f.path)continue
        const p=q.site.world([f.x,f.z]),h=floor(p.x,p.z,f.y+.05,.08);n++
        if(h===null||typeof h==='number'&&abs(h-f.y)>.3){bad++;where=f.role+' at '+f.x.toFixed(1)+', '+f.z.toFixed(1)}
      }
    })
    assert.ok(n>1000,id);assert.ok(bad<=n*.002,id+' '+minute+': '+bad+' of '+n+', last '+where)
  }
})

test('everything somebody carries can be built and is finite',()=>{
  for(const [name,make] of Object.entries(things)){const {geometry}=make(),a=geometry.attributes.position.array;assert.ok(a.length>0,name);assert.ok(a.every(Number.isFinite),name)}
})

test('the days differ: Friday, Ramadan, rain, hartal and a school holiday',()=>{
  const c={minute:555,ordinal:20814,season:'Winter',sunset:1035,rain:false,ramadan:false,dark:0},at=(fn,m,rest={})=>{const k={...c,minute:m,...rest};return fn(k,dayOf(k))}
  assert.ok(at(gulshan,555).coming>.8);assert.ok(at(gulshan,1090).going>.8);assert.equal(at(gulshan,555,{friday:true,ordinal:20819}).coming,0)
  assert.ok(at(gulshan,790).rice);assert.equal(at(gulshan,790,{ramadan:true}).rice,false)
  // The stalls open at eight and close at half past one, and the rain shuts them.
  assert.deepEqual([1195,1205,1430,30,85,95].map(m=>!!at(gulshan,m).food),[false,true,true,true,true,false])
  assert.equal(at(gulshan,1260,{rain:true}).food,false);assert.equal(at(gulshan,1260,{rain:true}).packed,true)
  assert.ok(at(gulshan,1000,{ramadan:true,sunset:1085}).iftar);assert.ok(at(gulshan,150,{ramadan:true,sunset:1085}).food,'open late in Ramadan')
  assert.ok(at(gulshan,1230).colleagues);assert.equal(at(gulshan,1400).colleagues,false);assert.ok(at(gulshan,1400).friends);assert.ok(at(gulshan,1300).night>at(gulshan,60).night*2,'thins out after midnight')
  assert.ok(at(schoolDay,775).out);assert.equal(at(schoolDay,775,{friday:true,ordinal:20819}).out,false)
  assert.equal(at(eleven,790,{friday:true,ordinal:20819}).open,false);assert.ok(at(eleven,1120).friends);assert.equal(at(eleven,1120,{rain:true}).friends,false)
  assert.ok(at(eleven,1000,{ramadan:true,sunset:1085}).iftar);assert.ok(at(eleven,1500%1440,{ramadan:true}).open)
  const calm=at(lakeside,1040);assert.ok(calm.prayer);assert.ok(calm.k<at(lakeside,1025).k*.5);assert.equal(at(lakeside,1040,{rain:true}).k,0)
  for(const {id} of places)for(const day of days)for(let m=0;m<1440;m+=15){const s=statusOf(id,{...c,...day,minute:m});assert.ok(s.tag&&s.info&&s.info.length<64,id+' '+m)}
})

test('every line is unique and in both languages, and everybody who speaks is there',()=>{
  const lines=allLines(),ids=new Set(lines.map(l=>l.id));assert.equal(ids.size,lines.length)
  for(const l of lines){
    assert.match(l.bn,/[\u0980-\u09ff]/,l.id);assert.doesNotMatch(l.bn,/[0-9]/,l.id+' has Latin digits');assert.match(l.en,/[A-Za-z]/,l.id);assert.doesNotMatch(l.en,/[\u0980-\u09ff]/,l.id)
    assert.ok(l.bn.length<140&&l.en.length<150,l.id);assert.ok(cast.includes(l.role),l.role)
  }
  assert.ok(Object.values(talks).flat().length>=8)
  const when={arriving:555,leaving:1080,rice:790,tiffin:770,colleagues:1225,food:1290,friends:1330,waiting:772,out:775,riders:1130,couples:1120,old:1000,morning:425,late:1315}
  for(const [id,list] of Object.entries(talks))for(const t of list){
    const minute=t.when==='friends'&&id==='banani-11'?1125:t.when==='old'?1015:when[t.when],at=id==='gulshan-2'&&/rice|tiffin|colleagues|food|friends/.test(t.when)?night:spot[id],q=world(id,at,{minute})
    let there=false;const need=new Set(t.lines.map(l=>l.role))
    q.run(1).run(120,i=>{if(i%10===0&&!there)there=[...need].every(r=>q.part.place.folk(r))},{still:true})
    assert.ok(there,id+' '+t.id+': '+[...need].filter(r=>!q.part.place.folk(r)))
  }
})

test('food is ordered, waited for and paid for once',()=>{
  for(const [i,k] of kitchens.entries()){
    const q=world('gulshan-2',k.counter,{minute:1290});q.run(2);const food=q.has('buy'),w=q.part.place.w
    // Beside the counter, where a customer stands.
    q.go([k.queue[1][0],k.queue[1][1]]).run(.3)
    assert.equal(q.part.prompt()?.[1],k.prompt,k.id);q.part.interact();assert.ok(q.g.page?.rows.length>=2);assert.equal(q.g.cash,900)
    const price=menus[k.id][0].price;q.g.page.act('m0');assert.equal(q.g.cash,900,'nothing is paid before it is there');assert.ok(food.order)
    q.g.page?.act?.('m0');assert.equal(food.lines[i].list.filter(f=>f.player).length,1)
    let guard=0;while(food.order&&guard++<90)q.run(1,null,{still:true})
    assert.equal(q.g.cash,900-price,k.id+' costs once');assert.ok(food.plate);const {health}=q.g
    q.part.interact();q.run(14,null,{still:true});assert.equal(food.plate,null);assert.ok(q.g.health>health);assert.equal(q.g.cash,900-price);assert.ok(w)
    q.part.sleep();assert.equal(q.scene.children.length,0)
  }
})

test('no money, no patience, rain and distance cost nothing',()=>{
  const [grill]=kitchens,at=grill.queue[1],start=rest=>{const q=world('gulshan-2',at,{minute:1290,...rest});q.run(2);return q}
  const poor=start();poor.g.cash=20;poor.part.interact();assert.ok(poor.g.page.rows.every(r=>r.disabled));poor.g.page.act('m0');assert.equal(poor.has('buy').order,null)
  const out=start();out.part.interact();out.g.page.act('m0');assert.match(out.part.prompt()[1],/Step out/);out.part.interact();assert.equal(out.has('buy').order,null);out.run(20);assert.equal(out.g.cash,900)
  const wet=start();wet.part.interact();wet.g.page.act('m0');wet.g.clock.rain=true;wet.run(25);assert.equal(wet.g.cash,900);assert.equal(wet.has('buy').order,null);assert.equal(wet.has('buy').guests.filter(f=>f.phase==='eat').length,0)
  assert.equal(wet.has('carts').wet,true,'the carts stand under a sheet')
  const far=start();far.part.interact();far.g.page.act('m0');far.go([0,20]).run(80,null,{still:true});assert.equal(far.g.cash,900);assert.equal(far.has('buy').order,null)
  // Whoever leaves with a plate has eaten it.
  const plate=start();plate.part.interact();plate.g.page.act('m0');let n=0;while(plate.has('buy').order&&n++<90)plate.run(1,null,{still:true})
  const cash=plate.g.cash;plate.part.sleep();assert.equal(plate.g.cash,cash);assert.ok(plate.g.health>60)
})

test('before iftar everything is packed and nobody eats in the street',()=>{
  const fast={ramadan:true,season:'Spring',sunset:1085}
  for(const [id,at,minute] of [['gulshan-2',night,1055],['gulshan-2',night,1000],['gulshan-2',[0,20],560],['banani-11',[2,9],1060],['banani-lake',[-2,-11],1040]]){
    const q=world(id,at,{minute,...fast});let bags=0;q.run(1).run(40,i=>{
      if(i%20)return
      for(const p of q.people){
        assert.doesNotMatch(p.rest,/^gb(Eat|Sip|Stool|Table)/,id+' '+p.role+' eats at '+q.g.clock.minute.toFixed(0))
        assert.ok(![p.hold].flat().some(h=>/gb(Plate|Cup|Clay)/.test(h||'')),id+' '+p.role+' carries '+p.hold);if([p.hold].flat().includes('gbParcelR'))bags++
      }
    })
    if(at===night)assert.ok(bags>0,'nobody takes anything home')
  }
  const [grill]=kitchens,q=world('gulshan-2',grill.queue[1],{minute:1040,...fast});q.run(2);q.part.interact();q.g.page.act('m0');let n=0;while(q.has('buy').order&&n++<90)q.run(1,null,{still:true})
  assert.equal(q.g.cash,900-menus.grill[0].price);const {health}=q.g;assert.ok(q.has('buy').plate.packed);q.part.interact();q.run(10,null,{still:true});assert.equal(q.g.health,health)
})

test('a stool is a seat until you stand up',()=>{
  const q=world('gulshan-2',night,{minute:1290});q.run(1);const food=q.has('buy'),free=food.places.find(p=>p.seat&&!p.by)
  assert.ok(free);q.go([free.at[0]+.3,free.at[1]+.3]).run(.1);if(free.by)return
  assert.match(q.part.prompt()[1],/Sit down/);q.part.interact();assert.ok(q.g.seat);assert.equal(free.by,'you');q.run(3);assert.ok(q.g.seat)
  assert.equal(q.part.input('KeyW'),true);assert.equal(q.g.seat,null);assert.equal(free.by,null)
})

test('the tower fills in the morning through two readers and empties in the evening',()=>{
  const q=world('gulshan-2',spot['gulshan-2'],{minute:540});q.run(1);const o=q.has('ride');let through=0,queue=0,opened=0
  const last=new Set();q.run(90,()=>{queue=max(queue,...o.lanes.map(l=>l.list.length));opened=max(opened,o.lift.open);for(const f of o.folks)if(f.phase==='in'&&!last.has(f)){last.add(f);through++}},{still:true})
  assert.ok(through>=15,'only '+through+' got in');assert.ok(queue>=3,'a queue of '+queue);assert.ok(opened>.7,'the boom never opened');assert.equal(o.lanes[office.readers.shut].list.length,0)
  const e=world('gulshan-2',spot['gulshan-2'],{minute:1075});e.run(1);const p=e.has('ride');let waits=0;const rides=new Set();e.run(120,()=>{waits=max(waits,p.flows[0].list.filter(m=>m.stop&&m.wait>0).length);for(const f of p.folks)if(f.phase==='board')rides.add(f)},{still:true})
  assert.ok(waits>=4,'only '+waits+' wait at the kerb');assert.ok(rides.size>=1,'nobody is picked up')
})

test('the boom and the readers stop the player, a card does not help him',()=>{
  const q=world('gulshan-2',[-26.5,37.5],{minute:660});q.run(1);const {boom,readers}=office
  const at=(u,v)=>{const p=q.site.world([u,v]);q.go([u,v]).run(.1);return q.part.blocked(p.x,p.z)}
  assert.equal(at(boom.at[0]+2.5,boom.at[1]),true);assert.equal(at(readers.lanes[1],readers.at-.1),true);assert.equal(at(2,readers.at),false,'the wide lane is open')
})

test('school is out: every child stays off the road and goes with somebody',()=>{
  const q=world('gulshan-school',[0,9.8],{minute:752});q.run(1);const s=q.has('kids');let out=0,home_=0
  const pairs=new Set();q.run(90,()=>{
    for(const f of s.kids){out=max(out,s.kids.length);assert.ok(f.p.z<11.9,'a child at '+f.p.x.toFixed(1)+', '+f.p.z.toFixed(1))}
    for(const p of s.pairs){pairs.add(p);if(p.p)home_++}
  })
  assert.ok(out>=3);assert.ok(pairs.size>=5,'only '+pairs.size+' went home');assert.ok(home_>0)
  // Outside the plot there is only pavement.
  for(const [,v] of [...school.waiting,...school.cars,...school.rickshaws])assert.ok(v<plots.school.d/2-1)
  const holiday=world('gulshan-school',[0,9.8],{minute:775,friday:true,ordinal:20819});holiday.run(5);assert.equal(holiday.has('kids').kids.length,0);assert.equal(holiday.has('kids').elders.length,0)
})

test('friends come one by one, find each other and go in',()=>{
  const q=world('banani-11',[-1,8.2],{minute:1115});q.run(1);const f=q.part.place.scenes.find(s=>s.friends).friends,seen=new Set(),sizes=[];let most=0
  q.run(230,()=>{seen.add(f.phase);most=max(most,f.folks.length);if(sizes.at(-1)!==f.folks.length)sizes.push(f.folks.length)},{still:true})
  assert.equal(most,4,'phases '+[...seen]);for(const p of ['three','four','argue','leave','away'])assert.ok(seen.has(p),p+' missing in '+[...seen]);assert.equal(f.folks.length===4&&!seen.has('leave'),false)
})

test('riders wait, get a bag and ride off, a car stops with its lights blinking',()=>{
  const q=world('banani-11',[4,9],{minute:1125});q.run(1);const s=q.has('riders'),r=s.riders,seen=new Set(),phases=new Set();let bag=false,hazard=false,brought=false
  q.run(200,()=>{
    for(const x of r.list){seen.add(x.phase);if([x.p.hold].flat().includes('gbParcelR'))bag=true}
    phases.add(s.pickup.phase);if(s.pickup.d.car.hazard&&s.pickup.phase==='stand')hazard=true;if(s.pickup.runner)brought=true
  },{still:true})
  for(const p of ['fetch','check','back','mount','off','ride','wait'])assert.ok(seen.has(p),p+' missing in '+[...seen]);assert.ok(bag);assert.ok(hazard);assert.ok(brought);assert.ok(phases.has('out')||phases.has('away'))
})

test('the rider with a name and no flat',()=>{
  let q,lost
  for(let o=0;o<12&&!lost?.who;o++){q=world('banani-11',[4.2,7.4],{minute:1125,ordinal:20814+o});q.run(1);lost=q.has('riders').lost}
  assert.ok(lost.who,'nobody asks');q.go([5.2,6.4]).run(.2);assert.match(q.part.prompt()[1],/rider/);q.part.interact();assert.equal(lost.phase,'board')
  q.go([street.window.bell[0]+.3,street.window.bell[1]+.8]).run(.2);assert.match(q.part.prompt()[1],/bell board/);q.part.interact();assert.equal(q.g.page.rows.length,8)
  const wrong=q.g.page.rows.find(r=>r.id!==lost.who.id),{page}=q.g;page.act(wrong.id);assert.equal(lost.phase,'board');page.act(lost.who.id);assert.equal(lost.phase,'up');assert.equal(q.g.cash,900)
  q.run(20);assert.notEqual(lost.phase,'up')
})

test('the stair leads to a seat on the terrace',()=>{
  const q=world('banani-11',[-6.4,5.4],{minute:1200});q.run(1);const {stairs,terrace}=street;let y=.1
  const way=[[-6.4,5.4],[stairs.from-.4,5.4],[stairs.to+.5,5.4],[3.4,5.2],[3.4,1],[.8,.6]]
  for(let i=1;i<way.length;i++){
    const [a,b]=way[i-1],[c,d]=way[i],n=Math.ceil(hypot(c-a,d-b)/.1)
    for(let k=1;k<=n;k++){const u=a+(c-a)*k/n,v=b+(d-b)*k/n,p=q.site.world([u,v]),h=floor(p.x,p.z,y,.24);assert.ok(typeof h==='number','stuck at '+u.toFixed(1)+', '+v.toFixed(1)+' height '+y.toFixed(2));assert.ok(abs(h-y)<.47);y=h}
  }
  assert.ok(abs(y-street.first)<.05,'arrives at '+y)
  const seat=q.has('buy').places.find(p=>p.seat&&p.y>3);assert.ok(seat&&terrace);q.go([seat.at[0]+.2,seat.at[1]+.3],y).run(.1);assert.match(q.part.prompt()[1],/Sit down/);q.part.interact();assert.ok(abs(q.g.seat.y-3.7)<.05)
  // Every seat up there looks at the road, not at a wall.
  for(const p of q.has('buy').places.filter(p=>p.seat&&p.y>3))assert.ok(-Math.cos(p.yaw)>.9,'faces '+p.yaw)
})

test('at sunset nobody pours tea by the lake for a quarter of an hour',()=>{
  const q=world('banani-lake',[lake.tea[0],lake.tea[1]-1.8],{minute:1026});q.run(2);assert.match(q.part.prompt()?.[1]||'',/tea/i)
  q.g.clock.minute=1036;q.run(3,null,{still:true});assert.equal(q.part.prompt()?.[1]?.includes('Order')||false,false);assert.equal(q.part.place.folk('teaman').rest,'gbStill')
  q.g.clock.minute=1056;q.run(3,null,{still:true});assert.equal(q.part.place.folk('teaman').rest,'gbFlask')
})

test('one card for each place, and a card pins it on the map',()=>{
  const q=world('banani-11',[600,600]),rows=q.part.rows();assert.equal(rows.length,places.length);assert.ok(rows.length<=4)
  for(const r of rows)assert.ok(r.name&&r.info&&r.tag);assert.equal(q.part.act(rows[2].id),true);assert.equal(q.g.waypoint.landmark,'banani-11');assert.equal(q.part.act('nothing'),false);assert.equal(Object.keys(titles).length,places.length)
})

test('cars of a place keep off the player and give the road back',()=>{
  const q=world('gulshan-2',[-27,43],{minute:1080});q.run(1);const o=q.has('ride');let close=Infinity
  q.run(90,()=>{if(o.car.on)close=Math.min(close,hypot(o.car.car.x+27,o.car.car.z-43))},{still:true})
  assert.ok(close>2.2,'a car came as close as '+close.toFixed(1))
})
