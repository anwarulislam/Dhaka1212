import {beginSwim,stroke,swimHint,createSwim} from './river-swim.js'
import {landingModel,makeCraft} from './ghat-craft.js'
import {channel,along,distance,bearing,wrap,landing,onJetty,steerBoat,crossing,motorState,course,cruiseSeconds,raceSeconds,fare,prize} from './ghat-channel.js'

const card=(type,label,description)=>({id:'ferry-'+type,label,description})
const dock=channel(0,4)
export function createFerry(g,scene,cam){
  const pier=g.landmarks.byId.get('sadar'),keraniganj=landing(g.city)
  let jetty,launch,motor,trip,craft,swimmer
  const atFarBank=()=>distance(g.pos,keraniganj)<10||onJetty(g.pos.x,g.pos.z,.18)
  const atTerminal=()=>pier.contains(g.pos.x,g.pos.z)
  function updateJetty(){
    const near=distance(g.pos,keraniganj)<284
    if(near&&!jetty)jetty=landingModel(scene)
    if(jetty)jetty.visible=near
  }
  function prompt(){
    if(trip||g.type!=='foot'||g.heat||g.delivery||g.knockedOut)return null
    if(atFarBank())return ['E','Keraniganj · Launch to Sadarghat']
    if(!atTerminal())return null
    const {u,v}=along(g.pos)
    if(Math.abs(u)<3.66&&v> -23&&v<26)return ['E','Launch tickets & boats']
    return null
  }
  function interact(){
    if(prompt())g.openActivities('transit')
  }
  function options(){
    if(trip)return [card('view','Change river camera','C  ·  Three views available.'),card('leave',trip.cruise?'Finish crossing':'Return boat','E  ·  Step off at the pier.')]
    const far=atFarBank()
    if(!atTerminal()&&!far)return [card('visit','সদরঘাট  ·  River terminal','Ride a launch to Keraniganj, drive a speedboat or race on the Buriganga.')]
    const ticket=card('cross',(far?'Sadarghat':'Keraniganj')+'  ·  ৳'+fare,'Passenger launch  ·  Cross the Buriganga in '+cruiseSeconds+' seconds. C changes camera.')
    return far?[ticket]:[ticket,
      card('swim','সাঁতার · Sadarghat dive','WASD to swim, Shift for crawl, hold Space to dive. Collect three submerged rings. ৳130 once per game day.'),
      card('tour','বজ্র ১২১২  ·  Speedboat','Cruise the mapped river. W/S to drive, A/D to turn, Shift to boost, E to dock.'),
      card('race','Buriganga slalom  ·  ৳'+prize,'Clear '+course.length+' gold gates in '+raceSeconds+' seconds. Follow the turn hints and hold Shift for speed.')]
  }
  function reset(){
    trip=null;craft?.hide();g.onFerry=false
    if(jetty)jetty.visible=false
  }
  function disembark(far,title,detail){
    reset()
    const to=far?keraniganj:dock
    g.clearKeys()
    g.pos.set(to.x,far?.13:.201,to.z)
    g.immunity=1.82;g.speed=0;g.yaw=g.camYaw=far?2.63+Math.PI:2.63
    g.target=g.waypoint=null;g.pathTime=0
    updateJetty()
    if(title)g.banner(title,detail,3.4)
  }
  function cancel(){
    if(trip)disembark(!!trip.back)
  }
  function arrive(){
    if(!trip)return
    const far=trip.cruise&&!trip.back
    disembark(far,far?'কেরানীগঞ্জ  ·  Keraniganj':'সদরঘাট  ·  Sadarghat','Press E for river transport')
  }
  function view(){
    if(trip.swim){trip.view=1-trip.view;return}
    trip.view=(trip.view+1)%(trip.cruise?4:3)
    g.alert((trip.cruise?['Tracking camera','Lower deck · W/S walk · A/D turn','Upper deck · W/S walk · A/D turn','River view']:['Chase camera','At the helm','Overhead camera'])[trip.view],1.3)
  }
  function select(id){
    if(trip){
      if(id==='ferry-leave')arrive()
      else if(id==='ferry-view')view()
      return
    }
    if(g.outings?.busy||g.transit?.active||g.heat||g.knockedOut||g.delivery||g.shops?.inside||g.takeover?.busy){
      g.alert('Finish your current activity or lose the police first.');return
    }
    if(id==='ferry-visit'){g.fastTravel(pier.target);return}
    const cruise=id==='ferry-cross',racing=id==='ferry-race',back=atFarBank()
    const swim=id==='ferry-swim'
    if(!cruise&&!racing&&!swim&&id!=='ferry-tour')return
    if(!atTerminal()&&!(back&&cruise)){g.alert('Visit Sadarghat to board.');return}
    if(cruise&&g.cash<fare){g.alert('Launch ticket costs ৳'+fare);return}
    craft=swim?(swimmer??=createSwim(scene,cam)):cruise?(launch??=makeCraft(scene,cam,true)):(motor??=makeCraft(scene,cam,false))
    g.toFoot();g.clearKeys()
    g.immunity=1.32;g.speed=0;g.target=g.waypoint=null;g.pathTime=0
    trip=swim?beginSwim():{...cruise?crossing(0,back):motorState(),elapsed:0,view:0,gate:0,cruise,racing,back}
    g.onFerry=true
    craft.start(trip,g.persona)
    if(swim)g.banner('বুড়িগঙ্গা · Dive','WASD swim · Hold Space under a buoy · E to return')
    else if(cruise){
      g.cash-=fare;g.saveWallet()
      g.banner('এম ভি মেঘনা',back?'Keraniganj → Sadarghat':'Sadarghat → Keraniganj')
    }else{
      g.banner(racing?'Buriganga slalom':'বজ্র ১২১২','W/S throttle  ·  A/D turn  ·  Shift boost  ·  E to dock')
    }
    update(0)
  }
  function input(code,down){
    if(!down){g.keys.delete(code);return}
    if(!trip)return
    if(code==='KeyC'){view();return}
    if(code==='KeyE'||code==='KeyR'){arrive();return}
    g.keys.add(code)
  }
  function update(dt){
    updateJetty()
    const a=trip
    if(!a)return
    a.elapsed+=dt
    if(a.swim){
      if(stroke(g.city,a,dt,g.keys)){
        g.mixer.effect('ui')
        if(a.gate===3&&g.ledger.events.dive?.day!==g.clock.ordinal){
          g.cash+=130;g.ledger.events.dive={day:g.clock.ordinal,score:3}
          g.saveWallet();g.alert('Three rings · +৳130')
        }
      }
    }else if(a.cruise){
      if(a.elapsed>=cruiseSeconds){arrive();return}
      Object.assign(a,crossing(a.elapsed,a.back))
    }else{
      steerBoat(g.city,a,dt,g.keys)
      if(a.racing){
        if(a.elapsed>=raceSeconds){disembark(false,'Time up',a.gate+' of '+course.length+' gates cleared');return}
        if(distance(a,course[a.gate])<8.75){
          a.gate++
          if(a.gate===course.length){
            g.cash+=prize;g.rep+=35;g.saveWallet()
            g.post('Buriganga • '+course.length+' gates in '+a.elapsed.toFixed(1)+' seconds')
            disembark(false,'Buriganga slalom  ·  ৳'+prize,a.elapsed.toFixed(1)+' s  ·  +35 followers')
            return
          }
          g.mixer.effect('ui')
          g.alert('Gate '+a.gate+' cleared',1.22)
        }
        g.target=course[a.gate]
      }
    }
    g.pos.set(a.x,0,a.z);g.yaw=g.camYaw=a.yaw;g.speed=a.speed
    craft.frame(dt,a,g.keys)
  }
  function objective(){
    const a=trip
    if(!a)return ''
    if(a.swim)return swimHint(a)
    if(a.cruise)return (a.view===1?'Lower deck · ':a.view===2?'Upper deck · ':'')+(a.back?'Sadarghat':'Keraniganj')+'  ·  '+Math.ceil(cruiseSeconds-a.elapsed)+'s  ·  C view  ·  E arrive'
    if(a.hit>0)return 'Shallows  ·  Reverse and steer toward open water'
    if(!a.racing)return Math.round(Math.abs(a.speed)*3.6)+' km/h  ·  WASD steer  ·  Shift boost  ·  C view  ·  E dock'
    const next=course[a.gate],angle=wrap(bearing(a,next)-a.yaw)
    const guide=Math.abs(angle)<.083?'↑ Straight':angle>0?'← Left':'Right →'
    return 'Gate '+(a.gate+1)+'/'+course.length+'  ·  '+guide+'  '+Math.round(distance(a,next))+' m  ·  '+Math.ceil(raceSeconds-a.elapsed)+'s  ·  E quit'
  }
  return {options,select,prompt,interact,update,cancel,reset,input,walkable:onJetty,
    get title(){return !trip?'':trip.swim?'Buriganga · Dive':trip.cruise?'MV Meghna':trip.racing?'Buriganga slalom':'Sadarghat speedboat'},
    get swimming(){return !!trip?.swim},get cruise(){return trip?.cruise},get active(){return !!trip},get objective(){return objective()}}
}
