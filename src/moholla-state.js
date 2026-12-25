// Per-save local progress. Existing homes, cash, business stock, wages,
// vehicle condition and street acquaintances keep their original owners.
export const homesAt={
  chawk:{stove:[-3.09,2.22],wash:[6.66,5.28],table:[.21,4.38],level:7.2},
  dhanmondi:{stove:[-6.5,-7.38],wash:[8.62,4.01],table:[-4.56,4.51],level:19.2},
  newmarket:{stove:[-6.5,-7.38],wash:[8.62,4.01],table:[-4.56,4.51],level:19.2},
  gulshan:{stove:[-9.5,-9.11],wash:[-11.96,-3.55],table:[2.7,9.43],level:38.4}
}
export const neighbours=[
  {id:'mili',name:'Mili',bn:'মিলি',work:'Architect, 27',model:7,
    line:'চলো, পুরান ঢাকার বারান্দাগুলো আঁকি।',plan:'Sketch the old balconies',answer:'আমি রঙ পেন্সিল নিয়ে আসব।'},
  {id:'sami',name:'Sami',bn:'সামি',work:'Florist, 29',model:6,
    line:'একদিন ছাদের বাগানটা দেখাবে?',plan:'Plan a rooftop garden',answer:'তোমার জন্য বেলি ফুলের চারা রেখেছি।'},
  {id:'farah',name:'Farah',bn:'ফারাহ',work:'Editor, 26',model:8,
    line:'তোমার পছন্দের একটা বই এনেছ?',plan:'Swap poetry books',answer:'পরেরবার জীবনানন্দ পড়ব একসাথে।'}
]
export const employees={
  tong:[['রফিক','Rafik','Tea maker',3],['ময়না','Moyna','Counter',4],['সেলিম','Selim','Runner',9]],
  kitchen:[['রুবি','Ruby','Head cook',7],['সুমন','Sumon','Sous chef',12],['রোজি','Rozy','Server',8]]
}
export const courses=[
  ['Street design','A shaded arcade keeps a walkway cooler. A blank wall offers little shade at noon.','Which frontage shades walkers?','An arcade','A blank wall',0],
  ['Water and the city','A planted courtyard lets rain soak into soil. Sealed paving sends it into the drain.','Which surface absorbs rain?','Sealed paving','Garden soil',1],
  ['Running a kitchen','Profit is sales less costs. Four teas at ৳25 bring in ৳100. Supplies cost ৳60.','What profit is left?','৳40','৳100',0]
]
export const upgrades=[
  ['Excavate the plot',680],['Lay the brick walls',460],['Fit out the rental home',650]
]
export const furniture=[['Teak tea table',90],['Woven rug & two stools',130],['Reading lamp & plants',160]]
export const stockTypes=['bike','cng','sedan']
export const offers={
  bike:{title:'Motorbike',cost:420,base:454,paint:0x7a4536},
  cng:{title:'CNG',cost:940,base:880,paint:0x3f6f54},
  sedan:{title:'Saloon',cost:2150,base:1990,paint:0x6b747b}
}
const whole=(x,max=1000000)=>Number.isSafeInteger(x)&&x>0?Math.min(x,max):0
const allowed=(value,opts)=>opts.includes(value)?value:''
export function newMoholla(raw){
  const v=raw&&typeof raw==='object'?raw:{}
  const m={lot:whole(v.lot,3),tenant:0,lastRent:0,paid:0,shift:whole(v.shift),served:whole(v.served,5000),
    furniture:{},shower:whole(v.shower),dinner:whole(v.dinner),lesson:whole(v.lesson,3),studied:false,
    contact:{},invite:'',date:false,partner:'',guest:'',party:'',partyStep:0,partyDay:whole(v.partyDay),
    vehicle:allowed(v.vehicle,stockTypes)||'bike',bought:whole(v.bought),flips:whole(v.flips,10000)}
  for(const id of Object.keys(homesAt))m.furniture[id]=whole(v.furniture?.[id],3)
  if(m.lot===3){
    m.tenant=whole(v.tenant,3)
    m.lastRent=whole(v.lastRent)
    m.paid=whole(v.paid,1e7)
  }
  if(m.lesson<3)m.studied=v.studied===true
  const ids=neighbours.map(n=>n.id)
  for(const id of ids){
    const r=v.contact?.[id]
    m.contact[id]={bond:whole(r?.bond,9),last:whole(r?.last),dates:whole(r?.dates,99)}
  }
  m.partner=allowed(v.partner,ids)
  if(m.partner&&!m.contact[m.partner].dates)m.partner=''
  m.invite=allowed(v.invite,ids)
  m.date=!!m.invite&&v.date===true&&m.contact[m.invite].bond>=2&&(!m.partner||m.partner===m.invite)
  m.guest=typeof v.guest==='string'&&/^[0-9.-]{1,60}$/.test(v.guest)?v.guest:''
  m.party=allowed(v.party,['eid','wedding'])
  m.lastParty=allowed(v.lastParty,['eid','wedding'])
  if(m.party)m.partyStep=whole(v.partyStep,2)
  return m
}
// Trades reflect both mechanical condition and visible upgrades. Restoration
// should matter more than repeatedly flipping a damaged vehicle as supplied.
export function appraisal(type,ride){
  const base=offers[type].base
  if(!ride)return 0
  const health=1-Math.max(0,Math.min(1,Number(ride.damage)||0))
  const bonus=(ride.tune?.12:0)+(ride.tyres?.083:0)+(ride.paint===0x136979?.066:0)
  const cleaning=Math.round(Math.max(0,Math.min(1,Number(ride.dirt)||0))*60)
  return Math.round(base*(.632+.541*health+bonus))-cleaning
}
export function nextService(ride){
  if(!ride)return
  if(ride.damage>.01)return ['Engine & body repair',68,'damage',0]
  if(!ride.tyres)return ['Monsoon tyres',32,'tyres',true]
  if(!ride.tune)return ['Tune the engine',42,'tune',true]
  if(ride.paint!==0x136979)return ['Turquoise respray',25,'paint',0x136979]
  if(ride.dirt>0)return ['Wash the bodywork',45,'dirt',0]
}
export function rent(m,day){
  if(!m.tenant||!m.lastRent||day<=m.lastRent)return 0
  return Math.min(day-m.lastRent,7)*[0,105,139,84][m.tenant]
}
export function eligible(g,id){
  const p=g.outings.portfolio
  return p.homes.includes(id)||(id==='chawk'&&p.rentDay===g.clock.ordinal)
}
