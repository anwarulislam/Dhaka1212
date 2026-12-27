// Who lands at Shahjalal, when, and who comes out of which door. Everything
// here follows from the date alone, so the board, the people at the rail and
// a visit an hour later always agree. Times are minutes since the first day
// of the calendar (ordinal * 1440 + minute of the day).
//
// Every airline, flight number and passenger is invented. The cities and the
// habits are real: passengers of any flight leave by gate 1 or gate 2 after
// customs, winter fog holds the morning flights up or sends them to
// Chattogram, and before Eid everybody comes home at once. Terminal 3 has
// been open in part since 16 December 2026, with two arrivals a day, one from
// Bangkok and one from Singapore. Sources with dates are in the project notes.
import {schedule} from './dhaka-calendar.js'
import {rng} from './human-geometry.js'

const {floor,max,min,round,imul}=Math,day=1440
// Neighbouring days and flights must not throw nearly the same dice.
const stir=n=>{n=imul(n^n>>>16,0x45d9f3b);n=imul(n^n>>>16,0x45d9f3b);return (n^n>>>16)>>>0}
const airlines={
  KFL:{en:'Kashful Air',bn:'কাশফুল এয়ার',dye:0x2f7d63},
  DNG:{en:'Dingi Air',bn:'ডিঙি এয়ার',dye:0xc65a2c},
  SLT:{en:'Selat Air',bn:'সেলাত এয়ার',dye:0x1f5f9a},
  NKH:{en:'Nakhla Air',bn:'নাখলা এয়ার',dye:0x7a5a2a},
  PNT:{en:'Ponte Air',bn:'পোন্তে এয়ার',dye:0x7a2f45}
}
export const cities={
  dubai:['Dubai','দুবাই'],riyadh:['Riyadh','রিয়াদ'],doha:['Doha','দোহা'],kl:['Kuala Lumpur','কুয়ালালামপুর'],
  rome:['Rome','রোম'],kolkata:['Kolkata','কলকাতা'],ctg:['Chattogram','চট্টগ্রাম'],
  bangkok:['Bangkok','ব্যাংকক'],singapore:['Singapore','সিঙ্গাপুর'],jeddah:['Jeddah','জেদ্দা']
}
// Landing times of an ordinary day at Terminals 1 and 2. The night is over
// after two, and nothing lands again until the first Gulf flight before six.
const daily=[
  ['0:20','SLT 118','kl'],['1:10','NKH 583','dubai'],['1:55','NKH 507','riyadh'],
  ['5:25','NKH 571','doha'],['6:10','KFL 236','riyadh'],['6:55','KFL 214','dubai'],['7:35','DNG 392','kolkata'],
  ['8:15','DNG 101','ctg'],['8:50','NKH 585','dubai'],['9:40','SLT 112','kl'],['10:35','NKH 573','doha'],
  ['11:20','KFL 294','kolkata'],['12:10','DNG 105','ctg'],['13:05','NKH 509','riyadh'],['14:15','KFL 216','dubai'],
  ['15:00','DNG 394','kolkata'],['15:50','DNG 109','ctg'],['16:35','PNT 740','rome'],['17:15','NKH 575','doha'],
  ['17:50','SLT 114','kl'],['18:25','KFL 296','kolkata'],['19:00','NKH 587','dubai'],['19:35','KFL 238','riyadh'],
  ['20:10','DNG 113','ctg'],['20:30','SLT 116','kl'],['20:42','KFL 218','dubai'],['21:20','NKH 577','doha'],
  ['21:55','KFL 250','rome'],['22:30','NKH 511','riyadh'],['23:05','DNG 396','kolkata'],['23:40','NKH 589','dubai']
]
// Terminal 3 has two arrivals a day for now.
const third=[['18:05','KFL 388','bangkok'],['18:35','KFL 584','singapore']]
// Evening departures, for the farewells at the doors upstairs. The time is
// when the counters close, not when the aircraft leaves.
export const leaving=[
  ['17:20','KFL 213','dubai'],['18:40','SLT 113','kl'],['19:25','NKH 576','doha'],['20:15','KFL 235','riyadh'],
  ['21:05','PNT 741','rome'],['21:50','NKH 588','dubai'],['22:45','KFL 217','dubai'],['23:35','SLT 117','kl']
].map(([t,no,city])=>({at:minutes(t),no,city,airline:airlines[no.slice(0,3)]}))
function minutes(t){const [h,m]=t.split(':');return +h*60+ +m}

// Weight of each kind of party by route. `mother`, `child`, `couple`,
// `friends` and `elder` are met at the rail, see arrivals-scenes.js.
const gulf={mother:3.2,child:3,couple:1.6,taxi:1.8,shuttle:2,board:.5,friends:.6,elder:.5}
const mixed={mother:1.2,child:1.6,couple:1.6,friends:2.2,board:2,taxi:2,shuttle:1.4,elder:1.4}
const near={board:3,friends:1.8,taxi:2.2,shuttle:2.4,couple:1.4,elder:1.6,child:.8,mother:.6}
const mixes={dubai:gulf,riyadh:gulf,doha:gulf,kl:{...gulf,friends:1.6},jeddah:{elder:5,mother:2,couple:1,taxi:1},
  rome:mixed,bangkok:mixed,singapore:mixed,kolkata:near,ctg:near}
const wide=new Set(['dubai','riyadh','doha','kl','rome','jeddah','bangkok','singapore'])

const lunar=typeof Intl==='undefined'?null:new Intl.DateTimeFormat('en-u-ca-islamic-civil',{timeZone:'UTC',month:'numeric',day:'numeric'})
// The five weeks after Hajj bring the pilgrims home.
function hajjReturn(ord){
  if(!lunar)return false
  const parts=lunar.formatToParts(new Date(ord*86400000)),of=type=>+parts.find(v=>v.type===type).value
  const month=of('month'),dom=of('day')
  return month===12&&dom>=14||month===1&&dom<=18
}
const book=new Map()
export function dayOf(ord){
  let d=book.get(ord)
  if(!d){
    if(book.size>24)book.clear()
    const plain=schedule(ord*86400000)
    let eid=0
    for(let k=1;k<=6&&!eid;k++)if(schedule((ord+k)*86400000).eid)eid=k
    book.set(ord,d={...plain,ord,rush:!!eid||plain.eid,hajj:hajjReturn(ord)})
  }
  return d
}
// Hours of a winter morning in which the fog lies on the runway. They are the
// hours in which the game draws it, see world.js.
function fogOf(d){
  const depth=d.season==='Winter'?1:d.season==='Late autumn'?.4:0
  return depth?{depth,from:d.sunrise-105,to:d.sunrise+120+30*depth}:null
}

const flown=new Map()
// All flights that belong to one day, in the order in which they land.
export function flightsOf(ord,{fog=true,terminal=1}={}){
  const key=ord+'/'+fog+'/'+terminal
  let list=flown.get(key)
  if(list)return list
  if(flown.size>40)flown.clear()
  const d=dayOf(ord),mist=fog?fogOf(d):null,base=ord*day
  const rows=(terminal===3?third:daily).map(r=>[...r])
  if(terminal!==3){
    if(d.rush)rows.push(['3:05','KFL 818','dubai'],['16:05','NKH 815','riyadh'],['22:05','KFL 822','doha'])
    if(d.hajj)rows.push(['4:35','KFL 902','jeddah'],['12:40','KFL 906','jeddah'],['18:45','KFL 910','jeddah'])
  }
  let held=0
  list=rows.map(([t,no,city],i)=>{
    const seed=stir(ord*131+i*17+(terminal===3?7:0)),dice=rng(seed),sched=minutes(t),f={
      id:ord+':'+no,no,city,airline:airlines[no.slice(0,3)],terminal,sched:base+sched,belt:1+(i*3+ord)%8,seed,why:null}
    // A few minutes early or late. One in ten is really late.
    let late=round(-7+dice()*17)
    if(dice()<.1&&terminal!==3){late=25+round(dice()*40);f.why='late'}
    for(const [a,b] of d.showers)if(sched>=a-4&&sched<b){late+=12+round(dice()*14);f.why??='rain'}
    f.land=f.sched+late
    return f
  })
  if(mist)for(const f of [...list].sort((a,b)=>a.sched-b.sched)){
    const m=f.sched-base
    if(m<mist.from||m>=mist.to)continue
    // In a light mist only the worst hour is lost.
    if(mist.depth<1&&(m<mist.from+60||m>mist.to-60))continue
    f.why='fog'
    // One of them has already gone to Chattogram and comes back at noon.
    f.away=held===1&&mist.depth===1
    f.land=base+mist.to+(f.away?125:8+held*11)
    f.gone=f.sched+12;held++
  }
  list.sort((a,b)=>a.land-b.land)
  flown.set(key,list)
  return list
}
// The flights around a moment, for the board and for whoever is waiting.
export function around(now,{before=100,after=600,...rest}={}){
  const ord=floor(now/day),list=[]
  for(let k=-1;k<=1;k++)for(const f of flightsOf(ord+k,rest))if(f.land>now-before&&f.sched<now+after)list.push(f)
  return list.sort((a,b)=>a.land-b.land||a.sched-b.sched)
}

export const firstOut=12,lastOut=50                    // minutes after landing
const time=m=>{m=((round(m)%day)+day)%day;return String(floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
export {time as clockTime}
export const digits=text=>String(text).replace(/\d/g,c=>'০১২৩৪৫৬৭৮৯'[c])
// The same moment as somebody says it: 20:42 is রাত ৮টা ৪২ মিনিটে.
export function saidTime(t){
  const m=((round(t)%day)+day)%day,h=floor(m/60),n=m%60
  return (h<4?'রাত':h<6?'ভোর':h<12?'সকাল':h<15?'দুপুর':h<18?'বিকেল':h<20?'সন্ধ্যা':'রাত')+' '+digits(h%12||12)+(n?'টা '+digits(n)+' মিনিটে':'টায়')
}

// What the board says about a flight at this moment.
export function status(f,now){
  const since=now-f.land,late=f.land-f.sched
  if(since>=lastOut+8)return {key:'closed',bn:'শেষ',en:'CLOSED'}
  if(since>=firstOut)return {key:'out',bn:'বের হচ্ছেন',en:'COMING OUT'}
  if(since>=6)return {key:'belt',bn:'বেল্ট '+digits(f.belt),en:'BELT '+f.belt}
  if(since>=0)return {key:'landed',bn:'নেমেছে '+digits(time(f.land)),en:'LANDED '+time(f.land)}
  if(f.away&&now>=f.gone)return {key:'away',bn:'কুয়াশা · চট্টগ্রামে নেমেছে',en:'FOG · DIVERTED CTG'}
  // Nobody knows about a delay before it is due to be known.
  if(late>=15&&now>=f.sched-(f.why==='fog'?50:75))return f.why==='fog'
    ?{key:'late',bn:'কুয়াশায় বিলম্ব',en:'DELAYED · FOG'}
    :{key:'late',bn:'বিলম্ব '+digits(time(f.land)),en:'DELAYED '+time(f.land)}
  if(-since<=20)return {key:'soon',bn:'নামছে',en:'LANDING'}
  return {key:'time',bn:'সময়মতো',en:'ON TIME'}
}

// The rows of a board: in the order in which they are due, as far as anybody
// can know. A delay that nobody has heard of yet does not show by its place.
export function listed(now,count,options){
  const due=f=>now>=f.land||['late','away'].includes(status(f,now).key)?f.land:f.sched
  return around(now,{before:lastOut+12,after:420,...options}).filter(f=>status(f,now).key!=='closed').sort((a,b)=>due(a)-due(b)||a.sched-b.sched).slice(0,min(count,options?.rows||count))
}

// The parties of one flight who come out at one door, in order. `at` is the
// minute in which they pass customs, `come` the minute from which somebody
// stands at the rail for them.
const cast=new Map()
export function partiesOf(f,door){
  const key=f.id+'/'+f.land+'/'+door
  let list=cast.get(key)
  if(list)return list
  if(cast.size>60)cast.clear()
  const dice=rng(stir(f.seed+door*101)),d=dayOf(floor(f.sched/day)),mix=mixes[f.city]
  const total=Object.values(mix).reduce((a,b)=>a+b,0),n=round((wide.has(f.city)?9:6)*(d.rush?1.35:1)+dice()*1.6)
  const kinds=[]
  // Two of a kind in a row look like a copy, so throw again.
  for(let i=0;i<n;i++)for(let k=0;k<4;k++){
    let x=dice()*total,kind
    for(const [name,w] of Object.entries(mix))if((x-=w)<=0){kind=name;break}
    kind??='mother';kinds[i]=kind
    if(kind!==kinds[i-1]&&kind!==kinds[i-2])break
  }
  // Light luggage is first through the door, the crew leaves in between.
  const rank={board:0,friends:.6,shuttle:1,couple:1.4,mother:1.8,child:2,taxi:2.2,elder:2.6}
  kinds.sort((a,b)=>rank[a]-rank[b]+(dice()-.5)*2.6)
  if(wide.has(f.city)&&door===1+f.belt%2)kinds.splice(min(3,kinds.length),0,'crew')
  let at=f.land+firstOut+dice()*3
  list=kinds.map((kind,i)=>{
    // Thick at first, then stragglers.
    if(i)at+=i<kinds.length*.6?1.6+dice()*1.8:3.4+dice()*4.6
    const seed=floor(dice()*1e6),due=min(f.sched,f.land)+firstOut
    return {id:key+'/'+i,flight:f,door,kind,at:min(at,f.land+lastOut),come:max(due,f.land-190)-14-dice()*(d.rush?52:36)-i,seed}
  })
  // In between walk those for whom nobody has come, most of them right at the
  // start. They make a wave of it.
  for(let i=0,m=round(n*1.15);i<m;i++){
    const at=f.land+firstOut+1+27*dice()**1.55
    list.push({id:key+'/+'+i,flight:f,door,kind:'solo',at,come:at-5,seed:floor(dice()*1e6)})
  }
  list.sort((a,b)=>a.at-b.at)
  cast.set(key,list)
  return list
}
// Everybody who may stand or walk at one door at this moment. Whoever left
// long ago or has not come yet is not in the list.
export function present(now,door,{life=48,...rest}={}){
  const list=[]
  for(const f of around(now,{before:lastOut+life,after:260,...rest}))
    for(const p of partiesOf(f,door))if(now>=p.come&&now<p.at+life)list.push(p)
  return list.sort((a,b)=>a.at-b.at)
}
// The next time somebody comes out: now, or the start of the next wave.
export function nextWave(now,rest){
  for(const f of around(now,{before:lastOut,after:900,...rest}))if(now<f.land+lastOut-12)return {flight:f,from:max(now,f.land+firstOut),on:now>=f.land+firstOut}
  return null
}
export const absolute=clock=>clock.ordinal*day+clock.minute
