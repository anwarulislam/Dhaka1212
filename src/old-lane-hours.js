// When the old lanes wake up, work, close and celebrate. Everything here is a
// function of the game clock, so nothing has to be saved or caught up on.
//
// From sources (links and dates in the notes of this task): Shankhari Bazar
// stirs at about half past ten, is in full swing at eleven and stays open
// until midnight or later before Durga Puja; its cutters work from dawn to
// dusk; Friday is the weekly closed day of Shankhari Bazar, Tatibazar and
// Chawk; the conch workshops stop for some days at Bishwakarma Puja; the kite
// shops are busiest before Shakrain. Not found, so made up: the opening hours
// of Tatibazar and Chawk, and that both keep open on Fridays before Eid.
import {schedule} from './dhaka-calendar.js'

const {floor,max,min,round,sin}=Math,day=86400000
const noise=n=>{const x=sin(n*127.1+311.7)*43758.5453;return x-floor(x)}
export const date=(y,m,d)=>Date.UTC(y,m-1,d)/day

// The game's own calendar knows the two Eids, Ramadan and Boishakh. These are
// the published dates of the pujas; the ones of 2027 and later are forecasts.
export const pujas=[
  {id:'saraswati',bn:'সরস্বতীপূজা',en:'Saraswati Puja',from:date(2026,1,23),to:date(2026,1,23),rush:5},
  {id:'durga',bn:'দুর্গাপূজা',en:'Durga Puja',from:date(2026,10,16),to:date(2026,10,21),rush:14},
  {id:'saraswati',bn:'সরস্বতীপূজা',en:'Saraswati Puja',from:date(2027,2,11),to:date(2027,2,11),rush:5},
  {id:'durga',bn:'দুর্গাপূজা',en:'Durga Puja',from:date(2027,10,5),to:date(2027,10,9),rush:14},
  {id:'saraswati',bn:'সরস্বতীপূজা',en:'Saraswati Puja',from:date(2028,1,31),to:date(2028,1,31),rush:5}
]
// Fixed days of the solar year: month, first and last day.
const yearly=[
  {id:'shakrain',bn:'সাকরাইন',en:'Shakrain',month:0,from:14,to:14,rush:12},
  {id:'bishwakarma',bn:'বিশ্বকর্মাপূজা',en:'Bishwakarma Puja',month:8,from:17,to:19,rush:0}
]
const days=new Map()
// What kind of day it is: a puja or its rush, and how far away Eid is.
export function dayOf(clock){
  const n=clock.ordinal
  let d=days.get(n)
  if(!d){
    let feast=null
    for(const p of pujas)if(n>=p.from-p.rush&&n<=p.to)feast={...p,on:n>=p.from,left:max(0,p.from-n)}
    const t=new Date(n*day)
    for(const p of yearly)for(const y of [t.getUTCFullYear(),t.getUTCFullYear()+1]){
      const from=Date.UTC(y,p.month,p.from)/day,to=Date.UTC(y,p.month,p.to)/day
      if(!feast&&n>=from-p.rush&&n<=to)feast={...p,from,to,on:n>=from,left:max(0,from-n)}
    }
    let eidIn=Infinity
    for(let k=0;k<=12&&eidIn===Infinity;k++)if(schedule((n+k)*day).eid)eidIn=k
    if(days.size>8)days.clear()
    days.set(n,d={feast,eidIn})
  }
  // The festival a player chose in the settings counts like the real one.
  return {...d,friday:!!clock.friday,eid:!!clock.eid,ramadan:!!clock.ramadan,eidSoon:!clock.eid&&(d.eidIn>0&&d.eidIn<=10)}
}

// Minutes of the day: when the first shutter goes up, how long it takes until
// the last one has followed, and when they come down again.
export const hours={
  shankhari:{shops:[630,1295],up:35,down:40,craft:[430,1175]},
  'tatibazar-lane':{shops:[585,1270],up:50,down:45,craft:[555,1290]},
  'chawk-lane':{shops:[570,1195],up:50,down:45,craft:[570,1195]}
}
export const teaHours=[380,1385],cartHours=[900,1230]     // 6:20–23:05 and 15:00–20:30
// In Ramadan nobody sits down for tea before sunset, but longer after it.
const teaEnds=clock=>clock.ramadan?1425:teaHours[1]
export const teaOpen=clock=>clock.minute>=(clock.ramadan?(clock.sunset||1080)+4:teaHours[0])&&clock.minute<teaEnds(clock)
const daily={grocer:[395,1385],bakery:[350,1330]}
const crafts=new Set(['smith','die','melt','polish','conch'])

// The span in which one shop is open today, or null. `i` is its place in the
// row and `n` the number of shops.
export function spanOf(place,shop,i,n,clock,today=dayOf(clock)){
  const {feast,friday,eid,ramadan,eidSoon}=today,jitter=k=>6*noise(i*7.3+clock.ordinal*.37+k)
  if(daily[shop.trade]){const [a,b]=daily[shop.trade];return [(eid?540:a)+jitter(1),b+jitter(2)]}
  if(eid)return null
  const puja=place==='shankhari'&&feast,h=hours[place],conch=shop.trade==='conch',craft=crafts.has(shop.trade)
  if(friday&&!(eidSoon&&place!=='shankhari')&&!(puja&&feast.id==='durga'))return null
  if(puja&&conch&&feast.on&&feast.id!=='shakrain'&&feast.id!=='saraswati')return null
  let [from,to]=conch?h.craft:h.shops
  if(!conch&&craft&&place==='tatibazar-lane')[from,to]=h.craft
  if(puja&&feast.id==='durga'&&!conch)to=1430
  if((ramadan||eidSoon)&&place!=='shankhari')to=eidSoon?1425:1330
  // Not in the order of the row, or it would look like a wave.
  const order=(k)=>((i*(k?5:3)+(k?2:clock.ordinal%3))%n)/max(1,n-1)
  const a=from+(conch?9:h.up)*order(0)+jitter(3),b=to+(conch?14:h.down)*order(1)+jitter(4)
  return [clock.hartal&&i%2?max(a,905+jitter(5)):a,min(b,1438)]
}
export const isOpen=(span,minute)=>!!span&&minute>=span[0]&&minute<span[1]
export const isWork=trade=>crafts.has(trade)

// How full it is by the hour, before weather and holidays.
const curve=[[0,.05],[290,.05],[345,.16],[405,.42],[470,.56],[520,.5],[600,.72],[660,1],[800,1],[850,.86],[930,1],[1230,1],[1290,.72],[1340,.4],[1385,.16],[1440,.07]]
export function bustle(minute){
  for(let i=1;i<curve.length;i++)if(minute<=curve[i][0]){
    const [a,x]=curve[i-1],[b,y]=curve[i]
    return x+(y-x)*(minute-a)/(b-a)
  }
  return curve[0][1]
}
// How many people walk the place, and what they came for.
export function crowdFor(place,clock,quality,today=dayOf(clock)){
  const few=quality==='Performance',m=clock.minute,{feast,friday,eid,eidSoon}=today
  let k=bustle(m)
  const closed=friday&&!(eidSoon&&place!=='shankhari')||eid
  if(closed)k*=m<840?.34:.55
  if(place==='shankhari'&&feast&&feast.id!=='bishwakarma')k=min(1.3,k*1.3+(feast.on||feast.id==='durga'?(m>1200?.35:0):0))
  if(eidSoon&&place!=='shankhari')k=min(1.3,k*1.3)
  if(clock.rain)k*=.5
  const most=few?20:40,walkers=max(m<300||m>1400?(few?1:2):few?2:4,round(most*k))
  // Fridays and holidays have no school.
  const school=!friday&&!eid&&!clock.rain&&(m>=415&&m<485||m>=715&&m<775||m>=1015&&m<1055)
  return {walkers,school,tiffin:!friday&&!eid&&!today.ramadan&&m>=705&&m<850,porters:!closed&&m>=420&&m<1230,shoppers:!closed&&m>=640&&m<1290,
    worship:place==='shankhari'&&(m>=380&&m<560||m>=1040&&m<1230),guard:m>=1385||m<290}
}

const clockText=m=>{m=((round(m/15)*15)%1440+1440)%1440;return String(floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
// One line about what is going on, for the activity menu.
export function statusOf(place,shops,clock){
  const today=dayOf(clock),m=clock.minute,n=shops.length,spans=shops.map((s,i)=>[s,spanOf(place,s,i,n,clock,today)])
  const work=spans.filter(([s,q])=>isOpen(q,m)&&crafts.has(s.trade)),open=spans.filter(([s,q])=>isOpen(q,m)&&!crafts.has(s.trade)&&!daily[s.trade])
  const until=list=>clockText(max(...list.map(([,q])=>q[1]))),{feast}=today
  const next=spans.filter(([s,q])=>q&&!daily[s.trade]&&q[0]>m).map(([,q])=>q[0]).sort((a,b)=>a-b)[0]
  const tea=place==='tatibazar-lane'&&teaOpen(clock)
  if(place==='shankhari'){
    if(feast&&feast.id!=='bishwakarma'&&open.length)return {tag:'Now',info:feast.on?feast.bn+' · '+feast.en+' in the lane':feast.bn+' · '+(feast.left===1?'one day':feast.left+' days')+' to '+feast.en}
    if(work.length)return {tag:'Now',info:'Shell cutters at work until '+until(work)}
    if(open.length)return {tag:'Now',info:'Bangles, brass and kites until '+until(open)}
  }
  if(place==='tatibazar-lane'){
    if(work.length>2)return {tag:'Now',info:'Goldsmiths’ hammers until '+until(work)+(tea?', tea in the corner':'')}
    if(tea)return {tag:'Now',info:'Tea on the bench until '+clockText(teaEnds(clock))}
  }
  if(place==='chawk-lane'){
    if(m>=cartHours[0]&&m<cartHours[1]&&!clock.ramadan&&!today.eid)return {tag:'Now',info:open.length?'Bales in, bales out, and ঘুগনি at the corner':'ঘুগনি at the corner until '+clockText(cartHours[1])}
    if(open.length)return {tag:'Now',info:'Bales in, bales out until '+until(open)}
  }
  if(today.eid)return {tag:'Eid',info:'Shutters down for the holiday'}
  if(today.friday&&next===undefined)return {tag:'Closed',info:'Friday, the shutters stay down'}
  return next===undefined?{tag:'Closed',info:'The shutters are down for the night'}:{tag:clockText(next),info:'The first shutters go up at '+clockText(next)}
}
