import {mall,lift,escalator} from './neighborhood-malls.js'
import {station,airport} from './neighborhood-transit.js'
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
  plot('tatibazar','Tatibazar · Silversmiths’ Lane','তাঁতীবাজার • স্যাকরা গলি',867.2374,5243.5413,-1.5055624,49,27,tatibazar,{spawn:[5,13.3],meet:[-1.06,8.08],weathered:true}),
  plot('gulshan1','Gulshan 1 · Café arcade','গুলশান ১ • ক্যাফে',1593,-2227,3.119,44,40,quarter),
  plot('bashundhara-ra','Bashundhara R/A · Student mess','বসুন্ধরা • ছাত্রাবাস',3728,-6561,-1.571,58,42,quarter),
  plot('sarobar','Dhanmondi · Rabindra Sarobar','রবীন্দ্র সরোবর',-2356,1650,-1.032,52,34,lake,{spawn:[0,11.75],meet:[-3.6,12.5]}),
  plot('uttara-sector','Uttara · Sector 7','উত্তরা • সেক্টর ৭',-316,-12245,-1.565,43,38,quarter),
  plot('townhall','Mohammadpur · Town Hall Market','মোহাম্মদপুর টাউন হল বাজার',-3441,12,.393,48,42,market),
  plot('geneva','Mohammadpur · Kebab Alley','মোহাম্মদপুর • কাবাব গলি',-3498,-878,.34,46,35,market),
  plot('motijheel-bank','Motijheel · Banking hall','মতিঝিল • ব্যাংক পাড়া',2382,3763,1.35,48,44,quarter),
  plot('airport','Hazrat Shahjalal International Airport','হযরত শাহজালাল আন্তর্জাতিক বিমানবন্দর',485,-9885,2.17423,120,64,airport,{door:9.6,access:5.4}),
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
  'bashundhara-city':[11,20.3,'Night coach',90,95,440]
}
const meals={
  chawk:[18.5,28.12,'Rose sherbet',40],
  townhall:[-5.6,-11.48,'Fresh fruit',18],geneva:[-1.9,-11.48,'Seekh kebab',55],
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
    if(a.id==='kamalapur-rail')chunk.move('express',trainPosition(g.clock?.minute??0),0,0)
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
    if(a.id==='tatibazar')return silverOrder(g,x,z)
    if(a.mall&&near(lift.x,lift.z,1.7))
      return {label:up?'Lift to ground floor':'Lift to food court and cinema',run(){
        ride={site:a,from:up?lift.rise:0,to:up?0:lift.rise,t:0,y:g.pos.y}
        g.camYaw=g.yaw=a.yaw+Math.PI
      }}
    if(!up&&connections[a.id]){
      const [u,v,mode,interval,fare,travel]=connections[a.id]
      if(near(u,v,3.6)){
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
