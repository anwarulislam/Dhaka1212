import {createRoofHop} from './roof-hop.js'
import {createAmbulanceRun} from './ambulance-run.js'
import {createIftar} from './chawk-iftar.js'
import {wireSpeech,speakers} from './place-voices.js'
import {createHomes} from './residences.js'
import {createEvents} from './street-events.js'
import {createFerry} from './river-service.js'
import {createTransit} from './transit.js'
import {campusIdentity} from './landmark-crowd.js'
import {tours,itinerary,snacks,bookChoices,homes,produce,price,fleet,readLife} from './city-errands.js'
import {startGame} from './courtyard-games.js'
import './outings.css'
const money=n=>'৳'+n.toLocaleString('en-US')
const storageKey='dhaka-outings-v1'
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const tabs={near:'Around me',work:'Activities',street:'Street events',transit:'Transport',business:'Trade',home:'Home & garage',stats:'Journal'}
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const option=(id,label,description,tag='→',disabled=false)=>({id,label,description,tag,disabled})
const fun={carrom:['TSC carrom','tsc',275],cricket:['Last over','mirpur',360],kite:['Sakrain','chawk',385]}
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
  const iftar=createIftar(g,scene)
  const hop=g.roofHop=createRoofHop(g)
  const ambulance=createAmbulanceRun(g,scene)
  const apartments=createHomes(g,scene)
  const events=g.events=createEvents(g,scene)
  const ferry=g.ferry=createFerry(g,scene,cam)
  const transit=g.transit=createTransit(g,scene,cam)
  let state,page='near',board,close,input,active,person,notice='',task,step=0,lastPlace,since=0,seen=0
  const busy=()=>!!(active||transit.active||ferry.active||events.active)
  function save(){
    g.saveWallet()
    try{localStorage.setItem(storageKey,JSON.stringify(state))}catch{}
  }
  function reset(){
    quiet();hop.reset();ambulance.reset();transit.reset();ferry.reset();events.reset()
    let raw
    try{raw=localStorage.getItem(storageKey)}catch{}
    state=readLife(raw);active=person=lastPlace=task=null
    notice='';page='near';since=seen=0
  }
  function open(section){
    if(g.shops?.inside||g.takeover.busy||g.knockedOut||hop.active)return
    page=section||((transit.active||ferry.active)?'transit':events.active?'street':active?'work':'near')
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
    if(near(s.bed))return ['E',state.homes.includes(s.home)?'Rest until morning':'View property']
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
  function prompt(){
    if(ferry.active)return null
    if(transit.active)return transit.prompt()
    if(active){
      if(active.id==='ambulance')return ambulance.prompt(task)
      if(!task||distance(g.pos,task)>3.3||Math.abs(g.pos.y-task.y)>1.2)return null
      if(g.type!=='foot')return ['F','Park and continue on foot']
      return ['E',task.label]
    }
    if(hop.prompt())return hop.prompt()
    if(residencePrompt())return residencePrompt()
    if(events.active)return events.prompt()
    if(g.delivery||g.shops?.prompt())return null
    if(events.prompt())return events.prompt()
    const stop=ferry.prompt()||transit.prompt()
    if(stop)return stop
    const host=nearby()
    if(host)return ['E','Talk to '+host.name]
    return null
  }
  function interact(){
    if(active)return perform()
    if(hop.prompt())return hop.interact()
    if(residencePrompt())return enterHome()
    if(events.prompt())return events.interact()
    if(ferry.prompt())return ferry.interact()
    if(transit.prompt())return transit.interact()
    person=nearby()
    if(person)meet()
  }
  function meet(){
    if(person.voice)g.playLine(person.voice,0)
    open('person')
  }
  function update(dt){
    iftar(dt,active?.id==='rush')
    apartments.update(dt,state)
    events.update(dt,!active&&!ferry.active&&!transit.active&&!state.cargo)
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
    ambulance.reset()
    if(events.active)events.cancel()
    if(ferry.active)ferry.cancel()
    if(transit.active)transit.cancel()
    active=task=null;g.waypoint=g.target=null;g.pathTime=0
  }
  function render(sheet,done){
    board=sheet;close=done;input=null
    const rows=[]
    let title=tabs[page]||'Dhaka',caption='Free roam',note=''
    if(page==='transit'){
      if(!ferry.active)rows.push(...transit.options())
      if(!transit.active)rows.push(...ferry.options())
      caption='MRT 6  /  Streets'
      note='Start a driving shift or take the train.'
    }else if(page==='street'){
      caption='Local calls';note='Meet a neighbour at the amber marker.'
      for(const s of events.options())rows.push(option('event-'+s.id,s.label,s.description,'+'+money(s.reward),blocked()))
    }else if(page==='work'){
      caption='Free-roam jobs';note='Choose a job to travel to its starting point.'
      for(const t of tours)rows.push(option('run-'+t.id,t.name,t.info,'+'+money(t.pay),blocked()))
    }else if(page==='near'){
      title='Explore Dhaka';caption='Free roam'
      note='E to meet a local  ·  M for the full map'
      const npc=nearby()
      if(npc)rows.push(option('talk','Talk to '+npc.name,npc.role+' · '+npc.site.name,'E'))
      if(here()?.university&&g.type==='foot'&&!state.stamps.includes(here().id))
        rows.push(option('guide','Find campus guide','Follow the marker for a passport stamp.','Route',blocked()))
      const offers=tours.filter(t=>t.start===here()?.id)
      for(const t of offers)rows.push(option('run-'+t.id,t.name,t.info,'+'+money(t.pay),blocked()))
      if(here()?.id==='dmc')rows.push(option('treat','Visit reception','Restore health and clear injuries.','৳80',g.health>=100||g.cash<80))
      if(here()?.id==='alia')rows.push(option('archive','Archive desk','Study three manuscript leaves and match their shelf numbers.'))
      rows.push(option('play-carrom','Carrom at TSC','Pocket two coins in six shots.','৳275',blocked()))
      rows.push(option('play-cricket','Mirpur · Last over','Six balls. Can you chase 12 runs?','৳360',blocked()))
      if(here()?.id==='banani')rows.push(option('snack','Chondro Café · Fuchka','Order a plate of fuchka at the café. Adds 25 health.','৳55',g.cash<55||g.health>=100))
      if(g.heat)rows.push(option('fine','Surrender','Pay a fine to settle the current pursuit.',money(120*g.heat),g.cash<120*g.heat))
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
        const sell=price(item,shop||'road',g.clock.minute,g.rain)+((state.stall||g.persona===2)?15:0)
        rows.push(option('sell','Sell '+item[1],siteMarket(shop)?'Cost '+money(state.cargo.cost)+' · Margin '+money(sell-state.cargo.cost):'Carry it to a market. Fast travel is unavailable with cargo.',money(sell),!siteMarket(shop)||shop===state.cargo.origin))
      }else if(siteMarket(shop)){
        for(const item of produce){
          const cost=price(item,shop,g.clock.minute,g.rain)
          rows.push(option('load-'+item[0],item[1],'Load one crate to trade at a different market.',money(cost),g.cash<cost||blocked()))
        }
      }
      for(const id of ['chawk','kawran','newmarket','farmgate','gulshan'])if(id!==shop){
        const site=sites.get(id)
        if(!site)continue
        const rates=produce.map(it=>it[1]+' '+money(price(it,id,g.clock.minute,g.rain))).join(' · ')
        rows.push(option('market-'+id,site.name,rates,state.cargo?'Set route':'Visit',busy()||!!g.delivery))
      }
      if(!state.stall)rows.push(option('stall','Buy a Chawk Bazar stall','Earn ৳15 more per crate. Opens up hiring.','৳1,800',g.cash<1800))
      else if(!state.staff)rows.push(option('staff','Hire a shop assistant','Collect ৳75 every two minutes of street play.','৳950',g.cash<950))
      else rows.push(option('owned','Your stall','Your assistant earns ৳75 every two minutes.','Open',true))
    }else if(page==='home'){
      title='My Dhaka';caption='Homes  /  Garage';note='Saved on this device'
      for(const [id,label,cost] of homes){
        const owned=state.homes.includes(id)
        rows.push(option('home-'+id,owned?'Visit '+label:label,owned?'Go upstairs to rest, or meet your guest.':'Buy a place to rest and receive visitors.',owned?'Visit':money(cost),blocked()||!owned&&g.cash<cost))
        if(owned&&!state.furniture.includes(id))rows.push(option('furnish-'+id,'Furnish · '+label,'Decorate the rooms and install a ceiling fan.','৳360',g.cash<360))
        if(owned)rows.push(option('guest-'+id,'Invite a friend · '+label,'A friend will visit upstairs. Chat for a new connection.',state.guest===id?'Visiting':'৳90',state.guest===id||g.cash<90))
      }
      for(const [id,label,cost] of fleet){
        const owned=state.rides.includes(id)
        rows.push(option('ride-'+id,owned?'Collect '+label:label,owned?'Collect your ride at the nearest road.':'Buy permanent access and take the keys.',owned?'Drive':money(cost),blocked()||!owned&&g.cash<cost))
      }
    }else if(page==='stats'){
      title='Journal';caption='Records'
      const count=g.landmarks.sites.filter(a=>a.university).length
      note=state.stamps.length+' / '+count+' university stamps'
      const tags=Object.keys(state.friends)
      rows.push(option('memory','Local ties',tags.length+' people know you by name · '+g.contacts+' connections','',true))
      for(const [key,n] of Object.entries(state.wins))rows.push(option('stat',tours.find(a=>a.id===key)?.name||fun[key]?.[0]||key,'Completed visits and games','× '+n,true))
      for(const s of g.landmarks.sites.filter(a=>a.university).sort((a,b)=>a.name.localeCompare(b.name))){
        rows.push(option('visit-'+s.id,s.name,state.stamps.includes(s.id)?'Signed by the campus guide.':'Meet the guide for a stamp and ৳75.',state.stamps.includes(s.id)?'✓':'Visit',blocked()))
      }
    }else if(page==='person'&&person){
      const {name,role,key,site}=person
      const relation=state.friends[key]||0
      title=name;caption=role+'  /  '+site.name;note=relation?'You’ve spoken '+relation+' times.':'First meeting'
      rows.push(option('hello',relation?'Catch up':'Say hello',relation?'আবার দেখা হয়ে গেল!':'কেমন আছেন? · Meet the neighbourhood.'))
      if(site.university&&key.endsWith('/host')&&!state.stamps.includes(site.id))
        rows.push(option('stamp','Stamp my campus passport','Unlock a new entry in your journal.','+৳75'))
      rows.push(option('tip','Any local tips?','Ask about an activity nearby.'))
      rows.push(option('tea','Share a cup of tea','Raise your health and get to know '+name+'.','৳15',g.cash<15))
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
      for(const [i,[year,cost]] of choices.entries())rows.push(option('copy-'+i,book[0],book[1]+'  ·  '+year+'  ·  Bookseller '+(i+1),money(cost)))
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
    const buttons=Object.entries(tabs).map(([k,v])=>'<button type="button" data-tab="'+k+'" aria-pressed="'+(page===k)+'">'+v+'</button>').join('')
    const clock=g.clock
    board.innerHTML='<div class="sheet outing'+(page==='person'?' conversation':'')+'"><header><div><small>DHAKA 1212  /  '+escape(caption)+'</small><h2>'+escape(title)+'</h2></div>'+
      '<div class="date">'+clock.label+' · '+clock.stamp+'<b>'+money(g.cash)+'</b></div><button class="round" aria-label="Resume" data-resume>✕</button></header>'+
      '<div class="out-tabs">'+buttons+'</div><div class="out-head"><strong>'+escape(here()?.name||g.city.district(g.pos))+'</strong><span>'+escape(note)+'</span></div>'+
      '<output aria-live="polite">'+escape(notice)+'</output>'+extra+'<div class="out-list">'+rows.map(itemMarkup).join('')+'</div>'+
      '<footer><span>'+((busy()||state.cargo)?'Job in progress':state.stamps.length+' campus stamps · '+Object.keys(state.visits).length+' places visited')+'</span>'+
      ((busy()||state.cargo)?'<button data-cancel>Cancel activity</button>':'<button data-resume>Back to the street</button>')+'</footer></div>'
    board.scrollTop=0;notice=''
    for(const el of board.querySelectorAll('[data-tab]'))el.onclick=()=>open(el.dataset.tab)
    for(const el of board.querySelectorAll('[data-resume]'))el.onclick=()=>close()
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
    if(!at(id)||g.type!=='foot'||g.pos.y>1)g.fastTravel(site.target)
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
      const {id,pay,penalty,name}=active
      cancel();reward(id,Math.max(95,pay-penalty),name)
      if(id==='shift')g.playLine?.('farah',4)
      if(id==='book')g.playLine?.('iqbal',3)
      return
    }
    g.waypoint=g.target=task;g.pathTime=0
    g.alert(task.label+'  ·  '+task.name,3)
  }
  function start(id){
    const tour=tours.find(t=>t.id===id)
    if(!tour||!go(tour.start))return
    const round=state.wins[id]||0
    step=0;active={...tour,began:g.time,round,stops:itinerary(id,sites,round),penalty:0}
    if(id==='ambulance'&&!ambulance.start(active.stops)){cancel();return}
    if(active.stops[0].kind==='photo'){g.persona=1;g.playLine('nila',tour.start==='curzon'?1:0)}
    if(id==='shift'){g.calendar.skip(g.time,21);g.playLine?.('farah',0)}
    if(id==='rush'){g.calendar.skip(g.time,(g.clock.sunset-tour.limit*.5)/60);g.playLine?.('babu',0)}
    if(id==='party'){g.calendar.skip(g.time,19.5);g.playLine('babu',3)}
    if(id==='courier')g.calendar.skip(g.time,5.75)
    if(id==='book')g.playLine?.('nila',2)
    setStop()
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
    if(task.kind==='book')return open('edition')
    if(task.kind==='list'){
      const {book}=bookChoices(active.round)
      g.banner(book[0],book[2]+' edition · Maximum ৳150',4)
      g.playLine?.('iqbal',1)
    }
    if(task.kind==='photo'){
      g.playLine('nila',0);g.photo.start()
      return
    }
    if(task.kind==='roof'&&active.id==='roof')return open('kite')
    if(active.id==='shift')g.playLine?.('farah',step+1)
    if(active.id==='rush')g.playLine('merchant',task.label.includes('jilapi')?3:step%2?2:4)
    next()
  }
  function takePhoto(yaw){
    if(task?.kind!=='photo'||g.type!=='foot'||distance(g.pos,task)>4.5)return false
    if(Math.cos(yaw-task.yaw)<.78){g.alert('Turn toward the building and try again.');return false}
    if(!state.photos.includes(task.site))state.photos.push(task.site)
    g.playLine?.('nila',4);next();save()
    return true
  }
  function select(id){
    if(id.startsWith('event-')){close();events.start(id.slice(6));return}
    if(page==='transit'){
      if(events.active||active||g.delivery||state.cargo){notice='Finish your current job first.';open(page);return}
      close()
      if(id.startsWith('ferry-'))return ferry.select(id)
      transit.select(id)
      return
    }
    if(id==='talk'){person=nearby();if(person)meet();return}
    if(id==='guide'){close();markGuide(here());return}
    if(id==='snack'){g.cash-=55;g.health=Math.min(100,g.health+25);save();close();g.alert('Chondro Café · ফুচকা · +25 HP');return}
    if(id==='trade')return open('business')
    if(id==='fine'){g.cash-=g.heat*120;g.heat=g.arrest=g.pursuit=0;save();close();g.alert('Fine paid');return}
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
      if(g.collectRide(key,paint)){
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
      const cost=price(item,origin,g.clock.minute,g.rain)
      if(g.cash<cost)return
      g.cash-=cost;state.cargo={id:item[0],cost,origin}
      g.playLine?.('babu',1);notice='Loaded · Choose a market to set your route.'
    }else if(id==='sell'){
      const site=here()?.id
      if(!state.cargo||!siteMarket(site)||site===state.cargo.origin)return
      const item=produce.find(it=>it[0]===state.cargo.id)
      const sum=price(item,site,g.clock.minute,g.rain)+(state.stall||g.persona===2?15:0)
      notice='Sale · '+money(sum)+'  /  Margin '+money(sum-state.cargo.cost)
      state.cargo=null;g.cash+=sum;g.rep+=8;g.waypoint=g.target=null
    }else if(id==='stall'){g.cash-=1800;state.stall=true;notice='Stall opened';g.playLine?.('babu',3)}
    else if(id==='staff'){g.cash-=950;state.staff=true;since=0;notice='Your assistant is ready.'}
    else if(person){
      const {site,key,name}=person
      const contact=state.friends[key]||0
      state.friends[key]=contact+1
      const tips=tours.filter(t=>t.start===site.id)
      if(id==='stamp'&&site.university&&!state.stamps.includes(site.id)){
        state.stamps.push(site.id);g.cash+=75;notice=site.name+' · Stamp collected · +৳75'
        const total=g.landmarks.sites.filter(s=>s.university).length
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
      g.speakingSite=site.id
      setTimeout(()=>{if(g.speakingSite===site.id)g.speakingSite=null},2800)
      if(person.voice){
        const response={
          student:{tip:contact%2?3:1,tea:2,hello:contact?4:0},
          guide:{tip:1,tea:4,stamp:2,hello:contact?4:0},
          merchant:{tip:1,tea:3,hello:contact?4:0},
          attendant:{tip:1,tea:4,hello:contact?3:0}
        }
        g.playLine(person.voice,response[person.voice][id]??0)
      }else if(person.role==='medic')g.playLine?.('farah',2)
      else if(site.id==='nilkhet')g.playLine?.('iqbal',0)
      else if(g.persona===2)g.playLine('babu',2)
      else if(g.persona===1&&id==='tip')g.playLine('nila',3)
      else if(site.id==='alia')g.playLine('iqbal',contact?4:0)
    }
    save();open(page)
  }
  function fragile(){
    return Math.max(0,100-Math.floor(active.penalty/5))
  }
  function objective(){
    if(events.active)return events.objective
    if(ferry.active)return ferry.objective
    if(transit.objective)return transit.objective
    if(active&&task){
      const n=active.limit?' · '+Math.max(0,Math.ceil(active.limit+active.began-g.time))+'s':''
      if(active.id==='ambulance')return ambulance.status(task,step)+n
      const condition=active.id==='shift'&&step>0?' · Supplies '+fragile()+'%':''
      return (step+1)+'/'+active.stops.length+' · '+task.label+' · '+Math.round(distance(g.pos,task))+' m'+condition+n
    }
    return state?.cargo?'Carry the crate to another market · G → Trade':''
  }
  return {reset,update,render,prompt,interact,cancel,
    input(e){if(e.code==='KeyG'){close();return true}return input?.(e)},
    takePhoto,get shooting(){return task?.kind==='photo'?task:null},get busy(){return busy()||!!state?.cargo},
    get companion(){return page==='person'?person:null},
    get title(){return events.active?events.title:ferry.title||active?.name||(state?.cargo?'Wholesale':'Transport')},
    get objective(){return objective()}}
}
