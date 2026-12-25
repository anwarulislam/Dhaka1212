import {trades,hourOf,transact,settle,unitRate,remember} from './para-life.js'
import {courses,eligible,employees,furniture,homesAt,neighbours,nextService,offers,appraisal,rent,upgrades} from './moholla-state.js'

// A dedicated infill parcel on the eastern side of mapped Tatibazar. Its
// centre is 53 m south of spawn. All stops use metres in the local frame.
const yaw=-1.505562385042578,c=Math.cos(yaw),s=Math.sin(yaw),X=872.245082,Z=5311.759987
export const yard={
  id:'moholla-yard',name:'Tatibazar · Lane 12',x:X,z:Z,yaw,w:37.2,d:25,
  local(x,z){return [(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]},
  world([x,z]){return {x:X+x*c+z*s,z:Z-x*s+z*c}},
  contains(x,z,r=0){
    if(Math.abs(x-X)>22+r||Math.abs(z-Z)>22+r)return false
    const [u,v]=this.local(x,z)
    return Math.abs(u)<18.6+r&&Math.abs(v)<12.5+r
  }
}
export const locations={
  street:[0,8.37],tea:[-11.7,6.7],rice:[-11.7,-3.49],land:[10.83,-.18],
  garage:[12.25,6.72],mandap:[0,-6.84],serve:[-5.84,-3.96]
}
export const partySteps=['Pick up a tray on the left','Welcome everyone at the stage','Light the courtyard lamps']
export const partyPoints=[locations.serve,locations.mandap,[3.72,1.26]]
export const getUnit=(g,id)=>g.ledger.units[id]
const noPlay=g=>g.heat>0||g.delivery||g.outings?.busy||g.outings?.portfolio?.cargo||g.alap?.busy||
  g.knockedOut||g.shops?.inside||g.seat||g.traffic?.patrol?.detained||g.roofHop?.active||g.landmarks?.remote
export const localAt=(g,where,r)=>!noPlay(g)&&g.type==='foot'&&g.pos.y<.44&&
  Math.hypot(g.pos.x-yard.world(where).x,g.pos.z-yard.world(where).z)<r
function conclusion(g,text,amount=0,rep=0){
  if(g.cash+amount<0)return 'Short by ৳'+(-g.cash-amount)
  g.cash+=amount;g.rep+=rep
  const message=text+(amount?'  ·  '+(amount<0?'−':'+')+'৳'+Math.abs(amount):'')
  remember(g.ledger.log,message)
  g.saveWallet()
  return message
}
function spend(g,n,text,f){
  if(g.cash<n)return 'Short by ৳'+(n-g.cash)
  f()
  return conclusion(g,text,-n)
}
export function business(g,op,id){
  if(!Object.hasOwn(employees,id))return 'No counter here'
  const tea=getUnit(g,'tong')
  if(id==='kitchen'&&op==='open'&&!getUnit(g,id)&&(!tea?.staff||tea?.sold<4))
    return 'Hire at the tea stall and sell four cups first'
  const word=transact(g,op,id)
  g.saveWallet()
  return word
}
export function service(g,id){
  const m=g.ledger.moholla,clock=g.clock
  settle(g.ledger,clock)
  const unit=getUnit(g,id)
  if(!unit)return business(g,'open',id)
  const t=trades.find(a=>a[0]===id)
  if(clock.hour<t[6]||clock.hour>=t[7])return 'Closed  ·  Opens at '+t[6]+':00'
  if(!unit.stock)return business(g,'stock',id)
  if(m.shift===hourOf(clock))return 'Next counter shift at '+((clock.hour+1)%24)+':00'
  const qty=Math.min(unit.stock,4+unit.staff),rate=unitRate(t,clock)
  // The regular ledger already pays all staff for each automatic selling
  // hour. The player works this extra order personally and takes the tip.
  const takings=qty*rate.sell,tip=qty*(m.lesson===3?9:5)
  unit.stock-=qty;unit.sold+=qty;unit.till+=takings
  m.shift=hourOf(clock);m.served+=qty
  return conclusion(g,qty+' served  ·  ৳'+takings+' in till  ·  Tip',tip,3)
}
export function lease(g,tenant){
  const m=g.ledger.moholla
  if(m.lot!==3||m.tenant||![1,2].includes(tenant))return 'Finish your building first'
  return spend(g,tenant===1?0:235,tenant===1?'The Dey family moved in':'The Ahmed family moved in',()=>{
    m.tenant=tenant;m.lastRent=g.clock.ordinal
  })
}
export function project(g){
  const m=g.ledger.moholla
  if(m.lot<3){
    const [task,cost]=upgrades[m.lot]
    return spend(g,cost,task,()=>{m.lot++})
  }
  if(!m.tenant)return 'Choose tenants in পাড়া → Property'
  const due=rent(m,g.clock.ordinal)
  if(!due)return 'Tenant paid up  ·  Visit tomorrow'
  m.lastRent=g.clock.ordinal;m.paid+=due
  return conclusion(g,'Rent received',due)
}
export function furnishing(g,id){
  const m=g.ledger.moholla
  if(!Object.hasOwn(homesAt,id)||!eligible(g,id))return 'Buy or rent this home first'
  const f=furniture[m.furniture[id]]
  if(!f)return 'Room complete'
  return spend(g,f[1],f[0],()=>{m.furniture[id]++})
}
function meal(g){
  const m=g.ledger.moholla,day=g.clock.ordinal
  if(m.dinner===day)return 'You cooked today'
  return spend(g,22,'খিচুড়ি  ·  +45 health',()=>{
    m.dinner=day;g.health=Math.min(100,g.health+45)
    g.meal='tehari';g.eatAt=g.time
    g.calendar?.skip(g.time,(g.clock.minute+21)/60)
  })
}
function shower(g){
  const m=g.ledger.moholla,day=g.clock.ordinal
  if(m.shower===day)return 'Already refreshed today'
  m.shower=day;g.health=Math.min(100,g.health+15)
  g.energyUntil=Math.max(g.energyUntil||0,g.time+90)
  g.calendar?.skip(g.time,(g.clock.minute+6)/60)
  return conclusion(g,'Fresh start  ·  +15 health  ·  Energy boost')
}
export function invite(g,id,date=false){
  const m=g.ledger.moholla,n=neighbours.find(v=>v.id===id)
  if(!n)return 'Contact unavailable'
  const contact=m.contact[id]
  if(contact.last===g.clock.ordinal)return 'Already met today'
  if(date&&(contact.bond<2||m.partner&&m.partner!==id))return 'Meet as friends first'
  m.invite=id;m.date=date
  remember(g.ledger.inbox,n.name+' · '+(date?'চলো, লেকের ধারে দেখা করি।':n.line))
  return conclusion(g,n.name+' will meet you by the Sarobar stage')
}
export function meet(g){
  const m=g.ledger.moholla,n=neighbours.find(n=>n.id===m.invite)
  if(!n)return 'Arrange a visit in পাড়া'
  const p=m.contact[n.id]
  if(p.last===g.clock.ordinal)return 'Already met today'
  const date=m.date
  if(date&&(p.bond<2||m.partner&&m.partner!==n.id))return 'Meet as friends first'
  if(date&&g.cash<45)return 'Tea for two costs ৳45'
  p.last=g.clock.ordinal;p.bond=Math.min(9,p.bond+1)
  if(date){p.dates++;m.partner=n.id}
  m.invite='';m.date=false
  g.contacts+=p.bond===2?1:0
  remember(g.ledger.inbox,n.name+'  ·  '+n.answer)
  return conclusion(g,n.name+'  ·  '+n.answer,date?-45:0,date?10:6)
}
export function gathering(g,occasion,guest=''){
  const m=g.ledger.moholla
  if(!['wedding','eid'].includes(occasion)||m.party)return 'A gathering is already booked'
  if(g.lane?.booked)return 'Jui and Ratul have the courtyard today'
  if(m.partyDay===g.clock.ordinal)return 'Next gathering tomorrow'
  if(occasion==='eid'&&!g.clock.eid)return 'Eid table opens on Eid'
  const p=g.ledger.book[guest]
  if(guest&&(!p||p.offence||!p.bond))return 'Ask a neighbour you know'
  return spend(g,occasion==='wedding'?120:45,'Courtyard booked  ·  Lane 12',()=>{
    m.party=occasion;m.partyStep=0;m.guest=guest
  })
}
function host(g){
  const m=g.ledger.moholla
  if(!m.party)return 'No booking'
  if(m.partyStep<2){m.partyStep++;return conclusion(g,partySteps[m.partyStep])}
  const p=g.ledger.book[m.guest]
  if(p&&!p.offence){
    p.bond=Math.min(9,p.bond+2);p.last='celebration'
  }
  const message=m.party==='eid'?'ঈদ মোবারক!':'শুভ বিবাহ!'
  g.cityLife?.complete(m.party==='wedding'?'party':'eid')
  m.lastParty=m.party;m.party='';m.partyStep=0;m.partyDay=g.clock.ordinal
  g.contacts++
  return conclusion(g,message+'  ·  +1 connection  ·  +30 rep',0,30)
}
export function exam(g,choice){
  const m=g.ledger.moholla,t=courses[m.lesson]
  if(!t)return 'Business course complete'
  if(!m.studied){
    m.studied=true;g.saveWallet()
    return t[1]+'  ·  Walk forward to the test'
  }
  if(choice==null)return t[2]+'  ·  Left '+t[3]+'  /  Right '+t[4]
  if(choice!==t[5]){m.studied=false;g.saveWallet();return 'Try again  ·  Return to the lecture'}
  m.studied=false;m.lesson++
  return conclusion(g,m.lesson===3?'Certificate earned  ·  Better tips at Lane 12':'Passed  ·  '+t[0],m.lesson===3?180:75,10)
}

// A Lane 12 purchase keeps the same market value when sold from the phone.
// Showroom vehicles keep their original Alap resale terms.
export function garageQuote([type,,cost],state){
  const car=state.garage[type]
  if(car?.used===true&&Object.hasOwn(offers,type))return appraisal(type,car)
  return Math.round(cost*(.69-(car?.damage||0)*.38))
}
export function removeSoldRide(g,type){
  const p=g.outings.portfolio,index=p.rides.indexOf(type)
  if(index<0)return
  const parked=g.traffic.parked
  for(let i=parked.length-1;i>=0;i--)if(parked[i].type===type&&parked[i].owned){
    if(g.lastRide===parked[i])g.lastRide=null
    parked[i].rig.removeFromParent();parked.splice(i,1)
  }
  if(p.garage[type]?.used===true)g.ledger.moholla.flips++
  p.rides.splice(index,1)
  delete p.garage[type]
}
export function motor(g,op){
  const m=g.ledger.moholla,type=m.vehicle,v=offers[type],p=g.outings.portfolio
  if(!localAt(g,locations.garage,4.8))return 'Visit the Lane 12 garage on foot'
  if(g.ledger.impound[type])return 'Release the vehicle at the impound first'
  const owned=p.rides.includes(type),car=p.garage[type]
  if(op==='buy'){
    if(owned)return 'This vehicle is already in your garage'
    if(m.bought===g.clock.ordinal)return 'Next used vehicle tomorrow'
    if(g.cash<v.cost)return 'Short by ৳'+(v.cost-g.cash)
    p.rides.push(type);p.garage[type]={used:true,damage:.44,dirt:.8,tune:false,tyres:false,paint:v.paint}
    m.bought=g.clock.ordinal
    const label=conclusion(g,'Bought a used '+v.title,-v.cost)
    g.outings.save()
    return label
  }
  if(!car||!owned)return 'Choose a vehicle you own first'
  if(op==='drive'){
    return g.collectRide(type,car.paint,g.pos,car)?'Keys ready':'Unable to collect this ride'
  }
  if(op==='service'){
    const parked=g.traffic.parked.filter(v=>v.type===type&&v.owned)
    const job=nextService(car)
    if(!job)return 'All upgrades installed'
    const [message,cost,key,value]=job
    const label=spend(g,cost,message,()=>{
      car[key]=value
      for(const body of parked){
        body[key]=value
        if(key==='paint')body.obj.userData.setPaint?.(value)
        if(key==='dirt')body.obj.userData.setDirt?.(value)
      }
    })
    g.outings.save()
    return label
  }
  if(op!=='sell')return 'Choose a service'
  const price=appraisal(type,car)
  removeSoldRide(g,type)
  const label=conclusion(g,'Sold · '+v.title,price)
  g.outings.save()
  return label
}
export function findAction(g){
  if(!g.ledger?.moholla||g.type!=='foot'||noPlay(g))return
  const m=g.ledger.moholla,site=g.landmarks.current,p=g.pos
  const offer=(text,run)=>({text,run})
  if(site){
    const [x,z]=site.local(p.x,p.z),near=([u,v],r=1.64)=>Math.hypot(x-u,z-v)<r
    if(site.id==='curzon'&&Math.abs(p.y-.51)<.42){
      const course=courses[m.lesson]
      if(course&&near([0,-25.8],2.29))return offer((m.studied?'Review':'Lecture')+'  ·  '+course[0],()=>exam(g))
      if(course&&m.studied&&near([0,-36.84],2.32)){
        const choice=x<-.25?0:x>.25?1:null
        return offer(choice==null?'Show question':(choice?'Right':'Left')+'  ·  '+course[3+choice],()=>exam(g,choice))
      }
    }
    if(site.id==='sarobar'&&m.invite&&near([0,-6.42],2.61)){
      const n=neighbours.find(v=>v.id===m.invite)
      return offer(n.name+'  ·  '+(m.date?'Date for two · ৳45':n.plan),()=>meet(g))
    }
    const home=homesAt[site.home]
    if(home&&eligible(g,site.home)&&Math.abs(p.y-home.level)<.35){
      if(m.dinner!==g.clock.ordinal&&near(home.stove,1.52))return offer('Cook khichuri  ·  ৳22',()=>meal(g))
      if(m.shower!==g.clock.ordinal&&near(home.wash,1.24))return offer('Take a shower',()=>shower(g))
      if(near(home.table,1.71)&&m.furniture[site.home])return offer('Tea break  ·  30 min',()=>{
        g.calendar?.skip(g.time,(g.clock.minute+30)/60)
        return 'চা বিরতি  ·  30 minutes passed'
      })
    }
  }
  if(p.y>.35||!yard.contains(p.x,p.z,1))return
  const [x,z]=yard.local(p.x,p.z),near=([u,v],r=1.94)=>Math.hypot(x-u,z-v)<r
  // A paid booking waits until the family has cleared the courtyard.
  if(m.party&&!g.lane?.staged&&near(partyPoints[m.partyStep],2.56))return offer(partySteps[m.partyStep],()=>host(g))
  if(near(locations.land,2.38)){
    const task=upgrades[m.lot]
    return offer(task?task[0]+'  ·  ৳'+task[1]:m.tenant?'Collect rent  ·  ৳'+rent(m,g.clock.ordinal):'Let this home',()=>project(g))
  }
  if(near(locations.garage,2.49)){
    const ride=g.outings.portfolio.garage[m.vehicle],item=offers[m.vehicle]
    const job=nextService(ride)
    return offer(ride?job?job[0]+'  ·  ৳'+job[1]:'Drive '+item.title:'Buy used '+item.title+'  ·  ৳'+item.cost,
      ()=>motor(g,ride?job?'service':'drive':'buy'))
  }
  for(const [at,id] of [['tea','tong'],['rice','kitchen']])if(near(locations[at],3.1)){
    const unit=getUnit(g,id),t=trades.find(t=>t[0]===id)
    if(unit&&(g.clock.hour<t[6]||g.clock.hour>=t[7]))return offer('Check '+t[2]+' hours',()=>service(g,id))
    if(unit&&!unit.stock){
      const n=Math.min(8,16*unit.level)*unitRate(t,g.clock).buy
      return offer('Restock '+t[2]+'  ·  ৳'+n,()=>business(g,'stock',id))
    }
    if(unit&&m.shift===hourOf(g.clock))return offer('Next shift  ·  '+((g.clock.hour+1)%24)+':00',()=>service(g,id))
    return offer((unit?'Serve a group  ·  ':'Open ')+t[2]+(unit?'':'  ·  ৳'+t[3]),()=>service(g,id))
  }
}
