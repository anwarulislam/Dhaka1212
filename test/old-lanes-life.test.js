// What happens in the old lanes: hours, shutters, lamps, tea, food and the cart.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {work} from '../src/build-ahead.js'
import {adda} from '../src/old-lane-lines.js'
import {boxes} from '../src/old-lane-craft.js'
import {createLamps} from '../src/living-lamps.js'
import {close,ids,members,open,tuesday,wall,world} from './old-lanes-lab.js'

test.before(open);test.after(close)

test('a place wakes up when the player comes near and leaves nothing behind',()=>{
  const q=world('shankhari',[0,12],{quality:'High'});q.g.pos.x+=400
  q.run(2);assert.equal(q.part.place,null);assert.equal(q.scene.children.length,0)
  q.go([0,12]).run(3);const {place}=q.part
  assert.equal(place.id,'shankhari');assert.ok(place.ready&&place.inside);assert.equal(place.walkers,40)
  assert.equal(q.g.ledger.living.visits['old-shankhari'],tuesday);assert.equal(q.g.saves,1)
  // Beyond the range with its margin it goes to sleep, before that it stays.
  q.go([0,95]).run(1);assert.equal(q.part.place,place);q.go([0,125]).run(1)
  assert.equal(q.part.place,null);assert.equal(q.scene.children.length,0)
  q.go([0,12]).run(2);assert.equal(q.part.place.walkers,40);q.part.reset();assert.equal(q.scene.children.length,0)
})

test('there is something to overhear on the bench, however few of the regulars are there',()=>{
  for(const [minute,number] of [[400,1],[500,2],[850,2],[720,4],[1100,4]])for(const quality of ['High','Performance']){
    const q=world('tatibazar-lane',[-2.5,-4.3],{minute,quality});q.run(2);const {speaker,regulars}=q.part.place.scenes[1]
    assert.equal(regulars.length,number,minute+' '+quality)
    const can=adda.filter(t=>!(minute>t.before)&&t.lines.every(l=>speaker[l.role]));assert.ok(can.length>=(number>1?4:2),minute+' '+quality+': '+can.map(t=>t.id));q.part.reset()
  }
})

test('two people with the same body never wear nearly the same colour while there is a better one',()=>{
  const q=world('tatibazar-lane',[3.15,12],{quality:'High'});q.run(3);const by=new Map(),far=(a,b)=>Math.hypot((a>>16&255)-(b>>16&255),(a>>8&255)-(b>>8&255),(a&255)-(b&255))
  for(const {p,role} of members(q.part.place))if(['passer','shopper'].includes(role)){if(!by.has(p.shape))by.set(p.shape,[]);by.get(p.shape).push(p.wears)}
  assert.ok(by.size>=7,by.size+' bodies')
  for(const [shape,list] of by)for(const [i,a] of list.entries())for(const b of list.slice(i+1))assert.ok(list.length>7||far(a,b)>18,shape+': '+a.toString(16)+' and '+b.toString(16))
  q.part.reset()
})

test('the old man with the prayer cap neither carries a puja plate nor answers to Nitai',()=>{
  for(const quality of ['High','Performance']){
    const elder=quality==='High'?3:2,q=world('shankhari',[-4.5,11.6],{quality,minute:450});q.run(2);let seen=0
    q.run(200,i=>{if(i%40)return;for(const {p,role} of members(q.part.place))if(role==='worship'){seen++;assert.notEqual(p.shape,elder,quality)}})
    assert.ok(seen>20,seen+' on the way to the shrine');q.part.reset()
    const t=world('tatibazar-lane',[-2.5,-4.3],{quality});t.run(3);const tea=t.part.place.scenes[1],{crowd}=t.part.place
    // Which body somebody has shows in the data he shares with the others.
    const cap=crowd.people.find(p=>p.shape===elder)?.data,{nitai,rahmat}=tea.speaker
    assert.ok(nitai&&rahmat);assert.notEqual(nitai.data,rahmat.data,quality);if(cap)assert.equal(rahmat.data,cap)
    t.part.reset()
  }
})

test('shutters follow the clock, also when hours are skipped, and craftsmen are behind them',()=>{
  const q=world('shankhari',[-4.5,12],{quality:'High',minute:450}),up=()=>q.part.place.shops.filter(s=>s.k===1).map(s=>s.trade)
  q.run(2);assert.deepEqual(up(),['conch','conch']);assert.ok(q.part.place.shops.filter(s=>s.trade==='conch').every(s=>s.staff.length>=2&&s.staff.some(p=>p.rest==='saw')))
  q.g.clock.minute=720;q.run(2);assert.equal(up().length,8);assert.ok(q.part.place.shops.every(s=>s.staff.length))
  q.g.clock.minute=1410;q.run(2);assert.equal(up().length,0);assert.ok(q.part.place.shops.every(s=>!s.staff.length));assert.ok(q.part.place.walkers<=6)
  // In the morning they go up one by one, each in a second or two.
  q.g.clock.minute=622;let moving=0,steps=new Set()
  q.run(120,()=>{const list=q.part.place.shops;moving=Math.max(moving,list.filter(s=>s.k>0&&s.k<1).length);steps.add(list.filter(s=>s.k===1).length)})
  assert.ok(moving<=2);assert.deepEqual([...steps].sort(),[2,3,4,5,6,7,8]);q.part.reset()
})

test('after dark the lamps light whoever walks by, and by day or without power they do not',()=>{
  const q=world('tatibazar-lane',[3.15,12],{quality:'High',minute:1150,dark:1}),lamps=createLamps(q.scene),lit=()=>{lamps.update();return q.scene.userData.streetLamps?.geometry.drawRange.count||0}
  // Five on the walls and the bulb over the tea.
  q.run(2);assert.equal(lit(),6)
  q.g.clock.blackout=true;q.run(1);assert.equal(lit(),0);q.g.clock.blackout=false;q.run(1);assert.equal(lit(),6)
  // The tea goes home at five past eleven, the lamps burn all night.
  q.g.clock.minute=1400;q.go([3.15,20]);q.run(1);assert.equal(lit(),5)
  q.g.clock.dark=0;q.run(1);assert.equal(lit(),0);q.g.clock.dark=1;q.run(1);q.part.reset();assert.equal(lit(),0)
})

test('on Friday the lanes are quiet, in the rain people wait under the awnings',()=>{
  const f=world('chawk-lane',[1.9,2],{friday:true,quality:'High',minute:600});f.run(2)
  assert.ok(f.part.place.shops.every(s=>s.k===0));assert.ok(f.part.place.walkers<=14&&f.part.place.walkers>=4);f.part.reset()
  const q=world('chawk-lane',[1.9,2],{quality:'High',rain:true});let waiting=0;q.run(2);assert.ok(q.part.place.walkers<=22)
  assert.ok(members(q.part.place).some(m=>m.p.gait==='umbrella'))
  q.run(90,()=>{waiting=Math.max(waiting,members(q.part.place).filter(m=>m.stop?.rain&&m.wait>0).length)})
  assert.ok(waiting>=2,waiting+' under the awnings')
  // The umbrellas are put away when it is over, one after the other, and that is
  // how they open.
  const umbrellas=()=>members(q.part.place).filter(m=>m.p.gait==='umbrella').length
  for(const rain of [false,true]){
    const were=umbrellas();q.g.clock.rain=rain;q.run(2.5)
    const some=umbrellas();q.run(5);const then=umbrellas()
    assert.ok(rain?some>were&&some<then:some<were&&some>then&&!then,[were,some,then].join(' '))
  }
  q.part.reset()
})

test('tube lamps shine on the walls at night, and when the power fails there are lamps in the open shops',()=>{
  const q=world('tatibazar-lane',[3.15,12],{minute:1180,dark:1}),all=()=>q.part.place.root.children.filter(m=>m.isInstancedMesh&&m.material.isMeshBasicMaterial)
  const wallLight=()=>all().find(m=>m.name==='Lamp light'),lamps=()=>all().filter(m=>m.name!=='Lamp light')
  q.run(2);assert.ok(lamps().every(m=>!m.visible));assert.ok(wallLight().visible&&wallLight().count>=8);q.g.clock.blackout=true;q.run(1);assert.equal(wallLight().visible,false)
  assert.equal(lamps().length,2);assert.ok(lamps().every(m=>m.visible&&m.count>=18));q.g.clock.blackout=false;q.run(1);assert.ok(lamps().every(m=>!m.visible))
  q.g.clock.dark=0;q.run(1);assert.equal(wallLight().visible,false);q.part.reset()
})

test('everybody is there too when the bodies are made between two frames, as they are in the running game',async()=>{
  const doing={'tatibazar-lane':['ride',2],shankhari:['file',2],'chawk-lane':['pull',1]}
  for(const id of ids){
    work();const q=world(id,id==='shankhari'?[-4.5,12]:[1.9,2],{quality:'High'})
    for(let i=0;i<4000&&!q.part.place?.ready;i++){work(30,30);q.part.update(.05)}
    assert.ok(q.part.place?.ready);q.part.update(.05)
    const [what,n]=doing[id],{people}=q.part.place.crowd,scene=people.filter(p=>!p.member&&!p.shop&&(p.rest===what||p.gait===what))
    assert.ok(scene.length>=n,id+': '+scene.length+' '+what);assert.equal(q.part.place.walkers,40);q.part.reset()
  }
  // Later tests build at once again.
  await new Promise(done=>setTimeout(done,300))
})

test('a place says what it is like once a day, only while there is work, and its one standing resident makes way',()=>{
  const q=world('shankhari',[-4.5,12],{quality:'High',minute:1400}),{part,g}=q
  q.run(12);assert.equal(part.heard.size,0,'shutters down, nothing to smell')
  g.clock.minute=720;g.clock.ordinal++;q.run(20);assert.deepEqual(part.heard.get('shankhari'),{day:g.clock.ordinal,n:0})
  // Coming back on the same day changes nothing, the next day it is another line.
  q.go([0,140]).run(2);assert.equal(part.place,null);q.go([-4.5,12]).run(20);assert.equal(part.heard.get('shankhari').n,0)
  g.clock.ordinal++;q.run(30);assert.equal(part.heard.get('shankhari').n,1)
  assert.equal(part.clears({host:true,a:{id:'shankhari'}}),true);assert.equal(part.clears({host:true,a:{id:'chawk'}}),false);assert.equal(part.clears({a:{id:'shankhari'}}),false);part.reset()
})

test('tea is paid once, helps after a while, and one stands up again on open ground',()=>{
  const q=world('tatibazar-lane',[-2.4,-4.3]),{g,part}=q;q.run(2)
  assert.deepEqual(part.prompt(),['E','Sit down for tea · ৳20']);part.interact()
  assert.ok(g.seat.bench&&g.seat.lane);assert.equal(g.cash,880);assert.match(part.help,/Stand up/);assert.equal(part.prompt(),undefined)
  part.interact();assert.equal(g.cash,880,'no second payment while seated')
  q.run(30);assert.equal(g.health,75);assert.equal(g.ledger.living.treats,1);assert.ok(g.energyUntil>g.time)
  q.run(60);assert.equal(g.health,75);assert.equal(g.ledger.living.treats,1)
  assert.equal(part.input('KeyC'),false);assert.equal(part.input('KeyE'),true);assert.equal(g.seat,null)
  const [u,v]=q.site.local(g.pos.x,g.pos.z);assert.notEqual(wall('tatibazar-lane').height(u,v,.1,.24),null)
  // Without money one may still sit down.
  g.cash=5;q.run(1);assert.deepEqual(part.prompt(),['E','Sit down on the bench']);part.interact();assert.equal(g.cash,5);assert.ok(g.seat)
  // The bench does not follow anybody who is taken elsewhere.
  part.reset();assert.equal(g.seat,null)
})

test('in Ramadan the bench waits for sunset, and stays open longer',()=>{
  const q=world('tatibazar-lane',[-2.4,-4.3],{minute:900,ramadan:true,sunset:1085});q.run(2)
  assert.equal(q.part.prompt(),undefined);assert.ok(!q.part.rows()[0].info.includes('tea'))
  // The hour changes while nobody is there, and also when it is skipped.
  q.g.clock.minute=1100;q.run(2);assert.match(q.part.prompt()[1],/Sit down for tea/);assert.equal(q.part.place.scenes[1].regulars.length,4)
  q.g.clock.minute=1420;q.run(1);assert.ok(q.part.prompt());q.g.clock.minute=1430;q.run(1);assert.equal(q.part.prompt(),undefined);q.part.reset()
})

test('ghugni in the afternoon, and not in Ramadan',()=>{
  const q=world('chawk-lane',[-8.55,-24.95],{minute:960}),{g,part}=q;q.run(2)
  assert.deepEqual(part.prompt(),['E','Ghugni · ৳30']);part.interact();assert.equal(g.cash,870);assert.equal(g.health,85);assert.equal(part.prompt(),undefined)
  q.run(9);assert.ok(part.prompt());part.reset()
  const fast=world('chawk-lane',[-8.55,-24.95],{minute:960,ramadan:true});fast.run(2);assert.equal(fast.part.prompt(),undefined);fast.part.reset()
})

test('the handcart is loaded, pulled to the bay and unloaded, and the bale goes up on the rope',()=>{
  const q=world('chawk-lane',[4.3,-16],{quality:'High'});q.run(2)
  const haul=q.part.place.scenes[0],seen=new Set();let top=0
  q.go([8,-24]).run(260,()=>{seen.add(haul.cart.phase);top=Math.max(top,haul.height)})
  assert.deepEqual([...seen].sort(),['drop','go','load','turn']);assert.ok(top>7,'up to '+top.toFixed(1));q.part.reset()
})

test('every box on the cart goes through the hands of one of the two men',()=>{
  const q=world('chawk-lane',[8,-24],{quality:'High'});q.run(2)
  const {scenes:[{body,cart}],root}=q.part.place,box=root.getObjectByName('Box in their hands');let was=null,put=0,taken=0
  q.run(260,()=>{
    const n=Math.floor(body.load*11.01),now={n,there:box.visible,off:box.position.length(),hands:Infinity}
    if(now.there){
      // The middle of the box in the frame of the cart, and how far it is from a man.
      const [x,,z]=boxes[n].map((k,i)=>k*box.scale.x+box.position.getComponent(i)),s=Math.sin(body.yaw),c=Math.cos(body.yaw)
      now.hands=Math.min(...[body.puller,body.pusher].map(p=>Math.hypot(body.x+x*c+z*s-p.x,body.z-x*s+z*c-p.z)))
    }
    if(was){
      const at=cart.phase+' '+n
      if(n>was.n){put++;assert.ok(was.there&&was.off<.15,at+' comes from nowhere')}
      if(n<was.n){taken++;assert.ok(now.there&&now.off<.15,at+' is gone')}
      if(now.there&&!was.there&&n<=was.n&&now.off>.3)assert.ok(now.hands<.6,at+' begins '+now.hands.toFixed(1)+' m away')
      if(!now.there&&was.there&&was.off>.3)assert.ok(was.hands<.6,at+' ends '+was.hands.toFixed(1)+' m away')
    }
    was=now
  })
  assert.ok(put>=11&&taken>=11,put+' put on, '+taken+' taken off');q.part.reset()
})

test('the rope hangs from the wheel to the bale, also while the bale is pulled in',()=>{
  const q=world('chawk-lane',[.1,-6.4],{quality:'High'});q.run(2)
  const haul=q.part.place.scenes[0],{fall,sling,wheel}=haul,seen=new Set(),a=new T.Vector3(),b=new T.Vector3()
  q.run(160,()=>{
    fall.updateMatrix();a.set(0,0,0).applyMatrix4(fall.matrix);b.set(0,1,0).applyMatrix4(fall.matrix);seen.add(haul.phase)
    assert.ok(a.distanceTo(sling.position)<.01,haul.phase+' away from the bale');assert.ok(b.distanceTo(a.set(...wheel))<.01,haul.phase+' away from the wheel')
  })
  assert.deepEqual([...seen].sort(),['down','in','tie','up']);q.part.reset()
})

test('work begins and ends while you are there, but not before your eyes, and no cart rolls by itself',()=>{
  // Two men belong to the handcart, and it starts to work at eight.
  const start=(id,minute)=>world(id,[0,0],{quality:'High',minute,cam:new T.PerspectiveCamera()})
  let q=start('chawk-lane',474),alone=0
  const men=()=>q.part.place.crowd.people.filter(p=>p.gait==='pull'||p.gait==='push').length,check=()=>{if(q.part.place.scenes[0].body.v>.02&&men()<2)alone++}
  q.look([4.4,-13.5],[4.3,-23]).run(50,check);assert.equal(men(),0,'nobody appears where you look');assert.equal(q.part.place.scenes[0].cart.phase,'load')
  q.look([4.4,-13.5],[1.9,5]).run(24,check);assert.equal(men(),2);assert.equal(q.part.place.scenes[0].cart.phase,'go');assert.equal(alone,0);q.part.reset()
  // In the evening they bring it to its end first.
  q=start('chawk-lane',1180);q.look([10,-24.6],[30,-24.6]).run(46,check);assert.ok(q.g.clock.minute>1200);assert.notEqual(q.part.place.scenes[0].cart.phase,'load');assert.equal(men(),2)
  q.run(150,check);assert.equal(q.part.place.scenes[0].cart.phase,'load');assert.equal(men(),0);assert.equal(alone,0);q.part.reset()
  // The yard is only left to itself when you have turned your back on it.
  q=start('shankhari',1236);const yard=()=>q.part.place.scenes[0].list.length
  q.look([-1.35,-2.6],[-1.35,-7]).run(20);assert.equal(yard(),5);q.look([-4.5,12.4],[-4.5,30]).run(2);assert.equal(yard(),0);q.part.reset()
  // The same goes for the ghugni at half past eight, seen from down the
  // pavement, and for the tea at five past eleven, seen along the lane.
  q=start('chawk-lane',1222).look([9.5,-25.5],[-8.5,-24]).run(24);const [,pan]=q.part.place.scenes
  assert.ok(q.g.clock.minute>1230&&pan.open);q.look([9.5,-25.5],[30,-25.5]).run(2);assert.equal(pan.open,false);q.part.reset()
  q=start('tatibazar-lane',1378).look([-.9,-21],[-2.8,-4]).run(18);const [,tea]=q.part.place.scenes
  assert.ok(q.g.clock.minute>1385&&tea.keeper&&tea.regulars.length===4);q.look([-.9,-21],[-.9,-40]).run(2);assert.equal(tea.keeper,null);assert.equal(tea.regulars.length,0);q.part.reset()
})

test('the next bale is piled up under the hook, and the last one still goes up when the store closes',()=>{
  const q=world('chawk-lane',[0,0],{quality:'High',minute:1180,cam:new T.PerspectiveCamera()});q.look([.9,-12.5],[.9,-6]).run(2)
  const {scenes:[haul],shops}=q.part.place,{sling}=haul,store=shops.find(s=>s.h.id==='c2'),box=new T.Box3();let shown=sling.visible,late=0,piles=0
  assert.ok(shown)
  q.run(150,()=>{
    const now=sling.visible,top=now&&box.setFromObject(sling).max.y
    // It goes only through the opening upstairs and begins as a thin layer.
    if(shown&&!now)assert.ok(haul.height>7.5,'gone at '+haul.height.toFixed(1)+' m')
    if(!shown&&now){piles++;assert.ok(top<.35,'comes '+top.toFixed(1)+' m high');assert.equal(store.to,1,'begun after closing')}
    if(now)assert.ok(box.min.y>.05&&(haul.phase!=='tie'||box.min.y<.09),'hovers '+box.min.y.toFixed(2)+' m above the ground')
    if(!store.to&&haul.phase==='up')late=Math.max(late,haul.height)
    shown=now
  })
  assert.ok(piles>=2,piles+' piled up');assert.ok(store.to===0&&late>7.5&&!shown,'the last one got to '+late.toFixed(1)+' m');q.part.reset()
})

test('another graphics setting brings the other number of people at once',()=>{
  const q=world('shankhari',[-4.5,12],{quality:'High'});q.run(3);assert.equal(members(q.part.place).length,40)
  q.g.settings.quality='Performance';q.run(3);assert.equal(members(q.part.place).length,20)
  q.g.settings.quality='High';q.run(3);assert.equal(members(q.part.place).length,40)
  q.part.reset();assert.equal(q.scene.children.length,0)
})

test('the menu has one card for each lane and pins it on the map',()=>{
  const q=world('shankhari',[0,12]),rows=q.part.rows();q.run(1)
  assert.deepEqual(rows.map(r=>r.id),ids.map(id=>'old-lane-'+id));assert.ok(rows.every(r=>r.name&&r.info&&r.tag))
  assert.equal(q.part.act('old-lane-chawk-lane'),true);assert.equal(q.g.waypoint.landmark,'chawk-lane');assert.ok(Number.isFinite(q.g.waypoint.x))
  assert.equal(q.part.act('something-else'),false);q.part.reset()
})
