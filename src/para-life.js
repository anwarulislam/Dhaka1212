// Durable free-roam state. Money, possessions and memories are serialized in
// one wallet write. A resident belongs to a pavement, not to a pooled rig.
export const trades=[
  ['tong','চায়ের দোকান','Tea stall',310,9,24,6,23,'tea'],
  ['kitchen','ভাতের হোটেল','Rice hotel',1150,45,99,7,23,'bakery'],
  ['garage','মোটর ওয়ার্কস','Garage',2350,85,177,8,20,'garage'],
  ['cloth','গার্মেন্টস','Garment workshop',3700,127,254,7,19,'tailor'],
  ['ghat','নদী বাণিজ্য','River freight',5100,190,349,5,18,'books'],
  ['dairy','দুধের খামার','Dairy farm',750,26,58,5,18,'tea'],
  ['dispatch','কুরিয়ার','Courier company',840,32,79,6,22,'tech'],
  ['autos','গাড়ির হাট','Used car lot',6500,255,435,10,21,'garage']
]
export const food=[
  ['chai','দুধ চা','Milk tea',20,15,36],
  ['singara','শিঙাড়া','Singara',35,35,120],
  ['fuchka','ফুচকা','Fuchka',55,45,150],
  ['tehari','তেহারি','Tehari',145,100,300]
]
export const jobs=[
  ['bike','Pathao-style bike fares','Motorbike',95,'Passenger'],
  ['sedan','Private hire','Car',155,'Passenger'],
  ['cng','CNG meter','CNG',113,'Passenger'],
  ['rickshaw','Rickshaw fare','Rickshaw',78,'Passenger'],
  ['bus','Local bus shift','Bus',250,'Commuters'],
  ['food','Lunch deliveries','Any ride or on foot',85,'Meal'],
  ['pickup','Airport pickup','Sedan or CNG',270,'Traveller'],
  ['beat','Neighbourhood patrol','Any ride or on foot',175,'Patrol']
]
export const int=(n,max=1e8)=>Number.isSafeInteger(n)&&n>=0?Math.min(max,n):0
const text=(s,n=70)=>typeof s==='string'?s.replace(/[<>]/g,'').slice(0,n):''
const pairs=(o,limit)=>Object.entries(o&&typeof o==='object'?o:{}).filter(([k,v])=>v&&typeof v==='object'&&/^[\w.-]{1,60}$/.test(k)&&!(k in Object.prototype)).slice(-limit)
import {readGames} from './city-games-state.js'
import {streetTrades} from './street-districts.js'
import {readSleeve} from './sleeve-story.js'
import {newPoth} from './poth-state.js'
import {readLane} from './lane-story.js'
import {readMeeting} from './meeting-state.js'
import {readRegulars} from './fare-state.js'
import {newMoholla} from './moholla-state.js'
import {readLiving} from './living-state.js'
import {aliases,personName} from './people-names.js'
export function newLedger(raw={}){
  if(!raw||typeof raw!=='object')raw={}
  const state={bank:int(raw.bank),book:{},impound:{},merchants:{},zones:{},units:{},ratings:int(raw.ratings),fares:int(raw.fares),wheelie:int(raw.wheelie),
    log:[],inbox:[],press:[],lastDay:int(raw.lastDay),lastMinute:int(raw.lastMinute,1439),events:{},lease:{},loyalty:int(raw.loyalty),injury:int(raw.injury,3)}
  for(const [key,p] of pairs(raw.book,480)){
    const id=int(p.id,10)
    state.book[key]={id,key,alias:int(p.alias,aliases),heroes:int(p.heroes,7),gossip:int(p.gossip),trade:Object.hasOwn(streetTrades,p.trade)?p.trade:null,bond:int(p.bond,9),offence:['hit','tease'].includes(p.offence)?p.offence:null,
      helped:!!p.helped,greeted:!!p.greeted,day:int(p.day),sent:int(p.sent),last:text(p.last,24),area:text(p.area),
      met:int(p.met),favour:int(p.favour),teas:int(p.teas,99),missed:p.missed===true,anchor:Number.isFinite(p.anchor?.x)&&Number.isFinite(p.anchor?.z)?{x:p.anchor.x,z:p.anchor.z}:null}
  }
  trimBook(state.book,raw.moholla?.guest,raw.meeting?.key)
  state.meeting=readMeeting(raw.meeting,state.book)
  for(const [k,v] of pairs(raw.impound,8))if(['bike','rickshaw','sedan','cng','bus'].includes(k))state.impound[k]={day:int(v.day),fine:int(v.fine,5000)}
  for(const [k,v] of pairs(raw.merchants,300))state.merchants[k]={orders:int(v.orders),day:int(v.day),bad:int(v.bad),spent:int(v.spent)}
  for(const [k,v] of pairs(raw.zones,96))state.zones[k]={good:int(v.good,99),bad:int(v.bad,99),day:int(v.day)}
  for(const [k,v] of pairs(raw.units,trades.length))if(trades.some(t=>t[0]===k)){
    state.units[k]={till:int(v.till),stock:int(v.stock,48),staff:int(v.staff,3),last:int(v.last),sold:int(v.sold),level:int(v.level,3)||1}
  }
  for(const k of ['chawk','gulshan','newmarket','dhanmondi'])if(raw.lease?.[k])state.lease[k]=int(raw.lease[k])
  for(const k of ['log','inbox','press'])if(Array.isArray(raw[k]))state[k]=raw[k].slice(0,24).map(x=>text(x,185)).filter(Boolean)
  for(const [k,v] of pairs(raw.events,40))state.events[k]={day:int(v.day),score:int(v.score)}
  state.games=readGames(raw.games)
  state.completed=Array.isArray(raw.completed)?[...new Set(raw.completed.filter(id=>['kite','umpire','paint','concert','fish','bus','eid','pickup','shortcut','party'].includes(id)))]:[]
  state.boxes={stock:int(raw.boxes?.stock,6),sold:int(raw.boxes?.sold,6),day:int(raw.boxes?.day)}
  state.sleeve=readSleeve(raw.sleeve)
  state.poth=newPoth(raw.poth)
  state.lane=readLane(raw.lane)
  state.regulars=readRegulars(raw.regulars,state.lastDay?state.lastDay*1440+state.lastMinute:0)
  state.moholla=newMoholla(raw.moholla)
  state.living=readLiving(raw.living)
  state.damage={}
  for(const [k,v] of pairs(raw.damage,120))if(/^fruit-\d{1,6}-\d{1,4}$/.test(k))state.damage[k]={day:int(v.day)}
  return state
}
export function remember(array,line){
  array.unshift(text(line,185));if(array.length>24)array.length=24
}
export const hourOf=clock=>clock.ordinal*24+clock.hour
export const regionKey=area=>String(area).replace(/[^A-Za-z0-9]/g,'').slice(0,40)||'Dhaka'
export function personKey(m){
  const p=m.path
  return [m.id,p.edgeId??Math.round(p.x),p.edgeId==null?Math.round(p.z):p.side||0].join('.')
}
export function restorePerson(state,m){
  const p=state.book[personKey(m)]
  if(p){
    for(const field of ['greeted','helped','offence','heroes','gossip'])m[field]=p[field]
    Object.assign(m,personName(p.id,p.alias),{alias:p.alias||0})
  }
  return p
}
// The phone keeps 160 street contacts. Forget the oldest passing hello
// first, so an afternoon of greetings can't push out a close friend.
const limit=160
const weight=p=>(p.bond||0)+(p.helped?3:0)+(p.offence?1:0)
export function trimBook(book,...keep){
  const all=Object.keys(book)
  for(let extra=all.length-limit;extra>0;extra--){
    let drop
    for(const key of Object.keys(book))if(!keep.includes(key)&&(!drop||weight(book[key])<weight(book[drop])))drop=key
    delete book[drop]
  }
}
export function recordPerson(state,m,event,clock,area,pos){
  const day=clock.ordinal,key=personKey(m),data=state.book
  const r=data[key]||{key,id:m.id,alias:m.alias||0,bond:0,met:0,sent:0,favour:0}
  if(event==='hello'&&r.met!==day){r.met=day;r.bond++}
  if(event==='help')r.bond+=3
  if(event==='tease')r.bond--
  if(event==='hit')r.bond-=3
  // A sincere apology can repair one lost point. It cannot turn a
  // stranger into a friend or reduce a close friendship to two points.
  const repaired=event==='apology'&&!m.offence?r.offence:null
  if(repaired&&r.bond>0)r.bond++
  r.bond=Math.max(0,Math.min(9,r.bond))
  Object.assign(r,{heroes:m.heroes||0,gossip:m.gossip||0,trade:m.area||null,greeted:m.greeted,helped:m.helped,offence:m.offence,day,last:event,area,anchor:{x:pos.x,z:pos.z}})
  delete data[key];data[key]=r
  trimBook(data,key,state.moholla?.guest,state.meeting?.key)
  const zone=state.zones[regionKey(area)]??={good:0,bad:0,day}
  if(event==='help')zone.good=Math.min(99,zone.good+2)
  if(event==='hit')zone.bad=Math.min(99,zone.bad+2)
  if(repaired==='hit')zone.bad=Math.max(0,zone.bad-1)
  zone.day=day
  return r
}
export const bondName=p=>p?.offence?'Upset':p?.bond>=6?'Close friend':p?.bond>=3?'Friend':p?.bond?'Neighbour':'New face'
// Work shifts are staggered by street and occupation. A night nurse keeps
// different hours to a day student even when they share a sidewalk.
export function routine(id,seed,clock,start){
  const shift=start??[8,9,11,15,6,9,5,14,20,10,8][id],hour=(clock.minute/60-shift+24+(seed%9-4)*.095)%24
  if(hour<3.5)return 'On shift'
  if(hour<4.4)return clock.ramadan&&clock.minute<clock.sunset?'Taking a break':'Meal break'
  if(hour<8)return 'On shift'
  if(hour<9.5)return 'Going home'
  if(hour<11)return 'Shopping'
  if(hour<14)return 'Meeting friends'
  if(hour<22.4)return 'At home'
  return 'Commuting'
}
export function unitRate(trade,clock){
  const [id,,,cost,base,retail]=trade
  const factor=1+.12*Math.sin((clock.ordinal*7+id.length)*.9)+.08*Math.cos(clock.hour*.44+base)
  const peak=clock.eid||clock.boishakh||clock.ramadan&&clock.minute>=clock.sunset-70
  return {cost,buy:Math.max(1,Math.round(base*factor)),sell:Math.round(retail*(peak?1.28:clock.rain&&id==='tong'?1.18:1)),wage:Math.ceil(base*.69)}
}
export function settle(state,clock){
  let changed=false
  const now=hourOf(clock)
  for(const t of trades){
    const b=state.units[t[0]]
    if(!b||now<=b.last)continue
    // Catch up at most a week's staffed shifts. No browser-open reward.
    for(let i=Math.max(b.last+1,now-167);i<=now&&b.stock;i++){
      const hour=i%24
      if(hour<t[6]||hour>=t[7])continue
      const {sell,wage}=unitRate(t,{...clock,hour,ordinal:Math.floor(i/24),minute:hour*60})
      const rush=hour===8||hour===13||hour===18||clock.eid
      const qty=Math.min(b.stock,b.level+b.staff+(rush?1:0))
      b.stock-=qty;b.sold+=qty
      b.till=Math.min(1e8,b.till+Math.max(0,qty*sell-b.staff*wage-Math.ceil(t[4]*.4)))
    }
    b.last=now;changed=true
  }
  return changed
}
export function transact(g,op,id){
  const state=g.ledger,clock=g.clock
  const t=trades.find(t=>t[0]===id),b=state.units[id]
  if(!t||!clock)return 'Unavailable'
  settle(state,clock)
  const {cost,buy}=unitRate(t,clock)
  if(op==='withdraw'){
    if(!b?.till)return 'No takings yet'
    const n=b.till;b.till=0;g.cash+=n;remember(state.log,'+৳'+n+' · '+t[2]);return 'Collected ৳'+n
  }
  const qty=b?Math.min(8,16*b.level-b.stock):0
  let charge
  if(op==='open'&&!b)charge=cost
  else if(op==='stock'&&qty>0)charge=qty*buy
  else if(op==='hire'&&b?.staff<3)charge=buy*5
  else if(op==='expand'&&b?.level<3)charge=b.level*cost
  else return 'Unavailable'
  if(g.cash<charge)return 'Short by ৳'+(charge-g.cash)
  g.cash-=charge
  if(op==='open')state.units[id]={last:hourOf(clock),staff:0,level:1,till:0,stock:8,sold:0}
  else if(op==='stock')b.stock+=qty
  else if(op==='hire')b.staff++
  else if(op==='expand')b.level++
  remember(state.log,'−৳'+charge+' · '+t[2]+' · '+op)
  return t[2]+' · '+({open:'Opened',stock:'Restocked',hire:'Staff hired',expand:'New branch opened'})[op]
}
export function bank(g,op,n){
  const s=g.ledger
  if(!['payin','payout'].includes(op)||!Number.isSafeInteger(n)||n<1||n>1e7)return false
  const change=op==='payin'?n:-n
  if(g.cash<change||s.bank+change<0)return false
  g.cash-=change;s.bank+=change
  remember(s.log,(change>0?'+':'−')+'৳'+n+' · '+(change>0?'Deposit':'Withdrawal')+' · '+g.clock.stamp)
  return true
}
