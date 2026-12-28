// Six real people on real kerbs. This file finds them a place to stand,
// opens the conversation, and hands an agreed ride to the one fare engine.
import {createWalker} from './streetlife-people.js'
import {automobile} from './traffic.js'
import {captionLine} from './cinematic.js'
import {delta} from './routes.js'
import {nowMinute,stampOf} from './story-clock.js'
import {remember} from './para-life.js'
import {day,hear,heard,ids,lapsed} from './fare-state.js'
import {agenda,bay,pavement,people,plan,stopAt} from './fare-people.js'
import {knock,leads,memory,stories,talk} from './fare-story.js'
import {seatPassenger} from './transit-art.js'
import {certificate,prop} from './fare-props.js'

const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const heroesBn=['রাফি','নীলা','বাবু']
const paint={rickshaw:0x9e1931,cng:0x197546}
const turn=(b,yaw,dt)=>{b.rotation.y+=delta(b.rotation.y,yaw)*(dt?1-Math.exp(-dt*6.5):1)}
const face=(a,b)=>Math.atan2(a.x-b.x,a.z-b.z)
const view=72,calm=50
// How long a two-language line stays up while somebody is driving.
const reading=([bn,en])=>Math.min(8.5,2.6+Math.max(bn.length,en.length)*.062)

export function createRegulars(g,scene,engine){
  const host={},rigs=new Map(),away=new Map()
  let talking=null,world=null,before=0,fresh=true,caption,shownUntil=0,speaking=null,queue=[],rival=null,frame=0
  const L=(bn,en)=>g.settings?.subtitle==='বাংলা'?bn:en
  const num=v=>g.settings?.subtitle==='বাংলা'?String(v).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]):String(v)
  const state=()=>g.ledger?.regulars
  const now=()=>nowMinute(g.clock)
  const live=()=>!!(state()&&g.clock&&g.city&&!g.story)
  const inbox=(name,[bn,en])=>remember(g.ledger.inbox,name+' · '+bn+' '+en)
  // Never compete with Jui's invitation, a chase, or somebody else's errand.
  const quiet=()=>!live()||!!(g.lane?.opening?.point||g.heat>0||g.delivery||g.knockedOut||g.takeover?.busy||g.shops?.inside||
    g.landmarks?.remote||g.alap?.busy||g.outings?.busy||g.seat||g.friend?.riding||g.arrivals?.aboard||g.pos.y>.55||g.flight?.active||g.traffic?.patrol?.detained||
    g.photo?.active||g.roofHop?.active||g.onBoat||g.onTrain||g.living?.calm||engine.job)
  function rig(id,c,key=id){
    let r=rigs.get(key)
    if(r)return r
    const b=createWalker(c.look[0],{campus:true,senior:c.senior})
    b.userData.setTailoring(c.look[1]);b.userData.setOutfit(c.look[2])
    b.name='Regular · '+c.name;b.visible=false;scene.add(b)
    const item=prop(people[id].prop,b,c.crop)
    r={id,key,c,b,item,mode:'off',path:[],seed:ids.indexOf(id)*5+4}
    r.m=b.userData.local={id:-1,role:id,regular:id,name:c.name,bn:c.bn,job:c.job,seed:r.seed,host,
      // The lens sits between the two of them. So might the vehicle.
      portrait(close){
        b.userData.detail(close)
        if(close){
          r.hidden=[g.lastRide,rival?.car].filter(v=>v?.rig.visible&&dist(v.pos,b.position)<v.l*.5+1.5)
          for(const v of r.hidden)v.rig.visible=false
          // And nobody walks through a goodbye.
          r.crowd=(g.traffic.walkers||[]).filter(w=>w.visible&&dist(w.position,b.position)<1.9)
          for(const w of r.crowd)w.visible=false
        }else{
          for(const v of r.hidden||[])v.rig.visible=true
          for(const w of r.crowd||[])w.visible=true
          r.hidden=r.crowd=null
        }
      }}
    rigs.set(key,r)
    return r
  }
  function unseen(p){
    const x=p.x-g.pos.x,z=p.z-g.pos.z,d=Math.hypot(x,z),yaw=g.camYaw??g.yaw
    return d>view||d>9&&(-x*Math.sin(yaw)-z*Math.cos(yaw))/d<.05
  }
  function off(r){
    if(r.b.parent!==scene)scene.add(r.b)
    r.item.hold(false)
    r.b.visible=false;r.b.scale.setScalar(1);r.mode='off';r.path=[]
  }
  function stand(r,stop,mode='wait'){
    r.stop=stop;r.mode=mode;r.path=[]
    if(r.b.parent!==scene)scene.add(r.b)
    r.b.scale.setScalar(1);r.b.visible=true
    r.b.position.set(stop.kerb.x,.13,stop.kerb.z);r.b.rotation.y=face(stop.kerb,stop)
  }
  function step(r,dt,pace=1.3){
    const b=r.b,to=r.path[0]
    if(!to)return 0
    const d=dist(b.position,to),go=Math.min(pace*dt,d)
    if(d<.08){r.path.shift();return 0}
    turn(b,face(b.position,to),dt)
    b.position.x+=(to.x-b.position.x)/d*go;b.position.z+=(to.z-b.position.z)/d*go
    return go
  }

  // Captions -----------------------------------------------------------------
  function show(name,line){
    if(typeof document==='undefined')return
    if(!caption){
      caption=document.createElement('div');caption.className='voice-cue';caption.id='fare-line'
      caption.setAttribute('aria-live','polite');(document.getElementById('hud')||document.body).append(caption)
    }
    caption.innerHTML='<b></b>'+captionLine(...line)
    caption.firstChild.textContent=name
    caption.hidden=false
  }
  function say(r,line,effect){queue.push({r,line,effect})}
  function hush(){queue=[];shownUntil=0;if(caption)caption.hidden=true}
  // On a phone the drop-off button may need the room the words are using.
  function makeRoom(){
    const button=document.getElementById('prompt')
    caption.style.bottom=''
    if(!button||button.hidden)return
    const a=caption.getBoundingClientRect(),b=button.getBoundingClientRect()
    if(b.width&&a.bottom>b.top-4&&a.top<b.bottom&&a.right>b.left&&a.left<b.right)caption.style.bottom=Math.round((caption.offsetParent?.clientHeight||innerHeight)-b.top+8)+'px'
  }
  function captions(){
    // Nobody calls after you from the other side of town.
    if(speaking&&dist(speaking.b.position,g.pos)>45&&!speaking.ride){queue=queue.filter(q=>q.r!==speaking);shownUntil=0;speaking=null}
    if(g.time<shownUntil){if(++frame%12===1)makeRoom();return}
    if(caption&&!caption.hidden)caption.hidden=true
    if(!queue.length||g.mixer?.areaSpeaking||g.time<shownUntil+.7)return
    const {r,line,effect}=queue.shift(),secs=reading(line)
    speaking=r
    show(L(r.c.bn,r.c.name),line);shownUntil=g.time+secs;r.speakUntil=g.time+secs*.8
    if(effect==='horn')horn()
  }
  const horn=()=>g.mixer?.effect?.('horn',{type:'bus',level:.8})
  const aboard=ride=>ride&&[...rigs.values()].find(r=>r.ride===ride)
  const call=(r,who)=>r?.mode==='hire'?L(who.bn+' · ফিরে ডাকুন','Call back '+who.name):L(who.bn+' · কথা বলুন','Talk to '+who.name)
  const known=m=>[...rigs.values()].find(r=>r.m===m)

  // The launch waits longer if today's road does. Two real seconds a minute.
  function launch(r){
    const to=stopAt(people.jalil.to),way=g.city.route?.(r.b.position,to,{mode:'rickshaw'})||[]
    let metres=0
    for(let i=1;i<way.length;i++)metres+=dist(way[i-1],way[i])
    return Math.min(300,Math.max(140,Math.round(Math.max(metres,people.jalil.metres)*.15)))
  }
  // Conversations ------------------------------------------------------------
  const kindOf=r=>r.mode==='hire'?'catch':agenda(r.id,state().people[r.id]).kind==='meet'?'meet':'offer'
  function parkedNear(r){
    const need=people[r.id].need
    return g.traffic.parked.filter(c=>c.type===need&&c!==rival?.car&&dist(c.pos,r.b.position)<14).sort((a,b)=>dist(a.pos,r.b.position)-dist(b.pos,r.b.position))[0]
  }
  function begin(r,at,vehicle=null){
    const p=state().people[r.id],need=people[r.id].need,minute=now()
    const ready=vehicle?.type===need||!vehicle&&!!parkedNear(r)
    talking={r,at,vehicle,c:{at,p,m:{},now:minute,persona:g.persona,rain:g.rain>.3,cash:g.cash,ready,wrong:!!vehicle&&!ready,
      hurt:g.ledger.injury>0||g.health<90,sails:r.id==='jalil'&&at==='offer'?minute+launch(r):0,ride:r.ride,
      fx:{
        cash(n,why){g.cash+=n;remember(g.ledger.log,(n<0?'−৳':'+৳')+Math.abs(n)+' · '+why)},
        health(n){g.health=Math.min(100,g.health+n)},
        heal(){g.ledger.injury=0;g.health=100},
        rep(n){g.rep=Math.max(0,g.rep+n)}
      }}}
    talking.c.launch=stampOf(talking.c.sails)
    return talking
  }
  // From a vehicle the driver steps down for the talk, and the same seat is
  // waiting afterwards. The street is frozen, so nobody drives off with it.
  function open(r,at){
    const vehicle=g.type==='foot'?null:g.body
    if(vehicle)g.toFoot()
    g.camYaw=g.yaw=face(g.pos,r.b.position);g.alertTime=0
    if(caption)caption.hidden=true
    begin(r,at,vehicle);host.only=r
    g.alap?.stopChat?.();g.footTalk.interact();host.only=null
    if(g.footTalk.active&&talking?.opened)return true
    if(g.footTalk.active)g.footTalk.close()
    talking=null;remount(vehicle)
    return false
  }
  function remount(v){
    if(!v||g.type!=='foot')return false
    const list=g.traffic.parked,i=list.indexOf(v)
    if(i<0)return false
    list.splice(i,1);g.mountVehicle(v);g.immunity=Math.max(g.immunity||0,1.2)
    return true
  }
  function lend(r){
    const need=people[r.id].need,all=[...g.traffic.parked,...g.traffic.drivers.filter(c=>c.active)]
    const spot=bay(g.city,r.stop,r.b.position,p=>all.every(c=>dist(c.pos,p)>c.l*.5+2.3))
    if(!spot)return false
    const v=automobile(scene,need,paint[need],true,spot.x,spot.z,spot.yaw)
    v.fromTraffic=true
    if(g.type!=='foot')g.toFoot()
    g.mountVehicle(v);g.immunity=1.8
    return true
  }
  function finish(t,next){
    if(talking===t)talking=null
    const {r,at,vehicle,c}=t,p=c.p
    if(at==='arrive'){
      remount(vehicle)
      return settle(r,next?.end==='pay'?next:stories[r.id].leave(c))
    }
    if(next?.end==='ride'){
      const own=vehicle?.type===people[r.id].need?vehicle:!c.m.loan&&parkedNear(r)
      if(!(own?remount(own):lend(r))){remount(vehicle);g.alert(L('রাখার জায়গা নেই। একটু পরে আসুন','No room at the kerb. Try again in a moment'),3);return}
      return start(r,next,c)
    }
    remount(vehicle)
    if(next?.end==='walk')return walkOff(r,next)
    if(next?.end==='done'||at==='meet'&&c.m.done){
      if(g.waypoint?.regular===r.id)unpin()
      p.last=now();p.met|=1<<g.persona;leave(r);g.saveWallet()
    }
  }
  const unpin=()=>{if(g.waypoint?.regular)g.waypoint=g.target=null}

  // Riding -------------------------------------------------------------------
  function start(r,terms,c){
    const p=state().people[r.id],{trip}=agenda(r.id,p)
    const from=stopAt(trip.from),to=stopAt(trip.to,trip.metres),at=r.b.position
    r.ride={...terms,id:r.id,moved:0,said:0,metres:trip.metres,via:terms.way?people[r.id].via:null,persona:g.persona}
    if(terms.launch)r.ride.deadline=c.sails
    r.mode='board';r.path=[];r.start={x:at.x,z:at.z}
    if(rival)dismissRival()
    unpin();hush()
    engine.begin(r.ride,{type:people[r.id].need,guest:r.c.name,rate:terms.rate,stops:[{...from,kerb:{x:at.x,z:at.z}},to],
      boardFor:1.1+Math.min(3.4,doorway(r,g.body).d/2.3)})
    g.banner(r.c.name+' · '+r.c.bn,'৳'+terms.rate+' · '+trip.to.name,2.6)
  }
  // The nearer side of the vehicle, never across it.
  function doorway(r,v){
    const from=r.b.position,side=v.w/2+.16
    const at=[-1,1].map(s=>({x:v.pos.x+Math.cos(v.yaw)*side*s+Math.sin(v.yaw)*.35,z:v.pos.z-Math.sin(v.yaw)*side*s+Math.cos(v.yaw)*.35}))
    const a=dist(from,at[0])<dist(from,at[1])?at[0]:at[1]
    return {...a,d:dist(from,a)}
  }
  function glide(r,from,to,u,dt,rise){
    const b=r.b,x=b.position.x,z=b.position.z,s=Math.min(1,Math.max(0,u))
    b.position.set(from.x+(to.x-from.x)*s,rise,from.z+(to.z-from.z)*s)
    const go=Math.hypot(b.position.x-x,b.position.z-z)
    if(go>.001)turn(b,face({x,z},b.position),dt)
    b.userData.travel(go,dt,g.time+r.seed,r.seed*.13)
  }
  function drive(job,dt){
    const r=aboard(job.regular)
    if(!r)return
    const b=r.b,ride=r.ride,v=job.vehicle,speed=Math.abs(g.speed)
    if(job.state==='board'){
      r.item.hold(true)
      const to=doorway({b:{position:r.start}},v)
      return glide(r,r.start,to,(job.boarded-.15)/(job.boardFor-.35),dt,.13*(1-Math.min(1,job.boarded/job.boardFor)))
    }
    if(job.state==='alight'){
      if(b.parent!==scene){
        const at=doorway({b:{position:job.stops[1].kerb}},v)
        scene.add(b);b.scale.setScalar(1);b.position.set(at.x,0,at.z);r.start=at;b.visible=true;r.item.hold(true)
      }
      return glide(r,r.start,job.stops[1].kerb,(job.boarded-.2)/(job.boardFor-.45),dt,.13)
    }
    if(b.parent!==v.obj)v.obj.add(b)
    b.visible=v.rig.visible
    const slept=r.id==='shefali'&&!ride.woken&&ride.moved>45
    seatPassenger(b,job.type,g.time+r.seed,{asleep:slept?Math.min(1,(ride.moved-45)/60):0,talk:g.time<(r.speakUntil||0)?1:0,look:.1})
    r.item.load(v.obj,job.type)
    if(g.body!==v)return
    ride.moved+=speed*dt
    const c={p:state().people[r.id],ride},lines=stories[r.id].road(c),line=lines[ride.said]
    const share=ride.moved/ride.metres
    if(line&&share>=line[0]&&speed<14){ride.said++;say(r,line.slice(1,3),line[3])}
    if(ride.via&&!ride.followed&&dist(g.pos,ride.via)<55){ride.followed=true;say(r,stories.rowshan.passed(c))}
    if(r.id==='shefali'&&!ride.woken&&ride.moved>45&&job.comfort<calm){ride.woken=true;say(r,stories.shefali.woke())}
    const jolt=!ride.bumped&&(ride.felt??100)-job.comfort>8&&knock(r.id,ride)
    if(jolt){ride.bumped=true;queue.unshift({r,line:jolt})}
    if(!(g.time<ride.feltAt)){ride.felt=job.comfort;ride.feltAt=g.time+.4}
    if(ride.deadline&&!ride.late&&now()>ride.deadline){ride.late=true;say(r,['ঐ যে… ছাইড়া দিল।','There… she’s leaving.'],'horn')}
  }
  // Getting down, then the last word, then the money.
  function arrive(job){
    const r=aboard(job.regular)
    if(!r)return
    const {ride}=r
    ride.comfort=job.comfort
    hush();r.mode='stand';r.stop=job.stops[1];r.item.hold(false)
    r.b.position.set(r.stop.kerb.x,.13,r.stop.kerb.z)
    if(!open(r,'arrive')){begin(r,'arrive',null);finish(talking,null)}
  }
  function settle(r,result){
    const p=state().people[r.id],ride=r.ride,first=!p.trips
    p.trips=Math.min(9999,p.trips+1);p.met|=1<<g.persona;p.last=now()
    const tip=result.pay&&!['oishi','gias'].includes(r.id)?Math.round(ride.rate*.1*ride.comfort/100):0
    const stars=result.pay&&!result.skip?Math.max(1,Math.min(5,Math.round(1+ride.comfort/25))):1
    if(result.note)say(r,result.note)
    if(result.won)p.due=now()+75
    r.ride=null
    if(first){
      const [next,...line]=leads[r.id]
      hear(state(),next);inbox(r.c.name,line)
    }
    if(result.stranded)settleDown(r)
    else leave(r)
    engine.pay({amount:result.pay,tip,stars,place:r.stop.name,name:r.c.name,bn:r.c.bn})
  }
  // Cancelled, crashed or carried off: they get down, and nothing is written.
  function dropped(ride){
    const r=aboard(ride)
    if(!r)return
    r.ride=null;hush()
    if(!live()||world!==g.ledger)return off(r)
    const v=g.body?.rig?g.body:g.lastRide,b=r.b
    if(b.parent!==scene){
      scene.add(b);b.scale.setScalar(1)
      const n=g.city.nearest(v?.pos.x??g.pos.x,v?.pos.z??g.pos.z),e=n.edge,side=e.width*.5+1.3
      b.position.set(n.x-e.dz/e.length*side,.13,n.z+e.dx/e.length*side)
      if(dist(b.position,g.pos)>dist({x:n.x+e.dz/e.length*side,z:n.z-e.dx/e.length*side},g.pos))b.position.set(n.x+e.dz/e.length*side,.13,n.z-e.dx/e.length*side)
      r.stop={...stopAt(people[r.id].from),x:n.x,z:n.z,kerb:{x:b.position.x,z:b.position.z},dx:e.dx/e.length,dz:e.dz/e.length}
    }
    b.visible=true;away.set(r.id,g.time+45);leave(r)
    say(r,['থাক, বাকিটা হাঁইটাই যাই।','Never mind. I’ll walk the rest.'])
  }

  // Coming and going ---------------------------------------------------------
  function leave(r){
    const stop=r.stop,b=r.b
    const way=[1,-1].map(s=>pavement(g.city,stop,s,80)).sort((a,b)=>b.length-a.length)[0]||[]
    r.mode='leave';r.path=way.filter(p=>dist(p,b.position)>1);r.item.hold(true)
  }
  // Jalil does not go home. He sits down on what he owns.
  function settleDown(r){r.mode='sit';r.sat=true}
  function walkOff(r,next){
    say(r,next.line)
    const p=state().people[r.id]
    if(!next.rival){
      if(g.waypoint?.regular===r.id)unpin()
      p.met|=1<<g.persona;p.last=now()
      if(r.id==='oishi')p.missed=now()
      if(next.days)p.due=(Math.floor(now()/day)+next.days)*day
      if(rival)driveRival(null)
      leave(r);g.saveWallet();return
    }
    // Ahead of the player if there is pavement for it, otherwise behind.
    const all=[...g.traffic.parked,...g.traffic.drivers.filter(c=>c.active)]
    for(const s of [1,-1]){
      const way=pavement(g.city,r.stop,s,27),end=way.at(-1)
      if(!end||way.length<12)continue
      const spot=bay(g.city,r.stop,end,p=>all.every(c=>dist(c.pos,p)>c.l*.5+2.3)&&dist(p,g.pos)>12)
      if(!spot)continue
      if(rival)dismissRival()
      const car=automobile(scene,'rickshaw',0x2a6f8f,true,spot.x,spot.z,spot.yaw)
      car.obj.userData.setRider(true);car.rival=true;g.traffic.parked.push(car)
      rival={car,r,state:'waiting'}
      r.mode='hire';r.path=way;r.item.hold(true)
      return
    }
    leave(r)
  }
  function driveRival(r){
    rival.state='leaving';rival.with=r;rival.t=0
    const list=g.traffic.parked,i=list.indexOf(rival.car)
    if(i>=0)list.splice(i,1)
  }
  function dismissRival(){
    if(!rival)return
    const {car,with:r}=rival,list=g.traffic.parked,i=list.indexOf(car)
    if(g.body===car){rival=null;return}
    if(i>=0)list.splice(i,1)
    if(r)off(r)
    car.rig.removeFromParent();rival=null
  }
  function refused(r,at){
    const p=state().people[r.id]
    p.met|=1<<g.persona;p.last=p.missed=at
    if(g.waypoint?.regular===r.id)unpin()
  }
  function rivals(dt){
    if(!rival)return
    const {car,r}=rival
    // The player took it. She has nobody else to ride with.
    if(g.body===car||rival.state==='waiting'&&!g.traffic.parked.includes(car)){
      rival=null
      if(r.mode==='hire'){r.path=[{x:r.stop.kerb.x,z:r.stop.kerb.z}];r.mode='back'}
      return
    }
    if(rival.state==='waiting'){
      car.obj.userData.animate(0,g.time,false,0,0)
      if(r.mode==='hire'&&!r.path.length){
        const to=doorway(r,car)
        if(to.d>.3){r.path=[to];return}
        refused(r,now())
        r.mode='rival';car.obj.add(r.b);driveRival(r);g.saveWallet()
        g.alert(L(r.c.bn+' অন্য রিকশায় উঠেছেন',r.c.name+' took the other rickshaw'),3.4)
      }else if(r.mode!=='hire')driveRival(null)
      return
    }
    rival.t+=dt
    const v=Math.min(3.6,rival.t*1.1),x=car.pos.x-Math.sin(car.yaw)*v*dt,z=car.pos.z-Math.cos(car.yaw)*v*dt
    if(rival.with)seatPassenger(rival.with.b,'rickshaw',g.time+rival.with.seed)
    if(g.city.surface(x,z,-.4)){car.pos.set(x,0,z);car.rig.position.copy(car.pos);car.obj.userData.animate(v,g.time,false,0,0)}
    else if(unseen(car.pos))return dismissRival()
    if(dist(car.pos,g.pos)>view||rival.t>14&&unseen(car.pos))dismissRival()
  }
  function wait(r,dt,meeting){
    const b=r.b,t=g.time+r.seed,range=dist(b.position,g.pos),foot=g.type==='foot'
    const home=face(r.stop.kerb,r.stop),close=foot&&range<4
    b.children[0].castShadow=range<34
    b.userData.travel(0,dt,t,r.seed*.13)
    if(r.mode==='sit'&&!talking){
      turn(b,home,dt);r.item.hold(false,true)
      b.position.set(r.stop.kerb.x,.13,r.stop.kerb.z)
      b.userData.activity?.({time:t,dt,seat:.36,gesture:null})
      return
    }
    r.item.hold(false)
    const calling=!foot&&range<34&&!quiet()
    if(calling||meeting&&range<20&&!close){
      // A raised arm at the kerb, with one shoulder to the traffic.
      turn(b,face(b.position,g.pos)-(foot?0:.55),dt)
      const elapsed=((g.time+r.seed*.31)%6)*.6
      b.userData.social({time:t,focus:.6,attention:1,gesture:'greet',elapsed,accent:Math.min(1,Math.max(0,1.6-elapsed))})
      return
    }
    turn(b,close?face(b.position,g.pos):home+.3*Math.sin(t*.29),dt)
    const beat=t%9
    b.userData.social({time:t,attention:close?1:.3,focus:close?0:.5*Math.sin(t*.61),gesture:'talk',elapsed:beat,cover:g.rain>.3?1:0})
  }
  function street(id,dt,minute){
    const p=state().people[id],s=plan(id,p,minute),key=s.who?id+'/friend':id
    for(const other of [id,id+'/friend'])if(other!==key){
      const o=rigs.get(other)
      // Kuddus and Moti alternate on the same schedule. The passenger who
      // just paid still needs to walk away from the previous stop.
      if(o?.mode==='wait')leave(o)
      if(o?.mode==='leave')walking(o,dt,o.stop)
    }
    let r=rigs.get(key)
    const stop=stopAt(s.at),near=dist(stop.kerb,g.pos),busy=r&&!['off','wait','sit'].includes(r.mode)
    const here=s.open&&!(away.get(id)>g.time)&&!g.landmarks?.remote
    if(!busy){
      if(here&&near<view&&(!r||r.mode==='off')){
        r??=rig(id,s.who||people[id],key);r.m.job=L(r.c.jobBn,r.c.job)
        stand(r,stop,id==='jalil'&&s.kind==='meet'?'sit':'wait')
        // Right in front of the player, they walk in instead of appearing.
        if(dt&&!fresh&&near<30&&!unseen(stop.kerb)){
          const way=[1,-1].map(k=>pavement(g.city,stop,k,17)).sort((a,b)=>b.length-a.length)[0]
          if(way.length>6){r.b.position.set(way.at(-1).x,.13,way.at(-1).z);r.path=[...way].reverse().concat(stop.kerb);r.mode='back'}
        }
      }else if(r&&r.mode!=='off'){
        if(near>view+12)off(r)
        else if(!here&&!r.sat)leave(r)
      }
    }
    if(!r||r.mode==='off')return
    if(r.sat&&here)r.sat=false
    if(r.sat&&!talking&&(near>view+10||unseen(r.b.position)&&near>30)){r.sat=false;off(r);return}
    if(r.mode==='wait'||r.mode==='sit')return wait(r,dt,s.kind==='meet')
    if(['leave','hire','back'].includes(r.mode))walking(r,dt,stop)
  }
  function walking(r,dt,stop){
    // She slows down when somebody rolls alongside. That is the point.
    const slow=r.mode==='hire'&&g.type!=='foot'&&dist(r.b.position,g.pos)<9
    const go=step(r,dt,r.mode==='hire'?slow?.7:1.18:1.3)
    r.item.hold(!!r.path.length||r.mode!=='leave')
    // At the end of the pavement they stop and look at a phone.
    if(r.mode==='leave'&&!r.path.length)r.b.userData.social({time:g.time+r.seed,attention:.2,focus:.4,gesture:'talk',elapsed:9,cover:g.rain>.3?1:0})
    else r.b.userData.travel(go,dt,g.time+r.seed,r.seed*.13)
    const range=dist(r.b.position,g.pos)
    if(r.mode==='back'&&!r.path.length){r.mode='wait';r.stop=stop}
    if(r.mode==='leave'&&(range>view||!r.path.length&&unseen(r.b.position)||range>14&&unseen(r.b.position)))off(r)
  }
  function promises(minute){
    for(const id of ids){
      const p=state().people[id],a=agenda(id,p),[start,end]=people[id].window
      if(a.kind==='meet'&&p.due){
        if(lapsed(p,minute,[start,end])){
          const line=stories[id].lapse({p,now:minute,fx:{cash(n,why){g.cash+=n;remember(g.ledger.log,'+৳'+n+' · '+why)}}})
          inbox(people[id].name,line);if(!quiet())g.alert(people[id].name+' · '+line[1],5)
          if(g.waypoint?.regular===id)unpin()
          g.saveWallet()
        }else if(before&&before<p.due&&minute>=p.due){
          const line=id==='jalil'?['ঘাটেই আছি। লঞ্চ বিকালে।','Still at the ghat. The launch goes this afternoon.']:['গেটে আছি। দশ টাকা সাথে।','I’m at the gate, with your ten taka.']
          inbox(people[id].name,line);if(!quiet())g.alert(people[id].name+' · '+line[1],5)
        }
      }
      if(id==='oishi'&&p.step===4&&p.line&&minute>=p.due){
        const line=p.line===4?['জিতছি! বোর্ডে আপনার অঙ্কটা এখনো মুছে নাই কেউ।','We won! Nobody has wiped your sum off the board.']:p.line===5?['জিতছি! বিচারক বলছেন, এইটাই প্রথম কাজের কথা।','We won! A judge called it the first practical idea all day.']:['জিতছি! দশ টাকার গল্পে একজন বিচারক কাঁদছেন।','We won! One of the judges cried at the ten taka.']
        p.line=0;inbox('Oishi',line);g.post('Oishi • Inter-university final: won on a rickshaw driver’s argument. +40 followers.')
        if(!quiet())g.alert('Oishi · '+line[1],5);g.saveWallet()
      }
    }
  }
  function update(dt){
    if(!live()){if(world)reset();return}
    if(world!==g.ledger){reset();world=g.ledger}
    if(talking&&!g.footTalk?.active)finish(talking,null)
    const minute=now()
    promises(minute)
    // After a rest, a flight or a loaded clock the street is a new one.
    if(before&&Math.abs(minute-before)>25){
      // Time passed while they were still walking to it. They took it.
      if(rival?.r.mode==='hire'&&minute>before)refused(rival.r,Math.floor(before))
      if(rival)dismissRival()
      for(const r of rigs.values())if(!r.ride&&r.mode!=='off'){r.sat=false;off(r)}
      away.clear();hush();fresh=true
    }
    for(const id of ids)street(id,dt,minute)
    rivals(dt);captions()
    before=minute;if(dt)fresh=false
  }
  function reset(){
    talking=null;hush();dismissRival();rival=null
    for(const r of rigs.values()){r.ride=null;r.sat=false;off(r)}
    away.clear();before=0;fresh=true;world=null
  }

  // Finding them -------------------------------------------------------------
  const waiting=r=>r.b.visible&&!r.sat&&['wait','sit','hire','back'].includes(r.mode)
  function pickup(id){
    for(const r of rigs.values())if(r.id===id&&waiting(r))return r.b.position
  }
  function nearest(range){
    let best,score=range
    for(const r of rigs.values()){
      if(!waiting(r))continue
      const d=dist(r.b.position,g.pos)
      if(d<score){best=r;score=d}
    }
    return best
  }
  const offered=ride=>ride.moved<ride.metres*.8
  function tag(range){
    const j=engine.job,r=aboard(j?.regular)
    // Her way, beside the map's. The driver chooses with the handlebars.
    if(r?.ride.via&&j.state==='drop'&&!r.ride.followed&&offered(r.ride))return [r.ride.via,L('রওশনের রাস্তা · পলাশী','Rowshan’s way · Polashi')]
    if(quiet())return null
    const n=nearest(range)
    if(!n)return null
    const d=dist(n.b.position,g.pos)
    if(g.waypoint&&d>(g.waypoint.regular===n.id?14:26))return null
    const kind=kindOf(n),need=people[n.id].need
    return [n.b.position,L(n.c.bn,n.c.name)+' · '+(kind==='meet'?L('অপেক্ষায়','Waiting for you'):kind==='catch'?L('চলে যাচ্ছেন','Walking off'):need==='cng'?L('সিএনজি লাগবে','Needs a CNG'):L('রিকশা লাগবে','Needs a rickshaw'))]
  }
  Object.assign(host,{
    near(rank){
      if(host.only)return host.only.b
      if(quiet())return null
      const r=nearest(3)
      // Close enough to touch counts from any camera angle.
      return r&&Math.abs(g.pos.y-r.b.position.y)<.55&&(rank(r.b.position)<Infinity||dist(r.b.position,g.pos)<2.3)?r.b:null
    },
    marker:()=>tag(46),hail:()=>tag(64),
    prompt:m=>call(known(m),m),
    place(m){const r=known(m);return L('নিয়মিত যাত্রী','Regular passenger')+'  /  '+(r?.stop?L(r.stop.bn,r.stop.name):g.city.district(g.pos))},
    dialogue(m,action){
      const r=known(m)
      if(!r||action==='leave')return {close:true}
      if(talking?.r!==r)begin(r,kindOf(r))
      const t=talking
      t.opened=true
      if(r.mode==='sit')r.item.hold(false)
      const next=talk(r.id,t.c,action)
      if(next.end)return {close:true,then:()=>finish(t,next)}
      const image=next.image==='certificate'?certificate(heroesBn[g.persona]):undefined
      return {line:next.line,actions:next.actions,gesture:next.gesture,image,job:r.m.job}
    }
  })

  // From the driver's seat ----------------------------------------------------
  const kerbside=()=>g.type==='foot'||quiet()?null:nearest(10.5)
  function driverPrompt(){
    const r=kerbside(),speed=Math.abs(g.speed)
    if(!r||speed>7)return null
    return ['E',speed>1.25?L(r.c.bn+' · থামুন','Stop for '+r.c.name):call(r,r.c)]
  }
  function interact(){
    const r=kerbside()
    if(!r)return false
    if(Math.abs(g.speed)>1.25){g.alert('Slow down and stop first.');return true}
    open(r,kindOf(r))
    return true
  }
  function objective(job){
    const ride=job.regular,c=people[ride.id],name=L(c.bn,job.guest)
    if(job.state==='board')return L(name+' উঠছেন। কিনারে থামুন।',name+' is getting in. Hold at the kerb.')
    if(job.state==='alight')return L(name+' নামছেন।',name+' is getting down.')
    const fare=' · ৳'+num(job.rate),comfort=' · '+L('আরাম ','Comfort ')+num(Math.round(job.comfort))+'%'
    if(ride.deadline)return ride.late?L('লঞ্চ ছেড়ে গেছে','The launch has left')+fare+comfort:L('লঞ্চ ছাড়বে ','Launch leaves ')+num(stampOf(ride.deadline))+' · '+L('এখন ','now ')+num(g.clock.stamp)+(ride.bet?' · '+L('বাজি','Wager'):'')+fare
    if(ride.via&&(ride.followed||offered(ride)))return ride.followed?L('পলাশীর রাস্তায় এলেন','You took her way by Polashi')+fare+comfort:L('সবুজ তীর রওশনের রাস্তা, হলুদ দাগ ম্যাপের','Green arrow: her way. Marked route: the map’s')+fare
    if(ride.id==='shefali')return ride.woken?L('ঘুম ভেঙে গেছে','She’s awake now')+fare+comfort:L('ঘুমাচ্ছেন · আরাম ৫০%-এর নিচে গেলে জাগবেন','Asleep · Below 50% she wakes')+comfort
    return name+' → '+L(job.stops[1].bn,job.stops[1].name)+fare+comfort
  }

  // On the phone --------------------------------------------------------------
  function summary(id){
    const p=state().people[id],c=people[id],s=plan(id,p,now()),place=s.at
    const date=Math.floor(s.from/day)-g.clock.ordinal,hours=num(stampOf(s.from)+'–'+stampOf(s.until)),until=num(stampOf(s.until))
    return {id,p,c,now:now(),...s,place,known:heard(state(),id),met:!!p.met,line:memory(id,p),
      when:s.open?L('এখন, '+until+' পর্যন্ত','Now, until '+until):(date===0?L('আজ ','Today '):date===1?L('কাল ','Tomorrow '):L(num(date)+' দিন পর ','In '+date+' days '))+hours}
  }
  function pin(id){
    const s=summary(id),stop=stopAt(s.place),who=s.who||s.c
    if(g.landmarks?.remote||g.outings?.busy||g.alap?.busy||g.delivery)return L('আগে হাতের কাজ শেষ করুন','Finish your route in Dhaka first')
    g.waypoint=g.target={x:stop.x,z:stop.z,kerb:stop.kerb,name:(s.met?who.name:who.job)+' · '+s.place.name,bn:(s.met?who.bn:who.jobBn)+' · '+s.place.bn,transit:true,regular:id};g.pathTime=0
    return ''
  }
  function title(s){
    const who=s.who||s.c
    return L((s.met?who.bn:who.jobBn)+' · '+s.place.bn,(s.met?who.name:who.job)+' · '+s.place.name)
  }
  const canRest=()=>!(g.heat||g.outings?.busy||g.alap?.busy||g.delivery||g.landmarks?.remote||g.seat||g.type!=='foot'||g.knockedOut)
  // A quiet corner until they are due. Time passes for everybody.
  function rest(id){
    const s=summary(id),n=s.from-now()
    if(s.open||n<=0||n>=3*day||!canRest())return false
    const skip=k=>{g.calendar.skip(g.time,((g.clock.minute+k)%day)/60);g.clock=g.calendar.update(g,0)}
    for(let left=n;left>0;left-=day-1)skip(Math.min(left,day-1))
    update(0);g.banner(num(stampOf(now())),title(s),3.2);g.saveWallet()
    return true
  }
  const service=job=>L('নিয়মিত যাত্রী · '+(aboard(job.regular)?.c.bn||''),'Regular passenger · '+job.guest)
  const farewell=job=>job.regular.id==='shefali'&&!job.regular.woken?L('শেফালী · জাগান','Wake Shefali'):L(aboard(job.regular)?.c.bn+' · নামিয়ে দিন','Drop off '+job.guest)
  return Object.assign(host,{update,service,farewell,reset,drive,arrive,dropped,driverPrompt,interact,objective,summary,title,pin,pickup,rest,canRest,say:L,
    list:()=>live()?ids.map(summary):[],
    alight(job){
      // Count the instant the driver stopped and pressed E. Walking to the
      // kerb afterwards can take another two game minutes.
      if(job.regular.deadline)job.regular.made=now()<=job.regular.deadline
      job.boardFor=1.2+Math.min(3.2,dist(job.vehicle.pos,job.stops[1].kerb)/2.3)
    },
    rigs,num,rivalCar:()=>rival?.car})
}
