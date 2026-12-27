import test from 'node:test'
import assert from 'node:assert/strict'
import {lab,day,first} from './march-lab.js'
import {PerspectiveCamera,Vector3} from 'three'
import {createMarch} from '../src/march.js'
import {stops,times,progress} from '../src/march-clock.js'
import {banner,size} from '../src/march-crowd.js'
import {automobile} from '../src/traffic.js'

// What the player meets, with the real streets, drivers and people. The small
// game around it does with this part what game.js does.
const {hypot,abs,min,max,sin,cos,PI}=Math,quiet=console.warn,say=console.log
test.before(()=>{console.warn=console.log=()=>{}})
test.after(()=>{console.warn=quiet;console.log=say})
function game(o={}){
  const r=lab({...o,march:false}),{g,scene,city}=r,cam=new PerspectiveCamera(58,16/9,.1,500)
  g.alerts=[];g.saves=0
  g.alert=t=>{g.alerts.push(t)};g.saveWallet=()=>g.saves++
  g.calendar={skip(time,hour){r.set((hour*60-900)*2)},update:()=>g.clock}
  g.toFoot=()=>{g.type='foot';g.body={type:'foot',pos:g.pos,w:.51,l:.51,yaw:g.yaw,speed:0}}
  g.fastTravel=p=>{if(g.heat>0){g.alert('Lose the police to fast travel');return}
    g.pos.set(p.x,0,p.z);g.yaw=g.camYaw=p.yaw;g.speed=0;g.alert('Shahbag');return true}
  const actor={userData:{walked:0,travel(d){this.walked+=d}}}
  actor.userData.travel=actor.userData.travel.bind(actor.userData)
  g.persona=0;g.playerActors=[actor]
  const m=g.march=createMarch(g,scene,cam)
  Object.assign(r,{m,cam,actor,
    // One frame in the order of the game: feet, streets, bodies, campus parts.
    frame(dt=.05,step){
      if(step&&!m.holding){const x=g.pos.x+step.x*dt,z=g.pos.z+step.z*dt;if(!m.blocked(x,z)){g.pos.x=x;g.pos.z=z}}
      cam.position.set(g.pos.x+3,2.4,g.pos.z+3);cam.updateMatrixWorld()
      r.step(dt);actor.userData.travel(0,dt,g.time,0);m.update(dt)
    },
    run(seconds,each){for(let i=0;i<seconds*20;i++){r.frame();each?.()}},
    // Beside the people, `back` metres behind the banner.
    beside(back=6,side=8){return r.at((r.t<times.sets?stops.start:min(stops.end,progress(r.t)))-back,side)}})
  return r
}
const nearest=r=>min(...r.m.road.walkers.list.filter(p=>p.visible).map(p=>hypot(p.position.x-r.g.pos.x,p.position.z-r.g.pos.z)))

test('the card says when, where and that it is made up, and takes the player there',()=>{
  const r=game({t:-600}),{g,m}=r
  let [row]=m.rows()
  assert.equal(row.id,'march');assert.equal(row.tag,'Go')
  assert.match(row.name,/ছাত্রদের মিছিল/);assert.match(row.info,/15:00/);assert.match(row.info,/fictional/i)
  assert.equal(m.act('tsc'),false)
  // At ten in the morning: the clock moves to three and one stands by the gate.
  assert.equal(m.act('march'),true)
  assert.ok(g.clock.minute>=900&&g.clock.minute<903)
  assert.match(g.alerts.at(-1),/set off at 15:30/)
  const far=hypot(g.pos.x-m.route.at(7.6,18.6).x,g.pos.z-m.route.at(7.6,18.6).z)
  assert.ok(far<22,'the gate is '+far.toFixed(0)+' m away')
  assert.ok(!g.city.surface(g.pos.x,g.pos.z,0),'not on the road')
  r.run(1)
  assert.ok(nearest(r)>.7,'nobody stands where the player arrives')
  ;[row]=m.rows()
  assert.equal(row.tag,'On now');assert.match(row.info,/gather/)
  // While they walk: beside the front, on the pavement.
  r.set(200);r.frame()
  ;[row]=m.rows()
  assert.match(row.info,/\d+ m to go to Shahbag/)
  g.pos.set(0,0,0);r.frame()
  assert.equal(m.act('march'),true)
  r.run(.5)
  assert.ok(!g.city.surface(g.pos.x,g.pos.z,0))
  const lead=m.road.walkers.list[2].position
  assert.ok(hypot(lead.x-g.pos.x,lead.z-g.pos.z)<22)
  // Somebody the police are after stays where they are, and nothing breaks.
  const x=g.pos.x;g.heat=1;assert.equal(m.act('march'),true);assert.equal(g.pos.x,x);g.heat=0
})

test('on other days the card names the next one and only pins the place',()=>{
  const r=game({t:-300}),{g,m}=r
  g.ledger.living.base=first-2                    // now it is day 3
  const [row]=m.rows()
  assert.notEqual(row.tag,'Go');assert.match(row.info,/Next: /)
  const minute=g.clock.minute
  assert.equal(m.act('march'),true)
  assert.equal(g.clock.minute,minute)
  assert.ok(g.waypoint&&Number.isFinite(g.waypoint.x));assert.match(g.alerts.at(-1),/pinned/)
  // A hartal on a day of the cycle.
  g.ledger.living.base=first;g.clock.hartal=true
  assert.match(m.rows()[0].info,/hartal/)
})

test('thirty-six bodies on Performance as well, and the two in front are a banner apart',()=>{
  for(const quality of ['Performance','High']){
    const r=game({quality,t:140}),{m,g}=r
    r.beside();r.frame();r.run(1.5)
    assert.equal(m.figures.ready,true)
    assert.equal(m.figures.people.filter(p=>p.visible).length,size)
    // The people that are drawn stand where the road thinks they are.
    for(const w of m.road.walkers.list){const p=m.figures.people[w.i];assert.ok(hypot(p.x-w.position.x,p.z-w.position.z)<1e-6)}
    const [a,b]=m.figures.people,gap=hypot(a.x-b.x,a.z-b.z)
    assert.ok(abs(gap-banner*2)<.35,'carriers '+gap.toFixed(2)+' m apart')
    // The hands that will hold it are at a height one can hold something at.
    const hand=new Vector3()
    m.figures.crowd.reach(a,'rightHand',[.24,.8,-.06],hand)
    assert.ok(hypot(hand.x-a.x,hand.z-a.z)<1&&hand.y>.4&&hand.y<2.2,JSON.stringify(hand))
    // All of them are in the picture, too, and not only on the list.
    const from=m.route.at(progress(r.t)-40,0),to=m.route.at(progress(r.t)-9,4.1)
    r.cam.position.set(from.x,8,from.z);r.cam.lookAt(to.x,.5,to.z);r.cam.updateMatrixWorld();m.figures.update(.05)
    let drawn=0
    r.scene.traverse(o=>{if(o.isInstancedMesh&&/^March . \d+$/.test(o.name)&&o.visible)drawn+=o.count})
    assert.equal(drawn,size,quality+' draws '+drawn)
    // Changing the quality and going away leave nothing behind.
    g.settings.quality=quality==='High'?'Performance':'High';r.run(1.5)
    assert.equal(m.figures.people.filter(p=>p.visible).length,size)
    g.pos.set(3000,.13,-2000);r.frame()
    assert.equal(m.figures.crowd,null);assert.equal(m.figures.people.length,0)
  }
})

test('walking along: into the empty place from the side, with everybody else, and out again',()=>{
  const r=game({t:120}),{g,m,actor}=r,{visitor,list}=m.road.walkers
  r.beside(4);r.run(1)
  // Too far off there is no prompt.
  r.beside(4,20);r.run(.5);assert.equal(m.prompt(),undefined);assert.equal(m.holding,false)
  r.beside(4);r.run(.5)
  assert.match(m.prompt()[1],/Walk along/)
  m.interact()
  assert.equal(m.holding,true);assert.equal(m.prompt()[1],'Leave the march')
  assert.deepEqual([g.ledger.living.march.day,g.ledger.living.march.joined],[day,1])
  let closest=9,fastest=0,x=g.pos.x,z=g.pos.z,t=r.t
  while(!m.road.settled&&r.t<t+30){
    r.frame();closest=min(closest,nearest(r));fastest=max(fastest,hypot(g.pos.x-x,g.pos.z-z)/.05);x=g.pos.x;z=g.pos.z
  }
  assert.ok(m.road.settled,'in the row after '+(r.t-t).toFixed(0)+' s')
  assert.ok(closest>.55,'through somebody: '+closest.toFixed(2))
  assert.ok(fastest<3.2,fastest)
  const walked=actor.userData.walked
  // Through the straight, for a minute, always a shoulder away from the next.
  let slip=0
  r.run(60,()=>{closest=min(closest,nearest(r));slip=max(slip,hypot(visitor.position.x-g.pos.x,visitor.position.z-g.pos.z))})
  assert.ok(closest>.5,closest);assert.ok(slip<.5,slip)
  // The feet move over exactly the ground that is covered.
  assert.ok(abs(actor.userData.walked-walked-60*1.55)<2.5,actor.userData.walked-walked)
  assert.match(m.help,/m to Shahbag/)
  assert.ok(list.every(p=>p.visible))
  m.interact()
  assert.equal(m.holding,false);assert.equal(visitor.visible&&m.road.joined,false)
  assert.match(g.alerts.at(-1),/You walked \d+ m/)
  assert.ok(g.ledger.living.march.walked>85&&g.saves>0)
  // Right after it the player walks out to the pavement on their own feet.
  const p=m.route.at(visitor.u,8.2),d=hypot(p.x-g.pos.x,p.z-g.pos.z),from=hypot(p.x-g.pos.x,p.z-g.pos.z)
  for(let i=0;i<60;i++){const q=m.route.at(progress(r.t)-9,8.6),dx=q.x-g.pos.x,dz=q.z-g.pos.z,l=hypot(dx,dz)||1;r.frame(.05,{x:dx/l*2.55,z:dz/l*2.55})}
  assert.ok(!g.city.surface(g.pos.x,g.pos.z,0),'on the pavement, from '+from.toFixed(1)+' m')
  assert.ok(d>0)
})

test('the picture comes round to the way ahead once, and stays where the player drags it',()=>{
  const off=r=>{const d=r.m.route.at(r.m.road.walkers.visitor.u,4.1).yaw-r.g.camYaw;return abs(Math.atan2(sin(d),cos(d)))}
  const r=game({t:130}),{g,m}=r
  // Looking at the people from the pavement, back along the road.
  r.beside(4);r.run(.5);g.camYaw=g.yaw=m.route.at(progress(r.t)).yaw+2.7
  m.interact()
  let last=g.camYaw,quick=0
  r.run(7,()=>{quick=max(quick,abs(g.camYaw-last)/.05);last=g.camYaw})
  assert.ok(off(r)<.06,off(r));assert.ok(quick<1.8,'calmly: '+quick.toFixed(2))
  // From now on it is the player's own.
  g.camYaw+=1;r.run(6);assert.ok(abs(off(r)-1)<.08,off(r))
  // Dragging it while it still comes round ends that at once.
  m.interact();r.beside(4);r.run(.5);g.camYaw=m.route.at(progress(r.t)).yaw+2.7;m.interact()
  r.run(.6);g.camYaw+=.3
  const there=off(r);r.run(5);assert.ok(abs(off(r)-there)<.1,there+' to '+off(r))
})

test('whoever walks along goes round a car with the others and stays in the row',()=>{
  for(const [ahead,side,turned] of [[5,3.6,0],[4,4.6,PI/2]]){
    const r=game({t:120}),{g,m}=r,{visitor}=m.road.walkers
    r.beside(9.6);r.run(1);m.interact();r.run(9)
    assert.ok(m.road.settled)
    // Somebody leaves a car right in front of them.
    const p=m.route.at(progress(r.t)+ahead+2,side),car=automobile(r.scene,'sedan',0x335577,true,p.x,p.z,p.yaw+turned)
    g.traffic.parked.push(car)
    let fast=0,off=0,x=g.pos.x,z=g.pos.z
    r.run(50,()=>{
      assert.ok(m.holding&&m.road.settled,'still in the row')
      const u=g.pos.x-car.pos.x,v=g.pos.z-car.pos.z,s=sin(car.yaw),k=cos(car.yaw)
      assert.ok(abs(u*s+v*k)>car.l/2||abs(u*k-v*s)>car.w/2,'through the car at '+r.t.toFixed(1))
      fast=max(fast,hypot(g.pos.x-x,g.pos.z-z)/.05);x=g.pos.x;z=g.pos.z
      off=max(off,hypot(x-visitor.position.x,z-visitor.position.z))
    })
    assert.ok(fast<3.6,fast.toFixed(2)+' m/s')
    assert.ok(off<.45,off.toFixed(2)+' m from the place')
    assert.equal(m.road.walkers.held,0);assert.equal(visitor.late,0)
    assert.ok(m.route.locate(g.pos.x,g.pos.z).u>m.route.locate(car.pos.x,car.pos.z).u+20,'and past it')
  }
})

test('joining at the gate, waiting, setting off, the halt and Shahbag',()=>{
  const r=game({t:34}),{g,m}=r
  r.at(14,8.4);r.run(1)
  // Before anybody lines up there is nothing to join.
  r.set(10);r.frame();r.run(.4);assert.equal(m.prompt(),undefined)
  r.set(48);r.frame();r.at(stops.start-10,7.8);r.run(1)
  assert.match(m.prompt()?.[1]||'',/Walk along/)
  m.interact();assert.match(g.alerts.at(-1),/You wait/)
  r.run(20);assert.ok(m.road.settled)
  const joined=r.t
  r.run(times.halts+20-joined)
  assert.equal(m.state.phase,'address');assert.match(m.help,/stop at Charukala/)
  assert.ok(g.speed<.3)
  r.run(times.ends+4-r.t)
  assert.equal(m.mate,false);assert.equal(m.holding,false)
  assert.match(g.alerts.join('|'),/You walked 5\d\d m with the march/)
  assert.ok(g.ledger.living.march.walked>550&&g.ledger.living.march.walked<630,g.ledger.living.march.walked)
  // Afterwards nobody is asked to join any more.
  r.run(5);assert.equal(m.prompt(),undefined)
})

test('a step of one’s own, a car, the police and a new game all end it at once',()=>{
  const join=()=>{const r=game({t:150});r.beside(10);r.run(1);r.m.interact();r.run(8);assert.equal(r.m.holding,true);return r}
  let r=join()
  assert.equal(r.m.input('KeyM'),false);assert.equal(r.m.holding,true)
  assert.equal(r.m.input('KeyW'),false,'the key still does what it always does')
  assert.equal(r.m.holding,false)
  r=join();r.g.type='sedan';r.frame();assert.equal(r.m.mate,false);assert.equal(r.m.road.joined,false)
  r=join();r.g.knockedOut=true;r.frame();assert.equal(r.m.mate,false)
  r=join();r.g.pos.x+=300;r.frame();assert.equal(r.m.mate,false,'fast travel')
  r=join()
  const own=r.actor.userData.travel
  r.m.reset()
  assert.equal(r.m.mate,false);assert.notEqual(r.actor.userData.travel,own,'the figure has its own feet back')
  assert.equal(r.road.size,0);assert.equal(r.m.figures.crowd,null)
})

test('nobody is boxed in by the crowd',()=>{
  const r=game({t:160}),{g,m}=r
  for(const [back,side] of [[2,4],[5,3.4],[8,4.6],[11,5.4],[6,6.2]]){
    r.beside(back,side)
    for(let i=0;i<80;i++){
      r.frame()
      let open=0
      for(let k=0;k<16;k++){const a=k*Math.PI/8;if(!m.blocked(g.pos.x+sin(a)*.13,g.pos.z+cos(a)*.13))open++}
      assert.ok(open>=7,open+' of 16 ways are free')
    }
  }
  // Straight at somebody's chest is not one of them.
  const p=m.road.walkers.list[12].position
  g.pos.set(p.x+.45,0,p.z)
  assert.equal(m.blocked(p.x+.3,p.z),true)
  assert.equal(m.blocked(p.x+.6,p.z),false)
  // Standing still in the middle of the way: they step round.
  r.beside(-12,4.2);let close=9
  const {x,z}=g.pos
  r.run(20,()=>{close=min(close,nearest(r))})
  assert.deepEqual([g.pos.x,g.pos.z],[x,z]);assert.ok(close>.5,close)
})

test('the player’s own car never touches them, and can always go back',()=>{
  const r=game({t:150}),{g,m}=r
  const p=r.at(progress(150)-45,4.1)
  g.type='sedan';g.body={type:'sedan',pos:g.pos,w:1.84,l:4.55,yaw:p.yaw,speed:0};g.pos.y=0
  let gap=9
  const hit=()=>{
    const s=sin(g.yaw),c=cos(g.yaw)
    for(const w of m.road.walkers.list)if(w.visible){
      const x=w.position.x-g.pos.x,z=w.position.z-g.pos.z
      gap=min(gap,max(abs(x*s+z*c)-4.55/2,abs(x*c-z*s)-1.84/2))
    }
  }
  // Full throttle at their backs.
  for(let i=0;i<20*20;i++){
    g.speed=min(14,g.speed+6*.05)
    m.update(0)
    g.pos.x-=sin(g.yaw)*g.speed*.05;g.pos.z-=cos(g.yaw)*g.speed*.05
    r.frame();hit()
  }
  assert.ok(gap>.2,'nearest '+gap.toFixed(2)+' m')
  assert.ok(g.alerts.some(a=>/Pass slowly/.test(a)))
  assert.equal(g.alerts.filter(a=>/Pass slowly/.test(a)).length,1,'said once')
  // Backwards nobody holds it.
  g.speed=-3;m.update(.05);assert.equal(g.speed,-3)
  // Far off and in the train there is nothing to do.
  g.transit={riding:true};g.speed=12;m.update(.05);assert.equal(g.speed,12)
})

test('a street that closes ahead sends them home, and the day remembers it',()=>{
  const r=game({t:140}),{g,m,city}=r
  r.beside();r.run(1);m.interact();r.run(6);assert.equal(m.holding,true)
  city.flooded=e=>e===m.route.legs.at(-2).edge
  r.run(2)
  assert.equal(g.ledger.living.march.off.day,day)
  assert.ok(g.alerts.some(a=>/closed/.test(a)))
  r.run(6);assert.equal(m.holding,false)
  assert.match(m.rows()[0].info,/ended early|Next/)
  r.run(120)
  assert.equal(m.road.walkers.list.filter(p=>p.visible).length,0);assert.equal(r.road.size,0)
  assert.equal(r.road.failed,null)
})

test('residents make room only where the march is',()=>{
  const r=game({t:150}),{m}=r
  r.beside();r.run(.5)
  const at=(u,side)=>({...m.route.at(u,side)}),u=progress(r.t)-6
  assert.equal(m.clears(at(u,4)),true);assert.equal(m.clears(at(u,8.2)),false)
  assert.equal(m.clears(at(u-60,4)),false);assert.equal(m.clears(null),false)
  r.g.pos.set(3000,0,0);r.frame()
  assert.equal(m.clears(at(u,4)),false)
})
