import {roller} from './poth-market.js'
import {shoppingBag,carryingBag} from './poth-state.js'
import {newLedger} from './para-life.js'
import {nextOpening} from './dhaka-calendar.js'
import {Vector3} from 'three'
import {createWalker} from './streetlife.js'
import {shopSites,purchase,finishes,swatches,deliveryOffer,unavailable,loadWallet,saveWallet} from './shop-stock.js'
import {storefront} from './shopfront.js'
import {createShopInterior} from './shop-interior.js'
import {lines} from './shop-lines.js'
import {shopVoices} from './shop-voices.js'
import {atDisplay} from './shop-display.js'
import './shops.css'
import './shop-mobile.css'
import './shop-display.css'

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const clamp=(a,min,max)=>Math.max(min,Math.min(max,a))
const money=n=>'৳'+n.toLocaleString('en-US')
const wallet='dhaka-free-wallet-v1'

export function createShops(g,scene,actors,renderer,cam){
  const hud=document.getElementById('hud')
  const business=document.createElement('aside')
  business.id='business'
  business.innerHTML=`<button class="store-marker" hidden></button>
    <div class="equipment" hidden></div>
    <div class="visit" hidden>
      <div class="nameplate"></div>
      <button class="door"><kbd>Esc</kbd> Leave shop</button>
      <button class="clerk"></button>
      <div class="browse-sides" hidden></div>
      <div class="shop-pad"><button data-walk="KeyW">▲</button><button data-walk="KeyA">◀</button><button data-walk="KeyS">▼</button><button data-walk="KeyD">▶</button></div>
      <div class="counter" hidden></div>
      <div class="live-caption" hidden><b></b><span></span></div>
    </div>`
  hud.appendChild(business)
  const find=key=>business.querySelector('.'+key)
  const marker=find('store-marker'),tag=find('nameplate'),visit=find('visit'),counter=find('counter'),talk=find('clerk'),gear=find('equipment')
  const voices=shopVoices(g,find('live-caption'))
  const sites=shopSites(g.city)
  // One reusable facade per chain. Every district has its own real parcel.
  const fronts=new Map(),visible=new Map()
  const point=new Vector3()
  let repeat=false,buyer,walking=false,chat=false,barter=false
  let current=null,shop=null,room,nearest,ride,lastSave='',lastTick,notice,job,selected=0
  const sides=find('browse-sides')
  let body,yaw,localTime,talking=false,display=null
  const text=(el,value)=>{if(el.innerHTML!==value)el.innerHTML=value}
  function transition(){
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      renderer.domElement.animate([{opacity:.15},{opacity:1}],{duration:260,easing:'ease-out'})
  }
  function save(){
    if(!g.perks)return
    if(g.ledger&&g.clock){
      g.ledger.lastDay=g.clock.ordinal
      g.ledger.lastMinute=Math.floor(g.clock.minute)
    }
    const data=saveWallet(g)
    if(data!==lastSave){
      try{localStorage.setItem(wallet,data)}catch{}
      lastSave=data
    }
  }
  window.addEventListener('pagehide',save)
  function reset(){
    let data
    try{data=localStorage.getItem(wallet)}catch{}
    if(buyer)buyer.visible=false
    let ledger
    try{ledger=JSON.parse(data)?.ledger}catch{}
    g.ledger=newLedger(ledger);g.mealQueued=null
    Object.assign(g,{visited:[],outfits:[null,null,null]},loadWallet(data,500),{lastRide:null,delivery:null,energyUntil:0})
    actors.forEach((a,i)=>a.userData.setOutfit(g.outfits[i]))
    marker.hidden=gear.hidden=visit.hidden=true
    nearest=null;lastTick=-1;lastSave='';lastPass=-10
  }
  function closed(site){
    const hour=nextOpening(site,g.clock)
    return hour==null?'':'Closed · Wait until '+String(hour).padStart(2,'0')+':00'
  }
  function prompt(){
    if(g.knockedOut||current||g.takeover.busy)return null
    if(g.delivery&&distance(g.pos,g.delivery.dest)<9)
      return ['E',Math.abs(g.speed)>2?'Stop to deliver':'Hand over parcel  ·  '+money(g.delivery.pay)]
    if(nearest&&distance(g.pos,nearest.door)<3.25&&g.type==='foot')return ['E',closed(nearest)||'Enter '+nearest.name]
    return null
  }
  function cancel(){
    if(!g.delivery)return
    if(g.waypoint===g.delivery.dest)g.waypoint=null
    if(buyer)buyer.visible=false
    g.delivery=null;g.target=null;g.pathTime=0
  }
  function interact(){
    if(!prompt())return
    if(g.delivery&&distance(g.pos,g.delivery.dest)<9){
      if(Math.abs(g.speed)>2)return g.alert('Slow down before handing it over')
      const d=g.delivery
      g.cash+=d.pay;g.drops++;g.rep+=25
      g.perks=g.perks.filter(p=>p!=='gift')
      g.banner('Parcel delivered',money(d.pay)+' earned  ·  +25 followers')
      g.post('City Courier • Another order from '+d.shop+' arrived on time.')
      cancel();save();return
    }
    if(g.heat)return g.alert('Lose the police before going inside')
    if(g.alap?.busy)return g.alert('Finish your Alap route first · P')
    if(g.delivery)return g.alert('Deliver your parcel first  ·  P to cancel')
    if(g.fighting)return g.alert('Step away from the fight first')
    const opening=nextOpening(nearest,g.clock)
    if(opening!=null){
      if(g.outings?.busy)return g.alert('Closed · Finish your activity before waiting')
      g.calendar.skip(g.time,opening)
      g.alert(nearest.name+' · Open now')
      transition()
      return
    }
    enter(nearest)
  }
  function enter(site){
    g.mixer.effect('shop')
    voices.warm(site.kind)
    repeat=g.visited.includes(site.id)
    if(!repeat){g.visited.push(site.id);save()}
    if(shop!==site){
      shop=site
      room?.dispose()
      room=createShopInterior(shop.kind,shop)
    }
    walking=chat=barter=false
    display=null
    sides.innerHTML=room.displays.map(({id,side},i)=>{
      const name=shop.stock.find(item=>item[0]===id)[1]
      return `<button data-display="${i}"><kbd>${side<0?'Q':'R'}</kbd> ${name}</button>`
    }).join('')
    current=shop
    ride=g.lastRide&&g.traffic.parked.includes(g.lastRide)&&distance(g.lastRide.pos,shop.door)<24?g.lastRide:null
    g.clearKeys();g.speed=0
    body=actors[g.persona]
    room.scene.add(body);body.visible=true
    body.position.set(0,0,2.35);body.rotation.y=0
    const customer=g.ledger.merchants[site.id]
    barter=!!(customer?.orders>=3&&customer.bad<g.clock.ordinal-1)
    yaw=localTime=0;selected=0;talking=false
    notice=greeting();job=deliveryOffer(g,shop)
    business.style.setProperty('--store',shop.color)
    tag.innerHTML='<small>'+shop.area+'  /  '+shop.bn+'</small><strong>'+shop.name+'</strong>'
    visit.hidden=false;marker.hidden=counter.hidden=gear.hidden=true
    hud.classList.add('indoors')
    g.alertTime=0;g.bannerTime=0
    if(g.waypoint?.shop===shop.id)g.waypoint=null
    frame(0)
    transition()
  }
  function leave(silent=false){
    if(!current)return
    g.clearKeys()
    voices.stop()
    scene.add(body);body.position.copy(g.pos);body.rotation.y=g.yaw;body.visible=true
    if(g.mealQueued&&!silent){g.eatAt=g.time;g.meal=g.mealQueued}
    g.mealQueued=null
    current=null;talking=false;visit.hidden=counter.hidden=true
    hud.classList.remove('indoors','browsing')
    if(!silent){
      transition()
      g.camYaw=g.yaw=shop.yaw+Math.PI;g.immunity=1.25
      g.alert(g.delivery?'Follow the amber route  ·  E to deliver':'Back on '+shop.street,1.7)
    }
    save()
  }
  function line(index){return lines[shop.kind][index][g.settings.subtitle==='বাংলা'?2:3]}
  function greeting(){
    if(!repeat)return line(0)
    const bn=g.settings.subtitle==='বাংলা'
    const h=g.ledger?.merchants[shop.id]
    if(h?.bad&&h.bad>=g.clock.ordinal-1)return bn?'সেদিন দোকানের সামনে কী কাণ্ডটাই না করলেন! আজকে দরদাম নাই।':'After that trouble outside my door? No discounts today.'
    if(h?.orders>=3)return bn?'নিয়মিত খদ্দের, আপনার জন্য দাম কম।':'A regular! I saved your usual discount.'
    if(g.rep>=600)return bn?'আপনাকে তো খবরে দেখেছি!':'I’ve seen you in the news!'
    const regular=bn?'আবার এলেন! ':'Welcome back! '
    return regular+(shop.kind==='garage'&&ride&&!bn?'How is the '+ride.type+' running?':line(0))
  }
  function menuStock(){
    if(!barter)return shop
    return {...shop,stock:shop.stock.map(([id,name,price,desc])=>[id,name,Math.round(price*.9),desc])}
  }
  function purchaseMenu(){
    if(!talking)return
    const oldScroll=counter.scrollTop
    const bn=g.settings.subtitle==='বাংলা'
    counter.classList.toggle('receipt',notice.includes('Paid ')||notice.includes('Short by')||notice.includes('Already wearing'))
    const items=menuStock().stock
    const itemButtons=items.map(([id,name,price,description])=>{
      const lock=unavailable(g,shop.kind,id,ride)
      return `<button class="stock" data-buy="${id}" ${lock?'disabled':''}><span><strong>${name}</strong><small>${description}</small></span><b>${lock||money(price)}</b></button>`
    }).join('')
    const palette=shop.kind==='tailor'?swatches:finishes
    const paint=shop.kind==='tailor'||shop.kind==='garage'&&ride?.obj.userData.setPaint?`<div class="colors">${palette.map(([name,color],i)=>`<button style="--paint:#${color.toString(16).padStart(6,'0')}" data-paint="${i}" aria-label="${name}" aria-pressed="${selected===i}"></button>`).join('')}${palette[selected][0]}</div>`:''
    counter.classList.toggle('inspecting',!!display)
    if(display){
      const [id,name,cost,benefit]=items.find(item=>item[0]===display.id)
      const lock=unavailable(g,shop.kind,id,ride)
      counter.innerHTML=`<div class="check-head"><div><small>${shop.name} · ${display.bn}</small><strong>${name}</strong></div><b>${money(g.cash)}</b></div>
        <div class="shelf-note">${display.note}</div>
        <div class="balance">${benefit}</div>
        ${id==='paint'||id==='dye'?paint:''}
        ${shop.kind==='tailor'?'<button class="stock" data-try><strong>Fitting room · পোশাক</strong><b>Try on</b></button>':''}
        <button class="stock shelf-pay" data-buy="${id}" ${lock?'disabled':''}><strong>${barter?'Buy · 10% off':'Buy'}</strong><b>${lock||money(cost)}</b></button>
        <div class="shelf-receipt" aria-live="polite">${notice}</div>
        <div class="shop-actions"><button data-clerk>Meet ${shop.keeper}</button><button data-back>Done</button></div>`
      counter.scrollTop=oldScroll
      return
    }
    counter.innerHTML=`<div class="check-head"><div><small>${shop.bn}</small><strong>${shop.name}</strong></div><b>${money(g.cash)}</b></div>
      <div class="clerk-line" data-store="${shop.area}" aria-live="polite"><b>${shop.keeper}</b> <span>${notice}</span></div>
      <div class="balance">${shop.kind==='garage'?(ride?ride.type+'  •  Condition '+Math.round(100-100*(ride.damage||0))+'%':'Park your ride by the door'):'Health '+Math.ceil(g.health)+' / 100  •  Connections '+g.contacts}</div>
      ${chat?`<div class="conversation">
        <button data-question="local">${bn?'এলাকার খবর কী?':'What’s happening nearby?'}</button>
        <button data-question="discount">${bn?'দামটা একটু কমাবেন?':'Can you do a better price?'}</button>
        <button data-question="work">${bn?'কিছু পাঠাবেন?':'Anything to deliver?'}</button>
        ${shop.kind==='hotel'?'':'<button data-question="special">'+(bn?'ভালো কী আছে?':'What do you recommend?')+'</button>'}
        <button data-question="hello">${bn?'কেমন আছেন?':'Say hello'}</button>
      </div>`:(shop.kind==='tailor'?'<button class="stock" data-try><span><strong>Fitting room · পোশাক</strong><small>Try on cuts and colours in the mirror</small></span><b>Preview</b></button>':'')+itemButtons+paint}
      <div class="shop-actions"><button data-tip>${chat?'Shop':'Talk'}</button>${job?`<button data-job>Deliver ${job.metres} m · +${money(job.pay)}</button>`:''}<button data-back>Done</button></div>`
    counter.scrollTop=oldScroll
  }
  function browse(open,shelf=null){
    g.clearKeys();walking=false;chat=false;talking=open;counter.hidden=!open
    hud.classList.toggle('browsing',open)
    display=shelf;body.visible=!display
    if(display){
      voices.stop()
      body.rotation.y=-display.side*Math.PI/2
      notice='';purchaseMenu();counter.scrollTop=0
      return
    }
    if(open){
      notice=greeting();purchaseMenu();counter.scrollTop=0
      body.rotation.y=0
      voices.exchange(shop,0,0)
    }else voices.stop()
  }
  counter.onclick=e=>{
    const button=e.target.closest('button')
    if(!button||button.disabled||!talking)return
    const data=button.dataset
    if('back' in data)return browse(false)
    if('clerk' in data){browse(false);advanceToCounter();return}
    if('try' in data&&shop.kind==='tailor'){
      voices.stop()
      return g.fitting.open('cloth',changed=>{
        if(changed)notice='দারুণ মানিয়েছে! · A perfect fit.'
        purchaseMenu()
      })
    }
    if('job' in data&&job){
      if(g.outings?.busy||g.alap?.busy){notice='Finish your current activity first.';purchaseMenu();return}
      g.delivery={...job,until:g.time+job.limit}
      if(!buyer){
        buyer=createWalker(11);buyer.userData.protected=true;scene.add(buyer)
      }
      const end=g.city.nearest(job.dest.x,job.dest.z),e=end.edge
      const side=(e.width*.5+1.32)/e.length
      buyer.position.set(end.x+e.dz*side,.13,end.z-e.dx*side)
      g.waypoint=g.delivery.dest;g.pathTime=0
      g.post('City Courier • Take the parcel to '+job.name+' for '+money(job.pay)+'.')
      leave();return
    }
    if('tip' in data){chat=!chat;notice=chat?(g.settings.subtitle==='বাংলা'?'কী জানতে চান?':'What would you like to know?'):greeting()}
    if(data.question){
      const regular=(g.ledger.merchants[shop.id]?.bad||0)<g.clock.ordinal-1&&(repeat||g.persona===2||g.drops>=2||g.perks.includes('guide'))
      const [q,a]={local:[1,1],discount:[2,regular?2:3],work:[3,4],special:[4,5],hello:[0,0]}[data.question]
      notice=line(a)
      if(data.question==='discount'&&regular){barter=true;chat=false}
      voices.exchange(shop,q,a)
    }
    if('paint' in data){selected=Number(data.paint);if(display)notice=''}
    if(data.buy){
      const result=purchase(g,menuStock(),data.buy,ride,selected)
      notice=result.error||'ধন্যবাদ! '+result.name+'  ·  Paid '+money(result.cost)
      if(!result.error){
        if(data.buy==='dye'||data.buy==='original')body.userData.setOutfit(g.outfits[g.persona])
        if(shop.kind==='hotel')g.applySettings()
        if(['dispatch','atlas','gift'].includes(data.buy))job=deliveryOffer(g,shop)
        if(!display)voices.exchange(shop,5,6)
        const history=g.ledger.merchants[shop.id]??={orders:0,bad:0,spent:0}
        shoppingBag(g,data.buy)
        history.orders++;history.spent+=result.cost;history.day=g.clock.ordinal
        if(['chai','singara','tehari'].includes(data.buy))g.mealQueued=data.buy
        g.post(shop.name+' • '+result.name+'  −'+money(result.cost))
        save()
      }
    }
    purchaseMenu()
  }
  function input(code){
    if(code==='Escape'){if(talking)browse(false);else leave();return}
    if(talking&&code!=='KeyE'){
      const choices=[...counter.querySelectorAll('button:enabled')]
      const index=choices.indexOf(document.activeElement)
      const previous=['ArrowUp','ArrowLeft','KeyW','KeyA'].includes(code)
      if(previous||['ArrowDown','ArrowRight','KeyS','KeyD','Tab'].includes(code)){
        const next=index<0?(previous?choices.length-1:0):(index+(previous?-1:1)+choices.length)%choices.length
        choices[next].focus()
      }else if(index>=0&&(code==='Enter'||code==='Space'))choices[index].click()
      return
    }
    if(!talking&&room.displays.length&&(code==='KeyQ'||code==='KeyR')){
      approach(room.displays[code==='KeyQ'?0:1]);return
    }
    if(code==='KeyE'){
      const shelf=atDisplay(room.displays,body.position)
      if(talking)browse(false)
      else if(walking)walking=false
      else if(shelf)browse(true,shelf)
      else if(close())browse(true)
      else if(body.position.z>2.5&&Math.abs(body.position.x)<1.2)leave()
      else advanceToCounter()
    }else if(!talking){walking=false;g.keys.add(code)}
  }
  function close(){return Math.hypot(body.position.x,body.position.z+.85)<1.58}
  function advanceToCounter(){g.clearKeys();walking={x:0,z:-.25}}
  function approach(shelf){
    if(!shelf||talking)return
    g.clearKeys()
    walking={x:shelf.side*2.12,z:shelf.z,shelf}
  }
  sides.onclick=e=>approach(room.displays[e.target.closest('button')?.dataset.display])
  marker.onclick=()=>{if(g.type==='foot')interact();else g.input('KeyF',true)}
  find('door').onclick=()=>leave()
  talk.onclick=()=>input('KeyE')
  for(const btn of business.querySelectorAll('[data-walk]')){
    btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);input(btn.dataset.walk)}
    btn.onlostpointercapture=()=>g.keys.delete(btn.dataset.walk)
  }
  let questionAge=0
  function frame(dt){
    localTime+=dt
    const p=body.position,x=p.x,z=p.z
    const key=code=>Number(g.keys.has(code))
    const h=key('KeyA')-key('KeyD'),v=key('KeyW')+key('ArrowUp')-key('KeyS')-key('ArrowDown')
    yaw+=(key('ArrowLeft')-key('ArrowRight'))*dt*2.4
    if(walking&&distance(p,walking)<.14){body.rotation.y=yaw=0;browse(true,walking.shelf)}
    if((v||h||walking)&&!talking){
      const a=walking?Math.atan2(p.x-walking.x,p.z-walking.z):yaw+Math.atan2(h,v)
      body.rotation.y+=Math.atan2(Math.sin(a-body.rotation.y),Math.cos(a-body.rotation.y))*(1-Math.exp(-dt*17))
      p.x=clamp(p.x-Math.sin(a)*dt*1.85,-2.54,2.54)
      p.z=clamp(p.z-Math.cos(a)*dt*1.85,-.85,2.6)
    }
    body.userData.travel(Math.hypot(p.x-x,p.z-z),dt,localTime)
    body.userData.activity?.({time:localTime,dt,carry:carryingBag(g)?'bag':null})
    const shelf=atDisplay(room.displays,p)
    sides.hidden=!room.displays.length||!!walking||!!shelf||Math.abs(Math.sin(yaw*.5))>.42
    text(talk,'<kbd>E</kbd> '+(walking?'Stop':shelf?'Inspect · '+shelf.bn:close()?'Talk to '+shop.keeper:p.z>2.5&&Math.abs(p.x)<1.2?'Leave shop':'Approach counter'))
    const speaking=voices.update(dt)
    questionAge=speaking?.player?questionAge+dt:0
    room.update(dt,{x:p.x,z:p.z,yaw,talking,display,speech:speaking&&!speaking.player?speaking.level:0,shape:speaking&&!speaking.player?speaking.shape:undefined},cam.aspect)
    if(speaking?.player){
      body.userData.social({time:localTime,gesture:'ask',elapsed:questionAge,
        attention:1,accent:speaking.shape?.accent??speaking.level})
      body.userData.talk(speaking.level,localTime,speaking.shape)
      // Reverse shot from the counter. Leave room on the right for stock.
      const c=room.camera,portrait=cam.aspect<.9
      c.position.set(p.x+.16,1.61,p.z-1.39)
      c.lookAt(p.x-(portrait?0:.3*cam.aspect),portrait?.98:1.41,p.z)
      c.updateMatrixWorld()
    }
    renderer.setRenderTarget(null);renderer.render(room.scene,room.camera)
    g.mixer.update(g.settings,g,true)
  }
  let lastPass=-10
  const recorded=new WeakMap()
  function street(dt,driven){
    nearest=null
    if(g.health>0&&g.health<35&&g.perks.includes('kit')){
      g.health+=45;g.perks=g.perks.filter(p=>p!=='kit')
      g.alert('Emergency kit  ·  +45 HP');save()
    }
    visible.clear()
    let best=45*45
    for(const s of sites){
      const d2=(s.door.x-g.pos.x)**2+(s.door.z-g.pos.z)**2
      if(d2>110*110)continue
      if(d2<best){nearest=s;best=d2}
      if(d2<(visible.get(s.kind)?.d2??Infinity))visible.set(s.kind,{s,d2})
    }
    for(const [kind,f] of fronts)f.group.visible=visible.has(kind)
    for(const [kind,{s,d2}] of visible){
      if(!fronts.has(kind))fronts.set(kind,storefront(scene,s))
      const f=fronts.get(kind)
      const moved=f.branch!==s
      if(moved){
        f.group.position.set(s.wall.x,.13,s.wall.z);f.group.rotation.y=s.yaw;f.branch=s
      }
      const shut=nextOpening(s,g.clock)!=null
      f.roller??=roller(f.group)
      f.roller(shut,dt,moved)
      f.update(!shut&&!driven&&d2<3.25**2,dt)
      f.mat.opacity=g.photo.active?0:.63+Math.sin(g.time*3)*.22
    }
    marker.hidden=true
    if(nearest&&!g.knockedOut&&!g.takeover.busy){
      const s=nearest,d=distance(s.door,g.pos)
      const flat=d<3.25&&g.type==='foot'
      point.set(s.door.x,3.7,s.door.z).project(cam)
      if(flat||point.z<1&&point.z>0&&Math.abs(point.x)<.89&&Math.abs(point.y)<1){
        marker.hidden=false
        marker.style.left=flat?'50%':clamp((point.x+1)*50,13,87)+'%'
        marker.style.top=flat?'68%':clamp((1-point.y)*50,19,64)+'%'
        marker.classList.toggle('enter',flat)
        marker.style.setProperty('--store',s.color)
        marker.style.pointerEvents=flat||d<12&&driven?'auto':'none'
        const shut=closed(s)
        text(marker,flat&&shut?'<kbd>E</kbd> '+shut:(flat?'<kbd>E</kbd> Enter ':driven&&d<12?'<kbd>F</kbd> ':'')+s.name+' · '+Math.round(d)+' m')
      }
    }
    if(g.delivery&&buyer){
      buyer.visible=distance(g.pos,g.delivery.dest)<95
      if(buyer.visible){
        buyer.rotation.y=Math.atan2(buyer.position.x-g.pos.x,buyer.position.z-g.pos.z)
        buyer.userData.idle(g.time)
      }
    }
    if(g.delivery&&g.time>=g.delivery.until){cancel();g.alert('Delivery expired  ·  No charge')}
    if(g.perks.includes('dashcam')&&driven&&g.speed>11&&g.time-lastPass>3){
      for(const c of g.traffic.drivers){
        if(!c.active||!c.rig.visible||distance(c.pos,g.pos)>(driven.w+c.w)*.5+1.05||g.time-(recorded.get(c)??-30)<25)continue
        recorded.set(c,g.time);lastPass=g.time;g.rep+=12;g.alert('Dash cam  ·  Near miss  ·  +12 followers');break
      }
    }
    if(lastTick!==Math.floor(g.time*3)){
      lastTick=Math.floor(g.time*3)
      const stats=[]
      if(g.perks.includes('kit'))stats.push('First aid ready')
      if(g.delivery)stats.push('Parcel  ·  '+Math.ceil(g.delivery.until-g.time)+' s  ·  '+money(g.delivery.pay))
      if(driven?.damage)stats.push('Engine '+Math.round((1-driven.damage)*100)+'%')
      if(g.energyUntil>g.time)stats.push('Sprint +  ·  '+Math.ceil(g.energyUntil-g.time)+' s')
      if(g.heat&&g.perks.includes('scanner')){
        const d=Math.min(...g.traffic.cops.filter(c=>c.active).map(c=>distance(g.pos,c.pos)))
        stats.push(isFinite(d)?'Patrol  ·  '+Math.round(d)+' m':'Scanning…')
      }
      gear.hidden=!stats.length;text(gear,stats.join('<br>'))
      save()
    }
  }
  return {sites,reset,save,leave,prompt,interact,frame,street,input,cancel,turn(v){if(!talking)yaw+=v},
    get carryingBag(){return carryingBag(g)},get inside(){return !!current},get talking(){return talking},get active(){return current}}
}
