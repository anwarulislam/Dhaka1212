// Outside the gate of TSC: ফুচকা with a queue, tea under a tin roof, and
// friends who talk whether or not anybody listens. Everything stands on the
// pavement of du-plan.js, in the frame of the plot (u west, v north).
import * as T from 'three'
import {food} from './para-life.js'
import {cart,forecourt,inStall,pavementAt,tong} from './du-plan.js'
import {createStalls} from './tsc-stalls.js'
import {createPerson,hashOf} from './hall-crowd.js'
import {P,sit,stand} from './hall-poses.js'
import {dyes} from './flashmob-crowd.js'
import {adda as talks,queue as chatter,stall as mama,tea as teaMan} from './tsc-lines.js'

const {min,max,hypot,sin,PI}=Math
const [,fuchkaBn,,price,heal,sprint]=food.find(f=>f[0]==='fuchka')
const [,,,teaPrice,teaHeal,teaSprint]=food.find(f=>f[0]==='chai')
export const hours={food:[720,1330],tea:[420,1390]}  // 12:00–22:10 and 7:00–23:10
const heat=[['কম','A little'],['মাঝারি','Medium'],['বেশি','Hot']],sour=[['কম','A little'],['মাঝারি','Medium'],['বেশি','Extra']]
const serving=4.6,strolling=9.5,bites=5,biteTime=3.4  // he hurries for a waiting visitor
const face=([a,b],[c,d])=>Math.atan2(a-c,b-d)         // yaw to look from one point at another
const gateway=[1.5,31.5],away=[2,14]
const open=(clock,[from,to])=>{
  const m=clock.minute
  // In Ramadan the stalls light their fires for iftar.
  return clock.ramadan?m>=1000&&m<1400:m>=from&&m<to
}
// How many people are out, by hour, weather and what the player can draw.
export function crowdOutside(clock,quality){
  const busy=clock.minute>930&&clock.minute<1260,few=quality==='Performance'
  if(clock.rain)return {queue:0,eaters:0,adda:few?2:4}
  return {queue:few?1:busy?3:2,eaters:few?1:busy?3:2,adda:few?3:5}
}

export function createAdda(g,scene,site,{voice,now}){
  const plot=new T.Group(),bodies={},line=[],guests=[]
  plot.name='TSC adda'
  let stalls=null,awake=false,build=0,plan=null,serve=0,served=0,n=0
  let order=null,plate=null,cup=null,talk=null,talkAt=0,idle=6,called=0,join=0,started=0
  const local=()=>site.local(g.pos.x,g.pos.z)
  const reachOf=([u,v])=>{const [a,b]=local();return hypot(a-u,b-v)}
  const at=([u,v],reach=15)=>{const p=site.world([u,v]);return {x:p.x,z:p.z,reach}}
  const pick=(list,k=n++)=>list?.length?list[(k*7+g.clock.ordinal)%list.length]:null
  const say=(list,where,options)=>voice.say(pick(list),at(where),options)
  const seated=()=>!!g.seat?.adda
  // Both stalls stand on the raised pavement. The drive between them and
  // everything beyond the gate is lower.
  const flat=(u,v)=>pavementAt(u,v)-forecourt.y

  // One body at a time, like everywhere else. Vendors come first.
  const women=[4,8,11,7],men=[3,6,10]
  const student=k=>{const h=hashOf('adda'+k+g.clock.ordinal);return [h%5<3?women[h%4]:men[h%3],dyes[(h>>>5)%dyes.length],h%2*2]}
  function person(name,look,spot){
    const p=createPerson(plot,name,look,flat)
    p.place(spot);return p
  }
  function grow(){
    const {queue,eaters,adda}=plan
    if(!bodies.food&&open(g.clock,hours.food)){bodies.food=person('ফুচকা মামা',[13,0xd8cdb4,0],{x:cart.vendor[0],z:cart.vendor[1],yaw:face(cart.vendor,[cart.u,cart.v]),kind:'cook'});return}
    if(!bodies.tea&&open(g.clock,hours.tea)){bodies.tea=person('চা মামা',[9,0x8a9aa8,0],{x:tong.vendor[0],z:tong.vendor[1],yaw:face(tong.vendor,[tong.u,tong.v]),kind:'cook'});return}
    const circle=guests.filter(q=>q.kind==='adda'),plates=guests.filter(q=>q.kind==='eat')
    if(bodies.tea&&circle.length<min(adda,tong.stools.length-1)){
      const i=[0,1,2,3,4].find(k=>!circle.some(q=>q.i===k)),s=tong.stools[i]
      guests.push({kind:'adda',i,p:person('Adda '+i,student('t'+i),{x:s[0],z:s[1],yaw:face(s,middle),kind:'stool'}),spot:s});return
    }
    if(!bodies.food)return
    if(plates.length<min(eaters,3)){
      const i=[0,1,2].find(k=>!plates.some(q=>q.i===k))
      if(i!==undefined){seatEater(person('Friend '+i,student('f'+i),{x:cart.stools[i][0],z:cart.stools[i][1],kind:'stool',yaw:0}),i,9*i);return}
    }
    if((join-=.12)<0&&line.filter(q=>q.p).length<queue&&guests.length+line.length<(g.settings.quality==='Performance'?7:14)){
      join=started<3?0:4+n%3*2;started++
      const p=person('Queue',student('q'+n++),{x:gateway[0],z:gateway[1],yaw:0,kind:'stand'})
      line.push({p});shuffle()
    }
  }
  const middle=tong.circle
  function seatEater(p,i,since=0){
    const s=cart.stools[i]
    p.spot={x:s[0],z:s[1],yaw:face(s,cart.circle),kind:'stool'}
    guests.push({kind:'eat',i,p,spot:s,t:since,until:34+hashOf(p.id+n)%17})
  }
  // Everybody in the queue moves up. The player keeps a place in it too.
  function shuffle(){
    for(const [i,q] of line.entries()){
      if(!q.p)continue
      const s=cart.queue[min(i,cart.queue.length-1)],next={x:s[0]-(i>3?.7*(i-3):0),z:s[1],yaw:i?face(s,cart.queue[i-1]):face(s,[cart.u,cart.v]),kind:'stand'}
      if(q.spot===next.x+','+next.z)continue
      q.spot=next.x+','+next.z
      q.p.go([[next.x,next.z]],next)
    }
  }
  function leave(p,then){
    p.go([[7.4,35.6],gateway,away],null)
    guests.push({kind:'gone',p,then})
  }

  function serveQueue(dt){
    if(!bodies.food||!line.length)return
    const first=line[0]
    if(first.p&&(first.p.path||!first.p.spot))return
    if((serve+=dt)<(order?serving:strolling))return
    if(first.p){
      serve=0;line.shift();served++
      if(reachOf([cart.u,cart.v])<12&&served%3===1)say(mama.serve,cart.vendor)
      // With no stool free, people take their plate to the lawn.
      const i=[0,1,2].find(k=>!guests.some(q=>q.kind==='eat'&&q.i===k)),s=cart.stools[i]
      if(!s){leave(first.p);return shuffle()}
      guests.push({kind:'eat',i,p:first.p,spot:s,t:-6,until:32+hashOf(first.p.id+n)%17})
      first.p.go([[12.3,35.4],[s[0]+(s[0]-cart.circle[0])*.5,s[1]+(s[1]-cart.circle[1])*.5],[s[0],s[1]]],{x:s[0],z:s[1],yaw:face(s,cart.circle),kind:'stool'})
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
    say(mama.serve,cart.vendor,{now:true})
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
  }
  function takeSeat(stool,height,kind){
    // The body waits half a step behind the stool.
    const hub=kind==='tea'?middle:cart.circle,out=1/hypot(stool[0]-hub[0],stool[1]-hub[1])
    const p=site.world(stool),back=site.world([0,1].map(k=>stool[k]+(stool[k]-hub[k])*out*.62))
    g.seat={bench:true,living:true,adda:kind,x:p.x,y:forecourt.y,z:p.z,yaw:site.yaw+face(stool,hub),height,start:g.time}
    g.pos.set(back.x,g.landmarks.height(back.x,back.z)??g.pos.y,back.z);g.yaw=g.camYaw=g.seat.yaw;g.speed=0;g.clearKeys?.()
  }
  function finishPlate(){
    const hot=plate.hot===2
    g.health=min(100,(g.health??100)+heal-(hot?8:0));g.energyUntil=max(g.energyUntil||0,g.time+sprint+(hot?60:0))
    const book=g.ledger?.living
    if(book)book.treats++
    plate=null;g.saveWallet?.()
    g.alert('+'+(heal-(hot?8:0))+' health  ·  Sprint '+(sprint+(hot?60:0))+' s'+(hot?'  ·  উফ, ঝাল!':''),3)
  }
  function drink(){
    if(g.cash<teaPrice){say(teaMan.poor||teaMan.call,tong.vendor,{now:true});return g.alert('Not enough cash  ·  ৳'+teaPrice)}
    g.cash-=teaPrice;g.saveWallet?.()
    cup={t:0};takeSeat(tong.stools[5],.45,'tea')
    say(teaMan.serve,tong.vendor)
    g.alert('−৳'+teaPrice+'  ·  দুধ চা  ·  Stay as long as you like',3)
  }
  function rise(){
    if(!seated())return
    g.seat=null;g.eatAt=null;g.clearKeys?.()
    if(plate?.eating)plate.eating=false
    cup=null
  }

  const front=(plan,z)=>[plan.u+Math.sin(plan.yaw)*z,plan.v+Math.cos(plan.yaw)*z]
  const nearFood=()=>bodies.food&&min(reachOf(cart.queue[0]),reachOf(front(cart,1)))<1.75
  const nearTea=()=>bodies.tea&&min(reachOf(front(tong,1.3)),reachOf(tong.stools[5]))<1.5
  function prompt(){
    if(!awake)return null
    if(seated())return ['E','Stand up']
    if(g.seat||g.heat>0||g.knockedOut)return null
    if(plate)return reachOf(cart.stools[3])<3.4?['E','Sit down and eat']:['E','Eat standing up']
    if(nearFood())return order?['E','Your plate is coming']:['E','Order ফুচকা  ·  ৳'+price]
    return nearTea()?['E','Sit down for tea  ·  ৳'+teaPrice]:null
  }
  function interact(){
    if(seated())return rise()
    if(plate){
      plate.eating=true
      if(reachOf(cart.stools[3])<3.4){takeSeat(cart.stools[3],.45,'food');say(chatter.welcome,cart.stools[1])}
      return
    }
    if(nearFood())return order?g.alert(line.findIndex(q=>q.player)+' before you'):menu()
    if(nearTea())drink()
  }
  function input(code){
    if(!seated())return false
    if(['KeyE','KeyY','KeyW','KeyA','KeyS','KeyD','Space'].includes(code)){rise();return true}
    return false
  }

  // Overheard: one conversation at a time, only while somebody is close.
  function overhear(dt){
    const d=reachOf(middle),circle=guests.filter(q=>q.kind==='adda')
    if(talk){
      if(d>17){talk=null;voice.stop();return}
      if(!voice.busy){
        const l=talk.lines[talkAt++]
        if(!l){talk=null;idle=9;return}
        const names=[...new Set(talk.lines.map(q=>q.who))],who=circle[names.indexOf(l.who)%max(1,circle.length)]
        talk.speaker=who;voice.say(l,at(who?.spot||middle,14))
      }
      return
    }
    if(voice.busy||d>10||circle.length<2)return
    if((idle-=dt)<0){talk=pick(talks);talkAt=0}
  }

  // Everyone keeps doing something: stirring, eating, sipping, waiting.
  const pose=new Float32Array(P.size)
  function animate(dt){
    const t=g.time
    for(const [key,p] of Object.entries(bodies)){
      if(!p)continue
      const u=p.actor.userData,working=key==='food'?line.length>0:true,beat=t*(working?2.6:.7)+p.seed
      u.idle(t+p.seed);stand(pose)
      pose[P.chest]=-.13;pose[P.head]=working?-.2+.12*sin(t*.41):.03
      pose[P.handL]=-.16;pose[P.handL+1]=1.06;pose[P.handL+2]=-.43
      pose[P.handR]=.17+.12*sin(beat*.5);pose[P.handR+1]=1.1+.07*Math.abs(sin(beat));pose[P.handR+2]=-.42-.08*sin(beat*.5)
      pose[P.curl]=.6;p.rig(pose,1)
      const l=voice.speaking
      if(l&&l.stall===key)u.talk?.(.35+.3*sin(t*17)*sin(t*7),t)
    }
    for(const q of line)q.p?.update(dt,t)
    for(let i=guests.length;i--;){
      const q=guests[i],{p}=q
      if(q.kind==='gone'){
        p.update(dt,t)
        if(!p.path){p.dispose();guests.splice(i,1)}
        continue
      }
      if(p.path){p.update(dt,t);continue}
      const u=p.actor.userData,[x,z]=q.spot
      p.actor.position.set(x,0,z);p.actor.rotation.y=p.spot.yaw
      if(q.kind==='adda'){
        const speaking=talk?.speaker===q&&voice.speaking?1:0
        u.idle(t+p.seed);u.tea(t+p.seed*1.7,speaking)
        if(speaking)u.talk?.(.4+.3*sin(t*17)*sin(t*7),t)
      }else{
        q.t+=dt
        u.idle(t+p.seed)
        if(q.t<0){sit(pose);p.rig(pose,1)}
        else u.activity?.({time:t,dt,seat:.45,eat:q.t%4.4})
        if(q.t>q.until&&(line.some(o=>o.p)||guests.filter(o=>o.kind==='eat').length>plan.eaters)){guests.splice(i,1);leave(p)}
      }
    }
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
    for(const k of Object.keys(bodies)){bodies[k]?.dispose();delete bodies[k]}
    for(const q of [...line,...guests])q.p?.dispose()
    line.length=guests.length=0;started=0
    if(seated())rise()
    order=plate=cup=talk=null
  }
  function release(){if(!awake)return;awake=false;clear();voice.stop();stalls?.dispose();stalls=null;plot.removeFromParent()}
  function update(dt){
    if(!awake){
      awake=true;stalls=createStalls(scene,site,price)
      stalls.ground(forecourt.y)
      const p=site.world([0,0]);plot.position.set(p.x,forecourt.y,p.z);plot.rotation.y=site.yaw;scene.add(plot)
    }
    plan=crowdOutside(g.clock,g.settings.quality)
    stalls.light(g.clock.dark>.35)
    const d=reachOf([0,34])
    plot.visible=stalls.root.visible=d<95
    if(!plot.visible)return
    // At closing time the people leave and the van stays under its umbrella.
    for(const [key,span] of [['food',hours.food],['tea',hours.tea]])if(bodies[key]&&!open(g.clock,span)){
      bodies[key].dispose();delete bodies[key]
      if(key==='food'){for(const q of line.splice(0))if(q.p)leave(q.p);if(order){order=null;g.alert('The stall is closing  ·  Nothing paid')}}
    }
    if(plan.queue===0&&line.some(q=>q.p)){for(const q of line.splice(0))if(q.p)leave(q.p);else line.push(q)}
    for(let i=guests.length;i--;)if(guests[i].kind==='eat'&&!guests[i].p.path&&!plan.eaters){const {p}=guests[i];guests.splice(i,1);leave(p)}
    if((build-=dt)<=0){build=.12;grow()}
    serveQueue(dt);eating(dt);overhear(dt)
    if(cup&&seated()&&(cup.t+=dt)>26&&!cup.done){
      cup.done=true;g.health=min(100,(g.health??100)+teaHeal);g.energyUntil=max(g.energyUntil||0,g.time+teaSprint)
      if(g.ledger?.living)g.ledger.living.treats++
      g.alert('+'+teaHeal+' health  ·  Sprint '+teaSprint+' s')
    }
    if(!seated()&&cup)cup=null
    // He calls out now and then to people who pass.
    if(bodies.food&&(called-=dt)<0&&reachOf([cart.u,cart.v])<13&&!voice.busy&&!talk){called=38+n%5*4;say(plan.queue?mama.call:mama.rain||mama.call,cart.vendor)}
    animate(dt)
  }
  const circle=([u,v],r,a,b)=>hypot(a-u,b-v)<r
  return {update,release,prompt,interact,input,
    // The glass in the player's own hand.
    camera(cam,tilt,actor){if(cup&&seated()&&actor?.visible)actor.userData.tea?.(cup.t%16,0)},
    blocked(x,z){
      if(!awake)return false
      const [a,b]=site.local(x,z)
      return inStall(cart,a,b,.27)||inStall(tong,a,b,.27)||
        circle(cart.vendor,.5,a,b)||circle(tong.vendor,.5,a,b)||guests.some(q=>!q.p.path&&q.spot&&circle(q.spot,.46,a,b))||
        line.some(q=>q.p&&!q.p.path&&q.p.spot&&circle([q.p.spot.x,q.p.spot.z],.36,a,b))
    },
    reset(){release();served=0;called=0},
    get help(){return seated()?'E  Stand up':plate&&!plate.eating?'E  Eat your ফুচকা':null},
    get people(){return {queue:line.length,guests:guests.length,order,plate,cup,talk}}}
}
