import {tables,chairOffset} from './dining-hall.js'
import {counterSale} from './cinematic.js'
import {tableMenu,menuPayload,serveOrder} from './dining-sites.js'
import {tableService} from './dining-service.js'
import {menuBook} from './dining-menu.js'

// The body stays in the legal standing cell. The animated actor uses the
// chair anchor, just like the city's benches, so standing can never strand
// the player in furniture or on the far side of the table.
export function tableChoice(g){
  const site=g.landmarks?.current
  if(!site?.dining||g.type!=='foot'||g.seat||g.transit?.riding||g.pos.y>.35||g.shops?.inside)return
  const [x,z]=site.local(g.pos.x,g.pos.z)
  if(Math.abs(x)>4.86||z>5.57||z< -4.53)return
  let closest=2.97,result
  for(const [i,t] of tables.entries()){
    const d=Math.hypot(x-t.x,z-t.z-.35)
    if(d>=closest)continue
    closest=d
    result={table:t,site,number:i+1}
  }
  return result
}

export function createDining(g,scene,actors,cam,panel){
  const dining=g.landmarks?.sites?.filter(a=>a.dining)??[]
  let place=null,order=null,menu=null,view=null,site=null
  const seated=()=>!!place&&g.seat===place
  function dismiss(){menu=null}
  function reset(){
    if(place&&g.seat===place)g.seat=null
    if(place){g.clearKeys?.();g.camYaw=place.camYaw}
    place=order=null
    view?.clear()
    dismiss()
  }
  function prompt(){
    if(seated())return ['E',order?'Finish meal':place.site.digital?'Scan table QR':'Open menu book']
    const c=tableChoice(g)
    if(c)return ['E','Sit at table '+c.number+'  ·  '+c.site.name]
  }
  function interact(){
    if(seated())return input('KeyE')
    const c=tableChoice(g)
    if(!c)return
    const {table,site}=c
    place={...c,bench:true,dining:true,start:g.time,camYaw:g.camYaw,height:.46,
      ...site.world([table.x,table.z+chairOffset]),y:.016,yaw:site.yaw}
    g.speed=0;g.clearKeys?.();g.seat=place
    g.alert('Table '+place.number+'  ·  E to '+(site.digital?'scan the QR code':'read the menu')+'  ·  Y to leave')
    view?.greet()
  }
  function openMenu(){
    const seat=place
    const open=()=>{
      if(!seated()||place!==seat||order||menu)return
      menu=menuBook(g,seat,submit,()=>panel(''))
      panel('dining')
    }
    if(!seat.site.digital)return open()
    const payload=menuPayload(seat.site)
    g.scanner.open({payload,title:seat.site.name,caption:'Table '+seat.number+'  ·  '+seat.site.bn,confirm:'View menu',
      onScan:code=>{if(code===payload)open()}})
  }
  function submit(ids){
    if(!menu||!seated()||order||!Array.isArray(ids)||!ids.length||ids.length>2)return false
    const items=tableMenu(place.site,g).filter(item=>ids.includes(item.id))
    if(items.length!==ids.length||items.some(i=>!i.left)||new Set(items.map(i=>i.drink)).size!==items.length)return false
    items.sort((a,b)=>Number(a.drink)-Number(b.drink))
    const cost=items.reduce((sum,item)=>sum+item.price,0)
    if(g.cash<cost)return false
    const serve=1.18+Math.hypot(1.62,place.table.z+4.06)/2.39
    order={items,cost,serve,t:0,complete:serve+items.reduce((n,i)=>n+(i.drink?4.12:3.04),.64)}
    panel('')
    view?.start(place,order)
    return true
  }
  function finish(){
    const bill=order
    if(!bill)return
    order=null
    view?.complete()
    // Settle on consumption. Aborted visits never retain a meal benefit
    // or charge. Re-check the balance after any simultaneous job payout.
    if(g.cash<bill.cost){g.alert('Not enough cash for this order');return}
    if(!serveOrder(g,place.site,bill.items))return g.alert('Kitchen sold out · Please choose again')
    g.cash-=bill.cost
    counterSale(g,{...bill,venue:place.site.name+' · '+place.number})
    const old=g.health??100
    g.health=Math.min(100,old+bill.items.reduce((n,i)=>n+i.health,0))
    if(bill.items.some(i=>i.drink))g.energyUntil=Math.max(g.energyUntil||0,g.time+95)
    g.saveWallet()
    g.alert('Paid ৳'+bill.cost+'  ·  '+(g.health>old?'+'+(g.health-old)+' health':'Enjoy your meal')+'  ·  Y to stand',3)
  }
  function input(code){
    if(!seated())return
    if(order){
      if(code==='KeyE'||code==='KeyY')finish()
      if(code==='KeyY')reset()
      return
    }
    if(code==='KeyE')return openMenu()
    if(['KeyY','KeyW','KeyA','KeyS','KeyD','KeyR','Space'].includes(code))reset()
  }
  function update(dt){
    const at=g.landmarks?.current
    if(place&&(!seated()||place.site!==at||g.type!=='foot'))reset()
    // Diners should be visible from the opposite pavement. Retain one
    // room outside the door to avoid reallocating actors on every step
    // across the threshold. Keep props unloaded on fast vehicle passes.
    let next=at?.dining?at:null
    if(!next&&g.type==='foot'&&!g.transit?.riding&&g.pos.y<6){
      const near=(a,r)=>(a.x-g.pos.x)**2+(a.z-g.pos.z)**2<r*r
      next=site&&near(site,29)?site:dining.find(a=>near(a,23))??null
    }
    if(next!==site){
      view?.remove()
      site=next
      view=site?tableService(g,site,scene,actors,cam):null
    }
    if(!view)return
    if(order){
      order.t+=dt
      if(order.t>=order.complete)finish()
    }
    view.update(dt,place,order)
  }
  return {update,prompt,interact,input,reset,dismiss,
    render:sheet=>menu?.render(sheet),menuKey:e=>!!menu?.key(e),
    get seated(){return seated()},
    get objective(){
      if(!seated())return
      const label=place.site.name+' · Table '+place.number
      if(order)return [label,(order.t<order.serve?'Coming up  ·  ':'')+order.items.map(i=>i.name).join(' + ')+'  ·  ৳'+order.cost]
      return [label,'E  ·  '+(place.site.digital?'Scan the QR menu':'Read the menu')+'   /   Y  ·  Stand']
    }}
}
