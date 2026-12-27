import {intermediate} from './gateway-network.js'
import {mall,lift,escalator} from './neighborhood-malls.js'
import {station} from './neighborhood-transit.js'
import {legacyTerminals,airportMosque} from './airport-legacy.js'
import {airportRail} from './airport-rail.js'
import {terminalThree,animateTerminalThree,prepareTerminalThree} from './airport-three.js'
import {quarter,market,lake,courtyard,footbridge} from './neighborhood-streets.js'
import {tatibazar,silverOrder} from './old-dhaka.js'
export {coast} from './neighborhood-coast.js'

// Nearby public frontages selected against the local OpenStreetMap graph.
// POIs come from the same OpenFreeMap vector tiles as streets.json. Buildings
// are adapted to clear playable roads and shopfronts. The public footbridge
// crosses Green Road above traffic. All stops face their approach road.
function plot(id,name,bn,x,z,yaw,w,d,build,extras={}){
  return {id,name,bn,x,z,yaw,w,d,build,spawn:[0,d/2-1.6],meet:[-2.55,d/2-3.3],...extras}
}
export const neighborhoods=[
  ...intermediate,
  plot('tatibazar','Tatibazar · Silversmiths’ Lane','তাঁতীবাজার • স্যাকরা গলি',867.2374,5243.5413,-1.5055624,49,27,tatibazar,{spawn:[5,13.3],meet:[-1.06,8.08],weathered:true}),
  plot('gulshan1','Gulshan 1 · Café arcade','গুলশান ১ • ক্যাফে',1593,-2227,3.119,44,40,quarter),
  plot('bashundhara-ra','Bashundhara R/A · Student mess','বসুন্ধরা • ছাত্রাবাস',3728,-6561,-1.571,58,42,quarter),
  plot('sarobar','Dhanmondi · Rabindra Sarobar','রবীন্দ্র সরোবর',-2356,1650,-1.032,52,34,lake,{spawn:[0,11.75],meet:[-3.6,12.5]}),
  plot('uttara-sector','Uttara · Sector 7','উত্তরা • সেক্টর ৭',-316,-12245,-1.565,43,38,quarter),
  plot('townhall','Mohammadpur · Town Hall Market','মোহাম্মদপুর টাউন হল বাজার',-3441,12,.393,48,42,market),
  plot('geneva','Mohammadpur · Kebab Alley','মোহাম্মদপুর • কাবাব গলি',-3498,-878,.34,46,35,market),
  plot('motijheel-bank','Motijheel · Banking hall','মতিঝিল • ব্যাংক পাড়া',2382,3763,1.35,48,44,quarter),
  plot('airport','Shahjalal · Terminals 1 & 2','হযরত শাহজালাল আন্তর্জাতিক বিমানবন্দর',512,-9760,2.22,250,116,legacyTerminals,{door:15,access:5.4,spawn:[0,49],meet:[3,36],gateway:true,prepare:prepareTerminalThree}),
  plot('terminal-3','Shahjalal · Terminal 3','তৃতীয় টার্মিনাল',1115,-9240,2.18,380,190,terminalThree,{spawn:[0,89],meet:[-3.4,84],gateway:true,prepare:prepareTerminalThree}),
  plot('airport-mosque','Airport · Saudia Mosque','বিমানবন্দর সৌদিয়া মসজিদ',586,-10056,1.44,46,44,airportMosque,{spawn:[0,20],meet:[3,13],gateway:true}),
  plot('airport-rail','Biman Bandar Railway Station','বিমানবন্দর রেলওয়ে স্টেশন',804,-10273,-.92,150,44,airportRail,{spawn:[0,20.1],meet:[-3.1,18.65],gateway:true}),
  plot('bashundhara-city','Bashundhara City · Panthapath','বসুন্ধরা সিটি',-962,1023,-.202,66,62,mall,{door:13,mall:true}),
  plot('jamuna','Jamuna Future Park','যমুনা ফিউচার পার্ক',2468,-5882,.295,94,76,mall,{door:13,mall:true}),
  plot('kamalapur-rail','Kamalapur Railway Station','কমলাপুর রেলওয়ে স্টেশন',2635,3119,-1.571,105,78,station,{spawn:[0,34.25],meet:[-3.8,32.4]}),
  plot('farmgate-bridge','Farmgate · Green Road footbridge','ফার্মগেট • ফুটওভার ব্রিজ',-1018.45,267,1.343,23,58,footbridge),
  plot('heritage-court','Old Dhaka · Nawab Yusuf courtyard','পুরান ঢাকা • উঠান',617,5158,-2.723,43,38,courtyard)
]

// Fares, departure times, and travel durations are fictional game mechanics.
const connections={
  'kamalapur-rail':[13,12.8,'Express',60,165,330],
  'airport':[0,-10.5,'Flight',30,380,55],
  'terminal-3':[7,28.5,'Flight',30,380,55],
  'bashundhara-city':[11,20.3,'Night coach',90,95,440]
}
const meals={
  'airport-rail':[27,0,'Platform tea',15],
  chawk:[18.5,28.12,'Rose sherbet',40],
  geneva:[-1.9,-11.48,'Seekh kebab',55],
  sarobar:[-17.1,7.45,'Lake tea',15],gulshan1:[4,-8.3,'Bakery breakfast',65],
  'cox-bazar':[19,15,'Mango pickle',22]
}
const pad=n=>String(n).padStart(2,'0')
export function scheduleAt(minute,interval){
  const time=(Math.ceil(minute/interval)*interval)%1440
  return {stamp:pad(Math.floor(time/60))+':'+pad(time%60),wait:(time-minute+1440)%1440}
}
const smooth=u=>u*u*(3-2*u)
export function trainPosition(minute){
  const phase=minute%60
  if(phase<4)return 26*smooth(phase/4)
  if(phase<52)return 26
  if(phase<57)return 26*(1-smooth((phase-52)/5))
  return 0
}
export function createNeighborhoodLife(g,byId){
  let ride=null
  function reset(){ride=null}
  function floor(a,x,z,previous){
    if(ride?.site===a)return Math.abs(x-lift.x)<1.22&&Math.abs(z-lift.z)<1.36?ride.y:null
    if(a.mall&&Math.abs(x-lift.x)<1.38&&Math.abs(z-lift.z)<1.62)return previous>2?lift.rise:0
  }
  function update(a,chunk,dt){
    const {pos:p}=g,[x,z]=a.local(p.x,p.z)
    const foot=g.type==='foot',time=g.time||0
    if(a.door){
      const target=foot&&Math.abs(x)<3.8&&Math.abs(z-a.door)<4?1:0
      const opened=chunk.opened??0
      chunk.opened=target?Math.min(1,opened+dt*2.8):Math.max(0,opened-dt*2.1)
      for(const s of [-1,1])chunk.move('door'+s,s*1.99*chunk.opened,0,0)
    }
    if(a.mall){
      if(ride?.site===a){
        ride.t=Math.min(1,ride.t+dt/2.1)
        ride.y=ride.from+smooth(ride.t)*(ride.to-ride.from)
        const q=a.world([lift.x,lift.z])
        p.set(q.x,ride.y,q.z)
        g.speed=0
        if(ride.t===1){
          g.alert(ride.to?'L1  ·  Food court and cinema':'G  ·  Shopping arcade')
          ride=null
        }
      }
      chunk.move('lift',0,ride?.y??(p.y>2?lift.rise:0),0)
      const {start,run,steps}=escalator
      const speed=1.53,phase=(time*speed*steps/run)%1
      for(const s of [-1,1])chunk.move('treads'+s,0,-s*phase*lift.rise/steps,s*phase*run/steps)
      if(foot&&Math.abs(Math.abs(x)-escalator.x)<1.19&&Math.abs(z)<=start&&
        Math.abs(p.y-lift.rise*(.5-z/run))<.45){
        const next=z+Math.sign(x)*speed*dt
        const level=chunk.blocks.height(x,next,p.y)
        if(level!=null){
          const q=a.world([x,next])
          p.set(q.x,level,q.z)
        }
      }
    }
    if(a.id==='terminal-3')animateTerminalThree(chunk,x,z,time,g,a,dt)
    if(a.id==='kamalapur-rail'||a.id==='airport-rail'){
      const offset=trainPosition(g.clock?.minute??0)*(a.id==='airport-rail'?46/26:1)
      const drop=g.transit?.connection?.train?-30:0
      chunk.move('express',offset,drop,0)
      chunk.move('expressDoors',offset+Math.max(0,1-Math.abs(offset)*4)*.98,drop,0)
    }
    if(a.coast)for(let i=0;i<6;i++){
      const phase=time*.72+1.9*i
      chunk.move('wave'+i,0,.008*Math.cos(phase),4.9*Math.sin(phase))
    }
  }
  function action(){
    const a=g.landmarks.current
    if(!a||g.type!=='foot'||g.knockedOut||g.shops?.inside||g.outings?.busy||g.delivery||g.heat>0||ride)return
    const [x,z]=a.local(g.pos.x,g.pos.z)
    const near=(u,v,r=2.25)=>Math.hypot(x-u,z-v)<r
    const up=g.pos.y>2
    const stall=!up&&g.shops?.produceAction?.(a,x,z)
    if(stall)return stall
    const transport=label=>({label,run:()=>g.openActivities('transit')})
    const checkin=a.id==='terminal-3'&&up&&near(21,-20.3,4.2)||
      a.id==='airport'&&up&&near(Math.sign(x)*54,1,4)
    if(a.id==='terminal-3'){
      if(!up&&(near(-7,28.5,4)||near(0,89,5)))return transport('Airport shuttle  ·  বাস ও রেল')
      if(!up&&near(-21,0,4))return {label:'Check baggage belt',run:()=>g.alert('Belt 03  ·  Bangkok and Singapore  ·  Evening flights')}
      if(up&&near(0,-31.4,4))return {label:'Watch the apron  ·  Photo mode',run:()=>g.photo.start()}
    }
    if(a.id==='airport'&&!up&&(near(0,49,5)||near(Math.sign(x)*54,49,5)||near(Math.sign(x)*54+7.4,59.4,5)||near(Math.sign(x)*54,19,4)))
      return transport('Airport shuttle  ·  Railway station & Terminal 3')
    if(a.id==='airport-mosque'){
      if(near(0,20,4))return transport('Airport shuttle  ·  টার্মিনাল')
      if(near(0,-8,5))return {label:'Rest quietly  ·  10 minutes',run(){
        g.calendar.skip(g.time,(g.clock.minute+10)/60)
        g.health=Math.min(100,g.health+10);g.saveWallet()
        g.alert('বিশ্রাম  ·  Rested at the airport mosque')
      }}
    }
    if(a.id==='airport-rail'){
      if(near(0,20.1,4))return transport('Train tickets & airport shuttle')
      if(near(-9,4.4,4.4)||near(9,4.4,4.4)||near(0,-11.7,4.5))return transport('Local train  ·  Kamalapur & city connections')
    }
    if(a.id==='kamalapur-rail'&&(near(-13,12.8,4.4)||near(0,-25.8,4.5)||near(0,34.25,4)))
      return transport('Local train  ·  Biman Bandar & city connections')
    if(a.id.endsWith('-rail')&&a.id!=='kamalapur-rail'&&a.id!=='airport-rail'&&(near(0,0,6)||near(-6,2,4)))
      return transport('ঢাকা লোকাল  ·  Train tickets & connections')
    if(a.id==='tatibazar')return silverOrder(g,x,z)
    if(a.mall&&near(lift.x,lift.z,1.7))
      return {label:up?'Lift to ground floor':'Lift to food court and cinema',run(){
        ride={site:a,from:up?lift.rise:0,to:up?0:lift.rise,t:0,y:g.pos.y}
        g.camYaw=g.yaw=a.yaw+Math.PI
      }}
    if((!up||checkin)&&connections[a.id]){
      const [u,v,mode,interval,fare,travel]=connections[a.id]
      if(checkin||near(u,v,3.6)){
        const minute=g.clock?.minute??0
        const {stamp,wait}=scheduleAt(minute,interval)
        return {label:mode+' '+stamp+'  ·  Cox’s Bazar  ৳'+fare,run(){
          if(g.cash<fare)return g.alert('You need ৳'+fare+' for a ticket')
          if(mode==='Express'&&g.transit)return g.transit.select('express')
          if(!g.fastTravel(byId.get('cox-bazar').target))return
          g.cash-=fare
          g.calendar?.skip(g.time,(minute+wait+travel)/60)
          g.saveWallet?.()
          g.alert('Cox’s Bazar  ·  Return to Dhaka with R')
        }}
      }
    }
    let meal=meals[a.id]
    if(a.mall&&up)meal=[0,-18.2,'Cinema popcorn',45]
    if(meal&&near(meal[0],meal[1])&&up===!!a.mall){
      const [,,label,cost]=meal
      return {label:label+'  ·  ৳'+cost,run(){
        if(g.cash<cost)return g.alert('Not enough cash')
        g.cash-=cost
        g.health=Math.min(100,g.health+18)
        g.saveWallet?.()
        g.alert(label+'  ·  ৳'+cost)
      }}
    }
  }
  function prompt(){const found=action();return found?['E',found.label]:null}
  function interact(){action()?.run()}
  return {prompt,interact,update,reset,floor}
}
