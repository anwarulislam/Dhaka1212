// Outside the gate of TSC: ফুচকা with a queue, tea under a tin roof, and
// friends who talk whether or not anybody listens. Everything stands on the
// pavement of du-plan.js, in the frame of the plot (u west, v north). The
// lawn behind the gate is in tsc-lawn.js and shares these people.
import * as T from 'three'
import {food} from './para-life.js'
import {cart,forecourt,inStall,pavementAt,tong} from './du-plan.js'
import {stallSteps} from './tsc-stalls.js'
import {complete} from './build-ahead.js'
import {hashOf} from './hall-crowd.js'
import {P,createPose,grass,sit,stand} from './hall-poses.js'
import {rigPose} from './flashmob-dancer.js'
import {dyes} from './flashmob-crowd.js'
import {createCrowd,moves} from './street-crowd.js'
import {walk,yawOf} from './street-flow.js'
import {canteenOpen} from './election-roster.js'
import {createStreetSound} from './living-sound.js'
import {circles,createLawn,holds,clips as onLawn} from './tsc-lawn.js'
import * as lines from './tsc-lines.js'

const {abs,min,max,hypot,sin,PI}=Math,TAU=PI*2
const {adda:talks,queue:chatter,stall:mama,tea:teaMan}=lines
const [,fuchkaBn,,price,heal,sprint]=food.find(f=>f[0]==='fuchka')
const [,,,teaPrice,teaHeal,teaSprint]=food.find(f=>f[0]==='chai')
export const hours={food:[720,1330],tea:[420,1390]}  // 12:00–22:10 and 7:00–23:10
const heat=[['কম','A little'],['মাঝারি','Medium'],['বেশি','Hot']],sour=[['কম','A little'],['মাঝারি','Medium'],['বেশি','Extra']]
const serving=4.6,strolling=9.5,bites=5,biteTime=3.4  // he hurries for a waiting visitor
const brewing=4                                       // seconds until the tea is poured
// What people say in the line and over their plates, two and two.
const pairs=list=>(list||[]).reduce((out,l,i)=>{i%2?out.at(-1).lines.push(l):out.push({lines:[l]});return out},[])
const inLine=pairs(chatter.chat)
const overPlates=[...pairs(chatter.eat),...chatter.extra?.length&&mama.extra?.length?[{lines:[chatter.extra[0],mama.extra[0]]}]:[]]
const face=([a,b],[c,d])=>yawOf(c-a,d-b)              // yaw to look from one point at another
const gateway=[1.5,31.5]
const open=(clock,[from,to])=>{
  const m=clock.minute
  // In Ramadan nobody sells food here before the fast is broken.
  return clock.ramadan?m>=(clock.sunset??1080)&&m<1400:m>=from&&m<to
}
// Hands over the tray, the head between the work and whoever is waiting.
const cook=speaks=>({seconds:4.83,frames:32,act:speaks?(u,t)=>u.talk?.(.35+.3*sin(t*17)*sin(t*7),t):undefined,pose(p,k){
  const beat=k*TAU*2
  stand(p)
  p[P.chest]=-.13;p[P.head]=-.17+.12*sin(k*TAU);p[P.head+1]=.16*sin(k*TAU+1)
  p[P.handL]=-.16;p[P.handL+1]=1.06;p[P.handL+2]=-.43
  p[P.handR]=.17+.12*sin(beat*.5);p[P.handR+1]=1.1+.07*abs(sin(beat));p[P.handR+2]=-.42-.08*sin(beat*.5)
  p[P.curl]=.6
}})
const clips={idle:moves.idle,walk:moves.walk,talk:moves.talk,tea:moves.tea,eat:moves.eat,sit:{seconds:6,frames:12,pose:p=>{sit(p)}},
  chat:{seconds:7,frames:42,act(u,t){u.tea(t,1);u.talk?.(.4+.3*sin(t*17)*sin(t*7),t)}},cook:cook(false),call:cook(true)}
Object.assign(clips,onLawn)
const work=['cook','call'],learn=Object.keys(clips).filter(k=>!work.includes(k))
// The two vendors first, then students in clothes that take any colour.
const cooks=[13,9].map(body=>({body,campus:true,only:work}))
// Women and men by turns, so that a voice finds a face that fits.
const students=[[4],[3],[11,2],[10],[8],[6,2]].map(([body,cut])=>({body,campus:true,cut,only:learn})),women=new Set([4,8,11])
// How many people are out, by hour, weather and what the player can draw.
export function crowdOutside(clock,quality){
  const busy=clock.minute>930&&clock.minute<1260,few=quality==='Performance'
  if(clock.rain)return {queue:0,eaters:0,adda:few?2:4}
  return {queue:few?1:busy?3:2,eaters:few?1:busy?3:2,adda:few?3:5}
}

export function createAdda(g,scene,site,{voice,cam}){
  const plot=new T.Group(),bodies={},line=[],guests=[],sound=createStreetSound(g,{channels:3})
  plot.name='TSC adda'
  let stalls=null,crowd=null,noises=null,awake=false,build=0,plan=null,serve=0,served=0,n=0,paid=0
  let settled=false,order=null,plate=null,cup=null,talk=null,talkAt=0,idle=6,called=0,hailed=8,join=0,started=0,coming=0,nudged=20,voted=false,floorPose=null,floorOf=null
  const local=()=>site.local(g.pos.x,g.pos.z)
  const reachOf=([u,v])=>{const [a,b]=local();return hypot(a-u,b-v)}
  const at=([u,v],reach=15)=>{const p=site.world([u,v]);return {x:p.x,z:p.z,reach}}
  const pick=(list,k=n++)=>list?.length?list[(k*7+g.clock.ordinal)%list.length]:null
  const say=(list,where,options)=>voice.say(pick(list),at(where),options)
  const seated=()=>!!g.seat?.adda
  // Both stalls stand on the raised pavement. The drive between them and
  // everything beyond the gate is lower.
  const flat=(u,v)=>pavementAt(u,v)-forecourt.y

  const place=([x,z],yaw=0)=>({x,y:flat(x,z),z,yaw})
  function student(k,spot,rest,yaw=0,kind){
    const h=hashOf('adda'+k+g.clock.ordinal),known=crowd.kinds-cooks.length
    return known>0?crowd.add({...place(spot,yaw),kind:cooks.length+(kind??h)%known,seed:h%9973,dye:dyes[(h>>>5)%dyes.length],rest}):null
  }
  const lawn=createLawn(g,site,plot,{student,flat,cam,sound,voice})
  const vendor=(kind,stall,dye)=>crowd.kinds>kind?crowd.add({...place(stall.vendor,face(stall.vendor,[stall.u,stall.v])),kind,dye,rest:'cook'}):null
  function grow(){
    const {queue,eaters,adda}=plan
    if(!bodies.food&&open(g.clock,hours.food)){bodies.food=vendor(0,cart,0xd8cdb4);return}
    if(!bodies.tea&&open(g.clock,hours.tea)){bodies.tea=vendor(1,tong,0x8a9aa8);return}
    if(crowd.kinds<=cooks.length)return
    const circle=guests.filter(q=>q.kind==='adda'),plates=guests.filter(q=>q.kind==='eat')
    if(bodies.tea&&circle.length<min(adda,tong.stools.length-1)){
      const i=[0,1,2,3,4].find(k=>!circle.some(q=>q.i===k)),s=tong.stools[i]
      const p=student('t'+i,s,'tea',face(s,middle),i)
      if(p)guests.push({kind:'adda',i,p,spot:s});return
    }
    if(!bodies.food)return
    if(plates.length>=min(eaters,3))settled=true
    if(!settled&&plates.length<min(eaters,3)){
      const i=[0,1,2].find(k=>!plates.some(q=>q.i===k))
      if(i!==undefined){const p=student('f'+i,cart.stools[i],'eat',face(cart.stools[i],cart.circle));if(p)seatEater(p,i,9*i);return}
    }
    // The first ones are simply there. After that they come across the lawn.
    if((join-=.12)<0&&line.filter(q=>q.p).length+coming<queue&&guests.length+line.length<(g.settings.quality==='Performance'?7:14)){
      if(started<3){
        const p=student('q'+n++,gateway,'idle')
        if(p){line.push({p});shuffle();started++}
      }else{
        join=5+n%3*2
        if(lawn.visitor(p=>{coming=max(0,coming-1);if(bodies.food&&!g.clock.rain){p.hold=null;line.push({p});shuffle()}else lawn.take(p)}))coming++
      }
    }
  }
  const middle=tong.circle
  function seatEater(p,i,since=0){
    guests.push({kind:'eat',i,p,spot:cart.stools[i],t:since,until:34+(p.seed+n)%17})
  }
  // Everybody in the queue moves up. The player keeps a place in it too.
  function shuffle(){
    for(const [i,q] of line.entries()){
      if(!q.p)continue
      if(q.place===i)continue
      const s=cart.queue[min(i,cart.queue.length-1)]
      q.place=i;q.at=[s[0]-(i>3?.7*(i-3):0),s[1]]
      q.p.path=[q.at];q.p.face=i?face(s,cart.queue[i-1]):face(s,[cart.u,cart.v])
    }
  }
  function leave(p){
    p.path=[[7.4,35.6],gateway];p.face=null;p.rest='idle'
    guests.push({kind:'gone',p})
  }

  function serveQueue(dt){
    if(!bodies.food||!line.length)return
    const first=line[0]
    if(first.p?.path)return
    // Every third one can be heard ordering, and gets a word with the plate.
    if(first.p&&!first.asked){
      first.asked=true
      const own=chatter.order?.filter(l=>!!l.female===women.has(first.p.data.body))
      if(served%3===0&&own?.length&&reachOf(cart.queue[0])<10&&!voice.busy&&!talk)voice.say(pick(own),at([first.p.x,first.p.z],13))
    }
    if((serve+=dt)<(order?serving:strolling))return
    if(first.p){
      serve=0;line.shift();served++
      if(reachOf([cart.u,cart.v])<12&&served%3===1)say(mama.serve,cart.vendor)
      // With no stool free, people take their plate to the lawn.
      const i=[0,1,2].find(k=>!guests.some(q=>q.kind==='eat'&&q.i===k)),s=cart.stools[i]
      if(!s){leave(first.p);return shuffle()}
      guests.push({kind:'eat',i,p:first.p,spot:s,t:-1.5,until:32+(first.p.seed+n)%17})
      first.p.path=[[12.3,35.4],[s[0]+(s[0]-cart.circle[0])*.5,s[1]+(s[1]-cart.circle[1])*.5],[s[0],s[1]]];first.p.face=face(s,cart.circle)
      shuffle()
      return
    }
    // The player's plate. Money changes hands once, now.
    serve=0;line.shift();shuffle()
    const wish=order;order=null
    if(reachOf([cart.u,cart.v])>7)return g.alert('Mama gave your plate to somebody else  ·  Nothing paid')
    if(g.cash<price){say(mama.poor,cart.vendor,{now:true});return g.alert('Not enough cash  ·  ৳'+price)}
    g.cash-=price;g.saveWallet?.()
    plate={...wish,t:0,eating:false}
    say(paid++%2&&mama.change?.length?mama.change:mama.serve,cart.vendor,{now:true})
    g.alert('−৳'+price+'  ·  '+fuchkaBn+'  ·  Sit down with the others',3)
  }

  function menu(){
    const wish={hot:1,sour:1}
    const page=()=>({
      title:'ফুচকা',caption:'TSC gate',area:'মামার ভ্যান',note:line.length?line.length+(line.length===1?' person':' people')+' before you':'No queue',
      rows:[...heat.map(([bn,en],i)=>({id:'hot'+i,label:'ঝাল '+bn,description:en+' chilli',tag:wish.hot===i?'✓':'',pressed:wish.hot===i})),
        ...sour.map(([bn,en],i)=>({id:'sour'+i,label:'টক '+bn,description:en+' tamarind water',tag:wish.sour===i?'✓':'',pressed:wish.sour===i})),
        {id:'buy',label:'এক প্লেট দেন',description:g.cash<price?'You need ৳'+price:'Pay when you get the plate',tag:'৳'+price,disabled:g.cash<price||!!order}],
      foot:'+'+heal+' health · Sprint '+sprint+' s',
      act(id){
        const [,key,v]=/^(hot|sour)(\d)$/.exec(id)||[]
        if(key)wish[key]=+v
        if(id!=='buy'||order)return
        order=wish;line.push({player:true})
        g.living.sheet.close()
        const ahead=line.length-1
        g.alert(ahead?ahead+(ahead===1?' student is':' students are')+' before you  ·  Wait by the van':'Mama is making your plate',3)
        say(mama.order,cart.vendor)
      }
    })
    g.living.sheet.open(page)
    say(mama.ask,cart.vendor)
  }
  function takeSeat(stool,height,kind,hub=kind==='tea'?middle:cart.circle){
    // The body waits half a step behind the stool.
    const out=1/hypot(stool[0]-hub[0],stool[1]-hub[1])
    const p=site.world(stool),back=site.world([0,1].map(k=>stool[k]+(stool[k]-hub[k])*out*.62))
    g.seat={bench:true,living:true,adda:kind,x:p.x,y:kind==='lawn'?0:forecourt.y,z:p.z,yaw:site.yaw+face(stool,hub),height,start:g.time}
    g.pos.set(back.x,g.landmarks.height(back.x,back.z)??g.pos.y,back.z);g.yaw=g.camYaw=g.seat.yaw;g.speed=0;g.clearKeys?.()
  }
  function finishPlate(before=''){
    const hot=plate.hot===2
    g.health=min(100,(g.health??100)+heal-(hot?8:0));g.energyUntil=max(g.energyUntil||0,g.time+sprint+(hot?60:0))
    const book=g.ledger?.living
    if(book)book.treats++
    plate=null;g.saveWallet?.()
    g.alert(before+'+'+(heal-(hot?8:0))+' health  ·  Sprint '+(sprint+(hot?60:0))+' s'+(hot?'  ·  উফ, ঝাল!':''),3)
  }
  function drink(){
    if(g.cash<teaPrice){say(teaMan.poor||teaMan.call,tong.vendor,{now:true});return g.alert('Not enough cash  ·  ৳'+teaPrice)}
    g.cash-=teaPrice;g.saveWallet?.()
    // Water that boils takes its time: a word first, then the glass.
    const first=[...teaMan.wait||[],...teaMan.ask||[]]
    cup={t:first.length?-brewing:0,served:!first.length};takeSeat(tong.stools[5],.45,'tea')
    say(first.length?first:teaMan.serve,tong.vendor)
    g.alert('−৳'+teaPrice+'  ·  দুধ চা  ·  Stay as long as you like',3)
  }
  // Once for every glass: when it is empty, or when somebody gets up earlier.
  function finishCup(){
    if(!cup||cup.done)return
    cup.done=true;g.health=min(100,(g.health??100)+teaHeal);g.energyUntil=max(g.energyUntil||0,g.time+teaSprint)
    if(g.ledger?.living)g.ledger.living.treats++
    g.saveWallet?.();g.alert('+'+teaHeal+' health  ·  Sprint '+teaSprint+' s')
  }
  function rise(){
    if(!seated())return
    g.seat=null;g.eatAt=null;g.clearKeys?.()
    if(plate?.eating)plate.eating=false
    finishCup();cup=null
  }

  const front=(plan,z)=>[plan.u+Math.sin(plan.yaw)*z,plan.v+Math.cos(plan.yaw)*z]
  const nearFood=()=>!plate&&bodies.food&&min(reachOf(cart.queue[0]),reachOf(front(cart,1)))<1.75
  const nearTea=()=>!plate&&bodies.tea&&min(reachOf(front(tong,1.3)),reachOf(tong.stools[5]))<1.5
  const room=()=>!g.clock.rain&&lawn.free()
  // With a plate in the hand everything else still works. Eating it standing
  // up is offered where there is nothing better to do, and not in the hall.
  const spare=()=>awake&&!!plate&&!plate.eating&&!within&&!g.seat&&!(g.heat>0)&&!g.knockedOut
  function prompt(){
    if(!awake)return null
    if(seated())return ['E','Stand up']
    if(g.seat||g.heat>0||g.knockedOut)return null
    if(plate&&reachOf(cart.stools[3])<3.4)return ['E','Sit down and eat']
    if(nearFood())return order?['E','Your plate is coming']:['E','Order ফুচকা  ·  ৳'+price]
    if(nearTea())return ['E','Sit down for tea  ·  ৳'+teaPrice]
    if(lawn.nearBills())return ['E','Take a handbill']
    return room()?['E','Sit with them on the grass']:null
  }
  function interact(){
    if(seated())return rise()
    if(plate&&reachOf(cart.stools[3])<3.4){plate.eating=true;takeSeat(cart.stools[3],.45,'food');return say(chatter.welcome,cart.stools[1])}
    if(nearFood()){
      if(!order)return menu()
      const ahead=line.findIndex(q=>q.player)
      // His line speaks of two people.
      if(ahead===2)say(mama.wait,cart.vendor)
      return g.alert(ahead?ahead+' before you':'Mama is making your plate')
    }
    if(nearTea())return drink()
    if(lawn.nearBills()){lawn.give();return handbill?.()}
    const c=room()
    if(c){if(plate)plate.eating=true;takeSeat(c.seats[0],0,'lawn',c.at);const l=pick(lines.scoot);if(l)voice.say(l,at(c.seats[1]))}
  }
  function input(code){
    if(!seated())return false
    if(['KeyE','KeyY','KeyW','KeyA','KeyS','KeyD','Space'].includes(code)){rise();return true}
    return false
  }

  // Overheard: one conversation at a time, only while somebody is close. It
  // belongs to the nearest circle, on the stools or on the grass.
  function overhear(dt){
    if(talk){
      if(reachOf(talk.at)>17){talk=null;voice.stop();return}
      if(!voice.busy){
        const l=talk.lines[talkAt++]
        if(!l){talk=null;idle=9;return}
        talk.speaker=l.stall?bodies[l.stall]:talk.cast.get(l.who);voice.say(l,at(talk.speaker?[talk.speaker.x,talk.speaker.z]:talk.at,14))
      }
      return
    }
    if(voice.busy)return
    const rings=[{at:middle,people:guests.filter(q=>q.kind==='adda'&&!q.p.path).map(q=>q.p)},...lawn.rings(),
      {at:cart.queue[1],near:6,talks:inLine,people:line.filter(q=>q.p&&!q.p.path).map(q=>q.p)},
      {at:cart.circle,near:6,talks:overPlates,people:guests.filter(q=>q.kind==='eat'&&!q.p.path).map(q=>q.p)}]
    const near=rings.filter(r=>r.people.length>1&&(!r.talks||r.talks.length)).map(r=>[reachOf(r.at),r]).sort((a,b)=>a[0]-b[0])[0]
    if(!near||near[0]>(near[1].near||10))return
    if((idle-=dt)<0){
      talk={...pick(near[1].talks||talks),at:near[1].at,floor:near[1].floor,cast:new Map()};talkAt=0
      const left=[...near[1].people]
      for(const l of talk.lines||[])if(!l.stall&&!talk.cast.has(l.who)){
        const i=max(0,left.findIndex(p=>women.has(p.data.body)===!!l.female))
        talk.cast.set(l.who,left.length?left.splice(i,1)[0]:near[1].people[0])
      }
      if(!talk.lines)talk=null
      return
    }
    // A friend on the grass has seen the board, or the length of the queue.
    const tips=lines.nudge
    if(tips&&near[1].floor&&near[0]<6&&(nudged-=dt)<0&&idle>5){
      const {slot,next}=now||{},soon=next&&(next.start-g.clock.minute)<14,food=bodies.food&&line.length<2&&!order&&!plate
      // On the days of the campus election the friend has heard of that first.
      const vote=lines.nudge[g.election?.state?.phase],told=vote?.length&&canteenOpen(g.clock)&&(voted=!voted)
      const tip=told?g.election.state.phase:slot&&slot.item.kind!=='changeover'||soon?'hall':food?'stall':canteenOpen(g.clock)?'madhu':null
      nudged=90;if(tip)say(tips[tip],near[1].at)
    }
  }

  // Everyone keeps doing something: stirring, eating, sipping, waiting. The
  // crowd does the moving, here is only who does what next.
  function animate(dt){
    const l=voice.speaking
    for(const [key,p] of Object.entries(bodies))if(p){
      p.rest=l&&l.stall===key?'call':'cook'
      p.rate=key==='tea'||line.length||p.rest==='call'?1:.35
    }
    for(const q of line)if(q.p){
      if(walk(q.p,dt))q.p.rest=talk?.speaker===q.p&&l?'talk':'idle'
      q.p.y=flat(q.p.x,q.p.z)
    }
    for(let i=guests.length;i--;){
      const q=guests[i],{p}=q,there=walk(p,dt)
      p.y=flat(p.x,p.z)
      if(q.kind==='gone'){if(there){guests.splice(i,1);lawn.take(p)}continue}
      if(!there)continue
      if(q.kind==='adda'){p.rest=talk?.speaker===p&&l?'chat':'tea';continue}
      q.t+=dt;p.rest=q.t<0?'sit':'eat'
      if(q.t>q.until&&(line.some(o=>o.p)||guests.filter(o=>o.kind==='eat').length>plan.eaters)){guests.splice(i,1);leave(p)}
    }
    lawn.update(dt,{state:now,within,speaker:talk?.floor?l&&talk.speaker||null:undefined})
    if(!within)crowd.update(dt)
  }
  function eating(dt){
    if(!plate?.eating)return
    if(plate.t===0||Math.floor(plate.t/biteTime)!==Math.floor((plate.t-dt)/biteTime)){
      const bite=Math.floor(plate.t/biteTime)
      if(bite<bites)g.eatAt=g.time
      if(bite===2&&seated())say(plate.hot===2?chatter.hot:chatter.eat,cart.stools[2])
    }
    plate.t+=dt
    if(plate.t>=bites*biteTime)finishPlate()
  }

  function clear(){
    for(const k of Object.keys(bodies))delete bodies[k]
    crowd?.clear()
    line.length=guests.length=0;started=coming=0;settled=false;lawn.clear()
    if(seated())rise()
    order=plate=cup=talk=null
  }
  // Everything out here is made one piece a frame while the visitor comes
  // closer. A release in the middle of it takes away what is there.
  function* wake(){
    stalls=yield* stallSteps(scene,site,price)
    stalls.ground(forecourt.y)
    const p=site.world([0,0]);plot.position.set(p.x,forecourt.y,p.z);plot.rotation.y=site.yaw;scene.add(plot);yield
    const few=g.settings.quality==='Performance'
    crowd=createCrowd(g,plot,cam,{name:'TSC adda',kinds:[...cooks,...(few?students.slice(0,4):students)],clips,holds:holds(),room:few?20:48,range:95});yield
    yield* lawn.wake(crowd)
    const from=([u,v])=>{const w=site.world([u,v]);return {x:w.x,z:w.z}}
    noises=[sound.place({kind:'kettle',...from(tong.vendor),reach:7,level:.55}),sound.place({kind:'spoon',...from(tong.circle),reach:9,level:.4}),sound.place({kind:'frying',...from(cart.vendor),reach:7,level:.3})]
    awake=true
  }
  function release(){
    if(!stalls)return
    // It is paid for, so nobody loses it by walking off.
    if(plate)finishPlate('You finish your ফুচকা on the way  ·  ')
    awake=false;clear();lawn.release();voice.stop();crowd?.dispose();crowd=null
    for(const s of noises||[])s.end()
    noises=null;stalls.dispose();stalls=null;plot.removeFromParent()
  }
  let now=null,within=false,handbill=null
  function update(dt,hall={}){
    now=hall.state||null;within=!!hall.within;handbill=hall.bill
    if(!awake)complete(wake())
    plan=crowdOutside(g.clock,g.settings.quality)
    stalls.light(g.clock.dark>.35)
    const d=reachOf([0,34])
    plot.visible=stalls.root.visible=d<95
    if(!plot.visible)return
    crowd.prepare(d<40)
    // At closing time the people leave and the van stays under its umbrella.
    for(const [key,span] of [['food',hours.food],['tea',hours.tea]])if(bodies[key]&&!open(g.clock,span)){
      const [bye,where]=key==='food'?[mama.close,cart.vendor]:[teaMan.close,tong.vendor]
      if(bye?.length&&reachOf(where)<13)say(bye,where,{now:true})
      crowd.remove(bodies[key]);delete bodies[key]
      for(let i=guests.length;i--;)if(guests[i].kind===(key==='food'?'eat':'adda')){const {p}=guests[i];guests.splice(i,1);leave(p)}
      if(key==='food'){for(const q of line.splice(0))if(q.p)leave(q.p);if(order){order=null;g.alert('The stall is closing  ·  Nothing paid')}}
    }
    if(plan.queue===0&&line.some(q=>q.p)){for(const q of line.splice(0))if(q.p)leave(q.p);else line.push(q)}
    for(let i=guests.length;i--;)if(guests[i].kind==='eat'&&!guests[i].p.path&&!plan.eaters){const {p}=guests[i];guests.splice(i,1);leave(p)}
    if((build-=dt)<=0){build=.12;grow()}
    serveQueue(dt);eating(dt);overhear(dt)
    if(cup&&!cup.served&&seated()&&cup.t>=0){cup.served=true;say(teaMan.serve,tong.vendor)}
    if(cup&&seated()&&(cup.t+=dt)>26)finishCup()
    if(!seated()&&cup){finishCup();cup=null}
    // He calls out now and then to people who pass.
    if(bodies.food&&(called-=dt)<0&&reachOf([cart.u,cart.v])<13&&!voice.busy&&!talk){called=38+n%5*4;say(plan.queue?mama.call:mama.rain||mama.call,cart.vendor)}
    if(bodies.tea&&(hailed-=dt)<0&&reachOf([tong.u,tong.v])<9&&!voice.busy&&!talk&&!cup){hailed=46+n%5*5;say(g.clock.rain&&teaMan.rain||teaMan.call,tong.vendor)}
    animate(dt)
    noises[0].on=!!bodies.tea;noises[1].on=!!bodies.tea&&guests.some(q=>q.kind==='adda');noises[2].on=!!bodies.food
    sound.update(dt)
  }
  const circle=([u,v],r,a,b)=>hypot(a-u,b-v)<r
  return {wake,update,release,prompt,interact,input,
    // The glass in the player's own hand.
    camera(cam,tilt,actor){
      if(!seated()||!actor?.visible)return
      if(cup&&cup.t>=0)actor.userData.tea?.(cup.t%16,0)
      if(g.seat.adda!=='lawn')return
      if(floorOf!==actor){floorOf=actor;floorPose={rig:rigPose(actor),pose:createPose()}}
      floorPose.rig(grass(floorPose.pose,g.time*.9),1)
      if(g.photo?.active||g.settings.camera==='First person')return
      // Down on the grass with the others, over the visitor's shoulder.
      const p=g.seat,s=sin(g.camYaw),c=Math.cos(g.camYaw),far=cam.aspect<1?3.4:2.3
      cam.position.set(p.x+s*far+c*.5,1.4+.8*max(0,tilt),p.z+c*far-s*.5)
      cam.lookAt(p.x-s*1.2,.58-1.4*tilt,p.z-c*1.2);cam.updateMatrixWorld()
    },
    blocked(x,z){
      if(!awake)return false
      const [a,b]=site.local(x,z)
      return inStall(cart,a,b,.27)||inStall(tong,a,b,.27)||
        circle(cart.vendor,.5,a,b)||circle(tong.vendor,.5,a,b)||guests.some(q=>!q.p.path&&q.spot&&circle(q.spot,.46,a,b))||
        line.some(q=>q.p&&!q.p.path&&circle([q.p.x,q.p.z],.36,a,b))||lawn.blocked(a,b)
    },
    reset(){plate=null;release();served=0;called=0},
    leftover:()=>spare()?['E','Eat standing up']:null,eat(){if(spare())plate.eating=true},
    get help(){return seated()?'E  Stand up':plate&&!plate.eating?'ফুচকা in your hand':null},
    lawn,get people(){return {queue:line.length,guests:guests.length,order,plate,cup,talk,crowd:crowd?.people||[]}}}
}
