// Locations are measured from the district's spawn along its first road.
// A door sits outside the playable pavement. The GPS target is on the pavement.
const sites=[
  {kind:'tea',district:0,ahead:9.48,offset:5.41,name:'Haji Tea House',bn:'হাজী চা ঘর',color:'#ffad45',keeper:'Haji Karim',
   intro:'চা খাবেন? The kettle’s just boiled. What can I get you?',
   reply:'My nephew works at Mirpur Motors. He can tune your ride, even if you brought it in on its last wheel.',
   stock:[
     ['chai','Milk tea',20,'A little sugar and 15 health.'],
     ['singara','Hot singara',35,'Restore 35 health and sprint faster for 2 minutes.'],
     ['tehari','Beef tehari',160,'Full health and a 5-minute sprint boost.'],
     ['contact','Meet a local fixer',300,'One extra connection. Call with B to clear a pursuit.']
   ]},
  {kind:'tech',district:2,ahead:8.21,offset:6.7,name:'Byte Bazaar',bn:'বাইট বাজার',color:'#52e9df',keeper:'Tania',
   intro:'কী লাগবে? Have a look. Everything here comes with a guarantee. Mine.',
   reply:'The courier desk pays extra for verified drops. Get the dispatch app, then ask any of us for a delivery.',
   stock:[
     ['dispatch','Courier app',380,'Earn 25% more on every delivery.'],
     ['scanner','Police scanner',550,'Shows the nearest pursuing patrol and its distance.'],
     ['dashcam','Dash camera',420,'Gain followers for close passes at speed.']
   ]},
  {kind:'garage',district:10,ahead:26.53,offset:7.61,name:'Mirpur Motors',bn:'মিরপুর মোটরস',color:'#fe8158',keeper:'Shuvo',
   intro:'কী খবর? The workshop is open. We work on your last parked ride.',
   reply:'Wet roads? Fit the rain tyres. If you want a clean run, wait for the metro crowd to go home.',
   stock:[
     ['repair','Workshop service',110,'Restore engine condition and acceleration.'],
     ['tune','Engine tune',550,'Quicker acceleration and a higher top speed.'],
     ['tyres','Monsoon tyres',260,'Keep full grip and braking power in rain.'],
     ['paint','Custom respray',220,'Choose a new finish for your ride.']
   ]}
]
export function shopSites(city){
  return sites.map(shop=>{
    const {x,z,yaw,edge}=city.spawn(shop.district)
    const dx=Math.cos(yaw),dz=-Math.sin(yaw)
    const X=x+dz*shop.ahead,Z=z-dx*shop.ahead
    const wall={x:X-dx*shop.offset,z:Z-dz*shop.offset}
    const door={x:wall.x+dx*1.87,z:wall.z+dz*1.87}
    const stop={x:X,z:Z,yaw,name:shop.name,shop:shop.kind}
    return {...shop,wall,door,stop,yaw:yaw+Math.PI/2,street:edge.name,area:city.district(stop)}
  })
}
export const finishes=[['Chilli',0xd12212],['Jade',0x007a64],['Pearl',0xf4f2e9],['Midnight',0x111826],['Cobalt',0x1e58de]]
export function newWallet(){
  return {cash:1250,contacts:2,rep:120,perks:[],drops:0}
}
export function loadWallet(raw){
  const state=newWallet()
  try{
    const saved=JSON.parse(raw)
    for(const key of ['cash','contacts','rep','drops'])
      if(Number.isSafeInteger(saved?.[key])&&saved[key]>=0)state[key]=saved[key]
    state.perks=['dispatch','scanner','dashcam'].filter(p=>Array.isArray(saved?.perks)&&saved.perks.includes(p))
  }catch{}
  return state
}
export function saveWallet({cash,contacts,rep,perks,drops}){
  return JSON.stringify({cash,contacts,rep,perks,drops})
}
export function unavailable(g,kind,id,ride){
  if(g.perks.includes(id))return 'Installed'
  if(kind==='garage'){
    if(!ride)return 'Park a vehicle outside first'
    if(id==='repair'&&!ride.damage)return 'No damage'
    if((id==='tune'||id==='repair')&&ride.type==='rickshaw')return 'Engine required'
    if(ride[id]===true)return 'Fitted'
    if(id==='paint'&&!ride.obj.userData.setPaint)return 'Finish unavailable'
  }
  if(id==='chai'&&g.health>=100)return 'Full health'
  return ''
}
export function purchase(g,shop,id,ride,paint=0){
  const item=shop.stock.find(s=>s[0]===id)
  if(!item)return {error:'Not in stock'}
  const [,name,cost]=item
  const reason=unavailable(g,shop.kind,id,ride)
  if(reason)return {error:reason}
  if(cost>g.cash)return {error:'Short by ৳'+(cost-g.cash)+'. Ask for a delivery job.'}
  if(shop.kind==='tech')g.perks.push(id)
  else if(shop.kind==='garage'){
    if(id==='repair')ride.damage=0
    else if(id==='paint'){
      if(!finishes[paint])return {error:'Choose a colour'}
      ride.obj.userData.setPaint(finishes[paint][1])
    }else ride[id]=true
  }else if(id==='contact')g.contacts++
  else {
    g.health=Math.min(100,g.health+({chai:15,singara:35,tehari:100})[id])
    if(id!=='chai')g.energyUntil=Math.max(g.energyUntil||0,g.time)+(id==='singara'?120:300)
  }
  g.cash-=cost
  return {name,cost}
}
export function deliveryOffer(g,shop){
  const a=shop.stop
  const dir=g.drops%2===0?1:-1
  const ahead=138+g.drops%4*35
  const end=g.city.nearest(a.x-dir*Math.sin(a.yaw)*ahead,a.z-dir*Math.cos(a.yaw)*ahead)
  const dest={x:end.x,z:end.z}
  const route=g.city.route(a,dest)
  const metres=Math.round(route.reduce((s,p,i)=>i?s+Math.hypot(p.x-route[i-1].x,p.z-route[i-1].z):s,0))
  if(!metres||metres>950)return null
  const pay=Math.round((200+metres*.8)*(g.perks.includes('dispatch')?1.25:1))
  return {dest,pay,metres,limit:Math.ceil(55+metres/4),name:end.edge.name||g.city.district(end),shop:shop.name}
}
