import {buildingLift,levels} from './sky-lift.js'
import {createLoader} from './kawran-loader.js'
import {boishakh,printWorkshop} from './boishakh.js'
import {createRally} from './rally.js'
import {cityGuide} from './city-guide.js'
import {offer,debit,savePrint,album,places,capacity,goods,snackOffer,shareSnack} from './neighbourhood.js'
import {createRoofHop} from './roof-hop.js'
import {createAmbulanceRun} from './ambulance-run.js'
import {createIftar} from './chawk-iftar.js'
import {wireSpeech,speakers,localCue} from './place-voices.js'
import {createHomes} from './residences.js'
import {createEvents} from './street-events.js'
import {createFerry} from './river-service.js'
import {createTransit} from './transit.js'
import {campusIdentity} from './landmark-crowd.js'
import {tours,itinerary,snacks,bookChoices,homes,produce,price,fleet,readLife,consignment,dispatchChoice} from './city-errands.js'
import {streetDust,rideStorage,condition} from './ride-condition.js'
import {assignmentScene} from './assignment-scene.js'
import {remember} from './para-life.js'
import {startGame} from './courtyard-games.js'
import './outings.css'
const money=n=>'৳'+n.toLocaleString('en-US')
const storageKey='dhaka-outings-v1'
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const tabs={near:'Around me',places:'City guide',work:'Activities',rally:'Goli Cup',street:'Street events',transit:'Transport',business:'Trade',home:'Home & garage',stats:'Journal'}
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const option=(id,label,description,tag='→',disabled=false)=>({id,label,description,tag,disabled})
const fun={carrom:['TSC carrom','tsc',275],cricket:['Last over','mirpur',360],cup:['Mirpur cup','mirpur',1200],kite:['Sakrain','chawk',385]}
const schoolNames=['Joya','Runa','Trisha','Shormi','Tushi','Anika','Nusrat','Nishat','Eva','Safa']
const otherNames=['Imran','Sakib','Rasel','Tuhin','Sajid','Shihab','Hasan','Kamal','Nayan','Irfan']
function identify(person){
  const a=person.a,profile=campusIdentity(a,person)
  const voice=person.host?({tsc:'student',dmc:'attendant',chawk:'merchant',nsu:'guide'})[a.id]:null
  return {...profile,site:a,live:person.live,voice,name:speakers[voice]||(profile.female?schoolNames:otherNames)[profile.seed%10]}
}
function itemMarkup(t){
  return '<button type="button" data-out="'+escape(t.id)+'" '+(t.disabled?'disabled':'')+'><strong>'+escape(t.label)+'</strong><em>'+escape(t.tag||'→')+'</em><span>'+escape(t.description)+'</span></button>'
}
export function createOutings(g,scene,cam,panel){
  const sites=g.landmarks.byId
  const quiet=wireSpeech(g)
  const loader=createLoader(g,scene),fair=boishakh(g,scene)
  const iftar=createIftar(g,scene)
  const hop=g.roofHop=createRoofHop(g)
  const ambulance=createAmbulanceRun(g,scene)
  const assignments=assignmentScene(scene)
  const tower=buildingLift(g,scene,sites.get('gulshan'))
  const apartments=createHomes(g,scene)
  const events=g.events=createEvents(g,scene)
  const ferry=g.ferry=createFerry(g,scene,cam)
  const transit=g.transit=createTransit(g,scene,cam)
  let state,page='near',board,close,input,active,person,notice='',task,step=0,lastPlace,since=0,seen=0
  const guide=cityGuide(g,cam,sites,{open,close:()=>close(),show,option,save,go,blocked,note:v=>{notice=v},get:()=>state,here})
  const rally=g.rally=createRally(g,scene,{get:()=>state,save,open,close:()=>close(),blocked,show,option})
  function recordRide(car){
    const garage=state&&rideStorage(state,car)
    if(!garage)return
    garage[car.type]=condition(car)
    if(car.starter)garage[car.type].swatch=car.swatch
    save()
  }
  const busy=()=>!!(active||rally.active||transit.active||ferry.active||events.active)
  function save(){
    g.saveWallet()
  }
  function reset(){
    quiet();rally.reset();loader.reset();hop.reset();ambulance.reset();transit.reset();ferry.reset();events.reset()
    let raw
    try{raw=localStorage.getItem(storageKey)}catch{}
    state=readLife(raw)
    state.stamps=[...new Set(state.stamps)].filter(id=>sites.get(id)?.university)
    guide.reset();assignments.clear();g.exposure=active=person=lastPlace=task=null
    notice='';page='near';since=seen=0
  }
  function open(section){
    if(g.shops?.inside||g.takeover.busy||g.knockedOut||hop.active)return
    if(page==='person'&&section!=='person'&&g.speakingSite)quiet()
    if(g.seat)guide.stand()
    page=section||(g.landmarks.remote?'stats':rally.active?'rally':null)||((transit.active||ferry.active)?'transit':events.active?'street':active?'work':'near')
    panel('activities')
  }
  g.openActivities=open
  function blocked(){
    return busy()||!!state?.cargo||!!g.delivery||g.heat>0||g.knockedOut
  }
  function nearby(){
    if(g.type!=='foot')return
    let best,d=3.7
    for(const p of g.landmarks.people){
      if(!p.live||Math.abs(p.live.y-g.pos.y)>1.1)continue
      const n=distance(p.live,g.pos)
      if(n<d){best=p;d=n}
    }
    if(best)return identify(best)
  }
  function markGuide(site){
    g.waypoint=g.target={...site.host,guide:site.id,name:site.name+' · Campus guide',activity:true}
    g.pathTime=0
    g.alert('Walk to the campus guide · E for a stamp')
  }
  function here(){return g.landmarks.current}
  function residencePrompt(){
    const s=here()
    if(!(s?.home||s?.lift)||g.type!=='foot')return null
    const [x,z]=s.local(g.pos.x,g.pos.z)
    const near=([a,b,y])=>Math.abs(g.pos.y-y)<1.2&&Math.hypot(x-a,z-b)<2.4
    if(s.lift&&Math.hypot(x-s.lift[0],z-s.lift[1])<2.18){
      return ['E',g.pos.y>1?'Lift to the street':s.home?'Lift to the apartment':'Lift to the rooftop café']
    }
    if(!s.home)return null
    if(near(s.bed))return ['E',state.homes.includes(s.home)||s.home==='chawk'&&state.rentDay===g.clock.ordinal?'Rest until morning':'View property']
    if(state.guest===s.home&&near(s.guest))return ['E','Chat with your guest']
    return null
  }
  function enterHome(){
    const s=here(),msg=residencePrompt()?.[1]
    if(!msg)return
    if(msg.startsWith('Lift')){
      const p=s.world(s.lift)
      g.pos.set(p.x,g.pos.y>1?0:s.lift[2],p.z);g.camYaw=g.yaw=s.yaw+(s.home?0:Math.PI)
      g.clearKeys();g.speed=0
      g.alert(g.pos.y>1?(s.home?'Apartment · ':'Roof · ')+g.pos.y.toFixed(1)+' m':'Street level')
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches)g.canvas.animate([{opacity:0},{opacity:1}],{duration:380})
    }else if(msg.startsWith('Rest')){
      g.health=100;g.calendar.skip(g.time,8);g.settings.weather='Dynamic';g.applySettings()
      g.banner('A new morning','Home · Full health')
    }else if(msg.startsWith('Chat')){
      if(g.persona===1){g.playLine('rafi',1);g.alert('Rafi · I know a shortcut.')}
      else{g.playLine('nila',3);g.alert('Nila · I’ll ask around for you.')}
      g.contacts++;state.guest='';save()
    }else open('home')
  }
  function gallery(){
    const a=here()
    if(!a?.remote||g.type!=='foot'||state.exhibits.includes(a.id))return
    const [x,y,z]=a.gallery
    return Math.abs(y-g.pos.y)<1&&distance(g.pos,a.world([x,z]))<3.2
  }
  // Street recovery can leave the next objective upstairs. Return to its
  // floor without completing a delivery or skipping a scheduled lift ride.
  function returnLift(){
    if(!task||g.type!=='foot'||here()?.id!==task.site||Math.abs(g.pos.y-task.y)<=1.2)return
    if(active.id==='party'&&residencePrompt())return {label:'Return to the rooftop café',move:enterHome}
    if(active.id==='contract'&&tower.prompt()?.[1]==='Lake & Sky lift'){
      const i=levels.findIndex(([y])=>y===task.y)
      if(i>=0)return {label:'Return to '+levels[i][1],move:()=>tower.move(i)}
    }
  }
  function prompt(){
    if(rally.active)return rally.prompt()
    if(ferry.active)return null
    if(transit.active)return transit.prompt()
    if(active){
      if(active.id==='ambulance')return ambulance.prompt(task)
      const lift=returnLift()
      if(lift)return ['E',lift.label]
      if(!task||distance(g.pos,task)>3.3||Math.abs(g.pos.y-task.y)>1.2)return null
      if(g.type!=='foot')return ['F','Park and continue on foot']
      return ['E',task.label]
    }
    if(tower.prompt())return tower.prompt()
    if(gallery())return ['E','Record the upper gallery exhibit']
    if(hop.prompt())return hop.prompt()
    if(residencePrompt())return residencePrompt()
    if(events.active)return events.prompt()
    if(g.delivery||g.shops?.prompt())return null
    if(!g.landmarks.remote&&events.prompt())return events.prompt()
    const stop=ferry.prompt()||transit.prompt()
    if(stop)return stop
    if(guide.prompt())return guide.prompt()
    const host=nearby()
    if(host)return ['E','Talk to '+host.name]
    return null
  }
  function interact(){
    if(rally.active)return rally.interact()
    if(active){
      const lift=returnLift()
      return lift?lift.move():perform()
    }
    if(tower.prompt())return open(tower.prompt()[1]==='Reserved parking'?'bay':'sky')
    if(gallery()){
      const a=here()
      state.exhibits.push(a.id)
      g.cash+=85;g.rep+=12;g.waypoint=g.target=null;save()
      g.banner(a.subject,'Gallery '+state.exhibits.length+' · +৳85 · +12 followers')
      return
    }
    if(hop.prompt())return hop.interact()
    if(residencePrompt())return enterHome()
    if(!g.landmarks.remote&&events.prompt())return events.interact()
    if(ferry.prompt())return ferry.interact()
    if(transit.prompt())return transit.interact()
    if(guide.prompt())return guide.enter()
    person=nearby()
    if(person)meet()
  }
  function meet(){
    if(person.voice)g.playLine(person.voice,0)
    else g.playLocal(person,state.friends[person.key]?2:0)
    open('person')
  }
  function update(dt){
    rally.update(dt)
    const car=g.body
    if(g.type!=='foot'&&car?.obj?.userData.setDirt&&Math.abs(g.speed)>.01){
      const old=car.dirt||0
      car.dirt=streetDust(old,g.speed,dt,g.clock.wet)
      car.obj.userData.setDirt(car.dirt)
      const garage=rideStorage(state,car)
      if(garage){
        // Keep the live garage exact without rewriting local storage each frame.
        if(!garage[car.type]||Math.floor(20*old)!==Math.floor(20*car.dirt))recordRide(car)
        else garage[car.type].dirt=car.dirt
      }
    }
    assignments.update(g,task,active?.round)
    loader.update(dt,active,step,task);fair(active?.id==='boishakh'||active?.id==='rare')
    iftar(dt,active?.id==='rush')
    apartments.update(dt,state);tower.update(state)
    events.update(dt,!rally.active&&!g.landmarks.remote&&!active&&!ferry.active&&!transit.active&&!state.cargo)
    ferry.update(dt)
    transit.update(dt)
    const site=here()
    if(g.waypoint?.guide&&(g.type!=='foot'||distance(g.pos,g.waypoint)<3.3)){
      g.waypoint=g.target=null;g.pathTime=0
    }
    if(site&&site.id!==lastPlace){
      state.visits[site.id]=(state.visits[site.id]||0)+1
      save()
    }
    lastPlace=site?.id
    if(active?.id==='ambulance'&&!ambulance.update(dt,step,active)){
      cancel();g.banner('Dispatch recalled','A second team is taking over');return
    }
    if(active?.limit&&g.time-active.began>active.limit){
      cancel();g.banner('Time ran out','Try again in Activities');return
    }
    if(active?.id==='shift'&&step>0){
      if(g.shake>.03&&g.time-seen>1){
        active.penalty+=50;seen=g.time;g.alert('Cargo damaged · Drive carefully')
      }
      if(fragile()<=0){cancel();g.banner('Delivery failed','The package was damaged');return}
    }
    if(state.staff&&(since+=dt)>120){since=0;g.cash+=75;save();g.post('Chawk Bazar • Your stall earned ৳75')}
  }
  function cancel(){
    assignments.clear()
    rally.reset()
    loader.reset()
    ambulance.reset()
    if(events.active)events.cancel()
    if(ferry.active)ferry.cancel()
    if(transit.active)transit.cancel()
    g.exposure=null;active=task=null;g.waypoint=g.target=null;g.pathTime=0
  }
  function render(sheet,done){
    board=sheet;close=done;input=null
    const rows=[]
    let title=tabs[page]||'Dhaka',caption='Free roam',note=''
    if(rally.render(page)||guide.render(page,board))return
    guide.rowsFor(page,rows)
    if(page==='assignment'&&active&&task){
      const choice=dispatchChoice(task,active.round)
      const report=task.kind==='report'
      for(const [i,[headline,detail]] of choice.answers.entries())rows.push(option('dispatch-'+i,headline,detail,report?'File':'Give'))
      show(choice.title,active.name,choice.note,rows,report?'<div class="prints evidence"></div>':'')
      if(report)album(board,sites,['farmgate'])
      return
    }
    if(page==='sky'){
      title='Lake & Sky';caption='Lift';note=task?.kind==='officeLift'?task.label:'Select your floor.'
      for(const [i,[y,label,description]] of levels.entries()){
        const current=Math.abs(y-g.pos.y)<1
        rows.push(option('floor-'+i,label,description,current?'Here':'Go',current||task?.kind==='officeLift'&&task.to!==y))
      }
    }else if(page==='bay'){
      title='Reserved parking';caption='P1 · Lake & Sky'
      const sedan=state.garage.sedan,owned=state.rides.includes('sedan')
      rows.push(option('ride-sedan',owned?'Collect your sedan':'Buy the pearl sedan','Collect the car at the street entrance.',owned?'Drive':'৳5,100',blocked()||!owned&&g.cash<5100))
      if(owned)rows.push(option('service','Service your sedan','Restore the engine to 100%.','৳110',!sedan?.damage||g.cash<110))
    }else if(page==='transit'){
      if(!ferry.active)rows.push(...transit.options())
      if(!transit.active)rows.push(...ferry.options())
      caption='Rail  /  Airport  /  Streets'
      note='C changes your view. E finishes the ride. Every station lists the buses you can change to.'
    }else if(page==='street'){
      caption='Local calls';note='Meet a neighbour at the amber marker.'
      for(const s of events.options())rows.push(option('event-'+s.id,s.label,s.description,'+'+money(s.reward),blocked()))
    }else if(page==='work'){
      caption='Free-roam jobs';note='Choose a job to travel to its starting point.'
      rows.push(option('cup','গলি কাপ · Goli Cup','Race a local through live traffic. Three routes, three vehicle classes and an optional police getaway.','Race'))
      for(const t of tours)rows.push(option('run-'+t.id,t.name,t.info,'+'+money(t.pay),blocked()))
    }else if(page==='near'){
      title='Explore Dhaka';caption='Free roam'
      note='E to meet a local  ·  M for the full map'
      if(!here()?.remote)rows.push(option('cup','গলি কাপ · Goli Cup','Hatirjheel, Mirpur and Old Dhaka · Meet your rival for tea after the race.','Race'))
      const npc=nearby()
      if(npc)rows.push(option('talk','Talk to '+npc.name,npc.role+' · '+npc.site.name,'E'))
      if(here()?.university&&g.type==='foot'&&!state.stamps.includes(here().id))
        rows.push(option('guide','Find campus guide','Follow the marker for a passport stamp.','Route',blocked()))
      if(here()?.remote&&!state.exhibits.includes(here().id))rows.push(option('exhibit','Visit the upper gallery',here().subject+' · Climb the stairs to floor 2.','+৳85'))
      if(g.flashmob){
        const best=g.flashmob.best
        rows.push(option('flashmob','Flashmob at North South University',best?'Your best clip has '+best.toLocaleString('en-US')+' views.':'Watch the linked line and the pass beneath it, then film your own clip.','Watch',blocked()))
      }
      // The first look at this page fetches what the far districts have to say.
      if(g.living&&!g.living.complete)g.living.all().then(()=>{if(g.living.complete&&!sheet.hidden&&board===sheet&&page==='near'&&sheet.querySelector('.outing'))render(sheet,done)})
      for(const r of g.living?.rows()||[])rows.push(option(r.id,r.name,r.info,r.tag||'Go',r.off?.()||blocked()))
      const offers=tours.filter(t=>t.start===here()?.id)
      for(const t of offers)rows.push(option('run-'+t.id,t.name,t.info,'+'+money(t.pay),blocked()))
      if(here()?.id==='dmc')rows.push(option('treat','Visit reception','Restore health and clear injuries.','৳80',g.health>=100||g.cash<80))
      if(here()?.id==='alia')rows.push(option('archive','Archive desk','Study three manuscript leaves and match their shelf numbers.'))
      rows.push(option('play-carrom','Carrom at TSC','Pocket two coins in six shots.','৳275',blocked()))
      rows.push(option('play-cricket','Mirpur · Last over','Six balls. Can you chase 12 runs?','৳360',blocked()))
      rows.push(option('play-cup','Mirpur cup · Tournament','Beat three local teams in a row. Chase 10, 14 and 18 in six balls each.','৳1,200',blocked()))
      if(here()?.id==='banani')rows.push(option('snack','Chondro Café · Fuchka','Order a plate of fuchka at the café. Adds 25 health.','৳55',g.cash<55||g.health>=100))
      if(g.heat){
        rows.unshift(option('surrender','Surrender','Wait four seconds in custody. Call in a favour with B to appeal.','৳75'),
          option('fine','Pay a fine','Settle the current pursuit immediately.',money(120*g.heat),g.cash<120*g.heat))
      }
      const closeSites=g.landmarks.sites.slice().sort((a,b)=>distance(a.entry,g.pos)-distance(b.entry,g.pos))
      const featured=['tsc','curzon','dmc','alia','chawk','nsu','brac','sadar']
      const list=new Set([...closeSites.slice(0,4),...featured.map(id=>sites.get(id))])
      for(const s of list)if(s&&s!==here())rows.push(option('visit-'+s.id,s.name,s.bn+' · '+Math.round(distance(g.pos,s.entry))+' m',state.visits[s.id]?'Revisit':'Visit',blocked()))
    }else if(page==='business'){
      caption='Babu’s ledger';title='Wholesale'
      const shop=here()?.id
      note='Quotes change each hour. One load per trip.'
      if(state.cargo){
        const item=produce.find(a=>a[0]===state.cargo.id)
        const sell=price(item,shop||'road',g.clock.minute,g.rain,g.clock.festival)+((state.stall||g.persona===2)?15:0)
        rows.push(option('sell','Sell '+item[1],siteMarket(shop)?'Cost '+money(state.cargo.cost)+' · Margin '+money(sell-state.cargo.cost):'Carry it to a market. Fast travel is unavailable with cargo.',money(sell),!siteMarket(shop)||shop===state.cargo.origin))
      }else if(siteMarket(shop)){
        for(const item of produce){
          const cost=price(item,shop,g.clock.minute,g.rain,g.clock.festival)
          rows.push(option('load-'+item[0],item[1],'Load one crate to trade at a different market.',money(cost),g.cash<cost||blocked()))
        }
      }
      for(const id of ['chawk','kawran','newmarket','farmgate','gulshan'])if(id!==shop){
        const site=sites.get(id)
        if(!site)continue
        const rates=produce.map(it=>it[1]+' '+money(price(it,id,g.clock.minute,g.rain,g.clock.festival))).join(' · ')
        rows.push(option('market-'+id,site.name,rates,state.cargo?'Set route':'Visit',busy()||!!g.delivery))
      }
      if(!state.stall)rows.push(option('stall','Buy a Chawk Bazar stall','Earn ৳15 more per crate. Opens up hiring.','৳1,800',g.cash<1800))
      else if(!state.staff)rows.push(option('staff','Hire a shop assistant','Collect ৳75 every two minutes of street play.','৳950',g.cash<950))
      else rows.push(option('owned','Your stall','Your assistant earns ৳75 every two minutes.','Open',true))
    }else if(page==='home'){
      title='My Dhaka';caption='Homes  /  Garage';note='Saved on this device'
      if(!state.homes.includes('chawk')){
        const paid=state.rentDay===g.clock.ordinal
        rows.push(option('rent',paid?'Go to your rented room':'Rent the Old Dhaka room','Sleep on the rooftop until morning. Daily rental includes a locker.',paid?'Visit':'৳90',blocked()||!paid&&g.cash<90))
      }
      for(const [id,label,cost] of homes){
        const owned=state.homes.includes(id)
        rows.push(option('home-'+id,owned?'Visit '+label:label,owned?'Go upstairs to rest, or meet your guest.':'Buy a place to rest and receive visitors.',owned?'Visit':money(cost),blocked()||!owned&&g.cash<cost))
        if(owned&&!state.furniture.includes(id))rows.push(option('furnish-'+id,'Furnish · '+label,'Decorate the rooms and install a ceiling fan.','৳360',g.cash<360))
        if(owned)rows.push(option('guest-'+id,'Invite a friend · '+label,'A friend will visit upstairs. Chat for a new connection.',state.guest===id?'Visiting':'৳90',state.guest===id||g.cash<90))
      }
      for(const [id,label,cost] of fleet){
        const owned=state.rides.includes(id)
        rows.push(option('ride-'+id,owned?'Collect '+label:label,owned?[Math.round(100-(state.garage[id]?.damage||0)*100)+'% condition',Math.round(100-(state.garage[id]?.dirt||0)*100)+'% clean',state.garage[id]?.tune?'Tuned':'',state.garage[id]?.tyres?'Monsoon tyres':'',state.garage[id]?.paint?'Custom paint':''].filter(Boolean).join(' · '):'Buy permanent access and take the keys.',owned?'Drive':money(cost),blocked()||!owned&&g.cash<cost))
      }
    }else if(page==='stats'){
      title='Journal';caption='Records'
      const count=g.landmarks.campuses.length
      note=state.stamps.length+' / '+count+' university stamps'
      const tags=Object.keys(state.friends)
      if(here()?.remote&&!state.exhibits.includes(here().id))rows.unshift(option('exhibit','Visit the upper gallery',here().subject+' · Use the stairs above the library.','+৳85'))
      rows.push(option('memory','Local ties',tags.length+' people know you by name · '+g.contacts+' connections · '+state.exhibits.length+' gallery finds','',true))
      rows.push(option('fiction','Campus election and student march','Invented cycles with invented people. What happened in 2024 is told with dates and sources at pier 541 and in the July museum.','',true))
      for(const [key,n] of Object.entries(state.wins))rows.push(option('stat',tours.find(a=>a.id===key)?.name||fun[key]?.[0]||key,'Completed visits and games','× '+n,true))
      for(const s of [...g.landmarks.campuses].sort((a,b)=>a.name.localeCompare(b.name))){
        rows.push(option('visit-'+s.id,s.name,(s.landscape==='gallery'?'Archive exhibit':s.region||'Dhaka')+' · '+(state.stamps.includes(s.id)?'Signed by the campus guide.':'Meet the guide for a stamp and ৳75.'),state.stamps.includes(s.id)?'✓':'Visit',blocked()))
      }
    }else if(page==='person'&&person){
      const {name,role,key,site}=person
      const relation=state.friends[key]||0
      title=name;caption=role+'  /  '+site.name;note=relation?'You’ve spoken '+relation+' times.':'First meeting'
      const used=state.favours[key]===g.clock.ordinal
      if(relation>=3)rows.push(option('favour','Ask a favour',used?'Come back tomorrow.':role==='medic'?'A free check-up.':role==='seller'?'Ask for a snack for the road.':'A friend can put in a good word for you.',used?'Used':'Daily',used))
      rows.push(option('hello',relation?'Catch up':'Say hello',relation?'আবার দেখা হয়ে গেল!':'কেমন আছেন? · Meet the neighbourhood.'))
      if(site.university&&key.endsWith('/host')&&!state.stamps.includes(site.id))
        rows.push(option('stamp','Stamp my campus passport','Unlock a new entry in your journal.','+৳75'))
      if(site.remote&&!state.exhibits.includes(site.id))rows.push(option('exhibit','Where’s the upstairs exhibition?',site.subject+' · '+site.region,'+৳85'))
      rows.push(option('tip','Any local tips?','Ask about an activity nearby.'))
      rows.push(option('tea','Share a cup of tea','Raise your health and get to know '+name+'.','৳15',g.cash<15))
      const snack=snackOffer(state,person,g.clock.ordinal)
      if(snack.flowers)rows.push(option('give-'+snack.flowers,'Gift '+goods[snack.flowers][1],snack.description,'From bag'))
      if(snack.item)rows.push(option('give-'+snack.item,'Offer '+goods[snack.item][1],snack.description,snack.item===snack.favourite?'+1 connection':'From bag'))
      else rows.push(option('taste','Food from your bag',snack.description,'Daily',true))
      if(site.id==='tsc')rows.push(option('play-carrom','Play carrom','Six strokes at the courtyard board.','Play',blocked()))
      if(site.id==='dmc')rows.push(option('treat','Visit reception','Recover 100 HP.','৳80',g.cash<80||g.health>=100))
      if(site.id==='alia')rows.push(option('archive','Visit the archive','Try the library memory game.'))
      for(const t of tours.filter(t=>t.start===site.id))rows.push(option('run-'+t.id,t.name,t.info,'+'+money(t.pay),blocked()))
      if(siteMarket(site.id))rows.push(option('trade','Visit the wholesalers','Compare quotes at five markets.'))
    }else if(page==='tray'&&task?.kind==='tray'){
      title='Chondro Café';caption='Banani Road 11';note='Which dish did your guest order?'
      for(const [i,[bn,item]] of snacks.entries())rows.push(option('plate-'+i,item,bn,'Serve'))
      rows.push(option('remind','Ask for a reminder','The host will check the table for you.','−৳25'))
    }else if(page==='edition'){
      title='Nilkhet';caption='Secondhand books'
      const {book,choices}=bookChoices(active.round)
      note='Find the '+book[2]+' edition for ৳150 or less.'
      for(const [i,[year,cost,seller]] of choices.entries()){
        rows.push(option('copy-'+i,book[0],book[1]+'  ·  '+year+'  ·  '+seller,money(cost)))
        if(cost>150)rows.push(option('negotiate-'+i,'Bargain with '+seller,'Offer ৳145 for the '+year+' copy. Save part of the reader’s budget.','Offer'))
      }
    }else if(page==='archive'){
      const target=editionsForDesk[archive.index]
      title='Alia archive';caption='Reading room';note='Memory round '+(archive.turn+1)+' / 3'
      if(!archive.ask){
        for(let i=0;i<3;i++)rows.push(option('shelf',editionsForDesk[i],'Shelf '+archive.numbers[i],'',true))
        rows.push(option('recall','Ready','Hide the catalogue and test your memory.'))
      }else{
        title=target;note='Which shelf holds this manuscript?'
        for(const n of [...archive.numbers].sort((a,b)=>a-b))rows.push(option('shelf-'+n,'Shelf '+n,'Select this shelf'))
      }
    }else if(page==='press'){
      show('Print a festival owl','চারুকলা  /  Charukala','Drag the ink block to line it up.',[], '<div class="pastime"><canvas width="440" height="440" aria-label="Owl block print"></canvas><div><output></output><button data-nudge="ArrowLeft">←</button> <button data-nudge="ArrowUp">↑</button> <button data-nudge="ArrowDown">↓</button> <button data-nudge="ArrowRight">→</button><br><button data-press>Press · Enter</button></div></div>')
      input=printWorkshop(board,()=>{
        close();g.playLine('student',8)
        if(task?.kind==='print')next()
        else reward('Printmaking',180,'Printmaking')
      },Math.floor(g.time))
      return
    }else if(fun[page]){
      title=fun[page][0];caption='Courtyard games'
      show(title,caption,'Prize · '+money(fun[page][2]),[], '<div class="pastime"><canvas width="440" height="440" aria-label="'+title+'"></canvas><div><p></p><output></output><button>Play</button></div></div>')
      const which=page
      input=startGame(board,which,won=>{
        close()
        if(which==='kite'&&active)cancel()
        if(won)reward(which,fun[which][2],fun[which][0])
        else g.banner('Try again',fun[which][0]+' · G for Activities')
      })
      return
    }
    show(title,caption,note,rows)
  }
  function show(title,caption,note,rows,extra=''){
    const remote=g.landmarks.remote,after=rally.run?.result
    const buttons=Object.entries(tabs).filter(([key])=>!remote||['stats','near'].includes(key)).map(([k,v])=>'<button type="button" data-tab="'+k+'" aria-pressed="'+(page===k||k==='rally'&&page.startsWith('cup-'))+'">'+v+'</button>').join('')
    const clock=g.clock
    const area=page==='cup-grid'?'Choose your ride':page==='rally'&&!rally.active?'Three courses':here()?.name||g.city.district(g.pos)
    board.innerHTML='<div class="sheet outing'+(page==='person'?' conversation':page==='cup-adda'?' cup-scene':'')+'"><header><div><small>DHAKA 1212  /  '+escape(caption)+'</small><h2>'+escape(title)+'</h2></div>'+
      '<div class="date">'+clock.label+' · '+clock.stamp+'<b>'+money(g.cash)+'</b></div><button class="round" aria-label="Resume" data-resume>✕</button></header>'+
      '<div class="out-tabs">'+(remote?'<button data-return>← Return to Dhaka</button>':'')+buttons+'</div><div class="out-head"><strong>'+escape(area)+'</strong><span>'+escape(note)+'</span></div>'+
      '<output aria-live="polite">'+escape(notice)+'</output>'+extra+'<div class="out-list">'+rows.map(itemMarkup).join('')+'</div>'+
      '<footer><span>'+(after?'Prize collected':(busy()||state.cargo)?'Job in progress':state.stamps.length+' campus stamps · '+Object.keys(state.visits).length+' places visited')+'</span>'+
      (after?'<button data-out="cup-street">Leave meet</button>':(busy()||state.cargo)?'<button data-cancel>Cancel activity</button>':'<button data-resume>Back to the street</button>')+'</footer></div>'
    board.scrollTop=0;notice=''
    for(const el of board.querySelectorAll('[data-tab]'))el.onclick=()=>open(el.dataset.tab)
    for(const el of board.querySelectorAll('[data-resume]'))el.onclick=()=>close()
    const back=board.querySelector('[data-return]')
    if(back)back.onclick=()=>{close();g.returnToCity()}
    if(page==='stats')passport(board,sites,state)
    const abort=board.querySelector('[data-cancel]')
    if(abort)abort.onclick=()=>{if(state.cargo){state.cargo=null;save()}cancel();close();g.alert('Activity cancelled')}
    for(const el of board.querySelectorAll('[data-out]'))el.onclick=()=>select(el.dataset.out)
  }
  const marketIds=['chawk','kawran','gulshan','farmgate','newmarket']
  const siteMarket=id=>marketIds.includes(id)
  let archive
  const editionsForDesk=['Jute paper · 1896','River atlas · 1912','Poetry anthology · 1938']
  function at(id){
    return here()?.id===id
  }
  function go(id){
    if(blocked()||state.cargo)return false
    const site=sites.get(id)
    if(!site)return false
    if(!at(id)||g.type!=='foot'||g.pos.y>1)return !!g.fastTravel(site.target)
    return true
  }
  function reward(id,amount,title){
    state.wins[id]=(state.wins[id]||0)+1
    g.cash+=amount;g.rep+=35;save()
    g.post('Dhaka Life • '+title+' · +35 followers')
    g.banner(title,'Completed  ·  +'+money(amount)+'  ·  +35 followers')
  }
  function setStop(){
    task=active.stops[step]
    if(!task){
      const {id,pay,penalty,name,round}=active
      if(id==='investigation'){
        const {short}=consignment(round)
        const headline='Nila reports from Farmgate · '+short+(short===1?' crate':' crates')+' unaccounted for'
        remember(g.ledger.press,headline)
        g.post(headline)
      }
      cancel();reward(id,Math.max(95,pay-penalty),name)
      if(id==='shift')g.playLine?.('farah',4)
      if(id==='book')g.playLine?.('iqbal',3)
      return
    }
    assignments.update(g,task,active.round)
    g.waypoint=g.target=task;g.pathTime=0
    g.alert(task.label+'  ·  '+task.name,3)
  }
  function start(id){
    const tour=tours.find(t=>t.id===id)
    if(!tour||g.alap?.busy||g.friend?.riding||g.roofHop?.active||!go(tour.start))return false
    const round=state.wins[id]||0
    step=0;active={...tour,began:g.time,round,stops:itinerary(id,sites,round),penalty:0}
    if(id==='ambulance'&&!ambulance.start(active.stops)){cancel();return false}
    if(id==='investigation'){g.persona=1;g.playLine?.('nila',3)}
    if(id==='relief')g.exposure='Monsoon'
    if(active.stops[0].kind==='photo'){g.persona=1;g.playLine('nila',tour.start==='curzon'?1:0)}
    if(id==='shift'){g.calendar.skip(g.time,21);g.playLine?.('farah',0)}
    if(id==='rush'){g.calendar.skip(g.time,(g.clock.sunset-tour.limit*.5)/60);g.playLine?.('babu',0)}
    if(id==='party'){g.calendar.skip(g.time,19.5);g.playLine('babu',3)}
    if(id==='loader')g.calendar.skip(g.time,6)
    if(id==='boishakh'){g.calendar.skip(g.time,9);g.playLine('student',7)}
    if(id==='courier')g.calendar.skip(g.time,5.75)
    if(id==='book')g.playLine?.('nila',2)
    setStop()
    return true
  }
  function next(){
    step++
    setStop()
  }
  function perform(){
    if(task?.kind==='medical'){
      if(ambulance.interact(task,step,active))next()
      return
    }
    if(!task||g.type!=='foot'||distance(g.pos,task)>3.3||Math.abs(g.pos.y-task.y)>1.2)return
    if(active.id==='investigation'&&g.persona!==1)return g.alert('Switch to Nila · 2')
    if(task.kind==='dispatch')g.banner('কারওয়ান বাজার · Dispatch note',consignment(active.round).issued+' crates sent · Count the delivery at Farmgate',5)
    if(task.kind==='supplies')g.banner('দুই পরিবারের জন্য · Two parcels','Dry food and bedding · Follow the route to the first shelter',5)
    if(task.kind==='report'||task.kind==='relief')return open('assignment')
    if(task.kind==='print')return open('press')
    if(task.kind==='loader'&&!loader.interact(task,active))return
    if(task.kind==='officeLift'){
      if(!tower.prompt())return g.alert('Step into the lift')
      return open('sky')
    }
    if(task.kind==='lift'){
      if(distance(g.pos,task)>2.18)return g.alert('Step inside the lift')
      enterHome()
      if(g.pos.y<1)return
    }
    if(task.kind==='order'){
      const [bn,item]=snacks[task.dish]
      g.banner(bn+' দিন, প্লিজ!',item+' please · Remember the order',4)
    }
    if(task.kind==='tray')return open('tray')
    if(task.kind==='book'){g.playLine('student',9);return open('edition')}
    if(task.kind==='list'){
      const {book}=bookChoices(active.round)
      g.banner(book[0],book[2]+' edition · Maximum ৳150',4)
      g.playLine?.('iqbal',1)
    }
    if(task.kind==='photo'){
      if(task.light&&!correctLight()){
        g.calendar.skip(g.time,task.hour);g.exposure=task.light;g.frame(0)
        g.alert('Waiting for '+task.light.toLowerCase()+' · Press E again to shoot',4)
        return
      }
      g.playLine('nila',0);g.photo.start()
      return
    }
    if(task.kind==='roof'&&active.id==='roof')return open('kite')
    if(active.id==='shift')g.playLine?.('farah',step+1)
    if(active.id==='rush'&&task.food){
      if(!task.backup&&!offer(g.clock,state.stock,'food',task.food).left){
        const p=sites.get('chawk').world([14,-3])
        Object.assign(task,p,{backup:true,label:'Sold out · Try inside for '+task.food})
        g.pathTime=0;g.playLine('merchant',8);g.alert(task.label);return
      }
      if(!task.backup)debit(state,g.clock,'food',task.food)
      save()
    }
    if(active.id==='rush')g.playLine('merchant',task.label.includes('jilapi')?3:step%2?2:4)
    next()
  }
  function correctLight(){
    return !task?.light||Math.abs(g.clock.hour-task.hour)<=1&&
      (task.light==='Monsoon'?g.rain:task.light==='Night'?g.night:!g.rain&&!g.night)
  }
  function takePhoto(yaw){
    if(task?.kind!=='photo'||g.type!=='foot'||distance(g.pos,task)>4.5)return false
    if(active.id==='investigation'&&g.persona!==1){g.alert('Switch to Nila · 2');return false}
    if(!correctLight()){g.alert('Go to the marker and press E to wait for '+task.light);return false}
    if(Math.cos(yaw-task.yaw)<(task.light||task.shoot ? .98 : .78)){g.alert('Face the marked subject and try again.');return false}
    savePrint(task.site,g.canvas,g.clock)
    g.exposure=null
    if(!state.photos.includes(task.site))state.photos.push(task.site)
    g.playLine?.('nila',4);next();save()
    return true
  }
  function select(id){
    if(rally.select(id))return
    if(page==='assignment'&&/^dispatch-[0-2]$/.test(id)&&active&&task){
      const choice=dispatchChoice(task,active.round)
      if(!choice?.answers[Number(id.at(-1))]?.[2]){
        notice=(task.kind==='report'?'Check the photograph again.':'Ask what the family needs.')+' · −৳25'
        active.penalty+=25
        return open('assignment')
      }
      close();next();return
    }
    if(id==='exhibit'&&here()?.remote){
      const a=here(),[x,y,z]=a.gallery
      g.waypoint=g.target={...a.world([x,z]),y,name:a.subject,exhibit:true,activity:true};g.pathTime=0
      close();g.alert('Take the '+(x>0?'right':'left')+' staircase to the upper gallery.',4);return
    }
    if(id.startsWith('floor-')){
      close();tower.move(Number(id.slice(6)))
      if(task?.kind==='officeLift'&&Math.abs(g.pos.y-task.to)<.1)next()
      return
    }
    if(id==='service'&&state.garage.sedan?.damage&&g.cash>=110){
      g.cash-=110;state.garage.sedan.damage=0
      for(const c of g.traffic.parked)if(c.owned&&c.type==='sedan')c.damage=0
      save();close();g.alert('Car serviced · 100% condition');return
    }
    if(id==='printing')return open('press')
    if(id==='biponi'){
      if(blocked())return
      close()
      if(go('newmarket')&&g.type==='foot')g.bazaar.enter()
      return
    }
    if(guide.select(id))return
    if(id.startsWith('event-')){close();events.start(id.slice(6));return}
    if(page==='transit'){
      if(rally.active||events.active||active||g.delivery||state.cargo){notice='Finish your current job first.';open(page);return}
      close()
      if(id.startsWith('ferry-'))return ferry.select(id)
      transit.select(id)
      return
    }
    if(id==='talk'){person=nearby();if(person)meet();return}
    if(id==='guide'){close();markGuide(here());return}
    if(id==='snack'){g.cash-=55;g.health=Math.min(100,g.health+25);save();close();g.alert('Chondro Café · ফুচকা · +25 HP');return}
    if(id==='flashmob'){
      if(blocked())return
      close()
      if(!go('nsu'))return
      // The plaza is at its best in the afternoon sun.
      if(g.clock.hour<8||g.clock.hour>=17)g.calendar.skip(g.time,16)
      g.flashmob.start('menu')
      return
    }
    if(g.living?.parts.some(p=>p.rows?.().some(r=>r.id===id))){
      if(blocked())return
      close();g.living.act(id);return
    }
    if(id==='trade')return open('business')
    if(id==='rent'){
      if(state.rentDay!==g.clock.ordinal){
        if(g.cash<90)return
        g.cash-=90;state.rentDay=g.clock.ordinal;save()
      }
      close();go('flat-chawk');g.alert('Your room is upstairs · Rent expires tomorrow');return
    }
    if(id==='surrender'){close();g.traffic.patrol.surrender(g);return}
    if(id==='fine'){rally.assisted();g.cash-=g.heat*120;g.heat=g.arrest=g.pursuit=0;save();close();g.alert('Fine paid');return}
    if(id==='treat'){g.playLine('attendant',4);g.cash-=80;g.health=100;save();close();g.alert('Treated at Dhaka Medical');return}
    if(id==='archive')g.playLine('iqbal',0)
    if(id==='archive'||id==='recall'||id.startsWith('shelf-')){
      if(id==='archive')archive={turn:0,ask:false}
      if(id==='recall')archive.ask=true
      if(id.startsWith('shelf-')){
        if(Number(id.slice(6))!==archive.numbers[archive.index]){close();g.alert('Wrong shelf · Try another visit');return}
        if(++archive.turn===3){close();reward('Archive',225,'Archive assistant');return}
        archive.ask=false
      }
      if(!archive.ask){
        archive.index=Math.floor(Math.random()*3)
        archive.numbers=[1,2,3].map((n,i)=>i*30+10+Math.floor(Math.random()*29))
      }
      return open('archive')
    }
    if(task?.kind==='tray'&&(id==='remind'||id.startsWith('plate-'))){
      if(id==='remind'){
        active.penalty+=25;notice='Host · '+snacks[task.dish][1]+' please!';return open('tray')
      }
      if(Number(id.slice(6))!==task.dish){
        active.penalty+=45;notice='Try again · −৳45 from the tip';return open('tray')
      }
      close();next();return
    }
    if(id.startsWith('negotiate-')){
      const {book,choices}=bookChoices(active.round)
      const [year,cost,seller]=choices[Number(id.split('-')[1])]
      if(year!==book[2]||cost>170&&!g.perks.includes('guide')){
        notice=seller+' · I can’t go that low. Try another stall.';open('edition');return
      }
      g.cash+=5;save();close();next();g.alert(seller+' · ৳145 agreed · Keep the ৳5 change');return
    }
    if(id.startsWith('copy-')){
      const {book,choices}=bookChoices(active.round)
      const [year,cost]=choices[Number(id.slice(5))]
      if(year!==book[2]||cost>150){
        notice='That copy is '+(year!==book[2]?'the wrong edition.':'over budget.')
        g.playLine?.('iqbal',2);open('edition');return
      }
      close();next();return
    }
    if(id.startsWith('play-')){
      const key=id.slice(5)
      if(go(fun[key][1])){if(key==='carrom')g.playLine?.('babu',4);open(key)}
      return
    }
    if(id.startsWith('run-')){close();start(id.slice(4));return}
    if(id.startsWith('visit-')){
      const dest=sites.get(id.slice(6))
      close()
      if(go(dest.id)&&page==='stats'&&dest.university&&!state.stamps.includes(dest.id))markGuide(dest)
      return
    }
    if(id.startsWith('furnish-')||id.startsWith('guest-')){
      const [action,key]=id.split('-'),furnish=action==='furnish'
      const cost=furnish?360:90
      if(!state.homes.includes(key)||g.cash<cost)return
      g.cash-=cost
      if(furnish)state.furniture.push(key)
      else state.guest=key
      notice=furnish?'Furniture installed':'Your friend is upstairs.'
    }else if(id.startsWith('home-')){
      const [key,label,cost]=homes.find(v=>v[0]===id.slice(5))
      if(!state.homes.includes(key)){
        if(cost>g.cash)return
        g.cash-=cost;state.homes.push(key);save();notice='Keys collected · '+label
      }else{
        close();go('flat-'+key);g.alert(key==='chawk'?'Take the stairs to the roof':'Walk to the lift and press E');return
      }
    }else if(id.startsWith('ride-')){
      const [key,label,cost,paint]=fleet.find(v=>v[0]===id.slice(5))
      const owned=state.rides.includes(key)
      if(!owned&&g.cash<cost)return
      if(g.collectRide(key,paint,g.pos,state.garage[key]||{})){
        if(!owned){g.cash-=cost;state.rides.push(key);save()}
        close();g.alert('Keys collected · '+label);return
      }
    }else if(id.startsWith('market-')){
      const target=id.slice(7)
      close()
      if(!state.cargo)return go(target)
      g.waypoint={...sites.get(target).target};g.pathTime=0;g.alert('Carry the crate to '+g.waypoint.name)
      return
    }else if(id.startsWith('load-')){
      const item=produce.find(it=>it[0]===id.slice(5)),origin=here()?.id
      if(!siteMarket(origin)||state.cargo)return
      const cost=price(item,origin,g.clock.minute,g.rain,g.clock.festival)
      if(g.cash<cost)return
      g.cash-=cost;state.cargo={id:item[0],cost,origin}
      g.playLine?.('babu',1);notice='Loaded · Choose a market to set your route.'
    }else if(id==='sell'){
      const site=here()?.id
      if(!state.cargo||!siteMarket(site)||site===state.cargo.origin)return
      const item=produce.find(it=>it[0]===state.cargo.id)
      const sum=price(item,site,g.clock.minute,g.rain,g.clock.festival)+(state.stall||g.persona===2?15:0)
      notice='Sale · '+money(sum)+'  /  Margin '+money(sum-state.cargo.cost)
      state.cargo=null;g.cash+=sum;g.rep+=8;g.waypoint=g.target=null
    }else if(id==='stall'){g.cash-=1800;state.stall=true;notice='Stall opened';g.playLine?.('babu',3)}
    else if(id==='staff'){g.cash-=950;state.staff=true;since=0;notice='Your assistant is ready.'}
    else if(person){
      const {site,key,name}=person
      const gift=id.startsWith('give-')?shareSnack(state,person,g.clock.ordinal,id.slice(5)):null
      if(id.startsWith('give-')&&!gift)return
      const contact=state.friends[key]||0
      state.friends[key]=contact+1
      const tips=tours.filter(t=>t.start===site.id)
      if(gift){
        notice=name+(gift==='favourite'?' · আমার সবচেয়ে পছন্দের! · +1 connection':' · ধন্যবাদ! · Thanks for sharing.')
        if(gift==='flowers')notice=name+' · ফুলগুলো খুব সুন্দর! · I’ll put these by my window.'
        if(gift==='favourite')g.contacts++
      }else if(id==='favour'&&contact>=3&&state.favours[key]!==g.clock.ordinal){
        if(person.role==='medic'){g.health=100;notice=name+' · You’re all patched up.'}
        else if(person.role==='seller'&&capacity(state.bag)<8){state.bag.dates=(state.bag.dates||0)+1;notice=name+' · Have some dates for the road.'}
        else{g.contacts++;notice=name+' · +1 connection'}
        state.favours[key]=g.clock.ordinal
      }else if(id==='stamp'&&site.university&&!state.stamps.includes(site.id)){
        state.stamps.push(site.id);g.cash+=75;notice=site.name+' · Stamp collected · +৳75'
        const total=g.landmarks.campuses.length
        if(state.stamps.length===total){g.cash+=2500;g.contacts+=3;notice='Passport complete · Bonus ৳2,500 and 3 connections'}
      }else if(id==='tea'){
        g.cash-=15;g.health=Math.min(100,g.health+12)
        notice=name+' · চা খেয়ে খুব ভালো লাগল!'
      }else if(id==='tip')notice=tips[0]?.info||'Meet the guide at each private university to collect a campus stamp.'
      else notice=contact?name+' · আরে, আবার দেখা! কেমন আছেন?':name+' · স্বাগতম! Welcome to '+site.name+'.'
      if(contact===2){g.contacts++;notice+='  ·  +1 connection'}
      if(id==='tip'&&contact>=3){
        const clue=site.university?'I can introduce you to the campus guide. Check your journal.':
          site.id==='tsc'?'Try a soft break on the carrom board. You have six shots.':
          site.id==='chawk'?'Textile rolls sell for more in Gulshan when it rains.':
          'The Friday lunch break ends at 14:00. Flagships stay open.'
        notice=name+' · '+clue
      }
      if(person.voice&&id==='tip'&&contact<3)g.playLine(person.voice,person.voice==='student'&&contact?3:1)
      else if(person.voice==='guide'&&id==='stamp')g.playLine('guide',2)
      else g.playLocal(person,localCue(person,id,contact,gift))
    }
    save();open(page)
  }
  function fragile(){
    return Math.max(0,100-Math.floor(active.penalty/5))
  }
  function objective(){
    if(rally.active)return rally.objective
    if(events.active)return events.objective
    if(ferry.active)return ferry.objective
    if(transit.objective)return transit.objective
    if(active&&task){
      const n=active.limit?' · '+Math.max(0,Math.ceil(active.limit+active.began-g.time))+'s':''
      if(active.id==='ambulance')return ambulance.status(task,step)+n
      const condition=active.id==='shift'&&step>0?' · Supplies '+fragile()+'%':''
      return (step+1)+'/'+active.stops.length+' · '+task.label+' · '+Math.round(distance(g.pos,task))+' m'+condition+n
    }
    if(g.waypoint?.exhibit)return 'Take the stairs above the library and press E at the exhibit.'
    if(g.waypoint?.place)return places.find(a=>a.id===g.waypoint.place)?.hint
    return state?.cargo?'Carry the crate to another market · G → Trade':''
  }
  return {reset,update,render,prompt,interact,cancel,recordRide,start,blocked:(x,z)=>rally.blocked(x,z)||tower.blocked(x,z)||events.blocked?.(x,z),stand:guide.stand,seated:guide.seated,
    get portfolio(){return state},get carryingBag(){return active?.id==='relief'&&step>0||Object.values(state.bag).some(n=>n>0)},get bag(){return state.bag},save,
    getHair:i=>state.hair[i]||0,
    setHair(i,index){
      if(!Number.isInteger(index)||index<0||index>2||!g.playerActors[i])return
      state.hair[i]=index;g.playerActors[i].userData.setHair(index);save()
    },
    input(e){if(e.code==='KeyG'){close();return true}return input?.(e)},
    takePhoto,get shooting(){return task?.kind==='photo'?task:null},get busy(){return busy()||!!state?.cargo},
    get teaScene(){return page==='cup-adda'&&rally.run?.phase==='adda'},
    get companion(){return page==='person'?person:null},
    get title(){if(rally.active)return rally.title;return g.waypoint?.exhibit||g.waypoint?.place?g.waypoint.name:events.active?events.title:ferry.title||active?.name||(state?.cargo?'Wholesale':'Transport')},
    get objective(){return objective()}}
}

// Keep the passport keyboard-searchable even in the mobile layout. Short
// codes, Bengali labels and full names all resolve to the same campus.
function passport(board,sites,state){
  const list=board.querySelector('.out-list')
  list.insertAdjacentHTML('beforebegin','<div class="passport"><input type="search" aria-label="Find a university" placeholder="University, city or initials…"><select aria-label="Campus filter"><option value="">All campuses</option><option value="unsigned">Missing stamps</option><option value="local">Dhaka streets</option><option value="regional">Regional visits</option><option value="signed">Signed</option></select><span></span></div>')
  const [input,filter]=board.querySelectorAll('.passport :is(input,select)')
  const clean=s=>s.toLowerCase().replace(/[^a-z0-9\u0980-\u09ff]/g,'')
  const cards=[...list.children].map(card=>{
    const s=sites.get(card.dataset.out.slice(6))
    if(!s?.university)return {card}
    return {card,s,keys:[s.id,s.name,s.bn,s.region||'Dhaka',s.name.replace(/\b(of|and|the)\b/gi,'').split(/\s+/).map(w=>w[0]).join('')].map(clean)}
  })
  input.oninput=filter.onchange=()=>{
    let n=0
    const search=clean(input.value),mode=filter.value
    for(const {card,s,keys} of cards){
      if(!s){card.hidden=!!(mode||search);continue}
      const stamped=state.stamps.includes(s.id)
      const match=mode==='signed'?stamped:mode==='unsigned'?!stamped:mode==='regional'?s.remote:mode==='local'?!s.remote:true
      card.hidden=!(match&&keys.some(t=>t.includes(search)))
      if(!card.hidden)n++
    }
    board.querySelector('.passport span').textContent=n+' found'
  }
  input.oninput()
}
