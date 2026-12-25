import {PerspectiveCamera,Vector3} from 'three'
import {goods,capacity} from './neighbourhood.js'
import {quote,sell,supplyMango} from './shop-economy.js'
import {arrangeChoices,counterSale,captionLine,selectReply} from './cinematic.js'
import {fruitStand} from './produce-model.js'

// Stall origins are on the real tables in the landmark floor plans, +Z
// towards the customer. Browsing changes only the camera, never the player.
export const fruitStops={
  kawran:{name:'Kawran Bazar',bn:'কারওয়ান বাজার',point:[-6.26,-16.84],yaw:Math.PI/2,y:.76,
    tip:['পাইকারি আম টাউন হলে বেচতে পারেন।','Town Hall buys ripe mangoes for ৳24 each.']},
  townhall:{name:'Town Hall Market',bn:'টাউন হল বাজার',point:[2.13,-11.48],yaw:-Math.PI/2,y:.76,
    tip:['শাহী পরোটায় পাকা আম নেবে।','Shahi Paratha buys ripe mangoes at the back counter.']},
  'dine-mohammadpur':{name:'Shahi Paratha',bn:'শাহী পরোটা',point:[.36,-5.02],yaw:0,y:1.1,
    tip:['আম দিয়ে জুস বানাই।','One mango fills a glass. Sit at a table to order juice.']}
}
const weights={mango:250,greenmango:200,banana:125,guava:175}
const ids=Object.keys(weights)
export function portion(g,branch,id,qty=1,bargain=false){
  if(!['kawran','townhall'].includes(branch)||!ids.includes(id)||![1,2,3].includes(qty))return null
  const [bn,name,base]=goods[id]
  const q=quote(g,branch,id,branch==='kawran'?Math.ceil(base*.49):base)
  const weight=qty*weights[id]
  const discount=bargain&&(qty>=2||q.aged||g.persona===2)
  const price=Math.round(q.price*(discount?.9:1))
  return {...q,id,name,bn,weight,price,cost:qty*price,discount,qty}
}
export function buyFruit(g,branch,id,qty,bargain){
  const bag=g.outings.bag,item=portion(g,branch,id,qty,bargain)
  if(!item||item.left<qty)return {error:'Not enough fruit on this tray.'}
  if(capacity(bag)+qty>8)return {error:'Bag full · G → Shoulder bag to make room.'}
  if(g.cash<item.cost)return {error:'Short by ৳'+(item.cost-g.cash)}
  if(!sell(g,branch,id,item.price,qty))return {error:'Sold out'}
  g.cash-=item.cost
  bag[id]=(bag[id]||0)+qty
  return item
}

export function createProduce(g,scene,renderer,cam,business){
  const visit=business.querySelector('.visit'),panel=visit.querySelector('.counter'),hud=business.parentElement
  const lens=new PerspectiveCamera(48,1,.06,180)
  const eye=new Vector3(),aim=new Vector3()
  let stand,site,open=false,chosen,qty,deal,notice,stamp
  function layout(){
    const stop=fruitStops[site.id]
    const kitchen=site.id==='dine-mohammadpur'
    const items=kitchen?[{...quote(g,site.id,'juice',75),id:'mango',bn:'আমের রস'}]:ids.map(id=>portion(g,site.id,id))
    const item=chosen&&portion(g,site.id,chosen,qty,deal)
    stand.arrange(items,item)
    if(!open)return
    const bag=g.outings.bag
    const button=(key,title,info='',lock=false)=>'<button class="stock" data-fruit="'+key+'" '+(lock?'disabled':'')+'><span>'+title+'</span><b>'+info+'</b></button>'
    const rows=[]
    if(item){
      rows.push(button('weigh',item.name+' · '+qty+' pc · '+item.weight+' g','Weigh again'))
      rows.push(button('haggle','Ask for a better price',item.discount?'−10%':'Bargain',item.discount))
      rows.push(button('buy','Pack '+item.weight+' g · '+capacity(bag)+'/8 in bag','৳'+item.cost,item.left<qty))
      rows.push(button('back','Browse other fruit'))
    }else{
      if(!kitchen)for(const entry of items)rows.push(button(entry.id,entry.name+' · '+entry.bn,entry.left?'৳'+entry.price+' × '+entry.left:'Back '+entry.delivery,!entry.left))
      if(site.id!=='kawran'){
        const pay=kitchen?(items[0].left<2?48:40):24
        rows.push(button('sell','Sell a ripe mango · '+(bag.mango||0)+' packed','+৳'+pay,!bag.mango))
      }
      if(kitchen)rows.push(button('table','Find a table',items[0].left+(items[0].left===1?' glass':' glasses')))
      else rows.push(button('route',site.id==='kawran'?'Pin Town Hall market':'Pin Shahi Paratha','Map'))
    }
    rows.push(button('leave','Done','Esc'))
    const hint=notice||captionLine(...stop.tip)
    panel.innerHTML='<div class="check-head"><div><small>'+stop.bn+' · '+g.clock.stamp+'</small><strong>'+stop.name+'</strong></div><b>৳'+g.cash+'</b></div>'+
      '<div class="clerk-line" aria-live="polite"><b>'+(item?item.bn:kitchen?'Kitchen':'ফলের দোকান')+'</b><span>'+hint+'</span></div>'+rows.join('')
    arrangeChoices(panel,'.check-head','.clerk-line','button:enabled')
  }
  function street(dt=0){
    const next=g.landmarks?.current
    const current=fruitStops[next?.id]?next:null
    if(current!==site){
      stand?.dispose();stand=null;site=current
      if(!current)return
      const {point,y,yaw}=fruitStops[site.id]
      const p=site.world(point)
      stand=fruitStand(site.id)
      stand.group.position.set(p.x,y,p.z);stand.group.rotation.y=site.yaw+yaw
      scene.add(stand.group);stamp=null
    }
    stand?.update(dt)
    if(stand&&stamp!==Math.floor(g.clock.minute)){stamp=Math.floor(g.clock.minute);layout()}
  }
  function pin(id){
    const point=fruitStops[id],target=g.landmarks.byId.get(id)
    if(!point||!target)return
    const [x,z]=point.point
    g.waypoint=g.target={...target.world([x+1.45*Math.sin(point.yaw),z+1.19*Math.cos(point.yaw)]),name:point.name+' · Fruit',activity:true}
    g.pathTime=0
    g.alert(point.name+' · Follow the marker to the back counter')
  }
  function action(a,x,z){
    const stop=fruitStops[a.id]
    if(!stop||Math.hypot(x-stop.point[0],z-stop.point[1])>2.61)return
    return {label:a.id==='dine-mohammadpur'?'Supply mangoes · Shahi Paratha':'Weigh fresh fruit · '+stop.name,run(){
      street()
      if(!stand||site!==a)return
      g.clearKeys();g.speed=0;qty=1;deal=false;chosen=notice=null
      if(g.waypoint?.name===stop.name+' · Fruit')g.waypoint=g.target=null
      open=true;visit.hidden=panel.hidden=false
      panel.classList.remove('inspecting','receipt')
      business.style.setProperty('--store','#ffc06c')
      hud.classList.add('indoors','browsing')
      business.querySelector('.store-marker').hidden=business.querySelector('.equipment').hidden=true
      g.playerActors[g.persona].visible=false
      layout()
    }}
  }
  function leave(){
    if(!open)return
    open=false;chosen=null;layout()
    g.clearKeys();g.playerActors[g.persona].visible=true
    hud.classList.remove('indoors','browsing')
    panel.hidden=visit.hidden=true
  }
  function click(e){
    const target=e.target.closest('button')
    if(!open||!target||target.disabled)return
    const key=target.dataset.fruit
    const branch=site.id
    notice=null
    if(key==='leave'||key==='table')return leave()
    if(key==='route'){
      const next=g.landmarks.byId.get(branch==='kawran'?'townhall':'dine-mohammadpur')
      leave()
      g.waypoint=next.target;g.pathTime=0
      g.alert('Pinned · '+next.name+' · M to travel')
      return
    }
    if(key==='back')chosen=null
    if(ids.includes(key)){chosen=key;qty=1;deal=false}
    if(key==='weigh')qty=qty%Math.max(1,Math.min(3,portion(g,branch,chosen).left))+1
    if(key==='haggle')deal=true
    if(key==='sell'){
      const result=supplyMango(g,branch)
      notice=result.error||'One mango sold · +৳'+result.pay+' · '+result.left+(branch==='townhall'?' in the crate':' glasses ready')
      if(!result.error)g.outings.save()
    }
    if(key==='buy'){
      const result=buyFruit(g,branch,chosen,qty,deal)
      notice=result.error
      if(!result.error){
        notice=result.weight+' g packed · G → Shoulder bag to eat or share with a neighbour.'
        counterSale(g,{name:result.name+' × '+qty,cost:result.cost,venue:fruitStops[branch].name})
        chosen=null;g.outings.save()
      }
    }
    if(chosen&&!notice){
      const item=portion(g,branch,chosen,qty,deal)
      notice=deal?(item.discount?'All right, ten percent off.':'Two or more and we have a deal.'):(item.aged?'Last tray of this delivery · Reduced':'Fresh delivery')+' · '+item.left+' left · '+item.weight+' g'
    }
    layout()
  }
  function input(code){
    if(code==='Escape'||code==='KeyE')return leave()
    if(selectReply(panel,code))return
    const buttons=[...panel.querySelectorAll('button:enabled')],n=buttons.length,i=buttons.indexOf(document.activeElement)
    const prev=['ArrowUp','ArrowLeft','KeyW','KeyA'].includes(code)
    if(prev||['ArrowDown','ArrowRight','KeyS','KeyD','Tab'].includes(code))buttons[(i<0?(prev?n-1:0):i+n+(prev?-1:1))%n].focus()
    else if(code==='Enter'||code==='Space')buttons[Math.max(0,i)].click()
  }
  function frame(dt){
    stand.update(dt)
    const portrait=cam.aspect<.95
    lens.aspect=cam.aspect
    const distance=portrait?2.77/cam.aspect:Math.max(2.24,4.42/cam.aspect)
    const kitchen=site.id==='dine-mohammadpur'
    lens.near=Math.max(.05,distance-(kitchen?.53:1.08))
    eye.set(0,distance*.59,distance*.81)
    aim.set(0,kitchen?.025:.224,0)
    lens.setViewOffset(cam.aspect*(portrait?1:.63),portrait?.61:1,0,0,cam.aspect,1)
    lens.position.copy(stand.group.localToWorld(eye))
    lens.lookAt(stand.group.localToWorld(aim))
    lens.updateProjectionMatrix()
    renderer.setRenderTarget(null);renderer.render(scene,lens)
    g.mixer.update(g.settings,g,true)
  }
  return {pin,action,street,frame,click,input,leave,get inside(){return open}}
}
