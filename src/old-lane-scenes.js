// What only one of the old places has: two rickshaws that block each other in
// the goldsmiths' lane, a bench for tea beside them, and at Chawk the handcart,
// the rope to the upper floor and a pan of ghugni in the afternoon.
// Each scene gets the running place `w` from old-lane-life.js and returns
// optional hooks: set, update, blocked, prompt, interact, input, camera, help,
// lamps, bulbs (what they light after dark: u, y, v, strength), shifts and
// dispose. A shift is a group of people who come and go with the clock: `hour`
// says what is true now, and when that changes `set` is called as soon as
// nobody can see the places `where` they stand.
// Positions are those of the plan.
import * as T from 'three'
import {food} from './para-life.js'
import {Batch} from './streetlife-geometry.js'
import {createVehicle,prepareVehicle} from './vehicles.js'
import {cartHours,teaOpen} from './old-lane-hours.js'
import {adda,dark,ghugni,giving,please,quarrels,seats,street,tea as teaLines,waving} from './old-lane-lines.js'
import {bars,createCart,createJam,inFront,jamPaths,shafts} from './old-lane-ride.js'
import {boxes,cartLoad,cartPiece,cartShape,plainPaint,slingShape,wheelShape} from './old-lane-craft.js'

const {PI,abs,cos,floor,hypot,max,min,sin}=Math
const taka=n=>'৳'+n

// Something that moves by itself is an obstacle the walkers know about.
export function obstacle(flow,wide,long,more){
  const m=flow.add({x:0,z:0,yaw:0},{s:0,o:0,wide,long,solid:true,...more}),at={}
  m.wait=Infinity;m.aside=true
  return (x,z,yaw)=>{
    const q=flow.way.near(x,z);m.s=q.s;m.o=q.o;m.p.x=x;m.p.z=z
    // Turned across the lane it is short and wide.
    if(yaw!==undefined){const a=yaw-flow.way.at(q.s,0,at).yaw,c=abs(cos(a)),s=abs(sin(a));m.wide=wide*c+long*s;m.long=wide*s+long*c}
    m.aside=q.d>flow.way.half(q.s)+m.wide
  }
}
// Drivers go no faster than a stroll while people who cannot step aside at once
// are in front of them, and stop for a vehicle that stands there. In metres a
// second.
const careful=flow=>(body,dir)=>{
  for(const m of flow.list)if(m.parked&&inFront(body,dir,m.p.x,m.p.z,.7+m.long,m.wide))return 0
  for(const m of flow.list)if((m.role&&!(m.stop&&m.aside)||m.stranger)&&inFront(body,dir,m.p.x,m.p.z,.7,.05))return .42
  return Infinity
}

// ---- the rickshaws ---------------------------------------------------------
export function createJamScene(w){
  const {g,root,flow,crowd,few}=w,models=[],riders=[],names=['mokhles','jobbar'],clear=careful(flow)
  let round=0,asked=0,waved=0,time=0
  // One of them waits at either end most of the time. Nobody walks through it
  // to the counter behind.
  for(const [[u,v]] of [jamPaths.west,jamPaths.east])for(let i=flow.stops.length;i--;){
    const q=flow.stops[i];if(abs(q.u-u)<1.75&&abs(q.v-v)<1.65)flow.stops.splice(i,1)
  }
  const at=c=>[c.x,c.z],free=()=>!w.voice?.busy||!g.seat?.lane
  const jam=createJam({ground:w.ground,seed:5+(g.clock?.ordinal||0)%7,on:{
    bell:c=>w.ring('bell',at(c),{reach:26,level:.8,pitch:.93+.12*c.i,y:1}),
    // Whoever stays in the way hears it now and then, not every few seconds.
    please:()=>{if(asked<=0){asked=34;w.tell(please[0],w.you,12)}},
    wave:c=>{if(waved<=0&&free()){waved=70;w.tell(waving[names[c.i]],at(c),12,{now:true})}},
    argue:cars=>{
      if(!free())return
      for(const [i,line] of quarrels[round%quarrels.length].entries()){const n=names.indexOf(line.role);w.tell(line,n<0?[-.25,-.8]:at(cars[n]),24,{now:!i})}
    },
    give:c=>{if(free())w.tell(giving[names[c.i]][round%2],at(c),24)},
    end:()=>round++
  }})
  const ghosts=jam.cars.map(()=>obstacle(flow,.5,1.34,{wheels:.12}))
  function build(){
    // One in a frame, they take a while the first time.
    const i=models.length,c=jam.cars[i]
    if(!c||!prepareVehicle('rickshaw'))return
    const car=createVehicle('rickshaw',[0x9c1845,0x2a6f8f][i],true);car.name='Rickshaw '+names[i];root.add(car);models.push(car)
    place(c,car,0)
  }
  function place(c,car,dt){
    car.position.set(c.x,c.y,c.z);car.rotation.y=c.yaw
    car.userData.animate?.(c.v*(c.turn||1),time,c.v<.05)
    const p=riders[c.i]
    if(p){p.x=c.x+sin(c.yaw)*.72;p.z=c.z+cos(c.yaw)*.72;p.y=c.y+.53;p.yaw=c.yaw}
  }
  const rides=()=>g.clock.minute>=390&&g.clock.minute<=1350
  function set(){
    for(const p of riders.splice(0))crowd.remove(p)
    if(rides())for(const i of [0,1]){const p=crowd.add({kind:i?w.actors.woman[0]:w.actors.man[w.actors.man.length-1],seed:41+i,dye:[0x5f6f86,0xa83256][i],rest:'ride',gait:'ride',x:jam.cars[i].x,z:jam.cars[i].z});if(p)riders[i]=p}
  }
  return {jam,set,shifts:[{hour:rides,where:()=>jam.cars.map(at),set}],
    update(dt){
      time+=dt;asked-=dt;waved-=dt
      build()
      if(models.length<2)return
      const m=g.clock.minute
      jam.update(dt,w.near<14?w.you:null,m>405&&m<1335&&w.near<60,clear)
      for(const [i,c] of jam.cars.entries()){place(c,models[i],dt);ghosts[i](c.x,c.z,c.yaw)}
    },
    blocked(x,z,px,pz){if(models.length>1)for(const c of jam.cars)if(bars(c,x,z,px,pz))return true;return false},
    // Geometry and paint are shared by all rickshaws, the drivers' bones not.
    dispose(){for(const m of models){m.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose()});m.removeFromParent()}models.length=0}
  }
}

// ---- tea -------------------------------------------------------------------
const chai=food.find(f=>f[0]==='chai'),[,,,price,heal,sprint]=chai
export function createTea(w){
  const {g,site,crowd,actors,dice}=w,plan=w.plan.tea,regulars=[],speaker={}
  // Another day or hour begins with another talk.
  let keeper=null,cup=null,talk=((g.clock?.ordinal||0)*5+floor((g.clock?.minute||0)/30))%adda.length,pause=4,clink=3,shown=false,veiled=false
  const open=()=>teaOpen(g.clock),seated=()=>!!g.seat?.lane
  const y=w.ground(plan.rise[0],plan.rise[1]),kettle=w.hum('kettle',plan.stall,{reach:8,level:.5,on:false,y:1})
  const roles=Object.fromEntries(Object.entries(seats).map(([k,i])=>[i,k]))
  // How many of them have nothing better to do.
  const company=()=>{const m=g.clock.minute;return !open()?0:m<430?1:m<570?2:m<780?4:m<930?2:4}
  const looks={rahmat:[actors.elder,0xcfc8b4],babul:[1,0x4f6f8c],nitai:[w.few?0:actors.man[2],0xb9a27a],shawkat:[actors.keeper[0],0x8a6a55]}
  function set(){
    for(const p of [keeper,...regulars])if(p)crowd.remove(p)
    keeper=null;regulars.length=0
    for(const k of Object.keys(speaker))delete speaker[k]
    if(!open())return
    const [u,v,yaw]=plan.keeper
    keeper=crowd.add({kind:actors.work[0],seed:57,dye:0x8c7f68,x:u,y,z:v,yaw,rest:'brew',gait:'brew',hold:w.few?['mug','glass']:['mug','glass','gamcha']});speaker.hashem=keeper
    for(const [i,[a,b,face]] of plan.regulars.entries()){
      if(i>=company())break
      const [kind,dye]=looks[roles[i]],p=crowd.add({kind,seed:61+i*3,dye,x:a,y:y-.01,z:b,yaw:face,rest:i%2?'sit':'tea',gait:'sit'})
      if(p){regulars.push(p);speaker[roles[i]]=p}
    }
  }
  const spot=who=>{const p=speaker[who];return p?[p.x,p.z]:plan.stall}
  function overhear(dt){
    const near=w.off(...plan.rise),line=w.voice?.speaking
    for(const [k,p] of Object.entries(speaker))if(p&&k!=='hashem'){
      const mine=line&&line.role===k&&line.id.startsWith('lane-')
      if(mine)p.rest='chat';else if(p.rest==='chat')p.rest=dice()<.5?'tea':'sit'
    }
    if(near>8&&!seated()||w.voice?.busy||!open())return
    if((pause-=dt)>0)return
    const off=g.clock.blackout&&g.clock.dark>.5&&!shown
    let next=off?dark:null
    if(off)shown=true
    else for(let n=0;n<adda.length&&!next;n++){
      const q=adda[talk=(talk+1)%adda.length]
      if(!(g.clock.minute>q.before)&&q.lines.every(l=>speaker[l.role]))next=q
    }
    pause=seated()?7+5*dice():16+12*dice()
    if(next&&next.lines.every(l=>speaker[l.role]))for(const l of next.lines)w.tell(l,spot(l.role),13)
  }
  function sit(){
    const p=site.world(plan.seat),back=site.world(plan.rise),paid=g.cash>=price
    g.seat={bench:true,living:true,lane:true,x:p.x,y,z:p.z,yaw:site.yaw+plan.bench.yaw,height:plan.bench.h,start:g.time}
    g.pos.set(back.x,g.landmarks.height(back.x,back.z)??g.pos.y,back.z);g.yaw=g.seat.yaw;g.speed=0;g.clearKeys?.()
    // Look back at the bench from the lane, with everybody in the picture.
    g.camYaw=site.yaw+2.25
    if(paid){g.cash-=price;cup={t:0};g.saveWallet?.()}
    pause=5;w.voice?.stop?.()
    w.tell(paid?teaLines.welcome[floor(dice()*2)]:teaLines.poor[0],spot('hashem'),12,{now:true})
    g.alert?.(paid?'Milk tea  ·  '+taka(price):'Sit as long as you like')
  }
  // Paid once, and it does its work once: when the glass is empty, or in one go
  // when somebody gets up earlier.
  function drink(quick){
    if(!cup||cup.done)return
    cup.done=true;g.health=min(100,(g.health??100)+heal);g.energyUntil=max(g.energyUntil||0,g.time+sprint)
    const book=g.ledger?.living;if(book)book.treats=(book.treats||0)+1
    g.saveWallet?.()
    if(quick)g.alert?.('You finish your tea in one go  ·  +'+heal+' health')
  }
  function rise(){
    drink(true);g.seat=null;g.eatAt=null;cup=null;g.clearKeys?.()
    if(open())w.tell(teaLines.leave[floor(dice()*2)],spot('hashem'),12,{now:true})
  }
  const lens=new T.Vector3()
  return {speaker,regulars,set,shifts:[{hour:company,where:()=>[plan.stall,...plan.regulars],set}],
    lamps:[[plan.stall[0]+.42,plan.stall[1]+.2,1.5,PI/2]],
    get bulbs(){return open()?[[plan.stall[0]+.5,1.95,plan.stall[1]+.9,.36]]:[]},
    get seated(){return seated()},get keeper(){return keeper},
    update(dt){
      if(kettle)kettle.on=open()&&!!keeper
      if(keeper&&(clink-=dt)<0){clink=3.5+5*dice();w.ring(dice()<.5?'clink':'spoon',plan.stall,{reach:9,level:.55,pitch:.95+.2*dice(),y:1})}
      // Whoever stood in front of the lens is there again.
      if(veiled&&!seated()){veiled=false;for(const m of w.flow.list)m.p.visible=true}
      if(cup&&!seated()){drink(true);cup=null}
      if(cup&&(cup.t+=dt)>26)drink()
      overhear(dt)
    },
    prompt(){
      if(seated()||g.seat||!open()||!keeper||w.off(...plan.rise)>1.45)return
      return ['E',g.cash>=price?'Sit down for tea · '+taka(price):'Sit down on the bench']
    },
    interact:sit,
    input(code){
      if(!seated())return false
      if(['KeyE','KeyY','KeyW','KeyA','KeyS','KeyD','Space'].includes(code)){rise();return true}
      return false
    },
    camera(cam,tilt,actor){
      if(!seated()||!actor?.visible)return
      if(cup)actor.userData.tea?.(cup.t%16,0)
      if(g.photo?.active||g.settings.camera==='First person')return
      // The wall is right behind the bench, so the picture is always taken from
      // the way: turned towards the wall the camera swings back in front.
      const [u,v]=[-2.85,-4.15],a=g.camYaw-site.yaw,far=cam.aspect<1?3.6:2.75
      const cv=min(-2.5,max(-9,v+cos(a)*far))
      // An arm's length from every head on the bench, and round the stall.
      const cu=min(.85,max(-1.9+.4*min(1,max(0,-4.7-cv)),u+abs(sin(a))*far)),p=site.world([cu,cv]),q=site.world([u,v])
      cam.position.set(p.x,1.62+.8*max(0,tilt||0),p.z);cam.lookAt(lens.set(q.x,.98-1.2*(tilt||0),q.z));cam.updateMatrixWorld()
      for(const m of w.flow.list)if(m.role)m.p.visible=hypot(m.p.x-cu,m.p.z-cv)>.8
      veiled=true
    },
    get help(){return seated()?'C  View   ·   E  Stand up':undefined},
    dispose(){drink(true);cup=null;if(seated()){g.seat=null;g.eatAt=null}kettle?.end()}
  }
}

// ---- the handcart and the rope at Chawk ------------------------------------
export function createHaul(w){
  const {g,root,flow,crowd,actors,few}=w,{hoist}=w.plan,clear=careful(flow),[hu,hv]=hoist.at
  const store=w.shops.find(s=>s.h.id==='c2'),paint=plainPaint()
  const cart=createCart({ground:w.ground,you:w.you,on:{
    shout:c=>w.tell(street.cart[floor(w.dice()*2)],[c.puller.x,c.puller.z],14,{now:true})
  }}),{body}=cart
  const node=new T.Group(),bed=new T.Mesh(cartShape(),paint),loadGeo=cartLoad(),load=new T.Mesh(loadGeo,paint),wheels=[-1,1].map(s=>{const m=new T.Mesh(wheelShape(),paint);m.position.set(s*.56,.42,0);return m})
  const box=new T.Mesh(cartPiece(),paint);box.name='Box in their hands';box.visible=false
  node.name='Handcart';node.add(bed,load,box,...wheels);root.add(node)
  const total=loadGeo.index.count,sling=new T.Mesh(slingShape(),paint),rope=new Batch();rope.tube([0,0,0],[0,1,0],.011,0xc9b183,5)
  const line=rope.geometry(),fall=new T.Mesh(line,paint),lead=new T.Mesh(line,paint);sling.name='Bale on the rope';sling.rotation.y=PI/2;root.add(sling,fall,lead)
  for(const m of [bed,load,box,...wheels,sling])m.castShadow=!few
  const crew=[],team=[],ghosts=[obstacle(flow,.5,1.2,{wheels:.05}),obstacle(flow,.27,.3),obstacle(flow,.27,.3)],roll=w.hum('trolley',[body.x,body.z],{reach:16,level:.55,pitch:.8,on:false,y:.4})
  const hands=[hu-.05,1.55,hv-1.62],top=hoist.beam-.16
  // From the pulley down to the hands of the man in front.
  {const d=[hands[0]-hu,hands[1]-top,hands[2]-hv],l=hypot(...d);lead.position.set(hu,top,hv);lead.scale.y=l;lead.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(d[0]/l,d[1]/l,d[2]/l))}
  // A bale hangs .85 m below its hook. When the hook comes down empty, a seventh
  // of the next one lies there already.
  let phase='tie',t=0,y=1,inward=0,steps=-1,said=0,cool=0
  const deep=.85,low=w.ground(hu,hv)+deep+.01,empty=low-deep*6/7,high=hoist.to+.78
  // Two men at the cart. They stay until it stands at its end again.
  const manned=()=>open()||cart.phase!=='load'
  function man(){
    for(const p of crew.splice(0))crowd.remove(p)
    if(manned())for(const [i,gait] of ['pull','push'].entries()){const p=crowd.add({kind:actors.work[i],seed:81+i,dye:[0x8a7a5e,0x5a6a72][i],x:body.x,y:.1,z:body.z,rest:'idle',gait,hold:few?null:['gamcha']});if(p)crew.push(p)}
  }
  // And the ones at the rope, as long as the store above is open. When it closes
  // they still get the last bale up, and leave when nobody looks.
  function gang(){
    for(const p of team.splice(0))crowd.remove(p)
    if(!store?.to){phase='tie';t=9}
    else{
      for(const [i,[u,v,yaw]] of [[hu-.05,hv-1.92,PI],[hu+.05,hv-2.55,PI],[hu-.55,hv+.85,PI*.22]].entries()){
        if(few&&i===1)continue
        const p=crowd.add({kind:actors.work[(i+1)%2],seed:91+i,dye:[0x73706a,0x9a8f7c,0x6d5a4c][i],x:u,y:w.ground(u,v),z:v,yaw,rest:'listen',gait:'listen',hold:few||i===1?null:['gamcha']})
        if(p){p.job=i<2?'haul':'tie';team.push(p)}
      }
    }
  }
  // Box `i` on its way between its place and the hands of the man who is nearer
  // to it. It takes a second, `part` of its turn is over. The one behind has to
  // lift it over the rail.
  function lift(i,part){
    const k=1-(1-part)*body.pace/11
    box.visible=body.lifts&&i<11&&k>0&&crew.length>1
    if(!box.visible)return
    const [x,y,z]=boxes[i],e=k*k*(3-2*k),h=1-e,size=min(1,.3+k*4),back=z>-.1
    const man=back?body.pusher:body.puller,a=(man.x-body.x)*.78,b=(man.z-body.z)*.78,s=sin(body.yaw),c=cos(body.yaw)
    box.geometry.setDrawRange(i<8?i*108:864+(i-8)*36,i<8?108:36);box.scale.setScalar(size)
    box.position.set(x+h*(a*c-b*s-x)-size*x,y+h*((back?1.32:1.12)-y)+.42*sin(PI*e)-size*y,z+h*(a*s+b*c-z)-size*z)
  }
  const open=()=>{const m=g.clock.minute;return m>480&&m<1200&&!w.today.eid&&!(w.today.friday&&!w.today.eidSoon)}
  function raise(dt){
    const busy=!!store?.to&&store.k>.9&&team.length>0
    t+=dt;cool-=dt
    if(phase==='tie'){
      // They pile up the next one under the hook.
      y=min(low,empty+t*.3);inward=0
      if(busy&&t>7&&!(cart.phase!=='drop'&&hypot(body.x-hu,body.z-hv)<2.4)){
        phase='up';t=0
        if(cool<=0&&w.off(hu,hv)<14&&!w.voice?.busy){cool=70;w.tell(street.hoist[said++%2],[hu,hv],18)}
      }
    }else if(phase==='up'){
      // Hand over hand: it goes up in small jerks.
      y=min(high,y+dt*.46*(1+.75*sin(t*6.6)))
      if(y>=high){phase='in';t=0}
    }else if(phase==='in'){inward=min(1,t/2.4);if(t>3.2){phase='down';t=0;inward=0;w.ring('thud',[hu,hv],{reach:16,level:.5,y:7})}}
    else if(phase==='down'){y=max(empty,y-dt*1.1);if(y<=empty&&store?.to){phase='tie';t=0}}
    // The rope runs from the bale to the wheel, also while hands pull the bale
    // in through the opening.
    const aside=(phase==='up'?.05*sin(t*1.7):0)-1.65*inward,rest=max(.1,top-y)
    sling.position.set(hu+aside,y,hv);sling.scale.y=phase==='tie'?1-(low-y)/deep:1;sling.visible=phase!=='down'&&team.length>0
    fall.position.set(hu+aside,y,hv);fall.scale.y=hypot(aside,rest);fall.rotation.z=Math.atan2(aside,rest)
    for(const p of team)p.rest=p.job==='haul'?phase==='up'||phase==='down'&&y>empty?'haul':'listen':phase==='tie'&&busy?'fold':'listen'
  }
  return {cart,body,fall,sling,wheel:[hu,top,hv],get phase(){return phase},get height(){return y},
    set(){man();gang()},shifts:[{hour:manned,where:()=>[[body.x,body.z]],set:man},{hour:()=>!!store?.to,where:()=>[[hu,hv-1]],set:gang}],
    update(dt){
      // Without the two of them it does not move.
      cart.update(dt,w.near<14?w.you:null,open()&&crew.length>1,clear)
      node.position.set(body.x,body.y,body.z);node.rotation.y=body.yaw;for(const m of wheels)m.rotation.x=-body.roll
      const n=floor(body.load*11.01);lift(n,body.load*11.01-n)
      if(n!==steps){
        if(steps>=0&&n<steps&&w.near<12)w.ring('thud',[body.x,body.z],{reach:14,level:.4,pitch:1.2,y:.4})
        steps=n;loadGeo.setDrawRange(0,n>=11?total:n<=8?n*108:864+(n-8)*36);load.visible=n>0
      }
      for(const [i,p] of crew.entries()){
        const q=body[i?'pusher':'puller'];p.x=q.x;p.z=q.z;p.yaw=q.yaw;p.y=body.y;p.rest=body.lifts?'lift':'idle'
      }
      ghosts[0](body.x,body.z,body.yaw);ghosts[1](body.puller.x,body.puller.z);ghosts[2](body.pusher.x,body.pusher.z)
      if(roll){roll.on=body.v>.15;const p=w.world(body.x,body.z);roll.x=p.x;roll.z=p.z}
      raise(dt)
    },
    blocked:(x,z,px,pz)=>bars(body,x,z,px,pz)||crew.length>1&&(shafts(body,body.puller,x,z,px,pz)||shafts(body,body.pusher,x,z,px,pz)),
    dispose(){roll?.end();line.dispose()}
  }
}

// ---- ghugni ----------------------------------------------------------------
// White peas from a wide pan, on the north side from three o'clock. In
// Ramadan the iftar rows on the other side of Chawk take over.
const bowl={price:30,heal:25,sprint:60},stand=[-8.55,-23.75]
export function createGhugni(w){
  const {g,root,crowd,actors,dice}=w,b=new Batch(),wood=0x7a4d29
  b.box(0,.72,0,1.5,.07,.8,wood);b.box(0,.45,0,1.4,.5,.68,0x2f6a78);for(const s of [-1,1]){b.box(s*.45,.45,-.345,.36,.34,.012,0xf0c24b);b.box(s*.45,.45,-.352,.24,.22,.012,0xc8452f);for(const z of [-.3,.3])b.box(s*.66,.12,z,.06,.24,.06,0x33383a)}
  b.loft(-.22,.77,0,[[0,.3,.3],[.05,.4,.33],[.1,.41,.34],[.085,.36,.3]],0x4a4f50,18);b.oval(-.22,.85,0,.35,.07,.29,0xd9b45a,16)
  for(let i=0;i<18;i++){const a=i*2.4,r=.07*Math.sqrt(i);b.oval(-.22+r*cos(a),.905-.03*r/.3,r*.8*sin(a),.022,.012,.022,[0xb8322e,0x3f7a3a,0xf3ead0][i%3],5)}
  for(let i=0;i<5;i++)b.loft(.38,.77+i*.035,-.18,[[0,.07,.07],[.05,.1,.1],[.045,.09,.09]],0xe8ede9,10)
  for(let i=0;i<6;i++)b.oval(.3+(i%3)*.11,.8,.12+floor(i/3)*.12,.045,.045,.045,i%2?0x8fb23a:0xa7c654,7)
  b.tube([.62,.75,.25],[.62,.95,.25],.03,0xc8452f,8);b.tube([.62,.75,.1],[.62,.93,.1],.03,0x3f7a3a,8)
  for(const s of [-1,1])b.tube([s*.7,.75,.34],[s*.7,2.05,.34],.018,0x33383a,6)
  b.quad([-.95,1.98,-.62],[.95,1.98,-.62],[.95,2.14,.5],[-.95,2.14,.5],0xc8452f);b.quad([-.95,2.139,.5],[.95,2.139,.5],[.95,1.979,-.62],[-.95,1.979,-.62],0xa23a28)
  const shape=b.geometry(),mesh=new T.Mesh(shape,plainPaint()),[u,v]=stand,y=w.ground(u,v)
  mesh.name='Ghugni cart';mesh.position.set(u,y,v);mesh.visible=false;mesh.castShadow=!w.few;root.add(mesh)
  const pan=w.hum('frying',stand,{reach:9,level:.4,pitch:.8,on:false,y:1})
  let man=null,wait=0,call=6
  const open=()=>{const m=g.clock.minute;return m>=cartHours[0]&&m<cartHours[1]&&!g.clock.ramadan&&!w.today.eid}
  const q=w.flow.way.near(u,v-1.05)
  const place={s:q.s,o:q.o,home:q.o,from:[1,-1],u,v:v-1.05,yaw:PI,rest:'browse',time:[9,20],odds:.3,get shut(){return !man},who:m=>m.role==='passer'||m.role==='shopper',met(){if(man)man.rest='brew'}}
  w.only(place);w.flow.stops.push(place)
  function set(){
    if(man){crowd.remove(man);man=null}
    mesh.visible=open()
    if(open())man=crowd.add({kind:actors.work[1],seed:77,dye:0xb9622a,x:u-.1,y,z:v+.72,yaw:0,rest:'brew',gait:'brew',hold:w.few?null:['gamcha']})
  }
  return {set,shifts:[{hour:open,where:()=>[stand],set}],stand,lamps:[[u+.6,v+.3,1.72,PI]],get bulbs(){return mesh.visible?[[u,1.9,v+.1,.36]]:[]},get open(){return mesh.visible},
    update(dt){
      if(pan)pan.on=!!man
      if(!man)return
      wait-=dt
      if((call-=dt)<0){call=26+22*dice();if(w.off(u,v)<13&&!w.voice?.busy)w.tell(ghugni.call[floor(dice()*2)],stand,16);man.rest=dice()<.5?'brew':'sell'}
    },
    blocked:(x,z)=>mesh.visible&&abs(x-u)<1&&abs(z-v)<.66||!!man&&hypot(x-man.x,z-man.z)<.45,
    prompt(){
      if(!man||wait>0||hypot(w.you[0]-u,w.you[1]-(v-1.05))>1.35)return
      return ['E','Ghugni · '+taka(bowl.price)]
    },
    interact(){
      if(g.cash<bowl.price){w.tell(ghugni.poor[0],stand,12,{now:true});wait=3;return}
      g.cash-=bowl.price;g.eatAt=g.time;wait=8
      g.health=min(100,(g.health??100)+bowl.heal);g.energyUntil=max(g.energyUntil||0,g.time+bowl.sprint)
      const book=g.ledger?.living;if(book)book.treats=(book.treats||0)+1
      g.saveWallet?.();man.rest='sell';w.ring('clink',stand,{reach:9,y:1})
      w.tell(ghugni.serve[0],stand,12,{now:true});g.alert?.('Ghugni with lime  ·  '+taka(bowl.price))
    },
    dispose(){pan?.end();shape.dispose()}
  }
}
