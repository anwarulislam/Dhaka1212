import {footPursuit} from './patrol-officer.js'
import {distance,roadDriver} from './patrol-drive.js'
import {remember as logEntry} from './para-life.js'

// The same visibility check is used by callers and officers. Sample the
// currently loaded street footprints and the hand-built landmark walls.
export function sight(g,p){
  if(Math.abs((g.pos.y||0)-(p.y||0))>2.5)return false
  const dx=g.pos.x-p.x,dz=g.pos.z-p.z
  const n=Math.ceil(Math.hypot(dx,dz)/1.32)
  for(let i=1;i<n;i++){
    const x=p.x+dx*i/n,z=p.z+dz*i/n
    const floor=g.landmarks?.height(x,z,0,.08)
    if(floor!==undefined){
      if(floor===null||floor>.65)return false
    }else if(g.city.footpaths&&!g.city.footpaths.canStand(x,z))return false
  }
  return true
}

export function seesPlayer(g,c){
  const d=distance(g.pos,c.pos)
  const range=(g.blackout?23:g.night?43:62)*(g.rain?.77:1)
  if(d>range)return false
  const facing=(c.pos.x-g.pos.x)*Math.sin(c.yaw)+(c.pos.z-g.pos.z)*Math.cos(c.yaw)
  if(d>range*.31&&facing<d*.33)return false
  return sight(g,c.pos)
}

export function witnesses(g,walkers){
  let caller,closest=Infinity
  const reach=(g.blackout?10:g.night?16:23)*(g.rain?.81:1)
  for(const w of walkers){
    w.userData.witness=null
    if(!w.visible||w.userData.engaged)continue
    const d=distance(w.position,g.pos)
    if(d>reach||!sight(g,w.position))continue
    w.userData.witness={x:g.pos.x,z:g.pos.z,until:g.time+2.7,record:false}
    // Someone already crossing a street should clear traffic first.
    if(d>5&&d<closest&&w.position.y>.08){closest=d;caller=w}
  }
  if(caller){
    caller.userData.witness.record=true
    caller.userData.witness.until=g.time+3.65
  }
  return caller
}

const remember=p=>({x:p.x,z:p.z})
// These are gameplay limits based on the width of the current street.
// A passing glimpse or slowing down after a warning never costs money.
function trafficCheck(city,cops){
  let tracked=null,warning=0,cooldown=0
  function reset(streaming=false){
    tracked=null
    if(!streaming)warning=cooldown=0
  }
  function update(g,dt){
    warning=Math.max(0,warning-dt)
    cooldown=Math.max(0,cooldown-dt)
    const speed=Math.round(Math.abs(g.speed)*3.6)
    if(cooldown||g.heat||g.story||!g.body||!Number.isFinite(g.cash)||speed<48||
      g.onBoat||g.onTrain||g.transit?.riding||g.ferry?.active||g.alap?.riding||
      g.race||g.rally?.active||g.outings?.busy||g.takeover?.busy||g.heist?.busy||
      !['sedan','bike','bus','cng'].includes(g.type)){
      tracked=null
      return
    }
    const road=city.surface(g.pos.x,g.pos.z,0)?.edge
    if(!road){tracked=null;return}
    const limit=road.width<=10?40:road.width<17?55:70
    if(speed<limit+8){tracked=null;return}
    if(tracked?.vehicle!==g.body||tracked.limit!==limit)
      tracked={vehicle:g.body,limit,seconds:0,check:0,warned:false}
    tracked.check-=dt
    if(tracked.check<=0){
      tracked.check=.1
      if(!cops.some(c=>c.active&&c.rig.visible!==false&&seesPlayer(g,c))){
        tracked.seconds=0;tracked.warned=false
        return
      }
    }
    tracked.seconds+=Math.min(dt,.125)
    if(!tracked.warned&&tracked.seconds>=.24){
      tracked.warned=true
      if(!warning){
        g.alert?.('Traffic patrol  ·  Slow down to '+limit+' km/h',1.7)
        warning=4
      }
    }
    if(tracked.seconds<1.85||!cops.some(c=>c.active&&c.rig.visible!==false&&seesPlayer(g,c)))return
    const fee=speed-limit>=35?120:speed-limit>=20?80:45
    const paid=Math.max(0,Math.min(fee,g.cash))
    const detail=speed+' km/h in a '+limit+' zone'
    g.cash-=paid
    const news='Traffic patrol · '+city.district(g.pos)+' · '+detail+' · ৳'+paid+' paid'
    if(g.ledger?.log)logEntry(g.ledger.log,'−৳'+paid+' · Speeding · '+detail)
    g.alap?.news?.(news)
    g.alert?.('Speeding ticket  ·  '+detail+'  ·  −৳'+paid,3)
    g.saveWallet?.()
    tracked=null;cooldown=75
  }
  return {update,reset}
}

// Tow only the currently driven garage vehicle. Disembark normally first
// so no phantom rider, camera state or collision entry survives the tow.
function impound(g,parked){
  const car=g.body,type=g.type
  if(!car?.owned||type!==car.type||!g.ledger||!g.toFoot||g.alap?.riding||
    !g.outings?.portfolio?.rides?.includes(type)||g.ledger.impound?.[type])return null
  g.toFoot()
  if(g.type!=='foot')return null
  const i=parked.indexOf(car)
  if(i>=0)parked.splice(i,1)
  if(g.lastRide===car)g.lastRide=null
  car.rig?.removeFromParent()
  const fine=150+50*Math.min(3,g.heat)
  g.ledger.impound??={}
  g.ledger.impound[type]={fine,day:g.clock?.ordinal??0}
  g.alap?.news?.('Impound · '+type+' · Recover from Alap Garage for ৳'+fine)
  g.outings.recordRide?.(car)
  g.saveWallet?.()
  return {type,fine}
}

export function createPatrol({scene,city,cops,walkers,parked,drivers,overlap,discard,routine}){
  const foot=scene&&footPursuit(scene,city,cops,drivers,parked,sight)
  const traffic=trafficCheck(city,cops)
  const reports=new Map()
  let custody=null
  function record(g){
    if(g.story)return
    const district=city.district(g.pos),key=g.persona+'-'+district
    const last=reports.get(key)
    const repeat=last?.until>g.time
    const repeated=repeat&&g.time-last.last>9
    reports.set(key,{last:g.time,until:g.time+240,repeat:repeated||repeat&&last.repeat})
    if(repeated)g.post?.('Neighbourhood watch • Another assault in '+district+'. The patrol recognises the description.')
  }
  function detain(g,surrendered){
    if(!g.heat||g.story||custody||g.onBoat||g.onTrain||g.transit?.riding||g.ferry?.active)return false
    if(g.rally?.active)g.rally.reset()
    custody={remaining:surrendered?4:6,fee:surrendered?75:150,surrendered}
    g.clearKeys?.()
    g.speed=g.arrest=g.pursuit=0
    if(g.seat)g.outings?.stand?.()
    if(!surrendered)custody.tow=impound(g,parked)
    const extra=custody.tow?'  ·  '+custody.tow.type+' towed to Alap Garage':''
    g.banner?.(surrendered?'Surrendered':'In custody','Fine ৳'+custody.fee+'  ·  '+custody.remaining+' seconds'+extra,2.8)
    if(g.contacts)g.alert?.('B  ·  Appeal with one connection to waive the fine',custody.remaining)
    return true
  }
  function discharge(g,appeal){
    const {tow}=custody
    const paid=appeal?0:Math.min(g.cash,custody.fee)
    g.cash-=paid
    if(paid&&g.ledger?.log)logEntry(g.ledger.log,'−৳'+paid+' · Custody fine')
    custody=null
    g.heat=g.arrest=g.pursuit=0
    free(g)
    g.banner?.('Released',appeal?'Appeal accepted  ·  One connection used':'Fine paid  ·  ৳'+paid,2)
    g.alert?.(tow?'Open Alap Garage  ·  '+tow.type+' release fee ৳'+tow.fine:
      appeal?'মামা সিস্টেম  ·  The fine was waived':'You are free to go',tow?4:2)
    if(g.saveWallet)g.saveWallet()
    else g.shops?.save?.()
  }
  function appeal(g){
    if(!custody||!g.contacts)return false
    g.contacts--
    discharge(g,true)
    return true
  }
  const driver=roadDriver(city,cops,parked,drivers,walkers,overlap)
  let records=new WeakMap()
  let incident,siren=false,elapsed=0,low=0
  function release(c){
    c.path=null;c.lastAim=null;c.sees=false;c.repath=0;c.nextCall=0
    c.obj.userData.routine=true
  }
  function reset(streaming=false){
    traffic.reset(streaming)
    if(!streaming){reports.clear();custody=null}
    for(const c of cops)foot?.release(c)
    records=new WeakMap()
    incident=null;siren=false;elapsed=0;low=0
    for(const c of cops)release(c)
    for(const w of walkers)w.userData.witness=null
  }
  function respond(c){
    if(c.obj.userData.routine){
      c.obj.userData.routine=false;c.path=[];c.repath=0;c.lastAim=null
      c.segment=c.next=c.previous=null
    }
  }
  function free(g){
    g.pursuit=0;incident=null;siren=false
    for(const c of cops)release(c)
  }
  function report(g){
    const witness=witnesses(g,walkers)
    const vehicle=g.type!=='foot'&&g.body
    const flagged=vehicle&&records.get(vehicle)>elapsed
    const area=city.district(g.pos)
    const delay=area==='Gulshan'||area==='Banani'?1.45:area==='Keraniganj'||area==='Uttara'?3.2:2.2
    const file=reports.get(g.persona+'-'+area)
    const known=file?.repeat&&file.until>g.time
    const pending=incident?.pending??(flagged?.34:known?.51:witness?.85:delay)
    if(flagged&&!incident)g.post?.('Patrol • This '+g.type+' matches an earlier report. Officers are already on the way.')
    if(vehicle&&witness)records.set(vehicle,elapsed+180)
    const previous=incident
    incident={known:remember(g.pos),heat:g.heat,witness,pending,age:0,enRoute:previous?.enRoute||0,
      hits:g.hits,check:0,lost:0,tracked:false,cool:0,quiet:false,
      broadcast:previous?.broadcast||false}
    g.pursuit=0
    for(const c of cops)c.nextCall=0
  }
  function update(dt,g,roads){
    elapsed+=dt
    if(custody){
      foot?.hold(g)
      custody.remaining-=dt
      siren=false
      if(custody.remaining<=0)discharge(g,false)
      return 0
    }
    traffic.update(g,dt)
    if(!g.heat){
      if(incident)free(g)
      for(const [i,c] of cops.entries()){
        if(foot?.step(c,g,dt,null,true)!=null)continue
        if(!c.active&&(i||elapsed<low||elapsed<7||g.settings?.quality==='Performance'||g.transit?.riding||g.onFerry))continue
        if(!c.active)low=elapsed+11
        routine(c,dt,g)
      }
      return 0
    }
    if(!incident||g.heat>incident.heat||incident.hits!==g.hits||(!g.pursuit&&incident.cool>0))report(g)
    const r=incident
    r.age+=dt;r.enRoute+=dt;r.pending=Math.max(0,r.pending-dt)
    const witness=r.witness
    if(witness&&!r.broadcast&&r.age>.84&&witness.visible&&!witness.userData.engaged&&witness.userData.witness?.record){
      r.broadcast=true
      g.post?.('Street video • A passer-by in '+city.district(g.pos)+' sent the location to a patrol.')
      if(sight(g,witness.position))r.known=remember(g.pos)
    }
    // Respond to the last position actually reported. Once the chase is
    // underway, a turn into a courtyard can leave both officers searching.
    r.check-=dt
    if(r.check<=0){
      r.check=.145
      for(const c of cops)c.sees=c.active&&(foot?.sees(c,g)??seesPlayer(g,c))
      r.tracked=cops.some(c=>c.sees)
      if(r.tracked){
        r.pending=0
        if(g.type!=='foot'&&g.body)records.set(g.body,elapsed+180)
      }
    }
    if(r.tracked){
      r.lost=0;r.known=remember(g.pos);r.quiet=false;g.pursuit=0
    }else if(!r.pending)r.lost+=dt
    let pressure=0
    siren=false
    for(const [i,c] of cops.entries()){
      if(c.active&&distance(g.pos,c.pos)>184){foot?.release(c);discard(c);release(c)}
      const assigned=i===0||(g.heat>=2&&r.enRoute>2.65)||c.sees
      if(r.pending||!assigned){
        if(!c.obj.userData.routine)release(c)
        if(c.active&&foot?.step(c,g,dt,null,true)==null)routine(c,dt,g)
        continue
      }
      respond(c)
      if(!c.active){
        if(elapsed<c.nextCall||distance(r.known,g.pos)>95)continue
        c.nextCall=elapsed+1.12
        if(!driver.dispatch(c,g,r.known,i,roads))continue
      }
      let target=r.known
      // The second unit tries to cut ahead of a moving vehicle while
      // the first follows. Do not predict unseen movements.
      if(i&&r.tracked&&g.type!=='foot'&&g.speed>7){
        const lead=Math.min(23,g.speed*1.22)
        target={x:g.pos.x-Math.sin(g.yaw)*lead,z:g.pos.z-Math.cos(g.yaw)*lead}
      }
      const chase=foot?.step(c,g,dt,target,r.lost>4.6)
      if(chase!=null){
        pressure+=chase
        continue
      }
      driver.drive(c,dt,g,target,i>0)
      const gap=distance(c.pos,g.pos)
      if(gap<84&&r.lost<3.25)siren=true
      if((!foot||g.type!=='foot')&&c.sees&&gap<4.35+(g.body?.l||0)*.5&&Math.abs(g.speed)<4.45&&!g.knockedOut)pressure+=dt
    }
    // A getaway is earned only while out of sight. Weather affects both
    // range and search duration. Babu's local ties still remove two levels.
    if(r.lost>1.18&&g.arrest<=0){
      r.quiet=true
      g.pursuit+=dt*(g.blackout?2:g.rain?1.31:g.night?1.12:1)
      const time=8+g.heat*1.9
      r.remaining=Math.ceil(Math.max(0,time-g.pursuit))
      if(g.pursuit>=time){
        g.heat=Math.max(0,g.heat-(g.persona===2?2:1));g.pursuit=0
        r.heat=g.heat
        if(!g.heat){
          free(g)
          g.alert?.('Police evaded',2.4)
          return 0
        }
        r.remaining=Math.ceil(8+g.heat*1.9)
      }
    }
    r.cool=g.pursuit
    return Math.min(pressure,dt*1.36)
  }
  reset()
  return {update,reset,record,appeal,
    surrender:g=>detain(g,true),capture:g=>detain(g,false),
    get detained(){return !!custody},
    get siren(){return siren},
    get status(){
      if(custody)return 'HELD '+Math.ceil(custody.remaining)+'s'
      if(incident?.tracked&&foot?.active())return 'FOOT PURSUIT'
      const a=incident
      return !a?'':a.quiet?'SEARCH '+a.remaining+'s':a.tracked?'SPOTTED':a.pending?'REPORTED':'DISPATCHED'
    },
    get hint(){
      if(custody)return 'Detained  ·  ৳'+custody.fee+' fine or B to appeal'
      const a=incident
      if(!a)return 'Lose the patrol or call a connection with B.'
      if(a.quiet)return 'Stay out of sight  ·  B to call a connection'
      if(a.tracked)return 'Break line of sight  ·  B to call a connection'
      return a.witness&&!a.broadcast?'A witness is recording  ·  Leave the street':'Patrol responding  ·  B to call a connection'
    }}
}
