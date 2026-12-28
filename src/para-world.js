import {demandAt} from './line-demand.js'
import {scheduler} from './para-scheduler.js'
import {laneOffset} from './transit-traffic.js'
import {carriageways} from './dhaka-junctions.js'
import {passing} from './dhaka-traffic.js'
import {createWalker} from './streetlife.js'
import {seatedFare} from './vehicles.js'
import {releaseSeat} from './ride-pose.js'
import {streetCast} from './people-voices.js'
import {distance} from './foot-talk-life.js'
import {recordPerson,remember,regionKey,settle,food,jobs} from './para-life.js'

const yawTo=(a,b)=>Math.atan2(a.x-b.x,a.z-b.z)
const traveller=8
const fares={bike:[15,.05,13],sedan:[40,.12,15],cng:[27,.08,10],rickshaw:[12,.055,6]}
export function itinerary(g,stop){
  const points=g.city.route(g.pos,stop).slice(1,-1)
  let length=0
  for(let i=1;i<points.length;i++)length+=distance(points[i-1],points[i])
  if(length<14)return null
  const cost=Object.fromEntries(Object.entries(fares).map(([k,[base,per]])=>[k,base+Math.ceil(per*length)]))
  return {points,length,cost,name:stop.name}
}
// Move the hired vehicle to the same left-driving lane that traffic uses.
// Blend incoming and outgoing offsets at junctions; discard duplicate nodes.
export function leftLane(city,path,car){
  const points=path.filter((p,i)=>!i||distance(path[i-1],p)>.05)
  const lanes=points.slice(1).map((b,i)=>{
    const a=points[i],d=distance(a,b)
    const edge=city.nearest((a.x+b.x)/2,(a.z+b.z)/2).edge
    const n=laneOffset(car,edge)
    return {x:(b.z-a.z)/d*n,z:(a.x-b.x)/d*n}
  })
  return points.map((p,i)=>{
    const a=lanes[Math.max(0,i-1)],b=lanes[i]||a
    if(p.bay)return {x:p.bay.x,z:p.bay.z,bay:p.bay}
    return {x:p.x+(a.x+b.x)/2,z:p.z+(a.z+b.z)/2}
  })
}
export function createPara(g,scene){
  let ride,job,meal,walker,wake=0,lastSave=0,banter,nextChat=10,lastDamage=-20
  const loan=new Map(),districts=scheduler(g)
  const area=()=>g.landmarks.remote?.name||g.city.district(g.pos)
  const news=text=>{if(g.ledger)remember(g.ledger.press,text)}
  function incident(type){
    if(g.time-lastDamage<5)return
    lastDamage=g.time
    const s=g.ledger,day=g.clock.ordinal
    for(const site of g.shops.sites){
      if(distance(g.pos,site.door)>21)continue
      const store=s.merchants[site.id]??={orders:0,spent:0}
      store.bad=day
    }
    const zone=s.zones[regionKey(area())]??={bad:0,good:0,day}
    if(type==='collision')zone.bad=Math.min(99,zone.bad+1)
    zone.day=day
    news(area()+' · '+g.clock.stamp+' · '+(type==='collision'?'Damaged '+g.type+' reported near '+(g.city.nearest(g.pos.x,g.pos.z).edge.name||'a junction'):'A scuffle draws a crowd.'))
    g.saveWallet()
  }
  function meet(m,event,pos){
    m.heroes=(m.heroes||0)|(1<<g.persona)
    const p=recordPerson(g.ledger,m,event,g.clock,area(),pos)
    if(event==='hit')incident('fight')
    if(event==='save'||event==='help')remember(g.ledger.inbox,m.name+' · '+(event==='help'?'ব্যাগটা পেয়ে বাঁচলাম! Thanks for finding my bag!':'নম্বর রাখলাম! চা খেতে চাইলে টিএসসিতে ডাকবেন। Saved your number! Ask me to tea at TSC some time.'))
    g.saveWallet()
    return p
  }
  const busy=()=>!!(job||meal||ride)
  const blocked=()=>busy()||g.heat||g.knockedOut||g.seat||g.landmarks.remote||g.pos.y>.5||g.delivery||g.outings.busy||g.transit?.active||g.ferry?.active||g.traffic.patrol.detained
  function pin(target){
    g.pathTime=0
    g.waypoint=g.target=target
  }
  function flag(p,name){pin({x:p.x,z:p.z,name,activity:true,alap:true})}
  function drop(){
    if(g.waypoint?.alap)pin(null)
    if(walker)walker.visible=false
    releaseSeat(job?.passenger)
    job=meal=null
    if(!ride)return
    const car=ride.car
    ride=null
    if(g.body===car)g.toFoot()
    const list=g.traffic.parked,i=list.indexOf(car)
    if(i!==-1)list.splice(i,1)
    if(g.lastRide===car)g.lastRide=null
    car.rig.removeFromParent()
    loan.set(car.type,car)
    g.clearKeys()
  }
  const stopRide=()=>{const end=ride?.name;drop();g.alert(end?'নেমে গেলেন  ·  '+area():'Route cancelled')}
  function hire(route,type){
    const bus=type==='bus'&&route?.board
    if(!route||(!fares[type]&&!bus))return 'Choose a destination'
    if(blocked())return 'Finish your activity and return to street level'
    const n=route.cost[type]
    if(n>g.cash)return 'Not enough cash'
    const car=loan.get(type)
    if(car){
      g.toFoot()
      scene.add(car.rig)
      car.pos.set(route.points[0].x,0,route.points[0].z)
      g.mountVehicle(car);loan.delete(type)
    }else if(!g.collectRide(type,0x268778))return 'Cannot board here'
    const points=leftLane(g.city,route.points,g.body)
    if(bus){
      g.body.service=route.board
      g.body.obj.userData.setBusService?.(route.board)
      g.body.obj.userData.setBusDoors?.(true);g.playLine?.('conductor',0)
    }
    ride={...route,points,car:g.body,index:1,shift:0,speed:bus?11:fares[type][2],wait:0,depart:g.time+(bus?2:0)}
    const start=points[0]
    g.pos.set(start.x,0,start.z);g.body.pos.copy(g.pos)
    g.camYaw=g.yaw=g.body.yaw=g.body.rig.rotation.y=yawTo(start,points[1])
    g.cash-=n
    remember(g.ledger.log,'−৳'+n+' · '+type+' to '+route.name)
    flag(route.points.at(-1),route.name)
    g.clearKeys();g.saveWallet()
  }
  // Part of the street may belong to people who walk there for a while, see
  // road-reservations.js. The driver goes round them on the free side under
  // the same rules as all other traffic, and no faster. How far to the left of
  // the usual line, and how fast, or nothing if the way is free or too narrow.
  let oneWay
  const around={shift:0,limit:0,gap:0}
  function aside(car,dx,dz){
    const road=g.city.reservations
    if(road?.size)for(const k of [0,7,14,22,30]){
      const e=road.near(g.pos.x+dx*k,g.pos.z+dz*k,3.5)
      if(!e)continue
      const {edge}=e,half=car.w*.5,base=laneOffset(car,edge),{lo,hi}=road.room(edge,edge.dx*dx+edge.dz*dz>0?1:-1)
      // Clear of the people, and of a bus that waits behind them in its lane.
      const line=Math.min(base,hi-half-.8,.6-half)
      // The strip beside the median is left to the metro piers.
      if(!(oneWay??=carriageways(g.city))(edge)||line<Math.max(lo+half,half+3.4-edge.width*.5))return null
      around.shift=line-base;around.gap=k-car.l*.5;around.limit=Math.sqrt(passing**2+2.4*Math.max(0,k-6))
      return around
    }
    return null
  }
  function cruise(dt){
    const a=ride,car=a.car
    if(g.body!==car||g.heat||g.knockedOut)return stopRide()
    if(g.time<a.depart){car.obj.userData.animate(0,g.time,true,0,0);return}
    if(a.depart&&a.board){car.obj.userData.setBusDoors?.(false);a.depart=0;a.here=null}
    const dest=a.points[a.index],d=distance(dest,g.pos)
    let targetSpeed=Math.min(a.speed,3+d*.65)
    if(dest.bay)targetSpeed=Math.min(targetSpeed,Math.sqrt(6*d)+.44)
    const dx=-Math.sin(g.yaw),dz=-Math.cos(g.yaw)
    for(const other of g.traffic.drivers){
      if(!other.active)continue
      const x=other.pos.x-g.pos.x,z=other.pos.z-g.pos.z
      const along=x*dx+z*dz,cross=x*dz-z*dx
      if(along<=0||along>22||Math.abs(cross)>(other.w+car.w)*.5+.3)continue
      const gap=along-(other.l+car.l)*.5-1
      targetSpeed=Math.min(targetSpeed,Math.max(0,gap*.96))
    }
    for(const walker of g.traffic.walkers||[]){
      if(!walker.visible||walker.position.y>.16)continue
      const x=walker.position.x-g.pos.x,z=walker.position.z-g.pos.z
      const along=x*dx+z*dz,cross=x*dz-z*dx
      if(along<=0||along>19||Math.abs(cross)>car.w*.5+.43)continue
      targetSpeed=Math.min(targetSpeed,Math.max(0,(along-car.l*.5-1.6)*1.48))
    }
    const pass=a.board?null:aside(car,dx,dz),want=pass?pass.shift:0
    if(pass){
      targetSpeed=Math.min(targetSpeed,pass.limit)
      // Roll while pulling out: nothing moves sideways on the spot.
      if(Math.abs(want-a.shift)>.1&&pass.gap>1)targetSpeed=Math.max(targetSpeed,1.3)
    }
    a.shift+=Math.max(-1,Math.min(1,(want-a.shift)/(dt||1)/1.15))*1.15*dt*Math.min(1,g.speed/1.2)
    if(!want&&Math.abs(a.shift)<.03)a.shift=0
    a.wait=targetSpeed<.4?a.wait+dt:0
    if(a.wait>5)targetSpeed=1
    g.speed+=(targetSpeed-g.speed)*(1-Math.exp(-dt*3))
    let step=dt*g.speed
    while(ride){
      let p=a.points[a.index]
      if(a.shift){
        // A few metres ahead on a line beside the usual one.
        const from=a.points[a.index-1],l=distance(from,p)||1,u=(p.x-from.x)/l,v=(p.z-from.z)/l
        const s=Math.min(l,Math.max(0,(g.pos.x-from.x)*u+(g.pos.z-from.z)*v)+7)
        p={x:from.x+u*s+v*a.shift,z:from.z+v*s-u*a.shift,short:s<l}
      }
      const n=distance(p,g.pos)
      if(n>.001){
        const angle=yawTo(g.pos,p)-g.yaw
        g.yaw+=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-dt*9))
        const k=Math.min(1,step/n)
        g.pos.x+=(p.x-g.pos.x)*k;g.pos.z+=(p.z-g.pos.z)*k
        car.pos.copy(g.pos);car.rig.rotation.y=car.yaw=g.yaw
        car.obj.userData.animate(g.speed,g.time,false,0,0)
      }
      if(step<n||p.short)break
      step-=n
      if(++a.index===a.points.length){stopRide();g.banner('পৌঁছে গেছি',a.name,3);break}
      if(p.bay){
        g.speed=0;a.here=p.bay;a.wait=0
        a.depart=g.time+(demandAt(g,a.board,p.bay)?.dwell??4)
        car.obj.userData.setBusDoors?.(true)
        g.alert(p.bay.bn+' · '+p.bay.name+' · E to get off',2.8)
        g.playLine?.('conductor',1)
        break
      }
    }
  }
  function order(id){
    if(blocked())return 'Finish your activity and return to street level'
    const f=food.find(v=>v[0]===id)
    if(!f||g.cash<f[3])return 'Not enough cash'
    const street=g.city.nearest(g.pos.x,g.pos.z)
    const along=street.edge.dx/street.edge.length,across=street.edge.dz/street.edge.length
    const curb={x:street.x+across*1.8,z:street.z-along*1.8}
    meal={f,curb,along,across,ready:g.time+8}
    flag(curb,'খাইদাই · '+f[2])
    g.cash-=f[3];remember(g.ledger.log,'−৳'+f[3]+' · '+f[2]);g.saveWallet()
  }
  function shift(id){
    if(blocked())return 'Finish your activity and return to street level'
    const spec=jobs.find(j=>j[0]===id)
    if(id==='bus')return g.transit.startBus()
    if(!spec)return 'Unknown job'
    if(id==='pickup'){
      if(!['sedan','cng'].includes(g.type))return 'Bring a sedan or CNG first'
      if(g.friend?.lift?.offered||g.friend?.riding)return 'End the shared lift or withdraw the invitation first'
      if(g.arrivals?.aboard)return 'Take your guest home first'
      const terminal=g.landmarks.byId.get('terminal-3')
      const drop=g.landmarks.byId.get(g.ledger.fares%2?'gulshan':'banani')
      const stops=[{...terminal.road,name:'Terminal 3 · pickup road'},{...drop.road,name:drop.name}]
      job={spec,stops,car:g.body,start:g.time,damage:g.body.damage||0,index:0,base:Math.round(270+distance(...stops)*.11)}
      flag(stops[0],stops[0].name)
      return
    }
    if(!['food','beat'].includes(id)&&g.type!==id)return 'Bring a '+spec[2].toLowerCase()+' first'
    const picks=g.shops.sites.map(s=>({s,d:distance(g.pos,s.stop)})).filter(p=>p.d>85&&p.d<2600)
    picks.sort((a,b)=>a.d-b.d)
    const stops=[]
    for(const {s} of picks){
      if(stops.length===3)break
      if(stops.some(t=>distance(t,s.stop)<110))continue
      const path=g.city.route(stops.at(-1)||g.pos,s.stop)
      if(path.length>1)stops.push(s.stop)
    }
    if(!stops.length)return 'Move nearer to the city'
    if(id!=='beat')stops.splice(1)
    const start=g.city.nearest(g.pos.x,g.pos.z)
    const from={x:start.x,z:start.z,name:'Pick up · '+spec[4]}
    job={spec,stops:[from,...stops],car:g.body,start:g.time,damage:g.body.damage||0,index:0,base:Math.round((spec[3]+distance(from,stops[0])*.19)*(g.districtPulse?.fare||1))}
    flag(from,from.name)
  }
  function prompt(){
    if(ride)return ['E','Get off here']
    if(meal&&g.time>=meal.ready&&distance(g.pos,meal.curb)<6)return ['E','Collect '+meal.f[2]]
    if(job&&distance(g.pos,job.stops[job.index])<10)
      return ['E',Math.abs(g.speed)>2?'Stop first':!job.index?'Start · '+job.spec[1]:job.spec[0]==='beat'?'Check patrol point':'Drop off · '+job.spec[4]]
    return null
  }
  function interact(){
    if(ride)return stopRide()
    if(Math.abs(g.speed)>2)return g.alert('Come to a stop')
    if(meal){
      const f=meal.f
      g.health=Math.min(100,g.health+f[4]);g.energyUntil=g.time+f[5];g.eatAt=g.time;drop()
      return g.banner(f[1],f[2]+' · Sprint boost '+f[5]+' s',3)
    }
    if(!job)return
    const {spec,car,stops,start,damage,base}=job
    if(!['beat','food'].includes(spec[0])&&g.body!==car)return g.alert('Return to your '+spec[2])
    if(++job.index<stops.length){
      if(spec[0]==='pickup'){
        // The fare belongs to this car even if its driver briefly steps out.
        if(walker)walker.visible=false
        const {sprung,chassis}=car.obj.userData.motor
        job.passenger=seatedFare(car.type,traveller,chassis.material)
        job.passenger.name='Airport traveller'
        sprung.add(job.passenger)
      }
      const p=stops[job.index]
      flag(p,p.name);g.alert(p.name+' · Follow the amber route')
      return
    }
    const stars=Math.max(1,5-Math.floor(Math.max(0,g.time-start-90*stops.length)/55)-Math.ceil(Math.max(0,(car.damage||0)-damage)*9))
    const pay=Math.round((base+45*(stops.length-2))*(.5+stars/10))
    if(spec[0]==='pickup')g.cityLife.complete('pickup')
    g.cash+=pay;g.rep+=stars;g.ledger.fares++;g.ledger.ratings+=stars
    remember(g.ledger.log,'+৳'+pay+' · '+spec[1]+' · '+stars+'★')
    g.post(spec[1]+' · '+stars+'★ in '+area())
    g.banner('+'+pay+' টাকা',spec[1]+' · '+stars+'★',4)
    drop();g.saveWallet()
  }
  function stopChat(){
    if(!banter)return
    for(const {who,m} of banter.pair){
      m.pauseUntil=0;m.listening=null
      who.userData.talk?.(0,g.time)
    }
    banter=null;g.peopleVoices.stop()
  }
  function streetChat(dt){
    if(g.time<nextChat&&!banter)return
    if(g.footTalk.active||g.shops.inside||g.heat||g.fighting||g.type!=='foot'||g.outings.busy||g.landmarks.remote)return stopChat()
    if(!banter){
      nextChat=g.time+4
      if(g.peopleVoices.playing||g.mixer.chatting)return
      const nearby=g.traffic.walkers.filter(w=>w.visible&&w.userData.local&&!w.userData.local.area&&!w.userData.local.offence&&!w.userData.local.path.half&&distance(w.position,g.pos)<14)
      const a=nearby[0],b=nearby.slice(1).find(w=>distance(w.position,a.position)<5)
      if(!b)return
      const pair=[a,b].map(who=>({who,m:who.userData.local}))
      for(let i=0;i<2;i++){
        const m=pair[i].m;m.pauseUntil=g.time+14;m.listening=pair[1-i].who.position
        g.peopleVoices.warm(streetCast[m.id])
      }
      banter={pair,turn:-1,next:g.time}
      nextChat=g.time+40
    }
    const q=banter
    if(q.pair.some(({who,m})=>!who.visible||who.userData.local!==m||m.offence||distance(who.position,g.pos)>16))return stopChat()
    if(g.time>=q.next&&!g.peopleVoices.playing){
      if(++q.turn===2)return stopChat()
      const {m}=q.pair[q.turn]
      g.peopleVoices.speak(streetCast[m.id],q.turn)
      g.alert(m.name+' · '+(q.turn?m.work:m.hello)[g.settings.subtitle==='বাংলা'?0:1],4.3)
      q.next=g.time+4.6
    }
    const v=g.peopleVoices.sample(dt)
    q.pair[q.turn]?.who.userData.talk?.(v.level,g.time,v)
  }
  function update(dt){
    const s=g.ledger
    if(!g.clock)return
    if(g.knockedOut||g.traffic.patrol.detained||g.heat&&job)drop()
    if(ride)cruise(dt)
    if(job?.passenger)job.passenger.userData.ride(g.time,g.body===job.car?g.speed:0)
    else if(job||meal){
      if(!walker){walker=createWalker(traveller);scene.add(walker)}
      const p=meal?.curb||job.stops[job.index],left=meal?Math.max(0,meal.ready-g.time):0
      walker.visible=distance(g.pos,p)<70&&(!job||job.index===0||['food','beat'].includes(job.spec[0]))
      if(walker.visible){
        walker.position.set(p.x-(meal?.along||0)*left*1.4,.045,p.z-(meal?.across||0)*left*1.4)
        walker.rotation.y=left?yawTo(walker.position,p):yawTo(p,g.pos)
        walker.userData.travel(left?dt*1.4:0,dt,g.time)
        walker.userData.activity?.({dt,time:g.time,carry:meal?'parcel':job?.spec[0]==='pickup'?'luggage':null})
      }
    }
    if(ride||job||meal){
      const dest=ride?.points.at(-1)||meal?.curb||job.stops[job.index]
      if(!g.waypoint?.alap)flag(dest,ride?.name||meal?.f[2]||dest.name)
    }
    if(g.time<wake)return
    wake=g.time+.5;districts.step()
    const best=Math.floor(g.motion?.bestWheelie||0)
    if(best>s.wheelie)s.wheelie=best
    if(g.clock.ordinal>s.lastDay&&s.lastDay&&s.injury)s.injury--
    if(settle(s,g.clock)||g.time-lastSave>=15||s.lastDay!==g.clock.ordinal){lastSave=g.time;g.saveWallet()}
  }
  function hospital(){
    drop()
    g.ledger.injury=Math.min(3,g.ledger.injury+1)
    news(area()+' · Emergency admission at Dhaka Medical')
    g.saveWallet()
  }
  function reset(){
    districts.reset();drop();stopChat();lastSave=wake=0;lastDamage=-20;nextChat=10
  }
  return {update,reset,streetChat,stopChat,pin,meet,incident,hospital,news,shift,order,hire,area,prompt,interact,stopRide,
    busPath:()=>ride?.board?[g.pos,...ride.points.slice(ride.index)]:null,
    get busy(){return busy()},get riding(){return !!ride},get carrying(){return job?.spec[0]==='food'&&job.index>0},
    get objective(){
      if(ride){
        const next=ride.board&&ride.points.slice(ride.index).find(p=>p.bay)?.bay
        return [ride.board?ride.board.name+' → '+ride.name:ride.name,'Passenger · '+(ride.here?'At '+ride.here.name:next?'Next · '+next.name:'C camera')+' · E to get off']
      }
      if(meal)return [meal.f[1],g.time<meal.ready?'Courier arriving · '+Math.ceil(meal.ready-g.time)+' s':'Meet your courier · E to eat']
      if(job)return [job.spec[1],job.stops[job.index].name+' · Stop and press E']
      return null
    }}
}
