import {Vector3} from 'three'
import {createWalker} from './streetlife.js'
import {shopSites,purchase,finishes,deliveryOffer,unavailable,loadWallet,saveWallet} from './shop-stock.js'
import {storefront} from './shopfront.js'
import {createShopInterior} from './shop-interior.js'
import './shops.css'
import './shop-mobile.css'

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
      <div class="shop-pad"><button data-walk="KeyW">▲</button><button data-walk="KeyA">◀</button><button data-walk="KeyS">▼</button><button data-walk="KeyD">▶</button></div>
      <div class="counter" hidden></div>
    </div>`
  hud.appendChild(business)
  const find=key=>business.querySelector('.'+key)
  const marker=find('store-marker'),tag=find('nameplate'),visit=find('visit'),counter=find('counter'),talk=find('clerk'),gear=find('equipment')
  const sites=shopSites(g.city)
  const fronts=sites.map(s=>storefront(scene,s))
  const point=new Vector3()
  let buyer,walking=false,chat=false,barter=false
  let current=null,shop=null,room,nearest,ride,lastSave='',lastTick,notice,job,selected=0
  let body,phase,yaw,localTime,talking=false
  const text=(el,value)=>{if(el.innerHTML!==value)el.innerHTML=value}
  function transition(){
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      renderer.domElement.animate([{opacity:.15},{opacity:1}],{duration:260,easing:'ease-out'})
  }
  function save(){
    if(!g.perks)return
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
    Object.assign(g,loadWallet(data),{lastRide:null,delivery:null,energyUntil:0})
    marker.hidden=gear.hidden=visit.hidden=true
    nearest=null;lastTick=-1;lastSave='';lastPass=-10
  }
  function prompt(){
    if(g.knockedOut||current||g.takeover.busy)return null
    if(g.delivery&&distance(g.pos,g.delivery.dest)<9)
      return ['E',Math.abs(g.speed)>2?'Stop to deliver':'Hand over parcel  ·  '+money(g.delivery.pay)]
    if(nearest&&distance(g.pos,nearest.door)<3.25&&g.type==='foot')return ['E','Enter '+nearest.name]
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
      g.banner('Parcel delivered',money(d.pay)+' earned  ·  +25 followers')
      g.post('City Courier • Another order from '+d.shop+' arrived on time.')
      cancel();save();return
    }
    if(g.heat)return g.alert('Lose the police before going inside')
    if(g.delivery)return g.alert('Deliver your parcel first  ·  P to cancel')
    if(g.fighting)return g.alert('Step away from the fight first')
    enter(nearest)
  }
  function enter(site){
    g.mixer.effect('shop')
    if(shop!==site){
      shop=site
      room?.dispose()
      room=createShopInterior(shop.kind)
    }
    walking=chat=barter=false
    current=shop
    ride=g.lastRide&&g.traffic.parked.includes(g.lastRide)&&distance(g.lastRide.pos,shop.door)<24?g.lastRide:null
    g.clearKeys();g.speed=0
    body=actors[g.persona]
    room.scene.add(body);body.visible=true
    body.position.set(0,0,2.35);body.rotation.y=0
    yaw=phase=localTime=0;selected=0;talking=false
    notice=greeting();job=deliveryOffer(g,shop)
    business.style.setProperty('--store',shop.color)
    tag.innerHTML='<small>'+shop.area+'  /  '+shop.bn+'</small><strong>'+shop.name+'</strong>'
    visit.hidden=false;marker.hidden=counter.hidden=gear.hidden=true
    hud.classList.add('indoors')
    g.alertTime=0;g.bannerTime=0
    if(g.waypoint?.shop===shop.kind)g.waypoint=null
    frame(0)
    transition()
  }
  function leave(silent=false){
    if(!current)return
    g.clearKeys()
    scene.add(body);body.position.copy(g.pos);body.rotation.y=g.yaw
    current=null;talking=false;visit.hidden=counter.hidden=true
    hud.classList.remove('indoors','browsing')
    if(!silent){
      transition()
      g.camYaw=g.yaw=shop.yaw+Math.PI;g.immunity=1.25
      g.alert(g.delivery?'Follow the amber route  ·  E to deliver':'Back on '+shop.street,1.7)
    }
    save()
  }
  function greeting(){
    const bn={tea:'চা খাবেন? কেতলি নামালাম মাত্র। কী দেব?',tech:'কী লাগবে? দেখে নিন। সবকিছুর গ্যারান্টি আমি দিচ্ছি।',garage:'কী খবর? দোকান খোলা আছে। বাইরে রাখা গাড়িটা ঠিক করে দেব?'}
    return g.settings.subtitle==='বাংলা'?bn[shop.kind]:shop.intro
  }
  function menuStock(){
    if(!barter)return shop
    return {...shop,stock:shop.stock.map(([id,name,price,desc])=>[id,name,Math.round(price*.9),desc])}
  }
  function purchaseMenu(){
    if(!talking)return
    const oldScroll=counter.scrollTop
    const itemButtons=menuStock().stock.map(([id,name,price,description])=>{
      const lock=unavailable(g,shop.kind,id,ride)
      return `<button class="stock" data-buy="${id}" ${lock?'disabled':''}><span><strong>${name}</strong><small>${description}</small></span><b>${lock||money(price)}</b></button>`
    }).join('')
    const paint=shop.kind==='garage'&&ride?.obj.userData.setPaint?`<div class="colors">${finishes.map(([name,color],i)=>`<button style="--paint:#${color.toString(16).padStart(6,'0')}" data-paint="${i}" aria-label="${name}" aria-pressed="${selected===i}"></button>`).join('')}${finishes[selected][0]}</div>`:''
    counter.innerHTML=`<div class="check-head"><div><small>${shop.bn}</small><strong>${shop.name}</strong></div><b>${money(g.cash)}</b></div>
      <div class="clerk-line" aria-live="polite"><b>${shop.keeper}</b> ${notice}</div>
      <div class="balance">${shop.kind==='garage'?(ride?ride.type+'  •  Condition '+Math.round(100-100*(ride.damage||0))+'%':'Park your ride by the door'):'Health '+Math.ceil(g.health)+' / 100  •  Connections '+g.contacts}</div>
      ${chat?`<div class="conversation">
        <button data-question="local">What’s happening nearby?</button>
        <button data-question="discount">Can you do a better price?</button>
        <button data-question="work">How do the deliveries work?</button>
      </div>`:itemButtons+paint}
      <div class="shop-actions"><button data-tip>${chat?'Shop':'Talk'}</button>${job?`<button data-job>Deliver ${job.metres} m · +${money(job.pay)}</button>`:''}<button data-back>Done</button></div>`
    counter.scrollTop=oldScroll
  }
  function browse(open){
    g.clearKeys();walking=false;chat=false;talking=open;counter.hidden=!open
    hud.classList.toggle('browsing',open)
    if(open){notice=greeting();purchaseMenu();counter.scrollTop=0}
  }
  counter.onclick=e=>{
    const button=e.target.closest('button')
    if(!button||button.disabled||!talking)return
    const data=button.dataset
    if('back' in data)return browse(false)
    if('job' in data&&job){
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
    if('tip' in data){chat=!chat;notice=chat?'What would you like to know?':greeting()}
    if(data.question){
      const bn=g.settings.subtitle==='বাংলা'
      if(data.question==='local'){
        const tips={tea:'মিরপুর মোটরসে আমার ভাগ্নে আছে। ওকে বললে গাড়ি টিউন করে দেবে।',tech:'কুরিয়ার অ্যাপ নিলে প্রতি ডেলিভারিতে বেশি পাবেন।',garage:'বৃষ্টিতে রাস্তা পিছল হয়। বর্ষার টায়ার লাগিয়ে নিন।'}
        notice=bn?tips[shop.kind]:shop.reply
      }else if(data.question==='discount'){
        if(g.persona===2||g.drops>=2){
          barter=true;chat=false
          notice=bn?'আপনার জন্য দশ শতাংশ কম রাখলাম।':'For you? Ten percent off until you head out.'
        }else notice=bn?'বাবুকে চেনেন? নইলে আগে দুটো ডেলিভারি করে আসুন।':'Bring Babu along, or make two deliveries for us. I’ll give you my regulars’ rate.'
      }else notice=bn?'নিচের বোতামে অর্ডার নিন। চিহ্নের কাছে থামিয়ে E চাপুন।':'Take the order below. Follow the amber route, stop at the customer, then press E.'
    }
    if('paint' in data)selected=Number(data.paint)
    if(data.buy){
      const result=purchase(g,menuStock(),data.buy,ride,selected)
      notice=result.error||'ধন্যবাদ! '+result.name+'  ·  Paid '+money(result.cost)
      if(!result.error){
        if(data.buy==='dispatch')job=deliveryOffer(g,shop)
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
    if(code==='KeyE'){
      if(talking)browse(false)
      else if(close())browse(true)
      else if(body.position.z>2.5&&Math.abs(body.position.x)<1.2)leave()
      else advanceToCounter()
    }else if(!talking){walking=false;g.keys.add(code)}
  }
  function close(){return Math.hypot(body.position.x,body.position.z+.85)<1.58}
  function advanceToCounter(){g.clearKeys();walking=true}
  marker.onclick=()=>{if(g.type==='foot')interact();else g.input('KeyF',true)}
  find('door').onclick=()=>leave()
  talk.onclick=()=>input('KeyE')
  for(const btn of business.querySelectorAll('[data-walk]')){
    btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);g.keys.add(btn.dataset.walk)}
    btn.onlostpointercapture=()=>g.keys.delete(btn.dataset.walk)
  }
  function frame(dt){
    localTime+=dt
    const p=body.position
    const key=code=>Number(g.keys.has(code))
    const h=key('KeyA')-key('KeyD'),v=key('KeyW')+key('ArrowUp')-key('KeyS')-key('ArrowDown')
    yaw+=(key('ArrowLeft')-key('ArrowRight'))*dt*2.4
    if(walking&&Math.hypot(p.x,p.z+.25)<.14){body.rotation.y=yaw=0;browse(true)}
    if((v||h||walking)&&!talking){
      const a=walking?Math.atan2(p.x,p.z+.25):yaw+Math.atan2(h,v)
      body.rotation.y+=Math.atan2(Math.sin(a-body.rotation.y),Math.cos(a-body.rotation.y))*(1-Math.exp(-dt*17))
      p.x=clamp(p.x-Math.sin(a)*dt*1.85,-2.54,2.54)
      p.z=clamp(p.z-Math.cos(a)*dt*1.85,-.85,2.6)
      body.userData.walk(phase+=dt*9,.55,localTime)
    }else body.userData.idle(localTime)
    text(talk,'<kbd>E</kbd> '+(close()?'Talk to '+shop.keeper:p.z>2.5&&Math.abs(p.x)<1.2?'Leave shop':'Approach counter'))
    room.update(dt,{x:p.x,z:p.z,yaw,talking},cam.aspect)
    renderer.setRenderTarget(null);renderer.render(room.scene,room.camera)
    g.mixer.update(g.settings,g,true)
  }
  let lastPass=-10
  const recorded=new WeakMap()
  function street(dt,driven){
    nearest=null
    sites.forEach((s,i)=>{
      const d=distance(s.door,g.pos)
      fronts[i].group.visible=d<120
      if(d<120)fronts[i].update(!driven&&d<3.25,dt)
      if(d<45)nearest=s
      fronts[i].mat.opacity=g.photo.active?0:.63+Math.sin(g.time*3)*.22
    })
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
        text(marker,(flat?'<kbd>E</kbd> Enter ':driven&&d<12?'<kbd>F</kbd> ':'')+s.name+' · '+Math.round(d)+' m')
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
  return {sites,reset,leave,prompt,interact,frame,street,input,cancel,turn(v){if(!talking)yaw+=v},
    get inside(){return !!current},get talking(){return talking},get active(){return current}}
}
