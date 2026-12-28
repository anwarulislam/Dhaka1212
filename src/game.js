import {preparePlayer} from './portrait-art.js'
import {gamePixelRatio,phoneScreen} from './render-profile.js'
import {startingRide,condition} from './ride-condition.js'
import {motorCamera,motorToggle,motorImpact} from './motor-controls.js'
import {makeCalendar,weatherOptions} from './dhaka-calendar.js'
import {resumeStories} from './story-clock.js'
import * as T from 'three'
import {cricketGround} from './cricket.js'
import {createTakeover} from './takeover.js'
import {createCombat} from './combat.js'
import {motionEffects} from './motion.js'
import {starts} from './start.js'
import {createPhoto} from './photo.js'
import {createFinish} from './finish.js'
import {resume,work} from './build-ahead.js'
import {createShaderWarmup} from './shader-warmup.js'
import {keepShaders} from './shader-keeper.js'
import {buildWorld,decalTexture} from './world.js'
import {drive,suspension} from './handling.js'
import {rideSurface,storyRideSurface,ridingWidth} from './ride-footpaths.js'
import {createWalker} from './streetlife.js'
import {automobile,createTraffic,stats,overlap} from './traffic.js'
import {pt,dist,delta,lerp,clamp,closest,accessible,blocks,obstructed} from './routes.js'
import {addStory,characters,script} from './story.js'
import {createHud} from './hud.js'
import {createRiverRun} from './boat.js'
import {createHeist,briefcase} from './heist.js'
import {createTrainRun} from './train.js'

const V=T.Vector3
const chaseCameras=['Chase','Wide','Hood','Cockpit']
const stations=['Radio off','Dhaka Beats  ·  98.6','Rock City  ·  102.1','মাটির গান  ·  94.2']
const TAU=2*Math.PI
export async function createGame({settings,report,mixer,panel,metro=false,firstPersona=0}){
  preparePlayer(firstPersona)
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(59,innerWidth/innerHeight,.085,490)
  if(metro)cam.layers.enable(1) // Fine details omitted from the road reflection
  const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',alpha:false})
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
  const draw=createFinish(renderer,scene,cam)
  // Detail for people and vehicles coming closer is made in what is left of
  // a frame, after its picture has been sent to the GPU.
  const shaders=createShaderWarmup(renderer,scene,cam,()=>settings.quality!=='Performance'),keep=keepShaders(renderer)
  const render=(g,focus)=>{
    draw(g,focus)
    if(!g.photo?.active)work()
    if(metro){shaders.frame(!g.room);keep()}
  }
  const canvas=renderer.domElement
  document.getElementById('game').appendChild(canvas)
  const g={settings,mixer,shadersReady:shaders.ready,pos:new V(-3,0,59),yaw:0,time:0,keys:new Set(),type:'bike',radio:1,closed:[],story:false}
  addStory(g)
  let updateWorld,life,systems
  if(metro){
    await report('Reading the Dhaka street network',14)
    // The footprints, road textures and street graph are independent. Start
    // their transfers together, including on a cold visit from the arcade.
    const [{loadCity},{cityRoads,roadTextures},{createCityLife},{createBuildings,loadFootprints}]=await Promise.all([
      import('./city.js'),import('./city-road.js'),import('./city-life.js'),import('./city-buildings.js')
    ])
    // Download neighbourhood modules alongside the map. Construct in the
    // original order below, once the street network and actors exist.
    const [city,textures,{createLandmarks},,loaded]=await Promise.all([
      loadCity(),roadTextures(),import('./landmarks.js'),loadFootprints(),import('./city-systems.js')
    ])
    systems=loaded
    g.city=city
    await report('Laying roads and riverbanks',39)
    const roads=cityRoads(scene,city,textures)
    await report('Opening the neighbourhoods',60)
    g.landmarks=createLandmarks(g,scene)
    g.calendar=makeCalendar()
    const buildings=createBuildings(scene,city)
    await report('Planting street trees',73)
    life=createCityLife(scene,city)
    updateWorld=(dt,g)=>{roads(dt,g);g.landmarks.update(dt);buildings(dt,g.time,g.blackout,g.pos)}
  }else updateWorld=await buildWorld(scene,report)
  g.canvas=canvas
  await report('Starting traffic',83)
  const traffic=g.traffic=life||createTraffic(scene)
  const effects=motionEffects(scene)
  const actors=characters.map((_,i)=>createWalker(i)),friends=metro?[]:characters.map((_,i)=>createWalker(i))
  const wedding=metro?[]:[createWalker(8),createWalker(10)]
  const storyGuests=[...friends,...wedding]
  if(!metro)wedding[1].add(briefcase())
  for(const a of [...actors,...friends,...wedding]){a.visible=false;scene.add(a)}
  const shade=new T.MeshBasicMaterial({map:decalTexture('#0c0805',.43),transparent:true,opacity:.8,depthWrite:false})
  const feet=new T.PlaneGeometry(.94,.74)
  for(const a of [...actors,...friends,...wedding]){
    const shadow=new T.Mesh(feet,shade);shadow.rotation.x=-Math.PI/2;shadow.position.y=.018;a.add(shadow)
  }
  const boat=metro?null:createRiverRun(scene)
  g.heist=metro?{reset(){},frame(){},offer(){return null}}:createHeist(g,scene)
  const walkable=(x,z)=>{
    if(!metro)return accessible(x,z,9.97)&&!obstructed(x,z,g.closed,.26)
    if(g.transit?.onPlatform)return g.transit.walkable(x,z)
    const airfield=g.flight?.walkable(x,z)
    if(airfield!==undefined)return airfield
    if(g.cycles?.blocked?.(x,z))return false
    if(g.flashmob?.blocked(x,z)||g.living?.blocked(x,z)||g.lane?.blocked(x,z)||g.moholla?.blocked(x,z)||g.outings?.blocked?.(x,z))return false
    const y=g.living?.ground?.(x,z)??g.landmarks.height(x,z)
    if(y!==undefined)return y!==null
    return g.pos.y<.64&&(g.ferry?.walkable(x,z)||!!g.city.surface(x,z,2.44)||cricketGround(x,z)||g.city.footpaths.canStand(x,z))
  }
  g.combat=createCombat(g,scene,actors,walkable)
  g.takeover=createTakeover(g,scene,actors,walkable)
  if(metro){
    const {
      createShops,createOutings,createFootTalk,createFitting,
      createBazaar,createPeopleVoices,createSleeve,createCityGames,
      createAlap,createParaEvents,createFriend,createMarketPhysics,
      createBusStands,createMoholla,createPoth,createLane,
      createMeetups,createScanner,createCycles,createFlight,
      createDining,createFlashmob,createLiving,promptOrder
    }=systems
    g.shops=createShops(g,scene,actors,renderer,cam)
    g.saveWallet=g.shops.save
    g.outings=createOutings(g,scene,cam,panel)
    g.cityGames=createCityGames(g,scene)
    g.sleeve=createSleeve(g,scene)
    g.peopleVoices=createPeopleVoices(g)
    g.footTalk=createFootTalk(g,cam,actors)
    g.fitting=createFitting(g,renderer)
    g.bazaar=createBazaar(g,renderer,scene,actors)
    g.friend=createFriend(g,scene)
    g.happenings=createParaEvents(g,scene)
    g.alap=createAlap(g,scene)
    g.market=createMarketPhysics(g,scene)
    g.stands=createBusStands(g,scene,panel)
    g.moholla=createMoholla(g,scene);g.poth=createPoth(g,scene,renderer)
    g.playerActors??=actors
    g.lane=createLane(g,scene)
    g.meetups=createMeetups(g,scene)
    g.openLane=detail=>{panel('phone');g.alap.openLane(detail)}
    g.scanner=createScanner(g,panel)
    g.cycles=createCycles(g,scene)
    g.flight=createFlight(g,scene,cam)
    g.dining=createDining(g,scene,actors,cam,panel)
    g.flashmob=createFlashmob(g,scene,cam)
    g.living=createLiving(g,scene,cam,panel,walkable)
    const system=(name,get)=>({name,prompt:()=>get()?.prompt?.(),interact:()=>get().interact()})
    // Named people come before places. A resident only claims E within a
    // couple of steps, so counters and stops beside them stay reachable.
    const offers=g.offers=promptOrder([
      system('lift',()=>g.friend.lift),
      {name:'phone job',prompt:()=>g.alap.busy&&(g.alap.prompt()||['','']),interact:()=>g.alap.interact()},
      {name:'resident',prompt:()=>g.footTalk.arrivals()&&g.footTalk.prompt(),interact(){g.alap.stopChat();g.footTalk.interact()}},
      ...['lane','flight','dining','cycles','stands','poth','moholla','market','flashmob','living','happenings','landmarks','outings','shops'].map(id=>system(id,()=>g[id])),
      // A plate in the hand gets eaten where nothing else is on offer.
      {name:'plate',prompt:()=>g.tsc?.adda?.leftover(),interact:()=>g.tsc.adda.eat()},
      {name:'passer-by',prompt:()=>g.footTalk.prompt(),interact(){g.alap.stopChat();g.footTalk.interact()}}
    ])
    g.prompt=()=>{
      if(g.flight.active)return g.flight.prompt()
      if(g.transit?.riding)return g.transit.prompt()
      if(g.takeover.busy)return null
      const offer=offers.prompt()
      if(offer)return offer[0]?offer:null
      const choice=g.takeover.target()
      return choice?['F',choice.label]:null
    }
    g.interact=()=>offers.interact()||g.shops.interact()
  }
  const hud=createHud(g,scene,cam,panel)
  const foot={...stats('foot'),type:'foot',pos:g.pos,yaw:0}
  let driven,train,look=0,lookTime=0,drag=false,walkDistance=0,tilt=0
  const pressed=(a,b)=>g.keys.has(a)||g.keys.has(b)
  const clear=()=>{g.keys.clear();drag=false}
  g.clearKeys=clear
  let lastWidth,lastHeight,lastRatio
  const resize=()=>{
    const ratio=gamePixelRatio(settings.quality,metro,innerWidth,innerHeight,devicePixelRatio,phoneScreen())
    if(lastWidth===innerWidth&&lastHeight===innerHeight&&lastRatio===ratio)return
    lastWidth=innerWidth;lastHeight=innerHeight;lastRatio=ratio
    cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
    renderer.setDrawingBufferSize(innerWidth,innerHeight,ratio)
  }
  window.addEventListener('resize',resize)
  g.applySettings=()=>{
    resize()
    const exposure=Number.isFinite(settings.exposure)?clamp(settings.exposure,0,100):50
    renderer.toneMappingExposure=1.12*2**((exposure-50)/40)
    localStorage.setItem('dhaka-settings',JSON.stringify(settings))
  }
  resize()
  let dragDistance=0
  canvas.onpointerdown=e=>{if(g.takeover.busy||g.shops?.talking||g.roofHop?.active||g.footTalk?.active||g.bazaar?.inside||g.fitting?.active)return;canvas.setPointerCapture(e.pointerId);drag=true;dragDistance=0}
  canvas.onpointermove=e=>{
    if(!drag)return
    dragDistance+=Math.abs(e.movementX)+Math.abs(e.movementY)
    if(g.shops?.inside){g.shops.turn(-e.movementX*.007);return}
    if(g.type==='foot'){
      g.camYaw-=e.movementX*.007
      if(Math.abs(g.speed)<.15)g.yaw=g.camYaw
    }else look-=e.movementX*.008
    tilt=clamp(tilt+e.movementY*.004,-.56,1.04);lookTime=1.5
  }
  canvas.onpointerup=e=>{
    if(!traffic.patrol?.detained&&!g.seat&&!g.transit?.onPlatform&&drag&&dragDistance<8&&e.button===0&&g.type==='foot'&&!g.photo.active&&!g.shops?.inside&&!g.takeover.busy&&!g.flashmob?.live&&!g.living?.calm)g.combat.attack()
    drag=false
  }
  canvas.onlostpointercapture=()=>drag=false
  canvas.oncontextmenu=e=>e.preventDefault()
  const first=()=>settings.camera==='First person'&&!g.takeover.busy&&!g.roofHop?.active&&!g.seat
  // The footpath of a street also counts where it crosses the grounds of a
  // landmark, which know only their own floors.
  const floorAt=(x,z)=>{
    const y=g.transit?.platformHeight??g.living?.ground?.(x,z)??g.landmarks?.height(x,z)
    return y||y===null?y:g.city?.surface(x,z,0)?0:g.city?.surface(x,z,2.44)?.13:y??null
  }
  const storyFloor=p=>{
    const near=closest(p)
    return Math.max(Math.abs(near.x-p.x),Math.abs(near.z-p.z))>8?.133:0
  }
  const mount=c=>{
    g.exiting=false;look=tilt=0;g.camYaw=c.yaw;g.motion=suspension();driven=c;c.obj.visible=true;g.type=c.type;g.body=c;g.speed=0;g.yaw=c.yaw;g.pos.copy(c.pos)
    c.obj.userData.setRider(true);c.obj.userData.setPersona(g.persona,actors[g.persona])
    g.cityGames?.mount(c)
    c.rig.visible=true
  }
  function unmount(animate=false,quiet=false){
    driven.obj.userData.cycleCamera?.(cam,{active:false})
    motorCamera(driven,cam,{active:false})
    if(Math.abs(g.speed)>1){
      g.exiting=true
      g.alert('Braking to get out…',1.7)
      return
    }
    let spot
    const door=g.shops?.sites.find(s=>dist(g.pos,s.door)<7.2)
    // Start on the kerb beside the person who called out. The same
    // walkability and parked-vehicle checks still own the final choice.
    const invitation=animate&&g.lane?.opening.point
    const toward=invitation||door?.door
    const left=toward&&(toward.x-g.pos.x)*Math.cos(g.yaw)-(toward.z-g.pos.z)*Math.sin(g.yaw)<0
    for(const offset of [0,-.72,.72,-driven.l*.5,driven.l*.5]){
      for(const sign of left?[-1,1]:[1,-1]){
        const side=(driven.w/2+.77)*sign
        const x=g.pos.x+Math.cos(g.yaw)*side+Math.sin(g.yaw)*offset
        const z=g.pos.z-Math.sin(g.yaw)*side+Math.cos(g.yaw)*offset
        if(!walkable(x,z))continue
        if(traffic.parked.some(c=>overlap({...foot,pos:{x,z}},c)))continue
        spot={x,z};break
      }
      if(spot)break
    }
    if(!spot)spot=metro?g.city.nearest(g.pos.x,g.pos.z):closest(g.pos)
    g.exiting=false;look=tilt=0;g.camYaw=g.yaw
    driven.obj.userData.setRider(false)
    driven.obj.userData.releaseOccupant?.()
    driven.obj.rotation.z=0;driven.obj.rotation.x=g.motion.kerbPitch||0
    driven.obj.userData.animate(0,g.time,false,0,0)
    driven.rig.visible=true;traffic.parked.push(driven)
    const floor=metro?g.city.driveway(spot.x,spot.z,g.pos.y,.26,true)??(g.motion.paving?floorAt(spot.x,spot.z):0):storyFloor(spot)
    g.pos.set(spot.x,floor??0,spot.z)
    if(invitation)g.camYaw=g.yaw=Math.atan2(spot.x-invitation.x,spot.z-invitation.z)
    else{
      if(!quiet)g.alert('On foot  ·  WASD to move  ·  J to punch',2.4)
      if(door)g.camYaw=g.yaw=door.yaw
    }
    if(metro&&driven.type!=='cycle'){g.lastRide=driven;g.outings?.recordRide(driven)}
    if(animate&&driven.type!=='cycle')g.takeover.transition?.(driven,false,g.pos,g.yaw)
    driven=null;g.type='foot';g.body=foot;g.speed=0
  }
  g.mountVehicle=mount;g.playerActors=actors
  g.toFoot=()=>{if(driven){g.speed=0;unmount()}}
  g.collectRide=(type,color,origin=g.pos,owned=null)=>{
    if(owned&&g.ledger?.impound?.[type]){g.alert('Impounded · Open Alap → Garage');return false}
    if(g.takeover.busy||g.shops?.inside||g.delivery||g.knockedOut||g.heat||g.alap?.busy)return false
    if(driven)g.toFoot()
    const a=g.city.nearest(origin.x,origin.z),yaw=Math.atan2(-a.edge.dx,-a.edge.dz)
    let car=owned&&traffic.parked.find(c=>c.owned&&c.type===type)
    if(car){
      traffic.parked.splice(traffic.parked.indexOf(car),1)
      car.pos.set(a.x,0,a.z);car.rig.position.copy(car.pos);car.rig.rotation.y=car.yaw=yaw
    }else car=automobile(scene,type,owned?.paint??color,true,a.x,a.z,yaw)
    if(owned){
      const status=condition(owned)
      Object.assign(car,status,{owned:true,paint:status.paint??color})
    }
    car.obj.userData.setDirt?.(car.dirt||0)
    mount(car);g.lastRide=car;g.immunity=2;clear();return true
  }
  g.nearCar=metro?()=>g.takeover.target()?.car:()=>traffic.parked.filter(c=>dist(c.pos,g.pos)<2.6+c.l*.38).sort((a,b)=>dist(a.pos,g.pos)-dist(b.pos,g.pos))[0]
  let returnPoint
  g.returnToCity=()=>{
    if(g.landmarks?.remote)g.fastTravel(returnPoint||g.landmarks.byId.get('tsc').target)
  }
  g.recover=()=>{
    g.pathTime=0
    if(g.flight?.active)g.flight.reset()
    if(g.dining?.seated)g.dining.reset()
    if(g.landmarks?.remote)return g.returnToCity()
    g.takeover.reset()
    const a=metro?g.city.nearest(g.pos.x,g.pos.z):closest(g.pos),vertical=a.edge.start.x===a.edge.end.x
    g.pos.set(a.x,0,a.z)
    const tangent=Math.atan2(a.edge.start.x-a.edge.end.x,a.edge.start.z-a.edge.end.z)
    g.yaw=Math.cos(g.yaw-tangent)>=0?tangent:tangent+Math.PI
    if(metro){const {x,z}=g.city.standing(a,g.yaw,driven?Math.max(.3,g.body.w*.5):.26);g.pos.set(x,0,z)}
    g.motion=suspension()
    if(!metro&&a.z< -235&&Math.cos(g.yaw)>.9)g.yaw=Math.PI
    if(!metro&&a.z>335&&Math.cos(g.yaw)<-.9)g.yaw=0
    if(obstructed(g.pos.x,g.pos.z,g.closed)){
      if(vertical)g.pos.z+=16
      else g.pos.x+=4
    }
    g.speed=0;g.camYaw=g.yaw;g.immunity=1.4;look=0
    if(driven){driven.pos.copy(g.pos);driven.yaw=driven.rig.rotation.y=g.yaw}
  }
  if(metro)g.hospital=()=>{
    g.pathTime=0
    g.alap.hospital()
    g.landmarks.visit();g.outings.cancel();g.shops.cancel();g.takeover.reset();clear()
    const site=g.landmarks.byId.get('dmc'),{x,z}=site.entry
    g.pos.set(x,g.landmarks.height(x,z,0)??0,z)
    g.yaw=g.camYaw=site.yaw;g.immunity=3;g.pursuit=look=tilt=0
    g.banner('Dhaka Medical','Discharged  ·  Full health')
    g.saveWallet()
  }
  g.fastTravel=point=>{
    if(g.friend?.riding)return g.alert('Leave your friend’s vehicle with E')
    if(g.alap?.busy)return g.alert('End your route in Alap · P')
    if(g.roofHop?.active)return false
    if(g.flight?.active)g.flight.reset()
    if(g.dining?.seated)g.dining.reset()
    g.outings?.stand()
    if(!metro||g.knockedOut||g.shops?.inside||g.takeover.busy)return
    if(g.outings?.busy){g.alert('Finish your activity or cancel it in G');return}
    if(g.delivery){g.alert('Finish the delivery or cancel it on your phone');return}
    if(g.arrivals?.aboard){g.alert('Take your guest home first, or let them out in G');return}
    if(g.heat>0){g.alert('Lose the police to fast travel');return}
    clear();g.takeover.reset();g.combat.reset(g.health);g.bannerTime=0
    const destination=g.landmarks.byId.get(point.landmark)
    if(destination?.remote&&!g.landmarks.remote){
      g.toFoot()
      returnPoint={x:g.pos.x,y:g.pos.y,z:g.pos.z,yaw:g.yaw,name:'Dhaka',back:true}
    }
    g.landmarks.visit(destination)
    if(destination?.remote||point.back){
      const {x,z}=destination?.entry||point
      g.pos.set(x,point.y||0,z);g.camYaw=g.yaw=destination?.yaw??point.yaw
      g.speed=look=tilt=g.pathTime=0;g.waypoint=g.target=null
      panel('');g.frame(0)
      g.alert(destination?destination.region+' · R to return to Dhaka':'Back in Dhaka')
      return true
    }
    if(point.dock&&g.type!=='cycle')g.toFoot()
    const a=g.city.nearest(point.x,point.z)
    g.pos.set(a.x,0,a.z);g.yaw=Math.atan2(-a.edge.dx,-a.edge.dz)
    g.recover()
    if(Number.isFinite(point.yaw)){
      g.yaw=g.camYaw=point.yaw
      g.pos.set(point.x,0,point.z)
      if(driven){driven.pos.copy(g.pos);driven.yaw=driven.rig.rotation.y=g.yaw}
    }
    if(point.dock&&!driven)g.pos.y=.13
    if(point.landmark){
      const site=g.landmarks.byId.get(point.landmark)
      if(driven)unmount()
      const spot=point.spot??site.arrival
      const {x,z}=spot?site.world(spot):site.entry
      g.pos.set(x,g.landmarks.height(x,z,0)??0,z)
      g.camYaw=g.yaw=site.yaw+(point.turn??(point.spot?0:site.arrivalYaw??0))
    }
    if(point.shop&&!driven){
      const s=g.shops.sites.find(a=>a.id===point.shop)
      g.pos.set(s.door.x+Math.sin(s.yaw)*.9,.13,s.door.z+Math.cos(s.yaw)*.9)
      g.camYaw=g.yaw=s.yaw
    }
    g.exiting=false;g.waypoint=null;g.pathTime=0;g.target=null
    panel('');g.frame(0);g.alert((point.landmark?point.name:g.city.district(g.pos))+'  ·  '+(a.edge.name||'Dhaka'))
    return true
  }
  let moored
  g.board=()=>{
    clear();g.heist.reset()
    moored={pos:g.pos.clone(),yaw:g.yaw,type:g.type,body:g.body}
    if(driven)driven.rig.visible=false
    for(const a of actors)a.visible=false
    g.waypoint=null;g.onBoat=true;g.type='speedboat';g.pathTime=0;g.talkTime=0
    boat.start(g.persona)
    g.banner('Sadarghat Express','Pass every gold gate  ·  ৳3,000')
  }
  function disembark(result){
    boat.stop();clear();g.pos.copy(moored.pos);g.yaw=g.camYaw=moored.yaw
    g.type=moored.type;g.body=moored.body;g.speed=g.timer=0
    g.onBoat=false;g.target=null;g.pathTime=0
    if(driven)driven.rig.visible=true
    if(result==='won'){
      g.cash+=3000;g.rep+=220;g.banner('Cargo delivered','৳3,000  ·  +220 rep')
      g.post('Sadarghat • A speedboat just left the river police in its wake.')
    }else g.alert(result==='lost'?'Out of time  ·  Try the run again':'Returned to the landing')
  }
  g.photograph=()=>{
    if(g.viewfinder){
      render(g)
      const c=document.createElement('canvas');c.width=600;c.height=330
      c.getContext('2d').drawImage(canvas,0,0,600,330)
      g.evidence=c.toDataURL('image/jpeg',.89)
      g.alert('Photograph saved  ·  P to view')
    }
    canvas.animate([{filter:'brightness(8)'},{filter:'none'}],{duration:390})
    mixer.effect('ui')
  }
  g.startTrain=()=>{
    clear();g.speed=0;g.onTrain=true;g.gap=18;g.trainRetry=0
    train=createTrainRun(renderer);train.start(g.persona)
    g.bannerTime=0;g.alertTime=0
    mixer.update(settings,g,true)
  }
  g.reset=(story,choice,beforeDraw)=>{
    g.flight?.reset();g.dining?.reset();g.scanner?.dismiss();g.cycles?.reset()
    g.market?.reset();g.lane?.reset();g.meetups?.reset();g.moholla?.reset();g.poth?.reset()
    g.friend?.close();g.happenings?.reset();g.alap?.reset();g.flashmob?.reset();g.living?.reset()
    if(driven)motorCamera(driven,cam,{active:false})
    if(g.onBoat)disembark()
    g.fitting?.close();g.bazaar?.leave(true);g.footTalk?.reset();g.peopleVoices?.stop()
    g.takeover.reset();g.shops?.leave(true);g.heist.reset();g.combat.reset();mixer.reset();clear();train?.dispose();train=null;look=0;tilt=0;lookTime=0;walkDistance=0
    if(driven){driven.obj.userData.releaseOccupant?.();scene.remove(driven.rig);driven.rig.children[1].geometry.dispose()}
    traffic.reset()
    const saved=story?JSON.parse(localStorage.getItem('dhaka-story')||'null'):null
    Object.assign(g,{story,onBoat:false,viewfinder:false,evidence:null,step:0,beat:null,speed:0,yaw:0,time:0,arrest:0,heat:0,pursuit:0,radio:1,rep:120,contacts:2,cash:1250,persona:0,line:null,talkTime:0,alertTime:0,bannerTime:0,timer:0,race:0,nextTea:0,pathTime:0,waypoint:null,target:null,immunity:1,shake:0,onTrain:false,posts:['Dhaka Desk • Three childhood friends linked to the robbery at Kazi Group.','Radio 1212 • Night racing returns to Hatirjheel. Look for the chequered flag.']})
    g.landmarks?.visit();returnPoint=null;g.shops?.reset();g.calendar?.reset();if(g.calendar)resumeStories(g.ledger,g.calendar);g.eatAt=null;g.clock=null;g.outings?.reset();g.fitting?.reset();g.restored=false
    if(saved)for(const key of ['step','cash','rep','contacts','persona','evidence'])g[key]=saved[key]
    if(choice)g.persona=choice.persona
    const vehicle=saved?.type&&saved.type!=='foot'?saved.type:choice?.type||'bike'
    const start=metro?g.city.spawn(choice?.location??0):saved?.step?saved:starts[choice?.location]??starts[0]
    const savedRide=metro?startingRide(g.outings.portfolio,vehicle,choice):null
    const ride=automobile(scene,vehicle,savedRide?.paint??choice?.color??0xd21f16,true,start.x,start.z,start.yaw)
    if(savedRide){
      Object.assign(ride,savedRide,{paint:savedRide.paint??ride.paint})
      ride.obj.userData.setDirt?.(ride.dirt)
    }
    mount(ride)
    if(choice?.walk||saved?.type==='foot')unmount(false,metro)
    g.camYaw=g.yaw
    if(story)g.beginStep()
    else if(metro)g.lane.opening.begin()
    else if(!choice?.walk)g.alert('Free roam  ·  Press M to set a destination',4)
    const firstFrame=g.frame(0,beforeDraw)
    if(metro&&!story&&!g.lane.opening.point)g.alert('ঢাকা  ·  M for flights, bicycle hire and dining',4)
    return firstFrame
  }
  g.input=(code,down)=>{
    if(down&&g.lane?.panel)return g.lane.input(code)
    if(g.flight?.active)return g.flight.input(code,down)
    if(g.heist.busy){g.heist.input(code,down);return}
    if(g.ferry?.active){g.ferry.input(code,down);return}
    if(g.friend?.riding){
      if(down&&code==='KeyC')g.friend.lift.view()
      if(down&&code==='KeyE')g.friend.lift.leave()
      return
    }
    if(!down){g.keys.delete(code);return}
    if(g.roofHop?.active)return
    if(g.knockedOut||g.takeover.busy)return
    if(['KeyE','KeyF','KeyG','KeyJ','KeyX','KeyY','KeyZ','KeyC','Digit1','Digit2','Digit3'].includes(code))g.takeover.cancelTransition?.()
    if(g.fitting?.active)return g.fitting.input(code)
    if(g.bazaar?.inside)return g.bazaar.input(code)
    if(g.footTalk?.active)return g.footTalk.input(code)
    if(g.shops?.inside){g.shops.input(code);return}
    if(g.transit?.riding){
      if(code==='KeyC')g.transit.view()
      if(code==='KeyQ')g.transit.next()
      if(code==='KeyE')g.transit.interact()
      return
    }
    if(traffic.patrol?.detained&&code!=='KeyB')return
    if(g.alap?.busy&&code==='KeyE'&&!g.alap.prompt())return g.alert(g.alap.objective[1])
    if(g.alap?.riding&&!['KeyE','KeyC','KeyQ'].includes(code))return
    if(g.alap?.busy&&['KeyG','KeyR'].includes(code))return g.alert('Finish the route or cancel in Alap · P')
    if(driven&&['KeyO','KeyU','KeyI','KeyY','KeyN'].includes(code)){
      return g.alert(motorToggle(driven,({KeyO:'doors',KeyU:'boot',KeyI:'bonnet',KeyY:'windows',KeyN:'lights'})[code],g.speed))
    }
    if(g.transit?.onPlatform){
      if(code==='KeyR')return g.transit.cancel()
      if(code==='KeyE')return g.transit.interact()
      if(code==='KeyF'||code==='KeyJ')return
    }
    if(g.seat){
      if(g.dining?.seated)return g.dining.input(code)
      if(g.seat.living&&g.living.input(code))return
      if(['KeyY','KeyE','KeyW','KeyS','KeyA','KeyD','KeyG','KeyR'].includes(code))g.outings.stand()
      if(code!=='KeyG')return
    }
    if(g.flashmob?.input(code)||g.living?.input(code))return
    if(code==='KeyG'&&g.outings){g.openActivities();return}
    if(g.rally?.input(code))return
    g.keys.add(code)
    if(g.onTrain)return
    if(g.onBoat){if(code==='KeyR')disembark();return}
    if(/^Digit[123]$/.test(code)){
      g.persona=+code.at(-1)-1;driven?.obj.userData.setPersona(g.persona,actors[g.persona])
      if(!driven)people(0)
      const p=characters[g.persona]
      g.alert(p.name+'  ·  '+p.ability)
    }
    if(code==='Space'&&metro&&!driven){
      if(!g.roofHop.leap())g.alert('Find a clear landing inside the grounds')
      return
    }
    if(!driven&&['KeyA','KeyD','KeyZ','KeyX','KeyY'].includes(code))g.combat.action?.(code)
    if(code==='KeyJ')g.combat.attack()
    if(code==='KeyE'&&(!g.prompt()||g.prompt()[0]==='F'))code='KeyF'
    if(code==='KeyE'){
      if(!driven&&metro)actors[g.persona].userData.conditions?.({dt:0,rain:g.rain,firstPerson:false})
      g.interact();if(g.heist.busy){g.speed=0;clear()}}
    if(code==='KeyB')g.call()
    if(code==='KeyH'){
      const bell=g.type==='cycle'||g.type==='rickshaw'
      mixer.effect(bell?'bell':'horn',metro&&driven&&!bell?{type:g.type}:undefined)
      if(metro&&driven)traffic.horn(g)
    }
    if(code==='KeyR')g.recover()
    if(code==='KeyF'){
      if(driven)unmount(true)
      else {
        if(g.flight?.prompt())return g.flight.interact()
        if(metro&&g.takeover.start())return
        const car=g.nearCar()
        if(!car)return g.alert('Move closer to a parked vehicle')
        traffic.parked.splice(traffic.parked.indexOf(car),1)
        if(car.type!=='cycle')g.takeover.transition?.(car,true,g.pos,g.yaw)
        mount(car);g.takeover.mounted(car)
      }
    }
    if(code==='KeyC'&&g.type==='foot'){
      settings.camera=settings.camera==='Wide'?'First person':first()?'Chase':'Wide';tilt=0
      g.applySettings();g.alert(settings.camera+' camera')
    }else if(code==='KeyC'){
      settings.camera=chaseCameras[(chaseCameras.indexOf(settings.camera)+1)%chaseCameras.length];tilt=0
      g.applySettings();g.alert(settings.camera+' camera')
    }
    if(code==='KeyV'){
      const choices=weatherOptions
      settings.weather=choices[(choices.indexOf(settings.weather)+1)%choices.length]
      g.applySettings();g.alert(settings.weather+' weather')
    }
    if(code==='KeyT'){g.radio=(g.radio+1)%stations.length;g.alert(stations[g.radio])}
  }
  function crash(v,trafficHit){
    if(v<5||g.immunity>0)return
    g.poth?.crash(v,trafficHit)
    g.rally?.impact()
    g.immunity=1.15;g.shake=Math.min(.15,v*.008);mixer.effect('crash')
    if(metro&&driven&&driven.type!=='rickshaw'&&driven.type!=='cycle'&&v>=11){
      driven.damage=Math.min(1,(driven.damage||0)+v*.009)
      motorImpact(driven,v);g.alap?.incident('collision')
      g.outings?.recordRide(driven)
      if(driven.damage>.45)g.alert('Engine damaged  ·  Visit Mirpur Motors')
    }
    if(metro&&driven?.type==='bike'&&v>=12&&!g.alap?.riding&&!g.outings?.busy&&!g.rally?.active)g.takeover.accident?.(driven,v)
    if(v>=9&&trafficHit){
      g.heat=Math.min(3,g.heat+1);g.rep+=25;g.pursuit=0
      g.post(characters[g.persona].name+' • A traffic collision goes viral. +25 followers.')
      g.alert('Caught on camera  ·  +25 followers')
    }
  }
  function movement(dt){
    if(g.roofHop?.active)return g.roofHop.update(dt)
    const a=+pressed('KeyW','ArrowUp'),b=+pressed('KeyS','ArrowDown')
    const turn=+pressed('KeyA','ArrowLeft')-pressed('KeyD','ArrowRight')
    const boost=pressed('ShiftLeft','ShiftRight'),brake=g.exiting||pressed('Space'),fast=Math.abs(g.speed)
    const prevYaw=g.yaw,x=g.pos.x,z=g.pos.z,body=g.body
    const rider=driven&&!g.rally?.active&&(body.type==='bike'||body.type==='cycle')
    g.immunity-=dt
    if(g.knockedOut)return
    let heading=g.yaw
    if(driven){
      const s=g.motion
      const stall=metro&&g.flood>.81&&body.type!=='bus'&&body.type!=='rickshaw'&&body.type!=='cycle'
      if(stall&&fast>6&&!(s.restart>g.time||s.soaked)){
        s.restart=g.time+2.7;s.soaked=true
        g.alert('Engine flooded · Restarting…')
      }
      if(!stall)s.soaked=false
      const response=drive(s,body,g.speed,{throttle:s.restart>g.time?0:a-b,turn,boost,brake,rain:g.rain&&!body.tyres,
        courier:g.persona===0,stunt:pressed('KeyX'),urban:metro&&!g.rally?.active},dt)
      g.speed=response.speed*Math.exp(-(g.flood||0)*dt*1.9);g.yaw+=response.yaw
      if(rider&&s.paving){
        // Ease into a slower pace among walkers. No extra drag on the road.
        const pace=body.type==='bike'?5.5:4.5
        if(g.speed>pace)g.speed=pace+(g.speed-pace)*Math.exp(-dt*13)
      }
      driven.obj.rotation.z=s.roll
      driven.obj.rotation.x=s.pitch
      driven.obj.userData.animate(g.speed,g.time,response.braking,response.steering,s.compression)
    }else{
      const rot=+pressed('ArrowLeft')-pressed('ArrowRight')
      g.camYaw+=rot*dt*2.65
      const horizontal=+pressed('KeyA')-pressed('KeyD'),vertical=a-b
      const moving=!!(horizontal||vertical)
      if(moving){
        heading=g.camYaw+Math.atan2(horizontal,vertical)
        if(first())g.yaw=g.camYaw
        else g.yaw+=delta(g.yaw,heading)*(1-Math.exp(-dt*23))
      }else if(rot){g.yaw=g.camYaw;heading=g.yaw}
      const target=moving?(g.poth?.carrying?1.8:boost?((g.energyUntil>g.time?8.3:6.8)*(g.perks?.includes('roadwork')?1.1:1)):2.55)*(g.blocking?.58:1):0
      g.speed=lerp(Math.abs(g.speed),target,1-Math.exp(-dt*(moving?16:32)))
      if(g.speed<.01)g.speed=0
    }
    if(driven)heading=g.yaw-g.motion.slip
    const sin=Math.sin(heading),cos=Math.cos(heading)
    const nextX=x-sin*g.speed*dt,nextZ=z-cos*g.speed*dt
    const radius=driven?Math.max(.3,body.w*.5):.26
    const margin=rider?ridingWidth-radius:0
    let support
    const open=(X,Z)=>{
      if(g.transit?.onPlatform)return g.transit.walkable(X,Z)
      if(driven&&metro){
        const deck=g.city.driveway(X,Z,g.pos.y,radius)
        if(deck!==undefined){support={height:deck,pitch:0,deck:true};return true}
        if(g.pos.y>.43)return false
      }
      if(driven&&metro&&(g.city.strikeBlocked||g.city.constructionBlocked)){
        const a=g.city.surface(X,Z,margin)
        if(a&&a.t>.25&&a.t<.75&&(g.city.strikeBlocked?.(a.edge)||g.city.constructionBlocked?.(a.edge))){
          if(!(g.warningUntil>g.time)){g.alert(g.city.constructionBlocked?.(a.edge)?'Road works · Follow the diversion':'Hartal · Follow the diversion');g.warningUntil=g.time+3}
          g.speed=0;return false
        }
      }
      if(driven&&metro&&g.city.flooded&&body.type!=='bus'&&body.type!=='rickshaw'&&body.type!=='cycle'){
        const hit=g.city.surface(X,Z,margin)
        if(hit&&hit.t>.3&&hit.t<.7&&g.city.flooded(hit.edge)){
          const prev=g.city.surface(x,z,margin)
          // Allow a vehicle caught by rising water to reverse out either end.
          if(!prev||prev.edge!==hit.edge||Math.abs(hit.t-.5)<Math.abs(prev.t-.5)){
            if(!(g.warningUntil>g.time)){g.alert('Submerged road · Turn around or continue on foot');g.warningUntil=g.time+3}
            g.speed=0
            return false
          }
        }
      }
      if(driven){
        const ground=metro?rideSurface(g,X,Z,radius):storyRideSurface(g,X,Z,radius,updateWorld,storyGuests)
        if(!ground)return false
        support=ground
        return true
      }
      if(!walkable(X,Z)||g.takeover.blocked(X,Z))return false
      for(const c of traffic.parked){
        if(Math.abs(c.pos.x-X)+Math.abs(c.pos.z-Z)>c.l+2||Math.abs((c.pos.y||0)-g.pos.y)>2.2)continue
        if(overlap({...foot,pos:{x:X,z:Z}},c)&&dist(c.pos,{x:X,z:Z})<dist(c.pos,g.pos))return false
      }
      return true
    }
    if(open(nextX,nextZ)){g.pos.x=nextX;g.pos.z=nextZ}
    else{
      if(open(nextX,z))g.pos.x=nextX
      if(open(g.pos.x,nextZ))g.pos.z=nextZ
      if(Math.hypot(g.pos.x-x,g.pos.z-z)<fast*dt*.7){
        // The edge of the paved strip is a travel limit, not a wall.
        if(!rider||!g.motion.paving||(metro?g.city.surface(nextX,nextZ,ridingWidth-.9):accessible(nextX,nextZ,9.2)))crash(fast,false)
        if(rider&&g.motion.paving)g.yaw=prevYaw
        g.speed*=.25
      }
      if(obstructed(nextX,nextZ,g.closed,radius)&&g.alertTime<0)g.alert('Road closed  ·  Follow the detour')
    }
    const prevY=g.pos.y
    if(driven){
      if(metro||rider){
        g.pos.y=support?.height??prevY
        if(support?.deck&&g.pos.y>0){
          const ahead=g.city.driveway(g.pos.x-1.6*sin,g.pos.z-1.6*cos,g.pos.y,radius)
          if(ahead!==undefined)driven.obj.rotation.x+=Math.atan((ahead-g.pos.y)/1.6)
        }
      }
      driven.pos.copy(g.pos)
    }
    else walkDistance+=Math.hypot(g.pos.x-x,g.pos.z-z)
    body.yaw=g.yaw
    if(driven&&g.immunity<=0){
      for(const c of [...traffic.parked,...traffic.lake,...traffic.drivers,...(metro?traffic.cops:[]),...traffic.guests||[]]){
        if(!c.rig.visible||Math.abs(g.pos.y-c.pos.y)>2.2||!overlap(body,c))continue
        const approaching=(g.pos.x-x)*(c.pos.x-x)+(g.pos.z-z)*(c.pos.z-z)
        if(approaching<0||fast<.35)continue
        g.pos.set(x,prevY,z);body.pos.copy(g.pos);c.braked=.85;support=null
        crash(fast,true)
        g.speed*=-.12;g.yaw=prevYaw;g.immunity=Math.max(.26,g.immunity);break
      }
    }
    if(driven){
      if(rider){
        if(support){
          g.motion.kerbPitch=support.pitch
          g.motion.paving=!support.deck&&support.height>0
        }
        driven.obj.rotation.x+=g.motion.kerbPitch||0
      }
      driven.yaw=g.yaw;driven.rig.rotation.y=g.yaw
      if(g.exiting&&Math.abs(g.speed)<=1)unmount(true)
    }else if(metro){
      g.pos.y=g.transit?.platformHeight??(g.flight?.walkable(g.pos.x,g.pos.z)?g.flight.ground:undefined)??g.living?.ground(g.pos.x,g.pos.z)??g.landmarks.height(g.pos.x,g.pos.z)??(g.city.surface(g.pos.x,g.pos.z,0)?0:(g.ferry?.walkable(g.pos.x,g.pos.z)||g.city.surface(g.pos.x,g.pos.z,2.44))?.13:-.02)
    }else g.pos.y=storyFloor(g.pos)
  }
  function people(dt){
    for(let i=0;i<3;i++){
      const a=actors[i]
      a.visible=!driven&&i===g.persona
      if(a.visible){
        a.position.copy(g.pos);a.rotation.y=g.yaw
        if(g.seat?.bench){
          a.position.set(g.seat.x,g.seat.y,g.seat.z);a.rotation.y=g.seat.yaw
        }
        a.userData.conditions?.({dt,rain:g.rain,ground:metro?floorAt:null,firstPerson:first()})
        a.userData.travel(walkDistance,dt,g.time)
        a.userData.activity?.({time:g.time,dt,seat:g.seat?.height??(g.seat?.45:null),
          carry:g.poth?.carrying||g.lane?.carrying||g.delivery||g.alap?.carrying?'parcel':g.alap?.pack==='none'?null:g.alap?.pack||(g.outings?.carryingBag||g.shops?.carryingBag?'bag':null),
          eat:g.eatAt!=null&&g.time-g.eatAt<3?g.time-g.eatAt:null})
      }
      if(metro)continue
      const npc=friends[i]
      npc.visible=g.beat?.npc===i&&dist(g.pos,g.beat)<65
      if(npc.visible){
        const {x,z}=g.beat
        npc.position.set(x===-7?-8.3:x,x===-7?.14:0,z)
        npc.rotation.y=Math.atan2(npc.position.x-g.pos.x,npc.position.z-g.pos.z)
        npc.userData.walk(g.time,.06)
      }
    }
    walkDistance=0
    wedding.forEach((a,i)=>{
      a.visible=g.beat?.chapter===3
      if(!a.visible)return
      a.position.set(-88.5,.14,-57+(i?.69:-.69));a.rotation.y=i?.32:Math.PI-.32
      a.userData.walk(g.time,.09)
    })
  }
  let elevation=0,canopyX=Infinity,canopyZ=Infinity
  const canopies=[]
  let busObstacles=[],probeX=Infinity,probeZ=Infinity,busOffset=0
  let invitationPan=0
  function camera(dt){
    const slow=g.type==='foot',bus=g.type==='bus'
    const hood=!slow&&settings.camera==='Hood',wide=settings.camera==='Wide'
    const fp=slow&&first(),cab=!slow&&settings.camera==='Cockpit'
    const van=g.type==='ambulance'
    const twoWheels=g.type==='bike'||g.type==='cycle'
    const length=slow?3.68:bus?10.5:van?7.6:twoWheels?4.57:6.2
    // The ceiling of a ticket hall is too low for the wide view.
    const zoom=wide&&!g.transit?.onPlatform?1.41:1
    const speed=Math.abs(g.speed)/34
    lookTime-=dt
    if(!drag&&!fp&&lookTime<=0){look*=Math.exp(-dt*5);tilt*=Math.exp(-dt*4)}
    if(!slow)g.camYaw+=delta(g.camYaw,g.yaw)*(1-Math.exp(-dt*7.6))
    const rear=pressed('KeyQ')
    // Keep the rider and the pavement in the same shot on narrow phones.
    // The player can move or look around immediately, with no camera lock.
    const invite=g.lane?.opening.point
    const framed=invite&&!slow&&!hood&&!cab&&!rear&&!drag&&lookTime<=0&&Math.abs(g.speed)<.12
    const pan=framed?clamp(delta(g.yaw,Math.atan2(g.pos.x-invite.x,g.pos.z-invite.z)),-1.2,1.2)*clamp(.35/cam.aspect,.16,.84):0
    invitationPan=slow||hood||rear||cab||!dt?pan:lerp(invitationPan,pan,1-Math.exp(-dt*9))
    const yaw=(hood?g.yaw:g.camYaw)+look+invitationPan+(rear?Math.PI:0),dx=Math.sin(yaw),dz=Math.cos(yaw)
    let distance=(length+speed*.7)*zoom
    let height=(slow?2.28:bus?4.45:van?3.95:twoWheels?2.22:2.85)*zoom+.32*speed
    const p=g.pos,paving=twoWheels&&g.motion?.paving
    if(hood){
      distance=slow?-.19:-g.body.l*.46;height=slow?1.59:bus?2.74:van?1.85:twoWheels?1.55:1.62
    }else{
      const free=d=>g.roofHop?.active?true:metro?g.living?.sees(p.x+dx*d,p.z+dz*d)??walkable(p.x+dx*d,p.z+dz*d):accessible(p.x+dx*d,p.z+dz*d,9.95)
      if(slow&&metro&&(g.transit?.onPlatform||g.landmarks.find(p.x,p.z))){
        for(let u=.32;u<distance;u+=.17)if(!free(u)){distance=Math.max(.36,u-.15);height=Math.min(height,1.59+distance*.18);break}
      }else while(distance>1.18&&!free(distance)){distance-=.24;height+=.027}
    }
    // Keep a light pole out of the middle of the passenger view. Reuse
    // the already-streamed pole centres instead of casting into the city.
    if((bus||paving)&&metro&&!hood&&!cab&&g.city.streetProps){
      if((p.x-probeX)**2+(p.z-probeZ)**2>36){
        busObstacles=[];probeX=p.x;probeZ=p.z
        for(const edge of g.city.nearby(p.x,p.z,28))for(const a of g.city.streetProps(edge)){
          if(a.type==='pole'||a.type==='tree')busObstacles.push(a)
        }
      }
      let amount=0
      for(const a of busObstacles){
        const x=a.x-p.x,z=a.z-p.z,n=x*dx+z*dz,k=x*dz-z*dx
        if(n<(bus?3.9:1.65)||n>distance+1.5||Math.abs(k)>1.85)continue
        const move=Math.sign(-k||1)*(1.85-Math.abs(k))*Math.min(1.8,distance/n)
        if(Math.abs(move)>Math.abs(amount))amount=move
      }
      busOffset=lerp(busOffset,bus?amount:clamp(amount,-.75,.75),1-Math.exp(-dt*9))
    }else busOffset=0
    const shoulder=slow&&!hood?(g.fighting?.93:.55):busOffset
    if(!hood){height+=tilt*distance*.55;distance*=Math.cos(tilt*.68)}
    if((slow||paving)&&metro&&p.y<.45&&g.city.streetProps&&height>1.76){
      // A street cart's canopy is lower than the chase camera. Cache a
      // walking radius of stalls, then ease below their eaves as any part
      // of the shoulder-to-camera segment approaches, even on a look back.
      if((p.x-canopyX)**2+(p.z-canopyZ)**2>9){
        canopyX=p.x;canopyZ=p.z;canopies.length=0
        for(const edge of g.city.nearby(p.x,p.z,24)){
          for(const a of g.city.streetProps(edge)){
            if((a.type==='cart'||a.type==='tea'||a.type==='spice')&&
              (p.x-a.x)**2+(p.z-a.z)**2<14**2)canopies.push(a)
          }
        }
      }
      let gap=4.3**2
      for(const a of canopies){
        const x=a.x-p.x-dz*shoulder,z=a.z-p.z+dx*shoulder
        const s=clamp(x*dx+z*dz,0,distance)
        gap=Math.min(gap,(x-s*dx)**2+(z-s*dz)**2)
      }
      if(gap<4.3**2){
        const mix=clamp((4.3-Math.sqrt(gap))/2.2,0,1)
        height=lerp(height,1.76,mix*mix*(3-2*mix))
      }
    }
    if(driven)driven.rig.visible=!hood
    else actors[g.persona].visible=!hood
    g.shake*=Math.exp(-dt*8)
    cam.position.set(p.x+dx*distance+dz*shoulder,p.y+height+(Math.random()-.5)*g.shake,p.z+dz*distance-dx*shoulder)
    const desired=slow&&metro&&(g.transit?.onPlatform||g.landmarks.find(p.x,p.z))&&distance>2.8?1.22:0
    elevation=dt?lerp(elevation,desired,1-Math.exp(-dt*5)):desired
    cam.lookAt(p.x-dx*(hood?15:3)+dz*shoulder,p.y+(hood?0:elevation)+(hood?height-.85-tilt*10:(metro?(slow?1.24:1.62):(slow?1.01:1.2))-tilt*1.44),p.z-dz*(hood?15:3)-dx*shoulder)
    cam.near=fp||cab?.035:.085
    cam.fov=(cam.aspect<1?73:57)+speed*10
    if(fp){
      const actor=actors[g.persona],pitch=.108+tilt*1.28
      cam.position.copy(g.pos);cam.position.y+=1.58
      actor.userData.eyePoint?.(cam.position,pitch)
      cam.rotation.set(-pitch,yaw,0,'YXZ')
      cam.fov=cam.aspect<1?86:76
    }
    driven?.obj.userData.cycleCamera?.(cam,{active:cab,look,tilt,rear})
    if(driven)motorCamera(driven,cam,{active:cab,look,tilt,rear,speed:g.speed,motion:g.motion,time:g.time,renderer,scene,passenger:!!g.alap?.riding})
    cam.updateProjectionMatrix()
    // Retire close foreground vehicles if they would cover the follow camera.
    for(const c of [...traffic.lake,...traffic.drivers,...traffic.parked,...traffic.cops]){
      c.obj.visible=true
      if(!c.rig.visible||hood||cab||fp)continue
      const x=c.pos.x-p.x,z=c.pos.z-p.z,u=x*dx+z*dz,v=x*dz-z*dx
      const a=c.yaw-yaw
      const left=Math.abs(Math.sin(a)),along=Math.abs(Math.cos(a))
      const span=(left*c.w+along*c.l)*.5
      if(u>0&&u<distance+span&&Math.abs(v)<(along*c.w+left*c.l)*.5+.1)c.obj.visible=false
    }
    g.viewfinder=slow&&g.persona===1&&g.beat?.photo&&g.nearObjective()&&Math.sin(g.yaw)>.68
    if(g.viewfinder){
      actors[1].visible=false
      cam.position.set(p.x,1.61,p.z)
      cam.lookAt(-89,1.49,-57)
      cam.fov=32;cam.updateProjectionMatrix()
      for(const c of [...traffic.lake,...traffic.drivers,...traffic.parked]){
        if(Math.abs(c.pos.x+80)<9&&Math.abs(c.pos.z+57)<11)c.rig.visible=false
      }
    }
    g.events?.camera?.(cam)
    cam.updateMatrixWorld()
  }
  function environment(dt){
    const dynamic=settings.weather==='Dynamic',t=g.time%275
    if(metro){
      g.clock=g.calendar.update(g,dt)
      const {rain,night,blackout,eid}=g.clock
      // The wedding's own power cut takes the whole lane with it.
      Object.assign(g,{rain,night,blackout:blackout||!!g.lane?.dark,eid})
    }else{
      g.rain=settings.weather==='Monsoon'||(dynamic&&t>76&&t<143)
      g.night=!!g.race||settings.weather==='Night'||(dynamic&&t>=168&&t<247)
      g.blackout=g.night&&g.time%71>58
      g.eid=g.beat?.chapter===4||(!g.story&&t>185&&t<215)
    }
    const rally=!metro&&(g.beat?.chapter===5||t>40&&t<90)
    if(g.rain&&!g.wasRain)g.alert(metro?'Monsoon  ·  Reduced grip':'Monsoon  ·  Flooding east of Old Dhaka')
    if(rally&&!g.wasRally)g.alert('Hartal  ·  West road closed')
    if(g.blackout&&!g.wasDark&&!g.lane?.dark)g.alert('Load shedding  ·  Street lights out')
    g.wasRain=g.rain;g.wasRally=rally;g.wasDark=g.blackout
    g.closed=metro?[]:blocks.filter((b,i)=>(i?g.rain:rally)&&!(obstructed(g.pos.x,g.pos.z,[b],1)&&!g.closed.includes(b)))

  }
  // One finished frame from another eye, cropped to a print. The next frame
  // puts the player's camera back.
  g.capture=(eye,at,across,w,h)=>{
    const {position,quaternion}=cam,pos=position.clone(),turn=quaternion.clone(),fov=cam.fov
    const ratio=Math.min(cam.aspect,w/h)
    position.set(...eye);cam.lookAt(...at)
    cam.fov=Math.atan(Math.tan(across/2)/ratio)*360/Math.PI
    cam.updateProjectionMatrix();cam.updateMatrixWorld()
    renderer.shadowMap.needsUpdate=true
    render(g)
    const print=document.createElement('canvas');print.width=w;print.height=h
    const cw=ratio===cam.aspect?canvas.width:canvas.height*w/h,ch=cw*h/w
    print.getContext('2d').drawImage(canvas,(canvas.width-cw)/2,(canvas.height-ch)/2,cw,ch,0,0,w,h)
    position.copy(pos);quaternion.copy(turn);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld()
    return print
  }
  g.photo=createPhoto(g,cam,canvas,ev=>{
    const exposure=renderer.toneMappingExposure
    renderer.toneMappingExposure=exposure*2**ev
    render(g,g.photo.focus)
    renderer.toneMappingExposure=exposure
  },()=>{
    g.takeover.cancelTransition?.()
    driven?.obj.userData.cycleCamera?.(cam,{active:false})
    if(driven){motorCamera(driven,cam,{active:false,passenger:!!g.alap?.riding});driven.rig.visible=true}
    else {
      actors.forEach((actor,i)=>actor.visible=i===g.persona)
      actors[g.persona].position.copy(g.pos)
      actors[g.persona].rotation.y=g.yaw
      actors[g.persona].userData.conditions?.({dt:0,rain:g.rain,firstPerson:false})
    }
    for(const c of [...traffic.drivers,...traffic.lake,...traffic.parked,...traffic.cops])c.obj.visible=true
    g.hideMarkers()
  })
  // Static geometry dominates the shadow map. Limit idle updates while
  // preserving full-rate shadows for steering, camera moves and photos.
  let lastShadow=-1
  if(metro)renderer.shadowMap.autoUpdate=false
  // A conversation freezes the street simulation. Only the person we face
  // continues to gesture, with a frame budget independent of the game clock.
  let portraitTime=0,elapsed=0
  g.portrait=dt=>{
    if((elapsed+=dt)<1/30)return
    if(g.outings.teaScene){
      g.rally.portrait(cam,elapsed)
      elapsed=0;render(g);return
    }
    const who=g.outings.companion,p=who.live
    portraitTime+=elapsed
    g.landmarks.portrait(elapsed,who,portraitTime)
    elapsed=0
    const direction=Math.atan2(g.pos.x-p.x,g.pos.z-p.z)
    const dx=Math.sin(direction),dz=Math.cos(direction)
    const shift=innerWidth>800?Math.min(.56,.24*cam.aspect):0
    const eye=p.y+1.57*who.scale
    cam.position.set(p.x+dx*1.21,eye+.015,p.z+dz*1.21)
    cam.lookAt(p.x+dz*shift,eye-.21,p.z-dx*shift)
    actors[g.persona].visible=false
    render(g)
  }
  let airTraffic=0
  g.frame=(dt,beforeDraw)=>{
    if(metro&&(dt===0||g.photo.active||g.time<lastShadow||g.time-lastShadow>.047||Math.abs(g.speed)>1.5||settings.quality==='Ultra')){
      lastShadow=g.time
      renderer.shadowMap.needsUpdate=true
    }
    if(g.photo.active)return g.photo.frame()
    if(g.fitting?.active)return g.fitting.frame(dt)
    if(g.bazaar?.inside)return g.bazaar.frame(dt)
    if(g.footTalk?.active){g.footTalk.frame(dt);mixer.update(settings,g,true);render(g);return}
    if(g.lane?.panel){g.lane.frame(dt);mixer.update(settings,g,true);render(g);return}
    if(g.shops?.inside)return g.shops.frame(dt)
    if(g.rally?.active)dt=g.rally.scale(dt)
    resume()
    g.time+=dt
    if(g.onTrain){
      mixer.update(settings,g,true)
      const state=train.frame(g.trainRetry>0?0:dt,g.keys);g.gap=state.distance
      if(g.trainRetry>0){
        g.trainRetry-=dt
        if(g.trainRetry<=0){train.start(g.persona);clear()}
      }else if(state.status==='lost'){
        g.trainRetry=2;g.banner('Train escaped','Retrying in 2 seconds',2)
      }else if(state.status==='won'){
        clear();train.dispose();train=null;g.onTrain=false;g.advance()
      }
      hud(dt);return
    }
    environment(dt)
    if(driven){
      const u=actors[g.persona].userData
      u.motion.speed=0
      u.conditions({dt,rain:g.rain,sheltered:!['bike','cycle','rickshaw'].includes(g.type)})
    }
    if(metro){
      g.flight.update(dt)
      g.cycles.update(dt)
      if(g.flight.active){
        actors.forEach(a=>a.visible=false)
        airTraffic+=dt
        if(g.pos.y<40||dt===0||airTraffic>=.10){
          traffic.update(Math.min(airTraffic,.1),g)
          airTraffic=0
        }
        g.friend?.update(dt,cam)
        updateWorld(dt,g);g.flight.afterWorld()
        hud(dt);mixer.update(settings,g,true);render(g);return
      }
      if(g.friend.riding){
        g.friend.update(dt,cam)
        if(g.friend.riding){updateWorld(dt,g);hud(dt);mixer.update(settings,g,true);render(g);return}
      }
      const riding=g.transit?.riding||g.ferry?.active
      g.stands.update();g.happenings.update(dt);g.alap.update(dt)
      g.outings.update(dt)
      if(riding&&(g.transit?.riding||g.ferry?.active)){
        actors.forEach(a=>a.visible=false)
        traffic.update(dt,g);updateWorld(dt,g);hud(dt);mixer.update(settings,g,true);render(g);return
      }
    }
    if(g.onBoat){
      const state=g.boatState=boat.frame(dt,g.keys,cam)
      if(state.result!=='running')disembark(state.result)
      else{
        g.pos.copy(state.pos);g.speed=state.speed;g.yaw=state.yaw
        g.timer=state.timeLeft;g.target=state.target;g.pathTime=0
        traffic.update(dt,g);effects(dt,g,null);updateWorld(dt,g);hud(dt)
        mixer.update(settings,g,true);render(g)
        return
      }
    }
    g.heist.frame(dt)
    if(g.heist.busy)clear()
    if(g.blackout&&!metro)g.pursuit+=dt*2
    let remaining=g.alap?.riding||g.takeover.busy||g.seat||g.rally?.holding||g.flashmob?.holding||g.living?.holding||traffic.patrol?.detained?0:dt
    while(remaining>.00001){
      const step=Math.min(remaining,1/60)
      movement(step);remaining-=step
    }
    const pressure=traffic.update(dt,g)
    g.arrest=clamp(g.arrest+(pressure||-dt*1.4),0,3)
    if(g.arrest>=3&&!traffic.patrol?.capture(g))g.fail('Busted  ·  −৳150')
    if(g.heat&&(!metro||traffic.patrol?.siren)&&Math.floor(g.time*1.6)>Math.floor((g.time-dt)*1.6))mixer.effect('siren')
    g.progress(dt)
    people(dt);camera(dt);g.rally?.camera(cam);g.takeover.camera(cam);g.flashmob?.camera(cam,tilt,actors[g.persona]);g.living?.camera(cam,tilt,actors[g.persona])
    effects(dt,g,driven);updateWorld(dt,g);g.combat.update(dt);g.roofHop?.pose(actors[g.persona]);if(g.seat&&!g.seat.bench&&!g.dining?.seated)g.outings.seated(actors[g.persona]);g.takeover.update(dt)
    g.dining?.update(dt)
    g.poth?.update(dt);g.lane?.update(dt);g.meetups?.update(dt);g.moholla?.update(dt);g.flashmob?.update(dt);g.living?.update(dt);g.market?.update(dt);g.friend?.update(dt,cam);g.alap?.streetChat(dt);g.sleeve?.update(dt);g.footTalk?.update(dt);g.shops?.street(dt,driven);hud(dt)
    mixer.update(settings,g,true)
    // Give the loader a chance to paint between first-world assembly
    // and the initial shader and texture uploads. Saves reset synchronously.
    if(beforeDraw)return beforeDraw().then(()=>render(g))
    render(g)
  }
  await report('Warming up the lights',91)
  return g
}
