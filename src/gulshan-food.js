// Food one waits for: the stalls in the lane at Gulshan 2 after dark, the rice
// counter where offices eat at one, a takeaway window on Banani Road 11, a man
// with flasks at the lake. They all work the same way. People come, stand in a
// queue, get a plate, eat where there is room, and go. The player stands in the
// same queue: order once, wait your turn, pay once when it is handed over, eat
// standing up or on a free stool.
//
// A kitchen is a list of `stalls` (where the queue stands, who serves, what
// there is) and of `spots` where people eat. Positions are those of the place
// `w` from uttara-life.js. Prices are the game's; the kinds of food are from
// the articles in the notes of this task.
import {aside,free,pose} from './gulshan-groups.js'
import {taka,treat} from './uttara-scenes.js'

const {abs,cos,floor,hypot,max,min,sin}=Math
export const bites=4,biteTime=2.6
const leave=['KeyE','KeyY','KeyW','KeyA','KeyS','KeyD','Space']
// Sit down on something that stands there. One seat at a time, everywhere.
export function sitOn(w,tag,{at:[u,v],yaw=0,y,height=.4,back=.62,look}){
  const {g,site}=w,p=site.world([u,v]),b=site.world([u+sin(yaw)*back,v+cos(yaw)*back]),floorY=y??w.ground(u,v)
  g.seat={living:true,bench:true,gb:tag,x:p.x,y:floorY,z:p.z,yaw:site.yaw+yaw,height,start:g.time}
  g.pos.set(b.x,y??g.landmarks?.height?.(b.x,b.z,g.pos.y)??g.pos.y,b.z);g.yaw=g.seat.yaw;g.camYaw=look===undefined?g.seat.yaw:site.yaw+look;g.speed=0;g.clearKeys?.()
}
export const seatedAt=(g,tag)=>!!g.seat?.gb&&(!tag||g.seat.gb===tag)
export function riseFrom(g){g.seat=null;g.eatAt=null;g.clearKeys?.()}
// Food packed before sunset and carried off waits in the player's bag. It is
// kept with the days of the visits, so a closed game does not lose it either,
// and it helps once, at sunset, wherever that is.
const shelf=g=>g.ledger?.living?(g.ledger.living.visits??={}):(g.iftarBag??={})
export function pack(g,{heal,sprint}){
  const bag=shelf(g);let n=1,key
  do key='iftar-'+n+++'-'+heal+'-'+sprint;while(key in bag)
  bag[key]=g.clock.ordinal;g.saveWallet?.()
}
export function unpack(g){
  const {ordinal,minute,sunset=1080}=g.clock,bag=shelf(g);let heal=0,sprint=0
  for(const key in bag)if(key.startsWith('iftar-')&&(ordinal!==bag[key]||minute>=sunset)){const q=key.split('-');heal+=+q[2]||0;sprint=max(sprint,+q[3]||0);delete bag[key]}
  if(!heal&&!sprint)return false
  treat(g,{price:0,heal,sprint});g.eatAt=null;g.alert?.('Sunset  ·  You open your iftar bag  ·  +'+heal+' health',3);return true
}

export function createFood(w,{id,stalls,spots,routes,want,cast,name}){
  const {g,crowd,few}=w,guests=[],open=new Map(),places=spots.map(q=>({...q,by:null}))
  // `order`: the player in a queue. `plate`: what the player holds, paid for.
  let order=null,plate=null,seat=null,tick=1,n=floor(w.dice()*40),mixed=0
  const lines=stalls.map(s=>({s,list:[],time:0,busy:null,next:0}))
  const on=l=>!!l.s.open(w.state),keeper=l=>w.folk(l.s.who)
  const slot=(l,i)=>{const q=l.s.queue,a=q[min(i,q.length-1)],b=q[max(0,q.length-2)],k=max(0,i-q.length+1);return [a[0]+(a[0]-b[0])*k,a[1]+(a[1]-b[1])*k]}
  const faceOf=(l,i)=>{const [a,b]=slot(l,i),[c,d]=i?slot(l,i-1):l.s.counter;return Math.atan2(-(c-a),-(d-b))}

  // Along the middle of the ways that are free of tables, then straight there.
  function route(from,to){
    let best=null
    for(const r of routes){
      const near=p=>{let k=0,d=Infinity;r.forEach((q,i)=>{const e=hypot(q[0]-p[0],q[1]-p[1]);if(e<d){d=e;k=i}});return [k,d]}
      const [a,da]=near(from),[b,db]=near(to);if(!best||da+db<best.d)best={d:da+db,r,a,b}
    }
    if(!best)return [to]
    const {r,a,b}=best,list=[],side=(w.dice()-.5)*1.1
    if(hypot(from[0]-to[0],from[1]-to[1])>3.2)for(let i=a;a<=b?i<=b:i>=b;i+=a<=b?1:-1)list.push([r[i][0]+side,r[i][1]+side*.4])
    return [...list,to]
  }
  function body(where,i){
    const look=cast(w.state,i,w),p=w.person({carry:null,...look},where)
    if(p){p.y=w.ground(p.x,p.z);p.usualHold=p.hold;p.usual='idle';p.role=(look.roles||[]).find(r=>!guests.some(f=>f.p.role===r))||'guest'}
    return p
  }
  const go=(f,phase,to,face=null)=>{f.phase=phase;f.time=0;free(f.p);f.p.path=route([f.p.x,f.p.z],to);f.p.face=face}
  function gone(f){
    const i=guests.indexOf(f);if(i<0)return
    for(const l of lines){const k=l.list.indexOf(f);if(k>=0)l.list.splice(k,1);if(l.busy===f)l.busy=null}
    if(f.spot)f.spot.by=null
    crowd.remove(f.p);guests.splice(i,1)
  }
  const drink=k=>k==='cup'||k==='clay'
  const plates={plate:['gbPlate','gbPlateLow'],cup:['gbCup','gbCupUp'],clay:['gbClay','gbClayUp'],bag:['gbParcelR','gbParcelR']}
  // How many take it with them: a share, or everybody, as before iftar.
  const takes=l=>typeof l.s.away==='function'?l.s.away(w.state):l.s.away||0
  function serve(f,l){
    // Handed over. Whoever finds no room to eat takes it along.
    const away=takes(l)
    l.list.splice(l.list.indexOf(f),1);const kind=away>=1?'bag':f.item?.in||'plate'
    f.p.hold=[plates[kind][0],...[f.p.usualHold].flat().filter(Boolean)];f.kind=kind
    const free=places.filter(q=>!q.by&&!q.out&&(!q.of||q.of.includes(l.s.id))&&kind!=='bag'&&(!order||q!==seat)&&w.off(...q.at)>.8)
    if(!free.length||w.dice()<away){off(f);return}
    free.sort((a,b)=>(hypot(a.at[0]-f.p.x,a.at[1]-f.p.z)+(a.table!==undefined&&a.table===mixed?-3:0))-(hypot(b.at[0]-f.p.x,b.at[1]-f.p.z)+(b.table!==undefined&&b.table===mixed?-3:0)))
    const q=free[0];mixed=q.table;q.by=f;f.spot=q;go(f,'carry',q.at,q.yaw);if(q.via)f.p.path.splice(-1,0,...q.via.map(a=>[...a]))
  }
  function settle(f){
    const {p,spot:q,kind}=f;p.path=null;p.x=q.at[0];p.z=q.at[1];p.yaw=q.yaw;p.face=q.yaw;p.y=q.y??w.ground(p.x,p.z);f.phase='eat';f.time=0;f.long=26+28*w.dice()
    p.hold=[plates[kind][q.seat||drink(kind)?1:0],...[p.usualHold].flat().filter(Boolean)];pose(p,drink(kind)?q.seat?'gbStooltalk':'gbSip':q.seat?q.rest||'gbStool':'gbEat');p.at=w.dice()*4
  }
  function off(f){
    const via=f.phase==='eat'&&f.spot?.via;if(f.spot){f.spot.by=null;f.spot=null}
    const {p}=f,r=w.pick(routes),end=w.dice()<.7?r[0]:r.at(-1);p.y=w.ground(p.x,p.z)
    if(f.kind!=='bag')p.hold=p.usualHold||null
    go(f,'leave',[end[0]+(w.dice()-.5)*1.4,end[1]]);if(via)p.path.unshift(...[...via].reverse().map(a=>[...a]))
  }
  const choose=fresh=>{const list=lines.filter(l=>on(l)&&(fresh||keeper(l))&&(l.s.guests?.(w.state)??1)>0);if(!list.length)return null;const load=l=>(l.list.length+.6)/(l.s.guests?.(w.state)??1)+w.dice()*.8;return list.sort((a,b)=>load(a)-load(b))[0]}
  function comes(fresh){
    const l=choose(fresh);if(!l||crowd.size>=w.limit||l.list.length>=(few?3:l.s.queue.length+(l.s.more||0)))return false
    const i=n++,item=w.pick(l.s.menu)
    if(fresh){
      // In the middle of it: some eat already, some wait.
      const kind=item.in||'plate',spot=i%3&&kind!=='bag'&&takes(l)<1?places.find(q=>!q.by&&!q.out&&(!q.of||q.of.includes(l.s.id))&&w.off(...q.at)>1.3):null
      if(spot){const p=body({x:spot.at[0],z:spot.at[1]},i);if(!p)return false;const f={p,item,kind,spot};spot.by=f;guests.push(f);settle(f);f.time=w.dice()*20;return true}
      const at=slot(l,l.list.length);if(w.off(...at)<.8)return false
      const p=body({x:at[0],z:at[1],yaw:faceOf(l,l.list.length)},i);if(!p)return false
      const f={p,item,phase:'queue',time:9,slot:l.list.length};p.face=p.yaw;guests.push(f);l.list.push(f);return true
    }
    const r=w.pick(routes),end=w.dice()<.75?r[0]:r.at(-1);if(!w.hidden(...end))return false
    const p=body({x:end[0]+(w.dice()-.5)*1.2,z:end[1]},i);if(!p)return false
    const f={p,item,slot:l.list.length};guests.push(f);l.list.push(f);go(f,'queue',slot(l,f.slot),faceOf(l,f.slot));return true
  }

  // ---- the player
  const before=()=>order?order.l.list.indexOf(order):0
  function shut(why){if(order){order.l.list.splice(order.l.list.indexOf(order),1);if(order.l.busy===order)order.l.busy=null;order=null;if(why)g.alert?.(why)}}
  function buy(l,item){
    g.living?.sheet?.close?.()
    if(order||plate||!on(l))return
    order={player:true,l,item,time:0};l.list.push(order);const k=before()
    w.voice?.stop?.();w.tell(l.s.lines.wait[0],l.s.vendor,13,{now:true})
    g.alert?.(k?k+(k===1?' person':' people')+' before you  ·  Stay near the counter':item.name+' is on its way  ·  Stay near the counter',3)
  }
  function menu(l){
    const {s}=l;w.voice?.stop?.();w.tell(s.lines.ask[0],s.vendor,13,{now:true})
    g.living?.sheet?.open?.(()=>({title:s.title,caption:s.caption,area:name,note:s.note,
      rows:s.menu.map((m,i)=>({id:'m'+i,label:m.name,description:g.cash<m.price?'You need '+taka(m.price):m.info,tag:taka(m.price),disabled:g.cash<m.price||!!order||!!plate})),
      foot:'You have '+taka(floor(g.cash))+'  ·  Pay when it is handed to you',act:row=>{const m=s.menu[+row.slice(1)];if(m&&g.cash>=m.price)buy(l,m)}}))
  }
  function hand(l){
    // Your turn. Money changes hands once, now.
    const {item}=order,{s}=l
    if(w.off(...s.counter)>5.5){if(order.time<34)return false;shut(s.short+' gave your order to somebody else  ·  Nothing paid');return true}
    if(g.cash<item.price){w.tell(s.lines.poor[0],s.vendor,13,{now:true});shut('Not enough cash  ·  '+taka(item.price));return true}
    g.cash-=item.price;g.saveWallet?.();plate={item,s,t:0,eating:false,packed:takes(l)>=1};shut()
    w.tell(s.lines.serve[0],s.vendor,13,{now:true});w.ring('clink',s.vendor,{reach:9,level:.35,y:1});g.alert?.('−'+taka(item.price)+'  ·  '+item.name+(plate.packed?'  ·  Packed for iftar':''),3);return true
  }
  function finish(text=''){
    const {item}=plate;plate=null;g.eatAt=null;treat(g,{price:0,heal:item.heal,sprint:item.sprint});g.eatAt=null
    g.alert?.(text+'+'+item.heal+' health  ·  Sprint '+item.sprint+' s',3)
  }
  // Gone with it: eaten on the way, or kept in the bag until sunset.
  function carry(){
    if(!plate.packed)return finish('You finish it on the way  ·  ')
    pack(g,plate.item);plate=null;g.alert?.('Your iftar stays in the bag until sunset',3)
  }
  const seated=()=>seatedAt(g,id)
  const stool=()=>{let best=null,d=1.35;for(const q of places)if(q.seat&&!q.by&&!q.npc&&(!q.free||q.free(w))){const e=w.off(...q.at);if(e<d&&abs((q.y??0)-(g.pos.y||0))<.8){d=e;best=q}}return best}
  function sit(q){seat=q;q.by='you';sitOn(w,id,{at:q.at,yaw:q.yaw,y:q.y,height:q.height??.4});if(plate&&!plate.packed)plate.eating=true}
  function rise(){if(seat)seat.by=null;seat=null;riseFrom(g);if(plate)plate.eating=false}
  function nearStall(){let best=null,d=2.1;for(const l of lines)if(on(l)&&keeper(l)){const e=min(w.off(...l.s.counter),w.off(...slot(l,min(l.list.length,l.s.queue.length-1)))+.2);if(e<d){d=e;best=l}}return best}

  function eat(dt){
    if(!plate)return
    // The sun is down: what was packed may be opened.
    if(plate.packed&&!(g.clock.ramadan&&g.clock.minute>300&&g.clock.minute<(g.clock.sunset??1080))){plate.packed=false;if(seated())plate.eating=true;else g.alert?.('Sunset  ·  Time to open your iftar',3)}
    if(!plate.eating){if(w.near>16)carry();return}
    const k=floor(plate.t/biteTime)
    if(plate.t===0||k!==floor((plate.t-dt)/biteTime))if(k<bites)g.eatAt=g.time
    plate.t+=dt;if(plate.t>=bites*biteTime)finish()
  }
  function queue(l,dt){
    if(!on(l)){if(order?.l===l)shut(l.s.short+' has shut  ·  Nothing paid');for(const f of [...l.list])if(f.p){l.list.splice(l.list.indexOf(f),1);off(f)}l.busy=null;return}
    const f=l.list[0];if(!f)return
    if(f.player){
      f.time+=dt;l.time+=dt
      if(l.busy!==f){l.busy=f;l.time=0;f.time=0}
      if(l.time>l.s.seconds&&hand(l))l.busy=null
      return
    }
    if(!f.ready)return
    if(l.busy!==f){l.busy=f;l.time=0}
    if((l.time+=dt)>l.s.seconds*(.8+.5*((n*.37)%1))&&keeper(l)){l.busy=null;serve(f,l)}
  }
  let over=0
  const lasts=(f,dt)=>{if(lines.some(on)){over=0;return true}over+=dt;if(over>.5){over=0;off(f);return false}return true}
  function step(f,dt){
    const {p}=f;f.time+=dt
    const there=w.walk(p,dt,f.phase==='carry'?1.02:1.24);aside(w,p,dt)
    if(f.phase!=='eat')p.y+=(w.ground(p.x,p.z,p.y)-p.y)*min(1,dt*8)
    if(f.phase==='queue'){
      const l=lines.find(l=>l.list.includes(f)),i=l?l.list.indexOf(f):-1
      if(!l){off(f);return}
      // Still on the way: only the end of it is another one.
      if(i!==f.slot){f.slot=i;const to=slot(l,i);if(p.path?.length>1)p.path[p.path.length-1]=to;else{if(!p.talks)free(p);p.path=[to]}p.face=faceOf(l,i)}
      f.ready=there
      if(there&&!p.settled)pose(p,i?['idle','gbPhone','talk','listen','idle'][(f.mood??=floor(w.dice()*5))]:'idle')
      if(there&&!i&&p.usual!=='idle')pose(p,'idle')
    }else if(f.phase==='carry'){if(there)settle(f)}
    else if(f.phase==='eat'){
      // Rain, or the last stall shuts: they take their plates and go.
      if(!lasts(f,dt))return
      if(f.time>f.long&&!f.full){f.full=true;p.hold=p.usualHold||null;pose(p,f.spot.seat?f.spot.talk||'gbStooltalk':w.dice()<.5?'talk':'laugh');f.long+=6+14*w.dice()}
      else if(f.full&&f.time>f.long)off(f)
    }else if(f.phase==='leave'&&(there||w.hidden(p.x,p.z)&&f.time>6))
      if(w.hidden(p.x,p.z)||f.time>70)gone(f);else if(!p.settled)pose(p,'gbPhone')
  }
  function clear(){for(const f of [...guests])gone(f);for(const l of lines){l.list=l.list.filter(f=>f.player);l.busy=null;l.time=0}}
  return {guests,lines,places,get order(){return order},get plate(){return plate},menu:i=>menu(lines[i]),buy:(i,k)=>buy(lines[i],stalls[i].menu[k]),
    set(){clear();if(order&&!on(order.l))shut(order.l.s.short+' has shut  ·  Nothing paid');const k=want(w.state,few);for(let i=0;i<k*2&&guests.length<k;i++)comes(true)},
    update(dt){
      if(seat&&!seated()){seat.by=null;seat=null;if(plate)plate.eating=false}
      // They shut, or carry the stools away in the rain: up you get.
      if(seat?.free&&!seat.free(w)){rise();g.alert?.('They are putting the seats away',2.4)}
      if(crowd.ready){
        if((tick-=dt)<=0){
          tick=1.1+1.6*w.dice();const k=want(w.state,few),here=guests.filter(f=>f.phase!=='leave')
          // More people eat than wait, or it would be a place full of queues.
          if(here.length<k&&here.filter(f=>f.phase==='queue').length<max(2,k*.46))comes()
        }
        for(const l of lines)queue(l,dt)
        for(const f of [...guests])step(f,dt)
      }
      eat(dt)
    },
    folk(role){return role==='eater'?guests.find(f=>f.phase==='eat')?.p:guests.find(f=>f.p.role===role&&f.phase!=='leave'&&f.phase!=='carry')?.p||null},
    prompt(){
      if(g.seat)return
      const q=plate&&!plate.eating||!plate?stool():null,l=!plate&&nearStall()
      if(plate){if(plate.eating)return;if(plate.packed)return q&&['E',q.label||'Sit down'];return q?['E','Sit down and eat']:['E',plate.item.in==='bag'?'Open the bag and eat':drink(plate.item.in)?'Drink it here':'Eat standing up']}
      if(order)return l===order.l||w.off(...order.l.s.counter)<3?['E','Step out of the queue · '+(before()?before()+' before you':'You are next')]:undefined
      if(l)return ['E',l.s.prompt]
      if(q)return ['E',q.label||'Sit down']
    },
    interact(){
      if(g.seat)return
      const q=stool(),l=!plate&&nearStall()
      if(plate){if(q)sit(q);else if(!plate.packed)plate.eating=true;return}
      if(order){shut('You step out of the queue  ·  Nothing paid');return}
      if(l)return menu(l)
      if(q)sit(q)
    },
    input(code){if(!seated())return false;if(leave.includes(code)){rise();return true}return false},
    get help(){return seated()?'Drag  Look round   ·   E  Stand up':plate&&!plate.eating?plate.item.name+(plate.packed?' packed for iftar':' in your hand'):order?(before()?before()+' before you at '+order.l.s.short:'You are next at '+order.l.s.short):undefined},
    get seated(){return seated()},
    dispose(){if(plate)carry();if(order)order=null;clear();if(seated())riseFrom(g);seat=null}
  }
}
