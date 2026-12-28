import {createCityLife} from './city-life-guide.js'
import {worldSaves} from './world-saves.js'
import {busGuide} from './bus-guide.js'
import {createAddaGames} from './adda-games.js'
import {createPara,itinerary} from './para-world.js'
import {bank,bondName,food,jobs,trades,transact,unitRate,remember,regionKey} from './para-life.js'
import {stampOf} from './story-clock.js'
import {known,distance} from './foot-talk-life.js'
import {streetCast} from './people-voices.js'
import {homes,fleet} from './city-errands.js'
import {garageQuote,removeSoldRide} from './moholla-play.js'
import {motorToggle} from './motor-controls.js'
import {nextOpening} from './dhaka-calendar.js'
import {regularsPage} from './fare-phone.js'
import './alap.css'

const apps=[
  ['calls','আলাপ','Calls','#52daad','M5 3h4l1 5-2 2q1 4 6 6l2-2 5 1v4q0 2-3 2C10 21 3 14 3 6q0-3 2-3'],
  ['moholla','পাড়া','Neighbourhood','#f0b579','M3 10L12 3L21 10V21H3ZM9 21V14H15V21M5 8V3H8V6'],
  ['living','নগরজীবন','City life','#f7c889','M3 21V8l5-3v16M8 10l8-6v17M16 10h5v11H2m9-11h2m-2 4h2m-2 4h2'],
  ['msg','বার্তা','Messages','#79c2ff','M3 4h18v13H9l-6 4V4m5 5h8m-8 4h5'],
  ['feed','আড্ডাবুক','Addabook','#b4a0fc','M12 8a3 3 0 1 0 0-.01M8 21v-4q0-6 4-6t4 6v4zM5 9v6M19 9v6'],
  ['news','২৪ ঘণ্টা','News','#ff9e72','M3 4h15v16H3zm15 4h3v10q0 2-2 2M7 9h7m-7 4h7m-7 3h4'],
  ['money','টাকাপয়সা','Bank','#ffadcc','M4 7l13-4v4M3 7h17v13H3zM20 12h-6v4h6'],
  ['ride','চলো','Rides','#f4db73','M4 17v3M20 17v3M2 11h20v6H2zM4 11l2-6h12l2 6M6 14h1m10 0h1'],
  ['food','খাইদাই','Meals','#ffa37c','M2 12h20q-1 8-10 8T2 12M7 8l1-2-1-2m5 4 1-2-1-2m5 4 1-2-1-2'],
  ['home','বাসা লাগবে','Homes','#98d5e2','M2 11l10-8 10 8M5 9v12h5v-7h4v7h5V9'],
  ['sell','কেনাবেচা','Garage','#b7d98d','M4 8h16l1 13H3zm4 2V7a4 4 0 0 1 8 0v3'],
  ['camera','ক্যামেরা','Camera','#d1e6ef','M2 7h5l2-3h6l2 3h5v13H2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0'],
  ['work','কাজ','Shifts','#fdcd88','M3 7h18v13H3zM8 7V4h8v3M3 12h18M12 11v3'],
  ['trade','ব্যবসা','Businesses','#5dd8c5','M5 11v9h14v-9M2 10l2-6h16l2 6q-3 4-5 0-3 4-5 0-3 4-5 0-3 4-5 0'],
  ['games','খেলা','Games','#ddabfa','M6 7h12q2 0 3 6t-2 6l-4-4H9l-4 4q-4 0-2-6t3-6M8 10v4m-2-2h4m6-1h.1m2 2h.1'],
  ['city','শহর','Explore','#8cd5f3','M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15'],
  ['saves','সংরক্ষণ','Saves','#f2c386','M4 3H16L21 8V21H3V3H4M7 3V9H15V3M7 21V13H17V21'],
  ['kit','সঙ্গী','My kit','#f9a5a3','M9 5V3h6v2M4 20V11q0-6 8-6t8 6v9zM8 20v-5h8v5M9 10h6'],
  ['lane','১২ নম্বর গলি','Lane 12','#e8a0a8','M4 21V9l8-6 8 6v12M9 21v-6h6v6M12 8.5c-2.4-2.6-5 .8 0 4 5-3.2 2.4-6.6 0-4'],
  ['auto','গাড়ি','Controls','#a2dac3','M3 12a9 9 0 1 1 18 0 9 9 0 1 1-18 0M3 10l9 3 9-3m-9 3v8']
]
const escape=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const tk=n=>'৳'+n.toLocaleString('en-US')
const row=(act,title,small='',right='›',disabled=false)=>'<button '+(disabled?'disabled':'')+' data-id="'+escape(act)+'"><span>'+escape(title)+(small?'<small>'+escape(small)+'</small>':'')+'</span><b>'+escape(right)+'</b></button>'
const note=s=>'<p>'+escape(s)+'</p>'
const sub=s=>'<h4>'+escape(s)+'</h4>'
const mapIds=['tatibazar','tsc','chawk','dmc','alia','sarobar','gulshan1','bashundhara-ra','uttara-sector','townhall','geneva','motijheel-bank','airport','terminal-3','airport-mosque','airport-rail','banani-rail','cantonment-rail','tejgaon-rail','bashundhara-city','jamuna','kamalapur-rail','farmgate-bridge','heritage-court','nsu','brac','sadar']
const list=(xs,f)=>xs.map(f).join('')
const menu=list(apps,([id,bn,name,color,shape])=>'<button data-id="'+id+'" aria-label="'+name+'"><i style="background:'+color+'"><svg viewBox="0 0 24 24"><path d="'+shape+'"/></svg></i><strong>'+bn+'</strong><small>'+name+'</small></button>')
const feed=(lines)=>lines.map(note).join('')
export function createAlap(g,scene){
  const api=createPara(g,scene)
  const life=g.cityLife=createCityLife(g,{row,sub,note})
  const saves=worldSaves(g,row,note)
  const riders=regularsPage(g,{row,sub,note})
  const buses=busGuide(g,api,{row,sub,note})
  const busRow=row('buses','বাস রুট · Bus routes','Raida, Balaka, Victor Classic, Bihanga and BRTC','Ride / Drive')
  let sheet,close,page='',detail='',route,toast='',places,stores,gameRoom,playing=false,clips,recorder,timeout
  gameRoom=createAddaGames(g)
  let pairing='',codeText='',poll,connection=''
  function refreshLink(){
    if(!sheet||page!=='msg'||detail!=='lan')return
    const {link}=g.friend
    if(link.connected!==connection){
      connection=link.connected;pairing=codeText=toast=''
      draw()
    }
    const status=sheet.querySelector('[data-peer-state]')
    const peer=link.other
    if(status)status.textContent=link.connected?'Connected · '+(peer?Math.round(distance(peer,g.pos))+' m apart':'waiting for street play'):link.state
  }
  async function pair(mode){
    const {link}=g.friend
    const value=sheet.querySelector('.alap-in')?.value.trim()
    if(mode==='offer'){toast=g.friend.lift.request();draw();return}
    if(mode==='off'){g.friend.close();pairing=codeText=toast='';return draw()}
    if(mode==='locate'){
      const point=link.other
      toast=point?go({x:point.x,z:point.z,name:'Friend · last position'}):'Waiting for your friend to resume play'
      if(sheet)draw()
      return
    }
    if(mode==='copy'){
      const field=sheet.querySelector('.alap-out')
      field.focus();field.select()
      try{await navigator.clipboard.writeText(field.value)}catch{return}
      if(sheet)sheet.querySelector('[data-id="peer:copy"]').textContent='Copied'
      return
    }
    if(!value&&mode!=='host'){toast='Paste your friend’s connection code first';return draw()}
    pairing='working';draw()
    try{
      if(mode==='host'){codeText=await link.host();pairing='host'}
      if(mode==='join'){codeText=await link.join(value);pairing='join'}
      if(mode==='accept'){await link.accept(value);pairing='connecting'}
    }catch{
      g.friend.close();codeText=pairing='';toast='Connection failed. Check the code and try again.'
    }
    if(sheet&&page==='msg'&&detail==='lan')draw()
  }
  function render(parent,exit){
    buses.reset();sheet=parent;close=exit
    api.stopChat();clearInterval(poll)
    places=mapIds.map(id=>g.landmarks.byId.get(id)).filter(Boolean).concat((g.landmarks.sites||[]).filter(s=>s.civic))
    stores=[...g.shops.sites].sort((a,b)=>distance(g.pos,a.stop)-distance(g.pos,b.stop))
    page=detail=toast='';route=null;draw();poll=setInterval(refreshLink,500)
  }
  // An invitation is a time and a place, and the friend is really there.
  function teaRows(p){
    const m=g.ledger.meeting,name=known(p).name
    if(m?.key===p.key)return m.state==='met'?row('meet:route','Tea at TSC','You’re there together','↗'):
      row('meet:route','Tea at TSC · '+g.meetups.when(m),name+' will wait until '+stampOf(m.until),'↗')+row('meet:cancel','Call off tea','Let '+name+' know')
    if(m)return row('meet:route','Meet for tea at TSC','You’re already meeting '+known(g.ledger.book[m.key]).name+' at '+g.meetups.when(m),'↗')
    return (p.missed?note('Waited for you at TSC, and you didn’t come.'):'')+
      row('meet:'+p.key,p.missed?'Make it up over tea':'Meet for tea at TSC',g.meetups.suggestion()+(p.teas?' · Tea together '+(p.teas>1?p.teas+' times':'once'):''),'+',p.offence)
  }
  function content(){
    const s=g.ledger,day=g.clock.ordinal,state=g.outings.portfolio,book=Object.values(s.book).reverse(),p=s.book[detail],local=known(p)
    const c=g.clock,event=g.happenings?.notice||c.festival,zone=s.zones[regionKey(api.area())]
    const contacts=list(book,r=>row('contact:'+r.key,known(r).name+' · '+r.area,known(r).job,bondName(r)))
    const desk=api.busy?row('end',api.objective[0],api.objective[1],'End'):''
    const weather=(c.rain?'Rain':c.blackout?'Blackout':c.night?'Night':'Dry')+' · '+(event||c.season)
    if(!page)return '<div class="alap-lead"><strong>'+c.stamp+'</strong><span>'+escape(api.area())+'<small>'+escape(c.label+' · '+weather)+'</small></span></div>'+
      desk+(g.delivery?row('cancelJob','Cancel delivery',g.delivery.name,'×'):'')+
      '<div class="alap-icons">'+menu+'</div>'+
      '<div class="alap-brief">'+row('news',s.press[0]||event||'ঢাকার খবর · Dhaka today','২৪ ঘণ্টা   /   '+c.stamp)+'</div>'
    if(page==='living'&&!buses.open)return (detail?'':row('lane','Lane 12 · '+(s.lane.wedding.met?'Jui & Ratul’s wedding':'A wedding card'),g.lane.page.step(),'›'))+life.content(detail)
    if(page==='lane')return g.lane.page.content(detail,{row,sub,note})
    if(page==='msg'&&detail==='regulars')return riders.content()
    if(page==='msg'||page==='calls'){
      if(detail==='lan'){
        const link=g.friend.link
        const paste='<textarea class="alap-in" spellcheck="false" aria-label="Peer code" placeholder="Paste '+(pairing==='host'?'answer':'invitation')+' here"></textarea>'
        const out='<textarea readonly class="alap-out" aria-label="My code" spellcheck="false">'+escape(codeText)+'</textarea>'
        return sub('Two players · LAN preview')+'<p data-peer-state>'+escape(link.state)+'</p>'+
          (link.connected?note('Ride together by inviting a friend. They can press E near your parked vehicle. While sharing, the driver controls traffic. Each wallet stays private.')+
            row('peer:offer',g.friend.lift.offered?'Withdraw invitation':'Offer a lift','Park, invite your friend, then return to street play')+
            row('peer:locate','Pin friend on my map','Last position','↗'):
          note('Use the same local network. Only exchange codes with someone you trust. Codes can contain network addresses. Friends see your game position and character.')+
          (!pairing?row('peer:host','1 · Create invitation','Host creates a code and sends it privately')+sub('Or join a friend')+paste+row('peer:join','2 · Create answer'):
          pairing==='working'?note('Preparing a local connection…'):pairing==='connecting'?note('Waiting for your friend…'):
          out+row('peer:copy',pairing==='host'?'Copy invitation':'Copy answer','Send it privately to your friend')+(pairing==='host'?paste+row('peer:accept','3 · Connect with answer'):note('Wait for the host to enter your answer.'))))+
          row('peer:off','Disconnect and reset')
      }
      if(p)return note(local.bn+'  ·  '+local.job+'  /  '+bondName(p)+'  '+p.bond+'/9')+
        note(p.offence?'Give them some space. Apologise in person.':local.hello[g.settings.subtitle==='বাংলা'?0:1])+
        (p.trade?note(local.work[1]):row('voice:'+p.key,'Voice message',local.work[1],'▶',p.offence))+
        row('pin:'+p.key,'Last seen in '+p.area,'Mark their street','↗',!p.anchor)+
        row('gift:'+p.key,'Send tea money','Once per day · +1 trust',p.sent===day?'Sent':tk(25),p.offence||p.sent===day)+
        row('favor:'+p.key,'Ask for an introduction','Friend needed · +1 মামা connection',p.favour===day?'Done':'Call',p.offence||p.bond<3||p.favour===day)+
        teaRows(p)
      if(page==='msg')return riders.card()+(s.sleeve.visits.market||s.sleeve.visits.aunt?row('living','Rupa · The Embroidered Sleeve',g.sleeve.step):'')+row('lan','Play with a friend','Two players · Same local network',g.friend.link.connected?'Live':'Beta')+sub('পাড়ার আড্ডা · Street chat')+feed(s.inbox.slice(0,6))+(s.meeting?row('meet:route','Tea with '+known(s.book[s.meeting.key]).name,'TSC · '+g.meetups.when(s.meeting)+(s.meeting.state==='met'?' · Together now':''),'↗'):row('dest:tsc','Someone bring biscuits!','There’s a tea bench at TSC · set route'))+sub('People')+(contacts||note('Press E near a pedestrian and introduce yourself.'))
      const types=new Set()
      return row('call','মামা সিস্টেম','Ask a connection to lower your heat',g.contacts+' left')+sub('People')+(contacts||note('Say hello to a neighbour with E to add them.'))+
        sub('Local directory')+list(stores.filter(b=>!types.has(b.kind)&&types.add(b.kind)),b=>row('shop:'+b.id,b.name,b.street,nextOpening(b,c)==null?'Directions':'Closed'))
    }
    if(page==='feed')return (g.poth?.photoCard?.()||'')+note(g.rep+' followers · '+api.area()+' · '+(zone?.bad>zone?.good?'Under suspicion':zone?.good?'Friendly':'New face'))+
      row('post','Check in at '+(g.landmarks.current?.name||api.area()),'Share with your in-game followers','Post')+feed([...new Set([...s.press,...g.posts])])
    if(page==='news')return (g.poth?.photoCard?.()||'')+note(c.label+' · '+c.stamp+' · '+weather)+(g.happenings?.target?row('happening','Today’s gathering',event,'Route'):'')+
      note(c.hartal?'Hartal · Expect shop closures.':c.rain?'Wet braking distances · watch for waterlogging.':c.blackout?'Load shedding · lookout for dark crossings.':'Road desk · '+g.traffic.drivers.filter(d=>d.active).length+' moving vehicles in the surrounding streets.')+
      (g.districtPulse?sub('Neighbourhood watch')+note(g.districtPulse.crew+' · '+g.districtPulse.area+' · '+g.districtPulse.demand+' streets · Fares ×'+g.districtPulse.fare.toFixed(2)):'')+
      sub('City desk')+feed(s.press.length?s.press:g.posts)
    if(page==='money')return note('Bank '+tk(s.bank)+'  ·  Cash '+tk(g.cash))+list([50,200,500,1000],n=>row('payin:'+n,'Deposit '+tk(n),'','+',g.cash<n)+row('payout:'+n,'Withdraw '+tk(n),'','−',s.bank<n))+
      row('msg','Send a neighbour tea money','Choose a contact · ৳25')+sub('Recent transactions')+feed(s.log)
    if(page==='trade'){
      const t=trades.find(a=>a[0]===detail)
      if(!t)return note('Sales settle on the hour while open. Keep stock in and collect your takings here.')+list(trades,([id,bn,name,price])=>row('unit:'+id,bn,name,s.units[id]?tk(s.units[id].till):tk(price)))
      const [id,,name,cost,,,start,end,kind]=t,b=s.units[id],{buy,sell,wage}=unitRate(t,c),vendor=stores.find(a=>a.kind===kind)
      return sub(name+' · '+start+':00 – '+end+':00')+note('Buy '+tk(buy)+' · Sell '+tk(sell)+' per item')+(b?
        note(b.stock+'/'+16*b.level+' in stock · '+b.sold+' sold · '+b.staff+' staff · '+b.level+' locations')+
        row('withdraw:'+id,'Collect takings','After rent and wages',tk(b.till),!b.till)+
        row('stock:'+id,'Restock up to 8 units','At market prices',tk(Math.min(8,16*b.level-b.stock)*buy),b.stock>=16*b.level)+
        row('hire:'+id,'Hire a worker','Extra sales · '+tk(wage)+'/hour',tk(buy*5),b.staff===3)+
        row('expand:'+id,'Open another branch','More customers and storage',tk(cost*b.level),b.level===3)
        :row('open:'+id,'Start business','Includes 8 units of stock',tk(cost)))+(vendor?row('shop:'+vendor.id,'Visit local supplier',vendor.name,'↗'):'')
    }
    if(buses.open)return buses.render()
    if(page==='ride'&&route)return note(route.name+' · '+Math.round(route.length)+' m · E to get off')+list(Object.entries(route.cost),([k,n])=>row('hireRide:'+k,fleet.find(v=>v[0]===k)[1],'Passenger ride',tk(n)))
    if(page==='city'||page==='ride'){
      const travel=page==='ride'
      return desk+(travel?busRow:'')+(travel&&g.waypoint&&!api.busy?row('to:map','Map pin',g.waypoint.name||'Selected destination','↗'):'')+sub(travel?'Choose your stop':'Set a walking or driving route')+
        list(places,v=>row((travel?'to:':'dest:')+v.id,v.name,v.bn,Math.ceil(distance(v.target,g.pos))+' m'))
    }
    if(page==='food')return desk+note('Meet your courier on the street in 8 seconds. Cancelling forfeits payment.')+list(food,([id,bn,en,n,hp,sec])=>row('meal:'+id,bn+' · '+en,'+'+hp+' HP · Sprint '+sec+' s',tk(n),api.busy))
    if(page==='work')return desk+riders.card()+busRow+(g.districtPulse?note(g.districtPulse.crew+' · '+g.districtPulse.demand+' · Current fares ×'+g.districtPulse.fare.toFixed(2)):'')+note(s.fares?s.fares+' shifts · '+(s.ratings/s.fares).toFixed(1)+'★ average':'Bring your vehicle. Stop at each pin and press E. Ratings reward careful, prompt driving.')+
      list(jobs,([id,label,type,n])=>row('job:'+id,label,type,tk(n)+'+',api.busy))+
      row('activities','More work','Ambulance, reporting, trading and more')
    if(page==='home')return (state.homes.includes('chawk')?'':row('rent','Old Dhaka room','Rent until midnight',state.rentDay===day?'Visit':tk(90)))+
      list(homes,([id,name,n])=>row('house:'+id,name,state.homes.includes(id)?'Keys collected':'Buy outright',state.homes.includes(id)?'Visit':tk(n))+
        (state.homes.includes(id)?row('lease:'+id,'Collect tenant rent','One room · once a day',tk(Math.ceil(n*.03)),s.lease[id]===day):''))
    if(page==='sell')return list(fleet,v=>{
      const [id,label,n]=v,owned=state.rides.includes(id)
      if(s.impound[id])return row('release:'+id,label+' · Impounded','Pay to release from the yard',tk(s.impound[id].fine))
      return row('car:'+id,label,owned?Math.round(100-(state.garage[id]?.damage||0)*100)+'% condition':'Buy and collect',owned?'Drive':tk(n))+
        (owned?row('sellCar:'+id,'Sell '+label,'Park it before selling',tk(garageQuote(v,state))):'')
    })
    if(page==='camera')return row('photo','Street photography','Drag to frame · F to change filter')+row('selfie','Selfie','For a pair, ask a neighbour on foot','›',g.type!=='foot'||g.seat||g.outings?.shooting)+row('clip',recorder?'Save video now':'Record 15 seconds','Gameplay only · silent WebM',recorder?'Stop':'Rec')
    if(page==='saves')return saves.view(detail)
    if(page==='kit')return note('Best wheelie · '+s.wheelie+' m  /  Health · '+Math.ceil(g.health)+'%')+
      (s.injury?row('treat','Treat lingering injury','Health cap −'+s.injury*5+' · Improves overnight',tk(s.injury*55)):'')+
      sub('Carry on foot')+list(['backpack','luggage','bag','none'],v=>row('pack:'+v,v,'',(api.pack||'none')===v?'✓':'Equip'))
    if(page==='auto')return note(g.type==='foot'?'Board a vehicle with F.':'Driving · '+g.type+' · '+Math.round(100-(g.body.damage||0)*100)+'% condition')+
      row('cab','Switch to '+(g.type==='foot'?'first person':'cockpit'),'Drag to look around · C to change camera')+
      list(['doors','boot','bonnet','windows','lights'],(part,i)=>row('motor:'+part,part,'','OUIYN'[i],g.type==='foot'||api.riding))+
      note('W + X · motorcycle wheelie. Park a sedan before opening doors, boot or bonnet.')
    return ''
  }
  function draw(keep=false){
    const oldY=keep?sheet.querySelector('.alap-scroll')?.scrollTop:0
    const app=apps.find(v=>v[0]===page)
    sheet.innerHTML='<section class="alap" aria-label="Alap phone"><header><button data-id="back" aria-label="Back">'+(page?'‹':'×')+'</button><div><b>'+(app?app[1]:'আলাপ')+'</b> '+(app?app[2]:'Alap')+'</div><strong>'+tk(g.cash)+'</strong></header><div class="alap-scroll">'+content()+'</div>'+
      (toast?'<output role="status">'+escape(toast)+'</output>':'')+'<footer><button data-id="today">Home</button><button data-id="exit">P · Close</button></footer></section>'
    sheet.querySelector('.alap-scroll').scrollTop=oldY||0
    sheet.firstChild.onclick=e=>{
      const btn=e.target.closest('[data-id]')
      if(btn&&!btn.disabled)act(btn.dataset.id)
    }
  }
  function dismiss(){
    saves.reset();clearInterval(poll);g.peopleVoices.stop();gameRoom?.dismiss();g.moholla?.dismiss();g.cityGames?.dismiss();playing=false;sheet=null
  }
  function back(){
    if(!page)return false
    if(page==='saves')saves.reset()
    if(page==='play'){
      if(!g.cityGames.back()){g.cityGames.dismiss();page='living';draw()}
      return true
    }
    if(page==='moholla'){
      if(!g.moholla.back()){g.moholla.dismiss();page='';draw()}
      return true
    }
    if(buses.open){buses.back();toast='';draw();return true}
    if(playing&&gameRoom?.back())return true
    if(playing){gameRoom.dismiss();playing=false}
    toast=''
    if(detail||route){detail='';route=null}
    else page=''
    draw();return true
  }
  function video(){
    if(recorder){recorder.stop();return}
    if(!window.MediaRecorder||!g.canvas.captureStream){g.alert('Video capture unavailable');return}
    let stream
    try{
      stream=g.canvas.captureStream(30)
      recorder=new MediaRecorder(stream,{mimeType:'video/webm',videoBitsPerSecond:6e6})
      clips=[]
      recorder.ondataavailable=e=>{if(e.data.size)clips.push(e.data)}
      recorder.onstop=()=>{
        stream.getTracks().forEach(t=>t.stop())
        clearTimeout(timeout);recorder=null
        const link=document.createElement('a')
        link.download='Dhaka-1212-'+Date.now()+'.webm'
        link.href=URL.createObjectURL(new Blob(clips,{type:'video/webm'}));link.click()
        setTimeout(()=>URL.revokeObjectURL(link.href),60000)
        clips=null;g.alert('Video saved · WebM')
      }
      recorder.start();g.alert('● Recording · 15 s')
      timeout=setTimeout(()=>{if(recorder?.state==='recording')recorder.stop()},15000)
    }catch{stream?.getTracks().forEach(t=>t.stop());recorder=null;g.alert('Could not start video recording')}
  }
  const routeBusy=()=>api.busy||g.outings.busy||g.delivery||g.landmarks.remote
  function go(target){
    if(!target||routeBusy())return 'Finish your route in Dhaka first'
    api.pin({...target});close();g.alert('Route · '+target.name);return ''
  }
  function act(code){
    const [key,id]=code.split(':'),s=g.ledger,p=s.book[id],day=g.clock.ordinal,state=g.outings.portfolio
    toast=''
    if(key==='back'){if(!back())close();return}
    if(key==='exit')return close()
    if(key==='today'){saves.reset();buses.reset();page=detail='';route=null;return draw()}
    if(key==='buses'||buses.open){
      toast=buses.act(key,id,go,close)||''
      if(sheet)draw()
      return
    }
    if(key==='slot'){detail=id;return draw()}
    if(['saves','write','restore'].includes(key)){
      page='saves';detail=''
      saves.act(key,id,(info,choice)=>{
        if(!sheet||page!=='saves')return
        if(choice){g.restored=true;close();g.reset(false,choice);g.alert('World restored');return}
        toast=info;draw()
      })
      return draw()
    }
    if(key==='lan'){detail='lan';connection=g.friend.link.connected;return draw()}
    if(key==='peer')return pair(id)
    if(key==='play'){
      page='play'
      g.cityGames.render(sheet,()=>{page='living';draw()},close,id)
      return
    }
    if(key==='season'){detail='eid';return draw()}
    if(key==='giftbox'){toast=life.boxes(id);return draw(true)}
    if(key==='business'){page='trade';detail=id;return draw()}
    if(key==='sleeve'&&id==='note'){
      const s=g.ledger.sleeve
      g.mixer.update(g.settings,g,true)
      if(s.photo)g.peopleVoices.speak('aunt',1)
      else g.peopleVoices.speak('stitch',s.pattern==='red'?2:1)
      toast=s.photo?'Old photograph · Blue flowers':g.sleeve.step
      return draw(true)
    }
    if(key==='sleeve'||key==='tour'||key==='rooftop'){
      if(api.busy||g.delivery||g.outings.busy||g.heat||g.knockedOut||g.landmarks.remote||g.friend.riding||g.takeover.busy){
        toast='Finish your current trip and return to Dhaka first.'
        return draw(true)
      }
      close()
      if(key==='tour')return g.outings.start(id)
      const site=g.landmarks.byId.get(key==='rooftop'?'chawk':id==='airport'?'terminal-3':'newmarket')
      if(!g.fastTravel({...site.target,spot:key==='rooftop'?[10.52,19.5]:id==='airport'?[0,45.3]:undefined}))return
      if(id==='market')g.bazaar.enter()
      else if(key==='rooftop')g.alert('Take the stairs and walk straight to the far roof edge.',5)
      return
    }
    if(key==='district'){
      page='moholla'
      g.moholla.render(sheet,()=>{g.moholla.dismiss();page='living';detail='';draw()},close,id)
      return
    }
    if(key==='moholla'){
      page=key
      g.moholla.render(sheet,()=>{g.moholla.dismiss();page='';draw()},close);return
    }
    if(key==='games'){
      page=key;playing=true
      gameRoom.render(sheet,()=>{gameRoom.dismiss();playing=false;page='';draw()});return
    }
    if(key==='regulars'){
      const [,what,who]=code.split(':')
      if(what==='pin'){
        toast=g.regulars.pin(who)
        if(!toast){close();return g.alert(g.settings.subtitle==='বাংলা'?g.waypoint.bn:g.waypoint.name,5)}
      }else if(what==='rest'){close();return g.regulars.rest(who)}
      page='msg';detail='regulars'
      return draw(!!what)
    }
    if(key==='lane'){
      const [,what,value]=code.split(':')
      if(what==='find'){
        if(routeBusy())toast='Finish your route in Dhaka first'
        else{const f=g.lane.pinTo(value);close();g.alert(g.waypoint.name,5);return f}
      }else if(what==='rest'){
        close();g.lane.rest(+value);return
      }else if(what==='road'){
        if(g.lane.context('hannan').roadOpen){close();g.lane.openRoad();return}
        toast=g.lane.find('hannan').line[1]
      }else if(what==='blank'){
        g.lane.context('jui').act('spot');toast=g.lane.page.toast()
      }else{page='lane';detail=what||''}
      return draw()
    }
    if(apps.some(a=>a[0]===key)){page=key;detail='';return draw()}
    if(['contact','unit'].includes(key)){detail=id;return draw()}
    if(key==='end'){close();return api.stopRide()}
    if(key==='cancelJob'){g.shops.cancel();close();return g.alert('Delivery cancelled')}
    if(key==='call'){close();return g.call()}
    if(key==='voice'&&p&&!p.offence){
      g.mixer.update(g.settings,g,true);g.peopleVoices.speak(streetCast[p.id],1)
      toast=known(p).work[g.settings.subtitle==='বাংলা'?0:1]
    }
    if(key==='pin'&&p?.anchor)toast=go({...p.anchor,name:known(p).name+' · '+p.area})
    if(key==='shop')toast=go(stores.find(b=>b.id===id)?.stop)
    if(key==='meet'){
      if(id==='cancel')toast=g.meetups.cancel()
      else if(routeBusy())toast='Finish your route in Dhaka first'
      else if(id==='route'){g.meetups.route();close();g.alert(g.waypoint?.name||'',4);return}
      else toast=g.meetups.accept(code.slice(5))||'They can’t make it'
    }
    if(key==='dest')toast=go(g.landmarks.byId.get(id)?.target)
    if(key==='happening')toast=go(g.happenings?.target)
    if(key==='gift'&&p&&!p.offence&&p.sent!==day){
      if(g.cash<25)toast='Not enough cash'
      else{
        g.cash-=25;p.bond=Math.min(9,p.bond+1);p.sent=day
        toast='Sent ৳25 to '+known(p).name
        remember(s.log,toast);remember(s.inbox,known(p).name+' · চা আমার, বিল তোমার? Thanks for tea!')
      }
    }
    if(key==='favor'&&p&&!p.offence&&p.bond>=3&&p.favour!==day){
      p.favour=day;g.contacts++;toast='New connection · B to call'
    }
    if(key==='post'){
      const here=g.landmarks.current?.name||api.area()
      if(s.events.post?.day===day)toast='Already checked in today'
      else{s.events.post={day,score:1};g.post('Checked in · '+here+' · '+g.clock.stamp);g.rep+=4;toast='+4 followers'}
    }
    if(['payin','payout'].includes(key))toast=bank(g,key,+id)?'Balance updated':'Insufficient funds'
    if(['open','stock','hire','expand','withdraw'].includes(key))toast=transact(g,key,id)
    if(key==='to'){
      const point=id==='map'?g.waypoint:g.landmarks.byId.get(id)?.target
      if(point&&!g.landmarks.remote)route=itinerary(g,point)
      if(!route)toast='Too close or no road route'
    }
    if(['hireRide','meal','job'].includes(key)){
      toast=key==='hireRide'?api.hire(route,id):key==='meal'?api.order(id):api.shift(id)
      if(!toast){close();return}
    }
    if(key==='release'&&s.impound[id]){
      const charge=s.impound[id].fine
      if(g.cash<charge)toast='Not enough cash'
      else{
        g.cash-=charge;delete s.impound[id]
        toast='Vehicle released · '+id;remember(s.log,'−'+tk(charge)+' · '+toast)
      }
    }
    if(s.impound[id]&&['car','sellCar'].includes(key))return
    if(key==='rent'||key==='house'||key==='lease'||key==='car'||key==='sellCar'){
      if(g.landmarks.remote||g.heat||api.busy||g.delivery||g.outings.busy||g.seat||g.transit.active||g.pos.y>.6||g.knockedOut)toast='Finish your activity and return to a street'
      else if(key==='rent'||key==='house'){
        const k=key==='rent'?'chawk':id
        const n=key==='rent'?90:homes.find(v=>v[0]===k)[2],owned=state.homes.includes(k)||key==='rent'&&state.rentDay===day
        if(!owned&&g.cash<n)toast='Not enough cash'
        else{
          if(!owned){
            g.cash-=n
            if(key==='rent')state.rentDay=day
            else state.homes.push(k)
            remember(s.log,'−'+tk(n)+' · '+k+' property');g.outings.save()
          }
          close();return g.fastTravel(g.landmarks.byId.get('flat-'+k).target)
        }
      }else if(key==='lease'){
        if(state.homes.includes(id)&&s.lease[id]!==day){
          const n=Math.ceil(homes.find(v=>v[0]===id)[2]*.03)
          g.cash+=n;s.lease[id]=day;toast='Rent collected · +'+tk(n);remember(s.log,toast)
        }
      }else{
        const v=fleet.find(a=>a[0]===id),owned=state.rides.includes(id)
        if(key==='sellCar'&&owned){
          if(g.body.owned&&g.type===id)toast='Park and get out first'
          else{
            const n=garageQuote(v,state)
            removeSoldRide(g,id)
            g.cash+=n
            toast='Sold · +'+tk(n);remember(s.log,toast);g.outings.save()
          }
        }else if(!owned&&g.cash<v[2])toast='Not enough cash'
        else if(g.collectRide(id,v[3],g.pos,state.garage[id]||{})){
          if(!owned){state.rides.push(id);g.cash-=v[2];remember(s.log,'−'+tk(v[2])+' · '+v[1])}
          g.outings.recordRide(g.body);g.outings.save();close();return
        }
      }
    }
    if(key==='pack'){api.pack=id;toast=id==='none'?'Hands free':'Equipped · '+id}
    if(key==='treat'&&s.injury){
      if(g.cash<s.injury*55)toast='Not enough cash'
      else{g.cash-=s.injury*55;s.injury=0;g.health=100;toast='Treatment complete'}
    }
    if(key==='activities'){close();return g.input('KeyG',true)}
    if(key==='photo'||key==='selfie'){close();return g.photo.start(key==='selfie')}
    if(key==='clip'){close();return video()}
    if(key==='motor')toast=motorToggle(g.body,id,g.speed)
    if(key==='cab'){g.settings.camera=g.type==='foot'?'First person':'Cockpit';g.applySettings();close();return}
    if(!sheet)return
    g.saveWallet();draw(!route)
  }
  Object.assign(api,{render,back,dismiss,nameOf:known,openLane(what){page='lane';detail=what||'';draw()},atStop(p){page='ride';buses.atStop(p);draw()},rides(){page='ride';detail='';route=null;buses.reset();draw()}})
  return api
}
