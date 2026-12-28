// MRT Line 6 for a passenger: tickets, the walk through a station and the ride.
// The street, buses and hired vehicles stay in transit.js.
import {captionLine} from './cinematic.js'
import {dist} from './routes.js'
import {stationId,stops} from './metro-stations.js'
import {journey,stationsFor,ticketFare} from './transit-routes.js'
import {boardingCar,doorAt,facing,platformTrain,sideOf,spots,visitStation} from './transit-platform.js'
import {trainCamera,waitingService} from './transit-art.js'
import {nextTrain,running,stamp} from './metro-timetable.js'
import {createTransfers} from './metro-transfers.js'

const card=(id,label,description,tag)=>({id,label,description,...(tag&&{tag})})
const pay=n=>'৳'+n
const first=stops[0],last=stops.at(-1)
const endOf=sign=>sign>0?last:first
const plural=n=>n+(n===1?' stop':' stops')
// Two seconds of closing doors, then five at every stop on the way.
const leaving=-2,calling=-5.2,arriving=-1.6,skipTo=2.4

export function createRail(g,scene,cam,{free=()=>true}={}){
  const stations=stationsFor(g.city),camera=trainCamera(scene,cam),changes=createTransfers(g,stations)
  const L=(bn,en)=>g.settings?.subtitle==='বাংলা'?bn:en
  const clock=()=>g.clock||{minute:720,ordinal:4}
  let visit=null,ride=null,shown=null,closest=null,asked={x:Infinity,z:0},caption,said=null,until=0,refused=0
  const street=(x,z)=>!!g.city.surface(x,z,2.44)

  // The nearest entrance, asked again only after a few steps.
  function near(){
    if(!closest||Math.abs(asked.x-g.pos.x)+Math.abs(asked.z-g.pos.z)>5){
      let best=Infinity
      for(const s of stations)for(const gate of s.gates){
        const d=dist(g.pos,gate.door)
        if(d<best){best=d;closest={station:s,gate}}
      }
      asked={x:g.pos.x,z:g.pos.z}
    }
    return closest
  }
  function desk(){
    if(g.type!=='foot'||g.pos.y>1)return null
    const {station,gate}=near()
    return dist(gate.door,g.pos)<3.4?{station,gate}:null
  }
  function liftDoor(){
    if(g.type!=='foot'||g.pos.y>1)return null
    const {station,gate}=near()
    return dist(gate.lift,g.pos)<1.5?{station,gate}:null
  }

  // Words on the platform and in the train, in both languages. They wait for a
  // person who is talking, and are forgotten if that takes too long.
  function announce(bn,en,secs=4.6){said={bn,en,secs,late:(g.time||0)+5};speak()}
  function speak(){
    if(g.time>said.late||!globalThis.document?.body?.append){said=null;return}
    if(document.querySelector('.living-cue:not([hidden])'))return
    if(!caption){
      caption=document.createElement('div');caption.className='voice-cue';caption.id='metro-line'
      // Above the E hint, which stays usable while the train talks.
      caption.style.bottom='calc(23% + 58px)'
      caption.setAttribute('aria-live','polite');(document.getElementById('hud')||document.body).append(caption)
    }
    caption.innerHTML='<b>MRT 6</b>'+captionLine(said.bn,said.en);caption.hidden=false
    until=(g.time||0)+said.secs;said=null
  }
  function quiet(now=false){
    if(now)said=null
    if(caption&&!caption.hidden&&(now||g.time>=until))caption.hidden=true
    if(said)speak()
  }

  // Service ---------------------------------------------------------------
  const service=(station,sign)=>{
    const next=nextTrain(clock(),station,sign)
    return {next,open:running(next)}
  }
  // The first train that runs again, today or tomorrow.
  function firstTrain(station,sign){
    const now=clock(),{next}=service(station,sign)
    if(next)return next.at
    const ordinal=(now.ordinal||0)+1
    return nextTrain({ordinal,minute:0,friday:(ordinal+4)%7===5},station,sign)?.at??390
  }
  function untilFirst(station,sign){
    const at=firstTrain(station,sign)
    g.calendar?.skip(g.time,at/60)
    if(g.calendar)g.clock=g.calendar.update(g,0)
    const text=L('প্রথম ট্রেন','First train')+'  ·  '+stamp(at)
    g.alert(text,2.6)
    return text+'  ·  '
  }
  const when=(station,sign)=>{
    const {next,open}=service(station,sign)
    return !open?'first train '+stamp(firstTrain(station,sign)):next.wait<1?'train due now':'next train in '+Math.ceil(next.wait)+' min'
  }

  // Tickets ---------------------------------------------------------------
  // One price for one journey. Choosing again before the ride returns the old
  // ticket, as the operator does on the day of purchase.
  function buy(from,to){
    const fare=ticketFare(from,to),back=visit?.ticket&&!visit.ticket.used?visit.ticket.fare:0
    if(g.cash+back<fare){g.alert('Single ticket costs '+pay(fare));return null}
    // The wallet includes the value of an unused ticket. Save only after
    // installing the new ticket or marking it used on the train.
    g.cash+=back-fare
    return {from,to,fare,used:false}
  }
  function refund(){
    const t=visit?.ticket
    if(!t||t.used)return
    visit.ticket=null
    g.cash+=t.fare;g.saveWallet()
    g.alert(L('টিকিট ফেরত','Ticket returned')+'  ·  +'+pay(t.fare))
  }
  const signTo=(from,to)=>Math.sign(to.index-from.index)
  function tickets(station,only=0){
    const rows=[]
    // The way south first, then north, nearest stop on top in both.
    for(const sign of only?[only]:[1,-1]){
      const wait=when(station,sign),n=sign>0?1:2
      for(let i=station.index+sign;stations[i];i+=sign){
        const to=stations[i]
        rows.push(card('rail-'+to.id,to.name+'  ·  '+pay(ticketFare(station,to)),
          to.bn+'  ·  Platform '+n+(to.id===endOf(sign).id?'':' toward '+endOf(sign).name)+'  ·  '+plural(Math.abs(to.index-station.index))+'  ·  '+wait,
          visit?.ticket&&!visit.ticket.used&&visit.ticket.to===to?'Yours':sign>0?'↓':'↑'))
      }
    }
    return rows
  }

  // Station ---------------------------------------------------------------
  function settleIn(yaw){
    g.clearKeys();g.speed=0;g.exiting=false;g.immunity=1.75
    if(yaw!=null)g.yaw=g.camYaw=yaw
    g.pathTime=0
  }
  function place(spot,yaw){
    visit.enter(spot)
    g.pos.set(spot.x,spot.y,spot.z);settleIn(yaw)
  }
  function open(station){return visit=visitStation(station,street)}
  // Walk in from the pavement.
  function stepIn(){
    if(g.type!=='foot'||!(Math.abs(g.speed)>.3)||g.pos.y>.5)return
    const {station,gate}=near()
    if(dist(gate.door,g.pos)>3.2)return
    const [a,b]=gate.local(g.pos.x,g.pos.z)
    if(a<-1.7||a>1.25||b<-1.05||b>.1)return
    const q=gate.at(0,1),o=gate.at(0,0)
    if(-Math.sin(g.yaw)*(q.x-o.x)-Math.cos(g.yaw)*(q.z-o.z)<.3)return
    if(!free()){
      if(g.time>refused){refused=g.time+6;g.alert(L('আগে হাতের কাজ শেষ করুন','Finish what you are doing first'))}
      return
    }
    open(station);visit.gate=gate
    // The mark of a job or on the map stays until a train is taken.
    visit.enter({x:g.pos.x,z:g.pos.z,y:g.pos.y})
  }
  function toStreet(station,gate,inward=false){
    const change=visit?.change
    if(visit){refund();shown?.(null);visit=null;quiet(true)}
    g.toFoot();settleIn(inward?facing(gate.door,gate.at(0,1)):gate.yaw)
    g.pos.set(gate.door.x,.13,gate.door.z)
    if(change)changes.pin(change)
  }
  function toPlatform(station,sign,{car=boardingCar,arrived=false,ticket=null,phase,after}={}){
    if(!stations[station.index+sign]&&!arrived)sign=-sign
    g.toFoot()
    open(station)
    const side=sideOf(station,sign),spot=spots.platform(visit.plan,side,arrived?doorAt(car,side):doorAt(car,side)+side*3.4)
    // Whoever gets off looks towards the lift and the stairs.
    place(spot,facing(spot,visit.world(side*5.8,arrived?-12:doorAt(car,side))))
    visit.ticket=ticket;visit.paid=true
    visit.service=platformTrain(station,sign,clock(),phase?{phase,after}:{})
    return visit
  }
  const gateBy=side=>visit.plan.gates.find(q=>q.side===side)||visit.plan.gates[0]
  const onward=(station,sign)=>!!stations[station.index+sign]
  const signHere=()=>visit.side*visit.station.end
  // Is the ticket in hand good for the platform the player stands on?
  const valid=()=>visit.ticket&&!visit.ticket.used&&signTo(visit.station,visit.ticket.to)===signHere()
  const ready=()=>visit?.service&&onward(visit.station,visit.service.sign)?visit.door():null

  function board(to,{walk=false,car=boardingCar}={}){
    const from=visit?.station||desk()?.station
    if(!from||!to||to.id===from.id)return
    const sign=signTo(from,to)
    let ticket=visit?.ticket
    if(!ticket||ticket.used||ticket.to.id!==to.id){ticket=buy(from,to);if(!ticket)return}
    ticket.used=true
    // Whoever steps through an open door takes this train, even the last one.
    const waited=walk||service(from,sign).open?'':untilFirst(from,sign)
    shown?.(null);visit=null
    g.clearKeys();g.waypoint=g.target=null;g.pathTime=0
    ride={origin:from,to,sign,from,next:stations[from.index+sign],at:from.at,t:leaving,walk,car,ticket,
      speed:0,open:1,exterior:false,arriving:false,station:from,side:sideOf(from,sign)}
    g.saveWallet()
    g.alert((waited||'Ticket  ·  ')+pay(ticket.fare)+'  ·  '+from.name+' → '+to.name,waited?4:2.7)
  }
  function alight(at,viaGate=false){
    const {walk,sign,car,ticket}=ride
    camera(null);ride=null;quiet(true)
    if(walk&&!viaGate){
      toPlatform(at,sign,{car,arrived:true,ticket,phase:'stand',after:6})
      g.banner(at.name,'MRT 6  ·  '+at.bn)
      return
    }
    toStreet(at,at.gates.find(q=>q.side===sideOf(at,sign))||at.gates[0])
    g.banner(at.name,'MRT 6  ·  '+at.bn)
  }
  // Get off at the next stop instead. The rest of the ticket is lost.
  function hopOff(){
    if(!ride||ride.arriving||ride.to===ride.next)return
    ride.to=ride.next
    g.alert(L('পরের স্টেশনে নামবেন','Getting off at the next stop')+'  ·  '+L(ride.to.bn,ride.to.name))
  }
  // The stops before the end of the ticket, the next one first. While there are
  // any, the hint line offers Q for it, as on the shuttle and the local train.
  const ahead={via:[],next:null,to:null}
  function trip(){
    const {next,to,sign}=ride
    if(ahead.next!==next||ahead.to!==to){
      ahead.next=next;ahead.to=to;ahead.via=[]
      for(let i=next.index;i!==to.index;i+=sign)ahead.via.push(stations[i])
    }
    return ahead
  }
  // Bring the end of a long ride closer: the train is already braking into it.
  // Asking again never takes it back.
  function finish(){
    const from=stations[ride.to.index-ride.sign],t=Math.max(0,journey(from.at,ride.to.at,0).duration-skipTo)
    if(ride.arriving||ride.next===ride.to&&ride.t>=t)return
    ride.from=from;ride.next=ride.to;ride.t=t
    ride.exterior=false;ride.told=false
  }
  function next(){
    const s=ride.next
    announce('পরবর্তী স্টেশন '+s.bn+'। দরজা বাঁ দিকে খুলবে।','Next station, '+s.name+'. Doors open on the left.')
  }
  function railUpdate(dt){
    const r=ride
    r.t+=dt
    if(r.arriving&&r.t>=0){alight(r.to);return}
    if(r.t<0){
      r.speed=0;r.at=r.from.at;r.station=r.from;r.side=sideOf(r.from,r.sign)
      const start=r.arriving?arriving:r.from===r.origin?leaving:calling
      const opening=r.from===r.origin?1:(r.t-start-.25)*1.7,closing=r.arriving?1:(-r.t-.25)*1.7
      r.open=Math.max(0,Math.min(1,opening,closing))
      r.told=false
    }else{
      if(!r.told){r.told=true;next()}
      const phase=journey(r.from.at,r.next.at,r.t)
      r.open=0;r.station=null;r.at=phase.position;r.speed=phase.speed
      if(phase.done){
        r.from=r.next
        r.arriving=r.from.id===r.to.id
        r.t=r.arriving?arriving:calling
        r.exterior=false
        if(!r.arriving)r.next=stations[r.from.index+r.sign]
        const end=!stations[r.from.index+r.sign]
        announce(r.from.bn+'। '+(end?'এটাই শেষ স্টেশন।':'নামার সময় সাবধান।'),r.from.name+'. '+(end?'This is the last stop.':'Mind the gap.'))
      }
    }
    camera(r,g)
  }
  const calls=()=>ride.t<-.5&&!ride.arriving&&ride.from!==ride.origin

  // Doors, lifts, machines --------------------------------------------------
  const resting=()=>visit?.service?.phase==='closed'
  function prompt(){
    if(ride)return ['E',calls()?L(ride.from.bn+' · নামুন','Step off  ·  '+ride.from.name):L(ride.to.bn+' · পৌঁছান','Arrive at '+ride.to.name)]
    if(visit){
      const {station,ticket}=visit
      if(ready())return ['E',valid()?L(ticket.to.bn+' · ট্রেনে উঠুন','Board  ·  '+ticket.to.name):L(endOf(visit.service.sign).bn+'গামী ট্রেনে উঠুন','Board toward '+endOf(visit.service.sign).name)]
      const lift=visit.lift()
      if(lift)return ['E',lift==='platform'?L('লিফটে প্ল্যাটফর্মে','Take the lift to the platform'):L('লিফটে রাস্তায়','Take the lift to street level')]
      if(resting()&&onward(station,visit.service.sign))return ['E',L('প্রথম ট্রেনের অপেক্ষা · ','Wait for the first train  ·  ')+stamp(firstTrain(station,visit.service.sign))]
      if(visit.machine())return ['E',ticket&&!ticket.used?L('টিকিট বদলান','Change ticket'):station.name+' · Buy metro ticket']
      return ['R',L(station.bn+' · রাস্তায় বের হন','Exit '+station.name)]
    }
    if(!free())return null
    const d=desk()
    if(d)return ['E',d.station.name+' · Buy metro ticket']
    const l=liftDoor()
    return l?['E',L(l.station.bn+' · লিফট','Lift to '+l.station.name+' ticket hall')]:null
  }
  function interact(){
    if(ride){if(calls())alight(ride.from);else finish();return true}
    if(visit){
      const {station,plan}=visit,door=ready()
      if(door){
        if(valid())board(visit.ticket.to,{walk:true,car:door.car})
        else g.openActivities('transit')
        return true
      }
      const lift=visit.lift()
      if(lift==='platform'){
        // Out of the lift with a view along the platform, to where the train comes from.
        const side=Math.sign(visit.p),spot=spots.liftTop(plan,side)
        place(spot,facing(spot,visit.world(side*5.3,-side*60)))
        visit.paid=true;return true
      }
      if(lift){
        const gate=lift==='street'?visit.gate:gateBy(visit.side)
        toStreet(station,gate);g.pos.set(gate.lift.x,.13,gate.lift.z)
        return true
      }
      if(resting()&&onward(station,visit.service.sign)){untilFirst(station,visit.service.sign);visit.service=platformTrain(station,visit.service.sign,clock(),{phase:'in'});return true}
      if(visit.machine()){g.openActivities('transit');return true}
      g.alert(objective());return true
    }
    if(!free())return false
    if(desk()){g.openActivities('transit');return true}
    const l=liftDoor()
    if(!l)return false
    open(l.station);visit.gate=l.gate
    const spot=spots.landing(visit.plan,l.gate)
    g.toFoot();place(spot,facing(spot,l.gate.at(l.gate.top,-6)))
    return true
  }

  // Cards --------------------------------------------------------------------
  function options(){
    if(ride)return [
      card('rail-camera',ride.exterior?'Inside the train':'Outside the train','C  ·  Switch between a window seat and a tracking shot.'),
      ...ride.next.id===ride.to.id||ride.arriving?[]:[card('rail-next','Get off at '+ride.next.name,ride.next.bn+'  ·  Your ticket ends there.')],
      card('rail-arrive','Finish ride','Step off at '+ride.to.name+'.')
    ]
    if(!visit)return desk()?[...tickets(desk().station),...changes.cards(desk().station)]:null
    const {station,zone}=visit,rows=[],up=zone==='platform'||zone==='stairs'
    if(up){
      const sign=signHere(),end=endOf(sign)
      if(onward(station,sign)){
        if(!ready())rows.push(card('platform-walk','Train to '+end.name,objective()))
        rows.push(...tickets(station,sign))
      }
      if(onward(station,-sign))rows.push(card('platform-change','Switch platform','Take the lift for trains toward '+endOf(-sign).name+'.'))
    }else rows.push(...tickets(station))
    // Whoever has arrived wants to know how to go on, before any new ticket.
    const on=[...changes.cards(station),card('change-ride','Rickshaw, CNG or bike','Hail one at the foot of the stairs and choose where to go.')]
    if(visit.ticket?.used)rows.unshift(...on);else rows.push(...on)
    rows.push(card('platform-exit','Back to the street','Leave '+station.name+' station.'))
    return rows
  }
  // Cards for somebody who is nowhere near a station.
  function invitations(){
    const {station}=near(),south=onward(station,1)?1:-1,awake=service(station,south).open
    return {
      ride:card('metro','Metro Rail  ·  MRT 6','Visit '+station.name+' ticket desk. 16 stations from Uttara North to Motijheel  ·  '+when(station,south)+'.'),
      walk:card('metro-platform','MRT 6  ·  Walk the platform','Take the lift at '+station.name+'. '+(awake?'Watch the train arrive and walk to the open doors.':'First train '+stamp(firstTrain(station,south))+'.'))
    }
  }
  // True if the card belonged to the metro.
  function select(id){
    if(ride){
      if(id==='rail-camera')ride.exterior=!ride.exterior
      else if(id==='rail-next')hopOff()
      else if(id==='rail-arrive')finish()
      return true
    }
    if(visit){
      const {station}=visit
      if(id==='platform-exit')cancel()
      else if(id==='change-ride'){cancel();g.stands?.hail()}
      else if(id.startsWith('change-')){
        // On to a bus: the exit first, and the way to the stop once outside.
        const to=changes.pick(station,id)
        if(to){visit.change=to;g.alert(changes.hint(to),4)}
      }
      else if(id==='platform-change'){
        const {ticket}=visit,sign=-signHere()
        if(onward(station,sign)){shown?.(null);toPlatform(station,sign,{ticket})}
      }else if(id==='platform-walk')g.alert(objective())
      else if(id.startsWith('rail-')&&stationId(id)){
        const to=stations.find(s=>s.id===stationId(id))
        if(to.id===station.id)return true
        const door=ready()
        if(door&&signTo(station,to)===visit.service.sign)board(to,{walk:true,car:door.car})
        else if(visit.zone==='pad'||visit.zone==='street hall')board(to)
        else{
          if((visit.zone==='platform'||visit.zone==='stairs')&&signTo(station,to)!==signHere())return true
          const ticket=buy(station,to)
          if(ticket){
            visit.ticket=ticket
            g.saveWallet()
            g.alert('Ticket  ·  '+pay(ticket.fare)+'  ·  Platform '+(signTo(station,to)>0?1:2)+' to '+to.name,3.2)
          }
        }
      }
      return true
    }
    if(id==='metro-platform'){
      const {station}=near(),open=service(station,onward(station,1)?1:-1).open
      toPlatform(station,1,open?{phase:'in',after:7}:{})
      g.banner(station.name,'MRT 6  ·  '+station.bn+'  ·  R for street')
      return true
    }
    if(id==='metro'){
      const {station}=near(),gate=station.gates[0]
      toStreet(station,gate,true)
      g.alert(station.name+'  ·  E for a ticket')
      return true
    }
    if(id.startsWith('change-')){
      const to=desk()&&changes.pick(desk().station,id)
      if(to){changes.pin(to);g.alert(changes.hint(to),4)}
      return true
    }
    if(id.startsWith('rail-')&&stationId(id)){board(stations.find(s=>s.id===stationId(id)));return true}
    return false
  }
  function cancel(){
    if(ride){
      // Nobody pays for a train that has not left yet.
      const back=ride.from===ride.origin&&ride.t<0?ride.ticket:null,at=ride.from
      alight(at,true)
      if(back){g.cash+=back.fare;g.saveWallet();g.alert(L('টিকিট ফেরত','Ticket returned')+'  ·  +'+pay(back.fare))}
      return
    }
    if(visit)toStreet(visit.station,visit.change?.gate||(visit.zone==='platform'||visit.zone==='stairs'?gateBy(visit.side):visit.gate))
  }
  function reset(){
    camera(null);ride=null;quiet(true);shown?.(null)
    if(visit){visit.ticket=null;visit=null}
  }
  function objective(){
    if(ride)return 'MRT 6 · '+ride.from.name+' → '+ride.to.name+'  ·  C view  ·  E '+(calls()?'step off':'arrive')
    if(!visit)return ''
    const {station,zone,ticket,service:s}=visit,mine=ticket&&!ticket.used
    const exits=visit.plan.gates.length>1?'Exits on both sides':'Exit'
    if(visit.change&&(!mine||zone==='hall free'))return changes.hint(visit.change)+'  ·  R for street'
    if(ticket?.used)return zone==='platform'||zone==='stairs'?'Stairs or lift to the ticket hall  ·  R for street':zone==='hall paid'?'Return the ticket at the gate  ·  '+exits:exits+'  ·  R for street'
    if(zone==='platform'||zone==='stairs'){
      const sign=signHere(),end=endOf(sign)
      if(!onward(station,sign))return 'Trains end here  ·  Other platform toward '+endOf(-sign).name
      if(mine&&!valid())return 'Your ticket is for the other platform  ·  G for options'
      if(!s)return 'Platform '+(sign>0?1:2)+'  ·  '+end.name
      if(s.phase==='closed')return 'First train '+stamp(firstTrain(station,sign))
      if(ready())return mine?'E to board  ·  '+ticket.to.name:'E to buy a ticket toward '+end.name+'  ·  G for options'
      const wait=Math.ceil(s.wait())
      return wait>0?'Train toward '+end.name+'  ·  '+wait+' s  ·  Wait at the yellow marks':'Train to '+end.name+' is in  ·  Walk to an open door'
    }
    if(zone==='hall paid')return mine?'Platform '+(signTo(station,ticket.to)>0?1:2)+'  ·  '+ticket.to.name+'  ·  Stairs or lift':'Stairs or lift to the platforms'
    if(mine)return 'Ticket to '+ticket.to.name+'  ·  Through the gate to platform '+(signTo(station,ticket.to)>0?1:2)
    if(zone==='hall free')return 'Buy a ticket at a machine or at the gate'
    if(zone==='landing'||zone==='bridge')return 'Over the bridge to the ticket hall'
    return 'Up to the ticket hall'+(zone==='steps'?'':', or E to ride at once')
  }
  function update(dt){
    quiet()
    if(ride)railUpdate(dt)
    else if(visit){
      visit.follow(g.pos,dt)
      if(visit.outside){
        const {change}=visit
        refund();shown?.(null);visit=null
        if(change)changes.pin(change)
        return
      }
      const {station,ticket}=visit,up=visit.zone==='platform'||visit.zone==='stairs'&&visit.y>visit.plan.floor+2
      if(visit.passed>0&&ticket&&!ticket.used)g.alert(L('প্ল্যাটফর্ম ','Platform ')+(signTo(station,ticket.to)>0?L('১','1'):L('২','2'))+'  ·  '+L(ticket.to.bn,ticket.to.name))
      if(visit.passed<0&&ticket){if(ticket.used)visit.ticket=null;else refund()}
      const sign=signHere()
      if(!up){if(visit.service){visit.service=null;shown?.(null)}}
      else if(visit.service?.side!==visit.side)visit.service=onward(station,sign)?platformTrain(station,sign,clock()):null
      const s=visit.service
      if(s){
        const was=s.phase
        s.advance(dt,clock(),!!visit.door())
        // A train that ends here goes on empty, and the timetable takes over.
        if(!onward(station,s.sign)&&s.phase==='gap')visit.service=null
        else if(was!==s.phase&&s.phase==='in'){const end=endOf(s.sign);announce('প্ল্যাটফর্ম '+(s.sign>0?'১':'২')+'-এ '+end.bn+'গামী ট্রেন আসছে।','The train to '+end.name+' is arriving at platform '+(s.sign>0?1:2)+'.',4)}
      }
      shown??=waitingService(scene)
      shown(visit.service?visit:null,visit.service&&endOf(visit.service.sign),g.time)
    }else if(dt>0){changes.update();stepIn()}
  }
  return {options,changes,invitations,select,prompt,interact,update,cancel,reset,near,
    view(){if(ride)ride.exterior=!ride.exterior},next:hopOff,
    walkable:(x,z)=>!!visit&&visit.walkable(x,z),
    get floor(){return visit?visit.height(g.pos.x,g.pos.z):undefined},
    get visit(){return visit},get riding(){return !!ride},get calling(){return !!ride&&calls()},get active(){return !!(ride||visit)},
    get ticket(){return visit?.ticket||ride?.ticket||null},
    get trip(){return ride?trip():null},
    get train(){return ride||visit?.service||null},
    get objective(){return objective()}}
}
