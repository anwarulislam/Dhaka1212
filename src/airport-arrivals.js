// Arrivals at Shahjalal airport while the player is there: flights land, the
// board changes, and people come out to whoever has waited for them. What
// happens is decided in arrivals-stage.js, in the frame of the terminal, and
// follows from the clock alone. Here is what the game sees of it: waking up
// when somebody comes near, drawing, sounds, and what the player can do.
import * as T from 'three'
import {compileSite} from './landmark-kit.js'
import {createField} from './arrivals-walk.js'
import {createCars} from './arrivals-cars.js'
import {createStage,pace} from './arrivals-stage.js'
import {createShow} from './arrivals-show.js'
import {allSigns,createBoards,createSigns,thirdSigns} from './arrivals-signs.js'
import {createStreetSound} from './living-sound.js'
import {createLineVoice} from './living-voice.js'
import {createVisitor} from './arrivals-visitor.js'
import {createFarewells} from './arrivals-upstairs.js'
import {createRank} from './arrivals-rank.js'
import {canopies,doors,third} from './arrivals-plan.js'
import {absolute,cities,clockTime,dayOf,nextWave,saidTime} from './arrivals-timetable.js'
import {mayWalk,onWalk,road,walks} from './gateway-traffic.js'
import {rng} from './human-geometry.js'

const {abs,hypot,max,min,cos}=Math
const step=.125
// Two terminals, 800 m apart, and only one of them is ever awake. At Terminal 3
// two flights a day come in, and there are only a rail and a guard.
const places=[
  {id:'airport',shift:0,up:0,canopies,signs:allSigns,options:{},wakes:145,sleeps:160},
  {id:'terminal-3',shift:third.shift,up:.08,canopies:[third],signs:thirdSigns,options:{terminal:3,after:1500,rows:2},wakes:92,sleeps:106}
]
const boardAt=c=>[-6.6,6.6].map(x=>({x:c.u+x,y:2.62,z:15.2,w:4.4,h:1.8}))

export function createArrivals(g,scene,cam){
  let root=null,show,field,cars,stages=[],signs,boards,sound,voice,visitor,farewells,rank,rolling,kettles,job=null
  let place=places[0],blocks=null,look=0,far=Infinity,now=0,busy=0,frame=0,tick=0,night=0,announced=null,note=0,heard=0
  const you={x:0,z:0,y:0,on:false},folk=[],carts=[],seen=new T.Frustum(),view=new T.Matrix4(),ball=new T.Sphere(new T.Vector3(),1.5),guests=[],others=[]
  // The frame of a terminal in which z 15 is its glass front.
  const frames=new Map()
  function frameOf(p){
    const s=g.landmarks?.byId?.get(p.id)
    if(!s)return null
    let f=frames.get(p)
    if(f?.site!==s){
      const o=s.world([0,p.shift])
      frames.set(p,f={site:s,x:o.x,z:o.z,yaw:s.yaw,world:([u,v])=>s.world([u,v+p.shift]),local(x,z){const q=s.local(x,z);q[1]-=p.shift;return q}})
    }
    return f
  }
  const site=()=>frameOf(place),main=()=>place===places[0]
  const world=p=>{const w=site().world([p.x,p.z]);return {x:w.x,z:w.z}}
  // The fog of a winter morning is drawn with changing weather only.
  const options=(p=place)=>({fog:(g.exposure||g.settings.weather)==='Dynamic',...p.options})
  // Somebody may appear here: out of the picture, or too far away to notice.
  function hidden(u,v,strict=0){
    const w=site().world([u,v]),d=hypot(w.x-g.pos.x,w.z-g.pos.z)
    if(d>[38,82,52][strict])return true
    if(strict===1&&d<9)return false
    ball.center.set(w.x,1,w.z);ball.radius=strict===1?3.2:1.6
    return !seen.intersectsSphere(ball)
  }
  const pictured=(u,v,y)=>{const w=site().world([u,v]);ball.center.set(w.x,1+y,w.z);ball.radius=2.4;return seen.intersectsSphere(ball)}
  // What there is to draw, see arrivals-show.js.
  const picture={folk,carts,you,stages:null,cars:null,rain:false,night:0,sees:pictured}
  const standing=(u,v,r)=>abs(u)<(main()?124.9:189)&&v<(main()?57.9:36)&&blocks.height(u,v,0,r)!==0||cars.inside(u,v,r)
  const say=(line,p,options)=>{
    if(!line||quiet)return
    const w=world(p),d=hypot(w.x-g.pos.x,w.z-g.pos.z)
    // What families say to each other comes before small talk.
    if(d>12||voice.busy&&!options?.now)return
    voice.say(line,{...w,reach:13},options)
  }

  function wake(){
    const s=site(),few=g.settings.quality==='Performance'
    // Walls and rails only, without pictures: a few milliseconds, once.
    const plain=place.blocks||=compileSite(s.site,false).blocks,{shift}=place
    blocks={height:(u,v,y,r)=>plain.height(u,v+shift,y,r)}
    root=new T.Group();root.name='Shahjalal arrivals'
    root.position.set(s.x,place.up,s.z);root.rotation.y=s.yaw;scene.add(root);root.updateMatrixWorld(true)
    field=createField({solid:standing})
    cars=createCars({dice:rng(911),limit:few?3:7,field,hidden:(x,z,strict)=>hidden(x,z,strict?1:0)})
    stages=place.canopies.map(c=>createStage(c,{field,cars,few,say,hidden,options:options(),shut:taken,walk:(c,far,middle)=>quiet||mayWalk(c.id-1,far,middle)}))
    for(const q of stages)q.ring=(kind,p)=>{if(quiet)return;const w=world(p);sound.ring(kind,w.x,w.z,{reach:26,level:.35})}
    show=createShow(g,root,cam)
    boards=createBoards(root,place.canopies.flatMap(boardAt))
    sound=createStreetSound(g,{channels:4});voice=createLineVoice(g,'audio/arrivals/')
    rolling=sound.place({kind:'trolley',x:0,z:0,reach:11,level:.34})
    kettles=place.canopies.map(c=>c.tea&&sound.place({kind:'kettle',...world({x:c.u+c.tea.x,z:16.5}),reach:7,level:.4}))
    farewells=main()?createFarewells({blocks,say,few,hidden:(x,z)=>hidden(x,z,2)}):null
    rank=main()?createRank(root,{field,say,few,hidden:(x,z)=>hidden(x,z,1)}):null
    visitor=createVisitor({g,site:s,blocks,stages,field,cars,show,voice,sound,say,world,you,options,drive,settle:()=>{look=0;busy=0},get now(){return now}})
    for(const q of stages)q.yours=p=>quiet?null:visitor.parked(p)
    folk.splice(0,2,field.folk);carts.splice(0,2,field.carts)
    if(farewells){folk.push(farewells.folk);carts.push(farewells.carts)}
    now=absolute(g.clock);job=null;tick=0;announced=null
  }
  function release(){
    if(!root)return
    visitor.release();voice.dispose();rolling.end();for(const k of kettles)k?.end();sound.dispose?.()
    show.dispose();signs?.dispose();boards.dispose();rank?.dispose();cars.clear();field.clear();farewells?.clear();for(const s of stages)s.clear()
    road.guests.length=0;doors.third=Infinity;root.removeFromParent()
    root=show=signs=boards=visitor=farewells=rank=null;stages=[];job=null
  }
  // Bays in which somebody has left a car.
  const taken=b=>others.some(o=>o.parked&&abs(o.x-b.u)<6.4&&o.z>27.6&&o.z<33.6)

  // Everything that has happened in the last hour, in fast motion. So it does
  // not matter whether the player has been here, comes back, or slept.
  function* past(){
    for(const s of stages)s.clear()
    cars.clear();field.clear();farewells?.clear();rank?.clear();show.clear();visitor.reset()
    const to=now
    for(const s of stages)s.now=to-55
    if(farewells)farewells.now=to-55
    const count=Math.round(55/pace/step),was=quiet;quiet=true
    try{
      for(let i=0;i<count;i++){
        field.gather(step,null,cars.discs(discs));cars.update(step,{others:none})
        for(const s of stages)s.step(step,{warm:true,hands:hands(s)})
        farewells?.step(step,true);field.walk(step);field.settle(step)
        if(i%4===3)yield
      }
    }finally{quiet=was}
    for(const s of stages)s.now=now
    if(farewells)farewells.now=now
    show.choose()
  }
  let quiet=false,current={},busyDay=false
  const discs=[],none=[]
  // Who works here depends on the hour and on how close anybody is.
  const hands=s=>{
    const near=quiet||hypot(you.x-s.c.u,you.z-21)<75,late=g.clock.hour>=2&&g.clock.hour<5
    return !near?0:s.few?late?3:4:late?4:6
  }

  function survey(){
    far=Infinity
    if(!g.clock)return far
    if(!root)for(const p of places){
      const s=frameOf(p)
      if(!s)continue
      const [u,v]=s.local(g.pos.x,g.pos.z)
      for(const c of p.canopies){const d=hypot(u-c.u,v-22);if(d<far){far=d;place=p}}
    }
    const s=site()
    if(!s)return far=Infinity
    const [u,v]=s.local(g.pos.x,g.pos.z)
    you.x=u;you.z=v;you.y=g.pos.y;you.on=g.type==='foot'&&!g.transit?.onPlatform
    return far=min(...place.canopies.map(c=>hypot(u-c.u,v-22)))
  }
  function traffic(){
    // Vehicles in the way of ours: parked ones, and the one the player drives.
    others.length=0;const s=site()
    const add=(o,parked)=>{const [x,z]=s.local(o.pos.x,o.pos.z);if(abs(x)<185&&z>20&&z<116)others.push({x,z,w:o.w||1.8,l:max(o.l||4.5,1),parked})}
    for(const o of g.traffic?.parked||[])add(o,true)
    if(!you.on&&g.body?.pos)add(g.body)
    for(const o of road.cars)add({pos:o.p,w:o.w,l:o.l})
    if(!main())return
    // And ours on the airport road, for the traffic there.
    let n=0
    for(const c of cars.list){
      if(c.s>64&&c.s<cars.way.length-64)continue
      const w=s.world([c.x,c.z]),o=guests[n]||(guests[n]={pos:{x:0,y:0,z:0},w:1.9,l:4.6,yaw:0});n++
      o.pos.x=w.x;o.pos.z=w.z;o.yaw=s.yaw+c.yaw
    }
    road.guests.length=0;for(let i=0;i<n;i++)road.guests.push(guests[i])
    // Whoever is on a crossing of the airport road holds it.
    for(const p of field.folk)if(p.z>61.8&&p.z<78)for(const [i,w] of walks.entries())if(abs(p.x-w.u)<w.half+.3)onWalk(i,p.z,-cos(p.yaw))
  }
  // The shuttle at the kerb, see gateway-traffic.js. At Terminal 3 the glass
  // door slides open for whoever comes out.
  function shuttle(){
    if(!main()){
      doors.third=Infinity
      for(const p of field.folk)if(!p.inside)doors.third=min(doors.third,max(abs(p.x-third.u)-3,abs(p.z-15)))
      return
    }
    for(const [i,s] of stages.entries()){
      const h=road.halts[i],[u,v]=site().local(h.x,h.z)
      // Nobody sets out for the door when it is about to close.
      s.bus.open=h.open&&h.since<7.3;s.bus.door[0]=u;s.bus.door[1]=v
    }
  }
  // The trolley nearest to the player is the one that is heard.
  function noises(){
    let best=null,d=12
    for(const t of field.carts){
      const v=t.group?.v||(t.party==='player'?you.v:0)
      if(!(v>.25))continue
      const l=hypot(t.x-you.x,t.z-you.z)
      if(l<d){d=l;best=t}
    }
    rolling.on=!!best
    if(best){const w=world(best);rolling.x=w.x;rolling.z=w.z}
    for(const [i,s] of stages.entries())if(kettles[i])kettles[i].on=!!s.staff.tea
  }
  // A chime, and a voice that nobody can place.
  function announce(){
    if((heard-=1)>0)return
    heard=40
    const wave=nextWave(now,current),f=wave?.flight
    if(!f)return
    const key=f.id+(now>=f.land?'/down':'')
    if(announced===null||key===announced){announced=key;return}
    announced=key
    if(now<f.land||now>f.land+6||!you.on||far>26)return
    const [en,bn]=cities[f.city],w=world({x:canopyNear().u,z:16})
    sound.ring('chime',w.x,w.z,{reach:40,level:.4})
    voice.say({id:'arr-landed',who:'ঘোষণা',name:'Announcement',bn:bn+' থেকে আসা ফ্লাইট '+saidTime(f.land)+' নেমেছে।',en:'The flight from '+en+' has landed at '+clockTime(f.land)+'.'},{...w,reach:32})
  }
  const canopyNear=()=>place.canopies[you.x<0?0:1]||place.canopies[0]
  // The days on which everybody comes home, and Eid itself.
  const rush=()=>!!g.clock.eid||dayOf(g.clock.ordinal).rush
  function notes(){
    if(!main()){const list=[['টার্মিনাল ৩ আংশিক চালু · দিনে দুটি আগমন','Terminal 3 is open in part · Two arrivals a day'],['অন্য সব ফ্লাইট টার্মিনাল ১ ও ২-এ','All other flights use Terminals 1 and 2']];return list[Math.floor(g.time/16)%2]}
    const c=g.clock,list=[['যাত্রীরা ১ ও ২ নম্বর ক্যানোপি দিয়ে বের হচ্ছেন','Passengers leave by canopies 1 and 2'],['যাত্রীপ্রতি সর্বোচ্চ ২ জন অপেক্ষা করতে পারবেন','Two visitors for each passenger, please'],['রেলস্টেশনের শাটল বাস বিনা ভাড়ায়','The shuttle to the railway station is free']]
    if(c.season==='Winter'&&options().fog&&c.hour<11)list.unshift(['ঘন কুয়াশায় ফ্লাইট দেরি হতে পারে','Flights may be late because of dense fog'])
    if(c.eid)list.unshift(['ঈদ মোবারক · ধৈর্য ধরে লাইনে দাঁড়ান','Eid Mubarak · Please be patient and queue'])
    else if(rush())list.unshift(['ঈদের বাড়তি ফ্লাইট · ধৈর্য ধরে লাইনে দাঁড়ান','Extra flights before Eid · Please be patient and queue'])
    return list[Math.floor(g.time/16)%list.length]
  }

  // A guest on the back seat, who pays at the door. This goes on when the
  // airport is far behind.
  let fare=null
  function drive(home){
    const to=g.landmarks.byId.get(home[0])?.target||g.landmarks.byId.get('uttara')?.target
    if(!to)return
    fare={x:to.x,z:to.z,home}
    g.waypoint=g.target={x:to.x,z:to.z,name:home[2]+' · guest',activity:true};g.pathTime=0
  }
  function arrive(){
    if(!fare||hypot(g.pos.x-fare.x,g.pos.z-fare.z)>26||abs(g.speed)>1.6)return
    const {home}=fare;fare=null
    g.cash+=home[3];g.saveWallet?.();g.alert('+৳'+home[3]+'  ·  '+home[2]+'  ·  Your guest thanks you',4)
    if(/ · guest$/.test(g.waypoint?.name||''))g.waypoint=g.target=null
  }
  function update(dt){
    if(fare)arrive()
    if((look-=dt)<=0){
      look=.4;survey()
      if(g.clock){current=options();busyDay=rush()}
      if(!root&&far<place.wakes)wake()
      else if(root&&far>place.sleeps)release()
      if(root&&far<100&&!signs&&show.ready)signs=createSigns(root,place.signs())
    }
    if(!root)return
    survey();frame++
    view.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);seen.setFromProjectionMatrix(view)
    night=g.clock.dark
    show.prepare(far<70)
    const clock=absolute(g.clock)
    const near=you.x<0?0:1
    // Most of the cars, and of the people, are where somebody sees them.
    for(const [i,s] of stages.entries()){
      const here=i===near
      s.options=current;s.eid=busyDay;s.night=night>.5;s.share=s.few?here?3:1:here?5:3;s.room=s.few?here?26:20:here?58:40
    }
    if(!tick||abs(clock-now)>3){now=clock;job=past();tick=1}
    now=clock
    if(job){
      const from=performance.now(),most=far<70?11:4
      while(!job.next().done)if(performance.now()-from>most)break
      if(job.next().done)job=null
      else return draw(0)
    }
    if((busy-=dt)<=0){busy=.12;traffic()}
    shuttle()
    const slice=min(.1,dt)
    const p=visitor.disc()
    field.gather(slice,p,cars.discs(discs));cars.update(slice,{others})
    for(const s of stages){s.now=now-slice*pace;s.step(slice,{hands:hands(s)})}
    if(farewells){farewells.guard(you.y>3||g.clock.hour>14&&far<60);farewells.now=now-slice*pace;farewells.step(slice)}
    rank?.update(slice,{you,hour:g.clock.hour})
    visitor.step(slice)
    field.walk(slice);field.settle(slice)
    noises();announce();sound.update(dt);voice.update(dt)
    if((note-=dt)<=0){note=.5;boards.update(now,notes(),current,Math.floor(g.time/8)%2===1)}
    draw(slice)
  }
  function draw(dt){
    if(!show.ready||job)return
    picture.stages=stages;picture.cars=cars.list;picture.rain=!!g.clock.rain;picture.night=night
    show.draw(dt,picture)
  }

  return {
    update,
    prompt:()=>root&&!job?visitor.prompt():null,
    interact:()=>visitor?.interact(),
    input:code=>root?visitor.input(code):false,
    camera(...a){if(root)visitor.camera(...a)},
    get holding(){return !!visitor?.holding},
    get help(){return visitor?.help},
    blocked(x,z){
      if(!root||far>90)return false
      const [u,v]=site().local(x,z)
      return visitor.blocked(u,v)
    },
    // Moving people do not push the camera about, walls do.
    sees(x,z){
      if(!root||far>70)return
      const [u,v]=site().local(x,z)
      if(abs(u)>120||v<-6||v>57)return
      const y=g.landmarks.height(x,z)
      return y===undefined?undefined:y!==null
    },
    rows(){
      if(!frameOf(places[0])||!g.clock)return []
      const t=absolute(g.clock),wave=nextWave(t,options(places[0]))
      if(!wave)return []
      const [en]=cities[wave.flight.city]
      return [{id:'arrivals',name:'Arrivals at Shahjalal',tag:wave.on?'Coming out':clockTime(wave.from),
        info:wave.flight.no+' from '+en+(wave.on?' has landed, and its passengers are coming out.':' comes out about '+clockTime(wave.from)+'.')+' Families wait behind the rail at canopies 1 and 2.'}]
    },
    act(id){
      if(id!=='arrivals')return false
      if(root&&far<60){visitor.board();return true}
      const c=canopies[main()&&you.x>0?1:0],w=frameOf(places[0]).world([c.u+2,24.6])
      g.waypoint=g.target={x:w.x,z:w.z,name:'Arrivals, canopy '+c.id,landmark:'airport',activity:true};g.pathTime=0
      g.living.sheet.close?.();g.alert('Arrivals at Shahjalal pinned on your map')
      return true
    },
    reset(){release();look=0;fare=null},
    // For tests and pictures.
    get stages(){return stages},get cars(){return cars},get field(){return field},get show(){return show},get visitor(){return visitor},get farewells(){return farewells},get rank(){return rank},get now(){return now},get working(){return !!job},get awake(){return !!root},get place(){return place.id},get fare(){return fare}
  }
}
