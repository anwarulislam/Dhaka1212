// One arrivals canopy with everybody on it. The stage takes the parties from
// the timetable, as many as the crowd can hold, gives them a place at the
// rail, room to meet and a bay, and employs the people who work there: the
// marshal, the trolley boy, two clerks, the tea seller and a guard. It knows
// nothing of screens or of the player's keys, see airport-arrivals.js.
import {go,there,begin,tick} from './arrivals-walk.js'
import {present} from './arrivals-timetable.js'
import {castOf,casts,createParty,sizeOf} from './arrivals-scenes.js'
import {yawOf} from './street-flow.js'
import {rng} from './human-geometry.js'
import * as plan from './arrivals-plan.js'
import {clothes,uniform} from './arrivals-people.js'
import {lines} from './arrivals-lines.js'
import {pile} from './arrivals-props.js'

const {PI,abs,floor,hypot,min,sign,sin,cos}=Math
export const pace=.5                                   // minutes of the clock per second
// Returned trolleys stand inside each other, this far apart.
export const rowAt=i=>16.6+.28*i
// Workers of a canopy, most needed first.
const crew=['marshal','porter','tea','info','taxi','guard']

export function createStage(c,{field,cars,say=()=>{},hidden=()=>true,shut=()=>false,walk=()=>true,few=false,room=few?26:58,options={}}){
  const parties=[],left=[],known=new Set(),timers=[],staff={},dice=rng(c.id*977+13),queue=[],taken=new Map()
  let look=0,cartNo=0
  const rack=[7,6],row=[2,3]                           // trolleys by the rail and returned ones
  const stage={
    c,field,cars,few,parties,staff,left,rack,row,room,queue,now:0,eid:false,night:false,options,
    share:few?2:5,                                     // of the cars there are, for both canopies
    say:(line,p)=>line&&p&&say(line,p),
    later(seconds,fn){timers.push({t:seconds,fn})},
    // ---- Places
    claimPlace(o,better=false){
      const side=o.place?sign(o.place.at.x):0,open=list=>list.filter(at=>!taken.has(at)&&(!side||sign(at.x)===side))
      const pick=(list,extra)=>{
        if(!list.length)return null
        const at=list[floor(dice()*min(2,list.length))];taken.set(at,o)
        return {at,few,...extra}
      }
      if(o.kind==='board'){const p=pick(open(c.boards),{});if(p||better)return p}
      const stand=pick(open(c.stands),{rail:true})
      if(stand||better)return stand
      return pick(open(c.early),{early:true})||{at:c.away?{x:(side||(dice()<.5?-1:1))*(12.8+dice()*1.6),z:21.4}:{x:(side||(dice()<.5?-1:1))*(21.8+dice()*1.6),z:19.7},early:true,few}
    },
    // Next to the way out one sees more: whoever stands further along the rail
    // moves up when that place is free and nobody, not even the player, is in
    // between.
    nearer(o){
      const {x,z}=o.place.at,row=c.stands.filter(s=>sign(s.x)===sign(x)).sort((a,b)=>abs(a.x)-abs(b.x)),at=row[row.indexOf(o.place.at)-1]
      if(!at||taken.has(at)||!field.empty(c.u+(x+at.x)/2,z,.6))return null
      taken.set(at,o)
      return {...o.place,at}
    },
    freePlace(place){if(place)taken.delete(place.at)},
    claimSpot(o){
      const k=c.spots.findIndex(s=>sign(s.x)===o.q&&!taken.has(s))
      if(k<0)return null
      taken.set(c.spots[k],o)
      return {k,x:c.u+c.spots[k].x,z:c.spots[k].z}
    },
    freeSpot(s){if(s)taken.delete(c.spots[s.k])},
    // ---- Cars
    order(o,use='pickup'){
      if(o.car)return true
      const near=c.bays.filter(b=>!b.car&&!shut(b)&&sign(b.u-c.u)===o.q&&(b.use===use||use==='pickup'&&b.use==='ride')).sort((a,b)=>(a.use!==use)-(b.use!==use)||abs(a.u-c.u)-abs(b.u-c.u))
      // Trolleys do not like to turn back, so the nearest bay is not always it.
      const from=o.spot?abs(o.spot.x-c.u)+2:8,bay=near.find(b=>abs(b.u-c.u)-5>from)||near[0]
      if(!bay||cars.size>=cars.limit||c.bays.filter(b=>b.car).length>=stage.share)return false
      o.car=bay.car=cars.call({bay,type:few&&casts[o.kind].car==='micro'?'sedan':casts[o.kind].car,party:o})
      return true
    },
    unorder(o){if(o.car){const {bay}=o.car;if(cars.waiting.includes(o.car)){cars.cancel(o.car);bay.car=null}else o.car.go();o.car=null}},
    mayCross:()=>cars.mayCross(c.u),
    // The same for the airport road, on the way to the car park and back, once
    // at the kerb and once in the middle.
    gates:(way,dir)=>[-1,1].map(k=>({s:plan.passes(way,k<0?plan.roadWalk[dir>0?'near':'far']:plan.roadWalk.mid-.4*dir,dir),line:true,ok:()=>walk(c,k*dir>0,k>0)})),
    // ---- Trolleys. The handle is behind, at +z, when it looks along -z.
    cart(o,x,z,yaw,load,kind='trolley'){
      const t={id:++cartNo,x,z,yaw,load,party:o,roll:0,train:0,left:false,wheels:kind==='chair',kind}
      field.carts.add(t);return t
    },
    drop(t){field.carts.delete(t)},
    park(t){t.party=null;t.group=null;left.push(t);if(left.length>(few?3:6))stage.fetch(left[0])},
    fetch(t){const i=left.indexOf(t);if(i>=0)left.splice(i,1);field.carts.delete(t)},
    hidden,
    leave(o){
      const i=parties.indexOf(o)
      if(i>=0)parties.splice(i,1)
      for(const [at,by] of taken)if(by===o)taken.delete(at)
      const k=queue.indexOf(o);if(k>=0)queue.splice(k,1)
    },
    // ---- The taxi counter
    queueUp(o){if(queue.length>=2)return -1;queue.push(o);return queue.length-1},
    first:o=>queue[0]===o||!queue.includes(o),
    queueOut(o){const i=queue.indexOf(o);if(i>=0)queue.splice(i,1)},
    pay(o){const s=staff.taxi;if(s){s.rest='talk';stage.say(lines.taxi[0],s);stage.later(3.4,()=>{s.rest='idle';stage.say(lines.taxi[1],s)})}},
    // ---- The shuttle, see gateway-traffic.js
    bus:{list:[],open:false,door:[c.u+12.2,61.3],
      join(p){this.list.push(p)},placeOf(p){return this.list.indexOf(p)},quit(p){const i=this.list.indexOf(p);if(i>=0)this.list.splice(i,1)}},
    // Something to overhear at the rail.
    chat(o,p){
      const f=o.flight,set=f.why==='fog'&&stage.now<f.land?lines.fog:stage.eid&&dice()<.5?lines.eid:f.city==='jeddah'&&dice()<.4?lines.hajj:lines.wait
      stage.say(set[floor(dice()*set.length)],p)
    },
    // Where relatives come from: not where the player would see them appear.
    entrance(o){
      const near=sign(o.place?.at.x||1)>0?1:0,free=k=>{const [x,z]=plan.comeFrom(c)[k][0];return hidden(c.u+x,z,k===2?2:0)}
      // From the car park it takes them more than a minute.
      const far=!c.away&&(o.at-stage.now)/pace>105&&free(2)
      return far&&(dice()<.4||!free(near))?2:near
    }
  }

  // ---- Who comes next ------------------------------------------------------
  // Families come early, as many as find room behind the rail, and count for
  // those who stand there. Their passengers walk into the room kept for them,
  // so a full flight is a wave and not a queue. Whoever is not fetched comes
  // out only while there is room left.
  let list=[],seen=-1
  const heads=o=>o.away?0:o.on||!o.folk.length?o.size:o.folk.length
  const people=()=>{let n=nap.length+Object.keys(staff).length;for(const o of parties)n+=heads(o);return n}
  function admit(warm){
    const minute=floor(stage.now)
    if(minute!==seen){
      seen=minute;list=present(stage.now,c.id,stage.options).filter(p=>!known.has(p.id))
      if(known.size>400){known.clear();for(const o of parties)known.add(o.id)}
    }
    let waiting=parties.filter(o=>casts[o.kind].met&&!o.on).length,single=parties.filter(o=>o.kind==='solo'&&!o.away).length
    let alone=parties.filter(o=>!casts[o.kind].met&&!o.away).length-single
    for(const p of list){
      if(known.has(p.id))continue
      const met=casts[p.kind].met,lead=(p.at-stage.now)/pace
      if(lead<-.5){known.add(p.id);continue}
      if(met){
        // They have to walk in first, unless they have been here all along.
        if(!warm&&lead<44||warm&&lead<8){known.add(p.id);continue}
        // Somebody is always waiting at the rail, also while everybody else has
        // just met.
        if(waiting>=(few?4:c.most||9)||waiting>=(few?2:3)&&people()+castOf(p.kind,few).folk.length>stage.room-(few?4:8))continue
        // Two of a kind at the same time are enough.
        if(parties.filter(o=>o.kind===p.kind&&!o.met&&!o.away).length>=(few?1:2))continue
      }else{
        if(lead>1)continue
        if(p.kind==='solo'){
          // They fill what the families leave free.
          known.add(p.id)
          if(single>=(few?4:14)||people()>=stage.room-(few?2:6))continue
          single++;parties.push(createParty(stage,p,{dice:rng(p.seed)}));continue
        }
        // Not everybody of a full flight can be drawn, and a long queue for the
        // bus leaves no room for the families.
        if(alone>=(few?2:4)||people()+sizeOf(p.kind,few)>stage.room||p.kind==='shuttle'&&parties.filter(o=>o.kind==='shuttle').length>=(few?2:3)){known.add(p.id);continue}
      }
      known.add(p.id)
      if(met)waiting++;else alone++
      parties.push(createParty(stage,p,{dice:rng(p.seed),here:warm&&p.come<stage.now-20}))
    }
  }

  // ---- People who work here ------------------------------------------------
  const worker=(role,kind,x,z,yaw,extra)=>staff[role]=field.add({kind,x:c.u+x,z,y:0,yaw,face:yaw,rest:'idle',gait:'walk',hold:null,act:null,no:0,dye:uniform[role]??0xe6e3d6,seed:c.id*31+z*7|0,role,party:role,pace:1.15,...extra})
  const jobs={
    marshal(){const [x,z]=c.marshal[0];return thread(marshal(worker('marshal','staff',x,z,PI)))},
    porter(){return thread(porter(worker('porter','worker',c.racks[1].x+4.1,18.1,PI*.8)))},
    info(){worker('info','clerk',c.info.x,15.93,PI,{dye:uniform.clerk})},
    taxi(){worker('taxi','staff',c.taxi.x,15.93,PI,{dye:clothes.shirt[1]})},
    tea(){worker('tea','worker',c.tea.x-.2,15.93,PI,{dye:uniform.tea})},
    guard(){worker('guard','clerk',c.guard[0],c.guard[1],PI*(1-.12*c.out),{dye:uniform.guard})}
  }
  const threads=[]
  function thread(gen){threads.push(begin(gen))}
  const here=(p,most=30)=>{let t=0;return dt=>(t+=dt)>most||there(p)}
  // He waves the cars in, stops them for people and walks up and down.
  function* marshal(p){
    let side=0,quiet=0,told=false
    for(;;){
      // The player's car is no exception, but he says so only once.
      const yours=!told&&stage.yours(p)
      if(yours){told=true;p.path=null;p.face=yawOf(yours.x-p.x,yours.z-p.z);p.act='whistle';p.no++;stage.ring('whistle',p);stage.say(lines.marshal[2],p);yield 3;continue}
      const near=cars.list.find(q=>q.state!=='bay'&&q.state!=='leave'&&abs(q.x-p.x)<17&&q.x<p.x+7)
      const old=cars.list.find(q=>q.state==='bay'&&q.rest>62&&!q.told&&abs(q.x-p.x)<24)
      if(old){old.told=true;p.face=yawOf(old.x-p.x,old.z-p.z);p.act='whistle';p.no++;stage.ring('whistle',p);stage.say(lines.marshal[0],p);yield 2.6}
      else if(near){
        p.face=yawOf(near.x-p.x,near.z-p.z)
        if(near.state==='out'||near.v>1){p.rest='onward';if(!near.seen){near.seen=true;if(dice()<.5)stage.ring('whistle',p)}}else p.rest='idle'
        yield .6
      }else{
        p.rest='idle';p.face=PI
        if((quiet+=.8)>14){
          quiet=0;side=1-side
          const [x,z]=c.marshal[side]
          go(p,c.u+x,z,{speed:1.1,face:PI})
          const done=here(p,30);yield dt=>done(dt)||!told&&!!stage.yours(p)
        }
        yield .8
      }
    }
  }
  // Fetches the trolley that has been left furthest away and adds it to the
  // row between the columns.
  function* porter(p){
    const post=[c.u+c.racks[1].x+4.1,18.1]
    // In front of the columns before he goes along them.
    const inside=(q=1)=>{
      if(p.z<23.3)return []
      if(p.z<24.7)return [[p.x,plan.passage+.05]]
      const x=c.u+plan.opening(p.x-c.u,q)
      return [[x,plan.inward],[x,plan.passage+.05]]
    }
    for(;;){
      const t=left.filter(t=>!t.by).sort((a,b)=>abs(a.x-p.x)-abs(b.x-p.x))[0]
      if(!t){
        if(hypot(p.x-post[0],p.z-post[1])>.5&&!p.path){go(p,...post,{speed:1.05,face:PI*.8,via:[...inside(),[c.u+13,plan.passage+.05],[c.u+12,20.6]]})}
        yield 1.4;continue
      }
      t.by=p
      const x=t.x+sin(t.yaw)*.85,z=t.z+cos(t.yaw)*.85,o=c.u+plan.opening(p.x-c.u,sign(t.x-c.u)||1),via=p.z<24.7?[...inside(),[o,plan.passage-.1],[o,plan.inward]]:[]
      go(p,x,z,{speed:1.25,face:t.yaw,via})
      yield here(p,60)
      if(!left.includes(t))continue
      left.splice(left.indexOf(t),1)
      if(dice()<.3)stage.say(lines.porter[0],p)
      p.gait='push';t.party='porter'
      const g=field.createGroup('porter',p,[],{cart:t,speed:1.1}),q=sign(t.x-c.u)||1,k=q>0?1:0
      // Whoever comes through the gap between the columns goes first.
      const way=plan.toRow([p.x-c.u,p.z],rowAt(row[k])).map(([x,z])=>[c.u+x,z]),line=plan.rowGate(way)
      const ok=()=>[[21,24.2],[18.4,plan.passage],[16,plan.passage]].every(([x,z])=>field.empty(c.u+q*x,z,1.55))
      if(!line)yield ok
      yield g.take(way,{gates:line?[{s:line,ok}]:[]})
      g.stop();p.gait='walk';field.carts.delete(t)
      row[k]=min(9,row[k]+1)
      if(row[k]>7&&hidden(c.u+q*18,24,1))row[k]=3
      yield .6
    }
  }
  stage.ring=()=>{};stage.yours=()=>null
  // Only as many as the crowd allows, and only while somebody is near.
  function employ(want){
    const names=(c.crew||crew).slice(0,want)
    for(const name of names)if(!staff[name]&&people()<stage.room+2)jobs[name]()
  }

  // After two nobody comes out any more. Some have come with the last bus for
  // the first flight from the Gulf and sleep where there is a seat, and so
  // does a driver whose passenger has missed his plane.
  const nap=[]
  let heap=null
  function night(warm){
    if(!c.benches)return
    const minute=((stage.now%1440)+1440)%1440,on=minute>=105&&minute<284
    if(on&&!nap.length){
      const [[ax,az],[bx,bz]]=c.benches
      if(!warm&&!(hidden(c.u+ax,az,1)&&hidden(c.u+bx,bz,1)))return
      const sit=(kind,x,z,rest,y=.045)=>nap.push(field.add({kind,x:c.u+x,z,y,yaw:PI,rest,gait:'walk',hold:null,act:null,no:0,dye:clothes[kind==='staff'?'shirt':kind==='father'?'panjabi':'worker'][floor(dice()*5)],seed:c.id*53+nap.length*7,role:'nap',party:'nap',fixed:true,pace:1.05}))
      sit('staff',bx+.45,bz+.02,'doze')
      sit('father',ax-.5,az+.02,'doze')
      if(!few){
        const q=sign(ax)
        sit('worker',ax+q*1.75,az+.1,'tired',0)
        heap={x:c.u+ax+q*1.75,z:az-.02,yaw:PI,load:pile(['bundle'],dice),party:null,roll:0,heap:true};heap.load[0].y=0;heap.load[0].x=heap.load[0].z=0
        field.carts.add(heap)
      }
    }else if(!on&&nap.length&&nap[0].fixed){
      for(const [i,p] of nap.entries()){
        const q=sign(p.x-c.u),x=c.u+plan.opening(p.x-c.u,q)
        p.fixed=false;p.y=0;p.rest='idle'
        go(p,c.u+q*43,plan.inward,{speed:1+.1*i,via:[[p.x,20.4+i*.4],[x,plan.passage-.1],[x,plan.inward-.2]]})
      }
      if(heap){field.carts.delete(heap);heap=null}
    }else if(!on)for(let i=nap.length;i--;)if(!nap[i].path||hidden(nap[i].x,nap[i].z,1)){field.remove(nap[i]);nap.splice(i,1)}
  }

  // ---- Step ----------------------------------------------------------------
  // Whoever is on the way to the car park or waits for the bus is no longer
  // under the canopy, and somebody else may come. Drawn are the nearest.
  const outside=o=>o.all.every(p=>p.inside||p.z>46||abs(p.x-c.u)>30)
  stage.step=(dt,{warm=false,hands=6}={})=>{
    stage.now+=dt*pace
    if((look-=dt)<=0){
      look=.5
      for(const o of parties)if(o.through&&!o.away&&outside(o))o.away=true
      employ(hands);admit(warm);night(warm)
    }
    for(let i=timers.length;i--;){const t=timers[i];if((t.t-=dt)<=0){timers.splice(i,1);t.fn()}}
    for(let i=parties.length;i--;)parties[i].step(dt)
    for(const t of threads)tick(t,dt)
  }
  stage.clear=()=>{
    for(const o of [...parties])for(const p of o.all)field.remove(p)
    for(const p of Object.values(staff))field.remove(p)
    for(const k of Object.keys(staff))delete staff[k]
    for(const p of nap)field.remove(p)
    if(heap)field.carts.delete(heap)
    heap=null;nap.length=0
    parties.length=queue.length=left.length=threads.length=timers.length=stage.bus.list.length=0
    taken.clear();known.clear();look=0;seen=-1
  }
  Object.defineProperty(stage,'used',{get:people})
  return stage
}
