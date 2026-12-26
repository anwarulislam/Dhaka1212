// Stored separately from character friendships. These marks belong to a
// neighbourhood and survive a crowd despawn, fast travel or a new session.
const count=(v,cap=1e8)=>Number.isSafeInteger(v)&&v>0?Math.min(cap,v):0
const key=v=>typeof v==='string'&&/^[A-Za-z0-9.-]{1,52}$/.test(v)&&!(v in Object.prototype)
export function newPoth(raw){
  const s={areas:{},bag:null,calls:{},answered:count(raw?.answered),missed:count(raw?.missed)}
  for(const [id,item] of Object.entries(raw?.areas||{}).slice(-48)){
    if(!key(id)||!item||typeof item!=='object')continue
    const a=s.areas[id]={}
    for(const field of ['aid','fare','photo','aidDay','fareDay','photoDay','callDay','story'])a[field]=count(item[field],field==='story'?7:1e8)
  }
  for(const [id,d] of Object.entries(raw?.calls||{}).slice(-160)){
    if(/^\d{1,2}\.-?\d{1,8}\.-?\d{1,8}$/.test(id)&&count(d))s.calls[id]=count(d)
  }
  if(raw?.bag&&count(raw.bag.day)&&count(raw.bag.until)&&[0,1,2].includes(raw.bag.hero))
    s.bag={day:raw.bag.day,until:count(raw.bag.until,1619),hero:raw.bag.hero}
  return s
}
export function pocket(s,area){
  const id=String(area).replace(/[^A-Za-z0-9]/g,'').slice(0,40)
  return s.areas[key(id)?id:'Dhaka']??={aid:0,fare:0,photo:0,aidDay:0,fareDay:0,photoDay:0,callDay:0,story:0}
}
export function visit(s,area,event,day){
  const a=pocket(s,area)
  if(!['fare','aid','photo'].includes(event)||!count(day)||a[event+'Day']===day)return false
  a[event+'Day']=day
  a[event]=Math.min(1e8,a[event]+1)
  return true
}
export function shoppingBag(g,id){
  if(!['kit','atlas','guide','zine','gift','doi','rosh','saline','wraps','lining','singara'].includes(id))return
  g.ledger.poth.bag={hero:g.persona,day:g.clock.ordinal,until:Math.floor(g.clock.minute)+90}
}
export function carryingBag(g){
  const bag=g.ledger?.poth?.bag
  if(!bag||!g.clock||bag.hero!==g.persona)return false
  const elapsed=(g.clock.ordinal-bag.day)*1440+g.clock.minute-bag.until
  return elapsed>=-91&&elapsed<0
}
// Two stable doorways on the resident's own walkable pavement. The street
// seed, not the changing mesh pool index, fixes their home and work ends.
export function stations(seed,length){
  const a=.08+(seed%83)/610,b=.87-(seed%47)/520
  const [home,work]=seed%2?[a,b]:[b,a]
  return {home:home*length,work:work*length,shops:(.34+(seed%29)/98)*length}
}
export function station(local){
  const s=local.stations
  if(!s)return
  switch(local.routine){
    case 'At home':case 'Going home':return s.home
    case 'Commuting':case 'On shift':return s.work
    case 'Shopping':case 'Meal break':return s.shops
  }
}
