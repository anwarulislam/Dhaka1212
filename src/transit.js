import {automobile} from './traffic.js'
import {dist} from './routes.js'
import {stationsFor,ticketFare,journey,streetRun,quoteFare,transportTypes} from './transit-routes.js'
import {stationEntrance,trainCamera,riders} from './transit-art.js'

const card=(id,label,description)=>({id,label,description})
const pay=n=>'৳'+n
const round=Math.round
const colors={bus:0xe5b341,bike:0xb53128,cng:0x197546,rickshaw:0x9e1931}
const guests=['Farhana','Imran','Shuvo','Riya','Nabil','Mehzabin']
const canWork=g=>!g.delivery&&!g.heat&&!g.knockedOut&&!g.takeover.busy&&!g.shops.inside
const near=(g,stop)=>dist(g.pos,stop)<11

export function createTransit(g,scene,cam){
  const stations=stationsFor(g.city)
  const camera=trainCamera(scene,cam),queue=riders(scene)
  let job,ride,seq=0
  function closest(){
    return stations.reduce((a,b)=>dist(g.pos,a.gate)<dist(g.pos,b.gate)?a:b)
  }
  function ticketDesk(){
    const s=closest()
    return g.type==='foot'&&dist(s.gate,g.pos)<5?s:null
  }
  function options(){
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
    return [...tickets,
      card('shift-bus','লোকাল বাস  ·  Local bus','Take a four-stop shift. Pull over for passengers and earn cash for each stop.'),
      ...['bike','cng','rickshaw'].map(type=>card('shift-'+type,transportTypes[type]+'  ·  মামা, যাবেন?',
        'Collect a passenger, negotiate the fare and drive smoothly for a tip. Vehicle provided.'))]
  }
  function moveToGate(s){
    g.toFoot();g.clearKeys()
    g.pos.set(s.door.x,.13,s.door.z)
    g.yaw=g.camYaw=s.gateYaw
    g.speed=0;g.exiting=false;g.immunity=1.75
    g.waypoint=g.target=null;g.pathTime=0
  }
  function board(to){
    const origin=ticketDesk()
    if(!origin||!to||to===origin)return
    const cost=ticketFare(origin.index,to.index)
    if(g.cash<cost){g.alert('Single ticket costs '+pay(cost));return}
    g.cash-=cost;g.saveWallet()
    g.clearKeys();g.waypoint=g.target=null;g.pathTime=0
    const sign=Math.sign(to.index-origin.index)
    ride={origin,to,sign,from:origin,next:stations[origin.index+sign],at:origin.at,t:-2,
      speed:0,open:1,exterior:false,arriving:false}
    g.alert('Ticket  ·  '+pay(cost)+'  ·  '+origin.name+' → '+to.name,2.7)
  }
  function alight(at){
    camera(null)
    ride=null
    moveToGate(at)
    g.banner(at.name,'MRT 6  ·  '+at.bn)
  }
  function view(){if(ride)ride.exterior=!ride.exterior}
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
  function start(type){
    const bus=type==='bus',sample=++seq
    const all=[...g.traffic.parked,...g.traffic.drivers.filter(c=>c.active)]
    if(g.type!=='foot')all.push(g.body)
    const run=streetRun(g.city,g.pos,type,g.yaw,sample,p=>all.every(c=>dist(c.pos,p)>(c.l*.5+(bus?6:2.3))))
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
    job={type,guest,vehicle:g.body,stops:run.stops,index:0,load:0,group:bus?2:1,
      state:'pickup',revenue:0,comfort:100,announced:false,boarded:0,lastSpeed:0,
      fare:quoteFare(type,run.stops[1].metres,sample,g.rain),asked:false}
    marker()
    g.banner(bus?'Local bus  ·  লোকাল বাস':guest+'  ·  '+transportTypes[type],
      'Stop at the first marker and press E',2.6)
    if(bus)g.playLine?.('conductor',0)
  }
  function boarding(){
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
    if(ride){if(id==='rail-camera')view();else if(id==='rail-arrive')alight(ride.to);return}
    if(!canWork(g)||(!job&&g.outings?.busy)){g.alert('Finish your current job or lose the police first.');return}
    if(job){if(id==='driver-current')marker();else negotiate(id);return}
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
    if(ride){alight(ride.from);return}
    queue.clear()
    if(g.waypoint?.transit)g.waypoint=null
    if(g.target?.transit)g.target=null
    job=null;g.pathTime=0
  }
  function reset(){camera(null);ride=null;cancel();seq=0}
  function deliver(){
    const bus=job.type==='bus'
    const tip=round((bus?120:job.rate*.38)*job.comfort/100)
    const amount=bus?job.revenue+tip:job.rate+tip
    g.cash+=bus?tip:amount
    g.rep+=bus?22:12
    g.saveWallet()
    if(!bus)g.playLine?.('passenger',1)
    const title=bus?'Shift complete':job.guest+'  ·  ধন্যবাদ!'
    g.post(transportTypes[job.type]+' • '+job.stops.at(-1).name+' · '+pay(amount)+' earned, including '+pay(tip)+' tip.')
    cancel()
    g.banner(title,'Earned '+pay(amount)+'  ·  Tip '+pay(tip),3.45)
  }
  function boarded(){
    const bus=job.type==='bus'
    if(bus){
      g.playLine?.('conductor',[2,3,4][job.index%3])
      const fare=job.group*30
      g.cash+=fare;job.revenue+=fare
      g.saveWallet()
      g.alert('Stop '+(job.index+1)+'  ·  +'+pay(fare)+'  ·  '+job.group+' boarded')
    }
    job.load=Math.min(4,job.load+job.group)
    job.index++;job.announced=false
    job.state=job.index===job.stops.length-1?'drop':'pickup'
    job.group=job.state==='drop'?0:Math.min(2,4-job.load)
    marker()
  }
  function prompt(){
    if(ride)return ['E','Arrive at '+ride.to.name]
    if(!job){
      const desk=ticketDesk()
      return desk&&canWork(g)?['E',desk.name+' · Buy metro ticket']:null
    }
    if(job.state==='board'||g.body!==job.vehicle||!near(g,job.stops[job.index]))return null
    if(Math.abs(g.speed)>1.25)return ['E','Brake at the stop']
    if(job.type==='bus')return ['E',job.state==='drop'?'End shift':'Collect fares']
    return ['E',job.state==='drop'?'Drop off '+job.guest:'Agree a fare']
  }
  function interact(){
    if(ride){alight(ride.to);return}
    if(!prompt())return
    if(!job){g.openActivities('transit');return}
    if(Math.abs(g.speed)>1.25){g.alert('Slow down and stop first.');return}
    if(job.state==='drop'){deliver();return}
    if(job.type==='bus'){
      // A fresh pair can take seats as some riders alight mid-route.
      if(job.index>0){job.load=Math.max(0,job.load-1);job.group=Math.min(2,4-job.load)}
      boarding()
    }else{
      if(job.state!=='offer')g.playLine?.('passenger',0)
      job.state='offer';g.openActivities('transit')
    }
  }
  function objective(){
    if(ride)return 'MRT 6 · '+ride.from.name+' → '+ride.to.name+'  ·  C view  ·  E arrive'
    if(!job)return ''
    if(g.body!==job.vehicle)return 'Return to your '+transportTypes[job.type]+' or cancel in Activities.'
    if(job.state==='board')return 'Passengers boarding. Hold at the kerb.'
    const suffix='  ·  Comfort '+round(job.comfort)+'%'
    if(job.type==='bus')return 'Local bus '+(job.index+1)+'/4  ·  Stop and press E'+suffix
    return job.state==='drop'?job.guest+'  ·  '+pay(job.rate)+' fare  ·  E to drop off'+suffix:'Pick up '+job.guest+' and press E to negotiate.'
  }
  function update(dt){
    if(ride)railUpdate(dt)
    for(const s of stations){
      const d=dist(s.gate,g.pos)
      if(d<155&&!s.art)s.art=stationEntrance(scene,s)
      if(s.art){s.art.group.visible=d<132;s.art.platform.visible=d<155}
    }
    if(!job)return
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
      if(job.boarded>1.32+.19*(job.group-1))boarded()
    }else{
      if(job.type==='bus'&&!job.announced&&dist(g.pos,stop)<30){
        job.announced=true
        g.playLine?.('conductor',1)
      }
      const speed=Math.abs(g.speed)
      if(job.load>0&&dt>0){
        const braking=Math.max(0,job.lastSpeed-speed-dt*9.25)
        const speeding=Math.max(0,speed-(job.type==='bus'?12:job.type==='rickshaw'?6.25:16))
        if(job.type!=='bus'&&!job.warned&&job.comfort<85){g.playLine?.('passenger',4);job.warned=true}
        job.comfort=Math.max(0,job.comfort-braking*2.6-speeding*.63*dt)
      }
      job.lastSpeed=speed
    }
    queue.update(job,g)
  }
  return {options,select,prompt,interact,update,cancel,reset,view,
    get active(){return !!(ride||job)},get riding(){return !!ride},
    get objective(){return objective()},get train(){return ride}}
}
