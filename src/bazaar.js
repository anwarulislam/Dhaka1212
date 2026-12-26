import * as T from 'three'
import {createBiponi} from './biponi-hall.js'
import {GALLERY} from './biponi-layout.js'
import {goods} from './neighbourhood.js'
import {regulars,supplier} from './bazaar-favours.js'
import {createCounters} from './bazaar-counter.js'
import {counters} from './bazaar-stock.js'
import {distance,walkingRoute} from './bazaar-routes.js'
import {tradeScene} from './counter-trade.js'
import {selectReply} from './cinematic.js'
import './bazaar.css'

const angle=(from,to)=>Math.atan2(Math.sin(to-from),Math.cos(to-from))
const text=(el,t)=>{if(el.textContent!==t)el.textContent=t}
const reach=(p,c)=>Math.abs(p.y-c.y)<.4&&distance(p,c)<2.2
const promptHTML=`<div class="bz-floor">
  <div class="bz-tag"><small>বিপণি বিতান</small><strong>New Market</strong><span></span></div>
  <div class="bz-tools"><button data-bz="map"><kbd>M</kbd> Directory</button><button data-bz="exit"><kbd>Esc</kbd> Leave</button></div>
  <div class="bz-pad"><button data-move="KeyW">▲</button><button data-move="KeyA">◀</button><button data-move="KeyS">▼</button><button data-move="KeyD">▶</button></div>
  <button class="bz-deliver" data-bz="return" hidden></button>
  <button class="bz-hint" data-bz="action"></button>
</div>
<div class="bz-price" hidden></div>
<div class="bz-index" hidden></div>
<div class="bz-counter" hidden></div>
<div class="bz-view" hidden></div>
<div class="bz-film" hidden></div>`

export function createBazaar(g,renderer,street,actors){
  const camera=new T.PerspectiveCamera(56,1,.046,65)
  const canvas=renderer.domElement
  const root=document.createElement('aside')
  root.hidden=true;root.className='bazaar';root.innerHTML=promptHTML
  document.body.appendChild(root)
  const floor=root.querySelector('.bz-floor'),index=root.querySelector('.bz-index')
  const hint=root.querySelector('.bz-hint'),level=root.querySelector('.bz-tag span')
  const price=root.querySelector('.bz-price'),point=new T.Vector3(),trade=tradeScene()
  const counter=createCounters(g,root,back,shutter,()=>errand,(key,cost)=>trade.start(hall.scene,active.host,key,cost))
  let hall,body,active,target,route=[],yaw=0,time=0,drag,zoom=1
  let talkTime=0,errand
  const delivery=root.querySelector('.bz-deliver')
  function neighbour(){
    let n=-1,d=2.16
    hall.shoppers.forEach((person,i)=>{
      const p=person.position,dist=distance(p,body.position)
      if(person.visible&&Math.abs(p.y-body.position.y)<.3&&dist<d){d=dist;n=i}
    })
    return n
  }
  function guest(i){
    const person=hall.shoppers[i],{x,y,z}=person.position
    return {person,index:i,x,y,z,yaw:Math.atan2(body.position.x-x,body.position.z-z),name:regulars[i][0]}
  }
  function near(){
    const c=hall.counters.find(c=>reach(body.position,c)),n=neighbour()
    if(n<0)return c
    if(c&&distance(body.position,c)<1.4&&n!==errand)return c
    return guest(n)
  }
  function clearErrand(){
    if(errand!=null)hall.shoppers[errand].userData.browsing=false
    errand=null;delivery.hidden=true
  }
  function enter(){
    if(body||g.type!=='foot'||g.shops.inside||g.heat||g.outings.busy||g.delivery)return
    g.clearKeys();g.speed=0;g.bannerTime=g.alertTime=0
    hall??=createBiponi()
    counter.reload()
    hall.shoppers[0].userData.away=['search','found'].includes(g.sleeve?.state.stage)
    hall.shoppers[0].userData.setEmbroidery(g.sleeve?.state.pattern || null)
    body=actors[g.persona]
    hall.scene.add(body);body.visible=true
    const {x,y,z}=hall.spawn
    body.position.set(x,y,z);body.rotation.set(0,0,0)
    time=yaw=0
    document.body.classList.add('in-bazaar')
    root.hidden=false;back();frame(0)
  }
  function back(){
    trade.clear();price.hidden=true
    for(const c of [active,target])if(c?.person&&c.index!==errand)c.person.userData.browsing=false
    g.clearKeys();target=active=drag=null;route=[]
    floor.hidden=false;index.hidden=true;zoom=1
    if(body)body.visible=true
  }
  function leave(silent=false){
    if(!body)return
    clearErrand();counter.clear();back()
    street.add(body);body.position.copy(g.pos);body.rotation.y=g.yaw
    body=null;root.hidden=true;document.body.classList.remove('in-bazaar')
    g.immunity=1.3
    renderer.shadowMap.needsUpdate=true
    if(!silent)g.alert('নিউ মার্কেট · Back on the street',1.6)
  }
  function guestDistance(i){
    const p=hall.shoppers[i].position
    return distance(body.position,p)+6*Math.abs(body.position.y-p.y)
  }
  function directory(){
    back();floor.hidden=true;index.hidden=false
    const away=hall.shoppers[0].userData.away
    const i=errand??hall.shoppers.map((_,i)=>i).filter(i=>!(away&&i===0)&&!counter.served(i))
      .sort((a,b)=>guestDistance(a)-guestDistance(b))[0]
    index.innerHTML=`<header><div><small>বিপণি বিতান · WALK TO</small><strong>New Market</strong></div><button data-bz="back">Close ×</button></header>
    ${[0,GALLERY].map((y,j)=>`<p>${j?'01 · Upstairs':'G · Ground floor'}</p>`+hall.counters.filter(c=>c.y===y).map(c=>
      `<button data-go="${c.id}"><span>${c.name}<small>${counters[c.id][4]}</small></span><b>${counter.stamps[c.id]?'✓':Math.ceil(distance(body.position,c))+' m'}</b></button>`).join('')).join('')}
    ${away?'<button disabled><span>Rupa · At Terminal 3<small>Find her at arrivals</small></span></button>':
      '<button data-guest="0"><span>The Embroidered Sleeve · Rupa<small>নকশা · A pattern for a kurti</small></span><b>→</b></button>'}
    ${i!=null&&i!==0?`<button data-guest="${i}"><span>${errand!=null?'Return to':'Meet'} ${regulars[i][0]}<small>Help another shopper · বাজারের আড্ডা</small></span><b>→</b></button>`:''}
    <p>Market pass · ${counter.count}</p>Earn all six stamps for a connection and 150 followers.`
    index.scrollTop=0
  }
  function visit(c){
    back();active=c;floor.hidden=true;body.visible=false
    if(c.person)c.person.userData.browsing=true
    yaw=body.rotation.y=c.yaw
    talkTime=0;counter.visit(c)
  }
  function walkTo(c){
    back()
    if(reach(body.position,c))return visit(c)
    if(c.person){
      // Stop within talking distance. The customer waits while we shop.
      const where=hall.shoppers[c.index].position
      c.x=where.x-Math.sign(where.x)*.82
      if(hall.height(c.x,c.z,c.y)===null)c.x=where.x
    }
    route=walkingRoute(body.position,c)
    if(!route.length)return directory()
    if(c.person)c.person.userData.browsing=true
    target=c
  }
  function action(){
    if(target)return back()
    const c=near()
    if(c)return visit(c)
    if(body.position.z>9.6&&Math.abs(body.position.x)<2&&body.position.y<.1)return leave()
    directory()
  }
  function input(code){
    if(code==='Escape'){
      if(active)return counter.close()
      if(target||!index.hidden)return back()
      return leave()
    }
    if(active||!index.hidden){
      if(!active&&(code==='KeyM'||code==='KeyE'))return back()
      if(code==='KeyE'&&active)return counter.mode==='camera'?counter.select('snap'):counter.close()
      if(counter.mode==='camera'){
        if(code==='ArrowUp'||code==='Equal')zoom=Math.min(1.65,zoom+.1)
        if(code==='ArrowDown'||code==='Minus')zoom=Math.max(.85,zoom-.1)
      }
      const all=[...root.querySelectorAll('button:enabled')].filter(b=>b.getClientRects().length)
      const prev=['ArrowUp','ArrowLeft','KeyW','KeyA'].includes(code)
      const i=all.indexOf(document.activeElement)
      if(prev||['ArrowDown','ArrowRight','KeyS','KeyD','Tab'].includes(code))
        all[i===-1?(prev?all.length-1:0):(i+(prev?-1:1)+all.length)%all.length]?.focus()
      if(code==='Enter'||code==='Space')(all[i]||all.find(b=>b.dataset.deal!=='replay'))?.click()
      if(active&&['shop','guest','album'].includes(counter.mode)&&selectReply(root.querySelector('.bz-counter'),code))return
      if(/^Digit[1-9]$/.test(code)){
        if(counter.mode==='repair')root.querySelector('[data-deal="pad-'+(Number(code[5])-1)+'"]')?.click()
        else if(!index.hidden)index.querySelectorAll('button[data-go]')[Number(code[5])-1]?.click()
      }
      return
    }
    if(code==='KeyE')return action()
    if(code==='KeyM')return directory()
    if(code.startsWith('Arrow')||/Key[WASD]/.test(code)){
      if(target)back()
      g.keys.add(code)
    }else if(code.startsWith('Shift'))g.keys.add(code)
  }
  root.onclick=e=>{
    const el=e.target.closest('button')
    if(!el||el.disabled||!body||g.fitting.active)return
    const {go,deal,bz}=el.dataset
    if(el.dataset.guest!==undefined)return walkTo(guest(+el.dataset.guest))
    if(go)return walkTo(hall.counters.find(c=>c.id===go))
    if(deal==='fetch'&&active?.person){
      clearErrand()
      g.sleeve.promise(active.index)
      errand=active.index;active.person.userData.browsing=true
      const supplierId=supplier(regulars[errand][2])
      counter.close();walkTo(hall.counters.find(c=>c.id===supplierId))
      return
    }
    if(deal==='give'&&errand===active?.index){errand=null;delivery.hidden=true}
    if(deal)return counter.select(deal)
    if(bz==='return'&&errand!=null)walkTo(guest(errand))
    if(bz==='map')directory()
    if(bz==='back')back()
    if(bz==='exit')leave()
    if(bz==='action')action()
  }
  for(const btn of floor.querySelectorAll('[data-move]')){
    btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);input(btn.dataset.move)}
    btn.onlostpointercapture=()=>g.keys.delete(btn.dataset.move)
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!body||active||!index.hidden||g.fitting.active)return
    if(target)back()
    canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX}
  })
  canvas.addEventListener('pointermove',e=>{
    if(!body||drag?.id!==e.pointerId)return
    yaw-=(e.clientX-drag.x)*.007;drag.x=e.clientX
  })
  canvas.addEventListener('lostpointercapture',()=>{drag=null})
  function move(dt){
    const p=body.position,x=p.x,z=p.z
    const key=k=>Number(g.keys.has(k))
    const v=key('KeyW')+key('ArrowUp')-key('KeyS')-key('ArrowDown'),h=key('KeyA')-key('KeyD')
    yaw+=(key('ArrowLeft')-key('ArrowRight'))*dt*2.25
    if(v||h||target){
      const next=route[0]
      const dir=next?Math.atan2(p.x-next.x,p.z-next.z):yaw+Math.atan2(h,v)
      body.rotation.y+=angle(body.rotation.y,dir)*(1-Math.exp(-dt*15))
      if(next)yaw+=angle(yaw,dir)*(1-Math.exp(-dt*6))
      let length=dt*(target?3.36:key('ShiftLeft')||key('ShiftRight')?4.36:2.48)
      if(next)length=Math.min(length,distance(p,next))
      // Sweep in short steps so low frame rates cannot skip stair rails.
      while(length>0){
        const step=Math.min(.058,length);length-=step
        const nx=p.x-Math.sin(dir)*step,nz=p.z-Math.cos(dir)*step
        const ny=hall.height(nx,nz,p.y)
        if(ny!==null){p.set(nx,ny,nz);continue}
        const sx=hall.height(nx,p.z,p.y)
        if(sx!==null)p.set(nx,sx,p.z)
        const sz=hall.height(p.x,nz,p.y)
        if(sz!==null)p.set(p.x,sz,nz)
      }
      if(next&&distance(p,next)<.015){
        p.set(next.x,next.y,next.z);route.shift()
        if(!route.length)visit(target.person?guest(target.index):target)
      }else if(next&&dt>0&&x===p.x&&z===p.z)back()
    }
    body.userData.travel(Math.hypot(p.x-x,p.z-z),dt,time)
  }
  function pose(){
    const aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight),tall=aspect<.95
    const p=body.position,s=Math.sin(yaw),c=Math.cos(yaw),pos=camera.position
    const plate=active?.id==='fuchka'&&counter.mode==='shop'&&!(counter.speaking&&counter.line===0)
    if(plate)hall.setSnack(counter.snack)
    if(hall.platter)hall.platter.visible=plate&&Number(price.dataset.left)>0
    price.hidden=!plate||trade.active
    let fov=tall?75:61
    if(active){
      const {x,y,z}=active
      const photo=counter.mode==='camera'
      const offset=tall||photo?0:Math.min(.96,aspect*.31)
      fov=photo?44/zoom:tall?68:48
      pos.set(x-.33*s,y+1.59,z-.33*c)
      camera.lookAt(x-2*s+c*offset,y+(photo?1.42:tall?.99:1.38),z-2*c-s*offset)
      if(active.person){
        // Put the lens in the aisle, facing the shopper. Near a wall the
        // visitor turns inwards so we don't shoot through a display.
        const side=Math.sign(x),shift=tall?0:Math.min(.55,aspect*.2)
        const eye=y+active.person.userData.eyeHeight
        const f=x*side<5.6&&y>1?-side:side
        active.person.rotation.y=Math.PI/2*f
        pos.set(x-f*(tall?1.43:1.22),eye+.02,z)
        camera.lookAt(x,eye-(tall?.42:.18),z+f*shift)
        fov=tall?66:43
      }
      if(plate&&!trade.active){
        pos.set(7.03,1.73,3)
        camera.lookAt(7.95,tall?.78:1.04,3+offset*.67)
        fov=tall?61:42
      }
    }else{
      const len=tall?2.56:3.36,side=tall?.32:.6
      const dx=s*len+c*side,dz=c*len-s*side
      let t=1
      for(let k=.05;k<1.01;k+=.05){
        const x=p.x+dx*k,z=p.z+dz*k
        if(Math.abs(x)>7.5||Math.abs(z)>(p.y>3.7&&z>0&&Math.abs(x)<3.42?9.24:10.92)
          ||(p.y<1.8&&Math.abs(x)<2&&z<0&&z>-7.5&&-z*.514>p.y+1.24)){
          t=Math.max(0,k-.075);break
        }
      }
      // When against a wall, move to eye height and hide our own head.
      body.visible=t*len>.86
      pos.set(p.x+t*dx,p.y+1.65+.51*t,p.z+t*dz)
      camera.lookAt(p.x-s*2.5+c*.13,p.y+1.34-.24*t,p.z-c*2.5-s*.13)
    }
    if(camera.fov!==fov||camera.aspect!==aspect){
      camera.fov=fov;camera.aspect=aspect;camera.updateProjectionMatrix()
    }
  }
  function shutter(){
    pose()
    if(active.person){
      // Frame the embroidered upper sleeves as well as the face.
      camera.lookAt(active.x,active.y+1.36,active.z)
      camera.fov=55;camera.updateProjectionMatrix()
    }
    renderer.setRenderTarget(null);renderer.render(hall.scene,camera)
    const card=document.createElement('canvas'),ctx=card.getContext('2d')
    card.width=420;card.height=480
    ctx.fillStyle='#fff6df';ctx.fillRect(0,0,420,480)
    const d=Math.min(canvas.width,canvas.height)
    ctx.drawImage(canvas,(canvas.width-d)/2,(canvas.height-d)/2,d,d,12,12,396,396)
    ctx.fillStyle='#192d2b';ctx.font='bold 21px sans-serif';ctx.fillText(active.name,18,438)
    ctx.font='15px sans-serif';ctx.fillText('DHAKA 1212    /    NEW MARKET',18,462)
    return card.toDataURL('image/jpeg',.86)
  }
  function frame(dt){
    if(!body)return
    time+=dt
    if(!active&&index.hidden)move(dt)
    else body.userData.travel(0,dt,time)
    if(!active){
      const p=body.position,c=near(),exit=p.z>9.6&&Math.abs(p.x)<2&&p.y<.1
      text(level,(p.y<.1?'G · Ground floor':p.y>=GALLERY?'01 · Upstairs':'Stairs')+'   /   ৳'+g.cash)
      text(hint,target?'E · Stop walk to '+target.name:c?'E · '+c.name:exit?'E · Exit to street':'E · Find a counter')
    }
    const speaking=counter.update(dt)
    const {x,y,z}=body.position
    hall.update(dt,{x,y,z,speech:speaking.level,shape:speaking,shopper:active?.person},active?.id)
    if(active?.person){
      talkTime+=dt
      active.person.userData.social({time,accent:speaking.accent,attention:1,elapsed:talkTime,
        gesture:counter.served(active.index)?'happy':'ask',speech:speaking})
    }
    if(errand!=null){
      const [name,,key]=regulars[errand]
      delivery.hidden=!!target
      text(delivery,(g.outings.bag[key]?'Return to ':'Pack '+goods[key][1]+' for ')+name+' · '+Math.ceil(distance(body.position,hall.shoppers[errand].position))+' m')
    }
    trade.update(dt)
    pose()
    if(!price.hidden){
      camera.updateMatrixWorld()
      point.copy(hall.platter.position)
      point.y+=counter.snack==='sherbet'?.34:.13
      point.project(camera)
      price.style.left=((point.x+1)*50)+'%'
      price.style.top=((1-point.y)*50)+'%'
    }
    renderer.setRenderTarget(null);renderer.render(hall.scene,camera)
    g.mixer.update(g.settings,g,counter.mode!=='film')
  }
  return {enter,leave,frame,input,get inMenu(){return !!active||!index.hidden},get inside(){return !!body}}
}
