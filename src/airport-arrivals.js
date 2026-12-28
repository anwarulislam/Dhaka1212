// Arrivals at Shahjalal airport while the player is there: flights land, the
// board changes, and people come out to whoever has waited for them. What
// happens is decided in arrivals-stage.js, in the frame of the terminal, and
// follows from the clock alone. Here is what the game sees of it: waking up
// when somebody comes near, drawing, sounds, and what the player can do.
import * as T from 'three'
import {compileSite} from './landmark-kit.js'
import {createField} from './arrivals-walk.js'
import {createCars,deep} from './arrivals-cars.js'
import {createStage,pace} from './arrivals-stage.js'
import {createShow} from './arrivals-show.js'
import {allSigns,createBoards,createSigns,thirdSigns} from './arrivals-signs.js'
import {createStreetSound} from './living-sound.js'
import {createLineVoice} from './living-voice.js'
import {createVisitor} from './arrivals-visitor.js'
import {createFarewells} from './arrivals-upstairs.js'
import {createRank} from './arrivals-rank.js'
import {ahead,bayZ,canopies,cngs,doors,kerb,slipSign,third} from './arrivals-plan.js'
import {fleetAhead} from './arrivals-fleet.js'
import {forecourt} from './gateway-paths.js'
import {absolute,cities,clockTime,dayOf,nextWave} from './arrivals-timetable.js'
import {mayWalk,onWalk,road,walks} from './gateway-traffic.js'
import {rng} from './human-geometry.js'

const {PI,abs,hypot,max,min,sin,sqrt,cos}=Math
const step=.125
// Two terminals, 800 m apart, and only one of them is ever awake. At Terminal 3
// two flights a day come in, and there are only a rail and a guard.
const places=[
  {id:'airport',shift:0,up:0,canopies,signs:allSigns,options:{},wakes:145,sleeps:160},
  {id:'terminal-3',shift:third.shift,up:.08,canopies:[third],signs:thirdSigns,options:{terminal:3,after:1500,rows:2},wakes:92,sleeps:106}
]
const boardAt=c=>[-6.6,6.6].map(x=>({x:c.u+x,y:2.62,z:15.2,w:4.4,h:1.8}))
// The player's car on the forecourt: as fast as the sign at the slip road says,
// 18 km/h, and it stops this far in front of people and of other cars.
const calm=4.9,braking=3.2,gap=.75
// The two posts of that sign.
const signPosts=[-1.5,1.5].map(a=>[slipSign.x+a*cos(slipSign.yaw),slipSign.z-a*sin(slipSign.yaw)])

export function createArrivals(g,scene,cam){
  let root=null,show,field,cars,stages=[],signs,boards,sound,voice,visitor,farewells,rank,rolling,kettles,job=null
  let place=places[0],blocks=null,look=0,far=Infinity,now=0,busy=0,frame=0,tick=0,night=0,announced=null,note=0,heard=0
  const you={x:0,z:0,y:0,on:false},folk=[],carts=[],seen=new T.Frustum(),view=new T.Matrix4(),ball=new T.Sphere(new T.Vector3(),1.5),guests=[],others=[]
  // What the player drives or has left near the canopies, and `own` is the
  // vehicle in which they sit. The same objects are used again and again.
  const own={x:0,z:0,yaw:0,w:0,l:0,v:0,parked:false,hard:true},bodies=[],pool=[]
  let driving=false,pooled=0,told=false,lane=null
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
    if(d>[38,82,52,125][strict])return true
    if(strict===1&&d<9)return false
    ball.center.set(w.x,1,w.z);ball.radius=strict%2?3.2:1.6
    return !seen.intersectsSphere(ball)
  }
  const pictured=(u,v,y)=>{const w=site().world([u,v]);ball.center.set(w.x,1+y,w.z);ball.radius=2.4;return seen.intersectsSphere(ball)}
  // What there is to draw, see arrivals-show.js.
  const picture={folk,carts,you,stages:null,cars:null,rain:false,night:0,sees:pictured}
  const standing=(u,v,r)=>abs(u)<(main()?124.9:189)&&v<(main()?57.9:36)&&blocks.height(u,v,0,r)!==0||cars.inside(u,v,r)
  const say=(line,p,options)=>{
    if(!line||job)return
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
    cars=createCars({dice:rng(911),limit:few?3:7,field,hidden,shut:taken})
    stages=place.canopies.map(c=>createStage(c,{field,cars,few,say,hidden,options:options(),shut:taken,walk:(c,far,middle)=>!!job||mayWalk(c.id-1,far,middle)}))
    for(const q of stages)q.ring=(kind,p)=>{if(job)return;const w=world(p);sound.ring(kind,w.x,w.z,{reach:26,level:.35})}
    show=createShow(g,root,cam)
    boards=createBoards(root,place.canopies.flatMap(boardAt))
    sound=createStreetSound(g,{channels:4});voice=createLineVoice(g,'audio/arrivals/')
    rolling=sound.place({kind:'trolley',x:0,z:0,reach:11,level:.34})
    kettles=place.canopies.map(c=>c.tea&&sound.place({kind:'kettle',...world({x:c.u+c.tea.x,z:16.5}),reach:7,level:.4}))
    farewells=main()?createFarewells({blocks,say,few,hidden:(x,z)=>hidden(x,z,2)}):null
    rank=main()?createRank(root,{field,say,few,hidden:(x,z)=>hidden(x,z,1)}):null
    visitor=createVisitor({g,site:s,blocks,stages,field,cars,show,voice,sound,say,world,you,options,drive,hold:()=>{busy=0},get busy(){return !!fare},settle:()=>{look=0;busy=0},get now(){return now}})
    for(const q of stages)q.yours=p=>job?null:visitor.parked(p)
    if(main()){forecourt.guard=guard;lane||={way:cars.way,from:cars.way.near(-104,37.9).s,to:cars.way.near(103.2,37.7).s}}
    folk.splice(0,2,field.folk);carts.splice(0,2,field.carts)
    if(farewells){folk.push(farewells.folk);carts.push(farewells.carts)}
    now=absolute(g.clock);job=null;tick=0;announced=null
  }
  function release(){
    if(!root)return
    visitor.release();voice.dispose();rolling.end();for(const k of kettles)k?.end();sound.dispose?.()
    show.dispose();signs?.dispose();boards.dispose();rank?.dispose();cars.clear();field.clear();farewells?.clear();for(const s of stages)s.clear()
    road.guests.length=0;doors.third=Infinity;forecourt.guard=null;told=false;others.length=bodies.length=0;root.removeFromParent()
    root=show=signs=boards=visitor=farewells=rank=null;stages=[];job=null
  }
  // Bays in which the player's car stands, or into which it is just driving.
  // Room for the car itself, for its boot and for a trolley behind it. Whoever
  // stands about in a bay keeps it free as well.
  let loiter=0
  const taken=b=>{
    if(loiter>4&&abs(you.x-b.u-ahead)<3.4&&abs(you.z-bayZ)<1.6)return true
    for(const o of bodies){
      const s=abs(sin(o.yaw)),c=abs(cos(o.yaw)),x=(o.w*c+o.l*s)/2,z=(o.l*c+o.w*s)/2
      if(o.x+x>b.u-5.7&&o.x-x<b.u+4.4&&o.z+z>27.9&&o.z-z<32.7)return true
    }
    return false
  }

  // Everything that has happened in the last hour, in fast motion. So it does
  // not matter whether the player has been here, comes back, or slept.
  function* past(){
    for(const s of stages)s.clear()
    cars.clear();field.clear();farewells?.clear();rank?.clear();show.clear();visitor.reset()
    const to=now
    for(const s of stages)s.now=to-55
    if(farewells)farewells.now=to-55
    const count=Math.round(55/pace/step)
    // A car that stands there has been standing there all the time.
    traffic()
    for(let i=0;i<count;i++){
      field.gather(step,null,cars.discs(discs),bodies);cars.update(step,{others:bodies})
      for(const s of stages)s.step(step,{warm:true,hands:hands(s)})
      farewells?.step(step,true);field.walk(step);field.settle(step)
      if(i%4===3)yield
    }
    for(const s of stages)s.now=now
    if(farewells)farewells.now=now
    show.choose()
  }
  // While `job` runs nobody speaks, rings or looks out for the real traffic.
  let current={},busyDay=false
  const discs=[]
  // Who works here depends on the hour and on how close anybody is.
  const hands=s=>{
    const near=!!job||hypot(you.x-s.c.u,you.z-21)<75,late=g.clock.hour>=2&&g.clock.hour<5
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
    const sits=g.type!=='foot'&&!!g.body?.pos&&g.pos.y<1.5
    if(sits!==driving){driving=sits;busy=0}
    if(sits){own.x=u;own.z=v;own.yaw=g.yaw-s.yaw;own.w=g.body.w||1.8;own.l=max(g.body.l||4.5,1);own.v=g.speed||0}
    return far=min(...place.canopies.map(c=>hypot(u-c.u,v-22)))
  }
  function traffic(){
    // Vehicles in the way of ours: parked ones, and the one the player drives.
    others.length=bodies.length=pooled=0;const s=site()
    if(driving){others.push(own);bodies.push(own)}
    for(const o of g.traffic?.parked||[])if(o.rig?.visible!==false){const q=add(s,o.pos,o,o.yaw,0,true);if(q)bodies.push(q)}
    if(!main())return
    const walker=visitor?.guest?.p
    for(const o of road.cars){
      const q=add(s,o.p,o,o.p.yaw,o.speed,false)
      // The guest goes round a bus that stands at the kerb.
      if(q&&walker&&!walker.gone&&o.speed<.4&&abs(q.x-walker.x)<16&&abs(q.z-walker.z)<16)bodies.push(q)
    }
    // And ours on the airport road, for the traffic there.
    let n=0
    for(const c of cars.list){
      if(c.s>64&&c.s<cars.way.length-64)continue
      const w=s.world([c.x,c.z]),o=guests[n]||(guests[n]={pos:{x:0,y:0,z:0},w:1.9,l:4.6,yaw:0});n++
      o.pos.x=w.x;o.pos.z=w.z;o.yaw=s.yaw+c.yaw
    }
    road.guests.length=0;for(let i=0;i<n;i++)road.guests.push(guests[i])
    if(visitor?.held)road.guests.push(visitor.held)
    // Whoever is on a crossing of the airport road holds it.
    for(const p of field.folk)if(p.z>61.8&&p.z<78)for(const [i,w] of walks.entries())if(abs(p.x-w.u)<w.half+.3)onWalk(i,p.z,-cos(p.yaw))
  }
  function add(s,p,{w,l},yaw=0,v=0,parked){
    const [x,z]=s.local(p.x,p.z)
    if(!(abs(x)<185&&z>20&&z<116))return null
    const q=pool[pooled]||(pool[pooled]={});pooled++
    q.x=x;q.z=z;q.w=w||1.8;q.l=max(l||4.5,1);q.yaw=yaw-s.yaw;q.v=v;q.parked=q.hard=parked
    others.push(q);return q
  }

  // ---- The player's car on the forecourt -----------------------------------
  // May its middle move to u,v? See apron() in gateway-paths.js. Not into
  // anybody, not into one of our cars or a bay into which one is turning, and
  // no corner over the kerb or into a post. Whoever is too close already may
  // always move away, so nobody is ever stuck. `some` is for rounding only: a
  // step at full throttle against somebody is no longer than half a millimetre.
  const move={x:0,z:0,u:0,v:0,yaw:0,s:0,c:0},some=1e-7
  const inside=(x,z,r,a,b)=>min(own.w/2+r-abs((x-a)*move.c-(z-b)*move.s),own.l/2+r-abs((x-a)*move.s+(z-b)*move.c))
  function into(x,z,r){
    if(abs(x-move.u)>5||abs(z-move.v)>5)return false
    const d=inside(x,z,r,move.u,move.v)
    return d>0&&d>inside(x,z,r,move.x,move.z)+some
  }
  function against(x,z,yaw,w,l){
    if(abs(x-move.u)>8||abs(z-move.v)>8)return false
    const d=deep(move.u,move.v,move.yaw,own.w,own.l,x,z,yaw,w,l)
    return d>-.15&&d>deep(move.x,move.z,move.yaw,own.w,own.l,x,z,yaw,w,l)+some
  }
  function guard(u,v){
    if(!root||job||!driving)return true
    const s=site(),[x,z]=s.local(g.pos.x,g.pos.z),yaw=g.yaw-s.yaw,k=sin(yaw),c=cos(yaw),hw=own.w/2,hl=own.l/2
    move.x=x;move.z=z;move.u=u;move.v=v;move.yaw=yaw;move.s=k;move.c=c
    for(const p of field.folk)if(!p.inside&&!p.riding&&into(p.x,p.z,.3))return false
    for(const t of field.carts){const a=sin(t.yaw),b=cos(t.yaw);if(into(t.x-a*.3,t.z-b*.3,.36)||into(t.x+a*.3,t.z+b*.3,.36))return false}
    // A moving one needs the metres in front of it to stop.
    for(const q of cars.list)if(against(q.x-sin(q.yaw)*q.v*.3,q.z-cos(q.yaw)*q.v*.3,q.yaw,1.9,4.6+q.v*.6)||q.turning&&against(q.bay.u+ahead,bayZ,-PI/2,1.9,4.6))return false
    for(const q of cngs)if(against(q.x,q.z,q.yaw,1.5,2.62))return false
    for(const [a,b] of signPosts)if(into(a,b,.1))return false
    // The kerb, and the corners among posts, columns and beds.
    const front=abs(c)*hl+abs(k)*hw
    if(abs(u)<124.9&&v<46&&v-front<kerb+.08&&v<z)return false
    if(abs(u)<124&&v<57)for(let i=-1;i<2;i+=2)for(let j=-1;j<2;j+=2){
      const a=c*hw*i-k*hl*j,b=-k*hw*i-c*hl*j
      if(blocks.height(u+a,v+b,0,.08)===null&&blocks.height(x+a,z+b,0,.08)!==null)return false
    }
    return true
  }
  // Whoever drives here is a guest among families. The car keeps to walking
  // pace beside them, stops by itself for people, trolleys and cars, and gets
  // its own speed back on the way out.
  let most=0,heading=0
  const stop=room=>{most=min(most,sqrt(2*braking*max(0,room)))}
  function before(x,z,yaw,w,l){
    const s=sin(heading),c=cos(heading),dx=x-own.x,dz=z-own.z,lead=-dx*s-dz*c,e=abs(cos(yaw-heading)),f=abs(sin(yaw-heading))
    if(lead>0&&lead<16&&abs(dx*c-dz*s)<(own.w+w*e+l*f)/2+.18)stop(lead-(own.l+l*e+w*f)/2-gap)
  }
  function tame(){
    if(!driving||!main()||own.z>84||own.z<20||abs(own.x)>150)return
    let far=0
    if(abs(own.x)>104||own.z>46){
      const q=lane.way.near(own.x,own.z)
      if(q.d>4)return
      far=max(0,lane.from-q.s,q.s-lane.to)
    }
    const {x,z,w,l}=own,back=g.speed<0,yaw=back?own.yaw+PI:own.yaw,s=sin(yaw),c=cos(yaw),nose=l/2
    most=sqrt(calm*calm+2*2.4*far);heading=yaw
    if(!told&&far<30){told=true;g.alert('Arrivals forecourt  ·  18 km/h  ·  People first',3)}
    // Those in front of it, and those who are about to be.
    const near=field.strip(x-s*(nose-.2),z-c*(nose-.2),yaw,8,w/2+.22);if(near<8)stop(near-.2-gap)
    const beside=field.strip(x-s*(nose-.2),z-c*(nose-.2),yaw,8,w/2+1.1);if(beside<8)most=min(most,2.2+sqrt(2*braking*max(0,beside-gap)))
    for(const q of cars.list)before(q.x,q.z,q.yaw,1.9,4.6)
    for(const q of bodies)if(q!==own)before(q.x,q.z,q.yaw,q.w,q.l)
    // The kerb, and the beds opposite.
    if(far===0){
      const reach=abs(c)*nose+abs(s)*w/2
      if(c>.12)most=min(most,.5+sqrt(2*braking*max(0,(z-reach-kerb-.1)/c)))
      else if(c<-.12)most=min(most,.5+sqrt(2*braking*max(0,(45.6-z-reach)/-c)))
    }
    if(abs(g.speed)>most)g.speed=back?-most:most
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
  // A chime, and a voice that nobody can place. The city is recorded, the time
  // stands on the board.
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
    voice.say({id:'arr-landed-'+f.city,who:'ঘোষণা',name:'Announcement',bn:bn+' থেকে আসা ফ্লাইট নেমেছে।',en:'The flight from '+en+' has landed.'},{...w,reach:32})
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
  // airport is far behind. The guest sits in one car and stays in it when the
  // player gets out for a moment.
  let fare=null,ridden=-9
  function drive(home){
    const to=g.landmarks.byId.get(home[0])?.target||g.landmarks.byId.get('uttara-sector')?.target
    if(!to)return
    fare={x:to.x,z:to.z,home,car:g.body,out:0,gone:0};mark()
  }
  const mark=()=>{g.waypoint=g.target={x:fare.x,z:fare.z,name:fare.home[2]+' · guest',activity:true};g.pathTime=0}
  function end(text){
    fare=null;if(text)g.alert(text,4)
    if(/ · guest$/.test(g.waypoint?.name||''))g.waypoint=g.target=null
  }
  function ride(dt){
    const {car,home}=fare;ridden=g.time
    if(g.body===car){
      if(fare.out)fare.out=fare.gone=0
      // Another pin may be set on the way. When it is done, home is next.
      if(!g.waypoint&&!g.target)mark()
      if(hypot(g.pos.x-fare.x,g.pos.z-fare.z)>26||abs(g.speed)>1.6)return
      g.cash+=home[3];g.saveWallet?.()
      return end('+৳'+home[3]+'  ·  '+home[2]+'  ·  Your guest thanks you')
    }
    // Sold, towed away, or cleared from the street: it is in no list any more.
    fare.out+=dt;fare.gone=g.takeover?.busy||g.traffic?.parked.includes(car)?0:fare.gone+dt
    if(fare.gone>1)end('The car is gone  ·  Your guest has taken a taxi')
    else if(fare.out>240||hypot(g.pos.x-car.pos.x,g.pos.z-car.pos.z)>250)end('You left the car  ·  Your guest has taken a taxi')
  }
  function update(dt){
    if(fare)ride(dt)
    if((look-=dt)<=0){
      look=.4;survey()
      if(g.clock){current=options();busyDay=rush()}
      // The cars take the longest, so their shapes are made on the way here.
      if(!root&&far<place.wakes+160&&fleetAhead()&&far<place.wakes)wake()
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
    loiter=you.on&&you.v<.3?loiter+slice:0
    field.gather(slice,p,cars.discs(discs),bodies);tame();cars.update(slice,{others})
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
      const list=fare?[{id:'arrivals-guest',name:'Let your guest out',tag:'End',info:'They are on the way to '+fare.home[2]+' for ৳'+fare.home[3]+'. From here they take a taxi, and nobody pays you.'}]:[]
      if(!wave)return list
      const [en]=cities[wave.flight.city]
      return [...list,{id:'arrivals',name:'Arrivals at Shahjalal',tag:wave.on?'Coming out':clockTime(wave.from),
        info:wave.flight.no+' from '+en+(wave.on?' has landed, and its passengers are coming out.':' comes out about '+clockTime(wave.from)+'.')+' Families wait behind the rail at canopies 1 and 2.'}]
    },
    act(id){
      if(id==='arrivals-guest'&&fare){end('Your guest takes a taxi from here');return true}
      if(id!=='arrivals')return false
      if(root&&far<60){visitor.board();return true}
      const c=canopies[main()&&you.x>0?1:0],w=frameOf(places[0]).world([c.u+2,24.6])
      g.waypoint=g.target={x:w.x,z:w.z,name:'Arrivals, canopy '+c.id,landmark:'airport'};g.pathTime=0
      g.living.sheet.close?.();g.alert('Arrivals at Shahjalal pinned on your map')
      return true
    },
    // Somebody sits in the player's car, so nobody may be whisked away. Only
    // while the streets are awake: at the end of a journey by bus or train the
    // player has to arrive, whatever they have left behind.
    get aboard(){return !!fare&&g.time-ridden<1},
    reset(){release();look=0;fare=null},
    // For tests and pictures.
    get stages(){return stages},get cars(){return cars},get field(){return field},get show(){return show},get visitor(){return visitor},get farewells(){return farewells},get rank(){return rank},get now(){return now},get working(){return !!job},get awake(){return !!root},get place(){return place.id},get fare(){return fare}
  }
}
