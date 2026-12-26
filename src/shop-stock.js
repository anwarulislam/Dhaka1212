import {newSupply,shelfList,sell} from './shop-economy.js'
import {branches} from './shop-branches.js'
import {goods,stalls} from './neighbourhood.js'

const sites=[
  {kind:'tea',district:0,name:'Haji Tea House',bn:'হাজী চা ঘর',color:'#ffad45',keeper:'Haji Karim',
   stock:[
     ['chai','Milk tea',20,'A little sugar and 15 health.'],
     ['singara','Hot singara',35,'Restore 35 health and sprint faster for 2 minutes.'],
     ['tehari','Beef tehari',160,'Full health and a 5-minute sprint boost.'],
     ['contact','Meet a local fixer',300,'One extra connection. Call with B to clear a pursuit.']
   ]},
  {kind:'tech',district:2,name:'Byte Bazaar',bn:'বাইট বাজার',color:'#52e9df',keeper:'Tania',
   stock:[
     ['dispatch','Courier app',380,'Earn 25% more on every delivery.'],
     ['scanner','Police scanner',550,'Shows the nearest pursuing patrol and its distance.'],
     ['dashcam','Dash camera',420,'Gain followers for close passes at speed.']
   ]},
  {kind:'garage',district:10,name:'Mirpur Motors',bn:'মিরপুর মোটরস',color:'#fe8158',keeper:'Shuvo',
   stock:[
     ['repair','Workshop service',110,'Restore engine condition and acceleration.'],
     ['tune','Engine tune',550,'Quicker acceleration and a higher top speed.'],
     ['tyres','Monsoon tyres',260,'Keep full grip and braking power in rain.'],
     ['paint','Custom respray',220,'Choose a new finish for your ride.'],
     ['wash','Hand wash',45,'Clear the mud and road dust.']
   ]},
  {kind:'pharmacy',district:3,name:'Shapla Pharmacy',bn:'শাপলা ফার্মেসি',color:'#64e4ac',keeper:'Farah',
   stock:[
    ['care','First aid',60,'Get patched up to full health.'],
    ['kit','Emergency kit',160,'Automatically restores 45 health below 35 HP. One use.'],
    ['saline','Oral saline',30,'A 90-second sprint boost.']
   ]},
  {kind:'books',district:6,name:'Boi Ghor',bn:'বইঘর',color:'#f5cc81',keeper:'Iqbal',
   stock:[
    ['atlas','Dhaka street atlas',190,'Extra route knowledge adds 30 seconds to each delivery.'],
    ['guide','Market handbook',250,'Unlock the regulars’ discount when you bargain.'],
    ['zine','Little magazine',70,'Share a local writer’s story for 30 followers.']
   ]},
  {kind:'tailor',district:14,name:'Rong Tailors',bn:'রং টেইলার্স',color:'#ffa3c2',keeper:'Maya',
   stock:[
    ['dye','Custom colour',145,'Dye your outerwear in the shade below. Saved per character.'],
    ['original','Original colours',0,'Restore your original look.'],
    ['lining','Reinforced lining',310,'Reduce the damage you take in street fights.']
   ]},
  {kind:'bakery',district:4,name:'Misti Bari',bn:'মিষ্টি বাড়ি',color:'#ff997c',keeper:'Sumi',
   stock:[
    ['rosh','Roshogolla',25,'A syrupy sweet for 20 health and 1 minute of sprint.'],
    ['doi','Mishti doi',70,'Recover 50 health and sprint faster for 3 minutes.'],
    ['gift','Box of sweets',110,'Bring a gift on your next delivery for a ৳200 tip.']
   ]},
  {kind:'gym',district:7,name:'Iron Club',bn:'আয়রন ক্লাব',color:'#dcf272',keeper:'Asif',
   stock:[
    ['wraps','Boxing wraps',325,'Add 20% impact to punches on foot.'],
    ['roadwork','Endurance training',385,'Permanently increase your sprint speed by 10%.'],
    ['shake','Banana shake',75,'Recover 30 health and sprint faster for 4 minutes.']
   ]},
  {kind:'hotel',district:23,name:'Hotel Padma',bn:'হোটেল পদ্মা',color:'#ccb1ff',keeper:'Rima',
   stock:[
    ['rest','Stay until morning',195,'Rest, restore full health and leave in daylight.'],
    ['dusk','Rest until sunset',145,'Recover to full health and leave at golden hour.'],
    ['night','Wait until night',90,'Leave after dark with a 2-minute sprint boost.']
   ]}
]
const keepers=[12,4,9,7,13,11,6,5,8]
// The catalogue keeps a chain's standard uniform and base prices. Local
// keepers have a stable name, face and dyed garment at each address.
const localNames=[
  ['Jamal','Farid','Arif','Mizan','Kabir','Naim','Amir','Zahid','Sohag','Selim','Anwar','Shahid','Kamal','Tariq','Anis'],
  ['Afia','Tithi','Sonia','Rina','Sadia','Rumi','Neela','Mim','Nusrat','Mahi','Shila','Faria','Rekha','Puja','Laboni']
]
const families=['Ali','Chowdhury','Sen','Rahman','Karim','Das','Khan','Haque','Ahmed','Sarker','Bose','Miah','Kabir','Hasan','Roy','Hossain','Saha','Aziz']
function localKeeper(i,district){
  const female=[4,6,7,8,11].includes(keepers[i])
  const actors=female?[4,6,7,8,11]:[3,5,9,10,12,13]
  const seed=district+i*30
  const name=localNames[+female][seed%15]+' '+families[Math.floor(seed/15)]
  const tint=[0x4d7c69,0xa25133,0x633b60,0x196381,0x8e3553,0x866633,0x315774][(district*13+i)%7]
  return {keeper:name,portraitId:actors[(district+i*3)%actors.length],tint}
}
const cache=new WeakMap()
export function shopSites(city){
  if(cache.has(city))return cache.get(city)
  const result=[]
  for(const [i,shop] of sites.entries()){
    for(const [kind,district,x,z,yaw,offset] of branches){
      if(kind!==shop.kind)continue
      const primary=shop.district===district,id=primary?kind:kind+'-'+district
      const along=d=>({x:x+Math.sin(yaw)*d,z:z+Math.cos(yaw)*d})
      const door=along(1.87),stop={...along(offset),yaw:yaw-Math.PI/2,name:shop.name,shop:id}
      const area=city.district(stop)
      const street=city.nearest(stop.x,stop.z).edge.name||area
      result.push({...shop,id,primary,district,wall:{x,z},keeperId:keepers[i],...(!primary&&localKeeper(i,district)),door,stop,yaw,street,area})
    }
  }
  result.sort((a,b)=>Number(b.primary)-Number(a.primary))
  cache.set(city,result)
  return result
}
export const swatches=[['Marigold',0xf29d0e],['Emerald',0x078262],['Ivory',0xf6e6cc],['Burgundy',0x891633],['Indigo',0x2d4286]]
// The tailor and New Market sell different dyes, including two indigos.
const outfitColors=new Set(swatches.map(([,color])=>color))
for(const key of stalls.fabric){
  const dye=goods[key][5]
  if(Number.isInteger(dye))outfitColors.add(dye)
}
export const finishes=[['Chilli',0xd12212],['Jade',0x007a64],['Pearl',0xf4f2e9],['Midnight',0x111826],['Cobalt',0x1e58de]]
export function newWallet(){
  return {cash:1250,contacts:2,rep:120,perks:[],drops:0}
}
export function loadWallet(raw,start=1250){
  const state={...newWallet(),cash:start}
  try{
    const saved=JSON.parse(raw)
    for(const key of ['cash','contacts','rep','drops'])
      if(Number.isSafeInteger(saved?.[key])&&saved[key]>=0)state[key]=saved[key]
    if(saved?.supply)state.supply=newSupply(saved.supply)
    if(Array.isArray(saved?.outfits))state.outfits=[0,1,2].map(i=>outfitColors.has(saved.outfits[i])?saved.outfits[i]:null)
    if(Array.isArray(saved?.visited))state.visited=[...new Set(saved.visited.filter(id=>typeof id==='string'&&/^[a-z]+(-[0-9]{1,2})?$/.test(id)))].slice(0,branches.length)
    state.perks=['dispatch','scanner','dashcam','kit','atlas','guide','gift','lining','roadwork','wraps'].filter(p=>Array.isArray(saved?.perks)&&saved.perks.includes(p))
  }catch{}
  return state
}
export function saveWallet({cash,contacts,rep,perks,drops,outfits,visited,ledger,supply}){
  return JSON.stringify({cash,contacts,rep,perks,drops,outfits,visited,ledger,supply})
}
export function unavailable(g,kind,id,ride){
  if(g.perks.includes(id))return kind==='tech'?'Installed':'Owned'
  if(id==='original'&&!g.outfits?.[g.persona])return 'Original'
  if(id==='care'&&g.health>=100)return 'Full health'
  if(kind==='garage'){
    if(!ride)return 'Park a vehicle outside first'
    if(id==='repair'&&!ride.damage)return 'No damage'
    if(id==='wash'&&!ride.dirt)return 'Already clean'
    if((id==='tune'||id==='repair')&&ride.type==='rickshaw')return 'Engine required'
    if(ride[id]===true)return 'Fitted'
    if(id==='paint'&&!ride.obj.userData.setPaint)return 'Finish unavailable'
  }
  if(id==='chai'&&g.health>=100)return 'Full health'
  return ''
}
export function purchase(g,shop,id,ride,paint=0,barter=false){
  const item=shelfList(g,shop,barter).find(s=>s[0]===id)
  if(!item)return {error:'Not in stock'}
  const [,name,cost,,stock]=item
  if(!stock.left)return {error:'Sold out · Delivery '+stock.delivery}
  const reason=unavailable(g,shop.kind,id,ride)
  if(reason)return {error:reason}
  if(cost>g.cash)return {error:'Short by ৳'+(cost-g.cash)+'. Ask for a delivery job.'}
  if(shop.kind==='tech'||['kit','atlas','guide','gift','wraps','roadwork','lining'].includes(id))g.perks.push(id)
  else if(id==='dye'||id==='original'){
    if(id==='dye'&&!swatches[paint])return {error:'Choose a colour'}
    const tint=id==='original'?null:swatches[paint][1]
    g.outfits??=[null,null,null]
    if(g.outfits[g.persona]===tint)return {error:'Already wearing that colour'}
    g.outfits[g.persona]=tint
  }else if(id==='zine')g.rep+=30
  else if(shop.kind==='hotel'){
    g.calendar?.skip(g.time,{rest:8,night:21,dusk:17.65}[id])
    g.settings.weather={rest:'Daylight',night:'Night',dusk:'Sunset'}[id]
    if(id==='night')g.energyUntil=Math.max(g.energyUntil||0,g.time)+120
    else g.health=100
  }
  else if(shop.kind==='garage'){
    if(id==='repair')ride.damage=0
    else if(id==='wash'){ride.dirt=0;ride.obj.userData.setDirt?.(0)}
    else if(id==='paint'){
      if(!finishes[paint])return {error:'Choose a colour'}
      ride.paint=finishes[paint][1];ride.obj.userData.setPaint(ride.paint)
    }else ride[id]=true
  }else if(id==='contact')g.contacts++
  else {
    const [health,boost]={chai:[15,0],singara:[35,120],tehari:[100,300],care:[100,0],saline:[0,90],rosh:[20,60],doi:[50,180],shake:[30,240]}[id]
    g.health=Math.min(100,g.health+health)
    if(boost)g.energyUntil=Math.max(g.energyUntil||0,g.time)+boost
  }
  sell(g,shop.id,id,cost)
  g.cash-=cost
  if(shop.kind==='garage')g.outings?.recordRide(ride)
  return {name,cost}
}
export function deliveryOffer(g,shop){
  const a=shop.stop
  const dir=g.drops%2===0?1:-1
  const ahead=138+g.drops%4*35
  // On a divided highway the first road across the median can require
  // a several-kilometre detour. Look for a reachable customer instead.
  for(const turn of [0,4,2,-2,1,-1,3,-3,null]){
    const angle=a.yaw+turn*Math.PI/4,d=turn===null?180:dir*ahead
    const end=g.city.nearest(a.x-Math.sin(angle)*d,a.z-Math.cos(angle)*d)
    const dest={x:end.x,z:end.z}
    const route=g.city.route(a,dest)
    const metres=Math.round(route.reduce((s,p,i)=>i?s+Math.hypot(p.x-route[i-1].x,p.z-route[i-1].z):s,0))
    if(metres<60||metres>950)continue
    const pay=Math.round((200+metres*.8)*(g.perks.includes('dispatch')?1.25:1))+(g.perks.includes('gift')?200:0)
    return {dest,pay,metres,limit:Math.ceil(55+metres/4)+(g.perks.includes('atlas')?30:0),name:end.edge.name||g.city.district(end),shop:shop.name}
  }
  return null
}
