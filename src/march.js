// The student march: thirty-six people walk from the gate of TSC
// past Charukala to Shahbag, on days 1 and 5 of the eight-day campus cycle.
// The march, its people and its stops are fiction. This file is the part the
// player meets: a card in the activity menu, a place in the row for whoever
// wants to walk along, and a car that stops before it touches anybody.
//
//   march-route.js    the way on the street map
//   march-clock.js    when it runs, and how far it has come
//   march-crowd.js    everybody's place, from the clock alone
//   march-walkers.js  the same people stepping round cars and the player
//   march-road.js     the strip they hold, the queue, the bus, the ambulance
//   march-figures.js  their bodies, and what is in their hands
//   march-demands.js  what they ask for, and which words fall when
//   march-show.js     banner, chants, speech and handbills on that clock
import {createRoute,strip} from './march-route.js'
import {createMarchRoad} from './march-road.js'
import {createFigures} from './march-figures.js'
import {createMarchShow} from './march-show.js'
import {marchOn,nextMarch,opens,stops,times} from './march-clock.js'
import {guest,stepsOut} from './march-crowd.js'
import {stampOf} from './programme-clock.js'

const {min,max,abs,hypot,sin,cos,atan2,exp,round,sqrt}=Math
const turn=(a,b)=>{const d=b-a;return atan2(sin(d),cos(d))}
const why={hartal:'No march today, there is a hartal',boishakh:'No march on Pohela Boishakh',eid:'No march at Eid',
  holiday:'No march on a national day',fair:'No march today, the book fair opens',exams:'No march today, there are examinations',stopped:'The march ended early today'}
const steps=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space']

export function createMarch(g,scene,cam){
  const route=g.city?.nodes&&createRoute(g.city)
  if(!route)return {}
  const road=createMarchRoad(g,route),figures=createFigures(g,scene,cam,road),{state,walkers}=road,{visitor}=walkers
  const spot={},look={},show=createMarchShow(g,road,figures)
  // `mate` exists while the player walks along.
  let mate=null,worn=null,close=Infinity,wait=0,warned=-60
  road.show=dt=>{if(road.near&&g.clock)show.plan();figures.update(dt);show.update(dt)}
  const book=()=>g.ledger?.living?.march
  const going=()=>state.phase==='walking'||state.phase==='address'||state.phase==='gathering'&&state.t>stepsOut
  const able=()=>road.near&&g.type==='foot'&&!g.seat&&!g.knockedOut&&!g.traffic?.patrol?.detained&&!g.takeover?.busy&&!g.shops?.inside
  const left=()=>round(max(0,stops.end-state.distance)/10)*10

  // ---- Walking along -----------------------------------------------------
  // The game moves the player's feet for steps of its own only. The metres
  // walked in the row are handed to the same figure here.
  function feet(){
    const actor=mate&&g.playerActors?.[g.persona]||null
    if((worn?.actor||null)===actor)return
    if(worn)worn.actor.userData.travel=worn.travel
    worn=null
    if(!actor)return
    const travel=actor.userData.travel
    worn={actor,travel}
    actor.userData.travel=(d,dt,time,seed)=>{
      const own=mate?mate.moved:0
      if(mate)mate.moved=0
      return travel(d+own,dt,time,seed)
    }
  }
  function join(){
    mate={moved:0,walked:0,swing:true}
    road.joined=true;road.settled=false
    const b=book()
    if(b&&b.day!==g.clock.ordinal){b.day=g.clock.ordinal;b.joined++}
    g.alert?.(state.phase==='gathering'?'You wait with the others':'You walk along  ·  '+left()+' m to Shahbag')
  }
  function part(text){
    if(!mate)return
    const m=round(mate.walked),b=book()
    mate=null;road.joined=road.settled=false;feet()
    g.speed=0
    if(b&&m){b.walked+=m;g.saveWallet?.()}
    if(text)g.alert?.(text(m))
  }
  const arrived=m=>'Shahbag  ·  You walked '+m+' m with the march'
  // To the empty place in the row and then in it, at everybody else's pace.
  function walk(dt){
    if(!able()||!visitor.visible){part();return}
    if(state.t>times.ends+guest.delay+.8||state.phase==='dispersing'||state.phase==='none'){part(state.stopped<Infinity?()=>'The march has broken up':arrived);return}
    const p=g.pos,x0=p.x,z0=p.z,to=visitor.position,d=hypot(to.x-p.x,to.z-p.z)
    // Moved by something else, such as fast travel.
    if(d>60||mate.x!==undefined&&hypot(p.x-mate.x,p.z-mate.z)>3){part();return}
    if(d<.3)road.settled=true
    let yaw=visitor.yaw
    if(road.settled){
      const k=1-exp(-dt*9)
      p.x+=(to.x-p.x)*k;p.z+=(to.z-p.z)*k
    }else{
      // Along the kerb first and into the row from the side, never through it.
      route.locate(p.x,p.z,max(0,visitor.u-60),visitor.u+60,spot)
      const du=visitor.u-spot.u,beside=abs(du)<1.3
      route.at(beside?visitor.u:spot.u+max(-2,min(2,du)),beside?visitor.side:max(6.45,min(8,spot.side)),look)
      const ax=look.x-p.x,az=look.z-p.z,l=hypot(ax,az)||1
      // Too far ahead: stroll on until the row has come up.
      const v=du<-1.3&&visitor.speed>.5?.45:min(2.9,visitor.speed*(du>0?1:.4)+min(1.3,l*1.6+abs(du)))
      if(du<-1.3&&visitor.speed>.5){p.x+=look.dx*v*dt;p.z+=look.dz*v*dt}
      else{const s=min(l,v*dt)/l;p.x+=ax*s;p.z+=az*s}
      yaw=hypot(p.x-x0,p.z-z0)>.004?atan2(x0-p.x,z0-p.z):g.yaw
    }
    const moved=hypot(p.x-x0,p.z-z0),v=dt>0?moved/dt:0
    p.y+=(road.ground(p.x,p.z)-p.y)*(1-exp(-dt*12))
    mate.moved+=moved;mate.x=p.x;mate.z=p.z
    if(road.settled)mate.walked+=moved
    g.yaw+=turn(g.yaw,yaw)*(1-exp(-dt*7))
    // Whoever joins was looking at the people. The picture comes round once to
    // where they are going, unless the player drags it somewhere else. After
    // that it turns with the road, on top of where the player looks.
    const ahead=route.at(visitor.u,strip.mid,look).yaw
    if(mate.swing&&mate.cam!==undefined&&abs(turn(mate.cam,g.camYaw))>.002)mate.swing=false
    if(mate.swing){
      const off=turn(g.camYaw,ahead)
      g.camYaw+=max(-dt*1.5,min(dt*1.5,off*(1-exp(-dt*2.6))))
      mate.swing=abs(off)>.02;mate.cam=g.camYaw
    }else if(mate.yaw!==undefined&&road.settled)g.camYaw+=turn(mate.yaw,ahead)
    mate.yaw=ahead
    // Dragging the picture must not spin the player round while they stand.
    g.speed=max(.16,min(3,v))
    feet()
  }

  // ---- The player's own vehicle ------------------------------------------
  // It never touches anybody: the closer the people in front of the bumper,
  // the slower it goes. It can always steer away, turn or back out.
  function guard(){
    const b=g.body
    if(!b||g.type==='foot'||g.transit?.riding||abs(g.speed)<.05||abs(g.pos.y)>1.5)return
    const way=g.speed<0?-1:1,s=-sin(g.yaw)*way,c=-cos(g.yaw)*way,half=(b.l||4)*.5,side=(b.w||1.8)*.5+.42
    let gap=Infinity
    for(const p of walkers.list)if(p.visible){
      const x=p.position.x-g.pos.x,z=p.position.z-g.pos.z,a=x*s+z*c
      if(a<0||a>half+26||abs(x*c-z*s)>side)continue
      gap=min(gap,a-half-.45)
    }
    if(gap===Infinity)return
    const most=gap<=.12?0:sqrt(2*5.5*(gap-.12))
    if(abs(g.speed)<=most)return
    g.speed=way*most
    if(g.time-warned>25&&gap<9&&!g.alap?.riding){warned=g.time;g.alert?.('A student march  ·  Pass slowly on the right')}
  }

  // ---- Going there -------------------------------------------------------
  // A free bit of pavement beside the way, near u metres.
  function pavement(u,side=8.1){
    for(let k=0;k<24;k++){
      const at=u+(k%2?-1:1)*Math.ceil(k/2)*.8
      if(at<9||at>route.length-3)continue
      route.at(at,side,spot)
      const {x,z}=spot
      if(g.city.surface(x,z,0)||!g.city.surface(x,z,2.44)&&!g.city.footpaths?.canStand(x,z)||g.landmarks?.height?.(x,z)===null)continue
      let free=true
      for(const e of g.city.nearby(x,z,12))for(const o of g.city.streetProps?.(e)||[])if(hypot(o.x-x,o.z-z)<(o.radius||.5)+.7)free=false
      if(free)return {x,z,u:at}
    }
    route.at(max(9,min(route.length-3,u)),side,spot)
    return {x:spot.x,z:spot.z,u}
  }
  function travel(){
    const start=state.start??opens(g.clock)
    // Whoever has company or a route to finish is told so before the clock moves.
    if(g.arrivals?.aboard||g.friend?.riding||g.alap?.busy){g.fastTravel({x:g.pos.x,z:g.pos.z,yaw:g.yaw});return true}
    // Earlier in the day: the clock moves to three, when they begin to gather.
    if(g.clock.minute<start-3){g.calendar.skip(g.time,(start+1)/60);g.clock=g.calendar.update(g,0)}
    marchOn(g.clock,g.ledger?.living,state)
    if(g.type!=='foot')g.toFoot?.()
    const gathering=state.phase==='gathering'||state.phase==='none',u=gathering?17.4:min(state.distance+15,stops.end+8)
    const p=pavement(u,gathering?9.4:8)
    route.at(gathering?8:state.distance,gathering?9.6:strip.mid,look)
    if(!g.fastTravel({x:p.x,z:p.z,yaw:atan2(p.x-look.x,p.z-look.z),name:'Student march'}))return true
    g.alert(gathering?'Student march  ·  They set off at '+stampOf(start+times.sets/2):'Student march  ·  '+left()+' m to Shahbag')
    return true
  }

  function update(dt){
    guard()
    if(mate)walk(dt)
    if((wait-=dt)>0)return
    wait=.2
    // Somebody else has shut a street ahead of them, so they go home.
    if(road.closed&&g.ledger?.living&&state.phase!=='none'&&state.phase!=='dispersing'){
      g.ledger.living.march.off={day:g.clock.ordinal,minute:g.clock.minute}
      g.saveWallet?.()
      if(road.near)g.alert?.('The road ahead is closed  ·  The march breaks up here')
    }
    close=Infinity
    if(road.near&&g.type==='foot')for(const p of walkers.list)if(p.visible&&p.road)close=min(close,hypot(p.position.x-g.pos.x,p.position.z-g.pos.z))
  }
  return {
    update,
    prompt(){
      if(mate)return ['E','Leave the march']
      if(able()&&show.giver())return ['E','Take a handbill']
      if(close<4.4&&going()&&state.t<times.ends-12&&able()&&!g.heat)return ['E','Walk along  ·  মিছিলের সঙ্গে হাঁটুন']
    },
    interact(){
      if(mate)part(m=>m>20?'You walked '+m+' m with the march':'You step aside')
      else if(able()&&show.giver())show.take()
      else join()
    },
    // Any step of one's own leaves the row as well.
    input(code){if(mate&&steps.includes(code))part();return false},
    get holding(){return !!mate&&able()},
    get help(){return mate?'E  Leave   ·   '+(state.phase==='walking'?left()+' m to Shahbag':state.phase==='address'?'A stop at Charukala':'Setting off soon'):null},
    // Only what is right in front of the player's own feet, and never when a
    // step leads away, so nobody can be boxed in by people.
    blocked(x,z){
      if(!road.near||mate||g.type!=='foot')return false
      const near=hypot(x-g.pos.x,z-g.pos.z)
      if(near>.7||near<1e-4)return false
      for(const p of walkers.list)if(p.visible){
        const d=hypot(p.position.x-x,p.position.z-z)
        if(d<.4&&d<hypot(p.position.x-g.pos.x,p.position.z-g.pos.z))return true
      }
      return false
    },
    // Residents who stand around keep off the strip and the meeting place.
    clears(person){
      if(!road.near||!Number.isFinite(person?.x))return false
      const u=road.stretch.from
      route.locate(person.x,person.z,max(0,u-6),min(route.length,road.stretch.to+10),spot)
      if(spot.distance>16||spot.over>1)return false
      if(state.phase==='gathering')return spot.side>1&&spot.side<15&&spot.u<18&&!(spot.u>6.3&&spot.u<8.9&&spot.side>10)
      return spot.side>1.4&&spot.side<6.7
    },
    rows(){
      if(!g.clock)return []
      const now=marchOn(g.clock,g.ledger?.living,{}),name='Student march  ·  ছাত্রদের মিছিল'
      const about=d=>'“'+d.bn+'”  ·  '+d.en+'. '
      if(now.today&&now.phase!=='none'&&now.phase!=='dispersing')return [{id:'march',name,tag:'On now',
        info:'Fictional. '+about(show.about)+(now.phase==='gathering'?'They gather at the TSC gate and set off at '+stampOf(now.start+times.sets/2)+'. Watch, or walk along.':
          round(now.left/10)*10+' m to go to Shahbag. Watch from the pavement, or walk along.')}]
      const next=nextMarch(g.clock,g.ledger?.living)
      if(next.ordinal===null)return []
      const day=next.in===0?'Today':next.in===1?'Tomorrow':next.label
      const missed=now.why&&now.why!=='stopped'?why[now.why]+'. ':now.why==='stopped'||now.stopped<Infinity&&now.phase==='none'?why.stopped+'. ':''
      return [{id:'march',name,tag:next.in?day:'Go',
        info:missed+(next.in?'Next: '+day+', ':'Today, ')+stampOf(next.start)+' at the TSC gate. '+about(show.aboutOn({ordinal:next.ordinal}))+'A fictional march past Charukala to Shahbag.'}]
    },
    act(id){
      if(id!=='march')return false
      const now=marchOn(g.clock,g.ledger?.living,{}),next=nextMarch(g.clock,g.ledger?.living)
      if(now.today&&now.phase!=='none'&&now.phase!=='dispersing'||next.in===0)return travel()
      const p=pavement(17.4,9.4)
      g.waypoint=g.target={x:p.x,z:p.z,name:'Student march',landmark:'tsc'};g.pathTime=0
      g.alert('TSC gate pinned  ·  '+(next.in===1?'Tomorrow':next.label)+' at '+stampOf(next.start))
      return true
    },
    reset(){mate=null;road.joined=road.settled=false;feet();road.reset();show.reset();figures.clear();close=Infinity;wait=0;warned=-60},
    // For the banner, the chants and the speeches that come on top of this.
    road,figures,state,route,show,get mate(){return !!mate}
  }
}
