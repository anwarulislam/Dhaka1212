// The road side of the march. Once a frame, before any driver thinks, it asks
// the clock where everybody is, moves the people, tells the street which strip
// they have, and looks after what follows them: the cars that wait, the bus
// that stays behind, and an ambulance that has to get through.
//
// It runs from the traffic update and not from the campus parts, so the road is
// right in a car, in a bus, on the train and on foot alike.
import {marchOn,times,stops,progress,pace} from './march-clock.js'
import {createWalkers} from './march-walkers.js'
import {depth,holdsUp} from './march-crowd.js'
import {carriageways} from './dhaka-junctions.js'
import {strip} from './march-route.js'

const {min,max,abs,hypot,exp}=Math
export const owner='march'
// The people themselves are only there when somebody could see or meet them.
// Further off the clock runs, and the streets still know which strip is taken.
export const range=230
const behind=.9,before=1.2,clear=36,parking=160
// An ambulance comes from the south twice on a march: once on the long straight
// before Charukala, once after the address. Seconds on the march's own clock.
const passes=[(210-stops.start)/pace+times.sets,(430-stops.address)/pace+times.goes]

export function createMarchRoad(g,route){
  const city=g.city,road=city.reservations,walkers=createWalkers(route),direction=carriageways(city)
  const state={phase:'none'},spot={},foot={},own={pos:null,yaw:0,l:0,w:0,speed:0,active:true},options={ground:null}
  let near=false,next=0,squeeze=0,ordinal=null,stopped=null,closed=null,seen=-1,hold=0,distance=Infinity,later=0
  const stretch={from:0,to:0}
  // Road metres of the last person and of the banner.
  const tail=t=>progress(t-3)-depth.back,front=t=>progress(t)+depth.front

  // The way vehicles come up behind the march: the avenue that leads to the
  // ring, the way itself, and the main road on beyond the fork.
  const trail=(()=>{
    const lanes=[],lane=(a,b,edge)=>({a,b,edge,l:edge.length,dx:(b.x-a.x)/edge.length,dz:(b.z-a.z)/edge.length})
    const grow=(node,dx,dz,forward,length)=>{
      const list=[],used=new Set(route.edges)
      while(length>0){
        let best,score=.2
        for(const e of node.links){
          if(used.has(e)||e.width<8.5)continue
          const o=e.start===node?e.end:e.start,x=(o.x-node.x)/e.length*(forward?1:-1),z=(o.z-node.z)/e.length*(forward?1:-1)
          // Which way a divided road runs is known by its pair, not by a tag.
          const flow=direction(e),same=flow===(e.start===(forward?node:o)?1:-1)
          const value=x*dx+z*dz+(same?.5:flow?-9:0)
          if(value>score){score=value;best={e,o,x,z}}
        }
        if(!best)break
        used.add(best.e);length-=best.e.length
        list.push(forward?lane(node,best.o,best.e):lane(best.o,node,best.e))
        node=best.o;dx=best.x;dz=best.z
      }
      return forward?list:list.reverse()
    }
    const first=route.legs[0],own=route.legs.map(l=>lane(l.a,l.b,l.edge))
    lanes.push(...grow(first.a,first.dx,first.dz,false,190))
    const start=lanes.reduce((s,l)=>s+l.l,0)
    // The march turns off at the fork, everybody else goes straight on.
    const fork=route.legs.findIndex((l,i)=>i>5&&l.b.links.length>2&&i<route.legs.length-1)
    const turn=fork<0?own.length-1:fork
    lanes.push(...own.slice(0,turn+1),...grow(route.legs[turn].b,route.legs[turn].dx,route.legs[turn].dz,true,160))
    let at=-start
    for(const l of lanes){l.at=at;at+=l.l}
    return lanes
  })()
  const laneAt=s=>trail.find(l=>s>=l.at&&s<l.at+l.l),fork=trail.find(l=>l.at>0&&!route.edges.has(l.edge))?.at??route.road
  const station=new Map(trail.map(l=>[l.edge,l]))
  // Road metres of a vehicle that is on the way of the march, or nothing.
  function metres(c){
    const l=c.segment&&station.get(c.segment.edge)
    return l&&l.a===c.segment.a?l.at+c.station:null
  }

  // ---- What the street is told -------------------------------------------
  const sides=[]
  let sideKey=''
  function claim(t){
    const list=walkers.list
    let any=false,lo=Infinity,hi=-Infinity,from=Infinity,to=-Infinity,last=null
    // Just before the marshals step onto the road the cars stop, and whoever
    // is in the strip drives out of it before the others come.
    if(t>holdsUp-3&&t<times.sets&&state.stopped>t){any=true;from=stops.start-depth.back;to=stops.start+depth.front;lo=strip.lo+.2;hi=strip.hi-.2}
    for(const p of list)if(p.visible&&p.road){
      any=true
      if(p.u<from){from=p.u;last=p}
      to=max(to,p.u);lo=min(lo,p.side);hi=max(hi,p.side)
    }
    if(!any){
      if(state.phase==='gathering'){
        const a=stops.start-depth.back,b=stops.start+depth.front
        kerbside(a,b)
        route.streets(a-3,b+3,1.2,6.5,(edge,x,y,p,q)=>road.claim(owner,edge,x,y,p,q,0,'ahead'))
      }
      return false
    }
    // The cars behind go by the last one, who may be held up by something.
    share(from-behind,to+before,lo-.32,min(6.5,hi+.32),state.phase==='walking'?min(pace,last?.speed??pace):0)
    // Mouths of side streets and the fork: the strip crosses them as well.
    const a=route.roadAt(from-2),b=route.roadAt(to+3)
    let key=''
    for(const l of route.legs)if(l.at<=b&&l.at+l.l>=a)key+=l.edge.id+','
    if(key!==sideKey){
      sideKey=key;sides.length=0
      for(const l of route.legs)if(l.at<=b&&l.at+l.l>=a)for(const n of [l.a,l.b])for(const e of n.links)
        if(!route.edges.has(e)&&!sides.includes(e))sides.push(e)
    }
    for(const e of sides){
      let f=Infinity,q=-Infinity,x0=Infinity,x1=-Infinity
      for(const p of list)if(p.visible&&p.road){
        const u=p.position.x-e.start.x,v=p.position.z-e.start.z
        const along=(u*e.dx+v*e.dz)/e.length,side=(u*e.dz-v*e.dx)/e.length
        if(along<-1||along>e.length+1||abs(side)>e.width*.5+.2)continue
        f=min(f,along);q=max(q,along);x0=min(x0,side);x1=max(x1,side)
      }
      if(q>=f)road.claim(owner,e,x0-.4,x1+.4,f-behind,q+behind,0)
    }
    return true
  }
  function share(from,to,lo,hi,speed){
    stretch.from=from;stretch.to=to
    route.streets(from,to,lo,hi,(edge,a,b,p,q,way)=>{
      const e=road.claim(owner,edge,a,b,p,q,speed*way)
      // Nobody squeezes past while they are still finding their places.
      if(e){e.hold=state.phase==='gathering';e.open=e.hold&&state.t<holdsUp}
    })
    if(state.phase==='dispersing'||state.stopped<=state.t)return
    const last=min(route.length,stops.end+3)
    if(to<last)route.streets(to,min(last,to+clear),1.2,6.5,(edge,a,b,p,q,way)=>road.claim(owner,edge,a,b,p,q,speed*way,'ahead'))
    kerbside(from,to)
  }
  // Nobody parks where they are about to walk, nor in the way of the queue.
  function kerbside(from,to){
    route.streets(max(0,from-95),min(route.length,to+parking),4,6.5,(edge,a,b,p,q)=>road.claim(owner,edge,a,b,p,q,0,'kerb'))
  }
  // From far away the clock alone is good enough.
  function outline(t){
    if(t<34)return
    const s=state.stopped
    const at=min(t,s),end=min(times.ends+3,s)
    if(t<end+16)share(tail(at)-behind,front(at)+before,strip.lo-.2,strip.hi+.2,state.phase==='walking'?pace:0)
  }

  // ---- What follows the march --------------------------------------------
  // How many cars wait behind it. Counted while the player is near. When the
  // player has gone the number is kept with its time; nobody simulates it.
  const queue={count:0,at:0,wait:0,want:0}
  const crew=['bus','sedan','cng','bike','sedan','rickshaw','sedan','cng','bike','sedan','cng','sedan']
  // About how many there would be by now if nobody had looked.
  function usual(t){
    if(t<times.sets+8||t>=min(times.ends,state.stopped))return 0
    // At the fork the others go straight on and nobody waits any more.
    if(route.roadAt(tail(t))>fork-4)return 0
    return state.phase==='address'?min(8,4+(t-times.halts)/14):min(5,1+(t-times.sets)/16)
  }
  function remembered(t){
    const n=usual(t),d=max(0,t-queue.at)
    return n+(queue.count-n)*exp(-d/45)
  }
  function watch(dt,t){
    queue.wait-=dt
    if(queue.wait>0)return
    queue.wait=.5
    let n=0
    const end=route.roadAt(stretch.from)
    for(const c of g.traffic.drivers)if(c.active&&(c.queued||c.held)){
      const s=metres(c)
      if(s!==null&&s<end+1&&s>end-150&&c.speed<3)n++
    }
    // Forget slowly. A gap for a second does not mean that nobody waits.
    queue.count=n>=queue.count?n:max(n,queue.count-.35)
    queue.at=t
    return n
  }
  // Traffic asks this before it puts a new car anywhere else. The end of the
  // queue comes back one by one, out of sight, or all at once after a jump.
  function refill(c,p,fresh){
    if(!near||!(queue.want>0)||p.time<hold)return false
    fresh||=p.time<later
    const t=state.t,line=[],end=route.roadAt(stretch.from)
    let bus=false,count=0,back=end
    for(const v of p.traffic.drivers)if(v.active){
      const s=metres(v)
      if(s===null||s>end+1||s<end-130)continue
      count++;line.push([s+v.l*.5,s-v.l*.5])
      if(v.type==='bus')bus=true
    }
    if(count>=queue.want){queue.want=0;return false}
    const want=!bus&&t<times.goes+60?'bus':crew[1+count%(crew.length-1)]
    if(c.type!==want&&!(want!=='bus'&&c.type!=='bus'&&c.id%3===count%3))return false
    // The end of those who stand one behind the other. Whoever is still on the
    // way there from far off does not belong to it yet.
    for(const [nose,rear] of line.sort((a,b)=>b[0]-a[0])){if(nose<back-12)break;back=min(back,rear)}
    let s=back-(count?2.2:3.2)-c.l*.5-(c.id%4)*.5
    for(let k=0;k<26;k++,s-=7){
      const lane=laneAt(s)
      if(!lane)return false
      const far=hypot(lane.a.x+lane.dx*(s-lane.at)-p.pos.x,lane.a.z+lane.dz*(s-lane.at)-p.pos.z)
      if(far>178)return false
      if(!fresh&&far<109)continue
      if(p.traffic.place(c,p,lane,s-lane.at,{plan:trail,fresh,speed:k?undefined:state.phase==='walking'?1.4:0})){
        hold=fresh?0:p.time+1.1
        return true
      }
    }
    return false
  }

  // The clock was moved while the player stood here. An hour later nobody is
  // still where the people walk now, and others already wait behind them.
  function tidy(p){
    const {drivers,cops,lake,discard}=p.traffic,end=route.roadAt(stretch.from)
    for(const list of [drivers,cops,lake])for(const c of [...list])if(c.active&&c.segment){
      const s=metres(c)
      if(s!==null&&s<end+1&&s>end-130||road.near(c.pos.x,c.pos.z,c.l*.5+.6))discard(c)
    }
    later=p.time+.6
    for(let k=0;k<4&&queue.want>0;k++)for(const c of drivers)if(!c.active)refill(c,p,true)
  }

  // ---- Two vehicles that always turn up ----------------------------------
  const duty={bus:null,ambulance:null,done:-1,sound:0,again:0}
  function escorts(t,p){
    const {traffic}=p,walking=t>times.sets+6&&t<min(times.ends,state.stopped)-20
    if(duty.bus&&(!duty.bus.active||metres(duty.bus)===null))duty.bus=null
    if(walking&&!duty.bus&&p.time>=duty.again){
      duty.again=p.time+1.5
      // Any bus behind them will do. Otherwise one comes up the avenue.
      const end=route.roadAt(stretch.from)
      duty.bus=traffic.drivers.find(c=>c.active&&c.type==='bus'&&metres(c)!==null&&metres(c)<end&&metres(c)>end-190)||
        come('bus',end-22,p)
    }
    const k=passes.findIndex(at=>t>=at&&t<at+9),want=k>=0&&t<state.stopped
    if(want&&duty.done!==k&&!duty.ambulance&&!p.responding){
      const c=come('ambulance',route.roadAt(stretch.from)-64,p)
      if(c){c.siren=true;c.wide=true;duty.ambulance=c;duty.done=k}
    }
    const c=duty.ambulance
    if(c&&!c.active)duty.ambulance=null
    else if(c){
      // Through and away: switch it off once it is among other traffic again.
      const s=metres(c)
      if(s===null||s>route.roadAt(stretch.to)+150)c.siren=hypot(c.pos.x-p.pos.x,c.pos.z-p.pos.z)<150
      wail(c,p)
    }
  }
  function come(type,from,p){
    for(let s=from;s>trail[0].at;s-=7){
      const lane=laneAt(s)
      if(!lane)continue
      const far=hypot(lane.a.x+lane.dx*(s-lane.at)-p.pos.x,lane.a.z+lane.dz*(s-lane.at)-p.pos.z)
      if(far<109||far>178)continue
      const c=p.traffic.summon(type,p,lane,s-lane.at,{plan:trail})
      if(c)return c
    }
    return null
  }
  function wail(c,p){
    if(!c.siren||p.time<duty.sound||!p.mixer?.effect)return
    const d=hypot(c.pos.x-p.pos.x,c.pos.z-p.pos.z)
    if(d>130)return
    duty.sound=p.time+2.9
    const yaw=p.camYaw??p.yaw,pan=((c.pos.x-p.pos.x)*Math.cos(yaw)-(c.pos.z-p.pos.z)*Math.sin(yaw))/max(1,d)
    p.mixer.effect('siren',{pan:pan*.8,level:1/(1+d*.045)})
  }
  // Everybody closes up towards the kerb while an ambulance is close behind
  // or beside them, and spreads out again as soon as it is through.
  function makeRoom(dt,p){
    let want=0
    const c=duty.ambulance?.active&&duty.ambulance.siren?duty.ambulance:p.responding?p:null
    if(c&&state.phase!=='gathering'){
      route.locate(c.pos.x,c.pos.z,max(0,stretch.from-60),min(route.length,stretch.to+20),spot)
      if(spot.distance<9&&spot.u>stretch.from-52&&spot.u<stretch.to+5)want=1
    }
    squeeze+=max(-dt/2.6,min(dt/1.9,want-squeeze))
  }

  // A street still ahead of them that somebody else has shut. Nobody marches
  // into water or a building site, see march.js.
  function shut(t){
    if(state.phase==='none'||state.phase==='dispersing')return null
    const from=t<times.sets?0:route.roadAt(tail(t)),to=route.roadAt(stops.end)
    for(const l of route.legs)if(l.at+l.l>from&&l.at<to&&
      (city.flooded?.(l.edge)||city.strikeBlocked?.(l.edge)||city.constructionBlocked?.(l.edge)))return l.edge
    return null
  }
  function leave(){
    if(near)walkers.clear()
    near=false;squeeze=0;road.people=none;road.refill=null
    duty.bus=duty.ambulance=null;stretch.from=stretch.to=0
  }
  const none=[]

  // Called by the street register once a frame. `jump` is true when the player
  // has just appeared somewhere else.
  function update(dt,p,jump){
    const {clock,ledger}=p
    if(!clock)return
    marchOn(clock,ledger?.living,state)
    if(state.day!==undefined&&clock.ordinal!==ordinal){ordinal=clock.ordinal;duty.done=-1;queue.count=0;queue.want=0;closed=null}
    const t=state.t
    // Before three they are already on their way, and afterwards some are
    // still walking home along the pavement.
    if(p.time>=next||p.time<next-1){next=p.time+.5;closed=state.today?shut(t):null}
    const over=state.stopped<Infinity?state.stopped+80:times.ends+90
    if(!state.today&&!(state.why==='stopped')||t<-55||t>over){
      if(near){leave();api.show?.(dt)}
      seen=-1
      return
    }
    // The clock was moved, not only the player.
    const skip=seen>=0&&abs(t-seen)>4||seen<0
    seen=t
    if(stopped!==state.stopped){stopped=state.stopped;if(near&&skip)walkers.clear()}
    const u=t<times.sets?stops.start:progress(min(t,state.stopped))
    route.at(u-6,strip.mid,spot)
    distance=hypot(spot.x-p.pos.x,spot.z-p.pos.z)
    const away=distance>(near?range+20:range)||p.landmarks?.remote
    if(away){
      if(near){leave();queue.at=t;api.show?.(dt)}
      outline(t)
      return
    }
    const arrived=!near||jump||skip,elsewhen=near&&skip&&!jump
    near=true;road.people=walkers.list;road.refill=refill
    if(arrived){walkers.clear();squeeze=0}
    // What is in their way.
    options.stopped=state.stopped;options.squeeze=squeeze;options.joined=api.joined
    lists[0]=p.traffic?.drivers||none;lists[1]=p.traffic?.cops||none;lists[2]=p.traffic?.parked||none;lists[3]=p.traffic?.lake||none
    options.vehicles=lists
    const riding=p.transit?.riding||p.flight?.active||p.onBoat||p.ferry?.active
    options.own=null;options.foot=null
    if(!riding&&abs(p.pos.y||0)<2){
      if(p.type==='foot'){
        route.locate(p.pos.x,p.pos.z,max(0,u-32),min(route.length,u+8),foot)
        // Nobody steps aside for somebody who walks in the row.
        if(foot.distance<11&&!api.settled)options.foot=foot
      }else{
        own.pos=p.pos;own.yaw=p.yaw;own.speed=p.speed||0;own.l=p.body?.l||4;own.w=p.body?.w||1.8
        options.own=own
      }
    }
    options.ground=ground
    options.tail=t>times.sets?tail(min(t,state.stopped)):-Infinity
    walkers.update(t,arrived?0:dt,options)
    api.show?.(dt)
    const taken=claim(t)
    if(!taken){stretch.from=stretch.to=u}
    if(taken&&p.traffic?.summon){
      makeRoom(dt,p)
      // Whoever arrives finds the bus in its place, and does not see it come.
      if(arrived){queue.want=remembered(t);hold=0;duty.again=max(duty.again,p.time+3)}
      if(elsewhen)tidy(p)
      escorts(t,p)
      const n=watch(dt,t)
      if(n!==undefined&&!arrived){
        // A march that has walked for a while always has somebody behind it.
        const least=min(3,usual(t))
        if(n<least&&!queue.want)queue.want=least
      }
    }else{queue.want=0;queue.count=max(0,queue.count-dt);squeeze=max(0,squeeze-dt/2.6)}
  }
  const lists=[none,none,none,none]
  // Paving is a hand high. Inside TSC the site itself knows its ground.
  function ground(x,z){
    return g.landmarks?.height?.(x,z)??(city.surface(x,z,0)?0:city.surface(x,z,2.6)?.13:0)
  }
  function reset(){leave();road.release(owner);api.show?.(0);seen=-1;ordinal=null;queue.count=queue.want=0;duty.done=-1;next=hold=later=duty.again=duty.sound=0;closed=null}
  road?.source(owner,update)
  // `show(dt)` draws the people right after they have moved, also while the
  // player rides past in a train and the campus parts rest. `joined` and
  // `settled` say that the player walks along and has reached the place.
  const api={state,walkers,route,trail,queue,duty,stretch,metres,reset,passes,ground,show:null,joined:false,settled:false,
    get near(){return near},get squeeze(){return squeeze},get distance(){return near?distance:Infinity},
    // A street on the way that somebody else has closed. See march.js.
    get closed(){return closed}}
  return api
}
