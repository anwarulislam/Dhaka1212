import * as T from 'three'
import {createNavigation,navigationPoint} from './navigation.js'
import {nextTurn} from './navigation-turns.js'
import {bindDirections} from './navigation-sign.js'
import './navigation-hud.css'
import {cityMap,cityMini} from './city-map.js'
import {digits,banglaDistance} from './first-invitation.js'
import {areaName} from './nikunja-names.js'
import {characters,track} from './story.js'
import {drawMap,drawMini} from './map.js'
import {route,dist,district,clamp,routeMetres,distanceLabel} from './routes.js'
const $=id=>document.getElementById(id)
const last={}
function html(id,value){
  if(last[id]!==value){last[id]=value;$(id).innerHTML=value}
}
export function createHud(g,scene,camera,panel){
  const pin=$('pin')
  const ring=new T.Mesh(new T.RingGeometry(2.46,2.65,64),new T.MeshBasicMaterial({color:0xffad25,transparent:true,opacity:.91,side:T.DoubleSide,depthWrite:false}))
  ring.rotation.x=-Math.PI*.5
  scene.add(ring)
  const beacon=new T.Mesh(new T.CylinderGeometry(2.65,2.65,.75,64,1,true),new T.MeshBasicMaterial({color:0xffb73e,transparent:true,opacity:.17,side:T.DoubleSide,depthWrite:false}))
  scene.add(beacon)
  g.hideMarkers=()=>{ring.visible=beacon.visible=false}
  const navigation=g.city?createNavigation(g,nextTurn):null
  let miniTime=0,directions
  g.banner=(heading,sub,secs=3.2)=>{g.bannerTime=secs;html('banner','<small>'+sub+'</small><strong>'+heading+'</strong>')}
  g.alert=(text,secs=2.6)=>{g.alertTime=secs;html('alert',text)}
  g.drawMap=(canvas,info)=>(g.city?cityMap:drawMap)(canvas,info,g)
  const marker=new T.Vector3()
  function markerUpdate(){
    const target=navigationPoint(g,g.target)
    ring.visible=beacon.visible=!!target&&!g.onTrain&&!g.onBoat&&!g.viewfinder
    pin.hidden=!ring.visible
    if(pin.hidden)return
    const d=Math.round(dist(g.pos,target))
    const altitude=target.y??0
    ring.position.set(target.x,altitude+.16,target.z)
    beacon.position.set(target.x,altitude+.29+.11*Math.sin(g.time*3),target.z)
    marker.set(target.x,altitude+2.86+Math.cos(g.time*2.8)*.16,target.z).project(camera)
    const behind=marker.z>1||marker.z< -1
    const x=behind?(marker.x<0?94:6):clamp(marker.x*50+50,6,94)
    // Leave space for both sides of the distance label on narrow phones.
    pin.style.left=g.nav?.next?'clamp(3.5rem,'+x+'%,100% - 3.5rem)':x+'%'
    pin.style.top=(behind?51:clamp(50-marker.y*50,25,76))+'%'
    if(g.target.regular&&g.type==='foot'?g.nav?.next?.turn==='arrive':d<6)pin.hidden=true
    const routed=target.resident||g.nav?.next
    const label=routed?(g.settings.subtitle==='বাংলা'?banglaDistance(g.cityLength):g.cityLength):d+' M'
    html('pin',g.nav?.blocked||routed&&!g.path.length?'':'<span>'+label+'</span>')
  }
  function trainHUD(){
    html('mission','<small>Chapter 02 &nbsp; / &nbsp; '+Math.ceil(g.gap)+' m</small><strong>শেষ লোকাল</strong><p>Catch the man in yellow before he reaches the locomotive.</p>')
    html('hints','<kbd>W</kbd> Run <kbd>A D</kbd> Dodge <kbd>Space</kbd> Jump')
    html('prompt','');html('dialogue','')
  }
  // One plot of the Parliament also carries the road beside it. While somebody
  // is on the grounds, the plot says what it is shown as.
  const place=()=>g.landmarks?.current?.shownAs||g.landmarks?.current
  function hud(dt){
    g.talkTime-=dt;g.bannerTime-=dt;g.alertTime-=dt
    if(g.bannerTime<=0)html('banner','')
    if(g.alertTime<=0)html('alert','')
    $('viewfinder').hidden=!g.viewfinder||g.onTrain
    $('radar').hidden=$('speed').hidden=g.onTrain
    const person=characters[g.persona]
    $('portrait').style.backgroundPosition=person.portrait
    html('cash',person.name+'<div>৳ '+g.cash.toLocaleString('en-US')+'</div>')
    html('heat',g.heat?(g.traffic?.patrol?.status||'WANTED')+' &nbsp; '+'◆'.repeat(g.heat)+(g.arrest>0?' &nbsp; '+Math.floor(g.arrest/3*100)+'%':''):'')
    const flying=g.flight?.active,flight=g.flight?.state
    if($('business'))$('business').hidden=!g.city||!!flying
    $('instruments').hidden=!flight
    const mode=flying?'flight':g.dining?.seated?'table':g.transit?.riding?'rail':g.type==='cycle'?'cycle':g.city&&g.type!=='foot'&&!g.onBoat&&!g.onTrain?(g.type==='rickshaw'?'rickshaw':'drive'):'street'
    if($('touch').dataset.mode!==mode)touchControls(mode)
    if(flight){
      // g.yaw is positive towards -X. Pilots measure clockwise from north.
      const heading=(Math.round(-flight.yaw*180/Math.PI)%360+360)%360
      const bearing=['N','NE','E','SE','S','SW','W','NW'][Math.round(heading/45)%8]
      html('heading',String(heading).padStart(3,'0')+'° &nbsp; '+bearing)
      html('metres',String(Math.round(flight.h)))
      const rate=Math.abs(flight.vz)<.05?0:flight.vz
      html('climb',(rate>0?'+':'')+rate.toFixed(1))
      const plane=flight.kind==='plane'
      const power=Math.round(100*(plane?flight.throttle:flight.rpm))
      html('powerType',plane?'THR':'RPM')
      html('rpm',String(power))
      $('powerBar').style.setProperty('--power',power+'%')
    }
    const foot=g.type==='foot',display=!g.onTrain&&!g.onBoat
    const intro=g.lane?.opening.point,bn=g.settings.subtitle==='বাংলা'
    const state=intro?(foot?'foot':'ride'):''
    if($('hud').dataset.invite!==state)$('hud').dataset.invite=state
    $('health').hidden=!display||!foot&&g.health===100
    $('health').firstChild.textContent=g.blocking?'Guard':g.combo?'Hit × '+g.combo:'HP '+Math.ceil(g.health)
    $('health').lastChild.firstChild.style.width=g.health+'%'
    $('damage').style.opacity=g.hitFlash||0
    $('mountButton').hidden=flying||!display||!!g.friend?.riding||!!g.alap?.riding||!!g.traffic?.patrol?.detained||!!g.landmarks?.remote||!!g.seat||foot&&g.pos.y>1&&!g.city?.driveway?.(g.pos.x,g.pos.z,g.pos.y,.26,true)||g.onFerry||g.transit?.riding||g.heist.busy||g.knockedOut||g.takeover.busy
    const mountText=intro&&!foot?(bn?'বাইক থেকে নামুন':'Get off the bike'):foot?(g.city?g.takeover.target()?.label||'Find a vehicle':g.nearCar()?'Enter '+g.nearCar().type:'Find a vehicle'):g.exiting?'Braking…':'Exit vehicle'
    if($('mountButton').dataset.action!==mountText){
      $('mountButton').dataset.action=mountText
      $('mountButton').innerHTML='<kbd>F</kbd>'+mountText
    }
    if(foot&&g.city&&(g.dining?.prompt()||g.cycles?.prompt()||g.flight?.prompt()||(g.living?.calm||g.room)&&!g.takeover.target()))$('mountButton').hidden=true
    if(g.onTrain){directions(null);markerUpdate();trainHUD();return}
    miniTime-=dt
    if(navigation){
      if(navigation.update(dt))g.cityLength=distanceLabel(Math.round(routeMetres(g.path)))
      directions(intro?null:g.nav,bn)
    }else if((g.pathTime-=dt)<=0){
      g.path=g.target?(g.onBoat?[g.pos,g.target]:route(g.pos,g.target,g.closed)):[]
      g.pathTime=.18
    }
    markerUpdate()
    if(miniTime<=0){(g.city?cityMini:drawMini)($('mini'),g);miniTime=.095}
    html('district',place()?.name||(g.onBoat?'Buriganga':g.city?areaName(g.pos.x,g.pos.z)||g.city.district(g.pos):district(g.pos)))
    const speed=Math.abs(g.speed)*3.6
    if(!flying)html('speed',g.type==='foot'?'<span>On foot</span>':'<strong>'+Math.round(speed).toString().padStart(2,'0')+'</strong><div><b style="width:'+Math.min(100,speed/1.17)+'%"></b></div>'+(g.onBoat||flying||g.type==='cycle'||g.type==='rickshaw'?'':(g.motion.gear||'R')+' &nbsp; / &nbsp; ')+g.type+' &nbsp; <span>KM/H</span>')
    if(flying)html('speed','<strong>'+Math.round(speed)+'</strong><span>KM/H · '+g.type+'</span>')
    if(g.friend?.riding)html('speed','<span>Passenger</span>')
    if(g.onFerry||g.transit?.riding)html('speed',g.onFerry?'<strong>'+Math.round(speed)+'</strong><span>KM/H · River</span>':g.transit?.service?'<span>'+g.transit.service+'</span>':g.transit?.express?'<span>Intercity</span>':'<span>MRT LINE 6</span>')
    const b=g.beat
    let sub=g.delivery?'City Courier':g.onBoat?'River run':g.heist?.active?'Heist':b?'Chapter 0'+b.chapter:g.race?'Time trial':g.waypoint?'Navigation':'Free roam'
    let title=g.onBoat?'Sadarghat Express':g.heist?.active?g.heist.title:b?b.name:g.race?'Hatirjheel sprint':g.waypoint?district(g.waypoint):'ঢাকা ১২১২'
    let objective=g.onBoat?'Delivery gate '+g.boatState.index+' of '+g.boatState.count+'  ·  R to return':g.heist?.active?g.heist.task:b?b.task:g.race?'Checkpoint '+g.race+' of '+(track.length-1):g.waypoint?'Follow the amber route.':'Find a heist, speedboat run or night race on the map.'
    if(g.city){
      const street=g.city.nearest(g.pos.x,g.pos.z).edge
      title=g.delivery?.name||g.waypoint?.name||(g.waypoint?areaName(g.waypoint.x,g.waypoint.z)||g.city.district(g.waypoint):street.name||areaName(g.pos.x,g.pos.z)||g.city.district(g.pos))
      objective=g.waypoint?'Follow the amber route  ·  '+g.cityLength:(foot?'WASD to walk  ·  Shift to sprint':'M for shops and fast travel')
      if(g.waypoint&&!g.delivery&&(g.nav?.next||g.nav?.blocked)){
        const mode=foot?(bn?'হেঁটে':'On foot'):(bn?'পথ':'Route')
        sub=g.nav.blocked?mode:mode+'  ·  '+(bn?banglaDistance(g.cityLength):g.cityLength)
        if(bn&&g.waypoint.bn)title=g.waypoint.bn
        objective=''
      }
      if(!g.waypoint&&!g.delivery){
        const site=place()
        sub=g.clock.label+' · '+g.clock.stamp+' · '+(g.clock.festival||g.clock.season)
        if(site)title=site.name
        objective=site?site.bn:'M for flights, bicycle hire & dining'
      }
      if(g.waypoint?.guide)objective='Ask for a passport stamp · E to talk'
      if(g.landmarks?.remote)objective=g.landmarks.remote.region+' · G for campuses · R to return'
      if(g.delivery){
        sub=bn?'সিটি কুরিয়ার':'City Courier'
        if(g.path.length)sub+='  ·  '+(bn?banglaDistance(g.cityLength):g.cityLength)
        objective=bn?'বৃত্তের ভেতরে থামুন ও E চাপুন':'Stop in the ring and press E'
      }
    }
    if(intro){
      sub=(bn?'তাঁতীবাজার':'Tatibazar')+'  ·  '+(bn?digits(g.clock.stamp):g.clock.stamp)
      title=bn?'বিয়ের দাওয়াত':'A wedding invitation'
      objective=bn?'জুঁই আপনাকে ডাকছে।':'Jui is waving you over.'
      if(foot&&dist(g.pos,intro)>2.9)objective=bn?'হলুদ জামা পরা জুঁইয়ের কাছে যান।':'Walk over to Jui in yellow.'
    }else if(g.waypoint?.resident){
      sub=bn?'১২ নম্বর গলি  ·  '+digits(g.clock.stamp):'Lane 12  ·  '+g.clock.stamp
      const metres=bn?banglaDistance(g.cityLength):g.cityLength
      objective=(bn?'হলুদ পথ ধরে যান':'Follow the amber route')+'  ·  '+metres
      if(!g.path.length)objective=bn?'রাস্তা বন্ধ। মানচিত্র দেখুন।':'Road closed. Check the map.'
    }
    if(g.waypoint?.happening&&g.happenings?.notice){
      sub='Calendar · '+g.clock.stamp;title=g.happenings.notice
      objective='Walk to the marker · Press E'
    }
    if(g.combat?.benchNear?.()&&!g.seat&&!g.outings?.busy&&foot)objective='Y · Sit down'
    if(g.alap?.objective){
      const target=g.alap.objective
      sub='আলাপ · '+g.clock.stamp;title=target[0];objective=target[1]
    }
    if(g.motion?.wheelie>.12&&g.type==='bike'){
      title='Wheelie · '+Math.floor(g.motion.wheelieDistance)+' m';objective='Best · '+Math.floor(Math.max(g.ledger?.wheelie||0,g.motion.bestWheelie||0))+' m'
    }
    if(g.outings?.objective){
      sub=bn?'কাজ':'Activity';title=g.transit?.service||g.outings.title
      objective=g.outings.objective
    }
    const activity=g.dining?.objective||g.cycles?.objective
    if(activity&&!g.outings?.objective&&!g.alap?.objective)[title,objective]=activity
    if(flying){
      sub='MEGHNA  /  FLYING CLUB';title=g.flight.kind==='plane'?'Airplane':'Helicopter';objective=g.flight.readout
    }
    if(g.heat&&b?.clear)objective='Evade police or press B to call a connection.'
    if(g.heat&&g.traffic?.patrol&&!g.outings?.objective&&!g.delivery)objective=g.traffic.patrol.hint
    g.objective=objective
    const timer=g.timer?' &nbsp; / &nbsp; '+Math.ceil(g.timer)+' s':''
    html('mission','<small>'+sub+timer+'</small><strong>'+title.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</strong><p>'+objective+'</p>')
    const line=g.line
    html('dialogue',g.talkTime>0&&line?'<b>'+characters[line.speaker].name+'</b>'+ (g.settings.subtitle==='বাংলা'?line.bn:line.en):'')
    const prompt=g.onBoat||g.traffic?.patrol?.detained||g.heist?.busy?null:g.prompt()
    const visiblePrompt=prompt&&prompt[0]!=='F'&&!prompt[1].startsWith('Enter ')
    html('prompt',visiblePrompt?'<kbd>'+prompt[0]+'</kbd>'+prompt[1]:'')
    $('prompt').classList.toggle('tap-interact',!!(g.city&&visiblePrompt&&prompt[0]==='E'))
    $('hud').toggleAttribute('data-seated',!!g.seat?.living)
    if(!intro&&!g.traffic?.patrol?.detained&&g.canHit&&foot&&!g.viewfinder&&(!prompt||prompt[0]==='F'))html('prompt','<kbd>J</kbd> Punch &nbsp; <kbd>K</kbd> Block')
    const actions=g.rally?.run?.phase==='race'&&!foot?'<kbd>W A S D</kbd> Drive <kbd>Shift</kbd> Boost <kbd>E</kbd> Focus <kbd>R</kbd> Recover':foot?'<kbd>W A S D</kbd> Walk <kbd>Shift</kbd> Sprint <kbd>J</kbd> Punch <kbd>K</kbd> Block':'<kbd>W A S D</kbd> Drive <kbd>Space</kbd> Brake'+(g.city?' <kbd>H</kbd> '+(g.type==='rickshaw'?'Bell':'Horn'):'')
    if(intro){
      const key=foot?'W A S D':'W'
      const travel=foot?(bn?'হাঁটুন':'Walk'):(bn?'এগিয়ে যান':'Ride on')
      html('hints','<kbd>'+key+'</kbd> '+travel+' <kbd>M</kbd> '+(bn?'মানচিত্র':'Map'))
      return
    }
    html('hints',flying?g.flight.help:g.flashmob?.help?g.flashmob.help:g.living?.help?g.living.help:g.type==='cycle'?'<kbd>W</kbd> Pedal <kbd>Shift</kbd> Sprint <kbd>Space</kbd> Stop <kbd>H</kbd> Bell <kbd>F</kbd> Dismount <kbd>M</kbd> Map':g.dining?.seated?(prompt?.[1]==='Finish meal'?'<kbd>E</kbd> Finish meal':'<kbd>E</kbd> Table menu <kbd>Y</kbd> Stand up'):g.friend?.riding?'<kbd>C</kbd> View <kbd>E</kbd> Get off':g.ferry?.swimming?'<kbd>WASD</kbd> Swim <kbd>Space</kbd> Dive <kbd>Shift</kbd> Crawl <kbd>E</kbd> Dock':g.ferry?.cruise?'<kbd>C</kbd> Deck view <kbd>W S</kbd> Walk <kbd>A D</kbd> Turn <kbd>E</kbd> Arrive':g.transit?.onPlatform?'<kbd>W A S D</kbd> Walk <kbd>E</kbd> Board <kbd>G</kbd> Direction <kbd>R</kbd> Street':g.landmarks?.remote?'<kbd>G</kbd> Campus passport <kbd>R</kbd> Return to Dhaka':g.seat?'<kbd>E</kbd> Stand up':g.onFerry?'<kbd>W A S D</kbd> Pilot <kbd>Shift</kbd> Boost <kbd>C</kbd> View <kbd>E</kbd> Dock':g.transit?.calling?'<kbd>C</kbd> View <kbd>E</kbd> Step off':g.transit?.connection?.via?.length?'<kbd>C</kbd> View <kbd>Q</kbd> Exit at next stop <kbd>E</kbd> Arrive':g.transit?.riding?'<kbd>C</kbd> View <kbd>E</kbd> Arrive':g.onBoat?'<kbd>W A S D</kbd> Pilot <kbd>Shift</kbd> Boost <kbd>Space</kbd> Brake <kbd>R</kbd> Leave':actions+(g.city?' <kbd>G</kbd> Activities <kbd>P</kbd> Alap':'')+' <kbd>1 2 3</kbd> Switch <kbd>M</kbd> Map <kbd>Esc</kbd> Pause')
  }
  g.bindHud=()=>{
    miniTime=0
    navigation?.reset()
    directions=bindDirections()
    if($('business'))$('business').hidden=!g.city
    $('osm').hidden=!g.city
    // Check again on release. A passer-by may have moved out of range
    // between touch and click, in which case E would otherwise mount a car.
    $('prompt').onclick=()=>{
      if(!g.city||!$('prompt').classList.contains('tap-interact'))return
      const current=g.prompt()
      if(current?.[0]!=='E'||$('prompt').textContent!=='E'+current[1])return
      g.input('KeyE',true);g.input('KeyE',false)
    }
    $('mountButton').onclick=()=>{
      if(g.type==='foot'&&!g.nearCar()){
        const a=g.traffic.parked.slice().sort((a,b)=>dist(a.pos,g.pos)-dist(b.pos,g.pos))[0]
        if(g.outings?.busy)g.alert('Your active route stays marked · Look for a parked vehicle')
        else if(g.delivery)g.alert('A parcel is in transit  ·  P to cancel the delivery')
        else if(a&&g.city){g.waypoint={x:a.pos.x,z:a.pos.z};g.pathTime=0;g.alert('Walk to the amber parking marker')}
        else g.alert('Walk up to a parked vehicle marked P')
      }else{g.input('KeyF',true);g.input('KeyF',false)}
    }
    touchControls('street')
  }
  function touchControls(mode){
    $('touch').dataset.mode=mode
    const motor={Pause:'Ⅱ',Map:'Map',Phone:'Alap',KeyC:'Cam',KeyG:'Jobs',KeyF:'F',KeyE:'E',KeyH:'Horn',Change:'1–3',KeyR:'R',Space:'Stop',ShiftLeft:'Fast'}
    const actions={
      drive:motor,rickshaw:{...motor,KeyH:'Bell'},
      flight:{Pause:'Ⅱ',KeyC:'Cam',ShiftLeft:'Up',Space:'Down',KeyX:'Land',KeyE:'Exit',KeyR:'Reset'},
      cycle:{Pause:'Ⅱ',Map:'Map',KeyC:'Cam',ShiftLeft:'Fast',Space:'Stop',KeyH:'Bell',KeyE:'E',KeyF:'Off',Change:'1–3'},
      table:{Pause:'Ⅱ',KeyE:'E',KeyY:'Stand'},
      // In a train nobody steers. Q gets off at the next stop.
      rail:{Pause:'Ⅱ',KeyC:'Cam',KeyQ:'Next stop',KeyE:'E'},
      street:{Pause:'Ⅱ',Map:'Map',...(g.outings?{Phone:'Alap',KeyC:'Cam',KeyG:'Jobs'}:{}),KeyF:'F',KeyE:'E',KeyJ:'Hit',KeyK:'Block',Change:'1–3',KeyR:'R',Space:'⏏'}
    }
    const controlGroups=mode==='table'||mode==='rail'?[{},actions[mode],{}]:[{KeyA:'◀',KeyD:'▶'},actions[mode],{KeyS:'▼',KeyW:'▲'}]
    $('touch').innerHTML=controlGroups.map(group=>'<div>'+Object.entries(group).map(([key,label])=>'<button data-code="'+key+'">'+label+'</button>').join('')+'</div>').join('')
    for(const el of $('touch').querySelectorAll('button')){
      const k=el.dataset.code
      // Opening panels on pointerdown lets the synthetic click fall through
      // to whatever button appeared under the player's thumb on release.
      if(!['KeyW','KeyS','KeyA','KeyD','KeyK','Space','ShiftLeft'].includes(k)){
        el.onclick=()=>{
          if(g.takeover.busy)return
          if(k==='Pause'||k==='Map'||k==='Phone'){panel(k.toLowerCase());return}
          const action=k==='Change'?'Digit'+((g.persona+1)%3+1):k
          g.input(action,true);g.input(action,false)
        }
        continue
      }
      el.onpointerdown=e=>{
        e.preventDefault()
        el.setPointerCapture(e.pointerId)
        if(g.takeover.busy)return
        g.input(k,true)
      }
      el.onlostpointercapture=()=>g.input(k,false)
    }
  }
  return hud
}
