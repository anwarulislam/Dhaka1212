import {createJourney} from './gateway-journey.js'
import {makeExpress} from './intercity.js'
import {linePath} from './bus-network.js'
import {rivalETA,checkPassengers} from './transit-compete.js'
import {automobile} from './traffic.js'
import {dist} from './routes.js'
import {stationsFor,ticketFare,journey,streetRun,quoteFare,transportTypes} from './transit-routes.js'
import {stationEntrance,trainCamera,riders,waitingService} from './transit-art.js'
import {platformAt,platformHeight} from './transit-platform.js'
import {createRegulars} from './fare-regulars.js'

const card=(id,label,description)=>({id,label,description})
const pay=n=>'৳'+n
const round=Math.round
const colors={bus:0xe5b341,bike:0xb53128,cng:0x197546,rickshaw:0x9e1931}
const guests=['Farhana','Imran','Shuvo','Riya','Nabil','Mehzabin']
const canWork=g=>!g.delivery&&!g.heat&&!g.knockedOut&&!g.takeover.busy&&!g.shops.inside
const near=(g,stop)=>dist(g.pos,stop)<11

export function createTransit(g,scene,cam){
  const stations=stationsFor(g.city)
  const express=makeExpress(g,scene,cam),link=createJourney(g,scene,cam)
  const atRail=()=>g.landmarks.current?.id==='kamalapur-rail'
  const camera=trainCamera(scene,cam),queue=riders(scene)
  let job,ride,platform,showTrain,seq=0
  // Regulars bring a passenger, a price and a destination. The vehicle, the
  // boarding, the comfort meter and the money are the same as for anyone.
  const regulars=g.regulars=createRegulars(g,scene,{
    get job(){return job},
    begin(regular,{type,guest,rate,stops,boardFor}){
      job={type,guest,regular,vehicle:g.body,stops,index:0,load:0,group:1,state:'pickup',revenue:0,comfort:100,
        lastSpeed:0,fare:{base:rate,ask:rate,counter:rate},rate,asked:true}
      marker();boarding();job.boardFor=boardFor
    },
    pay({amount,tip,stars,place,name,bn}){
      job.regular=null
      g.cash+=amount+tip;g.rep+=12
      g.ledger.fares++;g.ledger.ratings+=stars
      g.saveWallet()
      g.post(transportTypes[job.type]+' • '+name+' to '+place+' · '+(amount?pay(amount+tip)+' earned.':'No fare this time.'))
      cancel()
      g.banner(name+'  ·  '+bn,amount?'Earned '+pay(amount+tip)+(tip?'  ·  Tip '+pay(tip):''):'No fare this time',3.45)
    }
  })
  const terminus=sign=>sign>0?stations.at(-1):stations[0]
  const nextDirection=(station,preferred=1)=>station===terminus(preferred)?-preferred:preferred
  const ready=()=>platform.open===1&&platform.door(g.pos)
  function boardPlatform(station,preferred=1,arrived=false){
    platform=platformAt(station,nextDirection(station,preferred),arrived)
    g.toFoot();g.clearKeys()
    g.pos.set(platform.spawn.x,platformHeight,platform.spawn.z)
    g.yaw=g.camYaw=platform.yaw
    g.speed=0;g.exiting=false;g.immunity=1.75
    g.waypoint=g.target=null;g.pathTime=0
    g.banner(station.name,'MRT 6  ·  '+station.bn+'  ·  R for street')
  }
  function leavePlatform(){
    showTrain?.(null)
    platform=null
  }
  function platformOptions(){
    const {station,sign}=platform,end=terminus(sign)
    const rows=[]
    if(ready()){
      for(let i=station.index+sign;stations[i];i+=sign){
        const stop=stations[i]
        rows.push(card('rail-'+i,stop.name+'  ·  '+pay(ticketFare(station.index,i)),
          station.bn+' → '+stop.bn+'  ·  Buy a ticket and board'))
      }
    }else rows.push(card('platform-walk','Train to '+end.name,objective()))
    if(station!==terminus(-sign))rows.push(card('platform-change','Switch platform',
      'Take the lift for trains toward '+terminus(-sign).name+'.'))
    rows.push(card('platform-exit','Back to the street','Leave '+station.name+' station.'))
    return rows
  }
  function closest(){
    return stations.reduce((a,b)=>dist(g.pos,a.gate)<dist(g.pos,b.gate)?a:b)
  }
  function ticketDesk(){
    const s=closest()
    return g.type==='foot'&&dist(s.gate,g.pos)<5?s:null
  }
  function options(){
    if(express.active)return [card('rail-arrive','Finish journey','Arrive at Cox’s Bazar')]
    if(platform)return platformOptions()
    if(ride)return [
      card('rail-camera',ride.exterior?'Inside the train':'Outside the train','C  ·  Switch between a window seat and a tracking shot.'),
      card('rail-arrive','Finish ride','Step off at '+ride.to.name+'.')
    ]
    if(job){
      if(job.state==='offer'&&g.body===job.vehicle&&near(g,job.stops[0])){
        const {guest,fare,asked}=job
        return [
          card('fare-accept','Accept '+pay(asked?fare.counter:fare.base),guest+'  ·  '+job.stops[1].name+'  ·  '+job.stops[1].metres+' m'),
          ...asked?[]:[card('fare-ask','Ask for '+pay(fare.ask),'Your passenger may offer a lower fare.')],
          card('fare-decline','Decline ride','Let another driver take this fare.')
        ]
      }
      return [card('driver-current',job.type==='bus'?'Bus shift':job.guest+'’s ride',objective())]
    }
    const s=ticketDesk()
    const tickets=s?stations.filter(stop=>stop!==s).map(stop=>
      card('rail-'+stop.index,stop.name+'  ·  '+pay(ticketFare(s.index,stop.index)),
        s.name+' → '+stop.bn+'  ·  '+Math.abs(s.index-stop.index)+(Math.abs(s.index-stop.index)===1?' stop':' stops')+'  ·  Single ticket')
    ):[card('metro','Metro Rail  ·  MRT 6','Visit '+closest().name+' ticket desk. Ride between Shewrapara and Pallabi.')]
    const links=link.options(),district=c=>c.id.startsWith('link-area-')
    const nearest=g.cycles?.nearest()
    return [
      ...(g.flight?.targets||[]).map(t=>card('fly-'+t.kind,t.name,'Visit the airfield at Terminal 3 · E to board')),
      ...(nearest?[card('cycle-dock','Bicycle hire · '+nearest.name,'Visit the nearest rack. Scan with E, pedal with W and return at any rack.')]:[]),
      ...links.filter(c=>!district(c)),atRail()?card('express','কক্সবাজার এক্সপ্রেস · ৳165','Board from Kamalapur · C for four views · E for arrival'):card('express-visit','Kamalapur · Cox’s Bazar Express','Visit the station, then board from Transport or the ticket desk.'),...tickets,card('metro-platform','MRT 6  ·  Walk the platform',
      'Take the lift at '+closest().name+'. Watch the train arrive and walk to the open doors.'),
      card('shift-bus','লোকাল বাস  ·  Local bus','Take a four-stop shift. Pull over for passengers and earn cash for each stop.'),
      ...['bike','cng','rickshaw'].map(type=>card('shift-'+type,transportTypes[type]+'  ·  মামা, যাবেন?',
        'Collect a passenger, negotiate the fare and drive smoothly for a tip. Vehicle provided.')),...links.filter(district)]
  }
  function moveToGate(s){
    g.toFoot();g.clearKeys()
    g.pos.set(s.door.x,.13,s.door.z)
    g.yaw=g.camYaw=s.gateYaw
    g.speed=0;g.exiting=false;g.immunity=1.75
    g.waypoint=g.target=null;g.pathTime=0
  }
  function board(to){
    const origin=platform?.station||ticketDesk()
    if(!origin||!to||to===origin)return
    const sign=Math.sign(to.index-origin.index)
    if(platform&&(!ready()||platform.sign!==sign))return
    const cost=ticketFare(origin.index,to.index)
    if(g.cash<cost){g.alert('Single ticket costs '+pay(cost));return}
    g.cash-=cost;g.saveWallet()
    g.clearKeys();g.waypoint=g.target=null;g.pathTime=0
    ride={origin,to,sign,from:origin,next:stations[origin.index+sign],at:origin.at,t:-2,walk:!!platform,
      speed:0,open:1,exterior:false,arriving:false}
    if(platform)leavePlatform()
    g.alert('Ticket  ·  '+pay(cost)+'  ·  '+origin.name+' → '+to.name,2.7)
  }
  function alight(at,viaGate=false){
    const {walk,sign}=ride
    camera(null)
    ride=null
    if(walk&&!viaGate)return boardPlatform(at,sign,true)
    moveToGate(at)
    g.banner(at.name,'MRT 6  ·  '+at.bn)
  }
  function view(){if(link.current)return link.view();if(express.active)return express.view();if(ride)ride.exterior=!ride.exterior}
  function railUpdate(dt){
    const r=ride
    r.t+=dt
    if(r.arriving&&r.t>=0){alight(r.to);return}
    if(r.t<0){
      r.speed=0
      r.open=Math.max(0,Math.min(1,(r.t+(r.arriving?1.6:3))*2.35,r.arriving?1:-r.t*1.9))
    }else{
      const phase=journey(r.from.at,r.next.at,r.t)
      r.open=0;r.at=phase.position;r.speed=phase.speed
      if(phase.done){
        r.from=r.next
        r.arriving=r.from===r.to
        r.t=r.arriving?-1.6:-3
        r.exterior=false
        if(!r.arriving)r.next=stations[r.from.index+r.sign]
        g.alert('এখন  ·  '+r.from.bn+'  /  '+r.from.name,2.25)
      }
    }
    camera(r,g)
  }
  function marker(){
    const stop=job.stops[job.index]
    g.waypoint=stop;g.target=stop;g.pathTime=0
  }
  function start(type,selected){
    const bus=type==='bus',sample=++seq
    const all=[...g.traffic.parked,...g.traffic.drivers.filter(c=>c.active)]
    if(g.type!=='foot')all.push(g.body)
    const clear=p=>all.every(c=>dist(c.pos,p)>(c.l*.5+(bus?6:2.3)))
    const run=bus?g.city.busNetwork.pickRun(g.pos,clear,selected):streetRun(g.city,g.pos,type,g.yaw,sample,clear)
    if(!run){g.alert('No free pickup bay here. Try a larger road.');return}
    const {x,z,yaw}=run.start
    g.clearKeys()
    if(g.type!==type){
      g.toFoot()
      const loaner=automobile(scene,type,colors[type],true,x,z,yaw)
      loaner.fromTraffic=true
      g.mountVehicle(loaner)
    }else{
      g.pos.set(x,0,z);g.body.pos.copy(g.pos)
      g.yaw=g.camYaw=g.body.rig.rotation.y=g.body.yaw=yaw;g.speed=0;g.exiting=false
    }
    g.immunity=1.8
    const guest=guests[(sample-1)%guests.length]
    if(bus){
      g.body.service=run.run.board;g.body.obj.userData.setBusService?.(g.body.service)
    }
    job={type,guest,run:run.run,vehicle:g.body,stops:run.stops,index:0,load:0,group:bus?2:1,
      state:'pickup',revenue:0,comfort:100,announced:false,boarded:0,lastSpeed:0,
      fare:quoteFare(type,run.stops[1].metres,sample,g.rain),asked:false}
    job.rivalAt=g.time+rivalETA(job);job.nextCue=g.time+2
    marker()
    g.banner(bus?run.run.board.bn+' · '+run.run.board.name+' → '+run.run.board.to:guest+'  ·  '+transportTypes[type],
      'Stop at the first marker and press E',2.6)
    if(bus){
      const district=g.city.district(g.pos)
      g.playLine?.('conductor',district==='Farmgate'?5:district==='Shahbag'||district==='Motijheel'?6:sample%2?7:0)
    }
  }
  function boarding(){
    job.vehicle.obj.userData.setBusDoors?.(true)
    job.state='board';job.boarded=0
    g.speed=0;g.clearKeys()
  }
  function negotiate(id){
    if(job.state!=='offer'||g.body!==job.vehicle||!near(g,job.stops[0]))return
    const {guest,fare}=job
    if(id==='fare-decline'){cancel();g.alert('Ride declined');return}
    if(id==='fare-ask'&&!job.asked){
      job.asked=true
      if(!fare.agrees){
        g.playLine?.('passenger',2)
        g.alert(guest+'  ·  '+pay(fare.counter)+' শেষ দাম!',3.1)
        g.openActivities('transit');return
      }
      job.rate=fare.ask
    }else if(id==='fare-accept')job.rate=job.asked?fare.counter:fare.base
    else return
    g.playLine?.('rafi',id==='fare-ask'?1:0)
    g.alert(guest+'  ·  ঠিক আছে!  '+pay(job.rate)+'  ·  '+job.stops[1].name)
    boarding()
  }
  function select(id){
    if(link.current)return
    if(express.active){if(id==='rail-arrive')express.arrive();return}
    if(ride){if(id==='rail-camera')view();else if(id==='rail-arrive')alight(ride.to);return}
    if(platform){
      if(id==='platform-exit')cancel()
      else if(id==='platform-change')boardPlatform(platform.station,-platform.sign)
      else if(id==='platform-walk')g.alert(objective())
      else if(id.startsWith('rail-'))board(stations[Number(id.slice(5))])
      return
    }
    if(!canWork(g)||(!job&&g.outings?.busy)){g.alert('Finish your current job or lose the police first.');return}
    if(job){if(id==='driver-current')marker();else negotiate(id);return}
    if(id.startsWith('fly-'))return g.flight.visit(id.slice(4))
    if(id==='cycle-dock'){
      const dock=g.cycles.nearest()
      return g.fastTravel({...dock.target,dock:dock.id})
    }
    if(id.startsWith('link-'))return link.select(id.slice(5))
    if(id==='express-visit')return g.fastTravel(g.landmarks.byId.get('kamalapur-rail').target)
    if(id==='express'&&atRail()){g.toFoot();return express.start()}
    if(id==='metro-platform')return boardPlatform(closest())
    if(id==='metro'){
      const station=closest()
      moveToGate(station)
      g.alert(station.name+'  ·  E for a ticket')
      return
    }
    if(id.startsWith('rail-'))board(stations[Number(id.slice(5))])
    if(id.startsWith('shift-')&&Object.hasOwn(transportTypes,id.slice(6)))start(id.slice(6))
  }
  function cancel(){
    if(link.current)return link.arrive()
    if(express.active){express.reset();return}
    if(ride){alight(ride.from,true);return}
    if(platform){
      const stop=platform.station
      leavePlatform();moveToGate(stop)
      return
    }
    job?.vehicle.obj.userData.setBusDoors?.(false)
    if(job?.regular)regulars.dropped(job.regular)
    queue.clear()
    if(g.waypoint?.transit)g.waypoint=null
    if(g.target?.transit)g.target=null
    job=null;g.pathTime=0
  }
  function reset(){link.reset();express.reset();camera(null);ride=null;leavePlatform();if(job)job.regular=null;cancel();regulars.reset();seq=0}
  function deliver(){
    if(job.regular){
      job.state='alight';job.boarded=0;g.speed=0;g.clearKeys();regulars.alight(job)
      return
    }
    const bus=job.type==='bus'
    const tip=round((bus?120:job.rate*.38)*job.comfort/100)
    const amount=bus?job.revenue+tip:job.rate+tip
    g.cash+=bus?tip:amount
    if(bus)g.cityLife?.complete('bus')
    g.rep+=bus?22:12
    g.saveWallet()
    if(!bus)g.playLine?.('passenger',1)
    const title=bus?'Shift complete':job.guest+'  ·  ধন্যবাদ!'
    g.post(transportTypes[job.type]+' • '+job.stops.at(-1).name+' · '+pay(amount)+' earned, including '+pay(tip)+' tip.')
    cancel()
    g.banner(title,'Earned '+pay(amount)+'  ·  Tip '+pay(tip),3.45)
  }
  function boarded(){
    job.vehicle.obj.userData.setBusDoors?.(false)
    const bus=job.type==='bus'
    if(bus){
      g.playLine?.('conductor',[2,3,4][job.index%3])
      const fare=job.group*30
      g.cash+=fare;job.revenue+=fare
      g.saveWallet()
      g.alert('Stop '+(job.index+1)+'  ·  +'+pay(fare)+'  ·  '+job.group+' boarded')
    }
    job.load=Math.min(4,job.load+job.group)
    job.index++;job.announced=job.missed=false;job.rivalAt=g.time+rivalETA(job)
    job.state=job.index===job.stops.length-1?'drop':'pickup'
    job.group=job.state==='drop'?0:Math.min(2,4-job.load)
    marker()
  }
  function prompt(){
    if(link.current)return ['E','Arrive at '+link.current.to]
    if(express.active)return ['E','Arrive at Cox’s Bazar']
    if(platform){
      if(platform.exit(g.pos))return ['E','Take the lift to street level']
      if(ready())return ['E','Board toward '+terminus(platform.sign).name]
      return ['R','Exit '+platform.station.name]
    }
    if(ride)return ['E','Arrive at '+ride.to.name]
    if(!job){
      const waiting=canWork(g)&&regulars.driverPrompt()
      if(waiting)return waiting
      const desk=ticketDesk()
      return desk&&canWork(g)?['E',desk.name+' · Buy metro ticket']:null
    }
    if(['board','alight','talk'].includes(job.state)||g.body!==job.vehicle||!near(g,job.stops[job.index]))return null
    if(Math.abs(g.speed)>1.25)return ['E',job.regular?regulars.say('স্টপে থামুন','Brake at the stop'):'Brake at the stop']
    if(job.type==='bus')return ['E',job.state==='drop'?'End shift':'Collect fares']
    return ['E',job.state==='drop'?(job.regular?regulars.farewell(job):'Drop off '+job.guest):'Agree a fare']
  }
  function interact(){
    if(link.current)return link.arrive()
    if(express.active)return express.arrive()
    if(platform){
      if(platform.exit(g.pos))return cancel()
      if(ready())return g.openActivities('transit')
      g.alert(objective());return
    }
    if(ride){alight(ride.to);return}
    if(!prompt())return
    if(!job){if(!regulars.interact())g.openActivities('transit');return}
    if(Math.abs(g.speed)>1.25){g.alert('Slow down and stop first.');return}
    if(job.state==='drop'){deliver();return}
    if(job.type==='bus'){
      // A fresh pair can take seats as some riders alight mid-route.
      if(job.index>0){job.load=Math.max(0,job.load-1);job.group=Math.min(job.missed?1:2,4-job.load)}
      boarding()
    }else{
      if(job.state!=='offer')g.playLine?.('passenger',0)
      job.state='offer';g.openActivities('transit')
    }
  }
  function objective(){
    if(link.current)return link.hint
    if(express.active)return express.hint
    if(platform){
      const [u,v]=platform.local(g.pos.x,g.pos.z)
      if(platform.exit(g.pos))return 'Lift  ·  E to exit  ·  G for platform options'
      if(ready())return 'E to buy a ticket toward '+terminus(platform.sign).name+'  ·  G for options'
      if(platform.door(g.pos))return 'Wait for the doors to open  ·  R to exit'
      const distance=Math.max(1,round(Math.hypot(u-4.18,v)))
      return 'Board at the yellow queue lines  ·  '+distance+' m  ·  G for options'
    }
    if(ride)return 'MRT 6 · '+ride.from.name+' → '+ride.to.name+'  ·  C view  ·  E arrive'
    if(!job)return ''
    if(g.body!==job.vehicle)return 'Return to your '+transportTypes[job.type]+' or cancel in Activities.'
    if(job.regular)return regulars.objective(job)
    if(job.state==='board')return 'Passengers boarding. Hold at the kerb.'
    const suffix='  ·  Comfort '+round(job.comfort)+'%'
    if(job.type==='bus')return job.run.board.name+' · '+job.stops[job.index].name+' '+(job.index+1)+'/4 · '+(job.state==='drop'?'Finish at E':job.group+' waiting · '+(job.missed?'Rival arrived':Math.max(0,Math.ceil(job.rivalAt-g.time))+'s lead'))+suffix
    return job.state==='drop'?job.guest+'  ·  '+pay(job.rate)+' fare  ·  E to drop off'+suffix:'Pick up '+job.guest+' and press E to negotiate.'
  }
  function update(dt){
    regulars.update(dt)
    if(link.current)return link.update(dt)
    if(express.active)return express.update(dt)
    if(ride)railUpdate(dt)
    if(platform){
      platform.advance(dt)
      showTrain??=waitingService(scene)
      showTrain(platform,terminus(platform.sign),g.time)
    }
    for(const s of stations){
      const d=dist(s.gate,g.pos)
      if(d<155&&!s.art)s.art=stationEntrance(scene,s)
      if(s.art){s.art.group.visible=d<132;s.art.platform.visible=d<155}
    }
    if(!job||job.state==='talk')return
    const stop=job.stops[job.index]
    if(g.waypoint!==stop)marker()
    if(job.vehicle!==g.body){
      if(g.type!=='foot'||!g.traffic.parked.includes(job.vehicle)){
        cancel();g.alert('Shift ended. You changed vehicles.');return
      }
      job.lastSpeed=0
    }else if(job.state==='board'){
      g.speed=0;g.clearKeys()
      job.boarded+=dt
      if(job.boarded>(job.boardFor??1.32+.19*(job.group-1)))boarded()
    }else if(job.state==='alight'){
      g.speed=0;g.clearKeys()
      job.boarded+=dt
      if(job.boarded>job.boardFor){
        regulars.drive(job,dt);job.state='talk'
        return regulars.arrive(job)
      }
    }else{
      // Somebody you know talks to you. They don't call out every turning.
      if(!job.regular)checkPassengers(g,job,stop)
      if(job.type==='bus'&&!job.announced&&dist(g.pos,stop)<30){
        job.announced=true
        g.playLine?.('conductor',1)
      }
      const speed=Math.abs(g.speed)
      if(job.load>0&&dt>0){
        const braking=Math.max(0,job.lastSpeed-speed-dt*9.25)
        const speeding=Math.max(0,speed-(job.type==='bus'?12:job.type==='rickshaw'?6.25:16))
        if(job.type!=='bus'&&!job.regular&&!job.warned&&job.comfort<85){g.playLine?.('passenger',4);job.warned=true}
        job.comfort=Math.max(0,job.comfort-braking*2.6-speeding*.63*dt)
      }
      job.lastSpeed=speed
    }
    if(job.regular)regulars.drive(job,dt)
    else queue.update(job,g)
  }
  function startBus(run,stop){
    if(!canWork(g)||g.outings.busy||job||ride||platform||g.alap.busy||g.landmarks.remote||g.seat||g.pos.y>.5)return 'Finish your activity and return to the street'
    start('bus',run?{run,stop}:null)
    if(!job)return 'No open bay here · try another stop'
  }
  return {options,select,next:link.next,prompt,interact,update,cancel,reset,view,startBus,
    path:()=>job?.run&&job.stops[job.index]===g.waypoint?linePath(job.run,g.pos,g.waypoint):null,
    walkable:(x,z)=>!!platform&&platform.walkable(x,z),
    get platformHeight(){return platform?platformHeight:undefined},
    get onPlatform(){return !!platform},
    get connection(){return link.current},get service(){return link.current?link.label:job?.regular?regulars.service(job):null},
    get active(){return !!(ride||job&&job.state!=='talk'||platform||express.active||link.current)},get riding(){return !!ride||express.active||!!link.current},get express(){return express.active},
    get objective(){return objective()},get train(){return ride||platform}}
}
