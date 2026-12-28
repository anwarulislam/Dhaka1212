import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {compileSite} from '../src/landmark-kit.js'
import {legacyTerminals} from '../src/airport-legacy.js'
import {sitesFor} from '../src/landmarks.js'
import {makeCalendar} from '../src/dhaka-calendar.js'
import {createArrivals} from '../src/airport-arrivals.js'
import {createField} from '../src/arrivals-walk.js'
import {createCars} from '../src/arrivals-cars.js'
import {createStage} from '../src/arrivals-stage.js'
import {createFarewells,deck,farewellsOf} from '../src/arrivals-upstairs.js'
import {bay,canopies,handAt,roadWalk} from '../src/arrivals-plan.js'
import {clips,comb,roster} from '../src/arrivals-people.js'
import {createWalker} from '../src/streetlife-people.js'
import {around,clockTime,firstOut,flightsOf,lastOut,nextWave,partiesOf,present,status} from '../src/arrivals-timetable.js'
import {boardRows} from '../src/arrivals-signs.js'
import {rng} from '../src/human-geometry.js'
import {inHand,nearest} from '../src/arrivals-show.js'
import {bakeKind} from '../src/street-crowd.js'
import {createHeld} from '../src/arrivals-props.js'
import {split} from '../src/arrivals-fleet.js'
import {createVehicle} from '../src/vehicles.js'

const ordOf=date=>Date.parse(date)/864e5,at=(date,time)=>{const [h,m]=time.split(':');return ordOf(date)*1440+ +h*60+ +m}
const {blocks}=compileSite({id:'airport',w:250,d:116,x:0,z:0,build:legacyTerminals},false)

// ---- The timetable ---------------------------------------------------------
test('a flight lands, the board changes, and its passengers come out in a wave',()=>{
  const f=flightsOf(ordOf('2026-12-28')).find(f=>f.no==='KFL 218'),states=[]
  for(let t=f.sched-120;t<f.land+70;t++){const s=status(f,t).key;if(s!==states.at(-1))states.push(s)}
  assert.deepEqual(states.filter(s=>s!=='late'),['time','soon','landed','belt','out','closed'])
  for(const door of [1,2]){
    const list=partiesOf(f,door),after=list.map(p=>p.at-f.land),alone=list.filter(p=>p.kind==='solo').length
    assert.ok(list.length-alone>=7&&list.length-alone<=13,list.length-alone+' parties');assert.ok(alone>=8,alone+' on their own')
    assert.ok(after[0]>=10&&after[0]<=25,'the first after '+after[0]+' minutes')
    assert.ok(after.at(-1)<=lastOut)
    // Thick at first, then stragglers.
    const half=(after[0]+after.at(-1))/2;assert.ok(after.filter(m=>m<half).length>after.length*.55,after.map(m=>m.toFixed(0)).join())
    for(const [i,p] of list.entries()){assert.ok(p.come<p.at,'relatives are there first');assert.ok(!i||p.at>=list[i-1].at,'in order')}
  }
})
test('the same day always brings the same flights and the same people',()=>{
  const a=flightsOf(ordOf('2026-12-28')).map(f=>[f.no,f.land,partiesOf(f,1).map(p=>p.kind+p.at).join()].join()),ids=new Set()
  // Other days in between throw everything out of the memory.
  for(let k=0;k<60;k++)for(const f of flightsOf(ordOf('2027-01-01')+k)){partiesOf(f,1);ids.add(f.id)}
  assert.deepEqual(flightsOf(ordOf('2026-12-28')).map(f=>[f.no,f.land,partiesOf(f,1).map(p=>p.kind+p.at).join()].join()),a)
  assert.ok(ids.size>60*25,'every flight of every day has a name of its own')
})
test('nine in the evening is full and four in the morning is empty',()=>{
  for(const date of ['2026-12-28','2027-02-10','2027-07-07','2027-10-20']){
    const evening=present(at(date,'21:00'),1,{life:20}).length+present(at(date,'21:00'),2,{life:20}).length
    const night=present(at(date,'4:00'),1,{life:20}).length+present(at(date,'4:00'),2,{life:20}).length
    assert.ok(evening>=22,date+' evening '+evening);assert.ok(night<=2,date+' night '+night)
  }
})
test('winter fog holds the morning flights up, and the board says why',()=>{
  const ord=ordOf('2027-01-12'),now=at('2027-01-12','7:30'),list=around(now,{fog:true}).filter(f=>f.why==='fog'),said=list.map(f=>status(f,now).en)
  assert.ok(list.length>=3,list.length+' flights');assert.ok(said.some(s=>s.includes('FOG')),said.join())
  assert.ok(list.some(f=>f.away),'one goes to Chattogram');assert.ok(said.some(s=>s.includes('DIVERTED')))
  for(const f of list)assert.ok(f.land>=f.sched+15)
  // The hall fills up: whoever has come for the usual time is still there.
  const waiting=options=>present(now,1,options).filter(p=>p.at>now).length
  assert.ok(waiting({fog:true})>waiting({fog:false})+3,waiting({fog:true})+' and '+waiting({fog:false}))
  assert.equal(flightsOf(ord,{fog:false}).filter(f=>f.why==='fog').length,0)
  assert.equal(flightsOf(ordOf('2027-07-07')).filter(f=>f.why==='fog').length,0,'no fog in the monsoon')
})
test('Eid brings more flights and pilgrims come home after Hajj',()=>{
  let rush=0,hajj=0
  const plain=flightsOf(ordOf('2026-12-28')).length
  for(let k=0;k<366;k++){const list=flightsOf(ordOf('2026-12-28')+k);if(list.length>plain)rush++;if(list.some(f=>f.city==='jeddah'))hajj++}
  assert.ok(rush>30&&rush<70,rush+' busier days');assert.ok(hajj>20&&hajj<45,hajj+' days with flights from Jeddah')
})
test('Terminal 3 has the two arrivals a day of its first weeks',()=>{
  const list=flightsOf(ordOf('2026-12-28'),{terminal:3})
  assert.deepEqual(list.map(f=>f.city).sort(),['bangkok','singapore'])
})

// ---- People ----------------------------------------------------------------
test('every body knows the movements it is asked for, also on Performance',()=>{
  // What each kind does in the scenes, from a long evening and a night.
  for(const few of [false,true]){
    const {kinds,index,room}=roster(few?'Performance':'High'),bad=new Set()
    assert.equal(room,few?20:40);assert.ok(kinds.length<=(few?5:10))
    for(const [i,time] of ['21:00','3:50','6:40'].entries()){
      evening({few,time,seconds:i===1?20:130,date:i===2?'2027-06-04':'2026-12-28',each({field}){
        for(const p of field.folk){
          if(p.inside)continue
          const only=kinds[index[p.kind]]?.only
          for(const name of [p.rest,p.gait,p.act])if(name){
            const clip=p.child?'kid.'+name:name
            if(!clips[clip])bad.add('no movement '+clip)
            else if(only&&!only.includes(name)&&!only.includes(clip))bad.add(p.kind+' cannot '+name)
          }
        }
      }})
    }
    assert.deepEqual([...bad],[],few?'Performance':'High')
  }
})
test('nobody vanishes while the player looks at them, although only 20 or 40 can be drawn',()=>{
  // Behind the rail, and at the kerb with a view along the whole canopy.
  const views=[[-54,27.5,0,-1],[-46,27,-.86,-.51]]
  for(const few of [false,true]){
    const room=few?20:40,drawn=views.map(()=>new Set()),gone=[0,0];let next=0,most=0,close=99
    evening({few,time:'20:40',seconds:100,each({field,t}){
      if(t<next)return
      next=t+.35
      for(const [i,[x,z,dx,dz]] of views.entries()){
        const sees=(a,b)=>{const f=(a-x)*dx+(b-z)*dz+3.4;return f>-.6&&Math.abs((b-z)*dx-(a-x)*dz)<f*.84+.8}
        const keep=nearest([field.folk],{you:{x,z},sees,room,drawn:drawn[i]});most=Math.max(most,keep.size)
        for(const p of drawn[i])if(!keep.has(p)&&!p.inside&&field.folk.includes(p)&&sees(p.x,p.z)&&Math.hypot(p.x-x,p.z-z)<32){gone[i]++;close=Math.min(close,Math.hypot(p.x-x,p.z-z))}
        // Whole families only.
        for(const o of new Set([...keep].map(p=>p.party)))if(o?.all)assert.ok(o.all.every(p=>p.inside||keep.has(p)||Math.hypot(p.x-x,p.z-z)>135),o.kind)
        drawn[i]=keep
      }
    }})
    assert.ok(most<=room,most+' bodies');assert.ok(gone[0]+gone[1]<=6&&close>14,gone+' vanished, the nearest '+close.toFixed(0)+' m away')
  }
})
test('whoever calls holds a phone, close to the ear and with the elbow down',()=>{
  for(const hold of [null,'phone','bag','cabin','flowers',['pack','bag']])assert.ok([].concat(inHand(hold,'phone')).includes('phone'),String(hold))
  // In the rain the bag changes hands, and a bag hangs only from an arm that swings.
  assert.deepEqual(inHand('bag','umbrella'),['bagleft','umbrella']);assert.deepEqual(inHand('bag','phone'),['bagdown','phone'])
  assert.equal(inHand('bag','bag'),'bag');assert.equal(inHand(null,'walk'),null)
  const {holds,dispose}=createHeld(),{at}=holds.phone,{idle,phone}=clips
  for(const body of [3,4]){
    const {bones,boneInverses}=createWalker(body,{campus:true}).children[0].skeleton,gen=bakeKind({body,campus:true},{idle,phone});let step;while(!(step=gen.next()).done);
    const {joints,count,bones:names,clips:spans}=step.value,put=(row,bone,v)=>new T.Vector3(...[0,4,8].map(q=>{const o=(row*count+names.indexOf(bone))*12+q;return joints[o]*v.x+joints[o+1]*v.y+joints[o+2]*v.z+joints[o+3]}))
    const joint=(row,bone)=>put(row,bone,new T.Vector3().setFromMatrixPosition(boneInverses[bones.findIndex(b=>b.name===bone)].clone().invert()))
    for(let row=spans.phone.first;row<spans.phone.first+spans.phone.frames;row++){
      const far=joint(row,'rightKnuckles').distanceTo(put(row,'head',new T.Vector3(...at)));assert.ok(far<.13,'hand and phone '+far.toFixed(2)+' m apart')
      const elbow=joint(row,'rightForearm');assert.ok(elbow.y<1.25&&elbow.x>.08&&elbow.x<.3,'elbow at '+elbow.toArray().map(v=>v.toFixed(2)))
    }
  }
  dispose()
})
test('the hair of the older men has no holes, and the bodies of the others stay as they are',()=>{
  // Rays from behind and above: how many of them end on the black skull?
  const bare=geo=>{
    const {position,color,surface}=geo.attributes,index=geo.index.array,list=[],ray=new T.Ray(),hit=new T.Vector3(),to=new T.Vector3(0,1.63,-.02)
    for(let i=0;i<index.length;i+=3){
      const p=[0,1,2].map(k=>new T.Vector3().fromBufferAttribute(position,index[i+k]))
      if(p.every(q=>q.y>1.55))list.push([p,surface.getX(index[i])===1&&[0,1,2].reduce((s,k)=>s+color.getX(index[i+k]),0)/3<.015])
    }
    let n=0
    for(let e=10;e<85;e+=7)for(let a=-100;a<=100;a+=7){
      const E=e*Math.PI/180,A=a*Math.PI/180
      ray.direction.set(-Math.sin(A)*Math.cos(E),-Math.sin(E),-Math.cos(A)*Math.cos(E));ray.origin.copy(to).addScaledVector(ray.direction,-.5)
      let near=9,black=false
      for(const [p,b] of list){const h=ray.intersectTriangle(p[0],p[1],p[2],false,hit),d=h?h.distanceTo(ray.origin):9;if(d<near){near=d;black=b}}
      if(black)n++
    }
    return n
  }
  for(const body of [12,13]){
    const geo=createWalker(body,{campus:true}).children[0].geometry,was=geo.attributes.position,own=new T.BufferGeometry()
    for(const [k,a] of Object.entries(geo.attributes))own.setAttribute(k,a)
    own.setIndex(geo.index)
    const holes=bare(own);assert.ok(holes>(body===13?5:0),holes+' rays see the holes of body '+body)
    assert.ok(comb(own)>0);assert.equal(bare(own),0,'body '+body)
    assert.equal(geo.attributes.position,was);const once=own.attributes.position;own.setAttribute('position',was);comb(own);assert.equal(own.attributes.position,once,'copied only once')
  }
})

// ---- An evening at both canopies -------------------------------------------
function evening({few=false,time='21:00',date='2026-12-28',seconds=240,each,bus=true,dt=1/20}={}){
  let cars
  const solid=(x,z,r)=>Math.abs(x)<124.9&&z<57.9&&blocks.height(x,z,0,r)!==0||cars?.inside(x,z,r)
  const field=createField({solid});cars=createCars({dice:rng(911),limit:few?3:7,field})
  const said=[],stages=canopies.map(c=>createStage(c,{field,cars,few,say:line=>said.push(line)})),start=at(date,time),discs=[]
  const step=(dt,options)=>{
    field.gather(dt,null,cars.discs(discs));cars.update(dt)
    for(const s of stages)s.step(dt,options)
    field.walk(dt);field.settle(dt)
  }
  for(const s of stages)s.now=start-55
  for(let i=0;i<880;i++)step(.125,{warm:true})
  let n=0
  for(let t=0;t<seconds;t+=dt){
    // The shuttle holds for six seconds in every thirty-five.
    if(bus)for(const s of stages)s.bus.open=(t+s.c.id*9)%35<6
    step(dt,{});if(++n%4===0)each?.({field,cars,stages,t})
  }
  return {field,cars,stages,said}
}
test('families meet, take their time and drive away, and nobody is left behind',()=>{
  const seen=new Set(),kinds=new Set(),lasted=[],most=[0,0]
  let close=0,steps=0
  const {field,stages,said}=evening({seconds:300,each({field,stages}){
    steps++
    for(const [i,s] of stages.entries()){for(const o of s.parties)seen.add(o);most[i]=Math.max(most[i],s.used)}
    for(let i=0;i<field.folk.length;i++)for(let k=i+1;k<field.folk.length;k++){
      const p=field.folk[i],q=field.folk[k]
      if(p.inside||q.inside||p.riding||q.riding||p.party===q.party||p.close&&p.close===q.close)continue
      if(Math.hypot(p.x-q.x,p.z-q.z)<.2)close++
    }
  }})
  for(const o of seen)if(o.log.met&&o.log.leave){kinds.add(o.kind);lasted.push([o.kind,o.log.leave-o.log.met])}
  assert.ok(kinds.size>=4,[...kinds].join());assert.ok(lasted.length>=10,lasted.length+' reunions')
  for(const [kind,s] of lasted)assert.ok(s>=10&&s<=25,kind+' '+s.toFixed(1)+' s')
  assert.ok(Math.max(...most)<=64,most.join())
  const gone=[...seen].filter(o=>o.done&&o.log.gone);assert.ok(gone.length>=8,gone.length+' cars have left')
  for(const o of seen)assert.ok(o.time<420||!o.on,o.kind+' has been here for '+o.time.toFixed(0)+' s')
  assert.ok(field.stats.ghosts<=6,field.stats.ghosts+' times somebody was let through')
  // Brushing past each other at the bays now and then, but not more.
  assert.ok(close/steps<.5,(close/steps).toFixed(2)+' touching pairs in a moment')
  assert.ok(said.length>20)
  for(const s of stages)assert.ok(s.row.every(n=>n<=9))
})
test('somebody is always waiting at the rail while people come out',()=>{
  // All of them had met at the same time once, and the rail stayed bare for
  // minutes in the middle of a wave.
  for(const few of [false,true])for(const date of ['2026-12-28','2026-12-29']){
    const bare=[0,0];let n=0
    evening({few,date,time:'20:46',seconds:170,each({stages}){n++;for(const [i,s] of stages.entries())if(!s.parties.some(o=>o.place&&o.folk.some(p=>!p.inside&&p.z<21.6)))bare[i]++}})
    for(const b of bare)assert.ok(b/n<(few?.15:.01),date+(few?' Performance ':' High ')+(b/n*100).toFixed(0)+' % of the time')
  }
})
test('nobody stands in a wall, in the lane of the shuttle or at its boarding places',()=>{
  const bad=new Map(),prompts=[[0,49,5],[-54,49,5],[54,49,5]],stand=new Map(),road=new Map()
  for(const few of [false,true])evening({few,seconds:200,each({field,cars,stages}){
    const open=stages.map(s=>s.bus.open)
    for(const p of field.folk){
      if(p.inside||p.riding||p.role==='nap')continue
      if(Math.abs(p.x)<124&&p.z<57.9&&blocks.height(p.x,p.z,0,.1)!==0)bad.set(p.kind+' in a wall at '+p.x.toFixed(0)+'/'+p.z.toFixed(0),1)
      // The airport road is crossed on the stripes, and nobody stops on it.
      const striped=canopies.some(c=>Math.abs(p.x-c.u-roadWalk.x)<roadWalk.half+.35)
      if(p.z>61.7&&p.z<77&&!striped&&!p.party.guests?.includes(p))bad.set(p.kind+' on the airport road at '+p.x.toFixed(1),1)
      if(p.z>61.05&&p.z<77&&!striped&&!open.some(Boolean)&&!p.close)bad.set(p.kind+' at the closed bus '+p.z.toFixed(1),1)
      road.set(p,striped&&p.z>62.6&&p.z<76.6&&!(p.group?.v>.15)?(road.get(p)||0)+1:0);if(road.get(p)>4*25)bad.set(p.kind+' stands on the airport road',1)
      // Walking through the places where the player boards is fine.
      const still=!p.path&&!(p.group?.v>.1);let on=false
      for(const [x,z,r] of prompts)if(still&&Math.hypot(p.x-x,p.z-z)<r-2.5)on=true
      stand.set(p,on?(stand.get(p)||0)+1:0);if(stand.get(p)>5*25)bad.set(p.kind+' blocks the shuttle at '+p.x.toFixed(0),1)
    }
  }})
  assert.deepEqual([...bad.keys()],[])
})
test('four in the morning: a few people at work and some asleep',()=>{
  let most=0,parties=0
  const {stages}=evening({time:'3:50',seconds:60,each({field,stages}){most=Math.max(most,field.folk.length);parties=Math.max(parties,...stages.map(s=>s.parties.filter(o=>o.on).length))}})
  assert.equal(parties,0);assert.ok(most<=20,most+' people')
  assert.ok(stages[0].field.folk.filter(p=>p.rest==='doze').length>=2)
})
test('farewells belong to the evening flights and end at the door',()=>{
  const ord=ordOf('2026-12-28'),list=farewellsOf(ord),said=[]
  assert.ok(list.length>=20);for(const p of list){const m=p.at-ord*1440;assert.ok(m>14*60&&m<23*60+30,clockTime(m))}
  const f=createFarewells({blocks,say:l=>said.push(l),few:false}),done=new Map()
  f.now=ord*1440+18*60;f.guard(true)
  for(let t=0;t<420;t+=1/30){
    f.step(1/30)
    for(const o of f.parties)done.set(o,o.time)
    for(const p of f.folk)if(!p.inside){const h=blocks.height(p.x,p.z,deck,.12);assert.ok(h!=null&&Math.abs(h-deck)<.3,p.kind+' off the deck at '+p.x.toFixed(1)+'/'+p.z.toFixed(1))}
  }
  const over=[...done].filter(([o])=>!f.parties.includes(o));assert.ok(over.length>=4,over.length+' farewells');assert.ok(said.length>8)
  for(const [o,t] of over)assert.ok(t>60&&t<150,o.kind+' took '+t.toFixed(0)+' s')
  assert.equal(f.field.stats.ghosts,0)
})

// ---- The player ------------------------------------------------------------
const paint=new Proxy({},{get:(o,k)=>k==='measureText'?()=>({width:50}):o[k]??(()=>paint),set:(o,k,v)=>{o[k]=v;return true}})
const realNow=Date.now
test.before(()=>{globalThis.document={createElement:()=>({getContext:()=>paint,firstChild:{},hidden:true}),body:{appendChild(){}},querySelector:()=>null}})
test.after(()=>{delete globalThis.document;Date.now=realNow})
function world({quality='High',date='2026-12-28',hour=21,place=[-54,24]}={}){
  Date.now=()=>Date.parse(date+'T02:00:00Z')
  const sites=sitesFor({nearest:(x,z)=>({x,z})}),site=sites.find(s=>s.id==='airport')
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(58,1.6,.1,500),alerts=[],pages=[],w=site.world(place)
  const g={settings:{quality,weather:'Dynamic',subtitle:'বাংলা',camera:'Third person'},time:0,cash:900,health:60,pos:new T.Vector3(w.x,0,w.z),yaw:site.yaw,camYaw:site.yaw,heat:0,seat:null,speed:0,type:'foot',
    calendar:makeCalendar(),ledger:{living:{treats:0}},landmarks:{byId:new Map(sites.map(s=>[s.id,s])),height:()=>0},traffic:{parked:[]},
    living:{sheet:{open(p){pages.push(typeof p==='function'?p:()=>p)},close(){}}},alert:t=>alerts.push(t),banner(){}}
  g.calendar.skip(0,hour);g.clock=g.calendar.update(g,0)
  const a=createArrivals(g,scene,cam),local=()=>site.local(g.pos.x,g.pos.z),go=(u,v)=>{const p=site.world([u,v]);g.pos.x=p.x;g.pos.z=p.z}
  const run=(seconds,each,dt=1/30)=>{for(let i=0;i<seconds/dt;i++){
    g.time+=dt;g.clock=g.calendar.update(g,dt);cam.position.set(g.pos.x,1.7,g.pos.z);cam.rotation.set(0,g.camYaw,0);cam.updateMatrixWorld();a.update(dt)
    if(each?.()===true)return i*dt
  }}
  // On foot like the player: a step is refused where the scene says so, and
  // whoever finds somebody in the way steps aside.
  const walk=(points,speed=1.35,until=()=>false)=>{let side=1
    for(const [u,v] of points)for(let i=0;i<1500;i++){
      const [x,z]=local(),d=Math.hypot(u-x,v-z);if(d<.12||until())break
      const way=Math.atan2(v-z,u-x),k=Math.min(d,speed/30);g.yaw=g.camYaw=site.yaw+Math.atan2(-(u-x),-(v-z));g.speed=speed
      for(const turn of [0,.6*side,1.2*side,1.8*side,-.6*side,-1.2*side,-1.8*side]){
        const n=site.world([x+Math.cos(way+turn)*k,z+Math.sin(way+turn)*k])
        if(a.blocked(n.x,n.z))continue
        if(turn*side<0)side=-side
        g.pos.x=n.x;g.pos.z=n.z;break
      }
      run(1/30)
    }
  }
  return {g,a,run,walk,go,local,alerts,pages,scene,cam,site}
}
test('the scene wakes near the airport, follows the clock and goes away again',()=>{
  // A night on which nothing lands late.
  const quiet=[...Array(20).keys()].find(k=>[1,2].every(d=>!present(at('2026-12-28','3:54')+k*1440,d,{life:70}).filter(p=>p.at<at('2026-12-28','3:54')+k*1440).length))
  const date=new Date((ordOf('2026-12-27')+quiet)*864e5).toISOString().slice(0,10),{g,a,run,go,scene}=world({date,place:[-54,320]})
  run(1);assert.equal(a.awake,false);assert.equal(scene.children.length,0);assert.equal(a.rows().length,1)
  go(-54,60);run(6);assert.equal(a.awake,true);assert.equal(a.working,false)
  const on=()=>a.stages.reduce((n,s)=>n+s.parties.filter(o=>o.on).length,0)
  assert.ok(on()>=6,on()+' parties at nine')
  // Seven hours later, without having seen any of them.
  const settled=()=>{run(1);assert.ok(run(30,()=>!a.working)!==undefined)}
  g.calendar.skip(g.time,3.9);settled();assert.equal(on(),0);assert.ok(a.field.folk.length<22)
  g.calendar.skip(g.time,21);settled();assert.ok(on()>=6)
  go(-54,320);run(1);assert.equal(a.awake,false);assert.equal(scene.children.length,0);assert.equal(a.prompt(),null)
  a.reset()
})
test('at the rail: wait among the families, read the board, step back',()=>{
  const {a,run,go,pages}=world(),c=canopies[0];run(3)
  for(const s of c.squeeze){
    go(c.u+s.x,s.z+.2);run(.3);assert.equal(a.prompt()[1],'Wait at the rail')
    a.interact();assert.equal(a.holding,true);a.interact()
    const page=pages.at(-1)();assert.ok(page.rows.length>=4&&page.rows.length<=boardRows);for(const r of page.rows)assert.ok(r.label&&r.tag&&/·/.test(r.description))
    a.input('KeyS');assert.equal(a.holding,false)
  }
})
test('waiting for a flight lands the player in its wave',()=>{
  const {g,a,run,go,pages}=world({hour:16}),c=canopies[1];run(3)
  go(c.u+c.squeeze[1].x,c.squeeze[1].z+.2);run(.3);a.interact();a.interact()
  const page=pages.at(-1)(),later=page.rows.findIndex(r=>/Wait/.test(r.description))
  const before=g.clock.ordinal*1440+g.clock.minute;page.act('f'+later);run(25)
  const now=g.clock.ordinal*1440+g.clock.minute;assert.ok(now>before+20)
  const out=a.stages.flatMap(s=>s.parties.filter(o=>o.on&&o.flight.land+firstOut<=now+2));assert.ok(out.length>=2,out.length+' parties')
})
test('the desk answers, tea costs what it costs, and the shuttle keeps its places',()=>{
  const {g,a,run,go,pages,alerts}=world()
  run(3)
  for(const c of canopies){
    go(c.u+c.info.x,17.7);run(.3);assert.match(a.prompt()[1],/information/);a.interact()
    const page=pages.at(-1)();assert.equal(page.rows.length,7)
    for(const r of page.rows)assert.ok(r.label&&r.description)
    page.act('bus');assert.ok(g.waypoint);assert.match(alerts.at(-1),/marked/)
    const cash=g.cash;go(c.u+c.tea.x,17.7);run(.3);assert.match(a.prompt()[1],/৳20/);a.interact();assert.equal(g.cash,cash-20);assert.equal(a.holding,true)
    run(14);assert.equal(a.holding,false)
    // These places belong to the shuttle and to the desks of the terminal.
    for(const [x,z,r] of [[c.u,49,4.6],[c.u,19,2.6],[0,49,4.6],[0,-10.5,3.4]])for(let i=0;i<8;i++){
      go(x+r*Math.cos(i*Math.PI/4),z+r*Math.sin(i*Math.PI/4));run(1/30);const p=a.prompt();assert.ok(!p||/Push/.test(p[1]),p?.[1]+' at '+x+'/'+z)
    }
  }
  assert.ok(g.health>60)
})
test('a glass of tea at the kerb helps once, also when it is cut short',()=>{
  for(const how of ['KeyE','police','quality',null]){
    const {g,a,run,go}=world(),c=canopies[0];run(3);go(c.u+c.tea.x,17.7);run(.3);const {health,cash}=g;a.interact();assert.equal(g.cash,cash-20);run(1.5)
    if(how==='police')g.heat=1;else if(how==='quality')g.settings.quality='Performance';else if(how)a.input(how)
    run(20);g.heat=0;run(1);assert.equal(a.holding,false,how);assert.equal(g.health,health+15,how+'');assert.equal(g.ledger.living.treats,1,how+'')
  }
})
test('somebody asks for a hand, and the trolley ends at the right bay',()=>{
  for(const quality of ['High','Performance'])for(const c of canopies.slice(quality==='High'?0:1)){
    const {g,a,run,walk,go,alerts}=world({quality,place:[c.u+c.taxi.x-1.9*c.out,21.6]}),s=()=>a.stages[c.id-1]
    run(3);let o
    run(420,()=>{o=s().parties.find(o=>o.wants>0);return !!o})
    assert.ok(o,'nobody has asked at canopy '+c.id+', '+quality)
    go(o.guests[0].x+1.05,o.guests[0].z+.35);run(.2);assert.match(a.prompt()[1],/Push the trolley to bay \d+/)
    a.interact();assert.equal(a.visitor.mode,'push')
    const b=handAt(c,o.car.bay),x=c.u+b.x
    walk([[c.u+c.taxi.x,22.9],[x-1.5,23.05],[x-1.3,24.4],[x,b.z-.4]],1.35,()=>a.visitor.mode!=='push')
    assert.equal(a.visitor.helped,1,quality+' canopy '+c.id);assert.match(alerts.at(-1),/thank/)
    assert.equal(g.cash,900,'thanks, no money')
    // Also while the player stays where they are, with the taxi still to come.
    assert.ok(run(130,()=>o.log.gone!==undefined)!==undefined,'they drive away');assert.ok(o.log.boot,'the luggage goes into the boot')
  }
})
test('a driver holds up a name, the guest follows and pays at the door',()=>{
  const {g,a,run,walk,go,alerts,site}=world({hour:20.9}),c=canopies[0],b=bay(3),w=site.world([b.u,30.3])
  run(3);go(c.u+c.boards[1].x,c.boards[1].z);run(.3);assert.ok(!/name/.test(a.prompt()?.[1]||''),'only for drivers')
  const car={type:'sedan',owned:true,pos:{x:w.x,z:w.z},yaw:site.yaw-Math.PI/2,w:1.8,l:4.4,rig:{visible:true}}
  g.traffic.parked.push(car)
  // The marshal has a word with whoever leaves a car there, and only one.
  const {marshal}=a.stages[0].staff,had=marshal.no;assert.ok(!a.stages[0].yours(marshal),'he is not near enough')
  go(marshal.x+3,marshal.z-2.4);assert.ok(run(20,()=>marshal.no>had)!==undefined,'the marshal whistles');assert.equal(marshal.act,'whistle')
  go(c.u+c.boards[1].x,c.boards[1].z);run(.3);assert.equal(a.prompt()[1],'Hold up a name board');a.interact();assert.equal(a.holding,true)
  assert.ok(run(200,()=>!!a.visitor.guest?.met)!==undefined,'the guest finds the board');run(3);assert.equal(a.holding,false)
  walk([[c.u+5.6,21.4],[c.u+6.2,23],[c.u+6.2,25.6],[b.u-2.5,26],[b.u-1.5,28.6]],2.2);run(1.5)
  g.type='sedan';g.body=car;g.pos.x=car.pos.x;g.pos.z=car.pos.z;assert.ok(run(20,()=>!!a.fare)!==undefined,'the guest gets in')
  const cash=g.cash;g.pos.x=a.fare.x+5;g.pos.z=a.fare.z;g.speed=0;run(1)
  assert.ok(g.cash>cash);assert.equal(a.fare,null);assert.equal(a.awake,false);assert.match(alerts.at(-1),/thanks/)
})
test('the boot lid comes out of the street sedan along straight lines, and none of its skin is lost',()=>{
  const skin=createVehicle('sedan',0xffffff,false).children.find(o=>o.isMesh).geometry,[body,lid]=split(skin),tri=new T.Triangle(),mid=new T.Vector3(),box=new T.Box3()
  const each=(g,f)=>{for(let i=0;i<g.index.count;i+=3){tri.setFromAttributeAndIndices(g.attributes.position,...[0,1,2].map(k=>g.index.getX(i+k)));f(tri)}}
  const area=g=>{let sum=0;each(g,t=>sum+=t.getArea());return sum}
  assert.ok(area(lid)>1.2&&Math.abs(area(body)+area(lid)-area(skin))<1e-3)
  each(lid,t=>[t.a,t.b,t.c].forEach(p=>box.expandByPoint(p)))
  assert.ok(box.min.z>1.6&&box.max.z<2.25&&box.min.x>-.8&&box.max.x<.8)
  // Whoever looks into the open boot from above sees its floor.
  each(body,t=>{t.getMidpoint(mid);assert.ok(Math.abs(mid.x)>.72||mid.z<1.62||mid.z>2.22||mid.y<.7||mid.y>1.1,'skin over the open boot at '+mid.toArray().map(v=>v.toFixed(2)))})
})
test('nobody can walk through people or trolleys, and nobody is ever trapped',()=>{
  const {a,run,go,site,local}=world(),c=canopies[0];run(3)
  const p=a.field.folk.find(p=>!p.inside&&!p.riding&&p.z>18&&p.z<20&&Math.abs(p.x-c.u)<11);assert.ok(p)
  const blocked=(u,v)=>{const w=site.world([u,v]);return a.blocked(w.x,w.z)}
  go(p.x,p.z+1.2);run(1/30);assert.equal(blocked(p.x,p.z+.2),true)
  // Whoever is inside somebody can leave in every direction.
  go(p.x+.02,p.z+.02);a.update(0)
  for(let i=0;i<8;i++)assert.equal(blocked(p.x+.02+.3*Math.cos(i*Math.PI/4),p.z+.02+.3*Math.sin(i*Math.PI/4)),false)
  assert.ok(local())
})
test('nextWave names a flight whose passengers really come out then',()=>{
  for(let h=0;h<24;h++){
    const now=at('2026-12-28',h+':00'),wave=nextWave(now);assert.ok(wave.from>=now);assert.ok(wave.from-wave.flight.land<=lastOut)
    assert.equal(wave.on,now>=wave.flight.land+firstOut)
  }
})
